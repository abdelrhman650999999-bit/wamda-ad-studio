"use client";
import React, { useState, useRef, useEffect } from "react";
import {
  CameraMotionKey,
  CaptionAnimKey,
  MontageVfxKey,
  CAMERA_MOTION_OPTIONS,
  CAPTION_ANIM_OPTIONS,
  MONTAGE_VFX_OPTIONS,
  easeInOutCubic,
  computeCameraMotionTransform,
  drawMontageVfxOverlay,
  drawKineticMontageCaptionV64,
} from "../lib/montageProFxV64";
import {
  MontageLutKeyV69,
  MontageStickerKeyV69,
  MontageStudioTemplateV69,
  MONTAGE_LUT_PRESETS_V69,
  MONTAGE_STICKER_OPTIONS_V69,
  MONTAGE_PRO_TEMPLATES_V69,
  drawLutColorWashV69,
  drawAnimatedViralStickerV69,
  drawMontageProgressBarV69,
} from "../lib/montageMasterV69";
import ViralPublishPackModalV68 from "./ViralPublishPackModalV68";
import { playCinemaSfxV70, scheduleAllAutoSfxV70, transitionToSfxKindV70 } from "../lib/montageSfxV70";
import { loadBrandKitV71 } from "../lib/brandKitV71";

export type MontageRatioKey = "9:16" | "1:1" | "16:9" | "4:5";
export type MontageLutKey =
  | "original"
  | "tealOrange"
  | "golden"
  | "cinema"
  | "cyber"
  | "vintage"
  | "noir"
  | "vivid";
export type MontageTransKey =
  | "cut"
  | "dissolve"
  | "zoom"
  | "zoomOut"
  | "spinZoom"
  | "whip"
  | "flash"
  | "lightLeak"
  | "shutter"
  | "circleReveal"
  | "glitch"
  | "slide";
export type CaptionStyleKey =
  | "hormozi"
  | "gold"
  | "neon"
  | "lowerThird"
  | "glassCard"
  | "fireViral"
  | "cinemaTitle";
export type DockTabKey = "clips" | "color" | "text" | "audio" | "export";

export type MontageClip = {
  id: string;
  name: string;
  kind: "video" | "image" | "demo";
  url: string;
  thumbUrl?: string;
  sourceDuration: number;
  trimStart: number;
  trimEnd: number;
  speed: number;
  volume: number;
  muted: boolean;
  fitMode: "cover" | "blur";
  zoom: number;
  flipX: boolean;
  rotation: number;
  cameraMotion?: CameraMotionKey;
  transitionOut: MontageTransKey;
  demoColor1?: string;
  demoColor2?: string;
  demoLabel?: string;
};

export type TimedCaption = {
  id: string;
  startSec: number;
  endSec: number;
  text: string;
  style: CaptionStyleKey;
  anim?: CaptionAnimKey;
  posY: "top" | "center" | "bottom";
  scale: number;
};

type LutPreset = {
  id: MontageLutKey;
  labelAr: string;
  labelEn: string;
  filter: string;
  tint: string;
  badge: string;
};

const LUT_PRESETS: LutPreset[] = [
  { id: "original", labelAr: "أصلي نقي", labelEn: "Original", filter: "none", tint: "rgba(0,0,0,0)", badge: "⚪" },
  {
    id: "tealOrange",
    labelAr: "هوليوود Teal",
    labelEn: "Teal & Orange",
    filter: "contrast(1.18) saturate(1.25)",
    tint: "rgba(14,116,144,0.16)",
    badge: "🎬",
  },
  {
    id: "golden",
    labelAr: "ذهبي فاخر",
    labelEn: "Golden Hour",
    filter: "contrast(1.1) saturate(1.3) sepia(0.24)",
    tint: "rgba(245,158,11,0.14)",
    badge: "✨",
  },
  {
    id: "cinema",
    labelAr: "سينما داكنة",
    labelEn: "Moody Cinema",
    filter: "contrast(1.28) brightness(0.9) saturate(0.85)",
    tint: "rgba(15,23,42,0.22)",
    badge: "🎥",
  },
  {
    id: "cyber",
    labelAr: "سايبر نيون",
    labelEn: "Cyber Neon",
    filter: "contrast(1.25) saturate(1.55) hue-rotate(-14deg)",
    tint: "rgba(168,85,247,0.16)",
    badge: "⚡",
  },
  {
    id: "vintage",
    labelAr: "فيلم 35mm",
    labelEn: "Vintage 35mm",
    filter: "contrast(1.06) sepia(0.36) saturate(0.9)",
    tint: "rgba(180,83,9,0.12)",
    badge: "🎞️",
  },
  {
    id: "noir",
    labelAr: "أبيض وأسود فخم",
    labelEn: "Luxury Noir",
    filter: "grayscale(1) contrast(1.35) brightness(0.95)",
    tint: "rgba(0,0,0,0.08)",
    badge: "🖤",
  },
  {
    id: "vivid",
    labelAr: "ألوان فايرال",
    labelEn: "Vivid Viral",
    filter: "contrast(1.15) saturate(1.48) brightness(1.05)",
    tint: "rgba(0,0,0,0)",
    badge: "🔥",
  },
];

const TRANSITIONS: { id: MontageTransKey; labelAr: string; labelEn: string; icon: string }[] = [
  { id: "cut", labelAr: "قطع حاد", labelEn: "Hard Cut", icon: "✂️" },
  { id: "zoom", labelAr: "زووم إن خاطف", labelEn: "Zoom In Punch", icon: "💥" },
  { id: "zoomOut", labelAr: "زووم آوت سينمائي", labelEn: "Zoom Out Spin", icon: "🔎" },
  { id: "spinZoom", labelAr: "دوران زووم CapCut", labelEn: "Spin Zoom", icon: "🌀" },
  { id: "whip", labelAr: "ويب بان سريع", labelEn: "Whip Pan", icon: "💨" },
  { id: "lightLeak", labelAr: "وميض سينمائي", labelEn: "Light Leak", icon: "🌅" },
  { id: "shutter", labelAr: "شاتر كاميرا", labelEn: "Cinema Shutter", icon: "📷" },
  { id: "circleReveal", labelAr: "كشف دائري", labelEn: "Iris Reveal", icon: "⭕" },
  { id: "flash", labelAr: "فلاش أبيض", labelEn: "White Flash", icon: "⚡" },
  { id: "glitch", labelAr: "جليتش رقمي", labelEn: "RGB Glitch", icon: "📺" },
  { id: "slide", labelAr: "انزلاق جانبي", labelEn: "Slide Push", icon: "➡️" },
  { id: "dissolve", labelAr: "تلاشي ناعم", labelEn: "Dissolve", icon: "🌫️" },
];

const SPEED_OPTIONS = [0.5, 0.75, 1, 1.25, 1.5, 2];

const VOICE_OPTIONS = [
  { id: "Fenrir", labelAr: "شاب حماسي (Fenrir)", labelEn: "Energetic Male (Fenrir)" },
  { id: "Charon", labelAr: "رجل فخم (Charon)", labelEn: "Luxury Deep Male (Charon)" },
  { id: "Puck", labelAr: "شاب شبابي (Puck)", labelEn: "Youthful Male (Puck)" },
  { id: "Zephyr", labelAr: "بنت حماسية (Zephyr)", labelEn: "Upbeat Female (Zephyr)" },
  { id: "Kore", labelAr: "بنت واثقة (Kore)", labelEn: "Confident Female (Kore)" },
  { id: "Sulafat", labelAr: "بنت ناعمة (Sulafat)", labelEn: "Warm Female (Sulafat)" },
];

