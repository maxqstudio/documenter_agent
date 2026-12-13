import test from 'node:test';
import assert from 'node:assert/strict';
import {contrast, getSafeZone, resolveTheme, templates, themeWarnings} from './theme.mjs';
import {applyLexicon, mergeLexicon} from './lexicon.mjs';
import {validateEpisodeManifest} from './doc_agent.mjs';

test('semua template bawaan lulus kontras WCAG AA tanpa peringatan', () => {
  for (const name of Object.keys(templates)) {
    const theme = resolveTheme({template: name, format: '9:16', safezone: 'facebook'});
    const warnings = themeWarnings(theme);
    assert.deepEqual(warnings, [], `Template ${name} memicu peringatan kontras: ${warnings.join('; ')}`);
  }
});

test('Facebook Safe Zone 9:16 mengunci area 10% atas dan 35% bawah', () => {
  const theme = resolveTheme({template: 'arsip', format: '9:16', safezone: 'facebook'});
  const safe = getSafeZone(theme);
  assert.equal(safe.active, true);
  assert.equal(safe.topPx, 192);
  assert.equal(safe.bottomLimitPx, 1248);
  assert.equal(safe.bottomBlockedPx, 672);
  assert.equal(safe.safeHeightPx, 1056);
});

test('Format 4:5 tidak mengaktifkan blokir 35% bawah Reels', () => {
  const theme = resolveTheme({template: 'editorial', format: '4:5', safezone: 'facebook'});
  const safe = getSafeZone(theme);
  assert.equal(safe.active, false);
  assert.ok(safe.bottomLimitPx > 1200);
});

test('contrast menghitung rasio warna hitam vs putih = 21', () => {
  assert.equal(contrast('#000000', '#ffffff'), 21);
});

test('lexicon hanya mengganti kata utuh dan menghormati override off', () => {
  const lex = mergeLexicon({GPS: 'off', Ojol: 'o jol'});
  const spoken = applyLexicon('Pak Mul cek GPS di HP-nya saat jadi Ojol.', lex);
  assert.equal(spoken, 'Pak Mul cek GPS di hape nya saat jadi o jol.');
});

test('validateEpisodeManifest menolak episode yang belum disetujui (ok go)', () => {
  const theme = resolveTheme({template: 'arsip', format: '9:16', safezone: 'facebook'});
  const res = validateEpisodeManifest(
    {
      slug: 'uji-coba',
      title: 'Judul Uji',
      status: 'draft',
      claims: [{text: 'Fakta 1', url: 'https://example.com'}],
      scenes: [{title: 'Babak 1', narration: 'Halo dunia', badge: 'ARSIP'}],
    },
    'C:/nonexistent',
    theme,
  );
  assert.equal(res.valid, false);
  assert.ok(res.errors.some((e) => e.includes('ok go')));
});
