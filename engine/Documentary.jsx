import React from 'react';
import {
  AbsoluteFill,
  Composition,
  Img,
  Sequence,
  interpolate,
  registerRoot,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {Audio, Video} from '@remotion/media';
import * as Inter from '@remotion/google-fonts/Inter';
import * as Merriweather from '@remotion/google-fonts/Merriweather';
import * as PlayfairDisplay from '@remotion/google-fonts/PlayfairDisplay';
import * as PlusJakartaSans from '@remotion/google-fonts/PlusJakartaSans';
import * as Montserrat from '@remotion/google-fonts/Montserrat';
import * as Oswald from '@remotion/google-fonts/Oswald';
import * as Lora from '@remotion/google-fonts/Lora';
import * as Roboto from '@remotion/google-fonts/Roboto';
import {getSafeZone, resolveTheme} from './theme.mjs';

const FPS = 30;
const googleMap = {
  Inter,
  Merriweather,
  'Playfair Display': PlayfairDisplay,
  'Plus Jakarta Sans': PlusJakartaSans,
  Montserrat,
  Oswald,
  Lora,
  Roboto,
};
const loadedFonts = new Map();

function fontFamily(name) {
  if (!name || name === 'Arial') return 'Arial, Helvetica, sans-serif';
  if (name === 'Georgia') return 'Georgia, "Times New Roman", serif';
  if (!loadedFonts.has(name)) {
    const mod = googleMap[name];
    if (mod) {
      const available = Object.keys(mod.getInfo().fonts.normal ?? {});
      const weights = ['400', '600', '700', '800'].filter((w) => available.includes(w));
      const family = mod.loadFont('normal', {
        weights: weights.length ? weights : available.slice(0, 1),
        subsets: ['latin'],
      }).fontFamily;
      loadedFonts.set(name, `"${family}", Arial, Helvetica, sans-serif`);
    } else {
      loadedFonts.set(name, 'Arial, Helvetica, sans-serif');
    }
  }
  return loadedFonts.get(name);
}

function rgba(hex, alpha) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return `rgba(${r},${g},${b},${alpha})`;
}

function onColor(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return 0.299 * r + 0.587 * g + 0.114 * b > 150 ? '#111111' : '#ffffff';
}

function FilmGrain({opacity = 0.09}) {
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        opacity,
        pointerEvents: 'none',
        backgroundImage: 'radial-gradient(#ffffff 0.7px, transparent 0.7px)',
        backgroundSize: '8px 8px',
      }}
    />
  );
}

// Placeholder visual ilustratif saat preview tema atau babak tanpa file media.
function DocumentaryBackdrop({theme, title, tag}) {
  const frame = useCurrentFrame();
  const drift = interpolate(frame, [0, 150], [0, -24], {extrapolateRight: 'clamp'});
  const {colors: c} = theme;
  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        overflow: 'hidden',
        background: `radial-gradient(circle at 75% 25%, ${rgba(c.accent, 0.35)}, ${c.panel} 62%, ${c.background} 100%)`,
      }}
    >
      <svg
        viewBox="0 0 1000 700"
        preserveAspectRatio="xMidYMid slice"
        style={{position: 'absolute', inset: 0, width: '100%', height: '100%', transform: `translateX(${drift}px)`}}
      >
        <circle cx="760" cy="170" r="110" fill={rgba(c.accent, 0.22)} />
        <path d="M0 470 Q240 360 480 430 T1000 390 V700 H0 Z" fill={rgba(c.background, 0.45)} />
        <path d="M0 540 Q310 470 610 520 T1000 490 V700 H0 Z" fill={rgba(c.background, 0.75)} />
        <path d="M90 560 H910" stroke={rgba(c.accent, 0.55)} strokeWidth="4" strokeDasharray="18 14" />
      </svg>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '8%',
          textAlign: 'center',
        }}
      >
        {tag && (
          <div
            style={{
              fontFamily: fontFamily(theme.fonts.body),
              fontSize: 22,
              fontWeight: 700,
              letterSpacing: 2,
              color: c.accent,
              textTransform: 'uppercase',
              marginBottom: 12,
            }}
          >
            {tag}
          </div>
        )}
        <div
          style={{
            fontFamily: fontFamily(theme.fonts.heading),
            fontSize: 40,
            fontWeight: 700,
            color: c.text,
            opacity: 0.9,
            maxWidth: '85%',
            lineHeight: 1.2,
          }}
        >
          {title || 'Visual Dokumenter / Arsip'}
        </div>
      </div>
    </div>
  );
}

