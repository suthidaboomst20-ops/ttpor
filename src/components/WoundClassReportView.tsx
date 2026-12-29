import React, { useState, useMemo } from 'react';
import { useOR } from '../context/ORContext';
import { OFFICIAL_WOUND_2569, MONTHS_FULL_THAI, getFiscalMonthIdx } from '../data/officialReportData2569';
import { Layers, ShieldCheck, AlertCircle, Users, FileSpreadsheet, CheckCircle2, Calendar } from 'lucide-react';

export const WoundClassReportView: React.FC = () => {
  const { cases } = useOR();
  const [selectedFiscalYear, setSelectedFiscalYear] = useState<'2570' | '2569'>('2570');
  const [filterQuarter, setFilterQuarter] = useState<string>('all');

  // Dynamic 2570 Wound & SSI stats
  const wound2570Data = useMemo(() => {
    const monthlyData = MONTHS_FULL_THAI.map((mName, idx) => {
      const monthCases = cases.filter(c => getFiscalMonthIdx(c.date) === idx);
      
      const cleanCases = monthCases.filter(c => c.woundClass === 'I Clean');
      const cleanSSICases = cleanCases.filter(c => c.followUp?.ssiResult && c.followUp.ssiResult !== 'ไม่พบการติดเชื้อ');

      const cleanContamCases = monthCases.filter(c => c.woundClass === 'II Clean contaminated');
      const cleanContamSSICases = cleanContamCases.filter(c => c.followUp?.ssiResult && c.followUp.ssiResult !== 'ไม่พบการติดเชื้อ');

      const contamCases = monthCases.filter(c => c.woundClass === 'III Contaminated');
      const contamSSICases = contamCases.filter(c => c.followUp?.ssiResult && c.followUp.ssiResult !== 'ไม่พบการติดเชื้อ');

      const dirtyCases = monthCases.filter(c => c.woundClass === 'IV Dirty');
      const dirtySSICases = dirtyCases.filter(c => c.followUp?.ssiResult && c.followUp.ssiResult !== 'ไม่พบการติดเชื้อ');

      const totalCases = monthCases.length;
      const totalSsi = cleanSSICases.length + cleanContamSSICases.length + contamSSICases.length + dirtySSICases.length;

      const ssiCases = monthCases.filter(c => c.followUp?.ssiResult && c.followUp.ssiResult !== 'ไม่พบการติดเชื้อ');
      const caseNotes = ssiCases.length > 0 
        ? ssiCases.map(c => `${c.patientName || c.hn}: ${c.operations.map(op => op.procedureName).join(', ') || 'ผ่าตัด'}`).join(', ')
        : '-';

      return {
        month: mName,
        clean: { total: cleanCases.length, ssi: cleanSSICases.length },
        cleanContam: { total: cleanContamCases.length, ssi: cleanContamSSICases.length },
        contam: { total: contamCases.length, ssi: contamSSICases.length },
        dirty: { total: dirtyCases.length, ssi: dirtySSICases.length },
        totalCases,
        totalSsi,
        caseNotes,
        isQuarterSummary: false,
        isGrandTotal: false
      };
    });

    const grandClean = {
      total: monthlyData.reduce((s, m) => s + m.clean.total, 0),
      ssi: monthlyData.reduce((s, m) => s + m.clean.ssi, 0)
    };
    const grandCleanContam = {
      total: monthlyData.reduce((s, m) => s + m.cleanContam.total, 0),
      ssi: monthlyData.reduce((s, m) => s + m.cleanContam.ssi, 0)
    };
    const grandContam = {
      total: monthlyData.reduce((s, m) => s + m.contam.total, 0),
      ssi: monthlyData.reduce((s, m) => s + m.contam.ssi, 0)
    };
    const grandDirty = {
      total: monthlyData.reduce((s, m) => s + m.dirty.total, 0),
      ssi: monthlyData.reduce((s, m) => s + m.dirty.ssi, 0)
    };
    const totalCasesAll = monthlyData.reduce((s, m) => s + m.totalCases, 0);
    const totalSsiAll = monthlyData.reduce((s, m) => s + m.totalSsi, 0);

    const grandTotalRow = {
      month: 'รวมทั้งปีงบประมาณ 2570',
      clean: grandClean,
      cleanContam: grandCleanContam,
      contam: grandContam,
      dirty: grandDirty,
      totalCases: totalCasesAll,
      totalSsi: totalSsiAll,
      caseNotes: totalSsiAll > 0 ? `พบติดเชื้อรวม ${totalSsiAll} เคส` : 'ไม่พบการติดเชื้อในรอบปี',
      isQuarterSummary: false,
      isGrandTotal: true
    };

    return {
      monthlyRows: monthlyData,
      grandTotalRow
    };
  }, [cases]);

  const grandTotalRow = selectedFiscalYear === '2570' 
    ? wound2570Data.grandTotalRow 
    : OFFICIAL_WOUND_2569.find(r => r.isGrandTotal);

  const activeRows = selectedFiscalYear === '2570'
    ? [...wound2570Data.monthlyRows, wound2570Data.grandTotalRow]
    : OFFICIAL_WOUND_2569;

  return (
    <div className="flex-1 p-4 lg:p-7 space-y-6 overflow-y-auto min-h-screen text-slate-800">
      {/* Header */}
      <div className="rounded-3xl p-5 lg:p-6 shadow-xs border border-[#cbe4d0] bg-gradient-to-r from-[#eef8f1] via-[#f7fbf8] to-[#e7f5eb] flex flex-wrap items-center justify-between gap-4 relative overflow-hidden">
        <div className="absolute -top-12 -right-12 w-48 h-48 bg-gradient-to-br from-[#84e09e]/20 to-[#a3ecc0]/20 rounded-full blur-3xl pointer-events-none" />

        <div className="flex items-center gap-4 relative z-10">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#44ab5d] via-[#52be6c] to-[#60cb79] text-white flex items-center justify-center shadow-lg shadow-[#44ab5d]/25 ring-2 ring-white/60">
            <Layers className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#dcf2e1] text-[#1c602d] border border-[#b4dfbe] font-mono">
                CDC / WHO Wound Standards
              </span>
              <span className="text-[11px] text-[#3d6945] hidden sm:inline font-medium">
                • รพ.ทองผาภูมิ
              </span>
            </div>
            <h1 className="text-xl lg:text-2xl font-black tracking-tight text-[#13371c] font-display mt-0.5">
              รายงานประเภทแผลผ่าตัด & อัตราการติดเชื้อ (SSI Surveillance) ปี {selectedFiscalYear}
            </h1>
            <p className="text-xs text-[#3b6645] mt-0.5 font-medium">
              โรงพยาบาลทองผาภูมิ • ข้อมูลจำแนกตามประเภทแผล Clean, Clean-Contaminated, Contaminated, Dirty ({selectedFiscalYear === '2570' ? '1 ต.ค. 2569 - 30 ก.ย. 2570 ระบบพร้อมใช้งาน' : '1 ต.ค. 2568 - 30 ก.ย. 2569 รวม 2,914 เคส'})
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

          <select
            value={filterQuarter}
            onChange={e => setFilterQuarter(e.target.value)}
            className="px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white/90 dark:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500 shadow-xs"
          >
            <option value="all">แสดงทั้งหมด 12 เดือน</option>
            <option value="q1">เฉพาะไตรมาส 1 (ต.ค. - ธ.ค.)</option>
            <option value="q2">เฉพาะไตรมาส 2 (ม.ค. - มี.ค.)</option>
            <option value="q3">เฉพาะไตรมาส 3 (เม.ย. - มิ.ย.)</option>
            <option value="q4">เฉพาะไตรมาส 4 (ก.ค. - ก.ย.)</option>
          </select>
        </div>
      </div>

      {/* 4 Cards for 4 Wound Classes from Page 3 totals */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
        {/* Clean */}
        <div className="modern-glass-card rounded-2xl p-5 shadow-xs border border-slate-200/80 dark:border-slate-800 space-y-2 relative overflow-hidden group hover:border-emerald-500/40 transition-all">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-500 to-teal-400" />
          <div className="flex items-center justify-between font-bold text-emerald-800 dark:text-emerald-300">
            <span>Class I: Clean (แผลสะอาด)</span>
            <span className="text-xs font-num font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20">
              SSI {grandTotalRow?.clean?.total ? ((grandTotalRow.clean.ssi / grandTotalRow.clean.total) * 100).toFixed(2) : '0.00'}%
            </span>
          </div>
          <div className="text-2xl font-extrabold text-slate-900 dark:text-white font-num tracking-tight">
            {(grandTotalRow?.clean?.total ?? 0).toLocaleString()} <span className="text-xs font-normal text-slate-500">เคส</span>
          </div>
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex justify-between text-[11px] text-slate-500">
            <span>ติดเชื้อจริง: <strong className="font-num text-amber-600 dark:text-amber-400">{grandTotalRow?.clean?.ssi ?? 0} เคส</strong></span>
            <span>เกณฑ์: <strong>&lt; 2.0%</strong></span>
          </div>
        </div>

        {/* Clean Contaminated */}
        <div className="modern-glass-card rounded-2xl p-5 shadow-xs border border-slate-200/80 dark:border-slate-800 space-y-2 relative overflow-hidden group hover:border-sky-500/40 transition-all">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-sky-500 to-cyan-400" />
          <div className="flex items-center justify-between font-bold text-sky-800 dark:text-sky-300">
            <span>Class II: Clean Contaminated</span>
            <span className="text-xs font-num font-bold px-2 py-0.5 rounded-full bg-sky-500/10 text-sky-700 dark:text-sky-300 border border-sky-500/20">
              SSI {grandTotalRow?.cleanContam?.total ? ((grandTotalRow.cleanContam.ssi / grandTotalRow.cleanContam.total) * 100).toFixed(2) : '0.00'}%
            </span>
          </div>
          <div className="text-2xl font-extrabold text-slate-900 dark:text-white font-num tracking-tight">
            {(grandTotalRow?.cleanContam?.total ?? 0).toLocaleString()} <span className="text-xs font-normal text-slate-500">เคส</span>
          </div>
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex justify-between text-[11px] text-slate-500">
            <span>ติดเชื้อจริง: <strong className="font-num text-amber-600 dark:text-amber-400">{grandTotalRow?.cleanContam?.ssi ?? 0} เคส</strong></span>
            <span>เกณฑ์: <strong>3.0% - 5.0%</strong></span>
          </div>
        </div>

        {/* Contaminated */}
        <div className="modern-glass-card rounded-2xl p-5 shadow-xs border border-slate-200/80 dark:border-slate-800 space-y-2 relative overflow-hidden group hover:border-amber-500/40 transition-all">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-amber-500 to-orange-400" />
          <div className="flex items-center justify-between font-bold text-amber-800 dark:text-amber-300">
            <span>Class III: Contaminated</span>
            <span className="text-xs font-num font-bold px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/20">
              SSI {grandTotalRow?.contam?.total ? ((grandTotalRow.contam.ssi / grandTotalRow.contam.total) * 100).toFixed(2) : '0.00'}%
            </span>
          </div>
          <div className="text-2xl font-extrabold text-slate-900 dark:text-white font-num tracking-tight">
            {(grandTotalRow?.contam?.total ?? 0).toLocaleString()} <span className="text-xs font-normal text-slate-500">เคส</span>
          </div>
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex justify-between text-[11px] text-slate-500">
            <span>ติดเชื้อจริง: <strong className="font-num text-rose-600 dark:text-rose-400">{grandTotalRow?.contam?.ssi ?? 0} เคส</strong></span>
            <span>เกณฑ์: <strong>8.0% - 15.0%</strong></span>
          </div>
        </div>

        {/* Dirty */}
        <div className="modern-glass-card rounded-2xl p-5 shadow-xs border border-slate-200/80 dark:border-slate-800 space-y-2 relative overflow-hidden group hover:border-rose-500/40 transition-all">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-rose-500 to-pink-500" />
          <div className="flex items-center justify-between font-bold text-rose-800 dark:text-rose-300">
            <span>Class IV: Dirty (แผลติดเชื้อ)</span>
            <span className="text-xs font-num font-bold px-2 py-0.5 rounded-full bg-rose-500/10 text-rose-700 dark:text-rose-300 border border-rose-500/20">
              SSI {grandTotalRow?.dirty?.total ? ((grandTotalRow.dirty.ssi / grandTotalRow.dirty.total) * 100).toFixed(2) : '0.00'}%
            </span>
          </div>
          <div className="text-2xl font-extrabold text-slate-900 dark:text-white font-num tracking-tight">
            {(grandTotalRow?.dirty?.total ?? 0).toLocaleString()} <span className="text-xs font-normal text-slate-500">เคส</span>
          </div>
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex justify-between text-[11px] text-slate-500">
            <span>ติดเชื้อจริง: <strong className="font-num text-rose-600 dark:text-rose-400">{grandTotalRow?.dirty?.ssi ?? 0} เคส</strong></span>
            <span>เกณฑ์: <strong>25.0% - 40.0%</strong></span>
          </div>
        </div>
      </div>

      {/* Main Table: Exact Page 3 Replication */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xs border border-slate-200/80 dark:border-slate-800 overflow-hidden space-y-2">
        <div className="p-4 bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div>
            <h2 className="font-bold text-slate-900 dark:text-white text-sm">
              ตารางข้อมูลประเภทแผลผ่าตัดและการติดเชื้อ ปีงบประมาณ {selectedFiscalYear} (รพ.ทองผาภูมิ)
            </h2>
            <p className="text-[11px] text-slate-500">
              {selectedFiscalYear === '2570'
                ? 'แสดงจำนวนเคสผ่าตัดและการเฝ้าระวังการติดเชื้อ (SSI Surveillance) ประจำปี 2570 อัปเดตตามเคสจริง'
                : 'แสดงจำนวนเคสผ่าตัด จำนวนการติดเชื้อ (SSI) รายเดือนและสรุปผลรายไตรมาส พร้อมรายละเอียดเคสที่พบการติดเชื้อ'}
            </p>
          </div>
          <span className="px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 font-bold text-xs">
            อัตราติดเชื้อรวม: {grandTotalRow?.totalCases && grandTotalRow.totalCases > 0 ? (((grandTotalRow.totalSsi || 0) / grandTotalRow.totalCases) * 100).toFixed(2) : (selectedFiscalYear === '2570' ? '0.00' : '0.29')}% ({grandTotalRow?.totalSsi ?? 0} เคส)
          </span>
        </div>

        <div className="overflow-x-auto p-2">
          <table className="w-full text-center border-collapse border border-slate-200 dark:border-slate-700 text-xs">
            <thead>
              {/* Header Level 1 */}
              <tr className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold border-b border-slate-200 dark:border-slate-700">
                <th rowSpan={2} className="py-2.5 px-3 border-r border-slate-200 dark:border-slate-700 text-left min-w-[120px]">
                  เดือน
                </th>
                <th colSpan={2} className="py-2 px-2 border-r border-slate-200 dark:border-slate-700 bg-emerald-50/70 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200">
                  Clean
                </th>
                <th colSpan={2} className="py-2 px-2 border-r border-slate-200 dark:border-slate-700 bg-sky-50/70 dark:bg-sky-950/40 text-sky-900 dark:text-sky-200">
                  Clean Contaminate
                </th>
                <th colSpan={2} className="py-2 px-2 border-r border-slate-200 dark:border-slate-700 bg-amber-50/70 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200">
                  Contaminate
                </th>
                <th colSpan={2} className="py-2 px-2 border-r border-slate-200 dark:border-slate-700 bg-rose-50/70 dark:bg-rose-950/40 text-rose-900 dark:text-rose-200">
                  Dirty
                </th>
                <th colSpan={2} className="py-2 px-2 border-r border-slate-200 dark:border-slate-700 bg-slate-200/70 dark:bg-slate-700 font-extrabold">
                  รวม
                </th>
                <th rowSpan={2} className="py-2 px-3 text-left min-w-[280px]">
                  หมายเหตุ / เคสที่พบการติดเชื้อ (SSI)
                </th>
              </tr>

              {/* Header Level 2 */}
              <tr className="bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 text-[10px] font-semibold border-b border-slate-200 dark:border-slate-700">
                <th className="p-1 border-r border-slate-200 dark:border-slate-700 min-w-[42px]">Total</th>
                <th className="p-1 border-r border-slate-200 dark:border-slate-700 min-w-[36px] text-rose-600">SSI</th>

                <th className="p-1 border-r border-slate-200 dark:border-slate-700 min-w-[42px]">Total</th>
                <th className="p-1 border-r border-slate-200 dark:border-slate-700 min-w-[36px] text-rose-600">SSI</th>

                <th className="p-1 border-r border-slate-200 dark:border-slate-700 min-w-[42px]">Total</th>
                <th className="p-1 border-r border-slate-200 dark:border-slate-700 min-w-[36px] text-rose-600">SSI</th>

                <th className="p-1 border-r border-slate-200 dark:border-slate-700 min-w-[42px]">Total</th>
                <th className="p-1 border-r border-slate-200 dark:border-slate-700 min-w-[36px] text-rose-600">SSI</th>

                <th className="p-1 border-r border-slate-200 dark:border-slate-700 min-w-[45px] font-bold">Total</th>
                <th className="p-1 border-r border-slate-200 dark:border-slate-700 min-w-[38px] font-bold text-rose-600">SSI</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-[11px]">
              {activeRows.map((row: any) => {
                const isQ = row.isQuarterSummary;
                const isGT = row.isGrandTotal;
                const totCases = row.totalCases ?? row.total ?? 0;
                const totSSI = row.totalSsi ?? row.ssiTotal ?? 0;
                const notes = row.caseNotes ?? row.note ?? '';

                return (
                  <tr 
                    key={row.month} 
                    className={`transition-colors ${
                      isGT 
                        ? 'bg-sky-100/70 dark:bg-sky-950 font-bold border-t-2 border-slate-400' 
                        : isQ 
                        ? 'bg-amber-50/60 dark:bg-amber-950/30 font-bold border-t border-b border-amber-200' 
                        : 'hover:bg-slate-50/70 dark:hover:bg-slate-800/40'
                    }`}
                  >
                    <td className={`py-2 px-3 border-r border-slate-200 dark:border-slate-700 text-left ${isQ || isGT ? 'font-extrabold text-slate-900 dark:text-white' : 'font-medium'}`}>
                      {row.month}
                    </td>

                    {/* Clean */}
                    <td className="p-1 border-r border-slate-200 dark:border-slate-700 font-mono">{row.clean?.total ?? 0}</td>
                    <td className={`p-1 border-r border-slate-200 dark:border-slate-700 font-mono font-bold ${(row.clean?.ssi ?? 0) > 0 ? 'text-rose-600 bg-rose-50/60' : 'text-slate-400'}`}>
                      {row.clean?.ssi ?? 0}
                    </td>

                    {/* Clean Contam */}
                    <td className="p-1 border-r border-slate-200 dark:border-slate-700 font-mono">{row.cleanContam?.total ?? 0}</td>
                    <td className={`p-1 border-r border-slate-200 dark:border-slate-700 font-mono font-bold ${(row.cleanContam?.ssi ?? 0) > 0 ? 'text-rose-600 bg-rose-50/60' : 'text-slate-400'}`}>
                      {row.cleanContam?.ssi ?? 0}
                    </td>

                    {/* Contam */}
                    <td className="p-1 border-r border-slate-200 dark:border-slate-700 font-mono">{row.contam?.total ?? 0}</td>
                    <td className={`p-1 border-r border-slate-200 dark:border-slate-700 font-mono font-bold ${(row.contam?.ssi ?? 0) > 0 ? 'text-rose-600 bg-rose-50/60' : 'text-slate-400'}`}>
                      {row.contam?.ssi ?? 0}
                    </td>

                    {/* Dirty */}
                    <td className="p-1 border-r border-slate-200 dark:border-slate-700 font-mono">{row.dirty?.total ?? 0}</td>
                    <td className={`p-1 border-r border-slate-200 dark:border-slate-700 font-mono font-bold ${(row.dirty?.ssi ?? 0) > 0 ? 'text-rose-600 bg-rose-50/60' : 'text-slate-400'}`}>
                      {row.dirty?.ssi ?? 0}
                    </td>

                    {/* รวม */}
                    <td className="p-1 border-r border-slate-200 dark:border-slate-700 font-mono font-bold bg-slate-50 dark:bg-slate-800">
                      {totCases}
                    </td>
                    <td className={`p-1 border-r border-slate-200 dark:border-slate-700 font-mono font-extrabold ${totSSI > 0 ? 'text-rose-600 bg-rose-100/60 dark:bg-rose-950/80' : 'text-slate-400'}`}>
                      {totSSI}
                    </td>

                    {/* หมายเหตุเคสที่ติดเชื้อ */}
                    <td className="p-2 text-left text-[11px] leading-tight text-slate-700 dark:text-slate-300">
                      {notes && notes !== '-' ? (
                        <div className="p-1.5 rounded-lg bg-amber-50/80 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/40 text-amber-900 dark:text-amber-200">
                          {notes}
                        </div>
                      ) : (
                        isGT ? (
                          <div className="font-bold text-sky-800 dark:text-sky-300">
                            {selectedFiscalYear === '2570' 
                              ? (totCases > 0 ? `พบติดเชื้อรวม ${totSSI} เคส จาก ${totCases} เคส` : 'ระบบพร้อมบันทึกเคสใหม่')
                              : 'อัตราการติดเชื้อ Clean: 0.34%, Clean Contam: 0.1%, Contam: 5.8%, Dirty: 0.27% (รวม 0.29%)'}
                          </div>
                        ) : '-'
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
