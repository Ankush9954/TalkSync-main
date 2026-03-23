// TalkSync Extension - Popup Script
// Uses Web Speech API for free STT + backend for translation

// Defaults — overridden by user settings stored in chrome.storage
const DEFAULT_SERVER_URL = 'http://localhost:3001';
const DEFAULT_DASHBOARD_URL = 'http://localhost:5173';

let SERVER_URL = DEFAULT_SERVER_URL;
let DASHBOARD_URL = DEFAULT_DASHBOARD_URL;

// Language map for display
const LANG_LABELS = { en: 'English', hi: 'Hindi (हिन्दी)', pa: 'Punjabi (ਪੰਜਾਬੀ)' };

// State
let isListening = false;
let recognition = null;
let history = [];

// DOM refs
const statusDot = document.getElementById('status-dot');
const sourceLangEl = document.getElementById('source-lang');
const targetLangEl = document.getElementById('target-lang');
const swapBtn = document.getElementById('swap-btn');
const micBtn = document.getElementById('mic-btn');
const listeningIndicator = document.getElementById('listening-indicator');
const interimBox = document.getElementById('interim-box');
const textInput = document.getElementById('text-input');
const translateBtn = document.getElementById('translate-btn');
const outputBox = document.getElementById('output-box');
const speakBtn = document.getElementById('speak-btn');
const historyList = document.getElementById('history-list');
const clearBtn = document.getElementById('clear-btn');
const openDashboard = document.getElementById('open-dashboard');
const providerLabel = document.getElementById('provider-label');

// -- Init --
async function init() {
  // Load saved settings including configurable server URL (for production deployments)
  const saved = await chrome.storage.local.get(['sourceLang', 'targetLang', 'history', 'serverUrl', 'dashboardUrl']);
  if (saved.sourceLang) sourceLangEl.value = saved.sourceLang;
  if (saved.targetLang) targetLangEl.value = saved.targetLang;
  if (saved.serverUrl) SERVER_URL = saved.serverUrl;
  if (saved.dashboardUrl) DASHBOARD_URL = saved.dashboardUrl;
  if (saved.history) {
    history = saved.history;
    renderHistory();
  }

  // Show current server URL in footer for user awareness
  providerLabel.title = `Server: ${SERVER_URL}`;

  // Check server health
  checkServerHealth();

  // Setup speech recognition
  setupSpeechRecognition();

  // Dashboard link
  openDashboard.href = DASHBOARD_URL;
  openDashboard.addEventListener('click', (e) => {
    e.preventDefault();
    chrome.tabs.create({ url: DASHBOARD_URL });
  });
}

// -- Server Health --
async function checkServerHealth() {
  try {
    const res = await fetch(`${SERVER_URL}/api/health`);
    const data = await res.json();
    statusDot.classList.add('ok');
    providerLabel.textContent = data.translationProvider === 'free' ? 'free' : 'openai';
  } catch {
    statusDot.classList.add('error');
    providerLabel.textContent = 'offline';
  }
}

// -- Speech Recognition (Web Speech API - free) --
function setupSpeechRecognition() {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    micBtn.textContent = '🎙️ Not supported';
    micBtn.disabled = true;
    return;
  }

  recognition = new SpeechRecognition();
  recognition.continuous = false;
  recognition.interimResults = true;
  recognition.maxAlternatives = 1;

  recognition.onresult = (event) => {
    let interim = '';
    let final = '';
    for (let i = event.resultIndex; i < event.results.length; i++) {
      const text = event.results[i][0].transcript;
      if (event.results[i].isFinal) final += text;
      else interim += text;
    }

    if (interim) {
      interimBox.textContent = interim + '...';
      interimBox.classList.remove('hidden');
    }

    if (final) {
      interimBox.classList.add('hidden');
      doTranslate(final.trim());
    }
  };

  recognition.onerror = (e) => {
    console.error('Speech recognition error:', e.error);
    setListening(false);
  };

  recognition.onend = () => {
    setListening(false);
  };
}

function setListening(val) {
  isListening = val;
  if (val) {
    micBtn.textContent = '⏹ Stop Listening';
    micBtn.classList.add('listening');
    listeningIndicator.classList.remove('hidden');
  } else {
    micBtn.textContent = '🎙️ Start Listening';
    micBtn.classList.remove('listening');
    listeningIndicator.classList.add('hidden');
    interimBox.classList.add('hidden');
  }
}

// Update recognition language when source lang changes
function updateRecognitionLang() {
  if (!recognition) return;
  const langMap = { en: 'en-US', hi: 'hi-IN', pa: 'pa-IN' };
  recognition.lang = langMap[sourceLangEl.value] || 'en-US';
}

