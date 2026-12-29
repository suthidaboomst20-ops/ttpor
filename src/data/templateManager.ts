/**
 * Template Manager for OR Cases (Hospital Standard)
 * Supports A-Z categorized templates for:
 * - Operations / Surgical Procedures (การผ่าตัด)
 * - Pre-op / Post-op Diagnoses (การวินิจฉัยโรค)
 * - Surgeons (แพทย์ผ่าตัด)
 * - Scrub & Circulating Nurses (พยาบาลห้องผ่าตัด)
 * - Pathology Specimens (ชิ้นเนื้อ)
 * 
 * Automatically locks (persists) historical data and user-created templates
 * into localStorage so they are immediately accessible for any new case.
 */

export interface OperationTemplateItem {
  id: string;
  name: string; // e.g., "Appendectomy : Lap (ส่องกล้อง)"
  nameEn: string;
  nameTh?: string;
  code: string; // ICD-9-CM code e.g. "47.01"
  letter: string; // 'A' - 'Z' or 'ก-ฮ'
  specialty: string; // e.g. 'ศัลยกรรมทั่วไป', 'ระบบกระดูกและข้อ'
  size: 'Major' | 'Minor';
  woundClass: 'I Clean' | 'II Clean contaminated' | 'III Contaminated' | 'IV Dirty';
  isCustom?: boolean; // User created / locked
  usedCount?: number;
}

export interface GenericTemplateItem {
  id: string;
  text: string;
  letter: string;
  category: 'diagnosis' | 'surgeon' | 'nurse' | 'pathology' | 'benefit' | 'specialty';
  subCategory?: string;
  isCustom?: boolean;
}

const STORAGE_KEYS = {
  OPERATION_TEMPLATES: 'tpp_or_operation_templates_v2',
  CUSTOM_TEMPLATES: 'tpp_or_custom_templates_v2',
};

