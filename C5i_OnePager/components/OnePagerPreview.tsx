
import React from 'react';
import { OnePagerData } from '../types';

interface Props {
  data: OnePagerData;
}

export const OnePagerPreview: React.FC<Props> = ({ data }) => {
  const initials = data.name.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase() || "GK";

  const parseAcademic = (item: string) => {
    if (item.includes('|')) {
      const parts = item.split('|').map(s => s.trim());
      return { degree: parts[0], sub: parts.slice(1).join(' | ') };
    }
    return { degree: item, sub: '' };
  };

  const hasCerts = data.certifications && 
                  data.certifications.length > 0 && 
                  !data.certifications.some(c => c.toLowerCase().includes("not specified") || c.toLowerCase() === "none");

  const getExperienceFontSize = () => {
    const totalChars = data.experienceBullets.join('').length;
    const bulletCount = data.experienceBullets.length;
    
    if (totalChars > 1200 || bulletCount > 12) return '0.62rem';
    if (totalChars > 900 || bulletCount > 10) return '0.68rem';
    if (totalChars > 600 || bulletCount > 8) return '0.76rem';
    return '0.85rem';
  };

  const getSkillsFontSize = () => {
    const totalSkills = data.skillsCategorized.reduce((acc, cat) => acc + cat.skills.length, 0);
    const categoryCount = data.skillsCategorized.length;

    if (totalSkills > 40 || categoryCount > 6) return '0.52rem';
    if (totalSkills > 25 || categoryCount > 4) return '0.6rem';
    return '0.68rem';
  };

  const expFs = getExperienceFontSize();
  const skillFs = getSkillsFontSize();

  return (
    <div className="w-full bg-[#121212] shadow-2xl overflow-hidden aspect-[16/9] flex flex-col text-white font-sans select-none relative border border-slate-800">
      
      {/* HEADER SECTION */}
      <div className="h-[40%] flex shrink-0 relative">
        
        {/* Purple Background Area (Left) */}
        <div className="w-[42%] bg-[#6100FF] p-[3%_4%] flex flex-col justify-between relative overflow-hidden">
          <div className="absolute inset-0 opacity-10 pointer-events-none">
            <div className="absolute top-[-20%] right-[-10%] w-[100%] h-[140%] border border-white rotate-12" />
            <div className="absolute bottom-[-10%] left-[-20%] w-[60%] h-[60%] border border-white -rotate-12" />
          </div>

          <div className="relative z-10 flex flex-col">
            <div className="flex items-center text-xl font-black tracking-tighter leading-none uppercase">
              <span className="text-white">C5I</span>
              <span className="text-[#00B4FF]">ONEPAGER</span>
            </div>
          </div>

          <div className="relative z-10 mb-1 max-w-[85%]">
            <h1 className="text-[1.8rem] font-black leading-[1.1] tracking-tight drop-shadow-sm line-clamp-2 break-words">
              {data.name}
            </h1>
            <p className="text-sm font-medium opacity-90 tracking-wide mt-1 truncate">{data.jobTitle}</p>
          </div>
        </div>

        {/* Initials Box */}
        <div className="absolute top-1/2 left-[32.5%] -translate-y-1/2 w-[10%] aspect-square bg-[#262626] border border-white/20 flex items-center justify-center text-white font-bold text-3xl shadow-2xl z-20">
          {initials}
        </div>

        {/* Black Background Area (Right) */}
        <div className="flex-1 bg-[#000000] p-[3%_5%] flex gap-8 overflow-hidden relative">
          <div className="w-[40%] overflow-hidden flex flex-col">
            <div className={hasCerts ? "mb-2" : "mb-0"}>
              <h4 className="text-[0.7rem] font-black text-white uppercase tracking-tight mb-1.5">Academics</h4>
              <div className="space-y-1">
                {data.academics.slice(0, 3).map((item, idx) => {
                  const { degree, sub } = parseAcademic(item);
                  return (
                    <div key={idx} className="leading-tight">
                      <div className="text-white font-bold text-[0.65rem] line-clamp-2">{degree}</div>
                      {sub && <div className="text-white/60 text-[0.55rem] font-normal line-clamp-1">{sub}</div>}
                    </div>
                  );
                })}
              </div>
            </div>

            {hasCerts && (
              <div className="mt-auto pb-1">
                <h4 className="text-[0.7rem] font-black text-white uppercase tracking-tight mb-1.5">Certifications</h4>
                <div className="space-y-0.5">
                  {data.certifications.slice(0, 3).map((cert, idx) => (
                    <div key={idx} className="text-white/80 text-[0.6rem] font-medium leading-tight line-clamp-1">
                      • {cert}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="flex-1 overflow-hidden">
            <h4 className="text-[0.7rem] font-black text-white uppercase tracking-tight mb-2">Professional Summary</h4>
            <p className="text-white/80 font-normal leading-[1.25] text-[0.68rem] text-justify line-clamp-[10]">
              {data.summary}
            </p>
          </div>
        </div>
      </div>

      {/* BODY SECTION */}
      <div className="flex-1 flex overflow-hidden bg-white">
        <div className="w-[64%] p-[2%_3%] flex flex-col relative overflow-hidden border-r border-slate-50">
          <h3 className="text-[#6100FF] font-black text-[1.1rem] tracking-tight mb-2">Professional Experience:</h3>
          <ul className="flex-1 space-y-1.5 overflow-hidden">
            {data.experienceBullets.map((bullet, i) => (
              <li key={i} className="flex gap-2 items-start">
                <div className="mt-2 w-1.5 h-1.5 bg-[#6100FF] rotate-45 shrink-0" />
                <p 
                  className="text-slate-900 font-semibold leading-[1.2] tracking-tight text-justify"
                  style={{ fontSize: expFs }}
                >
                  {bullet}
                </p>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex-1 bg-[#F8F9FA] p-[2%_3%] flex flex-col overflow-hidden">
          <h3 className="text-[#6100FF] font-black text-[1rem] tracking-tight mb-3">Key Skills & Focus Areas</h3>
          <div className="space-y-2 overflow-hidden">
            {data.skillsCategorized.map((cat, i) => (
              <div key={i} className="flex gap-2 items-start leading-tight">
                <div className="mt-1 w-1 h-1 bg-[#6100FF] rotate-45 shrink-0 opacity-60" />
                <div className="flex-1">
                  <span className="font-bold text-slate-900" style={{ fontSize: skillFs }}>{cat.category}: </span>
                  <span className="font-medium text-slate-600" style={{ fontSize: `calc(${skillFs} - 0.03rem)` }}>
                    {cat.skills.join(", ")}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* CORPORATE FOOTER */}
      <div className="h-6 bg-white border-t border-slate-100 flex items-center justify-between px-10 text-[0.55rem] font-normal text-slate-400">
        <div>© 2025 C5i, All Rights Reserved.</div>
        <div>1</div>
      </div>
    </div>
  );
};
