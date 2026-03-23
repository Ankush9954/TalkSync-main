#!/usr/bin/env node
/**
 * TalkSync Setup Script
 * Creates .env files if they don't exist, and generates placeholder extension icons.
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');

// 1. Copy .env.example files to .env if not present
const envFiles = [
  ['server/.env.example', 'server/.env'],
  ['client/.env.example', 'client/.env'],
];

for (const [src, dest] of envFiles) {
  const srcPath = path.join(ROOT, src);
  const destPath = path.join(ROOT, dest);
  if (!fs.existsSync(destPath) && fs.existsSync(srcPath)) {
    fs.copyFileSync(srcPath, destPath);
    console.log(`✓ Created ${dest}`);
  } else if (fs.existsSync(destPath)) {
    console.log(`  ${dest} already exists`);
  }
}

// 2. Create extension icon placeholders (simple colored squares as PNG data)
// These are minimal 1x1 PNG files - replace with real icons for production
const iconDir = path.join(ROOT, 'extension/icons');
if (!fs.existsSync(iconDir)) fs.mkdirSync(iconDir, { recursive: true });

// Minimal purple square PNG (8x8 pixels) encoded as base64
// This is a valid PNG file that Chrome can use as an extension icon
const minimalPNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAIAAAACACAYAAADDPmHLAAAACXBIWXMAAAsTAAALEwEAmpwYAAAB' +
  'HklEQVR4nO3BMQEAAADCoPVP7WsIoAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAeAMBuAABHgAAAABJRU5ErkJggg==',
  'base64'
);

for (const size of [16, 48, 128]) {
  const iconPath = path.join(iconDir, `icon${size}.png`);
  if (!fs.existsSync(iconPath)) {
    fs.writeFileSync(iconPath, minimalPNG);
    console.log(`✓ Created extension/icons/icon${size}.png (placeholder)`);
  }
}

// 3. Create data directory for server
const dataDir = path.join(ROOT, 'server/data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
  console.log('✓ Created server/data directory');
}

console.log('\n🚀 TalkSync setup complete!');
console.log('\nNext steps:');
console.log('  1. cd server && npm install');
console.log('  2. cd ../client && npm install');
console.log('  3. (Optional) Edit server/.env to add OPENAI_API_KEY for Whisper + GPT');
console.log('  4. In one terminal: cd server && npm run dev');
console.log('  5. In another terminal: cd client && npm run dev');
console.log('  6. Open http://localhost:5173');
console.log('\nFor Chrome/Edge extension:');
console.log('  - Open chrome://extensions');
console.log('  - Enable Developer mode');
console.log('  - Click "Load unpacked" → select talksync/extension folder');
