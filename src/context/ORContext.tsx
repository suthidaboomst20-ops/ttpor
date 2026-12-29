import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import {
  getRedirectResult,
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  signOut,
} from 'firebase/auth';
import { 
  SurgeryCase, 
  ProcedureMaster, 
  ProcedureCategory,
  ProcedureSubItem,
  IncidentFollowUp, 
  ActiveTab,
  DirectOperationEntry
} from '../types/or-types';
import { 
  INITIAL_CASES, 
  INITIAL_PROCEDURES, 
  INITIAL_INCIDENTS,
  INITIAL_PROCEDURE_CATEGORIES
} from '../data/mockData';
import { OperationItemDetail } from '../data/officialOperationsData2569';
import { getFiscalMonthIdx } from '../data/officialReportData2569';
import { findMatchingProcedureTargets } from '../data/operationProcedureSync';
import { templateStorage } from '../data/templateManager';
import { saveSnapshotToIndexedDB, loadSnapshotFromIndexedDB } from '../data/localBackupDb';
import { auth, googleProvider } from '../firebase';
import {
  batchCreateCasesCloud,
  batchDeleteSubDocs,
  batchSaveCategoriesCloud,
  CloudWorkspaceData,
  deleteCaseFromCloud,
  deleteCategoryFromCloud,
  deleteCustomOperationFromCloud,
  deleteDirectOperationFromCloud,
  deleteIncidentFromCloud,
  deleteOperationTemplateByNameFromCloud,
  deleteProcedureFromCloud,
  deleteTemplateFromCloud,
  ensureUserWorkspace,
  GenericTemplateCategory,
  loadAllUserCloudData,
  sanitizeDocId,
  saveCaseToCloud,
  saveCategoryToCloud,
  saveCustomOperationToCloud,
  saveDirectOperationToCloud,
  saveGenericTemplateToCloud,
  saveIncidentToCloud,
  saveOperationAdjustmentToCloud,
  saveOperationTemplateToCloud,
  saveProcedureToCloud,
  subscribeUserCloudData,
  updateWorkspaceSettingsCloud,
} from '../data/firestoreSync';

export interface CloudUserInfo {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
}

interface ORContextType {
  cases: SurgeryCase[];
  procedures: ProcedureMaster[];
  categories: ProcedureCategory[];
  specialtiesList: string[];
  incidents: IncidentFollowUp[];
  currentCase: SurgeryCase | null;
  setCurrentCase: (c: SurgeryCase | null) => void;
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  darkMode: boolean;
  toggleDarkMode: () => void;
  autoSave: boolean;
  setAutoSave: (val: boolean) => void;
  cloudUser: CloudUserInfo | null;
  authReady: boolean;
  cloudLoading: boolean;
  signInWithGoogle: () => Promise<void>;
  signOutFromCloud: () => Promise<void>;
  syncAllLocalToCloudNow: () => Promise<void>;
  saveCase: (caseData: SurgeryCase) => { success: boolean; id: string };
  autoSaveCaseDraft: (draftData: SurgeryCase, immediate?: boolean) => void;
  deleteCase: (id: string) => void;
  addMultipleCases: (newCases: SurgeryCase[]) => number;
  findCaseByIdOrHn: (query: string) => SurgeryCase | undefined;
  createNewCaseTemplate: () => SurgeryCase;
  addProcedure: (proc: ProcedureMaster) => void;
  updateProcedure: (proc: ProcedureMaster) => void;
  deleteProcedure: (id: string) => void;
  addCategory: (cat: ProcedureCategory) => void;
  updateCategory: (cat: ProcedureCategory) => void;
  deleteCategory: (id: string) => void;
  addSubItemToCategory: (categoryId: string, subItemName: string, subGroupId?: string) => void;
  updateSubItem: (categoryId: string, subItemId: string, newName: string) => void;
  deleteSubItem: (categoryId: string, subItemId: string) => void;
  addSpecialty: (specialtyName: string, silent?: boolean) => void;
  adjustSubItemCount: (categoryId: string, subItemId: string, delta: number, monthIdx?: number) => void;
  linkCaseToProcedure: (caseId: string, procedureFullName: string, procedureCode?: string) => void;
  unlinkCaseFromProcedure: (caseId: string, procedureFullName: string) => void;
  unlinkMultipleCasesFromProcedure: (caseIds: string[], procedureFullName: string) => void;
  addIncident: (incident: IncidentFollowUp) => void;
  updateIncident: (incident: IncidentFollowUp) => void;
  deleteIncident: (id: string) => void;
  clearAllDataForNewMonth: () => void;
  zeroAllCategoryCounts: () => void;
  resetToDefaultData: () => void;
  exportDataToJson: () => void;
  importBackupFromJson: (backupData: Record<string, any>) => { restoredCases: number; success: boolean };
  customOperationItems: OperationItemDetail[];
  operationManualAdjustments: Record<string, Record<string, number[]>>;
  directOperationEntries: DirectOperationEntry[];
  addCustomOperationItem: (item: OperationItemDetail) => void;
  deleteCustomOperationItem: (id: string) => void;
  setOperationMonthAdjustment: (fiscalYear: '2570' | '2569', opId: string, monthIdx: number, deltaValue: number) => void;
  addOperationMonthDelta: (fiscalYear: '2570' | '2569', opId: string, monthIdx: number, delta: number) => void;
  addDirectOperationEntry: (entry: Omit<DirectOperationEntry, 'id' | 'createdAt'>) => void;
  deleteDirectOperationEntry: (id: string) => void;
  notification: { message: string; type: 'success' | 'info' | 'error' } | null;
  showNotification: (message: string, type?: 'success' | 'info' | 'error') => void;
}

const ORContext = createContext<ORContextType | undefined>(undefined);

const LOCAL_STORAGE_KEYS = {
  CASES: 'tpp_or_cases_2570_ready',
  DRAFT_CASE: 'tpp_or_draft_case_2570',
  PROCEDURES: 'tpp_or_procedures_v2',
  CATEGORIES: 'tpp_or_categories_2570_zero_v1',
  SPECIALTIES: 'tpp_or_specialties_v3',
  INCIDENTS: 'tpp_or_incidents_2570_ready',
  DARK_MODE: 'tpp_or_dark_mode_v4',
  AUTO_SAVE: 'tpp_or_auto_save_v1',
  CUSTOM_OPS: 'tpp_or_custom_ops_v1',
  OP_ADJUSTMENTS: 'tpp_or_op_adjustments_v1',
  DIRECT_OP_ENTRIES: 'tpp_or_direct_op_entries_v1',
};

export const formatCaseId2570 = (num: number): string => {
  return `TPP-OR-2570-${String(num).padStart(2, '0')}`;
};

export const generateNextCaseId = (existingCases: SurgeryCase[]): string => {
  const usedNums = new Set<number>();
  existingCases.forEach(c => {
    const match = c.id?.trim().match(/^TPP-OR-2570-(\d+)$/);
    if (match) {
      const n = parseInt(match[1], 10);
      if (!isNaN(n) && n > 0) {
        usedNums.add(n);
      }
    }
  });

  // Ignore legacy random 3-digit outliers (e.g. 663) when starting a fresh sequential count
  const sequentialCap = Math.max(existingCases.length + 50, 99);
  let maxSeq = 0;
  usedNums.forEach(n => {
    if (n <= sequentialCap && n > maxSeq) {
      maxSeq = n;
    }
  });

  let nextNum = maxSeq + 1;
  while (usedNums.has(nextNum)) {
    nextNum++;
  }
  return formatCaseId2570(nextNum);
};

export const createEmptyCase = (existingCases: SurgeryCase[] = []): SurgeryCase => {
  const now = new Date();
  const dateStr = now.toISOString().split('T')[0];
  const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  const newId = generateNextCaseId(existingCases);

  return {
    id: newId,
    date: dateStr,
    hn: '',
    patientName: '',
    age: 0,
    patientType: 'IPD',
    patientServiceType: 'General',
    preOpDiagnosis: '',
    postOpDiagnosis: '',
    specialty: 'ศัลยกรรมทั่วไป',
    operationSize: 'Major',
    urgency: 'Elective',
    surgeon: '',
    scrubNurse: '',
    circulatingNurse: '',
    assistantNurse: '',
    operations: [
      {
        id: `op-${Date.now()}`,
        procedureCode: '',
        procedureName: '',
        note: ''
      }
    ],
    woundClass: 'I Clean',
    benefitScheme: 'บัตรทอง (สปสช.)',
    timing: 'in_hours',
    prepTime: `${dateStr}T${timeStr}`,
    startTime: `${dateStr}T${timeStr}`,
    endTime: `${dateStr}T${timeStr}`,
    exitTime: `${dateStr}T${timeStr}`,
    surgeryDurationMinutes: 0,
    serviceDurationMinutes: 0,
    pathology: {
      status: 'not_sent',
      sentDate: dateStr,
      specimenName: '',
      note: ''
    },
    followUp: {
      ssiResult: 'ไม่พบการติดเชื้อ',
      complication: 'ไม่พบภาวะแทรกซ้อน',
      note: ''
    },
    createdAt: now.toISOString(),
    updatedAt: now.toISOString(),
    historyLog: [
      {
        timestamp: `${dateStr} ${timeStr}`,
        action: 'สร้างเคสใหม่',
        detail: 'เริ่มต้นบันทึกข้อมูลเคส'
      }
    ]
  };
};

