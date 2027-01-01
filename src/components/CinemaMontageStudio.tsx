"use client";
import { replaceTrackedBlobUrl } from "../lib/safeBlobUrl";
import { remuxFragmentedMp4ToStandard } from "../lib/fmp4ToStandardMp4";
import {
  CAPCUT_BLEND_MODES_V125,
  CapCutBlendModeV125,
  createVoiceDenoiseChainV125,
  extractAudioToWavBlobV125,
} from "../lib/capcutProV125";
import {
  acquireScreenWakeLockV126,
  releaseScreenWakeLockV126,
  computeCanvasNormPointV126,
  normYToCaptionPosV126,
  computeTimelineScrubSecV126,
  drawDraggedPipV126,
  type PipDragPosV126,
  type ScreenWakeLockSentinelLike,
} from "../lib/capcutExactV126";
import {
  buildDirectorScenesV109,
  renderDirectorSceneDataUrlV109,
  renderDirectorSceneWithAiArtV110,
  renderViralCover1080x1920V111,
  drawGoldWaveformV112,
  computeViralScoreV109,
  type DirectorVibeKey,
  type DirectorSceneSpec,
  type DirectorPublishPackV110,
} from "../lib/instantDirectorV109";
import {
  DEFAULT_MASTER_NLE_V114,
  drawMasterNleOverlaysV114,
  computeKeyframeScaleV114,
  type MasterNleStateV114,
  type NleMaskKeyV114,
  type NleCornerBadgeV114,
} from "../lib/masterNleV114";
import { fixMp4DurationForReels } from "../lib/mp4Fix";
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
  SpeedRampPresetV96,
  SPEED_RAMP_OPTIONS_V96,
  computeSpeedRampMultiplierV96,
  KeyframeConfigV96,
  DEFAULT_KEYFRAME_V96,
  evaluateKeyframeV96,
  FocalPointV96,
  FOCAL_PRESETS_V96,
  ChromaKeyConfigV96,
  DEFAULT_CHROMA_V96,
  renderChromaKeyedBufferV96,
  ExplainOverlayV96,
  DEFAULT_EXPLAIN_V96,
  drawExplainAndPrivacyOverlaysV96,
  parseSrtToCaptionsV96,
  exportCaptionsToSrtV96,
  drawKaraokeCaptionV96,
  saveMontageDraftV96,
  loadMontageDraftV96,
  clearMontageDraftV96,
} from "../lib/montageUltimateMasterV96";
import {
  MotionGraphicsBundleV97,
  DEFAULT_V97_BUNDLE,
  SPLIT_SCREEN_OPTIONS_V97,
  captureRawSnapshotV97,
  drawBeforeAfterWipeOverlayV97,
  drawDualSplitScreenV97,
  drawMotionGraphicsV97,
} from "../lib/montageMotionGraphicsV97";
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
import {
  IconFilm,
  IconSparkles,
  IconBolt,
  IconLayers,
  IconMessage,
  IconPalette,
  IconDownload,
  IconTarget,
  IconShieldCheck,
} from "./WamdaIcons";

