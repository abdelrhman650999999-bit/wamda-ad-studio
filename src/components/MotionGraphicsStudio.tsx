"use client";
import { MotionQuickPresets30 } from "./MotionDirectorPro30";
import { replaceTrackedBlobUrl } from "../lib/safeBlobUrl";
import {
  WORLD_CHANNEL_PRESETS_V65,
  drawWorldClassAtmosphereV65,
  drawLiveStatWidgetV65,
  drawBroadcastLowerThirdV65,
  drawWorldClassTransitionOverlayV65,
  type WorldChannelPresetV65,
} from "../lib/worldClassAnimEngineV65";
import React, { useState, useRef, useEffect } from "react";
import ViralPublishPackModalV68 from "./ViralPublishPackModalV68";
import { loadBrandKitV71 } from "../lib/brandKitV71";
import { fixMp4DurationForReels } from "../lib/mp4Fix";
import {
  CharacterType,
  CharacterPose,
  PhotoDisplayMode,
  CHARACTER_OPTIONS,
  POSE_OPTIONS,
  PHOTO_MODE_OPTIONS,
  drawAnimatedCharacter,
  drawPhotoOverlay,
} from "../lib/motionCharacters";

export type MotionThemeKey = "apple" | "cyber" | "gold" | "corporate" | "viral" | "pearl";
export type MotionAnimKey = "slam" | "elastic" | "flip" | "counter" | "shutter";
export type MotionRatioKey = "9:16" | "1:1" | "16:9";
export type MotionGoalKey = "sales" | "infographic" | "launch" | "edu";

export type MotionScene = {
  id: string;
  icon: string;
  tag: string;
  headline: string;
  subtext: string;
  statValue: string;
  statLabel: string;
  chartValues: number[];
  voiceLine: string;
  duration: number;
  character?: CharacterType;
  characterPose?: CharacterPose;
  photoDataUrl?: string;
  photoMode?: PhotoDisplayMode;
};

type MotionTheme = {
  id: MotionThemeKey;
  labelAr: string;
  labelEn: string;
  badge: string;
  bg1: string;
  bg2: string;
  bg3: string;
  accent: string;
  accent2: string;
  textMain: string;
  textSub: string;
  cardBg: string;
  cardBorder: string;
  gridColor: string;
  isLight?: boolean;
};

const MOTION_THEMES: Record<MotionThemeKey, MotionTheme> = {
  apple: {
    id: "apple",
    labelAr: "Apple Keynote",
    labelEn: "Apple Keynote",
    badge: "✨",
    bg1: "#050714",
    bg2: "#0d1330",
    bg3: "#060812",
    accent: "#6366f1",
    accent2: "#22d3ee",
    textMain: "#ffffff",
    textSub: "rgba(226,232,240,0.82)",
    cardBg: "rgba(255,255,255,0.07)",
    cardBorder: "rgba(129,140,248,0.45)",
    gridColor: "rgba(99,102,241,0.14)",
  },
  cyber: {
    id: "cyber",
    labelAr: "نيون 3D سايبر",
    labelEn: "Neon 3D Cyber",
    badge: "⚡",
    bg1: "#04020d",
    bg2: "#16072e",
    bg3: "#050918",
    accent: "#00f5d4",
    accent2: "#f72585",
    textMain: "#ffffff",
    textSub: "rgba(224,242,254,0.85)",
    cardBg: "rgba(15,23,42,0.62)",
    cardBorder: "rgba(0,245,212,0.5)",
    gridColor: "rgba(0,245,212,0.18)",
  },
  gold: {
    id: "gold",
    labelAr: "دبي الذهبي الفاخر",
    labelEn: "Dubai Luxury Gold",
    badge: "👑",
    bg1: "#090705",
    bg2: "#1d1408",
    bg3: "#070503",
    accent: "#f5c542",
    accent2: "#f59e0b",
    textMain: "#fffbeb",
    textSub: "rgba(254,243,199,0.82)",
    cardBg: "rgba(245,197,66,0.08)",
    cardBorder: "rgba(245,197,66,0.52)",
    gridColor: "rgba(245,197,66,0.13)",
  },
  corporate: {
    id: "corporate",
    labelAr: "إنفوجرافيك شركات",
    labelEn: "Corporate Data",
    badge: "📊",
    bg1: "#061529",
    bg2: "#0c2748",
    bg3: "#04101f",
    accent: "#38bdf8",
    accent2: "#34d399",
    textMain: "#f8fafc",
    textSub: "rgba(203,213,225,0.86)",
    cardBg: "rgba(15,38,68,0.68)",
    cardBorder: "rgba(56,189,248,0.45)",
    gridColor: "rgba(56,189,248,0.15)",
  },
  viral: {
    id: "viral",
    labelAr: "فايرال كينتيك ناري",
    labelEn: "Viral Kinetic Bold",
    badge: "🔥",
    bg1: "#16040f",
    bg2: "#2e0824",
    bg3: "#12041a",
    accent: "#fb7185",
    accent2: "#facc15",
    textMain: "#ffffff",
    textSub: "rgba(255,241,242,0.86)",
    cardBg: "rgba(255,255,255,0.09)",
    cardBorder: "rgba(251,113,133,0.55)",
    gridColor: "rgba(251,113,133,0.16)",
  },
  pearl: {
    id: "pearl",
    labelAr: "أبيض لؤلؤي نقي",
    labelEn: "Pure Pearl Clean",
    badge: "💎",
    bg1: "#f8fafc",
    bg2: "#e2e8f0",
    bg3: "#f1f5f9",
    accent: "#4f46e5",
    accent2: "#0ea5e9",
    textMain: "#0f172a",
    textSub: "rgba(30,41,59,0.78)",
    cardBg: "rgba(255,255,255,0.84)",
    cardBorder: "rgba(79,70,229,0.3)",
    gridColor: "rgba(79,70,229,0.1)",
    isLight: true,
  },
};

const ANIM_OPTIONS: { id: MotionAnimKey; labelAr: string; labelEn: string; icon: string }[] = [
  { id: "slam", labelAr: "صدمة زووم", labelEn: "Slam Zoom", icon: "💥" },
  { id: "elastic", labelAr: "انزلاق مرن", labelEn: "Elastic Slide", icon: "🌊" },
  { id: "flip", labelAr: "قلب 3D", labelEn: "3D Flip Card", icon: "🧊" },
  { id: "counter", labelAr: "عداد + رسم بياني", labelEn: "Counter & Chart", icon: "📈" },
  { id: "shutter", labelAr: "فتح سينمائي", labelEn: "Split Shutter", icon: "🎬" },
];

const QUICK_ICONS = ["⚡", "🚀", "💎", "🔥", "📈", "👑", "🎯", "💡", "✨", "🛡️", "📱", "🏆"];

const VOICE_OPTIONS = [
  { id: "Fenrir", labelAr: "شاب حماسي (Fenrir)", labelEn: "Energetic Male (Fenrir)" },
  { id: "Charon", labelAr: "رجل فخم (Charon)", labelEn: "Luxury Deep Male (Charon)" },
  { id: "Puck", labelAr: "شاب شبابي (Puck)", labelEn: "Youthful Male (Puck)" },
  { id: "Zephyr", labelAr: "بنت حماسية (Zephyr)", labelEn: "Upbeat Female (Zephyr)" },
  { id: "Kore", labelAr: "بنت واثقة (Kore)", labelEn: "Confident Female (Kore)" },
  { id: "Sulafat", labelAr: "بنت ناعمة (Sulafat)", labelEn: "Warm Female (Sulafat)" },
];