// Built-in comprehensive A-Z Operation Templates
export const DEFAULT_OPERATION_TEMPLATES: OperationTemplateItem[] = [
  // --- หมวด A ---
  {
    id: 'op-tmpl-a01',
    name: 'Appendectomy : Lap (ส่องกล้องตัดไส้ติ่ง)',
    nameEn: 'Laparoscopic Appendectomy',
    nameTh: 'ผ่าตัดไส้ติ่งผ่านกล้อง',
    code: '47.01',
    letter: 'A',
    specialty: 'ศัลยกรรมทั่วไป',
    size: 'Major',
    woundClass: 'II Clean contaminated'
  },
  {
    id: 'op-tmpl-a02',
    name: 'Appendectomy : Open (ผ่าตัดเปิดตัดไส้ติ่ง)',
    nameEn: 'Open Appendectomy',
    nameTh: 'ผ่าตัดเปิดตัดไส้ติ่ง',
    code: '47.09',
    letter: 'A',
    specialty: 'ศัลยกรรมทั่วไป',
    size: 'Major',
    woundClass: 'II Clean contaminated'
  },
  {
    id: 'op-tmpl-a03',
    name: 'Appendectomy : Explor (ผ่าตัดเปิดสำรวจช่องท้องร่วมกับตัดไส้ติ่ง)',
    nameEn: 'Appendectomy with Exploratory Laparotomy',
    nameTh: 'ผ่าตัดเปิดสำรวจร่วมกับตัดไส้ติ่ง',
    code: '47.09',
    letter: 'A',
    specialty: 'ศัลยกรรมทั่วไป',
    size: 'Major',
    woundClass: 'III Contaminated'
  },
  {
    id: 'op-tmpl-a04',
    name: 'Amputation below knee (BKA ผ่าตัดตัดขาใต้เข่า)',
    nameEn: 'Below Knee Amputation (BKA)',
    nameTh: 'ผ่าตัดตัดขาใต้ข้อเข่า',
    code: '84.15',
    letter: 'A',
    specialty: 'ระบบกระดูกและข้อ',
    size: 'Major',
    woundClass: 'II Clean contaminated'
  },
  {
    id: 'op-tmpl-a05',
    name: 'Amputation above knee (AKA ผ่าตัดตัดขาเหนือเข่า)',
    nameEn: 'Above Knee Amputation (AKA)',
    nameTh: 'ผ่าตัดตัดขาเหนือข้อเข่า',
    code: '84.17',
    letter: 'A',
    specialty: 'ระบบกระดูกและข้อ',
    size: 'Major',
    woundClass: 'II Clean contaminated'
  },
  {
    id: 'op-tmpl-a06',
    name: 'Anterior Cervical Discectomy & Fusion (ACDF ผ่าตัดกระดูกสันหลังส่วนคอ)',
    nameEn: 'Anterior Cervical Discectomy',
    nameTh: 'ผ่าตัดหมอนรองกระดูกคอทางด้านหน้า',
    code: '80.51',
    letter: 'A',
    specialty: 'ระบบกระดูกและข้อ',
    size: 'Major',
    woundClass: 'I Clean'
  },
  {
    id: 'op-tmpl-a07',
    name: 'Arteriovenous Fistula (AVF ทำเส้นฟอกไต)',
    nameEn: 'Arteriovenous Fistula creation (AVF)',
    nameTh: 'ผ่าตัดทำเส้นเลือดเชื่อมต่อสำหรับฟอกเลือด',
    code: '39.27',
    letter: 'A',
    specialty: 'ศัลยกรรมทั่วไป',
    size: 'Minor',
    woundClass: 'I Clean'
  },
  {
    id: 'op-tmpl-a08',
    name: 'Arthroscopy knee (ส่องกล้องข้อเข่า)',
    nameEn: 'Diagnostic & Operative Knee Arthroscopy',
    nameTh: 'ส่องกล้องตรวจและรักษาข้อเข่า',
    code: '80.26',
    letter: 'A',
    specialty: 'ระบบกระดูกและข้อ',
    size: 'Minor',
    woundClass: 'I Clean'
  },
  {
    id: 'op-tmpl-a09',
    name: 'Aspiration / Incision & Drainage of Abscess (กรีดระบายหนอง)',
    nameEn: 'Incision and drainage of abscess',
    nameTh: 'กรีดและระบายหนองฝี',
    code: '86.04',
    letter: 'A',
    specialty: 'ศัลยกรรมทั่วไป',
    size: 'Minor',
    woundClass: 'IV Dirty'
  },

  // --- หมวด B ---
  {
    id: 'op-tmpl-b01',
    name: 'B-Lynch suture (เย็บพับมดลูกหยุดเลือดตกเลือดหลังคลอด)',
    nameEn: 'B-Lynch brace suture for uterine atony',
    nameTh: 'เย็บพับมดลูกเพื่อห้ามเลือดตกเลือดหลังคลอด',
    code: '66.8',
    letter: 'B',
    specialty: 'สูติกรรม',
    size: 'Major',
    woundClass: 'II Clean contaminated'
  },
  {
    id: 'op-tmpl-b02',
    name: 'Biopsy soft tissue mass (ตัดชิ้นเนื้อก้อนเนื้อเยื่ออ่อนตรวจ)',
    nameEn: 'Biopsy of soft tissue mass',
    nameTh: 'ผ่าตัดชิ้นเนื้อเยื่ออ่อนตรวจทางพยาธิ',
    code: '86.11',
    letter: 'B',
    specialty: 'ศัลยกรรมทั่วไป',
    size: 'Minor',
    woundClass: 'I Clean'
  },
  {
    id: 'op-tmpl-b03',
    name: 'Bilateral Tubal Resection (BTR ทำหมันหญิงสองข้าง)',
    nameEn: 'Bilateral partial salpingectomy / Tubal ligation',
    nameTh: 'ทำหมันหญิงตัดและผูกท่อนำไข่สองข้าง',
    code: '66.39',
    letter: 'B',
    specialty: 'สูติกรรม',
    size: 'Minor',
    woundClass: 'I Clean'
  },
  {
    id: 'op-tmpl-b04',
    name: 'Below-knee plaster cast application (ใส่เฝือกขายาวใต้เข่า)',
    nameEn: 'Application of below-knee cast',
    nameTh: 'ใส่เฝือกใต้เข่า',
    code: '93.53',
    letter: 'B',
    specialty: 'ระบบกระดูกและข้อ',
    size: 'Minor',
    woundClass: 'I Clean'
  },

  // --- หมวด C ---
  {
    id: 'op-tmpl-c01',
    name: 'Cesarean Section (C/S ผ่าคลอดอย่างเดียว)',
    nameEn: 'Cesarean Section (C/S)',
    nameTh: 'ผ่าตัดคลอดทางหน้าท้อง',
    code: '74.1',
    letter: 'C',
    specialty: 'สูติกรรม',
    size: 'Major',
    woundClass: 'II Clean contaminated'
  },
  {
    id: 'op-tmpl-c02',
    name: 'C/S with Tubal Resection (ผ่าคลอดร่วมกับทำหมันหญิง)',
    nameEn: 'Cesarean section with bilateral tubal resection',
    nameTh: 'ผ่าตัดคลอดร่วมกับทำหมัน',
    code: '74.1',
    letter: 'C',
    specialty: 'สูติกรรม',
    size: 'Major',
    woundClass: 'II Clean contaminated'
  },
  {
    id: 'op-tmpl-c03',
    name: 'Cholecystectomy : Laparoscopic (LC ผ่าตัดถุงน้ำดีส่องกล้อง)',
    nameEn: 'Laparoscopic Cholecystectomy (LC)',
    nameTh: 'ผ่าตัดนิ่วถุงน้ำดีผ่านกล้อง',
    code: '51.23',
    letter: 'C',
    specialty: 'ศัลยกรรมทั่วไป',
    size: 'Major',
    woundClass: 'II Clean contaminated'
  },
  {
    id: 'op-tmpl-c04',
    name: 'Cholecystectomy : Open (ผ่าตัดเปิดถุงน้ำดี)',
    nameEn: 'Open Cholecystectomy',
    nameTh: 'ผ่าตัดเปิดหน้าท้องตัดถุงน้ำดี',
    code: '51.22',
    letter: 'C',
    specialty: 'ศัลยกรรมทั่วไป',
    size: 'Major',
    woundClass: 'II Clean contaminated'
  },
  {
    id: 'op-tmpl-c05',
    name: 'Close reduction without internal fixation (ดึงจัดกระดูกเข้าที่เข้าเฝือก)',
    nameEn: 'Closed reduction of fracture without fixation',
    nameTh: 'จัดกระดูกหักเข้าที่โดยไม่ผ่าเปิด',
    code: '79.02',
    letter: 'C',
    specialty: 'ระบบกระดูกและข้อ',
    size: 'Minor',
    woundClass: 'I Clean'
  },
  {
    id: 'op-tmpl-c06',
    name: 'Close reduction c K-wire fixation (ดามกระดูก K-wire)',
    nameEn: 'Closed reduction with percutaneous K-wire fixation',
    nameTh: 'จัดกระดูกดามเข็มโลหะ K-wire ผ่านผิวหนัง',
    code: '79.11',
    letter: 'C',
    specialty: 'ระบบกระดูกและข้อ',
    size: 'Minor',
    woundClass: 'I Clean'
  },
  {
    id: 'op-tmpl-c07',
    name: 'Colonoscopy (ส่องกล้องตรวจลำไส้ใหญ่)',
    nameEn: 'Colonoscopy with / without biopsy',
    nameTh: 'ส่องกล้องตรวจและตัดชิ้นเนื้อลำไส้ใหญ่',
    code: '45.23',
    letter: 'C',
    specialty: 'ศัลยกรรมทั่วไป',
    size: 'Minor',
    woundClass: 'II Clean contaminated'
  },
  {
    id: 'op-tmpl-c08',
    name: 'Colposcopy with Biopsy (ส่องกล้องตัดชิ้นเนื้อปากมดลูก)',
    nameEn: 'Colposcopy with cervical biopsy',
    nameTh: 'ส่องกล้องตรวจและตัดชิ้นเนื้อปากมดลูก',
    code: '67.12',
    letter: 'C',
    specialty: 'นรีเวชกรรม',
    size: 'Minor',
    woundClass: 'II Clean contaminated'
  },
  {
    id: 'op-tmpl-c09',
    name: 'Condom balloon tamponade (ใส่บอลลูนกดหยุดเลือดในโพรงมดลูก)',
    nameEn: 'Condom balloon intrauterine tamponade for PPH',
    nameTh: 'ใส่บอลลูนห้ามเลือดในโพรงมดลูก',
    code: '75.99',
    letter: 'C',
    specialty: 'สูติกรรม',
    size: 'Minor',
    woundClass: 'II Clean contaminated'
  },
  {
    id: 'op-tmpl-c10',
    name: 'Cystectomy / Excision of Sebaceous / Epidermal Cyst (ผ่าตัดถุงซีสต์)',
    nameEn: 'Excision of cyst',
    nameTh: 'ผ่าตัดเลาะถุงซีสต์ผิวหนัง',
    code: '86.21',
    letter: 'C',
    specialty: 'ศัลยกรรมทั่วไป',
    size: 'Minor',
    woundClass: 'I Clean'
  },

  // --- หมวด D ---
  {
    id: 'op-tmpl-d01',
    name: 'Debridement Bone Fracture (ล้างแผลตัดแต่งกระดูกหักเปิด)',
    nameEn: 'Debridement of open fracture site',
    nameTh: 'ผ่าตัดล้างตัดแต่งเนื้อตายกระดูกหักเปิด',
    code: '79.62',
    letter: 'D',
    specialty: 'ระบบกระดูกและข้อ',
    size: 'Major',
    woundClass: 'III Contaminated'
  },
  {
    id: 'op-tmpl-d02',
    name: 'Debridement Wound (ตัดแต่งแผลติดเชื้อ/เนื้อตาย)',
    nameEn: 'Excisional wound debridement',
    nameTh: 'ตัดแต่งแผลและเลาะเนื้อตาย',
    code: '86.28',
    letter: 'D',
    specialty: 'ศัลยกรรมทั่วไป',
    size: 'Minor',
    woundClass: 'III Contaminated'
  },
  {
    id: 'op-tmpl-d03',
    name: 'D&C (Dilatation & Curettage ขูดมดลูก)',
    nameEn: 'Dilatation and curettage of uterus',
    nameTh: 'ขูดมดลูกเพื่อการรักษาหรือตรวจวินิจฉัย',
    code: '69.09',
    letter: 'D',
    specialty: 'นรีเวชกรรม',
    size: 'Minor',
    woundClass: 'II Clean contaminated'
  },
  {
    id: 'op-tmpl-d04',
    name: 'Drainage of perianal abscess (ระบายหนองรอบทวารหนัก)',
    nameEn: 'Incision and drainage of perianal abscess',
    nameTh: 'กรีดระบายหนองฝีคัณฑสูตรรอบทวารหนัก',
    code: '49.01',
    letter: 'D',
    specialty: 'ศัลยกรรมทั่วไป',
    size: 'Minor',
    woundClass: 'IV Dirty'
  },

  // --- หมวด E ---
  {
    id: 'op-tmpl-e01',
    name: 'ECCE with IOL (ผ่าตัดต้อกระจกใส่เลนส์เทียม)',
    nameEn: 'Extracapsular cataract extraction with intraocular lens',
    nameTh: 'ผ่าตัดต้อกระจกพร้อมใส่เลนส์แก้วตาเทียม',
    code: '13.59',
    letter: 'E',
    specialty: 'จักษุ',
    size: 'Minor',
    woundClass: 'I Clean'
  },
  {
    id: 'op-tmpl-e02',
    name: 'EGD (Esophagogastroduodenoscopy ส่องกล้องทางเดินอาหารส่วนต้น)',
    nameEn: 'Esophagogastroduodenoscopy',
    nameTh: 'ส่องกล้องตรวจหลอดอาหาร กระเพาะ และลำไส้เล็กส่วนต้น',
    code: '45.13',
    letter: 'E',
    specialty: 'ศัลยกรรมทั่วไป',
    size: 'Minor',
    woundClass: 'II Clean contaminated'
  },
  {
    id: 'op-tmpl-e03',
    name: 'ERCP (ส่องกล้องตรวจและรักษานิ่วท่อน้ำดี)',
    nameEn: 'Endoscopic retrograde cholangiopancreatography',
    nameTh: 'ส่องกล้องตรวจและดึงนิ่วท่อน้ำดี',
    code: '51.10',
    letter: 'E',
    specialty: 'ศัลยกรรมทั่วไป',
    size: 'Major',
    woundClass: 'II Clean contaminated'
  },
  {
    id: 'op-tmpl-e04',
    name: 'Excision soft tissue mass (ผ่าตัดเนื้องอกเนื้อเยื่ออ่อน)',
    nameEn: 'Excision of skin and subcutaneous mass',
    nameTh: 'ผ่าตัดเลาะก้อนเนื้อเยื่ออ่อน',
    code: '86.3',
    letter: 'E',
    specialty: 'ศัลยกรรมทั่วไป',
    size: 'Minor',
    woundClass: 'I Clean'
  },
  {
    id: 'op-tmpl-e05',
    name: 'Excision Pterygium (ลอกต้อเนื้อ)',
    nameEn: 'Excision of pterygium with or without graft',
    nameTh: 'ผ่าตัดลอกต้อเนื้อ',
    code: '11.39',
    letter: 'E',
    specialty: 'จักษุ',
    size: 'Minor',
    woundClass: 'I Clean'
  },
  {
    id: 'op-tmpl-e06',
    name: 'Exploratory Laparotomy (ผ่าตัดเปิดช่องท้องสำรวจ)',
    nameEn: 'Exploratory Laparotomy (Explor-lap)',
    nameTh: 'ผ่าตัดเปิดช่องท้องเพื่อการสำรวจและวินิจฉัย',
    code: '54.11',
    letter: 'E',
    specialty: 'ศัลยกรรมทั่วไป',
    size: 'Major',
    woundClass: 'III Contaminated'
  },

  // --- หมวด F ---
  {
    id: 'op-tmpl-f01',
    name: 'Fasciotomy (ผ่าตัดกรีดคลายพังผืดลดความดันช่องกล้ามเนื้อ)',
    nameEn: 'Fasciotomy for compartment syndrome',
    nameTh: 'ผ่าตัดกรีดพังผืดคลายแรงดันกล้ามเนื้อ',
    code: '83.14',
    letter: 'F',
    specialty: 'ระบบกระดูกและข้อ',
    size: 'Major',
    woundClass: 'III Contaminated'
  },
  {
    id: 'op-tmpl-f02',
    name: 'Fistulotomy / Fistulectomy (ผ่าตัดคัณฑสูตรทวารหนัก)',
    nameEn: 'Fistulotomy or fistulectomy of anal fistula',
    nameTh: 'ผ่าตัดรักษาฝีคัณฑสูตรทางทวารหนัก',
    code: '49.12',
    letter: 'F',
    specialty: 'ศัลยกรรมทั่วไป',
    size: 'Minor',
    woundClass: 'III Contaminated'
  },
  {
    id: 'op-tmpl-f03',
    name: 'Foreign body removal (ผ่าตัดคีบสิ่งแปลกปลอมออก)',
    nameEn: 'Removal of embedded foreign body',
    nameTh: 'ผ่าตัดนำสิ่งแปลกปลอมออกจากร่างกาย',
    code: '98.20',
    letter: 'F',
    specialty: 'ศัลยกรรมทั่วไป',
    size: 'Minor',
    woundClass: 'I Clean'
  },
  {
    id: 'op-tmpl-f04',
    name: 'Fractional & Diagnostic D&C (ขูดมดลูกแยกส่วนเพื่อการวินิจฉัย)',
    nameEn: 'Fractional and diagnostic dilatation and curettage',
    nameTh: 'ขูดมดลูกแยกส่วนปากมดลูกและโพรงมดลูก',
    code: '69.02',
    letter: 'F',
    specialty: 'นรีเวชกรรม',
    size: 'Minor',
    woundClass: 'II Clean contaminated'
  },

  // --- หมวด G ---
  {
    id: 'op-tmpl-g01',
    name: 'Ganglion cyst excision (ผ่าตัดถุงซีสต์ปลอกหุ้มเอ็น)',
    nameEn: 'Excision of ganglion cyst (wrist/foot)',
    nameTh: 'ผ่าตัดเลาะถุงซีสต์ปลอกเอ็นข้อมือ/เท้า',
    code: '82.21',
    letter: 'G',
    specialty: 'ระบบกระดูกและข้อ',
    size: 'Minor',
    woundClass: 'I Clean'
  },
  {
    id: 'op-tmpl-g02',
    name: 'Gastrectomy / Gastrostomy (ผ่าตัดกระเพาะอาหาร/เจาะกระเพาะหน้าท้อง)',
    nameEn: 'Partial gastrectomy or gastrostomy',
    nameTh: 'ผ่าตัดเปิดเจาะกระเพาะอาหารทางหน้าท้อง',
    code: '43.19',
    letter: 'G',
    specialty: 'ศัลยกรรมทั่วไป',
    size: 'Major',
    woundClass: 'II Clean contaminated'
  },

  // --- หมวด H ---
  {
    id: 'op-tmpl-h01',
    name: 'Hernioplasty : Open (ผ่าตัดไส้เลื่อนเปิดใส่ตาข่าย Mesh)',
    nameEn: 'Open Inguinal Hernioplasty with Mesh',
    nameTh: 'ผ่าตัดเปิดไส้เลื่อนขาหนีบใส่ตาข่าย',
    code: '53.05',
    letter: 'H',
    specialty: 'ศัลยกรรมทั่วไป',
    size: 'Major',
    woundClass: 'I Clean'
  },
  {
    id: 'op-tmpl-h02',
    name: 'Hernioplasty : Lap TAPP (ผ่าตัดไส้เลื่อนผ่านกล้อง TAPP)',
    nameEn: 'Laparoscopic Transabdominal Preperitoneal Hernia Repair (TAPP)',
    nameTh: 'ผ่าตัดส่องกล้องไส้เลื่อนขาหนีบ TAPP',
    code: '53.06',
    letter: 'H',
    specialty: 'ศัลยกรรมทั่วไป',
    size: 'Major',
    woundClass: 'I Clean'
  },
  {
    id: 'op-tmpl-h03',
    name: 'Hernioplasty : Lap IPOM (ผ่าตัดไส้เลื่อนหน้าท้องส่องกล้อง IPOM)',
    nameEn: 'Laparoscopic Intraperitoneal Onlay Mesh (IPOM)',
    nameTh: 'ผ่าตัดส่องกล้องไส้เลื่อนหน้าท้อง IPOM',
    code: '53.51',
    letter: 'H',
    specialty: 'ศัลยกรรมทั่วไป',
    size: 'Major',
    woundClass: 'I Clean'
  },
  {
    id: 'op-tmpl-h04',
    name: 'Hemorrhoidectomy (ผ่าตัดริดสีดวงทวารหนัก)',
    nameEn: 'Excision of hemorrhoids (Hemorrhoidectomy)',
    nameTh: 'ผ่าตัดตัดริดสีดวงทวารหนัก',
    code: '49.46',
    letter: 'H',
    specialty: 'ศัลยกรรมทั่วไป',
    size: 'Minor',
    woundClass: 'II Clean contaminated'
  },
  {
    id: 'op-tmpl-h05',
    name: 'Hemiarthroplasty Bipolar (ผ่าตัดเปลี่ยนข้อสะโพกเทียมกึ่งหนึ่ง)',
    nameEn: 'Bipolar Hemiarthroplasty of Hip',
    nameTh: 'ผ่าตัดเปลี่ยนข้อสะโพกเทียมชนิดไบโพลาร์',
    code: '81.52',
    letter: 'H',
    specialty: 'ระบบกระดูกและข้อ',
    size: 'Major',
    woundClass: 'I Clean'
  },
  {
    id: 'op-tmpl-h06',
    name: 'Hemicolectomy (ตัดต่อลำไส้ใหญ่ซีก)',
    nameEn: 'Hemicolectomy (Right or Left)',
    nameTh: 'ผ่าตัดตัดต่อลำไส้ใหญ่',
    code: '45.73',
    letter: 'H',
    specialty: 'ศัลยกรรมทั่วไป',
    size: 'Major',
    woundClass: 'II Clean contaminated'
  },
  {
    id: 'op-tmpl-h07',
    name: 'Hydrocelectomy (ผ่าตัดถุงน้ำอัณฑะ)',
    nameEn: 'Repair of hydrocele (Hydrocelectomy)',
    nameTh: 'ผ่าตัดรักษาถุงน้ำหุ้มอัณฑะ',
    code: '61.2',
    letter: 'H',
    specialty: 'ศัลยกรรมทั่วไป',
    size: 'Minor',
    woundClass: 'I Clean'
  },

  // --- หมวด I ---
  {
    id: 'op-tmpl-i01',
    name: 'Impacted tooth removal (ผ่าตัดฟันคุดยาก)',
    nameEn: 'Surgical removal of impacted tooth',
    nameTh: 'ผ่าตัดกรอตัดฟันคุด',
    code: '23.19',
    letter: 'I',
    specialty: 'ทันตกรรม',
    size: 'Minor',
    woundClass: 'II Clean contaminated'
  },
  {
    id: 'op-tmpl-i02',
    name: 'Incision & Drainage of Abscess (I&D กรีดระบายหนอง)',
    nameEn: 'Incision and drainage of abscess',
    nameTh: 'กรีดระบายหนองฝีใต้ผิวหนัง',
    code: '86.04',
    letter: 'I',
    specialty: 'ศัลยกรรมทั่วไป',
    size: 'Minor',
    woundClass: 'IV Dirty'
  },

  // --- หมวด K ---
  {
    id: 'op-tmpl-k01',
    name: 'K-wire fixation removal (ถอดเข็มดามกระดูก K-wire)',
    nameEn: 'Removal of Kirschner wire',
    nameTh: 'ถอดเข็มเคไวร์ดามกระดูก',
    code: '78.69',
    letter: 'K',
    specialty: 'ระบบกระดูกและข้อ',
    size: 'Minor',
    woundClass: 'I Clean'
  },
  {
    id: 'op-tmpl-k02',
    name: 'Knee arthroscopy (ส่องกล้องตรวจและรักษาข้อเข่า)',
    nameEn: 'Arthroscopy of knee joint',
    nameTh: 'ส่องกล้องข้อเข่าตัดเลาะหมอนรองกระดูก',
    code: '80.26',
    letter: 'K',
    specialty: 'ระบบกระดูกและข้อ',
    size: 'Minor',
    woundClass: 'I Clean'
  },

  // --- หมวด L ---
  {
    id: 'op-tmpl-l01',
    name: 'Laparoscopic Appendectomy (ส่องกล้องตัดไส้ติ่ง)',
    nameEn: 'Laparoscopic Appendectomy',
    nameTh: 'ผ่าตัดไส้ติ่งส่องกล้อง',
    code: '47.01',
    letter: 'L',
    specialty: 'ศัลยกรรมทั่วไป',
    size: 'Major',
    woundClass: 'II Clean contaminated'
  },
  {
    id: 'op-tmpl-l02',
    name: 'Laparoscopic Cholecystectomy (LC ผ่าตัดถุงน้ำดีส่องกล้อง)',
    nameEn: 'Laparoscopic Cholecystectomy (LC)',
    nameTh: 'ผ่าตัดนิ่วถุงน้ำดีผ่านกล้อง',
    code: '51.23',
    letter: 'L',
    specialty: 'ศัลยกรรมทั่วไป',
    size: 'Major',
    woundClass: 'II Clean contaminated'
  },
  {
    id: 'op-tmpl-l03',
    name: 'Loop Colostomy (ผ่าตัดเปิดทวารเทียมชนิดลูป)',
    nameEn: 'Loop Colostomy',
    nameTh: 'ผ่าตัดยกเปิดลำไส้ใหญ่ระบายหน้าท้องชนิดลูป',
    code: '46.10',
    letter: 'L',
    specialty: 'ศัลยกรรมทั่วไป',
    size: 'Major',
    woundClass: 'II Clean contaminated'
  },
  {
    id: 'op-tmpl-l04',
    name: 'Lysis of Adhesion (เลาะพังผืดลำไส้ในช่องท้อง)',
    nameEn: 'Lysis of peritoneal adhesions',
    nameTh: 'ผ่าตัดเลาะพังผืดลำไส้อุดตัน',
    code: '54.59',
    letter: 'L',
    specialty: 'ศัลยกรรมทั่วไป',
    size: 'Major',
    woundClass: 'II Clean contaminated'
  },
  {
    id: 'op-tmpl-l05',
    name: 'Lipoma excision (ผ่าตัดก้อนเนื้องอกไขมัน)',
    nameEn: 'Excision of lipoma',
    nameTh: 'ผ่าตัดเลาะก้อนไขมันผิวหนัง',
    code: '86.3',
    letter: 'L',
    specialty: 'ศัลยกรรมทั่วไป',
    size: 'Minor',
    woundClass: 'I Clean'
  },

  // --- หมวด M ---
  {
    id: 'op-tmpl-m01',
    name: 'Mastectomy / Breast Mass Excision (ผ่าตัดเต้านม/ก้อนเนื้อเต้านม)',
    nameEn: 'Excision of breast lesion / Mastectomy',
    nameTh: 'ผ่าตัดเลาะก้อนเต้านมหรือตัดเต้านม',
    code: '85.21',
    letter: 'M',
    specialty: 'ศัลยกรรมทั่วไป',
    size: 'Major',
    woundClass: 'I Clean'
  },
  {
    id: 'op-tmpl-m02',
    name: 'Multiple wound debridement (ตัดแต่งแผลหลายตำแหน่ง)',
    nameEn: 'Debridement of multiple wounds',
    nameTh: 'ตัดแต่งแผลลึกหลายตำแหน่ง',
    code: '86.28',
    letter: 'M',
    specialty: 'ศัลยกรรมทั่วไป',
    size: 'Minor',
    woundClass: 'III Contaminated'
  },

  // --- หมวด N ---
  {
    id: 'op-tmpl-n01',
    name: 'Nail extraction / Nail bed repair (ถอดเล็บ/ซ่อมแซมฐานเล็บ)',
    nameEn: 'Extraction of toenail / fingernail',
    nameTh: 'ถอดเล็บและตกแต่งฐานเล็บขบหรือฉีกขาด',
    code: '86.23',
    letter: 'N',
    specialty: 'ศัลยกรรมทั่วไป',
    size: 'Minor',
    woundClass: 'II Clean contaminated'
  },

  // --- หมวด O ---
  {
    id: 'op-tmpl-o01',
    name: 'ORIF with LCP (ดามกระดูกหักด้วยแผ่น LCP)',
    nameEn: 'Open reduction and internal fixation with locking compression plate',
    nameTh: 'เปิดจัดกระดูกดามแผ่นโลหะ LCP',
    code: '79.32',
    letter: 'O',
    specialty: 'ระบบกระดูกและข้อ',
    size: 'Major',
    woundClass: 'I Clean'
  },
  {
    id: 'op-tmpl-o02',
    name: 'ORIF with K-Wire (เปิดจัดดามกระดูก K-Wire)',
    nameEn: 'Open reduction and internal fixation with K-wire',
    nameTh: 'เปิดจัดกระดูกดามลวด K-Wire',
    code: '79.31',
    letter: 'O',
    specialty: 'ระบบกระดูกและข้อ',
    size: 'Minor',
    woundClass: 'I Clean'
  },
  {
    id: 'op-tmpl-o03',
    name: 'ORIF with DCP (เปิดจัดดามกระดูกด้วย DCP)',
    nameEn: 'Open reduction and internal fixation with DCP plate',
    nameTh: 'เปิดจัดกระดูกดามแผ่นโลหะ DCP',
    code: '79.35',
    letter: 'O',
    specialty: 'ระบบกระดูกและข้อ',
    size: 'Major',
    woundClass: 'I Clean'
  },
  {
    id: 'op-tmpl-o04',
    name: 'Oophorectomy / Salpingo-oophorectomy (ผ่าตัดตัดรังไข่และปีกมดลูก)',
    nameEn: 'Unilateral or bilateral salpingo-oophorectomy',
    nameTh: 'ผ่าตัดตัดรังไข่และท่อนำไข่',
    code: '65.39',
    letter: 'O',
    specialty: 'นรีเวชกรรม',
    size: 'Major',
    woundClass: 'I Clean'
  },
  {
    id: 'op-tmpl-o05',
    name: 'Orchidopexy / Orchiectomy (ผ่าตัดดึงอัณฑะลงถุง/ตัดอัณฑะ)',
    nameEn: 'Orchiopexy or orchiectomy',
    nameTh: 'ผ่าตัดดึงอัณฑะลงถุงหรือตัดลูกอัณฑะ',
    code: '62.5',
    letter: 'O',
    specialty: 'ศัลยกรรมทั่วไป',
    size: 'Minor',
    woundClass: 'I Clean'
  },

  // --- หมวด P ---
  {
    id: 'op-tmpl-p01',
    name: 'PERM Cath insertion (ใส่สายฟอกไตถาวร)',
    nameEn: 'Permanent hemodialysis catheter insertion (Perm-Cath)',
    nameTh: 'ผ่าตัดใส่สายสวนหลอดเลือดดำสำหรับฟอกไตระยะยาว',
    code: '38.95',
    letter: 'P',
    specialty: 'ศัลยกรรมทั่วไป',
    size: 'Minor',
    woundClass: 'I Clean'
  },
  {
    id: 'op-tmpl-p02',
    name: 'PFNA (ดามกระดูกสะโพกหักด้วยแกนโลหะ PFNA)',
    nameEn: 'Proximal Femoral Nail Antirotation (PFNA)',
    nameTh: 'ผ่าตัดดามแกนโลหะในโพรงกระดูกสะโพก PFNA',
    code: '79.35',
    letter: 'P',
    specialty: 'ระบบกระดูกและข้อ',
    size: 'Major',
    woundClass: 'I Clean'
  },
  {
    id: 'op-tmpl-p03',
    name: 'Phacoemulsification with IOL (สลายต้อกระจกใส่เลนส์เทียม)',
    nameEn: 'Phacoemulsification with intraocular lens implantation',
    nameTh: 'สลายต้อกระจกด้วยคลื่นเสียงใส่เลนส์แก้วตาเทียม',
    code: '13.41',
    letter: 'P',
    specialty: 'จักษุ',
    size: 'Minor',
    woundClass: 'I Clean'
  },
  {
    id: 'op-tmpl-p04',
    name: 'Permanent Colostomy (ทวารเทียมถาวร)',
    nameEn: 'Permanent end colostomy',
    nameTh: 'ผ่าตัดเปิดลำไส้ใหญ่ทวารเทียมถาวร',
    code: '46.13',
    letter: 'P',
    specialty: 'ศัลยกรรมทั่วไป',
    size: 'Major',
    woundClass: 'II Clean contaminated'
  },

  // --- หมวด R ---
  {
    id: 'op-tmpl-r01',
    name: 'Release Carpal Tunnel (ผ่าตัดเลาะพังผืดข้อมือ)',
    nameEn: 'Carpal tunnel release',
    nameTh: 'ผ่าตัดเลาะพังผืดกดทับเส้นประสาทข้อมือ',
    code: '04.43',
    letter: 'R',
    specialty: 'ระบบกระดูกและข้อ',
    size: 'Minor',
    woundClass: 'I Clean'
  },
  {
    id: 'op-tmpl-r02',
    name: 'Release Trigger Finger (ผ่าตัดนิ้วล็อค)',
    nameEn: 'Trigger finger release (A1 pulley release)',
    nameTh: 'ผ่าตัดเลาะปลอกหุ้มเอ็นนิ้วล็อค',
    code: '82.01',
    letter: 'R',
    specialty: 'ระบบกระดูกและข้อ',
    size: 'Minor',
    woundClass: 'I Clean'
  },
  {
    id: 'op-tmpl-r03',
    name: 'Remove Plate & Screw (ถอดเหล็กดามกระดูก)',
    nameEn: 'Removal of internal fixation device (plate & screws)',
    nameTh: 'ผ่าตัดถอดแผ่นและสกรูดามกระดูก',
    code: '78.60',
    letter: 'R',
    specialty: 'ระบบกระดูกและข้อ',
    size: 'Minor',
    woundClass: 'I Clean'
  },

  // --- หมวด S ---
  {
    id: 'op-tmpl-s01',
    name: 'Simple suture omentum graft (เย็บซ่อมกระเพาะทะลุคลุมไขมัน)',
    nameEn: 'Simple closure of peptic ulcer with omental patch (Graham patch)',
    nameTh: 'เย็บซ่อมแผลกระเพาะอาหารทะลุพร้อมคลุมโอเมนตัม',
    code: '44.41',
    letter: 'S',
    specialty: 'ศัลยกรรมทั่วไป',
    size: 'Major',
    woundClass: 'III Contaminated'
  },
  {
    id: 'op-tmpl-s02',
    name: 'Small bowel resection (ตัดต่อลำไส้เล็ก)',
    nameEn: 'Small bowel resection and anastomosis',
    nameTh: 'ผ่าตัดตัดต่อลำไส้เล็ก',
    code: '45.61',
    letter: 'S',
    specialty: 'ศัลยกรรมทั่วไป',
    size: 'Major',
    woundClass: 'II Clean contaminated'
  },
  {
    id: 'op-tmpl-s03',
    name: 'Skin graft (STSG / FTSG ปลูกถ่ายผิวหนัง)',
    nameEn: 'Split-thickness or full-thickness skin graft',
    nameTh: 'ผ่าตัดปลูกถ่ายผิวหนัง',
    code: '86.60',
    letter: 'S',
    specialty: 'ศัลยกรรมทั่วไป',
    size: 'Minor',
    woundClass: 'II Clean contaminated'
  },
  {
    id: 'op-tmpl-s04',
    name: 'Splenectomy (ผ่าตัดตัดม้าม)',
    nameEn: 'Total or partial splenectomy',
    nameTh: 'ผ่าตัดตัดม้ามจากอุบัติเหตุหรือโรคเลือด',
    code: '41.5',
    letter: 'S',
    specialty: 'ศัลยกรรมทั่วไป',
    size: 'Major',
    woundClass: 'II Clean contaminated'
  },

  // --- หมวด T ---
  {
    id: 'op-tmpl-t01',
    name: 'Total Knee Arthroplasty (TKA ผ่าตัดเปลี่ยนข้อเข่าเทียม)',
    nameEn: 'Total Knee Arthroplasty (TKA)',
    nameTh: 'ผ่าตัดเปลี่ยนข้อเข่าเทียมทั้งหมด',
    code: '81.54',
    letter: 'T',
    specialty: 'ระบบกระดูกและข้อ',
    size: 'Major',
    woundClass: 'I Clean'
  },
  {
    id: 'op-tmpl-t02',
    name: 'Total Hip Arthroplasty (THA ผ่าตัดเปลี่ยนข้อสะโพกเทียม)',
    nameEn: 'Total Hip Arthroplasty (THA)',
    nameTh: 'ผ่าตัดเปลี่ยนข้อสะโพกเทียมทั้งหมด',
    code: '81.51',
    letter: 'T',
    specialty: 'ระบบกระดูกและข้อ',
    size: 'Major',
    woundClass: 'I Clean'
  },
  {
    id: 'op-tmpl-t03',
    name: 'TAH with BSO (ผ่าตัดมดลูกและปีกมดลูกสองข้าง)',
    nameEn: 'Total Abdominal Hysterectomy with Bilateral Salpingo-Oophorectomy',
    nameTh: 'ผ่าตัดเปิดหน้าท้องตัดมดลูกและรังไข่สองข้าง',
    code: '68.49',
    letter: 'T',
    specialty: 'นรีเวชกรรม',
    size: 'Major',
    woundClass: 'II Clean contaminated'
  },
  {
    id: 'op-tmpl-t04',
    name: 'Tubal Resection (TR ผ่าตัดทำหมันหญิง)',
    nameEn: 'Postpartum or interval tubal resection (TR)',
    nameTh: 'ผ่าตัดทำหมันหญิงตัดผูกท่อนำไข่',
    code: '66.39',
    letter: 'T',
    specialty: 'สูติกรรม',
    size: 'Minor',
    woundClass: 'I Clean'
  },
  {
    id: 'op-tmpl-t05',
    name: 'Thyroidectomy (ผ่าตัดต่อมไทรอยด์)',
    nameEn: 'Total or subtotal thyroidectomy',
    nameTh: 'ผ่าตัดต่อมไทรอยด์',
    code: '06.2',
    letter: 'T',
    specialty: 'ศัลยกรรมทั่วไป',
    size: 'Major',
    woundClass: 'I Clean'
  },
  {
    id: 'op-tmpl-t06',
    name: 'Tracheostomy (ผ่าตัดเจาะคอเปิดหลอดลม)',
    nameEn: 'Tracheostomy (temporary or permanent)',
    nameTh: 'ผ่าตัดเปิดหลอดลมคอ',
    code: '31.1',
    letter: 'T',
    specialty: 'ศัลยกรรมทั่วไป',
    size: 'Minor',
    woundClass: 'II Clean contaminated'
  },

  // --- หมวด U ---
  {
    id: 'op-tmpl-u01',
    name: 'Umbilical hernia repair (ผ่าตัดซ่อมแซมไส้เลื่อนสะดือ)',
    nameEn: 'Repair of umbilical hernia with mesh',
    nameTh: 'ผ่าตัดซ่อมแซมไส้เลื่อนที่สะดือ',
    code: '53.49',
    letter: 'U',
    specialty: 'ศัลยกรรมทั่วไป',
    size: 'Minor',
    woundClass: 'I Clean'
  },
  {
    id: 'op-tmpl-u02',
    name: 'Ureteric stent insertion (ใส่สายระบายท่อไต DJ Stent)',
    nameEn: 'Cystoscopy and insertion of double-J ureteral stent',
    nameTh: 'ส่องกล้องใส่สายระบายท่อไต',
    code: '59.8',
    letter: 'U',
    specialty: 'ศัลยกรรมทั่วไป',
    size: 'Minor',
    woundClass: 'II Clean contaminated'
  },

  // --- หมวด V ---
  {
    id: 'op-tmpl-v01',
    name: 'Vasectomy (ผ่าตัดทำหมันชาย)',
    nameEn: 'Vasectomy (bilateral)',
    nameTh: 'ผ่าตัดทำหมันชายตัดท่อนำอสุจิ',
    code: '63.73',
    letter: 'V',
    specialty: 'ศัลยกรรมทั่วไป',
    size: 'Minor',
    woundClass: 'I Clean'
  },
  {
    id: 'op-tmpl-v02',
    name: 'Ventral hernia repair (ผ่าตัดซ่อมไส้เลื่อนผนังหน้าท้อง)',
    nameEn: 'Ventral / incisional hernia repair with mesh',
    nameTh: 'ผ่าตัดซ่อมแซมไส้เลื่อนแผลผ่าตัดหน้าท้อง',
    code: '53.51',
    letter: 'V',
    specialty: 'ศัลยกรรมทั่วไป',
    size: 'Major',
    woundClass: 'I Clean'
  },

  // --- หมวด W ---
  {
    id: 'op-tmpl-w01',
    name: 'Wound debridement & secondary suture (ตัดแต่งแผลและเย็บปิดซ้ำ)',
    nameEn: 'Debridement and secondary delayed closure',
    nameTh: 'ผ่าตัดตัดแต่งแผลและเย็บปิดรอบสอง',
    code: '86.28',
    letter: 'W',
    specialty: 'ศัลยกรรมทั่วไป',
    size: 'Minor',
    woundClass: 'III Contaminated'
  },

  // --- หมวด Z ---
  {
    id: 'op-tmpl-z01',
    name: 'Z-Plasty scar revision / contracture release (ผ่าตัดคลายการดึงรั้งแผลเป็น)',
    nameEn: 'Z-plasty for scar revision or scar contracture',
    nameTh: 'ผ่าตัดแก้ไขรอยแผลเป็นดึงรั้งแบบ Z-Plasty',
    code: '86.84',
    letter: 'Z',
    specialty: 'ศัลยกรรมทั่วไป',
    size: 'Minor',
    woundClass: 'I Clean'
  }
];

