import React, { useState } from 'react';
import { Copy, Check, Download, RotateCcw, FileText } from 'lucide-react';

export default function SummaryResult({ summary, fileName, onReset }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (!summary) return;
    navigator.clipboard.writeText(summary);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    if (!summary) return;
    const content = `DOCUMENT SUMMARY\nSource File: ${fileName || 'Document'}\nDate: ${new Date().toLocaleDateString()}\n\n${summary}`;
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${(fileName || 'document').replace(/\.[^/.]+$/, '')}_summary.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="w-full bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-sm mb-6">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-4 pb-4 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <FileText className="w-5 h-5 text-blue-600" />
          <h3 className="text-xl font-bold text-slate-800">Summary</h3>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleCopy}
            className="px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center gap-1.5 transition-colors"
            title="Copy summary text"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                <span className="text-emerald-600 font-semibold">Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy</span>
              </>
            )}
          </button>

          <button
            onClick={handleDownload}
            className="px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center gap-1.5 transition-colors"
            title="Download summary as TXT"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download .txt</span>
          </button>

          {onReset && (
            <button
              onClick={onReset}
              className="px-3 py-1.5 rounded-lg text-xs font-medium bg-blue-50 hover:bg-blue-100 text-blue-700 flex items-center gap-1.5 transition-colors"
              title="Upload another document"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Upload Another</span>
            </button>
          )}
        </div>
      </div>

      <div className="prose prose-slate max-w-none text-slate-700 leading-relaxed space-y-4">
        {summary.split('\n\n').map((paragraph, idx) => (
          <p key={idx}>{paragraph}</p>
        ))}
      </div>
    </div>
  );
}
