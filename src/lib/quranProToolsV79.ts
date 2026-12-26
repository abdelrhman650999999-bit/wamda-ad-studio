// V79: HOLY QURAN LEGENDARY PRO TOOLS
// Favorites Storage • 1-Tap Viral Publish Caption/Hashtags • Layout & Frame Types • 6 Extra Beloved Templates
// 100% Deterministic • ES5-Safe TypeScript • ZERO AI IN QURAN TEXT • ZERO MUSIC

import type { QuranViralTemplateV78 } from "./quranReelsPresetsV78";

export type QuranFrameStyleV79 = "ornate" | "minimal" | "none";
export type QuranTextPosV79 = "top" | "center" | "bottom";

const FAV_QARIS_KEY = "wamda_quran_fav_qaris_v79";

export function loadFavoriteQariIdsV79(): number[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(FAV_QARIS_KEY);
    if (!raw) return [];
    const arr = JSON.parse(raw);
    if (!Array.isArray(arr)) return [];
    const clean: number[] = [];
    for (let i = 0; i < arr.length; i++) {
      const n = Number(arr[i]);
      if (isFinite(n) && n > 0 && clean.indexOf(n) === -1) clean.push(n);
    }
    return clean;
  } catch {
    return [];
  }
}

export function toggleFavoriteQariIdV79(id: number): number[] {
  const cur = loadFavoriteQariIdsV79();
  const idx = cur.indexOf(id);
  const next = idx === -1 ? [id].concat(cur).slice(0, 20) : cur.filter((x) => x !== id);
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(FAV_QARIS_KEY, JSON.stringify(next));
    } catch {
      // ignore storage quota errors
    }
  }
  return next;
}

// 1-Tap Deterministic Viral Publish Caption + Hashtags (TikTok / Reels / YouTube Shorts)
export function buildQuranPublishCaptionV79(opts: {
  surahNameAr: string;
  surahNameEn: string;
  fromAyah: number;
  toAyah: number;
  qariNameAr: string;
  channelHandle: string;
  isFullSurah: boolean;
}): string {
  const rangeAr = opts.isFullSurah
    ? "تلاوة كاملة"
    : opts.fromAyah === opts.toAyah
    ? `الآية ${opts.fromAyah}`
    : `الآيات ${opts.fromAyah} - ${opts.toAyah}`;
  const cleanQariTag = opts.qariNameAr
    .replace(/الشيخ\s*/g, "")
    .trim()
    .replace(/\s+/g, "_");
  const cleanSurahTag = opts.surahNameAr
    .replace(/سُورَةُ|سورة/g, "")
    .replace(/[\u064B-\u065F\u0670]/g, "")
    .trim()
    .replace(/\s+/g, "_");

  const lines = [
    `📖 ${opts.surahNameAr} (${rangeAr})`,
    `🎙️ تلاوة خاشعة بصوت القارئ: ${opts.qariNameAr}`,
    `🤍 شارك التلاوة مع من تحب لتكون صدقة جارية لك وله.`,
    opts.channelHandle ? `✨ ${opts.channelHandle}` : "",
    "",
    `#القرآن_الكريم #تلاوة_خاشعة #راحة_نفسية #قرآن #سورة_${cleanSurahTag} #${cleanQariTag} #Quran #Tilawah`,
  ];
  return lines.filter((l, i) => i === 4 || Boolean(l)).join("\n");
}

// 6 Additional Beloved Emotional Viral Templates (Total 16 with V78!)
export const QURAN_EXTRA_TEMPLATES_V79: QuranViralTemplateV78[] = [
  {
    id: "yusuf_hassan_saleh",
    icon: "🏜️",
    titleAr: "سورة يوسف (راحة وطمأنينة)",
    titleEn: "Surah Yusuf Serenity",
    badgeAr: "حسن صالح",
    badgeEn: "Hassan Saleh",
    surah: 12,
    fromAyah: 86,
    toAyah: 87,
    qariKeyword: "حسن صالح",
    ayahReciterFallback: "ar.alafasy",
    backdropId: "desert_dunes",
    textStyle: "royal_diwani_frame",
    autoMontage: "maghrib_pack",
    visualizer: "gold_bars",
    subMode: "tafsir",
  },
  {
    id: "maryam_sayed_saeed",
    icon: "🕌",
    titleAr: "سورة مريم (خاشعة نادرة)",
    titleEn: "Surah Maryam Classic",
    badgeAr: "السيد سعيد",
    badgeEn: "Al-Sayed Saeed",
    surah: 19,
    fromAyah: 1,
    toAyah: 6,
    qariKeyword: "السيد سعيد",
    ayahReciterFallback: "ar.minshawi",
    backdropId: "candle_mihrab",
    textStyle: "calligraphy_gold_ink",
    autoMontage: "off",
    visualizer: "halo_ring",
    subMode: "tafsir",
  },
  {
    id: "rahman_hazza",
    icon: "🌌",
    titleAr: "سورة الرحمن (تلاوة الشفق)",
    titleEn: "Surah Ar-Rahman Aurora",
    badgeAr: "هزاع البلوشي",
    badgeEn: "Hazza",
    surah: 55,
    fromAyah: 1,
    toAyah: 13,
    qariKeyword: "هزاع البلوشي",
    ayahReciterFallback: "ar.alafasy",
    backdropId: "aurora_sky",
    textStyle: "karaoke_underline",
    autoMontage: "night_pack",
    visualizer: "silk_ribbon",
    subMode: "tafsir",
  },
  {
    id: "qaf_minshawi",
    icon: "⛰️",
    titleAr: "سورة ق (تلاوة خاشعة مهيبة)",
    titleEn: "Surah Qaf Majestic",
    badgeAr: "المنشاوي",
    badgeEn: "Minshawi",
    surah: 50,
    fromAyah: 16,
    toAyah: 22,
    qariKeyword: "المنشاوي",
    ayahReciterFallback: "ar.minshawi",
    backdropId: "misty_mountains",
    textStyle: "floating_cinema_blur",
    autoMontage: "fajr_pack",
    visualizer: "gold_bars",
    subMode: "tafsir",
  },
  {
    id: "nur_dossari",
    icon: "✨",
    titleAr: "الله نور السماوات والأرض",
    titleEn: "Light of the Heavens (An-Nur)",
    badgeAr: "آية النور",
    badgeEn: "Light Verse",
    surah: 24,
    fromAyah: 35,
    toAyah: 35,
    qariKeyword: "ياسر الدوسري",
    ayahReciterFallback: "ar.mahermuaiqly",
    backdropId: "candle_mihrab",
    textStyle: "royal_diwani_frame",
    autoMontage: "off",
    visualizer: "halo_ring",
    subMode: "tafsir",
  },
  {
    id: "taha_islam_sobhi",
    icon: "🌤️",
    titleAr: "رب اشرح لي صدري (طه)",
    titleEn: "Expand My Chest (Ta-Ha)",
    badgeAr: "إسلام صبحي",
    badgeEn: "Islam Sobhi",
    surah: 20,
    fromAyah: 25,
    toAyah: 28,
    qariKeyword: "إسلام صبحي",
    ayahReciterFallback: "ar.alafasy",
    backdropId: "misty_mountains",
    textStyle: "karaoke_underline",
    autoMontage: "fajr_pack",
    visualizer: "silk_ribbon",
    subMode: "tafsir",
  },
];
