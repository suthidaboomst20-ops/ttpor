import { SurgeryCase, ProcedureMaster, IncidentFollowUp, ProcedureCategory } from '../types/or-types';

export const SURGEONS_LIST = [
  'นพ. กิตติพงษ์ วัฒนศิริ (ศัลยแพทย์)',
  'พญ. ศศิธร พิชญพงศ์ (สูติ-นรีแพทย์)',
  'นพ. เอกชัย ปรีชาโชค (ศัลยแพทย์ออร์โธปิดิกส์)',
  'พญ. ปาริชาติ สมบูรณ์กิจ (จักษุแพทย์)',
  'นพ. ชนินทร์ อัศวนนท์ (ศัลยแพทย์ทางเดินปัสสาวะ)',
  'ทพ. ธนภัทร วงศ์เจริญ (ทันตแพทย์ศัลยศาสตร์ช่องปาก)'
];

export const NURSES_LIST = [
  'พว. รุ่งทิวา สุขประเสริฐ (OR-01)',
  'พว. สุภาภรณ์ ทิพยรัตน์ (OR-02)',
  'พว. วาสนา รัตนโชติ (OR-03)',
  'พว. จิราพร บุญสว่าง (OR-04)',
  'พว. อนุชา มิ่งขวัญ (OR-05)',
  'พว. ณัฐธิดา เจริญสุข (OR-06)',
  'พว. พิณทิพา แสงสุวรรณ (OR-07)'
];

export const SPECIALTIES_LIST = [
  'ศัลยกรรมทั่วไป',
  'สูติกรรม',
  'นรีเวชกรรม',
  'ออร์โธปิดิกส์ (กระดูกและข้อ)',
  'จักษุวิทยา (ตา)',
  'โสต ศอ นาสิก (หู คอ จมูก)',
  'ศัลยกรรมทางเดินปัสสาวะ',
  'ทันตกรรมและศัลยศาสตร์ช่องปาก',
  'ศัลยกรรมตกแต่งและอุบัติเหตุ'
];

export const BENEFIT_SCHEMES_LIST = [
  'บัตรทอง (สปสช.)',
  'ประกันสังคม',
  'สิทธิข้าราชการ / รัฐวิสาหกิจ',
  'ชำระเงินเอง',
  'พ.ร.บ. คุ้มครองผู้ประสบภัยจากรถ',
  'ประกันชีวิต / ประกันสุขภาพเอกชน'
];

