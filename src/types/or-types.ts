export type PatientType = 'IPD' | 'OPD'; // ผู้ป่วยใน | ผู้ป่วยนอก
export type PatientServiceType = 'ODS' | 'MIS' | 'General'; // ผู้ป่วยประเภท ODS | MIS | ผู้ป่วยประเภททั่วไป
export type OperationSize = 'Major' | 'Minor'; // ใหญ่ | เล็ก
export type UrgencyType = 'Elective' | 'Emergency'; // Elective | Emergency
export type TimingType = 'in_hours' | 'off_hours'; // ในเวลาราชการ | นอกเวลาราชการ
export type WoundClassType = 'I Clean' | 'II Clean contaminated' | 'III Contaminated' | 'IV Dirty';

export interface CaseOperationItem {
  id: string;
  procedureCode: string;
  procedureName: string;
  note?: string;
}

export interface SurgeryCase {
  id: string; // รหัสเคส e.g., "TPP-OR-2026-001"
  date: string; // วันที่ผ่าตัด YYYY-MM-DD
  hn: string; // Hospital Number
  patientName: string; // ชื่อ-นามสกุล
  age: number; // อายุ (ปี)
  patientType: PatientType; // ผู้ป่วยใน / ผู้ป่วยนอก
  patientServiceType?: PatientServiceType; // ผู้ป่วยประเภท ODS / MIS / ผู้ป่วยประเภททั่วไป
  preOpDiagnosis: string; // Pre-op diagnosis
  postOpDiagnosis: string; // Post-op diagnosis
  
  // Section 2: ข้อมูลการผ่าตัด
  specialty: string; // สาขาการผ่าตัด
  operationSize: OperationSize; // ขนาดการผ่าตัด
  urgency: UrgencyType; // ความเร่งด่วน
  surgeon: string; // แพทย์ผู้ทำการผ่าตัด
  scrubNurse: string; // พยาบาลคนที่ 1 (Assistant)
  circulatingNurse: string; // พยาบาลคนที่ 2 (Scrub)
  assistantNurse?: string; // พยาบาลคนที่ 3 (Circulate)
  operations: CaseOperationItem[]; // การผ่าตัดที่ทำ
  woundClass: WoundClassType; // Class แผล
  benefitScheme: string; // สิทธิการรักษา

  // Section 3: วันและเวลารับบริการ / ผ่าตัด
  timing: TimingType; // ช่วงเวลาผ่าตัด
  prepTime: string; // วัน-เวลาเตรียมผู้ป่วย YYYY-MM-DDTHH:mm
  startTime: string; // วัน-เวลาเริ่มผ่าตัด YYYY-MM-DDTHH:mm
  endTime: string; // วัน-เวลาสิ้นสุดผ่าตัด YYYY-MM-DDTHH:mm
  exitTime: string; // วัน-เวลาออกจากห้องผ่าตัด YYYY-MM-DDTHH:mm
  surgeryDurationMinutes: number; // ระยะเวลาผ่าตัดทั้งหมด (นาที)
  serviceDurationMinutes: number; // ระยะเวลารับบริการทั้งหมด (นาที)

  // Section 4: การส่งชิ้นเนื้อ
  pathology: {
    status: 'sent' | 'not_sent';
    sentDate?: string;
    specimenName?: string;
    note?: string;
  };

  // Section 5: การติดตาม SSI และภาวะแทรกซ้อน
  followUp: {
    ssiResult: string; // 'ไม่พบการติดเชื้อ' | 'Superficial SSI' | 'Deep Incisional SSI' | 'Organ/Space SSI'
    complication: string; // 'ไม่พบภาวะแทรกซ้อน' | etc.
    note?: string;
  };

  createdAt: string;
  updatedAt: string;
  historyLog?: Array<{
    timestamp: string;
    action: string;
    detail: string;
  }>;
}

export interface ProcedureSubItem {
  id: string;
  name: string; // e.g. "Open", "Explor", "Lap", "LC"
  code?: string;
  description?: string;
  manualAdjustment?: number; // count modifier (+/-)
  monthlyCounts?: number[]; // 12 fiscal months (ต.ค.=0 .. ก.ย.=11)
}

export interface ProcedureSubGroup {
  id: string;
  name: string; // e.g. "Laparoscopy"
  items: ProcedureSubItem[];
}

export interface ProcedureCategory {
  id: string;
  specialty: string; // e.g. 'ศัลยกรรมทั่วไป', 'ระบบกระดูกและข้อ', etc.
  name: string; // e.g. "Appendectomy", "Hernioplasty"
  subtitle?: string; // e.g. "Simple sutureomentum graft / Lysis adhesion..."
  helperNote?: string; // e.g. "เลือก LC หรือ LC with IOC ตามหัตถการที่ทำ"
  items: ProcedureSubItem[];
  subGroups?: ProcedureSubGroup[];
}

export interface ProcedureMaster {
  id: string;
  code: string; // e.g. ICD-9-CM
  nameTh: string;
  nameEn: string;
  specialty: string;
  size: OperationSize;
  avgDurationMinutes: number;
  standardRoomCost: number;
  description?: string;
}

export type RiskSeverity = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H' | 'I';

export type IncidentCategory = 
  | 'clinical_safety'     // 1. อุบัติการณ์และความปลอดภัยทางคลินิก
  | 'refer_reop'          // 2. การส่งต่อและการผ่าตัดซ้ำ
  | 'complications_ssi'   // 3. ภาวะแทรกซ้อนและการติดเชื้อ
  | 'pathology'           // 4. การส่งตรวจทางพยาธิวิทยา
  | 'staff_quality';      // 5. ความปลอดภัยบุคลากรและคุณภาพบริการ

export interface IncidentFollowUp {
  id: string;
  caseId: string;
  hn: string;
  patientName: string;
  eventDate: string; // YYYY-MM-DD
  eventType: 'SSI' | 'COMPLICATION' | 'UNPLANNED_REOP' | 'READMISSION' | 'OR_SAFETY' | string;
  category?: IncidentCategory;
  topic?: string; // หัวข้อตามภาพ เช่น อุบัติการณ์ตายระหว่างผ่าตัด, เสียเลือดมากขณะผ่าตัด ฯลฯ
  title: string;
  severity: RiskSeverity;
  detail: string;
  actionTaken: string;
  reporter: string;
  status: 'pending' | 'in_progress' | 'resolved';
}

export type ActiveTab = 
  | 'patient'          // 1. ผู้ป่วยรายบุคคล
  | 'procedures'       // 2. หัตถการ
  | 'followup'         // 3. ติดตามและเหตุการณ์
  | 'stats_monthly'    // 4. สถิติรายเดือน / Dashboard
  | 'specialty'        // 5. แยกตามสาขา
  | 'wound'            // 6. ประเภทแผล
  | 'operations_list'; // 7. รายการผ่าตัด

export interface DirectOperationEntry {
  id: string;
  fiscalYear: '2570' | '2569';
  specialty: string; // 'ระบบกระดูกและข้อ' | 'จักษุ' | 'นรีเวชกรรม' | หัวข้ออื่นๆ
  opId: string;
  opName: string;
  hn: string;
  monthIdx: number; // 0..11 (ต.ค. - ก.ย.)
  count: number;
  createdAt: string;
}
