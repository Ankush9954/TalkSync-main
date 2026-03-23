require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

const speechRoutes = require('./routes/speech');
const translateRoutes = require('./routes/translate');
const transcriptsRoutes = require('./routes/transcripts');
const glossaryRoutes = require('./routes/glossary');

const app = express();
const PORT = process.env.PORT || 3001;

// CORS - allow frontend and extension origins
// CLIENT_URL can be a comma-separated list for multiple origins
const allowedOrigins = [
  ...(process.env.CLIENT_URL || 'http://localhost:5173').split(',').map(s => s.trim()),
  'http://localhost:3000',
  'http://localhost:4173',
];

app.use(cors({
  origin: function (origin, callback) {
    // Allow: no origin (curl/Postman), Chrome/Edge extensions, listed origins
    if (
      !origin ||
      origin.startsWith('chrome-extension://') ||
      origin.startsWith('moz-extension://') ||
      allowedOrigins.includes(origin) ||
      // Allow any *.vercel.app preview deployment automatically
      /^https:\/\/[a-z0-9-]+-[a-z0-9]+-[a-z0-9]+\.vercel\.app$/.test(origin)
    ) {
      return callback(null, true);
    }
    callback(new Error(`CORS: origin ${origin} not allowed. Add it to CLIENT_URL in server/.env`));
  },
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Routes
app.use('/api/speech', speechRoutes);
app.use('/api/translate', translateRoutes);
app.use('/api/transcripts', transcriptsRoutes);
app.use('/api/glossary', glossaryRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    translationProvider: process.env.TRANSLATION_PROVIDER || 'free',
    openaiConfigured: !!process.env.OPENAI_API_KEY,
    timestamp: new Date().toISOString(),
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('[ERROR]', err.message);
  res.status(err.status || 500).json({ error: err.message || 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`TalkSync server running on http://localhost:${PORT}`);
  console.log(`Translation provider: ${process.env.TRANSLATION_PROVIDER || 'free'}`);
  console.log(`OpenAI configured: ${!!process.env.OPENAI_API_KEY}`);
});

module.exports = app;
