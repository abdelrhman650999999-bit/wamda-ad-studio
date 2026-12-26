// V80: HOLY QURAN SUPREME CINEMA TITAN ENGINE
// Cinema Color Grading • 7-Day Quran Channel Planner • Topic Search Chips • Pure Qari Vocal Clarity EQ
// 100% Verified Official APIs • ES5-Safe TypeScript • ZERO AI IN QURAN TEXT • ZERO MUSIC

import type { QuranBackdropIdV77, QuranTextStyleIdV77 } from "./quranMotionEngineV77";
import type { QuranAutoMontageModeV78, QuranVisualizerStyleV78 } from "./quranReelsPresetsV78";

export type QuranColorGradeV80 =
  | "natural"
  | "golden_hour"
  | "midnight_cinema"
  | "royal_emerald"
  | "vintage_mushaf";

export type QuranQualityV80 = "720p" | "1080p";

export const QURAN_COLOR_GRADES_V80: Array<{
  id: QuranColorGradeV80;
  icon: string;
  ar: string;
  en: string;
}> = [
  { id: "natural", icon: "💎", ar: "طبيعي صافي", en: "Pure Natural" },
  { id: "golden_hour", icon: "🌅", ar: "ذهبي دافئ", en: "Golden Hour" },
  { id: "midnight_cinema", icon: "🎬", ar: "سينمائي ليلي", en: "Midnight Film" },
  { id: "royal_emerald", icon: "💚", ar: "زمردي ملكي", en: "Royal Emerald" },
  { id: "vintage_mushaf", icon: "📜", ar: "مخطوطة تراثية", en: "Vintage Parchment" },
];

export const QURAN_TOPIC_CHIPS_V80: Array<{
  query: string;
  icon: string;
  ar: string;
  en: string;
}> = [
  { query: "الصبر", icon: "🕯️", ar: "الصبر", en: "Patience" },
  { query: "الرزق", icon: "✨", ar: "الرزق", en: "Provision" },
  { query: "الرحمة", icon: "🤍", ar: "الرحمة", en: "Mercy" },
  { query: "الوالدين", icon: "🤲", ar: "الوالدين", en: "Parents" },
  { query: "الجنة", icon: "🌿", ar: "الجنة", en: "Paradise" },
  { query: "تطمئن", icon: "🌧️", ar: "الطمأنينة", en: "Peace" },
  { query: "التوبة", icon: "🌙", ar: "التوبة", en: "Repentance" },
  { query: "شفاء", icon: "💚", ar: "الشفاء", en: "Healing" },
];

export interface QuranWeeklyDayV80 {
  dayAr: string;
  dayEn: string;
  themeAr: string;
  themeEn: string;
  surah: number;
  fromAyah: number;
  toAyah: number;
  qariKeyword: string;
  ayahReciterFallback: string;
  backdropId: QuranBackdropIdV77;
  textStyle: QuranTextStyleIdV77;
  autoMontage: QuranAutoMontageModeV78;
  visualizer: QuranVisualizerStyleV78;
  colorGrade: QuranColorGradeV80;
}

