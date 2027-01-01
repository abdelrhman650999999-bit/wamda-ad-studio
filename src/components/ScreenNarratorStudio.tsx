"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { remuxFragmentedMp4ToStandard } from "@/lib/fmp4ToStandardMp4";
import { fixMp4DurationForReels } from "@/lib/mp4Fix";
import {
  SCREEN_NARRATOR_BLUEPRINTS_V119,
  buildImperialPublishPackV119,
  drawImperialScreenHudV119,
  shareMediaNativeV119,
} from "@/lib/imperialFiveV119";

type Dialect = "egyptian" | "gulf" | "msa" | "english";
type Tone = "sales" | "tutorial" | "viral_hook";
type LayoutMode = "reels916" | "original";
type StudioSkin = "obsidian" | "apple" | "cyber";

type ExtractedFrame = {
  timestampSec: number;
  imageBase64: string;
  previewUrl: string;
};

type NarratorSegment = {
  id: string;
  startSec: number;
  endSec: number;
  featureBadge: string;
  caption: string;
  narration: string;
  focusX: number;
  focusY: number;
  zoom: number;
  audioUrl?: string;
  audioBuffer?: AudioBuffer;
  audioDurSec?: number;
  generatingAudio?: boolean;
};

const VOICE_OPTIONS = [
  { id: "Charon", ar: "شاب حماسي (Charon)", en: "Energetic Male (Charon)" },
  { id: "Orus", ar: "مذيع فخم (Orus)", en: "Deep Narrator (Orus)" },
  { id: "Kore", ar: "صوت نسائي واضح (Kore)", en: "Clear Female (Kore)" },
  { id: "Aoede", ar: "دافئ وهادئ (Aoede)", en: "Warm & Calm (Aoede)" },
];

const SKIN_STYLES: Record<
  StudioSkin,
  {
    bgTop: string;
    bgMid: string;
    bgBot: string;
    accent: string;
    accentSoft: string;
    frameBorder: string;
    pillBg: string;
    pillText: string;
    badgeText: string;
  }
> = {
  obsidian: {
    bgTop: "#050814",
    bgMid: "#0d1528",
    bgBot: "#040711",
    accent: "#f5c542",
    accentSoft: "rgba(245, 197, 66, 0.35)",
    frameBorder: "rgba(245, 197, 66, 0.55)",
    pillBg: "rgba(7, 11, 20, 0.90)",
    pillText: "#ffffff",
    badgeText: "#fde68a",
  },
  apple: {
    bgTop: "#f1f5f9",
    bgMid: "#e2e8f0",
    bgBot: "#cbd5e1",
    accent: "#0f172a",
    accentSoft: "rgba(15, 23, 42, 0.22)",
    frameBorder: "rgba(15, 23, 42, 0.25)",
    pillBg: "rgba(15, 23, 42, 0.92)",
    pillText: "#ffffff",
    badgeText: "#ffffff",
  },
  cyber: {
    bgTop: "#09041c",
    bgMid: "#130b33",
    bgBot: "#050919",
    accent: "#38bdf8",
    accentSoft: "rgba(56, 189, 248, 0.35)",
    frameBorder: "rgba(168, 85, 247, 0.65)",
    pillBg: "rgba(10, 8, 28, 0.90)",
    pillText: "#ffffff",
    badgeText: "#7dd3fc",
  },
};

function fmtTime(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
}

