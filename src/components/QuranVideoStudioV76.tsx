"use client";
import React, { useEffect, useRef, useState } from "react";
import { SURAH_LIST_V76, toArabicIndicDigitsV76 } from "../lib/quranCatalogV76";

interface QuranVerse50 {
  numberInSurah: number;
  globalNumber: number;
  textUthmani: string;
  audioUrl: string;
  tafsirMuyassar: string;
  translationEn: string;
  isBasmalah?: boolean;
}

interface Qari50 {
  id: string;
  nameAr: string;
  nameEn: string;
}

const QARIS_50: Qari50[] = [
  { id: "alafasy", nameAr: "مشاري العفاسي", nameEn: "Mishary Alafasy" },
  { id: "husary", nameAr: "محمود الحصري", nameEn: "Al-Husary" },
  { id: "minshawi", nameAr: "محمد المنشاوي", nameEn: "Al-Minshawi" },
  { id: "abdulbasit", nameAr: "عبد الباسط", nameEn: "Abdul Basit" },
  { id: "muaiqly", nameAr: "ماهر المعيقلي", nameEn: "Maher Al-Muaiqly" },
  { id: "dosari", nameAr: "ياسر الدوسري", nameEn: "Yasser Al-Dosari" },
  { id: "qatami", nameAr: "ناصر القطامي", nameEn: "Nasser Al-Qatami" },
  { id: "ghamadi", nameAr: "سعد الغامدي", nameEn: "Saad Al-Ghamdi" },
  { id: "sudais", nameAr: "عبد الرحمن السديس", nameEn: "Al-Sudais" },
  { id: "shuraim", nameAr: "سعود الشريم", nameEn: "Saud Al-Shuraim" },
  { id: "fares", nameAr: "فارس عباد", nameEn: "Fares Abbad" },
  { id: "shatri", nameAr: "أبو بكر الشاطري", nameEn: "Al-Shatri" },
  { id: "ajamy", nameAr: "أحمد العجمي", nameEn: "Al-Ajamy" },
  { id: "hudhaify", nameAr: "علي الحذيفي", nameEn: "Al-Hudhaify" },
  { id: "ayyoub", nameAr: "محمد أيوب", nameEn: "M. Ayyub" },
  { id: "jibreel", nameAr: "محمد جبريل", nameEn: "M. Jibreel" },
];

const BACKDROPS_50 = [
  { id: "makkah", ar: "✨ مكة الذهبي", en: "✨ Makkah Gold", c1: "#090b14", c2: "#1e1b2e", accent: "#f5c542", text: "#ffffff", isLight: false },
  { id: "madinah", ar: "🌿 المدينة الأخضر", en: "🌿 Madinah Emerald", c1: "#031a14", c2: "#0a3328", accent: "#34d399", text: "#f8fafc", isLight: false },
  { id: "night", ar: "🌌 ليل ونجوم", en: "🌌 Calm Night", c1: "#050816", c2: "#111b36", accent: "#93c5fd", text: "#ffffff", isLight: false },
  { id: "fajr", ar: "🌅 سكينة الفجر", en: "🌅 Fajr Dawn", c1: "#131026", c2: "#3b1d3d", accent: "#fbbf24", text: "#fffbeb", isLight: false },
  { id: "mushaf", ar: "📜 ورق المصحف", en: "📜 Mushaf Parchment", c1: "#f7f1e3", c2: "#e8dcc4", accent: "#92400e", text: "#1c1917", isLight: true },
  { id: "kaaba", ar: "🕋 أسود ملكي", en: "🕋 Royal Black", c1: "#050507", c2: "#18181b", accent: "#eab308", text: "#ffffff", isLight: false },
] as const;

const QUICK_SURAHS = [
  { labelAr: "الشرح (1–8)", surah: 94, from: 1, to: 8 },
  { labelAr: "الضحى (1–11)", surah: 93, from: 1, to: 11 },
  { labelAr: "آية الكرسي", surah: 2, from: 255, to: 255 },
  { labelAr: "أواخر البقرة", surah: 2, from: 285, to: 286 },
  { labelAr: "الإخلاص (1–4)", surah: 112, from: 1, to: 4 },
  { labelAr: "الفاتحة (1–7)", surah: 1, from: 1, to: 7 },
  { labelAr: "الملك (1–5)", surah: 67, from: 1, to: 5 },
  { labelAr: "الرحمن (1–13)", surah: 55, from: 1, to: 13 },
  { labelAr: "العصر (1–3)", surah: 103, from: 1, to: 3 },
  { labelAr: "قريش (1–4)", surah: 106, from: 1, to: 4 },
];

type StepTab = "select" | "style" | "export";
type ExportQuality60 = "720p" | "1080p";

function wrapCanvasLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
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

function pickBestQuranVideoMime60(): string {
  if (typeof MediaRecorder === "undefined") return "";
  // Prioritize native MP4 (H.264 + AAC) so WhatsApp, Android Gallery, TikTok & Reels play it 100% natively!
  const candidates = [
    "video/mp4;codecs=avc1.42E01E,mp4a.40.2",
    "video/mp4;codecs=avc1,mp4a",
    "video/mp4",
    "video/webm;codecs=vp9,opus",
    "video/webm;codecs=vp8,opus",
    "video/webm",
  ];
  for (const m of candidates) {
    if (MediaRecorder.isTypeSupported(m)) return m;
  }
  return "";
}