// Built-in Pre-op / Post-op Diagnosis Templates A-Z
export const DEFAULT_DIAGNOSES_TEMPLATES: { text: string; letter: string }[] = [
  // A
  { text: 'Acute appendicitis (ไส้ติ่งอักเสบเฉียบพลัน)', letter: 'A' },
  { text: 'Acute suppurative appendicitis (ไส้ติ่งอักเสบเฉียบพลันเป็นหนอง)', letter: 'A' },
  { text: 'Acute gangrenous appendicitis (ไส้ติ่งอักเสบเน่าตาย)', letter: 'A' },
  { text: 'Acute ruptured appendicitis with peritonitis (ไส้ติ่งแตกเยื่อบุช่องท้องอักเสบ)', letter: 'A' },
  { text: 'Acute cholecystitis (ถุงน้ำดีอักเสบเฉียบพลัน)', letter: 'A' },
  { text: 'Acute abdomen (ปวดท้องเฉียบพลัน)', letter: 'A' },
  { text: 'Acute mechanical bowel obstruction (ลำไส้อุดตันเฉียบพลัน)', letter: 'A' },
  { text: 'Abscess of soft tissue (ฝีหนองเนื้อเยื่ออ่อน)', letter: 'A' },
  { text: 'Arteriovenous fistula occlusion (เส้นฟอกไตอุดตัน)', letter: 'A' },

  // B
  { text: 'Benign prostatic hyperplasia with retention (ต่อมลูกหมากโตปัสสาวะคั่ง)', letter: 'B' },
  { text: 'Bartholin abscess (ฝีต่อมบาร์โทลิน)', letter: 'B' },
  { text: 'Breast mass / Fibroadenoma (ก้อนเนื้อเต้านม)', letter: 'B' },
  { text: 'Burn wound 2nd-3rd degree (แผลไฟไหม้น้ำร้อนลวก)', letter: 'B' },

  // C
  { text: 'Cataract senile (ต้อกระจกในผู้สูงอายุ)', letter: 'C' },
  { text: 'Cholelithiasis with chronic cholecystitis (นิ่วในถุงน้ำดีอักเสบเรื้อรัง)', letter: 'C' },
  { text: 'Carpal tunnel syndrome (พังผืดกดทับเส้นประสาทข้อมือ)', letter: 'C' },
  { text: 'Chronic osteomyelitis (กระดูกอักเสบติดเชื้อเรื้อรัง)', letter: 'C' },
  { text: 'Colon adenocarcinoma (มะเร็งลำไส้ใหญ่)', letter: 'C' },
  { text: 'Closed fracture distal radius (กระดูกปลายแขนหักแบบปิด)', letter: 'C' },
  { text: 'Closed fracture shaft of femur (กระดูกท่อนขาหักแบบปิด)', letter: 'C' },

  // D
  { text: 'Diabetic foot ulcer with necrotizing infection (แผลเบาหวานติดเชื้อเนื้อตาย)', letter: 'D' },
  { text: 'Degenerative osteoarthritis of knee (ข้อเข่าเสื่อม)', letter: 'D' },
  { text: 'Deep vein thrombosis (ลิ่มเลือดในหลอดเลือดดำส่วนลึก)', letter: 'D' },

  // E
  { text: 'Ectopic pregnancy ruptured (ตั้งครรภ์นอกมดลูกแตก)', letter: 'E' },
  { text: 'Epigastric hernia (ไส้เลื่อนใต้ลิ้นปี่)', letter: 'E' },
  { text: 'End-stage renal disease (ไตวายระยะสุดท้ายรอทำเส้นฟอกไต)', letter: 'E' },

  // F
  { text: 'Fracture neck of femur (กระดูกคอสะโพกหัก)', letter: 'F' },
  { text: 'Fracture shaft of tibia (กระดูกหน้าแข้งหัก)', letter: 'F' },
  { text: 'Fracture intertrochanteric femur (กระดูกสะโพกหักส่วนอินเตอร์โทรแชนเทอริก)', letter: 'F' },
  { text: 'Foreign body in soft tissue (สิ่งแปลกปลอมฝังในเนื้อเยื่อ)', letter: 'F' },

  // G
  { text: 'Ganglion cyst wrist (ถุงซีสต์ปลอกหุ้มเอ็นข้อมือ)', letter: 'G' },
  { text: 'Gallstone pancreatitis (ตับอ่อนอักเสบจากนิ่วถุงน้ำดี)', letter: 'G' },
  { text: 'Gangrene of foot (เนื้อเน่าตายที่เท้า)', letter: 'G' },
  { text: 'Gastric ulcer with perforation (แผลกระเพาะอาหารทะลุ)', letter: 'G' },

  // H
  { text: 'Hernia inguinal right / left (ไส้เลื่อนขาหนีบข้างขวา/ซ้าย)', letter: 'H' },
  { text: 'Hernia umbilical (ไส้เลื่อนสะดือ)', letter: 'H' },
  { text: 'Hemorrhoids grade III-IV (ริดสีดวงทวารหนักระยะ 3-4)', letter: 'H' },
  { text: 'Hydrocele testis (ถุงน้ำอัณฑะ)', letter: 'H' },

  // I
  { text: 'Impacted wisdom tooth (ฟันคุดกรามล่าง)', letter: 'I' },
  { text: 'Incarcerated inguinal hernia (ไส้เลื่อนขาหนีบติดคา)', letter: 'I' },
  { text: 'Infected open fracture (กระดูกหักเปิดติดเชื้อ)', letter: 'I' },

  // K
  { text: 'Knee osteoarthritis bilateral (ข้อเข่าเสื่อมสองข้าง)', letter: 'K' },
  { text: 'Keloid scar with contracture (แผลเป็นคีลอยด์ดึงรั้ง)', letter: 'K' },

  // L
  { text: 'Lipoma of back / neck / extremity (ก้อนไขมันใต้ผิวหนัง)', letter: 'L' },
  { text: 'Lysis of post-operative adhesions (พังผืดหลังผ่าตัด)', letter: 'L' },

  // M
  { text: 'Multiple trauma with bone fractures (ผู้ป่วยบาดเจ็บหลายระบบกระดูกหัก)', letter: 'M' },
  { text: 'Myoma uteri (เนื้องอกกล้ามเนื้อมดลูก)', letter: 'M' },

  // N
  { text: 'Necrotizing fasciitis (เนื้อเยื่อพังผืดอักเสบเน่าตายเฉียบพลัน)', letter: 'N' },

  // O
  { text: 'Open fracture Gustilo grade II-III (กระดูกหักเปิดระดับ 2-3)', letter: 'O' },
  { text: 'Ovarian cyst twisted / ruptured (ถุงน้ำรังไข่บิดขั้วหรือแตก)', letter: 'O' },

  // P
  { text: 'Postpartum hemorrhage (ตกเลือดหลังคลอด)', letter: 'P' },
  { text: 'Perianal fistula / abscess (ฝีและคัณฑสูตรทวารหนัก)', letter: 'P' },
  { text: 'Perforated peptic ulcer (แผลเพปติกทะลุเยื่อบุช่องท้องอักเสบ)', letter: 'P' },
  { text: 'Previous cesarean section in labor (เคยผ่าคลอดเจ็บครรภ์คลอด)', letter: 'P' },
  { text: 'Pterygium progressive (ต้อเนื้อลุกลามเข้าตาดำ)', letter: 'P' },

  // R
  { text: 'Retained surgical implant / Hardware failure (โลหะดามกระดูกหักหรือหลวม)', letter: 'R' },
  { text: 'Ruptured appendix with localized peritonitis (ไส้ติ่งแตกเฉพาะที่)', letter: 'R' },

  // S
  { text: 'Small bowel obstruction from adhesive band (ลำไส้เล็กอุดตันจากพังผืด)', letter: 'S' },
  { text: 'Sebaceous cyst infected (ถุงซีสต์ต่อมไขมันอักเสบติดเชื้อ)', letter: 'S' },

  // T
  { text: 'Trigger finger grade III-IV (นิ้วล็อคระยะ 3-4)', letter: 'T' },
  { text: 'Tubal pregnancy (ตั้งครรภ์ที่ท่อนำไข่)', letter: 'T' },
  { text: 'Thyroid goiter / adenoma (คอพอกต่อมไทรอยด์โต)', letter: 'T' },

  // U
  { text: 'Umbilical hernia incarcerated (ไส้เลื่อนสะดือติดคา)', letter: 'U' },
  { text: 'Ureteral calculus with hydronephrosis (นิ่วท่อไตไตบวมน้ำ)', letter: 'U' },

  // V
  { text: 'Ventral hernia incisional (ไส้เลื่อนแผลผ่าตัดหน้าท้อง)', letter: 'V' }
];

