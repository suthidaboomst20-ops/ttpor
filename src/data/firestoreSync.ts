import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import {
  DirectOperationEntry,
  IncidentFollowUp,
  ProcedureCategory,
  ProcedureMaster,
  SurgeryCase,
} from '../types/or-types';
import { OperationItemDetail } from './officialOperationsData2569';
import { OperationTemplateItem } from './templateManager';

export type GenericTemplateCategory =
  | 'diagnosis'
  | 'surgeon'
  | 'nurse'
  | 'pathology'
  | 'benefit'
  | 'specialty';

export interface CloudWorkspaceData {
  specialtiesList: string[];
  autoSave: boolean;
  cases: SurgeryCase[];
  categories: ProcedureCategory[];
  procedures: ProcedureMaster[];
  incidents: IncidentFollowUp[];
  directOperationEntries: DirectOperationEntry[];
  customOperationItems: OperationItemDetail[];
  operationManualAdjustments: Record<string, Record<string, number[]>>;
  operationTemplates: OperationTemplateItem[];
  genericTemplates: Record<GenericTemplateCategory, string[]>;
  cloudIds: {
    cases: Set<string>;
    categories: Set<string>;
    procedures: Set<string>;
    incidents: Set<string>;
    directOperations: Set<string>;
    customOperations: Set<string>;
    opAdjustments: Set<string>;
    templates: Set<string>;
  };
}

const VALID_ID_REGEX = /^[a-zA-Z0-9_\-]+$/;
const VALID_PATIENT_TYPES = ['IPD', 'OPD'] as const;
const VALID_SERVICE_TYPES = ['General', 'ODS', 'MIS'] as const;
const VALID_OP_SIZES = ['Major', 'Minor'] as const;
const VALID_URGENCIES = ['Elective', 'Emergency'] as const;
const VALID_WOUND_CLASSES = [
  'I Clean',
  'II Clean contaminated',
  'III Contaminated',
  'IV Dirty',
] as const;
const VALID_TIMINGS = ['in_hours', 'off_hours'] as const;
const VALID_SEVERITIES = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I'] as const;
const VALID_INCIDENT_STATUSES = ['pending', 'in_progress', 'resolved'] as const;
const VALID_FISCAL_YEARS = ['2570', '2569'] as const;

const clampStr = (val: unknown, maxLen: number, fallback = ''): string => {
  const s = typeof val === 'string' ? val : val == null ? fallback : String(val);
  return s.length > maxLen ? s.slice(0, maxLen) : s;
};

const clampNum = (val: unknown, min: number, max: number, fallback = 0): number => {
  const n = typeof val === 'number' && Number.isFinite(val) ? val : Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
};

const hashString = (input: string): string => {
  let hash = 5381;
  for (let i = 0; i < input.length; i++) {
    hash = ((hash << 5) + hash + input.charCodeAt(i)) >>> 0;
  }
  return hash.toString(36);
};

export const sanitizeDocId = (raw: string, prefix = 'rec'): string => {
  const trimmed = (raw || '').trim();
  if (trimmed && trimmed.length <= 128 && VALID_ID_REGEX.test(trimmed)) {
    return trimmed;
  }
  const cleaned = trimmed
    .replace(/[^a-zA-Z0-9_\-]/g, '_')
    .replace(/_+/g, '_')
    .replace(/^_|_$/g, '');
  const suffix = hashString(trimmed || `${prefix}-${Date.now()}`);
  const combined = cleaned ? `${cleaned.slice(0, 96)}_${suffix}` : `${prefix}_${suffix}`;
  return combined.slice(0, 128);
};

const normalizeMonthly12 = (arr?: unknown): number[] => {
  const base = Array.isArray(arr) ? arr : [];
  return Array.from({ length: 12 }, (_, i) => {
    const n = Number(base[i]);
    return Number.isFinite(n) ? n : 0;
  });
};

const stripUndefinedDeep = <T,>(value: T): T => {
  if (Array.isArray(value)) {
    return value.map(item => stripUndefinedDeep(item)) as unknown as T;
  }
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    Object.entries(value as Record<string, unknown>).forEach(([k, v]) => {
      if (v !== undefined) {
        out[k] = stripUndefinedDeep(v);
      }
    });
    return out as T;
  }
  return value;
};