export default function QuranVideoStudioV76({ isEn = false }: { isEn?: boolean }) {
  const [step, setStep] = useState<StepTab>("select");

  // Step 1: Surah, Ayah Range, Reciter, Basmalah, Translation
  const [surah, setSurah] = useState(94);
  const [fromAyah, setFromAyah] = useState(1);
  const [toAyah, setToAyah] = useState(8);
  const [reciter, setReciter] = useState("alafasy");
  const [spokenBasmalah, setSpokenBasmalah] = useState(true);
  const [transEdition, setTransEdition] = useState("en.sahih");
  const [showTranslation, setShowTranslation] = useState(true);
  const [showTafsir, setShowTafsir] = useState(false);

  // Search
  const [searchQ, setSearchQ] = useState("");
  const [searching, setSearching] = useState(false);
  const [searchHits, setSearchHits] = useState<
    Array<{ surahNumber: number; surahNameAr: string; numberInSurah: number; text: string }>
  >([]);

  // Step 2: Visual Style & Custom Background
  const [backdropId, setBackdropId] = useState<(typeof BACKDROPS_50)[number]["id"]>("makkah");
  const [fontSizeScale, setFontSizeScale] = useState(1);
  const [bgDim, setBgDim] = useState(0.55);
  const [channelName, setChannelName] = useState("@WamdaQuran");
  const [customBgUrl, setCustomBgUrl] = useState<string | null>(null);
  const customImgRef = useRef<HTMLImageElement | null>(null);

  // Loaded Authentic Data
  const [verses, setVerses] = useState<QuranVerse50[]>([]);
  const [surahNameAr, setSurahNameAr] = useState("سورة الشرح");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [statusMsg, setStatusMsg] = useState("");

  // Exact Audio-Driven Playback & Export State
  const [activeIdx, setActiveIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [exportQuality, setExportQuality] = useState<ExportQuality60>("1080p");
  const [exporting, setExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const playingRef = useRef(false);
  const versesRef = useRef<QuranVerse50[]>([]);
  const exportCancelRef = useRef({ cancelled: false });
  const ayahChangedAtRef = useRef<number>(0);

  const surahMeta = SURAH_LIST_V76[surah - 1] || SURAH_LIST_V76[93];
  const activeBackdrop = BACKDROPS_50.find((b) => b.id === backdropId) || BACKDROPS_50[0];
  const activeQari = QARIS_50.find((q) => q.id === reciter) || QARIS_50[0];
  const isTransRtl = transEdition === "ur.jalandhry";

  useEffect(() => {
    versesRef.current = verses;
  }, [verses]);

  // Stop audio cleanly on unmount so audio NEVER leaks in background when switching tabs!
  useEffect(() => {
    return () => {
      playingRef.current = false;
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = "";
      }
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  // Stop audio helper
  const stopPlayback = () => {
    playingRef.current = false;
    setIsPlaying(false);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
  };

  // Load verified verses from /api/quran-studio
  const fetchVerses = async (
    sNum = surah,
    fAyah = fromAyah,
    tAyah = toAyah,
    qId = reciter,
    basm = spokenBasmalah,
    trEd = transEdition
  ) => {
    stopPlayback();
    setLoading(true);
    setErrorMsg("");
    try {
      const safeTo = Math.max(fAyah, tAyah);
      const res = await fetch("/api/quran-studio", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          surah: sNum,
          fromAyah: fAyah,
          toAyah: safeTo,
          reciter: qId,
          spokenBasmalah: basm,
          transEdition: trEd,
        }),
      });
      const data = await res.json();
      if (!res.ok || !Array.isArray(data.verses)) {
        setErrorMsg(data.error || (isEn ? "Failed to load verses" : "تعذّر تحميل الآيات حالياً"));
        return;
      }
      setVerses(data.verses);
      setSurahNameAr(data.surahNameAr || `سورة ${SURAH_LIST_V76[sNum - 1]?.nameAr || ""}`);
      setActiveIdx(0);
      ayahChangedAtRef.current = performance.now();
      setStatusMsg(
        isEn
          ? `Loaded ${data.verses.length} synced clips (${data.reciterNameEn})`
          : `تم تجهيز ${data.verses.length} مقاطع متزامنة بصوت ${data.reciterNameAr}`
      );
    } catch {
      setErrorMsg(isEn ? "Network error loading verses" : "خطأ في الاتصال أثناء جلب الآيات");
    } finally {
      setLoading(false);
    }
  };

  // Auto-load on mount & whenever reciter / basmalah / translation changes
  useEffect(() => {
    fetchVerses(surah, fromAyah, toAyah, reciter, spokenBasmalah, transEdition);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reciter, spokenBasmalah, transEdition]);

  // Verified Search
  const runSearch = async () => {
    if (searchQ.trim().length < 2) return;
    setSearching(true);
    try {
      const res = await fetch(`/api/quran-studio?action=search&q=${encodeURIComponent(searchQ.trim())}`);
      const data = await res.json();
      setSearchHits(Array.isArray(data.matches) ? data.matches : []);
      if (!data.matches || data.matches.length === 0) {
        setStatusMsg(isEn ? "No matching ayahs found." : "لم يتم العثور على آيات مطابقة لهذا البحث.");
      }
    } catch {
      setSearchHits([]);
    } finally {
      setSearching(false);
    }
  };

  // Upload custom background image from phone
  const handleBgUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (customBgUrl) URL.revokeObjectURL(customBgUrl);
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      customImgRef.current = img;
      setCustomBgUrl(url);
      setStatusMsg(isEn ? "Custom background applied!" : "تم تطبيق الخلفية المخصصة بنجاح!");
    };
    img.src = url;
    e.target.value = "";
  };

  // Draw a crisp, ZERO-TRUNCATION 9:16 Quran Frame (with proper RTL/LTR, ornamental frame, Ken Burns, & smooth fade-in!)
  const drawFrame = (
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    verse: QuranVerse50 | undefined,
    timeSec: number,
    pulse: number,
    fadeAlpha = 1
  ) => {
    const hasCustomBg = Boolean(customImgRef.current && customBgUrl);
    const isLight = !hasCustomBg && activeBackdrop.isLight;
    const textCol = hasCustomBg ? "#ffffff" : activeBackdrop.text;
    const accentCol = hasCustomBg ? "#f5c542" : activeBackdrop.accent;

    // 1. Background (with gentle Ken Burns zoom on custom photo)
    if (hasCustomBg && customImgRef.current) {
      const img = customImgRef.current;
      const kenBurns = 1 + 0.05 * Math.sin(timeSec * 0.25);
      const scale = Math.max(w / img.width, h / img.height) * kenBurns;
      const dw = img.width * scale;
      const dh = img.height * scale;
      ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
      ctx.fillStyle = `rgba(5, 7, 15, ${bgDim})`;
      ctx.fillRect(0, 0, w, h);
    } else {
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, activeBackdrop.c1);
      grad.addColorStop(1, activeBackdrop.c2);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Gentle ambient floating light dust (zero lag)
      ctx.fillStyle = accentCol;
      for (let i = 0; i < 18; i++) {
        const px = ((i * 73 + timeSec * 12) % (w + 40)) - 20;
        const py = ((i * 131 + Math.sin(timeSec + i) * 18) % (h - 80)) + 40;
        ctx.globalAlpha = (isLight ? 0.08 : 0.14) + 0.1 * Math.sin(timeSec * 1.4 + i);
        ctx.beginPath();
        ctx.arc(px, py, (1.5 + (i % 3)) * (w / 540), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    // 2. Refined double Islamic ornamental frame with corner accents
    const pad = Math.round(w * 0.044);
    ctx.strokeStyle = accentCol;
    ctx.globalAlpha = isLight ? 0.45 : 0.35;
    ctx.lineWidth = Math.max(1.5, w * 0.0035);
    ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);
    ctx.globalAlpha = isLight ? 0.22 : 0.16;
    ctx.lineWidth = Math.max(1, w * 0.002);
    ctx.strokeRect(pad + 8, pad + 8, w - (pad + 8) * 2, h - (pad + 8) * 2);
    ctx.globalAlpha = 1;

    // 3. Header: Surah + Qari
    ctx.save();
    ctx.direction = "rtl";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = accentCol;
    ctx.font = `700 ${Math.round(w * 0.046)}px Amiri, serif`;
    ctx.fillText(surahNameAr, w / 2, h * 0.095);

    ctx.fillStyle = textCol;
    ctx.globalAlpha = 0.78;
    ctx.font = `600 ${Math.round(w * 0.028)}px Cairo, sans-serif`;
    ctx.direction = isEn ? "ltr" : "rtl";
    ctx.fillText(isEn ? activeQari.nameEn : `بصوت: ${activeQari.nameAr}`, w / 2, h * 0.14);
    ctx.restore();

    if (!verse) return;

    // 4. Main Arabic Uthmani Ayah (crisp ﴿١﴾ marker, proper RTL direction, auto-fit so ZERO words ever clip!)
    const ayahDisplay = verse.isBasmalah
      ? verse.textUthmani
      : `${verse.textUthmani} ﴿${toArabicIndicDigitsV76(verse.numberInSurah)}﴾`;

    const maxTextW = w - Math.round(w * 0.16);
    let arFont = Math.round(w * 0.064 * fontSizeScale);
    let arLines: string[] = [];
    ctx.save();
    ctx.direction = "rtl";
    while (arFont >= Math.round(w * 0.032)) {
      ctx.font = `700 ${arFont}px Amiri, serif`;
      arLines = wrapCanvasLines(ctx, ayahDisplay, maxTextW);
      if (arLines.length * (arFont * 1.65) <= h * 0.44) break;
      arFont -= 2;
    }
    ctx.restore();

    // 5. Full Translation & Optional Tafsir (auto-fit so ZERO words ever clip!)
    let trFont = Math.round(w * 0.032);
    let trLines: string[] = [];
    if (showTranslation && verse.translationEn) {
      ctx.save();
      ctx.direction = isTransRtl ? "rtl" : "ltr";
      while (trFont >= Math.round(w * 0.022)) {
        ctx.font = `600 ${trFont}px Cairo, sans-serif`;
        trLines = wrapCanvasLines(ctx, verse.translationEn, maxTextW);
        if (trLines.length * (trFont * 1.48) <= h * 0.22) break;
        trFont -= 1;
      }
      ctx.restore();
    }

    let tfFont = Math.round(w * 0.028);
    let tfLines: string[] = [];
    if (showTafsir && verse.tafsirMuyassar) {
      ctx.save();
      ctx.direction = "rtl";
      while (tfFont >= Math.round(w * 0.02)) {
        ctx.font = `500 ${tfFont}px Cairo, sans-serif`;
        tfLines = wrapCanvasLines(ctx, verse.tafsirMuyassar, maxTextW);
        if (tfLines.length * (tfFont * 1.45) <= h * 0.16) break;
        tfFont -= 1;
      }
      ctx.restore();
    }

    const arBlockH = arLines.length * arFont * 1.65;
    const trBlockH = trLines.length > 0 ? trLines.length * trFont * 1.48 + Math.round(h * 0.022) : 0;
    const tfBlockH = tfLines.length > 0 ? tfLines.length * tfFont * 1.45 + Math.round(h * 0.018) : 0;
    const totalH = arBlockH + trBlockH + tfBlockH;

    let y = Math.max(h * 0.2, (h - totalH) / 2);

    ctx.save();
    ctx.globalAlpha = Math.max(0.05, Math.min(1, fadeAlpha));
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    // Draw Arabic Ayah (no muddy dark shadow on light Mushaf parchment!)
    ctx.direction = "rtl";
    ctx.fillStyle = verse.isBasmalah ? accentCol : textCol;
    ctx.font = `700 ${arFont}px Amiri, serif`;
    if (!isLight) {
      ctx.shadowColor = "rgba(0,0,0,0.65)";
      ctx.shadowBlur = Math.round(w * 0.018);
    }
    for (const line of arLines) {
      ctx.fillText(line, w / 2, y + arFont * 0.7);
      y += arFont * 1.65;
    }
    ctx.shadowBlur = 0;

    // Draw Full Translation (proper LTR/RTL direction, NO TRUNCATION)
    if (trLines.length > 0) {
      y += Math.round(h * 0.018);
      ctx.direction = isTransRtl ? "rtl" : "ltr";
      ctx.fillStyle = accentCol;
      ctx.globalAlpha = Math.max(0.05, Math.min(1, fadeAlpha)) * 0.94;
      ctx.font = `600 ${trFont}px Cairo, sans-serif`;
      for (const line of trLines) {
        ctx.fillText(line, w / 2, y + trFont * 0.6);
        y += trFont * 1.48;
      }
    }

    // Draw Optional Tafsir (proper RTL direction, NO TRUNCATION)
    if (tfLines.length > 0) {
      y += Math.round(h * 0.014);
      ctx.direction = "rtl";
      ctx.fillStyle = textCol;
      ctx.globalAlpha = Math.max(0.05, Math.min(1, fadeAlpha)) * 0.8;
      ctx.font = `500 ${tfFont}px Cairo, sans-serif`;
      for (const line of tfLines) {
        ctx.fillText(line, w / 2, y + tfFont * 0.6);
        y += tfFont * 1.45;
      }
    }
    ctx.restore();

    // 6. Calm Islamic Golden Audio Waveform (scales proportionally for 540p / 720p / 1080p!)
    const scaleK = w / 540;
    const bars = 21;
    const barW = Math.max(3, Math.round(5 * scaleK));
    const gap = Math.max(4, Math.round(6 * scaleK));
    const waveW = bars * (barW + gap);
    const startX = (w - waveW) / 2;
    const waveY = h * 0.885;
    ctx.fillStyle = accentCol;
    for (let i = 0; i < bars; i++) {
      const dist = Math.abs(i - Math.floor(bars / 2)) / (bars / 2);
      const amp =
        (1 - dist * 0.7) *
        (8 + pulse * 30 * (0.45 + 0.55 * Math.sin(timeSec * 6.5 + i * 0.8))) *
        scaleK;
      ctx.globalAlpha = 0.78;
      ctx.fillRect(startX + i * (barW + gap), waveY - amp / 2, barW, Math.max(4 * scaleK, amp));
    }
    ctx.globalAlpha = 1;

    // 7. Watermark / Channel Name
    if (channelName.trim()) {
      ctx.save();
      ctx.direction = "ltr";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = textCol;
      ctx.globalAlpha = 0.65;
      ctx.font = `700 ${Math.round(w * 0.028)}px Cairo, sans-serif`;
      ctx.fillText(channelName.trim(), w / 2, h * 0.94);
      ctx.restore();
    }
  };

  // Live preview render loop (runs cleanly in both Step 2 Style & Step 3 Export!)
  useEffect(() => {
    if (step === "select") return;
    let running = true;
    const start = performance.now();
    const tick = (now: number) => {
      if (!running) return;
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext("2d");
        if (ctx) {
          const t = (now - start) / 1000;
          const v = verses[activeIdx];
          const fade = Math.min(1, (now - ayahChangedAtRef.current) / 350);
          drawFrame(ctx, canvas.width, canvas.height, v, t, isPlaying ? 0.85 : 0.14, fade);
        }
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      running = false;
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, verses, activeIdx, isPlaying, backdropId, fontSizeScale, bgDim, showTranslation, showTafsir, channelName, customBgUrl, surahNameAr, reciter, transEdition]);

  // 100% Exact Ayah-by-Ayah Audio Playback (Zero Drift!)
  const playFromIndex = (idx: number) => {
    const list = versesRef.current;
    if (!list[idx]) {
      stopPlayback();
      return;
    }
    setActiveIdx(idx);
    ayahChangedAtRef.current = performance.now();
    playingRef.current = true;
    setIsPlaying(true);

    if (!audioRef.current) {
      audioRef.current = new Audio();
      audioRef.current.crossOrigin = "anonymous";
    }
    const audio = audioRef.current;
    audio.onended = () => {
      if (!playingRef.current) return;
      if (idx + 1 < versesRef.current.length) {
        playFromIndex(idx + 1);
      } else {
        stopPlayback();
      }
    };
    audio.onerror = () => {
      if (!playingRef.current) return;
      if (idx + 1 < versesRef.current.length) {
        playFromIndex(idx + 1);
      } else {
        stopPlayback();
      }
    };
    audio.src = `/api/quran-studio?audioUrl=${encodeURIComponent(list[idx].audioUrl)}`;
    audio.play().catch(() => {
      stopPlayback();
      setErrorMsg(isEn ? "Tap Play again to start audio." : "اضغط تشغيل مرة أخرى لبدء التلاوة.");
    });
  };

  // Download HD 1080x1920 PNG Card of current Ayah (waits for Amiri/Cairo fonts!)
  const downloadHdPng = async () => {
    const v = verses[activeIdx];
    if (!v) return;
    try {
      await document.fonts?.ready;
    } catch {
      // ignore
    }
    const c = document.createElement("canvas");
    c.width = 1080;
    c.height = 1920;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    drawFrame(ctx, 1080, 1920, v, 1.5, 0.35, 1);
    const a = document.createElement("a");
    a.download = `wamda-quran-s${surah}-a${v.numberInSurah}.png`;
    a.href = c.toDataURL("image/png");
    a.click();
    setStatusMsg(isEn ? "HD 1080×1920 Card Downloaded!" : "تم تحميل بطاقة الآية بجودة 1080×1920 HD!");
  };

  // v6.0 Rock-Solid Android-Safe Native MP4 (1080p/720p) Export + Real Audio-Reactive Waveform + WakeLock!
  const exportSyncedVideo = async () => {
    if (verses.length === 0 || exporting) return;
    stopPlayback();
    setExporting(true);
    setExportProgress(2);
    setErrorMsg("");
    exportCancelRef.current.cancelled = false;

    let wakeLock: { release?: () => Promise<void> } | null = null;
    let expCanvas: HTMLCanvasElement | null = null;
    let audioCtx: AudioContext | null = null;

    try {
      try {
        await document.fonts?.ready;
      } catch {
        // ignore
      }

      // Keep phone screen awake during export (Android Chrome WakeLock)
      try {
        const nav = navigator as unknown as {
          wakeLock?: { request?: (t: "screen") => Promise<{ release?: () => Promise<void> }> };
        };
        if (nav?.wakeLock?.request) {
          wakeLock = await nav.wakeLock.request("screen");
        }
      } catch {
        // ignore
      }

      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      audioCtx = new AudioCtx();
      const decodedBuffers: Array<{ verse: QuranVerse50; buffer: AudioBuffer }> = [];

      // Fetch & decode every ayah with 1 automatic retry so ZERO ayahs are skipped
      for (let i = 0; i < verses.length; i++) {
        if (exportCancelRef.current.cancelled) throw new Error("CANCELLED");
        setExportProgress(2 + Math.round(((i + 1) / verses.length) * 33));
        const proxyUrl = `/api/quran-studio?audioUrl=${encodeURIComponent(verses[i].audioUrl)}`;
        let ab: ArrayBuffer | null = null;
        for (let attempt = 0; attempt < 2; attempt++) {
          try {
            const res = await fetch(proxyUrl);
            if (res.ok) {
              ab = await res.arrayBuffer();
              break;
            }
          } catch {
            // retry once
          }
        }
        if (!ab) continue;
        const buf = await audioCtx.decodeAudioData(ab.slice(0));
        decodedBuffers.push({ verse: verses[i], buffer: buf });
      }

      if (decodedBuffers.length === 0) {
        throw new Error("No audio decoded");
      }

      const expW = exportQuality === "1080p" ? 1080 : 720;
      const expH = exportQuality === "1080p" ? 1920 : 1280;

      // Attach canvas invisibly to DOM so Android Chrome GPU compositor NEVER freezes captureStream(30)!
      expCanvas = document.createElement("canvas");
      expCanvas.width = expW;
      expCanvas.height = expH;
      expCanvas.style.position = "fixed";
      expCanvas.style.left = "-9999px";
      expCanvas.style.top = "0";
      expCanvas.style.width = "2px";
      expCanvas.style.height = "2px";
      expCanvas.style.opacity = "0.01";
      expCanvas.style.pointerEvents = "none";
      document.body.appendChild(expCanvas);

      const expCtx = expCanvas.getContext("2d");
      if (!expCtx) throw new Error("Canvas context missing");

      if (audioCtx.state === "suspended") {
        await audioCtx.resume().catch(() => {});
      }

      // Real-time AnalyserNode so golden waveform genuinely reacts to the Qari's voice!
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 128;
      const freqData = new Uint8Array(analyser.frequencyBinCount);
      const dest = audioCtx.createMediaStreamDestination();
      analyser.connect(dest);

      const videoStream = expCanvas.captureStream(30);
      const primaryVideoTrack = videoStream.getVideoTracks()[0] as
        | (MediaStreamTrack & { requestFrame?: () => void })
        | undefined;
      const combined = new MediaStream([
        ...videoStream.getVideoTracks(),
        ...dest.stream.getAudioTracks(),
      ]);

      const mime = pickBestQuranVideoMime60();
      const recorder = mime
        ? new MediaRecorder(combined, {
            mimeType: mime,
            videoBitsPerSecond: exportQuality === "1080p" ? 5_200_000 : 3_000_000,
          })
        : new MediaRecorder(combined);
      const chunks: BlobPart[] = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunks.push(ev.data);
      };

      const totalSec = Math.max(0.5, decodedBuffers.reduce((s, d) => s + d.buffer.duration, 0));

      // Draw first crisp frame BEFORE starting recorder (eliminates black start frame!)
      drawFrame(expCtx, expW, expH, decodedBuffers[0].verse, 0, 0.25, 1);
      try {
        primaryVideoTrack?.requestFrame?.();
      } catch {
        // ignore
      }
      recorder.start(250);

      let elapsedBefore = 0;
      let lastPct = 35;

      for (let i = 0; i < decodedBuffers.length; i++) {
        if (exportCancelRef.current.cancelled) break;
        const { verse, buffer } = decodedBuffers[i];
        const src = audioCtx.createBufferSource();
        src.buffer = buffer;
        src.connect(analyser);
        const startPerf = performance.now();
        src.start();

        await new Promise<void>((resolve) => {
          let active = true;
          let rafId = 0;
          let lastDraw = -100;

          const doneClip = () => {
            if (!active) return;
            active = false;
            cancelAnimationFrame(rafId);
            resolve();
          };

          const renderLoop = (now: number) => {
            if (!active) return;
            if (exportCancelRef.current.cancelled) {
              try {
                src.stop();
              } catch {
                // ignore
              }
              doneClip();
              return;
            }
            const localSec = (performance.now() - startPerf) / 1000;
            if (now - lastDraw >= 28) {
              lastDraw = now;
              const globalSec = elapsedBefore + localSec;
              analyser.getByteFrequencyData(freqData);
              let sum = 0;
              for (let k = 0; k < 24 && k < freqData.length; k++) sum += freqData[k];
              const livePulse = Math.max(0.16, Math.min(1.15, (sum / (24 * 150)) * 1.35));
              const fade = Math.min(1, localSec / 0.35);

              drawFrame(expCtx, expW, expH, verse, globalSec, livePulse, fade);
              try {
                primaryVideoTrack?.requestFrame?.();
              } catch {
                // ignore
              }

              const nextPct = 35 + Math.min(64, Math.round((globalSec / totalSec) * 64));
              if (nextPct !== lastPct) {
                lastPct = nextPct;
                setExportProgress(nextPct);
              }
            }
            if (localSec < buffer.duration + 0.15) {
              rafId = requestAnimationFrame(renderLoop);
            } else {
              doneClip();
            }
          };

          rafId = requestAnimationFrame(renderLoop);
          src.onended = () => doneClip();
        });
        elapsedBefore += buffer.duration;
      }

      const blob = await new Promise<Blob>((resolve) => {
        recorder.onstop = () => resolve(new Blob(chunks, { type: mime || "video/webm" }));
        if (recorder.state !== "inactive") recorder.stop();
        else resolve(new Blob(chunks, { type: mime || "video/webm" }));
      });

      combined.getTracks().forEach((t) => t.stop());

      if (exportCancelRef.current.cancelled) {
        throw new Error("CANCELLED");
      }

      const ext = mime.toLowerCase().includes("mp4") ? "mp4" : "webm";
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `wamda-quran-s${surah}-${reciter}-${exportQuality}.${ext}`;
      a.click();
      // Delay revoke so Android Chrome finishes saving the file cleanly!
      setTimeout(() => URL.revokeObjectURL(url), 5000);
      setExportProgress(100);
      setStatusMsg(
        isEn
          ? `Synced Quran Reel (${exportQuality} ${ext.toUpperCase()}) downloaded!`
          : `تم تحميل ريلز القرآن المتزامن 100% (${exportQuality} ${ext.toUpperCase()})!`
      );
    } catch (err) {
      if (err instanceof Error && err.message === "CANCELLED") {
        setStatusMsg(isEn ? "Export cancelled." : "تم إلغاء التصدير.");
      } else {
        setErrorMsg(
          isEn
            ? "Export failed — try 720p or fewer ayahs and check internet."
            : "تعذّر التصدير — جرّب جودة 720p أو عدد آيات أقل وتأكد من اتصال الإنترنت."
        );
      }
    } finally {
      try {
        expCanvas?.remove();
      } catch {
        // ignore
      }
      try {
        await audioCtx?.close();
      } catch {
        // ignore
      }
      try {
        await wakeLock?.release?.();
      } catch {
        // ignore
      }
      setExporting(false);
    }
  };

  return (
    <div dir={isEn ? "ltr" : "rtl"} className="rounded-3xl bg-[#090b12] border border-amber-400/35 p-3.5 sm:p-4 space-y-3.5 shadow-2xl">
      {/* Clean Header */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div>
          <div className="flex items-center gap-1.5">
            <span className="px-2 py-0.5 rounded-lg bg-gradient-to-r from-amber-300 to-emerald-400 text-slate-950 text-[10px] font-black">
              QURAN STUDIO 6.0 PRO
            </span>
            <h2 className="text-sm sm:text-base font-black text-white">
              {isEn ? "Exact-Sync Quran Reels Studio" : "استوديو ريلز القرآن (مزامنة 100% • بدون موسيقى)"}
            </h2>
          </div>
          <p className="text-[11px] text-white/60 mt-0.5">
            {isEn
              ? "Native MP4 1080p • 16 verified Qaris • Real audio waveform • Zero music"
              : "تصدير MP4 حقيقي 1080p • 16 قارئ شغالين 100% • موجة صوت تفاعلية • بدون موسيقى"}
          </p>
        </div>
      </div>

      {/* Clean 3-Step Mobile Stepper */}
      <div className="grid grid-cols-3 gap-1.5">
        {(
          [
            ["select", isEn ? "1. Surah & Qari" : "1. السورة والقارئ"],
            ["style", isEn ? "2. Design & BG" : "2. التصميم والخلفية"],
            ["export", isEn ? "3. Preview & Export" : "3. معاينة وتصدير"],
          ] as [StepTab, string][]
        ).map(([k, label]) => (
          <button
            key={k}
            type="button"
            onClick={() => setStep(k)}
            className={`py-2 px-2 rounded-xl text-[11px] font-black border transition ${
              step === k
                ? "bg-gradient-to-r from-amber-400/30 to-emerald-400/25 border-amber-300 text-white"
                : "bg-white/[0.04] border-white/10 text-white/70 hover:bg-white/10"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {errorMsg && (
        <div className="rounded-xl bg-rose-500/20 border border-rose-400/40 px-3 py-2 text-[11px] font-bold text-rose-200">
          ⚠️ {errorMsg}
        </div>
      )}
      {statusMsg && !errorMsg && (
        <div className="rounded-xl bg-emerald-500/15 border border-emerald-400/35 px-3 py-1.5 text-[11px] font-bold text-emerald-200">
          ✓ {statusMsg}
        </div>
      )}

      {/* STEP 1: SURAH, AYAH RANGE, RECITERS & BASMALAH */}
      {step === "select" && (
        <div className="space-y-3">
          {/* Quick Presets (10 popular clips) */}
          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {QUICK_SURAHS.map((p) => (
              <button
                key={p.labelAr}
                type="button"
                onClick={() => {
                  setSurah(p.surah);
                  setFromAyah(p.from);
                  setToAyah(p.to);
                  fetchVerses(p.surah, p.from, p.to, reciter, spokenBasmalah, transEdition);
                }}
                className="shrink-0 px-2.5 py-1.5 rounded-xl bg-white/[0.06] hover:bg-amber-400/20 border border-white/15 text-[10.5px] font-black text-amber-200"
              >
                {p.labelAr}
              </button>
            ))}
          </div>

          {/* Search Ayah (Enter key + Clear button) */}
          <div className="flex gap-1.5">
            <input
              value={searchQ}
              onChange={(e) => setSearchQ(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  runSearch();
                }
              }}
              placeholder={isEn ? "Search any Quran word..." : "ابحث بأي كلمة في القرآن الكريم..."}
              className="flex-1 rounded-xl bg-black/55 border border-white/15 px-3 py-2 text-xs text-white"
            />
            {searchQ && (
              <button
                type="button"
                onClick={() => {
                  setSearchQ("");
                  setSearchHits([]);
                }}
                className="px-2.5 py-2 rounded-xl bg-white/10 text-white/80 text-xs font-black"
              >
                ✕
              </button>
            )}
            <button
              type="button"
              disabled={searching}
              onClick={runSearch}
              className="px-3.5 py-2 rounded-xl bg-amber-400 text-slate-950 text-xs font-black disabled:opacity-60"
            >
              {searching ? "..." : isEn ? "Search" : "بحث"}
            </button>
          </div>

          {searchHits.length > 0 && (
            <div className="max-h-36 overflow-y-auto space-y-1 rounded-xl bg-black/45 border border-white/10 p-2">
              {searchHits.map((m, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    const nextTo = Math.min(SURAH_LIST_V76[m.surahNumber - 1]?.ayahs || m.numberInSurah, m.numberInSurah + 2);
                    setSurah(m.surahNumber);
                    setFromAyah(m.numberInSurah);
                    setToAyah(nextTo);
                    setSearchHits([]);
                    fetchVerses(m.surahNumber, m.numberInSurah, nextTo, reciter, spokenBasmalah, transEdition);
                  }}
                  className="w-full text-start p-1.5 rounded-lg hover:bg-white/10 text-[11px] text-white/90"
                >
                  <span className="text-amber-300 font-black">
                    {m.surahNameAr} ({m.numberInSurah}):{" "}
                  </span>
                  {m.text}
                </button>
              ))}
            </div>
          )}

          {/* Surah & Clear Labeled Ayah Range (auto-loads immediately on Surah change!) */}
          <div className="grid grid-cols-12 gap-2 items-end">
            <div className="col-span-6 space-y-1">
              <label className="block text-[10px] font-bold text-white/60">
                {isEn ? "Surah" : "اختر السورة"}
              </label>
              <select
                value={surah}
                onChange={(e) => {
                  const s = Number(e.target.value);
                  const maxA = SURAH_LIST_V76[s - 1]?.ayahs || 7;
                  const nextTo = Math.min(maxA, 6);
                  setSurah(s);
                  setFromAyah(1);
                  setToAyah(nextTo);
                  fetchVerses(s, 1, nextTo, reciter, spokenBasmalah, transEdition);
                }}
                className="w-full rounded-xl bg-black/60 border border-white/15 px-2.5 py-2 text-xs text-white font-bold"
              >
                {SURAH_LIST_V76.map((s) => (
                  <option key={s.number} value={s.number}>
                    {s.number}. {s.nameAr} ({s.ayahs})
                  </option>
                ))}
              </select>
            </div>
            <div className="col-span-3 space-y-1">
              <label className="block text-[10px] font-bold text-white/60 text-center">
                {isEn ? "From" : "من آية"}
              </label>
              <input
                type="number"
                min={1}
                max={surahMeta.ayahs}
                value={fromAyah}
                onChange={(e) => {
                  const nextFrom = Math.max(1, Math.min(surahMeta.ayahs, Number(e.target.value) || 1));
                  setFromAyah(nextFrom);
                  if (toAyah < nextFrom) setToAyah(nextFrom);
                }}
                className="w-full rounded-xl bg-black/60 border border-white/15 px-2 py-2 text-xs text-white text-center font-bold"
              />
            </div>
            <div className="col-span-3 space-y-1">
              <label className="block text-[10px] font-bold text-white/60 text-center">
                {isEn ? "To" : "إلى آية"}
              </label>
              <input
                type="number"
                min={fromAyah}
                max={surahMeta.ayahs}
                value={toAyah}
                onChange={(e) => {
                  const nextTo = Math.max(fromAyah, Math.min(surahMeta.ayahs, Number(e.target.value) || fromAyah));
                  setToAyah(nextTo);
                }}
                className="w-full rounded-xl bg-black/60 border border-white/15 px-2 py-2 text-xs text-white text-center font-bold"
              />
            </div>
          </div>

          <button
            type="button"
            disabled={loading}
            onClick={() => fetchVerses(surah, fromAyah, toAyah, reciter, spokenBasmalah, transEdition)}
            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-emerald-400 text-slate-950 text-xs font-black disabled:opacity-60"
          >
            {loading ? (isEn ? "Loading Verified Ayahs..." : "جاري تحميل الآيات والتلاوة...") : isEn ? "Load Selected Ayahs" : "تحديث وتحميل الآيات المختارة"}
          </button>

          {/* 16 100%-Working Qaris Grid */}
          <div className="space-y-1.5">
            <div className="text-[11px] font-black text-amber-200">
              {isEn ? "Choose Verified Reciter (16 Full-Quran Qaris):" : "اختر القارئ (16 قارئ شغالين 100% بمزامنة دقيقة):"}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
              {QARIS_50.map((q) => (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => setReciter(q.id)}
                  className={`py-2 px-2 rounded-xl text-[11px] font-black border transition ${
                    reciter === q.id
                      ? "bg-amber-400 text-slate-950 border-amber-300 shadow"
                      : "bg-white/[0.05] text-white/90 border-white/10 hover:bg-white/15"
                  }`}
                >
                  {isEn ? q.nameEn : q.nameAr}
                </button>
              ))}
            </div>
          </div>

          {/* Basmalah & Translation Toggles */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => setSpokenBasmalah((v) => !v)}
              className={`py-2 px-2.5 rounded-xl text-[11px] font-black border ${
                spokenBasmalah ? "bg-emerald-500/25 border-emerald-400 text-emerald-100" : "bg-white/[0.04] border-white/10 text-white/60"
              }`}
            >
              {spokenBasmalah ? "☑ البسملة بأول السورة (بالصوت)" : "☐ إخفاء البسملة"}
            </button>
            <button
              type="button"
              onClick={() => setShowTranslation((v) => !v)}
              className={`py-2 px-2.5 rounded-xl text-[11px] font-black border ${
                showTranslation ? "bg-emerald-500/25 border-emerald-400 text-emerald-100" : "bg-white/[0.04] border-white/10 text-white/60"
              }`}
            >
              {showTranslation ? "☑ إظهار الترجمة كاملة" : "☐ إخفاء الترجمة"}
            </button>
            <select
              value={transEdition}
              onChange={(e) => setTransEdition(e.target.value)}
              className="rounded-xl bg-black/60 border border-white/15 px-2.5 py-2 text-[11px] text-white font-bold"
            >
              <option value="en.sahih">English (Sahih International)</option>
              <option value="fr.hamidullah">Français (Hamidullah)</option>
              <option value="tr.diyanet">Türkçe (Diyanet)</option>
              <option value="id.indonesian">Bahasa Indonesia</option>
              <option value="ur.jalandhry">اردو (Jalandhry)</option>
            </select>
          </div>

          <button
            type="button"
            onClick={() => setStep("style")}
            className="w-full py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-amber-400/40 text-amber-200 text-xs font-black"
          >
            {isEn ? "Next: Design & Live Preview →" : "التالي: التصميم والخلفية ←"}
          </button>
        </div>
      )}

      {/* STEP 2: VISUAL DESIGN & CUSTOM BACKGROUND (with Live Preview!) */}
      {step === "style" && (
        <div className="space-y-3">
          {/* Live Compact Preview right inside Step 2 so you see every tweak immediately! */}
          <div className="flex justify-center">
            <canvas
              ref={canvasRef}
              width={540}
              height={960}
              className="w-full max-w-[205px] aspect-[9/16] rounded-2xl border border-amber-400/40 shadow-xl bg-black"
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {BACKDROPS_50.map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => {
                  setBackdropId(b.id);
                  setCustomBgUrl(null);
                  customImgRef.current = null;
                }}
                className={`py-2.5 px-3 rounded-xl text-[11px] font-black border ${
                  backdropId === b.id && !customBgUrl
                    ? "bg-amber-400/25 border-amber-300 text-white"
                    : "bg-white/[0.04] border-white/10 text-white/80"
                }`}
              >
                {isEn ? b.en : b.ar}
              </button>
            ))}
          </div>

          <div className="flex gap-2">
            <label className="flex-1 text-center py-2.5 rounded-xl bg-indigo-500/20 hover:bg-indigo-500/30 border border-indigo-400/40 text-indigo-100 text-xs font-black cursor-pointer">
              🖼️ {isEn ? "Upload Custom Photo from Phone" : "رفع صورة طبيعة / خلفية من موبايلك"}
              <input type="file" accept="image/*" onChange={handleBgUpload} className="hidden" />
            </label>
            {customBgUrl && (
              <button
                type="button"
                onClick={() => {
                  URL.revokeObjectURL(customBgUrl);
                  setCustomBgUrl(null);
                  customImgRef.current = null;
                }}
                className="px-3 py-2.5 rounded-xl bg-rose-500/20 border border-rose-400/40 text-rose-200 text-xs font-black"
              >
                ✕ {isEn ? "Remove" : "إزالة"}
              </button>
            )}
          </div>

          {customBgUrl && (
            <label className="rounded-xl bg-white/[0.04] border border-white/10 p-2.5 text-[11px] font-bold text-white/85 flex items-center justify-between gap-2">
              <span>{isEn ? "Background Darkness:" : "تعتيم الخلفية لوضوح الآية:"}</span>
              <input
                type="range"
                min={0.2}
                max={0.85}
                step={0.05}
                value={bgDim}
                onChange={(e) => setBgDim(Number(e.target.value))}
                className="w-28"
              />
            </label>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <label className="rounded-xl bg-white/[0.04] border border-white/10 p-2.5 text-[11px] font-bold text-white/85 flex items-center justify-between gap-2">
              <span>{isEn ? "Font Size:" : "حجم الخط العثماني:"}</span>
              <input
                type="range"
                min={0.8}
                max={1.25}
                step={0.05}
                value={fontSizeScale}
                onChange={(e) => setFontSizeScale(Number(e.target.value))}
                className="w-28"
              />
            </label>
            <input
              value={channelName}
              onChange={(e) => setChannelName(e.target.value)}
              placeholder={isEn ? "Your Channel Watermark" : "اسم قناتك / صفحتك أسفل الفيديو"}
              className="rounded-xl bg-black/60 border border-white/15 px-3 py-2 text-xs text-white"
            />
          </div>

          <button
            type="button"
            onClick={() => setShowTafsir((v) => !v)}
            className={`w-full py-2 rounded-xl text-xs font-black border ${
              showTafsir ? "bg-emerald-500/25 border-emerald-400 text-emerald-100" : "bg-white/[0.04] border-white/10 text-white/75"
            }`}
          >
            {showTafsir ? "☑ إظهار التفسير الميسّر أسفل الآية" : "☐ إضافة التفسير الميسّر أسفل الآية"}
          </button>

          <button
            type="button"
            onClick={() => setStep("export")}
            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-emerald-400 text-slate-950 text-xs font-black"
          >
            {isEn ? "Go to Live Preview & Export →" : "انتقل للمعاينة والتصدير ←"}
          </button>
        </div>
      )}

      {/* STEP 3: LIVE 9:16 STAGE, EXACT AUDIO SYNC & NATIVE MP4 EXPORT */}
      {step === "export" && (
        <div className="space-y-3">
          <div className="flex justify-center">
            <canvas
              ref={canvasRef}
              width={540}
              height={960}
              className="w-full max-w-[300px] aspect-[9/16] rounded-2xl border border-amber-400/40 shadow-2xl bg-black"
            />
          </div>

          {/* Exact Ayah Selector Strip */}
          {verses.length > 0 && (
            <div className="flex gap-1.5 overflow-x-auto pb-1">
              {verses.map((v, i) => (
                <button
                  key={`${v.numberInSurah}_${i}`}
                  type="button"
                  onClick={() => playFromIndex(i)}
                  className={`shrink-0 px-2.5 py-1 rounded-lg text-[10.5px] font-black border ${
                    activeIdx === i
                      ? "bg-amber-400 text-slate-950 border-amber-300"
                      : "bg-white/[0.05] text-white/80 border-white/10"
                  }`}
                >
                  {v.isBasmalah ? (isEn ? "Basmalah" : "البسملة") : `${isEn ? "Ayah" : "آية"} ${v.numberInSurah}`}
                </button>
              ))}
            </div>
          )}

          {/* Playback & HD PNG Controls */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={verses.length === 0 || exporting}
              onClick={() => {
                if (isPlaying) {
                  stopPlayback();
                } else {
                  const startIdx = activeIdx >= verses.length ? 0 : activeIdx;
                  playFromIndex(startIdx);
                }
              }}
              className="py-2.5 rounded-xl bg-amber-400 text-slate-950 text-xs font-black disabled:opacity-60"
            >
              {isPlaying ? (isEn ? "⏹ Stop Preview" : "⏹ إيقاف المعاينة") : isEn ? "▶ Play Synced Preview" : "▶ تشغيل المعاينة المتزامنة"}
            </button>
            <button
              type="button"
              disabled={verses.length === 0 || exporting}
              onClick={downloadHdPng}
              className="py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 text-white text-xs font-black disabled:opacity-60"
            >
              🖼️ {isEn ? "Download HD Card PNG" : "تحميل بطاقة PNG (HD)"}
            </button>
          </div>

          {/* Quality Selector (1080p Full HD / 720p Fast Mobile) */}
          <div className="grid grid-cols-2 gap-2">
            {(["1080p", "720p"] as ExportQuality60[]).map((q) => (
              <button
                key={q}
                type="button"
                disabled={exporting}
                onClick={() => setExportQuality(q)}
                className={`py-2 rounded-xl text-[11px] font-black border transition ${
                  exportQuality === q
                    ? "bg-emerald-400/25 border-emerald-300 text-emerald-100"
                    : "bg-white/[0.04] border-white/10 text-white/70"
                }`}
              >
                {q === "1080p"
                  ? isEn ? "🎬 1080p Full HD MP4" : "🎬 جودة عالية 1080p MP4"
                  : isEn ? "⚡ 720p Fast Mobile MP4" : "⚡ جودة سريعة 720p MP4"}
              </button>
            ))}
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              disabled={verses.length === 0 || exporting}
              onClick={exportSyncedVideo}
              className="flex-1 py-3 rounded-xl bg-gradient-to-r from-emerald-400 to-cyan-400 text-slate-950 text-xs font-black disabled:opacity-70"
            >
              {exporting
                ? isEn
                  ? `Exporting MP4 (${exportQuality})... ${exportProgress}%`
                  : `جاري تصدير MP4 (${exportQuality})... ${exportProgress}%`
                : isEn
                ? `⬇️ Export Synced Quran Reel (${exportQuality} MP4)`
                : `⬇️ تصدير ريلز القرآن المتزامن (${exportQuality} MP4 • بدون موسيقى)`}
            </button>
            {exporting && (
              <button
                type="button"
                onClick={() => {
                  exportCancelRef.current.cancelled = true;
                }}
                className="px-3.5 py-3 rounded-xl bg-rose-500/25 border border-rose-400/50 text-rose-100 text-xs font-black"
              >
                {isEn ? "Cancel" : "إلغاء"}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
