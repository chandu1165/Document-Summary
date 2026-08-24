import React from 'react';
import { Sparkles } from 'lucide-react';

const OPTIONS = [
  { id: 'short', label: 'Short', target: '100–150 words', desc: 'Quick overview' },
  { id: 'medium', label: 'Medium', target: '200–300 words', desc: 'Balanced summary' },
  { id: 'long', label: 'Long', target: '350–500 words', desc: 'Detailed analysis' },
];

export default function SummaryOptions({ selectedLength, onSelectLength, onGenerate, disabled }) {
  return (
    <div className="w-full max-w-2xl mx-auto bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
      <h4 className="text-sm font-semibold text-slate-700 uppercase tracking-wider mb-4">
        Select Summary Length
      </h4>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
        {OPTIONS.map((option) => {
          const isSelected = selectedLength === option.id;
          return (
            <button
              key={option.id}
              type="button"
              onClick={() => onSelectLength(option.id)}
              disabled={disabled}
              className={`p-3.5 rounded-xl border text-left transition-all ${
                isSelected
                  ? 'border-blue-600 bg-blue-50/60 ring-2 ring-blue-500/20 text-blue-900 font-medium'
                  : 'border-slate-200 hover:border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
              } ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
            >
              <div className="flex items-center justify-between">
                <span className="font-semibold text-sm">{option.label}</span>
                <span className={`w-2 h-2 rounded-full ${isSelected ? 'bg-blue-600' : 'bg-slate-300'}`} />
              </div>
              <p className="text-xs text-slate-500 mt-1">{option.target}</p>
            </button>
          );
        })}
      </div>

      <button
        onClick={onGenerate}
        disabled={disabled}
        className={`w-full py-3.5 px-6 rounded-xl font-semibold text-white bg-blue-600 hover:bg-blue-700 active:bg-blue-800 shadow-md shadow-blue-500/10 flex items-center justify-center gap-2 transition-all ${
          disabled ? 'opacity-50 cursor-not-allowed shadow-none' : 'hover:scale-[1.005]'
        }`}
      >
        <Sparkles className="w-5 h-5 text-blue-200 animate-pulse" />
        <span>Generate Summary</span>
      </button>
    </div>
  );
}
