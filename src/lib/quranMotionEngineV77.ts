// V77: HOLY QURAN CINEMA MOTION BACKDROPS & DISTINGUISHED CALLIGRAPHY ENGINE
// 8 Living 60fps Animated Nature/Islamic Backdrops + 5 Distinguished Verse-Writing Styles
// 100% Pure Canvas2D • ES5-Safe TypeScript • ZERO MUSIC

import { toArabicIndicDigitsV76 } from "./quranCatalogV76";
import { separateLeadingBasmalahV85 } from "./quranPerfectionV85";
import {
  resolveMontageBackdropV78,
  type QuranAutoMontageModeV78,
  type QuranVisualizerStyleV78,
} from "./quranReelsPresetsV78";
import type { QuranFrameStyleV79, QuranTextPosV79 } from "./quranProToolsV79";
import type { QuranColorGradeV80 } from "./quranSupremeV80";
import type { QuranCameraMotionV83 } from "./quranInfinityV83";
import {
  resolveAccentPaletteV84,
  type QuranOverlayEffectV84,
  type QuranTextTransitionV84,
  type QuranAccentOverrideV84,
} from "./quranCrownV84";

export type QuranBackdropIdV77 =
  | "starry_night"
  | "night_rain"
  | "fajr_clouds"
  | "moonlit_ocean"
  | "makkah_gold"
  | "madinah_arabesque"
  | "kaaba_silk"
  | "mushaf_ivory"
  | "desert_dunes"
  | "aurora_sky"
  | "candle_mihrab"
  | "misty_mountains"
  | "ramadan_lanterns"
  | "emerald_dome"
  | "golden_rain_palace"
  | "crystal_galaxy"
  | "snowy_night"
  | "autumn_forest"
  | "deep_emerald_velvet"
  | "sunset_sea"
  | "aqsa_golden_dome"
  | "waterfall_mist"
  | "midnight_crescent"
  | "royal_marble_gold";

export type QuranTextStyleIdV77 =
  | "golden_silk"
  | "line_illuminated"
  | "word_glow"
  | "mushaf_plaque"
  | "cinema_wave"
  | "calligraphy_gold_ink"
  | "neon_emerald_glow"
  | "royal_diwani_frame"
  | "karaoke_underline"
  | "floating_cinema_blur"
  | "mushaf_two_page"
  | "cinema_spotlight"
  | "golden_3d_emboss"
  | "soft_typewriter_glow";

export interface QuranBackdropMetaV77 {
  id: QuranBackdropIdV77;
  icon: string;
  ar: string;
  en: string;
  accent: string;
  accentSoft: string;
  textPrimary: string;
  textSub: string;
  isLight: boolean;
}

export interface QuranTextStyleMetaV77 {
  id: QuranTextStyleIdV77;
  icon: string;
  ar: string;
  en: string;
}

export const QURAN_BACKDROPS_V77: QuranBackdropMetaV77[] = [
  {
    id: "starry_night",
    icon: "🌌",
    ar: "سماء الليل والنجوم والشهب",
    en: "Starry Night & Meteors",
    accent: "#f5c76b",
    accentSoft: "rgba(245,199,107,0.22)",
    textPrimary: "#ffffff",
    textSub: "#dbeafe",
    isLight: false,
  },
  {
    id: "night_rain",
    icon: "🌧️",
    ar: "مطر الليل الهادئ",
    en: "Serene Night Rain",
    accent: "#7dd3fc",
    accentSoft: "rgba(125,211,252,0.22)",
    textPrimary: "#f8fafc",
    textSub: "#bae6fd",
    isLight: false,
  },
  {
    id: "fajr_clouds",
    icon: "☁️",
    ar: "سحب الفجر والشروق الذهبي",
    en: "Fajr Drifting Clouds",
    accent: "#fbbf24",
    accentSoft: "rgba(251,191,36,0.24)",
    textPrimary: "#ffffff",
    textSub: "#fef3c7",
    isLight: false,
  },
  {
    id: "moonlit_ocean",
    icon: "🌊",
    ar: "أمواج البحر تحت القمر",
    en: "Moonlit Ocean Waves",
    accent: "#5eead4",
    accentSoft: "rgba(94,234,212,0.22)",
    textPrimary: "#ffffff",
    textSub: "#ccfbf1",
    isLight: false,
  },
  {
    id: "makkah_gold",
    icon: "✨",
    ar: "ذرات النور والحرم الملكي",
    en: "Royal Makkah Gold",
    accent: "#e5c158",
    accentSoft: "rgba(229,193,88,0.24)",
    textPrimary: "#fcfaf2",
    textSub: "#e6d5a3",
    isLight: false,
  },
  {
    id: "madinah_arabesque",
    icon: "🕌",
    ar: "الروضة والزخرفة المتحركة",
    en: "Madinah Sacred Geometry",
    accent: "#4ade80",
    accentSoft: "rgba(74,222,128,0.22)",
    textPrimary: "#f8fffc",
    textSub: "#bbf7d0",
    isLight: false,
  },
  {
    id: "kaaba_silk",
    icon: "🕋",
    ar: "ستار الكعبة الفاخر",
    en: "Kaaba Kiswah Gold",
    accent: "#d4af37",
    accentSoft: "rgba(212,175,55,0.26)",
    textPrimary: "#ffffff",
    textSub: "#f1dfa2",
    isLight: false,
  },
  {
    id: "mushaf_ivory",
    icon: "📜",
    ar: "مصحف المدينة العثماني",
    en: "Classic Mushaf Ivory",
    accent: "#9a6b1f",
    accentSoft: "rgba(154,107,31,0.18)",
    textPrimary: "#1c1710",
    textSub: "#5c4d35",
    isLight: true,
  },
  {
    id: "desert_dunes",
    icon: "🏜️",
    ar: "كثبان الصحراء تحت الهلال",
    en: "Crescent Desert Dunes",
    accent: "#f59e0b",
    accentSoft: "rgba(245,158,11,0.24)",
    textPrimary: "#fffbeb",
    textSub: "#fde68a",
    isLight: false,
  },
  {
    id: "aurora_sky",
    icon: "🌌",
    ar: "الشفق القطبي والنجوم",
    en: "Emerald Aurora Sky",
    accent: "#2dd4bf",
    accentSoft: "rgba(45,212,191,0.22)",
    textPrimary: "#f0fdfa",
    textSub: "#99f6e4",
    isLight: false,
  },
  {
    id: "candle_mihrab",
    icon: "🕌",
    ar: "محراب الفوانيس المضيئة",
    en: "Lantern Mihrab Glow",
    accent: "#fbbf24",
    accentSoft: "rgba(251,191,36,0.26)",
    textPrimary: "#fffdf5",
    textSub: "#fde68a",
    isLight: false,
  },
  {
    id: "misty_mountains",
    icon: "⛰️",
    ar: "جبال الضباب وشروق الفجر",
    en: "Misty Dawn Mountains",
    accent: "#e2b857",
    accentSoft: "rgba(226,184,87,0.22)",
    textPrimary: "#f8fafc",
    textSub: "#cbd5e1",
    isLight: false,
  },
  {
    id: "ramadan_lanterns",
    icon: "🏮",
    ar: "فوانيس رمضان والهلال",
    en: "Ramadan Lanterns",
    accent: "#fbbf24",
    accentSoft: "rgba(251,191,36,0.26)",
    textPrimary: "#fffbeb",
    textSub: "#fde68a",
    isLight: false,
  },
  {
    id: "emerald_dome",
    icon: "🟢",
    ar: "القبة الخضراء والسكينة",
    en: "Green Dome Serenity",
    accent: "#34d399",
    accentSoft: "rgba(52,211,153,0.24)",
    textPrimary: "#f0fdf4",
    textSub: "#a7f3d0",
    isLight: false,
  },
  {
    id: "golden_rain_palace",
    icon: "✨",
    ar: "شلال النور الذهبي",
    en: "Golden Light Cascade",
    accent: "#f5c76b",
    accentSoft: "rgba(245,199,107,0.26)",
    textPrimary: "#ffffff",
    textSub: "#fef08a",
    isLight: false,
  },
  {
    id: "crystal_galaxy",
    icon: "🌠",
    ar: "مجرة السماوات السبع",
    en: "Seven Heavens Galaxy",
    accent: "#93c5fd",
    accentSoft: "rgba(147,197,253,0.24)",
    textPrimary: "#f8fafc",
    textSub: "#bfdbfe",
    isLight: false,
  },
  {
    id: "snowy_night",
    icon: "❄️",
    ar: "ليلة ثلجية هادئة",
    en: "Serene Snowy Night",
    accent: "#bae6fd",
    accentSoft: "rgba(186,230,253,0.22)",
    textPrimary: "#ffffff",
    textSub: "#e0f2fe",
    isLight: false,
  },
  {
    id: "autumn_forest",
    icon: "🍂",
    ar: "غابة الخريف الذهبية",
    en: "Golden Autumn Woods",
    accent: "#fb923c",
    accentSoft: "rgba(251,146,60,0.24)",
    textPrimary: "#fff7ed",
    textSub: "#fed7aa",
    isLight: false,
  },
  {
    id: "deep_emerald_velvet",
    icon: "🦚",
    ar: "مخمل زمردي ملكي",
    en: "Royal Emerald Velvet",
    accent: "#d4af37",
    accentSoft: "rgba(212,175,55,0.24)",
    textPrimary: "#f0fdf4",
    textSub: "#bbf7d0",
    isLight: false,
  },
  {
    id: "sunset_sea",
    icon: "🌇",
    ar: "غروب الشمس على البحر",
    en: "Golden Sunset Sea",
    accent: "#fbbf24",
    accentSoft: "rgba(251,191,36,0.26)",
    textPrimary: "#ffffff",
    textSub: "#fde68a",
    isLight: false,
  },
  {
    id: "aqsa_golden_dome",
    icon: "🕌",
    ar: "قبة الصخرة والقدس الذهبية",
    en: "Al-Aqsa Golden Dome",
    accent: "#f5c76b",
    accentSoft: "rgba(245,199,107,0.26)",
    textPrimary: "#ffffff",
    textSub: "#fef08a",
    isLight: false,
  },
  {
    id: "waterfall_mist",
    icon: "💧",
    ar: "شلال الجنة والضباب الأبيض",
    en: "Paradise Waterfall Mist",
    accent: "#5eead4",
    accentSoft: "rgba(94,234,212,0.22)",
    textPrimary: "#f0fdfa",
    textSub: "#ccfbf1",
    isLight: false,
  },
  {
    id: "midnight_crescent",
    icon: "🌙",
    ar: "هلال ليلة القدر المضيء",
    en: "Laylat Al-Qadr Crescent",
    accent: "#fde047",
    accentSoft: "rgba(253,224,71,0.24)",
    textPrimary: "#ffffff",
    textSub: "#fef9c3",
    isLight: false,
  },
  {
    id: "royal_marble_gold",
    icon: "🏛️",
    ar: "رخام الحرم الأبيض والذهبي",
    en: "Makkah White Marble Gold",
    accent: "#a16207",
    accentSoft: "rgba(161,98,7,0.16)",
    textPrimary: "#111827",
    textSub: "#4b5563",
    isLight: true,
  },
];

