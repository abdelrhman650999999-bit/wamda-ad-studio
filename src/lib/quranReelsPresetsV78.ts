// V78: HOLY QURAN VIRAL REELS TEMPLATES, AUTO-MONTAGE PACKS & REAL VOICE ENVELOPE ENGINE
// 100% Verified Surah/Ayah Ranges • ES5-Safe TypeScript • ZERO AI TEXT • ZERO MUSIC

import type { QuranBackdropIdV77, QuranTextStyleIdV77 } from "./quranMotionEngineV77";

export type QuranAutoMontageModeV78 = "off" | "fajr_pack" | "maghrib_pack" | "night_pack";
export type QuranVisualizerStyleV78 = "off" | "gold_bars" | "silk_ribbon" | "halo_ring";

export interface QuranViralTemplateV78 {
  id: string;
  icon: string;
  titleAr: string;
  titleEn: string;
  badgeAr: string;
  badgeEn: string;
  surah: number;
  fromAyah: number;
  toAyah: number;
  qariKeyword: string;
  ayahReciterFallback: string;
  backdropId: QuranBackdropIdV77;
  textStyle: QuranTextStyleIdV77;
  autoMontage: QuranAutoMontageModeV78;
  visualizer: QuranVisualizerStyleV78;
  subMode: "tafsir" | "english" | "none";
}