export const INITIAL_PROCEDURES: ProcedureMaster[] = [
  {
    id: 'proc-01',
    code: '47.09',
    nameTh: 'การผ่าตัดตัดไส้ติ่ง (Appendectomy)',
    nameEn: 'Appendectomy',
    specialty: 'ศัลยกรรมทั่วไป',
    size: 'Major',
    avgDurationMinutes: 65,
    standardRoomCost: 4500,
    description: 'ผ่าตัดรักษาไส้ติ่งอักเสบเฉียบพลัน'
  },
  {
    id: 'proc-02',
    code: '74.1',
    nameTh: 'การผ่าคลอดทางหน้าท้อง (Cesarean Section: C/S)',
    nameEn: 'Cesarean section',
    specialty: 'สูติกรรม',
    size: 'Major',
    avgDurationMinutes: 50,
    standardRoomCost: 5500,
    description: 'ผ่าตัดทำคลอดทารกทางหน้าท้อง'
  },
  {
    id: 'proc-03',
    code: '66.32',
    nameTh: 'การทำหมันหญิงหลังคลอด (Tubal Resection: TR)',
    nameEn: 'Bilateral tubal ligation / resection',
    specialty: 'สูติกรรม',
    size: 'Minor',
    avgDurationMinutes: 30,
    standardRoomCost: 2500,
    description: 'ผ่าตัดทำหมันหญิงถาวร'
  },
  {
    id: 'proc-04',
    code: '53.05',
    nameTh: 'การผ่าตัดซ่อมแซมไส้เลื่อนขาหนีบ (Herniorrhaphy with mesh)',
    nameEn: 'Inguinal herniorrhaphy with mesh repair',
    specialty: 'ศัลยกรรมทั่วไป',
    size: 'Major',
    avgDurationMinutes: 75,
    standardRoomCost: 4800,
    description: 'ซ่อมแซมผนังหน้าท้องด้วยแผ่นเมชสังเคราะห์'
  },
  {
    id: 'proc-05',
    code: '79.35',
    nameTh: 'การผ่าตัดยึดตรึงกระดูกหักด้วยแผ่นโลหะ (ORIF)',
    nameEn: 'Open reduction and internal fixation',
    specialty: 'ออร์โธปิดิกส์ (กระดูกและข้อ)',
    size: 'Major',
    avgDurationMinutes: 90,
    standardRoomCost: 6500,
    description: 'การผ่าตัดจัดและดามกระดูกหัก'
  },
  {
    id: 'proc-06',
    code: '86.22',
    nameTh: 'การตัดเนื้อตายและล้างทำความสะอาดแผล (Debridement)',
    nameEn: 'Excisional debridement of wound/burn',
    specialty: 'ศัลยกรรมทั่วไป',
    size: 'Minor',
    avgDurationMinutes: 35,
    standardRoomCost: 2000,
    description: 'ตัดแต่งเนื้อตายแผลติดเชื้อหรือแผลเบาหวาน'
  },
  {
    id: 'proc-07',
    code: '51.23',
    nameTh: 'การผ่าตัดถุงน้ำดีผ่านกล้อง (Lap Cholecystectomy)',
    nameEn: 'Laparoscopic cholecystectomy',
    specialty: 'ศัลยกรรมทั่วไป',
    size: 'Major',
    avgDurationMinutes: 80,
    standardRoomCost: 7500,
    description: 'ผ่าตัดนิ่วในถุงน้ำดีแบบแผลเล็กผ่านกล้อง'
  },
  {
    id: 'proc-08',
    code: '13.41',
    nameTh: 'การผ่าตัดสลายต้อกระจกใส่เลนส์เทียม (Phacoemulsification)',
    nameEn: 'Phacoemulsification with intraocular lens',
    specialty: 'จักษุวิทยา (ตา)',
    size: 'Minor',
    avgDurationMinutes: 25,
    standardRoomCost: 3500,
    description: 'สลายต้อกระจกด้วยคลื่นเสียงความถี่สูง'
  },
  {
    id: 'proc-09',
    code: '86.3',
    nameTh: 'การผ่าตัดเนื้องอกเนื้อเยื่ออ่อน (Excision soft tissue mass)',
    nameEn: 'Excision of skin and subcutaneous mass',
    specialty: 'ศัลยกรรมทั่วไป',
    size: 'Minor',
    avgDurationMinutes: 30,
    standardRoomCost: 1800,
    description: 'ผ่าตัดก้อนไขมัน ถุงน้ำ หรือก้อนเนื้อผิวหนัง'
  },
  {
    id: 'proc-10',
    code: '23.19',
    nameTh: 'การผ่าตัดฟันคุดยาก (Impacted tooth removal)',
    nameEn: 'Surgical extraction of impacted tooth',
    specialty: 'ทันตกรรมและศัลยศาสตร์ช่องปาก',
    size: 'Minor',
    avgDurationMinutes: 40,
    standardRoomCost: 2200,
    description: 'ผ่าตัดกรอตัดฟันคุดที่อยู่ลึก'
  }
];

// เริ่มต้นระบบพร้อมใช้งานสำหรับเดือนใหม่ ปีงบประมาณ 2570 (ข้อมูลเคสว่างพร้อมบันทึก)
export const INITIAL_CASES: SurgeryCase[] = [];

export const INITIAL_INCIDENTS: IncidentFollowUp[] = [];

