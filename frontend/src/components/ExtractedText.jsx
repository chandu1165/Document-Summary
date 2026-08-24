import React, { useState } from 'react';
import { ChevronDown, ChevronUp, FileCode, Copy, Check } from 'lucide-react';

export default function ExtractedText({ text, wordCount, charCount }) {
  const [isOpen, setIsOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  if (!text) return null;

  const handleCopyText = (e) => {
    e.stopPropagation();
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="w-full bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden mb-6">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full p-5 text-left flex items-center justify-between bg-slate-50/50 hover:bg-slate-100/50 transition-colors"
      >
        <div className="flex items-center gap-2.5">
          <FileCode className="w-5 h-5 text-slate-500" />
          <span className="font-semibold text-slate-800">Extracted Document Text</span>
          <span className="text-xs px-2 py-0.5 rounded-full bg-slate-200 text-slate-600 font-medium ml-2">
            {wordCount ? `${wordCount.toLocaleString()} words` : `${charCount || text.length} chars`}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleCopyText}
            className="px-2.5 py-1 rounded text-xs font-medium bg-white hover:bg-slate-100 text-slate-600 border border-slate-200 flex items-center gap-1 transition-colors"
            title="Copy raw extracted text"
          >
            {copied ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
          {isOpen ? <ChevronUp className="w-5 h-5 text-slate-400" /> : <ChevronDown className="w-5 h-5 text-slate-400" />}
        </div>
      </button>

      {isOpen && (
        <div className="p-5 border-t border-slate-200 bg-slate-900 text-slate-200 text-xs sm:text-sm font-mono overflow-x-auto max-h-96">
          <pre className="whitespace-pre-wrap font-sans leading-relaxed">{text}</pre>
        </div>
      )}
    </div>
  );
}
