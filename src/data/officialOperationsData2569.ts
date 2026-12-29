/**
 * ข้อมูลสถิติหัตถการผ่าตัดแยกรายรายการ (แยก operation 2569)
 * อ้างอิงตามหัวข้อและลำดับจากไฟล์เอกสารหน้า 4 - 7 โรงพยาบาลทองผาภูมิ
 * แยกเฉพาะ 5 หมวดตามเอกสาร: ศัลยกรรมทั่วไป, ระบบกระดูกและข้อ, จักษุ, นรีเวชกรรม, สูติกรรม
 */

export const PDF_OPERATIONS_SPECIALTIES = [
  'ศัลยกรรมทั่วไป',
  'ระบบกระดูกและข้อ',
  'จักษุ',
  'นรีเวชกรรม',
  'สูติกรรม'
] as const;

export type PdfOperationSpecialty = (typeof PDF_OPERATIONS_SPECIALTIES)[number];

export interface OperationItemDetail {
  id: string;
  specialty: PdfOperationSpecialty;
  category?: string; // หัวข้อหลักภายในหมวดตามเอกสาร (ถ้ามี)
  subGroup?: string; // หัวข้อย่อยซ้อน (ถ้ามี)
  name: string;
  indentLevel?: 0 | 1 | 2;
  monthly: (number | string)[]; // 12 เดือน (ต.ค. - ก.ย.)
  total: number | string;
  isHeader?: boolean; // แถวหัวข้อกลุ่มที่ไม่มีตัวเลข
  isTotal?: boolean; // แถวสรุปยอดรวม (Total ... / รวม)
  totalGroup?: string; // รหัสกลุ่มสำหรับรวมยอดอัตโนมัติในปี 2570
  matchKeywords?: string[]; // คำค้นสำรองสำหรับจับคู่ข้อมูลผู้ป่วยปี 2570
}

const ZERO_MONTHS: number[] = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];

