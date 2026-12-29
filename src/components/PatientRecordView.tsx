import React, { useState, useEffect, useRef } from 'react';
import { useOR } from '../context/ORContext';
import { 
  SurgeryCase, 
  WoundClassType, 
  CaseOperationItem 
} from '../types/or-types';
import { 
  SURGEONS_LIST, 
  NURSES_LIST, 
  SPECIALTIES_LIST, 
  BENEFIT_SCHEMES_LIST 
} from '../data/mockData';
import { OperationTemplateInput } from './OperationTemplateInput';
import { AlphabetTemplateInput } from './AlphabetTemplateInput';
import { templateStorage, DEFAULT_PATHOLOGY_SPECIMENS } from '../data/templateManager';
import { MONTHS_THAI, getFiscalMonthIdx } from '../data/officialReportData2569';
import { findMatchingProcedureTargets } from '../data/operationProcedureSync';
import { HistoryModal } from './HistoryModal';
import { 
  User, 
  Calendar, 
  Clock, 
  Plus, 
  Trash2, 
  Save, 
  Search, 
  RefreshCw, 
  Info, 
  CheckCircle, 
  AlertTriangle, 
  Eye, 
  FileText, 
  Sparkles,
  ArrowRight,
  Calculator,
  Upload,
  FileSpreadsheet
} from 'lucide-react';
import { ImportCasesModal } from './ImportCasesModal';
import { HospitalLogo } from './HospitalLogo';