function easeInOutCubic(t: number): number {
  const x = Math.max(0, Math.min(1, t));
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

function drawRoundedRect(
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

function wrapWordsToLines(
  ctx: CanvasRenderingContext2D,
  words: string[],
  maxWidth: number,
  maxLines = 2
): Array<{ words: string[]; startIdx: number }> {
  if (!words.length) return [];
  const lines: Array<{ words: string[]; startIdx: number }> = [];
  let cur: string[] = [words[0]];
  let startIdx = 0;

  for (let i = 1; i < words.length; i++) {
    const test = [...cur, words[i]].join(" ");
    if (ctx.measureText(test).width <= maxWidth) {
      cur.push(words[i]);
    } else {
      lines.push({ words: cur, startIdx });
      cur = [words[i]];
      startIdx = i;
      if (lines.length >= maxLines - 1) {
        cur = words.slice(i);
        break;
      }
    }
  }
  lines.push({ words: cur, startIdx });
  return lines.slice(0, maxLines);
}

export default function ScreenNarratorStudio({ isEn = false }: { isEn?: boolean }) {
  const [videoUrl, setVideoUrl] = useState<string>("");
  const [videoName, setVideoName] = useState<string>("");
  const [videoDuration, setVideoDuration] = useState<number>(0);
  const [videoDims, setVideoDims] = useState<{ w: number; h: number }>({ w: 720, h: 1280 });

  const [appName, setAppName] = useState<string>("");
  const [offer, setOffer] = useState<string>("");
  const [hookTitle, setHookTitle] = useState<string>("");
  const [dialect, setDialect] = useState<Dialect>("egyptian");
  const [tone, setTone] = useState<Tone>("sales");
  const [voice, setVoice] = useState<string>("Charon");
  const [layoutMode, setLayoutMode] = useState<LayoutMode>("reels916");
  const [skin, setSkin] = useState<StudioSkin>("obsidian");

  const [showCaptions, setShowCaptions] = useState<boolean>(true);
  const [showBadge, setShowBadge] = useState<boolean>(true);
  const [autoZoom, setAutoZoom] = useState<boolean>(true);
  const [showHookCard, setShowHookCard] = useState<boolean>(true);
  const [showWaveform, setShowWaveform] = useState<boolean>(true);
  const [showRecHudV119, setShowRecHudV119] = useState<boolean>(true);
  const [showLaserSpotlightV119, setShowLaserSpotlightV119] = useState<boolean>(true);
  const [imperialStatusV119, setImperialStatusV119] = useState<string>("");

  const [frames, setFrames] = useState<ExtractedFrame[]>([]);
  const [segments, setSegments] = useState<NarratorSegment[]>([]);
  const [socialCaption, setSocialCaption] = useState<string>("");
  const [copiedCaption, setCopiedCaption] = useState<boolean>(false);

  const [analyzing, setAnalyzing] = useState<boolean>(false);
  const [generatingAllAudio, setGeneratingAllAudio] = useState<boolean>(false);
  const [exporting, setExporting] = useState<boolean>(false);
  const [previewPlaying, setPreviewPlaying] = useState<boolean>(false);
  const [statusMsg, setStatusMsg] = useState<string>("");
  const [errorMsg, setErrorMsg] = useState<string>("");
  const [progressPct, setProgressPct] = useState<number>(0);
  const [exportedUrl, setExportedUrl] = useState<string>("");
  const [exportedExt, setExportedExt] = useState<string>("mp4");

  const previewVideoRef = useRef<HTMLVideoElement | null>(null);
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const previewRafRef = useRef<number>(0);
  const previewAudioCtxRef = useRef<AudioContext | null>(null);
  const previewAnalyserRef = useRef<AnalyserNode | null>(null);
  const previewSourcesRef = useRef<AudioBufferSourceNode[]>([]);
  const segmentsRef = useRef<NarratorSegment[]>([]);
  const hookTitleRef = useRef<string>("");

  useEffect(() => {
    segmentsRef.current = segments;
  }, [segments]);

  useEffect(() => {
    hookTitleRef.current = hookTitle;
  }, [hookTitle]);

  useEffect(() => {
    return () => {
      if (previewRafRef.current) cancelAnimationFrame(previewRafRef.current);
      previewSourcesRef.current.forEach((s) => {
        try {
          s.stop();
        } catch {
          // ignore
        }
      });
    };
  }, []);

  const stopPreview = useCallback(() => {
    setPreviewPlaying(false);
    if (previewRafRef.current) {
      cancelAnimationFrame(previewRafRef.current);
      previewRafRef.current = 0;
    }
    const vid = previewVideoRef.current;
    if (vid) vid.pause();
    previewSourcesRef.current.forEach((s) => {
      try {
        s.stop();
      } catch {
        // ignore
      }
    });
    previewSourcesRef.current = [];
  }, []);

  const handleVideoPick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    stopPreview();
    if (videoUrl) URL.revokeObjectURL(videoUrl);
    if (exportedUrl) URL.revokeObjectURL(exportedUrl);

    const url = URL.createObjectURL(file);
    setVideoUrl(url);
    setVideoName(file.name);
    setFrames([]);
    setSegments([]);
    setHookTitle("");
    setSocialCaption("");
    setExportedUrl("");
    setErrorMsg("");
    setStatusMsg("");

    const probe = document.createElement("video");
    probe.preload = "metadata";
    probe.muted = true;
    probe.playsInline = true;
    probe.src = url;
    probe.onloadedmetadata = () => {
      const dur = Number.isFinite(probe.duration) && probe.duration > 0 ? probe.duration : 15;
      setVideoDuration(dur);
      setVideoDims({
        w: probe.videoWidth || 720,
        h: probe.videoHeight || 1280,
      });
    };
  };

  const extractKeyframes = async (url: string, durationSec: number): Promise<ExtractedFrame[]> => {
    const vid = document.createElement("video");
    vid.src = url;
    vid.muted = true;
    vid.playsInline = true;
    vid.crossOrigin = "anonymous";

    await new Promise<void>((resolve, reject) => {
      vid.onloadeddata = () => resolve();
      vid.onerror = () => reject(new Error("تعذر قراءة ملف الفيديو على هذا المتصفح"));
      vid.load();
    });

    const count = Math.max(5, Math.min(9, Math.round(durationSec / 3.5)));
    const targetW = 480;
    const ratio = (vid.videoHeight || 854) / Math.max(1, vid.videoWidth || 480);
    const targetH = Math.max(240, Math.min(860, Math.round(targetW * ratio)));

    const canvas = document.createElement("canvas");
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("تعذر تهيئة محرك استخراج اللقطات");

    const extracted: ExtractedFrame[] = [];
    for (let i = 0; i < count; i++) {
      const ts =
        count === 1
          ? 0.2
          : Math.min(
              Math.max(0.15, (i / (count - 1)) * Math.max(0.5, durationSec - 0.3)),
              Math.max(0.2, durationSec - 0.15)
            );

      await new Promise<void>((resolve) => {
        let done = false;
        const finish = () => {
          if (done) return;
          done = true;
          resolve();
        };
        vid.onseeked = finish;
        setTimeout(finish, 1800);
        try {
          vid.currentTime = ts;
        } catch {
          finish();
        }
      });

      ctx.drawImage(vid, 0, 0, targetW, targetH);
      const dataUrl = canvas.toDataURL("image/jpeg", 0.65);
      const base64 = dataUrl.split(",")[1] || "";
      extracted.push({
        timestampSec: Number(ts.toFixed(1)),
        imageBase64: base64,
        previewUrl: dataUrl,
      });
      setProgressPct(Math.round(((i + 1) / count) * 35));
    }

    return extracted;
  };

  const synthesizeSegmentAudio = async (
    seg: NarratorSegment,
    audioCtx: AudioContext
  ): Promise<{ url: string; buffer: AudioBuffer; dur: number }> => {
    const voiceStyle =
      tone === "viral_hook"
        ? "energetic"
        : tone === "tutorial"
          ? "storyteller"
          : "commercial";

    const res = await fetch("/api/voiceover", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        text: seg.narration,
        voice,
        style: voiceStyle,
      }),
    });

    if (!res.ok) {
      const errJson = await res.json().catch(() => ({}));
      throw new Error(errJson.error || "فشل توليد الصوت البشري للمشهد");
    }

    const ab = await res.arrayBuffer();
    const mime = res.headers.get("Content-Type") || "audio/wav";
    const blob = new Blob([ab], { type: mime });
    const url = URL.createObjectURL(blob);
    const decoded = await audioCtx.decodeAudioData(ab.slice(0));
    return { url, buffer: decoded, dur: decoded.duration };
  };

  const generateAllAudioForList = async (list: NarratorSegment[], basePct = 0) => {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AudioCtx();
    try {
      const updated = [...list];
      for (let i = 0; i < updated.length; i++) {
        setStatusMsg(
          isEn
            ? `Generating studio human voice (${i + 1}/${updated.length})...`
            : `جاري توليد الصوت البشري الصافي للمشهد ${i + 1} من ${updated.length}...`
        );
        const result = await synthesizeSegmentAudio(updated[i], ctx);
        updated[i] = {
          ...updated[i],
          audioUrl: result.url,
          audioBuffer: result.buffer,
          audioDurSec: result.dur,
          generatingAudio: false,
        };
        setSegments([...updated]);
        const span = 100 - basePct;
        setProgressPct(Math.round(basePct + ((i + 1) / updated.length) * span));
      }
      return updated;
    } finally {
      await ctx.close().catch(() => {});
    }
  };

  const runAnalysis = async (autoVoice: boolean) => {
    if (!videoUrl) {
      setErrorMsg(isEn ? "Upload a screen recording first." : "ارفع تسجيل الشاشة الأول.");
      return;
    }
    stopPreview();
    setAnalyzing(true);
    setErrorMsg("");
    setProgressPct(5);
    setStatusMsg(
      isEn
        ? "Extracting keyframes from your screen recording..."
        : "جاري استخراج لقطات الشاشة بالثواني..."
    );

    try {
      const dur = videoDuration > 0 ? videoDuration : 18;
      const extracted = await extractKeyframes(videoUrl, dur);
      setFrames(extracted);

      setProgressPct(45);
      setStatusMsg(
        isEn
          ? "AI Cinema Director is mapping focus zoom & writing synced narration..."
          : "المخرج البصري بيحدد نقاط الزوم وبيكتب الشرح المتزامن مع كل ميزة..."
      );

      const res = await fetch("/api/screen-narrator", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          frames: extracted.map((f) => ({
            timestampSec: f.timestampSec,
            imageBase64: f.imageBase64,
            mimeType: "image/jpeg",
          })),
          durationSec: dur,
          appName,
          offer,
          dialect,
          tone,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "فشل تحليل الشاشة");

      const nextSegments: NarratorSegment[] = (data.segments || []).map(
        (s: Omit<NarratorSegment, "id">, idx: number) => ({
          id: `seg-${Date.now()}-${idx}`,
          startSec: Number(s.startSec || 0),
          endSec: Number(s.endSec || 4),
          featureBadge: String(s.featureBadge || ""),
          caption: String(s.caption || ""),
          narration: String(s.narration || ""),
          focusX: Number(s.focusX || 50),
          focusY: Number(s.focusY || 45),
          zoom: Number(s.zoom || 1.15),
        })
      );

      setSegments(nextSegments);
      if (data.detectedAppTitle && !appName.trim()) {
        setAppName(String(data.detectedAppTitle));
      }
      setHookTitle(String(data.hookTitle || ""));
      setSocialCaption(String(data.socialCaption || ""));

      if (autoVoice && nextSegments.length > 0) {
        setProgressPct(60);
        setGeneratingAllAudio(true);
        try {
          await generateAllAudioForList(nextSegments, 60);
          setStatusMsg(
            isEn
              ? "Auto-Pilot Complete! Preview or export your cinematic MP4 Reel now."
              : "تم السحر بالكامل! شغّل المعاينة السينمائية أو صدّر الفيديو MP4 دلوقتي."
          );
        } finally {
          setGeneratingAllAudio(false);
        }
      } else {
        setProgressPct(100);
        setStatusMsg(
          isEn
            ? `Ready! ${nextSegments.length} cinematic segments written.`
            : `تم بنجاح! اتكتب ${nextSegments.length} مقاطع بالزوم التلقائي. اضغط توليد الصوت دلوقتي.`
        );
      }
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "حدث خطأ أثناء تحليل الشاشة");
      setStatusMsg("");
    } finally {
      setAnalyzing(false);
    }
  };

  const handleGenerateSingleAudio = async (id: string) => {
    const target = segments.find((s) => s.id === id);
    if (!target || !target.narration.trim()) return;
    setErrorMsg("");
    setSegments((prev) =>
      prev.map((s) => (s.id === id ? { ...s, generatingAudio: true } : s))
    );

    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      const result = await synthesizeSegmentAudio(target, ctx);
      await ctx.close().catch(() => {});

      setSegments((prev) =>
        prev.map((s) =>
          s.id === id
            ? {
                ...s,
                audioUrl: result.url,
                audioBuffer: result.buffer,
                audioDurSec: result.dur,
                generatingAudio: false,
              }
            : s
        )
      );
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "تعذر توليد صوت المشهد");
      setSegments((prev) =>
        prev.map((s) => (s.id === id ? { ...s, generatingAudio: false } : s))
      );
    }
  };

  const handleGenerateAllAudio = async () => {
    if (!segments.length) return;
    stopPreview();
    setGeneratingAllAudio(true);
    setErrorMsg("");
    setProgressPct(0);
    try {
      await generateAllAudioForList(segments, 0);
      setStatusMsg(
        isEn
          ? "All human voiceovers are ready! Preview or export MP4."
          : "كل الأصوات البشرية جاهزة! شغّل المعاينة أو صدّر الفيديو MP4 دلوقتي."
      );
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "فشل توليد الصوت البشري");
    } finally {
      setGeneratingAllAudio(false);
    }
  };

  const renderCompositeFrame = useCallback(
    (
      ctx: CanvasRenderingContext2D,
      vid: HTMLVideoElement,
      w: number,
      h: number,
      curTime: number,
      totalDur: number,
      segs: NarratorSegment[],
      freqData?: Uint8Array | null
    ) => {
      const theme = SKIN_STYLES[skin];

      // 1. Studio Backdrop
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, theme.bgTop);
      bg.addColorStop(0.5, theme.bgMid);
      bg.addColorStop(1, theme.bgBot);
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Subtle ambient spotlight behind phone frame
      const radGlow = ctx.createRadialGradient(w / 2, h * 0.45, w * 0.05, w / 2, h * 0.45, w * 0.72);
      radGlow.addColorStop(0, theme.accentSoft);
      radGlow.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = radGlow;
      ctx.fillRect(0, 0, w, h);

      // Active segment & smooth camera ease
      const activeIdx = segs.findIndex((s) => curTime >= s.startSec && curTime <= s.endSec);
      const segIdx = activeIdx !== -1 ? activeIdx : Math.max(0, segs.length - 1);
      const activeSeg = segs[segIdx];
      const segDur = activeSeg ? Math.max(0.5, activeSeg.endSec - activeSeg.startSec) : 3;
      const segProgress = activeSeg ? Math.max(0, Math.min(1, (curTime - activeSeg.startSec) / segDur)) : 0;

      // Compute smooth cinematic zoom & pan
      const targetZoom = autoZoom && activeSeg ? activeSeg.zoom : 1.0;
      const smoothRamp =
        segProgress < 0.22
          ? easeInOutCubic(segProgress / 0.22)
          : segProgress > 0.85
            ? easeInOutCubic((1 - segProgress) / 0.15)
            : 1;
      const curZoom = 1 + (targetZoom - 1) * smoothRamp;
      const fx = activeSeg ? activeSeg.focusX / 100 : 0.5;
      const fy = activeSeg ? activeSeg.focusY / 100 : 0.45;

      // Phone frame geometry
      const vw = vid.videoWidth || 720;
      const vh = vid.videoHeight || 1280;
      const padX = layoutMode === "reels916" ? Math.round(w * 0.05) : 0;
      const padTop = layoutMode === "reels916" ? Math.round(h * 0.095) : 0;
      const padBot = layoutMode === "reels916" ? Math.round(h * 0.17) : 0;
      const boxW = w - padX * 2;
      const boxH = h - padTop - padBot;

      const scale = Math.min(boxW / vw, boxH / vh);
      const drawW = Math.round(vw * scale);
      const drawH = Math.round(vh * scale);
      const drawX = Math.round((w - drawW) / 2);
      const drawY = Math.round(padTop + (boxH - drawH) / 2);

      // Draw clipped screen recording with cinematic pan+zoom
      ctx.save();
      drawRoundedRect(ctx, drawX, drawY, drawW, drawH, layoutMode === "reels916" ? 28 : 0);
      ctx.clip();

      const zoomedW = drawW * curZoom;
      const zoomedH = drawH * curZoom;
      const maxOffsetX = Math.max(0, zoomedW - drawW);
      const maxOffsetY = Math.max(0, zoomedH - drawH);
      const offsetX = maxOffsetX * fx;
      const offsetY = maxOffsetY * fy;
      ctx.drawImage(vid, drawX - offsetX, drawY - offsetY, zoomedW, zoomedH);

      // Pulsing golden spotlight ring on focused UI element when zoomed
      if (autoZoom && curZoom > 1.06 && activeSeg) {
        const spotX = drawX - offsetX + zoomedW * fx;
        const spotY = drawY - offsetY + zoomedH * fy;
        const pulse = 1 + Math.sin(curTime * 7) * 0.12;
        const ringR = Math.round(w * 0.055 * pulse);

        ctx.beginPath();
        ctx.arc(spotX, spotY, ringR, 0, Math.PI * 2);
        ctx.strokeStyle = theme.accent;
        ctx.lineWidth = 4;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(spotX, spotY, ringR * 1.45, 0, Math.PI * 2);
        ctx.strokeStyle = theme.accentSoft;
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      ctx.restore();

      // Luxury phone border
      if (layoutMode === "reels916") {
        ctx.save();
        drawRoundedRect(ctx, drawX, drawY, drawW, drawH, 28);
        ctx.strokeStyle = theme.frameBorder;
        ctx.lineWidth = 3.5;
        ctx.stroke();
        ctx.restore();
      }

      // Top thin progress bar
      const pct = totalDur > 0 ? Math.min(1, Math.max(0, curTime / totalDur)) : 0;
      ctx.fillStyle = "rgba(255,255,255,0.14)";
      ctx.fillRect(0, 0, w, 6);
      ctx.fillStyle = theme.accent;
      ctx.fillRect(0, 0, Math.round(w * pct), 6);

      // Opening Viral Hook Card (first 2.1 seconds)
      if (showHookCard && hookTitleRef.current && curTime < 2.1) {
        const alpha = curTime < 1.65 ? 1 : Math.max(0, (2.1 - curTime) / 0.45);
        ctx.save();
        ctx.globalAlpha = alpha;
        const hSize = Math.round(w * 0.052);
        ctx.font = `900 ${hSize}px Cairo, sans-serif`;
        const hWords = hookTitleRef.current.trim().split(/\s+/);
        const hLines = wrapWordsToLines(ctx, hWords, w - 96, 2);
        const lh = Math.round(hSize * 1.38);
        const cardH = hLines.length * lh + 34;
        const cardW = w - 56;
        const cx = 28;
        const cy = Math.round(h * 0.36);

        drawRoundedRect(ctx, cx, cy, cardW, cardH, 22);
        ctx.fillStyle = "rgba(5, 8, 20, 0.92)";
        ctx.fill();
        ctx.strokeStyle = theme.accent;
        ctx.lineWidth = 3;
        ctx.stroke();

        ctx.fillStyle = "#fde68a";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        hLines.forEach((ln, idx) => {
          ctx.fillText(ln.words.join(" "), w / 2, cy + 17 + lh * idx + lh / 2);
        });
        ctx.restore();
      }

      // Top Feature Badge pill
      if (activeSeg && showBadge && activeSeg.featureBadge) {
        ctx.save();
        const fontSize = Math.round(w * 0.036);
        ctx.font = `800 ${fontSize}px Cairo, sans-serif`;
        const badgeTxt = `✨ ${activeSeg.featureBadge}`;
        const tw = Math.min(w - 56, ctx.measureText(badgeTxt).width + 44);
        const bh = Math.round(fontSize * 2.05);
        const bx = Math.round((w - tw) / 2);
        const by = Math.round(h * 0.026);

        drawRoundedRect(ctx, bx, by, tw, bh, bh / 2);
        ctx.fillStyle = theme.pillBg;
        ctx.fill();
        ctx.strokeStyle = theme.accent;
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.fillStyle = theme.badgeText;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(badgeTxt, w / 2, by + bh / 2 + 1);
        ctx.restore();
      }

      // Live Human Voice Waveform Bars above Captions
      if (showWaveform) {
        ctx.save();
        const barCount = 24;
        const waveW = Math.round(w * 0.48);
        const startX = Math.round((w - waveW) / 2);
        const baseY = h - Math.round(h * 0.145);
        const barGap = waveW / barCount;
        const barW = Math.max(3, Math.floor(barGap * 0.55));
        for (let i = 0; i < barCount; i++) {
          let amp = 0.18;
          if (freqData && freqData.length > i * 2) {
            amp = Math.max(0.15, freqData[i * 2] / 255);
          } else {
            amp = 0.22 + Math.abs(Math.sin(curTime * 9 + i * 0.55)) * 0.55;
          }
          const bh = Math.round(6 + amp * 26);
          ctx.fillStyle = theme.accent;
          drawRoundedRect(ctx, startX + i * barGap, baseY - bh / 2, barW, bh, barW / 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // Word-by-Word Golden Karaoke Captions
      if (activeSeg && showCaptions && (activeSeg.caption || activeSeg.narration)) {
        ctx.save();
        const capText = (activeSeg.caption || activeSeg.narration).trim();
        const capWords = capText.split(/\s+/).filter(Boolean);
        const capSize = Math.round(w * 0.042);
        ctx.font = `900 ${capSize}px Cairo, sans-serif`;
        const lines = wrapWordsToLines(ctx, capWords, w - 76, 2);
        const lineH = Math.round(capSize * 1.42);
        const pillH = lines.length * lineH + 26;
        const pillW = w - 40;
        const px = 20;
        const py = h - pillH - Math.round(h * 0.024);

        drawRoundedRect(ctx, px, py, pillW, pillH, 20);
        ctx.fillStyle = theme.pillBg;
        ctx.fill();
        ctx.strokeStyle = theme.frameBorder;
        ctx.lineWidth = 2;
        ctx.stroke();

        const activeWordGlobal = Math.min(
          capWords.length - 1,
          Math.floor(segProgress * capWords.length)
        );
        const isArabic = /[\u0600-\u06FF]/.test(capText);
        ctx.textBaseline = "middle";

        lines.forEach((ln, lIdx) => {
          const cy = py + 13 + lineH * lIdx + lineH / 2;
          const spaceW = ctx.measureText(" ").width;
          const widths = ln.words.map((wd) => ctx.measureText(wd).width);
          const totalLineW =
            widths.reduce((a, b) => a + b, 0) + spaceW * Math.max(0, ln.words.length - 1);

          if (isArabic) {
            let cursorX = w / 2 + totalLineW / 2;
            ctx.textAlign = "right";
            ln.words.forEach((wd, wIdx) => {
              const gIdx = ln.startIdx + wIdx;
              ctx.fillStyle = gIdx === activeWordGlobal ? "#f5c542" : theme.pillText;
              ctx.fillText(wd, cursorX, cy);
              cursorX -= widths[wIdx] + spaceW;
            });
          } else {
            let cursorX = w / 2 - totalLineW / 2;
            ctx.textAlign = "left";
            ln.words.forEach((wd, wIdx) => {
              const gIdx = ln.startIdx + wIdx;
              ctx.fillStyle = gIdx === activeWordGlobal ? "#f5c542" : theme.pillText;
              ctx.fillText(wd, cursorX, cy);
              cursorX += widths[wIdx] + spaceW;
            });
          }
        });
        ctx.restore();
      }

      // WAMDA V119 IMPERIAL: Live Broadcast 4K REC HUD + Animated Gold Laser Spotlight
      if (showRecHudV119 || showLaserSpotlightV119) {
        drawImperialScreenHudV119(ctx, w, h, curTime, {
          showRecBadge: showRecHudV119,
          showSpotlightRing: showLaserSpotlightV119,
          showWaveform: false,
          brandName: appName || "@WamdaWai",
        });
      }
    },
    [autoZoom, layoutMode, showBadge, showCaptions, showHookCard, showWaveform, skin, showRecHudV119, showLaserSpotlightV119, appName]
  );

  const handleTogglePreview = async () => {
    if (previewPlaying) {
      stopPreview();
      return;
    }
    const vid = previewVideoRef.current;
    const canvas = previewCanvasRef.current;
    if (!vid || !canvas || !videoUrl) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!previewAudioCtxRef.current || previewAudioCtxRef.current.state === "closed") {
      previewAudioCtxRef.current = new AudioCtx();
    }
    const actx = previewAudioCtxRef.current;
    if (actx.state === "suspended") await actx.resume();

    const analyser = actx.createAnalyser();
    analyser.fftSize = 64;
    analyser.connect(actx.destination);
    previewAnalyserRef.current = analyser;
    const freqBuf = new Uint8Array(analyser.frequencyBinCount);

    vid.muted = true;
    vid.currentTime = 0;
    await vid.play().catch(() => {});

    const now = actx.currentTime + 0.05;
    const srcs: AudioBufferSourceNode[] = [];
    for (const seg of segmentsRef.current) {
      if (!seg.audioBuffer) continue;
      const src = actx.createBufferSource();
      src.buffer = seg.audioBuffer;
      src.connect(analyser);
      src.start(now + Math.max(0, seg.startSec));
      srcs.push(src);
    }
    previewSourcesRef.current = srcs;
    setPreviewPlaying(true);

    const tick = () => {
      if (vid.paused || vid.ended) {
        stopPreview();
        return;
      }
      analyser.getByteFrequencyData(freqBuf);
      renderCompositeFrame(
        ctx,
        vid,
        canvas.width,
        canvas.height,
        vid.currentTime,
        videoDuration || vid.duration || 15,
        segmentsRef.current,
        freqBuf
      );
      previewRafRef.current = requestAnimationFrame(tick);
    };
    previewRafRef.current = requestAnimationFrame(tick);
  };

  const handleDownloadCoverPng = async () => {
    if (!frames.length) return;
    const img = new Image();
    img.src = frames[0].previewUrl;
    await new Promise<void>((resolve) => {
      img.onload = () => resolve();
      img.onerror = () => resolve();
    });

    const w = 1080;
    const h = 1920;
    const cv = document.createElement("canvas");
    cv.width = w;
    cv.height = h;
    const ctx = cv.getContext("2d");
    if (!ctx) return;

    const theme = SKIN_STYLES[skin];
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, theme.bgTop);
    bg.addColorStop(0.5, theme.bgMid);
    bg.addColorStop(1, theme.bgBot);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Draw phone screenshot in center
    const boxW = 820;
    const boxH = 1220;
    const scale = Math.min(boxW / Math.max(1, img.width), boxH / Math.max(1, img.height));
    const dw = Math.round(img.width * scale);
    const dh = Math.round(img.height * scale);
    const dx = Math.round((w - dw) / 2);
    const dy = 410;

    ctx.save();
    drawRoundedRect(ctx, dx, dy, dw, dh, 42);
    ctx.clip();
    ctx.drawImage(img, dx, dy, dw, dh);
    ctx.restore();

    ctx.save();
    drawRoundedRect(ctx, dx, dy, dw, dh, 42);
    ctx.strokeStyle = theme.accent;
    ctx.lineWidth = 8;
    ctx.stroke();
    ctx.restore();

    // Bold Hook Headline at top
    ctx.fillStyle = "#fde68a";
    ctx.font = "900 68px Cairo, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const title = hookTitle || segments[0]?.caption || appName || "شاهد الميزة الجديدة";
    const lines = wrapWordsToLines(ctx, title.split(/\s+/), 940, 2);
    lines.forEach((ln, i) => {
      ctx.fillText(ln.words.join(" "), w / 2, 180 + i * 94);
    });

    // Bottom badge
    drawRoundedRect(ctx, 180, 1710, 720, 110, 55);
    ctx.fillStyle = theme.accent;
    ctx.fill();
    ctx.fillStyle = "#050814";
    ctx.font = "900 44px Cairo, sans-serif";
    ctx.fillText(appName || "Wamda Cinema Demo", w / 2, 1765);

    const a = document.createElement("a");
    a.download = `wamda-reel-cover-${Date.now()}.png`;
    a.href = cv.toDataURL("image/png");
    a.click();
  };

  const handleExportMp4 = async () => {
    if (!videoUrl || !segments.length) return;
    stopPreview();
    setExporting(true);
    setErrorMsg("");
    setExportedUrl("");
    setProgressPct(2);
    setStatusMsg(
      isEn
        ? "Rendering cinematic auto-zoom MP4 Reel..."
        : "جاري تصدير الفيديو السينمائي بالزوم التلقائي والكاريوكي والصوت البشري..."
    );

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const actx = new AudioCtx();

    try {
      const outW = layoutMode === "reels916" ? 720 : Math.min(1080, videoDims.w || 720);
      const outH = layoutMode === "reels916" ? 1280 : Math.min(1920, videoDims.h || 1280);

      const canvas = document.createElement("canvas");
      canvas.width = outW;
      canvas.height = outH;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("تعذر تهيئة الكانفاس للتصدير");

      const vid = document.createElement("video");
      vid.src = videoUrl;
      vid.muted = true;
      vid.playsInline = true;
      vid.crossOrigin = "anonymous";

      await new Promise<void>((resolve, reject) => {
        vid.onloadeddata = () => resolve();
        vid.onerror = () => reject(new Error("تعذر تحميل الفيديو للتصدير"));
        vid.load();
      });

      const totalDur = Math.max(
        videoDuration || vid.duration || 10,
        ...segments.map((s) => s.startSec + (s.audioDurSec || 0))
      );

      const dest = actx.createMediaStreamDestination();
      const analyser = actx.createAnalyser();
      analyser.fftSize = 64;
      analyser.connect(dest);
      const freqBuf = new Uint8Array(analyser.frequencyBinCount);

      const canvasStream = canvas.captureStream(30);
      const mixedStream = new MediaStream([
        ...canvasStream.getVideoTracks(),
        ...dest.stream.getAudioTracks(),
      ]);

      const mimeCandidates = [
        "video/mp4;codecs=avc1.42E01E,mp4a.40.2",
        "video/mp4;codecs=avc1.42001E,mp4a.40.2",
        "video/mp4",
        "video/webm;codecs=vp8,opus",
        "video/webm",
      ];
      const chosenMime =
        mimeCandidates.find(
          (m) => typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported(m)
        ) || "";

      const recorder = new MediaRecorder(
        mixedStream,
        chosenMime ? { mimeType: chosenMime, videoBitsPerSecond: 3_500_000 } : undefined
      );
      const chunks: Blob[] = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) chunks.push(ev.data);
      };

      const stoppedPromise = new Promise<Blob>((resolve) => {
        recorder.onstop = () => {
          resolve(new Blob(chunks, { type: chosenMime || "video/mp4" }));
        };
      });

      if (actx.state === "suspended") await actx.resume();
      vid.currentTime = 0;
      recorder.start(250);
      await vid.play();

      const startAudioAt = actx.currentTime + 0.05;
      for (const seg of segments) {
        if (!seg.audioBuffer) continue;
        const src = actx.createBufferSource();
        src.buffer = seg.audioBuffer;
        src.connect(analyser);
        src.start(startAudioAt + Math.max(0, seg.startSec));
      }

      const startWall = performance.now();
      await new Promise<void>((resolve) => {
        const loop = () => {
          const elapsed = (performance.now() - startWall) / 1000;
          const vTime = Math.min(vid.currentTime, totalDur);
          analyser.getByteFrequencyData(freqBuf);
          renderCompositeFrame(
            ctx,
            vid,
            outW,
            outH,
            Math.max(vTime, elapsed),
            totalDur,
            segments,
            freqBuf
          );
          setProgressPct(Math.min(92, Math.round((elapsed / totalDur) * 90)));

          if (elapsed >= totalDur + 0.25 || (vid.ended && elapsed >= totalDur - 0.1)) {
            resolve();
            return;
          }
          requestAnimationFrame(loop);
        };
        requestAnimationFrame(loop);
      });

      vid.pause();
      if (recorder.state !== "inactive") recorder.stop();
      let finalBlob = await stoppedPromise;

      const isMp4 = (finalBlob.type || "").toLowerCase().includes("mp4");
      if (isMp4) {
        setStatusMsg(
          isEn ? "Finalizing Android-safe MP4..." : "جاري تثبيت ملف MP4 لتيك توك والأندرويد..."
        );
        setProgressPct(96);
        const remuxed = await remuxFragmentedMp4ToStandard(finalBlob, totalDur);
        if (remuxed && remuxed.size > 1000) finalBlob = remuxed;
        finalBlob = await fixMp4DurationForReels(finalBlob, totalDur);
      }

      const ext = isMp4 ? "mp4" : "webm";
      const dlUrl = URL.createObjectURL(finalBlob);
      setExportedUrl(dlUrl);
      setExportedExt(ext);
      setProgressPct(100);
      setStatusMsg(
        isEn
          ? `Cinematic MP4 ready! (.${ext})`
          : `الريل السينمائي جاهز للتحميل والنشر فوراً (.${ext})!`
      );

      const a = document.createElement("a");
      a.href = dlUrl;
      a.download = `wamda-cinema-screen-demo-${Date.now()}.${ext}`;
      a.click();
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "حدث خطأ أثناء تصدير الفيديو");
    } finally {
      await actx.close().catch(() => {});
      setExporting(false);
    }
  };

  const handleShareScreenPackV119 = async () => {
    const pack = buildImperialPublishPackV119({
      studio: "screennarrator",
      topic: appName || hookTitle || "شرح تطبيق وميزة احترافية",
      brand: "@WamdaWai",
      isEn,
    });
    const res = await shareMediaNativeV119({
      title: pack.titles[0],
      text: pack.fullCopyText,
    });
    setImperialStatusV119(
      res === "shared"
        ? isEn
          ? "📤 Shared Tutorial Publish Pack!"
          : "📤 تم فتح المشاركة الفورية لحزمة نشر الشرح!"
        : isEn
        ? "📋 Copied Tutorial Publish Pack!"
        : "📋 تم نسخ حزمة النشر التقنية (العناوين + الوصف + 12 هاشتاج)!"
    );
  };

  const hasAnyAudio = segments.some((s) => Boolean(s.audioBuffer));

  return (
    <div className="space-y-4 text-right" dir={isEn ? "ltr" : "rtl"}>
      {/* Header Card */}
      <div className="rounded-3xl bg-gradient-to-br from-amber-500/20 via-slate-900/95 to-slate-950 border border-amber-400/35 p-4 sm:p-5 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <div className="inline-flex items-center gap-2">
            <span className="text-2xl">🎬🎙️</span>
            <h2 className="text-lg sm:text-xl font-black text-amber-300">
              {isEn ? "AI Cinema Screen Narrator" : "المخرج السينمائي لشرح تسجيل الشاشة"}
            </h2>
          </div>
          <span className="text-[11px] font-black px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300">
            {isEn ? "Auto-Zoom • Karaoke • Pure Voice" : "زوم تلقائي • كاريوكي • صوت بشري صافي"}
          </span>
        </div>
        <p className="text-xs sm:text-sm text-white/75 leading-relaxed">
          {isEn
            ? "Upload any screen recording — AI reads every UI screen, pans & zooms onto each feature with a golden spotlight, writes synced narration, generates pure human voiceover, and exports a CapCut-grade MP4 Reel + 9:16 Cover."
            : "ارفع أي تسجيل شاشة لتطبيقك — الذكاء البصري بيعمل زوم سينمائي تلقائي وهالة ذهبية على كل زرار وميزة، يكتب الشرح المتزامن، يولّد صوت بشري صافي مع موجات صوتية وترجمة كاريوكي، ويصدّرلك MP4 + غلاف 9:16."}
        </p>
      </div>

      {/* WAMDA V119 IMPERIAL: Live Broadcast HUD Toggles + 6 Pro Tutorial Blueprints + Share Pack */}
      <div className="rounded-2xl bg-gradient-to-r from-amber-500/10 via-slate-900/90 to-emerald-500/10 border border-amber-400/30 p-3 space-y-2.5">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <span className="text-[11px] font-black text-amber-200">
            👑 {isEn ? "Imperial Broadcast HUD & Pro Tutorial Blueprints" : "إضافات البث الإمبراطوري وقوالب الشرح الجاهزة"}
          </span>
          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              type="button"
              onClick={() => setShowRecHudV119((v) => !v)}
              className={`px-2.5 py-1 rounded-lg text-[10.5px] font-black border transition ${
                showRecHudV119
                  ? "bg-rose-500/20 border-rose-400/50 text-rose-100"
                  : "bg-white/5 border-white/15 text-white/60"
              }`}
            >
              🔴 {isEn ? "4K PRO HUD" : "شارة 4K PRO"} {showRecHudV119 ? "✓" : ""}
            </button>
            <button
              type="button"
              onClick={() => setShowLaserSpotlightV119((v) => !v)}
              className={`px-2.5 py-1 rounded-lg text-[10.5px] font-black border transition ${
                showLaserSpotlightV119
                  ? "bg-amber-400/20 border-amber-300/60 text-amber-100"
                  : "bg-white/5 border-white/15 text-white/60"
              }`}
            >
              🎯 {isEn ? "Gold Spotlight" : "ليزر ذهبي"} {showLaserSpotlightV119 ? "✓" : ""}
            </button>
            <button
              type="button"
              onClick={handleShareScreenPackV119}
              className="px-2.5 py-1 rounded-lg text-[10.5px] font-black bg-emerald-500/20 border border-emerald-400/45 text-emerald-200 hover:bg-emerald-500/30 transition"
            >
              📤 {isEn ? "Publish Pack" : "حزمة النشر"}
            </button>
          </div>
        </div>
        {imperialStatusV119 && (
          <div className="text-[11px] font-bold text-emerald-300 bg-emerald-500/10 border border-emerald-400/30 rounded-xl px-2.5 py-1.5">
            {imperialStatusV119}
          </div>
        )}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
          {SCREEN_NARRATOR_BLUEPRINTS_V119.map((bp) => (
            <button
              key={bp.id}
              type="button"
              onClick={() => {
                setAppName(isEn ? bp.labelEn : bp.labelAr);
                setHookTitle(isEn ? bp.labelEn : bp.labelAr);
                setImperialStatusV119(`👑 تم ضبط عنوان وأسلوب القالب: ${bp.labelAr}`);
              }}
              className="text-right rounded-xl px-2.5 py-2 bg-black/45 hover:bg-amber-400/15 border border-white/10 hover:border-amber-300/50 transition active:scale-95"
            >
              <div className="flex items-center justify-between gap-1">
                <span className="text-xs">{bp.icon}</span>
                <span className="text-[9px] font-black px-1.5 py-0.5 rounded bg-white/10 text-amber-200">{bp.tag}</span>
              </div>
              <div className="text-[11px] font-black text-white truncate mt-1">
                {isEn ? bp.labelEn : bp.labelAr}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Step 1: Upload + Options */}
      <div className="rounded-3xl bg-white/[0.03] border border-white/10 p-4 space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-sm font-black text-white">
            {isEn ? "1. Upload Screen Recording" : "1. ارفع تسجيل الشاشة"}
          </span>
          {videoDuration > 0 && (
            <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-amber-400/15 text-amber-300">
              {fmtTime(videoDuration)} • {videoDims.w}×{videoDims.h}
            </span>
          )}
        </div>

        <label className="block cursor-pointer rounded-2xl border-2 border-dashed border-amber-400/40 hover:border-amber-400/80 bg-amber-400/[0.05] p-5 text-center transition">
          <input
            type="file"
            accept="video/mp4,video/webm,video/quicktime,video/*"
            onChange={handleVideoPick}
            className="hidden"
          />
          <div className="text-2xl mb-1">{videoUrl ? "✅" : "📤"}</div>
          <div className="text-sm font-black text-amber-200">
            {videoName
              ? videoName
              : isEn
                ? "Tap to choose Screen Recording (MP4 / WebM / MOV)"
                : "اضغط لاختيار فيديو تسجيل الشاشة (MP4 / WebM / MOV)"}
          </div>
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            type="text"
            value={appName}
            onChange={(e) => setAppName(e.target.value)}
            placeholder={isEn ? "App / Product Name (optional)" : "اسم التطبيق أو المنتج (اختياري)"}
            className="w-full rounded-xl bg-slate-950/70 border border-white/10 px-3 py-2.5 text-sm text-white placeholder:text-white/35 focus:outline-none focus:border-amber-400"
          />
          <input
            type="text"
            value={offer}
            onChange={(e) => setOffer(e.target.value)}
            placeholder={isEn ? "Ending Offer / CTA (optional)" : "العرض أو الدعوة في النهاية (مثال: الرابط في البايو)"}
            className="w-full rounded-xl bg-slate-950/70 border border-white/10 px-3 py-2.5 text-sm text-white placeholder:text-white/35 focus:outline-none focus:border-amber-400"
          />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          <select
            value={dialect}
            onChange={(e) => setDialect(e.target.value as Dialect)}
            className="rounded-xl bg-slate-950 border border-white/10 px-2.5 py-2 text-xs font-bold text-white"
          >
            <option value="egyptian">مصري 🇪🇬</option>
            <option value="gulf">خليجي 🇸🇦</option>
            <option value="msa">فصحى 🎙️</option>
            <option value="english">English 🇺🇸</option>
          </select>
          <select
            value={tone}
            onChange={(e) => setTone(e.target.value as Tone)}
            className="rounded-xl bg-slate-950 border border-white/10 px-2.5 py-2 text-xs font-bold text-white"
          >
            <option value="sales">{isEn ? "Sales" : "بيعي مقنع 🔥"}</option>
            <option value="tutorial">{isEn ? "Tutorial" : "شرح عملي 🎯"}</option>
            <option value="viral_hook">{isEn ? "Viral Hook" : "خطاف فيرال ⚡"}</option>
          </select>
          <select
            value={voice}
            onChange={(e) => setVoice(e.target.value)}
            className="rounded-xl bg-slate-950 border border-white/10 px-2.5 py-2 text-xs font-bold text-white"
          >
            {VOICE_OPTIONS.map((v) => (
              <option key={v.id} value={v.id}>
                {isEn ? v.en : v.ar}
              </option>
            ))}
          </select>
          <select
            value={skin}
            onChange={(e) => setSkin(e.target.value as StudioSkin)}
            className="rounded-xl bg-slate-950 border border-white/10 px-2.5 py-2 text-xs font-bold text-white"
          >
            <option value="obsidian">🖤 أسود ذهبي</option>
            <option value="apple">🤍 أبيض Apple</option>
            <option value="cyber">💜 نيون فيرال</option>
          </select>
          <select
            value={layoutMode}
            onChange={(e) => setLayoutMode(e.target.value as LayoutMode)}
            className="rounded-xl bg-slate-950 border border-white/10 px-2.5 py-2 text-xs font-bold text-white"
          >
            <option value="reels916">9:16 ريلز</option>
            <option value="original">نفس المقاس</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-3.5 pt-1 text-xs font-bold text-white/80">
          <label className="inline-flex items-center gap-1.5 cursor-pointer">
            <input type="checkbox" checked={autoZoom} onChange={(e) => setAutoZoom(e.target.checked)} className="accent-amber-400" />
            {isEn ? "AI Auto-Zoom" : "🔍 زوم تلقائي وهالة ذهبية"}
          </label>
          <label className="inline-flex items-center gap-1.5 cursor-pointer">
            <input type="checkbox" checked={showHookCard} onChange={(e) => setShowHookCard(e.target.checked)} className="accent-amber-400" />
            {isEn ? "Hook Intro Card" : "🔥 بطاقة خطاف افتتاحية"}
          </label>
          <label className="inline-flex items-center gap-1.5 cursor-pointer">
            <input type="checkbox" checked={showCaptions} onChange={(e) => setShowCaptions(e.target.checked)} className="accent-amber-400" />
            {isEn ? "Karaoke Captions" : "✨ ترجمة كاريوكي"}
          </label>
          <label className="inline-flex items-center gap-1.5 cursor-pointer">
            <input type="checkbox" checked={showWaveform} onChange={(e) => setShowWaveform(e.target.checked)} className="accent-amber-400" />
            {isEn ? "Voice Waveform" : "🌊 موجات الصوت"}
          </label>
          <label className="inline-flex items-center gap-1.5 cursor-pointer">
            <input type="checkbox" checked={showBadge} onChange={(e) => setShowBadge(e.target.checked)} className="accent-amber-400" />
            {isEn ? "Feature Badge" : "🏷️ شارة الميزة"}
          </label>
        </div>

        {/* 1-Click Auto-Pilot vs Script Only */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => runAnalysis(true)}
            disabled={!videoUrl || analyzing || generatingAllAudio}
            className="py-3.5 rounded-2xl bg-gradient-to-r from-amber-300 via-amber-400 to-amber-500 text-slate-950 font-black text-sm shadow-lg disabled:opacity-40 active:scale-[0.99] transition"
          >
            {analyzing || generatingAllAudio
              ? `${progressPct}% ...`
              : isEn
                ? "⚡ 1-Click Auto-Pilot (Analyze + Voice)"
                : "⚡ سحر كامل بضغطة واحدة (تحليل + صوت فوراً)"}
          </button>
          <button
            type="button"
            onClick={() => runAnalysis(false)}
            disabled={!videoUrl || analyzing || generatingAllAudio}
            className="py-3.5 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-black text-xs sm:text-sm disabled:opacity-40 transition"
          >
            {isEn ? "✍️ Write Script First (Edit Before Voice)" : "✍️ اكتب السكريبت الأول (عشان أعدله قبل الصوت)"}
          </button>
        </div>
      </div>

      {/* Status / Error */}
      {(statusMsg || errorMsg) && (
        <div
          className={`rounded-2xl p-3.5 text-xs sm:text-sm font-bold border ${
            errorMsg
              ? "bg-rose-500/10 border-rose-400/35 text-rose-200"
              : "bg-emerald-500/10 border-emerald-400/35 text-emerald-200"
          }`}
        >
          {errorMsg || statusMsg}
          {(analyzing || generatingAllAudio || exporting) && (
            <div className="mt-2 h-1.5 rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full bg-amber-400 transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          )}
        </div>
      )}

      {/* Extracted Frames Strip */}
      {frames.length > 0 && (
        <div className="rounded-3xl bg-white/[0.025] border border-white/10 p-3.5">
          <div className="text-xs font-black text-white/75 mb-2">
            {isEn
              ? `Extracted Keyframes (${frames.length})`
              : `اللقطات اللي المخرج البصري شافها (${frames.length})`}
          </div>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {frames.map((f, i) => (
              <div key={i} className="shrink-0 w-18 text-center">
                <img
                  src={f.previewUrl}
                  alt={`Frame ${i + 1}`}
                  className="w-16 h-24 object-cover rounded-xl border border-white/15"
                />
                <div className="text-[10px] font-bold text-amber-300 mt-1">
                  {fmtTime(f.timestampSec)}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Step 2: Hook Title + Timeline Editor */}
      {segments.length > 0 && (
        <div className="rounded-3xl bg-white/[0.03] border border-white/10 p-4 space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm font-black text-white">
              {isEn ? "2. Cinema Script, Zoom & Voiceover" : "2. سكريبت الشرح والزوم والتعليق الصوتي"}
            </span>
            <button
              type="button"
              onClick={handleGenerateAllAudio}
              disabled={generatingAllAudio}
              className="px-4 py-2 rounded-xl bg-emerald-400 text-slate-950 font-black text-xs shadow disabled:opacity-50"
            >
              {generatingAllAudio
                ? `${progressPct}%`
                : isEn
                  ? "🎙️ Generate / Refresh All Voices"
                  : "🎙️ توليد / تحديث كل الأصوات"}
            </button>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-amber-300 mb-1">
              {isEn ? "Opening Viral Hook Title (First 2s + Cover)" : "🔥 عنوان الخطاف الافتتاحي (أول ثانيتين + الغلاف)"}
            </label>
            <input
              type="text"
              value={hookTitle}
              onChange={(e) => setHookTitle(e.target.value)}
              className="w-full rounded-xl bg-slate-950/80 border border-amber-400/30 px-3 py-2 text-sm font-black text-amber-200"
            />
          </div>

          <div className="space-y-3">
            {segments.map((seg, idx) => (
              <div
                key={seg.id}
                className="rounded-2xl bg-slate-950/75 border border-white/10 p-3 space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] font-black px-2.5 py-0.5 rounded-full bg-amber-400/15 text-amber-300">
                    #{idx + 1} • {fmtTime(seg.startSec)} ← {fmtTime(seg.endSec)} • 🔍 {seg.zoom.toFixed(2)}x
                  </span>
                  <div className="flex items-center gap-2">
                    {seg.audioUrl && (
                      <audio controls src={seg.audioUrl} className="h-7 w-40 sm:w-48" />
                    )}
                    <button
                      type="button"
                      disabled={seg.generatingAudio}
                      onClick={() => handleGenerateSingleAudio(seg.id)}
                      className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/15 text-[11px] font-bold text-white disabled:opacity-40"
                    >
                      {seg.generatingAudio ? "..." : seg.audioUrl ? "🔄 إعادة" : "🔊 صوت"}
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={seg.featureBadge}
                    onChange={(e) =>
                      setSegments((prev) =>
                        prev.map((s) =>
                          s.id === seg.id ? { ...s, featureBadge: e.target.value } : s
                        )
                      )
                    }
                    className="rounded-xl bg-white/[0.04] border border-white/10 px-2.5 py-1.5 text-xs font-bold text-amber-200"
                  />
                  <input
                    type="text"
                    value={seg.caption}
                    onChange={(e) =>
                      setSegments((prev) =>
                        prev.map((s) =>
                          s.id === seg.id ? { ...s, caption: e.target.value } : s
                        )
                      )
                    }
                    className="rounded-xl bg-white/[0.04] border border-white/10 px-2.5 py-1.5 text-xs text-white/85"
                  />
                </div>

                <textarea
                  rows={2}
                  value={seg.narration}
                  onChange={(e) =>
                    setSegments((prev) =>
                      prev.map((s) =>
                        s.id === seg.id ? { ...s, narration: e.target.value } : s
                      )
                    )
                  }
                  className="w-full rounded-xl bg-white/[0.05] border border-white/10 px-3 py-2 text-xs sm:text-sm text-white leading-relaxed"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Step 3: Live Preview + Export MP4 + 9:16 Cover PNG */}
      {segments.length > 0 && (
        <div className="rounded-3xl bg-white/[0.03] border border-white/10 p-4 space-y-4">
          <div className="text-sm font-black text-white">
            {isEn ? "3. Cinema Preview, MP4 Export & Cover" : "3. المعاينة السينمائية والتصدير"}
          </div>

          <div className="flex justify-center">
            <canvas
              ref={previewCanvasRef}
              width={layoutMode === "reels916" ? 360 : Math.min(480, videoDims.w || 360)}
              height={layoutMode === "reels916" ? 640 : Math.min(640, videoDims.h || 640)}
              className="rounded-2xl border border-amber-400/30 bg-slate-950 max-h-[430px] w-auto shadow-2xl"
            />
            <video ref={previewVideoRef} src={videoUrl} muted playsInline className="hidden" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <button
              type="button"
              onClick={handleTogglePreview}
              className="py-3 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-black text-sm"
            >
              {previewPlaying ? "⏹ إيقاف المعاينة" : "▶ معاينة سينمائية"}
            </button>

            <button
              type="button"
              onClick={handleExportMp4}
              disabled={exporting || !hasAnyAudio}
              className="py-3 rounded-2xl bg-gradient-to-r from-amber-300 via-amber-400 to-amber-500 text-slate-950 font-black text-sm shadow-lg disabled:opacity-40"
            >
              {exporting ? `جاري التصدير ${progressPct}%` : "📥 تصدير ريل MP4"}
            </button>

            <button
              type="button"
              onClick={handleDownloadCoverPng}
              disabled={!frames.length}
              className="py-3 rounded-2xl bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/40 text-sky-200 font-black text-sm disabled:opacity-40"
            >
              📸 غلاف الريل 9:16
            </button>
          </div>

          {exportedUrl && (
            <div className="rounded-2xl bg-emerald-500/10 border border-emerald-400/35 p-3 text-center">
              <a
                href={exportedUrl}
                download={`wamda-cinema-demo.${exportedExt}`}
                className="inline-block px-5 py-2.5 rounded-xl bg-emerald-400 text-slate-950 font-black text-xs"
              >
                ⬇️ تحميل الفيديو مرة تانية (.{exportedExt})
              </a>
            </div>
          )}

          {socialCaption && (
            <div className="rounded-2xl bg-slate-950/75 border border-white/10 p-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black text-amber-300">
                  كابشن وهاشتاجات جاهزة للنشر
                </span>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(socialCaption);
                    setCopiedCaption(true);
                    setTimeout(() => setCopiedCaption(false), 2000);
                  }}
                  className="px-3 py-1 rounded-lg bg-amber-400/15 text-amber-300 text-[11px] font-black"
                >
                  {copiedCaption ? "✅ تم النسخ" : "📋 نسخ الكابشن"}
                </button>
              </div>
              <p className="text-xs text-white/80 whitespace-pre-wrap leading-relaxed">
                {socialCaption}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
