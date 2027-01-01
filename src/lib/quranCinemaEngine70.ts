// Quran Studio 7.0 CINEMA — Viral Reels Rendering Engine
// 6 Living Animated Backdrops • 4 Luxury Islamic Frames • 3 Text Animations (including Word-by-Word Glow)
// 3 Aspect Ratios (9:16, 1:1, 16:9) • 2 Real Audio-Reactive Waveforms • 16 Viral Mood Presets
// ZERO background music — Pure Verified Qari Recitation ONLY.

import { toArabicIndicDigitsV76 } from "./quranCatalogV76";

export interface QuranVerse70 {
  numberInSurah: number;
  globalNumber: number;
  textUthmani: string;
  audioUrl: string;
  tafsirMuyassar: string;
  translationEn: string;
  isBasmalah?: boolean;
}

export type QuranAspect70 = "9:16" | "1:1" | "16:9";
export type QuranFrameStyle70 = "mushaf_gold" | "cinematic_clean" | "glass_card" | "mihrab_arch";
export type QuranTextAnim70 = "word_glow" | "cinematic_rise" | "sacred_fade";
export type QuranFontStyle70 = "amiri" | "naskh" | "cairo" | "modern";
export type QuranWaveStyle70 = "bars" | "silk" | "halo" | "none";

export interface QuranBackdrop70 {
  id: "makkah" | "madinah" | "night" | "fajr" | "mushaf" | "kaaba" | "rain_night" | "aqsa_gold" | "jannah_emerald" | "ramadan_lantern";
  ar: string;
  en: string;
  c1: string;
  c2: string;
  c3: string;
  accent: string;
  text: string;
  isLight: boolean;
}

export const QURAN_BACKDROPS_70: QuranBackdrop70[] = [
  { id: "makkah", ar: "✨ نور مكة", en: "✨ Makkah Rays", c1: "#070912", c2: "#171429", c3: "#2a1f14", accent: "#f5c542", text: "#ffffff", isLight: false },
  { id: "madinah", ar: "🌿 روضة المدينة", en: "🌿 Madinah Aura", c1: "#021510", c2: "#082d23", c3: "#0f4232", accent: "#34d399", text: "#f8fafc", isLight: false },
  { id: "night", ar: "🌌 ليل وهلال", en: "🌌 Starry Crescent", c1: "#030612", c2: "#0c1630", c3: "#162447", accent: "#93c5fd", text: "#ffffff", isLight: false },
  { id: "fajr", ar: "🌅 سكينة الفجر", en: "🌅 Fajr Mist", c1: "#110d24", c2: "#2e1a3a", c3: "#5c2d40", accent: "#fbbf24", text: "#fffbeb", isLight: false },
  { id: "mushaf", ar: "📜 مصحف فاخر", en: "📜 Royal Mushaf", c1: "#f8f2e4", c2: "#efe4cc", c3: "#e3d3b1", accent: "#92400e", text: "#1c1917", isLight: true },
  { id: "kaaba", ar: "🕋 أسود ملكي", en: "🕋 Kaaba Luxury", c1: "#040406", c2: "#111115", c3: "#1d1912", accent: "#eab308", text: "#ffffff", isLight: false },
  { id: "rain_night", ar: "🌧️ مطر السكينة", en: "🌧️ Serene Rain", c1: "#030a14", c2: "#081c2e", c3: "#0c2b3d", accent: "#7dd3fc", text: "#f8fafc", isLight: false },
  { id: "aqsa_gold", ar: "🕌 قبة الصخرة", en: "🕌 Golden Dome", c1: "#120c05", c2: "#261a0b", c3: "#3d280f", accent: "#fbbf24", text: "#fffbeb", isLight: false },
  { id: "jannah_emerald", ar: "🌺 جنات عدن", en: "🌺 Jannah Emerald", c1: "#021417", c2: "#062c2b", c3: "#0b463c", accent: "#6ee7b7", text: "#f0fdfa", isLight: false },
  { id: "ramadan_lantern", ar: "🏮 ليالي رمضان", en: "🏮 Ramadan Night", c1: "#09071c", c2: "#1a133d", c3: "#2b1c4f", accent: "#f5c542", text: "#fffbeb", isLight: false },
];

