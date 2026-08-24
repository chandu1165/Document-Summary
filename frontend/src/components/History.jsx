import React from 'react';
import { History as HistoryIcon, Clock, Trash2, ArrowRight, X } from 'lucide-react';

export default function History({ historyItems, onSelectHistory, onClearHistory, onClose }) {
  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex justify-end animate-fadeIn">
      <div className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <HistoryIcon className="w-5 h-5 text-blue-600" />
            <h3 className="font-bold text-slate-800 text-lg">Recent Summaries</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {historyItems.length === 0 ? (
            <div className="text-center py-12 text-slate-400">
              <Clock className="w-10 h-10 mx-auto mb-2 opacity-50" />
              <p className="text-sm">No recent document summaries found.</p>
            </div>
          ) : (
            historyItems.map((item) => (
              <div
                key={item.id}
                onClick={() => {
                  onSelectHistory(item);
                  onClose();
                }}
                className="p-4 rounded-xl border border-slate-200 hover:border-blue-300 hover:bg-blue-50/30 transition-all cursor-pointer group"
              >
                <div className="flex items-start justify-between gap-2 mb-1.5">
                  <h4 className="font-semibold text-slate-800 text-sm truncate max-w-[200px]" title={item.fileName}>
                    {item.fileName}
                  </h4>
                  <span className="text-[10px] font-medium uppercase px-2 py-0.5 rounded bg-slate-100 text-slate-600 shrink-0">
                    {item.summaryLength}
                  </span>
                </div>

                <p className="text-xs text-slate-500 line-clamp-2 mb-2 leading-relaxed">
                  {item.summary}
                </p>

                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span>{new Date(item.timestamp).toLocaleString()}</span>
                  <span className="text-blue-600 font-medium group-hover:translate-x-0.5 transition-transform flex items-center gap-1">
                    View <ArrowRight className="w-3 h-3" />
                  </span>
                </div>
              </div>
            ))
          )}
        </div>

        {historyItems.length > 0 && (
          <div className="p-4 border-t border-slate-100 bg-slate-50">
            <button
              onClick={onClearHistory}
              className="w-full py-2 px-4 rounded-xl text-xs font-semibold text-red-600 hover:bg-red-50 border border-red-200 flex items-center justify-center gap-1.5 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear Recent History
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
