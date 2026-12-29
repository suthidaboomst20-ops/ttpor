import React, { useState } from 'react';
import { useOR } from '../context/ORContext';
import { IncidentCategory, IncidentFollowUp, RiskSeverity, SurgeryCase } from '../types/or-types';
import { 
  OFFICIAL_INCIDENT_TOPICS, 
  INCIDENT_CATEGORIES_CONFIG, 
  OfficialIncidentTopicItem,
  getTopicConfig 
} from '../data/officialIncidentTopics';
import { 
  ClipboardList, 
  Calendar, 
  Plus, 
  Search, 
  AlertTriangle, 
  CheckCircle2, 
  Clock, 
  Trash2, 
  Edit3, 
  ChevronLeft, 
  ChevronRight, 
  X, 
  Save, 
  ShieldAlert, 
  FileText,
  User,
  Activity,
  ArrowRightCircle,
  FileSearch,
  HeartHandshake,
  BookOpen,
  Info,
  Check,
  AlertOctagon
} from 'lucide-react';

const SEVERITY_LEVELS: Array<{ code: RiskSeverity; label: string; desc: string; badgeClass: string }> = [
  { code: 'A', label: 'ระดับ A (มีโอกาสเกิด แต่ยังไม่เกิด)', desc: 'Near miss / แผนงานความเสี่ยง', badgeClass: 'bg-[#eaf5ed] text-[#1c602d] border border-[#bfe2c6]' },
  { code: 'B', label: 'ระดับ B (เกิดเหตุแล้ว ไม่ถึงตัวผู้ป่วย)', desc: 'ตรวจพบและหยุดได้ทันก่อนถึงผู้ป่วย', badgeClass: 'bg-[#e2f3e7] text-[#1e612f] border border-[#aee0b9]' },
  { code: 'C', label: 'ระดับ C (ถึงตัวผู้ป่วย แต่ไม่เกิดอันตราย)', desc: 'ถึงตัวผู้ป่วย สังเกตอาการ ไม่มีผลเสีย', badgeClass: 'bg-[#fff8e6] text-[#8a5d00] border border-[#f5dc9e]' },
  { code: 'D', label: 'ระดับ D (ถึงตัวผู้ป่วย ต้องเฝ้าระวังเพิ่ม)', desc: 'ต้องตรวจติดตามสัญญาณชีพหรือดูแลเพิ่ม', badgeClass: 'bg-[#fff1e0] text-[#9a4b00] border border-[#fed6a4]' },
  { code: 'E', label: 'ระดับ E (เกิดอันตรายชั่วคราว ต้องรักษา)', desc: 'ต้องให้การรักษา ชดเชย หรือให้ยาเพิ่มเติม', badgeClass: 'bg-[#ffebee] text-[#b71c1c] border border-[#ffcdd2]' },
  { code: 'F', label: 'ระดับ F (อันตรายชั่วคราว ต้องนอน รพ. นานขึ้น)', desc: 'กระทบระยะเวลานอนรักษาใน รพ.', badgeClass: 'bg-[#fce4ec] text-[#880e4f] border border-[#f8bbd0]' },
  { code: 'G', label: 'ระดับ G (เกิดอันตรายถาวร/ทุพพลภาพ)', desc: 'ส่งผลกระทบต่อการทำงานของอวัยวะถาวร', badgeClass: 'bg-[#f3e5f5] text-[#4a148c] border border-[#e1bee7]' },
  { code: 'H', label: 'ระดับ H (ต้องช่วยฟื้นคืนชีพ CPR)', desc: 'วิกฤติต้องกู้ชีพทันทีใน OR/PACU', badgeClass: 'bg-[#ffebee] text-[#b71c1c] border border-[#ef9a9a]' },
  { code: 'I', label: 'ระดับ I (เสียชีวิตจากเหตุการณ์)', desc: 'Sentinel Event สูญเสียชีวิต', badgeClass: 'bg-[#d32f2f] text-white border border-[#b71c1c]' }
];