import MontageProEngine30 from "./MontageProEngine30";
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
  const [redoStack, setRedoStack] = useState<MontageClip[][]>([]);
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
  const [showSafeZone, setShowSafeZone] = useState(false);
  const [fxSubTab, setFxSubTab] = useState<"lut" | "mg" | "pro" | "director" | "sfx">("lut");

  const [proWorkbenchOpen, setProWorkbenchOpen] = useState(false);

  // V105 LEGENDARY: Instant 1-Tap Live Demo Project (Zero network, renders 3 luxury 9:16 scenes in 0.2s!)
  // === WAMDA v110 TITAN APEX AUTONOMOUS AI FILM FACTORY + PUBLISH PACK + AUTO-SHORTS ===
  const [directorPromptV109, setDirectorPromptV109] = useState("");
  const [directorVibeV109, setDirectorVibeV109] = useState<DirectorVibeKey>("luxury");
  const [directorAutoVoV109, setDirectorAutoVoV109] = useState(true);
  const [directorAiArtV110, setDirectorAiArtV110] = useState(true);
  const [directorBusyV109, setDirectorBusyV109] = useState(false);
  const [directorStepV110, setDirectorStepV110] = useState<0 | 1 | 2 | 3 | 4>(0);
  const [showDirectorModalV109, setShowDirectorModalV109] = useState(false);
  const [hasAutosaveV109, setHasAutosaveV109] = useState(false);
  const [publishPackV110, setPublishPackV110] = useState<DirectorPublishPackV110 | null>(null);
  const [showPublishPackV110, setShowPublishPackV110] = useState(false);
  const [copiedPackV110, setCopiedPackV110] = useState(false);
  const [brandSigV111, setBrandSigV111] = useState("");
  const [micDictatingV111, setMicDictatingV111] = useState(false);
  const [directorScenesV111, setDirectorScenesV111] = useState<DirectorSceneSpec[]>([]);
  const [directorArtUrlsV111, setDirectorArtUrlsV111] = useState<Array<string | null>>([]);
  const [directorArtPromptsV111, setDirectorArtPromptsV111] = useState<string[]>([]);
  const [showStoryboardV111, setShowStoryboardV111] = useState(false);
  const [rerollingIdxV111, setRerollingIdxV111] = useState<number | null>(null);
  const [productPhotoUrlV112, setProductPhotoUrlV112] = useState<string | null>(null);
  const [showGoldWaveformV112, setShowGoldWaveformV112] = useState(true);

  const handleProductPhotoUploadV112 = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setProductPhotoUrlV112(reader.result);
        setStatusMsg(
          isEn
            ? "📸 Product photo loaded! It will star in all 4 scenes & HD Cover."
            : "📸 تم تحميل صورة منتجك الحقيقي! هتظهر في الـ 4 مشاهد والغلاف HD."
        );
      }
    };
    reader.readAsDataURL(file);
  };

  // === WAMDA v113 CAPCUT-KILLER NLE PRO (Visual Filmstrip + 1-Tap Viral Hooks + Quick Color + Speed Pills) ===
  const [showHookBarV113, setShowHookBarV113] = useState(false);
  const [showQuickColorV113, setShowQuickColorV113] = useState(false);

  const VIRAL_HOOKS_V113 = isEn
    ? [
        "🔥 Stop Scrolling — Watch This!",
        "⚡ The 3-Second Secret Nobody Tells You",
        "💎 Pure Luxury Crafted to Perfection",
        "🚀 3 Mistakes Costing You Results",
        "📌 Save This Before It Disappears!",
        "✨ Limited Offer — Don't Miss Out",
      ]
    : [
        "🔥 توقّف ثانية — شوف اللي جاي ده!",
        "⚡ السر اللي 99% مش واخدين بالهم منه",
        "💎 فخامة استثنائية من أول نظرة",
        "🚀 3 أخطاء بتضيع مجهودك كل يوم",
        "📌 احفظ الفيديو ده قبل ما يضيع منك!",
        "✨ عرض حصري لفترة محدودة جداً",
      ];

  const handleApplyViralHookV113 = (hookText: string) => {
    setIntroHookTitle(hookText);
    setRatio("9:16");
    setShowRetentionBar(true);
    setSfxEnabled(false);
    if (clips.length > 0) {
      setClips((prev) =>
        prev.map((c, i) => (i === 0 ? { ...c, cameraMotion: "zoomPunch" } : c))
      );
      setCaptions((prev) => {
        const filtered = prev.filter((cap) => cap.startSec >= 2.8);
        return [
          {
            id: `hook_v113_${Date.now()}`,
            startSec: 0.08,
            endSec: Math.min(2.75, Math.max(1.5, getClipEffectiveDuration(clips[0]))),
            text: hookText,
            style: "hormozi",
            anim: "bouncePop",
            posY: "center",
            scale: 1.12,
          },
          ...filtered,
        ];
      });
    }
    setShowHookBarV113(false);
    setStatusMsg(
      isEn
        ? `🔥 3-Second Viral Hook injected: "${hookText}"`
        : `🔥 تم حقن هوك أول 3 ثواني بنجاح: «${hookText}»`
    );
  };

  const handleSetActiveClipSpeedV113 = (spd: number) => {
    if (!clips[activeClipIdx]) return;
    setClips((prev) =>
      prev.map((c, i) => (i === activeClipIdx ? { ...c, speed: spd } : c))
    );
    setStatusMsg(
      isEn ? `⚡ Clip ${activeClipIdx + 1} speed set to ${spd}x` : `⚡ سرعة اللقطة ${activeClipIdx + 1} أصبحت ${spd}x`
    );
  };

  const handleToggleActiveClipMuteV113 = () => {
    if (!clips[activeClipIdx]) return;
    setClips((prev) =>
      prev.map((c, i) => (i === activeClipIdx ? { ...c, muted: !c.muted } : c))
    );
  };

  // === WAMDA v114 PREMIERE / DAVINCI / KINEMASTER / CAPCUT MASTER NLE RACK ===
  const [nleV114, setNleV114] = useState<MasterNleStateV114>(DEFAULT_MASTER_NLE_V114);
  const nleV114Ref = useRef<MasterNleStateV114>(DEFAULT_MASTER_NLE_V114);
  useEffect(() => {
    nleV114Ref.current = nleV114;
  }, [nleV114]);

  const [showMasterRackV114, setShowMasterRackV114] = useState(false);
  const [masterRackTabV114, setMasterRackTabV114] = useState<
    "mask" | "lumetri" | "broadcast" | "audio" | "frames"
  >("mask");
  const [markerLabelV114, setMarkerLabelV114] = useState("");

  const handleStepFrameV114 = (deltaSec: number) => {
    const next = Math.max(0, Math.min(totalDuration, Number((playheadRef.current + deltaSec).toFixed(3))));
    playheadRef.current = next;
    setPlayheadSec(next);
  };

  const handleAddMarkerV114 = () => {
    const tNow = Number(playheadRef.current.toFixed(2));
    const lbl =
      markerLabelV114.trim() ||
      (isEn ? `Mark ${fmtTime(tNow)}` : `علامة ${fmtTime(tNow)}`);
    setNleV114((prev) => ({
      ...prev,
      markers: [...prev.markers, { id: `mk_${Date.now()}`, timeSec: tNow, label: lbl }],
    }));
    setMarkerLabelV114("");
    setStatusMsg(isEn ? `📍 Marker pinned at ${fmtTime(tNow)}` : `📍 تم تثبيت علامة عند ${fmtTime(tNow)}`);
  };

  const handleApplyVoiceEqV114 = (preset: MasterNleStateV114["voiceEqPreset"]) => {
    setNleV114((prev) => ({ ...prev, voiceEqPreset: preset }));
    setSfxEnabled(false);
    if (clips[activeClipIdx]) {
      const vol = preset === "broadcast" ? 1.35 : preset === "podcast" ? 1.2 : preset === "calm" ? 0.95 : 1.0;
      setClips((prev) =>
        prev.map((c, i) => (i === activeClipIdx ? { ...c, volume: vol, muted: false } : c))
      );
    }
    setStatusMsg(
      isEn
        ? `🎚️ Studio Voice EQ applied: ${preset} (100% Zero Music)`
        : `🎚️ تم تفعيل معالج الصوت الاحترافي (100% بدون موسيقى)`
    );
  };

  // === WAMDA v117 PORTABLE PROJECT SYNC (.wamda.json) + NATIVE ANDROID SHARE ===
  const handleExportProjectFileV117 = () => {
    try {
      const payload = {
        format: "wamda-project-v117",
        savedAt: new Date().toISOString(),
        aiTopic,
        voScript,
        v69Lut,
        ratio,
        brightness,
        contrast,
        saturation,
        cinemaBars,
        brandSigV111,
        showGoldWaveformV112,
        nleV114,
        captions,
        directorScenesV111,
        publishPackV110,
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `wamda-project-${Date.now()}.wamda.json`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      setStatusMsg(
        isEn
          ? "💾 Portable project file (.wamda.json) exported! Open it on any phone or PC."
          : "💾 تم حفظ ملف المشروع (.wamda.json)! تقدر تبعته واتساب أو تفتحه على أي موبايل أو كمبيوتر."
      );
    } catch {
      setStatusMsg(isEn ? "Could not export project file." : "تعذر تصدير ملف المشروع.");
    }
  };

  const handleImportProjectFileV117 = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const data = JSON.parse(text) as {
        aiTopic?: string;
        voScript?: string;
        v69Lut?: MontageLutKeyV69;
        ratio?: "9:16" | "1:1" | "16:9";
        brightness?: number;
        contrast?: number;
        saturation?: number;
        cinemaBars?: boolean;
        brandSigV111?: string;
        showGoldWaveformV112?: boolean;
        nleV114?: MasterNleStateV114;
        captions?: TimedCaption[];
        directorScenesV111?: DirectorSceneSpec[];
        publishPackV110?: DirectorPublishPackV110 | null;
      };
      if (typeof data.aiTopic === "string") {
        setAiTopic(data.aiTopic);
        setDirectorPromptV109(data.aiTopic);
      }
      if (typeof data.voScript === "string") setVoScript(data.voScript);
      if (data.v69Lut) setV69Lut(data.v69Lut);
      if (data.ratio) setRatio(data.ratio);
      if (typeof data.brightness === "number") setBrightness(data.brightness);
      if (typeof data.contrast === "number") setContrast(data.contrast);
      if (typeof data.saturation === "number") setSaturation(data.saturation);
      if (typeof data.cinemaBars === "boolean") setCinemaBars(data.cinemaBars);
      if (typeof data.brandSigV111 === "string") setBrandSigV111(data.brandSigV111);
      if (typeof data.showGoldWaveformV112 === "boolean") setShowGoldWaveformV112(data.showGoldWaveformV112);
      if (data.nleV114) setNleV114({ ...DEFAULT_MASTER_NLE_V114, ...data.nleV114 });
      if (Array.isArray(data.captions)) setCaptions(data.captions);
      if (data.publishPackV110) setPublishPackV110(data.publishPackV110);

      if (Array.isArray(data.directorScenesV111) && data.directorScenesV111.length > 0) {
        setDirectorScenesV111(data.directorScenesV111);
        const rebuilt: MontageClip[] = [];
        for (const sc of data.directorScenesV111) {
          const dataUrl = renderDirectorSceneDataUrlV109(sc, isEn, data.brandSigV111 || brandSigV111);
          const img = new Image();
          await new Promise<void>((r) => {
            img.onload = () => r();
            img.onerror = () => r();
            img.src = dataUrl;
          });
          imageMapRef.current.set(sc.id, img);
          rebuilt.push({
            id: sc.id,
            name: sc.headline.slice(0, 28),
            kind: "image",
            url: dataUrl,
            thumbUrl: dataUrl,
            sourceDuration: sc.durationSec || 3.1,
            trimStart: 0,
            trimEnd: sc.durationSec || 3.1,
            speed: 1,
            volume: 1,
            muted: false,
            fitMode: "cover",
            zoom: 1.05,
            flipX: false,
            rotation: 0,
            cameraMotion: sc.cam,
            transitionOut: sc.trans,
          });
        }
        setClips(rebuilt);
        setActiveClipIdx(0);
      }
      setStatusMsg(
        isEn
          ? "📂 Portable project restored with all NLE settings & scenes!"
          : "📂 تم استيراد المشروع بنجاح بكل المشاهد والكابشن وإعدادات بريمير!"
      );
    } catch {
      setStatusMsg(isEn ? "Invalid .wamda.json project file." : "ملف المشروع غير صالح.");
    } finally {
      e.target.value = "";
    }
  };

  const handleNativeShareV117 = async () => {
    try {
      const firstSc = directorScenesV111[0];
      const title = firstSc?.headline || aiTopic.trim() || (isEn ? "Wamda Studio Reel" : "فيديو من ومضة ستوديو");
      const shareText = publishPackV110
        ? `${publishPackV110.titles[0] || title}\n\n${publishPackV110.description}\n\n${publishPackV110.hashtags.join(" ")}`
        : title;

      if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
        const bgUrl = productPhotoUrlV112 || directorArtUrlsV111[0] || clips[0]?.thumbUrl || null;
        const pngUrl = await renderViralCover1080x1920V111({
          title,
          subtitle: firstSc?.subline || "",
          bgDataUrl: bgUrl,
          accent: firstSc?.accent || "#f5c542",
          brandSignature: brandSigV111,
          isEn,
        });
        if (pngUrl) {
          const resp = await fetch(pngUrl);
          const blob = await resp.blob();
          const f = new File([blob], "wamda-reel-cover.png", { type: "image/png" });
          const navAny = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
          if (navAny.canShare && navAny.canShare({ files: [f] })) {
            await navigator.share({ title, text: shareText, files: [f] });
            return;
          }
        }
        await navigator.share({ title, text: shareText });
        return;
      }
      await navigator.clipboard?.writeText(shareText);
      setStatusMsg(isEn ? "📋 Share text copied!" : "📋 تم نسخ نص المشاركة بنجاح!");
    } catch {
      // user cancelled share sheet
    }
  };

  useEffect(() => {
    try {
      const savedSig = localStorage.getItem("wamda_v111_brand_sig");
      if (savedSig) setBrandSigV111(savedSig);
    } catch {
      // ignore
    }
  }, []);

  const handleVoiceDictateV111 = () => {
    if (typeof window === "undefined") return;
    const SR =
      (window as unknown as { SpeechRecognition?: new () => unknown; webkitSpeechRecognition?: new () => unknown })
        .SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => unknown }).webkitSpeechRecognition;
    if (!SR) {
      setStatusMsg(
        isEn
          ? "Voice dictation is supported on Chrome/Android browsers."
          : "الإملاء الصوتي المباشر مدعوم في متصفح Chrome على الأندرويد."
      );
      return;
    }
    try {
      const rec = new SR() as {
        lang: string;
        interimResults: boolean;
        maxAlternatives: number;
        onstart: () => void;
        onend: () => void;
        onerror: () => void;
        onresult: (ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
        start: () => void;
      };
      rec.lang = isEn ? "en-US" : "ar-EG";
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      rec.onstart = () => setMicDictatingV111(true);
      rec.onend = () => setMicDictatingV111(false);
      rec.onerror = () => setMicDictatingV111(false);
      rec.onresult = (ev) => {
        const spoken = ev.results?.[0]?.[0]?.transcript?.trim();
        if (spoken) {
          setDirectorPromptV109(spoken);
          setStatusMsg(isEn ? `🎤 Captured: "${spoken}"` : `🎤 تم التقاط فكرتك: "${spoken}" — اضغط اصنع الآن!`);
        }
      };
      rec.start();
    } catch {
      setMicDictatingV111(false);
    }
  };

  const handleUpdateStoryboardSceneV111 = async (
    idx: number,
    newHeadline: string,
    newSubline: string
  ) => {
    const sc = directorScenesV111[idx];
    if (!sc) return;
    const updatedSc: DirectorSceneSpec = {
      ...sc,
      headline: newHeadline,
      subline: newSubline,
      captionText: newHeadline.slice(0, 52),
    };
    const nextScenes = [...directorScenesV111];
    nextScenes[idx] = updatedSc;
    setDirectorScenesV111(nextScenes);

    const dataUrl = await renderDirectorSceneWithAiArtV110(
      updatedSc,
      isEn,
      directorArtUrlsV111[idx] || null,
      brandSigV111,
      productPhotoUrlV112
    );
    const img = new Image();
    await new Promise<void>((res) => {
      img.onload = () => res();
      img.onerror = () => res();
      img.src = dataUrl;
    });
    imageMapRef.current.set(updatedSc.id, img);
    setClips((prev) =>
      prev.map((c) =>
        c.id === updatedSc.id
          ? { ...c, name: newHeadline.slice(0, 28), url: dataUrl, thumbUrl: dataUrl }
          : c
      )
    );
    setCaptions((prev) =>
      prev.map((cap) =>
        cap.id === `${updatedSc.id}_cap` ? { ...cap, text: updatedSc.captionText } : cap
      )
    );
    setStatusMsg(isEn ? `✓ Scene ${idx + 1} updated live!` : `✓ تم تحديث المشهد ${idx + 1} فوراً!`);
  };

  const handleRerollSceneArtV111 = async (idx: number) => {
    const sc = directorScenesV111[idx];
    if (!sc) return;
    setRerollingIdxV111(idx);
    try {
      const promptTxt =
        directorArtPromptsV111[idx] ||
        `Luxury cinematic studio scene for ${sc.headline}, golden dramatic lighting, 8k, no people, no women, no faces, no text`;
      const res = await fetch("/api/scene-art", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: `${sc.headline.slice(0, 70)} v${Date.now() % 99}`,
          narration: promptTxt,
          mode: directorVibeV109 === "dawah" ? "islamic_story" : "ultra4k",
          ratio: "9:16",
        }),
      });
      if (res.ok) {
        const json = (await res.json()) as { dataUrl?: string };
        if (json.dataUrl && json.dataUrl.startsWith("data:image/")) {
          const nextArt = [...directorArtUrlsV111];
          nextArt[idx] = json.dataUrl;
          setDirectorArtUrlsV111(nextArt);
          const dataUrl = await renderDirectorSceneWithAiArtV110(sc, isEn, json.dataUrl, brandSigV111, productPhotoUrlV112);
          const img = new Image();
          await new Promise<void>((r) => {
            img.onload = () => r();
            img.onerror = () => r();
            img.src = dataUrl;
          });
          imageMapRef.current.set(sc.id, img);
          setClips((prev) =>
            prev.map((c) => (c.id === sc.id ? { ...c, url: dataUrl, thumbUrl: dataUrl } : c))
          );
          setStatusMsg(isEn ? `🎨 Fresh AI art applied to Scene ${idx + 1}!` : `🎨 تم توليد خلفية AI جديدة للمشهد ${idx + 1}!`);
        }
      }
    } catch {
      setStatusMsg(isEn ? "Could not refresh AI art." : "تعذر تحديث خلفية AI الآن.");
    } finally {
      setRerollingIdxV111(null);
    }
  };

  const handleExportViralCoverV111 = async () => {
    try {
      const firstSc = directorScenesV111[0];
      const title = firstSc?.headline || aiTopic.trim() || clips[0]?.name || (isEn ? "WAMDA CINEMA" : "ومضة سينما PRO");
      const subtitle = firstSc?.subline || (isEn ? "Watch till the end" : "شاهد التفاصيل للنهاية");
      const bgUrl = productPhotoUrlV112 || directorArtUrlsV111[0] || clips[0]?.thumbUrl || null;
      const pngUrl = await renderViralCover1080x1920V111({
        title,
        subtitle,
        bgDataUrl: bgUrl,
        accent: firstSc?.accent || "#f5c542",
        brandSignature: brandSigV111,
        isEn,
      });
      if (!pngUrl) return;
      const a = document.createElement("a");
      a.href = pngUrl;
      a.download = `wamda-reel-cover-1080x1920-${Date.now()}.png`;
      a.click();
      setStatusMsg(isEn ? "🖼️ 1080×1920 HD Reel Cover downloaded!" : "🖼️ تم تحميل غلاف الريلز HD مقاس 1080×1920 بنجاح!");
    } catch {
      setStatusMsg(isEn ? "Cover export failed." : "تعذر تحميل الغلاف.");
    }
  };

  const handleInstantDirectorV109 = async (
    overridePrompt?: string,
    overrideVibe?: DirectorVibeKey
  ) => {
    const promptVal = (overridePrompt ?? directorPromptV109).trim();
    const vibeVal = overrideVibe ?? directorVibeV109;
    setDirectorBusyV109(true);
    setDirectorStepV110(1);
    setStatusMsg(
      isEn
        ? "🧠 Step 1/4: Gemini AI is writing your custom 4-scene screenplay..."
        : "🧠 الخطوة 1/4: الذكاء الاصطناعي بيكتب سيناريو سينمائي مخصص لفكرتك..."
    );

    try {
      // Base blueprint for palettes/motions/LUT
      const bp = buildDirectorScenesV109(promptVal, vibeVal, isEn);
      let finalVoiceover = bp.voiceoverScript;
      let sceneImagePrompts: string[] = bp.scenes.map(
        (s) => `Luxury cinematic dark studio scene representing ${promptVal || s.headline}, warm golden rim light, 8k, no people, no women, no faces, no text`
      );

      // STEP 1: Real Gemini AI Screenwriter + Viral Publish Pack (/api/ai-director-v110)
      try {
        const ctrl = new AbortController();
        const t = setTimeout(() => ctrl.abort(), 11000);
        const aiRes = await fetch("/api/ai-director-v110", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ topic: promptVal, vibe: vibeVal, isEn }),
          signal: ctrl.signal,
        });
        clearTimeout(t);
        if (aiRes.ok) {
          const data = (await aiRes.json()) as {
            ok?: boolean;
            scenes?: Array<{
              badge?: string;
              headline?: string;
              subline?: string;
              captionText?: string;
              imagePrompt?: string;
            }>;
            voiceoverScript?: string;
            publishPack?: DirectorPublishPackV110;
          };
          if (Array.isArray(data.scenes) && data.scenes.length >= 4) {
            bp.scenes = bp.scenes.map((sc, idx) => {
              const aiSc = data.scenes![idx];
              return {
                ...sc,
                badge: aiSc?.badge || sc.badge,
                headline: aiSc?.headline || sc.headline,
                subline: aiSc?.subline || sc.subline,
                captionText: aiSc?.captionText || sc.captionText,
              };
            });
            sceneImagePrompts = data.scenes.slice(0, 4).map(
              (s, idx) => s.imagePrompt || sceneImagePrompts[idx]
            );
          }
          if (data.voiceoverScript) finalVoiceover = data.voiceoverScript;
          if (data.publishPack) setPublishPackV110(data.publishPack);
        }
      } catch {
        // Seamless fallback to local blueprint
      }

      // STEP 2: Parallel Real AI Cinema Artwork (/api/scene-art)
      setDirectorStepV110(2);
      const aiArtUrls: Array<string | null> = [null, null, null, null];
      if (directorAiArtV110) {
        setStatusMsg(
          isEn
            ? "🎨 Step 2/4: Generating 4 custom AI cinema backgrounds in parallel..."
            : "🎨 الخطوة 2/4: جاري رسم 4 خلفيات سينمائية حقيقية بالذكاء الاصطناعي..."
        );
        const artMode =
          vibeVal === "dawah"
            ? "islamic_story"
            : vibeVal === "edu"
            ? "daheeh_cinema"
            : vibeVal === "luxury"
            ? "ultra4k"
            : "motion";

        await Promise.all(
          bp.scenes.map(async (sc, idx) => {
            try {
              const ctrl = new AbortController();
              const t = setTimeout(() => ctrl.abort(), 11000);
              const res = await fetch("/api/scene-art", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  title: sc.headline.slice(0, 90),
                  narration: sceneImagePrompts[idx],
                  mode: artMode,
                  ratio: "9:16",
                }),
                signal: ctrl.signal,
              });
              clearTimeout(t);
              if (res.ok) {
                const json = (await res.json()) as { dataUrl?: string };
                if (json.dataUrl && json.dataUrl.startsWith("data:image/")) {
                  aiArtUrls[idx] = json.dataUrl;
                }
              }
            } catch {
              // fallback to procedural obsidian-gold scene
            }
          })
        );
      }

      // STEP 3: Composite Cinema Scenes + Timeline + Synced Captions
      setDirectorStepV110(3);
      setStatusMsg(
        isEn
          ? "🎬 Step 3/4: Compositing 9:16 cinema scenes & synced karaoke captions..."
          : "🎬 الخطوة 3/4: تجميع المشاهد 9:16 وتزامن الكابشن والحركات السينمائية..."
      );
      const newClips: MontageClip[] = [];
      const newCaps: TimedCaption[] = [];
      let cursor = 0;

      for (let idx = 0; idx < bp.scenes.length; idx++) {
        const sc = bp.scenes[idx];
        const dataUrl = await renderDirectorSceneWithAiArtV110(sc, isEn, aiArtUrls[idx], brandSigV111, productPhotoUrlV112);
        const img = new Image();
        await new Promise<void>((res) => {
          img.onload = () => res();
          img.onerror = () => res();
          img.src = dataUrl;
        });
        imageMapRef.current.set(sc.id, img);
        newClips.push({
          id: sc.id,
          name: sc.headline.slice(0, 28),
          kind: "image",
          url: dataUrl,
          thumbUrl: dataUrl,
          sourceDuration: sc.durationSec,
          trimStart: 0,
          trimEnd: sc.durationSec,
          speed: 1,
          volume: 1,
          muted: false,
          fitMode: "cover",
          zoom: 1.05,
          flipX: false,
          rotation: 0,
          cameraMotion: sc.cam,
          transitionOut: sc.trans,
        });
        newCaps.push({
          id: `${sc.id}_cap`,
          startSec: Number((cursor + 0.1).toFixed(2)),
          endSec: Number((cursor + sc.durationSec - 0.12).toFixed(2)),
          text: sc.captionText,
          style: sc.captionStyle,
          anim: sc.captionAnim,
          posY: "bottom",
          scale: 1.06,
        });
        cursor += sc.durationSec;
      }

      setClips(newClips);
      setDirectorScenesV111(bp.scenes);
      setDirectorArtUrlsV111(aiArtUrls);
      setDirectorArtPromptsV111(sceneImagePrompts);
      setActiveClipIdx(0);
      setRatio("9:16");
      setV69Lut(bp.lut);
      setShowRetentionBar(true);
      setSfxEnabled(false);
      setCaptions(newCaps);
      setAiTopic(promptVal || bp.scenes[0].headline);
      setVoScript(finalVoiceover);
      setShowDirectorModalV109(false);

      // STEP 4: Human Neural Voiceover (100% Zero Music)
      setDirectorStepV110(4);
      if (directorAutoVoV109) {
        setStatusMsg(
          isEn
            ? "🎙️ Step 4/4: Synthesizing studio human voiceover (Zero Music)..."
            : "🎙️ الخطوة 4/4: توليد التعليق الصوتي البشري النقي (بدون موسيقى)..."
        );
        try {
          const res = await fetch("/api/voiceover", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              text: finalVoiceover,
              voice: voVoice,
              style: isEn ? "natural confident narrator" : "مذيع بشري طبيعي واضح وجذاب",
            }),
          });
          if (res.ok) {
            const arr = await res.arrayBuffer();
            voBufRef.current = arr;
            setVoUrl(replaceTrackedBlobUrl("montage:vo", new Blob([arr], { type: "audio/wav" })));
            setVoEnabled(true);
          }
        } catch {
          // Graceful visual-only fallback if offline
        }
      }

      const aiArtCount = aiArtUrls.filter(Boolean).length;
      setStatusMsg(
        isEn
          ? `👑 TITAN AI Reel Ready (${aiArtCount}/4 AI Art Scenes + Publish Pack)! Hit Play or Export MP4.`
          : `👑 فيلمك السينمائي جاهز 100% (${aiArtCount > 0 ? `${aiArtCount} مشاهد AI حقيقية + ` : ""}حزمة النشر الفيروسي)! اضغط تشغيل أو صدّر MP4.`
      );
    } catch {
      setStatusMsg(isEn ? "Could not build instant reel." : "تعذر إنشاء الريلز الفوري.");
    } finally {
      setDirectorBusyV109(false);
      setDirectorStepV110(0);
    }
  };

  // WAMDA v110 AUTO-SHORTS SPLITTER (OpusClip-style 1-Tap Long Video -> 3 Punchy Viral Chapters)
  const handleAutoSplitViralShortsV110 = () => {
    const target = clips[activeClipIdx] || clips[0];
    if (!target || target.kind !== "video") {
      setStatusMsg(
        isEn
          ? "Upload a video clip first to auto-split into 3 viral chapters."
          : "ارفع فيديو الأول عشان نقسمه لـ 3 مقاطع ريلز فيروسية تلقائياً."
      );
      return;
    }
    const span = Math.max(0.5, target.trimEnd - target.trimStart);
    if (span < 6) {
      setStatusMsg(
        isEn ? "Video must be at least 6 seconds to split." : "الفيديو لازم يكون 6 ثواني على الأقل للتقسيم."
      );
      return;
    }
    const part = span / 3;
    const motions: CameraMotionKey[] = ["zoomIn", "zoomPunch", "panRight"];
    const transitions: MontageTransKey[] = ["whip", "lightLeak", "cut"];
    const splitClips: MontageClip[] = [0, 1, 2].map((idx) => {
      const id = `${target.id}_short_${idx}_${Date.now()}`;
      const existingVid = videoMapRef.current.get(target.id);
      if (existingVid) videoMapRef.current.set(id, existingVid);
      const existingBuf = rawVideoBufMapRef.current.get(target.id);
      if (existingBuf) rawVideoBufMapRef.current.set(id, existingBuf);
      return {
        ...target,
        id,
        name: `${isEn ? "Viral Part" : "ريلز"} ${idx + 1}`,
        trimStart: Number((target.trimStart + idx * part).toFixed(2)),
        trimEnd: Number((target.trimStart + (idx + 1) * part).toFixed(2)),
        cameraMotion: motions[idx],
        transitionOut: transitions[idx],
      };
    });
    setClips(splitClips);
    setActiveClipIdx(0);
    setRatio("9:16");
    setShowRetentionBar(true);
    setSfxEnabled(false);
    setCaptions([
      {
        id: `sp_cap_1_${Date.now()}`,
        startSec: 0.1,
        endSec: Number((part - 0.15).toFixed(2)),
        text: isEn ? "🔥 Part 1: The Hook" : "🔥 الجزء 1: البداية القوية",
        style: "hormozi",
        anim: "bouncePop",
        posY: "bottom",
        scale: 1.05,
      },
      {
        id: `sp_cap_2_${Date.now()}`,
        startSec: Number((part + 0.1).toFixed(2)),
        endSec: Number((part * 2 - 0.15).toFixed(2)),
        text: isEn ? "⚡ Part 2: Key Insight" : "⚡ الجزء 2: أهم نقطة",
        style: "gold",
        anim: "karaoke",
        posY: "bottom",
        scale: 1.05,
      },
      {
        id: `sp_cap_3_${Date.now()}`,
        startSec: Number((part * 2 + 0.1).toFixed(2)),
        endSec: Number((part * 3 - 0.15).toFixed(2)),
        text: isEn ? "👇 Part 3: Don't Miss This" : "👇 الجزء 3: الخلاصة",
        style: "lowerThird",
        anim: "slideUp",
        posY: "bottom",
        scale: 1.05,
      },
    ]);
    setStatusMsg(
      isEn
        ? "✂️ Auto-split into 3 dynamic viral chapters with synced hook captions!"
        : "✂️ تم تقسيم الفيديو لـ 3 مقاطع فيروسية بحركات كاميرا وانتقالات وكابشن تلقائي!"
    );
  };

  // Auto-trigger if user submitted a 1-line prompt from Home Royal Hero
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem("wamda_v109_pending_director");
      if (raw) {
        sessionStorage.removeItem("wamda_v109_pending_director");
        const parsed = JSON.parse(raw) as { prompt?: string; vibe?: DirectorVibeKey };
        if (parsed.prompt) setDirectorPromptV109(parsed.prompt);
        if (parsed.vibe) setDirectorVibeV109(parsed.vibe);
        void handleInstantDirectorV109(parsed.prompt || "", parsed.vibe || "luxury");
      }
      if (localStorage.getItem("wamda_montage_autosave_v109")) {
        setHasAutosaveV109(true);
      }
    } catch {
      // ignore storage errors
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleRestoreAutosaveV109 = () => {
    try {
      const raw = localStorage.getItem("wamda_montage_autosave_v109");
      if (!raw) return;
      const snap = JSON.parse(raw) as {
        aiTopic?: string;
        voScript?: string;
        v69Lut?: MontageLutKeyV69;
        ratio?: "9:16" | "1:1" | "16:9";
        vibe?: DirectorVibeKey;
        captions?: TimedCaption[];
      };
      if (snap.aiTopic) {
        setAiTopic(snap.aiTopic);
        setDirectorPromptV109(snap.aiTopic);
      }
      if (snap.voScript) setVoScript(snap.voScript);
      if (snap.v69Lut) setV69Lut(snap.v69Lut);
      if (snap.ratio) setRatio(snap.ratio);
      if (snap.vibe) setDirectorVibeV109(snap.vibe);
      if (Array.isArray(snap.captions) && snap.captions.length > 0) {
        setCaptions(snap.captions);
      }
      if (clips.length === 0 && snap.aiTopic) {
        void handleInstantDirectorV109(snap.aiTopic, snap.vibe || "luxury");
      } else {
        setStatusMsg(isEn ? "♻️ Last session restored!" : "♻️ تم استرجاع إعدادات آخر جلسة بنجاح!");
      }
    } catch {
      // ignore
    }
  };

  const handleAutoFixViralScoreV109 = () => {
    setRatio("9:16");
    if (v69Lut === "natural") setV69Lut("warmGolden");
    setShowRetentionBar(true);
    setSfxEnabled(false);
    if (captions.length === 0 && clips.length > 0) {
      setCaptions([
        {
          id: `v109_fix_cap_${Date.now()}`,
          startSec: 0.1,
          endSec: Math.max(2.5, (clips[0]?.trimEnd || 3) - 0.1),
          text: aiTopic.trim() || (isEn ? "✨ Watch till the end!" : "✨ ركّز في التفاصيل دي للآخر!"),
          style: "gold",
          anim: "karaoke",
          posY: "bottom",
          scale: 1.05,
        },
      ]);
    }
    setStatusMsg(
      isEn
        ? "🚀 Viral settings upgraded! 9:16 + Luxury LUT + Retention Bar + Zero Music active."
        : "🚀 تم رفع الجودة الفيروسية تلقائياً: مقاس 9:16 + ألوان سينما + شريط احتفاظ + بدون موسيقى."
    );
  };

  const handleLaunchInstantDemoV105 = async () => {
    try {
      const scenes = [
        {
          id: `demo_v105_1_${Date.now()}`,
          title: isEn ? "WAMDA CINEMA" : "ومضة سينما PRO",
          sub: isEn ? "Turn any phone clip into a viral ad" : "حوّل أي فيديو من موبايلك لإعلان سينمائي",
          badge: isEn ? "SCENE 01 • HOOK" : "المشهد 1 • خطف الانتباه",
          c1: "#090d1a", c2: "#1e1b4b", accent: "#f5c542",
          trans: "whip" as MontageTransKey,
          cam: "zoomIn" as CameraMotionKey,
        },
        {
          id: `demo_v105_2_${Date.now()}`,
          title: isEn ? "AI AUTO-CUT & CAPTIONS" : "قص ذكي + كابشن كارايوكي",
          sub: isEn ? "Remove silences + Studio Voice + Zero Music" : "حذف الصمت تلقائياً • صوت نقي بدون موسيقى",
          badge: isEn ? "SCENE 02 • MAGIC" : "المشهد 2 • السحر السينمائي",
          c1: "#071a16", c2: "#0f2f25", accent: "#10b981",
          trans: "lightLeak" as MontageTransKey,
          cam: "panRight" as CameraMotionKey,
        },
        {
          id: `demo_v105_3_${Date.now()}`,
          title: isEn ? "1080p ANDROID MP4" : "تصدير 1080p قياسي للأندرويد",
          sub: isEn ? "Ready for TikTok, Reels & WhatsApp in 1 Tap" : "جاهز للواتساب وتيك توك وريلز بضغطة واحدة",
          badge: isEn ? "SCENE 03 • EXPORT" : "المشهد 3 • جاهز للنشر",
          c1: "#1a0b14", c2: "#2e1065", accent: "#fbbf24",
          trans: "dissolve" as MontageTransKey,
          cam: "zoomOut" as CameraMotionKey,
        },
      ];

      const newClips: MontageClip[] = [];
      for (const sc of scenes) {
        const cv = document.createElement("canvas");
        cv.width = 720;
        cv.height = 1280;
        const g = cv.getContext("2d");
        if (g) {
          const bg = g.createLinearGradient(0, 0, 720, 1280);
          bg.addColorStop(0, sc.c1);
          bg.addColorStop(1, sc.c2);
          g.fillStyle = bg;
          g.fillRect(0, 0, 720, 1280);

          // Volumetric golden/emerald studio glow orbs
          const orb = g.createRadialGradient(360, 420, 30, 360, 420, 420);
          orb.addColorStop(0, sc.accent + "44");
          orb.addColorStop(1, "rgba(0,0,0,0)");
          g.fillStyle = orb;
          g.fillRect(0, 0, 720, 1280);

          // Subtle luxury geometric frame
          g.strokeStyle = sc.accent + "55";
          g.lineWidth = 3;
          g.strokeRect(42, 90, 636, 1100);

          // Badge pill
          g.fillStyle = sc.accent + "28";
          g.fillRect(180, 290, 360, 56);
          g.strokeStyle = sc.accent;
          g.lineWidth = 2;
          g.strokeRect(180, 290, 360, 56);

          g.textAlign = "center";
          g.fillStyle = sc.accent;
          g.font = "900 24px Cairo, sans-serif";
          g.fillText(sc.badge, 360, 326);

          // Main Title
          g.fillStyle = "#ffffff";
          g.font = "900 54px Cairo, sans-serif";
          g.fillText(sc.title, 360, 520);

          // Subtitle
          g.fillStyle = "#e2e8f0";
          g.font = "700 30px Cairo, sans-serif";
          g.fillText(sc.sub, 360, 600);
        }
        const dataUrl = cv.toDataURL("image/jpeg", 0.9);
        const img = new Image();
        await new Promise<void>((res) => {
          img.onload = () => res();
          img.onerror = () => res();
          img.src = dataUrl;
        });
        imageMapRef.current.set(sc.id, img);
        newClips.push({
          id: sc.id,
          name: sc.title,
          kind: "image",
          url: dataUrl,
          thumbUrl: dataUrl,
          sourceDuration: 3.2,
          trimStart: 0,
          trimEnd: 3.2,
          speed: 1,
          volume: 1,
          muted: false,
          fitMode: "cover",
          zoom: 1.04,
          flipX: false,
          rotation: 0,
          cameraMotion: sc.cam,
          transitionOut: sc.trans,
        });
      }

      setClips(newClips);
      setActiveClipIdx(0);
      setRatio("9:16");
      setV69Lut("warmGolden");
      setShowRetentionBar(true);
      setSfxEnabled(false);
      setCaptions([
        {
          id: `demo_cap_1_${Date.now()}`,
          startSec: 0.1,
          endSec: 3.0,
          text: isEn ? "Transform raw phone clips into cinema!" : "حوّل أي لقطة عادية لإعلان سينمائي فاخر!",
          style: "hormozi",
          anim: "zoomBurst",
          posY: "bottom",
          scale: 1.05,
        },
        {
          id: `demo_cap_2_${Date.now()}`,
          startSec: 3.2,
          endSec: 6.2,
          text: isEn ? "Auto silence cut + 100% Zero Music" : "قص السكوت تلقائياً + بدون موسيقى 100%",
          style: "gold",
          anim: "bouncePop",
          posY: "bottom",
          scale: 1.05,
        },
        {
          id: `demo_cap_3_${Date.now()}`,
          startSec: 6.4,
          endSec: 9.4,
          text: isEn ? "Export Standard 1080p MP4 in 1 Tap!" : "تصدير MP4 قياسي 1080p بضغطة واحدة!",
          style: "fire",
          anim: "slideUp",
          posY: "bottom",
          scale: 1.05,
        },
      ]);
      setActiveCapIdx(0);
      setAiMsg(
        isEn
          ? "⚡ Live Demo loaded! Hit Play or tap Before/After to see the magic!"
          : "⚡ تم تحميل المشروع التجريبي السينمائي! اضغط تشغيل أو جرّب زر (قبل/بعد) وشوف الفرق!"
      );
    } catch {
      // ignore
    }
  };

  const applyCommercialLookV102 = (mode: "tiktok" | "luxury" | "edu" | "promo" | "dawah" | "netflix") => {
    if (mode === "tiktok") {
      setRatio("9:16");
      setBrightness(104);
      setContrast(112);
      setSaturation(118);
      setVignette(18);
      setCinemaBars(false);
      setShowRetentionBar(true);
      setSfxEnabled(false);
      setClips((prev) =>
        prev.map((c, idx) => ({
          ...c,
          cameraMotion: idx % 2 === 0 ? "punch" : "zoomIn",
          transitionOut: "whip",
        }))
      );
      setAiMsg(isEn ? "Applied TikTok Viral Ad Look (9:16 + Whip Cuts + Retention Bar)" : "تم تطبيق ستايل إعلان تيك توك السريع (9:16 + تقطيع سريع + شريط جذب)");
    } else if (mode === "luxury") {
      setRatio("9:16");
      setBrightness(99);
      setContrast(116);
      setSaturation(96);
      setVignette(34);
      setCinemaBars(true);
      setShowRetentionBar(false);
      setSfxEnabled(false);
      setClips((prev) =>
        prev.map((c) => ({ ...c, cameraMotion: "zoomIn", transitionOut: "dissolve" }))
      );
      setAiMsg(isEn ? "Applied Luxury Cinema Reels Look (9:16 + Cinema Bars + Smooth Dissolve)" : "تم تطبيق ستايل الريلز الفخم (تباين سينمائي + أشرطة سينما + انتقالات ناعمة)");
    } else if (mode === "edu") {
      setRatio("16:9");
      setBrightness(105);
      setContrast(106);
      setSaturation(106);
      setVignette(8);
      setCinemaBars(false);
      setShowRetentionBar(true);
      setSfxEnabled(false);
      setClips((prev) =>
        prev.map((c) => ({ ...c, cameraMotion: "none", transitionOut: "cut" }))
      );
      setAiMsg(isEn ? "Applied Crisp YouTube Explainer Look (16:9 + Clean Cuts)" : "تم تطبيق ستايل الشرح التعليمي الواضح (16:9 يوتيوب + إضاءة نقية)");
    } else if (mode === "dawah") {
      setRatio("9:16");
      setV69Lut("emeraldQuran");
      setVignette(35);
      setShowRetentionBar(false);
      setSfxEnabled(false);
      setClips((prev) =>
        prev.map((c) => ({ ...c, cameraMotion: "zoomIn", transitionOut: "dissolve" }))
      );
      setCaptions((prev) => prev.map((cp) => ({ ...cp, style: "glass", posY: "center" })));
      setAiMsg(isEn ? "Applied Pure Calm Look (100% Zero Music)!" : "تم تطبيق ستايل المحتوى الديني والتوعوي النقي (بدون موسيقى 100%) ✨");
    } else if (mode === "netflix") {
      setRatio("16:9");
      setV69Lut("tealOrange");
      setVignette(42);
      setContrast(118);
      setShowRetentionBar(false);
      setSfxEnabled(false);
      setClips((prev) =>
        prev.map((c) => ({ ...c, cameraMotion: "panRight", transitionOut: "shutter" }))
      );
      setCaptions((prev) => prev.map((cp) => ({ ...cp, style: "lowerThird", posY: "bottom" })));
      setAiMsg(isEn ? "Applied Netflix Documentary Look (16:9)!" : "تم تطبيق ستايل سينما نيتفليكس الوثائقي (16:9) 🎬");
    } else {
      setRatio("4:5");
      setBrightness(103);
      setContrast(115);
      setSaturation(122);
      setVignette(22);
      setCinemaBars(false);
      setShowRetentionBar(true);
      setSfxEnabled(false);
      setClips((prev) =>
        prev.map((c) => ({ ...c, cameraMotion: "zoomOut", transitionOut: "flash" }))
      );
      setAiMsg(isEn ? "Applied Instagram 4:5 High-Converting Promo Look" : "تم تطبيق ستايل عرض إنستجرام 4:5 عالي التحويل");
    }
  };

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
  const [sfxEnabled, setSfxEnabled] = useState(false);
  const [customSfxMarkers, setCustomSfxMarkers] = useState<Array<{ id: string; timeSec: number; kind: SfxKindV70 }>>([]);
  const [voiceFxPreset, setVoiceFxPreset] = useState<VoiceFxPresetV93>("radioDeep");
  const [waveformStyle, setWaveformStyle] = useState<WaveformStyleV94>("none");
  const [introHookTitle, setIntroHookTitle] = useState<string>("");
  const [outroCardEnabled, setOutroCardEnabled] = useState<boolean>(false);
  const [layoutFxV95, setLayoutFxV95] = useState<LayoutFxV95>("normal");
  const [speakerNameV95, setSpeakerNameV95] = useState<string>("");
  const [speakerRoleV95, setSpeakerRoleV95] = useState<string>("");
  const [tickerTextV95, setTickerTextV95] = useState<string>("");
  // V96 Ultimate Master State (Speed Ramp, Keyframes, Focal Crop, Chroma Key, Explain/Privacy, Karaoke/SRT, Auto-Save Draft)
  const [speedRampV96, setSpeedRampV96] = useState<SpeedRampPresetV96>("none");
  const [keyframeV96, setKeyframeV96] = useState<KeyframeConfigV96>(DEFAULT_KEYFRAME_V96);
  const [focalPointV96, setFocalPointV96] = useState<FocalPointV96>({ x: 50, y: 50 });
  const [chromaV96, setChromaV96] = useState<ChromaKeyConfigV96>(DEFAULT_CHROMA_V96);
  const [explainV96, setExplainV96] = useState<ExplainOverlayV96>(DEFAULT_EXPLAIN_V96);
  const [karaokeEnabledV96, setKaraokeEnabledV96] = useState<boolean>(false);
  const [karaokeColorV96, setKaraokeColorV96] = useState<string>("#facc15");
  const [draftSavedAtV96, setDraftSavedAtV96] = useState<string>("");
  const [hasSavedDraftV96, setHasSavedDraftV96] = useState<boolean>(false);
  // V97 Cinema Motion Graphics & Viral Engine State
  const [v97, setV97] = useState<MotionGraphicsBundleV97>(DEFAULT_V97_BUNDLE);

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

  // === WAMDA v125 CAPCUT PRO REAL DSP & TIMELINE CONTROLS ===
  const [timelineZoomV125, setTimelineZoomV125] = useState<number>(1);
  const [reduceNoiseV125, setReduceNoiseV125] = useState<boolean>(true);
  const [extractingAudioV125, setExtractingAudioV125] = useState<boolean>(false);
  const [pipOpacityV125, setPipOpacityV125] = useState<number>(1);
  const [pipBlendModeV125, setPipBlendModeV125] = useState<CapCutBlendModeV125>("source-over");

  const handleExtractAudioWavV125 = async () => {
    if (!activeClip || activeClip.kind !== "video") {
      setStatusMsg(isEn ? "Select a video clip first to extract audio." : "اختار لقطة فيديو أولاً عشان نفصل صوتها.");
      return;
    }
    const rawBuf = rawVideoBufMapRef.current.get(activeClip.id);
    if (!rawBuf) {
      setStatusMsg(isEn ? "No audio buffer found for this clip." : "تعذّر قراءة الصوت الأصلي لهذه اللقطة.");
      return;
    }
    setExtractingAudioV125(true);
    try {
      const res = await extractAudioToWavBlobV125(new Blob([rawBuf]), reduceNoiseV125);
      const url = URL.createObjectURL(res.blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `wamda-voice-${Date.now()}.wav`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      setStatusMsg(
        isEn
          ? `🔊 Extracted clean WAV (${res.durationSec.toFixed(1)}s)${reduceNoiseV125 ? " + Noise Reduced" : ""}!`
          : `🔊 تم فصل الصوت بجودة WAV (${res.durationSec.toFixed(1)} ثانية)${reduceNoiseV125 ? " مع تنقية الضوضاء" : ""}!`
      );
    } catch {
      setStatusMsg(isEn ? "Could not decode audio track." : "تعذّر فصل الصوت — قد يكون الفيديو بدون مسار صوتي.");
    } finally {
      setExtractingAudioV125(false);
    }
  };

  // === WAMDA v126 CAPCUT-EXACT DIRECT TOUCH, TRIM HANDLES & DRAWER STATE ===
  const [pipPosMapV126, setPipPosMapV126] = useState<Record<string, PipDragPosV126>>({});
  const [canvasDragHintV126, setCanvasDragHintV126] = useState<string | null>(null);
  const [capcutDrawerOpenV126, setCapcutDrawerOpenV126] = useState<boolean>(true);
  const canvasDragRefV126 = useRef<{
    active: boolean;
    target: "none" | "pip" | "caption";
    startX: number;
    startY: number;
    moved: boolean;
  }>({ active: false, target: "none", startX: 0, startY: 0, moved: false });
  const timelineTrackRefV126 = useRef<HTMLDivElement | null>(null);
  const timelineScrubRefV126 = useRef<boolean>(false);
  const trimDragRefV126 = useRef<{
    side: "start" | "end";
    clipId: string;
    startClientX: number;
    origStart: number;
    origEnd: number;
    sourceDur: number;
    speed: number;
  } | null>(null);

  const handleCanvasPointerDownV126 = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const hasVisiblePip =
      activePip && playheadRef.current >= activePip.startSec && playheadRef.current <= activePip.endSec;
    const hasVisibleCap =
      activeCap && playheadRef.current >= activeCap.startSec && playheadRef.current <= activeCap.endSec;
    let target: "none" | "pip" | "caption" = "none";
    if (dockTab === "pip" && activePip) target = "pip";
    else if (dockTab === "text" && activeCap) target = "caption";
    else if (hasVisiblePip) target = "pip";
    else if (hasVisibleCap) target = "caption";

    canvasDragRefV126.current = {
      active: true,
      target,
      startX: e.clientX,
      startY: e.clientY,
      moved: false,
    };
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  };

  const handleCanvasPointerMoveV126 = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const st = canvasDragRefV126.current;
    if (!st.active) return;
    const dist = Math.hypot(e.clientX - st.startX, e.clientY - st.startY);
    if (dist > 6) st.moved = true;
    if (!st.moved || st.target === "none") return;

    const norm = computeCanvasNormPointV126(e.clientX, e.clientY, canvasRef.current);
    if (!norm) return;

    if (st.target === "pip" && activePip) {
      setPipPosMapV126((prev) => ({ ...prev, [activePip.id]: norm }));
      setCanvasDragHintV126(
        isEn
          ? `✋ PiP (${Math.round(norm.nx * 100)}%, ${Math.round(norm.ny * 100)}%)`
          : `✋ تحريك الطبقة (${Math.round(norm.nx * 100)}% • ${Math.round(norm.ny * 100)}%)`
      );
    } else if (st.target === "caption" && activeCap) {
      const nextPos = normYToCaptionPosV126(norm.ny);
      if (activeCap.posY !== nextPos) {
        setCaptions((prev) =>
          prev.map((c) => (c.id === activeCap.id ? { ...c, posY: nextPos } : c))
        );
      }
      setCanvasDragHintV126(
        isEn
          ? `✋ Caption: ${nextPos.toUpperCase()}`
          : `✋ مكان النص: ${nextPos === "top" ? "أعلى" : nextPos === "bottom" ? "أسفل" : "المنتصف"}`
      );
    }
  };

  const handleCanvasPointerUpV126 = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const st = canvasDragRefV126.current;
    if (!st.active) return;
    const wasTap = !st.moved;
    canvasDragRefV126.current = { active: false, target: "none", startX: 0, startY: 0, moved: false };
    setCanvasDragHintV126(null);
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    if (wasTap) {
      togglePlay();
    }
  };

  const handleTimelinePointerDownV126 = (e: React.PointerEvent<HTMLDivElement>) => {
    if (trimDragRefV126.current) return;
    timelineScrubRefV126.current = true;
    const sec = computeTimelineScrubSecV126(e.clientX, timelineTrackRefV126.current, totalDuration);
    playheadRef.current = sec;
    setPlayheadSec(sec);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  };

  const handleTimelinePointerMoveV126 = (e: React.PointerEvent<HTMLDivElement>) => {
    if (trimDragRefV126.current) {
      const td = trimDragRefV126.current;
      const trackW = timelineTrackRefV126.current?.getBoundingClientRect().width || 300;
      const deltaSec = ((e.clientX - td.startClientX) / Math.max(120, trackW)) * Math.max(1, totalDuration) * (td.speed || 1);
      setClips((prev) =>
        prev.map((cl) => {
          if (cl.id !== td.clipId) return cl;
          if (td.side === "start") {
            const nextStart = Math.max(0, Math.min(td.origEnd - 0.35, Number((td.origStart + deltaSec).toFixed(2))));
            return { ...cl, trimStart: nextStart };
          }
          const nextEnd = Math.max(td.origStart + 0.35, Math.min(td.sourceDur, Number((td.origEnd + deltaSec).toFixed(2))));
          return { ...cl, trimEnd: nextEnd };
        })
      );
      return;
    }
    if (!timelineScrubRefV126.current) return;
    const sec = computeTimelineScrubSecV126(e.clientX, timelineTrackRefV126.current, totalDuration);
    playheadRef.current = sec;
    setPlayheadSec(sec);
  };

  const handleTimelinePointerUpV126 = (e: React.PointerEvent<HTMLDivElement>) => {
    timelineScrubRefV126.current = false;
    trimDragRefV126.current = null;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  };

  const handleTrimHandleDownV126 = (
    e: React.PointerEvent<HTMLSpanElement>,
    side: "start" | "end",
    cl: MontageClip
  ) => {
    e.stopPropagation();
    setUndoStack((prev) => [...prev.slice(-15), clips]);
    setRedoStack([]);
    trimDragRefV126.current = {
      side,
      clipId: cl.id,
      startClientX: e.clientX,
      origStart: cl.trimStart,
      origEnd: cl.trimEnd,
      sourceDur: cl.sourceDuration,
      speed: cl.speed || 1,
    };
    try {
      timelineTrackRefV126.current?.setPointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  };

  // Lightweight Autosave (captions, topic, LUT, ratio, voiceover script)
  useEffect(() => {
    if (clips.length === 0 && !aiTopic.trim() && captions.length === 0) return;
    try {
      const snapshot = {
        ts: Date.now(),
        aiTopic,
        voScript,
        v69Lut,
        ratio,
        vibe: directorVibeV109,
        captions: captions.slice(0, 12),
      };
      localStorage.setItem("wamda_montage_autosave_v109", JSON.stringify(snapshot));
      setHasAutosaveV109(true);
    } catch {
      // ignore quota errors
    }
  }, [clips.length, aiTopic, voScript, v69Lut, ratio, directorVibeV109, captions]);

  const viralMetricsV109 = computeViralScoreV109({
    clipsCount: clips.length,
    captionsCount: captions.length,
    lut: v69Lut,
    ratio,
    showRetentionBar,
    hasVoiceoverOrAudio: Boolean(voUrl && voEnabled) || clips.some((c) => c.kind === "video" && !c.muted),
    zeroMusicSafe: !sfxEnabled,
    isEn,
  });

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

  // Push snapshot to Undo stack before mutating clips (and clear Redo stack)
  const commitClips = (next: MontageClip[]) => {
    setUndoStack((prev) => [...prev.slice(-15), clips]);
    setRedoStack([]);
    setClips(next);
  };

  const handleUndo = () => {
    if (undoStack.length === 0) return;
    const prev = undoStack[undoStack.length - 1];
    setUndoStack((s) => s.slice(0, -1));
    setRedoStack((r) => [...r.slice(-15), clips]);
    setClips(prev);
    setActiveClipIdx(Math.min(activeClipIdx, Math.max(0, prev.length - 1)));
    setStatusMsg(isEn ? "↩️ Undone!" : "↩️ تم التراجع عن آخر خطوة");
  };

  const handleRedo = () => {
    if (redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1];
    setRedoStack((r) => r.slice(0, -1));
    setUndoStack((u) => [...u.slice(-15), clips]);
    setClips(next);
    setActiveClipIdx(Math.min(activeClipIdx, Math.max(0, next.length - 1)));
    setStatusMsg(isEn ? "↪️ Redone!" : "↪️ تم إعادة الخطوة بنجاح");
  };

  // V107: 1-Tap Before/After Split-Screen Viral Showcase Reel Exporter (Android-Standard MP4, Zero Music)
  const handleExportBeforeAfterReelV107 = async () => {
    if (clips.length === 0 || exporting) return;
    setExporting(true);
    setExportProgress(2);
    setStatusMsg(
      isEn
        ? "⚡ Rendering 5s Before/After Viral Split Reel (MP4)..."
        : "⚡ جاري صناعة فيديو (قبل / بعد) الفيرال بجودة عالية (MP4 قياسي)..."
    );
    try {
      const W = 720;
      const H = 1280;
      const outCanvas = document.createElement("canvas");
      outCanvas.width = W;
      outCanvas.height = H;
      const ctx = outCanvas.getContext("2d");
      if (!ctx) throw new Error("Canvas unavailable");

      const dur = Math.min(6, Math.max(4, totalDuration || 5));
      const videoStream = outCanvas.captureStream(30);
      const mimes = [
        "video/mp4;codecs=avc1.42E01E",
        "video/mp4",
        "video/webm;codecs=vp9",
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
      const recorder = new MediaRecorder(videoStream, {
        mimeType: chosenMime || undefined,
        videoBitsPerSecond: 5500000,
      });
      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunks.push(e.data);
      };
      const donePromise = new Promise<Blob>((resolve) => {
        recorder.onstop = () =>
          resolve(new Blob(chunks, { type: chosenMime || (isMp4 ? "video/mp4" : "video/webm") }));
      });

      const prevSplit = v97.splitMode;
      const prevComp = v97.compareOriginal;
      v97.splitMode = "beforeAfterWipe";
      v97.compareOriginal = false;

      recorder.start();
      const startWall = performance.now();
      await new Promise<void>((resolve) => {
        const step = (now: number) => {
          const elapsed = (now - startWall) / 1000;
          const tSample = Math.min(elapsed, Math.max(0.1, totalDuration - 0.05));
          renderMontageFrame(ctx, W, H, tSample, clips, true);
          // Branded Viral Before/After Top Pill
          ctx.save();
          ctx.fillStyle = "rgba(5,6,12,0.72)";
          ctx.beginPath();
          ctx.roundRect(W / 2 - 210, 48, 420, 48, 24);
          ctx.fill();
          ctx.strokeStyle = "rgba(245,197,66,0.75)";
          ctx.lineWidth = 2;
          ctx.stroke();
          ctx.fillStyle = "#fde68a";
          ctx.font = "900 22px Cairo, sans-serif";
          ctx.textAlign = "center";
          ctx.fillText(isEn ? "✨ BEFORE vs AFTER • WAMDA PRO" : "✨ الفرق قبل وبعد • ومضة ستوديو PRO", W / 2, 80);
          ctx.restore();

          setExportProgress(Math.min(99, Math.round((elapsed / dur) * 100)));
          if (elapsed < dur) {
            requestAnimationFrame(step);
          } else {
            resolve();
          }
        };
        requestAnimationFrame(step);
      });

      v97.splitMode = prevSplit;
      v97.compareOriginal = prevComp;

      recorder.stop();
      let finalBlob = await donePromise;
      if (isMp4) {
        const std = await remuxFragmentedMp4ToStandard(finalBlob, dur);
        if (std && std.size > 1000) finalBlob = std;
        finalBlob = await fixMp4DurationForReels(finalBlob, dur);
        finalBlob = await patchMp4DurationV72(finalBlob, dur);
      }

      setExportedExt(isMp4 ? "mp4" : "webm");
      setExportedUrl(replaceTrackedBlobUrl("montage:export", finalBlob));
      setExportProgress(100);
      setStatusMsg(
        isEn
          ? `✅ Viral Before/After Reel ready (${dur.toFixed(1)}s Standard MP4 — Zero Music)!`
          : `✅ فيديو (قبل / بعد) الفيرال جاهز للتحميل والنشر (${dur.toFixed(1)} ثانية • MP4 قياسي بدون موسيقى)!`
      );
    } catch (err: unknown) {
      setStatusMsg(
        isEn
          ? `Before/After export error: ${err instanceof Error ? err.message : "Failed"}`
          : `حصل خطأ في تصدير فيديو قبل/بعد: ${err instanceof Error ? err.message : "جرّب تاني"}`
      );
    } finally {
      setExporting(false);
    }
  };

  const handleExportCoverPngV97 = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    try {
      const dataUrl = canvas.toDataURL("image/png", 1.0);
      const a = document.createElement("a");
      a.href = dataUrl;
      a.download = `wamda-reel-cover-hd-${Date.now()}.png`;
      a.click();
      setStatusMsg(isEn ? "🖼️ Exported HD Reel Cover PNG!" : "🖼️ تم حفظ غلاف الريل بجودة HD بنجاح!");
    } catch {
      setStatusMsg(isEn ? "Could not export cover" : "تعذر حفظ صورة الغلاف");
    }
  };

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


  // V96: Freeze Frame (Captures current video frame at playhead as a 1.8s dramatic photo clip + shutter SFX)
  const handleFreezeFrameV96 = () => {
    const canvas = canvasRef.current;
    if (!canvas || clips.length === 0) {
      setStatusMsg(isEn ? "Add a clip first to freeze a frame" : "أضف مقطع أولاً لتجميد اللقطة");
      return;
    }
    try {
      const dataUrl = canvas.toDataURL("image/jpeg", 0.92);
      const id = `freeze-${Date.now()}`;
      const img = new Image();
      img.src = dataUrl;
      imageMapRef.current.set(id, img);
      const freezeClip: MontageClip = {
        id,
        name: isEn ? `Freeze ${fmtTime(playheadSec)}` : `❄️ تجميد ${fmtTime(playheadSec)}`,
        kind: "image",
        url: dataUrl,
        thumbUrl: dataUrl,
        sourceDuration: 1.8,
        trimStart: 0,
        trimEnd: 1.8,
        speed: 1,
        volume: 0,
        muted: true,
        fitMode: "cover",
        zoom: 1,
        flipX: false,
        rotation: 0,
        cameraMotion: "zoomIn",
        transitionOut: "flash",
      };
      const insertAt = Math.min(clips.length, activeClipIdx + 1);
      const next = [...clips.slice(0, insertAt), freezeClip, ...clips.slice(insertAt)];
      commitClips(next);
      setActiveClipIdx(insertAt);
      // Pin a shutter SFX marker at playhead (ZERO MUSIC!)
      setCustomSfxMarkers((prev) => [
        ...prev,
        { id: `sfx-freeze-${Date.now()}`, timeSec: Number(playheadSec.toFixed(2)), kind: "shutter" as SfxKindV70 },
      ]);
      setStatusMsg(isEn ? "❄️ Freeze Frame inserted (1.8s) + Shutter SFX!" : "❄️ تم تجميد اللقطة (1.8ث) وإضافة صوت شاتر سينمائي!");
    } catch {
      setStatusMsg(isEn ? "Could not capture frame" : "تعذر التقاط الفريم الحالي");
    }
  };

  // V96: SRT Import & Export
  const handleImportSrtV96 = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = parseSrtToCaptionsV96(text);
      if (parsed.length === 0) {
        setStatusMsg(isEn ? "No valid SRT captions found" : "لم يتم العثور على نصوص صالحة في ملف SRT");
        return;
      }
      const mapped: TimedCaption[] = parsed.map((p) => ({
        id: p.id,
        startSec: p.startSec,
        endSec: p.endSec,
        text: p.text,
        style: "hormozi",
        anim: "bouncePop",
        posY: "bottom",
        scale: 1,
      }));
      setCaptions(mapped);
      setActiveCapIdx(0);
      setKaraokeEnabledV96(true);
      setStatusMsg(isEn ? `✅ Imported ${mapped.length} SRT captions + Karaoke ON!` : `✅ تم استيراد ${mapped.length} سطر ترجمة SRT وتفعيل الكاريوكي كلمة-بكلمة!`);
    } catch {
      setStatusMsg(isEn ? "Failed reading SRT file" : "تعذر قراءة ملف SRT");
    } finally {
      e.target.value = "";
    }
  };

  const handleExportSrtV96 = () => {
    if (captions.length === 0) {
      setStatusMsg(isEn ? "No captions to export" : "لا توجد نصوص لتصديرها كملف SRT");
      return;
    }
    const srt = exportCaptionsToSrtV96(captions);
    const blob = new Blob([srt], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `wamda-subtitles-${Date.now()}.srt`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    setStatusMsg(isEn ? "📥 Exported .SRT subtitle file!" : "📥 تم تحميل ملف الترجمة .SRT بنجاح!");
  };

  // V96: Auto-Save & Restore Project Draft (localStorage)
  const handleSaveDraftV96 = (silent = false) => {
    const nowStr = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    const ok = saveMontageDraftV96({
      savedAt: nowStr,
      ratio,
      quality,
      v69Lut,
      vfxOverlay,
      viralSticker,
      voiceFxPreset,
      waveformStyle,
      layoutFxV95,
      introHookTitle,
      outroCardEnabled,
      speakerNameV95,
      speakerRoleV95,
      tickerTextV95,
      watermarkText,
      cinemaBars,
      brightness,
      contrast,
      saturation,
      vignette,
      speedRampV96,
      keyframeV96,
      focalPointV96,
      chromaV96,
      explainV96,
      karaokeEnabledV96,
      karaokeColorV96,
      captions: captions as unknown as Array<Record<string, unknown>>,
      customSfxMarkers,
    });
    if (ok) {
      setDraftSavedAtV96(nowStr);
      setHasSavedDraftV96(true);
      if (!silent) setStatusMsg(isEn ? `💾 Project draft saved (${nowStr})!` : `💾 تم حفظ المسودة وإعدادات المونتاج (${nowStr})`);
    }
  };

  const handleRestoreDraftV96 = () => {
    const d = loadMontageDraftV96();
    if (!d) {
      setStatusMsg(isEn ? "No saved draft found" : "لا توجد مسودة محفوظة حالياً");
      return;
    }
    if (d.ratio) setRatio(d.ratio as MontageRatioKey);
    if (d.quality) setQuality(d.quality);
    if (d.v69Lut) setV69Lut(d.v69Lut as MontageLutKeyV69);
    if (d.vfxOverlay) setVfxOverlay(d.vfxOverlay as MontageVfxKey);
    if (d.viralSticker) setViralSticker(d.viralSticker as MontageStickerKeyV69);
    if (d.voiceFxPreset) setVoiceFxPreset(d.voiceFxPreset as VoiceFxPresetV93);
    if (d.waveformStyle) setWaveformStyle(d.waveformStyle as WaveformStyleV94);
    if (d.layoutFxV95) setLayoutFxV95(d.layoutFxV95 as LayoutFxV95);
    setIntroHookTitle(d.introHookTitle || "");
    setOutroCardEnabled(Boolean(d.outroCardEnabled));
    setSpeakerNameV95(d.speakerNameV95 || "");
    setSpeakerRoleV95(d.speakerRoleV95 || "");
    setTickerTextV95(d.tickerTextV95 || "");
    if (typeof d.watermarkText === "string") setWatermarkText(d.watermarkText);
    setCinemaBars(Boolean(d.cinemaBars));
    if (typeof d.brightness === "number") setBrightness(d.brightness);
    if (typeof d.contrast === "number") setContrast(d.contrast);
    if (typeof d.saturation === "number") setSaturation(d.saturation);
    if (typeof d.vignette === "number") setVignette(d.vignette);
    if (d.speedRampV96) setSpeedRampV96(d.speedRampV96);
    if (d.keyframeV96) setKeyframeV96(d.keyframeV96);
    if (d.focalPointV96) setFocalPointV96(d.focalPointV96);
    if (d.chromaV96) setChromaV96(d.chromaV96);
    if (d.explainV96) setExplainV96(d.explainV96);
    setKaraokeEnabledV96(Boolean(d.karaokeEnabledV96));
    if (d.karaokeColorV96) setKaraokeColorV96(d.karaokeColorV96);
    if (Array.isArray(d.captions)) setCaptions(d.captions as unknown as TimedCaption[]);
    if (Array.isArray(d.customSfxMarkers)) {
      setCustomSfxMarkers(d.customSfxMarkers as Array<{ id: string; timeSec: number; kind: SfxKindV70 }>);
    }
    setDraftSavedAtV96(d.savedAt || "");
    setStatusMsg(isEn ? `📂 Restored draft (${d.savedAt})! Re-add media clips if needed.` : `📂 تم استرجاع المسودة (${d.savedAt}) بكل النصوص والمؤثرات!`);
  };

  useEffect(() => {
    const existing = loadMontageDraftV96();
    if (existing) {
      setHasSavedDraftV96(true);
      setDraftSavedAtV96(existing.savedAt || "");
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (captions.length > 0 || customSfxMarkers.length > 0 || introHookTitle || speakerNameV95 || tickerTextV95) {
        handleSaveDraftV96(true);
      }
    }, 1800);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [captions, customSfxMarkers, v69Lut, vfxOverlay, layoutFxV95, speedRampV96, keyframeV96, focalPointV96, chromaV96, explainV96, karaokeEnabledV96, introHookTitle, speakerNameV95, tickerTextV95]);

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
    const kf = evaluateKeyframeV96(keyframeV96, localP, W, H);
    const finalScale = cam.scale * kf.scale * (clip.zoom || 1) * extraScale;

    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, extraAlpha * kf.opacity));

    // Optional blurred background for fitMode === "blur"
    if (clip.fitMode === "blur") {
      ctx.save();
      ctx.filter = "blur(24px) brightness(0.6)";
      const bgScale = Math.max(W / mw, H / mh) * 1.12;
      ctx.drawImage(media, (W - mw * bgScale) / 2, (H - mh * bgScale) / 2, mw * bgScale, mh * bgScale);
      ctx.restore();
    }

    // V96 Live Chroma Key (Green/Blue screen removal)
    const drawSource: HTMLVideoElement | HTMLImageElement | HTMLCanvasElement =
      chromaV96.enabled ? renderChromaKeyedBufferV96(media, mw, mh, chromaV96) || media : media;

    ctx.translate(W / 2 + cam.tx + kf.tx + extraTx, H / 2 + cam.ty + kf.ty);
    if (cam.rotRad) ctx.rotate(cam.rotRad);
    if (clip.rotation) ctx.rotate((clip.rotation * Math.PI) / 180);
    if (clip.flipX) ctx.scale(-1, 1);
    ctx.scale(finalScale, finalScale);

    const baseScale = clip.fitMode === "blur" ? Math.min(W / mw, H / mh) : Math.max(W / mw, H / mh);
    const dw = mw * baseScale;
    const dh = mh * baseScale;
    // V96 Smart Crop Focal Point shift (keeps subject/face centered when cropping 16:9 -> 9:16)
    const overflowX = Math.max(0, dw - W);
    const overflowY = Math.max(0, dh - H);
    const focalShiftX = -((focalPointV96.x - 50) / 50) * (overflowX / 2);
    const focalShiftY = -((focalPointV96.y - 50) / 50) * (overflowY / 2);
    ctx.drawImage(drawSource, -dw / 2 + focalShiftX, -dh / 2 + focalShiftY, dw, dh);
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
          const rampMultV96 = computeSpeedRampMultiplierV96(speedRampV96, cDur > 0 ? localT / cDur : 0);
          vid.playbackRate = Math.max(0.25, Math.min(4, (clip.speed || 1) * rampMultV96));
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

    // V97: If Before/After Wipe or Original-Compare is active, capture raw ungraded frame first
    if (v97.splitMode === "beforeAfterWipe" || v97.compareOriginal) {
      ctx.filter = "none";
      drawSingleClip(ctx, W, H, clip, localP, 1, 0, 1);
      captureRawSnapshotV97(ctx.canvas, W, H);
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
      if (v97.splitMode === "topBottom" || v97.splitMode === "leftRight") {
        const mA = clip.kind === "video" ? videoMapRef.current.get(clip.id) : imageMapRef.current.get(clip.id);
        const nextC = clipList[(cIdx + 1) % clipList.length];
        const mB = nextC
          ? nextC.kind === "video"
            ? videoMapRef.current.get(nextC.id)
            : imageMapRef.current.get(nextC.id)
          : mA;
        if (!drawDualSplitScreenV97(ctx, W, H, v97.splitMode, mA, mB)) {
          drawSingleClip(ctx, W, H, clip, localP, 1, 0, 1);
        }
      } else {
        drawSingleClip(ctx, W, H, clip, localP, 1, 0, 1);
      }
    }

    ctx.filter = "none";

    // V95 Pro Layout FX (Blur-BG Floating Frame / Mirror Twin / Cinema Card)
    applyLayoutFxV95(ctx, W, H, layoutFxV95);

    // Hollywood Color Wash LUT + Live VFX
    drawLutColorWashV69(ctx, W, H, v69Lut);
    drawMontageVfxOverlay(ctx, W, H, t, vfxOverlay);
    // V97 Before/After Wipe & Original-vs-Graded Compare
    drawBeforeAfterWipeOverlayV97(ctx, W, H, t, v97.splitMode, v97.compareOriginal);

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

    // PiP / B-Roll Image Overlays (v125 Opacity/Blend + v126 Direct Finger Drag Position)
    for (let pi = 0; pi < pips.length; pi++) {
      const pItem = pips[pi];
      const pImg = pipImgMapRef.current.get(pItem.id);
      if (pImg) {
        ctx.save();
        ctx.globalAlpha = Math.max(0.1, Math.min(1, pipOpacityV125));
        ctx.globalCompositeOperation = pipBlendModeV125;
        const draggedPos = pipPosMapV126[pItem.id];
        if (draggedPos) {
          drawDraggedPipV126(
            ctx,
            W,
            H,
            t,
            pItem.startSec,
            pItem.endSec,
            pItem.scale,
            pItem.rounded,
            draggedPos,
            pImg
          );
        } else {
          drawPipOverlayV72(ctx, W, H, t, pItem, pImg);
        }
        ctx.restore();
      }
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
    drawMasterNleOverlaysV114(ctx, W, H, t, nleV114Ref.current, isEn);
    if (showGoldWaveformV112) {
      drawGoldWaveformV112(ctx, W, H, t);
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

    // V96 Explain & Privacy Overlays (Privacy Blur/Mosaic + Spotlight + Animated Callout)
    drawExplainAndPrivacyOverlaysV96(ctx, W, H, t, explainV96);

    // Kinetic Timed Captions (or V96 Word-by-Word Karaoke Highlight)
    for (let ci = 0; ci < captions.length; ci++) {
      const cap = captions[ci];
      if (t >= cap.startSec && t <= cap.endSec && cap.text.trim()) {
        if (karaokeEnabledV96) {
          const yPct = cap.posY === "top" ? 22 : cap.posY === "center" ? 50 : 76;
          drawKaraokeCaptionV96(
            ctx,
            W,
            H,
            barOffset,
            t,
            {
              text: cap.text,
              startSec: cap.startSec,
              endSec: cap.endSec,
              yPct,
              fontSize: Math.round(42 * (cap.scale || 1)),
              color: "#ffffff",
            },
            karaokeColorV96
          );
        } else {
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
    }

    // V94 Live Audio Waveform Visualizer + Animated Opening Intro & Closing Outro Cards
    drawAudioWaveformV94(ctx, W, H, t, waveformStyle, barOffset);
    drawBroadcastGraphicsV95(ctx, W, H, t, barOffset, speakerNameV95, speakerRoleV95, tickerTextV95);
    drawIntroOutroCardsV94(ctx, W, H, t, tot, introHookTitle, outroCardEnabled, watermarkText);
    // V97 Motion Graphics & Viral Engine + Preview-Only Safe-Zone Guide
    drawMotionGraphicsV97(ctx, W, H, t, tot, barOffset, v97, isExportPass);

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
      setSfxEnabled(false);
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
    const wakeLockV126: ScreenWakeLockSentinelLike | null = await acquireScreenWakeLockV126();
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
      const denoisedDestV125 = createVoiceDenoiseChainV125(audioCtx, dest, reduceNoiseV125);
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
              connectWithStudioEnhancerV73(audioCtx, gainNode, denoisedDestV125, studioVoiceEnhance);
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
        const standardMp4 = await remuxFragmentedMp4ToStandard(finalBlob, totalDuration);
        if (standardMp4 && standardMp4.size > 1000) {
          finalBlob = standardMp4;
        }
        finalBlob = await fixMp4DurationForReels(finalBlob, totalDuration);
        finalBlob = await patchMp4DurationV72(finalBlob, totalDuration);
      }

      setExportedExt(isMp4 ? "mp4" : "webm");
      setExportedUrl(replaceTrackedBlobUrl("montage:export", finalBlob));
      setExportProgress(100);
      setStatusMsg(
        isEn
          ? `✅ ${quality} Android-Standard MP4 ready (${totalDuration.toFixed(1)}s — 100% Original Audio, Zero Music)!`
          : `✅ الفيديو جاهز بصيغة MP4 قياسية للأندرويد والواتساب وتيك توك (${quality} • ${totalDuration.toFixed(1)} ثانية — صوت نقي بدون موسيقى)!`
      );
    } catch (err: unknown) {
      setStatusMsg(
        isEn
          ? `Export error: ${err instanceof Error ? err.message : "Failed"}`
          : `حصل خطأ في التصدير: ${err instanceof Error ? err.message : "جرّب تاني"}`
      );
    } finally {
      await releaseScreenWakeLockV126(wakeLockV126);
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

      {/* WAMDA v126 CAPCUT-EXACT ULTRA-CLEAN 44px TOP BAR */}
      <div className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-2xl bg-[#0b0b10] border border-white/10 shadow-lg">
        <div className="flex items-center gap-1.5 min-w-0">
          <label className="shrink-0 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-black text-[11px] cursor-pointer active:scale-95 transition">
            <span>{uploadingMedia ? "..." : isEn ? "+ Media" : "+ ميديا"}</span>
            <input
              type="file"
              accept="video/*,image/*"
              multiple
              onChange={handleAddMediaFiles}
              className="hidden"
            />
          </label>
          <button
            type="button"
            onClick={() => {
              const order: MontageRatioKey[] = ["9:16", "4:5", "1:1", "16:9"];
              setRatio(order[(order.indexOf(ratio) + 1) % order.length]);
            }}
            className="px-2 py-1.5 rounded-xl bg-white/[0.06] border border-white/10 text-[10.5px] font-black text-amber-300 active:scale-95 transition"
            title={isEn ? "Switch Aspect Ratio" : "تبديل مقاس الفيديو"}
          >
            {ratio}
          </button>
          <button
            type="button"
            onClick={handleUndo}
            disabled={undoStack.length === 0}
            className="w-7 h-7 rounded-lg bg-white/[0.06] text-xs text-white disabled:opacity-30 flex items-center justify-center"
            title={isEn ? "Undo" : "تراجع"}
          >
            ↩
          </button>
          <button
            type="button"
            onClick={handleRedo}
            disabled={redoStack.length === 0}
            className="w-7 h-7 rounded-lg bg-white/[0.06] text-xs text-white disabled:opacity-30 flex items-center justify-center"
            title={isEn ? "Redo" : "إعادة"}
          >
            ↪
          </button>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setProWorkbenchOpen((v) => !v)}
            className={`px-2 py-1.5 rounded-xl text-[10px] font-black border transition ${
              proWorkbenchOpen
                ? "bg-amber-400 text-slate-950 border-amber-300"
                : "bg-white/[0.06] text-white/75 border-white/10"
            }`}
            title={isEn ? "AI & Pro Tools" : "أدوات الذكاء والمحترفين"}
          >
            {proWorkbenchOpen ? "✕" : "✨ AI"}
          </button>
          <button
            type="button"
            disabled={clips.length === 0 || exporting}
            onClick={() => {
              setDockTab("export");
              setCapcutDrawerOpenV126(true);
              if (clips.length > 0 && !exporting) {
                void exportMontageVideo();
              }
            }}
            className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-cyan-400 to-teal-400 text-slate-950 font-black text-[11px] shadow-md disabled:opacity-35 active:scale-95 transition"
          >
            {exporting ? `${exportProgress}%` : isEn ? "Export" : "تصدير"}
          </button>
        </div>
      </div>

      {/* V102 OBSIDIAN PRO EMPTY STATE LAUNCHER */}
      {clips.length === 0 ? (
        <div className="rounded-3xl bg-gradient-to-b from-white/[0.04] to-black/80 border border-dashed border-amber-400/35 p-7 text-center space-y-4 shadow-2xl">
          <div className="w-16 h-16 mx-auto rounded-3xl bg-amber-400/15 border border-amber-400/35 flex items-center justify-center text-amber-300 shadow-lg">
            <IconFilm className="w-8 h-8" />
          </div>
          <div className="space-y-1.5">
            <h3 className="text-base font-black text-white">
              {isEn ? "Start a Flagship Montage Project" : "ابدأ مشروع مونتاج سينمائي جديد"}
            </h3>
            <p className="text-xs text-white/60 max-w-sm mx-auto leading-relaxed">
              {isEn
                ? "Select videos or photos from your phone — preserve original audio, auto-cut silences, add viral captions, PiP layers & pure cinema SFX."
                : "اختار فيديو أو صور من موبايلك — صوتك الأصلي محفوظ 100% مع حذف السكوت تلقائياً، تفريغ الكلام، طبقات PiP، ومؤثرات سينمائية بدون موسيقى."}
            </p>
          </div>
          <div className="grid grid-cols-3 gap-1.5 max-w-md mx-auto">
            <div className="rounded-2xl bg-white/[0.03] border border-white/[0.08] py-2 px-1.5 text-[10px] font-bold text-white/75">
              {isEn ? "100% Original Audio" : "صوت أصلي 100%"}
            </div>
            <div className="rounded-2xl bg-white/[0.03] border border-white/[0.08] py-2 px-1.5 text-[10px] font-bold text-white/75">
              {isEn ? "AI Auto-Captions" : "تفريغ كلام AI"}
            </div>
            <div className="rounded-2xl bg-white/[0.03] border border-white/[0.08] py-2 px-1.5 text-[10px] font-bold text-white/75">
              {isEn ? "Android Standard MP4" : "تصدير MP4 قياسي للأندرويد"}
            </div>
          </div>
          {/* WAMDA v109 INSTANT 1-PROMPT CINEMA DIRECTOR */}
          <div className="wamda-director-box rounded-2xl p-3.5 text-right space-y-2.5 max-w-lg mx-auto">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="text-xs font-black wamda-gold-text">
                {isEn ? "✨ Instant AI Director (1 Line → Full Reel)" : "✨ المخرج الفوري (من جملة واحدة لريلز كامل)"}
              </span>
              <span className="text-[9.5px] font-black px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-emerald-300">
                {isEn ? "4 Scenes + Human Voice" : "4 مشاهد + صوت بشري"}
              </span>
            </div>
            <div className="flex gap-1.5">
              <input
                type="text"
                value={directorPromptV109}
                onChange={(e) => setDirectorPromptV109(e.target.value)}
                placeholder={
                  isEn
                    ? "Type or speak any idea (e.g. Royal Oud Perfume 40% Off)..."
                    : "اكتب أو اتكلم بفكرة الفيديو (مثال: عطر عود ملكي بخصم 40%)..."
                }
                className="flex-1 min-w-0 rounded-xl bg-black/50 border border-amber-400/30 px-3 py-2.5 text-xs text-white placeholder:text-white/45 focus:outline-none focus:border-amber-300"
              />
              <button
                type="button"
                onClick={handleVoiceDictateV111}
                title={isEn ? "Speak your idea" : "اتكلم بفكرتك بالميكروفون"}
                className={`px-3 rounded-xl border text-sm font-black transition shrink-0 ${
                  micDictatingV111
                    ? "bg-rose-500/30 border-rose-400 text-rose-200 animate-pulse"
                    : "bg-white/[0.06] hover:bg-amber-400/20 border-amber-400/35 text-amber-200"
                }`}
              >
                🎤
              </button>
            </div>
            <input
              type="text"
              value={brandSigV111}
              onChange={(e) => {
                setBrandSigV111(e.target.value);
                try {
                  localStorage.setItem("wamda_v111_brand_sig", e.target.value);
                } catch {}
              }}
              placeholder={
                isEn
                  ? "Your Brand Name / WhatsApp (optional — stamped on all scenes & cover)"
                  : "اسم براندك أو رقمك (اختياري — يتطبع تلقائياً على المشاهد والغلاف)"
              }
              className="w-full rounded-xl bg-black/35 border border-white/15 px-3 py-1.5 text-[11px] text-amber-100 placeholder:text-white/40 focus:outline-none focus:border-amber-400/50"
            />
            <div className="flex items-center justify-between gap-2 bg-white/[0.03] border border-white/10 rounded-xl px-2.5 py-1.5">
              <label className="inline-flex items-center gap-2 text-[11px] font-black text-amber-200 cursor-pointer flex-1 min-w-0">
                <span>📸</span>
                <span className="truncate">
                  {productPhotoUrlV112
                    ? isEn
                      ? "Product photo ready ✓ (Tap to change)"
                      : "صورة منتجك جاهزة ✓ (اضغط للتغيير)"
                    : isEn
                    ? "Upload Real Product Photo (Optional — Stars in all 4 scenes!)"
                    : "ارفع صورة منتجك الحقيقي (اختياري — تظهر في الـ 4 مشاهد!)"}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleProductPhotoUploadV112}
                  className="hidden"
                />
              </label>
              {productPhotoUrlV112 && (
                <div className="flex items-center gap-1.5 shrink-0">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={productPhotoUrlV112}
                    alt="product"
                    className="w-7 h-7 rounded-lg object-cover border border-amber-400/50"
                  />
                  <button
                    type="button"
                    onClick={() => setProductPhotoUrlV112(null)}
                    className="text-[10px] text-rose-300 hover:text-rose-200 font-black px-1"
                  >
                    ✕
                  </button>
                </div>
              )}
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {(
                [
                  { id: "luxury", ar: "💎 إعلان", en: "💎 Luxury" },
                  { id: "dawah", ar: "🕌 دعوي", en: "🕌 Dawah" },
                  { id: "edu", ar: "🎓 تعليمي", en: "🎓 Edu" },
                  { id: "viral", ar: "🔥 ترند", en: "🔥 Viral" },
                ] as Array<{ id: DirectorVibeKey; ar: string; en: string }>
              ).map((v) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setDirectorVibeV109(v.id)}
                  className={`py-1.5 rounded-xl text-[10.5px] font-black border transition ${
                    directorVibeV109 === v.id
                      ? "bg-amber-400/25 border-amber-300 text-amber-200"
                      : "bg-white/[0.03] border-white/10 text-white/65 hover:text-white"
                  }`}
                >
                  {isEn ? v.en : v.ar}
                </button>
              ))}
            </div>
            <div className="flex items-center justify-between gap-2 flex-wrap pt-0.5">
              <label className="inline-flex items-center gap-1.5 text-[10.5px] font-bold text-white/80 cursor-pointer">
                <input
                  type="checkbox"
                  checked={directorAutoVoV109}
                  onChange={(e) => setDirectorAutoVoV109(e.target.checked)}
                  className="accent-amber-400"
                />
                <span>{isEn ? "🎙️ Auto Human Voiceover (Zero Music)" : "🎙️ صوت بشري تلقائي (بدون موسيقى)"}</span>
              </label>
              <label className="inline-flex items-center gap-1.5 text-[10.5px] font-bold text-amber-200/90 cursor-pointer">
                <input
                  type="checkbox"
                  checked={directorAiArtV110}
                  onChange={(e) => setDirectorAiArtV110(e.target.checked)}
                  className="accent-amber-400"
                />
                <span>{isEn ? "🎨 Real AI Cinema Art" : "🎨 صور سينمائية AI حقيقية"}</span>
              </label>
              <button
                type="button"
                disabled={directorBusyV109}
                onClick={() => void handleInstantDirectorV109()}
                className="w-full sm:w-auto px-4 py-2.5 rounded-xl wamda-gold-btn pro-sheen font-black text-xs active:scale-95 transition disabled:opacity-50"
              >
                {directorBusyV109
                  ? isEn
                    ? "✨ Directing..."
                    : "✨ جاري الإخراج..."
                  : isEn
                  ? "⚡ Create Full Reel Now"
                  : "⚡ اصنع الريلز كامل الآن"}
              </button>
            </div>
            {directorBusyV109 && (
              <div className="grid grid-cols-4 gap-1 pt-1">
                {(
                  [
                    { s: 1, ar: "1. سيناريو AI", en: "1. Script" },
                    { s: 2, ar: "2. صور AI", en: "2. AI Art" },
                    { s: 3, ar: "3. مونتاج", en: "3. Compose" },
                    { s: 4, ar: "4. صوت بشري", en: "4. Voice" },
                  ] as const
                ).map((st) => (
                  <div
                    key={st.s}
                    className={`rounded-lg py-1.5 px-1 text-center text-[9.5px] font-black border transition ${
                      directorStepV110 >= st.s
                        ? "bg-amber-400/25 border-amber-300 text-amber-200"
                        : "bg-white/[0.03] border-white/10 text-white/40"
                    }`}
                  >
                    {directorStepV110 > st.s ? "✓ " : ""}
                    {isEn ? st.en : st.ar}
                  </div>
                ))}
              </div>
            )}
            {hasAutosaveV109 && (
              <button
                type="button"
                onClick={handleRestoreAutosaveV109}
                className="w-full py-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-[10.5px] font-bold text-amber-200/90 transition"
              >
                {isEn ? "♻️ Restore Last Saved Session" : "♻️ استرجاع آخر جلسة محفوظة تلقائياً"}
              </button>
            )}
            <label className="w-full py-1.5 rounded-xl bg-white/[0.03] hover:bg-white/[0.07] border border-white/10 text-[10.5px] font-bold text-white/75 flex items-center justify-center gap-1.5 cursor-pointer transition">
              <span>📂 {isEn ? "Open Saved Project File (.wamda.json)" : "فتح ملف مشروع محفوظ من أي جهاز (.wamda.json)"}</span>
              <input
                type="file"
                accept=".json,.wamda.json,application/json"
                onChange={(e) => void handleImportProjectFileV117(e)}
                className="hidden"
              />
            </label>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5">
            <label className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-amber-300 via-amber-400 to-amber-500 text-slate-950 font-black text-xs shadow-xl cursor-pointer active:scale-95 transition">
              <IconSparkles className="w-4 h-4" />
              <span>{isEn ? "Choose Videos or Photos" : "اختار فيديوهات أو صور من الموبايل"}</span>
              <input
                type="file"
                accept="video/*,image/*"
                multiple
                onChange={handleAddMediaFiles}
                className="hidden"
              />
            </label>
            <button
              type="button"
              onClick={handleLaunchInstantDemoV105}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/50 text-emerald-200 font-black text-xs shadow-lg active:scale-95 transition"
            >
              <IconBolt className="w-4 h-4" />
              <span>{isEn ? "Try Instant Cinema Demo" : "⚡ جرّب المونتاج السينمائي فوراً"}</span>
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* WAMDA v126: Keep pre-canvas AI/Pro panels collapsed by default so Video Monitor opens first like CapCut! */}
          {proWorkbenchOpen && (
          <div className="space-y-2.5">
          {/* WAMDA v109 LIVE VIRAL SCORE METER + 1-TAP OPTIMIZER + QUICK DIRECTOR */}
          <div className="wamda-viral-meter rounded-2xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div className="flex items-center gap-3 min-w-0">
              <div
                className={`w-11 h-11 rounded-2xl flex flex-col items-center justify-center shrink-0 font-black border ${
                  viralMetricsV109.score >= 85
                    ? "bg-emerald-500/20 border-emerald-400/50 text-emerald-200"
                    : "bg-amber-500/20 border-amber-400/50 text-amber-200"
                }`}
              >
                <span className="text-xs leading-none">{viralMetricsV109.score}%</span>
                <span className="text-[8px] opacity-80">{isEn ? "VIRAL" : "الجودة"}</span>
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-xs font-black text-white">
                    {isEn ? "Live Viral Readiness Meter" : "مقياس الجاهزية الفيروسية الحي"}
                  </span>
                  <span className="text-[9.5px] font-bold text-emerald-300/90">
                    {isEn ? "💾 Auto-saved" : "💾 محفوظ تلقائياً"}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 flex-wrap mt-1">
                  {viralMetricsV109.checks.slice(0, 4).map((chk, idx) => (
                    <span
                      key={idx}
                      className={`text-[9.5px] font-bold px-1.5 py-0.5 rounded-md ${
                        chk.ok
                          ? "bg-emerald-500/15 text-emerald-200 border border-emerald-400/25"
                          : "bg-white/[0.04] text-white/55 border border-white/10"
                      }`}
                    >
                      {chk.ok ? "✓" : "•"} {chk.label}
                    </span>
                  ))}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              {viralMetricsV109.score < 100 && (
                <button
                  type="button"
                  onClick={handleAutoFixViralScoreV109}
                  className="px-3 py-2 rounded-xl wamda-gold-btn font-black text-[11px] active:scale-95 transition"
                >
                  {isEn ? "✨ Boost to 100%" : "✨ ارفع الجودة لـ 100%"}
                </button>
              )}
              <button
                type="button"
                onClick={() => setShowDirectorModalV109((v) => !v)}
                className="px-3 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-amber-400/35 text-amber-200 font-black text-[11px] active:scale-95 transition"
              >
                {isEn ? "✨ New AI Reel" : "✨ ريلز جديد من جملة"}
              </button>
              {clips.some((c) => c.kind === "video") && (
                <button
                  type="button"
                  onClick={handleAutoSplitViralShortsV110}
                  className="px-3 py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/35 text-emerald-200 font-black text-[11px] active:scale-95 transition"
                >
                  {isEn ? "✂️ Split 3 Shorts" : "✂️ قسّم 3 ريلز"}
                </button>
              )}
              {publishPackV110 && (
                <button
                  type="button"
                  onClick={() => setShowPublishPackV110((v) => !v)}
                  className="px-3 py-2 rounded-xl bg-amber-400/15 hover:bg-amber-400/25 border border-amber-300/45 text-amber-200 font-black text-[11px] active:scale-95 transition"
                >
                  {isEn ? "📋 Publish Pack" : "📋 حزمة النشر"}
                </button>
              )}
              <button
                type="button"
                onClick={() => void handleExportViralCoverV111()}
                className="px-3 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/20 text-white font-black text-[11px] active:scale-95 transition"
              >
                {isEn ? "🖼️ HD Cover" : "🖼️ غلاف HD"}
              </button>
              <button
                type="button"
                onClick={() => setShowGoldWaveformV112((v) => !v)}
                className={`px-3 py-2 rounded-xl border font-black text-[11px] active:scale-95 transition ${
                  showGoldWaveformV112
                    ? "bg-amber-400/20 border-amber-300/50 text-amber-200"
                    : "bg-white/[0.04] border-white/15 text-white/60"
                }`}
              >
                {isEn ? "〰️ Gold Wave" : "〰️ موجة ذهبية"}
              </button>
              <button
                type="button"
                onClick={handleExportProjectFileV117}
                className="px-2.5 py-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.12] border border-white/15 text-white/85 font-black text-[11px] active:scale-95 transition"
                title={isEn ? "Save portable .wamda.json project" : "حفظ ملف المشروع لنقله لأي جهاز"}
              >
                💾 {isEn ? "Backup" : "حفظ ملف"}
              </button>
              <button
                type="button"
                onClick={() => void handleNativeShareV117()}
                className="px-2.5 py-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/45 text-emerald-200 font-black text-[11px] active:scale-95 transition"
              >
                📲 {isEn ? "Share" : "مشاركة"}
              </button>
              {directorScenesV111.length > 0 && (
                <button
                  type="button"
                  onClick={() => setShowStoryboardV111((v) => !v)}
                  className="px-3 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/45 text-amber-200 font-black text-[11px] active:scale-95 transition"
                >
                  {isEn ? "✏️ Edit Scenes" : "✏️ عدّل المشاهد"}
                </button>
              )}
            </div>
          </div>

          {showDirectorModalV109 && (
            <div className="wamda-director-box rounded-2xl p-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black wamda-gold-text">
                  {isEn ? "✨ Instant AI Director" : "✨ اصنع ريلز جديد من جملة واحدة"}
                </span>
                <button
                  type="button"
                  onClick={() => setShowDirectorModalV109(false)}
                  className="text-xs text-white/60 hover:text-white px-2"
                >
                  ✕
                </button>
              </div>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={directorPromptV109}
                  onChange={(e) => setDirectorPromptV109(e.target.value)}
                  placeholder={
                    isEn
                      ? "New reel topic..."
                      : "اكتب موضوع الريلز الجديد..."
                  }
                  className="flex-1 rounded-xl bg-black/50 border border-amber-400/30 px-3 py-2 text-xs text-white placeholder:text-white/45"
                />
                <button
                  type="button"
                  disabled={directorBusyV109}
                  onClick={() => void handleInstantDirectorV109()}
                  className="px-4 py-2 rounded-xl wamda-gold-btn font-black text-xs shrink-0"
                >
                  {directorBusyV109 ? "..." : isEn ? "⚡ Generate" : "⚡ اصنع الآن"}
                </button>
              </div>
            </div>
          )}

          {showStoryboardV111 && directorScenesV111.length > 0 && (
            <div className="wamda-director-box rounded-2xl p-3.5 space-y-2.5 text-right">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-black wamda-gold-text">
                  {isEn ? "✏️ Live 4-Scene Storyboard Editor (Instant 0.05s Update)" : "✏️ محرر المشاهد الفوري (عدّل أي نص أو غيّر صورة AI بضغطة)"}
                </span>
                <button
                  type="button"
                  onClick={() => setShowStoryboardV111(false)}
                  className="text-xs text-white/60 hover:text-white px-2"
                >
                  ✕
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {directorScenesV111.map((sc, idx) => (
                  <div key={sc.id} className="rounded-xl bg-black/40 border border-white/10 p-2.5 space-y-1.5">
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-[10px] font-black text-amber-300">{sc.badge}</span>
                      <button
                        type="button"
                        disabled={rerollingIdxV111 === idx}
                        onClick={() => void handleRerollSceneArtV111(idx)}
                        className="text-[10px] font-black px-2 py-0.5 rounded-lg bg-amber-400/15 hover:bg-amber-400/25 border border-amber-400/35 text-amber-200 disabled:opacity-50"
                      >
                        {rerollingIdxV111 === idx ? "..." : isEn ? "🎨 New AI Art" : "🎨 خلفية AI جديدة"}
                      </button>
                    </div>
                    <input
                      type="text"
                      defaultValue={sc.headline}
                      onBlur={(e) => {
                        if (e.target.value !== sc.headline) {
                          void handleUpdateStoryboardSceneV111(idx, e.target.value, sc.subline);
                        }
                      }}
                      className="w-full rounded-lg bg-black/50 border border-white/15 px-2.5 py-1.5 text-[11px] font-bold text-white"
                    />
                    <input
                      type="text"
                      defaultValue={sc.subline}
                      onBlur={(e) => {
                        if (e.target.value !== sc.subline) {
                          void handleUpdateStoryboardSceneV111(idx, sc.headline, e.target.value);
                        }
                      }}
                      className="w-full rounded-lg bg-black/50 border border-white/10 px-2.5 py-1 text-[10.5px] text-white/80"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {showPublishPackV110 && publishPackV110 && (
            <div className="wamda-director-box rounded-2xl p-3.5 space-y-2.5 text-right">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-black wamda-gold-text">
                  {isEn ? "📋 AI Viral Publish Pack (Ready to Paste)" : "📋 حزمة النشر الفيروسي الكاملة (انسخ وانشر فوراً)"}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      const fullText = [
                        publishPackV110.titles[0] || "",
                        "",
                        publishPackV110.description,
                        "",
                        publishPackV110.hashtags.join(" "),
                        "",
                        `Pinned Comment: ${publishPackV110.pinnedComment}`,
                      ].join("\n");
                      navigator.clipboard?.writeText(fullText);
                      setCopiedPackV110(true);
                      setTimeout(() => setCopiedPackV110(false), 2000);
                    }}
                    className="px-3 py-1 rounded-lg wamda-gold-btn font-black text-[10.5px]"
                  >
                    {copiedPackV110 ? (isEn ? "✓ Copied!" : "✓ تم النسخ!") : isEn ? "Copy All" : "نسخ الكل"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowPublishPackV110(false)}
                    className="text-xs text-white/60 hover:text-white px-1.5"
                  >
                    ✕
                  </button>
                </div>
              </div>
              <div className="space-y-1">
                <div className="text-[10px] font-bold text-amber-300/90">
                  {isEn ? "🔥 3 Viral Titles:" : "🔥 3 عناوين فيروسية مقترحة:"}
                </div>
                {publishPackV110.titles.map((t, i) => (
                  <div key={i} className="text-[11px] font-bold text-white/90 bg-black/35 rounded-lg px-2.5 py-1.5 border border-white/10">
                    {t}
                  </div>
                ))}
              </div>
              <div className="space-y-1">
                <div className="text-[10px] font-bold text-emerald-300/90">
                  {isEn ? "📝 Description & Hashtags:" : "📝 الوصف والهاشتاجات:"}
                </div>
                <p className="text-[11px] text-white/80 bg-black/35 rounded-lg p-2.5 border border-white/10 whitespace-pre-line">
                  {publishPackV110.description}
                </p>
                <div className="text-[10.5px] font-bold text-amber-200/85 bg-black/35 rounded-lg px-2.5 py-1.5 border border-white/10">
                  {publishPackV110.hashtags.join(" ")}
                </div>
              </div>
              <div className="text-[10.5px] text-white/80 bg-emerald-500/10 rounded-lg px-2.5 py-1.5 border border-emerald-400/25">
                <span className="font-black text-emerald-300">{isEn ? "📌 Pinned Comment: " : "📌 أول تعليق مثبّت: "}</span>
                {publishPackV110.pinnedComment}
              </div>
            </div>
          )}

          {/* 1-TAP AI AUTO-MONTAGE BAR (CAPCUT AUTOCUT) */}
          <div className="rounded-2xl wamda-royal-bar p-3 space-y-2 shadow-xl">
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
                className="pro-sheen px-4 py-2 rounded-xl wamda-gold-btn font-black text-xs active:scale-95 transition disabled:opacity-50 shrink-0"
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
            {/* V105 6 Legendary 1-Tap Commercial Master Looks */}
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5 pt-0.5">
              {[
                { id: "tiktok" as const, ar: "🔥 تيك توك فيرال", en: "🔥 TikTok Viral" },
                { id: "luxury" as const, ar: "👑 دبي الذهبي", en: "👑 Dubai Gold" },
                { id: "edu" as const, ar: "🎙️ بودكاست/شرح", en: "🎙️ Podcast" },
                { id: "promo" as const, ar: "🛍️ عرض وخصم", en: "🛍️ Promo 4:5" },
                { id: "dawah" as const, ar: "📖 توعوي نقي", en: "📖 Pure Calm" },
                { id: "netflix" as const, ar: "🎬 نيتفليكس", en: "🎬 Cinema" },
              ].map((lk) => (
                <button
                  key={lk.id}
                  type="button"
                  onClick={() => applyCommercialLookV102(lk.id)}
                  className="py-1.5 px-1.5 rounded-xl bg-black/50 hover:bg-amber-400/20 border border-white/12 hover:border-amber-400/45 text-[10px] font-black text-white/85 transition active:scale-95 truncate"
                >
                  {isEn ? lk.en : lk.ar}
                </button>
              ))}
            </div>
            {aiMsg && (
              <div className="rounded-xl bg-black/55 border border-amber-400/35 px-2.5 py-1.5 text-[11px] font-bold text-amber-200">
                {aiMsg}
              </div>
            )}
          </div>

          </div>
          )}

          {/* V105 Clean Quick vs Pro Workbench Switch (Hidden unless Pro mode open) */}
          {proWorkbenchOpen && (
          <div className="space-y-2">
          <div className="flex items-center justify-between gap-2 px-1">
            <span className="text-[11px] font-black text-white/75">
              {proWorkbenchOpen
                ? isEn ? "🎛️ Pro Director Suite Active" : "🎛️ وضع المحترفين مفتوح (كل الأدوات المتقدمة)"
                : isEn ? "⚡ Clean Quick Mode (CapCut-Simple)" : "⚡ الوضع السريع المبسّط (نظيف وسريع على الموبايل)"}
            </span>
            <button
              type="button"
              onClick={() => setProWorkbenchOpen((v) => !v)}
              className={`px-3 py-1.5 rounded-xl text-[11px] font-black border transition active:scale-95 ${
                proWorkbenchOpen
                  ? "bg-amber-400 text-slate-950 border-amber-300"
                  : "bg-white/10 text-amber-200 border-amber-400/35"
              }`}
            >
              {proWorkbenchOpen
                ? isEn ? "Switch to Quick Mode" : "✨ رجوع للوضع السريع"
                : isEn ? "🎛️ Open Pro Tools" : "🎛️ فتح أدوات المحترفين"}
            </button>
          </div>
          {proWorkbenchOpen && (
          <MontageProEngine30
            isEn={isEn}
            clips={clips}
            captions={captions}
            ratio={ratio}
            totalDuration={totalDuration}
            sfxEnabled={sfxEnabled}
            showRetentionBar={showRetentionBar}
            onApplyLook={(mode) => applyCommercialLookV102(mode)}
            onInjectCaptions={(newCaps) => {
              setCaptions(newCaps);
              setActiveCapIdx(0);
            }}
            onFastPaceClips={(maxSec) => {
              setClips((prev) =>
                prev.map((c) => {
                  const available = Math.max(0.6, c.sourceDuration - c.trimStart);
                  const nextEnd = Math.min(c.sourceDuration, c.trimStart + Math.min(available, maxSec));
                  return { ...c, trimEnd: Number(nextEnd.toFixed(2)) };
                })
              );
              setAiMsg(
                isEn
                  ? `Smart-paced all ${clips.length} clips to <= ${maxSec}s cuts!`
                  : `تم ضبط إيقاع كل اللقطات (${clips.length}) بحد أقصى ${maxSec} ثانية لكل لقطة! ⚡`
              );
            }}
            onAutoFixReadiness={() => {
              setSfxEnabled(false);
              setShowRetentionBar(true);
              if (captions.length === 0 && clips.length > 0) {
                const dur = Math.max(4, totalDuration || 10);
                setCaptions([
                  {
                    id: `cap_autofix_${Date.now()}_0`,
                    startSec: 0,
                    endSec: Number((dur * 0.45).toFixed(2)),
                    text: isEn ? "Watch this before you scroll ✨" : "شوف الفرق بنفسك في ثواني ✨",
                    style: "hormozi",
                    anim: "zoomBurst",
                    posY: "center",
                    scale: 1.06,
                  },
                  {
                    id: `cap_autofix_${Date.now()}_1`,
                    startSec: Number((dur * 0.48).toFixed(2)),
                    endSec: Number(Math.max(dur * 0.52, dur - 0.1).toFixed(2)),
                    text: isEn ? "Tap the link to order now 🚀" : "اضغط على الرابط واطلب دلوقتي 🚀",
                    style: "gold",
                    anim: "bouncePop",
                    posY: "bottom",
                    scale: 1,
                  },
                ]);
              }
              setAiMsg(
                isEn
                  ? "Auto-fixed readiness: Pure Cinema SFX ON + Retention Bar + Starter Captions!"
                  : "تم إصلاح كل النواقص تلقائياً: مؤثرات سينمائية بدون موسيقى + شريط جذب + كابشن جاهز ✅"
              );
            }}
            onNotify={(msg) => setAiMsg(msg)}
          />
          )}

          </div>
          )}

          {/* LIVE MONITOR STAGE */}
          <div className="rounded-3xl bg-[#05050a] border border-white/15 p-3 space-y-2.5 shadow-2xl">
            {/* Canvas Monitor (v126: Direct Touch Drag for PiP & Captions + Tap to Play/Pause) */}
            <div className="relative flex justify-center bg-black rounded-2xl overflow-hidden border border-white/10">
              <canvas
                ref={canvasRef}
                onPointerDown={handleCanvasPointerDownV126}
                onPointerMove={handleCanvasPointerMoveV126}
                onPointerUp={handleCanvasPointerUpV126}
                onPointerCancel={handleCanvasPointerUpV126}
                className="max-h-[360px] w-auto object-contain cursor-pointer touch-none select-none"
              />
              {canvasDragHintV126 && (
                <div className="pointer-events-none absolute top-2 left-1/2 -translate-x-1/2 px-2.5 py-1 rounded-full bg-black/80 border border-cyan-400/50 text-[10px] font-black text-cyan-200 shadow-lg">
                  {canvasDragHintV126}
                </div>
              )}
              {showSafeZone && (
                <div className="pointer-events-none absolute inset-0 flex justify-center">
                  <div className="relative h-full aspect-[9/16] max-w-full border border-dashed border-amber-400/60">
                    <div className="absolute top-2 inset-x-3 h-6 rounded bg-rose-500/20 border border-rose-400/40 flex items-center justify-center text-[9px] font-bold text-rose-200">
                      {isEn ? "Top UI Zone" : "منطقة العنوان العلوي"}
                    </div>
                    <div className="absolute right-1.5 bottom-16 w-8 h-32 rounded bg-rose-500/20 border border-rose-400/40 flex items-center justify-center text-[8px] font-bold text-rose-200 [writing-mode:vertical-rl]">
                      {isEn ? "Buttons" : "الأزرار"}
                    </div>
                    <div className="absolute bottom-1.5 inset-x-2 h-12 rounded bg-rose-500/20 border border-rose-400/40 flex items-center justify-center text-[9px] font-bold text-rose-200">
                      {isEn ? "Captions / Description Zone" : "منطقة الوصف والكابشن"}
                    </div>
                  </div>
                </div>
              )}
              {!isPlaying && (
                <button
                  type="button"
                  onClick={togglePlay}
                  className="absolute inset-0 m-auto w-14 h-14 rounded-full bg-black/70 border border-white/30 text-white text-xl flex items-center justify-center shadow-2xl active:scale-90 transition"
                >
                  ▶
                </button>
              )}
            </div>

            {/* WAMDA v126 CAPCUT-EXACT PLAYBACK & UTILITY STRIP */}
            <div className="flex items-center justify-between gap-2 px-1">
              <span className="text-[10.5px] font-mono font-bold text-white/85">
                {fmtTime(playheadSec)} <span className="text-white/40">/ {fmtTime(totalDuration)}</span>
              </span>
              <button
                type="button"
                onClick={togglePlay}
                className="w-8 h-8 rounded-full bg-white text-slate-950 font-black text-xs flex items-center justify-center shadow active:scale-90 transition"
                title={isPlaying ? "Pause" : "Play"}
              >
                {isPlaying ? "❚❚" : "▶"}
              </button>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setV97((x) => ({ ...x, compareOriginal: !x.compareOriginal }))}
                  className={`px-2 py-1 rounded-lg text-[9.5px] font-black border ${
                    v97.compareOriginal
                      ? "bg-cyan-400 text-slate-950 border-cyan-300"
                      : "bg-white/[0.06] border-white/10 text-white/75"
                  }`}
                >
                  {isEn ? "Compare" : "قبل/بعد"}
                </button>
                <button
                  type="button"
                  onClick={() => setShowSafeZone((v) => !v)}
                  className={`px-2 py-1 rounded-lg text-[9.5px] font-black border ${
                    showSafeZone
                      ? "bg-amber-400 text-slate-950 border-amber-300"
                      : "bg-white/[0.06] border-white/10 text-white/75"
                  }`}
                >
                  {isEn ? "Safe" : "أمان"}
                </button>
                <button
                  type="button"
                  onClick={() => handleSaveDraftV96(false)}
                  className="px-2 py-1 rounded-lg bg-white/[0.06] border border-white/10 text-[9.5px] font-black text-emerald-300"
                  title={draftSavedAtV96 ? `آخر حفظ ${draftSavedAtV96}` : "حفظ"}
                >
                  💾
                </button>
              </div>
            </div>

            {/* WAMDA v113 + v125 INTERACTIVE VISUAL FILMSTRIP TIMELINE WITH ZOOM */}
            <div className="rounded-2xl bg-black/55 border border-white/10 p-2 space-y-2">
              <div className="flex items-center justify-between gap-2 px-0.5">
                <span className="text-[10px] font-black text-white/60">
                  {isEn ? "🎞️ Timeline" : "🎞️ التايم لاين"} ({totalDuration.toFixed(1)}s)
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setTimelineZoomV125((z) => Math.max(1, Number((z - 0.5).toFixed(1))))}
                    className="w-6 h-5 rounded bg-white/10 text-white text-[11px] font-black"
                  >
                    -
                  </button>
                  <span className="text-[9.5px] font-black text-amber-300 min-w-[30px] text-center">
                    {timelineZoomV125.toFixed(1)}x
                  </span>
                  <button
                    type="button"
                    onClick={() => setTimelineZoomV125((z) => Math.min(4, Number((z + 0.5).toFixed(1))))}
                    className="w-6 h-5 rounded bg-white/10 text-white text-[11px] font-black"
                  >
                    +
                  </button>
                </div>
              </div>
              <div className="overflow-x-auto no-scrollbar rounded-xl bg-black/75 p-1.5">
              <div
                ref={timelineTrackRefV126}
                onPointerDown={handleTimelinePointerDownV126}
                onPointerMove={handleTimelinePointerMoveV126}
                onPointerUp={handleTimelinePointerUpV126}
                onPointerCancel={handleTimelinePointerUpV126}
                style={{ width: `${Math.round(timelineZoomV125 * 100)}%`, minWidth: "100%" }}
                className="relative flex items-stretch gap-1 h-14 touch-none select-none cursor-ew-resize"
              >
                {clips.map((cl, idx) => {
                  const dur = getClipEffectiveDuration(cl);
                  const pct = totalDuration > 0 ? Math.max(12, (dur / totalDuration) * 100) : 100 / Math.max(1, clips.length);
                  const startOffset = clips.slice(0, idx).reduce((acc, item) => acc + getClipEffectiveDuration(item), 0);
                  const isActive = idx === activeClipIdx;
                  return (
                    <div
                      key={cl.id}
                      onClick={(ev) => {
                        ev.stopPropagation();
                        setActiveClipIdx(idx);
                        playheadRef.current = startOffset + 0.05;
                        setPlayheadSec(startOffset + 0.05);
                      }}
                      style={{ flexBasis: `${pct}%` }}
                      className={`relative min-w-[54px] h-full rounded-lg overflow-hidden border-2 transition text-right ${
                        isActive
                          ? "border-white ring-1 ring-cyan-400/70"
                          : "border-white/15 opacity-75 hover:opacity-100"
                      }`}
                    >
                      {cl.thumbUrl && (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={cl.thumbUrl}
                          alt={cl.name}
                          className="w-full h-full object-cover opacity-75 pointer-events-none"
                        />
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent pointer-events-none" />
                      {isActive && (
                        <>
                          <span
                            onPointerDown={(ev) => handleTrimHandleDownV126(ev, "start", cl)}
                            className="absolute inset-y-0 left-0 w-3 bg-white text-slate-950 text-[8px] font-black flex items-center justify-center cursor-ew-resize z-20"
                            title={isEn ? "Drag to trim start" : "اسحب لقص البداية"}
                          >
                            ‹
                          </span>
                          <span
                            onPointerDown={(ev) => handleTrimHandleDownV126(ev, "end", cl)}
                            className="absolute inset-y-0 right-0 w-3 bg-white text-slate-950 text-[8px] font-black flex items-center justify-center cursor-ew-resize z-20"
                            title={isEn ? "Drag to trim end" : "اسحب لقص النهاية"}
                          >
                            ›
                          </span>
                        </>
                      )}
                      <span className="absolute bottom-0.5 right-4 text-[9px] font-black text-white drop-shadow pointer-events-none">
                        {dur.toFixed(1)}s{cl.speed !== 1 ? ` • ${cl.speed}x` : ""}
                      </span>
                      <span className="absolute top-0.5 left-4 text-[8px] font-black px-1 rounded bg-black/70 text-cyan-300 pointer-events-none">
                        #{idx + 1}
                      </span>
                    </div>
                  );
                })}
                {/* Premiere Chapter Markers (Emerald Pins) */}
                {totalDuration > 0 &&
                  nleV114.markers.map((mk) => (
                    <button
                      key={mk.id}
                      type="button"
                      title={`${mk.label} (${fmtTime(mk.timeSec)})`}
                      onClick={() => {
                        playheadRef.current = mk.timeSec;
                        setPlayheadSec(mk.timeSec);
                      }}
                      style={{
                        left: `${Math.min(98, Math.max(2, (mk.timeSec / totalDuration) * 100))}%`,
                      }}
                      className="absolute top-0 w-2 h-2 -translate-x-1/2 rounded-full bg-emerald-400 ring-2 ring-emerald-300/60 z-20"
                    />
                  ))}
                {/* Live Glowing Gold Playhead Needle */}
                {totalDuration > 0 && (
                  <div
                    className="pointer-events-none absolute top-0 bottom-0 w-0.5 bg-amber-300 shadow-[0_0_10px_#fbbf24] z-10"
                    style={{
                      left: `${Math.min(99, Math.max(1, (playheadSec / totalDuration) * 100))}%`,
                    }}
                  />
                )}
              </div>
              </div>

              {/* WAMDA v126 CAPCUT-EXACT 1-TAP QUICK BAR (SPLIT • DUPLICATE • FREEZE • DENOISE • WAV • DELETE) */}
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                <button
                  type="button"
                  onClick={splitClipAtPlayhead}
                  className="shrink-0 px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-[10px] font-black text-white active:scale-95"
                >
                  ✂️ {isEn ? "Split" : "تقسيم"}
                </button>
                <button
                  type="button"
                  onClick={duplicateClip}
                  className="shrink-0 px-2.5 py-1.5 rounded-xl bg-white/[0.06] border border-white/10 text-[10px] font-black text-white/85 active:scale-95"
                >
                  📋 {isEn ? "Duplicate" : "تكرار"}
                </button>
                <button
                  type="button"
                  onClick={handleFreezeFrameV96}
                  className="shrink-0 px-2.5 py-1.5 rounded-xl bg-white/[0.06] border border-white/10 text-[10px] font-black text-cyan-200 active:scale-95"
                >
                  ❄️ {isEn ? "Freeze" : "تجميد"}
                </button>
                <button
                  type="button"
                  onClick={() => setReduceNoiseV125((v) => !v)}
                  className={`shrink-0 px-2.5 py-1.5 rounded-xl border text-[10px] font-black active:scale-95 ${
                    reduceNoiseV125
                      ? "bg-emerald-500/20 border-emerald-400/50 text-emerald-200"
                      : "bg-white/[0.06] border-white/10 text-white/75"
                  }`}
                >
                  🎙️ {isEn ? (reduceNoiseV125 ? "Denoise ON" : "Denoise") : (reduceNoiseV125 ? "تنقية الصوت ✓" : "تنقية الصوت")}
                </button>
                <button
                  type="button"
                  onClick={() => void handleExtractAudioWavV125()}
                  disabled={extractingAudioV125}
                  className="shrink-0 px-2.5 py-1.5 rounded-xl bg-white/[0.06] border border-white/10 text-[10px] font-black text-amber-200 disabled:opacity-40 active:scale-95"
                >
                  🔊 {extractingAudioV125 ? "..." : isEn ? "Extract WAV" : "فصل الصوت"}
                </button>
                {clips.length > 1 && (
                  <button
                    type="button"
                    onClick={deleteClip}
                    className="shrink-0 px-2.5 py-1.5 rounded-xl bg-rose-500/15 border border-rose-400/35 text-[10px] font-black text-rose-200 active:scale-95"
                  >
                    🗑️ {isEn ? "Delete" : "حذف"}
                  </button>
                )}
              </div>

              {/* 1-Tap CapCut Pro NLE Speed & Action Strip */}
              <div className="flex items-center justify-between gap-1.5 flex-wrap">
                <div className="flex items-center gap-1 flex-wrap">
                  <span className="text-[9.5px] font-black text-white/55 px-1">
                    {isEn ? "Speed:" : "السرعة:"}
                  </span>
                  {[0.75, 1, 1.25, 1.5, 2].map((spd) => (
                    <button
                      key={spd}
                      type="button"
                      onClick={() => handleSetActiveClipSpeedV113(spd)}
                      className={`px-1.5 py-0.5 rounded-md text-[10px] font-black border transition ${
                        (clips[activeClipIdx]?.speed ?? 1) === spd
                          ? "bg-amber-400 text-slate-950 border-amber-300"
                          : "bg-white/[0.04] text-white/75 border-white/10 hover:text-white"
                      }`}
                    >
                      {spd}x
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-1 flex-wrap">
                  <button
                    type="button"
                    onClick={() => setShowHookBarV113((v) => !v)}
                    className={`px-2 py-1 rounded-lg text-[10px] font-black border transition ${
                      showHookBarV113
                        ? "bg-amber-400 text-slate-950 border-amber-300"
                        : "bg-amber-400/15 text-amber-200 border-amber-400/35"
                    }`}
                  >
                    🔥 {isEn ? "3s Hook" : "هوك 3ث"}
                  </button>
                  <button
                    type="button"
                    onClick={handleFreezeFrameV96}
                    className="px-2 py-1 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 text-cyan-200 text-[10px] font-black"
                  >
                    ❄️ {isEn ? "Freeze" : "تثبيت"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setCinemaBars((b) => !b)}
                    className={`px-2 py-1 rounded-lg text-[10px] font-black border ${
                      cinemaBars
                        ? "bg-amber-400/25 border-amber-300 text-amber-200"
                        : "bg-white/[0.06] border-white/15 text-white/75"
                    }`}
                  >
                    🎬 {isEn ? "Bars" : "سينما"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowQuickColorV113((v) => !v)}
                    className={`px-2 py-1 rounded-lg text-[10px] font-black border ${
                      showQuickColorV113
                        ? "bg-emerald-500/25 border-emerald-400 text-emerald-200"
                        : "bg-white/[0.06] border-white/15 text-white/75"
                    }`}
                  >
                    🎨 {isEn ? "Color" : "ألوان"}
                  </button>
                  <button
                    type="button"
                    onClick={handleToggleActiveClipMuteV113}
                    className={`px-2 py-1 rounded-lg text-[10px] font-black border ${
                      clips[activeClipIdx]?.muted
                        ? "bg-rose-500/25 border-rose-400 text-rose-200"
                        : "bg-white/[0.06] border-white/15 text-white/75"
                    }`}
                  >
                    {clips[activeClipIdx]?.muted ? "🔇" : "🔊"}
                  </button>
                  <button
                    type="button"
                    onClick={handleUndo}
                    disabled={undoStack.length === 0}
                    className="px-2 py-1 rounded-lg bg-white/[0.06] border border-white/15 text-white/80 text-[10px] font-black disabled:opacity-30"
                    title={isEn ? "Undo" : "تراجع"}
                  >
                    ↩️
                  </button>
                  <button
                    type="button"
                    onClick={handleRedo}
                    disabled={redoStack.length === 0}
                    className="px-2 py-1 rounded-lg bg-white/[0.06] border border-white/15 text-white/80 text-[10px] font-black disabled:opacity-30"
                    title={isEn ? "Redo" : "إعادة"}
                  >
                    ↪️
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowMasterRackV114((v) => !v)}
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-black border transition ${
                      showMasterRackV114
                        ? "wamda-gold-btn border-amber-300"
                        : "bg-gradient-to-r from-amber-500/20 to-emerald-500/20 border-amber-400/45 text-amber-200"
                    }`}
                  >
                    🎛️ {isEn ? "Master NLE" : "بريمير • كين ماستر"}
                  </button>
                </div>
              </div>

              {/* WAMDA v114 5-TAB PREMIERE / DAVINCI / KINEMASTER MASTER NLE RACK */}
              {showMasterRackV114 && (
                <div className="pt-2 border-t border-amber-400/25 space-y-2.5">
                  <div className="grid grid-cols-5 gap-1">
                    {(
                      [
                        { id: "mask", ar: "🎭 ماسك", en: "🎭 Mask" },
                        { id: "lumetri", ar: "🌈 لوميتري", en: "🌈 Lumetri" },
                        { id: "broadcast", ar: "📺 بث", en: "📺 GFX" },
                        { id: "audio", ar: "🎚️ صوت", en: "🎚️ Audio" },
                        { id: "frames", ar: "📍 فريم", en: "📍 Frame" },
                      ] as const
                    ).map((tb) => (
                      <button
                        key={tb.id}
                        type="button"
                        onClick={() => setMasterRackTabV114(tb.id)}
                        className={`py-1.5 rounded-xl text-[10px] font-black border transition ${
                          masterRackTabV114 === tb.id
                            ? "bg-amber-400/25 border-amber-300 text-amber-200"
                            : "bg-white/[0.03] border-white/10 text-white/65 hover:text-white"
                        }`}
                      >
                        {isEn ? tb.en : tb.ar}
                      </button>
                    ))}
                  </div>

                  {/* TAB 1: PREMIERE MASKS & KEYFRAME MOTION */}
                  {masterRackTabV114 === "mask" && (
                    <div className="space-y-2">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {(
                          [
                            { id: "none", ar: "بدون", en: "None" },
                            { id: "filmFrame", ar: "🎥 كاميرا REC 4K", en: "🎥 REC 4K" },
                            { id: "roundedCard", ar: "🖼️ إطار ذهبي", en: "🖼️ Gold Frame" },
                            { id: "circle", ar: "⭕ دائرة سبوت", en: "⭕ Spotlight" },
                            { id: "splitH", ar: "➗ خط سينمائي", en: "➗ Split Line" },
                          ] as Array<{ id: NleMaskKeyV114; ar: string; en: string }>
                        ).map((m) => (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() => setNleV114((p) => ({ ...p, mask: m.id }))}
                            className={`px-2.5 py-1 rounded-lg text-[10px] font-black border ${
                              nleV114.mask === m.id
                                ? "bg-amber-400 text-slate-950 border-amber-300"
                                : "bg-white/[0.04] border-white/15 text-white/80"
                            }`}
                          >
                            {isEn ? m.en : m.ar}
                          </button>
                        ))}
                      </div>
                      <div className="rounded-xl bg-black/40 border border-white/10 p-2 space-y-1.5">
                        <label className="inline-flex items-center gap-2 text-[10.5px] font-black text-amber-200 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={nleV114.keyframeEnabled}
                            onChange={(e) =>
                              setNleV114((p) => ({ ...p, keyframeEnabled: e.target.checked }))
                            }
                            className="accent-amber-400"
                          />
                          <span>
                            {isEn
                              ? "◆ Premiere Smooth Bezier Keyframe Zoom (Start → End)"
                              : "◆ كيفريم زووم سينمائي ناعم (بداية ← نهاية اللقطة)"}
                          </span>
                        </label>
                        {nleV114.keyframeEnabled && (
                          <div className="grid grid-cols-2 gap-2">
                            <label className="text-[9.5px] text-white/75 font-bold">
                              {isEn ? "Start Scale" : "زووم البداية"} ({nleV114.kfStartScale.toFixed(2)}x)
                              <input
                                type="range"
                                min={1}
                                max={1.45}
                                step={0.02}
                                value={nleV114.kfStartScale}
                                onChange={(e) =>
                                  setNleV114((p) => ({ ...p, kfStartScale: Number(e.target.value) }))
                                }
                                className="w-full accent-amber-400"
                              />
                            </label>
                            <label className="text-[9.5px] text-white/75 font-bold">
                              {isEn ? "End Scale" : "زووم النهاية"} ({nleV114.kfEndScale.toFixed(2)}x)
                              <input
                                type="range"
                                min={1}
                                max={1.45}
                                step={0.02}
                                value={nleV114.kfEndScale}
                                onChange={(e) =>
                                  setNleV114((p) => ({ ...p, kfEndScale: Number(e.target.value) }))
                                }
                                className="w-full accent-amber-400"
                              />
                            </label>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* TAB 2: DAVINCI / LUMETRI COLOR POST-FX */}
                  {masterRackTabV114 === "lumetri" && (
                    <div className="grid grid-cols-3 gap-2">
                      <label className="text-[9.5px] font-bold text-white/75">
                        🌑 {isEn ? "Vignette" : "تظليل حواف"} ({nleV114.vignette}%)
                        <input
                          type="range"
                          min={0}
                          max={100}
                          value={nleV114.vignette}
                          onChange={(e) =>
                            setNleV114((p) => ({ ...p, vignette: Number(e.target.value) }))
                          }
                          className="w-full accent-amber-400"
                        />
                      </label>
                      <label className="text-[9.5px] font-bold text-white/75">
                        🌡️ {isEn ? "Temp" : "حرارة اللون"} ({nleV114.temperature > 0 ? `+${nleV114.temperature}` : nleV114.temperature})
                        <input
                          type="range"
                          min={-50}
                          max={50}
                          value={nleV114.temperature}
                          onChange={(e) =>
                            setNleV114((p) => ({ ...p, temperature: Number(e.target.value) }))
                          }
                          className="w-full accent-amber-400"
                        />
                      </label>
                      <label className="text-[9.5px] font-bold text-white/75">
                        🎞️ {isEn ? "35mm Grain" : "تحبب سينمائي"} ({nleV114.filmGrain}%)
                        <input
                          type="range"
                          min={0}
                          max={40}
                          value={nleV114.filmGrain}
                          onChange={(e) =>
                            setNleV114((p) => ({ ...p, filmGrain: Number(e.target.value) }))
                          }
                          className="w-full accent-amber-400"
                        />
                      </label>
                    </div>
                  )}

                  {/* TAB 3: KINEMASTER / BROADCAST TV GRAPHICS */}
                  {masterRackTabV114 === "broadcast" && (
                    <div className="space-y-2">
                      <div className="grid grid-cols-2 gap-1.5">
                        <input
                          type="text"
                          value={nleV114.lowerThirdName}
                          onChange={(e) =>
                            setNleV114((p) => ({ ...p, lowerThirdName: e.target.value }))
                          }
                          placeholder={isEn ? "Lower-Third Name..." : "شريط الاسم التلفزيوني..."}
                          className="rounded-lg bg-black/50 border border-white/15 px-2.5 py-1.5 text-[11px] text-white placeholder:text-white/40"
                        />
                        <input
                          type="text"
                          value={nleV114.lowerThirdRole}
                          onChange={(e) =>
                            setNleV114((p) => ({ ...p, lowerThirdRole: e.target.value }))
                          }
                          placeholder={isEn ? "Title / Subtitle..." : "اللقب أو التخصص..."}
                          className="rounded-lg bg-black/50 border border-white/15 px-2.5 py-1.5 text-[11px] text-white placeholder:text-white/40"
                        />
                      </div>
                      <input
                        type="text"
                        value={nleV114.tickerBanner}
                        onChange={(e) =>
                          setNleV114((p) => ({ ...p, tickerBanner: e.target.value }))
                        }
                        placeholder={
                          isEn
                            ? "Scrolling News / Offer Ticker Tape at bottom..."
                            : "شريط الأخبار / العروض المتحرك أسفل الشاشة..."
                        }
                        className="w-full rounded-lg bg-black/50 border border-white/15 px-2.5 py-1.5 text-[11px] text-amber-100 placeholder:text-white/40"
                      />
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {(
                          [
                            { id: "none", ar: "بدون شارة", en: "No Badge" },
                            { id: "exclusive", ar: "💎 حصري", en: "💎 Exclusive" },
                            { id: "offer", ar: "🔥 عرض خاص", en: "🔥 Offer" },
                            { id: "new", ar: "✨ جديد", en: "✨ New" },
                            { id: "natural", ar: "🌿 طبيعي 100%", en: "🌿 100% Pure" },
                          ] as Array<{ id: NleCornerBadgeV114; ar: string; en: string }>
                        ).map((bd) => (
                          <button
                            key={bd.id}
                            type="button"
                            onClick={() => setNleV114((p) => ({ ...p, cornerBadge: bd.id }))}
                            className={`px-2 py-1 rounded-lg text-[10px] font-black border ${
                              nleV114.cornerBadge === bd.id
                                ? "bg-amber-400 text-slate-950 border-amber-300"
                                : "bg-white/[0.04] border-white/15 text-white/75"
                            }`}
                          >
                            {isEn ? bd.en : bd.ar}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* TAB 4: PREMIERE AUDIO MIXER & VOICE EQ (100% ZERO MUSIC) */}
                  {masterRackTabV114 === "audio" && (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <span className="text-[10.5px] font-black text-emerald-300">
                          {isEn ? "🎚️ Pure Voice Mastering (100% Zero Music)" : "🎚️ ميكسر الصوت الاحترافي (صوت بشري نقي 100% بدون موسيقى)"}
                        </span>
                        <label className="inline-flex items-center gap-1.5 text-[10px] font-bold text-white/80 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={nleV114.autoDucking}
                            onChange={(e) =>
                              setNleV114((p) => ({ ...p, autoDucking: e.target.checked }))
                            }
                            className="accent-emerald-400"
                          />
                          <span>{isEn ? "Auto-Ducking" : "خفض الخلفية عند الكلام"}</span>
                        </label>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                        {(
                          [
                            { id: "natural", ar: "🎙️ طبيعي نقي", en: "🎙️ Natural" },
                            { id: "podcast", ar: "🎧 بودكاست دافئ", en: "🎧 Podcast" },
                            { id: "broadcast", ar: "📢 مذيع واضح", en: "📢 Broadcast" },
                            { id: "calm", ar: "🕌 تلاوة هادئة", en: "🕌 Serene" },
                          ] as const
                        ).map((eq) => (
                          <button
                            key={eq.id}
                            type="button"
                            onClick={() => handleApplyVoiceEqV114(eq.id)}
                            className={`py-1.5 rounded-xl text-[10px] font-black border ${
                              nleV114.voiceEqPreset === eq.id
                                ? "bg-emerald-500/25 border-emerald-400 text-emerald-200"
                                : "bg-white/[0.04] border-white/10 text-white/75"
                            }`}
                          >
                            {isEn ? eq.en : eq.ar}
                          </button>
                        ))}
                      </div>

                      {/* WAMDA v125: Real Web Audio Denoiser + Extract Audio WAV + Overlay Opacity/Blend */}
                      <div className="pt-2 border-t border-white/10 space-y-2">
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <label className="inline-flex items-center gap-1.5 text-[10.5px] font-black text-amber-200 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={reduceNoiseV125}
                              onChange={(e) => setReduceNoiseV125(e.target.checked)}
                              className="accent-amber-400"
                            />
                            <span>✨ {isEn ? "Reduce Noise & Enhance Voice (DSP)" : "تنقية الضوضاء وتحسين الصوت (DSP حقيقي)"}</span>
                          </label>
                          <button
                            type="button"
                            disabled={extractingAudioV125}
                            onClick={handleExtractAudioWavV125}
                            className="px-2.5 py-1 rounded-lg bg-amber-400/20 hover:bg-amber-400/30 border border-amber-300/45 text-amber-100 text-[10px] font-black disabled:opacity-50"
                          >
                            {extractingAudioV125 ? "⏳ جاري الفصل..." : isEn ? "🔊 Extract Audio (.wav)" : "🔊 فصل الصوت عن الفيديو (.wav)"}
                          </button>
                        </div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-[10px] font-bold text-white/70">
                            {isEn ? `Overlay Opacity (${Math.round(pipOpacityV125 * 100)}%)` : `شفافية الطبقة (${Math.round(pipOpacityV125 * 100)}%)`}
                          </span>
                          <input
                            type="range"
                            min={0.1}
                            max={1}
                            step={0.05}
                            value={pipOpacityV125}
                            onChange={(e) => setPipOpacityV125(Number(e.target.value))}
                            className="w-24 accent-amber-400"
                          />
                          <div className="flex items-center gap-1 flex-wrap">
                            {CAPCUT_BLEND_MODES_V125.map((bm) => (
                              <button
                                key={bm.id}
                                type="button"
                                onClick={() => setPipBlendModeV125(bm.id)}
                                className={`px-2 py-0.5 rounded-md text-[9.5px] font-black border ${
                                  pipBlendModeV125 === bm.id
                                    ? "bg-amber-400/25 border-amber-300 text-amber-100"
                                    : "bg-white/5 border-white/10 text-white/65"
                                }`}
                              >
                                {isEn ? bm.en : bm.ar}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* TAB 5: PREMIERE FRAME STEPPER & CHAPTER MARKERS */}
                  {masterRackTabV114 === "frames" && (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-1.5 flex-wrap">
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleStepFrameV114(-0.5)}
                            className="px-2 py-1 rounded-lg bg-white/10 text-white text-[10px] font-black"
                          >
                            -0.5s
                          </button>
                          <button
                            type="button"
                            onClick={() => handleStepFrameV114(-0.033)}
                            className="px-2 py-1 rounded-lg bg-amber-400/20 border border-amber-400/40 text-amber-200 text-[10px] font-black"
                          >
                            ◀ -1f
                          </button>
                          <button
                            type="button"
                            onClick={() => handleStepFrameV114(0.033)}
                            className="px-2 py-1 rounded-lg bg-amber-400/20 border border-amber-400/40 text-amber-200 text-[10px] font-black"
                          >
                            +1f ▶
                          </button>
                          <button
                            type="button"
                            onClick={() => handleStepFrameV114(0.5)}
                            className="px-2 py-1 rounded-lg bg-white/10 text-white text-[10px] font-black"
                          >
                            +0.5s
                          </button>
                        </div>
                        <div className="flex items-center gap-1 flex-1 min-w-[160px]">
                          <input
                            type="text"
                            value={markerLabelV114}
                            onChange={(e) => setMarkerLabelV114(e.target.value)}
                            placeholder={isEn ? "Marker note..." : "اسم العلامة..."}
                            className="flex-1 min-w-0 rounded-lg bg-black/50 border border-white/15 px-2 py-1 text-[10.5px] text-white"
                          />
                          <button
                            type="button"
                            onClick={handleAddMarkerV114}
                            className="px-2.5 py-1 rounded-lg bg-emerald-500/25 border border-emerald-400/50 text-emerald-200 text-[10px] font-black shrink-0"
                          >
                            📍 {isEn ? "Pin" : "تثبيت"}
                          </button>
                        </div>
                      </div>
                      {nleV114.markers.length > 0 && (
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {nleV114.markers.map((mk) => (
                            <span
                              key={mk.id}
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-[10px] font-bold text-emerald-200"
                            >
                              <button
                                type="button"
                                onClick={() => {
                                  playheadRef.current = mk.timeSec;
                                  setPlayheadSec(mk.timeSec);
                                }}
                              >
                                📍 {mk.label} ({fmtTime(mk.timeSec)})
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setNleV114((p) => ({
                                    ...p,
                                    markers: p.markers.filter((x) => x.id !== mk.id),
                                  }))
                                }
                                className="text-rose-300 font-black"
                              >
                                ✕
                              </button>
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* 1-Tap 3-Second Viral Hook Drawer */}
              {showHookBarV113 && (
                <div className="pt-1 border-t border-white/10 space-y-1.5">
                  <div className="text-[10px] font-black text-amber-300">
                    {isEn ? "🔥 Tap any hook to inject into the first 3 seconds:" : "🔥 اضغط على أي هوك لحقنه تلقائياً في أول 3 ثواني:"}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                    {VIRAL_HOOKS_V113.map((hk, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => handleApplyViralHookV113(hk)}
                        className="text-right px-2.5 py-1.5 rounded-xl bg-amber-400/10 hover:bg-amber-400/25 border border-amber-400/30 text-[11px] font-bold text-amber-100 transition"
                      >
                        {hk}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Live Pro Color Grading Quick Sliders */}
              {showQuickColorV113 && (
                <div className="pt-1.5 border-t border-white/10 space-y-2">
                  <div className="grid grid-cols-3 gap-2">
                    <label className="space-y-0.5">
                      <span className="text-[9.5px] font-bold text-white/75 block">
                        ☀️ {isEn ? "Bright" : "سطوع"} ({brightness}%)
                      </span>
                      <input
                        type="range"
                        min={75}
                        max={130}
                        value={brightness}
                        onChange={(e) => setBrightness(Number(e.target.value))}
                        className="w-full accent-amber-400"
                      />
                    </label>
                    <label className="space-y-0.5">
                      <span className="text-[9.5px] font-bold text-white/75 block">
                        ◐ {isEn ? "Contrast" : "تباين"} ({contrast}%)
                      </span>
                      <input
                        type="range"
                        min={85}
                        max={140}
                        value={contrast}
                        onChange={(e) => setContrast(Number(e.target.value))}
                        className="w-full accent-amber-400"
                      />
                    </label>
                    <label className="space-y-0.5">
                      <span className="text-[9.5px] font-bold text-white/75 block">
                        🌈 {isEn ? "Color" : "تشبع"} ({saturation}%)
                      </span>
                      <input
                        type="range"
                        min={60}
                        max={150}
                        value={saturation}
                        onChange={(e) => setSaturation(Number(e.target.value))}
                        className="w-full accent-amber-400"
                      />
                    </label>
                  </div>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <button
                      type="button"
                      onClick={() => {
                        setV69Lut("warmGolden");
                        setBrightness(104);
                        setContrast(114);
                        setSaturation(118);
                      }}
                      className="px-2.5 py-1 rounded-lg bg-amber-400/20 border border-amber-400/40 text-amber-200 text-[10px] font-black"
                    >
                      ✨ {isEn ? "Royal Gold" : "ذهبي ملكي"}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setV69Lut("tealOrange");
                        setBrightness(100);
                        setContrast(118);
                        setSaturation(115);
                      }}
                      className="px-2.5 py-1 rounded-lg bg-cyan-500/20 border border-cyan-400/40 text-cyan-200 text-[10px] font-black"
                    >
                      🎬 {isEn ? "Cinema" : "نتفليكس"}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setV69Lut("emeraldQuran");
                        setBrightness(102);
                        setContrast(110);
                        setSaturation(108);
                      }}
                      className="px-2.5 py-1 rounded-lg bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-[10px] font-black"
                    >
                      🕌 {isEn ? "Emerald" : "زمردي هادئ"}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setV69Lut("natural");
                        setBrightness(100);
                        setContrast(104);
                        setSaturation(108);
                      }}
                      className="px-2.5 py-1 rounded-lg bg-white/10 border border-white/15 text-white/80 text-[10px] font-bold"
                    >
                      🔄 {isEn ? "Reset" : "إعادة ضبط"}
                    </button>
                  </div>
                </div>
              )}
            </div>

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

          {/* WAMDA v126 CAPCUT-EXACT STICKY 6-TAB BOTTOM DOCK (TAP ACTIVE TO COLLAPSE/EXPAND) */}
          <div className="sticky bottom-1 z-30 grid grid-cols-6 gap-1 rounded-2xl bg-[#0b0b10]/95 backdrop-blur-xl border border-white/15 p-1 shadow-[0_12px_32px_rgba(0,0,0,0.85)]">
            {[
              { id: "edit" as DockTabKey, Icon: IconFilm, ar: "تعديل", en: "Edit" },
              { id: "audio" as DockTabKey, Icon: IconBolt, ar: "صوت", en: "Audio" },
              { id: "text" as DockTabKey, Icon: IconMessage, ar: "نص", en: "Text" },
              { id: "pip" as DockTabKey, Icon: IconLayers, ar: "طبقة", en: "Overlay" },
              { id: "color" as DockTabKey, Icon: IconPalette, ar: "فلاتر", en: "Filters" },
              { id: "export" as DockTabKey, Icon: IconDownload, ar: "تصدير", en: "Export" },
            ].map((tb) => {
              const IconComp = tb.Icon;
              const active = dockTab === tb.id && capcutDrawerOpenV126;
              return (
                <button
                  key={tb.id}
                  type="button"
                  onClick={() => {
                    if (dockTab === tb.id) {
                      setCapcutDrawerOpenV126((o) => !o);
                    } else {
                      setDockTab(tb.id);
                      setCapcutDrawerOpenV126(true);
                    }
                  }}
                  className={`py-2 px-1 rounded-xl text-[10px] font-black flex flex-col items-center justify-center gap-1 transition active:scale-95 ${
                    active
                      ? "bg-white text-slate-950 shadow-md"
                      : "text-white/70 hover:text-white hover:bg-white/[0.06]"
                  }`}
                >
                  <IconComp className={`w-4 h-4 ${active ? "text-slate-950" : "text-cyan-300/90"}`} />
                  <span>{isEn ? tb.en : tb.ar}</span>
                </button>
              );
            })}
          </div>

          {/* TAB 1: EDIT (Templates, Trim, Speed, Zoom/Camera Motion, Transform, Transitions) */}
          {capcutDrawerOpenV126 && dockTab === "edit" && activeClip && (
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
          {capcutDrawerOpenV126 && dockTab === "pip" && (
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
          {capcutDrawerOpenV126 && dockTab === "text" && (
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

          {/* TAB 4: V102 ORGANIZED 5-ENGINE PRO FX STUDIO */}
          {capcutDrawerOpenV126 && dockTab === "color" && (
            <div className="rounded-3xl bg-white/[0.03] border border-white/[0.1] p-3.5 space-y-3">
              {/* V102 5-Sub-Pill Pro Engine Switcher (Zero Scroll Fatigue!) */}
              <div className="grid grid-cols-5 gap-1 p-1 rounded-2xl bg-black/60 border border-white/[0.08]">
                {[
                  { id: "lut" as const, ar: "الألوان", en: "Color" },
                  { id: "mg" as const, ar: "موشن V97", en: "Motion" },
                  { id: "pro" as const, ar: "كروما V96", en: "Pro NLE" },
                  { id: "director" as const, ar: "المخرج", en: "Director" },
                  { id: "sfx" as const, ar: "مؤثرات", en: "SFX" },
                ].map((sub) => (
                  <button
                    key={sub.id}
                    type="button"
                    onClick={() => setFxSubTab(sub.id)}
                    className={`py-2 px-1 rounded-xl text-[10px] font-black transition active:scale-95 truncate ${
                      fxSubTab === sub.id
                        ? "bg-amber-400 text-slate-950 shadow"
                        : "text-white/65 hover:text-white"
                    }`}
                  >
                    {isEn ? sub.en : sub.ar}
                  </button>
                ))}
              </div>
              {fxSubTab === "lut" && (
              <div className="space-y-3">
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

              </div>
              )}

              {fxSubTab === "mg" && (
              /* V97 CINEMA MOTION GRAPHICS & VIRAL ENGINE PRO — 10 JAW-DROPPING MODULES */
              <div className="rounded-2xl bg-gradient-to-br from-violet-950/65 via-slate-950/90 to-rose-950/60 border border-violet-400/50 p-3 space-y-3 shadow-xl">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="text-[11px] font-black text-violet-200">
                    💎 {isEn ? "V97 Cinema Motion Graphics & Viral Engine" : "استوديو الموشن جرافيك والريلز الفايرال V97 (10 أدوات مبهرة — بدون موسيقى)"}
                  </div>
                  <span className="text-[9px] px-2 py-0.5 rounded-full bg-violet-400/25 text-violet-100 font-black">
                    V97 VIRAL PRO
                  </span>
                </div>

                {/* 1. Split-Screen & Before/After Wipe */}
                <div className="space-y-1">
                  <div className="text-[10px] font-black text-amber-200">
                    ✨ {isEn ? "Before/After Wipe & Dual Split-Screen" : "ستارة «قبل وبعد» وتقسيم الشاشة (Split-Screen)"}
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-1">
                    {SPLIT_SCREEN_OPTIONS_V97.map((sp) => (
                      <button
                        key={sp.id}
                        type="button"
                        onClick={() => setV97((x) => ({ ...x, splitMode: sp.id }))}
                        className={`py-1.5 px-2 rounded-xl text-[9px] font-black border ${
                          v97.splitMode === sp.id
                            ? "bg-amber-400 text-slate-950 border-amber-300"
                            : "bg-white/5 border-white/10 text-white/80"
                        }`}
                      >
                        {sp.icon} {isEn ? sp.en : sp.ar}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 2. Quick Toggles Grid for all Motion Graphics Cards */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 pt-1 border-t border-white/10">
                  <button
                    type="button"
                    onClick={() => setV97((x) => ({ ...x, chat: { ...x.chat, enabled: !x.chat.enabled } }))}
                    className={`py-1.5 px-2 rounded-xl text-[9px] font-black border ${
                      v97.chat.enabled ? "bg-emerald-400 text-slate-950 border-emerald-300" : "bg-white/5 border-white/10 text-white/80"
                    }`}
                  >
                    💬 شات واتساب متحرك
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setV97((x) => ({
                        ...x,
                        counter: {
                          ...x.counter,
                          mode: x.counter.mode === "none" ? "stats" : x.counter.mode === "stats" ? "countdown" : "none",
                        },
                      }))
                    }
                    className={`py-1.5 px-2 rounded-xl text-[9px] font-black border ${
                      v97.counter.mode !== "none" ? "bg-rose-400 text-slate-950 border-rose-300" : "bg-white/5 border-white/10 text-white/80"
                    }`}
                  >
                    {v97.counter.mode === "stats" ? "🔢 عداد أرقام شغال" : v97.counter.mode === "countdown" ? "⏳ عد تنازلي شغال" : "⏳ عداد أرقام/تنازلي"}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setV97((x) => ({
                        ...x,
                        promo: {
                          ...x.promo,
                          mode: x.promo.mode === "none" ? "priceSlash" : x.promo.mode === "priceSlash" ? "ratingStars" : "none",
                        },
                      }))
                    }
                    className={`py-1.5 px-2 rounded-xl text-[9px] font-black border ${
                      v97.promo.mode !== "none" ? "bg-amber-400 text-slate-950 border-amber-300" : "bg-white/5 border-white/10 text-white/80"
                    }`}
                  >
                    {v97.promo.mode === "priceSlash" ? "🏷️ سعر مشطوب شغال" : v97.promo.mode === "ratingStars" ? "⭐ 5 نجوم شغال" : "🏷️ سعر مشطوب / نجوم"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setV97((x) => ({ ...x, socialAlert: { ...x.socialAlert, enabled: !x.socialAlert.enabled } }))}
                    className={`py-1.5 px-2 rounded-xl text-[9px] font-black border ${
                      v97.socialAlert.enabled ? "bg-sky-400 text-slate-950 border-sky-300" : "bg-white/5 border-white/10 text-white/80"
                    }`}
                  >
                    🔔 إشعار طلبات حية
                  </button>
                  <button
                    type="button"
                    onClick={() => setV97((x) => ({ ...x, quote: { ...x.quote, enabled: !x.quote.enabled } }))}
                    className={`py-1.5 px-2 rounded-xl text-[9px] font-black border ${
                      v97.quote.enabled ? "bg-yellow-300 text-slate-950 border-yellow-200" : "bg-white/5 border-white/10 text-white/80"
                    }`}
                  >
                    📜 كارت حكمة/آية 3D
                  </button>
                  <button
                    type="button"
                    onClick={() => setV97((x) => ({ ...x, poll: { ...x.poll, enabled: !x.poll.enabled } }))}
                    className={`py-1.5 px-2 rounded-xl text-[9px] font-black border ${
                      v97.poll.enabled ? "bg-purple-400 text-slate-950 border-purple-300" : "bg-white/5 border-white/10 text-white/80"
                    }`}
                  >
                    📊 تصويت تفاعلي حي
                  </button>
                  <button
                    type="button"
                    onClick={() => setV97((x) => ({ ...x, chapters: { ...x.chapters, enabled: !x.chapters.enabled } }))}
                    className={`py-1.5 px-2 rounded-xl text-[9px] font-black border ${
                      v97.chapters.enabled ? "bg-cyan-400 text-slate-950 border-cyan-300" : "bg-white/5 border-white/10 text-white/80"
                    }`}
                  >
                    🎬 شريط الفصول
                  </button>
                  <button
                    type="button"
                    onClick={() => setV97(DEFAULT_V97_BUNDLE)}
                    className="py-1.5 px-2 rounded-xl text-[9px] font-black border bg-white/5 border-white/15 text-rose-200"
                  >
                    🧹 إخفاء الكل
                  </button>
                </div>

                {/* Dynamic Editors for Active V97 Cards */}
                {v97.chat.enabled && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 bg-black/35 p-2 rounded-xl">
                    <input value={v97.chat.incomingMsg} onChange={(e) => setV97((x) => ({ ...x, chat: { ...x.chat, incomingMsg: e.target.value } }))} placeholder="رسالة العميل الأولى" className="rounded-lg bg-slate-900 border border-white/15 px-2 py-1 text-[10px] text-white" />
                    <input value={v97.chat.replyMsg} onChange={(e) => setV97((x) => ({ ...x, chat: { ...x.chat, replyMsg: e.target.value } }))} placeholder="الرد المتحرك (أخضر واتساب)" className="rounded-lg bg-slate-900 border border-emerald-400/30 px-2 py-1 text-[10px] text-white" />
                  </div>
                )}

                {v97.counter.mode !== "none" && (
                  <div className="grid grid-cols-3 gap-1.5 bg-black/35 p-2 rounded-xl">
                    {v97.counter.mode === "stats" ? (
                      <input type="number" value={v97.counter.targetNumber} onChange={(e) => setV97((x) => ({ ...x, counter: { ...x.counter, targetNumber: Number(e.target.value) || 0 } }))} placeholder="الرقم المستهدف" className="rounded-lg bg-slate-900 border border-white/15 px-2 py-1 text-[10px] text-white" />
                    ) : (
                      <input type="number" value={v97.counter.countdownStartSec} onChange={(e) => setV97((x) => ({ ...x, counter: { ...x.counter, countdownStartSec: Number(e.target.value) || 30 } }))} placeholder="ثواني العد التنازلي" className="rounded-lg bg-slate-900 border border-white/15 px-2 py-1 text-[10px] text-white" />
                    )}
                    <input value={v97.counter.label} onChange={(e) => setV97((x) => ({ ...x, counter: { ...x.counter, label: e.target.value } }))} placeholder="الوصف أسفل العداد" className="col-span-2 rounded-lg bg-slate-900 border border-white/15 px-2 py-1 text-[10px] text-white" />
                  </div>
                )}

                {v97.promo.mode === "priceSlash" && (
                  <div className="grid grid-cols-3 gap-1.5 bg-black/35 p-2 rounded-xl">
                    <input value={v97.promo.oldPrice} onChange={(e) => setV97((x) => ({ ...x, promo: { ...x.promo, oldPrice: e.target.value } }))} placeholder="السعر القديم" className="rounded-lg bg-slate-900 border border-rose-400/30 px-2 py-1 text-[10px] text-white" />
                    <input value={v97.promo.newPrice} onChange={(e) => setV97((x) => ({ ...x, promo: { ...x.promo, newPrice: e.target.value } }))} placeholder="السعر الجديد" className="rounded-lg bg-slate-900 border border-amber-400/40 px-2 py-1 text-[10px] text-white" />
                    <input value={v97.promo.discountTag} onChange={(e) => setV97((x) => ({ ...x, promo: { ...x.promo, discountTag: e.target.value } }))} placeholder="شارة الخصم" className="rounded-lg bg-slate-900 border border-white/15 px-2 py-1 text-[10px] text-white" />
                  </div>
                )}

                {v97.promo.mode === "ratingStars" && (
                  <div className="bg-black/35 p-2 rounded-xl">
                    <input value={v97.promo.ratingText} onChange={(e) => setV97((x) => ({ ...x, promo: { ...x.promo, ratingText: e.target.value } }))} placeholder="نص كارت التقييم (مثال: تقييم 4.9/5 من 2000 عميل)" className="w-full rounded-lg bg-slate-900 border border-amber-400/30 px-2 py-1 text-[10px] text-white" />
                  </div>
                )}

                {v97.socialAlert.enabled && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 bg-black/35 p-2 rounded-xl">
                    <input value={v97.socialAlert.title} onChange={(e) => setV97((x) => ({ ...x, socialAlert: { ...x.socialAlert, title: e.target.value } }))} placeholder="عنوان الإشعار الحي" className="rounded-lg bg-slate-900 border border-sky-400/30 px-2 py-1 text-[10px] text-white" />
                    <input value={v97.socialAlert.subtitle} onChange={(e) => setV97((x) => ({ ...x, socialAlert: { ...x.socialAlert, subtitle: e.target.value } }))} placeholder="التفاصيل" className="rounded-lg bg-slate-900 border border-white/15 px-2 py-1 text-[10px] text-white" />
                  </div>
                )}

                {v97.quote.enabled && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5 bg-black/35 p-2 rounded-xl">
                    <input value={v97.quote.text} onChange={(e) => setV97((x) => ({ ...x, quote: { ...x.quote, text: e.target.value } }))} placeholder="نص الحكمة / الآية / المعلومة" className="sm:col-span-2 rounded-lg bg-slate-900 border border-amber-400/30 px-2 py-1 text-[10px] text-white" />
                    <input value={v97.quote.author} onChange={(e) => setV97((x) => ({ ...x, quote: { ...x.quote, author: e.target.value } }))} placeholder="القائل / المصدر" className="rounded-lg bg-slate-900 border border-white/15 px-2 py-1 text-[10px] text-white" />
                  </div>
                )}

                {v97.poll.enabled && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5 bg-black/35 p-2 rounded-xl">
                    <input value={v97.poll.question} onChange={(e) => setV97((x) => ({ ...x, poll: { ...x.poll, question: e.target.value } }))} placeholder="سؤال التصويت" className="rounded-lg bg-slate-900 border border-purple-400/30 px-2 py-1 text-[10px] text-white" />
                    <input value={v97.poll.optionA} onChange={(e) => setV97((x) => ({ ...x, poll: { ...x.poll, optionA: e.target.value } }))} placeholder="الخيار الأول" className="rounded-lg bg-slate-900 border border-white/15 px-2 py-1 text-[10px] text-white" />
                    <input value={v97.poll.optionB} onChange={(e) => setV97((x) => ({ ...x, poll: { ...x.poll, optionB: e.target.value } }))} placeholder="الخيار الثاني" className="rounded-lg bg-slate-900 border border-white/15 px-2 py-1 text-[10px] text-white" />
                  </div>
                )}

                {v97.chapters.enabled && (
                  <div className="bg-black/35 p-2 rounded-xl">
                    <input value={v97.chapters.titles} onChange={(e) => setV97((x) => ({ ...x, chapters: { ...x.chapters, titles: e.target.value } }))} placeholder="أسماء الفصول مفصولة بفاصلة (مثال: المقدمة, السر الحقيقي, النتيجة)" className="w-full rounded-lg bg-slate-900 border border-cyan-400/30 px-2 py-1 text-[10px] text-white" />
                  </div>
                )}
              </div>

              )}

              {fxSubTab === "pro" && (
              /* V96 ULTIMATE MASTER PRO — KEYFRAMES, SPEED RAMP, CHROMA KEY, FOCAL CROP, SPOTLIGHT/BLUR/CALLOUT, SRT KARAOKE */
              <div className="rounded-2xl bg-gradient-to-br from-emerald-950/60 via-slate-950/90 to-sky-950/60 border border-emerald-400/45 p-3 space-y-3 shadow-xl">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="text-[11px] font-black text-emerald-300">
                    🚀 {isEn ? "V96 Ultimate Master Tools (Pro NLE Suite)" : "أدوات المونتاج الخارقة V96 (كروما • كي-فريم • سبيد رامب • سبوت لايت • SRT)"}
                  </div>
                  <div className="flex items-center gap-1">
                    {hasSavedDraftV96 && (
                      <button
                        type="button"
                        onClick={() => { clearMontageDraftV96(); setHasSavedDraftV96(false); setDraftSavedAtV96(""); }}
                        className="text-[9px] px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-200 font-black"
                      >
                        🗑️ مسح المسودة
                      </button>
                    )}
                    <span className="text-[9px] px-2 py-0.5 rounded-full bg-emerald-400/20 text-emerald-200 font-black">
                      V96 MASTER
                    </span>
                  </div>
                </div>

                {/* 1. Speed Ramp Curves */}
                <div className="space-y-1">
                  <div className="text-[10px] font-black text-amber-200">
                    ⚡ {isEn ? "Cinema Speed Ramp Curve" : "منحنى السرعة السينمائي (Speed Ramp)"}
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-1">
                    {SPEED_RAMP_OPTIONS_V96.map((sr) => (
                      <button
                        key={sr.id}
                        type="button"
                        onClick={() => setSpeedRampV96(sr.id)}
                        className={`py-1.5 px-1.5 rounded-xl text-[9px] font-black border ${
                          speedRampV96 === sr.id
                            ? "bg-amber-400 text-slate-950 border-amber-300"
                            : "bg-white/5 border-white/10 text-white/80"
                        }`}
                      >
                        {sr.icon} {isEn ? sr.en : sr.ar}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 2. Smart Crop Focal Point */}
                <div className="space-y-1 pt-1 border-t border-white/10">
                  <div className="flex items-center justify-between text-[10px] font-black text-sky-200">
                    <span>🎯 {isEn ? "Smart Crop Focal Point" : "نقطة التركيز والقص الذكي (لتحويل 16:9 إلى 9:16)"}</span>
                    <span className="font-mono text-[9px] text-white/70">X:{focalPointV96.x}% Y:{focalPointV96.y}%</span>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {FOCAL_PRESETS_V96.map((fp) => (
                      <button
                        key={fp.labelEn}
                        type="button"
                        onClick={() => setFocalPointV96({ x: fp.x, y: fp.y })}
                        className={`px-2 py-1 rounded-lg text-[9px] font-black border ${
                          focalPointV96.x === fp.x && focalPointV96.y === fp.y
                            ? "bg-sky-400 text-slate-950 border-sky-300"
                            : "bg-white/5 border-white/10 text-white/80"
                        }`}
                      >
                        {isEn ? fp.labelEn : fp.labelAr}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 3. Custom Keyframes */}
                <div className="space-y-1.5 pt-1 border-t border-white/10">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black text-fuchsia-200">
                      🎞️ {isEn ? "Custom Motion Keyframes" : "التحريك بالإطارات المفتاحية (Custom Keyframes)"}
                    </span>
                    <button
                      type="button"
                      onClick={() => setKeyframeV96((k) => ({ ...k, enabled: !k.enabled }))}
                      className={`px-2.5 py-0.5 rounded-lg text-[9px] font-black ${
                        keyframeV96.enabled ? "bg-fuchsia-400 text-slate-950" : "bg-white/10 text-white/70"
                      }`}
                    >
                      {keyframeV96.enabled ? "✅ مفعّل" : "تفعيل"}
                    </button>
                  </div>
                  {keyframeV96.enabled && (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-black/35 p-2 rounded-xl text-[9px] text-white/80">
                      <label className="space-y-0.5">
                        <span>زوم بداية ({keyframeV96.startScale.toFixed(2)}x)</span>
                        <input type="range" min={0.7} max={1.8} step={0.02} value={keyframeV96.startScale} onChange={(e) => setKeyframeV96((k) => ({ ...k, startScale: Number(e.target.value) }))} className="w-full accent-fuchsia-400" />
                      </label>
                      <label className="space-y-0.5">
                        <span>زوم نهاية ({keyframeV96.endScale.toFixed(2)}x)</span>
                        <input type="range" min={0.7} max={1.8} step={0.02} value={keyframeV96.endScale} onChange={(e) => setKeyframeV96((k) => ({ ...k, endScale: Number(e.target.value) }))} className="w-full accent-fuchsia-400" />
                      </label>
                      <label className="space-y-0.5">
                        <span>إزاحة أفقية ({keyframeV96.endX}%)</span>
                        <input type="range" min={-30} max={30} step={1} value={keyframeV96.endX} onChange={(e) => setKeyframeV96((k) => ({ ...k, endX: Number(e.target.value) }))} className="w-full accent-fuchsia-400" />
                      </label>
                      <label className="space-y-0.5">
                        <span>نعومة الحركة</span>
                        <select value={keyframeV96.easing} onChange={(e) => setKeyframeV96((k) => ({ ...k, easing: e.target.value as KeyframeConfigV96["easing"] }))} className="w-full rounded bg-slate-900 border border-white/15 px-1 py-0.5 text-[9px] text-white">
                          <option value="easeInOut">ناعم سينمائي</option>
                          <option value="easeOutBack">ارتداد خفيف</option>
                          <option value="linear">خطي ثابت</option>
                        </select>
                      </label>
                    </div>
                  )}
                </div>

                {/* 4. Live Chroma Key (Green/Blue Screen) */}
                <div className="space-y-1.5 pt-1 border-t border-white/10">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black text-emerald-200">
                      🟩 {isEn ? "Live Chroma Key (Green/Blue Screen)" : "إزالة الكروما لايف (خلفية خضراء أو زرقاء)"}
                    </span>
                    <button
                      type="button"
                      onClick={() => setChromaV96((c) => ({ ...c, enabled: !c.enabled }))}
                      className={`px-2.5 py-0.5 rounded-lg text-[9px] font-black ${
                        chromaV96.enabled ? "bg-emerald-400 text-slate-950" : "bg-white/10 text-white/70"
                      }`}
                    >
                      {chromaV96.enabled ? "✅ شغالة" : "تفعيل"}
                    </button>
                  </div>
                  {chromaV96.enabled && (
                    <div className="grid grid-cols-3 gap-2 bg-black/35 p-2 rounded-xl text-[9px] text-white/80">
                      <div className="flex gap-1 items-center">
                        <button type="button" onClick={() => setChromaV96((c) => ({ ...c, color: "green" }))} className={`flex-1 py-1 rounded font-black ${chromaV96.color === "green" ? "bg-emerald-500 text-black" : "bg-white/10"}`}>أخضر</button>
                        <button type="button" onClick={() => setChromaV96((c) => ({ ...c, color: "blue" }))} className={`flex-1 py-1 rounded font-black ${chromaV96.color === "blue" ? "bg-blue-500 text-white" : "bg-white/10"}`}>أزرق</button>
                      </div>
                      <label className="space-y-0.5">
                        <span>الحساسية ({chromaV96.tolerance})</span>
                        <input type="range" min={20} max={110} value={chromaV96.tolerance} onChange={(e) => setChromaV96((c) => ({ ...c, tolerance: Number(e.target.value) }))} className="w-full accent-emerald-400" />
                      </label>
                      <label className="space-y-0.5">
                        <span>تنعيم الحواف ({chromaV96.smoothness})</span>
                        <input type="range" min={5} max={55} value={chromaV96.smoothness} onChange={(e) => setChromaV96((c) => ({ ...c, smoothness: Number(e.target.value) }))} className="w-full accent-emerald-400" />
                      </label>
                    </div>
                  )}
                </div>

                {/* 5. Spotlight + Privacy Blur/Mosaic + Animated Callout Arrows */}
                <div className="space-y-1.5 pt-1 border-t border-white/10">
                  <div className="text-[10px] font-black text-yellow-200">
                    🔦 {isEn ? "Spotlight, Privacy Blur & Animated Callout" : "أدوات الشرح والخصوصية (سبوت لايت • تغبيش رقم/وجه • سهم متحرك)"}
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    <button
                      type="button"
                      onClick={() => setExplainV96((x) => ({ ...x, spotlightEnabled: !x.spotlightEnabled }))}
                      className={`py-1.5 px-2 rounded-xl text-[9px] font-black border ${
                        explainV96.spotlightEnabled ? "bg-yellow-400 text-slate-950 border-yellow-300" : "bg-white/5 border-white/10 text-white/80"
                      }`}
                    >
                      🔦 سبوت لايت
                    </button>
                    <button
                      type="button"
                      onClick={() => setExplainV96((x) => ({ ...x, blurEnabled: !x.blurEnabled }))}
                      className={`py-1.5 px-2 rounded-xl text-[9px] font-black border ${
                        explainV96.blurEnabled ? "bg-rose-400 text-slate-950 border-rose-300" : "bg-white/5 border-white/10 text-white/80"
                      }`}
                    >
                      🕵️ تغبيش خصوصية
                    </button>
                    <button
                      type="button"
                      onClick={() => setExplainV96((x) => ({ ...x, calloutEnabled: !x.calloutEnabled }))}
                      className={`py-1.5 px-2 rounded-xl text-[9px] font-black border ${
                        explainV96.calloutEnabled ? "bg-cyan-400 text-slate-950 border-cyan-300" : "bg-white/5 border-white/10 text-white/80"
                      }`}
                    >
                      ↗️ سهم توضيحي
                    </button>
                  </div>
                  {(explainV96.spotlightEnabled || explainV96.blurEnabled || explainV96.calloutEnabled) && (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 bg-black/35 p-2 rounded-xl text-[9px] text-white/80">
                      {explainV96.spotlightEnabled && (
                        <>
                          <label><span>سبوت X ({explainV96.spotlightX}%)</span><input type="range" min={10} max={90} value={explainV96.spotlightX} onChange={(e) => setExplainV96((x) => ({ ...x, spotlightX: Number(e.target.value) }))} className="w-full accent-yellow-400" /></label>
                          <label><span>سبوت Y ({explainV96.spotlightY}%)</span><input type="range" min={10} max={90} value={explainV96.spotlightY} onChange={(e) => setExplainV96((x) => ({ ...x, spotlightY: Number(e.target.value) }))} className="w-full accent-yellow-400" /></label>
                          <label><span>حجم الدائرة ({explainV96.spotlightRadius}%)</span><input type="range" min={10} max={42} value={explainV96.spotlightRadius} onChange={(e) => setExplainV96((x) => ({ ...x, spotlightRadius: Number(e.target.value) }))} className="w-full accent-yellow-400" /></label>
                        </>
                      )}
                      {explainV96.blurEnabled && (
                        <>
                          <label><span>تغبيش X ({explainV96.blurX}%)</span><input type="range" min={10} max={90} value={explainV96.blurX} onChange={(e) => setExplainV96((x) => ({ ...x, blurX: Number(e.target.value) }))} className="w-full accent-rose-400" /></label>
                          <label><span>تغبيش Y ({explainV96.blurY}%)</span><input type="range" min={10} max={90} value={explainV96.blurY} onChange={(e) => setExplainV96((x) => ({ ...x, blurY: Number(e.target.value) }))} className="w-full accent-rose-400" /></label>
                          <button type="button" onClick={() => setExplainV96((x) => ({ ...x, blurMode: x.blurMode === "mosaic" ? "blur" : "mosaic" }))} className="rounded bg-white/10 px-2 py-1 font-black">
                            النمط: {explainV96.blurMode === "mosaic" ? "بيكسل Mosaic" : "ضبابي Blur"}
                          </button>
                        </>
                      )}
                      {explainV96.calloutEnabled && (
                        <>
                          <input value={explainV96.calloutText} onChange={(e) => setExplainV96((x) => ({ ...x, calloutText: e.target.value }))} placeholder="نص السهم التوضيحي" className="rounded bg-slate-900 border border-white/15 px-2 py-1 text-[10px] text-white" />
                          <label><span>موضع X ({explainV96.calloutX}%)</span><input type="range" min={15} max={85} value={explainV96.calloutX} onChange={(e) => setExplainV96((x) => ({ ...x, calloutX: Number(e.target.value) }))} className="w-full accent-cyan-400" /></label>
                          <div className="flex gap-1">
                            {(["arrow", "circle", "box"] as const).map((st) => (
                              <button key={st} type="button" onClick={() => setExplainV96((x) => ({ ...x, calloutStyle: st }))} className={`flex-1 rounded py-1 font-black ${explainV96.calloutStyle === st ? "bg-cyan-400 text-black" : "bg-white/10"}`}>
                                {st === "arrow" ? "↗️" : st === "circle" ? "⭕" : "⬜"}
                              </button>
                            ))}
                          </div>
                        </>
                      )}
                    </div>
                  )}
                </div>

                {/* 6. SRT Import/Export + Word-by-Word Karaoke Captions */}
                <div className="space-y-1.5 pt-1 border-t border-white/10">
                  <div className="text-[10px] font-black text-lime-200">
                    📝 {isEn ? "SRT Subtitles & Word-by-Word Karaoke Sync" : "الترجمة الاحترافية (استيراد/تصدير SRT + تظليل كاريوكي كلمة-بكلمة)"}
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setKaraokeEnabledV96((v) => !v)}
                      className={`px-2.5 py-1.5 rounded-xl text-[10px] font-black border ${
                        karaokeEnabledV96 ? "bg-lime-400 text-slate-950 border-lime-300" : "bg-white/5 border-white/15 text-white/80"
                      }`}
                    >
                      {karaokeEnabledV96 ? "✅ كاريوكي كلمة-بكلمة مفعّل" : "🎤 تفعيل كاريوكي كلمة-بكلمة"}
                    </button>
                    {karaokeEnabledV96 && (
                      <div className="flex items-center gap-1">
                        {["#facc15", "#22d3ee", "#a3e635", "#fb7185"].map((col) => (
                          <button
                            key={col}
                            type="button"
                            onClick={() => setKaraokeColorV96(col)}
                            style={{ backgroundColor: col }}
                            className={`w-5 h-5 rounded-full border-2 ${karaokeColorV96 === col ? "border-white scale-110" : "border-transparent"}`}
                          />
                        ))}
                      </div>
                    )}
                    <label className="px-2.5 py-1.5 rounded-xl bg-sky-500/20 border border-sky-400/40 text-[10px] font-black text-sky-200 cursor-pointer">
                      📤 استيراد .SRT
                      <input type="file" accept=".srt,.txt" onChange={handleImportSrtV96} className="hidden" />
                    </label>
                    <button
                      type="button"
                      onClick={handleExportSrtV96}
                      className="px-2.5 py-1.5 rounded-xl bg-amber-500/20 border border-amber-400/40 text-[10px] font-black text-amber-200"
                    >
                      📥 تصدير .SRT
                    </button>
                  </div>
                </div>
              </div>

              )}

              {fxSubTab === "director" && (
              <div className="space-y-3">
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

              </div>
              )}

              {fxSubTab === "sfx" && (
              <div className="space-y-3">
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

              </div>
              )}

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
          {capcutDrawerOpenV126 && dockTab === "audio" && (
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
          {capcutDrawerOpenV126 && dockTab === "export" && (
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