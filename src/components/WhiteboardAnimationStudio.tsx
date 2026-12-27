"use client";
import React, { useState, useRef, useEffect } from "react";
import { fixMp4DurationForReels } from "../lib/mp4Fix";
import { remuxFragmentedMp4ToStandard } from "../lib/fmp4ToStandardMp4";
import { exportStandardMp4WithWebCodecs } from "../lib/standardMp4Encoder";
import {
  applyCinemaCamera,
  drawKaraokeSubtitles,
  drawLiveVoiceWaveform,
  drawStudioVignette,
  drawWhiteboardStudioAura,
} from "../lib/cinemaVisualFx";
import {
  DoodleKey,
  WhiteboardMood,
  DOODLE_OPTIONS,
  drawProgressiveDoodle,
  drawMarkerHand,
  detectExpressiveDoodleFromText,
} from "../lib/whiteboardDoodles";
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
} from "../lib/cinemaUpgradesV51";
import { consumePendingStudioScript, loadBrandBrain } from "../lib/brandBrain";
import { drawViralFreeWatermarkV58 } from "../lib/viralWatermarkV58";
import ViralPublishPackModalV68 from "./ViralPublishPackModalV68";
import AnimTitanV75Bar from "./AnimTitanV75Bar";
import { drawAnimatedCharacter } from "../lib/motionCharacters";
import { detectEmotionPoseV75 } from "../lib/worldClassAnimTitanV75";
import {
  DEFAULT_ANIM_EMPIRE_V87,
  AnimEmpireConfigV87,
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
import {
  extractMegaPdfPages,
  splitMegaBookIntoChunks,
  compressImageForOcr,
} from "../lib/megaPdfReaderV60";
import {
import WhiteboardProEngine30 from "./WhiteboardProEngine30";
  BoardLayoutKey,
  BOARD_LAYOUT_CYCLE,
  drawUltraStudioAtmosphere,
  drawAiArtWithPenReveal,
  drawSceneNumberStamp,
  drawSpecialWhiteboardLayoutV56,
} from "../lib/whiteboardUltraFxV56";

type BoardThemeKey = "whiteboard" | "notebook" | "chalkboard" | "blueprint" | "kraftPaper" | "neonGlass";

type BoardTheme = {
  ar: string;
  en: string;
  badge: string;
  bg1: string;
  bg2: string;
  ink: string;
  inkSub: string;
  accent: string;
  highlight: string;
  lineColor: string;
  stickyBg: string;
  stickyText: string;
  isDark: boolean;
};

const BOARD_THEMES: Record<BoardThemeKey, BoardTheme> = {
  whiteboard: {
    ar: "سبورة بيضاء",
    en: "Whiteboard",
    badge: "🖍️",
    bg1: "#fdfdfd",
    bg2: "#f1f5f9",
    ink: "#0f172a",
    inkSub: "#334155",
    accent: "#2563eb",
    highlight: "rgba(250, 204, 21, 0.45)",
    lineColor: "rgba(148, 163, 184, 0.16)",
    stickyBg: "#fef08a",
    stickyText: "#1e293b",
    isDark: false,
  },
  notebook: {
    ar: "دفتر مسطّر",
    en: "Notebook",
    badge: "📓",
    bg1: "#fffbeb",
    bg2: "#fef3c7",
    ink: "#1e293b",
    inkSub: "#475569",
    accent: "#dc2626",
    highlight: "rgba(251, 191, 36, 0.42)",
    lineColor: "rgba(59, 130, 246, 0.18)",
    stickyBg: "#fde68a",
    stickyText: "#0f172a",
    isDark: false,
  },
  chalkboard: {
    ar: "سبورة طباشير",
    en: "Chalkboard",
    badge: "🖤",
    bg1: "#14261f",
    bg2: "#0d1a15",
    ink: "#f8fafc",
    inkSub: "#cbd5e1",
    accent: "#facc15",
    highlight: "rgba(250, 204, 21, 0.25)",
    lineColor: "rgba(255, 255, 255, 0.06)",
    stickyBg: "#f59e0b",
    stickyText: "#0f172a",
    isDark: true,
  },
  blueprint: {
    ar: "مخطط هندسي",
    en: "Blueprint",
    badge: "📐",
    bg1: "#0c254f",
    bg2: "#081a38",
    ink: "#ffffff",
    inkSub: "#bae6fd",
    accent: "#38bdf8",
    highlight: "rgba(56, 189, 248, 0.28)",
    lineColor: "rgba(186, 230, 253, 0.14)",
    stickyBg: "#38bdf8",
    stickyText: "#082f49",
    isDark: true,
  },
  kraftPaper: {
    ar: "ورق كرافت (After Skool)",
    en: "Kraft Paper",
    badge: "📜",
    bg1: "#f3e5c8",
    bg2: "#e2cca2",
    ink: "#26170c",
    inkSub: "#5c4028",
    accent: "#b91c1c",
    highlight: "rgba(245, 158, 11, 0.36)",
    lineColor: "rgba(120, 82, 42, 0.14)",
    stickyBg: "#fef08a",
    stickyText: "#26170c",
    isDark: false,
  },
  neonGlass: {
    ar: "زجاج نيون (TED Lightboard)",
    en: "Neon Lightboard",
    badge: "🌌",
    bg1: "#070b1a",
    bg2: "#03050d",
    ink: "#f8fafc",
    inkSub: "#94a3b8",
    accent: "#38bdf8",
    highlight: "rgba(56, 189, 248, 0.28)",
    lineColor: "rgba(56, 189, 248, 0.12)",
    stickyBg: "#22d3ee",
    stickyText: "#020617",
    isDark: true,
  },
};

type WhiteboardScene = {
  id: string;
  doodle: DoodleKey;
  title: string;
  points: string[];
  callout: string;
  mood: WhiteboardMood;
  narration: string;
  durationSec: number;
  photoDataUrl?: string;
};

const DOODLE_CYCLE: DoodleKey[] = DOODLE_OPTIONS.map((d) => d.id);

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

function getSubtitleWindow(narration: string, localP: number): string {
  const words = (narration || "").trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "";
  const chunk = 8;
  const totalChunks = Math.max(1, Math.ceil(words.length / chunk));
  const idx = Math.min(totalChunks - 1, Math.floor(clamp01(localP) * totalChunks));
  return words.slice(idx * chunk, (idx + 1) * chunk).join(" ");
}

function chunkScript(raw: string, wordsPerScene: number): string[] {
  const clean = (raw || "").replace(/\r\n/g, "\n").trim();
  if (!clean) return [];
  const paras = clean.split(/\n+/).map((p) => p.trim()).filter(Boolean);
  const chunks: string[] = [];
  let buf: string[] = [];
  for (let p = 0; p < paras.length; p++) {
    const sents = paras[p].split(/(?<=[.!?؟،؛])\s+/).map((s) => s.trim()).filter(Boolean);
    for (let s = 0; s < sents.length; s++) {
      const ws = sents[s].split(/\s+/).filter(Boolean);
      if (buf.length > 0 && buf.length + ws.length > wordsPerScene + 12) {
        chunks.push(buf.join(" "));
        buf = [];
      }
      for (let w = 0; w < ws.length; w++) {
        buf.push(ws[w]);
        if (buf.length >= wordsPerScene + 18) {
          chunks.push(buf.join(" "));
          buf = [];
        }
      }
    }
    if (buf.length >= Math.round(wordsPerScene * 0.65)) {
      chunks.push(buf.join(" "));
      buf = [];
    }
  }
  if (buf.length > 0) {
    if (chunks.length > 0 && buf.length < 10) {
      chunks[chunks.length - 1] = `${chunks[chunks.length - 1]} ${buf.join(" ")}`;
    } else {
      chunks.push(buf.join(" "));
    }
  }
  return chunks;
}

function buildFallbackBoardScene(chunk: string, idx: number, isEn: boolean): WhiteboardScene {
  const words = chunk.split(/\s+/).filter(Boolean);
  const estDur = Math.max(5, Math.round(words.length / 2.3) + 1);
  return {
    id: `wb-${Date.now()}-${idx}`,
    doodle: detectExpressiveDoodleFromText(chunk, idx),
    title: words.slice(0, 5).join(" "),
    points: [
      words.slice(0, 7).join(" "),
      words.slice(7, 15).join(" ") || words.slice(0, 6).join(" "),
      words.slice(15, 22).join(" ") || words.slice(-6).join(" "),
    ].filter(Boolean),
    callout: isEn ? `Step #${idx + 1}` : `فكرة #${idx + 1}`,
    mood: (["idea", "focus", "success", "warning"] as WhiteboardMood[])[idx % 4],
    narration: chunk,
    durationSec: estDur,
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
        } else if (type === "mvhd" || type === "mdhd") {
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

// Procedural Realistic Marker Scribble SFX (ZERO MUSIC!)
function playMarkerScribbleSfx(ctx: BaseAudioContext, dest: AudioNode, when: number) {
  try {
    const dur = 0.52;
    const count = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, count, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < count; i++) {
      const t = i / count;
      const env = Math.sin(t * Math.PI) * (0.65 + 0.35 * Math.sin(t * 28));
      data[i] = (Math.random() * 2 - 1) * env * 0.35;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const flt = ctx.createBiquadFilter();
    flt.type = "bandpass";
    flt.frequency.setValueAtTime(1650, when);
    flt.Q.setValueAtTime(2.6, when);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, when);
    g.gain.linearRampToValueAtTime(0.16, when + 0.08);
    g.gain.exponentialRampToValueAtTime(0.001, when + dur);
    src.connect(flt);
    flt.connect(g);
    g.connect(dest);
    src.start(when);
    src.stop(when + dur + 0.03);
  } catch {
    // ignore
  }
}

type Props = {
  isEn: boolean;
  adLang: "ar" | "en";
};

export default function WhiteboardAnimationStudio({ isEn, adLang }: Props) {
  // V63: Direct PDF Lesson / Book Photo -> Ultra-Powerful Whiteboard Animation
  const [pdfLessonLoading, setPdfLessonLoading] = useState(false);
  const [pdfFromPage, setPdfFromPage] = useState("");
  const [pdfToPage, setPdfToPage] = useState("");
  const [pdfLessonMsg, setPdfLessonMsg] = useState("");

  const [scriptText, setScriptText] = useState(
    isEn
      ? "Most people think they lack time, when in reality they only lack clear focus. Every time you check a phone notification, your brain needs over 20 minutes to recover deep concentration.\n\nStart tomorrow by writing just ONE major priority on paper before opening any app. Small daily promises build unstoppable self-respect and compound into extraordinary results."
      : "أغلب الناس بتفتكر إن المشكلة في قلة الوقت، مع إن الحقيقة إن الوقت موجود بس التركيز هو اللي متشتت. كل مرة بتبص فيها في الموبايل، مخك بيحتاج أكتر من عشرين دقيقة عشان يرجع يركز تاني.\n\nابدأ من بكرة الصبح بإنك تكتب مهمة واحدة بس هي الأهم على ورقة قبل ما تفتح أي تطبيق. الخطوات الصغيرة المستمرة كل يوم هي اللي بتصنع فرق ضخم في حياتك."
  );
  const [wordsPerScene, setWordsPerScene] = useState(38);
  const [boardKey, setBoardKey] = useState<BoardThemeKey>("whiteboard");
  const [worldPreset, setWorldPreset] = useState<WorldChannelPresetV65>("dahih_aj");
  const [v75Flags, setV75Flags] = useState<V75AnimTitanFlags>(DEFAULT_V75_FLAGS);
  const [v87Config, setV87Config] = useState<AnimEmpireConfigV87>(DEFAULT_ANIM_EMPIRE_V87);
  const [ratio, setRatio] = useState<"16:9" | "9:16">("16:9");
  const [showHand, setShowHand] = useState(true);
  const [preferVectorDoodles, setPreferVectorDoodles] = useState(true);
  const [subtitlesOn, setSubtitlesOn] = useState(true);
  const [transitionStyle, setTransitionStyle] = useState<TransitionStyleKey>("auto");
  const [captionStyle, setCaptionStyle] = useState<CaptionStyleKey>("hormozi");
  const [boardLayout, setBoardLayout] = useState<BoardLayoutKey>("classic");
  const [showTalkingAvatar, setShowTalkingAvatar] = useState(true);
  const [showChapterBar, setShowChapterBar] = useState(true);
  const [generatingSceneArt, setGeneratingSceneArt] = useState(false);

  const generateAllWhiteboardArt = async () => {
    if (generatingSceneArt || scenes.length === 0) return;
    setGeneratingSceneArt(true);
    setPreferVectorDoodles(false);
    let doneCount = 0;
    let lastEngine = "";
    for (let i = 0; i < scenes.length; i++) {
      setExportMsg(
        isEn
          ? `🎨 AI Sketching scene ${i + 1} / ${scenes.length}...`
          : `🎨 الذكاء الاصطناعي يرسم المشهد ${i + 1} من ${scenes.length}...`
      );
      try {
        const res = await fetch("/api/scene-art", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: scenes[i].title,
            narration: scenes[i].narration,
            mode: "whiteboard",
            ratio,
          }),
        });
        const data = await res.json();
        if (res.ok && data?.dataUrl) {
          const url = String(data.dataUrl);
          getCachedImg(url);
          if (data?.engine) lastEngine = String(data.engine);
          setScenes((prev) => prev.map((s, idx) => (idx === i ? { ...s, photoDataUrl: url } : s)));
          doneCount++;
        }
      } catch {
        // continue next scene
      }
      if (i < scenes.length - 1) await waitMs(300);
    }
    setGeneratingSceneArt(false);
    setExportMsg(
      isEn
        ? `✅ AI Art ready for ${doneCount}/${scenes.length} scenes!${lastEngine ? ` (${lastEngine})` : ""}`
        : `✅ تم رسم ${doneCount} من ${scenes.length} مشهد بالذكاء الاصطناعي!${lastEngine ? ` (${lastEngine})` : ""}`
    );
  };
  const [channelHandle, setChannelHandle] = useState("@WamdaWai");

  useEffect(() => {
    const brain = loadBrandBrain();
    if (brain.handle) setChannelHandle(brain.handle);
    const pending = consumePendingStudioScript();
    if (pending) {
      setScriptText(pending.script);
      if (pending.handle) setChannelHandle(pending.handle);
    }
  }, []);

  const [scenes, setScenes] = useState<WhiteboardScene[]>(() => {
    const init = chunkScript(
      isEn
        ? "Most people think they lack time, when in reality they only lack clear focus.\n\nWrite ONE major priority on paper before opening any app tomorrow."
        : "أغلب الناس بتفتكر إن المشكلة في قلة الوقت، مع إن الحقيقة إن التركيز هو اللي متشتت.\n\nابدأ من بكرة الصبح بكتابة مهمة واحدة بس هي الأهم على ورقة قبل ما تفتح موبايلك.",
      38
    );
    return init.map((c, i) => buildFallbackBoardScene(c, i, isEn));
  });
  const [activeIdx, setActiveIdx] = useState(0);

  const [isPlaying, setIsPlaying] = useState(true);
  const [playSec, setPlaySec] = useState(0);
  const playSecRef = useRef(0);
  const lastRafRef = useRef(0);

  const [converting, setConverting] = useState(false);
  const [convertMsg, setConvertMsg] = useState("");

  // Zero-Music Audio Controls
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

  // Export state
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

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imgCacheRef = useRef<Record<string, HTMLImageElement>>({});

  const getCachedImg = (url?: string): HTMLImageElement | null => {
    if (!url) return null;
    if (imgCacheRef.current[url]) return imgCacheRef.current[url];
    if (typeof window === "undefined") return null;
    const im = new window.Image();
    if (url.indexOf("http") === 0) {
      im.crossOrigin = "anonymous";
    }
    im.src = url;
    imgCacheRef.current[url] = im;
    return im;
  };

  const scriptWordCount = scriptText.trim() ? scriptText.trim().split(/\s+/).length : 0;
  const estScriptSec = Math.round(scriptWordCount / 2.35);
  const estSceneCount = Math.max(1, Math.ceil(scriptWordCount / Math.max(18, wordsPerScene)));

  const getTotalDur = (list: WhiteboardScene[]) => {
    let s = 0;
    for (let i = 0; i < list.length; i++) s += Math.max(4, list[i].durationSec || 12);
    return Math.max(4, s);
  };
  const totalDur = getTotalDur(scenes);
  const safeIdx = Math.min(activeIdx, Math.max(0, scenes.length - 1));
  const currentScene = scenes[safeIdx] || scenes[0];

  const handleTxtUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") setScriptText(reader.result);
    };
    reader.readAsText(file, "utf-8");
  };


  const transformLessonTextToAnimationScript = async (rawLessonText: string, sourceTitle: string) => {
    let distilled = rawLessonText.trim();
    if (distilled.length > 10500) {
      const chunks = splitMegaBookIntoChunks(distilled, 9500);
      const parts: string[] = [];
      for (let i = 0; i < chunks.length; i++) {
        setPdfLessonMsg(`🧠 تحليل ${chunks[i].label} من الدرس...`);
        try {
          const cRes = await fetch("/api/docs-suite", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              mode: "chunkDistill",
              chunkText: chunks[i].text,
              chunkLabel: chunks[i].label,
              lang: isEn ? "en" : "ar",
            }),
          });
          const cJson = await cRes.json();
          if (cRes.ok && cJson?.summary) parts.push(String(cJson.summary));
        } catch {
          // continue
        }
      }
      if (parts.length > 0) distilled = parts.join("\n\n");
    }

    setPdfLessonMsg("🎬 الذكاء الاصطناعي يكتب سيناريو أنيميشن مشوّق ومبهر للدرس...");
    const res = await fetch("/api/docs-suite", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        mode: "pdfToAnimationScript",
        topic: `${sourceTitle ? `عنوان الدرس: ${sourceTitle}\n\n` : ""}${distilled}`,
        lang: isEn ? "en" : "ar",
      }),
    });
    const json = await res.json();
    const finalScript = String(json?.data?.script || "").trim() || distilled.slice(0, 4000);
    setScriptText(finalScript);
    setPdfLessonMsg("✅ تم تحويل الدرس لسيناريو أنيميشن خارق! اضغط زر التحويل تحت عشان يترسم فورًا.");
  };

  const handlePdfLessonUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPdfLessonLoading(true);
    setPdfLessonMsg("📖 جاري قراءة صفحات درس الـ PDF...");
    try {
      const fP = parseInt(pdfFromPage, 10) || 1;
      const tP = parseInt(pdfToPage, 10) || 0;
      const res = await extractMegaPdfPages(file, fP, tP, (done, tot) => {
        setPdfLessonMsg(`📖 جاري استخراج صفحة ${done} من ${tot} من الدرس...`);
      });
      if (!res.fullText.trim()) {
        throw new Error("ملف الـ PDF عبارة عن صور بدون نص — استخدم زر 📸 صوّر صفحات الدرس!");
      }
      await transformLessonTextToAnimationScript(res.fullText, file.name.replace(/\.pdf$/i, ""));
    } catch (err: unknown) {
      setPdfLessonMsg(`⚠️ ${err instanceof Error ? err.message : "تعذر قراءة ملف الـ PDF"}`);
    } finally {
      setPdfLessonLoading(false);
      e.target.value = "";
    }
  };

  const handleBookPhotoToAnimation = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setPdfLessonLoading(true);
    setPdfLessonMsg("📸 جاري قراءة صور صفحات الدرس بالذكاء الاصطناعي...");
    let collected = "";
    try {
      for (let i = 0; i < files.length; i++) {
        setPdfLessonMsg(`📸 قراءة صفحة ${i + 1} من ${files.length}...`);
        const { base64, mimeType } = await compressImageForOcr(files[i]);
        const res = await fetch("/api/docs-suite", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ mode: "ocrImage", imageBase64: base64, mimeType, lang: isEn ? "en" : "ar" }),
        });
        const json = await res.json();
        if (res.ok && json?.text) collected += String(json.text) + "\n\n";
      }
      if (!collected.trim()) throw new Error("لم يتم استخراج نص واضح من الصور");
      await transformLessonTextToAnimationScript(collected, "درس مصور من الكتاب");
    } catch (err: unknown) {
      setPdfLessonMsg(`⚠️ ${err instanceof Error ? err.message : "خطأ في قراءة الصور"}`);
    } finally {
      setPdfLessonLoading(false);
      e.target.value = "";
    }
  };

  const handleAudioUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadedAudioName(file.name);
    uploadedAudioBufRef.current = await file.arrayBuffer();
    setAudioMode("upload");
  };

  const handleScenePhotoUpload = (idx: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        getCachedImg(reader.result);
        setScenes((prev) => prev.map((s, i) => (i === idx ? { ...s, photoDataUrl: reader.result as string } : s)));
      }
    };
    reader.readAsDataURL(file);
  };

  // Convert script to AI Whiteboard Storyboard in batches of 8
  const convertToWhiteboard = async () => {
    const chunks = chunkScript(scriptText, wordsPerScene);
    if (chunks.length === 0) return;
    setConverting(true);
    const built: WhiteboardScene[] = [];
    const batchSize = 8;

    for (let start = 0; start < chunks.length; start += batchSize) {
      const batch = chunks.slice(start, start + batchSize);
      setConvertMsg(
        isEn
          ? `🖍️ Sketching scenes ${start + 1}–${start + batch.length} of ${chunks.length}...`
          : `🖍️ الذكاء الاصطناعي يرسم مشاهد السبورة ${start + 1} إلى ${start + batch.length} من ${chunks.length}...`
      );
      try {
        const res = await fetch("/api/whiteboard-script", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ chunks: batch, adLang, boardStyle: boardKey }),
        });
        const data = await res.json();
        if (res.ok && Array.isArray(data.scenes) && data.scenes.length > 0) {
          for (let j = 0; j < batch.length; j++) {
            const gIdx = start + j;
            const ai = data.scenes[j] || {};
            const words = batch[j].split(/\s+/).filter(Boolean).length;
            const estDur = Math.max(5, Math.round(words / 2.3) + 1);
            const doodle: DoodleKey =
              ai.doodle && DOODLE_CYCLE.indexOf(ai.doodle) !== -1
                ? (ai.doodle as DoodleKey)
                : detectExpressiveDoodleFromText(batch[j], gIdx);
            const mood: WhiteboardMood =
              ai.mood && ["idea", "warning", "success", "focus"].indexOf(ai.mood) !== -1
                ? (ai.mood as WhiteboardMood)
                : "idea";
            built.push({
              id: `wb-${Date.now()}-${gIdx}`,
              doodle,
              title: String(ai.title || batch[j].split(/\s+/).slice(0, 5).join(" ")),
              points:
                Array.isArray(ai.points) && ai.points.length > 0
                  ? ai.points.slice(0, 3).map((p: unknown) => String(p))
                  : [batch[j].split(/\s+/).slice(0, 7).join(" ")],
              callout: String(ai.callout || (isEn ? `Key #${gIdx + 1}` : `قاعدة #${gIdx + 1}`)),
              mood,
              narration: batch[j],
              durationSec: estDur,
            });
          }
        } else {
          for (let j = 0; j < batch.length; j++) built.push(buildFallbackBoardScene(batch[j], start + j, isEn));
        }
      } catch {
        for (let j = 0; j < batch.length; j++) built.push(buildFallbackBoardScene(batch[j], start + j, isEn));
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
        ? `✅ Ready! ${built.length} Hand-Drawn Whiteboard scenes (~${formatClock(getTotalDur(built))})`
        : `✅ تم تحويل الاسكربت إلى ${built.length} مشهد أنيميشن بورد مرسوم باليد (~${formatClock(getTotalDur(built))})!`
    );
  };

  // Core 60fps Hand-Drawn Whiteboard Renderer
  const renderWhiteboardFrame = (
    ctx: CanvasRenderingContext2D,
    W: number,
    H: number,
    globalSec: number,
    list: WhiteboardScene[]
  ) => {
    const th = BOARD_THEMES[boardKey] || BOARD_THEMES.whiteboard;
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
    const exitAlpha = localT > sDur - 0.35 ? clamp01((sDur - localT) / 0.35) : 1;
    const isWide = W >= H;
    const isRtl = /[\u0600-\u06FF]/.test((sc.title || "") + (sc.narration || ""));

    const moodAccent =
      sc.mood === "warning"
        ? "#ef4444"
        : sc.mood === "success"
        ? "#10b981"
        : sc.mood === "focus"
        ? "#2563eb"
        : th.accent;

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.save();
    ctx.clearRect(0, 0, W, H);

    // 1. Authentic Board Surface
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, th.bg1);
    bg.addColorStop(1, th.bg2);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Board subtle texture / notebook lines / blueprint grid
    ctx.strokeStyle = th.lineColor;
    ctx.lineWidth = 1.2;
    if (boardKey === "notebook") {
      for (let y = 64; y < H; y += 44) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(W, y);
        ctx.stroke();
      }
      // Red notebook margin line
      ctx.strokeStyle = "rgba(239, 68, 68, 0.28)";
      ctx.lineWidth = 2;
      const mx = isRtl ? W - 86 : 86;
      ctx.beginPath();
      ctx.moveTo(mx, 0);
      ctx.lineTo(mx, H);
      ctx.stroke();
    } else if (boardKey === "kraftPaper") {
      // Subtle warm vintage dot-grid for After Skool craft feel
      ctx.fillStyle = th.lineColor;
      for (let x = 36; x < W; x += 56) {
        for (let y = 36; y < H; y += 56) {
          ctx.beginPath();
          ctx.arc(x, y, 1.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else if (boardKey === "blueprint" || boardKey === "whiteboard" || boardKey === "neonGlass") {
      const step = boardKey === "blueprint" ? 48 : boardKey === "neonGlass" ? 56 : 72;
      for (let x = 0; x < W; x += step) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, H);
        ctx.stroke();
      }
      for (let y = 0; y < H; y += step) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(W, y);
        ctx.stroke();
      }
    }

    // Subtle wooden/metal whiteboard outer border frame + V56 Studio Desk-Lamp & Living Ink Sparks
    ctx.strokeStyle = th.isDark ? "rgba(255,255,255,0.12)" : "rgba(15,23,42,0.12)";
    ctx.lineWidth = 10;
    ctx.strokeRect(5, 5, W - 10, H - 10);
    drawUltraStudioAtmosphere(ctx, W, H, globalSec, moodAccent, th.isDark, boardKey === "neonGlass");
    if (v75Flags.cameraRig) {
      applyCinemaCameraRigV75(ctx, W, H, localT, sDur, sIdx, `${sc.title || ""} ${sc.narration || ""}`);
    }
    drawWorldClassAtmosphereV65(ctx, W, H, globalSec, localT, worldPreset, moodAccent, th.highlight || "#38bdf8", th.isDark);
    if (v87Config.worldBg !== "auto") {
      drawAnimWorldBgV87(ctx, W, H, globalSec, v87Config.worldBg, moodAccent, th.highlight || "#38bdf8", !th.isDark);
    }
    if (v75Flags.parallaxDepth) {
      drawParallaxDepthLayerV75(ctx, W, H, globalSec, moodAccent, th.highlight || "#38bdf8", th.isDark);
    }

    // 2. Top Progress Bar + Channel Handle (Reels 9:16 Safe-Zone Margins!)
    const padX = Math.round(W * (isWide ? 0.05 : 0.075));
    const topY = Math.round(H * (isWide ? 0.036 : 0.058));
    drawRoundRect(ctx, padX, topY, W - padX * 2, 6, 3);
    ctx.fillStyle = th.isDark ? "rgba(255,255,255,0.15)" : "rgba(15,23,42,0.12)";
    ctx.fill();
    drawRoundRect(ctx, padX, topY, Math.max(8, (W - padX * 2) * clamp01(wrapped / tot)), 6, 3);
    ctx.fillStyle = moodAccent;
    ctx.fill();

    ctx.font = `800 ${Math.round(Math.min(W, H) * 0.025)}px "Cairo", "Inter", sans-serif`;
    ctx.fillStyle = th.inkSub;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(channelHandle.slice(0, 24), padX, topY + 26);
    ctx.textAlign = "right";
    ctx.fillText(`${sIdx + 1} / ${list.length}`, W - padX, topY + 26);
    drawLiveVoiceWaveform(ctx, W / 2, topY + 26, moodAccent, globalSec, th.isDark);

    ctx.save();
    ctx.globalAlpha = exitAlpha;
    applyCinemaCamera(ctx, W, H, localT, sDur, sIdx);
    applyCinematicTransition(ctx, W, H, localT, sIdx, transitionStyle, moodAccent);

    // V56: Kinetic Scene Number Stamp (01, 02, 03...) + 6 Dynamic Whiteboard Layouts
    drawSceneNumberStamp(ctx, W, H, sIdx, localT, moodAccent, th.isDark);
    const activeLayout: BoardLayoutKey =
      boardLayout === "auto"
        ? BOARD_LAYOUT_CYCLE[sIdx % BOARD_LAYOUT_CYCLE.length]
        : boardLayout;
    const pinnedImgPre = getCachedImg(sc.photoDataUrl);
    const hasPinnedImg = Boolean(
      pinnedImgPre && pinnedImgPre.complete && pinnedImgPre.naturalWidth > 0
    );
    const useSpecialLayout =
      activeLayout !== "classic" && (!hasPinnedImg || boardLayout !== "auto");
    const handledSpecial = useSpecialLayout
      ? drawSpecialWhiteboardLayoutV56(
          ctx,
          W,
          H,
          activeLayout,
          sc.title || "",
          sc.points || [],
          sc.callout || "",
          localT,
          globalSec,
          moodAccent,
          th.ink,
          th.inkSub,
          th.highlight,
          th.isDark,
          boardKey === "neonGlass"
        )
      : false;

    if (!handledSpecial) {
    // 3. Animated Drawing Phases inside Scene
    // Phase A (0.0 -> 2.1s): Progressive Hand-Drawn Doodle
    // Phase B (1.6 -> 3.0s): Highlighter Sweep + Hand-Written Title
    // Phase C (2.6 -> 5.8s): Sketchy Bullet Points Reveal + Sticky Note Callout
    const doodleP = clamp01(localT / 2.2);
    const titleP = clamp01((localT - 1.4) / 1.1);
    const stickyP = clamp01((localT - 2.2) / 0.7);

    let handX = 0;
    let handY = 0;
    let handActive = false;

    // Layout Regions (16:9 side-by-side sketch + notes; 9:16 top sketch + bottom notes)
    const doodleCx = isWide ? (isRtl ? W * 0.25 : W * 0.75) : W * 0.5;
    const doodleCy = isWide ? H * 0.48 : H * 0.3;
    const doodleSize = Math.round(Math.min(W, H) * (isWide ? 0.44 : 0.36));

    // V43: Studio Watercolor Aura + Sketchy Double Ring + Living Sparkles + Curved Arrow
    const arrowTargetX = isWide ? (isRtl ? W * 0.49 : W * 0.51) : W * 0.5;
    const arrowTargetY = isWide ? H * 0.28 : H * 0.49;
    drawWhiteboardStudioAura(
      ctx,
      doodleCx,
      doodleCy,
      doodleSize,
      doodleP,
      moodAccent,
      th.ink,
      globalSec,
      th.isDark,
      arrowTargetX,
      arrowTargetY,
      isWide
    );

    // Optional AI Art / Pinned Polaroid Photo with V56 Progressive Pen-Reveal + Watercolor Wash!
    const pinnedImg = pinnedImgPre;
    if (!preferVectorDoodles && pinnedImg && pinnedImg.complete && pinnedImg.naturalWidth > 0) {
      const artRes = drawAiArtWithPenReveal(
        ctx,
        pinnedImg,
        doodleCx,
        doodleCy,
        doodleSize,
        doodleP,
        moodAccent,
        globalSec
      );
      if (artRes.active) {
        handX = artRes.handX;
        handY = artRes.handY;
        handActive = true;
      }
    } else {
      const dRes = drawProgressiveDoodle(
        ctx,
        sc.doodle,
        doodleCx,
        doodleCy,
        doodleSize,
        doodleP,
        th.ink,
        moodAccent
      );
      if (dRes.isDrawing) {
        handX = dRes.tipX;
        handY = dRes.tipY;
        handActive = true;
      }
    }

    // Text Column Area
    const textX = isWide ? (isRtl ? W * 0.47 : padX) : padX;
    const textW = isWide ? W * 0.48 : W - padX * 2;
    const textTop = isWide ? Math.round(H * 0.18) : Math.round(H * 0.51);

    // 4. Highlighter Marker Sweep + Title
    if (titleP > 0.02) {
      const titleFont = Math.round(Math.min(W, H) * (isWide ? 0.054 : 0.056));
      ctx.font = `900 ${titleFont}px "Cairo", "Inter", sans-serif`;
      ctx.direction = isRtl ? "rtl" : "ltr";
      const tLines = wrapLines(ctx, sc.title, textW * 0.94, 2);

      // Highlighter sweep bar behind line 1
      const hlW = Math.min(textW, ctx.measureText(tLines[0] || "").width + 36) * titleP;
      const hlX = isRtl ? textX + textW - hlW : textX;
      ctx.fillStyle = th.highlight;
      drawRoundRect(ctx, hlX, textTop + 6, hlW, titleFont * 1.1, 8);
      ctx.fill();

      // Clip reveal for marker writing effect
      ctx.save();
      const revW = textW * titleP;
      ctx.beginPath();
      ctx.rect(isRtl ? textX + textW - revW : textX, textTop - 16, revW, titleFont * 2.8);
      ctx.clip();
      ctx.fillStyle = th.ink;
      ctx.textAlign = isRtl ? "right" : "left";
      ctx.textBaseline = "top";
      for (let i = 0; i < tLines.length; i++) {
        ctx.fillText(tLines[i], isRtl ? textX + textW - 10 : textX + 10, textTop + i * (titleFont * 1.28));
      }
      ctx.restore();

      // Hand-drawn wavy underline
      const uY = textTop + tLines.length * (titleFont * 1.28) + 8;
      ctx.strokeStyle = moodAccent;
      ctx.lineWidth = 4;
      ctx.lineCap = "round";
      ctx.beginPath();
      const uStart = isRtl ? textX + textW : textX;
      const uEnd = isRtl ? textX + textW - textW * 0.72 * titleP : textX + textW * 0.72 * titleP;
      ctx.moveTo(uStart, uY);
      ctx.quadraticCurveTo((uStart + uEnd) / 2, uY + 7, uEnd, uY - 2);
      ctx.stroke();

      if (!handActive && titleP < 0.98) {
        handX = uEnd;
        handY = uY;
        handActive = true;
      }
    }

    // 5. Sketchy Bullet Points Reveal
    const pts = sc.points && sc.points.length > 0 ? sc.points : [sc.title];
    const ptsTop = textTop + Math.round(Math.min(W, H) * (isWide ? 0.19 : 0.16));
    const ptFont = Math.round(Math.min(W, H) * (isWide ? 0.035 : 0.036));
    const rowGap = Math.round(ptFont * 2.15);

    for (let i = 0; i < Math.min(3, pts.length); i++) {
      const bp = clamp01((localT - 2.3 - i * 0.85) / 0.8);
      if (bp <= 0.02) continue;
      const ry = ptsTop + i * rowGap;

      // Hand-drawn checkbox / checkmark
      const boxX = isRtl ? textX + textW - 28 : textX + 4;
      ctx.strokeStyle = moodAccent;
      ctx.lineWidth = 3.5;
      drawRoundRect(ctx, boxX, ry - 12, 24, 24, 6);
      ctx.stroke();

      if (bp > 0.35) {
        ctx.beginPath();
        ctx.moveTo(boxX + 5, ry);
        ctx.lineTo(boxX + 11, ry + 7);
        ctx.lineTo(boxX + 21, ry - 7);
        ctx.stroke();
      }

      // Reveal text left-to-right / right-to-left
      ctx.save();
      const revealW = (textW - 44) * bp;
      const clipX = isRtl ? textX + textW - 40 - revealW : textX + 40;
      ctx.beginPath();
      ctx.rect(clipX, ry - ptFont, revealW + 4, ptFont * 2.2);
      ctx.clip();
      ctx.font = `800 ${ptFont}px "Cairo", "Inter", sans-serif`;
      ctx.direction = isRtl ? "rtl" : "ltr";
      ctx.fillStyle = th.ink;
      ctx.textAlign = isRtl ? "right" : "left";
      ctx.textBaseline = "middle";
      ctx.fillText(pts[i].slice(0, 52), isRtl ? textX + textW - 40 : textX + 40, ry);
      ctx.restore();

      if (!handActive && bp < 0.98) {
        handX = isRtl ? textX + textW - 40 - revealW : textX + 40 + revealW;
        handY = ry + 4;
        handActive = true;
      }
    }

    // 6. Sticky Note Callout Badge
    if (stickyP > 0.02 && (sc.callout || "").trim()) {
      const sw = Math.min(270, Math.round(W * 0.25));
      const sh = 58;
      const sx = doodleCx - sw / 2;
      const sy = doodleCy + doodleSize * 0.54;
      ctx.save();
      ctx.globalAlpha = stickyP * exitAlpha;
      ctx.translate(sx + sw / 2, sy + sh / 2);
      ctx.rotate(isRtl ? 0.03 : -0.03);
      ctx.shadowColor = "rgba(0,0,0,0.2)";
      ctx.shadowBlur = 14;
      ctx.fillStyle = th.stickyBg;
      drawRoundRect(ctx, -sw / 2, -sh / 2, sw, sh, 10);
      ctx.fill();
      ctx.shadowColor = "transparent";
      ctx.font = `900 ${Math.round(Math.min(W, H) * 0.03)}px "Cairo", "Inter", sans-serif`;
      ctx.fillStyle = th.stickyText;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(sc.callout.slice(0, 24), 0, 2);
      ctx.restore();
    }

    // 7. Animated Marker Hand tracing active stroke!
    if (showHand && handActive) {
      drawMarkerHand(ctx, handX, handY, Math.min(W, H) / 760, moodAccent, globalSec);
    }
    } // end if (!handledSpecial)

    ctx.restore(); // end exitAlpha

    // 8. Studio Vignette + Viral Karaoke Word-Highlight Subtitles (Reels Safe-Zone)
    drawStudioVignette(ctx, W, H, th.isDark);
    try {
      if (showTalkingAvatar) {
        drawTalkingCharacterV51(ctx, W, H, localT, sDur, sc.narration || "", moodAccent, !th.isDark);
      }
      if (v87Config.whiteboardHost !== "none") {
        const hostSize = Math.round(Math.min(W, H) * (isWide ? 0.23 : 0.22));
        const hostX = isRtl ? Math.round(W * 0.14) : Math.round(W * 0.86);
        const hostY = H - (subtitlesOn ? Math.round(H * 0.24) : Math.round(H * 0.14));
        const ent87 = getCharacterEntranceV87(localT, v87Config.springEntrance);
        const wbPose = detectEmotionPoseV75(`${sc.title || ""} ${sc.narration || ""}`, "explaining");
        ctx.save();
        ctx.globalAlpha = ent87.alpha;
        ctx.translate(hostX, hostY + ent87.offsetY);
        ctx.scale(ent87.scaleX, ent87.scaleY);
        drawAnimatedCharacter(ctx, 0, 0, hostSize, v87Config.whiteboardHost, wbPose, globalSec, moodAccent, th.highlight || "#38bdf8");
        ctx.restore();
        if (v87Config.speechBubbles) {
          drawSpeechBubbleV87(ctx, W, H, localT, sDur, `${sc.title || ""} ${sc.narration || ""}`, v87Config.artStyle, isRtl, hostX, hostY - hostSize * 0.68);
        }
      } else if (v87Config.speechBubbles) {
        drawSpeechBubbleV87(ctx, W, H, localT, sDur, `${sc.title || ""} ${sc.narration || ""}`, v87Config.artStyle, isRtl);
      }
      if (subtitlesOn && (sc.narration || "").trim()) {
        if (v75Flags.wordPopCaptions) {
          drawKineticWordCaptionsV75(ctx, sc.narration || "", localT, sDur, W, H, moodAccent, isRtl);
        } else if (captionStyle === "hormozi" || captionStyle === "highlighter" || captionStyle === "cinema") {
          drawStyledSubtitlesV51(ctx, W, H, sc.narration || "", localT, sDur, moodAccent, captionStyle, !th.isDark);
        } else {
          drawKaraokeSubtitles(ctx, sc.narration || "", localP, W, H, moodAccent, isRtl, isWide);
        }
      }
      if (showChapterBar) {
        const durs: number[] = [];
        for (let d = 0; d < list.length; d++) durs.push(Math.max(4, list[d].durationSec || 12));
        drawChapterProgressBar(ctx, W, H, globalSec, durs, sIdx, sc.title || "", moodAccent, !th.isDark);
      }
      drawLiveStatWidgetV65(ctx, W, H, localT, `${sc.title || ""} ${sc.narration || ""}`, moodAccent, th.isDark, isRtl);
      drawBroadcastLowerThirdV65(ctx, W, H, localT, sDur, sIdx, list.length, sc.title || "", worldPreset, moodAccent, th.isDark, isRtl);
      if (v75Flags.kineticInfographic) {
        drawKineticInfographicOverlayV75(ctx, W, H, localT, `${sc.title || ""} ${sc.narration || ""}`, moodAccent, th.highlight || "#38bdf8", th.isDark, isRtl);
      }
      drawAnimCinemaFxV87(ctx, W, H, globalSec, localT, v87Config, moodAccent, th.highlight || "#38bdf8", `${sc.title || ""} ${sc.narration || ""}`);
      drawWorldClassTransitionOverlayV65(ctx, W, H, localT, sIdx, worldPreset, moodAccent, th.highlight || "#38bdf8");
      if (v75Flags.cameraRig) {
        drawCinemaTransitionV75(ctx, W, H, localT, sIdx, moodAccent);
        drawAnimTransitionV87(ctx, W, H, localT, v87Config.transition, moodAccent, th.highlight || "#38bdf8");
      }
      drawTransitionFlashOverlay(ctx, W, H, localT, sIdx, transitionStyle, moodAccent);
      drawViralFreeWatermarkV58(ctx, W, H, globalSec, !th.isDark);
    } catch {
      // Never allow an overlay error to blank the canvas
    }

    ctx.restore();
  };

  // Live 60fps Canvas Loop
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
            renderWhiteboardFrame(ctx, W, H, playSecRef.current, scenes);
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

  const jumpToScene = (idx: number) => {
    setActiveIdx(idx);
    let acc = 0;
    for (let i = 0; i < idx && i < scenes.length; i++) acc += Math.max(4, scenes[i].durationSec || 12);
    playSecRef.current = acc + 0.1;
    setPlaySec(playSecRef.current);
  };

  const copyTimestamps = () => {
    let acc = 0;
    const lines: string[] = [];
    for (let i = 0; i < scenes.length; i++) {
      lines.push(`${formatClock(acc)} - ${scenes[i].title}`);
      acc += Math.max(4, scenes[i].durationSec || 12);
    }
    navigator.clipboard?.writeText(lines.join("\n"));
    setTimestampsCopied(true);
  };

  const handleTestSceneVoice = async () => {
    if (!currentScene || testingVoice) return;
    setTestingVoice(true);
    setExportMsg(isEn ? "🔊 Generating voice preview..." : "🔊 جاري تشغيل صوت المشهد الحالي...");
    const res = await previewSceneVoice(
      currentScene.narration,
      voVoice,
      isEn ? "warm engaging YouTube whiteboard explainer narrator" : "راوي يوتيوب أنيميشن بورد واضح ومشوّق"
    );
    setTestingVoice(false);
    setExportMsg(
      res.ok
        ? isEn
          ? `✅ Voice playing (${res.durationSec?.toFixed(1)}s)${formatEngineBadge(res.engine)}`
          : `✅ الصوت شغال تمام (${res.durationSec?.toFixed(1)} ثانية)${formatEngineBadge(res.engine)}`
        : isEn
        ? "⚠️ Voice server busy — try again in 3 seconds."
        : "⚠️ سيرفر الصوت مشغول لحظة — جرّب تاني بعد 3 ثواني."
    );
  };

  // EXPORT WHITEBOARD ANIMATION MP4 — V40 HARDWARE AUDIO-CLOCK LOCKED SYNC (ZERO DRIFT, ZERO MUSIC!)
  const exportWhiteboardVideo = async () => {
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

      const syncedList: WhiteboardScene[] = [];
      const voiceClips: ScheduledVoiceClip[] = [];
      const sfxOffsets: number[] = [];
      let totalExportDur = 0;
      let voicedCount = 0;

      if (audioMode === "upload" && uploadedAudioBufRef.current) {
        setExportMsg(isEn ? "Syncing whiteboard scenes to your voiceover..." : "جاري مزامنة مشاهد السبورة بدقة مع ملف صوتك...");
        const decoded = await audioCtx.decodeAudioData(uploadedAudioBufRef.current.slice(0));
        totalExportDur = Math.max(4, decoded.duration + 0.3);
        const totalWords = targetScenes.reduce((acc, s) => acc + Math.max(1, s.narration.split(/\s+/).length), 0);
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
          let dur = Math.max(4.5, sc.durationSec || 12);

          if (audioMode === "ai" && (sc.narration || "").trim()) {
            setExportMsg(
              isEn
                ? `🎙️ Generating voice ${i + 1} / ${targetScenes.length} (auto-retry enabled)...`
                : `🎙️ جاري توليد صوت المشهد ${i + 1} من ${targetScenes.length} (مع ضمان عدم الانقطاع)...`
            );
            setExportProgress(Math.round(4 + (i / targetScenes.length) * 40));
            const dec = await fetchSceneVoiceBuffer(
              (sc.narration || "").trim(),
              voVoice,
              isEn ? "warm engaging YouTube whiteboard explainer narrator" : "راوي يوتيوب أنيميشن بورد واضح ومشوّق",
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
                isEn ? "warm engaging YouTube whiteboard explainer narrator" : "راوي يوتيوب أنيميشن بورد واضح ومشوّق",
                audioCtx
              );
            }
            if (finalDec) {
              voicedCount++;
              dur = Math.max(1.8, Number((finalDec.duration + 0.18).toFixed(2)));
              voiceClips.push({ buf: finalDec, startSec: cursor + 0.05 });
            }
            if (i < targetScenes.length - 1) await waitMs(450);
          }
          sfxOffsets.push(cursor + 0.04);
          syncedList.push({ ...sc, durationSec: dur });
          cursor += dur;
        }
        totalExportDur = Math.max(4, cursor + 0.25);
      }

      if (syncedList.length === 0) throw new Error("No scenes");

      // Re-resume AudioContext right before recording (crucial on Android Chrome after long fetch!)
      if (audioCtx.state === "suspended") {
        await audioCtx.resume();
      }

      setExportMsg(
        isEn
          ? `🖍️ Recording perfectly synced Whiteboard (${formatClock(totalExportDur)} • ${voicedCount}/${syncedList.length} voiced)...`
          : `🖍️ جاري تسجيل الفيديو بتزامن صوتي 100% (${formatClock(totalExportDur)} • صوت ${voicedCount}/${syncedList.length} مشهد)...`
      );

      const W = ratio === "16:9" ? 1280 : 720;
      const H = ratio === "16:9" ? 720 : 1280;
      const outCv = document.createElement("canvas");
      outCv.width = W;
      outCv.height = H;
      const ctx = outCv.getContext("2d");
      if (!ctx) throw new Error("Canvas error");

      // Pre-render Frame 0 so video stream starts clean
      renderWhiteboardFrame(ctx, W, H, 0, syncedList);

      // V42: Standard Non-Fragmented Fast-Start ISO MP4 (100% Facebook Reels / Instagram / TikTok / YouTube compatible!)
      const fastStd = await exportStandardMp4WithWebCodecs({
        canvas: outCv,
        width: W,
        height: H,
        fps: 25,
        totalDurSec: totalExportDur,
        renderFrame: (t) => renderWhiteboardFrame(ctx, W, H, t, syncedList),
        voiceClips,
        sfxOffsets,
        sfxEnabled,
        playSfx: playMarkerScribbleSfx,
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
            : `✅ فيديو MP4 قياسي جاهز لريلز فيسبوك ويوتيوب 100% (${formatClock(fastStd.durationSec)} — بدون موسيقى)!`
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

      // START RECORDER FIRST, THEN LOCK AUDIO ZERO & SCHEDULE ALL CLIPS + SFX TO EXACT HARDWARE CLOCK!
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
          playMarkerScribbleSfx(audioCtx, dest, audioZero + sfxOffsets[i]);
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
          renderWhiteboardFrame(ctx, W, H, Math.min(el, totalExportDur - 0.02), syncedList);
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
            ? `⚠️ Exported (${formatClock(finalDur)}) — voiced ${voicedCount}/${syncedList.length} scenes. Retry missing scenes if needed.`
            : `⚠️ تم التصدير (${formatClock(finalDur)}) بصوت ${voicedCount} من ${syncedList.length} مشاهد — لو في مشهد صامت أعد التصدير بعد دقيقة.`
          : isEn
          ? `✅ Perfectly Synced Whiteboard Ready (${formatClock(finalDur)} • ${voicedCount}/${syncedList.length} voiced, Zero Music)!`
          : `✅ فيديو الأنيميشن بورد جاهز بتزامن صوتي مضبوط 100% (${formatClock(finalDur)} — بدون موسيقى)!`
      );
    } catch (err: unknown) {
      setExportMsg(
        isEn
          ? `Export error: ${err instanceof Error ? err.message : ""}`
          : `حدث خطأ في التصدير: ${err instanceof Error ? err.message : "جرب تقسيم المشاهد"}`
      );
    } finally {
      if (stopKeepAlive) stopKeepAlive();
      if (audioCtx) audioCtx.close().catch(() => {});
      setExporting(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* HEADER + SCRIPT INPUT */}
      <div className="rounded-3xl bg-gradient-to-br from-amber-950/75 via-[#0d111d] to-sky-950/75 border border-amber-400/35 p-4 shadow-2xl space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-black bg-amber-400/20 text-amber-200 border border-amber-400/40 mb-1">
              🖍️ WHITEBOARD 3.0 PRO • رسم باليد + PDF
            </span>
            <h2 className="text-lg font-black text-white">
              {isEn ? "Script → Hand-Drawn Whiteboard Video" : "حوّل أي اسكربت لفيديو أنيميشن بورد بالرسم اليدوي"}
            </h2>
            <p className="text-xs text-white/65">
              {isEn
                ? "Paste any script -> Watch a live hand sketch doodles, highlighter notes & voiceover (Zero Music)!"
                : "الصق اسكربت الحلقة وهيحوله لسبورة بيضاء بتترسم باليد خطوة بخطوة مع رسومات توضيحية، هايلايتر، وصوت راوي بشري بدون موسيقى."}
            </p>
          </div>
          <label className="shrink-0 px-2.5 py-2 rounded-xl bg-white/10 border border-white/15 text-[10px] font-black text-white cursor-pointer">
            <span>📄 {isEn ? "Import .TXT" : "استيراد .TXT"}</span>
            <input type="file" accept=".txt,text/plain" onChange={handleTxtUpload} className="hidden" />
          </label>
        </div>

        <WhiteboardProEngine30
          isEn={isEn}
          scriptText={scriptText}
          boardKey={boardKey}
          ratio={ratio}
          onApplyStarter={(st) => {
            setBoardKey(st.board);
            setRatio(st.ratio);
            setScriptText(isEn ? st.scriptEn : st.scriptAr);
          }}
          onUpdateScript={(next) => setScriptText(next)}
        />

        {/* V63 DIRECT PDF LESSON / BOOK PHOTO -> ULTRA ANIMATION */}
        <div className="rounded-2xl bg-black/40 border border-amber-400/40 p-3 space-y-2">
          <div className="text-[11px] font-black text-amber-300">
            📚 حوّل أي درس PDF (حتى 500 صفحة) أو صور كتاب إلى فيديو أنيميشن مشوّق فورًا!
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            <label className="cursor-pointer rounded-xl bg-gradient-to-r from-amber-500/25 to-orange-500/25 border border-amber-400/50 py-2 px-2 text-center text-[11px] font-black text-amber-100">
              {pdfLessonLoading ? "⏳ جاري التحويل..." : "📄 ارفع درس PDF للأنيميشن"}
              <input
                type="file"
                accept=".pdf,application/pdf"
                onChange={handlePdfLessonUpload}
                disabled={pdfLessonLoading}
                className="hidden"
              />
            </label>
            <label className="cursor-pointer rounded-xl bg-gradient-to-r from-sky-500/25 to-indigo-500/25 border border-sky-400/50 py-2 px-2 text-center text-[11px] font-black text-sky-100">
              {pdfLessonLoading ? "⏳ جاري القراءة..." : "📸 صوّر صفحات الدرس (AI)"}
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleBookPhotoToAnimation}
                disabled={pdfLessonLoading}
                className="hidden"
              />
            </label>
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            <input
              type="number"
              min={1}
              value={pdfFromPage}
              onChange={(e) => setPdfFromPage(e.target.value)}
              placeholder="من صفحة (اختياري)"
              className="rounded-lg bg-black/45 border border-white/15 px-2.5 py-1.5 text-[10px] text-white"
            />
            <input
              type="number"
              min={1}
              value={pdfToPage}
              onChange={(e) => setPdfToPage(e.target.value)}
              placeholder="إلى صفحة (اختياري)"
              className="rounded-lg bg-black/45 border border-white/15 px-2.5 py-1.5 text-[10px] text-white"
            />
          </div>
          {pdfLessonMsg && (
            <div className="rounded-xl bg-amber-950/60 border border-amber-400/35 px-2.5 py-1.5 text-[11px] font-bold text-amber-100">
              {pdfLessonMsg}
            </div>
          )}
        </div>

        <textarea
          rows={5}
          value={scriptText}
          onChange={(e) => setScriptText(e.target.value)}
          placeholder={isEn ? "Paste your YouTube script here..." : "الصق اسكربت الفيديو هنا (أي مدة من دقيقتين حتى 30 دقيقة)..."}
          className="w-full rounded-2xl bg-black/45 border border-white/15 p-3 text-xs text-white leading-relaxed placeholder-white/40 focus:outline-none focus:border-amber-400"
        />

        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="rounded-xl bg-black/35 border border-white/10 p-2">
            <div className="text-[10px] text-white/55">{isEn ? "Words" : "الكلمات"}</div>
            <div className="text-sm font-black text-white">{scriptWordCount}</div>
          </div>
          <div className="rounded-xl bg-black/35 border border-amber-400/30 p-2">
            <div className="text-[10px] text-amber-300">{isEn ? "Est. Duration" : "المدة المتوقعة"}</div>
            <div className="text-sm font-black text-amber-200">{formatClock(estScriptSec)}</div>
          </div>
          <div className="rounded-xl bg-black/35 border border-sky-400/30 p-2">
            <div className="text-[10px] text-sky-300">{isEn ? "Board Scenes" : "مشاهد السبورة"}</div>
            <div className="text-sm font-black text-sky-200">{estSceneCount}</div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-1.5">
          {[
            { w: 28, ar: "⚡ رسم سريع", en: "⚡ Fast Sketch" },
            { w: 38, ar: "🎯 يوتيوب متوازن", en: "🎯 Balanced" },
            { w: 56, ar: "📖 شرح عميق", en: "📖 Deep Explain" },
          ].map((p) => (
            <button
              key={p.w}
              type="button"
              onClick={() => setWordsPerScene(p.w)}
              className={`py-1.5 rounded-xl text-[10px] font-black border ${
                wordsPerScene === p.w
                  ? "bg-amber-500/30 border-amber-400 text-white"
                  : "bg-white/5 border-white/10 text-white/65"
              }`}
            >
              {isEn ? p.en : p.ar}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={convertToWhiteboard}
          disabled={converting || scriptWordCount < 3}
          className="w-full py-3 rounded-2xl bg-gradient-to-r from-amber-500 via-orange-500 to-sky-500 text-white font-black text-xs shadow-xl active:scale-[0.98] disabled:opacity-50"
        >
          {converting
            ? convertMsg || "..."
            : isEn
            ? `🖍️ Convert Script Into ${estSceneCount} Hand-Drawn Whiteboard Scenes`
            : `🖍️ تحويل الاسكربت إلى ${estSceneCount} مشهد أنيميشن بورد باليد`}
        </button>

        {convertMsg && !converting && <p className="text-xs text-amber-200 font-bold text-center">{convertMsg}</p>}
      </div>

      {/* LIVE WHITEBOARD CANVAS PREVIEW */}
      <div className="rounded-3xl bg-[#070912] border border-white/15 p-3.5 space-y-3 shadow-2xl">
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
              onClick={() => setShowHand((v) => !v)}
              className={`px-2.5 py-1 rounded-lg text-[10px] font-black border ${
                showHand ? "bg-amber-500/25 border-amber-400 text-amber-200" : "bg-white/10 border-white/15 text-white/60"
              }`}
            >
              ✋ {showHand ? (isEn ? "Hand: ON" : "اليد: شغالة") : isEn ? "Hand: OFF" : "اليد: مخفية"}
            </button>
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
              className="px-3 py-1 rounded-lg bg-amber-500 text-black text-xs font-black"
            >
              {isPlaying ? (isEn ? "⏸️ Pause" : "⏸️ إيقاف") : isEn ? "▶️ Preview" : "▶️ معاينة"}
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
            className="w-full accent-amber-400"
          />
          <div className="flex justify-between text-[10px] font-mono text-white/55">
            <span>{formatClock(playSec)}</span>
            <span>
              {scenes.length} {isEn ? "Scenes" : "مشهد"} • {formatClock(totalDur)}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {scenes.map((sc, i) => {
            const dOpt = DOODLE_OPTIONS.find((d) => d.id === sc.doodle);
            return (
              <button
                key={sc.id}
                type="button"
                onClick={() => jumpToScene(i)}
                className={`shrink-0 px-2.5 py-1.5 rounded-xl text-[11px] font-black border ${
                  i === safeIdx
                    ? "bg-amber-500/30 border-amber-400 text-white"
                    : "bg-white/5 border-white/10 text-white/65"
                }`}
              >
                {dOpt ? dOpt.icon : "🖍️"} #{i + 1}
              </button>
            );
          })}
        </div>
      </div>

      {/* 4 BOARD SURFACES + SCENE EDITOR */}
      <div className="rounded-3xl bg-white/[0.04] border border-white/12 p-4 space-y-3">
        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={() => setPreferVectorDoodles(true)}
            className={`py-2 px-2 rounded-xl text-[10px] font-black border transition ${
              preferVectorDoodles
                ? "bg-amber-500/25 border-amber-400 text-white shadow"
                : "bg-white/5 border-white/10 text-white/70"
            }`}
          >
            ✏️ {isEn ? "Hand-Drawn Vectors (33)" : "رسومات اليد الفيكتور (33 رسمة)"}
          </button>
          <button
            type="button"
            onClick={() => setPreferVectorDoodles(false)}
            className={`py-2 px-2 rounded-xl text-[10px] font-black border transition ${
              !preferVectorDoodles
                ? "bg-sky-500/25 border-sky-400 text-white shadow"
                : "bg-white/5 border-white/10 text-white/70"
            }`}
          >
            🎨 {isEn ? "Crisp AI Ink Sketches" : "رسومات AI حبر نظيف"}
          </button>
        </div>
        <div className="space-y-1.5">
          <div className="text-[11px] font-black text-emerald-300">
            {isEn ? "🌍 World-Class Channel Engine (V65)" : "🌍 محرك القنوات العالمية V65 (كورتسجيزاجت • فوكس • الدحيح • تيد إيد)"}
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
          showWhiteboardHost
        />
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
          {(Object.keys(BOARD_THEMES) as BoardThemeKey[]).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setBoardKey(k)}
              className={`py-2 px-2 rounded-xl text-[10px] font-black border ${
                boardKey === k
                  ? "bg-amber-500/25 border-amber-400 text-white"
                  : "bg-white/5 border-white/10 text-white/65"
              }`}
            >
              {BOARD_THEMES[k].badge} {isEn ? BOARD_THEMES[k].en : BOARD_THEMES[k].ar}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <input
            type="text"
            value={channelHandle}
            onChange={(e) => setChannelHandle(e.target.value)}
            placeholder="@WamdaWai"
            className="rounded-xl bg-black/35 border border-white/15 px-3 py-2 text-xs text-white"
          />
          <button
            type="button"
            onClick={() => setSubtitlesOn((v) => !v)}
            className={`py-2 rounded-xl text-xs font-black border ${
              subtitlesOn ? "bg-amber-500/20 border-amber-400 text-amber-200" : "bg-white/5 border-white/10 text-white/55"
            }`}
          >
            📝 {subtitlesOn ? (isEn ? "Subtitles: ON" : "الترجمة: شغالة") : isEn ? "Subtitles: OFF" : "الترجمة: متوقفة"}
          </button>
        </div>

        {currentScene && (
          <div className="rounded-2xl bg-black/35 border border-white/10 p-3 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-black text-amber-300">
                ✏️ {isEn ? `Edit Sketch Scene #${safeIdx + 1}` : `تعديل مشهد السبورة #${safeIdx + 1}`}
              </span>
              <div className="flex gap-1.5">
                <select
                  value={currentScene.doodle}
                  onChange={(e) => {
                    const val = e.target.value as DoodleKey;
                    setScenes((prev) => prev.map((s, i) => (i === safeIdx ? { ...s, doodle: val } : s)));
                  }}
                  className="rounded-lg bg-white/10 border border-white/15 px-2 py-1 text-[10px] font-bold text-white"
                >
                  {DOODLE_OPTIONS.map((d) => (
                    <option key={d.id} value={d.id} className="bg-slate-900">
                      {d.icon} {isEn ? d.en : d.ar}
                    </option>
                  ))}
                </select>
                <label className="px-2 py-1 rounded-lg bg-sky-500/20 border border-sky-400/40 text-sky-200 text-[10px] font-black cursor-pointer">
                  <span>📌 {isEn ? "Pin Photo" : "تثبيت صورة"}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleScenePhotoUpload(safeIdx, e)}
                    className="hidden"
                  />
                </label>
                {currentScene.photoDataUrl && (
                  <button
                    type="button"
                    onClick={() =>
                      setScenes((prev) =>
                        prev.map((s, i) => (i === safeIdx ? { ...s, photoDataUrl: undefined } : s))
                      )
                    }
                    className="px-2 py-1 rounded-lg bg-rose-500/20 border border-rose-400/40 text-rose-200 text-[10px] font-black"
                  >
                    🗑️
                  </button>
                )}
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              <input
                type="text"
                value={currentScene.title}
                onChange={(e) =>
                  setScenes((prev) => prev.map((s, i) => (i === safeIdx ? { ...s, title: e.target.value } : s)))
                }
                placeholder={isEn ? "Headline" : "عنوان المشهد"}
                className="rounded-xl bg-white/5 border border-white/15 px-3 py-1.5 text-xs font-bold text-white"
              />
              <input
                type="text"
                value={currentScene.callout}
                onChange={(e) =>
                  setScenes((prev) => prev.map((s, i) => (i === safeIdx ? { ...s, callout: e.target.value } : s)))
                }
                placeholder={isEn ? "Sticky note" : "الملحوظة الصفراء"}
                className="rounded-xl bg-white/5 border border-white/15 px-3 py-1.5 text-xs font-bold text-amber-200"
              />
            </div>
            <textarea
              rows={2}
              value={currentScene.narration}
              onChange={(e) =>
                setScenes((prev) => prev.map((s, i) => (i === safeIdx ? { ...s, narration: e.target.value } : s)))
              }
              className="w-full rounded-xl bg-white/5 border border-white/15 px-3 py-1.5 text-xs text-white/85"
            />
          </div>
        )}
      </div>

      {/* ZERO-MUSIC VOICEOVER & EXPORT PANEL */}
      <div className="rounded-3xl bg-gradient-to-br from-emerald-950/55 via-[#0a0c1b] to-amber-950/45 border border-emerald-400/30 p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-black text-white">
            🎙️ {isEn ? "Voiceover & Whiteboard Export (Zero Music)" : "الصوت وتصدير فيديو الأنيميشن بورد (بدون موسيقى)"}
          </h3>
          <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-200 border border-emerald-400/30">
            🔇 NO MUSIC
          </span>
        </div>

        <div className="grid grid-cols-3 gap-1.5">
          <button
            type="button"
            onClick={() => setAudioMode("ai")}
            className={`py-2 rounded-xl text-[10px] font-black border ${
              audioMode === "ai" ? "bg-amber-500/25 border-amber-400 text-white" : "bg-white/5 border-white/10 text-white/60"
            }`}
          >
            🎙️ {isEn ? "AI Narrator" : "راوي بشري AI"}
          </button>
          <button
            type="button"
            onClick={() => setAudioMode("upload")}
            className={`py-2 rounded-xl text-[10px] font-black border ${
              audioMode === "upload" ? "bg-sky-500/25 border-sky-400 text-sky-100" : "bg-white/5 border-white/10 text-white/60"
            }`}
          >
            📂 {isEn ? "My Audio" : "صوتي المسجل"}
          </button>
          <button
            type="button"
            onClick={() => setAudioMode("sfxOnly")}
            className={`py-2 rounded-xl text-[10px] font-black border ${
              audioMode === "sfxOnly" ? "bg-emerald-500/25 border-emerald-400 text-emerald-100" : "bg-white/5 border-white/10 text-white/60"
            }`}
          >
            🖍️ {isEn ? "Pen SFX Only" : "صوت القلم فقط"}
          </button>
        </div>

        <div className="flex items-center justify-between gap-2">
          {audioMode === "ai" && (
            <select
              value={voVoice}
              onChange={(e) => setVoVoice(e.target.value)}
              className="flex-1 rounded-xl bg-black/45 border border-white/15 px-3 py-2 text-xs text-white"
            >
              {VOICE_LIST.map((v) => (
                <option key={v.id} value={v.id} className="bg-slate-900">
                  {isEn ? v.en : v.ar}
                </option>
              ))}
            </select>
          )}
          <button
            type="button"
            onClick={() => setSfxEnabled((v) => !v)}
            className={`px-3 py-2 rounded-xl text-[10px] font-black border ${
              sfxEnabled ? "bg-amber-500/20 border-amber-400 text-amber-200" : "bg-white/5 border-white/10 text-white/55"
            }`}
          >
            🖍️ {sfxEnabled ? (isEn ? "Marker SFX: ON" : "صوت خربشة القلم: شغال") : isEn ? "Marker SFX: OFF" : "صوت القلم: صامت"}
          </button>
        </div>

        {/* V51 Mega Cinema Animation Controls */}
        <div className="rounded-2xl bg-gradient-to-br from-fuchsia-950/40 via-slate-900/60 to-sky-950/40 border border-fuchsia-400/25 p-2.5 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-black text-fuchsia-200">
              {isEn ? "✨ V56 Ultra Animation Master" : "✨ محرك V56 للانيميشن المبهر"}
            </span>
            <button
              type="button"
              onClick={generateAllWhiteboardArt}
              disabled={generatingSceneArt || scenes.length === 0}
              className="rounded-lg bg-gradient-to-r from-fuchsia-600 to-sky-600 px-2.5 py-1 text-[10px] font-black text-white disabled:opacity-50"
            >
              {generatingSceneArt
                ? (isEn ? "⏳ Drawing..." : "⏳ جاري الرسم...")
                : (isEn ? "🎨 AI Draw All Scenes" : "🎨 ارسم المشاهد بالـ AI")}
            </button>
          </div>
          <select
            value={boardLayout}
            onChange={(e) => setBoardLayout(e.target.value as BoardLayoutKey)}
            className="w-full rounded-lg bg-black/45 border border-fuchsia-400/35 px-2.5 py-1.5 text-[11px] font-black text-fuchsia-100"
          >
            <option value="auto" className="bg-slate-900">
              {isEn ? "🎬 Smart Auto-Cycle (All 6 Pro Layouts)" : "🎬 تبديل ذكي تلقائي (كل الـ 6 قوالب المبهرة)"}
            </option>
            <option value="classic" className="bg-slate-900">
              {isEn ? "🖍️ Classic Sketch + Hand Drawing" : "🖍️ سبورة كلاسيك + يد ترسم"}
            </option>
            <option value="mindMap" className="bg-slate-900">
              {isEn ? "🧠 Mind Map (Radial Branches)" : "🧠 خريطة ذهنية متفرعة (Mind Map)"}
            </option>
            <option value="splitVs" className="bg-slate-900">
              {isEn ? "⚔️ Split VS Comparison (Wrong vs Right)" : "⚔️ مقارنة شاشة مقسومة (غلط ❌ vs صح ✅)"}
            </option>
            <option value="stepsLadder" className="bg-slate-900">
              {isEn ? "🪜 3D Escalating Steps Ladder" : "🪜 سلم خطوات تصاعدي 3D"}
            </option>
            <option value="spotlightNum" className="bg-slate-900">
              {isEn ? "💥 Viral Spotlight Stat / Number" : "💥 رقم أو إحصائية عملاقة (Viral Stat)"}
            </option>
            <option value="bigQuote" className="bg-slate-900">
              {isEn ? "💬 Cinema Quote Card" : "💬 كارت مقولة سينمائية فخمة"}
            </option>
          </select>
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
              <label className="flex items-center justify-center rounded-xl bg-sky-500/20 border border-sky-400/40 px-3 py-2.5 text-xs font-black text-sky-200 cursor-pointer text-center">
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

        {scenes.length > 10 && (
          <div className="rounded-2xl bg-black/35 border border-white/10 p-2.5 flex items-center justify-between gap-2 text-[11px]">
            <span className="text-white/70 font-bold">{isEn ? "Scenes Range:" : "نطاق التصدير:"}</span>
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
              onClick={exportWhiteboardVideo}
              className="sm:col-span-2 py-3 rounded-2xl bg-gradient-to-r from-amber-500 via-emerald-500 to-sky-500 text-white font-black text-xs shadow-xl active:scale-[0.98]"
            >
              🖍️ {isEn ? `Export Whiteboard Video (${formatClock(totalDur)})` : `تصدير فيديو الأنيميشن بورد (${formatClock(totalDur)})`}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                abortExportRef.current = true;
              }}
              className="sm:col-span-2 py-3 rounded-2xl bg-rose-600 text-white font-black text-xs"
            >
              ⏹️ {isEn ? `Stop & Save (${exportProgress}%)` : `إيقاف وحفظ (${exportProgress}%)`}
            </button>
          )}
          <button
            type="button"
            onClick={copyTimestamps}
            className="py-3 rounded-2xl bg-white/10 border border-white/15 text-white font-bold text-xs"
          >
            {timestampsCopied ? "✅ تم النسخ" : isEn ? "📋 Timestamps" : "📋 توقيتات يوتيوب"}
          </button>
        </div>

        <ViralPublishPackModalV68
          isEn={isEn}
          adLang={adLang}
          scriptText={scriptText}
          sceneTitle={scenes[0]?.title || ""}
          channelHandle={channelHandle}
        />

        {exporting && (
          <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-amber-400 to-emerald-400 transition-all duration-150"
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
              download={`wamda-whiteboard.${exportedExt}`}
              className="block w-full text-center py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-black text-xs shadow-lg"
            >
              ⬇️ {isEn ? `Download Whiteboard Video (.${exportedExt.toUpperCase()})` : `تحميل فيديو الأنيميشن بورد (.${exportedExt.toUpperCase()})`}
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
