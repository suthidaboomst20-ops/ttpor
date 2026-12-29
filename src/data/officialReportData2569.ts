import { SurgeryCase } from '../types/or-types';

/**
 * ข้อมูลผ่าตัด ปีงบประมาณ 2569 และระบบสถิติปีงบประมาณ 2570 โรงพยาบาลทองผาภูมิ
 * สกัดจากเอกสารรายงานสรุปทางการของโรงพยาบาลทองผาภูมิ
 */

export const MONTHS_THAI = [
  'ต.ค.', 'พ.ย.', 'ธ.ค.', 'ม.ค.', 'ก.พ.', 'มี.ค.', 
  'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.'
];

export const MONTHS_FULL_THAI = [
  'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม', 'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 
  'เมษายน', 'พฤษภาคม', 'มิถุนายน', 'กรกฎาคม', 'สิงหาคม', 'กันยายน'
];

export interface IndicatorRow {
  id: number;
  name: string;
  category?: string;
  data: (number | string)[]; // 12 months (ต.ค. - ก.ย.)
  total: number | string;
  unit?: string;
  note?: string;
  isSubItem?: boolean;
}

// 1. ตาราง 41 ตัวชี้วัดรายงานสรุปประจำปี 2569 (Page 1)
export const OFFICIAL_SUMMARY_2569: IndicatorRow[] = [
  {
    id: 1,
    name: 'จำนวนผู้ป่วยผ่าตัดทั้งหมด',
    data: [280, 251, 235, 274, 206, 233, 254, 229, 230, 254, 248, 220],
    total: 2914,
    unit: 'เคส'
  },
  {
    id: 2,
    name: 'จำนวนผู้ป่วยผ่าตัดใหญ่',
    data: [205, 168, 160, 206, 142, 178, 193, 159, 177, 194, 167, 143],
    total: 2092,
    unit: 'เคส'
  },
  {
    id: 3,
    name: 'จำนวนผู้ป่วยผ่าตัดเล็ก',
    data: [75, 83, 75, 68, 64, 55, 61, 70, 53, 60, 81, 77],
    total: 822,
    unit: 'เคส'
  },
  {
    id: 4,
    name: 'จำนวนผู้ป่วยใน (IPD)',
    data: [251, 220, 204, 251, 174, 204, 233, 206, 216, 234, 212, 181],
    total: 2586,
    unit: 'เคส'
  },
  {
    id: 5,
    name: 'จำนวนผู้ป่วยนอก (OPD)',
    data: [29, 31, 31, 23, 32, 29, 21, 23, 14, 20, 37, 39],
    total: 329,
    unit: 'เคส'
  },
  {
    id: 6,
    name: 'จำนวนผู้ป่วยผ่าตัดนอกเวลาราชการ',
    data: [110, 102, 109, 105, 68, 100, 154, 142, 96, 102, 108, 83],
    total: 1279,
    unit: 'เคส'
  },
  {
    id: 7,
    name: 'จำนวนผู้ป่วยผ่าตัดในเวลาราชการ',
    data: [170, 149, 126, 169, 138, 133, 100, 87, 134, 152, 140, 137],
    total: 1635,
    unit: 'เคส'
  },
  {
    id: 8,
    name: 'จำนวนผู้ป่วย Elective (นัดหมายล่วงหน้า)',
    data: [176, 147, 117, 162, 113, 136, 153, 116, 114, 122, 147, 125],
    total: 1628,
    unit: 'เคส'
  },
  {
    id: 9,
    name: 'จำนวนผู้ป่วย Emergency (ผ่าตัดฉุกเฉิน)',
    data: [104, 104, 118, 112, 93, 97, 101, 113, 116, 132, 101, 95],
    total: 1286,
    unit: 'เคส'
  },
  {
    id: 10,
    name: 'จำนวนผู้ป่วยผ่าตัดมากกว่า 1 รายการ',
    data: [8, 4, 4, 3, 2, 2, 1, 7, 6, 1, 8, 2],
    total: 48,
    unit: 'เคส'
  },
  {
    id: 11,
    name: 'Elective Case การเยี่ยมก่อนผ่าตัด',
    data: ['100%', '100%', '100%', '100%', '100%', '100%', '100%', '100%', '100%', '100%', '100%', '100%'],
    total: '100%',
    unit: '%'
  },
  {
    id: 12,
    name: 'ผู้ป่วยได้รับการเยี่ยมหลังผ่าตัด',
    data: ['97%', '96%', '98%', '97%', '97%', '97%', '97%', '97%', '96%', '96%', '96%', '96%'],
    total: '96.8%',
    unit: '%'
  },
  {
    id: 13,
    name: 'อัตราการติดเชื้อตำแหน่งผ่าตัด (SSI)',
    data: [0, 0, 2, 2, 1, 2, 0, 1, 0, 0, 0, 0],
    total: 8,
    unit: 'เคส'
  },
  {
    id: 13.1,
    name: '- อัตราการติดเชื้อแผลสะอาด (Clean)',
    data: [0, 0, 1, 1, 0, 0, 0, 1, 0, 0, 0, 0],
    total: 3,
    isSubItem: true
  },
  {
    id: 13.2,
    name: '- อัตราการติดเชื้อแผลสะอาดปนเปื้อน (Clean contaminated)',
    data: [0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0, 0],
    total: 2,
    isSubItem: true
  },
  {
    id: 13.3,
    name: '- อัตราการติดเชื้อแผลปนเปื้อน (Contaminated)',
    data: [0, 0, 0, 1, 0, 2, 0, 0, 0, 0, 0, 0],
    total: 3,
    isSubItem: true
  },
  {
    id: 13.4,
    name: '- อัตราการติดเชื้อแผลสกปรก (Dirty)',
    data: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    total: 0,
    isSubItem: true
  },
  {
    id: 14,
    name: 'อุบัติการณ์ตายระหว่างผ่าตัด',
    data: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    total: 0,
    unit: 'เคส'
  },
  {
    id: 15,
    name: 'อุบัติการณ์ตายใน 24 ชั่วโมงหลังผ่าตัด',
    data: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    total: 0,
    unit: 'เคส'
  },
  {
    id: 16,
    name: 'อุบัติการณ์เลื่อนผ่าตัดจากความไม่พร้อมของ OR',
    data: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    total: 0,
    unit: 'ครั้ง'
  },
  {
    id: 17,
    name: 'อุบัติการณ์ผ่าตัดผิดคน/ข้าง/ตำแหน่ง',
    data: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    total: 0,
    unit: 'ครั้ง'
  },
  {
    id: 18,
    name: 'อุบัติการณ์บาดเจ็บจากการใช้จี้ไฟฟ้า',
    data: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0],
    total: 1,
    unit: 'ครั้ง'
  },
  {
    id: 19,
    name: 'อุบัติการณ์บาดเจ็บระหว่างผ่าตัดต่ออวัยวะอื่นๆ',
    data: [0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
    total: 1,
    note: 'มิ.ย. 1 เคส (ERCP)'
  },
  {
    id: 20,
    name: 'อุบัติการณ์เกิดภาวะแทรกซ้อนอื่นๆหลังผ่าตัด',
    data: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    total: 0
  },
  {
    id: 21,
    name: 'Refer ขณะผ่าตัด / ทันทีหลังผ่าตัด',
    data: ['0/3', '0/3', '0', '1/1', '1/0', '0', '0/1', '0', '0/2', '0', '0', '0'],
    total: '2/10',
    note: 'off tube ไม่ได้ 8 ราย, Liver injury 1 ราย, Gangrene pancreas 1 ราย'
  },
  {
    id: 22,
    name: 'อุบัติการณ์ผู้ป่วยบาดเจ็บจากการจัดท่า',
    data: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    total: 0
  },
  {
    id: 23,
    name: 'อุบัติการณ์มีสิ่งของตกค้างในร่างกาย',
    data: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    total: 0
  },
  {
    id: 24,
    name: 'การเกิดภาวะแทรกซ้อนอื่นๆ หลังผ่าตัด',
    data: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    total: 0
  },
  {
    id: 25,
    name: 'ผ่าตัดซ้ำโดยไม่ได้วางแผน ภายใน 24 ชั่วโมง',
    data: [0, 1, 0, 0, 0, 0, 0, 0, 2, 1, 0, 0],
    total: 4,
    note: 'พ.ย. 1 เคส (วรรณิภา), มิ.ย. 2 เคส (Explor, เล็บ), ก.ค. 1 เคส (อรพิน)'
  },
  {
    id: 26,
    name: 'ผ่าตัดซ้ำโดยไม่ได้วางแผน มากกว่า 24 ชั่วโมง',
    data: [1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    total: 2,
    note: 'ต.ค. 1 เคส (ศุภลักษณ์), พ.ย. 1 เคส (แดง)'
  },
  {
    id: 27,
    name: 'การส่งชิ้นเนื้อตรวจทางพยาธิวิทยา',
    data: [63, 58, 64, 55, 54, 52, 44, 49, 38, 48, 56, 56],
    total: 637,
    unit: 'ชิ้น'
  },
  {
    id: 28,
    name: 'การไม่ได้รับผลการตรวจชิ้นเนื้อ',
    data: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    total: 0
  },
  {
    id: 29,
    name: 'เจ้าหน้าที่สัมผัสสารคัดหลั่ง / ถูกเข็มทิ่มตำ',
    data: [0, 0, 0, 0, 3, 0, 0, 1, 0, 0, 0, 0],
    total: 4,
    note: 'ก.พ. แพทย์ 1 พยาบาล 2, พ.ค. แพทย์ 1'
  },
  {
    id: 30,
    name: 'อัตราความพึงพอใจของผู้ป่วยและญาติ',
    data: ['98%', '98%', '99%', '98%', '98%', '99%', '98%', '99%', '98%', '99%', '98%', '99%'],
    total: '98.5%',
    unit: '%'
  },
  {
    id: 31,
    name: 'ข้อร้องเรียนเกี่ยวกับพฤติกรรมบริการ',
    data: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    total: 0
  },
  {
    id: 32,
    name: 'เสียเลือดมากขณะผ่าตัด (ต้องให้เลือด Intra-op ยกเว้น C/S)',
    data: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    total: 0
  },
  {
    id: 34,
    name: 'Rupture Appendectomy',
    data: [4, 1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0],
    total: 6,
    unit: 'เคส'
  },
  {
    id: 35,
    name: 'PPH (ตกเลือดหลังคลอด)',
    data: [2, 3, 1, 0, 3, 3, 1, 2, 3, 0, 1, 2],
    total: 21,
    unit: 'เคส'
  },
  {
    id: 36,
    name: 'UGIB c Shock',
    data: [3, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0],
    total: 5,
    unit: 'เคส'
  },
  {
    id: 37,
    name: 'Cholecystitis / Cholangitis with Sepsis',
    data: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    total: 0
  },
  {
    id: 38,
    name: 'Obstructive CA Colon',
    data: [0, 1, 0, 0, 1, 1, 0, 1, 0, 1, 0, 1],
    total: 6,
    unit: 'เคส'
  },
  {
    id: 39,
    name: 'Convert Operation (เปลี่ยนวิธีผ่าตัด)',
    data: [2, 1, 1, 0, 0, 0, 0, 2, 0, 0, 0, 0],
    total: 6,
    unit: 'เคส'
  },
  {
    id: 40,
    name: 'ODS (One Day Surgery)',
    data: [19, 14, 10, 17, 13, 13, 9, 9, 10, 9, 16, 14],
    total: 153,
    unit: 'เคส'
  },
  {
    id: 41,
    name: 'MIS (ผ่าตัดส่องกล้องแผลเล็ก)',
    data: [3, 4, 7, 7, 8, 7, 7, 6, 5, 3, 8, 2],
    total: 67,
    unit: 'เคส'
  }
];

// 2. ข้อมูลการผ่าตัดแยกตามสาขา (Page 2)
export interface SpecialtyDataRow {
  name: string;
  major: number[]; // 12 months
  majorTotal: number;
  minor: number[]; // 12 months
  minorTotal: number;
  grandTotal: number;
  percent: number;
}

export const OFFICIAL_SPECIALTY_2569: SpecialtyDataRow[] = [
  {
    name: 'ศัลยกรรม',
    major: [62, 72, 52, 68, 46, 74, 69, 68, 82, 66, 58, 60],
    majorTotal: 777,
    minor: [63, 70, 69, 54, 67, 44, 53, 58, 50, 44, 60, 60],
    minorTotal: 692,
    grandTotal: 1469,
    percent: 50.41
  },
  {
    name: 'ศัลยกรรมกระดูก',
    major: [49, 47, 69, 50, 13, 62, 46, 54, 54, 57, 67, 42],
    majorTotal: 610,
    minor: [7, 10, 5, 13, 42, 9, 6, 8, 2, 12, 15, 14],
    minorTotal: 143,
    grandTotal: 753,
    percent: 25.84
  },
  {
    name: 'สูติกรรม',
    major: [43, 47, 36, 40, 30, 40, 31, 34, 34, 39, 39, 36],
    majorTotal: 449,
    minor: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    minorTotal: 0,
    grandTotal: 449,
    percent: 15.41
  },
  {
    name: 'นรีเวชกรรม',
    major: [3, 2, 3, 6, 5, 2, 4, 3, 7, 6, 3, 5],
    majorTotal: 49,
    minor: [5, 3, 1, 1, 3, 2, 2, 4, 1, 4, 6, 3],
    minorTotal: 35,
    grandTotal: 84,
    percent: 2.88
  },
  {
    name: 'จักษุ',
    major: [48, 0, 0, 42, 0, 0, 43, 0, 0, 26, 0, 0],
    majorTotal: 159,
    minor: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    minorTotal: 0,
    grandTotal: 159,
    percent: 5.46
  }
];

export const SPECIALTY_TOTALS_2569 = {
  majorMonthly: [205, 168, 160, 206, 94, 178, 193, 159, 177, 194, 167, 143],
  majorTotal: 2044,
  minorMonthly: [75, 83, 75, 68, 112, 55, 61, 70, 53, 60, 81, 77],
  minorTotal: 870,
  grandTotal: 2914
};

// 3. ข้อมูลประเภทแผลและการติดเชื้อ (Page 3)
export interface WoundMonthRow {
  month: string;
  isQuarterSummary?: boolean;
  isGrandTotal?: boolean;
  clean: { total: number; ssi: number };
  cleanContam: { total: number; ssi: number };
  contam: { total: number; ssi: number };
  dirty: { total: number; ssi: number };
  totalCases: number;
  totalSsi: number;
  ssiRatePct?: string;
  caseNotes?: string;
}

export const OFFICIAL_WOUND_2569: WoundMonthRow[] = [
  {
    month: 'ตุลาคม',
    clean: { total: 121, ssi: 0 },
    cleanContam: { total: 98, ssi: 0 },
    contam: { total: 3, ssi: 0 },
    dirty: { total: 50, ssi: 0 },
    totalCases: 272,
    totalSsi: 0
  },
  {
    month: 'พฤศจิกายน',
    clean: { total: 60, ssi: 0 },
    cleanContam: { total: 111, ssi: 0 },
    contam: { total: 4, ssi: 0 },
    dirty: { total: 58, ssi: 0 },
    totalCases: 233,
    totalSsi: 0
  },
  {
    month: 'ธันวาคม',
    clean: { total: 68, ssi: 1 },
    cleanContam: { total: 89, ssi: 1 },
    contam: { total: 3, ssi: 0 },
    dirty: { total: 61, ssi: 0 },
    totalCases: 221,
    totalSsi: 2,
    caseNotes: '1) นาง CHIT SOE LWIN - HN 161193 Diag: ac. appendicitis c rupture ovarian cyst (Lap appendectomy) 2) นายกุนป๊อย - อายุ 57 HN 203713 Diag: Cfx Distal both bone left ankle (ORIF LCP left ankle)'
  },
  {
    month: 'สรุปไตรมาส 1',
    isQuarterSummary: true,
    clean: { total: 249, ssi: 1 },
    cleanContam: { total: 298, ssi: 1 },
    contam: { total: 10, ssi: 0 },
    dirty: { total: 169, ssi: 0 },
    totalCases: 726,
    totalSsi: 2
  },
  {
    month: 'มกราคม',
    clean: { total: 109, ssi: 1 },
    cleanContam: { total: 91, ssi: 0 },
    contam: { total: 2, ssi: 0 },
    dirty: { total: 59, ssi: 1 },
    totalCases: 261,
    totalSsi: 2,
    caseNotes: '1) นาย MAUNG KYAW - อายุ 58 HN 175270 Diag: PUP (Explor_lap c omental patch) 2) นายสัมฤทธิ์ อารีย์รัก - อายุ 77 HN 97432 Diag: Rt. IIH (Rt. Hernioplasty c mesh)'
  },
  {
    month: 'กุมภาพันธ์',
    clean: { total: 52, ssi: 0 },
    cleanContam: { total: 75, ssi: 0 },
    contam: { total: 2, ssi: 1 },
    dirty: { total: 59, ssi: 0 },
    totalCases: 188,
    totalSsi: 1,
    caseNotes: 'ด.ช.ธีรโชติ ญาติจันทึก - อายุ 13 HN 114873 Diag: Ruptured appendicitis (Explor_lap c appendectomy)'
  },
  {
    month: 'มีนาคม',
    clean: { total: 59, ssi: 0 },
    cleanContam: { total: 85, ssi: 0 },
    contam: { total: 6, ssi: 1 },
    dirty: { total: 72, ssi: 1 },
    totalCases: 222,
    totalSsi: 2,
    caseNotes: '1) นายมิโท - อายุ 32 HN 205530 Diag: Large shotgun wound bowel injury (Extended Hemicolectomy) 2) นายจอ - อายุ 35 HN 205834 Diag: PUP (Explor_lap c omental plug)'
  },
  {
    month: 'สรุปไตรมาส 2',
    isQuarterSummary: true,
    clean: { total: 220, ssi: 1 },
    cleanContam: { total: 251, ssi: 0 },
    contam: { total: 10, ssi: 2 },
    dirty: { total: 190, ssi: 2 },
    totalCases: 671,
    totalSsi: 5
  },
  {
    month: 'เมษายน',
    clean: { total: 84, ssi: 0 },
    cleanContam: { total: 80, ssi: 0 },
    contam: { total: 2, ssi: 0 },
    dirty: { total: 75, ssi: 0 },
    totalCases: 241,
    totalSsi: 0
  },
  {
    month: 'พฤษภาคม',
    clean: { total: 52, ssi: 1 },
    cleanContam: { total: 94, ssi: 0 },
    contam: { total: 5, ssi: 0 },
    dirty: { total: 72, ssi: 0 },
    totalCases: 223,
    totalSsi: 1,
    caseNotes: 'นายวินัย โชติจิระประภา - อายุ 53 HN 110435 Diag: Cfx. both bone Lt. leg (ORIF c DMT LCP Lt. tibia & fibula)'
  },
  {
    month: 'มิถุนายน',
    clean: { total: 55, ssi: 0 },
    cleanContam: { total: 111, ssi: 0 },
    contam: { total: 1, ssi: 0 },
    dirty: { total: 56, ssi: 0 },
    totalCases: 223,
    totalSsi: 0
  },
  {
    month: 'สรุปไตรมาส 3',
    isQuarterSummary: true,
    clean: { total: 191, ssi: 1 },
    cleanContam: { total: 285, ssi: 0 },
    contam: { total: 8, ssi: 0 },
    dirty: { total: 203, ssi: 0 },
    totalCases: 687,
    totalSsi: 1
  },
  {
    month: 'กรกฎาคม',
    clean: { total: 61, ssi: 0 },
    cleanContam: { total: 106, ssi: 0 },
    contam: { total: 3, ssi: 0 },
    dirty: { total: 70, ssi: 0 },
    totalCases: 240,
    totalSsi: 0
  },
  {
    month: 'สิงหาคม',
    clean: { total: 76, ssi: 0 },
    cleanContam: { total: 100, ssi: 0 },
    contam: { total: 2, ssi: 0 },
    dirty: { total: 53, ssi: 0 },
    totalCases: 231,
    totalSsi: 0
  },
  {
    month: 'กันยายน',
    clean: { total: 61, ssi: 0 },
    cleanContam: { total: 94, ssi: 0 },
    contam: { total: 1, ssi: 0 },
    dirty: { total: 51, ssi: 0 },
    totalCases: 207,
    totalSsi: 0
  },
  {
    month: 'สรุปไตรมาส 4',
    isQuarterSummary: true,
    clean: { total: 198, ssi: 0 },
    cleanContam: { total: 300, ssi: 0 },
    contam: { total: 6, ssi: 0 },
    dirty: { total: 174, ssi: 0 },
    totalCases: 678,
    totalSsi: 0
  },
  {
    month: 'รวมทั้งสิ้น (ปีงบ 2569)',
    isGrandTotal: true,
    clean: { total: 858, ssi: 3 },
    cleanContam: { total: 1134, ssi: 1 },
    contam: { total: 34, ssi: 2 },
    dirty: { total: 736, ssi: 2 },
    totalCases: 2762,
    totalSsi: 8,
    ssiRatePct: '0.29%'
  }
];

// 4. สถิติหัตถการสำคัญแยกตามสาขา (Pages 4-7)
export interface ProcedureSummaryItem {
  name: string;
  specialty: string;
  monthlyCounts: number[]; // 12 months
  totalCount: number;
}

export const OFFICIAL_TOP_PROCEDURES_2569: ProcedureSummaryItem[] = [
  {
    name: 'EGD (ส่องกล้องตรวจกระเพาะอาหาร)',
    specialty: 'ศัลยกรรมทั่วไป',
    monthlyCounts: [36, 44, 40, 24, 22, 20, 28, 34, 37, 25, 33, 26],
    totalCount: 369
  },
  {
    name: 'Cesarean Section (C/S ผ่าตัดคลอด)',
    specialty: 'สูติกรรม',
    monthlyCounts: [25, 26, 25, 27, 24, 25, 13, 23, 23, 27, 28, 24],
    totalCount: 290
  },
  {
    name: 'Excisional Debridement (ตัดแต่งแผล)',
    specialty: 'ศัลยกรรมทั่วไป',
    monthlyCounts: [14, 18, 16, 23, 24, 27, 37, 23, 17, 24, 9, 18],
    totalCount: 250
  },
  {
    name: 'Debridement Bone Fracture (แผลกระดูกหัก)',
    specialty: 'ศัลยกรรมกระดูก',
    monthlyCounts: [20, 13, 25, 16, 16, 27, 20, 17, 16, 19, 17, 18],
    totalCount: 224
  },
  {
    name: 'Colonoscopy (ส่องกล้องลำไส้ใหญ่)',
    specialty: 'ศัลยกรรมทั่วไป',
    monthlyCounts: [13, 24, 14, 21, 22, 16, 15, 16, 14, 11, 16, 16],
    totalCount: 198
  },
  {
    name: 'Excision / Biopsy ก้อนเนื้อเยื่ออ่อน',
    specialty: 'ศัลยกรรมทั่วไป',
    monthlyCounts: [25, 19, 21, 13, 9, 13, 10, 10, 11, 8, 12, 17],
    totalCount: 168
  },
  {
    name: 'Tubal Resection (TR ทำหมันหญิง)',
    specialty: 'สูติกรรม',
    monthlyCounts: [18, 22, 12, 13, 6, 16, 18, 11, 11, 12, 11, 12],
    totalCount: 162
  },
  {
    name: 'ECCE with IOL (ผ่าตัดต้อกระจกใส่เลนส์)',
    specialty: 'จักษุ',
    monthlyCounts: [47, 0, 0, 42, 0, 42, 0, 0, 0, 25, 0, 0],
    totalCount: 156
  },
  {
    name: 'Appendectomy (ผ่าตัดไส้ติ่งรวม Open+Lap)',
    specialty: 'ศัลยกรรมทั่วไป',
    monthlyCounts: [17, 10, 15, 8, 13, 10, 11, 12, 15, 18, 11, 7],
    totalCount: 147
  },
  {
    name: 'ORIF with LCP (ดามกระดูกหักแผ่น LCP)',
    specialty: 'ศัลยกรรมกระดูก',
    monthlyCounts: [8, 9, 20, 5, 3, 7, 5, 10, 5, 8, 2, 12],
    totalCount: 94
  },
  {
    name: 'Hernioplasty (ผ่าตัดไส้เลื่อนรวม Open+Lap)',
    specialty: 'ศัลยกรรมทั่วไป',
    monthlyCounts: [8, 6, 5, 6, 6, 7, 8, 5, 8, 2, 7, 4],
    totalCount: 72
  },
  {
    name: 'Cholecystectomy (ผ่าตัดถุงน้ำดี LC)',
    specialty: 'ศัลยกรรมทั่วไป',
    monthlyCounts: [4, 4, 6, 6, 6, 7, 4, 5, 5, 4, 11, 7],
    totalCount: 69
  },
  {
    name: 'Closed Reduction with K-Wire',
    specialty: 'ศัลยกรรมกระดูก',
    monthlyCounts: [1, 9, 2, 9, 10, 5, 1, 3, 7, 1, 7, 2],
    totalCount: 57
  },
  {
    name: 'ORIF with K-Wire',
    specialty: 'ศัลยกรรมกระดูก',
    monthlyCounts: [3, 4, 8, 4, 1, 3, 7, 2, 3, 7, 0, 12],
    totalCount: 54
  },
  {
    name: 'ERCP (ส่องกล้องท่อน้ำดีและตับอ่อน)',
    specialty: 'ศัลยกรรมทั่วไป',
    monthlyCounts: [2, 4, 2, 5, 1, 4, 0, 3, 3, 4, 3, 6],
    totalCount: 37
  }
];

/**
 * แปลงวันที่เป็นลำดับเดือนปีงบประมาณไทย (0 = ต.ค., 1 = พ.ย., ..., 11 = ก.ย.)
 */
export const getFiscalMonthIdx = (dateStr: string): number => {
  try {
    if (!dateStr) return 0;
    const trimmed = String(dateStr).trim();

    // Match YYYY-MM-DD or YYYY/MM/DD (CE or Buddhist Era)
    const isoMatch = trimmed.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})/);
    if (isoMatch) {
      const month = parseInt(isoMatch[2], 10);
      if (month >= 1 && month <= 12) {
        return (month - 1 + 3) % 12;
      }
    }

    // Match DD/MM/YYYY or DD-MM-YYYY (Thai date format, CE or Buddhist Era)
    const dmyMatch = trimmed.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{2,4})$/);
    if (dmyMatch) {
      const month = parseInt(dmyMatch[2], 10);
      if (month >= 1 && month <= 12) {
        return (month - 1 + 3) % 12;
      }
    }

    const d = new Date(trimmed);
    if (isNaN(d.getTime())) return 0;
    return (d.getMonth() + 3) % 12;
  } catch {
    return 0;
  }
};

