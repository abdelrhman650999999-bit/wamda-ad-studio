"use client";
import { ScriptToMotionToolkit30 } from "./MotionDirectorPro30";
import React, { useState, useRef, useEffect } from "react";
import { fixMp4DurationForReels } from "../lib/mp4Fix";
import { remuxFragmentedMp4ToStandard } from "../lib/fmp4ToStandardMp4";
import { exportStandardMp4WithWebCodecs } from "../lib/standardMp4Encoder";
import {
  applyCinemaCamera,
  drawKaraokeSubtitles,
  drawLiveVoiceWaveform,
  drawMotionParallaxFx,
  drawProGlassCard,
  drawStudioVignette,
} from "../lib/cinemaVisualFx";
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
import {
  ScheduledVoiceClip,
  createUnlockedExportAudio,
  fetchSceneVoiceBuffer,
  mixVoiceClipsToSingleMasterBuffer,
  previewSceneVoice,
  waitMs,
} from "../lib/audioSyncEngine";
import {
  TransitionStyleKey,
  CaptionStyleKey,
  applyCinematicTransition,
  drawTransitionFlashOverlay,
  playCinemaTransitionSfx,
  drawChapterProgressBar,
  drawTalkingCharacterV51,
  drawStyledSubtitlesV51,
  drawExtraMotionLayoutV51,
} from "../lib/cinemaUpgradesV51";
import { consumePendingStudioScript, loadBrandBrain } from "../lib/brandBrain";
import {
  drawMotionUltraBackdropV58,
  drawMotionSceneBadgeV58,
} from "../lib/motionUltraFxV58";
import { drawViralFreeWatermarkV58 } from "../lib/viralWatermarkV58";
import ViralPublishPackModalV68 from "./ViralPublishPackModalV68";
import AnimTitanV75Bar from "./AnimTitanV75Bar";
import {
  DEFAULT_ANIM_EMPIRE_V87,
  AnimEmpireConfigV87,
  AnimPresetV87,
  drawAnimWorldBgV87,
  drawSpeechBubbleV87,
  drawAnimCinemaFxV87,
  drawAnimTransitionV87,
  getCharacterEntranceV87,
} from "../lib/animEmpireV87";
import {
  DEFAULT_V75_FLAGS,
  V75AnimTitanFlags,
  applyCinemaCameraRigV75,
  drawCinemaTransitionV75,
  playAnimTitanSfxV75,
  extractVoiceEnvelopeV75,
  sampleVoiceEnergyV75,
  detectEmotionPoseV75,
  drawKineticInfographicOverlayV75,
  drawKineticWordCaptionsV75,
  drawParallaxDepthLayerV75,
} from "../lib/worldClassAnimTitanV75";
import {
  WORLD_CHANNEL_PRESETS_V65,
  drawWorldClassAtmosphereV65,
  drawLiveStatWidgetV65,
  drawBroadcastLowerThirdV65,
  drawWorldClassTransitionOverlayV65,
  type WorldChannelPresetV65,
} from "../lib/worldClassAnimEngineV65";

type ChannelThemeKey =
  | "kurzgesagt"
  | "voxDoc"
  | "appleKeynote"
  | "dubaiGold"
  | "emeraldFinance"
  | "cleanWhite";

type MotionLayoutKey =
  | "heroStat"
  | "barChart"
  | "processFlow"
  | "splitCompare"
  | "quoteSpotlight"
  | "bulletReveal"
  | "viralHook"
  | "mindMap"
  | "timelineRoad"
  | "beforeAfter";

type ScriptMotionScene = {
  id: string;
  index: number;
  layout: MotionLayoutKey;
  icon: string;
  kicker: string;
  headline: string;
  bullets: string[];
  statValue: string;
  statLabel: string;
  chartValues: number[];
  compareLeft: string;
  compareRight: string;
  narration: string;
  durationSec: number;
  character?: CharacterType;
  characterPose?: CharacterPose;
  imageQuery?: string;
  photoDataUrl?: string;
  photoMode?: PhotoDisplayMode;
};

type ChannelTheme = {
  ar: string;
  en: string;
  badge: string;
  bg1: string;
  bg2: string;
  accent: string;
  accent2: string;
  text: string;
  sub: string;
  card: string;
  isLight?: boolean;
};

const CHANNEL_THEMES: Record<ChannelThemeKey, ChannelTheme> = {
  kurzgesagt: {
    ar: "كورتسجيزاجت",
    en: "Kurzgesagt",
    badge: "🪐",
    bg1: "#070b24",
    bg2: "#161d4a",
    accent: "#38bdf8",
    accent2: "#fbbf24",
    text: "#ffffff",
    sub: "rgba(224,242,254,0.85)",
    card: "rgba(15,23,60,0.72)",
  },
  voxDoc: {
    ar: "Vox وثائقي",
    en: "Vox Editorial",
    badge: "📰",
    bg1: "#111214",
    bg2: "#1e2024",
    accent: "#facc15",
    accent2: "#fb7185",
    text: "#ffffff",
    sub: "rgba(228,228,231,0.85)",
    card: "rgba(30,32,38,0.82)",
  },
  appleKeynote: {
    ar: "Apple Keynote",
    en: "Apple Keynote",
    badge: "✨",
    bg1: "#040612",
    bg2: "#0e1530",
    accent: "#6366f1",
    accent2: "#22d3ee",
    text: "#ffffff",
    sub: "rgba(226,232,240,0.84)",
    card: "rgba(255,255,255,0.07)",
  },
  dubaiGold: {
    ar: "بيزنس ذهبي",
    en: "Gold Business",
    badge: "👑",
    bg1: "#0a0704",
    bg2: "#1f1507",
    accent: "#f5c542",
    accent2: "#f59e0b",
    text: "#fffbeb",
    sub: "rgba(254,243,199,0.84)",
    card: "rgba(245,197,66,0.09)",
  },
  emeraldFinance: {
    ar: "اقتصاد ومال",
    en: "Finance Pro",
    badge: "📈",
    bg1: "#031411",
    bg2: "#072d25",
    accent: "#10b981",
    accent2: "#38bdf8",
    text: "#f0fdf4",
    sub: "rgba(209,250,229,0.84)",
    card: "rgba(6,40,34,0.78)",
  },
  cleanWhite: {
    ar: "أكاديمي أبيض",
    en: "Clean Studio",
    badge: "🎓",
    bg1: "#f8fafc",
    bg2: "#e2e8f0",
    accent: "#4f46e5",
    accent2: "#0284c7",
    text: "#0f172a",
    sub: "rgba(30,41,59,0.8)",
    card: "rgba(255,255,255,0.88)",
    isLight: true,
  },
};

const LAYOUT_CYCLE: MotionLayoutKey[] = [
  "heroStat",
  "bulletReveal",
  "barChart",
  "processFlow",
  "splitCompare",
  "quoteSpotlight",
  "viralHook",
  "mindMap",
  "timelineRoad",
  "beforeAfter",
];

const QUICK_ICONS = ["🚀", "🧠", "📈", "⚡", "💎", "🔥", "🎯", "🌍", "💡", "👑"];

const VOICE_LIST = [
  { id: "Charon", ar: "راوي يوتيوب فخم (Charon)", en: "Deep Narrator (Charon)" },
  { id: "Fenrir", ar: "يوتيوبر حماسي (Fenrir)", en: "Energetic YouTuber (Fenrir)" },
  { id: "Puck", ar: "شاب شبابي (Puck)", en: "Youthful Host (Puck)" },
  { id: "Kore", ar: "مذيعة واثقة (Kore)", en: "Confident Female (Kore)" },
  { id: "Zephyr", ar: "بنت حماسية (Zephyr)", en: "Upbeat Female (Zephyr)" },
  { id: "Sulafat", ar: "راوية ناعمة (Sulafat)", en: "Warm Narrator (Sulafat)" },
];

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function easeOutBack(t: number): number {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function formatClock(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m < 10 ? "0" : ""}${m}:${r < 10 ? "0" : ""}${r}`;
}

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

function animateMetric(raw: string, progress: number): string {
  const m = (raw || "").match(/^([^\d]*)(\d+(?:\.\d+)?)(.*)$/);
  if (!m) return raw || "";
  const val = parseFloat(m[2]) * easeOutCubic(clamp01(progress));
  const formatted = m[2].indexOf(".") !== -1 ? val.toFixed(1) : String(Math.round(val));
  return `${m[1] || ""}${formatted}${m[3] || ""}`;
}

function getSubtitleWindow(narration: string, localP: number): string {
  const words = (narration || "").trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "";
  const chunk = 8;
  const totalChunks = Math.max(1, Math.ceil(words.length / chunk));
  const idx = Math.min(totalChunks - 1, Math.floor(clamp01(localP) * totalChunks));
  return words.slice(idx * chunk, (idx + 1) * chunk).join(" ");
}

// Smart Natural Script Chunker: splits ANY length script (2 min -> 30+ min) cleanly at sentence boundaries!
function chunkUserScript(rawScript: string, wordsPerScene: number): string[] {
  const clean = (rawScript || "").replace(/\r\n/g, "\n").trim();
  if (!clean) return [];
  const paragraphs = clean
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  const chunks: string[] = [];
  let bufferWords: string[] = [];

  for (let p = 0; p < paragraphs.length; p++) {
    const sentences = paragraphs[p]
      .split(/(?<=[.!?؟،؛])\s+/)
      .map((s) => s.trim())
      .filter(Boolean);

    for (let s = 0; s < sentences.length; s++) {
      const sWords = sentences[s].split(/\s+/).filter(Boolean);
      if (bufferWords.length > 0 && bufferWords.length + sWords.length > wordsPerScene + 12) {
        chunks.push(bufferWords.join(" "));
        bufferWords = [];
      }
      for (let w = 0; w < sWords.length; w++) {
        bufferWords.push(sWords[w]);
        if (bufferWords.length >= wordsPerScene + 18) {
          chunks.push(bufferWords.join(" "));
          bufferWords = [];
        }
      }
    }
    if (bufferWords.length >= Math.round(wordsPerScene * 0.65)) {
      chunks.push(bufferWords.join(" "));
      bufferWords = [];
    }
  }
  if (bufferWords.length > 0) {
    if (chunks.length > 0 && bufferWords.length < 10) {
      chunks[chunks.length - 1] = `${chunks[chunks.length - 1]} ${bufferWords.join(" ")}`;
    } else {
      chunks.push(bufferWords.join(" "));
    }
  }
  return chunks;
}

// Fallback local art-director if any network batch fails
function buildFallbackScene(chunk: string, idx: number, isEn: boolean): ScriptMotionScene {
  const words = chunk.split(/\s+/).filter(Boolean);
  const estDur = Math.max(5, Math.round(words.length / 2.3) + 1);
  const numMatch = chunk.match(/\d+(?:[.,]\d+)?%?/);
  return {
    id: `sm-${Date.now()}-${idx}`,
    index: idx,
    layout: LAYOUT_CYCLE[idx % LAYOUT_CYCLE.length],
    icon: QUICK_ICONS[idx % QUICK_ICONS.length],
    kicker: isEn ? `SCENE ${idx + 1}` : `مشهد ${idx + 1}`,
    headline: words.slice(0, 5).join(" "),
    bullets: [
      words.slice(0, 7).join(" "),
      words.slice(7, 15).join(" ") || words.slice(0, 6).join(" "),
      words.slice(15, 23).join(" ") || words.slice(-6).join(" "),
    ].filter(Boolean),
    statValue: numMatch ? numMatch[0] : `#${idx + 1}`,
    statLabel: isEn ? "Key Insight" : "نقطة محورية",
    chartValues: [30 + (idx * 7) % 25, 52 + (idx * 5) % 20, 74 + (idx * 9) % 18, 96],
    compareLeft: isEn ? "Before" : "الطريقة التقليدية",
    compareRight: isEn ? "After" : "النتيجة الذكية",
    narration: chunk,
    durationSec: estDur,
    character: (["presenter", "business", "femaleHost", "student", "duo"] as CharacterType[])[idx % 5],
    characterPose: (["explaining", "pointing", "thinking", "happy", "stressed"] as CharacterPose[])[idx % 5],
    imageQuery: "person working laptop productivity",
    photoMode: "sideCard",
  };
}

