const OpenAI = require('openai');
const fetch = require('node-fetch');

let openaiClient = null;

function getOpenAIClient() {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error('OpenAI API key not configured. Set OPENAI_API_KEY in .env or use free translation provider.');
  }
  if (!openaiClient) {
    openaiClient = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  }
  return openaiClient;
}

/**
 * Transcribe audio using OpenAI Whisper (paid upgrade option)
 * @param {Buffer} audioBuffer
 * @param {string} mimeType
 * @returns {Promise<string>} transcript
 */
async function transcribeWithWhisper(audioBuffer, mimeType = 'audio/webm') {
  const client = getOpenAIClient();
  const { toFile } = require('openai');

  const file = await toFile(audioBuffer, 'audio.webm', { type: mimeType });
  const response = await client.audio.transcriptions.create({
    file,
    model: 'whisper-1',
    language: 'en',
  });
  return response.text;
}

/**
 * Translate text using OpenAI GPT (paid upgrade option)
 * Provides more context-aware, nuanced translation than free APIs
 */
async function translateWithGPT(text, targetLanguage, sourceLanguage = 'English') {
  const client = getOpenAIClient();

  const languageMap = {
    'hi': 'Hindi',
    'pa': 'Punjabi',
    'en': 'English',
    'Hindi': 'Hindi',
    'Punjabi': 'Punjabi',
    'English': 'English',
  };

  const targetLang = languageMap[targetLanguage] || targetLanguage;
  const sourceLang = languageMap[sourceLanguage] || sourceLanguage;

  const response = await client.chat.completions.create({
    model: 'gpt-3.5-turbo',
    messages: [
      {
        role: 'system',
        content: `You are a professional translator specializing in business and office communication.
Translate the following text from ${sourceLang} to ${targetLang}.
Preserve the meaning, tone, and any technical business terms accurately.
Return ONLY the translated text, nothing else.`,
      },
      {
        role: 'user',
        content: text,
      },
    ],
    temperature: 0.3,
    max_tokens: 1000,
  });

  return response.choices[0].message.content.trim();
}

/**
 * Free translation using MyMemory API (no API key required)
 * Supports English ↔ Hindi ↔ Punjabi
 */
async function translateWithMyMemory(text, targetLang, sourceLang = 'en') {
  // MyMemory language codes
  const langMap = {
    'hi': 'hi',
    'pa': 'pa',
    'en': 'en',
    'Hindi': 'hi',
    'Punjabi': 'pa',
    'English': 'en',
  };

  const src = langMap[sourceLang] || sourceLang;
  const tgt = langMap[targetLang] || targetLang;

  // Adding a registered email raises the daily limit from 500 to 5000 words (free).
  // Set MYMEMORY_EMAIL in server/.env to unlock this — no account needed, just any email.
  const emailParam = process.env.MYMEMORY_EMAIL
    ? `&de=${encodeURIComponent(process.env.MYMEMORY_EMAIL)}`
    : '';

  const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${src}|${tgt}${emailParam}`;

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`MyMemory API error: ${response.status}`);
  }

  const data = await response.json();

  // responseStatus 429 = rate limit hit
  if (data.responseStatus === 429) {
    throw new Error('Translation rate limit reached. Add MYMEMORY_EMAIL to server/.env for a higher free limit (5000 words/day), or set OPENAI_API_KEY for unlimited GPT translation.');
  }

  if (data.responseStatus !== 200) {
    throw new Error(`Translation failed: ${data.responseMessage}`);
  }

  return data.responseData.translatedText;
}

/**
 * Main translation function - uses configured provider
 */
async function translate(text, targetLanguage, sourceLanguage = 'en') {
  const provider = process.env.TRANSLATION_PROVIDER || 'free';

  if (provider === 'openai' && process.env.OPENAI_API_KEY) {
    return translateWithGPT(text, targetLanguage, sourceLanguage);
  }

  // Default: free MyMemory API
  return translateWithMyMemory(text, targetLanguage, sourceLanguage);
}

module.exports = {
  transcribeWithWhisper,
  translateWithGPT,
  translateWithMyMemory,
  translate,
  getOpenAIClient,
};