export const QURAN_VIRAL_TEMPLATES_V78: QuranViralTemplateV78[] = [
  {
    id: "tranquility_raad",
    icon: "🌧️",
    titleAr: "سكينة القلب والاطمئنان",
    titleEn: "Peace of the Heart",
    badgeAr: "الأكثر انتشاراً",
    badgeEn: "Most Viral",
    surah: 13,
    fromAyah: 28,
    toAyah: 29,
    qariKeyword: "حسن صالح",
    ayahReciterFallback: "ar.alafasy",
    backdropId: "night_rain",
    textStyle: "word_glow",
    autoMontage: "night_pack",
    visualizer: "gold_bars",
    subMode: "tafsir",
  },
  {
    id: "fajr_inshirah",
    icon: "🌅",
    titleAr: "انشراح الصدر (تلاوة الفجر)",
    titleEn: "Fajr Relief (Al-Inshirah)",
    badgeAr: "ريلز الفجر",
    badgeEn: "Fajr Reel",
    surah: 94,
    fromAyah: 1,
    toAyah: 8,
    qariKeyword: "هزاع البلوشي",
    ayahReciterFallback: "ar.alafasy",
    backdropId: "fajr_clouds",
    textStyle: "golden_silk",
    autoMontage: "fajr_pack",
    visualizer: "silk_ribbon",
    subMode: "tafsir",
  },
  {
    id: "rizq_talaq",
    icon: "✨",
    titleAr: "آيات الفرج والرزق",
    titleEn: "Verses of Relief & Provision",
    badgeAr: "مؤثر جداً",
    badgeEn: "Heartfelt",
    surah: 65,
    fromAyah: 2,
    toAyah: 3,
    qariKeyword: "المنشاوي",
    ayahReciterFallback: "ar.minshawi",
    backdropId: "makkah_gold",
    textStyle: "line_illuminated",
    autoMontage: "off",
    visualizer: "gold_bars",
    subMode: "tafsir",
  },
  {
    id: "ayat_alkursi_royal",
    icon: "🕋",
    titleAr: "آية الكرسي الملكية",
    titleEn: "Royal Ayat Al-Kursi",
    badgeAr: "فخم للغاية",
    badgeEn: "Royal",
    surah: 2,
    fromAyah: 255,
    toAyah: 255,
    qariKeyword: "السيد سعيد",
    ayahReciterFallback: "ar.abdulbasitmurattal",
    backdropId: "kaaba_silk",
    textStyle: "mushaf_plaque",
    autoMontage: "off",
    visualizer: "halo_ring",
    subMode: "none",
  },
  {
    id: "duha_comfort",
    icon: "🌤️",
    titleAr: "سورة الضحى (جبر الخواطر)",
    titleEn: "Surah Ad-Duha Comfort",
    badgeAr: "جبر خواطر",
    badgeEn: "Comfort",
    surah: 93,
    fromAyah: 1,
    toAyah: 11,
    qariKeyword: "إسلام صبحي",
    ayahReciterFallback: "ar.alafasy",
    backdropId: "fajr_clouds",
    textStyle: "calligraphy_gold_ink",
    autoMontage: "fajr_pack",
    visualizer: "silk_ribbon",
    subMode: "tafsir",
  },
  {
    id: "sleep_baqarah",
    icon: "🌌",
    titleAr: "خواتيم البقرة (قبل النوم)",
    titleEn: "Night Protection (Al-Baqarah)",
    badgeAr: "قبل النوم",
    badgeEn: "Bedtime",
    surah: 2,
    fromAyah: 285,
    toAyah: 286,
    qariKeyword: "ياسر الدوسري",
    ayahReciterFallback: "ar.mahermuaiqly",
    backdropId: "starry_night",
    textStyle: "golden_silk",
    autoMontage: "night_pack",
    visualizer: "gold_bars",
    subMode: "tafsir",
  },
  {
    id: "mulk_ocean",
    icon: "🌊",
    titleAr: "سورة الملك (المنجية)",
    titleEn: "Surah Al-Mulk Opening",
    badgeAr: "تلاوة خاشعة",
    badgeEn: "Serene",
    surah: 67,
    fromAyah: 1,
    toAyah: 5,
    qariKeyword: "رعد",
    ayahReciterFallback: "ar.alafasy",
    backdropId: "moonlit_ocean",
    textStyle: "neon_emerald_glow",
    autoMontage: "maghrib_pack",
    visualizer: "gold_bars",
    subMode: "tafsir",
  },
  {
    id: "jumuah_kahf",
    icon: "🕌",
    titleAr: "نور يوم الجمعة (الكهف)",
    titleEn: "Friday Light (Al-Kahf)",
    badgeAr: "يوم الجمعة",
    badgeEn: "Friday",
    surah: 18,
    fromAyah: 1,
    toAyah: 10,
    qariKeyword: "عبدالباسط",
    ayahReciterFallback: "ar.abdulbasitmurattal",
    backdropId: "madinah_arabesque",
    textStyle: "mushaf_plaque",
    autoMontage: "off",
    visualizer: "halo_ring",
    subMode: "tafsir",
  },
  {
    id: "patience_baqarah",
    icon: "🕯️",
    titleAr: "وبشّر الصابرين",
    titleEn: "Glad Tidings to the Patient",
    badgeAr: "قصير مؤثر",
    badgeEn: "Short Reel",
    surah: 2,
    fromAyah: 155,
    toAyah: 157,
    qariKeyword: "هزاع البلوشي",
    ayahReciterFallback: "ar.minshawi",
    backdropId: "night_rain",
    textStyle: "line_illuminated",
    autoMontage: "night_pack",
    visualizer: "silk_ribbon",
    subMode: "tafsir",
  },
  {
    id: "yunus_dua",
    icon: "🌙",
    titleAr: "دعاء يونس والنجاة من الغم",
    titleEn: "Dua of Prophet Yunus",
    badgeAr: "دعاء مستجاب",
    badgeEn: "Dua Reel",
    surah: 21,
    fromAyah: 87,
    toAyah: 88,
    qariKeyword: "حسن صالح",
    ayahReciterFallback: "ar.husary",
    backdropId: "moonlit_ocean",
    textStyle: "word_glow",
    autoMontage: "maghrib_pack",
    visualizer: "gold_bars",
    subMode: "tafsir",
  },
];

