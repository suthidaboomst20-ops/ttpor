import React from 'react';

interface HospitalLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showText?: boolean;
  className?: string;
}

export const HospitalLogo: React.FC<HospitalLogoProps> = ({ 
  size = 'md', 
  showText = false,
  className = '' 
}) => {
  // Dimensions based on size
  const sizeMap = {
    sm: { box: 'w-10 h-10', textTitle: 'text-xs', textSub: 'text-[9px]' },
    md: { box: 'w-14 h-14', textTitle: 'text-sm', textSub: 'text-[10px]' },
    lg: { box: 'w-20 h-20', textTitle: 'text-base', textSub: 'text-xs' },
    xl: { box: 'w-28 h-28', textTitle: 'text-lg', textSub: 'text-xs' }
  };

  const currentSize = sizeMap[size];

  return (
    <div className={`flex items-center gap-3 select-none ${className}`}>
      {/* Official Thongpaphum Hospital Emblem (Matching 000.jpg) */}
      <div 
        className={`relative ${currentSize.box} rounded-full shrink-0 transition-transform duration-300 hover:scale-105 filter drop-shadow-[0_4px_14px_rgba(234,179,8,0.35)]`}
      >
        <svg 
          viewBox="0 0 240 240" 
          className="w-full h-full"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            {/* Metallic Gold Ring Gradient */}
            <linearGradient id="goldBorderGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fffbeb" />
              <stop offset="20%" stopColor="#fde047" />
              <stop offset="45%" stopColor="#ca8a04" />
              <stop offset="70%" stopColor="#eab308" />
              <stop offset="85%" stopColor="#854d0e" />
              <stop offset="100%" stopColor="#fef08a" />
            </linearGradient>

            {/* Inner Metallic Gold Rim Gradient */}
            <linearGradient id="goldRimGrad" x1="100%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#eab308" />
              <stop offset="50%" stopColor="#fef08a" />
              <stop offset="100%" stopColor="#a16207" />
            </linearGradient>

            {/* Soothing Light Green Circular Band Gradient (สีเขียวมัทฉะพาสเทลสีสว่าง สดใส ถนอมสายตา) */}
            <radialGradient id="lightGreenBand" cx="50%" cy="50%" r="50%">
              <stop offset="50%" stopColor="#9de6b4" />
              <stop offset="80%" stopColor="#75d693" />
              <stop offset="100%" stopColor="#5bc77b" />
            </radialGradient>

            {/* Soft Green Medical Cross Gradient */}
            <linearGradient id="softGreenCrossGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#bbf7d0" />
              <stop offset="50%" stopColor="#86efac" />
              <stop offset="100%" stopColor="#4ade80" />
            </linearGradient>

            {/* Gold Text Gradient for Emblem Typography */}
            <linearGradient id="goldTextGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="35%" stopColor="#fef08a" />
              <stop offset="70%" stopColor="#facc15" />
              <stop offset="100%" stopColor="#ca8a04" />
            </linearGradient>

            {/* Drop Shadow Filter */}
            <filter id="emblemShadow" x="-10%" y="-10%" width="125%" height="125%">
              <feDropShadow dx="0" dy="2" stdDeviation="2.5" floodOpacity="0.18" floodColor="#2a6637" />
            </filter>

            {/* Text Glow / Shadow */}
            <filter id="goldGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="1" dy="1.2" stdDeviation="0.6" floodOpacity="0.45" floodColor="#235c30" />
            </filter>

            {/* Top Thai Text Arc (Clockwise on top) */}
            <path id="thongThaiArc" d="M 28 120 A 92 92 0 0 1 212 120" fill="none" />
            
            {/* Bottom English Text Arc (Reversed so cursive reads left-to-right along bottom) */}
            <path id="thongEngArc" d="M 212 120 A 92 92 0 0 1 28 120" fill="none" />
          </defs>

          {/* 1. Base Beaded Gold Outer Rim */}
          <circle cx="120" cy="120" r="118" fill="url(#goldBorderGrad)" />
          <circle cx="120" cy="120" r="115" fill="#ca8a04" stroke="#854d0e" strokeWidth="1" strokeDasharray="2,2" />
          <circle cx="120" cy="120" r="112" fill="url(#goldRimGrad)" stroke="#fef08a" strokeWidth="1.5" />

          {/* 2. Main Light Green Circular Ring (ปรับจากสีเข้มเป็นสีเขียวอ่อน) */}
          <circle cx="120" cy="120" r="109" fill="url(#lightGreenBand)" stroke="#fde047" strokeWidth="2.5" />

          {/* 3. Upper Curved Thai Text: โรงพยาบาลทองผาภูมิ */}
          <text 
            fill="url(#goldTextGrad)" 
            stroke="#266935"
            strokeWidth="0.7"
            fontSize="18.5" 
            fontFamily="'Kanit', 'Prompt', 'Cordia New', sans-serif" 
            fontWeight="bold" 
            letterSpacing="2.5"
            textAnchor="middle"
            filter="url(#goldGlow)"
          >
            <textPath href="#thongThaiArc" startOffset="50%">
              โรงพยาบาลทองผาภูมิ
            </textPath>
          </text>

          {/* 4. Lower Curved English Text: Thongpaphum Hospital (Cursive Script) */}
          <text 
            fill="url(#goldTextGrad)" 
            stroke="#266935"
            strokeWidth="0.5"
            fontSize="16.5" 
            fontFamily="'Brush Script MT', 'Lucida Calligraphy', 'Monotype Corsiva', 'Dancing Script', cursive, sans-serif" 
            fontStyle="italic"
            fontWeight="bold" 
            letterSpacing="1.2"
            textAnchor="middle"
            filter="url(#goldGlow)"
          >
            <textPath href="#thongEngArc" startOffset="50%">
              Thongpaphum Hospital
            </textPath>
          </text>

          {/* 5. Left MOPH Medical Insignia Seal (ตรากระทรวงสาธารณสุข - โทนเขียวอ่อน) */}
          <g transform="translate(32, 120) scale(0.85)">
            <circle cx="0" cy="0" r="13" fill="#389d58" stroke="url(#goldRimGrad)" strokeWidth="1.8" />
            <circle cx="0" cy="0" r="10.5" fill="#52b788" />
            {/* Winged Caduceus in Gold */}
            <path d="M -8 -2 C -4 -7 0 -8 0 -2 C 0 -8 4 -7 8 -2 C 4 -1 0 1 0 7 L 0 -8" fill="none" stroke="#fef08a" strokeWidth="1.2" strokeLinecap="round" />
            <circle cx="0" cy="-6" r="2.2" fill="#ffd700" />
            <path d="M -4 -1 Q 0 -4 4 -1 Q 0 3 -4 5 Q 0 7 4 8" fill="none" stroke="#ffffff" strokeWidth="0.9" />
            <circle cx="0" cy="0" r="1.2" fill="#ffffff" />
          </g>

          {/* 6. Right MOPH Medical Insignia Seal (ตรากระทรวงสาธารณสุข - โทนเขียวอ่อน) */}
          <g transform="translate(208, 120) scale(0.85)">
            <circle cx="0" cy="0" r="13" fill="#389d58" stroke="url(#goldRimGrad)" strokeWidth="1.8" />
            <circle cx="0" cy="0" r="10.5" fill="#52b788" />
            {/* Winged Caduceus in Gold */}
            <path d="M -8 -2 C -4 -7 0 -8 0 -2 C 0 -8 4 -7 8 -2 C 4 -1 0 1 0 7 L 0 -8" fill="none" stroke="#fef08a" strokeWidth="1.2" strokeLinecap="round" />
            <circle cx="0" cy="-6" r="2.2" fill="#ffd700" />
            <path d="M -4 -1 Q 0 -4 4 -1 Q 0 3 -4 5 Q 0 7 4 8" fill="none" stroke="#ffffff" strokeWidth="0.9" />
            <circle cx="0" cy="0" r="1.2" fill="#ffffff" />
          </g>

          {/* 7. Inner Boundary Gold & Light Green Rings */}
          <circle cx="120" cy="120" r="77" fill="#ffffff" stroke="url(#goldBorderGrad)" strokeWidth="2.5" />
          <circle cx="120" cy="120" r="75" fill="#ffffff" stroke="#52b788" strokeWidth="1" />

          {/* 8. Inner White Textured Disc (พื้นหลังสะอาด ไม่ปรับพื้นหลัง) */}
          <rect x="58" y="58" width="124" height="124" rx="4" fill="#fcfdfc" stroke="#d1fae5" strokeWidth="1" filter="url(#emblemShadow)" />
          
          {/* Inner Light Green Framing Box */}
          <rect x="62" y="62" width="116" height="116" rx="2" fill="none" stroke="#6ee7b7" strokeWidth="1.2" />
          <line x1="62" y1="124" x2="178" y2="124" stroke="#e6f4ea" strokeWidth="0.8" />

          {/* 9. TPP + Center Medical Cross Emblem (ตัวภาพ: ปรับเป็นสีเขียวอ่อน มองง่าย สบายตา) */}
          {/* Soft Fresh Green 'T' Block */}
          <path 
            d="M 68 68 
               H 116 
               V 82 
               H 104 
               V 118 
               H 86 
               V 82 
               H 68 
               Z" 
            fill="#52b788" 
          />

          {/* Harmonious Sage Green 'P' Block (สีเขียวอ่อนนุ่มนวล แทนที่สีเข้มเดิม) */}
          <path 
            d="M 124 68 
               H 162 
               C 172 68 174 74 174 85 
               C 174 96 168 102 158 102 
               H 142 
               V 118 
               H 124 
               Z 
               M 142 78 
               V 92 
               H 154 
               C 158 92 160 90 160 85 
               C 160 80 158 78 154 78 
               Z" 
            fill="#3da064" 
          />

          {/* Center Light Medical Cross (กากบาทแพทย์สีเขียวอ่อน สดใส สบายตา) */}
          <rect x="94" y="82" width="52" height="18" fill="url(#softGreenCrossGrad)" stroke="#2ea557" strokeWidth="0.8" rx="2" />
          <rect x="111" y="68" width="18" height="46" fill="url(#softGreenCrossGrad)" stroke="#2ea557" strokeWidth="0.8" rx="2" />
          {/* Inner highlight core of cross */}
          <rect x="96" y="84" width="48" height="14" fill="#ffffff" opacity="0.35" rx="1" />
          <rect x="113" y="70" width="14" height="42" fill="#ffffff" opacity="0.35" rx="1" />

          {/* 10. Inner Text Section: โรงพยาบาลทองผาภูมิ กาญจนบุรี */}
          <text 
            x="120" 
            y="136" 
            fill="#276435" 
            fontSize="8.5" 
            fontFamily="'Kanit', 'Prompt', sans-serif" 
            fontWeight="bold" 
            textAnchor="middle"
          >
            โรงพยาบาลทองผาภูมิ กาญจนบุรี
          </text>

          {/* 11. Motto Lines in Gentle Forest Emerald */}
          <text 
            x="120" 
            y="146" 
            fill="#3a8a4d" 
            fontSize="7" 
            fontFamily="'Prompt', 'Kanit', sans-serif" 
            fontWeight="bold" 
            letterSpacing="2.8"
            textAnchor="middle"
          >
            ร อ ย ยิ้ ม เ บิ ก บ า น
          </text>
          <text 
            x="120" 
            y="155" 
            fill="#3a8a4d" 
            fontSize="7" 
            fontFamily="'Prompt', 'Kanit', sans-serif" 
            fontWeight="bold" 
            letterSpacing="2.8"
            textAnchor="middle"
          >
            บ ริ ก า ร ด้ ว ย ใ จ
          </text>
          <text 
            x="120" 
            y="164" 
            fill="#3a8a4d" 
            fontSize="7" 
            fontFamily="'Prompt', 'Kanit', sans-serif" 
            fontWeight="bold" 
            letterSpacing="2.8"
            textAnchor="middle"
          >
            ห่ ว ง ใ ย ทุ ก ค น
          </text>

          {/* Inner Bottom Framing Accent */}
          <line x1="72" y1="171" x2="168" y2="171" stroke="#6ee7b7" strokeWidth="0.8" />
        </svg>
      </div>

      {/* Optional Side Text */}
      {showText && (
        <div className="flex flex-col">
          <div className={`font-black tracking-tight text-white font-display ${currentSize.textTitle} flex items-center gap-1.5`}>
            <span>โรงพยาบาลทองผาภูมิ</span>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-400/30 font-mono">
              TPP
            </span>
          </div>
          <div className={`text-slate-300 font-medium ${currentSize.textSub}`}>
            กลุ่มงานการพยาบาลห้องผ่าตัด • กาญจนบุรี
          </div>
        </div>
      )}
    </div>
  );
};
