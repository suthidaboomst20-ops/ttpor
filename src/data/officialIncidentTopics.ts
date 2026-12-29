import { IncidentCategory, RiskSeverity } from '../types/or-types';

export interface OfficialIncidentTopicItem {
  id: string;
  topic: string;
  shortName: string;
  category: IncidentCategory;
  categoryLabel: string;
  categoryColor: string;
  defaultSeverity: RiskSeverity;
  description: string;
  helperNote: string;
  detailPlaceholder: string;
  actionPlaceholder: string;
  requiresCase: boolean;
  highlightColor?: string;
  isSentinel?: boolean;
}

export const INCIDENT_CATEGORIES_CONFIG: Array<{
  id: IncidentCategory | 'all';
  label: string;
  shortLabel: string;
  color: string;
  badgeBg: string;
  badgeText: string;
  badgeBorder: string;
  description: string;
  iconName: string;
}> = [
  {
    id: 'all',
    label: 'ทั้งหมดทุกรายการ',
    shortLabel: 'ทั้งหมด',
    color: 'emerald',
    badgeBg: 'bg-[#eef8f1]',
    badgeText: 'text-[#1c602d]',
    badgeBorder: 'border-[#b5e0bd]',
    description: 'แสดงข้อมูลติดตามและอุบัติการณ์ทุกหมวด',
    iconName: 'ListFilter'
  },
  {
    id: 'clinical_safety',
    label: 'อุบัติการณ์และความปลอดภัยทางคลินิก',
    shortLabel: 'ความปลอดภัยคลินิก',
    color: 'rose',
    badgeBg: 'bg-rose-50',
    badgeText: 'text-rose-700',
    badgeBorder: 'border-rose-200',
    description: 'เหตุการณ์ไม่พึงประสงค์รุนแรง, เสียชีวิต, เสียเลือด, บาดเจ็บ, สิ่งตกค้าง',
    iconName: 'ShieldAlert'
  },
  {
    id: 'refer_reop',
    label: 'การส่งต่อและการผ่าตัดซ้ำ',
    shortLabel: 'ส่งต่อ & ผ่าตัดซ้ำ',
    color: 'amber',
    badgeBg: 'bg-amber-50',
    badgeText: 'text-amber-700',
    badgeBorder: 'border-amber-200',
    description: 'Refer ขณะผ่าตัด, Re-operation, เลื่อนผ่าตัดจาก OR ไม่พร้อม',
    iconName: 'ArrowRightCircle'
  },
  {
    id: 'complications_ssi',
    label: 'ภาวะแทรกซ้อนและการติดเชื้อ',
    shortLabel: 'ภาวะแทรกซ้อน & SSI',
    color: 'purple',
    badgeBg: 'bg-purple-50',
    badgeText: 'text-purple-700',
    badgeBorder: 'border-purple-200',
    description: 'การติดเชื้อแผลผ่าตัด (SSI Surveillance) และภาวะแทรกซ้อนหลังผ่าตัด',
    iconName: 'Activity'
  },
  {
    id: 'pathology',
    label: 'การส่งตรวจทางพยาธิวิทยา',
    shortLabel: 'ชิ้นเนื้อพยาธิวิทยา',
    color: 'blue',
    badgeBg: 'bg-sky-50',
    badgeText: 'text-sky-700',
    badgeBorder: 'border-sky-200',
    description: 'การส่งชิ้นเนื้อตรวจ, ติดตามผลการแปลผลจากแล็บพยาธิวิทยา',
    iconName: 'FileSearch'
  },
  {
    id: 'staff_quality',
    label: 'ความปลอดภัยบุคลากรและคุณภาพบริการ',
    shortLabel: 'บุคลากร & คุณภาพ',
    color: 'teal',
    badgeBg: 'bg-teal-50',
    badgeText: 'text-teal-700',
    badgeBorder: 'border-teal-200',
    description: 'เข็มทิ่มตำ/สัมผัสสารคัดหลั่ง, ข้อร้องเรียนพฤติกรรม, ความพึงพอใจ',
    iconName: 'HeartHandshake'
  }
];

