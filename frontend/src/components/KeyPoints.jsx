import React from 'react';
import { CheckCircle2, ListChecks } from 'lucide-react';

export default function KeyPoints({ keyPoints }) {
  if (!keyPoints || keyPoints.length === 0) return null;

  return (
    <div className="w-full bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-sm mb-6">
      <div className="flex items-center gap-2 mb-4 pb-4 border-b border-slate-100">
        <ListChecks className="w-5 h-5 text-blue-600" />
        <h3 className="text-xl font-bold text-slate-800">Key Points & Main Takeaways</h3>
      </div>

      <ul className="space-y-3">
        {keyPoints.map((point, index) => (
          <li key={index} className="flex items-start gap-3 text-slate-700 text-sm sm:text-base leading-relaxed">
            <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
            <span>{point}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