// -- Translation --
async function doTranslate(text) {
  if (!text.trim()) return;

  // Show loading
  outputBox.innerHTML = '<span class="placeholder">Translating...</span>';
  speakBtn.classList.add('hidden');

  try {
    const res = await fetch(`${SERVER_URL}/api/translate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text,
        targetLanguage: targetLangEl.value,
        sourceLanguage: sourceLangEl.value,
        saveTranscript: true,
      }),
    });

    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Translation failed');
    }

    const data = await res.json();
    const translated = data.translatedText;

    // Show result
    outputBox.textContent = translated;
    speakBtn.classList.remove('hidden');
    speakBtn.onclick = () => speakText(translated, targetLangEl.value);

    // Add to history
    addToHistory(text, translated, sourceLangEl.value, targetLangEl.value);

    // Auto-speak
    speakText(translated, targetLangEl.value);
  } catch (err) {
    outputBox.innerHTML = `<span style="color:#ef4444">⚠️ ${err.message}</span>`;
  }
}

// -- Speech Synthesis --
function speakText(text, lang) {
  if (!('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();

  const langMap = { en: 'en-IN', hi: 'hi-IN', pa: 'pa-IN' };
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = langMap[lang] || 'en-IN';
  utterance.rate = 0.9;
  utterance.volume = 1;

  // Try to find a matching voice
  const voices = window.speechSynthesis.getVoices();
  const preferred = voices.find(v => v.lang.startsWith(langMap[lang]?.split('-')[0]));
  if (preferred) utterance.voice = preferred;

  window.speechSynthesis.speak(utterance);
}

// -- History --
function addToHistory(original, translated, srcLang, tgtLang) {
  history.unshift({ original, translated, srcLang, tgtLang, time: new Date().toLocaleTimeString() });
  if (history.length > 20) history.pop();
  chrome.storage.local.set({ history });
  renderHistory();
}

function renderHistory() {
  if (history.length === 0) {
    historyList.innerHTML = '<div style="padding:8px 12px;font-size:11px;color:#4b5563">No history yet</div>';
    return;
  }
  historyList.innerHTML = history.slice(0, 5).map(h => `
    <div class="history-item" title="${h.original} → ${h.translated}">
      <div class="history-original">${h.srcLang.toUpperCase()}: ${h.original}</div>
      <div class="history-translated">${h.tgtLang.toUpperCase()}: ${h.translated}</div>
    </div>
  `).join('');
}

// -- Event Listeners --
micBtn.addEventListener('click', () => {
  if (!recognition) return;
  if (isListening) {
    recognition.stop();
    setListening(false);
  } else {
    updateRecognitionLang();
    recognition.start();
    setListening(true);
  }
});

swapBtn.addEventListener('click', () => {
  const src = sourceLangEl.value;
  const tgt = targetLangEl.value;
  sourceLangEl.value = tgt;
  targetLangEl.value = src;
  saveSettings();
});

sourceLangEl.addEventListener('change', saveSettings);
targetLangEl.addEventListener('change', saveSettings);

translateBtn.addEventListener('click', () => {
  const text = textInput.value.trim();
  if (text) {
    doTranslate(text);
    textInput.value = '';
  }
});

textInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    const text = textInput.value.trim();
    if (text) {
      doTranslate(text);
      textInput.value = '';
    }
  }
});

clearBtn.addEventListener('click', () => {
  history = [];
  chrome.storage.local.set({ history: [] });
  renderHistory();
  outputBox.innerHTML = '<span class="placeholder">Translation will appear here</span>';
  speakBtn.classList.add('hidden');
});

function saveSettings() {
  chrome.storage.local.set({
    sourceLang: sourceLangEl.value,
    targetLang: targetLangEl.value,
  });
}

// -- Server URL config --
const serverUrlInput = document.getElementById('server-url-input');
const saveServerUrlBtn = document.getElementById('save-server-url');

// Pre-fill with current value
serverUrlInput.placeholder = SERVER_URL;

saveServerUrlBtn.addEventListener('click', () => {
  const url = serverUrlInput.value.trim().replace(/\/$/, ''); // strip trailing slash
  if (!url) return;
  SERVER_URL = url;
  // Also update dashboard URL to the same domain
  try {
    const origin = new URL(url).origin;
    DASHBOARD_URL = origin;
  } catch { /* invalid URL, leave dashboard as is */ }
  chrome.storage.local.set({ serverUrl: SERVER_URL, dashboardUrl: DASHBOARD_URL });
  openDashboard.href = DASHBOARD_URL;
  providerLabel.title = `Server: ${SERVER_URL}`;
  saveServerUrlBtn.textContent = '✓ Saved';
  setTimeout(() => { saveServerUrlBtn.textContent = 'Save URL'; }, 1500);
  checkServerHealth(); // re-check with new URL
});

// -- Start --
init();
