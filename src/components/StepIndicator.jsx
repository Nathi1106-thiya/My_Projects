import { memo } from 'react';
import { Check } from 'lucide-react';

const ACTIVE_NODE = {
  iris: 'bg-gradient-to-br from-[#4c5fd5] to-[#6374e4] text-white ring-4 ring-indigo-500/15 shadow-[0_4px_12px_-3px_rgba(76,95,213,0.45)]',
  sage: 'bg-gradient-to-br from-[#1f8a82] to-[#2ba098] text-white ring-4 ring-teal-500/15 shadow-[0_4px_12px_-3px_rgba(31,138,130,0.45)]',
  sand: 'bg-gradient-to-br from-[#b87c2b] to-[#cc8f3c] text-white ring-4 ring-amber-500/18 shadow-[0_4px_12px_-3px_rgba(184,124,43,0.4)]',
};

function StepIndicator({ steps, currentStep, accent = 'iris', className = '' }) {
  const activeStyle = ACTIVE_NODE[accent] || ACTIVE_NODE.iris;

  return (
    <div className={`no-print no-scrollbar overflow-x-auto ${className}`}>
      <div className="flex min-w-max items-center justify-start gap-1.5 px-2 py-1.5 sm:mx-auto sm:justify-center sm:gap-2.5">
        {steps.map((step, index) => {
          const stepNumber = index + 1;
          const isCompleted = stepNumber < currentStep;
          const isCurrent = stepNumber === currentStep;
          return (
            <div key={step} className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
              <div className="flex items-center gap-1.5">
                <div
                  className={`flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-extrabold transition-all duration-200 sm:h-7 sm:w-7 sm:text-xs ${
                    isCompleted
                      ? 'bg-emerald-500/90 text-white shadow-xs'
                      : isCurrent
                      ? `scale-105 ${activeStyle}`
                      : 'border border-slate-200/80 bg-white/60 text-slate-400'
                  }`}
                >
                  {isCompleted ? <Check className="h-3.5 w-3.5" strokeWidth={3} /> : stepNumber}
                </div>
                <span
                  className={`whitespace-nowrap text-[11px] font-bold transition-colors duration-200 sm:text-xs ${
                    isCurrent
                      ? 'text-[#1a2234]'
                      : isCompleted
                      ? 'text-emerald-700'
                      : 'text-slate-400'
                  }`}
                >
                  {step}
                </span>
              </div>
              {index < steps.length - 1 && (
                <div
                  className={`h-0.5 w-2.5 rounded-full transition-colors duration-200 sm:w-5 md:w-9 ${
                    isCompleted ? 'bg-emerald-400/80' : 'bg-slate-200/80'
                  }`}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default memo(StepIndicator);
