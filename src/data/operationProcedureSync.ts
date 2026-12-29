import { ProcedureCategory, ProcedureSubItem, SurgeryCase } from '../types/or-types';
import { OperationItemDetail } from './officialOperationsData2569';
import { getFiscalMonthIdx } from './officialReportData2569';

/**
 * ตารางจับคู่รหัส Operation ในหน้ารายการผ่าตัด กับรหัสรายการย่อย (subItem.id) ในหมวดหัตถการ
 * ใช้ร่วมกันระหว่างหน้า "รายการผ่าตัด" และหน้า "หัตถการ" เพื่อให้ตัวเลขซิงค์ตรงกันทุกจุด 100%
 */
export const OPERATION_TO_PROCEDURE_SUBITEM_IDS: Record<string, string[]> = {
  // 1. ศัลยกรรมทั่วไป
  'op-gs-app-open': ['sub-app-open'],
  'op-gs-app-explor': ['sub-app-explor'],
  'op-gs-app-lap': ['sub-app-lap'],
  'op-gs-explor-main': ['sub-explor-gen'],
  'op-gs-explor-suture': ['sub-explor-omentum'],
  'op-gs-explor-lysis': ['sub-explor-lysis'],
  'op-gs-explor-lar': ['sub-explor-lar'],
  'op-gs-explor-sbr': ['sub-explor-sb-resect'],
  'op-gs-explor-lbr': ['sub-explor-lb-resect'],
  'op-gs-explor-hemi': ['sub-explor-hemi'],
  'op-gs-explor-subtotal-colectomy': ['sub-explor-subtotal-colo'],
  'op-gs-explor-ss-anast': ['sub-explor-ss-anast'],
  'op-gs-explor-sl-anast': ['sub-explor-sl-anast'],
  'op-gs-explor-sigmoid': ['sub-explor-sigm'],
  'op-gs-explor-total-gastrect': ['sub-explor-total-gastr'],
  'op-gs-explor-sub-gastrect': ['sub-explor-sub-gastr'],
  'op-gs-explor-omentectomy': ['sub-explor-omentect'],
  'op-gs-explor-toilet': ['sub-explor-abdo-drain'],
  'op-gs-explor-gastrojej': ['sub-explor-gastrojej'],
  'op-gs-explor-mesentary': ['sub-explor-repair-mesent'],
  'op-gs-explor-abdo-wall': ['sub-explor-suture-abdo-wall'],
  'op-gs-explor-njtube': ['sub-explor-nj-tube'],
  'op-gs-explor-sb-decomp': ['sub-explor-sb-decomp'],
  'op-gs-explor-suture-kidney': ['sub-explor-suture-kidney'],
  'op-gs-explor-cheng-jejunos': ['sub-explor-cheng-jejunos'],
  'op-gs-hernia-open': ['sub-hernia-open'],
  'op-gs-hernia-ipom': ['sub-hernia-ipom'],
  'op-gs-hernia-tapp': ['sub-hernia-tapp'],
  'op-gs-chole-open': ['sub-chole-open'],
  'op-gs-chole-lap-ioc': ['sub-chole-lc'],
  'op-gs-colo-loop': ['sub-colo-loop'],
  'op-gs-colo-perm': ['sub-colo-perm'],
  'op-gs-drop-colostomy': ['sub-colo-drop'],
  'op-gs-mrm': ['sub-breast-mrm'],
  'op-gs-mastectomy': ['sub-breast-mast'],
  'op-gs-tk-in': ['sub-vasc-tk-in'],
  'op-gs-dlc-in': ['sub-vasc-dlc-in'],
  'op-gs-perm-cath': ['sub-vasc-perm-in'],
  'op-gs-off-tk': ['sub-vasc-tk-off'],
  'op-gs-off-dlc-perm': ['sub-vasc-dlc-perm-off'],
  'op-gs-hemorrhoid': ['sub-ano-hemorr'],
  'op-gs-anal-fistulotomy': ['sub-ano-fistula'],
  'op-gs-lis': ['sub-ano-lis'],
  'op-gs-gastro-peg': ['sub-gastro-peg'],
  'op-gs-gastro-open': ['sub-gastro-open'],
  'op-gs-lap-diag': ['sub-lap-diag'],
  'op-gs-lap-lar': ['sub-lap-lar'],
  'op-gs-lap-sigmoid': ['sub-lap-sigm'],
  'op-gs-lap-hemi': ['sub-lap-hemi'],
  'op-gs-lap-loop-colo': ['sub-lap-loop-colo'],
  'op-gs-lap-cecectomy': ['sub-lap-cecect'],
  'op-gs-lap-lysis': ['sub-lap-lysis'],
  'op-gs-amp-ak': ['sub-amp-ak'],
  'op-gs-amp-bk': ['sub-amp-bk'],
  'op-gs-amp-foot': ['sub-amp-foot'],
  'op-gs-amp-finger-toe': ['sub-amp-finger-toe'],
  'op-gs-amp-disartic': ['sub-amp-disartic'],
  'op-gs-cauter': ['sub-gen-cauter'],
  'op-gs-rem-fb': ['sub-gen-rem-fb'],
  'op-gs-exc-biopsy': ['sub-gen-exc-bx'],
  'op-gs-asp-id': ['sub-gen-asp-id'],
  'op-gs-exc-debridement': ['sub-gen-exc-deb'],
  'op-gs-resuture': ['sub-gen-resuture'],
  'op-gs-stump-closed': ['sub-gen-stump'],
  'op-gs-chg-gastros': ['sub-gen-chg-gastros'],
  'op-gs-expwound-muscle': ['sub-exp-muscle'],
  'op-gs-expwound-vessel': ['sub-exp-vessel'],
  'op-gs-expwound-drain': ['sub-exp-drain'],
  'op-gs-egd-egd': ['sub-egd-main'],
  'op-gs-egd-clotest': ['sub-egd-clotest'],
  'op-gs-egd-rbl': ['sub-egd-rbl'],
  'op-gs-egd-stopbleed': ['sub-egd-stop-bleed'],
  'op-gs-egd-remfb': ['sub-egd-rem-fb'],
  'op-gs-colonoscopy-main': ['sub-colo-main'],
  'op-gs-colonoscopy-polyp': ['sub-colo-polyp'],
  'op-gs-colonoscopy-biopsy': ['sub-colo-biopsy'],
  'op-gs-colonoscopy-apc': ['sub-colo-stop-bleed'],
  'op-gs-colonoscopy-sigmoido': ['sub-colo-sigmoido'],
  'op-gs-ercp-5110': ['sub-ercp-main'],
  'op-gs-ercp-stone': ['sub-ercp-stone'],
  'op-gs-ercp-stent': ['sub-ercp-stent'],
  'op-gs-ercp-rem-stent': ['sub-ercp-rem-stent'],
  'op-gs-icd': ['sub-oth-icd'],
  'op-gs-fna': ['sub-oth-fna'],
  'op-gs-cnbx': ['sub-oth-cnbx'],
  'op-gs-suture-off': ['sub-oth-suture-off'],
  'op-gs-dressing': ['sub-oth-dressing'],
  'op-gs-triam': ['sub-oth-triam'],
  'op-gs-exam': ['sub-oth-exam'],
  'op-gs-rv-fistula': ['sub-oth-rv-fistula'],
  'op-gs-cline': ['sub-oth-cline'],
  'op-gs-uretra': ['sub-oth-uretra'],
  'op-gs-nj-stent': ['sub-oth-nj-stent'],
  'op-gs-stgh': ['sub-oth-stgh'],
  'op-gs-suture-art': ['sub-oth-suture-art'],

  // 2. ระบบกระดูกและข้อ
  'op-ortho-amp-finger': ['sub-o-amp-finger'],
  'op-ortho-amp-toe': ['sub-o-amp-toe'],
  'op-ortho-amp-hand': ['sub-o-amp-hand'],
  'op-ortho-amp-ak': ['sub-o-amp-ak'],
  'op-ortho-amp-bk': ['sub-o-amp-bk'],
  'op-ortho-amp-disartic': ['sub-o-amp-disartic'],
  'op-ortho-cr-disloc': ['sub-o-cr-disloc'],
  'op-ortho-cr-noif': ['sub-o-cr-no-if'],
  'op-ortho-crif-im': ['sub-o-crif-im'],
  'op-ortho-crif-pfna': ['sub-o-crif-pfna'],
  'op-ortho-crif-kwire': ['sub-o-crif-kwire'],
  'op-ortho-crif-cannulate': ['sub-o-crif-cannulate'],
  'op-ortho-crif-cement': ['sub-o-crif-cement'],
  'op-ortho-crif-screw': ['sub-o-crif-screw'],
  'op-ortho-or-screw': ['sub-o-orif-screw'],
  'op-ortho-or-lcp': ['sub-o-orif-lcp'],
  'op-ortho-or-dcp': ['sub-o-orif-dcp'],
  'op-ortho-or-kwire': ['sub-o-orif-kwire'],
  'op-ortho-or-tbw': ['sub-o-orif-tbw'],
  'op-ortho-or-cannulate': ['sub-o-orif-cannulate'],
  'op-ortho-or-pfna': ['sub-o-orif-pfna'],
  'op-ortho-fiberwire': ['sub-o-orif-fiber'],
  'op-ortho-rem-ps': ['sub-o-rem-ps'],
  'op-ortho-rem-exfix': ['sub-o-rem-exfix'],
  'op-ortho-suture-wound': ['sub-o-rem-suture'],
  'op-ortho-rem-kwire': ['sub-o-rem-kwire'],
  'op-ortho-rem-bonegraft': ['sub-o-rem-bonegraft'],
  'op-ortho-ftsg': ['sub-o-rem-ftsg'],
  'op-ortho-arth-hip': ['sub-o-arth-hip'],
  'op-ortho-arth-knee': ['sub-o-arth-knee'],
  'op-ortho-arth-hemi': ['sub-o-arth-hemi'],
  'op-ortho-exfix-leg': ['sub-o-exfix-leg'],
  'op-ortho-exfix-forearm': ['sub-o-exfix-forearm'],
  'op-ortho-skeletal-traction': ['sub-o-exfix-traction'],
  'op-ortho-myoteno': ['sub-o-myoteno'],
  'op-ortho-digital-nerve': ['sub-o-digital-nerve'],
  'op-ortho-suture-artery': ['sub-o-suture-art'],
  'op-ortho-repair-tendon': ['sub-o-tendon-repair'],
  'op-ortho-achillo': ['sub-o-achillo'],
  'op-ortho-deb-bone': ['sub-o-deb-bone'],
  'op-ortho-deb-wound': ['sub-o-deb-wound'],
  'op-ortho-deb-nailbed': ['sub-o-deb-nailbed'],
  'op-ortho-deb-flap': ['sub-o-deb-flap'],
  'op-ortho-deb-stsg': ['sub-o-deb-stsg'],
  'op-ortho-arthrotomy': ['sub-o-arthrotomy'],
  'op-ortho-sequest': ['sub-o-sequest'],
  'op-ortho-carpal': ['sub-o-carpal'],
  'op-ortho-ganglion': ['sub-o-ganglion'],
  'op-ortho-trigger': ['sub-o-trigger'],
  'op-ortho-repair-muscle': ['sub-o-repair-muscle'],
  'op-ortho-inj-back': ['sub-o-inj-back'],
  'op-ortho-inj-knee': ['sub-o-inj-knee'],
  'op-ortho-repair-nailbed': ['sub-o-repair-nailbed'],
  'op-ortho-decomprate': ['sub-o-decompress'],
  'op-ortho-clubfoot': ['sub-o-clubfoot'],
  'op-ortho-wage-osteotomy': ['sub-o-wedge-osteo'],
  'op-ortho-put-bonegraft': ['sub-o-put-bonegraft'],
  'op-ortho-put-cement': ['sub-o-put-cement'],
  'op-ortho-rem-fb': ['sub-o-rem-fb'],
  'op-ortho-fasciotomy': ['sub-o-fasciotomy'],

  // 3. จักษุ
  'op-eye-pe-iol': ['sub-eye-pe'],
  'op-eye-ecce-iol': ['sub-eye-ecce'],
  'op-eye-pterygium': ['sub-eye-pterygium'],

  // 4. นรีเวชกรรม
  'op-gyn-tah-only': ['sub-tah-only'],
  'op-gyn-tah-bso': ['sub-tah-bso'],
  'op-gyn-explor-salping': ['sub-salping'],
  'op-gyn-explor-ovcyst': ['sub-ovarian-cyst'],
  'op-gyn-repair-perineum': ['sub-perineal-tear'],
  'op-gyn-cur-fc-dc': ['sub-dc-diag', 'sub-dc-frac'],
  'op-gyn-marsup': ['sub-bartho-marsup'],

  // 5. สูติกรรม
  'op-obs-cs-only': ['sub-cs-cs', 'sub-cs-explor'],
  'op-obs-cs-tr': ['sub-cs-tr'],
  'op-obs-tr-only': ['sub-tr-pp', 'sub-tr-interval']
};

