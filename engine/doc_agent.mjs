#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {EdgeTTS} from 'node-edge-tts';
import {
  colorKeys,
  fonts,
  formats,
  getSafeZone,
  resolveTheme,
  safezoneModes,
  templates,
  themeWarnings,
  watermarkPositions,
} from './theme.mjs';
import {applyLexicon, mergeLexicon} from './lexicon.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const PROJECT_DIR = path.join(ROOT, 'project');
const PROJECT_JSON = path.join(PROJECT_DIR, 'project.json');
const BRANDING_DIR = path.join(PROJECT_DIR, 'branding');
const EPISODES_DIR = path.join(PROJECT_DIR, 'episodes');
const OUTPUT_DIR = path.join(PROJECT_DIR, 'output');
const LEXICON_JSON = path.join(PROJECT_DIR, 'lexicon.json');
const INDEX_CSV = path.join(PROJECT_DIR, 'index.csv');
const REMOTION_CLI_JS = path.join(__dirname, 'node_modules', '@remotion', 'cli', 'remotion-cli.js');
const ENTRY_JSX = path.join(__dirname, 'Documentary.jsx');

function ensureDir(dir) {
  fs.mkdirSync(dir, {recursive: true});
}

function readJson(file, fallback = null) {
  if (!fs.existsSync(file)) return fallback;
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

function writeJson(file, data) {
  ensureDir(path.dirname(file));
  fs.writeFileSync(file, JSON.stringify(data, null, 2) + '\n', 'utf8');
}

function out(obj) {
  console.log(JSON.stringify(obj, null, 2));
}

function fail(message, code = 1) {
  console.error(JSON.stringify({ok: false, error: message}, null, 2));
  process.exit(code);
}

function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
}

function loadProject() {
  const proj = readJson(PROJECT_JSON);
  if (!proj) return null;
  const theme = resolveTheme(proj.theme);
  const missing = [];
  if (!proj.name) missing.push('name');
  if (!proj.title) missing.push('title');
  if (!proj.bio) missing.push('bio');
  if (!proj.persona) missing.push('persona');
  return {
    ...proj,
    theme,
    safezone: getSafeZone(theme),
    ready: missing.length === 0,
    missing,
    warnings: themeWarnings(theme),
    paths: {
      project: PROJECT_DIR,
      branding: BRANDING_DIR,
      episodes: EPISODES_DIR,
      output: OUTPUT_DIR,
    },
  };
}

function requireProject() {
  const proj = loadProject();
  if (!proj) fail('Proyek belum diinisialisasi. Jalankan: node engine/doc_agent.mjs init "Nama Kanal" "Tagline"');
  return proj;
}

function episodeDir(slug) {
  return path.join(EPISODES_DIR, slug);
}

function loadEpisode(slug) {
  const file = path.join(episodeDir(slug), 'episode.json');
  const ep = readJson(file);
  if (!ep) fail(`Episode '${slug}' tidak ditemukan di ${file}`);
  return {ep, file, dir: episodeDir(slug)};
}

function runCommand(cmd, args, cwd = __dirname) {
  const res = spawnSync(cmd, args, {cwd, encoding: 'utf8'});
  return {status: res.status ?? 1, stdout: res.stdout || '', stderr: res.stderr || ''};
}

function runRemotion(args) {
  return runCommand(process.execPath, [REMOTION_CLI_JS, ...args], __dirname);
}

function checkBinary(name) {
  const res = spawnSync(name, ['--version'], {encoding: 'utf8'});
  return res.status === 0;
}

