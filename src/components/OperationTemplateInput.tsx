import React, { useState, useRef, useEffect, useMemo } from 'react';
import { 
  OperationTemplateItem, 
  templateStorage 
} from '../data/templateManager';
import { 
  Search, 
  Bookmark, 
  Check, 
  Plus, 
  Trash2, 
  X, 
  Sparkles, 
  SlidersHorizontal,
  Layers,
  ChevronDown,
  Link2
} from 'lucide-react';
import { useOR } from '../context/ORContext';

interface ExtendedOperationTemplate extends OperationTemplateItem {
  isProcedureLinked?: boolean;
  subItemLabel?: string;
}

interface OperationTemplateInputProps {
  value: string;
  code?: string;
  preferredSpecialty?: string;
  onChangeName: (name: string) => void;
  onChangeCode?: (code: string) => void;
  onSelectTemplate?: (template: OperationTemplateItem) => void;
  placeholder?: string;
  className?: string;
  autoFocus?: boolean;
}

export const OperationTemplateInput: React.FC<OperationTemplateInputProps> = ({
  value,
  code = '',
  preferredSpecialty,
  onChangeName,
  onChangeCode,
  onSelectTemplate,
  placeholder = 'พิมพ์ชื่อการผ่าตัด (ค้นหาและเชื่อมโยงกับหมวดหัตถการอัตโนมัติ)...',
  className = ''
}) => {
  const { categories } = useOR();
  const [isOpen, setIsOpen] = useState(false);
  const [templates, setTemplates] = useState<OperationTemplateItem[]>(() => {
    return templateStorage.getOperationTemplates();
  });
  const [isManageModalOpen, setIsManageModalOpen] = useState(false);

  // New template modal input state
  const [newTmplName, setNewTmplName] = useState('');
  const [newTmplSpecialty, setNewTmplSpecialty] = useState('ศัลยกรรมทั่วไป');
  const [newTmplSize, setNewTmplSize] = useState<'Major' | 'Minor'>('Major');
  const [newTmplWound, setNewTmplWound] = useState<'I Clean' | 'II Clean contaminated' | 'III Contaminated' | 'IV Dirty'>('II Clean contaminated');

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Reload templates on open, manage, or real-time Firestore template sync
  const reloadTemplates = () => {
    setTemplates(templateStorage.getOperationTemplates());
  };

  useEffect(() => {
    return templateStorage.subscribe(event => {
      if (
        event.type === 'cloud_merged' ||
        event.type === 'operation_save' ||
        event.type === 'operation_delete'
      ) {
        setTemplates(templateStorage.getOperationTemplates());
      }
    });
  }, []);

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const trimmed = value.trim();

  // Combine all items from หมวดหัตถการ (categories) + saved templates so exact procedure names are always selectable
  const combinedTemplates = useMemo<ExtendedOperationTemplate[]>(() => {
    const seen = new Set<string>();
    const linkedFromCategories: ExtendedOperationTemplate[] = [];

    const pushProcItem = (catName: string, specialty: string, subId: string, subName: string, subCode?: string, subGroupName?: string) => {
      const fullName =
        catName.trim().toLowerCase() === subName.trim().toLowerCase()
          ? subName.trim()
          : `${catName.trim()} : ${subName.trim()}`;
      const key = fullName.toLowerCase();
      if (seen.has(key)) return;
      seen.add(key);

      const firstChar = fullName.charAt(0).toUpperCase();
      const letter = /^[A-Z]$/i.test(firstChar) ? firstChar : 'A';
      linkedFromCategories.push({
        id: `cat-link-${subId}`,
        name: fullName,
        nameEn: subGroupName ? `${catName} ${subGroupName} ${subName}` : `${catName} ${subName}`,
        nameTh: subName,
        code: subCode || '',
        letter,
        specialty: specialty || 'ศัลยกรรมทั่วไป',
        size: 'Major',
        woundClass: 'II Clean contaminated',
        isProcedureLinked: true,
        subItemLabel: subName
      });
    };

    categories.forEach(cat => {
      cat.items.forEach(item => {
        pushProcItem(cat.name, cat.specialty, item.id, item.name, item.code);
      });
      cat.subGroups?.forEach(grp => {
        grp.items.forEach(item => {
          pushProcItem(cat.name, cat.specialty, item.id, item.name, item.code, grp.name);
        });
      });
    });

    const extraTemplates: ExtendedOperationTemplate[] = [];
    templates.forEach(t => {
      const key = t.name.trim().toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        extraTemplates.push(t);
      }
    });

    return [...linkedFromCategories, ...extraTemplates];
  }, [categories, templates]);

  // Process and filter templates (prioritizing linked procedure items & current specialty)
  const filteredTemplates = useMemo(() => {
    let list = [...combinedTemplates];

    if (trimmed.length > 0) {
      const q = trimmed.toLowerCase();
      list = list.filter(item => {
        const nameMatch = item.name.toLowerCase().includes(q);
        const enMatch = item.nameEn?.toLowerCase().includes(q);
        const thMatch = item.nameTh?.toLowerCase().includes(q);
        const specialtyMatch = item.specialty?.toLowerCase().includes(q);
        const subMatch = item.subItemLabel?.toLowerCase().includes(q);
        return nameMatch || enMatch || thMatch || specialtyMatch || subMatch;
      });

      list.sort((a, b) => {
        const aExactSub = a.subItemLabel?.toLowerCase() === q || a.name.toLowerCase() === q;
        const bExactSub = b.subItemLabel?.toLowerCase() === q || b.name.toLowerCase() === q;
        if (aExactSub && !bExactSub) return -1;
        if (!aExactSub && bExactSub) return 1;

        const aSpec = preferredSpecialty && a.specialty === preferredSpecialty ? 1 : 0;
        const bSpec = preferredSpecialty && b.specialty === preferredSpecialty ? 1 : 0;
        if (aSpec !== bSpec) return bSpec - aSpec;

        if (a.isProcedureLinked && !b.isProcedureLinked) return -1;
        if (!a.isProcedureLinked && b.isProcedureLinked) return 1;

        const aStarts = a.name.toLowerCase().startsWith(q) || Boolean(a.subItemLabel?.toLowerCase().startsWith(q));
        const bStarts = b.name.toLowerCase().startsWith(q) || Boolean(b.subItemLabel?.toLowerCase().startsWith(q));
        if (aStarts && !bStarts) return -1;
        if (!aStarts && bStarts) return 1;

        return a.name.localeCompare(b.name, 'en');
      });
    } else {
      list.sort((a, b) => {
        const aSpec = preferredSpecialty && a.specialty === preferredSpecialty ? 1 : 0;
        const bSpec = preferredSpecialty && b.specialty === preferredSpecialty ? 1 : 0;
        if (aSpec !== bSpec) return bSpec - aSpec;

        if (a.isProcedureLinked && !b.isProcedureLinked) return -1;
        if (!a.isProcedureLinked && b.isProcedureLinked) return 1;

        return a.name.localeCompare(b.name, 'en');
      });
    }

    return list;
  }, [combinedTemplates, trimmed, preferredSpecialty]);

  // Handle select template
  const handleSelect = (tmpl: OperationTemplateItem) => {
    onChangeName(tmpl.name);
    if (onChangeCode && tmpl.code) {
      onChangeCode(tmpl.code);
    }
    if (onSelectTemplate) {
      onSelectTemplate(tmpl);
    }
    setIsOpen(false);
  };

  // Lock current typed text as template
  const handleLockCurrentAsTemplate = () => {
    if (!trimmed) return;
    const firstChar = trimmed.charAt(0).toUpperCase();
    const letter = /^[A-Z]$/i.test(firstChar) ? firstChar : 'A';
    const saved = templateStorage.saveOperationTemplate({
      name: trimmed,
      code: code || '47.09',
      letter,
      specialty: 'ศัลยกรรมทั่วไป',
      size: 'Major',
      woundClass: 'II Clean contaminated'
    });
    reloadTemplates();
    handleSelect(saved);
  };

  // Add new template from manage modal
  const handleAddNewTemplate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTmplName.trim()) return;

    templateStorage.saveOperationTemplate({
      name: newTmplName.trim(),
      code: '47.09',
      specialty: newTmplSpecialty,
      size: newTmplSize,
      woundClass: newTmplWound
    });
    reloadTemplates();
    setNewTmplName('');
  };

  // Delete a template
  const handleDeleteTemplate = (id: string) => {
    templateStorage.deleteOperationTemplate(id);
    reloadTemplates();
  };

  return (
    <div className={`relative ${className}`} ref={containerRef}>
      {/* Input container - without ICD9 number column and without A-Z badge */}
      <div className="flex items-center gap-1.5 w-full">
        <div className="relative flex-1">
          <input
            ref={inputRef}
            type="text"
            value={value}
            onFocus={() => {
              setIsOpen(true);
            }}
            onChange={e => {
              const val = e.target.value;
              onChangeName(val);
              setIsOpen(true);
            }}
            placeholder={placeholder}
            className="w-full pl-8 pr-16 py-1.5 rounded-lg border border-[#cfe6d3] bg-white text-slate-800 text-xs focus:outline-none focus:ring-2 focus:ring-[#52be6c] focus:border-transparent transition-all shadow-2xs font-medium placeholder:text-slate-400"
          />
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />

          {/* Action buttons inside input: clear & template dropdown toggle */}
          <div className="absolute right-1.5 top-1/2 -translate-y-1/2 flex items-center gap-1">
            {value ? (
              <button
                type="button"
                onClick={() => {
                  onChangeName('');
                  inputRef.current?.focus();
                }}
                className="p-1 text-slate-400 hover:text-slate-600 rounded cursor-pointer"
                title="ล้างข้อความ"
              >
                <X className="w-3 h-3" />
              </button>
            ) : null}
            <button
              type="button"
              onClick={() => setIsOpen(prev => !prev)}
              className="p-1 rounded bg-[#ebf7ee] text-[#1c602d] hover:bg-[#d9f0de] border border-[#c5e6cc] cursor-pointer flex items-center gap-0.5"
              title="เปิด/ปิดรายการเทมเพลตหัตถการ"
            >
              <Layers className="w-3 h-3" />
              <ChevronDown className="w-2.5 h-2.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Floating Autocomplete Popup Dropdown */}
      {isOpen && (
        <div className="absolute left-0 right-0 z-50 mt-1 bg-white rounded-xl shadow-xl border border-[#bfe3c6] overflow-hidden text-xs animate-in fade-in zoom-in-95 duration-100 max-h-96 flex flex-col">
          {/* Header Banner - Clean, without visible A-Z text */}
          <div className="p-2.5 bg-gradient-to-r from-[#eef8f1] to-[#e4f3e8] border-b border-[#cfe6d3] flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-[#14391e] font-bold text-xs">
              <Sparkles className="w-3.5 h-3.5 text-[#2c8a42]" />
              <span>เทมเพลตรายการหัตถการผ่าตัด</span>
              <span className="text-[10px] font-normal text-slate-500 font-mono">
                ({filteredTemplates.length} รายการ)
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsManageModalOpen(true)}
                className="text-[10.5px] text-[#1c602d] hover:text-[#123e1d] font-semibold flex items-center gap-1 hover:underline cursor-pointer"
                title="จัดการรายการแม่แบบ"
              >
                <SlidersHorizontal className="w-3 h-3" />
                <span>จัดการเทมเพลต</span>
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer p-0.5"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* If user typed a custom text that doesn't match an existing template perfectly, show Lock Option */}
          {trimmed.length > 1 && !templates.some(t => t.name.toLowerCase() === trimmed.toLowerCase()) && (
            <div className="p-2 bg-[#f0f9f2] border-b border-[#cfe6d3] flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-[11px] text-[#164322]">
                <Bookmark className="w-3.5 h-3.5 text-[#2c8a42] shrink-0" />
                <span className="truncate">
                  ข้อความใหม่: <strong>"{trimmed}"</strong>
                </span>
              </div>
              <button
                type="button"
                onClick={handleLockCurrentAsTemplate}
                className="px-2.5 py-1 rounded-lg bg-[#2c8a42] hover:bg-[#237035] text-white text-[10.5px] font-bold flex items-center gap-1 transition-colors shrink-0 shadow-2xs cursor-pointer"
              >
                <Plus className="w-3 h-3" />
                <span>บันทึกเป็นเทมเพลต</span>
              </button>
            </div>
          )}

          {/* Template List */}
          <div className="overflow-y-auto divide-y divide-[#eef4f0] flex-1">
            {filteredTemplates.length === 0 ? (
              <div className="p-6 text-center text-slate-400 space-y-2">
                <Search className="w-6 h-6 mx-auto opacity-30 text-slate-400" />
                <p className="text-xs">
                  ไม่พบเทมเพลตที่ตรงกับ "{value}"
                </p>
                {trimmed && (
                  <button
                    type="button"
                    onClick={handleLockCurrentAsTemplate}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#2c8a42] text-white text-xs font-semibold hover:bg-[#237035] transition-colors cursor-pointer"
                  >
                    <Bookmark className="w-3.5 h-3.5" />
                    <span>บันทึก "{trimmed}" เป็นเทมเพลตใหม่</span>
                  </button>
                )}
              </div>
            ) : (
              filteredTemplates.map(tmpl => {
                const isSelected = value.toLowerCase().trim() === tmpl.name.toLowerCase().trim();
                return (
                  <div
                    key={tmpl.id}
                    onClick={() => handleSelect(tmpl)}
                    className={`p-2.5 hover:bg-[#f0f8f2] transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                      isSelected ? 'bg-[#e9f6ec]' : ''
                    }`}
                  >
                    <div className="space-y-0.5 min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-semibold text-slate-800 text-xs truncate">
                          {tmpl.name}
                        </span>
                        {tmpl.isProcedureLinked && (
                          <span className="inline-flex items-center gap-0.5 text-[9px] px-1.5 py-0.2 rounded bg-emerald-100 text-emerald-800 font-bold border border-emerald-200 shrink-0">
                            <Link2 className="w-2.5 h-2.5" />
                            เชื่อมหัตถการ
                          </span>
                        )}
                        {tmpl.isCustom && (
                          <span className="text-[9px] px-1.5 py-0.2 rounded bg-amber-100 text-amber-800 font-bold border border-amber-200">
                            กำหนดเอง
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2 text-[10px] text-slate-500">
                        <span className="text-[#2c8a42] font-medium">
                          {tmpl.specialty}
                        </span>
                        <span className="text-slate-400">•</span>
                        <span className={tmpl.size === 'Major' ? 'text-rose-600 font-medium' : 'text-slate-600'}>
                          {tmpl.size === 'Major' ? 'ผ่าตัดใหญ่' : 'ผ่าตัดเล็ก'}
                        </span>
                        <span className="text-slate-400">•</span>
                        <span className="text-slate-600">
                          {tmpl.woundClass?.split(' ')[0]}
                        </span>
                      </div>
                    </div>

                    <div className="shrink-0 flex items-center gap-1.5">
                      {isSelected ? (
                        <span className="w-5 h-5 rounded-full bg-[#2c8a42] text-white flex items-center justify-center">
                          <Check className="w-3 h-3" />
                        </span>
                      ) : (
                        <span className="text-[10px] text-slate-400 hover:text-[#2c8a42]">
                          เลือก
                        </span>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Footer Helper Note */}
          <div className="p-2 bg-[#f4f9f5] border-t border-[#e2efe5] flex items-center justify-between text-[10.5px] text-slate-500">
            <span>💡 พิมพ์ตัวอักษรเพื่อค้นหาและประมวลผลแนะนำเทมเพลตอัตโนมัติ</span>
            <span className="text-[#1c602d] font-medium">เลือกแล้วปรับแก้ไขข้อมูลได้อิสระ</span>
          </div>
        </div>
      )}

      {/* Modal: Manage & Add Templates Library */}
      {isManageModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-[#cfe6d3] w-full max-w-2xl max-h-[85vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95">
            {/* Modal Header */}
            <div className="p-4 bg-gradient-to-r from-[#eef8f1] to-[#e4f3e8] border-b border-[#cfe6d3] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Bookmark className="w-5 h-5 text-[#2c8a42]" />
                <div>
                  <h3 className="font-bold text-slate-800 text-sm">
                    คลังเทมเพลตหัตถการผ่าตัด
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    บันทึกรายการที่ใช้บ่อย เพื่อให้พิมพ์เรียกดูและแนะนำอัตโนมัติในทุกเคส
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsManageModalOpen(false)}
                className="w-7 h-7 rounded-lg hover:bg-white text-slate-400 hover:text-slate-600 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Quick Add Form - without ICD9 */}
            <form onSubmit={handleAddNewTemplate} className="p-4 border-b border-[#e5f0e7] bg-[#fbfdfb] space-y-3">
              <span className="text-xs font-bold text-[#14391e] flex items-center gap-1.5">
                <Plus className="w-3.5 h-3.5 text-[#2c8a42]" />
                <span>เพิ่มเทมเพลตผ่าตัดใหม่</span>
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 text-xs">
                <input
                  type="text"
                  placeholder="ชื่อการผ่าตัด (เช่น Appendectomy : Lap)"
                  value={newTmplName}
                  onChange={e => setNewTmplName(e.target.value)}
                  className="sm:col-span-7 px-3 py-1.5 rounded-lg border border-[#cfe6d3] bg-white text-slate-800"
                  required
                />
                <select
                  value={newTmplSpecialty}
                  onChange={e => setNewTmplSpecialty(e.target.value)}
                  className="sm:col-span-3 px-2 py-1.5 rounded-lg border border-[#cfe6d3] bg-white text-slate-800"
                >
                  <option value="ศัลยกรรมทั่วไป">ศัลยกรรมทั่วไป</option>
                  <option value="ระบบกระดูกและข้อ">ระบบกระดูกและข้อ</option>
                  <option value="สูติกรรม">สูติกรรม</option>
                  <option value="นรีเวชกรรม">นรีเวชกรรม</option>
                  <option value="จักษุ">จักษุ</option>
                  <option value="ทันตกรรม">ทันตกรรม</option>
                  <option value="อื่น ๆ">อื่น ๆ</option>
                </select>
                <button
                  type="submit"
                  className="sm:col-span-2 px-3 py-1.5 rounded-lg bg-[#2c8a42] hover:bg-[#237035] text-white font-bold flex items-center justify-center gap-1 cursor-pointer transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>บันทึก</span>
                </button>
              </div>
            </form>

            {/* Template Items Table in Modal - without ICD9 column */}
            <div className="overflow-y-auto flex-1 divide-y divide-[#eef4f0]">
              <div className="p-2 bg-[#f4fbf5] text-[11px] font-semibold text-[#1c4826] grid grid-cols-12 px-4">
                <span className="col-span-7">ชื่อหัตถการผ่าตัด</span>
                <span className="col-span-4">สาขา</span>
                <span className="col-span-1 text-center">จัดการ</span>
              </div>
              {templates.map(item => (
                <div key={item.id} className="grid grid-cols-12 items-center px-4 py-2 text-xs hover:bg-[#f9fdfa]">
                  <div className="col-span-7 pr-2">
                    <span className="font-medium text-slate-800 block truncate">{item.name}</span>
                    {item.nameEn && item.nameEn !== item.name && (
                      <span className="text-[10px] text-slate-400 block truncate">{item.nameEn}</span>
                    )}
                  </div>
                  <span className="col-span-4 text-[11px] text-[#2c8a42] truncate">
                    {item.specialty}
                  </span>
                  <div className="col-span-1 text-center">
                    {item.isCustom ? (
                      <button
                        type="button"
                        onClick={() => handleDeleteTemplate(item.id)}
                        className="text-rose-500 hover:text-rose-700 p-1 rounded cursor-pointer"
                        title="ลบเทมเพลตนี้"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    ) : (
                      <span className="text-[10px] text-slate-300">มาตรฐาน</span>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Modal Footer */}
            <div className="p-3 bg-[#f7faf7] border-t border-[#cfe6d3] flex items-center justify-between">
              <span className="text-xs text-slate-500">
                รวมทั้งหมด {templates.length} เทมเพลต (ประมวลผลแนะนำตามตัวอักษร)
              </span>
              <button
                type="button"
                onClick={() => setIsManageModalOpen(false)}
                className="px-4 py-1.5 rounded-lg bg-[#2c8a42] hover:bg-[#237035] text-white text-xs font-semibold cursor-pointer"
              >
                เรียบร้อย
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
