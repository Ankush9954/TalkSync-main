// API service layer - all backend calls go through here
const BASE_URL = import.meta.env.VITE_API_URL || '/api';

async function request(method, path, body = null) {
  const opts = {
    method,
    headers: { 'Content-Type': 'application/json' },
  };

  if (body && !(body instanceof FormData)) {
    opts.body = JSON.stringify(body);
  } else if (body instanceof FormData) {
    delete opts.headers['Content-Type']; // Let browser set multipart boundary
    opts.body = body;
  }

  const res = await fetch(`${BASE_URL}${path}`, opts);
  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.error || `HTTP ${res.status}`);
  }

  return data;
}

// Health
export const checkHealth = () => request('GET', '/health');

// Translation
export const translate = (text, targetLanguage, sourceLanguage = 'en', options = {}) =>
  request('POST', '/translate', { text, targetLanguage, sourceLanguage, ...options });

export const getLanguages = () => request('GET', '/translate/languages');

// Speech (Whisper - optional upgrade)
export const transcribeAudio = (audioBlob) => {
  const form = new FormData();
  form.append('audio', audioBlob, 'recording.webm');
  return request('POST', '/speech', form);
};

// Transcripts
export const getTranscripts = (params = {}) => {
  const qs = new URLSearchParams(params).toString();
  return request('GET', `/transcripts${qs ? `?${qs}` : ''}`);
};

export const deleteTranscript = (id) => request('DELETE', `/transcripts/${id}`);
export const clearTranscripts = () => request('DELETE', '/transcripts');

// Glossary
export const getGlossary = () => request('GET', '/glossary');
export const addGlossaryTerm = (term, replacement) =>
  request('POST', '/glossary', { term, replacement });
export const updateGlossary = (glossary) => request('PUT', '/glossary', { glossary });
export const deleteGlossaryTerm = (term) => request('DELETE', `/glossary/${encodeURIComponent(term)}`);
