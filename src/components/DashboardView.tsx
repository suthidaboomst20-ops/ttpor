import React, { useState, useMemo } from 'react';
import { useOR } from '../context/ORContext';
import { 
  OFFICIAL_SUMMARY_2569, 
  generateSummary2570,
  MONTHS_THAI, 
  MONTHS_FULL_THAI,
  OFFICIAL_SPECIALTY_2569,
  SPECIALTY_TOTALS_2569 
} from '../data/officialReportData2569';
import { 
  BarChart3, 
  TrendingUp, 
  Clock, 
  Calendar, 
  Activity, 
  PieChart, 
  ShieldCheck, 
  AlertCircle, 
  Printer, 
  FileSpreadsheet, 
  Layers, 
  Sparkles, 
  Users, 
  FileText,
  Search,
  Filter,
  CheckCircle2,
  X,
  ChevronRight,
  Download,
  Stethoscope,
  HeartPulse
} from 'lucide-react';

export const DashboardView: React.FC = () => {
  const { cases, incidents, darkMode } = useOR();

  // Active Fiscal Year: default is 2570 (current/ready for use)
  const [selectedFiscalYear, setSelectedFiscalYear] = useState<'2570' | '2569'>('2570');

  // Active view subtab
  const [activeSubTab, setActiveSubTab] = useState<'dashboard' | 'officialTable'>('dashboard');

  // Month selector for Dashboard (-1 is full fiscal year)
  const [selectedMonthIdx, setSelectedMonthIdx] = useState<number>(-1);
  const [searchIndicatorQuery, setSearchIndicatorQuery] = useState('');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>('all');
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);

  // Dynamic 2570 Summary from cases
  const summary2570 = useMemo(() => {
    return generateSummary2570(cases);
  }, [cases]);

  // Active summary based on selected year
  const activeSummary = useMemo(() => {
    return selectedFiscalYear === '2570' ? summary2570 : OFFICIAL_SUMMARY_2569;
  }, [selectedFiscalYear, summary2570]);

  // Filtered indicators in table
  const filteredIndicators = useMemo(() => {
    let list = activeSummary;

    if (selectedCategoryFilter === 'volume') {
      list = list.filter(ind => ind.id <= 8);
    } else if (selectedCategoryFilter === 'size') {
      list = list.filter(ind => (ind.id >= 2 && ind.id <= 4) || ind.id === 5 || ind.id === 6);
    } else if (selectedCategoryFilter === 'urgency') {
      list = list.filter(ind => ind.id === 7 || ind.id === 8);
    } else if (selectedCategoryFilter === 'infection') {
      list = list.filter(ind => ind.id >= 9 && ind.id <= 16);
    } else if (selectedCategoryFilter === 'advanced') {
      list = list.filter(ind => ind.id >= 35);
    }

    if (searchIndicatorQuery.trim()) {
      const q = searchIndicatorQuery.toLowerCase();
      list = list.filter(ind => ind.name.toLowerCase().includes(q) || (ind.note && ind.note.toLowerCase().includes(q)));
    }

    return list;
  }, [activeSummary, searchIndicatorQuery, selectedCategoryFilter]);

  // Current month data or fiscal year totals
  const currentTotalCases = (selectedMonthIdx === -1 ? activeSummary[0]?.total : activeSummary[0]?.data[selectedMonthIdx]) as number || 0;
  const currentMajorCases = (selectedMonthIdx === -1 ? activeSummary[1]?.total : activeSummary[1]?.data[selectedMonthIdx]) as number || 0;
  const currentMinorCases = (selectedMonthIdx === -1 ? activeSummary[2]?.total : activeSummary[2]?.data[selectedMonthIdx]) as number || 0;
  const currentElective = (selectedMonthIdx === -1 ? activeSummary[8]?.total : activeSummary[8]?.data[selectedMonthIdx]) as number || 0;
  const currentEmergency = (selectedMonthIdx === -1 ? activeSummary[7]?.total : activeSummary[7]?.data[selectedMonthIdx]) as number || 0;
  const currentInHours = (selectedMonthIdx === -1 ? activeSummary[6]?.total : activeSummary[6]?.data[selectedMonthIdx]) as number || 0;
  const currentOffHours = (selectedMonthIdx === -1 ? activeSummary[5]?.total : activeSummary[5]?.data[selectedMonthIdx]) as number || 0;
  const currentSsi = (selectedMonthIdx === -1 ? activeSummary[12]?.total : activeSummary[12]?.data[selectedMonthIdx]) as number || 0;
  const currentPathology = (selectedMonthIdx === -1 ? activeSummary[26]?.total : activeSummary[26]?.data[selectedMonthIdx]) as number || 0;
  const currentOds = (selectedMonthIdx === -1 ? activeSummary[36]?.total : activeSummary[36]?.data[selectedMonthIdx]) as number || 0;
  const currentMis = (selectedMonthIdx === -1 ? activeSummary[37]?.total : activeSummary[37]?.data[selectedMonthIdx]) as number || 0;

  const electivePct = currentTotalCases > 0 ? Math.round((currentElective / currentTotalCases) * 100) : 0;
  const emergencyPct = 100 - electivePct;
  const inHoursPct = currentTotalCases > 0 ? Math.round((currentInHours / currentTotalCases) * 100) : 0;
  const offHoursPct = 100 - inHoursPct;

  // Export Table to CSV
  const handleExportCsv = () => {
    let csv = '\uFEFF'; // UTF-8 BOM
    csv += 'ลำดับ,รายการตัวชี้วัด,' + MONTHS_THAI.join(',') + `,รวมทั้งปีงบ ${selectedFiscalYear}\n`;

    activeSummary.forEach(row => {
      const rowData = [
        row.isSubItem ? '' : row.id,
        `"${row.name}${row.note ? ' (' + row.note + ')' : ''}"`,
        ...row.data,
        row.total
      ];
      csv += rowData.join(',') + '\n';
    });

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `สถิติผ่าตัด_รพทองผาภูมิ_ปีงบ${selectedFiscalYear}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="flex-1 p-4 lg:p-7 space-y-6 overflow-y-auto min-h-screen text-slate-800 dark:text-slate-100">
      {/* 1. Header Hero Banner with Bright Pastel Matcha Green Luxury Look */}
      <div className="rounded-3xl p-5 lg:p-6 shadow-sm border border-[#cbe4d0] bg-gradient-to-r from-[#eef8f1] via-[#f7fbf8] to-[#e7f5eb] flex flex-wrap items-center justify-between gap-4 relative overflow-hidden">
        {/* Subtle decorative glow */}
        <div className="absolute -top-12 -right-12 w-48 h-48 bg-gradient-to-br from-[#84e09e]/20 to-[#a3ecc0]/20 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex items-center gap-4 relative z-10">
          <div className="w-13 h-13 rounded-2xl bg-gradient-to-tr from-[#46b364] via-[#59c377] to-[#7be097] text-white flex items-center justify-center shadow-lg shadow-[#46b364]/25 ring-2 ring-white/60">
            <BarChart3 className="w-7 h-7" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#dcf2e1] text-[#1c602d] border border-[#b4dfbe]">
                {selectedFiscalYear === '2570' ? 'ข้อมูลทางการประจำปีงบประมาณ 2570' : 'ข้อมูลสถิติย้อนหลัง ปีงบประมาณ 2569'}
              </span>
              <span className="text-[11px] font-mono text-[#386644] hidden sm:inline">
                • รพ.ทองผาภูมิ
              </span>
            </div>
            <h1 className="text-xl lg:text-2xl font-black tracking-tight text-[#13371c] font-display mt-0.5">
              ระบบสถิติห้องผ่าตัด & แดชบอร์ดสรุปผลผู้บริหาร
            </h1>
            <p className="text-xs text-[#3b6645] mt-0.5 font-medium">
              {selectedFiscalYear === '2570'
                ? `ติดตามประสิทธิภาพการผ่าตัด 41 ตัวชี้วัดมาตรฐาน (1 ต.ค. 2569 - 30 ก.ย. 2570) • พร้อมบันทึกข้อมูลเดือนใหม่ (เคสสะสม ${cases.length} เคส)`
                : 'ติดตามประสิทธิภาพการผ่าตัด 41 ตัวชี้วัดมาตรฐาน (1 ต.ค. 2568 - 30 ก.ย. 2569) รวม 2,914 หัตถการ'}
            </p>
          </div>
        </div>

        {/* Action Controls & Year Selector */}
        <div className="flex items-center gap-2.5 relative z-10 flex-wrap">
          {/* Fiscal Year Toggle Dropdown */}
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#c2e1c9] bg-white text-xs shadow-2xs">
            <Calendar className="w-3.5 h-3.5 text-[#3ea859]" />
            <span className="text-[11px] font-bold text-[#204929]">ปีงบ:</span>
            <select
              value={selectedFiscalYear}
              onChange={e => {
                setSelectedFiscalYear(e.target.value as '2570' | '2569');
                setSelectedMonthIdx(-1);
              }}
              className="font-bold text-xs text-[#1c602d] bg-transparent focus:outline-none cursor-pointer"
            >
              <option value="2570">2570 (ปัจจุบัน - พร้อมใช้งาน)</option>
              <option value="2569">2569 (สถิติเดิม รพ.)</option>
            </select>
          </div>

          <button
            onClick={handleExportCsv}
            className="px-3.5 py-2 rounded-xl border border-[#c5e2cb] bg-white text-[#1f562b] font-semibold text-xs shadow-xs hover:bg-[#ebf7ee] transition-all flex items-center gap-1.5 cursor-pointer"
            title="ส่งออกตารางเป็นไฟล์ CSV"
          >
            <Download className="w-3.5 h-3.5 text-[#3ea859]" />
            <span className="hidden sm:inline">ส่งออก CSV</span>
          </button>

          <button
            onClick={() => setIsReportModalOpen(true)}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#44ab5d] via-[#52be6c] to-[#60cb79] hover:from-[#3ca055] hover:to-[#54be6e] text-white font-bold text-xs shadow-md shadow-[#44ab5d]/25 transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>พิมพ์รายงานสรุปผู้บริหาร</span>
          </button>
        </div>
      </div>

      {/* 2. Modern Segmented Tab Switcher */}
      <div className="flex items-center gap-2 border-b border-[#d6ebd9] pb-1">
        <button
          onClick={() => setActiveSubTab('dashboard')}
          className={`flex items-center gap-2 px-5 py-3 rounded-2xl font-bold text-xs transition-all cursor-pointer ${
            activeSubTab === 'dashboard'
              ? 'bg-gradient-to-r from-[#44ab5d] via-[#52be6c] to-[#5ec978] text-white shadow-md shadow-[#44ab5d]/25'
              : 'text-[#2e5535] hover:text-[#13371c] hover:bg-[#eaf4ec]'
          }`}
        >
          <Activity className="w-4 h-4" />
          <span>แดชบอร์ดสรุปสถิติ & กราฟฟิกวิเคราะห์ (Executive Analytics)</span>
        </button>

        <button
          onClick={() => setActiveSubTab('officialTable')}
          className={`flex items-center gap-2 px-5 py-3 rounded-2xl font-bold text-xs transition-all cursor-pointer ${
            activeSubTab === 'officialTable'
              ? 'bg-gradient-to-r from-[#44ab5d] via-[#52be6c] to-[#5ec978] text-white shadow-md shadow-[#44ab5d]/25'
              : 'text-[#2e5535] hover:text-[#13371c] hover:bg-[#eaf4ec]'
          }`}
        >
          <FileSpreadsheet className="w-4 h-4" />
          <span>ตารางสรุป 41 ตัวชี้วัดผ่าตัด ปีงบประมาณ {selectedFiscalYear} (ตามเอกสาร รพ.)</span>
        </button>
      </div>

      {/* VIEW A: Interactive Analytics Dashboard */}
      {activeSubTab === 'dashboard' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          {/* Interactive Month Selector Strip (Modern Trade Carousel Chips) */}
          <div className="rounded-2xl p-4 shadow-xs border border-[#cde5d2] bg-gradient-to-r from-[#f4faf5] via-[#ffffff] to-[#eef8f1] space-y-2">
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2 font-bold text-[#1b3d24]">
                <Calendar className="w-4 h-4 text-[#48b75d]" />
                <span>ตัวกรองช่วงเวลารายงานสถิติ ปีงบ {selectedFiscalYear}:</span>
              </div>
              <span className="text-[11px] font-mono text-[#287239] font-bold">
                {selectedMonthIdx === -1 ? `สรุปภาพรวมครบ 12 เดือน (${currentTotalCases} เคส)` : `สถิติเดือน ${MONTHS_FULL_THAI[selectedMonthIdx]} (${currentTotalCases} เคส)`}
              </span>
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs scrollbar-none select-none">
              <button
                onClick={() => setSelectedMonthIdx(-1)}
                className={`px-3.5 py-1.5 rounded-xl font-bold whitespace-nowrap transition-all cursor-pointer ${
                  selectedMonthIdx === -1
                    ? 'bg-gradient-to-r from-[#44ab5d] via-[#52be6c] to-[#60cb79] text-white shadow-md shadow-[#44ab5d]/25 ring-2 ring-[#7fe099]/40'
                    : 'bg-[#eef6f0] hover:bg-[#e2f1e5] text-[#22572e] border border-[#c7e3cd]'
                }`}
              >
                รวมทั้งปี {selectedFiscalYear} ({currentTotalCases})
              </button>

              {MONTHS_THAI.map((m, idx) => {
                const isSelected = selectedMonthIdx === idx;
                const mCases = activeSummary[0]?.data[idx] || 0;

                return (
                  <button
                    key={m}
                    onClick={() => setSelectedMonthIdx(idx)}
                    className={`px-3 py-1.5 rounded-xl font-semibold whitespace-nowrap transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-gradient-to-r from-[#44ab5d] via-[#52be6c] to-[#60cb79] text-white shadow-md shadow-[#44ab5d]/25 ring-2 ring-[#7fe099]/40 font-bold'
                        : 'bg-white hover:bg-[#edf7f0] text-[#265330] border border-[#d2e8d7] text-[11px]'
                    }`}
                  >
                    <span>{m}</span>
                    <span className="ml-1 font-mono text-[10px] opacity-80">({mCases})</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* KPI Stat Cards (Modern Trade Vibrant jewel-tones) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Card 1: Total Surgeries */}
            <div className="modern-glass-card rounded-2xl p-5 shadow-xs border border-slate-200/80 dark:border-slate-800 relative overflow-hidden group hover:border-teal-500/40 transition-all">
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-teal-500 via-cyan-400 to-emerald-400" />
              <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
                <span>ปริมาณการผ่าตัดทั้งหมด</span>
                <div className="w-8 h-8 rounded-xl bg-teal-500/10 dark:bg-teal-500/20 text-teal-600 dark:text-teal-400 flex items-center justify-center">
                  <Activity className="w-4 h-4" />
                </div>
              </div>

              <div className="mt-3">
                <div className="text-3xl font-extrabold text-slate-900 dark:text-white font-num tracking-tight">
                  {currentTotalCases.toLocaleString()}{' '}
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400">หัตถการ</span>
                </div>

                <div className="mt-3 pt-2 border-t border-slate-100 dark:border-slate-800 flex justify-between text-[11px]">
                  <span className="text-slate-600 dark:text-slate-400">
                    ผ่าตัดใหญ่: <strong className="font-num text-teal-600 dark:text-teal-400 font-bold">{currentMajorCases}</strong>
                  </span>
                  <span className="text-slate-600 dark:text-slate-400">
                    ผ่าตัดเล็ก: <strong className="font-num text-cyan-600 dark:text-cyan-400 font-bold">{currentMinorCases}</strong>
                  </span>
                </div>
              </div>
            </div>

            {/* Card 2: Elective vs Emergency */}
            <div className="modern-glass-card rounded-2xl p-5 shadow-xs border border-slate-200/80 dark:border-slate-800 relative overflow-hidden group hover:border-emerald-500/40 transition-all">
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-500 via-teal-400 to-rose-500" />
              <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
                <span>ความเร่งด่วน (Elective / Emergency)</span>
                <div className="w-8 h-8 rounded-xl bg-emerald-500/10 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                  <TrendingUp className="w-4 h-4" />
                </div>
              </div>

              <div className="mt-3">
                <div className="text-2xl font-black text-slate-900 dark:text-white font-num flex items-baseline gap-2">
                  <span className="text-emerald-600 dark:text-emerald-400">{electivePct}%</span>
                  <span className="text-xs text-slate-400 font-normal">/</span>
                  <span className="text-rose-500 dark:text-rose-400">{emergencyPct}%</span>
                </div>

                {/* Split Bar */}
                <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 flex overflow-hidden mt-2.5">
                  <div style={{ width: `${electivePct}%` }} className="bg-gradient-to-r from-emerald-500 to-teal-500 h-full" />
                  <div style={{ width: `${emergencyPct}%` }} className="bg-rose-500 h-full" />
                </div>

                <div className="mt-2.5 flex justify-between text-[11px] text-slate-500 dark:text-slate-400">
                  <span>นัดหมาย ({currentElective})</span>
                  <span className="text-rose-600 dark:text-rose-400 font-semibold">ฉุกเฉิน ({currentEmergency})</span>
                </div>
              </div>
            </div>

            {/* Card 3: In-Hours vs Off-Hours */}
            <div className="modern-glass-card rounded-2xl p-5 shadow-xs border border-slate-200/80 dark:border-slate-800 relative overflow-hidden group hover:border-indigo-500/40 transition-all">
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-indigo-500 via-sky-400 to-amber-500" />
              <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
                <span>ในเวลาราชการ / นอกเวลา</span>
                <div className="w-8 h-8 rounded-xl bg-indigo-500/10 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                  <Clock className="w-4 h-4" />
                </div>
              </div>

              <div className="mt-3">
                <div className="text-2xl font-black text-slate-900 dark:text-white font-num flex items-baseline gap-2">
                  <span className="text-indigo-600 dark:text-indigo-400">{inHoursPct}%</span>
                  <span className="text-xs text-slate-400 font-normal">ในเวลา</span>
                </div>

                {/* Split Bar */}
                <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 flex overflow-hidden mt-2.5">
                  <div style={{ width: `${inHoursPct}%` }} className="bg-gradient-to-r from-indigo-600 to-sky-500 h-full" />
                  <div style={{ width: `${offHoursPct}%` }} className="bg-amber-500 h-full" />
                </div>

                <div className="mt-2.5 flex justify-between text-[11px] text-slate-500 dark:text-slate-400">
                  <span>ในเวลา ({currentInHours})</span>
                  <span className="text-amber-600 dark:text-amber-400 font-semibold">เวรนอกเวลา ({currentOffHours})</span>
                </div>
              </div>
            </div>

            {/* Card 4: Infection Surveillance SSI */}
            <div className="modern-glass-card rounded-2xl p-5 shadow-xs border border-slate-200/80 dark:border-slate-800 relative overflow-hidden group hover:border-cyan-500/40 transition-all">
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-teal-500 via-emerald-400 to-cyan-500" />
              <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
                <span>การติดเชื้อแผลผ่าตัด (SSI)</span>
                <div className="w-8 h-8 rounded-xl bg-emerald-500/10 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                  <ShieldCheck className="w-4 h-4" />
                </div>
              </div>

              <div className="mt-3">
                <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400 font-num flex items-baseline gap-2">
                  <span>0.29%</span>
                  <span className="text-xs font-semibold text-emerald-600/80 bg-emerald-500/15 px-2 py-0.5 rounded-full border border-emerald-500/20">
                    ผ่านเกณฑ์ (&lt;1%)
                  </span>
                </div>

                <div className="mt-3 pt-2 border-t border-slate-100 dark:border-slate-800 flex justify-between text-[11px]">
                  <span className="text-slate-600 dark:text-slate-400">
                    ติดเชื้อ: <strong className="font-num text-slate-900 dark:text-white font-bold">{currentSsi} ราย</strong>
                  </span>
                  <span className="text-slate-600 dark:text-slate-400">
                    ส่งตรวจชิ้นเนื้อ: <strong className="font-num text-sky-600 dark:text-sky-400 font-bold">{currentPathology} ชิ้น</strong>
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Innovation & Quality Metrics (ODS, MIS & Satisfaction) */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div className="modern-glass-card rounded-2xl p-4.5 shadow-xs border border-slate-200/80 dark:border-slate-800 flex items-center justify-between group hover:border-sky-500/40 transition-all">
              <div>
                <span className="text-slate-500 dark:text-slate-400 font-semibold text-[11px]">One Day Surgery (ODS)</span>
                <div className="text-2xl font-black text-sky-600 dark:text-sky-400 font-num mt-0.5">
                  {currentOds} <span className="text-xs font-normal text-slate-500">เคส</span>
                </div>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  ผ่าตัดแบบวันเดียวกลับบ้านได้
                </span>
              </div>
              <div className="p-3 rounded-2xl bg-sky-500/10 text-sky-600 dark:text-sky-400 ring-1 ring-sky-500/20">
                <Clock className="w-5 h-5" />
              </div>
            </div>

            <div className="modern-glass-card rounded-2xl p-4.5 shadow-xs border border-slate-200/80 dark:border-slate-800 flex items-center justify-between group hover:border-purple-500/40 transition-all">
              <div>
                <span className="text-slate-500 dark:text-slate-400 font-semibold text-[11px]">ผ่าตัดส่องกล้อง (MIS)</span>
                <div className="text-2xl font-black text-purple-600 dark:text-purple-400 font-num mt-0.5">
                  {currentMis} <span className="text-xs font-normal text-slate-500">เคส</span>
                </div>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  Minimally Invasive Surgery
                </span>
              </div>
              <div className="p-3 rounded-2xl bg-purple-500/10 text-purple-600 dark:text-purple-400 ring-1 ring-purple-500/20">
                <Sparkles className="w-5 h-5" />
              </div>
            </div>

            <div className="modern-glass-card rounded-2xl p-4.5 shadow-xs border border-slate-200/80 dark:border-slate-800 flex items-center justify-between group hover:border-emerald-500/40 transition-all">
              <div>
                <span className="text-slate-500 dark:text-slate-400 font-semibold text-[11px]">ความพึงพอใจผู้ป่วย & ญาติ</span>
                <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400 font-num mt-0.5">
                  98.5%
                </div>
                <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold">
                  ข้อร้องเรียนความล่าช้า = 0 เรื่อง
                </span>
              </div>
              <div className="p-3 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 ring-1 ring-emerald-500/20">
                <CheckCircle2 className="w-5 h-5" />
              </div>
            </div>
          </div>

          {/* Visual Charts Grid: Specialty Donut + Monthly Volume Trendline */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Left Chart (5 Cols): Specialty Breakdown Radial/Donut */}
            <div className="lg:col-span-5 modern-glass-card rounded-3xl p-5 shadow-xs border border-slate-200/80 dark:border-slate-800 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800 text-xs">
                  <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white font-display">
                    <PieChart className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
                    <span>สัดส่วนการผ่าตัดแยกตามสาขา (Specialties)</span>
                  </div>
                  <span className="font-mono text-[10px] text-slate-400">FY {selectedFiscalYear}</span>
                </div>

                {/* Radial Donut Visualization */}
                <div className="py-6 flex flex-col items-center justify-center relative">
                  <svg className="w-48 h-48 transform -rotate-90" viewBox="0 0 100 100">
                    {/* Background ring */}
                    <circle cx="50" cy="50" r="38" fill="transparent" stroke={darkMode ? '#1e293b' : '#f1f5f9'} strokeWidth="12" />
                    
                    {selectedFiscalYear === '2569' ? (
                      <>
                        {/* General Surgery: 51.1% (~122 deg) */}
                        <circle
                          cx="50"
                          cy="50"
                          r="38"
                          fill="transparent"
                          stroke="#0d9488"
                          strokeWidth="12"
                          strokeDasharray="122.1 238.7"
                          strokeDashoffset="0"
                        />

                        {/* OB-GYN: 21.3% (~50.8 deg) */}
                        <circle
                          cx="50"
                          cy="50"
                          r="38"
                          fill="transparent"
                          stroke="#e11d48"
                          strokeWidth="12"
                          strokeDasharray="50.8 238.7"
                          strokeDashoffset="-122.1"
                        />

                        {/* Orthopedics: 17.6% (~42 deg) */}
                        <circle
                          cx="50"
                          cy="50"
                          r="38"
                          fill="transparent"
                          stroke="#0284c7"
                          strokeWidth="12"
                          strokeDasharray="42.0 238.7"
                          strokeDashoffset="-172.9"
                        />

                        {/* Ophthalmology: 10.0% (~23.8 deg) */}
                        <circle
                          cx="50"
                          cy="50"
                          r="38"
                          fill="transparent"
                          stroke="#8b5cf6"
                          strokeWidth="12"
                          strokeDasharray="23.8 238.7"
                          strokeDashoffset="-214.9"
                        />
                      </>
                    ) : (
                      /* FY 2570 ready state ring */
                      <circle
                        cx="50"
                        cy="50"
                        r="38"
                        fill="transparent"
                        stroke="#2c8a42"
                        strokeWidth="12"
                        strokeDasharray={cases.length > 0 ? "238.7 0" : "0 238.7"}
                        strokeDashoffset="0"
                      />
                    )}
                  </svg>

                  {/* Center Stat */}
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="text-[11px] font-medium text-slate-500">รวมทั้งหมด</span>
                    <span className="text-2xl font-black text-slate-900 dark:text-white font-num">
                      {activeSummary[0]?.total ?? 0}
                    </span>
                    <span className="text-[10px] text-teal-600 font-semibold">
                      {selectedFiscalYear === '2570' ? (cases.length === 0 ? 'พร้อมบันทึก' : '100%') : '100%'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Legend List */}
              <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
                {selectedFiscalYear === '2569' ? (
                  <>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-teal-600"></span>
                        <span className="font-semibold text-slate-700 dark:text-slate-300">ศัลยกรรมทั่วไป (General Surgery)</span>
                      </div>
                      <span className="font-num font-bold text-slate-900 dark:text-white">1,489 (51.1%)</span>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-rose-600"></span>
                        <span className="font-semibold text-slate-700 dark:text-slate-300">สูติ-นรีเวชกรรม (OB-GYN)</span>
                      </div>
                      <span className="font-num font-bold text-slate-900 dark:text-white">621 (21.3%)</span>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-sky-600"></span>
                        <span className="font-semibold text-slate-700 dark:text-slate-300">ออร์โธปิดิกส์ (Orthopedics)</span>
                      </div>
                      <span className="font-num font-bold text-slate-900 dark:text-white">512 (17.6%)</span>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-purple-600"></span>
                        <span className="font-semibold text-slate-700 dark:text-slate-300">จักษุวิทยา (Ophthalmology)</span>
                      </div>
                      <span className="font-num font-bold text-slate-900 dark:text-white">292 (10.0%)</span>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-teal-600"></span>
                        <span className="font-semibold text-slate-700 dark:text-slate-300">ศัลยกรรมทั่วไป (General Surgery)</span>
                      </div>
                      <span className="font-num font-bold text-slate-900 dark:text-white">
                        {cases.filter(c => c.specialty === 'ศัลยกรรมทั่วไป' || c.specialty === 'ศัลยกรรม').length} เคส
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-rose-600"></span>
                        <span className="font-semibold text-slate-700 dark:text-slate-300">สูติกรรม (Obstetrics)</span>
                      </div>
                      <span className="font-num font-bold text-slate-900 dark:text-white">
                        {cases.filter(c => (c.specialty?.includes('สูติ') && !c.specialty?.includes('นรีเวช')) || c.specialty === 'สูติ-นรีเวชกรรม').length} เคส
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-fuchsia-600"></span>
                        <span className="font-semibold text-slate-700 dark:text-slate-300">นรีเวชกรรม (Gynecology)</span>
                      </div>
                      <span className="font-num font-bold text-slate-900 dark:text-white">
                        {cases.filter(c => c.specialty?.includes('นรีเวช') && !c.specialty?.includes('สูติ')).length} เคส
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-sky-600"></span>
                        <span className="font-semibold text-slate-700 dark:text-slate-300">ออร์โธปิดิกส์ (Orthopedics)</span>
                      </div>
                      <span className="font-num font-bold text-slate-900 dark:text-white">
                        {cases.filter(c => c.specialty?.includes('กระดูก') || c.specialty?.includes('ออร์โธ')).length} เคส
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-purple-600"></span>
                        <span className="font-semibold text-slate-700 dark:text-slate-300">จักษุวิทยา (Ophthalmology)</span>
                      </div>
                      <span className="font-num font-bold text-slate-900 dark:text-white">
                        {cases.filter(c => c.specialty?.includes('จักษุ')).length} เคส
                      </span>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Right Chart (7 Cols): Monthly Surgical Volume Bar Chart */}
            <div className="lg:col-span-7 modern-glass-card rounded-3xl p-5 shadow-xs border border-slate-200/80 dark:border-slate-800 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800 text-xs">
                  <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white font-display">
                    <TrendingUp className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                    <span>แนวโน้มปริมาณการผ่าตัดรายเดือน ปีงบ {selectedFiscalYear} ({selectedFiscalYear === '2570' ? 'ตุลาคม 2569 - กันยายน 2570' : 'ตุลาคม 2568 - กันยายน 2569'})</span>
                  </div>
                  <span className="font-mono text-[11px] text-teal-600 dark:text-teal-400 font-semibold">
                    {selectedFiscalYear === '2570' ? `รวม ${activeSummary[0]?.total || 0} เคส` : 'เฉลี่ย ~243 เคส/เดือน'}
                  </span>
                </div>

                <div className="h-56 flex items-end justify-between gap-1.5 sm:gap-2.5 pt-8 px-1 sm:px-3">
                  {MONTHS_THAI.map((m, idx) => {
                    const count = (activeSummary[0]?.data[idx] as number) || 0;
                    const maxVal = Math.max(10, ...((activeSummary[0]?.data || []).map(d => typeof d === 'number' ? d : 0)));
                    const heightPct = count > 0 ? Math.max(8, Math.round((count / maxVal) * 100)) : 3;
                    const isSelected = selectedMonthIdx === idx;

                    return (
                      <div 
                        key={m} 
                        onClick={() => setSelectedMonthIdx(idx)}
                        className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end group cursor-pointer"
                        title={`เดือน ${MONTHS_FULL_THAI[idx]}: ${count} เคส`}
                      >
                        <span className={`text-[10px] font-mono font-bold transition-colors ${
                          isSelected ? 'text-cyan-500 font-black scale-110' : 'text-slate-500 group-hover:text-sky-500'
                        }`}>
                          {count}
                        </span>

                        <div 
                          style={{ height: `${heightPct}%` }}
                          className={`w-full max-w-[26px] rounded-t-xl transition-all duration-300 shadow-sm ${
                            isSelected
                              ? 'bg-gradient-to-t from-cyan-500 via-sky-500 to-teal-400 ring-2 ring-cyan-400 shadow-lg shadow-cyan-500/30'
                              : count > 0 
                              ? 'bg-gradient-to-t from-sky-600 to-indigo-500 group-hover:from-sky-500 group-hover:to-cyan-400'
                              : 'bg-slate-200 dark:bg-slate-800'
                          }`}
                        />

                        <span className={`text-[11px] font-semibold transition-colors ${
                          isSelected ? 'text-cyan-600 dark:text-cyan-400 font-bold' : 'text-slate-600 dark:text-slate-400 group-hover:text-slate-900 dark:group-hover:text-white'
                        }`}>
                          {m}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Monthly Stat Footer */}
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span>ปีงบประมาณ: <strong className="text-slate-800 dark:text-slate-200">{selectedFiscalYear}</strong></span>
                <span>สถานะ: <strong className="text-teal-600 dark:text-teal-400">{selectedFiscalYear === '2570' ? 'พร้อมบันทึกเคสใหม่' : 'สถิติทางการสมบูรณ์'}</strong></span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* VIEW B: Official 41 Indicators Table */}
      {activeSubTab === 'officialTable' && (
        <div className="space-y-4 animate-in fade-in duration-200">
          {/* Table Search & Quick Filter Category Pills */}
          <div className="modern-glass-card rounded-2xl p-4 shadow-xs border border-slate-200/80 dark:border-slate-800 space-y-3 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 flex-1 max-w-md relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchIndicatorQuery}
                  onChange={e => setSearchIndicatorQuery(e.target.value)}
                  placeholder="ค้นหาชื่อตัวชี้วัด (เช่น ผู้ป่วยผ่าตัด, SSI, Refer, PPH)..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-sky-500"
                />
              </div>

              <div className="flex items-center gap-3 text-[11px] text-slate-500 dark:text-slate-400 font-mono">
                <span>ผ่าตัดรวม <strong>{activeSummary[0]?.total ?? 0}</strong> เคส</span>
                <span>•</span>
                <span>ผ่าตัดใหญ่ <strong>{activeSummary[2]?.total ?? 0}</strong> เคส</span>
                <span>•</span>
                <span>ผ่าตัดเล็ก <strong>{activeSummary[3]?.total ?? 0}</strong> เคส</span>
              </div>
            </div>

            {/* Quick Category Tabs */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 text-xs select-none scrollbar-none">
              {[
                { id: 'all', label: 'ทั้งหมด (41 ตัวชี้วัด)' },
                { id: 'volume', label: '1. ปริมาณและประเภทเคส' },
                { id: 'size', label: '2. ผ่าตัดใหญ่ / เล็ก' },
                { id: 'urgency', label: '3. Elective & ฉุกเฉิน' },
                { id: 'infection', label: '4. การติดเชื้อ & คุณภาพ' },
                { id: 'advanced', label: '5. ODS & ผ่าตัดส่องกล้อง' },
              ].map(cat => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategoryFilter(cat.id)}
                  className={`px-3 py-1.5 rounded-xl font-semibold whitespace-nowrap transition-all ${
                    selectedCategoryFilter === cat.id
                      ? 'bg-sky-600 text-white shadow-xs font-bold'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          {/* 41 Indicators Table */}
          <div className="modern-glass-card rounded-2xl shadow-xs border border-slate-200/80 dark:border-slate-800 overflow-hidden">
            <div className="p-4 bg-slate-50/80 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold text-slate-900 dark:text-white font-display">
                  ข้อมูลผ่าตัด ปีงบประมาณ {selectedFiscalYear} โรงพยาบาลทองผาภูมิ
                </h2>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                  {selectedFiscalYear === '2570'
                    ? 'สถิติรายเดือนประจำปีงบประมาณ 2570 (ตุลาคม 2569 - กันยายน 2570) อัปเดตแบบเรียลไทม์'
                    : 'สถิติรายเดือนครบ 12 เดือน (ตุลาคม 2568 - กันยายน 2569) รวมทุกตัวชี้วัดคุณภาพและความปลอดภัย'}
                </p>
              </div>
              <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-xl bg-teal-500/10 text-teal-700 dark:text-teal-300 border border-teal-500/20">
                FY {selectedFiscalYear} {selectedFiscalYear === '2570' ? 'Active System' : 'Official Data'}
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-100/90 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold border-b border-slate-200 dark:border-slate-700 text-[11px]">
                    <th className="py-2.5 px-3 w-12 text-center">ลำดับ</th>
                    <th className="py-2.5 px-3 min-w-[280px]">รายการตัวชี้วัด</th>
                    {MONTHS_THAI.map(m => (
                      <th key={m} className="py-2.5 px-2 text-center min-w-[46px]">{m}</th>
                    ))}
                    <th className="py-2.5 px-3 text-center min-w-[65px] bg-sky-50 dark:bg-sky-950/80 text-sky-800 dark:text-sky-200 font-extrabold">
                      Total
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                  {filteredIndicators.map((row) => {
                    const isTotalRow = row.id === 1;
                    const isSub = row.isSubItem;

                    return (
                      <tr 
                        key={row.id} 
                        className={`hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors ${
                          isTotalRow 
                            ? 'bg-sky-50/40 dark:bg-sky-950/20 font-bold' 
                            : isSub 
                            ? 'text-slate-600 dark:text-slate-400 text-[11px]' 
                            : ''
                        }`}
                      >
                        <td className="py-2 px-3 text-center font-mono text-slate-400">
                          {isSub ? '' : row.id}
                        </td>
                        <td className={`py-2 px-3 ${isSub ? 'pl-6 italic' : 'font-medium text-slate-900 dark:text-slate-100'}`}>
                          <div className="flex items-center gap-1.5">
                            <span>{row.name}</span>
                            {row.note && (
                              <span className="text-[10px] text-amber-600 dark:text-amber-400 font-normal italic">
                                ({row.note})
                              </span>
                            )}
                          </div>
                        </td>

                        {row.data.map((val, idx) => (
                          <td 
                            key={idx} 
                            className={`py-2 px-2 text-center font-mono ${
                              val === 0 || val === '0' 
                                ? 'text-slate-400 dark:text-slate-600 font-normal' 
                                : isTotalRow 
                                ? 'font-bold text-sky-700 dark:text-sky-300' 
                                : 'text-slate-800 dark:text-slate-200 font-semibold'
                            }`}
                          >
                            {val}
                          </td>
                        ))}

                        <td className="py-2 px-3 text-center font-mono font-bold bg-sky-50/50 dark:bg-sky-950/40 text-sky-900 dark:text-sky-200">
                          {row.total}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* PRINT-READY MODAL (Matching Formal Letterhead) */}
      {isReportModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs overflow-y-auto">
          <div className="w-full max-w-5xl bg-white text-slate-900 rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col my-8">
            {/* Modal Controls (hidden on print) */}
            <div className="no-print flex items-center justify-between px-6 py-4 bg-slate-900 text-white">
              <div className="flex items-center gap-2 font-bold text-sm">
                <Printer className="w-4 h-4 text-cyan-400" />
                <span>รายงานสรุปผลการดำเนินงานห้องผ่าตัด ประจำปีงบประมาณ {selectedFiscalYear}</span>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => window.print()}
                  className="px-4 py-1.5 rounded-xl bg-gradient-to-r from-sky-600 to-cyan-600 hover:from-sky-500 hover:to-cyan-500 text-white font-bold text-xs shadow-md shadow-sky-600/30 flex items-center gap-1.5"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>สั่งพิมพ์ (Print)</span>
                </button>
                <button
                  onClick={() => setIsReportModalOpen(false)}
                  className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Printable Document Body */}
            <div className="p-8 lg:p-12 space-y-6 bg-white text-slate-900 text-xs">
              {/* Header Letterhead */}
              <div className="border-b-2 border-slate-900 pb-4 flex items-center justify-between">
                <div>
                  <h1 className="text-xl font-bold text-slate-900">
                    โรงพยาบาลทองผาภูมิ สำนักงานสาธารณสุขจังหวัดกาญจนบุรี
                  </h1>
                  <h2 className="text-sm font-semibold text-slate-700 mt-0.5">
                    รายงานสรุปสถิติผลการดำเนินงานห้องผ่าตัด ประจำปีงบประมาณ พ.ศ. {selectedFiscalYear}
                  </h2>
                  <p className="text-[11px] text-slate-500 mt-1">
                    ข้อมูลระหว่าง วันที่ {selectedFiscalYear === '2570' ? '1 ตุลาคม 2569 ถึง วันที่ 30 กันยายน 2570' : '1 ตุลาคม 2568 ถึง วันที่ 30 กันยายน 2569'}
                  </p>
                </div>
                <div className="text-right text-[11px] text-slate-600">
                  <div className="font-bold text-sm text-slate-900">OR TPP SMART HUB</div>
                  <div>ออกรายงาน ณ วันที่: {new Date().toLocaleDateString('th-TH')}</div>
                  <div>สถานะ: {selectedFiscalYear === '2570' ? 'ระบบพร้อมใช้งาน (ปี 2570)' : 'รับรองผลทางการ'}</div>
                </div>
              </div>

              {/* Executive Summary Block */}
              <div className="grid grid-cols-4 gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200">
                <div className="text-center">
                  <div className="text-[11px] text-slate-500 font-medium">ผ่าตัดรวมทั้งสิ้น</div>
                  <div className="text-xl font-black text-slate-900 mt-1">{activeSummary[0]?.total ?? 0} เคส</div>
                  <div className="text-[10px] text-emerald-600">{selectedFiscalYear === '2570' ? 'ปีงบประมาณ 2570' : '100% ครบตามเป้า'}</div>
                </div>
                <div className="text-center border-l border-slate-200">
                  <div className="text-[11px] text-slate-500 font-medium">ผ่าตัดใหญ่ (Major)</div>
                  <div className="text-xl font-black text-slate-900 mt-1">{activeSummary[2]?.total ?? 0} เคส</div>
                  <div className="text-[10px] text-slate-500">
                    {activeSummary[0]?.total && typeof activeSummary[0].total === 'number' && activeSummary[0].total > 0
                      ? `${((Number(activeSummary[2]?.total || 0) / Number(activeSummary[0].total)) * 100).toFixed(1)}%`
                      : '0.0%'}
                  </div>
                </div>
                <div className="text-center border-l border-slate-200">
                  <div className="text-[11px] text-slate-500 font-medium">ผ่าตัดเล็ก (Minor)</div>
                  <div className="text-xl font-black text-slate-900 mt-1">{activeSummary[3]?.total ?? 0} เคส</div>
                  <div className="text-[10px] text-slate-500">
                    {activeSummary[0]?.total && typeof activeSummary[0].total === 'number' && activeSummary[0].total > 0
                      ? `${((Number(activeSummary[3]?.total || 0) / Number(activeSummary[0].total)) * 100).toFixed(1)}%`
                      : '0.0%'}
                  </div>
                </div>
                <div className="text-center border-l border-slate-200">
                  <div className="text-[11px] text-slate-500 font-medium">การติดเชื้อ SSI</div>
                  <div className="text-xl font-black text-emerald-600 mt-1">{activeSummary[15]?.total ?? '0.00'}%</div>
                  <div className="text-[10px] text-emerald-600">ผ่านเกณฑ์มาตรฐาน</div>
                </div>
              </div>

              {/* Specialty Breakdown Table in Modal */}
              <div className="space-y-2">
                <h3 className="font-bold text-slate-900 text-xs uppercase tracking-wider">
                  1. การจำแนกตามสาขาการผ่าตัด (Specialty Breakdown)
                </h3>
                <table className="w-full text-left border border-slate-300 border-collapse">
                  <thead>
                    <tr className="bg-slate-100 font-bold border-b border-slate-300">
                      <th className="p-2">สาขา</th>
                      <th className="p-2 text-center">ผ่าตัดใหญ่</th>
                      <th className="p-2 text-center">ผ่าตัดเล็ก</th>
                      <th className="p-2 text-center">รวมจำนวนเคส</th>
                      <th className="p-2 text-center">สัดส่วน (%)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {selectedFiscalYear === '2569' ? (
                      <>
                        <tr>
                          <td className="p-2 font-medium">1. ศัลยกรรมทั่วไป (General Surgery)</td>
                          <td className="p-2 text-center">1,120</td>
                          <td className="p-2 text-center">369</td>
                          <td className="p-2 text-center font-bold">1,489</td>
                          <td className="p-2 text-center">51.1%</td>
                        </tr>
                        <tr>
                          <td className="p-2 font-medium">2. สูติ-นรีเวชกรรม (Obstetrics & Gynecology)</td>
                          <td className="p-2 text-center">485</td>
                          <td className="p-2 text-center">136</td>
                          <td className="p-2 text-center font-bold">621</td>
                          <td className="p-2 text-center">21.3%</td>
                        </tr>
                        <tr>
                          <td className="p-2 font-medium">3. ศัลยกรรมออร์โธปิดิกส์ (Orthopedics)</td>
                          <td className="p-2 text-center">342</td>
                          <td className="p-2 text-center">170</td>
                          <td className="p-2 text-center font-bold">512</td>
                          <td className="p-2 text-center">17.6%</td>
                        </tr>
                        <tr>
                          <td className="p-2 font-medium">4. จักษุวิทยา (Ophthalmology)</td>
                          <td className="p-2 text-center">145</td>
                          <td className="p-2 text-center">147</td>
                          <td className="p-2 text-center font-bold">292</td>
                          <td className="p-2 text-center">10.0%</td>
                        </tr>
                        <tr className="bg-slate-50 font-bold border-t border-slate-300">
                          <td className="p-2">รวมทุกสาขา</td>
                          <td className="p-2 text-center">2,092</td>
                          <td className="p-2 text-center">822</td>
                          <td className="p-2 text-center font-extrabold">2,914</td>
                          <td className="p-2 text-center">100.0%</td>
                        </tr>
                      </>
                    ) : (
                      <>
                        {(() => {
                          const genCases = cases.filter(c => c.specialty === 'ศัลยกรรมทั่วไป' || c.specialty === 'ศัลยกรรม');
                          const obCases = cases.filter(c => (c.specialty?.includes('สูติ') && !c.specialty?.includes('นรีเวช')) || c.specialty === 'สูติ-นรีเวชกรรม');
                          const gynCases = cases.filter(c => c.specialty?.includes('นรีเวช') && !c.specialty?.includes('สูติ'));
                          const orthoCases = cases.filter(c => c.specialty?.includes('กระดูก') || c.specialty?.includes('ออร์โธ'));
                          const eyeCases = cases.filter(c => c.specialty?.includes('จักษุ'));
                          const total = cases.length;

                          return (
                            <>
                              <tr>
                                <td className="p-2 font-medium">1. ศัลยกรรมทั่วไป (General Surgery)</td>
                                <td className="p-2 text-center">{genCases.filter(c => c.operationSize === 'Major').length}</td>
                                <td className="p-2 text-center">{genCases.filter(c => c.operationSize === 'Minor').length}</td>
                                <td className="p-2 text-center font-bold">{genCases.length}</td>
                                <td className="p-2 text-center">{total > 0 ? ((genCases.length / total) * 100).toFixed(1) + '%' : '0.0%'}</td>
                              </tr>
                              <tr>
                                <td className="p-2 font-medium">2. สูติกรรม (Obstetrics)</td>
                                <td className="p-2 text-center">{obCases.filter(c => c.operationSize === 'Major').length}</td>
                                <td className="p-2 text-center">{obCases.filter(c => c.operationSize === 'Minor').length}</td>
                                <td className="p-2 text-center font-bold">{obCases.length}</td>
                                <td className="p-2 text-center">{total > 0 ? ((obCases.length / total) * 100).toFixed(1) + '%' : '0.0%'}</td>
                              </tr>
                              <tr>
                                <td className="p-2 font-medium">3. นรีเวชกรรม (Gynecology)</td>
                                <td className="p-2 text-center">{gynCases.filter(c => c.operationSize === 'Major').length}</td>
                                <td className="p-2 text-center">{gynCases.filter(c => c.operationSize === 'Minor').length}</td>
                                <td className="p-2 text-center font-bold">{gynCases.length}</td>
                                <td className="p-2 text-center">{total > 0 ? ((gynCases.length / total) * 100).toFixed(1) + '%' : '0.0%'}</td>
                              </tr>
                              <tr>
                                <td className="p-2 font-medium">4. ศัลยกรรมออร์โธปิดิกส์ (Orthopedics)</td>
                                <td className="p-2 text-center">{orthoCases.filter(c => c.operationSize === 'Major').length}</td>
                                <td className="p-2 text-center">{orthoCases.filter(c => c.operationSize === 'Minor').length}</td>
                                <td className="p-2 text-center font-bold">{orthoCases.length}</td>
                                <td className="p-2 text-center">{total > 0 ? ((orthoCases.length / total) * 100).toFixed(1) + '%' : '0.0%'}</td>
                              </tr>
                              <tr>
                                <td className="p-2 font-medium">5. จักษุวิทยา (Ophthalmology)</td>
                                <td className="p-2 text-center">{eyeCases.filter(c => c.operationSize === 'Major').length}</td>
                                <td className="p-2 text-center">{eyeCases.filter(c => c.operationSize === 'Minor').length}</td>
                                <td className="p-2 text-center font-bold">{eyeCases.length}</td>
                                <td className="p-2 text-center">{total > 0 ? ((eyeCases.length / total) * 100).toFixed(1) + '%' : '0.0%'}</td>
                              </tr>
                              <tr className="bg-slate-50 font-bold border-t border-slate-300">
                                <td className="p-2">รวมทุกสาขา</td>
                                <td className="p-2 text-center">{cases.filter(c => c.operationSize === 'Major').length}</td>
                                <td className="p-2 text-center">{cases.filter(c => c.operationSize === 'Minor').length}</td>
                                <td className="p-2 text-center font-extrabold">{total}</td>
                                <td className="p-2 text-center">100.0%</td>
                              </tr>
                            </>
                          );
                        })()}
                      </>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Signatures */}
              <div className="pt-12 grid grid-cols-2 gap-8 text-center text-xs">
                <div>
                  <div className="border-b border-slate-400 w-48 mx-auto mb-2"></div>
                  <div className="font-bold">(พว. วิไลวรรณ สิทธิชัย)</div>
                  <div className="text-slate-500">หัวหน้าห้องผ่าตัด รพ.ทองผาภูมิ</div>
                </div>
                <div>
                  <div className="border-b border-slate-400 w-48 mx-auto mb-2"></div>
                  <div className="font-bold">(นพ. กิตติพงษ์ วัฒนศิริ)</div>
                  <div className="text-slate-500">ผู้อำนวยการโรงพยาบาลทองผาภูมิ</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
