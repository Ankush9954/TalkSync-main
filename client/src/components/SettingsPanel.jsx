import React, { useState, useEffect } from 'react';
import { checkHealth } from '../services/api.js';

export default function SettingsPanel({ volume, setVolume, rate, setRate, ttsSupported, onClose }) {
  const [health, setHealth] = useState(null);
  const [loadingHealth, setLoadingHealth] = useState(true);

  useEffect(() => {
    checkHealth()
      .then(setHealth)
      .catch(() => setHealth({ status: 'error' }))
      .finally(() => setLoadingHealth(false));
  }, []);

  return (
    <aside className="w-72 border-l border-dark-500 bg-dark-800 flex flex-col shrink-0 overflow-y-auto">
      <div className="px-5 py-4 border-b border-dark-600 flex items-center justify-between shrink-0">
        <h3 className="text-sm font-semibold text-gray-300">⚙️ Settings</h3>
        <button onClick={onClose} className="text-gray-500 hover:text-gray-300 text-lg leading-none">✕</button>
      </div>

      <div className="p-5 space-y-6">
        {/* Server Status */}
        <div>
          <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Server Status</h4>
          {loadingHealth ? (
            <div className="text-xs text-gray-500">Checking...</div>
          ) : health?.status === 'ok' ? (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-400">Connection</span>
                <span className="badge badge-green">Connected</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-400">Translation</span>
                <span className="text-xs text-gray-300">{health.translationProvider === 'free' ? 'MyMemory (Free)' : 'OpenAI GPT'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-400">Whisper STT</span>
                <span className={`text-xs ${health.openaiConfigured ? 'text-green-400' : 'text-yellow-400'}`}>
                  {health.openaiConfigured ? 'Available' : 'Not configured (using Web Speech)'}
                </span>
              </div>
            </div>
          ) : (
            <div className="text-xs text-red-400">⚠️ Server not reachable. Start with: cd server && npm run dev</div>
          )}
        </div>

        {/* Audio Output */}
        <div>
          <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Audio Output</h4>
          {ttsSupported ? (
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs text-gray-400">Volume</label>
                  <span className="text-xs text-gray-300">{Math.round(volume * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={volume}
                  onChange={e => setVolume(parseFloat(e.target.value))}
                  className="w-full accent-accent-purple"
                />
              </div>
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs text-gray-400">Speech Rate</label>
                  <span className="text-xs text-gray-300">{rate}x</span>
                </div>
                <input
                  type="range"
                  min="0.5"
                  max="1.5"
                  step="0.1"
                  value={rate}
                  onChange={e => setRate(parseFloat(e.target.value))}
                  className="w-full accent-accent-purple"
                />
              </div>
            </div>
          ) : (
            <div className="text-xs text-yellow-400">Text-to-speech not supported in this browser.</div>
          )}
        </div>

        {/* Translation Provider */}
        <div>
          <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Translation Provider</h4>
          <div className="space-y-2 text-xs text-gray-400">
            <div className="bg-dark-700 rounded-lg p-3 border border-dark-500">
              <div className="font-medium text-gray-300 mb-1">Free (Default)</div>
              <div>MyMemory API — no setup required. Best for English ↔ Hindi ↔ Punjabi.</div>
            </div>
            <div className="bg-dark-700 rounded-lg p-3 border border-dark-500">
              <div className="font-medium text-gray-300 mb-1">OpenAI GPT (Upgrade)</div>
              <div>Set OPENAI_API_KEY in server/.env for context-aware GPT translation + Whisper STT.</div>
            </div>
          </div>
        </div>

        {/* Speech Recognition */}
        <div>
          <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Speech Recognition</h4>
          <div className="space-y-2 text-xs text-gray-400">
            <div className="bg-dark-700 rounded-lg p-3 border border-dark-500">
              <div className="font-medium text-gray-300 mb-1">Web Speech API (Free)</div>
              <div>Browser-native. Works in Chrome and Edge. No API key needed.</div>
            </div>
            <div className="bg-dark-700 rounded-lg p-3 border border-dark-500">
              <div className="font-medium text-gray-300 mb-1">OpenAI Whisper (Upgrade)</div>
              <div>Higher accuracy. Requires OPENAI_API_KEY. Use /api/speech endpoint.</div>
            </div>
          </div>
        </div>

        {/* About */}
        <div>
          <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">About</h4>
          <div className="text-xs text-gray-500 space-y-1">
            <div>TalkSync v1.0</div>
            <div>Real-time EN ↔ HI ↔ PA translation</div>
            <div>For Zoom, Google Meet, Microsoft Teams</div>
          </div>
        </div>
      </div>
    </aside>
  );
}