/**
 * คำนวณตาราง 41 ตัวชี้วัดสำหรับปีงบประมาณ 2570 แบบ Real-time จากเคสที่บันทึก
 */
export const generateSummary2570 = (cases: SurgeryCase[]): IndicatorRow[] => {
  return OFFICIAL_SUMMARY_2569.map(row => {
    const monthly: number[] = new Array(12).fill(0);
    let total = 0;

    cases.forEach(c => {
      const mIdx = getFiscalMonthIdx(c.date);
      let match = false;

      switch (row.id) {
        case 1: // จำนวนผู้ป่วยผ่าตัดทั้งหมด
          match = true;
          break;
        case 2: // จำนวนผู้ป่วยผ่าตัดใหญ่
          match = c.operationSize === 'Major';
          break;
        case 3: // จำนวนผู้ป่วยผ่าตัดเล็ก
          match = c.operationSize === 'Minor';
          break;
        case 4: // จำนวนผู้ป่วยใน (IPD)
          match = c.patientType === 'IPD';
          break;
        case 5: // จำนวนผู้ป่วยนอก (OPD)
          match = c.patientType === 'OPD';
          break;
        case 6: // จำนวนผู้ป่วยผ่าตัดนอกเวลาราชการ
          match = c.timing === 'off_hours';
          break;
        case 7: // จำนวนผู้ป่วยผ่าตัดในเวลาราชการ
          match = c.timing === 'in_hours';
          break;
        case 8: // จำนวนผู้ป่วยผ่าตัดกรณีฉุกเฉิน (Emergency)
          match = c.urgency === 'Emergency';
          break;
        case 9: // จำนวนผู้ป่วยผ่าตัดกรณีไม่ฉุกเฉิน (Elective)
          match = c.urgency === 'Elective';
          break;
        case 13: // อัตราการติดเชื้อแผลผ่าตัด (Infection/SSI)
          match = Boolean(c.followUp?.ssiResult && c.followUp.ssiResult !== 'ไม่พบการติดเชื้อ');
          break;
        case 27: // การส่งชิ้นเนื้อตรวจทางพยาธิวิทยา
          match = c.pathology?.status === 'sent';
          break;
        case 37: // การผ่าตัดแบบวันเดียวกลับ (ODS)
          match = c.patientServiceType === 'ODS';
          break;
        case 38: // การผ่าตัดแผลเล็ก (MIS)
          match = c.patientServiceType === 'MIS';
          break;
        default:
          match = false;
      }

      if (match) {
        monthly[mIdx]++;
        total++;
      }
    });

    return {
      ...row,
      data: monthly,
      total
    };
  });
};
