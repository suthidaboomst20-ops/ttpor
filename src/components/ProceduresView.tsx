import React, { useState, useMemo } from 'react';
import { useOR } from '../context/ORContext';
import { 
  ProcedureCategory, 
  ProcedureSubItem, 
  SurgeryCase 
} from '../types/or-types';
import { HistoryModal } from './HistoryModal';
import { 
  OFFICIAL_OPERATIONS_CATALOG_2569, 
  OperationItemDetail 
} from '../data/officialOperationsData2569';
import {
  getSyncedMonthlyForOperation,
  doesCaseMatchProcedureSubItem
} from '../data/operationProcedureSync';
import { MONTHS_THAI, getFiscalMonthIdx } from '../data/officialReportData2569';
import { 
  Edit, 
  Plus, 
  Minus, 
  Search, 
  Trash2, 
  Eye, 
  ChevronDown, 
  ChevronRight, 
  Check, 
  AlertTriangle, 
  FileText, 
  Settings, 
  User, 
  FolderOpen, 
  Clock, 
  Info, 
  Save, 
  X,
  Stethoscope,
  Bone,
  Baby,
  Smile,
  MoreHorizontal,
  FileSpreadsheet,
  ExternalLink,
  Layers,
  Sparkles,
  Filter,
  CheckCircle2
} from 'lucide-react';