function buildDescription(ep, proj) {
  const lines = [];
  lines.push(ep.title);
  if (ep.premise) {
    lines.push('');
    lines.push(ep.premise);
  }
  if (ep.commentPrompt) {
    lines.push('');
    lines.push(ep.commentPrompt);
  }
  const sourceUrls = [...new Set((ep.claims || []).map((c) => c.url).filter((u) => /^https?:\/\//i.test(u)))];
  const assetEntries = (ep.assets || []).filter((a) => a.credit || a.url);
  if (sourceUrls.length > 0) {
    lines.push('');
    lines.push('Sumber:');
    for (const url of sourceUrls) lines.push(url);
  }
  if (assetEntries.length > 0) {
    lines.push('');
    lines.push('Kredit visual:');
    for (const a of assetEntries) {
      const parts = [a.credit || a.kind, a.note, a.url].filter(Boolean);
      lines.push(`- ${parts.join(' | ')}`);
    }
  }
  if (proj?.hashtags) {
    lines.push('');
    lines.push(proj.hashtags);
  }
  return lines.join('\n') + '\n';
}

function updateIndexCsv(ep, mp4Path, durationSeconds) {
  const header = 'slug,status,title,duration_seconds,mp4_path,sources,updated_at';
  const rows = fs.existsSync(INDEX_CSV) ? fs.readFileSync(INDEX_CSV, 'utf8').trim().split(/\r?\n/) : [header];
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const sources = [...new Set((ep.claims || []).map((c) => c.url).filter(Boolean))].join(' ; ');
  const row = [ep.slug, ep.status, ep.title, durationSeconds ?? '', mp4Path ?? '', sources, new Date().toISOString()].map(esc).join(',');
  const filtered = rows.filter((line, idx) => idx === 0 || !line.startsWith(`"${ep.slug}",`));
  filtered.push(row);
  ensureDir(path.dirname(INDEX_CSV));
  fs.writeFileSync(INDEX_CSV, filtered.join('\n') + '\n', 'utf8');
}

export function validateEpisodeManifest(ep, epDirPath, theme) {
  const errors = [];
  const warnings = [];
  if (ep.status !== 'approved' && ep.status !== 'rendered' && ep.status !== 'final') {
    errors.push(`Status episode masih '${ep.status}'. Wajib persetujuan pengguna ('ok go') lalu jalankan 'episode approve ${ep.slug}'.`);
  }
  if (!ep.title) errors.push('Judul episode kosong.');
  if (!Array.isArray(ep.scenes) || ep.scenes.length === 0) errors.push('Belum ada babak (scenes) di episode.json.');
  if (!Array.isArray(ep.claims) || ep.claims.length === 0) warnings.push('Claim ledger masih kosong. Tambahkan klaim + URL sumber.');

  const safe = getSafeZone(theme);
  if (theme.format === '9:16' && !safe.active) {
    warnings.push('Format 9:16 dengan safezone=off berisiko tertutup info UI Facebook di bagian bawah.');
  }

  for (const [idx, sc] of (ep.scenes || []).entries()) {
    const n = idx + 1;
    if (!sc.narration) errors.push(`Babak ${n} tidak memiliki teks narasi.`);
    if (!sc.badge) warnings.push(`Babak ${n} belum memiliki badge visual jujur (REKAMAN ASLI / ARSIP / ILUSTRASI GERAK).`);
    if (sc.asset) {
      const full = path.join(epDirPath, 'assets', sc.asset);
      if (!fs.existsSync(full)) errors.push(`File aset babak ${n} tidak ditemukan: ${full}`);
    }
  }
  return {valid: errors.length === 0, errors, warnings, safezone: safe};
}

function buildRenderProps(ep, proj, showGuide = false) {
  const theme = resolveTheme(proj?.theme);
  const credits = [...new Set((ep.assets || []).map((a) => a.credit).filter(Boolean))];
  const sources = [...new Set((ep.claims || []).map((c) => {
    try { return new URL(c.url).hostname.replace(/^www\./, ''); } catch { return c.url; }
  }).filter(Boolean))];

  return {
    brand: {
      name: proj?.name || 'Documenter Channel',
      label: proj?.label || 'DOKUMENTER',
      logo: proj?.logo ? path.basename(proj.logo) : undefined,
    },
    theme,
    subtitleSize: proj?.subtitle || 'normal',
    showSafeZoneGuide: showGuide,
    episode: {
      title: ep.title,
      credits,
      sources,
      creditSeconds: ep.creditSeconds ?? 4,
      scenes: ep.scenes || [],
    },
  };
}

function syncPublicAssets(publicDir, epDirPath, proj) {
  ensureDir(publicDir);
  if (proj?.logo && fs.existsSync(proj.logo)) {
    fs.copyFileSync(proj.logo, path.join(publicDir, path.basename(proj.logo)));
  }
  const assetsDir = path.join(epDirPath, 'assets');
  if (fs.existsSync(assetsDir)) {
    fs.cpSync(assetsDir, publicDir, {recursive: true});
  }
}

async function generateVo(slug) {
  const proj = requireProject();
  const {ep, file, dir} = loadEpisode(slug);
  if (ep.status !== 'approved' && ep.status !== 'rendered') {
    fail(`Produksi VO ditolak: naskah '${slug}' belum disetujui. Tunggu 'ok go' dari pengguna lalu jalankan 'episode approve ${slug}'.`);
  }
  const voice = proj.voice || 'id-ID-ArdiNeural';
  const overrides = readJson(LEXICON_JSON, {});
  const lex = mergeLexicon(overrides);
  const voDir = path.join(dir, 'assets', 'vo');
  ensureDir(voDir);

  const results = [];
  for (let i = 0; i < (ep.scenes || []).length; i++) {
    const sc = ep.scenes[i];
    const spokenText = applyLexicon(sc.narration, lex);
    const audioName = `vo/scene-${i + 1}.mp3`;
    const audioPath = path.join(dir, 'assets', audioName);
    const subPath = `${audioPath}.json`;

    const tts = new EdgeTTS({voice, lang: 'id-ID', outputFormat: 'audio-24khz-48kbitrate-mono-mp3', saveSubtitles: true});
    await tts.ttsPromise(spokenText, audioPath);

    let captions = [];
    let durationSec = Math.max(4, Math.ceil(sc.narration.split(/\s+/).length / 2.4));
    if (fs.existsSync(subPath)) {
      const rawSubs = readJson(subPath, []);
      if (Array.isArray(rawSubs) && rawSubs.length > 0) {
        const last = rawSubs[rawSubs.length - 1];
        durationSec = Math.max(2.5, (last.end ?? 4000) / 1000 + 0.6);
        // Kelompokkan kata per frasa (~7 kata) agar mudah dibaca di ponsel
        const chunkSize = 7;
        for (let k = 0; k < rawSubs.length; k += chunkSize) {
          const slice = rawSubs.slice(k, k + chunkSize);
          captions.push({
            start: slice[0].start,
            end: slice[slice.length - 1].end,
            text: slice.map((w) => w.part).join(' '),
          });
        }
      }
    }
    sc.audio = audioName;
    sc.durationSeconds = Number(durationSec.toFixed(2));
    sc.frames = Math.round(sc.durationSeconds * 30);
    if (captions.length > 0) sc.captions = captions;
    results.push({scene: i + 1, audio: audioName, durationSeconds: sc.durationSeconds});
  }

  writeJson(file, ep);
  out({ok: true, slug, voice, scenes: results});
}

function renderStill(props, outPath, publicDir, frame = 45) {
  ensureDir(path.dirname(outPath));
  const propsFile = path.join(path.dirname(outPath), '.tmp-props.json');
  writeJson(propsFile, props);
  const args = ['still', ENTRY_JSX, 'Documentary', outPath, `--props=${propsFile}`, `--frame=${frame}`];
  if (publicDir && fs.existsSync(publicDir)) args.push(`--public-dir=${publicDir}`);
  const res = runRemotion(args);
  if (fs.existsSync(propsFile)) fs.unlinkSync(propsFile);
  if (res.status !== 0) fail(`Gagal render still: ${res.stderr || res.stdout}`);
  return outPath;
}

async function main() {
  const args = process.argv.slice(2);
  const cmd = args[0] || 'help';

  if (cmd === 'help') {
    console.log(fs.readFileSync(path.join(ROOT, 'HELP.md'), 'utf8'));
    return;
  }

  if (cmd === 'doctor') {
    const proj = loadProject();
    out({
      ok: true,
      node: process.version,
      remotionInstalled: fs.existsSync(REMOTION_CLI_JS),
      ffmpegAvailable: checkBinary('ffmpeg'),
      ffprobeAvailable: checkBinary('ffprobe'),
      ytDlpAvailable: checkBinary('yt-dlp'),
      projectInitialized: Boolean(proj),
      projectReady: proj?.ready ?? false,
      template: proj?.theme?.template ?? 'arsip',
      format: proj?.theme?.format ?? '9:16',
      safezone: proj?.theme?.safezone ?? 'facebook',
    });
    return;
  }

  if (cmd === 'init') {
    const [, name, title, hashtags = ''] = args;
    if (!name) fail('Gunakan: node engine/doc_agent.mjs init "Nama Kanal" "Tagline" "#Tagar"');
    const existing = readJson(PROJECT_JSON, {});
    const data = {
      name,
      title: title || existing.title || 'Kisah Nyata & Dokumenter',
      bio: existing.bio || '',
      persona: existing.persona || 'tutur hangat dan mengalir',
      niche: existing.niche || 'kisah nyata dan dokumenter evergreen',
      voice: existing.voice || 'id-ID-ArdiNeural',
      platform: existing.platform || 'facebook-reels',
      subtitle: existing.subtitle || 'normal',
      hashtags: hashtags || existing.hashtags || '',
      logo: existing.logo || '',
      cover: existing.cover || '',
      theme: existing.theme || {template: 'arsip', format: '9:16', safezone: 'facebook'},
    };
    writeJson(PROJECT_JSON, data);
    ensureDir(BRANDING_DIR);
    ensureDir(EPISODES_DIR);
    ensureDir(OUTPUT_DIR);
    out({ok: true, action: 'init', project: loadProject()});
    return;
  }

  if (cmd === 'project') {
    const proj = loadProject();
    if (!proj) {
      out({ok: true, initialized: false, ready: false, next: 'Jalankan init "Nama Kanal" "Tagline"'});
      return;
    }
    out({ok: true, initialized: true, ...proj});
    return;
  }

  if (cmd === 'brand') {
    const proj = requireProject();
    const [, field, value] = args;
    if (!field || !value) fail('Gunakan: brand <name|title|bio|hashtags|logo|cover> "nilai"');
    const raw = readJson(PROJECT_JSON);
    if (field === 'logo' || field === 'cover') {
      if (!fs.existsSync(value)) fail(`File tidak ditemukan: ${value}`);
      ensureDir(BRANDING_DIR);
      const dest = path.join(BRANDING_DIR, `${field}${path.extname(value)}`);
      fs.copyFileSync(value, dest);
      raw[field] = dest;
    } else if (['name', 'title', 'bio', 'hashtags', 'label'].includes(field)) {
      raw[field] = value;
    } else {
      fail(`Field brand tidak dikenal: ${field}`);
    }
    writeJson(PROJECT_JSON, raw);
    out({ok: true, updated: field, project: loadProject()});
    return;
  }

  if (cmd === 'pref') {
    requireProject();
    const [, key, value] = args;
    const raw = readJson(PROJECT_JSON);
    const allowed = ['persona', 'niche', 'voice', 'platform', 'subtitle'];
    if (!key) {
      out({ok: true, preferences: Object.fromEntries(allowed.map((k) => [k, raw[k] ?? '']))});
      return;
    }
    if (!allowed.includes(key)) fail(`Preferensi harus salah satu dari: ${allowed.join(', ')}`);
    raw[key] = value;
    writeJson(PROJECT_JSON, raw);
    out({ok: true, updated: key, value});
    return;
  }

  if (cmd === 'theme') {
    const sub = args[1];
    const raw = readJson(PROJECT_JSON, {name: 'Documenter Channel', theme: {template: 'arsip', format: '9:16', safezone: 'facebook'}});
    raw.theme = raw.theme || {};

    if (!sub) {
      const resolved = resolveTheme(raw.theme);
      out({ok: true, theme: resolved, safezone: getSafeZone(resolved), warnings: themeWarnings(resolved), templates: Object.keys(templates), formats: Object.keys(formats)});
      return;
    }

    if (sub === 'template') {
      const tpl = args[2];
      if (!templates[tpl]) fail(`Template tidak dikenal. Pilih: ${Object.keys(templates).join(', ')}`);
      raw.theme = {...raw.theme, template: tpl, colors: undefined, fonts: undefined};
      writeJson(PROJECT_JSON, raw);
      const resolved = resolveTheme(raw.theme);
      out({ok: true, theme: resolved, warnings: themeWarnings(resolved)});
      return;
    }

    if (sub === 'format') {
      const fmt = args[2];
      if (!formats[fmt]) fail(`Format tidak dikenal. Pilih: ${Object.keys(formats).join(', ')}`);
      raw.theme.format = fmt;
      writeJson(PROJECT_JSON, raw);
      const resolved = resolveTheme(raw.theme);
      out({ok: true, theme: resolved, safezone: getSafeZone(resolved)});
      return;
    }

    if (sub === 'color') {
      const [, , key, hex] = args;
      if (!colorKeys.includes(key)) fail(`Kunci warna harus salah satu: ${colorKeys.join(', ')}`);
      raw.theme.colors = {...(raw.theme.colors || {}), [key]: hex};
      writeJson(PROJECT_JSON, raw);
      const resolved = resolveTheme(raw.theme);
      out({ok: true, theme: resolved, warnings: themeWarnings(resolved)});
      return;
    }

    if (sub === 'font') {
      const [, , slot, fontName] = args;
      if (!['heading', 'body'].includes(slot)) fail('Slot font: heading | body');
      if (!fonts.includes(fontName)) fail(`Font tidak tersedia. Pilih: ${fonts.join(', ')}`);
      raw.theme.fonts = {...(raw.theme.fonts || {}), [slot]: fontName};
      writeJson(PROJECT_JSON, raw);
      out({ok: true, theme: resolveTheme(raw.theme)});
      return;
    }

    if (sub === 'watermark') {
      const [, , pos, opacity] = args;
      if (!watermarkPositions.includes(pos)) fail(`Posisi watermark: ${watermarkPositions.join(', ')}`);
      raw.theme.watermark = pos;
      if (opacity) raw.theme.watermarkOpacity = Number(opacity);
      writeJson(PROJECT_JSON, raw);
      out({ok: true, theme: resolveTheme(raw.theme)});
      return;
    }

    if (sub === 'safezone') {
      const mode = args[2];
      if (!safezoneModes.includes(mode)) fail(`Mode safezone: ${safezoneModes.join(', ')}`);
      raw.theme.safezone = mode;
      writeJson(PROJECT_JSON, raw);
      const resolved = resolveTheme(raw.theme);
      out({ok: true, theme: resolved, safezone: getSafeZone(resolved)});
      return;
    }

    if (sub === 'reset') {
      raw.theme = {template: 'arsip', format: '9:16', safezone: 'facebook'};
      writeJson(PROJECT_JSON, raw);
      out({ok: true, theme: resolveTheme(raw.theme)});
      return;
    }

    if (sub === 'preview') {
      const showGuide = args.includes('--guide');
      const customOutIdx = args.indexOf('--out');
      const customTplIdx = args.indexOf('--template');
      const tplOverride = customTplIdx >= 0 ? args[customTplIdx + 1] : null;
      const previewTheme = resolveTheme(tplOverride ? {...raw.theme, template: tplOverride, colors: undefined, fonts: undefined} : raw.theme);
      const outPath = customOutIdx >= 0 ? path.resolve(args[customOutIdx + 1]) : path.join(BRANDING_DIR, 'theme-preview.png');
      const sampleEpisode = {
        title: 'Dari Pangkalan Kecil ke Cerita Besar',
        credits: ['Arsip Publik 2010', 'Ilustrasi Gerak'],
        sources: ['Arsip Liputan'],
        creditSeconds: 4,
        scenes: [
          {
            title: `Template ${previewTheme.template.toUpperCase()} — Zona Aman FB`,
            tag: 'JAKARTA · SEKITAR 2010',
            narration: 'Judul, visual, dan subtitle terkunci rapi di atas 65% layar agar tidak tertutupi UI Facebook.',
            badge: 'ARSIP · 2010',
            visualNote: 'Seluruh teks penting berada di area aman (10%–65%)',
            credit: 'Sumber Arsip',
            speaker: previewTheme.template === 'sinema' ? {name: 'Narasumber Utama', role: 'Pelaku Sejarah', start: 0, seconds: 5} : undefined,
            frames: 150,
          },
        ],
      };
      const props = {
        brand: {name: raw.name || 'Documenter Channel', label: raw.label || 'DOKUMENTER'},
        theme: previewTheme,
        subtitleSize: raw.subtitle || 'normal',
        showSafeZoneGuide: showGuide,
        episode: sampleEpisode,
      };
      renderStill(props, outPath, null, 30);
      out({ok: true, preview: outPath, template: previewTheme.template, format: previewTheme.format, guide: showGuide, warnings: themeWarnings(previewTheme)});
      return;
    }

    fail(`Subperintah theme tidak dikenal: ${sub}`);
  }

  if (cmd === 'lexicon') {
    const overrides = readJson(LEXICON_JSON, {});
    const [, term, value] = args;
    if (!term) {
      out({ok: true, lexicon: mergeLexicon(overrides), overrides});
      return;
    }
    if (term === 'test') {
      const sample = args.slice(2).join(' ');
      const merged = mergeLexicon(overrides);
      out({ok: true, original: sample, spoken: applyLexicon(sample, merged)});
      return;
    }
    if (!value) fail('Gunakan: lexicon "istilah" "pelafalan" atau lexicon "istilah" off');
    overrides[term] = value === 'off' ? false : value;
    writeJson(LEXICON_JSON, overrides);
    out({ok: true, term, value: overrides[term]});
    return;
  }

  if (cmd === 'episode') {
    const sub = args[1];
    if (sub === 'list') {
      ensureDir(EPISODES_DIR);
      const list = fs
        .readdirSync(EPISODES_DIR, {withFileTypes: true})
        .filter((d) => d.isDirectory())
        .map((d) => {
          const ep = readJson(path.join(EPISODES_DIR, d.name, 'episode.json'));
          return ep ? {slug: ep.slug, title: ep.title, status: ep.status, scenes: ep.scenes?.length ?? 0} : null;
        })
        .filter(Boolean);
      out({ok: true, episodes: list});
      return;
    }

    if (sub === 'new') {
      const slug = slugify(args[2]);
      const title = args[3] || args[2];
      if (!slug) fail('Gunakan: episode new "slug-episode" "Judul Episode"');
      const dir = episodeDir(slug);
      ensureDir(path.join(dir, 'assets', 'media'));
      ensureDir(path.join(dir, 'assets', 'vo'));
      ensureDir(path.join(dir, 'qa'));
      const ep = {
        slug,
        title,
        premise: '',
        commentPrompt: '',
        status: 'draft',
        createdAt: new Date().toISOString(),
        approvedAt: null,
        creditSeconds: 4,
        claims: [],
        assets: [],
        scenes: [],
      };
      writeJson(path.join(dir, 'episode.json'), ep);
      if (!fs.existsSync(path.join(dir, 'NASKAH.md'))) {
        fs.writeFileSync(
          path.join(dir, 'NASKAH.md'),
          `# ${title}\n\n## Premis 1 Kalimat\n-\n\n## 5W1H\n- Siapa:\n- Apa:\n- Di mana:\n- Kapan:\n- Mengapa:\n- Bagaimana:\n\n## Naskah VO per Babak\n### Babak 1\n-\n\n## Penutup & Ajakan Komentar\n-\n`,
          'utf8',
        );
      }
      if (!fs.existsSync(path.join(dir, 'PRODUKSI.md'))) {
        fs.writeFileSync(
          path.join(dir, 'PRODUKSI.md'),
          `# Catatan Produksi — ${title}\n\n## Lembar Kontinuitas\n- Tokoh:\n- Pakaian:\n- Kendaraan/Properti:\n- Waktu & Cuaca:\n\n## Audit Visual & Lisensi\n-\n`,
          'utf8',
        );
      }
      out({ok: true, slug, dir, status: ep.status});
      return;
    }

    if (sub === 'show') {
      const {ep} = loadEpisode(args[2]);
      out({ok: true, episode: ep});
      return;
    }

    if (sub === 'approve') {
      const {ep, file} = loadEpisode(args[2]);
      ep.status = 'approved';
      ep.approvedAt = new Date().toISOString();
      writeJson(file, ep);
      out({ok: true, slug: ep.slug, status: ep.status, approvedAt: ep.approvedAt});
      return;
    }

    fail('Gunakan: episode <list|new|show|approve>');
  }

  if (cmd === 'claim') {
    const [, sub, slug, text, url] = args;
    const {ep, file} = loadEpisode(slug);
    if (sub === 'add') {
      if (!text || !url) fail('Gunakan: claim add <slug> "teks klaim" "https://url"');
      ep.claims.push({id: ep.claims.length + 1, text, url});
      writeJson(file, ep);
      out({ok: true, claims: ep.claims});
      return;
    }
    if (sub === 'list') {
      out({ok: true, claims: ep.claims});
      return;
    }
    fail('Gunakan: claim <add|list> <slug> ...');
  }

  if (cmd === 'asset') {
    const [, sub, slug, relPath, kind, note, url, credit] = args;
    const {ep, file} = loadEpisode(slug);
    if (sub === 'add') {
      if (!relPath) fail('Gunakan: asset add <slug> "media/file.mp4" <asli|arsip|ilustrasi> "catatan" "https://url" "Kredit"');
      ep.assets.push({path: relPath, kind: kind || 'arsip', note: note || '', url: url || '', credit: credit || ''});
      writeJson(file, ep);
      out({ok: true, assets: ep.assets});
      return;
    }
    if (sub === 'list') {
      out({ok: true, assets: ep.assets});
      return;
    }
    fail('Gunakan: asset <add|list> <slug> ...');
  }

  if (cmd === 'scene') {
    const [, sub, slug, numStr, title, tag, narration, asset = '', kind = 'image', badge = 'ARSIP', credit = ''] = args;
    const {ep, file} = loadEpisode(slug);
    if (sub === 'set') {
      const index = Number(numStr) - 1;
      if (!Number.isInteger(index) || index < 0) fail('Nomor babak harus angka >= 1');
      const existing = ep.scenes[index] || {};
      ep.scenes[index] = {
        ...existing,
        title: title || existing.title || `Babak ${index + 1}`,
        tag: tag || existing.tag || '',
        narration: narration || existing.narration || '',
        asset: asset || existing.asset || '',
        kind: kind || existing.kind || 'image',
        badge: badge || existing.badge || 'ARSIP',
        credit: credit || existing.credit || '',
        durationSeconds: existing.durationSeconds || 5,
        frames: existing.frames || 150,
      };
      writeJson(file, ep);
      out({ok: true, sceneNumber: index + 1, scene: ep.scenes[index]});
      return;
    }
    if (sub === 'list') {
      out({ok: true, scenes: ep.scenes});
      return;
    }
    fail('Gunakan: scene <set|list> <slug> ...');
  }

  if (cmd === 'vo') {
    await generateVo(args[1]);
    return;
  }

  if (cmd === 'validate') {
    const proj = requireProject();
    const {ep, dir} = loadEpisode(args[1]);
    const report = validateEpisodeManifest(ep, dir, proj.theme);
    out({ok: report.valid, slug: ep.slug, ...report});
    if (!report.valid) process.exit(1);
    return;
  }

  if (cmd === 'preview') {
    const proj = requireProject();
    const slug = args[1];
    const showGuide = args.includes('--guide');
    const {ep, dir} = loadEpisode(slug);
    const qaDir = path.join(dir, 'qa');
    const pubDir = path.join(dir, '.public-tmp');
    syncPublicAssets(pubDir, dir, proj);
    const props = buildRenderProps(ep, proj, showGuide);

    const stills = [];
    let cursor = 0;
    for (let i = 0; i < (ep.scenes || []).length; i++) {
      const sc = ep.scenes[i];
      const frames = Math.max(30, Math.round(sc.frames || (sc.durationSeconds || 5) * 30));
      const targetFrame = cursor + Math.min(20, Math.floor(frames / 2));
      const stillPath = path.join(qaDir, `scene-${i + 1}${showGuide ? '-guide' : ''}.png`);
      renderStill(props, stillPath, pubDir, targetFrame);
      stills.push(stillPath);
      cursor += frames;
    }
    const creditPath = path.join(qaDir, `credit${showGuide ? '-guide' : ''}.png`);
    renderStill(props, creditPath, pubDir, cursor + 20);
    stills.push(creditPath);
    fs.rmSync(pubDir, {recursive: true, force: true});
    out({ok: true, slug, guide: showGuide, stills});
    return;
  }

  if (cmd === 'render') {
    const proj = requireProject();
    const slug = args[1];
    const {ep, file, dir} = loadEpisode(slug);
    const check = validateEpisodeManifest(ep, dir, proj.theme);
    if (!check.valid) fail(`Validasi gagal sebelum render: ${check.errors.join(' | ')}`);

    const outDir = path.join(OUTPUT_DIR, slug);
    ensureDir(outDir);
    const mp4Path = path.join(outDir, `${slug}.mp4`);
    const pubDir = path.join(dir, '.public-tmp');
    syncPublicAssets(pubDir, dir, proj);
    const props = buildRenderProps(ep, proj, false);
    const propsFile = path.join(dir, '.render-props.json');
    writeJson(propsFile, props);

    const res = runRemotion(['render', ENTRY_JSX, 'Documentary', mp4Path, `--props=${propsFile}`, `--public-dir=${pubDir}`]);
    fs.rmSync(pubDir, {recursive: true, force: true});
    if (fs.existsSync(propsFile)) fs.unlinkSync(propsFile);
    if (res.status !== 0) fail(`Render gagal: ${res.stderr || res.stdout}`);

    ep.status = 'rendered';
    writeJson(file, ep);
    out({ok: true, slug, mp4: mp4Path});
    return;
  }

  if (cmd === 'qa') {
    const proj = requireProject();
    const slug = args[1];
    const {ep, file, dir} = loadEpisode(slug);
    const outDir = path.join(OUTPUT_DIR, slug);
    const mp4Path = path.join(outDir, `${slug}.mp4`);
    const mp4Exists = fs.existsSync(mp4Path);
    const sizeBytes = mp4Exists ? fs.statSync(mp4Path).size : 0;

    let durationSeconds = (ep.scenes || []).reduce((sum, s) => sum + (s.durationSeconds || 5), 0) + (ep.creditSeconds ?? 4);
    let hasAudio = null;
    if (mp4Exists && checkBinary('ffprobe')) {
      const probe = runCommand('ffprobe', ['-v', 'error', '-show_format', '-show_streams', '-of', 'json', mp4Path]);
      if (probe.status === 0) {
        const parsed = JSON.parse(probe.stdout);
        durationSeconds = Number(Number(parsed.format?.duration || durationSeconds).toFixed(2));
        hasAudio = (parsed.streams || []).some((s) => s.codec_type === 'audio');
      }
    }

    ensureDir(outDir);
    const descPath = path.join(outDir, 'description.txt');
    fs.writeFileSync(descPath, buildDescription(ep, proj), 'utf8');

    if (mp4Exists && sizeBytes > 0) {
      ep.status = 'final';
      writeJson(file, ep);
      updateIndexCsv(ep, mp4Path, durationSeconds);
    }

    out({
      ok: mp4Exists && sizeBytes > 0,
      slug,
      mp4: mp4Path,
      mp4Exists,
      sizeBytes,
      durationSeconds,
      hasAudio,
      description: descPath,
      indexCsv: INDEX_CSV,
      safezone: proj.safezone,
    });
    return;
  }

  fail(`Perintah tidak dikenal: '${cmd}'. Jalankan 'node engine/doc_agent.mjs help'.`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((err) => fail(err?.message || String(err)));
}
