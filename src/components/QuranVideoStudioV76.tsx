"use client";
import React, { useState, useEffect, useRef } from "react";
import {
  SURAH_LIST_V76,
  QURAN_QARIS_V76,
  QURAN_THEMES_V76,
  QURAN_QUICK_PRESETS_V76,
  QuranThemeIdV76,
  getQuranThemeV76,
  toArabicIndicDigitsV76,
} from "../lib/quranCatalogV76";
import { exportStandardMp4WithWebCodecs } from "../lib/standardMp4Encoder";

type Props = {
  isEn: boolean;
  channelHandle?: string;
};

interface VerifiedVerseV76 {
  numberInSurah: number;
  globalNumber: number;
  textUthmani: string;
  audioUrl: string;
  tafsirMuyassar: string;
  translationEn: string;
}

interface SyncedVerseV76 extends VerifiedVerseV76 {
  durationSec: number;
}

type AspectKey = "9:16" | "16:9" | "1:1";
type SubModeKey = "none" | "tafsir" | "english";

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function wrapArabicLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = String(text || "")
    .replace(/\s+/g, " ")
    .trim()
    .split(" ")
    .filter(Boolean);
  if (words.length === 0) return [];
  const lines: string[] = [];
  let current = "";
  for (let i = 0; i < words.length; i++) {
    const test = current ? current + " " + words[i] : words[i];
    if (ctx.measureText(test).width <= maxWidth || !current) {
      current = test;
    } else {
      lines.push(current);
      current = words[i];
    }
  }
  if (current) lines.push(current);
  return lines;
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

