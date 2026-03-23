# TalkSync Deployment Guide

## Local Development

### Prerequisites
- Node.js 18+
- npm 8+
- Chrome or Edge browser (for Speech Recognition + Extension)

### Quick Start

```bash
# 1. From the talksync/ root:
node scripts/setup.js          # Creates .env files + extension icons

# 2. Install dependencies
cd server && npm install
cd ../client && npm install

# 3. Start backend (Terminal 1)
cd server && npm run dev        # Starts on http://localhost:3001

# 4. Start frontend (Terminal 2)
cd client && npm run dev        # Starts on http://localhost:5173

# 5. Open browser: http://localhost:5173
```

### Optional: OpenAI Upgrade
Edit `server/.env`:
```
OPENAI_API_KEY=sk-...          # Your OpenAI API key
TRANSLATION_PROVIDER=openai    # Switch from free to GPT
```

---

## Chrome / Edge Extension

1. Open `chrome://extensions` (Chrome) or `edge://extensions` (Edge)
2. Enable **Developer mode** (top right toggle)
3. Click **Load unpacked**
4. Select the `talksync/extension/` folder
5. The TalkSync icon appears in your browser toolbar
6. Make sure the backend is running at `http://localhost:3001`

> **Note:** Replace the placeholder icons in `extension/icons/` with real PNG images
> (16x16, 48x48, 128x128) before publishing to the Chrome Web Store.

---

## Production Deployment

### Backend → Render

1. Push to GitHub
2. Create a new **Web Service** on [render.com](https://render.com)
3. Settings:
   - Root directory: `server`
   - Build command: `npm install`
   - Start command: `npm start`
4. Add environment variables:
   - `OPENAI_API_KEY` (optional)
   - `TRANSLATION_PROVIDER=free` (or `openai`)
   - `CLIENT_URL=https://your-app.vercel.app`

### Frontend → Vercel

1. Push to GitHub
2. Import project on [vercel.com](https://vercel.com)
3. Settings:
   - Root directory: `client`
   - Build command: `npm run build`
   - Output directory: `dist`
4. Add environment variable:
   - `VITE_API_URL=https://your-server.onrender.com/api`

---

## Architecture

```
talksync/
├── server/              # Node.js + Express backend
│   ├── routes/
│   │   ├── speech.js    # POST /api/speech — Whisper transcription (optional)
│   │   ├── translate.js # POST /api/translate — EN ↔ HI ↔ PA
│   │   ├── transcripts.js # GET/DELETE /api/transcripts
│   │   └── glossary.js  # CRUD /api/glossary
│   ├── services/
│   │   ├── openai.js    # Whisper + GPT wrappers + MyMemory free API
│   │   ├── glossary.js  # Term replacement before translation
│   │   └── db.js        # lowdb JSON file storage
│   └── data/
│       ├── db.json       # Transcript storage (auto-created)
│       └── glossary.json # Custom glossary terms
│
├── client/              # React + Vite + Tailwind frontend
│   └── src/
│       ├── pages/
│       │   ├── LandingPage.jsx   # Call dashboard / session list
│       │   └── LiveCallPage.jsx  # Live translation interface
│       ├── components/
│       │   ├── Sidebar.jsx       # Transcript history
│       │   ├── SettingsPanel.jsx # Audio + provider settings
│       │   └── GlossaryPanel.jsx # Custom glossary management
│       ├── hooks/
│       │   ├── useSpeechRecognition.js  # Web Speech API (free)
│       │   └── useSpeechSynthesis.js    # Web Speech Synthesis (free)
│       └── services/
│           └── api.js   # All backend API calls
│
└── extension/           # Chrome/Edge Manifest V3 extension
    ├── manifest.json
    ├── popup.html/js/css # Extension popup UI
    └── background.js    # Service worker
```

## Translation Providers

| Provider | Cost | Quality | Setup |
|----------|------|---------|-------|
| MyMemory API | Free | Good for EN↔HI↔PA | None |
| OpenAI GPT-3.5 | Paid | Context-aware, nuanced | OPENAI_API_KEY |

## Speech Recognition

| Provider | Cost | Quality | Setup |
|----------|------|---------|-------|
| Web Speech API | Free | Good, browser-native | None (Chrome/Edge only) |
| OpenAI Whisper | Paid | Excellent accuracy | OPENAI_API_KEY |
