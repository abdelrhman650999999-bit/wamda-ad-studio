// V84: HOLY QURAN UNRIVALED CROWN ENGINE
// Ambient Particle Overlays • After-Effects Verse Transitions • Royal Accent Palettes • Recent Projects History
// ES5-Safe TypeScript • ZERO AI IN QURAN TEXT • ZERO MUSIC

import type { QuranBackdropIdV77, QuranTextStyleIdV77 } from "./quranMotionEngineV77";
import type { QuranColorGradeV80 } from "./quranSupremeV80";

export type QuranOverlayEffectV84 = "none" | "gold_dust" | "soft_rain" | "snow_drift" | "light_beams";
export type QuranTextTransitionV84 = "fade" | "rise_up" | "zoom_bloom" | "rtl_slide";
export type QuranAccentOverrideV84 =
  | "auto"
  | "royal_gold"
  | "emerald_pearl"
  | "sky_silver"
  | "ivory_bronze"
  | "pure_white";

export const QURAN_OVERLAY_EFFECTS_V84: Array<{
  id: QuranOverlayEffectV84;
  icon: string;
  ar: string;
  en: string;
}> = [
  { id: "none", icon: "⭕", ar: "بدون طبقة إضافية", en: "No Overlay" },
  { id: "gold_dust", icon: "✨", ar: "ذرات نور ذهبية", en: "Rising Gold Dust" },
  { id: "light_beams", icon: "☀️", ar: "أشعة نور نازلة", en: "Heavenly Light Beams" },
  { id: "soft_rain", icon: "🌧️", ar: "مطر ناعم فوق الفيديو", en: "Soft Cinema Rain" },
  { id: "snow_drift", icon: "❄️", ar: "ثلج هادئ متساقط", en: "Gentle Snowfall" },
];

export const QURAN_TRANSITIONS_V84: Array<{
  id: QuranTextTransitionV84;
  icon: string;
  ar: string;
  en: string;
}> = [
  { id: "rise_up", icon: "⬆️", ar: "صعود حريري", en: "Silk Rise" },
  { id: "zoom_bloom", icon: "🔍", ar: "تكبير سينمائي", en: "Cinema Zoom" },
  { id: "rtl_slide", icon: "⬅️", ar: "انزلاق عربي ناعم", en: "RTL Glide" },
  { id: "fade", icon: "✨", ar: "تلاشي هادئ", en: "Soft Fade" },
];

export const QURAN_ACCENT_PALETTES_V84: Array<{
  id: QuranAccentOverrideV84;
  icon: string;
  ar: string;
  en: string;
  accent?: string;
  textPrimary?: string;
}> = [
  { id: "auto", icon: "🎨", ar: "تلقائي", en: "Auto" },
  { id: "royal_gold", icon: "👑", ar: "ذهبي ملكي", en: "Royal Gold", accent: "#f5c76b", textPrimary: "#ffffff" },
  { id: "emerald_pearl", icon: "💚", ar: "لؤلؤي وزمردي", en: "Emerald Pearl", accent: "#34d399", textPrimary: "#f0fdf4" },
  { id: "sky_silver", icon: "💎", ar: "فضي وسماوي", en: "Sky Silver", accent: "#7dd3fc", textPrimary: "#f8fafc" },
  { id: "ivory_bronze", icon: "📜", ar: "عاجي وبرونزي", en: "Ivory Bronze", accent: "#d97706", textPrimary: "#fef3c7" },
  { id: "pure_white", icon: "🤍", ar: "أبيض ساطع نقي", en: "Pure White", accent: "#e2e8f0", textPrimary: "#ffffff" },
];

export function resolveAccentPaletteV84(id: QuranAccentOverrideV84 | undefined): {
  accent?: string;
  textPrimary?: string;
} {
  if (!id || id === "auto") return {};
  for (let i = 0; i < QURAN_ACCENT_PALETTES_V84.length; i++) {
    if (QURAN_ACCENT_PALETTES_V84[i].id === id) {
      return {
        accent: QURAN_ACCENT_PALETTES_V84[i].accent,
        textPrimary: QURAN_ACCENT_PALETTES_V84[i].textPrimary,
      };
    }
  }
  return {};
}

export interface QuranProjectRecordV84 {
  id: string;
  ts: number;
  surah: number;
  surahNameAr: string;
  fromAyah: number;
  toAyah: number;
  qariNameAr: string;
  backdropId: QuranBackdropIdV77;
  textStyle: QuranTextStyleIdV77;
  colorGrade: QuranColorGradeV80;
}

const RECENT_PROJECTS_KEY = "wamda_quran_recent_projects_v84";

export function loadRecentQuranProjectsV84(): QuranProjectRecordV84[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(RECENT_PROJECTS_KEY);
    if (!raw) return [];
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? (arr as QuranProjectRecordV84[]).slice(0, 12) : [];
  } catch {
    return [];
  }
}

export function saveRecentQuranProjectV84(rec: QuranProjectRecordV84): QuranProjectRecordV84[] {
  const cur = loadRecentQuranProjectsV84();
  const next = [rec].concat(cur.filter((x) => x.id !== rec.id)).slice(0, 12);
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(RECENT_PROJECTS_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  }
  return next;
}