export const OFFICIAL_INCIDENT_TOPICS: OfficialIncidentTopicItem[] = [
  // =========================================================================
  // หมวด 1: อุบัติการณ์และความปลอดภัยทางคลินิก (Clinical Safety & Sentinel Events)
  // =========================================================================
  {
    id: 'topic-death-intraop',
    topic: 'อุบัติการณ์ตายระหว่างผ่าตัด',
    shortName: 'ตายระหว่างผ่าตัด',
    category: 'clinical_safety',
    categoryLabel: 'อุบัติการณ์และความปลอดภัยทางคลินิก',
    categoryColor: 'rose',
    defaultSeverity: 'I',
    description: 'ผู้ป่วยเสียชีวิตขณะอยู่ในห้องผ่าตัดก่อนเสร็จสิ้นหัตถการผ่าตัด',
    helperNote: 'ต้องบันทึกเวลาที่หัวใจหยุดเต้น, การทำ CPR, การกู้ชีพ และรายงานแพทย์หัวหน้าทีมผ่าตัด/วิสัญญีทันที',
    detailPlaceholder: 'ระบุเวลาที่เกิดเหตุ สัญญาณชีพ การเริ่ม CPR การให้ยากู้ชีพ และสาเหตุการเสียชีวิตเบื้องต้น...',
    actionPlaceholder: 'รายงานแพทย์หัวหน้าทีม แจ้งผู้อำนวยการ บันทึกรายงานอุบัติการณ์รุนแรง (Sentinel Event) ทันที',
    requiresCase: true,
    isSentinel: true,
    highlightColor: 'text-red-700 bg-red-50 border-red-200'
  },
  {
    id: 'topic-death-24h',
    topic: 'อุบัติการณ์ตายใน ๒๔ ชั่วโมงหลังผ่าตัด',
    shortName: 'ตายใน ๒๔ ชม. หลังผ่าตัด',
    category: 'clinical_safety',
    categoryLabel: 'อุบัติการณ์และความปลอดภัยทางคลินิก',
    categoryColor: 'rose',
    defaultSeverity: 'I',
    description: 'ผู้ป่วยเสียชีวิตภายใน 24 ชั่วโมง หลังสิ้นสุดกระบวนการผ่าตัด (Post-op Mortality < 24h)',
    helperNote: 'ตรวจสอบสาเหตุการเสียชีวิตที่หอผู้ป่วยหรือ PACU และทบทวนกระบวนการผ่าตัด/การดมยา',
    detailPlaceholder: 'ระบุเวลาสิ้นสุดการผ่าตัด เวลาที่เสียชีวิต หอผู้ป่วยที่เกิดเหตุ และข้อวินิจฉัยสาเหตุการตาย...',
    actionPlaceholder: 'ประชุมทบทวนเวชระเบียน (Morbidity & Mortality Conference) รายงานคณะกรรมการความเสี่ยง รพ.',
    requiresCase: true,
    isSentinel: true,
    highlightColor: 'text-red-700 bg-red-50 border-red-200'
  },
  {
    id: 'topic-wrong-site',
    topic: 'อุบัติการณ์ผ่าตัดผิดคน/ข้าง/ตำแหน่ง',
    shortName: 'ผ่าตัดผิดคน/ข้าง/ตำแหน่ง',
    category: 'clinical_safety',
    categoryLabel: 'อุบัติการณ์และความปลอดภัยทางคลินิก',
    categoryColor: 'rose',
    defaultSeverity: 'G',
    description: 'ผ่าตัดผิดผู้ป่วย, ผิดข้าง (ซ้าย/ขวา), ผิดตำแหน่งอวัยวะ หรือผิดหัตถการ',
    helperNote: 'ทบทวนกระบวนการ Surgical Safety Checklist (Sign in, Time out, Sign out)',
    detailPlaceholder: 'ระบุตำแหน่งที่กำหนดตามแผนการผ่าตัด และตำแหน่งที่เกิดการลงมีด/ทำหัตถการจริง พร้อมสาเหตุ...',
    actionPlaceholder: 'ยุติการผ่าตัดหรือแก้ไขให้ถูกต้องทันที แจ้งแพทย์ผู้ผ่าตัดและครอบครัวผู้ป่วย ทบทวน Time out',
    requiresCase: true,
    isSentinel: true,
    highlightColor: 'text-rose-700 bg-rose-50 border-rose-200'
  },
  {
    id: 'topic-cautery-burn',
    topic: 'อุบัติการณ์บาดเจ็บจากการใช้จี้ไฟฟ้า',
    shortName: 'บาดเจ็บจากจี้ไฟฟ้า',
    category: 'clinical_safety',
    categoryLabel: 'อุบัติการณ์และความปลอดภัยทางคลินิก',
    categoryColor: 'rose',
    defaultSeverity: 'D',
    description: 'การเกิดแผลไหม้ ประกายไฟ หรือการบาดเจ็บต่อเนื้อเยื่อจากการใช้เครื่องจี้ไฟฟ้า (Electrosurgical unit)',
    helperNote: 'ตรวจสอบตำแหน่งแผ่นเพลท (Grounding plate), การตั้งค่ากำลังไฟ และสภาพสายเครื่องจี้',
    detailPlaceholder: 'ระบุตำแหน่งแผลไหม้ ระดับความลึก (Degree) สาเหตุ เช่น แผ่นเพลทหลุด หรือกระแสไฟรั่ว...',
    actionPlaceholder: 'ทำแผล ปฐมพยาบาล แจ้งแพทย์ตรวจประเมิน ส่งเครื่องจี้ตรวจสอบสภาพความปลอดภัยทางวิศวกรรมการแพทย์',
    requiresCase: true,
    highlightColor: 'text-orange-700 bg-orange-50 border-orange-200'
  },
  {
    id: 'topic-organ-injury',
    topic: 'อุบัติการณ์บาดเจ็บระหว่างผ่าตัดต่ออวัยวะอื่นๆ',
    shortName: 'บาดเจ็บต่ออวัยวะอื่น',
    category: 'clinical_safety',
    categoryLabel: 'อุบัติการณ์และความปลอดภัยทางคลินิก',
    categoryColor: 'rose',
    defaultSeverity: 'E',
    description: 'การเกิดการฉีกขาด ทะลุ หรือบาดเจ็บต่ออวัยวะข้างเคียงระหว่างผ่าตัด (เช่น ลำไส้, กระเพาะปัสสาวะ, หลอดเลือดใหญ่)',
    helperNote: 'บันทึกอวัยวะที่บาดเจ็บและวิธีที่ศัลยแพทย์ทำการซ่อมแซมแก้ไขขณะผ่าตัด',
    detailPlaceholder: 'ระบุอวัยวะที่ได้รับบาดเจ็บ (เช่น Bowel perforation, Bladder injury, Vascular injury) และขั้นตอนที่เกิดเหตุ...',
    actionPlaceholder: 'ศัลยแพทย์ทำ Primary repair หรือเรียกศัลยแพทย์ผู้เชี่ยวชาญร่วมดูแล บันทึกใน Operation note',
    requiresCase: true,
    highlightColor: 'text-rose-700 bg-rose-50 border-rose-200'
  },
  {
    id: 'topic-positioning-injury',
    topic: 'อุบัติการณ์ผู้ป่วยบาดเจ็บจากการจัดท่า',
    shortName: 'บาดเจ็บจากการจัดท่า',
    category: 'clinical_safety',
    categoryLabel: 'อุบัติการณ์และความปลอดภัยทางคลินิก',
    categoryColor: 'rose',
    defaultSeverity: 'C',
    description: 'การกดทับของเส้นประสาท แผลกดทับ ข้อเคลื่อน หรือผิวหนังถลอกจากการจัดท่าผ่าตัด (Positioning injury)',
    helperNote: 'ระบุท่าผ่าตัด (เช่น Lithotomy, Prone, Lateral) และตำแหน่งที่มีการกดทับ',
    detailPlaceholder: 'ระบุท่าที่ใช้ในการผ่าตัด ตำแหน่งการบาดเจ็บ เช่น ข้อมือ ข้อเท้า หรือเส้นประสาท Peroneal nerve...',
    actionPlaceholder: 'ปรับท่าผ่าตัด ใส่แผ่นเจลรองรับแรงกด ตรวจการไหลเวียนเลือดและกำลังกล้ามเนื้อหลังผ่าตัด',
    requiresCase: true,
    highlightColor: 'text-amber-700 bg-amber-50 border-amber-200'
  },
  {
    id: 'topic-retained-item',
    topic: 'อุบัติการณ์มีสิ่งของตกค้างในร่างกาย',
    shortName: 'มีสิ่งของตกค้างในร่างกาย',
    category: 'clinical_safety',
    categoryLabel: 'อุบัติการณ์และความปลอดภัยทางคลินิก',
    categoryColor: 'rose',
    defaultSeverity: 'G',
    description: 'ผ้าก๊อซ เข็ม อุปกรณ์ หรือชิ้นส่วนเครื่องมือผ่าตัดตกค้างในร่างกายผู้ป่วย (Retained foreign body)',
    helperNote: 'ต้องนับเครื่องมือและผ้าก๊อซครบถ้วนตามมาตรฐาน Surgical Count (ก่อนเริ่ม, ก่อนปิดชั้น, หลังเย็บผิวหนัง)',
    detailPlaceholder: 'ระบุชนิดของสิ่งของ (เช่น Sponge, Needle, Instrument) การนับผิดพลาด และการตรวจยืนยันด้วย X-ray...',
    actionPlaceholder: 'เอกซเรย์ยืนยันตำแหน่งทันที เปิดแผลนำสิ่งตกค้างออก ทบทวนขั้นตอนการนับ Count ของทีมพยาบาล Scrub/Circulate',
    requiresCase: true,
    isSentinel: true,
    highlightColor: 'text-rose-700 bg-rose-50 border-rose-200'
  },
  {
    id: 'topic-massive-bleeding',
    topic: 'เสียเลือดมากขณะผ่าตัด***(ต้องให้เลือดขณะIntra-op)**ยกเว้นC/S',
    shortName: 'เสียเลือดมากขณะผ่าตัด (ให้เลือด Intra-op)',
    category: 'clinical_safety',
    categoryLabel: 'อุบัติการณ์และความปลอดภัยทางคลินิก',
    categoryColor: 'rose',
    defaultSeverity: 'E',
    description: 'ผู้ป่วยสูญเสียเลือดปริมาณมากระหว่างผ่าตัดจนต้องให้เลือดหรือส่วนประกอบของเลือดขณะ Intra-op (ยกเว้น C/S)',
    helperNote: 'ระบุปริมาณเลือดที่เสียโดยประมาณ (Estimated Blood Loss - EBL) และจำนวนยูนิต PRC/FFP/Platelets ที่ให้',
    detailPlaceholder: 'ระบุปริมาณเลือดที่สูญเสีย (EBL ในหน่วย ml), จำนวนยูนิต PRC/FFP ที่ให้ขณะผ่าตัด, สาเหตุการตกเลือด...',
    actionPlaceholder: 'ประสานธนาคารเลือดเพื่อขอเลือดเร่งด่วน ควบคุมจุดเลือดออก ให้สารน้ำและยากระตุ้นความดันตามคำสั่งแพทย์',
    requiresCase: true,
    highlightColor: 'text-red-700 bg-red-50 border-red-200'
  },

  // =========================================================================
  // หมวด 2: การส่งต่อและการผ่าตัดซ้ำ (Referral & Re-operation)
  // =========================================================================
  {
    id: 'topic-refer-intraop',
    topic: 'Refer ขณะผ่าตัด / ทันทีหลังผ่าตัด',
    shortName: 'Refer ขณะ/ทันทีหลังผ่าตัด',
    category: 'refer_reop',
    categoryLabel: 'การส่งต่อและการผ่าตัดซ้ำ',
    categoryColor: 'amber',
    defaultSeverity: 'E',
    description: 'ผู้ป่วยมีภาวะวิกฤติต้องส่งต่อโรงพยาบาลระดับสูงขึ้นขณะผ่าตัดหรือทันทีหลังผ่าตัด (เช่น off tube ไม่ได้, ตับบาดเจ็บรุนแรง)',
    helperNote: 'ระบุโรงพยาบาลปลายทาง (เช่น รพ.พหลพลพยุหเสนา) และเหตุผลทางการแพทย์ที่ต้องส่งต่อเร่งด่วน',
    detailPlaceholder: 'ระบุสาเหตุการ Refer (เช่น off tube ไม่ได้, Liver injury, Gangrene pancreas, Bleeding uncontrollable) และ รพ. ปลายทาง...',
    actionPlaceholder: 'ประสานงานศูนย์ส่งต่อ Refer Center แพทย์/พยาบาล OR ดูแลประคับประคองสัญญาณชีพระหว่างเดินทาง',
    requiresCase: true,
    highlightColor: 'text-amber-800 bg-amber-50 border-amber-200'
  },
  {
    id: 'topic-reop-within-24h',
    topic: 'ผ่าตัดซ้ำโดยไม่ได้วางแผน ภายใน ๒๔ ชั่วโมง',
    shortName: 'ผ่าตัดซ้ำ ภายใน ๒๔ ชม.',
    category: 'refer_reop',
    categoryLabel: 'การส่งต่อและการผ่าตัดซ้ำ',
    categoryColor: 'amber',
    defaultSeverity: 'E',
    description: 'ผู้ป่วยต้องกลับเข้ารับการผ่าตัดซ้ำโดยมิได้วางแผนล่วงหน้าภายใน 24 ชั่วโมง หลังการผ่าตัดครั้งแรก',
    helperNote: 'ระบุข้อบ่งชี้ในการผ่าตัดซ้ำ เช่น เลือดออกในช่องท้อง (Post-op bleeding), แผลผ่าตัดแยก',
    detailPlaceholder: 'ระบุสาเหตุการผ่าตัดซ้ำ (เช่น Active bleeding, Wound dehiscence, Hematoma) และการผ่าตัดครั้งแรก...',
    actionPlaceholder: 'เตรียมห้องผ่าตัดด่วน จองเลือดและส่วนประกอบเลือด รายงานศัลยแพทย์ผู้ผ่าตัดเดิมหรือแพทย์เวรเฉพาะทาง',
    requiresCase: true,
    highlightColor: 'text-amber-800 bg-amber-50 border-amber-200'
  },
  {
    id: 'topic-reop-over-24h',
    topic: 'ผ่าตัดซ้ำโดยไม่ได้วางแผน มากกว่า ๒๔ ชั่วโมง',
    shortName: 'ผ่าตัดซ้ำ > ๒๔ ชม.',
    category: 'refer_reop',
    categoryLabel: 'การส่งต่อและการผ่าตัดซ้ำ',
    categoryColor: 'amber',
    defaultSeverity: 'D',
    description: 'ผู้ป่วยต้องกลับเข้ารับการผ่าตัดซ้ำโดยมิได้วางแผนล่วงหน้า หลังการผ่าตัดครั้งแรกเกิน 24 ชั่วโมง',
    helperNote: 'ระบุระยะเวลาที่ผ่านไปหลังผ่าตัดแรก และข้อบ่งชี้ เช่น การติดเชื้อรุนแรง, ท่อน้ำดีรั่วซึม, ลำไส้อุดตัน',
    detailPlaceholder: 'ระบุจำนวนวันหลังผ่าตัดเดิม อาการที่ตรวจพบ และข้อบ่งชี้ในการผ่าตัดซ้ำ...',
    actionPlaceholder: 'ประเมินความพร้อมก่อนผ่าตัด เอกซเรย์/CT scan ทบทวนแผนการรักษาเดิมกับทีมแพทย์',
    requiresCase: true,
    highlightColor: 'text-amber-800 bg-amber-50 border-amber-200'
  },
  {
    id: 'topic-or-delay-cancel',
    topic: 'อุบัติการณ์เลื่อนผ่าตัดจากความไม่พร้อมของ OR',
    shortName: 'เลื่อนผ่าตัดจากความไม่พร้อมของ OR',
    category: 'refer_reop',
    categoryLabel: 'การส่งต่อและการผ่าตัดซ้ำ',
    categoryColor: 'amber',
    defaultSeverity: 'C',
    description: 'การยกเลิกหรือเลื่อนเคสผ่าตัดเนื่องจากอุปกรณ์ เครื่องมือ ห้องผ่าตัด หรือระบบสาธารณูปโภคของ OR ขัดข้อง/ไม่พร้อม',
    helperNote: 'ระบุปัจจัยความไม่พร้อม เช่น เครื่อง Autoclave เสีย, ไฟฟ้าดับ, อุปกรณ์เฉพาะทางขาดแคลน',
    detailPlaceholder: 'ระบุสาเหตุความไม่พร้อม (เช่น เครื่องส่องกล้องเสีย, อุปกรณ์ Sterile ไม่ทัน, บุคลากรฉุกเฉิน) และระยะเวลาที่เลื่อน...',
    actionPlaceholder: 'แจ้งผู้ป่วยและญาติ นัดหมายวันผ่าตัดใหม่ ประสานงานหน่วยจ่ายกลาง/ช่างซ่อมบำรุงแก้ไขอุปกรณ์',
    requiresCase: true,
    highlightColor: 'text-amber-800 bg-amber-50 border-amber-200'
  },

  // =========================================================================
  // หมวด 3: ภาวะแทรกซ้อนและการติดเชื้อ (Complications & SSI Surveillance)
  // =========================================================================
  {
    id: 'topic-ssi-surveillance',
    topic: 'การติดเชื้อแผลผ่าตัด (Surgical Site Infection - SSI)',
    shortName: 'การติดเชื้อแผลผ่าตัด (SSI)',
    category: 'complications_ssi',
    categoryLabel: 'ภาวะแทรกซ้อนและการติดเชื้อ',
    categoryColor: 'purple',
    defaultSeverity: 'C',
    description: 'การเฝ้าระวังและการติดเชื้อแผลผ่าตัดภายใน 30 วัน (หรือ 90 วันหากมีการใส่อุปกรณ์เทียม)',
    helperNote: 'ระบุระดับการติดเชื้อ: Superficial Incisional / Deep Incisional / Organ/Space และผลเพาะเชื้อ',
    detailPlaceholder: 'ระบุระดับการติดเชื้อ (Superficial, Deep, Organ/Space), ลักษณะแผล, discharge และเชื้อที่เพาะได้ (ถ้ามี)...',
    actionPlaceholder: 'เปิดระบายหนอง ทำแผลส่งหนองเพาะเชื้อ ปรับยาปฏิชีวนะตามผลความไวของเชื้อ รายงานคณะกรรมการ IC',
    requiresCase: true,
    highlightColor: 'text-purple-700 bg-purple-50 border-purple-200'
  },
  {
    id: 'topic-complication-postop',
    topic: 'อุบัติการณ์เกิดภาวะแทรกซ้อนอื่นๆหลังผ่าตัด',
    shortName: 'เกิดภาวะแทรกซ้อนอื่นๆ หลังผ่าตัด',
    category: 'complications_ssi',
    categoryLabel: 'ภาวะแทรกซ้อนและการติดเชื้อ',
    categoryColor: 'purple',
    defaultSeverity: 'D',
    description: 'ภาวะแทรกซ้อนรุนแรงที่เกิดขึ้นระหว่างสังเกตอาการหลังผ่าตัด (เช่น Anaphylaxis, DVT/PE, Sepsis, Atelectasis)',
    helperNote: 'ระบุอาการผิดปกติ วันที่เริ่มมีอาการ และการรักษาที่ให้ทันที',
    detailPlaceholder: 'ระบุอาการและภาวะแทรกซ้อนที่ตรวจพบหลังผ่าตัด สัญญาณชีพ และการวินิจฉัยของแพทย์...',
    actionPlaceholder: 'ให้การรักษาตามแนวทางเวชปฏิบัติ เฝ้าระวังสัญญาณชีพอย่างใกล้ชิด ย้ายผู้ป่วยไปสังเกตอาการใน ICU/PACU',
    requiresCase: true,
    highlightColor: 'text-purple-700 bg-purple-50 border-purple-200'
  },
  {
    id: 'topic-general-complication',
    topic: 'การเกิดภาวะแทรกซ้อนอื่นๆหลังผ่าตัด',
    shortName: 'ภาวะแทรกซ้อนทั่วไปหลังผ่าตัด',
    category: 'complications_ssi',
    categoryLabel: 'ภาวะแทรกซ้อนและการติดเชื้อ',
    categoryColor: 'purple',
    defaultSeverity: 'C',
    description: 'ภาวะแทรกซ้อนทั่วไปหลังผ่าตัด เช่น คลื่นไส้อาเจียนรุนแรง, ปัสสาวะไม่ออก (Urinary retention), ไข้ต่ำๆ',
    helperNote: 'ติดตามอาการและบันทึกการดูแลรักษาจนกว่าอาการจะทุเลาเป็นปกติ',
    detailPlaceholder: 'ระบุอาการ เช่น ปัสสาวะไม่ออก, คลื่นไส้อาเจียน, แน่นท้อง, ปวดแผลมากเกินปกติ...',
    actionPlaceholder: 'ให้ยาแก้อาเจียน สวนปัสสาวะ ให้ยาระงับปวดตามลำดับขั้น ติดตามประเมินซ้ำใน 2 ชั่วโมง',
    requiresCase: true,
    highlightColor: 'text-purple-700 bg-purple-50 border-purple-200'
  },

  // =========================================================================
  // หมวด 4: การส่งตรวจทางพยาธิวิทยา (Pathology Surveillance)
  // =========================================================================
  {
    id: 'topic-pathology-specimen',
    topic: 'การส่งชิ้นเนื้อตรวจทางพยาธิวิทยา',
    shortName: 'ส่งชิ้นเนื้อตรวจพยาธิวิทยา',
    category: 'pathology',
    categoryLabel: 'การส่งตรวจทางพยาธิวิทยา',
    categoryColor: 'blue',
    defaultSeverity: 'B',
    description: 'การจัดการ ส่งตรวจ และติดตามชิ้นเนื้อศัลยกรรม (Specimen) ให้ถูกต้อง ปลอดภัย และไม่สูญหาย',
    helperNote: 'ตรวจสอบฉลากชื่อผู้ป่วย, HN, อวัยวะชิ้นเนื้อ, น้ำยา Formalin และบันทึกในสมุดส่งตรวจชิ้นเนื้อ',
    detailPlaceholder: 'ระบุชนิดของชิ้นเนื้อ (เช่น ไส้ติ่ง, ถุงน้ำดี, ก้อนเนื้อเต้านม, ชิ้นเนื้อกระดูก), รหัสชิ้นเนื้อ และวันที่ส่ง...',
    actionPlaceholder: 'ตรวจสอบความถูกต้องของฉลากชิ้นเนื้อ บันทึกการส่งในระบบ LIS นำส่งห้องปฏิบัติการพยาธิวิทยา',
    requiresCase: true,
    highlightColor: 'text-sky-700 bg-sky-50 border-sky-200'
  },
  {
    id: 'topic-pathology-delayed',
    topic: 'การไม่ได้รับการแปลผลจากการส่งตรวจ',
    shortName: 'ไม่ได้รับผลการตรวจชิ้นเนื้อ',
    category: 'pathology',
    categoryLabel: 'การส่งตรวจทางพยาธิวิทยา',
    categoryColor: 'blue',
    defaultSeverity: 'C',
    description: 'ชิ้นเนื้อที่ส่งตรวจพยาธิวิทยาแล้ว แต่ยังไม่ได้รับผลการตรวจตามระยะเวลามาตรฐาน (เกินกำหนดเวลาติดตามผล)',
    helperNote: 'ประสานงานห้องปฏิบัติการพยาธิวิทยา รพ.แม่ข่าย (รพ.พหลพลพยุหเสนา) เพื่อติดตามผลเร่งด่วน',
    detailPlaceholder: 'ระบุจำนวนวันที่ส่งตรวจแล้วยังไม่ได้รับผลการแปลผล ชนิดชิ้นเนื้อ และผลกระทบต่อแผนการรักษา...',
    actionPlaceholder: 'โทรประสานงานห้องแล็บพยาธิวิทยาภายนอก ติดตามผลทางระบบออนไลน์ รายงานแพทย์เจ้าของไข้',
    requiresCase: true,
    highlightColor: 'text-sky-700 bg-sky-50 border-sky-200'
  },

  // =========================================================================
  // หมวด 5: ความปลอดภัยบุคลากรและคุณภาพบริการ (Staff Safety & Service Quality)
  // =========================================================================
  {
    id: 'topic-needlestick-fluid',
    topic: 'เจ้าหน้าที่สัมผัสสารคัดหลั่ง/ถูกเข็มทิ่มตำ',
    shortName: 'เจ้าหน้าที่ถูกเข็มตำ/สัมผัสสารคัดหลั่ง',
    category: 'staff_quality',
    categoryLabel: 'ความปลอดภัยบุคลากรและคุณภาพบริการ',
    categoryColor: 'teal',
    defaultSeverity: 'D',
    description: 'อุบัติเหตุเข็มเย็บ ใบมีด หรือของมีคมผ่าตัดทิ่มตำ หรือสารคัดหลั่งกระเด็นสัมผัสเยื่อบุ/ผิวหนังบุคลากร OR',
    helperNote: 'ต้องปฐมพยาบาลทันที (บีบเลือดล้างน้ำไหล), ตรวจเลือดผู้ป่วยต้นกำเนิดและบุคลากร, รับยาต้านไวรัส PEP ภายใน 2 ชม.',
    detailPlaceholder: 'ระบุตำแหน่งที่ถูกเข็ม/ของมีคมบาด, ชนิดของอุปกรณ์, แหล่งที่มาของเลือด/สารคัดหลั่ง, ประวัติการติดเชื้อของผู้ป่วย...',
    actionPlaceholder: 'ล้างแผลด้วยน้ำและสบู่ เจาะเลือดตรวจ Anti-HIV/HBsAg/Anti-HCV ทั้งผู้ป่วยและเจ้าหน้าที่ รับยา PEP ทันที',
    requiresCase: false,
    highlightColor: 'text-teal-700 bg-teal-50 border-teal-200'
  },
  {
    id: 'topic-service-complaint',
    topic: 'ข้อร้องเรียนเกี่ยวกับพฤติกรรมบริการ',
    shortName: 'ข้อร้องเรียนพฤติกรรมบริการ',
    category: 'staff_quality',
    categoryLabel: 'ความปลอดภัยบุคลากรและคุณภาพบริการ',
    categoryColor: 'teal',
    defaultSeverity: 'C',
    description: 'การได้รับข้อร้องเรียนจากผู้ป่วย ญาติ หรือหน่วยงานอื่น ด้านการสื่อสาร พฤติกรรมบริการ หรือความไม่พึงพอใจ',
    helperNote: 'บันทึกช่องทางที่ได้รับข้อร้องเรียน ประเด็นสำคัญ และผู้ที่เกี่ยวข้องเพื่อการไกล่เกลี่ยและปรับปรุง',
    detailPlaceholder: 'ระบุสาระสำคัญของข้อร้องเรียน ช่องทางที่ได้รับ (เช่น กล่องรับความคิดเห็น, วาจา) และผู้เกี่ยวข้อง...',
    actionPlaceholder: 'รับฟังและชี้แจงด้วยความสุภาพ ตรวจสอบข้อเท็จจริง นำเข้าที่ประชุมทบทวนพฤติกรรมบริการของหน่วยงาน',
    requiresCase: false,
    highlightColor: 'text-teal-700 bg-teal-50 border-teal-200'
  },
  {
    id: 'topic-patient-satisfaction',
    topic: 'อัตราความพึงพอใจของผู้ป่วยและญาติ',
    shortName: 'ความพึงพอใจผู้ป่วยและญาติ',
    category: 'staff_quality',
    categoryLabel: 'ความปลอดภัยบุคลากรและคุณภาพบริการ',
    categoryColor: 'teal',
    defaultSeverity: 'A',
    description: 'การเก็บข้อมูลและประเมินผลความพึงพอใจของผู้รับบริการห้องผ่าตัดเพื่อการพัฒนาคุณภาพอย่างต่อเนื่อง',
    helperNote: 'บันทึกผลการสำรวจความพึงพอใจ คะแนนร้อยละ และข้อเสนอแนะเชิงบวกหรือแนวทางพัฒนา',
    detailPlaceholder: 'ระบุคะแนนความพึงพอใจ (เช่น 98.5%), จำนวนผู้ตอบแบบสอบถาม และข้อเสนอแนะสำคัญของผู้ป่วย/ญาติ...',
    actionPlaceholder: 'รวบรวมสรุปผลประจำเดือน แจ้งผลเชิงบวกแก่เจ้าหน้าที่เพื่อเสริมกำลังใจ และนำข้อเสนอแนะไปปรับปรุงบริการ',
    requiresCase: false,
    highlightColor: 'text-emerald-700 bg-emerald-50 border-emerald-200'
  }
];

// Helper to look up topic configuration
export function getTopicConfig(topicName?: string): OfficialIncidentTopicItem | undefined {
  if (!topicName) return undefined;
  return OFFICIAL_INCIDENT_TOPICS.find(
    t => t.topic === topicName || t.shortName === topicName || t.id === topicName
  );
}