const buildSurgeryCaseData = (c: SurgeryCase, uid: string) => {
  const safeId = sanitizeDocId(c.id, 'TPP-OR-2570');
  const patientType = (VALID_PATIENT_TYPES as readonly string[]).includes(c.patientType)
    ? c.patientType
    : 'IPD';
  const patientServiceType =
    c.patientServiceType && (VALID_SERVICE_TYPES as readonly string[]).includes(c.patientServiceType)
      ? c.patientServiceType
      : 'General';
  const operationSize = (VALID_OP_SIZES as readonly string[]).includes(c.operationSize)
    ? c.operationSize
    : 'Major';
  const urgency = (VALID_URGENCIES as readonly string[]).includes(c.urgency)
    ? c.urgency
    : 'Elective';
  const woundClass = (VALID_WOUND_CLASSES as readonly string[]).includes(c.woundClass)
    ? c.woundClass
    : 'I Clean';
  const timing = (VALID_TIMINGS as readonly string[]).includes(c.timing)
    ? c.timing
    : 'in_hours';

  const operations = (Array.isArray(c.operations) ? c.operations : [])
    .slice(0, 30)
    .map((op, idx) => ({
      id: clampStr(op.id || `op-${idx}`, 80),
      procedureCode: clampStr(op.procedureCode || '', 64),
      procedureName: clampStr(op.procedureName || '', 300),
      note: clampStr(op.note || '', 500),
    }));

  const historyLog = (Array.isArray(c.historyLog) ? c.historyLog : [])
    .slice(-100)
    .map(entry => ({
      timestamp: clampStr(entry.timestamp || '', 40),
      action: clampStr(entry.action || '', 120),
      detail: clampStr(entry.detail || '', 400),
    }));

  const pathology = {
    status: clampStr(c.pathology?.status || 'not_sent', 30),
    sentDate: clampStr(c.pathology?.sentDate || '', 32),
    specimenName: clampStr(c.pathology?.specimenName || '', 300),
    note: clampStr(c.pathology?.note || '', 500),
  };

  const followUp = {
    ssiResult: clampStr(c.followUp?.ssiResult || 'ไม่พบการติดเชื้อ', 120),
    complication: clampStr(c.followUp?.complication || 'ไม่พบภาวะแทรกซ้อน', 200),
    note: clampStr(c.followUp?.note || '', 1000),
  };

  return {
    docId: safeId,
    fields: {
      date: clampStr(c.date, 32),
      hn: clampStr(c.hn, 64),
      patientName: clampStr(c.patientName, 200),
      age: clampNum(c.age, 0, 150, 0),
      patientType,
      patientServiceType,
      preOpDiagnosis: clampStr(c.preOpDiagnosis, 500),
      postOpDiagnosis: clampStr(c.postOpDiagnosis, 500),
      specialty: clampStr(c.specialty || 'ศัลยกรรมทั่วไป', 120),
      operationSize,
      urgency,
      surgeon: clampStr(c.surgeon, 150),
      scrubNurse: clampStr(c.scrubNurse, 150),
      circulatingNurse: clampStr(c.circulatingNurse, 150),
      assistantNurse: clampStr(c.assistantNurse || '', 150),
      operations,
      woundClass,
      benefitScheme: clampStr(c.benefitScheme || 'บัตรทอง (สปสช.)', 120),
      timing,
      prepTime: clampStr(c.prepTime, 40),
      startTime: clampStr(c.startTime, 40),
      endTime: clampStr(c.endTime, 40),
      exitTime: clampStr(c.exitTime, 40),
      surgeryDurationMinutes: clampNum(c.surgeryDurationMinutes, 0, 10000, 0),
      serviceDurationMinutes: clampNum(c.serviceDurationMinutes, 0, 10000, 0),
      pathology,
      followUp,
      historyLog,
    },
    ownerId: uid,
  };
};

const buildCategoryData = (cat: ProcedureCategory, uid: string, orderIndex = 0) => {
  const safeId = sanitizeDocId(cat.id, 'cat');
  const items = (Array.isArray(cat.items) ? cat.items : []).slice(0, 150).map(item =>
    stripUndefinedDeep({
      id: clampStr(item.id, 128),
      name: clampStr(item.name, 250),
      code: clampStr(item.code || '', 64),
      manualAdjustment: clampNum(item.manualAdjustment ?? 0, 0, 100000, 0),
      monthlyCounts: normalizeMonthly12(item.monthlyCounts),
    })
  );
  const subGroups = Array.isArray(cat.subGroups)
    ? cat.subGroups.slice(0, 30).map(grp =>
        stripUndefinedDeep({
          id: clampStr(grp.id, 128),
          name: clampStr(grp.name, 200),
          items: (Array.isArray(grp.items) ? grp.items : []).slice(0, 150).map(item => ({
            id: clampStr(item.id, 128),
            name: clampStr(item.name, 250),
            code: clampStr(item.code || '', 64),
            manualAdjustment: clampNum(item.manualAdjustment ?? 0, 0, 100000, 0),
            monthlyCounts: normalizeMonthly12(item.monthlyCounts),
          })),
        })
      )
    : [];

  return {
    docId: safeId,
    fields: {
      name: clampStr(cat.name || 'หมวดหัตถการ', 200) || 'หมวดหัตถการ',
      specialty: clampStr(cat.specialty || 'ศัลยกรรมทั่วไป', 120),
      subtitle: clampStr(cat.subtitle || '', 300),
      helperNote: clampStr(cat.helperNote || '', 300),
      order: clampNum(orderIndex, 0, 10000, 0),
      items,
      subGroups,
    },
    ownerId: uid,
  };
};

const buildProcedureMasterData = (proc: ProcedureMaster, uid: string) => {
  const safeId = sanitizeDocId(proc.id, 'proc');
  const size = (VALID_OP_SIZES as readonly string[]).includes(proc.size)
    ? proc.size
    : 'Major';
  return {
    docId: safeId,
    fields: {
      code: clampStr(proc.code, 64),
      nameTh: clampStr(proc.nameTh, 250),
      nameEn: clampStr(proc.nameEn, 250),
      specialty: clampStr(proc.specialty, 120),
      size,
      avgDurationMinutes: clampNum(proc.avgDurationMinutes, 0, 10000, 30),
      standardRoomCost: clampNum(proc.standardRoomCost, 0, 10000000, 0),
      description: clampStr(proc.description || '', 500),
    },
    ownerId: uid,
  };
};

const buildIncidentData = (inc: IncidentFollowUp, uid: string) => {
  const safeId = sanitizeDocId(inc.id, 'INC');
  const severity = (VALID_SEVERITIES as readonly string[]).includes(inc.severity)
    ? inc.severity
    : 'C';
  const status = (VALID_INCIDENT_STATUSES as readonly string[]).includes(inc.status)
    ? inc.status
    : 'pending';
  return {
    docId: safeId,
    fields: {
      caseId: clampStr(inc.caseId || 'N/A', 128),
      hn: clampStr(inc.hn || '-', 64),
      patientName: clampStr(inc.patientName || 'ไม่ระบุผู้ป่วย', 200),
      eventDate: clampStr(inc.eventDate, 32),
      eventType: clampStr(inc.eventType || 'OTHER', 40),
      category: clampStr(inc.category || 'complications_ssi', 40),
      topic: clampStr(inc.topic || '', 250),
      title: clampStr(inc.title || 'บันทึกเหตุการณ์', 250) || 'บันทึกเหตุการณ์',
      severity,
      detail: clampStr(inc.detail || '', 2000),
      actionTaken: clampStr(inc.actionTaken || '', 2000),
      reporter: clampStr(inc.reporter || 'เจ้าหน้าที่ OR', 150),
      status,
    },
    ownerId: uid,
  };
};