export const FollowUpView: React.FC = () => {
  const { 
    incidents, 
    cases, 
    addIncident, 
    updateIncident, 
    deleteIncident, 
    showNotification 
  } = useOR();

  // Calendar State
  const [calendarDate, setCalendarDate] = useState<Date>(new Date(2026, 9, 1)); // Oct 2026 based on seed
  const [selectedDayString, setSelectedDayString] = useState<string>('2026-10-09');

  // Filters
  const [activeCategoryFilter, setActiveCategoryFilter] = useState<IncidentCategory | 'all'>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterSeverity, setFilterSeverity] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Guide drawer toggle
  const [showTopicGuide, setShowTopicGuide] = useState(false);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingIncident, setEditingIncident] = useState<IncidentFollowUp | null>(null);

  // Form Fields
  const [formCategory, setFormCategory] = useState<IncidentCategory>('complications_ssi');
  const [formTopic, setFormTopic] = useState<string>('การติดเชื้อแผลผ่าตัด (Surgical Site Infection - SSI)');
  const [formCaseId, setFormCaseId] = useState('');
  const [formHn, setFormHn] = useState('');
  const [formPatientName, setFormPatientName] = useState('');
  const [formDate, setFormDate] = useState(selectedDayString);
  const [formType, setFormType] = useState<IncidentFollowUp['eventType']>('SSI');
  const [formTitle, setFormTitle] = useState('');
  const [formSeverity, setFormSeverity] = useState<RiskSeverity>('C');
  const [formDetail, setFormDetail] = useState('');
  const [formActionTaken, setFormActionTaken] = useState('');
  const [formReporter, setFormReporter] = useState('');
  const [formStatus, setFormStatus] = useState<'pending' | 'in_progress' | 'resolved'>('in_progress');

  // Calendar calculations
  const year = calendarDate.getFullYear();
  const month = calendarDate.getMonth(); // 0-indexed

  const monthNamesThai = [
    'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
    'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'
  ];

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOfWeek = new Date(year, month, 1).getDay(); // 0 is Sunday

  const prevMonth = () => {
    setCalendarDate(new Date(year, month - 1, 1));
  };

  const nextMonth = () => {
    setCalendarDate(new Date(year, month + 1, 1));
  };

  // Helper when changing topic in modal: auto-populate severity & placeholders
  const handleTopicChange = (newTopicName: string) => {
    setFormTopic(newTopicName);
    const topicConfig = OFFICIAL_INCIDENT_TOPICS.find(t => t.topic === newTopicName || t.shortName === newTopicName);
    if (topicConfig) {
      setFormCategory(topicConfig.category);
      setFormSeverity(topicConfig.defaultSeverity);
      setFormType(
        topicConfig.category === 'complications_ssi' ? 'SSI' :
        topicConfig.category === 'clinical_safety' ? 'OR_SAFETY' :
        topicConfig.category === 'refer_reop' ? 'UNPLANNED_REOP' :
        topicConfig.category === 'pathology' ? 'PATHOLOGY' : 'STAFF_SAFETY'
      );
      if (!formTitle || formTitle.startsWith('บันทึก') || formTitle === formTopic) {
        setFormTitle(topicConfig.topic);
      }
    }
  };

  // Helper when changing category in modal
  const handleCategoryChange = (newCategory: IncidentCategory) => {
    setFormCategory(newCategory);
    const availableTopics = OFFICIAL_INCIDENT_TOPICS.filter(t => t.category === newCategory);
    if (availableTopics.length > 0) {
      handleTopicChange(availableTopics[0].topic);
    }
  };

  // Open modal for add
  const handleOpenAdd = (dateOverride?: string, preselectedTopic?: OfficialIncidentTopicItem) => {
    setEditingIncident(null);
    const dateToUse = dateOverride || selectedDayString || new Date().toISOString().split('T')[0];
    
    // Default to first case if available
    const defaultCase = cases[0];
    setFormCaseId(defaultCase?.id || '');
    setFormHn(defaultCase?.hn || '');
    setFormPatientName(defaultCase?.patientName || '');
    setFormDate(dateToUse);

    if (preselectedTopic) {
      setFormCategory(preselectedTopic.category);
      setFormTopic(preselectedTopic.topic);
      setFormTitle(preselectedTopic.topic);
      setFormSeverity(preselectedTopic.defaultSeverity);
      setFormType(
        preselectedTopic.category === 'complications_ssi' ? 'SSI' :
        preselectedTopic.category === 'clinical_safety' ? 'OR_SAFETY' :
        preselectedTopic.category === 'refer_reop' ? 'UNPLANNED_REOP' :
        preselectedTopic.category === 'pathology' ? 'PATHOLOGY' : 'STAFF_SAFETY'
      );
    } else {
      setFormCategory('complications_ssi');
      setFormTopic('การติดเชื้อแผลผ่าตัด (Surgical Site Infection - SSI)');
      setFormTitle('การติดเชื้อแผลผ่าตัด (Surgical Site Infection - SSI)');
      setFormSeverity('C');
      setFormType('SSI');
    }

    setFormDetail('');
    setFormActionTaken('');
    setFormReporter(defaultCase?.scrubNurse || 'พว. ผู้รับผิดชอบห้องผ่าตัด');
    setFormStatus('in_progress');
    setIsModalOpen(true);
  };

  // Open modal for edit
  const handleOpenEdit = (inc: IncidentFollowUp) => {
    setEditingIncident(inc);
    setFormCaseId(inc.caseId);
    setFormHn(inc.hn);
    setFormPatientName(inc.patientName);
    setFormDate(inc.eventDate);
    setFormType(inc.eventType);
    setFormTitle(inc.title);
    setFormSeverity(inc.severity);
    setFormDetail(inc.detail);
    setFormActionTaken(inc.actionTaken);
    setFormReporter(inc.reporter);
    setFormStatus(inc.status);

    // Match topic or category
    const matchedTopic = OFFICIAL_INCIDENT_TOPICS.find(t => t.topic === inc.topic || inc.title.includes(t.shortName) || inc.title.includes(t.topic));
    if (matchedTopic) {
      setFormCategory(matchedTopic.category);
      setFormTopic(matchedTopic.topic);
    } else if (inc.category) {
      setFormCategory(inc.category);
      setFormTopic(inc.topic || OFFICIAL_INCIDENT_TOPICS.filter(t => t.category === inc.category)[0]?.topic || '');
    } else {
      setFormCategory('complications_ssi');
      setFormTopic(inc.topic || inc.title);
    }

    setIsModalOpen(true);
  };

  // When Case ID is selected in modal form, auto-fill HN and Patient name
  const handleSelectCaseInForm = (caseId: string) => {
    setFormCaseId(caseId);
    if (!caseId) {
      setFormHn('-');
      setFormPatientName('ไม่ระบุเคสเฉพาะ / อุบัติการณ์ทั่วไป');
      return;
    }
    const matched = cases.find(c => c.id === caseId);
    if (matched) {
      setFormHn(matched.hn);
      setFormPatientName(matched.patientName);
    }
  };

  // Save Modal
  const handleSaveModal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim()) {
      showNotification('กรุณาระบุหัวข้อเหตุการณ์/การติดตาม', 'error');
      return;
    }

    const payload: Partial<IncidentFollowUp> = {
      caseId: formCaseId || 'N/A',
      hn: formHn || '-',
      patientName: formPatientName || 'ไม่ระบุผู้ป่วย',
      eventDate: formDate,
      eventType: formType,
      category: formCategory,
      topic: formTopic,
      title: formTitle,
      severity: formSeverity,
      detail: formDetail,
      actionTaken: formActionTaken,
      reporter: formReporter || 'เจ้าหน้าที่ OR',
      status: formStatus
    };

    if (editingIncident) {
      updateIncident({
        ...editingIncident,
        ...payload
      } as IncidentFollowUp);
    } else {
      const newInc: IncidentFollowUp = {
        id: `INC-${Date.now().toString().slice(-6)}`,
        ...(payload as any)
      };
      addIncident(newInc);
    }
    setIsModalOpen(true);
    setIsModalOpen(false);
  };

  // Filter incidents
  const filteredIncidents = incidents.filter(inc => {
    const matchesSearch = 
      inc.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inc.patientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inc.hn.includes(searchQuery) ||
      (inc.topic && inc.topic.toLowerCase().includes(searchQuery.toLowerCase())) ||
      inc.caseId.toLowerCase().includes(searchQuery.toLowerCase());

    // Category match: either exact inc.category, or topic match
    const topicConfig = inc.topic ? getTopicConfig(inc.topic) : undefined;
    const itemCategory = inc.category || topicConfig?.category;

    const matchesCategory = 
      activeCategoryFilter === 'all' || 
      itemCategory === activeCategoryFilter;

    const matchesStatus = filterStatus === 'all' || inc.status === filterStatus;
    const matchesSeverity = filterSeverity === 'all' || inc.severity === filterSeverity;

    return matchesSearch && matchesCategory && matchesStatus && matchesSeverity;
  });

  // Incidents on selected date
  const incidentsOnSelectedDate = incidents.filter(inc => inc.eventDate === selectedDayString);
  const surgeriesOnSelectedDate = cases.filter(c => c.date === selectedDayString);

  // Category statistics counts
  const categoryCounts: Record<string, number> = {
    all: incidents.length,
    clinical_safety: incidents.filter(i => (i.category === 'clinical_safety' || getTopicConfig(i.topic)?.category === 'clinical_safety')).length,
    refer_reop: incidents.filter(i => (i.category === 'refer_reop' || getTopicConfig(i.topic)?.category === 'refer_reop')).length,
    complications_ssi: incidents.filter(i => (i.category === 'complications_ssi' || getTopicConfig(i.topic)?.category === 'complications_ssi')).length,
    pathology: incidents.filter(i => (i.category === 'pathology' || getTopicConfig(i.topic)?.category === 'pathology')).length,
    staff_quality: incidents.filter(i => (i.category === 'staff_quality' || getTopicConfig(i.topic)?.category === 'staff_quality')).length
  };

  // Sentinel count
  const sentinelCount = incidents.filter(i => ['G', 'H', 'I'].includes(i.severity) || getTopicConfig(i.topic)?.isSentinel).length;
  const inProgressCount = incidents.filter(i => i.status === 'in_progress').length;

  // Selected topic config in modal
  const currentTopicConfig = OFFICIAL_INCIDENT_TOPICS.find(t => t.topic === formTopic) || OFFICIAL_INCIDENT_TOPICS[0];

  return (
    <div className="flex-1 p-4 lg:p-6 space-y-5 overflow-y-auto bg-[#f4f8f5] text-[#1c3321] min-h-screen">
      {/* 1. Header Banner - Clean Pastel Matcha Aesthetic */}
      <div className="bg-white rounded-2xl p-5 shadow-xs border border-[#d8ebd9] flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-[#389b4f] to-[#5ec277] text-white flex items-center justify-center shadow-md shadow-[#389b4f]/25">
            <ClipboardList className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-xl font-bold tracking-tight text-[#14371c]">
                รายการติดตามและเหตุการณ์ในห้องผ่าตัด
              </h1>
              <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#eef8f1] text-[#1c602d] border border-[#bfe2c6]">
                5 หมวดหมู่หลัก • 13 หัวข้อคุณภาพ
              </span>
            </div>
            <p className="text-xs text-[#3d6645] mt-0.5">
              ระบบบันทึกและเฝ้าระวังอุบัติการณ์ ความปลอดภัยทางคลินิก SSI 30 วัน การส่งต่อ ชิ้นเนื้อ และความปลอดภัยบุคลากร OR
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setShowTopicGuide(!showTopicGuide)}
            className={`px-3.5 py-2.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
              showTopicGuide 
                ? 'bg-[#e5f5e8] border-[#aee0b9] text-[#1e612f] shadow-xs' 
                : 'bg-white border-[#cfe6d3] text-[#2c5335] hover:bg-[#f4fbf5]'
            }`}
          >
            <BookOpen className="w-4 h-4 text-[#389b4f]" />
            <span>{showTopicGuide ? 'ซ่อนคู่มือ 13 หัวข้อ' : 'คู่มือ 13 หัวข้อมาตรฐาน'}</span>
          </button>

          <button
            onClick={() => handleOpenAdd()}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#328e49] to-[#25753b] hover:from-[#2a7d3f] hover:to-[#1e6331] text-white font-bold text-xs shadow-md shadow-[#328e49]/30 transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>บันทึกเหตุการณ์ / ติดตามใหม่</span>
          </button>
        </div>
      </div>

      {/* 2. Key Metrics Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="bg-white p-3.5 rounded-2xl border border-[#d8ebd9] shadow-xs">
          <div className="text-[11px] font-medium text-slate-500">เหตุการณ์ทั้งหมด</div>
          <div className="text-2xl font-bold font-mono text-[#1a5528] mt-0.5">{categoryCounts.all}</div>
          <div className="text-[10px] text-slate-400 mt-0.5">บันทึกสะสมปีงบ 2569</div>
        </div>

        <div className="bg-white p-3.5 rounded-2xl border border-rose-200/80 shadow-xs">
          <div className="text-[11px] font-medium text-rose-700 flex items-center gap-1">
            <AlertOctagon className="w-3.5 h-3.5 text-rose-600" />
            <span>Sentinel Events</span>
          </div>
          <div className="text-2xl font-bold font-mono text-rose-600 mt-0.5">{sentinelCount}</div>
          <div className="text-[10px] text-rose-500 mt-0.5">ระดับความรุนแรง E-I</div>
        </div>

        <div className="bg-white p-3.5 rounded-2xl border border-[#d8ebd9] shadow-xs">
          <div className="text-[11px] font-medium text-purple-700 flex items-center gap-1">
            <Activity className="w-3.5 h-3.5 text-purple-600" />
            <span>SSI & ภาวะแทรกซ้อน</span>
          </div>
          <div className="text-2xl font-bold font-mono text-purple-800 mt-0.5">{categoryCounts.complications_ssi}</div>
          <div className="text-[10px] text-purple-600 mt-0.5">เฝ้าระวังแผล 30 วัน</div>
        </div>

        <div className="bg-white p-3.5 rounded-2xl border border-[#d8ebd9] shadow-xs">
          <div className="text-[11px] font-medium text-amber-700 flex items-center gap-1">
            <ArrowRightCircle className="w-3.5 h-3.5 text-amber-600" />
            <span>ส่งต่อ & ผ่าตัดซ้ำ</span>
          </div>
          <div className="text-2xl font-bold font-mono text-amber-800 mt-0.5">{categoryCounts.refer_reop}</div>
          <div className="text-[10px] text-amber-600 mt-0.5">Refer & Re-operation</div>
        </div>

        <div className="bg-white p-3.5 rounded-2xl border border-[#d8ebd9] shadow-xs">
          <div className="text-[11px] font-medium text-sky-700 flex items-center gap-1">
            <FileSearch className="w-3.5 h-3.5 text-sky-600" />
            <span>ส่งตรวจชิ้นเนื้อพยาธิ</span>
          </div>
          <div className="text-2xl font-bold font-mono text-sky-800 mt-0.5">{categoryCounts.pathology}</div>
          <div className="text-[10px] text-sky-600 mt-0.5">ติดตามผลจากแล็บ</div>
        </div>

        <div className="bg-white p-3.5 rounded-2xl border border-[#d8ebd9] shadow-xs">
          <div className="text-[11px] font-medium text-[#2d733d] flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-[#2d733d]" />
            <span>กำลังติดตาม (Active)</span>
          </div>
          <div className="text-2xl font-bold font-mono text-[#2d733d] mt-0.5">{inProgressCount}</div>
          <div className="text-[10px] text-[#3f8c51] mt-0.5">อยู่ระหว่างการดูแลรักษา</div>
        </div>
      </div>

      {/* 3. Collapsible Official Incident Topics Guide (13 Official Topics from User's Quality Chart) */}
      {showTopicGuide && (
        <div className="bg-white rounded-2xl p-5 shadow-xs border border-[#cfe6d3] space-y-4 animate-in fade-in duration-200">
          <div className="flex items-center justify-between pb-3 border-b border-[#e5f0e7]">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-[#eaf5ed] text-[#1e612f]">
                <BookOpen className="w-4 h-4" />
              </div>
              <h2 className="text-sm font-bold text-[#14371c]">
                คู่มือหัวข้ออุบัติการณ์และเหตุการณ์มาตรฐานห้องผ่าตัด (13 หัวข้อตามเกณฑ์คุณภาพ รพ.ทองผาภูมิ)
              </h2>
            </div>
            <span className="text-xs text-slate-500">คลิกที่หัวข้อเพื่อเปิดบันทึกข้อมูลด่วน</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {OFFICIAL_INCIDENT_TOPICS.map((topicItem, idx) => (
              <div
                key={topicItem.id}
                className="p-3.5 rounded-xl border border-[#d8ebd9] bg-[#fbfdfb] hover:bg-[#f2faf4] hover:border-[#aee0b9] transition-all flex flex-col justify-between space-y-2.5 text-xs group"
              >
                <div>
                  <div className="flex items-center justify-between gap-1.5 mb-1.5">
                    <span className="text-[10px] font-bold font-mono px-2 py-0.5 rounded-md bg-[#eef8f1] text-[#1c602d] border border-[#cfe6d3]">
                      #{idx + 1} {topicItem.categoryLabel.split(' ')[0]}
                    </span>
                    <span className="text-[10px] font-bold font-mono px-1.5 py-0.5 rounded bg-slate-100 text-slate-700">
                      เกณฑ์: ระดับ {topicItem.defaultSeverity}
                    </span>
                  </div>

                  <h3 className="font-bold text-[#14371c] group-hover:text-[#25753b] transition-colors leading-snug">
                    {topicItem.topic}
                  </h3>
                  
                  <p className="text-[11px] text-slate-600 mt-1 line-clamp-2 leading-relaxed">
                    {topicItem.description}
                  </p>
                </div>

                <div className="pt-2 border-t border-[#eaf3eb] flex items-center justify-between">
                  <span className="text-[10px] text-slate-400">
                    {topicItem.isSentinel ? '⚠️ Sentinel Event' : topicItem.requiresCase ? '🔗 ต้องระบุเคสผ่าตัด' : '🏢 อุบัติการณ์ทั่วไป/บุคลากร'}
                  </span>
                  <button
                    onClick={() => handleOpenAdd(undefined, topicItem)}
                    className="text-[11px] font-bold text-[#236e35] hover:text-[#195227] flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>บันทึกหัวข้อนี้</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. Category Filter Tabs matching 5 Official Domains */}
      <div className="bg-white rounded-2xl p-2.5 shadow-xs border border-[#d8ebd9] flex flex-wrap items-center gap-2">
        {INCIDENT_CATEGORIES_CONFIG.map(cat => {
          const isSelected = activeCategoryFilter === cat.id;
          const count = categoryCounts[cat.id] ?? 0;

          return (
            <button
              key={cat.id}
              onClick={() => setActiveCategoryFilter(cat.id as any)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer ${
                isSelected
                  ? 'bg-[#328e49] text-white shadow-sm shadow-[#328e49]/30'
                  : 'bg-[#f7faf8] text-[#2c4e33] hover:bg-[#eef8f1] border border-[#cfe6d3]'
              }`}
            >
              <span>{cat.label}</span>
              <span className={`text-[10px] font-mono font-bold px-1.5 py-0.2 rounded-full ${
                isSelected ? 'bg-white/25 text-white' : 'bg-[#e0f1e3] text-[#1e612f]'
              }`}>
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* 5. Main Working Area: Calendar & Event Table/Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Column: Calendar Picker (5 Cols) */}
        <div className="lg:col-span-5 bg-white rounded-2xl p-5 shadow-xs border border-[#d8ebd9] space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-[#e5f0e7]">
            <div className="flex items-center gap-2 font-bold text-[#14371c] text-sm">
              <Calendar className="w-4 h-4 text-[#389b4f]" />
              <span>ปฏิทินเลือกวันบันทึก / ติดตาม</span>
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={prevMonth}
                className="p-1 rounded-lg hover:bg-[#eef8f1] text-[#2c5335] cursor-pointer"
                title="เดือนก่อนหน้า"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="text-xs font-semibold px-2 text-[#1c3321]">
                {monthNamesThai[month]} {year + 543}
              </span>
              <button
                onClick={nextMonth}
                className="p-1 rounded-lg hover:bg-[#eef8f1] text-[#2c5335] cursor-pointer"
                title="เดือนถัดไป"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Calendar Table */}
          <div className="space-y-2">
            <div className="grid grid-cols-7 text-center text-[11px] font-semibold text-slate-400">
              <div className="text-rose-500">อา</div>
              <div>จ</div>
              <div>อ</div>
              <div>พ</div>
              <div>พฤ</div>
              <div>ศ</div>
              <div className="text-emerald-600">ส</div>
            </div>

            <div className="grid grid-cols-7 gap-1 text-xs">
              {/* Empty leading days */}
              {Array.from({ length: firstDayOfWeek }).map((_, i) => (
                <div key={`empty-${i}`} className="h-10 rounded-lg p-1 bg-transparent"></div>
              ))}

              {/* Day cells */}
              {Array.from({ length: daysInMonth }).map((_, i) => {
                const dayNum = i + 1;
                const dateKey = `${year}-${String(month + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
                const isSelected = selectedDayString === dateKey;
                
                // Has incidents or surgeries on this date
                const hasIncident = incidents.some(inc => inc.eventDate === dateKey);
                const hasSurgery = cases.some(c => c.date === dateKey);

                return (
                  <button
                    key={`day-${dayNum}`}
                    onClick={() => setSelectedDayString(dateKey)}
                    className={`h-10 rounded-xl p-1 flex flex-col items-center justify-between transition-all relative cursor-pointer ${
                      isSelected
                        ? 'bg-[#328e49] text-white font-bold shadow-md shadow-[#328e49]/30'
                        : 'hover:bg-[#f0f9f2] text-[#244229]'
                    }`}
                  >
                    <span className="text-xs">{dayNum}</span>
                    <div className="flex gap-1 pb-0.5">
                      {hasSurgery && (
                        <span className={`w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-emerald-200' : 'bg-[#43a25b]'}`} title="มีเคสผ่าตัด"></span>
                      )}
                      {hasIncident && (
                        <span className={`w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-amber-300' : 'bg-rose-500'}`} title="มีบันทึกเหตุการณ์"></span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selected Date Summary Box */}
          <div className="p-3.5 rounded-xl bg-[#f7fbf8] border border-[#cfe6d3] text-xs space-y-2.5">
            <div className="flex items-center justify-between font-bold text-[#14371c]">
              <span>วันที่เลือก: {selectedDayString}</span>
              <button
                onClick={() => handleOpenAdd(selectedDayString)}
                className="text-[#25753b] hover:text-[#185328] flex items-center gap-1 text-[11px] font-semibold cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>เพิ่มเหตุการณ์วันนี้</span>
              </button>
            </div>

            <div className="text-[11px] text-slate-600 space-y-1">
              <div className="flex items-center justify-between">
                <span>เคสผ่าตัดในวันนี้:</span>
                <span className="font-semibold text-[#1e612f]">{surgeriesOnSelectedDate.length} เคส</span>
              </div>
              <div className="flex items-center justify-between">
                <span>เหตุการณ์/การติดตาม:</span>
                <span className="font-semibold text-amber-700">{incidentsOnSelectedDate.length} รายการ</span>
              </div>
            </div>

            {/* Quick list of events on this day */}
            {incidentsOnSelectedDate.length > 0 && (
              <div className="space-y-1.5 pt-1.5 border-t border-[#cfe6d3]">
                {incidentsOnSelectedDate.map(inc => (
                  <div
                    key={inc.id}
                    onClick={() => handleOpenEdit(inc)}
                    className="p-2 rounded-lg bg-white border border-[#cfe6d3] hover:border-[#52be6c] cursor-pointer flex items-center justify-between text-[11px] transition-colors"
                  >
                    <span className="truncate max-w-[200px] font-medium text-[#1c3321]">{inc.title}</span>
                    <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-[#eef8f1] text-[#1c602d] font-bold">
                      {inc.severity}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Severity Legend */}
          <div className="p-3 rounded-xl bg-[#fbfdfb] border border-[#e5f0e7] text-[11px] text-slate-600 space-y-1">
            <div className="font-semibold text-[#1a5528]">เกณฑ์ความรุนแรง (Risk Matrix A-I):</div>
            <p className="leading-tight text-slate-500 text-[10.5px]">
              <strong>A-B:</strong> Near Miss / ยังไม่ถึงตัวผู้ป่วย • <strong>C-D:</strong> ถึงตัวผู้ป่วยแต่ไม่เกิดอันตรายรุนแรง • <strong>E-F:</strong> อันตรายชั่วคราว/ต้องรักษา • <strong>G-I:</strong> อันตรายถาวร/กู้ชีพ/เสียชีวิต (Sentinel Event)
            </p>
          </div>
        </div>

        {/* Right Column: Incident & Surveillance List (7 Cols) */}
        <div className="lg:col-span-7 space-y-4">
          {/* Filter Bar */}
          <div className="bg-white rounded-2xl p-4 shadow-xs border border-[#d8ebd9] flex flex-wrap items-center gap-3">
            <div className="flex-1 min-w-[200px] relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="ค้นหาชื่อผู้ป่วย, HN, หัวข้อเหตุการณ์, หรือเลขเคส..."
                className="w-full pl-9 pr-4 py-2 rounded-xl border border-[#cfe6d3] bg-[#fdfdfd] text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#52be6c]"
              />
            </div>

            <select
              value={filterStatus}
              onChange={e => setFilterStatus(e.target.value)}
              className="px-3 py-2 rounded-xl border border-[#cfe6d3] bg-[#fdfdfd] text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#52be6c]"
            >
              <option value="all">ทุกสถานะการติดตาม</option>
              <option value="pending">รอดำเนินการ (Pending)</option>
              <option value="in_progress">กำลังติดตามรักษา (In Progress)</option>
              <option value="resolved">เสร็จสิ้น/ปกติแล้ว (Resolved)</option>
            </select>

            <select
              value={filterSeverity}
              onChange={e => setFilterSeverity(e.target.value)}
              className="px-3 py-2 rounded-xl border border-[#cfe6d3] bg-[#fdfdfd] text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#52be6c]"
            >
              <option value="all">ทุกระดับความรุนแรง</option>
              <option value="A">ระดับ A</option>
              <option value="B">ระดับ B</option>
              <option value="C">ระดับ C</option>
              <option value="D">ระดับ D</option>
              <option value="E">ระดับ E</option>
              <option value="F">ระดับ F</option>
              <option value="G">ระดับ G</option>
              <option value="H">ระดับ H</option>
              <option value="I">ระดับ I</option>
            </select>
          </div>

          {/* Incident Cards List */}
          <div className="space-y-3">
            {filteredIncidents.length === 0 ? (
              <div className="bg-white rounded-2xl p-10 text-center border border-[#d8ebd9] text-slate-400 text-xs space-y-2">
                <ClipboardList className="w-8 h-8 text-slate-300 mx-auto" />
                <p>ไม่พบบันทึกเหตุการณ์ที่ตรงกับเงื่อนไขการค้นหา</p>
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setActiveCategoryFilter('all');
                    setFilterStatus('all');
                    setFilterSeverity('all');
                  }}
                  className="text-xs text-[#25753b] underline font-semibold cursor-pointer"
                >
                  ล้างตัวกรองทั้งหมด
                </button>
              </div>
            ) : (
              filteredIncidents.map(inc => {
                const severityObj = SEVERITY_LEVELS.find(s => s.code === inc.severity) || SEVERITY_LEVELS[2];
                const topicConfig = inc.topic ? getTopicConfig(inc.topic) : undefined;
                const isSentinel = ['G', 'H', 'I'].includes(inc.severity) || topicConfig?.isSentinel;

                return (
                  <div
                    key={inc.id}
                    className="bg-white rounded-2xl p-4.5 shadow-xs border border-[#d8ebd9] hover:border-[#aee0b9] transition-all space-y-3 text-xs"
                  >
                    {/* Header line */}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className={`px-2.5 py-0.5 rounded-full font-bold font-mono text-[11px] ${severityObj.badgeClass}`}>
                          ระดับ {inc.severity}
                        </span>

                        {isSentinel && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-800 border border-rose-300 flex items-center gap-1">
                            <ShieldAlert className="w-3 h-3 text-rose-600" />
                            <span>Sentinel Event</span>
                          </span>
                        )}

                        <span className="font-bold text-[#14371c] text-sm">
                          {inc.title}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold ${
                          inc.status === 'resolved'
                            ? 'bg-[#eaf5ed] text-[#1e612f] border border-[#bfe2c6]'
                            : inc.status === 'in_progress'
                            ? 'bg-amber-50 text-amber-800 border border-amber-200'
                            : 'bg-rose-50 text-rose-800 border border-rose-200'
                        }`}>
                          {inc.status === 'resolved' ? '✓ แก้ไขแล้ว' : inc.status === 'in_progress' ? '⏳ กำลังติดตาม' : '⚠️ รอดำเนินการ'}
                        </span>
                        <div className="text-[11px] text-slate-400 font-mono">
                          {inc.eventDate}
                        </div>
                      </div>
                    </div>

                    {/* Category and Topic Tag */}
                    {(inc.topic || inc.category) && (
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-[#eef8f1] text-[#1c602d] border border-[#cfe6d3]">
                          หมวด: {topicConfig?.categoryLabel || (
                            inc.category === 'clinical_safety' ? 'ความปลอดภัยทางคลินิก' :
                            inc.category === 'refer_reop' ? 'ส่งต่อ & ผ่าตัดซ้ำ' :
                            inc.category === 'complications_ssi' ? 'ภาวะแทรกซ้อน & SSI' :
                            inc.category === 'pathology' ? 'ส่งตรวจพยาธิวิทยา' : 'ความปลอดภัยบุคลากร'
                          )}
                        </span>
                        {inc.topic && inc.topic !== inc.title && (
                          <span className="text-[10px] text-slate-500 font-medium">
                            • หัวข้อหลัก: {inc.topic}
                          </span>
                        )}
                      </div>
                    )}

                    {/* Patient and case reference */}
                    <div className="p-2.5 rounded-xl bg-[#f7fbf8] border border-[#e5f0e7] flex flex-wrap items-center justify-between gap-2 text-[11px]">
                      <div>
                        <span className="text-slate-400">ผู้ป่วย:</span>{' '}
                        <span className="font-semibold text-slate-700">{inc.patientName}</span>{' '}
                        {inc.hn && inc.hn !== '-' && (
                          <span className="text-slate-500 font-mono">(HN: {inc.hn})</span>
                        )}
                      </div>
                      <div>
                        <span className="text-slate-400">เคสผ่าตัด:</span>{' '}
                        <span className="font-mono font-bold text-[#1e612f]">{inc.caseId}</span>
                      </div>
                      <div>
                        <span className="text-slate-400">ผู้รายงาน:</span>{' '}
                        <span className="text-slate-700 font-medium">{inc.reporter}</span>
                      </div>
                    </div>

                    {/* Details */}
                    <div className="space-y-1.5 text-slate-700">
                      <div>
                        <span className="font-semibold text-[#14371c]">รายละเอียด:</span>{' '}
                        {inc.detail || '-'}
                      </div>
                      {inc.actionTaken && (
                        <div className="text-[#1c602d] bg-[#f0f9f2] p-2 rounded-lg border border-[#d2ebd7]">
                          <span className="font-semibold">การดำเนินการ/แก้ไขทันที:</span>{' '}
                          {inc.actionTaken}
                        </div>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="flex justify-end gap-2 pt-1 border-t border-[#eaf3eb]">
                      <button
                        onClick={() => handleOpenEdit(inc)}
                        className="px-3 py-1.5 rounded-lg border border-[#cfe6d3] hover:bg-[#eef8f1] text-[#1e612f] text-[11px] font-semibold flex items-center gap-1 transition-colors cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5 text-[#328e49]" />
                        <span>แก้ไขข้อมูล</span>
                      </button>
                      <button
                        onClick={() => {
                          deleteIncident(inc.id);
                        }}
                        className="px-3 py-1.5 rounded-lg border border-rose-200 hover:bg-rose-50 text-rose-600 text-[11px] font-medium flex items-center gap-1 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>ลบ</span>
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* 6. Modal: Add/Edit Incident with 13 Official Topics and Helper Clinical Guidance */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-xs">
          <div className="w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-[#d8ebd9] overflow-hidden flex flex-col max-h-[92vh] animate-in fade-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#e5f0e7] bg-[#f4f8f5]">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-[#e5f5e8] text-[#1e612f]">
                  <ClipboardList className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-[#14371c] text-base">
                    {editingIncident ? 'แก้ไขบันทึกเหตุการณ์และการติดตาม' : 'บันทึกเหตุการณ์และการติดตามใหม่ (OR Incident)'}
                  </h3>
                  <p className="text-[11px] text-[#3d6645]">
                    อิงตามมาตรฐานความปลอดภัยทางคลินิก 13 หัวข้อคุณภาพ รพ.ทองผาภูมิ
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveModal} className="p-6 space-y-4 text-xs overflow-y-auto flex-1">
              {/* Category & Official Topic Selectors */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#14371c] font-semibold mb-1">
                    1. หมวดหมู่หลัก (5 หมวดคุณภาพ) *
                  </label>
                  <select
                    value={formCategory}
                    onChange={e => handleCategoryChange(e.target.value as IncidentCategory)}
                    className="w-full px-3 py-2 rounded-xl border border-[#cfe6d3] bg-[#fdfdfd] text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#52be6c] font-medium"
                  >
                    <option value="clinical_safety">1. อุบัติการณ์และความปลอดภัยทางคลินิก</option>
                    <option value="refer_reop">2. การส่งต่อและการผ่าตัดซ้ำ (Refer / Re-op)</option>
                    <option value="complications_ssi">3. ภาวะแทรกซ้อนและการติดเชื้อ (SSI)</option>
                    <option value="pathology">4. การส่งตรวจทางพยาธิวิทยา (ชิ้นเนื้อ)</option>
                    <option value="staff_quality">5. ความปลอดภัยบุคลากรและคุณภาพบริการ</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[#14371c] font-semibold mb-1">
                    2. หัวข้อเหตุการณ์มาตรฐาน *
                  </label>
                  <select
                    value={formTopic}
                    onChange={e => handleTopicChange(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#cfe6d3] bg-[#fdfdfd] text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#52be6c] font-medium"
                  >
                    {OFFICIAL_INCIDENT_TOPICS.filter(t => t.category === formCategory).map(t => (
                      <option key={t.id} value={t.topic}>
                        {t.topic}
                      </option>
                    ))}
                    <option value="อื่นๆ">อื่นๆ (ระบุเองในช่องชื่อหัวข้อ)</option>
                  </select>
                </div>
              </div>

              {/* Official Guidance Helper Box */}
              {currentTopicConfig && formTopic !== 'อื่นๆ' && (
                <div className="p-3 rounded-xl bg-[#f0f9f2] border border-[#bfe2c6] text-xs space-y-1">
                  <div className="flex items-center gap-1.5 font-bold text-[#1a5528]">
                    <Info className="w-3.5 h-3.5 text-[#25753b]" />
                    <span>คำแนะนำและเกณฑ์การบันทึก: {currentTopicConfig.topic}</span>
                  </div>
                  <p className="text-[11px] text-slate-600 leading-relaxed">
                    {currentTopicConfig.description}
                  </p>
                  <p className="text-[11px] text-[#1c602d] font-medium">
                    💡 <strong>แนวปฏิบัติ:</strong> {currentTopicConfig.helperNote}
                  </p>
                </div>
              )}

              {/* Title & Date */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-[#14371c] font-semibold mb-1">
                    3. ชื่อหัวข้อเหตุการณ์ / การตรวจติดตาม *
                  </label>
                  <input
                    type="text"
                    required
                    value={formTitle}
                    onChange={e => setFormTitle(e.target.value)}
                    placeholder="เช่น การติดเชื้อแผลผ่าตัด (SSI) - Superficial Incisional แผลเท้าเบาหวาน"
                    className="w-full px-3 py-2 rounded-xl border border-[#cfe6d3] bg-[#fdfdfd] text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#52be6c]"
                  />
                </div>

                <div>
                  <label className="block text-[#14371c] font-semibold mb-1">
                    วันที่เกิดเหตุ / วันที่ติดตาม *
                  </label>
                  <input
                    type="date"
                    required
                    value={formDate}
                    onChange={e => setFormDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#cfe6d3] bg-[#fdfdfd] text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#52be6c]"
                  />
                </div>
              </div>

              {/* Linked Case Dropdown */}
              <div>
                <label className="block text-[#14371c] font-semibold mb-1">
                  4. เคสผ่าตัดที่เกี่ยวข้อง (ดึงข้อมูลจากผู้ป่วยรายบุคคล)
                </label>
                <select
                  value={formCaseId}
                  onChange={e => handleSelectCaseInForm(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#cfe6d3] bg-[#fdfdfd] text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#52be6c] font-mono text-xs"
                >
                  <option value="">-- ไม่ระบุเคสเฉพาะ (เช่น อุบัติการณ์เกี่ยวกับสิ่งแวดล้อมหรือบุคลากรทั่วไป) --</option>
                  {cases.map(c => (
                    <option key={c.id} value={c.id}>
                      [{c.id}] {c.patientName} (HN: {c.hn}) • {c.operations[0]?.procedureName || c.specialty || 'ผ่าตัด'} • {c.date} • {c.surgeon}
                    </option>
                  ))}
                </select>
              </div>

              {/* Patient Name & HN (auto-filled or editable) */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 font-medium mb-1">
                    ชื่อ-สกุล ผู้ป่วย
                  </label>
                  <input
                    type="text"
                    value={formPatientName}
                    onChange={e => setFormPatientName(e.target.value)}
                    placeholder="ชื่อ-สกุล ผู้ป่วย"
                    className="w-full px-3 py-2 rounded-xl border border-[#cfe6d3] bg-[#fdfdfd] text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#52be6c]"
                  />
                </div>

                <div>
                  <label className="block text-slate-600 font-medium mb-1">
                    HN ผู้ป่วย
                  </label>
                  <input
                    type="text"
                    value={formHn}
                    onChange={e => setFormHn(e.target.value)}
                    placeholder="เช่น 6608921"
                    className="w-full px-3 py-2 rounded-xl border border-[#cfe6d3] bg-[#fdfdfd] text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#52be6c] font-mono"
                  />
                </div>
              </div>

              {/* Severity & Status */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#14371c] font-semibold mb-1">
                    ระดับความรุนแรง (Risk Severity Matrix A-I) *
                  </label>
                  <select
                    value={formSeverity}
                    onChange={e => setFormSeverity(e.target.value as RiskSeverity)}
                    className="w-full px-3 py-2 rounded-xl border border-[#cfe6d3] bg-[#fdfdfd] text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#52be6c] font-bold"
                  >
                    {SEVERITY_LEVELS.map(s => (
                      <option key={s.code} value={s.code}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[#14371c] font-semibold mb-1">
                    สถานะการติดตาม
                  </label>
                  <select
                    value={formStatus}
                    onChange={e => setFormStatus(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-xl border border-[#cfe6d3] bg-[#fdfdfd] text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#52be6c] font-semibold"
                  >
                    <option value="pending">⚠️ รอดำเนินการ (Pending)</option>
                    <option value="in_progress">⏳ กำลังติดตามและรักษา (In Progress)</option>
                    <option value="resolved">✓ เสร็จสิ้น / หายเป็นปกติแล้ว (Resolved)</option>
                  </select>
                </div>
              </div>

              {/* Detail */}
              <div>
                <label className="block text-[#14371c] font-semibold mb-1">
                  รายละเอียดเหตุการณ์ / ผลการประเมิน
                </label>
                <textarea
                  rows={2}
                  value={formDetail}
                  onChange={e => setFormDetail(e.target.value)}
                  placeholder={currentTopicConfig?.detailPlaceholder || "ระบุอาการ การตรวจพบ หรือสาเหตุเบื้องต้น..."}
                  className="w-full px-3 py-2 rounded-xl border border-[#cfe6d3] bg-[#fdfdfd] text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#52be6c]"
                />
              </div>

              {/* Action Taken */}
              <div>
                <label className="block text-[#14371c] font-semibold mb-1">
                  การแก้ไข / มาตรการจัดการทันที
                </label>
                <input
                  type="text"
                  value={formActionTaken}
                  onChange={e => setFormActionTaken(e.target.value)}
                  placeholder={currentTopicConfig?.actionPlaceholder || "เช่น ทำแผล เก็บหนองเพาะเชื้อ แจ้งศัลยแพทย์ ปรับยาปฏิชีวนะ..."}
                  className="w-full px-3 py-2 rounded-xl border border-[#cfe6d3] bg-[#fdfdfd] text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#52be6c]"
                />
              </div>

              {/* Reporter */}
              <div>
                <label className="block text-slate-600 font-medium mb-1">
                  ผู้รายงาน / พยาบาลผู้บันทึก
                </label>
                <input
                  type="text"
                  value={formReporter}
                  onChange={e => setFormReporter(e.target.value)}
                  placeholder="ระบุชื่อพยาบาลหรือเจ้าหน้าที่ผู้บันทึก เช่น พว. จิราพร บุญสว่าง"
                  className="w-full px-3 py-2 rounded-xl border border-[#cfe6d3] bg-[#fdfdfd] text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#52be6c]"
                />
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end gap-2.5 pt-3 border-t border-[#e5f0e7]">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium cursor-pointer"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#328e49] to-[#25753b] hover:from-[#2a7d3f] hover:to-[#1e6331] text-white font-bold shadow-md shadow-[#328e49]/30 flex items-center gap-1.5 cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>บันทึกข้อมูล</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
