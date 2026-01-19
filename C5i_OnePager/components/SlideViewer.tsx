
import React, { useState, useEffect } from 'react';
import { ResumeProcessingResult, Slide } from '../types';
import { 
  ChevronLeft, 
  ChevronRight, 
  Layout, 
  UserCircle, 
  Briefcase, 
  GraduationCap, 
  Cpu, 
  Folder, 
  Award,
  Plus,
  Trash2,
  Lock,
  FileText,
  Target,
  FileBadge,
  Wand2
} from 'lucide-react';

interface Props {
  result: ResumeProcessingResult;
  onUpdate: (updated: ResumeProcessingResult) => void;
  isEditing: boolean;
}

const getSlideIcon = (title: string) => {
  const t = title.toLowerCase();
  if (t.includes('summary')) return <Target className="w-full h-full text-blue-500" />;
  if (t.includes('skill') || t.includes('focus areas')) return <Cpu className="w-full h-full text-blue-500" />;
  if (t.includes('experience')) return <Briefcase className="w-full h-full text-blue-500" />;
  if (t.includes('academic') || t.includes('education')) return <GraduationCap className="w-full h-full text-blue-500" />;
  if (t.includes('certif') || t.includes('award') || t.includes('credential')) return <Award className="w-full h-full text-blue-500" />;
  return <Layout className="w-full h-full text-blue-500" />;
};

