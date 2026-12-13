// Tema layout dokumenter & aturan Facebook Safe Zone.
// Modul ini dipakai bersama oleh CLI (Node) dan komposisi Remotion (browser),
// jadi jangan impor modul Node (fs, path, dll.) di sini.

export const formats = {
  '9:16': {width: 1080, height: 1920, label: 'Vertikal Facebook Reels / Video (9:16)'},
  '4:5': {width: 1080, height: 1350, label: 'Potret Facebook Feed (4:5)'},
  '1:1': {width: 1080, height: 1080, label: 'Persegi Feed (1:1)'},
  '16:9': {width: 1920, height: 1080, label: 'Lanskap (16:9)'},
};

export const googleFonts = [
  'Inter',
  'Merriweather',
  'Playfair Display',
  'Plus Jakarta Sans',
  'Montserrat',
  'Oswald',
  'Lora',
  'Roboto',
];
export const fonts = ['Arial', 'Georgia', ...googleFonts];
export const colorKeys = ['background', 'panel', 'accent', 'text', 'muted', 'line'];
export const watermarkPositions = ['kiri-atas', 'kanan-atas', 'tidak'];
export const safezoneModes = ['facebook', 'off'];

export const templates = {
  arsip: {
    description: 'Dokumenter hangat bernuansa arsip dengan film grain, judul serif, stage berbingkai, dan subtitle di atas zona aman Facebook.',
    colors: {
      background: '#14231f',
      panel: '#1d322c',
      accent: '#d99b5e',
      text: '#f4edda',
      muted: '#c5d1c1',
      line: '#456358',
    },
    fonts: {heading: 'Merriweather', body: 'Inter'},
    watermark: 'kiri-atas',
  },
  sinema: {
    description: 'Visual layar penuh (full-bleed) dengan gradasi gelap, lower-third narasumber, dan subtitle kontras tinggi di atas 65% layar.',
    colors: {
      background: '#0b0f12',
      panel: '#121a20',
      accent: '#e07a5f',
      text: '#f8f9fa',
      muted: '#cbd5e1',
      line: '#334155',
    },
    fonts: {heading: 'Montserrat', body: 'Inter'},
    watermark: 'kiri-atas',
  },
  babak: {
    description: 'Dokumenter kronologis dengan strip lokasi/tahun, progress babak di tengah, dan framing bersih untuk kisah perjalanan.',
    colors: {
      background: '#161925',
      panel: '#22283a',
      accent: '#f4b942',
      text: '#f4f4f8',
      muted: '#b8c0d4',
      line: '#3e4763',
    },
    fonts: {heading: 'Plus Jakarta Sans', body: 'Inter'},
    watermark: 'kanan-atas',
  },
  editorial: {
    description: 'Latar krem terang bersih dengan kartu visual membulat dan tipografi tegas, cocok untuk kisah inspiratif atau explainer evergreen.',
    colors: {
      background: '#f3efe6',
      panel: '#ffffff',
      accent: '#9a3412',
      text: '#1c1917',
      muted: '#57534e',
      line: '#d6d3cb',
    },
    fonts: {heading: 'Playfair Display', body: 'Inter'},
    watermark: 'kiri-atas',
  },
};

const hexPattern = /^#[0-9a-f]{6}$/i;

export function resolveTheme(raw = {}) {
  const template = templates[raw.template] ? raw.template : 'arsip';
  const base = templates[template];
  const format = formats[raw.format] ? raw.format : '9:16';
  const colors = {...base.colors};

  for (const key of colorKeys) {
    if (hexPattern.test(raw.colors?.[key] ?? '')) {
      colors[key] = raw.colors[key].toLowerCase();
    }
  }

  const pickFont = (value) => (typeof value === 'string' && fonts.includes(value) ? value : null);
  const fontSet = {
    heading: pickFont(raw.fonts?.heading) ?? base.fonts.heading,
    body: pickFont(raw.fonts?.body) ?? base.fonts.body,
  };

  const watermark = watermarkPositions.includes(raw.watermark) ? raw.watermark : base.watermark;
  const parsedOpacity = Number(raw.watermarkOpacity);
  const watermarkOpacity = Number.isFinite(parsedOpacity) && parsedOpacity >= 0.1 && parsedOpacity <= 1 ? parsedOpacity : 0.92;
  const safezone = safezoneModes.includes(raw.safezone) ? raw.safezone : 'facebook';

  return {
    template,
    format,
    ...formats[format],
    colors,
    fonts: fontSet,
    watermark,
    watermarkOpacity,
    safezone,
    configured: Boolean(raw.template),
  };
}

// Zona aman Facebook Reels/Video (9:16):
// - 10% atas: status bar, tombol kembali, kamera/search
// - 35% bawah (65%–100%): nama halaman, tombol Ikuti, deskripsi 2–3 baris, audio bar, navigasi
// - 15% kanan (45%–65%): tombol Like, Komentar, Bagikan, Titik Tiga
export function getSafeZone(theme) {
  const {width, height, safezone} = theme;
  const isTall = height / width > 1.7;
  const active = isTall && safezone !== 'off';

  if (active) {
    const topPx = Math.round(height * 0.10);
    const bottomLimitPx = Math.round(height * 0.65);
    const sidePx = Math.round(width * 0.06);
    const rightActionPx = Math.round(width * 0.15);
    return {
      active: true,
      topPx,
      bottomLimitPx,
      bottomBlockedPx: height - bottomLimitPx,
      sidePx,
      rightActionPx,
      safeHeightPx: bottomLimitPx - topPx,
    };
  }

  const sidePx = Math.round(width * 0.05);
  const topPx = Math.round(height * 0.05);
  const bottomLimitPx = Math.round(height * 0.94);
  return {
    active: false,
    topPx,
    bottomLimitPx,
    bottomBlockedPx: height - bottomLimitPx,
    sidePx,
    rightActionPx: sidePx,
    safeHeightPx: bottomLimitPx - topPx,
  };
}

function luminance(color) {
  const [r, g, b] = [1, 3, 5]
    .map((i) => parseInt(color.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a, b) {
  const [x, y] = [luminance(a), luminance(b)].sort((m, n) => n - m);
  return Math.round(((x + 0.05) / (y + 0.05)) * 100) / 100;
}

export function themeWarnings(theme) {
  const {colors} = theme;
  const warnings = [];
  if (contrast(colors.text, colors.background) < 4.5) {
    warnings.push(`Kontras text/background ${contrast(colors.text, colors.background)}:1 di bawah 4,5:1 (WCAG AA)`);
  }
  if (contrast(colors.muted, colors.background) < 3) {
    warnings.push(`Kontras muted/background ${contrast(colors.muted, colors.background)}:1 di bawah 3:1`);
  }
  if (contrast(colors.accent, colors.background) < 3) {
    warnings.push(`Kontras accent/background ${contrast(colors.accent, colors.background)}:1 di bawah 3:1`);
  }
  if (theme.template === 'editorial' && contrast(colors.text, colors.panel) < 4.5) {
    warnings.push(`Kontras text/panel ${contrast(colors.text, colors.panel)}:1 di bawah 4,5:1`);
  }
  return warnings;
}