export const QURAN_TEXT_STYLES_V77: QuranTextStyleMetaV77[] = [
  { id: "golden_silk", icon: "✨", ar: "كشف حريري ذهبي", en: "Golden Silk Reveal" },
  { id: "line_illuminated", icon: "🕯️", ar: "سطر بسطر مضيء", en: "Line-by-Line Glow" },
  { id: "word_glow", icon: "🌟", ar: "كلمة بكلمة متزامنة", en: "Word-by-Word Glow" },
  { id: "mushaf_plaque", icon: "📜", ar: "مخطوطة مصحفية مذهّبة", en: "Gilded Mushaf Plaque" },
  { id: "cinema_wave", icon: "〰️", ar: "سينمائي + موجة التلاوة", en: "Cinema + Voice Wave" },
  { id: "calligraphy_gold_ink", icon: "🖋️", ar: "حبر ذهبي فاخر", en: "Gilded Gold Ink" },
  { id: "neon_emerald_glow", icon: "💚", ar: "توهج زمردي هادئ", en: "Serene Emerald Glow" },
  { id: "royal_diwani_frame", icon: "👑", ar: "الإطار العثماني الملكي", en: "Royal Ottoman Banner" },
  { id: "karaoke_underline", icon: "⚡", ar: "خط ذهبي متتبع للآية", en: "Liquid Gold Underline" },
  { id: "floating_cinema_blur", icon: "🎬", ar: "سينمائي ضبابي ناعم", en: "Cinematic Soft Reveal" },
  { id: "mushaf_two_page", icon: "📖", ar: "صفحة مصحف ملكية", en: "Royal Mushaf Page" },
  { id: "cinema_spotlight", icon: "🔦", ar: "بقعة نور سينمائية", en: "Cinema Spotlight" },
  { id: "golden_3d_emboss", icon: "🏆", ar: "نقش ذهبي بارز 3D", en: "Royal 3D Gold Emboss" },
  { id: "soft_typewriter_glow", icon: "✍️", ar: "كتابة بقلم النور", en: "Light-Pen Reveal" },
];