export const OFFICIAL_OPERATIONS_CATALOG_2569: OperationItemDetail[] = [
  // ============================================================================
  // 1. ศัลยกรรมทั่วไป
  // ============================================================================
  {
    id: 'op-gs-app-hdr',
    specialty: 'ศัลยกรรมทั่วไป',
    category: 'Appendectomy',
    name: 'Appendectomy',
    monthly: [],
    total: '',
    isHeader: true
  },
  {
    id: 'op-gs-app-open',
    specialty: 'ศัลยกรรมทั่วไป',
    category: 'Appendectomy',
    name: '- Open',
    indentLevel: 1,
    monthly: [6, 3, 7, 3, 7, 3, 2, 5, 2, 7, 6, 2],
    total: 53,
    totalGroup: 'gs-appendectomy',
    matchKeywords: ['appendectomy : open', 'open appendectomy', 'appendectomy open']
  },
  {
    id: 'op-gs-app-explor',
    specialty: 'ศัลยกรรมทั่วไป',
    category: 'Appendectomy',
    name: '- Explor',
    indentLevel: 1,
    monthly: [2, 2, 1, 0, 1, 0, 0, 2, 0, 0, 1, 0],
    total: 9,
    totalGroup: 'gs-appendectomy',
    matchKeywords: ['appendectomy : explor', 'explor appendectomy', 'appendectomy explor']
  },
  {
    id: 'op-gs-app-lap',
    specialty: 'ศัลยกรรมทั่วไป',
    category: 'Appendectomy',
    name: '- Lap',
    indentLevel: 1,
    monthly: [9, 5, 7, 5, 5, 7, 9, 5, 13, 11, 4, 5],
    total: 85,
    totalGroup: 'gs-appendectomy',
    matchKeywords: ['appendectomy : lap', 'lap appendectomy', 'laparoscopic appendectomy']
  },
  {
    id: 'op-gs-app-total',
    specialty: 'ศัลยกรรมทั่วไป',
    category: 'Appendectomy',
    name: 'Total Appendectomy',
    monthly: [17, 10, 15, 8, 13, 10, 11, 12, 15, 18, 11, 7],
    total: 147,
    isTotal: true,
    totalGroup: 'gs-appendectomy'
  },

  // Explor-lap group
  {
    id: 'op-gs-explor-main',
    specialty: 'ศัลยกรรมทั่วไป',
    category: 'Explor-lap',
    name: 'Explor-lap',
    monthly: [0, 0, 0, 1, 1, 1, 0, 0, 2, 1, 0, 0],
    total: 6,
    totalGroup: 'gs-explor',
    matchKeywords: ['explor-lap (ทั่วไป)', 'explor_lap', 'exploratory laparotomy', 'explor lap']
  },
  {
    id: 'op-gs-explor-suture',
    specialty: 'ศัลยกรรมทั่วไป',
    category: 'Explor-lap',
    name: '- Simple suture omentum graft',
    indentLevel: 1,
    monthly: [2, 2, 0, 1, 0, 5, 1, 3, 4, 3, 0, 0],
    total: 21,
    totalGroup: 'gs-explor',
    matchKeywords: ['simple suture', 'omentum graft', 'omental patch', 'omental plug']
  },
  {
    id: 'op-gs-explor-lysis',
    specialty: 'ศัลยกรรมทั่วไป',
    category: 'Explor-lap',
    name: '- Lysis adhesion',
    indentLevel: 1,
    monthly: [1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0],
    total: 2,
    totalGroup: 'gs-explor',
    matchKeywords: ['explor-lap : lysis adhesion', 'lysis adhesion']
  },
  {
    id: 'op-gs-explor-lar',
    specialty: 'ศัลยกรรมทั่วไป',
    category: 'Explor-lap',
    name: '- Low anterior resection : LAR',
    indentLevel: 1,
    monthly: [...ZERO_MONTHS],
    total: 0,
    totalGroup: 'gs-explor',
    matchKeywords: ['low anterior resection', 'lar']
  },
  {
    id: 'op-gs-explor-sbr',
    specialty: 'ศัลยกรรมทั่วไป',
    category: 'Explor-lap',
    name: '- Small bowel resection',
    indentLevel: 1,
    monthly: [0, 0, 2, 1, 0, 0, 0, 0, 0, 0, 0, 0],
    total: 3,
    totalGroup: 'gs-explor',
    matchKeywords: ['small bowel resection']
  },
  {
    id: 'op-gs-explor-lbr',
    specialty: 'ศัลยกรรมทั่วไป',
    category: 'Explor-lap',
    name: '- Large bowel resection',
    indentLevel: 1,
    monthly: [...ZERO_MONTHS],
    total: 0,
    totalGroup: 'gs-explor',
    matchKeywords: ['large bowel resection']
  },
  {
    id: 'op-gs-explor-hemi',
    specialty: 'ศัลยกรรมทั่วไป',
    category: 'Explor-lap',
    name: '- Hemicolectomy',
    indentLevel: 1,
    monthly: [0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0],
    total: 1,
    totalGroup: 'gs-explor',
    matchKeywords: ['explor-lap : hemicolectomy', 'hemicolectomy']
  },
  {
    id: 'op-gs-explor-subtotal-colectomy',
    specialty: 'ศัลยกรรมทั่วไป',
    category: 'Explor-lap',
    name: '- Subtotal Colectomy',
    indentLevel: 1,
    monthly: [...ZERO_MONTHS],
    total: 0,
    totalGroup: 'gs-explor',
    matchKeywords: ['subtotal colectomy']
  },
  {
    id: 'op-gs-explor-ss-anast',
    specialty: 'ศัลยกรรมทั่วไป',
    category: 'Explor-lap',
    name: '- Small to small anastomosis',
    indentLevel: 1,
    monthly: [...ZERO_MONTHS],
    total: 0,
    totalGroup: 'gs-explor',
    matchKeywords: ['small to small anastomosis']
  },
  {
    id: 'op-gs-explor-sl-anast',
    specialty: 'ศัลยกรรมทั่วไป',
    category: 'Explor-lap',
    name: '- Small to Large anastomosis',
    indentLevel: 1,
    monthly: [...ZERO_MONTHS],
    total: 0,
    totalGroup: 'gs-explor',
    matchKeywords: ['small to large anastomosis']
  },
  {
    id: 'op-gs-explor-sigmoid',
    specialty: 'ศัลยกรรมทั่วไป',
    category: 'Explor-lap',
    name: '- Sigmoidectomy',
    indentLevel: 1,
    monthly: [0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0],
    total: 1,
    totalGroup: 'gs-explor',
    matchKeywords: ['explor-lap : sigmoidectomy', 'sigmoidectomy']
  },
  {
    id: 'op-gs-explor-total-gastrect',
    specialty: 'ศัลยกรรมทั่วไป',
    category: 'Explor-lap',
    name: '- Total gastrectomy',
    indentLevel: 1,
    monthly: [0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    total: 1,
    totalGroup: 'gs-explor',
    matchKeywords: ['total gastrectomy', 'tatal gastrectomy']
  },
  {
    id: 'op-gs-explor-sub-gastrect',
    specialty: 'ศัลยกรรมทั่วไป',
    category: 'Explor-lap',
    name: '- Subtotal gastrectomy',
    indentLevel: 1,
    monthly: [...ZERO_MONTHS],
    total: 0,
    totalGroup: 'gs-explor',
    matchKeywords: ['subtotal gastrectomy']
  },
  {
    id: 'op-gs-explor-omentectomy',
    specialty: 'ศัลยกรรมทั่วไป',
    category: 'Explor-lap',
    name: 'Omentectomy',
    indentLevel: 1,
    monthly: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
    total: 1,
    totalGroup: 'gs-explor',
    matchKeywords: ['omentectomy']
  },
  {
    id: 'op-gs-explor-toilet',
    specialty: 'ศัลยกรรมทั่วไป',
    category: 'Explor-lap',
    name: '- Abdominal toilet/Drainage',
    indentLevel: 1,
    monthly: [...ZERO_MONTHS],
    total: 0,
    totalGroup: 'gs-explor',
    matchKeywords: ['abdominal toilet', 'abdominal drainage']
  },
  {
    id: 'op-gs-explor-gastrojej',
    specialty: 'ศัลยกรรมทั่วไป',
    category: 'Explor-lap',
    name: '- Gastrojejunostomy',
    indentLevel: 1,
    monthly: [...ZERO_MONTHS],
    total: 0,
    totalGroup: 'gs-explor',
    matchKeywords: ['gastrojejunostomy']
  },
  {
    id: 'op-gs-explor-mesentary',
    specialty: 'ศัลยกรรมทั่วไป',
    category: 'Explor-lap',
    name: '- Repair mesentary',
    indentLevel: 1,
    monthly: [...ZERO_MONTHS],
    total: 0,
    totalGroup: 'gs-explor',
    matchKeywords: ['repair mesentary', 'repair mesentery']
  },
  {
    id: 'op-gs-explor-abdo-wall',
    specialty: 'ศัลยกรรมทั่วไป',
    category: 'Explor-lap',
    name: '- Suture abdominal wall',
    indentLevel: 1,
    monthly: [...ZERO_MONTHS],
    total: 0,
    totalGroup: 'gs-explor',
    matchKeywords: ['suture abdominal wall']
  },
  {
    id: 'op-gs-explor-njtube',
    specialty: 'ศัลยกรรมทั่วไป',
    category: 'Explor-lap',
    name: '- N-J tube',
    indentLevel: 1,
    monthly: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0],
    total: 1,
    totalGroup: 'gs-explor',
    matchKeywords: ['n-j tube', 'nj tube']
  },
  {
    id: 'op-gs-explor-sb-decomp',
    specialty: 'ศัลยกรรมทั่วไป',
    category: 'Explor-lap',
    name: 'Small bowel decompression',
    indentLevel: 1,
    monthly: [0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    total: 1,
    totalGroup: 'gs-explor',
    matchKeywords: ['small bowel decompression', 'small bowel decomoression']
  },
  {
    id: 'op-gs-explor-suture-kidney',
    specialty: 'ศัลยกรรมทั่วไป',
    category: 'Explor-lap',
    name: 'suture kidney',
    indentLevel: 1,
    monthly: [0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
    total: 1,
    totalGroup: 'gs-explor',
    matchKeywords: ['suture kidney']
  },
  {
    id: 'op-gs-explor-cheng-jejunos',
    specialty: 'ศัลยกรรมทั่วไป',
    category: 'Explor-lap',
    name: 'Cheng Jejunos',
    indentLevel: 1,
    monthly: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0],
    total: 1,
    totalGroup: 'gs-explor',
    matchKeywords: ['cheng jejunos', 'jejunostomy']
  },
  {
    id: 'op-gs-explor-total',
    specialty: 'ศัลยกรรมทั่วไป',
    category: 'Explor-lap',
    name: 'Total Explor',
    monthly: [3, 3, 3, 3, 2, 8, 1, 3, 7, 4, 2, 1],
    total: 40,
    isTotal: true,
    totalGroup: 'gs-explor'
  },

  // Hernioplasty group
  {
    id: 'op-gs-hernia-hdr',
    specialty: 'ศัลยกรรมทั่วไป',
    category: 'Hernioplasty',
    name: 'Hernioplasty',
    monthly: [],
    total: '',
    isHeader: true
  },
  {
    id: 'op-gs-hernia-open',
    specialty: 'ศัลยกรรมทั่วไป',
    category: 'Hernioplasty',
    name: '- Open',
    indentLevel: 1,
    monthly: [8, 3, 4, 6, 6, 7, 6, 5, 8, 2, 6, 4],
    total: 65,
    totalGroup: 'gs-hernioplasty',
    matchKeywords: ['hernioplasty : open', 'open hernioplasty', 'hernioplasty c mesh']
  },
  {
    id: 'op-gs-hernia-lap',
    specialty: 'ศัลยกรรมทั่วไป',
    category: 'Hernioplasty',
    subGroup: 'Lap',
    name: '- Lap',
    indentLevel: 1,
    monthly: [...ZERO_MONTHS],
    total: 0,
    totalGroup: 'gs-hernioplasty',
    matchKeywords: ['hernioplasty : lap', 'lap hernioplasty']
  },
  {
    id: 'op-gs-hernia-ipom',
    specialty: 'ศัลยกรรมทั่วไป',
    category: 'Hernioplasty',
    subGroup: 'Lap',
    name: '- IPOM',
    indentLevel: 2,
    monthly: [0, 1, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0],
    total: 3,
    totalGroup: 'gs-hernioplasty',
    matchKeywords: ['ipom']
  },
  {
    id: 'op-gs-hernia-tapp',
    specialty: 'ศัลยกรรมทั่วไป',
    category: 'Hernioplasty',
    subGroup: 'Lap',
    name: '- TAPP',
    indentLevel: 2,
    monthly: [0, 2, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0],
    total: 4,
    totalGroup: 'gs-hernioplasty',
    matchKeywords: ['tapp']
  },
  {
    id: 'op-gs-hernia-total',
    specialty: 'ศัลยกรรมทั่วไป',
    category: 'Hernioplasty',
    name: 'Total Hernioplasty',
    monthly: [8, 6, 5, 6, 6, 7, 8, 5, 8, 2, 7, 4],
    total: 72,
    isTotal: true,
    totalGroup: 'gs-hernioplasty'
  },

  // Cholecystectomy group
  {
    id: 'op-gs-chole-hdr',
    specialty: 'ศัลยกรรมทั่วไป',
    category: 'Cholecystectomy',
    name: 'Cholecystectomy',
    monthly: [],
    total: '',
    isHeader: true
  },
  {
    id: 'op-gs-chole-open',
    specialty: 'ศัลยกรรมทั่วไป',
    category: 'Cholecystectomy',
    name: '- Open',
    indentLevel: 1,
    monthly: [...ZERO_MONTHS],
    total: 0,
    totalGroup: 'gs-cholecystectomy',
    matchKeywords: ['cholecystectomy : open', 'open cholecystectomy']
  },
  {
    id: 'op-gs-chole-lap-ioc',
    specialty: 'ศัลยกรรมทั่วไป',
    category: 'Cholecystectomy',
    name: '- Lap / c IOC',
    indentLevel: 1,
    monthly: ['3/1', 4, 6, 6, 6, 7, 4, 5, '4/1', 4, 11, '6/1'],
    total: '66/3',
    totalGroup: 'gs-cholecystectomy',
    matchKeywords: ['laparoscopic cholecystectomy', 'lap cholecystectomy', 'cholecystectomy : lap', 'c ioc', 'lc']
  },
  {
    id: 'op-gs-chole-total',
    specialty: 'ศัลยกรรมทั่วไป',
    category: 'Cholecystectomy',
    name: 'Total LC',
    monthly: [4, 4, 6, 6, 6, 7, 4, 5, 5, 4, 11, 7],
    total: 69,
    isTotal: true,
    totalGroup: 'gs-cholecystectomy'
  },

  // Colostomy group
  {
    id: 'op-gs-colo-hdr',
    specialty: 'ศัลยกรรมทั่วไป',
    category: 'Colostomy',
    name: 'Colostomy',
    monthly: [],
    total: '',
    isHeader: true
  },
  {
    id: 'op-gs-colo-loop',
    specialty: 'ศัลยกรรมทั่วไป',
    category: 'Colostomy',
    name: '- Loop colostomy',
    indentLevel: 1,
    monthly: [0, 3, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0],
    total: 5,
    matchKeywords: ['colostomy : loop colostomy', 'loop colostomy']
  },
  {
    id: 'op-gs-colo-perm',
    specialty: 'ศัลยกรรมทั่วไป',
    category: 'Colostomy',
    name: '- Permanent colostomy',
    indentLevel: 1,
    monthly: [0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 0],
    total: 3,
    matchKeywords: ['permanent colostomy', 'permanant colostomy']
  },

  // Standalone GS items (following PDF order)
  {
    id: 'op-gs-mrm',
    specialty: 'ศัลยกรรมทั่วไป',
    name: 'MRM',
    monthly: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0],
    total: 1,
    matchKeywords: ['mrm', 'modified radical mastectomy']
  },
  {
    id: 'op-gs-mastectomy',
    specialty: 'ศัลยกรรมทั่วไป',
    name: 'Mastectomy',
    monthly: [0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    total: 1,
    matchKeywords: ['mastectomy']
  },
  {
    id: 'op-gs-tk-in',
    specialty: 'ศัลยกรรมทั่วไป',
    name: 'TK insertion',
    monthly: [0, 1, 0, 1, 0, 0, 0, 1, 1, 0, 2, 0],
    total: 6,
    matchKeywords: ['tk insertion']
  },
  {
    id: 'op-gs-dlc-in',
    specialty: 'ศัลยกรรมทั่วไป',
    name: 'DLC insertion',
    monthly: [0, 0, 0, 0, 0, 0, 1, 0, 0, 2, 0, 0],
    total: 3,
    matchKeywords: ['dlc insertion']
  },
  {
    id: 'op-gs-perm-cath',
    specialty: 'ศัลยกรรมทั่วไป',
    name: 'PERM cath',
    monthly: [2, 0, 2, 0, 1, 4, 0, 0, 4, 0, 0, 2],
    total: 15,
    matchKeywords: ['perm cath']
  },
  {
    id: 'op-gs-off-tk',
    specialty: 'ศัลยกรรมทั่วไป',
    name: 'Off TK',
    monthly: [0, 0, 1, 0, 0, 0, 0, 0, 0, 1, 1, 0],
    total: 3,
    matchKeywords: ['off tk']
  },
  {
    id: 'op-gs-off-dlc-perm',
    specialty: 'ศัลยกรรมทั่วไป',
    name: 'Off DLC/PERM cath',
    monthly: [3, 1, 1, 0, 0, 5, 0, 0, 3, 0, 1, 1],
    total: 15,
    matchKeywords: ['off dlc', 'off perm']
  },
  {
    id: 'op-gs-hemorrhoid',
    specialty: 'ศัลยกรรมทั่วไป',
    name: 'Hemorrhoidectomy',
    monthly: [1, 2, 3, 3, 1, 4, 0, 3, 4, 1, 0, 1],
    total: 23,
    matchKeywords: ['hemorrhoidectomy', 'hemorridectomy']
  },
  {
    id: 'op-gs-anal-fistulotomy',
    specialty: 'ศัลยกรรมทั่วไป',
    name: 'Anal Fistulotomy',
    monthly: [0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1],
    total: 2,
    matchKeywords: ['anal fistulotomy', 'fistulotomy']
  },
  {
    id: 'op-gs-lis',
    specialty: 'ศัลยกรรมทั่วไป',
    name: 'LIS',
    monthly: [...ZERO_MONTHS],
    total: 0,
    matchKeywords: ['lis', 'lateral internal sphincterotomy']
  },

  // Gastrostomy group
  {
    id: 'op-gs-gastro-hdr',
    specialty: 'ศัลยกรรมทั่วไป',
    category: 'Gastrostomy',
    name: 'Gastrostomy',
    monthly: [],
    total: '',
    isHeader: true
  },
  {
    id: 'op-gs-gastro-peg',
    specialty: 'ศัลยกรรมทั่วไป',
    category: 'Gastrostomy',
    name: '- PEG',
    indentLevel: 1,
    monthly: [0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0],
    total: 1,
    matchKeywords: ['gastrostomy : peg', 'peg']
  },
  {
    id: 'op-gs-gastro-open',
    specialty: 'ศัลยกรรมทั่วไป',
    category: 'Gastrostomy',
    name: '- Open',
    indentLevel: 1,
    monthly: [0, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0],
    total: 2,
    matchKeywords: ['gastrostomy : open', 'open gastrostomy']
  },

  // Laparoscopic group (GS)
  {
    id: 'op-gs-lap-hdr',
    specialty: 'ศัลยกรรมทั่วไป',
    category: 'Laparoscopic',
    name: 'Laparoscopic',
    monthly: [],
    total: '',
    isHeader: true
  },
  {
    id: 'op-gs-lap-diag',
    specialty: 'ศัลยกรรมทั่วไป',
    category: 'Laparoscopic',
    name: '- Diagnosis',
    indentLevel: 1,
    monthly: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0],
    total: 1,
    matchKeywords: ['laparoscopic : diagnosis', 'diagnostic laparoscopy']
  },
  {
    id: 'op-gs-lap-lar',
    specialty: 'ศัลยกรรมทั่วไป',
    category: 'Laparoscopic',
    name: '- LAR / AR',
    indentLevel: 1,
    monthly: [...ZERO_MONTHS],
    total: 0,
    matchKeywords: ['laparoscopic : lar', 'lap lar']
  },
  {
    id: 'op-gs-lap-sigmoid',
    specialty: 'ศัลยกรรมทั่วไป',
    category: 'Laparoscopic',
    name: '- Sigmoidectomy',
    indentLevel: 1,
    monthly: [...ZERO_MONTHS],
    total: 0,
    matchKeywords: ['laparoscopic : sigmoidectomy', 'lap sigmoidectomy']
  },
  {
    id: 'op-gs-lap-hemi',
    specialty: 'ศัลยกรรมทั่วไป',
    category: 'Laparoscopic',
    name: '- Hemicolectomy',
    indentLevel: 1,
    monthly: [0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0],
    total: 1,
    matchKeywords: ['laparoscopic : hemicolectomy', 'lap hemicolectomy']
  },
  {
    id: 'op-gs-lap-loop-colo',
    specialty: 'ศัลยกรรมทั่วไป',
    category: 'Laparoscopic',
    name: '- Loop colostomy',
    indentLevel: 1,
    monthly: [...ZERO_MONTHS],
    total: 0,
    matchKeywords: ['laparoscopic : loop colostomy']
  },
  {
    id: 'op-gs-lap-cecectomy',
    specialty: 'ศัลยกรรมทั่วไป',
    category: 'Laparoscopic',
    name: '- Cecectomy',
    indentLevel: 1,
    monthly: [...ZERO_MONTHS],
    total: 0,
    matchKeywords: ['cecectomy']
  },
  {
    id: 'op-gs-lap-lysis',
    specialty: 'ศัลยกรรมทั่วไป',
    category: 'Laparoscopic',
    name: '- Lysis adhesion',
    indentLevel: 1,
    monthly: [...ZERO_MONTHS],
    total: 0,
    matchKeywords: ['laparoscopic : lysis adhesion', 'lap lysis adhesion']
  },
  {
    id: 'op-gs-drop-colostomy',
    specialty: 'ศัลยกรรมทั่วไป',
    name: 'drop colostomy',
    monthly: [0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0],
    total: 1,
    matchKeywords: ['drop colostomy']
  },

  // Amputation group (GS)
  {
    id: 'op-gs-amp-hdr',
    specialty: 'ศัลยกรรมทั่วไป',
    category: 'Amputation',
    name: 'Amputation',
    monthly: [],
    total: '',
    isHeader: true
  },
  {
    id: 'op-gs-amp-ak',
    specialty: 'ศัลยกรรมทั่วไป',
    category: 'Amputation',
    name: '- Above Knee',
    indentLevel: 1,
    monthly: [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0],
    total: 3,
    matchKeywords: ['above knee', 'ak amputation']
  },
  {
    id: 'op-gs-amp-bk',
    specialty: 'ศัลยกรรมทั่วไป',
    category: 'Amputation',
    name: '- Below Knee',
    indentLevel: 1,
    monthly: [0, 0, 0, 0, 0, 1, 0, 0, 1, 1, 0, 0],
    total: 3,
    matchKeywords: ['below knee', 'bk amputation']
  },
  {
    id: 'op-gs-amp-foot',
    specialty: 'ศัลยกรรมทั่วไป',
    category: 'Amputation',
    name: '- Foot, Mid foot',
    indentLevel: 1,
    monthly: [...ZERO_MONTHS],
    total: 0,
    matchKeywords: ['foot, mid foot', 'mid foot amputation']
  },
  {
    id: 'op-gs-amp-finger-toe',
    specialty: 'ศัลยกรรมทั่วไป',
    category: 'Amputation',
    name: '- Finger , Toe',
    indentLevel: 1,
    monthly: [1, 0, 0, 0, 0, 3, 2, 2, 0, 0, 0, 0],
    total: 8,
    matchKeywords: ['finger , toe', 'amputation : finger', 'amputation : toe']
  },
  {
    id: 'op-gs-amp-disartic',
    specialty: 'ศัลยกรรมทั่วไป',
    category: 'Amputation',
    name: '- Disarticulation',
    indentLevel: 1,
    monthly: [1, 0, 0, 0, 0, 1, 0, 1, 1, 0, 0, 0],
    total: 4,
    matchKeywords: ['disarticulation']
  },

  // Standalone Minor / Wound GS items
  {
    id: 'op-gs-cauter',
    specialty: 'ศัลยกรรมทั่วไป',
    name: 'Electrocauterization',
    monthly: [0, 0, 0, 0, 0, 0, 1, 0, 1, 2, 1, 1],
    total: 6,
    matchKeywords: ['electrocauterization']
  },
  {
    id: 'op-gs-rem-fb',
    specialty: 'ศัลยกรรมทั่วไป',
    name: 'Remove FB.',
    monthly: [0, 2, 2, 2, 1, 6, 1, 3, 1, 0, 2, 0],
    total: 20,
    matchKeywords: ['remove fb']
  },
  {
    id: 'op-gs-exc-biopsy',
    specialty: 'ศัลยกรรมทั่วไป',
    name: 'Excision/Biopsy',
    monthly: [25, 19, 21, 13, 9, 13, 10, 10, 11, 8, 12, 17],
    total: 168,
    matchKeywords: ['excision/biopsy', 'excision', 'biopsy']
  },
  {
    id: 'op-gs-asp-id',
    specialty: 'ศัลยกรรมทั่วไป',
    name: 'Aspiration, I&D',
    monthly: [0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 1, 5],
    total: 8,
    matchKeywords: ['aspiration, i&d', 'i&d']
  },
  {
    id: 'op-gs-exc-debridement',
    specialty: 'ศัลยกรรมทั่วไป',
    name: 'Excisional Debridement',
    monthly: [14, 18, 16, 23, 24, 27, 37, 23, 17, 24, 9, 18],
    total: 250,
    matchKeywords: ['excisional debridement', 'debridement']
  },
  {
    id: 'op-gs-resuture',
    specialty: 'ศัลยกรรมทั่วไป',
    name: 'Resuture , suture, 2° suture',
    monthly: [1, 3, 2, 4, 11, 6, 4, 3, 3, 3, 6, 6],
    total: 52,
    matchKeywords: ['resuture', '2° suture', 'suture']
  },
  {
    id: 'op-gs-stump-closed',
    specialty: 'ศัลยกรรมทั่วไป',
    name: 'Stump Closed',
    monthly: [0, 0, 0, 0, 0, 0, 2, 1, 0, 0, 0, 0],
    total: 3,
    matchKeywords: ['stump closed']
  },
  {
    id: 'op-gs-chg-gastros',
    specialty: 'ศัลยกรรมทั่วไป',
    name: 'เปลี่ยนสาย gastros',
    monthly: [0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0],
    total: 2,
    matchKeywords: ['เปลี่ยนสาย gastros']
  },

  // Explor-wound group
  {
    id: 'op-gs-expwound-hdr',
    specialty: 'ศัลยกรรมทั่วไป',
    category: 'Explor-wound',
    name: 'Explor-wound',
    monthly: [],
    total: '',
    isHeader: true
  },
  {
    id: 'op-gs-expwound-muscle',
    specialty: 'ศัลยกรรมทั่วไป',
    category: 'Explor-wound',
    name: '- Repair muscle',
    indentLevel: 1,
    monthly: [1, 5, 0, 0, 0, 0, 2, 0, 1, 1, 0, 1],
    total: 11,
    matchKeywords: ['explor-wound : repair muscle', 'repair muscle']
  },
  {
    id: 'op-gs-expwound-vessel',
    specialty: 'ศัลยกรรมทั่วไป',
    category: 'Explor-wound',
    name: '- Repair vessel',
    indentLevel: 1,
    monthly: [...ZERO_MONTHS],
    total: 0,
    matchKeywords: ['repair vessel', 'repair vessle']
  },
  {
    id: 'op-gs-expwound-drain',
    specialty: 'ศัลยกรรมทั่วไป',
    category: 'Explor-wound',
    name: '- ใส่ Drain ระบายหนอง',
    indentLevel: 1,
    monthly: [0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0],
    total: 1,
    matchKeywords: ['ใส่ drain', 'ระบายหนอง']
  },

  // EGD group
  {
    id: 'op-gs-egd-total',
    specialty: 'ศัลยกรรมทั่วไป',
    category: 'EGD',
    name: 'EGD',
    monthly: [36, 44, 40, 24, 22, 20, 28, 34, 37, 25, 33, 26],
    total: 369,
    isTotal: true,
    totalGroup: 'gs-egd'
  },
  {
    id: 'op-gs-egd-egd',
    specialty: 'ศัลยกรรมทั่วไป',
    category: 'EGD',
    name: '- EGD',
    indentLevel: 1,
    monthly: [3, 5, 3, 4, 5, 4, 3, 0, 5, 3, 12, 5],
    total: 52,
    totalGroup: 'gs-egd',
    matchKeywords: ['egd : egd']
  },
  {
    id: 'op-gs-egd-clotest',
    specialty: 'ศัลยกรรมทั่วไป',
    category: 'EGD',
    name: '- Clotest, Biopsy',
    indentLevel: 1,
    monthly: [18, 27, 21, 13, 11, 10, 16, 25, 19, 9, 13, 14],
    total: 196,
    totalGroup: 'gs-egd',
    matchKeywords: ['clotest']
  },
  {
    id: 'op-gs-egd-rbl',
    specialty: 'ศัลยกรรมทั่วไป',
    category: 'EGD',
    name: '- RBL',
    indentLevel: 1,
    monthly: [5, 2, 5, 2, 2, 2, 2, 4, 4, 3, 2, 1],
    total: 34,
    totalGroup: 'gs-egd',
    matchKeywords: ['rbl']
  },
  {
    id: 'op-gs-egd-stopbleed',
    specialty: 'ศัลยกรรมทั่วไป',
    category: 'EGD',
    name: '- Stop bleed',
    indentLevel: 1,
    monthly: [8, 10, 11, 4, 4, 4, 6, 4, 8, 10, 6, 6],
    total: 81,
    totalGroup: 'gs-egd',
    matchKeywords: ['egd : stop bleed']
  },
  {
    id: 'op-gs-egd-remfb',
    specialty: 'ศัลยกรรมทั่วไป',
    category: 'EGD',
    name: '- Remove FB',
    indentLevel: 1,
    monthly: [2, 0, 0, 1, 0, 0, 1, 1, 1, 0, 0, 0],
    total: 6,
    totalGroup: 'gs-egd',
    matchKeywords: ['egd : remove fb']
  },

  // Colonoscopy group
  {
    id: 'op-gs-colonoscopy-total',
    specialty: 'ศัลยกรรมทั่วไป',
    category: 'Colonoscopy',
    name: 'Colonoscopy',
    monthly: [13, 24, 14, 21, 22, 16, 15, 16, 14, 11, 16, 16],
    total: 198,
    isTotal: true,
    totalGroup: 'gs-colonoscopy'
  },
  {
    id: 'op-gs-colonoscopy-main',
    specialty: 'ศัลยกรรมทั่วไป',
    category: 'Colonoscopy',
    name: '- Colonoscopy',
    indentLevel: 1,
    monthly: [10, 13, 11, 9, 11, 7, 8, 9, 9, 8, 9, 5],
    total: 109,
    totalGroup: 'gs-colonoscopy',
    matchKeywords: ['colonoscopy : colonoscopy']
  },
  {
    id: 'op-gs-colonoscopy-polyp',
    specialty: 'ศัลยกรรมทั่วไป',
    category: 'Colonoscopy',
    name: '- Polypectomy',
    indentLevel: 1,
    monthly: [1, 8, 2, 9, 9, 7, 7, 6, 5, 2, 6, 9],
    total: 71,
    totalGroup: 'gs-colonoscopy',
    matchKeywords: ['polypectomy']
  },
  {
    id: 'op-gs-colonoscopy-biopsy',
    specialty: 'ศัลยกรรมทั่วไป',
    category: 'Colonoscopy',
    name: '- Biopsy',
    indentLevel: 1,
    monthly: [1, 3, 1, 2, 1, 0, 0, 0, 0, 1, 0, 0],
    total: 9,
    totalGroup: 'gs-colonoscopy',
    matchKeywords: ['colonoscopy : biopsy']
  },
  {
    id: 'op-gs-colonoscopy-apc',
    specialty: 'ศัลยกรรมทั่วไป',
    category: 'Colonoscopy',
    name: '- Stop bleed / APC',
    indentLevel: 1,
    monthly: [1, 0, 0, 0, 0, 2, 0, 1, 0, 0, 1, 2],
    total: 7,
    totalGroup: 'gs-colonoscopy',
    matchKeywords: ['stop bleed / apc', 'apc']
  },
  {
    id: 'op-gs-colonoscopy-sigmoido',
    specialty: 'ศัลยกรรมทั่วไป',
    category: 'Colonoscopy',
    name: '- Sigmoidoscopy',
    indentLevel: 1,
    monthly: [0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0],
    total: 2,
    totalGroup: 'gs-colonoscopy',
    matchKeywords: ['sigmoidoscopy']
  },

  // ERCP group
  {
    id: 'op-gs-ercp-total',
    specialty: 'ศัลยกรรมทั่วไป',
    category: 'ERCP',
    name: 'ERCP',
    monthly: [2, 4, 2, 5, 1, 4, 0, 3, 3, 4, 3, 6],
    total: 37,
    isTotal: true,
    totalGroup: 'gs-ercp'
  },
  {
    id: 'op-gs-ercp-5110',
    specialty: 'ศัลยกรรมทั่วไป',
    category: 'ERCP',
    name: '- ERCP (51.10)',
    indentLevel: 1,
    monthly: [1, 3, 1, 2, 0, 0, 0, 1, 1, 1, 1, 0],
    total: 11,
    totalGroup: 'gs-ercp',
    matchKeywords: ['ercp (51.10)', 'ercp : ercp']
  },
  {
    id: 'op-gs-ercp-stone',
    specialty: 'ศัลยกรรมทั่วไป',
    category: 'ERCP',
    name: '- Remove stone (51.88)',
    indentLevel: 1,
    monthly: [0, 1, 0, 2, 0, 1, 0, 0, 0, 0, 1, 4],
    total: 9,
    totalGroup: 'gs-ercp',
    matchKeywords: ['remove stone']
  },
  {
    id: 'op-gs-ercp-stent',
    specialty: 'ศัลยกรรมทั่วไป',
    category: 'ERCP',
    name: '- Insert stent (51.87)',
    indentLevel: 1,
    monthly: [1, 0, 0, 1, 0, 1, 0, 2, 2, 3, 1, 2],
    total: 13,
    totalGroup: 'gs-ercp',
    matchKeywords: ['insert stent']
  },
  {
    id: 'op-gs-ercp-rem-stent',
    specialty: 'ศัลยกรรมทั่วไป',
    category: 'ERCP',
    name: '- Remove st with insert stent',
    indentLevel: 1,
    monthly: [0, 0, 1, 0, 0, 2, 0, 0, 0, 0, 0, 0],
    total: 3,
    totalGroup: 'gs-ercp',
    matchKeywords: ['remove st with insert stent']
  },

  // Trailing standalone GS items
  {
    id: 'op-gs-icd',
    specialty: 'ศัลยกรรมทั่วไป',
    name: 'ICD insertion',
    monthly: [0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0],
    total: 2,
    matchKeywords: ['icd insertion']
  },
  {
    id: 'op-gs-fna',
    specialty: 'ศัลยกรรมทั่วไป',
    name: 'FNA',
    monthly: [0, 0, 3, 0, 0, 0, 1, 0, 0, 0, 2, 2],
    total: 8,
    matchKeywords: ['fna']
  },
  {
    id: 'op-gs-cnbx',
    specialty: 'ศัลยกรรมทั่วไป',
    name: 'CNBx',
    monthly: [2, 3, 4, 3, 2, 1, 0, 0, 0, 3, 0, 1],
    total: 19,
    matchKeywords: ['cnbx']
  },
  {
    id: 'op-gs-suture-off',
    specialty: 'ศัลยกรรมทั่วไป',
    name: 'ตัดไหม',
    monthly: [...ZERO_MONTHS],
    total: 0,
    matchKeywords: ['ตัดไหม']
  },
  {
    id: 'op-gs-dressing',
    specialty: 'ศัลยกรรมทั่วไป',
    name: 'ทำแผล',
    monthly: [0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0],
    total: 1,
    matchKeywords: ['ทำแผล']
  },
  {
    id: 'op-gs-triam',
    specialty: 'ศัลยกรรมทั่วไป',
    name: 'ฉีดยา triam',
    monthly: [0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 2, 1],
    total: 4,
    matchKeywords: ['ฉีดยา triam', 'ฉีดยาtriam', 'triam']
  },
  {
    id: 'op-gs-exam',
    specialty: 'ศัลยกรรมทั่วไป',
    name: 'Examination',
    monthly: [...ZERO_MONTHS],
    total: 0,
    matchKeywords: ['examination']
  },
  {
    id: 'op-gs-rv-fistula',
    specialty: 'ศัลยกรรมทั่วไป',
    name: 'RV fistularectomy',
    monthly: [...ZERO_MONTHS],
    total: 0,
    matchKeywords: ['rv fistul', 'fistulectomy']
  },
  {
    id: 'op-gs-cline',
    specialty: 'ศัลยกรรมทั่วไป',
    name: 'C-line',
    monthly: [0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    total: 1,
    matchKeywords: ['c-line']
  },
  {
    id: 'op-gs-uretra',
    specialty: 'ศัลยกรรมทั่วไป',
    name: 'ฉีดสี Uretra',
    monthly: [...ZERO_MONTHS],
    total: 0,
    matchKeywords: ['ฉีดสี uretra', 'uretra']
  },
  {
    id: 'op-gs-nj-stent',
    specialty: 'ศัลยกรรมทั่วไป',
    name: 'NJ stent',
    monthly: [...ZERO_MONTHS],
    total: 0,
    matchKeywords: ['nj stent']
  },
  {
    id: 'op-gs-stgh',
    specialty: 'ศัลยกรรมทั่วไป',
    name: 'STGH',
    monthly: [0, 0, 0, 0, 0, 0, 2, 0, 0, 0, 0, 0],
    total: 2,
    matchKeywords: ['stgh']
  },
  {
    id: 'op-gs-suture-art',
    specialty: 'ศัลยกรรมทั่วไป',
    name: 'suture artery',
    monthly: [0, 0, 0, 0, 0, 0, 2, 0, 0, 0, 0, 0],
    total: 2,
    matchKeywords: ['suture artery']
  },

  // ============================================================================
  // 2. ระบบกระดูกและข้อ
  // ============================================================================
  {
    id: 'op-ortho-amp-hdr',
    specialty: 'ระบบกระดูกและข้อ',
    category: 'Amputation',
    name: 'Amputation',
    monthly: [],
    total: '',
    isHeader: true
  },
  {
    id: 'op-ortho-amp-finger',
    specialty: 'ระบบกระดูกและข้อ',
    category: 'Amputation',
    name: '- Finger',
    indentLevel: 1,
    monthly: [3, 0, 0, 2, 0, 0, 0, 0, 0, 0, 1, 0],
    total: 6,
    matchKeywords: ['amputation : finger', 'finger amputation']
  },
  {
    id: 'op-ortho-amp-toe',
    specialty: 'ระบบกระดูกและข้อ',
    category: 'Amputation',
    name: '- Toe',
    indentLevel: 1,
    monthly: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0],
    total: 1,
    matchKeywords: ['amputation : toe', 'toe amputation']
  },
  {
    id: 'op-ortho-amp-hand',
    specialty: 'ระบบกระดูกและข้อ',
    category: 'Amputation',
    name: '- Amputation of hand',
    indentLevel: 1,
    monthly: [0, 0, 0, 0, 0, 0, 0, 0, '1 hand', 0, 0, 0],
    total: 1,
    matchKeywords: ['amputation of hand']
  },
  {
    id: 'op-ortho-amp-ak',
    specialty: 'ระบบกระดูกและข้อ',
    category: 'Amputation',
    name: '- AK. Amputation',
    indentLevel: 1,
    monthly: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0],
    total: 1,
    matchKeywords: ['ak. amputation', 'ak amputation']
  },
  {
    id: 'op-ortho-amp-bk',
    specialty: 'ระบบกระดูกและข้อ',
    category: 'Amputation',
    name: '- BK. Amputation',
    indentLevel: 1,
    monthly: [0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
    total: 1,
    matchKeywords: ['bk. amputation', 'bk amputation']
  },
  {
    id: 'op-ortho-amp-disartic',
    specialty: 'ระบบกระดูกและข้อ',
    category: 'Amputation',
    name: 'Disarticulation',
    indentLevel: 1,
    monthly: [0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0],
    total: 1,
    matchKeywords: ['disarticulation']
  },

  // Close reduction
  {
    id: 'op-ortho-cr-hdr',
    specialty: 'ระบบกระดูกและข้อ',
    category: 'Close reduction',
    name: 'Close reduction',
    monthly: [],
    total: '',
    isHeader: true
  },
  {
    id: 'op-ortho-cr-disloc',
    specialty: 'ระบบกระดูกและข้อ',
    category: 'Close reduction',
    name: '- Dislocation',
    indentLevel: 1,
    monthly: [0, 1, 0, 2, 1, 0, 0, 0, 0, 0, 0, 0],
    total: 4,
    matchKeywords: ['dislocation']
  },
  {
    id: 'op-ortho-cr-noif',
    specialty: 'ระบบกระดูกและข้อ',
    category: 'Close reduction',
    name: '- without internal fixation',
    indentLevel: 1,
    monthly: [2, 3, 3, 2, 4, 2, 3, 1, 2, 3, 2, 3],
    total: 30,
    matchKeywords: ['without internal fixation']
  },

  // Closed reduction of fracture with internal fixation
  {
    id: 'op-ortho-crif-hdr',
    specialty: 'ระบบกระดูกและข้อ',
    category: 'Closed reduction of fracture with internal fixation',
    name: 'Closed reduction of fracture with internal fixation',
    monthly: [],
    total: '',
    isHeader: true
  },
  {
    id: 'op-ortho-crif-im',
    specialty: 'ระบบกระดูกและข้อ',
    category: 'Closed reduction of fracture with internal fixation',
    name: '- IM nail',
    indentLevel: 1,
    monthly: [0, 0, 1, 1, 2, 2, 0, 0, 1, 1, 0, 0],
    total: 8,
    matchKeywords: ['im nail']
  },
  {
    id: 'op-ortho-crif-pfna',
    specialty: 'ระบบกระดูกและข้อ',
    category: 'Closed reduction of fracture with internal fixation',
    name: '- PFNA',
    indentLevel: 1,
    monthly: [1, 0, 0, 1, 0, 1, 1, 2, 2, 1, 2, 1],
    total: 12,
    matchKeywords: ['crif : pfna', 'pfna']
  },
  {
    id: 'op-ortho-crif-kwire',
    specialty: 'ระบบกระดูกและข้อ',
    category: 'Closed reduction of fracture with internal fixation',
    name: '- K-wire',
    indentLevel: 1,
    monthly: [1, 9, 2, 9, 10, 5, 1, 3, 7, 1, 7, 2],
    total: 57,
    matchKeywords: ['closed reduction', 'crif : k-wire', 'k-wrie']
  },
  {
    id: 'op-ortho-crif-cannulate',
    specialty: 'ระบบกระดูกและข้อ',
    category: 'Closed reduction of fracture with internal fixation',
    name: '- Cannulate screw',
    indentLevel: 1,
    monthly: [0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    total: 1,
    matchKeywords: ['crif : cannulate', 'cannulate screw']
  },
  {
    id: 'op-ortho-crif-cement',
    specialty: 'ระบบกระดูกและข้อ',
    category: 'Closed reduction of fracture with internal fixation',
    name: '- Antibiotic cement',
    indentLevel: 1,
    monthly: [...ZERO_MONTHS],
    total: 0,
    matchKeywords: ['antibiotic cement']
  },
  {
    id: 'op-ortho-crif-screw',
    specialty: 'ระบบกระดูกและข้อ',
    category: 'Closed reduction of fracture with internal fixation',
    name: '- Screw',
    indentLevel: 1,
    monthly: [0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0],
    total: 20,
    matchKeywords: ['crif : screw']
  },

  // Open reduction
  {
    id: 'op-ortho-or-hdr',
    specialty: 'ระบบกระดูกและข้อ',
    category: 'Open reduction',
    name: 'Open reduction',
    monthly: [],
    total: '',
    isHeader: true
  },
  {
    id: 'op-ortho-or-ps-hdr',
    specialty: 'ระบบกระดูกและข้อ',
    category: 'Open reduction',
    subGroup: 'ORIF c P&S',
    name: '- ORIF c P&S',
    indentLevel: 1,
    monthly: [],
    total: '',
    isHeader: true
  },
  {
    id: 'op-ortho-or-screw',
    specialty: 'ระบบกระดูกและข้อ',
    category: 'Open reduction',
    subGroup: 'ORIF c P&S',
    name: '*screw',
    indentLevel: 2,
    monthly: [0, 0, 0, 2, 1, 1, 0, 0, 0, 1, 0, 0],
    total: 5,
    matchKeywords: ['orif c p&s : screw', 'orif screw']
  },
  {
    id: 'op-ortho-or-lcp',
    specialty: 'ระบบกระดูกและข้อ',
    category: 'Open reduction',
    subGroup: 'ORIF c P&S',
    name: '*LCP',
    indentLevel: 2,
    monthly: [8, 9, 20, 5, 3, 7, 5, 10, 5, 8, 2, 12],
    total: 94,
    matchKeywords: ['lcp']
  },
  {
    id: 'op-ortho-or-dcp',
    specialty: 'ระบบกระดูกและข้อ',
    category: 'Open reduction',
    subGroup: 'ORIF c P&S',
    name: '*DCP',
    indentLevel: 2,
    monthly: [0, 0, 0, 0, 0, 1, 5, 2, 0, 0, 7, 1],
    total: 16,
    matchKeywords: ['dcp']
  },
  {
    id: 'op-ortho-or-kwire',
    specialty: 'ระบบกระดูกและข้อ',
    category: 'Open reduction',
    name: '- ORIF c K-Wire',
    indentLevel: 1,
    monthly: [3, 4, 8, 4, 1, 3, 7, 2, 3, 7, 0, 12],
    total: 54,
    matchKeywords: ['orif c k-wire', 'orif with k-wire']
  },
  {
    id: 'op-ortho-or-tbw',
    specialty: 'ระบบกระดูกและข้อ',
    category: 'Open reduction',
    name: '- ORIF c TBW',
    indentLevel: 1,
    monthly: [0, 0, 0, 1, 0, 0, 0, 0, 1, 3, 0, 2],
    total: 7,
    matchKeywords: ['orif c tbw', 'tbw']
  },
  {
    id: 'op-ortho-or-cannulate',
    specialty: 'ระบบกระดูกและข้อ',
    category: 'Open reduction',
    name: '- ORIF c Cannulate screw',
    indentLevel: 1,
    monthly: [0, 0, 0, 0, 1, 0, 0, 0, 2, 0, 0, 0],
    total: 2,
    matchKeywords: ['orif c cannulate screw']
  },
  {
    id: 'op-ortho-or-pfna',
    specialty: 'ระบบกระดูกและข้อ',
    category: 'Open reduction',
    name: '- ORIF c PFNA',
    indentLevel: 1,
    monthly: [0, 0, 0, 0, 2, 0, 0, 0, 0, 0, 0, 1],
    total: 3,
    matchKeywords: ['orif c pfna']
  },
  {
    id: 'op-ortho-fiberwire',
    specialty: 'ระบบกระดูกและข้อ',
    category: 'Open reduction',
    name: 'Fiber wire',
    indentLevel: 1,
    monthly: [0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
    total: 1,
    matchKeywords: ['fiber wire']
  },
  {
    id: 'op-ortho-rem-ps',
    specialty: 'ระบบกระดูกและข้อ',
    category: 'Open reduction',
    name: 'Remove P&S',
    indentLevel: 1,
    monthly: [2, 1, 2, 7, 1, 3, 3, 2, 2, 3, 0, 4],
    total: 30,
    matchKeywords: ['remove p&s', 'remove plate']
  },
  {
    id: 'op-ortho-rem-exfix',
    specialty: 'ระบบกระดูกและข้อ',
    category: 'Open reduction',
    name: 'Remove External fixation',
    indentLevel: 1,
    monthly: [1, 2, 0, 1, 2, 0, 1, 1, 0, 0, 2, 0],
    total: 10,
    matchKeywords: ['remove external fixation']
  },
  {
    id: 'op-ortho-suture-wound',
    specialty: 'ระบบกระดูกและข้อ',
    category: 'Open reduction',
    name: 'suture wound',
    indentLevel: 1,
    monthly: [0, 0, 0, 3, 2, 3, 2, 1, 0, 4, 0, 1],
    total: 16,
    matchKeywords: ['suture wound']
  },
  {
    id: 'op-ortho-rem-kwire',
    specialty: 'ระบบกระดูกและข้อ',
    category: 'Open reduction',
    name: 'Remove k-wire',
    indentLevel: 1,
    monthly: [2, 0, 0, 1, 2, 2, 1, 1, 1, 1, 0, 1],
    total: 12,
    matchKeywords: ['remove k-wire']
  },
  {
    id: 'op-ortho-rem-bonegraft',
    specialty: 'ระบบกระดูกและข้อ',
    category: 'Open reduction',
    name: 'Remove bone graft',
    indentLevel: 1,
    monthly: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0],
    total: 0,
    matchKeywords: ['remove bone graft']
  },
  {
    id: 'op-ortho-ftsg',
    specialty: 'ระบบกระดูกและข้อ',
    category: 'Open reduction',
    name: 'full thickness skin graft',
    indentLevel: 1,
    monthly: [1, 0, 0, 0, 0, 0, 0, 0, 2, 1, 0, 1],
    total: 5,
    matchKeywords: ['full thickness skin graft', 'ftsg']
  },

  // Arthroplasty
  {
    id: 'op-ortho-arth-hdr',
    specialty: 'ระบบกระดูกและข้อ',
    category: 'Arthroplasty',
    name: 'Arthroplasty',
    monthly: [],
    total: '',
    isHeader: true
  },
  {
    id: 'op-ortho-arth-hip',
    specialty: 'ระบบกระดูกและข้อ',
    category: 'Arthroplasty',
    name: '- Total Hip',
    indentLevel: 1,
    monthly: [1, 0, 1, 1, 0, 1, 0, 0, 0, 0, 0, 0],
    total: 4,
    matchKeywords: ['total hip', 'tha']
  },
  {
    id: 'op-ortho-arth-knee',
    specialty: 'ระบบกระดูกและข้อ',
    category: 'Arthroplasty',
    name: '- Total knee',
    indentLevel: 1,
    monthly: ['7/12', 0, 0, 0, 0, 2, 0, 1, 0, 0, '8/12', 0],
    total: 29,
    matchKeywords: ['total knee', 'tka']
  },
  {
    id: 'op-ortho-arth-hemi',
    specialty: 'ระบบกระดูกและข้อ',
    category: 'Arthroplasty',
    name: '- Hemiarthroplasty (Bipolar)',
    indentLevel: 1,
    monthly: [0, 1, 1, 1, 1, 0, 0, 0, 1, 1, 2, 0],
    total: 8,
    matchKeywords: ['hemiarthroplasty', 'bipolar']
  },

  // External Fixation
  {
    id: 'op-ortho-exfix-hdr',
    specialty: 'ระบบกระดูกและข้อ',
    category: 'External Fixation',
    name: 'External Fixation',
    monthly: [],
    total: '',
    isHeader: true
  },
  {
    id: 'op-ortho-exfix-leg',
    specialty: 'ระบบกระดูกและข้อ',
    category: 'External Fixation',
    name: '- Leg',
    indentLevel: 1,
    monthly: [0, 1, 1, 1, 3, 1, 0, 1, 1, 0, 0, 0],
    total: 9,
    matchKeywords: ['external fixation : leg', 'exfix leg']
  },
  {
    id: 'op-ortho-exfix-forearm',
    specialty: 'ระบบกระดูกและข้อ',
    category: 'External Fixation',
    name: '- Forearm',
    indentLevel: 1,
    monthly: [0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0],
    total: 1,
    matchKeywords: ['external fixation : forearm', 'exfix forearm']
  },
  {
    id: 'op-ortho-skeletal-traction',
    specialty: 'ระบบกระดูกและข้อ',
    category: 'External Fixation',
    name: 'Skeletal Traction',
    indentLevel: 1,
    monthly: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
    total: 1,
    matchKeywords: ['skeletal traction', 'skelatal traction']
  },

  // Continuation under ระบบกระดูกและข้อ (Tendon / Nerve / Artery)
  {
    id: 'op-ortho-myoteno',
    specialty: 'ระบบกระดูกและข้อ',
    name: '- Myotenoplasty (ต่อเส้นเอ็น)',
    indentLevel: 1,
    monthly: [4, 2, 5, 0, 3, 2, 1, 5, 9, 2, 6, 4],
    total: 43,
    matchKeywords: ['myotenoplasty']
  },
  {
    id: 'op-ortho-digital-nerve',
    specialty: 'ระบบกระดูกและข้อ',
    name: '- Digital nerve (ต่อเส้นประสาท)',
    indentLevel: 1,
    monthly: [1, 0, 1, 0, 1, 1, 0, 0, 1, 0, 0, 0],
    total: 5,
    matchKeywords: ['digital nerve']
  },
  {
    id: 'op-ortho-suture-artery',
    specialty: 'ระบบกระดูกและข้อ',
    name: '- Suture of artery (ต่อเส้นเลือด)',
    indentLevel: 1,
    monthly: [1, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0, 0],
    total: 3,
    matchKeywords: ['suture of artery']
  },
  {
    id: 'op-ortho-repair-tendon',
    specialty: 'ระบบกระดูกและข้อ',
    name: '- ซ่อม tendon',
    indentLevel: 1,
    monthly: [0, 2, 0, 3, 0, 1, 0, 0, 0, 1, 0, 1],
    total: 8,
    matchKeywords: ['ซ่อม tendon', 'repair tendon']
  },
  {
    id: 'op-ortho-achillo',
    specialty: 'ระบบกระดูกและข้อ',
    name: '- Achillorrhaphy',
    indentLevel: 1,
    monthly: [0, 0, 0, 0, 0, 1, 0, 1, 0, 1, 0, 0],
    total: 3,
    matchKeywords: ['achillorrhaphy']
  },

  // Debridement (Ortho)
  {
    id: 'op-ortho-deb-hdr',
    specialty: 'ระบบกระดูกและข้อ',
    category: 'Debridement',
    name: 'Debridement',
    monthly: [],
    total: '',
    isHeader: true
  },
  {
    id: 'op-ortho-deb-bone',
    specialty: 'ระบบกระดูกและข้อ',
    category: 'Debridement',
    name: '- DB bone fracture',
    indentLevel: 1,
    monthly: [20, 13, 25, 16, 16, 27, 20, 17, 16, 19, 17, 18],
    total: 224,
    matchKeywords: ['db bone fracture', 'debridement bone fracture']
  },
  {
    id: 'op-ortho-deb-wound',
    specialty: 'ระบบกระดูกและข้อ',
    category: 'Debridement',
    name: '- DB wound',
    indentLevel: 1,
    monthly: [0, 0, 0, 1, 0, 1, 2, 4, 12, 20, 8, 1],
    total: 49,
    matchKeywords: ['db wound', 'debridement wound']
  },
  {
    id: 'op-ortho-deb-nailbed',
    specialty: 'ระบบกระดูกและข้อ',
    category: 'Debridement',
    name: '- DB nail bed',
    indentLevel: 1,
    monthly: [1, 1, 3, 0, 1, 0, 0, 0, 2, 2, 0, 0],
    total: 10,
    matchKeywords: ['db nail bed']
  },
  {
    id: 'op-ortho-deb-flap',
    specialty: 'ระบบกระดูกและข้อ',
    category: 'Debridement',
    name: '- Flap graft',
    indentLevel: 1,
    monthly: [0, 0, 0, 0, 0, 2, 3, 2, 0, 4, 6, 1],
    total: 18,
    matchKeywords: ['flap graft']
  },
  {
    id: 'op-ortho-deb-stsg',
    specialty: 'ระบบกระดูกและข้อ',
    category: 'Debridement',
    name: '- STSG',
    indentLevel: 1,
    monthly: [0, 0, 0, 0, 0, 0, 3, 2, 2, 0, 2, 1],
    total: 10,
    matchKeywords: ['stsg']
  },

  // Standalone Ortho items
  {
    id: 'op-ortho-arthrotomy',
    specialty: 'ระบบกระดูกและข้อ',
    name: 'Open arthrotomy',
    monthly: [0, 0, 4, 1, 0, 3, 1, 1, 5, 3, 0, 0],
    total: 18,
    matchKeywords: ['open arthrotomy', 'arthrotomy']
  },
  {
    id: 'op-ortho-sequest',
    specialty: 'ระบบกระดูกและข้อ',
    name: 'Sequestrectomy',
    monthly: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0],
    total: 1,
    matchKeywords: ['sequestrectomy']
  },
  {
    id: 'op-ortho-carpal',
    specialty: 'ระบบกระดูกและข้อ',
    name: 'Release carpal tunnel',
    monthly: [4, 1, 2, 1, 5, 2, 3, 2, 0, 1, 1, 1],
    total: 23,
    matchKeywords: ['release carpal tunnel', 'carpal tunnel']
  },
  {
    id: 'op-ortho-ganglion',
    specialty: 'ระบบกระดูกและข้อ',
    name: 'Excision ganglion cyst',
    monthly: [0, 0, 1, 2, 3, 1, 0, 2, 0, 1, 0, 1],
    total: 11,
    matchKeywords: ['ganglion cyst', 'ganglion']
  },
  {
    id: 'op-ortho-trigger',
    specialty: 'ระบบกระดูกและข้อ',
    name: 'Release trigger finger',
    monthly: [1, 0, 0, 1, 3, 2, 3, 4, 0, 1, 6, 4],
    total: 25,
    matchKeywords: ['trigger finger']
  },
  {
    id: 'op-ortho-repair-muscle',
    specialty: 'ระบบกระดูกและข้อ',
    name: 'repair muscle',
    monthly: [0, 0, 2, 0, 2, 2, 0, 3, 0, 1, 1, 0],
    total: 11,
    matchKeywords: ['repair muscle']
  },
  {
    id: 'op-ortho-inj-back',
    specialty: 'ระบบกระดูกและข้อ',
    name: 'ฉีดหลัง',
    monthly: [0, 4, 0, 4, 1, 0, 0, 0, 0, 1, 1, 1],
    total: 12,
    matchKeywords: ['ฉีดหลัง']
  },
  {
    id: 'op-ortho-inj-knee',
    specialty: 'ระบบกระดูกและข้อ',
    name: 'ฉีดเข่า',
    monthly: [1, 1, 2, 0, 1, 0, 0, 0, 0, 0, 0, 0],
    total: 5,
    matchKeywords: ['ฉีดเข่า']
  },
  {
    id: 'op-ortho-repair-nailbed',
    specialty: 'ระบบกระดูกและข้อ',
    name: 'Repair nail bed',
    monthly: [0, 0, 0, 2, 0, 1, 7, 6, 0, 0, 2, 1],
    total: 19,
    matchKeywords: ['repair nail bed', 'repair nail bad']
  },
  {
    id: 'op-ortho-decomprate',
    specialty: 'ระบบกระดูกและข้อ',
    name: 'Decomprate',
    monthly: [...ZERO_MONTHS],
    total: 0,
    matchKeywords: ['decomprate', 'decompress']
  },
  {
    id: 'op-ortho-clubfoot',
    specialty: 'ระบบกระดูกและข้อ',
    name: 'Release club foot',
    monthly: [0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    total: 1,
    matchKeywords: ['club foot']
  },
  {
    id: 'op-ortho-wage-osteotomy',
    specialty: 'ระบบกระดูกและข้อ',
    name: 'wage osteotomy',
    monthly: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 2, 0],
    total: 4,
    matchKeywords: ['wage osteotomy', 'wedge osteotomy']
  },
  {
    id: 'op-ortho-put-bonegraft',
    specialty: 'ระบบกระดูกและข้อ',
    name: 'ใส่ bone graft',
    monthly: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0],
    total: 1,
    matchKeywords: ['ใส่ bone graft']
  },
  {
    id: 'op-ortho-put-cement',
    specialty: 'ระบบกระดูกและข้อ',
    name: 'ใส่ bone cement',
    monthly: [2, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0],
    total: 4,
    matchKeywords: ['ใส่ bone cement', 'ใส่ bone sement']
  },
  {
    id: 'op-ortho-rem-fb',
    specialty: 'ระบบกระดูกและข้อ',
    name: 'Remove FB.',
    monthly: [0, 0, 0, 0, 0, 0, 2, 0, 1, 1, 1, 0],
    total: 5,
    matchKeywords: ['remove fb']
  },
  {
    id: 'op-ortho-fasciotomy',
    specialty: 'ระบบกระดูกและข้อ',
    name: 'Fasciotomy',
    monthly: [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 2, 0],
    total: 4,
    matchKeywords: ['fasciotomy']
  },

  // ============================================================================
  // 3. จักษุ
  // ============================================================================
  {
    id: 'op-eye-pe-iol',
    specialty: 'จักษุ',
    name: 'PE c IOL',
    monthly: [...ZERO_MONTHS],
    total: 0,
    totalGroup: 'eye-all',
    matchKeywords: ['pe c iol', 'phaco']
  },
  {
    id: 'op-eye-ecce-iol',
    specialty: 'จักษุ',
    name: 'ECCE c IOL',
    monthly: [47, 0, 0, 42, 0, 42, 0, 0, 0, 25, 0, 0],
    total: 156,
    totalGroup: 'eye-all',
    matchKeywords: ['ecce c iol', 'ecce with iol', 'ecce']
  },
  {
    id: 'op-eye-pterygium',
    specialty: 'จักษุ',
    name: 'Excision pterygium',
    monthly: [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    total: 1,
    totalGroup: 'eye-all',
    matchKeywords: ['excision pterygium', 'pterygium']
  },
  {
    id: 'op-eye-iol',
    specialty: 'จักษุ',
    name: 'IOL',
    monthly: [0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0],
    total: 2,
    totalGroup: 'eye-all',
    matchKeywords: ['iol']
  },
  {
    id: 'op-eye-total',
    specialty: 'จักษุ',
    name: 'รวม',
    monthly: [48, 0, 0, 42, 0, 43, 0, 0, 0, 26, 0, 0],
    total: 159,
    isTotal: true,
    totalGroup: 'eye-all'
  },

  // ============================================================================
  // 4. นรีเวชกรรม
  // ============================================================================
  {
    id: 'op-gyn-tah-hdr',
    specialty: 'นรีเวชกรรม',
    category: 'TAH',
    name: 'TAH',
    monthly: [],
    total: '',
    isHeader: true
  },
  {
    id: 'op-gyn-tah-only',
    specialty: 'นรีเวชกรรม',
    category: 'TAH',
    name: '- TAH',
    indentLevel: 1,
    monthly: [...ZERO_MONTHS],
    total: 0,
    matchKeywords: ['tah : tah', 'tah without bso']
  },
  {
    id: 'op-gyn-tah-bso',
    specialty: 'นรีเวชกรรม',
    category: 'TAH',
    name: '- c BSO',
    indentLevel: 1,
    monthly: [0, 0, 0, 0, 0, 1, 1, 0, 1, 0, 0, 1],
    total: 4,
    matchKeywords: ['tah with bso', 'tah c bso', 'c bso']
  },
  {
    id: 'op-gyn-tah-uso',
    specialty: 'นรีเวชกรรม',
    category: 'TAH',
    name: '- c USO',
    indentLevel: 1,
    monthly: [...ZERO_MONTHS],
    total: 0,
    matchKeywords: ['tah c uso', 'c uso']
  },
  {
    id: 'op-gyn-tah-bs',
    specialty: 'นรีเวชกรรม',
    category: 'TAH',
    name: '- c BS',
    indentLevel: 1,
    monthly: [0, 0, 0, 0, 1, 0, 1, 1, 0, 1, 0, 0],
    total: 4,
    matchKeywords: ['tah c bs', 'c bs']
  },
  {
    id: 'op-gyn-sub-hyst',
    specialty: 'นรีเวชกรรม',
    name: 'Subtotal Hysterectomy',
    monthly: [...ZERO_MONTHS],
    total: 0,
    matchKeywords: ['subtotal hysterectomy']
  },
  {
    id: 'op-gyn-vag-hyst',
    specialty: 'นรีเวชกรรม',
    name: 'Vagina Hysterectomy',
    monthly: [...ZERO_MONTHS],
    total: 0,
    matchKeywords: ['vagina hysterectomy', 'vaginal hysterectomy']
  },

  // Laparoscopic (GYN)
  {
    id: 'op-gyn-lap-main',
    specialty: 'นรีเวชกรรม',
    category: 'Laparoscopic',
    name: 'Laparoscopic',
    monthly: [0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    total: 1,
    matchKeywords: ['laparoscopic (นรีเวช)']
  },
  {
    id: 'op-gyn-lap-hyst',
    specialty: 'นรีเวชกรรม',
    category: 'Laparoscopic',
    name: '- Hysterectomy',
    indentLevel: 1,
    monthly: [...ZERO_MONTHS],
    total: 0,
    matchKeywords: ['laparoscopic : hysterectomy', 'tlh', 'lap hysterectomy']
  },
  {
    id: 'op-gyn-lap-salping',
    specialty: 'นรีเวชกรรม',
    category: 'Laparoscopic',
    name: '- Salpingectomy',
    indentLevel: 1,
    monthly: [2, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    total: 3,
    matchKeywords: ['laparoscopic : salpingectomy', 'lap salpingectomy']
  },
  {
    id: 'op-gyn-lap-so',
    specialty: 'นรีเวชกรรม',
    category: 'Laparoscopic',
    name: '- Salpingo-Oophorectomy',
    indentLevel: 1,
    monthly: [0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0],
    total: 2,
    matchKeywords: ['laparoscopic : salpingo-oophorectomy', 'lap salpingo-oophorectomy']
  },
  {
    id: 'op-gyn-lap-ovcyst',
    specialty: 'นรีเวชกรรม',
    category: 'Laparoscopic',
    name: '- Ovarian cystectomy',
    indentLevel: 1,
    monthly: [0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    total: 1,
    matchKeywords: ['laparoscopic : ovarian cystectomy', 'lap ovarian cystectomy']
  },
  {
    id: 'op-gyn-lap-lysis',
    specialty: 'นรีเวชกรรม',
    category: 'Laparoscopic',
    name: '- lysis adhesion',
    indentLevel: 1,
    monthly: [...ZERO_MONTHS],
    total: 0,
    matchKeywords: ['laparoscopic : lysis adhesion']
  },

  // Explor (GYN)
  {
    id: 'op-gyn-explor-hdr',
    specialty: 'นรีเวชกรรม',
    category: 'Explor',
    name: 'Explor',
    monthly: [],
    total: '',
    isHeader: true
  },
  {
    id: 'op-gyn-explor-salping',
    specialty: 'นรีเวชกรรม',
    category: 'Explor',
    name: '- Salpingectomy',
    indentLevel: 1,
    monthly: [1, 0, 0, 2, 0, 0, 0, 2, 1, 0, 0, 0],
    total: 6,
    matchKeywords: ['explor : salpingectomy', 'salpingectomy']
  },
  {
    id: 'op-gyn-explor-so',
    specialty: 'นรีเวชกรรม',
    category: 'Explor',
    name: '- Salpingo-oophorectomy',
    indentLevel: 1,
    monthly: [0, 0, 0, 0, 1, 1, 0, 0, 1, 1, 0, 1],
    total: 5,
    matchKeywords: ['explor : salpingo-oophorectomy', 'salpingo-oophorectomy']
  },
  {
    id: 'op-gyn-explor-ooph',
    specialty: 'นรีเวชกรรม',
    category: 'Explor',
    name: '- Oophorectomy',
    indentLevel: 1,
    monthly: [0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
    total: 1,
    matchKeywords: ['oophorectomy']
  },
  {
    id: 'op-gyn-explor-ovcyst',
    specialty: 'นรีเวชกรรม',
    category: 'Explor',
    name: '- Ovarian cystectomy',
    indentLevel: 1,
    monthly: [0, 0, 0, 0, 0, 1, 1, 0, 0, 1, 0, 0],
    total: 3,
    matchKeywords: ['explor : ovarian cystectomy', 'ovarian cystectomy']
  },
  {
    id: 'op-gyn-explor-myomectomy',
    specialty: 'นรีเวชกรรม',
    category: 'Explor',
    name: '- Myomectomy',
    indentLevel: 1,
    monthly: [...ZERO_MONTHS],
    total: 0,
    matchKeywords: ['myomectomy']
  },

  // Standalone GYN
  {
    id: 'op-gyn-repair-perineum',
    specialty: 'นรีเวชกรรม',
    name: 'Repair Perineum',
    monthly: [0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0],
    total: 2,
    matchKeywords: ['repair perineum']
  },
  {
    id: 'op-gyn-repair-ovary',
    specialty: 'นรีเวชกรรม',
    name: 'Repair Ovary',
    monthly: [...ZERO_MONTHS],
    total: 0,
    matchKeywords: ['repair ovary']
  },
  {
    id: 'op-gyn-vagina-myomectomy',
    specialty: 'นรีเวชกรรม',
    name: 'Vagina Myomectomy',
    monthly: [...ZERO_MONTHS],
    total: 0,
    matchKeywords: ['vagina myomectomy']
  },

  // Currettage (GYN)
  {
    id: 'op-gyn-cur-hdr',
    specialty: 'นรีเวชกรรม',
    category: 'Currettage',
    name: 'Currettage',
    monthly: [],
    total: '',
    isHeader: true
  },
  {
    id: 'op-gyn-cur-fc-dc',
    specialty: 'นรีเวชกรรม',
    category: 'Currettage',
    name: '- F&C, D&C',
    indentLevel: 1,
    monthly: [0, 0, 1, 2, 1, 0, 1, 0, 3, 3, 3, 3],
    total: 17,
    matchKeywords: ['f&c', 'd&c', 'fractional curettage']
  },
  {
    id: 'op-gyn-cur-suction',
    specialty: 'นรีเวชกรรม',
    category: 'Currettage',
    name: '- Suction',
    indentLevel: 1,
    monthly: [0, 0, 1, 0, 0, 0, 1, 0, 1, 0, 0, 0],
    total: 3,
    matchKeywords: ['suction curettage', 'currettage : suction']
  },
  {
    id: 'op-gyn-cur-mva',
    specialty: 'นรีเวชกรรม',
    category: 'Currettage',
    name: '- MVA',
    indentLevel: 1,
    monthly: [1, 1, 1, 3, 0, 0, 0, 0, 0, 0, 0, 1],
    total: 7,
    matchKeywords: ['mva']
  },

  // Trailing standalone GYN
  {
    id: 'op-gyn-marsup',
    specialty: 'นรีเวชกรรม',
    name: 'Marsupialization',
    monthly: [...ZERO_MONTHS],
    total: 0,
    matchKeywords: ['marsupialization', 'masubilization']
  },
  {
    id: 'op-gyn-hymenectomy',
    specialty: 'นรีเวชกรรม',
    name: 'Hymenectomy',
    monthly: [...ZERO_MONTHS],
    total: 0,
    matchKeywords: ['hymenectomy']
  },
  {
    id: 'op-gyn-colposcopy',
    specialty: 'นรีเวชกรรม',
    name: 'Colposcopy',
    monthly: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
    total: 1,
    matchKeywords: ['colposcopy']
  },
  {
    id: 'op-gyn-colpo-bx',
    specialty: 'นรีเวชกรรม',
    name: 'Colposcopy c biopsy',
    monthly: [3, 2, 0, 1, 4, 1, 1, 3, 1, 2, 6, 1],
    total: 25,
    matchKeywords: ['colposcopy c biopsy', 'colposcopy with biopsy']
  },
  {
    id: 'op-gyn-leep',
    specialty: 'นรีเวชกรรม',
    name: 'LEEP',
    monthly: [0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0],
    total: 2,
    matchKeywords: ['leep']
  },
  {
    id: 'op-gyn-cautery-wart',
    specialty: 'นรีเวชกรรม',
    name: 'จี้หูดหงอนไก่',
    monthly: [0, 0, 1, 0, 0, 0, 0, 1, 1, 0, 0, 0],
    total: 3,
    matchKeywords: ['จี้หูดหงอนไก่', 'หูดหงอนไก่']
  },

  // ============================================================================
  // 5. สูติกรรม
  // ============================================================================
  {
    id: 'op-obs-cs-only',
    specialty: 'สูติกรรม',
    category: 'C/S',
    name: 'C/S',
    monthly: [14, 15, 6, 12, 14, 18, 5, 13, 14, 15, 13, 12],
    total: 151,
    totalGroup: 'obs-cs',
    matchKeywords: ['cesarean section', 'c/s']
  },
  {
    id: 'op-obs-cs-tr',
    specialty: 'สูติกรรม',
    category: 'C/S',
    name: 'C/S c TR.',
    monthly: [11, 11, 19, 15, 9, 7, 8, 10, 9, 12, 15, 12],
    total: 138,
    totalGroup: 'obs-cs',
    matchKeywords: ['c/s c tr', 'c/s with tubal']
  },
  {
    id: 'op-obs-cs-appendec',
    specialty: 'สูติกรรม',
    category: 'C/S',
    name: 'C/S c appendec',
    monthly: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0],
    total: 1,
    totalGroup: 'obs-cs',
    matchKeywords: ['c/s c appendec', 'c/s with appendectomy']
  },
  {
    id: 'op-obs-cs-hyst',
    specialty: 'สูติกรรม',
    category: 'C/S',
    name: 'C/S c Hysterectomy',
    monthly: [...ZERO_MONTHS],
    total: 0,
    totalGroup: 'obs-cs',
    matchKeywords: ['c/s c hysterectomy']
  },
  {
    id: 'op-obs-cs-total',
    specialty: 'สูติกรรม',
    category: 'C/S',
    name: 'Total C/S',
    monthly: [25, 26, 25, 27, 24, 25, 13, 23, 23, 27, 28, 24],
    total: 290,
    isTotal: true,
    totalGroup: 'obs-cs'
  },

  // TR group
  {
    id: 'op-obs-tr-only',
    specialty: 'สูติกรรม',
    category: 'TR.',
    name: 'TR.',
    monthly: [18, 21, 11, 13, 6, 14, 18, 11, 11, 12, 10, 12],
    total: 157,
    totalGroup: 'obs-tr',
    matchKeywords: ['tubal resection', 'tr.']
  },
  {
    id: 'op-obs-tr-str',
    specialty: 'สูติกรรม',
    category: 'TR.',
    name: 'STR',
    monthly: [0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0],
    total: 2,
    totalGroup: 'obs-tr',
    matchKeywords: ['str']
  },
  {
    id: 'op-obs-tr-ltr',
    specialty: 'สูติกรรม',
    category: 'TR.',
    name: 'LTR',
    monthly: [0, 1, 1, 0, 0, 1, 0, 0, 0, 0, 0, 0],
    total: 3,
    totalGroup: 'obs-tr',
    matchKeywords: ['ltr']
  },
  {
    id: 'op-obs-tr-total',
    specialty: 'สูติกรรม',
    category: 'TR.',
    name: 'Total TR',
    monthly: [18, 22, 12, 13, 6, 16, 18, 11, 11, 12, 11, 12],
    total: 162,
    isTotal: true,
    totalGroup: 'obs-tr'
  },

  // Other Obstetric operations
  {
    id: 'op-obs-evacuation',
    specialty: 'สูติกรรม',
    name: 'Evacuation',
    monthly: [...ZERO_MONTHS],
    total: 0,
    matchKeywords: ['evacuation']
  },
  {
    id: 'op-obs-perineorrhaphy',
    specialty: 'สูติกรรม',
    name: 'Perineorrhaphy',
    monthly: [...ZERO_MONTHS],
    total: 0,
    matchKeywords: ['perineorrhaphy']
  },
  {
    id: 'op-obs-tah-pph',
    specialty: 'สูติกรรม',
    name: 'TAH จาก PPH',
    monthly: [...ZERO_MONTHS],
    total: 0,
    matchKeywords: ['tah จาก pph']
  },
  {
    id: 'op-obs-uterine-comp',
    specialty: 'สูติกรรม',
    category: 'Uterine compression',
    name: 'Uterine compression',
    monthly: [...ZERO_MONTHS],
    total: 0,
    matchKeywords: ['uterine compression']
  },
  {
    id: 'op-obs-blynch',
    specialty: 'สูติกรรม',
    category: 'Uterine compression',
    name: '- B-Lynch',
    indentLevel: 1,
    monthly: [4, 1, 1, 0, 1, 1, 1, 0, 1, 1, 0, 4],
    total: 15,
    matchKeywords: ['b-lynch', 'b lynch']
  },
  {
    id: 'op-obs-condom-tamponade',
    specialty: 'สูติกรรม',
    category: 'Uterine compression',
    name: '- Condom balloon tamponade',
    indentLevel: 1,
    monthly: [1, 0, 0, 0, 0, 0, 0, 0, 1, 1, 2, 2],
    total: 7,
    matchKeywords: ['condom balloon', 'balloon tamponade', 'condom balloon temponade']
  },
  {
    id: 'op-obs-rem-placenta',
    specialty: 'สูติกรรม',
    name: 'Removal Placenta',
    monthly: [...ZERO_MONTHS],
    total: 0,
    matchKeywords: ['removal placenta']
  },
  {
    id: 'op-obs-repair-abdo',
    specialty: 'สูติกรรม',
    name: 'Repair abdominal wall',
    monthly: [...ZERO_MONTHS],
    total: 0,
    matchKeywords: ['repair abdominal wall']
  },
  {
    id: 'op-obs-lysis-oment',
    specialty: 'สูติกรรม',
    name: 'lysis omentectomy',
    monthly: [0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
    total: 1,
    matchKeywords: ['lysis omentectomy']
  },
  {
    id: 'op-obs-suture-wound',
    specialty: 'สูติกรรม',
    name: 'suture wound',
    monthly: [0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0],
    total: 1,
    matchKeywords: ['suture wound']
  },
  {
    id: 'op-obs-debridement',
    specialty: 'สูติกรรม',
    name: 'Debridement',
    monthly: [0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0],
    total: 1,
    matchKeywords: ['debridement']
  },
  {
    id: 'op-obs-explor-lap',
    specialty: 'สูติกรรม',
    name: 'Explor_lap',
    monthly: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
    total: 1,
    matchKeywords: ['explor_lap', 'explor-lap', 'explor lap']
  }
];