// Built-in Pathology Specimens A-Z
export const DEFAULT_PATHOLOGY_SPECIMENS: string[] = [
  'Appendix (ไส้ติ่ง)',
  'Gallbladder with stones (ถุงน้ำดีพร้อมนิ่ว)',
  'Hernial sac (ถุงไส้เลื่อน)',
  'Lipoma (ก้อนไขมัน)',
  'Sebaceous cyst wall (ผนังถุงซีสต์)',
  'Soft tissue biopsy (ชิ้นเนื้อเยื่ออ่อน)',
  'Skin lesion with margin (ชิ้นเนื้อผิวหนัง)',
  'Endometrial tissue (ชิ้นเนื้อเยื่อบุโพรงมดลูก)',
  'Cervical biopsy (ชิ้นเนื้อปากมดลูก)',
  'Uterus and bilateral tubes/ovaries (มดลูกและปีกมดลูก)',
  'Fallopian tube segment (ท่อนำไข่ทำหมัน)',
  'Bone & soft tissue debridement (เนื้อเยื่อและเศษกระดูก)',
  'Thyroid nodule (ชิ้นเนื้อต่อมไทรอยด์)',
  'Colon polyp / mass (ติ่งเนื้อหรือก้อนลำไส้ใหญ่)',
  'Hemorrhoidal tissue (หัวริดสีดวงทวาร)'
];

