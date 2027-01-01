"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { remuxFragmentedMp4ToStandard } from "@/lib/fmp4ToStandardMp4";
import { fixMp4DurationForReels } from "@/lib/mp4Fix";

type Dialect = "egyptian" | "gulf" | "msa" | "english";
type Tone = "sales" | "tutorial" | "viral_hook";
type LayoutMode = "reels916" | "original";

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

function fmtTime(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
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

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines = 2
): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const lines: string[] = [];
  let line = words[0];
  for (let i = 1; i < words.length; i++) {
    const test = `${line} ${words[i]}`;
    if (ctx.measureText(test).width <= maxWidth) {
      line = test;
    } else {
      lines.push(line);
      line = words[i];
      if (lines.length >= maxLines - 1) {
        const rest = words.slice(i + 1).join(" ");
        line = rest ? `${line} ${rest}` : line;
        break;
      }
    }
  }
  lines.push(line);
  return lines.slice(0, maxLines);
}

export default function ScreenNarratorStudio({ isEn = false }: { isEn?: boolean }) {
  const [videoUrl, setVideoUrl] = useState<string>("");
  const [videoName, setVideoName] = useState<string>("");
  const [videoDuration, setVideoDuration] = useState<number>(0);
  const [videoDims, setVideoDims] = useState<{ w: number; h: number }>({ w: 720, h: 1280 });

  const [appName, setAppName] = useState<string>("");
  const [offer, setOffer] = useState<string>("");
  const [dialect, setDialect] = useState<Dialect>("egyptian");
  const [tone, setTone] = useState<Tone>("sales");
  const [voice, setVoice] = useState<string>("Charon");
  const [layoutMode, setLayoutMode] = useState<LayoutMode>("reels916");
  const [showCaptions, setShowCaptions] = useState<boolean>(true);
  const [showBadge, setShowBadge] = useState<boolean>(true);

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
  const previewSourcesRef = useRef<AudioBufferSourceNode[]>([]);
  const segmentsRef = useRef<NarratorSegment[]>([]);

  useEffect(() => {
    segmentsRef.current = segments;
  }, [segments]);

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
    if (vid) {
      vid.pause();
    }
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
      setProgressPct(Math.round(((i + 1) / count) * 45));
    }

    return extracted;
  };

  const handleAnalyzeScreen = async () => {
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

      setProgressPct(55);
      setStatusMsg(
        isEn
          ? "AI Vision is reading every screen and writing synced narration..."
          : "الذكاء البصري بيقرأ الشاشة وبيكتب شرح الميزات المتزامن..."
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
      if (!res.ok) {
        throw new Error(data.error || "فشل تحليل الشاشة");
      }

      const nextSegments: NarratorSegment[] = (data.segments || []).map(
        (s: Omit<NarratorSegment, "id">, idx: number) => ({
          id: `seg-${Date.now()}-${idx}`,
          startSec: Number(s.startSec || 0),
          endSec: Number(s.endSec || 4),
          featureBadge: String(s.featureBadge || ""),
          caption: String(s.caption || ""),
          narration: String(s.narration || ""),
        })
      );

      setSegments(nextSegments);
      if (data.detectedAppTitle && !appName.trim()) {
        setAppName(String(data.detectedAppTitle));
      }
      setSocialCaption(String(data.socialCaption || ""));
      setProgressPct(100);
      setStatusMsg(
        isEn
          ? `Ready! ${nextSegments.length} synced feature segments written. Now generate voiceover.`
          : `تم بنجاح! اتكتب ${nextSegments.length} مقاطع شرح متزامنة مع الشاشة. اضغط توليد الصوت دلوقتي.`
      );
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "حدث خطأ أثناء تحليل الشاشة");
      setStatusMsg("");
    } finally {
      setAnalyzing(false);
    }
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

  const handleGenerateSingleAudio = async (id: string) => {
    const target = segments.find((s) => s.id === id);
    if (!target || !target.narration.trim()) return;
    setErrorMsg("");
    setSegments((prev) =>
      prev.map((s) => (s.id === id ? { ...s, generatingAudio: true } : s))
    );

    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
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

    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AudioCtx();

    try {
      const updated = [...segments];
      for (let i = 0; i < updated.length; i++) {
        setStatusMsg(
          isEn
            ? `Generating human voiceover (${i + 1}/${updated.length})...`
            : `جاري توليد الصوت البشري للمشهد ${i + 1} من ${updated.length}...`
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
        setProgressPct(Math.round(((i + 1) / updated.length) * 100));
      }

      setStatusMsg(
        isEn
          ? "All voiceovers are ready! Preview or export your MP4 Reel now."
          : "كل الأصوات البشرية جاهزة! شغّل المعاينة أو صدّر الفيديو MP4 دلوقتي."
      );
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "فشل توليد الصوت البشري");
    } finally {
      await ctx.close().catch(() => {});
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
      segs: NarratorSegment[]
    ) => {
      // Luxury dark studio backdrop
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, "#050814");
      bg.addColorStop(0.5, "#0b1224");
      bg.addColorStop(1, "#050814");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Fit screen recording cleanly with rounded luxury phone frame
      const vw = vid.videoWidth || 720;
      const vh = vid.videoHeight || 1280;
      const padX = layoutMode === "reels916" ? Math.round(w * 0.045) : 0;
      const padTop = layoutMode === "reels916" ? Math.round(h * 0.095) : 0;
      const padBot = layoutMode === "reels916" ? Math.round(h * 0.145) : 0;
      const boxW = w - padX * 2;
      const boxH = h - padTop - padBot;

      const scale = Math.min(boxW / vw, boxH / vh);
      const drawW = Math.round(vw * scale);
      const drawH = Math.round(vh * scale);
      const drawX = Math.round((w - drawW) / 2);
      const drawY = Math.round(padTop + (boxH - drawH) / 2);

      ctx.save();
      drawRoundedRect(ctx, drawX, drawY, drawW, drawH, layoutMode === "reels916" ? 26 : 0);
      ctx.clip();
      ctx.drawImage(vid, drawX, drawY, drawW, drawH);
      ctx.restore();

      if (layoutMode === "reels916") {
        ctx.save();
        drawRoundedRect(ctx, drawX, drawY, drawW, drawH, 26);
        ctx.strokeStyle = "rgba(245, 197, 66, 0.42)";
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.restore();
      }

      // Top thin gold progress bar
      const pct = totalDur > 0 ? Math.min(1, Math.max(0, curTime / totalDur)) : 0;
      ctx.fillStyle = "rgba(255,255,255,0.14)";
      ctx.fillRect(0, 0, w, 6);
      ctx.fillStyle = "#f5c542";
      ctx.fillRect(0, 0, Math.round(w * pct), 6);

      // Active segment lookup
      const activeSeg =
        segs.find((s) => curTime >= s.startSec && curTime <= s.endSec) ||
        segs[segs.length - 1];

      if (activeSeg && showBadge && activeSeg.featureBadge) {
        ctx.save();
        const fontSize = Math.round(w * 0.036);
        ctx.font = `800 ${fontSize}px Cairo, sans-serif`;
        const badgeTxt = `✨ ${activeSeg.featureBadge}`;
        const tw = Math.min(w - 60, ctx.measureText(badgeTxt).width + 44);
        const bh = Math.round(fontSize * 2.05);
        const bx = Math.round((w - tw) / 2);
        const by = Math.round(h * 0.028);

        drawRoundedRect(ctx, bx, by, tw, bh, bh / 2);
        ctx.fillStyle = "rgba(15, 23, 42, 0.88)";
        ctx.fill();
        ctx.strokeStyle = "#f5c542";
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.fillStyle = "#fde68a";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(badgeTxt, w / 2, by + bh / 2 + 1);
        ctx.restore();
      }

      if (activeSeg && showCaptions && (activeSeg.caption || activeSeg.narration)) {
        ctx.save();
        const capSize = Math.round(w * 0.042);
        ctx.font = `900 ${capSize}px Cairo, sans-serif`;
        const lines = wrapCanvasText(
          ctx,
          activeSeg.caption || activeSeg.narration,
          w - 76,
          2
        );
        const lineH = Math.round(capSize * 1.42);
        const pillH = lines.length * lineH + 28;
        const pillW = w - 44;
        const px = 22;
        const py = h - pillH - Math.round(h * 0.035);

        drawRoundedRect(ctx, px, py, pillW, pillH, 20);
        ctx.fillStyle = "rgba(7, 11, 20, 0.88)";
        ctx.fill();
        ctx.strokeStyle = "rgba(245, 197, 66, 0.55)";
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.fillStyle = "#ffffff";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        lines.forEach((ln, idx) => {
          ctx.fillText(ln, w / 2, py + 14 + lineH * idx + lineH / 2);
        });
        ctx.restore();
      }
    },
    [layoutMode, showBadge, showCaptions]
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

    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!previewAudioCtxRef.current || previewAudioCtxRef.current.state === "closed") {
      previewAudioCtxRef.current = new AudioCtx();
    }
    const actx = previewAudioCtxRef.current;
    if (actx.state === "suspended") await actx.resume();

    vid.muted = true;
    vid.currentTime = 0;
    await vid.play().catch(() => {});

    const now = actx.currentTime + 0.05;
    const srcs: AudioBufferSourceNode[] = [];
    for (const seg of segmentsRef.current) {
      if (!seg.audioBuffer) continue;
      const src = actx.createBufferSource();
      src.buffer = seg.audioBuffer;
      src.connect(actx.destination);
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
      renderCompositeFrame(
        ctx,
        vid,
        canvas.width,
        canvas.height,
        vid.currentTime,
        videoDuration || vid.duration || 15,
        segmentsRef.current
      );
      previewRafRef.current = requestAnimationFrame(tick);
    };
    previewRafRef.current = requestAnimationFrame(tick);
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
        ? "Rendering your narrated screen demo video..."
        : "جاري تسجيل ودمج تسجيل الشاشة مع التعليق الصوتي البشري..."
    );

    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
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
        mimeCandidates.find((m) => typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported(m)) ||
        "";

      const recorder = new MediaRecorder(
        mixedStream,
        chosenMime ? { mimeType: chosenMime, videoBitsPerSecond: 3_200_000 } : undefined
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
        src.connect(dest);
        src.start(startAudioAt + Math.max(0, seg.startSec));
      }

      const startWall = performance.now();
      await new Promise<void>((resolve) => {
        const loop = () => {
          const elapsed = (performance.now() - startWall) / 1000;
          const vTime = Math.min(vid.currentTime, totalDur);
          renderCompositeFrame(ctx, vid, outW, outH, Math.max(vTime, elapsed), totalDur, segments);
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
        setStatusMsg(isEn ? "Finalizing Android-safe MP4..." : "جاري تثبيت ملف MP4 لتيك توك والأندرويد...");
        setProgressPct(96);
        const remuxed = await remuxFragmentedMp4ToStandard(finalBlob, totalDur);
        if (remuxed && remuxed.size > 1000) {
          finalBlob = remuxed;
        }
        finalBlob = await fixMp4DurationForReels(finalBlob, totalDur);
      }

      const ext = isMp4 ? "mp4" : "webm";
      const dlUrl = URL.createObjectURL(finalBlob);
      setExportedUrl(dlUrl);
      setExportedExt(ext);
      setProgressPct(100);
      setStatusMsg(
        isEn
          ? `Export complete! Ready to download (.${ext}).`
          : `الفيديو جاهز للتحميل والنشر فوراً (.${ext})!`
      );

      const a = document.createElement("a");
      a.href = dlUrl;
      a.download = `wamda-screen-demo-${Date.now()}.${ext}`;
      a.click();
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "حدث خطأ أثناء تصدير الفيديو");
    } finally {
      await actx.close().catch(() => {});
      setExporting(false);
    }
  };

  const hasAnyAudio = segments.some((s) => Boolean(s.audioBuffer));

  return (
    <div className="space-y-4 text-right" dir={isEn ? "ltr" : "rtl"}>
      {/* Header Card */}
      <div className="rounded-3xl bg-gradient-to-br from-amber-500/15 via-slate-900/90 to-slate-950 border border-amber-400/30 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <div className="inline-flex items-center gap-2">
            <span className="text-2xl">📱🎙️</span>
            <h2 className="text-lg sm:text-xl font-black text-amber-300">
              {isEn ? "AI Screen Recording Narrator" : "شرح تسجيل الشاشة بالذكاء البصري"}
            </h2>
          </div>
          <span className="text-[11px] font-black px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300">
            {isEn ? "Pure Human Voice • Zero Music" : "صوت بشري صافي • بدون موسيقى"}
          </span>
        </div>
        <p className="text-xs sm:text-sm text-white/75 leading-relaxed">
          {isEn
            ? "Upload any app or website screen recording — AI reads every screen by timestamp, writes a synced feature walkthrough, generates natural human voiceover, and exports a ready-to-post MP4 Reel."
            : "ارفع أي تسجيل شاشة لتطبيقك أو موقعك — الذكاء البصري بيشوف اللي قدامه ثانية بثانية، يكتب شرح الميزات المتزامن، يولّد تعليق صوتي بشري طبيعي، ويدمجلك فيديو MP4 جاهز للريلز."}
        </p>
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

        <label className="block cursor-pointer rounded-2xl border-2 border-dashed border-amber-400/35 hover:border-amber-400/70 bg-amber-400/[0.04] p-5 text-center transition">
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
          <div className="text-[11px] text-white/55 mt-1">
            {isEn
              ? "Processed locally in your browser — works smoothly even on large mobile recordings."
              : "بيتحلل محلياً من المتصفح بدون ما يرفع الملف الكبير — سريع وخفيف على الموبايل."}
          </div>
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] font-bold text-white/70 mb-1">
              {isEn ? "App / Product Name (optional)" : "اسم التطبيق أو المنتج (اختياري)"}
            </label>
            <input
              type="text"
              value={appName}
              onChange={(e) => setAppName(e.target.value)}
              placeholder={isEn ? "e.g. American Listening Pro" : "مثال: أكاديمية الاستماع الأمريكي"}
              className="w-full rounded-xl bg-slate-950/70 border border-white/10 px-3 py-2.5 text-sm text-white placeholder:text-white/35 focus:outline-none focus:border-amber-400"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-white/70 mb-1">
              {isEn ? "Ending Offer / CTA (optional)" : "العرض أو الدعوة في النهاية (اختياري)"}
            </label>
            <input
              type="text"
              value={offer}
              onChange={(e) => setOffer(e.target.value)}
              placeholder={isEn ? "e.g. Try free link in bio" : "مثال: جرّبه مجاناً من الرابط في البايو"}
              className="w-full rounded-xl bg-slate-950/70 border border-white/10 px-3 py-2.5 text-sm text-white placeholder:text-white/35 focus:outline-none focus:border-amber-400"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <div>
            <label className="block text-[11px] font-bold text-white/70 mb-1">
              {isEn ? "Dialect" : "اللهجة"}
            </label>
            <select
              value={dialect}
              onChange={(e) => setDialect(e.target.value as Dialect)}
              className="w-full rounded-xl bg-slate-950 border border-white/10 px-2.5 py-2 text-xs font-bold text-white"
            >
              <option value="egyptian">مصري 🇪🇬</option>
              <option value="gulf">خليجي 🇸🇦</option>
              <option value="msa">عربي فصيح 🎙️</option>
              <option value="english">English 🇺🇸</option>
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-bold text-white/70 mb-1">
              {isEn ? "Style" : "أسلوب الشرح"}
            </label>
            <select
              value={tone}
              onChange={(e) => setTone(e.target.value as Tone)}
              className="w-full rounded-xl bg-slate-950 border border-white/10 px-2.5 py-2 text-xs font-bold text-white"
            >
              <option value="sales">{isEn ? "Sales & Persuasive" : "بيعي مقنع 🔥"}</option>
              <option value="tutorial">{isEn ? "Step-by-Step Guide" : "شرح خطوة بخطوة 🎯"}</option>
              <option value="viral_hook">{isEn ? "Viral Fast Hook" : "خطاف فيرال سريع ⚡"}</option>
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-bold text-white/70 mb-1">
              {isEn ? "Human Voice" : "الصوت البشري"}
            </label>
            <select
              value={voice}
              onChange={(e) => setVoice(e.target.value)}
              className="w-full rounded-xl bg-slate-950 border border-white/10 px-2.5 py-2 text-xs font-bold text-white"
            >
              {VOICE_OPTIONS.map((v) => (
                <option key={v.id} value={v.id}>
                  {isEn ? v.en : v.ar}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-bold text-white/70 mb-1">
              {isEn ? "Output Size" : "مقاس التصدير"}
            </label>
            <select
              value={layoutMode}
              onChange={(e) => setLayoutMode(e.target.value as LayoutMode)}
              className="w-full rounded-xl bg-slate-950 border border-white/10 px-2.5 py-2 text-xs font-bold text-white"
            >
              <option value="reels916">{isEn ? "9:16 Reels Frame" : "9:16 ريلز وتيك توك"}</option>
              <option value="original">{isEn ? "Original Video Size" : "نفس مقاس التسجيل"}</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 pt-1">
          <label className="inline-flex items-center gap-2 text-xs font-bold text-white/80 cursor-pointer">
            <input
              type="checkbox"
              checked={showBadge}
              onChange={(e) => setShowBadge(e.target.checked)}
              className="accent-amber-400"
            />
            {isEn ? "Show Feature Badge" : "إظهار شارة اسم الميزة فوق"}
          </label>
          <label className="inline-flex items-center gap-2 text-xs font-bold text-white/80 cursor-pointer">
            <input
              type="checkbox"
              checked={showCaptions}
              onChange={(e) => setShowCaptions(e.target.checked)}
              className="accent-amber-400"
            />
            {isEn ? "Show Synced Captions" : "إظهار الترجمة المتزامنة تحت"}
          </label>
        </div>

        <button
          type="button"
          onClick={handleAnalyzeScreen}
          disabled={!videoUrl || analyzing}
          className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-amber-300 via-amber-400 to-amber-500 text-slate-950 font-black text-sm shadow-lg disabled:opacity-40 active:scale-[0.99] transition"
        >
          {analyzing
            ? isEn
              ? `Analyzing screen... ${progressPct}%`
              : `جاري قراءة الشاشة وكتابة الشرح... ${progressPct}%`
            : isEn
              ? "✨ Analyze Screen & Write Synced Narration"
              : "✨ حلّل تسجيل الشاشة واكتب الشرح المتزامن"}
        </button>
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
              : `اللقطات اللي الذكاء البصري شافها (${frames.length})`}
          </div>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {frames.map((f, i) => (
              <div key={i} className="shrink-0 w-20 text-center">
                <img
                  src={f.previewUrl}
                  alt={`Frame ${i + 1}`}
                  className="w-20 h-28 object-cover rounded-xl border border-white/15"
                />
                <div className="text-[10px] font-bold text-amber-300 mt-1">
                  {fmtTime(f.timestampSec)}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Step 2: Editable Synced Narration Timeline */}
      {segments.length > 0 && (
        <div className="rounded-3xl bg-white/[0.03] border border-white/10 p-4 space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm font-black text-white">
              {isEn ? "2. Synced Feature Script & Voiceover" : "2. سكريبت الشرح المتزامن والتعليق الصوتي"}
            </span>
            <button
              type="button"
              onClick={handleGenerateAllAudio}
              disabled={generatingAllAudio}
              className="px-4 py-2 rounded-xl bg-emerald-400 text-slate-950 font-black text-xs shadow disabled:opacity-50"
            >
              {generatingAllAudio
                ? isEn
                  ? `Generating... ${progressPct}%`
                  : `جاري توليد الصوت... ${progressPct}%`
                : isEn
                  ? "🎙️ Generate All Human Voiceovers"
                  : "🎙️ توليد الصوت البشري لكل المشاهد"}
            </button>
          </div>

          <div className="space-y-3">
            {segments.map((seg, idx) => (
              <div
                key={seg.id}
                className="rounded-2xl bg-slate-950/75 border border-white/10 p-3 space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] font-black px-2.5 py-0.5 rounded-full bg-amber-400/15 text-amber-300">
                    #{idx + 1} • {fmtTime(seg.startSec)} ← {fmtTime(seg.endSec)}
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
                      {seg.generatingAudio
                        ? "..."
                        : seg.audioUrl
                          ? isEn
                            ? "🔄 Redo Voice"
                            : "🔄 إعادة الصوت"
                          : isEn
                            ? "🔊 Voice"
                            : "🔊 توليد صوت"}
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
                    placeholder="شارة الميزة"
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
                    placeholder="الترجمة على الشاشة"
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

      {/* Step 3: Preview + Export MP4 + Viral Caption */}
      {segments.length > 0 && (
        <div className="rounded-3xl bg-white/[0.03] border border-white/10 p-4 space-y-4">
          <div className="text-sm font-black text-white">
            {isEn ? "3. Live Preview & Export MP4 Reel" : "3. المعاينة وتصدير فيديو MP4 جاهز للنشر"}
          </div>

          <div className="flex justify-center">
            <canvas
              ref={previewCanvasRef}
              width={layoutMode === "reels916" ? 360 : Math.min(480, videoDims.w || 360)}
              height={layoutMode === "reels916" ? 640 : Math.min(640, videoDims.h || 640)}
              className="rounded-2xl border border-amber-400/30 bg-slate-950 max-h-[420px] w-auto"
            />
            <video
              ref={previewVideoRef}
              src={videoUrl}
              muted
              playsInline
              className="hidden"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={handleTogglePreview}
              className="py-3 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-black text-sm"
            >
              {previewPlaying
                ? isEn
                  ? "⏹ Stop Preview"
                  : "⏹ إيقاف المعاينة"
                : isEn
                  ? "▶ Play Synced Preview"
                  : "▶ معاينة الشاشة بالصوت"}
            </button>

            <button
              type="button"
              onClick={handleExportMp4}
              disabled={exporting || !hasAnyAudio}
              className="py-3 rounded-2xl bg-gradient-to-r from-amber-300 via-amber-400 to-amber-500 text-slate-950 font-black text-sm shadow-lg disabled:opacity-40"
            >
              {exporting
                ? isEn
                  ? `Exporting... ${progressPct}%`
                  : `جاري تصدير الفيديو... ${progressPct}%`
                : isEn
                  ? "📥 Export Narrated MP4"
                  : "📥 تصدير فيديو MP4 جاهز للنشر"}
            </button>
          </div>

          {!hasAnyAudio && (
            <p className="text-[11px] text-amber-300/80 text-center">
              {isEn
                ? "Generate voiceover first in Step 2 to enable MP4 export."
                : "اضغط «توليد الصوت البشري لكل المشاهد» في الخطوة 2 الأول عشان يتفعل التصدير."}
            </p>
          )}

          {exportedUrl && (
            <div className="rounded-2xl bg-emerald-500/10 border border-emerald-400/35 p-3 text-center">
              <a
                href={exportedUrl}
                download={`wamda-screen-demo.${exportedExt}`}
                className="inline-block px-5 py-2.5 rounded-xl bg-emerald-400 text-slate-950 font-black text-xs"
              >
                ⬇️ {isEn ? `Download Again (.${exportedExt})` : `تحميل الفيديو مرة تانية (.${exportedExt})`}
              </a>
            </div>
          )}

          {socialCaption && (
            <div className="rounded-2xl bg-slate-950/75 border border-white/10 p-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black text-amber-300">
                  {isEn ? "Ready-to-Post Caption & Hashtags" : "كابشن وهاشتاجات جاهزة للنشر"}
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
