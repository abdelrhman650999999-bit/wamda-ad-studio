// V82: HOLY QURAN COSMOS ULTRA STUDIO ENGINE
// Verified Ruqyah & Protection Sets • Timed .SRT Subtitle Exporter • ES5-Safe • ZERO AI • ZERO MUSIC

export interface QuranRuqyahSetV82 {
  id: string;
  icon: string;
  titleAr: string;
  titleEn: string;
  surah: number;
  fromAyah: number;
  toAyah: number;
}

// 8 Authentic Quranic Protection & Ruqyah Sets (Exact Mushaf Coordinates)
export const QURAN_RUQYAH_SETS_V82: QuranRuqyahSetV82[] = [
  { id: "fatiha_ruqyah", icon: "📖", titleAr: "سورة الفاتحة (الشافية)", titleEn: "Al-Fatihah (1-7)", surah: 1, fromAyah: 1, toAyah: 7 },
  { id: "kursi_protect", icon: "🛡️", titleAr: "آية الكرسي (التحصين)", titleEn: "Ayat Al-Kursi (2:255)", surah: 2, fromAyah: 255, toAyah: 255 },
  { id: "baqarah_end", icon: "🌌", titleAr: "خواتيم البقرة (الكافية)", titleEn: "Al-Baqarah (285-286)", surah: 2, fromAyah: 285, toAyah: 286 },
  { id: "ikhlas_full", icon: "✨", titleAr: "سورة الإخلاص (ثلث القرآن)", titleEn: "Al-Ikhlas (1-4)", surah: 112, fromAyah: 1, toAyah: 4 },
  { id: "falaq_full", icon: "🌅", titleAr: "سورة الفلق (التعوذ)", titleEn: "Al-Falaq (1-5)", surah: 113, fromAyah: 1, toAyah: 5 },
  { id: "nas_full", icon: "🤍", titleAr: "سورة الناس (التحصين)", titleEn: "An-Nas (1-6)", surah: 114, fromAyah: 1, toAyah: 6 },
  { id: "sakinah_fath", icon: "🕊️", titleAr: "آية السكينة (الفتح)", titleEn: "Al-Fath (4)", surah: 48, fromAyah: 4, toAyah: 4 },
  { id: "shifa_isra", icon: "💚", titleAr: "وننزل من القرآن شفاء", titleEn: "Al-Isra (82)", surah: 17, fromAyah: 82, toAyah: 82 },
];

function formatSrtTime(sec: number): string {
  const s = Math.max(0, sec);
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = Math.floor(s % 60);
  const ms = Math.floor((s - Math.floor(s)) * 1000);
  const p2 = (n: number) => String(n).padStart(2, "0");
  const p3 = (n: number) => String(n).padStart(3, "0");
  return `${p2(hrs)}:${p2(mins)}:${p2(secs)},${p3(ms)}`;
}

// Generate a valid UTF-8 .SRT subtitle file for YouTube / CapCut / Premiere
export function buildQuranSrtFileV82(opts: {
  verses: Array<{
    numberInSurah: number;
    textUthmani: string;
    tafsirMuyassar: string;
    translationEn: string;
  }>;
  includeSub: "none" | "tafsir" | "english" | "both";
  introOffsetSec?: number;
}): string {
  const blocks: string[] = [];
  let cursor = Math.max(0, opts.introOffsetSec || 0);

  for (let i = 0; i < opts.verses.length; i++) {
    const v = opts.verses[i];
    const wordCount = Math.max(3, v.textUthmani.split(/\s+/).length);
    const dur = Math.max(3.0, Math.min(18.0, Number((wordCount * 0.62).toFixed(2))));
    const startStr = formatSrtTime(cursor);
    const endStr = formatSrtTime(cursor + dur - 0.08);
    cursor += dur;

    const lines: string[] = [v.numberInSurah === 0 ? v.textUthmani : `${v.textUthmani} (${v.numberInSurah})`];
    if ((opts.includeSub === "tafsir" || opts.includeSub === "both") && v.tafsirMuyassar) {
      lines.push(v.tafsirMuyassar);
    }
    if ((opts.includeSub === "english" || opts.includeSub === "both") && v.translationEn) {
      lines.push(v.translationEn);
    }
    blocks.push(`${i + 1}\n${startStr} --> ${endStr}\n${lines.join("\n")}`);
  }
  return blocks.join("\n\n") + "\n";
}