const buildDirectOperationData = (entry: DirectOperationEntry, uid: string) => {
  const safeId = sanitizeDocId(entry.id, 'op_hn');
  const fiscalYear = (VALID_FISCAL_YEARS as readonly string[]).includes(entry.fiscalYear)
    ? entry.fiscalYear
    : '2570';
  return {
    docId: safeId,
    fields: {
      fiscalYear,
      monthIdx: clampNum(entry.monthIdx, 0, 11, 0),
      opId: clampStr(entry.opId, 128),
      opName: clampStr(entry.opName, 250),
      specialty: clampStr(entry.specialty, 120),
      hn: clampStr(entry.hn, 64),
      count: clampNum(entry.count, 0, 10000, 1),
    },
    ownerId: uid,
  };
};

const buildCustomOperationData = (item: OperationItemDetail, uid: string) => {
  const safeId = sanitizeDocId(item.id, 'custom_op');
  const monthly = normalizeMonthly12(item.monthly);
  const total = monthly.reduce((sum, v) => sum + v, 0);
  return {
    docId: safeId,
    fields: {
      name: clampStr(item.name || 'หัตถการเพิ่มเติม', 250) || 'หัตถการเพิ่มเติม',
      specialty: clampStr(item.specialty || 'ศัลยกรรมทั่วไป', 120),
      category: clampStr(item.category || '', 200),
      subGroup: clampStr(item.subGroup || '', 200),
      indentLevel: clampNum(item.indentLevel ?? 0, 0, 2, 0),
      isHeader: Boolean(item.isHeader),
      isTotal: Boolean(item.isTotal),
      monthly,
      total: clampNum(typeof item.total === 'number' ? item.total : total, 0, 1000000, total),
    },
    ownerId: uid,
  };
};

const buildAdjustmentData = (
  fiscalYear: '2570' | '2569',
  opId: string,
  monthly: number[],
  uid: string
) => {
  const safeId = sanitizeDocId(`${fiscalYear}_${opId}`, 'adj');
  return {
    docId: safeId,
    fields: {
      fiscalYear,
      opId: clampStr(opId, 128),
      monthly: normalizeMonthly12(monthly),
    },
    ownerId: uid,
  };
};