export const INITIAL_PROCEDURE_CATEGORIES: ProcedureCategory[] = [
  // ==========================================
  // 1. ศัลยกรรมทั่วไป (General Surgery) - Pages 1 & 2
  // ==========================================
  {
    id: 'cat-gs-01',
    specialty: 'ศัลยกรรมทั่วไป',
    name: 'Appendectomy',
    items: [
      { id: 'sub-app-open', name: 'Open', code: '47.09', manualAdjustment: 0 },
      { id: 'sub-app-explor', name: 'Explor', code: '47.0', manualAdjustment: 0 },
      { id: 'sub-app-lap', name: 'Lap', code: '47.01', manualAdjustment: 0 }
    ]
  },
  {
    id: 'cat-gs-02',
    specialty: 'ศัลยกรรมทั่วไป',
    name: 'Explor-lap',
    subtitle: 'Simple suture omentum graft / Lysis adhesion / Bowel resection / Organ repair',
    items: [
      { id: 'sub-explor-gen', name: 'Explor-lap (ทั่วไป)', code: '54.11', manualAdjustment: 0 },
      { id: 'sub-explor-omentum', name: 'Simple suture omentum graft', code: '54.11', manualAdjustment: 0 },
      { id: 'sub-explor-lysis', name: 'Lysis adhesion', code: '54.59', manualAdjustment: 0 },
      { id: 'sub-explor-lar', name: 'Low anterior resection : LAR', code: '48.63', manualAdjustment: 0 },
      { id: 'sub-explor-sb-resect', name: 'Small bowel resection', code: '45.62', manualAdjustment: 0 },
      { id: 'sub-explor-lb-resect', name: 'Large bowel resection', code: '45.79', manualAdjustment: 0 },
      { id: 'sub-explor-hemi', name: 'Hemicolectomy', code: '45.73', manualAdjustment: 0 },
      { id: 'sub-explor-subtotal-colo', name: 'Subtotal Colectomy', code: '45.8', manualAdjustment: 0 },
      { id: 'sub-explor-ss-anast', name: 'Small to small anastomosis', code: '45.91', manualAdjustment: 0 },
      { id: 'sub-explor-sl-anast', name: 'Small to Large anastomosis', code: '45.93', manualAdjustment: 0 },
      { id: 'sub-explor-sigm', name: 'Sigmoidectomy', code: '45.76', manualAdjustment: 0 },
      { id: 'sub-explor-total-gastr', name: 'Total gastrectomy', code: '43.99', manualAdjustment: 0 },
      { id: 'sub-explor-sub-gastr', name: 'Subtotal gastrectomy', code: '43.89', manualAdjustment: 0 },
      { id: 'sub-explor-omentect', name: 'Omentectomy', code: '54.4', manualAdjustment: 0 },
      { id: 'sub-explor-abdo-drain', name: 'Abdominal toilet/Drainage', code: '54.19', manualAdjustment: 0 },
      { id: 'sub-explor-gastrojej', name: 'Gastrojejunostomy', code: '44.39', manualAdjustment: 0 },
      { id: 'sub-explor-repair-mesent', name: 'Repair mesentery', code: '54.74', manualAdjustment: 0 },
      { id: 'sub-explor-suture-abdo-wall', name: 'Suture abdominal wall', code: '54.63', manualAdjustment: 0 },
      { id: 'sub-explor-nj-tube', name: 'N-J tube', code: '96.08', manualAdjustment: 0 },
      { id: 'sub-explor-sb-decomp', name: 'Small bowel decompression', code: '46.80', manualAdjustment: 0 },
      { id: 'sub-explor-suture-kidney', name: 'Suture kidney', code: '55.81', manualAdjustment: 0 },
      { id: 'sub-explor-cheng-jejunos', name: 'Cheng Jejunos', code: '46.39', manualAdjustment: 0 }
    ]
  },
  {
    id: 'cat-gs-03',
    specialty: 'ศัลยกรรมทั่วไป',
    name: 'Hernioplasty',
    items: [
      { id: 'sub-hernia-open', name: 'Open', code: '53.05', manualAdjustment: 0 }
    ],
    subGroups: [
      {
        id: 'grp-hernia-lap',
        name: 'Lap',
        items: [
          { id: 'sub-hernia-ipom', name: 'IPOM', code: '53.08', manualAdjustment: 0 },
          { id: 'sub-hernia-tapp', name: 'TAPP', code: '53.09', manualAdjustment: 0 }
        ]
      }
    ]
  },
  {
    id: 'cat-gs-04',
    specialty: 'ศัลยกรรมทั่วไป',
    name: 'Cholecystectomy',
    items: [
      { id: 'sub-chole-open', name: 'Open', code: '51.22', manualAdjustment: 0 },
      { id: 'sub-chole-lc', name: 'Lap / c IOC', code: '51.23', manualAdjustment: 0 }
    ]
  },
  {
    id: 'cat-gs-05',
    specialty: 'ศัลยกรรมทั่วไป',
    name: 'Colostomy',
    items: [
      { id: 'sub-colo-loop', name: 'Loop colostomy', code: '46.10', manualAdjustment: 0 },
      { id: 'sub-colo-perm', name: 'Permanent colostomy', code: '46.11', manualAdjustment: 0 },
      { id: 'sub-colo-drop', name: 'Drop colostomy', code: '46.52', manualAdjustment: 0 }
    ]
  },
  {
    id: 'cat-gs-06',
    specialty: 'ศัลยกรรมทั่วไป',
    name: 'MRM & Mastectomy (เต้านม)',
    items: [
      { id: 'sub-breast-mrm', name: 'MRM (Modified Radical Mastectomy)', code: '85.43', manualAdjustment: 0 },
      { id: 'sub-breast-mast', name: 'Mastectomy', code: '85.41', manualAdjustment: 0 }
    ]
  },
  {
    id: 'cat-gs-07',
    specialty: 'ศัลยกรรมทั่วไป',
    name: 'Vascular & Catheter insertion (สายฟอกเลือด/หลอดเลือด)',
    items: [
      { id: 'sub-vasc-tk-in', name: 'TK insertion', code: '38.93', manualAdjustment: 0 },
      { id: 'sub-vasc-dlc-in', name: 'DLC insertion', code: '38.95', manualAdjustment: 0 },
      { id: 'sub-vasc-perm-in', name: 'PERM cath', code: '38.97', manualAdjustment: 0 },
      { id: 'sub-vasc-tk-off', name: 'Off TK', code: '97.89', manualAdjustment: 0 },
      { id: 'sub-vasc-dlc-perm-off', name: 'Off DLC/PERM cath', code: '97.88', manualAdjustment: 0 }
    ]
  },
  {
    id: 'cat-gs-08',
    specialty: 'ศัลยกรรมทั่วไป',
    name: 'Anorectal (ทวารหนัก)',
    items: [
      { id: 'sub-ano-hemorr', name: 'Hemorrhoidectomy', code: '49.46', manualAdjustment: 0 },
      { id: 'sub-ano-fistula', name: 'Anal Fistulotomy', code: '49.12', manualAdjustment: 0 },
      { id: 'sub-ano-lis', name: 'LIS (Lateral Internal Sphincterotomy)', code: '49.51', manualAdjustment: 0 }
    ]
  },
  {
    id: 'cat-gs-09',
    specialty: 'ศัลยกรรมทั่วไป',
    name: 'Gastrostomy',
    items: [
      { id: 'sub-gastro-peg', name: 'PEG', code: '43.11', manualAdjustment: 0 },
      { id: 'sub-gastro-open', name: 'Open', code: '43.19', manualAdjustment: 0 }
    ]
  },
  {
    id: 'cat-gs-10',
    specialty: 'ศัลยกรรมทั่วไป',
    name: 'Laparoscopic (ผ่าตัดส่องกล้องช่องท้อง)',
    items: [
      { id: 'sub-lap-diag', name: 'Diagnosis', code: '54.21', manualAdjustment: 0 },
      { id: 'sub-lap-lar', name: 'LAR / AR', code: '48.63', manualAdjustment: 0 },
      { id: 'sub-lap-sigm', name: 'Sigmoidectomy', code: '45.76', manualAdjustment: 0 },
      { id: 'sub-lap-hemi', name: 'Hemicolectomy', code: '45.73', manualAdjustment: 0 },
      { id: 'sub-lap-loop-colo', name: 'Loop colostomy', code: '46.10', manualAdjustment: 0 },
      { id: 'sub-lap-cecect', name: 'Cecectomy', code: '45.41', manualAdjustment: 0 },
      { id: 'sub-lap-lysis', name: 'Lysis adhesion', code: '54.51', manualAdjustment: 0 }
    ]
  },
  {
    id: 'cat-gs-11',
    specialty: 'ศัลยกรรมทั่วไป',
    name: 'Amputation (ศัลยกรรมทั่วไป)',
    items: [
      { id: 'sub-amp-ak', name: 'Above Knee', code: '84.17', manualAdjustment: 0 },
      { id: 'sub-amp-bk', name: 'Below Knee', code: '84.15', manualAdjustment: 0 },
      { id: 'sub-amp-foot', name: 'Foot, Mid foot', code: '84.12', manualAdjustment: 0 },
      { id: 'sub-amp-finger-toe', name: 'Finger , Toe', code: '84.01', manualAdjustment: 0 },
      { id: 'sub-amp-disartic', name: 'Disarticulation', code: '84.16', manualAdjustment: 0 }
    ]
  },
  {
    id: 'cat-gs-12',
    specialty: 'ศัลยกรรมทั่วไป',
    name: 'หัตถการแผลและการผ่าตัดทั่วไป (General Wound & Minor Procedures)',
    items: [
      { id: 'sub-gen-cauter', name: 'Electrocauterization', code: '86.3', manualAdjustment: 0 },
      { id: 'sub-gen-rem-fb', name: 'Remove FB.', code: '98.20', manualAdjustment: 0 },
      { id: 'sub-gen-exc-bx', name: 'Excision/Biopsy', code: '86.11', manualAdjustment: 0 },
      { id: 'sub-gen-asp-id', name: 'Aspiration, I&D', code: '86.04', manualAdjustment: 0 },
      { id: 'sub-gen-exc-deb', name: 'Excisional Debridement', code: '86.22', manualAdjustment: 0 },
      { id: 'sub-gen-resuture', name: 'Resuture , suture, 2° suture', code: '86.59', manualAdjustment: 0 },
      { id: 'sub-gen-stump', name: 'Stump Closed', code: '84.40', manualAdjustment: 0 },
      { id: 'sub-gen-chg-gastros', name: 'เปลี่ยนสาย gastros', code: '97.02', manualAdjustment: 0 }
    ]
  },
  {
    id: 'cat-gs-13',
    specialty: 'ศัลยกรรมทั่วไป',
    name: 'Explor-wound (สำรวจบาดแผล)',
    items: [
      { id: 'sub-exp-muscle', name: 'Repair muscle', code: '83.65', manualAdjustment: 0 },
      { id: 'sub-exp-vessel', name: 'Repair vessel', code: '39.31', manualAdjustment: 0 },
      { id: 'sub-exp-drain', name: 'ใส่ Drain ระบายหนอง', code: '86.04', manualAdjustment: 0 }
    ]
  },
  {
    id: 'cat-gs-14',
    specialty: 'ศัลยกรรมทั่วไป',
    name: 'EGD (ส่องกล้องทางเดินอาหารส่วนบน)',
    items: [
      { id: 'sub-egd-main', name: 'EGD', code: '45.13', manualAdjustment: 0 },
      { id: 'sub-egd-clotest', name: 'Clotest, Biopsy', code: '45.16', manualAdjustment: 0 },
      { id: 'sub-egd-rbl', name: 'RBL', code: '42.33', manualAdjustment: 0 },
      { id: 'sub-egd-stop-bleed', name: 'Stop bleed', code: '44.43', manualAdjustment: 0 },
      { id: 'sub-egd-rem-fb', name: 'Remove FB', code: '98.02', manualAdjustment: 0 }
    ]
  },
  {
    id: 'cat-gs-15',
    specialty: 'ศัลยกรรมทั่วไป',
    name: 'Colonoscopy (ส่องกล้องลำไส้ใหญ่)',
    items: [
      { id: 'sub-colo-main', name: 'Colonoscopy', code: '45.23', manualAdjustment: 0 },
      { id: 'sub-colo-polyp', name: 'Polypectomy', code: '45.42', manualAdjustment: 0 },
      { id: 'sub-colo-biopsy', name: 'Biopsy', code: '45.25', manualAdjustment: 0 },
      { id: 'sub-colo-stop-bleed', name: 'Stop bleed / APC', code: '45.43', manualAdjustment: 0 },
      { id: 'sub-colo-sigmoido', name: 'Sigmoidoscopy', code: '45.24', manualAdjustment: 0 }
    ]
  },
  {
    id: 'cat-gs-16',
    specialty: 'ศัลยกรรมทั่วไป',
    name: 'ERCP (ส่องกล้องตรวจท่อน้ำดีและตับอ่อน)',
    items: [
      { id: 'sub-ercp-main', name: 'ERCP (51.10)', code: '51.10', manualAdjustment: 0 },
      { id: 'sub-ercp-stone', name: 'Remove stone (51.88)', code: '51.88', manualAdjustment: 0 },
      { id: 'sub-ercp-stent', name: 'Insert stent (51.87)', code: '51.87', manualAdjustment: 0 },
      { id: 'sub-ercp-rem-stent', name: 'Remove st with insert stent', code: '51.87', manualAdjustment: 0 }
    ]
  },
  {
    id: 'cat-gs-17',
    specialty: 'ศัลยกรรมทั่วไป',
    name: 'หัตถการและการตรวจวินิจฉัยอื่นๆ (Other Procedures & Diagnostic)',
    items: [
      { id: 'sub-oth-icd', name: 'ICD insertion', code: '34.04', manualAdjustment: 0 },
      { id: 'sub-oth-fna', name: 'FNA', code: '86.11', manualAdjustment: 0 },
      { id: 'sub-oth-cnbx', name: 'CNBx', code: '85.11', manualAdjustment: 0 },
      { id: 'sub-oth-suture-off', name: 'ตัดไหม', code: '97.89', manualAdjustment: 0 },
      { id: 'sub-oth-dressing', name: 'ทำแผล', code: '93.57', manualAdjustment: 0 },
      { id: 'sub-oth-triam', name: 'ฉีดยา triam', code: '99.23', manualAdjustment: 0 },
      { id: 'sub-oth-exam', name: 'Examination', code: '89.07', manualAdjustment: 0 },
      { id: 'sub-oth-rv-fistula', name: 'RV fistulectomy', code: '70.73', manualAdjustment: 0 },
      { id: 'sub-oth-cline', name: 'C-line', code: '38.93', manualAdjustment: 0 },
      { id: 'sub-oth-uretra', name: 'ฉีดสี Uretra', code: '87.76', manualAdjustment: 0 },
      { id: 'sub-oth-nj-stent', name: 'NJ stent', code: '96.08', manualAdjustment: 0 },
      { id: 'sub-oth-stgh', name: 'STGH', code: '86.69', manualAdjustment: 0 },
      { id: 'sub-oth-suture-art', name: 'Suture artery', code: '39.31', manualAdjustment: 0 }
    ]
  },

  // ==========================================
  // 2. ระบบกระดูกและข้อ (Orthopedics) - Pages 2 & 3
  // ==========================================
  {
    id: 'cat-ortho-01',
    specialty: 'ระบบกระดูกและข้อ',
    name: 'Amputation (ระบบกระดูกและข้อ)',
    items: [
      { id: 'sub-o-amp-finger', name: 'Finger', code: '84.01', manualAdjustment: 0 },
      { id: 'sub-o-amp-toe', name: 'Toe', code: '84.11', manualAdjustment: 0 },
      { id: 'sub-o-amp-hand', name: 'Amputation of hand', code: '84.03', manualAdjustment: 0 },
      { id: 'sub-o-amp-ak', name: 'AK. Amputation', code: '84.17', manualAdjustment: 0 },
      { id: 'sub-o-amp-bk', name: 'BK. Amputation', code: '84.15', manualAdjustment: 0 },
      { id: 'sub-o-amp-disartic', name: 'Disarticulation', code: '84.16', manualAdjustment: 0 }
    ]
  },
  {
    id: 'cat-ortho-02',
    specialty: 'ระบบกระดูกและข้อ',
    name: 'Close reduction (ดึงกระดูกเข้าที่)',
    items: [
      { id: 'sub-o-cr-disloc', name: 'Dislocation', code: '79.70', manualAdjustment: 0 },
      { id: 'sub-o-cr-no-if', name: 'without internal fixation', code: '79.00', manualAdjustment: 0 }
    ]
  },
  {
    id: 'cat-ortho-03',
    specialty: 'ระบบกระดูกและข้อ',
    name: 'Closed reduction of fracture with internal fixation',
    subtitle: 'IM nail / PFNA / K-wire / Cannulate screw / Screw',
    items: [
      { id: 'sub-o-crif-im', name: 'IM nail', code: '79.15', manualAdjustment: 0 },
      { id: 'sub-o-crif-pfna', name: 'PFNA', code: '79.15', manualAdjustment: 0 },
      { id: 'sub-o-crif-kwire', name: 'K-wire', code: '79.11', manualAdjustment: 0 },
      { id: 'sub-o-crif-cannulate', name: 'Cannulate screw', code: '79.15', manualAdjustment: 0 },
      { id: 'sub-o-crif-cement', name: 'Antibiotic cement', code: '84.56', manualAdjustment: 0 },
      { id: 'sub-o-crif-screw', name: 'Screw', code: '79.15', manualAdjustment: 0 }
    ]
  },
  {
    id: 'cat-ortho-04',
    specialty: 'ระบบกระดูกและข้อ',
    name: 'Open reduction (ORIF - ผ่าตัดจัดกระดูกและยึดโลหะ)',
    items: [
      { id: 'sub-o-orif-kwire', name: 'ORIF c K-Wire', code: '79.31', manualAdjustment: 0 },
      { id: 'sub-o-orif-tbw', name: 'ORIF c TBW', code: '79.36', manualAdjustment: 0 },
      { id: 'sub-o-orif-cannulate', name: 'ORIF c Cannulate screw', code: '79.35', manualAdjustment: 0 },
      { id: 'sub-o-orif-pfna', name: 'ORIF c PFNA', code: '79.35', manualAdjustment: 0 },
      { id: 'sub-o-orif-fiber', name: 'Fiber wire', code: '79.30', manualAdjustment: 0 }
    ],
    subGroups: [
      {
        id: 'grp-orif-ps',
        name: 'ORIF c P&S',
        items: [
          { id: 'sub-o-orif-screw', name: 'screw', code: '79.35', manualAdjustment: 0 },
          { id: 'sub-o-orif-lcp', name: 'LCP', code: '79.35', manualAdjustment: 0 },
          { id: 'sub-o-orif-dcp', name: 'DCP', code: '79.36', manualAdjustment: 0 }
        ]
      }
    ]
  },
  {
    id: 'cat-ortho-05',
    specialty: 'ระบบกระดูกและข้อ',
    name: 'Removal of Implant & Wound (ถอดโลหะและเย็บแผลกระดูก)',
    items: [
      { id: 'sub-o-rem-ps', name: 'Remove P&S', code: '78.60', manualAdjustment: 0 },
      { id: 'sub-o-rem-exfix', name: 'Remove External fixation', code: '78.69', manualAdjustment: 0 },
      { id: 'sub-o-rem-suture', name: 'suture wound', code: '86.59', manualAdjustment: 0 },
      { id: 'sub-o-rem-kwire', name: 'Remove k-wire', code: '78.60', manualAdjustment: 0 },
      { id: 'sub-o-rem-bonegraft', name: 'Remove bone graft', code: '78.60', manualAdjustment: 0 },
      { id: 'sub-o-rem-ftsg', name: 'full thickness skin graft', code: '86.63', manualAdjustment: 0 }
    ]
  },
  {
    id: 'cat-ortho-06',
    specialty: 'ระบบกระดูกและข้อ',
    name: 'Arthroplasty (ผ่าตัดเปลี่ยนข้อเทียม)',
    items: [
      { id: 'sub-o-arth-hip', name: 'Total Hip', code: '81.51', manualAdjustment: 0 },
      { id: 'sub-o-arth-knee', name: 'Total Knee', code: '81.54', manualAdjustment: 0 },
      { id: 'sub-o-arth-hemi', name: 'Hemiarthroplasty (Bipolar)', code: '81.52', manualAdjustment: 0 }
    ]
  },
  {
    id: 'cat-ortho-07',
    specialty: 'ระบบกระดูกและข้อ',
    name: 'External Fixation & Traction (ยึดตรึงภายนอกและดึงถ่วง)',
    items: [
      { id: 'sub-o-exfix-leg', name: 'Leg', code: '78.17', manualAdjustment: 0 },
      { id: 'sub-o-exfix-forearm', name: 'Forearm', code: '78.13', manualAdjustment: 0 },
      { id: 'sub-o-exfix-traction', name: 'Skeletal Traction', code: '93.44', manualAdjustment: 0 }
    ]
  },
  {
    id: 'cat-ortho-08',
    specialty: 'ระบบกระดูกและข้อ',
    name: 'Soft Tissue, Tendon & Nerve (เอ็น เส้นประสาท หลอดเลือด)',
    items: [
      { id: 'sub-o-myoteno', name: 'Myotenoplasty (ต่อเส้นเอ็น)', code: '83.88', manualAdjustment: 0 },
      { id: 'sub-o-digital-nerve', name: 'Digital nerve (ต่อเส้นประสาท)', code: '04.74', manualAdjustment: 0 },
      { id: 'sub-o-suture-art', name: 'Suture of artery (ต่อเส้นเลือด)', code: '39.31', manualAdjustment: 0 },
      { id: 'sub-o-tendon-repair', name: 'ซ่อม tendon', code: '83.64', manualAdjustment: 0 },
      { id: 'sub-o-achillo', name: 'Achillorrhaphy', code: '83.64', manualAdjustment: 0 }
    ]
  },
  {
    id: 'cat-ortho-09',
    specialty: 'ระบบกระดูกและข้อ',
    name: 'Debridement (ตัดแต่งบาดแผลกระดูกและเนื้อตาย)',
    items: [
      { id: 'sub-o-deb-bone', name: 'DB bone fracture', code: '77.60', manualAdjustment: 0 },
      { id: 'sub-o-deb-wound', name: 'DB wound', code: '86.22', manualAdjustment: 0 },
      { id: 'sub-o-deb-nailbed', name: 'DB nail bed', code: '86.27', manualAdjustment: 0 },
      { id: 'sub-o-deb-flap', name: 'Flap graft', code: '86.70', manualAdjustment: 0 },
      { id: 'sub-o-deb-stsg', name: 'STSG', code: '86.60', manualAdjustment: 0 }
    ]
  },
  {
    id: 'cat-ortho-10',
    specialty: 'ระบบกระดูกและข้อ',
    name: 'หัตถการกระดูกและข้อย่อยอื่นๆ (Other Orthopedic Operations)',
    items: [
      { id: 'sub-o-arthrotomy', name: 'Open arthrotomy', code: '80.10', manualAdjustment: 0 },
      { id: 'sub-o-sequest', name: 'Sequestrectomy', code: '77.00', manualAdjustment: 0 },
      { id: 'sub-o-carpal', name: 'Release carpal tunnel', code: '04.43', manualAdjustment: 0 },
      { id: 'sub-o-ganglion', name: 'Excision ganglion cyst', code: '83.39', manualAdjustment: 0 },
      { id: 'sub-o-trigger', name: 'Release trigger finger', code: '82.01', manualAdjustment: 0 },
      { id: 'sub-o-repair-muscle', name: 'repair muscle', code: '83.65', manualAdjustment: 0 },
      { id: 'sub-o-inj-back', name: 'ฉีดหลัง', code: '03.92', manualAdjustment: 0 },
      { id: 'sub-o-inj-knee', name: 'ฉีดเข่า', code: '81.92', manualAdjustment: 0 },
      { id: 'sub-o-repair-nailbed', name: 'Repair nail bed', code: '86.81', manualAdjustment: 0 },
      { id: 'sub-o-decompress', name: 'Decompress', code: '03.09', manualAdjustment: 0 },
      { id: 'sub-o-clubfoot', name: 'Release club foot', code: '83.84', manualAdjustment: 0 },
      { id: 'sub-o-wedge-osteo', name: 'wage osteotomy', code: '77.20', manualAdjustment: 0 },
      { id: 'sub-o-put-bonegraft', name: 'ใส่ bone graft', code: '78.00', manualAdjustment: 0 },
      { id: 'sub-o-put-cement', name: 'ใส่ bone cement', code: '84.56', manualAdjustment: 0 },
      { id: 'sub-o-rem-fb', name: 'Remove FB.', code: '98.20', manualAdjustment: 0 },
      { id: 'sub-o-fasciotomy', name: 'Fasciotomy', code: '83.14', manualAdjustment: 0 }
    ]
  },

  // ==========================================
  // 3. จักษุ (Ophthalmology) - Page 3 Bottom
  // ==========================================
  {
    id: 'cat-eye-01',
    specialty: 'จักษุ',
    name: 'ผ่าตัดตา (Ophthalmic Surgery)',
    items: [
      { id: 'sub-eye-pe', name: 'PE c IOL', code: '13.41', manualAdjustment: 0 },
      { id: 'sub-eye-ecce', name: 'ECCE c IOL', code: '13.2', manualAdjustment: 0 },
      { id: 'sub-eye-pterygium', name: 'Excision pterygium', code: '11.39', manualAdjustment: 0 }
    ]
  },

  // ==========================================
  // 4. สูติกรรม (Obstetrics)
  // ==========================================
  {
    id: 'cat-obs-01',
    specialty: 'สูติกรรม',
    name: 'Cesarean Section (C/S - ผ่าตัดคลอด)',
    items: [
      { id: 'sub-cs-cs', name: 'C/S (ผ่าตัดคลอด)', code: '74.1', manualAdjustment: 0 },
      { id: 'sub-cs-tr', name: 'C/S c TR (ผ่าคลอดพร้อมทำหมัน)', code: '74.1', manualAdjustment: 0 },
      { id: 'sub-cs-explor', name: 'Explor C/S', code: '74.99', manualAdjustment: 0 }
    ]
  },
  {
    id: 'cat-obs-02',
    specialty: 'สูติกรรม',
    name: 'Tubal Resection (TR - ทำหมัน)',
    items: [
      { id: 'sub-tr-pp', name: 'Postpartum TR (ทำหมันเปียก)', code: '66.32', manualAdjustment: 0 },
      { id: 'sub-tr-interval', name: 'Interval TR (ทำหมันแห้ง)', code: '66.39', manualAdjustment: 0 }
    ]
  },

  // ==========================================
  // 5. นรีเวชกรรม (Gynecology)
  // ==========================================
  {
    id: 'cat-gyn-01',
    specialty: 'นรีเวชกรรม',
    name: 'Dilatation and Curettage (ขูดมดลูก)',
    items: [
      { id: 'sub-dc-diag', name: 'D&C (ขูดมดลูกทั่วไป)', code: '69.09', manualAdjustment: 0 },
      { id: 'sub-dc-frac', name: 'Fractional curettage', code: '69.02', manualAdjustment: 0 }
    ]
  },
  {
    id: 'cat-gyn-02',
    specialty: 'นรีเวชกรรม',
    name: 'Hysterectomy & Adnexal (มดลูกและรังไข่)',
    items: [
      { id: 'sub-tah-bso', name: 'TAH with BSO', code: '68.4', manualAdjustment: 0 },
      { id: 'sub-tah-only', name: 'TAH without BSO', code: '68.3', manualAdjustment: 0 },
      { id: 'sub-ovarian-cyst', name: 'Ovarian Cystectomy', code: '65.29', manualAdjustment: 0 },
      { id: 'sub-salping', name: 'Salpingectomy', code: '66.62', manualAdjustment: 0 }
    ]
  },
  {
    id: 'cat-gyn-03',
    specialty: 'นรีเวชกรรม',
    name: 'Perineal & Minor GYN (ฝีเย็บและสูตินรีเวชย่อย)',
    items: [
      { id: 'sub-perineal-tear', name: 'Repair 3rd/4th degree tear', code: '75.69', manualAdjustment: 0 },
      { id: 'sub-bartho-marsup', name: 'Marsupialization (ต่อมบาร์โธลิน)', code: '71.23', manualAdjustment: 0 },
      { id: 'sub-bx-cervix', name: 'Biopsy cervix', code: '67.12', manualAdjustment: 0 },
      { id: 'sub-exc-vaginal', name: 'Excision vaginal / vulva mass', code: '70.33', manualAdjustment: 0 }
    ]
  },

  // ==========================================
  // 6. อื่น ๆ (Other Specialties)
  // ==========================================
  {
    id: 'cat-other-01',
    specialty: 'อื่น ๆ',
    name: 'หัตถการช่องปากและฟัน (Oral & Dental Surgery)',
    items: [
      { id: 'sub-dent-impact', name: 'Impacted tooth removal (ผ่าฟันคุด)', code: '23.19', manualAdjustment: 0 }
    ]
  }
];
