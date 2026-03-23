const fs = require('fs');
const path = require('path');

const GLOSSARY_PATH = path.join(__dirname, '../data/glossary.json');

// Default office/project glossary terms (also used as fallback on Render ephemeral filesystem)
const DEFAULT_GLOSSARY = {
  "ROI": "Return on Investment",
  "KPI": "Key Performance Indicator",
  "deadline": "अंतिम तिथि",
  "sprint": "स्प्रिंट",
  "standup": "दैनिक बैठक",
  "deployment": "तैनाती",
  "milestone": "मील का पत्थर",
  "escalation": "वृद्धि",
  "deliverable": "डिलीवरेबल",
  "stakeholder": "हितधारक"
};

// In-memory glossary cache — survives Render restarts within a session,
// and ensures we always have defaults even if the file is wiped.
let memoryGlossary = null;

function loadGlossary() {
  // 1. Try reading from file (local dev or Render persistent disk add-on)
  try {
    if (fs.existsSync(GLOSSARY_PATH)) {
      const raw = fs.readFileSync(GLOSSARY_PATH, 'utf-8');
      memoryGlossary = JSON.parse(raw);
      return memoryGlossary;
    }
  } catch { /* fall through */ }

  // 2. Use in-memory cache if file was previously loaded this session
  if (memoryGlossary) return memoryGlossary;

  // 3. Fall back to defaults (happens on Render after cold restart)
  memoryGlossary = { ...DEFAULT_GLOSSARY };
  saveGlossary(memoryGlossary); // attempt to write — ok if it fails
  return memoryGlossary;
}

function saveGlossary(glossary) {
  // Always update in-memory cache first (works even on ephemeral filesystems)
  memoryGlossary = glossary;
  // Then attempt disk write — silently skip if filesystem is read-only (Render free tier)
  try {
    const dir = path.dirname(GLOSSARY_PATH);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(GLOSSARY_PATH, JSON.stringify(glossary, null, 2), 'utf-8');
  } catch {
    // On Render free tier the filesystem is ephemeral — in-memory cache is the source of truth
  }
}

/**
 * Apply glossary replacements to text BEFORE sending to translation API.
 * This ensures project-specific terms are handled correctly.
 */
function applyGlossary(text) {
  const glossary = loadGlossary();
  let result = text;
  for (const [term, replacement] of Object.entries(glossary)) {
    // Case-insensitive whole-word replacement
    const regex = new RegExp(`\\b${term}\\b`, 'gi');
    result = result.replace(regex, replacement);
  }
  return result;
}

module.exports = { loadGlossary, saveGlossary, applyGlossary };