export const QURAN_WEEKLY_PLAN_V80: QuranWeeklyDayV80[] = [
  {
    dayAr: "السبت",
    dayEn: "Sat",
    themeAr: "التوكل والرزق",
    themeEn: "Trust & Rizq",
    surah: 65,
    fromAyah: 2,
    toAyah: 3,
    qariKeyword: "المنشاوي",
    ayahReciterFallback: "ar.minshawi",
    backdropId: "makkah_gold",
    textStyle: "calligraphy_gold_ink",
    autoMontage: "fajr_pack",
    visualizer: "gold_bars",
    colorGrade: "golden_hour",
  },
  {
    dayAr: "الأحد",
    dayEn: "Sun",
    themeAr: "سكينة القلب",
    themeEn: "Heart Peace",
    surah: 13,
    fromAyah: 28,
    toAyah: 29,
    qariKeyword: "حسن صالح",
    ayahReciterFallback: "ar.alafasy",
    backdropId: "night_rain",
    textStyle: "word_glow",
    autoMontage: "night_pack",
    visualizer: "silk_ribbon",
    colorGrade: "midnight_cinema",
  },
  {
    dayAr: "الاثنين",
    dayEn: "Mon",
    themeAr: "جبر الخواطر",
    themeEn: "Ad-Duha",
    surah: 93,
    fromAyah: 1,
    toAyah: 11,
    qariKeyword: "إسلام صبحي",
    ayahReciterFallback: "ar.alafasy",
    backdropId: "fajr_clouds",
    textStyle: "golden_silk",
    autoMontage: "fajr_pack",
    visualizer: "silk_ribbon",
    colorGrade: "golden_hour",
  },
  {
    dayAr: "الثلاثاء",
    dayEn: "Tue",
    themeAr: "بشارة الصابرين",
    themeEn: "Patience",
    surah: 2,
    fromAyah: 155,
    toAyah: 157,
    qariKeyword: "هزاع البلوشي",
    ayahReciterFallback: "ar.alafasy",
    backdropId: "misty_mountains",
    textStyle: "karaoke_underline",
    autoMontage: "maghrib_pack",
    visualizer: "gold_bars",
    colorGrade: "natural",
  },
  {
    dayAr: "الأربعاء",
    dayEn: "Wed",
    themeAr: "دعاء الفرج",
    themeEn: "Dua Relief",
    surah: 21,
    fromAyah: 87,
    toAyah: 88,
    qariKeyword: "حسن صالح",
    ayahReciterFallback: "ar.husary",
    backdropId: "moonlit_ocean",
    textStyle: "neon_emerald_glow",
    autoMontage: "night_pack",
    visualizer: "halo_ring",
    colorGrade: "royal_emerald",
  },
  {
    dayAr: "الخميس",
    dayEn: "Thu",
    themeAr: "خواتيم البقرة",
    themeEn: "Protection",
    surah: 2,
    fromAyah: 285,
    toAyah: 286,
    qariKeyword: "ياسر الدوسري",
    ayahReciterFallback: "ar.mahermuaiqly",
    backdropId: "starry_night",
    textStyle: "floating_cinema_blur",
    autoMontage: "night_pack",
    visualizer: "gold_bars",
    colorGrade: "midnight_cinema",
  },
  {
    dayAr: "الجمعة",
    dayEn: "Fri",
    themeAr: "نور الكهف",
    themeEn: "Friday Light",
    surah: 18,
    fromAyah: 1,
    toAyah: 10,
    qariKeyword: "السيد سعيد",
    ayahReciterFallback: "ar.abdulbasitmurattal",
    backdropId: "candle_mihrab",
    textStyle: "royal_diwani_frame",
    autoMontage: "off",
    visualizer: "halo_ring",
    colorGrade: "golden_hour",
  },
];

// Gentle Studio Vocal Clarity Mastering for Classic & Modern Qari Recordings
// 100% Pure Qari Voice ONLY — ZERO Music, ZERO Synthetic SFX, ZERO Reverb Distortion
export async function enhanceQariVoiceBufferV80(src: AudioBuffer): Promise<AudioBuffer> {
  try {
    const OfflineCtor =
      window.OfflineAudioContext ||
      (window as unknown as { webkitOfflineAudioContext: typeof OfflineAudioContext })
        .webkitOfflineAudioContext;
    if (!OfflineCtor) return src;
    const off = new OfflineCtor(src.numberOfChannels, src.length, src.sampleRate);
    const source = off.createBufferSource();
    source.buffer = src;

    // Subtle 75Hz high-pass to clean tape rumble from archival recordings
    const hp = off.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 75;

    // Gentle +2.2dB clarity presence around 3.2kHz for crisp Tajweed articulation
    const presence = off.createBiquadFilter();
    presence.type = "peaking";
    presence.frequency.value = 3200;
    presence.Q.value = 1.1;
    presence.gain.value = 2.2;

    // Soft transparent dynamics leveling so quiet recitations stay rich and clear
    const comp = off.createDynamicsCompressor();
    comp.threshold.value = -18;
    comp.knee.value = 18;
    comp.ratio.value = 2.2;
    comp.attack.value = 0.015;
    comp.release.value = 0.22;

    source.connect(hp);
    hp.connect(presence);
    presence.connect(comp);
    comp.connect(off.destination);
    source.start(0);

    return await off.startRendering();
  } catch {
    return src;
  }
}