function getClipEffectiveDuration(c: MontageClip): number {
  const raw = Math.max(0.4, c.trimEnd - c.trimStart);
  const spd = Math.max(0.25, c.speed || 1);
  return Math.max(0.4, raw / spd);
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function drawRoundedRect(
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

function wrapTextLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number, maxLines: number): string[] {
  const words = (text || "").trim().split(/\s+/);
  const lines: string[] = [];
  let cur = "";
  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    const test = cur ? `${cur} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && cur) {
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

// Pure-JS ISO BMFF MP4 Duration Patcher (guarantees TikTok/Reels/Shorts accept duration > 3s)
async function patchMp4Duration(blob: Blob, durationSec: number): Promise<Blob> {
  try {
    if (!blob.type.includes("mp4")) return blob;
    const buf = await blob.arrayBuffer();
    const bytes = new Uint8Array(buf);
    const view = new DataView(buf);
    const len = bytes.length;
    const safeDur = Math.max(3.5, durationSec);

    const readType = (offset: number) =>
      String.fromCharCode(bytes[offset], bytes[offset + 1], bytes[offset + 2], bytes[offset + 3]);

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
          } else if (ver === 1 && pos + 40 <= boxEnd) {
            const ts = view.getUint32(pos + 28, false) || 1000;
            const total = Math.round(safeDur * ts);
            view.setUint32(pos + 32, Math.floor(total / 4294967296), false);
            view.setUint32(pos + 36, total >>> 0, false);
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

// Pure Procedural Transition SFX (ZERO MUSIC!)
function triggerMontageSfx(
  ctx: AudioContext,
  dest: AudioNode,
  when: number,
  trans: MontageTransKey
) {
  try {
    if (trans === "cut") return;
    if (trans === "glitch") {
      // Digital RGB Glitch Burst
      const osc = ctx.createOscillator();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(190, when);
      osc.frequency.setValueAtTime(920, when + 0.04);
      osc.frequency.setValueAtTime(310, when + 0.09);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, when);
      g.gain.linearRampToValueAtTime(0.16, when + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, when + 0.16);
      osc.connect(g);
      g.connect(dest);
      osc.start(when);
      osc.stop(when + 0.18);
      return;
    }
    if (trans === "flash") {
      // Camera Shutter / Bright Flash Snap
      const osc = ctx.createOscillator();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(1400, when);
      osc.frequency.exponentialRampToValueAtTime(280, when + 0.12);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, when);
      g.gain.linearRampToValueAtTime(0.22, when + 0.01);
      g.gain.exponentialRampToValueAtTime(0.001, when + 0.14);
      osc.connect(g);
      g.connect(dest);
      osc.start(when);
      osc.stop(when + 0.16);
      return;
    }
    // Whoosh + Sub-Slam for whip / zoom / slide / dissolve
    const dur = 0.26;
    const count = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, count, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < count; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.sin((i / count) * Math.PI);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    const flt = ctx.createBiquadFilter();
    flt.type = "bandpass";
    flt.frequency.setValueAtTime(350, when);
    flt.frequency.exponentialRampToValueAtTime(2400, when + dur * 0.5);
    flt.frequency.exponentialRampToValueAtTime(420, when + dur);
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.001, when);
    ng.gain.linearRampToValueAtTime(0.24, when + 0.07);
    ng.gain.exponentialRampToValueAtTime(0.001, when + dur);
    noise.connect(flt);
    flt.connect(ng);
    ng.connect(dest);
    noise.start(when);
    noise.stop(when + dur + 0.02);

    if (trans === "zoom" || trans === "whip") {
      const sub = ctx.createOscillator();
      sub.type = "sine";
      sub.frequency.setValueAtTime(135, when);
      sub.frequency.exponentialRampToValueAtTime(38, when + 0.22);
      const sg = ctx.createGain();
      sg.gain.setValueAtTime(0.001, when);
      sg.gain.linearRampToValueAtTime(0.3, when + 0.02);
      sg.gain.exponentialRampToValueAtTime(0.001, when + 0.25);
      sub.connect(sg);
      sg.connect(dest);
      sub.start(when);
      sub.stop(when + 0.27);
    }
  } catch {
    // Ignore Web Audio edge cases
  }
}

function makeDemoClips(isEn: boolean): MontageClip[] {
  return [
    {
      id: "demo-1",
      name: isEn ? "Scene 1 • Hook" : "لقطة 1 • خطف الانتباه",
      kind: "demo",
      url: "",
      sourceDuration: 3.5,
      trimStart: 0,
      trimEnd: 3.5,
      speed: 1,
      volume: 1,
      muted: false,
      fitMode: "cover",
      zoom: 1,
      flipX: false,
      rotation: 0,
      transitionOut: "whip",
      demoColor1: "#0f172a",
      demoColor2: "#4f46e5",
      demoLabel: isEn ? "UPLOAD YOUR CLIPS" : "ارفع فيديوهاتك وصورك هنا",
    },
    {
      id: "demo-2",
      name: isEn ? "Scene 2 • Action" : "لقطة 2 • الحركة والقص",
      kind: "demo",
      url: "",
      sourceDuration: 3.5,
      trimStart: 0,
      trimEnd: 3.5,
      speed: 1,
      volume: 1,
      muted: false,
      fitMode: "cover",
      zoom: 1,
      flipX: false,
      rotation: 0,
      transitionOut: "zoom",
      demoColor1: "#1e1b4b",
      demoColor2: "#0891b2",
      demoLabel: isEn ? "PRO LUTS & TRANSITIONS" : "ألوان هوليوود + انتقالات سينمائية",
    },
    {
      id: "demo-3",
      name: isEn ? "Scene 3 • Finale" : "لقطة 3 • الختام الناري",
      kind: "demo",
      url: "",
      sourceDuration: 3.5,
      trimStart: 0,
      trimEnd: 3.5,
      speed: 1,
      volume: 1,
      muted: false,
      fitMode: "cover",
      zoom: 1,
      flipX: false,
      rotation: 0,
      transitionOut: "cut",
      demoColor1: "#1c1917",
      demoColor2: "#d97706",
      demoLabel: isEn ? "EXPORT FULL HD 1080P" : "تصدير 1080p بدون موسيقى",
    },
  ];
}

type Props = {
  isEn: boolean;
  adLang: "ar" | "en";
  dialect: string;
  defaultTopic?: string;
  defaultBrandLogo?: string | null;
};

export default function CinemaMontageStudio({
  isEn,
  adLang,
  dialect,
  defaultTopic,
  defaultBrandLogo,
}: Props) {
  const [clips, setClips] = useState<MontageClip[]>(() => makeDemoClips(isEn));
  const [activeClipIdx, setActiveClipIdx] = useState(0);
  const [dockTab, setDockTab] = useState<DockTabKey>("clips");
  const [ratio, setRatio] = useState<MontageRatioKey>("9:16");
  const [quality, setQuality] = useState<"720p" | "1080p">("720p");

  // Playback state
  const [isPlaying, setIsPlaying] = useState(false);
  const [playheadSec, setPlayheadSec] = useState(0);
  const playheadRef = useRef(0);
  const lastRafRef = useRef(0);
  // V70 Live Preview Cinema SFX Refs (ZERO MUSIC)
  const previewAudioCtxRef = useRef<AudioContext | null>(null);
  const lastSfxClipIdxRef = useRef<number>(-1);
  const lastSfxCapIdRef = useRef<string>("");
  const activeVideoKeyRef = useRef<string>("");

  // Color Grading LUT + Sliders
  const [lutKey, setLutKey] = useState<MontageLutKey>("tealOrange");
  // V69 Montage Pro Master Suite states
  const [v69Lut, setV69Lut] = useState<MontageLutKeyV69>("natural");
  const [viralSticker, setViralSticker] = useState<MontageStickerKeyV69>("none");
  const [showRetentionBar, setShowRetentionBar] = useState<boolean>(true);
  const [vfxOverlay, setVfxOverlay] = useState<MontageVfxKey>("goldDust");
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(105);
  const [saturation, setSaturation] = useState(110);
  const [vignette, setVignette] = useState(25);
  const [cinemaBars, setCinemaBars] = useState(false);

  // Timed Captions & AI Montage Director
  const [captions, setCaptions] = useState<TimedCaption[]>([
    {
      id: "cap-1",
      startSec: 0.2,
      endSec: 3.3,
      text: isEn ? "PRO CINEMA MONTAGE" : "مونتاج سينمائي احترافي 🔥",
      style: "hormozi",
      posY: "bottom",
      scale: 1,
    },
    {
      id: "cap-2",
      startSec: 3.6,
      endSec: 6.8,
      text: isEn ? "FAST CUTS • ZERO MUSIC" : "قص سريع + ألوان هوليوود 🎬",
      style: "gold",
      posY: "bottom",
      scale: 1,
    },
  ]);
  const [activeCapIdx, setActiveCapIdx] = useState(0);
  const [aiTopic, setAiTopic] = useState(defaultTopic || (isEn ? "My Viral Video" : "فيديو إعلاني احترافي"));
  const [aiLoading, setAiLoading] = useState(false);
  const [aiMsg, setAiMsg] = useState("");

  // Zero-Music Audio: SFX + Gemini Human Voiceover + Live Mic Recorder
  const [sfxEnabled, setSfxEnabled] = useState(true);
  const [voScript, setVoScript] = useState("");
  const [voVoice, setVoVoice] = useState("Fenrir");
  const [voEnabled, setVoEnabled] = useState(false);
  const [voLoading, setVoLoading] = useState(false);
  const [voUrl, setVoUrl] = useState<string | null>(null);
  const voBufRef = useRef<ArrayBuffer | null>(null);

  // Live Mic Recorder
  const [micRecording, setMicRecording] = useState(false);
  const micRecorderRef = useRef<MediaRecorder | null>(null);
  const micChunksRef = useRef<Blob[]>([]);

  // Branding & PiP Logo
  const [watermarkText, setWatermarkText] = useState("@wamda.studio");
  useEffect(() => {
    const kit = loadBrandKitV71();
    if (kit.channelHandle) setWatermarkText(kit.channelHandle);
  }, []);
  const [logoUrl, setLogoUrl] = useState<string | null>(defaultBrandLogo || null);
  const [logoCorner, setLogoCorner] = useState<"tr" | "tl" | "br" | "bl">("tr");
  const logoImgRef = useRef<HTMLImageElement | null>(null);

  // Export state
  const [exporting, setExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);
  const [exportedUrl, setExportedUrl] = useState<string | null>(null);
  const [exportedExt, setExportedExt] = useState<"mp4" | "webm">("mp4");
  const [statusMsg, setStatusMsg] = useState("");

  // Media element caches (ES5-safe Map usage: use forEach only)
  const videoMapRef = useRef<Map<string, HTMLVideoElement>>(new Map());
  const imageMapRef = useRef<Map<string, HTMLImageElement>>(new Map());
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Load Brand Logo
  useEffect(() => {
    if (!logoUrl) {
      logoImgRef.current = null;
      return;
    }
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      logoImgRef.current = img;
    };
    img.src = logoUrl;
  }, [logoUrl]);

  // Compute total timeline duration
  const getTimelineDuration = (list: MontageClip[]) => {
    let sum = 0;
    for (let i = 0; i < list.length; i++) {
      sum += getClipEffectiveDuration(list[i]);
    }
    return Math.max(1, sum);
  };

  const totalDuration = getTimelineDuration(clips);
  const safeClipIdx = Math.min(activeClipIdx, Math.max(0, clips.length - 1));
  const activeClip = clips[safeClipIdx] || clips[0];
  const safeCapIdx = Math.min(activeCapIdx, Math.max(0, captions.length - 1));
  const activeCaption = captions[safeCapIdx] || null;

  const getBaseDims = (r: MontageRatioKey): { w: number; h: number } => {
    if (r === "1:1") return { w: 720, h: 720 };
    if (r === "16:9") return { w: 1280, h: 720 };
    if (r === "4:5") return { w: 720, h: 900 };
    return { w: 720, h: 1280 };
  };

  // Upload Multiple Videos & Photos into the Timeline
  const handleAddMediaFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setStatusMsg(isEn ? "Importing clips to timeline..." : "جاري استيراد المقاطع للتيم لاين...");

    const added: MontageClip[] = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const url = URL.createObjectURL(file);
      const id = `clip-${Date.now()}-${i}`;
      const isVid = file.type.startsWith("video/");

      if (isVid) {
        const vid = document.createElement("video");
        vid.src = url;
        vid.playsInline = true;
        vid.muted = true;
        vid.preload = "auto";
        vid.crossOrigin = "anonymous";

        const dur = await new Promise<number>((resolve) => {
          const timer = setTimeout(() => resolve(5), 4000);
          vid.onloadedmetadata = () => {
            clearTimeout(timer);
            resolve(Number.isFinite(vid.duration) && vid.duration > 0.3 ? vid.duration : 5);
          };
          vid.onerror = () => {
            clearTimeout(timer);
            resolve(5);
          };
        });
        videoMapRef.current.set(id, vid);
        added.push({
          id,
          name: file.name.slice(0, 22),
          kind: "video",
          url,
          sourceDuration: dur,
          trimStart: 0,
          trimEnd: Math.min(dur, 15),
          speed: 1,
          volume: 1,
          muted: false,
          fitMode: "blur",
          zoom: 1,
          flipX: false,
          rotation: 0,
          transitionOut: "whip",
        });
      } else {
        const img = new Image();
        img.crossOrigin = "anonymous";
        await new Promise<void>((resolve) => {
          img.onload = () => resolve();
          img.onerror = () => resolve();
          img.src = url;
        });
        imageMapRef.current.set(id, img);
        added.push({
          id,
          name: file.name.slice(0, 22),
          kind: "image",
          url,
          thumbUrl: url,
          sourceDuration: 4,
          trimStart: 0,
          trimEnd: 4,
          speed: 1,
          volume: 0,
          muted: true,
          fitMode: "cover",
          zoom: 1,
          flipX: false,
          rotation: 0,
          transitionOut: "zoom",
        });
      }
    }

    setClips((prev) => {
      // Replace demo clips automatically when user uploads their first real media
      const hasOnlyDemo = prev.length > 0 && prev.every((c) => c.kind === "demo");
      const next = hasOnlyDemo ? added : [...prev, ...added];
      return next;
    });
    setActiveClipIdx(0);
    playheadRef.current = 0;
    setPlayheadSec(0);
    setStatusMsg(
      isEn
        ? `✅ Added ${added.length} clip(s) to your Cinema Timeline!`
        : `✅ تم إضافة ${added.length} مقطع بنجاح للتيم لاين!`
    );
    e.target.value = "";
  };

  // Draw a single clip onto canvas with Fit/Blur-BG, Zoom, Flip, Rotate, and Ken Burns
  const drawSingleClip = (
    ctx: CanvasRenderingContext2D,
    clip: MontageClip,
    W: number,
    H: number,
    localProgress: number
  ) => {
    if (clip.kind === "demo") {
      const grad = ctx.createLinearGradient(0, 0, W, H);
      grad.addColorStop(0, clip.demoColor1 || "#0f172a");
      grad.addColorStop(1, clip.demoColor2 || "#4f46e5");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      // Animated cinema grid & spotlight
      ctx.save();
      ctx.strokeStyle = "rgba(255,255,255,0.08)";
      ctx.lineWidth = 1;
      for (let x = 0; x < W; x += 64) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, H);
        ctx.stroke();
      }
      for (let y = 0; y < H; y += 64) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(W, y);
        ctx.stroke();
      }
      const pulse = 1 + 0.08 * localProgress;
      ctx.translate(W / 2, H / 2);
      ctx.scale(pulse, pulse);
      ctx.font = `900 ${Math.round(Math.min(W, H) * 0.055)}px "Cairo", "Inter", sans-serif`;
      ctx.fillStyle = "rgba(255,255,255,0.92)";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(clip.demoLabel || clip.name, 0, -18);
      ctx.font = `600 ${Math.round(Math.min(W, H) * 0.028)}px "Cairo", "Inter", sans-serif`;
      ctx.fillStyle = "rgba(255,255,255,0.6)";
      ctx.fillText(clip.name, 0, 32);
      ctx.restore();
      return;
    }

    const media: HTMLVideoElement | HTMLImageElement | undefined =
      clip.kind === "video"
        ? videoMapRef.current.get(clip.id)
        : imageMapRef.current.get(clip.id);

    if (!media) {
      ctx.fillStyle = "#090910";
      ctx.fillRect(0, 0, W, H);
      return;
    }

    const mw =
      clip.kind === "video"
        ? (media as HTMLVideoElement).videoWidth || 720
        : (media as HTMLImageElement).naturalWidth || 720;
    const mh =
      clip.kind === "video"
        ? (media as HTMLVideoElement).videoHeight || 1280
        : (media as HTMLImageElement).naturalHeight || 1280;

    if (clip.kind === "video" && (media as HTMLVideoElement).readyState < 2) {
      ctx.fillStyle = "#090910";
      ctx.fillRect(0, 0, W, H);
      return;
    }

    const cam = computeCameraMotionTransform(
      clip.cameraMotion || (clip.kind === "image" ? "zoomIn" : "none"),
      localProgress,
      W,
      H
    );
    const userZoom = (clip.zoom || 1) * cam.scale;

    // 1. Blur Background Fill if fitMode === "blur"
    if (clip.fitMode === "blur") {
      ctx.save();
      ctx.filter = "blur(24px) brightness(0.55)";
      const coverScale = Math.max(W / mw, H / mh) * 1.12;
      const bw = mw * coverScale;
      const bh = mh * coverScale;
      ctx.drawImage(media, (W - bw) / 2, (H - bh) / 2, bw, bh);
      ctx.restore();
    } else {
      ctx.fillStyle = "#000000";
      ctx.fillRect(0, 0, W, H);
    }

    // 2. Foreground Crisp Media with V64 Camera Zoom/Pan/Handheld Transform
    ctx.save();
    ctx.translate(W / 2 + cam.tx, H / 2 + cam.ty);
    if (clip.rotation || cam.rotRad) ctx.rotate(((clip.rotation || 0) * Math.PI) / 180 + cam.rotRad);
    if (clip.flipX) ctx.scale(-1, 1);

    const baseScale =
      clip.fitMode === "blur"
        ? Math.min(W / mw, H / mh) * 0.94
        : Math.max(W / mw, H / mh);
    const finalScale = baseScale * userZoom;
    const dw = mw * finalScale;
    const dh = mh * finalScale;
    ctx.drawImage(media, -dw / 2, -dh / 2, dw, dh);
    ctx.restore();
  };

  // Core NLE Compositor Renderer (LUTs, 7 Transitions, Vignette, 2.39:1 Bars, Timed Captions, PiP Logo)
  const renderMontageFrame = (
    ctx: CanvasRenderingContext2D,
    W: number,
    H: number,
    timeSec: number,
    clipList: MontageClip[],
    isExportPass: boolean
  ) => {
    const tot = getTimelineDuration(clipList);
    const t = Math.max(0, Math.min(tot - 0.001, timeSec));

    let acc = 0;
    let cIdx = 0;
    let localT = 0;
    let cDur = 1;
    for (let i = 0; i < clipList.length; i++) {
      const d = getClipEffectiveDuration(clipList[i]);
      if (t <= acc + d || i === clipList.length - 1) {
        cIdx = i;
        localT = Math.max(0, t - acc);
        cDur = d;
        break;
      }
      acc += d;
    }

    const clip = clipList[cIdx] || clipList[0];
    const nextClip = clipList[cIdx + 1] || null;
    const localP = clamp01(localT / cDur);

    // Sync HTMLVideoElement playback time
    if (clip && clip.kind === "video") {
      const vid = videoMapRef.current.get(clip.id);
      if (vid) {
        const desired = clip.trimStart + localT * (clip.speed || 1);
        const key = `${clip.id}-${cIdx}`;
        if (isExportPass || !isPlaying) {
          if (Math.abs(vid.currentTime - desired) > 0.08) {
            try {
              vid.currentTime = Math.min(Math.max(0, desired), Math.max(0.1, vid.duration - 0.05));
            } catch {
              // ignore seek error
            }
          }
        } else {
          if (activeVideoKeyRef.current !== key || Math.abs(vid.currentTime - desired) > 0.35) {
            activeVideoKeyRef.current = key;
            try {
              vid.currentTime = Math.min(Math.max(0, desired), Math.max(0.1, vid.duration - 0.05));
            } catch {
              // ignore
            }
          }
          vid.playbackRate = clip.speed || 1;
          vid.muted = clip.muted;
          if (vid.paused) {
            vid.play().catch(() => {});
          }
        }
      }
    }

    // Build Color Grading Filter String
    const lut = LUT_PRESETS.find((l) => l.id === lutKey) || LUT_PRESETS[0];
    const userFilter = `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturation}%)`;
    const combinedFilter = lut.filter === "none" ? userFilter : `${lut.filter} ${userFilter}`;

    ctx.save();
    ctx.clearRect(0, 0, W, H);
    ctx.filter = combinedFilter;

    // Transition window (last 0.45s of clip when there is a next clip)
    const transDur = 0.45;
    const rem = cDur - localT;
    const inTrans = Boolean(nextClip && clip.transitionOut !== "cut" && rem < transDur);
    const rawTp = inTrans ? clamp01(1 - rem / transDur) : 0;
    const tp = easeInOutCubic(rawTp);

    if (!inTrans || !nextClip) {
      drawSingleClip(ctx, clip, W, H, localP);
    } else {
      const tr = clip.transitionOut;
      if (tr === "dissolve") {
        drawSingleClip(ctx, clip, W, H, localP);
        ctx.save();
        ctx.globalAlpha = tp;
        drawSingleClip(ctx, nextClip, W, H, 0);
        ctx.restore();
      } else if (tr === "zoom") {
        ctx.save();
        ctx.translate(W / 2, H / 2);
        const s = 1 + tp * 0.72;
        ctx.scale(s, s);
        ctx.translate(-W / 2, -H / 2);
        ctx.globalAlpha = 1 - tp;
        drawSingleClip(ctx, clip, W, H, localP);
        ctx.restore();
        ctx.save();
        ctx.translate(W / 2, H / 2);
        const s2 = 0.72 + tp * 0.28;
        ctx.scale(s2, s2);
        ctx.translate(-W / 2, -H / 2);
        ctx.globalAlpha = tp;
        drawSingleClip(ctx, nextClip, W, H, 0);
        ctx.restore();
      } else if (tr === "zoomOut") {
        ctx.save();
        ctx.translate(W / 2, H / 2);
        const s = 1 - tp * 0.35;
        ctx.scale(s, s);
        ctx.translate(-W / 2, -H / 2);
        ctx.globalAlpha = 1 - tp;
        drawSingleClip(ctx, clip, W, H, localP);
        ctx.restore();
        ctx.save();
        ctx.translate(W / 2, H / 2);
        const s2 = 1.48 - tp * 0.48;
        ctx.scale(s2, s2);
        ctx.translate(-W / 2, -H / 2);
        ctx.globalAlpha = tp;
        drawSingleClip(ctx, nextClip, W, H, 0);
        ctx.restore();
      } else if (tr === "spinZoom") {
        ctx.save();
        ctx.translate(W / 2, H / 2);
        ctx.rotate(tp * 0.55);
        ctx.scale(1 + tp * 0.65, 1 + tp * 0.65);
        ctx.translate(-W / 2, -H / 2);
        ctx.globalAlpha = 1 - tp;
        drawSingleClip(ctx, clip, W, H, localP);
        ctx.restore();
        ctx.save();
        ctx.translate(W / 2, H / 2);
        ctx.rotate((tp - 1) * 0.55);
        ctx.scale(1.45 - tp * 0.45, 1.45 - tp * 0.45);
        ctx.translate(-W / 2, -H / 2);
        ctx.globalAlpha = tp;
        drawSingleClip(ctx, nextClip, W, H, 0);
        ctx.restore();
      } else if (tr === "lightLeak") {
        drawSingleClip(ctx, tp < 0.5 ? clip : nextClip, W, H, tp < 0.5 ? localP : 0);
        const leakA = 1 - Math.abs(tp - 0.5) * 2;
        ctx.save();
        ctx.filter = "none";
        const lg = ctx.createLinearGradient(0, 0, W, H);
        lg.addColorStop(0, `rgba(251, 146, 60, ${(leakA * 0.92).toFixed(2)})`);
        lg.addColorStop(0.5, `rgba(253, 224, 71, ${(leakA * 0.85).toFixed(2)})`);
        lg.addColorStop(1, `rgba(244, 63, 94, ${(leakA * 0.7).toFixed(2)})`);
        ctx.fillStyle = lg;
        ctx.fillRect(0, 0, W, H);
        ctx.restore();
      } else if (tr === "shutter") {
        drawSingleClip(ctx, tp < 0.5 ? clip : nextClip, W, H, tp < 0.5 ? localP : 0);
        const closeP = 1 - Math.abs(tp - 0.5) * 2;
        const bladeH = (H / 2) * closeP;
        ctx.save();
        ctx.filter = "none";
        ctx.fillStyle = "#05070e";
        ctx.fillRect(0, 0, W, bladeH);
        ctx.fillRect(0, H - bladeH, W, bladeH);
        ctx.restore();
      } else if (tr === "circleReveal") {
        drawSingleClip(ctx, clip, W, H, localP);
        ctx.save();
        ctx.beginPath();
        ctx.arc(W / 2, H / 2, Math.hypot(W, H) * 0.65 * tp, 0, Math.PI * 2);
        ctx.clip();
        drawSingleClip(ctx, nextClip, W, H, 0);
        ctx.restore();
      } else if (tr === "whip" || tr === "slide") {
        const offset = W * tp;
        ctx.save();
        ctx.translate(-offset, 0);
        drawSingleClip(ctx, clip, W, H, localP);
        ctx.restore();
        ctx.save();
        ctx.translate(W - offset, 0);
        drawSingleClip(ctx, nextClip, W, H, 0);
        ctx.restore();
      } else if (tr === "flash") {
        if (tp < 0.5) {
          drawSingleClip(ctx, clip, W, H, localP);
        } else {
          drawSingleClip(ctx, nextClip, W, H, 0);
        }
        const flashAlpha = 1 - Math.abs(tp - 0.5) * 2;
        ctx.save();
        ctx.filter = "none";
        ctx.fillStyle = `rgba(255,255,255,${flashAlpha.toFixed(2)})`;
        ctx.fillRect(0, 0, W, H);
        ctx.restore();
      } else if (tr === "glitch") {
        drawSingleClip(ctx, tp < 0.5 ? clip : nextClip, W, H, tp < 0.5 ? localP : 0);
        ctx.save();
        ctx.filter = "none";
        for (let b = 0; b < 7; b++) {
          const gy = ((b * 173 + tp * 900) % H);
          const gh = 14 + (b % 4) * 16;
          ctx.fillStyle = b % 2 === 0 ? "rgba(0,245,212,0.38)" : "rgba(247,37,133,0.38)";
          ctx.fillRect(0, gy, W, gh);
        }
        ctx.restore();
      }
    }

    ctx.filter = "none";

    // LUT Color Tint Overlay
    if (lut.tint !== "rgba(0,0,0,0)") {
      ctx.fillStyle = lut.tint;
      ctx.fillRect(0, 0, W, H);
    }

    // V64 Live Cinema VFX Overlay (Gold Dust, Light Leaks, 35mm Grain, Neon Frame, VHS)
    drawMontageVfxOverlay(ctx, W, H, t, vfxOverlay);
    // V69 Pro Hollywood Color Wash LUT
    drawLutColorWashV69(ctx, W, H, v69Lut);

    // Cinema Vignette
    if (vignette > 0) {
      const vig = ctx.createRadialGradient(
        W / 2,
        H / 2,
        Math.min(W, H) * 0.28,
        W / 2,
        H / 2,
        Math.max(W, H) * 0.72
      );
      vig.addColorStop(0, "rgba(0,0,0,0)");
      vig.addColorStop(1, `rgba(0,0,0,${(vignette / 100) * 0.85})`);
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, W, H);
    }

    // 2.39:1 Hollywood Cinema Letterbox Bars
    if (cinemaBars) {
      const barH = Math.round(H * 0.1);
      ctx.fillStyle = "#000000";
      ctx.fillRect(0, 0, W, barH);
      ctx.fillRect(0, H - barH, W, barH);
    }

    // V69 Animated Viral Hook Sticker & Top Watch-Time Retention Progress Bar
    drawAnimatedViralStickerV69(ctx, W, H, t, viralSticker, isEn);
    if (showRetentionBar) {
      const durAll = getTimelineDuration(clipList);
      drawMontageProgressBarV69(ctx, W, durAll > 0 ? t / durAll : 0);
    }

    // PiP Brand Logo & @Handle Watermark
    const pad = Math.round(Math.min(W, H) * 0.045);
    const barOffset = cinemaBars ? Math.round(H * 0.1) : 0;
    if (logoImgRef.current) {
      const lSize = Math.round(Math.min(W, H) * 0.095);
      const lx = logoCorner === "tl" || logoCorner === "bl" ? pad : W - pad - lSize;
      const ly =
        logoCorner === "tl" || logoCorner === "tr"
          ? pad + barOffset
          : H - pad - barOffset - lSize;
      ctx.save();
      drawRoundedRect(ctx, lx, ly, lSize, lSize, 14);
      ctx.clip();
      ctx.drawImage(logoImgRef.current, lx, ly, lSize, lSize);
      ctx.restore();
    }
    if (watermarkText.trim()) {
      ctx.save();
      ctx.font = `700 ${Math.round(Math.min(W, H) * 0.026)}px "Cairo", "Inter", sans-serif`;
      ctx.fillStyle = "rgba(255,255,255,0.72)";
      ctx.shadowColor = "rgba(0,0,0,0.8)";
      ctx.shadowBlur = 8;
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.fillText(watermarkText.trim().slice(0, 26), pad, pad + barOffset + 8);
      ctx.restore();
    }

    // V64 World-Class Kinetic Captions / Viral Subtitles (Karaoke, Typewriter, Bounce, SlideUp, ZoomBurst, Glow)
    for (let ci = 0; ci < captions.length; ci++) {
      const cap = captions[ci];
      if (t >= cap.startSec && t <= cap.endSec && cap.text.trim()) {
        drawKineticMontageCaptionV64({
          ctx,
          W,
          H,
          barOffset,
          timeSec: t,
          cap,
        });
      }
    }

    ctx.restore();
  };

  // Real-Time Live Monitor Loop
  useEffect(() => {
    let rafId = 0;
    const tick = (now: number) => {
      const canvas = canvasRef.current;
      if (canvas) {
        const dims = getBaseDims(ratio);
        if (canvas.width !== dims.w || canvas.height !== dims.h) {
          canvas.width = dims.w;
          canvas.height = dims.h;
        }
        const ctx = canvas.getContext("2d");
        if (ctx) {
          if (isPlaying && !exporting) {
            if (lastRafRef.current > 0) {
              const dt = Math.min(0.1, (now - lastRafRef.current) / 1000);
              playheadRef.current += dt;
              if (playheadRef.current >= totalDuration) {
                playheadRef.current = 0;
              }
            }
            lastRafRef.current = now;
            setPlayheadSec(playheadRef.current);

            // V70 Live Preview Cinema SFX (Whoosh/Shutter on clip cuts + Pop on captions — ZERO MUSIC)
            if (sfxEnabled) {
              try {
                if (!previewAudioCtxRef.current && typeof window !== "undefined") {
                  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
                  if (AudioCtx) previewAudioCtxRef.current = new AudioCtx();
                }
                const pCtx = previewAudioCtxRef.current;
                if (pCtx && pCtx.state === "suspended") {
                  pCtx.resume().catch(() => {});
                }
                if (pCtx && pCtx.state === "running") {
                  let accT = 0;
                  let curIdx = 0;
                  for (let ci = 0; ci < clips.length; ci++) {
                    const cd = getClipEffectiveDuration(clips[ci]);
                    if (playheadRef.current <= accT + cd || ci === clips.length - 1) {
                      curIdx = ci;
                      break;
                    }
                    accT += cd;
                  }
                  if (lastSfxClipIdxRef.current !== -1 && curIdx !== lastSfxClipIdxRef.current) {
                    const prevClip = clips[lastSfxClipIdxRef.current];
                    const tr = prevClip ? prevClip.transitionOut : "whip";
                    if (tr !== "cut") {
                      playCinemaSfxV70(pCtx, pCtx.destination, pCtx.currentTime, transitionToSfxKindV70(tr), 0.75);
                    }
                  }
                  lastSfxClipIdxRef.current = curIdx;

                  let activeCapId = "";
                  for (let ki = 0; ki < captions.length; ki++) {
                    const cp = captions[ki];
                    if (playheadRef.current >= cp.startSec && playheadRef.current <= cp.endSec && cp.text.trim()) {
                      activeCapId = cp.id;
                      break;
                    }
                  }
                  if (activeCapId && activeCapId !== lastSfxCapIdRef.current) {
                    playCinemaSfxV70(pCtx, pCtx.destination, pCtx.currentTime, "pop", 0.65);
                  }
                  lastSfxCapIdRef.current = activeCapId;
                }
              } catch {
                // Ignore live preview SFX errors
              }
            }
          } else {
            lastRafRef.current = 0;
            // Pause all cached video elements when paused
            if (!exporting) {
              videoMapRef.current.forEach((v) => {
                if (!v.paused) v.pause();
              });
            }
          }
          renderMontageFrame(ctx, dims.w, dims.h, playheadRef.current, clips, false);
        }
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  });

  // Update active clip field
  const updateClip = <K extends keyof MontageClip>(field: K, value: MontageClip[K]) => {
    setClips((prev) =>
      prev.map((c, idx) => (idx === safeClipIdx ? { ...c, [field]: value } : c))
    );
  };

  // SPLIT CLIP AT PLAYHEAD (True NLE Blade Tool!)
  const splitClipAtPlayhead = () => {
    let acc = 0;
    for (let i = 0; i < clips.length; i++) {
      const c = clips[i];
      const dur = getClipEffectiveDuration(c);
      if (playheadRef.current > acc + 0.35 && playheadRef.current < acc + dur - 0.35) {
        const localT = playheadRef.current - acc;
        const splitSrcTime = c.trimStart + localT * (c.speed || 1);
        const leftClip: MontageClip = {
          ...c,
          trimEnd: Number(splitSrcTime.toFixed(2)),
        };
        const rightId = `clip-${Date.now()}-split`;
        const rightClip: MontageClip = {
          ...c,
          id: rightId,
          name: `${c.name} (2)`,
          trimStart: Number(splitSrcTime.toFixed(2)),
        };
        // Share underlying media reference for split clip
        if (c.kind === "video") {
          const origVid = videoMapRef.current.get(c.id);
          if (origVid) {
            const cloneVid = document.createElement("video");
            cloneVid.src = c.url;
            cloneVid.playsInline = true;
            cloneVid.muted = true;
            cloneVid.preload = "auto";
            cloneVid.crossOrigin = "anonymous";
            videoMapRef.current.set(rightId, cloneVid);
          }
        } else if (c.kind === "image") {
          const origImg = imageMapRef.current.get(c.id);
          if (origImg) imageMapRef.current.set(rightId, origImg);
        }
        const next = [...clips];
        next.splice(i, 1, leftClip, rightClip);
        setClips(next);
        setActiveClipIdx(i + 1);
        setStatusMsg(isEn ? "✂️ Clip split cleanly at playhead!" : "✂️ تم قص المقطع بنجاح من مكان المؤشر!");
        return;
      }
      acc += dur;
    }
    setStatusMsg(
      isEn
        ? "Move playhead inside a clip (away from edges) to split."
        : "حرّك المؤشر لمنتصف أي مقطع واضغط قص."
    );
  };

  const duplicateClip = () => {
    if (!activeClip) return;
    const newId = `clip-${Date.now()}-dup`;
    const copy: MontageClip = { ...activeClip, id: newId, name: `${activeClip.name} (Copy)` };
    if (activeClip.kind === "video") {
      const cloneVid = document.createElement("video");
      cloneVid.src = activeClip.url;
      cloneVid.playsInline = true;
      cloneVid.muted = true;
      cloneVid.preload = "auto";
      cloneVid.crossOrigin = "anonymous";
      videoMapRef.current.set(newId, cloneVid);
    } else if (activeClip.kind === "image") {
      const origImg = imageMapRef.current.get(activeClip.id);
      if (origImg) imageMapRef.current.set(newId, origImg);
    }
    const next = [...clips];
    next.splice(safeClipIdx + 1, 0, copy);
    setClips(next);
    setActiveClipIdx(safeClipIdx + 1);
  };

  const moveClip = (dir: -1 | 1) => {
    const target = safeClipIdx + dir;
    if (target < 0 || target >= clips.length) return;
    const next = [...clips];
    const tmp = next[safeClipIdx];
    next[safeClipIdx] = next[target];
    next[target] = tmp;
    setClips(next);
    setActiveClipIdx(target);
  };

  const deleteClip = () => {
    if (clips.length <= 1) return;
    const next = clips.filter((_, idx) => idx !== safeClipIdx);
    setClips(next);
    setActiveClipIdx(Math.max(0, safeClipIdx - 1));
  };

  // V69: 1-Tap Pro Studio Template Applicator
  const applyStudioTemplateV69 = (tpl: MontageStudioTemplateV69) => {
    setV69Lut(tpl.lutWash);
    setVfxOverlay(tpl.vfx);
    setCinemaBars(tpl.cinemaBars);
    setViralSticker(tpl.sticker);
    setShowRetentionBar(tpl.retentionBar);
    setBrightness(tpl.brightness);
    setContrast(tpl.contrast);
    setSaturation(tpl.saturation);
    setVignette(tpl.vignette);
    setClips((prev) =>
      prev.map((c) => ({
        ...c,
        cameraMotion: tpl.cameraMotion,
        transitionOut: tpl.transitionOut,
      }))
    );
    setStatusMsg(
      isEn
        ? `🎬 Applied "${tpl.en}" studio preset to all clips!`
        : `🎬 تم تطبيق قالب "${tpl.ar}" الاحترافي على كل المقاطع بضغطة واحدة!`
    );
  };

  // V69: Reverse Clips Order
  const reverseClipsOrder = () => {
    if (clips.length <= 1) return;
    setClips((prev) => [...prev].reverse());
    setActiveClipIdx(0);
    setStatusMsg(isEn ? "🔄 Clips order reversed!" : "🔄 تم عكس ترتيب المقاطع بنجاح!");
  };

  // V69: Auto-Sync Captions Evenly Across Timeline
  const autoSyncCaptionsToTimeline = () => {
    if (captions.length === 0 || totalDuration <= 0.5) return;
    const slice = totalDuration / captions.length;
    setCaptions((prev) =>
      prev.map((cap, idx) => ({
        ...cap,
        startSec: Number((idx * slice).toFixed(2)),
        endSec: Number(Math.min(totalDuration, (idx + 1) * slice - 0.05).toFixed(2)),
      }))
    );
    setStatusMsg(
      isEn
        ? "⚡ Auto-synced all captions cleanly across the timeline!"
        : "⚡ تم توزيع ومزامنة كل الكابشن تلقائياً على طول الفيديو!"
    );
  };

  // V70: 1-TAP FULL AI AUTO-MONTAGE MAGIC (Auto-Split + Captions + Zoom In/Out + Colors + VFX + Cinema SFX — ZERO MUSIC)
  const runAiMontageDirector = async () => {
    setAiLoading(true);
    setAiMsg("");
    try {
      // Step 1: Smart Auto-Split if user uploaded 1 long clip (>= 6.5s) so it gets real Zoom In/Out cuts & SFX!
      let workingClips = [...clips];
      if (workingClips.length === 1) {
        const single = workingClips[0];
        const effDur = getClipEffectiveDuration(single);
        if (effDur >= 6.5) {
          const segCount = Math.min(5, Math.max(3, Math.round(effDur / 3.8)));
          const srcSpan = single.trimEnd - single.trimStart;
          const segSrcDur = srcSpan / segCount;
          const splitList: MontageClip[] = [];
          for (let si = 0; si < segCount; si++) {
            const segId = si === 0 ? single.id : `clip-${Date.now()}-auto-${si}`;
            const segStart = Number((single.trimStart + si * segSrcDur).toFixed(2));
            const segEnd = Number((single.trimStart + (si + 1) * segSrcDur).toFixed(2));
            if (si > 0) {
              if (single.kind === "video") {
                const cloneVid = document.createElement("video");
                cloneVid.src = single.url;
                cloneVid.playsInline = true;
                cloneVid.muted = true;
                cloneVid.preload = "auto";
                cloneVid.crossOrigin = "anonymous";
                videoMapRef.current.set(segId, cloneVid);
              } else if (single.kind === "image") {
                const origImg = imageMapRef.current.get(single.id);
                if (origImg) imageMapRef.current.set(segId, origImg);
              }
            }
            splitList.push({
              ...single,
              id: segId,
              name: `${single.name} #${si + 1}`,
              trimStart: segStart,
              trimEnd: segEnd,
            });
          }
          workingClips = splitList;
        }
      }

      const effTotalDur = getTimelineDuration(workingClips);

      // Step 2: Request full 1-tap AI blueprint from /api/montage-director
      const res = await fetch("/api/montage-director", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic: aiTopic.trim() || (isEn ? "Viral High-Retention Video" : "فيديو فيرال احترافي"),
          clipCount: workingClips.length,
          totalDuration: effTotalDur,
          dialect,
          adLang,
          vibe: isEn ? "Fast viral retention montage" : "مونتاج سريع فايرال يخطف الانتباه",
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Director failed");

      // Step 3: Apply Hollywood Colors (LUT + V69 Color Wash + Fine Grading)
      if (data.recommendedLut && LUT_PRESETS.some((l) => l.id === data.recommendedLut)) {
        setLutKey(data.recommendedLut as MontageLutKey);
      }
      if (data.recommendedV69Lut && MONTAGE_LUT_PRESETS_V69.some((l) => l.key === data.recommendedV69Lut)) {
        setV69Lut(data.recommendedV69Lut as MontageLutKeyV69);
      }
      if (typeof data.brightness === "number") setBrightness(Math.max(70, Math.min(130, data.brightness)));
      if (typeof data.contrast === "number") setContrast(Math.max(80, Math.min(145, data.contrast)));
      if (typeof data.saturation === "number") setSaturation(Math.max(0, Math.min(160, data.saturation)));
      if (typeof data.vignette === "number") setVignette(Math.max(0, Math.min(70, data.vignette)));

      // Step 4: Apply VFX, Cinema Bars, Viral Sticker & Retention Bar
      if (data.recommendedVfx && MONTAGE_VFX_OPTIONS.some((v) => v.id === data.recommendedVfx)) {
        setVfxOverlay(data.recommendedVfx as MontageVfxKey);
      }
      if (typeof data.cinemaBars === "boolean") setCinemaBars(data.cinemaBars);
      if (data.recommendedSticker && MONTAGE_STICKER_OPTIONS_V69.some((s) => s.key === data.recommendedSticker)) {
        setViralSticker(data.recommendedSticker as MontageStickerKeyV69);
      }
      setShowRetentionBar(true);

      // Step 5: Apply Alternating Zoom-In / Zoom-Out Motions + Dynamic Transitions to EVERY clip
      const defaultCycle: CameraMotionKey[] = ["zoomIn", "zoomOut", "zoomPunch", "zoomOutPunch", "panRight", "zoomIn"];
      const validMotions: CameraMotionKey[] = ["zoomIn", "zoomOut", "zoomPunch", "zoomOutPunch", "panLeft", "panRight", "handheld", "none"];
      const transPool: MontageTransKey[] = ["whip", "zoom", "zoomOut", "flash", "lightLeak", "shutter", "dissolve"];
      const recTrans: MontageTransKey =
        data.recommendedTransition && TRANSITIONS.some((t) => t.id === data.recommendedTransition)
          ? (data.recommendedTransition as MontageTransKey)
          : "whip";

      const enhancedClips: MontageClip[] = workingClips.map((c, idx) => {
        const aiMotion =
          Array.isArray(data.perClipMotions) &&
          data.perClipMotions[idx] &&
          validMotions.indexOf(data.perClipMotions[idx]) !== -1
            ? (data.perClipMotions[idx] as CameraMotionKey)
            : defaultCycle[idx % defaultCycle.length];
        const nextTrans: MontageTransKey =
          idx < workingClips.length - 1
            ? idx % 2 === 0
              ? recTrans
              : transPool[(idx + 1) % transPool.length]
            : "cut";
        return {
          ...c,
          cameraMotion: aiMotion,
          transitionOut: nextTrans,
        };
      });
      setClips(enhancedClips);
      setActiveClipIdx(0);

      // Step 6: Apply AI-Chosen Timed Captions with Kinetic Animations
      const validAnims: CaptionAnimKey[] = ["karaoke", "typewriter", "bouncePop", "slideUp", "zoomBurst", "glowWave"];
      const defaultAnim: CaptionAnimKey =
        data.recommendedCaptionAnim && validAnims.indexOf(data.recommendedCaptionAnim) !== -1
          ? (data.recommendedCaptionAnim as CaptionAnimKey)
          : "karaoke";

      if (Array.isArray(data.timedCaptions) && data.timedCaptions.length > 0) {
        const mapped: TimedCaption[] = data.timedCaptions.map((cap: Partial<TimedCaption>, i: number) => ({
          id: `aicap-${Date.now()}-${i}`,
          startSec: Math.max(0, Number(cap.startSec) || 0),
          endSec: Math.min(effTotalDur, Number(cap.endSec) || Math.min(effTotalDur, (i + 1) * 2.5)),
          text: String(cap.text || ""),
          style:
            cap.style && ["hormozi", "gold", "neon", "lowerThird"].indexOf(cap.style) !== -1
              ? (cap.style as CaptionStyleKey)
              : "hormozi",
          anim:
            cap.anim && validAnims.indexOf(cap.anim) !== -1
              ? (cap.anim as CaptionAnimKey)
              : defaultAnim,
          posY: "bottom",
          scale: 1,
        }));
        setCaptions(mapped);
        setActiveCapIdx(0);
      }

      // Step 7: Auto-Enable Pure Cinema SFX (ZERO MUSIC!) & play crisp confirmation pop
      setSfxEnabled(true);
      try {
        if (!previewAudioCtxRef.current && typeof window !== "undefined") {
          const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
          if (AudioCtx) previewAudioCtxRef.current = new AudioCtx();
        }
        const pCtx = previewAudioCtxRef.current;
        if (pCtx) {
          if (pCtx.state === "suspended") pCtx.resume().catch(() => {});
          playCinemaSfxV70(pCtx, pCtx.destination, pCtx.currentTime + 0.02, "pop", 0.9);
        }
      } catch {
        // ignore audio init error
      }

      if (data.voiceoverScript) {
        setVoScript(String(data.voiceoverScript));
      }

      playheadRef.current = 0;
      setPlayheadSec(0);
      lastSfxClipIdxRef.current = -1;
      lastSfxCapIdRef.current = "";

      const summary = isEn
        ? `✨ 1-Tap AI Montage Done! (${enhancedClips.length} Zoom In/Out cuts + ${data.timedCaptions?.length || 0} animated captions + Hollywood colors + VFX + Cinema SFX — Zero Music!)`
        : `✨ تم المونتاج الذكي بالكامل بضغطة واحدة! (${enhancedClips.length} مقاطع زووم إن/أوت + ${data.timedCaptions?.length || 0} كابشن متزامن + ألوان + تأثيرات + مؤثرات صوتية بدون موسيقى!)`;
      setAiMsg(summary);
      setStatusMsg(summary);
    } catch (err: unknown) {
      setAiMsg(
        isEn
          ? `Error: ${err instanceof Error ? err.message : "Failed"}`
          : `حصل خطأ: ${err instanceof Error ? err.message : "جرّب تاني"}`
      );
    } finally {
      setAiLoading(false);
    }
  };

  const addCaption = () => {
    const start = Number(playheadRef.current.toFixed(1));
    const end = Number(Math.min(totalDuration, start + 2.5).toFixed(1));
    const newCap: TimedCaption = {
      id: `cap-${Date.now()}`,
      startSec: start,
      endSec: Math.max(start + 0.6, end),
      text: isEn ? "NEW VIRAL CAPTION" : "كابشن جديد خاطف 🔥",
      style: "hormozi",
      posY: "bottom",
      scale: 1,
    };
    const next = [...captions, newCap];
    setCaptions(next);
    setActiveCapIdx(next.length - 1);
  };

  const updateCaption = <K extends keyof TimedCaption>(field: K, value: TimedCaption[K]) => {
    setCaptions((prev) =>
      prev.map((c, idx) => (idx === safeCapIdx ? { ...c, [field]: value } : c))
    );
  };

  const deleteCaption = () => {
    if (captions.length === 0) return;
    const next = captions.filter((_, idx) => idx !== safeCapIdx);
    setCaptions(next);
    setActiveCapIdx(Math.max(0, safeCapIdx - 1));
  };

  // Generate Human AI Voiceover (ZERO MUSIC!)
  const generateAiVoiceover = async () => {
    const script =
      voScript.trim() ||
      captions
        .map((c) => c.text.trim())
        .filter(Boolean)
        .join(". ");
    if (!script) {
      setStatusMsg(isEn ? "Write a voiceover script or captions first." : "اكتب نص التعليق الصوتي أو الكابشن الأول.");
      return;
    }
    setVoLoading(true);
    try {
      const res = await fetch("/api/voiceover", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: script,
          voice: voVoice,
          style: isEn ? "punchy commercial video narrator" : "مذيع مونتاج وإعلانات حماسي وواضح",
        }),
      });
      if (!res.ok) throw new Error("Voiceover failed");
      const arr = await res.arrayBuffer();
      voBufRef.current = arr;
      setVoUrl(URL.createObjectURL(new Blob([arr], { type: "audio/wav" })));
      setVoEnabled(true);
      setStatusMsg(isEn ? "🎙️ Human voiceover ready (Zero Music)!" : "🎙️ التعليق الصوتي البشري جاهز (بدون موسيقى)!");
    } catch {
      setStatusMsg(isEn ? "Voiceover generation failed." : "تعذر توليد التعليق الصوتي.");
    } finally {
      setVoLoading(false);
    }
  };

  // Built-in Live Mic Recorder
  const toggleMicRecord = async () => {
    if (micRecording) {
      micRecorderRef.current?.stop();
      setMicRecording(false);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      micChunksRef.current = [];
      const rec = new MediaRecorder(stream);
      rec.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) micChunksRef.current.push(e.data);
      };
      rec.onstop = async () => {
        stream.getTracks().forEach((tr) => tr.stop());
        const blob = new Blob(micChunksRef.current, { type: rec.mimeType || "audio/webm" });
        voBufRef.current = await blob.arrayBuffer();
        setVoUrl(URL.createObjectURL(blob));
        setVoEnabled(true);
        setStatusMsg(isEn ? "🎙️ Your mic recording is ready on the timeline!" : "🎙️ تم تسجيل صوتك بنجاح وربطه بالمونتاج!");
      };
      micRecorderRef.current = rec;
      rec.start();
      setMicRecording(true);
    } catch {
      setStatusMsg(isEn ? "Microphone permission denied." : "تأكد من السماح بصلاحية الميكروفون.");
    }
  };

  // Save Current Frame as High-Res PNG
  const exportFramePng = () => {
    const c = canvasRef.current;
    if (!c) return;
    const a = document.createElement("a");
    a.href = c.toDataURL("image/png");
    a.download = `wamda-montage-frame.png`;
    a.click();
  };

  // EXPORT FULL HD 1080p / 720p CINEMA MONTAGE MP4 (ZERO MUSIC!)
  const exportMontageVideo = async () => {
    if (exporting || clips.length === 0) return;
    setExporting(true);
    setExportProgress(0);
    setExportedUrl(null);
    setIsPlaying(false);
    setStatusMsg(
      isEn
        ? `Rendering ${quality} Cinema Montage...`
        : `جاري تصدير المونتاج السينمائي بجودة ${quality}...`
    );

    let audioCtx: AudioContext | null = null;
    try {
      const base = getBaseDims(ratio);
      const resScale = quality === "1080p" ? 1.5 : 1;
      const outCanvas = document.createElement("canvas");
      outCanvas.width = Math.round(base.w * resScale);
      outCanvas.height = Math.round(base.h * resScale);
      const ctx = outCanvas.getContext("2d");
      if (!ctx) throw new Error("Canvas unavailable");

      audioCtx = new AudioContext();
      const dest = audioCtx.createMediaStreamDestination();

      // 1. Optional Human Voiceover / Mic Recording
      if (voEnabled && voBufRef.current) {
        try {
          const decoded = await audioCtx.decodeAudioData(voBufRef.current.slice(0));
          const voSrc = audioCtx.createBufferSource();
          voSrc.buffer = decoded;
          const voGain = audioCtx.createGain();
          voGain.gain.value = 1.05;
          voSrc.connect(voGain);
          voGain.connect(dest);
          voSrc.start(audioCtx.currentTime + 0.05);
        } catch {
          // ignore decode error
        }
      }

      // 2. V70 Automatic Cinema SFX (Hook Boom + Transition Whoosh/Shutter + Caption Pops — ZERO MUSIC!)
      if (sfxEnabled) {
        scheduleAllAutoSfxV70(
          audioCtx,
          dest,
          audioCtx.currentTime,
          clips.map((c) => getClipEffectiveDuration(c)),
          clips.map((c) => c.transitionOut),
          captions.filter((cp) => cp.text.trim().length > 0).map((cp) => cp.startSec)
        );
      }

      const videoStream = outCanvas.captureStream(30);
      const combined = new MediaStream([
        ...videoStream.getVideoTracks(),
        ...dest.stream.getAudioTracks(),
      ]);

      const mimes = [
        "video/mp4;codecs=avc1.42E01E,mp4a.40.2",
        "video/mp4",
        "video/webm;codecs=vp9,opus",
        "video/webm;codecs=vp8,opus",
        "video/webm",
      ];
      let chosenMime = "";
      for (let i = 0; i < mimes.length; i++) {
        if (typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported(mimes[i])) {
          chosenMime = mimes[i];
          break;
        }
      }
      const isMp4 = chosenMime.indexOf("mp4") !== -1;
      const chunks: Blob[] = [];
      const recorder = new MediaRecorder(combined, {
        mimeType: chosenMime || undefined,
        videoBitsPerSecond: quality === "1080p" ? 7000000 : 4000000,
      });
      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunks.push(e.data);
      };

      const donePromise = new Promise<Blob>((resolve) => {
        recorder.onstop = () =>
          resolve(new Blob(chunks, { type: chosenMime || (isMp4 ? "video/mp4" : "video/webm") }));
      });

      // Never pass timeslice to recorder.start() for valid MP4 duration
      recorder.start();

      const startWall = performance.now();
      await new Promise<void>((resolve) => {
        const step = (now: number) => {
          const elapsed = (now - startWall) / 1000;
          ctx.setTransform(resScale, 0, 0, resScale, 0, 0);
          renderMontageFrame(ctx, base.w, base.h, Math.min(elapsed, totalDuration - 0.02), clips, true);
          setExportProgress(Math.min(99, Math.round((elapsed / totalDuration) * 100)));
          if (elapsed < totalDuration) {
            requestAnimationFrame(step);
          } else {
            resolve();
          }
        };
        requestAnimationFrame(step);
      });

      recorder.stop();
      let finalBlob = await donePromise;
      if (isMp4) {
        finalBlob = await patchMp4Duration(finalBlob, totalDuration);
      }
      setExportedUrl(URL.createObjectURL(finalBlob));
      setExportedExt(isMp4 ? "mp4" : "webm");
      setExportProgress(100);
      setStatusMsg(
        isEn
          ? `✅ ${quality} Cinema Montage ready (${totalDuration.toFixed(1)}s, Zero Music)!`
          : `✅ فيديو المونتاج جاهز بجودة ${quality} (${totalDuration.toFixed(1)} ثانية — بدون موسيقى)!`
      );
    } catch (err: unknown) {
      setStatusMsg(
        isEn
          ? `Export error: ${err instanceof Error ? err.message : "Try 720p"}`
          : `حصل خطأ في التصدير: ${err instanceof Error ? err.message : "جرّب جودة 720p"}`
      );
    } finally {
      if (audioCtx) audioCtx.close().catch(() => {});
      setExporting(false);
    }
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") setLogoUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-3.5">
      {/* STUDIO HEADER */}
      <div className="rounded-3xl bg-gradient-to-br from-rose-950/80 via-[#0e0918] to-amber-950/60 border border-rose-400/30 p-4 shadow-2xl">
        <div className="flex items-center justify-between gap-2">
          <div>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-black bg-rose-500/20 text-rose-200 border border-rose-400/30 mb-1">
              🎞️ V70 AI AUTO-MONTAGE MASTER PRO
            </span>
            <h2 className="text-lg font-black text-white">
              {isEn ? "Pro Video Montage & NLE Studio" : "استوديو المونتاج السينمائي الضخم"}
            </h2>
            <p className="text-xs text-white/65">
              {isEn
                ? "Multi-track timeline, blade split, speed ramp, 8 Hollywood LUTs, 7 transitions — Zero Music!"
                : "تيم لاين متعدد المسارات + قص احترافي + تسريع/تبطيء + 8 فلاتر هوليوود + 7 انتقالات — بدون موسيقى نهائياً."}
            </p>
          </div>
          <label className="shrink-0 px-3 py-2.5 rounded-2xl bg-gradient-to-r from-rose-500 to-amber-500 text-white font-black text-xs shadow-lg cursor-pointer active:scale-95">
            <span>+ {isEn ? "Add Clips" : "إضافة فيديوهات"}</span>
            <input
              type="file"
              accept="video/*,image/*"
              multiple
              onChange={handleAddMediaFiles}
              className="hidden"
            />
          </label>
        </div>
      </div>

      {/* V70: 1-TAP FULL AI AUTO-MONTAGE HERO BAR */}
      <div className="rounded-3xl bg-gradient-to-r from-indigo-950/90 via-fuchsia-950/75 to-amber-950/80 border border-amber-400/40 p-3.5 shadow-2xl space-y-2.5">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div>
            <div className="text-xs font-black text-amber-300">
              ⚡ {isEn ? "1-Tap Full AI Auto-Montage (V70)" : "مونتاج الفيديو بالكامل بضغطة واحدة (V70)"}
            </div>
            <p className="text-[11px] text-white/75">
              {isEn
                ? "Auto-picks captions, Zoom In/Out, colors, VFX & Cinema SFX (Zero Music) in 1 click!"
                : "يختار الكتابة المناسبة + زووم إن وأوت + الألوان + التأثيرات + المؤثرات الصوتية (بدون موسيقى) تلقائياً!"}
            </p>
          </div>
          <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-[10px] font-black text-emerald-200">
            🔇 {isEn ? "SFX Only • Zero Music" : "مؤثرات صوتية فقط • بدون موسيقى"}
          </span>
        </div>
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            value={aiTopic}
            onChange={(e) => setAiTopic(e.target.value)}
            placeholder={
              isEn
                ? "Video topic (optional — leave blank for instant viral edit)..."
                : "اكتب موضوع الفيديو (اختياري — أو سيبه فاضي للمونتاج التلقائي)..."
            }
            className="flex-1 rounded-2xl bg-black/45 border border-white/15 px-3.5 py-2.5 text-xs text-white placeholder:text-white/45"
          />
          <button
            type="button"
            onClick={runAiMontageDirector}
            disabled={aiLoading}
            className="px-4 py-2.5 rounded-2xl bg-gradient-to-r from-amber-400 via-rose-500 to-fuchsia-600 text-white font-black text-xs shadow-lg active:scale-95 transition disabled:opacity-50 shrink-0"
          >
            {aiLoading
              ? isEn
                ? "✨ Auto-Editing Video..."
                : "✨ جاري مونتاج الفيديو تلقائياً..."
              : isEn
              ? "✨ 1-Tap Auto-Montage"
              : "✨ منتج الفيديو بضغطة واحدة"}
          </button>
        </div>
        {aiMsg && (
          <div className="rounded-xl bg-black/40 border border-amber-400/30 px-3 py-2 text-[11px] font-bold text-amber-200">
            {aiMsg}
          </div>
        )}
      </div>

      {/* LIVE CINEMA MONITOR + CONTROLS */}
      <div className="rounded-3xl bg-[#070710] border border-white/15 p-3.5 space-y-3 shadow-2xl">
        <div className="flex items-center justify-between gap-1.5 flex-wrap">
          <div className="flex items-center gap-1">
            {(["9:16", "4:5", "1:1", "16:9"] as MontageRatioKey[]).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRatio(r)}
                className={`px-2 py-1 rounded-lg text-[10px] font-black ${
                  ratio === r ? "bg-white text-black" : "bg-white/10 text-white/70"
                }`}
              >
                {r}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={splitClipAtPlayhead}
              className="px-2.5 py-1 rounded-lg bg-amber-500/20 border border-amber-400/40 text-amber-200 text-[11px] font-black active:scale-95"
            >
              ✂️ {isEn ? "Split" : "قص هنا"}
            </button>
            <button
              type="button"
              onClick={() => setIsPlaying((p) => !p)}
              className="px-3 py-1 rounded-lg bg-gradient-to-r from-rose-500 to-amber-500 text-white text-xs font-black active:scale-95"
            >
              {isPlaying ? (isEn ? "⏸️ Pause" : "⏸️ إيقاف") : isEn ? "▶️ Play" : "▶️ تشغيل"}
            </button>
          </div>
        </div>

        {/* Live Canvas Viewport */}
        <div className="flex justify-center bg-black/70 rounded-2xl p-2 border border-white/10 overflow-hidden">
          <canvas
            ref={canvasRef}
            className={`rounded-xl shadow-2xl ${
              ratio === "9:16"
                ? "w-full max-w-[245px] aspect-[9/16]"
                : ratio === "4:5"
                ? "w-full max-w-[270px] aspect-[4/5]"
                : ratio === "1:1"
                ? "w-full max-w-[300px] aspect-square"
                : "w-full max-w-[430px] aspect-video"
            }`}
          />
        </div>

        {/* MULTI-TRACK VISUAL TIMELINE */}
        <div className="rounded-2xl bg-black/50 border border-white/10 p-2.5 space-y-2">
          <div className="flex items-center justify-between text-[10px] font-mono text-white/60">
            <span>⏱️ {playheadSec.toFixed(1)}s</span>
            <span>
              {clips.length} {isEn ? "Clips" : "مقاطع"} • {totalDuration.toFixed(1)}s
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={totalDuration}
            step={0.05}
            value={Math.min(playheadSec, totalDuration)}
            onChange={(e) => {
              const v = parseFloat(e.target.value);
              playheadRef.current = v;
              setPlayheadSec(v);
            }}
            className="w-full accent-rose-500"
          />

          {/* Track V1: Clips */}
          <div className="space-y-1">
            <div className="text-[9px] font-black text-white/45 uppercase">
              V1 • {isEn ? "Video & Photo Track" : "مسار الفيديو والصور"}
            </div>
            <div className="flex items-center gap-1 overflow-x-auto pb-1">
              {clips.map((c, idx) => {
                const dur = getClipEffectiveDuration(c);
                const wPx = Math.max(76, Math.round(dur * 24));
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      setActiveClipIdx(idx);
                      let acc = 0;
                      for (let j = 0; j < idx; j++) acc += getClipEffectiveDuration(clips[j]);
                      playheadRef.current = acc + 0.1;
                      setPlayheadSec(playheadRef.current);
                    }}
                    style={{ minWidth: `${wPx}px` }}
                    className={`px-2 py-2 rounded-xl text-right border transition shrink-0 ${
                      idx === safeClipIdx
                        ? "bg-gradient-to-r from-rose-500/35 to-amber-500/30 border-amber-400 text-white shadow"
                        : "bg-white/[0.06] border-white/10 text-white/70"
                    }`}
                  >
                    <div className="text-[10px] font-black truncate">
                      {c.kind === "video" ? "🎥" : c.kind === "image" ? "🖼️" : "✨"} {c.name}
                    </div>
                    <div className="text-[9px] text-white/60 flex items-center justify-between mt-0.5">
                      <span>{dur.toFixed(1)}s</span>
                      <span>{c.speed !== 1 ? `${c.speed}x` : c.transitionOut}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Track T1: Captions */}
          {captions.length > 0 && (
            <div className="space-y-1">
              <div className="text-[9px] font-black text-amber-300/70 uppercase">
                T1 • {isEn ? "Captions Track" : "مسار النصوص والكابشن"}
              </div>
              <div className="flex items-center gap-1 overflow-x-auto">
                {captions.map((cap, idx) => (
                  <button
                    key={cap.id}
                    type="button"
                    onClick={() => {
                      setActiveCapIdx(idx);
                      setDockTab("text");
                      playheadRef.current = cap.startSec + 0.1;
                      setPlayheadSec(playheadRef.current);
                    }}
                    className={`shrink-0 px-2.5 py-1 rounded-lg text-[10px] font-bold border ${
                      idx === safeCapIdx && dockTab === "text"
                        ? "bg-amber-400/30 border-amber-300 text-amber-100"
                        : "bg-amber-500/10 border-amber-400/25 text-amber-200/80"
                    }`}
                  >
                    💬 {cap.text.slice(0, 16)} ({cap.startSec.toFixed(1)}s)
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Track A1: Zero-Music Audio */}
          <div className="flex items-center gap-2 text-[10px] pt-0.5">
            <span className="px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-300 border border-emerald-400/25 font-bold">
              🔇 {isEn ? "ZERO MUSIC" : "بدون موسيقى"}
            </span>
            {sfxEnabled && (
              <span className="px-2 py-0.5 rounded-md bg-cyan-500/15 text-cyan-200 font-bold">
                💥 SFX
              </span>
            )}
            {voEnabled && voUrl && (
              <span className="px-2 py-0.5 rounded-md bg-indigo-500/20 text-indigo-200 font-bold">
                🎙️ {isEn ? "Voice Track ON" : "التعليق الصوتي شغال"}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* 5 PRO NLE DOCK TABS */}
      <div className="grid grid-cols-5 gap-1 p-1 rounded-2xl bg-white/[0.05] border border-white/12">
        {(
          [
            { id: "clips", icon: "✂️", ar: "المقاطع", en: "Clips" },
            { id: "color", icon: "🎨", ar: "الألوان", en: "Color" },
            { id: "text", icon: "💬", ar: "الكابشن", en: "Text" },
            { id: "audio", icon: "🔊", ar: "الصوت", en: "Audio" },
            { id: "export", icon: "🎬", ar: "التصدير", en: "Export" },
          ] as { id: DockTabKey; icon: string; ar: string; en: string }[]
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setDockTab(t.id)}
            className={`py-2 px-1 rounded-xl flex flex-col items-center gap-0.5 text-[10px] font-black transition ${
              dockTab === t.id
                ? "bg-gradient-to-r from-rose-500 to-amber-500 text-white shadow"
                : "text-white/60 hover:text-white"
            }`}
          >
            <span className="text-sm leading-none">{t.icon}</span>
            <span>{isEn ? t.en : t.ar}</span>
          </button>
        ))}
      </div>

      {/* DOCK TAB 1: CLIPS, TRIM, SPEED, TRANSFORM & 7 TRANSITIONS */}
      {dockTab === "clips" && activeClip && (
        <div className="rounded-3xl bg-white/[0.04] border border-white/12 p-4 space-y-3.5">
          {/* V69: 1-TAP STUDIO EDITING TEMPLATES */}
          <div className="rounded-2xl bg-gradient-to-r from-amber-500/10 via-rose-500/10 to-indigo-500/10 border border-amber-400/30 p-3 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-black text-amber-200">
                🎬 {isEn ? "1-Tap Pro Montage Templates (V69)" : "قوالب مونتاج احترافية بضغطة واحدة (V69)"}
              </span>
              {clips.length > 1 && (
                <button
                  type="button"
                  onClick={reverseClipsOrder}
                  className="px-2 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-[10px] font-bold text-white"
                >
                  🔄 {isEn ? "Reverse Order" : "عكس الترتيب"}
                </button>
              )}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
              {MONTAGE_PRO_TEMPLATES_V69.map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => applyStudioTemplateV69(tpl)}
                  className="p-2 rounded-xl bg-black/40 hover:bg-amber-500/20 border border-white/12 hover:border-amber-400/50 text-right transition active:scale-95"
                >
                  <div className="text-xs font-black text-white">
                    {tpl.badge} {isEn ? tpl.en : tpl.ar}
                  </div>
                  <div className="text-[9px] text-white/65 mt-0.5 line-clamp-2">
                    {isEn ? tpl.descEn : tpl.descAr}
                  </div>
                </button>
              ))}
            </div>
          </div>
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-xs font-black text-amber-300 truncate">
              ✂️ {activeClip.name}
            </h3>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => moveClip(-1)}
                disabled={safeClipIdx === 0}
                className="px-2 py-1 rounded-lg bg-white/10 text-xs disabled:opacity-30"
              >
                ⬅️
              </button>
              <button
                type="button"
                onClick={() => moveClip(1)}
                disabled={safeClipIdx === clips.length - 1}
                className="px-2 py-1 rounded-lg bg-white/10 text-xs disabled:opacity-30"
              >
                ➡️
              </button>
              <button
                type="button"
                onClick={duplicateClip}
                className="px-2 py-1 rounded-lg bg-white/10 text-xs"
              >
                📋
              </button>
              <button
                type="button"
                onClick={deleteClip}
                disabled={clips.length <= 1}
                className="px-2 py-1 rounded-lg bg-rose-500/20 text-rose-200 text-xs disabled:opacity-30"
              >
                🗑️
              </button>
            </div>
          </div>

          {/* Trim In / Trim Out */}
          <div className="grid grid-cols-2 gap-2.5">
            <div className="rounded-xl bg-black/35 border border-white/10 p-2.5">
              <div className="flex justify-between text-[10px] text-white/70 mb-1">
                <span>{isEn ? "Trim Start" : "بداية القص"}</span>
                <span className="font-mono text-amber-300">{activeClip.trimStart.toFixed(1)}s</span>
              </div>
              <input
                type="range"
                min={0}
                max={Math.max(0.5, activeClip.trimEnd - 0.5)}
                step={0.1}
                value={activeClip.trimStart}
                onChange={(e) => updateClip("trimStart", parseFloat(e.target.value))}
                className="w-full accent-amber-400"
              />
            </div>
            <div className="rounded-xl bg-black/35 border border-white/10 p-2.5">
              <div className="flex justify-between text-[10px] text-white/70 mb-1">
                <span>{isEn ? "Trim End / Dur" : "نهاية القص / المدة"}</span>
                <span className="font-mono text-amber-300">{activeClip.trimEnd.toFixed(1)}s</span>
              </div>
              <input
                type="range"
                min={activeClip.trimStart + 0.5}
                max={activeClip.kind === "video" ? Math.max(2, activeClip.sourceDuration) : 12}
                step={0.1}
                value={activeClip.trimEnd}
                onChange={(e) => updateClip("trimEnd", parseFloat(e.target.value))}
                className="w-full accent-rose-400"
              />
            </div>
          </div>

          {/* Speed Ramp */}
          <div>
            <div className="text-[11px] font-bold text-white/75 mb-1.5">
              ⚡ {isEn ? "Speed Ramp (Slow-Mo to Hyperlapse)" : "سرعة المقطع (تبطيء سلو موشن ↔ تسريع)"}
            </div>
            <div className="grid grid-cols-6 gap-1">
              {SPEED_OPTIONS.map((sp) => (
                <button
                  key={sp}
                  type="button"
                  onClick={() => updateClip("speed", sp)}
                  className={`py-1.5 rounded-lg text-[11px] font-black border ${
                    activeClip.speed === sp
                      ? "bg-amber-400 text-black border-amber-300"
                      : "bg-white/5 text-white/70 border-white/10"
                  }`}
                >
                  {sp}x
                </button>
              ))}
            </div>
          </div>

          {/* Transform & Framing */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
            <button
              type="button"
              onClick={() =>
                updateClip("fitMode", activeClip.fitMode === "cover" ? "blur" : "cover")
              }
              className={`py-2 px-2 rounded-xl text-[10px] font-black border ${
                activeClip.fitMode === "blur"
                  ? "bg-cyan-500/20 border-cyan-400/50 text-cyan-200"
                  : "bg-white/5 border-white/10 text-white/75"
              }`}
            >
              {activeClip.fitMode === "blur"
                ? isEn
                  ? "🌫️ Blur BG Fit"
                  : "🌫️ خلفية ضبابية"
                : isEn
                ? "📐 Full Cover"
                : "📐 ملء الشاشة"}
            </button>
            <button
              type="button"
              onClick={() => updateClip("flipX", !activeClip.flipX)}
              className={`py-2 px-2 rounded-xl text-[10px] font-black border ${
                activeClip.flipX
                  ? "bg-purple-500/25 border-purple-400 text-purple-200"
                  : "bg-white/5 border-white/10 text-white/75"
              }`}
            >
              ↔️ {isEn ? "Flip" : "عكس أفقي"}
            </button>
            <button
              type="button"
              onClick={() => updateClip("rotation", (activeClip.rotation + 90) % 360)}
              className="py-2 px-2 rounded-xl text-[10px] font-black bg-white/5 border border-white/10 text-white/75"
            >
              🔄 {activeClip.rotation}°
            </button>
            <button
              type="button"
              onClick={() => updateClip("muted", !activeClip.muted)}
              className={`py-2 px-2 rounded-xl text-[10px] font-black border ${
                activeClip.muted
                  ? "bg-rose-500/20 border-rose-400/40 text-rose-200"
                  : "bg-emerald-500/15 border-emerald-400/35 text-emerald-200"
              }`}
            >
              {activeClip.muted
                ? isEn
                  ? "🔇 Muted"
                  : "🔇 صامت"
                : isEn
                ? "🔊 Clip Audio"
                : "🔊 صوت المقطع"}
            </button>
          </div>

          <div className="flex items-center gap-2 rounded-xl bg-black/30 border border-white/10 px-3 py-2">
            <span className="text-[10px] text-white/70 shrink-0">
              🔍 {isEn ? "Zoom:" : "زووم:"} {Math.round(activeClip.zoom * 100)}%
            </span>
            <input
              type="range"
              min={1}
              max={1.8}
              step={0.05}
              value={activeClip.zoom}
              onChange={(e) => updateClip("zoom", parseFloat(e.target.value))}
              className="w-full accent-cyan-400"
            />
          </div>

          {/* V64 PRO CAMERA MOTION (ZOOM IN / ZOOM OUT / PUNCH / PAN / HANDHELD) */}
          <div className="rounded-2xl bg-black/35 border border-cyan-400/30 p-3 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-black text-cyan-200">
                🎥 {isEn ? "Camera Motion (Zoom In / Zoom Out)" : "حركة الكاميرا (زووم إن / زووم آوت سينمائي)"}
              </span>
              <button
                type="button"
                onClick={() => {
                  const seq: CameraMotionKey[] = ["zoomIn", "zoomOut", "zoomPunch", "panLeft", "zoomOutPunch", "panRight"];
                  setClips((prev) =>
                    prev.map((c, idx) => ({
                      ...c,
                      cameraMotion: seq[idx % seq.length],
                    }))
                  );
                }}
                className="rounded-lg bg-cyan-400/20 border border-cyan-400/50 px-2 py-0.5 text-[9px] font-black text-cyan-200"
              >
                ⚡ {isEn ? "Auto Zoom All" : "توزيع زووم إن/آوت على الكل"}
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
              {CAMERA_MOTION_OPTIONS.map((cm) => (
                <button
                  key={cm.id}
                  type="button"
                  onClick={() => updateClip("cameraMotion", cm.id)}
                  className={`py-1.5 px-2 rounded-xl text-[10px] font-black border transition ${
                    (activeClip.cameraMotion || (activeClip.kind === "image" ? "zoomIn" : "none")) === cm.id
                      ? "bg-cyan-400 text-slate-950 border-cyan-300 shadow"
                      : "bg-white/5 border-white/10 text-white/70"
                  }`}
                >
                  {cm.icon} {isEn ? cm.en : cm.ar}
                </button>
              ))}
            </div>
          </div>

          {/* 12 World-Class Transitions */}
          <div>
            <div className="text-[11px] font-bold text-white/75 mb-1.5">
              🎞️ {isEn ? "Transition After This Clip" : "الانتقال السينمائي بعد هذا المقطع"}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
              {TRANSITIONS.map((tr) => (
                <button
                  key={tr.id}
                  type="button"
                  onClick={() => updateClip("transitionOut", tr.id)}
                  className={`py-2 px-2 rounded-xl text-[10px] font-black border ${
                    activeClip.transitionOut === tr.id
                      ? "bg-rose-500/30 border-rose-400 text-white"
                      : "bg-white/5 border-white/10 text-white/65"
                  }`}
                >
                  {tr.icon} {isEn ? tr.labelEn : tr.labelAr}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* DOCK TAB 2: 8 HOLLYWOOD COLOR GRADING LUTS */}
      {dockTab === "color" && (
        <div className="rounded-3xl bg-white/[0.04] border border-white/12 p-4 space-y-3.5">
          <h3 className="text-xs font-black text-white">
            🎨 {isEn ? "8 Hollywood Color Grading LUTs" : "8 فلاتر ألوان سينمائية (Hollywood LUTs)"}
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {LUT_PRESETS.map((l) => (
              <button
                key={l.id}
                type="button"
                onClick={() => setLutKey(l.id)}
                className={`p-2.5 rounded-2xl text-right border transition active:scale-95 ${
                  lutKey === l.id
                    ? "bg-amber-500/20 border-amber-400 text-white shadow"
                    : "bg-white/5 border-white/10 text-white/70"
                }`}
              >
                <div className="text-sm mb-0.5">{l.badge}</div>
                <div className="text-[11px] font-black">{isEn ? l.labelEn : l.labelAr}</div>
              </button>
            ))}
          </div>

          {/* V69 PRO HOLLYWOOD COLOR WASH LUTS */}
          <div className="rounded-2xl bg-black/35 border border-cyan-400/30 p-3 space-y-2">
            <div className="text-[11px] font-black text-cyan-200">
              💎 {isEn ? "Pro Studio Color Wash & Auto-Grade (V69)" : "تلوين سينمائي متدرج + ضبط تلقائي (V69)"}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
              {MONTAGE_LUT_PRESETS_V69.map((preset) => (
                <button
                  key={preset.key}
                  type="button"
                  onClick={() => {
                    setV69Lut(preset.key);
                    setBrightness(preset.brightness);
                    setContrast(preset.contrast);
                    setSaturation(preset.saturation);
                    setVignette(preset.vignette);
                  }}
                  className={`py-1.5 px-2 rounded-xl text-[10px] font-black border transition ${
                    v69Lut === preset.key
                      ? "bg-cyan-400 text-slate-950 border-cyan-300 shadow"
                      : "bg-white/5 border-white/10 text-white/75"
                  }`}
                >
                  {preset.badge} {isEn ? preset.en : preset.ar}
                </button>
              ))}
            </div>
          </div>

          {/* V64 LIVE PRO CINEMA VFX OVERLAYS */}
          <div className="rounded-2xl bg-black/35 border border-amber-400/30 p-3 space-y-2">
            <div className="text-[11px] font-black text-amber-200">
              ✨ {isEn ? "Cinema Visual Effects (VFX Overlay)" : "مؤثرات بصرية سينمائية (VFX)"}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
              {MONTAGE_VFX_OPTIONS.map((vf) => (
                <button
                  key={vf.id}
                  type="button"
                  onClick={() => setVfxOverlay(vf.id)}
                  className={`py-1.5 px-2 rounded-xl text-[10px] font-black border transition ${
                    vfxOverlay === vf.id
                      ? "bg-amber-400 text-slate-950 border-amber-300 shadow"
                      : "bg-white/5 border-white/10 text-white/70"
                  }`}
                >
                  {vf.icon} {isEn ? vf.en : vf.ar}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div className="rounded-xl bg-black/35 p-2.5 border border-white/10">
              <div className="flex justify-between text-[10px] text-white/70 mb-1">
                <span>☀️ {isEn ? "Brightness" : "السطوع"}</span>
                <span>{brightness}%</span>
              </div>
              <input
                type="range"
                min={60}
                max={140}
                value={brightness}
                onChange={(e) => setBrightness(Number(e.target.value))}
                className="w-full accent-amber-400"
              />
            </div>
            <div className="rounded-xl bg-black/35 p-2.5 border border-white/10">
              <div className="flex justify-between text-[10px] text-white/70 mb-1">
                <span>🌗 {isEn ? "Contrast" : "التباين"}</span>
                <span>{contrast}%</span>
              </div>
              <input
                type="range"
                min={70}
                max={155}
                value={contrast}
                onChange={(e) => setContrast(Number(e.target.value))}
                className="w-full accent-rose-400"
              />
            </div>
            <div className="rounded-xl bg-black/35 p-2.5 border border-white/10">
              <div className="flex justify-between text-[10px] text-white/70 mb-1">
                <span>🌈 {isEn ? "Saturation" : "تشبّع الألوان"}</span>
                <span>{saturation}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={180}
                value={saturation}
                onChange={(e) => setSaturation(Number(e.target.value))}
                className="w-full accent-cyan-400"
              />
            </div>
            <div className="rounded-xl bg-black/35 p-2.5 border border-white/10">
              <div className="flex justify-between text-[10px] text-white/70 mb-1">
                <span>🎬 {isEn ? "Cinema Vignette" : "تعتيم الحواف"}</span>
                <span>{vignette}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={85}
                value={vignette}
                onChange={(e) => setVignette(Number(e.target.value))}
                className="w-full accent-purple-400"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={() => setCinemaBars((v) => !v)}
            className={`w-full py-2.5 rounded-xl text-xs font-black border ${
              cinemaBars
                ? "bg-amber-400 text-black border-amber-300"
                : "bg-white/5 text-white/75 border-white/15"
            }`}
          >
            🎞️{" "}
            {cinemaBars
              ? isEn
                ? "2.39:1 Hollywood Cinema Bars: ON"
                : "أشرطة السينما 2.39:1 الفخمة: شغالة"
              : isEn
              ? "2.39:1 Hollywood Cinema Bars: OFF"
              : "أشرطة السينما 2.39:1 الفخمة: متوقفة"}
          </button>
        </div>
      )}

      {/* DOCK TAB 3: TIMED CAPTIONS + 1-TAP AI MONTAGE DIRECTOR */}
      {dockTab === "text" && (
        <div className="rounded-3xl bg-white/[0.04] border border-white/12 p-4 space-y-3.5">
          {/* V69 ANIMATED VIRAL STICKERS + RETENTION BAR */}
          <div className="rounded-2xl bg-black/35 border border-rose-400/30 p-3 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-black text-rose-200">
                🔥 {isEn ? "Animated Viral Hook Stickers (V69)" : "ملصقات هوك متحركة لرفع المشاهدات (V69)"}
              </span>
              <button
                type="button"
                onClick={() => setShowRetentionBar((v) => !v)}
                className={`px-2.5 py-1 rounded-lg text-[10px] font-black border transition ${
                  showRetentionBar
                    ? "bg-emerald-500/25 border-emerald-400/50 text-emerald-200"
                    : "bg-white/5 border-white/15 text-white/60"
                }`}
              >
                📊 {isEn ? "Progress Bar" : "شريط التقدم"}: {showRetentionBar ? "ON" : "OFF"}
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
              {MONTAGE_STICKER_OPTIONS_V69.map((st) => (
                <button
                  key={st.key}
                  type="button"
                  onClick={() => setViralSticker(st.key)}
                  className={`py-1.5 px-2 rounded-xl text-[10px] font-black border transition ${
                    viralSticker === st.key
                      ? "bg-rose-500 text-white border-rose-300 shadow"
                      : "bg-white/5 border-white/10 text-white/75"
                  }`}
                >
                  {st.badge} {isEn ? st.en : st.ar}
                </button>
              ))}
            </div>
          </div>
          {/* 1-Tap AI Auto-Montage Director */}
          <div className="rounded-2xl bg-gradient-to-r from-indigo-950/80 to-rose-950/60 border border-indigo-400/30 p-3 space-y-2">
            <div className="text-xs font-black text-white">
              ✨ {isEn ? "AI Auto-Montage & Caption Director" : "مخرج المونتاج والكابشن بالذكاء الاصطناعي"}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={aiTopic}
                onChange={(e) => setAiTopic(e.target.value)}
                placeholder={isEn ? "What is this video about?" : "الفيديو بيتكلم عن إيه؟"}
                className="flex-1 rounded-xl bg-black/40 border border-white/15 px-3 py-2 text-xs text-white"
              />
              <button
                type="button"
                onClick={runAiMontageDirector}
                disabled={aiLoading}
                className="px-3 py-2 rounded-xl bg-gradient-to-r from-indigo-500 to-rose-500 text-white text-xs font-black shrink-0 disabled:opacity-50"
              >
                {aiLoading ? "..." : isEn ? "✨ Auto-Direct" : "✨ إخراج ذكي"}
              </button>
            </div>
            {aiMsg && <p className="text-[11px] text-amber-200 font-semibold">{aiMsg}</p>}
          </div>

          <div className="flex items-center justify-between">
            <h3 className="text-xs font-black text-white">
              💬 {isEn ? `Timed Captions (${captions.length})` : `الكابشن المتزامن (${captions.length})`}
            </h3>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={autoSyncCaptionsToTimeline}
                className="px-2.5 py-1.5 rounded-xl bg-amber-500/20 border border-amber-400/40 text-amber-200 text-[11px] font-black"
              >
                ⚡ {isEn ? "Auto-Sync" : "مزامنة تلقائية"}
              </button>
              <button
                type="button"
                onClick={addCaption}
                className="px-3 py-1.5 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-xs font-black"
              >
                + {isEn ? "Add Caption" : "إضافة نص"}
              </button>
            </div>
          </div>

          {activeCaption && (
            <div className="rounded-2xl bg-black/35 border border-white/12 p-3 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-black text-amber-300">
                  #{safeCapIdx + 1} ({activeCaption.startSec.toFixed(1)}s → {activeCaption.endSec.toFixed(1)}s)
                </span>
                <button
                  type="button"
                  onClick={deleteCaption}
                  className="px-2 py-1 rounded-lg bg-rose-500/20 text-rose-200 text-[10px] font-bold"
                >
                  🗑️ {isEn ? "Delete" : "حذف"}
                </button>
              </div>
              <input
                type="text"
                value={activeCaption.text}
                onChange={(e) => updateCaption("text", e.target.value)}
                className="w-full rounded-xl bg-white/10 border border-white/15 px-3 py-2 text-xs font-bold text-white"
              />
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] text-white/60">
                    {isEn ? "Start:" : "يبدأ عند:"} {activeCaption.startSec.toFixed(1)}s
                  </label>
                  <input
                    type="range"
                    min={0}
                    max={Math.max(0.5, totalDuration - 0.5)}
                    step={0.1}
                    value={activeCaption.startSec}
                    onChange={(e) => updateCaption("startSec", parseFloat(e.target.value))}
                    className="w-full accent-amber-400"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-white/60">
                    {isEn ? "End:" : "ينتهي عند:"} {activeCaption.endSec.toFixed(1)}s
                  </label>
                  <input
                    type="range"
                    min={activeCaption.startSec + 0.3}
                    max={totalDuration}
                    step={0.1}
                    value={activeCaption.endSec}
                    onChange={(e) => updateCaption("endSec", parseFloat(e.target.value))}
                    className="w-full accent-rose-400"
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <div className="text-[10px] font-bold text-amber-200">
                  ✨ {isEn ? "Kinetic Text Animation:" : "حركة وطريقة كتابة النص:"}
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-1">
                  {CAPTION_ANIM_OPTIONS.map((an) => (
                    <button
                      key={an.id}
                      type="button"
                      onClick={() => updateCaption("anim", an.id)}
                      className={`py-1.5 px-2 rounded-lg text-[10px] font-black border ${
                        (activeCaption.anim || "karaoke") === an.id
                          ? "bg-fuchsia-400 text-slate-950 border-fuchsia-300"
                          : "bg-white/5 text-white/75 border-white/10"
                      }`}
                    >
                      {an.icon} {isEn ? an.en : an.ar}
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1">
                {(
                  [
                    { id: "hormozi", ar: "🔥 هورموزي", en: "🔥 Hormozi" },
                    { id: "gold", ar: "👑 ذهبي", en: "👑 Gold" },
                    { id: "neon", ar: "⚡ نيون", en: "⚡ Neon" },
                    { id: "lowerThird", ar: "📺 شريط أخبار", en: "📺 Lower3rd" },
                    { id: "glassCard", ar: "🧊 زجاجي فاخر", en: "🧊 Glass Card" },
                    { id: "fireViral", ar: "🔥 نار فايرال", en: "🔥 Fire Viral" },
                    { id: "cinemaTitle", ar: "🎬 عنوان فيلم", en: "🎬 Cinema Title" },
                  ] as { id: CaptionStyleKey; ar: string; en: string }[]
                ).map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => updateCaption("style", st.id)}
                    className={`py-1.5 rounded-lg text-[10px] font-black border ${
                      activeCaption.style === st.id
                        ? "bg-amber-400 text-black border-amber-300"
                        : "bg-white/5 text-white/70 border-white/10"
                    }`}
                  >
                    {isEn ? st.en : st.ar}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {(["top", "center", "bottom"] as const).map((pos) => (
                  <button
                    key={pos}
                    type="button"
                    onClick={() => updateCaption("posY", pos)}
                    className={`py-1.5 rounded-lg text-[10px] font-bold border ${
                      activeCaption.posY === pos
                        ? "bg-cyan-500/25 border-cyan-400 text-white"
                        : "bg-white/5 border-white/10 text-white/65"
                    }`}
                  >
                    {pos === "top"
                      ? isEn
                        ? "⬆️ Top"
                        : "⬆️ فوق"
                      : pos === "center"
                      ? isEn
                        ? "⏺️ Center"
                        : "⏺️ منتصف"
                      : isEn
                      ? "⬇️ Bottom"
                      : "⬇️ أسفل"}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* DOCK TAB 4: ZERO-MUSIC AUDIO MIXER (SFX + HUMAN AI VOICE + LIVE MIC) */}
      {dockTab === "audio" && (
        <div className="rounded-3xl bg-white/[0.04] border border-white/12 p-4 space-y-3.5">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-black text-white">
              🔊 {isEn ? "Zero-Music Cinema Audio Mixer" : "مكسر الصوت السينمائي (بدون موسيقى نهائياً)"}
            </h3>
            <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-200 border border-emerald-400/30">
              🔇 NO MUSIC
            </span>
          </div>

          <button
            type="button"
            onClick={() => setSfxEnabled((v) => !v)}
            className={`w-full py-2.5 px-3 rounded-xl text-xs font-black border ${
              sfxEnabled
                ? "bg-cyan-500/20 border-cyan-400/50 text-cyan-200"
                : "bg-white/5 border-white/10 text-white/55"
            }`}
          >
            {sfxEnabled
              ? isEn
                ? "💥 Auto Transition SFX (Whoosh / Slam / Glitch): ON"
                : "💥 مؤثرات الانتقال التلقائية (Whoosh / Slam / Glitch): شغالة"
              : isEn
              ? "💥 Auto Transition SFX: OFF"
              : "💥 مؤثرات الانتقال التلقائية: متوقفة"}
          </button>

          {/* Live Mic Recorder */}
          <div className="rounded-2xl bg-black/35 border border-white/12 p-3 space-y-2">
            <div className="text-xs font-black text-rose-200">
              🎙️ {isEn ? "Record Your Own Voiceover Live" : "سجّل تعليقك الصوتي بصوتك مباشرة"}
            </div>
            <button
              type="button"
              onClick={toggleMicRecord}
              className={`w-full py-2.5 rounded-xl text-xs font-black transition ${
                micRecording
                  ? "bg-rose-600 text-white animate-pulse"
                  : "bg-white/10 border border-white/15 text-white"
              }`}
            >
              {micRecording
                ? isEn
                  ? "⏹️ Stop Recording"
                  : "⏹️ إيقاف التسجيل وحفظ الصوت"
                : isEn
                ? "🔴 Start Mic Recording"
                : "🔴 ابدأ تسجيل صوتك الآن"}
            </button>
          </div>

          {/* Gemini Human AI Voiceover */}
          <div className="rounded-2xl bg-black/35 border border-white/12 p-3 space-y-2">
            <div className="text-xs font-black text-indigo-200">
              🗣️ {isEn ? "Or Generate Studio Human AI Voiceover" : "أو ولّد تعليق صوتي بشري فخم بالذكاء الاصطناعي"}
            </div>
            <textarea
              rows={2}
              value={voScript}
              onChange={(e) => setVoScript(e.target.value)}
              placeholder={
                isEn
                  ? "Paste narration script (or leave empty to read captions)..."
                  : "اكتب سكريبت المذيع هنا (أو سيبه فاضي وهيقرأ الكابشن تلقائياً)..."
              }
              className="w-full rounded-xl bg-white/5 border border-white/15 px-3 py-2 text-xs text-white"
            />
            <div className="flex gap-2">
              <select
                value={voVoice}
                onChange={(e) => setVoVoice(e.target.value)}
                className="flex-1 rounded-xl bg-white/10 border border-white/15 px-2.5 py-2 text-xs text-white"
              >
                {VOICE_OPTIONS.map((v) => (
                  <option key={v.id} value={v.id} className="bg-slate-900">
                    {isEn ? v.labelEn : v.labelAr}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={generateAiVoiceover}
                disabled={voLoading}
                className="px-3 py-2 rounded-xl bg-indigo-500 text-white text-xs font-black disabled:opacity-50"
              >
                {voLoading ? "..." : isEn ? "🎙️ Generate" : "🎙️ توليد الصوت"}
              </button>
            </div>
            {voUrl && <audio controls src={voUrl} className="w-full h-8" />}
          </div>
        </div>
      )}

      {/* DOCK TAB 5: BRANDING & FULL HD 1080p EXPORT */}
      {dockTab === "export" && (
        <div className="rounded-3xl bg-gradient-to-br from-emerald-950/50 via-[#0b0c18] to-rose-950/45 border border-emerald-400/25 p-4 space-y-3.5">
          <h3 className="text-xs font-black text-white">
            🎬 {isEn ? "Branding & Full HD Cinema Export" : "اللوجو والتصدير السينمائي Full HD"}
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <input
              type="text"
              value={watermarkText}
              onChange={(e) => setWatermarkText(e.target.value)}
              placeholder="@brand.handle"
              className="rounded-xl bg-black/35 border border-white/15 px-3 py-2 text-xs text-white"
            />
            <label className="flex items-center justify-center gap-2 rounded-xl bg-white/10 border border-white/15 px-3 py-2 text-xs font-bold text-white cursor-pointer">
              <span>🖼️ {logoUrl ? (isEn ? "Change PiP Logo" : "تغيير اللوجو") : isEn ? "Add PiP Logo" : "إضافة لوجو فوق الفيديو"}</span>
              <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
            </label>
          </div>

          {logoUrl && (
            <div className="grid grid-cols-4 gap-1.5">
              {(
                [
                  { id: "tr", ar: "أعلى يمين", en: "Top-R" },
                  { id: "tl", ar: "أعلى يسار", en: "Top-L" },
                  { id: "br", ar: "أسفل يمين", en: "Bot-R" },
                  { id: "bl", ar: "أسفل يسار", en: "Bot-L" },
                ] as { id: "tr" | "tl" | "br" | "bl"; ar: string; en: string }[]
              ).map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setLogoCorner(c.id)}
                  className={`py-1.5 rounded-lg text-[10px] font-bold border ${
                    logoCorner === c.id
                      ? "bg-emerald-500/25 border-emerald-400 text-white"
                      : "bg-white/5 border-white/10 text-white/65"
                  }`}
                >
                  {isEn ? c.en : c.ar}
                </button>
              ))}
            </div>
          )}

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setQuality("720p")}
              className={`py-2 rounded-xl text-xs font-black border ${
                quality === "720p"
                  ? "bg-white text-black border-white"
                  : "bg-white/5 text-white/70 border-white/10"
              }`}
            >
              ⚡ 720p {isEn ? "Fast HD" : "سريع HD"}
            </button>
            <button
              type="button"
              onClick={() => setQuality("1080p")}
              className={`py-2 rounded-xl text-xs font-black border ${
                quality === "1080p"
                  ? "bg-gradient-to-r from-amber-400 to-yellow-500 text-black border-amber-300"
                  : "bg-white/5 text-white/70 border-white/10"
              }`}
            >
              👑 1080p {isEn ? "Full HD" : "فائقة Full HD"}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <button
              type="button"
              onClick={exportMontageVideo}
              disabled={exporting}
              className="sm:col-span-2 py-3 rounded-2xl bg-gradient-to-r from-rose-500 via-amber-500 to-emerald-500 text-white font-black text-xs shadow-xl active:scale-[0.98] disabled:opacity-50"
            >
              {exporting
                ? isEn
                  ? `🎬 Exporting ${exportProgress}%...`
                  : `🎬 جاري تصدير المونتاج ${exportProgress}%...`
                : isEn
                ? `🎬 Export ${quality} Cinema Montage`
                : `🎬 تصدير فيديو المونتاج (${quality})`}
            </button>
            <button
              type="button"
              onClick={exportFramePng}
              className="py-3 rounded-2xl bg-white/10 border border-white/15 text-white font-bold text-xs active:scale-95"
            >
              📸 {isEn ? "Snapshot PNG" : "حفظ لقطة PNG"}
            </button>
          </div>

          {/* V69: 1-TAP VIRAL PUBLISH PACK + AUTO-THUMBNAIL GENERATOR */}
          <div className="pt-1">
            <ViralPublishPackModalV68
              isEn={isEn}
              adLang={isEn ? "en" : "ar"}
              scriptText={voScript || captions.map((c) => c.text).join(" ")}
              sceneTitle={aiTopic}
              channelHandle={watermarkText}
            />
          </div>

          {exporting && (
            <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-rose-400 via-amber-400 to-emerald-400 transition-all duration-150"
                style={{ width: `${exportProgress}%` }}
              />
            </div>
          )}

          {exportedUrl && (
            <div className="rounded-2xl bg-black/50 border border-emerald-400/40 p-3 space-y-2.5">
              <video
                src={exportedUrl}
                controls
                playsInline
                className="w-full max-h-[360px] rounded-xl bg-black mx-auto"
              />
              <a
                href={exportedUrl}
                download={`wamda-cinema-montage-${quality}.${exportedExt}`}
                className="block w-full text-center py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-black text-xs shadow-lg"
              >
                ⬇️{" "}
                {isEn
                  ? `Download Cinema Montage (.${exportedExt.toUpperCase()})`
                  : `تحميل فيديو المونتاج (.${exportedExt.toUpperCase()})`}
              </a>
            </div>
          )}
        </div>
      )}

      {statusMsg && (
        <p className="text-xs text-amber-200 font-bold text-center bg-black/30 rounded-xl py-2 px-3 border border-white/10">
          {statusMsg}
        </p>
      )}
    </div>
  );
}
