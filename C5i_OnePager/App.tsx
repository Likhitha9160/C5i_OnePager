
import React, { useState, useCallback } from 'react';
import { ResumeUploader } from './components/ResumeUploader';
import { SlideViewer } from './components/SlideViewer';
import { ProcessingStatus } from './components/ProcessingStatus';
import { OnePagerPreview } from './components/OnePagerPreview';
import { ProcessState, ProcessStep, ResumeProcessingResult, SkillCategory } from './types';
import { processResume } from './services/geminiService';
import { downloadPPT, downloadMaskedDOCX } from './services/downloadService';
import { Sparkles, CheckCircle2, ChevronLeft, Download, ShieldCheck, Edit3, Eye, Layout, Check } from 'lucide-react';
import mammoth from 'mammoth';

const C5iLogo = () => (
  <div className="flex items-center select-none py-1">
    <div className="flex items-center font-black text-2xl tracking-tighter leading-none uppercase">
      <span className="text-[#0f172a]">C5I</span>
      <span className="text-[#2563eb]">ONEPAGER</span>
    </div>
  </div>
);

const App: React.FC = () => {
  const [processState, setProcessState] = useState<ProcessState>({
    step: ProcessStep.IDLE,
    message: '',
    progress: 0
  });
  const [result, setResult] = useState<ResumeProcessingResult | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [viewMode, setViewMode] = useState<'details' | 'preview'>('details');

  const syncSlidesToPreview = (currentResult: ResumeProcessingResult): ResumeProcessingResult => {
    const updatedOnePager = { ...currentResult.onePager };
    
    const summarySlide = currentResult.slides.find(s => 
      s.title.toLowerCase().includes('summary')
    );
    if (summarySlide && summarySlide.bullets.length > 0) {
      updatedOnePager.summary = summarySlide.bullets.join(' ');
    }

    const skillSlide = currentResult.slides.find(s => 
      s.title.toLowerCase().includes('skills') || s.title.toLowerCase().includes('focus areas')
    );
    if (skillSlide && skillSlide.bullets.length > 0) {
      const newCategories: SkillCategory[] = [];
      skillSlide.bullets.forEach(bullet => {
        if (bullet.includes(':')) {
          const [cat, skills] = bullet.split(':');
          newCategories.push({
            category: cat.trim().replace(/^-/, '').trim(),
            skills: skills.split(',').map(s => s.trim())
          });
        } else {
          newCategories.push({ category: 'Key Skills', skills: [bullet.trim()] });
        }
      });
      if (newCategories.length > 0) updatedOnePager.skillsCategorized = newCategories;
    }

    const expSlide = currentResult.slides.find(s => 
      s.title.toLowerCase().includes('experience')
    );
    if (expSlide && expSlide.bullets.length > 0) {
      updatedOnePager.experienceBullets = expSlide.bullets;
    }

    const academicsSlide = currentResult.slides.find(s => 
      s.title.toLowerCase().includes('academics') || s.title.toLowerCase().includes('education')
    );
    if (academicsSlide && academicsSlide.bullets.length > 0) {
      updatedOnePager.academics = academicsSlide.bullets;
    }

    const certSlide = currentResult.slides.find(s => 
      s.title.toLowerCase().includes('certif') || s.title.toLowerCase().includes('credential')
    );
    if (certSlide && certSlide.bullets.length > 0) {
      updatedOnePager.certifications = certSlide.bullets;
    }

    return { ...currentResult, onePager: updatedOnePager };
  };

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = error => reject(error);
    });
  };

  const handleProcess = useCallback(async (file: File, jobTitle: string, instructions: string) => {
    try {
      setProcessState({ step: ProcessStep.EXTRACTING, message: 'Extracting content from file...', progress: 15 });
      let input: { base64?: string; mimeType?: string; text?: string } = {};

      if (file.type === 'application/pdf') {
        const base64Data = await fileToBase64(file);
        input = { base64: base64Data, mimeType: 'application/pdf' };
      } else if (file.name.toLowerCase().endsWith('.docx')) {
        const arrayBuffer = await file.arrayBuffer();
        const res = await mammoth.extractRawText({ arrayBuffer });
        input = { text: res.value };
      } else {
        const text = await file.text();
        input = { text };
      }
      
      setProcessState({ step: ProcessStep.ENHANCING, message: 'AI is synthesizing your career impact...', progress: 50 });
      const rawData = await processResume(input, instructions, jobTitle);
      
      setProcessState({ step: ProcessStep.GENERATING, message: 'Assembling visual profile...', progress: 85 });
      setResult(syncSlidesToPreview(rawData));
      setProcessState({ step: ProcessStep.COMPLETED, message: 'Profile Generated Successfully!', progress: 100 });
      setViewMode('details');
    } catch (error: any) {
      console.error("Processing Error:", error);
      setProcessState({ step: ProcessStep.ERROR, message: error.message || 'Processing failed.', progress: 0 });
    }
  }, []);

  const reset = () => {
    setResult(null);
    setProcessState({ step: ProcessStep.IDLE, message: '', progress: 0 });
    setIsEditing(false);
    setViewMode('details');
  };

  const handleUpdateResult = (updatedResult: ResumeProcessingResult) => {
    const synced = syncSlidesToPreview(updatedResult);
    setResult(synced);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans selection:bg-blue-100 selection:text-blue-900 overflow-x-hidden">
      <header className="bg-white/80 backdrop-blur-md border-b border-slate-200 px-4 md:px-8 py-4 flex items-center justify-between sticky top-0 z-[100]">
        <div className="flex items-center">
          <C5iLogo />
        </div>
        {result && (
          <button 
            onClick={reset}
            className="flex items-center gap-2 text-sm font-black text-slate-500 hover:text-blue-600 transition-all px-4 py-2 rounded-xl hover:bg-slate-50"
          >
            <ChevronLeft className="w-4 h-4" />
            <span className="hidden sm:inline">New Analysis</span>
            <span className="sm:hidden">New</span>
          </button>
        )}
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full p-4 md:p-8 lg:p-12">
        {!result && processState.step === ProcessStep.IDLE && (
          <div className="max-w-4xl mx-auto space-y-12 py-12 animate-in fade-in slide-in-from-bottom-12 duration-1000">
            <div className="text-center space-y-4">
              <h2 className="text-3xl md:text-5xl font-black text-slate-900 tracking-tight leading-tight">
                Precision. Impact. Visibility.<br />
                Craft your <span className="text-[#2563eb]">C5I ONEPAGER.</span>
              </h2>
              <p className="text-lg md:text-xl text-slate-400 font-medium italic">
                Advanced AI Analysis • Redacted Professional Profiles
              </p>
            </div>
            <ResumeUploader onProcess={handleProcess} />
          </div>
        )}

        {(processState.step !== ProcessStep.IDLE && processState.step !== ProcessStep.COMPLETED) && (
          <div className="max-w-xl mx-auto mt-24">
            <ProcessingStatus state={processState} />
          </div>
        )}

        {result && processState.step === ProcessStep.COMPLETED && (
          <div className="space-y-8 animate-in fade-in zoom-in-95 duration-700">
            <div className="bg-white border border-slate-100 p-4 rounded-[2rem] md:rounded-[3rem] shadow-xl shadow-slate-200/40 flex flex-col lg:flex-row items-center justify-between gap-6">
              <div className="flex items-center gap-4 w-full md:w-auto px-2">
                <div className="bg-[#D1FAE5] p-3 rounded-[1.25rem]">
                    <CheckCircle2 className="text-[#10B981] w-7 h-7" />
                </div>
                <div>
                  <h3 className="text-xl font-black text-[#0f172a] leading-none mb-1">Results Ready</h3>
                  <p className="text-xs text-[#64748b] italic font-medium">Confidential profile optimized.</p>
                </div>
              </div>
              
              <div className="flex items-center gap-2 flex-wrap justify-center md:justify-end">
                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => setViewMode('details')}
                    className={`px-6 py-2.5 rounded-full text-sm font-black transition-all flex items-center gap-2 whitespace-nowrap shadow-sm ${viewMode === 'details' ? 'bg-[#2563eb] text-white' : 'bg-white border border-slate-200 text-[#0f172a] hover:bg-slate-50'}`}
                  >
                    <Layout className="w-4 h-4" />
                    Details
                  </button>
                  <button 
                    onClick={() => {
                      setViewMode('preview');
                      setIsEditing(false);
                    }}
                    className={`px-6 py-2.5 rounded-full text-sm font-black transition-all flex items-center gap-2 whitespace-nowrap shadow-sm ${viewMode === 'preview' ? 'bg-[#2563eb] text-white' : 'bg-white border border-slate-200 text-[#0f172a] hover:bg-slate-50'}`}
                  >
                    <Eye className="w-4 h-4" />
                    Preview
                  </button>
                  <button 
                    onClick={() => setIsEditing(!isEditing)}
                    className={`px-6 py-2.5 rounded-full text-sm font-black transition-all flex items-center gap-2 whitespace-nowrap shadow-sm border ${isEditing ? 'bg-emerald-600 border-emerald-600 text-white' : 'bg-white border-slate-200 text-[#0f172a] hover:bg-slate-50'}`}
                  >
                    {isEditing ? <Check className="w-4 h-4" /> : <Edit3 className="w-4 h-4" />}
                    {isEditing ? 'Finish' : 'Edit'}
                  </button>
                </div>

                <div className="w-px h-8 bg-slate-200 mx-2 hidden md:block" />

                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => downloadPPT(result)}
                    className="bg-[#0f172a] hover:bg-slate-800 text-white px-7 py-2.5 rounded-full text-sm font-black shadow-lg transition-all flex items-center gap-2 whitespace-nowrap active:scale-95"
                  >
                    <Download className="w-4 h-4" />
                    PPTX
                  </button>
                  <button 
                    onClick={() => downloadMaskedDOCX(result)}
                    className="bg-[#e2e8f0] hover:bg-[#cbd5e1] text-[#0f172a] px-7 py-2.5 rounded-full text-sm font-black transition-all flex items-center gap-2 border border-transparent whitespace-nowrap active:scale-95"
                  >
                    <ShieldCheck className="w-4 h-4 text-[#2563eb]" />
                    DOCX
                  </button>
                </div>
              </div>
            </div>

            <div className="relative">
              {viewMode === 'preview' ? (
                <div className="max-w-[1200px] mx-auto py-4">
                   <div className="p-4 md:p-8 bg-slate-200 rounded-[3rem] shadow-inner ring-1 ring-slate-300">
                      <OnePagerPreview data={result.onePager} />
                   </div>
                </div>
              ) : (
                <SlideViewer result={result} onUpdate={handleUpdateResult} isEditing={isEditing} />
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
