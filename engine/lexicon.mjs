import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const defaultLexiconPath = path.join(__dirname, 'lexicon.json');

export function loadDefaultLexicon() {
  return JSON.parse(fs.readFileSync(defaultLexiconPath, 'utf8'));
}

export function mergeLexicon(projectOverrides = {}) {
  const merged = {...loadDefaultLexicon()};
  for (const [key, value] of Object.entries(projectOverrides || {})) {
    if (value === false || value === null || value === 'off') {
      delete merged[key];
    } else if (typeof value === 'string' && value.trim()) {
      merged[key] = value.trim();
    }
  }
  return merged;
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Mengganti istilah untuk input TTS saja (whole-word, case-sensitive),
// sementara teks subtitle tetap memakai narasi asli.
export function applyLexicon(text, lexicon = {}) {
  if (!text) return '';
  const entries = Object.entries(lexicon)
    .filter(([, val]) => typeof val === 'string' && val.length > 0)
    .sort((a, b) => b[0].length - a[0].length);

  let result = String(text);
  for (const [term, spoken] of entries) {
    const pattern = new RegExp(`(?<![\\p{L}\\p{N}_-])${escapeRegex(term)}(?![\\p{L}\\p{N}_-])`, 'gu');
    result = result.replace(pattern, spoken);
  }
  return result;
}
