import React from 'react';
import { FileText, Image as ImageIcon, X, FileCheck, Layers, Type } from 'lucide-react';

export default function FileInfo({ fileData, onRemove, disabled }) {
  if (!fileData) return null;

  const formatFileSize = (bytes) => {
    if (!bytes || bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const isPdf = fileData.file_name?.toLowerCase().endsWith('.pdf') || fileData.file_type?.includes('pdf');

  return (
    <div className="w-full max-w-2xl mx-auto bg-white rounded-2xl p-5 border border-slate-200 shadow-sm transition-all">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3.5 min-w-0">
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${
            isPdf ? 'bg-red-50 text-red-600' : 'bg-blue-50 text-blue-600'
          }`}>
            {isPdf ? <FileText className="w-6 h-6" /> : <ImageIcon className="w-6 h-6" />}
          </div>

          <div className="min-w-0">
            <h4 className="font-semibold text-slate-800 text-base truncate max-w-md" title={fileData.file_name}>
              {fileData.file_name}
            </h4>
            <div className="flex flex-wrap items-center gap-2 mt-1 text-xs text-slate-500">
              <span className="font-medium px-2 py-0.5 rounded-md bg-slate-100 uppercase tracking-wide">
                {fileData.file_name.split('.').pop() || 'file'}
              </span>
              <span>•</span>
              <span>{formatFileSize(fileData.file_size)}</span>
              {fileData.page_count && fileData.page_count > 0 && (
                <>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <Layers className="w-3 h-3" />
                    {fileData.page_count} {fileData.page_count === 1 ? 'page' : 'pages'}
                  </span>
                </>
              )}
              {fileData.word_count !== undefined && (
                <>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <Type className="w-3 h-3" />
                    {fileData.word_count.toLocaleString()} words
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        <button
          onClick={onRemove}
          disabled={disabled}
          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors disabled:opacity-40"
          title="Remove file"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {fileData.ocr_applied && (
        <div className="mt-3 pt-3 border-t border-slate-100 flex items-center gap-1.5 text-xs text-amber-700 bg-amber-50/60 px-3 py-1.5 rounded-lg">
          <FileCheck className="w-3.5 h-3.5 text-amber-600 shrink-0" />
          <span>Extracted using Optical Character Recognition (OCR).</span>
        </div>
      )}
    </div>
  );
}