// Draw classic 8-point Islamic geometric star ornament
function drawIslamicStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  color: string,
  alpha: number
) {
  ctx.save();
  ctx.translate(cx, cy);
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
  ctx.arc(0, 0, r * 0.25, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function getDimensions(aspect: AspectKey): { W: number; H: number } {
  if (aspect === "16:9") return { W: 1280, H: 720 };
  if (aspect === "1:1") return { W: 1080, H: 1080 };
  return { W: 720, H: 1280 };
}

export default function QuranVideoStudioV76({ isEn, channelHandle }: Props) {
  const [surahNum, setSurahNum] = useState(2);
  const [fromAyah, setFromAyah] = useState(255);
  const [toAyah, setToAyah] = useState(255);
  const [surahSearch, setSurahSearch] = useState("");
  const [reciter, setReciter] = useState("ar.alafasy");
  const [themeId, setThemeId] = useState<QuranThemeIdV76>("makkah_gold");
  const [aspect, setAspect] = useState<AspectKey>("9:16");
  const [subMode, setSubMode] = useState<SubModeKey>("tafsir");
  const [showHandle, setShowHandle] = useState(true);
  const [bgImg, setBgImg] = useState<HTMLImageElement | null>(null);

  const [surahNameAr, setSurahNameAr] = useState("سُورَةُ البَقَرَةِ");
  const [verses, setVerses] = useState<VerifiedVerseV76[]>([]);
  const [loadingVerses, setLoadingVerses] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  // Live preview state
  const [previewPlaying, setPreviewPlaying] = useState(false);
  const [previewIdx, setPreviewIdx] = useState(0);
  const previewAudioRef = useRef<HTMLAudioElement | null>(null);
  const previewTimeRef = useRef(0);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Export state
  const [exporting, setExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);
  const [exportStatus, setExportStatus] = useState("");
  const [exportedUrl, setExportedUrl] = useState("");
  const [exportedExt, setExportedExt] = useState("mp4");
  const abortRef = useRef(false);

  const activeSurahMeta = SURAH_LIST_V76[surahNum - 1] || SURAH_LIST_V76[0];
  const activeQariMeta = (() => {
    for (let i = 0; i < QURAN_QARIS_V76.length; i++) {
      if (QURAN_QARIS_V76[i].id === reciter) return QURAN_QARIS_V76[i];
    }
    return QURAN_QARIS_V76[0];
  })();
  const cleanHandle = (channelHandle || "@WamdaWai").trim();

  // Fetch verified verses from AlQuran.cloud via our server route (ZERO AI)
  const fetchVerifiedVerses = async (
    sNum = surahNum,
    fromA = fromAyah,
    toA = toAyah,
    qariId = reciter
  ) => {
    stopPreview();
    setLoadingVerses(true);
    setErrorMsg("");
    setExportedUrl("");
    try {
      const res = await fetch("/api/quran-studio", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          surah: sNum,
          fromAyah: fromA,
          toAyah: toA,
          reciter: qariId,
        }),
      });
      const data = await res.json();
      if (!res.ok || !Array.isArray(data.verses) || data.verses.length === 0) {
        setErrorMsg(
          String(
            data.error ||
              (isEn
                ? "Could not load verified Quran verses. Please try again."
                : "تعذّر تحميل الآيات الموثّقة حالياً، حاول مرة أخرى.")
          )
        );
        return;
      }
      setSurahNameAr(String(data.surahNameAr || `سورة ${activeSurahMeta.nameAr}`));
      setVerses(data.verses);
      setPreviewIdx(0);
      previewTimeRef.current = 0;
    } catch {
      setErrorMsg(
        isEn
          ? "Network error while fetching verified Mushaf text."
          : "خطأ في الاتصال أثناء جلب النص العثماني الموثّق، تأكد من الإنترنت."
      );
    } finally {
      setLoadingVerses(false);
    }
  };

  // Auto-load Ayat Al-Kursi on first open so user sees instant luxury preview
  useEffect(() => {
    fetchVerifiedVerses(2, 255, 255, "ar.alafasy");
    return () => {
      if (previewAudioRef.current) {
        previewAudioRef.current.pause();
        previewAudioRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const stopPreview = () => {
    setPreviewPlaying(false);
    if (previewAudioRef.current) {
      previewAudioRef.current.pause();
      previewAudioRef.current.currentTime = 0;
    }
  };

  const playAyahAt = (idx: number, list: VerifiedVerseV76[]) => {
    if (idx >= list.length) {
      setPreviewPlaying(false);
      setPreviewIdx(0);
      return;
    }
    setPreviewIdx(idx);
    const v = list[idx];
    if (!v.audioUrl) {
      setPreviewPlaying(false);
      return;
    }
    const proxied = "/api/quran-studio?audioUrl=" + encodeURIComponent(v.audioUrl);
    if (previewAudioRef.current) {
      previewAudioRef.current.pause();
    }
    const audio = new Audio(proxied);
    previewAudioRef.current = audio;
    audio.onended = () => {
      playAyahAt(idx + 1, list);
    };
    audio.onerror = () => {
      setPreviewPlaying(false);
    };
    audio.play().catch(() => {
      setPreviewPlaying(false);
    });
  };

  const togglePreview = () => {
    if (verses.length === 0) return;
    if (previewPlaying) {
      stopPreview();
    } else {
      setPreviewPlaying(true);
      playAyahAt(previewIdx < verses.length ? previewIdx : 0, verses);
    }
  };

  const handleBgUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => setBgImg(img);
      img.src = String(reader.result || "");
    };
    reader.readAsDataURL(file);
  };

  // Luxury Islamic Cinema Frame Renderer (used for BOTH live preview & HD MP4 export!)
  const renderQuranFrame = (
    ctx: CanvasRenderingContext2D,
    W: number,
    H: number,
    globalSec: number,
    verse: VerifiedVerseV76 | null,
    localT: number,
    verseDur: number,
    totalProgress: number
  ) => {
    const th = getQuranThemeV76(themeId);
    const isWide = W >= H;
    const isSquare = W === H;
    const mushafFont = 'Amiri, "Traditional Arabic", "Scheherazade New", Georgia, serif';
    const uiFont = '"Cairo", "Tajawal", sans-serif';

    ctx.save();

    // 1. Background Gradient
    const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
    bgGrad.addColorStop(0, th.bgTop);
    bgGrad.addColorStop(1, th.bgBottom);
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    // 2. Optional Custom Nature Background with gentle slow Ken Burns drift
    if (bgImg && bgImg.complete && bgImg.naturalWidth > 0) {
      const zoom = 1.04 + Math.sin(globalSec * 0.14) * 0.04;
      const ir = bgImg.naturalWidth / bgImg.naturalHeight;
      const tr = W / H;
      let dw = W * zoom;
      let dh = H * zoom;
      if (ir > tr) dw = dh * ir;
      else dh = dw / ir;
      ctx.save();
      ctx.globalAlpha = th.isLight ? 0.25 : 0.44;
      ctx.drawImage(bgImg, (W - dw) / 2, (H - dh) / 2, dw, dh);
      ctx.restore();

      const veil = ctx.createLinearGradient(0, 0, 0, H);
      veil.addColorStop(0, th.isLight ? "rgba(251,246,234,0.68)" : "rgba(5,8,16,0.62)");
      veil.addColorStop(0.5, th.isLight ? "rgba(251,246,234,0.52)" : "rgba(5,8,16,0.48)");
      veil.addColorStop(1, th.isLight ? "rgba(251,246,234,0.78)" : "rgba(5,8,16,0.76)");
      ctx.fillStyle = veil;
      ctx.fillRect(0, 0, W, H);
    }

    // 3. Serene Center Halo Glow
    const halo = ctx.createRadialGradient(W / 2, H * 0.45, 20, W / 2, H * 0.45, Math.max(W, H) * 0.55);
    halo.addColorStop(0, th.accentSoft);
    halo.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, W, H);

    // 4. Peaceful Ambient Particles (Gold motes / Stars / Gentle Night Rain)
    if (th.particles === "gold") {
      for (let i = 0; i < 24; i++) {
        const px = ((i * 173 + Math.sin(globalSec * 0.4 + i) * 32) % W + W) % W;
        const py = ((i * 119 - globalSec * (14 + (i % 4) * 5)) % H + H) % H;
        const r = 1.6 + (i % 3) * 1.4;
        ctx.fillStyle = th.accent;
        ctx.globalAlpha = 0.16 + 0.18 * Math.abs(Math.sin(globalSec * 0.9 + i));
        ctx.beginPath();
        ctx.arc(px, py, r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    } else if (th.particles === "stars") {
      for (let i = 0; i < 36; i++) {
        const sx = (i * 197) % W;
        const sy = (i * 89) % Math.round(H * 0.65);
        const tw = 0.15 + 0.45 * Math.abs(Math.sin(globalSec * 1.2 + i * 1.3));
        ctx.fillStyle = "#ffffff";
        ctx.globalAlpha = tw;
        ctx.beginPath();
        ctx.arc(sx, sy, 1.2 + (i % 2) * 1.1, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    } else if (th.particles === "rain") {
      ctx.strokeStyle = th.accent;
      ctx.lineWidth = 1.2;
      for (let i = 0; i < 34; i++) {
        const rx = ((i * 149 - globalSec * 38) % W + W) % W;
        const ry = ((i * 107 + globalSec * (160 + (i % 5) * 30)) % H + H) % H;
        ctx.globalAlpha = 0.14 + (i % 3) * 0.06;
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx - 5, ry + 26);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }

    // 5. Ornamental Double Islamic Border Frame + 4 Corner Geometric Stars
    const pad = Math.round(Math.min(W, H) * 0.042);
    ctx.strokeStyle = th.accent;
    ctx.globalAlpha = 0.55;
    ctx.lineWidth = 2.5;
    drawRoundedBox(ctx, pad, pad, W - pad * 2, H - pad * 2, 28);
    ctx.stroke();

    ctx.globalAlpha = 0.25;
    ctx.lineWidth = 1.2;
    drawRoundedBox(ctx, pad + 10, pad + 10, W - (pad + 10) * 2, H - (pad + 10) * 2, 22);
    ctx.stroke();
    ctx.globalAlpha = 1;

    const starR = Math.round(Math.min(W, H) * 0.028);
    const starOff = pad + starR + 14;
    drawIslamicStar(ctx, starOff, starOff, starR, th.accent, 0.48);
    drawIslamicStar(ctx, W - starOff, starOff, starR, th.accent, 0.48);
    drawIslamicStar(ctx, starOff, H - starOff, starR, th.accent, 0.48);
    drawIslamicStar(ctx, W - starOff, H - starOff, starR, th.accent, 0.48);

    // 6. Top Surah Cartouche Plaque
    const topY = Math.round(H * (isWide ? 0.12 : 0.115));
    const plaqueText = verse
      ? `${surahNameAr}  •  الآية ${toArabicIndicDigitsV76(verse.numberInSurah)}`
      : surahNameAr;
    ctx.direction = "rtl";
    ctx.font = `700 ${Math.round(Math.min(W, H) * (isWide ? 0.036 : 0.038))}px ${uiFont}`;
    const pW = Math.min(W - pad * 4, ctx.measureText(plaqueText).width + 72);
    const pH = Math.round(Math.min(W, H) * 0.072);
    drawRoundedBox(ctx, W / 2 - pW / 2, topY - pH / 2, pW, pH, pH / 2);
    ctx.fillStyle = th.isLight ? "rgba(154,107,31,0.12)" : "rgba(0,0,0,0.45)";
    ctx.fill();
    ctx.strokeStyle = th.accent;
    ctx.lineWidth = 1.8;
    ctx.stroke();

    ctx.fillStyle = th.accent;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(plaqueText, W / 2, topY + 1);

    // 7. Main Verified Uthmani Ayah Text (Auto-fit font size so ZERO letters are ever clipped!)
    if (verse) {
      const fadeIn = clamp01(localT / 0.55);
      const fadeOut = verseDur > 1.2 ? clamp01((verseDur - localT) / 0.45) : 1;
      const alpha = fadeIn * fadeOut;

      const ayahDisplay = `${verse.textUthmani} ﴿${toArabicIndicDigitsV76(verse.numberInSurah)}﴾`;
      const maxTextW = W - pad * 3.6;
      const availableH = H * (subMode === "none" ? 0.56 : 0.41);

      let fontSize = Math.round(Math.min(W, H) * (isWide ? 0.068 : isSquare ? 0.058 : 0.072));
      const minFont = Math.round(Math.min(W, H) * 0.032);
      let lines: string[] = [];

      while (fontSize >= minFont) {
        ctx.font = `700 ${fontSize}px ${mushafFont}`;
        lines = wrapArabicLines(ctx, ayahDisplay, maxTextW);
        const totalH = lines.length * (fontSize * 1.62);
        if (totalH <= availableH) break;
        fontSize -= 3;
      }

      const lineH = fontSize * 1.62;
      const blockH = lines.length * lineH;
      const centerBaseY = subMode === "none" ? H * 0.49 : H * 0.43;
      let yCursor = centerBaseY - blockH / 2 + lineH / 2;

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.direction = "rtl";
      ctx.font = `700 ${fontSize}px ${mushafFont}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      if (!th.isLight) {
        ctx.shadowColor = "rgba(0,0,0,0.75)";
        ctx.shadowBlur = 18;
        ctx.shadowOffsetY = 4;
      }
      ctx.fillStyle = th.textPrimary;
      for (let i = 0; i < lines.length; i++) {
        ctx.fillText(lines[i], W / 2, yCursor);
        yCursor += lineH;
      }
      ctx.shadowBlur = 0;
      ctx.shadowOffsetY = 0;

      // 8. Optional Authentic Tafsir Al-Muyassar or Sahih International Translation
      const subStr =
        subMode === "tafsir"
          ? verse.tafsirMuyassar
          : subMode === "english"
          ? verse.translationEn
          : "";
      if (subStr) {
        const subIsRtl = subMode === "tafsir";
        ctx.direction = subIsRtl ? "rtl" : "ltr";
        const subFontSz = Math.round(Math.min(W, H) * (isWide ? 0.027 : 0.029));
        ctx.font = `600 ${subFontSz}px ${uiFont}`;
        const subLines = wrapArabicLines(ctx, subStr, maxTextW * 0.92).slice(0, 4);
        const subBoxH = subLines.length * (subFontSz * 1.52) + 34;
        const subBoxY = Math.min(H * 0.77 - subBoxH / 2, yCursor + 24);

        drawRoundedBox(ctx, W / 2 - (maxTextW * 0.96) / 2, subBoxY, maxTextW * 0.96, subBoxH, 20);
        ctx.fillStyle = th.isLight ? "rgba(154,107,31,0.08)" : "rgba(0,0,0,0.42)";
        ctx.fill();
        ctx.strokeStyle = th.accentSoft;
        ctx.lineWidth = 1.4;
        ctx.stroke();

        ctx.fillStyle = th.textSub;
        let sy = subBoxY + 17 + (subFontSz * 1.52) / 2;
        for (let i = 0; i < subLines.length; i++) {
          ctx.fillText(subLines[i], W / 2, sy);
          sy += subFontSz * 1.52;
        }
      }

      ctx.restore();
    }

    // 9. Bottom Reciter Credit + Optional Brand Handle + Progress Hairline
    const footY = H - pad - Math.round(Math.min(W, H) * 0.068);
    ctx.direction = "rtl";
    ctx.font = `700 ${Math.round(Math.min(W, H) * 0.028)}px ${uiFont}`;
    ctx.fillStyle = th.accent;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(`بصوت القارئ: ${activeQariMeta.nameAr}`, W / 2, footY);

    if (showHandle && cleanHandle) {
      ctx.direction = "ltr";
      ctx.font = `700 ${Math.round(Math.min(W, H) * 0.023)}px ${uiFont}`;
      ctx.fillStyle = th.textSub;
      ctx.globalAlpha = 0.78;
      ctx.fillText(cleanHandle, W / 2, footY + Math.round(Math.min(W, H) * 0.04));
      ctx.globalAlpha = 1;
    }

    // Subtle golden progress bar inside bottom border
    const barW = W - pad * 4;
    const barY = H - pad - 14;
    ctx.fillStyle = th.accentSoft;
    drawRoundedBox(ctx, pad * 2, barY, barW, 4, 2);
    ctx.fill();
    ctx.fillStyle = th.accent;
    drawRoundedBox(ctx, pad * 2, barY, Math.max(4, barW * clamp01(totalProgress)), 4, 2);
    ctx.fill();

    ctx.restore();
  };

  // Continuous 30fps Live Preview Loop
  useEffect(() => {
    let rafId = 0;
    let lastTs = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - lastTs) / 1000);
      lastTs = now;
      previewTimeRef.current += dt;

      const cv = canvasRef.current;
      if (cv) {
        const { W, H } = getDimensions(aspect);
        if (cv.width !== W || cv.height !== H) {
          cv.width = W;
          cv.height = H;
        }
        const ctx = cv.getContext("2d");
        if (ctx) {
          const curVerse = verses[previewIdx] || verses[0] || null;
          const audioEl = previewAudioRef.current;
          const localT =
            previewPlaying && audioEl && !isNaN(audioEl.currentTime)
              ? audioEl.currentTime
              : 1.5;
          const dur =
            previewPlaying && audioEl && audioEl.duration && isFinite(audioEl.duration)
              ? audioEl.duration
              : 8;
          const totalP =
            verses.length > 0 ? (previewIdx + clamp01(localT / Math.max(1, dur))) / verses.length : 0;
          renderQuranFrame(ctx, W, H, previewTimeRef.current, curVerse, localT, dur, totalP);
        }
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  });

  // 1-Tap 100% Synced HD MP4 Export (Real Qari MP3s + ZERO Music + ZERO SFX!)
  const exportQuranVideo = async () => {
    if (verses.length === 0 || exporting) return;
    stopPreview();
    abortRef.current = false;
    setExporting(true);
    setExportProgress(2);
    setExportedUrl("");
    setErrorMsg("");

    let audioCtx: AudioContext | null = null;
    try {
      const AudioCtxCtor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      audioCtx = new AudioCtxCtor();
      if (audioCtx.state === "suspended") await audioCtx.resume();

      const syncedList: SyncedVerseV76[] = [];
      const voiceClips: Array<{ buf: AudioBuffer; startSec: number }> = [];
      let cursor = 0;

      for (let i = 0; i < verses.length; i++) {
        if (abortRef.current) throw new Error("ABORTED");
        const v = verses[i];
        setExportStatus(
          isEn
            ? `🎙️ Loading authentic recitation (${i + 1}/${verses.length})...`
            : `🎙️ جاري تحميل التلاوة الموثّقة للآية ${i + 1} من ${verses.length}...`
        );
        setExportProgress(Math.round(5 + (i / verses.length) * 35));

        const proxiedUrl = "/api/quran-studio?audioUrl=" + encodeURIComponent(v.audioUrl);
        const resp = await fetch(proxiedUrl);
        if (!resp.ok) throw new Error("Audio fetch failed");
        const arrBuf = await resp.arrayBuffer();
        const decoded = await audioCtx.decodeAudioData(arrBuf.slice(0));
        const dur = Math.max(2.0, Number((decoded.duration + 0.35).toFixed(2)));
        voiceClips.push({ buf: decoded, startSec: cursor + 0.1 });
        syncedList.push({ ...v, durationSec: dur });
        cursor += dur;
      }

      const totalDur = Math.max(2.5, cursor + 0.3);
      const { W, H } = getDimensions(aspect);
      const outCv = document.createElement("canvas");
      outCv.width = W;
      outCv.height = H;
      const outCtx = outCv.getContext("2d");
      if (!outCtx) throw new Error("Canvas context failed");

      const renderAtTime = (t: number) => {
        let acc = 0;
        let activeIdx = syncedList.length - 1;
        let localT = 0;
        for (let i = 0; i < syncedList.length; i++) {
          if (t < acc + syncedList[i].durationSec || i === syncedList.length - 1) {
            activeIdx = i;
            localT = Math.max(0, t - acc);
            break;
          }
          acc += syncedList[i].durationSec;
        }
        renderQuranFrame(
          outCtx,
          W,
          H,
          t,
          syncedList[activeIdx],
          localT,
          syncedList[activeIdx].durationSec,
          clamp01(t / totalDur)
        );
      };

      renderAtTime(0);
      setExportStatus(
        isEn
          ? "🎬 Rendering Luxury HD Quran MP4 (100% Synced • Zero Music)..."
          : "🎬 جاري تصدير فيديو القرآن الكريم بجودة عالية وتزامن 100% (بدون موسيقى)..."
      );

      // 1. Try Standard Fast-Start ISO MP4 via WebCodecs (100% Reels/Shorts/TikTok compatible!)
      const fastMp4 = await exportStandardMp4WithWebCodecs({
        canvas: outCv,
        width: W,
        height: H,
        fps: 25,
        totalDurSec: totalDur,
        renderFrame: renderAtTime,
        voiceClips,
        sfxOffsets: [],
        sfxEnabled: false,
        onProgress: (p) => setExportProgress(Math.round(40 + p * 0.6)),
        shouldAbort: () => abortRef.current,
      });

      if (fastMp4 && fastMp4.blob) {
        setExportedUrl(URL.createObjectURL(fastMp4.blob));
        setExportedExt("mp4");
        setExportProgress(100);
        setExportStatus(
          isEn
            ? "✅ Luxury HD Quran MP4 ready to publish!"
            : "✅ فيديو القرآن الكريم جاهز للنشر بجودة عالية MP4!"
        );
        return;
      }

      // 2. Clean MediaRecorder fallback if WebCodecs isn't supported
      const dest = audioCtx.createMediaStreamDestination();
      const audioZero = audioCtx.currentTime + 0.12;
      for (let i = 0; i < voiceClips.length; i++) {
        const src = audioCtx.createBufferSource();
        src.buffer = voiceClips[i].buf;
        src.connect(dest);
        src.start(audioZero + voiceClips[i].startSec);
      }
      const stream = outCv.captureStream(25);
      const tracks = dest.stream.getAudioTracks();
      for (let i = 0; i < tracks.length; i++) stream.addTrack(tracks[i]);

      const mime = MediaRecorder.isTypeSupported("video/webm;codecs=vp8,opus")
        ? "video/webm;codecs=vp8,opus"
        : "video/webm";
      const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 3500000 });
      const chunks: Blob[] = [];
      rec.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) chunks.push(ev.data);
      };

      const blobPromise = new Promise<Blob>((resolve) => {
        rec.onstop = () => resolve(new Blob(chunks, { type: mime }));
      });
      rec.start();

      const startMs = performance.now();
      await new Promise<void>((resolve) => {
        const step = () => {
          const elapsed = (performance.now() - startMs) / 1000;
          if (elapsed >= totalDur || abortRef.current) {
            resolve();
            return;
          }
          renderAtTime(elapsed);
          setExportProgress(Math.round(40 + (elapsed / totalDur) * 60));
          requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      });

      rec.stop();
      const outBlob = await blobPromise;
      setExportedUrl(URL.createObjectURL(outBlob));
      setExportedExt("webm");
      setExportProgress(100);
      setExportStatus(
        isEn ? "✅ Luxury Quran Video ready!" : "✅ فيديو القرآن الكريم جاهز للتحميل!"
      );
    } catch (e) {
      if ((e as Error).message !== "ABORTED") {
        setErrorMsg(
          isEn
            ? "Export paused. Please check your connection and try a shorter ayah range."
            : "تعذّر إكمال التصدير، تأكد من اتصال الإنترنت وجرب عدد آيات أقل."
        );
      }
    } finally {
      setExporting(false);
      if (audioCtx) {
        audioCtx.close().catch(() => {});
      }
    }
  };

  const filteredSurahs = SURAH_LIST_V76.filter((s) => {
    const q = surahSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      s.nameAr.indexOf(q) !== -1 ||
      s.nameEn.toLowerCase().indexOf(q) !== -1 ||
      String(s.number) === q
    );
  });

  return (
    <div className="rounded-3xl bg-gradient-to-br from-emerald-950/85 via-slate-950 to-amber-950/60 border border-amber-400/40 p-4 space-y-4 shadow-2xl">
      {/* Reverent Verified Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-[10px] font-black text-emerald-200 mb-1">
            <span>🛡️</span>
            <span>
              {isEn
                ? "100% Verified Uthmani Mushaf • Real Qari Audio • ZERO AI Text • ZERO Music"
                : "مصحف المدينة العثماني الموثّق 100% • تلاوة حقيقية • ممنوع تدخل الذكاء الاصطناعي في النص • بدون موسيقى"}
            </span>
          </div>
          <h2 className="text-base font-black text-white flex items-center gap-2">
            <span>📖</span>
            <span>
              {isEn ? "Holy Quran Luxury Cinema Studio" : "استوديو فيديوهات القرآن الكريم الفاخر"}
            </span>
          </h2>
        </div>
      </div>

      {/* Quick Viral Presets */}
      <div className="flex flex-wrap gap-1.5">
        {QURAN_QUICK_PRESETS_V76.map((pr, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => {
              setSurahNum(pr.surah);
              setFromAyah(pr.from);
              setToAyah(pr.to);
              fetchVerifiedVerses(pr.surah, pr.from, pr.to, reciter);
            }}
            className="rounded-full bg-amber-400/15 border border-amber-400/35 px-3 py-1 text-[10px] font-black text-amber-200 hover:bg-amber-400/25 active:scale-95"
          >
            ✨ {isEn ? pr.labelEn : pr.labelAr}
          </button>
        ))}
      </div>

      {/* Surah + Ayah Range + Qari Controls */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 rounded-2xl bg-black/45 border border-white/10 p-3">
        <div className="space-y-1.5">
          <label className="text-[10px] font-black text-amber-200">
            {isEn ? "1. Select Surah (All 114 Surahs)" : "1. اختر السورة (114 سورة كاملة)"}
          </label>
          <input
            type="text"
            value={surahSearch}
            onChange={(e) => setSurahSearch(e.target.value)}
            placeholder={isEn ? "Search Surah name or number..." : "ابحث باسم السورة أو رقمها..."}
            className="w-full rounded-xl bg-black/50 border border-white/15 px-2.5 py-1.5 text-[11px] text-white outline-none"
          />
          <select
            value={surahNum}
            onChange={(e) => {
              const n = Number(e.target.value);
              const m = SURAH_LIST_V76[n - 1] || SURAH_LIST_V76[0];
              setSurahNum(n);
              setFromAyah(1);
              setToAyah(Math.min(5, m.ayahs));
            }}
            className="w-full rounded-xl bg-slate-900 border border-white/20 px-2.5 py-2 text-xs font-bold text-white"
          >
            {filteredSurahs.map((s) => (
              <option key={s.number} value={s.number}>
                {s.number}. سورة {s.nameAr} ({s.ayahs} آية)
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="text-[10px] font-black text-amber-200">
            {isEn ? "2. Qari & Exact Ayah Range (Max 15 Ayahs)" : "2. القارئ ونطاق الآيات (حتى 15 آية للفيديو)"}
          </label>
          <select
            value={reciter}
            onChange={(e) => setReciter(e.target.value)}
            className="w-full rounded-xl bg-slate-900 border border-white/20 px-2.5 py-2 text-xs font-bold text-white"
          >
            {QURAN_QARIS_V76.map((q) => (
              <option key={q.id} value={q.id}>
                🎙️ {isEn ? q.nameEn : `الشيخ ${q.nameAr}`}
              </option>
            ))}
          </select>
          <div className="grid grid-cols-3 gap-1.5">
            <div>
              <span className="text-[9px] text-white/60 block">{isEn ? "From Ayah" : "من آية"}</span>
              <input
                type="number"
                min={1}
                max={activeSurahMeta.ayahs}
                value={fromAyah}
                onChange={(e) => {
                  const v = Math.max(1, Math.min(activeSurahMeta.ayahs, Number(e.target.value) || 1));
                  setFromAyah(v);
                  if (toAyah < v) setToAyah(v);
                }}
                className="w-full rounded-xl bg-black/50 border border-white/15 px-2 py-1.5 text-xs font-bold text-white text-center"
              />
            </div>
            <div>
              <span className="text-[9px] text-white/60 block">{isEn ? "To Ayah" : "إلى آية"}</span>
              <input
                type="number"
                min={fromAyah}
                max={Math.min(activeSurahMeta.ayahs, fromAyah + 14)}
                value={toAyah}
                onChange={(e) => {
                  const v = Math.max(
                    fromAyah,
                    Math.min(activeSurahMeta.ayahs, fromAyah + 14, Number(e.target.value) || fromAyah)
                  );
                  setToAyah(v);
                }}
                className="w-full rounded-xl bg-black/50 border border-white/15 px-2 py-1.5 text-xs font-bold text-white text-center"
              />
            </div>
            <div className="flex items-end">
              <button
                type="button"
                disabled={loadingVerses}
                onClick={() => fetchVerifiedVerses(surahNum, fromAyah, toAyah, reciter)}
                className="w-full rounded-xl bg-gradient-to-r from-amber-400 to-yellow-500 py-2 text-[11px] font-black text-slate-950 active:scale-95 disabled:opacity-50"
              >
                {loadingVerses ? "⏳" : isEn ? "Load" : "جلب الآيات"}
              </button>
            </div>
          </div>
        </div>
      </div>

      {errorMsg && (
        <div className="rounded-xl bg-rose-500/20 border border-rose-400/45 p-2.5 text-xs font-bold text-rose-200 text-center">
          ⚠️ {errorMsg}
        </div>
      )}

      {/* Luxury Themes + Aspect Ratio + Subtext + Custom Nature BG */}
      <div className="space-y-2">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {QURAN_THEMES_V76.map((th) => (
            <button
              key={th.id}
              type="button"
              onClick={() => setThemeId(th.id)}
              className={`shrink-0 flex items-center gap-1.5 rounded-full px-3 py-1 text-[10px] font-black border transition ${
                themeId === th.id
                  ? "border-amber-400 bg-amber-400/20 text-amber-200"
                  : "border-white/15 bg-black/40 text-white/75"
              }`}
            >
              <span
                className="w-2.5 h-2.5 rounded-full inline-block border border-white/40"
                style={{ background: th.accent }}
              />
              <span>{isEn ? th.labelEn : th.labelAr}</span>
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(["9:16", "16:9", "1:1"] as const).map((asp) => (
            <button
              key={asp}
              type="button"
              onClick={() => setAspect(asp)}
              className={`rounded-xl px-2.5 py-1 text-[10px] font-black border ${
                aspect === asp
                  ? "bg-amber-400 text-slate-950 border-amber-300"
                  : "bg-black/40 text-white/75 border-white/15"
              }`}
            >
              {asp === "9:16"
                ? isEn
                  ? "9:16 Reels/Shorts"
                  : "9:16 ريلز وشورتس"
                : asp === "16:9"
                ? isEn
                  ? "16:9 YouTube"
                  : "16:9 يوتيوب"
                : isEn
                ? "1:1 Square"
                : "1:1 مربع"}
            </button>
          ))}

          {(
            [
              { id: "tafsir", ar: "التفسير الميسر", en: "Arabic Tafsir" },
              { id: "english", ar: "ترجمة إنجليزية", en: "English (Sahih)" },
              { id: "none", ar: "الآية فقط", en: "Ayah Only" },
            ] as const
          ).map((sm) => (
            <button
              key={sm.id}
              type="button"
              onClick={() => setSubMode(sm.id)}
              className={`rounded-xl px-2.5 py-1 text-[10px] font-black border ${
                subMode === sm.id
                  ? "bg-emerald-400 text-slate-950 border-emerald-300"
                  : "bg-black/40 text-white/75 border-white/15"
              }`}
            >
              {isEn ? sm.en : sm.ar}
            </button>
          ))}

          <label className="cursor-pointer rounded-xl bg-white/10 border border-white/20 px-2.5 py-1 text-[10px] font-bold text-white">
            🌄 {isEn ? "Custom BG Photo" : "خلفية طبيعة (اختياري)"}
            <input type="file" accept="image/*" onChange={handleBgUpload} className="hidden" />
          </label>
          {bgImg && (
            <button
              type="button"
              onClick={() => setBgImg(null)}
              className="rounded-xl bg-rose-500/20 border border-rose-400/40 px-2 py-1 text-[10px] font-bold text-rose-200"
            >
              ✕
            </button>
          )}
          <button
            type="button"
            onClick={() => setShowHandle(!showHandle)}
            className={`rounded-xl px-2.5 py-1 text-[10px] font-bold border ${
              showHandle
                ? "bg-white/15 border-amber-400/40 text-amber-200"
                : "bg-black/40 border-white/15 text-white/50"
            }`}
          >
            🏷️ {cleanHandle}
          </button>
        </div>
      </div>

      {/* Live Luxury Canvas Preview */}
      <div className="flex flex-col items-center gap-2.5">
        <canvas
          ref={canvasRef}
          className="max-h-[420px] max-w-full rounded-2xl border border-amber-400/35 shadow-2xl"
        />

        {/* Ayah Switcher Pills when multiple ayahs loaded */}
        {verses.length > 1 && (
          <div className="flex flex-wrap justify-center gap-1">
            {verses.map((v, idx) => (
              <button
                key={v.numberInSurah}
                type="button"
                onClick={() => {
                  setPreviewIdx(idx);
                  if (previewPlaying) playAyahAt(idx, verses);
                }}
                className={`rounded-lg px-2 py-0.5 text-[10px] font-black border ${
                  previewIdx === idx
                    ? "bg-amber-400 text-slate-950 border-amber-300"
                    : "bg-black/40 text-white/75 border-white/15"
                }`}
              >
                ﴿{toArabicIndicDigitsV76(v.numberInSurah)}﴾
              </button>
            ))}
          </div>
        )}

        {/* Action Buttons: Live Listen + 1-Tap HD Export */}
        <div className="w-full grid grid-cols-2 gap-2">
          <button
            type="button"
            disabled={verses.length === 0 || exporting}
            onClick={togglePreview}
            className="rounded-2xl bg-white/10 border border-amber-400/40 py-2.5 text-xs font-black text-amber-200 active:scale-95 disabled:opacity-50"
          >
            {previewPlaying
              ? isEn
                ? "⏹️ Stop Recitation"
                : "⏹️ إيقاف التلاوة"
              : isEn
              ? "▶️ Preview with Qari"
              : "▶️ استمع وشاهد المعاينة"}
          </button>

          <button
            type="button"
            disabled={verses.length === 0 || exporting}
            onClick={exportQuranVideo}
            className="rounded-2xl bg-gradient-to-r from-emerald-400 via-teal-400 to-amber-400 py-2.5 text-xs font-black text-slate-950 shadow-lg active:scale-95 disabled:opacity-50"
          >
            {exporting
              ? `${exportProgress}% ⏳`
              : isEn
              ? "🎬 Export HD Quran MP4"
              : "🎬 تصدير فيديو القرآن HD"}
          </button>
        </div>

        {exporting && (
          <div className="w-full space-y-1.5">
            <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-emerald-400 to-amber-400 transition-all"
                style={{ width: `${exportProgress}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] font-bold text-amber-200">
              <span>{exportStatus}</span>
              <button
                type="button"
                onClick={() => {
                  abortRef.current = true;
                }}
                className="text-rose-300 underline"
              >
                {isEn ? "Cancel" : "إلغاء"}
              </button>
            </div>
          </div>
        )}

        {exportedUrl && (
          <div className="w-full rounded-2xl bg-emerald-500/15 border border-emerald-400/45 p-3 space-y-2 text-center">
            <div className="text-xs font-black text-emerald-200">{exportStatus}</div>
            <video
              src={exportedUrl}
              controls
              playsInline
              className="mx-auto max-h-64 rounded-xl border border-white/15"
            />
            <a
              href={exportedUrl}
              download={`wamda-quran-s${surahNum}-a${fromAyah}-${toAyah}.${exportedExt}`}
              className="inline-block w-full rounded-xl bg-emerald-400 py-2.5 text-xs font-black text-slate-950 shadow active:scale-95"
            >
              ⬇️ {isEn ? `Download Video (.${exportedExt.toUpperCase()})` : `تحميل الفيديو على موبايلك (.${exportedExt.toUpperCase()})`}
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