function makeDefaultScenes(isEn: boolean, topic?: string, offer?: string): MotionScene[] {
  const brand = (topic || "").trim() || (isEn ? "Wamda Pro Studio" : "ومضة ستوديو PRO");
  const cta = (offer || "").trim() || (isEn ? "50% Off Launch Offer Today" : "خصم 50% لفترة محدودة اليوم");
  if (isEn) {
    return [
      {
        id: "sc-1",
        icon: "⚡",
        tag: "STOP SCROLLING",
        headline: "Turn Ideas Into Viral Motion",
        subtext: `Studio-grade kinetic ads for ${brand} in seconds`,
        statValue: "10X",
        statLabel: "Higher Retention",
        chartValues: [28, 52, 76, 98],
        voiceLine: "Stop losing attention with boring static posts. Upgrade your brand visuals today.",
        duration: 3.5,
      },
      {
        id: "sc-2",
        icon: "🎯",
        tag: "THE PROBLEM",
        headline: "Static Ads Get Ignored",
        subtext: "Audiences scroll past ordinary visuals in under 2 seconds",
        statValue: "1.8s",
        statLabel: "Attention Window",
        chartValues: [85, 60, 40, 22],
        voiceLine: "Most viewers scroll past ordinary static ads in less than two seconds.",
        duration: 3.5,
      },
      {
        id: "sc-3",
        icon: "🚀",
        tag: "SMART SOLUTION",
        headline: brand.slice(0, 32),
        subtext: "Dynamic typography, live data charts, and crisp sound design",
        statValue: "60 FPS",
        statLabel: "Ultra Smooth Motion",
        chartValues: [42, 68, 86, 99],
        voiceLine: `With ${brand}, every frame pops with smooth kinetic motion and clear storytelling.`,
        duration: 3.5,
      },
      {
        id: "sc-4",
        icon: "📈",
        tag: "PROVEN IMPACT",
        headline: "Built For Maximum Sales",
        subtext: "Watch clicks, saves, and conversions climb from day one",
        statValue: "+340%",
        statLabel: "Click Growth",
        chartValues: [30, 58, 82, 100],
        voiceLine: "Brands using motion graphics see dramatically higher clicks and conversions from day one.",
        duration: 3.5,
      },
      {
        id: "sc-5",
        icon: "👑",
        tag: "LIMITED OFFER",
        headline: "Start Creating Now",
        subtext: cta.slice(0, 56),
        statValue: "50%",
        statLabel: "Exclusive Discount",
        chartValues: [50, 70, 88, 100],
        voiceLine: `Don't wait. Grab the special offer today and launch your next winning campaign.`,
        duration: 4.0,
      },
    ];
  }
  return [
    {
      id: "sc-1",
      icon: "⚡",
      tag: "توقّف ثانية!",
      headline: "حوّل فكرتك لموشن جرافيك عالمي",
      subtext: `إعلانات متحركة تخطف العين لـ ${brand} في ثواني`,
      statValue: "10X",
      statLabel: "مشاهدات وتفاعل أعلى",
      chartValues: [30, 54, 78, 98],
      voiceLine: "وقّف تضيع إعلاناتك بصور عادية، دلوقتي تقدر تعمل موشن جرافيك يخطف العين في ثانية.",
      duration: 3.5,
    },
    {
      id: "sc-2",
      icon: "🎯",
      tag: "المشكلة الحقيقية",
      headline: "العميل بيجري في ثانيتين",
      subtext: "البوستات الثابتة مابقتش توقف حد على تيك توك وريلز",
      statValue: "1.8ث",
      statLabel: "وقت خطف الانتباه",
      chartValues: [88, 62, 38, 22],
      voiceLine: "العميل بيعدي الإعلان العادي في أقل من ثانيتين لو مفيش حركة قوية تشده فوراً.",
      duration: 3.5,
    },
    {
      id: "sc-3",
      icon: "🚀",
      tag: "الحل الذكي",
      headline: brand.slice(0, 32),
      subtext: "حركة سينمائية + رسوم بيانية حية + مؤثرات صوتية نقية",
      statValue: "60 FPS",
      statLabel: "سلاسة فائقة الجودة",
      chartValues: [45, 68, 86, 100],
      voiceLine: `مع ${brand} كل مشهد بيظهر بحركة ناعمة وتصميم فاخر يخلّي العميل يكمل للآخر.`,
      duration: 3.5,
    },
    {
      id: "sc-4",
      icon: "📈",
      tag: "النتائج بالأرقام",
      headline: "ضاعف مبيعاتك من أول حملة",
      subtext: "ثقة أعلى في براندك وتحويلات أسرع على كل المنصات",
      statValue: "+340%",
      statLabel: "نمو النقرات والمبيعات",
      chartValues: [32, 58, 84, 100],
      voiceLine: "فيديوهات الموشن جرافيك بترفع الثقة في براندك وبتضاعف المبيعات من أول يوم.",
      duration: 3.5,
    },
    {
      id: "sc-5",
      icon: "👑",
      tag: "عرض لفترة محدودة",
      headline: "ابدأ نجاحك دلوقتي فوراً",
      subtext: cta.slice(0, 56),
      statValue: "50%",
      statLabel: "خصم حصري اليوم",
      chartValues: [55, 74, 90, 100],
      voiceLine: "متضيعش الفرصة، استغل العرض الحصري دلوقتي وابدأ حملتك الناجحة فوراً.",
      duration: 4.0,
    },
  ];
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

// Easing helpers
function easeOutBack(t: number): number {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function easeOutExpo(t: number): number {
  return t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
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
  let current = "";
  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
      if (lines.length >= maxLines - 1) break;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines.slice(0, maxLines);
}

function animateStatValue(raw: string, progress: number): string {
  const p = clamp01(progress);
  const m = (raw || "").match(/^([^\d]*)(\d+(?:\.\d+)?)(.*)$/);
  if (!m) return raw || "";
  const prefix = m[1] || "";
  const target = parseFloat(m[2]);
  const suffix = m[3] || "";
  const isFloat = m[2].indexOf(".") !== -1;
  const val = target * easeOutCubic(p);
  const formatted = isFloat ? val.toFixed(1) : String(Math.round(val));
  return `${prefix}${formatted}${suffix}`;
}

// Pure procedural Web Audio Motion SFX (ZERO MUSIC!)
function triggerMotionSfx(ctx: AudioContext, dest: AudioNode, when: number, kind: "cut" | "pop") {
  try {
    if (kind === "cut") {
      // 1) Airy Whoosh Sweep (Filtered Noise)
      const dur = 0.28;
      const sampleCount = Math.floor(ctx.sampleRate * dur);
      const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < sampleCount; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.sin((i / sampleCount) * Math.PI);
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(320, when);
      filter.frequency.exponentialRampToValueAtTime(2200, when + dur * 0.55);
      filter.frequency.exponentialRampToValueAtTime(480, when + dur);
      filter.Q.value = 1.6;
      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.001, when);
      nGain.gain.linearRampToValueAtTime(0.24, when + 0.08);
      nGain.gain.exponentialRampToValueAtTime(0.001, when + dur);
      noise.connect(filter);
      filter.connect(nGain);
      nGain.connect(dest);
      noise.start(when);
      noise.stop(when + dur + 0.02);

      // 2) Deep Sub-Bass Cinematic Slam
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(145, when);
      osc.frequency.exponentialRampToValueAtTime(42, when + 0.22);
      const oGain = ctx.createGain();
      oGain.gain.setValueAtTime(0.001, when);
      oGain.gain.linearRampToValueAtTime(0.32, when + 0.02);
      oGain.gain.exponentialRampToValueAtTime(0.001, when + 0.28);
      osc.connect(oGain);
      oGain.connect(dest);
      osc.start(when);
      osc.stop(when + 0.3);
    } else {
      // Crisp Digital Stat Pop
      const osc = ctx.createOscillator();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(640, when);
      osc.frequency.exponentialRampToValueAtTime(1280, when + 0.09);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.001, when);
      gain.gain.linearRampToValueAtTime(0.14, when + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, when + 0.12);
      osc.connect(gain);
      gain.connect(dest);
      osc.start(when);
      osc.stop(when + 0.14);
    }
  } catch {
    // Ignore audio context edge cases
  }
}

type Props = {
  isEn: boolean;
  adLang: "ar" | "en";
  dialect: string;
  defaultTopic?: string;
  defaultOffer?: string;
  defaultBrandLogo?: string | null;
};

