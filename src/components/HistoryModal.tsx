import React from 'react';
import { SurgeryCase } from '../types/or-types';
import { Clock, X, UserCheck, ShieldCheck } from 'lucide-react';

interface HistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  surgeryCase: SurgeryCase | null;
}

export const HistoryModal: React.FC<HistoryModalProps> = ({ isOpen, onClose, surgeryCase }) => {
  if (!isOpen || !surgeryCase) return null;

  const logs = surgeryCase.historyLog || [];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
      <div className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col max-h-[85vh] animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-sky-100 dark:bg-sky-950/80 text-sky-600 dark:text-sky-400">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-800 dark:text-slate-100 text-base">
                ประวัติการแก้ไขเคสผ่าตัด
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                รหัสเคส: <span className="font-mono font-semibold text-sky-600 dark:text-sky-400">{surgeryCase.id}</span> (HN: {surgeryCase.hn || '-'})
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-4 flex-1">
          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60 text-xs">
            <div>
              <span className="text-slate-400">ผู้ป่วย:</span>{' '}
              <span className="font-semibold text-slate-700 dark:text-slate-200">{surgeryCase.patientName || 'ไม่ระบุชื่อ'}</span>
            </div>
            <div>
              <span className="text-slate-400">แพทย์:</span>{' '}
              <span className="font-semibold text-slate-700 dark:text-slate-200">{surgeryCase.surgeon || '-'}</span>
            </div>
          </div>

          <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200 dark:before:bg-slate-800">
            {logs.length === 0 ? (
              <div className="text-sm text-slate-400 py-4 text-center">
                ยังไม่มีบันทึกประวัติการเปลี่ยนแปลง
              </div>
            ) : (
              logs.map((log, idx) => (
                <div key={idx} className="relative group">
                  <div className="absolute -left-6 top-1 w-3 h-3 rounded-full border-2 border-white dark:border-slate-900 bg-sky-500 ring-2 ring-sky-200 dark:ring-sky-950"></div>
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-sky-700 dark:text-sky-300">
                        {log.action}
                      </span>
                      <span className="text-[11px] font-mono text-slate-400">
                        {log.timestamp}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed bg-slate-50/70 dark:bg-slate-800/40 p-2.5 rounded-lg border border-slate-100 dark:border-slate-800">
                      {log.detail}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 flex justify-between items-center text-xs text-slate-500 dark:text-slate-400">
          <span className="flex items-center gap-1">
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
            ระบบบันทึก Audit Trail อัตโนมัติ
          </span>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-medium transition-colors"
          >
            ปิดหน้าต่าง
          </button>
        </div>
      </div>
    </div>
  );
};
