# TalkSync — Setup & Deployment Instructions

> Real-time English ↔ Hindi ↔ Punjabi translation for Zoom, Google Meet, and Teams calls.

---

## What You Need (Prerequisites)

- [ ] [Node.js 18+](https://nodejs.org/) — download the **LTS** version
- [ ] [Git](https://git-scm.com/) — to clone the project (or you can get a ZIP)
- [ ] **Chrome or Edge browser** — required for the microphone feature
- [ ] A text editor like [VS Code](https://code.visualstudio.com/) (optional, for editing config)

To check if Node.js is already installed, open a terminal and run:
```
node --version
```
If you see a version number like `v20.x.x`, you're good.

---

## Option A — Run on Localhost (Show to a Friend)

This runs the app entirely on your computer. No internet hosting needed.

### Step 1 — Get the project

Either clone it with Git:
```bash
git clone <your-repo-url>
cd talksync
```

Or download the ZIP, extract it, and open a terminal inside the `talksync` folder.

---

### Step 2 — Install dependencies

Run this once — it installs everything for both the backend and frontend:

```bash
# Install backend dependencies
cd server
npm install

# Install frontend dependencies
cd ../client
npm install

# Go back to the root
cd ..
```

---

### Step 3 — Run the setup script

This creates the config files automatically:

```bash
node scripts/setup.js
```

You should see:
```
✓ Created server/.env
✓ Created client/.env
✓ Created extension/icons/...
🚀 TalkSync setup complete!
```

---

### Step 4 — Start the backend (Terminal 1)

Open a terminal, go into the `talksync` folder, and run:

```bash
cd server
npm run dev
```

You should see:
```
TalkSync server running on http://localhost:3001
Translation provider: free
```

**Leave this terminal open.**

---

### Step 5 — Start the frontend (Terminal 2)

Open a **second** terminal, go into the `talksync` folder, and run:

```bash
cd client
npm run dev
```

You should see:
```
  ➜  Local:   http://localhost:5173/
```

---

### Step 6 — Open the app

Open **Chrome or Edge** and go to:
```
http://localhost:5173
```

You will see the TalkSync dashboard. ✅

---

### Step 7 — Use the app

1. Click **+ New Call** on the dashboard
2. Enter a client name (e.g. "Acme Corp")
3. Choose the platform (Zoom / Meet / Teams / Other)
4. Choose the language to translate **to** (Hindi or Punjabi)
5. Click **Start Session**

On the live call page:
- Click **🎙️ Speak** and talk in English → it translates and reads aloud automatically
- Or type anything in the text box and click **Translate**
- Click **⇌** to flip the direction (e.g. Hindi → English)
- Click **📚 Glossary** to manage custom terms
- Click **⚙️ Settings** to adjust volume and see connection status

> **Tip:** Allow microphone access when the browser asks.

---

### Optional — Improve translation quality (free)

Open `server/.env` in a text editor and add any email address:

```
MYMEMORY_EMAIL=yourname@gmail.com
```

This increases the free translation limit from **500 → 5000 words/day**. No account or sign-up needed — any email works.

---

### Optional — Chrome/Edge Extension

The extension lets you translate during an actual Zoom/Meet/Teams call.

1. Open Chrome and go to `chrome://extensions`
   (For Edge: `edge://extensions`)
2. Turn on **Developer mode** (toggle in top-right corner)
3. Click **Load unpacked**
4. Select the `talksync/extension` folder
5. The **TS** icon appears in your browser toolbar

Click the **TS** icon during any call → select languages → press **Start Listening**.

> The extension needs the backend running (`npm run dev` in the `server` folder).

---

---

## Option B — Deploy Online (Accessible from Anywhere)

This makes the app available on a public URL so anyone can use it.

**Services used (both free):**
- **Render** — hosts the backend server
- **Vercel** — hosts the frontend website

---

### Step 1 — Push to GitHub

If you haven't already, push the project to a GitHub repository.

```bash
git init
git add .
git commit -m "Initial TalkSync commit"
git remote add origin https://github.com/YOUR_USERNAME/talksync.git
git push -u origin main
```

---

### Step 2 — Deploy backend on Render

1. Go to [render.com](https://render.com) and sign up (free)
2. Click **New → Web Service**
3. Connect your GitHub repo
4. Fill in the settings:

   | Setting | Value |
   |---------|-------|
   | **Name** | `talksync-server` |
   | **Root Directory** | `server` |
   | **Runtime** | `Node` |
   | **Build Command** | `npm install` |
   | **Start Command** | `npm start` |
   | **Instance Type** | Free |

5. Click **Advanced** → **Add Environment Variables** and add:

   | Key | Value |
   |-----|-------|
   | `TRANSLATION_PROVIDER` | `free` |
   | `MYMEMORY_EMAIL` | `yourname@gmail.com` |
   | `CLIENT_URL` | *(leave blank for now — you'll fill this after Vercel deploy)* |

6. Click **Create Web Service**

   Wait ~2 minutes. You'll get a URL like:
   ```
   https://talksync-server.onrender.com
   ```

---

### Step 3 — Deploy frontend on Vercel

1. Go to [vercel.com](https://vercel.com) and sign up (free)
2. Click **Add New → Project**
3. Import your GitHub repo
4. Fill in the settings:

   | Setting | Value |
   |---------|-------|
   | **Root Directory** | `client` |
   | **Framework Preset** | `Vite` |
   | **Build Command** | `npm run build` |
   | **Output Directory** | `dist` |

5. Click **Environment Variables** and add:

   | Key | Value |
   |-----|-------|
   | `VITE_API_URL` | `https://talksync-server.onrender.com/api` *(your Render URL + /api)* |

6. Click **Deploy**

   You'll get a URL like:
   ```
   https://talksync.vercel.app
   ```

---

### Step 4 — Link them together (CORS fix)

Now go back to **Render → talksync-server → Environment**:

Update the `CLIENT_URL` variable:

| Key | Value |
|-----|-------|
| `CLIENT_URL` | `https://talksync.vercel.app` *(your Vercel URL)* |

Click **Save** — Render will restart the server automatically.

---

### Step 5 — Open the live app

Go to your Vercel URL in Chrome or Edge:
```
https://talksync.vercel.app
```

The app is now live. Share this URL with your team. ✅

---

### Step 6 — Set up the extension for production

After deploying, the Chrome extension needs to point to your live server instead of localhost.

1. Install the extension (same steps as Option A, Step 7)
2. Click the **TS** icon in your browser
3. Scroll to the bottom of the popup → click **⚙ Server URL**
4. Enter your Render URL: `https://talksync-server.onrender.com`
5. Click **Save URL**

---

---

## Upgrading to OpenAI (Optional — Better Quality)

If you want higher quality translation and voice recognition, get an OpenAI API key:

1. Go to [platform.openai.com](https://platform.openai.com) → API Keys → Create new key
2. Add these to **Render environment variables** (or `server/.env` for localhost):

   | Key | Value |
   |-----|-------|
   | `OPENAI_API_KEY` | `sk-...your key...` |
   | `TRANSLATION_PROVIDER` | `openai` |

This switches from the free MyMemory API to **GPT translation** (more natural Hindi/Punjabi) and enables **Whisper speech recognition** (higher accuracy than browser mic).

---

## Troubleshooting

| Problem | Fix |
|---------|-----|
| Mic button does nothing | Use Chrome or Edge (not Firefox/Safari). Allow microphone when prompted. |
| "Server not reachable" in Settings | Make sure `cd server && npm run dev` is running in a separate terminal |
| Translation returns same text | MyMemory rate limit hit — add `MYMEMORY_EMAIL` to `server/.env` |
| Translations look off for Hindi/Punjabi | Type in proper script (हिन्दी/ਪੰਜਾਬੀ) not Roman letters like "namaste" |
| Extension shows "Server offline" | Either start the local server, or set the correct production URL in the extension |
| Render app sleeps after 15 min | Free tier spins down when idle — first request takes ~30 seconds to wake up |
| CORS error in browser console | Set `CLIENT_URL` to your Vercel URL in Render environment variables |

---

## Quick Reference

### Localhost URLs
| Service | URL |
|---------|-----|
| Frontend (web app) | http://localhost:5173 |
| Backend (API) | http://localhost:3001 |
| API health check | http://localhost:3001/api/health |

### Useful API endpoints (for testing)
```bash
# Check server is running
curl http://localhost:3001/api/health

# Test translation
curl -X POST http://localhost:3001/api/translate \
  -H "Content-Type: application/json" \
  -d '{"text":"Hello, how are you?","targetLanguage":"hi","sourceLanguage":"en"}'
```

### Supported languages
| Code | Language |
|------|----------|
| `en` | English |
| `hi` | Hindi (हिन्दी) |
| `pa` | Punjabi (ਪੰਜਾਬੀ) |
