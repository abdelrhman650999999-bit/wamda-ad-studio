// V83: HOLY QURAN INFINITY EMPIRE MAX ENGINE
// Cinema Camera Motion • Daily Blessed Inspiration Picker • Verified Uthmani Copy Formatter
// 100% Verified Official Mushaf • ES5-Safe TypeScript • ZERO AI IN QURAN TEXT • ZERO MUSIC

import { toArabicIndicDigitsV76 } from "./quranCatalogV76";
import type { QuranBackdropIdV77, QuranTextStyleIdV77 } from "./quranMotionEngineV77";
import type { QuranColorGradeV80 } from "./quranSupremeV80";

export type QuranCameraMotionV83 = "static" | "slow_zoom_in" | "gentle_drift";

export const QURAN_CAMERA_MOTIONS_V83: Array<{
  id: QuranCameraMotionV83;
  icon: string;
  ar: string;
  en: string;
}> = [
  { id: "slow_zoom_in", icon: "🎥", ar: "تقريب سينمائي ناعم", en: "Slow Cinema Zoom" },
  { id: "gentle_drift", icon: "🌊", ar: "انسياب كاميرا جانبي", en: "Gentle Drift Pan" },
  { id: "static", icon: "🎯", ar: "ثابت هادئ", en: "Still Camera" },
];

export interface QuranInspirationPickV83 {
  surah: number;
  fromAyah: number;
  toAyah: number;
  qariKeyword: string;
  backdropId: QuranBackdropIdV77;
  textStyle: QuranTextStyleIdV77;
  colorGrade: QuranColorGradeV80;
}

export const QURAN_DAILY_INSPIRATIONS_V83: QuranInspirationPickV83[] = [
  { surah: 94, fromAyah: 1, toAyah: 8, qariKeyword: "هزاع البلوشي", backdropId: "fajr_clouds", textStyle: "golden_silk", colorGrade: "golden_hour" },
  { surah: 13, fromAyah: 28, toAyah: 29, qariKeyword: "حسن صالح", backdropId: "snowy_night", textStyle: "word_glow", colorGrade: "midnight_cinema" },
  { surah: 65, fromAyah: 2, toAyah: 3, qariKeyword: "المنشاوي", backdropId: "aqsa_golden_dome", textStyle: "golden_3d_emboss", colorGrade: "golden_hour" },
  { surah: 2, fromAyah: 186, toAyah: 186, qariKeyword: "السيد سعيد", backdropId: "midnight_crescent", textStyle: "soft_typewriter_glow", colorGrade: "natural" },
  { surah: 39, fromAyah: 53, toAyah: 54, qariKeyword: "إسلام صبحي", backdropId: "waterfall_mist", textStyle: "cinema_spotlight", colorGrade: "royal_emerald" },
  { surah: 93, fromAyah: 1, toAyah: 11, qariKeyword: "ياسر الدوسري", backdropId: "sunset_sea", textStyle: "calligraphy_gold_ink", colorGrade: "golden_hour" },
  { surah: 55, fromAyah: 1, toAyah: 13, qariKeyword: "رعد", backdropId: "aurora_sky", textStyle: "karaoke_underline", colorGrade: "natural" },
  { surah: 24, fromAyah: 35, toAyah: 35, qariKeyword: "عبدالباسط", backdropId: "royal_marble_gold", textStyle: "mushaf_two_page", colorGrade: "natural" },
  { surah: 19, fromAyah: 1, toAyah: 6, qariKeyword: "السيد سعيد", backdropId: "candle_mihrab", textStyle: "royal_diwani_frame", colorGrade: "vintage_mushaf" },
  { surah: 12, fromAyah: 86, toAyah: 87, qariKeyword: "حسن صالح", backdropId: "desert_dunes", textStyle: "floating_cinema_blur", colorGrade: "golden_hour" },
  { surah: 67, fromAyah: 1, toAyah: 5, qariKeyword: "هزاع البلوشي", backdropId: "crystal_galaxy", textStyle: "neon_emerald_glow", colorGrade: "midnight_cinema" },
  { surah: 3, fromAyah: 173, toAyah: 174, qariKeyword: "المنشاوي", backdropId: "deep_emerald_velvet", textStyle: "golden_3d_emboss", colorGrade: "royal_emerald" },
];

// Format exact verified Uthmani verses (+ optional Tafsir) for Telegram / WhatsApp / X sharing
export function formatVerifiedVersesForCopyV83(opts: {
  surahNameAr: string;
  qariNameAr: string;
  verses: Array<{ numberInSurah: number; textUthmani: string; tafsirMuyassar: string }>;
  includeTafsir: boolean;
  channelHandle: string;
}): string {
  const lines: string[] = [`📖 ${opts.surahNameAr}`, ""];
  const ayahJoin: string[] = [];
  for (let i = 0; i < opts.verses.length; i++) {
    const v = opts.verses[i];
    ayahJoin.push(v.numberInSurah === 0 ? `${v.textUthmani}\n` : `${v.textUthmani} ﴿${toArabicIndicDigitsV76(v.numberInSurah)}﴾`);
  }
  lines.push(ayahJoin.join(" "));
  if (opts.includeTafsir && opts.verses.length > 0 && opts.verses.length <= 10) {
    lines.push("");
    lines.push("💡 التفسير الميسر:");
    for (let i = 0; i < opts.verses.length; i++) {
      if (opts.verses[i].tafsirMuyassar) {
        lines.push(`• (${opts.verses[i].numberInSurah}) ${opts.verses[i].tafsirMuyassar}`);
      }
    }
  }
  lines.push("");
  lines.push(`🎙️ القارئ: ${opts.qariNameAr}`);
  if (opts.channelHandle) lines.push(`✨ ${opts.channelHandle}`);
  return lines.join("\n");
}