export const SlideViewer: React.FC<Props> = ({ result, onUpdate, isEditing }) => {
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [activeTab, setActiveTab] = useState<'slides' | 'masked'>('slides');

  // Filter slides to only show those with content or those that aren't placeholders
  const filteredSlides = result.slides.filter(s => {
    const isCertSlide = s.title.toLowerCase().includes('certif');
    if (isCertSlide) {
      return s.bullets.length > 0 && !s.bullets.some(b => b.toLowerCase().includes("not specified") || b.toLowerCase() === "none");
    }
    return true;
  });

  // Adjust active index if filtered list changes
  useEffect(() => {
    if (activeSlideIndex >= filteredSlides.length) {
      setActiveSlideIndex(Math.max(0, filteredSlides.length - 1));
    }
  }, [filteredSlides.length, activeSlideIndex]);

  const updateSlideTitle = (idxInFiltered: number, title: string) => {
    // Find the actual index in the original slides array
    const actualIdx = result.slides.indexOf(filteredSlides[idxInFiltered]);
    if (actualIdx === -1) return;

    const newSlides = [...result.slides];
    newSlides[actualIdx] = { ...newSlides[actualIdx], title };
    onUpdate({ ...result, slides: newSlides });
  };

  const updateBullet = (idxInFiltered: number, bulletIdx: number, text: string) => {
    const actualIdx = result.slides.indexOf(filteredSlides[idxInFiltered]);
    if (actualIdx === -1) return;

    const newSlides = [...result.slides];
    const newBullets = [...newSlides[actualIdx].bullets];
    newBullets[bulletIdx] = text;
    newSlides[actualIdx] = { ...newSlides[actualIdx], bullets: newBullets };
    onUpdate({ ...result, slides: newSlides });
  };

  const addBullet = (idxInFiltered: number) => {
    const actualIdx = result.slides.indexOf(filteredSlides[idxInFiltered]);
    if (actualIdx === -1) return;

    const newSlides = [...result.slides];
    const newBullets = [...newSlides[actualIdx].bullets, 'New professional statement...'];
    newSlides[actualIdx] = { ...newSlides[actualIdx], bullets: newBullets };
    onUpdate({ ...result, slides: newSlides });
  };

  const removeBullet = (idxInFiltered: number, bulletIdx: number) => {
    const actualIdx = result.slides.indexOf(filteredSlides[idxInFiltered]);
    if (actualIdx === -1) return;

    const newSlides = [...result.slides];
    const newBullets = newSlides[actualIdx].bullets.filter((_, i) => i !== bulletIdx);
    newSlides[actualIdx] = { ...newSlides[actualIdx], bullets: newBullets };
    onUpdate({ ...result, slides: newSlides });
  };

  const updateMaskedContent = (field: keyof ResumeProcessingResult['maskedContent'], value: any) => {
    onUpdate({
      ...result,
      maskedContent: { ...result.maskedContent, [field]: value }
    });
  };

  const updateMaskedExp = (expIdx: number, field: string, value: any) => {
    const newExp = [...result.maskedContent.experience];
    newExp[expIdx] = { ...newExp[expIdx], [field]: value };
    updateMaskedContent('experience', newExp);
  };

  const activeSlide = filteredSlides[activeSlideIndex] || filteredSlides[0];
  const cleanTitle = (title: string) => title.replace(/^Slide\s+\d+:\s*/i, '');

  if (!activeSlide) return <div className="p-12 text-center text-slate-400">Loading content...</div>;

  return (
    <div className="space-y-6">
      <div className="flex gap-1 p-1 bg-slate-100 rounded-xl md:rounded-2xl w-full sm:w-fit overflow-x-auto no-scrollbar">
        <button 
          onClick={() => setActiveTab('slides')}
          className={`flex-1 sm:flex-none px-4 md:px-6 py-2 rounded-lg md:rounded-xl text-[10px] md:text-sm font-black transition-all flex items-center justify-center gap-2 whitespace-nowrap ${activeTab === 'slides' ? 'bg-white shadow-sm text-blue-600' : 'text-slate-500 hover:text-slate-800'}`}
        >
          <Layout className="w-3.5 h-3.5 md:w-4 md:h-4" />
          Presentation Slides
        </button>
        <button 
          onClick={() => setActiveTab('masked')}
          className={`flex-1 sm:flex-none px-4 md:px-6 py-2 rounded-lg md:rounded-xl text-[10px] md:text-sm font-black transition-all flex items-center justify-center gap-2 whitespace-nowrap ${activeTab === 'masked' ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500 hover:text-slate-800'}`}
        >
          <Lock className="w-3.5 h-3.5 md:w-4 md:h-4" />
          ATS Masked Resume
        </button>
      </div>

      {activeTab === 'slides' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-8 items-start mb-12">
          <div className="lg:col-span-4 space-y-3 order-2 lg:order-1 overflow-x-auto lg:overflow-x-visible">
            <h3 className="text-slate-400 text-[10px] font-black uppercase tracking-[0.2em] px-2 pb-1 hidden lg:block">Slide Outline</h3>
            <div className="flex lg:flex-col gap-3 pb-2 lg:pb-0 scrollbar-hide no-scrollbar">
              {filteredSlides.map((slide, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveSlideIndex(idx)}
                  className={`flex-shrink-0 lg:flex-shrink-1 w-48 sm:w-64 lg:w-full text-left p-3 md:p-4 rounded-xl md:rounded-2xl border transition-all duration-300 flex items-center gap-3 md:gap-4 ${
                    activeSlideIndex === idx 
                    ? 'bg-white border-blue-500 shadow-lg text-slate-900 ring-1 ring-blue-500' 
                    : 'bg-white/50 border-slate-100 text-slate-500 hover:bg-white hover:border-slate-300'
                  }`}
                >
                  <div className={`p-2 md:p-2.5 rounded-lg md:rounded-xl transition-colors ${activeSlideIndex === idx ? 'bg-blue-50' : 'bg-slate-100'}`}>
                    <div className="w-4 h-4 md:w-5 md:h-5">
                      {getSlideIcon(slide.title)}
                    </div>
                  </div>
                  <div className="flex-1 overflow-hidden">
                    {isEditing ? (
                      <input 
                        className="w-full font-bold text-xs md:text-sm bg-transparent border-b border-transparent focus:border-blue-400 outline-none"
                        value={cleanTitle(slide.title)}
                        onClick={(e) => e.stopPropagation()}
                        onChange={(e) => updateSlideTitle(idx, e.target.value)}
                      />
                    ) : (
                      <p className={`font-bold text-xs md:text-sm truncate ${activeSlideIndex === idx ? 'text-blue-600' : ''}`}>{cleanTitle(slide.title)}</p>
                    )}
                    <p className="text-[8px] md:text-[10px] text-slate-400 font-bold uppercase tracking-wider">{slide.bullets.length} Points</p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-8 space-y-4 md:space-y-6 order-1 lg:order-2">
            <div className="bg-white rounded-2xl md:rounded-[2rem] shadow-2xl shadow-slate-200/60 border border-slate-100 overflow-hidden min-h-[400px] lg:aspect-[16/10] flex flex-col relative group transition-all duration-500">
              <div className="p-6 md:p-10 pb-4 md:pb-6 flex items-start justify-between border-b border-slate-50">
                <div className="flex items-start gap-3 md:gap-5 w-full">
                  <div className="p-3 md:p-4 bg-slate-900 rounded-xl md:rounded-2xl text-white shadow-lg shrink-0">
                    <div className="w-5 h-5 md:w-8 md:h-8">
                       {getSlideIcon(activeSlide.title)}
                    </div>
                  </div>
                  <div className="w-full">
                    {isEditing ? (
                      <input 
                        className="text-xl md:text-3xl font-black text-slate-900 tracking-tight leading-tight w-full bg-slate-50 px-2 md:px-3 py-1 rounded-lg md:rounded-xl outline-none focus:ring-2 focus:ring-blue-100"
                        value={cleanTitle(activeSlide.title)}
                        onChange={(e) => updateSlideTitle(activeSlideIndex, e.target.value)}
                      />
                    ) : (
                      <h2 className="text-xl md:text-3xl font-black text-slate-900 tracking-tight leading-tight">
                        {cleanTitle(activeSlide.title)}
                      </h2>
                    )}
                    <div className="flex items-center mt-2.5">
                      <div className="h-0.5 w-8 bg-blue-600 mr-3 rounded-full" />
                      <span className="text-[10px] md:text-sm font-black text-blue-600 uppercase tracking-widest">
                          {result.metadata.name} • {result.metadata.jobTitle}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex-1 p-6 md:p-10 overflow-y-auto bg-white custom-scrollbar">
                <ul className="space-y-3 md:space-y-4">
                  {activeSlide.bullets.map((bullet, bIdx) => (
                    <li key={bIdx} className="flex items-start gap-3 md:gap-4 group/bullet">
                      <div className="mt-2.5 md:mt-3.5 w-1.5 h-1.5 md:w-2 md:h-2 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.3)] flex-shrink-0" />
                      <div className="flex-1">
                        {isEditing ? (
                          <div className="flex items-start gap-2">
                            <textarea 
                              className="w-full text-slate-700 text-sm md:text-lg leading-relaxed font-semibold bg-slate-50 p-2 md:p-3 rounded-lg md:rounded-xl outline-none focus:ring-2 focus:ring-blue-100 resize-none"
                              rows={2}
                              value={bullet}
                              onChange={(e) => updateBullet(activeSlideIndex, bIdx, e.target.value)}
                            />
                            <button 
                              onClick={() => removeBullet(activeSlideIndex, bIdx)}
                              className="p-1 text-slate-300 hover:text-red-500 transition-colors opacity-100 lg:opacity-0 lg:group-hover/bullet:opacity-100"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        ) : (
                          <p className="text-slate-700 text-sm md:text-lg leading-relaxed font-semibold">
                            {bullet}
                          </p>
                        )}
                      </div>
                    </li>
                  ))}
                  {isEditing && (
                    <button 
                      onClick={() => addBullet(activeSlideIndex)}
                      className="mt-2 flex items-center gap-2 text-[10px] md:text-sm font-bold text-blue-600 hover:bg-blue-50 px-3 md:px-4 py-1.5 md:py-2 rounded-lg md:rounded-xl transition-all"
                    >
                      <Plus className="w-3.5 h-3.5 md:w-4 md:h-4" />
                      Add Item
                    </button>
                  )}
                </ul>
              </div>

              {!isEditing && (
                <>
                  <div className="absolute inset-y-0 left-2 md:left-4 flex items-center pointer-events-none">
                    <button 
                      disabled={activeSlideIndex === 0}
                      onClick={() => setActiveSlideIndex(prev => Math.max(0, prev - 1))}
                      className="p-2 md:p-3 bg-white/90 backdrop-blur-sm shadow-lg rounded-full disabled:opacity-0 hover:scale-110 active:scale-95 transition-all border border-slate-100 pointer-events-auto lg:opacity-0 lg:group-hover:opacity-100"
                    >
                      <ChevronLeft className="w-5 h-5 md:w-6 md:h-6 text-slate-800" />
                    </button>
                  </div>
                  <div className="absolute inset-y-0 right-2 md:right-4 flex items-center pointer-events-none">
                    <button 
                      disabled={activeSlideIndex === filteredSlides.length - 1}
                      onClick={() => setActiveSlideIndex(prev => Math.min(filteredSlides.length - 1, prev + 1))}
                      className="p-2 md:p-3 bg-white/90 backdrop-blur-sm shadow-lg rounded-full disabled:opacity-0 hover:scale-110 active:scale-95 transition-all border border-slate-100 pointer-events-auto lg:opacity-0 lg:group-hover:opacity-100"
                    >
                      <ChevronRight className="w-5 h-5 md:w-6 md:h-6 text-slate-800" />
                    </button>
                  </div>
                </>
              )}
            </div>

            <div className="flex justify-center gap-2 md:gap-4 py-2">
                {filteredSlides.map((_, idx) => (
                    <button
                        key={idx}
                        onClick={() => setActiveSlideIndex(idx)}
                        className={`h-1 md:h-1.5 rounded-full transition-all duration-500 ${activeSlideIndex === idx ? 'w-10 md:w-16 bg-blue-600' : 'w-3 md:w-6 bg-slate-200 hover:bg-slate-300'}`}
                    />
                ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-6 md:space-y-8 max-w-4xl animate-in fade-in duration-500 mx-auto">
          {/* MASKED IDENTITY */}
          <div className="bg-white border border-slate-100 p-6 md:p-8 rounded-2xl md:rounded-[2rem] shadow-xl space-y-4">
            <div className="flex items-center gap-3">
              <UserCircle className="w-5 h-5 md:w-6 md:h-6 text-blue-600" />
              <h3 className="text-lg md:text-xl font-black text-slate-900">Masked Profile Identity</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Candidate Name</label>
                {isEditing ? (
                  <input 
                    className="w-full text-sm md:text-base font-bold text-slate-900 bg-slate-50 px-3 py-2 rounded-lg md:rounded-xl outline-none"
                    value={result.maskedContent.name}
                    onChange={(e) => updateMaskedContent('name', e.target.value)}
                  />
                ) : (
                  <p className="text-sm md:text-base font-bold text-slate-900">{result.maskedContent.name}</p>
                )}
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Target Job Title</label>
                {isEditing ? (
                  <input 
                    className="w-full text-sm md:text-base font-bold text-slate-900 bg-slate-50 px-3 py-2 rounded-lg md:rounded-xl outline-none"
                    value={result.maskedContent.jobTitle}
                    onChange={(e) => updateMaskedContent('jobTitle', e.target.value)}
                  />
                ) : (
                  <p className="text-sm md:text-base font-bold text-slate-900">{result.maskedContent.jobTitle}</p>
                )}
              </div>
            </div>
          </div>

          {/* MASKED SUMMARY */}
          <div className="bg-white border border-slate-100 p-6 md:p-8 rounded-2xl md:rounded-[2rem] shadow-xl space-y-4">
            <div className="flex items-center gap-3">
              <FileText className="w-5 h-5 md:w-6 md:h-6 text-blue-600" />
              <h3 className="text-lg md:text-xl font-black text-slate-900">Masked Executive Summary</h3>
            </div>
            {isEditing ? (
              <textarea 
                className="w-full text-slate-700 text-sm md:text-base font-medium bg-slate-50 p-4 md:p-6 rounded-xl md:rounded-2xl outline-none focus:ring-2 focus:ring-blue-100"
                rows={4}
                value={result.maskedContent.summary}
                onChange={(e) => updateMaskedContent('summary', e.target.value)}
              />
            ) : (
              <p className="text-sm md:text-base text-slate-600 font-medium leading-relaxed text-justify">{result.maskedContent.summary}</p>
            )}
          </div>

          {/* MASKED SKILLS */}
          <div className="bg-white border border-slate-100 p-6 md:p-8 rounded-2xl md:rounded-[2rem] shadow-xl space-y-4">
            <div className="flex items-center gap-3">
              <Cpu className="w-5 h-5 md:w-6 md:h-6 text-blue-600" />
              <h3 className="text-lg md:text-xl font-black text-slate-900">ATS Keywords & Skills</h3>
            </div>
            {isEditing ? (
              <textarea 
                className="w-full text-slate-700 text-sm md:text-base font-medium bg-slate-50 p-4 rounded-xl outline-none focus:ring-2 focus:ring-blue-100"
                rows={2}
                value={result.maskedContent.skills.join(', ')}
                placeholder="Separate skills with commas..."
                onChange={(e) => updateMaskedContent('skills', e.target.value.split(',').map(s => s.trim()))}
              />
            ) : (
              <div className="flex flex-wrap gap-2">
                {result.maskedContent.skills.map((skill, sIdx) => (
                  <span key={sIdx} className="px-3 py-1 bg-blue-50 text-blue-700 text-xs font-bold rounded-full border border-blue-100">
                    {skill}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* MASKED EXPERIENCE */}
          <div className="space-y-4 md:space-y-6">
             <div className="flex items-center gap-3 px-2 md:px-4">
              <Briefcase className="w-5 h-5 md:w-6 md:h-6 text-blue-600" />
              <h3 className="text-lg md:text-xl font-black text-slate-900">Redacted Professional Experience</h3>
            </div>
            {result.maskedContent.experience.map((exp, eIdx) => (
              <div key={eIdx} className="bg-white border border-slate-100 p-6 md:p-8 rounded-2xl md:rounded-[2rem] shadow-lg space-y-4 relative group/exp">
                {isEditing && (
                  <button 
                    onClick={() => {
                      const newExp = result.maskedContent.experience.filter((_, i) => i !== eIdx);
                      updateMaskedContent('experience', newExp);
                    }}
                    className="absolute top-4 right-4 p-2 text-slate-300 hover:text-red-500 opacity-0 group-hover/exp:opacity-100 transition-all"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                )}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[8px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest">Role Title</label>
                    {isEditing ? (
                      <input 
                        className="w-full text-sm md:text-base font-bold text-slate-900 bg-slate-50 px-3 md:px-4 py-2 rounded-lg md:rounded-xl outline-none"
                        value={exp.role}
                        onChange={(e) => updateMaskedExp(eIdx, 'role', e.target.value)}
                      />
                    ) : (
                      <p className="text-sm md:text-base font-bold text-slate-900">{exp.role}</p>
                    )}
                  </div>
                  <div className="space-y-1">
                    <label className="text-[8px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest">Company Type (Masked)</label>
                    {isEditing ? (
                      <input 
                        className="w-full text-sm md:text-base font-bold text-slate-500 bg-slate-50 px-3 md:px-4 py-2 rounded-lg md:rounded-xl outline-none"
                        value={exp.companyType}
                        onChange={(e) => updateMaskedExp(eIdx, 'companyType', e.target.value)}
                      />
                    ) : (
                      <p className="text-sm md:text-base font-bold text-slate-500 italic">{exp.companyType}</p>
                    )}
                  </div>
                </div>
                <div className="space-y-3 pt-2 md:pt-4">
                  <label className="text-[8px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest">Anonymized Achievements</label>
                  <ul className="space-y-2 md:space-y-3">
                    {exp.highlights.map((h, hIdx) => (
                      <li key={hIdx} className="flex gap-2 md:gap-3 group/masked">
                        <div className="w-1 md:w-1.5 h-1 md:h-1.5 rounded-full bg-slate-300 mt-2 shrink-0" />
                        {isEditing ? (
                          <div className="flex-1 flex gap-2">
                             <textarea 
                                className="flex-1 text-[10px] md:text-sm font-medium text-slate-600 bg-slate-50 px-2 md:px-3 py-1 rounded-lg outline-none resize-none"
                                rows={2}
                                value={h}
                                onChange={(e) => {
                                  const newH = [...exp.highlights];
                                  newH[hIdx] = e.target.value;
                                  updateMaskedExp(eIdx, 'highlights', newH);
                                }}
                              />
                              <button 
                                onClick={() => {
                                  const newH = exp.highlights.filter((_, i) => i !== hIdx);
                                  updateMaskedExp(eIdx, 'highlights', newH);
                                }}
                                className="p-1 text-slate-200 hover:text-red-500 transition-colors opacity-100 lg:opacity-0 lg:group-hover/masked:opacity-100"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                          </div>
                        ) : (
                          <p className="text-[10px] md:text-sm font-medium text-slate-600 leading-relaxed">{h}</p>
                        )}
                      </li>
                    ))}
                    {isEditing && (
                      <button 
                        onClick={() => {
                          const newH = [...exp.highlights, 'New redacted achievement...'];
                          updateMaskedExp(eIdx, 'highlights', newH);
                        }}
                        className="text-[10px] md:text-xs font-bold text-blue-600 hover:underline"
                      >
                        + Add Highlight
                      </button>
                    )}
                  </ul>
                </div>
              </div>
            ))}
          </div>

          {/* MASKED ACADEMICS & CERTS */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white border border-slate-100 p-6 md:p-8 rounded-2xl md:rounded-[2rem] shadow-xl space-y-4">
              <div className="flex items-center gap-3">
                <GraduationCap className="w-5 h-5 text-blue-600" />
                <h3 className="text-lg font-black text-slate-900">Academics</h3>
              </div>
              <ul className="space-y-2">
                {result.maskedContent.academics.map((acad, aIdx) => (
                  <li key={aIdx} className="flex gap-2 group/acad">
                    <div className="w-1 h-1 rounded-full bg-slate-300 mt-2 shrink-0" />
                    {isEditing ? (
                      <div className="flex-1 flex gap-2">
                        <input 
                          className="flex-1 text-sm text-slate-600 bg-slate-50 px-2 py-1 rounded-lg"
                          value={acad}
                          onChange={(e) => {
                            const newA = [...result.maskedContent.academics];
                            newA[aIdx] = e.target.value;
                            updateMaskedContent('academics', newA);
                          }}
                        />
                         <button 
                            onClick={() => {
                              const newA = result.maskedContent.academics.filter((_, i) => i !== aIdx);
                              updateMaskedContent('academics', newA);
                            }}
                            className="p-1 text-slate-200 hover:text-red-500 opacity-0 group-hover/acad:opacity-100"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                      </div>
                    ) : (
                      <p className="text-sm text-slate-600 font-medium">{acad}</p>
                    )}
                  </li>
                ))}
              </ul>
              {isEditing && (
                <button 
                  onClick={() => updateMaskedContent('academics', [...result.maskedContent.academics, 'New Degree...'])}
                  className="text-xs font-bold text-blue-600 hover:underline"
                >
                  + Add Item
                </button>
              )}
            </div>

            {/* Hidden if certifications is empty */}
            {result.maskedContent.certifications && result.maskedContent.certifications.length > 0 && !result.maskedContent.certifications.some(c => c.toLowerCase().includes("not specified") || c.toLowerCase() === "none") && (
              <div className="bg-white border border-slate-100 p-6 md:p-8 rounded-2xl md:rounded-[2rem] shadow-xl space-y-4">
                <div className="flex items-center gap-3">
                  <Award className="w-5 h-5 text-blue-600" />
                  <h3 className="text-lg font-black text-slate-900">Certifications</h3>
                </div>
                <ul className="space-y-2">
                  {result.maskedContent.certifications.map((cert, cIdx) => (
                    <li key={cIdx} className="flex gap-2 group/cert">
                      <div className="w-1 h-1 rounded-full bg-slate-300 mt-2 shrink-0" />
                      {isEditing ? (
                        <div className="flex-1 flex gap-2">
                          <input 
                            className="flex-1 text-sm text-slate-600 bg-slate-50 px-2 py-1 rounded-lg"
                            value={cert}
                            onChange={(e) => {
                              const newC = [...result.maskedContent.certifications];
                              newC[cIdx] = e.target.value;
                              updateMaskedContent('certifications', newC);
                            }}
                          />
                           <button 
                              onClick={() => {
                                const newC = result.maskedContent.certifications.filter((_, i) => i !== cIdx);
                                updateMaskedContent('certifications', newC);
                              }}
                              className="p-1 text-slate-200 hover:text-red-500 opacity-0 group-hover/cert:opacity-100"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                        </div>
                      ) : (
                        <p className="text-sm text-slate-600 font-medium">{cert}</p>
                      )}
                    </li>
                  ))}
                </ul>
                {isEditing && (
                  <button 
                    onClick={() => updateMaskedContent('certifications', [...(result.maskedContent.certifications || []), 'New Cert...'])}
                    className="text-xs font-bold text-blue-600 hover:underline"
                  >
                    + Add Item
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
