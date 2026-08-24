import React, { useState, useEffect } from 'react';
import { extractDocument, summarizeDocument } from './services/api';
import UploadArea from './components/UploadArea';
import FileInfo from './components/FileInfo';
import SummaryOptions from './components/SummaryOptions';
import LoadingState from './components/LoadingState';
import SummaryResult from './components/SummaryResult';
import KeyPoints from './components/KeyPoints';
import ExtractedText from './components/ExtractedText';
import History from './components/History';
import { FileText, Sparkles, History as HistoryIcon, AlertCircle, RefreshCw } from 'lucide-react';

const STORAGE_KEY = 'document_summary_history_v1';

export default function App() {
  const [fileData, setFileData] = useState(null);
  const [summaryLength, setSummaryLength] = useState('medium');
  const [loading, setLoading] = useState(false);
  const [loadingMsg, setLoadingMsg] = useState('');
  const [summaryResult, setSummaryResult] = useState(null);
  const [error, setError] = useState(null);

  // Client-side history
  const [historyItems, setHistoryItems] = useState([]);
  const [showHistory, setShowHistory] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        setHistoryItems(JSON.parse(saved));
      }
    } catch (e) {
      console.error('Failed to load history from localStorage:', e);
    }
  }, []);

  const saveToHistory = (item) => {
    const newHistory = [item, ...historyItems.filter((h) => h.id !== item.id)].slice(0, 15);
    setHistoryItems(newHistory);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newHistory));
    } catch (e) {
      console.error('Failed to save history to localStorage:', e);
    }
  };

  const handleClearHistory = () => {
    setHistoryItems([]);
    localStorage.removeItem(STORAGE_KEY);
  };

  const handleFileSelected = async (file) => {
    setError(null);
    setSummaryResult(null);
    setLoading(true);
    setLoadingMsg('Uploading & extracting document text...');

    try {
      const result = await extractDocument(file);
      if (result.success) {
        setFileData(result);
        if (!result.text || result.text.trim().length === 0) {
          setError('No readable text was detected in this document.');
        }
      }
    } catch (err) {
      setError(err.message || 'Failed to extract text from document.');
      setFileData(null);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateSummary = async () => {
    if (!fileData || !fileData.text) {
      setError('Please upload a document with readable text first.');
      return;
    }

    setError(null);
    setLoading(true);
    setLoadingMsg('Analyzing text & generating AI summary...');

    try {
      const response = await summarizeDocument(fileData.text, summaryLength);
      if (response.success) {
        setSummaryResult({
          summary: response.summary,
          keyPoints: response.key_points,
        });

        // Save entry to recent history
        saveToHistory({
          id: Date.now().toString(),
          fileName: fileData.file_name,
          timestamp: new Date().toISOString(),
          summaryLength,
          summary: response.summary,
          keyPoints: response.key_points,
          extractedText: fileData.text,
          wordCount: fileData.word_count,
        });
      }
    } catch (err) {
      setError(err.message || 'Summary generation failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setFileData(null);
    setSummaryResult(null);
    setError(null);
    setLoading(false);
  };

  const handleSelectHistoryItem = (item) => {
    setFileData({
      file_name: item.fileName,
      file_type: 'History Entry',
      file_size: 0,
      page_count: 1,
      text: item.extractedText || '',
      word_count: item.wordCount || 0,
    });
    setSummaryResult({
      summary: item.summary,
      keyPoints: item.keyPoints || [],
    });
    setSummaryLength(item.summaryLength || 'medium');
    setError(null);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between">
      <div>
        {/* Header */}
        <header className="bg-white border-b border-slate-200 sticky top-0 z-40">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-md shadow-blue-500/20">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-slate-900 tracking-tight leading-none">
                  Document Summary Assistant
                </h1>
                <p className="text-xs text-slate-500 mt-1 hidden sm:block">
                  AI-powered document extraction & summarization
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowHistory(true)}
                className="px-3 py-2 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center gap-1.5 transition-colors relative"
                title="View recent summaries"
              >
                <HistoryIcon className="w-4 h-4 text-slate-600" />
                <span className="hidden sm:inline">History</span>
                {historyItems.length > 0 && (
                  <span className="w-5 h-5 rounded-full bg-blue-600 text-white text-[10px] flex items-center justify-center font-bold">
                    {historyItems.length}
                  </span>
                )}
              </button>
            </div>
          </div>
        </header>

        {/* Hero & Main Section */}
        <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
          {!summaryResult && !loading && !fileData && (
            <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-12">
              <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mb-3">
                Summarize Documents <span className="text-blue-600">in Seconds</span>
              </h2>
              <p className="text-slate-600 text-base sm:text-lg">
                Upload a PDF or image scan. Our system extracts text and generates clear, accurate AI summaries.
              </p>
            </div>
          )}

          {/* Error Banner */}
          {error && (
            <div className="max-w-2xl mx-auto mb-6 p-4 rounded-2xl bg-red-50 border border-red-200 text-red-800 text-sm flex items-start gap-3 shadow-sm">
              <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
              <div className="flex-1">
                <h4 className="font-semibold mb-0.5">Notice</h4>
                <p className="text-red-700">{error}</p>
              </div>
              <button
                onClick={() => setError(null)}
                className="text-red-400 hover:text-red-600 font-bold text-xs"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* Dynamic Content Stages */}
          {loading ? (
            <LoadingState message={loadingMsg} />
          ) : summaryResult ? (
            <div className="max-w-3xl mx-auto space-y-6">
              {fileData && (
                <FileInfo fileData={fileData} onRemove={handleReset} disabled={loading} />
              )}
              <SummaryResult
                summary={summaryResult.summary}
                fileName={fileData?.file_name}
                onReset={handleReset}
              />
              <KeyPoints keyPoints={summaryResult.keyPoints} />
              {fileData?.text && (
                <ExtractedText
                  text={fileData.text}
                  wordCount={fileData.word_count}
                  charCount={fileData.extracted_length}
                />
              )}
            </div>
          ) : fileData ? (
            <div className="space-y-6">
              <FileInfo fileData={fileData} onRemove={handleReset} disabled={loading} />
              <SummaryOptions
                selectedLength={summaryLength}
                onSelectLength={setSummaryLength}
                onGenerate={handleGenerateSummary}
                disabled={loading || !fileData.text}
              />
              {fileData.text && (
                <div className="max-w-2xl mx-auto">
                  <ExtractedText
                    text={fileData.text}
                    wordCount={fileData.word_count}
                    charCount={fileData.extracted_length}
                  />
                </div>
              )}
            </div>
          ) : (
            <UploadArea onFileSelected={handleFileSelected} disabled={loading} />
          )}
        </main>
      </div>

      {/* History Drawer Modal */}
      {showHistory && (
        <History
          historyItems={historyItems}
          onSelectHistory={handleSelectHistoryItem}
          onClearHistory={handleClearHistory}
          onClose={() => setShowHistory(false)}
        />
      )}

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-6 mt-12 text-center text-xs text-slate-500">
        <div className="max-w-5xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>Document Summary Assistant • Technical Assessment Project</span>
          <span>PDF & Image OCR • AI Powered</span>
        </div>
      </footer>
    </div>
  );
}
