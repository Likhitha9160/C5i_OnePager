
import React, { useState, useRef } from 'react';
import { Upload, HelpCircle, Briefcase, Wand2, Sparkles, FileText, CheckCircle2 } from 'lucide-react';

interface Props {
  onProcess: (file: File, jobTitle: string, instructions: string) => void;
}

export const ResumeUploader: React.FC<Props> = ({ onProcess }) => {
  const [file, setFile] = useState<File | null>(null);
  const [jobTitle, setJobTitle] = useState('');
  const [instructions, setInstructions] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const presets = [
    "Make it ATS-friendly",
    "Quantify achievements",
    "Focus on leadership",
    "Highlight technical skills",
    "Simplify for HR"
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (file && jobTitle) {
      onProcess(file, jobTitle, instructions);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0] || null;
    if (selectedFile) {
      setFile(selectedFile);
    }
  };

  const handleClearFile = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation(); 
    setFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white p-5 md:p-8 rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-100 space-y-6 md:space-y-8">
      <div className="space-y-5 md:space-y-6">
        <div>
          <span className="text-slate-800 font-bold mb-2 md:mb-3 flex items-center gap-2 text-sm md:text-base">
            <FileText className="w-4 h-4 md:w-5 md:h-5 text-blue-600" />
            Resume
          </span>
          
          <div className="relative mt-1">
            <input 
              id="file-upload"
              ref={fileInputRef}
              type="file" 
              className="sr-only" 
              accept=".pdf,.doc,.docx" 
              onChange={handleFileChange}
            />
            
            <label 
              htmlFor="file-upload"
              className={`flex flex-col items-center justify-center px-4 pt-6 pb-6 md:px-6 md:pt-8 md:pb-8 border-2 border-dashed rounded-xl md:rounded-2xl transition-all cursor-pointer ${file ? 'border-blue-400 bg-blue-50/50' : 'border-slate-200 hover:border-blue-300 hover:bg-slate-50'}`}
            >
              <div className="space-y-2 text-center pointer-events-none">
                {file ? (
                  <div className="flex flex-col items-center animate-in zoom-in-95 duration-300 pointer-events-auto">
                    <CheckCircle2 className="h-10 w-10 md:h-12 md:w-12 text-blue-500 mb-2" />
                    <p className="text-xs md:text-sm font-bold text-slate-800 truncate max-w-[200px] md:max-w-md">{file.name}</p>
                    <button 
                      type="button" 
                      onClick={handleClearFile}
                      className="text-[10px] md:text-xs text-red-500 hover:underline mt-1 font-bold z-10"
                    >
                      Change file
                    </button>
                  </div>
                ) : (
                  <>
                    <Upload className="mx-auto h-10 w-10 md:h-12 md:w-12 text-slate-400 group-hover:text-blue-500" />
                    <p className="text-xs md:text-sm text-slate-600 font-medium">Upload or drag and drop</p>
                    <p className="text-[10px] md:text-xs text-slate-400">PDF, DOC, DOCX supported</p>
                  </>
                )}
              </div>
            </label>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
          <div className="space-y-2 md:space-y-3">
            <label className="text-slate-800 font-bold flex items-center gap-2 text-xs md:text-sm">
              <Briefcase className="w-3.5 h-3.5 md:w-4 h-4 text-blue-600" />
              Job Title
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Full Stack Engineer"
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none bg-slate-50/50 text-sm md:text-base"
              value={jobTitle}
              onChange={(e) => setJobTitle(e.target.value)}
            />
          </div>
          <div className="space-y-2 md:space-y-3">
            <label className="text-slate-800 font-bold flex items-center gap-2 text-xs md:text-sm">
              <HelpCircle className="w-3.5 h-3.5 md:w-4 h-4 text-blue-600" />
              Instructions
            </label>
            <input
              type="text"
              placeholder="e.g. Add cloud keywords..."
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none bg-slate-50/50 text-sm md:text-base"
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
            />
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Quick Instructions</p>
          <div className="flex flex-wrap gap-2">
            {presets.map(preset => (
              <button
                key={preset}
                type="button"
                onClick={() => setInstructions(preset)}
                className={`px-3 py-1.5 rounded-full text-[10px] md:text-xs font-semibold border transition-all ${instructions === preset ? 'bg-blue-600 border-blue-600 text-white' : 'bg-white border-slate-200 text-slate-600 hover:border-blue-400'}`}
              >
                {preset}
              </button>
            ))}
          </div>
        </div>
      </div>

      <button
        type="submit"
        disabled={!file || !jobTitle}
        className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-slate-200 disabled:text-slate-400 text-white font-bold py-4 md:py-5 rounded-xl shadow-lg shadow-blue-200/50 transition-all flex items-center justify-center gap-2 md:gap-3 group relative overflow-hidden active:scale-95"
      >
        <Sparkles className="w-4 h-4 md:w-5 md:h-5" />
        <span className="text-base md:text-lg">Generate</span>
      </button>
    </form>
  );
};
