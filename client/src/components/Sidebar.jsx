import React, { useState } from 'react';

const LANG_COLORS = {
  en: 'text-blue-400',
  hi: 'text-purple-400',
  pa: 'text-teal-400',
};

export default function Sidebar({ transcripts, onClear }) {
  const [search, setSearch] = useState('');

  const filtered = transcripts.filter(t =>
    !search ||
    t.originalText.toLowerCase().includes(search.toLowerCase()) ||
    t.translatedText.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <aside className="w-72 border-r border-dark-500 bg-dark-800 flex flex-col shrink-0">
      {/* Header */}
      <div className="px-4 py-3 border-b border-dark-600">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm font-semibold text-gray-300">Session History</h3>
          {transcripts.length > 0 && (
            <button onClick={onClear} className="text-xs text-red-400 hover:text-red-300 transition-colors">
              Clear
            </button>
          )}
        </div>
        <input
          className="input w-full text-xs py-1.5"
          placeholder="Search transcripts..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      {/* Transcript list */}
      <div className="flex-1 overflow-y-auto">
        {filtered.length === 0 ? (
          <div className="text-center text-gray-600 text-xs py-10 px-4">
            {transcripts.length === 0 ? 'No translations yet. Start speaking.' : 'No results found.'}
          </div>
        ) : (
          <div className="divide-y divide-dark-600">
            {[...filtered].reverse().map(t => (
              <div key={t.id} className="px-4 py-3 hover:bg-dark-700/50 transition-colors">
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-1.5">
                    <span className={`text-xs font-medium ${LANG_COLORS[t.sourceLanguage] || 'text-gray-400'}`}>
                      {t.sourceLanguage?.toUpperCase()}
                    </span>
                    <span className="text-gray-600 text-xs">→</span>
                    <span className={`text-xs font-medium ${LANG_COLORS[t.targetLanguage] || 'text-gray-400'}`}>
                      {t.targetLanguage?.toUpperCase()}
                    </span>
                  </div>
                  <span className="text-xs text-gray-600">
                    {new Date(t.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <p className="text-xs text-gray-400 truncate mb-1" title={t.originalText}>
                  {t.originalText}
                </p>
                <p className="text-xs text-gray-300 truncate lang-devanagari" title={t.translatedText}>
                  {t.translatedText}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Footer stats */}
      <div className="px-4 py-3 border-t border-dark-600">
        <div className="text-xs text-gray-500">
          {transcripts.length} translation{transcripts.length !== 1 ? 's' : ''} this session
        </div>
      </div>
    </aside>
  );
}
