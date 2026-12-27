"use client";
import TitanCampaignPro30 from "./TitanCampaignPro30";
import { replaceTrackedBlobUrl } from "../lib/safeBlobUrl";
import React, { useState, useRef, useEffect } from "react";

type TitanMode = "captions" | "podcast" | "carousel" | "factory";
type CapStyle = "hormozi" | "tiktok" | "gold" | "neon";
type CarouselThemeKey = "apple" | "gold" | "emerald" | "crimson" | "pearl";

type AutoCapSeg = {
  id: string;
  startSec: number;
  endSec: number;
  text: string;
  highlightWord: string;
};

type PodcastTurn = {
  speaker: "A" | "B";
  name: string;
  line: string;
  caption: string;
};

type CarouselSlide = {
  icon: string;
  tag: string;
  headline: string;
  body: string;
  highlight: string;
};

type FactoryResult = {
  detectedProduct: string;
  luxuryHeadline: string;
  posterSub: string;
  priceBadge: string;
  brandPrimary: string;
  brandAccent: string;
  viralPostCopy: string;
  whatsappCloser: string;
  promoScenes: { icon: string; headline: string; sub: string }[];
  voiceScript: string;
};

const VOICE_LIST = [
  { id: "Fenrir", ar: "شاب حماسي (Fenrir)", en: "Energetic Male (Fenrir)" },
  { id: "Charon", ar: "رجل فخم (Charon)", en: "Deep Male (Charon)" },
  { id: "Puck", ar: "شاب شبابي (Puck)", en: "Youthful Male (Puck)" },
  { id: "Zephyr", ar: "بنت حماسية (Zephyr)", en: "Upbeat Female (Zephyr)" },
  { id: "Kore", ar: "بنت واثقة (Kore)", en: "Confident Female (Kore)" },
  { id: "Sulafat", ar: "بنت ناعمة (Sulafat)", en: "Warm Female (Sulafat)" },
];

const CAROUSEL_THEMES: Record<
  CarouselThemeKey,
  {
    ar: string;
    en: string;
    bg1: string;
    bg2: string;
    accent: string;
    accent2: string;
    text: string;
    sub: string;
    card: string;
    light?: boolean;
  }
> = {
  apple: {
    ar: "Apple داكن",
    en: "Apple Dark",
    bg1: "#050714",
    bg2: "#11183a",
    accent: "#6366f1",
    accent2: "#22d3ee",
    text: "#ffffff",
    sub: "rgba(226,232,240,0.82)",
    card: "rgba(255,255,255,0.07)",
  },
  gold: {
    ar: "دبي الذهبي",
    en: "Dubai Gold",
    bg1: "#090704",
    bg2: "#241808",
    accent: "#f5c542",
    accent2: "#f59e0b",
    text: "#fffbeb",
    sub: "rgba(254,243,199,0.84)",
    card: "rgba(245,197,66,0.09)",
  },
  emerald: {
    ar: "زمردي تنفيذي",
    en: "Emerald Pro",
    bg1: "#031411",
    bg2: "#083028",
    accent: "#10b981",
    accent2: "#38bdf8",
    text: "#f0fdf4",
    sub: "rgba(209,250,229,0.84)",
    card: "rgba(16,185,129,0.1)",
  },
  crimson: {
    ar: "فايرال ناري",
    en: "Viral Crimson",
    bg1: "#18040c",
    bg2: "#360a1e",
    accent: "#fb7185",
    accent2: "#facc15",
    text: "#ffffff",
    sub: "rgba(255,241,242,0.85)",
    card: "rgba(255,255,255,0.08)",
  },
  pearl: {
    ar: "أبيض لؤلؤي",
    en: "Pure Pearl",
    bg1: "#f8fafc",
    bg2: "#e2e8f0",
    accent: "#4f46e5",
    accent2: "#0ea5e9",
    text: "#0f172a",
    sub: "rgba(30,41,59,0.78)",
    card: "rgba(255,255,255,0.86)",
    light: true,
  },
};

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

// Downsample AudioBuffer to compact 8kHz mono 16-bit WAV Base64 (so even 90s video stays <1.5MB for API!)
function audioBufferToCompactWavBase64(buf: AudioBuffer): string {
  const targetRate = 8000;
  const maxSeconds = 95;
  const actualSec = Math.min(buf.duration, maxSeconds);
  const outLen = Math.max(1, Math.floor(actualSec * targetRate));
  const ratio = buf.sampleRate / targetRate;
  const ch0 = buf.getChannelData(0);

  const wavBuf = new ArrayBuffer(44 + outLen * 2);
  const view = new DataView(wavBuf);
  const writeStr = (off: number, s: string) => {
    for (let i = 0; i < s.length; i++) view.setUint8(off + i, s.charCodeAt(i));
  };
  writeStr(0, "RIFF");
  view.setUint32(4, 36 + outLen * 2, true);
  writeStr(8, "WAVE");
  writeStr(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, targetRate, true);
  view.setUint32(28, targetRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, "data");
  view.setUint32(40, outLen * 2, true);

  let offset = 44;
  for (let i = 0; i < outLen; i++) {
    const idx = Math.min(ch0.length - 1, Math.floor(i * ratio));
    const sample = Math.max(-1, Math.min(1, ch0[idx]));
    view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
    offset += 2;
  }

  const bytes = new Uint8Array(wavBuf);
  let bin = "";
  const chunk = 8192;
  for (let i = 0; i < bytes.length; i += chunk) {
    const sub = bytes.subarray(i, Math.min(i + chunk, bytes.length));
    let part = "";
    for (let j = 0; j < sub.length; j++) part += String.fromCharCode(sub[j]);
    bin += part;
  }
  return btoa(bin);
}

// Pure Procedural Whoosh + Slam SFX (ZERO MUSIC!)
function playWhooshSlam(ctx: AudioContext, dest: AudioNode, when: number) {
  try {
    const dur = 0.24;
    const count = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, count, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < count; i++) data[i] = (Math.random() * 2 - 1) * Math.sin((i / count) * Math.PI);
    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    const flt = ctx.createBiquadFilter();
    flt.type = "bandpass";
    flt.frequency.setValueAtTime(360, when);
    flt.frequency.exponentialRampToValueAtTime(2100, when + dur * 0.5);
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.001, when);
    ng.gain.linearRampToValueAtTime(0.22, when + 0.06);
    ng.gain.exponentialRampToValueAtTime(0.001, when + dur);
    noise.connect(flt);
    flt.connect(ng);
    ng.connect(dest);
    noise.start(when);
    noise.stop(when + dur + 0.02);

    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(135, when);
    osc.frequency.exponentialRampToValueAtTime(42, when + 0.2);
    const og = ctx.createGain();
    og.gain.setValueAtTime(0.001, when);
    og.gain.linearRampToValueAtTime(0.26, when + 0.02);
    og.gain.exponentialRampToValueAtTime(0.001, when + 0.24);
    osc.connect(og);
    og.connect(dest);
    osc.start(when);
    osc.stop(when + 0.25);
  } catch {
    // ignore
  }
}

type Props = {
  isEn: boolean;
  adLang: "ar" | "en";
  dialect: string;
  defaultTopic?: string;
  defaultOffer?: string;
};

