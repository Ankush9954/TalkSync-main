import React, { useState, useEffect } from 'react';
import { getGlossary, addGlossaryTerm, deleteGlossaryTerm } from '../services/api.js';

export default function GlossaryPanel({ onClose }) {
  const [glossary, setGlossary] = useState({});
  const [loading, setLoading] = useState(true);
  const [newTerm, setNewTerm] = useState('');
  const [newReplacement, setNewReplacement] = useState('');
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadGlossary();
  }, []);

  const loadGlossary = () => {
    setLoading(true);
    getGlossary()
      .then(data => setGlossary(data.glossary || {}))
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!newTerm.trim() || !newReplacement.trim()) return;
    setSaving(true);
    try {
      const data = await addGlossaryTerm(newTerm.trim(), newReplacement.trim());
      setGlossary(data.glossary);
      setNewTerm('');
      setNewReplacement('');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (term) => {
    try {
      const data = await deleteGlossaryTerm(term);
      setGlossary(data.glossary);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <aside className="w-72 border-l border-dark-500 bg-dark-800 flex flex-col shrink-0">
      <div className="px-5 py-4 border-b border-dark-600 flex items-center justify-between shrink-0">
        <div>
          <h3 className="text-sm font-semibold text-gray-300">📚 Custom Glossary</h3>
          <p className="text-xs text-gray-500 mt-0.5">Terms are replaced before translation</p>
        </div>
        <button onClick={onClose} className="text-gray-500 hover:text-gray-300 text-lg leading-none">✕</button>
      </div>

      {/* Add Term Form */}
      <div className="px-5 py-4 border-b border-dark-600 shrink-0">
        <form onSubmit={handleAdd} className="space-y-2">
          <input
            className="input w-full text-xs"
            placeholder="Term (e.g. ROI, deadline)"
            value={newTerm}
            onChange={e => setNewTerm(e.target.value)}
          />
          <input
            className="input w-full text-xs"
            placeholder="Replacement / translation"
            value={newReplacement}
            onChange={e => setNewReplacement(e.target.value)}
          />
          <button
            type="submit"
            disabled={saving || !newTerm.trim() || !newReplacement.trim()}
            className="btn-primary w-full text-xs py-1.5"
          >
            {saving ? 'Adding...' : '+ Add Term'}
          </button>
        </form>
        {error && (
          <div className="mt-2 text-xs text-red-400">
            ⚠️ {error} — Is the server running?
          </div>
        )}
      </div>

      {/* Glossary List */}
      <div className="flex-1 overflow-y-auto">
        {loading ? (
          <div className="text-center text-xs text-gray-500 py-8">Loading...</div>
        ) : Object.keys(glossary).length === 0 ? (
          <div className="text-center text-xs text-gray-600 py-8 px-4">No glossary terms yet. Add some above.</div>
        ) : (
          <div className="divide-y divide-dark-600">
            {Object.entries(glossary).map(([term, replacement]) => (
              <div key={term} className="px-5 py-3 flex items-center justify-between gap-2 hover:bg-dark-700/40 transition-colors">
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-medium text-gray-200 truncate">{term}</div>
                  <div className="text-xs text-gray-500 truncate lang-devanagari">{replacement}</div>
                </div>
                <button
                  onClick={() => handleDelete(term)}
                  className="text-gray-600 hover:text-red-400 transition-colors shrink-0 text-xs"
                  title={`Remove "${term}"`}
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="px-5 py-3 border-t border-dark-600 text-xs text-gray-500">
        {Object.keys(glossary).length} term{Object.keys(glossary).length !== 1 ? 's' : ''}
      </div>
    </aside>
  );
}