export function getQuranBackdropV77(id: QuranBackdropIdV77): QuranBackdropMetaV77 {
  for (let i = 0; i < QURAN_BACKDROPS_V77.length; i++) {
    if (QURAN_BACKDROPS_V77[i].id === id) return QURAN_BACKDROPS_V77[i];
  }
  return QURAN_BACKDROPS_V77[0];
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function easeOutCubic(t: number): number {
  const x = clamp01(t);
  return 1 - Math.pow(1 - x, 3);
}

function drawRoundedBox(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function drawIslamicStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  color: string,
  alpha: number,
  angle = 0
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.6;
  for (let rot = 0; rot < 2; rot++) {
    ctx.save();
    ctx.rotate((rot * Math.PI) / 4);
    ctx.strokeRect(-r * 0.7, -r * 0.7, r * 1.4, r * 1.4);
    ctx.restore();
  }
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.24, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxW: number): string[] {
  const words = String(text || "")
    .replace(/\s+/g, " ")
    .trim()
    .split(" ")
    .filter(Boolean);
  if (words.length === 0) return [];
  const lines: string[] = [];
  let cur = "";
  for (let i = 0; i < words.length; i++) {
    const test = cur ? cur + " " + words[i] : words[i];
    if (ctx.measureText(test).width <= maxW || !cur) {
      cur = test;
    } else {
      lines.push(cur);
      cur = words[i];
    }
  }
  if (cur) lines.push(cur);
  return lines;
}

// Draw animated living cinema backdrop + optional custom video/image background
export function drawAnimatedQuranBackdropV77(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  globalSec: number,
  backdropId: QuranBackdropIdV77,
  customImg?: HTMLImageElement | null,
  customVideo?: HTMLVideoElement | null
): QuranBackdropMetaV77 {
  const meta = getQuranBackdropV77(backdropId);

  // 1. Base atmospheric gradient per backdrop
  const g = ctx.createLinearGradient(0, 0, 0, H);
  if (backdropId === "starry_night") {
    g.addColorStop(0, "#040817");
    g.addColorStop(0.55, "#0b1530");
    g.addColorStop(1, "#16213e");
  } else if (backdropId === "night_rain") {
    g.addColorStop(0, "#040c16");
    g.addColorStop(0.6, "#0c1d30");
    g.addColorStop(1, "#132c44");
  } else if (backdropId === "fajr_clouds") {
    g.addColorStop(0, "#0d132b");
    g.addColorStop(0.55, "#2b2048");
    g.addColorStop(1, "#5c3448");
  } else if (backdropId === "moonlit_ocean") {
    g.addColorStop(0, "#030b18");
    g.addColorStop(0.58, "#082038");
    g.addColorStop(1, "#0d354f");
  } else if (backdropId === "makkah_gold") {
    g.addColorStop(0, "#070911");
    g.addColorStop(1, "#171c30");
  } else if (backdropId === "madinah_arabesque") {
    g.addColorStop(0, "#021813");
    g.addColorStop(1, "#093a2e");
  } else if (backdropId === "kaaba_silk") {
    g.addColorStop(0, "#030304");
    g.addColorStop(1, "#100e0b");
  } else if (backdropId === "desert_dunes") {
    g.addColorStop(0, "#0f0c1d");
    g.addColorStop(0.52, "#2c1b33");
    g.addColorStop(1, "#5c3024");
  } else if (backdropId === "aurora_sky") {
    g.addColorStop(0, "#020b14");
    g.addColorStop(0.55, "#05222b");
    g.addColorStop(1, "#091829");
  } else if (backdropId === "candle_mihrab") {
    g.addColorStop(0, "#090604");
    g.addColorStop(0.58, "#1f1208");
    g.addColorStop(1, "#0f0905");
  } else if (backdropId === "misty_mountains") {
    g.addColorStop(0, "#0a1120");
    g.addColorStop(0.55, "#1e293b");
    g.addColorStop(1, "#334155");
  } else if (backdropId === "ramadan_lanterns") {
    g.addColorStop(0, "#0b0718");
    g.addColorStop(0.55, "#1f1233");
    g.addColorStop(1, "#3b1d2e");
  } else if (backdropId === "emerald_dome") {
    g.addColorStop(0, "#02140f");
    g.addColorStop(0.55, "#063b2d");
    g.addColorStop(1, "#0b523d");
  } else if (backdropId === "golden_rain_palace") {
    g.addColorStop(0, "#070604");
    g.addColorStop(0.55, "#171108");
    g.addColorStop(1, "#261b0a");
  } else if (backdropId === "crystal_galaxy") {
    g.addColorStop(0, "#020512");
    g.addColorStop(0.55, "#0b1736");
    g.addColorStop(1, "#1b143b");
  } else if (backdropId === "snowy_night") {
    g.addColorStop(0, "#040d1c");
    g.addColorStop(0.55, "#0f2340");
    g.addColorStop(1, "#1e3a5f");
  } else if (backdropId === "autumn_forest") {
    g.addColorStop(0, "#140b06");
    g.addColorStop(0.55, "#33190c");
    g.addColorStop(1, "#5c270f");
  } else if (backdropId === "deep_emerald_velvet") {
    g.addColorStop(0, "#01120d");
    g.addColorStop(0.55, "#042b20");
    g.addColorStop(1, "#021a14");
  } else if (backdropId === "sunset_sea") {
    g.addColorStop(0, "#180d29");
    g.addColorStop(0.48, "#6d2932");
    g.addColorStop(0.76, "#b45309");
    g.addColorStop(1, "#0c1f33");
  } else if (backdropId === "aqsa_golden_dome") {
    g.addColorStop(0, "#0b1120");
    g.addColorStop(0.55, "#1e293b");
    g.addColorStop(1, "#451a03");
  } else if (backdropId === "waterfall_mist") {
    g.addColorStop(0, "#021818");
    g.addColorStop(0.55, "#063b3b");
    g.addColorStop(1, "#0d5952");
  } else if (backdropId === "midnight_crescent") {
    g.addColorStop(0, "#020617");
    g.addColorStop(0.55, "#0f172a");
    g.addColorStop(1, "#1e1b4b");
  } else if (backdropId === "royal_marble_gold") {
    g.addColorStop(0, "#ffffff");
    g.addColorStop(0.55, "#f8fafc");
    g.addColorStop(1, "#f1e8d6");
  } else {
    g.addColorStop(0, "#fbf6ea");
    g.addColorStop(1, "#ede0c2");
  }
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  // 2. Optional Custom Video or Photo Background with graceful readability veil
  const hasVid = Boolean(customVideo && customVideo.readyState >= 2 && customVideo.videoWidth > 0);
  const hasImg = Boolean(!hasVid && customImg && customImg.complete && customImg.naturalWidth > 0);
  if (hasVid || hasImg) {
    const srcW = hasVid ? customVideo!.videoWidth : customImg!.naturalWidth;
    const srcH = hasVid ? customVideo!.videoHeight : customImg!.naturalHeight;
    const zoom = hasImg ? 1.04 + Math.sin(globalSec * 0.14) * 0.04 : 1.02;
    const ir = srcW / Math.max(1, srcH);
    const tr = W / H;
    let dw = W * zoom;
    let dh = H * zoom;
    if (ir > tr) dw = dh * ir;
    else dh = dw / ir;
    ctx.save();
    ctx.globalAlpha = meta.isLight ? 0.28 : 0.56;
    if (hasVid) ctx.drawImage(customVideo!, (W - dw) / 2, (H - dh) / 2, dw, dh);
    else ctx.drawImage(customImg!, (W - dw) / 2, (H - dh) / 2, dw, dh);
    ctx.restore();

    const veil = ctx.createLinearGradient(0, 0, 0, H);
    veil.addColorStop(0, meta.isLight ? "rgba(251,246,234,0.65)" : "rgba(4,7,15,0.58)");
    veil.addColorStop(0.5, meta.isLight ? "rgba(251,246,234,0.48)" : "rgba(4,7,15,0.42)");
    veil.addColorStop(1, meta.isLight ? "rgba(251,246,234,0.75)" : "rgba(4,7,15,0.76)");
    ctx.fillStyle = veil;
    ctx.fillRect(0, 0, W, H);
  }

  // 3. Procedural Living Motion Elements per Backdrop
  ctx.save();
  if (backdropId === "starry_night") {
    // Twinkling starfield + crescent moon + occasional soft shooting star
    for (let i = 0; i < 48; i++) {
      const sx = (i * 197 + 31) % W;
      const sy = (i * 113 + 17) % Math.round(H * 0.78);
      const tw = 0.2 + 0.65 * Math.abs(Math.sin(globalSec * (0.8 + (i % 4) * 0.35) + i));
      ctx.fillStyle = i % 5 === 0 ? meta.accent : "#ffffff";
      ctx.globalAlpha = tw;
      ctx.beginPath();
      ctx.arc(sx, sy, 1.1 + (i % 3) * 0.9, 0, Math.PI * 2);
      ctx.fill();
    }
    // Gentle shooting star every 4.5s
    const cycle = globalSec % 4.5;
    if (cycle < 1.1) {
      const sp = easeOutCubic(cycle / 1.1);
      const sx = W * 0.88 - sp * W * 0.52;
      const sy = H * 0.14 + sp * H * 0.22;
      const tail = ctx.createLinearGradient(sx, sy, sx + 95, sy - 42);
      tail.addColorStop(0, "rgba(255,255,255,0.85)");
      tail.addColorStop(1, "rgba(255,255,255,0)");
      ctx.globalAlpha = 1 - sp;
      ctx.strokeStyle = tail;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + 95, sy - 42);
      ctx.stroke();
    }
  } else if (backdropId === "night_rain") {
    // Soft moon halo + layered falling luminous rain streaks
    const moon = ctx.createRadialGradient(W * 0.78, H * 0.16, 10, W * 0.78, H * 0.16, W * 0.28);
    moon.addColorStop(0, "rgba(186,230,253,0.22)");
    moon.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = moon;
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = "#bae6fd";
    for (let i = 0; i < 46; i++) {
      const depth = 0.5 + (i % 3) * 0.35;
      const rx = ((i * 157 - globalSec * 42 * depth) % W + W) % W;
      const ry = ((i * 97 + globalSec * 210 * depth) % H + H) % H;
      ctx.globalAlpha = 0.12 + depth * 0.12;
      ctx.lineWidth = 1.0 + depth * 0.5;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 6 * depth, ry + 26 * depth);
      ctx.stroke();
    }
  } else if (backdropId === "fajr_clouds") {
    // Warm rising dawn glow + drifting soft layered clouds
    const sun = ctx.createRadialGradient(W * 0.5, H * 0.88, 20, W * 0.5, H * 0.88, Math.max(W, H) * 0.75);
    sun.addColorStop(0, "rgba(251,191,36,0.34)");
    sun.addColorStop(0.5, "rgba(244,114,182,0.14)");
    sun.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = sun;
    ctx.fillRect(0, 0, W, H);

    for (let c = 0; c < 7; c++) {
      const speed = 16 + (c % 3) * 10;
      const cx = (((c * 240 + globalSec * speed) % (W + 340)) - 170);
      const cy = H * (0.18 + (c % 4) * 0.16);
      const cr = 110 + (c % 3) * 45;
      const cg = ctx.createRadialGradient(cx, cy, 10, cx, cy, cr);
      cg.addColorStop(0, "rgba(255,244,214,0.14)");
      cg.addColorStop(1, "rgba(255,244,214,0)");
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.arc(cx, cy, cr, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (backdropId === "moonlit_ocean") {
    // Shimmering moon reflection + 4 gentle animated ocean wave layers
    const moon = ctx.createRadialGradient(W * 0.5, H * 0.22, 8, W * 0.5, H * 0.22, W * 0.32);
    moon.addColorStop(0, "rgba(204,251,241,0.28)");
    moon.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = moon;
    ctx.fillRect(0, 0, W, H);

    for (let wv = 0; wv < 4; wv++) {
      const baseY = H * (0.68 + wv * 0.08);
      ctx.beginPath();
      ctx.moveTo(0, H);
      for (let x = 0; x <= W; x += 28) {
        const y =
          baseY +
          Math.sin(x * 0.008 + globalSec * (0.9 + wv * 0.25) + wv * 1.4) * (10 + wv * 3);
        ctx.lineTo(x, y);
      }
      ctx.lineTo(W, H);
      ctx.closePath();
      ctx.fillStyle = wv % 2 === 0 ? "rgba(94,234,212,0.09)" : "rgba(14,116,144,0.14)";
      ctx.fill();
    }
  } else if (backdropId === "madinah_arabesque") {
    // Slowly rotating sacred Islamic 8-point geometry watermark in center
    drawIslamicStar(ctx, W / 2, H * 0.48, Math.min(W, H) * 0.34, meta.accent, 0.11, globalSec * 0.06);
    drawIslamicStar(ctx, W / 2, H * 0.48, Math.min(W, H) * 0.24, meta.accent, 0.14, -globalSec * 0.09);
  } else if (backdropId === "mushaf_ivory") {
    // Subtle gliding warm gold light sheen across ivory parchment
    const sheenX = ((globalSec * 55) % (W + 400)) - 200;
    const sheen = ctx.createLinearGradient(sheenX - 180, 0, sheenX + 180, H);
    sheen.addColorStop(0, "rgba(180,130,40,0)");
    sheen.addColorStop(0.5, "rgba(180,130,40,0.07)");
    sheen.addColorStop(1, "rgba(180,130,40,0)");
    ctx.fillStyle = sheen;
    ctx.fillRect(0, 0, W, H);
    } else if (backdropId === "desert_dunes") {
    // Glowing twilight crescent moon + 3 layered gently drifting golden sand dunes
    const mx = W * 0.78;
    const my = H * 0.17;
    const mg = ctx.createRadialGradient(mx, my, 8, mx, my, W * 0.22);
    mg.addColorStop(0, "rgba(253,230,138,0.38)");
    mg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = mg;
    ctx.fillRect(0, 0, W, H);

    for (let d = 0; d < 3; d++) {
      const baseY = H * (0.72 + d * 0.085);
      ctx.beginPath();
      ctx.moveTo(0, H);
      for (let x = 0; x <= W; x += 24) {
        const y = baseY + Math.sin(x * 0.0055 + globalSec * (0.28 + d * 0.12) + d * 2.1) * (26 - d * 5);
        ctx.lineTo(x, y);
      }
      ctx.lineTo(W, H);
      ctx.closePath();
      ctx.fillStyle = d === 0 ? "rgba(180,83,9,0.22)" : d === 1 ? "rgba(146,64,14,0.32)" : "rgba(69,26,3,0.48)";
      ctx.fill();
    }
  } else if (backdropId === "aurora_sky") {
    // Flowing emerald-teal & golden aurora ribbons + stars
    for (let i = 0; i < 36; i++) {
      const sx = (i * 211 + 29) % W;
      const sy = (i * 107 + 19) % Math.round(H * 0.72);
      ctx.fillStyle = "#ffffff";
      ctx.globalAlpha = 0.2 + 0.55 * Math.abs(Math.sin(globalSec * 0.9 + i));
      ctx.beginPath();
      ctx.arc(sx, sy, 1.0 + (i % 2) * 0.9, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let r = 0; r < 3; r++) {
      ctx.beginPath();
      const baseY = H * (0.24 + r * 0.11);
      ctx.moveTo(0, baseY);
      for (let x = 0; x <= W; x += 30) {
        const y = baseY + Math.sin(x * 0.006 + globalSec * (0.65 + r * 0.2) + r * 1.7) * 44;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(W, baseY + 130);
      ctx.lineTo(0, baseY + 130);
      ctx.closePath();
      const ag = ctx.createLinearGradient(0, baseY - 30, 0, baseY + 130);
      ag.addColorStop(0, "rgba(45,212,191,0)");
      ag.addColorStop(0.5, r % 2 === 0 ? "rgba(45,212,191,0.16)" : "rgba(52,211,153,0.13)");
      ag.addColorStop(1, "rgba(45,212,191,0)");
      ctx.globalAlpha = 1;
      ctx.fillStyle = ag;
      ctx.fill();
    }
  } else if (backdropId === "candle_mihrab") {
    // Pointed Islamic Mihrab arch + 2 softly flickering warm golden lantern halos
    ctx.strokeStyle = "rgba(251,191,36,0.22)";
    ctx.lineWidth = 2.5;
    const mw = W * 0.72;
    const mx0 = (W - mw) / 2;
    ctx.beginPath();
    ctx.moveTo(mx0, H * 0.92);
    ctx.lineTo(mx0, H * 0.34);
    ctx.quadraticCurveTo(mx0, H * 0.14, W / 2, H * 0.08);
    ctx.quadraticCurveTo(mx0 + mw, H * 0.14, mx0 + mw, H * 0.34);
    ctx.lineTo(mx0 + mw, H * 0.92);
    ctx.stroke();

    for (let l = 0; l < 2; l++) {
      const lx = l === 0 ? W * 0.22 : W * 0.78;
      const ly = H * 0.26 + Math.sin(globalSec * 1.3 + l) * 6;
      const flicker = 0.22 + 0.08 * Math.sin(globalSec * 5.2 + l * 2);
      const lg = ctx.createRadialGradient(lx, ly, 4, lx, ly, W * 0.22);
      lg.addColorStop(0, `rgba(251,191,36,${flicker})`);
      lg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = lg;
      ctx.fillRect(0, 0, W, H);
    }
  } else if (backdropId === "misty_mountains") {
    // Warm dawn glow behind 3 layered misty mountain ridges + drifting fog
    const glow = ctx.createRadialGradient(W * 0.5, H * 0.62, 10, W * 0.5, H * 0.62, W * 0.65);
    glow.addColorStop(0, "rgba(251,191,36,0.26)");
    glow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    for (let m = 0; m < 3; m++) {
      const baseY = H * (0.64 + m * 0.09);
      ctx.beginPath();
      ctx.moveTo(0, H);
      for (let x = 0; x <= W; x += 36) {
        const ridge = Math.abs(Math.sin(x * 0.0042 + m * 1.9)) * (56 - m * 12) + Math.cos(x * 0.011 + m) * 14;
        ctx.lineTo(x, baseY - ridge);
      }
      ctx.lineTo(W, H);
      ctx.closePath();
      ctx.fillStyle = m === 0 ? "rgba(30,41,59,0.55)" : m === 1 ? "rgba(15,23,42,0.72)" : "rgba(7,11,22,0.88)";
      ctx.fill();
    }
    for (let f = 0; f < 5; f++) {
      const fx = (((f * 260 + globalSec * (14 + f * 4)) % (W + 320)) - 160);
      const fy = H * (0.66 + (f % 3) * 0.07);
      const fg = ctx.createRadialGradient(fx, fy, 10, fx, fy, 130);
      fg.addColorStop(0, "rgba(226,232,240,0.12)");
      fg.addColorStop(1, "rgba(226,232,240,0)");
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.arc(fx, fy, 130, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (backdropId === "ramadan_lanterns") {
    // 3 gently swaying golden hanging lanterns + warm bokeh orbs
    for (let l = 0; l < 3; l++) {
      const lx = W * (0.2 + l * 0.3);
      const sway = Math.sin(globalSec * (0.9 + l * 0.25) + l) * 12;
      const ly = H * (0.19 + (l === 1 ? 0.05 : 0));
      ctx.strokeStyle = "rgba(251,191,36,0.45)";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(lx, 0);
      ctx.lineTo(lx + sway, ly);
      ctx.stroke();
      const lg = ctx.createRadialGradient(lx + sway, ly + 12, 3, lx + sway, ly + 12, 68);
      lg.addColorStop(0, "rgba(253,224,71,0.55)");
      lg.addColorStop(0.45, "rgba(245,158,11,0.18)");
      lg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.arc(lx + sway, ly + 12, 68, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fde047";
      ctx.beginPath();
      ctx.arc(lx + sway, ly + 12, 7, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (backdropId === "emerald_dome") {
    // Soft sacred green dome silhouette at bottom + rising light rays
    const dg = ctx.createRadialGradient(W / 2, H * 0.86, 15, W / 2, H * 0.86, W * 0.55);
    dg.addColorStop(0, "rgba(52,211,153,0.28)");
    dg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = dg;
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "rgba(4,47,36,0.65)";
    ctx.beginPath();
    ctx.arc(W / 2, H * 0.94, Math.min(W, H) * 0.32, Math.PI, 0);
    ctx.fill();
    for (let p = 0; p < 22; p++) {
      const px = ((p * 139 + Math.sin(globalSec * 0.6 + p) * 28) % W + W) % W;
      const py = ((p * 117 - globalSec * (18 + (p % 3) * 8)) % H + H) % H;
      ctx.fillStyle = "#a7f3d0";
      ctx.globalAlpha = 0.2 + 0.3 * Math.abs(Math.sin(globalSec + p));
      ctx.beginPath();
      ctx.arc(px, py, 1.8 + (p % 2), 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (backdropId === "golden_rain_palace") {
    // Slow cascading golden light curtains
    for (let s = 0; s < 34; s++) {
      const sx = (s * 83 + 21) % W;
      const sy = ((s * 149 + globalSec * (45 + (s % 4) * 18)) % (H + 120)) - 60;
      const sg = ctx.createLinearGradient(sx, sy - 70, sx, sy);
      sg.addColorStop(0, "rgba(245,199,107,0)");
      sg.addColorStop(1, "rgba(245,199,107,0.52)");
      ctx.strokeStyle = sg;
      ctx.lineWidth = 1.6 + (s % 2) * 0.8;
      ctx.beginPath();
      ctx.moveTo(sx, sy - 70);
      ctx.lineTo(sx, sy);
      ctx.stroke();
    }
  } else if (backdropId === "crystal_galaxy") {
    // Rotating cosmic nebula + deep sapphire/gold star cluster
    const neb = ctx.createRadialGradient(
      W * (0.5 + Math.sin(globalSec * 0.18) * 0.12),
      H * (0.45 + Math.cos(globalSec * 0.15) * 0.08),
      15,
      W * 0.5,
      H * 0.45,
      Math.max(W, H) * 0.52
    );
    neb.addColorStop(0, "rgba(96,165,250,0.22)");
    neb.addColorStop(0.5, "rgba(139,92,246,0.12)");
    neb.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = neb;
    ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 55; i++) {
      const sx = (i * 191 + 13) % W;
      const sy = (i * 137 + 29) % H;
      ctx.fillStyle = i % 4 === 0 ? "#fde68a" : "#e0f2fe";
      ctx.globalAlpha = 0.2 + 0.65 * Math.abs(Math.sin(globalSec * 1.1 + i));
      ctx.beginPath();
      ctx.arc(sx, sy, 1.0 + (i % 3) * 0.75, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (backdropId === "snowy_night") {
    // Peaceful drifting luminous snowflakes
    for (let i = 0; i < 42; i++) {
      const fx = ((i * 151 + Math.sin(globalSec * 0.7 + i) * 32) % W + W) % W;
      const fy = ((i * 89 + globalSec * (26 + (i % 4) * 12)) % H + H) % H;
      ctx.fillStyle = "#e0f2fe";
      ctx.globalAlpha = 0.25 + (i % 3) * 0.22;
      ctx.beginPath();
      ctx.arc(fx, fy, 1.4 + (i % 3) * 1.1, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (backdropId === "autumn_forest") {
    // Drifting warm golden autumn leaves
    for (let i = 0; i < 24; i++) {
      const lx = ((i * 167 + globalSec * (22 + (i % 3) * 9)) % (W + 80)) - 40;
      const ly = ((i * 113 + globalSec * (32 + (i % 4) * 10)) % (H + 80)) - 40;
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(globalSec * 0.9 + i);
      ctx.fillStyle = i % 2 === 0 ? "rgba(251,146,60,0.42)" : "rgba(250,204,21,0.34)";
      ctx.beginPath();
      ctx.ellipse(0, 0, 7, 3.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  } else if (backdropId === "deep_emerald_velvet") {
    // Slow-breathing emerald silk wave + subtle center geometry
    const pulseR = Math.min(W, H) * (0.34 + Math.sin(globalSec * 0.5) * 0.03);
    drawIslamicStar(ctx, W / 2, H / 2, pulseR, "#d4af37", 0.08, globalSec * 0.04);
    const vg = ctx.createRadialGradient(W / 2, H / 2, 10, W / 2, H / 2, Math.max(W, H) * 0.6);
    vg.addColorStop(0, "rgba(16,185,129,0.14)");
    vg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, W, H);
  } else if (backdropId === "sunset_sea") {
    // Glowing horizon sun + shimmering golden sea ripples
    const sunY = H * 0.66;
    const sg = ctx.createRadialGradient(W / 2, sunY, 12, W / 2, sunY, W * 0.36);
    sg.addColorStop(0, "rgba(254,240,138,0.65)");
    sg.addColorStop(0.45, "rgba(245,158,11,0.22)");
    sg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = sg;
    ctx.fillRect(0, 0, W, H);
    for (let r = 0; r < 14; r++) {
      const ry = sunY + 18 + r * ((H - sunY) / 14);
      const rw = W * (0.36 - r * 0.018) * (0.85 + 0.15 * Math.sin(globalSec * 2.5 + r));
      ctx.fillStyle = "rgba(253,224,71,0.24)";
      ctx.fillRect(W / 2 - rw / 2 + Math.sin(globalSec * 2 + r) * 8, ry, rw, 3);
    }
  } else if (backdropId === "aqsa_golden_dome") {
    // Golden dome horizon glow + silhouette + floating olive-gold motes
    const ag = ctx.createRadialGradient(W / 2, H * 0.84, 15, W / 2, H * 0.84, W * 0.55);
    ag.addColorStop(0, "rgba(245,199,107,0.38)");
    ag.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = ag;
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "rgba(217,119,6,0.34)";
    ctx.beginPath();
    ctx.arc(W / 2, H * 0.92, Math.min(W, H) * 0.25, Math.PI, 0);
    ctx.fill();
    for (let i = 0; i < 20; i++) {
      const px = ((i * 157 + Math.sin(globalSec * 0.5 + i) * 24) % W + W) % W;
      const py = ((i * 109 - globalSec * (14 + (i % 3) * 6)) % H + H) % H;
      ctx.fillStyle = "#fde68a";
      ctx.globalAlpha = 0.22 + 0.25 * Math.abs(Math.sin(globalSec + i));
      ctx.beginPath();
      ctx.arc(px, py, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (backdropId === "waterfall_mist") {
    // Cascading luminous waterfall streams + rising white mist
    for (let s = 0; s < 26; s++) {
      const sx = W * 0.12 + (s / 25) * W * 0.76;
      const sy = ((s * 97 + globalSec * (110 + (s % 4) * 30)) % (H + 140)) - 70;
      const sg = ctx.createLinearGradient(sx, sy - 80, sx, sy);
      sg.addColorStop(0, "rgba(204,251,241,0)");
      sg.addColorStop(1, "rgba(204,251,241,0.22)");
      ctx.strokeStyle = sg;
      ctx.lineWidth = 2 + (s % 3);
      ctx.beginPath();
      ctx.moveTo(sx, sy - 80);
      ctx.lineTo(sx, sy);
      ctx.stroke();
    }
  } else if (backdropId === "midnight_crescent") {
    // Grand glowing Laylat Al-Qadr crescent moon + quiet peace beams
    const cx = W * 0.76;
    const cy = H * 0.18;
    const rM = Math.min(W, H) * 0.085;
    const cg = ctx.createRadialGradient(cx, cy, rM * 0.4, cx, cy, rM * 3.6);
    cg.addColorStop(0, "rgba(253,224,71,0.34)");
    cg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = cg;
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#fef08a";
    ctx.beginPath();
    ctx.arc(cx, cy, rM, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#060c20";
    ctx.beginPath();
    ctx.arc(cx - rM * 0.34, cy - rM * 0.14, rM * 0.88, 0, Math.PI * 2);
    ctx.fill();
  } else if (backdropId === "royal_marble_gold") {
    // Subtle Makkah white marble diagonal gold veins + soft gliding sheen
    ctx.strokeStyle = "rgba(180,130,40,0.12)";
    ctx.lineWidth = 1.6;
    for (let v = 0; v < 5; v++) {
      ctx.beginPath();
      ctx.moveTo(0, H * (0.15 + v * 0.18));
      ctx.bezierCurveTo(W * 0.35, H * (0.2 + v * 0.16), W * 0.65, H * (0.1 + v * 0.19), W, H * (0.22 + v * 0.17));
      ctx.stroke();
    }
  }

  // Soft rising golden light motes for Makkah Gold, Kaaba Silk, Madinah
  if (backdropId === "makkah_gold" || backdropId === "kaaba_silk" || backdropId === "madinah_arabesque") {
    for (let i = 0; i < 28; i++) {
      const px = ((i * 173 + Math.sin(globalSec * 0.45 + i) * 34) % W + W) % W;
      const py = ((i * 127 - globalSec * (16 + (i % 4) * 6)) % H + H) % H;
      const r = 1.5 + (i % 3) * 1.4;
      ctx.fillStyle = meta.accent;
      ctx.globalAlpha = 0.16 + 0.22 * Math.abs(Math.sin(globalSec * 1.1 + i));
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();

  return meta;
}

// Draw Distinguished Quran Verse Frame with 5 Luxury Calligraphy Styles
export function renderQuranVerseStageV77(opts: {
  ctx: CanvasRenderingContext2D;
  W: number;
  H: number;
  globalSec: number;
  backdropId: QuranBackdropIdV77;
  textStyle: QuranTextStyleIdV77;
  surahNameAr: string;
  qariNameAr: string;
  channelHandle: string;
  showHandle: boolean;
  verseNumber: number;
  verseTextUthmani: string;
  subText: string;
  subIsRtl: boolean;
  localT: number;
  verseDur: number;
  totalProgress: number;
  customImg?: HTMLImageElement | null;
  customVideo?: HTMLVideoElement | null;
  autoMontage?: QuranAutoMontageModeV78;
  visualizerStyle?: QuranVisualizerStyleV78;
  voiceLevel?: number;
  surahNumber?: number;
  introOverlayProgress?: number; // 0..1 during opening 2.2s intro card
  outroOverlayProgress?: number; // 0..1 during closing 2.0s outro card
  fontScale?: number; // 0.8..1.35
  textPos?: QuranTextPosV79; // top | center | bottom
  frameStyle?: QuranFrameStyleV79; // ornate | minimal | none
  subTextSecond?: string; // optional English line when Dual Tafsir + English is active
  colorGrade?: QuranColorGradeV80;
  cinemaBars?: boolean;
  customLogoImg?: HTMLImageElement | null;
  cameraMotion?: QuranCameraMotionV83;
  overlayEffect?: QuranOverlayEffectV84;
  verseTransition?: QuranTextTransitionV84;
  accentOverride?: QuranAccentOverrideV84;
  hideBasmalahHeader?: boolean;
}): void {
  const { ctx, W, H, globalSec } = opts;
  const effectiveBackdrop = resolveMontageBackdropV78(
    opts.backdropId,
    opts.autoMontage || "off",
    opts.totalProgress
  );
  ctx.save();
  const cam = opts.cameraMotion || "slow_zoom_in";
  if (cam === "slow_zoom_in") {
    const z = 1 + clamp01(opts.totalProgress) * 0.1 + Math.sin(globalSec * 0.15) * 0.015;
    ctx.translate(W / 2, H / 2);
    ctx.scale(z, z);
    ctx.translate(-W / 2, -H / 2);
  } else if (cam === "gentle_drift") {
    const dx = Math.sin(globalSec * 0.25) * (W * 0.028);
    const dy = Math.cos(globalSec * 0.2) * (H * 0.014);
    ctx.translate(W / 2 + dx, H / 2 + dy);
    ctx.scale(1.07, 1.07);
    ctx.translate(-W / 2, -H / 2);
  }
  const rawMeta = drawAnimatedQuranBackdropV77(
    ctx,
    W,
    H,
    globalSec,
    effectiveBackdrop,
    opts.customImg,
    opts.customVideo
  );
  ctx.restore();

  const ovPal = resolveAccentPaletteV84(opts.accentOverride);
  const meta = ovPal.accent
    ? {
        id: rawMeta.id,
        icon: rawMeta.icon,
        ar: rawMeta.ar,
        en: rawMeta.en,
        accent: ovPal.accent,
        accentSoft: rawMeta.accentSoft,
        textPrimary: ovPal.textPrimary || rawMeta.textPrimary,
        textSub: rawMeta.textSub,
        isLight: rawMeta.isLight,
      }
    : rawMeta;

  // V84: Ambient Particle Overlay Layer (Works over ANY Backdrop OR Uploaded Video/Photo!)
  const ovEff = opts.overlayEffect || "none";
  if (ovEff !== "none") {
    ctx.save();
    if (ovEff === "gold_dust") {
      for (let i = 0; i < 36; i++) {
        const px = ((i * 149 + Math.sin(globalSec * 0.55 + i) * 38) % W + W) % W;
        const py = ((i * 113 - globalSec * (22 + (i % 4) * 8)) % H + H) % H;
        ctx.fillStyle = meta.accent;
        ctx.globalAlpha = 0.22 + 0.34 * Math.abs(Math.sin(globalSec * 1.4 + i));
        ctx.beginPath();
        ctx.arc(px, py, 1.5 + (i % 3) * 1.3, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (ovEff === "light_beams") {
      for (let b = 0; b < 4; b++) {
        const bx = W * (0.15 + b * 0.24) + Math.sin(globalSec * 0.3 + b) * 35;
        const beam = ctx.createLinearGradient(bx, 0, bx + 90, H * 0.85);
        beam.addColorStop(0, "rgba(255,248,220,0.16)");
        beam.addColorStop(1, "rgba(255,248,220,0)");
        ctx.fillStyle = beam;
        ctx.beginPath();
        ctx.moveTo(bx - 28, 0);
        ctx.lineTo(bx + 42, 0);
        ctx.lineTo(bx + 150, H * 0.88);
        ctx.lineTo(bx - 10, H * 0.88);
        ctx.closePath();
        ctx.fill();
      }
    } else if (ovEff === "soft_rain") {
      ctx.strokeStyle = "#e0f2fe";
      for (let i = 0; i < 42; i++) {
        const d = 0.6 + (i % 3) * 0.3;
        const rx = ((i * 137 - globalSec * 36 * d) % W + W) % W;
        const ry = ((i * 89 + globalSec * 230 * d) % H + H) % H;
        ctx.globalAlpha = 0.14 + d * 0.12;
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx - 5 * d, ry + 24 * d);
        ctx.stroke();
      }
    } else if (ovEff === "snow_drift") {
      for (let i = 0; i < 38; i++) {
        const sx = ((i * 163 + Math.sin(globalSec * 0.8 + i) * 30) % W + W) % W;
        const sy = ((i * 97 + globalSec * (28 + (i % 4) * 10)) % H + H) % H;
        ctx.fillStyle = "#ffffff";
        ctx.globalAlpha = 0.24 + (i % 3) * 0.2;
        ctx.beginPath();
        ctx.arc(sx, sy, 1.4 + (i % 3) * 1.1, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }
  const isWide = W >= H;
  const isSquare = W === H;
  const mushafFont = 'Amiri, "Traditional Arabic", "Scheherazade New", Georgia, serif';
  const uiFont = '"Cairo", "Tajawal", sans-serif';
  const pad = Math.round(Math.min(W, H) * 0.042);

  // Ornamental Frame (V79: supports ornate / minimal / none)
  const frameMode = opts.frameStyle || "ornate";
  if (frameMode !== "none") {
    ctx.save();
    ctx.strokeStyle = meta.accent;
    ctx.globalAlpha = frameMode === "minimal" ? 0.34 : 0.56;
    ctx.lineWidth = frameMode === "minimal" ? 1.5 : 2.4;
    drawRoundedBox(ctx, pad, pad, W - pad * 2, H - pad * 2, 28);
    ctx.stroke();

    if (frameMode === "ornate") {
      ctx.globalAlpha = 0.24;
      ctx.lineWidth = 1.2;
      drawRoundedBox(ctx, pad + 10, pad + 10, W - (pad + 10) * 2, H - (pad + 10) * 2, 22);
      ctx.stroke();

      const starR = Math.round(Math.min(W, H) * 0.026);
      const starOff = pad + starR + 14;
      const starRot = globalSec * 0.12;
      drawIslamicStar(ctx, starOff, starOff, starR, meta.accent, 0.5, starRot);
      drawIslamicStar(ctx, W - starOff, starOff, starR, meta.accent, 0.5, -starRot);
      drawIslamicStar(ctx, starOff, H - starOff, starR, meta.accent, 0.5, -starRot);
      drawIslamicStar(ctx, W - starOff, H - starOff, starR, meta.accent, 0.5, starRot);
    }
    ctx.restore();
  }

  // Top Gilded Surah Plaque
  const topY = Math.round(H * (isWide ? 0.118 : 0.112));
  const isBasmalahOnly = opts.verseNumber === 0;
  const plaqueText = isBasmalahOnly
    ? opts.surahNameAr
    : `${opts.surahNameAr}  •  الآية ${toArabicIndicDigitsV76(opts.verseNumber)}`;
  ctx.save();
  ctx.direction = "rtl";
  ctx.font = `700 ${Math.round(Math.min(W, H) * (isWide ? 0.035 : 0.037))}px ${uiFont}`;
  const pW = Math.min(W - pad * 4, ctx.measureText(plaqueText).width + 72);
  const pH = Math.round(Math.min(W, H) * 0.07);
  drawRoundedBox(ctx, W / 2 - pW / 2, topY - pH / 2, pW, pH, pH / 2);
  ctx.fillStyle = meta.isLight ? "rgba(154,107,31,0.12)" : "rgba(0,0,0,0.46)";
  ctx.fill();
  ctx.strokeStyle = meta.accent;
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.fillStyle = meta.accent;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(plaqueText, W / 2, topY + 1);
  ctx.restore();

  // Main Verified Uthmani Ayah Text (Auto-fit so ZERO characters are ever clipped!)
  if (opts.verseTextUthmani) {
    const fadeIn = clamp01(opts.localT / 0.55);
    const fadeOut = opts.verseDur > 1.3 ? clamp01((opts.verseDur - opts.localT) / 0.45) : 1;
    const baseAlpha = fadeIn * fadeOut;
    const verseProg = clamp01(opts.localT / Math.max(1, opts.verseDur));

    // V85: Guarantee Basmalah is NEVER glued to Ayah 1 (Surah 1 Al-Fatihah untouched; Surah 9 untouched)
    const basmCheck = separateLeadingBasmalahV85(
      opts.verseTextUthmani,
      opts.surahNumber || 1,
      opts.verseNumber
    );
    const showSeparatedBasmalah = !isBasmalahOnly && !opts.hideBasmalahHeader && basmCheck.hasBasmalahHeader;
    const ayahDisplay = isBasmalahOnly
      ? "بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ"
      : `${basmCheck.cleanText} ﴿${toArabicIndicDigitsV76(opts.verseNumber)}﴾`;
    const maxTextW = W - pad * 3.8;
    const availableH = H * (opts.subText ? 0.39 : 0.54);

    const fScale = Math.max(0.78, Math.min(1.38, typeof opts.fontScale === "number" ? opts.fontScale : 1));
    let fontSize = Math.round(Math.min(W, H) * (isWide ? 0.068 : isSquare ? 0.058 : 0.072) * fScale);
    const minFont = Math.round(Math.min(W, H) * 0.028);
    let lines: string[] = [];

    while (fontSize >= minFont) {
      ctx.font = `700 ${fontSize}px ${mushafFont}`;
      lines = wrapLines(ctx, ayahDisplay, maxTextW);
      if (lines.length * (fontSize * 1.62) <= availableH) break;
      fontSize -= 3;
    }

    const lineH = fontSize * 1.62;
    const blockH = lines.length * lineH;
    const posMode = opts.textPos || "center";
    const centerBaseY =
      posMode === "top"
        ? H * (opts.subText ? 0.32 : 0.34)
        : posMode === "bottom"
        ? H * (opts.subText ? 0.50 : 0.60)
        : opts.subText
        ? H * 0.42
        : H * 0.48;
    const basmOffset = showSeparatedBasmalah ? Math.round(fontSize * 0.85) : 0;
    const startY = centerBaseY - blockH / 2 + lineH / 2 + basmOffset;

    ctx.save();
    const trMode = opts.verseTransition || "rise_up";
    const trP = easeOutCubic(clamp01(opts.localT / 0.65));
    if (trMode === "rise_up") {
      ctx.translate(0, (1 - trP) * 24);
    } else if (trMode === "rtl_slide") {
      ctx.translate((1 - trP) * 42, 0);
    } else if (trMode === "zoom_bloom") {
      const zt = 0.92 + 0.08 * trP;
      ctx.translate(W / 2, centerBaseY);
      ctx.scale(zt, zt);
      ctx.translate(-W / 2, -centerBaseY);
    }
    ctx.globalAlpha = baseAlpha;
    ctx.direction = "rtl";
    ctx.font = `700 ${fontSize}px ${mushafFont}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    // V85: Separated Gilded Basmalah Header Line (NEVER glued to Ayah 1!)
    if (showSeparatedBasmalah) {
      const basmFontSz = Math.max(20, Math.round(fontSize * 0.72));
      const basmY = Math.max(topY + pH / 2 + basmFontSz * 1.15, startY - lineH * 1.15);
      ctx.save();
      ctx.font = `700 ${basmFontSz}px ${mushafFont}`;
      ctx.fillStyle = meta.accent;
      if (!meta.isLight) {
        ctx.shadowColor = meta.accent;
        ctx.shadowBlur = 14;
      }
      ctx.fillText("بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ", W / 2, basmY);
      ctx.shadowBlur = 0;

      // Delicate golden ornamental divider between Basmalah and Ayah 1
      const divY = basmY + basmFontSz * 0.78;
      const divW = Math.min(W * 0.36, 220);
      ctx.strokeStyle = meta.accent;
      ctx.globalAlpha = baseAlpha * 0.55;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(W / 2 - divW / 2, divY);
      ctx.lineTo(W / 2 + divW / 2, divY);
      ctx.stroke();
      ctx.restore();
    }

    // STYLE 4: Classical Gilded Mushaf Plaque behind text
    if (opts.textStyle === "mushaf_plaque" || opts.textStyle === "royal_diwani_frame") {
      const boxW = Math.min(W - pad * 2.8, maxTextW + 56);
      const boxH = blockH + 64;
      const boxX = W / 2 - boxW / 2;
      const boxY = centerBaseY - boxH / 2;
      drawRoundedBox(ctx, boxX, boxY, boxW, boxH, 30);
      ctx.fillStyle = meta.isLight ? "rgba(255,250,238,0.86)" : "rgba(6,10,20,0.68)";
      ctx.fill();
      ctx.strokeStyle = meta.accent;
      ctx.lineWidth = 2.4;
      ctx.stroke();
    }

    // Draw lines according to the chosen Distinguished Calligraphy Style
    if (opts.textStyle === "golden_silk") {
      // Smooth RTL silk curtain reveal from right to left + soft golden glow edge
      const revP = easeOutCubic(clamp01(opts.localT / Math.min(1.6, opts.verseDur * 0.45)));
      const revLeft = W - W * revP;
      ctx.save();
      ctx.beginPath();
      ctx.rect(revLeft, 0, W * revP + 20, H);
      ctx.clip();
      if (!meta.isLight) {
        ctx.shadowColor = meta.accent;
        ctx.shadowBlur = 16;
      }
      ctx.fillStyle = meta.textPrimary;
      for (let i = 0; i < lines.length; i++) {
        ctx.fillText(lines[i], W / 2, startY + i * lineH);
      }
      ctx.restore();
    } else if (opts.textStyle === "line_illuminated") {
      const activeLine = Math.min(lines.length - 1, Math.floor(verseProg * lines.length));
      for (let i = 0; i < lines.length; i++) {
        const lineDelay = i * 0.22;
        const lp = clamp01((opts.localT - lineDelay) / 0.45);
        const isCurrent = i === activeLine;
        ctx.save();
        ctx.globalAlpha = baseAlpha * lp * (isCurrent ? 1 : 0.78);
        if (isCurrent && !meta.isLight) {
          ctx.shadowColor = meta.accent;
          ctx.shadowBlur = 22;
        }
        ctx.fillStyle = isCurrent && !meta.isLight ? meta.accent : meta.textPrimary;
        ctx.fillText(lines[i], W / 2, startY + i * lineH + (1 - easeOutCubic(lp)) * 12);
        ctx.restore();
      }
    } else if (opts.textStyle === "word_glow") {
      // Reverent word-by-word soft golden illumination
      let totalWords = 0;
      const lineWords: string[][] = [];
      for (let i = 0; i < lines.length; i++) {
        const wArr = lines[i].split(" ");
        lineWords.push(wArr);
        totalWords += wArr.length;
      }
      const activeWordGlobal = Math.min(totalWords - 1, Math.floor(verseProg * totalWords));
      let wordCounter = 0;
      const spaceW = ctx.measureText(" ").width;

      for (let i = 0; i < lineWords.length; i++) {
        const wArr = lineWords[i];
        const lineW = ctx.measureText(lines[i]).width;
        let rx = W / 2 + lineW / 2; // Start on right for RTL
        const ly = startY + i * lineH;

        for (let j = 0; j < wArr.length; j++) {
          const wStr = wArr[j];
          const ww = ctx.measureText(wStr).width;
          const isCur = wordCounter === activeWordGlobal;
          const isPast = wordCounter < activeWordGlobal;

          ctx.save();
          ctx.textAlign = "right";
          if (isCur) {
            ctx.fillStyle = meta.accent;
            if (!meta.isLight) {
              ctx.shadowColor = meta.accent;
              ctx.shadowBlur = 20;
            }
          } else {
            ctx.fillStyle = meta.textPrimary;
            ctx.globalAlpha = baseAlpha * (isPast ? 0.96 : 0.65);
          }
          ctx.fillText(wStr, rx, ly);
          ctx.restore();

          rx -= ww + spaceW;
          wordCounter++;
        }
      }
    } else if (opts.textStyle === "calligraphy_gold_ink") {
      // Rich gilded metallic gold ink gradient with subtle dark relief shadow
      const rise = (1 - easeOutCubic(clamp01(opts.localT / 0.85))) * 16;
      const goldGrad = ctx.createLinearGradient(0, startY - fontSize, 0, startY + blockH);
      goldGrad.addColorStop(0, "#fff5cc");
      goldGrad.addColorStop(0.45, "#f5c76b");
      goldGrad.addColorStop(1, "#c8922d");
      ctx.shadowColor = "rgba(0,0,0,0.85)";
      ctx.shadowBlur = 16;
      ctx.shadowOffsetY = 4;
      ctx.fillStyle = meta.isLight ? "#7a4f0a" : goldGrad;
      for (let i = 0; i < lines.length; i++) {
        ctx.fillText(lines[i], W / 2, startY + i * lineH + rise);
      }
      ctx.shadowBlur = 0;
      ctx.shadowOffsetY = 0;
    } else if (opts.textStyle === "neon_emerald_glow") {
      // Serene emerald-gold luminous aura tailored for night Reels
      const pulse = 18 + Math.sin(globalSec * 2.2) * 6;
      ctx.shadowColor = meta.isLight ? "rgba(16,185,129,0.28)" : "#34d399";
      ctx.shadowBlur = pulse;
      ctx.fillStyle = meta.isLight ? "#064e3b" : "#ecfdf5";
      for (let i = 0; i < lines.length; i++) {
        ctx.fillText(lines[i], W / 2, startY + i * lineH);
      }
      ctx.shadowBlur = 0;
    } else if (opts.textStyle === "royal_diwani_frame") {
      // Double Ottoman gilded plaque + crisp white-gold calligraphy
      const boxW = Math.min(W - pad * 2.5, maxTextW + 64);
      const boxH = blockH + 74;
      drawRoundedBox(ctx, W / 2 - boxW / 2 + 8, centerBaseY - boxH / 2 + 8, boxW - 16, boxH - 16, 22);
      ctx.strokeStyle = meta.accent;
      ctx.globalAlpha = baseAlpha * 0.55;
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.globalAlpha = baseAlpha;
      if (!meta.isLight) {
        ctx.shadowColor = meta.accent;
        ctx.shadowBlur = 14;
      }
      ctx.fillStyle = meta.textPrimary;
      for (let i = 0; i < lines.length; i++) {
        ctx.fillText(lines[i], W / 2, startY + i * lineH);
      }
      ctx.shadowBlur = 0;
    } else if (opts.textStyle === "karaoke_underline") {
      // Crisp Mushaf lines + smooth RTL liquid-gold tracking underline
      if (!meta.isLight) {
        ctx.shadowColor = "rgba(0,0,0,0.8)";
        ctx.shadowBlur = 16;
      }
      ctx.fillStyle = meta.textPrimary;
      for (let i = 0; i < lines.length; i++) {
        ctx.fillText(lines[i], W / 2, startY + i * lineH);
      }
      ctx.shadowBlur = 0;
      const activeIdxL = Math.min(lines.length - 1, Math.floor(verseProg * lines.length));
      const lineProg = clamp01(verseProg * lines.length - activeIdxL);
      const lw = ctx.measureText(lines[activeIdxL]).width;
      const uy = startY + activeIdxL * lineH + fontSize * 0.56;
      const uRight = W / 2 + lw / 2;
      ctx.fillStyle = meta.accent;
      ctx.shadowColor = meta.accent;
      ctx.shadowBlur = 12;
      drawRoundedBox(ctx, uRight - lw * lineProg, uy, Math.max(8, lw * lineProg), 4, 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    } else if (opts.textStyle === "floating_cinema_blur") {
      // Reverent cinematic scale-in + subtle top/bottom film letterbox vignette
      const scaleIn = 0.94 + 0.06 * easeOutCubic(clamp01(opts.localT / 0.9));
      ctx.save();
      ctx.translate(W / 2, centerBaseY);
      ctx.scale(scaleIn, scaleIn);
      ctx.translate(-W / 2, -centerBaseY);
      ctx.shadowColor = meta.isLight ? "rgba(0,0,0,0.18)" : meta.accent;
      ctx.shadowBlur = 22;
      ctx.fillStyle = meta.textPrimary;
      for (let i = 0; i < lines.length; i++) {
        ctx.fillText(lines[i], W / 2, startY + i * lineH);
      }
      ctx.restore();
    } else if (opts.textStyle === "mushaf_two_page") {
      // Royal Madinah Mushaf page cartouche with warm parchment-gold double border
      const boxW = Math.min(W - pad * 2.2, maxTextW + 68);
      const boxH = blockH + 86;
      const bx = W / 2 - boxW / 2;
      const by = centerBaseY - boxH / 2;
      drawRoundedBox(ctx, bx, by, boxW, boxH, 24);
      ctx.fillStyle = meta.isLight ? "rgba(255,248,230,0.94)" : "rgba(14,18,30,0.82)";
      ctx.fill();
      ctx.strokeStyle = meta.accent;
      ctx.lineWidth = 3;
      ctx.stroke();
      drawRoundedBox(ctx, bx + 9, by + 9, boxW - 18, boxH - 18, 18);
      ctx.lineWidth = 1.1;
      ctx.stroke();
      ctx.fillStyle = meta.textPrimary;
      for (let i = 0; i < lines.length; i++) {
        ctx.fillText(lines[i], W / 2, startY + i * lineH);
      }
    } else if (opts.textStyle === "cinema_spotlight") {
      // Dramatic radial spotlight centered on the currently recited line
      const activeIdxL = Math.min(lines.length - 1, Math.floor(verseProg * lines.length));
      const spotY = startY + activeIdxL * lineH;
      const spot = ctx.createRadialGradient(W / 2, spotY, 10, W / 2, spotY, maxTextW * 0.65);
      spot.addColorStop(0, meta.accentSoft);
      spot.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = spot;
      ctx.fillRect(0, spotY - lineH * 1.4, W, lineH * 2.8);
      for (let i = 0; i < lines.length; i++) {
        const isAct = i === activeIdxL;
        ctx.save();
        ctx.globalAlpha = baseAlpha * (isAct ? 1 : 0.48);
        if (isAct && !meta.isLight) {
          ctx.shadowColor = meta.accent;
          ctx.shadowBlur = 24;
        }
        ctx.fillStyle = isAct ? meta.textPrimary : meta.textSub;
        ctx.fillText(lines[i], W / 2, startY + i * lineH);
        ctx.restore();
      }
    } else if (opts.textStyle === "golden_3d_emboss") {
      // Multi-layer 3D royal embossed gold calligraphy
      const g3d = ctx.createLinearGradient(0, startY - fontSize, 0, startY + blockH);
      g3d.addColorStop(0, "#fffbeb");
      g3d.addColorStop(0.45, "#f5c76b");
      g3d.addColorStop(1, "#b45309");
      for (let i = 0; i < lines.length; i++) {
        const ly = startY + i * lineH;
        ctx.fillStyle = "rgba(0,0,0,0.72)";
        ctx.fillText(lines[i], W / 2 + 3, ly + 5);
        ctx.fillStyle = meta.isLight ? "#78350f" : g3d;
        ctx.fillText(lines[i], W / 2, ly);
      }
    } else if (opts.textStyle === "soft_typewriter_glow") {
      // Smooth per-line RTL clip-reveal with gliding golden pen-light spark
      const totalL = Math.max(1, lines.length);
      for (let i = 0; i < lines.length; i++) {
        const segStart = i / totalL;
        const segEnd = (i + 1) / totalL;
        const lp = clamp01((verseProg * 1.15 - segStart) / Math.max(0.05, segEnd - segStart));
        if (lp <= 0) continue;
        const lw = ctx.measureText(lines[i]).width;
        const rightEdge = W / 2 + lw / 2 + 12;
        const revealW = (lw + 24) * lp;
        const ly = startY + i * lineH;
        ctx.save();
        ctx.beginPath();
        ctx.rect(rightEdge - revealW, ly - lineH * 0.6, revealW + 10, lineH * 1.2);
        ctx.clip();
        ctx.fillStyle = meta.textPrimary;
        ctx.fillText(lines[i], W / 2, ly);
        ctx.restore();
        if (lp > 0.03 && lp < 0.98) {
          const sparkX = rightEdge - revealW;
          const sp = ctx.createRadialGradient(sparkX, ly, 1, sparkX, ly, 18);
          sp.addColorStop(0, meta.accent);
          sp.addColorStop(1, "rgba(0,0,0,0)");
          ctx.fillStyle = sp;
          ctx.beginPath();
          ctx.arc(sparkX, ly, 18, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else {
      // mushaf_plaque OR cinema_wave
      if (!meta.isLight) {
        ctx.shadowColor = "rgba(0,0,0,0.75)";
        ctx.shadowBlur = 18;
        ctx.shadowOffsetY = 4;
      }
      ctx.fillStyle = meta.textPrimary;
      for (let i = 0; i < lines.length; i++) {
        ctx.fillText(lines[i], W / 2, startY + i * lineH);
      }
      ctx.shadowBlur = 0;
      ctx.shadowOffsetY = 0;
    }

    // STYLE 5: Serene Golden Acoustic Recitation Wave below verse
    if (opts.textStyle === "cinema_wave") {
      const waveY = startY + lines.length * lineH + 14;
      const bars = 27;
      const barW = 5;
      const barGap = 7;
      const totalWaveW = bars * (barW + barGap);
      const wx0 = W / 2 - totalWaveW / 2;
      ctx.fillStyle = meta.accent;
      for (let b = 0; b < bars; b++) {
        const distCenter = 1 - Math.abs(b - (bars - 1) / 2) / ((bars - 1) / 2);
        const hBar =
          6 +
          distCenter *
            24 *
            (0.35 + 0.65 * Math.abs(Math.sin(globalSec * 5.2 + b * 0.55)));
        ctx.globalAlpha = baseAlpha * (0.35 + distCenter * 0.55);
        drawRoundedBox(ctx, wx0 + b * (barW + barGap), waveY - hBar / 2, barW, hBar, 3);
        ctx.fill();
      }
      ctx.globalAlpha = baseAlpha;
    }

    // Optional Authentic Tafsir Al-Muyassar or Sahih International Translation
    if (opts.subText) {
      ctx.direction = opts.subIsRtl ? "rtl" : "ltr";
      const subFontSz = Math.round(Math.min(W, H) * (isWide ? 0.026 : 0.028));
      ctx.font = `600 ${subFontSz}px ${uiFont}`;
      const subLines = wrapLines(ctx, opts.subText, maxTextW * 0.92).slice(0, 4);
      const subBoxH = subLines.length * (subFontSz * 1.5) + 30;
      const subBoxY = Math.min(H * 0.77 - subBoxH / 2, startY + lines.length * lineH + 34);

      drawRoundedBox(ctx, W / 2 - (maxTextW * 0.96) / 2, subBoxY, maxTextW * 0.96, subBoxH, 18);
      ctx.fillStyle = meta.isLight ? "rgba(154,107,31,0.08)" : "rgba(0,0,0,0.46)";
      ctx.fill();
      ctx.strokeStyle = meta.accentSoft;
      ctx.lineWidth = 1.4;
      ctx.stroke();

      ctx.fillStyle = meta.textSub;
      let sy = subBoxY + 15 + (subFontSz * 1.5) / 2;
      for (let i = 0; i < subLines.length; i++) {
        ctx.fillText(subLines[i], W / 2, sy);
        sy += subFontSz * 1.5;
      }

      if (opts.subTextSecond) {
        ctx.direction = "ltr";
        const enFontSz = Math.max(14, Math.round(subFontSz * 0.86));
        ctx.font = `600 ${enFontSz}px ${uiFont}`;
        const enLines = wrapLines(ctx, opts.subTextSecond, maxTextW * 0.9).slice(0, 2);
        const enY0 = subBoxY + subBoxH + 14 + enFontSz * 0.7;
        ctx.fillStyle = meta.textPrimary;
        ctx.globalAlpha = baseAlpha * 0.85;
        for (let k = 0; k < enLines.length; k++) {
          ctx.fillText(enLines[k], W / 2, enY0 + k * (enFontSz * 1.4));
        }
        ctx.globalAlpha = baseAlpha;
      }
    }

    ctx.restore();
  }

  // V78: Real Voice-Reactive Golden Audio Visualizer (Zero Music • Pure Qari Voice!)
  const vizStyle = opts.visualizerStyle || "off";
  if (vizStyle !== "off" && !(opts.introOverlayProgress && opts.introOverlayProgress > 0 && opts.introOverlayProgress < 1)) {
    const vLvl = clamp01(typeof opts.voiceLevel === "number" ? opts.voiceLevel : 0.35 + 0.25 * Math.abs(Math.sin(globalSec * 2.8)));
    const vizY = H - pad - Math.round(Math.min(W, H) * 0.135);
    ctx.save();
    if (vizStyle === "gold_bars") {
      const bars = 29;
      const bw = Math.max(4, Math.round(W * 0.006));
      const gap = Math.max(5, Math.round(W * 0.008));
      const totalW = bars * (bw + gap);
      const x0 = W / 2 - totalW / 2;
      ctx.fillStyle = meta.accent;
      for (let b = 0; b < bars; b++) {
        const centerWeight = 1 - Math.abs(b - (bars - 1) / 2) / ((bars - 1) / 2);
        const harmonic = 0.4 + 0.6 * Math.abs(Math.sin(globalSec * 6.5 + b * 0.65));
        const hBar = 5 + centerWeight * (10 + vLvl * 42) * harmonic;
        ctx.globalAlpha = 0.28 + centerWeight * 0.65;
        drawRoundedBox(ctx, x0 + b * (bw + gap), vizY - hBar / 2, bw, hBar, bw / 2);
        ctx.fill();
      }
    } else if (vizStyle === "silk_ribbon") {
      const spanW = Math.min(W - pad * 4, W * 0.62);
      const x0 = W / 2 - spanW / 2;
      for (let layer = 0; layer < 2; layer++) {
        ctx.beginPath();
        for (let sx = 0; sx <= spanW; sx += 8) {
          const normX = sx / spanW;
          const env = Math.sin(normX * Math.PI);
          const amp = (6 + vLvl * 26) * env * (layer === 0 ? 1 : 0.6);
          const wy = vizY + Math.sin(normX * 14 + globalSec * (4.2 + layer * 1.6)) * amp;
          if (sx === 0) ctx.moveTo(x0 + sx, wy);
          else ctx.lineTo(x0 + sx, wy);
        }
        ctx.strokeStyle = meta.accent;
        ctx.lineWidth = layer === 0 ? 2.8 : 1.5;
        ctx.globalAlpha = layer === 0 ? 0.8 : 0.4;
        ctx.stroke();
      }
    } else if (vizStyle === "halo_ring") {
      const baseR = Math.min(W, H) * (0.28 + vLvl * 0.055);
      ctx.strokeStyle = meta.accent;
      ctx.globalAlpha = 0.16 + vLvl * 0.24;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(W / 2, H * 0.45, baseR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 0.09 + vLvl * 0.14;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(W / 2, H * 0.45, baseR + 18, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  // V78: Optional Majestic Surah Intro Plaque (auto-skips Basmalah on Surah At-Tawbah #9)
  if (typeof opts.introOverlayProgress === "number" && opts.introOverlayProgress > 0 && opts.introOverlayProgress < 1) {
    const ip = opts.introOverlayProgress;
    const cardAlpha = ip < 0.2 ? ip / 0.2 : ip > 0.78 ? (1 - ip) / 0.22 : 1;
    ctx.save();
    ctx.globalAlpha = clamp01(cardAlpha);
    ctx.fillStyle = meta.isLight ? "rgba(251,246,234,0.94)" : "rgba(4,8,18,0.88)";
    ctx.fillRect(pad + 14, pad + 14, W - (pad + 14) * 2, H - (pad + 14) * 2);

    ctx.direction = "rtl";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const sFont = Math.round(Math.min(W, H) * 0.075);
    ctx.font = `700 ${sFont}px ${mushafFont}`;
    ctx.fillStyle = meta.accent;
    if (!meta.isLight) {
      ctx.shadowColor = meta.accent;
      ctx.shadowBlur = 22;
    }
    ctx.fillText(opts.surahNameAr, W / 2, H * 0.42);
    ctx.shadowBlur = 0;

    if (opts.surahNumber !== 9) {
      ctx.font = `700 ${Math.round(Math.min(W, H) * 0.044)}px ${mushafFont}`;
      ctx.fillStyle = meta.textPrimary;
      ctx.fillText("بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ", W / 2, H * 0.52);
    }

    ctx.font = `700 ${Math.round(Math.min(W, H) * 0.032)}px ${uiFont}`;
    ctx.fillStyle = meta.textSub;
    ctx.fillText(`تلاوة خاشعة بصوت القارئ: ${opts.qariNameAr}`, W / 2, H * 0.62);
    ctx.restore();
  }

  // V79: Optional 2.0s Graceful Outro Card (Sadaqah Jariyah & Channel Credit)
  if (typeof opts.outroOverlayProgress === "number" && opts.outroOverlayProgress > 0 && opts.outroOverlayProgress <= 1) {
    const op = opts.outroOverlayProgress;
    const oAlpha = op < 0.25 ? op / 0.25 : 1;
    ctx.save();
    ctx.globalAlpha = clamp01(oAlpha);
    ctx.fillStyle = meta.isLight ? "rgba(251,246,234,0.94)" : "rgba(4,8,18,0.9)";
    ctx.fillRect(pad + 14, pad + 14, W - (pad + 14) * 2, H - (pad + 14) * 2);

    ctx.direction = "rtl";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `700 ${Math.round(Math.min(W, H) * 0.058)}px ${mushafFont}`;
    ctx.fillStyle = meta.accent;
    ctx.fillText(opts.surahNameAr, W / 2, H * 0.40);

    ctx.font = `700 ${Math.round(Math.min(W, H) * 0.034)}px ${uiFont}`;
    ctx.fillStyle = meta.textPrimary;
    ctx.fillText(`بصوت القارئ: ${opts.qariNameAr}`, W / 2, H * 0.49);

    ctx.font = `700 ${Math.round(Math.min(W, H) * 0.03)}px ${uiFont}`;
    ctx.fillStyle = meta.textSub;
    ctx.fillText("شارك التلاوة مع من تحب لتكون صدقة جارية 🤍", W / 2, H * 0.58);

    if (opts.showHandle && opts.channelHandle) {
      ctx.direction = "ltr";
      ctx.font = `800 ${Math.round(Math.min(W, H) * 0.032)}px ${uiFont}`;
      ctx.fillStyle = meta.accent;
      ctx.fillText(opts.channelHandle, W / 2, H * 0.67);
    }
    ctx.restore();
  }

  // Bottom Qari Credit + Optional Brand Handle + Golden Progress Hairline
  ctx.save();
  const footY = H - pad - Math.round(Math.min(W, H) * 0.068);
  ctx.direction = "rtl";
  ctx.font = `700 ${Math.round(Math.min(W, H) * 0.028)}px ${uiFont}`;
  ctx.fillStyle = meta.accent;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(`بصوت القارئ: ${opts.qariNameAr}`, W / 2, footY);

  if (opts.showHandle && opts.channelHandle) {
    ctx.direction = "ltr";
    ctx.font = `700 ${Math.round(Math.min(W, H) * 0.022)}px ${uiFont}`;
    ctx.fillStyle = meta.textSub;
    ctx.globalAlpha = 0.78;
    ctx.fillText(opts.channelHandle, W / 2, footY + Math.round(Math.min(W, H) * 0.038));
    ctx.globalAlpha = 1;
  }

  const barW = W - pad * 4;
  const barY = H - pad - 14;
  ctx.fillStyle = meta.accentSoft;
  drawRoundedBox(ctx, pad * 2, barY, barW, 4, 2);
  ctx.fill();
  ctx.fillStyle = meta.accent;
  drawRoundedBox(ctx, pad * 2, barY, Math.max(4, barW * clamp01(opts.totalProgress)), 4, 2);
  ctx.fill();
  ctx.restore();

  // V80: Cinema Color Grading Overlay (Pure Canvas2D Atmospheric Tint)
  const grade = opts.colorGrade || "natural";
  if (grade !== "natural") {
    ctx.save();
    if (grade === "golden_hour") {
      const gg = ctx.createLinearGradient(0, 0, W, H);
      gg.addColorStop(0, "rgba(245,158,11,0.12)");
      gg.addColorStop(1, "rgba(180,83,9,0.10)");
      ctx.fillStyle = gg;
      ctx.fillRect(0, 0, W, H);
    } else if (grade === "midnight_cinema") {
      const mg = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.25, W / 2, H / 2, Math.max(W, H) * 0.72);
      mg.addColorStop(0, "rgba(15,23,42,0)");
      mg.addColorStop(1, "rgba(2,6,23,0.44)");
      ctx.fillStyle = mg;
      ctx.fillRect(0, 0, W, H);
    } else if (grade === "royal_emerald") {
      const eg = ctx.createLinearGradient(0, 0, 0, H);
      eg.addColorStop(0, "rgba(16,185,129,0.11)");
      eg.addColorStop(1, "rgba(6,78,59,0.14)");
      ctx.fillStyle = eg;
      ctx.fillRect(0, 0, W, H);
    } else if (grade === "vintage_mushaf") {
      ctx.fillStyle = "rgba(161,98,7,0.12)";
      ctx.fillRect(0, 0, W, H);
    }
    ctx.restore();
  }

  // V82: Optional Custom Channel PNG Logo Watermark in Top Corner
  if (opts.customLogoImg && opts.customLogoImg.complete && opts.customLogoImg.naturalWidth > 0) {
    const maxLogo = Math.round(Math.min(W, H) * 0.11);
    const ratio = opts.customLogoImg.naturalWidth / Math.max(1, opts.customLogoImg.naturalHeight);
    const lw = ratio >= 1 ? maxLogo : Math.round(maxLogo * ratio);
    const lh = ratio >= 1 ? Math.round(maxLogo / ratio) : maxLogo;
    ctx.save();
    ctx.globalAlpha = 0.82;
    ctx.drawImage(opts.customLogoImg, W - pad - lw - 18, pad + 18, lw, lh);
    ctx.restore();
  }

  // V80: Optional Cinema Film Letterbox Bars (21:9 Film Look)
  if (opts.cinemaBars) {
    const barH = Math.round(H * 0.055);
    ctx.save();
    ctx.fillStyle = "#000000";
    ctx.fillRect(0, 0, W, barH);
    ctx.fillRect(0, H - barH, W, barH);
    ctx.restore();
  }
}
