const express = require('express');
const { translate } = require('../services/openai');
const { applyGlossary } = require('../services/glossary');
const db = require('../services/db');
const { v4: uuidv4 } = require('uuid');

const router = express.Router();

// Supported language pairs
const SUPPORTED_LANGUAGES = {
  en: 'English',
  hi: 'Hindi',
  pa: 'Punjabi',
};

/**
 * POST /api/translate
 * Body: { text, targetLanguage, sourceLanguage?, saveTranscript?, role?, sessionId? }
 * Returns: { originalText, translatedText, targetLanguage, sourceLanguage, provider }
 */
router.post('/', async (req, res, next) => {
  try {
    let { text, targetLanguage, sourceLanguage = 'en', saveTranscript = true, role = 'client', sessionId } = req.body;

    if (!text || typeof text !== 'string' || !text.trim()) {
      return res.status(400).json({ error: 'Missing or empty "text" field.' });
    }

    if (!targetLanguage) {
      return res.status(400).json({ error: 'Missing "targetLanguage" field. Supported: en, hi, pa' });
    }

    if (!SUPPORTED_LANGUAGES[targetLanguage]) {
      return res.status(400).json({
        error: `Unsupported target language: ${targetLanguage}`,
        supported: SUPPORTED_LANGUAGES,
      });
    }

    // Apply glossary replacements BEFORE translation
    const processedText = applyGlossary(text.trim());

    // Translate
    const translatedText = await translate(processedText, targetLanguage, sourceLanguage);

    const provider = (process.env.TRANSLATION_PROVIDER === 'openai' && process.env.OPENAI_API_KEY)
      ? 'openai-gpt'
      : 'mymemory-free';

    const entry = {
      id: uuidv4(),
      originalText: text.trim(),
      processedText,
      translatedText,
      sourceLanguage,
      targetLanguage,
      role,
      sessionId: sessionId || null,
      provider,
      timestamp: new Date().toISOString(),
    };

    // Save to transcript history
    if (saveTranscript) {
      db.get('transcripts').push(entry).write();
    }

    res.json({
      id: entry.id,
      originalText: entry.originalText,
      translatedText,
      sourceLanguage,
      targetLanguage,
      provider,
      timestamp: entry.timestamp,
    });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/translate/languages
 * Returns list of supported languages
 */
router.get('/languages', (req, res) => {
  res.json({ languages: SUPPORTED_LANGUAGES });
});

module.exports = router;