export type TemplateChangeEvent =
  | { type: 'operation_save'; item: OperationTemplateItem }
  | { type: 'operation_delete'; id: string; name?: string }
  | {
      type: 'generic_save';
      category: 'diagnosis' | 'surgeon' | 'nurse' | 'pathology' | 'benefit' | 'specialty';
      value: string;
    }
  | { type: 'cloud_merged' };

const templateListeners = new Set<(event: TemplateChangeEvent) => void>();

const emitTemplateChange = (event: TemplateChangeEvent) => {
  templateListeners.forEach(listener => {
    try {
      listener(event);
    } catch {
      // Ignore listener errors
    }
  });
};

/**
 * Storage Helper for Templates
 */
export const templateStorage = {
  subscribe: (listener: (event: TemplateChangeEvent) => void): (() => void) => {
    templateListeners.add(listener);
    return () => {
      templateListeners.delete(listener);
    };
  },

  // Get custom-only templates stored locally (for initial cloud migration)
  getCustomOnlyData: (): {
    operations: OperationTemplateItem[];
    generic: Record<'diagnosis' | 'surgeon' | 'nurse' | 'pathology' | 'benefit' | 'specialty', string[]>;
  } => {
    const defaultOpNames = new Set(DEFAULT_OPERATION_TEMPLATES.map(d => d.name.toLowerCase().trim()));
    let operations: OperationTemplateItem[] = [];
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.OPERATION_TEMPLATES);
      if (saved) {
        const parsed: OperationTemplateItem[] = JSON.parse(saved);
        operations = parsed.filter(
          item => item.isCustom || !defaultOpNames.has((item.name || '').toLowerCase().trim())
        );
      }
    } catch {
      operations = [];
    }

    const categories = ['diagnosis', 'surgeon', 'nurse', 'pathology', 'benefit', 'specialty'] as const;
    const generic = {
      diagnosis: [] as string[],
      surgeon: [] as string[],
      nurse: [] as string[],
      pathology: [] as string[],
      benefit: [] as string[],
      specialty: [] as string[],
    };
    categories.forEach(cat => {
      try {
        const raw = localStorage.getItem(`${STORAGE_KEYS.CUSTOM_TEMPLATES}_${cat}`);
        const parsed = raw ? JSON.parse(raw) : [];
        if (Array.isArray(parsed)) {
          generic[cat] = parsed.filter((v): v is string => typeof v === 'string' && v.trim().length > 0);
        }
      } catch {
        generic[cat] = [];
      }
    });

    return { operations, generic };
  },

  // Merge cloud-stored templates into localStorage without emitting redundant cloud writes
  mergeFromCloud: (
    cloudOperations: OperationTemplateItem[],
    cloudGeneric: Record<'diagnosis' | 'surgeon' | 'nurse' | 'pathology' | 'benefit' | 'specialty', string[]>
  ) => {
    try {
      if (cloudOperations.length > 0) {
        const existing = templateStorage.getOperationTemplates();
        const map = new Map<string, OperationTemplateItem>();
        existing.forEach(item => map.set(item.name.toLowerCase().trim(), item));
        cloudOperations.forEach(item => map.set(item.name.toLowerCase().trim(), { ...item, isCustom: true }));
        localStorage.setItem(STORAGE_KEYS.OPERATION_TEMPLATES, JSON.stringify(Array.from(map.values())));
      }
      const categories = ['diagnosis', 'surgeon', 'nurse', 'pathology', 'benefit', 'specialty'] as const;
      categories.forEach(cat => {
        const incoming = cloudGeneric[cat] || [];
        if (incoming.length > 0) {
          const key = `${STORAGE_KEYS.CUSTOM_TEMPLATES}_${cat}`;
          const saved = localStorage.getItem(key);
          const localList: string[] = saved ? JSON.parse(saved) : [];
          const merged = Array.from(new Set([...localList, ...incoming])).filter(Boolean);
          localStorage.setItem(key, JSON.stringify(merged));
        }
      });
    } catch (e) {
      console.error('Failed to merge cloud templates', e);
    }
    emitTemplateChange({ type: 'cloud_merged' });
  },

  // Get all operation templates (defaults + user locked)
  getOperationTemplates: (): OperationTemplateItem[] => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.OPERATION_TEMPLATES);
      if (saved) {
        const parsed: OperationTemplateItem[] = JSON.parse(saved);
        // Merge with defaults if not present
        const map = new Map<string, OperationTemplateItem>();
        DEFAULT_OPERATION_TEMPLATES.forEach(item => map.set(item.name.toLowerCase().trim(), item));
        parsed.forEach(item => map.set(item.name.toLowerCase().trim(), item));
        return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name, 'en'));
      }
    } catch (e) {
      console.error('Failed to load operation templates', e);
    }
    return [...DEFAULT_OPERATION_TEMPLATES].sort((a, b) => a.name.localeCompare(b.name, 'en'));
  },

  // Save/Lock an operation template
  saveOperationTemplate: (item: Partial<OperationTemplateItem> & { name: string }): OperationTemplateItem => {
    const list = templateStorage.getOperationTemplates();
    const cleanName = item.name.trim();
    const firstChar = cleanName.charAt(0).toUpperCase();
    const letter = /^[A-Z]$/i.test(firstChar) ? firstChar : 'A';

    const existingIdx = list.findIndex(x => x.name.toLowerCase().trim() === cleanName.toLowerCase());
    let savedItem: OperationTemplateItem;

    if (existingIdx >= 0) {
      savedItem = {
        ...list[existingIdx],
        ...item,
        name: cleanName,
        letter,
        isCustom: true,
        usedCount: (list[existingIdx].usedCount || 0) + 1
      };
      list[existingIdx] = savedItem;
    } else {
      savedItem = {
        id: `op-tmpl-custom-${Date.now()}`,
        nameEn: item.nameEn || cleanName,
        nameTh: item.nameTh || cleanName,
        code: item.code || '47.09',
        letter,
        specialty: item.specialty || 'ศัลยกรรมทั่วไป',
        size: item.size || 'Major',
        woundClass: item.woundClass || 'I Clean',
        isCustom: true,
        usedCount: 1,
        ...item,
        name: cleanName
      };
      list.push(savedItem);
    }

    try {
      localStorage.setItem(STORAGE_KEYS.OPERATION_TEMPLATES, JSON.stringify(list));
    } catch (e) {
      console.error('Failed to save operation template', e);
    }
    emitTemplateChange({ type: 'operation_save', item: savedItem });
    return savedItem;
  },

  // Get generic templates (Diagnoses, Personnel, Specimens, Specialties)
  getGenericTemplates: (category: 'diagnosis' | 'surgeon' | 'nurse' | 'pathology' | 'benefit' | 'specialty'): string[] => {
    try {
      const key = `${STORAGE_KEYS.CUSTOM_TEMPLATES}_${category}`;
      const saved = localStorage.getItem(key);
      const custom: string[] = saved ? JSON.parse(saved) : [];

      let defaults: string[] = [];
      if (category === 'diagnosis') {
        defaults = DEFAULT_DIAGNOSES_TEMPLATES.map(d => d.text);
      } else if (category === 'pathology') {
        defaults = DEFAULT_PATHOLOGY_SPECIMENS;
      } else if (category === 'specialty') {
        defaults = [
          'ศัลยกรรมทั่วไป',
          'ระบบกระดูกและข้อ',
          'ออร์โธปิดิกส์ (กระดูกและข้อ)',
          'สูติกรรม',
          'นรีเวชกรรม',
          'จักษุ',
          'จักษุวิทยา (ตา)',
          'โสต ศอ นาสิก (หู คอ จมูก)',
          'ศัลยกรรมทางเดินปัสสาวะ',
          'ทันตกรรมและศัลยศาสตร์ช่องปาก',
          'ศัลยกรรมตกแต่งและอุบัติเหตุ',
          'อื่น ๆ'
        ];
      }

      const merged = Array.from(new Set([...defaults, ...custom])).filter(Boolean);
      return merged.sort((a, b) => a.localeCompare(b, 'th'));
    } catch {
      return [];
    }
  },

  // Lock a generic template into category
  lockGenericTemplate: (category: 'diagnosis' | 'surgeon' | 'nurse' | 'pathology' | 'benefit' | 'specialty', value: string) => {
    if (!value || !value.trim()) return;
    try {
      const key = `${STORAGE_KEYS.CUSTOM_TEMPLATES}_${category}`;
      const saved = localStorage.getItem(key);
      const list: string[] = saved ? JSON.parse(saved) : [];
      const cleanVal = value.trim();
      if (!list.some(x => x.toLowerCase() === cleanVal.toLowerCase())) {
        list.push(cleanVal);
        localStorage.setItem(key, JSON.stringify(list));
        emitTemplateChange({ type: 'generic_save', category, value: cleanVal });
      }
    } catch (e) {
      console.error('Failed to lock template', e);
    }
  },

  // Delete a template
  deleteOperationTemplate: (id: string) => {
    const existingList = templateStorage.getOperationTemplates();
    const target = existingList.find(x => x.id === id);
    const list = existingList.filter(x => x.id !== id);
    try {
      localStorage.setItem(STORAGE_KEYS.OPERATION_TEMPLATES, JSON.stringify(list));
    } catch (e) {
      console.error(e);
    }
    emitTemplateChange({ type: 'operation_delete', id, name: target?.name });
  }
};
