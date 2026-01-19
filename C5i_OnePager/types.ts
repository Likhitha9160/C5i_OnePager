
export interface SkillCategory {
  category: string;
  skills: string[];
}

export interface OnePagerData {
  name: string;
  jobTitle: string;
  experienceYears: string;
  summary: string;
  academics: string[];
  experienceBullets: string[];
  skillsCategorized: SkillCategory[];
  certifications: string[];
}

// Explicitly define Slide interface for use in results and components
export interface Slide {
  title: string;
  bullets: string[];
}

export interface ResumeProcessingResult {
  onePager: OnePagerData;
  // Use the exported Slide interface
  slides: Slide[];
  metadata: {
    name: string;
    jobTitle: string;
    experienceYears: string;
    skillsCount: number;
  };
  maskedContent: {
    name: string;
    jobTitle: string;
    summary: string;
    skills: string[];
    academics: string[];
    certifications: string[];
    experience: {
      role: string;
      companyType: string;
      highlights: string[];
    }[];
  };
}

export enum ProcessStep {
  IDLE = 'IDLE',
  EXTRACTING = 'EXTRACTING',
  ENHANCING = 'ENHANCING',
  GENERATING = 'GENERATING',
  COMPLETED = 'COMPLETED',
  ERROR = 'ERROR'
}

export interface ProcessState {
  step: ProcessStep;
  message: string;
  progress: number;
}