function MediaLayer({scene, theme, radius = 0}) {
  const frame = useCurrentFrame();
  if (!scene.asset) {
    return (
      <div style={{width: '100%', height: '100%', borderRadius: radius, overflow: 'hidden'}}>
        <DocumentaryBackdrop theme={theme} title={scene.title} tag={scene.tag} />
      </div>
    );
  }
  const fit = scene.fit || 'cover';
  const zoom = interpolate(frame, [0, Math.max(90, scene.frames || 150)], [1, 1.05], {extrapolateRight: 'clamp'});
  const pos = scene.objectPosition || '50% 25%';
  const mediaStyle = {
    width: '100%',
    height: '100%',
    objectFit: fit,
    objectPosition: pos,
    borderRadius: radius,
    transform: scene.kind === 'image' ? `scale(${zoom})` : undefined,
  };
  return scene.kind === 'video' ? (
    <Video
      src={staticFile(scene.asset)}
      trimBefore={Math.round((scene.inSeconds ?? 0) * FPS)}
      muted
      style={mediaStyle}
    />
  ) : (
    <Img src={staticFile(scene.asset)} style={mediaStyle} />
  );
}

function BrandHeader({brand, theme, s, compact = false}) {
  const {colors: c} = theme;
  const logoSize = (compact ? 42 : 48) * s;
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 12 * s,
        opacity: theme.watermarkOpacity,
      }}
    >
      {brand?.logo ? (
        <Img
          src={staticFile(brand.logo)}
          style={{
            width: logoSize,
            height: logoSize,
            borderRadius: '50%',
            objectFit: 'cover',
            border: `2px solid ${rgba(c.accent, 0.7)}`,
          }}
        />
      ) : (
        <div
          style={{
            width: logoSize,
            height: logoSize,
            borderRadius: '50%',
            background: c.accent,
            color: onColor(c.accent),
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: fontFamily(theme.fonts.heading),
            fontWeight: 800,
            fontSize: 22 * s,
          }}
        >
          {(brand?.name || 'D').slice(0, 1).toUpperCase()}
        </div>
      )}
      <div
        style={{
          fontFamily: fontFamily(theme.fonts.body),
          fontWeight: 800,
          fontSize: (compact ? 22 : 25) * s,
          color: c.text,
          textShadow: theme.template === 'editorial' ? 'none' : '0 2px 10px rgba(0,0,0,0.6)',
        }}
      >
        {brand?.name || 'Documenter Channel'}
      </div>
    </div>
  );
}

function VisualBadge({text, theme, s}) {
  if (!text) return null;
  const {colors: c} = theme;
  return (
    <div
      style={{
        position: 'absolute',
        left: 16 * s,
        top: 16 * s,
        zIndex: 4,
        padding: `${8 * s}px ${14 * s}px`,
        borderRadius: 6 * s,
        background: rgba('#090d0c', 0.84),
        border: `1px solid ${rgba(c.accent, 0.7)}`,
        color: '#f8f9fa',
        fontFamily: fontFamily(theme.fonts.body),
        fontSize: 18 * s,
        fontWeight: 800,
        letterSpacing: 0.8,
        textTransform: 'uppercase',
      }}
    >
      {text}
    </div>
  );
}

