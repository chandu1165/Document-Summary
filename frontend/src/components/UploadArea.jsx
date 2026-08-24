import React, { useState, useRef } from 'react';
import { UploadCloud, FileText, Image as ImageIcon, AlertCircle } from 'lucide-react';

const ALLOWED_TYPES = ['application/pdf', 'image/png', 'image/jpeg', 'image/jpg'];
const ALLOWED_EXTENSIONS = ['.pdf', '.png', '.jpg', '.jpeg'];
const MAX_SIZE_MB = 10;
const MAX_SIZE_BYTES = MAX_SIZE_MB * 1024 * 1024;

export default function UploadArea({ onFileSelected, disabled }) {
  const [isDragging, setIsDragging] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);
  const fileInputRef = useRef(null);

  const validateFile = (file) => {
    setErrorMsg(null);
    if (!file) return false;

    const extension = '.' + file.name.split('.').pop().toLowerCase();
    
    if (!ALLOWED_EXTENSIONS.includes(extension)) {
      setErrorMsg('Unsupported file type. Please upload a PDF, PNG, JPG, or JPEG file.');
      return false;
    }

    if (file.size > MAX_SIZE_BYTES) {
      setErrorMsg(`File is too large. Please upload a file smaller than ${MAX_SIZE_MB} MB.`);
      return false;
    }

    if (file.size === 0) {
      setErrorMsg('The selected file is empty.');
      return false;
    }

    return true;
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file && validateFile(file)) {
      onFileSelected(file);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!disabled) setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    if (disabled) return;

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      if (validateFile(file)) {
        onFileSelected(file);
      }
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => !disabled && fileInputRef.current?.click()}
        className={`relative border-2 border-dashed rounded-2xl p-8 sm:p-12 text-center transition-all duration-200 cursor-pointer ${
          isDragging
            ? 'border-blue-500 bg-blue-50/70 scale-[1.01]'
            : 'border-slate-300 hover:border-blue-400 bg-white hover:bg-slate-50/50 shadow-sm'
        } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.png,.jpg,.jpeg,application/pdf,image/png,image/jpeg"
          onChange={handleFileChange}
          disabled={disabled}
          className="hidden"
        />

        <div className="flex justify-center mb-4">
          <div className="w-16 h-16 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 shadow-inner">
            <UploadCloud className="w-8 h-8 stroke-[1.75]" />
          </div>
        </div>

        <h3 className="text-xl font-semibold text-slate-800 mb-2">
          Drag & drop your document here
        </h3>
        <p className="text-slate-500 mb-6 text-sm">
          or{' '}
          <span className="text-blue-600 font-medium hover:underline">
            choose a file
          </span>{' '}
          from your device
        </p>

        <div className="flex flex-wrap items-center justify-center gap-2 mb-4 text-xs font-medium text-slate-500">
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 border border-slate-200">
            <FileText className="w-3.5 h-3.5 text-red-500" /> PDF
          </span>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 border border-slate-200">
            <ImageIcon className="w-3.5 h-3.5 text-blue-500" /> PNG
          </span>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 border border-slate-200">
            <ImageIcon className="w-3.5 h-3.5 text-emerald-500" /> JPG / JPEG
          </span>
        </div>

        <p className="text-xs text-slate-400">
          Maximum file size: <span className="font-semibold">{MAX_SIZE_MB} MB</span>
        </p>
      </div>

      {errorMsg && (
        <div className="mt-4 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2.5 animate-fadeIn">
          <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
          <span>{errorMsg}</span>
        </div>
      )}
    </div>
  );
}