export const ORProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cases, setCases] = useState<SurgeryCase[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEYS.CASES);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
      // Fallback: recover any previously stored cases from older keys if main key is empty
      const fallbackKeys = ['tpp_or_cases_2570', 'tpp_or_cases_2570_clean', 'tpp_or_cases_v3'];
      for (const key of fallbackKeys) {
        const legacyRaw = localStorage.getItem(key);
        if (legacyRaw) {
          const legacyParsed = JSON.parse(legacyRaw);
          if (Array.isArray(legacyParsed) && legacyParsed.length > 0) {
            return legacyParsed;
          }
        }
      }
      return [];
    } catch {
      return [];
    }
  });

  const [procedures, setProcedures] = useState<ProcedureMaster[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEYS.PROCEDURES);
      return saved ? JSON.parse(saved) : INITIAL_PROCEDURES;
    } catch {
      return INITIAL_PROCEDURES;
    }
  });

  const [categories, setCategories] = useState<ProcedureCategory[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEYS.CATEGORIES);
      if (saved) {
        const parsed: ProcedureCategory[] = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
      return INITIAL_PROCEDURE_CATEGORIES;
    } catch {
      return INITIAL_PROCEDURE_CATEGORIES;
    }
  });

  const [specialtiesList, setSpecialtiesList] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEYS.SPECIALTIES);
      return saved ? JSON.parse(saved) : ['ศัลยกรรมทั่วไป', 'ระบบกระดูกและข้อ', 'จักษุ', 'นรีเวชกรรม', 'สูติกรรม', 'อื่น ๆ'];
    } catch {
      return ['ศัลยกรรมทั่วไป', 'ระบบกระดูกและข้อ', 'จักษุ', 'นรีเวชกรรม', 'สูติกรรม', 'อื่น ๆ'];
    }
  });

  const [incidents, setIncidents] = useState<IncidentFollowUp[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEYS.INCIDENTS);
      return saved ? JSON.parse(saved) : INITIAL_INCIDENTS;
    } catch {
      return INITIAL_INCIDENTS;
    }
  });

  const [customOperationItems, setCustomOperationItems] = useState<OperationItemDetail[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEYS.CUSTOM_OPS);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [operationManualAdjustments, setOperationManualAdjustments] = useState<Record<string, Record<string, number[]>>>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEYS.OP_ADJUSTMENTS);
      return saved ? JSON.parse(saved) : { '2570': {}, '2569': {} };
    } catch {
      return { '2570': {}, '2569': {} };
    }
  });

  const [directOperationEntries, setDirectOperationEntries] = useState<DirectOperationEntry[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEYS.DIRECT_OP_ENTRIES);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [currentCase, setCurrentCase] = useState<SurgeryCase | null>(() => {
    try {
      const draftRaw = localStorage.getItem(LOCAL_STORAGE_KEYS.DRAFT_CASE);
      if (draftRaw) {
        const draftParsed: SurgeryCase = JSON.parse(draftRaw);
        if (draftParsed && typeof draftParsed === 'object' && draftParsed.id) {
          return draftParsed;
        }
      }
    } catch {
      // Ignore draft parse error
    }
    return cases.length > 0 ? cases[0] : createEmptyCase(cases);
  });

  const [activeTab, setActiveTab] = useState<ActiveTab>('patient');

  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      localStorage.removeItem('tpp_or_dark_mode_v2');
      localStorage.removeItem('tpp_or_dark_mode_v1');
      const saved = localStorage.getItem(LOCAL_STORAGE_KEYS.DARK_MODE);
      if (saved !== null) return JSON.parse(saved);
      // Clean, bright eye-comforting pastel matcha theme as requested by user
      return false;
    } catch {
      return false;
    }
  });

  const [autoSaveState, setAutoSaveState] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEYS.AUTO_SAVE);
      return saved ? JSON.parse(saved) : true;
    } catch {
      return true;
    }
  });

  const [cloudUser, setCloudUser] = useState<CloudUserInfo | null>(null);
  const [authReady, setAuthReady] = useState<boolean>(false);
  const [cloudLoading, setCloudLoading] = useState<boolean>(false);
  const cloudUserRef = useRef<CloudUserInfo | null>(null);
  const cloudIdsRef = useRef<CloudWorkspaceData['cloudIds']>({
    cases: new Set(),
    categories: new Set(),
    procedures: new Set(),
    incidents: new Set(),
    directOperations: new Set(),
    customOperations: new Set(),
    opAdjustments: new Set(),
    templates: new Set(),
  });
  const draftCloudTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastCloudDraftSigRef = useRef<string>('');
  const liveUnsubRef = useRef<(() => void) | null>(null);
  const pendingCloudTasksRef = useRef<Array<(uid: string) => Promise<unknown>>>([]);
  const autoSignInAttemptedRef = useRef<boolean>(false);
  const signingInRef = useRef<boolean>(false);
  const latestLocalStateRef = useRef({
    cases,
    categories,
    procedures,
    specialtiesList,
    incidents,
    customOperationItems,
    operationManualAdjustments,
    directOperationEntries,
    autoSave: autoSaveState,
  });

  latestLocalStateRef.current = {
    cases,
    categories,
    procedures,
    specialtiesList,
    incidents,
    customOperationItems,
    operationManualAdjustments,
    directOperationEntries,
    autoSave: autoSaveState,
  };

  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'info' | 'error' } | null>(null);

  const showNotification = (message: string, type: 'success' | 'info' | 'error' = 'success') => {
    setNotification({ message, type });
    setTimeout(() => {
      setNotification(prev => (prev?.message === message ? null : prev));
    }, 4000);
  };

  const runGoogleSignIn = async (isAutoTrigger: boolean) => {
    if (signingInRef.current || cloudUserRef.current?.uid) return;
    signingInRef.current = true;
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err: any) {
      if (err?.code === 'auth/popup-closed-by-user' || err?.code === 'auth/cancelled-popup-request') {
        if (isAutoTrigger) {
          showNotification(
            'บันทึกข้อมูลไว้ในเครื่องแล้ว กด "เข้าสู่ระบบ Google" เพื่อซิงค์ขึ้น Firebase Firestore',
            'info'
          );
        }
        return;
      }
      if (err?.code === 'auth/popup-blocked') {
        try {
          await signInWithRedirect(auth, googleProvider);
          return;
        } catch (redirectErr) {
          console.error('Google redirect sign-in failed:', redirectErr);
        }
      }
      if (err?.code === 'auth/unauthorized-domain') {
        const host = typeof window !== 'undefined' ? window.location.hostname : '';
        showNotification(
          `โดเมน ${host} ยังไม่ได้รับอนุญาตใน Firebase Auth กรุณาเพิ่มโดเมนนี้ใน Firebase Console > Authentication > Settings > Authorized domains`,
          'error'
        );
        return;
      }
      console.error('Google sign-in failed:', err);
      showNotification('ไม่สามารถเข้าสู่ระบบ Google ได้ กรุณาลองใหม่อีกครั้ง', 'error');
    } finally {
      signingInRef.current = false;
    }
  };

  const signInWithGoogle = async () => {
    await runGoogleSignIn(false);
  };

  const runCloudWrite = (
    task: (uid: string) => Promise<unknown>,
    autoConnect = true
  ) => {
    const uid = cloudUserRef.current?.uid;
    if (!uid) {
      if (pendingCloudTasksRef.current.length < 100) {
        pendingCloudTasksRef.current.push(task);
      }
      if (autoConnect && !autoSignInAttemptedRef.current) {
        autoSignInAttemptedRef.current = true;
        showNotification('กำลังเชื่อมต่อ Firebase Firestore อัตโนมัติเพื่อบันทึกข้อมูล...', 'info');
        void runGoogleSignIn(true);
      }
      return;
    }
    task(uid).catch(err => {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.includes('Quota exceeded')) {
        showNotification('โควต้าฐานข้อมูลวันนี้เต็มแล้ว กรุณาลองใหม่ในวันถัดไป', 'error');
      } else {
        console.error('Cloud sync error:', err);
      }
    });
  };

  const autoSave = autoSaveState;
  const setAutoSave = (val: boolean) => {
    setAutoSaveState(val);
    runCloudWrite(uid => updateWorkspaceSettingsCloud(uid, { autoSave: val }), false);
  };

  const signOutFromCloud = async () => {
    try {
      pendingCloudTasksRef.current = [];
      autoSignInAttemptedRef.current = false;
      await signOut(auth);
      showNotification('ออกจากระบบคลาวด์แล้ว', 'info');
    } catch (err) {
      console.error('Sign-out failed:', err);
    }
  };

  const syncAllLocalToCloudNow = async () => {
    const uid = cloudUserRef.current?.uid;
    if (!uid) {
      showNotification('กรุณาเข้าสู่ระบบ Google เพื่อบันทึกและซิงค์ข้อมูลขึ้น Firebase Firestore', 'info');
      return;
    }

    setCloudLoading(true);
    try {
      const snapshot = latestLocalStateRef.current;
      await ensureUserWorkspace(
        uid,
        cloudUserRef.current?.displayName || cloudUserRef.current?.email || 'เจ้าหน้าที่ห้องผ่าตัด',
        snapshot.specialtiesList,
        snapshot.autoSave
      );

      const tasks: Promise<unknown>[] = [
        updateWorkspaceSettingsCloud(uid, {
          specialtiesList: snapshot.specialtiesList,
          autoSave: snapshot.autoSave,
        }),
      ];

      if (snapshot.cases.length > 0) {
        tasks.push(batchCreateCasesCloud(uid, snapshot.cases, cloudIdsRef.current.cases));
      }
      if (snapshot.categories.length > 0) {
        tasks.push(batchSaveCategoriesCloud(uid, snapshot.categories, cloudIdsRef.current.categories));
      }
      snapshot.procedures.forEach(proc => {
        tasks.push(saveProcedureToCloud(uid, proc, cloudIdsRef.current.procedures));
      });
      snapshot.incidents.forEach(inc => {
        tasks.push(saveIncidentToCloud(uid, inc, cloudIdsRef.current.incidents));
      });
      snapshot.directOperationEntries.forEach(entry => {
        tasks.push(saveDirectOperationToCloud(uid, entry, cloudIdsRef.current.directOperations));
      });
      snapshot.customOperationItems.forEach(item => {
        tasks.push(saveCustomOperationToCloud(uid, item, cloudIdsRef.current.customOperations));
      });
      (['2570', '2569'] as const).forEach(fy => {
        const yearMap = snapshot.operationManualAdjustments[fy] || {};
        Object.entries(yearMap).forEach(([opId, arr]) => {
          if (Array.isArray(arr)) {
            tasks.push(
              saveOperationAdjustmentToCloud(uid, fy, opId, arr, cloudIdsRef.current.opAdjustments)
            );
          }
        });
      });

      const localCustomTemplates = templateStorage.getCustomOnlyData();
      localCustomTemplates.operations.forEach(opTmpl => {
        tasks.push(saveOperationTemplateToCloud(uid, opTmpl, cloudIdsRef.current.templates));
      });
      (Object.keys(localCustomTemplates.generic) as GenericTemplateCategory[]).forEach(cat => {
        localCustomTemplates.generic[cat].forEach(val => {
          tasks.push(saveGenericTemplateToCloud(uid, cat, val, cloudIdsRef.current.templates));
        });
      });

      await Promise.all(tasks);
      showNotification('ซิงค์ข้อมูลทุกฟังก์ชั่นขึ้น Firebase Firestore เรียบร้อยแล้ว', 'success');
    } catch (err) {
      console.error('Manual cloud sync failed:', err);
      showNotification('ไม่สามารถซิงค์ข้อมูลขึ้นคลาวด์ได้ครบถ้วน กรุณาลองใหม่อีกครั้ง', 'error');
    } finally {
      setCloudLoading(false);
    }
  };

  // Subscribe to Firebase Auth & hydrate/sync all workspace data in real time from Firestore
  useEffect(() => {
    let mounted = true;
    const unsubscribe = onAuthStateChanged(auth, async fbUser => {
      if (!mounted) return;

      // Detach any previous real-time Firestore listeners before switching auth state
      if (liveUnsubRef.current) {
        liveUnsubRef.current();
        liveUnsubRef.current = null;
      }

      if (!fbUser) {
        cloudUserRef.current = null;
        setCloudUser(null);
        setAuthReady(true);
        setCloudLoading(false);
        return;
      }

      const info: CloudUserInfo = {
        uid: fbUser.uid,
        email: fbUser.email,
        displayName: fbUser.displayName,
        photoURL: fbUser.photoURL,
      };
      cloudUserRef.current = info;
      setCloudUser(info);
      setAuthReady(true);
      setCloudLoading(true);

      try {
        const snapshot = latestLocalStateRef.current;
        await ensureUserWorkspace(
          fbUser.uid,
          fbUser.displayName || fbUser.email || 'เจ้าหน้าที่ห้องผ่าตัด',
          snapshot.specialtiesList,
          snapshot.autoSave
        );

        const cloud = await loadAllUserCloudData(fbUser.uid);
        if (!mounted || cloudUserRef.current?.uid !== fbUser.uid) return;
        cloudIdsRef.current = cloud.cloudIds;

        // 1. Merge Cases (preserve any locally entered cases not yet in cloud)
        const unsyncedLocalCases = snapshot.cases
          .filter(c => !cloud.cloudIds.cases.has(sanitizeDocId(c.id, 'TPP-OR-2570')))
          .map(c => ({ ...c, id: sanitizeDocId(c.id, 'TPP-OR-2570') }));
        const mergedCases = [...unsyncedLocalCases, ...cloud.cases].sort((a, b) =>
          (b.updatedAt || '').localeCompare(a.updatedAt || '')
        );
        if (unsyncedLocalCases.length > 0) {
          await batchCreateCasesCloud(fbUser.uid, unsyncedLocalCases, cloudIdsRef.current.cases);
        }
        if (mergedCases.length > 0) {
          setCases(mergedCases);
          setCurrentCase(prev => {
            const hasPrevContent = Boolean(
              prev && (prev.hn?.trim() || prev.patientName?.trim() || prev.operations?.some(o => o.procedureName?.trim()))
            );
            if (hasPrevContent && prev) {
              const matched = mergedCases.find(c => c.id === prev.id);
              return matched || prev;
            }
            return mergedCases[0];
          });
        }

        // 2. Sync Categories (preserving exact order index)
        if (cloud.categories.length > 0) {
          const unsyncedLocalCats = snapshot.categories.filter(
            cat => !cloud.cloudIds.categories.has(sanitizeDocId(cat.id, 'cat'))
          );
          const mergedCats = [...cloud.categories, ...unsyncedLocalCats];
          if (unsyncedLocalCats.length > 0) {
            await batchSaveCategoriesCloud(fbUser.uid, mergedCats, cloudIdsRef.current.categories);
          }
          setCategories(mergedCats);
        } else if (snapshot.categories.length > 0) {
          await batchSaveCategoriesCloud(fbUser.uid, snapshot.categories, cloudIdsRef.current.categories);
        }

        // 3. Sync Procedures Master (merge unsynced local procedures if any)
        if (cloud.procedures.length > 0) {
          const unsyncedLocalProcs = snapshot.procedures.filter(
            p => !cloud.cloudIds.procedures.has(sanitizeDocId(p.id, 'proc'))
          );
          if (unsyncedLocalProcs.length > 0) {
            await Promise.all(
              unsyncedLocalProcs.map(p =>
                saveProcedureToCloud(fbUser.uid, p, cloudIdsRef.current.procedures)
              )
            );
          }
          setProcedures([...cloud.procedures, ...unsyncedLocalProcs]);
        } else if (snapshot.procedures.length > 0) {
          await Promise.all(
            snapshot.procedures.map(p =>
              saveProcedureToCloud(fbUser.uid, p, cloudIdsRef.current.procedures)
            )
          );
        }

        // 4. Merge Incidents
        const unsyncedLocalIncidents = snapshot.incidents.filter(
          inc => !cloud.cloudIds.incidents.has(sanitizeDocId(inc.id, 'INC'))
        );
        if (unsyncedLocalIncidents.length > 0) {
          await Promise.all(
            unsyncedLocalIncidents.map(inc =>
              saveIncidentToCloud(fbUser.uid, inc, cloudIdsRef.current.incidents)
            )
          );
        }
        if (cloud.incidents.length > 0 || unsyncedLocalIncidents.length > 0) {
          setIncidents([...unsyncedLocalIncidents, ...cloud.incidents]);
        }

        // 5. Merge Direct Operation Entries
        const unsyncedDirect = snapshot.directOperationEntries.filter(
          entry => !cloud.cloudIds.directOperations.has(sanitizeDocId(entry.id, 'op_hn'))
        );
        if (unsyncedDirect.length > 0) {
          await Promise.all(
            unsyncedDirect.map(entry =>
              saveDirectOperationToCloud(fbUser.uid, entry, cloudIdsRef.current.directOperations)
            )
          );
        }
        if (cloud.directOperationEntries.length > 0 || unsyncedDirect.length > 0) {
          setDirectOperationEntries([...unsyncedDirect, ...cloud.directOperationEntries]);
        }

        // 6. Merge Custom Operations
        const unsyncedCustomOps = snapshot.customOperationItems.filter(
          item => !cloud.cloudIds.customOperations.has(sanitizeDocId(item.id, 'custom_op'))
        );
        if (unsyncedCustomOps.length > 0) {
          await Promise.all(
            unsyncedCustomOps.map(item =>
              saveCustomOperationToCloud(fbUser.uid, item, cloudIdsRef.current.customOperations)
            )
          );
        }
        if (cloud.customOperationItems.length > 0 || unsyncedCustomOps.length > 0) {
          setCustomOperationItems([...cloud.customOperationItems, ...unsyncedCustomOps]);
        }

        // 7. Merge Operation Adjustments
        const mergedAdjustments: Record<string, Record<string, number[]>> = {
          '2570': { ...(cloud.operationManualAdjustments['2570'] || {}) },
          '2569': { ...(cloud.operationManualAdjustments['2569'] || {}) },
        };
        const adjUploads: Promise<void>[] = [];
        (['2570', '2569'] as const).forEach(fy => {
          const localYearMap = snapshot.operationManualAdjustments[fy] || {};
          Object.entries(localYearMap).forEach(([opId, arr]) => {
            const adjKey = sanitizeDocId(`${fy}_${opId}`, 'adj');
            if (!cloud.cloudIds.opAdjustments.has(adjKey) && Array.isArray(arr) && arr.some(v => v !== 0)) {
              mergedAdjustments[fy][opId] = arr;
              adjUploads.push(
                saveOperationAdjustmentToCloud(fbUser.uid, fy, opId, arr, cloudIdsRef.current.opAdjustments)
              );
            }
          });
        });
        if (adjUploads.length > 0) {
          await Promise.all(adjUploads);
        }
        setOperationManualAdjustments(mergedAdjustments);

        // 8. Merge Specialties & AutoSave preference
        const mergedSpecs = Array.from(
          new Set([...(cloud.specialtiesList || []), ...snapshot.specialtiesList])
        ).filter(Boolean);
        if (mergedSpecs.length > 0) {
          setSpecialtiesList(mergedSpecs);
          if (mergedSpecs.length > (cloud.specialtiesList || []).length) {
            await updateWorkspaceSettingsCloud(fbUser.uid, { specialtiesList: mergedSpecs });
          }
        }
        setAutoSaveState(cloud.autoSave);

        // 9. Merge Custom Templates (operations + generic) both ways
        templateStorage.mergeFromCloud(cloud.operationTemplates, cloud.genericTemplates);
        const localCustomTemplates = templateStorage.getCustomOnlyData();
        const templateUploads: Promise<void>[] = [];
        localCustomTemplates.operations.forEach(opTmpl => {
          const docId = sanitizeDocId(`op_${opTmpl.name.toLowerCase()}`, 'tmpl_op');
          if (!cloudIdsRef.current.templates.has(docId)) {
            templateUploads.push(
              saveOperationTemplateToCloud(fbUser.uid, opTmpl, cloudIdsRef.current.templates)
            );
          }
        });
        (Object.keys(localCustomTemplates.generic) as GenericTemplateCategory[]).forEach(cat => {
          localCustomTemplates.generic[cat].forEach(val => {
            const docId = sanitizeDocId(`gen_${cat}_${val.toLowerCase()}`, 'tmpl_gen');
            if (!cloudIdsRef.current.templates.has(docId)) {
              templateUploads.push(
                saveGenericTemplateToCloud(fbUser.uid, cat, val, cloudIdsRef.current.templates)
              );
            }
          });
        });
        if (templateUploads.length > 0) {
          await Promise.all(templateUploads);
        }

        // 9.5 Flush any pending write tasks queued right before automatic Firebase sign-in completed
        if (pendingCloudTasksRef.current.length > 0) {
          const queued = pendingCloudTasksRef.current.splice(0, pendingCloudTasksRef.current.length);
          for (const queuedTask of queued) {
            try {
              await queuedTask(fbUser.uid);
            } catch (queuedErr) {
              console.error('Queued cloud sync task failed:', queuedErr);
            }
          }
        }

        // 10. Attach real-time onSnapshot listeners across all 9 Firestore paths (read-only, never write back inside callbacks)
        if (mounted && cloudUserRef.current?.uid === fbUser.uid) {
          liveUnsubRef.current = subscribeUserCloudData(fbUser.uid, {
            onWorkspace: ws => {
              if (ws.specialtiesList && ws.specialtiesList.length > 0) {
                setSpecialtiesList(ws.specialtiesList);
              }
              if (typeof ws.autoSave === 'boolean') {
                setAutoSaveState(ws.autoSave);
              }
            },
            onCases: (liveCases, ids) => {
              cloudIdsRef.current.cases = ids;
              setCases(liveCases);
            },
            onCategories: (liveCats, ids) => {
              cloudIdsRef.current.categories = ids;
              setCategories(liveCats);
            },
            onProcedures: (liveProcs, ids) => {
              cloudIdsRef.current.procedures = ids;
              setProcedures(liveProcs);
            },
            onIncidents: (liveIncidents, ids) => {
              cloudIdsRef.current.incidents = ids;
              setIncidents(liveIncidents);
            },
            onDirectOperations: (liveDirect, ids) => {
              cloudIdsRef.current.directOperations = ids;
              setDirectOperationEntries(liveDirect);
            },
            onCustomOperations: (liveCustomOps, ids) => {
              cloudIdsRef.current.customOperations = ids;
              setCustomOperationItems(liveCustomOps);
            },
            onAdjustments: (liveAdj, ids) => {
              cloudIdsRef.current.opAdjustments = ids;
              setOperationManualAdjustments(liveAdj);
            },
            onTemplates: (opTemplates, genTemplates, ids) => {
              cloudIdsRef.current.templates = ids;
              templateStorage.mergeFromCloud(opTemplates, genTemplates);
            },
          });
        }

        showNotification('เชื่อมต่อฐานข้อมูล Firebase Firestore สำเร็จ ทุกฟังก์ชั่นบันทึกและซิงค์อัตโนมัติแล้ว', 'success');
      } catch (err) {
        console.error('Failed to sync cloud workspace:', err);
        showNotification('เชื่อมต่อฐานข้อมูล Firebase ไม่สมบูรณ์ กรุณาลองใหม่อีกครั้ง', 'error');
      } finally {
        if (mounted) setCloudLoading(false);
      }
    });

    // Resolve redirect-based Google Sign-In result if popup was blocked
    getRedirectResult(auth).catch(err => {
      if (err?.code === 'auth/unauthorized-domain') {
        const host = typeof window !== 'undefined' ? window.location.hostname : '';
        showNotification(
          `โดเมน ${host} ยังไม่ได้รับอนุญาตใน Firebase Auth กรุณาเพิ่มโดเมนนี้ใน Firebase Console > Authentication > Settings > Authorized domains`,
          'error'
        );
      }
    });

    return () => {
      mounted = false;
      if (liveUnsubRef.current) {
        liveUnsubRef.current();
        liveUnsubRef.current = null;
      }
      if (draftCloudTimerRef.current) {
        clearTimeout(draftCloudTimerRef.current);
        draftCloudTimerRef.current = null;
      }
      unsubscribe();
    };
  }, []);

  // Sync any newly added/locked/deleted custom templates directly to Firestore
  useEffect(() => {
    return templateStorage.subscribe(event => {
      if (event.type === 'cloud_merged') return;
      const uid = cloudUserRef.current?.uid;
      if (!uid) return;
      if (event.type === 'operation_save') {
        runCloudWrite(u => saveOperationTemplateToCloud(u, event.item, cloudIdsRef.current.templates));
      } else if (event.type === 'generic_save') {
        runCloudWrite(u =>
          saveGenericTemplateToCloud(u, event.category, event.value, cloudIdsRef.current.templates)
        );
      } else if (event.type === 'operation_delete') {
        if (event.name) {
          runCloudWrite(u =>
            deleteOperationTemplateByNameFromCloud(u, event.name!, cloudIdsRef.current.templates)
          );
        } else {
          runCloudWrite(u => deleteTemplateFromCloud(u, event.id, cloudIdsRef.current.templates));
        }
      }
    });
  }, []);

  // Sync to local storage
  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEYS.CASES, JSON.stringify(cases));
    } catch (e) {
      console.error('Failed to save cases to localStorage', e);
    }
  }, [cases]);

  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEYS.PROCEDURES, JSON.stringify(procedures));
    } catch (e) {
      console.error('Failed to save procedures to localStorage', e);
    }
  }, [procedures]);

  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEYS.INCIDENTS, JSON.stringify(incidents));
    } catch (e) {
      console.error('Failed to save incidents to localStorage', e);
    }
  }, [incidents]);

  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEYS.DARK_MODE, JSON.stringify(darkMode));
    } catch (e) {
      console.error(e);
    }
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEYS.AUTO_SAVE, JSON.stringify(autoSave));
    } catch (e) {
      console.error(e);
    }
  }, [autoSave]);

  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEYS.CUSTOM_OPS, JSON.stringify(customOperationItems));
    } catch (e) {
      console.error('Failed to save custom operations', e);
    }
  }, [customOperationItems]);

  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEYS.OP_ADJUSTMENTS, JSON.stringify(operationManualAdjustments));
    } catch (e) {
      console.error('Failed to save operation adjustments', e);
    }
  }, [operationManualAdjustments]);

  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEYS.DIRECT_OP_ENTRIES, JSON.stringify(directOperationEntries));
    } catch (e) {
      console.error('Failed to save direct operation entries', e);
    }
  }, [directOperationEntries]);

  const [isHydratedFromBackup, setIsHydratedFromBackup] = useState(false);

  // Auto-recover from IndexedDB mirror if localStorage was wiped on this browser
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const existingLocalCasesRaw = localStorage.getItem(LOCAL_STORAGE_KEYS.CASES);
        const existingLocalCases = existingLocalCasesRaw ? JSON.parse(existingLocalCasesRaw) : [];
        if (!Array.isArray(existingLocalCases) || existingLocalCases.length === 0) {
          const snap = await loadSnapshotFromIndexedDB();
          if (active && snap) {
            if (Array.isArray(snap.cases) && snap.cases.length > 0) {
              setCases(snap.cases);
              setCurrentCase(snap.draftCase || snap.cases[0]);
            } else if (snap.draftCase && snap.draftCase.id) {
              setCurrentCase(snap.draftCase);
            }
            if (Array.isArray(snap.incidents) && snap.incidents.length > 0) {
              setIncidents(snap.incidents);
            }
            if (Array.isArray(snap.customOperationItems) && snap.customOperationItems.length > 0) {
              setCustomOperationItems(snap.customOperationItems);
            }
            if (Array.isArray(snap.directOperationEntries) && snap.directOperationEntries.length > 0) {
              setDirectOperationEntries(snap.directOperationEntries);
            }
          }
        }
      } catch {
        // Ignore IndexedDB errors
      } finally {
        if (active) setIsHydratedFromBackup(true);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  // Persist current draft to localStorage so switching tabs or refreshing never loses typed fields
  useEffect(() => {
    try {
      if (currentCase) {
        localStorage.setItem(LOCAL_STORAGE_KEYS.DRAFT_CASE, JSON.stringify(currentCase));
      } else {
        localStorage.removeItem(LOCAL_STORAGE_KEYS.DRAFT_CASE);
      }
    } catch (e) {
      console.error('Failed to save draft case to localStorage', e);
    }
  }, [currentCase]);

  // Mirror full state snapshot to IndexedDB (debounced) for extra resilience
  useEffect(() => {
    if (!isHydratedFromBackup) return;
    const timer = setTimeout(() => {
      saveSnapshotToIndexedDB({
        updatedAt: new Date().toISOString(),
        cases,
        categories,
        specialtiesList,
        incidents,
        customOperationItems,
        operationManualAdjustments,
        directOperationEntries,
        draftCase: currentCase
      });
    }, 500);
    return () => clearTimeout(timer);
  }, [
    isHydratedFromBackup,
    cases,
    categories,
    specialtiesList,
    incidents,
    customOperationItems,
    operationManualAdjustments,
    directOperationEntries,
    currentCase
  ]);

  const toggleDarkMode = () => {
    setDarkMode(prev => !prev);
  };

  const createNewCaseTemplate = () => {
    const newCase = createEmptyCase(cases);
    setCurrentCase(newCase);
    return newCase;
  };

  // Real auto-save for typed draft: preserves formData locally and syncs to Firestore (debounced 1.5s, or immediate on unmount/tab switch)
  const autoSaveCaseDraft = (draftData: SurgeryCase, immediate = false) => {
    setCurrentCase(draftData);
    try {
      localStorage.setItem(LOCAL_STORAGE_KEYS.DRAFT_CASE, JSON.stringify(draftData));
    } catch {
      // ignore
    }

    if (!autoSave) return;

    const hasMeaningfulData = Boolean(
      draftData.hn?.trim() ||
      draftData.patientName?.trim() ||
      draftData.preOpDiagnosis?.trim() ||
      draftData.postOpDiagnosis?.trim() ||
      draftData.surgeon?.trim() ||
      draftData.operations?.some(op => op.procedureName?.trim())
    );
    if (!hasMeaningfulData) return;

    const nowIso = new Date().toISOString();
    const safeId = sanitizeDocId(draftData.id, 'TPP-OR-2570');
    const caseToPersist: SurgeryCase = {
      ...draftData,
      id: safeId,
      createdAt: draftData.createdAt || nowIso,
      updatedAt: nowIso
    };

    setCases(prev => {
      const idx = prev.findIndex(c => c.id === safeId || c.id === draftData.id);
      if (idx >= 0) {
        const updated = [...prev];
        updated[idx] = {
          ...prev[idx],
          ...caseToPersist
        };
        return updated;
      }
      return [caseToPersist, ...prev];
    });

    if (cloudUserRef.current?.uid) {
      const { updatedAt: _u, createdAt: _c, ...sigBody } = caseToPersist;
      const sig = JSON.stringify(sigBody);
      if (sig === lastCloudDraftSigRef.current) return;

      if (draftCloudTimerRef.current) {
        clearTimeout(draftCloudTimerRef.current);
        draftCloudTimerRef.current = null;
      }

      if (immediate) {
        lastCloudDraftSigRef.current = sig;
        runCloudWrite(uid => saveCaseToCloud(uid, caseToPersist, cloudIdsRef.current.cases));
      } else {
        draftCloudTimerRef.current = setTimeout(() => {
          draftCloudTimerRef.current = null;
          if (sig === lastCloudDraftSigRef.current) return;
          lastCloudDraftSigRef.current = sig;
          runCloudWrite(uid => saveCaseToCloud(uid, caseToPersist, cloudIdsRef.current.cases));
        }, 1500);
      }
    }
  };

  const findCaseByIdOrHn = (query: string): SurgeryCase | undefined => {
    const q = query.trim().toLowerCase();
    if (!q) return undefined;
    return cases.find(c => 
      c.id.toLowerCase() === q || 
      c.hn.toLowerCase() === q || 
      c.id.toLowerCase().includes(q) || 
      c.hn.toLowerCase().includes(q)
    );
  };

  const saveCase = (caseData: SurgeryCase): { success: boolean; id: string } => {
    const now = new Date();
    const dateStr = now.toISOString().split('T')[0];
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const safeId = sanitizeDocId(caseData.id, 'TPP-OR-2570');
    const normalizedInput: SurgeryCase = { ...caseData, id: safeId };

    const currentCases = latestLocalStateRef.current.cases;
    const existingIdx = currentCases.findIndex(c => c.id === safeId || c.id === caseData.id);
    const cloudSuffix = cloudUserRef.current ? ' • บันทึกลง Firebase แล้ว' : '';

    let updatedList: SurgeryCase[];
    let persistedCase: SurgeryCase;
    if (existingIdx >= 0) {
      const existing = currentCases[existingIdx];
      const newHistory = [
        ...(existing.historyLog || []),
        {
          timestamp: `${dateStr} ${timeStr}`,
          action: 'แก้ไขข้อมูลเคส',
          detail: `อัปเดตข้อมูลผู้ป่วยและหัตถการ (${normalizedInput.patientName || 'ไม่ระบุชื่อ'})`
        }
      ];

      const updatedCase: SurgeryCase = {
        ...normalizedInput,
        updatedAt: now.toISOString(),
        historyLog: newHistory
      };

      const linkedProcNames = Array.from(
        new Set(
          (normalizedInput.operations || []).flatMap(op =>
            findMatchingProcedureTargets(op.procedureName, categories, normalizedInput.specialty).map(m => m.fullName)
          )
        )
      );
      const linkSuffix =
        linkedProcNames.length > 0
          ? ` • ลิงค์เข้าหัตถการ (${linkedProcNames.slice(0, 2).join(', ')})`
          : '';

      persistedCase = updatedCase;
      updatedList = [...currentCases];
      updatedList[existingIdx] = updatedCase;
      setCurrentCase(updatedCase);
      showNotification(`บันทึกการแก้ไขเคส ${safeId} เรียบร้อยแล้ว${linkSuffix}${cloudSuffix}`, 'success');
    } else {
      const newCase: SurgeryCase = {
        ...normalizedInput,
        createdAt: now.toISOString(),
        updatedAt: now.toISOString(),
        historyLog: [
          {
            timestamp: `${dateStr} ${timeStr}`,
            action: 'สร้างเคสใหม่',
            detail: `บันทึกข้อมูลเคสเริ่มต้น (${normalizedInput.patientName || 'ไม่ระบุชื่อ'})`
          }
        ]
      };
      const linkedProcNames = Array.from(
        new Set(
          (normalizedInput.operations || []).flatMap(op =>
            findMatchingProcedureTargets(op.procedureName, categories, normalizedInput.specialty).map(m => m.fullName)
          )
        )
      );
      const linkSuffix =
        linkedProcNames.length > 0
          ? ` • ลิงค์เข้าหัตถการ (${linkedProcNames.slice(0, 2).join(', ')})`
          : '';

      persistedCase = newCase;
      updatedList = [newCase, ...currentCases];
      setCurrentCase(newCase);
      showNotification(`เพิ่มเคสใหม่ ${safeId} สำเร็จ${linkSuffix}${cloudSuffix}`, 'success');
    }

    setCases(updatedList);
    if (draftCloudTimerRef.current) {
      clearTimeout(draftCloudTimerRef.current);
      draftCloudTimerRef.current = null;
    }
    const { updatedAt: _u, createdAt: _c, ...sigBody } = persistedCase;
    lastCloudDraftSigRef.current = JSON.stringify(sigBody);
    runCloudWrite(uid => saveCaseToCloud(uid, persistedCase, cloudIdsRef.current.cases));

    // Sync typed specialty into specialtiesList & specialty templates (outside React state updater)
    const cleanSpecialty = normalizedInput.specialty?.trim();
    if (cleanSpecialty) {
      templateStorage.lockGenericTemplate('specialty', cleanSpecialty);
      const currentSpecs = latestLocalStateRef.current.specialtiesList;
      if (!currentSpecs.some(s => s.trim().toLowerCase() === cleanSpecialty.toLowerCase())) {
        const nextSpecs = [...currentSpecs, cleanSpecialty];
        setSpecialtiesList(nextSpecs);
        runCloudWrite(uid => updateWorkspaceSettingsCloud(uid, { specialtiesList: nextSpecs }));
      }
    }

    // If SSI or complication is detected, auto-sync into incidents collection in Firestore
    if (normalizedInput.followUp.ssiResult !== 'ไม่พบการติดเชื้อ' || normalizedInput.followUp.complication !== 'ไม่พบภาวะแทรกซ้อน') {
      const hasExistingIncident = latestLocalStateRef.current.incidents.some(inc => inc.caseId === safeId);
      if (!hasExistingIncident) {
        const newIncident: IncidentFollowUp = {
          id: `INC-${Date.now().toString().slice(-6)}`,
          caseId: safeId,
          hn: normalizedInput.hn || 'ไม่ระบุ',
          patientName: normalizedInput.patientName || 'ผู้ป่วย',
          eventDate: normalizedInput.date,
          eventType: normalizedInput.followUp.ssiResult !== 'ไม่พบการติดเชื้อ' ? 'SSI' : 'COMPLICATION',
          title: normalizedInput.followUp.ssiResult !== 'ไม่พบการติดเชื้อ' ? `พบ ${normalizedInput.followUp.ssiResult}` : `พบ ${normalizedInput.followUp.complication}`,
          severity: 'C',
          detail: `บันทึกอัตโนมัติจากแบบฟอร์มผ่าตัด: ${normalizedInput.followUp.note || 'ตรวจพบอาการแทรกซ้อน/SSI'}`,
          actionTaken: 'ติดตามอาการและประเมินผลต่อเนื่องในระบบ Smart Hub',
          reporter: normalizedInput.scrubNurse || 'ห้องผ่าตัด รพ.ทองผาภูมิ',
          status: 'pending'
        };
        setIncidents(prev => [newIncident, ...prev]);
        runCloudWrite(uid => saveIncidentToCloud(uid, newIncident, cloudIdsRef.current.incidents));
      }
    }

    return { success: true, id: safeId };
  };

  const deleteCase = (id: string) => {
    const currentCases = latestLocalStateRef.current.cases;
    const target = currentCases.find(c => c.id === id);
    if (!target) return;

    if (currentCase?.id === id && draftCloudTimerRef.current) {
      clearTimeout(draftCloudTimerRef.current);
      draftCloudTimerRef.current = null;
    }

    const filtered = currentCases.filter(c => c.id !== id);
    setCases(filtered);
    runCloudWrite(uid => deleteCaseFromCloud(uid, id, cloudIdsRef.current.cases));
    if (currentCase?.id === id) {
      setCurrentCase(filtered.length > 0 ? filtered[0] : createEmptyCase(filtered));
    }
    showNotification(
      cloudUserRef.current ? `ลบเคส ${id} ออกจาก Firebase แล้ว` : `ลบเคส ${id} ออกจากระบบแล้ว`,
      'info'
    );
  };

  const addMultipleCases = (newCases: SurgeryCase[]): number => {
    if (!newCases || newCases.length === 0) return 0;

    // Compute normalized batch synchronously outside React 19 state updater so Firestore always receives all imported cases
    const prevCases = latestLocalStateRef.current.cases;
    const accumulated: SurgeryCase[] = [...prevCases];
    const existingIds = new Set(prevCases.map(c => sanitizeDocId(c.id, 'TPP-OR-2570')));
    const normalizedNew: SurgeryCase[] = [];

    newCases.forEach(c => {
      let candidateId = c.id?.trim() ? sanitizeDocId(c.id, 'TPP-OR-2570') : '';
      if (!candidateId || existingIds.has(candidateId)) {
        candidateId = generateNextCaseId(accumulated);
      }
      existingIds.add(candidateId);
      const entry: SurgeryCase = { ...c, id: candidateId };
      accumulated.push(entry);
      normalizedNew.push(entry);
    });

    setCases(prev => [...normalizedNew, ...prev]);
    if (normalizedNew.length > 0) {
      setCurrentCase(normalizedNew[0]);
      runCloudWrite(uid => batchCreateCasesCloud(uid, normalizedNew, cloudIdsRef.current.cases));
    }
    showNotification(
      cloudUserRef.current
        ? `นำเข้าข้อมูลสำเร็จทั้งหมด ${normalizedNew.length} เคส (บันทึกบน Firebase Firestore แล้ว)`
        : `นำเข้าข้อมูลสำเร็จทั้งหมด ${normalizedNew.length} เคส (บันทึกในเครื่องแล้ว • เข้าสู่ระบบ Google เพื่อซิงค์คลาวด์)`,
      'success'
    );
    return normalizedNew.length;
  };

  const addProcedure = (proc: ProcedureMaster) => {
    setProcedures(prev => [proc, ...prev]);
    runCloudWrite(uid => saveProcedureToCloud(uid, proc, cloudIdsRef.current.procedures));
    showNotification(`เพิ่มหัตถการ "${proc.nameTh}" สำเร็จ`, 'success');
  };

  const updateProcedure = (proc: ProcedureMaster) => {
    setProcedures(prev => prev.map(p => (p.id === proc.id ? proc : p)));
    runCloudWrite(uid => saveProcedureToCloud(uid, proc, cloudIdsRef.current.procedures));
    showNotification(`อัปเดตข้อมูลหัตถการ "${proc.nameTh}" สำเร็จ`, 'success');
  };

  const deleteProcedure = (id: string) => {
    setProcedures(prev => prev.filter(p => p.id !== id));
    runCloudWrite(uid => deleteProcedureFromCloud(uid, id, cloudIdsRef.current.procedures));
    showNotification('ลบรายการหัตถการเรียบร้อยแล้ว', 'info');
  };

  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEYS.CATEGORIES, JSON.stringify(categories));
    } catch (e) {
      console.error('Failed to save categories to localStorage', e);
    }
  }, [categories]);

  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEYS.SPECIALTIES, JSON.stringify(specialtiesList));
    } catch (e) {
      console.error('Failed to save specialties to localStorage', e);
    }
  }, [specialtiesList]);

  const addIncident = (incident: IncidentFollowUp) => {
    setIncidents(prev => [incident, ...prev]);
    runCloudWrite(uid => saveIncidentToCloud(uid, incident, cloudIdsRef.current.incidents));
    showNotification(`บันทึกเหตุการณ์/การติดตาม "${incident.title}" สำเร็จ`, 'success');
  };

  const updateIncident = (incident: IncidentFollowUp) => {
    setIncidents(prev => prev.map(i => (i.id === incident.id ? incident : i)));
    runCloudWrite(uid => saveIncidentToCloud(uid, incident, cloudIdsRef.current.incidents));
    showNotification(`อัปเดตเหตุการณ์ "${incident.title}" เรียบร้อย`, 'success');
  };

  const deleteIncident = (id: string) => {
    setIncidents(prev => prev.filter(i => i.id !== id));
    runCloudWrite(uid => deleteIncidentFromCloud(uid, id, cloudIdsRef.current.incidents));
    showNotification('ลบรายการเหตุการณ์เรียบร้อยแล้ว', 'info');
  };

  // Category & Sub-item methods (preserving exact orderIndex and keeping Firestore writes outside React state updaters)
  const addCategory = (cat: ProcedureCategory) => {
    const currentCats = latestLocalStateRef.current.categories;
    const orderIndex = currentCats.length;
    setCategories([...currentCats, cat]);
    runCloudWrite(uid => saveCategoryToCloud(uid, cat, cloudIdsRef.current.categories, orderIndex));
    showNotification(`เพิ่มหัวข้อหลัก "${cat.name}" สำเร็จ`, 'success');
  };

  const updateCategory = (cat: ProcedureCategory) => {
    const currentCats = latestLocalStateRef.current.categories;
    const idx = currentCats.findIndex(c => c.id === cat.id);
    const orderIndex = idx >= 0 ? idx : currentCats.length;
    const nextCats = currentCats.map(c => (c.id === cat.id ? cat : c));
    setCategories(nextCats);
    runCloudWrite(uid => saveCategoryToCloud(uid, cat, cloudIdsRef.current.categories, orderIndex));
    showNotification(`อัปเดตหัวข้อ "${cat.name}" เรียบร้อย`, 'success');
  };

  const deleteCategory = (id: string) => {
    const nextCats = latestLocalStateRef.current.categories.filter(c => c.id !== id);
    setCategories(nextCats);
    runCloudWrite(uid => deleteCategoryFromCloud(uid, id, cloudIdsRef.current.categories));
    showNotification('ลบหัวข้อหลักเรียบร้อยแล้ว', 'info');
  };

  const addSubItemToCategory = (categoryId: string, subItemName: string, subGroupId?: string) => {
    const newItem = {
      id: `sub-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      name: subItemName,
      code: ''
    };
    const currentCats = latestLocalStateRef.current.categories;
    const catIdx = currentCats.findIndex(cat => cat.id === categoryId);
    if (catIdx < 0) return;

    const targetCat = currentCats[catIdx];
    const updatedCat: ProcedureCategory =
      subGroupId && targetCat.subGroups
        ? {
            ...targetCat,
            subGroups: targetCat.subGroups.map(grp =>
              grp.id !== subGroupId ? grp : { ...grp, items: [...grp.items, newItem] }
            )
          }
        : { ...targetCat, items: [...targetCat.items, newItem] };

    const nextCats = [...currentCats];
    nextCats[catIdx] = updatedCat;
    setCategories(nextCats);
    runCloudWrite(uid => saveCategoryToCloud(uid, updatedCat, cloudIdsRef.current.categories, catIdx));
    showNotification(`เพิ่มรายการย่อย "${subItemName}" สำเร็จ`, 'success');
  };

  const updateSubItem = (categoryId: string, subItemId: string, newName: string) => {
    const currentCats = latestLocalStateRef.current.categories;
    const catIdx = currentCats.findIndex(cat => cat.id === categoryId);
    if (catIdx < 0) return;

    const targetCat = currentCats[catIdx];
    const updatedCat: ProcedureCategory = {
      ...targetCat,
      items: targetCat.items.map(item => (item.id === subItemId ? { ...item, name: newName } : item)),
      subGroups: targetCat.subGroups?.map(grp => ({
        ...grp,
        items: grp.items.map(item => (item.id === subItemId ? { ...item, name: newName } : item))
      }))
    };

    const nextCats = [...currentCats];
    nextCats[catIdx] = updatedCat;
    setCategories(nextCats);
    runCloudWrite(uid => saveCategoryToCloud(uid, updatedCat, cloudIdsRef.current.categories, catIdx));
    showNotification(`อัปเดตรายการ "${newName}" สำเร็จ`, 'success');
  };

  const deleteSubItem = (categoryId: string, subItemId: string) => {
    const currentCats = latestLocalStateRef.current.categories;
    const catIdx = currentCats.findIndex(cat => cat.id === categoryId);
    if (catIdx < 0) return;

    const targetCat = currentCats[catIdx];
    const updatedCat: ProcedureCategory = {
      ...targetCat,
      items: targetCat.items.filter(item => item.id !== subItemId),
      subGroups: targetCat.subGroups?.map(grp => ({
        ...grp,
        items: grp.items.filter(item => item.id !== subItemId)
      }))
    };

    const nextCats = [...currentCats];
    nextCats[catIdx] = updatedCat;
    setCategories(nextCats);
    runCloudWrite(uid => saveCategoryToCloud(uid, updatedCat, cloudIdsRef.current.categories, catIdx));
    showNotification('ลบรายการย่อยเรียบร้อยแล้ว', 'info');
  };

  const addSpecialty = (specialtyName: string, silent = false) => {
    const trimmed = specialtyName.trim();
    if (!trimmed) return;
    templateStorage.lockGenericTemplate('specialty', trimmed);
    const currentSpecs = latestLocalStateRef.current.specialtiesList;
    const exists = currentSpecs.some(s => s.trim().toLowerCase() === trimmed.toLowerCase());
    if (exists) {
      if (!silent) {
        showNotification('มีสาขานี้อยู่ในระบบแล้ว', 'info');
      }
      return;
    }
    const nextSpecs = [...currentSpecs, trimmed];
    setSpecialtiesList(nextSpecs);
    runCloudWrite(uid => updateWorkspaceSettingsCloud(uid, { specialtiesList: nextSpecs }));
    if (!silent) {
      showNotification(`เพิ่มสาขา "${trimmed}" สำเร็จ`, 'success');
    }
  };

  const adjustSubItemCount = (categoryId: string, subItemId: string, delta: number, monthIdx?: number) => {
    const defaultMonthIdx = getFiscalMonthIdx(new Date().toISOString().split('T')[0]);
    const hasExplicitMonth = monthIdx !== undefined && monthIdx >= 0 && monthIdx <= 11;

    const applyDeltaToItem = (item: ProcedureSubItem): ProcedureSubItem => {
      const currentMonthly =
        item.monthlyCounts && item.monthlyCounts.length === 12
          ? [...item.monthlyCounts]
          : (() => {
              const arr = Array(12).fill(0);
              if ((item.manualAdjustment || 0) > 0) {
                arr[defaultMonthIdx] = item.manualAdjustment || 0;
              }
              return arr;
            })();

      if (hasExplicitMonth) {
        currentMonthly[monthIdx!] = Math.max(0, (currentMonthly[monthIdx!] || 0) + delta);
      } else if (delta >= 0) {
        currentMonthly[defaultMonthIdx] = Math.max(0, (currentMonthly[defaultMonthIdx] || 0) + delta);
      } else {
        // Subtracting without a specific month: take from current month first, then latest non-zero months
        let remainingToSubtract = Math.abs(delta);
        const takeFromCurrent = Math.min(currentMonthly[defaultMonthIdx] || 0, remainingToSubtract);
        currentMonthly[defaultMonthIdx] = (currentMonthly[defaultMonthIdx] || 0) - takeFromCurrent;
        remainingToSubtract -= takeFromCurrent;
        for (let i = 11; i >= 0 && remainingToSubtract > 0; i--) {
          if (currentMonthly[i] > 0) {
            const take = Math.min(currentMonthly[i], remainingToSubtract);
            currentMonthly[i] -= take;
            remainingToSubtract -= take;
          }
        }
      }

      const newTotal = currentMonthly.reduce((sum, v) => sum + (v || 0), 0);
      return {
        ...item,
        monthlyCounts: currentMonthly,
        manualAdjustment: newTotal
      };
    };

    const currentCats = latestLocalStateRef.current.categories;
    const catIdx = currentCats.findIndex(cat => cat.id === categoryId);
    if (catIdx < 0) return;

    const targetCat = currentCats[catIdx];
    const updatedCat: ProcedureCategory = {
      ...targetCat,
      items: targetCat.items.map(item => (item.id === subItemId ? applyDeltaToItem(item) : item)),
      subGroups: targetCat.subGroups?.map(grp => ({
        ...grp,
        items: grp.items.map(item => (item.id === subItemId ? applyDeltaToItem(item) : item))
      }))
    };

    const nextCats = [...currentCats];
    nextCats[catIdx] = updatedCat;
    setCategories(nextCats);
    runCloudWrite(uid => saveCategoryToCloud(uid, updatedCat, cloudIdsRef.current.categories, catIdx));
  };

  const linkCaseToProcedure = (caseId: string, procedureFullName: string, procedureCode?: string) => {
    const targetCase = latestLocalStateRef.current.cases.find(c => c.id === caseId);
    if (!targetCase) return;

    // Check if case already has this operation
    const alreadyHas = targetCase.operations.some(op => op.procedureName === procedureFullName);
    if (alreadyHas) {
      showNotification(`เคส ${caseId} มีหัตถการนี้อยู่แล้ว`, 'info');
      return;
    }

    const updatedCase: SurgeryCase = {
      ...targetCase,
      operations: [
        ...targetCase.operations,
        {
          id: `op-${Date.now()}`,
          procedureName: procedureFullName,
          procedureCode: procedureCode || ''
        }
      ]
    };

    saveCase(updatedCase);
    showNotification(`เพิ่มเคส ${caseId} ในหัตถการ "${procedureFullName}" แล้ว`, 'success');
  };

  const unlinkCaseFromProcedure = (caseId: string, procedureFullName: string) => {
    const targetCase = latestLocalStateRef.current.cases.find(c => c.id === caseId);
    if (!targetCase) return;

    const remainingOps = targetCase.operations.filter(op => 
      op.procedureName !== procedureFullName && 
      !procedureFullName.includes(op.procedureName) &&
      !op.procedureName.includes(procedureFullName)
    );

    const updatedCase: SurgeryCase = {
      ...targetCase,
      operations: remainingOps.length > 0 ? remainingOps : [{
        id: `op-${Date.now()}`,
        procedureName: 'การผ่าตัดอื่นๆ',
        procedureCode: ''
      }]
    };

    saveCase(updatedCase);
    showNotification(`นำเคส ${caseId} ออกจากหัตถการแล้ว`, 'info');
  };

  const unlinkMultipleCasesFromProcedure = (caseIds: string[], procedureFullName: string) => {
    if (!caseIds || caseIds.length === 0) return;
    const idSet = new Set(caseIds);
    const now = new Date();
    const nowIso = now.toISOString();
    const dateStr = nowIso.split('T')[0];
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    const modifiedCases: SurgeryCase[] = [];
    const updatedAll = latestLocalStateRef.current.cases.map(c => {
      if (!idSet.has(c.id)) return c;
      const remainingOps = c.operations.filter(
        op =>
          op.procedureName !== procedureFullName &&
          !procedureFullName.includes(op.procedureName) &&
          !op.procedureName.includes(procedureFullName)
      );
      const updatedCase: SurgeryCase = {
        ...c,
        operations:
          remainingOps.length > 0
            ? remainingOps
            : [{ id: `op-${Date.now()}-${Math.floor(Math.random() * 1000)}`, procedureName: 'การผ่าตัดอื่นๆ', procedureCode: '' }],
        updatedAt: nowIso,
        historyLog: [
          ...(c.historyLog || []),
          {
            timestamp: `${dateStr} ${timeStr}`,
            action: 'นำออกจากหัตถการ',
            detail: `ลบหัตถการ "${procedureFullName}" ออกจากเคส`
          }
        ]
      };
      modifiedCases.push(updatedCase);
      return updatedCase;
    });

    if (modifiedCases.length === 0) return;
    setCases(updatedAll);
    if (currentCase && idSet.has(currentCase.id)) {
      const updatedCurrent = modifiedCases.find(m => m.id === currentCase.id);
      if (updatedCurrent) setCurrentCase(updatedCurrent);
    }
    runCloudWrite(uid => batchCreateCasesCloud(uid, modifiedCases, cloudIdsRef.current.cases));
    showNotification(`ลบหัตถการออกจาก ${modifiedCases.length} เคสที่เลือกแล้ว`, 'success');
  };

  const importBackupFromJson = (backupData: Record<string, any>): { restoredCases: number; success: boolean } => {
    try {
      let restoredCases = 0;
      if (Array.isArray(backupData.cases)) {
        setCases(backupData.cases);
        restoredCases = backupData.cases.length;
        setCurrentCase(backupData.cases.length > 0 ? backupData.cases[0] : createEmptyCase());
      }
      if (Array.isArray(backupData.procedures)) {
        setProcedures(backupData.procedures);
      }
      if (Array.isArray(backupData.categories)) {
        setCategories(backupData.categories);
      }
      if (Array.isArray(backupData.incidents)) {
        setIncidents(backupData.incidents);
      }
      if (Array.isArray(backupData.customOperationItems)) {
        setCustomOperationItems(backupData.customOperationItems);
      }
      if (backupData.operationManualAdjustments && typeof backupData.operationManualAdjustments === 'object') {
        setOperationManualAdjustments(backupData.operationManualAdjustments);
      }
      if (Array.isArray(backupData.specialtiesList) && backupData.specialtiesList.length > 0) {
        setSpecialtiesList(backupData.specialtiesList);
      }
      if (backupData.templates && typeof backupData.templates === 'object') {
        try {
          if (Array.isArray(backupData.templates.operations)) {
            localStorage.setItem('tpp_or_operation_templates_v2', JSON.stringify(backupData.templates.operations));
          }
          if (backupData.templates.generic && typeof backupData.templates.generic === 'object') {
            Object.entries(backupData.templates.generic).forEach(([cat, list]) => {
              if (Array.isArray(list)) {
                localStorage.setItem(`tpp_or_custom_templates_v2_${cat}`, JSON.stringify(list));
              }
            });
          }
        } catch {
          // ignore
        }
      }
      if (Array.isArray(backupData.directOperationEntries)) {
        setDirectOperationEntries(backupData.directOperationEntries);
      }
      showNotification(`กู้คืนข้อมูลจากไฟล์สำรองสำเร็จ (${restoredCases} เคส)`, 'success');
      return { restoredCases, success: true };
    } catch (err) {
      console.error('Failed to restore backup JSON', err);
      showNotification('ไม่สามารถอ่านไฟล์สำรองข้อมูลได้ กรุณาตรวจสอบไฟล์ JSON', 'error');
      return { restoredCases: 0, success: false };
    }
  };

  const zeroAllCategoryCounts = () => {
    const nextCats = latestLocalStateRef.current.categories.map(cat => ({
      ...cat,
      items: cat.items.map(item => ({ ...item, manualAdjustment: 0, monthlyCounts: Array(12).fill(0) })),
      subGroups: cat.subGroups?.map(grp => ({
        ...grp,
        items: grp.items.map(item => ({ ...item, manualAdjustment: 0, monthlyCounts: Array(12).fill(0) }))
      }))
    }));
    setCategories(nextCats);
    runCloudWrite(uid => batchSaveCategoriesCloud(uid, nextCats, cloudIdsRef.current.categories));
    showNotification('ล้างข้อมูลหัวข้อหัตถการทั้งหมดให้เป็น 0 เรียบร้อยแล้ว', 'success');
  };

  const clearAllDataForNewMonth = () => {
    const snapshot = latestLocalStateRef.current;
    const caseIdsToDelete = snapshot.cases.map(c => c.id);
    const incidentIdsToDelete = snapshot.incidents.map(i => i.id);
    const directIdsToDelete = snapshot.directOperationEntries
      .filter(e => e.fiscalYear === '2570')
      .map(e => e.id);
    const adjIdsToDelete = Object.keys(snapshot.operationManualAdjustments['2570'] || {}).map(
      opId => sanitizeDocId(`2570_${opId}`, 'adj')
    );

    const zeroedCats = snapshot.categories.map(cat => ({
      ...cat,
      items: cat.items.map(item => ({ ...item, manualAdjustment: 0, monthlyCounts: Array(12).fill(0) })),
      subGroups: cat.subGroups?.map(grp => ({
        ...grp,
        items: grp.items.map(item => ({ ...item, manualAdjustment: 0, monthlyCounts: Array(12).fill(0) }))
      }))
    }));

    setCases([]);
    setIncidents([]);
    setCategories(zeroedCats);
    setOperationManualAdjustments(prev => ({ ...prev, '2570': {} }));
    setDirectOperationEntries(prev => prev.filter(e => e.fiscalYear !== '2570'));

    runCloudWrite(async uid => {
      await Promise.all([
        batchDeleteSubDocs(uid, 'cases', caseIdsToDelete, cloudIdsRef.current.cases),
        batchDeleteSubDocs(uid, 'incidents', incidentIdsToDelete, cloudIdsRef.current.incidents),
        batchDeleteSubDocs(uid, 'directOperations', directIdsToDelete, cloudIdsRef.current.directOperations),
        batchDeleteSubDocs(uid, 'opAdjustments', adjIdsToDelete, cloudIdsRef.current.opAdjustments),
        batchSaveCategoriesCloud(uid, zeroedCats, cloudIdsRef.current.categories),
      ]);
    });

    try {
      localStorage.setItem(LOCAL_STORAGE_KEYS.CASES, JSON.stringify([]));
      localStorage.setItem(LOCAL_STORAGE_KEYS.INCIDENTS, JSON.stringify([]));
    } catch (e) {
      console.error(e);
    }
    const blank = createEmptyCase();
    setCurrentCase(blank);
    showNotification('ลบข้อมูลเคสและยอดหัตถการทั้งหมดแล้ว ระบบพร้อมสำหรับการบันทึกเคสในเดือนใหม่ (ปี 2570)', 'success');
  };

  const resetToDefaultData = () => {
    const snapshot = latestLocalStateRef.current;
    const caseIdsToDelete = snapshot.cases.map(c => c.id);
    const incidentIdsToDelete = snapshot.incidents.map(i => i.id);
    const directIdsToDelete = snapshot.directOperationEntries.map(e => e.id);
    const customOpIdsToDelete = snapshot.customOperationItems.map(i => i.id);
    const adjIdsToDelete = Array.from(cloudIdsRef.current.opAdjustments);
    const defaultCatIds = new Set(INITIAL_PROCEDURE_CATEGORIES.map(c => sanitizeDocId(c.id, 'cat')));
    const extraCatIdsToDelete = Array.from(cloudIdsRef.current.categories).filter(
      id => !defaultCatIds.has(id)
    );
    const defaultSpecs = ['ศัลยกรรมทั่วไป', 'ระบบกระดูกและข้อ', 'จักษุ', 'นรีเวชกรรม', 'สูติกรรม', 'อื่น ๆ'];

    setCases([]);
    setIncidents([]);
    setProcedures(INITIAL_PROCEDURES);
    setCategories(INITIAL_PROCEDURE_CATEGORIES);
    setSpecialtiesList(defaultSpecs);
    setCustomOperationItems([]);
    setOperationManualAdjustments({ '2570': {}, '2569': {} });
    setDirectOperationEntries([]);

    runCloudWrite(async uid => {
      await Promise.all([
        batchDeleteSubDocs(uid, 'cases', caseIdsToDelete, cloudIdsRef.current.cases),
        batchDeleteSubDocs(uid, 'incidents', incidentIdsToDelete, cloudIdsRef.current.incidents),
        batchDeleteSubDocs(uid, 'directOperations', directIdsToDelete, cloudIdsRef.current.directOperations),
        batchDeleteSubDocs(uid, 'customOperations', customOpIdsToDelete, cloudIdsRef.current.customOperations),
        batchDeleteSubDocs(uid, 'opAdjustments', adjIdsToDelete, cloudIdsRef.current.opAdjustments),
        batchDeleteSubDocs(uid, 'categories', extraCatIdsToDelete, cloudIdsRef.current.categories),
        updateWorkspaceSettingsCloud(uid, { specialtiesList: defaultSpecs }),
        batchSaveCategoriesCloud(uid, INITIAL_PROCEDURE_CATEGORIES, cloudIdsRef.current.categories),
        ...INITIAL_PROCEDURES.map(proc =>
          saveProcedureToCloud(uid, proc, cloudIdsRef.current.procedures)
        ),
      ]);
    });

    try {
      localStorage.setItem(LOCAL_STORAGE_KEYS.CASES, JSON.stringify([]));
      localStorage.setItem(LOCAL_STORAGE_KEYS.INCIDENTS, JSON.stringify([]));
    } catch (e) {
      console.error(e);
    }
    const blank = createEmptyCase();
    setCurrentCase(blank);
    showNotification('รีเซ็ตระบบเป็นรูปแบบพร้อมใช้งานเริ่มต้น ปี 2570 เรียบร้อยแล้ว', 'info');
  };

  const addCustomOperationItem = (item: OperationItemDetail) => {
    setCustomOperationItems(prev => [...prev, item]);
    runCloudWrite(uid => saveCustomOperationToCloud(uid, item, cloudIdsRef.current.customOperations));
    showNotification(`เพิ่มหัวข้อ/รายการ "${item.name.replace(/^[-*\s]+/, '')}" ในหมวด ${item.specialty} สำเร็จ`, 'success');
  };

  const deleteCustomOperationItem = (id: string) => {
    setCustomOperationItems(prev => prev.filter(item => item.id !== id));
    runCloudWrite(uid => deleteCustomOperationFromCloud(uid, id, cloudIdsRef.current.customOperations));
    showNotification('ลบหัวข้อรายการที่เพิ่มเองเรียบร้อยแล้ว', 'info');
  };

  const setOperationMonthAdjustment = (
    fiscalYear: '2570' | '2569',
    opId: string,
    monthIdx: number,
    deltaValue: number
  ) => {
    if (monthIdx < 0 || monthIdx > 11) return;
    const prevAll = latestLocalStateRef.current.operationManualAdjustments;
    const yearMap = { ...(prevAll[fiscalYear] || {}) };
    const arr = [...(yearMap[opId] || Array(12).fill(0))];
    arr[monthIdx] = deltaValue;
    yearMap[opId] = arr;
    setOperationManualAdjustments({ ...prevAll, [fiscalYear]: yearMap });
    runCloudWrite(uid =>
      saveOperationAdjustmentToCloud(uid, fiscalYear, opId, arr, cloudIdsRef.current.opAdjustments)
    );
  };

  const addOperationMonthDelta = (
    fiscalYear: '2570' | '2569',
    opId: string,
    monthIdx: number,
    delta: number
  ) => {
    if (monthIdx < 0 || monthIdx > 11) return;
    const prevAll = latestLocalStateRef.current.operationManualAdjustments;
    const yearMap = { ...(prevAll[fiscalYear] || {}) };
    const arr = [...(yearMap[opId] || Array(12).fill(0))];
    arr[monthIdx] = (arr[monthIdx] || 0) + delta;
    yearMap[opId] = arr;
    setOperationManualAdjustments({ ...prevAll, [fiscalYear]: yearMap });
    runCloudWrite(uid =>
      saveOperationAdjustmentToCloud(uid, fiscalYear, opId, arr, cloudIdsRef.current.opAdjustments)
    );
  };

  const addDirectOperationEntry = (entry: Omit<DirectOperationEntry, 'id' | 'createdAt'>) => {
    const newEntry: DirectOperationEntry = {
      ...entry,
      id: `op-hn-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      createdAt: new Date().toISOString()
    };
    setDirectOperationEntries(prev => [newEntry, ...prev]);
    runCloudWrite(uid => saveDirectOperationToCloud(uid, newEntry, cloudIdsRef.current.directOperations));
    showNotification(
      `บันทึก HN ${entry.hn} • "${entry.opName.replace(/^[-*\s]+/, '')}" (+${entry.count}) เรียบร้อยแล้ว`,
      'success'
    );
  };

  const deleteDirectOperationEntry = (id: string) => {
    setDirectOperationEntries(prev => prev.filter(e => e.id !== id));
    runCloudWrite(uid => deleteDirectOperationFromCloud(uid, id, cloudIdsRef.current.directOperations));
    showNotification('ลบรายการบันทึก HN และปรับยอดผ่าตัดเรียบร้อยแล้ว', 'info');
  };

  const exportDataToJson = () => {
    const genericCategories = ['diagnosis', 'surgeon', 'nurse', 'pathology', 'benefit', 'specialty'] as const;
    const genericTemplates: Record<string, string[]> = {};
    genericCategories.forEach(cat => {
      try {
        const raw = localStorage.getItem(`tpp_or_custom_templates_v2_${cat}`);
        genericTemplates[cat] = raw ? JSON.parse(raw) : [];
      } catch {
        genericTemplates[cat] = [];
      }
    });
    let operationTemplates: any[] = [];
    try {
      const rawOps = localStorage.getItem('tpp_or_operation_templates_v2');
      operationTemplates = rawOps ? JSON.parse(rawOps) : [];
    } catch {
      operationTemplates = [];
    }

    const exportObject = {
      hospital: 'โรงพยาบาลทองผาภูมิ Smart Hub',
      exportDate: new Date().toISOString(),
      fiscalYear: '2570',
      cases,
      procedures,
      categories,
      specialtiesList,
      incidents,
      customOperationItems,
      operationManualAdjustments,
      directOperationEntries,
      templates: {
        operations: operationTemplates,
        generic: genericTemplates
      }
    };
    const blob = new Blob([JSON.stringify(exportObject, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `OR_TPP_Data_Backup_2570_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showNotification('ส่งออกไฟล์สำรองข้อมูล (JSON) สำเร็จ', 'success');
  };

  return (
    <ORContext.Provider
      value={{
        cases,
        procedures,
        categories,
        specialtiesList,
        incidents,
        currentCase,
        setCurrentCase,
        activeTab,
        setActiveTab,
        darkMode,
        toggleDarkMode,
        autoSave,
        setAutoSave,
        cloudUser,
        authReady,
        cloudLoading,
        signInWithGoogle,
        signOutFromCloud,
        syncAllLocalToCloudNow,
        saveCase,
        autoSaveCaseDraft,
        deleteCase,
        addMultipleCases,
        findCaseByIdOrHn,
        createNewCaseTemplate,
        addProcedure,
        updateProcedure,
        deleteProcedure,
        addCategory,
        updateCategory,
        deleteCategory,
        addSubItemToCategory,
        updateSubItem,
        deleteSubItem,
        addSpecialty,
        adjustSubItemCount,
        linkCaseToProcedure,
        unlinkCaseFromProcedure,
        unlinkMultipleCasesFromProcedure,
        addIncident,
        updateIncident,
        deleteIncident,
        clearAllDataForNewMonth,
        zeroAllCategoryCounts,
        resetToDefaultData,
        exportDataToJson,
        importBackupFromJson,
        customOperationItems,
        operationManualAdjustments,
        directOperationEntries,
        addCustomOperationItem,
        deleteCustomOperationItem,
        setOperationMonthAdjustment,
        addOperationMonthDelta,
        addDirectOperationEntry,
        deleteDirectOperationEntry,
        notification,
        showNotification
      }}
    >
      {children}
    </ORContext.Provider>
  );
};

export const useOR = () => {
  const context = useContext(ORContext);
  if (!context) {
    throw new Error('useOR must be used within an ORProvider');
  }
  return context;
};