function LowerThird({speaker, theme, s, style}) {
  const frame = useCurrentFrame();
  if (!speaker?.name) return null;
  const from = Math.round((speaker.start ?? 0.4) * FPS);
  const to = speaker.seconds ? from + Math.round(speaker.seconds * FPS) : Infinity;
  if (frame < from || frame >= to) return null;
  const enter = interpolate(frame - from, [0, 8], [0, 1], {extrapolateRight: 'clamp'});
  const {colors: c} = theme;
  return (
    <div
      style={{
        position: 'absolute',
        left: 16 * s,
        maxWidth: '85%',
        display: 'flex',
        opacity: enter,
        transform: `translateX(${(enter - 1) * 28 * s}px)`,
        zIndex: 5,
        ...style,
      }}
    >
      <div style={{width: 8 * s, background: c.accent, flexShrink: 0}} />
      <div style={{background: rgba('#0b1110', 0.9), padding: `${10 * s}px ${18 * s}px`}}>
        <div style={{fontFamily: fontFamily(theme.fonts.heading), fontSize: 26 * s, fontWeight: 700, color: '#ffffff'}}>
          {speaker.name}
        </div>
        {speaker.role && (
          <div style={{fontFamily: fontFamily(theme.fonts.body), fontSize: 19 * s, color: '#d6dce2', marginTop: 3 * s}}>
            {speaker.role}
          </div>
        )}
      </div>
    </div>
  );
}

function SubtitleBox({captions, fallbackText, theme, subtitleSize, s, boxed = true}) {
  const frame = useCurrentFrame();
  const ms = (frame * 1000) / FPS;
  const active = captions?.find(({start, end}) => start <= ms && ms < end);
  const text = active?.text || (!captions?.length ? fallbackText : '');
  if (!text) return null;

  const {colors: c} = theme;
  const baseFont = (subtitleSize === 'large' ? 40 : 34) * s;
  const isLight = theme.template === 'editorial';

  return (
    <div
      style={{
        width: '100%',
        display: 'flex',
        justifyContent: 'center',
        textAlign: 'center',
      }}
    >
      <div
        style={{
          fontFamily: fontFamily(theme.fonts.body),
          fontSize: baseFont,
          lineHeight: 1.24,
          fontWeight: 700,
          color: boxed ? (isLight ? '#ffffff' : c.text) : c.text,
          background: boxed ? (isLight ? rgba('#1c1917', 0.92) : rgba('#070c0b', 0.9)) : 'transparent',
          border: boxed ? `1px solid ${rgba(c.accent, 0.35)}` : 'none',
          padding: boxed ? `${14 * s}px ${22 * s}px` : 0,
          borderRadius: 12 * s,
          maxWidth: '100%',
          boxShadow: boxed ? '0 8px 24px rgba(0,0,0,0.35)' : 'none',
          textShadow: boxed ? 'none' : '0 2px 10px rgba(0,0,0,0.85)',
        }}
      >
        {text}
      </div>
    </div>
  );
}

