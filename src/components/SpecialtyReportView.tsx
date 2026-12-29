import React, { useState, useMemo } from 'react';
import { useOR } from '../context/ORContext';
import { 
  OFFICIAL_SPECIALTY_2569, 
  SPECIALTY_TOTALS_2569, 
  MONTHS_THAI,
  getFiscalMonthIdx 
} from '../data/officialReportData2569';
import { Network, Activity, Layers, PieChart, Users, ChevronRight, FileSpreadsheet, Printer, Calendar } from 'lucide-react';

export const SpecialtyReportView: React.FC = () => {
  const { cases, specialtiesList } = useOR();
  const [selectedFiscalYear, setSelectedFiscalYear] = useState<'2570' | '2569'>('2570');
  const [activeTabMode, setActiveTabMode] = useState<'matrixTable' | 'analyticsCards'>('matrixTable');

  // Dynamic 2570 Specialty stats calculated from recorded cases & linked specialty templates
  const specialty2570Data = useMemo(() => {
    const normalize = (val?: string) => (val || '').trim().toLowerCase();

    const coreSpecs: Array<{
      name: string;
      isCustom?: boolean;
      filter: (c: any) => boolean;
    }> = [
      {
        name: 'ศัลยกรรมทั่วไป (General Surgery)',
        filter: (c: any) => {
          const s = normalize(c.specialty);
          return s === 'ศัลยกรรมทั่วไป' || s === 'ศัลยกรรม' || s === 'general surgery' || c.procedureType === 'General';
        }
      },
      {
        name: 'สูติกรรม (Obstetrics)',
        filter: (c: any) => {
          const s = normalize(c.specialty);
          return (s.includes('สูติ') && !s.includes('นรีเวช')) || s === 'สูติ-นรีเวชกรรม' || s === 'สูตินรีเวช' || c.procedureType === 'Obstetric';
        }
      },
      {
        name: 'นรีเวชกรรม (Gynecology)',
        filter: (c: any) => {
          const s = normalize(c.specialty);
          return (s.includes('นรีเวช') && !s.includes('สูติ')) || c.procedureType === 'Gynecology';
        }
      },
      {
        name: 'ศัลยกรรมกระดูกและข้อ (Orthopedics)',
        filter: (c: any) => {
          const s = normalize(c.specialty);
          return s.includes('กระดูก') || s.includes('ออร์โธ') || c.procedureType === 'Orthopedic';
        }
      },
      {
        name: 'จักษุ (Eye)',
        filter: (c: any) => {
          const s = normalize(c.specialty);
          return s.includes('จักษุ') || s === 'eye' || c.procedureType === 'Eye';
        }
      },
      {
        name: 'ทันตกรรม/อื่นๆ (Dental & Others)',
        filter: (c: any) => {
          const s = normalize(c.specialty);
          return (
            s.includes('ทันตกรรม') ||
            s === 'ent' ||
            s === 'อื่นๆ' ||
            s === 'อื่น ๆ' ||
            c.procedureType === 'Dental' ||
            c.procedureType === 'Other'
          );
        }
      }
    ];

    const matchesAnyCore = (specName: string) => {
      const dummyCase = { specialty: specName };
      return coreSpecs.some(sp => sp.filter(dummyCase));
    };

    // Collect any additional custom specialties from user-saved templates (specialtiesList) or recorded cases
    const customSpecNames: string[] = [];
    const seenCustom = new Set<string>();

    const registerCustomIfNew = (rawName?: string) => {
      const trimmed = (rawName || '').trim();
      if (!trimmed) return;
      const lower = trimmed.toLowerCase();
      if (matchesAnyCore(trimmed) || seenCustom.has(lower)) return;
      seenCustom.add(lower);
      customSpecNames.push(trimmed);
    };

    specialtiesList.forEach(registerCustomIfNew);
    cases.forEach(c => registerCustomIfNew(c.specialty));

    const specs = [
      ...coreSpecs,
      ...customSpecNames.map(customName => ({
        name: customName,
        isCustom: true,
        filter: (c: any) => normalize(c.specialty) === customName.toLowerCase()
      }))
    ];

    const totalCases = cases.length;

    const list = specs.map(sp => {
      const spCases = cases.filter(sp.filter);
      const major = Array(12).fill(0);
      const minor = Array(12).fill(0);

      spCases.forEach(c => {
        const mIdx = getFiscalMonthIdx(c.date);
        if (mIdx >= 0 && mIdx < 12) {
          if (c.operationSize === 'Major') major[mIdx]++;
          else minor[mIdx]++;
        }
      });

      const majorTotal = major.reduce((a, b) => a + b, 0);
      const minorTotal = minor.reduce((a, b) => a + b, 0);
      const grandTotal = majorTotal + minorTotal;
      const percent = totalCases > 0 ? ((grandTotal / totalCases) * 100).toFixed(1) : '0.0';

      return {
        name: sp.name,
        isCustom: Boolean(sp.isCustom),
        major,
        majorTotal,
        minor,
        minorTotal,
        grandTotal,
        percent
      };
    });

    // Totals across all specs
    const majorMonthly = Array(12).fill(0);
    const minorMonthly = Array(12).fill(0);
    list.forEach(item => {
      item.major.forEach((v, i) => { majorMonthly[i] += v; });
      item.minor.forEach((v, i) => { minorMonthly[i] += v; });
    });
    const majorTotal = majorMonthly.reduce((a, b) => a + b, 0);
    const minorTotal = minorMonthly.reduce((a, b) => a + b, 0);
    const grandTotal = majorTotal + minorTotal;

    return {
      rows: list,
      totals: {
        majorMonthly,
        majorTotal,
        minorMonthly,
        minorTotal,
        grandTotal
      }
    };
  }, [cases, specialtiesList]);

  const activeSpecialties = selectedFiscalYear === '2570' ? specialty2570Data.rows : OFFICIAL_SPECIALTY_2569;
  const activeTotals = selectedFiscalYear === '2570' ? specialty2570Data.totals : SPECIALTY_TOTALS_2569;

  return (
    <div className="flex-1 p-4 lg:p-7 space-y-6 overflow-y-auto min-h-screen text-slate-800">
      {/* Header */}
      <div className="rounded-3xl p-5 lg:p-6 shadow-xs border border-[#cbe4d0] bg-gradient-to-r from-[#eef8f1] via-[#f7fbf8] to-[#e7f5eb] flex flex-wrap items-center justify-between gap-4 relative overflow-hidden">
        <div className="absolute -top-12 -right-12 w-48 h-48 bg-gradient-to-br from-[#84e09e]/20 to-[#a3ecc0]/20 rounded-full blur-3xl pointer-events-none" />

        <div className="flex items-center gap-4 relative z-10">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#44ab5d] via-[#52be6c] to-[#60cb79] text-white flex items-center justify-center shadow-lg shadow-[#44ab5d]/25 ring-2 ring-white/60">
            <Network className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#dcf2e1] text-[#1c602d] border border-[#b4dfbe] font-mono">
                {activeSpecialties.length} สาขาการแพทย์
              </span>
              <span className="text-[11px] text-[#3d6945] hidden sm:inline font-medium">
                • รพ.ทองผาภูมิ
              </span>
            </div>
            <h1 className="text-xl lg:text-2xl font-black tracking-tight text-[#13371c] font-display mt-0.5">
              การผ่าตัดแยกตามสาขา ประจำปีงบประมาณ {selectedFiscalYear}
            </h1>
            <p className="text-xs text-[#3b6645] mt-0.5 font-medium">
              โรงพยาบาลทองผาภูมิ • ข้อมูลผ่าตัดใหญ่และผ่าตัดเล็ก แยกรายเดือน ({selectedFiscalYear === '2570' ? '1 ต.ค. 2569 - 30 ก.ย. 2570 เชื่อมต่อสาขาจากข้อมูลผู้ป่วยและเทมเพลตอัตโนมัติ' : '1 ต.ค. 2568 - 30 ก.ย. 2569 รวม 2,914 หัตถการ'})
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 relative z-10">
          {/* Year Switcher */}
          <div className="flex items-center bg-white/90 dark:bg-slate-800 rounded-xl p-1 border border-slate-200 dark:border-slate-700 shadow-xs">
            <button
              onClick={() => setSelectedFiscalYear('2570')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                selectedFiscalYear === '2570'
                  ? 'bg-[#1b4d27] text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>ปี 2570 (ปัจจุบัน)</span>
            </button>
            <button
              onClick={() => setSelectedFiscalYear('2569')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                selectedFiscalYear === '2569'
                  ? 'bg-[#1b4d27] text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <span>ปี 2569 (ประวัติ)</span>
            </button>
          </div>

          <button
            onClick={() => setActiveTabMode(activeTabMode === 'matrixTable' ? 'analyticsCards' : 'matrixTable')}
            className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white/90 dark:bg-slate-800 text-xs font-bold hover:bg-slate-50 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-200 transition-all shadow-xs"
          >
            {activeTabMode === 'matrixTable' ? 'สลับดูมุมมองการ์ด' : 'สลับดูตารางมาตรฐาน'}
          </button>
        </div>
      </div>

      {/* KPI Cards across Specialties */}
      <div className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 ${activeSpecialties.length >= 6 ? 'xl:grid-cols-6' : 'xl:grid-cols-5'} gap-3.5 text-xs`}>
        {activeSpecialties.map((spec) => {
          let accentGradient = 'from-teal-500 to-cyan-500';
          if (spec.name.includes('สูติ')) accentGradient = 'from-rose-500 to-amber-500';
          if (spec.name.includes('นรีเวช')) accentGradient = 'from-fuchsia-500 to-pink-500';
          if (spec.name.includes('ออร์โธ') || spec.name.includes('กระดูก')) accentGradient = 'from-sky-500 to-indigo-500';
          if (spec.name.includes('จักษุ')) accentGradient = 'from-purple-500 to-violet-500';

          return (
            <div
              key={spec.name}
              className="modern-glass-card rounded-2xl p-4.5 shadow-xs border border-slate-200/80 dark:border-slate-800 space-y-2 relative overflow-hidden group hover:border-cyan-500/40 transition-all"
            >
              <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${accentGradient}`} />
              <div className="flex items-center justify-between font-bold text-slate-800 dark:text-slate-200">
                <span className="truncate pr-1">{spec.name}</span>
                <span className="px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 font-num font-bold text-[11px] border border-cyan-500/20">
                  {spec.percent}%
                </span>
              </div>
              <div className="text-2xl font-extrabold text-slate-900 dark:text-white font-num tracking-tight">
                {spec.grandTotal.toLocaleString()}{' '}
                <span className="text-xs font-normal text-slate-400">เคส</span>
              </div>
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex justify-between text-[11px] text-slate-500">
                <span>ใหญ่: <strong className="font-num text-indigo-600 dark:text-indigo-400 font-bold">{spec.majorTotal}</strong></span>
                <span>เล็ก: <strong className="font-num text-teal-600 dark:text-teal-400 font-bold">{spec.minorTotal}</strong></span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Main Table: Exact Page 2 Replication */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xs border border-slate-200/80 dark:border-slate-800 overflow-hidden space-y-2">
        <div className="p-4 bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div>
            <h2 className="font-bold text-slate-900 dark:text-white text-sm">
              ตารางข้อมูลการผ่าตัดแยกตามสาขา ปีงบประมาณ {selectedFiscalYear} (โรงพยาบาลทองผาภูมิ)
            </h2>
            <p className="text-[11px] text-slate-500">
              {selectedFiscalYear === '2570'
                ? 'แสดงสถิติผ่าตัดใหญ่ และผ่าตัดเล็ก รายเดือน (ต.ค. 2569 - ก.ย. 2570) ประมวลผลจากเคสจริงในระบบ'
                : 'แสดงสถิติผ่าตัดใหญ่ และผ่าตัดเล็ก รายเดือน (ต.ค. 2568 - ก.ย. 2569) รวมทั้งปี และสัดส่วนร้อยละ'}
            </p>
          </div>
          <span className="font-mono text-xs font-bold text-sky-600 dark:text-sky-400">
            Total {activeTotals.grandTotal.toLocaleString()} Cases
          </span>
        </div>

        <div className="overflow-x-auto p-2">
          <table className="w-full text-center border-collapse border border-slate-200 dark:border-slate-700 text-xs">
            <thead>
              {/* Header Level 1 */}
              <tr className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold border-b border-slate-200 dark:border-slate-700">
                <th rowSpan={2} className="py-2.5 px-3 border-r border-slate-200 dark:border-slate-700 text-left min-w-[130px]">
                  สาขา
                </th>
                <th colSpan={13} className="py-2 px-2 border-r border-slate-200 dark:border-slate-700 bg-indigo-50/70 dark:bg-indigo-950/40 text-indigo-900 dark:text-indigo-200 font-bold">
                  ผ่าตัดใหญ่
                </th>
                <th colSpan={13} className="py-2 px-2 border-r border-slate-200 dark:border-slate-700 bg-teal-50/70 dark:bg-teal-950/40 text-teal-900 dark:text-teal-200 font-bold">
                  ผ่าตัดเล็ก
                </th>
                <th rowSpan={2} className="py-2.5 px-3 border-r border-slate-200 dark:border-slate-700 bg-sky-100 dark:bg-sky-950 text-sky-900 dark:text-sky-200 font-extrabold min-w-[70px]">
                  รวม
                </th>
                <th rowSpan={2} className="py-2.5 px-2 bg-sky-100 dark:bg-sky-950 text-sky-900 dark:text-sky-200 font-extrabold min-w-[65px]">
                  ร้อยละ
                </th>
              </tr>

              {/* Header Level 2: 12 months for Major & 12 months for Minor */}
              <tr className="bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 text-[10px] font-semibold border-b border-slate-200 dark:border-slate-700">
                {MONTHS_THAI.map(m => (
                  <th key={`major-${m}`} className="p-1 border-r border-slate-200 dark:border-slate-700 min-w-[32px]">{m}</th>
                ))}
                <th className="p-1 border-r border-slate-200 dark:border-slate-700 bg-indigo-100/60 dark:bg-indigo-950 font-bold min-w-[42px]">รวม</th>

                {MONTHS_THAI.map(m => (
                  <th key={`minor-${m}`} className="p-1 border-r border-slate-200 dark:border-slate-700 min-w-[32px]">{m}</th>
                ))}
                <th className="p-1 border-r border-slate-200 dark:border-slate-700 bg-teal-100/60 dark:bg-teal-950 font-bold min-w-[42px]">รวม</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-[11px]">
              {activeSpecialties.map((row) => (
                <tr key={row.name} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
                  <td className="py-2.5 px-3 border-r border-slate-200 dark:border-slate-700 text-left font-bold text-slate-800 dark:text-slate-200">
                    {row.name}
                  </td>

                  {/* 12 Months Major */}
                  {row.major.map((val, idx) => (
                    <td key={idx} className="p-1 border-r border-slate-200 dark:border-slate-700 font-mono">
                      {val}
                    </td>
                  ))}
                  <td className="p-1 border-r border-slate-200 dark:border-slate-700 font-mono font-bold bg-indigo-50/40 dark:bg-indigo-950/30 text-indigo-700 dark:text-indigo-300">
                    {row.majorTotal}
                  </td>

                  {/* 12 Months Minor */}
                  {row.minor.map((val, idx) => (
                    <td key={idx} className="p-1 border-r border-slate-200 dark:border-slate-700 font-mono">
                      {val}
                    </td>
                  ))}
                  <td className="p-1 border-r border-slate-200 dark:border-slate-700 font-mono font-bold bg-teal-50/40 dark:bg-teal-950/30 text-teal-700 dark:text-teal-300">
                    {row.minorTotal}
                  </td>

                  {/* Grand Total & Percent */}
                  <td className="py-2.5 px-2 border-r border-slate-200 dark:border-slate-700 font-mono font-extrabold bg-sky-50 dark:bg-sky-950/40 text-sky-800 dark:text-sky-200">
                    {row.grandTotal.toLocaleString()}
                  </td>
                  <td className="py-2.5 px-2 font-mono font-bold bg-sky-50 dark:bg-sky-950/40 text-slate-700 dark:text-slate-300">
                    {row.percent}%
                  </td>
                </tr>
              ))}

              {/* Total Row matching Page 2 */}
              <tr className="bg-sky-100/60 dark:bg-sky-950/80 font-bold border-t-2 border-slate-300 dark:border-slate-600 text-[11px]">
                <td className="py-2.5 px-3 border-r border-slate-200 dark:border-slate-700 text-left font-extrabold text-sky-900 dark:text-sky-200">
                  รวม
                </td>

                {activeTotals.majorMonthly.map((val, idx) => (
                  <td key={idx} className="p-1 border-r border-slate-200 dark:border-slate-700 font-mono font-bold">
                    {val}
                  </td>
                ))}
                <td className="p-1 border-r border-slate-200 dark:border-slate-700 font-mono font-extrabold text-indigo-800 dark:text-indigo-200">
                  {activeTotals.majorTotal.toLocaleString()}
                </td>

                {activeTotals.minorMonthly.map((val, idx) => (
                  <td key={idx} className="p-1 border-r border-slate-200 dark:border-slate-700 font-mono font-bold">
                    {val}
                  </td>
                ))}
                <td className="p-1 border-r border-slate-200 dark:border-slate-700 font-mono font-extrabold text-teal-800 dark:text-teal-200">
                  {activeTotals.minorTotal.toLocaleString()}
                </td>

                <td className="py-2.5 px-2 border-r border-slate-200 dark:border-slate-700 font-mono font-extrabold text-sky-900 dark:text-sky-100 text-xs">
                  {activeTotals.grandTotal.toLocaleString()}
                </td>
                <td className="py-2.5 px-2 font-mono font-extrabold text-slate-900 dark:text-white">
                  100%
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
