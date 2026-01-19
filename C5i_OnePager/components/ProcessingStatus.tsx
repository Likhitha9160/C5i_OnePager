
import React from 'react';
import { ProcessState, ProcessStep } from '../types';
import { Loader2, AlertCircle } from 'lucide-react';

interface Props {
  state: ProcessState;
}

export const ProcessingStatus: React.FC<Props> = ({ state }) => {
  const isError = state.step === ProcessStep.ERROR;

  return (
    <div className="bg-white p-6 md:p-8 rounded-2xl shadow-xl border border-slate-100 text-center space-y-6">
      <div className="relative h-2 w-full bg-slate-100 rounded-full overflow-hidden">
        <div 
          className={`absolute top-0 left-0 h-full transition-all duration-700 rounded-full ${isError ? 'bg-red-500' : 'bg-blue-600 shadow-[0_0_8px_rgba(37,99,235,0.4)]'}`}
          style={{ width: `${state.progress}%` }}
        />
      </div>
      
      <div className="flex flex-col items-center gap-3 md:gap-4">
        {isError ? (
          <AlertCircle className="w-10 h-10 md:w-12 md:h-12 text-red-500 animate-bounce" />
        ) : (
          <Loader2 className="w-10 h-10 md:w-12 md:h-12 text-blue-600 animate-spin" />
        )}
        
        <div className="space-y-1 px-4">
          <h3 className={`text-lg md:text-xl font-bold uppercase tracking-tight ${isError ? 'text-red-600' : 'text-slate-800'}`}>
            {state.step === ProcessStep.ENHANCING ? 'Optimizing' : state.step.replace('_', ' ')}
          </h3>
          <p className="text-sm md:text-base text-slate-500 font-medium italic leading-tight">{state.message}</p>
        </div>
      </div>

      {!isError && (
        <div className="flex justify-between items-center px-2 md:px-4 pt-4 border-t border-slate-50">
          <StepIndicator active={state.progress >= 20} label="Analysis" />
          <div className="flex-1 h-px bg-slate-100 mx-1 md:mx-2" />
          <StepIndicator active={state.progress >= 50} label="Processing" />
          <div className="flex-1 h-px bg-slate-100 mx-1 md:mx-2" />
          <StepIndicator active={state.progress >= 80} label="Assembly" />
        </div>
      )}
    </div>
  );
};

const StepIndicator: React.FC<{active: boolean, label: string}> = ({active, label}) => (
  <div className="flex flex-col items-center gap-1.5">
    <div className={`w-2.5 h-2.5 md:w-3 md:h-3 rounded-full transition-all duration-700 ${active ? 'bg-blue-600 shadow-md shadow-blue-200' : 'bg-slate-200'}`} />
    <span className={`text-[8px] md:text-[10px] uppercase font-bold tracking-wider whitespace-nowrap ${active ? 'text-blue-600' : 'text-slate-400'}`}>
      {label}
    </span>
  </div>
);
