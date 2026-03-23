import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import { useSpeechRecognition } from '../hooks/useSpeechRecognition.js';
import { useSpeechSynthesis } from '../hooks/useSpeechSynthesis.js';
import { translate, getTranscripts, clearTranscripts } from '../services/api.js';
import Sidebar from '../components/Sidebar.jsx';
import SettingsPanel from '../components/SettingsPanel.jsx';
import GlossaryPanel from '../components/GlossaryPanel.jsx';

const LANG_LABELS = { en: 'English', hi: 'Hindi (हिन्दी)', pa: 'Punjabi (ਪੰਜਾਬੀ)' };
const LANG_SHORT = { en: 'EN', hi: 'HI', pa: 'PA' };

export default function LiveCallPage() {
  const { sessionId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  // Session context from URL params
  const clientName = searchParams.get('client') || 'Client';
  const platform = searchParams.get('platform') || 'zoom';
  const initLang = searchParams.get('lang') || 'hi';

  // Language config
  const [sourceLang, setSourceLang] = useState('en');
  const [targetLang, setTargetLang] = useState(initLang);

  // Role: "client" = speaking English, "team" = speaking Hindi/Punjabi
  const [role, setRole] = useState('client');

  // Transcript state
  const [transcripts, setTranscripts] = useState([]);
  const [isTranslating, setIsTranslating] = useState(false);
  const [manualText, setManualText] = useState('');
  const [error, setError] = useState(null);

  // UI panels
  const [activePanel, setActivePanel] = useState(null); // 'settings' | 'glossary' | null

  // Auto-scroll ref
  const transcriptEndRef = useRef(null);

  // Speech hooks
  const { speak, isSpeaking, stop: stopSpeaking, volume, setVolume, rate, setRate, isSupported: ttsSupported } = useSpeechSynthesis();

  const handleSpeechResult = useCallback(async (text) => {
    if (!text.trim()) return;
    await doTranslate(text);
  }, [sourceLang, targetLang, role, sessionId]);

  const { isListening, isSupported: sttSupported, interimTranscript, toggleListening, stopListening } = useSpeechRecognition({
    onResult: handleSpeechResult,
    language: sourceLang === 'en' ? 'en-US' : sourceLang === 'hi' ? 'hi-IN' : 'pa-IN',
  });

  // Load existing transcripts for this session on mount
  useEffect(() => {
    getTranscripts({ sessionId, limit: 100 })
      .then(data => setTranscripts(data.transcripts.reverse()))
      .catch(() => {}); // Silently fail if server not running
  }, [sessionId]);

  // Auto-scroll to latest
  useEffect(() => {
    transcriptEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [transcripts]);

  // Translate text and add to session
  const doTranslate = async (text) => {
    if (!text.trim() || isTranslating) return;
    setIsTranslating(true);
    setError(null);

    // Determine actual source/target based on role
    const actualSource = role === 'client' ? 'en' : targetLang;
    const actualTarget = role === 'client' ? targetLang : 'en';

    try {
      const result = await translate(text, actualTarget, actualSource, {
        saveTranscript: true,
        role,
        sessionId,
      });

      const entry = {
        id: result.id || Date.now(),
        originalText: text,
        translatedText: result.translatedText,
        sourceLanguage: actualSource,
        targetLanguage: actualTarget,
        role,
        provider: result.provider,
        timestamp: result.timestamp || new Date().toISOString(),
      };

      setTranscripts(prev => [...prev, entry]);

      // Auto-play TTS for translated output
      speak(result.translatedText, actualTarget);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsTranslating(false);
    }
  };

  const handleManualSubmit = (e) => {
    e.preventDefault();
    if (!manualText.trim()) return;
    doTranslate(manualText);
    setManualText('');
  };

  const handleClearSession = async () => {
    if (!confirm('Clear all transcripts for this session?')) return;
    await clearTranscripts().catch(() => {});
    setTranscripts([]);
  };

  // Swap languages (bidirectional)
  const swapLanguages = () => {
    setSourceLang(targetLang);
    setTargetLang(sourceLang);
    setRole(role === 'client' ? 'team' : 'client');
  };

  const elapsed = useRef(0);
  const [timer, setTimer] = useState('00:00');
  useEffect(() => {
    const interval = setInterval(() => {
      elapsed.current += 1;
      const m = String(Math.floor(elapsed.current / 60)).padStart(2, '0');
      const s = String(elapsed.current % 60).padStart(2, '0');
      setTimer(`${m}:${s}`);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-dark-900 flex flex-col">
      {/* Top Bar */}
      <header className="border-b border-dark-500 px-5 py-3 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/')} className="text-gray-400 hover:text-white transition-colors text-sm">
            ← Dashboard
          </button>
          <div className="w-px h-4 bg-dark-400" />
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
            <span className="text-sm font-medium text-white">{clientName}</span>
            <span className="text-xs text-gray-500">· {platform}</span>
          </div>
          <span className="badge badge-green text-xs">{timer}</span>
        </div>

        {/* Language Controls */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-dark-700 rounded-lg px-3 py-2 border border-dark-500">
            <select
              className="bg-transparent text-sm text-gray-200 focus:outline-none cursor-pointer"
              value={sourceLang}
              onChange={e => setSourceLang(e.target.value)}
            >
              {Object.entries(LANG_LABELS).map(([code, label]) => (
                <option key={code} value={code}>{label}</option>
              ))}
            </select>
            <button onClick={swapLanguages} className="text-accent-purple hover:text-accent-purple-light transition-colors px-1" title="Swap languages (bidirectional)">
              ⇌
            </button>
            <select
              className="bg-transparent text-sm text-gray-200 focus:outline-none cursor-pointer"
              value={targetLang}
              onChange={e => setTargetLang(e.target.value)}
            >
              {Object.entries(LANG_LABELS).filter(([c]) => c !== sourceLang).map(([code, label]) => (
                <option key={code} value={code}>{label}</option>
              ))}
            </select>
          </div>

          {/* Role toggle */}
          <div className="flex items-center gap-1 bg-dark-700 rounded-lg p-1 border border-dark-500">
            {['client', 'team'].map(r => (
              <button
                key={r}
                onClick={() => setRole(r)}
                className={`text-xs px-3 py-1.5 rounded-md capitalize transition-all ${role === r ? 'bg-accent-purple text-white' : 'text-gray-400 hover:text-gray-200'}`}
              >
                {r}
              </button>
            ))}
          </div>

          {/* Panel toggles */}
          <button
            onClick={() => setActivePanel(activePanel === 'glossary' ? null : 'glossary')}
            className={`text-sm px-3 py-2 rounded-lg border transition-colors ${activePanel === 'glossary' ? 'bg-accent-purple/20 border-accent-purple text-purple-300' : 'border-dark-400 text-gray-400 hover:text-gray-200'}`}
            title="Custom Glossary"
          >
            📚 Glossary
          </button>
          <button
            onClick={() => setActivePanel(activePanel === 'settings' ? null : 'settings')}
            className={`text-sm px-3 py-2 rounded-lg border transition-colors ${activePanel === 'settings' ? 'bg-accent-purple/20 border-accent-purple text-purple-300' : 'border-dark-400 text-gray-400 hover:text-gray-200'}`}
            title="Settings"
          >
            ⚙️ Settings
          </button>
        </div>
      </header>

      {/* Main Layout */}
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar - transcript history */}
        <Sidebar transcripts={transcripts} onClear={handleClearSession} />

        {/* Main Panel */}
        <main className="flex-1 flex flex-col overflow-hidden">
          {/* Translation Display - Side by Side */}
          <div className="flex-1 grid grid-cols-2 gap-0 overflow-hidden">
            {/* Left: Original / Source */}
            <div className="flex flex-col border-r border-dark-500 overflow-hidden">
              <div className="px-5 py-3 border-b border-dark-600 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-2">
                  <span className="badge badge-blue">{LANG_SHORT[sourceLang]}</span>
                  <span className="text-sm text-gray-400">{LANG_LABELS[sourceLang]}</span>
                  <span className="text-xs text-gray-500">({role === 'client' ? 'Client' : 'Team'} speaking)</span>
                </div>
                {isListening && (
                  <div className="flex items-center gap-1.5 text-red-400 text-xs">
                    <span className="w-2 h-2 rounded-full bg-red-400 animate-pulse" />
                    Listening...
                  </div>
                )}
              </div>
              <div className="flex-1 overflow-y-auto p-5 space-y-3">
                {transcripts.map(t => (
                  <div key={t.id} className="animate-slide-up">
                    <div className="text-xs text-gray-500 mb-1">
                      {new Date(t.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                      <span className="ml-2 text-gray-600">{t.role}</span>
                    </div>
                    <div className="bg-dark-700 rounded-lg px-4 py-3 text-sm text-gray-100 border border-dark-500">
                      {t.originalText}
                    </div>
                  </div>
                ))}
                {interimTranscript && (
                  <div className="bg-dark-700/50 rounded-lg px-4 py-3 text-sm text-gray-400 italic border border-dark-600 border-dashed">
                    {interimTranscript}...
                  </div>
                )}
                {transcripts.length === 0 && !interimTranscript && (
                  <div className="flex flex-col items-center justify-center h-full text-center text-gray-600 py-20">
                    <div className="text-4xl mb-3">🎙️</div>
                    <p className="text-sm">Speak or type to begin translation</p>
                  </div>
                )}
                <div ref={transcriptEndRef} />
              </div>
            </div>

            {/* Right: Translation / Target */}
            <div className="flex flex-col overflow-hidden">
              <div className="px-5 py-3 border-b border-dark-600 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-2">
                  <span className="badge badge-purple">{LANG_SHORT[targetLang]}</span>
                  <span className="text-sm text-gray-400">{LANG_LABELS[targetLang]}</span>
                  <span className="text-xs text-gray-500">(Translation)</span>
                </div>
                {isTranslating && (
                  <div className="flex items-center gap-1.5 text-purple-400 text-xs">
                    <span className="inline-block w-3 h-3 border-2 border-purple-400 border-t-transparent rounded-full animate-spin" />
                    Translating...
                  </div>
                )}
                {isSpeaking && (
                  <button onClick={stopSpeaking} className="text-xs text-teal-400 hover:text-teal-300 flex items-center gap-1">
                    🔊 Stop audio
                  </button>
                )}
              </div>
              <div className="flex-1 overflow-y-auto p-5 space-y-3">
                {transcripts.map(t => (
                  <div key={t.id} className="animate-slide-up">
                    <div className="text-xs text-gray-500 mb-1 flex items-center gap-2">
                      {new Date(t.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                      <span className="text-gray-600">{t.provider}</span>
                    </div>
                    <div className="bg-dark-600 rounded-lg px-4 py-3 text-sm text-gray-100 border border-accent-purple/20 lang-devanagari flex items-start justify-between gap-2">
                      <span>{t.translatedText}</span>
                      <button
                        onClick={() => speak(t.translatedText, t.targetLanguage)}
                        className="shrink-0 text-gray-500 hover:text-teal-400 transition-colors"
                        title="Play audio"
                      >
                        🔊
                      </button>
                    </div>
                  </div>
                ))}
                {transcripts.length === 0 && (
                  <div className="flex flex-col items-center justify-center h-full text-center text-gray-600 py-20">
                    <div className="text-4xl mb-3">🌐</div>
                    <p className="text-sm">Translations will appear here</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Error Banner */}
          {error && (
            <div className="mx-5 mb-3 px-4 py-3 bg-red-900/30 border border-red-700 rounded-lg text-red-300 text-sm flex items-center justify-between">
              <span>⚠️ {error}</span>
              <button onClick={() => setError(null)} className="text-red-400 hover:text-red-200 ml-3">✕</button>
            </div>
          )}

          {/* Input Bar */}
          <div className="border-t border-dark-500 px-5 py-4 bg-dark-800 shrink-0">
            <form onSubmit={handleManualSubmit} className="flex gap-3">
              <input
                className="input flex-1"
                placeholder={`Type in ${LANG_LABELS[sourceLang]} to translate...`}
                value={manualText}
                onChange={e => setManualText(e.target.value)}
                disabled={isTranslating}
              />
              <button
                type="submit"
                className="btn-primary px-5"
                disabled={isTranslating || !manualText.trim()}
              >
                {isTranslating ? (
                  <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : 'Translate'}
              </button>

              {/* Mic Button */}
              {sttSupported ? (
                <button
                  type="button"
                  onClick={toggleListening}
                  className={`px-4 py-2 rounded-lg font-medium transition-all ${
                    isListening
                      ? 'bg-red-600 hover:bg-red-500 text-white recording-pulse'
                      : 'bg-dark-500 hover:bg-dark-400 text-gray-200 border border-dark-400'
                  }`}
                  title={isListening ? 'Stop listening' : 'Start speech recognition'}
                >
                  {isListening ? '⏹ Stop' : '🎙️ Speak'}
                </button>
              ) : (
                <div className="text-xs text-gray-500 flex items-center px-3">Speech API not supported in this browser</div>
              )}
            </form>
            {!sttSupported && (
              <p className="text-xs text-gray-500 mt-1">Use Chrome or Edge for microphone speech recognition support.</p>
            )}
          </div>
        </main>

        {/* Side Panels */}
        {activePanel === 'settings' && (
          <SettingsPanel
            volume={volume}
            setVolume={setVolume}
            rate={rate}
            setRate={setRate}
            ttsSupported={ttsSupported}
            onClose={() => setActivePanel(null)}
          />
        )}
        {activePanel === 'glossary' && (
          <GlossaryPanel onClose={() => setActivePanel(null)} />
        )}
      </div>
    </div>
  );
}