export default function TitanPowerSuite({
  isEn,
  adLang,
  dialect,
  defaultTopic,
  defaultOffer,
}: Props) {
  const [mode, setMode] = useState<TitanMode>("captions");

  // =========================================================================
  // MODE 1: AI AUTO-CAPTIONS PRO (Egyptian / Arabic / English CapCut Killer)
  // =========================================================================
  const [capVideoUrl, setCapVideoUrl] = useState<string | null>(null);
  const [capVideoDur, setCapVideoDur] = useState<number>(0);
  const [capSegments, setCapSegments] = useState<AutoCapSeg[]>([]);
  const [capStyle, setCapStyle] = useState<CapStyle>("hormozi");
  const [capLoading, setCapLoading] = useState(false);
  const [capMsg, setCapMsg] = useState("");
  const [capExporting, setCapExporting] = useState(false);
  const [capProgress, setCapProgress] = useState(0);
  const [capExportUrl, setCapExportUrl] = useState<string | null>(null);
  const [capExportExt, setCapExportExt] = useState<"mp4" | "webm">("mp4");
  const capVideoElRef = useRef<HTMLVideoElement | null>(null);
  const capFileRef = useRef<File | null>(null);
  const capCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const handleCapVideoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    capFileRef.current = file;
    const url = replaceTrackedBlobUrl("titan:capSrc", file);
    setCapVideoUrl(url);
    setCapSegments([]);
    setCapExportUrl(null);
    setCapMsg(isEn ? "Video loaded! Tap 'Auto-Transcribe' now." : "تم رفع الفيديو! اضغط 'تفريغ وكتابة الكابشن تلقائياً' الآن.");
  };

  const runAutoCaptions = async () => {
    if (!capFileRef.current) {
      setCapMsg(isEn ? "Upload a video first." : "ارفع فيديو من موبايلك الأول.");
      return;
    }
    setCapLoading(true);
    setCapMsg(
      isEn
        ? "Extracting speech audio & transcribing..."
        : "جاري استخراج الصوت من الفيديو وتفريغ كلامك بالذكاء الاصطناعي..."
    );
    try {
      const arr = await capFileRef.current.arrayBuffer();
      const ctx = new AudioContext();
      const decoded = await ctx.decodeAudioData(arr.slice(0));
      const dur = decoded.duration;
      setCapVideoDur(dur);
      const wavB64 = audioBufferToCompactWavBase64(decoded);
      ctx.close().catch(() => {});

      const res = await fetch("/api/auto-captions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          audioBase64: wavB64,
          mimeType: "audio/wav",
          dialect,
          adLang,
          durationSec: dur,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Transcription failed");
      if (Array.isArray(data.segments) && data.segments.length > 0) {
        const mapped: AutoCapSeg[] = data.segments.map((s: Partial<AutoCapSeg>, i: number) => ({
          id: `ac-${Date.now()}-${i}`,
          startSec: Math.max(0, Number(s.startSec) || 0),
          endSec: Math.min(dur, Number(s.endSec) || Math.min(dur, (i + 1) * 1.8)),
          text: String(s.text || ""),
          highlightWord: String(s.highlightWord || ""),
        }));
        setCapSegments(mapped);
        setCapMsg(
          isEn
            ? `✨ Transcribed ${mapped.length} viral subtitle chunks! Edit any word or export MP4.`
            : `✨ تم تفريغ ${mapped.length} شريحة كابشن بدقة عالية! يمكنك تعديل أي كلمة أو التصدير فوراً.`
        );
      } else {
        setCapMsg(isEn ? "No speech detected in video." : "لم يتم اكتشاف كلام واضح في الفيديو.");
      }
    } catch (err: unknown) {
      setCapMsg(
        isEn
          ? `Error: ${err instanceof Error ? err.message : "Failed"}`
          : `حصل خطأ: ${err instanceof Error ? err.message : "جرّب فيديو أقصر من 90 ثانية"}`
      );
    } finally {
      setCapLoading(false);
    }
  };

  const drawAutoCaptionOverlay = (
    ctx: CanvasRenderingContext2D,
    W: number,
    H: number,
    t: number
  ) => {
    for (let i = 0; i < capSegments.length; i++) {
      const seg = capSegments[i];
      if (t >= seg.startSec && t <= seg.endSec && seg.text.trim()) {
        const fontSize = Math.round(Math.min(W, H) * 0.064);
        const isRtl = /[\u0600-\u06FF]/.test(seg.text);
        ctx.save();
        ctx.font = `900 ${fontSize}px "Cairo", "Inter", system-ui, sans-serif`;
        ctx.direction = isRtl ? "rtl" : "ltr";
        const lines = wrapLines(ctx, seg.text, W * 0.86, 2);
        const lineH = fontSize * 1.25;
        const baseY = H * 0.76 - (lines.length * lineH) / 2;

        if (capStyle === "tiktok") {
          let maxW = 0;
          for (let li = 0; li < lines.length; li++) maxW = Math.max(maxW, ctx.measureText(lines[li]).width);
          const bw = Math.min(W * 0.92, maxW + 44);
          const bh = lines.length * lineH + 22;
          drawRoundRect(ctx, (W - bw) / 2, baseY - 11, bw, bh, 18);
          ctx.fillStyle = "#facc15";
          ctx.fill();
        } else if (capStyle === "hormozi") {
          let maxW = 0;
          for (let li = 0; li < lines.length; li++) maxW = Math.max(maxW, ctx.measureText(lines[li]).width);
          const bw = Math.min(W * 0.92, maxW + 42);
          const bh = lines.length * lineH + 20;
          drawRoundRect(ctx, (W - bw) / 2, baseY - 10, bw, bh, 16);
          ctx.fillStyle = "rgba(0,0,0,0.72)";
          ctx.fill();
        }

        ctx.textAlign = "center";
        ctx.textBaseline = "top";
        for (let li = 0; li < lines.length; li++) {
          const ly = baseY + li * lineH;
          if (capStyle === "tiktok") {
            ctx.fillStyle = "#000000";
            ctx.fillText(lines[li], W / 2, ly);
          } else if (capStyle === "hormozi") {
            ctx.lineWidth = 7;
            ctx.strokeStyle = "#000000";
            ctx.strokeText(lines[li], W / 2, ly);
            ctx.fillStyle = li === 0 ? "#facc15" : "#ffffff";
            ctx.fillText(lines[li], W / 2, ly);
          } else if (capStyle === "gold") {
            ctx.shadowColor = "rgba(0,0,0,0.9)";
            ctx.shadowBlur = 14;
            ctx.fillStyle = "#fde68a";
            ctx.fillText(lines[li], W / 2, ly);
          } else {
            ctx.shadowColor = "#22d3ee";
            ctx.shadowBlur = 22;
            ctx.fillStyle = "#ffffff";
            ctx.fillText(lines[li], W / 2, ly);
          }
        }
        ctx.restore();
        break;
      }
    }
  };

  // Live preview loop for Auto-Captions video
  useEffect(() => {
    if (mode !== "captions" || !capVideoUrl) return;
    let rafId = 0;
    const render = () => {
      const vid = capVideoElRef.current;
      const cv = capCanvasRef.current;
      if (vid && cv && vid.readyState >= 2) {
        const vw = vid.videoWidth || 720;
        const vh = vid.videoHeight || 1280;
        const scale = Math.min(1, 720 / Math.max(vw, 1));
        const W = Math.round(vw * scale);
        const H = Math.round(vh * scale);
        if (cv.width !== W || cv.height !== H) {
          cv.width = W;
          cv.height = H;
        }
        const ctx = cv.getContext("2d");
        if (ctx) {
          ctx.drawImage(vid, 0, 0, W, H);
          drawAutoCaptionOverlay(ctx, W, H, vid.currentTime);
        }
      }
      rafId = requestAnimationFrame(render);
    };
    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  });

  // Export Burned-In Auto-Captions MP4 (preserves original video audio, ZERO MUSIC)
  const exportBurnedCaptionsVideo = async () => {
    const vid = capVideoElRef.current;
    if (!vid || !capVideoUrl || capExporting) return;
    setCapExporting(true);
    setCapProgress(0);
    setCapExportUrl(null);
    let audioCtx: AudioContext | null = null;
    try {
      const dur = Number.isFinite(vid.duration) && vid.duration > 0 ? vid.duration : capVideoDur || 10;
      const vw = vid.videoWidth || 720;
      const vh = vid.videoHeight || 1280;
      const scale = Math.min(1, 720 / Math.max(vw, 1));
      const W = Math.round(vw * scale);
      const H = Math.round(vh * scale);
      const outCv = document.createElement("canvas");
      outCv.width = W;
      outCv.height = H;
      const ctx = outCv.getContext("2d");
      if (!ctx) throw new Error("Canvas unavailable");

      // Preserve original video speech audio via Web Audio decode
      audioCtx = new AudioContext();
      const dest = audioCtx.createMediaStreamDestination();
      if (capFileRef.current) {
        try {
          const arr = await capFileRef.current.arrayBuffer();
          const decoded = await audioCtx.decodeAudioData(arr.slice(0));
          const src = audioCtx.createBufferSource();
          src.buffer = decoded;
          src.connect(dest);
          src.start(audioCtx.currentTime + 0.04);
        } catch {
          // video may have no audio track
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

      vid.currentTime = 0;
      vid.muted = true;
      await vid.play();
      rec.start();

      const startWall = performance.now();
      await new Promise<void>((resolve) => {
        const step = (now: number) => {
          const elapsed = (now - startWall) / 1000;
          ctx.drawImage(vid, 0, 0, W, H);
          drawAutoCaptionOverlay(ctx, W, H, vid.currentTime);
          setCapProgress(Math.min(99, Math.round((elapsed / dur) * 100)));
          if (elapsed < dur && !vid.ended) {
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
      if (isMp4) blob = await patchMp4Duration(blob, dur);
      setCapExportUrl(replaceTrackedBlobUrl("titan:capOut", blob));
      setCapExportExt(isMp4 ? "mp4" : "webm");
      setCapProgress(100);
      setCapMsg(isEn ? "✅ Captioned video exported cleanly!" : "✅ تم تصدير الفيديو بالكابشن المتزامن بنجاح!");
    } catch (err: unknown) {
      setCapMsg(isEn ? `Export failed: ${err instanceof Error ? err.message : ""}` : "تعذر التصدير — جرّب مرة أخرى.");
    } finally {
      if (audioCtx) audioCtx.close().catch(() => {});
      setCapExporting(false);
    }
  };

  // =========================================================================
  // MODE 2: 2-SPEAKER VIRAL PODCAST VIDEO MAKER (ZERO MUSIC!)
  // =========================================================================
  const [podTopic, setPodTopic] = useState(defaultTopic || (isEn ? "Wamda Ad Studio" : "ومضة ستوديو PRO"));
  const [podOffer, setPodOffer] = useState(defaultOffer || (isEn ? "50% Off Launch" : "خصم 50% لفترة محدودة"));
  const [hostName, setHostName] = useState(isEn ? "Alex" : "عمر");
  const [guestName, setGuestName] = useState(isEn ? "Sam" : "كريم");
  const [hostVoice, setHostVoice] = useState("Fenrir");
  const [guestVoice, setGuestVoice] = useState("Charon");
  const [podTitle, setPodTitle] = useState(isEn ? "THE GROWTH PODCAST" : "بودكاست أسرار النجاح");
  const [podTurns, setPodTurns] = useState<PodcastTurn[]>([]);
  const [podLoading, setPodLoading] = useState(false);
  const [podRendering, setPodRendering] = useState(false);
  const [podProgress, setPodProgress] = useState(0);
  const [podVideoUrl, setPodVideoUrl] = useState<string | null>(null);
  const [podVideoExt, setPodVideoExt] = useState<"mp4" | "webm">("mp4");
  const [podMsg, setPodMsg] = useState("");

  const generatePodcastScript = async () => {
    setPodLoading(true);
    setPodMsg("");
    try {
      const res = await fetch("/api/podcast-video", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic: podTopic,
          offer: podOffer,
          dialect,
          adLang,
          hostName,
          guestName,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed");
      if (data.podcastTitle) setPodTitle(String(data.podcastTitle));
      if (Array.isArray(data.turns)) {
        setPodTurns(data.turns);
        setPodMsg(
          isEn
            ? `🎧 ${data.turns.length}-turn podcast dialogue ready! Tap Export to voice & render.`
            : `🎧 حوار البودكاست جاهز (${data.turns.length} تبادلات)! اضغط توليد الفيديو بالصوتين الآن.`
        );
      }
    } catch {
      setPodMsg(isEn ? "Could not generate script." : "حصل خطأ في كتابة الحوار — جرّب تاني.");
    } finally {
      setPodLoading(false);
    }
  };

  const renderDualPodcastVideo = async () => {
    if (podTurns.length === 0 || podRendering) return;
    setPodRendering(true);
    setPodProgress(5);
    setPodVideoUrl(null);
    setPodMsg(isEn ? "Synthesizing 2 realistic human voices..." : "جاري توليد الصوتين البشريين للحوار (بدون موسيقى)...");

    let audioCtx: AudioContext | null = null;
    try {
      audioCtx = new AudioContext();
      const decodedTurns: { turn: PodcastTurn; buf: AudioBuffer; startSec: number; endSec: number }[] = [];
      let cursor = 0.25;

      for (let i = 0; i < podTurns.length; i++) {
        const t = podTurns[i];
        setPodProgress(Math.round(8 + (i / podTurns.length) * 38));
        const res = await fetch("/api/voiceover", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            text: t.line,
            voice: t.speaker === "A" ? hostVoice : guestVoice,
            style: isEn ? "natural candid podcast speaker" : "متحدث بودكاست طبيعي وواضح وحماسي",
          }),
        });
        if (!res.ok) throw new Error("Voiceover failed");
        const arr = await res.arrayBuffer();
        const buf = await audioCtx.decodeAudioData(arr.slice(0));
        decodedTurns.push({ turn: t, buf, startSec: cursor, endSec: cursor + buf.duration });
        cursor += buf.duration + 0.22;
      }

      const totalDur = Math.max(4, cursor + 0.35);
      const dest = audioCtx.createMediaStreamDestination();
      for (let i = 0; i < decodedTurns.length; i++) {
        const dt = decodedTurns[i];
        const src = audioCtx.createBufferSource();
        src.buffer = dt.buf;
        src.connect(dest);
        src.start(audioCtx.currentTime + dt.startSec);
      }

      const W = 720;
      const H = 1280;
      const cv = document.createElement("canvas");
      cv.width = W;
      cv.height = H;
      const ctx = cv.getContext("2d");
      if (!ctx) throw new Error("Canvas error");

      const vStream = cv.captureStream(30);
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
      const rec = new MediaRecorder(combined, { mimeType: chosen || undefined, videoBitsPerSecond: 4200000 });
      rec.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunks.push(e.data);
      };
      const doneP = new Promise<Blob>((resolve) => {
        rec.onstop = () => resolve(new Blob(chunks, { type: chosen || (isMp4 ? "video/mp4" : "video/webm") }));
      });

      setPodMsg(isEn ? "Rendering Studio Podcast Video..." : "جاري تصدير فيديو البودكاست الاحترافي...");
      rec.start();
      const startWall = performance.now();

      await new Promise<void>((resolve) => {
        const step = (now: number) => {
          const el = (now - startWall) / 1000;
          // Find active turn
          let curTurn = decodedTurns[0];
          for (let i = 0; i < decodedTurns.length; i++) {
            if (el >= decodedTurns[i].startSec && el <= decodedTurns[i].endSec + 0.22) {
              curTurn = decodedTurns[i];
              break;
            }
          }
          const isA = curTurn?.turn.speaker === "A";

          // Studio Dark Background
          const bg = ctx.createLinearGradient(0, 0, W, H);
          bg.addColorStop(0, "#070611");
          bg.addColorStop(0.5, "#110e24");
          bg.addColorStop(1, "#060812");
          ctx.fillStyle = bg;
          ctx.fillRect(0, 0, W, H);

          // Top LIVE PODCAST Pill & Episode Title
          drawRoundRect(ctx, W / 2 - 120, 56, 240, 42, 21);
          ctx.fillStyle = "rgba(244,63,94,0.22)";
          ctx.fill();
          ctx.strokeStyle = "#fb7185";
          ctx.lineWidth = 2;
          ctx.stroke();
          ctx.font = `900 20px "Cairo", "Inter", sans-serif`;
          ctx.fillStyle = "#fda4af";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText("🎙️ PODCAST CLIP • LIVE", W / 2, 78);

          ctx.font = `900 34px "Cairo", "Inter", sans-serif`;
          ctx.fillStyle = "#ffffff";
          ctx.fillText(podTitle.slice(0, 32), W / 2, 142);

          // Split-Screen Speaker Cards (A & B)
          const speakers = [
            { label: hostName, active: isA, y: 220, color: "#6366f1", emoji: "🎙️" },
            { label: guestName, active: !isA, y: 540, color: "#f59e0b", emoji: "💡" },
          ];
          for (let s = 0; s < speakers.length; s++) {
            const sp = speakers[s];
            ctx.save();
            if (sp.active) {
              ctx.shadowColor = sp.color;
              ctx.shadowBlur = 38;
            }
            drawRoundRect(ctx, 52, sp.y, W - 104, 270, 32);
            ctx.fillStyle = sp.active ? "rgba(255,255,255,0.1)" : "rgba(255,255,255,0.03)";
            ctx.fill();
            ctx.strokeStyle = sp.active ? sp.color : "rgba(255,255,255,0.12)";
            ctx.lineWidth = sp.active ? 4 : 1.5;
            ctx.stroke();
            ctx.restore();

            // Avatar Circle
            ctx.beginPath();
            ctx.arc(150, sp.y + 135, 56, 0, Math.PI * 2);
            ctx.fillStyle = sp.active ? sp.color : "rgba(255,255,255,0.12)";
            ctx.fill();
            ctx.font = `52px "Apple Color Emoji", sans-serif`;
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText(sp.emoji, 150, sp.y + 138);

            // Speaker Name
            ctx.font = `900 32px "Cairo", "Inter", sans-serif`;
            ctx.fillStyle = sp.active ? "#ffffff" : "rgba(255,255,255,0.45)";
            ctx.textAlign = "left";
            ctx.fillText(sp.label, 234, sp.y + 92);

            // Live Animated Waveform Bars
            for (let b = 0; b < 18; b++) {
              const amp = sp.active
                ? 14 + Math.abs(Math.sin(el * 11 + b * 0.7)) * 58
                : 8;
              const bx = 234 + b * 22;
              const by = sp.y + 175 - amp / 2;
              drawRoundRect(ctx, bx, by, 12, amp, 6);
              ctx.fillStyle = sp.active ? sp.color : "rgba(255,255,255,0.18)";
              ctx.fill();
            }
          }

          // Bottom Synced Kinetic Subtitle Box
          if (curTurn) {
            const capText = curTurn.turn.caption || curTurn.turn.line;
            const isRtl = /[\u0600-\u06FF]/.test(capText);
            ctx.save();
            drawRoundRect(ctx, 44, 880, W - 88, 250, 28);
            ctx.fillStyle = "rgba(0,0,0,0.68)";
            ctx.fill();
            ctx.strokeStyle = isA ? "#6366f1" : "#f59e0b";
            ctx.lineWidth = 3;
            ctx.stroke();

            ctx.font = `900 42px "Cairo", "Inter", sans-serif`;
            ctx.direction = isRtl ? "rtl" : "ltr";
            ctx.fillStyle = isA ? "#c7d2fe" : "#fde68a";
            ctx.textAlign = "center";
            ctx.textBaseline = "top";
            const lines = wrapLines(ctx, capText, W - 150, 3);
            const startY = 930;
            for (let li = 0; li < lines.length; li++) {
              ctx.fillText(lines[li], W / 2, startY + li * 58);
            }
            ctx.restore();
          }

          setPodProgress(Math.min(99, Math.round(50 + (el / totalDur) * 49)));
          if (el < totalDur) {
            requestAnimationFrame(step);
          } else {
            resolve();
          }
        };
        requestAnimationFrame(step);
      });

      rec.stop();
      let blob = await doneP;
      if (isMp4) blob = await patchMp4Duration(blob, totalDur);
      setPodVideoUrl(replaceTrackedBlobUrl("titan:podOut", blob));
      setPodVideoExt(isMp4 ? "mp4" : "webm");
      setPodProgress(100);
      setPodMsg(
        isEn
          ? `✅ Viral 2-Speaker Podcast Video ready (${totalDur.toFixed(1)}s, Zero Music)!`
          : `✅ فيديو البودكاست الثنائي جاهز (${totalDur.toFixed(1)} ثانية — بدون موسيقى)!`
      );
    } catch {
      setPodMsg(isEn ? "Podcast render failed." : "تعذر توليد فيديو البودكاست — جرّب تاني.");
    } finally {
      if (audioCtx) audioCtx.close().catch(() => {});
      setPodRendering(false);
    }
  };

  // =========================================================================
  // MODE 3: VIRAL CAROUSEL & HIGH-CTR THUMBNAIL STUDIO
  // =========================================================================
  const [carTopic, setCarTopic] = useState(defaultTopic || (isEn ? "Double Your Sales With AI" : "إزاي تضاعف مبيعاتك بالذكاء الاصطناعي"));
  const [carOffer, setCarOffer] = useState(defaultOffer || (isEn ? "Try Wamda Pro Free" : "جرّب ومضة ستوديو دلوقتي"));
  const [carTheme, setCarTheme] = useState<CarouselThemeKey>("apple");
  const [carView, setCarView] = useState<"slides" | "thumbnail">("slides");
  const [carSlides, setCarSlides] = useState<CarouselSlide[]>([
    {
      icon: "🔥",
      tag: isEn ? "SWIPE →" : "اسحب لليسار ←",
      headline: isEn ? "5 Secrets To Viral Ads" : "5 أسرار تخلي إعلانك فايرال",
      body: isEn
        ? "Discover the exact visual framework top brands use every single day."
        : "السر اللي البراندات الكبيرة بتستخدمه عشان تخطف عين العميل في ثانيتين.",
      highlight: isEn ? "10X Higher Engagement" : "تفاعل أعلى 10 أضعاف",
    },
  ]);
  const [activeSlideIdx, setActiveSlideIdx] = useState(0);
  const [thumbData, setThumbData] = useState({
    badge: isEn ? "SECRET FORMULA" : "السر الكامل",
    bigText: isEn ? "10X SALES NOW" : "ضاعف مبيعاتك 10X",
    subText: isEn ? "No Agency Needed!" : "من موبايلك في دقيقة واحدة!",
  });
  const [thumbPhotoUrl, setThumbPhotoUrl] = useState<string | null>(null);
  const thumbPhotoRef = useRef<HTMLImageElement | null>(null);
  const [carLoading, setCarLoading] = useState(false);
  const carCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!thumbPhotoUrl) {
      thumbPhotoRef.current = null;
      return;
    }
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      thumbPhotoRef.current = img;
    };
    img.src = thumbPhotoUrl;
  }, [thumbPhotoUrl]);

  const generateCarouselAndThumb = async () => {
    setCarLoading(true);
    try {
      const res = await fetch("/api/carousel-maker", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic: carTopic, offer: carOffer, dialect, adLang }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed");
      if (Array.isArray(data.slides) && data.slides.length > 0) {
        setCarSlides(data.slides);
        setActiveSlideIdx(0);
      }
      if (data.thumbnail) {
        setThumbData({
          badge: String(data.thumbnail.badge || ""),
          bigText: String(data.thumbnail.bigText || ""),
          subText: String(data.thumbnail.subText || ""),
        });
      }
    } catch {
      // keep existing
    } finally {
      setCarLoading(false);
    }
  };

  const renderCarouselOrThumb = (
    ctx: CanvasRenderingContext2D,
    view: "slides" | "thumbnail",
    slideIdx: number
  ) => {
    const th = CAROUSEL_THEMES[carTheme] || CAROUSEL_THEMES.apple;
    const W = view === "thumbnail" ? 1280 : 1080;
    const H = view === "thumbnail" ? 720 : 1350;
    ctx.canvas.width = W;
    ctx.canvas.height = H;

    const grad = ctx.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, th.bg1);
    grad.addColorStop(1, th.bg2);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Ambient glow
    const rad = ctx.createRadialGradient(W * 0.8, H * 0.2, 20, W * 0.8, H * 0.2, W * 0.7);
    rad.addColorStop(0, `${th.accent}44`);
    rad.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = rad;
    ctx.fillRect(0, 0, W, H);

    if (view === "thumbnail") {
      // High-CTR YouTube / Reels Thumbnail
      if (thumbPhotoRef.current) {
        const img = thumbPhotoRef.current;
        const imgW = W * 0.45;
        const scale = Math.max(imgW / img.naturalWidth, H / img.naturalHeight);
        ctx.save();
        ctx.beginPath();
        ctx.rect(W - imgW, 0, imgW, H);
        ctx.clip();
        ctx.drawImage(img, W - imgW, (H - img.naturalHeight * scale) / 2, img.naturalWidth * scale, img.naturalHeight * scale);
        ctx.restore();
      }
      const isRtl = /[\u0600-\u06FF]/.test(thumbData.bigText);
      const tx = thumbPhotoRef.current ? W * 0.32 : W * 0.5;
      // Badge
      drawRoundRect(ctx, tx - 190, 95, 380, 58, 29);
      ctx.fillStyle = th.accent2;
      ctx.fill();
      ctx.font = `900 28px "Cairo", "Inter", sans-serif`;
      ctx.fillStyle = "#000000";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(thumbData.badge, tx, 125);

      // Giant Impact Headline
      ctx.font = `900 92px "Cairo", "Inter", sans-serif`;
      ctx.direction = isRtl ? "rtl" : "ltr";
      const lines = wrapLines(ctx, thumbData.bigText, thumbPhotoRef.current ? W * 0.56 : W * 0.86, 2);
      ctx.textBaseline = "top";
      for (let i = 0; i < lines.length; i++) {
        ctx.lineWidth = 10;
        ctx.strokeStyle = "#000000";
        ctx.strokeText(lines[i], tx, 210 + i * 112);
        ctx.fillStyle = i === 0 ? "#ffffff" : th.accent2;
        ctx.fillText(lines[i], tx, 210 + i * 112);
      }

      ctx.font = `800 40px "Cairo", "Inter", sans-serif`;
      ctx.fillStyle = th.sub;
      ctx.fillText(thumbData.subText, tx, 490);
      return;
    }

    // Luxury 4:5 Editorial Carousel Slide
    const sl = carSlides[slideIdx] || carSlides[0];
    const isRtl = /[\u0600-\u06FF]/.test(sl.headline + sl.body);
    drawRoundRect(ctx, 64, 80, W - 128, H - 160, 48);
    ctx.fillStyle = th.card;
    ctx.fill();
    ctx.strokeStyle = th.accent;
    ctx.lineWidth = 4;
    ctx.stroke();

    // Slide Number & Tag
    ctx.font = `900 32px "Cairo", "Inter", sans-serif`;
    ctx.fillStyle = th.accent2;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(`${sl.tag}  •  ${slideIdx + 1} / ${carSlides.length}`, W / 2, 165);

    // Big Icon Badge
    ctx.beginPath();
    ctx.arc(W / 2, 310, 74, 0, Math.PI * 2);
    ctx.fillStyle = `${th.accent}33`;
    ctx.fill();
    ctx.font = `72px "Apple Color Emoji", sans-serif`;
    ctx.fillText(sl.icon || "✨", W / 2, 318);

    // Headline
    ctx.font = `900 72px "Cairo", "Inter", sans-serif`;
    ctx.direction = isRtl ? "rtl" : "ltr";
    ctx.fillStyle = th.text;
    ctx.textBaseline = "top";
    const hLines = wrapLines(ctx, sl.headline, W - 220, 3);
    for (let i = 0; i < hLines.length; i++) {
      ctx.fillText(hLines[i], W / 2, 430 + i * 94);
    }

    // Body
    ctx.font = `600 40px "Cairo", "Inter", sans-serif`;
    ctx.fillStyle = th.sub;
    const bLines = wrapLines(ctx, sl.body, W - 240, 4);
    const bodyY = 460 + hLines.length * 94 + 34;
    for (let i = 0; i < bLines.length; i++) {
      ctx.fillText(bLines[i], W / 2, bodyY + i * 58);
    }

    // Highlight Pill
    drawRoundRect(ctx, 140, H - 270, W - 280, 100, 30);
    ctx.fillStyle = th.accent;
    ctx.fill();
    ctx.font = `900 36px "Cairo", "Inter", sans-serif`;
    ctx.fillStyle = "#ffffff";
    ctx.textBaseline = "middle";
    ctx.fillText(sl.highlight, W / 2, H - 220);
  };

  useEffect(() => {
    if (mode !== "carousel") return;
    const cv = carCanvasRef.current;
    if (!cv) return;
    const ctx = cv.getContext("2d");
    if (ctx) renderCarouselOrThumb(ctx, carView, activeSlideIdx);
  });

  const downloadCurrentCarouselPng = () => {
    const cv = carCanvasRef.current;
    if (!cv) return;
    const a = document.createElement("a");
    a.href = cv.toDataURL("image/png");
    a.download = carView === "thumbnail" ? "wamda-thumbnail.png" : `wamda-carousel-slide-${activeSlideIdx + 1}.png`;
    a.click();
  };

  const downloadAllCarouselSlides = () => {
    const cv = document.createElement("canvas");
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    for (let i = 0; i < carSlides.length; i++) {
      renderCarouselOrThumb(ctx, "slides", i);
      const a = document.createElement("a");
      a.href = cv.toDataURL("image/png");
      a.download = `wamda-carousel-slide-${i + 1}.png`;
      a.click();
    }
  };

  // =========================================================================
  // MODE 4: 1-TAP MAGIC AUTO-CAMPAIGN FACTORY
  // =========================================================================
  const [facName, setFacName] = useState(defaultTopic || "");
  const [facOffer, setFacOffer] = useState(defaultOffer || (isEn ? "50% Off Today" : "خصم 50% اليوم فقط"));
  const [facPhotoUrl, setFacPhotoUrl] = useState<string | null>(null);
  const [facPhotoB64, setFacPhotoB64] = useState<string | null>(null);
  const facImgRef = useRef<HTMLImageElement | null>(null);
  const [facLoading, setFacLoading] = useState(false);
  const [facRes, setFacRes] = useState<FactoryResult | null>(null);
  const [facCopied, setFacCopied] = useState("");
  const [facVideoUrl, setFacVideoUrl] = useState<string | null>(null);
  const [facExporting, setFacExporting] = useState(false);
  const facPosterRef = useRef<HTMLCanvasElement | null>(null);

  const handleFactoryPhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setFacPhotoUrl(reader.result);
        const parts = reader.result.split(",");
        setFacPhotoB64(parts[1] || null);
        const img = new Image();
        img.onload = () => {
          facImgRef.current = img;
        };
        img.src = reader.result;
      }
    };
    reader.readAsDataURL(file);
  };

  const runMagicFactory = async () => {
    setFacLoading(true);
    setFacVideoUrl(null);
    try {
      const res = await fetch("/api/magic-factory", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageBase64: facPhotoB64,
          mimeType: "image/jpeg",
          productName: facName,
          offer: facOffer,
          dialect,
          adLang,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed");
      setFacRes(data);
    } catch {
      // ignore
    } finally {
      setFacLoading(false);
    }
  };

  // Render 3D Luxury Product Poster on Canvas whenever facRes updates
  useEffect(() => {
    if (mode !== "factory" || !facRes || !facPosterRef.current) return;
    const cv = facPosterRef.current;
    const W = 1080;
    const H = 1350;
    cv.width = W;
    cv.height = H;
    const ctx = cv.getContext("2d");
    if (!ctx) return;

    const grad = ctx.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, "#060714");
    grad.addColorStop(0.55, facRes.brandPrimary || "#312e81");
    grad.addColorStop(1, "#05060f");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // 3D Glowing Pedestal
    const ped = ctx.createRadialGradient(W / 2, H * 0.64, 30, W / 2, H * 0.64, 380);
    ped.addColorStop(0, `${facRes.brandAccent || "#f59e0b"}66`);
    ped.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = ped;
    ctx.fillRect(0, 0, W, H);

    ctx.beginPath();
    ctx.ellipse(W / 2, H * 0.68, 310, 62, 0, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(255,255,255,0.12)";
    ctx.fill();
    ctx.strokeStyle = facRes.brandAccent || "#f59e0b";
    ctx.lineWidth = 3;
    ctx.stroke();

    // Product Image centered on pedestal
    if (facImgRef.current) {
      const img = facImgRef.current;
      const maxS = 460;
      const sc = Math.min(maxS / img.naturalWidth, maxS / img.naturalHeight);
      const dw = img.naturalWidth * sc;
      const dh = img.naturalHeight * sc;
      ctx.save();
      drawRoundRect(ctx, (W - dw) / 2, H * 0.36, dw, dh, 32);
      ctx.clip();
      ctx.drawImage(img, (W - dw) / 2, H * 0.36, dw, dh);
      ctx.restore();
    }

    // Price / Offer Badge
    drawRoundRect(ctx, W / 2 - 170, 90, 340, 64, 32);
    ctx.fillStyle = facRes.brandAccent || "#f59e0b";
    ctx.fill();
    ctx.font = `900 32px "Cairo", "Inter", sans-serif`;
    ctx.fillStyle = "#000000";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(facRes.priceBadge || "VIP OFFER", W / 2, 124);

    // Headline & Sub
    ctx.font = `900 72px "Cairo", "Inter", sans-serif`;
    ctx.fillStyle = "#ffffff";
    ctx.fillText((facRes.luxuryHeadline || facRes.detectedProduct).slice(0, 28), W / 2, 240);

    ctx.font = `700 36px "Cairo", "Inter", sans-serif`;
    ctx.fillStyle = "rgba(255,255,255,0.85)";
    ctx.fillText((facRes.posterSub || "").slice(0, 44), W / 2, H - 150);
  });

  // 1-Tap Instant Promo Video Export from Magic Factory (ZERO MUSIC!)
  const exportFactoryPromoVideo = async () => {
    if (!facRes || facExporting) return;
    setFacExporting(true);
    let audioCtx: AudioContext | null = null;
    try {
      const scenes = facRes.promoScenes || [];
      const dur = Math.max(8, scenes.length * 3);
      const W = 720;
      const H = 1280;
      const cv = document.createElement("canvas");
      cv.width = W;
      cv.height = H;
      const ctx = cv.getContext("2d");
      if (!ctx) throw new Error("Canvas error");

      audioCtx = new AudioContext();
      const dest = audioCtx.createMediaStreamDestination();
      for (let i = 0; i < scenes.length; i++) {
        playWhooshSlam(audioCtx, dest, audioCtx.currentTime + i * 3 + 0.05);
      }

      const vStream = cv.captureStream(30);
      const combined = new MediaStream([...vStream.getVideoTracks(), ...dest.stream.getAudioTracks()]);
      const mimes = ["video/mp4;codecs=avc1.42E01E,mp4a.40.2", "video/mp4", "video/webm"];
      let chosen = "";
      for (let i = 0; i < mimes.length; i++) {
        if (typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported(mimes[i])) {
          chosen = mimes[i];
          break;
        }
      }
      const isMp4 = chosen.indexOf("mp4") !== -1;
      const chunks: Blob[] = [];
      const rec = new MediaRecorder(combined, { mimeType: chosen || undefined, videoBitsPerSecond: 3800000 });
      rec.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunks.push(e.data);
      };
      const doneP = new Promise<Blob>((resolve) => {
        rec.onstop = () => resolve(new Blob(chunks, { type: chosen || (isMp4 ? "video/mp4" : "video/webm") }));
      });

      rec.start();
      const startWall = performance.now();
      await new Promise<void>((resolve) => {
        const step = (now: number) => {
          const el = (now - startWall) / 1000;
          const idx = Math.min(scenes.length - 1, Math.floor(el / 3));
          const sc = scenes[idx] || { icon: "⚡", headline: facRes.luxuryHeadline, sub: facRes.posterSub };

          const grad = ctx.createLinearGradient(0, 0, W, H);
          grad.addColorStop(0, "#050714");
          grad.addColorStop(1, facRes.brandPrimary || "#312e81");
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, W, H);

          if (facImgRef.current) {
            const img = facImgRef.current;
            const scImg = Math.min(340 / img.naturalWidth, 340 / img.naturalHeight);
            const dw = img.naturalWidth * scImg;
            const dh = img.naturalHeight * scImg;
            ctx.save();
            drawRoundRect(ctx, (W - dw) / 2, 180, dw, dh, 28);
            ctx.clip();
            ctx.drawImage(img, (W - dw) / 2, 180, dw, dh);
            ctx.restore();
          }

          ctx.font = `72px "Apple Color Emoji", sans-serif`;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(sc.icon, W / 2, 620);

          ctx.font = `900 56px "Cairo", "Inter", sans-serif`;
          ctx.fillStyle = "#ffffff";
          ctx.fillText(sc.headline.slice(0, 26), W / 2, 730);

          ctx.font = `700 30px "Cairo", "Inter", sans-serif`;
          ctx.fillStyle = facRes.brandAccent || "#fde68a";
          ctx.fillText(sc.sub.slice(0, 38), W / 2, 820);

          if (el < dur) requestAnimationFrame(step);
          else resolve();
        };
        requestAnimationFrame(step);
      });

      rec.stop();
      let blob = await doneP;
      if (isMp4) blob = await patchMp4Duration(blob, dur);
      setFacVideoUrl(replaceTrackedBlobUrl("titan:facOut", blob));
    } finally {
      if (audioCtx) audioCtx.close().catch(() => {});
      setFacExporting(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* V34 TITAN SUITE HEADER & 4-SUPERPOWER SWITCHER */}
      <div className="rounded-3xl bg-gradient-to-br from-white/[0.05] via-black/90 to-amber-500/[0.05] border border-fuchsia-400/35 p-4 shadow-2xl space-y-3">
        <div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-black bg-fuchsia-500/20 text-fuchsia-200 border border-fuchsia-400/35 mb-1">
            ⚡ TITAN SUPER-SUITE 3.0 PRO (4 في 1)
          </span>
          <h2 className="text-lg font-black text-white">
            {isEn ? "4 Game-Changing AI Superpowers" : "أقوى 4 ميزات خارقة في مكان واحد"}
          </h2>
          <p className="text-xs text-white/65">
            {isEn
              ? "Auto-Captions, 2-Speaker Podcast, Viral Carousels + Thumbnails, and 1-Tap Campaign Factory — Zero Music!"
              : "كابشن تلقائي بالمصري + بودكاست بشخصيتين + كاروسيل وأغلفة يوتيوب + مصنع حملة بضغطة واحدة — بدون موسيقى."}
          </p>
        </div>

        <TitanCampaignPro30
          isEn={isEn}
          activeMode={mode}
          onSwitchMode={(m) => setMode(m)}
          onLoadPodcastPreset={(data) => {
            setPodTopic(data.topic);
            setPodOffer(data.offer);
            setHostName(data.host);
            setGuestName(data.guest);
          }}
        />

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
          {(
            [
              { id: "captions", ar: "🎙️ كابشن تلقائي", en: "🎙️ Auto-Captions" },
              { id: "podcast", ar: "🎧 بودكاست ثنائي", en: "🎧 2-Voice Podcast" },
              { id: "carousel", ar: "🎠 كاروسيل وغلاف", en: "🎠 Carousel & Thumb" },
              { id: "factory", ar: "⚡ مصنع الحملة", en: "⚡ 1-Tap Factory" },
            ] as { id: TitanMode; ar: string; en: string }[]
          ).map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setMode(m.id)}
              className={`py-2.5 px-2 rounded-xl text-[11px] font-black border transition active:scale-95 ${
                mode === m.id
                  ? "bg-gradient-to-r from-fuchsia-500 to-indigo-500 text-white border-fuchsia-300 shadow-lg"
                  : "bg-white/5 text-white/70 border-white/10"
              }`}
            >
              {isEn ? m.en : m.ar}
            </button>
          ))}
        </div>
      </div>

      {/* ======================================================= */}
      {/* SUPERPOWER 1: AI AUTO-CAPTIONS PRO (EGYPTIAN/ARABIC)    */}
      {/* ======================================================= */}
      {mode === "captions" && (
        <div className="rounded-3xl bg-white/[0.04] border border-white/12 p-4 space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-black text-white">
                🎙️ {isEn ? "AI Auto-Captions (CapCut Killer)" : "تفريغ وكتابة الكابشن التلقائي بالمصري والعربي"}
              </h3>
              <p className="text-[11px] text-white/60">
                {isEn
                  ? "Upload any talking video -> AI transcribes & burns viral kinetic subtitles."
                  : "ارفع أي فيديو بتتكلم فيه -> الذكاء الاصطناعي يسمعه ويحرقلك كابشن فايرال متزامن فوراً."}
              </p>
            </div>
            <label className="shrink-0 px-3 py-2 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 text-black font-black text-xs cursor-pointer active:scale-95">
              <span>📹 {isEn ? "Upload Video" : "رفع فيديو"}</span>
              <input type="file" accept="video/*" onChange={handleCapVideoUpload} className="hidden" />
            </label>
          </div>

          {capVideoUrl && (
            <div className="space-y-3">
              <video
                ref={capVideoElRef}
                src={capVideoUrl}
                controls
                playsInline
                className="w-full max-h-[200px] rounded-xl bg-black"
              />
              <div className="flex justify-center bg-black/60 rounded-2xl p-2 border border-white/10">
                <canvas ref={capCanvasRef} className="max-h-[300px] max-w-full rounded-xl" />
              </div>

              <div className="grid grid-cols-4 gap-1.5">
                {(
                  [
                    { id: "hormozi", ar: "🔥 هورموزي", en: "🔥 Hormozi" },
                    { id: "tiktok", ar: "💛 تيك توك", en: "💛 TikTok" },
                    { id: "gold", ar: "👑 ذهبي", en: "👑 Gold" },
                    { id: "neon", ar: "⚡ نيون", en: "⚡ Neon" },
                  ] as { id: CapStyle; ar: string; en: string }[]
                ).map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setCapStyle(s.id)}
                    className={`py-1.5 rounded-xl text-[10px] font-black border ${
                      capStyle === s.id
                        ? "bg-amber-400 text-black border-amber-300"
                        : "bg-white/5 text-white/70 border-white/10"
                    }`}
                  >
                    {isEn ? s.en : s.ar}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={runAutoCaptions}
                  disabled={capLoading}
                  className="py-2.5 rounded-xl bg-gradient-to-r from-fuchsia-500 to-indigo-500 text-white font-black text-xs shadow-lg disabled:opacity-50"
                >
                  {capLoading
                    ? isEn
                      ? "⚡ Listening & Transcribing..."
                      : "⚡ جاري سماع الفيديو وتفريغ الكلام..."
                    : isEn
                    ? "✨ 1-Tap AI Auto-Transcribe"
                    : "✨ تفريغ وكتابة الكابشن تلقائياً"}
                </button>
                <button
                  type="button"
                  onClick={exportBurnedCaptionsVideo}
                  disabled={capExporting || capSegments.length === 0}
                  className="py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 text-white font-black text-xs shadow-lg disabled:opacity-40"
                >
                  {capExporting
                    ? `🎬 ${capProgress}%...`
                    : isEn
                    ? "🎬 Export Captioned MP4"
                    : "🎬 تصدير الفيديو بالكابشن MP4"}
                </button>
              </div>
            </div>
          )}

          {capMsg && <p className="text-xs text-amber-200 font-bold text-center">{capMsg}</p>}

          {capSegments.length > 0 && (
            <div className="space-y-1.5 max-h-[220px] overflow-y-auto pr-1">
              {capSegments.map((seg, idx) => (
                <div key={seg.id} className="flex items-center gap-2 bg-black/35 rounded-xl p-2 border border-white/10">
                  <span className="text-[10px] font-mono text-amber-300 shrink-0">
                    {seg.startSec.toFixed(1)}s
                  </span>
                  <input
                    type="text"
                    value={seg.text}
                    onChange={(e) => {
                      const val = e.target.value;
                      setCapSegments((prev) =>
                        prev.map((item, i) => (i === idx ? { ...item, text: val } : item))
                      );
                    }}
                    className="flex-1 bg-transparent text-xs text-white font-bold focus:outline-none"
                  />
                </div>
              ))}
            </div>
          )}

          {capExportUrl && (
            <div className="rounded-2xl bg-black/50 border border-emerald-400/40 p-3 space-y-2">
              <video src={capExportUrl} controls playsInline className="w-full max-h-[300px] rounded-xl" />
              <a
                href={capExportUrl}
                download={`wamda-auto-captions.${capExportExt}`}
                className="block w-full text-center py-2.5 rounded-xl bg-emerald-500 text-white font-black text-xs"
              >
                ⬇️ {isEn ? "Download Captioned Video" : "تحميل الفيديو بالكابشن"}
              </a>
            </div>
          )}
        </div>
      )}

      {/* ======================================================= */}
      {/* SUPERPOWER 2: 2-SPEAKER VIRAL PODCAST VIDEO MAKER       */}
      {/* ======================================================= */}
      {mode === "podcast" && (
        <div className="rounded-3xl bg-white/[0.04] border border-white/12 p-4 space-y-3">
          <h3 className="text-sm font-black text-white">
            🎧 {isEn ? "2-Speaker Viral Podcast Video Maker" : "صانع مقاطع البودكاست الحوارية (شخصيتين بدون موسيقى)"}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <input
              type="text"
              value={podTopic}
              onChange={(e) => setPodTopic(e.target.value)}
              placeholder={isEn ? "Product or Topic..." : "المنتج أو موضوع الحلقة..."}
              className="rounded-xl bg-black/35 border border-white/15 px-3 py-2 text-xs text-white"
            />
            <input
              type="text"
              value={podOffer}
              onChange={(e) => setPodOffer(e.target.value)}
              placeholder={isEn ? "Offer / CTA..." : "العرض النهائي..."}
              className="rounded-xl bg-black/35 border border-white/15 px-3 py-2 text-xs text-white"
            />
            <div className="flex gap-1.5">
              <input
                type="text"
                value={hostName}
                onChange={(e) => setHostName(e.target.value)}
                className="w-24 rounded-xl bg-black/35 border border-white/15 px-2.5 py-2 text-xs text-white"
              />
              <select
                value={hostVoice}
                onChange={(e) => setHostVoice(e.target.value)}
                className="flex-1 rounded-xl bg-black/45 border border-white/15 px-2 py-2 text-xs text-white"
              >
                {VOICE_LIST.map((v) => (
                  <option key={v.id} value={v.id} className="bg-slate-900">
                    {isEn ? v.en : v.ar}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex gap-1.5">
              <input
                type="text"
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                className="w-24 rounded-xl bg-black/35 border border-white/15 px-2.5 py-2 text-xs text-white"
              />
              <select
                value={guestVoice}
                onChange={(e) => setGuestVoice(e.target.value)}
                className="flex-1 rounded-xl bg-black/45 border border-white/15 px-2 py-2 text-xs text-white"
              >
                {VOICE_LIST.map((v) => (
                  <option key={v.id} value={v.id} className="bg-slate-900">
                    {isEn ? v.en : v.ar}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <button
              type="button"
              onClick={generatePodcastScript}
              disabled={podLoading}
              className="py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-500 text-white font-black text-xs disabled:opacity-50"
            >
              {podLoading ? "..." : isEn ? "✨ 1. Write 2-Speaker Script" : "✨ 1. تأليف حوار البودكاست"}
            </button>
            <button
              type="button"
              onClick={renderDualPodcastVideo}
              disabled={podRendering || podTurns.length === 0}
              className="py-2.5 rounded-xl bg-gradient-to-r from-rose-500 to-amber-500 text-white font-black text-xs disabled:opacity-40"
            >
              {podRendering
                ? `🎙️ ${podProgress}%...`
                : isEn
                ? "🎬 2. Voice & Render Podcast MP4"
                : "🎬 2. توليد الصوتين وفيديو البودكاست"}
            </button>
          </div>

          {podMsg && <p className="text-xs text-amber-200 font-bold text-center">{podMsg}</p>}

          {podTurns.length > 0 && (
            <div className="space-y-1.5">
              {podTurns.map((t, idx) => (
                <div
                  key={idx}
                  className={`p-2.5 rounded-xl border text-xs ${
                    t.speaker === "A"
                      ? "bg-indigo-500/15 border-indigo-400/35 text-indigo-100"
                      : "bg-amber-500/15 border-amber-400/35 text-amber-100"
                  }`}
                >
                  <span className="font-black">{t.name}: </span>
                  <span>{t.line}</span>
                </div>
              ))}
            </div>
          )}

          {podVideoUrl && (
            <div className="rounded-2xl bg-black/50 border border-emerald-400/40 p-3 space-y-2">
              <video src={podVideoUrl} controls playsInline className="w-full max-h-[340px] rounded-xl" />
              <a
                href={podVideoUrl}
                download={`wamda-podcast-clip.${podVideoExt}`}
                className="block w-full text-center py-2.5 rounded-xl bg-emerald-500 text-white font-black text-xs"
              >
                ⬇️ {isEn ? "Download Podcast Video" : "تحميل فيديو البودكاست"}
              </a>
            </div>
          )}
        </div>
      )}

      {/* ======================================================= */}
      {/* SUPERPOWER 3: VIRAL CAROUSEL & HIGH-CTR THUMBNAIL       */}
      {/* ======================================================= */}
      {mode === "carousel" && (
        <div className="rounded-3xl bg-white/[0.04] border border-white/12 p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-black text-white">
              🎠 {isEn ? "Viral Carousel & Thumbnail Studio" : "استوديو الكاروسيل وأغلفة اليوتيوب والريلز"}
            </h3>
            <div className="flex gap-1">
              <button
                type="button"
                onClick={() => setCarView("slides")}
                className={`px-2.5 py-1 rounded-lg text-[10px] font-black ${
                  carView === "slides" ? "bg-cyan-400 text-black" : "bg-white/10 text-white/70"
                }`}
              >
                {isEn ? "6 Slides" : "كاروسيل 6 شرائح"}
              </button>
              <button
                type="button"
                onClick={() => setCarView("thumbnail")}
                className={`px-2.5 py-1 rounded-lg text-[10px] font-black ${
                  carView === "thumbnail" ? "bg-amber-400 text-black" : "bg-white/10 text-white/70"
                }`}
              >
                {isEn ? "Thumbnail" : "غلاف يوتيوب"}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <input
              type="text"
              value={carTopic}
              onChange={(e) => setCarTopic(e.target.value)}
              placeholder={isEn ? "Carousel / Video Topic..." : "فكرة الكاروسيل أو الفيديو..."}
              className="rounded-xl bg-black/35 border border-white/15 px-3 py-2 text-xs text-white"
            />
            <button
              type="button"
              onClick={generateCarouselAndThumb}
              disabled={carLoading}
              className="py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-500 text-white font-black text-xs disabled:opacity-50"
            >
              {carLoading
                ? "..."
                : isEn
                ? "✨ AI Generate 6 Slides + Thumbnail"
                : "✨ تصميم 6 شرائح + غلاف بضغطة واحدة"}
            </button>
          </div>

          {/* 5 Luxury Themes */}
          <div className="grid grid-cols-5 gap-1">
            {(Object.keys(CAROUSEL_THEMES) as CarouselThemeKey[]).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setCarTheme(k)}
                className={`py-1.5 rounded-lg text-[10px] font-black border ${
                  carTheme === k
                    ? "bg-white text-black border-white"
                    : "bg-white/5 text-white/70 border-white/10"
                }`}
              >
                {isEn ? CAROUSEL_THEMES[k].en : CAROUSEL_THEMES[k].ar}
              </button>
            ))}
          </div>

          <div className="flex justify-center bg-black/60 rounded-2xl p-2 border border-white/10">
            <canvas
              ref={carCanvasRef}
              className={`rounded-xl shadow-2xl ${
                carView === "thumbnail" ? "w-full max-w-[420px] aspect-video" : "w-full max-w-[280px] aspect-[4/5]"
              }`}
            />
          </div>

          {carView === "slides" ? (
            <div className="space-y-2">
              <div className="flex gap-1.5 overflow-x-auto pb-1">
                {carSlides.map((sl, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setActiveSlideIdx(i)}
                    className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-black border ${
                      i === activeSlideIdx
                        ? "bg-cyan-500/30 border-cyan-400 text-white"
                        : "bg-white/5 border-white/10 text-white/65"
                    }`}
                  >
                    {sl.icon} #{i + 1}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={downloadCurrentCarouselPng}
                  className="py-2.5 rounded-xl bg-white/10 border border-white/15 text-white font-black text-xs"
                >
                  ⬇️ {isEn ? "Download This Slide" : "تحميل الشريحة الحالية"}
                </button>
                <button
                  type="button"
                  onClick={downloadAllCarouselSlides}
                  className="py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 text-white font-black text-xs"
                >
                  📦 {isEn ? `Download All ${carSlides.length} Slides` : `تحميل كل الشرائح (${carSlides.length})`}
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  type="text"
                  value={thumbData.bigText}
                  onChange={(e) => setThumbData({ ...thumbData, bigText: e.target.value })}
                  className="rounded-xl bg-black/35 border border-white/15 px-3 py-2 text-xs font-black text-white"
                />
                <label className="flex items-center justify-center rounded-xl bg-white/10 border border-white/15 px-3 py-2 text-xs font-bold text-white cursor-pointer">
                  <span>🖼️ {isEn ? "Add Face/Product Photo" : "إضافة صورتك للغلاف"}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) setThumbPhotoUrl(replaceTrackedBlobUrl("titan:thumb", f));
                    }}
                    className="hidden"
                  />
                </label>
              </div>
              <button
                type="button"
                onClick={downloadCurrentCarouselPng}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 text-black font-black text-xs"
              >
                ⬇️ {isEn ? "Download HD Thumbnail PNG" : "تحميل الغلاف بجودة HD"}
              </button>
            </div>
          )}
        </div>
      )}

      {/* ======================================================= */}
      {/* SUPERPOWER 4: 1-TAP MAGIC AUTO-CAMPAIGN FACTORY         */}
      {/* ======================================================= */}
      {mode === "factory" && (
        <div className="rounded-3xl bg-white/[0.04] border border-white/12 p-4 space-y-3.5">
          <h3 className="text-sm font-black text-white">
            ⚡ {isEn ? "1-Tap Magic Auto-Campaign Factory" : "مصنع الحملة الإعلانية الكاملة بضغطة واحدة"}
          </h3>
          <p className="text-xs text-white/65">
            {isEn
              ? "Drop 1 product photo -> Instantly get a 3D Studio Poster + Promo Video + Viral Post + WhatsApp Sales Closer!"
              : "ارفع صورة منتجك -> وهيطلعلك في 15 ثانية: بوستر 3D فاخر + فيديو إعلاني + بوست فايرال + رسالة واتساب تقفّل البيعة!"}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <label className="flex items-center justify-center rounded-xl bg-amber-500/20 border border-amber-400/40 px-3 py-2.5 text-xs font-black text-amber-200 cursor-pointer">
              <span>📸 {facPhotoUrl ? (isEn ? "Photo Ready ✅" : "الصورة جاهزة ✅") : isEn ? "Upload Product Photo" : "ارفع صورة المنتج"}</span>
              <input type="file" accept="image/*" onChange={handleFactoryPhoto} className="hidden" />
            </label>
            <input
              type="text"
              value={facName}
              onChange={(e) => setFacName(e.target.value)}
              placeholder={isEn ? "Product Name (optional)" : "اسم المنتج (اختياري)"}
              className="rounded-xl bg-black/35 border border-white/15 px-3 py-2 text-xs text-white"
            />
            <input
              type="text"
              value={facOffer}
              onChange={(e) => setFacOffer(e.target.value)}
              placeholder={isEn ? "Offer" : "العرض"}
              className="rounded-xl bg-black/35 border border-white/15 px-3 py-2 text-xs text-white"
            />
          </div>

          <button
            type="button"
            onClick={runMagicFactory}
            disabled={facLoading}
            className="w-full py-3 rounded-2xl bg-gradient-to-r from-amber-400 via-rose-500 to-fuchsia-600 text-white font-black text-xs shadow-xl active:scale-[0.98] disabled:opacity-50"
          >
            {facLoading
              ? isEn
                ? "⚡ Factory Building Your Complete Campaign..."
                : "⚡ المصنع يبني حملتك الإعلانية الكاملة الآن..."
              : isEn
              ? "🚀 LAUNCH 1-TAP MAGIC FACTORY"
              : "🚀 اصنع الحملة الكاملة بضغطة واحدة"}
          </button>

          {facRes && (
            <div className="space-y-3 pt-1">
              {/* 1. Live 3D Luxury Poster */}
              <div className="rounded-2xl bg-black/45 border border-white/15 p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black text-amber-300">
                    👑 {isEn ? "3D Studio Poster Ready" : "بوستر 3D الفاخر جاهز"}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      if (!facPosterRef.current) return;
                      const a = document.createElement("a");
                      a.href = facPosterRef.current.toDataURL("image/png");
                      a.download = "wamda-magic-poster.png";
                      a.click();
                    }}
                    className="px-3 py-1 rounded-lg bg-amber-400 text-black text-[11px] font-black"
                  >
                    ⬇️ PNG
                  </button>
                </div>
                <canvas ref={facPosterRef} className="w-full max-w-[260px] mx-auto rounded-xl shadow-2xl" />
              </div>

              {/* 2. Viral Post + WhatsApp Sales Closer */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="rounded-2xl bg-black/40 border border-white/10 p-3 space-y-1.5">
                  <div className="flex justify-between items-center">
                    <span className="text-[11px] font-black text-cyan-300">📱 {isEn ? "Viral Ad Post" : "البوست الإعلاني"}</span>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(facRes.viralPostCopy);
                        setFacCopied("post");
                      }}
                      className="text-[10px] px-2 py-0.5 rounded bg-white/10 text-white font-bold"
                    >
                      {facCopied === "post" ? "✅" : "📋 نسخ"}
                    </button>
                  </div>
                  <p className="text-[11px] text-white/80 whitespace-pre-line">{facRes.viralPostCopy}</p>
                </div>

                <div className="rounded-2xl bg-black/40 border border-emerald-400/25 p-3 space-y-1.5">
                  <div className="flex justify-between items-center">
                    <span className="text-[11px] font-black text-emerald-300">💬 {isEn ? "WhatsApp Closer" : "رد واتساب تقفيل البيعة"}</span>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(facRes.whatsappCloser);
                        setFacCopied("wa");
                      }}
                      className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-200 font-bold"
                    >
                      {facCopied === "wa" ? "✅" : "📋 نسخ"}
                    </button>
                  </div>
                  <p className="text-[11px] text-white/80 whitespace-pre-line">{facRes.whatsappCloser}</p>
                </div>
              </div>

              {/* 3. 1-Tap Instant Promo Video Export */}
              <button
                type="button"
                onClick={exportFactoryPromoVideo}
                disabled={facExporting}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 text-white font-black text-xs disabled:opacity-50"
              >
                {facExporting
                  ? isEn
                    ? "🎬 Rendering Instant Promo Video..."
                    : "🎬 جاري تصدير فيديو الإعلان السريع..."
                  : isEn
                  ? "🎬 Export Instant Promo Video (Zero Music)"
                  : "🎬 تصدير فيديو الإعلان السريع (بدون موسيقى)"}
              </button>

              {facVideoUrl && (
                <div className="rounded-2xl bg-black/50 border border-emerald-400/40 p-3 space-y-2">
                  <video src={facVideoUrl} controls playsInline className="w-full max-h-[300px] rounded-xl" />
                  <a
                    href={facVideoUrl}
                    download="wamda-magic-campaign.mp4"
                    className="block w-full text-center py-2 rounded-xl bg-emerald-500 text-white font-black text-xs"
                  >
                    ⬇️ {isEn ? "Download Campaign Video" : "تحميل فيديو الحملة"}
                  </a>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