export const AUTO_MONTAGE_PACKS_V78: Array<{
  id: QuranAutoMontageModeV78;
  icon: string;
  ar: string;
  en: string;
  sequence: QuranBackdropIdV77[];
}> = [
  {
    id: "off",
    icon: "🎯",
    ar: "خلفية واحدة ثابتة",
    en: "Single Backdrop",
    sequence: [],
  },
  {
    id: "fajr_pack",
    icon: "🌅",
    ar: "مونتاج الفجر التلقائي",
    en: "Fajr Auto-Montage",
    sequence: ["starry_night", "fajr_clouds", "makkah_gold"],
  },
  {
    id: "maghrib_pack",
    icon: "🌇",
    ar: "مونتاج المغرب التلقائي",
    en: "Maghrib Auto-Montage",
    sequence: ["fajr_clouds", "moonlit_ocean", "madinah_arabesque"],
  },
  {
    id: "night_pack",
    icon: "🌌",
    ar: "مونتاج قيام الليل",
    en: "Night Auto-Montage",
    sequence: ["starry_night", "night_rain", "kaaba_silk"],
  },
];

export const QURAN_VISUALIZER_STYLES_V78: Array<{
  id: QuranVisualizerStyleV78;
  icon: string;
  ar: string;
  en: string;
}> = [
  { id: "gold_bars", icon: "〰️", ar: "أعمدة ذهبية متفاعلة", en: "Golden Voice Bars" },
  { id: "silk_ribbon", icon: "🌊", ar: "شريط صوتي حريري", en: "Silk Audio Wave" },
  { id: "halo_ring", icon: "✨", ar: "هالة نور مع الصوت", en: "Luminous Halo" },
  { id: "off", icon: "🔕", ar: "بدون مؤشر صوتي", en: "No Visualizer" },
];

// Pick active backdrop from Auto-Montage sequence based on video progress
export function resolveMontageBackdropV78(
  baseBackdrop: QuranBackdropIdV77,
  montageMode: QuranAutoMontageModeV78,
  totalProgress: number
): QuranBackdropIdV77 {
  if (montageMode === "off") return baseBackdrop;
  for (let i = 0; i < AUTO_MONTAGE_PACKS_V78.length; i++) {
    const pack = AUTO_MONTAGE_PACKS_V78[i];
    if (pack.id === montageMode && pack.sequence.length > 0) {
      const p = totalProgress < 0 ? 0 : totalProgress > 0.999 ? 0.999 : totalProgress;
      const idx = Math.floor(p * pack.sequence.length);
      return pack.sequence[Math.min(pack.sequence.length - 1, idx)];
    }
  }
  return baseBackdrop;
}

// Compute real per-frame RMS voice envelope [0..1] from decoded Qari AudioBuffers (ES5-safe)
export function computeAudioEnvelopeV78(
  voiceClips: Array<{ buf: AudioBuffer; startSec: number }>,
  totalDurSec: number,
  fps = 25
): Float32Array {
  const totalFrames = Math.max(1, Math.ceil(totalDurSec * fps));
  const env = new Float32Array(totalFrames);

  for (let c = 0; c < voiceClips.length; c++) {
    const clip = voiceClips[c];
    const buf = clip.buf;
    if (!buf || buf.length === 0) continue;
    const sr = buf.sampleRate;
    const ch0 = buf.getChannelData(0);
    const clipStartFrame = Math.max(0, Math.floor(clip.startSec * fps));
    const clipFrames = Math.ceil(buf.duration * fps);
    const samplesPerFrame = Math.max(1, Math.floor(sr / fps));

    for (let f = 0; f < clipFrames; f++) {
      const globalF = clipStartFrame + f;
      if (globalF >= totalFrames) break;
      const s0 = f * samplesPerFrame;
      const s1 = Math.min(ch0.length, s0 + samplesPerFrame);
      let sumSq = 0;
      const step = Math.max(1, Math.floor((s1 - s0) / 120));
      let count = 0;
      for (let s = s0; s < s1; s += step) {
        const v = ch0[s];
        sumSq += v * v;
        count++;
      }
      const rms = count > 0 ? Math.sqrt(sumSq / count) : 0;
      const norm = Math.min(1, rms * 4.2);
      if (norm > env[globalF]) env[globalF] = norm;
    }
  }

  // Smooth envelope gently so transitions feel reverent and silky
  for (let i = 1; i < totalFrames; i++) {
    env[i] = env[i - 1] * 0.55 + env[i] * 0.45;
  }
  return env;
}