export const QURAN_VIRAL_PRESETS_70: Array<{
  labelAr: string;
  mood: string;
  surah: number;
  from: number;
  to: number;
}> = [
  { labelAr: "✨ الشرح (طمأنينة)", mood: "طمأنينة", surah: 94, from: 1, to: 8 },
  { labelAr: "🌅 الضحى (أمل)", mood: "أمل", surah: 93, from: 1, to: 11 },
  { labelAr: "🛡️ آية الكرسي", mood: "تحصين", surah: 2, from: 255, to: 255 },
  { labelAr: "🌙 أواخر البقرة", mood: "سكينة", surah: 2, from: 285, to: 286 },
  { labelAr: "💛 الصبر والبشارة", mood: "صبر", surah: 2, from: 153, to: 157 },
  { labelAr: "🤲 وإذا سألك عبادي", mood: "دعاء", surah: 2, from: 186, to: 186 },
  { labelAr: "🌿 الرزق والتقوى", mood: "رزق", surah: 65, from: 2, to: 3 },
  { labelAr: "✨ فاذكروني أذكركم", mood: "ذكر", surah: 2, from: 152, to: 153 },
  { labelAr: "🌌 الملك (1–5)", mood: "تدبر", surah: 67, from: 1, to: 5 },
  { labelAr: "🌸 الرحمن (1–13)", mood: "نعمة", surah: 55, from: 1, to: 13 },
  { labelAr: "🕋 الفاتحة", mood: "شفاء", surah: 1, from: 1, to: 7 },
  { labelAr: "💎 الإخلاص", mood: "توحيد", surah: 112, from: 1, to: 4 },
  { labelAr: "⏳ العصر", mood: "تذكرة", surah: 103, from: 1, to: 3 },
  { labelAr: "🌊 يوسف (لا تيأسوا)", mood: "أمل", surah: 12, from: 86, to: 87 },
  { labelAr: "🤍 الزمر (الرحمة)", mood: "توبة", surah: 39, from: 53, to: 55 },
  { labelAr: "🕊️ قريش", mood: "امتنان", surah: 106, from: 1, to: 4 },
  { labelAr: "🌧️ بر الوالدين (الإسراء)", mood: "بر", surah: 17, from: 23, to: 24 },
  { labelAr: "✨ ليلة الجمعة (الكهف 1–10)", mood: "نور", surah: 18, from: 1, to: 10 },
  { labelAr: "💚 لا تحزن إن الله معنا", mood: "يقين", surah: 9, from: 40, to: 40 },
  { labelAr: "🌌 نور السماوات والأرض", mood: "نور", surah: 24, from: 35, to: 35 },
  { labelAr: "🤲 دعاء الكرب (يونس)", mood: "فرج", surah: 21, from: 87, to: 88 },
  { labelAr: "🌿 إن مع العسر يسرا", mood: "أمل", surah: 94, from: 5, to: 8 },
  { labelAr: "💎 آية السكينة (الفتح)", mood: "سكينة", surah: 48, from: 4, to: 4 },
  { labelAr: "🕋 ختام آل عمران", mood: "تفكر", surah: 3, from: 190, to: 194 },
];

export function getQuranCanvasDims70(
  aspect: QuranAspect70,
  mode: "preview" | "720p" | "1080p"
): { w: number; h: number } {
  if (aspect === "1:1") {
    if (mode === "preview") return { w: 600, h: 600 };
    return mode === "1080p" ? { w: 1080, h: 1080 } : { w: 720, h: 720 };
  }
  if (aspect === "16:9") {
    if (mode === "preview") return { w: 640, h: 360 };
    return mode === "1080p" ? { w: 1920, h: 1080 } : { w: 1280, h: 720 };
  }
  // 9:16 Vertical Reels / Shorts / TikTok
  if (mode === "preview") return { w: 540, h: 960 };
  return mode === "1080p" ? { w: 1080, h: 1920 } : { w: 720, h: 1280 };
}

function getArabicFontFamily70(fontStyle: QuranFontStyle70): string {
  if (fontStyle === "cairo") return "Cairo, sans-serif";
  if (fontStyle === "naskh") return '"Noto Naskh Arabic", Amiri, serif';
  if (fontStyle === "modern") return 'Tajawal, Cairo, sans-serif';
  return "Amiri, serif";
}

function wrapLines70(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const lines: string[] = [];
  let current = words[0];
  for (let i = 1; i < words.length; i++) {
    const test = `${current} ${words[i]}`;
    if (ctx.measureText(test).width <= maxWidth) {
      current = test;
    } else {
      lines.push(current);
      current = words[i];
    }
  }
  lines.push(current);
  return lines;
}

