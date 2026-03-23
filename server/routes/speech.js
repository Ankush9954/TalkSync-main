const express = require('express');
const multer = require('multer');
const { transcribeWithWhisper } = require('../services/openai');

const router = express.Router();

// Store audio in memory (not disk) - max 25MB per Whisper limits
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 25 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = ['audio/webm', 'audio/mp4', 'audio/mpeg', 'audio/wav', 'audio/ogg', 'audio/flac'];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error(`Unsupported audio format: ${file.mimetype}`));
    }
  },
});

/**
 * POST /api/speech
 * Transcribe audio using Whisper (requires OpenAI API key)
 * Body: multipart/form-data with field "audio"
 * Returns: { transcript: string }
 */
router.post('/', upload.single('audio'), async (req, res, next) => {
  try {
    if (!process.env.OPENAI_API_KEY) {
      return res.status(400).json({
        error: 'Whisper transcription requires an OpenAI API key. Use Web Speech API in the browser for free transcription.',
        fallback: 'web-speech-api',
      });
    }

    if (!req.file) {
      return res.status(400).json({ error: 'No audio file provided. Send audio as multipart field "audio".' });
    }

    const transcript = await transcribeWithWhisper(req.file.buffer, req.file.mimetype);

    res.json({ transcript, source: 'whisper' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
