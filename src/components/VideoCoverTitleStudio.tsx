"use client";
import { replaceTrackedBlobUrl } from "../lib/safeBlobUrl";
import React, { useState, useRef, useEffect } from "react";
import { fixMp4DurationForReels } from "../lib/mp4Fix";
import { CoverCtrAnalyzer30 } from "./YouTubeGrowthPro30";

type CoverPlatformKey = "yt169" | "fb169" | "fb916" | "fb11";
type CoverStyleKey = "mrbeast" | "fbViral" | "documentary" | "goldVip" | "neonShock";

const PLATFORM_OPTIONS: {
  id: CoverPlatformKey;
  ar: string;
  en: string;
  w: number;
  h: number;
  aspectClass: string;
}[] = [
  { id: "yt169", ar: "📺 يوتيوب 16:9", en: "📺 YouTube 16:9", w: 1280, h: 720, aspectClass: "aspect-video max-w-[460px]" },
  { id: "fb169", ar: "📘 فيسبوك عريض", en: "📘 FB Watch 16:9", w: 1280, h: 720, aspectClass: "aspect-video max-w-[460px]" },
  { id: "fb916", ar: "📱 ريلز/شورتس 9:16", en: "📱 Reels/Shorts 9:16", w: 1080, h: 1920, aspectClass: "aspect-[9/16] max-w-[240px]" },
  { id: "fb11", ar: "🟦 فيسبوك مربع 1:1", en: "🟦 FB Feed 1:1", w: 1080, h: 1080, aspectClass: "aspect-square max-w-[310px]" },
];

const STYLE_OPTIONS: { id: CoverStyleKey; ar: string; en: string; icon: string }[] = [
  { id: "mrbeast", ar: "يوتيوب فايرال", en: "Viral YouTube", icon: "🔥" },
  { id: "fbViral", ar: "بانر فيسبوك", en: "FB Viral Bar", icon: "📘" },
  { id: "documentary", ar: "وثائقي سينمائي", en: "Cinema Doc", icon: "🎬" },
  { id: "goldVip", ar: "ذهبي ملكي", en: "Royal Gold", icon: "👑" },
  { id: "neonShock", ar: "نيون صدمة", en: "Neon Glow", icon: "⚡" },
];

function drawRoundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxW: number, maxLines: number): string[] {
  const words = (text || "").trim().split(/\s+/);
  const lines: string[] = [];
  let cur = "";
  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    const test = cur ? `${cur} ${w}` : w;
    if (ctx.measureText(test).width > maxW && cur) {
      lines.push(cur);
      cur = w;
      if (lines.length >= maxLines - 1) break;
    } else {
      cur = test;
    }
  }
  if (cur) lines.push(cur);
  return lines.slice(0, maxLines);
}

// Pure-JS ISO BMFF MP4 Duration Patcher
async function patchMp4Duration(blob: Blob, durationSec: number): Promise<Blob> {
  try {
    if (!blob.type.includes("mp4")) return blob;
    const buf = await blob.arrayBuffer();
    const bytes = new Uint8Array(buf);
    const view = new DataView(buf);
    const len = bytes.length;
    const safeDur = Math.max(3.5, durationSec);
    const readType = (o: number) =>
      String.fromCharCode(bytes[o], bytes[o + 1], bytes[o + 2], bytes[o + 3]);
    const patchBox = (start: number, end: number) => {
      let pos = start;
      while (pos + 8 <= end) {
        let size = view.getUint32(pos, false);
        const type = readType(pos + 4);
        if (size === 0) size = end - pos;
        if (size < 8 || pos + size > end) break;
        const boxEnd = pos + size;
        if (type === "moov" || type === "trak" || type === "mdia") {
          patchBox(pos + 8, boxEnd);
        } else if (type === "mvhd") {
          const ver = bytes[pos + 8];
          if (ver === 0 && pos + 28 <= boxEnd) {
            const ts = view.getUint32(pos + 20, false) || 1000;
            view.setUint32(pos + 24, Math.round(safeDur * ts), false);
          }
        } else if (type === "tkhd") {
          const ver = bytes[pos + 8];
          if (ver === 0 && pos + 32 <= boxEnd) {
            view.setUint32(pos + 28, Math.round(safeDur * 1000), false);
          }
        } else if (type === "mdhd") {
          const ver = bytes[pos + 8];
          if (ver === 0 && pos + 28 <= boxEnd) {
            const ts = view.getUint32(pos + 20, false) || 1000;
            view.setUint32(pos + 24, Math.round(safeDur * ts), false);
          }
        }
        pos = boxEnd;
      }
    };
    patchBox(0, len);
    return new Blob([buf], { type: blob.type });
  } catch {
    return blob;
  }
}