export const PatientRecordView: React.FC = () => {
  const { 
    currentCase, 
    setCurrentCase, 
    cases, 
    procedures, 
    categories,
    specialtiesList,
    addSpecialty,
    saveCase, 
    autoSaveCaseDraft,
    deleteCase, 
    addMultipleCases,
    findCaseByIdOrHn, 
    createNewCaseTemplate,
    autoSave,
    setAutoSave,
    cloudUser,
    showNotification,
    setActiveTab
  } = useOR();

  // Local form state
  const [formData, setFormData] = useState<SurgeryCase>(() => {
    return currentCase || createNewCaseTemplate();
  });

  // Search state in right panel
  const [searchTab, setSearchTab] = useState<'caseId' | 'hn'>('caseId');
  const [searchQuery, setSearchQuery] = useState('');
  const [caseMonthFilter, setCaseMonthFilter] = useState<'all' | number>('all');
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [activeSubTab, setActiveSubTab] = useState<'form' | 'summary'>('form');
  const [showQuickPreview, setShowQuickPreview] = useState(false);
  const [confirmDeleteCase, setConfirmDeleteCase] = useState(false);

  // Refs for loop-free auto-save & flush-on-unmount
  const lastSyncedRef = useRef<SurgeryCase | null>(currentCase);
  const latestFormDataRef = useRef<SurgeryCase>(formData);
  const isDirtyRef = useRef<boolean>(false);
  const autoSaveFnRef = useRef(autoSaveCaseDraft);
  autoSaveFnRef.current = autoSaveCaseDraft;
  latestFormDataRef.current = formData;

  // Sync when currentCase changes externally (e.g. clicking another case or creating new case)
  useEffect(() => {
    if (currentCase && currentCase !== lastSyncedRef.current) {
      lastSyncedRef.current = currentCase;
      isDirtyRef.current = false;
      setFormData(currentCase);
      setConfirmDeleteCase(false);
    }
  }, [currentCase]);

  // Debounced auto-save whenever user edits formData
  useEffect(() => {
    if (formData === lastSyncedRef.current) return;
    isDirtyRef.current = true;
    const timer = setTimeout(() => {
      lastSyncedRef.current = formData;
      isDirtyRef.current = false;
      autoSaveFnRef.current(formData);
    }, 350);
    return () => clearTimeout(timer);
  }, [formData, autoSave]);

  // Flush unsaved draft immediately on tab switch / page reload so typed input is never lost
  useEffect(() => {
    const flushNow = () => {
      if (isDirtyRef.current) {
        lastSyncedRef.current = latestFormDataRef.current;
        isDirtyRef.current = false;
        autoSaveFnRef.current(latestFormDataRef.current, true);
      }
    };
    window.addEventListener('beforeunload', flushNow);
    return () => {
      window.removeEventListener('beforeunload', flushNow);
      flushNow();
    };
  }, []);

  // Handler for form field change
  const handleChange = <K extends keyof SurgeryCase>(field: K, value: SurgeryCase[K]) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // Add Operation row
  const addOperationRow = () => {
    const newItem: CaseOperationItem = {
      id: `op-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      procedureCode: '',
      procedureName: '',
      note: ''
    };
    setFormData(prev => ({
      ...prev,
      operations: [...prev.operations, newItem]
    }));
  };

  // Remove Operation row
  const removeOperationRow = (index: number) => {
    if (formData.operations.length <= 1) {
      showNotification('ต้องมีรายการ Operation อย่างน้อย 1 รายการ', 'info');
      return;
    }
    setFormData(prev => ({
      ...prev,
      operations: prev.operations.filter((_, i) => i !== index)
    }));
  };

  // Update Operation row
  const updateOperationRow = (index: number, updates: Partial<CaseOperationItem>) => {
    setFormData(prev => {
      const updated = [...prev.operations];
      updated[index] = { ...updated[index], ...updates };
      return { ...prev, operations: updated };
    });
  };

  // Auto-calculate surgery duration (endTime - startTime)
  const calculateSurgeryDuration = () => {
    if (!formData.startTime || !formData.endTime) {
      showNotification('กรุณาระบุเวลาเริ่มผ่าตัดและเวลาสิ้นสุดผ่าตัดก่อนคำนวณ', 'info');
      return;
    }
    const start = new Date(formData.startTime).getTime();
    const end = new Date(formData.endTime).getTime();
    if (isNaN(start) || isNaN(end)) {
      showNotification('รูปแบบวัน-เวลาไม่ถูกต้อง', 'error');
      return;
    }
    const diffMins = Math.max(0, Math.round((end - start) / (1000 * 60)));
    handleChange('surgeryDurationMinutes', diffMins);
    showNotification(`คำนวณระยะเวลาผ่าตัด: ${Math.floor(diffMins / 60)} ชม. ${diffMins % 60} นาที`, 'success');
  };

  // Auto-calculate total service duration (exitTime - prepTime)
  const calculateServiceDuration = () => {
    if (!formData.prepTime || !formData.exitTime) {
      showNotification('กรุณาระบุเวลาเตรียมผู้ป่วยและเวลาออกจากห้องผ่าตัดก่อนคำนวณ', 'info');
      return;
    }
    const prep = new Date(formData.prepTime).getTime();
    const exit = new Date(formData.exitTime).getTime();
    if (isNaN(prep) || isNaN(exit)) {
      showNotification('รูปแบบวัน-เวลาไม่ถูกต้อง', 'error');
      return;
    }
    const diffMins = Math.max(0, Math.round((exit - prep) / (1000 * 60)));
    handleChange('serviceDurationMinutes', diffMins);
    showNotification(`คำนวณระยะเวลารับบริการทั้งหมด: ${Math.floor(diffMins / 60)} ชม. ${diffMins % 60} นาที`, 'success');
  };

  // Index historical cases into template storage on load
  useEffect(() => {
    if (cases && cases.length > 0) {
      cases.forEach(c => {
        if (c.preOpDiagnosis?.trim()) templateStorage.lockGenericTemplate('diagnosis', c.preOpDiagnosis.trim());
        if (c.postOpDiagnosis?.trim()) templateStorage.lockGenericTemplate('diagnosis', c.postOpDiagnosis.trim());
        if (c.surgeon?.trim()) templateStorage.lockGenericTemplate('surgeon', c.surgeon.trim());
        if (c.scrubNurse?.trim()) templateStorage.lockGenericTemplate('nurse', c.scrubNurse.trim());
        if (c.circulatingNurse?.trim()) templateStorage.lockGenericTemplate('nurse', c.circulatingNurse.trim());
        if (c.assistantNurse?.trim()) templateStorage.lockGenericTemplate('nurse', c.assistantNurse.trim());
        if (c.pathology?.specimenName?.trim()) templateStorage.lockGenericTemplate('pathology', c.pathology.specimenName.trim());
        if (c.benefitScheme?.trim()) templateStorage.lockGenericTemplate('benefit', c.benefitScheme.trim());
        if (c.specialty?.trim()) templateStorage.lockGenericTemplate('specialty', c.specialty.trim());
        c.operations?.forEach(op => {
          if (op.procedureName?.trim()) {
            templateStorage.saveOperationTemplate({
              name: op.procedureName.trim(),
              code: op.procedureCode?.trim() || '',
              specialty: c.specialty,
              size: c.operationSize,
              woundClass: c.woundClass
            });
          }
        });
      });
    }
  }, [cases]);

  // Handle Save
  const handleSave = () => {
    if (!formData.id.trim()) {
      showNotification('กรุณาระบุรหัสเคส', 'error');
      return;
    }
    if (!formData.patientName.trim()) {
      showNotification('กรุณาระบุชื่อ-นามสกุล ผู้ป่วย', 'error');
      return;
    }
    if (!formData.scrubNurse || !formData.circulatingNurse) {
      showNotification('จำเป็นต้องระบุชื่อพยาบาลคนที่ 1 และคนที่ 2', 'error');
      return;
    }

    // Auto-lock entered operations into A-Z templates
    formData.operations.forEach(op => {
      if (op.procedureName?.trim()) {
        templateStorage.saveOperationTemplate({
          name: op.procedureName.trim(),
          code: op.procedureCode?.trim() || '47.09',
          specialty: formData.specialty,
          size: formData.operationSize,
          woundClass: formData.woundClass
        });
      }
    });

    // Auto-lock clinical fields into templates
    if (formData.preOpDiagnosis?.trim()) {
      templateStorage.lockGenericTemplate('diagnosis', formData.preOpDiagnosis.trim());
    }
    if (formData.postOpDiagnosis?.trim()) {
      templateStorage.lockGenericTemplate('diagnosis', formData.postOpDiagnosis.trim());
    }
    if (formData.surgeon?.trim()) {
      templateStorage.lockGenericTemplate('surgeon', formData.surgeon.trim());
    }
    if (formData.scrubNurse?.trim()) {
      templateStorage.lockGenericTemplate('nurse', formData.scrubNurse.trim());
    }
    if (formData.circulatingNurse?.trim()) {
      templateStorage.lockGenericTemplate('nurse', formData.circulatingNurse.trim());
    }
    if (formData.assistantNurse?.trim()) {
      templateStorage.lockGenericTemplate('nurse', formData.assistantNurse.trim());
    }
    if (formData.pathology.specimenName?.trim()) {
      templateStorage.lockGenericTemplate('pathology', formData.pathology.specimenName.trim());
    }
    if (formData.benefitScheme?.trim()) {
      templateStorage.lockGenericTemplate('benefit', formData.benefitScheme.trim());
    }
    if (formData.specialty?.trim()) {
      templateStorage.lockGenericTemplate('specialty', formData.specialty.trim());
      addSpecialty(formData.specialty.trim(), true);
    }

    saveCase(formData);
  };

  // Handle Search in Right Panel
  const handleSearch = () => {
    if (!searchQuery.trim()) {
      showNotification('กรุณากรอกรหัสเคส หรือ HN ที่ต้องการค้นหา', 'info');
      return;
    }
    const found = findCaseByIdOrHn(searchQuery);
    if (found) {
      setCurrentCase(found);
      setFormData(found);
      showNotification(`พบข้อมูลเคส: ${found.id} (${found.patientName})`, 'success');
    } else {
      showNotification(`ไม่พบเคสที่ตรงกับ "${searchQuery}"`, 'error');
    }
  };

  // Handle Delete
  const handleDeleteCurrentCase = () => {
    deleteCase(formData.id);
  };

  // Surgery duration breakdown
  const surgeryHours = Math.floor((formData.surgeryDurationMinutes || 0) / 60);
  const surgeryMins = (formData.surgeryDurationMinutes || 0) % 60;

  const serviceHours = Math.floor((formData.serviceDurationMinutes || 0) / 60);
  const serviceMins = (formData.serviceDurationMinutes || 0) % 60;

  return (
    <div className="flex-1 flex flex-col xl:flex-row overflow-y-auto bg-[#f4f8f5] dark:bg-[#f4f8f5] text-slate-800 dark:text-slate-800 min-h-screen">
      {/* Main Form Center Column */}
      <div className="flex-1 p-4 lg:p-6 max-w-5xl space-y-5">
        {/* Top Header Card */}
        <div className="bg-white dark:bg-white rounded-3xl p-5 shadow-xs border border-[#d8ebd9] dark:border-[#d8ebd9] flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <HospitalLogo size="md" />
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#e8f6eb] text-[#1e612f] border border-[#b8dfc0] font-mono">
                  PATIENT SURGERY RECORD
                </span>
                <span className="text-xs text-[#355f3c]">กลุ่มงานห้องผ่าตัด รพ.ทองผาภูมิ</span>
              </div>
              <h2 className="text-xl lg:text-2xl font-black tracking-tight text-[#13371c] font-display mt-0.5">
                บันทึกข้อมูลผู้ป่วยรายบุคคล
              </h2>
              <p className="text-xs text-[#446b4b] font-medium">
                บันทึกรายละเอียดผ่าตัด • มาตรฐานบริการคลินิก • ติดตามผลการรักษา & SSI • อัปเดตสถิติอัตโนมัติ
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            {/* Import Cases Button with 3D Icon styling */}
            <button
              type="button"
              onClick={() => setIsImportModalOpen(true)}
              className="px-4 py-2.5 rounded-2xl bg-gradient-to-r from-[#2c6b38] via-[#3a8247] to-[#4c995a] hover:from-[#357c43] hover:to-[#57aa66] text-[#fdfbf7] font-bold text-xs sm:text-sm flex items-center gap-2 transition-all shadow-md shadow-[#2c6b38]/25 ring-1 ring-[#7ec788]/40 cursor-pointer"
              title="นำเข้าข้อมูลเคสผู้ป่วยจากไฟล์ Excel (.xlsx, .xls), CSV หรือ JSON"
            >
              <Upload className="w-4 h-4 text-[#aee2b5]" />
              <span>นำเข้าข้อมูลจากไฟล์ (.xlsx / .csv)</span>
            </button>

            <button
              type="button"
              onClick={() => setShowQuickPreview(!showQuickPreview)}
              className="px-3.5 py-2.5 rounded-2xl text-xs font-semibold border border-[#cfe6d3] bg-white hover:bg-[#eef8f1] text-[#1c602d] transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <Eye className="w-4 h-4 text-[#44ab5d]" />
              <span>{showQuickPreview ? 'ซ่อนตัวอย่าง' : 'ตัวอย่างหน้าจอ'}</span>
            </button>
          </div>
        </div>

        {/* Tab switchers: บันทึกข้อมูล / ผลสรุป */}
        <div className="flex border-b border-[#d8ebd9]">
          <button
            onClick={() => setActiveSubTab('form')}
            className={`px-6 py-2.5 text-sm font-semibold border-b-2 transition-all cursor-pointer ${
              activeSubTab === 'form'
                ? 'border-[#44ab5d] text-[#1c602d] bg-white font-bold rounded-t-xl shadow-2xs'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            บันทึกข้อมูล
          </button>
          <button
            onClick={() => setActiveSubTab('summary')}
            className={`px-6 py-2.5 text-sm font-semibold border-b-2 transition-all cursor-pointer ${
              activeSubTab === 'summary'
                ? 'border-[#44ab5d] text-[#1c602d] bg-white font-bold rounded-t-xl shadow-2xs'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            ผลสรุปเคสนี้
          </button>
        </div>

        {/* Sub-tab 1: Form Content */}
        {activeSubTab === 'form' ? (
          <div className="space-y-5">
            {/* Quick Preview Card if enabled */}
            {showQuickPreview && (
              <div className="p-4 rounded-xl bg-gradient-to-r from-[#eef8f1] via-[#f7fbf8] to-[#e7f5eb] border border-[#cbe4d0] text-xs space-y-2">
                <div className="flex items-center justify-between font-semibold text-[#1c602d]">
                  <span className="flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-[#44ab5d]" />
                    พรีวิวสรุปข้อมูลเคสปัจจุบัน: {formData.id}
                  </span>
                  <span className="font-mono text-slate-500">{formData.date}</span>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2 text-slate-700 pt-1">
                  <div>ผู้ป่วย: <span className="font-semibold">{formData.patientName || '-'}</span> ({formData.age} ปี)</div>
                  <div>HN: <span className="font-mono font-semibold">{formData.hn || '-'}</span></div>
                  <div>แพทย์: <span className="font-semibold">{formData.surgeon || '-'}</span></div>
                  <div>ความเร่งด่วน: <span className={`font-semibold ${formData.urgency === 'Emergency' ? 'text-rose-600' : 'text-emerald-700'}`}>{formData.urgency}</span></div>
                  <div>Class แผล: <span className="font-semibold text-[#1c602d]">{formData.woundClass}</span></div>
                  <div>หัวข้อ SSI: <span className={`font-semibold ${formData.followUp?.ssiResult && formData.followUp.ssiResult !== 'ไม่พบการติดเชื้อ' ? 'text-amber-700' : 'text-emerald-700'}`}>{formData.followUp?.ssiResult || 'ไม่พบการติดเชื้อ'}</span></div>
                </div>
              </div>
            )}

            {/* SECTION 1: ข้อมูลผู้ป่วย */}
            <div className="bg-white rounded-2xl p-5 shadow-xs border border-[#d2e8d6] space-y-4">
              <div className="flex items-center gap-2.5 pb-2 border-b border-[#e5f0e7]">
                <span className="flex items-center justify-center w-7 h-7 rounded-full bg-[#48ab61] text-white font-bold text-sm shadow-xs">
                  1
                </span>
                <h2 className="text-base font-bold text-[#14391e]">
                  ข้อมูลผู้ป่วย
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 text-xs">
                {/* รหัสเคส */}
                <div className="md:col-span-3">
                  <label className="block text-[#274830] font-medium mb-1">
                    รหัสเคส
                  </label>
                  <input
                    type="text"
                    value={formData.id}
                    onChange={e => handleChange('id', e.target.value)}
                    placeholder="สร้างรหัสเคส"
                    className="w-full px-3 py-2 rounded-xl border border-[#cfe6d3] bg-[#fdfdfd] font-mono text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#52be6c]"
                  />
                </div>

                {/* วันที่ผ่าตัด */}
                <div className="md:col-span-4">
                  <label className="block text-[#274830] font-medium mb-1 flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-[#48ab61]" />
                    <span>วันที่ผ่าตัด</span>
                  </label>
                  <input
                    type="date"
                    value={formData.date}
                    onChange={e => handleChange('date', e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#cfe6d3] bg-[#fdfdfd] text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#52be6c] font-sans"
                  />
                </div>

                {/* HN */}
                <div className="md:col-span-5">
                  <label className="block text-[#274830] font-medium mb-1">
                    HN (Hospital Number)
                  </label>
                  <input
                    type="text"
                    value={formData.hn}
                    onChange={e => handleChange('hn', e.target.value)}
                    placeholder="กรอก HN (เช่น 6601428)"
                    className="w-full px-3 py-2 rounded-xl border border-[#cfe6d3] bg-[#fdfdfd] font-mono text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#52be6c]"
                  />
                </div>

                {/* ชื่อ - นามสกุล */}
                <div className="md:col-span-6">
                  <label className="block text-[#274830] font-medium mb-1">
                    ชื่อ - นามสกุล
                  </label>
                  <input
                    type="text"
                    value={formData.patientName}
                    onChange={e => handleChange('patientName', e.target.value)}
                    placeholder="กรอกชื่อ - นามสกุล"
                    className="w-full px-3 py-2 rounded-xl border border-[#cfe6d3] bg-[#fdfdfd] text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#52be6c]"
                  />
                </div>

                {/* อายุ (ปี) */}
                <div className="md:col-span-2">
                  <label className="block text-[#274830] font-medium mb-1">
                    อายุ (ปี)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="125"
                    value={formData.age || ''}
                    onChange={e => handleChange('age', parseInt(e.target.value) || 0)}
                    placeholder="ระบุอายุ"
                    className="w-full px-3 py-2 rounded-xl border border-[#cfe6d3] bg-[#fdfdfd] text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#52be6c] text-center"
                  />
                </div>

                {/* ประเภทผู้ป่วย (ผู้ป่วยใน / ผู้ป่วยนอก) */}
                <div className="md:col-span-4">
                  <label className="block text-[#274830] font-medium mb-1">
                    ประเภทผู้ป่วย
                  </label>
                  <div className="flex items-center gap-4 pt-1.5">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="patientType"
                        checked={formData.patientType === 'IPD'}
                        onChange={() => handleChange('patientType', 'IPD')}
                        className="w-4 h-4 text-[#48ab61] accent-[#48ab61]"
                      />
                      <span className="text-slate-700 font-medium">ผู้ป่วยใน (IPD)</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="patientType"
                        checked={formData.patientType === 'OPD'}
                        onChange={() => handleChange('patientType', 'OPD')}
                        className="w-4 h-4 text-[#48ab61] accent-[#48ab61]"
                      />
                      <span className="text-slate-700 font-medium">ผู้ป่วยนอก (OPD)</span>
                    </label>
                  </div>
                </div>

                {/* Pre-op diagnosis */}
                <div className="md:col-span-12">
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[#274830] font-medium">
                      Pre-op diagnosis — การวินิจฉัยก่อนผ่าตัด
                    </label>
                    <span className="text-[11px] text-[#2c8a42] font-semibold flex items-center gap-1">
                      <Sparkles className="w-3 h-3" />
                      <span>พิมพ์ A-Z เช่น พิมพ์ A เพื่อดู Acute appendicitis</span>
                    </span>
                  </div>
                  <AlphabetTemplateInput
                    category="diagnosis"
                    value={formData.preOpDiagnosis}
                    onChange={val => handleChange('preOpDiagnosis', val)}
                    placeholder="กรอกการวินิจฉัยก่อนผ่าตัด (พิมพ์ตัวอักษร เช่น A ระบบจะขึ้นเทมเพลตหมวด A ให้เลือกและแก้ไขได้)..."
                    badgeTitle="Dx A-Z"
                  />
                </div>

                {/* Post-op diagnosis */}
                <div className="md:col-span-12">
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[#274830] font-medium">
                      Post-op diagnosis — การวินิจฉัยหลังผ่าตัด
                    </label>
                    <span className="text-[11px] text-[#2c8a42] font-semibold flex items-center gap-1">
                      <Sparkles className="w-3 h-3" />
                      <span>พิมพ์ A-Z เพื่อเลือกเทมเพลตและปรับแก้ข้อมูลได้</span>
                    </span>
                  </div>
                  <AlphabetTemplateInput
                    category="diagnosis"
                    value={formData.postOpDiagnosis}
                    onChange={val => handleChange('postOpDiagnosis', val)}
                    placeholder="กรอกการวินิจฉัยหลังผ่าตัด (พิมพ์ตัวอักษร เช่น A เพื่อดูรายการหมวด A เช่น Acute suppurative appendicitis)..."
                    badgeTitle="Dx A-Z"
                  />
                </div>
              </div>
            </div>

            {/* SECTION 2: ข้อมูลการผ่าตัด */}
            <div className="bg-white rounded-2xl p-5 shadow-xs border border-[#d2e8d6] space-y-4">
              <div className="flex items-center gap-2.5 pb-2 border-b border-[#e5f0e7]">
                <span className="flex items-center justify-center w-7 h-7 rounded-full bg-[#48ab61] text-white font-bold text-sm shadow-xs">
                  2
                </span>
                <h2 className="text-base font-bold text-[#14391e]">
                  ข้อมูลการผ่าตัด
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 text-xs">
                {/* สาขาการผ่าตัด */}
                <div className="md:col-span-5">
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-[#274830] font-medium">
                      สาขาการผ่าตัด
                    </label>
                    <button
                      type="button"
                      onClick={() => setActiveTab('specialty')}
                      className="text-[10.5px] font-semibold text-[#2c8a42] hover:text-[#195a29] flex items-center gap-0.5 cursor-pointer hover:underline"
                      title="เปิดหน้าสถิติแยกตามสาขา"
                    >
                      <span>ลิงก์: แยกตามสาขา</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                  <AlphabetTemplateInput
                    category="specialty"
                    value={formData.specialty}
                    onChange={val => handleChange('specialty', val)}
                    presetOptions={Array.from(new Set([...specialtiesList, ...SPECIALTIES_LIST]))}
                    placeholder="พิมพ์หรือเลือกสาขาการผ่าตัด (บันทึกเป็นเทมเพลตได้)..."
                    badgeTitle="สาขา"
                    onLockTemplate={(lockedVal) => {
                      addSpecialty(lockedVal, true);
                      showNotification(`บันทึกเทมเพลตสาขา "${lockedVal}" และเชื่อมโยงหัวข้อแยกตามสาขาแล้ว`, 'success');
                    }}
                  />
                </div>

                {/* ขนาดการผ่าตัด */}
                <div className="md:col-span-3">
                  <label className="block text-[#274830] font-medium mb-1">
                    ขนาดการผ่าตัด
                  </label>
                  <div className="flex items-center gap-4 pt-1.5">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="opSize"
                        checked={formData.operationSize === 'Major'}
                        onChange={() => handleChange('operationSize', 'Major')}
                        className="w-4 h-4 text-[#48ab61] accent-[#48ab61]"
                      />
                      <span className="text-slate-700 font-medium">ใหญ่</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="opSize"
                        checked={formData.operationSize === 'Minor'}
                        onChange={() => handleChange('operationSize', 'Minor')}
                        className="w-4 h-4 text-[#48ab61] accent-[#48ab61]"
                      />
                      <span className="text-slate-700 font-medium">เล็ก</span>
                    </label>
                  </div>
                </div>

                {/* ความเร่งด่วน */}
                <div className="md:col-span-4">
                  <label className="block text-[#274830] font-medium mb-1">
                    ความเร่งด่วน
                  </label>
                  <div className="flex items-center gap-4 pt-1.5">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="urgency"
                        checked={formData.urgency === 'Elective'}
                        onChange={() => handleChange('urgency', 'Elective')}
                        className="w-4 h-4 text-emerald-600 accent-emerald-600"
                      />
                      <span className="text-emerald-700 font-medium">Elective</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="urgency"
                        checked={formData.urgency === 'Emergency'}
                        onChange={() => handleChange('urgency', 'Emergency')}
                        className="w-4 h-4 text-rose-600 accent-rose-600"
                      />
                      <span className="text-rose-700 font-medium">Emergency</span>
                    </label>
                  </div>
                </div>

                {/* หัวข้อผู้ป่วยประเภท: ODS, MIS, ผู้ป่วยประเภททั่วไป */}
                <div className="md:col-span-12 p-3.5 rounded-2xl bg-[#f2f8f4] border border-[#cbe4d0] space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-[#14391e] flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-[#44ab5d]" />
                      <span>ผู้ป่วยประเภท (ODS / MIS / ผู้ป่วยประเภททั่วไป)</span>
                    </label>
                    <span className="text-[11px] text-[#3d6945] font-medium hidden sm:inline">
                      จำแนกประเภทบริการผ่าตัดเพื่อการจัดเก็บสถิติ
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
                    <label className={`flex items-center justify-between p-2.5 rounded-xl border transition-all cursor-pointer ${
                      formData.patientServiceType === 'ODS'
                        ? 'bg-white border-[#52be6c] text-[#164322] shadow-xs ring-1 ring-[#52be6c]'
                        : 'bg-white/80 border-[#d2e7d6] text-slate-700 hover:bg-white'
                    }`}>
                      <div className="flex items-center gap-2.5">
                        <input
                          type="radio"
                          name="patientServiceType"
                          checked={formData.patientServiceType === 'ODS'}
                          onChange={() => handleChange('patientServiceType', 'ODS')}
                          className="w-4 h-4 text-[#44ab5d] accent-[#44ab5d]"
                        />
                        <div>
                          <span className="font-bold text-xs">ผู้ป่วยประเภท ODS</span>
                          <span className="block text-[10px] text-slate-500">One Day Surgery (วันเดียวกลับ)</span>
                        </div>
                      </div>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-[#dcf2e1] text-[#1c602d] font-bold">ODS</span>
                    </label>

                    <label className={`flex items-center justify-between p-2.5 rounded-xl border transition-all cursor-pointer ${
                      formData.patientServiceType === 'MIS'
                        ? 'bg-white border-[#8b5cf6] text-[#4c1d95] shadow-xs ring-1 ring-[#8b5cf6]'
                        : 'bg-white/80 border-[#d2e7d6] text-slate-700 hover:bg-white'
                    }`}>
                      <div className="flex items-center gap-2.5">
                        <input
                          type="radio"
                          name="patientServiceType"
                          checked={formData.patientServiceType === 'MIS'}
                          onChange={() => handleChange('patientServiceType', 'MIS')}
                          className="w-4 h-4 text-[#8b5cf6] accent-[#8b5cf6]"
                        />
                        <div>
                          <span className="font-bold text-xs">ผู้ป่วยประเภท MIS</span>
                          <span className="block text-[10px] text-slate-500">Minimally Invasive (ส่องกล้อง)</span>
                        </div>
                      </div>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-purple-100 text-purple-700 font-bold">MIS</span>
                    </label>

                    <label className={`flex items-center justify-between p-2.5 rounded-xl border transition-all cursor-pointer ${
                      (!formData.patientServiceType || formData.patientServiceType === 'General')
                        ? 'bg-white border-[#0284c7] text-[#0369a1] shadow-xs ring-1 ring-[#0284c7]'
                        : 'bg-white/80 border-[#d2e7d6] text-slate-700 hover:bg-white'
                    }`}>
                      <div className="flex items-center gap-2.5">
                        <input
                          type="radio"
                          name="patientServiceType"
                          checked={!formData.patientServiceType || formData.patientServiceType === 'General'}
                          onChange={() => handleChange('patientServiceType', 'General')}
                          className="w-4 h-4 text-[#0284c7] accent-[#0284c7]"
                        />
                        <div>
                          <span className="font-bold text-xs">ผู้ป่วยประเภททั่วไป</span>
                          <span className="block text-[10px] text-slate-500">General Surgery (หัตถการทั่วไป)</span>
                        </div>
                      </div>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-sky-100 text-sky-700 font-bold">ทั่วไป</span>
                    </label>
                  </div>
                </div>

                {/* ชื่อแพทย์ผู้ทำการผ่าตัด */}
                <div className="md:col-span-12">
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[#274830] font-medium">
                      ชื่อแพทย์ผู้ทำการผ่าตัด
                    </label>
                    <span className="text-[11px] text-[#2c8a42] font-semibold flex items-center gap-1">
                      <Sparkles className="w-3 h-3" />
                      <span>พิมพ์หรือเลือกแพทย์ (เรียง A-Z / จดจำอัตโนมัติ)</span>
                    </span>
                  </div>
                  <AlphabetTemplateInput
                    category="surgeon"
                    presetOptions={SURGEONS_LIST}
                    value={formData.surgeon}
                    onChange={val => handleChange('surgeon', val)}
                    placeholder="พิมพ์หรือเลือกชื่อแพทย์ผู้ทำการผ่าตัด..."
                    badgeTitle="แพทย์ A-Z"
                  />
                </div>

                {/* พยาบาลผ่าตัด 3 ช่อง */}
                <div className="md:col-span-4">
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-slate-700 font-semibold">
                      พยาบาลคนที่ 1 (Assistant)
                    </label>
                    <span className="text-[10px] text-rose-500 font-medium">จำเป็นต้องระบุ</span>
                  </div>
                  <AlphabetTemplateInput
                    category="nurse"
                    presetOptions={NURSES_LIST}
                    value={formData.scrubNurse}
                    onChange={val => handleChange('scrubNurse', val)}
                    placeholder="พิมพ์หรือเลือกชื่อพยาบาลคนที่ 1..."
                    badgeTitle="พยาบาล A-Z"
                  />
                </div>

                <div className="md:col-span-4">
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-slate-700 font-semibold">
                      พยาบาลคนที่ 2 (Scrub)
                    </label>
                    <span className="text-[10px] text-rose-500 font-medium">จำเป็นต้องระบุ</span>
                  </div>
                  <AlphabetTemplateInput
                    category="nurse"
                    presetOptions={NURSES_LIST}
                    value={formData.circulatingNurse}
                    onChange={val => handleChange('circulatingNurse', val)}
                    placeholder="พิมพ์หรือเลือกชื่อพยาบาลคนที่ 2..."
                    badgeTitle="พยาบาล A-Z"
                  />
                </div>

                <div className="md:col-span-4">
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-slate-700 font-semibold">
                      พยาบาลคนที่ 3 (Circulate)
                    </label>
                  </div>
                  <AlphabetTemplateInput
                    category="nurse"
                    presetOptions={NURSES_LIST}
                    value={formData.assistantNurse || ''}
                    onChange={val => handleChange('assistantNurse', val)}
                    placeholder="พิมพ์หรือเลือกชื่อพยาบาลคนที่ 3..."
                    badgeTitle="พยาบาล A-Z"
                  />
                </div>

                {/* Info badges for Nurses */}
                <div className="md:col-span-12 flex flex-wrap items-center gap-3 py-1">
                  <div className="flex items-center gap-1.5 text-[11px] text-[#1e612f] bg-[#eef8f1] px-3 py-1.5 rounded-lg border border-[#c5e6cb]">
                    <Info className="w-3.5 h-3.5 text-[#2c8a42] shrink-0" />
                    <span>ต้องระบุชื่อพยาบาลอย่างน้อย 2 คน (พยาบาลคนที่ 1 และ 2 จำเป็นต้องระบุ)</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-[11px] text-[#2c5336] bg-[#f4fbf5] px-3 py-1.5 rounded-lg border border-[#d2e8d6]">
                    <CheckCircle className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                    <span>ตรวจสอบชื่อคนที่ 1-2 ก่อนบันทึกข้อมูลครบถ้วน</span>
                  </div>
                </div>

                {/* Operation — การผ่าตัดที่ทำ (Dynamic rows matching screenshot) */}
                <div className="md:col-span-12 space-y-2 pt-2">
                  <div className="flex items-center justify-between">
                    <label className="text-[#14391e] font-bold flex items-center gap-2">
                      <span>Operation — การผ่าตัดที่ทำ</span>
                    </label>
                    <span className="text-[11px] text-[#2c8a42] flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>พิมพ์ค้นหา ระบบจะประมวลผลแนะนำเทมเพลตให้อัตโนมัติ และปรับแก้ไขข้อมูลได้อิสระ</span>
                    </span>
                  </div>

                  <div className="border border-[#cfe6d3] rounded-xl overflow-visible shadow-2xs bg-white">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-[#f0f8f2] text-[#214b2b] text-[11px] font-semibold border-b border-[#cfe6d3]">
                          <th className="py-2.5 px-3 w-12 text-center">ลำดับ</th>
                          <th className="py-2.5 px-3">รายการ Operation (พิมพ์หรือเลือกเทมเพลตได้อิสระ)</th>
                          <th className="py-2.5 px-3 w-48">หมายเหตุ (ถ้ามี)</th>
                          <th className="py-2.5 px-3 w-12 text-center">จัดการ</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#e7f3e9]">
                        {formData.operations.map((op, idx) => {
                          const linkedMatches = findMatchingProcedureTargets(
                            op.procedureName,
                            categories,
                            formData.specialty
                          );
                          return (
                          <tr key={op.id || idx} className="hover:bg-[#f4fbf5]">
                            <td className="py-2 px-3 text-center font-mono font-medium text-slate-500 align-top pt-3">
                              {idx + 1}
                            </td>
                            <td className="py-2 px-3 space-y-1.5">
                              <OperationTemplateInput
                                value={op.procedureName}
                                code={op.procedureCode}
                                preferredSpecialty={formData.specialty}
                                onChangeName={val => updateOperationRow(idx, { procedureName: val })}
                                onChangeCode={codeVal => updateOperationRow(idx, { procedureCode: codeVal })}
                                onSelectTemplate={tmpl => {
                                  updateOperationRow(idx, {
                                    procedureName: tmpl.name,
                                    procedureCode: tmpl.code
                                  });
                                  // Auto-fill specialty for the main case if template provides one
                                  if (idx === 0) {
                                    if (tmpl.specialty) handleChange('specialty', tmpl.specialty);
                                    if (!tmpl.id.startsWith('cat-link-')) {
                                      if (tmpl.size) handleChange('operationSize', tmpl.size);
                                      if (tmpl.woundClass) handleChange('woundClass', tmpl.woundClass);
                                    }
                                  }
                                }}
                                placeholder="พิมพ์หรือเลือกชื่อหัตถการ (เชื่อมโยงกับหมวดหัตถการอัตโนมัติ)..."
                              />
                              {op.procedureName?.trim() && linkedMatches.length > 0 && (
                                <div className="flex flex-wrap items-center gap-1.5 text-[10.5px] text-emerald-700 bg-emerald-50/90 border border-emerald-200/80 rounded-lg px-2 py-1">
                                  <CheckCircle className="w-3 h-3 text-emerald-600 shrink-0" />
                                  <span className="font-semibold">
                                    ลิงค์เข้าหมวดหัตถการ: {linkedMatches.map(m => m.fullName).slice(0, 2).join(', ')}
                                  </span>
                                </div>
                              )}
                            </td>
                            <td className="py-2 px-3">
                              <input
                                type="text"
                                value={op.note || ''}
                                onChange={e => updateOperationRow(idx, { note: e.target.value })}
                                placeholder="ระบุหมายเหตุ (ถ้ามี)"
                                className="w-full px-2.5 py-1.5 rounded-lg border border-[#cfe6d3] bg-white text-slate-800 text-xs focus:outline-none focus:ring-1 focus:ring-[#52be6c]"
                              />
                            </td>
                            <td className="py-2 px-3 text-center">
                              <button
                                type="button"
                                onClick={() => removeOperationRow(idx)}
                                className="p-1 rounded text-slate-400 hover:text-rose-500 hover:bg-rose-50 transition-colors cursor-pointer"
                                title="ลบรายการนี้"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </td>
                          </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={addOperationRow}
                      className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-[#eef8f1] hover:bg-[#e2f3e6] border border-[#a8ddb4] text-[#1c602d] transition-colors flex items-center gap-1.5 shadow-2xs cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>เพิ่ม Operation</span>
                    </button>
                  </div>
                </div>

                {/* สิทธิการรักษา */}
                <div className="md:col-span-12 pt-2">
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[#274830] font-semibold">
                      สิทธิการรักษา
                    </label>
                    <span className="text-[10px] text-slate-400">
                      บัตรทอง / ประกันสังคม / ข้าราชการ / ชำระเงินเอง (เลือกหรือพิมพ์ได้)
                    </span>
                  </div>
                  <AlphabetTemplateInput
                    category="benefit"
                    presetOptions={BENEFIT_SCHEMES_LIST}
                    value={formData.benefitScheme}
                    onChange={val => handleChange('benefitScheme', val)}
                    placeholder="เลือกหรือพิมพ์สิทธิการรักษา..."
                    badgeTitle="สิทธิ A-Z"
                  />
                </div>

                {/* กล่องหัวข้อ: Class แผล และการเฝ้าระวัง SSI (Surgical Site Infection) */}
                <div className="md:col-span-12 p-4 rounded-2xl bg-gradient-to-br from-[#f8fcf9] via-white to-[#f2f9f4] border border-[#bfe2c6] shadow-2xs space-y-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#e2f0e5]">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-[#e2f3e6] text-[#1c602d] flex items-center justify-center font-bold text-sm">
                        🩹
                      </div>
                      <div>
                        <div className="font-bold text-[#14391e] text-sm flex items-center gap-2">
                          <span>Class แผล และการเฝ้าระวัง SSI (Surgical Site Infection)</span>
                          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-[#eef8f1] text-[#1c602d] border border-[#cfe6d3]">
                            CDC / WHO Standard
                          </span>
                        </div>
                        <p className="text-[10.5px] text-[#3d6945]">
                          บันทึกการจำแนกประเภทความสะอาดของแผลผ่าตัด ควบคู่กับการเฝ้าระวังการติดเชื้อแผลผ่าตัด (SSI)
                        </p>
                      </div>
                    </div>

                    {/* Benchmark Risk Badge */}
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold">
                      <span className="text-slate-500">ความเสี่ยง SSI คาดการณ์:</span>
                      <span className={`px-2.5 py-0.5 rounded-full font-mono text-[10.5px] font-bold ${
                        formData.woundClass === 'I Clean' 
                          ? 'bg-[#eaf5ed] text-[#1c602d] border border-[#bfe2c6]'
                          : formData.woundClass === 'II Clean contaminated'
                          ? 'bg-[#e0f2fe] text-[#0369a1] border border-[#bae6fd]'
                          : formData.woundClass === 'III Contaminated'
                          ? 'bg-[#fef3c7] text-[#92400e] border border-[#fde68a]'
                          : 'bg-[#fee2e2] text-[#991b1b] border border-[#fecaca]'
                      }`}>
                        {formData.woundClass === 'I Clean' && 'ต่ำ (< 2%)'}
                        {formData.woundClass === 'II Clean contaminated' && 'ปานกลาง (5 - 10%)'}
                        {formData.woundClass === 'III Contaminated' && 'สูง (10 - 20%)'}
                        {formData.woundClass === 'IV Dirty' && 'แผลติดเชื้อเดิม (> 25 - 40%)'}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5">
                    {/* ฟิลด์ที่ 1: Class แผล */}
                    <div className="md:col-span-6 space-y-1.5">
                      <div className="flex items-center justify-between">
                        <label className="text-[#274830] font-semibold text-xs flex items-center gap-1">
                          <span>1. Class แผล (ประเภทแผลผ่าตัด)</span>
                          <span className="text-rose-500">*</span>
                        </label>
                        <span className="text-[10px] text-slate-400 font-mono">
                          {formData.woundClass.split(' ')[0]}
                        </span>
                      </div>

                      <select
                        value={formData.woundClass}
                        onChange={e => handleChange('woundClass', e.target.value as WoundClassType)}
                        className="w-full px-3 py-2 rounded-xl border border-[#cfe6d3] bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#52be6c] font-medium text-xs shadow-2xs"
                      >
                        <option value="I Clean">Class I Clean (แผลสะอาด)</option>
                        <option value="II Clean contaminated">Class II Clean contaminated (แผลสะอาดกึ่งปนเปื้อน)</option>
                        <option value="III Contaminated">Class III Contaminated (แผลปนเปื้อน)</option>
                        <option value="IV Dirty">Class IV Dirty (แผลติดเชื้อ/แผลสกปรก)</option>
                      </select>

                      {/* รายละเอียดคำอธิบาย Class แผล */}
                      <p className="text-[10.5px] text-slate-500 bg-white/70 p-2 rounded-lg border border-[#e5f0e7] leading-relaxed">
                        {formData.woundClass === 'I Clean' && (
                          <span>💡 <strong>Class I Clean:</strong> แผลผ่าตัดสะอาด ไม่เปิดเข้าทางเดินหายใจ ทางเดินอาหาร ทางเดินปัสสาวะ หรือระบบสืบพันธุ์ ไม่มีการอักเสบ</span>
                        )}
                        {formData.woundClass === 'II Clean contaminated' && (
                          <span>💡 <strong>Class II Clean contaminated:</strong> ผ่าตัดเปิดเข้าทางเดินหายใจ ทางเดินอาหาร หรือทางเดินปัสสาวะ ภายใต้สภาวะควบคุม โดยไม่มีการรั่วไหลผิดปกติ</span>
                        )}
                        {formData.woundClass === 'III Contaminated' && (
                          <span>💡 <strong>Class III Contaminated:</strong> แผลเปิดสดจากการบาดเจ็บ หรือมีของเหลวทางเดินอาหารรั่วไหล หรือมีการอักเสบเฉียบพลันที่ยังไม่มีหนอง</span>
                        )}
                        {formData.woundClass === 'IV Dirty' && (
                          <span>💡 <strong>Class IV Dirty:</strong> แผลบาดเจ็บเก่ามีเนื้อตาย หรือมีหนอง/อวัยวะภายในทะลุ มีการติดเชื้อทางคลินิกอยู่แล้วก่อนผ่าตัด</span>
                        )}
                      </p>
                    </div>

                    {/* ฟิลด์ที่ 2: หัวข้อ SSI */}
                    <div className="md:col-span-6 space-y-1.5">
                      <div className="flex items-center justify-between">
                        <label className="text-[#274830] font-semibold text-xs flex items-center gap-1">
                          <span>2. หัวข้อ SSI (การเฝ้าระวังและการติดเชื้อแผลผ่าตัด)</span>
                          <span className="text-rose-500">*</span>
                        </label>
                        <span className="text-[10px] text-[#1c602d] font-semibold">
                          เฝ้าระวัง 30 วัน
                        </span>
                      </div>

                      <select
                        value={formData.followUp?.ssiResult || 'ไม่พบการติดเชื้อ'}
                        onChange={e => {
                          const val = e.target.value;
                          setFormData(prev => ({
                            ...prev,
                            followUp: {
                              ...prev.followUp,
                              ssiResult: val
                            }
                          }));
                        }}
                        className={`w-full px-3 py-2 rounded-xl border bg-white focus:outline-none focus:ring-2 focus:ring-[#52be6c] font-medium text-xs shadow-2xs ${
                          formData.followUp?.ssiResult && formData.followUp.ssiResult !== 'ไม่พบการติดเชื้อ'
                            ? 'border-amber-400 text-amber-900 bg-amber-50/40'
                            : 'border-[#cfe6d3] text-slate-800'
                        }`}
                      >
                        <option value="ไม่พบการติดเชื้อ">ไม่พบการติดเชื้อ (No SSI)</option>
                        <option value="อยู่ระหว่างเฝ้าระวัง 30 วัน">อยู่ระหว่างเฝ้าระวัง 30 วัน (Under Surveillance)</option>
                        <option value="Superficial SSI">Superficial Incisional SSI (ติดเชื้อผิวแผล/ชั้นไขมันใต้ผิวหนัง)</option>
                        <option value="Deep Incisional SSI">Deep Incisional SSI (ติดเชื้อชั้นพังผืด/กล้ามเนื้อ)</option>
                        <option value="Organ/Space SSI">Organ/Space SSI (ติดเชื้อในช่องอวัยวะ/ช่องโพรงร่างกาย)</option>
                      </select>

                      {/* SSI Note / Details if active */}
                      <div className="pt-0.5">
                        <input
                          type="text"
                          value={formData.followUp?.note || ''}
                          onChange={e => setFormData(prev => ({
                            ...prev,
                            followUp: {
                              ...prev.followUp,
                              note: e.target.value
                            }
                          }))}
                          placeholder={
                            formData.followUp?.ssiResult && formData.followUp.ssiResult !== 'ไม่พบการติดเชื้อ'
                              ? "ระบุอาการแผล วันที่พบ เชื้อที่เพาะได้ หรือยาปฏิชีวนะที่ให้..."
                              : "บันทึกข้อมูลการตรวจแผลหรือการเฝ้าระวัง SSI เพิ่มเติม (ถ้ามี)"
                          }
                          className="w-full px-3 py-1.5 rounded-xl border border-[#cfe6d3] bg-white text-slate-800 text-[11px] focus:outline-none focus:ring-1 focus:ring-[#52be6c]"
                        />
                      </div>
                    </div>

                    {/* Notification Banner when SSI is recorded */}
                    {formData.followUp?.ssiResult && formData.followUp.ssiResult !== 'ไม่พบการติดเชื้อ' && (
                      <div className="md:col-span-12 p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-[11px] flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 font-medium">
                          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                          <span>
                            บันทึกหัวข้อ SSI: <strong>{formData.followUp.ssiResult}</strong> — ข้อมูลเชื่อมต่อไปยังรายงานประเภทแผลและระบบติดตามเหตุการณ์อัตโนมัติ
                          </span>
                        </div>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-200 text-amber-900 font-bold shrink-0">
                          Surveillance Active
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* SECTION 3: วันและเวลารับบริการ / ผ่าตัด */}
            <div className="bg-white rounded-2xl p-5 shadow-xs border border-[#d2e8d6] space-y-4">
              <div className="flex items-center gap-2.5 pb-2 border-b border-[#e5f0e7]">
                <span className="flex items-center justify-center w-7 h-7 rounded-full bg-[#48ab61] text-white font-bold text-sm shadow-xs">
                  3
                </span>
                <h2 className="text-base font-bold text-[#14391e]">
                  วันและเวลารับบริการ / ผ่าตัด
                </h2>
              </div>

              {/* ช่วงเวลาผ่าตัด */}
              <div className="flex flex-wrap items-center gap-6 text-xs pb-1">
                <span className="font-semibold text-[#274830]">
                  ช่วงเวลาผ่าตัด:
                </span>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="timing"
                    checked={formData.timing === 'in_hours'}
                    onChange={() => handleChange('timing', 'in_hours')}
                    className="w-4 h-4 text-[#48ab61] accent-[#48ab61]"
                  />
                  <span className="text-slate-700 font-medium">ในเวลาราชการ (08:30 - 16:30 น.)</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="timing"
                    checked={formData.timing === 'off_hours'}
                    onChange={() => handleChange('timing', 'off_hours')}
                    className="w-4 h-4 text-[#48ab61] accent-[#48ab61]"
                  />
                  <span className="text-slate-700 font-medium">นอกเวลาราชการ / เวรบ่าย-ดึก</span>
                </label>
                <span className="text-[10px] text-slate-400">| เลือก 1 รายการต่อเคส</span>
              </div>

              {/* 4 Timestamps grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                {/* วัน - เวลาเตรียมผู้ป่วย */}
                <div>
                  <label className="block text-[#274830] font-medium mb-1 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-[#48ab61]" />
                    <span>วัน - เวลาเตรียมผู้ป่วย (Check-in OR)</span>
                  </label>
                  <input
                    type="datetime-local"
                    value={formData.prepTime}
                    onChange={e => handleChange('prepTime', e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#cfe6d3] bg-[#fdfdfd] text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#52be6c]"
                  />
                </div>

                {/* วัน - เวลาเริ่มผ่าตัด */}
                <div>
                  <label className="block text-[#274830] font-medium mb-1 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-emerald-500" />
                    <span>วัน - เวลาเริ่มผ่าตัด (Incision Time)</span>
                  </label>
                  <input
                    type="datetime-local"
                    value={formData.startTime}
                    onChange={e => handleChange('startTime', e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#cfe6d3] bg-[#fdfdfd] text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#52be6c]"
                  />
                </div>

                {/* วัน - เวลาสิ้นสุดผ่าตัด */}
                <div>
                  <label className="block text-[#274830] font-medium mb-1 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-rose-500" />
                    <span>วัน - เวลาสิ้นสุดผ่าตัด (Closing Complete)</span>
                  </label>
                  <input
                    type="datetime-local"
                    value={formData.endTime}
                    onChange={e => handleChange('endTime', e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#cfe6d3] bg-[#fdfdfd] text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#52be6c]"
                  />
                </div>

                {/* วัน - เวลาออกจากห้องผ่าตัด */}
                <div>
                  <label className="block text-[#274830] font-medium mb-1 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-indigo-500" />
                    <span>วัน - เวลาผู้ป่วยออกจากห้องผ่าตัด (Out of OR)</span>
                  </label>
                  <input
                    type="datetime-local"
                    value={formData.exitTime}
                    onChange={e => handleChange('exitTime', e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#cfe6d3] bg-[#fdfdfd] text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#52be6c]"
                  />
                </div>
              </div>

              {/* Duration calculation rows matching UI */}
              <div className="space-y-3 pt-2 text-xs">
                {/* ระยะเวลาผ่าตัดทั้งหมด */}
                <div className="flex flex-wrap items-center gap-3 p-3 rounded-xl bg-[#f4fbf5] border border-[#d2e8d6]">
                  <span className="font-semibold text-[#1c4826] w-44">
                    ระยะเวลาผ่าตัดทั้งหมด:
                  </span>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min="0"
                      value={surgeryHours}
                      onChange={e => {
                        const h = parseInt(e.target.value) || 0;
                        handleChange('surgeryDurationMinutes', h * 60 + surgeryMins);
                      }}
                      className="w-16 px-2.5 py-1.5 text-center font-bold rounded-lg border border-[#cfe6d3] bg-white text-slate-800"
                    />
                    <span className="text-slate-500">ชั่วโมง</span>
                    <input
                      type="number"
                      min="0"
                      max="59"
                      value={surgeryMins}
                      onChange={e => {
                        const m = parseInt(e.target.value) || 0;
                        handleChange('surgeryDurationMinutes', surgeryHours * 60 + m);
                      }}
                      className="w-16 px-2.5 py-1.5 text-center font-bold rounded-lg border border-[#cfe6d3] bg-white text-slate-800"
                    />
                    <span className="text-slate-500">นาที</span>
                  </div>
                  <button
                    type="button"
                    onClick={calculateSurgeryDuration}
                    className="px-3 py-1.5 rounded-lg bg-[#eef8f1] hover:bg-[#e2f3e6] border border-[#b5e0bd] text-[#1c602d] font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Calculator className="w-3.5 h-3.5 text-[#2c8a42]" />
                    <span>คำนวณ</span>
                  </button>
                  <span className="text-[11px] text-[#3d6e49]">
                    เริ่มผ่าตัด → สิ้นสุดผ่าตัด
                  </span>
                </div>

                {/* ระยะเวลารับบริการทั้งหมด */}
                <div className="flex flex-wrap items-center gap-3 p-3 rounded-xl bg-[#f4fbf5] border border-[#d2e8d6]">
                  <span className="font-semibold text-[#1c4826] w-44">
                    ระยะเวลารับบริการทั้งหมด:
                  </span>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min="0"
                      value={serviceHours}
                      onChange={e => {
                        const h = parseInt(e.target.value) || 0;
                        handleChange('serviceDurationMinutes', h * 60 + serviceMins);
                      }}
                      className="w-16 px-2.5 py-1.5 text-center font-bold rounded-lg border border-[#cfe6d3] bg-white text-slate-800"
                    />
                    <span className="text-slate-500">ชั่วโมง</span>
                    <input
                      type="number"
                      min="0"
                      max="59"
                      value={serviceMins}
                      onChange={e => {
                        const m = parseInt(e.target.value) || 0;
                        handleChange('serviceDurationMinutes', serviceHours * 60 + m);
                      }}
                      className="w-16 px-2.5 py-1.5 text-center font-bold rounded-lg border border-[#cfe6d3] bg-white text-slate-800"
                    />
                    <span className="text-slate-500">นาที</span>
                  </div>
                  <button
                    type="button"
                    onClick={calculateServiceDuration}
                    className="px-3 py-1.5 rounded-lg bg-[#eef8f1] hover:bg-[#e2f3e6] border border-[#b5e0bd] text-[#1c602d] font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Calculator className="w-3.5 h-3.5 text-[#2c8a42]" />
                    <span>คำนวณ</span>
                  </button>
                  <span className="text-[11px] text-[#3d6e49]">
                    เตรียมผู้ป่วย → ออกจากห้องผ่าตัด
                  </span>
                </div>
              </div>
            </div>

            {/* SECTION 4: การส่งชิ้นเนื้อ */}
            <div className="bg-white rounded-2xl p-5 shadow-xs border border-[#d2e8d6] space-y-4">
              <div className="flex items-center gap-2.5 pb-2 border-b border-[#e5f0e7]">
                <span className="flex items-center justify-center w-7 h-7 rounded-full bg-[#48ab61] text-white font-bold text-sm shadow-xs">
                  4
                </span>
                <h2 className="text-base font-bold text-[#14391e]">
                  การส่งชิ้นเนื้อ (Pathology Specimen)
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 text-xs">
                {/* สถานะการส่ง */}
                <div className="md:col-span-3">
                  <label className="block text-[#274830] font-medium mb-1">
                    สถานะการส่ง
                  </label>
                  <div className="flex items-center gap-4 pt-1.5">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="pathologyStatus"
                        checked={formData.pathology.status === 'sent'}
                        onChange={() => setFormData(prev => ({
                          ...prev,
                          pathology: { ...prev.pathology, status: 'sent' }
                        }))}
                        className="w-4 h-4 text-[#48ab61] accent-[#48ab61]"
                      />
                      <span className="text-slate-700 font-medium">ส่ง</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="pathologyStatus"
                        checked={formData.pathology.status === 'not_sent'}
                        onChange={() => setFormData(prev => ({
                          ...prev,
                          pathology: { ...prev.pathology, status: 'not_sent' }
                        }))}
                        className="w-4 h-4 text-slate-500 accent-slate-500"
                      />
                      <span className="text-slate-700">ไม่ส่ง</span>
                    </label>
                  </div>
                </div>

                {/* วันที่ส่ง */}
                <div className="md:col-span-4">
                  <label className="block text-[#274830] font-medium mb-1 flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-[#48ab61]" />
                    <span>วันที่ส่ง</span>
                  </label>
                  <input
                    type="date"
                    disabled={formData.pathology.status !== 'sent'}
                    value={formData.pathology.sentDate || formData.date}
                    onChange={e => setFormData(prev => ({
                      ...prev,
                      pathology: { ...prev.pathology, sentDate: e.target.value }
                    }))}
                    className="w-full px-3 py-2 rounded-xl border border-[#cfe6d3] bg-[#fdfdfd] text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#52be6c] disabled:opacity-50"
                  />
                </div>

                {/* รายการชิ้นเนื้อ */}
                <div className="md:col-span-5">
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[#274830] font-medium">
                      รายการชิ้นเนื้อ
                    </label>
                    <span className="text-[10px] text-slate-400">
                      พิมพ์หรือเลือก A-Z (จดจำอัตโนมัติ)
                    </span>
                  </div>
                  {formData.pathology.status === 'sent' ? (
                    <AlphabetTemplateInput
                      category="pathology"
                      presetOptions={DEFAULT_PATHOLOGY_SPECIMENS}
                      value={formData.pathology.specimenName || ''}
                      onChange={val => setFormData(prev => ({
                        ...prev,
                        pathology: { ...prev.pathology, specimenName: val }
                      }))}
                      placeholder="ระบุรายการชิ้นเนื้อ (เช่น Appendix, Gallbladder)..."
                      badgeTitle="ชิ้นเนื้อ A-Z"
                    />
                  ) : (
                    <input
                      type="text"
                      disabled
                      placeholder="ไม่ต้องระบุ (เลือกสถานะ 'ส่ง' ด้านซ้ายหากต้องการระบุ)"
                      className="w-full px-3 py-2 rounded-xl border border-[#cfe6d3] bg-[#f5f5f5] text-slate-400 text-xs opacity-60 cursor-not-allowed"
                    />
                  )}
                </div>
              </div>
            </div>

            {/* SECTION 5: การติดตาม SSI และภาวะแทรกซ้อน */}
            <div className="bg-white rounded-2xl p-5 shadow-xs border border-[#d2e8d6] space-y-4">
              <div className="flex items-center gap-2.5 pb-2 border-b border-[#e5f0e7]">
                <span className="flex items-center justify-center w-7 h-7 rounded-full bg-[#48ab61] text-white font-bold text-sm shadow-xs">
                  5
                </span>
                <h2 className="text-base font-bold text-[#14391e]">
                  การติดตาม SSI และภาวะแทรกซ้อน (ถ้ามี)
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 text-xs">
                {/* ผลการติดตาม SSI */}
                <div className="md:col-span-6">
                  <label className="block text-[#274830] font-medium mb-1">
                    ผลการติดตาม SSI (Surgical Site Infection)
                  </label>
                  <select
                    value={formData.followUp.ssiResult}
                    onChange={e => setFormData(prev => ({
                      ...prev,
                      followUp: { ...prev.followUp, ssiResult: e.target.value }
                    }))}
                    className="w-full px-3 py-2 rounded-xl border border-[#cfe6d3] bg-[#fdfdfd] text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#52be6c] font-medium"
                  >
                    <option value="ไม่พบการติดเชื้อ">ไม่พบการติดเชื้อ (No SSI)</option>
                    <option value="อยู่ระหว่างเฝ้าระวัง 30 วัน">อยู่ระหว่างเฝ้าระวัง 30 วัน (Under Surveillance)</option>
                    <option value="Superficial SSI">Superficial Incisional SSI (ติดเชื้อผิวแผล)</option>
                    <option value="Deep Incisional SSI">Deep Incisional SSI (ติดเชื้อชั้นพังผืด/กล้ามเนื้อ)</option>
                    <option value="Organ/Space SSI">Organ/Space SSI (ติดเชื้อในช่องอวัยวะ)</option>
                  </select>
                </div>

                {/* ตัวชี้วัดภาวะแทรกซ้อนที่พบ */}
                <div className="md:col-span-6">
                  <label className="block text-[#274830] font-medium mb-1">
                    ตัวชี้วัดภาวะแทรกซ้อนที่พบ
                  </label>
                  <select
                    value={formData.followUp.complication}
                    onChange={e => setFormData(prev => ({
                      ...prev,
                      followUp: { ...prev.followUp, complication: e.target.value }
                    }))}
                    className="w-full px-3 py-2 rounded-xl border border-[#cfe6d3] bg-[#fdfdfd] text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#52be6c]"
                  >
                    <option value="ไม่พบภาวะแทรกซ้อน">ไม่พบภาวะแทรกซ้อน</option>
                    <option value="Bleeding/Hemorrhage">Bleeding / เลือดออกผิดปกติในห้องผ่าตัด</option>
                    <option value="Cardiac arrest in OR">Cardiac arrest in OR (หัวใจหยุดเต้นใน OR)</option>
                    <option value="Unplanned re-operation (24h)">Unplanned re-operation ภายใน 24 ชม.</option>
                    <option value="Hypothermia">Hypothermia (ภาวะอุณหภูมิกายต่ำ)</option>
                    <option value="Adverse drug reaction">แพ้ยาหรือสารเคมีเฉียบพลัน</option>
                    <option value="อื่นๆ">อื่นๆ</option>
                  </select>
                </div>

                {/* รายละเอียดเพิ่มเติม */}
                <div className="md:col-span-12">
                  <label className="block text-[#274830] font-medium mb-1">
                    บันทึกการติดตาม / การดูแลเพิ่มเติม
                  </label>
                  <input
                    type="text"
                    value={formData.followUp.note || ''}
                    onChange={e => setFormData(prev => ({
                      ...prev,
                      followUp: { ...prev.followUp, note: e.target.value }
                    }))}
                    placeholder="ระบุบันทึกผลการตรวจติดตามแผล อาการ หรือคำสั่งการรักษาเพิ่มเติม..."
                    className="w-full px-3 py-2 rounded-xl border border-[#cfe6d3] bg-[#fdfdfd] text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#52be6c]"
                  />
                </div>
              </div>
            </div>

            {/* Bottom Save Bar for Mobile/Tablet */}
            <div className="xl:hidden flex items-center justify-between p-4 bg-white rounded-2xl border border-[#d2e8d6]">
              <button
                onClick={createNewCaseTemplate}
                className="px-4 py-2 rounded-xl border border-[#cfe6d3] bg-[#eef8f1] text-[#1c602d] text-xs font-semibold cursor-pointer"
              >
                + เพิ่มเคสใหม่
              </button>
              <button
                onClick={handleSave}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#328e49] to-[#25753b] text-white font-bold text-sm shadow-md cursor-pointer"
              >
                💾 บันทึกข้อมูล
              </button>
            </div>
          </div>
        ) : (
          /* Sub-tab 2: Case Summary Tab */
          <div className="bg-white rounded-2xl p-6 shadow-xs border border-[#d2e8d6] space-y-6">
            <div className="flex items-center justify-between border-b border-[#e5f0e7] pb-4">
              <div>
                <h3 className="text-lg font-bold text-[#14391e]">
                  ผลสรุปบันทึกการผ่าตัด (Case Summary)
                </h3>
                <p className="text-xs text-slate-500">
                  รหัสเคส: {formData.id} | HN: {formData.hn} | วันที่: {formData.date}
                </p>
              </div>
              <span className={`px-3 py-1 rounded-full text-xs font-bold ${formData.urgency === 'Emergency' ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700'}`}>
                {formData.urgency}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="p-4 rounded-xl bg-[#f4fbf5] border border-[#d2e8d6] space-y-2">
                <div className="font-bold text-[#14391e] text-sm">ข้อมูลทั่วไป</div>
                <div>ผู้ป่วย: <span className="font-semibold">{formData.patientName}</span> ({formData.age} ปี)</div>
                <div>ประเภท: <span className="font-semibold">{formData.patientType === 'IPD' ? 'ผู้ป่วยใน (IPD)' : 'ผู้ป่วยนอก (OPD)'}</span></div>
                <div>ประเภทบริการ: <span className="font-bold text-[#1e612f]">{formData.patientServiceType === 'ODS' ? 'ผู้ป่วยประเภท ODS' : formData.patientServiceType === 'MIS' ? 'ผู้ป่วยประเภท MIS' : 'ผู้ป่วยประเภททั่วไป'}</span></div>
                <div>สิทธิการรักษา: <span className="font-semibold">{formData.benefitScheme}</span></div>
                <div>สาขา: <span className="font-semibold text-[#2c8a42]">{formData.specialty}</span> ({formData.operationSize})</div>
                <div>แพทย์ผู้ผ่าตัด: <span className="font-semibold">{formData.surgeon || '-'}</span></div>
                <div>ทีมพยาบาล: <span className="font-medium text-slate-700">1. {formData.scrubNurse || '-'} (Assistant), 2. {formData.circulatingNurse || '-'} (Scrub){formData.assistantNurse ? `, 3. ${formData.assistantNurse} (Circulate)` : ''}</span></div>
                <div>Class แผล: <span className="font-semibold text-[#1c602d]">{formData.woundClass}</span></div>
                <div>หัวข้อ SSI: <span className={`font-semibold ${formData.followUp?.ssiResult && formData.followUp.ssiResult !== 'ไม่พบการติดเชื้อ' ? 'text-amber-700 font-bold' : 'text-[#2a8740]'}`}>{formData.followUp?.ssiResult || 'ไม่พบการติดเชื้อ'}</span></div>
              </div>

              <div className="p-4 rounded-xl bg-[#f4fbf5] border border-[#d2e8d6] space-y-2">
                <div className="font-bold text-[#14391e] text-sm">การวินิจฉัยและเวลา</div>
                <div>Pre-op Dx: <span className="font-mono text-slate-700">{formData.preOpDiagnosis || '-'}</span></div>
                <div>Post-op Dx: <span className="font-mono text-slate-700">{formData.postOpDiagnosis || '-'}</span></div>
                <div>ระยะเวลาผ่าตัด: <span className="font-bold text-[#2a8740]">{surgeryHours} ชม. {surgeryMins} นาที</span></div>
                <div>ระยะเวลารับบริการ: <span className="font-bold text-[#1c602d]">{serviceHours} ชม. {serviceMins} นาที</span></div>
                <div>ช่วงเวลา: <span>{formData.timing === 'in_hours' ? 'ในเวลาราชการ' : 'นอกเวลาราชการ'}</span></div>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[#f4fbf5] border border-[#d2e8d6] space-y-2 text-xs">
              <div className="font-bold text-[#14391e] text-sm">รายการ Operation ที่ทำ</div>
              <ul className="list-disc list-inside space-y-1">
                {formData.operations.map((op, idx) => (
                  <li key={idx} className="text-slate-700">
                    <span className="font-semibold text-[#2a8740]">{op.procedureName}</span>
                    {op.note && <span className="text-slate-400 italic ml-2">({op.note})</span>}
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={() => setActiveSubTab('form')}
                className="px-4 py-2 rounded-xl bg-[#eef8f1] hover:bg-[#e2f3e6] text-[#1c602d] text-xs font-semibold border border-[#cfe6d3] cursor-pointer"
              >
                กลับไปแก้ไขข้อมูล
              </button>
              <button
                onClick={() => setActiveTab('stats_monthly')}
                className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#44ab5d] to-[#2d8745] hover:from-[#3a9951] hover:to-[#25753b] text-white text-xs font-bold flex items-center gap-1.5 shadow-md shadow-[#44ab5d]/20 cursor-pointer"
              >
                <span>ดูภาพรวมสถิติรายเดือน</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Right Sidebar Control Panel (Matching image mockup perfectly) */}
      <aside className="w-full xl:w-80 p-4 lg:p-6 space-y-4 xl:border-l border-[#d8ebd9] bg-[#f4f8f5] shrink-0">
        {/* Panel 1: แก้ไขเคสเดิม */}
        <div className="bg-white rounded-2xl p-4.5 shadow-xs border border-[#d2e8d6] space-y-3.5">
          <div className="flex items-center gap-2 text-[#184825] font-bold text-sm">
            <Search className="w-4 h-4 text-[#44ab5d]" />
            <span>แก้ไขเคสเดิม</span>
          </div>

          {/* Search tabs: ค้นหาด้วยรหัสเคส | ค้นหาด้วย HN */}
          <div className="grid grid-cols-2 p-1 rounded-xl bg-[#ebf5ed] text-[11px] font-semibold text-center">
            <button
              type="button"
              onClick={() => setSearchTab('caseId')}
              className={`py-1.5 rounded-lg transition-all ${
                searchTab === 'caseId'
                  ? 'bg-white text-[#184825] shadow-2xs font-bold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              ค้นหาด้วยรหัสเคส
            </button>
            <button
              type="button"
              onClick={() => setSearchTab('hn')}
              className={`py-1.5 rounded-lg transition-all ${
                searchTab === 'hn'
                  ? 'bg-white text-[#184825] shadow-2xs font-bold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              ค้นหาด้วย HN
            </button>
          </div>

          {/* Search input + Open button */}
          <div className="space-y-2">
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSearch()}
              placeholder={searchTab === 'caseId' ? 'กรอกรหัสเคส (เช่น TPP-OR-2570-01)' : 'กรอก HN (เช่น 6601428)'}
              className="w-full px-3 py-2 rounded-xl border border-[#cfe6d3] bg-[#fdfdfd] text-xs font-mono text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#52be6c]"
            />
            <button
              type="button"
              onClick={handleSearch}
              className="w-full py-2 rounded-xl bg-gradient-to-r from-[#44ab5d] to-[#2d8745] hover:from-[#3a9951] hover:to-[#25753b] text-white font-semibold text-xs transition-colors flex items-center justify-center gap-1.5 shadow-xs cursor-pointer"
            >
              <Search className="w-3.5 h-3.5" />
              <span>เปิดข้อมูล</span>
            </button>
          </div>

          <p className="text-[11px] text-slate-500 leading-tight">
            เปิดข้อมูลเพื่อแก้ไขและบันทึกการเปลี่ยนแปลงในเคสเดิม (ไม่สร้างเคสใหม่)
          </p>

          {/* Action buttons: + เพิ่มเคสใหม่ | 💾 บันทึกข้อมูล */}
          <div className="grid grid-cols-2 gap-2 pt-1">
            <button
              type="button"
              onClick={createNewCaseTemplate}
              className="py-2.5 px-3 rounded-xl border border-[#a8ddb4] bg-[#eef8f1] hover:bg-[#e2f3e6] text-[#1c602d] font-bold text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>เพิ่มเคสใหม่</span>
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="py-2.5 px-3 rounded-xl bg-gradient-to-r from-[#328e49] to-[#25753b] hover:from-[#2a7a3e] hover:to-[#1e612f] text-white font-bold text-xs shadow-md shadow-[#328e49]/25 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>บันทึกข้อมูล</span>
            </button>
          </div>

          {/* ปุ่มนำเข้าข้อมูลจากไฟล์ Excel/CSV/JSON */}
          <button
            type="button"
            onClick={() => setIsImportModalOpen(true)}
            className="w-full py-2.5 px-3 rounded-xl border border-[#a8ddb4] bg-gradient-to-r from-[#f0f9f3] via-white to-[#e8f6ec] hover:bg-[#e4f5e8] text-[#1c602d] font-bold text-xs transition-all flex items-center justify-center gap-2 shadow-2xs cursor-pointer group"
          >
            <Upload className="w-4 h-4 text-[#3ba554] group-hover:scale-110 transition-transform" />
            <span>นำเข้าข้อมูลจากไฟล์ (.xlsx, .csv)</span>
          </button>

          {/* Auto-save Switch Card */}
          <div className="p-3 rounded-xl bg-[#eef8f1] border border-[#cbe4d0] flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <CheckCircle className={`w-5 h-5 shrink-0 ${autoSave ? 'text-[#2c8a42]' : 'text-slate-400'}`} />
              <div className="leading-tight">
                <div className="text-xs font-bold text-[#14391e]">
                  {autoSave ? 'บันทึกอัตโนมัติเปิดอยู่' : 'ปิดบันทึกอัตโนมัติ'}
                </div>
                <div className="text-[10px] text-[#2c6b38]">
                  {autoSave
                    ? cloudUser
                      ? 'บันทึกข้อมูลลง Firebase Firestore อัตโนมัติ'
                      : 'เก็บในเครื่องอัตโนมัติ (เข้าสู่ระบบเพื่อซิงค์คลาวด์)'
                    : 'กดปุ่ม "บันทึกข้อมูล" เพื่อบันทึก'}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setAutoSave(!autoSave)}
              className={`w-11 h-6 flex items-center rounded-full p-1 transition-colors duration-200 ease-in-out cursor-pointer ${
                autoSave ? 'bg-[#44ab5d]' : 'bg-slate-300'
              }`}
              title="สลับโหมดบันทึกอัตโนมัติ"
            >
              <div
                className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ease-in-out ${
                  autoSave ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* Button: ประวัติการแก้ไข */}
          <button
            type="button"
            onClick={() => setShowHistoryModal(true)}
            className="w-full py-2 px-3 rounded-xl border border-[#cfe6d3] hover:bg-[#f4fbf5] text-[#204929] font-medium text-xs transition-colors flex items-center justify-center gap-1.5"
          >
            <Clock className="w-3.5 h-3.5 text-[#44ab5d]" />
            <span>ประวัติการแก้ไข</span>
          </button>

          {/* Delete case button with inline 2-step confirmation */}
          {confirmDeleteCase ? (
            <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 space-y-1.5">
              <div className="text-[11px] font-bold text-rose-800 text-center">
                ยืนยันลบเคส {formData.id} ?
              </div>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    handleDeleteCurrentCase();
                    setConfirmDeleteCase(false);
                  }}
                  className="flex-1 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-bold cursor-pointer"
                >
                  ยืนยันลบ
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDeleteCase(false)}
                  className="flex-1 py-1 rounded-lg bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 text-[11px] font-semibold cursor-pointer"
                >
                  ยกเลิก
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmDeleteCase(true)}
              className="w-full py-1.5 text-slate-400 hover:text-rose-600 text-[11px] flex items-center justify-center gap-1 transition-colors cursor-pointer"
            >
              <Trash2 className="w-3 h-3" />
              <span>ลบเคสนี้ออกจากฐานข้อมูล</span>
            </button>
          )}
        </div>

        {/* Panel 2: เชื่อมข้อมูลอัตโนมัติ */}
        <div className="bg-white rounded-2xl p-4.5 shadow-xs border border-[#d2e8d6] space-y-3">
          <div className="flex items-center gap-2 text-[#184825] font-bold text-sm">
            <Info className="w-4 h-4 text-[#44ab5d]" />
            <span>เชื่อมข้อมูลอัตโนมัติ</span>
          </div>

          <div className="space-y-2 text-xs">
            <div className="flex items-center justify-between text-slate-600 py-1 border-b border-[#e7f3e9]">
              <span className="flex items-center gap-1.5">⚙️ <span>Operation</span></span>
              <span className="text-[11px] text-[#2c8a42] font-medium">→ หัตถการ / รายการผ่าตัด</span>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('specialty')}
              className="w-full flex items-center justify-between text-slate-600 hover:text-[#184825] hover:bg-[#f4fbf5] px-1 rounded-lg py-1 border-b border-[#e7f3e9] transition-colors cursor-pointer"
              title="คลิกเพื่อเปิดหน้ารายงานแยกตามสาขา"
            >
              <span className="flex items-center gap-1.5">🩺 <span>สาขา</span></span>
              <span className="text-[11px] text-[#2c8a42] font-semibold">→ แยกตามสาขา</span>
            </button>
            <div className="flex items-center justify-between text-slate-600 py-1 border-b border-[#e7f3e9]">
              <span className="flex items-center gap-1.5">🩹 <span>Class แผล</span></span>
              <span className="text-[11px] text-[#2c8a42] font-medium">→ ประเภทแผล</span>
            </div>
            <div className="flex items-center justify-between text-slate-600 py-1 border-b border-[#e7f3e9]">
              <span className="flex items-center gap-1.5">📑 <span>ชิ้นเนื้อ</span></span>
              <span className="text-[11px] text-[#2c8a42] font-medium">→ ติดตาม / สถิติรายเดือน</span>
            </div>
            <div className="flex items-center justify-between text-slate-600 py-1 border-b border-[#e7f3e9]">
              <span className="flex items-center gap-1.5">⚙️ <span>ภาวะแทรกซ้อน</span></span>
              <span className="text-[11px] text-[#2c8a42] font-medium">→ ติดตามและเหตุการณ์</span>
            </div>
            <div className="flex items-center justify-between text-slate-600 py-1">
              <span className="flex items-center gap-1.5">⏱️ <span>ช่วงเวลาผ่าตัด</span></span>
              <span className="text-[11px] text-[#2c8a42] font-medium">→ สถิติรายเดือน</span>
            </div>
          </div>

          <div className="p-2.5 rounded-xl bg-[#eef8f1] border border-[#cbe4d0] text-[11px] text-[#1c602d] flex items-center gap-2">
            <span className="text-base">📊</span>
            <div>
              <span className="font-semibold">แก้ไขแล้ว</span> ผลสรุปปรับตามข้อมูลล่าสุด
              <div className="text-[10px] text-[#33683f] font-medium">
                สรุปรายเดือน • ไตรมาส • รายปี
              </div>
            </div>
          </div>
        </div>

        {/* Panel 3: Quick Cases Switcher */}
        <div className="bg-white rounded-2xl p-4.5 shadow-xs border border-[#d2e8d6] space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-[#14391e]">
              เคสปี 2570 ({cases.length})
            </span>
            {cases.length > 0 ? (
              <select
                value={caseMonthFilter === 'all' ? 'all' : String(caseMonthFilter)}
                onChange={e =>
                  setCaseMonthFilter(e.target.value === 'all' ? 'all' : Number(e.target.value))
                }
                className="text-[11px] font-semibold text-[#1e582b] bg-[#eef8f1] border border-[#cde3d1] rounded-lg px-2 py-0.5 outline-none cursor-pointer"
                title="กรองรายชื่อเคสตามเดือนปีงบประมาณ 2570"
              >
                <option value="all">ทุกเดือน</option>
                {MONTHS_THAI.map((m, idx) => (
                  <option key={m} value={String(idx)}>
                    {m} {idx <= 2 ? '69' : '70'}
                  </option>
                ))}
              </select>
            ) : (
              <span className="text-[10px] text-[#3d6e49]">คลิกเพื่อเปิด</span>
            )}
          </div>

          <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
            {cases.length === 0 ? (
              <div className="p-3.5 text-center rounded-xl bg-[#f7faf8] border border-dashed border-[#cfe6d3] text-slate-400 space-y-1.5">
                <span className="inline-block p-1.5 rounded-full bg-[#eef8f1] text-[#2c8a42]">
                  <Sparkles className="w-3.5 h-3.5" />
                </span>
                <p className="text-xs font-bold text-[#1e5829]">พร้อมใช้งานเดือนใหม่ (ปี 2570)</p>
                <p className="text-[10px] text-slate-500 leading-relaxed">
                  ยังไม่มีเคสที่บันทึก กรอกรายละเอียดผู้ป่วยทางด้านซ้ายแล้วกดปุ่ม "บันทึกข้อมูล"
                </p>
              </div>
            ) : (() => {
              const filteredCases =
                caseMonthFilter === 'all'
                  ? cases
                  : cases.filter(c => getFiscalMonthIdx(c.date) === caseMonthFilter);

              if (filteredCases.length === 0) {
                return (
                  <div className="p-3 text-center rounded-xl bg-[#f7faf8] border border-dashed border-[#cfe6d3] text-[11px] text-slate-500">
                    ไม่พบรายชื่อผู้ป่วยในเดือนที่เลือก
                  </div>
                );
              }

              return filteredCases.map(c => {
                const isSelected = c.id === formData.id;
                return (
                  <button
                    key={c.id}
                    onClick={() => {
                      setCurrentCase(c);
                      setFormData(c);
                    }}
                    className={`w-full p-2 rounded-xl text-left text-xs transition-colors border ${
                      isSelected
                        ? 'bg-[#e7f5ec] border-[#69c67f] text-[#12421f] font-semibold'
                        : 'bg-white border-[#e5f0e7] text-slate-700 hover:bg-[#f4fbf5]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[11px] text-[#2a8740] font-bold">{c.id}</span>
                      <span className="text-[10px] text-slate-400">{c.date}</span>
                    </div>
                    <div className="truncate text-slate-800">
                      {c.patientName || 'ไม่ระบุชื่อ'} <span className="text-slate-400 font-normal">({c.hn})</span>
                    </div>
                  </button>
                );
              });
            })()}
          </div>
        </div>
      </aside>

      {/* History Audit Modal */}
      <HistoryModal
        isOpen={showHistoryModal}
        onClose={() => setShowHistoryModal(false)}
        surgeryCase={formData}
      />

      {/* Batch File Import Modal (.xlsx, .xls, .csv, .json) */}
      <ImportCasesModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        onImport={(newCases) => addMultipleCases(newCases)}
      />
    </div>
  );
};