// Overlay panduan visual untuk memverifikasi area yang tertutup UI Facebook Reels.
function SafeZoneGuide({theme, safe}) {
  const {width, height} = theme;
  if (!safe.active) return null;
  const labelStyle = {
    fontFamily: 'Arial, sans-serif',
    fontSize: 22,
    fontWeight: 800,
    color: '#ffffff',
    letterSpacing: 1,
    textShadow: '0 2px 6px rgba(0,0,0,0.9)',
  };
  return (
    <AbsoluteFill style={{pointerEvents: 'none', zIndex: 99}}>
      {/* 10% Atas: Status bar & header Reels */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: safe.topPx,
          background: 'rgba(220, 38, 38, 0.32)',
          borderBottom: '3px dashed #ef4444',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <span style={labelStyle}>UI ATAS FACEBOOK (10%) — JANGAN TARUH TEKS</span>
      </div>

      {/* 15% Kanan: Tombol Like / Komentar / Bagikan */}
      <div
        style={{
          position: 'absolute',
          top: Math.round(height * 0.42),
          right: 0,
          width: safe.rightActionPx,
          height: safe.bottomLimitPx - Math.round(height * 0.42),
          background: 'rgba(234, 88, 12, 0.25)',
          borderLeft: '2px dashed #f97316',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
          padding: 8,
        }}
      >
        <span style={{...labelStyle, fontSize: 16}}>TOMBOL AKSI FB</span>
      </div>

      {/* 35% Bawah: Nama Halaman, Deskripsi, Audio, Navigasi */}
      <div
        style={{
          position: 'absolute',
          top: safe.bottomLimitPx,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(220, 38, 38, 0.36)',
          borderTop: '4px dashed #ef4444',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 12,
          padding: 32,
          textAlign: 'center',
        }}
      >
        <span style={{...labelStyle, fontSize: 26}}>ZONA TERLARANG UI FACEBOOK (35% BAWAH)</span>
        <span style={{...labelStyle, fontSize: 20, opacity: 0.92}}>
          Tertutup nama halaman, tombol Ikuti, caption 2–3 baris, audio &amp; navigasi
        </span>
        <span style={{...labelStyle, fontSize: 18, color: '#fecaca'}}>
          Garis batas aman: y = {safe.bottomLimitPx}px dari {height}px ({width}×{height})
        </span>
      </div>
    </AbsoluteFill>
  );
}

function CreditScreen({episode, brand, theme, safe, s}) {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, 15], [0, 1], {extrapolateRight: 'clamp'});
  const {colors: c} = theme;
  const credits = episode.credits || [];
  const sources = episode.sources || [];

  return (
    <AbsoluteFill style={{background: c.background, opacity}}>
      {theme.template !== 'editorial' && <FilmGrain />}
      <div
        style={{
          position: 'absolute',
          top: safe.topPx + 12 * s,
          left: safe.sidePx,
          right: safe.sidePx,
          bottom: theme.height - safe.bottomLimitPx + 12 * s,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          background: rgba(c.panel, 0.92),
          border: `1px solid ${c.line}`,
          borderRadius: 16 * s,
          padding: `${34 * s}px ${32 * s}px`,
        }}
      >
        <div>
          <BrandHeader brand={brand} theme={theme} s={s} />
          <div
            style={{
              marginTop: 28 * s,
              fontFamily: fontFamily(theme.fonts.body),
              fontSize: 20 * s,
              fontWeight: 800,
              letterSpacing: 1.6,
              color: c.accent,
              textTransform: 'uppercase',
            }}
          >
            KREDIT &amp; SUMBER DOKUMENTER
          </div>
          <div
            style={{
              marginTop: 12 * s,
              fontFamily: fontFamily(theme.fonts.heading),
              fontSize: 42 * s,
              fontWeight: 700,
              lineHeight: 1.15,
              color: c.text,
            }}
          >
            {episode.title}
          </div>
          <div style={{width: 96 * s, height: 5 * s, background: c.accent, margin: `${22 * s}px 0`}} />

          {credits.length > 0 && (
            <div style={{marginBottom: 18 * s}}>
              <div style={{fontFamily: fontFamily(theme.fonts.body), fontSize: 19 * s, fontWeight: 800, color: c.muted}}>
                Visual &amp; Arsip:
              </div>
              <div style={{fontFamily: fontFamily(theme.fonts.body), fontSize: 23 * s, lineHeight: 1.45, color: c.text, marginTop: 6 * s}}>
                {credits.slice(0, 5).join(' · ')}
              </div>
            </div>
          )}

          {sources.length > 0 && (
            <div>
              <div style={{fontFamily: fontFamily(theme.fonts.body), fontSize: 19 * s, fontWeight: 800, color: c.muted}}>
                Rujukan Fakta:
              </div>
              <div style={{fontFamily: fontFamily(theme.fonts.body), fontSize: 22 * s, lineHeight: 1.45, color: c.text, marginTop: 6 * s}}>
                {sources.slice(0, 5).join(' · ')}
              </div>
            </div>
          )}
        </div>

        <div
          style={{
            borderTop: `1px solid ${c.line}`,
            paddingTop: 16 * s,
            fontFamily: fontFamily(theme.fonts.body),
            fontSize: 20 * s,
            color: c.muted,
          }}
        >
          Tautan lengkap sumber &amp; lisensi tersedia di deskripsi Facebook.
        </div>
      </div>
    </AbsoluteFill>
  );
}

