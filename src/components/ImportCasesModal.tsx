import React, { useState, useRef } from 'react';
import * as XLSX from 'xlsx';
import { SurgeryCase, WoundClassType, OperationSize, UrgencyType } from '../types/or-types';
import { 
  Upload, 
  FileSpreadsheet, 
  FileText, 
  Download, 
  X, 
  CheckCircle, 
  AlertCircle, 
  Info, 
  ArrowRight,
  Database,
  Trash2
} from 'lucide-react';
import { useOR, generateNextCaseId } from '../context/ORContext';

interface ImportCasesModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImport: (newCases: SurgeryCase[]) => void;
}

const normalizeImportedDate = (rawVal: any, fallbackIso: string): string => {
  if (rawVal === undefined || rawVal === null || rawVal === '') return fallbackIso;

  // Handle Excel serial date numbers (e.g., 46300)
  if (typeof rawVal === 'number' && rawVal > 20000 && rawVal < 80000) {
    const utcDays = Math.floor(rawVal - 25569);
    const d = new Date(utcDays * 86400 * 1000);
    if (!isNaN(d.getTime())) {
      const y = d.getUTCFullYear();
      const m = String(d.getUTCMonth() + 1).padStart(2, '0');
      const day = String(d.getUTCDate()).padStart(2, '0');
      return `${y}-${m}-${day}`;
    }
  }

  const str = String(rawVal).trim();
  if (!str) return fallbackIso;

  // Match YYYY-MM-DD or YYYY/MM/DD (CE or Buddhist Era)
  const isoMatch = str.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})/);
  if (isoMatch) {
    let year = parseInt(isoMatch[1], 10);
    if (year >= 2400) year -= 543;
    const month = String(parseInt(isoMatch[2], 10)).padStart(2, '0');
    const day = String(parseInt(isoMatch[3], 10)).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  // Match DD/MM/YYYY or DD-MM-YYYY (Thai date format, CE or Buddhist Era)
  const dmyMatch = str.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{2,4})$/);
  if (dmyMatch) {
    const day = String(parseInt(dmyMatch[1], 10)).padStart(2, '0');
    const month = String(parseInt(dmyMatch[2], 10)).padStart(2, '0');
    let year = parseInt(dmyMatch[3], 10);
    if (year < 100) {
      year = year >= 50 ? 2500 + year - 543 : 2000 + year;
    } else if (year >= 2400) {
      year -= 543;
    }
    return `${year}-${month}-${day}`;
  }

  const parsed = new Date(str);
  if (!isNaN(parsed.getTime())) {
    const y = parsed.getFullYear();
    const m = String(parsed.getMonth() + 1).padStart(2, '0');
    const day = String(parsed.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  return fallbackIso;
};

export const ImportCasesModal: React.FC<ImportCasesModalProps> = ({
  isOpen,
  onClose,
  onImport
}) => {
  const { cases: existingCases } = useOR();
  const [file, setFile] = useState<File | null>(null);
  const [parsedCases, setParsedCases] = useState<SurgeryCase[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  // Clean and normalize parsed rows into valid SurgeryCase objects
  const processRawRows = (rows: any[]) => {
    const validCases: SurgeryCase[] = [];
    const trackingCases: SurgeryCase[] = [...existingCases];
    const now = new Date();

    rows.forEach((row, idx) => {
      // Find values regardless of Thai or English keys
      const getVal = (...keys: string[]): any => {
        for (const k of keys) {
          if (row[k] !== undefined && row[k] !== null && String(row[k]).trim() !== '') {
            return row[k];
          }
        }
        return '';
      };

      const rawHn = String(getVal('hn', 'HN', 'Hospital Number', 'เลขประจำตัวผู้ป่วย')).trim();
      const rawName = String(getVal('patientName', 'ชื่อผู้ป่วย', 'ชื่อ-นามสกุล', 'Name', 'patient')).trim();
      
      // If row has no name or HN, skip empty rows
      if (!rawName && !rawHn) return;

      const fallbackIso = now.toISOString().split('T')[0];
      const caseDate = normalizeImportedDate(getVal('date', 'วันที่', 'วันที่ผ่าตัด', 'Date'), fallbackIso);
      const explicitId = String(getVal('id', 'รหัสเคส', 'Case ID') || '').trim();
      const caseId = explicitId || generateNextCaseId(trackingCases);
      const rawAge = parseInt(String(getVal('age', 'อายุ', 'Age') || '0'), 10) || 0;
      const rawPatientType = (getVal('patientType', 'ประเภทผู้ป่วย', 'Type') || 'IPD') === 'OPD' ? 'OPD' : 'IPD';
      
      const rawServiceTypeStr = String(getVal('patientServiceType', 'serviceType', 'ผู้ป่วยประเภท', 'ประเภทบริการ', 'ประเภทODS/MIS', 'ODS/MIS') || '').toUpperCase();
      let patientServiceType: 'ODS' | 'MIS' | 'General' = 'General';
      if (rawServiceTypeStr.includes('ODS')) {
        patientServiceType = 'ODS';
      } else if (rawServiceTypeStr.includes('MIS')) {
        patientServiceType = 'MIS';
      }
      
      const preOp = String(getVal('preOpDiagnosis', 'วินิจฉัยก่อนผ่าตัด', 'Pre-Op', 'PreOp') || 'Not specified').trim();
      const postOp = String(getVal('postOpDiagnosis', 'วินิจฉัยหลังผ่าตัด', 'Post-Op', 'PostOp') || preOp).trim();
      
      const specialty = String(getVal('specialty', 'สาขา', 'แผนก', 'Specialty') || 'ศัลยกรรมทั่วไป').trim();
      
      const rawSize = String(getVal('operationSize', 'ขนาดผ่าตัด', 'ขนาดการผ่าตัด', 'Size') || 'Major').trim();
      const operationSize: OperationSize = rawSize.toLowerCase().includes('minor') ? 'Minor' : 'Major';

      const rawUrgency = String(getVal('urgency', 'ความเร่งด่วน', 'Urgency') || 'Elective').trim();
      const urgency: UrgencyType = (rawUrgency.toLowerCase().includes('emergency') || rawUrgency.toLowerCase().includes('urgent'))
        ? 'Emergency' 
        : 'Elective';

      const surgeon = String(getVal('surgeon', 'แพทย์ผู้ผ่าตัด', 'ศัลยแพทย์', 'Surgeon') || 'นพ. แพทย์เวรห้องผ่าตัด').trim();
      const scrubNurse = String(getVal('scrubNurse', 'พยาบาลคนที่1', 'พยาบาลคนที่1(Assistant)', 'พยาบาลคนที่ 1 (Assistant)', 'พยาบาลคนที่ 1', 'Assistant', 'พยาบาลส่งเครื่องมือ', 'Scrub') || 'พว. พยาบาลคนที่ 1').trim();
      const circulatingNurse = String(getVal('circulatingNurse', 'พยาบาลคนที่2', 'พยาบาลคนที่2(Scrub)', 'พยาบาลคนที่ 2 (Scrub)', 'พยาบาลคนที่ 2', 'Scrub', 'พยาบาลช่วยรอบนอก', 'Circulate', 'Circulating') || 'พว. พยาบาลคนที่ 2').trim();
      const assistantNurse = String(getVal('assistantNurse', 'พยาบาลคนที่3', 'พยาบาลคนที่3(Circulate)', 'พยาบาลคนที่ 3 (Circulate)', 'พยาบาลคนที่ 3', 'Circulate', 'พยาบาล3') || '').trim();

      const rawWound = String(getVal('woundClass', 'ประเภทแผล', 'Class แผล', 'Wound') || 'I Clean').trim();
      let woundClass: WoundClassType = 'I Clean';
      if (rawWound.includes('II') || rawWound.toLowerCase().includes('contaminated') && !rawWound.includes('III')) {
        woundClass = 'II Clean contaminated';
      } else if (rawWound.includes('III')) {
        woundClass = 'III Contaminated';
      } else if (rawWound.includes('IV') || rawWound.toLowerCase().includes('dirty')) {
        woundClass = 'IV Dirty';
      }

      const procCode = String(getVal('procedureCode', 'รหัสหัตถการ', 'ICD9', 'Code') || '47.09').trim();
      const procName = String(getVal('procedureName', 'หัตถการ', 'การผ่าตัด', 'Operation', 'Procedure') || preOp).trim();

      const benefitScheme = String(getVal('benefitScheme', 'สิทธิการรักษา', 'สิทธิ', 'Benefit') || 'บัตรทอง (สปสช.)').trim();
      const duration = parseInt(String(getVal('surgeryDurationMinutes', 'ระยะเวลาผ่าตัด', 'Duration') || '60'), 10) || 60;

      const surgeryCase: SurgeryCase = {
        id: caseId,
        date: caseDate,
        hn: rawHn || '6600000',
        patientName: rawName || 'ผู้ป่วยไม่ระบุชื่อ',
        age: rawAge,
        patientType: rawPatientType,
        patientServiceType,
        preOpDiagnosis: preOp,
        postOpDiagnosis: postOp,
        specialty,
        operationSize,
        urgency,
        surgeon,
        scrubNurse,
        circulatingNurse,
        assistantNurse,
        operations: [
          {
            id: `op-import-${idx}-${Date.now()}`,
            procedureCode: procCode,
            procedureName: procName,
            note: 'นำเข้าจากไฟล์ข้อมูล'
          }
        ],
        woundClass,
        benefitScheme,
        timing: urgency === 'Emergency' ? 'off_hours' : 'in_hours',
        prepTime: `${caseDate}T08:30`,
        startTime: `${caseDate}T09:00`,
        endTime: `${caseDate}T10:00`,
        exitTime: `${caseDate}T10:20`,
        surgeryDurationMinutes: duration,
        serviceDurationMinutes: duration + 30,
        pathology: { status: 'not_sent' },
        followUp: {
          ssiResult: 'ไม่พบการติดเชื้อ',
          complication: 'ไม่พบภาวะแทรกซ้อน',
          note: 'นำเข้าจากไฟล์ภายนอก'
        },
        createdAt: now.toISOString(),
        updatedAt: now.toISOString(),
        historyLog: [
          {
            timestamp: `${caseDate} ${now.toLocaleTimeString('th-TH')}`,
            action: 'นำเข้าข้อมูลจากไฟล์',
            detail: `นำเข้าจากไฟล์ ${file?.name || 'เอกสารภายนอก'}`
          }
        ]
      };

      validCases.push(surgeryCase);
      trackingCases.push(surgeryCase);
    });

    return validCases;
  };

  // Handle file reading via FileReader + XLSX
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      parseSelectedFile(e.target.files[0]);
    }
  };

  const parseSelectedFile = (selectedFile: File) => {
    setFile(selectedFile);
    setErrorMsg(null);
    setIsProcessing(true);

    const reader = new FileReader();

    if (selectedFile.name.endsWith('.json')) {
      reader.onload = (evt) => {
        try {
          const content = evt.target?.result as string;
          const parsed = JSON.parse(content);
          const rawList = Array.isArray(parsed)
            ? parsed
            : Array.isArray(parsed?.cases)
              ? parsed.cases
              : [parsed];
          const isNativeCaseList =
            rawList.length > 0 &&
            rawList.every(
              (item: any) =>
                item &&
                typeof item === 'object' &&
                typeof item.id === 'string' &&
                Array.isArray(item.operations) &&
                (item.patientName !== undefined || item.hn !== undefined)
            );
          const cases = isNativeCaseList ? (rawList as SurgeryCase[]) : processRawRows(rawList);
          if (cases.length === 0) {
            setErrorMsg('ไม่พบข้อมูลเคสที่ถูกต้องในไฟล์ JSON');
          } else {
            setParsedCases(cases);
          }
        } catch (err: any) {
          setErrorMsg(`เกิดข้อผิดพลาดในการอ่านไฟล์ JSON: ${err.message}`);
        } finally {
          setIsProcessing(false);
        }
      };
      reader.readAsText(selectedFile);
    } else {
      // Excel (.xlsx, .xls) or CSV
      reader.onload = (evt) => {
        try {
          const buffer = evt.target?.result;
          const workbook = XLSX.read(buffer, { type: 'binary' });
          const firstSheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[firstSheetName];
          const rows = XLSX.utils.sheet_to_json(worksheet, { defval: '' });

          if (!rows || rows.length === 0) {
            setErrorMsg('ไม่พบข้อมูลในตาราง หรือตารางว่างเปล่า');
          } else {
            const cases = processRawRows(rows);
            if (cases.length === 0) {
              setErrorMsg('ไม่พบคอลัมน์ที่รองรับ (กรุณาใช้ไฟล์ตัวอย่าง หรือตรวจสอบชื่อคอลัมน์ เช่น HN, ชื่อผู้ป่วย, วันที่, หัตถการ)');
            } else {
              setParsedCases(cases);
            }
          }
        } catch (err: any) {
          setErrorMsg(`เกิดข้อผิดพลาดในการประมวลผลไฟล์: ${err.message}`);
        } finally {
          setIsProcessing(false);
        }
      };
      reader.readAsBinaryString(selectedFile);
    }
  };

  // Drag and drop handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      parseSelectedFile(e.dataTransfer.files[0]);
    }
  };

  // Download Sample Excel Template
  const handleDownloadTemplate = () => {
    const sampleData = [
      {
        'HN': '6608912',
        'ชื่อผู้ป่วย': 'นายสมศักดิ์ มั่นคง',
        'อายุ': 45,
        'ประเภทผู้ป่วย': 'IPD',
        'ผู้ป่วยประเภท': 'ผู้ป่วยประเภททั่วไป',
        'วันที่': '2026-10-15',
        'สาขา': 'ระบบกระดูกและข้อ',
        'วินิจฉัยก่อนผ่าตัด': 'Closed fracture shaft of right femur',
        'วินิจฉัยหลังผ่าตัด': 'Closed fracture shaft of right femur',
        'หัตถการ': 'Open reduction (ORIF - ผ่าตัดจัดกระดูกและยึดโลหะ) : LCP',
        'รหัสหัตถการ': '79.35',
        'ขนาดผ่าตัด': 'Major',
        'ความเร่งด่วน': 'Elective',
        'แพทย์ผู้ผ่าตัด': 'นพ. เอกชัย ปรีชาโชค (ศัลยแพทย์ออร์โธปิดิกส์)',
        'พยาบาลคนที่ 1 (Assistant)': 'พว. สุภาภรณ์ ทิพยรัตน์ (OR-02)',
        'พยาบาลคนที่ 2 (Scrub)': 'พว. อนุชา มิ่งขวัญ (OR-05)',
        'พยาบาลคนที่ 3 (Circulate)': 'พว. รุ่งทิวา สุขประเสริฐ (OR-01)',
        'ประเภทแผล': 'I Clean',
        'สิทธิการรักษา': 'บัตรทอง (สปสช.)',
        'ระยะเวลาผ่าตัด': 90
      },
      {
        'HN': '6609144',
        'ชื่อผู้ป่วย': 'นางสาวพิมลวรรณ สุขสำราญ',
        'อายุ': 29,
        'ประเภทผู้ป่วย': 'IPD',
        'ผู้ป่วยประเภท': 'ผู้ป่วยประเภท ODS',
        'วันที่': '2026-10-16',
        'สาขา': 'สูติกรรม',
        'วินิจฉัยก่อนผ่าตัด': 'Previous cesarean section in labor',
        'วินิจฉัยหลังผ่าตัด': 'Previous cesarean section with successful repeat C/S',
        'หัตถการ': 'Cesarean Section (C/S - ผ่าตัดคลอด) : C/S c TR (ผ่าคลอดพร้อมทำหมัน)',
        'รหัสหัตถการ': '74.1',
        'ขนาดผ่าตัด': 'Major',
        'ความเร่งด่วน': 'Emergency',
        'แพทย์ผู้ผ่าตัด': 'พญ. ศศิธร พิชญพงศ์ (สูตินรีแพทย์)',
        'พยาบาลคนที่ 1 (Assistant)': 'พว. วาสนา รัตนโชติ (OR-03)',
        'พยาบาลคนที่ 2 (Scrub)': 'พว. จิราพร บุญสว่าง (OR-04)',
        'พยาบาลคนที่ 3 (Circulate)': '',
        'ประเภทแผล': 'II Clean contaminated',
        'สิทธิการรักษา': 'ประกันสังคม',
        'ระยะเวลาผ่าตัด': 50
      },
      {
        'HN': '6609388',
        'ชื่อผู้ป่วย': 'นายวีระพล สว่างวงศ์',
        'อายุ': 38,
        'ประเภทผู้ป่วย': 'IPD',
        'ผู้ป่วยประเภท': 'ผู้ป่วยประเภท MIS',
        'วันที่': '2026-10-17',
        'สาขา': 'ศัลยกรรมทั่วไป',
        'วินิจฉัยก่อนผ่าตัด': 'Acute appendicitis',
        'วินิจฉัยหลังผ่าตัด': 'Acute suppurative appendicitis',
        'หัตถการ': 'Appendectomy : Laparoscopic',
        'รหัสหัตถการ': '47.01',
        'ขนาดผ่าตัด': 'Major',
        'ความเร่งด่วน': 'Emergency',
        'แพทย์ผู้ผ่าตัด': 'นพ. กิตติพงษ์ วัฒนศิริ (ศัลยแพทย์)',
        'พยาบาลคนที่ 1 (Assistant)': 'พว. รุ่งทิวา สุขประเสริฐ (OR-01)',
        'พยาบาลคนที่ 2 (Scrub)': 'พว. สุภาภรณ์ ทิพยรัตน์ (OR-02)',
        'พยาบาลคนที่ 3 (Circulate)': 'พว. อนุชา มิ่งขวัญ (OR-05)',
        'ประเภทแผล': 'II Clean contaminated',
        'สิทธิการรักษา': 'บัตรทอง (สปสช.)',
        'ระยะเวลาผ่าตัด': 45
      }
    ];

    const worksheet = XLSX.utils.json_to_sheet(sampleData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'OR_Cases_Template');
    XLSX.writeFile(workbook, 'แบบฟอร์มนำเข้าเคสผ่าตัด_รพ_ทองผาภูมิ.xlsx');
  };

  const handleConfirmImport = () => {
    if (parsedCases.length === 0) return;
    onImport(parsedCases);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-4xl w-full max-h-[92vh] flex flex-col shadow-2xl overflow-hidden text-slate-100">
        
        {/* Header Bar */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-slate-900/90">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-cyan-500 via-teal-500 to-sky-400 text-white flex items-center justify-center shadow-lg shadow-cyan-500/25 ring-2 ring-white/10">
              <Upload className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 font-mono">
                  EXCEL • CSV • JSON
                </span>
                <span className="text-xs text-slate-400">กลุ่มงานห้องผ่าตัด รพ.ทองผาภูมิ</span>
              </div>
              <h2 className="text-xl font-black text-white font-display mt-0.5">
                นำเข้าข้อมูลเคสผู้ป่วยจากไฟล์ (Batch File Import)
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleDownloadTemplate}
              className="px-3.5 py-2 rounded-xl border border-teal-500/30 bg-teal-950/40 hover:bg-teal-900/50 text-teal-300 font-bold text-xs flex items-center gap-1.5 transition-all shadow-xs"
              title="ดาวน์โหลดไฟล์ Excel ตัวอย่างพร้อมคอลัมน์มาตรฐาน"
            >
              <Download className="w-3.5 h-3.5" />
              <span>ดาวน์โหลดแบบฟอร์มตัวอย่าง (.xlsx)</span>
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          
          {/* Drag & Drop Upload Zone */}
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-3xl p-8 text-center cursor-pointer transition-all duration-200 flex flex-col items-center justify-center gap-3 ${
              isDragging
                ? 'border-cyan-400 bg-cyan-950/30 scale-[1.01]'
                : 'border-slate-700 hover:border-cyan-500/60 bg-slate-950/40 hover:bg-slate-850/60'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".xlsx, .xls, .csv, .json"
              onChange={handleFileChange}
              className="hidden"
            />
            
            <div className="w-16 h-16 rounded-2xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 flex items-center justify-center shadow-lg shadow-cyan-500/10">
              <FileSpreadsheet className="w-8 h-8" />
            </div>

            <div>
              <div className="text-base font-bold text-white">
                {file ? file.name : 'ลากไฟล์ Excel / CSV / JSON มาวางที่นี่ หรือคลิกเพื่อเลือกไฟล์'}
              </div>
              <p className="text-xs text-slate-400 mt-1">
                รองรับไฟล์นามสกุล .xlsx, .xls, .csv และ .json พร้อมตรวจจับชื่อคอลัมน์อัตโนมัติ
              </p>
            </div>

            {file && (
              <div className="px-3 py-1 rounded-full bg-cyan-500/20 border border-cyan-400/40 text-cyan-300 font-mono text-xs flex items-center gap-2">
                <CheckCircle className="w-3.5 h-3.5 text-cyan-400" />
                <span>ขนาดไฟล์: {(file.size / 1024).toFixed(1)} KB</span>
              </div>
            )}
          </div>

          {/* Error Alert */}
          {errorMsg && (
            <div className="p-4 rounded-2xl bg-rose-950/40 border border-rose-800 text-rose-300 text-xs flex items-center gap-3">
              <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Processing state */}
          {isProcessing && (
            <div className="p-8 text-center space-y-2">
              <div className="w-8 h-8 border-3 border-cyan-400 border-t-transparent rounded-full animate-spin mx-auto"></div>
              <div className="text-xs text-slate-400">กำลังอ่านและตรวจสอบความถูกต้องของข้อมูล...</div>
            </div>
          )}

          {/* Parsed Preview Table */}
          {parsedCases.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Database className="w-4 h-4 text-cyan-400" />
                  <span className="text-sm font-bold text-white">
                    ตัวอย่างข้อมูลที่พร้อมนำเข้า ({parsedCases.length} รายการ)
                  </span>
                </div>
                <button
                  onClick={() => {
                    setParsedCases([]);
                    setFile(null);
                  }}
                  className="text-xs text-rose-400 hover:text-rose-300 flex items-center gap-1"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>ล้างรายการ</span>
                </button>
              </div>

              {/* Table Container */}
              <div className="border border-slate-800 rounded-2xl overflow-hidden bg-slate-950/50 max-h-64 overflow-y-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-800/80 text-slate-300 font-bold sticky top-0 border-b border-slate-700">
                    <tr>
                      <th className="py-2.5 px-3">รหัสเคส</th>
                      <th className="py-2.5 px-3">วันที่</th>
                      <th className="py-2.5 px-3">HN</th>
                      <th className="py-2.5 px-3">ชื่อผู้ป่วย</th>
                      <th className="py-2.5 px-3">สาขา</th>
                      <th className="py-2.5 px-3">หัตถการ</th>
                      <th className="py-2.5 px-3">ศัลยแพทย์</th>
                      <th className="py-2.5 px-3">สถานะ</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 font-sans text-slate-300">
                    {parsedCases.map((c, i) => (
                      <tr key={i} className="hover:bg-slate-800/40">
                        <td className="py-2 px-3 font-mono text-cyan-400 font-bold">{c.id}</td>
                        <td className="py-2 px-3">{c.date}</td>
                        <td className="py-2 px-3 font-mono">{c.hn}</td>
                        <td className="py-2 px-3 font-medium text-white">{c.patientName} ({c.age} ปี)</td>
                        <td className="py-2 px-3">
                          <span className="px-1.5 py-0.5 rounded bg-slate-800 text-[10px] text-sky-300 border border-slate-700">
                            {c.specialty}
                          </span>
                        </td>
                        <td className="py-2 px-3 truncate max-w-[200px]" title={c.operations[0]?.procedureName}>
                          {c.operations[0]?.procedureName || c.preOpDiagnosis}
                        </td>
                        <td className="py-2 px-3 truncate max-w-[140px] text-slate-400">{c.surgeon}</td>
                        <td className="py-2 px-3">
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                            สมบูรณ์
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-5 border-t border-slate-800 bg-slate-900/90 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="text-xs text-slate-400 flex items-center gap-2">
              <Info className="w-4 h-4 text-cyan-400 shrink-0" />
              <span>
                ข้อมูลที่นำเข้าจะเชื่อมโยงกับสถิติภาพรวม รายการหัตถการ และบันทึกประจำตัวผู้ป่วยทันที
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-slate-700 text-slate-300 hover:bg-slate-800 text-xs font-semibold transition-colors"
            >
              ยกเลิก
            </button>
            <button
              disabled={parsedCases.length === 0}
              onClick={handleConfirmImport}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 via-teal-500 to-emerald-500 hover:from-cyan-400 hover:to-emerald-400 text-slate-950 font-black text-sm flex items-center gap-2 transition-all shadow-lg shadow-teal-500/25 disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
            >
              <CheckCircle className="w-4 h-4 text-slate-950" />
              <span>ยืนยันนำเข้า {parsedCases.length > 0 ? `(${parsedCases.length} เคส)` : ''}</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
