"use client";
import { replaceTrackedBlobUrl } from "../lib/safeBlobUrl";
import React, { useState, useRef, useEffect } from "react";
import {
  CameraMotionKey,
  CaptionAnimKey,
  MontageVfxKey,
  CAMERA_MOTION_OPTIONS,
  CAPTION_ANIM_OPTIONS,
  MONTAGE_VFX_OPTIONS,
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
import {
  SfxKindV70,
  SFX_LIBRARY_V92,
  previewSingleSfxV92,
  playCinemaSfxV70,
  scheduleAllAutoSfxV70,
  transitionToSfxKindV70,
} from "../lib/montageSfxV70";
import {
  WaveformStyleV94,
  WAVEFORM_OPTIONS_V94,
  drawAudioWaveformV94,
  drawIntroOutroCardsV94,
} from "../lib/montageV94UltraEngine";
import {
  LayoutFxV95,
  LAYOUT_FX_OPTIONS_V95,
  AI_DIRECTOR_PRESETS_V95,
  AutoDirectorPresetV95,
  applyLayoutFxV95,
  drawBroadcastGraphicsV95,
} from "../lib/montageBeyondCapCutV95";
import {
  PipOverlayV72,
  extractVideoThumbnailV72,
  splitScriptToTimedCaptionsV72,
  drawPipOverlayV72,
  patchMp4DurationV72,
} from "../lib/montageNleCoreV72";
import { loadBrandKitV71 } from "../lib/brandKitV71";
import {
  encodeAudioBufferTo16kWavBase64V73,
  detectSpeechSegmentsV73,
  connectWithStudioEnhancerV73,
  VoiceFxPresetV93,
  VOICE_FX_PRESETS_V93,
  connectWithVoicePresetV93,
} from "../lib/audioStudioMasterV73";
import ViralPublishPackModalV68 from "./ViralPublishPackModalV68";

export type MontageRatioKey = "9:16" | "1:1" | "16:9" | "4:5";
export type MontageTransKey =
  | "cut"
  | "dissolve"
  | "zoom"
  | "zoomOut"
  | "whip"
  | "flash"
  | "lightLeak"
  | "shutter"
  | "glitchCut"
  | "splitCurtain"
  | "irisCircle"
  | "burnWhite";

export type CaptionStyleKey = "hormozi" | "gold" | "neon" | "lowerThird" | "glass" | "fire";
type DockTabKey = "edit" | "pip" | "text" | "color" | "audio" | "export";

export type MontageClip = {
  id: string;
  name: string;
  kind: "video" | "image";
  url: string;
  thumbUrl: string;
  sourceDuration: number;
  trimStart: number;
  trimEnd: number;
  speed: number;
  volume: number; // 0 .. 1.5
  muted: boolean;
  fitMode: "cover" | "blur";
  zoom: number; // 1 .. 1.8
  flipX: boolean;
  rotation: number; // 0, 90, 180, 270
  cameraMotion: CameraMotionKey;
  transitionOut: MontageTransKey;
};

export type TimedCaption = {
  id: string;
  startSec: number;
  endSec: number;
  text: string;
  style: CaptionStyleKey;
  anim: CaptionAnimKey;
  posY: "top" | "center" | "bottom";
  scale: number;
};

const TRANSITIONS: Array<{ id: MontageTransKey; icon: string; ar: string; en: string }> = [
  { id: "cut", icon: "✂️", ar: "قطع مباشر", en: "Hard Cut" },
  { id: "whip", icon: "💨", ar: "سحب سريع", en: "Whip Pan" },
  { id: "zoom", icon: "🔍", ar: "زووم إن", en: "Zoom In" },
  { id: "zoomOut", icon: "🔭", ar: "زووم أوت", en: "Zoom Out" },
  { id: "flash", icon: "⚡", ar: "فلاش أبيض", en: "Flash" },
  { id: "lightLeak", icon: "☀️", ar: "إضاءة سينما", en: "Light Leak" },
  { id: "shutter", icon: "📸", ar: "شاتر كاميرا", en: "Shutter" },
  { id: "glitchCut", icon: "🌈", ar: "جليتش RGB", en: "Glitch RGB" },
  { id: "splitCurtain", icon: "🎭", ar: "ستارة سينما", en: "Split Curtain" },
  { id: "irisCircle", icon: "⭕", ar: "دائرة سينما", en: "Iris Wipe" },
  { id: "burnWhite", icon: "🔥", ar: "احتراق ضوئي", en: "Film Burn" },
  { id: "dissolve", icon: "🌫️", ar: "تلاشي ناعم", en: "Dissolve" },
];

const CAPTION_STYLES: Array<{ id: CaptionStyleKey; ar: string; en: string }> = [
  { id: "hormozi", ar: "🔥 هورموزي فيرال", en: "🔥 Hormozi Viral" },
  { id: "gold", ar: "👑 ذهبي فاخر", en: "👑 Luxury Gold" },
  { id: "neon", ar: "⚡ نيون سايبر", en: "⚡ Cyber Neon" },
  { id: "lowerThird", ar: "📺 شريط أخبار", en: "📺 Lower Third" },
  { id: "glass", ar: "💎 زجاجي حديث", en: "💎 Frosted Glass" },
  { id: "fire", ar: "🔴 أحمر ناري", en: "🔴 Fire Impact" },
];

const SPEED_OPTIONS = [0.5, 0.75, 1, 1.25, 1.5, 2];

function getClipEffectiveDuration(c: MontageClip): number {
  const span = Math.max(0.3, c.trimEnd - c.trimStart);
  return Math.max(0.3, span / Math.max(0.25, c.speed || 1));
}

function getTimelineDuration(list: MontageClip[]): number {
  let sum = 0;
  for (let i = 0; i < list.length; i++) sum += getClipEffectiveDuration(list[i]);
  return Math.max(0.5, sum);
}

function getBaseDims(ratio: MontageRatioKey): { w: number; h: number } {
  if (ratio === "16:9") return { w: 1280, h: 720 };
  if (ratio === "1:1") return { w: 960, h: 960 };
  if (ratio === "4:5") return { w: 864, h: 1080 };
  return { w: 720, h: 1280 };
}

function fmtTime(sec: number): string {
  const s = Math.max(0, sec);
  const mins = Math.floor(s / 60);
  const rem = s - mins * 60;
  return `${mins}:${rem < 10 ? "0" : ""}${rem.toFixed(1)}`;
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
  // Core NLE Project State (Starts clean like CapCut!)
  const [clips, setClips] = useState<MontageClip[]>([]);
  const [undoStack, setUndoStack] = useState<MontageClip[][]>([]);
  const [activeClipIdx, setActiveClipIdx] = useState(0);
  const [pips, setPips] = useState<PipOverlayV72[]>([]);
  const [activePipIdx, setActivePipIdx] = useState(0);
  const [captions, setCaptions] = useState<TimedCaption[]>([]);
  const [activeCapIdx, setActiveCapIdx] = useState(0);

  // Canvas & Playback State
  const [ratio, setRatio] = useState<MontageRatioKey>("9:16");
  const [quality, setQuality] = useState<"720p" | "1080p">("720p");
  const [isPlaying, setIsPlaying] = useState(false);
  const [playheadSec, setPlayheadSec] = useState(0);
  const [dockTab, setDockTab] = useState<DockTabKey>("edit");

  // Color, VFX, Sticker & Branding
  const [v69Lut, setV69Lut] = useState<MontageLutKeyV69>("natural");
  const [vfxOverlay, setVfxOverlay] = useState<MontageVfxKey>("none");
  const [viralSticker, setViralSticker] = useState<MontageStickerKeyV69>("none");
  const [showRetentionBar, setShowRetentionBar] = useState(true);
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(104);
  const [saturation, setSaturation] = useState(108);
  const [vignette, setVignette] = useState(20);
  const [cinemaBars, setCinemaBars] = useState(false);
  const [watermarkText, setWatermarkText] = useState("@WamdaWai");
  const [logoUrl, setLogoUrl] = useState<string | null>(defaultBrandLogo || null);

  // AI Auto-Montage & Script-to-Captions
  const [aiTopic, setAiTopic] = useState(defaultTopic || "");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiMsg, setAiMsg] = useState("");
  const [pasteScript, setPasteScript] = useState("");

  // Audio, Original Video Audio, Voiceover & Pure Cinema SFX (ZERO MUSIC!)
  const [sfxEnabled, setSfxEnabled] = useState(true);
  const [customSfxMarkers, setCustomSfxMarkers] = useState<Array<{ id: string; timeSec: number; kind: SfxKindV70 }>>([]);
  const [voiceFxPreset, setVoiceFxPreset] = useState<VoiceFxPresetV93>("radioDeep");
  const [waveformStyle, setWaveformStyle] = useState<WaveformStyleV94>("none");
  const [introHookTitle, setIntroHookTitle] = useState<string>("");
  const [outroCardEnabled, setOutroCardEnabled] = useState<boolean>(false);
  const [layoutFxV95, setLayoutFxV95] = useState<LayoutFxV95>("normal");
  const [speakerNameV95, setSpeakerNameV95] = useState<string>("");
  const [speakerRoleV95, setSpeakerRoleV95] = useState<string>("");
  const [tickerTextV95, setTickerTextV95] = useState<string>("");

  const applyAiAutoDirectorV95 = (preset: AutoDirectorPresetV95) => {
    setV69Lut(preset.lut);
    setVfxOverlay(preset.vfx);
    setVoiceFxPreset(preset.voiceFx);
    setWaveformStyle(preset.waveform);
    setViralSticker(preset.sticker);
    setLayoutFxV95(preset.layoutFx);
    setCinemaBars(preset.cinemaBars);
    setClips((prev) =>
      prev.map((c, idx) => ({
        ...c,
        cameraMotion: preset.cameraCycle[idx % preset.cameraCycle.length],
        transitionOut:
          idx < prev.length - 1
            ? (preset.transCycle[idx % preset.transCycle.length] as MontageTransKey)
            : "cut",
      }))
    );
    setCaptions((prev) => prev.map((cp) => ({ ...cp, anim: preset.captionAnim })));
    // Auto-place rhythmic cinema SFX markers across the timeline!
    let cursor = 0.25;
    const autoSfx: Array<{ id: string; timeSec: number; kind: SfxKindV70 }> = [];
    for (let i = 0; i < Math.max(1, clips.length); i++) {
      autoSfx.push({
        id: `autodir-${Date.now()}-${i}`,
        timeSec: Number(cursor.toFixed(2)),
        kind: preset.sfxCycle[i % preset.sfxCycle.length],
      });
      cursor += clips[i] ? getClipEffectiveDuration(clips[i]) : 2.5;
    }
    setCustomSfxMarkers(autoSfx);
    setStatusMsg(
      isEn
        ? `🧠 AI Director Applied: ${preset.en} (Auto Camera + Transitions + LUT + VFX + SFX)!`
        : `🧠 المخرج الذكي V95 طبّق «${preset.ar}» بالكامل (كاميرا + انتقالات + ألوان + مؤثرات + صوت تلقائي)!`
    );
  };
  // V73: True Auto-Captions, Silence Remover & Studio Mic Enhancer
  const [autoCaptionLoading, setAutoCaptionLoading] = useState(false);
  const [silenceRemoving, setSilenceRemoving] = useState(false);
  const [studioVoiceEnhance, setStudioVoiceEnhance] = useState(true);
  const [voScript, setVoScript] = useState("");
  const [voVoice, setVoVoice] = useState<"male" | "female">("male");
  const [voLoading, setVoLoading] = useState(false);
  const [voEnabled, setVoEnabled] = useState(false);
  const [voUrl, setVoUrl] = useState<string | null>(null);
  const [micRecording, setMicRecording] = useState(false);

  // Export State
  const [exporting, setExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);
  const [exportedUrl, setExportedUrl] = useState<string | null>(null);
  const [exportedExt, setExportedExt] = useState<"mp4" | "webm">("mp4");
  const [statusMsg, setStatusMsg] = useState("");
  const [uploadingMedia, setUploadingMedia] = useState(false);

  // Media Refs (Video elements, Raw audio buffers for 100% real original audio export, Images, PiPs)
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const videoMapRef = useRef<Map<string, HTMLVideoElement>>(new Map());
  const rawVideoBufMapRef = useRef<Map<string, ArrayBuffer>>(new Map());
  const imageMapRef = useRef<Map<string, HTMLImageElement>>(new Map());
  const pipImgMapRef = useRef<Map<string, HTMLImageElement>>(new Map());
  const logoImgRef = useRef<HTMLImageElement | null>(null);
  const voBufRef = useRef<ArrayBuffer | null>(null);
  const voAudioElRef = useRef<HTMLAudioElement | null>(null);
  const micRecorderRef = useRef<MediaRecorder | null>(null);
  const micChunksRef = useRef<Blob[]>([]);

  // Smooth Playback & Live SFX Refs
  const playheadRef = useRef<number>(0);
  const lastRafRef = useRef<number>(0);
  const activeVideoKeyRef = useRef<string>("");
  const previewAudioCtxRef = useRef<AudioContext | null>(null);
  const lastSfxClipIdxRef = useRef<number>(-1);
  const lastSfxCapIdRef = useRef<string>("");

  const totalDuration = clips.length > 0 ? getTimelineDuration(clips) : 0;
  const safeClipIdx = Math.min(activeClipIdx, Math.max(0, clips.length - 1));
  const activeClip = clips[safeClipIdx] || null;
  const safeCapIdx = Math.min(activeCapIdx, Math.max(0, captions.length - 1));
  const activeCap = captions[safeCapIdx] || null;
  const safePipIdx = Math.min(activePipIdx, Math.max(0, pips.length - 1));
  const activePip = pips[safePipIdx] || null;

  useEffect(() => {
    const kit = loadBrandKitV71();
    if (kit.channelHandle) setWatermarkText(kit.channelHandle);
  }, []);

  useEffect(() => {
    if (!logoUrl) {
      logoImgRef.current = null;
      return;
    }
    const img = new window.Image();
    img.crossOrigin = "anonymous";
    img.src = logoUrl;
    logoImgRef.current = img;
  }, [logoUrl]);

  // Push snapshot to Undo stack before mutating clips
  const commitClips = (next: MontageClip[]) => {
    setUndoStack((prev) => [...prev.slice(-12), clips]);
    setClips(next);
  };

  const handleUndo = () => {
    if (undoStack.length === 0) return;
    const prev = undoStack[undoStack.length - 1];
    setUndoStack((s) => s.slice(0, -1));
    setClips(prev);
    setActiveClipIdx(Math.min(activeClipIdx, Math.max(0, prev.length - 1)));
    setStatusMsg(isEn ? "↩️ Undone!" : "↩️ تم التراجع عن آخر خطوة");
  };

  // Upload Videos or Photos with Real Thumbnails + Original Audio Buffer Capture!
  const handleAddMediaFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploadingMedia(true);
    setStatusMsg(isEn ? "⏳ Loading clips & extracting thumbnails..." : "⏳ جاري تجهيز المقاطع واستخراج الصوت والصور...");

    const added: MontageClip[] = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const url = URL.createObjectURL(file);
      const id = `clip-${Date.now()}-${i}-${Math.floor(Math.random() * 999)}`;

      if (file.type.indexOf("video") === 0) {
        // Store raw ArrayBuffer so export mixes 100% REAL original video audio!
        try {
          const ab = await file.arrayBuffer();
          rawVideoBufMapRef.current.set(id, ab);
        } catch {
          // ignore
        }

        const { thumbUrl, duration } = await extractVideoThumbnailV72(url);
        const vid = document.createElement("video");
        vid.src = url;
        vid.playsInline = true;
        vid.preload = "auto";
        vid.crossOrigin = "anonymous";
        vid.muted = false;
        videoMapRef.current.set(id, vid);

        added.push({
          id,
          name: file.name.replace(/\.[^.]+$/, "").slice(0, 18),
          kind: "video",
          url,
          thumbUrl,
          sourceDuration: duration,
          trimStart: 0,
          trimEnd: duration,
          speed: 1,
          volume: 1,
          muted: false,
          fitMode: "cover",
          zoom: 1,
          flipX: false,
          rotation: 0,
          cameraMotion: "none",
          transitionOut: "whip",
        });
      } else if (file.type.indexOf("image") === 0) {
        const img = new window.Image();
        img.crossOrigin = "anonymous";
        img.src = url;
        imageMapRef.current.set(id, img);

        added.push({
          id,
          name: file.name.replace(/\.[^.]+$/, "").slice(0, 18),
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
          cameraMotion: "zoomIn",
          transitionOut: "whip",
        });
      }
    }

    if (added.length > 0) {
      const next = [...clips, ...added];
      commitClips(next);
      setActiveClipIdx(clips.length);
      setStatusMsg(
        isEn
          ? `✅ Added ${added.length} clip(s) with real original audio!`
          : `✅ تم إضافة ${added.length} مقطع بنجاح مع الحفاظ على الصوت الأصلي!`
      );
    }
    setUploadingMedia(false);
    e.target.value = "";
  };

  // Upload B-Roll / Picture-in-Picture Overlay Image
  const handleAddPipImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    const id = `pip-${Date.now()}`;
    const img = new window.Image();
    img.crossOrigin = "anonymous";
    img.src = url;
    pipImgMapRef.current.set(id, img);

    const start = Number(Math.min(Math.max(0, playheadSec), Math.max(0, totalDuration - 1)).toFixed(2));
    const end = Number(Math.min(Math.max(2, totalDuration), start + 3.5).toFixed(2));
    const nextPip: PipOverlayV72 = {
      id,
      name: file.name.replace(/\.[^.]+$/, "").slice(0, 16),
      url,
      startSec: start,
      endSec: end,
      position: "topCenter",
      scale: 0.42,
      rounded: true,
    };
    setPips((prev) => [...prev, nextPip]);
    setActivePipIdx(pips.length);
    setDockTab("pip");
    setStatusMsg(isEn ? "🖼️ Added B-Roll / PiP layer!" : "🖼️ تم إضافة طبقة صورة (PiP) فوق الفيديو!");
    e.target.value = "";
  };

  // Helper to clone media references for split or duplicate
  const cloneMediaRef = (srcClip: MontageClip, newId: string) => {
    if (srcClip.kind === "video") {
      const cloneVid = document.createElement("video");
      cloneVid.src = srcClip.url;
      cloneVid.playsInline = true;
      cloneVid.preload = "auto";
      cloneVid.crossOrigin = "anonymous";
      videoMapRef.current.set(newId, cloneVid);
      const rawBuf = rawVideoBufMapRef.current.get(srcClip.id);
      if (rawBuf) rawVideoBufMapRef.current.set(newId, rawBuf);
    } else {
      const origImg = imageMapRef.current.get(srcClip.id);
      if (origImg) imageMapRef.current.set(newId, origImg);
    }
  };

  // Draw a single clip onto canvas with camera motion, zoom, flip, rotation, blur-bg
  const drawSingleClip = (
    ctx: CanvasRenderingContext2D,
    W: number,
    H: number,
    clip: MontageClip,
    localP: number,
    extraScale = 1,
    extraTx = 0,
    extraAlpha = 1
  ) => {
    const media: HTMLVideoElement | HTMLImageElement | undefined =
      clip.kind === "video" ? videoMapRef.current.get(clip.id) : imageMapRef.current.get(clip.id);
    if (!media) return;

    const mw = clip.kind === "video" ? (media as HTMLVideoElement).videoWidth : (media as HTMLImageElement).naturalWidth;
    const mh = clip.kind === "video" ? (media as HTMLVideoElement).videoHeight : (media as HTMLImageElement).naturalHeight;
    if (!mw || !mh) return;

    const cam = computeCameraMotionTransform(clip.cameraMotion, localP, W, H);
    const finalScale = cam.scale * (clip.zoom || 1) * extraScale;

    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, extraAlpha));

    // Optional blurred background for fitMode === "blur"
    if (clip.fitMode === "blur") {
      ctx.save();
      ctx.filter = "blur(24px) brightness(0.6)";
      const bgScale = Math.max(W / mw, H / mh) * 1.12;
      ctx.drawImage(media, (W - mw * bgScale) / 2, (H - mh * bgScale) / 2, mw * bgScale, mh * bgScale);
      ctx.restore();
    }

    ctx.translate(W / 2 + cam.tx + extraTx, H / 2 + cam.ty);
    if (cam.rotRad) ctx.rotate(cam.rotRad);
    if (clip.rotation) ctx.rotate((clip.rotation * Math.PI) / 180);
    if (clip.flipX) ctx.scale(-1, 1);
    ctx.scale(finalScale, finalScale);

    const baseScale = clip.fitMode === "blur" ? Math.min(W / mw, H / mh) : Math.max(W / mw, H / mh);
    const dw = mw * baseScale;
    const dh = mh * baseScale;
    ctx.drawImage(media, -dw / 2, -dh / 2, dw, dh);
    ctx.restore();
  };

  // Master Frame Renderer (Used for Live 60fps Preview & Smooth 30fps Export!)
  const renderMontageFrame = (
    ctx: CanvasRenderingContext2D,
    W: number,
    H: number,
    timeSec: number,
    clipList: MontageClip[],
    isExportPass: boolean
  ) => {
    ctx.save();
    ctx.fillStyle = "#06060d";
    ctx.fillRect(0, 0, W, H);

    if (clipList.length === 0) {
      ctx.restore();
      return;
    }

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

    const clip = clipList[cIdx];
    const nextClip = clipList[cIdx + 1] || null;
    const localP = Math.max(0, Math.min(1, localT / cDur));

    // V72 SMOOTH VIDEO SYNC: Actually PLAY video during BOTH live playback AND export (eliminates stutter!)
    if (clip && clip.kind === "video") {
      const vid = videoMapRef.current.get(clip.id);
      if (vid) {
        const desired = Math.min(
          Math.max(0, clip.trimStart + localT * (clip.speed || 1)),
          Math.max(0.1, (vid.duration || clip.sourceDuration) - 0.04)
        );
        const key = `${clip.id}-${cIdx}`;

        // Pause other videos so only the active clip plays
        videoMapRef.current.forEach((otherV, otherId) => {
          if (otherId !== clip.id && !otherV.paused) {
            otherV.pause();
          }
        });

        if (isPlaying || isExportPass) {
          if (activeVideoKeyRef.current !== key || Math.abs(vid.currentTime - desired) > 0.35) {
            activeVideoKeyRef.current = key;
            try {
              vid.currentTime = desired;
            } catch {
              // ignore seek error
            }
          }
          vid.playbackRate = clip.speed || 1;
          // During export, audio is mixed sample-accurately via WebAudio AudioBuffer so mute the DOM element!
          vid.muted = isExportPass ? true : clip.muted;
          if (!isExportPass) {
            vid.volume = Math.max(0, Math.min(1, clip.volume));
          }
          if (vid.paused) {
            vid.play().catch(() => {});
          }
        } else {
          if (Math.abs(vid.currentTime - desired) > 0.08) {
            try {
              vid.currentTime = desired;
            } catch {
              // ignore
            }
          }
        }
      }
    }

    // Apply Color Grading Filter
    ctx.filter = `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturation}%)`;

    // Smooth Transition Window (last 0.38s of clip)
    const transDur = 0.38;
    const rem = cDur - localT;
    if (nextClip && clip.transitionOut !== "cut" && rem < transDur) {
      const tp = Math.max(0, Math.min(1, 1 - rem / transDur));
      const tr = clip.transitionOut;

      if (tr === "dissolve") {
        drawSingleClip(ctx, W, H, clip, localP, 1, 0, 1);
        drawSingleClip(ctx, W, H, nextClip, 0, 1, 0, tp);
      } else if (tr === "whip") {
        drawSingleClip(ctx, W, H, clip, localP, 1.04, -W * tp, 1);
        drawSingleClip(ctx, W, H, nextClip, 0, 1.04, W * (1 - tp), 1);
      } else if (tr === "zoom") {
        drawSingleClip(ctx, W, H, clip, localP, 1 + tp * 0.5, 0, 1 - tp);
        drawSingleClip(ctx, W, H, nextClip, 0, 0.85 + tp * 0.15, 0, tp);
      } else if (tr === "zoomOut") {
        drawSingleClip(ctx, W, H, clip, localP, 1 - tp * 0.25, 0, 1 - tp);
        drawSingleClip(ctx, W, H, nextClip, 0, 1.25 - tp * 0.25, 0, tp);
      } else {
        drawSingleClip(ctx, W, H, tp < 0.5 ? clip : nextClip, tp < 0.5 ? localP : 0, 1, 0, 1);
        const peak = 1 - Math.abs(tp - 0.5) * 2;
        ctx.filter = "none";
        if (tr === "flash") {
          ctx.fillStyle = `rgba(255,255,255,${peak * 0.88})`;
          ctx.fillRect(0, 0, W, H);
        } else if (tr === "lightLeak") {
          const g = ctx.createLinearGradient(0, 0, W, H);
          g.addColorStop(0, `rgba(251,146,60,${peak * 0.72})`);
          g.addColorStop(1, `rgba(236,72,153,${peak * 0.55})`);
          ctx.fillStyle = g;
          ctx.fillRect(0, 0, W, H);
        } else if (tr === "shutter") {
          ctx.fillStyle = `rgba(0,0,0,${peak * 0.95})`;
          ctx.fillRect(0, 0, W, H * 0.5 * peak);
          ctx.fillRect(0, H - H * 0.5 * peak, W, H * 0.5 * peak);
        } else if (tr === "glitchCut") {
          ctx.fillStyle = `rgba(0,229,255,${peak * 0.45})`;
          ctx.fillRect(peak * 18, 0, W, H);
          ctx.fillStyle = `rgba(255,0,90,${peak * 0.45})`;
          ctx.fillRect(-peak * 18, 0, W, H);
        } else if (tr === "splitCurtain") {
          ctx.fillStyle = "#040816";
          ctx.fillRect(0, 0, W * 0.5 * peak, H);
          ctx.fillRect(W - W * 0.5 * peak, 0, W * 0.5 * peak, H);
        } else if (tr === "irisCircle") {
          ctx.fillStyle = `rgba(0,0,0,${peak * 0.92})`;
          ctx.beginPath();
          ctx.rect(0, 0, W, H);
          ctx.arc(W / 2, H / 2, Math.max(8, Math.hypot(W, H) * 0.55 * (1 - peak)), 0, Math.PI * 2, true);
          ctx.fill("evenodd");
        } else if (tr === "burnWhite") {
          const g = ctx.createRadialGradient(W / 2, H / 2, 10, W / 2, H / 2, Math.max(W, H) * 0.75);
          g.addColorStop(0, `rgba(255,255,255,${peak * 0.96})`);
          g.addColorStop(0.6, `rgba(251,146,60,${peak * 0.72})`);
          g.addColorStop(1, "rgba(0,0,0,0)");
          ctx.fillStyle = g;
          ctx.fillRect(0, 0, W, H);
        }
      }
    } else {
      drawSingleClip(ctx, W, H, clip, localP, 1, 0, 1);
    }

    ctx.filter = "none";

    // V95 Pro Layout FX (Blur-BG Floating Frame / Mirror Twin / Cinema Card)
    applyLayoutFxV95(ctx, W, H, layoutFxV95);

    // Hollywood Color Wash LUT + Live VFX
    drawLutColorWashV69(ctx, W, H, v69Lut);
    drawMontageVfxOverlay(ctx, W, H, t, vfxOverlay);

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

    // PiP / B-Roll Image Overlays
    for (let pi = 0; pi < pips.length; pi++) {
      const pImg = pipImgMapRef.current.get(pips[pi].id);
      if (pImg) drawPipOverlayV72(ctx, W, H, t, pips[pi], pImg);
    }

    // 2.39:1 Hollywood Cinema Bars
    const barOffset = cinemaBars ? Math.round(H * 0.095) : 0;
    if (cinemaBars) {
      ctx.fillStyle = "#000000";
      ctx.fillRect(0, 0, W, barOffset);
      ctx.fillRect(0, H - barOffset, W, barOffset);
    }

    // Animated Viral Sticker & Top Watch-Time Retention Progress Bar
    drawAnimatedViralStickerV69(ctx, W, H, t, viralSticker, isEn);
    if (showRetentionBar) {
      drawMontageProgressBarV69(ctx, W, tot > 0 ? t / tot : 0);
    }

    // Channel Handle Watermark & Optional Brand Logo
    const pad = Math.round(Math.min(W, H) * 0.045);
    if (logoImgRef.current && logoImgRef.current.complete && logoImgRef.current.naturalWidth > 0) {
      const lSize = Math.round(Math.min(W, H) * 0.088);
      ctx.drawImage(logoImgRef.current, W - pad - lSize, pad + barOffset + 6, lSize, lSize);
    }
    if (watermarkText.trim()) {
      ctx.save();
      ctx.font = `700 ${Math.round(Math.min(W, H) * 0.026)}px "Cairo", "Inter", sans-serif`;
      ctx.fillStyle = "rgba(255,255,255,0.72)";
      ctx.shadowColor = "rgba(0,0,0,0.85)";
      ctx.shadowBlur = 8;
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.fillText(watermarkText.trim().slice(0, 26), pad, pad + barOffset + 10);
      ctx.restore();
    }

    // Kinetic Timed Captions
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

    // V94 Live Audio Waveform Visualizer + Animated Opening Intro & Closing Outro Cards
    drawAudioWaveformV94(ctx, W, H, t, waveformStyle, barOffset);
    drawBroadcastGraphicsV95(ctx, W, H, t, barOffset, speakerNameV95, speakerRoleV95, tickerTextV95);
    drawIntroOutroCardsV94(ctx, W, H, t, tot, introHookTitle, outroCardEnabled, watermarkText);

    ctx.restore();
  };

  // Live 60fps Preview Loop + Live Cinema SFX (ZERO MUSIC!)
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
          if (isPlaying && !exporting && clips.length > 0) {
            if (lastRafRef.current > 0) {
              const dt = Math.min(0.1, (now - lastRafRef.current) / 1000);
              playheadRef.current += dt;
              if (playheadRef.current >= totalDuration) {
                playheadRef.current = 0;
                lastSfxClipIdxRef.current = -1;
                lastSfxCapIdRef.current = "";
              }
            }
            lastRafRef.current = now;
            setPlayheadSec(playheadRef.current);

            // Live Cinema SFX on transitions & captions
            if (sfxEnabled) {
              try {
                if (!previewAudioCtxRef.current && typeof window !== "undefined") {
                  const AudioCtx =
                    window.AudioContext ||
                    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
                  if (AudioCtx) previewAudioCtxRef.current = new AudioCtx();
                }
                const pCtx = previewAudioCtxRef.current;
                if (pCtx && pCtx.state === "suspended") pCtx.resume().catch(() => {});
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
                      playCinemaSfxV70(pCtx, pCtx.destination, pCtx.currentTime, transitionToSfxKindV70(tr), 0.72);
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
                    playCinemaSfxV70(pCtx, pCtx.destination, pCtx.currentTime, "pop", 0.6);
                  }
                  lastSfxCapIdRef.current = activeCapId;
                }
              } catch {
                // ignore
              }
            }
          } else {
            lastRafRef.current = 0;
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

  // Sync optional Voiceover audio element with Play/Pause
  const togglePlay = () => {
    if (clips.length === 0) return;
    const next = !isPlaying;
    setIsPlaying(next);
    if (voAudioElRef.current && voEnabled) {
      if (next) {
        voAudioElRef.current.currentTime = playheadRef.current;
        voAudioElRef.current.play().catch(() => {});
      } else {
        voAudioElRef.current.pause();
      }
    }
  };

  // Clip Editing Actions
  const updateClip = <K extends keyof MontageClip>(field: K, value: MontageClip[K]) => {
    if (!activeClip) return;
    commitClips(clips.map((c, idx) => (idx === safeClipIdx ? { ...c, [field]: value } : c)));
  };

  const splitClipAtPlayhead = () => {
    if (clips.length === 0) return;
    let acc = 0;
    for (let i = 0; i < clips.length; i++) {
      const c = clips[i];
      const dur = getClipEffectiveDuration(c);
      if (playheadRef.current > acc + 0.35 && playheadRef.current < acc + dur - 0.35) {
        const localT = playheadRef.current - acc;
        const splitSrcTime = Number((c.trimStart + localT * (c.speed || 1)).toFixed(2));
        const rightId = `clip-${Date.now()}-sp`;
        cloneMediaRef(c, rightId);
        const leftClip: MontageClip = { ...c, trimEnd: splitSrcTime };
        const rightClip: MontageClip = {
          ...c,
          id: rightId,
          name: `${c.name} (2)`,
          trimStart: splitSrcTime,
        };
        const next = [...clips];
        next.splice(i, 1, leftClip, rightClip);
        commitClips(next);
        setActiveClipIdx(i + 1);
        setStatusMsg(isEn ? "✂️ Split cleanly at playhead!" : "✂️ تم قص المقطع بدقة من مكان المؤشر!");
        return;
      }
      acc += dur;
    }
    setStatusMsg(isEn ? "Move playhead inside a clip to split." : "حرّك المؤشر لمنتصف أي مقطع واضغط قص.");
  };

  const duplicateClip = () => {
    if (!activeClip) return;
    const newId = `clip-${Date.now()}-dup`;
    cloneMediaRef(activeClip, newId);
    const copy: MontageClip = { ...activeClip, id: newId, name: `${activeClip.name} +` };
    const next = [...clips];
    next.splice(safeClipIdx + 1, 0, copy);
    commitClips(next);
    setActiveClipIdx(safeClipIdx + 1);
  };

  const moveClip = (dir: -1 | 1) => {
    const target = safeClipIdx + dir;
    if (target < 0 || target >= clips.length) return;
    const next = [...clips];
    const tmp = next[safeClipIdx];
    next[safeClipIdx] = next[target];
    next[target] = tmp;
    commitClips(next);
    setActiveClipIdx(target);
  };

  const reverseClipsOrder = () => {
    if (clips.length <= 1) return;
    commitClips([...clips].reverse());
    setActiveClipIdx(0);
    setStatusMsg(isEn ? "🔄 Reversed clips order!" : "🔄 تم عكس ترتيب المقاطع!");
  };

  const deleteClip = () => {
    if (clips.length === 0) return;
    const next = clips.filter((_, idx) => idx !== safeClipIdx);
    commitClips(next);
    setActiveClipIdx(Math.max(0, safeClipIdx - 1));
    if (next.length === 0) {
      setIsPlaying(false);
      playheadRef.current = 0;
      setPlayheadSec(0);
    }
  };

  // 1-Tap Pro Studio Template Applicator
  const applyStudioTemplate = (tpl: MontageStudioTemplateV69) => {
    setV69Lut(tpl.lutWash);
    setVfxOverlay(tpl.vfx);
    setCinemaBars(tpl.cinemaBars);
    setViralSticker(tpl.sticker);
    setShowRetentionBar(tpl.retentionBar);
    setBrightness(tpl.brightness);
    setContrast(tpl.contrast);
    setSaturation(tpl.saturation);
    setVignette(tpl.vignette);
    if (clips.length > 0) {
      const cycle: CameraMotionKey[] = [tpl.cameraMotion, "zoomOut", "zoomIn", "zoomPunch"];
      commitClips(
        clips.map((c, idx) => ({
          ...c,
          cameraMotion: cycle[idx % cycle.length],
          transitionOut: idx < clips.length - 1 ? tpl.transitionOut : "cut",
        }))
      );
    }
    setStatusMsg(
      isEn ? `🎬 Applied "${tpl.en}" preset!` : `🎬 تم تطبيق قالب "${tpl.ar}" الاحترافي على الفيديو!`
    );
  };

  // 1-Tap FULL AI AUTO-MONTAGE (CapCut AutoCut!)
  const runOneTapAutoMontage = async () => {
    if (clips.length === 0) {
      setStatusMsg(isEn ? "Upload at least 1 video or photo first!" : "ارفع فيديو أو صورة واحدة على الأقل الأول!");
      return;
    }
    setAiLoading(true);
    setAiMsg("");
    try {
      // Auto-Split single long video (>= 6s) into 3-5 crisp retention segments
      let workingClips = [...clips];
      if (workingClips.length === 1) {
        const single = workingClips[0];
        const effDur = getClipEffectiveDuration(single);
        if (effDur >= 6) {
          const segCount = Math.min(5, Math.max(3, Math.round(effDur / 3.6)));
          const segSpan = (single.trimEnd - single.trimStart) / segCount;
          const splitList: MontageClip[] = [];
          for (let si = 0; si < segCount; si++) {
            const segId = si === 0 ? single.id : `clip-${Date.now()}-ac-${si}`;
            if (si > 0) cloneMediaRef(single, segId);
            splitList.push({
              ...single,
              id: segId,
              name: `${single.name} #${si + 1}`,
              trimStart: Number((single.trimStart + si * segSpan).toFixed(2)),
              trimEnd: Number((single.trimStart + (si + 1) * segSpan).toFixed(2)),
            });
          }
          workingClips = splitList;
        }
      }

      const effTotal = getTimelineDuration(workingClips);
      const res = await fetch("/api/montage-director", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic: aiTopic.trim() || (isEn ? "Viral High-Retention Video" : "فيديو فيرال احترافي"),
          clipCount: workingClips.length,
          totalDuration: effTotal,
          dialect,
          adLang,
          vibe: isEn ? "Fast viral CapCut retention edit" : "مونتاج سريع احترافي يخطف الانتباه",
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Auto-Montage failed");

      if (data.recommendedV69Lut && MONTAGE_LUT_PRESETS_V69.some((l) => l.key === data.recommendedV69Lut)) {
        setV69Lut(data.recommendedV69Lut as MontageLutKeyV69);
      }
      if (typeof data.brightness === "number") setBrightness(Math.max(75, Math.min(130, data.brightness)));
      if (typeof data.contrast === "number") setContrast(Math.max(85, Math.min(140, data.contrast)));
      if (typeof data.saturation === "number") setSaturation(Math.max(0, Math.min(155, data.saturation)));
      if (typeof data.vignette === "number") setVignette(Math.max(0, Math.min(65, data.vignette)));
      if (data.recommendedVfx && MONTAGE_VFX_OPTIONS.some((v) => v.id === data.recommendedVfx)) {
        setVfxOverlay(data.recommendedVfx as MontageVfxKey);
      }
      if (typeof data.cinemaBars === "boolean") setCinemaBars(data.cinemaBars);
      if (data.recommendedSticker && MONTAGE_STICKER_OPTIONS_V69.some((s) => s.key === data.recommendedSticker)) {
        setViralSticker(data.recommendedSticker as MontageStickerKeyV69);
      }
      setShowRetentionBar(true);

      const motionCycle: CameraMotionKey[] = ["zoomIn", "zoomOut", "zoomPunch", "zoomOutPunch", "panRight", "zoomIn"];
      const validMotions: CameraMotionKey[] = ["zoomIn", "zoomOut", "zoomPunch", "zoomOutPunch", "panLeft", "panRight", "handheld", "none"];
      const transPool: MontageTransKey[] = ["whip", "zoom", "zoomOut", "flash", "lightLeak", "shutter", "dissolve"];
      const recTrans: MontageTransKey =
        data.recommendedTransition && TRANSITIONS.some((t) => t.id === data.recommendedTransition)
          ? (data.recommendedTransition as MontageTransKey)
          : "whip";

      const enhanced = workingClips.map((c, idx) => {
        const m =
          Array.isArray(data.perClipMotions) && validMotions.indexOf(data.perClipMotions[idx]) !== -1
            ? (data.perClipMotions[idx] as CameraMotionKey)
            : motionCycle[idx % motionCycle.length];
        return {
          ...c,
          cameraMotion: m,
          transitionOut:
            idx < workingClips.length - 1
              ? idx % 2 === 0
                ? recTrans
                : transPool[(idx + 1) % transPool.length]
              : ("cut" as MontageTransKey),
        };
      });
      commitClips(enhanced);
      setActiveClipIdx(0);

      // If user pasted a real script, prefer syncing their exact words; otherwise use AI captions
      if (pasteScript.trim()) {
        const synced = splitScriptToTimedCaptionsV72(pasteScript, effTotal);
        setCaptions(
          synced.map((s, idx) => ({
            id: `scap-${Date.now()}-${idx}`,
            startSec: s.startSec,
            endSec: s.endSec,
            text: s.text,
            style: idx % 2 === 0 ? "hormozi" : "gold",
            anim: "karaoke",
            posY: "bottom",
            scale: 1,
          }))
        );
        setActiveCapIdx(0);
      } else if (Array.isArray(data.timedCaptions) && data.timedCaptions.length > 0) {
        const validAnims: CaptionAnimKey[] = ["karaoke", "typewriter", "bouncePop", "slideUp", "zoomBurst", "glowWave"];
        setCaptions(
          data.timedCaptions.map((cap: Partial<TimedCaption>, i: number) => ({
            id: `aicap-${Date.now()}-${i}`,
            startSec: Math.max(0, Number(cap.startSec) || 0),
            endSec: Math.min(effTotal, Number(cap.endSec) || Math.min(effTotal, (i + 1) * 2.5)),
            text: String(cap.text || ""),
            style:
              cap.style && ["hormozi", "gold", "neon", "lowerThird", "glass", "fire"].indexOf(cap.style) !== -1
                ? (cap.style as CaptionStyleKey)
                : "hormozi",
            anim:
              cap.anim && validAnims.indexOf(cap.anim) !== -1
                ? (cap.anim as CaptionAnimKey)
                : "karaoke",
            posY: "bottom",
            scale: 1,
          }))
        );
        setActiveCapIdx(0);
      }

      if (data.voiceoverScript) setVoScript(String(data.voiceoverScript));
      setSfxEnabled(true);
      playheadRef.current = 0;
      setPlayheadSec(0);

      const msg = isEn
        ? `✨ Auto-Montage complete! ${enhanced.length} Zoom In/Out cuts + Synced Captions + Colors + Cinema SFX (Original Audio Kept, Zero Music)!`
        : `✨ تم المونتاج الذكي بالكامل! (${enhanced.length} مقاطع زووم إن/أوت + كابشن متزامن + ألوان + مؤثرات صوتية مع الحفاظ على الصوت الأصلي وبدون موسيقى!)`;
      setAiMsg(msg);
      setStatusMsg(msg);
    } catch (err: unknown) {
      setAiMsg(isEn ? `Error: ${err instanceof Error ? err.message : "Failed"}` : "تعذر المونتاج التلقائي، جرّب تاني.");
    } finally {
      setAiLoading(false);
    }
  };

  // V73 Feature #1: TRUE AUTO-CAPTIONS FROM UPLOADED VIDEO AUDIO (CapCut Pro Style!)
  const handleAutoTranscribeCaptions = async () => {
    const targetClip =
      (activeClip && activeClip.kind === "video" ? activeClip : clips.find((c) => c.kind === "video")) || null;
    if (!targetClip) {
      setStatusMsg(isEn ? "Upload a video with speech first!" : "ارفع فيديو فيه كلام الأول عشان نفرّغه تلقائياً!");
      return;
    }
    const rawBuf = rawVideoBufMapRef.current.get(targetClip.id);
    if (!rawBuf) {
      setStatusMsg(isEn ? "Audio data unavailable for this clip." : "تعذر قراءة الصوت من الفيديو ده.");
      return;
    }
    setAutoCaptionLoading(true);
    setStatusMsg(
      isEn
        ? "🎙️ Listening to your video audio & generating synced captions..."
        : "🎙️ جاري الاستماع لصوت الفيديو وتفريغ الكلام لكابشن متزامن..."
    );
    let tmpCtx: AudioContext | null = null;
    try {
      tmpCtx = new AudioContext();
      const decoded = await tmpCtx.decodeAudioData(rawBuf.slice(0));
      const wavB64 = encodeAudioBufferTo16kWavBase64V73(decoded, 65);
      const res = await fetch("/api/transcribe-captions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          audioBase64: wavB64,
          totalDuration: Math.min(65, decoded.duration || totalDuration),
          adLang,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Transcription failed");
      if (Array.isArray(data.captions) && data.captions.length > 0) {
        const mapped: TimedCaption[] = data.captions.map(
          (cp: { startSec: number; endSec: number; text: string }, idx: number) => ({
            id: `trcap-${Date.now()}-${idx}`,
            startSec: Number(cp.startSec) || 0,
            endSec: Math.min(totalDuration, Number(cp.endSec) || 2),
            text: String(cp.text || ""),
            style: idx % 2 === 0 ? "hormozi" : "gold",
            anim: "karaoke",
            posY: "bottom",
            scale: 1,
          })
        );
        setCaptions(mapped);
        setActiveCapIdx(0);
        if (data.fullTranscript) setPasteScript(String(data.fullTranscript));
        setDockTab("text");
        setStatusMsg(
          isEn
            ? `✅ Auto-transcribed ${mapped.length} synced viral captions from your video!`
            : `✅ تم تفريغ صوت الفيديو بنجاح إلى ${mapped.length} كابشن متزامن!`
        );
      } else {
        setStatusMsg(isEn ? "No clear speech detected in video." : "لم يتم رصد كلام واضح في الفيديو.");
      }
    } catch (err: unknown) {
      setStatusMsg(
        isEn
          ? `Auto-Captions error: ${err instanceof Error ? err.message : "Failed"}`
          : `تعذر التفريغ التلقائي: ${err instanceof Error ? err.message : "جرّب فيديو أقصر"}`
      );
    } finally {
      if (tmpCtx) tmpCtx.close().catch(() => {});
      setAutoCaptionLoading(false);
    }
  };

  // V73 Feature #2: AUTO SILENCE REMOVER / SMART JUMP-CUT
  const handleRemoveSilences = async () => {
    if (!activeClip || activeClip.kind !== "video") {
      setStatusMsg(isEn ? "Select a video clip with speech first!" : "اختار مقطع فيديو فيه كلام الأول لحذف السكوت!");
      return;
    }
    const rawBuf = rawVideoBufMapRef.current.get(activeClip.id);
    if (!rawBuf) {
      setStatusMsg(isEn ? "Audio buffer unavailable." : "تعذر تحليل صوت المقطع ده.");
      return;
    }
    setSilenceRemoving(true);
    setStatusMsg(isEn ? "✂️ Analyzing audio & cutting dead-air silences..." : "✂️ جاري تحليل الصوت وحذف لحظات السكوت تلقائياً...");
    let tmpCtx: AudioContext | null = null;
    try {
      tmpCtx = new AudioContext();
      const decoded = await tmpCtx.decodeAudioData(rawBuf.slice(0));
      const segs = detectSpeechSegmentsV73(decoded, activeClip.trimStart, activeClip.trimEnd, 0.48);
      if (segs.length <= 1 && Math.abs(segs[0].endSec - segs[0].startSec - (activeClip.trimEnd - activeClip.trimStart)) < 0.4) {
        setStatusMsg(isEn ? "✅ No long silences found — your clip is already tight!" : "✅ مفيش لحظات سكوت طويلة — المقطع سريع ومشدود بالفعل!");
        return;
      }
      const newClips: MontageClip[] = segs.map((seg, idx) => {
        const segId = idx === 0 ? activeClip.id : `clip-${Date.now()}-jc-${idx}`;
        if (idx > 0) cloneMediaRef(activeClip, segId);
        return {
          ...activeClip,
          id: segId,
          name: `${activeClip.name} ⚡${idx + 1}`,
          trimStart: seg.startSec,
          trimEnd: seg.endSec,
          transitionOut: "cut",
        };
      });
      const next = [...clips];
      next.splice(safeClipIdx, 1, ...newClips);
      commitClips(next);
      setActiveClipIdx(safeClipIdx);
      const savedSec = Math.max(
        0,
        activeClip.trimEnd - activeClip.trimStart - segs.reduce((a, b) => a + (b.endSec - b.startSec), 0)
      );
      setStatusMsg(
        isEn
          ? `✂️ Removed ${savedSec.toFixed(1)}s of silence across ${newClips.length} snappy jump-cuts!`
          : `✂️ تم حذف ${savedSec.toFixed(1)} ثانية سكوت وتقسيم المقطع إلى ${newClips.length} لقطات سريعة!`
      );
    } catch {
      setStatusMsg(isEn ? "Could not analyze audio for silence removal." : "تعذر تحليل الصوت لحذف السكوت.");
    } finally {
      if (tmpCtx) tmpCtx.close().catch(() => {});
      setSilenceRemoving(false);
    }
  };

  // Convert Pasted Script into Synced Viral Captions in 1 Click
  const handleSplitScriptToCaptions = () => {
    if (!pasteScript.trim() || totalDuration <= 0.5) return;
    const chunks = splitScriptToTimedCaptionsV72(pasteScript, totalDuration);
    setCaptions(
      chunks.map((c, idx) => ({
        id: `cap-${Date.now()}-${idx}`,
        startSec: c.startSec,
        endSec: c.endSec,
        text: c.text,
        style: idx % 2 === 0 ? "hormozi" : "gold",
        anim: "karaoke",
        posY: "bottom",
        scale: 1,
      }))
    );
    setActiveCapIdx(0);
    setStatusMsg(
      isEn
        ? `⚡ Created ${chunks.length} synced viral captions from your script!`
        : `⚡ تم تحويل السكريبت إلى ${chunks.length} كابشن متزامن تلقائياً على طول الفيديو!`
    );
  };

  const addCaption = () => {
    const st = Number(Math.min(Math.max(0, playheadSec), Math.max(0, totalDuration - 0.5)).toFixed(2));
    const en = Number(Math.min(Math.max(2, totalDuration), st + 2.5).toFixed(2));
    const item: TimedCaption = {
      id: `cap-${Date.now()}`,
      startSec: st,
      endSec: en,
      text: isEn ? "Bold Caption Here" : "اكتب جملة جذابة هنا",
      style: "hormozi",
      anim: "karaoke",
      posY: "bottom",
      scale: 1,
    };
    setCaptions((prev) => [...prev, item]);
    setActiveCapIdx(captions.length);
  };

  const updateCaption = <K extends keyof TimedCaption>(field: K, value: TimedCaption[K]) => {
    setCaptions((prev) => prev.map((c, idx) => (idx === safeCapIdx ? { ...c, [field]: value } : c)));
  };

  const deleteCaption = () => {
    if (captions.length === 0) return;
    setCaptions((prev) => prev.filter((_, idx) => idx !== safeCapIdx));
    setActiveCapIdx(Math.max(0, safeCapIdx - 1));
  };

  // Generate Human AI Voiceover (ZERO MUSIC!)
  const generateAiVoiceover = async () => {
    const script =
      voScript.trim() ||
      pasteScript.trim() ||
      captions.map((c) => c.text.trim()).filter(Boolean).join(". ");
    if (!script) {
      setStatusMsg(isEn ? "Write a voiceover script first." : "اكتب نص التعليق الصوتي الأول.");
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
          style: isEn ? "natural confident narrator" : "مذيع بشري طبيعي واضح وجذاب",
        }),
      });
      if (!res.ok) throw new Error("Voiceover failed");
      const arr = await res.arrayBuffer();
      voBufRef.current = arr;
      setVoUrl(replaceTrackedBlobUrl("montage:vo", new Blob([arr], { type: "audio/wav" })));
      setVoEnabled(true);
      setStatusMsg(isEn ? "🎙️ Human voiceover ready (Zero Music)!" : "🎙️ التعليق الصوتي البشري جاهز (بدون موسيقى)!");
    } catch {
      setStatusMsg(isEn ? "Voiceover failed." : "تعذر توليد الصوت البشري.");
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
        setVoUrl(replaceTrackedBlobUrl("montage:vo", blob));
        setVoEnabled(true);
        setStatusMsg(isEn ? "🎙️ Mic voice recorded!" : "🎙️ تم تسجيل صوتك وربطه بالفيديو!");
      };
      micRecorderRef.current = rec;
      rec.start();
      setMicRecording(true);
    } catch {
      setStatusMsg(isEn ? "Mic permission denied." : "اسمح بصلاحية الميكروفون للتسجيل.");
    }
  };

  // Test SFX button
  const testSfx = (kind: "whoosh" | "pop" | "boom" | "shutter") => {
    try {
      if (!previewAudioCtxRef.current && typeof window !== "undefined") {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (AudioCtx) previewAudioCtxRef.current = new AudioCtx();
      }
      const pCtx = previewAudioCtxRef.current;
      if (pCtx) {
        if (pCtx.state === "suspended") pCtx.resume().catch(() => {});
        playCinemaSfxV70(pCtx, pCtx.destination, pCtx.currentTime + 0.01, kind, 0.95);
      }
    } catch {
      // ignore
    }
  };

  const exportFramePng = () => {
    const c = canvasRef.current;
    if (!c) return;
    const a = document.createElement("a");
    a.href = c.toDataURL("image/png");
    a.download = `wamda-montage-frame.png`;
    a.click();
  };

  // V72 MASTER EXPORT: SMOOTH VIDEO PLAYBACK + REAL ORIGINAL VIDEO AUDIO + VOICEOVER + CINEMA SFX (ZERO MUSIC!)
  const exportMontageVideo = async () => {
    if (exporting || clips.length === 0) return;
    setExporting(true);
    setExportProgress(0);
    setExportedUrl(null);
    setIsPlaying(false);
    activeVideoKeyRef.current = "";
    setStatusMsg(
      isEn
        ? `🎬 Rendering ${quality} HD Video (Original Audio + SFX + Zero Music)...`
        : `🎬 جاري تصدير الفيديو بجودة ${quality} (مع الصوت الأصلي والمؤثرات — بدون موسيقى)...`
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
      if (audioCtx.state === "suspended") await audioCtx.resume();
      const dest = audioCtx.createMediaStreamDestination();
      const tStart = audioCtx.currentTime + 0.08;

      // 1. REAL ORIGINAL VIDEO AUDIO MIXING (Sample-accurate across trims, splits & speed!)
      const decodedCache = new Map<string, AudioBuffer>();
      let cursor = 0;
      for (let i = 0; i < clips.length; i++) {
        const c = clips[i];
        const effDur = getClipEffectiveDuration(c);
        if (c.kind === "video" && !c.muted && c.volume > 0.01) {
          try {
            let decoded = decodedCache.get(c.url);
            if (!decoded) {
              const rawBuf = rawVideoBufMapRef.current.get(c.id);
              if (rawBuf) {
                decoded = await audioCtx.decodeAudioData(rawBuf.slice(0));
                decodedCache.set(c.url, decoded);
              }
            }
            if (decoded) {
              const srcNode = audioCtx.createBufferSource();
              srcNode.buffer = decoded;
              srcNode.playbackRate.value = Math.max(0.25, c.speed || 1);
              const gainNode = audioCtx.createGain();
              // Gentle ducking if AI voiceover is also active
              gainNode.gain.value = voEnabled && voBufRef.current ? c.volume * 0.35 : c.volume;
              srcNode.connect(gainNode);
              connectWithStudioEnhancerV73(audioCtx, gainNode, dest, studioVoiceEnhance);
              const offset = Math.max(0, Math.min(c.trimStart, Math.max(0, decoded.duration - 0.1)));
              const srcDur = Math.max(0.1, Math.min(c.trimEnd - c.trimStart, decoded.duration - offset));
              srcNode.start(tStart + cursor, offset, srcDur);
            }
          } catch {
            // Video clip might not have an audio track (e.g. silent screen recording) — skip gracefully
          }
        }
        cursor += effDur;
      }

      // 2. Optional Human AI Voiceover / Mic Recording
      if (voEnabled && voBufRef.current) {
        try {
          const decodedVo = await audioCtx.decodeAudioData(voBufRef.current.slice(0));
          const voSrc = audioCtx.createBufferSource();
          voSrc.buffer = decodedVo;
          const voGain = audioCtx.createGain();
          voGain.gain.value = 1.08;
          voSrc.connect(voGain);
          connectWithVoicePresetV93(audioCtx, voGain, dest, voiceFxPreset, studioVoiceEnhance);
          voSrc.start(tStart);
        } catch {
          // ignore
        }
      }

      // 3. V70 Pure Cinema SFX (Hook Boom + Transition Whoosh/Shutter + Caption Pops — ZERO MUSIC!)
      if (sfxEnabled) {
        scheduleAllAutoSfxV70(
          audioCtx,
          dest,
          tStart,
          clips.map((c) => getClipEffectiveDuration(c)),
          clips.map((c) => c.transitionOut),
          captions.filter((cp) => cp.text.trim().length > 0).map((cp) => cp.startSec),
          customSfxMarkers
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
        videoBitsPerSecond: quality === "1080p" ? 7500000 : 4500000,
      });
      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunks.push(e.data);
      };

      const donePromise = new Promise<Blob>((resolve) => {
        recorder.onstop = () =>
          resolve(new Blob(chunks, { type: chosenMime || (isMp4 ? "video/mp4" : "video/webm") }));
      });

      recorder.start();

      // Pre-seek first video clip cleanly before loop starts
      if (clips[0] && clips[0].kind === "video") {
        const v0 = videoMapRef.current.get(clips[0].id);
        if (v0) {
          try {
            v0.currentTime = clips[0].trimStart;
          } catch {
            // ignore
          }
        }
      }

      const startWall = performance.now();
      await new Promise<void>((resolve) => {
        const step = (now: number) => {
          const elapsed = (now - startWall) / 1000;
          renderMontageFrame(ctx, outCanvas.width, outCanvas.height, Math.min(elapsed, totalDuration - 0.02), clips, true);
          setExportProgress(Math.min(99, Math.round((elapsed / totalDuration) * 100)));
          if (elapsed < totalDuration) {
            requestAnimationFrame(step);
          } else {
            resolve();
          }
        };
        requestAnimationFrame(step);
      });

      // Stop all video elements after export
      videoMapRef.current.forEach((v) => {
        if (!v.paused) v.pause();
      });

      recorder.stop();
      let finalBlob = await donePromise;
      if (isMp4) {
        finalBlob = await patchMp4DurationV72(finalBlob, totalDuration);
      }

      setExportedExt(isMp4 ? "mp4" : "webm");
      setExportedUrl(replaceTrackedBlobUrl("montage:export", finalBlob));
      setExportProgress(100);
      setStatusMsg(
        isEn
          ? `✅ ${quality} Video ready (${totalDuration.toFixed(1)}s — Original Audio + SFX, Zero Music)!`
          : `✅ الفيديو جاهز بجودة ${quality} (${totalDuration.toFixed(1)} ثانية — بالصوت الأصلي والمؤثرات وبدون موسيقى)!`
      );
    } catch (err: unknown) {
      setStatusMsg(
        isEn
          ? `Export error: ${err instanceof Error ? err.message : "Failed"}`
          : `حصل خطأ في التصدير: ${err instanceof Error ? err.message : "جرّب تاني"}`
      );
    } finally {
      if (audioCtx) {
        audioCtx.close().catch(() => {});
      }
      setExporting(false);
    }
  };

  return (
    <div className="space-y-3">
      {/* Hidden voiceover preview audio element */}
      {voUrl && <audio ref={voAudioElRef} src={voUrl} className="hidden" />}

      {/* TOP CAPCUT STUDIO HEADER */}
      <div className="rounded-3xl bg-gradient-to-br from-slate-900 via-[#0d0a1a] to-rose-950/70 border border-white/15 p-3.5 shadow-2xl">
        <div className="flex items-center justify-between gap-2">
          <div>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-black bg-amber-400/20 text-amber-200 border border-amber-400/40 mb-1">
              🎞️ V73 ULTRA CREATOR NLE PRO • 🔇 {isEn ? "ZERO MUSIC" : "بدون موسيقى"}
            </span>
            <h2 className="text-base font-black text-white">
              {isEn ? "Pro Video Montage Studio" : "استوديو المونتاج الاحترافي V73"}
            </h2>
            <p className="text-[11px] text-white/65">
              {isEn
                ? "Real original audio + smooth export + PiP B-Roll + 1-Tap AI AutoCut + Cinema SFX"
                : "صوت الفيديو الأصلي كامل + تصدير ناعم بدون تقطيع + طبقات صور PiP + مونتاج ذكي بضغطة واحدة"}
            </p>
          </div>
          <label className="shrink-0 px-3.5 py-2.5 rounded-2xl bg-gradient-to-r from-amber-400 via-rose-500 to-fuchsia-600 text-white font-black text-xs shadow-lg cursor-pointer active:scale-95 transition">
            <span>{uploadingMedia ? "⏳..." : isEn ? "+ Add Media" : "+ إضافة فيديو/صور"}</span>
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

      {/* CLEAN CAPCUT EMPTY STATE WHEN NO MEDIA UPLOADED YET */}
      {clips.length === 0 ? (
        <div className="rounded-3xl bg-gradient-to-b from-white/[0.05] to-black/60 border-2 border-dashed border-amber-400/40 p-8 text-center space-y-4 shadow-2xl">
          <div className="w-16 h-16 mx-auto rounded-3xl bg-gradient-to-br from-amber-400/25 to-rose-500/25 border border-amber-400/40 flex items-center justify-center text-3xl">
            🎬
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-black text-white">
              {isEn ? "Start a New Pro Montage Project" : "ابدأ مشروع مونتاج احترافي جديد"}
            </h3>
            <p className="text-xs text-white/65 max-w-sm mx-auto">
              {isEn
                ? "Upload 1 or more videos/photos from your phone. Original audio is preserved 100%, with 1-tap Zoom In/Out, synced captions, PiP overlays & Cinema SFX."
                : "ارفع فيديو أو أكتر (أو صور) من موبايلك — صوت الفيديو الأصلي محفوظ 100% مع قص ذكي، زووم إن وأوت، كابشن متزامن، وطبقات صور بدون موسيقى."}
            </p>
          </div>
          <label className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-amber-400 via-rose-500 to-fuchsia-600 text-white font-black text-sm shadow-xl cursor-pointer active:scale-95 transition">
            <span>📁 {isEn ? "Choose Videos or Photos" : "اختر فيديوهات أو صور من الموبايل"}</span>
            <input
              type="file"
              accept="video/*,image/*"
              multiple
              onChange={handleAddMediaFiles}
              className="hidden"
            />
          </label>
        </div>
      ) : (
        <>
          {/* 1-TAP AI AUTO-MONTAGE BAR (CAPCUT AUTOCUT) */}
          <div className="rounded-2xl bg-gradient-to-r from-indigo-950/90 via-fuchsia-950/75 to-amber-950/80 border border-amber-400/40 p-3 space-y-2 shadow-xl">
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={aiTopic}
                onChange={(e) => setAiTopic(e.target.value)}
                placeholder={
                  isEn
                    ? "Topic (optional) — 1-Tap AutoCut splits, zooms, colors & adds SFX..."
                    : "موضوع الفيديو (اختياري) — بضغطة واحدة يقص ويظبط الزووم والألوان والكتابة والصوتيات..."
                }
                className="flex-1 rounded-xl bg-black/45 border border-white/15 px-3 py-2 text-xs text-white placeholder:text-white/45"
              />
              <button
                type="button"
                onClick={runOneTapAutoMontage}
                disabled={aiLoading}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-400 via-rose-500 to-fuchsia-600 text-white font-black text-xs shadow-lg active:scale-95 transition disabled:opacity-50 shrink-0"
              >
                {aiLoading
                  ? isEn
                    ? "✨ Auto-Editing..."
                    : "✨ جاري المونتاج التلقائي..."
                  : isEn
                  ? "✨ 1-Tap AI Auto-Montage"
                  : "✨ منتج الفيديو بضغطة واحدة"}
              </button>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={handleAutoTranscribeCaptions}
                disabled={autoCaptionLoading}
                className="py-1.5 px-2.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/40 text-emerald-200 font-black text-[11px] active:scale-95 disabled:opacity-50"
              >
                {autoCaptionLoading
                  ? isEn
                    ? "⏳ Transcribing Audio..."
                    : "⏳ جاري تفريغ الكلام..."
                  : isEn
                  ? "🎙️ Auto-Captions from Video"
                  : "🎙️ اكتب كلام الفيديو تلقائياً"}
              </button>
              <button
                type="button"
                onClick={handleRemoveSilences}
                disabled={silenceRemoving}
                className="py-1.5 px-2.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/40 text-cyan-200 font-black text-[11px] active:scale-95 disabled:opacity-50"
              >
                {silenceRemoving
                  ? isEn
                    ? "⏳ Cutting Silences..."
                    : "⏳ جاري حذف السكوت..."
                  : isEn
                  ? "✂️ Auto Remove Silences"
                  : "✂️ احذف السكوت تلقائياً"}
              </button>
            </div>
            {aiMsg && (
              <div className="rounded-xl bg-black/45 border border-amber-400/30 px-2.5 py-1.5 text-[11px] font-bold text-amber-200">
                {aiMsg}
              </div>
            )}
          </div>

          {/* LIVE MONITOR STAGE */}
          <div className="rounded-3xl bg-[#05050a] border border-white/15 p-3 space-y-2.5 shadow-2xl">
            {/* Aspect Ratio & Quick Top Actions */}
            <div className="flex items-center justify-between gap-1.5 flex-wrap">
              <div className="flex items-center gap-1">
                {(["9:16", "4:5", "1:1", "16:9"] as MontageRatioKey[]).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRatio(r)}
                    className={`px-2 py-1 rounded-lg text-[10px] font-black transition ${
                      ratio === r ? "bg-amber-400 text-slate-950" : "bg-white/10 text-white/70"
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleUndo}
                  disabled={undoStack.length === 0}
                  className="px-2 py-1 rounded-lg bg-white/10 text-[10px] font-black text-white disabled:opacity-30"
                >
                  ↩️ {isEn ? "Undo" : "تراجع"}
                </button>
                <span className="text-[10px] font-mono text-amber-300 bg-black/60 px-2 py-1 rounded-lg border border-white/10">
                  {fmtTime(playheadSec)} / {fmtTime(totalDuration)}
                </span>
              </div>
            </div>

            {/* Canvas Monitor */}
            <div className="relative flex justify-center bg-black rounded-2xl overflow-hidden border border-white/10">
              <canvas
                ref={canvasRef}
                onClick={togglePlay}
                className="max-h-[340px] w-auto object-contain cursor-pointer"
              />
              {!isPlaying && (
                <button
                  type="button"
                  onClick={togglePlay}
                  className="absolute inset-0 m-auto w-14 h-14 rounded-full bg-black/65 border border-white/30 text-white text-xl flex items-center justify-center shadow-2xl active:scale-90 transition"
                >
                  ▶
                </button>
              )}
            </div>

            {/* Tactile Scrub Bar + CapCut Quick Action Strip */}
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
              className="w-full accent-amber-400"
            />

            <div className="flex items-center justify-between gap-1.5 flex-wrap">
              <button
                type="button"
                onClick={togglePlay}
                className="px-3 py-1.5 rounded-xl bg-amber-400 text-slate-950 font-black text-xs active:scale-95"
              >
                {isPlaying ? (isEn ? "⏸ Pause" : "⏸ إيقاف") : isEn ? "▶ Play" : "▶ تشغيل"}
              </button>
              <div className="flex items-center gap-1 flex-wrap">
                <button
                  type="button"
                  onClick={splitClipAtPlayhead}
                  className="px-2.5 py-1.5 rounded-xl bg-rose-500/20 border border-rose-400/40 text-rose-200 font-black text-[11px] active:scale-95"
                >
                  ✂️ {isEn ? "Split" : "قص هنا"}
                </button>
                <button
                  type="button"
                  onClick={duplicateClip}
                  className="px-2 py-1.5 rounded-xl bg-white/10 text-white text-[11px] font-bold active:scale-95"
                >
                  📋
                </button>
                <button
                  type="button"
                  onClick={reverseClipsOrder}
                  disabled={clips.length <= 1}
                  className="px-2 py-1.5 rounded-xl bg-white/10 text-white text-[11px] font-bold disabled:opacity-30"
                >
                  🔄
                </button>
                <button
                  type="button"
                  onClick={deleteClip}
                  className="px-2 py-1.5 rounded-xl bg-rose-500/20 text-rose-200 text-[11px] font-bold"
                >
                  🗑️
                </button>
              </div>
            </div>

            {/* MULTI-TRACK VISUAL FILMSTRIP TIMELINE */}
            <div className="space-y-1.5 pt-1">
              {/* Track 1: Video/Photo Filmstrip */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
                {clips.map((c, idx) => {
                  const eff = getClipEffectiveDuration(c);
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setActiveClipIdx(idx)}
                      className={`relative shrink-0 w-24 h-14 rounded-xl overflow-hidden border-2 transition ${
                        idx === safeClipIdx
                          ? "border-amber-400 shadow-lg scale-[1.02]"
                          : "border-white/15 opacity-75"
                      }`}
                    >
                      {c.thumbUrl ? (
                        <img src={c.thumbUrl} alt={c.name} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full bg-slate-800 flex items-center justify-center text-xs">🎞️</div>
                      )}
                      <div className="absolute inset-x-0 bottom-0 bg-black/75 px-1 py-0.5 flex items-center justify-between text-[9px] font-bold text-white">
                        <span className="truncate">{eff.toFixed(1)}s</span>
                        <span className="text-amber-300">{c.speed !== 1 ? `${c.speed}x` : c.cameraMotion !== "none" ? "🎥" : ""}</span>
                      </div>
                    </button>
                  );
                })}
                <label className="shrink-0 w-14 h-14 rounded-xl border-2 border-dashed border-white/25 hover:border-amber-400 flex items-center justify-center text-xl text-white/70 cursor-pointer">
                  +
                  <input type="file" accept="video/*,image/*" multiple onChange={handleAddMediaFiles} className="hidden" />
                </label>
              </div>

              {/* Track 2: PiP Overlays Strip */}
              {pips.length > 0 && (
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                  <span className="text-[9px] font-black text-cyan-300 shrink-0">🖼️ PiP:</span>
                  {pips.map((p, idx) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        setActivePipIdx(idx);
                        setDockTab("pip");
                      }}
                      className={`shrink-0 px-2 py-1 rounded-lg text-[10px] font-bold border ${
                        idx === safePipIdx && dockTab === "pip"
                          ? "bg-cyan-400 text-slate-950 border-cyan-300"
                          : "bg-cyan-500/15 text-cyan-200 border-cyan-400/30"
                      }`}
                    >
                      {p.name} ({p.startSec.toFixed(1)}–{p.endSec.toFixed(1)}s)
                    </button>
                  ))}
                </div>
              )}

              {/* Track 3: Timed Captions Strip */}
              {captions.length > 0 && (
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                  <span className="text-[9px] font-black text-emerald-300 shrink-0">💬 T:</span>
                  {captions.map((cp, idx) => (
                    <button
                      key={cp.id}
                      type="button"
                      onClick={() => {
                        setActiveCapIdx(idx);
                        setDockTab("text");
                      }}
                      className={`shrink-0 max-w-[140px] truncate px-2 py-1 rounded-lg text-[10px] font-bold border ${
                        idx === safeCapIdx && dockTab === "text"
                          ? "bg-emerald-400 text-slate-950 border-emerald-300"
                          : "bg-emerald-500/15 text-emerald-200 border-emerald-400/30"
                      }`}
                    >
                      {cp.text || "..."}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* CAPCUT 6-TAB BOTTOM DOCK */}
          <div className="grid grid-cols-6 gap-1 rounded-2xl bg-black/55 border border-white/12 p-1">
            {(
              [
                { id: "edit", icon: "✂️", ar: "تحرير", en: "Edit" },
                { id: "pip", icon: "🖼️", ar: "طبقة", en: "PiP" },
                { id: "text", icon: "💬", ar: "نص", en: "Text" },
                { id: "color", icon: "🎨", ar: "ألوان", en: "Color" },
                { id: "audio", icon: "🔊", ar: "صوت", en: "Audio" },
                { id: "export", icon: "🎬", ar: "تصدير", en: "Export" },
              ] as Array<{ id: DockTabKey; icon: string; ar: string; en: string }>
            ).map((tb) => (
              <button
                key={tb.id}
                type="button"
                onClick={() => setDockTab(tb.id)}
                className={`py-2 rounded-xl text-[10px] font-black transition active:scale-95 ${
                  dockTab === tb.id
                    ? "bg-gradient-to-r from-amber-400 to-rose-500 text-slate-950 shadow"
                    : "text-white/70 hover:text-white"
                }`}
              >
                <div className="text-sm leading-none mb-0.5">{tb.icon}</div>
                <div>{isEn ? tb.en : tb.ar}</div>
              </button>
            ))}
          </div>

          {/* TAB 1: EDIT (Templates, Trim, Speed, Zoom/Camera Motion, Transform, Transitions) */}
          {dockTab === "edit" && activeClip && (
            <div className="rounded-3xl bg-white/[0.04] border border-white/12 p-3.5 space-y-3">
              {/* 4 Instant Pro Studio Templates */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                {MONTAGE_PRO_TEMPLATES_V69.map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => applyStudioTemplate(tpl)}
                    className="p-2 rounded-xl bg-black/45 hover:bg-amber-500/20 border border-white/12 text-right transition active:scale-95"
                  >
                    <div className="text-[11px] font-black text-white">
                      {tpl.badge} {isEn ? tpl.en : tpl.ar}
                    </div>
                  </button>
                ))}
              </div>

              {/* Clip Header + Reorder */}
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-black text-amber-300 truncate">✂️ {activeClip.name}</span>
                <div className="flex items-center gap-1">
                  <button type="button" onClick={() => moveClip(-1)} disabled={safeClipIdx === 0} className="px-2 py-1 rounded-lg bg-white/10 text-xs disabled:opacity-30">⬅️</button>
                  <button type="button" onClick={() => moveClip(1)} disabled={safeClipIdx === clips.length - 1} className="px-2 py-1 rounded-lg bg-white/10 text-xs disabled:opacity-30">➡️</button>
                </div>
              </div>

              {/* Trim In / Trim Out */}
              <div className="grid grid-cols-2 gap-2">
                <div className="rounded-xl bg-black/35 border border-white/10 p-2">
                  <div className="flex justify-between text-[10px] text-white/70 mb-1">
                    <span>{isEn ? "Trim Start" : "بداية المقطع"}</span>
                    <span className="font-mono text-amber-300">{activeClip.trimStart.toFixed(1)}s</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={Math.max(0.4, activeClip.trimEnd - 0.4)}
                    step={0.1}
                    value={activeClip.trimStart}
                    onChange={(e) => updateClip("trimStart", parseFloat(e.target.value))}
                    className="w-full accent-amber-400"
                  />
                </div>
                <div className="rounded-xl bg-black/35 border border-white/10 p-2">
                  <div className="flex justify-between text-[10px] text-white/70 mb-1">
                    <span>{isEn ? "Trim End" : "نهاية المقطع"}</span>
                    <span className="font-mono text-amber-300">{activeClip.trimEnd.toFixed(1)}s</span>
                  </div>
                  <input
                    type="range"
                    min={Math.min(activeClip.sourceDuration, activeClip.trimStart + 0.4)}
                    max={Math.max(1, activeClip.sourceDuration)}
                    step={0.1}
                    value={activeClip.trimEnd}
                    onChange={(e) => updateClip("trimEnd", parseFloat(e.target.value))}
                    className="w-full accent-amber-400"
                  />
                </div>
              </div>

              {/* Speed Ramp */}
              <div className="space-y-1.5">
                <div className="text-[11px] font-black text-white/85">⚡ {isEn ? "Speed" : "سرعة المقطع"}</div>
                <div className="grid grid-cols-6 gap-1">
                  {SPEED_OPTIONS.map((sp) => (
                    <button
                      key={sp}
                      type="button"
                      onClick={() => updateClip("speed", sp)}
                      className={`py-1.5 rounded-xl text-[10px] font-black border ${
                        activeClip.speed === sp
                          ? "bg-amber-400 text-slate-950 border-amber-300"
                          : "bg-white/5 border-white/10 text-white/75"
                      }`}
                    >
                      {sp}x
                    </button>
                  ))}
                </div>
              </div>

              {/* Camera Motion (Zoom In, Zoom Out, Punch, Pan, Handheld) */}
              <div className="space-y-1.5">
                <div className="text-[11px] font-black text-white/85">🎥 {isEn ? "Zoom & Camera Motion" : "حركة الكاميرا (زووم إن / زووم أوت)"}</div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                  {CAMERA_MOTION_OPTIONS.map((cm) => (
                    <button
                      key={cm.id}
                      type="button"
                      onClick={() => updateClip("cameraMotion", cm.id)}
                      className={`py-1.5 px-2 rounded-xl text-[10px] font-black border ${
                        activeClip.cameraMotion === cm.id
                          ? "bg-rose-500 text-white border-rose-300"
                          : "bg-white/5 border-white/10 text-white/75"
                      }`}
                    >
                      {cm.icon} {isEn ? cm.en : cm.ar}
                    </button>
                  ))}
                </div>
              </div>

              {/* Zoom Slider + Fit/Flip/Rotate */}
              <div className="grid grid-cols-2 gap-2 items-center">
                <div className="rounded-xl bg-black/35 border border-white/10 p-2">
                  <div className="flex justify-between text-[10px] text-white/70 mb-1">
                    <span>🔍 {isEn ? "Scale Zoom" : "تكبير يدوي"}</span>
                    <span className="font-mono text-amber-300">{Math.round(activeClip.zoom * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={1.8}
                    step={0.05}
                    value={activeClip.zoom}
                    onChange={(e) => updateClip("zoom", parseFloat(e.target.value))}
                    className="w-full accent-amber-400"
                  />
                </div>
                <div className="flex items-center gap-1.5 flex-wrap">
                  <button
                    type="button"
                    onClick={() => updateClip("fitMode", activeClip.fitMode === "cover" ? "blur" : "cover")}
                    className="px-2.5 py-2 rounded-xl bg-white/10 text-[10px] font-black text-white"
                  >
                    {activeClip.fitMode === "cover" ? (isEn ? "Blur BG" : "خلفية بلور") : isEn ? "Fill" : "ملء الشاشة"}
                  </button>
                  <button
                    type="button"
                    onClick={() => updateClip("flipX", !activeClip.flipX)}
                    className="px-2.5 py-2 rounded-xl bg-white/10 text-[10px] font-black text-white"
                  >
                    🪞 {isEn ? "Flip" : "عكس"}
                  </button>
                  <button
                    type="button"
                    onClick={() => updateClip("rotation", (activeClip.rotation + 90) % 360)}
                    className="px-2.5 py-2 rounded-xl bg-white/10 text-[10px] font-black text-white"
                  >
                    ↻ 90°
                  </button>
                </div>
              </div>

              {/* Transition Out */}
              <div className="space-y-1.5">
                <div className="text-[11px] font-black text-white/85">✨ {isEn ? "Transition to Next Clip" : "الانتقال للمقطع التالي"}</div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                  {TRANSITIONS.map((tr) => (
                    <button
                      key={tr.id}
                      type="button"
                      onClick={() => updateClip("transitionOut", tr.id)}
                      className={`py-1.5 px-2 rounded-xl text-[10px] font-black border ${
                        activeClip.transitionOut === tr.id
                          ? "bg-amber-400 text-slate-950 border-amber-300"
                          : "bg-white/5 border-white/10 text-white/75"
                      }`}
                    >
                      {tr.icon} {isEn ? tr.en : tr.ar}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: PiP / B-ROLL OVERLAYS */}
          {dockTab === "pip" && (
            <div className="rounded-3xl bg-white/[0.04] border border-white/12 p-3.5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-black text-cyan-200">
                  🖼️ {isEn ? "B-Roll & Picture-in-Picture Layers" : "إضافة صور وتوضيحات فوق الفيديو (PiP / B-Roll)"}
                </h3>
                <label className="px-3 py-1.5 rounded-xl bg-cyan-400 text-slate-950 font-black text-xs cursor-pointer active:scale-95">
                  + {isEn ? "Add Photo" : "إضافة صورة"}
                  <input type="file" accept="image/*" onChange={handleAddPipImage} className="hidden" />
                </label>
              </div>

              {activePip ? (
                <div className="space-y-2.5 rounded-2xl bg-black/40 border border-white/10 p-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black text-white">{activePip.name}</span>
                    <button
                      type="button"
                      onClick={() => {
                        setPips((prev) => prev.filter((_, i) => i !== safePipIdx));
                        setActivePipIdx(0);
                      }}
                      className="px-2 py-1 rounded-lg bg-rose-500/20 text-rose-200 text-[10px] font-black"
                    >
                      🗑️ {isEn ? "Remove" : "حذف"}
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <div className="flex justify-between text-[10px] text-white/70">
                        <span>{isEn ? "Start" : "ظهور عند"}</span>
                        <span>{activePip.startSec.toFixed(1)}s</span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={Math.max(0.5, totalDuration - 0.5)}
                        step={0.1}
                        value={activePip.startSec}
                        onChange={(e) => {
                          const v = parseFloat(e.target.value);
                          setPips((prev) => prev.map((p, i) => (i === safePipIdx ? { ...p, startSec: v } : p)));
                        }}
                        className="w-full accent-cyan-400"
                      />
                    </div>
                    <div>
                      <div className="flex justify-between text-[10px] text-white/70">
                        <span>{isEn ? "End" : "اختفاء عند"}</span>
                        <span>{activePip.endSec.toFixed(1)}s</span>
                      </div>
                      <input
                        type="range"
                        min={0.5}
                        max={totalDuration}
                        step={0.1}
                        value={activePip.endSec}
                        onChange={(e) => {
                          const v = parseFloat(e.target.value);
                          setPips((prev) => prev.map((p, i) => (i === safePipIdx ? { ...p, endSec: v } : p)));
                        }}
                        className="w-full accent-cyan-400"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-[10px] text-white/70">
                      <span>{isEn ? "Size" : "حجم الصورة"}</span>
                      <span>{Math.round(activePip.scale * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min={0.22}
                      max={0.68}
                      step={0.02}
                      value={activePip.scale}
                      onChange={(e) => {
                        const v = parseFloat(e.target.value);
                        setPips((prev) => prev.map((p, i) => (i === safePipIdx ? { ...p, scale: v } : p)));
                      }}
                      className="w-full accent-cyan-400"
                    />
                  </div>

                  <div className="grid grid-cols-3 sm:grid-cols-5 gap-1">
                    {(
                      [
                        { id: "topCenter", ar: "أعلى الوسط", en: "Top" },
                        { id: "center", ar: "المنتصف", en: "Center" },
                        { id: "topRight", ar: "أعلى يمين", en: "Top R" },
                        { id: "topLeft", ar: "أعلى يسار", en: "Top L" },
                        { id: "bottomRight", ar: "أسفل يمين", en: "Bot R" },
                      ] as Array<{ id: PipOverlayV72["position"]; ar: string; en: string }>
                    ).map((pos) => (
                      <button
                        key={pos.id}
                        type="button"
                        onClick={() =>
                          setPips((prev) => prev.map((p, i) => (i === safePipIdx ? { ...p, position: pos.id } : p)))
                        }
                        className={`py-1.5 rounded-lg text-[10px] font-black border ${
                          activePip.position === pos.id
                            ? "bg-cyan-400 text-slate-950 border-cyan-300"
                            : "bg-white/5 border-white/10 text-white/75"
                        }`}
                      >
                        {isEn ? pos.en : pos.ar}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <p className="text-xs text-white/60 text-center py-4">
                  {isEn
                    ? "Add any screenshot, product photo, or graphic to pop over your video like CapCut."
                    : "تقدر تضيف أي صورة أو سكرين شوت تظهر بشكل سينمائي فوق الفيديو وتختفي في الثانية اللي تحددها."}
                </p>
              )}
            </div>
          )}

          {/* TAB 3: TEXT, SCRIPT-TO-CAPTIONS & VIRAL STICKERS */}
          {dockTab === "text" && (
            <div className="rounded-3xl bg-white/[0.04] border border-white/12 p-3.5 space-y-3">
              {/* 1-Tap Paste Script -> Auto-Synced Viral Captions */}
              <div className="rounded-2xl bg-black/40 border border-emerald-400/30 p-3 space-y-2">
                <div className="text-[11px] font-black text-emerald-200">
                  ⚡ {isEn ? "1-Tap Script to Synced Viral Captions" : "حوّل السكريبت بتاعك لكابشن متزامن بضغطة واحدة"}
                </div>
                <textarea
                  rows={2}
                  value={pasteScript}
                  onChange={(e) => setPasteScript(e.target.value)}
                  placeholder={
                    isEn
                      ? "Paste your full script here to auto-split into Hormozi timed captions..."
                      : "الصق السكريبت هنا وهيتقسّم تلقائياً لكابشن فيرال متزامن على طول الفيديو..."
                  }
                  className="w-full rounded-xl bg-black/50 border border-white/15 p-2 text-xs text-white placeholder:text-white/40"
                />
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleSplitScriptToCaptions}
                    disabled={!pasteScript.trim()}
                    className="flex-1 py-2 rounded-xl bg-emerald-400 text-slate-950 font-black text-xs disabled:opacity-40"
                  >
                    ⚡ {isEn ? "Auto-Split & Sync Captions" : "قسّم وزامن الكابشن تلقائياً"}
                  </button>
                  <button
                    type="button"
                    onClick={addCaption}
                    className="px-3 py-2 rounded-xl bg-white/10 text-white font-black text-xs"
                  >
                    + {isEn ? "Manual" : "يدوي"}
                  </button>
                </div>
              </div>

              {/* Active Caption Editor */}
              {activeCap && (
                <div className="rounded-2xl bg-black/40 border border-white/12 p-3 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-black text-amber-300">
                      💬 {isEn ? `Caption #${safeCapIdx + 1}` : `الكابشن رقم ${safeCapIdx + 1}`}
                    </span>
                    <button
                      type="button"
                      onClick={deleteCaption}
                      className="px-2 py-1 rounded-lg bg-rose-500/20 text-rose-200 text-[10px] font-black"
                    >
                      🗑️
                    </button>
                  </div>
                  <input
                    type="text"
                    value={activeCap.text}
                    onChange={(e) => updateCaption("text", e.target.value)}
                    className="w-full rounded-xl bg-black/50 border border-white/15 px-3 py-2 text-xs font-bold text-white"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <div className="flex justify-between text-[10px] text-white/70">
                        <span>{isEn ? "Start" : "بداية"}</span>
                        <span>{activeCap.startSec.toFixed(1)}s</span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={Math.max(0.5, totalDuration - 0.3)}
                        step={0.1}
                        value={activeCap.startSec}
                        onChange={(e) => updateCaption("startSec", parseFloat(e.target.value))}
                        className="w-full accent-emerald-400"
                      />
                    </div>
                    <div>
                      <div className="flex justify-between text-[10px] text-white/70">
                        <span>{isEn ? "End" : "نهاية"}</span>
                        <span>{activeCap.endSec.toFixed(1)}s</span>
                      </div>
                      <input
                        type="range"
                        min={0.3}
                        max={totalDuration}
                        step={0.1}
                        value={activeCap.endSec}
                        onChange={(e) => updateCaption("endSec", parseFloat(e.target.value))}
                        className="w-full accent-emerald-400"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-1">
                    {CAPTION_STYLES.map((cs) => (
                      <button
                        key={cs.id}
                        type="button"
                        onClick={() => updateCaption("style", cs.id)}
                        className={`py-1.5 px-2 rounded-lg text-[10px] font-black border ${
                          activeCap.style === cs.id
                            ? "bg-amber-400 text-slate-950 border-amber-300"
                            : "bg-white/5 border-white/10 text-white/75"
                        }`}
                      >
                        {isEn ? cs.en : cs.ar}
                      </button>
                    ))}
                  </div>
                  <div className="grid grid-cols-3 gap-1">
                    {CAPTION_ANIM_OPTIONS.map((ca) => (
                      <button
                        key={ca.id}
                        type="button"
                        onClick={() => updateCaption("anim", ca.id)}
                        className={`py-1 px-1.5 rounded-lg text-[10px] font-bold border ${
                          activeCap.anim === ca.id
                            ? "bg-emerald-400 text-slate-950 border-emerald-300"
                            : "bg-white/5 border-white/10 text-white/75"
                        }`}
                      >
                        {ca.icon} {isEn ? ca.en : ca.ar}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Viral Stickers & Retention Bar */}
              <div className="rounded-2xl bg-black/35 border border-rose-400/25 p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-black text-rose-200">🔥 {isEn ? "Viral Hook Stickers" : "ملصقات هوك متحركة"}</span>
                  <button
                    type="button"
                    onClick={() => setShowRetentionBar((v) => !v)}
                    className={`px-2 py-1 rounded-lg text-[10px] font-black border ${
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
                      className={`py-1.5 px-2 rounded-xl text-[10px] font-black border ${
                        viralSticker === st.key
                          ? "bg-rose-500 text-white border-rose-300"
                          : "bg-white/5 border-white/10 text-white/75"
                      }`}
                    >
                      {st.badge} {isEn ? st.en : st.ar}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: HOLLYWOOD COLORS & VFX */}
          {dockTab === "color" && (
            <div className="rounded-3xl bg-white/[0.04] border border-white/12 p-3.5 space-y-3">
              <div className="space-y-1.5">
                <div className="text-[11px] font-black text-cyan-200">
                  💎 {isEn ? "Hollywood Color Grading LUTs" : "فلاتر تلوين هوليوود التلقائية"}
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
                      className={`py-2 px-2 rounded-xl text-[10px] font-black border ${
                        v69Lut === preset.key
                          ? "bg-cyan-400 text-slate-950 border-cyan-300"
                          : "bg-white/5 border-white/10 text-white/75"
                      }`}
                    >
                      {preset.badge} {isEn ? preset.en : preset.ar}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="text-[11px] font-black text-amber-200">✨ {isEn ? "Live VFX Overlays (16 Pro FX)" : "مؤثرات بصرية سينمائية V92 (16 مؤثر حي)"}</div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                  {MONTAGE_VFX_OPTIONS.map((vf) => (
                    <button
                      key={vf.id}
                      type="button"
                      onClick={() => setVfxOverlay(vf.id)}
                      className={`py-1.5 px-2 rounded-xl text-[10px] font-black border ${
                        vfxOverlay === vf.id
                          ? "bg-amber-400 text-slate-950 border-amber-300"
                          : "bg-white/5 border-white/10 text-white/75"
                      }`}
                    >
                      {vf.icon} {isEn ? vf.en : vf.ar}
                    </button>
                  ))}
                </div>
              </div>

              {/* V95 BEYOND CAPCUT & PREMIERE — 1-TAP AI AUTO-DIRECTOR + BLUR-BG FRAME + BROADCAST GRAPHICS */}
              <div className="rounded-2xl bg-gradient-to-br from-amber-950/60 via-slate-950/90 to-fuchsia-950/60 border border-amber-400/45 p-3 space-y-2.5 shadow-xl">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="text-[11px] font-black text-amber-300">
                    👑 {isEn ? "V95 AI Auto-Director (1-Tap Full Pro Edit — Zero Music)" : "المخرج السينمائي الذكي V95 (مونتاج كامل بضغطة واحدة — بدون موسيقى)"}
                  </div>
                  <span className="text-[9px] px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-200 font-black">
                    يفوق CapCut & Premiere
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                  {AI_DIRECTOR_PRESETS_V95.map((pr) => (
                    <button
                      key={pr.id}
                      type="button"
                      onClick={() => applyAiAutoDirectorV95(pr)}
                      className="py-2 px-2 rounded-xl bg-amber-400/15 hover:bg-amber-400/30 border border-amber-400/40 text-[10px] font-black text-amber-100 text-right transition"
                    >
                      {pr.badge} {isEn ? pr.en : pr.ar}
                    </button>
                  ))}
                </div>

                {/* Layout FX (Blur-BG Frame / Mirror Twin / Cinema Card) */}
                <div className="space-y-1 pt-1 border-t border-white/10">
                  <div className="text-[10px] font-black text-cyan-200">
                    🖼️ {isEn ? "Pro Frame & Layout FX" : "إطار الفيديو والخلفية الضبابية (Blur-BG / انعكاس مزدوج)"}
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                    {LAYOUT_FX_OPTIONS_V95.map((lf) => (
                      <button
                        key={lf.id}
                        type="button"
                        onClick={() => setLayoutFxV95(lf.id)}
                        className={`py-1.5 px-2 rounded-xl text-[10px] font-black border ${
                          layoutFxV95 === lf.id
                            ? "bg-cyan-400 text-slate-950 border-cyan-300"
                            : "bg-white/5 border-white/10 text-white/80"
                        }`}
                      >
                        {lf.icon} {isEn ? lf.en : lf.ar}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Broadcast Lower-Third & Live Breaking News Ticker */}
                <div className="space-y-1.5 pt-1 border-t border-white/10">
                  <div className="text-[10px] font-black text-rose-200">
                    📺 {isEn ? "Broadcast Lower-Third & Live Scrolling Ticker" : "البطاقة التعريفية التليفزيونية + الشريط الإخباري المتحرك"}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                    <input
                      value={speakerNameV95}
                      onChange={(e) => setSpeakerNameV95(e.target.value)}
                      placeholder="اسم المتحدث / البراند (بطاقة تعريفية)"
                      className="rounded-xl bg-black/45 border border-white/15 px-2.5 py-1.5 text-[11px] text-white"
                    />
                    <input
                      value={speakerRoleV95}
                      onChange={(e) => setSpeakerRoleV95(e.target.value)}
                      placeholder="الصفة / الوظيفة (مثال: مؤسس ومضة وعي)"
                      className="rounded-xl bg-black/45 border border-white/15 px-2.5 py-1.5 text-[11px] text-white"
                    />
                  </div>
                  <input
                    value={tickerTextV95}
                    onChange={(e) => setTickerTextV95(e.target.value)}
                    placeholder="شريط إخباري/عروض متحرك أسفل الفيديو (مثال: عرض خاص لفترة محدودة — اطلب الآن...)"
                    className="w-full rounded-xl bg-black/45 border border-rose-400/30 px-2.5 py-1.5 text-[11px] text-white"
                  />
                </div>
              </div>

              {/* V94 After-Effects Cinema Panel (Live Audio Waveform + Intro/Outro Cards) */}
              <div className="rounded-2xl bg-fuchsia-950/45 border border-fuchsia-400/35 p-2.5 space-y-2">
                <div className="text-[11px] font-black text-fuchsia-200">
                  🌊 {isEn ? "V94 Live Audio Waveform + Intro/Outro Cards" : "موجة الصوت الحية + مقدمة وخاتمة سينمائية V94"}
                </div>
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5">
                  {WAVEFORM_OPTIONS_V94.map((wf) => (
                    <button
                      key={wf.id}
                      type="button"
                      onClick={() => setWaveformStyle(wf.id)}
                      className={`py-1.5 px-1.5 rounded-xl text-[10px] font-black border ${
                        waveformStyle === wf.id
                          ? "bg-fuchsia-400 text-slate-950 border-fuchsia-300"
                          : "bg-white/5 border-white/10 text-white/80"
                      }`}
                    >
                      {wf.icon} {isEn ? wf.en : wf.ar}
                    </button>
                  ))}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                  <input
                    value={introHookTitle}
                    onChange={(e) => setIntroHookTitle(e.target.value)}
                    placeholder={isEn ? "Optional 2s Opening Hook Title..." : "عنوان مقدمة سينمائية متحركة (أول ثانيتين — اختياري)"}
                    className="rounded-xl bg-black/40 border border-white/15 px-2.5 py-1.5 text-[11px] text-white"
                  />
                  <button
                    type="button"
                    onClick={() => setOutroCardEnabled((v) => !v)}
                    className={`rounded-xl px-3 py-1.5 text-[11px] font-black border ${
                      outroCardEnabled
                        ? "bg-amber-400 text-slate-950 border-amber-300"
                        : "bg-white/5 border-white/15 text-white/80"
                    }`}
                  >
                    {outroCardEnabled ? "✅ خاتمة «تابع القناة» مفعّلة (آخر 2ث)" : "➕ تفعيل خاتمة سينمائية متحركة (Outro)"}
                  </button>
                </div>
              </div>

              {/* V93 Pro Broadcast Voice FX Presets (6 Studio Filters — Zero Music) */}
              <div className="rounded-2xl bg-emerald-950/45 border border-emerald-400/30 p-2.5 space-y-2">
                <div className="text-[11px] font-black text-emerald-200">
                  🎙️ {isEn ? "V93 Studio Voice FX Filter (6 Broadcast Presets)" : "فلاتر معالجة الصوت الاحترافية V93 (6 أوضاع استوديو — بدون موسيقى)"}
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                  {VOICE_FX_PRESETS_V93.map((vf) => (
                    <button
                      key={vf.id}
                      type="button"
                      onClick={() => {
                        setVoiceFxPreset(vf.id);
                        setStatusMsg(isEn ? `Voice Filter: ${vf.en}` : `🎙️ تم تفعيل فلتر الصوت: ${vf.ar}`);
                      }}
                      className={`py-1.5 px-2 rounded-xl text-[10px] font-black border ${
                        voiceFxPreset === vf.id
                          ? "bg-emerald-400 text-slate-950 border-emerald-300"
                          : "bg-white/5 border-white/10 text-white/80"
                      }`}
                    >
                      {vf.icon} {isEn ? vf.en : vf.ar}
                    </button>
                  ))}
                </div>
              </div>

              {/* V92 Live Cinema SFX Soundboard (14 Pro SFX — Zero Music) */}
              <div className="rounded-2xl bg-indigo-950/55 border border-cyan-400/30 p-2.5 space-y-2">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="text-[11px] font-black text-cyan-200">
                    🎛️ {isEn ? "V92 Cinema SFX Soundboard (14 FX • Zero Music)" : "مكتبة المؤثرات الصوتية V92 (14 مؤثر سينمائي — بدون موسيقى)"}
                  </div>
                  <span className="text-[10px] text-amber-300 font-bold">
                    {isEn ? `Playhead: ${playheadSec.toFixed(1)}s` : `الثانية الحالية: ${playheadSec.toFixed(1)}ث`}
                  </span>
                </div>
                <div className="text-[10px] text-slate-300">
                  {isEn ? "Tap any SFX to preview live, or tap + to pin it on the timeline for MP4 export:" : "اضغط أي مؤثر لسماعه فوراً، أو اضغط + لتثبيته في الثانية الحالية داخل الفيديو المصدّر MP4:"}
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                  {SFX_LIBRARY_V92.map((sf) => (
                    <div key={sf.id} className="flex items-center gap-1 rounded-xl bg-slate-900/85 border border-white/10 p-1">
                      <button
                        type="button"
                        onClick={() => previewSingleSfxV92(sf.id, 1.0)}
                        className="flex-1 text-right px-1.5 py-1 text-[10px] font-bold text-white truncate"
                        title={sf.ar}
                      >
                        {sf.icon} {isEn ? sf.en : sf.ar}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          previewSingleSfxV92(sf.id, 0.9);
                          setCustomSfxMarkers((prev) => [
                            ...prev,
                            { id: `sfx-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, timeSec: Number(playheadSec.toFixed(2)), kind: sf.id },
                          ]);
                          setStatusMsg(isEn ? `Pinned ${sf.en} at ${playheadSec.toFixed(1)}s!` : `✅ تم تثبيت مؤثر «${sf.ar}» عند الثانية ${playheadSec.toFixed(1)}!`);
                        }}
                        className="px-2 py-1 rounded-lg bg-cyan-400 text-slate-950 font-black text-[10px]"
                        title="تثبيت في التايملاين"
                      >
                        +
                      </button>
                    </div>
                  ))}
                </div>
                {customSfxMarkers.length > 0 && (
                  <div className="space-y-1 pt-1 border-t border-white/10">
                    <div className="flex items-center justify-between text-[10px] text-emerald-300 font-bold">
                      <span>📌 مؤثرات صوتية مثبّتة على التايملاين ({customSfxMarkers.length})</span>
                      <button type="button" onClick={() => setCustomSfxMarkers([])} className="text-rose-300 underline">مسح الكل</button>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {customSfxMarkers.map((mk) => {
                        const info = SFX_LIBRARY_V92.find((x) => x.id === mk.kind);
                        return (
                          <span key={mk.id} className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-cyan-500/20 border border-cyan-400/40 text-[10px] text-cyan-100 font-bold">
                            {info?.icon} {info?.ar} ({mk.timeSec}ث)
                            <button
                              type="button"
                              onClick={() => setCustomSfxMarkers((prev) => prev.filter((x) => x.id !== mk.id))}
                              className="text-rose-300 font-black mr-1"
                            >
                              ×
                            </button>
                          </span>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="rounded-xl bg-black/35 p-2">
                  <div className="flex justify-between text-[10px] text-white/70"><span>☀️ {isEn ? "Brightness" : "سطوع"}</span><span>{brightness}%</span></div>
                  <input type="range" min={65} max={140} value={brightness} onChange={(e) => setBrightness(Number(e.target.value))} className="w-full accent-amber-400" />
                </div>
                <div className="rounded-xl bg-black/35 p-2">
                  <div className="flex justify-between text-[10px] text-white/70"><span>🌗 {isEn ? "Contrast" : "تباين"}</span><span>{contrast}%</span></div>
                  <input type="range" min={70} max={150} value={contrast} onChange={(e) => setContrast(Number(e.target.value))} className="w-full accent-amber-400" />
                </div>
                <div className="rounded-xl bg-black/35 p-2">
                  <div className="flex justify-between text-[10px] text-white/70"><span>🌈 {isEn ? "Saturation" : "تشبّع"}</span><span>{saturation}%</span></div>
                  <input type="range" min={0} max={170} value={saturation} onChange={(e) => setSaturation(Number(e.target.value))} className="w-full accent-amber-400" />
                </div>
                <div className="rounded-xl bg-black/35 p-2">
                  <div className="flex justify-between text-[10px] text-white/70"><span>🕶️ {isEn ? "Vignette" : "تعتيم أطراف"}</span><span>{vignette}%</span></div>
                  <input type="range" min={0} max={75} value={vignette} onChange={(e) => setVignette(Number(e.target.value))} className="w-full accent-amber-400" />
                </div>
              </div>

              <button
                type="button"
                onClick={() => setCinemaBars((v) => !v)}
                className={`w-full py-2 rounded-xl text-xs font-black border ${
                  cinemaBars ? "bg-amber-400 text-slate-950 border-amber-300" : "bg-white/5 border-white/15 text-white/75"
                }`}
              >
                🎬 {isEn ? "2.39:1 Hollywood Cinema Bars" : "أشرطة السينما السوداء 2.39:1"}: {cinemaBars ? "ON" : "OFF"}
              </button>
            </div>
          )}

          {/* TAB 5: REAL ORIGINAL AUDIO, CINEMA SFX & HUMAN VOICEOVER (ZERO MUSIC!) */}
          {dockTab === "audio" && (
            <div className="rounded-3xl bg-white/[0.04] border border-white/12 p-3.5 space-y-3">
              {/* Original Video Clip Audio Control */}
              {activeClip && activeClip.kind === "video" && (
                <div className="rounded-2xl bg-black/40 border border-emerald-400/35 p-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black text-emerald-200">
                      🔊 {isEn ? "Original Video Audio (Kept in Export!)" : "صوت الفيديو الأصلي (محفوظ 100% في التصدير!)"}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateClip("muted", !activeClip.muted)}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-black ${
                        activeClip.muted ? "bg-rose-500 text-white" : "bg-emerald-400 text-slate-950"
                      }`}
                    >
                      {activeClip.muted ? (isEn ? "🔇 Muted" : "🔇 مكتوم") : isEn ? "🔊 Active" : "🔊 شغّال"}
                    </button>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1.5}
                    step={0.05}
                    value={activeClip.volume}
                    onChange={(e) => updateClip("volume", parseFloat(e.target.value))}
                    className="w-full accent-emerald-400"
                  />
                </div>
              )}

              {/* V73 Feature #4: Studio Mic Enhancer (Adobe Podcast-style Broadcast Clarity — ZERO MUSIC!) */}
              <div className="rounded-2xl bg-gradient-to-r from-indigo-950/80 to-cyan-950/70 border border-cyan-400/40 p-3 flex items-center justify-between gap-2">
                <div>
                  <div className="text-xs font-black text-cyan-200">
                    🎙️ {isEn ? "Studio Mic Enhancer (Adobe Podcast Clarity)" : "منقّي الصوت الاحترافي (جودة مايك استوديو V73)"}
                  </div>
                  <p className="text-[10px] text-white/70">
                    {isEn
                      ? "Removes room rumble, boosts vocal warmth & levels loudness cleanly"
                      : "يشيل الزنة والصدى ويبرز دفء ووضوح الصوت البشري تلقائياً أثناء التصدير"}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setStudioVoiceEnhance((v) => !v)}
                  className={`shrink-0 px-3 py-1.5 rounded-xl text-[10px] font-black transition ${
                    studioVoiceEnhance ? "bg-cyan-400 text-slate-950 shadow" : "bg-white/10 text-white/60"
                  }`}
                >
                  {studioVoiceEnhance ? "ON ✨" : "OFF"}
                </button>
              </div>

              {/* Pure Cinema SFX Controls (ZERO MUSIC!) */}
              <div className="rounded-2xl bg-black/40 border border-amber-400/30 p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black text-amber-200">
                    ⚡ {isEn ? "Cinema SFX (Zero Music)" : "المؤثرات الصوتية السينمائية (بدون موسيقى)"}
                  </span>
                  <button
                    type="button"
                    onClick={() => setSfxEnabled((v) => !v)}
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-black ${
                      sfxEnabled ? "bg-amber-400 text-slate-950" : "bg-white/10 text-white/60"
                    }`}
                  >
                    {sfxEnabled ? "ON" : "OFF"}
                  </button>
                </div>
                <div className="grid grid-cols-4 gap-1.5">
                  <button type="button" onClick={() => testSfx("whoosh")} className="py-1.5 rounded-lg bg-white/10 text-[10px] font-bold text-white">💨 Whoosh</button>
                  <button type="button" onClick={() => testSfx("pop")} className="py-1.5 rounded-lg bg-white/10 text-[10px] font-bold text-white">💬 Pop</button>
                  <button type="button" onClick={() => testSfx("boom")} className="py-1.5 rounded-lg bg-white/10 text-[10px] font-bold text-white">💥 Boom</button>
                  <button type="button" onClick={() => testSfx("shutter")} className="py-1.5 rounded-lg bg-white/10 text-[10px] font-bold text-white">📸 Shutter</button>
                </div>
              </div>

              {/* Human AI Voiceover & Live Mic */}
              <div className="rounded-2xl bg-black/40 border border-white/12 p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black text-white">🎙️ {isEn ? "Human Voiceover / Mic" : "تعليق صوتي بشري أو تسجيل ميكروفون"}</span>
                  <div className="flex gap-1">
                    <button type="button" onClick={() => setVoVoice("male")} className={`px-2 py-0.5 rounded-lg text-[10px] font-black ${voVoice === "male" ? "bg-amber-400 text-slate-950" : "bg-white/10 text-white/70"}`}>{isEn ? "Male" : "رجل"}</button>
                    <button type="button" onClick={() => setVoVoice("female")} className={`px-2 py-0.5 rounded-lg text-[10px] font-black ${voVoice === "female" ? "bg-amber-400 text-slate-950" : "bg-white/10 text-white/70"}`}>{isEn ? "Female" : "أنثى"}</button>
                  </div>
                </div>
                <textarea
                  rows={2}
                  value={voScript}
                  onChange={(e) => setVoScript(e.target.value)}
                  placeholder={isEn ? "Optional voiceover text..." : "نص التعليق الصوتي (اختياري)..."}
                  className="w-full rounded-xl bg-black/50 border border-white/15 p-2 text-xs text-white"
                />
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={generateAiVoiceover}
                    disabled={voLoading}
                    className="py-2 rounded-xl bg-gradient-to-r from-indigo-500 to-fuchsia-600 text-white font-black text-xs disabled:opacity-50"
                  >
                    {voLoading ? "⏳..." : isEn ? "🎙️ AI Human Voice" : "🎙️ توليد صوت بشري"}
                  </button>
                  <button
                    type="button"
                    onClick={toggleMicRecord}
                    className={`py-2 rounded-xl font-black text-xs ${
                      micRecording ? "bg-rose-500 text-white animate-pulse" : "bg-white/10 text-white"
                    }`}
                  >
                    {micRecording ? (isEn ? "⏹ Stop Mic" : "⏹ إيقاف التسجيل") : isEn ? "🎤 Record Mic" : "🎤 سجل بصوتك"}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 6: EXPORT HD MP4 + VIRAL PUBLISH PACK */}
          {dockTab === "export" && (
            <div className="rounded-3xl bg-white/[0.04] border border-white/12 p-3.5 space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setQuality("720p")}
                  className={`py-2 rounded-xl text-xs font-black border ${
                    quality === "720p" ? "bg-amber-400 text-slate-950 border-amber-300" : "bg-white/5 border-white/10 text-white/70"
                  }`}
                >
                  ⚡ 720p HD ({isEn ? "Fast" : "سريع للموبايل"})
                </button>
                <button
                  type="button"
                  onClick={() => setQuality("1080p")}
                  className={`py-2 rounded-xl text-xs font-black border ${
                    quality === "1080p" ? "bg-amber-400 text-slate-950 border-amber-300" : "bg-white/5 border-white/10 text-white/70"
                  }`}
                >
                  💎 1080p Full HD
                </button>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={watermarkText}
                  onChange={(e) => setWatermarkText(e.target.value)}
                  placeholder="@WamdaWai"
                  className="flex-1 rounded-xl bg-black/45 border border-white/15 px-3 py-2 text-xs text-white"
                />
                <label className="px-3 py-2 rounded-xl bg-white/10 text-xs font-bold text-white cursor-pointer shrink-0">
                  🏷️ {isEn ? "Logo" : "لوجو"}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) setLogoUrl(replaceTrackedBlobUrl("montage:logo", f));
                    }}
                    className="hidden"
                  />
                </label>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={exportMontageVideo}
                  disabled={exporting}
                  className="col-span-2 py-3 rounded-2xl bg-gradient-to-r from-amber-400 via-rose-500 to-fuchsia-600 text-white font-black text-xs shadow-xl active:scale-95 disabled:opacity-50"
                >
                  {exporting
                    ? isEn
                      ? `🎬 Exporting ${exportProgress}%...`
                      : `🎬 جاري التصدير ${exportProgress}%...`
                    : isEn
                    ? `🎬 Export ${quality} Video`
                    : `🎬 تصدير الفيديو (${quality})`}
                </button>
                <button
                  type="button"
                  onClick={exportFramePng}
                  className="py-3 rounded-2xl bg-white/10 border border-white/15 text-white font-bold text-xs active:scale-95"
                >
                  📸 PNG
                </button>
              </div>

              {exporting && (
                <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-amber-400 via-rose-500 to-emerald-400 transition-all duration-150"
                    style={{ width: `${exportProgress}%` }}
                  />
                </div>
              )}

              {exportedUrl && (
                <div className="rounded-2xl bg-black/50 border border-emerald-400/40 p-3 space-y-2">
                  <video src={exportedUrl} controls playsInline className="w-full max-h-[340px] rounded-xl bg-black mx-auto" />
                  <a
                    href={exportedUrl}
                    download={`wamda-montage-v72-${quality}.${exportedExt}`}
                    className="block w-full text-center py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-black text-xs shadow-lg"
                  >
                    ⬇️ {isEn ? `Download Video (.${exportedExt.toUpperCase()})` : `تحميل الفيديو على الموبايل (.${exportedExt.toUpperCase()})`}
                  </a>
                </div>
              )}

              {/* 1-Tap Viral Publish Pack + Auto-Thumbnail */}
              <ViralPublishPackModalV68
                isEn={isEn}
                adLang={adLang}
                scriptText={pasteScript || voScript || captions.map((c) => c.text).join(" ")}
                sceneTitle={aiTopic}
                channelHandle={watermarkText}
              />
            </div>
          )}
        </>
      )}

      {statusMsg && (
        <p className="text-[11px] text-amber-200 font-bold text-center bg-black/40 rounded-xl py-2 px-3 border border-white/10">
          {statusMsg}
        </p>
      )}
    </div>
  );
}