const upsertSubDoc = async (
  uid: string,
  subCollection: string,
  docId: string,
  fields: Record<string, unknown>,
  knownIds?: Set<string>
) => {
  const path = `users/${uid}/${subCollection}/${docId}`;
  const ref = doc(db, 'users', uid, subCollection, docId);
  const existsInCloud = knownIds?.has(docId) ?? false;

  if (existsInCloud) {
    try {
      await updateDoc(ref, {
        ...fields,
        updatedAt: serverTimestamp(),
      });
      return;
    } catch (err: any) {
      if (err?.code !== 'not-found') {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }
      // Fall through to create if deleted externally
    }
  }

  try {
    await setDoc(ref, {
      id: docId,
      ownerId: uid,
      ...fields,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    knownIds?.add(docId);
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
};

export const ensureUserWorkspace = async (
  uid: string,
  displayName: string,
  specialtiesList: string[],
  autoSave: boolean
): Promise<{ specialtiesList: string[]; autoSave: boolean } | null> => {
  const path = `users/${uid}`;
  const ref = doc(db, 'users', uid);

  let snap;
  try {
    snap = await getDoc(ref);
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, path);
  }

  if (snap.exists()) {
    const data = snap.data();
    return {
      specialtiesList: Array.isArray(data.specialtiesList) ? data.specialtiesList : specialtiesList,
      autoSave: typeof data.autoSave === 'boolean' ? data.autoSave : autoSave,
    };
  }

  const cleanSpecs = specialtiesList.slice(0, 50).map(s => clampStr(s, 120)).filter(Boolean);
  try {
    await setDoc(ref, {
      ownerId: uid,
      displayName: clampStr(displayName || 'เจ้าหน้าที่ห้องผ่าตัด', 120),
      fiscalYear: '2570',
      autoSave: Boolean(autoSave),
      specialtiesList: cleanSpecs,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return null;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
};

export const updateWorkspaceSettingsCloud = async (
  uid: string,
  patch: { specialtiesList?: string[]; autoSave?: boolean; displayName?: string }
) => {
  const path = `users/${uid}`;
  const ref = doc(db, 'users', uid);
  const updatePayload: Record<string, unknown> = {
    updatedAt: serverTimestamp(),
  };
  if (patch.specialtiesList !== undefined) {
    updatePayload.specialtiesList = patch.specialtiesList
      .slice(0, 50)
      .map(s => clampStr(s, 120))
      .filter(Boolean);
  }
  if (patch.autoSave !== undefined) {
    updatePayload.autoSave = Boolean(patch.autoSave);
  }
  if (patch.displayName !== undefined) {
    updatePayload.displayName = clampStr(patch.displayName, 120);
  }
  try {
    await updateDoc(ref, updatePayload);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
};

export const saveCaseToCloud = async (
  uid: string,
  c: SurgeryCase,
  knownCaseIds?: Set<string>
): Promise<string> => {
  const { docId, fields } = buildSurgeryCaseData(c, uid);
  await upsertSubDoc(uid, 'cases', docId, fields, knownCaseIds);
  return docId;
};

export const deleteCaseFromCloud = async (
  uid: string,
  caseId: string,
  knownCaseIds?: Set<string>
) => {
  const safeId = sanitizeDocId(caseId, 'TPP-OR-2570');
  const path = `users/${uid}/cases/${safeId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'cases', safeId));
    knownCaseIds?.delete(safeId);
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
};

export const saveCategoryToCloud = async (
  uid: string,
  cat: ProcedureCategory,
  knownCategoryIds?: Set<string>,
  orderIndex = 0
) => {
  const { docId, fields } = buildCategoryData(cat, uid, orderIndex);
  await upsertSubDoc(uid, 'categories', docId, fields, knownCategoryIds);
};

export const deleteCategoryFromCloud = async (
  uid: string,
  catId: string,
  knownCategoryIds?: Set<string>
) => {
  const safeId = sanitizeDocId(catId, 'cat');
  const path = `users/${uid}/categories/${safeId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'categories', safeId));
    knownCategoryIds?.delete(safeId);
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
};

export const saveProcedureToCloud = async (
  uid: string,
  proc: ProcedureMaster,
  knownProcIds?: Set<string>
) => {
  const { docId, fields } = buildProcedureMasterData(proc, uid);
  await upsertSubDoc(uid, 'procedures', docId, fields, knownProcIds);
};

export const deleteProcedureFromCloud = async (
  uid: string,
  procId: string,
  knownProcIds?: Set<string>
) => {
  const safeId = sanitizeDocId(procId, 'proc');
  const path = `users/${uid}/procedures/${safeId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'procedures', safeId));
    knownProcIds?.delete(safeId);
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
};

export const saveIncidentToCloud = async (
  uid: string,
  inc: IncidentFollowUp,
  knownIncidentIds?: Set<string>
) => {
  const { docId, fields } = buildIncidentData(inc, uid);
  await upsertSubDoc(uid, 'incidents', docId, fields, knownIncidentIds);
};

export const deleteIncidentFromCloud = async (
  uid: string,
  incId: string,
  knownIncidentIds?: Set<string>
) => {
  const safeId = sanitizeDocId(incId, 'INC');
  const path = `users/${uid}/incidents/${safeId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'incidents', safeId));
    knownIncidentIds?.delete(safeId);
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
};

export const saveDirectOperationToCloud = async (
  uid: string,
  entry: DirectOperationEntry,
  knownIds?: Set<string>
) => {
  const { docId, fields } = buildDirectOperationData(entry, uid);
  await upsertSubDoc(uid, 'directOperations', docId, fields, knownIds);
};

export const deleteDirectOperationFromCloud = async (
  uid: string,
  entryId: string,
  knownIds?: Set<string>
) => {
  const safeId = sanitizeDocId(entryId, 'op_hn');
  const path = `users/${uid}/directOperations/${safeId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'directOperations', safeId));
    knownIds?.delete(safeId);
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
};

export const saveCustomOperationToCloud = async (
  uid: string,
  item: OperationItemDetail,
  knownIds?: Set<string>
) => {
  const { docId, fields } = buildCustomOperationData(item, uid);
  await upsertSubDoc(uid, 'customOperations', docId, fields, knownIds);
};

export const deleteCustomOperationFromCloud = async (
  uid: string,
  opId: string,
  knownIds?: Set<string>
) => {
  const safeId = sanitizeDocId(opId, 'custom_op');
  const path = `users/${uid}/customOperations/${safeId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'customOperations', safeId));
    knownIds?.delete(safeId);
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
};

export const saveOperationAdjustmentToCloud = async (
  uid: string,
  fiscalYear: '2570' | '2569',
  opId: string,
  monthly: number[],
  knownIds?: Set<string>
) => {
  const { docId, fields } = buildAdjustmentData(fiscalYear, opId, monthly, uid);
  const path = `users/${uid}/opAdjustments/${docId}`;
  const ref = doc(db, 'users', uid, 'opAdjustments', docId);
  if (knownIds?.has(docId)) {
    try {
      await updateDoc(ref, {
        monthly: fields.monthly,
        updatedAt: serverTimestamp(),
      });
      return;
    } catch (err: any) {
      if (err?.code !== 'not-found') {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }
    }
  }
  try {
    await setDoc(ref, {
      id: docId,
      ownerId: uid,
      ...fields,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    knownIds?.add(docId);
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
};

export const saveOperationTemplateToCloud = async (
  uid: string,
  item: OperationTemplateItem,
  knownIds?: Set<string>
) => {
  const docId = sanitizeDocId(`op_${item.name.toLowerCase()}`, 'tmpl_op');
  const fields = {
    kind: 'operation',
    name: clampStr(item.name, 300),
    nameEn: clampStr(item.nameEn || item.name, 300),
    nameTh: clampStr(item.nameTh || item.name, 300),
    code: clampStr(item.code || '', 40),
    letter: clampStr(item.letter || 'A', 5),
    specialty: clampStr(item.specialty || 'ศัลยกรรมทั่วไป', 120),
    size: clampStr(item.size || 'Major', 20),
    woundClass: clampStr(item.woundClass || 'I Clean', 60),
    usedCount: clampNum(item.usedCount ?? 1, 0, 100000, 1),
  };
  await upsertSubDoc(uid, 'templates', docId, fields, knownIds);
};

export const saveGenericTemplateToCloud = async (
  uid: string,
  category: GenericTemplateCategory,
  text: string,
  knownIds?: Set<string>
) => {
  const cleanText = text.trim();
  if (!cleanText) return;
  const docId = sanitizeDocId(`gen_${category}_${cleanText.toLowerCase()}`, 'tmpl_gen');
  const fields = {
    kind: 'generic',
    category,
    text: clampStr(cleanText, 300),
  };
  await upsertSubDoc(uid, 'templates', docId, fields, knownIds);
};

export const deleteTemplateFromCloud = async (
  uid: string,
  docId: string,
  knownIds?: Set<string>
) => {
  const safeId = sanitizeDocId(docId, 'tmpl');
  const path = `users/${uid}/templates/${safeId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'templates', safeId));
    knownIds?.delete(safeId);
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
};

export const deleteOperationTemplateByNameFromCloud = async (
  uid: string,
  name: string,
  knownIds?: Set<string>
) => {
  const docId = sanitizeDocId(`op_${name.toLowerCase()}`, 'tmpl_op');
  await deleteTemplateFromCloud(uid, docId, knownIds);
};

export const batchSaveCategoriesCloud = async (
  uid: string,
  categoriesList: ProcedureCategory[],
  knownCategoryIds?: Set<string>
) => {
  if (!categoriesList.length) return;
  const path = `users/${uid}/categories`;
  try {
    for (let i = 0; i < categoriesList.length; i += 400) {
      const chunk = categoriesList.slice(i, i + 400);
      const batch = writeBatch(db);
      chunk.forEach((cat, localIdx) => {
        const { docId, fields } = buildCategoryData(cat, uid, i + localIdx);
        const ref = doc(db, 'users', uid, 'categories', docId);
        if (knownCategoryIds?.has(docId)) {
          batch.update(ref, {
            ...fields,
            updatedAt: serverTimestamp(),
          });
        } else {
          batch.set(ref, {
            id: docId,
            ownerId: uid,
            ...fields,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          knownCategoryIds?.add(docId);
        }
      });
      await batch.commit();
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
};

export const batchDeleteSubDocs = async (
  uid: string,
  subCollection: string,
  ids: string[],
  knownIds?: Set<string>
) => {
  if (!ids.length) return;
  const path = `users/${uid}/${subCollection}`;
  try {
    for (let i = 0; i < ids.length; i += 400) {
      const chunk = ids.slice(i, i + 400);
      const batch = writeBatch(db);
      chunk.forEach(rawId => {
        const safeId = sanitizeDocId(rawId);
        batch.delete(doc(db, 'users', uid, subCollection, safeId));
        knownIds?.delete(safeId);
      });
      await batch.commit();
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
};

export const batchCreateCasesCloud = async (
  uid: string,
  newCases: SurgeryCase[],
  knownCaseIds?: Set<string>
) => {
  if (!newCases.length) return;
  const path = `users/${uid}/cases`;
  try {
    for (let i = 0; i < newCases.length; i += 400) {
      const chunk = newCases.slice(i, i + 400);
      const batch = writeBatch(db);
      chunk.forEach(c => {
        const { docId, fields } = buildSurgeryCaseData(c, uid);
        const ref = doc(db, 'users', uid, 'cases', docId);
        if (knownCaseIds?.has(docId)) {
          batch.update(ref, {
            ...fields,
            updatedAt: serverTimestamp(),
          });
        } else {
          batch.set(ref, {
            id: docId,
            ownerId: uid,
            ...fields,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          knownCaseIds?.add(docId);
        }
      });
      await batch.commit();
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
};

const toIsoTimestamp = (val: any): string => {
  if (!val) return new Date().toISOString();
  if (typeof val === 'string') return val;
  if (typeof val?.toDate === 'function') return val.toDate().toISOString();
  return new Date().toISOString();
};

export const loadAllUserCloudData = async (uid: string): Promise<CloudWorkspaceData> => {
  const fetchSub = async (subCol: string, maxDocs = 500) => {
    const path = `users/${uid}/${subCol}`;
    try {
      const q = query(
        collection(db, 'users', uid, subCol),
        where('ownerId', '==', uid),
        limit(maxDocs)
      );
      return await getDocs(q);
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, path);
    }
  };

  const [
    wsSnap,
    casesSnap,
    categoriesSnap,
    proceduresSnap,
    incidentsSnap,
    directOpsSnap,
    customOpsSnap,
    adjustmentsSnap,
    templatesSnap,
  ] = await Promise.all([
    getDoc(doc(db, 'users', uid)).catch(err =>
      handleFirestoreError(err, OperationType.GET, `users/${uid}`)
    ),
    fetchSub('cases', 500),
    fetchSub('categories', 200),
    fetchSub('procedures', 300),
    fetchSub('incidents', 500),
    fetchSub('directOperations', 500),
    fetchSub('customOperations', 300),
    fetchSub('opAdjustments', 500),
    fetchSub('templates', 500),
  ]);

  const wsData = wsSnap.exists() ? wsSnap.data() : {};

  const cloudIds: CloudWorkspaceData['cloudIds'] = {
    cases: new Set(),
    categories: new Set(),
    procedures: new Set(),
    incidents: new Set(),
    directOperations: new Set(),
    customOperations: new Set(),
    opAdjustments: new Set(),
    templates: new Set(),
  };

  const cases: SurgeryCase[] = casesSnap.docs
    .map(d => {
      cloudIds.cases.add(d.id);
      const data = d.data();
      return {
        id: data.id || d.id,
        date: data.date || '',
        hn: data.hn || '',
        patientName: data.patientName || '',
        age: typeof data.age === 'number' ? data.age : 0,
        patientType: data.patientType || 'IPD',
        patientServiceType: data.patientServiceType || 'General',
        preOpDiagnosis: data.preOpDiagnosis || '',
        postOpDiagnosis: data.postOpDiagnosis || '',
        specialty: data.specialty || 'ศัลยกรรมทั่วไป',
        operationSize: data.operationSize || 'Major',
        urgency: data.urgency || 'Elective',
        surgeon: data.surgeon || '',
        scrubNurse: data.scrubNurse || '',
        circulatingNurse: data.circulatingNurse || '',
        assistantNurse: data.assistantNurse || '',
        operations: Array.isArray(data.operations) ? data.operations : [],
        woundClass: data.woundClass || 'I Clean',
        benefitScheme: data.benefitScheme || 'บัตรทอง (สปสช.)',
        timing: data.timing || 'in_hours',
        prepTime: data.prepTime || '',
        startTime: data.startTime || '',
        endTime: data.endTime || '',
        exitTime: data.exitTime || '',
        surgeryDurationMinutes: data.surgeryDurationMinutes || 0,
        serviceDurationMinutes: data.serviceDurationMinutes || 0,
        pathology: data.pathology || { status: 'not_sent', sentDate: '', specimenName: '', note: '' },
        followUp: data.followUp || {
          ssiResult: 'ไม่พบการติดเชื้อ',
          complication: 'ไม่พบภาวะแทรกซ้อน',
          note: '',
        },
        createdAt: toIsoTimestamp(data.createdAt),
        updatedAt: toIsoTimestamp(data.updatedAt),
        historyLog: Array.isArray(data.historyLog) ? data.historyLog : [],
      } as SurgeryCase;
    })
    .sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''));

  const categoriesWithOrder = categoriesSnap.docs.map(d => {
    cloudIds.categories.add(d.id);
    const data = d.data();
    return {
      order: typeof data.order === 'number' ? data.order : 0,
      category: {
        id: data.id || d.id,
        name: data.name || '',
        specialty: data.specialty || 'ศัลยกรรมทั่วไป',
        subtitle: data.subtitle || undefined,
        helperNote: data.helperNote || undefined,
        items: Array.isArray(data.items) ? data.items : [],
        subGroups: Array.isArray(data.subGroups) && data.subGroups.length > 0 ? data.subGroups : undefined,
      } as ProcedureCategory,
    };
  });
  const categories: ProcedureCategory[] = categoriesWithOrder
    .sort((a, b) => a.order - b.order)
    .map(entry => entry.category);

  const procedures: ProcedureMaster[] = proceduresSnap.docs.map(d => {
    cloudIds.procedures.add(d.id);
    const data = d.data();
    return {
      id: data.id || d.id,
      code: data.code || '',
      nameTh: data.nameTh || '',
      nameEn: data.nameEn || '',
      specialty: data.specialty || '',
      size: data.size === 'Minor' ? 'Minor' : 'Major',
      avgDurationMinutes: typeof data.avgDurationMinutes === 'number' ? data.avgDurationMinutes : 30,
      standardRoomCost: typeof data.standardRoomCost === 'number' ? data.standardRoomCost : 0,
      description: data.description || undefined,
    } as ProcedureMaster;
  });

  const incidents: IncidentFollowUp[] = incidentsSnap.docs.map(d => {
    cloudIds.incidents.add(d.id);
    const data = d.data();
    return {
      id: data.id || d.id,
      caseId: data.caseId || 'N/A',
      hn: data.hn || '-',
      patientName: data.patientName || '',
      eventDate: data.eventDate || '',
      eventType: data.eventType || 'OTHER',
      category: data.category,
      topic: data.topic,
      title: data.title || '',
      severity: data.severity || 'C',
      detail: data.detail || '',
      actionTaken: data.actionTaken || '',
      reporter: data.reporter || '',
      status: data.status || 'pending',
    } as IncidentFollowUp;
  });

  const directOperationEntries: DirectOperationEntry[] = directOpsSnap.docs.map(d => {
    cloudIds.directOperations.add(d.id);
    const data = d.data();
    return {
      id: data.id || d.id,
      fiscalYear: data.fiscalYear || '2570',
      monthIdx: typeof data.monthIdx === 'number' ? data.monthIdx : 0,
      opId: data.opId || '',
      opName: data.opName || '',
      specialty: data.specialty || '',
      hn: data.hn || '',
      count: typeof data.count === 'number' ? data.count : 1,
      createdAt: toIsoTimestamp(data.createdAt),
    } as DirectOperationEntry;
  });

  const customOperationItems: OperationItemDetail[] = customOpsSnap.docs.map(d => {
    cloudIds.customOperations.add(d.id);
    const data = d.data();
    const monthly = normalizeMonthly12(data.monthly);
    const computedTotal = monthly.reduce((sum, v) => sum + v, 0);
    return {
      id: data.id || d.id,
      name: data.name || '',
      specialty: data.specialty || 'ศัลยกรรมทั่วไป',
      category: data.category || undefined,
      subGroup: data.subGroup || undefined,
      indentLevel: data.indentLevel === 1 || data.indentLevel === 2 ? data.indentLevel : 0,
      isHeader: Boolean(data.isHeader),
      isTotal: Boolean(data.isTotal),
      monthly,
      total: typeof data.total === 'number' ? data.total : computedTotal,
    } as OperationItemDetail;
  });

  const operationManualAdjustments: Record<string, Record<string, number[]>> = {
    '2570': {},
    '2569': {},
  };
  adjustmentsSnap.docs.forEach(d => {
    cloudIds.opAdjustments.add(d.id);
    const data = d.data();
    const fy = data.fiscalYear === '2569' ? '2569' : '2570';
    if (data.opId) {
      operationManualAdjustments[fy][data.opId] = normalizeMonthly12(data.monthly);
    }
  });

  const operationTemplates: OperationTemplateItem[] = [];
  const genericTemplates: Record<GenericTemplateCategory, string[]> = {
    diagnosis: [],
    surgeon: [],
    nurse: [],
    pathology: [],
    benefit: [],
    specialty: [],
  };
  templatesSnap.docs.forEach(d => {
    cloudIds.templates.add(d.id);
    const data = d.data();
    if (data.kind === 'operation' && data.name) {
      operationTemplates.push({
        id: data.id || d.id,
        name: data.name,
        nameEn: data.nameEn || data.name,
        nameTh: data.nameTh || data.name,
        code: data.code || '',
        letter: data.letter || 'A',
        specialty: data.specialty || 'ศัลยกรรมทั่วไป',
        size: data.size === 'Minor' ? 'Minor' : 'Major',
        woundClass: data.woundClass || 'I Clean',
        isCustom: true,
        usedCount: typeof data.usedCount === 'number' ? data.usedCount : 1,
      });
    } else if (data.kind === 'generic' && data.category && data.text) {
      const cat = data.category as GenericTemplateCategory;
      if (genericTemplates[cat]) {
        genericTemplates[cat].push(data.text);
      }
    }
  });

  return {
    specialtiesList: Array.isArray(wsData.specialtiesList) ? wsData.specialtiesList : [],
    autoSave: typeof wsData.autoSave === 'boolean' ? wsData.autoSave : true,
    cases,
    categories,
    procedures,
    incidents,
    directOperationEntries,
    customOperationItems,
    operationManualAdjustments,
    operationTemplates,
    genericTemplates,
    cloudIds,
  };
};

export interface LiveCloudCallbacks {
  onWorkspace?: (data: { specialtiesList?: string[]; autoSave?: boolean }) => void;
  onCases?: (cases: SurgeryCase[], ids: Set<string>) => void;
  onCategories?: (categories: ProcedureCategory[], ids: Set<string>) => void;
  onProcedures?: (procedures: ProcedureMaster[], ids: Set<string>) => void;
  onIncidents?: (incidents: IncidentFollowUp[], ids: Set<string>) => void;
  onDirectOperations?: (entries: DirectOperationEntry[], ids: Set<string>) => void;
  onCustomOperations?: (items: OperationItemDetail[], ids: Set<string>) => void;
  onAdjustments?: (adjustments: Record<string, Record<string, number[]>>, ids: Set<string>) => void;
  onTemplates?: (
    operationTemplates: OperationTemplateItem[],
    genericTemplates: Record<GenericTemplateCategory, string[]>,
    ids: Set<string>
  ) => void;
}

/**
 * Subscribe to real-time Firestore updates across all user collections.
 * Strictly gated by caller on authReady && uid, bounded with limit(), and cleaned up on unmount.
 */
export const subscribeUserCloudData = (
  uid: string,
  callbacks: LiveCloudCallbacks
): (() => void) => {
  const unsubscribers: Array<() => void> = [];

  // 1. Workspace document
  const wsPath = `users/${uid}`;
  unsubscribers.push(
    onSnapshot(
      doc(db, 'users', uid),
      snap => {
        if (!snap.exists()) return;
        const data = snap.data();
        callbacks.onWorkspace?.({
          specialtiesList: Array.isArray(data.specialtiesList) ? data.specialtiesList : undefined,
          autoSave: typeof data.autoSave === 'boolean' ? data.autoSave : undefined,
        });
      },
      error => handleFirestoreError(error, OperationType.GET, wsPath)
    )
  );

  // 2. Cases
  const casesPath = `users/${uid}/cases`;
  unsubscribers.push(
    onSnapshot(
      query(collection(db, 'users', uid, 'cases'), where('ownerId', '==', uid), limit(500)),
      snap => {
        const ids = new Set<string>();
        const list: SurgeryCase[] = snap.docs
          .map(d => {
            ids.add(d.id);
            const data = d.data();
            return {
              id: data.id || d.id,
              date: data.date || '',
              hn: data.hn || '',
              patientName: data.patientName || '',
              age: typeof data.age === 'number' ? data.age : 0,
              patientType: data.patientType || 'IPD',
              patientServiceType: data.patientServiceType || 'General',
              preOpDiagnosis: data.preOpDiagnosis || '',
              postOpDiagnosis: data.postOpDiagnosis || '',
              specialty: data.specialty || 'ศัลยกรรมทั่วไป',
              operationSize: data.operationSize || 'Major',
              urgency: data.urgency || 'Elective',
              surgeon: data.surgeon || '',
              scrubNurse: data.scrubNurse || '',
              circulatingNurse: data.circulatingNurse || '',
              assistantNurse: data.assistantNurse || '',
              operations: Array.isArray(data.operations) ? data.operations : [],
              woundClass: data.woundClass || 'I Clean',
              benefitScheme: data.benefitScheme || 'บัตรทอง (สปสช.)',
              timing: data.timing || 'in_hours',
              prepTime: data.prepTime || '',
              startTime: data.startTime || '',
              endTime: data.endTime || '',
              exitTime: data.exitTime || '',
              surgeryDurationMinutes: data.surgeryDurationMinutes || 0,
              serviceDurationMinutes: data.serviceDurationMinutes || 0,
              pathology: data.pathology || { status: 'not_sent', sentDate: '', specimenName: '', note: '' },
              followUp: data.followUp || {
                ssiResult: 'ไม่พบการติดเชื้อ',
                complication: 'ไม่พบภาวะแทรกซ้อน',
                note: '',
              },
              createdAt: toIsoTimestamp(data.createdAt),
              updatedAt: toIsoTimestamp(data.updatedAt),
              historyLog: Array.isArray(data.historyLog) ? data.historyLog : [],
            } as SurgeryCase;
          })
          .sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''));
        callbacks.onCases?.(list, ids);
      },
      error => handleFirestoreError(error, OperationType.LIST, casesPath)
    )
  );

  // 3. Categories
  const categoriesPath = `users/${uid}/categories`;
  unsubscribers.push(
    onSnapshot(
      query(collection(db, 'users', uid, 'categories'), where('ownerId', '==', uid), limit(200)),
      snap => {
        const ids = new Set<string>();
        const list = snap.docs
          .map(d => {
            ids.add(d.id);
            const data = d.data();
            return {
              order: typeof data.order === 'number' ? data.order : 0,
              category: {
                id: data.id || d.id,
                name: data.name || '',
                specialty: data.specialty || 'ศัลยกรรมทั่วไป',
                subtitle: data.subtitle || undefined,
                helperNote: data.helperNote || undefined,
                items: Array.isArray(data.items) ? data.items : [],
                subGroups:
                  Array.isArray(data.subGroups) && data.subGroups.length > 0
                    ? data.subGroups
                    : undefined,
              } as ProcedureCategory,
            };
          })
          .sort((a, b) => a.order - b.order)
          .map(e => e.category);
        if (list.length > 0) {
          callbacks.onCategories?.(list, ids);
        }
      },
      error => handleFirestoreError(error, OperationType.LIST, categoriesPath)
    )
  );

  // 4. Procedures Master
  const proceduresPath = `users/${uid}/procedures`;
  unsubscribers.push(
    onSnapshot(
      query(collection(db, 'users', uid, 'procedures'), where('ownerId', '==', uid), limit(300)),
      snap => {
        const ids = new Set<string>();
        const list: ProcedureMaster[] = snap.docs.map(d => {
          ids.add(d.id);
          const data = d.data();
          return {
            id: data.id || d.id,
            code: data.code || '',
            nameTh: data.nameTh || '',
            nameEn: data.nameEn || '',
            specialty: data.specialty || '',
            size: data.size === 'Minor' ? 'Minor' : 'Major',
            avgDurationMinutes: typeof data.avgDurationMinutes === 'number' ? data.avgDurationMinutes : 30,
            standardRoomCost: typeof data.standardRoomCost === 'number' ? data.standardRoomCost : 0,
            description: data.description || undefined,
          } as ProcedureMaster;
        });
        if (list.length > 0) {
          callbacks.onProcedures?.(list, ids);
        }
      },
      error => handleFirestoreError(error, OperationType.LIST, proceduresPath)
    )
  );

  // 5. Incidents
  const incidentsPath = `users/${uid}/incidents`;
  unsubscribers.push(
    onSnapshot(
      query(collection(db, 'users', uid, 'incidents'), where('ownerId', '==', uid), limit(500)),
      snap => {
        const ids = new Set<string>();
        const list: IncidentFollowUp[] = snap.docs.map(d => {
          ids.add(d.id);
          const data = d.data();
          return {
            id: data.id || d.id,
            caseId: data.caseId || 'N/A',
            hn: data.hn || '-',
            patientName: data.patientName || '',
            eventDate: data.eventDate || '',
            eventType: data.eventType || 'OTHER',
            category: data.category,
            topic: data.topic,
            title: data.title || '',
            severity: data.severity || 'C',
            detail: data.detail || '',
            actionTaken: data.actionTaken || '',
            reporter: data.reporter || '',
            status: data.status || 'pending',
          } as IncidentFollowUp;
        });
        callbacks.onIncidents?.(list, ids);
      },
      error => handleFirestoreError(error, OperationType.LIST, incidentsPath)
    )
  );

  // 6. Direct Operations
  const directPath = `users/${uid}/directOperations`;
  unsubscribers.push(
    onSnapshot(
      query(collection(db, 'users', uid, 'directOperations'), where('ownerId', '==', uid), limit(500)),
      snap => {
        const ids = new Set<string>();
        const list: DirectOperationEntry[] = snap.docs.map(d => {
          ids.add(d.id);
          const data = d.data();
          return {
            id: data.id || d.id,
            fiscalYear: data.fiscalYear || '2570',
            monthIdx: typeof data.monthIdx === 'number' ? data.monthIdx : 0,
            opId: data.opId || '',
            opName: data.opName || '',
            specialty: data.specialty || '',
            hn: data.hn || '',
            count: typeof data.count === 'number' ? data.count : 1,
            createdAt: toIsoTimestamp(data.createdAt),
          } as DirectOperationEntry;
        });
        callbacks.onDirectOperations?.(list, ids);
      },
      error => handleFirestoreError(error, OperationType.LIST, directPath)
    )
  );

  // 7. Custom Operations
  const customOpsPath = `users/${uid}/customOperations`;
  unsubscribers.push(
    onSnapshot(
      query(collection(db, 'users', uid, 'customOperations'), where('ownerId', '==', uid), limit(300)),
      snap => {
        const ids = new Set<string>();
        const list: OperationItemDetail[] = snap.docs.map(d => {
          ids.add(d.id);
          const data = d.data();
          const monthly = normalizeMonthly12(data.monthly);
          const computedTotal = monthly.reduce((sum, v) => sum + v, 0);
          return {
            id: data.id || d.id,
            name: data.name || '',
            specialty: data.specialty || 'ศัลยกรรมทั่วไป',
            category: data.category || undefined,
            subGroup: data.subGroup || undefined,
            indentLevel: data.indentLevel === 1 || data.indentLevel === 2 ? data.indentLevel : 0,
            isHeader: Boolean(data.isHeader),
            isTotal: Boolean(data.isTotal),
            monthly,
            total: typeof data.total === 'number' ? data.total : computedTotal,
          } as OperationItemDetail;
        });
        callbacks.onCustomOperations?.(list, ids);
      },
      error => handleFirestoreError(error, OperationType.LIST, customOpsPath)
    )
  );

  // 8. Operation Monthly Adjustments
  const adjPath = `users/${uid}/opAdjustments`;
  unsubscribers.push(
    onSnapshot(
      query(collection(db, 'users', uid, 'opAdjustments'), where('ownerId', '==', uid), limit(500)),
      snap => {
        const ids = new Set<string>();
        const adjustments: Record<string, Record<string, number[]>> = { '2570': {}, '2569': {} };
        snap.docs.forEach(d => {
          ids.add(d.id);
          const data = d.data();
          const fy = data.fiscalYear === '2569' ? '2569' : '2570';
          if (data.opId) {
            adjustments[fy][data.opId] = normalizeMonthly12(data.monthly);
          }
        });
        callbacks.onAdjustments?.(adjustments, ids);
      },
      error => handleFirestoreError(error, OperationType.LIST, adjPath)
    )
  );

  // 9. User Templates
  const templatesPath = `users/${uid}/templates`;
  unsubscribers.push(
    onSnapshot(
      query(collection(db, 'users', uid, 'templates'), where('ownerId', '==', uid), limit(500)),
      snap => {
        const ids = new Set<string>();
        const operationTemplates: OperationTemplateItem[] = [];
        const genericTemplates: Record<GenericTemplateCategory, string[]> = {
          diagnosis: [],
          surgeon: [],
          nurse: [],
          pathology: [],
          benefit: [],
          specialty: [],
        };
        snap.docs.forEach(d => {
          ids.add(d.id);
          const data = d.data();
          if (data.kind === 'operation' && data.name) {
            operationTemplates.push({
              id: data.id || d.id,
              name: data.name,
              nameEn: data.nameEn || data.name,
              nameTh: data.nameTh || data.name,
              code: data.code || '',
              letter: data.letter || 'A',
              specialty: data.specialty || 'ศัลยกรรมทั่วไป',
              size: data.size === 'Minor' ? 'Minor' : 'Major',
              woundClass: data.woundClass || 'I Clean',
              isCustom: true,
              usedCount: typeof data.usedCount === 'number' ? data.usedCount : 1,
            });
          } else if (data.kind === 'generic' && data.category && data.text) {
            const cat = data.category as GenericTemplateCategory;
            if (genericTemplates[cat]) {
              genericTemplates[cat].push(data.text);
            }
          }
        });
        callbacks.onTemplates?.(operationTemplates, genericTemplates, ids);
      },
      error => handleFirestoreError(error, OperationType.LIST, templatesPath)
    )
  );

  return () => {
    unsubscribers.forEach(unsub => {
      try {
        unsub();
      } catch {
        // ignore
      }
    });
  };
};
