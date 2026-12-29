import React, { useState, useMemo } from 'react';
import { useOR } from '../context/ORContext';
import {
  OFFICIAL_OPERATIONS_CATALOG_2569,
  OperationItemDetail,
  PDF_OPERATIONS_SPECIALTIES,
  PdfOperationSpecialty
} from '../data/officialOperationsData2569';
import { MONTHS_THAI, getFiscalMonthIdx } from '../data/officialReportData2569';
import {
  FileSpreadsheet,
  Search,
  Calendar,
  Plus,
  FolderPlus,
  Edit3,
  Check,
  X,
  Trash2,
  UserPlus,
  ArrowRight,
  ClipboardList
} from 'lucide-react';

import { ProcedureSubItem } from '../types/or-types';
import {
  ALL_MAPPED_SUBITEM_IDS,
  cleanOpText,
  doesUnmappedSubItemMatchRow,
  getSyncedMonthlyForOperation,
  isCategoryCompatible
} from '../data/operationProcedureSync';

type ComputedOperationRow = OperationItemDetail & {
  autoMonthly: (number | string)[];
  hnEntriesCount?: number;
  isCustom?: boolean;
  isSyncedFromProcedureCategory?: boolean;
};

export const OperationsReportView: React.FC = () => {
  const {
    cases,
    categories,
    setActiveTab,
    customOperationItems,
    operationManualAdjustments,
    directOperationEntries,
    addCustomOperationItem,
    deleteCustomOperationItem,
    setOperationMonthAdjustment,
    addDirectOperationEntry,
    deleteDirectOperationEntry,
    showNotification
  } = useOR();

  const [selectedFiscalYear, setSelectedFiscalYear] = useState<'2570' | '2569'>('2570');
  const [selectedSpecialty, setSelectedSpecialty] = useState<'all' | PdfOperationSpecialty>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [inlineEditMode, setInlineEditMode] = useState(false);

  // Active cell editor state (click any month cell to edit directly)
  const [editingCell, setEditingCell] = useState<{ opId: string; monthIdx: number; value: string } | null>(null);

  // Confirm delete state (2-step inline delete for custom items)
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Modal 1: เพิ่มหัวข้อ / รายการผ่าตัดใหม่
  const [isAddTopicModalOpen, setIsAddTopicModalOpen] = useState(false);
  const [topicSpecialty, setTopicSpecialty] = useState<PdfOperationSpecialty>('ระบบกระดูกและข้อ');
  const [topicMode, setTopicMode] = useState<'subitem' | 'new_group' | 'standalone'>('subitem');
  const [selectedParentCategory, setSelectedParentCategory] = useState<string>('');
  const [newGroupName, setNewGroupName] = useState('');
  const [newItemName, setNewItemName] = useState('');

  // Modal 2: เพิ่มข้อมูล HN & ยอดผ่าตัด
  const [isHnEntryModalOpen, setIsHnEntryModalOpen] = useState(false);
  const [hnSpecialty, setHnSpecialty] = useState<PdfOperationSpecialty>('ระบบกระดูกและข้อ');
  const [hnInput, setHnInput] = useState('');
  const [hnOperationMode, setHnOperationMode] = useState<'existing' | 'new'>('existing');
  const [hnSelectedOpId, setHnSelectedOpId] = useState('');
  const [hnNewCategory, setHnNewCategory] = useState('');
  const [hnNewOpName, setHnNewOpName] = useState('');
  const [hnMonthIdx, setHnMonthIdx] = useState<number>(0);
  const [hnSurgeryCount, setHnSurgeryCount] = useState<string>('1');

  // Modal 3: ดู/จัดการประวัติการบันทึก HN
  const [isHnHistoryModalOpen, setIsHnHistoryModalOpen] = useState(false);
  const [hnHistoryFilterSpec, setHnHistoryFilterSpec] = useState<string>('all');
  const [hnHistoryFilterOpId, setHnHistoryFilterOpId] = useState<string>('all');

  // รวมรายการทางการจากเอกสาร PDF + รายการที่ผู้ใช้เพิ่มเอง + รายการที่เพิ่มใหม่จากหัวข้อหัตถการ
  const combinedCatalog = useMemo<ComputedOperationRow[]>(() => {
    const result: ComputedOperationRow[] = OFFICIAL_OPERATIONS_CATALOG_2569.map(item => ({
      ...item,
      autoMonthly: item.monthly,
      isCustom: false
    }));

    const insertAtSpecialtyOrCategory = (row: ComputedOperationRow) => {
      if (row.category && !row.isHeader) {
        let insertIdx = -1;
        for (let i = 0; i < result.length; i++) {
          const rCat = cleanOpText(result[i].category || '');
          const targetCat = cleanOpText(row.category);
          if (
            result[i].specialty === row.specialty &&
            (result[i].category === row.category ||
              (rCat && targetCat && (targetCat.includes(rCat) || rCat.includes(targetCat))))
          ) {
            if (result[i].isTotal) {
              insertIdx = i;
              break;
            }
            insertIdx = i + 1;
          }
        }
        if (insertIdx !== -1) {
          result.splice(insertIdx, 0, row);
          return;
        }
      }

      let lastSpecIdx = -1;
      for (let i = result.length - 1; i >= 0; i--) {
        if (result[i].specialty === row.specialty) {
          lastSpecIdx = i + 1;
          break;
        }
      }
      if (lastSpecIdx !== -1) {
        result.splice(lastSpecIdx, 0, row);
      } else {
        result.push(row);
      }
    };

    customOperationItems.forEach(custom => {
      insertAtSpecialtyOrCategory({
        ...custom,
        autoMonthly: custom.monthly,
        isCustom: true
      });
    });

    // ดึงรายการหัตถการที่เพิ่มใหม่ในหน้า "หัตถการ" (ที่ไม่ได้อยู่ในตารางมาตรฐานเดิม) เข้ามาซิงค์ด้วยอัตโนมัติ
    categories.forEach(cat => {
      if (!PDF_OPERATIONS_SPECIALTIES.includes(cat.specialty as PdfOperationSpecialty)) return;
      const spec = cat.specialty as PdfOperationSpecialty;
      const allSubItems: ProcedureSubItem[] = [
        ...cat.items,
        ...(cat.subGroups ? cat.subGroups.flatMap(g => g.items) : [])
      ];

      allSubItems.forEach(subItem => {
        if (ALL_MAPPED_SUBITEM_IDS.has(subItem.id)) return;
        const alreadyInCatalog = result.some(row => doesUnmappedSubItemMatchRow(cat, subItem, row));
        if (alreadyInCatalog) return;

        // หาแถวกลุ่มที่ตรงกับหัวข้อในหัตถการเพื่อนำรหัส totalGroup และหมวดหมู่มาใช้
        const matchingCatRow = result.find(
          r => r.specialty === spec && r.category && isCategoryCompatible(cat.name, r.category)
        );
        const resolvedCategory = matchingCatRow?.category || cat.name;

        // หากเป็นหัวข้อใหม่ที่ยังไม่มีแถว Header ในหมวดนี้ ให้สร้างแถว Header กลุ่มให้โดยอัตโนมัติ
        const hasHeaderForCat = result.some(
          r =>
            r.specialty === spec &&
            r.category &&
            cleanOpText(r.category) === cleanOpText(resolvedCategory)
        );
        if (!hasHeaderForCat) {
          insertAtSpecialtyOrCategory({
            id: `proc-sync-hdr-${cat.id}`,
            specialty: spec,
            category: resolvedCategory,
            name: resolvedCategory,
            monthly: [],
            total: '',
            isHeader: true,
            autoMonthly: [],
            isCustom: false,
            isSyncedFromProcedureCategory: true
          });
        }

        insertAtSpecialtyOrCategory({
          id: `proc-sync-${subItem.id}`,
          specialty: spec,
          category: resolvedCategory,
          name: `- ${subItem.name}`,
          indentLevel: 1,
          monthly: Array(12).fill(0),
          total: 0,
          totalGroup: matchingCatRow?.totalGroup,
          autoMonthly: Array(12).fill(0),
          isCustom: false,
          isSyncedFromProcedureCategory: true
        });
      });
    });

    return result;
  }, [customOperationItems, categories]);

  // คำนวณยอดแสดงผล:
  // - ปี 2570: ซิงค์ข้อมูลจาก "หัวข้อหัตถการ" (categories) เท่านั้น ไม่ซิงค์จากผู้ป่วยรายบุคคลหรือแหล่งอื่น
  //   (และยังคงยอดที่บันทึกผ่านปุ่ม กรอก HN / แก้ไขตัวเลขในตาราง ในหน้านี้ครบถ้วน)
  const activeCatalog = useMemo<ComputedOperationRow[]>(() => {
    const yearAdjustments = operationManualAdjustments[selectedFiscalYear] || {};
    const groupFinalSums: Record<string, number[]> = {};
    const groupManualDeltaSums: Record<string, number[]> = {};

    const step1 = combinedCatalog.map(item => {
      if (item.isHeader) {
        return { ...item, monthly: [], total: '', autoMonthly: [] };
      }

      if (item.isTotal) {
        return { ...item, autoMonthly: item.monthly };
      }

      const manualArr = yearAdjustments[item.id] || Array(12).fill(0);
      const itemDirectEntries = directOperationEntries.filter(
        e => e.fiscalYear === selectedFiscalYear && e.opId === item.id
      );

      let autoMonthly: (number | string)[];

      if (selectedFiscalYear === '2570') {
        // ซิงค์จากหมวดหัตถการ (รวมทั้งยอดหัตถการและเคสที่ลิงค์เข้าหมวดหัตถการ)
        const syncedFromCategories = getSyncedMonthlyForOperation(item, categories, cases);

        // รวมกับยอดที่กรอก HN เพิ่มในหน้านี้ (ถ้ามี)
        autoMonthly = Array.from({ length: 12 }, (_, mIdx) => {
          const directSum = itemDirectEntries
            .filter(e => e.monthIdx === mIdx)
            .reduce((sum, e) => sum + (e.count || 0), 0);
          return syncedFromCategories[mIdx] + directSum;
        });
      } else {
        // ปี 2569 (อ้างอิง PDF + รายการ HN ที่บันทึกเพิ่มใน 2569 ถ้ามี)
        autoMonthly = item.monthly.map((baseVal, mIdx) => {
          const addedDirect = itemDirectEntries
            .filter(e => e.monthIdx === mIdx)
            .reduce((sum, e) => sum + (e.count || 0), 0);
          if (addedDirect === 0) return baseVal;
          const baseNum = typeof baseVal === 'number' ? baseVal : parseInt(String(baseVal), 10) || 0;
          return baseNum + addedDirect;
        });
      }

      const finalMonthly: (number | string)[] = autoMonthly.map((baseVal, idx) => {
        const delta = manualArr[idx] || 0;
        if (delta === 0) return baseVal;
        if (typeof baseVal === 'number') {
          return Math.max(0, baseVal + delta);
        }
        const parsed = parseInt(String(baseVal), 10);
        return isNaN(parsed) ? baseVal : Math.max(0, parsed + delta);
      });

      const hasExtra2569 =
        selectedFiscalYear === '2569' && (manualArr.some(v => v !== 0) || itemDirectEntries.length > 0);

      const finalTotal =
        selectedFiscalYear === '2569' && !hasExtra2569
          ? item.total
          : finalMonthly.reduce<number>((sum, val) => {
              const n = typeof val === 'number' ? val : parseInt(String(val), 10);
              return sum + (isNaN(n) ? 0 : n);
            }, 0);

      if (item.totalGroup) {
        if (!groupFinalSums[item.totalGroup]) groupFinalSums[item.totalGroup] = Array(12).fill(0);
        if (!groupManualDeltaSums[item.totalGroup]) groupManualDeltaSums[item.totalGroup] = Array(12).fill(0);

        for (let i = 0; i < 12; i++) {
          const finalN =
            typeof finalMonthly[i] === 'number'
              ? (finalMonthly[i] as number)
              : parseInt(String(finalMonthly[i]), 10) || 0;
          const directDelta = itemDirectEntries
            .filter(e => e.monthIdx === i)
            .reduce((sum, e) => sum + (e.count || 0), 0);
          groupFinalSums[item.totalGroup][i] += finalN;
          groupManualDeltaSums[item.totalGroup][i] += (manualArr[i] || 0) + directDelta;
        }
      }

      return {
        ...item,
        autoMonthly,
        monthly: finalMonthly,
        total: finalTotal,
        hnEntriesCount: itemDirectEntries.length
      };
    });

    return step1.map(item => {
      if (!item.isTotal) return item;

      if (selectedFiscalYear === '2570') {
        const sums = (item.totalGroup && groupFinalSums[item.totalGroup]) || Array(12).fill(0);
        const total = sums.reduce((a, b) => a + b, 0);
        return { ...item, monthly: sums, total };
      }

      const deltas = (item.totalGroup && groupManualDeltaSums[item.totalGroup]) || Array(12).fill(0);
      if (deltas.every(d => d === 0)) {
        return item;
      }
      const monthly = item.monthly.map((val, idx) => {
        const n = typeof val === 'number' ? val : parseInt(String(val), 10) || 0;
        return Math.max(0, n + deltas[idx]);
      });
      const total = monthly.reduce((a, b) => a + b, 0);
      return { ...item, monthly, total };
    });
  }, [combinedCatalog, categories, cases, directOperationEntries, operationManualAdjustments, selectedFiscalYear]);

  // รายชื่อหัวข้อกลุ่มที่มีอยู่ในแต่ละสาขา (สำหรับ Modal เพิ่มหัวข้อ & Modal กรอก HN)
  const existingCategoriesForTopicSpec = useMemo(() => {
    const seen = new Set<string>();
    const list: { category: string; totalGroup?: string }[] = [];
    combinedCatalog.forEach(row => {
      if (row.specialty === topicSpecialty && row.category && !seen.has(row.category)) {
        seen.add(row.category);
        list.push({ category: row.category, totalGroup: row.totalGroup });
      }
    });
    return list;
  }, [combinedCatalog, topicSpecialty]);

  const existingCategoriesForHnSpec = useMemo(() => {
    const seen = new Set<string>();
    const list: string[] = [];
    combinedCatalog.forEach(row => {
      if (row.specialty === hnSpecialty && row.category && !seen.has(row.category)) {
        seen.add(row.category);
        list.push(row.category);
      }
    });
    return list;
  }, [combinedCatalog, hnSpecialty]);

  // รายการผ่าตัดที่มีอยู่ในหมวดสำหรับกรอก HN
  const selectableOpsForHnModal = useMemo(() => {
    return activeCatalog.filter(row => row.specialty === hnSpecialty && !row.isHeader && !row.isTotal);
  }, [activeCatalog, hnSpecialty]);

  // ประวัติ HN สำหรับหน้าต่างดูประวัติ
  const filteredHnHistory = useMemo(() => {
    return directOperationEntries.filter(entry => {
      if (entry.fiscalYear !== selectedFiscalYear) return false;
      if (hnHistoryFilterSpec !== 'all' && entry.specialty !== hnHistoryFilterSpec) return false;
      if (hnHistoryFilterOpId !== 'all' && entry.opId !== hnHistoryFilterOpId) return false;
      return true;
    });
  }, [directOperationEntries, selectedFiscalYear, hnHistoryFilterSpec, hnHistoryFilterOpId]);

  // กรองรายการโดยยังคงหัวข้อกลุ่มแม่ (isHeader) ของรายการที่ค้นพบไว้ครบถ้วน
  const groupedSections = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const targetSpecialties =
      selectedSpecialty === 'all'
        ? PDF_OPERATIONS_SPECIALTIES
        : PDF_OPERATIONS_SPECIALTIES.filter(s => s === selectedSpecialty);

    return targetSpecialties
      .map(spec => {
        const specRows = activeCatalog.filter(item => item.specialty === spec);
        if (!q) {
          return { specialty: spec, rows: specRows };
        }

        const matchingCategories = new Set<string>();
        const matchingSubGroups = new Set<string>();
        specRows.forEach(item => {
          const nameMatches = item.name.toLowerCase().includes(q);
          const catMatches = item.category ? item.category.toLowerCase().includes(q) : false;
          if (nameMatches || catMatches) {
            if (item.category) matchingCategories.add(item.category);
            if (item.subGroup) matchingSubGroups.add(item.subGroup);
          }
        });

        const filteredRows = specRows.filter(item => {
          const directMatch =
            item.name.toLowerCase().includes(q) ||
            (item.category && item.category.toLowerCase().includes(q));
          if (item.isHeader) {
            if (item.subGroup) return matchingSubGroups.has(item.subGroup);
            if (item.category) return matchingCategories.has(item.category);
          }
          if (item.isTotal && item.category && matchingCategories.has(item.category)) {
            return true;
          }
          return directMatch;
        });

        return { specialty: spec, rows: filteredRows };
      })
      .filter(sec => sec.rows.length > 0);
  }, [activeCatalog, selectedSpecialty, searchQuery]);

  const totalDisplayedRows = useMemo(
    () => groupedSections.reduce((sum, sec) => sum + sec.rows.filter(r => !r.isHeader).length, 0),
    [groupedSections]
  );

  // ยอดสรุปการ์ดด้านบนจากแคตตาล็อกจริง
  const cardMetrics = useMemo(() => {
    const findTotal = (id: string) => {
      const row = activeCatalog.find(r => r.id === id);
      return row ? row.total : 0;
    };
    const sumSpec = (spec: PdfOperationSpecialty) =>
      activeCatalog
        .filter(r => r.specialty === spec && !r.isHeader && !r.isTotal)
        .reduce((acc, r) => acc + (Number(r.total) || 0), 0);

    return {
      egd: findTotal('op-gs-egd-total'),
      totalCS: findTotal('op-obs-cs-total'),
      orthoTotal: sumSpec('ระบบกระดูกและข้อ'),
      totalAppendectomy: findTotal('op-gs-app-total')
    };
  }, [activeCatalog]);

  const getSectionBadgeStyle = (spec: PdfOperationSpecialty) => {
    switch (spec) {
      case 'ศัลยกรรมทั่วไป':
        return 'bg-[#e3f2e6] text-[#174d24] border-[#b7dec0]';
      case 'ระบบกระดูกและข้อ':
        return 'bg-[#e1effb] text-[#154572] border-[#b7d6f2]';
      case 'จักษุ':
        return 'bg-[#fef3d6] text-[#6d4906] border-[#eed392]';
      case 'นรีเวชกรรม':
        return 'bg-[#fce8f1] text-[#781e46] border-[#f2bdd4]';
      case 'สูติกรรม':
        return 'bg-[#ede9fe] text-[#45228a] border-[#cbbff8]';
    }
  };

  // เปิด Modal เพิ่มหัวข้อ
  const handleOpenAddTopicModal = () => {
    const defaultSpec: PdfOperationSpecialty =
      selectedSpecialty === 'all' ? 'ระบบกระดูกและข้อ' : selectedSpecialty;
    setTopicSpecialty(defaultSpec);
    const firstCat = combinedCatalog.find(r => r.specialty === defaultSpec && r.category);
    setSelectedParentCategory(firstCat?.category || '');
    setTopicMode(firstCat ? 'subitem' : 'standalone');
    setNewGroupName('');
    setNewItemName('');
    setIsAddTopicModalOpen(true);
  };

  // เปิด Modal เพิ่มข้อมูล HN & ยอดผ่าตัด
  const handleOpenHnEntryModal = (presetRow?: OperationItemDetail, presetSpec?: PdfOperationSpecialty) => {
    const spec: PdfOperationSpecialty = presetRow
      ? presetRow.specialty
      : presetSpec
      ? presetSpec
      : selectedSpecialty !== 'all'
      ? selectedSpecialty
      : 'ระบบกระดูกและข้อ';

    setHnSpecialty(spec);
    setHnInput('');
    setHnOperationMode('existing');
    if (presetRow) {
      setHnSelectedOpId(presetRow.id);
    } else {
      const firstOp = activeCatalog.find(r => r.specialty === spec && !r.isHeader && !r.isTotal);
      setHnSelectedOpId(firstOp?.id || '');
    }
    setHnNewCategory('');
    setHnNewOpName('');
    setHnMonthIdx(0);
    setHnSurgeryCount('1');
    setIsHnEntryModalOpen(true);
  };

  // บันทึกการแก้ไขช่องตัวเลขโดยตรงในตาราง
  const commitInlineCellEdit = (row: ComputedOperationRow, monthIdx: number, rawValue: string) => {
    const trimmed = rawValue.trim();
    if (trimmed === '') {
      setEditingCell(null);
      return;
    }
    const desiredVal = Math.max(0, parseInt(trimmed, 10) || 0);
    const autoBase =
      typeof row.autoMonthly[monthIdx] === 'number'
        ? (row.autoMonthly[monthIdx] as number)
        : parseInt(String(row.autoMonthly[monthIdx]), 10) || 0;
    const newDelta = desiredVal - autoBase;
    setOperationMonthAdjustment(selectedFiscalYear, row.id, monthIdx, newDelta);
    setEditingCell(null);
    showNotification(
      `อัปเดต "${row.name.replace(/^[-*\s]+/, '')}" เดือน ${MONTHS_THAI[monthIdx]} = ${desiredVal}`,
      'success'
    );
  };

  // บันทึกหัวข้อ/รายการใหม่
  const handleSubmitNewTopic = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedItem = newItemName.trim();
    const trimmedGroup = newGroupName.trim();

    if (topicMode === 'subitem') {
      if (!selectedParentCategory || !trimmedItem) {
        showNotification('กรุณาเลือกหัวข้อกลุ่มหลักและกรอกชื่อรายการย่อย', 'error');
        return;
      }
      const parentInfo = combinedCatalog.find(
        r => r.specialty === topicSpecialty && r.category === selectedParentCategory && !r.isHeader
      );
      const formattedName = trimmedItem.startsWith('-') ? trimmedItem : `- ${trimmedItem}`;
      addCustomOperationItem({
        id: `custom-sub-${Date.now()}`,
        specialty: topicSpecialty,
        category: selectedParentCategory,
        name: formattedName,
        indentLevel: 1,
        monthly: Array(12).fill(0),
        total: 0,
        totalGroup: parentInfo?.totalGroup,
        matchKeywords: [
          trimmedItem.toLowerCase(),
          `${selectedParentCategory.toLowerCase()} : ${trimmedItem.toLowerCase()}`
        ]
      });
    } else if (topicMode === 'new_group') {
      if (!trimmedGroup) {
        showNotification('กรุณากรอกชื่อหัวข้อกลุ่มใหม่', 'error');
        return;
      }
      const ts = Date.now();
      addCustomOperationItem({
        id: `custom-hdr-${ts}`,
        specialty: topicSpecialty,
        category: trimmedGroup,
        name: trimmedGroup,
        monthly: [],
        total: '',
        isHeader: true
      });
      if (trimmedItem) {
        const formattedSub = trimmedItem.startsWith('-') ? trimmedItem : `- ${trimmedItem}`;
        addCustomOperationItem({
          id: `custom-sub-${ts + 1}`,
          specialty: topicSpecialty,
          category: trimmedGroup,
          name: formattedSub,
          indentLevel: 1,
          monthly: Array(12).fill(0),
          total: 0,
          matchKeywords: [
            trimmedItem.toLowerCase(),
            `${trimmedGroup.toLowerCase()} : ${trimmedItem.toLowerCase()}`
          ]
        });
      }
    } else {
      if (!trimmedItem) {
        showNotification('กรุณากรอกชื่อรายการผ่าตัด', 'error');
        return;
      }
      addCustomOperationItem({
        id: `custom-item-${Date.now()}`,
        specialty: topicSpecialty,
        name: trimmedItem,
        indentLevel: 0,
        monthly: Array(12).fill(0),
        total: 0,
        matchKeywords: [trimmedItem.toLowerCase()]
      });
    }

    setIsAddTopicModalOpen(false);
  };

  // บันทึกการกรอก HN + เลือกรายการที่มีอยู่ / เพิ่มรายการใหม่ + เพิ่มยอดผ่าตัด
  const handleSubmitHnEntry = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanHn = hnInput.trim();
    if (!cleanHn) {
      showNotification('กรุณากรอกหมายเลข HN ผู้ป่วย', 'error');
      return;
    }

    const countNum = parseInt(hnSurgeryCount, 10);
    if (isNaN(countNum) || countNum <= 0) {
      showNotification('กรุณาระบุจำนวนยอดผ่าตัดอย่างน้อย 1', 'error');
      return;
    }

    let targetOpId = hnSelectedOpId;
    let targetOpName = '';

    if (hnOperationMode === 'new') {
      const cleanNewName = hnNewOpName.trim();
      if (!cleanNewName) {
        showNotification('กรุณาระบุชื่อรายการผ่าตัดใหม่', 'error');
        return;
      }
      const newId = `custom-hn-op-${Date.now()}`;
      const chosenCategory = hnNewCategory.trim();
      const parentMatch = chosenCategory
        ? combinedCatalog.find(r => r.specialty === hnSpecialty && r.category === chosenCategory && !r.isHeader)
        : undefined;
      const formattedName =
        chosenCategory && !cleanNewName.startsWith('-') ? `- ${cleanNewName}` : cleanNewName;

      addCustomOperationItem({
        id: newId,
        specialty: hnSpecialty,
        category: chosenCategory || undefined,
        name: formattedName,
        indentLevel: chosenCategory ? 1 : 0,
        monthly: Array(12).fill(0),
        total: 0,
        totalGroup: parentMatch?.totalGroup
      });

      targetOpId = newId;
      targetOpName = formattedName;
    } else {
      const found = activeCatalog.find(r => r.id === hnSelectedOpId);
      if (!found) {
        showNotification('กรุณาเลือกรายการผ่าตัด', 'error');
        return;
      }
      targetOpId = found.id;
      targetOpName = found.category ? `${found.category} : ${found.name.replace(/^[-*\s]+/, '')}` : found.name;
    }

    addDirectOperationEntry({
      fiscalYear: selectedFiscalYear,
      specialty: hnSpecialty,
      opId: targetOpId,
      opName: targetOpName,
      hn: cleanHn,
      monthIdx: hnMonthIdx,
      count: countNum
    });

    setIsHnEntryModalOpen(false);
  };

  return (
    <div className="flex-1 p-4 lg:p-7 space-y-6 overflow-y-auto min-h-screen text-slate-800">
      {/* Header */}
      <div className="rounded-3xl p-5 lg:p-6 shadow-xs border border-[#cbe4d0] bg-gradient-to-r from-[#eef8f1] via-[#f7fbf8] to-[#e7f5eb] flex flex-wrap items-center justify-between gap-4 relative overflow-hidden">
        <div className="absolute -top-12 -right-12 w-48 h-48 bg-gradient-to-br from-[#84e09e]/20 to-[#a3ecc0]/20 rounded-full blur-3xl pointer-events-none" />

        <div className="flex items-center gap-4 relative z-10">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#44ab5d] via-[#52be6c] to-[#60cb79] text-white flex items-center justify-center shadow-lg shadow-[#44ab5d]/25 ring-2 ring-white/60">
            <FileSpreadsheet className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#dcf2e1] text-[#1c602d] border border-[#b4dfbe] font-mono">
                แยก operation (5 หมวดตามเอกสารแนบ)
              </span>
              <span className="text-[11px] text-[#3d6945] font-medium">
                • ซิงค์ข้อมูลจากหัวข้อหัตถการเท่านั้น (ไม่ซิงค์จากผู้ป่วยรายบุคคลหรือแหล่งอื่น)
              </span>
            </div>
            <h1 className="text-xl lg:text-2xl font-black tracking-tight text-[#13371c] font-display mt-0.5">
              รายงานรายการผ่าตัด (แยก Operation {selectedFiscalYear})
            </h1>
            <p className="text-xs text-[#3b6645] mt-0.5 font-medium">
              ซิงค์ยอดอัตโนมัติจากหัวข้อหัตถการทุกหมวด • คงฟังก์ชันเพิ่มข้อมูล HN เพิ่มหัวข้อ และแก้ไขตัวเลขในตารางครบถ้วน
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs relative z-10">
          {/* Action Buttons */}
          <button
            type="button"
            onClick={() => handleOpenHnEntryModal()}
            className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#44ab5d] to-[#36a350] hover:from-[#4ebb67] hover:to-[#40b05b] text-white font-bold flex items-center gap-1.5 shadow-sm shadow-[#44ab5d]/25 transition-all cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            <span>เพิ่มข้อมูล (กรอก HN)</span>
          </button>

          <button
            type="button"
            onClick={handleOpenAddTopicModal}
            className="px-3.5 py-2 rounded-xl bg-white hover:bg-[#eef8f1] text-[#1b4d27] border border-[#9fd4ab] font-bold flex items-center gap-1.5 shadow-xs transition-all cursor-pointer"
          >
            <FolderPlus className="w-4 h-4 text-[#2c8a42]" />
            <span>เพิ่มหัวข้อ</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setHnHistoryFilterSpec('all');
              setHnHistoryFilterOpId('all');
              setIsHnHistoryModalOpen(true);
            }}
            className="px-3 py-2 rounded-xl bg-white hover:bg-sky-50 text-sky-800 border border-sky-200 font-bold flex items-center gap-1.5 shadow-xs transition-all cursor-pointer"
          >
            <ClipboardList className="w-4 h-4 text-sky-600" />
            <span>
              ประวัติ HN ({directOperationEntries.filter(e => e.fiscalYear === selectedFiscalYear).length})
            </span>
          </button>

          {/* Year Switcher */}
          <div className="flex items-center bg-white/90 rounded-xl p-1 border border-slate-200 shadow-xs">
            <button
              onClick={() => {
                setSelectedFiscalYear('2570');
                setEditingCell(null);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                selectedFiscalYear === '2570'
                  ? 'bg-[#1b4d27] text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>ปี 2570</span>
            </button>
            <button
              onClick={() => {
                setSelectedFiscalYear('2569');
                setEditingCell(null);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                selectedFiscalYear === '2569'
                  ? 'bg-[#1b4d27] text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <span>ปี 2569 (PDF)</span>
            </button>
          </div>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedSpecialty('all')}
            className={`px-3.5 py-2 rounded-xl font-bold transition-all border cursor-pointer ${
              selectedSpecialty === 'all'
                ? 'bg-[#1b4d27] text-white border-[#1b4d27] shadow-xs'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            ทั้งหมด (5 หมวด)
          </button>
          {PDF_OPERATIONS_SPECIALTIES.map(spec => {
            const isActive = selectedSpecialty === spec;
            const count = activeCatalog.filter(r => r.specialty === spec && !r.isHeader && !r.isTotal).length;
            return (
              <button
                key={spec}
                type="button"
                onClick={() => setSelectedSpecialty(spec)}
                className={`px-3.5 py-2 rounded-xl font-bold transition-all border flex items-center gap-2 cursor-pointer ${
                  isActive
                    ? 'bg-[#44ab5d] text-white border-[#3b9852] shadow-xs'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-[#eef8f1]'
                }`}
              >
                <span>{spec}</span>
                <span
                  className={`text-[10px] font-mono px-1.5 py-0.5 rounded-md ${
                    isActive ? 'bg-white/25 text-white' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="ค้นหารายการ Operation..."
              className="pl-8 pr-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-800 focus:outline-none focus:ring-1 focus:ring-teal-500 min-w-[200px] shadow-xs"
            />
          </div>

          <button
            type="button"
            onClick={() => {
              setInlineEditMode(prev => !prev);
              setEditingCell(null);
            }}
            className={`px-3.5 py-2 rounded-xl font-bold border flex items-center gap-1.5 transition-all cursor-pointer ${
              inlineEditMode
                ? 'bg-amber-100 text-amber-900 border-amber-400 shadow-xs'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-amber-50'
            }`}
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>{inlineEditMode ? 'กำลังแก้ไขตัวเลขในตาราง' : 'แก้ไขตัวเลขในตาราง'}</span>
          </button>
        </div>
      </div>

      {/* Top 4 Quick Volume Highlights */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
        <div className="modern-glass-card rounded-2xl p-4.5 shadow-xs border border-slate-200/80 relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-500 to-teal-400" />
          <span className="text-slate-500 font-semibold text-[11px]">Total Appendectomy (ศัลยกรรม)</span>
          <div className="text-2xl font-extrabold text-emerald-600 mt-1 font-num tracking-tight">
            {cardMetrics.totalAppendectomy} เคส
          </div>
          <span className="text-[11px] text-slate-400">ซิงค์จากหัวข้อหัตถการ</span>
        </div>

        <div className="modern-glass-card rounded-2xl p-4.5 shadow-xs border border-slate-200/80 relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-sky-500 to-indigo-500" />
          <span className="text-slate-500 font-semibold text-[11px]">EGD (ศัลยกรรมทั่วไป)</span>
          <div className="text-2xl font-extrabold text-sky-600 mt-1 font-num tracking-tight">
            {cardMetrics.egd} ครั้ง
          </div>
          <span className="text-[11px] text-slate-400">ซิงค์จากหัวข้อหัตถการ</span>
        </div>

        <div className="modern-glass-card rounded-2xl p-4.5 shadow-xs border border-slate-200/80 relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-purple-500 to-indigo-400" />
          <span className="text-slate-500 font-semibold text-[11px]">Total C/S (สูติกรรม)</span>
          <div className="text-2xl font-extrabold text-purple-600 mt-1 font-num tracking-tight">
            {cardMetrics.totalCS} เคส
          </div>
          <span className="text-[11px] text-slate-400">ซิงค์จากหัวข้อหัตถการ</span>
        </div>

        <div className="modern-glass-card rounded-2xl p-4.5 shadow-xs border border-slate-200/80 relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-amber-500 to-orange-400" />
          <span className="text-slate-500 font-semibold text-[11px]">ระบบกระดูกและข้อ</span>
          <div className="text-2xl font-extrabold text-amber-600 mt-1 font-num tracking-tight">
            {cardMetrics.orthoTotal} ครั้ง
          </div>
          <span className="text-[11px] text-slate-400">ซิงค์จากหัวข้อหัตถการ</span>
        </div>
      </div>

      {/* Main Table */}
      <div className="bg-white rounded-2xl shadow-xs border border-slate-200/80 overflow-hidden space-y-2">
        <div className="p-4 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div>
            <h2 className="font-bold text-slate-900 text-sm">
              ตารางแยก Operation ปีงบประมาณ {selectedFiscalYear}
            </h2>
            <p className="text-[11px] text-slate-500">
              ซิงค์ข้อมูลจากหัวข้อหัตถการเท่านั้น (ไม่ซิงค์จากผู้ป่วยรายบุคคล) • เพิ่มหัวข้อ กรอก HN และแก้ไขตัวเลขในตารางได้ทุกหมวด
            </p>
          </div>
          <span className="font-mono text-xs font-bold text-teal-700">
            แสดง {totalDisplayedRows} รายการ ({groupedSections.length} หมวด)
          </span>
        </div>

        <div className="overflow-x-auto p-2">
          {groupedSections.length === 0 ? (
            <div className="py-12 text-center text-slate-400 text-xs">
              ไม่พบรายการหัตถการที่ตรงกับคำค้นหา "{searchQuery}"
            </div>
          ) : (
            <table className="w-full text-center border-collapse border border-slate-300 text-xs">
              <thead>
                <tr className="bg-amber-200/80 text-slate-900 font-bold border-b border-slate-300 text-[11px]">
                  <th className="py-2.5 px-3 border-r border-slate-300 text-left min-w-[270px]">
                    รายการ
                  </th>
                  {MONTHS_THAI.map(m => (
                    <th key={m} className="py-2 px-1.5 border-r border-slate-300 min-w-[40px]">
                      {m}
                    </th>
                  ))}
                  <th className="py-2.5 px-3 border-r border-slate-300 bg-amber-300/80 text-slate-900 font-extrabold min-w-[54px]">
                    รวม
                  </th>
                  <th className="py-2 px-2 bg-amber-200/90 text-slate-800 font-bold w-[92px]">
                    จัดการ
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-200 text-[11px]">
                {groupedSections.map(section => {
                  const specHnCount = directOperationEntries.filter(
                    e => e.fiscalYear === selectedFiscalYear && e.specialty === section.specialty
                  ).length;

                  return (
                    <React.Fragment key={section.specialty}>
                      {/* แถวหัวข้อหมวดหลักตามเอกสาร PDF */}
                      <tr className={`border-t-2 border-b border-slate-300 ${getSectionBadgeStyle(section.specialty)}`}>
                        <td colSpan={15} className="py-2 px-3">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span className="font-extrabold text-xs tracking-wide">
                                {section.specialty}
                              </span>
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-white/80 text-emerald-800 border border-emerald-300 inline-flex items-center gap-1">
                                <ClipboardList className="w-3 h-3" />
                                ซิงค์จากหัวข้อหัตถการ
                              </span>
                            </div>

                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => setActiveTab('procedures')}
                                className="px-2.5 py-1 rounded-lg bg-white/90 hover:bg-white text-emerald-900 border border-emerald-300 text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer"
                              >
                                <span>ไปหน้าหัตถการ</span>
                                <ArrowRight className="w-3 h-3" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleOpenHnEntryModal(undefined, section.specialty)}
                                className="px-2.5 py-1 rounded-lg bg-[#1b4d27] hover:bg-[#143b1e] text-white text-[10px] font-bold inline-flex items-center gap-1 shadow-2xs cursor-pointer"
                              >
                                <UserPlus className="w-3 h-3" />
                                <span>เพิ่มข้อมูล HN / ยอดผ่าตัด</span>
                              </button>
                              {specHnCount > 0 && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setHnHistoryFilterSpec(section.specialty);
                                    setHnHistoryFilterOpId('all');
                                    setIsHnHistoryModalOpen(true);
                                  }}
                                  className="px-2 py-1 rounded-lg bg-white/90 hover:bg-white text-sky-900 border border-sky-300 text-[10px] font-bold cursor-pointer"
                                >
                                  ดู HN ({specHnCount})
                                </button>
                              )}
                            </div>
                          </div>
                        </td>
                      </tr>

                      {section.rows.map(row => {
                        if (row.isHeader) {
                          return (
                            <tr key={row.id} className="bg-slate-50/90 border-t border-slate-200">
                              <td
                                className={`py-1.5 px-3 border-r border-slate-200 text-left font-bold text-slate-900 ${
                                  row.indentLevel === 1 ? 'pl-6' : ''
                                }`}
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <span>{row.name}</span>
                                  {row.isCustom && (
                                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-700 font-semibold">
                                      เพิ่มเอง
                                    </span>
                                  )}
                                </div>
                              </td>
                              {MONTHS_THAI.map((_, idx) => (
                                <td key={idx} className="p-1 border-r border-slate-200 bg-slate-50/50" />
                              ))}
                              <td className="py-1.5 px-3 border-r border-slate-200 bg-amber-50/50" />
                              <td className="py-1 px-1.5 bg-slate-50/50">
                                <div className="flex items-center justify-center gap-1">
                                  {row.category && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setTopicSpecialty(row.specialty);
                                        setTopicMode('subitem');
                                        setSelectedParentCategory(row.category || '');
                                        setNewItemName('');
                                        setIsAddTopicModalOpen(true);
                                      }}
                                      className="p-1 rounded-md text-emerald-700 hover:bg-emerald-100 transition-colors cursor-pointer"
                                      title={`เพิ่มรายการย่อยใน ${row.name}`}
                                    >
                                      <Plus className="w-3.5 h-3.5" />
                                    </button>
                                  )}
                                  {row.isCustom && (
                                    confirmDeleteId === row.id ? (
                                      <button
                                        type="button"
                                        onClick={() => {
                                          deleteCustomOperationItem(row.id);
                                          setConfirmDeleteId(null);
                                        }}
                                        className="px-1.5 py-0.5 rounded bg-rose-600 text-white text-[10px] font-bold cursor-pointer"
                                      >
                                        ยืนยัน
                                      </button>
                                    ) : (
                                      <button
                                        type="button"
                                        onClick={() => setConfirmDeleteId(row.id)}
                                        className="p-1 rounded-md text-rose-500 hover:bg-rose-50 cursor-pointer"
                                        title="ลบหัวข้อที่เพิ่มเอง"
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                      </button>
                                    )
                                  )}
                                </div>
                              </td>
                            </tr>
                          );
                        }

                        const isTotal = !!row.isTotal;
                        const indentClass =
                          row.indentLevel === 2
                            ? 'pl-10'
                            : row.indentLevel === 1
                            ? 'pl-6'
                            : 'pl-3';

                        return (
                          <tr
                            key={row.id}
                            className={`transition-colors ${
                              isTotal
                                ? 'bg-amber-100/75 font-bold border-t border-b border-amber-300 text-slate-900'
                                : 'hover:bg-slate-50/80'
                            }`}
                          >
                            <td
                              className={`py-1.5 pr-3 border-r border-slate-200 text-left ${indentClass} ${
                                isTotal
                                  ? 'font-extrabold text-center text-red-700'
                                  : row.id === 'op-gs-explor-main' || row.id === 'op-gyn-lap-main'
                                  ? 'font-bold text-slate-900'
                                  : 'font-medium text-slate-800'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span>{row.name}</span>
                                <div className="flex items-center gap-1 shrink-0">
                                  {(row.hnEntriesCount || 0) > 0 && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setHnHistoryFilterSpec(row.specialty);
                                        setHnHistoryFilterOpId(row.id);
                                        setIsHnHistoryModalOpen(true);
                                      }}
                                      className="text-[9px] px-1.5 py-0.5 rounded bg-sky-100 hover:bg-sky-200 text-sky-800 font-bold cursor-pointer"
                                      title="คลิกดูรายชื่อ HN ที่บันทึกในรายการนี้"
                                    >
                                      HN: {row.hnEntriesCount}
                                    </button>
                                  )}
                                  {row.isCustom && (
                                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-700 font-semibold">
                                      เพิ่มเอง
                                    </span>
                                  )}
                                  {row.isSyncedFromProcedureCategory && (
                                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-teal-100 text-teal-800 font-semibold">
                                      จากหัตถการ
                                    </span>
                                  )}
                                </div>
                              </div>
                            </td>

                            {row.monthly.map((val, idx) => {
                              const isEditingThis =
                                editingCell?.opId === row.id && editingCell.monthIdx === idx;
                              const numericDefault =
                                typeof val === 'number'
                                  ? String(val)
                                  : String(parseInt(String(val), 10) || 0);

                              if (isTotal) {
                                return (
                                  <td
                                    key={idx}
                                    className={`p-1 border-r border-slate-200 font-mono ${
                                      val === 0 || val === '0'
                                        ? 'text-slate-300'
                                        : 'font-bold text-red-700'
                                    }`}
                                  >
                                    {val}
                                  </td>
                                );
                              }

                              return (
                                <td
                                  key={idx}
                                  onClick={() => {
                                    if (!isEditingThis) {
                                      setEditingCell({
                                        opId: row.id,
                                        monthIdx: idx,
                                        value: numericDefault
                                      });
                                    }
                                  }}
                                  className={`p-0.5 border-r border-slate-200 font-mono cursor-pointer transition-colors ${
                                    inlineEditMode
                                      ? 'bg-amber-50/40 hover:bg-amber-100/60'
                                      : 'hover:bg-emerald-50/80'
                                  } ${
                                    val === 0 || val === '0'
                                      ? 'text-slate-300'
                                      : 'font-semibold text-slate-800'
                                  }`}
                                  title={`คลิกเพื่อแก้ไขยอดเดือน ${MONTHS_THAI[idx]}`}
                                >
                                  {isEditingThis ? (
                                    <input
                                      type="number"
                                      min={0}
                                      autoFocus
                                      value={editingCell.value}
                                      onChange={e =>
                                        setEditingCell(prev =>
                                          prev ? { ...prev, value: e.target.value } : null
                                        )
                                      }
                                      onBlur={() => commitInlineCellEdit(row, idx, editingCell.value)}
                                      onKeyDown={e => {
                                        if (e.key === 'Enter') {
                                          commitInlineCellEdit(row, idx, editingCell.value);
                                        } else if (e.key === 'Escape') {
                                          setEditingCell(null);
                                        }
                                      }}
                                      className="w-11 px-1 py-0.5 text-center rounded border border-emerald-500 bg-white text-slate-900 font-mono text-[11px] focus:outline-none"
                                    />
                                  ) : (
                                    <span
                                      className={`inline-block w-full py-0.5 rounded ${
                                        inlineEditMode
                                          ? 'border border-dashed border-amber-300/80 text-slate-700'
                                          : ''
                                      }`}
                                    >
                                      {val}
                                    </span>
                                  )}
                                </td>
                              );
                            })}

                            <td
                              className={`py-1.5 px-3 border-r border-slate-200 font-mono font-extrabold ${
                                isTotal
                                  ? 'bg-amber-200/80 text-red-700'
                                  : 'bg-amber-50/80 text-amber-800'
                              }`}
                            >
                              {row.total}
                            </td>

                            <td className="py-1 px-1.5">
                              {!isTotal && (
                                <div className="flex items-center justify-center gap-1">
                                  <button
                                    type="button"
                                    onClick={() => handleOpenHnEntryModal(row)}
                                    className="px-1.5 py-0.5 rounded-md bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-[10px] font-bold inline-flex items-center gap-0.5 transition-colors cursor-pointer"
                                    title={`กรอก HN เพิ่มยอดผ่าตัดใน "${row.name.replace(/^[-*\s]+/, '')}"`}
                                  >
                                    <Plus className="w-3 h-3" />
                                    <span>HN</span>
                                  </button>
                                  {row.isCustom && (
                                    confirmDeleteId === row.id ? (
                                      <button
                                        type="button"
                                        onClick={() => {
                                          deleteCustomOperationItem(row.id);
                                          setConfirmDeleteId(null);
                                        }}
                                        className="px-1.5 py-0.5 rounded bg-rose-600 text-white text-[10px] font-bold cursor-pointer"
                                      >
                                        ลบ
                                      </button>
                                    ) : (
                                      <button
                                        type="button"
                                        onClick={() => setConfirmDeleteId(row.id)}
                                        className="p-1 rounded-md text-rose-500 hover:bg-rose-50 cursor-pointer"
                                        title="ลบรายการที่เพิ่มเอง"
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                      </button>
                                    )
                                  )}
                                </div>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Modal 1: เพิ่มข้อมูล HN & เลือกรายการ/เพิ่มรายการ & เพิ่มยอดผ่าตัด */}
      {isHnEntryModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <form
            onSubmit={handleSubmitHnEntry}
            className="w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-[#cbe4d0] overflow-hidden text-xs"
          >
            <div className="p-4 sm:p-5 bg-gradient-to-r from-[#eef8f1] to-[#e4f4e8] border-b border-[#cbe4d0] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#44ab5d] text-white flex items-center justify-center shadow-sm">
                  <UserPlus className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#13371c]">
                    เพิ่มข้อมูล HN และยอดผ่าตัด (ปี {selectedFiscalYear})
                  </h3>
                  <p className="text-[11px] text-[#3b6645]">
                    เลือกหมวดสาขา • กรอก HN • เลือกรายการที่มีอยู่หรือเพิ่มรายการใหม่
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsHnEntryModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-white/70 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4 max-h-[75vh] overflow-y-auto">
              {/* เลือกหมวดสาขา + กรอก HN */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">หมวดสาขา *</label>
                  <select
                    value={hnSpecialty}
                    onChange={e => {
                      const spec = e.target.value as PdfOperationSpecialty;
                      setHnSpecialty(spec);
                      const firstOp = activeCatalog.find(r => r.specialty === spec && !r.isHeader && !r.isTotal);
                      setHnSelectedOpId(firstOp?.id || '');
                    }}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-slate-50 text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-[#52be6c]"
                  >
                    {PDF_OPERATIONS_SPECIALTIES.map(spec => (
                      <option key={spec} value={spec}>
                        {spec}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">หมายเลข HN ผู้ป่วย *</label>
                  <input
                    type="text"
                    required
                    autoFocus
                    value={hnInput}
                    onChange={e => setHnInput(e.target.value)}
                    placeholder="กรอกเลข HN เช่น 205530"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-900 font-mono font-bold focus:outline-none focus:ring-2 focus:ring-[#52be6c]"
                  />
                </div>
              </div>

              {/* เลือกรูปแบบรายการผ่าตัด: รายการที่มีอยู่ vs เพิ่มรายการใหม่ */}
              <div>
                <label className="block font-bold text-slate-700 mb-1.5">เลือกรายการผ่าตัด</label>
                <div className="grid grid-cols-2 gap-2 mb-3">
                  <button
                    type="button"
                    onClick={() => setHnOperationMode('existing')}
                    className={`px-3 py-2 rounded-xl border font-bold text-center transition-all cursor-pointer ${
                      hnOperationMode === 'existing'
                        ? 'bg-[#e3f4e7] border-[#44ab5d] text-[#174d24]'
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    เลือกรายการที่มีอยู่
                  </button>
                  <button
                    type="button"
                    onClick={() => setHnOperationMode('new')}
                    className={`px-3 py-2 rounded-xl border font-bold text-center transition-all cursor-pointer ${
                      hnOperationMode === 'new'
                        ? 'bg-[#e3f4e7] border-[#44ab5d] text-[#174d24]'
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    + เพิ่มรายการใหม่ในหมวดนี้
                  </button>
                </div>

                {hnOperationMode === 'existing' ? (
                  <select
                    value={hnSelectedOpId}
                    onChange={e => setHnSelectedOpId(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-[#52be6c]"
                  >
                    {selectableOpsForHnModal.map(op => (
                      <option key={op.id} value={op.id}>
                        {op.category ? `[${op.category}] ` : ''}
                        {op.name} (ยอดปัจจุบัน: {op.total})
                      </option>
                    ))}
                  </select>
                ) : (
                  <div className="space-y-2.5 p-3 rounded-2xl bg-[#f7fbf8] border border-[#d6ebd9]">
                    <div>
                      <label className="block font-semibold text-slate-600 mb-1">
                        จัดเข้าหัวข้อกลุ่ม (ไม่บังคับ)
                      </label>
                      <select
                        value={hnNewCategory}
                        onChange={e => setHnNewCategory(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-800"
                      >
                        <option value="">-- เพิ่มเป็นรายการเดี่ยว --</option>
                        {existingCategoriesForHnSpec.map(cat => (
                          <option key={cat} value={cat}>
                            ภายใต้กลุ่ม: {cat}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-600 mb-1">ชื่อรายการผ่าตัดใหม่ *</label>
                      <input
                        type="text"
                        value={hnNewOpName}
                        onChange={e => setHnNewOpName(e.target.value)}
                        placeholder="เช่น ORIF c Plate, Excision cyst, Hysteroscopy"
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#52be6c]"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* เดือน & จำนวนยอดผ่าตัดที่เพิ่ม */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">เดือน</label>
                  <select
                    value={hnMonthIdx}
                    onChange={e => setHnMonthIdx(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-800 font-semibold"
                  >
                    {MONTHS_THAI.map((m, idx) => (
                      <option key={m} value={idx}>
                        เดือน {m}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">เพิ่มยอดผ่าตัด (จำนวน) *</label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={hnSurgeryCount}
                    onChange={e => setHnSurgeryCount(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-900 font-mono font-bold text-sm focus:outline-none focus:ring-2 focus:ring-[#52be6c]"
                  />
                </div>
              </div>
            </div>

            <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-200 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsHnEntryModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 font-semibold hover:bg-slate-100 cursor-pointer"
              >
                ยกเลิก
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#44ab5d] hover:bg-[#3a9951] text-white font-bold flex items-center gap-1.5 shadow-sm cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>บันทึก HN และเพิ่มยอดผ่าตัด</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal 2: เพิ่มหัวข้อ / รายการผ่าตัดใหม่ */}
      {isAddTopicModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <form
            onSubmit={handleSubmitNewTopic}
            className="w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-[#cbe4d0] overflow-hidden text-xs"
          >
            <div className="p-4 sm:p-5 bg-gradient-to-r from-[#eef8f1] to-[#e4f4e8] border-b border-[#cbe4d0] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#44ab5d] text-white flex items-center justify-center shadow-sm">
                  <FolderPlus className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#13371c]">เพิ่มหัวข้อ / รายการผ่าตัดใหม่</h3>
                  <p className="text-[11px] text-[#3b6645]">เพิ่มหัวข้อกลุ่มหรือรายการย่อยในตารางแยก Operation</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsAddTopicModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-white/70 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div>
                <label className="block font-bold text-slate-700 mb-1">หมวดสาขา *</label>
                <select
                  value={topicSpecialty}
                  onChange={e => {
                    const spec = e.target.value as PdfOperationSpecialty;
                    setTopicSpecialty(spec);
                    const firstCat = combinedCatalog.find(r => r.specialty === spec && r.category);
                    setSelectedParentCategory(firstCat?.category || '');
                    if (!firstCat && topicMode === 'subitem') {
                      setTopicMode('standalone');
                    }
                  }}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-slate-50 text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-[#52be6c]"
                >
                  {PDF_OPERATIONS_SPECIALTIES.map(spec => (
                    <option key={spec} value={spec}>
                      {spec}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1.5">รูปแบบการเพิ่มหัวข้อ</label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <button
                    type="button"
                    disabled={existingCategoriesForTopicSpec.length === 0}
                    onClick={() => setTopicMode('subitem')}
                    className={`px-3 py-2 rounded-xl border font-bold text-center transition-all cursor-pointer disabled:opacity-40 ${
                      topicMode === 'subitem'
                        ? 'bg-[#e3f4e7] border-[#44ab5d] text-[#174d24]'
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    เพิ่มในกลุ่มที่มีอยู่
                  </button>
                  <button
                    type="button"
                    onClick={() => setTopicMode('new_group')}
                    className={`px-3 py-2 rounded-xl border font-bold text-center transition-all cursor-pointer ${
                      topicMode === 'new_group'
                        ? 'bg-[#e3f4e7] border-[#44ab5d] text-[#174d24]'
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    สร้างหัวข้อกลุ่มใหม่
                  </button>
                  <button
                    type="button"
                    onClick={() => setTopicMode('standalone')}
                    className={`px-3 py-2 rounded-xl border font-bold text-center transition-all cursor-pointer ${
                      topicMode === 'standalone'
                        ? 'bg-[#e3f4e7] border-[#44ab5d] text-[#174d24]'
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    รายการเดี่ยวใหม่
                  </button>
                </div>
              </div>

              {topicMode === 'subitem' && (
                <div>
                  <label className="block font-bold text-slate-700 mb-1">เลือกหัวข้อกลุ่มหลัก *</label>
                  <select
                    value={selectedParentCategory}
                    onChange={e => setSelectedParentCategory(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-slate-50 text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-[#52be6c]"
                  >
                    {existingCategoriesForTopicSpec.map(c => (
                      <option key={c.category} value={c.category}>
                        {c.category}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {topicMode === 'new_group' && (
                <div>
                  <label className="block font-bold text-slate-700 mb-1">ชื่อหัวข้อกลุ่มหลักใหม่ *</label>
                  <input
                    type="text"
                    value={newGroupName}
                    onChange={e => setNewGroupName(e.target.value)}
                    placeholder="เช่น Arthroscopy, Hysteroscopy"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#52be6c]"
                  />
                </div>
              )}

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  {topicMode === 'new_group'
                    ? 'ชื่อรายการย่อยแรก (ถ้ามี)'
                    : topicMode === 'subitem'
                    ? 'ชื่อรายการย่อยใหม่ *'
                    : 'ชื่อรายการผ่าตัดใหม่ *'}
                </label>
                <input
                  type="text"
                  value={newItemName}
                  onChange={e => setNewItemName(e.target.value)}
                  placeholder={
                    topicMode === 'subitem'
                      ? 'เช่น Partial, Repair, Mini-open'
                      : 'เช่น Excision mass, Phacoemulsification'
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#52be6c]"
                />
              </div>
            </div>

            <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-200 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsAddTopicModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 font-semibold hover:bg-slate-100 cursor-pointer"
              >
                ยกเลิก
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#44ab5d] hover:bg-[#3a9951] text-white font-bold flex items-center gap-1.5 shadow-sm cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>บันทึกหัวข้อ</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal 3: ประวัติการกรอก HN และยอดผ่าตัด (ระบบกระดูกและข้อ, จักษุ, นรีเวชกรรม) */}
      {isHnHistoryModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-sky-200 overflow-hidden flex flex-col max-h-[85vh] text-xs">
            <div className="p-4 sm:p-5 bg-gradient-to-r from-sky-50 to-emerald-50 border-b border-sky-200 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-sky-600 text-white flex items-center justify-center shadow-sm">
                  <ClipboardList className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    ประวัติการบันทึก HN และยอดผ่าตัด (ปี {selectedFiscalYear})
                  </h3>
                  <p className="text-[11px] text-slate-600">
                    รายการที่บันทึก HN และยอดผ่าตัดแยกตามหมวดสาขา
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsHnHistoryModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-white/70 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3.5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                {['all', ...PDF_OPERATIONS_SPECIALTIES].map(spec => (
                  <button
                    key={spec}
                    type="button"
                    onClick={() => {
                      setHnHistoryFilterSpec(spec);
                      setHnHistoryFilterOpId('all');
                    }}
                    className={`px-3 py-1 rounded-lg font-bold transition-colors cursor-pointer ${
                      hnHistoryFilterSpec === spec
                        ? 'bg-sky-600 text-white'
                        : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {spec === 'all' ? 'ทั้งหมด' : spec}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => {
                  setIsHnHistoryModalOpen(false);
                  handleOpenHnEntryModal(
                    undefined,
                    hnHistoryFilterSpec !== 'all' ? (hnHistoryFilterSpec as PdfOperationSpecialty) : undefined
                  );
                }}
                className="px-3 py-1.5 rounded-xl bg-[#44ab5d] text-white font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>เพิ่ม HN ใหม่</span>
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4">
              {filteredHnHistory.length === 0 ? (
                <div className="py-12 text-center text-slate-400 space-y-2">
                  <p className="font-semibold">ยังไม่มีรายการบันทึก HN ในตัวกรองที่เลือก</p>
                  <button
                    type="button"
                    onClick={() => {
                      setIsHnHistoryModalOpen(false);
                      handleOpenHnEntryModal();
                    }}
                    className="px-3.5 py-1.5 rounded-xl bg-[#44ab5d] text-white font-bold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    <span>เริ่มกรอก HN เพิ่มยอดผ่าตัด</span>
                  </button>
                </div>
              ) : (
                <table className="w-full text-left border-collapse border border-slate-200">
                  <thead>
                    <tr className="bg-slate-100 text-slate-700 font-bold text-[11px]">
                      <th className="py-2 px-3 border-b border-slate-200">HN</th>
                      <th className="py-2 px-3 border-b border-slate-200">หมวด</th>
                      <th className="py-2 px-3 border-b border-slate-200">รายการผ่าตัด</th>
                      <th className="py-2 px-2 border-b border-slate-200 text-center">เดือน</th>
                      <th className="py-2 px-2 border-b border-slate-200 text-center">ยอดเพิ่ม</th>
                      <th className="py-2 px-2 border-b border-slate-200 text-center">ลบ</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-[11px]">
                    {filteredHnHistory.map(entry => (
                      <tr key={entry.id} className="hover:bg-slate-50">
                        <td className="py-2 px-3 font-mono font-bold text-sky-800">{entry.hn}</td>
                        <td className="py-2 px-3 text-slate-600">{entry.specialty}</td>
                        <td className="py-2 px-3 font-semibold text-slate-900">{entry.opName}</td>
                        <td className="py-2 px-2 text-center">{MONTHS_THAI[entry.monthIdx] || '-'}</td>
                        <td className="py-2 px-2 text-center font-mono font-bold text-emerald-700">
                          +{entry.count}
                        </td>
                        <td className="py-2 px-2 text-center">
                          <button
                            type="button"
                            onClick={() => deleteDirectOperationEntry(entry.id)}
                            className="p-1 rounded-md text-rose-500 hover:bg-rose-50 cursor-pointer"
                            title="ลบรายการ HN นี้"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            <div className="px-5 py-3 bg-slate-50 border-t border-slate-200 flex justify-end">
              <button
                type="button"
                onClick={() => setIsHnHistoryModalOpen(false)}
                className="px-4 py-1.5 rounded-xl bg-white border border-slate-200 text-slate-700 font-bold hover:bg-slate-100 cursor-pointer"
              >
                ปิด
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
