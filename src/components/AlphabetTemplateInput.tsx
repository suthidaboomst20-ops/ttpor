import React, { useState, useRef, useEffect, useMemo } from 'react';
import { templateStorage } from '../data/templateManager';
import { Search, X, Check, Bookmark, Sparkles } from 'lucide-react';

interface AlphabetTemplateInputProps {
  value: string;
  onChange: (value: string) => void;
  category: 'diagnosis' | 'surgeon' | 'nurse' | 'pathology' | 'benefit' | 'specialty';
  presetOptions?: string[];
  placeholder?: string;
  className?: string;
  inputClassName?: string;
  label?: string;
  badgeTitle?: string;
  onLockTemplate?: (lockedValue: string) => void;
}

export const AlphabetTemplateInput: React.FC<AlphabetTemplateInputProps> = ({
  value,
  onChange,
  category,
  presetOptions = [],
  placeholder = 'พิมพ์หรือเลือกข้อมูล...',
  className = '',
  inputClassName = '',
  badgeTitle = 'A-Z',
  onLockTemplate
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [refreshTick, setRefreshTick] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Refresh options automatically when templates sync from Firebase Firestore
  useEffect(() => {
    return templateStorage.subscribe(event => {
      if (event.type === 'cloud_merged' || (event.type === 'generic_save' && event.category === category)) {
        setRefreshTick(t => t + 1);
      }
    });
  }, [category]);

  // Close when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Fetch items from preset + locked storage
  const allItems = useMemo(() => {
    const locked = templateStorage.getGenericTemplates(category);
    const combined = Array.from(new Set([...presetOptions, ...locked])).filter(Boolean);
    return combined.sort((a, b) => a.localeCompare(b, 'th'));
  }, [category, presetOptions, refreshTick]);

  // Filter based on input
  const filteredItems = useMemo(() => {
    const trimmed = value.trim().toLowerCase();
    if (!trimmed) {
      return allItems.slice(0, 40);
    }
    // Starts with gets highest priority, then substring
    const startsWithMatches: string[] = [];
    const containsMatches: string[] = [];

    allItems.forEach(item => {
      const lower = item.toLowerCase();
      if (lower.startsWith(trimmed)) {
        startsWithMatches.push(item);
      } else if (lower.includes(trimmed)) {
        containsMatches.push(item);
      }
    });

    return [...startsWithMatches, ...containsMatches].slice(0, 40);
  }, [allItems, value]);

  const handleSelect = (itemText: string) => {
    onChange(itemText);
    templateStorage.lockGenericTemplate(category, itemText);
    setRefreshTick(t => t + 1);
    setIsOpen(false);
  };

  const handleLockCurrent = () => {
    const trimmedVal = value.trim();
    if (!trimmedVal) return;
    templateStorage.lockGenericTemplate(category, trimmedVal);
    onChange(trimmedVal);
    setRefreshTick(t => t + 1);
    onLockTemplate?.(trimmedVal);
    setIsOpen(false);
  };

  const trimmed = value.trim();
  const firstLetter = trimmed.charAt(0).toUpperCase();

  return (
    <div className={`relative ${className}`} ref={containerRef}>
      <div className="relative flex items-center">
        <input
          ref={inputRef}
          type="text"
          value={value}
          onChange={e => {
            onChange(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          placeholder={placeholder}
          className={`w-full px-3 py-2 pr-14 rounded-xl border border-[#cfe6d3] bg-[#fdfdfd] text-slate-800 text-xs focus:outline-none focus:ring-2 focus:ring-[#52be6c] transition-all shadow-2xs ${inputClassName}`}
        />

        <div className="absolute right-1.5 top-1/2 -translate-y-1/2 flex items-center gap-1">
          {value && (
            <button
              type="button"
              onClick={() => {
                onChange('');
                inputRef.current?.focus();
              }}
              className="p-1 text-slate-400 hover:text-slate-600 rounded cursor-pointer"
            >
              <X className="w-3 h-3" />
            </button>
          )}
          <button
            type="button"
            onClick={() => setIsOpen(prev => !prev)}
            className="text-[9.5px] font-bold px-1.5 py-0.5 rounded bg-[#ebf7ee] text-[#1c602d] hover:bg-[#d9f0de] border border-[#c5e6cc] cursor-pointer"
            title="เปิดตัวเลือก Template A-Z"
          >
            {badgeTitle}
          </button>
        </div>
      </div>

      {/* Floating Suggestions Dropdown */}
      {isOpen && (
        <div className="absolute left-0 right-0 z-50 mt-1 bg-white rounded-xl shadow-xl border border-[#bfe3c6] overflow-hidden text-xs animate-in fade-in zoom-in-95 duration-100 max-h-64 flex flex-col">
          {/* Header */}
          <div className="p-2 bg-[#f2f8f4] border-b border-[#cfe6d3] flex items-center justify-between text-[11px] font-semibold text-[#164322]">
            <div className="flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-[#2c8a42]" />
              <span>
                {firstLetter && /^[A-Z]$/i.test(firstLetter) ? `เทมเพลตหมวด [${firstLetter}]` : 'เทมเพลต / ประวัติที่บันทึกไว้'}
              </span>
              <span className="text-[10px] text-slate-400 font-mono">({filteredItems.length})</span>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <X className="w-3 h-3" />
            </button>
          </div>

          {/* If user typed a new custom text, allow locking */}
          {trimmed && !allItems.some(x => x.toLowerCase() === trimmed.toLowerCase()) && (
            <div className="p-2 bg-[#f0f9f2] border-b border-[#cfe6d3] flex items-center justify-between gap-2">
              <span className="text-[11px] text-[#1c602d] truncate">
                📌 ล็อกข้อความ <strong>"{trimmed}"</strong> ลงระบบ
              </span>
              <button
                type="button"
                onClick={handleLockCurrent}
                className="px-2 py-0.5 rounded bg-[#2c8a42] text-white text-[10px] font-bold hover:bg-[#237035] cursor-pointer"
              >
                ล็อก Template
              </button>
            </div>
          )}

          {/* List items */}
          <div className="overflow-y-auto divide-y divide-[#f0f5f1] flex-1">
            {filteredItems.length === 0 ? (
              <div className="p-4 text-center text-slate-400 text-xs">
                ไม่พบรายการตรงกับ "{value}"
              </div>
            ) : (
              filteredItems.map((item, idx) => {
                const isSelected = value.trim() === item.trim();
                const itemChar = item.trim().charAt(0).toUpperCase();
                return (
                  <div
                    key={idx}
                    onClick={() => handleSelect(item)}
                    className={`p-2 hover:bg-[#f0f8f2] transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                      isSelected ? 'bg-[#e9f6ec] font-semibold' : ''
                    }`}
                  >
                    <div className="flex items-center gap-2 truncate">
                      {/^[A-Z]$/i.test(itemChar) && (
                        <span className="w-4 h-4 rounded bg-[#e1f3e5] text-[#1c602d] text-[9.5px] font-mono font-black flex items-center justify-center shrink-0">
                          {itemChar}
                        </span>
                      )}
                      <span className="text-slate-800 text-xs truncate">{item}</span>
                    </div>
                    {isSelected && <Check className="w-3.5 h-3.5 text-[#2c8a42] shrink-0" />}
                  </div>
                );
              })
            )}
          </div>

          {/* Footer */}
          <div className="p-1.5 bg-[#fbfdfb] border-t border-[#e2efe5] text-[10px] text-slate-400 text-center">
            สามารถพิมพ์และแก้ไขได้อิสระ ระบบจะจดจำข้อมูลเพื่อใช้ในเคสถัดไป
          </div>
        </div>
      )}
    </div>
  );
};
