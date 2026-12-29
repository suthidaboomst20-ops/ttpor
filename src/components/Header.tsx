import React, { useState, useEffect } from 'react';
import { useOR } from '../context/ORContext';
import { 
  Clock, 
  Database,
  Cloud,
  LogIn,
  LogOut
} from 'lucide-react';

import { HospitalLogo } from './HospitalLogo';

interface HeaderProps {
  onOpenMobileMenu?: () => void;
}

export const Header: React.FC<HeaderProps> = () => {
  const { activeTab, cases, cloudUser, cloudLoading, signInWithGoogle, signOutFromCloud } = useOR();
  const [timeStr, setTimeStr] = useState<string>('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const timeFormatter = new Intl.DateTimeFormat('th-TH', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
      });
      setTimeStr(timeFormatter.format(now));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const getTabLabel = () => {
    switch (activeTab) {
      case 'patient':
        return { title: 'บันทึกข้อมูลผู้ป่วยรายบุคคล', subtitle: 'Individual Patient & Surgery Case Record', tag: 'Core Entry' };
      case 'procedures':
        return { title: 'จัดการและเชื่อมโยงหัตถการ', subtitle: 'Operating Procedures Catalog & Linkage', tag: 'Standard Catalog' };
      case 'followup':
        return { title: 'ระบบติดตามและบันทึกเหตุการณ์', subtitle: 'OR Surveillance & Clinical Incidents Hub', tag: 'Quality & Safety' };
      case 'stats_monthly':
        return { title: 'สถิติรายเดือนและรายงานสรุปผู้บริหาร', subtitle: 'Monthly OR Statistics & Executive Dashboard', tag: 'Official FY 2570' };
      case 'specialty':
        return { title: 'รายงานสถิติแยกตามสาขา', subtitle: 'Specialty & Surgical Branch Distribution', tag: 'Analytics' };
      case 'wound':
        return { title: 'รายงานการจำแนกประเภทแผล', subtitle: 'Wound Classification & SSI Surveillance', tag: 'Infection Control' };
      case 'operations_list':
        return { title: 'รายงานรายการผ่าตัด', subtitle: 'Complete Surgical Procedures Registry', tag: 'Catalog Report' };
      default:
        return { title: 'OR TPP Smart Hub', subtitle: 'Thong Pha Phum Hospital Operating Room', tag: 'Smart Hub' };
    }
  };

  const currentTabInfo = getTabLabel();

  return (
    <header className="sticky top-0 z-30 bg-white/95 dark:bg-white/95 border-b border-[#d8ebd9] dark:border-[#d8ebd9] backdrop-blur-xl transition-colors duration-200 shadow-xs">
      {/* Top Main Navigation Bar */}
      <div className="px-4 lg:px-7 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        {/* Left: 3D Hospital Emblem & Large Prominent Title */}
        <div className="flex items-center gap-3.5">
          <div className="shrink-0">
            <HospitalLogo size="md" />
          </div>

          <div className="flex flex-col">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#e8f6eb] text-[#1e612f] border border-[#b8dfc0] font-mono tracking-wide">
                OR TPP SMART HUB 4.0
              </span>
              <span className="text-xs text-[#355f3c] font-medium hidden sm:inline">
                โรงพยาบาลทองผาภูมิ กาญจนบุรี
              </span>
              <span className="text-[11px] text-[#2c753b] font-mono hidden md:inline">
                • {currentTabInfo.tag}
              </span>
            </div>
            
            <div className="flex items-baseline gap-2 mt-1">
              <h1 className="text-xl sm:text-2xl lg:text-3xl font-black tracking-tight text-[#13371c] font-display">
                {currentTabInfo.title}
              </h1>
            </div>
            
            <p className="text-xs sm:text-sm text-[#446b4b] mt-0.5 font-medium leading-relaxed">
              {currentTabInfo.subtitle} • กลุ่มงานการพยาบาลห้องผ่าตัด
            </p>
          </div>
        </div>

        {/* Right: Clock, Case Count, and Cloud Account */}
        <div className="flex items-center flex-wrap gap-2.5 self-end sm:self-center">
          <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#f2f8f4] border border-[#d2e8d7] text-xs text-[#24582f]">
            <Clock className="w-3.5 h-3.5 text-[#44ab5d]" />
            <span className="font-mono text-[11px] font-semibold text-[#1e5829]">
              {timeStr || '13:30'}
            </span>
            <span className="text-[#a4caa8]">|</span>
            <span className="text-[11px] font-bold text-[#1e5829]">
              ปีงบ 2570
            </span>
          </div>

          <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#edf7f0] to-[#e4f3e8] border border-[#cbe3cf] text-xs text-[#20632f]">
            <Database className="w-3.5 h-3.5 text-[#44ab5d]" />
            <span className="text-[11px] font-medium text-[#3f6745]">เคสปี 2570:</span>
            <span className="font-mono font-bold text-[#1a5526]">
              {cases?.length ? `${cases.length} เคส` : '0 เคส (พร้อมใช้งาน)'}
            </span>
          </div>

          {cloudUser ? (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#e8f6eb] border border-[#b8dfc0] text-xs text-[#195426]">
              <Cloud className="w-3.5 h-3.5 text-[#2c8a42]" />
              <span className="text-xs font-bold max-w-[160px] truncate">
                {cloudLoading ? 'กำลังซิงค์คลาวด์...' : cloudUser.displayName || cloudUser.email}
              </span>
              <button
                type="button"
                onClick={signOutFromCloud}
                className="p-1 rounded-lg hover:bg-white/70 text-[#2b6b38] hover:text-rose-600 transition-colors cursor-pointer"
                title="ออกจากระบบคลาวด์"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={signInWithGoogle}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-[#328e49] to-[#25753b] hover:from-[#2a7d3f] hover:to-[#1e6331] text-white text-xs font-bold shadow-sm transition-all cursor-pointer"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>เข้าสู่ระบบบันทึกบนคลาวด์</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