function drawRoundedRect70(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.lineTo(x + w - rr, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
  ctx.lineTo(x + w, y + h - rr);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
  ctx.lineTo(x + rr, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
  ctx.lineTo(x, y + rr);
  ctx.quadraticCurveTo(x, y, x + rr, y);
  ctx.closePath();
}

function drawIslamicCornerOrnament70(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  flipX: number,
  flipY: number,
  color: string
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flipX, flipY);
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(1.5, size * 0.06);
  ctx.beginPath();
  ctx.moveTo(0, size);
  ctx.lineTo(0, 0);
  ctx.lineTo(size, 0);
  ctx.moveTo(size * 0.25, size * 0.62);
  ctx.quadraticCurveTo(size * 0.25, size * 0.25, size * 0.62, size * 0.25);
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(size * 0.22, size * 0.22, Math.max(2, size * 0.08), 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawRotatingIslamicMandala70(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  timeSec: number,
  color: string,
  alpha: number
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(timeSec * 0.04);
  ctx.strokeStyle = color;
  ctx.globalAlpha = alpha;
  ctx.lineWidth = Math.max(1, r * 0.008);
  // 8-pointed Rub el Hizb star (2 overlapping squares)
  for (let k = 0; k < 2; k++) {
    ctx.save();
    ctx.rotate((k * Math.PI) / 4);
    ctx.strokeRect(-r * 0.7, -r * 0.7, r * 1.4, r * 1.4);
    ctx.restore();
  }
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.98, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.56, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

export interface RenderQuranCinemaOpts70 {
  ctx: CanvasRenderingContext2D;
  w: number;
  h: number;
  verse: QuranVerse70 | undefined;
  surahNameAr: string;
  qariLabel: string;
  isEn: boolean;
  isTransRtl: boolean;
  backdrop: QuranBackdrop70;
  frameStyle: QuranFrameStyle70;
  textAnim: QuranTextAnim70;
  fontStyle: QuranFontStyle70;
  waveStyle: QuranWaveStyle70;
  fontSizeScale: number;
  bgDim: number;
  showTranslation: boolean;
  showTafsir: boolean;
  channelName: string;
  customImage: HTMLImageElement | null;
  customVideo: HTMLVideoElement | null;
  timeSec: number;
  ayahProgress: number; // 0..1 across current ayah
  pulse: number; // 0..1.2 live audio amplitude
}

export function renderQuranCinemaFrame70(opts: RenderQuranCinemaOpts70): void {
  const {
    ctx,
    w,
    h,
    verse,
    surahNameAr,
    qariLabel,
    isEn,
    isTransRtl,
    backdrop,
    frameStyle,
    textAnim,
    fontStyle,
    waveStyle,
    fontSizeScale,
    bgDim,
    showTranslation,
    showTafsir,
    channelName,
    customImage,
    customVideo,
    timeSec,
    ayahProgress,
    pulse,
  } = opts;

  const minDim = Math.min(w, h);
  const scaleK = minDim / 540;
  const hasCustomVideo = Boolean(customVideo && customVideo.readyState >= 2 && customVideo.videoWidth > 0);
  const hasCustomImage = Boolean(!hasCustomVideo && customImage && customImage.complete && customImage.naturalWidth > 0);
  const hasCustomMedia = hasCustomVideo || hasCustomImage;

  const isLight = !hasCustomMedia && backdrop.isLight;
  const textCol = hasCustomMedia ? "#ffffff" : backdrop.text;
  const accentCol = hasCustomMedia ? "#f5c542" : backdrop.accent;
  const arFontFamily = getArabicFontFamily70(fontStyle);

  // 1. LIVING CINEMATIC BACKGROUND (Custom Video > Custom Photo w/ Ken Burns > Animated Procedural Scene)
  if (hasCustomVideo && customVideo) {
    const scale = Math.max(w / customVideo.videoWidth, h / customVideo.videoHeight);
    const dw = customVideo.videoWidth * scale;
    const dh = customVideo.videoHeight * scale;
    ctx.drawImage(customVideo, (w - dw) / 2, (h - dh) / 2, dw, dh);
    ctx.fillStyle = `rgba(4, 6, 14, ${bgDim})`;
    ctx.fillRect(0, 0, w, h);
  } else if (hasCustomImage && customImage) {
    const kenBurns = 1.03 + 0.045 * Math.sin(timeSec * 0.28);
    const panX = Math.sin(timeSec * 0.16) * w * 0.015;
    const scale = Math.max(w / customImage.naturalWidth, h / customImage.naturalHeight) * kenBurns;
    const dw = customImage.naturalWidth * scale;
    const dh = customImage.naturalHeight * scale;
    ctx.drawImage(customImage, (w - dw) / 2 + panX, (h - dh) / 2, dw, dh);
    ctx.fillStyle = `rgba(4, 6, 14, ${bgDim})`;
    ctx.fillRect(0, 0, w, h);
  } else {
    // Rich 3-stop gradient
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, backdrop.c1);
    grad.addColorStop(0.55, backdrop.c2);
    grad.addColorStop(1, backdrop.c3);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Living scene accents per theme
    if (backdrop.id === "makkah" || backdrop.id === "kaaba") {
      // Volumetric golden light rays from top center
      ctx.save();
      for (let r = 0; r < 5; r++) {
        const angle = -0.45 + r * 0.22 + Math.sin(timeSec * 0.35 + r) * 0.05;
        ctx.save();
        ctx.translate(w / 2, -h * 0.08);
        ctx.rotate(angle);
        const rayGrad = ctx.createLinearGradient(0, 0, 0, h * 0.9);
        rayGrad.addColorStop(0, "rgba(245, 197, 66, 0.14)");
        rayGrad.addColorStop(1, "rgba(245, 197, 66, 0)");
        ctx.fillStyle = rayGrad;
        ctx.beginPath();
        ctx.moveTo(-w * 0.05, 0);
        ctx.lineTo(w * 0.05, 0);
        ctx.lineTo(w * 0.18, h * 0.9);
        ctx.lineTo(-w * 0.18, h * 0.9);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    } else if (backdrop.id === "night") {
      // Subtle glowing crescent moon in top corner
      ctx.save();
      const mx = w * 0.82;
      const my = h * 0.12;
      const mr = minDim * 0.052;
      ctx.fillStyle = "rgba(226, 232, 240, 0.25)";
      ctx.beginPath();
      ctx.arc(mx, my, mr, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = backdrop.c1;
      ctx.beginPath();
      ctx.arc(mx - mr * 0.36, my - mr * 0.14, mr * 0.88, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (backdrop.id === "fajr") {
      // Soft glowing horizon aura at bottom
      const aura = ctx.createRadialGradient(w / 2, h * 0.82, minDim * 0.05, w / 2, h * 0.82, minDim * 0.7);
      aura.addColorStop(0, "rgba(251, 191, 36, 0.22)");
      aura.addColorStop(1, "rgba(251, 191, 36, 0)");
      ctx.fillStyle = aura;
      ctx.fillRect(0, 0, w, h);
    } else if (backdrop.id === "madinah" || backdrop.id === "jannah_emerald") {
      const aura = ctx.createRadialGradient(w / 2, h * 0.48, minDim * 0.04, w / 2, h * 0.48, minDim * 0.66);
      aura.addColorStop(0, backdrop.id === "jannah_emerald" ? "rgba(110, 231, 183, 0.22)" : "rgba(52, 211, 153, 0.16)");
      aura.addColorStop(1, "rgba(52, 211, 153, 0)");
      ctx.fillStyle = aura;
      ctx.fillRect(0, 0, w, h);
    } else if (backdrop.id === "rain_night") {
      // Living cinematic diagonal raindrops + misty glow
      ctx.save();
      const mist = ctx.createRadialGradient(w / 2, h * 0.25, minDim * 0.05, w / 2, h * 0.25, minDim * 0.75);
      mist.addColorStop(0, "rgba(125, 211, 252, 0.14)");
      mist.addColorStop(1, "rgba(125, 211, 252, 0)");
      ctx.fillStyle = mist;
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "rgba(186, 230, 253, 0.28)";
      ctx.lineWidth = Math.max(1.2, 1.6 * scaleK);
      for (let d = 0; d < 46; d++) {
        const seedX = ((d * 97.3) % 100) / 100;
        const speed = 0.55 + (d % 5) * 0.14;
        const prog = (timeSec * speed + (d * 0.17)) % 1.25;
        const rx = seedX * w - prog * w * 0.16 + w * 0.08;
        const ry = prog * h - h * 0.1;
        const len = (18 + (d % 4) * 9) * scaleK;
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx - len * 0.18, ry + len);
        ctx.stroke();
      }
      ctx.restore();
    } else if (backdrop.id === "aqsa_gold") {
      // Celestial golden dome sunrise halo
      const sun = ctx.createRadialGradient(w / 2, h * 0.22, minDim * 0.03, w / 2, h * 0.22, minDim * 0.72);
      sun.addColorStop(0, "rgba(251, 191, 36, 0.26)");
      sun.addColorStop(0.5, "rgba(217, 119, 6, 0.10)");
      sun.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = sun;
      ctx.fillRect(0, 0, w, h);
    } else if (backdrop.id === "ramadan_lantern") {
      // Glowing crescent + warm lantern aura
      ctx.save();
      const sway = Math.sin(timeSec * 1.1) * minDim * 0.015;
      const lx = w * 0.5 + sway;
      const ly = h * 0.14;
      const lanternAura = ctx.createRadialGradient(lx, ly, minDim * 0.02, lx, ly, minDim * 0.45);
      lanternAura.addColorStop(0, "rgba(245, 197, 66, 0.30)");
      lanternAura.addColorStop(1, "rgba(245, 197, 66, 0)");
      ctx.fillStyle = lanternAura;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }

    // Floating sacred golden light dust motes across all dark scenes
    if (!backdrop.isLight) {
      ctx.save();
      for (let p = 0; p < 22; p++) {
        const px = (((p * 61.7 + Math.sin(timeSec * 0.45 + p) * 14) % 100) / 100) * w;
        const py = ((1 - ((timeSec * (0.03 + (p % 4) * 0.012) + p * 0.13) % 1)) * h);
        const pr = (1.3 + (p % 3) * 1.0) * scaleK;
        const alpha = 0.16 + 0.24 * Math.abs(Math.sin(timeSec * 1.6 + p));
        ctx.fillStyle = accentCol;
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.arc(px, py, pr, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Subtle slowly rotating Rub el Hizb sacred geometry behind ayah
    drawRotatingIslamicMandala70(
      ctx,
      w / 2,
      h * 0.48,
      minDim * 0.34,
      timeSec,
      accentCol,
      isLight ? 0.09 : 0.07
    );

    // Floating calm light dust particles
    ctx.fillStyle = accentCol;
    for (let i = 0; i < 24; i++) {
      const speed = 7 + (i % 4) * 3;
      const px = ((i * 89 + timeSec * speed) % (w + 40)) - 20;
      const py = ((i * 137 + Math.sin(timeSec * 0.9 + i) * 22) % (h - 60)) + 30;
      ctx.globalAlpha = (isLight ? 0.07 : 0.14) + 0.1 * Math.sin(timeSec * 1.5 + i);
      ctx.beginPath();
      ctx.arc(px, py, (1.2 + (i % 3) * 0.9) * scaleK, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  // Subtle cinematic edge vignette on dark themes
  if (!isLight) {
    const vig = ctx.createRadialGradient(w / 2, h / 2, minDim * 0.3, w / 2, h / 2, Math.max(w, h) * 0.78);
    vig.addColorStop(0, "rgba(0,0,0,0)");
    vig.addColorStop(1, "rgba(0,0,0,0.42)");
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);
  }

  // 2. LUXURY ISLAMIC FRAME STYLES
  const pad = Math.round(minDim * 0.044);
  if (frameStyle === "mushaf_gold") {
    ctx.strokeStyle = accentCol;
    ctx.globalAlpha = isLight ? 0.55 : 0.42;
    ctx.lineWidth = Math.max(1.8, scaleK * 2.2);
    ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);
    ctx.globalAlpha = isLight ? 0.28 : 0.2;
    ctx.lineWidth = Math.max(1, scaleK * 1.2);
    ctx.strokeRect(pad + 8 * scaleK, pad + 8 * scaleK, w - (pad + 8 * scaleK) * 2, h - (pad + 8 * scaleK) * 2);
    ctx.globalAlpha = isLight ? 0.7 : 0.65;
    const cSz = Math.round(minDim * 0.075);
    drawIslamicCornerOrnament70(ctx, pad, pad, cSz, 1, 1, accentCol);
    drawIslamicCornerOrnament70(ctx, w - pad, pad, cSz, -1, 1, accentCol);
    drawIslamicCornerOrnament70(ctx, pad, h - pad, cSz, 1, -1, accentCol);
    drawIslamicCornerOrnament70(ctx, w - pad, h - pad, cSz, -1, -1, accentCol);
    ctx.globalAlpha = 1;
  } else if (frameStyle === "mihrab_arch") {
    ctx.save();
    ctx.strokeStyle = accentCol;
    ctx.globalAlpha = isLight ? 0.48 : 0.38;
    ctx.lineWidth = Math.max(2, scaleK * 2.5);
    const ax1 = pad * 1.2;
    const ax2 = w - pad * 1.2;
    const topY = pad * 1.1;
    const archShoulderY = h * 0.22;
    const botY = h - pad * 1.2;
    ctx.beginPath();
    ctx.moveTo(ax1, botY);
    ctx.lineTo(ax1, archShoulderY);
    ctx.quadraticCurveTo(ax1, topY + (archShoulderY - topY) * 0.2, w / 2, topY);
    ctx.quadraticCurveTo(ax2, topY + (archShoulderY - topY) * 0.2, ax2, archShoulderY);
    ctx.lineTo(ax2, botY);
    ctx.closePath();
    ctx.stroke();
    ctx.restore();
  } else if (frameStyle === "glass_card") {
    ctx.save();
    const gx = w * 0.065;
    const gy = h * 0.19;
    const gw = w - gx * 2;
    const gh = h * 0.63;
    ctx.fillStyle = isLight ? "rgba(255, 252, 245, 0.72)" : "rgba(8, 12, 24, 0.48)";
    drawRoundedRect70(ctx, gx, gy, gw, gh, 26 * scaleK);
    ctx.fill();
    ctx.strokeStyle = accentCol;
    ctx.globalAlpha = 0.35;
    ctx.lineWidth = Math.max(1.5, scaleK * 1.8);
    ctx.stroke();
    ctx.restore();
  }
  // ("cinematic_clean" intentionally leaves full-bleed viral TikTok look!)

  // 3. TOP HEADER: SURAH PILL + QARI NAME
  ctx.save();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const headerY = h * (h > w ? 0.1 : 0.11);
  ctx.direction = "rtl";
  ctx.fillStyle = accentCol;
  ctx.font = `700 ${Math.round(minDim * 0.048)}px ${arFontFamily}`;
  ctx.fillText(surahNameAr, w / 2, headerY);

  // Thin ornamental divider line under Surah title
  ctx.strokeStyle = accentCol;
  ctx.globalAlpha = 0.4;
  ctx.lineWidth = Math.max(1, scaleK * 1.4);
  ctx.beginPath();
  ctx.moveTo(w / 2 - minDim * 0.14, headerY + minDim * 0.036);
  ctx.lineTo(w / 2 + minDim * 0.14, headerY + minDim * 0.036);
  ctx.stroke();

  ctx.fillStyle = textCol;
  ctx.globalAlpha = 0.8;
  ctx.font = `600 ${Math.round(minDim * 0.028)}px Cairo, sans-serif`;
  ctx.direction = isEn ? "ltr" : "rtl";
  ctx.fillText(qariLabel, w / 2, headerY + minDim * 0.066);
  ctx.restore();

  if (!verse) return;

  // 4. AUTO-FIT AYAH, TRANSLATION & TAFSIR
  const ayahDisplay = verse.isBasmalah
    ? verse.textUthmani
    : `${verse.textUthmani} ﴿${toArabicIndicDigitsV76(verse.numberInSurah)}﴾`;

  const maxTextW = w * (frameStyle === "glass_card" ? 0.78 : 0.83);
  const maxArH = h * (h > w ? 0.42 : 0.44);
  let arFont = Math.round(minDim * 0.068 * fontSizeScale);
  let arLines: string[] = [];
  ctx.save();
  ctx.direction = "rtl";
  while (arFont >= Math.round(minDim * 0.03)) {
    ctx.font = `700 ${arFont}px ${arFontFamily}`;
    arLines = wrapLines70(ctx, ayahDisplay, maxTextW);
    if (arLines.length * (arFont * 1.65) <= maxArH) break;
    arFont -= 2;
  }
  ctx.restore();

  let trFont = Math.round(minDim * 0.031);
  let trLines: string[] = [];
  if (showTranslation && verse.translationEn) {
    ctx.save();
    ctx.direction = isTransRtl ? "rtl" : "ltr";
    while (trFont >= Math.round(minDim * 0.02)) {
      ctx.font = `600 ${trFont}px Cairo, sans-serif`;
      trLines = wrapLines70(ctx, verse.translationEn, maxTextW);
      if (trLines.length * (trFont * 1.48) <= h * 0.2) break;
      trFont -= 1;
    }
    ctx.restore();
  }

  let tfFont = Math.round(minDim * 0.027);
  let tfLines: string[] = [];
  if (showTafsir && verse.tafsirMuyassar) {
    ctx.save();
    ctx.direction = "rtl";
    while (tfFont >= Math.round(minDim * 0.019)) {
      ctx.font = `500 ${tfFont}px Cairo, sans-serif`;
      tfLines = wrapLines70(ctx, verse.tafsirMuyassar, maxTextW);
      if (tfLines.length * (tfFont * 1.45) <= h * 0.15) break;
      tfFont -= 1;
    }
    ctx.restore();
  }

  const arBlockH = arLines.length * arFont * 1.65;
  const trBlockH = trLines.length > 0 ? trLines.length * trFont * 1.48 + Math.round(h * 0.022) : 0;
  const tfBlockH = tfLines.length > 0 ? tfLines.length * tfFont * 1.45 + Math.round(h * 0.018) : 0;
  const totalH = arBlockH + trBlockH + tfBlockH;

  // Animation entry easing
  const enterP = Math.max(0, Math.min(1, ayahProgress / 0.16));
  const easeOut = 1 - Math.pow(1 - enterP, 3);
  const riseOffset = textAnim === "cinematic_rise" ? (1 - easeOut) * (24 * scaleK) : 0;
  const entryAlpha = Math.max(0.06, easeOut);

  let y = Math.max(h * 0.21, (h - totalH) / 2) + riseOffset;

  // 5. DRAW ARABIC AYAH (with Word-by-Word Karaoke Glow option!)
  ctx.save();
  ctx.direction = "rtl";
  ctx.textBaseline = "middle";
  ctx.font = `700 ${arFont}px ${arFontFamily}`;

  if (textAnim === "word_glow" && !verse.isBasmalah) {
    // Count total words across all wrapped lines
    const lineWords = arLines.map((ln) => ln.split(/\s+/).filter(Boolean));
    const totalWords = Math.max(1, lineWords.reduce((acc, arr) => acc + arr.length, 0));
    const activeWordPos = Math.min(totalWords, Math.floor(ayahProgress * (totalWords + 0.6)));
    let runningWordIdx = 0;

    for (const words of lineWords) {
      const fullLine = words.join(" ");
      const fullW = ctx.measureText(fullLine).width;
      const spaceW = ctx.measureText(" ").width;
      // Draw RTL from right edge of centered line
      let cursorRightX = w / 2 + fullW / 2;

      for (let wi = 0; wi < words.length; wi++) {
        const word = words[wi];
        const ww = ctx.measureText(word).width;
        const isCurrent = runningWordIdx === activeWordPos;
        const isSpoken = runningWordIdx < activeWordPos;

        ctx.textAlign = "right";
        if (isCurrent) {
          ctx.fillStyle = accentCol;
          ctx.globalAlpha = entryAlpha;
          if (!isLight) {
            ctx.shadowColor = accentCol;
            ctx.shadowBlur = Math.round(16 * scaleK);
          }
        } else if (isSpoken) {
          ctx.fillStyle = textCol;
          ctx.globalAlpha = entryAlpha;
          if (!isLight) {
            ctx.shadowColor = "rgba(0,0,0,0.65)";
            ctx.shadowBlur = Math.round(8 * scaleK);
          }
        } else {
          ctx.fillStyle = textCol;
          ctx.globalAlpha = entryAlpha * (isLight ? 0.42 : 0.48);
          ctx.shadowBlur = 0;
        }
        ctx.fillText(word, cursorRightX, y + arFont * 0.7);
        cursorRightX -= ww + spaceW;
        runningWordIdx++;
      }
      y += arFont * 1.65;
    }
  } else {
    ctx.textAlign = "center";
    ctx.fillStyle = verse.isBasmalah ? accentCol : textCol;
    ctx.globalAlpha = entryAlpha;
    if (!isLight) {
      ctx.shadowColor = textAnim === "sacred_fade" ? accentCol : "rgba(0,0,0,0.68)";
      ctx.shadowBlur = Math.round((textAnim === "sacred_fade" ? 18 : 10) * scaleK);
    }
    for (const line of arLines) {
      ctx.fillText(line, w / 2, y + arFont * 0.7);
      y += arFont * 1.65;
    }
  }
  ctx.restore();

  // 6. FULL TRANSLATION & OPTIONAL TAFSIR
  ctx.save();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  if (trLines.length > 0) {
    y += Math.round(h * 0.018);
    ctx.direction = isTransRtl ? "rtl" : "ltr";
    ctx.fillStyle = accentCol;
    ctx.globalAlpha = entryAlpha * 0.94;
    ctx.font = `600 ${trFont}px Cairo, sans-serif`;
    for (const line of trLines) {
      ctx.fillText(line, w / 2, y + trFont * 0.6);
      y += trFont * 1.48;
    }
  }
  if (tfLines.length > 0) {
    y += Math.round(h * 0.014);
    ctx.direction = "rtl";
    ctx.fillStyle = textCol;
    ctx.globalAlpha = entryAlpha * 0.82;
    ctx.font = `500 ${tfFont}px Cairo, sans-serif`;
    for (const line of tfLines) {
      ctx.fillText(line, w / 2, y + tfFont * 0.6);
      y += tfFont * 1.45;
    }
  }
  ctx.restore();

  // 7. REAL AUDIO-REACTIVE WAVEFORM (Golden Bars / Silk Wave / None)
  const waveY = h * (h > w ? 0.88 : 0.86);
  if (waveStyle === "bars") {
    const bars = 25;
    const barW = Math.max(3, Math.round(4.5 * scaleK));
    const gap = Math.max(3, Math.round(5.5 * scaleK));
    const waveW = bars * (barW + gap);
    const startX = (w - waveW) / 2;
    ctx.fillStyle = accentCol;
    for (let i = 0; i < bars; i++) {
      const dist = Math.abs(i - Math.floor(bars / 2)) / (bars / 2);
      const amp =
        (1 - dist * 0.72) *
        (7 + pulse * 32 * (0.4 + 0.6 * Math.sin(timeSec * 7 + i * 0.72))) *
        scaleK;
      ctx.globalAlpha = 0.82;
      drawRoundedRect70(ctx, startX + i * (barW + gap), waveY - amp / 2, barW, Math.max(4 * scaleK, amp), barW / 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  } else if (waveStyle === "halo") {
    ctx.save();
    const cx = w / 2;
    const cy = h * 0.49;
    const baseR = minDim * (0.31 + pulse * 0.045);
    for (let ring = 0; ring < 3; ring++) {
      ctx.beginPath();
      ctx.arc(cx, cy, baseR + ring * 16 * scaleK, 0, Math.PI * 2);
      ctx.strokeStyle = accentCol;
      ctx.globalAlpha = Math.max(0.05, 0.26 - ring * 0.08 + pulse * 0.1);
      ctx.lineWidth = (2.4 - ring * 0.5) * scaleK;
      ctx.stroke();
    }
    ctx.restore();
  } else if (waveStyle === "silk") {
    ctx.save();
    const spanW = minDim * 0.62;
    const sx = (w - spanW) / 2;
    for (let layer = 0; layer < 2; layer++) {
      ctx.strokeStyle = accentCol;
      ctx.globalAlpha = layer === 0 ? 0.82 : 0.35;
      ctx.lineWidth = Math.max(1.8, (layer === 0 ? 2.6 : 1.6) * scaleK);
      ctx.beginPath();
      for (let step = 0; step <= 48; step++) {
        const u = step / 48;
        const env = Math.sin(u * Math.PI);
        const freq = layer === 0 ? 6.5 : 4.2;
        const dy = Math.sin(u * Math.PI * freq + timeSec * (5 + layer * 2)) * env * (6 + pulse * 24) * scaleK;
        const px = sx + u * spanW;
        const py = waveY + dy;
        if (step === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  // 8. CHANNEL WATERMARK
  if (channelName.trim()) {
    ctx.save();
    ctx.direction = "ltr";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = textCol;
    ctx.globalAlpha = 0.68;
    ctx.font = `700 ${Math.round(minDim * 0.027)}px Cairo, sans-serif`;
    ctx.fillText(channelName.trim(), w / 2, h * 0.94);
    ctx.restore();
  }
}

export function buildViralQuranCaption70(
  surahNameAr: string,
  fromAyah: number,
  toAyah: number,
  qariNameAr: string,
  channelName: string
): string {
  const range = fromAyah === toAyah ? `آية ${fromAyah}` : `الآيات ${fromAyah}–${toAyah}`;
  return `﴿ ${surahNameAr} • ${range} ﴾ 🤍✨\nبصوت القارئ: ${qariNameAr}\n\nاستمع وتدبّر بقلبك.. وشاركها لعلها تكون صدقة جارية لك ولمن تحب 🌿\n${channelName ? `${channelName}\n` : ""}\n#قرآن #قرآن_كريم #تلاوة_خاشعة #راحة_نفسية #ريلز_قرآن #تدبر #اسلاميات`;
}
