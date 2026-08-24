import React, { useEffect, useState } from 'react';
import { Loader2, Sparkles, FileText, BrainCircuit } from 'lucide-react';

const STAGES = [
  { text: 'Extracting document text...', icon: FileText },
  { text: 'Analyzing text & key concepts...', icon: BrainCircuit },
  { text: 'Generating AI summary & key points...', icon: Sparkles },
];

export default function LoadingState({ message }) {
  const [stageIndex, setStageIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setStageIndex((prev) => (prev + 1) % STAGES.length);
    }, 2500);
    return () => clearInterval(interval);
  }, []);

  const CurrentIcon = STAGES[stageIndex].icon;
  const currentStatus = message || STAGES[stageIndex].text;

  return (
    <div className="w-full max-w-2xl mx-auto bg-white rounded-2xl p-10 border border-slate-200 shadow-sm text-center">
      <div className="flex justify-center mb-5">
        <div className="relative w-16 h-16 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600 shadow-inner">
          <Loader2 className="w-8 h-8 animate-spin stroke-[2]" />
          <div className="absolute -bottom-1 -right-1 bg-white p-1 rounded-full shadow-sm">
            <CurrentIcon className="w-4 h-4 text-blue-600" />
          </div>
        </div>
      </div>

      <h3 className="text-lg font-semibold text-slate-800 mb-2">
        Processing Your Document
      </h3>

      <p className="text-slate-500 text-sm font-medium animate-pulse min-h-[1.5rem]">
        {currentStatus}
      </p>

      {/* Progress bar simulation */}
      <div className="w-48 h-1.5 bg-slate-100 rounded-full mx-auto mt-6 overflow-hidden">
        <div className="h-full bg-blue-600 rounded-full animate-indeterminate" />
      </div>
    </div>
  );
}