export default function MotionGraphicsStudio({
  isEn,
  adLang,
  dialect,
  defaultTopic,
  defaultOffer,
  defaultBrandLogo,
}: Props) {
  const [topic, setTopic] = useState(defaultTopic || (isEn ? "Wamda Pro Studio" : "ومضة ستوديو PRO"));
  const [offer, setOffer] = useState(defaultOffer || (isEn ? "50% Off Today Only" : "خصم 50% لفترة محدودة"));
  const [goal, setGoal] = useState<MotionGoalKey>("sales");
  const [themeKey, setThemeKey] = useState<MotionThemeKey>("apple");
  const [worldPreset, setWorldPreset] = useState<WorldChannelPresetV65>("apple_keynote");
  const [animKey, setAnimKey] = useState<MotionAnimKey>("slam");
  const [ratio, setRatio] = useState<MotionRatioKey>("9:16");
  const [quality, setQuality] = useState<"720p" | "1080p">("720p");
  const [showChart, setShowChart] = useState(true);
  const [showParticles, setShowParticles] = useState(true);
  const [watermarkHandle, setWatermarkHandle] = useState("@wamda.studio");
  useEffect(() => {
    const kit = loadBrandKitV71();
    if (kit.channelHandle) setWatermarkHandle(kit.channelHandle);
  }, []);
  const [customLogoUrl, setCustomLogoUrl] = useState<string | null>(defaultBrandLogo || null);
  const logoImgRef = useRef<HTMLImageElement | null>(null);

  const [showCharacters, setShowCharacters] = useState(true);
  const mgImgCacheRef = useRef<Record<string, HTMLImageElement>>({});
  const getMgImg = (url?: string): HTMLImageElement | null => {
    if (!url) return null;
    if (mgImgCacheRef.current[url]) return mgImgCacheRef.current[url];
    if (typeof window === "undefined") return null;
    const img = new window.Image();
    img.crossOrigin = "anonymous";
    img.src = url;
    mgImgCacheRef.current[url] = img;
    return img;
  };
  const [scenes, setScenes] = useState<MotionScene[]>(() =>
    makeDefaultScenes(isEn, defaultTopic, defaultOffer)
  );
  const [activeSceneIdx, setActiveSceneIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [playTimeSec, setPlayTimeSec] = useState(0);

  // AI Script Generator
  const [aiLoading, setAiLoading] = useState(false);
  const [aiMsg, setAiMsg] = useState("");

  // Zero-Music Audio: Pure Motion SFX + Optional Human AI Voiceover
  const [sfxEnabled, setSfxEnabled] = useState(true);
  const [voEnabled, setVoEnabled] = useState(false);
  const [voVoice, setVoVoice] = useState("Fenrir");
  const [voLoading, setVoLoading] = useState(false);
  const [voUrl, setVoUrl] = useState<string | null>(null);
  const [voDuration, setVoDuration] = useState<number>(0);
  const voBufferRef = useRef<ArrayBuffer | null>(null);

  // Export state
  const [exporting, setExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);
  const [exportedUrl, setExportedUrl] = useState<string | null>(null);
  const [exportedExt, setExportedExt] = useState<"mp4" | "webm">("mp4");
  const [statusMsg, setStatusMsg] = useState("");

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const playTimeRef = useRef<number>(0);
  const lastFrameRef = useRef<number>(0);

  // Load brand logo image whenever customLogoUrl changes
  useEffect(() => {
    if (!customLogoUrl) {
      logoImgRef.current = null;
      return;
    }
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      logoImgRef.current = img;
    };
    img.src = customLogoUrl;
  }, [customLogoUrl]);

  // Compute total duration across all scenes
  const getTotalDuration = (list: MotionScene[]) => {
    let sum = 0;
    for (let i = 0; i < list.length; i++) {
      sum += Math.max(2, list[i].duration || 3.5);
    }
    return Math.max(4, sum);
  };

  const totalDuration = getTotalDuration(scenes);
  const safeActiveIdx = Math.min(activeSceneIdx, Math.max(0, scenes.length - 1));
  const currentEditScene = scenes[safeActiveIdx] || scenes[0];

  // Logical canvas base dimensions (scaled by resScale on export)
  const getBaseDims = (r: MotionRatioKey): { w: number; h: number } => {
    if (r === "1:1") return { w: 720, h: 720 };
    if (r === "16:9") return { w: 1280, h: 720 };
    return { w: 720, h: 1280 };
  };

  // Core 60fps Motion Graphics Renderer
  const renderMotionFrame = (
    ctx: CanvasRenderingContext2D,
    W: number,
    H: number,
    globalTimeSec: number,
    sceneList: MotionScene[]
  ) => {
    const theme = MOTION_THEMES[themeKey] || MOTION_THEMES.apple;
    const tot = getTotalDuration(sceneList);
    const wrappedTime = ((globalTimeSec % tot) + tot) % tot;

    // Determine active scene and local progress
    let acc = 0;
    let scIdx = 0;
    let localTime = 0;
    let scDur = 3.5;
    for (let i = 0; i < sceneList.length; i++) {
      const d = Math.max(2, sceneList[i].duration || 3.5);
      if (wrappedTime <= acc + d || i === sceneList.length - 1) {
        scIdx = i;
        localTime = Math.max(0, wrappedTime - acc);
        scDur = d;
        break;
      }
      acc += d;
    }
    const sc = sceneList[scIdx] || sceneList[0];
    const localP = clamp01(localTime / scDur);
    const enterP = clamp01(localTime / 0.65);
    const exitP = localTime > scDur - 0.35 ? clamp01((scDur - localTime) / 0.35) : 1;

    ctx.save();
    ctx.clearRect(0, 0, W, H);

    // 1. Dynamic Multi-Stop Luxury Background
    const bgGrad = ctx.createLinearGradient(0, 0, W, H);
    bgGrad.addColorStop(0, theme.bg1);
    bgGrad.addColorStop(0.55, theme.bg2);
    bgGrad.addColorStop(1, theme.bg3);
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);
    drawWorldClassAtmosphereV65(ctx, W, H, globalTimeSec, localTime, worldPreset, theme.accent, theme.accent2, true);

    // 1B. V38 Scene Photo Cinema Background (if set to bgCinema)
    const mgPhoto = getMgImg(sc.photoDataUrl);
    const mgPMode: PhotoDisplayMode = sc.photoMode || "pipCircle";
    const mgWide = W >= H;
    const mgRtl = /[\u0600-\u06FF]/.test(sc.headline + sc.subtext);
    if (mgPhoto && mgPMode === "bgCinema") {
      drawPhotoOverlay(ctx, mgPhoto, W, H, "bgCinema", localP, enterP, exitP, theme.accent, theme.accent2, mgWide, mgRtl, globalTimeSec);
    }

    // 2. Animated Ambient Radial Orbs
    const orb1X = W * (0.2 + 0.12 * Math.sin(globalTimeSec * 0.7));
    const orb1Y = H * (0.22 + 0.08 * Math.cos(globalTimeSec * 0.55));
    const rad1 = ctx.createRadialGradient(orb1X, orb1Y, 10, orb1X, orb1Y, Math.max(W, H) * 0.55);
    rad1.addColorStop(0, theme.isLight ? "rgba(79,70,229,0.16)" : `${theme.accent}38`);
    rad1.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = rad1;
    ctx.fillRect(0, 0, W, H);

    const orb2X = W * (0.82 + 0.1 * Math.cos(globalTimeSec * 0.6));
    const orb2Y = H * (0.78 + 0.08 * Math.sin(globalTimeSec * 0.8));
    const rad2 = ctx.createRadialGradient(orb2X, orb2Y, 10, orb2X, orb2Y, Math.max(W, H) * 0.5);
    rad2.addColorStop(0, theme.isLight ? "rgba(14,165,233,0.14)" : `${theme.accent2}30`);
    rad2.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = rad2;
    ctx.fillRect(0, 0, W, H);

    // 3. Perspective Moving Grid / Geometric Rings
    ctx.save();
    ctx.strokeStyle = theme.gridColor;
    ctx.lineWidth = 1;
    const gridStep = Math.round(Math.min(W, H) / 11);
    const shiftY = (globalTimeSec * 36) % gridStep;
    for (let x = 0; x <= W; x += gridStep) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
      ctx.stroke();
    }
    for (let y = shiftY; y <= H; y += gridStep) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }

    // Rotating orbital tech rings behind hero
    ctx.translate(W / 2, H * 0.48);
    ctx.rotate(globalTimeSec * 0.18);
    ctx.strokeStyle = theme.isLight ? "rgba(79,70,229,0.12)" : `${theme.accent}24`;
    ctx.lineWidth = 2;
    ctx.setLineDash([14, 18]);
    ctx.beginPath();
    ctx.arc(0, 0, Math.min(W, H) * 0.38, 0, Math.PI * 2);
    ctx.stroke();
    ctx.rotate(-globalTimeSec * 0.34);
    ctx.strokeStyle = theme.isLight ? "rgba(14,165,233,0.12)" : `${theme.accent2}22`;
    ctx.setLineDash([8, 22]);
    ctx.beginPath();
    ctx.arc(0, 0, Math.min(W, H) * 0.46, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // 4. Floating 3D Geometric Particles
    if (showParticles) {
      ctx.save();
      for (let p = 0; p < 16; p++) {
        const seed = p * 1.6180339;
        const px = ((seed * 317 + globalTimeSec * (18 + (p % 5) * 7)) % (W + 60)) - 30;
        const py = ((seed * 521 - globalTimeSec * (22 + (p % 4) * 9)) % (H + 60) + (H + 60)) % (H + 60) - 30;
        const sz = 3 + (p % 5) * 2.2;
        ctx.fillStyle = p % 2 === 0 ? theme.accent : theme.accent2;
        ctx.globalAlpha = 0.22 + 0.18 * Math.sin(globalTimeSec * 2 + p);
        if (p % 3 === 0) {
          ctx.beginPath();
          ctx.arc(px, py, sz, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.save();
          ctx.translate(px, py);
          ctx.rotate(globalTimeSec + p);
          ctx.fillRect(-sz, -sz, sz * 2, sz * 2);
          ctx.restore();
        }
      }
      ctx.restore();
    }

    // 5. Top Bar: Scene Progress Segments + Brand Logo / Handle
    const padX = Math.round(W * 0.07);
    const topY = Math.round(H * 0.042);
    const barW = W - padX * 2;
    const gap = 8;
    const segW = (barW - gap * (sceneList.length - 1)) / Math.max(1, sceneList.length);
    for (let i = 0; i < sceneList.length; i++) {
      const sx = padX + i * (segW + gap);
      drawRoundedRect(ctx, sx, topY, segW, 6, 3);
      ctx.fillStyle = theme.isLight ? "rgba(15,23,42,0.12)" : "rgba(255,255,255,0.16)";
      ctx.fill();
      const fillRatio = i < scIdx ? 1 : i === scIdx ? localP : 0;
      if (fillRatio > 0) {
        drawRoundedRect(ctx, sx, topY, Math.max(6, segW * fillRatio), 6, 3);
        const segGrad = ctx.createLinearGradient(sx, topY, sx + segW, topY);
        segGrad.addColorStop(0, theme.accent);
        segGrad.addColorStop(1, theme.accent2);
        ctx.fillStyle = segGrad;
        ctx.fill();
      }
    }

    // Top Brand Logo + Watermark
    const headerY = topY + 26;
    if (logoImgRef.current) {
      ctx.save();
      drawRoundedRect(ctx, padX, headerY, 44, 44, 12);
      ctx.clip();
      ctx.drawImage(logoImgRef.current, padX, headerY, 44, 44);
      ctx.restore();
    }
    if (watermarkHandle.trim()) {
      ctx.save();
      ctx.font = `700 ${Math.round(Math.min(W, H) * 0.028)}px "Cairo", "Inter", sans-serif`;
      ctx.fillStyle = theme.textSub;
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      ctx.fillText(watermarkHandle.trim().slice(0, 26), W - padX, headerY + 22);
      ctx.restore();
    }

    // 6. Apply Kinetic Scene Entrance & Exit Transforms
    ctx.save();
    ctx.globalAlpha = clamp01(enterP * 1.4) * exitP;
    const cx = W / 2;
    const cy = H * 0.5;
    ctx.translate(cx, cy);

    if (animKey === "slam") {
      const s = 1.38 - 0.38 * easeOutBack(enterP);
      const shake = enterP < 0.35 ? Math.sin(localTime * 65) * 4 * (1 - enterP / 0.35) : 0;
      ctx.translate(shake, -shake * 0.6);
      ctx.scale(s, s);
    } else if (animKey === "elastic") {
      const dx = (1 - easeOutBack(enterP)) * W * 0.38;
      ctx.translate(dx, 0);
    } else if (animKey === "flip") {
      const sx = Math.max(0.05, easeOutCubic(enterP));
      ctx.scale(sx, 0.92 + 0.08 * easeOutCubic(enterP));
    } else if (animKey === "counter") {
      const dy = (1 - easeOutExpo(enterP)) * 65;
      ctx.translate(0, dy);
    } else if (animKey === "shutter") {
      const s = 0.88 + 0.12 * easeOutExpo(enterP);
      ctx.scale(s, s);
    }
    ctx.translate(-cx, -cy);

    // 7. Hero Glassmorphic Motion Card
    const isWide = ratio === "16:9";
    const cardW = isWide ? W * 0.86 : W * 0.88;
    const cardH = isWide ? H * 0.72 : ratio === "1:1" ? H * 0.74 : H * 0.72;
    const cardX = (W - cardW) / 2;
    const cardY = (H - cardH) / 2 + 16;

    // Outer Glow
    ctx.save();
    ctx.shadowColor = theme.isLight ? "rgba(79,70,229,0.18)" : `${theme.accent}55`;
    ctx.shadowBlur = 42;
    drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 34);
    ctx.fillStyle = theme.cardBg;
    ctx.fill();
    ctx.restore();

    // Card Border
    drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 34);
    const borderGrad = ctx.createLinearGradient(cardX, cardY, cardX + cardW, cardY + cardH);
    borderGrad.addColorStop(0, theme.accent);
    borderGrad.addColorStop(0.5, theme.cardBorder);
    borderGrad.addColorStop(1, theme.accent2);
    ctx.strokeStyle = borderGrad;
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Inner layout
    const innerPad = Math.round(cardW * 0.07);
    const isRtl = /[\u0600-\u06FF]/.test(sc.headline + sc.subtext);

    // Floating Icon Badge + Tag Pill
    const iconSize = Math.round(Math.min(W, H) * (isWide ? 0.095 : 0.105));
    const iconY = cardY + innerPad + iconSize * 0.5;
    const iconX = W / 2;

    // Glowing Icon Circle
    const iconPulse = 1 + 0.05 * Math.sin(globalTimeSec * 4.5);
    ctx.save();
    ctx.translate(iconX, iconY);
    ctx.scale(iconPulse, iconPulse);
    const icGrad = ctx.createLinearGradient(-iconSize / 2, -iconSize / 2, iconSize / 2, iconSize / 2);
    icGrad.addColorStop(0, theme.accent);
    icGrad.addColorStop(1, theme.accent2);
    ctx.beginPath();
    ctx.arc(0, 0, iconSize * 0.58, 0, Math.PI * 2);
    ctx.fillStyle = icGrad;
    ctx.fill();
    ctx.font = `${Math.round(iconSize * 0.6)}px "Apple Color Emoji", "Segoe UI Emoji", sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(sc.icon || "⚡", 0, 3);
    ctx.restore();

    // Tag Pill
    const tagY = iconY + iconSize * 0.85;
    const tagText = (sc.tag || `SCENE ${scIdx + 1}`).toUpperCase();
    ctx.font = `800 ${Math.round(Math.min(W, H) * 0.026)}px "Cairo", "Inter", sans-serif`;
    const tagW = Math.min(cardW * 0.72, ctx.measureText(tagText).width + 38);
    const tagH = 34;
    drawRoundedRect(ctx, W / 2 - tagW / 2, tagY - tagH / 2, tagW, tagH, 17);
    ctx.fillStyle = theme.isLight ? "rgba(79,70,229,0.12)" : `${theme.accent}33`;
    ctx.fill();
    ctx.strokeStyle = theme.accent;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = theme.isLight ? theme.accent : "#ffffff";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(tagText, W / 2, tagY + 1);

    // Kinetic Headline (word/line staggered reveal)
    const headFontSize = Math.round(Math.min(W, H) * (isWide ? 0.064 : ratio === "1:1" ? 0.058 : 0.068));
    ctx.font = `900 ${headFontSize}px "Cairo", "Inter", system-ui, sans-serif`;
    ctx.direction = isRtl ? "rtl" : "ltr";
    const headLines = wrapTextLines(ctx, sc.headline || "", cardW - innerPad * 2, 3);
    const headStartY = tagY + 52;
    const headLineH = headFontSize * 1.24;

    for (let li = 0; li < headLines.length; li++) {
      const lp = clamp01((localTime - li * 0.1) / 0.45);
      const slideY = (1 - easeOutCubic(lp)) * 24;
      ctx.save();
      ctx.globalAlpha = clamp01(lp) * exitP;
      ctx.fillStyle = theme.textMain;
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.fillText(headLines[li], W / 2, headStartY + li * headLineH + slideY);
      ctx.restore();
    }

    // Subtext
    const subFontSize = Math.round(Math.min(W, H) * (isWide ? 0.031 : 0.033));
    ctx.font = `600 ${subFontSize}px "Cairo", "Inter", system-ui, sans-serif`;
    const subLines = wrapTextLines(ctx, sc.subtext || "", cardW - innerPad * 2.2, 2);
    const subStartY = headStartY + headLines.length * headLineH + 16;
    const subP = clamp01((localTime - 0.18) / 0.45);
    ctx.save();
    ctx.globalAlpha = subP * exitP;
    ctx.fillStyle = theme.textSub;
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    for (let si = 0; si < subLines.length; si++) {
      ctx.fillText(subLines[si], W / 2, subStartY + si * (subFontSize * 1.38));
    }
    ctx.restore();

    // 8. Hero Stat Counter Pill + Live Animated Infographic Bar Chart
    const widgetTop = Math.max(subStartY + subLines.length * subFontSize * 1.45 + 24, cardY + cardH * 0.58);
    const widgetH = Math.max(110, cardY + cardH - innerPad - widgetTop);
    const widgetW = cardW - innerPad * 2;
    const widgetX = cardX + innerPad;

    drawRoundedRect(ctx, widgetX, widgetTop, widgetW, widgetH, 24);
    ctx.fillStyle = theme.isLight ? "rgba(15,23,42,0.05)" : "rgba(0,0,0,0.34)";
    ctx.fill();
    ctx.strokeStyle = theme.isLight ? "rgba(15,23,42,0.1)" : "rgba(255,255,255,0.12)";
    ctx.lineWidth = 1.2;
    ctx.stroke();

    const counterP = clamp01((localTime - 0.15) / 0.95);
    const displayStat = animateStatValue(sc.statValue || "10X", counterP);

    if (showChart) {
      // Split widget: Left/Top Stat Counter + Right/Bottom Animated 4-Bar Chart
      const statCenterX = widgetX + widgetW * 0.3;
      const statCenterY = widgetTop + widgetH * 0.44;
      const statFont = Math.round(Math.min(W, H) * (isWide ? 0.074 : 0.072));
      const statGrad = ctx.createLinearGradient(statCenterX - 70, statCenterY - 30, statCenterX + 70, statCenterY + 30);
      statGrad.addColorStop(0, theme.accent);
      statGrad.addColorStop(1, theme.accent2);

      ctx.font = `900 ${statFont}px "Inter", "Cairo", sans-serif`;
      ctx.fillStyle = statGrad;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(displayStat, statCenterX, statCenterY);

      ctx.font = `700 ${Math.round(Math.min(W, H) * 0.025)}px "Cairo", "Inter", sans-serif`;
      ctx.fillStyle = theme.textSub;
      ctx.fillText((sc.statLabel || "").slice(0, 22), statCenterX, statCenterY + statFont * 0.65);

      // Animated 4-Bar Infographic Chart
      const chartX = widgetX + widgetW * 0.56;
      const chartW = widgetW * 0.38;
      const chartBottom = widgetTop + widgetH - 22;
      const chartMaxH = Math.max(48, widgetH - 46);
      const vals = sc.chartValues && sc.chartValues.length >= 4 ? sc.chartValues : [32, 56, 78, 98];
      const barGap = 12;
      const singleBarW = (chartW - barGap * 3) / 4;

      for (let bi = 0; bi < 4; bi++) {
        const bp = clamp01((localTime - 0.18 - bi * 0.1) / 0.65);
        const vNorm = Math.max(15, Math.min(100, vals[bi] || 50)) / 100;
        const bh = Math.max(12, chartMaxH * vNorm * easeOutBack(bp));
        const bx = chartX + bi * (singleBarW + barGap);
        const by = chartBottom - bh;

        const barGrad = ctx.createLinearGradient(bx, by, bx, chartBottom);
        barGrad.addColorStop(0, bi === 3 ? theme.accent2 : theme.accent);
        barGrad.addColorStop(1, theme.isLight ? "rgba(79,70,229,0.28)" : "rgba(255,255,255,0.12)");
        drawRoundedRect(ctx, bx, by, singleBarW, bh, 8);
        ctx.fillStyle = barGrad;
        ctx.fill();
      }
    } else {
      // Centered Giant Hero Stat
      const statFont = Math.round(Math.min(W, H) * 0.088);
      const statGrad = ctx.createLinearGradient(W / 2 - 90, widgetTop, W / 2 + 90, widgetTop + widgetH);
      statGrad.addColorStop(0, theme.accent);
      statGrad.addColorStop(1, theme.accent2);
      ctx.font = `900 ${statFont}px "Inter", "Cairo", sans-serif`;
      ctx.fillStyle = statGrad;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(displayStat, W / 2, widgetTop + widgetH * 0.44);

      ctx.font = `700 ${Math.round(Math.min(W, H) * 0.028)}px "Cairo", "Inter", sans-serif`;
      ctx.fillStyle = theme.textSub;
      ctx.fillText((sc.statLabel || "").slice(0, 28), W / 2, widgetTop + widgetH * 0.78);
    }

    ctx.restore(); // End kinetic scene transform

    // 8B. V38 Photo SideCard/PiP & Animated Character Overlay
    if (mgPhoto && (mgPMode === "sideCard" || mgPMode === "pipCircle")) {
      drawPhotoOverlay(ctx, mgPhoto, W, H, mgPMode, localP, enterP, exitP, theme.accent, theme.accent2, mgWide, mgRtl, globalTimeSec);
    }
    const mgChar: CharacterType = sc.character || "presenter";
    if (showCharacters && mgChar !== "none") {
      const cSize = Math.round(Math.min(W, H) * 0.22);
      const cX = mgRtl ? Math.round(W * 0.14) : Math.round(W * 0.86);
      const cY = Math.round(H * 0.82);
      ctx.save();
      ctx.globalAlpha = clamp01(enterP * 1.3) * exitP;
      drawAnimatedCharacter(ctx, cX, cY, cSize, mgChar, sc.characterPose || "explaining", globalTimeSec, theme.accent, theme.accent2);
      ctx.restore();
    }

    // 9. Split Shutter Blades Overlay (for "shutter" animation style)
    if (animKey === "shutter" && enterP < 0.99) {
      const openH = (H / 2) * (1 - easeOutExpo(enterP));
      ctx.fillStyle = theme.bg1;
      ctx.fillRect(0, 0, W, openH);
      ctx.fillRect(0, H - openH, W, openH);
      ctx.fillStyle = theme.accent;
      ctx.fillRect(0, openH - 3, W, 3);
      ctx.fillRect(0, H - openH, W, 3);
    }

    // V65 World-Class Stat Widget, Broadcast Lower-Third & Transition
    try {
      const mgIsRtl = adLang === "ar";
      drawLiveStatWidgetV65(ctx, W, H, localTime, `${sc.headline || ""} ${sc.subtext || ""} ${sc.statValue || ""}`, theme.accent, true, mgIsRtl);
      drawBroadcastLowerThirdV65(ctx, W, H, localTime, scDur, scIdx, sceneList.length, sc.headline || "", worldPreset, theme.accent, true, mgIsRtl);
      drawWorldClassTransitionOverlayV65(ctx, W, H, localTime, scIdx, worldPreset, theme.accent, theme.accent2);
    } catch {
      // ignore overlay errors
    }

    // 10. Bottom Kinetic Scene Counter Badge
    ctx.save();
    ctx.font = `700 ${Math.round(Math.min(W, H) * 0.024)}px "Inter", "Cairo", sans-serif`;
    ctx.fillStyle = theme.textSub;
    ctx.textAlign = "center";
    ctx.fillText(`${scIdx + 1} / ${sceneList.length}`, W / 2, H - Math.round(H * 0.032));
    ctx.restore();

    ctx.restore();
  };

  // Real-time 60fps Live Preview Loop
  useEffect(() => {
    let rafId = 0;
    const loop = (now: number) => {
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
            if (lastFrameRef.current > 0) {
              const dt = Math.min(0.1, (now - lastFrameRef.current) / 1000);
              playTimeRef.current = (playTimeRef.current + dt) % totalDuration;
            }
            lastFrameRef.current = now;
            setPlayTimeSec(playTimeRef.current);
          } else {
            lastFrameRef.current = 0;
          }
          renderMotionFrame(ctx, dims.w, dims.h, playTimeRef.current, scenes);
        }
      }
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  });

  // Jump preview to a specific scene
  const jumpToScene = (idx: number) => {
    setActiveSceneIdx(idx);
    let acc = 0;
    for (let i = 0; i < idx && i < scenes.length; i++) {
      acc += Math.max(2, scenes[i].duration || 3.5);
    }
    playTimeRef.current = acc + 0.55;
    setPlayTimeSec(playTimeRef.current);
  };

  // Update field on active scene
  const updateSceneField = <K extends keyof MotionScene>(field: K, value: MotionScene[K]) => {
    setScenes((prev) =>
      prev.map((item, idx) => (idx === safeActiveIdx ? { ...item, [field]: value } : item))
    );
  };

  // Add / Duplicate / Reorder / Delete scene
  const addNewScene = () => {
    const newSc: MotionScene = {
      id: `sc-${Date.now()}`,
      icon: "✨",
      tag: isEn ? `SCENE ${scenes.length + 1}` : `مشهد ${scenes.length + 1}`,
      headline: isEn ? "Bold New Highlight" : "نقطة قوة جديدة",
      subtext: isEn ? "Short punchy subtitle goes here" : "سطر توضيحي قصير وجذاب هنا",
      statValue: "99%",
      statLabel: isEn ? "Customer Trust" : "ثقة العملاء",
      chartValues: [40, 65, 82, 99],
      voiceLine: isEn ? "Discover what makes this offer truly unstoppable." : "اكتشف الميزة اللي بتخلي عرضك لا يُقاوم.",
      duration: 3.5,
    };
    const next = [...scenes, newSc];
    setScenes(next);
    setActiveSceneIdx(next.length - 1);
  };

  const duplicateActiveScene = () => {
    if (!currentEditScene) return;
    const copy: MotionScene = { ...currentEditScene, id: `sc-${Date.now()}` };
    const next = [...scenes];
    next.splice(safeActiveIdx + 1, 0, copy);
    setScenes(next);
    setActiveSceneIdx(safeActiveIdx + 1);
  };

  const moveActiveScene = (dir: -1 | 1) => {
    const target = safeActiveIdx + dir;
    if (target < 0 || target >= scenes.length) return;
    const next = [...scenes];
    const tmp = next[safeActiveIdx];
    next[safeActiveIdx] = next[target];
    next[target] = tmp;
    setScenes(next);
    setActiveSceneIdx(target);
  };

  const deleteActiveScene = () => {
    if (scenes.length <= 1) return;
    const next = scenes.filter((_, idx) => idx !== safeActiveIdx);
    setScenes(next);
    setActiveSceneIdx(Math.max(0, safeActiveIdx - 1));
  };

  // AI 1-Tap Motion Script Generator (API #26 /api/motion-script)
  const generateAiMotionScript = async () => {
    if (!topic.trim()) {
      setAiMsg(isEn ? "Enter a topic or brand name first." : "اكتب اسم المنتج أو الفكرة الأول.");
      return;
    }
    setAiLoading(true);
    setAiMsg("");
    try {
      const goalLabels: Record<MotionGoalKey, string> = {
        sales: isEn ? "High-converting viral sales ad" : "إعلان مبيعات ناري عالي التحويل",
        infographic: isEn ? "Data-driven statistical infographic" : "إنفوجرافيك إحصائي بالأرقام",
        launch: isEn ? "Luxury Apple-style product launch" : "إطلاق منتج فاخر بأسلوب Apple",
        edu: isEn ? "Fast engaging educational explainer" : "شرح فكرة تعليمية بأسلوب شيق",
      };
      const res = await fetch("/api/motion-script", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic: topic.trim(),
          offer: offer.trim(),
          dialect,
          adLang,
          goal: goalLabels[goal],
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed");
      if (Array.isArray(data.scenes) && data.scenes.length > 0) {
        const mapped: MotionScene[] = data.scenes.map((s: Partial<MotionScene>, i: number) => ({
          id: `ai-${Date.now()}-${i}`,
          icon: s.icon || QUICK_ICONS[i % QUICK_ICONS.length],
          tag: String(s.tag || `0${i + 1}`),
          headline: String(s.headline || topic),
          subtext: String(s.subtext || ""),
          statValue: String(s.statValue || "10X"),
          statLabel: String(s.statLabel || ""),
          chartValues:
            Array.isArray(s.chartValues) && s.chartValues.length >= 4
              ? s.chartValues.slice(0, 4).map((n) => Number(n) || 50)
              : [32, 56, 78, 96],
          voiceLine: String(s.voiceLine || ""),
          duration: Math.max(2.5, Math.min(6, Number(s.duration) || 3.5)),
        }));
        setScenes(mapped);
        setActiveSceneIdx(0);
        playTimeRef.current = 0;
        if (data.recommendedTheme && MOTION_THEMES[data.recommendedTheme as MotionThemeKey]) {
          setThemeKey(data.recommendedTheme as MotionThemeKey);
        }
        if (
          data.recommendedAnim &&
          ["slam", "elastic", "flip", "counter", "shutter"].indexOf(data.recommendedAnim) !== -1
        ) {
          setAnimKey(data.recommendedAnim as MotionAnimKey);
        }
        setVoUrl(null);
        voBufferRef.current = null;
        setAiMsg(
          isEn
            ? `✨ AI crafted ${mapped.length} kinetic scenes! Preview is playing live.`
            : `✨ تم تأليف وإخراج ${mapped.length} مشاهد موشن جرافيك! شاهد المعاينة الحية فوق.`
        );
      }
    } catch (err: unknown) {
      setAiMsg(
        isEn
          ? `Error: ${err instanceof Error ? err.message : "Could not generate"}`
          : `حصل خطأ: ${err instanceof Error ? err.message : "جرّب تاني"}`
      );
    } finally {
      setAiLoading(false);
    }
  };

  // Generate Human AI Voiceover (ZERO MUSIC!) via /api/voiceover
  const generateMotionVoiceover = async (): Promise<ArrayBuffer | null> => {
    const fullScript = scenes
      .map((s) => (s.voiceLine || s.headline || "").trim())
      .filter(Boolean)
      .join(". ");
    if (!fullScript) return null;
    setVoLoading(true);
    setStatusMsg(isEn ? "Generating studio human voiceover..." : "جاري توليد التعليق الصوتي البشري...");
    try {
      const res = await fetch("/api/voiceover", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: fullScript,
          voice: voVoice,
          style: isEn ? "energetic commercial narrator" : "مذيع إعلانات موشن جرافيك حماسي وواضح",
        }),
      });
      if (!res.ok) throw new Error("Voiceover failed");
      const arrBuf = await res.arrayBuffer();
      voBufferRef.current = arrBuf;
      const blob = new Blob([arrBuf], { type: "audio/wav" });
      const url = replaceTrackedBlobUrl("motion:vo", blob);
      setVoUrl(url);

      // Measure audio duration
      const tmpCtx = new AudioContext();
      const decoded = await tmpCtx.decodeAudioData(arrBuf.slice(0));
      setVoDuration(decoded.duration);
      tmpCtx.close().catch(() => {});

      setStatusMsg(
        isEn
          ? `🎙️ Voiceover ready (${decoded.duration.toFixed(1)}s) — Zero music!`
          : `🎙️ التعليق الصوتي جاهز (${decoded.duration.toFixed(1)} ثانية) — بدون موسيقى نهائياً!`
      );
      return arrBuf;
    } catch {
      setStatusMsg(isEn ? "Voiceover failed — you can still export with pure SFX." : "تعذر توليد الصوت — يمكنك التصدير بالمؤثرات الصوتية النقية.");
      return null;
    } finally {
      setVoLoading(false);
    }
  };

  // Export High-Res Current Frame as PNG Slide
  const exportCurrentPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const url = canvas.toDataURL("image/png");
    const a = document.createElement("a");
    a.href = url;
    a.download = `wamda-motion-slide-${safeActiveIdx + 1}.png`;
    a.click();
  };

  // Export Full Motion Graphics Video (720p or 1080p Full HD, Pure SFX + Optional Human VO, ZERO MUSIC)
  const exportMotionVideo = async () => {
    if (exporting) return;
    setExporting(true);
    setExportProgress(0);
    setExportedUrl(null);
    setIsPlaying(false);
    setStatusMsg(
      isEn
        ? `Rendering ${quality} Motion Graphics video...`
        : `جاري تصدير فيديو الموشن جرافيك بجودة ${quality}...`
    );

    let audioCtx: AudioContext | null = null;
    try {
      // Optional voiceover generation if enabled & not yet generated
      let voiceBuf = voBufferRef.current;
      if (voEnabled && !voiceBuf) {
        voiceBuf = await generateMotionVoiceover();
      }

      const base = getBaseDims(ratio);
      const resScale = quality === "1080p" ? 1.5 : 1;
      const outCanvas = document.createElement("canvas");
      outCanvas.width = Math.round(base.w * resScale);
      outCanvas.height = Math.round(base.h * resScale);
      const ctx = outCanvas.getContext("2d");
      if (!ctx) throw new Error("Canvas unavailable");

      // Sync scene durations if voiceover is longer than base totalDuration
      let exportScenes = scenes;
      let exportTotal = getTotalDuration(scenes);
      if (voEnabled && voiceBuf) {
        audioCtx = new AudioContext();
        const decodedVo = await audioCtx.decodeAudioData(voiceBuf.slice(0));
        if (decodedVo.duration + 0.6 > exportTotal) {
          const factor = (decodedVo.duration + 0.6) / exportTotal;
          exportScenes = scenes.map((s) => ({
            ...s,
            duration: Number(((s.duration || 3.5) * factor).toFixed(2)),
          }));
          exportTotal = getTotalDuration(exportScenes);
        }

        // Mix stream: Voiceover + Procedural Motion SFX (ZERO MUSIC!)
        const dest = audioCtx.createMediaStreamDestination();
        const voSrc = audioCtx.createBufferSource();
        voSrc.buffer = decodedVo;
        const voGain = audioCtx.createGain();
        voGain.gain.value = 1.05;
        voSrc.connect(voGain);
        voGain.connect(dest);
        voSrc.start(audioCtx.currentTime + 0.08);

        if (sfxEnabled) {
          let cursor = 0;
          for (let i = 0; i < exportScenes.length; i++) {
            triggerMotionSfx(audioCtx, dest, audioCtx.currentTime + cursor + 0.04, "cut");
            triggerMotionSfx(audioCtx, dest, audioCtx.currentTime + cursor + 0.62, "pop");
            cursor += Math.max(2, exportScenes[i].duration || 3.5);
          }
        }

        const videoStream = outCanvas.captureStream(30);
        const combinedTracks = [...videoStream.getVideoTracks(), ...dest.stream.getAudioTracks()];
        const combinedStream = new MediaStream(combinedTracks);
        await recordStream(combinedStream, ctx, base, resScale, exportTotal, exportScenes);
      } else {
        // Pure SFX Only (ZERO MUSIC)
        audioCtx = new AudioContext();
        const dest = audioCtx.createMediaStreamDestination();
        if (sfxEnabled) {
          let cursor = 0;
          for (let i = 0; i < exportScenes.length; i++) {
            triggerMotionSfx(audioCtx, dest, audioCtx.currentTime + cursor + 0.04, "cut");
            triggerMotionSfx(audioCtx, dest, audioCtx.currentTime + cursor + 0.62, "pop");
            cursor += Math.max(2, exportScenes[i].duration || 3.5);
          }
        }
        const videoStream = outCanvas.captureStream(30);
        const combinedTracks = [...videoStream.getVideoTracks(), ...dest.stream.getAudioTracks()];
        const combinedStream = new MediaStream(combinedTracks);
        await recordStream(combinedStream, ctx, base, resScale, exportTotal, exportScenes);
      }
    } catch (err: unknown) {
      setStatusMsg(
        isEn
          ? `Export failed: ${err instanceof Error ? err.message : "Try 720p"}`
          : `حصل خطأ في التصدير: ${err instanceof Error ? err.message : "جرّب جودة 720p"}`
      );
    } finally {
      if (audioCtx) {
        audioCtx.close().catch(() => {});
      }
      setExporting(false);
    }
  };

  const recordStream = async (
    stream: MediaStream,
    ctx: CanvasRenderingContext2D,
    base: { w: number; h: number },
    resScale: number,
    exportTotal: number,
    exportScenes: MotionScene[]
  ) => {
    const candidates = [
      "video/mp4;codecs=avc1.42E01E,mp4a.40.2",
      "video/mp4",
      "video/webm;codecs=vp9,opus",
      "video/webm;codecs=vp8,opus",
      "video/webm",
    ];
    let chosenMime = "";
    for (let i = 0; i < candidates.length; i++) {
      if (typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported(candidates[i])) {
        chosenMime = candidates[i];
        break;
      }
    }
    const isMp4 = chosenMime.indexOf("mp4") !== -1;
    const chunks: Blob[] = [];
    const recorder = new MediaRecorder(stream, {
      mimeType: chosenMime || undefined,
      videoBitsPerSecond: quality === "1080p" ? 6500000 : 3800000,
    });
    recorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) chunks.push(e.data);
    };

    const donePromise = new Promise<Blob>((resolve) => {
      recorder.onstop = () => {
        resolve(new Blob(chunks, { type: chosenMime || (isMp4 ? "video/mp4" : "video/webm") }));
      };
    });

    // IMPORTANT: Never pass timeslice to recorder.start() for valid MP4 duration
    recorder.start();

    const startWall = performance.now();
    await new Promise<void>((resolve) => {
      const step = (now: number) => {
        const elapsed = (now - startWall) / 1000;
        ctx.setTransform(resScale, 0, 0, resScale, 0, 0);
        renderMotionFrame(ctx, base.w, base.h, Math.min(elapsed, exportTotal - 0.02), exportScenes);
        setExportProgress(Math.min(99, Math.round((elapsed / exportTotal) * 100)));
        if (elapsed < exportTotal) {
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
      finalBlob = await fixMp4DurationForReels(finalBlob, exportTotal);
    }
    const url = replaceTrackedBlobUrl("motion:export", finalBlob);
    setExportedUrl(url);
    setExportedExt(isMp4 ? "mp4" : "webm");
    setExportProgress(100);
    setStatusMsg(
      isEn
        ? `✅ ${quality} Motion Graphics video ready (${exportTotal.toFixed(1)}s, Zero Music)!`
        : `✅ فيديو الموشن جرافيك جاهز بجودة ${quality} (${exportTotal.toFixed(1)} ثانية — بدون موسيقى)!`
    );
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") setCustomLogoUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-4">
      {/* HERO HEADER */}
      <div className="rounded-3xl bg-gradient-to-br from-white/[0.05] via-black/90 to-amber-500/[0.05] border border-indigo-400/30 p-4 shadow-2xl">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-black bg-cyan-500/20 text-cyan-200 border border-cyan-400/30 mb-1">
              🎬 MOTION GRAPHICS 3.0 PRO
            </span>
            <h2 className="text-lg font-black text-white">
              {isEn ? "Kinetic Motion Graphics Studio" : "استوديو الموشن جرافيك الاحترافي"}
            </h2>
            <p className="text-xs text-white/65">
              {isEn
                ? "After Effects & Apple Keynote quality — 60fps live canvas, AI scenes, zero music!"
                : "بقوة After Effects و Apple Keynote — رسوم متحركة حية + عدادات أرقام + بدون موسيقى نهائياً."}
            </p>
          </div>
          <div className="text-right shrink-0">
            <div className="text-[10px] font-bold text-cyan-300">{scenes.length} {isEn ? "Scenes" : "مشاهد"}</div>
            <div className="text-xs font-black text-white">{totalDuration.toFixed(1)}s</div>
          </div>
        </div>

        <div className="mb-3">
          <MotionQuickPresets30
            isEn={isEn}
            scenesCount={scenes.length}
            totalDuration={totalDuration}
            onSelectPreset={(p) => {
              setTopic(isEn ? p.topicEn : p.topicAr);
              setOffer(isEn ? p.offerEn : p.offerAr);
              setGoal(p.goal);
            }}
          />
        </div>

        {/* 1-TAP AI MOTION DIRECTOR */}
        <div className="rounded-2xl bg-black/35 border border-white/10 p-3 space-y-2.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder={isEn ? "Brand, product, or idea..." : "اكتب اسم المنتج أو الفكرة..."}
              className="w-full rounded-xl bg-white/[0.07] border border-white/15 px-3 py-2 text-xs text-white placeholder-white/40 focus:outline-none focus:border-cyan-400"
            />
            <input
              type="text"
              value={offer}
              onChange={(e) => setOffer(e.target.value)}
              placeholder={isEn ? "Offer / Call to Action..." : "العرض أو الـ CTA النهائي..."}
              className="w-full rounded-xl bg-white/[0.07] border border-white/15 px-3 py-2 text-xs text-white placeholder-white/40 focus:outline-none focus:border-cyan-400"
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
            {(
              [
                { id: "sales", ar: "🔥 إعلان مبيعات", en: "🔥 Sales Ad" },
                { id: "infographic", ar: "📊 إنفوجرافيك", en: "📊 Infographic" },
                { id: "launch", ar: "🚀 إطلاق منتج", en: "🚀 Launch" },
                { id: "edu", ar: "💡 شرح وتعليم", en: "💡 Explainer" },
              ] as { id: MotionGoalKey; ar: string; en: string }[]
            ).map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => setGoal(g.id)}
                className={`py-1.5 px-2 rounded-xl text-[11px] font-bold transition ${
                  goal === g.id
                    ? "bg-cyan-500/25 text-cyan-200 border border-cyan-400/50"
                    : "bg-white/5 text-white/65 border border-white/10"
                }`}
              >
                {isEn ? g.en : g.ar}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={generateAiMotionScript}
            disabled={aiLoading}
            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 via-purple-500 to-cyan-500 text-white font-black text-xs shadow-lg active:scale-[0.98] disabled:opacity-50"
          >
            {aiLoading
              ? isEn
                ? "⚡ AI Directing 5 Kinetic Scenes..."
                : "⚡ الذكاء الاصطناعي يخرج 5 مشاهد موشن..."
              : isEn
              ? "✨ 1-Tap AI Generate 5 Motion Scenes"
              : "✨ تأليف وإخراج 5 مشاهد موشن جرافيك بضغطة واحدة"}
          </button>
          {aiMsg && <p className="text-[11px] text-cyan-200 font-semibold text-center">{aiMsg}</p>}
        </div>
      </div>

      {/* LIVE 60FPS INTERACTIVE PREVIEW STAGE */}
      <div className="rounded-3xl bg-[#070712] border border-white/15 p-3.5 space-y-3 shadow-2xl">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            {(["9:16", "1:1", "16:9"] as MotionRatioKey[]).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRatio(r)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-black transition ${
                  ratio === r
                    ? "bg-white text-black"
                    : "bg-white/10 text-white/70 hover:text-white"
                }`}
              >
                {r}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                playTimeRef.current = 0;
                setPlayTimeSec(0);
                setIsPlaying(true);
              }}
              className="px-2.5 py-1 rounded-lg bg-white/10 text-white text-xs font-bold active:scale-95"
              title={isEn ? "Restart" : "من الأول"}
            >
              ⏮️
            </button>
            <button
              type="button"
              onClick={() => setIsPlaying((p) => !p)}
              className="px-3 py-1 rounded-lg bg-gradient-to-r from-cyan-500 to-indigo-500 text-white text-xs font-black active:scale-95"
            >
              {isPlaying
                ? isEn
                  ? "⏸️ Pause"
                  : "⏸️ إيقاف"
                : isEn
                ? "▶️ Live Play"
                : "▶️ تشغيل حي"}
            </button>
          </div>
        </div>

        {/* Canvas Container */}
        <div className="flex justify-center bg-black/60 rounded-2xl p-2 border border-white/10 overflow-hidden">
          <canvas
            ref={canvasRef}
            className={`rounded-xl shadow-2xl ${
              ratio === "9:16"
                ? "w-full max-w-[260px] aspect-[9/16]"
                : ratio === "1:1"
                ? "w-full max-w-[320px] aspect-square"
                : "w-full max-w-[440px] aspect-video"
            }`}
          />
        </div>

        {/* Live Timeline Scrubber */}
        <div className="space-y-1">
          <input
            type="range"
            min={0}
            max={totalDuration}
            step={0.05}
            value={Math.min(playTimeSec, totalDuration)}
            onChange={(e) => {
              const v = parseFloat(e.target.value);
              playTimeRef.current = v;
              setPlayTimeSec(v);
            }}
            className="w-full accent-cyan-400"
          />
          <div className="flex justify-between text-[10px] text-white/55 font-mono">
            <span>{playTimeSec.toFixed(1)}s</span>
            <span>{totalDuration.toFixed(1)}s</span>
          </div>
        </div>

        {/* Interactive Scene Pills Strip */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {scenes.map((sc, idx) => (
            <button
              key={sc.id}
              type="button"
              onClick={() => jumpToScene(idx)}
              className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-black border transition active:scale-95 ${
                idx === safeActiveIdx
                  ? "bg-indigo-500/30 border-cyan-400 text-white shadow"
                  : "bg-white/5 border-white/10 text-white/65 hover:text-white"
              }`}
            >
              {sc.icon} #{idx + 1}
            </button>
          ))}
          <button
            type="button"
            onClick={addNewScene}
            className="shrink-0 px-3 py-1.5 rounded-xl text-xs font-black bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 active:scale-95"
          >
            + {isEn ? "Scene" : "مشهد"}
          </button>
        </div>
      </div>

      {/* 6 LUXURY TEMPLATES + 5 KINETIC ANIMATIONS */}
      <div className="rounded-3xl bg-white/[0.04] border border-white/12 p-4 space-y-3.5">
        <div>
          <h3 className="text-xs font-black text-white/85 mb-2">
            {isEn ? "🎨 6 Luxury Motion Templates" : "🎨 6 قوالب موشن جرافيك عالمية"}
          </h3>
          <div className="mb-3 space-y-1.5">
            <div className="text-[11px] font-black text-emerald-300">
              {isEn ? "🌍 World-Class Channel Engine (V65)" : "🌍 محرك الموشن العالمي V65 (أبل • فوكس • كورتسجيزاجت • الدحيح)"}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
              {WORLD_CHANNEL_PRESETS_V65.map((pr) => (
                <button
                  key={pr.key}
                  type="button"
                  onClick={() => setWorldPreset(pr.key)}
                  className={`py-2 px-2 rounded-xl text-[10px] font-black border transition ${
                    worldPreset === pr.key
                      ? "bg-emerald-500/25 border-emerald-400 text-white shadow"
                      : "bg-white/5 border-white/10 text-white/70"
                  }`}
                >
                  {pr.badge} {isEn ? pr.en : pr.ar}
                </button>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {(Object.keys(MOTION_THEMES) as MotionThemeKey[]).map((k) => {
              const t = MOTION_THEMES[k];
              return (
                <button
                  key={k}
                  type="button"
                  onClick={() => setThemeKey(k)}
                  className={`p-2.5 rounded-2xl text-right border transition active:scale-95 ${
                    themeKey === k
                      ? "border-cyan-400 bg-cyan-500/15 shadow-lg"
                      : "border-white/10 bg-white/[0.03]"
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm">{t.badge}</span>
                    <span
                      className="w-4 h-4 rounded-full border border-white/30"
                      style={{ background: `linear-gradient(135deg, ${t.accent}, ${t.accent2})` }}
                    />
                  </div>
                  <div className="text-[11px] font-black text-white truncate">
                    {isEn ? t.labelEn : t.labelAr}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <h3 className="text-xs font-black text-white/85 mb-2">
            {isEn ? "⚡ Kinetic Entrance Style" : "⚡ أسلوب الحركة والانتقال"}
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
            {ANIM_OPTIONS.map((a) => (
              <button
                key={a.id}
                type="button"
                onClick={() => setAnimKey(a.id)}
                className={`py-2 px-2 rounded-xl text-[11px] font-black border transition active:scale-95 ${
                  animKey === a.id
                    ? "bg-indigo-500/30 border-indigo-400 text-white"
                    : "bg-white/5 border-white/10 text-white/65"
                }`}
              >
                {a.icon} {isEn ? a.labelEn : a.labelAr}
              </button>
            ))}
          </div>
        </div>

        {/* Visual Overlays & Brand Controls */}
        <div className="grid grid-cols-2 gap-2 pt-1">
          <button
            type="button"
            onClick={() => setShowChart((v) => !v)}
            className={`py-2 px-3 rounded-xl text-[11px] font-bold border ${
              showChart
                ? "bg-emerald-500/20 border-emerald-400/50 text-emerald-200"
                : "bg-white/5 border-white/10 text-white/55"
            }`}
          >
            {showChart
              ? isEn
                ? "📊 Data Chart: ON"
                : "📊 الرسم البياني: شغال"
              : isEn
              ? "📊 Data Chart: OFF"
              : "📊 الرسم البياني: متوقف"}
          </button>
          <button
            type="button"
            onClick={() => setShowParticles((v) => !v)}
            className={`py-2 px-3 rounded-xl text-[11px] font-bold border ${
              showParticles
                ? "bg-purple-500/20 border-purple-400/50 text-purple-200"
                : "bg-white/5 border-white/10 text-white/55"
            }`}
          >
            {showParticles
              ? isEn
                ? "✨ 3D Particles: ON"
                : "✨ جزيئات 3D: شغالة"
              : isEn
              ? "✨ 3D Particles: OFF"
              : "✨ جزيئات 3D: متوقفة"}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <input
            type="text"
            value={watermarkHandle}
            onChange={(e) => setWatermarkHandle(e.target.value)}
            placeholder="@brand.handle"
            className="rounded-xl bg-black/30 border border-white/15 px-3 py-2 text-xs text-white placeholder-white/40"
          />
          <label className="flex items-center justify-center gap-2 rounded-xl bg-white/10 border border-white/15 px-3 py-2 text-xs font-bold text-white cursor-pointer hover:bg-white/15">
            <span>🖼️ {customLogoUrl ? (isEn ? "Change Brand Logo" : "تغيير اللوجو") : (isEn ? "Upload Brand Logo" : "رفع لوجو البراند")}</span>
            <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
          </label>
        </div>
      </div>

      {/* ACTIVE SCENE EDITOR */}
      {currentEditScene && (
        <div className="rounded-3xl bg-white/[0.04] border border-white/12 p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-xs font-black text-cyan-300">
              {isEn
                ? `✏️ Edit Scene #${safeActiveIdx + 1}`
                : `✏️ تعديل المشهد #${safeActiveIdx + 1}`}
            </h3>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => moveActiveScene(-1)}
                disabled={safeActiveIdx === 0}
                className="px-2 py-1 rounded-lg bg-white/10 text-xs disabled:opacity-30"
              >
                ⬅️
              </button>
              <button
                type="button"
                onClick={() => moveActiveScene(1)}
                disabled={safeActiveIdx === scenes.length - 1}
                className="px-2 py-1 rounded-lg bg-white/10 text-xs disabled:opacity-30"
              >
                ➡️
              </button>
              <button
                type="button"
                onClick={duplicateActiveScene}
                className="px-2 py-1 rounded-lg bg-white/10 text-xs"
                title={isEn ? "Duplicate" : "نسخ المشهد"}
              >
                📋
              </button>
              <button
                type="button"
                onClick={deleteActiveScene}
                disabled={scenes.length <= 1}
                className="px-2 py-1 rounded-lg bg-rose-500/20 text-rose-200 text-xs disabled:opacity-30"
                title={isEn ? "Delete" : "حذف"}
              >
                🗑️
              </button>
            </div>
          </div>

          {/* Quick Icon Picker */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {QUICK_ICONS.map((ic) => (
              <button
                key={ic}
                type="button"
                onClick={() => updateSceneField("icon", ic)}
                className={`shrink-0 w-8 h-8 rounded-xl text-base flex items-center justify-center border ${
                  currentEditScene.icon === ic
                    ? "bg-cyan-500/30 border-cyan-400"
                    : "bg-white/5 border-white/10"
                }`}
              >
                {ic}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <input
              type="text"
              value={currentEditScene.tag}
              onChange={(e) => updateSceneField("tag", e.target.value)}
              placeholder={isEn ? "Badge Tag (e.g. THE HOOK)" : "الوسم العلوي (مثلاً: الحل الذكي)"}
              className="rounded-xl bg-black/35 border border-white/15 px-3 py-2 text-xs text-white"
            />
            <div className="flex items-center gap-2 rounded-xl bg-black/35 border border-white/15 px-3 py-2">
              <span className="text-[11px] text-white/60 shrink-0">
                {isEn ? "Duration:" : "المدة:"} {currentEditScene.duration.toFixed(1)}s
              </span>
              <input
                type="range"
                min={2.5}
                max={6}
                step={0.5}
                value={currentEditScene.duration}
                onChange={(e) => updateSceneField("duration", parseFloat(e.target.value))}
                className="w-full accent-indigo-400"
              />
            </div>
          </div>

          <input
            type="text"
            value={currentEditScene.headline}
            onChange={(e) => updateSceneField("headline", e.target.value)}
            placeholder={isEn ? "Main Kinetic Headline..." : "العنوان الرئيسي المتحرك..."}
            className="w-full rounded-xl bg-black/35 border border-white/15 px-3 py-2 text-xs font-bold text-white"
          />

          <input
            type="text"
            value={currentEditScene.subtext}
            onChange={(e) => updateSceneField("subtext", e.target.value)}
            placeholder={isEn ? "Supporting Subtitle..." : "السطر التوضيحي..."}
            className="w-full rounded-xl bg-black/35 border border-white/15 px-3 py-2 text-xs text-white"
          />

          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              value={currentEditScene.statValue}
              onChange={(e) => updateSceneField("statValue", e.target.value)}
              placeholder={isEn ? "Stat (e.g. 10X, 98%)" : "الرقم المتحرك (مثلاً: +340%)"}
              className="rounded-xl bg-black/35 border border-white/15 px-3 py-2 text-xs font-black text-cyan-300"
            />
            <input
              type="text"
              value={currentEditScene.statLabel}
              onChange={(e) => updateSceneField("statLabel", e.target.value)}
              placeholder={isEn ? "Stat Label" : "وصف الرقم"}
              className="rounded-xl bg-black/35 border border-white/15 px-3 py-2 text-xs text-white"
            />
          </div>

          <textarea
            rows={2}
            value={currentEditScene.voiceLine}
            onChange={(e) => updateSceneField("voiceLine", e.target.value)}
            placeholder={isEn ? "Narrator spoken line for this scene..." : "جملة المذيع البشري لهذا المشهد..."}
            className="w-full rounded-xl bg-black/35 border border-white/15 px-3 py-2 text-xs text-white/90"
          />

          <div className="rounded-xl bg-fuchsia-950/35 border border-fuchsia-400/30 p-2.5 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-black text-fuchsia-200">
                🎭 {isEn ? "Animated Person & Scene Photo" : "شخصية متحركة وصورة للمشهد"}
              </span>
              <button
                type="button"
                onClick={() => setShowCharacters((v) => !v)}
                className={`px-2 py-0.5 rounded-lg text-[10px] font-black border ${
                  showCharacters ? "bg-emerald-500/25 border-emerald-400 text-emerald-200" : "bg-white/5 border-white/15 text-white/55"
                }`}
              >
                {showCharacters ? (isEn ? "ON" : "مفعّل") : isEn ? "OFF" : "متوقف"}
              </button>
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              <select
                value={currentEditScene.character || "presenter"}
                onChange={(e) => updateSceneField("character", e.target.value as CharacterType)}
                className="rounded-lg bg-black/50 border border-white/15 px-2 py-1 text-[10px] font-bold text-white"
              >
                {CHARACTER_OPTIONS.map((c) => (
                  <option key={c.id} value={c.id} className="bg-slate-900">
                    {c.icon} {isEn ? c.en : c.ar}
                  </option>
                ))}
              </select>
              <select
                value={currentEditScene.characterPose || "explaining"}
                onChange={(e) => updateSceneField("characterPose", e.target.value as CharacterPose)}
                className="rounded-lg bg-black/50 border border-white/15 px-2 py-1 text-[10px] font-bold text-white"
              >
                {POSE_OPTIONS.map((p) => (
                  <option key={p.id} value={p.id} className="bg-slate-900">
                    {p.icon} {isEn ? p.en : p.ar}
                  </option>
                ))}
              </select>
              <select
                value={currentEditScene.photoMode || "pipCircle"}
                onChange={(e) => updateSceneField("photoMode", e.target.value as PhotoDisplayMode)}
                className="rounded-lg bg-black/50 border border-white/15 px-2 py-1 text-[10px] font-bold text-white"
              >
                {PHOTO_MODE_OPTIONS.map((m) => (
                  <option key={m.id} value={m.id} className="bg-slate-900">
                    {m.icon} {isEn ? m.en : m.ar}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-center gap-2">
              <label className="px-2.5 py-1 rounded-lg bg-sky-500/20 border border-sky-400/40 text-sky-200 text-[10px] font-black cursor-pointer">
                <span>📷 {isEn ? "Add Scene Photo" : "ارفع صورة للمشهد"}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const reader = new FileReader();
                    reader.onload = () => {
                      if (typeof reader.result === "string") {
                        getMgImg(reader.result);
                        updateSceneField("photoDataUrl", reader.result);
                      }
                    };
                    reader.readAsDataURL(file);
                  }}
                  className="hidden"
                />
              </label>
              {currentEditScene.photoDataUrl && (
                <button
                  type="button"
                  onClick={() => updateSceneField("photoDataUrl", undefined)}
                  className="px-2 py-1 rounded-lg bg-rose-500/20 border border-rose-400/40 text-rose-200 text-[10px] font-black"
                >
                  🗑️ {isEn ? "Remove" : "حذف الصورة"}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ZERO-MUSIC AUDIO & FULL HD EXPORT PANEL */}
      <div className="rounded-3xl bg-gradient-to-br from-emerald-950/50 via-[#0b0c18] to-indigo-950/60 border border-emerald-400/25 p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-black text-white">
            {isEn ? "🔊 Studio Audio & Export (Zero Music)" : "🔊 الصوت والتصدير الاحترافي (بدون موسيقى نهائياً)"}
          </h3>
          <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-200 border border-emerald-400/30">
            🔇 NO MUSIC
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setSfxEnabled((v) => !v)}
            className={`py-2 px-3 rounded-xl text-[11px] font-bold border ${
              sfxEnabled
                ? "bg-cyan-500/20 border-cyan-400/50 text-cyan-200"
                : "bg-white/5 border-white/10 text-white/50"
            }`}
          >
            {sfxEnabled
              ? isEn
                ? "💥 Motion SFX: ON"
                : "💥 مؤثرات حركة (Whoosh/Slam): شغالة"
              : isEn
              ? "💥 Motion SFX: OFF"
              : "💥 مؤثرات الحركة: متوقفة"}
          </button>
          <button
            type="button"
            onClick={() => setVoEnabled((v) => !v)}
            className={`py-2 px-3 rounded-xl text-[11px] font-bold border ${
              voEnabled
                ? "bg-indigo-500/25 border-indigo-400/50 text-indigo-200"
                : "bg-white/5 border-white/10 text-white/50"
            }`}
          >
            {voEnabled
              ? isEn
                ? "🎙️ AI Human Voice: ON"
                : "🎙️ تعليق صوتي بشري: شغال"
              : isEn
              ? "🎙️ AI Human Voice: OFF"
              : "🎙️ تعليق صوتي بشري: متوقف"}
          </button>
        </div>

        {voEnabled && (
          <div className="rounded-2xl bg-black/30 border border-white/10 p-3 space-y-2">
            <div className="flex items-center gap-2">
              <select
                value={voVoice}
                onChange={(e) => {
                  setVoVoice(e.target.value);
                  setVoUrl(null);
                  voBufferRef.current = null;
                }}
                className="flex-1 rounded-xl bg-white/10 border border-white/15 px-3 py-2 text-xs text-white"
              >
                {VOICE_OPTIONS.map((v) => (
                  <option key={v.id} value={v.id} className="bg-slate-900">
                    {isEn ? v.labelEn : v.labelAr}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={generateMotionVoiceover}
                disabled={voLoading}
                className="px-3 py-2 rounded-xl bg-indigo-500 text-white text-xs font-black active:scale-95 disabled:opacity-50"
              >
                {voLoading ? "..." : isEn ? "🎙️ Generate" : "🎙️ توليد الصوت"}
              </button>
            </div>
            {voUrl && (
              <audio controls src={voUrl} className="w-full h-8" />
            )}
            {voDuration > 0 && (
              <p className="text-[10px] text-indigo-200">
                {isEn
                  ? `Voiceover duration: ${voDuration.toFixed(1)}s (auto-synced to scenes)`
                  : `مدة التعليق الصوتي: ${voDuration.toFixed(1)} ثانية (يتزامن تلقائياً مع المشاهد)`}
              </p>
            )}
          </div>
        )}

        {/* Quality Switcher */}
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

        {/* Main Export Buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <button
            type="button"
            onClick={exportMotionVideo}
            disabled={exporting}
            className="sm:col-span-2 py-3 rounded-2xl bg-gradient-to-r from-emerald-500 via-cyan-500 to-indigo-500 text-white font-black text-xs shadow-xl active:scale-[0.98] disabled:opacity-50"
          >
            {exporting
              ? isEn
                ? `🎬 Rendering ${exportProgress}%...`
                : `🎬 جاري التصدير ${exportProgress}%...`
              : isEn
              ? `🎬 Export ${quality} Motion Video`
              : `🎬 تصدير فيديو موشن جرافيك (${quality})`}
          </button>
          <button
            type="button"
            onClick={exportCurrentPng}
            className="py-3 rounded-2xl bg-white/10 border border-white/15 text-white font-bold text-xs active:scale-95"
          >
            📸 {isEn ? "Save PNG Slide" : "حفظ لقطة PNG"}
          </button>
        </div>

        {exporting && (
          <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-emerald-400 to-cyan-400 transition-all duration-150"
              style={{ width: `${exportProgress}%` }}
            />
          </div>
        )}

        {/* V71: 1-Tap Viral Publish Pack & Auto-Thumbnail */}
        <ViralPublishPackModalV68
          isEn={isEn}
          adLang={adLang}
          scriptText={`${topic} — ${offer}`}
          sceneTitle={topic}
          channelHandle={watermarkHandle}
        />

        {statusMsg && <p className="text-xs text-emerald-200 font-bold text-center">{statusMsg}</p>}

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
              download={`wamda-motion-${quality}.${exportedExt}`}
              className="block w-full text-center py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-black text-xs shadow-lg"
            >
              ⬇️ {isEn ? `Download Motion Video (.${exportedExt.toUpperCase()})` : `تحميل فيديو الموشن جرافيك (.${exportedExt.toUpperCase()})`}
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