// Pure Procedural Cover Intro Whoosh SFX (ZERO MUSIC!)
function playIntroWhoosh(ctx: AudioContext, dest: AudioNode, when: number) {
  try {
    const dur = 0.28;
    const count = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, count, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < count; i++) data[i] = (Math.random() * 2 - 1) * Math.sin((i / count) * Math.PI);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const flt = ctx.createBiquadFilter();
    flt.type = "bandpass";
    flt.frequency.setValueAtTime(300, when);
    flt.frequency.exponentialRampToValueAtTime(2200, when + dur * 0.5);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, when);
    g.gain.linearRampToValueAtTime(0.24, when + 0.06);
    g.gain.exponentialRampToValueAtTime(0.001, when + dur);
    src.connect(flt);
    flt.connect(g);
    g.connect(dest);
    src.start(when);
    src.stop(when + dur + 0.02);
  } catch {
    // ignore
  }
}

type Props = {
  isEn: boolean;
  adLang: "ar" | "en";
  dialect: string;
};

export default function VideoCoverTitleStudio({ isEn, adLang, dialect }: Props) {
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [videoDur, setVideoDur] = useState<number>(0);
  const [keyframes, setKeyframes] = useState<string[]>([]);
  const [selectedFrameUrl, setSelectedFrameUrl] = useState<string | null>(null);
  const [platform, setPlatform] = useState<CoverPlatformKey>("yt169");
  const [styleKey, setStyleKey] = useState<CoverStyleKey>("mrbeast");

  // Cover Text & Design Controls
  const [hint, setHint] = useState("");
  const [coverBadge, setCoverBadge] = useState(isEn ? "MUST WATCH" : "حصري 2026 🔥");
  const [coverBigText, setCoverBigText] = useState(
    isEn ? "THE SECRET NOBODY TELLS YOU" : "السر اللي محدش قالهولك!"
  );
  const [coverSubText, setCoverSubText] = useState(
    isEn ? "Watch before it's too late" : "شاهد قبل ما يفوتك"
  );
  const [textPos, setTextPos] = useState<"top" | "center" | "bottom">("bottom");
  const [showBadge, setShowBadge] = useState(true);
  const [boostContrast, setBoostContrast] = useState(118);
  const [vignetteAmt, setVignetteAmt] = useState(50);

  // AI Generated Viral Titles & Caption
  const [aiLoading, setAiLoading] = useState(false);
  const [viralTitles, setViralTitles] = useState<string[]>([]);
  const [postCaption, setPostCaption] = useState("");
  const [copiedId, setCopiedId] = useState("");
  const [statusMsg, setStatusMsg] = useState("");

  // Video + Cover Intro Merge Export
  const [merging, setMerging] = useState(false);
  const [mergeProgress, setMergeProgress] = useState(0);
  const [mergedVideoUrl, setMergedVideoUrl] = useState<string | null>(null);
  const [mergedExt, setMergedExt] = useState<"mp4" | "webm">("mp4");

  const videoFileRef = useRef<File | null>(null);
  const videoElRef = useRef<HTMLVideoElement | null>(null);
  const frameImgRef = useRef<HTMLImageElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const activePlatform =
    PLATFORM_OPTIONS.find((p) => p.id === platform) || PLATFORM_OPTIONS[0];

  // Load selected frame into Image element for live canvas drawing
  useEffect(() => {
    if (!selectedFrameUrl) {
      frameImgRef.current = null;
      return;
    }
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      frameImgRef.current = img;
      drawCoverCanvas();
    };
    img.src = selectedFrameUrl;
  }, [selectedFrameUrl]);

  // Extract 5 automatic keyframe snapshots across an uploaded video
  const extractKeyframesFromVideo = async (url: string) => {
    setStatusMsg(isEn ? "Extracting best frames from your video..." : "جاري استخراج أفضل 5 لقطات من الفيديو للغلاف...");
    const vid = document.createElement("video");
    vid.src = url;
    vid.muted = true;
    vid.playsInline = true;
    vid.crossOrigin = "anonymous";

    const dur = await new Promise<number>((resolve) => {
      const t = setTimeout(() => resolve(5), 5000);
      vid.onloadedmetadata = () => {
        clearTimeout(t);
        resolve(Number.isFinite(vid.duration) && vid.duration > 0.3 ? vid.duration : 5);
      };
      vid.onerror = () => {
        clearTimeout(t);
        resolve(5);
      };
    });
    setVideoDur(dur);

    const vw = vid.videoWidth || 1280;
    const vh = vid.videoHeight || 720;
    const capCv = document.createElement("canvas");
    const sc = Math.min(1, 960 / Math.max(vw, 1));
    capCv.width = Math.round(vw * sc);
    capCv.height = Math.round(vh * sc);
    const ctx = capCv.getContext("2d");
    if (!ctx) return;

    const ratios = [0.1, 0.28, 0.48, 0.68, 0.85];
    const snaps: string[] = [];
    for (let i = 0; i < ratios.length; i++) {
      const targetT = Math.min(dur - 0.1, Math.max(0.05, dur * ratios[i]));
      await new Promise<void>((resolve) => {
        const timer = setTimeout(() => resolve(), 1400);
        vid.onseeked = () => {
          clearTimeout(timer);
          resolve();
        };
        try {
          vid.currentTime = targetT;
        } catch {
          clearTimeout(timer);
          resolve();
        }
      });
      try {
        ctx.drawImage(vid, 0, 0, capCv.width, capCv.height);
        snaps.push(capCv.toDataURL("image/jpeg", 0.88));
      } catch {
        // ignore
      }
    }

    if (snaps.length > 0) {
      setKeyframes(snaps);
      setSelectedFrameUrl(snaps[0]);
      setStatusMsg(
        isEn
          ? "✅ 5 video frames extracted! Pick any frame & tap 'AI Design Cover + Titles'."
          : "✅ تم استخراج 5 لقطات من الفيديو! اختر أفضل لقطة واضغط 'توليد الغلاف والعنوان بالذكاء الاصطناعي'."
      );
    }
  };

  const handleVideoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    videoFileRef.current = file;
    const url = replaceTrackedBlobUrl("cover:src", file);
    setVideoUrl(url);
    setMergedVideoUrl(null);
    extractKeyframesFromVideo(url);
  };

  // Capture exact current frame from the video player
  const captureCurrentVideoFrame = () => {
    const vid = videoElRef.current;
    if (!vid || vid.readyState < 2) return;
    const cv = document.createElement("canvas");
    cv.width = vid.videoWidth || 1280;
    cv.height = vid.videoHeight || 720;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(vid, 0, 0, cv.width, cv.height);
    const dataUrl = cv.toDataURL("image/jpeg", 0.9);
    setSelectedFrameUrl(dataUrl);
    setKeyframes((prev) => [dataUrl, ...prev.slice(0, 5)]);
    setStatusMsg(isEn ? "📸 Captured exact frame for your cover!" : "📸 تم التقاط هذه اللحظة للغلاف!");
  };

  // 1-Tap AI Vision Cover & 5 Viral Titles (API #34)
  const runAiCoverAndTitles = async () => {
    setAiLoading(true);
    setStatusMsg(
      isEn
        ? "✨ AI Vision inspecting your video frame & crafting viral titles..."
        : "✨ الذكاء الاصطناعي يحلل لقطة الفيديو ويصمم الغلاف والعناوين النارية..."
    );
    try {
      let frameB64: string | null = null;
      if (selectedFrameUrl && selectedFrameUrl.indexOf("base64,") !== -1) {
        frameB64 = selectedFrameUrl.split("base64,")[1];
      }
      const res = await fetch("/api/video-cover-ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          frameBase64: frameB64,
          mimeType: "image/jpeg",
          hint: hint.trim(),
          platform: isEn ? activePlatform.en : activePlatform.ar,
          dialect,
          adLang,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed");

      if (data.coverBadge) setCoverBadge(String(data.coverBadge));
      if (data.coverBigText) setCoverBigText(String(data.coverBigText));
      if (data.coverSubText) setCoverSubText(String(data.coverSubText));
      if (
        data.recommendedStyle &&
        STYLE_OPTIONS.some((s) => s.id === data.recommendedStyle)
      ) {
        setStyleKey(data.recommendedStyle as CoverStyleKey);
      }
      if (Array.isArray(data.viralTitles)) {
        setViralTitles(data.viralTitles.map((t: unknown) => String(t)));
      }
      if (data.postCaption) setPostCaption(String(data.postCaption));
      setStatusMsg(
        isEn
          ? "✅ Cover & 5 High-CTR Titles ready! Download PNG or attach cover to video."
          : "✅ الغلاف و 5 عناوين نارية جاهزين! حمّل الغلاف PNG أو ادمجه في بداية الفيديو."
      );
    } catch (err: unknown) {
      setStatusMsg(
        isEn
          ? `Error: ${err instanceof Error ? err.message : "Try again"}`
          : `حصل خطأ: ${err instanceof Error ? err.message : "جرّب تاني"}`
      );
    } finally {
      setAiLoading(false);
    }
  };

  // Core High-CTR Cover Canvas Renderer (used for live preview, PNG export, and Video Cover Intro!)
  const renderCoverOnContext = (ctx: CanvasRenderingContext2D, W: number, H: number) => {
    ctx.save();
    ctx.clearRect(0, 0, W, H);

    // 1. Background Video Frame (with Blur-Fill if aspect mismatch, or Luxury Gradient if no frame yet)
    const img = frameImgRef.current;
    if (img && img.naturalWidth > 0) {
      // Blurred background cover
      ctx.save();
      ctx.filter = `blur(20px) brightness(0.55) contrast(${boostContrast}%)`;
      const bgSc = Math.max(W / img.naturalWidth, H / img.naturalHeight) * 1.1;
      ctx.drawImage(
        img,
        (W - img.naturalWidth * bgSc) / 2,
        (H - img.naturalHeight * bgSc) / 2,
        img.naturalWidth * bgSc,
        img.naturalHeight * bgSc
      );
      ctx.restore();

      // Main crisp frame
      ctx.save();
      ctx.filter = `contrast(${boostContrast}%) saturate(118%)`;
      const fgSc =
        styleKey === "fbViral"
          ? Math.min(W / img.naturalWidth, (H * 0.72) / img.naturalHeight)
          : Math.max(W / img.naturalWidth, H / img.naturalHeight);
      const dw = img.naturalWidth * fgSc;
      const dh = img.naturalHeight * fgSc;
      ctx.drawImage(img, (W - dw) / 2, (H - dh) / 2, dw, dh);
      ctx.restore();
    } else {
      const bg = ctx.createLinearGradient(0, 0, W, H);
      bg.addColorStop(0, "#090a1a");
      bg.addColorStop(0.5, "#1f1235");
      bg.addColorStop(1, "#090d16");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);
    }

    // 2. Dramatic Readability Gradient & Vignette
    const vig = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.25, W / 2, H / 2, Math.max(W, H) * 0.72);
    vig.addColorStop(0, "rgba(0,0,0,0)");
    vig.addColorStop(1, `rgba(0,0,0,${(vignetteAmt / 100) * 0.88})`);
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, W, H);

    // Bottom/Top dark scrim where text sits
    const scrim = ctx.createLinearGradient(0, H * 0.45, 0, H);
    scrim.addColorStop(0, "rgba(0,0,0,0)");
    scrim.addColorStop(1, "rgba(0,0,0,0.86)");
    ctx.fillStyle = scrim;
    ctx.fillRect(0, 0, W, H);

    // 3. Style-Specific Frames & Bars
    if (styleKey === "fbViral") {
      // Classic High-CTR Facebook Top & Bottom Engagement Bars
      ctx.fillStyle = "#facc15";
      ctx.fillRect(0, 0, W, Math.round(H * 0.14));
      ctx.fillStyle = "#090a0f";
      ctx.fillRect(0, H - Math.round(H * 0.16), W, Math.round(H * 0.16));
    } else if (styleKey === "goldVip") {
      ctx.strokeStyle = "#f5c542";
      ctx.lineWidth = Math.round(Math.min(W, H) * 0.016);
      ctx.strokeRect(20, 20, W - 40, H - 40);
    } else if (styleKey === "neonShock") {
      ctx.save();
      ctx.shadowColor = "#22d3ee";
      ctx.shadowBlur = 28;
      ctx.strokeStyle = "#22d3ee";
      ctx.lineWidth = Math.round(Math.min(W, H) * 0.014);
      ctx.strokeRect(20, 20, W - 40, H - 40);
      ctx.restore();
    }

    const isRtl = /[\u0600-\u06FF]/.test(coverBigText + coverSubText + coverBadge);

    // 4. Corner Badge
    if (showBadge && coverBadge.trim()) {
      const bFont = Math.round(Math.min(W, H) * 0.044);
      ctx.font = `900 ${bFont}px "Cairo", "Inter", sans-serif`;
      const bw = Math.min(W * 0.55, ctx.measureText(coverBadge.trim()).width + 52);
      const bh = Math.round(bFont * 1.85);
      const bx = isRtl ? W - bw - 42 : 42;
      const by = styleKey === "fbViral" ? Math.round(H * 0.17) : 42;

      drawRoundRect(ctx, bx, by, bw, bh, 18);
      ctx.fillStyle =
        styleKey === "goldVip"
          ? "#f5c542"
          : styleKey === "neonShock"
          ? "#f72585"
          : "#ef4444";
      ctx.fill();
      ctx.fillStyle = styleKey === "goldVip" ? "#000000" : "#ffffff";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(coverBadge.trim(), bx + bw / 2, by + bh / 2 + 2);
    }

    // 5. Giant High-CTR Cover Title
    const bigFont = Math.round(Math.min(W, H) * (W >= H ? 0.115 : 0.095));
    ctx.font = `900 ${bigFont}px "Cairo", "Inter", system-ui, sans-serif`;
    ctx.direction = isRtl ? "rtl" : "ltr";
    const lines = wrapLines(ctx, coverBigText, W * 0.88, 2);
    const lineH = bigFont * 1.18;
    const blockH = lines.length * lineH;

    let baseY = H * 0.68 - blockH / 2;
    if (styleKey === "fbViral") {
      baseY = H * 0.07 - bigFont * 0.45;
    } else if (textPos === "top") {
      baseY = H * 0.24;
    } else if (textPos === "center") {
      baseY = H * 0.5 - blockH / 2;
    }

    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    for (let i = 0; i < lines.length; i++) {
      const ly = baseY + i * lineH;
      if (styleKey === "fbViral") {
        ctx.font = `900 ${Math.round(bigFont * 0.72)}px "Cairo", "Inter", sans-serif`;
        ctx.fillStyle = "#000000";
        ctx.fillText(lines[i], W / 2, Math.round(H * 0.03) + i * Math.round(bigFont * 0.78));
      } else {
        ctx.lineWidth = Math.round(bigFont * 0.14);
        ctx.strokeStyle = "#000000";
        ctx.strokeText(lines[i], W / 2, ly);

        if (styleKey === "mrbeast") {
          ctx.fillStyle = i === 0 ? "#facc15" : "#ffffff";
        } else if (styleKey === "goldVip") {
          ctx.fillStyle = i === 0 ? "#fde68a" : "#ffffff";
        } else if (styleKey === "neonShock") {
          ctx.shadowColor = "#22d3ee";
          ctx.shadowBlur = 24;
          ctx.fillStyle = i === 0 ? "#22d3ee" : "#ffffff";
        } else {
          ctx.fillStyle = "#ffffff";
        }
        ctx.fillText(lines[i], W / 2, ly);
        ctx.shadowBlur = 0;
      }
    }

    // 6. Curiosity Subtext
    if (coverSubText.trim()) {
      const subFont = Math.round(Math.min(W, H) * 0.046);
      ctx.font = `800 ${subFont}px "Cairo", "Inter", sans-serif`;
      const subY =
        styleKey === "fbViral"
          ? H - Math.round(H * 0.095)
          : Math.min(H - subFont * 1.5, baseY + blockH + 20);
      ctx.lineWidth = 6;
      ctx.strokeStyle = "rgba(0,0,0,0.85)";
      ctx.strokeText(coverSubText.trim().slice(0, 44), W / 2, subY);
      ctx.fillStyle = styleKey === "fbViral" ? "#facc15" : "#f8fafc";
      ctx.fillText(coverSubText.trim().slice(0, 44), W / 2, subY);
    }

    ctx.restore();
  };

  const drawCoverCanvas = () => {
    const cv = canvasRef.current;
    if (!cv) return;
    cv.width = activePlatform.w;
    cv.height = activePlatform.h;
    const ctx = cv.getContext("2d");
    if (ctx) renderCoverOnContext(ctx, activePlatform.w, activePlatform.h);
  };

  useEffect(() => {
    drawCoverCanvas();
  });

  // Output 1: Download Full-Resolution Cover PNG
  const downloadCoverPng = () => {
    const cv = canvasRef.current;
    if (!cv) return;
    const a = document.createElement("a");
    a.href = cv.toDataURL("image/png");
    a.download = `wamda-cover-${platform}.png`;
    a.click();
  };

  // Output 2: Attach Cover Intro (1.2s) onto the front of the Uploaded Video (ZERO MUSIC!)
  const exportVideoWithCoverIntro = async () => {
    const vid = videoElRef.current;
    if (!vid || !videoUrl || merging) return;
    setMerging(true);
    setMergeProgress(0);
    setMergedVideoUrl(null);
    setStatusMsg(
      isEn
        ? "Attaching designed Cover onto the start of your video..."
        : "جاري دمج الغلاف الاحترافي كبداية للفيديو (بدون موسيقى)..."
    );

    let audioCtx: AudioContext | null = null;
    try {
      const coverSec = 1.25;
      const vidDur = Number.isFinite(vid.duration) && vid.duration > 0 ? vid.duration : videoDur || 8;
      const totalDur = coverSec + vidDur;

      const W = activePlatform.w >= activePlatform.h ? 1280 : 720;
      const H = activePlatform.w >= activePlatform.h ? 720 : activePlatform.w === activePlatform.h ? 720 : 1280;
      const outCv = document.createElement("canvas");
      outCv.width = W;
      outCv.height = H;
      const ctx = outCv.getContext("2d");
      if (!ctx) throw new Error("Canvas unavailable");

      audioCtx = new AudioContext();
      const dest = audioCtx.createMediaStreamDestination();
      playIntroWhoosh(audioCtx, dest, audioCtx.currentTime + 0.05);

      // Schedule original video audio right after cover intro!
      if (videoFileRef.current) {
        try {
          const arr = await videoFileRef.current.arrayBuffer();
          const decoded = await audioCtx.decodeAudioData(arr.slice(0));
          const src = audioCtx.createBufferSource();
          src.buffer = decoded;
          src.connect(dest);
          src.start(audioCtx.currentTime + coverSec);
        } catch {
          // video has no audio
        }
      }

      const vStream = outCv.captureStream(30);
      const combined = new MediaStream([...vStream.getVideoTracks(), ...dest.stream.getAudioTracks()]);
      const mimes = ["video/mp4;codecs=avc1.42E01E,mp4a.40.2", "video/mp4", "video/webm;codecs=vp9,opus", "video/webm"];
      let chosen = "";
      for (let i = 0; i < mimes.length; i++) {
        if (typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported(mimes[i])) {
          chosen = mimes[i];
          break;
        }
      }
      const isMp4 = chosen.indexOf("mp4") !== -1;
      const chunks: Blob[] = [];
      const rec = new MediaRecorder(combined, { mimeType: chosen || undefined, videoBitsPerSecond: 4500000 });
      rec.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunks.push(e.data);
      };
      const doneP = new Promise<Blob>((resolve) => {
        rec.onstop = () => resolve(new Blob(chunks, { type: chosen || (isMp4 ? "video/mp4" : "video/webm") }));
      });

      vid.pause();
      vid.currentTime = 0;
      vid.muted = true;
      let startedVid = false;

      rec.start();
      const startWall = performance.now();

      await new Promise<void>((resolve) => {
        const step = (now: number) => {
          const el = (now - startWall) / 1000;
          if (el < coverSec) {
            renderCoverOnContext(ctx, W, H);
          } else {
            if (!startedVid) {
              startedVid = true;
              vid.play().catch(() => {});
            }
            const vw = vid.videoWidth || W;
            const vh = vid.videoHeight || H;
            // Blur BG + crisp centered video
            ctx.save();
            ctx.fillStyle = "#000";
            ctx.fillRect(0, 0, W, H);
            const sc = Math.min(W / vw, H / vh);
            const dw = vw * sc;
            const dh = vh * sc;
            ctx.drawImage(vid, (W - dw) / 2, (H - dh) / 2, dw, dh);
            ctx.restore();
          }

          setMergeProgress(Math.min(99, Math.round((el / totalDur) * 100)));
          if (el < totalDur && !(startedVid && vid.ended)) {
            requestAnimationFrame(step);
          } else {
            resolve();
          }
        };
        requestAnimationFrame(step);
      });

      vid.pause();
      rec.stop();
      let blob = await doneP;
      if (isMp4) blob = await fixMp4DurationForReels(blob, totalDur);
      setMergedVideoUrl(replaceTrackedBlobUrl("cover:merged", blob));
      setMergedExt(isMp4 ? "mp4" : "webm");
      setMergeProgress(100);
      setStatusMsg(
        isEn
          ? "✅ Video with designed Cover Intro is ready!"
          : "✅ تم دمج الغلاف في بداية الفيديو بنجاح وجاهز للنشر على يوتيوب وفيسبوك!"
      );
    } catch (err: unknown) {
      setStatusMsg(
        isEn
          ? `Merge failed: ${err instanceof Error ? err.message : ""}`
          : `تعذر الدمج: ${err instanceof Error ? err.message : "جرّب تحميل الغلاف PNG مباشرة"}`
      );
    } finally {
      if (audioCtx) audioCtx.close().catch(() => {});
      setMerging(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* HEADER + VIDEO UPLOAD */}
      <div className="rounded-3xl bg-gradient-to-br from-white/[0.05] via-black/90 to-amber-500/[0.06] border border-white/[0.1] p-4 shadow-2xl space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-black bg-red-500/20 text-red-200 border border-red-400/35 mb-1">
              🖼️ COVER & TITLE 3.0 PRO
            </span>
            <h2 className="text-lg font-black text-white">
              {isEn ? "YouTube & Facebook Cover + Viral Title Studio" : "صانع غلاف وعنوان الفيديو لليوتيوب وفيسبوك"}
            </h2>
            <p className="text-xs text-white/65">
              {isEn
                ? "Upload any video -> Auto-extract best frames, AI designs the Cover + 5 Viral Titles, and attaches cover to video!"
                : "ارفع أي فيديو -> يستخرجلك أفضل لقطة ويصمم غلاف يوتيوب/فيسبوك + 5 عناوين نارية، ويدمج الغلاف في أول الفيديو!"}
            </p>
          </div>
          <label className="shrink-0 px-3 py-2.5 rounded-2xl bg-gradient-to-r from-red-500 to-blue-600 text-white font-black text-xs shadow-lg cursor-pointer active:scale-95">
            <span>📹 {isEn ? "Upload Video" : "ارفع الفيديو"}</span>
            <input type="file" accept="video/*" onChange={handleVideoUpload} className="hidden" />
          </label>
        </div>

        <CoverCtrAnalyzer30
          isEn={isEn}
          coverBigText={coverBigText}
          boostContrast={boostContrast}
          showBadge={showBadge}
          onApplyPreset={(p) => {
            setCoverBadge(isEn ? p.badgeEn : p.badgeAr);
            setCoverBigText(isEn ? p.bigEn : p.bigAr);
            setCoverSubText(isEn ? p.subEn : p.subAr);
            setBoostContrast(p.contrast);
            setVignetteAmt(p.vignette);
            setShowBadge(true);
          }}
        />

        {/* Platform Size Selector */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
          {PLATFORM_OPTIONS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setPlatform(p.id)}
              className={`py-2 px-2 rounded-xl text-[10px] font-black border transition ${
                platform === p.id
                  ? "bg-white text-black border-white shadow"
                  : "bg-white/5 text-white/70 border-white/10"
              }`}
            >
              {isEn ? p.en : p.ar}
            </button>
          ))}
        </div>

        {/* Uploaded Video Scrubber + Auto Keyframes */}
        {videoUrl && (
          <div className="rounded-2xl bg-black/45 border border-white/10 p-3 space-y-2.5">
            <video
              ref={videoElRef}
              src={videoUrl}
              controls
              playsInline
              className="w-full max-h-[190px] rounded-xl bg-black"
            />
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] text-white/65 font-bold">
                {isEn ? "Pick auto-frame or capture exact second:" : "اختر لقطة من الفيديو أو التقط اللحظة الحالية:"}
              </span>
              <button
                type="button"
                onClick={captureCurrentVideoFrame}
                className="px-2.5 py-1 rounded-lg bg-amber-400 text-black text-[10px] font-black shrink-0"
              >
                📸 {isEn ? "Capture Frame" : "التقاط هذه اللحظة"}
              </button>
            </div>
            {keyframes.length > 0 && (
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                {keyframes.map((kf, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedFrameUrl(kf)}
                    className={`shrink-0 rounded-xl overflow-hidden border-2 transition ${
                      selectedFrameUrl === kf ? "border-amber-400 scale-105" : "border-white/15 opacity-75"
                    }`}
                  >
                    <img src={kf} alt={`Frame ${idx + 1}`} className="w-20 h-12 object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Optional Hint + 1-Tap AI Vision Cover & Title Generator */}
        <div className="flex gap-2">
          <input
            type="text"
            value={hint}
            onChange={(e) => setHint(e.target.value)}
            placeholder={isEn ? "Optional topic note (e.g. iPhone review)..." : "ملاحظة اختيارية عن موضوع الفيديو..."}
            className="flex-1 rounded-xl bg-black/40 border border-white/15 px-3 py-2 text-xs text-white placeholder-white/40"
          />
          <button
            type="button"
            onClick={runAiCoverAndTitles}
            disabled={aiLoading}
            className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-amber-400 via-rose-500 to-blue-500 text-white font-black text-xs shrink-0 shadow-lg disabled:opacity-50"
          >
            {aiLoading ? "..." : isEn ? "✨ AI Cover + Titles" : "✨ توليد الغلاف والعنوان"}
          </button>
        </div>
      </div>

      {/* LIVE COVER DESIGN STUDIO */}
      <div className="rounded-3xl bg-[#070712] border border-white/15 p-3.5 space-y-3 shadow-2xl">
        <div className="flex justify-center bg-black/65 rounded-2xl p-2 border border-white/10">
          <canvas ref={canvasRef} className={`w-full rounded-xl shadow-2xl ${activePlatform.aspectClass}`} />
        </div>

        {/* 5 Cover Styles */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
          {STYLE_OPTIONS.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setStyleKey(s.id)}
              className={`py-2 px-1.5 rounded-xl text-[10px] font-black border ${
                styleKey === s.id
                  ? "bg-amber-400 text-black border-amber-300"
                  : "bg-white/5 text-white/70 border-white/10"
              }`}
            >
              {s.icon} {isEn ? s.en : s.ar}
            </button>
          ))}
        </div>

        {/* Inline Text Editing */}
        <div className="space-y-2">
          <input
            type="text"
            value={coverBigText}
            onChange={(e) => setCoverBigText(e.target.value)}
            placeholder={isEn ? "Big Cover Title..." : "العنوان الضخم على الغلاف..."}
            className="w-full rounded-xl bg-white/5 border border-white/15 px-3 py-2 text-xs font-black text-amber-200"
          />
          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              value={coverSubText}
              onChange={(e) => setCoverSubText(e.target.value)}
              placeholder={isEn ? "Subtitle..." : "السطر السفلي..."}
              className="rounded-xl bg-white/5 border border-white/15 px-3 py-2 text-xs text-white"
            />
            <input
              type="text"
              value={coverBadge}
              onChange={(e) => setCoverBadge(e.target.value)}
              placeholder={isEn ? "Corner Badge..." : "وسم الزاوية..."}
              className="rounded-xl bg-white/5 border border-white/15 px-3 py-2 text-xs text-white"
            />
          </div>
          <div className="grid grid-cols-4 gap-1.5">
            {(["top", "center", "bottom"] as const).map((pos) => (
              <button
                key={pos}
                type="button"
                onClick={() => setTextPos(pos)}
                className={`py-1.5 rounded-lg text-[10px] font-bold border ${
                  textPos === pos ? "bg-blue-500/30 border-blue-400 text-white" : "bg-white/5 border-white/10 text-white/65"
                }`}
              >
                {pos === "top" ? (isEn ? "⬆️ Top" : "⬆️ فوق") : pos === "center" ? (isEn ? "⏺️ Mid" : "⏺️ وسط") : isEn ? "⬇️ Bot" : "⬇️ تحت"}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setShowBadge((v) => !v)}
              className={`py-1.5 rounded-lg text-[10px] font-bold border ${
                showBadge ? "bg-rose-500/25 border-rose-400 text-rose-100" : "bg-white/5 border-white/10 text-white/50"
              }`}
            >
              🏷️ {isEn ? "Badge" : "الوسم"}
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-xl bg-black/35 p-2 border border-white/10">
              <div className="flex justify-between text-[10px] text-white/65">
                <span>✨ {isEn ? "Pop Contrast" : "وضوح الألوان"}</span>
                <span>{boostContrast}%</span>
              </div>
              <input
                type="range"
                min={90}
                max={150}
                value={boostContrast}
                onChange={(e) => setBoostContrast(Number(e.target.value))}
                className="w-full accent-amber-400"
              />
            </div>
            <div className="rounded-xl bg-black/35 p-2 border border-white/10">
              <div className="flex justify-between text-[10px] text-white/65">
                <span>🎬 {isEn ? "Vignette" : "تعتيم الحواف"}</span>
                <span>{vignetteAmt}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={90}
                value={vignetteAmt}
                onChange={(e) => setVignetteAmt(Number(e.target.value))}
                className="w-full accent-blue-400"
              />
            </div>
          </div>
        </div>

        {/* DUAL PRO EXPORT BUTTONS */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
          <button
            type="button"
            onClick={downloadCoverPng}
            className="py-3 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 text-black font-black text-xs shadow-xl active:scale-[0.98]"
          >
            ⬇️ {isEn ? `Download HD Cover PNG (${activePlatform.w}×${activePlatform.h})` : `تحميل الغلاف HD PNG (${activePlatform.w}×${activePlatform.h})`}
          </button>
          <button
            type="button"
            onClick={exportVideoWithCoverIntro}
            disabled={!videoUrl || merging}
            className="py-3 rounded-2xl bg-gradient-to-r from-emerald-500 to-blue-500 text-white font-black text-xs shadow-xl active:scale-[0.98] disabled:opacity-40"
          >
            {merging
              ? `🎬 ${mergeProgress}%...`
              : isEn
              ? "🎬 Attach Cover to Video Start (MP4)"
              : "🎬 دمج الغلاف كبداية للفيديو (MP4)"}
          </button>
        </div>

        {merging && (
          <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-emerald-400 to-blue-400 transition-all duration-150"
              style={{ width: `${mergeProgress}%` }}
            />
          </div>
        )}

        {statusMsg && <p className="text-xs text-amber-200 font-bold text-center">{statusMsg}</p>}

        {mergedVideoUrl && (
          <div className="rounded-2xl bg-black/50 border border-emerald-400/40 p-3 space-y-2">
            <video src={mergedVideoUrl} controls playsInline className="w-full max-h-[300px] rounded-xl bg-black" />
            <a
              href={mergedVideoUrl}
              download={`wamda-video-with-cover.${mergedExt}`}
              className="block w-full text-center py-2.5 rounded-xl bg-emerald-500 text-white font-black text-xs"
            >
              ⬇️ {isEn ? "Download Video With Cover" : "تحميل الفيديو بالغلاف الجديد"}
            </a>
          </div>
        )}
      </div>

      {/* 5 AI VIRAL YOUTUBE & FACEBOOK TITLES + POST CAPTION */}
      {viralTitles.length > 0 && (
        <div className="rounded-3xl bg-white/[0.04] border border-white/12 p-4 space-y-2.5">
          <h3 className="text-xs font-black text-amber-300">
            🔥 {isEn ? "5 High-CTR YouTube & Facebook Titles" : "5 عناوين نارية لليوتيوب وفيسبوك (اضغط للنسخ)"}
          </h3>
          {viralTitles.map((t, idx) => (
            <div
              key={idx}
              className="flex items-center justify-between gap-2 rounded-xl bg-black/35 border border-white/10 px-3 py-2"
            >
              <span className="text-xs font-bold text-white flex-1">{t}</span>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(t);
                  setCopiedId(`t-${idx}`);
                }}
                className="px-2.5 py-1 rounded-lg bg-white/10 text-[10px] font-black text-amber-200 shrink-0"
              >
                {copiedId === `t-${idx}` ? "✅" : "📋 نسخ"}
              </button>
            </div>
          ))}

          {postCaption && (
            <div className="rounded-2xl bg-black/40 border border-blue-400/25 p-3 space-y-1.5 mt-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-black text-blue-300">
                  📝 {isEn ? "Ready Post Description & Hashtags" : "وصف النشر والهاشتاجات"}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(postCaption);
                    setCopiedId("desc");
                  }}
                  className="px-2.5 py-1 rounded-lg bg-blue-500/20 text-blue-200 text-[10px] font-black"
                >
                  {copiedId === "desc" ? "✅ تم النسخ" : "📋 نسخ الوصف"}
                </button>
              </div>
              <p className="text-[11px] text-white/80 whitespace-pre-line">{postCaption}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