export const ProceduresView: React.FC = () => {
  const { 
    categories, 
    specialtiesList, 
    cases, 
    saveCase, 
    setCurrentCase, 
    setActiveTab, 
    createNewCaseTemplate,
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
    customOperationItems,
    operationManualAdjustments,
    directOperationEntries,
    zeroAllCategoryCounts,
    showNotification 
  } = useOR();

  // Top Filters
  const [selectedFiscalYear, setSelectedFiscalYear] = useState('2570');
  const [selectedMonth, setSelectedMonth] = useState('all');
  const [selectedQuarter, setSelectedQuarter] = useState('all');
  const [filterSpecialty, setFilterSpecialty] = useState('all');
  const [searchProcedureQuery, setSearchProcedureQuery] = useState('');
  const [showPreviewBanner, setShowPreviewBanner] = useState(false);

  const MONTH_CODE_TO_FISCAL_IDX: Record<string, number> = {
    '10': 0, '11': 1, '12': 2,
    '01': 3, '02': 4, '03': 5,
    '04': 6, '05': 7, '06': 8,
    '07': 9, '08': 10, '09': 11
  };
  const activeMonthIdx = selectedMonth !== 'all' ? MONTH_CODE_TO_FISCAL_IDX[selectedMonth] : undefined;
  const QUARTER_TO_MONTHS: Record<string, number[]> = {
    Q1: [0, 1, 2],
    Q2: [3, 4, 5],
    Q3: [6, 7, 8],
    Q4: [9, 10, 11]
  };
  const resolveEditMonthIdx = (item: ProcedureSubItem, delta: number): number | undefined => {
    if (activeMonthIdx !== undefined) return activeMonthIdx;
    if (selectedQuarter !== 'all' && QUARTER_TO_MONTHS[selectedQuarter]) {
      const qMonths = QUARTER_TO_MONTHS[selectedQuarter];
      if (delta < 0) {
        const monthly = item.monthlyCounts && item.monthlyCounts.length === 12 ? item.monthlyCounts : Array(12).fill(0);
        const nonZeroMonth = [...qMonths].reverse().find(m => (monthly[m] || 0) > 0);
        return nonZeroMonth ?? qMonths[0];
      }
      return qMonths[0];
    }
    return undefined;
  };

  // Active Specialty Tab (defaults to 'ศัลยกรรมทั่วไป')
  const [activeSpecialty, setActiveSpecialty] = useState('ศัลยกรรมทั่วไป');

  // Collapse / Expand state for categories
  const [collapsedCategories, setCollapsedCategories] = useState<Record<string, boolean>>({});

  // Collapse / Expand state for nested subgroups
  const [collapsedSubGroups, setCollapsedSubGroups] = useState<Record<string, boolean>>({});

  // Currently selected procedure sub-item for the Right Panel
  // Format: { categoryId: string, categoryName: string, subItemId: string, subItemName: string, fullName: string }
  const [selectedProcTarget, setSelectedProcTarget] = useState<{
    categoryId: string;
    categoryName: string;
    subItemId: string;
    subItemName: string;
    fullName: string;
  }>(() => {
    // Default to Appendectomy : Open if available
    const gs = categories.find(c => c.name === 'Appendectomy');
    if (gs && gs.items.length > 0) {
      return {
        categoryId: gs.id,
        categoryName: gs.name,
        subItemId: gs.items[0].id,
        subItemName: gs.items[0].name,
        fullName: `${gs.name} : ${gs.items[0].name}`
      };
    }
    return {
      categoryId: 'cat-gs-01',
      categoryName: 'Appendectomy',
      subItemId: 'sub-app-open',
      subItemName: 'Open',
      fullName: 'Appendectomy : Open'
    };
  });

  // Checkbox selection of linked cases in the right panel
  const [selectedCaseIds, setSelectedCaseIds] = useState<string[]>([]);
  const [rightPanelSearchQuery, setRightPanelSearchQuery] = useState('');

  // Modals state
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);
  const [isAddSpecialtyModalOpen, setIsAddSpecialtyModalOpen] = useState(false);
  const [newSpecialtyInput, setNewSpecialtyInput] = useState('');

  const [isAddCategoryModalOpen, setIsAddCategoryModalOpen] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newCategorySubtitle, setNewCategorySubtitle] = useState('');
  const [newCategoryHelper, setNewCategoryHelper] = useState('');

  const [isAddSubItemModalOpen, setIsAddSubItemModalOpen] = useState(false);
  const [targetCategoryForSubItem, setTargetCategoryForSubItem] = useState<string>('');
  const [newSubItemInputName, setNewSubItemInputName] = useState('');

  const [isEditSubItemModalOpen, setIsEditSubItemModalOpen] = useState(false);
  const [editingSubItemInfo, setEditingSubItemInfo] = useState<{ catId: string; subId: string; currentName: string } | null>(null);
  const [editSubItemNameInput, setEditSubItemNameInput] = useState('');

  const [isAddCaseToProcModalOpen, setIsAddCaseToProcModalOpen] = useState(false);
  const [caseToLinkInput, setCaseToLinkInput] = useState('');

  // Operation Catalog State ("ปุ่มรายการ Operation")
  const [isOperationCatalogModalOpen, setIsOperationCatalogModalOpen] = useState(false);
  const [operationSearchQuery, setOperationSearchQuery] = useState('');
  const [operationSpecialtyFilter, setOperationSpecialtyFilter] = useState('all');
  const [operationSelectedDetail, setOperationSelectedDetail] = useState<OperationItemDetail | null>(null);
  const [confirmZeroProcedures, setConfirmZeroProcedures] = useState(false);

  // Filtered official operations
  const filteredOfficialOperations = useMemo(() => {
    const allOps = [...OFFICIAL_OPERATIONS_CATALOG_2569, ...customOperationItems];
    return allOps.filter(op => {
      if (op.isTotal || op.isHeader) return false; // exclude header & summary rows in selector list
      const matchSpec = operationSpecialtyFilter === 'all' || op.specialty === operationSpecialtyFilter;
      const matchQuery = operationSearchQuery.trim() === '' ||
        op.name.toLowerCase().includes(operationSearchQuery.toLowerCase()) ||
        (op.category && op.category.toLowerCase().includes(operationSearchQuery.toLowerCase())) ||
        op.specialty.toLowerCase().includes(operationSearchQuery.toLowerCase());
      return matchSpec && matchQuery;
    });
  }, [customOperationItems, operationSpecialtyFilter, operationSearchQuery]);

  // Handler: Import Operation to Procedure Category
  const handleImportOperationToCategory = (op: OperationItemDetail) => {
    const cleanName = op.name.replace(/^[-*\s]+/, '').trim();
    const categoryName = op.category || cleanName.split(':')[0].trim();
    let targetCat = categories.find(c => c.specialty === op.specialty && c.name.toLowerCase() === categoryName.toLowerCase());
    
    if (!targetCat) {
      targetCat = categories.find(c => c.specialty === activeSpecialty && c.name.toLowerCase() === categoryName.toLowerCase());
    }

    const subItemName = cleanName.includes(':') ? cleanName.split(':')[1].trim() : cleanName;

    if (targetCat) {
      const alreadyHas = targetCat.items.some(i => i.name.toLowerCase() === subItemName.toLowerCase());
      if (alreadyHas) {
        showNotification(`หัตถการ "${subItemName}" มีอยู่ในหมวด ${targetCat.name} แล้ว`, 'info');
      } else {
        addSubItemToCategory(targetCat.id, subItemName);
        showNotification(`นำเข้าหัตถการ "${subItemName}" สู่หมวด "${targetCat.name}" เรียบร้อยแล้ว`, 'success');
      }
    } else {
      const newCat: ProcedureCategory = {
        id: `cat-${Date.now()}`,
        specialty: op.specialty || activeSpecialty,
        name: categoryName,
        subtitle: op.name,
        items: [
          {
            id: `sub-${Date.now()}`,
            name: subItemName,
            manualAdjustment: 0
          }
        ]
      };
      addCategory(newCat);
      showNotification(`สร้างหมวด "${categoryName}" พร้อมหัตถการ "${subItemName}" เรียบร้อยแล้ว`, 'success');
    }
  };

  // Manage Categories & Items Panel B State
  const [panelBSpecialty, setPanelBSpecialty] = useState(activeSpecialty);
  const [panelBSelectedCatId, setPanelBSelectedCatId] = useState('');
  const [panelBNewSubItemName, setPanelBNewSubItemName] = useState('');

  // Filtered categories for the active specialty tab
  const activeSpecialtyCategories = useMemo(() => {
    return categories.filter(c => {
      const matchSpecialty = c.specialty === activeSpecialty;
      const matchSearch = searchProcedureQuery.trim() === '' || 
        c.name.toLowerCase().includes(searchProcedureQuery.toLowerCase()) ||
        c.items.some(i => i.name.toLowerCase().includes(searchProcedureQuery.toLowerCase())) ||
        (c.subGroups && c.subGroups.some(g => g.items.some(i => i.name.toLowerCase().includes(searchProcedureQuery.toLowerCase()))));
      return matchSpecialty && matchSearch;
    });
  }, [categories, activeSpecialty, searchProcedureQuery]);

  // Auto-select first procedure of active specialty if current selection belongs to another specialty
  React.useEffect(() => {
    const currentCat = categories.find(c => c.id === selectedProcTarget.categoryId);
    if (!currentCat || currentCat.specialty !== activeSpecialty) {
      const matchCat = categories.find(c => c.specialty === activeSpecialty);
      if (matchCat) {
        if (matchCat.items && matchCat.items.length > 0) {
          const firstItem = matchCat.items[0];
          setSelectedProcTarget({
            categoryId: matchCat.id,
            categoryName: matchCat.name,
            subItemId: firstItem.id,
            subItemName: firstItem.name,
            fullName: `${matchCat.name} : ${firstItem.name}`
          });
        } else if (matchCat.subGroups && matchCat.subGroups.length > 0 && matchCat.subGroups[0].items.length > 0) {
          const firstSub = matchCat.subGroups[0].items[0];
          setSelectedProcTarget({
            categoryId: matchCat.id,
            categoryName: matchCat.name,
            subItemId: firstSub.id,
            subItemName: firstSub.name,
            fullName: `${matchCat.name} : ${firstSub.name}`
          });
        }
      }
    }
  }, [activeSpecialty, categories, selectedProcTarget.categoryId]);

  // Helper: calculate total cases for a category (sum of all sub-items and nested subgroups)
  const getCategoryTotalCases = (category: ProcedureCategory) => {
    let sum = 0;
    category.items.forEach(item => {
      sum += getSubItemCaseCount(category, item);
    });
    if (category.subGroups) {
      category.subGroups.forEach(grp => {
        grp.items.forEach(nestedItem => {
          sum += getSubItemCaseCount(category, nestedItem, grp.name);
        });
      });
    }
    return sum;
  };

  // Helper: 12-month array for a specific sub-item
  const getSubItemMonthly = (item: ProcedureSubItem): number[] => {
    if (item.monthlyCounts && item.monthlyCounts.length === 12) {
      return item.monthlyCounts;
    }
    const arr = Array(12).fill(0);
    if ((item.manualAdjustment || 0) > 0) {
      const defIdx = getFiscalMonthIdx(new Date().toISOString().split('T')[0]);
      arr[defIdx] = item.manualAdjustment || 0;
    }
    return arr;
  };

  // Helper: count for a specific sub-item (respecting selectedMonth / selectedQuarter)
  const getSubItemCaseCount = (category: ProcedureCategory, item: ProcedureSubItem, subGroupName?: string) => {
    const matchingCases = cases.filter(c => {
      if (!doesCaseMatchProcedureSubItem(c, category, item, subGroupName)) return false;
      if (activeMonthIdx !== undefined) {
        return getFiscalMonthIdx(c.date) === activeMonthIdx;
      }
      if (selectedQuarter !== 'all' && QUARTER_TO_MONTHS[selectedQuarter]) {
        return QUARTER_TO_MONTHS[selectedQuarter].includes(getFiscalMonthIdx(c.date));
      }
      return true;
    });
    const baseCount = matchingCases.length;
    const monthly = getSubItemMonthly(item);
    let manual = 0;
    if (activeMonthIdx !== undefined) {
      manual = monthly[activeMonthIdx] || 0;
    } else if (selectedQuarter !== 'all' && QUARTER_TO_MONTHS[selectedQuarter]) {
      manual = QUARTER_TO_MONTHS[selectedQuarter].reduce((s, m) => s + (monthly[m] || 0), 0);
    } else {
      manual = monthly.reduce((s, v) => s + (v || 0), 0);
    }
    return Math.max(0, baseCount + manual);
  };

  // Linked cases for the right panel selected procedure
  const currentLinkedCases = useMemo(() => {
    if (!selectedProcTarget) return [];
    const targetCategory = categories.find(cat => cat.id === selectedProcTarget.categoryId);
    if (!targetCategory) return [];

    let targetSubItem = targetCategory.items.find(it => it.id === selectedProcTarget.subItemId);
    let targetSubGroupName: string | undefined;
    if (!targetSubItem && targetCategory.subGroups) {
      for (const grp of targetCategory.subGroups) {
        const found = grp.items.find(it => it.id === selectedProcTarget.subItemId);
        if (found) {
          targetSubItem = found;
          targetSubGroupName = grp.name;
          break;
        }
      }
    }

    if (!targetSubItem) return [];
    return cases.filter(c =>
      doesCaseMatchProcedureSubItem(c, targetCategory, targetSubItem!, targetSubGroupName)
    );
  }, [cases, categories, selectedProcTarget]);

  // Filter linked cases by search query in right panel
  const displayLinkedCases = useMemo(() => {
    if (!rightPanelSearchQuery.trim()) return currentLinkedCases;
    const q = rightPanelSearchQuery.toLowerCase();
    return currentLinkedCases.filter(c => 
      c.id.toLowerCase().includes(q) || 
      c.hn.toLowerCase().includes(q) || 
      c.patientName.toLowerCase().includes(q)
    );
  }, [currentLinkedCases, rightPanelSearchQuery]);

  // Expand / collapse all categories
  const handleExpandAll = () => {
    setCollapsedCategories({});
    setCollapsedSubGroups({});
  };

  const handleCollapseAll = () => {
    const newCollapsed: Record<string, boolean> = {};
    activeSpecialtyCategories.forEach(cat => {
      newCollapsed[cat.id] = true;
    });
    setCollapsedCategories(newCollapsed);
  };

  const toggleCategory = (catId: string) => {
    setCollapsedCategories(prev => ({
      ...prev,
      [catId]: !prev[catId]
    }));
  };

  const toggleSubGroup = (grpId: string) => {
    setCollapsedSubGroups(prev => ({
      ...prev,
      [grpId]: !prev[grpId]
    }));
  };

  // Select a sub-item to display on right panel
  const handleSelectProcedureForRightPanel = (category: ProcedureCategory, item: ProcedureSubItem) => {
    setSelectedProcTarget({
      categoryId: category.id,
      categoryName: category.name,
      subItemId: item.id,
      subItemName: item.name,
      fullName: `${category.name} : ${item.name}`
    });
    setSelectedCaseIds([]);
  };

  // Toggle select all cases in right panel
  const handleToggleSelectAllCases = () => {
    if (selectedCaseIds.length === displayLinkedCases.length) {
      setSelectedCaseIds([]);
    } else {
      setSelectedCaseIds(displayLinkedCases.map(c => c.id));
    }
  };

  // Toggle single case selection in right panel
  const handleToggleSelectCase = (caseId: string) => {
    setSelectedCaseIds(prev => 
      prev.includes(caseId) ? prev.filter(id => id !== caseId) : [...prev, caseId]
    );
  };

  // Add case to current procedure
  const handleAddCaseToProcedure = () => {
    if (!caseToLinkInput) {
      showNotification('กรุณาเลือกเคสที่ต้องการเพิ่ม', 'info');
      return;
    }
    linkCaseToProcedure(caseToLinkInput, selectedProcTarget.fullName);
    setIsAddCaseToProcModalOpen(false);
    setCaseToLinkInput('');
  };

  // Delete selected cases from procedure
  const handleDeleteSelectedCases = () => {
    if (selectedCaseIds.length === 0) {
      showNotification('กรุณาเลือกเคสที่ต้องการลบออกจากหัตถการนี้', 'info');
      return;
    }
    unlinkMultipleCasesFromProcedure(selectedCaseIds, selectedProcTarget.fullName);
    setSelectedCaseIds([]);
  };

  // Specialty Icons mapper
  const getSpecialtyIcon = (spec: string) => {
    if (spec.includes('ศัลยกรรมทั่วไป')) return <Edit className="w-4 h-4" />;
    if (spec.includes('กระดูก')) return <Bone className="w-4 h-4" />;
    if (spec.includes('จักษุ')) return <Eye className="w-4 h-4" />;
    if (spec.includes('นรีเวช')) return <span className="text-sm font-bold">♀</span>;
    if (spec.includes('สูติ')) return <Baby className="w-4 h-4" />;
    return <MoreHorizontal className="w-4 h-4" />;
  };

  return (
    <div className="flex-1 p-4 lg:p-7 space-y-5 overflow-y-auto min-h-screen text-slate-800 dark:text-slate-100">
      {/* 1. Header Hero Banner matching 1.png with Modern Trade Luxury Look */}
      <div className="modern-glass-card rounded-3xl p-5 shadow-xs border border-slate-200/90 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4 relative overflow-hidden">
        <div className="absolute -top-12 -right-12 w-48 h-48 bg-gradient-to-br from-teal-500/15 to-cyan-500/15 rounded-full blur-3xl pointer-events-none" />

        <div className="flex items-center gap-3.5 relative z-10">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-teal-500 via-cyan-500 to-sky-500 text-white flex items-center justify-center shadow-lg shadow-teal-500/25 ring-2 ring-white/20">
            <Edit className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-400/30 font-mono">
                สารบบหัตถการมาตรฐาน
              </span>
              <span className="text-xs text-slate-400 hidden sm:inline font-medium">
                • รพ.ทองผาภูมิ กาญจนบุรี
              </span>
            </div>
            <h1 className="text-xl lg:text-2xl font-bold tracking-tight text-slate-900 dark:text-white font-display mt-0.5 flex items-center gap-2">
              <span>จัดการและการเชื่อมโยงหัตถการ</span>
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 font-medium">
              รายการหัตถการตามหมวดและรายการย่อย • เชื่อมโยงเคสผ่าตัดอัตโนมัติจากบันทึกผู้ป่วยรายบุคคล
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 relative z-10 flex-wrap">
          {/* ปุ่มรายการ Operation (Primary prominent trigger - โทนเขียวอ่อน สดใส สบายตา) */}
          <button
            type="button"
            onClick={() => {
              setOperationSpecialtyFilter(activeSpecialty === 'ทั้งหมด' ? 'all' : activeSpecialty);
              setIsOperationCatalogModalOpen(true);
            }}
            className="px-4 py-2.5 rounded-2xl bg-gradient-to-r from-[#44ab5d] via-[#52be6c] to-[#44ab5d] hover:from-[#4ebb67] hover:to-[#5cc877] text-white font-bold text-xs sm:text-sm flex items-center gap-2 transition-all shadow-md shadow-[#44ab5d]/25 ring-1 ring-[#86e399]/50 cursor-pointer"
            title="เปิดสมุดทะเบียนและสถิติรายการ Operation ทั้งหมด"
          >
            <FileSpreadsheet className="w-4 h-4 text-[#e6f9ed]" />
            <span>รายการ Operation</span>
            <span className="px-2 py-0.5 rounded-full bg-white/25 text-[10px] font-mono font-bold">
              {[...OFFICIAL_OPERATIONS_CATALOG_2569, ...customOperationItems].filter(o => !o.isTotal && !o.isHeader).length} รายการ
            </span>
          </button>

          <button
            onClick={() => setShowPreviewBanner(!showPreviewBanner)}
            className="px-3.5 py-2.5 rounded-2xl text-xs font-semibold border border-slate-300 dark:border-teal-800/80 bg-slate-50 dark:bg-teal-950/60 text-slate-700 dark:text-teal-300 hover:bg-slate-100 transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <Info className="w-3.5 h-3.5 text-teal-600" />
            <span>คำแนะนำการใช้งาน</span>
          </button>
        </div>
      </div>

      {/* Quick Preview Notification if toggled */}
      {showPreviewBanner && (
        <div className="p-4 rounded-2xl bg-gradient-to-r from-teal-50 to-cyan-50 dark:from-teal-950/50 dark:to-cyan-950/50 border border-teal-200 dark:border-teal-800 text-xs text-teal-800 dark:text-teal-200 flex items-center justify-between shadow-xs animate-in fade-in">
          <div className="flex items-center gap-2.5">
            <Info className="w-4 h-4 text-teal-600 shrink-0" />
            <span>
              <strong>โหมดโครงสร้างหัตถการ:</strong> ด้านซ้ายแสดงหมวดหมู่และรายการย่อยพร้อมปุ่มปรับยอด (+ / -) ด้านขวาแสดงการเชื่อมโยงเคสผู้ป่วยแบบแม่นยำ พร้อมระบบคำนวณยอด Total โดยไม่นับซ้ำ
            </span>
          </div>
          <button onClick={() => setShowPreviewBanner(false)} className="text-teal-600 hover:text-teal-800 p-1">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* 2. Top Filter Controls Bar matching 1.png */}
      <div className="modern-glass-card rounded-2xl p-4 shadow-xs border border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center gap-3 text-xs">
        {/* ปีงบประมาณ */}
        <div className="flex flex-col gap-1 min-w-[110px]">
          <label className="text-[11px] font-bold text-slate-500 dark:text-slate-400">ปีงบประมาณ</label>
          <select
            value={selectedFiscalYear}
            onChange={e => setSelectedFiscalYear(e.target.value)}
            className="px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50/90 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-semibold focus:outline-none focus:ring-1 focus:ring-teal-500"
          >
            <option value="2570">2570 (ปัจจุบัน)</option>
            <option value="2569">2569 (ประวัติ)</option>
            <option value="2568">2568</option>
            <option value="all">ทั้งหมด</option>
          </select>
        </div>

        {/* เดือน */}
        <div className="flex flex-col gap-1 min-w-[120px]">
          <label className="text-[11px] font-bold text-slate-500 dark:text-slate-400">เดือน</label>
          <select
            value={selectedMonth}
            onChange={e => setSelectedMonth(e.target.value)}
            className="px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50/90 dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-teal-500"
          >
            <option value="all">ทุกเดือน (12 เดือน)</option>
            <option value="10">ตุลาคม</option>
            <option value="11">พฤศจิกายน</option>
            <option value="12">ธันวาคม</option>
            <option value="01">มกราคม</option>
            <option value="02">กุมภาพันธ์</option>
            <option value="03">มีนาคม</option>
            <option value="04">เมษายน</option>
            <option value="05">พฤษภาคม</option>
            <option value="06">มิถุนายน</option>
            <option value="07">กรกฎาคม</option>
            <option value="08">สิงหาคม</option>
            <option value="09">กันยายน</option>
          </select>
        </div>

        {/* ไตรมาส */}
        <div className="flex flex-col gap-1 min-w-[110px]">
          <label className="text-[11px] font-bold text-slate-500 dark:text-slate-400">ไตรมาส</label>
          <select
            value={selectedQuarter}
            onChange={e => setSelectedQuarter(e.target.value)}
            className="px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50/90 dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-teal-500"
          >
            <option value="all">เลือกไตรมาส</option>
            <option value="Q1">ไตรมาสที่ 1 (ต.ค.-ธ.ค.)</option>
            <option value="Q2">ไตรมาสที่ 2 (ม.ค.-มี.ค.)</option>
            <option value="Q3">ไตรมาสที่ 3 (เม.ย.-มิ.ย.)</option>
            <option value="Q4">ไตรมาสที่ 4 (ก.ค.-ก.ย.)</option>
          </select>
        </div>

        {/* สาขา Dropdown */}
        <div className="flex flex-col gap-1 min-w-[140px]">
          <label className="text-[11px] font-bold text-slate-500 dark:text-slate-400">สาขาการผ่าตัด</label>
          <select
            value={activeSpecialty}
            onChange={e => {
              setActiveSpecialty(e.target.value);
              setPanelBSpecialty(e.target.value);
            }}
            className="px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50/90 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-semibold focus:outline-none focus:ring-1 focus:ring-teal-500"
          >
            {specialtiesList.map(spec => (
              <option key={spec} value={spec}>{spec}</option>
            ))}
          </select>
        </div>

        {/* Search Bar */}
        <div className="flex-1 min-w-[200px] flex flex-col gap-1">
          <label className="text-[11px] font-bold text-slate-500 dark:text-slate-400">ค้นหาหัตถการ</label>
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchProcedureQuery}
              onChange={e => setSearchProcedureQuery(e.target.value)}
              placeholder="เช่น Appendectomy, C/S, ORIF, Phaco, Hernioplasty"
              className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50/90 dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-teal-500 text-xs"
            />
          </div>
        </div>

        {/* Right Nav Buttons */}
        <div className="pt-4 sm:pt-0 self-end flex items-center gap-2 flex-wrap">
          {/* Quick ปุ่มรายการ Operation */}
          <button
            type="button"
            onClick={() => {
              setOperationSpecialtyFilter(activeSpecialty === 'ทั้งหมด' ? 'all' : activeSpecialty);
              setIsOperationCatalogModalOpen(true);
            }}
            className="px-3.5 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 font-bold text-xs flex items-center gap-1.5 transition-all shadow-xs cursor-pointer"
            title="เปิดดูรายการ Operation แยกตามสาขา"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>รายการ Operation</span>
          </button>

          <button
            onClick={() => setActiveTab('patient')}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-teal-600 via-cyan-600 to-sky-600 hover:from-teal-500 hover:to-sky-500 text-white font-bold text-xs flex items-center gap-1.5 transition-all shadow-md shadow-teal-600/20"
          >
            <User className="w-4 h-4" />
            <span>ไปหน้าบันทึกผู้ป่วย</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* 3. Specialty Tab Horizontal Buttons Bar (Modern Trade Jewels) */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs select-none scrollbar-none">
        {specialtiesList.map(spec => {
          const isActive = activeSpecialty === spec;
          const specCats = categories.filter(c => c.specialty === spec);
          const specCount = specCats.length;
          const specTotalCases = specCats.reduce((acc, cat) => acc + getCategoryTotalCases(cat), 0);

          // Theme color per specialty
          let activeBg = 'bg-gradient-to-r from-teal-500 via-cyan-600 to-sky-600 text-white shadow-lg shadow-teal-500/25 ring-2 ring-teal-400/30';
          if (spec.includes('สูติ')) {
            activeBg = 'bg-gradient-to-r from-rose-500 via-pink-600 to-amber-500 text-white shadow-lg shadow-rose-500/25 ring-2 ring-rose-400/30';
          } else if (spec.includes('กระดูก')) {
            activeBg = 'bg-gradient-to-r from-sky-600 via-indigo-600 to-cyan-500 text-white shadow-lg shadow-sky-600/30 ring-2 ring-sky-400/40';
          } else if (spec.includes('จักษุ')) {
            activeBg = 'bg-gradient-to-r from-purple-600 via-violet-600 to-indigo-500 text-white shadow-lg shadow-purple-600/25 ring-2 ring-purple-400/30';
          }

          return (
            <button
              key={spec}
              onClick={() => {
                setActiveSpecialty(spec);
                setPanelBSpecialty(spec);
              }}
              className={`flex items-center gap-2 px-4 py-2 rounded-2xl font-bold whitespace-nowrap transition-all cursor-pointer ${
                isActive
                  ? activeBg
                  : 'bg-white/90 dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 shadow-xs'
              }`}
            >
              <span className="shrink-0">{getSpecialtyIcon(spec)}</span>
              <span>{spec}</span>
              <div className="flex items-center gap-1 font-mono text-[10px]">
                <span className={`px-1.5 py-0.2 rounded-md ${
                  isActive ? 'bg-white/20 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                }`}>
                  {specCount}
                </span>
                <span className={`px-1.5 py-0.2 rounded-md font-bold ${
                  isActive ? 'bg-white/30 text-white' : 'bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 border border-sky-500/20'
                }`}>
                  {specTotalCases} เคส
                </span>
              </div>
            </button>
          );
        })}

        {/* + เพิ่มสาขา Button */}
        <button
          onClick={() => {
            setNewSpecialtyInput('');
            setIsAddSpecialtyModalOpen(true);
          }}
          className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-2xl font-bold whitespace-nowrap border border-sky-300 dark:border-sky-800 bg-sky-50/90 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 hover:bg-sky-100 transition-all shadow-xs"
        >
          <Plus className="w-4 h-4" />
          <span>เพิ่มสาขา</span>
        </button>
      </div>

      {/* 4. Main Two-Column Layout (Left: Procedures Tree, Right: Case Management & Category Controls) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Column (7 Columns): รายการหัตถการตามหมวดและรายการย่อย */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-2xl shadow-xs border border-slate-200/80 dark:border-slate-800 overflow-hidden flex flex-col">
          {/* Header Bar of Table */}
          <div className="p-3.5 bg-slate-50/80 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
              <span className="p-1.5 rounded-lg bg-teal-100 dark:bg-teal-950 text-teal-700 dark:text-teal-300">
                <FileText className="w-4 h-4" />
              </span>
              <span>รายการหัตถการตามหมวดและรายการย่อย</span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                onClick={handleExpandAll}
                className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[11px] font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 transition-colors flex items-center gap-1"
              >
                <span>∨</span>
                <span>เปิดทั้งหมด</span>
              </button>
              <button
                onClick={handleCollapseAll}
                className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[11px] font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 transition-colors flex items-center gap-1"
              >
                <span>+</span>
                <span>ย่อทั้งหมด</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setOperationSpecialtyFilter(activeSpecialty);
                  setIsOperationCatalogModalOpen(true);
                }}
                className="px-2.5 py-1 rounded-lg border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 text-[11px] font-bold hover:bg-emerald-100 transition-colors flex items-center gap-1 cursor-pointer"
                title="เลือกหัตถการจากสมุดทะเบียน Operation เพื่อนำเข้าสู่หมวดนี้"
              >
                <FileSpreadsheet className="w-3 h-3 text-emerald-600" />
                <span>เลือกจาก Operation</span>
              </button>
              <button
                onClick={() => {
                  setNewCategoryName('');
                  setNewCategorySubtitle('');
                  setNewCategoryHelper('');
                  setIsAddCategoryModalOpen(true);
                }}
                className="px-2.5 py-1 rounded-lg border border-sky-300 dark:border-sky-800 bg-sky-50 dark:bg-sky-950/70 text-sky-700 dark:text-sky-300 text-[11px] font-bold hover:bg-sky-100 transition-colors flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3 h-3" />
                <span>เพิ่มหัวข้อหลัก</span>
              </button>
              {!confirmZeroProcedures ? (
                <button
                  type="button"
                  onClick={() => setConfirmZeroProcedures(true)}
                  className="px-2.5 py-1 rounded-lg border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/70 text-rose-700 dark:text-rose-300 text-[11px] font-bold hover:bg-rose-100 transition-colors flex items-center gap-1 cursor-pointer"
                  title="ล้างยอดหัตถการทุกหัวข้อให้เป็น 0"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>ล้างยอดเป็น 0</span>
                </button>
              ) : (
                <div className="flex items-center gap-1 bg-rose-50 dark:bg-rose-950/80 border border-rose-300 dark:border-rose-800 rounded-lg px-2 py-0.5">
                  <span className="text-[10px] font-bold text-rose-700 dark:text-rose-300">ยืนยันล้างเป็น 0?</span>
                  <button
                    type="button"
                    onClick={() => {
                      zeroAllCategoryCounts();
                      setConfirmZeroProcedures(false);
                    }}
                    className="px-1.5 py-0.5 rounded bg-rose-600 text-white text-[10px] font-bold hover:bg-rose-700 cursor-pointer"
                  >
                    ยืนยัน
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmZeroProcedures(false)}
                    className="px-1.5 py-0.5 rounded bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-[10px] font-semibold border border-slate-200 dark:border-slate-700 cursor-pointer"
                  >
                    ยกเลิก
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Table Header */}
          <div className="grid grid-cols-12 bg-slate-100/70 dark:bg-slate-800/90 text-slate-600 dark:text-slate-300 font-bold text-xs py-2 px-3 border-b border-slate-200 dark:border-slate-800">
            <div className="col-span-7">หมวด / หัตถการ</div>
            <div className="col-span-3 text-center">จำนวนเคส</div>
            <div className="col-span-2 text-center">ดูเคส</div>
          </div>

          {/* Hierarchical Tree Body */}
          <div className="divide-y divide-slate-100 dark:divide-slate-800/80 overflow-y-auto max-h-[750px] text-xs">
            {activeSpecialtyCategories.length === 0 ? (
              <div className="py-12 text-center text-slate-400 space-y-2">
                <p>ยังไม่มีรายการหัตถการในสาขา "{activeSpecialty}"</p>
                <button
                  onClick={() => {
                    setNewCategoryName('');
                    setIsAddCategoryModalOpen(true);
                  }}
                  className="px-3 py-1.5 rounded-xl bg-teal-600 text-white font-bold text-xs inline-flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>เพิ่มหัวข้อหลักแรก</span>
                </button>
              </div>
            ) : (
              activeSpecialtyCategories.map(cat => {
                const isCollapsed = !!collapsedCategories[cat.id];
                const totalCases = getCategoryTotalCases(cat);

                return (
                  <div key={cat.id} className="space-y-1 pb-1">
                    {/* Main Category Header Row */}
                    <div className="grid grid-cols-12 items-center py-2 px-3 hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <div className="col-span-7 flex items-center gap-1.5">
                        <button
                          onClick={() => toggleCategory(cat.id)}
                          className="p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300"
                        >
                          {isCollapsed ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                        </button>
                        <div>
                          <div className="font-bold text-slate-900 dark:text-white text-xs">
                            {cat.name}
                          </div>
                          {cat.subtitle && (
                            <div className="text-[10px] text-slate-400 italic">
                              {cat.subtitle}
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="col-span-3 text-center font-mono font-bold text-slate-700 dark:text-slate-300">
                        {totalCases > 0 ? (
                          <span className="px-2 py-0.5 rounded-full bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 border border-teal-200/80 dark:border-teal-800 text-[11px] font-mono font-bold inline-block">
                            {totalCases} เคส
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border border-slate-200/80 dark:border-slate-700 text-[11px] font-mono font-bold inline-block">
                            0 เคส
                          </span>
                        )}
                      </div>

                      <div className="col-span-2 flex items-center justify-center gap-1">
                        <button
                          onClick={() => {
                            setTargetCategoryForSubItem(cat.id);
                            setNewSubItemInputName('');
                            setIsAddSubItemModalOpen(true);
                          }}
                          className="px-2 py-0.5 rounded text-[10px] font-semibold border border-sky-300 dark:border-sky-800 bg-sky-50 dark:bg-sky-950 text-sky-700 dark:text-sky-300 hover:bg-sky-100 transition-colors inline-flex items-center gap-0.5"
                          title="เพิ่มรายการย่อยในหมวดนี้"
                        >
                          <Plus className="w-2.5 h-2.5" />
                          <span>ย่อย</span>
                        </button>
                        <button
                          onClick={() => {
                            const newName = prompt('แก้ไขชื่อหมวดหมู่หลัก:', cat.name);
                            if (newName && newName.trim()) {
                              updateCategory({ ...cat, name: newName.trim() });
                            }
                          }}
                          className="p-1 rounded text-slate-400 hover:text-sky-600 hover:bg-slate-100 dark:hover:bg-slate-800"
                          title="แก้ไขชื่อหมวดหมู่"
                        >
                          <Edit className="w-3 h-3 text-sky-500" />
                        </button>
                        <button
                          onClick={() => {
                            deleteCategory(cat.id);
                          }}
                          className="p-1 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-slate-800"
                          title="ลบหมวดหมู่นี้"
                        >
                          <Trash2 className="w-3 h-3 text-rose-500" />
                        </button>
                      </div>
                    </div>

                    {/* Collapsible Children */}
                    {!isCollapsed && (
                      <div className="space-y-1 pl-4 pr-3">
                        {/* Direct Sub-items */}
                        {cat.items.map(item => {
                          const count = getSubItemCaseCount(cat, item);
                          const isSelected = selectedProcTarget?.subItemId === item.id;

                          return (
                            <div 
                              key={item.id}
                              className={`grid grid-cols-12 items-center py-1.5 px-3 rounded-xl transition-colors ${
                                isSelected 
                                  ? 'bg-sky-50 dark:bg-sky-950/70 border border-sky-200 dark:border-sky-800' 
                                  : 'hover:bg-slate-50/80 dark:hover:bg-slate-800/40'
                              }`}
                            >
                              <div 
                                className="col-span-7 flex items-center gap-2 pl-3 cursor-pointer group"
                                onClick={() => handleSelectProcedureForRightPanel(cat, item)}
                              >
                                <span className={`w-2 h-2 rounded-full transition-all ${
                                  isSelected 
                                    ? 'bg-cyan-500 shadow-sm shadow-cyan-400 animate-pulse ring-2 ring-cyan-400/40' 
                                    : 'bg-slate-300 dark:bg-slate-600 group-hover:bg-cyan-400'
                                }`}></span>
                                <span className={`text-xs transition-colors ${
                                  isSelected 
                                    ? 'font-bold text-cyan-700 dark:text-cyan-300' 
                                    : 'font-medium text-slate-800 dark:text-slate-200 group-hover:text-cyan-600 dark:group-hover:text-cyan-300'
                                }`}>
                                  {item.name}
                                </span>
                              </div>

                              {/* Counter Controls: [-] [count] [+] */}
                              <div className="col-span-3 flex items-center justify-center gap-1">
                                <button
                                  onClick={() => adjustSubItemCount(cat.id, item.id, -1, resolveEditMonthIdx(item, -1))}
                                  className="w-5 h-5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 flex items-center justify-center text-xs font-bold"
                                  title="ลดจำนวน"
                                >
                                  -
                                </button>
                                <button
                                  onClick={() => {
                                    const val = prompt(`กำหนดจำนวนเคสสำหรับ "${item.name}":`, count.toString());
                                    if (val !== null && !isNaN(Number(val))) {
                                      const newCount = Math.max(0, parseInt(val, 10));
                                      const delta = newCount - count;
                                      adjustSubItemCount(cat.id, item.id, delta, resolveEditMonthIdx(item, delta));
                                    }
                                  }}
                                  className="w-12 h-6 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-mono font-bold text-center text-slate-800 dark:text-slate-200 flex items-center justify-center text-xs hover:border-teal-500 transition-colors"
                                  title="คลิกเพื่อระบุจำนวนโดยตรง"
                                >
                                  {count}
                                </button>
                                <button
                                  onClick={() => adjustSubItemCount(cat.id, item.id, 1, resolveEditMonthIdx(item, 1))}
                                  className="w-5 h-5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 flex items-center justify-center text-xs font-bold"
                                  title="เพิ่มจำนวน"
                                >
                                  +
                                </button>
                              </div>

                              {/* Edit, Delete & ดูเคส Actions */}
                              <div className="col-span-2 flex items-center justify-center gap-1">
                                <button
                                  onClick={() => {
                                    setEditingSubItemInfo({ catId: cat.id, subId: item.id, currentName: item.name });
                                    setEditSubItemNameInput(item.name);
                                    setIsEditSubItemModalOpen(true);
                                  }}
                                  className="p-1 rounded text-slate-400 hover:text-sky-600 hover:bg-sky-50 dark:hover:bg-slate-800"
                                  title="แก้ไขชื่อรายการ"
                                >
                                  <Edit className="w-3 h-3 text-sky-500" />
                                </button>
                                <button
                                  onClick={() => {
                                    deleteSubItem(cat.id, item.id);
                                  }}
                                  className="p-1 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-slate-800"
                                  title="ลบรายการย่อย"
                                >
                                  <Trash2 className="w-3 h-3 text-rose-500" />
                                </button>
                                <button
                                  onClick={() => handleSelectProcedureForRightPanel(cat, item)}
                                  className={`px-2 py-0.5 rounded text-[10px] font-semibold flex items-center gap-1 border transition-colors ${
                                    isSelected
                                      ? 'bg-sky-600 text-white border-sky-600 shadow-xs'
                                      : 'bg-white dark:bg-slate-800 border-sky-300 dark:border-sky-800 text-sky-700 dark:text-sky-300 hover:bg-sky-50'
                                  }`}
                                  title="ดูและจัดการเคส"
                                >
                                  <Eye className="w-2.5 h-2.5" />
                                  <span>ดูเคส</span>
                                </button>
                              </div>
                            </div>
                          );
                        })}

                        {/* Nested Subgroups (e.g. Laparoscopy inside Hernioplasty) */}
                        {cat.subGroups?.map(grp => {
                          const isGrpCollapsed = !!collapsedSubGroups[grp.id];

                          return (
                            <div key={grp.id} className="pl-3 space-y-1 border-l-2 border-slate-200 dark:border-slate-800 my-1">
                              <div className="grid grid-cols-12 items-center py-1 px-2">
                                <div className="col-span-7 flex items-center gap-1.5">
                                  <button
                                    onClick={() => toggleSubGroup(grp.id)}
                                    className="p-0.5 rounded text-slate-500 hover:bg-slate-200"
                                  >
                                    {isGrpCollapsed ? <ChevronRight className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                                  </button>
                                  <span className="font-semibold text-slate-700 dark:text-slate-300 text-xs">
                                    {grp.name}
                                  </span>
                                </div>
                                <div className="col-span-3 text-center text-slate-400 font-mono">-</div>
                                <div className="col-span-2"></div>
                              </div>

                              {!isGrpCollapsed && grp.items.map(nestedItem => {
                                const nestedCount = getSubItemCaseCount(cat, nestedItem, grp.name);
                                const isNestedSelected = selectedProcTarget?.subItemId === nestedItem.id;

                                return (
                                  <div
                                    key={nestedItem.id}
                                    className={`grid grid-cols-12 items-center py-1.5 px-3 pl-6 rounded-xl transition-colors ${
                                      isNestedSelected
                                        ? 'bg-sky-50 dark:bg-sky-950/70 border border-sky-200 dark:border-sky-800'
                                        : 'hover:bg-slate-50/80 dark:hover:bg-slate-800/40'
                                    }`}
                                  >
                                    <div 
                                      className="col-span-7 flex items-center gap-2 cursor-pointer group"
                                      onClick={() => handleSelectProcedureForRightPanel(cat, nestedItem)}
                                    >
                                      <span className={`w-2 h-2 rounded-full transition-all ${
                                        isNestedSelected 
                                          ? 'bg-cyan-500 shadow-sm shadow-cyan-400 animate-pulse ring-2 ring-cyan-400/40' 
                                          : 'bg-slate-300 dark:bg-slate-600 group-hover:bg-cyan-400'
                                      }`}></span>
                                      <span className={`text-xs transition-colors ${
                                        isNestedSelected 
                                          ? 'font-bold text-cyan-700 dark:text-cyan-300' 
                                          : 'font-medium text-slate-800 dark:text-slate-200 group-hover:text-cyan-600 dark:group-hover:text-cyan-300'
                                      }`}>
                                        {nestedItem.name}
                                      </span>
                                    </div>

                                    <div className="col-span-3 flex items-center justify-center gap-1">
                                      <button
                                        onClick={() => adjustSubItemCount(cat.id, nestedItem.id, -1, resolveEditMonthIdx(nestedItem, -1))}
                                        className="w-5 h-5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 flex items-center justify-center text-xs font-bold"
                                      >
                                        -
                                      </button>
                                      <button
                                        onClick={() => {
                                          const val = prompt(`กำหนดจำนวนเคสสำหรับ "${nestedItem.name}":`, nestedCount.toString());
                                          if (val !== null && !isNaN(Number(val))) {
                                            const newCount = Math.max(0, parseInt(val, 10));
                                            const delta = newCount - nestedCount;
                                            adjustSubItemCount(cat.id, nestedItem.id, delta, resolveEditMonthIdx(nestedItem, delta));
                                          }
                                        }}
                                        className="w-12 h-6 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-mono font-bold text-center text-slate-800 dark:text-slate-200 flex items-center justify-center text-xs hover:border-teal-500 transition-colors"
                                        title="คลิกเพื่อระบุจำนวนโดยตรง"
                                      >
                                        {nestedCount}
                                      </button>
                                      <button
                                        onClick={() => adjustSubItemCount(cat.id, nestedItem.id, 1, resolveEditMonthIdx(nestedItem, 1))}
                                        className="w-5 h-5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 flex items-center justify-center text-xs font-bold"
                                      >
                                        +
                                      </button>
                                    </div>

                                    <div className="col-span-2 flex items-center justify-center gap-1">
                                      <button
                                        onClick={() => {
                                          setEditingSubItemInfo({ catId: cat.id, subId: nestedItem.id, currentName: nestedItem.name });
                                          setEditSubItemNameInput(nestedItem.name);
                                          setIsEditSubItemModalOpen(true);
                                        }}
                                        className="p-1 rounded text-slate-400 hover:text-sky-600 hover:bg-sky-50 dark:hover:bg-slate-800"
                                        title="แก้ไขชื่อรายการ"
                                      >
                                        <Edit className="w-3 h-3 text-sky-500" />
                                      </button>
                                      <button
                                        onClick={() => {
                                          deleteSubItem(cat.id, nestedItem.id);
                                        }}
                                        className="p-1 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-slate-800"
                                        title="ลบรายการย่อย"
                                      >
                                        <Trash2 className="w-3 h-3 text-rose-500" />
                                      </button>
                                      <button
                                        onClick={() => handleSelectProcedureForRightPanel(cat, nestedItem)}
                                        className={`px-2 py-0.5 rounded text-[10px] font-semibold flex items-center gap-1 border transition-colors ${
                                          isNestedSelected
                                            ? 'bg-sky-600 text-white border-sky-600 shadow-xs'
                                            : 'bg-white dark:bg-slate-800 border-sky-300 dark:border-sky-800 text-sky-700 dark:text-sky-300 hover:bg-sky-50'
                                        }`}
                                      >
                                        <Eye className="w-2.5 h-2.5" />
                                        <span>ดูเคส</span>
                                      </button>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          );
                        })}

                        {/* Total Category Row matching 1.png soft green bar */}
                        <div className="grid grid-cols-12 items-center py-2 px-3 rounded-xl bg-emerald-50/80 dark:bg-emerald-950/40 border border-emerald-100 dark:border-emerald-900/40 text-emerald-900 dark:text-emerald-200 font-bold my-1">
                          <div className="col-span-7 pl-3 flex items-center gap-2">
                            <span>Total {cat.name}</span>
                          </div>
                          <div className="col-span-3 text-center font-mono text-sm">
                            {totalCases}
                          </div>
                          <div className="col-span-2"></div>
                        </div>

                        {/* Helper note if present */}
                        {cat.helperNote && (
                          <div className="p-2 rounded-lg bg-sky-50/60 dark:bg-sky-950/30 border border-sky-100 dark:border-sky-900/40 text-[11px] text-sky-700 dark:text-sky-300 flex items-center gap-1.5">
                            <Info className="w-3.5 h-3.5 shrink-0" />
                            <span>{cat.helperNote}</span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right Column (5 Columns): Panel A (Manage Cases) & Panel B (Manage Categories) */}
        <div className="lg:col-span-5 space-y-4">
          {/* Panel A: จัดการเคสของหัตถการ matching 1.png with Modern Trade Style */}
          <div className="modern-glass-card rounded-3xl p-5 shadow-xs border border-slate-200/80 dark:border-slate-800 space-y-4 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white font-display">
                <span className="p-1.5 rounded-xl bg-teal-500/10 text-teal-600 dark:text-teal-400">
                  <Edit className="w-4 h-4" />
                </span>
                <span>จัดการเคสของหัตถการ (Procedure Linkage)</span>
              </div>
            </div>

            {/* Hero Banner for Selected Procedure (Smart Surgical Monitor) */}
            {(() => {
              const activeCat = categories.find(c => c.id === selectedProcTarget.categoryId);
              let activeSubItem = activeCat?.items.find(i => i.id === selectedProcTarget.subItemId);
              if (!activeSubItem && activeCat?.subGroups) {
                for (const grp of activeCat.subGroups) {
                  const f = grp.items.find(i => i.id === selectedProcTarget.subItemId);
                  if (f) { activeSubItem = f; break; }
                }
              }
              const procCode = activeSubItem?.code || '';
              const officialReportAdj = activeSubItem?.manualAdjustment || 0;
              const totalOfficialCases = currentLinkedCases.length + officialReportAdj;
              const isOrtho = activeCat?.specialty === 'ระบบกระดูกและข้อ';

              return (
                <div className={`p-4 rounded-2xl text-white shadow-xl space-y-3 relative overflow-hidden ${
                  isOrtho 
                    ? 'bg-gradient-to-br from-slate-950 via-sky-950 to-slate-900 border-2 border-sky-400/40 shadow-sky-500/10'
                    : 'bg-gradient-to-br from-slate-900 via-teal-950 to-slate-900 border border-teal-500/30 shadow-teal-500/10'
                }`}>
                  <div className="flex items-center justify-between text-[11px] flex-wrap gap-1.5">
                    <div className="flex items-center gap-1.5">
                      <span className={`px-2 py-0.5 rounded-md font-mono text-[10px] font-bold border flex items-center gap-1 ${
                        isOrtho 
                          ? 'bg-sky-500/20 text-sky-300 border-sky-400/40' 
                          : 'bg-teal-500/20 text-teal-300 border-teal-500/30'
                      }`}>
                        {isOrtho && <Bone className="w-3 h-3 text-sky-300" />}
                        <span>{activeCat?.specialty || activeSpecialty}</span>
                      </span>
                    </div>
                    <span className="text-cyan-300 font-mono text-[10px] flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                      <span>มอนิเตอร์หัตถการเป้าหมาย</span>
                    </span>
                  </div>

                  <div>
                    <div className="text-[11px] text-slate-400 font-medium">
                      {selectedProcTarget.categoryName}
                    </div>
                    <div className="text-base font-extrabold text-white font-display flex items-center gap-2">
                      <span>{selectedProcTarget.subItemName}</span>
                    </div>
                  </div>

                  {/* 3 Precision Metric Dials for Operating Theater */}
                  <div className="grid grid-cols-3 gap-2 pt-2 border-t border-white/10 text-center">
                    <div className="p-2 rounded-xl bg-slate-900/80 border border-slate-800">
                      <div className="text-[10px] text-slate-400">เคสในระบบ (DB)</div>
                      <div className="text-sm font-black font-num text-cyan-400 mt-0.5">
                        {currentLinkedCases.length}
                      </div>
                    </div>
                    <div className="p-2 rounded-xl bg-slate-900/80 border border-slate-800">
                      <div className="text-[10px] text-slate-400">สถิติรายงาน {selectedFiscalYear}</div>
                      <div className="text-sm font-black font-num text-amber-300 mt-0.5">
                        {officialReportAdj}
                      </div>
                    </div>
                    <div className="p-2 rounded-xl bg-slate-900/80 border border-emerald-500/30 bg-emerald-950/20">
                      <div className="text-[10px] text-emerald-300 font-semibold">ยอดรวมสุทธิ</div>
                      <div className="text-sm font-black font-num text-emerald-400 mt-0.5">
                        {totalOfficialCases}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* Action Toolbar buttons: ◆ เพิ่มเคส | — ลดเคส | ✏️ แก้ไขข้อมูล | 🗑️ ลบข้อมูลที่เลือก */}
            <div className="grid grid-cols-4 gap-1.5 text-[11px] font-semibold">
              <button
                onClick={() => {
                  setCaseToLinkInput('');
                  setIsAddCaseToProcModalOpen(true);
                }}
                className="py-2 px-2 rounded-xl bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-500 hover:to-indigo-500 text-white flex items-center justify-center gap-1 transition-all shadow-md shadow-sky-600/20 cursor-pointer"
                title="เพิ่มเคสผ่าตัดในหัตถการนี้"
              >
                <span>◆</span>
                <span>เพิ่มเคส</span>
              </button>

              <button
                onClick={() => {
                  if (displayLinkedCases.length > 0) {
                    unlinkCaseFromProcedure(displayLinkedCases[0].id, selectedProcTarget.fullName);
                  } else {
                    showNotification('ไม่มีเคสให้ลด', 'info');
                  }
                }}
                className="py-2 px-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 text-slate-700 dark:text-slate-300 flex items-center justify-center gap-1 transition-all cursor-pointer"
                title="ลดเคสล่าสุด"
              >
                <span>—</span>
                <span>ลดเคส</span>
              </button>

              <button
                onClick={() => {
                  setEditingSubItemInfo({ 
                    catId: selectedProcTarget.categoryId, 
                    subId: selectedProcTarget.subItemId, 
                    currentName: selectedProcTarget.subItemName 
                  });
                  setEditSubItemNameInput(selectedProcTarget.subItemName);
                  setIsEditSubItemModalOpen(true);
                }}
                className="py-2 px-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 text-slate-700 dark:text-slate-300 flex items-center justify-center gap-1 transition-all cursor-pointer"
                title="แก้ไขข้อมูลหัตถการ"
              >
                <Edit className="w-3.5 h-3.5 text-sky-500" />
                <span>แก้ไข</span>
              </button>

              <button
                onClick={handleDeleteSelectedCases}
                className="py-2 px-2 rounded-xl border border-rose-200 dark:border-rose-800/80 bg-rose-50/60 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 hover:bg-rose-100 flex items-center justify-center gap-1 transition-all cursor-pointer"
                title="ลบเคสที่ถูกเลือกออกจากหัตถการนี้"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>ลบเลือก</span>
              </button>
            </div>

            {/* Search Cases Input */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={rightPanelSearchQuery}
                onChange={e => setRightPanelSearchQuery(e.target.value)}
                placeholder="ค้นหารหัสเคส / HN / ชื่อผู้ป่วย"
                className="w-full pl-8 pr-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50/90 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs focus:outline-none focus:ring-1 focus:ring-teal-500"
              />
            </div>

            {/* Linked Cases Table matching 1.png with Open Chart button */}
            <div className="border border-slate-200 dark:border-slate-700 rounded-2xl overflow-hidden min-h-[140px] max-h-[240px] overflow-y-auto">
              <div className="grid grid-cols-12 bg-slate-100/90 dark:bg-slate-800/90 p-2.5 font-bold text-[11px] text-slate-600 dark:text-slate-300 border-b border-slate-200 dark:border-slate-700">
                <div className="col-span-1 text-center">
                  <input
                    type="checkbox"
                    checked={displayLinkedCases.length > 0 && selectedCaseIds.length === displayLinkedCases.length}
                    onChange={handleToggleSelectAllCases}
                    className="accent-teal-600 cursor-pointer"
                  />
                </div>
                <div className="col-span-4">รหัสเคส</div>
                <div className="col-span-2">HN</div>
                <div className="col-span-3">ชื่อผู้ป่วย</div>
                <div className="col-span-2 text-center">ชาร์ต</div>
              </div>

              {displayLinkedCases.length === 0 ? (
                <div className="py-8 flex flex-col items-center justify-center text-slate-400 text-center p-4 space-y-1">
                  <FileText className="w-8 h-8 text-slate-300 dark:text-slate-600" />
                  <span className="text-xs">ไม่มีเคสที่ตรงกับเงื่อนไข หรือยังไม่ได้เชื่อมเคส</span>
                </div>
              ) : (
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {displayLinkedCases.map(c => {
                    const isChecked = selectedCaseIds.includes(c.id);

                    return (
                      <div
                        key={c.id}
                        className={`grid grid-cols-12 items-center p-2 text-[11px] transition-colors cursor-pointer ${
                          isChecked ? 'bg-teal-50/80 dark:bg-teal-950/40' : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                        }`}
                        onClick={() => handleToggleSelectCase(c.id)}
                      >
                        <div className="col-span-1 text-center" onClick={e => e.stopPropagation()}>
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => handleToggleSelectCase(c.id)}
                            className="accent-teal-600 cursor-pointer"
                          />
                        </div>
                        <div className="col-span-4 font-mono font-bold text-teal-600 dark:text-teal-400 truncate text-[11px]">
                          {c.id}
                        </div>
                        <div className="col-span-2 font-mono text-slate-600 dark:text-slate-300 truncate text-[11px]">
                          {c.hn}
                        </div>
                        <div className="col-span-3 truncate text-slate-700 dark:text-slate-300 font-medium text-[11px]">
                          {c.patientName}
                        </div>
                        <div className="col-span-2 flex justify-center" onClick={e => e.stopPropagation()}>
                          <button
                            onClick={() => {
                              setCurrentCase(c);
                              setActiveTab('patient');
                            }}
                            className="px-2 py-0.5 rounded-lg bg-sky-50 dark:bg-sky-950/60 border border-sky-200 dark:border-sky-800 text-sky-700 dark:text-sky-300 hover:bg-sky-100 transition-colors flex items-center gap-1 text-[10px] font-semibold"
                            title="เปิดดูเวชระเบียน / ชาร์ตผ่าตัดผู้ป่วยนี้"
                          >
                            <User className="w-2.5 h-2.5" />
                            <span>ดูชาร์ต</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* จำนวนเคสหลังปรับปรุง */}
            <div className="flex items-center justify-between text-xs pt-1">
              <span className="text-slate-600 dark:text-slate-300 font-bold">จำนวนเคสหลังปรับปรุง:</span>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={currentLinkedCases.length}
                  className="w-20 px-2 py-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-center font-bold font-num text-teal-600 dark:text-teal-400"
                />
                <span className="text-[10px] text-slate-400">จำนวนต้องตรงกับรายการเคสที่เลือก</span>
              </div>
            </div>

            {/* Info callout */}
            <div className="p-2.5 rounded-xl bg-sky-50 dark:bg-sky-950/40 border border-sky-100 dark:border-sky-900/40 text-[11px] text-sky-800 dark:text-sky-300 space-y-0.5">
              <div className="flex items-center gap-1.5 font-bold">
                <Info className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                <span>ข้อแนะนำการจัดการเคส:</span>
              </div>
              <p>• เพิ่ม-ลดจำนวนโดยเพิ่มหรือนำเคสออกจากหัตถการนี้</p>
              <p>• ลบหัตถการเฉพาะเคสที่เลือก</p>
            </div>

            {/* Buttons: บันทึกการเปลี่ยนแปลง | ยกเลิก */}
            <div className="grid grid-cols-2 gap-2 pt-2">
              <button
                onClick={() => showNotification('บันทึกการเปลี่ยนแปลงหัตถการเรียบร้อยแล้ว', 'success')}
                className="py-2.5 rounded-xl bg-gradient-to-r from-teal-500 via-emerald-600 to-teal-600 hover:from-teal-400 hover:to-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-md shadow-teal-500/25 cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                <span>บันทึกการเปลี่ยนแปลง</span>
              </button>
              <button
                onClick={() => setSelectedCaseIds([])}
                className="py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 text-slate-700 dark:text-slate-300 font-semibold text-xs cursor-pointer"
              >
                ยกเลิก
              </button>
            </div>
          </div>

          {/* Panel B: จัดการหัวข้อและรายการ matching 1.png */}
          <div className="modern-glass-card rounded-3xl p-5 shadow-xs border border-slate-200/80 dark:border-slate-800 space-y-3.5 text-xs">
            <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white pb-3 border-b border-slate-100 dark:border-slate-800 font-display">
              <span className="p-1.5 rounded-xl bg-teal-500/10 text-teal-600 dark:text-teal-400">
                <Settings className="w-4 h-4" />
              </span>
              <div>
                <div className="font-bold text-slate-900 dark:text-white font-display">จัดการและการเชื่อมโยงหัตถการ (Master Catalog)</div>
                <div className="text-[10px] text-slate-400 font-normal">จัดการโครงสร้างหมวดหมู่ รายการย่อย และรหัสหัตถการ</div>
              </div>
            </div>

            {/* สาขา Dropdown */}
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-slate-500 dark:text-slate-400">สาขา</label>
              <select
                value={panelBSpecialty}
                onChange={e => {
                  setPanelBSpecialty(e.target.value);
                  setPanelBSelectedCatId('');
                }}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50/90 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-teal-500"
              >
                {specialtiesList.map(spec => (
                  <option key={spec} value={spec}>{spec} (รวมถึง อื่น ๆ)</option>
                ))}
              </select>
            </div>

            {/* หัวข้อหลัก Dropdown + Edit + Delete */}
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-slate-500 dark:text-slate-400">หมวดหมู่หลัก (Main Category)</label>
              <div className="flex gap-1.5">
                <select
                  value={panelBSelectedCatId}
                  onChange={e => setPanelBSelectedCatId(e.target.value)}
                  className="flex-1 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50/90 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-teal-500"
                >
                  <option value="">-- เลือกหัวข้อหลัก --</option>
                  {categories.filter(c => c.specialty === panelBSpecialty).map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>

                <button
                  disabled={!panelBSelectedCatId}
                  onClick={() => {
                    const cat = categories.find(c => c.id === panelBSelectedCatId);
                    if (!cat) return;
                    const newName = prompt('แก้ไขชื่อหัวข้อหลัก:', cat.name);
                    if (newName && newName.trim()) {
                      updateCategory({ ...cat, name: newName.trim() });
                    }
                  }}
                  className="px-2.5 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 disabled:opacity-40 flex items-center gap-1 font-semibold text-[11px]"
                  title="แก้ไขชื่อหัวข้อหลัก"
                >
                  <Edit className="w-3 h-3 text-sky-500" />
                  <span>แก้ไข</span>
                </button>

                <button
                  disabled={!panelBSelectedCatId}
                  onClick={() => {
                    deleteCategory(panelBSelectedCatId);
                    setPanelBSelectedCatId('');
                  }}
                  className="px-2.5 py-1.5 rounded-xl border border-rose-300 dark:border-rose-800 text-rose-600 dark:text-rose-400 hover:bg-rose-50 disabled:opacity-40 flex items-center gap-1 font-semibold text-[11px]"
                  title="ลบหัวข้อหลัก"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>ลบ</span>
                </button>
              </div>
            </div>

            {/* ชื่อรายการย่อย Input + + เพิ่มรายการย่อย */}
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-slate-500 dark:text-slate-400">ชื่อรายการย่อย (Sub-item)</label>
              <div className="flex gap-1.5">
                <input
                  type="text"
                  value={panelBNewSubItemName}
                  onChange={e => setPanelBNewSubItemName(e.target.value)}
                  placeholder="เช่น Open, Lap, TEP, Phaco"
                  className="flex-1 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50/90 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs focus:outline-none focus:ring-1 focus:ring-teal-500"
                />
                <button
                  disabled={!panelBSelectedCatId || !panelBNewSubItemName.trim()}
                  onClick={() => {
                    if (!panelBSelectedCatId) {
                      showNotification('กรุณาเลือกหัวข้อหลักก่อนเพิ่มรายการย่อย', 'error');
                      return;
                    }
                    addSubItemToCategory(panelBSelectedCatId, panelBNewSubItemName.trim());
                    setPanelBNewSubItemName('');
                  }}
                  className="px-3 py-2 rounded-xl bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-500 hover:to-indigo-500 disabled:opacity-40 text-white font-bold text-xs flex items-center gap-1 shadow-md shadow-sky-600/20"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>เพิ่มรายการย่อย</span>
                </button>
              </div>
            </div>

            {/* Full-width + เพิ่มหัวข้อหลัก Button */}
            <div className="pt-2">
              <button
                onClick={() => {
                  setNewCategoryName('');
                  setNewCategorySubtitle('');
                  setNewCategoryHelper('');
                  setIsAddCategoryModalOpen(true);
                }}
                className="w-full py-2.5 rounded-xl border border-sky-300 dark:border-sky-800 bg-sky-50/80 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 font-bold text-xs flex items-center justify-center gap-1.5 shadow-xs hover:bg-sky-100 transition-all"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>+ เพิ่มหัวข้อหลักใหม่</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 5. Bottom Action & Status Toolbar matching 1.png */}
      <div className="modern-glass-card rounded-3xl p-4.5 shadow-xs border border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4 text-xs">
        {/* Left Action Buttons */}
        <div className="flex items-center gap-2.5">
          <button
            onClick={() => {
              if (currentLinkedCases.length > 0) {
                setCurrentCase(currentLinkedCases[0]);
              }
              setActiveTab('patient');
            }}
            className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold transition-all flex items-center gap-1.5"
          >
            <FolderOpen className="w-4 h-4 text-teal-600 dark:text-teal-400" />
            <span>ดู / แก้ไขเคสต้นทาง</span>
          </button>

          <button
            onClick={() => {
              createNewCaseTemplate();
              setActiveTab('patient');
            }}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-sky-600 via-indigo-600 to-cyan-600 hover:from-sky-500 hover:to-cyan-500 text-white font-bold transition-all flex items-center gap-1.5 shadow-md shadow-sky-600/25"
          >
            <Plus className="w-4 h-4" />
            <span>เพิ่มเคสใหม่</span>
          </button>

          <button
            onClick={() => setIsHistoryModalOpen(true)}
            className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold transition-all flex items-center gap-1.5"
          >
            <Clock className="w-4 h-4 text-indigo-500" />
            <span>ประวัติการแก้ไข</span>
          </button>
        </div>

        {/* Right Status Badges matching 1.png */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Green Check Status */}
          <div className="px-3.5 py-2 rounded-xl bg-emerald-500/10 dark:bg-emerald-500/20 border border-emerald-500/30 text-emerald-800 dark:text-emerald-300 flex items-center gap-2 font-bold text-[11px]">
            <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span>บันทึกแล้ว • สถิติหัตถการเชื่อมโยงตรงกับบันทึกผู้ป่วย</span>
          </div>

          {/* Yellow Warning Information */}
          <div className="px-3.5 py-2 rounded-xl bg-amber-500/10 dark:bg-amber-500/20 border border-amber-500/30 text-amber-800 dark:text-amber-300 flex items-center gap-2 text-[11px]">
            <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
            <div>
              <span className="font-bold">แถว Total คำนวณจากเคส ไม่ปรับยอดซ้ำ</span>
              <span className="text-[10px] text-amber-700/80 dark:text-amber-400/80 block font-medium">
                (จำนวนนับจากผู้ป่วยจริงที่ได้รับการผ่าตัด)
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* --- MODALS --- */}

      {/* Modal 1: เพิ่มสาขา */}
      {isAddSpecialtyModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="w-full max-w-sm bg-white dark:bg-slate-900 rounded-2xl p-5 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-4">
            <h3 className="font-bold text-slate-900 dark:text-white text-sm">เพิ่มสาขาการผ่าตัดใหม่</h3>
            <input
              type="text"
              value={newSpecialtyInput}
              onChange={e => setNewSpecialtyInput(e.target.value)}
              placeholder="ระบุชื่อสาขา เช่น โสต ศอ นาสิก"
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-800 dark:text-slate-200"
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setIsAddSpecialtyModalOpen(false)}
                className="px-3 py-1.5 rounded-xl bg-slate-100 text-slate-700 text-xs"
              >
                ยกเลิก
              </button>
              <button
                onClick={() => {
                  addSpecialty(newSpecialtyInput);
                  setIsAddSpecialtyModalOpen(false);
                }}
                className="px-4 py-1.5 rounded-xl bg-teal-600 text-white font-bold text-xs"
              >
                เพิ่มสาขา
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal 2: เพิ่มหัวข้อหลัก */}
      {isAddCategoryModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl p-5 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-3.5 text-xs">
            <h3 className="font-bold text-slate-900 dark:text-white text-sm">
              เพิ่มหัวข้อหลักในสาขา "{activeSpecialty}"
            </h3>
            <div>
              <label className="block text-slate-500 font-semibold mb-1">ชื่อหัวข้อหลัก *</label>
              <input
                type="text"
                value={newCategoryName}
                onChange={e => setNewCategoryName(e.target.value)}
                placeholder="เช่น Appendectomy, Hernioplasty"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs"
              />
            </div>
            <div>
              <label className="block text-slate-500 font-semibold mb-1">คำอธิบายเพิ่มเติม / รายการสังเขป (ถ้ามี)</label>
              <input
                type="text"
                value={newCategorySubtitle}
                onChange={e => setNewCategorySubtitle(e.target.value)}
                placeholder="เช่น Simple suture / Lysis adhesion"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs"
              />
            </div>
            <div>
              <label className="block text-slate-500 font-semibold mb-1">ข้อความแนะนำ (Helper Note - ถ้ามี)</label>
              <input
                type="text"
                value={newCategoryHelper}
                onChange={e => setNewCategoryHelper(e.target.value)}
                placeholder="เช่น เลือก LC หรือ LC with IOC ตามหัตถการที่ทำ"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setIsAddCategoryModalOpen(false)}
                className="px-3 py-1.5 rounded-xl bg-slate-100 text-slate-700 text-xs"
              >
                ยกเลิก
              </button>
              <button
                onClick={() => {
                  if (!newCategoryName.trim()) {
                    showNotification('กรุณาระบุชื่อหัวข้อหลัก', 'error');
                    return;
                  }
                  addCategory({
                    id: `cat-${Date.now()}`,
                    specialty: activeSpecialty,
                    name: newCategoryName.trim(),
                    subtitle: newCategorySubtitle.trim() || undefined,
                    helperNote: newCategoryHelper.trim() || undefined,
                    items: []
                  });
                  setIsAddCategoryModalOpen(false);
                }}
                className="px-4 py-1.5 rounded-xl bg-teal-600 text-white font-bold text-xs"
              >
                บันทึกหัวข้อหลัก
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal 3: เพิ่มรายการย่อยในหัวข้อหลัก */}
      {isAddSubItemModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="w-full max-w-sm bg-white dark:bg-slate-900 rounded-2xl p-5 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-3.5 text-xs">
            <h3 className="font-bold text-slate-900 dark:text-white text-sm">เพิ่มรายการย่อย</h3>
            <input
              type="text"
              value={newSubItemInputName}
              onChange={e => setNewSubItemInputName(e.target.value)}
              placeholder="เช่น Open, Lap, TAPP"
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-800 dark:text-slate-200"
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setIsAddSubItemModalOpen(false)}
                className="px-3 py-1.5 rounded-xl bg-slate-100 text-slate-700 text-xs"
              >
                ยกเลิก
              </button>
              <button
                onClick={() => {
                  if (!newSubItemInputName.trim()) return;
                  addSubItemToCategory(targetCategoryForSubItem, newSubItemInputName.trim());
                  setIsAddSubItemModalOpen(false);
                }}
                className="px-4 py-1.5 rounded-xl bg-teal-600 text-white font-bold text-xs"
              >
                เพิ่มรายการ
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal 4: แก้ไขชื่อรายการย่อย */}
      {isEditSubItemModalOpen && editingSubItemInfo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="w-full max-w-sm bg-white dark:bg-slate-900 rounded-2xl p-5 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-3.5 text-xs">
            <h3 className="font-bold text-slate-900 dark:text-white text-sm">แก้ไขชื่อรายการย่อย</h3>
            <input
              type="text"
              value={editSubItemNameInput}
              onChange={e => setEditSubItemNameInput(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-800 dark:text-slate-200"
            />
            <div className="flex justify-between items-center pt-2">
              <button
                onClick={() => {
                  deleteSubItem(editingSubItemInfo.catId, editingSubItemInfo.subId);
                  setIsEditSubItemModalOpen(false);
                }}
                className="text-rose-600 hover:text-rose-700 text-xs font-semibold"
              >
                ลบรายการย่อย
              </button>
              <div className="flex gap-2">
                <button
                  onClick={() => setIsEditSubItemModalOpen(false)}
                  className="px-3 py-1.5 rounded-xl bg-slate-100 text-slate-700 text-xs"
                >
                  ยกเลิก
                </button>
                <button
                  onClick={() => {
                    if (editSubItemNameInput.trim()) {
                      updateSubItem(editingSubItemInfo.catId, editingSubItemInfo.subId, editSubItemNameInput.trim());
                    }
                    setIsEditSubItemModalOpen(false);
                  }}
                  className="px-4 py-1.5 rounded-xl bg-teal-600 text-white font-bold text-xs"
                >
                  บันทึก
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal 5: เพิ่มเคสเข้าในหัตถการนี้ */}
      {isAddCaseToProcModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl p-5 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-3.5 text-xs">
            <h3 className="font-bold text-slate-900 dark:text-white text-sm">
              เพิ่มเคสในหัตถการ: {selectedProcTarget.fullName}
            </h3>
            <p className="text-[11px] text-slate-500">เลือกเคสผ่าตัดจากเมนูที่ 1 เพื่อเชื่อมโยงกับหัตถการนี้</p>
            <select
              value={caseToLinkInput}
              onChange={e => setCaseToLinkInput(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-mono"
            >
              <option value="">-- เลือกเคสที่ต้องการเชื่อมโยง --</option>
              {[...cases]
                .sort((a, b) => (a.specialty === activeSpecialty ? -1 : 1) - (b.specialty === activeSpecialty ? -1 : 1))
                .map(c => (
                  <option key={c.id} value={c.id}>
                    [{c.id}] {c.patientName} (HN: {c.hn}) • {c.specialty} • {c.operations.map(o => o.procedureName).join(', ')}
                  </option>
                ))}
            </select>
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setIsAddCaseToProcModalOpen(false)}
                className="px-3 py-1.5 rounded-xl bg-slate-100 text-slate-700 text-xs"
              >
                ยกเลิก
              </button>
              <button
                onClick={handleAddCaseToProcedure}
                className="px-4 py-1.5 rounded-xl bg-sky-600 text-white font-bold text-xs"
              >
                เชื่อมโยงเคส
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal 6: สมุดทะเบียนและสถิติรายการ Operation (Operation Catalog & Quick Importer) */}
      {isOperationCatalogModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-950/65 backdrop-blur-xs animate-in fade-in">
          <div className="w-full max-w-4xl bg-white dark:bg-white rounded-3xl shadow-2xl border border-[#d2e8d6] flex flex-col max-h-[90vh] overflow-hidden">
            {/* Modal Header */}
            <div className="p-4 sm:p-5 bg-gradient-to-r from-[#eef8f1] via-[#f7fbf8] to-[#eaf5ed] border-b border-[#d2e8d6] flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#44ab5d] via-[#52be6c] to-[#60cb79] text-white flex items-center justify-center shadow-md shadow-[#44ab5d]/25 ring-2 ring-white/60">
                  <FileSpreadsheet className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#dcf2e1] text-[#1c602d] border border-[#b4dfbe] font-mono">
                      OFFICIAL OPERATION CATALOG
                    </span>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium hidden sm:inline">
                      • ปีงบประมาณ {selectedFiscalYear}
                    </span>
                  </div>
                  <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white font-display mt-0.5">
                    สมุดทะเบียนและสถิติรายการ Operation
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                    ค้นหาหัตถการทางการแพทย์ • นำเข้าสู่หมวดหมู่ของสาขา <strong>{activeSpecialty}</strong> • ตรวจสอบสถิติผ่าตัดจริง
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsOperationCatalogModalOpen(false);
                    setActiveTab('operations_list');
                  }}
                  className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-[#b8dfc0] text-[#1c602d] text-xs font-semibold hover:bg-[#ebf7ee] transition-colors cursor-pointer"
                  title="เปิดดูหน้ารายงานสถิติ Operation 12 เดือนเต็มหน้าจอ"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>ดูรายงานเต็ม</span>
                </button>

                <button
                  onClick={() => setIsOperationCatalogModalOpen(false)}
                  className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-[#eef6f0] transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Search & Filter Toolbar */}
            <div className="p-3.5 sm:p-4 bg-[#f8faf8] border-b border-[#d8ebd9] space-y-3">
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={operationSearchQuery}
                    onChange={e => setOperationSearchQuery(e.target.value)}
                    placeholder="พิมพ์ชื่อหัตถการ เช่น Appendectomy, C/S, ORIF, Phaco, Hernioplasty, EGD..."
                    className="w-full pl-9 pr-8 py-2 rounded-xl border border-[#cbe4d0] bg-white text-slate-800 text-xs focus:outline-none focus:ring-2 focus:ring-[#52be6c] shadow-2xs"
                  />
                  {operationSearchQuery && (
                    <button
                      onClick={() => setOperationSearchQuery('')}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <div className="text-xs font-bold text-slate-600 dark:text-slate-300 flex items-center gap-1.5 shrink-0 px-2 font-mono">
                  <span>พบ</span>
                  <span className="px-2 py-0.5 rounded-lg bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 font-bold">
                    {filteredOfficialOperations.length}
                  </span>
                  <span>รายการ</span>
                </div>
              </div>

              {/* Specialty Pills */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs select-none scrollbar-none">
                {[
                  { id: 'all', label: 'ทั้งหมด' },
                  { id: 'ศัลยกรรมทั่วไป', label: 'ศัลยกรรมทั่วไป' },
                  { id: 'ระบบกระดูกและข้อ', label: 'ระบบกระดูกและข้อ' },
                  { id: 'จักษุ', label: 'จักษุ' },
                  { id: 'นรีเวชกรรม', label: 'นรีเวชกรรม' },
                  { id: 'สูติกรรม', label: 'สูติกรรม' }
                ].map(tab => {
                  const isActive = operationSpecialtyFilter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setOperationSpecialtyFilter(tab.id)}
                      className={`px-3 py-1.5 rounded-xl font-bold whitespace-nowrap text-xs transition-all cursor-pointer ${
                        isActive
                          ? 'bg-[#44ab5d] text-white shadow-xs'
                          : 'bg-white text-slate-700 border border-[#d2e7d6] hover:bg-[#eef7f0]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Operations List Content */}
            <div className="flex-1 overflow-y-auto p-3.5 sm:p-4 divide-y divide-slate-100">
              {filteredOfficialOperations.length === 0 ? (
                <div className="py-14 text-center text-slate-400 space-y-2">
                  <FileSpreadsheet className="w-10 h-10 mx-auto text-slate-300 stroke-[1.5]" />
                  <p className="text-sm font-semibold">ไม่พบรายการหัตถการที่ตรงกับ "{operationSearchQuery}"</p>
                  <p className="text-xs text-slate-500">ลองค้นหาด้วยคำอื่น หรือเลือกกลุ่มสาขาอื่นด้านบน</p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {filteredOfficialOperations.map(op => {
                    const adjSum = (operationManualAdjustments[selectedFiscalYear]?.[op.id] || []).reduce((a, b) => a + (b || 0), 0);
                    const directSum = directOperationEntries
                      .filter(e => e.fiscalYear === selectedFiscalYear && e.opId === op.id)
                      .reduce((a, b) => a + (b.count || 0), 0);
                    const catSum = selectedFiscalYear === '2570'
                      ? getSyncedMonthlyForOperation(op, categories, cases).reduce((a, b) => a + (b || 0), 0)
                      : 0;
                    const totalVal = selectedFiscalYear === '2569'
                      ? (typeof op.total === 'number' ? op.total : parseInt(String(op.total)) || 0)
                      : Math.max(0, catSum + adjSum + directSum);
                    return (
                      <div
                        key={op.id}
                        className="p-3 sm:p-3.5 rounded-2xl border border-[#d6ebd9] bg-white hover:border-[#52be6c] transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-2xs group"
                      >
                        {/* Operation Details */}
                        <div className="space-y-1 min-w-0 flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-xs font-bold text-slate-900 dark:text-white font-sans group-hover:text-emerald-700 dark:group-hover:text-emerald-300 transition-colors">
                              {op.name}
                            </span>
                          </div>

                          <div className="flex items-center gap-2 flex-wrap text-[11px] text-slate-500 dark:text-slate-400">
                            <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-medium">
                              สาขา: {op.specialty}
                            </span>
                            {op.category && (
                              <span className="px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60 font-medium">
                                หมวด: {op.category}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Stats & Actions */}
                        <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100 dark:border-slate-800">
                          {/* Total Volume */}
                          <div className="text-right pr-2">
                            <div className="text-base sm:text-lg font-black font-mono text-[#32924b] dark:text-[#6ee7b7] leading-none">
                              {totalVal.toLocaleString()}
                            </div>
                            <div className="text-[10px] text-slate-400 font-medium mt-0.5">
                              เคสสะสม {selectedFiscalYear}
                            </div>
                          </div>

                          {/* Action Button: Import to Current Category */}
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleImportOperationToCategory(op)}
                              className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#44ab5d] to-[#36a350] hover:from-[#4ebb67] hover:to-[#40b05b] text-white font-bold text-xs flex items-center gap-1.5 transition-all shadow-xs cursor-pointer"
                              title={`นำเข้า "${op.name}" สู่หมวดหมู่หัตถการ`}
                            >
                              <Plus className="w-3.5 h-3.5" />
                              <span>นำเข้าหมวดนี้</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                if (cases.length > 0) {
                                  linkCaseToProcedure(cases[0].id, op.name);
                                  showNotification(`เชื่อมโยงหัตถการ "${op.name}" กับเคส [${cases[0].id}] เรียบร้อย`, 'success');
                                } else {
                                  showNotification('ไม่พบเคสในระบบที่จะเชื่อมโยง', 'info');
                                }
                              }}
                              className="px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 text-slate-700 dark:text-slate-300 text-xs font-semibold transition-colors cursor-pointer"
                              title="เชื่อมโยงหัตถการนี้กับเคสล่าสุด"
                            >
                              <span>ผูกเคส</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-3.5 sm:p-4 bg-[#f8faf8] border-t border-[#d8ebd9] flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="text-[#3c6646] text-[11px]">
                💡 <strong>เคล็ดลับ:</strong> คลิก <strong>"นำเข้าหมวดนี้"</strong> เพื่อเพิ่มหัตถการลงในตารางจัดการหัตถการด้านซ้ายมือโดยอัตโนมัติ
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsOperationCatalogModalOpen(false);
                    setActiveTab('operations_list');
                  }}
                  className="px-3.5 py-1.5 rounded-xl bg-[#dcf2e1] text-[#1c602d] border border-[#b4dfbe] font-bold hover:bg-[#cbebd2] transition-colors flex items-center gap-1 cursor-pointer"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5" />
                  <span>เปิดรายงานสถิติ Operation เต็มหน้าจอ</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsOperationCatalogModalOpen(false)}
                  className="px-4 py-1.5 rounded-xl bg-[#eaf2ec] text-[#204928] font-bold hover:bg-[#d8e8dc] transition-colors cursor-pointer"
                >
                  ปิด
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Audit History Modal */}
      <HistoryModal
        isOpen={isHistoryModalOpen}
        onClose={() => setIsHistoryModalOpen(false)}
        surgeryCase={cases[0] || null}
      />
    </div>
  );
};