// Pure-JS ISO BMFF MP4 Duration Patcher
async function patchMp4Duration(blob: Blob, durationSec: number): Promise<Blob> {
  try {
    if (!blob.type.includes("mp4")) return blob;
    const buf = await blob.arrayBuffer();
    const bytes = new Uint8Array(buf);
    const view = new DataView(buf);
    const len = bytes.length;
    const safeDur = Math.max(4, durationSec);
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

// Pure Procedural Motion Whoosh + Pop SFX (ZERO MUSIC!)
function playMotionCue(ctx: BaseAudioContext, dest: AudioNode, when: number) {
  try {
    const dur = 0.24;
    const count = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, count, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < count; i++) data[i] = (Math.random() * 2 - 1) * Math.sin((i / count) * Math.PI);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const flt = ctx.createBiquadFilter();
    flt.type = "bandpass";
    flt.frequency.setValueAtTime(320, when);
    flt.frequency.exponentialRampToValueAtTime(1950, when + dur * 0.5);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, when);
    g.gain.linearRampToValueAtTime(0.2, when + 0.06);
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
};

export default function ScriptToMotionStudio({ isEn, adLang }: Props) {
  const [scriptText, setScriptText] = useState(
    isEn
      ? "Every single day, millions of people scroll past ordinary videos without even noticing them. Why? Because the human brain processes visual motion 60,000 times faster than plain text.\n\nWhen you turn a powerful script into animated motion graphics, watch time jumps dramatically. Viewers stay longer, understand complex ideas faster, and subscribe to your channel.\n\nPaste your entire 2-minute, 10-minute, or 30-minute YouTube script right here, and this engine will automatically split it into dynamic animated scenes with charts, flowcharts, comparisons, and a studio human narrator."
      : "هل سألت نفسك يوماً ليه قنوات الموشن جرافيك على يوتيوب بتحقق ملايين المشاهدات حتى من غير ما صاحب القناة يظهر بوشه؟ السبب بسيط جداً: العقل البشري بيستوعب الحركة والرسوم البيانية أسرع 60 ألف مرة من الكلام العادي.\n\nلما تحوّل اسكربت قوي لفيديو موشن جرافيك فيه أرقام بتتحرك، ومقارنات، ومخططات واضحة، المشاهد بيفضل مكمل معاك من أول ثانية لآخر دقيقة، وده اللي بيخلي خوارزمية يوتيوب تقترح فيديوهاتك لمئات الآلاف.\n\nدلوقتي تقدر تلصق هنا أي اسكربت مهما كان طوله — سواء دقيقتين أو 5 أو 15 أو حتى 30 دقيقة كاملة — والنظام هيقسّمه تلقائياً لمشاهد موشن جرافيك متنوعة بالراوي البشري وبدون موسيقى نهائياً."
  );
  const [wordsPerScene, setWordsPerScene] = useState<number>(42);
  const [themeKey, setThemeKey] = useState<ChannelThemeKey>("kurzgesagt");
  const [worldPreset, setWorldPreset] = useState<WorldChannelPresetV65>("kurzgesagt");
  const [v75Flags, setV75Flags] = useState<V75AnimTitanFlags>(DEFAULT_V75_FLAGS);
  const [v87Config, setV87Config] = useState<AnimEmpireConfigV87>(DEFAULT_ANIM_EMPIRE_V87);
  const v75EnvelopesRef = useRef<Record<number, Float32Array>>({});
  const [ratio, setRatio] = useState<"16:9" | "9:16">("16:9");
  const [channelHandle, setChannelHandle] = useState("@MyMotionChannel");

  useEffect(() => {
    const brain = loadBrandBrain();
    if (brain.handle) setChannelHandle(brain.handle);
    const pending = consumePendingStudioScript();
    if (pending) {
      setScriptText(pending.script);
      if (pending.handle) setChannelHandle(pending.handle);
    }
  }, []);
  const [subtitlesOn, setSubtitlesOn] = useState(true);
  const [transitionStyle, setTransitionStyle] = useState<TransitionStyleKey>("auto");
  const [captionStyle, setCaptionStyle] = useState<CaptionStyleKey>("hormozi");
  const [showTalkingAvatar, setShowTalkingAvatar] = useState(true);
  const [showChapterBar, setShowChapterBar] = useState(true);
  const [generatingSceneArt, setGeneratingSceneArt] = useState(false);

  const generateAllMotionArt = async () => {
    if (generatingSceneArt || scenes.length === 0) return;
    setGeneratingSceneArt(true);
    let doneCount = 0;
    for (let i = 0; i < scenes.length; i++) {
      setExportMsg(
        isEn
          ? `🎨 AI Directing artwork ${i + 1} / ${scenes.length}...`
          : `🎨 الذكاء الاصطناعي يرسم مشهد الموشن ${i + 1} من ${scenes.length}...`
      );
      try {
        const res = await fetch("/api/scene-art", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: scenes[i].headline,
            narration: scenes[i].narration,
            mode: "motion",
            ratio,
          }),
        });
        const data = await res.json();
        if (res.ok && data?.dataUrl) {
          getCachedImage(data.dataUrl);
          const url = String(data.dataUrl);
          setScenes((prev) =>
            prev.map((s, idx) => (idx === i ? { ...s, photoDataUrl: url, photoMode: s.photoMode || "sideCard" } : s))
          );
          doneCount++;
        }
      } catch {
        // continue next scene
      }
      if (i < scenes.length - 1) await waitMs(350);
    }
    setGeneratingSceneArt(false);
    setExportMsg(
      isEn
        ? `✅ AI Motion Art ready for ${doneCount}/${scenes.length} scenes!`
        : `✅ تم رسم ${doneCount} من ${scenes.length} مشهد موشن بالذكاء الاصطناعي!`
    );
  };

  const [scenes, setScenes] = useState<ScriptMotionScene[]>(() => {
    const initChunks = chunkUserScript(
      isEn
        ? "Every single day, millions of people scroll past ordinary videos. The human brain processes visual motion 60,000 times faster than plain text.\n\nPaste any 2 to 30 minute script here to turn it into a full YouTube Motion Graphics video."
        : "العقل البشري بيستوعب الحركة والرسوم البيانية أسرع 60 ألف مرة من الكلام العادي.\n\nالآن الصق أي اسكربت من دقيقتين حتى 30 دقيقة وحوّله لفيديو موشن جرافيك كامل لقناتك على يوتيوب.",
      42
    );
    return initChunks.map((c, i) => buildFallbackScene(c, i, isEn));
  });
  const [activeIdx, setActiveIdx] = useState(0);

  // Live preview
  const [isPlaying, setIsPlaying] = useState(true);
  const [playSec, setPlaySec] = useState(0);
  const playSecRef = useRef(0);
  const lastRafRef = useRef(0);

  // Conversion progress
  const [converting, setConverting] = useState(false);
  const [convertMsg, setConvertMsg] = useState("");

  // Audio options (ZERO MUSIC!): AI Human Narrator OR Upload Own Pre-Recorded Voiceover
  const [audioMode, setAudioMode] = useState<"ai" | "upload" | "sfxOnly">("ai");
  const [voVoice, setVoVoice] = useState("Charon");
  const [sfxEnabled, setSfxEnabled] = useState(true);
  const [uploadedAudioName, setUploadedAudioName] = useState("");
  const [isRecordingMic, setIsRecordingMic] = useState(false);
  const [micRecSeconds, setMicRecSeconds] = useState(0);
  const [micPreviewUrl, setMicPreviewUrl] = useState("");
  const micRecorderRef = useRef<MediaRecorder | null>(null);
  const micStreamRef = useRef<MediaStream | null>(null);
  const micChunksRef = useRef<Blob[]>([]);
  const micTimerRef = useRef<number | null>(null);

  const stopLiveMicRecording = () => {
    if (micTimerRef.current !== null) {
      window.clearInterval(micTimerRef.current);
      micTimerRef.current = null;
    }
    try {
      if (micRecorderRef.current && micRecorderRef.current.state !== "inactive") {
        micRecorderRef.current.stop();
      }
    } catch {
      // ignore
    }
    setIsRecordingMic(false);
  };

  const toggleLiveMicRecording = async () => {
    if (isRecordingMic) {
      stopLiveMicRecording();
      return;
    }
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setExportMsg(isEn ? "⚠️ Microphone not supported in this browser." : "⚠️ المتصفح ده مش بيدعم تسجيل الميكروفون.");
        return;
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
      });
      micStreamRef.current = stream;
      micChunksRef.current = [];
      const mimes = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg"];
      let chosenMime = "";
      for (let i = 0; i < mimes.length; i++) {
        if (typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported(mimes[i])) {
          chosenMime = mimes[i];
          break;
        }
      }
      const rec = new MediaRecorder(stream, chosenMime ? { mimeType: chosenMime } : undefined);
      micRecorderRef.current = rec;
      const startedAt = Date.now();

      rec.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) micChunksRef.current.push(ev.data);
      };
      rec.onstop = async () => {
        try {
          const tracks = stream.getTracks();
          for (let t = 0; t < tracks.length; t++) tracks[t].stop();
        } catch {
          // ignore
        }
        const blob = new Blob(micChunksRef.current, { type: chosenMime || "audio/webm" });
        if (blob.size > 300) {
          const durSec = Math.max(1, Math.round((Date.now() - startedAt) / 1000));
          const mm = String(Math.floor(durSec / 60)).padStart(2, "0");
          const ss = String(durSec % 60).padStart(2, "0");
          uploadedAudioBufRef.current = await blob.arrayBuffer();
          setUploadedAudioName(isEn ? `🎙️ Your Live Voice (${mm}:${ss})` : `🎙️ تسجيلك الصوتي المباشر (${mm}:${ss})`);
          if (micPreviewUrl) {
            try { URL.revokeObjectURL(micPreviewUrl); } catch {}
          }
          setMicPreviewUrl(URL.createObjectURL(blob));
          setAudioMode("upload");
          setExportMsg(isEn ? `✅ Voice recorded (${mm}:${ss}) — ready to export!` : `✅ تم تسجيل صوتك (${mm}:${ss}) — جاهز للتصدير والمزامنة!`);
        }
      };

      rec.start(250);
      setMicRecSeconds(0);
      setIsRecordingMic(true);
      micTimerRef.current = window.setInterval(() => {
        setMicRecSeconds((s) => s + 1);
      }, 1000);
    } catch {
      setExportMsg(
        isEn
          ? "⚠️ Please allow microphone permission to record your voice."
          : "⚠️ اسمح بصلاحية الميكروفون عشان تقدر تسجل بصوتك."
      );
    }
  };

  const formatEngineBadge = (eng?: string) => {
    if (!eng) return "";
    if (eng.indexOf("elevenlabs") !== -1) return isEn ? " • Engine: ElevenLabs Human" : " • المحرك: ElevenLabs البشري";
    if (eng.indexOf("azure") !== -1) return isEn ? " • Engine: Azure Neural" : " • المحرك: Azure البشري";
    if (eng.indexOf("edge") !== -1) return isEn ? " • Engine: Edge Neural" : " • المحرك: Edge البشري";
    if (eng.indexOf("gemini") !== -1) return isEn ? " • Engine: Gemini Studio" : " • المحرك: Gemini البشري";
    return isEn ? " • Engine: Backup TTS" : " • المحرك: احتياطي";
  };

  const uploadedAudioBufRef = useRef<ArrayBuffer | null>(null);

  // Export Range (supports 2–30+ min cleanly!)
  const [rangeStart, setRangeStart] = useState(1);
  const [rangeEnd, setRangeEnd] = useState(999);
  const [exporting, setExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);
  const [exportMsg, setExportMsg] = useState("");
  const [exportedUrl, setExportedUrl] = useState<string | null>(null);
  const [exportedExt, setExportedExt] = useState<"mp4" | "webm">("mp4");
  const [timestampsCopied, setTimestampsCopied] = useState(false);
  const [testingVoice, setTestingVoice] = useState(false);
  const abortExportRef = useRef(false);

  // V38: People, Animated Characters & Scene Photos
  const [showCharacters, setShowCharacters] = useState(true);
  const [defaultCharacter, setDefaultCharacter] = useState<CharacterType>("presenter");
  const [presenterPhotoUrl, setPresenterPhotoUrl] = useState<string>("");
  const [fetchingPhotos, setFetchingPhotos] = useState(false);
  const [photoStatusMsg, setPhotoStatusMsg] = useState("");
  const imgCacheRef = useRef<Record<string, HTMLImageElement>>({});

  const getCachedImage = (url?: string): HTMLImageElement | null => {
    if (!url) return null;
    const existing = imgCacheRef.current[url];
    if (existing) return existing;
    if (typeof window === "undefined") return null;
    const img = new window.Image();
    img.crossOrigin = "anonymous";
    img.src = url;
    imgCacheRef.current[url] = img;
    return img;
  };

  const handleScenePhotoUpload = (idx: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        const dataUrl = reader.result;
        getCachedImage(dataUrl);
        setScenes((prev) =>
          prev.map((s, i) => (i === idx ? { ...s, photoDataUrl: dataUrl, photoMode: s.photoMode || "sideCard" } : s))
        );
      }
    };
    reader.readAsDataURL(file);
  };

  const handleBatchPhotosUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const fileArr: File[] = [];
    for (let i = 0; i < files.length; i++) fileArr.push(files[i]);
    const loaded: string[] = [];
    let done = 0;
    for (let i = 0; i < fileArr.length; i++) {
      const reader = new FileReader();
      const pos = i;
      reader.onload = () => {
        if (typeof reader.result === "string") {
          loaded[pos] = reader.result;
          getCachedImage(reader.result);
        }
        done++;
        if (done === fileArr.length) {
          const valid = loaded.filter(Boolean);
          if (valid.length > 0) {
            setScenes((prev) =>
              prev.map((s, idx) => ({
                ...s,
                photoDataUrl: valid[idx % valid.length],
                photoMode: s.photoMode || "sideCard",
              }))
            );
            setPhotoStatusMsg(
              isEn
                ? `✅ Distributed ${valid.length} photos across all ${scenes.length} scenes!`
                : `✅ تم توزيع ${valid.length} صورة تلقائياً على جميع المشاهد (${scenes.length} مشهد)!`
            );
          }
        }
      };
      reader.readAsDataURL(fileArr[i]);
    }
  };

  const handlePresenterAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        getCachedImage(reader.result);
        setPresenterPhotoUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const fetchAutoPhotoForScene = async (idx: number) => {
    const sc = scenes[idx];
    if (!sc) return;
    setFetchingPhotos(true);
    setPhotoStatusMsg(isEn ? `Fetching visual for scene #${idx + 1}...` : `جاري جلب صورة واقعية للمشهد #${idx + 1}...`);
    try {
      const q = sc.imageQuery || sc.headline || "productivity motivation";
      const res = await fetch("/api/motion-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: q }),
      });
      const data = await res.json();
      if (data.ok && data.dataUrl) {
        getCachedImage(data.dataUrl);
        setScenes((prev) =>
          prev.map((s, i) => (i === idx ? { ...s, photoDataUrl: data.dataUrl, photoMode: s.photoMode || "sideCard" } : s))
        );
        setPhotoStatusMsg(isEn ? `✅ Photo added to scene #${idx + 1}` : `✅ تم إضافة صورة للمشهد #${idx + 1}`);
      } else {
        setPhotoStatusMsg(isEn ? "No match found — upload your own photo!" : "لم يتم العثور على صورة — يمكنك رفع صورة من جهازك!");
      }
    } catch {
      setPhotoStatusMsg(isEn ? "Network error fetching photo." : "تعذر جلب الصورة حالياً — جرب الرفع من الموبايل.");
    } finally {
      setFetchingPhotos(false);
    }
  };

  const fetchAutoPhotosForAllScenes = async () => {
    if (fetchingPhotos || scenes.length === 0) return;
    setFetchingPhotos(true);
    let added = 0;
    const limit = Math.min(scenes.length, 20);
    for (let i = 0; i < limit; i++) {
      setPhotoStatusMsg(
        isEn
          ? `🖼️ Fetching real photo ${i + 1} / ${limit}...`
          : `🖼️ جاري جلب صورة المشهد ${i + 1} من ${limit}...`
      );
      try {
        const q = scenes[i].imageQuery || scenes[i].headline || "motivation business";
        const res = await fetch("/api/motion-image", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ query: q }),
        });
        const data = await res.json();
        if (data.ok && data.dataUrl) {
          getCachedImage(data.dataUrl);
          added++;
          const capturedUrl = data.dataUrl;
          setScenes((prev) =>
            prev.map((s, idx) =>
              idx === i ? { ...s, photoDataUrl: capturedUrl, photoMode: s.photoMode || "sideCard" } : s
            )
          );
        }
      } catch {
        // continue to next scene
      }
    }
    setFetchingPhotos(false);
    setPhotoStatusMsg(
      isEn
        ? `✅ Added real photos to ${added} scenes!`
        : `✅ تم إضافة صور واقعية تلقائياً لـ ${added} مشهد!`
    );
  };

  const applyCharacterToAll = (ch: CharacterType) => {
    setDefaultCharacter(ch);
    setScenes((prev) => prev.map((s) => ({ ...s, character: ch })));
  };

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Live script metrics (word count & estimated YouTube duration)
  const scriptWordCount = scriptText.trim() ? scriptText.trim().split(/\s+/).length : 0;
  const estScriptSeconds = Math.round(scriptWordCount / 2.35);
  const estSceneCount = Math.max(1, Math.ceil(scriptWordCount / Math.max(20, wordsPerScene)));

  const getTotalDur = (list: ScriptMotionScene[]) => {
    let s = 0;
    for (let i = 0; i < list.length; i++) s += Math.max(4, list[i].durationSec || 12);
    return Math.max(4, s);
  };
  const totalDur = getTotalDur(scenes);
  const safeIdx = Math.min(activeIdx, Math.max(0, scenes.length - 1));
  const currentScene = scenes[safeIdx] || scenes[0];

  // Import .txt script file
  const handleTxtUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") setScriptText(reader.result);
    };
    reader.readAsText(file, "utf-8");
  };

  // Upload user's own pre-recorded voiceover audio (.mp3/.wav/.m4a)
  const handleAudioUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadedAudioName(file.name);
    uploadedAudioBufRef.current = await file.arrayBuffer();
    setAudioMode("upload");
  };

  // Convert ANY-Length Script (2–30+ mins) into Multi-Layout Motion Graphics Scenes in Batches of 8!
  const convertScriptToMotion = async () => {
    const chunks = chunkUserScript(scriptText, wordsPerScene);
    if (chunks.length === 0) return;
    setConverting(true);
    setConvertMsg(
      isEn
        ? `Analyzing ${scriptWordCount} words -> ${chunks.length} Motion Graphics scenes (~${formatClock(estScriptSeconds)})...`
        : `جاري تحليل ${scriptWordCount} كلمة -> ${chunks.length} مشهد موشن جرافيك (مدة تقريبية ${formatClock(estScriptSeconds)})...`
    );

    const built: ScriptMotionScene[] = [];
    const batchSize = 8;

    for (let start = 0; start < chunks.length; start += batchSize) {
      const batch = chunks.slice(start, start + batchSize);
      setConvertMsg(
        isEn
          ? `✨ AI Art-Directing scenes ${start + 1} to ${start + batch.length} of ${chunks.length}...`
          : `✨ الذكاء الاصطناعي يصمم المشاهد ${start + 1} إلى ${start + batch.length} من ${chunks.length}...`
      );
      try {
        const res = await fetch("/api/script-to-motion", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            chunks: batch,
            adLang,
            channelStyle: themeKey,
          }),
        });
        const data = await res.json();
        if (res.ok && Array.isArray(data.scenes) && data.scenes.length > 0) {
          for (let j = 0; j < batch.length; j++) {
            const globalIdx = start + j;
            const ai = data.scenes[j] || {};
            const words = batch[j].split(/\s+/).filter(Boolean).length;
            const estDur = Math.max(5, Math.round(words / 2.3) + 1);
            const allowed: MotionLayoutKey[] = LAYOUT_CYCLE;
            const layout: MotionLayoutKey =
              ai.layout && allowed.indexOf(ai.layout) !== -1
                ? ai.layout
                : LAYOUT_CYCLE[globalIdx % LAYOUT_CYCLE.length];
            built.push({
              id: `sm-${Date.now()}-${globalIdx}`,
              index: globalIdx,
              layout,
              icon: String(ai.icon || QUICK_ICONS[globalIdx % QUICK_ICONS.length]),
              kicker: String(ai.kicker || (isEn ? `PART ${globalIdx + 1}` : `مشهد ${globalIdx + 1}`)),
              headline: String(ai.headline || batch[j].split(/\s+/).slice(0, 5).join(" ")),
              bullets:
                Array.isArray(ai.bullets) && ai.bullets.length > 0
                  ? ai.bullets.slice(0, 3).map((b: unknown) => String(b))
                  : [batch[j].split(/\s+/).slice(0, 8).join(" ")],
              statValue: String(ai.statValue || `#${globalIdx + 1}`),
              statLabel: String(ai.statLabel || (isEn ? "Key Fact" : "حقيقة مهمة")),
              chartValues:
                Array.isArray(ai.chartValues) && ai.chartValues.length >= 4
                  ? ai.chartValues.slice(0, 4).map((n: unknown) => Number(n) || 50)
                  : [32, 54, 78, 96],
              compareLeft: String(ai.compareLeft || (isEn ? "Old Way" : "الطريقة القديمة")),
              compareRight: String(ai.compareRight || (isEn ? "Smart Way" : "الطريقة الذكية")),
              narration: batch[j],
              durationSec: estDur,
              character:
                ai.character && ["presenter", "business", "femaleHost", "student", "duo", "none"].indexOf(ai.character) !== -1
                  ? (ai.character as CharacterType)
                  : defaultCharacter,
              characterPose:
                ai.characterPose && ["explaining", "pointing", "happy", "thinking", "stressed"].indexOf(ai.characterPose) !== -1
                  ? (ai.characterPose as CharacterPose)
                  : (["explaining", "pointing", "thinking", "happy", "stressed"] as CharacterPose[])[globalIdx % 5],
              imageQuery: String(ai.imageQuery || "business productivity person"),
              photoMode: "sideCard",
            });
          }
        } else {
          for (let j = 0; j < batch.length; j++) {
            built.push(buildFallbackScene(batch[j], start + j, isEn));
          }
        }
      } catch {
        for (let j = 0; j < batch.length; j++) {
          built.push(buildFallbackScene(batch[j], start + j, isEn));
        }
      }
    }

    setScenes(built);
    setActiveIdx(0);
    setRangeStart(1);
    setRangeEnd(built.length);
    playSecRef.current = 0;
    setPlaySec(0);
    setConverting(false);
    setConvertMsg(
      isEn
        ? `✅ Converted your entire script into ${built.length} dynamic Motion Graphics scenes (~${formatClock(getTotalDur(built))})!`
        : `✅ تم تحويل الاسكربت بالكامل إلى ${built.length} مشهد موشن جرافيك احترافي (المدة الإجمالية ~${formatClock(getTotalDur(built))})!`
    );
  };

  // Core 6-Layout Kurzgesagt / Vox / Apple Keynote Motion Graphics Renderer
  const renderMotionScene = (
    ctx: CanvasRenderingContext2D,
    W: number,
    H: number,
    globalSec: number,
    list: ScriptMotionScene[]
  ) => {
    const th = CHANNEL_THEMES[themeKey] || CHANNEL_THEMES.kurzgesagt;
    const tot = getTotalDur(list);
    const wrapped = ((globalSec % tot) + tot) % tot;

    let acc = 0;
    let sIdx = 0;
    let localT = 0;
    let sDur = 12;
    for (let i = 0; i < list.length; i++) {
      const d = Math.max(4, list[i].durationSec || 12);
      if (wrapped <= acc + d || i === list.length - 1) {
        sIdx = i;
        localT = Math.max(0, wrapped - acc);
        sDur = d;
        break;
      }
      acc += d;
    }

    const sc = list[sIdx] || list[0];
    const localP = clamp01(localT / sDur);
    const enterP = clamp01(localT / 0.7);
    const exitP = localT > sDur - 0.35 ? clamp01((sDur - localT) / 0.35) : 1;
    const isWide = W >= H;
    const isRtl = /[\u0600-\u06FF]/.test(sc.headline + sc.narration);

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.save();
    ctx.clearRect(0, 0, W, H);

    // 1. Dynamic Channel Background
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, th.bg1);
    bg.addColorStop(1, th.bg2);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Subtle moving editorial blueprint grid
    ctx.strokeStyle = th.isLight ? "rgba(79,70,229,0.08)" : "rgba(255,255,255,0.05)";
    ctx.lineWidth = 1;
    const step = 64;
    const shift = (globalSec * 22) % step;
    for (let x = shift; x < W; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
      ctx.stroke();
    }
    for (let y = shift; y < H; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }

    // Floating Kurzgesagt-style glowing orbs
    const orbX = W * (0.2 + 0.6 * Math.sin(globalSec * 0.28));
    const orbY = H * (0.25 + 0.15 * Math.cos(globalSec * 0.35));
    const rad = ctx.createRadialGradient(orbX, orbY, 15, orbX, orbY, Math.max(W, H) * 0.55);
    rad.addColorStop(0, `${th.accent}2e`);
    rad.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = rad;
    ctx.fillRect(0, 0, W, H);

    // 1A. V43 After-Effects 3-Layer Parallax Particles & Volumetric Light Beams
    drawMotionParallaxFx(ctx, W, H, globalSec, th.accent, th.accent2, th.isLight);

    // 1B. V38 Cinema Background Photo (if photoMode === "bgCinema")
    const sceneImg = getCachedImage(sc.photoDataUrl);
    const pMode: PhotoDisplayMode = sc.photoMode || "sideCard";
    if (sceneImg && pMode === "bgCinema") {
      drawPhotoOverlay(ctx, sceneImg, W, H, "bgCinema", localP, enterP, exitP, th.accent, th.accent2, isWide, isRtl, globalSec);
    }

    // 2. Top Global Progress Bar + Channel Handle (Reels 9:16 Safe-Zone Margins!)
    const padX = Math.round(W * (isWide ? 0.05 : 0.075));
    const topY = Math.round(H * (isWide ? 0.036 : 0.058));
    drawRoundRect(ctx, padX, topY, W - padX * 2, 6, 3);
    ctx.fillStyle = th.isLight ? "rgba(15,23,42,0.14)" : "rgba(255,255,255,0.15)";
    ctx.fill();
    drawRoundRect(ctx, padX, topY, Math.max(8, (W - padX * 2) * clamp01(wrapped / tot)), 6, 3);
    ctx.fillStyle = th.accent;
    ctx.fill();

    ctx.font = `800 ${Math.round(Math.min(W, H) * 0.024)}px "Cairo", "Inter", sans-serif`;
    ctx.fillStyle = th.sub;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(channelHandle.slice(0, 26), padX, topY + 26);
    ctx.textAlign = "right";
    ctx.fillText(`${sc.kicker}  •  ${sIdx + 1}/${list.length}`, W - padX, topY + 26);
    drawLiveVoiceWaveform(ctx, W / 2, topY + 26, th.accent, globalSec, !th.isLight);

    // 3. Main Animated Motion Graphics Stage (auto-adapts width when Side Photo Card is active!)
    const hasSidePhoto = Boolean(sceneImg && sceneImg.complete && sceneImg.naturalWidth > 0 && pMode === "sideCard");
    const sideReserve = hasSidePhoto && isWide ? Math.round(W * 0.34) : 0;
    const stageX = hasSidePhoto && isWide && isRtl ? padX + sideReserve : padX;
    const stageY = Math.round(H * 0.11);
    const stageW = W - padX * 2 - sideReserve;
    const stageH = Math.round(H * (subtitlesOn ? 0.68 : 0.8));
    const stageCenterX = stageX + stageW / 2;

    ctx.save();
    ctx.globalAlpha = clamp01(enterP * 1.4) * exitP;
    applyCinemaCamera(ctx, W, H, localT, sDur, sIdx);
    if (v75Flags.cameraRig) {
      applyCinemaCameraRigV75(ctx, W, H, localT, sDur, sIdx, `${sc.headline || ""} ${sc.narration || ""}`);
    }
    drawMotionUltraBackdropV58(ctx, W, H, globalSec, th.accent, th.accent2);
    drawWorldClassAtmosphereV65(ctx, W, H, globalSec, localT, worldPreset, th.accent, th.accent2, !th.isLight);
    if (v87Config.worldBg !== "auto") {
      drawAnimWorldBgV87(ctx, W, H, globalSec, v87Config.worldBg, th.accent, th.accent2, Boolean(th.isLight));
    }
    if (v75Flags.parallaxDepth) {
      drawParallaxDepthLayerV75(ctx, W, H, globalSec, th.accent, th.accent2, !th.isLight);
    }
    applyCinematicTransition(ctx, W, H, localT, sIdx, transitionStyle, th.accent);
    drawMotionSceneBadgeV58(ctx, W, H, sIdx, list.length, localT, th.accent);
    const slideOff = (1 - easeOutCubic(enterP)) * 28;
    ctx.translate(0, slideOff);

    // Scene Headline at Top of Stage
    ctx.font = `900 ${Math.round(Math.min(W, H) * (isWide ? 0.062 : 0.058))}px "Cairo", "Inter", sans-serif`;
    ctx.direction = isRtl ? "rtl" : "ltr";
    ctx.fillStyle = th.text;
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    const hLines = wrapLines(ctx, `${sc.icon} ${sc.headline}`, stageW * 0.92, 2);
    for (let i = 0; i < hLines.length; i++) {
      ctx.fillText(hLines[i], stageCenterX, stageY + i * Math.round(Math.min(W, H) * 0.078));
    }

    const bodyTop = stageY + hLines.length * Math.round(Math.min(W, H) * 0.082) + 22;
    const bodyH = Math.max(160, stageY + stageH - bodyTop);

    // LAYOUT 1: HERO STAT + ORBITAL RING
    const handledV51Layout = drawExtraMotionLayoutV51(
      ctx,
      W,
      H,
      sc.layout,
      sc.headline,
      sc.kicker || sc.compareRight || "",
      sc.bullets || [],
      sc.statValue || "",
      localT,
      th.accent,
      th.accent2
    );
    if (handledV51Layout) {
      // Rendered by V51 viral motion layout
    } else if (sc.layout === "heroStat") {
      const cx = stageCenterX;
      const cy = bodyTop + bodyH * 0.46;
      const ringR = Math.min(stageW, bodyH) * 0.36;

      // Soft radial glow halo behind hero stat
      const hGlow = ctx.createRadialGradient(cx, cy, ringR * 0.15, cx, cy, ringR * 1.35);
      hGlow.addColorStop(0, `${th.accent}38`);
      hGlow.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = hGlow;
      ctx.beginPath();
      ctx.arc(cx, cy, ringR * 1.35, 0, Math.PI * 2);
      ctx.fill();

      // Outer dashed orbital ring + orbiting glowing satellite
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(globalSec * 0.65);
      ctx.strokeStyle = th.accent;
      ctx.lineWidth = 6;
      ctx.setLineDash([28, 16]);
      ctx.beginPath();
      ctx.arc(0, 0, ringR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = th.accent2;
      ctx.beginPath();
      ctx.arc(ringR, 0, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Inner counter-rotating precision ring
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-globalSec * 0.9);
      ctx.strokeStyle = `${th.accent2}88`;
      ctx.lineWidth = 3;
      ctx.setLineDash([12, 18]);
      ctx.beginPath();
      ctx.arc(0, 0, ringR * 0.82, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();

      const metricStr = animateMetric(sc.statValue, clamp01(localT / 1.1));
      ctx.font = `900 ${Math.round(ringR * 0.72)}px "Inter", "Cairo", sans-serif`;
      ctx.fillStyle = th.accent2;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(metricStr, cx, cy - 10);

      ctx.font = `800 ${Math.round(Math.min(W, H) * 0.032)}px "Cairo", "Inter", sans-serif`;
      ctx.fillStyle = th.sub;
      ctx.fillText(sc.statLabel.slice(0, 28), cx, cy + ringR + 34);
    }

    // LAYOUT 2: ANIMATED 4-BAR INFOGRAPHIC CHART
    else if (sc.layout === "barChart") {
      drawProGlassCard(ctx, stageX, bodyTop, stageW, bodyH, 26, th.card, `${th.accent}77`, globalSec, 0.2, th.isLight);

      const vals = sc.chartValues && sc.chartValues.length >= 4 ? sc.chartValues : [30, 56, 78, 96];
      const padIn = 46;
      const chartW = stageW - padIn * 2;
      const chartH = bodyH - 96;
      const baseLineY = bodyTop + bodyH - 42;
      const barGap = 24;
      const barW = (chartW - barGap * 3) / 4;

      for (let i = 0; i < 4; i++) {
        const bp = clamp01((localT - 0.15 - i * 0.14) / 0.75);
        const norm = Math.max(15, Math.min(100, vals[i])) / 100;
        const bh = Math.max(18, chartH * norm * easeOutBack(bp));
        const bx = stageX + padIn + i * (barW + barGap);
        const by = baseLineY - bh;

        const g = ctx.createLinearGradient(bx, by, bx, baseLineY);
        g.addColorStop(0, i === 3 ? th.accent2 : th.accent);
        g.addColorStop(1, `${th.accent}33`);
        drawRoundRect(ctx, bx, by, barW, bh, 14);
        ctx.fillStyle = g;
        ctx.fill();

        ctx.font = `900 ${Math.round(Math.min(W, H) * 0.032)}px "Inter", sans-serif`;
        ctx.fillStyle = th.text;
        ctx.textAlign = "center";
        ctx.fillText(`${Math.round(vals[i] * bp)}%`, bx + barW / 2, by - 18);
      }
    }

    // LAYOUT 3: 3-STEP CONNECTED PROCESS FLOWCHART
    else if (sc.layout === "processFlow") {
      const steps = sc.bullets.length >= 3 ? sc.bullets.slice(0, 3) : [sc.bullets[0] || sc.headline, sc.statLabel, sc.compareRight];
      const gap = 24;
      const boxW = isWide ? (stageW - gap * 2) / 3 : stageW;
      const boxH = isWide ? bodyH * 0.72 : (bodyH - gap * 2) / 3;

      for (let i = 0; i < 3; i++) {
        const sp = clamp01((localT - 0.15 - i * 0.35) / 0.55);
        const bx = isWide ? stageX + i * (boxW + gap) : stageX;
        const by = isWide ? bodyTop + bodyH * 0.14 : bodyTop + i * (boxH + gap);

        ctx.save();
        ctx.globalAlpha = sp * exitP;
        drawProGlassCard(ctx, bx, by, boxW, boxH, 22, th.card, i === 2 ? th.accent2 : th.accent, globalSec, i * 0.5, th.isLight);
        if (i < 2 && sp > 0.6) {
          ctx.strokeStyle = th.accent2;
          ctx.lineWidth = 3;
          ctx.beginPath();
          if (isWide) {
            ctx.moveTo(bx + boxW + 2, by + boxH / 2);
            ctx.lineTo(bx + boxW + gap - 2, by + boxH / 2);
          } else {
            ctx.moveTo(bx + boxW / 2, by + boxH + 2);
            ctx.lineTo(bx + boxW / 2, by + boxH + gap - 2);
          }
          ctx.stroke();
        }

        // Step Number Circle
        ctx.beginPath();
        ctx.arc(bx + boxW / 2, by + 44, 24, 0, Math.PI * 2);
        ctx.fillStyle = i === 2 ? th.accent2 : th.accent;
        ctx.fill();
        ctx.font = `900 24px "Inter", sans-serif`;
        ctx.fillStyle = "#000000";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(String(i + 1), bx + boxW / 2, by + 45);

        ctx.font = `800 ${Math.round(Math.min(W, H) * 0.032)}px "Cairo", "Inter", sans-serif`;
        ctx.fillStyle = th.text;
        const lines = wrapLines(ctx, steps[i] || "", boxW - 36, 3);
        for (let li = 0; li < lines.length; li++) {
          ctx.fillText(lines[li], bx + boxW / 2, by + 106 + li * 38);
        }
        ctx.restore();
      }
    }

    // LAYOUT 4: SPLIT VS COMPARISON CARDS
    else if (sc.layout === "splitCompare") {
      const gap = 28;
      const cardW = isWide ? (stageW - gap) / 2 : stageW;
      const cardH = isWide ? bodyH * 0.8 : (bodyH - gap) / 2;
      const sides = [
        { label: isEn ? "❌ BEFORE / MYTH" : "❌ الطريقة التقليدية", text: sc.compareLeft, color: "#fb7185" },
        { label: isEn ? "✅ AFTER / SMART" : "✅ الحل الذكي", text: sc.compareRight, color: "#10b981" },
      ];
      for (let i = 0; i < 2; i++) {
        const cx = isWide ? stageX + i * (cardW + gap) : stageX;
        const cy = isWide ? bodyTop + bodyH * 0.1 : bodyTop + i * (cardH + gap);
        drawProGlassCard(ctx, cx, cy, cardW, cardH, 26, th.card, sides[i].color, globalSec, i * 0.8, th.isLight);

        ctx.font = `900 ${Math.round(Math.min(W, H) * 0.03)}px "Cairo", "Inter", sans-serif`;
        ctx.fillStyle = sides[i].color;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(sides[i].label, cx + cardW / 2, cy + 54);

        ctx.font = `900 ${Math.round(Math.min(W, H) * 0.044)}px "Cairo", "Inter", sans-serif`;
        ctx.fillStyle = th.text;
        const lns = wrapLines(ctx, sides[i].text, cardW - 56, 3);
        for (let li = 0; li < lns.length; li++) {
          ctx.fillText(lns[li], cx + cardW / 2, cy + cardH * 0.48 + li * 48);
        }
      }
    }

    // LAYOUT 5: EDITORIAL QUOTE SPOTLIGHT
    else if (sc.layout === "quoteSpotlight") {
      drawProGlassCard(ctx, stageX + stageW * 0.05, bodyTop + 18, stageW * 0.9, bodyH - 36, 32, th.card, th.accent2, globalSec, 0.4, th.isLight);

      ctx.font = `900 ${Math.round(Math.min(W, H) * 0.09)}px serif`;
      ctx.fillStyle = th.accent2;
      ctx.textAlign = "center";
      ctx.fillText("“", stageCenterX, bodyTop + 72);

      const qText = sc.bullets[0] || sc.headline;
      ctx.font = `900 ${Math.round(Math.min(W, H) * 0.048)}px "Cairo", "Inter", sans-serif`;
      ctx.fillStyle = th.text;
      const qLines = wrapLines(ctx, qText, stageW * 0.78, 3);
      for (let i = 0; i < qLines.length; i++) {
        ctx.fillText(qLines[i], stageCenterX, bodyTop + bodyH * 0.42 + i * 56);
      }
    }

    // LAYOUT 6: STAGGERED ANIMATED BULLET CHECKLIST
    else {
      const pts = sc.bullets.length > 0 ? sc.bullets : [sc.headline];
      const rowH = Math.min(98, (bodyH - 28) / Math.max(1, pts.length));
      for (let i = 0; i < pts.length; i++) {
        const bp = clamp01((localT - 0.15 - i * 0.45) / 0.55);
        if (bp <= 0.02) continue;
        const ry = bodyTop + 12 + i * (rowH + 16);
        ctx.save();
        ctx.globalAlpha = bp * exitP;
        drawProGlassCard(ctx, stageX, ry, stageW, rowH, 20, th.card, `${th.accent}66`, globalSec, i * 0.45, th.isLight);
        ctx.fillStyle = th.accent;
        ctx.fillRect(isRtl ? stageX + stageW - 10 : stageX, ry + 14, 10, rowH - 28);

        ctx.font = `800 ${Math.round(Math.min(W, H) * 0.036)}px "Cairo", "Inter", sans-serif`;
        ctx.fillStyle = th.text;
        ctx.textAlign = isRtl ? "right" : "left";
        ctx.textBaseline = "middle";
        const tx = isRtl ? stageX + stageW - 34 : stageX + 34;
        ctx.fillText(pts[i].slice(0, 56), tx, ry + rowH / 2);
        ctx.restore();
      }
    }

    ctx.restore();

    // 3B. V38 Side Photo Card / PiP Photo / Presenter Avatar / Animated Character
    if (sceneImg && (pMode === "sideCard" || pMode === "pipCircle")) {
      drawPhotoOverlay(ctx, sceneImg, W, H, pMode, localP, enterP, exitP, th.accent, th.accent2, isWide, isRtl, globalSec);
    }

    const presImg = getCachedImage(presenterPhotoUrl);
    if (presImg) {
      drawPhotoOverlay(ctx, presImg, W, H, "pipCircle", localP, 1, 1, th.accent, th.accent2, isWide, !isRtl, globalSec);
    }

    const activeChar: CharacterType = sc.character || defaultCharacter;
    if (showCharacters && activeChar !== "none") {
      const charSize = Math.round(Math.min(W, H) * (isWide ? 0.27 : 0.25));
      const charX = isRtl
        ? hasSidePhoto && isWide
          ? W - padX - charSize * 0.55
          : padX + charSize * 0.65
        : hasSidePhoto && isWide
        ? padX + charSize * 0.65
        : W - padX - charSize * 0.65;
      const charY = H - (subtitlesOn ? Math.round(H * 0.24) : Math.round(H * 0.14));
      ctx.save();
      ctx.globalAlpha = clamp01(enterP * 1.4) * exitP;
      const v75Pose = v75Flags.audioLipSync
        ? detectEmotionPoseV75(sc.narration || sc.headline || "", sc.characterPose || "explaining")
        : sc.characterPose || "explaining";
      const v75Energy = v75Flags.audioLipSync
        ? sampleVoiceEnergyV75(v75EnvelopesRef.current[sIdx], localT)
        : undefined;
      const ent87 = getCharacterEntranceV87(localT, v87Config.springEntrance);
      ctx.save();
      ctx.globalAlpha *= ent87.alpha;
      ctx.translate(charX, charY + ent87.offsetY);
      ctx.scale(ent87.scaleX, ent87.scaleY);
      drawAnimatedCharacter(
        ctx,
        0,
        0,
        charSize,
        activeChar,
        v75Pose,
        globalSec,
        th.accent,
        th.accent2,
        v75Energy
      );
      ctx.restore();
      if (v87Config.speechBubbles) {
        drawSpeechBubbleV87(
          ctx,
          W,
          H,
          localT,
          sDur,
          `${sc.headline || ""} ${sc.narration || ""}`,
          v87Config.artStyle,
          isRtl,
          charX,
          charY - charSize * 0.68
        );
      }
      ctx.restore();
    }

    // 4. Studio Vignette + Viral Karaoke Word-Highlight Subtitles (Reels Safe-Zone)
    drawStudioVignette(ctx, W, H, !th.isLight);
    try {
      if (showTalkingAvatar) {
        drawTalkingCharacterV51(ctx, W, H, localT, sDur, sc.narration || "", th.accent, false);
      }
      if (subtitlesOn && (sc.narration || "").trim()) {
        if (v75Flags.wordPopCaptions) {
          drawKineticWordCaptionsV75(ctx, sc.narration || "", localT, sDur, W, H, th.accent, isRtl);
        } else if (captionStyle === "hormozi" || captionStyle === "highlighter" || captionStyle === "cinema") {
          drawStyledSubtitlesV51(ctx, W, H, sc.narration || "", localT, sDur, th.accent2, captionStyle, false);
        } else {
          drawKaraokeSubtitles(ctx, sc.narration || "", localP, W, H, th.accent2, isRtl, isWide);
        }
      }
      if (showChapterBar) {
        const durs: number[] = [];
        for (let d = 0; d < list.length; d++) durs.push(Math.max(4, list[d].durationSec || 12));
        drawChapterProgressBar(ctx, W, H, globalSec, durs, sIdx, sc.headline || "", th.accent, false);
      }
      drawLiveStatWidgetV65(ctx, W, H, localT, `${sc.headline || ""} ${sc.narration || ""}`, th.accent, !th.isLight, isRtl);
      drawBroadcastLowerThirdV65(ctx, W, H, localT, sDur, sIdx, list.length, sc.headline || "", worldPreset, th.accent, !th.isLight, isRtl);
      if (v75Flags.kineticInfographic) {
        drawKineticInfographicOverlayV75(ctx, W, H, localT, `${sc.headline || ""} ${sc.narration || ""}`, th.accent, th.accent2, !th.isLight, isRtl);
      }
      drawWorldClassTransitionOverlayV65(ctx, W, H, localT, sIdx, worldPreset, th.accent, th.accent2);
      drawAnimCinemaFxV87(ctx, W, H, globalSec, localT, v87Config, th.accent, th.accent2, `${sc.headline || ""} ${sc.narration || ""}`);
      if (v75Flags.cameraRig) {
        drawCinemaTransitionV75(ctx, W, H, localT, sIdx, th.accent);
        drawAnimTransitionV87(ctx, W, H, localT, v87Config.transition, th.accent, th.accent2);
      }
      drawTransitionFlashOverlay(ctx, W, H, localT, sIdx, transitionStyle, th.accent);
      drawViralFreeWatermarkV58(ctx, W, H, globalSec, Boolean(th.isLight));
    } catch {
      // Never allow an overlay error to blank the canvas
    }

    ctx.restore();
  };

  // Live 60fps Preview Loop
  useEffect(() => {
    let rafId = 0;
    const loop = (now: number) => {
      const cv = canvasRef.current;
      if (cv) {
        const W = ratio === "16:9" ? 1280 : 720;
        const H = ratio === "16:9" ? 720 : 1280;
        if (cv.width !== W || cv.height !== H) {
          cv.width = W;
          cv.height = H;
        }
        const ctx = cv.getContext("2d");
        if (ctx) {
          if (isPlaying && !exporting) {
            if (lastRafRef.current > 0) {
              const dt = Math.min(0.1, (now - lastRafRef.current) / 1000);
              playSecRef.current = (playSecRef.current + dt) % totalDur;
            }
            lastRafRef.current = now;
            if (Math.floor(playSecRef.current * 4) !== Math.floor(playSec * 4)) {
              setPlaySec(playSecRef.current);
            }
          } else {
            lastRafRef.current = 0;
          }
          try {
            renderMotionScene(ctx, W, H, playSecRef.current, scenes);
          } catch {
            // Keep preview alive even if a frame fails
          }
        }
      }
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  });

  // Jump to scene
  const jumpToScene = (idx: number) => {
    setActiveIdx(idx);
    let acc = 0;
    for (let i = 0; i < idx && i < scenes.length; i++) acc += Math.max(4, scenes[i].durationSec || 12);
    playSecRef.current = acc + 0.8;
    setPlaySec(playSecRef.current);
  };

  // Copy YouTube 00:00 Timestamps
  const copyYouTubeTimestamps = () => {
    let acc = 0;
    const lines: string[] = [];
    for (let i = 0; i < scenes.length; i++) {
      lines.push(`${formatClock(acc)} - ${scenes[i].headline}`);
      acc += Math.max(4, scenes[i].durationSec || 12);
    }
    navigator.clipboard?.writeText(lines.join("\n"));
    setTimestampsCopied(true);
  };

  const handleTestSceneVoice = async () => {
    if (!currentScene || testingVoice) return;
    setTestingVoice(true);
    setExportMsg(isEn ? "🔊 Testing narrator voice..." : "🔊 جاري تشغيل صوت المشهد الحالي...");
    const res = await previewSceneVoice(
      currentScene.narration,
      voVoice,
      isEn ? "clear engaging YouTube motion graphics narrator" : "راوي يوتيوب موشن جرافيك واضح ومشوّق"
    );
    setTestingVoice(false);
    setExportMsg(
      res.ok
        ? isEn
          ? `✅ Voice playing (${res.durationSec?.toFixed(1)}s)${formatEngineBadge(res.engine)}`
          : `✅ الصوت شغال تمام (${res.durationSec?.toFixed(1)} ثانية)${formatEngineBadge(res.engine)}`
        : isEn
        ? "⚠️ Voice server busy — retry in 3s."
        : "⚠️ سيرفر الصوت مشغول لحظة — جرب تاني بعد 3 ثواني."
    );
  };

  // EXPORT YOUTUBE MOTION GRAPHICS VIDEO — V40 HARDWARE AUDIO-CLOCK SYNC (ZERO DRIFT, ZERO MUSIC!)
  const exportYouTubeMotionVideo = async () => {
    if (exporting || scenes.length === 0) return;
    const fromIdx = Math.max(0, Math.min(scenes.length - 1, rangeStart - 1));
    const toIdx = Math.max(fromIdx, Math.min(scenes.length - 1, rangeEnd - 1));
    const targetScenes = scenes.slice(fromIdx, toIdx + 1);

    setExporting(true);
    abortExportRef.current = false;
    setExportProgress(2);
    setExportedUrl(null);
    setIsPlaying(false);

    let audioCtx: AudioContext | null = null;
    let stopKeepAlive: (() => void) | null = null;
    try {
      const unlocked = await createUnlockedExportAudio();
      audioCtx = unlocked.audioCtx;
      const dest = unlocked.dest;
      stopKeepAlive = unlocked.stopKeepAlive;

      const syncedList: ScriptMotionScene[] = [];
      const voiceClips: ScheduledVoiceClip[] = [];
      const sfxOffsets: number[] = [];
      let totalExportDur = 0;
      let voicedCount = 0;

      if (audioMode === "upload" && uploadedAudioBufRef.current) {
        setExportMsg(isEn ? "Syncing scenes to your uploaded voiceover..." : "جاري مزامنة المشاهد بدقة مع ملف التعليق الصوتي...");
        const decoded = await audioCtx.decodeAudioData(uploadedAudioBufRef.current.slice(0));
        totalExportDur = Math.max(4, decoded.duration + 0.3);
        const totalWords = targetScenes.reduce(
          (acc, s) => acc + Math.max(1, s.narration.split(/\s+/).length),
          0
        );
        let cursor = 0;
        for (let i = 0; i < targetScenes.length; i++) {
          const w = Math.max(1, targetScenes[i].narration.split(/\s+/).length);
          const dur = Math.max(3, (w / totalWords) * decoded.duration);
          syncedList.push({ ...targetScenes[i], durationSec: dur });
          sfxOffsets.push(cursor + 0.04);
          cursor += dur;
        }
        voiceClips.push({ buf: decoded, startSec: 0.05 });
        voicedCount = targetScenes.length;
      } else {
        let cursor = 0;
        for (let i = 0; i < targetScenes.length; i++) {
          if (abortExportRef.current) break;
          const sc = targetScenes[i];
          let dur = Math.max(4, sc.durationSec || 12);

          if (audioMode === "ai" && (sc.narration || "").trim()) {
            setExportMsg(
              isEn
                ? `🎙️ Voicing scene ${i + 1} / ${targetScenes.length} (auto-retry enabled)...`
                : `🎙️ جاري توليد صوت الراوي البشري للمشهد ${i + 1} من ${targetScenes.length} (مع ضمان عدم الانقطاع)...`
            );
            setExportProgress(Math.round(4 + (i / targetScenes.length) * 40));
            const dec = await fetchSceneVoiceBuffer(
              (sc.narration || "").trim(),
              voVoice,
              isEn ? "clear engaging YouTube motion graphics narrator" : "راوي يوتيوب موشن جرافيك واضح ومشوّق",
              audioCtx
            );
            let finalDec = dec;
            if (!finalDec) {
              setExportMsg(
                isEn
                  ? `🔄 Recovering voice for scene ${i + 1}...`
                  : `🔄 جاري استعادة صوت المشهد ${i + 1} لضمان عدم التوقف...`
              );
              await waitMs(1200);
              finalDec = await fetchSceneVoiceBuffer(
                (sc.narration || "").trim(),
                voVoice,
                isEn ? "clear engaging YouTube motion graphics narrator" : "راوي يوتيوب موشن جرافيك واضح ومشوّق",
                audioCtx
              );
            }
            if (finalDec) {
              voicedCount++;
              dur = Math.max(1.8, Number((finalDec.duration + 0.18).toFixed(2)));
              voiceClips.push({ buf: finalDec, startSec: cursor + 0.05 });
              v75EnvelopesRef.current[i] = extractVoiceEnvelopeV75(finalDec);
            }
            if (i < targetScenes.length - 1) await waitMs(450);
          }
          sfxOffsets.push(cursor + 0.05);
          syncedList.push({ ...sc, durationSec: dur });
          cursor += dur;
        }
        totalExportDur = Math.max(4, cursor + 0.25);
      }

      if (syncedList.length === 0) throw new Error("No scenes");

      if (audioCtx.state === "suspended") {
        await audioCtx.resume();
      }

      setExportMsg(
        isEn
          ? `🎬 Rendering perfectly synced Motion Graphics (${formatClock(totalExportDur)} • ${voicedCount}/${syncedList.length} voiced)...`
          : `🎬 جاري تصدير الموشن بتزامن صوتي 100% (${formatClock(totalExportDur)} • صوت ${voicedCount}/${syncedList.length} مشهد)...`
      );

      const W = ratio === "16:9" ? 1280 : 720;
      const H = ratio === "16:9" ? 720 : 1280;
      const outCv = document.createElement("canvas");
      outCv.width = W;
      outCv.height = H;
      const ctx = outCv.getContext("2d");
      if (!ctx) throw new Error("Canvas error");

      renderMotionScene(ctx, W, H, 0, syncedList);

      // V42: Standard Non-Fragmented Fast-Start ISO MP4 (100% Facebook Reels / Instagram / TikTok / YouTube compatible!)
      const fastStd = await exportStandardMp4WithWebCodecs({
        canvas: outCv,
        width: W,
        height: H,
        fps: 25,
        totalDurSec: totalExportDur,
        renderFrame: (t) => renderMotionScene(ctx, W, H, t, syncedList),
        voiceClips,
        sfxOffsets,
        sfxEnabled,
        playSfx: playMotionCue,
        onProgress: (p) => setExportProgress(p),
        shouldAbort: () => abortExportRef.current,
      });

      if (fastStd) {
        setExportedUrl(URL.createObjectURL(fastStd.blob));
        setExportedExt("mp4");
        setExportProgress(100);
        setExportMsg(
          audioMode === "ai" && voicedCount < syncedList.length
            ? isEn
              ? `⚠️ Exported Standard Reels MP4 (${formatClock(fastStd.durationSec)}) — voiced ${voicedCount}/${syncedList.length} scenes.`
              : `⚠️ تم تصدير MP4 قياسي (${formatClock(fastStd.durationSec)}) بصوت ${voicedCount} من ${syncedList.length} مشاهد.`
            : isEn
            ? `✅ Reels-Ready Standard MP4 (${formatClock(fastStd.durationSec)} • ${voicedCount}/${syncedList.length} voiced, Zero Music)!`
            : `✅ فيديو موشن MP4 قياسي جاهز لريلز فيسبوك ويوتيوب 100% (${formatClock(fastStd.durationSec)} — بدون موسيقى)!`
        );
        return;
      }

      // Fallback to MediaRecorder if device lacks WebCodecs
      const vStream = outCv.captureStream(25);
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
      const rec = new MediaRecorder(combined, { mimeType: chosen || undefined, videoBitsPerSecond: 3400000 });
      rec.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunks.push(e.data);
      };
      const doneP = new Promise<Blob>((resolve) => {
        rec.onstop = () => resolve(new Blob(chunks, { type: chosen || (isMp4 ? "video/mp4" : "video/webm") }));
      });

      // START RECORDER FIRST, THEN LOCK AUDIO ZERO & DRIVE ANIMATION FROM HARDWARE AUDIO CLOCK!
      rec.start();
      const audioZero = audioCtx.currentTime + 0.14;

      const masterVoiceBuf = mixVoiceClipsToSingleMasterBuffer(voiceClips, totalExportDur, audioCtx);
      if (masterVoiceBuf) {
        const masterSrc = audioCtx.createBufferSource();
        masterSrc.buffer = masterVoiceBuf;
        masterSrc.connect(dest);
        masterSrc.start(audioZero);
      }
      if (sfxEnabled) {
        for (let i = 0; i < sfxOffsets.length; i++) {
          playMotionCue(audioCtx, dest, audioZero + sfxOffsets[i]);
          if (i > 0) {
            playCinemaTransitionSfx(audioCtx, dest, audioZero + sfxOffsets[i], i);
            if (v75Flags.cameraRig) {
              playAnimTitanSfxV75(audioCtx, dest, audioZero + sfxOffsets[i], i % 2 === 0 ? "whoosh" : "pop");
            }
          }
        }
      }

      let renderedSec = 0;
      const activeAudioCtx = audioCtx;
      await new Promise<void>((resolve) => {
        const step = () => {
          const el = Math.max(0, activeAudioCtx.currentTime - audioZero);
          renderedSec = el;
          renderMotionScene(ctx, W, H, Math.min(el, totalExportDur - 0.02), syncedList);
          setExportProgress(Math.min(99, Math.round(46 + (el / totalExportDur) * 53)));
          if (el < totalExportDur && !abortExportRef.current) {
            requestAnimationFrame(step);
          } else {
            resolve();
          }
        };
        requestAnimationFrame(step);
      });

      rec.stop();
      let blob = await doneP;
      const finalDur = Math.max(3.5, Math.min(renderedSec, totalExportDur));
      if (isMp4) {
        const remuxed = await remuxFragmentedMp4ToStandard(blob, finalDur);
        blob = remuxed ? remuxed : await fixMp4DurationForReels(blob, finalDur);
      }
      setExportedUrl(URL.createObjectURL(blob));
      setExportedExt(isMp4 ? "mp4" : "webm");
      setExportProgress(100);
      setExportMsg(
        audioMode === "ai" && voicedCount < syncedList.length
          ? isEn
            ? `⚠️ Exported (${formatClock(finalDur)}) — voiced ${voicedCount}/${syncedList.length} scenes.`
            : `⚠️ تم التصدير (${formatClock(finalDur)}) بصوت ${voicedCount} من ${syncedList.length} مشاهد — لو في مشهد صامت أعد المحاولة بعد دقيقة.`
          : isEn
          ? `✅ Perfectly Synced Motion Video Ready (${formatClock(finalDur)} • ${voicedCount}/${syncedList.length} voiced, Zero Music)!`
          : `✅ فيديو الموشن جرافيك جاهز بتزامن صوتي مضبوط 100% (${formatClock(finalDur)} — بدون موسيقى)!`
      );
    } catch (err: unknown) {
      setExportMsg(
        isEn
          ? `Export error: ${err instanceof Error ? err.message : ""}`
          : `حصل خطأ في التصدير: ${err instanceof Error ? err.message : "جرّب تقسيم التصدير بالمشاهد"}`
      );
    } finally {
      if (stopKeepAlive) stopKeepAlive();
      if (audioCtx) audioCtx.close().catch(() => {});
      setExporting(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* HEADER + UNLIMITED SCRIPT INPUT (2 TO 30+ MINUTES!) */}
      <div className="rounded-3xl bg-gradient-to-br from-sky-950/90 via-[#080d22] to-amber-950/65 border border-sky-400/35 p-4 shadow-2xl space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-black bg-sky-500/20 text-sky-200 border border-sky-400/35 mb-1">
              🎭 SCRIPT → MOTION 3.0 PRO (أشخاص + صور + 2–30 دقيقة)
            </span>
            <h2 className="text-lg font-black text-white">
              {isEn ? "YouTube Script-to-Motion Graphics Factory" : "حوّل أي اسكربت لفيديو موشن جرافيك يوتيوب"}
            </h2>
            <p className="text-xs text-white/65">
              {isEn
                ? "Paste ANY script (2, 5, 10, 15, 20, 30 min) -> Auto-converted into 6 dynamic motion layouts + human narrator!"
                : "الصق أي اسكربت مهما كان طوله (2، 5، 10، 15، 20، 30 دقيقة) وهيحوله لموشن جرافيك احترافي حسب طول الاسكربت بالظبط."}
            </p>
          </div>
          <label className="shrink-0 px-2.5 py-2 rounded-xl bg-white/10 border border-white/15 text-[10px] font-black text-white cursor-pointer">
            <span>📄 {isEn ? "Import .TXT" : "استيراد ملف .TXT"}</span>
            <input type="file" accept=".txt,text/plain" onChange={handleTxtUpload} className="hidden" />
          </label>
        </div>

        <ScriptToMotionToolkit30
          isEn={isEn}
          scriptText={scriptText}
          onSetScript={(next) => setScriptText(next)}
        />

        {/* Unlimited Script Textarea */}
        <textarea
          rows={6}
          value={scriptText}
          onChange={(e) => setScriptText(e.target.value)}
          placeholder={
            isEn
              ? "Paste your full YouTube script here (2 min to 30+ min)..."
              : "الصق اسكربت حلقة اليوتيوب بالكامل هنا (من دقيقتين لحد 30 دقيقة أو أكتر)..."
          }
          className="w-full rounded-2xl bg-black/45 border border-white/15 p-3 text-xs text-white leading-relaxed placeholder-white/40 focus:outline-none focus:border-sky-400"
        />

        {/* Live Word Count & Duration Meter */}
        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="rounded-xl bg-black/35 border border-white/10 p-2">
            <div className="text-[10px] text-white/55">{isEn ? "Words" : "عدد الكلمات"}</div>
            <div className="text-sm font-black text-white">{scriptWordCount}</div>
          </div>
          <div className="rounded-xl bg-black/35 border border-sky-400/30 p-2">
            <div className="text-[10px] text-sky-300">{isEn ? "Est. Video Length" : "مدة الفيديو المتوقعة"}</div>
            <div className="text-sm font-black text-sky-200">{formatClock(estScriptSeconds)}</div>
          </div>
          <div className="rounded-xl bg-black/35 border border-amber-400/30 p-2">
            <div className="text-[10px] text-amber-300">{isEn ? "Motion Scenes" : "مشاهد الموشن"}</div>
            <div className="text-sm font-black text-amber-200">{estSceneCount}</div>
          </div>
        </div>

        {/* Visual Pacing Control */}
        <div className="grid grid-cols-3 gap-1.5">
          {[
            { w: 30, ar: "⚡ إيقاع سريع (12ث)", en: "⚡ Fast Cuts" },
            { w: 42, ar: "🎯 يوتيوب متوازن (18ث)", en: "🎯 Balanced" },
            { w: 62, ar: "🎬 وثائقي هادئ (25ث)", en: "🎬 Doc Pace" },
          ].map((p) => (
            <button
              key={p.w}
              type="button"
              onClick={() => setWordsPerScene(p.w)}
              className={`py-1.5 rounded-xl text-[10px] font-black border ${
                wordsPerScene === p.w
                  ? "bg-sky-500/30 border-sky-400 text-white"
                  : "bg-white/5 border-white/10 text-white/65"
              }`}
            >
              {isEn ? p.en : p.ar}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={convertScriptToMotion}
          disabled={converting || scriptWordCount < 3}
          className="w-full py-3 rounded-2xl bg-gradient-to-r from-sky-500 via-indigo-500 to-amber-500 text-white font-black text-xs shadow-xl active:scale-[0.98] disabled:opacity-50"
        >
          {converting
            ? convertMsg || "..."
            : isEn
            ? `✨ Convert Entire Script Into ${estSceneCount} Motion Graphics Scenes`
            : `✨ تحويل الاسكربت بالكامل إلى ${estSceneCount} مشهد موشن جرافيك`}
        </button>

        {convertMsg && !converting && (
          <p className="text-xs text-sky-200 font-bold text-center">{convertMsg}</p>
        )}
      </div>

      {/* LIVE 16:9 YOUTUBE MOTION GRAPHICS MONITOR */}
      <div className="rounded-3xl bg-[#060711] border border-white/15 p-3.5 space-y-3 shadow-2xl">
        <div className="flex items-center justify-between gap-2">
          <div className="flex gap-1.5">
            {(["16:9", "9:16"] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRatio(r)}
                className={`px-2.5 py-1 rounded-lg text-[10px] font-black ${
                  ratio === r ? "bg-white text-black" : "bg-white/10 text-white/70"
                }`}
              >
                {r === "16:9" ? "16:9 YouTube" : "9:16 Shorts"}
              </button>
            ))}
          </div>
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={handleTestSceneVoice}
              disabled={testingVoice}
              className="px-2.5 py-1 rounded-lg bg-emerald-500/25 border border-emerald-400 text-emerald-200 text-[10px] font-black disabled:opacity-50"
            >
              {testingVoice ? "⏳" : isEn ? "🔊 Test Voice" : "🔊 تجربة الصوت"}
            </button>
            <button
              type="button"
              onClick={() => setIsPlaying((p) => !p)}
              className="px-3 py-1 rounded-lg bg-sky-500 text-white text-xs font-black"
            >
              {isPlaying ? (isEn ? "⏸️ Pause" : "⏸️ إيقاف") : isEn ? "▶️ Live Preview" : "▶️ معاينة حية"}
            </button>
          </div>
        </div>

        <div className="flex justify-center bg-black/65 rounded-2xl p-2 border border-white/10">
          <canvas
            ref={canvasRef}
            className={`rounded-xl shadow-2xl ${
              ratio === "16:9" ? "w-full max-w-[460px] aspect-video" : "w-full max-w-[250px] aspect-[9/16]"
            }`}
          />
        </div>

        {/* Scrubber */}
        <div className="space-y-1">
          <input
            type="range"
            min={0}
            max={totalDur}
            step={0.1}
            value={Math.min(playSec, totalDur)}
            onChange={(e) => {
              const v = parseFloat(e.target.value);
              playSecRef.current = v;
              setPlaySec(v);
            }}
            className="w-full accent-sky-400"
          />
          <div className="flex justify-between text-[10px] font-mono text-white/55">
            <span>{formatClock(playSec)}</span>
            <span>
              {scenes.length} {isEn ? "Scenes" : "مشهد"} • {formatClock(totalDur)}
            </span>
          </div>
        </div>

        {/* Scene Strip */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {scenes.map((sc, i) => (
            <button
              key={sc.id}
              type="button"
              onClick={() => jumpToScene(i)}
              className={`shrink-0 px-2.5 py-1.5 rounded-xl text-[11px] font-black border ${
                i === safeIdx
                  ? "bg-sky-500/30 border-sky-400 text-white"
                  : "bg-white/5 border-white/10 text-white/65"
              }`}
            >
              {sc.icon} #{i + 1}
            </button>
          ))}
        </div>
      </div>

      {/* 6 YOUTUBE CHANNEL THEMES + SCENE EDITOR */}
      <div className="rounded-3xl bg-white/[0.04] border border-white/12 p-4 space-y-3">
        <div className="space-y-1.5">
          <div className="text-[11px] font-black text-emerald-300">
            {isEn ? "🌍 World-Class Channel Engine (V65)" : "🌍 ستايل أفضل قنوات العالم V65 (إحصائيات حية + انتقالات + إضاءة)"}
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

        <AnimTitanV75Bar
          isEn={isEn}
          flags={v75Flags}
          onChange={setV75Flags}
          v87={v87Config}
          onChangeV87={setV87Config}
          onApplyPreset={(preset: AnimPresetV87) => {
            setDefaultCharacter(preset.character);
            setShowCharacters(preset.character !== "none");
          }}
        />
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
          {(Object.keys(CHANNEL_THEMES) as ChannelThemeKey[]).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setThemeKey(k)}
              className={`py-2 px-2 rounded-xl text-[10px] font-black border ${
                themeKey === k
                  ? "bg-sky-500/25 border-sky-400 text-white"
                  : "bg-white/5 border-white/10 text-white/65"
              }`}
            >
              {CHANNEL_THEMES[k].badge} {isEn ? CHANNEL_THEMES[k].en : CHANNEL_THEMES[k].ar}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <input
            type="text"
            value={channelHandle}
            onChange={(e) => setChannelHandle(e.target.value)}
            placeholder="@YourYouTubeChannel"
            className="rounded-xl bg-black/35 border border-white/15 px-3 py-2 text-xs text-white"
          />
          <button
            type="button"
            onClick={() => setSubtitlesOn((v) => !v)}
            className={`py-2 rounded-xl text-xs font-black border ${
              subtitlesOn ? "bg-amber-500/20 border-amber-400 text-amber-200" : "bg-white/5 border-white/10 text-white/55"
            }`}
          >
            📝 {subtitlesOn ? (isEn ? "Auto-Subtitles: ON" : "الترجمة أسفل الشاشة: شغالة") : isEn ? "Auto-Subtitles: OFF" : "الترجمة: متوقفة"}
          </button>
        </div>

        {/* V38 PEOPLE, ANIMATED CHARACTERS & PHOTOS STUDIO BAR */}
        <div className="rounded-2xl bg-gradient-to-br from-fuchsia-950/45 via-slate-900/80 to-sky-950/50 border border-fuchsia-400/30 p-3 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-black text-fuchsia-200">
              🎭 {isEn ? "People, Characters & Photos" : "الأشخاص المتحركة والصور داخل الموشن"}
            </span>
            <button
              type="button"
              onClick={() => setShowCharacters((v) => !v)}
              className={`px-2.5 py-1 rounded-lg text-[10px] font-black border ${
                showCharacters
                  ? "bg-emerald-500/25 border-emerald-400 text-emerald-200"
                  : "bg-white/5 border-white/15 text-white/55"
              }`}
            >
              {showCharacters ? (isEn ? "👤 Characters: ON" : "👤 الشخصيات: شغالة") : isEn ? "👤 Characters: OFF" : "👤 الشخصيات: متوقفة"}
            </button>
          </div>

          {/* Quick Character Picker (applies to all scenes) */}
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-1">
            {CHARACTER_OPTIONS.map((ch) => (
              <button
                key={ch.id}
                type="button"
                onClick={() => applyCharacterToAll(ch.id)}
                className={`py-1.5 px-1 rounded-xl text-[10px] font-black border ${
                  defaultCharacter === ch.id
                    ? "bg-fuchsia-500/30 border-fuchsia-400 text-white"
                    : "bg-white/5 border-white/10 text-white/70"
                }`}
              >
                {ch.icon} {isEn ? ch.en : ch.ar}
              </button>
            ))}
          </div>

          {/* Photo Action Buttons: AI Auto-Photos + Batch Upload + Persistent Presenter Photo */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
            <button
              type="button"
              onClick={fetchAutoPhotosForAllScenes}
              disabled={fetchingPhotos}
              className="py-2 px-2 rounded-xl bg-gradient-to-r from-sky-500 to-indigo-500 text-white text-[10px] font-black shadow disabled:opacity-50"
            >
              {fetchingPhotos ? "⏳ جاري الجلب..." : isEn ? "✨ AI Auto-Photos (All)" : "✨ صور تلقائية لكل المشاهد"}
            </button>
            <label className="flex items-center justify-center py-2 px-2 rounded-xl bg-amber-500/20 border border-amber-400/40 text-amber-200 text-[10px] font-black cursor-pointer">
              <span>🖼️ {isEn ? "Upload Multiple Photos" : "رفع صور وتوزيعها على المشاهد"}</span>
              <input type="file" accept="image/*" multiple onChange={handleBatchPhotosUpload} className="hidden" />
            </label>
            <label className="flex items-center justify-center py-2 px-2 rounded-xl bg-fuchsia-500/20 border border-fuchsia-400/40 text-fuchsia-200 text-[10px] font-black cursor-pointer">
              <span>
                {presenterPhotoUrl
                  ? isEn
                    ? "✅ Change Your Face (PiP)"
                    : "✅ تغيير صورتك الشخصية"
                  : isEn
                  ? "👤 Add Your Face (PiP)"
                  : "👤 إضافة صورتك كمقدم (دائرة)"}
              </span>
              <input type="file" accept="image/*" onChange={handlePresenterAvatarUpload} className="hidden" />
            </label>
          </div>
          {presenterPhotoUrl && (
            <button
              type="button"
              onClick={() => setPresenterPhotoUrl("")}
              className="text-[10px] text-rose-300 font-bold underline"
            >
              {isEn ? "Remove Presenter Face PiP" : "إزالة صورتك الشخصية من الزاوية"}
            </button>
          )}
          {photoStatusMsg && <p className="text-[11px] font-bold text-sky-200">{photoStatusMsg}</p>}
        </div>

        {currentScene && (
          <div className="rounded-2xl bg-black/35 border border-white/10 p-3 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-black text-sky-300">
                ✏️ {isEn ? `Scene #${safeIdx + 1} Visuals` : `تعديل المشهد #${safeIdx + 1}`}
              </span>
              <select
                value={currentScene.layout}
                onChange={(e) => {
                  const val = e.target.value as MotionLayoutKey;
                  setScenes((prev) => prev.map((s, i) => (i === safeIdx ? { ...s, layout: val } : s)));
                }}
                className="rounded-lg bg-white/10 border border-white/15 px-2 py-1 text-[10px] font-bold text-white"
              >
                <option value="heroStat" className="bg-slate-900">🎯 رقم ضخم + حلقة (Hero Stat)</option>
                <option value="barChart" className="bg-slate-900">📊 رسم بياني متحرك (Bar Chart)</option>
                <option value="processFlow" className="bg-slate-900">🔄 مخطط 3 خطوات (Flowchart)</option>
                <option value="splitCompare" className="bg-slate-900">⚔️ مقارنة VS (Split Compare)</option>
                <option value="quoteSpotlight" className="bg-slate-900">💬 اقتباس سينمائي (Quote)</option>
                <option value="bulletReveal" className="bg-slate-900">✅ قائمة نقاط متحركة (Checklist)</option>
                <option value="viralHook" className="bg-slate-900">⚡ هوك بصري خاطف (Viral Hook)</option>
                <option value="mindMap" className="bg-slate-900">🧠 خريطة ذهنية متحركة (Mind-Map)</option>
                <option value="timelineRoad" className="bg-slate-900">🛣️ خط زمني متحرك (Timeline)</option>
                <option value="beforeAfter" className="bg-slate-900">✨ مقارنة قبل وبعد (Before/After)</option>
              </select>
            </div>
            <input
              type="text"
              value={currentScene.headline}
              onChange={(e) =>
                setScenes((prev) => prev.map((s, i) => (i === safeIdx ? { ...s, headline: e.target.value } : s)))
              }
              className="w-full rounded-xl bg-white/5 border border-white/15 px-3 py-1.5 text-xs font-bold text-white"
            />
            <textarea
              rows={2}
              value={currentScene.narration}
              onChange={(e) =>
                setScenes((prev) => prev.map((s, i) => (i === safeIdx ? { ...s, narration: e.target.value } : s)))
              }
              className="w-full rounded-xl bg-white/5 border border-white/15 px-3 py-1.5 text-xs text-white/85"
            />

            {/* Per-Scene Character, Emotion & Photo Controls */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 pt-1">
              <select
                value={currentScene.character || defaultCharacter}
                onChange={(e) => {
                  const val = e.target.value as CharacterType;
                  setScenes((prev) => prev.map((s, i) => (i === safeIdx ? { ...s, character: val } : s)));
                }}
                className="rounded-lg bg-white/10 border border-white/15 px-2 py-1.5 text-[10px] font-bold text-white"
              >
                {CHARACTER_OPTIONS.map((c) => (
                  <option key={c.id} value={c.id} className="bg-slate-900">
                    {c.icon} {isEn ? c.en : c.ar}
                  </option>
                ))}
              </select>
              <select
                value={currentScene.characterPose || "explaining"}
                onChange={(e) => {
                  const val = e.target.value as CharacterPose;
                  setScenes((prev) => prev.map((s, i) => (i === safeIdx ? { ...s, characterPose: val } : s)));
                }}
                className="rounded-lg bg-white/10 border border-white/15 px-2 py-1.5 text-[10px] font-bold text-white"
              >
                {POSE_OPTIONS.map((p) => (
                  <option key={p.id} value={p.id} className="bg-slate-900">
                    {p.icon} {isEn ? p.en : p.ar}
                  </option>
                ))}
              </select>
              <select
                value={currentScene.photoMode || "sideCard"}
                onChange={(e) => {
                  const val = e.target.value as PhotoDisplayMode;
                  setScenes((prev) => prev.map((s, i) => (i === safeIdx ? { ...s, photoMode: val } : s)));
                }}
                className="rounded-lg bg-white/10 border border-white/15 px-2 py-1.5 text-[10px] font-bold text-white"
              >
                {PHOTO_MODE_OPTIONS.map((m) => (
                  <option key={m.id} value={m.id} className="bg-slate-900">
                    {m.icon} {isEn ? m.en : m.ar}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <label className="px-2.5 py-1.5 rounded-lg bg-sky-500/20 border border-sky-400/40 text-sky-200 text-[10px] font-black cursor-pointer">
                <span>📷 {isEn ? "Upload Photo for This Scene" : "ارفع صورة للمشهد ده"}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleScenePhotoUpload(safeIdx, e)}
                  className="hidden"
                />
              </label>
              <button
                type="button"
                onClick={() => fetchAutoPhotoForScene(safeIdx)}
                disabled={fetchingPhotos}
                className="px-2.5 py-1.5 rounded-lg bg-indigo-500/25 border border-indigo-400/40 text-indigo-200 text-[10px] font-black"
              >
                ✨ {isEn ? "AI Photo" : "جلب صورة تلقائية"}
              </button>
              {currentScene.photoDataUrl && (
                <button
                  type="button"
                  onClick={() =>
                    setScenes((prev) =>
                      prev.map((s, i) => (i === safeIdx ? { ...s, photoDataUrl: undefined } : s))
                    )
                  }
                  className="px-2 py-1.5 rounded-lg bg-rose-500/20 border border-rose-400/40 text-rose-200 text-[10px] font-black"
                >
                  🗑️ {isEn ? "Remove Photo" : "حذف الصورة"}
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* ZERO-MUSIC AUDIO & LONG-VIDEO EXPORT (SUPPORTS 2 TO 30+ MINUTES!) */}
      <div className="rounded-3xl bg-gradient-to-br from-emerald-950/55 via-[#0a0c1b] to-sky-950/60 border border-emerald-400/30 p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-black text-white">
            🎬 {isEn ? "Narrator & YouTube Export (Zero Music)" : "الراوي وتصدير فيديو اليوتيوب (بدون موسيقى)"}
          </h3>
          <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-200 border border-emerald-400/30">
            🔇 NO MUSIC
          </span>
        </div>

        {/* Audio Source Selector */}
        <div className="grid grid-cols-3 gap-1.5">
          <button
            type="button"
            onClick={() => setAudioMode("ai")}
            className={`py-2 rounded-xl text-[10px] font-black border ${
              audioMode === "ai" ? "bg-sky-500/25 border-sky-400 text-white" : "bg-white/5 border-white/10 text-white/60"
            }`}
          >
            🎙️ {isEn ? "AI Narrator" : "راوي بشري AI"}
          </button>
          <button
            type="button"
            onClick={() => setAudioMode("upload")}
            className={`py-2 rounded-xl text-[10px] font-black border ${
              audioMode === "upload" ? "bg-amber-500/25 border-amber-400 text-amber-100" : "bg-white/5 border-white/10 text-white/60"
            }`}
          >
            📂 {isEn ? "My Audio File" : "صوتي الجاهز"}
          </button>
          <button
            type="button"
            onClick={() => setAudioMode("sfxOnly")}
            className={`py-2 rounded-xl text-[10px] font-black border ${
              audioMode === "sfxOnly" ? "bg-cyan-500/25 border-cyan-400 text-cyan-100" : "bg-white/5 border-white/10 text-white/60"
            }`}
          >
            💥 {isEn ? "SFX Only" : "مؤثرات فقط"}
          </button>
        </div>

        {audioMode === "ai" && (
          <select
            value={voVoice}
            onChange={(e) => setVoVoice(e.target.value)}
            className="w-full rounded-xl bg-black/45 border border-white/15 px-3 py-2 text-xs text-white"
          >
            {VOICE_LIST.map((v) => (
              <option key={v.id} value={v.id} className="bg-slate-900">
                {isEn ? v.en : v.ar}
              </option>
            ))}
          </select>
        )}

        {/* V51 Mega Cinema Animation Controls */}
        <div className="rounded-2xl bg-gradient-to-br from-fuchsia-950/40 via-slate-900/60 to-sky-950/40 border border-fuchsia-400/25 p-2.5 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-black text-fuchsia-200">
              {isEn ? "✨ V51 Cinema Pro Controls" : "✨ تطويرات V51 السينمائية"}
            </span>
            <button
              type="button"
              onClick={generateAllMotionArt}
              disabled={generatingSceneArt || scenes.length === 0}
              className="rounded-lg bg-gradient-to-r from-fuchsia-600 to-sky-600 px-2.5 py-1 text-[10px] font-black text-white disabled:opacity-50"
            >
              {generatingSceneArt
                ? (isEn ? "⏳ Drawing..." : "⏳ جاري الرسم...")
                : (isEn ? "🎨 AI Draw All Scenes" : "🎨 ارسم المشاهد بالـ AI")}
            </button>
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            <select
              value={transitionStyle}
              onChange={(e) => setTransitionStyle(e.target.value as TransitionStyleKey)}
              className="rounded-lg bg-black/40 border border-white/15 px-2 py-1.5 text-[10px] font-bold text-white"
            >
              <option value="auto" className="bg-slate-900">{isEn ? "🎬 Smart Transitions" : "🎬 انتقالات سينمائية ذكية"}</option>
              <option value="whipPan" className="bg-slate-900">{isEn ? "⚡ Whip-Pan" : "⚡ سحبة كاميرا سريعة"}</option>
              <option value="zoomThrough" className="bg-slate-900">{isEn ? "🔍 Zoom-Through" : "🔍 زوم سينمائي"}</option>
              <option value="pageWipe" className="bg-slate-900">{isEn ? "📄 Paper Wipe" : "📄 تقليب ورقة سبورة"}</option>
              <option value="inkReveal" className="bg-slate-900">{isEn ? "🖋️ Ink Reveal" : "🖋️ انكشاف بالحبر"}</option>
            </select>
            <select
              value={captionStyle}
              onChange={(e) => setCaptionStyle(e.target.value as CaptionStyleKey)}
              className="rounded-lg bg-black/40 border border-white/15 px-2 py-1.5 text-[10px] font-bold text-white"
            >
              <option value="hormozi" className="bg-slate-900">{isEn ? "🔥 Hormozi Viral Pop" : "🔥 كابشن Hormozi فيروسي"}</option>
              <option value="highlighter" className="bg-slate-900">{isEn ? "🖍️ Highlighter Sweep" : "🖍️ كابشن Highlighter"}</option>
              <option value="cinema" className="bg-slate-900">{isEn ? "🎥 Cinema Clean" : "🎥 كابشن سينمائي هادي"}</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => setShowTalkingAvatar((v) => !v)}
              className={`rounded-lg border px-2 py-1.5 text-[10px] font-bold ${
                showTalkingAvatar ? "bg-emerald-500/20 border-emerald-400/50 text-emerald-200" : "bg-white/5 border-white/10 text-white/50"
              }`}
            >
              {showTalkingAvatar ? "🗣️ شخصية ناطقة: شغال" : "🗣️ شخصية ناطقة: مقفول"}
            </button>
            <button
              type="button"
              onClick={() => setShowChapterBar((v) => !v)}
              className={`rounded-lg border px-2 py-1.5 text-[10px] font-bold ${
                showChapterBar ? "bg-sky-500/20 border-sky-400/50 text-sky-200" : "bg-white/5 border-white/10 text-white/50"
              }`}
            >
              {showChapterBar ? "📊 شريط الفصول: شغال" : "📊 شريط الفصول: مقفول"}
            </button>
          </div>
        </div>

        {audioMode === "upload" && (
          <div className="space-y-2">
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={toggleLiveMicRecording}
                className={`rounded-xl border px-3 py-2.5 text-xs font-black transition ${
                  isRecordingMic
                    ? "bg-red-500/30 border-red-400 text-red-100 animate-pulse"
                    : "bg-emerald-500/20 border-emerald-400/40 text-emerald-100"
                }`}
              >
                {isRecordingMic
                  ? (isEn ? `⏹️ Stop (${String(Math.floor(micRecSeconds / 60)).padStart(2, "0")}:${String(micRecSeconds % 60).padStart(2, "0")})` : `⏹️ إيقاف التسجيل (${String(Math.floor(micRecSeconds / 60)).padStart(2, "0")}:${String(micRecSeconds % 60).padStart(2, "0")})`)
                  : (isEn ? "🎙️ Record My Voice" : "🎙️ سجّل بصوتك الآن")}
              </button>
              <label className="flex items-center justify-center rounded-xl bg-amber-500/20 border border-amber-400/40 px-3 py-2.5 text-xs font-black text-amber-200 cursor-pointer text-center">
                <span>
                  🎧 {isEn ? "Upload Audio File" : "ارفع ملف صوت"}
                </span>
                <input type="file" accept="audio/*" onChange={handleAudioUpload} className="hidden" />
              </label>
            </div>
            {uploadedAudioName && (
              <div className="rounded-xl bg-black/35 border border-white/10 p-2 text-center space-y-1.5">
                <p className="text-[11px] font-bold text-emerald-300 truncate">{uploadedAudioName}</p>
                {micPreviewUrl && (
                  <audio controls src={micPreviewUrl} className="w-full h-8" />
                )}
              </div>
            )}
          </div>
        )}

        {/* Smart Scene Range Selector for 15–30 Minute Long Videos */}
        {scenes.length > 10 && (
          <div className="rounded-2xl bg-black/35 border border-white/10 p-2.5 flex items-center justify-between gap-2 text-[11px]">
            <span className="text-white/70 font-bold">
              {isEn ? "Export Scenes Range:" : "نطاق التصدير (مثلاً للفيديوهات 20-30 دقيقة):"}
            </span>
            <div className="flex items-center gap-1.5">
              <input
                type="number"
                min={1}
                max={scenes.length}
                value={rangeStart}
                onChange={(e) => setRangeStart(Math.max(1, Number(e.target.value) || 1))}
                className="w-14 rounded-lg bg-white/10 border border-white/15 px-2 py-1 text-center text-white font-black"
              />
              <span className="text-white/50">→</span>
              <input
                type="number"
                min={rangeStart}
                max={scenes.length}
                value={Math.min(rangeEnd, scenes.length)}
                onChange={(e) => setRangeEnd(Math.min(scenes.length, Number(e.target.value) || scenes.length))}
                className="w-14 rounded-lg bg-white/10 border border-white/15 px-2 py-1 text-center text-white font-black"
              />
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {!exporting ? (
            <button
              type="button"
              onClick={exportYouTubeMotionVideo}
              className="sm:col-span-2 py-3 rounded-2xl bg-gradient-to-r from-emerald-500 via-sky-500 to-indigo-500 text-white font-black text-xs shadow-xl active:scale-[0.98]"
            >
              🎬 {isEn ? `Export YouTube Motion Video (${formatClock(totalDur)})` : `تصدير فيديو موشن جرافيك يوتيوب (${formatClock(totalDur)})`}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                abortExportRef.current = true;
              }}
              className="sm:col-span-2 py-3 rounded-2xl bg-rose-600 text-white font-black text-xs"
            >
              ⏹️ {isEn ? `Stop & Save So Far (${exportProgress}%)` : `إيقاف وحفظ ما تم تصديره (${exportProgress}%)`}
            </button>
          )}
          <button
            type="button"
            onClick={copyYouTubeTimestamps}
            className="py-3 rounded-2xl bg-white/10 border border-white/15 text-white font-bold text-xs"
          >
            {timestampsCopied ? "✅ تم النسخ" : isEn ? "📋 Copy Timestamps" : "📋 توقيتات يوتيوب"}
          </button>
        </div>

        <ViralPublishPackModalV68
          isEn={isEn}
          adLang={adLang}
          scriptText={scriptText}
          sceneTitle={scenes[0]?.headline || ""}
          channelHandle={channelHandle}
        />

        {exporting && (
          <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-emerald-400 to-sky-400 transition-all duration-150"
              style={{ width: `${exportProgress}%` }}
            />
          </div>
        )}

        {exportMsg && <p className="text-xs text-emerald-200 font-bold text-center">{exportMsg}</p>}

        {exportedUrl && (
          <div className="rounded-2xl bg-black/50 border border-emerald-400/40 p-3 space-y-2.5">
            <video src={exportedUrl} controls playsInline className="w-full max-h-[340px] rounded-xl bg-black" />
            <a
              href={exportedUrl}
              download={`wamda-youtube-motion.${exportedExt}`}
              className="block w-full text-center py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-black text-xs shadow-lg"
            >
              ⬇️ {isEn ? `Download YouTube Motion Video (.${exportedExt.toUpperCase()})` : `تحميل فيديو الموشن جرافيك (.${exportedExt.toUpperCase()})`}
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