function SceneView({scene, sceneIndex, totalScenes, brand, theme, safe, s, subtitleSize}) {
  const frame = useCurrentFrame();
  const titleOpacity = interpolate(frame, [0, 12], [0, 1], {extrapolateRight: 'clamp'});
  const {colors: c, template} = theme;
  const progressPct = ((sceneIndex + 1) / Math.max(1, totalScenes)) * 100;

  // Template SINEMA: visual full-bleed di seluruh layar, seluruh teks tetap aman di 10%–65%
  if (template === 'sinema') {
    return (
      <AbsoluteFill style={{background: c.background}}>
        <MediaLayer scene={scene} theme={theme} />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: `linear-gradient(180deg, ${rgba('#000000', 0.72)} 0%, ${rgba('#000000', 0.12)} 28%, ${rgba('#000000', 0.25)} 48%, ${rgba('#000000', 0.85)} 68%, ${rgba('#000000', 0.92)} 100%)`,
          }}
        />
        <div
          style={{
            position: 'absolute',
            top: safe.topPx + 8 * s,
            left: safe.sidePx,
            right: safe.sidePx,
            bottom: theme.height - safe.bottomLimitPx + 8 * s,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          <div>
            <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 * s}}>
              {theme.watermark !== 'tidak' && <BrandHeader brand={brand} theme={theme} s={s} compact />}
              {scene.badge && (
                <div
                  style={{
                    padding: `${7 * s}px ${13 * s}px`,
                    borderRadius: 6 * s,
                    background: rgba('#000000', 0.7),
                    border: `1px solid ${c.accent}`,
                    color: c.text,
                    fontFamily: fontFamily(theme.fonts.body),
                    fontSize: 17 * s,
                    fontWeight: 800,
                  }}
                >
                  {scene.badge}
                </div>
              )}
            </div>
            <div style={{marginTop: 18 * s, opacity: titleOpacity}}>
              {scene.tag && (
                <div style={{fontFamily: fontFamily(theme.fonts.body), fontSize: 19 * s, fontWeight: 800, letterSpacing: 1.5, color: c.accent}}>
                  {scene.tag}
                </div>
              )}
              <div style={{fontFamily: fontFamily(theme.fonts.heading), fontSize: 40 * s, fontWeight: 800, color: c.text, lineHeight: 1.12, marginTop: 6 * s, textShadow: '0 3px 14px rgba(0,0,0,0.85)'}}>
                {scene.title}
              </div>
            </div>
          </div>

          <div style={{position: 'relative', display: 'flex', flexDirection: 'column', gap: 14 * s, paddingRight: safe.active ? safe.rightActionPx - safe.sidePx + 12 * s : 0}}>
            {scene.speaker?.name && <LowerThird speaker={scene.speaker} theme={theme} s={s} style={{position: 'relative', left: 0}} />}
            <SubtitleBox captions={scene.captions} fallbackText={scene.narration} theme={theme} subtitleSize={subtitleSize} s={s} boxed />
            {(scene.visualNote || scene.credit) && (
              <div style={{fontFamily: fontFamily(theme.fonts.body), fontSize: 18 * s, color: c.muted, textAlign: 'center'}}>
                {[scene.visualNote, scene.credit].filter(Boolean).join(' · ')}
              </div>
            )}
          </div>
        </div>
      </AbsoluteFill>
    );
  }

  // Template ARSIP, BABAK, EDITORIAL: seluruh stack editorial + visual stage + subtitle berada di dalam zona aman 10%–65%
  const isLight = template === 'editorial';
  const stageRadius = template === 'editorial' ? 22 * s : 12 * s;
  const headerReverse = theme.watermark === 'kanan-atas';

  return (
    <AbsoluteFill style={{background: c.background}}>
      {!isLight && <FilmGrain opacity={template === 'arsip' ? 0.11 : 0.06} />}
      <div
        style={{
          position: 'absolute',
          top: safe.topPx + 6 * s,
          left: safe.sidePx,
          right: safe.sidePx,
          bottom: theme.height - safe.bottomLimitPx + 6 * s,
          display: 'flex',
          flexDirection: 'column',
          gap: 14 * s,
        }}
      >
        {/* Baris 1: Watermark & Kategori/Babak */}
        <div
          style={{
            display: 'flex',
            flexDirection: headerReverse ? 'row-reverse' : 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12 * s,
          }}
        >
          {theme.watermark !== 'tidak' ? <BrandHeader brand={brand} theme={theme} s={s} compact /> : <div />}
          <div
            style={{
              padding: `${7 * s}px ${14 * s}px`,
              borderRadius: 6 * s,
              border: `1px solid ${rgba(c.accent, 0.7)}`,
              background: isLight ? rgba(c.accent, 0.08) : rgba(c.panel, 0.85),
              color: c.accent,
              fontFamily: fontFamily(theme.fonts.body),
              fontSize: 17 * s,
              fontWeight: 800,
              letterSpacing: 1,
            }}
          >
            {template === 'babak' ? `BABAK ${sceneIndex + 1}/${totalScenes}` : brand?.label || 'DOKUMENTER'}
          </div>
        </div>

        {/* Baris 2: Tag lokasi/tahun & Judul Babak */}
        <div style={{opacity: titleOpacity}}>
          {scene.tag && (
            <div
              style={{
                fontFamily: fontFamily(theme.fonts.body),
                fontSize: 19 * s,
                fontWeight: 800,
                letterSpacing: 1.5,
                color: c.accent,
                textTransform: 'uppercase',
              }}
            >
              {scene.tag}
            </div>
          )}
          <div
            style={{
              fontFamily: fontFamily(theme.fonts.heading),
              fontSize: 40 * s,
              fontWeight: 700,
              lineHeight: 1.12,
              color: c.text,
              marginTop: 5 * s,
            }}
          >
            {scene.title}
          </div>
        </div>

        {/* Baris 3: Stage Visual Utama */}
        <div
          style={{
            position: 'relative',
            flex: 1,
            minHeight: 0,
            borderRadius: stageRadius,
            overflow: 'hidden',
            background: c.panel,
            border: `2px solid ${c.line}`,
            boxShadow: isLight ? '0 10px 28px rgba(0,0,0,0.09)' : '0 12px 32px rgba(0,0,0,0.4)',
          }}
        >
          <MediaLayer scene={scene} theme={theme} radius={stageRadius} />
          <VisualBadge text={scene.badge} theme={theme} s={s} />
          <LowerThird speaker={scene.speaker} theme={theme} s={s} style={{bottom: 18 * s}} />
        </div>

        {/* Baris 4 & 5: Progres, Catatan Visual & Subtitle (terkunci di atas 65% dan bebas tombol kanan FB) */}
        <div style={{display: 'flex', flexDirection: 'column', gap: 10 * s, paddingRight: safe.active ? safe.rightActionPx - safe.sidePx + 12 * s : 0}}>
          <div style={{display: 'flex', flexDirection: 'column', gap: 6 * s}}>
            <div style={{height: 5 * s, width: '100%', background: rgba(c.line, 0.55), borderRadius: 4 * s, overflow: 'hidden'}}>
              <div style={{height: '100%', width: `${progressPct}%`, background: c.accent}} />
            </div>
            {(scene.visualNote || scene.credit) && (
              <div
                style={{
                  fontFamily: fontFamily(theme.fonts.body),
                  fontSize: 18 * s,
                  color: c.muted,
                  display: 'flex',
                  justifyContent: 'space-between',
                  gap: 10 * s,
                }}
              >
                <span style={{overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap'}}>{scene.visualNote || ''}</span>
                <span style={{flexShrink: 0, fontWeight: 700}}>{scene.credit || ''}</span>
              </div>
            )}
          </div>

          <SubtitleBox captions={scene.captions} fallbackText={scene.narration} theme={theme} subtitleSize={subtitleSize} s={s} boxed />
        </div>
      </div>
    </AbsoluteFill>
  );
}

export function DocumentaryVideo({episode, brand, theme: rawTheme, subtitleSize = 'normal', showSafeZoneGuide = false}) {
  const theme = resolveTheme(rawTheme);
  const {width, height} = useVideoConfig();
  const resolvedTheme = {...theme, width, height};
  const safe = getSafeZone(resolvedTheme);
  const s = Math.min(width, height) / 1080;

  const scenes = episode?.scenes?.length
    ? episode.scenes
    : [
        {
          title: 'Contoh Babak Pembuka',
          tag: 'LOKASI · TAHUN',
          narration: 'Ini adalah contoh posisi subtitle yang aman dan tidak tertutupi info Facebook.',
          badge: 'ARSIP · CONTOH',
          visualNote: 'Seluruh teks penting berada di atas garis 65% layar.',
          credit: 'Kredit Sumber',
          frames: 150,
        },
      ];

  let cursor = 0;
  const timedScenes = scenes.map((sc) => {
    const frames = Math.max(30, Math.round(sc.frames || (sc.durationSeconds || 5) * FPS));
    const entry = {...sc, from: cursor, frames};
    cursor += frames;
    return entry;
  });
  const creditFrames = Math.round((episode?.creditSeconds ?? 4) * FPS);

  return (
    <AbsoluteFill style={{background: resolvedTheme.colors.background}}>
      {episode?.audioMix && <Audio src={staticFile(episode.audioMix)} />}

      {timedScenes.map((scene, index) => (
        <Sequence key={index} from={scene.from} durationInFrames={scene.frames}>
          {scene.audio && <Audio src={staticFile(scene.audio)} />}
          <SceneView
            scene={scene}
            sceneIndex={index}
            totalScenes={timedScenes.length}
            brand={brand}
            theme={resolvedTheme}
            safe={safe}
            s={s}
            subtitleSize={subtitleSize}
          />
        </Sequence>
      ))}

      {creditFrames > 0 && (
        <Sequence from={cursor} durationInFrames={creditFrames}>
          <CreditScreen episode={episode} brand={brand} theme={resolvedTheme} safe={safe} s={s} />
        </Sequence>
      )}

      {showSafeZoneGuide && <SafeZoneGuide theme={resolvedTheme} safe={safe} />}
    </AbsoluteFill>
  );
}

const defaultProps = {
  brand: {name: 'Documenter Channel', label: 'DOKUMENTER'},
  theme: {template: 'arsip', format: '9:16', safezone: 'facebook'},
  subtitleSize: 'normal',
  showSafeZoneGuide: false,
  episode: {
    title: 'Dari Pangkalan Kecil ke Cerita Besar',
    credits: ['Arsip Dokumentasi Publik', 'Ilustrasi Gerak'],
    sources: ['Liputan Arsip 2019', 'Wawancara Narasumber'],
    creditSeconds: 4,
    scenes: [
      {
        title: 'Awal Mula Sebuah Kisah',
        tag: 'JAKARTA · SEKITAR 2010',
        narration: 'Semua teks judul dan subtitle terkunci di atas 65% layar agar bebas dari UI Facebook.',
        badge: 'ARSIP · 2010',
        visualNote: 'Contoh tampilan layout dengan Facebook Safe Zone aktif',
        credit: 'Sumber Arsip',
        speaker: {name: 'Narasumber Utama', role: 'Saksi Sejarah', start: 0.2, seconds: 4},
        frames: 150,
      },
    ],
  },
};

function calcDuration(props) {
  const scenes = props?.episode?.scenes?.length ? props.episode.scenes : defaultProps.episode.scenes;
  const totalScenes = scenes.reduce((sum, sc) => sum + Math.max(30, Math.round(sc.frames || (sc.durationSeconds || 5) * FPS)), 0);
  const credit = Math.round((props?.episode?.creditSeconds ?? 4) * FPS);
  return Math.max(30, totalScenes + credit);
}

registerRoot(() => (
  <Composition
    id="Documentary"
    component={DocumentaryVideo}
    durationInFrames={270}
    fps={FPS}
    width={1080}
    height={1920}
    defaultProps={defaultProps}
    calculateMetadata={({props}) => {
      const resolved = resolveTheme(props?.theme);
      return {
        width: resolved.width,
        height: resolved.height,
        durationInFrames: calcDuration(props),
      };
    }}
  />
));
