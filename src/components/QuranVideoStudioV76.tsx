"use client";
import { remuxFragmentedMp4ToStandard } from "../lib/fmp4ToStandardMp4";
import { fixMp4DurationForReels } from "../lib/mp4Fix";
import React, { useEffect, useRef, useState } from "react";
import { SURAH_LIST_V76 } from "../lib/quranCatalogV76";
import {
  QURAN_VIRAL_PRESETS_V119,
  buildImperialPublishPackV119,
  renderQuranLuxuryCoverPngV119,
  shareMediaNativeV119,
} from "../lib/imperialFiveV119";
import {
  QURAN_BACKDROPS_70,
  QURAN_VIRAL_PRESETS_70,
  QuranAspect70,
  QuranFontStyle70,
  QuranFrameStyle70,
  QuranTextAnim70,
  QuranVerse70,
  QuranWaveStyle70,
  buildViralQuranCaption70,
  getQuranCanvasDims70,
  renderQuranCinemaFrame70,
} from "../lib/quranCinemaEngine70";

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

type StepTab = "select" | "style" | "export";
type ExportQuality70 = "720p" | "1080p";

function pickBestQuranVideoMime70(): string {
  if (typeof MediaRecorder === "undefined") return "";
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

  // Step 1: Surah, Ayah Range, Reciter, Basmalah, Translation, Speed & Repeat
  const [surah, setSurah] = useState(94);
  const [fromAyah, setFromAyah] = useState(1);
  const [toAyah, setToAyah] = useState(8);
  const [reciter, setReciter] = useState("alafasy");
  const [spokenBasmalah, setSpokenBasmalah] = useState(true);
  const [transEdition, setTransEdition] = useState("en.sahih");
  const [showTranslation, setShowTranslation] = useState(true);
  const [showTafsir, setShowTafsir] = useState(false);
  const [reciteRate, setReciteRate] = useState<number>(1.0);
  const [repeatCount, setRepeatCount] = useState<number>(1);

  // Search
  const [searchQ, setSearchQ] = useState("");
  const [searching, setSearching] = useState(false);
  const [searchHits, setSearchHits] = useState<
    Array<{ surahNumber: number; surahNameAr: string; numberInSurah: number; text: string }>
  >([]);

  // Step 2: 7.0 Cinema Visual Style, Video/Photo BG, Aspect, Frame, Animation, Font & Waveform
  const [aspect, setAspect] = useState<QuranAspect70>("9:16");
  const [backdropId, setBackdropId] = useState<(typeof QURAN_BACKDROPS_70)[number]["id"]>("makkah");
  const [frameStyle, setFrameStyle] = useState<QuranFrameStyle70>("mushaf_gold");
  const [textAnim, setTextAnim] = useState<QuranTextAnim70>("word_glow");
  const [fontStyle, setFontStyle] = useState<QuranFontStyle70>("amiri");
  const [waveStyle, setWaveStyle] = useState<QuranWaveStyle70>("bars");
  const [fontSizeScale, setFontSizeScale] = useState(1);
  const [bgDim, setBgDim] = useState(0.55);
  const [channelName, setChannelName] = useState("@WamdaQuran");
  const [customBgUrl, setCustomBgUrl] = useState<string | null>(null);
  const [customBgKind, setCustomBgKind] = useState<"image" | "video" | null>(null);
  const customImgRef = useRef<HTMLImageElement | null>(null);
  const customVidRef = useRef<HTMLVideoElement | null>(null);

  // Loaded Authentic Data
  const [verses, setVerses] = useState<QuranVerse70[]>([]);
  const [surahNameAr, setSurahNameAr] = useState("سورة الشرح");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [statusMsg, setStatusMsg] = useState("");

  // Exact Audio-Driven Playback & Export State
  const [activeIdx, setActiveIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [exportQuality, setExportQuality] = useState<ExportQuality70>("1080p");
  const [exporting, setExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const playingRef = useRef(false);
  const versesRef = useRef<QuranVerse70[]>([]);
  const exportCancelRef = useRef({ cancelled: false });
  const repeatDoneRef = useRef<number>(0);

  const surahMeta = SURAH_LIST_V76[surah - 1] || SURAH_LIST_V76[93];
  const activeBackdrop = QURAN_BACKDROPS_70.find((b) => b.id === backdropId) || QURAN_BACKDROPS_70[0];
  const activeQari = QARIS_50.find((q) => q.id === reciter) || QARIS_50[0];
  const isTransRtl = transEdition === "ur.jalandhry";
  const previewDims = getQuranCanvasDims70(aspect, "preview");

  useEffect(() => {
    versesRef.current = verses;
  }, [verses]);

  // Clean unmount: stop audio, video & animation loop
  useEffect(() => {
    return () => {
      playingRef.current = false;
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = "";
      }
      if (customVidRef.current) {
        customVidRef.current.pause();
        customVidRef.current.src = "";
      }
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const stopPlayback = () => {
    playingRef.current = false;
    setIsPlaying(false);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
  };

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

  useEffect(() => {
    fetchVerses(surah, fromAyah, toAyah, reciter, spokenBasmalah, transEdition);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reciter, spokenBasmalah, transEdition]);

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

  // Upload either a VIDEO (MP4/WebM — rain, sea, sky, Makkah) OR a PHOTO from phone!
  const handleBgMediaUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (customBgUrl) URL.revokeObjectURL(customBgUrl);
    if (customVidRef.current) {
      customVidRef.current.pause();
      customVidRef.current.src = "";
      customVidRef.current = null;
    }
    customImgRef.current = null;

    const url = URL.createObjectURL(file);
    if (file.type.startsWith("video/")) {
      const vid = document.createElement("video");
      vid.src = url;
      vid.muted = true; // ZERO background audio — pure Qari voice only!
      vid.loop = true;
      vid.playsInline = true;
      vid.onloadeddata = () => {
        customVidRef.current = vid;
        setCustomBgUrl(url);
        setCustomBgKind("video");
        vid.play().catch(() => {});
        setStatusMsg(isEn ? "Cinematic video background applied (muted)!" : "تم تطبيق فيديو الخلفية السينمائي (صامت — صوت القارئ فقط)!");
      };
    } else {
      const img = new Image();
      img.onload = () => {
        customImgRef.current = img;
        setCustomBgUrl(url);
        setCustomBgKind("image");
        setStatusMsg(isEn ? "Custom background photo applied!" : "تم تطبيق صورة الخلفية المخصصة بنجاح!");
      };
      img.src = url;
    }
    e.target.value = "";
  };

  const clearCustomBg = () => {
    if (customBgUrl) URL.revokeObjectURL(customBgUrl);
    if (customVidRef.current) {
      customVidRef.current.pause();
      customVidRef.current.src = "";
      customVidRef.current = null;
    }
    customImgRef.current = null;
    setCustomBgUrl(null);
    setCustomBgKind(null);
  };

  // Live preview render loop (runs in both Step 2 Style & Step 3 Export)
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
          let ayahP = 0.65;
          if (isPlaying && audioRef.current && Number.isFinite(audioRef.current.duration) && audioRef.current.duration > 0) {
            ayahP = Math.max(0, Math.min(1, audioRef.current.currentTime / audioRef.current.duration));
          } else if (!isPlaying) {
            // Gentle demo cycle for word_glow preview when paused
            ayahP = textAnim === "word_glow" ? (t * 0.22) % 1 : 1;
          }
          renderQuranCinemaFrame70({
            ctx,
            w: canvas.width,
            h: canvas.height,
            verse: v,
            surahNameAr,
            qariLabel: isEn ? activeQari.nameEn : `بصوت: ${activeQari.nameAr}`,
            isEn,
            isTransRtl,
            backdrop: activeBackdrop,
            frameStyle,
            textAnim,
            fontStyle,
            waveStyle,
            fontSizeScale,
            bgDim,
            showTranslation,
            showTafsir,
            channelName,
            customImage: customImgRef.current,
            customVideo: customVidRef.current,
            timeSec: t,
            ayahProgress: ayahP,
            pulse: isPlaying ? 0.85 : 0.16,
          });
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
  }, [
    step,
    aspect,
    verses,
    activeIdx,
    isPlaying,
    backdropId,
    frameStyle,
    textAnim,
    fontStyle,
    waveStyle,
    fontSizeScale,
    bgDim,
    showTranslation,
    showTafsir,
    channelName,
    customBgUrl,
    customBgKind,
    surahNameAr,
    reciter,
    transEdition,
  ]);

  // Exact Ayah-by-Ayah Audio Playback (with Speed & Repeat support!)
  const playFromIndex = (idx: number, repNum = 0) => {
    const list = versesRef.current;
    if (!list[idx]) {
      stopPlayback();
      return;
    }
    setActiveIdx(idx);
    repeatDoneRef.current = repNum;
    playingRef.current = true;
    setIsPlaying(true);

    if (customVidRef.current && customVidRef.current.paused) {
      customVidRef.current.play().catch(() => {});
    }

    if (!audioRef.current) {
      audioRef.current = new Audio();
      audioRef.current.crossOrigin = "anonymous";
    }
    const audio = audioRef.current;
    audio.playbackRate = reciteRate;
    const maxReps = list[idx].isBasmalah ? 1 : repeatCount;

    audio.onended = () => {
      if (!playingRef.current) return;
      if (repNum + 1 < maxReps) {
        playFromIndex(idx, repNum + 1);
      } else if (idx + 1 < versesRef.current.length) {
        playFromIndex(idx + 1, 0);
      } else {
        stopPlayback();
      }
    };
    audio.onerror = () => {
      if (!playingRef.current) return;
      if (idx + 1 < versesRef.current.length) {
        playFromIndex(idx + 1, 0);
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

  // Download HD PNG Card of current Ayah
  const downloadHdPng = async () => {
    const v = verses[activeIdx];
    if (!v) return;
    try {
      await document.fonts?.ready;
    } catch {
      // ignore
    }
    const { w, h } = getQuranCanvasDims70(aspect, "1080p");
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    renderQuranCinemaFrame70({
      ctx,
      w,
      h,
      verse: v,
      surahNameAr,
      qariLabel: isEn ? activeQari.nameEn : `بصوت: ${activeQari.nameAr}`,
      isEn,
      isTransRtl,
      backdrop: activeBackdrop,
      frameStyle,
      textAnim: "sacred_fade",
      fontStyle,
      waveStyle,
      fontSizeScale,
      bgDim,
      showTranslation,
      showTafsir,
      channelName,
      customImage: customImgRef.current,
      customVideo: customVidRef.current,
      timeSec: 1.8,
      ayahProgress: 1,
      pulse: 0.42,
    });
    const a = document.createElement("a");
    a.download = `wamda-quran-s${surah}-a${v.numberInSurah}.png`;
    a.href = c.toDataURL("image/png");
    a.click();
    setStatusMsg(isEn ? `HD ${w}×${h} Card Downloaded!` : `تم تحميل بطاقة الآية بجودة ${w}×${h} HD!`);
  };

  // Download ALL Ayahs as Carousel PNG Cards (for Instagram / Facebook / WhatsApp Status!)
  const downloadCarouselPngs = async () => {
    if (verses.length === 0) return;
    try {
      await document.fonts?.ready;
    } catch {
      // ignore
    }
    const { w, h } = getQuranCanvasDims70(aspect, "1080p");
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const ctx = c.getContext("2d");
    if (!ctx) return;

    for (let i = 0; i < verses.length; i++) {
      renderQuranCinemaFrame70({
        ctx,
        w,
        h,
        verse: verses[i],
        surahNameAr,
        qariLabel: isEn ? activeQari.nameEn : `بصوت: ${activeQari.nameAr}`,
        isEn,
        isTransRtl,
        backdrop: activeBackdrop,
        frameStyle,
        textAnim: "sacred_fade",
        fontStyle,
        waveStyle,
        fontSizeScale,
        bgDim,
        showTranslation,
        showTafsir,
        channelName,
        customImage: customImgRef.current,
        customVideo: customVidRef.current,
        timeSec: 1.5 + i * 0.7,
        ayahProgress: 1,
        pulse: 0.38,
      });
      const a = document.createElement("a");
      a.download = `wamda-quran-s${surah}-card-${String(i + 1).padStart(2, "0")}.png`;
      a.href = c.toDataURL("image/png");
      a.click();
      await new Promise((r) => setTimeout(r, 260));
    }
    setStatusMsg(
      isEn
        ? `Exported ${verses.length} HD Carousel PNG cards!`
        : `تم تحميل ${verses.length} بطاقات كاروسيل PNG بجودة HD!`
    );
  };

  const copyViralCaption = async () => {
    const caption = buildViralQuranCaption70(surahNameAr, fromAyah, toAyah, activeQari.nameAr, channelName.trim());
    try {
      await navigator.clipboard.writeText(caption);
      setStatusMsg(isEn ? "Viral caption & hashtags copied!" : "تم نسخ كابشن وهاشتاجات النشر الفيرال!");
    } catch {
      setStatusMsg(isEn ? "Copy unavailable on this browser." : "تعذر النسخ التلقائي على هذا المتصفح.");
    }
  };

  // v7.0 Android-Safe Native MP4 (1080p/720p) Export + Video BG + Word-by-Word Karaoke + Speed + Repeat!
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

      if (customVidRef.current && customVidRef.current.paused) {
        await customVidRef.current.play().catch(() => {});
      }

      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      audioCtx = new AudioCtx();
      const decodedBuffers: Array<{ verse: QuranVerse70; buffer: AudioBuffer }> = [];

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
        const reps = verses[i].isBasmalah ? 1 : repeatCount;
        for (let r = 0; r < reps; r++) {
          decodedBuffers.push({ verse: verses[i], buffer: buf });
        }
      }

      if (decodedBuffers.length === 0) {
        throw new Error("No audio decoded");
      }

      const { w: expW, h: expH } = getQuranCanvasDims70(aspect, exportQuality);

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

      const mime = pickBestQuranVideoMime70();
      const recorder = mime
        ? new MediaRecorder(combined, {
            mimeType: mime,
            videoBitsPerSecond: exportQuality === "1080p" ? 5_500_000 : 3_200_000,
          })
        : new MediaRecorder(combined);
      const chunks: BlobPart[] = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunks.push(ev.data);
      };

      const rate = Math.max(0.75, Math.min(1.3, reciteRate));
      const totalSec = Math.max(0.5, decodedBuffers.reduce((s, d) => s + d.buffer.duration / rate, 0));

      const qariLabel = isEn ? activeQari.nameEn : `بصوت: ${activeQari.nameAr}`;

      // Pre-render Frame 1 before starting recorder
      renderQuranCinemaFrame70({
        ctx: expCtx,
        w: expW,
        h: expH,
        verse: decodedBuffers[0].verse,
        surahNameAr,
        qariLabel,
        isEn,
        isTransRtl,
        backdrop: activeBackdrop,
        frameStyle,
        textAnim,
        fontStyle,
        waveStyle,
        fontSizeScale,
        bgDim,
        showTranslation,
        showTafsir,
        channelName,
        customImage: customImgRef.current,
        customVideo: customVidRef.current,
        timeSec: 0,
        ayahProgress: 0.02,
        pulse: 0.2,
      });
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
        const clipDur = Math.max(0.25, buffer.duration / rate);
        const src = audioCtx.createBufferSource();
        src.buffer = buffer;
        src.playbackRate.value = rate;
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
              const livePulse = Math.max(0.16, Math.min(1.2, (sum / (24 * 145)) * 1.4));
              const ayahP = Math.max(0, Math.min(1, localSec / clipDur));

              renderQuranCinemaFrame70({
                ctx: expCtx,
                w: expW,
                h: expH,
                verse,
                surahNameAr,
                qariLabel,
                isEn,
                isTransRtl,
                backdrop: activeBackdrop,
                frameStyle,
                textAnim,
                fontStyle,
                waveStyle,
                fontSizeScale,
                bgDim,
                showTranslation,
                showTafsir,
                channelName,
                customImage: customImgRef.current,
                customVideo: customVidRef.current,
                timeSec: globalSec,
                ayahProgress: ayahP,
                pulse: livePulse,
              });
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
            if (localSec < clipDur + 0.15) {
              rafId = requestAnimationFrame(renderLoop);
            } else {
              doneClip();
            }
          };

          rafId = requestAnimationFrame(renderLoop);
          src.onended = () => doneClip();
        });
        elapsedBefore += clipDur;
      }

      const rawBlob = await new Promise<Blob>((resolve) => {
        recorder.onstop = () => resolve(new Blob(chunks, { type: mime || "video/webm" }));
        if (recorder.state !== "inactive") recorder.stop();
        else resolve(new Blob(chunks, { type: mime || "video/webm" }));
      });
      let blob = rawBlob;
      if (mime.toLowerCase().includes("mp4")) {
        try {
          const remuxed = await remuxFragmentedMp4ToStandard(rawBlob);
          blob = await fixMp4DurationForReels(remuxed, Math.max(1, elapsedBefore));
        } catch {
          blob = rawBlob;
        }
      }

      combined.getTracks().forEach((t) => t.stop());

      if (exportCancelRef.current.cancelled) {
        throw new Error("CANCELLED");
      }

      const ext = mime.toLowerCase().includes("mp4") ? "mp4" : "webm";
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `wamda-quran-7.0-s${surah}-${reciter}-${exportQuality}.${ext}`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
      setExportProgress(100);
      setStatusMsg(
        isEn
          ? `Cinema Quran Reel (${exportQuality} ${ext.toUpperCase()}) downloaded!`
          : `تم تحميل فيديو القرآن السينمائي (${exportQuality} ${ext.toUpperCase()}) بنجاح!`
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

  // WAMDA V119 IMPERIAL: 1-Tap Viral Quran Preset, 1080x1920 Luxury Cover PNG & Native Share Pack
  const applyImperialQuranPresetV119 = (preset: (typeof QURAN_VIRAL_PRESETS_V119)[number]) => {
    setSurah(preset.surah);
    setFromAyah(preset.fromAyah);
    setToAyah(preset.toAyah);
    setReciter(preset.reciter);
    setStatusMsg(
      isEn
        ? `Loaded ${preset.titleEn} — tap Load Verses to preview!`
        : `👑 تم ضبط ${preset.titleAr} — اضغط «تحميل الآيات والتلاوة» للمعاينة الفورية!`
    );
    setErrorMsg("");
  };

  const handleExportQuranCoverV119 = () => {
    const sampleAyah = verses[activeIdx]?.text || verses[0]?.text || "";
    const url = renderQuranLuxuryCoverPngV119({
      surahNameAr: surahNameAr || `سورة ${surah}`,
      ayahRangeLabel: `الآيات ${fromAyah} – ${toAyah}`,
      reciterLabel: reciter,
      channelName: channelName || "@WamdaQuran",
      sampleAyahText: sampleAyah,
    });
    if (!url) return;
    const a = document.createElement("a");
    a.href = url;
    a.download = `wamda-quran-cover-1080x1920-s${surah}.png`;
    a.click();
    setStatusMsg(isEn ? "Luxury 1080x1920 Cover PNG saved!" : "👑 تم تحميل غلاف ريلز القرآن الفخم 1080×1920!");
  };

  const handleShareQuranPackV119 = async () => {
    const pack = buildImperialPublishPackV119({
      studio: "quran",
      topic: `${surahNameAr || `سورة ${surah}`} (${fromAyah}-${toAyah})`,
      brand: channelName || "@WamdaQuran",
      isEn,
    });
    const res = await shareMediaNativeV119({
      title: pack.titles[0],
      text: pack.fullCopyText,
    });
    setStatusMsg(
      res === "shared"
        ? isEn
          ? "Shared Quran Viral Pack!"
          : "📤 تم فتح المشاركة الفورية لحزمة النشر القرآنية!"
        : isEn
        ? "Copied Viral Quran Publish Pack!"
        : "📋 تم نسخ حزمة النشر القرآنية الكاملة (العناوين + الوصف + 12 هاشتاج)!"
    );
  };

  const previewMaxWClass =
    aspect === "9:16" ? "max-w-[240px]" : aspect === "1:1" ? "max-w-[270px]" : "max-w-[360px]";

  return (
    <div dir={isEn ? "ltr" : "rtl"} className="rounded-3xl bg-[#090b12] border border-amber-400/40 p-3.5 sm:p-4 space-y-3.5 shadow-2xl">
      {/* Clean Header */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div>
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="px-2 py-0.5 rounded-lg bg-gradient-to-r from-amber-300 via-yellow-300 to-emerald-400 text-slate-950 text-[10px] font-black">
              QURAN STUDIO 8.0 ROYAL MIRACLE ✨
            </span>
            <h2 className="text-sm sm:text-base font-black text-white">
              {isEn ? "Viral Quran Cinema Studio" : "استوديو ريلز القرآن السينمائي (بدون موسيقى)"}
            </h2>
          </div>
          <p className="text-[11px] text-white/60 mt-0.5">
            {isEn
              ? "Word-by-word glow • Video/Photo BG • 4 Islamic frames • 9:16 / 1:1 / 16:9 MP4"
              : "تظليل كلمة بكلمة • خلفية فيديو/صورة • 4 إطارات فاخرة • تصدير MP4 بكل المقاسات"}
          </p>
        </div>
      </div>

      {/* WAMDA V119 IMPERIAL: 1-Tap High-Retention Quran Viral Packages */}
      <div className="rounded-2xl bg-gradient-to-r from-amber-500/10 via-emerald-500/10 to-amber-500/10 border border-amber-400/30 p-2.5 space-y-2">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <span className="text-[11px] font-black text-amber-200">
            👑 {isEn ? "Imperial 1-Tap Viral Quran Presets" : "قوالب ريلز قرآنية فاخرة جاهزة بضغطة واحدة"}
          </span>
          <span className="text-[10px] font-bold text-emerald-300/90">
            {isEn ? "100% Pure Recitation • Zero Music" : "تلاوة نقية 100% • بدون موسيقى"}
          </span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
          {QURAN_VIRAL_PRESETS_V119.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => applyImperialQuranPresetV119(preset)}
              className="text-right rounded-xl px-2.5 py-2 bg-black/45 hover:bg-amber-400/15 border border-white/10 hover:border-amber-300/50 transition active:scale-95"
            >
              <div className="text-[9.5px] font-black text-amber-300">{preset.badge}</div>
              <div className="text-[11px] font-black text-white truncate mt-0.5">
                {isEn ? preset.titleEn : preset.titleAr}
              </div>
              <div className="text-[9.5px] text-white/55 truncate">{preset.vibeNote}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Clean 3-Step Mobile Stepper */}
      <div className="grid grid-cols-3 gap-1.5">
        {(
          [
            ["select", isEn ? "1. Surah & Qari" : "1. السورة والقارئ"],
            ["style", isEn ? "2. Cinema Look" : "2. الإخراج والشكل"],
            ["export", isEn ? "3. Preview & MP4" : "3. معاينة وتصدير"],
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

      {/* STEP 1: SURAH, VIRAL PRESETS, QARI, SPEED & REPEAT */}
      {step === "select" && (
        <div className="space-y-3">
          {/* 16 Viral Mood Presets */}
          <div className="space-y-1">
            <div className="text-[10.5px] font-black text-amber-200/90">
              {isEn ? "16 Viral Quran Mood Clips (1-Tap):" : "🔥 16 مقطع قرآني فيرال جاهز بضغطة:"}
            </div>
            <div className="flex gap-1.5 overflow-x-auto pb-1">
              {QURAN_VIRAL_PRESETS_70.map((p) => (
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
          </div>

          {/* Search Ayah */}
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

          {/* Surah & Clear Labeled Ayah Range */}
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

          {/* 16 Verified Qaris Grid */}
          <div className="space-y-1.5">
            <div className="text-[11px] font-black text-amber-200">
              {isEn ? "Choose Verified Reciter (16 Qaris):" : "اختر القارئ (16 قارئ شغالين 100% بمزامنة دقيقة):"}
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

          {/* Basmalah, Translation, Speed & Memorization Repeat */}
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

          {/* Speed & Memorization Repeat Bar */}
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-xl bg-white/[0.04] border border-white/10 p-2 flex items-center justify-between gap-1">
              <span className="text-[10.5px] font-bold text-white/75">{isEn ? "Speed:" : "السرعة:"}</span>
              <div className="flex gap-1">
                {[0.85, 1.0, 1.15].map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setReciteRate(r)}
                    className={`px-2 py-1 rounded-lg text-[10px] font-black ${
                      reciteRate === r ? "bg-amber-400 text-slate-950" : "bg-white/10 text-white/80"
                    }`}
                  >
                    {r}x
                  </button>
                ))}
              </div>
            </div>
            <div className="rounded-xl bg-white/[0.04] border border-white/10 p-2 flex items-center justify-between gap-1">
              <span className="text-[10.5px] font-bold text-white/75">{isEn ? "Repeat:" : "تكرار للحفظ:"}</span>
              <div className="flex gap-1">
                {[1, 2, 3].map((rep) => (
                  <button
                    key={rep}
                    type="button"
                    onClick={() => setRepeatCount(rep)}
                    className={`px-2 py-1 rounded-lg text-[10px] font-black ${
                      repeatCount === rep ? "bg-emerald-400 text-slate-950" : "bg-white/10 text-white/80"
                    }`}
                  >
                    {rep}x
                  </button>
                ))}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setStep("style")}
            className="w-full py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-amber-400/40 text-amber-200 text-xs font-black"
          >
            {isEn ? "Next: Cinema Look & Video BG →" : "التالي: الإخراج السينمائي والخلفية ←"}
          </button>
        </div>
      )}

      {/* STEP 2: 7.0 CINEMA LOOK, VIDEO/PHOTO BG, ASPECT, FRAMES, ANIMATIONS & LIVE PREVIEW */}
      {step === "style" && (
        <div className="space-y-3">
          {/* Live Preview Stage */}
          <div className="flex justify-center">
            <canvas
              ref={canvasRef}
              width={previewDims.w}
              height={previewDims.h}
              className={`w-full ${previewMaxWClass} rounded-2xl border border-amber-400/40 shadow-2xl bg-black`}
            />
          </div>

          {/* Aspect Ratio Selector */}
          <div className="grid grid-cols-3 gap-1.5">
            {(
              [
                ["9:16", isEn ? "📱 9:16 Reels" : "📱 9:16 ريلز"],
                ["1:1", isEn ? "⬜ 1:1 Post" : "⬜ 1:1 بوست"],
                ["16:9", isEn ? "📺 16:9 YouTube" : "📺 16:9 يوتيوب"],
              ] as [QuranAspect70, string][]
            ).map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                onClick={() => setAspect(k)}
                className={`py-2 rounded-xl text-[11px] font-black border ${
                  aspect === k ? "bg-cyan-400/25 border-cyan-300 text-cyan-100" : "bg-white/[0.04] border-white/10 text-white/75"
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>

          {/* 6 Living Animated Backdrops */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
            {QURAN_BACKDROPS_70.map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => {
                  setBackdropId(b.id);
                  clearCustomBg();
                }}
                className={`py-2 px-2.5 rounded-xl text-[11px] font-black border ${
                  backdropId === b.id && !customBgUrl
                    ? "bg-amber-400/25 border-amber-300 text-white"
                    : "bg-white/[0.04] border-white/10 text-white/80"
                }`}
              >
                {isEn ? b.en : b.ar}
              </button>
            ))}
          </div>

          {/* Upload Video OR Photo Background */}
          <div className="flex gap-2">
            <label className="flex-1 text-center py-2.5 rounded-xl bg-indigo-500/20 hover:bg-indigo-500/30 border border-indigo-400/40 text-indigo-100 text-xs font-black cursor-pointer">
              🎬 {isEn ? "Upload Video or Photo BG from Phone" : "ارفع فيديو خلفية (مطر/بحر/حرم) أو صورة من موبايلك"}
              <input type="file" accept="video/*,image/*" onChange={handleBgMediaUpload} className="hidden" />
            </label>
            {customBgUrl && (
              <button
                type="button"
                onClick={clearCustomBg}
                className="px-3 py-2.5 rounded-xl bg-rose-500/20 border border-rose-400/40 text-rose-200 text-xs font-black"
              >
                ✕
              </button>
            )}
          </div>

          {customBgUrl && (
            <label className="rounded-xl bg-white/[0.04] border border-white/10 p-2.5 text-[11px] font-bold text-white/85 flex items-center justify-between gap-2">
              <span>{isEn ? "BG Darkness:" : "تعتيم الخلفية لوضوح الآية:"}</span>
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

          {/* 4 Luxury Islamic Frames */}
          <div className="space-y-1">
            <div className="text-[10.5px] font-black text-white/70">{isEn ? "Frame Style:" : "الإطار الإسلامي:"}</div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
              {(
                [
                  ["mushaf_gold", isEn ? "📜 Gold Mushaf" : "📜 مصحف مذهّب"],
                  ["mihrab_arch", isEn ? "🕌 Mihrab Arch" : "🕌 قوس المحراب"],
                  ["glass_card", isEn ? "💎 Glass Card" : "💎 بطاقة زجاجية"],
                  ["cinematic_clean", isEn ? "🎬 Full Bleed" : "🎬 سينمائي حر"],
                ] as [QuranFrameStyle70, string][]
              ).map(([k, lbl]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setFrameStyle(k)}
                  className={`py-1.5 px-2 rounded-xl text-[10.5px] font-black border ${
                    frameStyle === k ? "bg-amber-400/25 border-amber-300 text-white" : "bg-white/[0.04] border-white/10 text-white/75"
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
          </div>

          {/* 3 Text Animations (Word-by-Word Karaoke Glow!) */}
          <div className="space-y-1">
            <div className="text-[10.5px] font-black text-white/70">{isEn ? "Ayah Animation:" : "حركة الآية:"}</div>
            <div className="grid grid-cols-3 gap-1.5">
              {(
                [
                  ["word_glow", isEn ? "✨ Word Glow" : "✨ تظليل كلمة بكلمة"],
                  ["cinematic_rise", isEn ? "🌊 Rise & Fade" : "🌊 صعود سينمائي"],
                  ["sacred_fade", isEn ? "🌟 Sacred Aura" : "🌟 توهج نوراني"],
                ] as [QuranTextAnim70, string][]
              ).map(([k, lbl]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setTextAnim(k)}
                  className={`py-1.5 px-2 rounded-xl text-[10.5px] font-black border ${
                    textAnim === k ? "bg-emerald-400/25 border-emerald-300 text-emerald-100" : "bg-white/[0.04] border-white/10 text-white/75"
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
          </div>

          {/* Arabic Font & Audio Waveform Style */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <select
              value={fontStyle}
              onChange={(e) => setFontStyle(e.target.value as QuranFontStyle70)}
              className="rounded-xl bg-black/60 border border-white/15 px-2.5 py-2 text-[11px] text-white font-bold"
            >
              <option value="amiri">الخط: أميري عثماني كلاسيك</option>
              <option value="naskh">الخط: نسخ المصحف</option>
              <option value="cairo">الخط: القاهرة العصري</option>
              <option value="modern">الخط: تجوّل ناعم</option>
            </select>
            <div className="grid grid-cols-4 gap-1">
              {(
                [
                  ["bars", isEn ? "📊 Bars" : "📊 أعمدة"],
                  ["silk", isEn ? "〰️ Silk" : "〰️ موجة"],
                  ["halo", isEn ? "✨ Halo" : "✨ هالة"],
                  ["none", isEn ? "✕ Off" : "✕ بدون"],
                ] as [QuranWaveStyle70, string][]
              ).map(([k, lbl]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setWaveStyle(k)}
                  className={`py-1.5 rounded-xl text-[10.5px] font-black border ${
                    waveStyle === k ? "bg-amber-400/25 border-amber-300 text-white" : "bg-white/[0.04] border-white/10 text-white/70"
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
          </div>

          {/* Font Size & Channel Watermark */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <label className="rounded-xl bg-white/[0.04] border border-white/10 p-2.5 text-[11px] font-bold text-white/85 flex items-center justify-between gap-2">
              <span>{isEn ? "Font Size:" : "حجم الخط:"}</span>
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
            {isEn ? "Go to Preview & MP4 Export →" : "انتقل للمعاينة والتصدير MP4 ←"}
          </button>
        </div>
      )}

      {/* STEP 3: LIVE STAGE, EXACT AUDIO SYNC, MP4 EXPORT, CAROUSEL & VIRAL CAPTION */}
      {step === "export" && (
        <div className="space-y-3">
          <div className="flex justify-center">
            <canvas
              ref={canvasRef}
              width={previewDims.w}
              height={previewDims.h}
              className={`w-full ${aspect === "9:16" ? "max-w-[290px]" : aspect === "1:1" ? "max-w-[310px]" : "max-w-[420px]"} rounded-2xl border border-amber-400/40 shadow-2xl bg-black`}
            />
          </div>

          {/* Exact Ayah Selector Strip */}
          {verses.length > 0 && (
            <div className="flex gap-1.5 overflow-x-auto pb-1">
              {verses.map((v, i) => (
                <button
                  key={`${v.numberInSurah}_${i}`}
                  type="button"
                  onClick={() => playFromIndex(i, 0)}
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

          {/* Playback + Viral Tools Row */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={verses.length === 0 || exporting}
              onClick={() => {
                if (isPlaying) {
                  stopPlayback();
                } else {
                  playFromIndex(activeIdx >= verses.length ? 0 : activeIdx, 0);
                }
              }}
              className="py-2.5 rounded-xl bg-amber-400 text-slate-950 text-xs font-black disabled:opacity-60"
            >
              {isPlaying ? (isEn ? "⏹ Stop Preview" : "⏹ إيقاف المعاينة") : isEn ? "▶ Play Synced Preview" : "▶ تشغيل المعاينة الحية"}
            </button>
            <button
              type="button"
              disabled={verses.length === 0 || exporting}
              onClick={copyViralCaption}
              className="py-2.5 rounded-xl bg-indigo-500/25 hover:bg-indigo-500/35 border border-indigo-400/40 text-indigo-100 text-xs font-black disabled:opacity-60"
            >
              📋 {isEn ? "Copy Viral Caption" : "نسخ كابشن وهاشتاجات"}
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={verses.length === 0 || exporting}
              onClick={downloadHdPng}
              className="py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 text-white text-[11px] font-black disabled:opacity-60"
            >
              🖼️ {isEn ? "Save Ayah PNG" : "حفظ الآية صورة PNG"}
            </button>
            <button
              type="button"
              disabled={verses.length === 0 || exporting}
              onClick={downloadCarouselPngs}
              className="py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 text-amber-200 text-[11px] font-black disabled:opacity-60"
            >
              🗂️ {isEn ? "All Carousel PNGs" : "كاروسيل كل الآيات PNG"}
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={exporting}
              onClick={handleExportQuranCoverV119}
              className="py-2.5 rounded-xl bg-gradient-to-r from-amber-500/25 to-emerald-500/25 hover:from-amber-500/35 hover:to-emerald-500/35 border border-amber-300/45 text-amber-100 text-[11px] font-black disabled:opacity-60"
            >
              👑 {isEn ? "1080×1920 Luxury Cover" : "غلاف ريلز فخم 1080×1920"}
            </button>
            <button
              type="button"
              disabled={exporting}
              onClick={handleShareQuranPackV119}
              className="py-2.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/45 text-emerald-100 text-[11px] font-black disabled:opacity-60"
            >
              📤 {isEn ? "Share Viral Pack" : "مشاركة + حزمة النشر"}
            </button>
          </div>

          {/* Quality Selector */}
          <div className="grid grid-cols-2 gap-2">
            {(["1080p", "720p"] as ExportQuality70[]).map((q) => (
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
                  ? isEn ? `🎬 1080p Full HD (${aspect})` : `🎬 جودة فائقة 1080p (${aspect})`
                  : isEn ? `⚡ 720p Fast (${aspect})` : `⚡ سريع للموبايل 720p (${aspect})`}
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
                  ? `Exporting Cinema MP4 (${exportQuality})... ${exportProgress}%`
                  : `جاري تصدير الفيديو السينمائي (${exportQuality})... ${exportProgress}%`
                : isEn
                ? `⬇️ Export Cinema Quran MP4 (${exportQuality})`
                : `⬇️ تصدير فيديو القرآن السينمائي (${exportQuality} MP4 • بدون موسيقى)`}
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
