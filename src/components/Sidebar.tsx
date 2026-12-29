import React, { useState } from 'react';
import { useOR } from '../context/ORContext';
import { ActiveTab } from '../types/or-types';
import { 
  User, 
  Edit, 
  ClipboardList, 
  BarChart3, 
  Network, 
  Layers, 
  FileSpreadsheet, 
  RotateCcw,
  RefreshCw,
  Cloud,
  LogIn,
  LogOut,
  AlertTriangle
} from 'lucide-react';

import { HospitalLogo } from './HospitalLogo';

export const Sidebar: React.FC = () => {
  const { 
    activeTab, 
    setActiveTab, 
    cases, 
    clearAllDataForNewMonth,
    resetToDefaultData,
    cloudUser,
    cloudLoading,
    signInWithGoogle,
    signOutFromCloud,
    syncAllLocalToCloudNow
  } = useOR();

  const [pendingDangerAction, setPendingDangerAction] = useState<'new_month' | 'reset' | null>(null);

  const recordMenuItems: Array<{ id: ActiveTab; label: string; icon: React.ReactNode; badge?: string; color: string }> = [
    { id: 'patient', label: 'ผู้ป่วยรายบุคคล', icon: <User className="w-4 h-4" />, color: 'icon-3d-matcha' },
    { id: 'procedures', label: 'หัตถการ', icon: <Edit className="w-4 h-4" />, badge: 'Standard', color: 'icon-3d-teal' },
    { id: 'followup', label: 'ติดตามและเหตุการณ์', icon: <ClipboardList className="w-4 h-4" />, color: 'icon-3d-emerald' }
  ];

  const reportMenuItems: Array<{ id: ActiveTab; label: string; icon: React.ReactNode; badge?: string; color: string }> = [
    { id: 'stats_monthly', label: 'สถิติรายเดือน', icon: <BarChart3 className="w-4 h-4" />, badge: '2570', color: 'icon-3d-amber' },
    { id: 'specialty', label: 'แยกตามสาขา', icon: <Network className="w-4 h-4" />, color: 'icon-3d-purple' },
    { id: 'wound', label: 'ประเภทแผล', icon: <Layers className="w-4 h-4" />, badge: 'SSI', color: 'icon-3d-rose' },
    { id: 'operations_list', label: 'รายการผ่าตัด', icon: <FileSpreadsheet className="w-4 h-4" />, color: 'icon-3d-matcha' }
  ];

  return (
    <aside className="w-68 bg-[#f4f8f5] dark:bg-[#f4f8f5] text-[#1c3321] dark:text-[#1c3321] flex flex-col shrink-0 border-r border-[#d8ebd9] dark:border-[#d8ebd9] select-none min-h-screen backdrop-blur-xl relative z-20 shadow-xs">
      {/* Brand Header with 3D Hospital Logo and Prominent Title */}
      <div className="p-5 border-b border-[#d8ebd9] dark:border-[#d8ebd9] bg-gradient-to-b from-[#eaf4ec] to-[#f4f8f5]">
        <div className="flex items-center gap-3">
          <HospitalLogo size="md" />
          <div>
            <div className="text-base font-black tracking-tight text-[#13371c] font-display flex items-center gap-1.5">
              <span>OR TPP HUB</span>
              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-[#dcf2e1] text-[#1e612f] border border-[#b8dfc0] font-mono">
                4.0
              </span>
            </div>
            <div className="text-xs font-semibold text-[#325b39] leading-tight mt-0.5">
              โรงพยาบาลทองผาภูมิ
            </div>
            <div className="text-[11px] text-[#388448] font-medium">
              กาญจนบุรี
            </div>
          </div>
        </div>
        
        {/* Hub Status Tag */}
        <div className="mt-3.5 flex items-center justify-between px-3.5 py-2 rounded-xl bg-[#edf7f0] border border-[#cde5d2] text-xs">
          <span className="flex items-center gap-2 text-[#236332] font-semibold">
            <Cloud className="w-3.5 h-3.5 text-[#389b4f]" />
            {cloudUser ? 'บันทึกบนคลาวด์' : 'Smart OR Hub'}
          </span>
          <span className="text-[#1e582b] font-mono text-xs font-bold">
            {cases.length > 0 ? `${cases.length} เคส` : 'พร้อมใช้งาน 2570'}
          </span>
        </div>
      </div>

      {/* Nav Content */}
      <div className="flex-1 py-4 px-3 space-y-6 overflow-y-auto">
        {/* Section 1: บันทึกข้อมูล */}
        <div>
          <div className="px-3 mb-2 text-[11px] font-bold tracking-wider text-[#406a47] uppercase font-display flex items-center justify-between">
            <span>บันทึกข้อมูล</span>
            <span className="text-[9px] text-[#368b48] font-mono">CORE</span>
          </div>
          <div className="space-y-1">
            {recordMenuItems.map(item => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl font-semibold text-sm transition-all duration-200 text-left relative group cursor-pointer ${
                    isActive
                      ? 'bg-gradient-to-r from-[#44ab5d] via-[#52be6c] to-[#44ab5d] text-white shadow-md shadow-[#44ab5d]/25 ring-1 ring-[#86e399]/50'
                      : 'text-[#2a4530] hover:bg-[#e7f2e9] hover:text-[#14321b]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className={`w-8 h-8 rounded-xl flex items-center justify-center text-white ${item.color}`}>
                      {item.icon}
                    </span>
                    <span className="font-display">{item.label}</span>
                  </div>

                  {item.badge && (
                    <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-md ${
                      isActive ? 'bg-white/25 text-white' : 'bg-[#e2f0e4] text-[#245b2f] border border-[#cde3d1]'
                    }`}>
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Section 2: รายงานสรุป */}
        <div>
          <div className="px-3 mb-2 text-xs font-bold tracking-wider text-[#406a47] uppercase font-display flex items-center justify-between">
            <span>รายงานสรุป</span>
            <span className="text-[10px] text-[#368b48] font-mono">REPORTS</span>
          </div>
          <div className="space-y-1.5">
            {reportMenuItems.map(item => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl font-semibold text-sm transition-all duration-200 text-left relative group cursor-pointer ${
                    isActive
                      ? 'bg-gradient-to-r from-[#44ab5d] via-[#52be6c] to-[#44ab5d] text-white shadow-md shadow-[#44ab5d]/25 ring-1 ring-[#86e399]/50'
                      : 'text-[#2a4530] hover:bg-[#e7f2e9] hover:text-[#14321b]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className={`w-8 h-8 rounded-xl flex items-center justify-center text-white ${item.color}`}>
                      {item.icon}
                    </span>
                    <span className="font-display">{item.label}</span>
                  </div>

                  {item.badge && (
                    <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-md ${
                      isActive ? 'bg-white/20 text-white' : 'bg-[#e2f0e4] text-[#245b2f] border border-[#cde3d1]'
                    }`}>
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Footer & Cloud Account */}
      <div className="p-3 border-t border-[#d8ebd9] bg-[#edf6ef] space-y-2">
        {/* Cloud Account Control */}
        {cloudUser ? (
          <div className="p-2.5 rounded-xl bg-white border border-[#cde5d2] space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="text-[11px] font-bold text-[#174d24] truncate">
                  {cloudUser.displayName || 'บัญชี Google'}
                </div>
                <div className="text-[10px] text-[#46734e] truncate">
                  {cloudUser.email}
                </div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => syncAllLocalToCloudNow()}
                  disabled={cloudLoading}
                  className="p-1.5 rounded-lg text-[#2b7a3d] hover:bg-[#eaf6ec] transition-colors cursor-pointer disabled:opacity-50"
                  title="ซิงค์ข้อมูลทุกฟังก์ชั่นขึ้น Firebase Firestore ทันที"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${cloudLoading ? 'animate-spin' : ''}`} />
                </button>
                <button
                  type="button"
                  onClick={signOutFromCloud}
                  className="p-1.5 rounded-lg text-[#406a47] hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                  title="ออกจากระบบคลาวด์"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
            <div className="text-[10px] text-[#2b7a3d] font-medium">
              {cloudLoading ? 'กำลังซิงค์ข้อมูลกับ Firebase Firestore...' : 'ซิงค์ฐานข้อมูล Firebase อัตโนมัติทุกฟังก์ชั่น'}
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={signInWithGoogle}
            className="w-full flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-bold bg-gradient-to-r from-[#328e49] to-[#25753b] hover:from-[#2a7d3f] hover:to-[#1e6331] text-white transition-all shadow-sm cursor-pointer"
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>เข้าสู่ระบบ Google (บันทึกคลาวด์)</span>
          </button>
        )}

        {/* Inline confirmation guard for destructive actions */}
        {pendingDangerAction ? (
          <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 space-y-2">
            <div className="flex items-start gap-1.5 text-[11px] font-bold text-rose-800 leading-snug">
              <AlertTriangle className="w-3.5 h-3.5 text-rose-600 shrink-0 mt-0.5" />
              <span>
                {pendingDangerAction === 'new_month'
                  ? 'ยืนยันล้างข้อมูลเคสทั้งหมดเพื่อเริ่มเดือนใหม่?'
                  : 'ยืนยันรีเซ็ตข้อมูลทั้งหมดกลับเป็นค่าเริ่มต้น?'}
              </span>
            </div>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => {
                  if (pendingDangerAction === 'new_month') {
                    clearAllDataForNewMonth();
                  } else {
                    resetToDefaultData();
                  }
                  setPendingDangerAction(null);
                }}
                className="flex-1 px-2 py-1.5 rounded-lg text-[11px] font-bold bg-rose-600 hover:bg-rose-700 text-white transition-colors cursor-pointer"
              >
                ยืนยันลบ
              </button>
              <button
                type="button"
                onClick={() => setPendingDangerAction(null)}
                className="flex-1 px-2 py-1.5 rounded-lg text-[11px] font-semibold bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 transition-colors cursor-pointer"
              >
                ยกเลิก
              </button>
            </div>
          </div>
        ) : (
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => setPendingDangerAction('new_month')}
              className="flex-1 flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl text-[11px] font-bold bg-[#e0f2e4] hover:bg-[#d2edd7] border border-[#a6deb3] text-[#1a5b28] transition-all shadow-2xs cursor-pointer"
              title="ล้างข้อมูลเคสทั้งหมดเพื่อเริ่มบันทึกข้อมูลเดือนใหม่ (ปีงบ 2570)"
            >
              <RotateCcw className="w-3.5 h-3.5 text-[#2c8a42]" />
              <span>เริ่มเดือนใหม่ (2570)</span>
            </button>
            <button
              type="button"
              onClick={() => setPendingDangerAction('reset')}
              className="flex items-center justify-center px-2.5 py-2 rounded-xl text-[#365b3c] hover:text-[#14321b] bg-[#e1eee3] hover:bg-[#d6e7d9] border border-[#c8e2ce] transition-colors cursor-pointer"
              title="รีเซ็ตระบบเริ่มต้น ปี 2570"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        <div className="text-[10px] text-center text-[#4c7353] pt-0.5 font-mono">
          OR TPP Smart Hub 4.0
        </div>
      </div>
    </aside>
  );
};
