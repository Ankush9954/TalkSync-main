// TalkSync Extension - Background Service Worker (Manifest V3)
// Handles extension lifecycle, message routing, and tab communication

const SERVER_URL = 'http://localhost:3001';

// Listen for messages from popup or content scripts
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'TRANSLATE') {
    handleTranslate(message.payload)
      .then(sendResponse)
      .catch(err => sendResponse({ error: err.message }));
    return true; // Keep message channel open for async response
  }

  if (message.type === 'HEALTH_CHECK') {
    fetch(`${SERVER_URL}/api/health`)
      .then(res => res.json())
      .then(data => sendResponse({ ok: true, data }))
      .catch(() => sendResponse({ ok: false }));
    return true;
  }
});

async function handleTranslate({ text, targetLanguage, sourceLanguage = 'en' }) {
  const res = await fetch(`${SERVER_URL}/api/translate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, targetLanguage, sourceLanguage }),
  });

  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error || 'Translation failed');
  }

  return res.json();
}

// On install: set default settings
chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.local.set({
    sourceLang: 'en',
    targetLang: 'hi',
    history: [],
  });
  console.log('TalkSync extension installed');
});