export const ALL_MAPPED_SUBITEM_IDS = new Set<string>(
  Object.values(OPERATION_TO_PROCEDURE_SUBITEM_IDS).flat()
);

export const cleanOpText = (s: string) =>
  (s || '')
    .replace(/^[-*\s]+/, '')
    .replace(/\(.*?\)/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();

const normalizeExact = (s: string) =>
  (s || '')
    .replace(/^[-*\s]+/, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();

const CATEGORY_ALIASES: Array<[string, string]> = [
  ['cesarean section', 'c/s'],
  ['tubal resection', 'tr.'],
  ['dilatation and curettage', 'currettage'],
  ['curettage', 'currettage'],
  ['removal of implant', 'open reduction'],
  ['hysterectomy & adnexal', 'explor']
];

export const isCategoryCompatible = (procCatName: string, rowCategory?: string): boolean => {
  const catClean = cleanOpText(procCatName);
  const rowCatClean = cleanOpText(rowCategory || '');
  if (!rowCatClean || !catClean) return true;
  if (catClean === rowCatClean || catClean.includes(rowCatClean) || rowCatClean.includes(catClean)) {
    return true;
  }
  return CATEGORY_ALIASES.some(
    ([a, b]) =>
      (catClean.includes(a) && rowCatClean.includes(b)) ||
      (catClean.includes(b) && rowCatClean.includes(a))
  );
};

// Sub-item names that appear in multiple categories or are too generic to match without category/context
const AMBIGUOUS_SUBITEM_NAMES = new Set<string>([
  'open',
  'lap',
  'explor',
  'biopsy',
  'diagnosis',
  'screw',
  'k-wire',
  'pfna',
  'cannulate screw',
  'im nail',
  'leg',
  'forearm',
  'finger',
  'toe',
  'remove fb.',
  'remove fb',
  'lysis adhesion',
  'sigmoidectomy',
  'hemicolectomy',
  'loop colostomy',
  'disarticulation',
  'above knee',
  'below knee',
  'repair muscle',
  'suture wound',
  'stop bleed',
  'stop bleed / apc',
  'suture artery',
  'suture of artery'
]);

const isSpecialtyCompatible = (caseSpecialty: string | undefined, categorySpecialty: string): boolean => {
  if (!caseSpecialty || !caseSpecialty.trim()) return true;
  const cs = caseSpecialty.trim().toLowerCase();
  const ts = categorySpecialty.trim().toLowerCase();
  if (cs === ts) return true;
  if (cs.includes('ศัลยกรรม') && ts.includes('ศัลยกรรม')) return true;
  if ((cs.includes('กระดูก') || cs.includes('ออร์โธ')) && (ts.includes('กระดูก') || ts.includes('ออร์โธ'))) return true;
  if (cs.includes('จักษุ') && ts.includes('จักษุ')) return true;
  if (cs.includes('สูติ') && !cs.includes('นรีเวช') && ts.includes('สูติ') && !ts.includes('นรีเวช')) return true;
  if (cs.includes('นรีเวช') && !cs.includes('สูติ') && ts.includes('นรีเวช') && !ts.includes('สูติ')) return true;
  if (cs === 'สูติ-นรีเวชกรรม' && (ts.includes('สูติ') || ts.includes('นรีเวช'))) return true;
  return false;
};

/**
 * ตรวจสอบว่าชื่อ Operation จากผู้ป่วยรายบุคคล ตรงกับรายการหัตถการ (category + subItem) หรือไม่
 * รองรับทั้งการจับคู่ชื่อตรงกัน 100%, รูปแบบ "หมวด : รายการย่อย", และชื่อมาตรฐานทางคลินิก
 */
export const doesOperationNameMatchSubItem = (
  rawOpName: string,
  category: ProcedureCategory,
  subItem: ProcedureSubItem,
  caseSpecialty?: string,
  subGroupName?: string
): boolean => {
  const opExact = normalizeExact(rawOpName);
  if (!opExact) return false;

  const opClean = cleanOpText(rawOpName);
  const catExact = normalizeExact(category.name);
  const catClean = cleanOpText(category.name);
  const subExact = normalizeExact(subItem.name);
  const subClean = cleanOpText(subItem.name);
  const grpClean = subGroupName ? cleanOpText(subGroupName) : '';

  const fullExact = `${catExact} : ${subExact}`;
  const fullClean = `${catClean} : ${subClean}`;
  const fullWithGrpExact = subGroupName ? `${catExact} : ${normalizeExact(subGroupName)} : ${subExact}` : '';
  const fullWithGrpClean = grpClean ? `${catClean} : ${grpClean} : ${subClean}` : '';

  // 1. Direct exact full match ("Category : SubItem" or "Category : SubGroup : SubItem")
  if (
    opExact === fullExact ||
    opClean === fullClean ||
    opExact.includes(fullExact) ||
    (fullClean.length >= 6 && opClean.includes(fullClean)) ||
    (fullWithGrpExact && (opExact === fullWithGrpExact || opExact.includes(fullWithGrpExact))) ||
    (fullWithGrpClean && (opClean === fullWithGrpClean || opClean.includes(fullWithGrpClean)))
  ) {
    return true;
  }

  // Extract part before/after ":" if user typed "Category : SubItem"
  const colonIdx = opExact.indexOf(':');
  const opPrefixClean = colonIdx >= 0 ? cleanOpText(opExact.slice(0, colonIdx)) : '';
  const opSuffixClean = colonIdx >= 0 ? cleanOpText(opExact.slice(colonIdx + 1)) : '';
  const opSuffixExact = colonIdx >= 0 ? normalizeExact(opExact.slice(colonIdx + 1)) : '';

  // 2. Specialty-disambiguated rules for items that exist in multiple categories/specialties
  const id = subItem.id;
  const mentionsLap =
    opExact.includes('lap') ||
    opExact.includes('laparoscop') ||
    opExact.includes('ส่องกล้อง') ||
    opExact.includes('lc');
  const mentionsOpen = opExact.includes('open') || opExact.includes('ผ่าตัดเปิด');
  const mentionsExplor = opExact.includes('explor');
  const mentionsRemove = opExact.includes('remove') || opExact.includes('off ') || opExact.startsWith('off') || opExact.includes('ถอด');

  // --- Appendectomy ---
  if (id === 'sub-app-open') {
    const isApp = opExact.includes('appendect') || opExact.includes('ไส้ติ่ง');
    return isApp && !mentionsLap && !mentionsExplor;
  }
  if (id === 'sub-app-lap') {
    const isApp = opExact.includes('appendect') || opExact.includes('ไส้ติ่ง');
    return isApp && mentionsLap;
  }
  if (id === 'sub-app-explor') {
    const isApp = opExact.includes('appendect') || opExact.includes('ไส้ติ่ง');
    return isApp && mentionsExplor;
  }

  // --- Cholecystectomy ---
  if (id === 'sub-chole-open') {
    const isChole = opExact.includes('cholecystect') || opExact.includes('ถุงน้ำดี');
    return isChole && !mentionsLap && !opExact.includes('ioc');
  }
  if (id === 'sub-chole-lc') {
    const isChole = opExact.includes('cholecystect') || opExact.includes('ถุงน้ำดี') || opClean === 'lc';
    return isChole && (mentionsLap || opExact.includes('ioc') || opClean === 'lc');
  }

  // --- Hernioplasty ---
  if (id === 'sub-hernia-open') {
    const isHernia = opExact.includes('hernio') || opExact.includes('hernia') || opExact.includes('ไส้เลื่อน');
    return isHernia && !opExact.includes('ipom') && !opExact.includes('tapp') && !mentionsLap;
  }
  if (id === 'sub-hernia-ipom') {
    return opExact.includes('ipom');
  }
  if (id === 'sub-hernia-tapp') {
    return opExact.includes('tapp');
  }

  // --- Cesarean Section (mutually exclusive!) ---
  if (id === 'sub-cs-tr') {
    const isCs = opExact.includes('c/s') || opExact.includes('cesarean') || opExact.includes('ผ่าคลอด') || opExact.includes('ผ่าตัดคลอด');
    const isTr = /\btr\b/.test(opExact) || opExact.includes('tubal') || opExact.includes('ทำหมัน');
    return isCs && isTr;
  }
  if (id === 'sub-cs-explor') {
    const isCs = opExact.includes('c/s') || opExact.includes('cesarean') || opExact.includes('ผ่าคลอด');
    return isCs && mentionsExplor;
  }
  if (id === 'sub-cs-cs') {
    const isCs = opExact.includes('c/s') || opExact.includes('cesarean') || opExact.includes('ผ่าคลอด') || opExact.includes('ผ่าตัดคลอด');
    const isTr = /\btr\b/.test(opExact) || opExact.includes('tubal') || opExact.includes('ทำหมัน');
    return isCs && !isTr && !mentionsExplor;
  }

  // --- Tubal Resection (TR without C/S) ---
  if (id === 'sub-tr-pp' || id === 'sub-tr-interval') {
    const isCs = opExact.includes('c/s') || opExact.includes('cesarean') || opExact.includes('ผ่าคลอด');
    if (isCs) return false;
    const isTr =
      opExact.includes('tubal resection') ||
      opExact.includes('tubal ligation') ||
      opExact.includes('btr') ||
      opExact.includes('ทำหมัน') ||
      opClean.startsWith('tr') ||
      opClean.includes('postpartum tr') ||
      opClean.includes('interval tr');
    if (!isTr) return false;
    const isInterval = opExact.includes('interval') || opExact.includes('แห้ง');
    return id === 'sub-tr-interval' ? isInterval : !isInterval;
  }

  // --- Hysterectomy (TAH with BSO vs without BSO) ---
  if (id === 'sub-tah-bso') {
    return opExact.includes('tah') && opExact.includes('bso') && !opExact.includes('without');
  }
  if (id === 'sub-tah-only') {
    return (opExact.includes('tah') && (opExact.includes('without') || !opExact.includes('bso')));
  }

  // --- D&C vs Fractional curettage ---
  if (id === 'sub-dc-frac') {
    return opExact.includes('fractional');
  }
  if (id === 'sub-dc-diag') {
    return (opExact.includes('d&c') || opExact.includes('curettage') || opExact.includes('ขูดมดลูก')) && !opExact.includes('fractional');
  }

  // --- Breast (MRM vs Mastectomy) ---
  if (id === 'sub-breast-mrm') {
    return opExact.includes('mrm') || opExact.includes('modified radical mastectomy');
  }
  if (id === 'sub-breast-mast') {
    return opExact.includes('mastectomy') && !opExact.includes('mrm') && !opExact.includes('modified radical');
  }

  // --- Vascular TK / DLC / PERM (Insertion vs Off) ---
  if (id === 'sub-vasc-tk-off') return opExact.includes('tk') && mentionsRemove;
  if (id === 'sub-vasc-tk-in') return (opExact.includes('tk insertion') || (opExact.includes('tk') && !mentionsRemove && !opExact.includes('tka')));
  if (id === 'sub-vasc-dlc-perm-off') return (opExact.includes('dlc') || opExact.includes('perm')) && mentionsRemove;
  if (id === 'sub-vasc-dlc-in') return opExact.includes('dlc') && !mentionsRemove;
  if (id === 'sub-vasc-perm-in') return opExact.includes('perm') && !mentionsRemove;

  // --- Gastrostomy ---
  if (id === 'sub-gastro-peg') return /\bpeg\b/.test(opExact) || (opExact.includes('gastrostomy') && opExact.includes('peg'));
  if (id === 'sub-gastro-open') return opExact.includes('gastrostomy') && !/\bpeg\b/.test(opExact) && !opExact.includes('เปลี่ยนสาย');

  // --- Explor-lap vs Laparoscopic shared procedures ---
  if (id === 'sub-explor-lysis') return opExact.includes('lysis') && !mentionsLap;
  if (id === 'sub-lap-lysis') return opExact.includes('lysis') && mentionsLap;
  if (id === 'sub-explor-hemi') return opExact.includes('hemicolectomy') && !mentionsLap;
  if (id === 'sub-lap-hemi') return opExact.includes('hemicolectomy') && mentionsLap;
  if (id === 'sub-explor-sigm') return opExact.includes('sigmoidectomy') && !mentionsLap;
  if (id === 'sub-lap-sigm') return opExact.includes('sigmoidectomy') && mentionsLap;
  if (id === 'sub-explor-lar') return (opExact.includes('low anterior') || /\blar\b/.test(opExact)) && !mentionsLap;
  if (id === 'sub-lap-lar') return (opExact.includes('low anterior') || /\blar\b/.test(opExact)) && mentionsLap;
  if (id === 'sub-colo-loop') return opExact.includes('loop colostomy') && !mentionsLap;
  if (id === 'sub-lap-loop-colo') return opExact.includes('loop colostomy') && mentionsLap;
  if (id === 'sub-lap-diag') return (opExact.includes('diagnostic lap') || (mentionsLap && opExact.includes('diag')));
  if (id === 'sub-explor-gen') {
    return (opClean === 'explor-lap' || opClean === 'explor lap' || opClean === 'exploratory laparotomy') && !opExact.includes('appendect');
  }

  // --- EGD / Colonoscopy / ERCP ---
  if (id === 'sub-egd-main') return (opClean === 'egd' || opExact.includes('esophagogastro')) && !opExact.includes('clotest') && !opExact.includes('rbl') && !opExact.includes('bleed') && !mentionsRemove;
  if (id === 'sub-egd-clotest') return opExact.includes('clotest') || (opExact.includes('egd') && opExact.includes('biopsy'));
  if (id === 'sub-egd-rbl') return /\brbl\b/.test(opExact) || opExact.includes('band ligation');
  if (id === 'sub-egd-stop-bleed') return opExact.includes('egd') && opExact.includes('bleed');
  if (id === 'sub-egd-rem-fb') return opExact.includes('egd') && (opExact.includes('fb') || opExact.includes('foreign'));

  if (id === 'sub-colo-main') return (opClean === 'colonoscopy' || (opExact.includes('colonoscopy') && !opExact.includes('polyp') && !opExact.includes('biopsy') && !opExact.includes('bleed') && !opExact.includes('apc')));
  if (id === 'sub-colo-polyp') return opExact.includes('polypectomy');
  if (id === 'sub-colo-biopsy') return opExact.includes('colon') && opExact.includes('biopsy');
  if (id === 'sub-colo-stop-bleed') return (opExact.includes('colon') && opExact.includes('bleed')) || /\bapc\b/.test(opExact);
  if (id === 'sub-colo-sigmoido') return opExact.includes('sigmoidoscopy');

  if (id === 'sub-ercp-main') return opExact.includes('ercp') && !opExact.includes('stone') && !opExact.includes('stent');
  if (id === 'sub-ercp-stone') return opExact.includes('remove stone') || (opExact.includes('ercp') && opExact.includes('stone'));
  if (id === 'sub-ercp-stent') return opExact.includes('insert stent') && !opExact.includes('remove');
  if (id === 'sub-ercp-rem-stent') return opExact.includes('remove st') || (opExact.includes('remove') && opExact.includes('stent'));

  // --- Eye ---
  if (id === 'sub-eye-pe') return opExact.includes('pe c iol') || opExact.includes('phaco') || opExact.includes('ต้อกระจก');
  if (id === 'sub-eye-ecce') return opExact.includes('ecce');
  if (id === 'sub-eye-pterygium') return opExact.includes('pterygium') || opExact.includes('ต้อเนื้อ');

  // --- General Wound / Biopsy / I&D / Remove FB ---
  if (id === 'sub-gen-asp-id') {
    return opExact.includes('i&d') || opExact.includes('incision & drainage') || opExact.includes('incision and drainage') || opExact.includes('aspiration') || opExact.includes('ระบายหนอง');
  }
  if (id === 'sub-gen-exc-bx') {
    return (
      opExact.includes('excision/biopsy') ||
      opExact.includes('excisional biopsy') ||
      opExact.includes('biopsy soft tissue') ||
      (opExact.includes('biopsy') && !opExact.includes('colon') && !opExact.includes('egd') && !opExact.includes('cervix') && !opExact.includes('cnbx'))
    );
  }
  if (id === 'sub-gen-rem-fb') {
    return (opExact.includes('remove fb') || opExact.includes('foreign body')) && !opExact.includes('egd') && isSpecialtyCompatible(caseSpecialty, 'ศัลยกรรมทั่วไป');
  }
  if (id === 'sub-o-rem-fb') {
    return (opExact.includes('remove fb') || opExact.includes('foreign body')) && isSpecialtyCompatible(caseSpecialty, 'ระบบกระดูกและข้อ') && !isSpecialtyCompatible(caseSpecialty, 'ศัลยกรรมทั่วไป');
  }

  // --- Amputation (General Surgery vs Orthopedics) ---
  if (category.id === 'cat-gs-11' || category.id === 'cat-ortho-01') {
    if (caseSpecialty && !isSpecialtyCompatible(caseSpecialty, category.specialty)) {
      return false;
    }
    const isAmp = opExact.includes('amput') || opExact.includes('bka') || opExact.includes('aka') || opExact.includes('disartic') || opExact.includes('ตัดขา') || opExact.includes('ตัดนิ้ว');
    if (isAmp) {
      if ((id === 'sub-amp-ak' || id === 'sub-o-amp-ak') && (opExact.includes('above knee') || /\bak\b/.test(opExact) || opExact.includes('aka') || opExact.includes('ak.') || opExact.includes('เหนือเข่า'))) return true;
      if ((id === 'sub-amp-bk' || id === 'sub-o-amp-bk') && (opExact.includes('below knee') || /\bbk\b/.test(opExact) || opExact.includes('bka') || opExact.includes('bk.') || opExact.includes('ใต้เข่า'))) return true;
      if ((id === 'sub-amp-disartic' || id === 'sub-o-amp-disartic') && opExact.includes('disartic')) return true;
      if (id === 'sub-amp-foot' && (opExact.includes('foot') || opExact.includes('ตัดเท้า'))) return true;
      if (id === 'sub-amp-finger-toe' && (opExact.includes('finger') || opExact.includes('toe') || opExact.includes('ตัดนิ้ว'))) return true;
      if (id === 'sub-o-amp-finger' && (opExact.includes('finger') || opExact.includes('นิ้วมือ'))) return true;
      if (id === 'sub-o-amp-toe' && (opExact.includes('toe') || opExact.includes('นิ้วเท้า'))) return true;
      if (id === 'sub-o-amp-hand' && opExact.includes('hand')) return true;
    }
    return false;
  }

  // --- Orthopedics: ORIF vs CRIF vs Close reduction vs Removal ---
  const isOrif = opExact.includes('orif') || opExact.includes('open reduction');
  const isCrif = opExact.includes('crif') || opExact.includes('closed reduction') || opExact.includes('close reduction');

  if (id === 'sub-o-rem-kwire') return mentionsRemove && (opExact.includes('k-wire') || opExact.includes('k wire') || opExact.includes('kwire'));
  if (id === 'sub-o-rem-ps') return mentionsRemove && (opExact.includes('p&s') || opExact.includes('plate') || opExact.includes('implant') || opExact.includes('โลหะ') || opExact.includes('เหล็ก'));
  if (id === 'sub-o-rem-exfix') return mentionsRemove && (opExact.includes('external') || opExact.includes('exfix'));
  if (id === 'sub-o-rem-bonegraft') return mentionsRemove && opExact.includes('bone graft');

  if (id === 'sub-o-cr-disloc') return isCrif && (opExact.includes('disloc') || opExact.includes('ข้อหลุด'));
  if (id === 'sub-o-cr-no-if') return isCrif && (opExact.includes('without internal') || opExact.includes('เข้าเฝือก') || (!opExact.includes('k-wire') && !opExact.includes('im nail') && !opExact.includes('pfna') && !opExact.includes('screw') && !opExact.includes('cement') && !opExact.includes('disloc')));

  if (id === 'sub-o-crif-im') return opExact.includes('im nail') || (isCrif && opExact.includes('nail'));
  if (id === 'sub-o-crif-pfna') return isCrif && opExact.includes('pfna');
  if (id === 'sub-o-crif-kwire') return !mentionsRemove && isCrif && (opExact.includes('k-wire') || opExact.includes('k wire') || opExact.includes('kwire'));
  if (id === 'sub-o-crif-cannulate') return isCrif && opExact.includes('cannulate');
  if (id === 'sub-o-crif-cement') return opExact.includes('antibiotic cement');
  if (id === 'sub-o-crif-screw') return isCrif && opExact.includes('screw') && !opExact.includes('cannulate');

  if (id === 'sub-o-orif-lcp') return opExact.includes('lcp');
  if (id === 'sub-o-orif-dcp') return opExact.includes('dcp');
  if (id === 'sub-o-orif-tbw') return opExact.includes('tbw');
  if (id === 'sub-o-orif-fiber') return opExact.includes('fiber wire') || opExact.includes('fiberwire');
  if (id === 'sub-o-orif-kwire') return !mentionsRemove && !isCrif && (opExact.includes('k-wire') || opExact.includes('k wire') || opExact.includes('kwire'));
  if (id === 'sub-o-orif-cannulate') return !isCrif && opExact.includes('cannulate');
  if (id === 'sub-o-orif-pfna') return !isCrif && opExact.includes('pfna');
  if (id === 'sub-o-orif-screw') return !isCrif && isOrif && opExact.includes('screw') && !opExact.includes('cannulate') && !opExact.includes('lcp') && !opExact.includes('dcp');

  // --- Arthroplasty ---
  if (id === 'sub-o-arth-knee') return opExact.includes('total knee') || /\btka\b/.test(opExact) || opExact.includes('เปลี่ยนข้อเข่า');
  if (id === 'sub-o-arth-hip') return opExact.includes('total hip') || /\btha\b/.test(opExact) || opExact.includes('เปลี่ยนข้อสะโพก');
  if (id === 'sub-o-arth-hemi') return opExact.includes('hemiarthroplasty') || opExact.includes('bipolar');

  // --- External fixation ---
  if (id === 'sub-o-exfix-leg') return !mentionsRemove && (opExact.includes('external fix') || opExact.includes('exfix')) && (opExact.includes('leg') || opExact.includes('tibia') || opExact.includes('ขา'));
  if (id === 'sub-o-exfix-forearm') return !mentionsRemove && (opExact.includes('external fix') || opExact.includes('exfix')) && opExact.includes('forearm');
  if (id === 'sub-o-exfix-traction') return opExact.includes('skeletal traction') || opExact.includes('traction');

  // --- Debridement ---
  if (id === 'sub-o-deb-bone') return (opExact.includes('debride') || opExact.includes('db ')) && (opExact.includes('bone') || opExact.includes('กระดูก'));
  if (id === 'sub-o-deb-wound') return (opExact.includes('db wound') || (opExact.includes('debride') && !opExact.includes('excisional') && !opExact.includes('bone') && !opExact.includes('nail') && isSpecialtyCompatible(caseSpecialty, 'ระบบกระดูกและข้อ')));
  if (id === 'sub-o-deb-nailbed') return (opExact.includes('debride') || opExact.includes('db ')) && opExact.includes('nail');

  // --- Soft tissue / Ortho minor ---
  if (id === 'sub-o-myoteno') return opExact.includes('myoteno') || opExact.includes('ต่อเส้นเอ็น');
  if (id === 'sub-o-digital-nerve') return opExact.includes('digital nerve') || opExact.includes('ต่อเส้นประสาท');
  if (id === 'sub-o-achillo') return opExact.includes('achillo') || opExact.includes('ร้อยหวาย');
  if (id === 'sub-o-tendon-repair') return (opExact.includes('ซ่อม tendon') || opExact.includes('repair tendon') || opExact.includes('tendon repair')) && !opExact.includes('myoteno');
  if (id === 'sub-o-trigger') return opExact.includes('trigger') || opExact.includes('นิ้วล็อค');
  if (id === 'sub-o-carpal') return opExact.includes('carpal') || opExact.includes('พังผืดข้อมือ');
  if (id === 'sub-o-ganglion') return opExact.includes('ganglion');

  // --- General / Universal Name Matching (works for ALL remaining & custom user-added procedures!) ---
  const isAmbiguous = AMBIGUOUS_SUBITEM_NAMES.has(subClean) || subClean.length < 3;

  // Match if both category and sub-item appear in opName
  if (catClean.length >= 3 && subClean.length >= 2) {
    if (opClean.includes(catClean) && opClean.includes(subClean)) {
      return true;
    }
    if (opPrefixClean && opSuffixClean) {
      const prefixMatchesCat =
        opPrefixClean === catClean ||
        opPrefixClean.includes(catClean) ||
        catClean.includes(opPrefixClean);
      const suffixMatchesSub =
        opSuffixExact === subExact ||
        opSuffixClean === subClean ||
        (subClean.length >= 3 && opSuffixClean.includes(subClean));
      if (prefixMatchesCat && suffixMatchesSub) {
        return true;
      }
    }
  }

  // Exact match on sub-item name (for non-ambiguous OR specialty-matched items)
  if (!isAmbiguous) {
    if (
      opExact === subExact ||
      opClean === subClean ||
      (opSuffixExact && opSuffixExact === subExact) ||
      (opSuffixClean && opSuffixClean === subClean)
    ) {
      return true;
    }
    // Distinctive sub-item name contained in operation text (e.g. "Hemorrhoidectomy (ผ่าตัดริดสีดวง)" -> "Hemorrhoidectomy")
    if (subClean.length >= 4 && opClean.includes(subClean)) {
      return true;
    }
    if (opClean.length >= 4 && subClean.includes(opClean) && !mentionsOpen && !mentionsLap) {
      return true;
    }
  } else if (caseSpecialty && isSpecialtyCompatible(caseSpecialty, category.specialty)) {
    // For ambiguous items, allow exact match ONLY when category prefix or exact full string matches
    if (opPrefixClean && (opPrefixClean.includes(catClean) || catClean.includes(opPrefixClean)) && opSuffixClean === subClean) {
      return true;
    }
  }

  return false;
};

export const doesCaseMatchProcedureSubItem = (
  c: SurgeryCase,
  category: ProcedureCategory,
  subItem: ProcedureSubItem,
  subGroupName?: string
): boolean => {
  if (!c.operations || c.operations.length === 0) return false;
  return c.operations.some(op =>
    doesOperationNameMatchSubItem(op.procedureName || '', category, subItem, c.specialty, subGroupName)
  );
};

export interface MatchedProcedureTarget {
  category: ProcedureCategory;
  subItem: ProcedureSubItem;
  subGroupName?: string;
  fullName: string;
}

export const findMatchingProcedureTargets = (
  rawOpName: string,
  categories: ProcedureCategory[],
  caseSpecialty?: string
): MatchedProcedureTarget[] => {
  if (!rawOpName || !rawOpName.trim()) return [];
  const matches: MatchedProcedureTarget[] = [];

  categories.forEach(cat => {
    cat.items.forEach(item => {
      if (doesOperationNameMatchSubItem(rawOpName, cat, item, caseSpecialty)) {
        matches.push({
          category: cat,
          subItem: item,
          fullName: `${cat.name} : ${item.name}`
        });
      }
    });
    cat.subGroups?.forEach(grp => {
      grp.items.forEach(item => {
        if (doesOperationNameMatchSubItem(rawOpName, cat, item, caseSpecialty, grp.name)) {
          matches.push({
            category: cat,
            subItem: item,
            subGroupName: grp.name,
            fullName: `${cat.name} : ${item.name}`
          });
        }
      });
    });
  });

  return matches;
};

export const getProcedureItemMonthlyCounts = (subItem: ProcedureSubItem): number[] => {
  if (subItem.monthlyCounts && subItem.monthlyCounts.length === 12) {
    return subItem.monthlyCounts;
  }
  const arr = Array(12).fill(0);
  if ((subItem.manualAdjustment || 0) > 0) {
    const defIdx = getFiscalMonthIdx(new Date().toISOString().split('T')[0]);
    arr[defIdx] = subItem.manualAdjustment || 0;
  }
  return arr;
};

export const getProcedureItemTotalMonthlyWithCases = (
  category: ProcedureCategory,
  subItem: ProcedureSubItem,
  cases: SurgeryCase[],
  subGroupName?: string
): number[] => {
  const manual = getProcedureItemMonthlyCounts(subItem);
  const result = [...manual];
  if (cases && cases.length > 0) {
    cases.forEach(c => {
      if (doesCaseMatchProcedureSubItem(c, category, subItem, subGroupName)) {
        const mIdx = getFiscalMonthIdx(c.date);
        if (mIdx >= 0 && mIdx < 12) {
          result[mIdx] = (result[mIdx] || 0) + 1;
        }
      }
    });
  }
  return result;
};

export const doesUnmappedSubItemMatchRow = (
  cat: ProcedureCategory,
  subItem: ProcedureSubItem,
  row: OperationItemDetail
): boolean => {
  if (row.isHeader || row.isTotal) return false;
  if (cat.specialty !== row.specialty) return false;
  if (ALL_MAPPED_SUBITEM_IDS.has(subItem.id)) return false;

  if (row.id === `proc-sync-${subItem.id}`) return true;

  const subClean = cleanOpText(subItem.name);
  const rowClean = cleanOpText(row.name);

  if (subClean && rowClean && subClean === rowClean) {
    if (isCategoryCompatible(cat.name, row.category)) {
      return true;
    }
  }

  return false;
};

export const getSyncedMonthlyForOperation = (
  op: OperationItemDetail,
  categories: ProcedureCategory[],
  cases: SurgeryCase[] = []
): number[] => {
  const synced = Array(12).fill(0);
  const subItemEntryById = new Map<
    string,
    { category: ProcedureCategory; subItem: ProcedureSubItem; subGroupName?: string }
  >();
  categories.forEach(cat => {
    cat.items.forEach(it => subItemEntryById.set(it.id, { category: cat, subItem: it }));
    cat.subGroups?.forEach(grp =>
      grp.items.forEach(it =>
        subItemEntryById.set(it.id, { category: cat, subItem: it, subGroupName: grp.name })
      )
    );
  });

  const mappedIds = OPERATION_TO_PROCEDURE_SUBITEM_IDS[op.id] || [];
  mappedIds.forEach(subId => {
    const matched = subItemEntryById.get(subId);
    if (matched) {
      const mCounts = getProcedureItemTotalMonthlyWithCases(
        matched.category,
        matched.subItem,
        cases,
        matched.subGroupName
      );
      for (let i = 0; i < 12; i++) {
        synced[i] += mCounts[i] || 0;
      }
    }
  });

  categories.forEach(cat => {
    if (cat.specialty !== op.specialty) return;
    cat.items.forEach(sub => {
      if (doesUnmappedSubItemMatchRow(cat, sub, op)) {
        const mCounts = getProcedureItemTotalMonthlyWithCases(cat, sub, cases);
        for (let i = 0; i < 12; i++) {
          synced[i] += mCounts[i] || 0;
        }
      }
    });
    cat.subGroups?.forEach(grp => {
      grp.items.forEach(sub => {
        if (doesUnmappedSubItemMatchRow(cat, sub, op)) {
          const mCounts = getProcedureItemTotalMonthlyWithCases(cat, sub, cases, grp.name);
          for (let i = 0; i < 12; i++) {
            synced[i] += mCounts[i] || 0;
          }
        }
      });
    });
  });

  return synced;
};
