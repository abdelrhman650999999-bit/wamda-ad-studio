"use client";
import React, { useEffect, useRef, useState } from "react";
import {
  estimateSceneDurationSec50,
  getAudioDurationFromUrl50,
  playPenScratchTick50,
  playPaperWhoosh80,
} from "../lib/whiteboardAudio50";
import {
  AVATAR_POSES_50,
  AvatarPose50,
  CalloutStyle50,
  convertImageToSketchDataUrl50,
} from "../lib/whiteboardAssets50";
import { ChartMode50 } from "../lib/whiteboardCharts50";
import { NormalizedStroke50, SceneDiagramMode50 } from "../lib/whiteboardComposer50";
import { SCENE_LAYOUTS_60, SceneLayoutMode60 } from "../lib/whiteboardLayoutsUltra60";
import { preloadRealHandImage90 } from "../lib/whiteboardHandUltra60";
import { extractVisualBeats70 } from "../lib/whiteboardVisualBrain70";
import {
  computeTimelineSegments50,
  duplicateScene50,
  formatClock50,
  getGlobalTimeFromScene50,
  getTotalDurationSec50,
  locateTimeOnTimeline50,
  reorderScene50,
} from "../lib/whiteboardTimeline50";
import {
  TemplateCategory50,
  WB_TEMPLATE_CATEGORIES_50,
  WB_TEMPLATES_50,
  WbTemplate50,
  cloneTemplateProject50,
} from "../lib/whiteboardTemplates50";
import {
  ExportQuality50,
  downloadProjectJson50,
  exportAllScenesCarouselPng50,
  exportWhiteboardVideoWebm50,
  parseImportedProjectJson50,
} from "../lib/whiteboardExport50";
import {
  ULTRA_VOICES_60,
  ULTRA_VOICE_STYLES_60,
  UltraVoiceId60,
  UltraVoiceStyle60,
  generateAllScenesAiVoiceUltra60,
} from "../lib/whiteboardVoiceUltra60";
import {
  AspectMode50,
  BOARD_SURFACES_50,
  BoardSurface50,
  DEFAULT_WB_PROJECT_50,
  DOODLES_50,
  DoodleId50,
  HandStyle50,
  INK_PRESETS_50,
  InkPreset50,
  StrokeWidth50,
  CameraMode50,
  TransitionMode50,
  FontStyle50,
  TextAnim50,
  HighlightColor50,
  WbProject50,
  WbScene50,
  renderWhiteboardFrame50,
} from "../lib/whiteboardEngine50";

const STORAGE_KEY = "wamda_wb50_project_v1";

type StepTab = "scenes" | "board" | "preview";

export default function WhiteboardAnimationStudio({
  isEn = false,
}: {
  isEn?: boolean;
  adLang?: string;
}) {
  const [step, setStep] = useState<StepTab>("scenes");
  const [project, setProject] = useState<WbProject50>(DEFAULT_WB_PROJECT_50);
  const [activeSceneIdx, setActiveSceneIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0.85);
  const [toast, setToast] = useState("");

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const [voiceUrl, setVoiceUrl] = useState<string | null>(null);
  const [voiceDuration, setVoiceDuration] = useState(0);
  const [recording, setRecording] = useState(false);
  const [penSfxOn, setPenSfxOn] = useState(false);
  const voiceAudioRef = useRef<HTMLAudioElement | null>(null);
  const mediaRecRef = useRef<MediaRecorder | null>(null);
  const lastTickRef = useRef(0);
  const playStartIdxRef = useRef(0);
  const playStartProgressRef = useRef(0);
  const projectRef = useRef(project);
  projectRef.current = project;
  const penSfxRef = useRef(penSfxOn);
  penSfxRef.current = penSfxOn;
  const [undoStack, setUndoStack] = useState<WbProject50[]>([]);
  const [confirmReset, setConfirmReset] = useState(false);
  const [showTemplates, setShowTemplates] = useState(false);
  const [tplCategory, setTplCategory] = useState<TemplateCategory50>("all");
  const [exportQuality, setExportQuality] = useState<ExportQuality50>("720p");
  const [exportingVideo, setExportingVideo] = useState(false);
  const [exportPct, setExportPct] = useState(0);
  const [exportLabel, setExportLabel] = useState("");
  const exportCancelRef = useRef({ cancelled: false });
  const [aiTopic, setAiTopic] = useState("");
  const [aiTone, setAiTone] = useState<"ad" | "edu" | "story" | "islamic">("ad");
  const [aiSceneCount, setAiSceneCount] = useState<number>(5);
  const [aiLoading, setAiLoading] = useState(false);
  const [sketchPrompt, setSketchPrompt] = useState("");
  const [sketchLoading, setSketchLoading] = useState(false);
  const [artLoading, setArtLoading] = useState(false);
  const [aiVoiceId, setAiVoiceId] = useState<UltraVoiceId60>("Charon");
  const [aiVoiceStyle, setAiVoiceStyle] = useState<UltraVoiceStyle60>("storyteller");
  const [aiVoiceLoading, setAiVoiceLoading] = useState(false);
  const [aiVoiceStatus, setAiVoiceStatus] = useState("");
  const [magicLoading, setMagicLoading] = useState(false);
  const [magicStatus, setMagicStatus] = useState("");
  const [batchArtLoading, setBatchArtLoading] = useState(false);
  const [batchArtStatus, setBatchArtStatus] = useState("");
  const [fullScript, setFullScript] = useState("");
  const [scriptLoading, setScriptLoading] = useState(false);
  const [scriptStatus, setScriptStatus] = useState("");
  const voiceUrlRef = useRef<string | null>(null);
  voiceUrlRef.current = voiceUrl;

  const pushUndo = (snapshot: WbProject50) => {
    setUndoStack((prev) => [...prev.slice(-9), snapshot]);
  };

  const handleUndo = () => {
    if (undoStack.length === 0) return;
    const last = undoStack[undoStack.length - 1];
    setUndoStack((prev) => prev.slice(0, -1));
    setProject(last);
    setActiveSceneIdx((idx) => Math.max(0, Math.min(idx, last.scenes.length - 1)));
    flash(isEn ? "Undid last change" : "تم التراجع عن آخر تعديل");
  };

  // Phase 5: Auto-load & persist project locally + Preload photorealistic hand PNG
  useEffect(() => {
    preloadRealHandImage90();
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && Array.isArray(parsed.scenes) && parsed.scenes.length > 0) {
          setProject(parsed);
        }
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(project));
    } catch {
      // ignore
    }
  }, [project]);

  const flash = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2400);
  };

  const safeIdx = Math.min(activeSceneIdx, Math.max(0, project.scenes.length - 1));
  const currentScene = project.scenes[safeIdx] || project.scenes[0];

  const updateScene = (patch: Partial<WbScene50>) => {
    setProject((prev) => ({
      ...prev,
      scenes: prev.scenes.map((sc, i) => (i === safeIdx ? { ...sc, ...patch } : sc)),
    }));
  };

  const addScene = () => {
    const next: WbScene50 = {
      id: `sc_${Date.now()}`,
      title: isEn ? `Scene ${project.scenes.length + 1}` : `المشهد رقم ${project.scenes.length + 1}`,
      subtitle: isEn ? "Add your clear message here..." : "اكتب رسالتك الواضحة هنا...",
      highlightWord: "",
      doodle: "check",
      durationSec: 4,
    };
    setProject((prev) => ({ ...prev, scenes: [...prev.scenes, next] }));
    setActiveSceneIdx(project.scenes.length);
    flash(isEn ? "New scene added!" : "تمت إضافة مشهد جديد!");
  };

  const removeScene = (idx: number) => {
    if (project.scenes.length <= 1) return;
    pushUndo(project);
    setProject((prev) => ({ ...prev, scenes: prev.scenes.filter((_, i) => i !== idx) }));
    setActiveSceneIdx((prev) => Math.max(0, Math.min(prev, project.scenes.length - 2)));
    flash(isEn ? "Scene deleted (Undo available)" : "تم حذف المشهد (يمكنك التراجع)");
  };

  // Pack 8 (Phases 36–40): Reorder, Duplicate, Reset & Mobile Timeline Computations
  const moveScene = (delta: -1 | 1) => {
    const res = reorderScene50(project.scenes, safeIdx, delta);
    if (res.nextIdx === safeIdx) return;
    pushUndo(project);
    setProject((prev) => ({ ...prev, scenes: res.scenes }));
    setActiveSceneIdx(res.nextIdx);
    flash(isEn ? `Moved to Scene ${res.nextIdx + 1}` : `تم نقل المشهد للترتيب ${res.nextIdx + 1}`);
  };

  const duplicateCurrentScene = () => {
    pushUndo(project);
    const res = duplicateScene50(project.scenes, safeIdx);
    setProject((prev) => ({ ...prev, scenes: res.scenes }));
    setActiveSceneIdx(res.nextIdx);
    flash(isEn ? "Scene duplicated!" : "تم تكرار المشهد بنجاح!");
  };

  const resetProjectClean = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      setTimeout(() => setConfirmReset(false), 3500);
      return;
    }
    pushUndo(project);
    setIsPlaying(false);
    setProject(DEFAULT_WB_PROJECT_50);
    setActiveSceneIdx(0);
    setProgress(0.85);
    setConfirmReset(false);
    flash(isEn ? "Project reset to default!" : "تمت إعادة ضبط المشروع للبداية!");
  };

  const applyTemplateBlueprint = (tpl: WbTemplate50) => {
    pushUndo(project);
    setIsPlaying(false);
    const nextProj = cloneTemplateProject50(tpl, project.brandTag);
    setProject(nextProj);
    setActiveSceneIdx(0);
    setProgress(0.85);
    setShowTemplates(false);
    flash(isEn ? `Applied template: ${tpl.en}` : `تم تطبيق قالب: ${tpl.ar} (${nextProj.scenes.length} مشاهد)`);
  };

  // PRO-MAX 8.0 Helper: Convert raw stock fallback to crisp black-ink sketch if needed
  const prepareLineArtDataUrl = (dataUrl: string, needsSketchFilter: boolean): Promise<string> => {
    if (!needsSketchFilter) return Promise.resolve(dataUrl);
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        try {
          resolve(convertImageToSketchDataUrl50(img) || dataUrl);
        } catch {
          resolve(dataUrl);
        }
      };
      img.onerror = () => resolve(dataUrl);
      img.src = dataUrl;
    });
  };

  // PRO-MAX 8.0: Direct Full Script -> Split Scenes + AI VideoScribe Illustrations + Master-Synced Voiceover!
  const handleBuildFromFullScript = async () => {
    const raw = fullScript.trim();
    if (!raw || scriptLoading || magicLoading || aiLoading) {
      if (!raw) flash(isEn ? "Paste or write your full script first!" : "اكتب أو الصق الاسكربت الكامل في الصندوق الأول!");
      return;
    }
    setIsPlaying(false);
    setScriptLoading(true);
    setScriptStatus(isEn ? "1/3 Splitting your script into scenes..." : "1/3 جاري تقسيم الاسكربت لمشاهد...");
    try {
      // Split by newlines first; if user wrote one long paragraph, split by sentence punctuation
      let chunks = raw
        .split(/\n+/)
        .map((s) => s.trim())
        .filter((s) => s.length > 2);
      if (chunks.length <= 1) {
        chunks = raw
          .split(/(?<=[.!؟?\n])\s+|\s*[،,]\s*(?=.{18,})/)
          .map((s) => s.trim())
          .filter((s) => s.length > 2);
      }
      if (chunks.length === 0) chunks = [raw];
      chunks = chunks.slice(0, 12);

      const baseScenes: WbScene50[] = chunks.map((chunk, i) => {
        const words = chunk.split(/\s+/);
        let title = chunk;
        let subtitle = "";
        if (words.length > 7) {
          const splitAt = Math.min(6, Math.ceil(words.length * 0.45));
          title = words.slice(0, splitAt).join(" ");
          subtitle = words.slice(splitAt).join(" ");
        }
        return {
          id: `sc_script_${Date.now()}_${i}`,
          title,
          subtitle,
          highlightWord: "",
          doodle: "bulb",
          layoutMode: "classic" as SceneLayoutMode60,
          durationSec: estimateSceneDurationSec50(title, subtitle),
        };
      });

      // Step 2/3: Generate crisp AI VideoScribe Line-Art for EVERY scene from its exact words
      const illustratedScenes: WbScene50[] = [...baseScenes];
      let artSuccessCount = 0;
      for (let i = 0; i < illustratedScenes.length; i++) {
        const sc = illustratedScenes[i];
        const beats = extractVisualBeats70(sc.title, sc.subtitle);
        const artQuery = beats.beat1?.enPrompt || `${sc.title} ${sc.subtitle}`.slice(0, 90);
        setScriptStatus(
          isEn
            ? `2/3 Drawing AI art (${i + 1}/${illustratedScenes.length})...`
            : `2/3 جاري رسم صورة مشهد ${i + 1} من ${illustratedScenes.length} بالذكاء الاصطناعي...`
        );
        try {
          const res = await fetch("/api/whiteboard-art", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ prompt: artQuery }),
          });
          const data = await res.json();
          if (res.ok && data?.ok && data?.dataUrl) {
            const cleanUrl = await prepareLineArtDataUrl(data.dataUrl, Boolean(data.needsSketchFilter));
            illustratedScenes[i] = { ...sc, sketchDataUrl: cleanUrl };
            artSuccessCount++;
          }
        } catch {
          // keep resilient fallback
        }
      }

      // Step 3/3: Generate per-scene synced Arabic/English Voiceover and lock exact audio durations
      setScriptStatus(
        isEn
          ? "3/3 Synthesizing synced voiceover..."
          : "3/3 جاري توليد التعليق الصوتي ومزامنة كل مشهد مع الصوت..."
      );
      let finalScenes = illustratedScenes;
      let nextVoiceUrl: string | null = null;
      try {
        const { masterUrl, totalDurationSec, sceneDurations } =
          await generateAllScenesAiVoiceUltra60(
            illustratedScenes,
            aiVoiceId,
            aiVoiceStyle,
            (idx, total) => {
              setScriptStatus(
                isEn
                  ? `3/3 Voiceover scene ${idx}/${total}...`
                  : `3/3 تسجيل صوت مشهد ${idx} من ${total}...`
              );
            }
          );
        if (voiceUrl && voiceUrl.startsWith("blob:")) {
          try {
            URL.revokeObjectURL(voiceUrl);
          } catch {
            // ignore
          }
        }
        nextVoiceUrl = masterUrl;
        setVoiceUrl(masterUrl);
        voiceUrlRef.current = masterUrl;
        setVoiceDuration(totalDurationSec);
        finalScenes = illustratedScenes.map((sc, idx) => ({
          ...sc,
          durationSec: sceneDurations[idx] || sc.durationSec,
        }));
      } catch {
        // still launch scenes cleanly if voice API is busy
      }

      pushUndo(project);
      setProject((prev) => ({
        ...prev,
        autoVisuals: true,
        scenes: finalScenes,
      }));
      playStartIdxRef.current = 0;
      playStartProgressRef.current = 0;
      setActiveSceneIdx(0);
      setProgress(0);
      setStep("preview");
      setIsPlaying(true);

      if (nextVoiceUrl) {
        if (!voiceAudioRef.current) voiceAudioRef.current = new Audio();
        voiceAudioRef.current.src = nextVoiceUrl;
        voiceAudioRef.current.currentTime = 0;
        voiceAudioRef.current.play().catch(() => {});
      }

      flash(
        isEn
          ? `Script converted into ${finalScenes.length} synced animated scenes!`
          : artSuccessCount > 0
            ? `تم تحويل الاسكربت لـ ${finalScenes.length} مشاهد (${artSuccessCount} صورة AI + صوت متزامن)!`
            : `تم تقسيم ${finalScenes.length} مشاهد بالصوت المتزامن (لم تتوفر صور AI حالياً — تأكد من مفتاح Gemini API)`
      );
    } finally {
      setScriptLoading(false);
      setScriptStatus("");
    }
  };

  // Pack 11 (Phases 51–55): 1-Tap AI Storyboard-to-Whiteboard Generator
  const handleGenerateAiStoryboard = async () => {
    const clean = aiTopic.trim();
    if (!clean || aiLoading) {
      if (!clean) flash(isEn ? "Type your video idea first!" : "اكتب فكرة الفيديو الأول!");
      return;
    }
    setAiLoading(true);
    try {
      const res = await fetch("/api/whiteboard-script", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic: clean,
          tone: aiTone,
          sceneCount: aiSceneCount,
          aspect: project.aspect,
          lang: isEn ? "en" : "ar",
        }),
      });
      const data = await res.json();
      if (!res.ok || !Array.isArray(data?.scenes) || data.scenes.length === 0) {
        flash(data?.error || (isEn ? "Could not generate scenes" : "تعذر توليد المشاهد حالياً"));
        return;
      }
      pushUndo(project);
      setIsPlaying(false);
      setProject((prev) => ({
        ...prev,
        surface: (data.surface as BoardSurface50) || prev.surface,
        fontStyle: (data.fontStyle as FontStyle50) || prev.fontStyle,
        scenes: data.scenes as WbScene50[],
      }));
      setActiveSceneIdx(0);
      setProgress(0.85);
      flash(
        isEn
          ? `AI generated ${data.scenes.length} whiteboard scenes!`
          : `الذكاء الاصطناعي جهّز ${data.scenes.length} مشاهد كاملة بالأيقونات والرسوم!`
      );
    } catch {
      flash(isEn ? "Network error while generating storyboard" : "حدث خطأ في الاتصال أثناء توليد السيناريو");
    } finally {
      setAiLoading(false);
    }
  };

  // Whiteboard ULTRA 6.0 (Pack 5/5 Finale): 1-Tap Magic Auto-Director
  // Idea -> AI Storyboard + Diverse Pro Layouts + Infinite VideoScribe Camera + Synced Arabic Voiceover -> Ready to Play/Export!
  const handleMagicAutoDirector = async () => {
    const clean = aiTopic.trim();
    if (!clean || magicLoading || aiLoading || aiVoiceLoading) {
      if (!clean) flash(isEn ? "Type your video idea first!" : "اكتب فكرة الفيديو الأول عشان المخرج السحري يبدأ!");
      return;
    }
    setIsPlaying(false);
    setMagicLoading(true);
    setMagicStatus(isEn ? "1/2 Writing scenes & layouts..." : "1/2 جاري كتابة المشاهد وتنويع التخطيطات...");
    try {
      const res = await fetch("/api/whiteboard-script", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic: clean,
          tone: aiTone,
          sceneCount: aiSceneCount,
          aspect: project.aspect,
          lang: isEn ? "en" : "ar",
        }),
      });
      const data = await res.json();
      if (!res.ok || !Array.isArray(data?.scenes) || data.scenes.length === 0) {
        flash(data?.error || (isEn ? "Could not build storyboard" : "تعذر بناء السيناريو حالياً"));
        return;
      }

      // Assign diverse pro layouts automatically (preserve charts, make last scene CTA Outro)
      const styledScenes: WbScene50[] = (data.scenes as WbScene50[]).map((sc, i, arr) => {
        if (i === arr.length - 1) {
          return {
            ...sc,
            layoutMode: "cta_card" as SceneLayoutMode60,
            ctaText: sc.badgeText || project.brandTag || (isEn ? "Follow Us Now" : "تواصل معنا الآن"),
          };
        }
        if (sc.chartMode && sc.chartMode !== "none") {
          return { ...sc, layoutMode: "classic" as SceneLayoutMode60 };
        }
        if (i === 1) {
          return { ...sc, layoutMode: "two_col" as SceneLayoutMode60 };
        }
        if (i === 2) {
          return { ...sc, layoutMode: "checklist" as SceneLayoutMode60 };
        }
        return { ...sc, layoutMode: "classic" as SceneLayoutMode60 };
      });

      setMagicStatus(isEn ? "2/3 Drawing AI VideoScribe illustrations..." : "2/3 جاري رسم صور AI لكل مشهد حسب الكلام...");
      const illustratedScenes: WbScene50[] = [...styledScenes];
      for (let i = 0; i < illustratedScenes.length; i++) {
        const sc = illustratedScenes[i];
        if (sc.chartMode && sc.chartMode !== "none") continue;
        if (sc.layoutMode === "cta_card") continue;
        const beats = extractVisualBeats70(sc.title, sc.subtitle);
        const promptQ = beats.beat1?.enPrompt || sc.title;
        try {
          setMagicStatus(
            isEn
              ? `2/3 Illustrating scene ${i + 1}/${illustratedScenes.length}...`
              : `2/3 رسم مشهد ${i + 1} من ${illustratedScenes.length}...`
          );
          const artRes = await fetch("/api/whiteboard-art", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ prompt: promptQ }),
          });
          const artData = await artRes.json();
          if (artRes.ok && artData?.ok && artData?.dataUrl) {
            const cleanUrl = await prepareLineArtDataUrl(artData.dataUrl, Boolean(artData.needsSketchFilter));
            illustratedScenes[i] = { ...sc, sketchDataUrl: cleanUrl };
          }
        } catch {
          // Visual Brain 7.0 built-in vector/card renders automatically as fallback
        }
      }

      setMagicStatus(isEn ? "3/3 Synthesizing synced AI voice..." : "3/3 جاري توليد التعليق الصوتي ومزامنة المشاهد...");
      let finalScenes = illustratedScenes;
      try {
        const { masterUrl, totalDurationSec, sceneDurations } =
          await generateAllScenesAiVoiceUltra60(
            illustratedScenes,
            aiVoiceId,
            aiVoiceStyle,
            (idx, total) => {
              setMagicStatus(
                isEn
                  ? `2/2 Voiceover scene ${idx}/${total}...`
                  : `2/2 صوت مشهد ${idx} من ${total}...`
              );
            }
          );
        if (voiceUrl && voiceUrl.startsWith("blob:")) {
          try {
            URL.revokeObjectURL(voiceUrl);
          } catch {
            // ignore
          }
        }
        setVoiceUrl(masterUrl);
        setVoiceDuration(totalDurationSec);
        finalScenes = illustratedScenes.map((sc, idx) => ({
          ...sc,
          durationSec: sceneDurations[idx] || sc.durationSec,
        }));
      } catch {
        // Still apply scenes cleanly even if voice synthesis fails
      }

      pushUndo(project);
      setProject((prev) => ({
        ...prev,
        surface: (data.surface as BoardSurface50) || prev.surface,
        fontStyle: (data.fontStyle as FontStyle50) || prev.fontStyle,
        infiniteBoard: true,
        avatarLiveExpr: true,
        autoVisuals: true,
        scenes: finalScenes,
      }));
      playStartIdxRef.current = 0;
      playStartProgressRef.current = 0;
      setActiveSceneIdx(0);
      setProgress(0);
      setStep("preview");
      setIsPlaying(true);
      flash(
        isEn
          ? `Full Ultra 6.0 Video Ready (${finalScenes.length} scenes + voice + infinite board)!`
          : `الفيديو جاهز بالكامل (${finalScenes.length} مشاهد + صوت عربي متزامن + كاميرا لانهائية)!`
      );
    } catch {
      flash(isEn ? "Magic Director encountered a network error" : "حدث خطأ في الاتصال أثناء تشغيل المخرج السحري");
    } finally {
      setMagicLoading(false);
      setMagicStatus("");
    }
  };

  // Pack 12 (Phases 56–60): AI Custom Vector Sketch Generator
  const handleGenerateCustomSketch = async () => {
    const q = sketchPrompt.trim();
    if (!q || sketchLoading) {
      if (!q) flash(isEn ? "Type an object to sketch first!" : "اكتب اسم العنصر اللي عايز ترسمه الأول!");
      return;
    }
    setSketchLoading(true);
    try {
      const res = await fetch("/api/whiteboard-sketch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: q, lang: isEn ? "en" : "ar" }),
      });
      const data = await res.json();
      if (res.ok && Array.isArray(data?.strokes) && data.strokes.length > 0) {
        updateScene({
          customSketchPaths: data.strokes as NormalizedStroke50[],
          customSketchLabel: q,
          chartMode: "none",
          diagramMode: "none",
          sketchDataUrl: "",
          avatarPose: "none",
        });
        flash(isEn ? `Custom hand-drawn sketch ready: ${q}` : `تم رسم سكتش مخصص باليد لـ: ${q}!`);
      } else {
        flash(isEn ? "Could not generate sketch" : "تعذر رسم السكتش حالياً");
      }
    } catch {
      flash(isEn ? "Network error generating sketch" : "حدث خطأ أثناء توليد السكتش");
    } finally {
      setSketchLoading(false);
    }
  };

  // Whiteboard ULTRA 6.0 (Pack 1/5): Studio-Grade VideoScribe AI Line-Art Illustration Generator
  const handleGenerateStudioLineArt = async (customPrompt?: string) => {
    const q = (customPrompt ?? sketchPrompt).trim();
    if (!q || artLoading) {
      if (!q) flash(isEn ? "Type what to illustrate first!" : "اكتب وصف الرسمة الاحترافية الأول!");
      return;
    }
    if (customPrompt) setSketchPrompt(customPrompt);
    setArtLoading(true);
    try {
      const res = await fetch("/api/whiteboard-art", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: q }),
      });
      const data = await res.json();
      if (res.ok && data?.ok && data?.dataUrl) {
        if (data.needsSketchFilter) {
          const img = new Image();
          img.onload = () => {
            const converted = convertImageToSketchDataUrl50(img);
            updateScene({
              sketchDataUrl: converted || data.dataUrl,
              customSketchPaths: undefined,
              chartMode: "none",
              diagramMode: "none",
              avatarPose: "none",
            });
            flash(isEn ? "Studio Line-Art ready on board!" : "تم تجهيز الرسمة الاحترافية على السبورة!");
          };
          img.src = data.dataUrl;
        } else {
          updateScene({
            sketchDataUrl: data.dataUrl,
            customSketchPaths: undefined,
            chartMode: "none",
            diagramMode: "none",
            avatarPose: "none",
          });
          flash(isEn ? "VideoScribe AI Line-Art generated!" : "تم توليد رسمة VideoScribe احترافية بالذكاء الاصطناعي!");
        }
      } else {
        flash(isEn ? "Could not generate line-art right now" : "تعذر توليد الرسمة حالياً، جرب مرة أخرى");
      }
    } catch {
      flash(isEn ? "Network error generating illustration" : "حدث خطأ في الاتصال أثناء توليد الرسمة");
    } finally {
      setArtLoading(false);
    }
  };

  // Whiteboard ULTRA 7.0: 1-Tap Auto-Illustrate ALL Scenes with AI VideoScribe Art based on spoken text
  const handleAutoIllustrateAllScenes = async () => {
    if (batchArtLoading || magicLoading || project.scenes.length === 0) return;
    setBatchArtLoading(true);
    pushUndo(project);
    let updatedCount = 0;
    const nextScenes = [...project.scenes];
    try {
      for (let i = 0; i < nextScenes.length; i++) {
        const sc = nextScenes[i];
        const beats = extractVisualBeats70(sc.title, sc.subtitle);
        const promptQ = beats.beat1?.enPrompt || sc.title;
        setBatchArtStatus(
          isEn
            ? `Drawing ${i + 1}/${nextScenes.length}...`
            : `جاري رسم مشهد ${i + 1} من ${nextScenes.length}...`
        );
        try {
          const res = await fetch("/api/whiteboard-art", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ prompt: promptQ }),
          });
          const data = await res.json();
          if (res.ok && data?.ok && data?.dataUrl) {
            const cleanUrl = await prepareLineArtDataUrl(data.dataUrl, Boolean(data.needsSketchFilter));
            nextScenes[i] = {
              ...sc,
              sketchDataUrl: cleanUrl,
              chartMode: "none",
              diagramMode: "none",
              avatarPose: "none",
            };
            updatedCount++;
            setProject((prev) => ({ ...prev, autoVisuals: true, scenes: [...nextScenes] }));
          }
        } catch {
          // Keep built-in Visual Brain 7.0 drawing for this scene
        }
      }
      flash(
        updatedCount > 0
          ? isEn
            ? `Illustrated ${updatedCount} scenes with AI VideoScribe Art!`
            : `تم رسم ${updatedCount} مشاهد بصور AI احترافية متزامنة مع النص!`
          : isEn
          ? "Smart Visual Brain 7.0 vectors are active on all scenes!"
          : "رسومات العقل البصري الذكي 7.0 مفعّلة على كل المشاهد!"
      );
    } finally {
      setBatchArtLoading(false);
      setBatchArtStatus("");
    }
  };

  const filteredTemplates =
    tplCategory === "all"
      ? WB_TEMPLATES_50
      : WB_TEMPLATES_50.filter((t) => t.category === tplCategory);

  const totalDurationSec = getTotalDurationSec50(project.scenes);
  const timelineSegments = computeTimelineSegments50(project.scenes);
  const globalPlayheadSec = getGlobalTimeFromScene50(project.scenes, safeIdx, progress);

  const scrubGlobalTimeline = (nextSec: number) => {
    setIsPlaying(false);
    const loc = locateTimeOnTimeline50(project.scenes, nextSec);
    setActiveSceneIdx(loc.sceneIdx);
    setProgress(loc.sceneProgress);
    if (voiceAudioRef.current) {
      voiceAudioRef.current.pause();
      try {
        voiceAudioRef.current.currentTime = Math.max(0, nextSec);
      } catch {
        // ignore audio seek bounds
      }
    }
  };

  const jumpToScene = (idx: number) => {
    const clamped = Math.max(0, Math.min(idx, project.scenes.length - 1));
    setIsPlaying(false);
    setActiveSceneIdx(clamped);
    setProgress(0.85);
    if (voiceAudioRef.current) {
      voiceAudioRef.current.pause();
      const seg = timelineSegments[clamped];
      if (seg) {
        try {
          voiceAudioRef.current.currentTime = seg.startSec;
        } catch {
          // ignore
        }
      }
    }
  };

  // Phase 4 (Fixed): Static Frame Render Effect when Paused or Scrubbed
  useEffect(() => {
    if (isPlaying) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    try {
      renderWhiteboardFrame50(ctx, canvas.width, canvas.height, project, safeIdx, progress);
    } catch {
      // keep preview resilient
    }
  }, [isPlaying, project, safeIdx, progress, step]);

  const startPlaybackFrom = (startIdx = 0, startP = 0) => {
    playStartIdxRef.current = Math.max(0, startIdx);
    playStartProgressRef.current = Math.max(0, Math.min(0.95, startP));
    setActiveSceneIdx(Math.max(0, startIdx));
    setProgress(Math.max(0, startP));
    setStep("preview");
    setIsPlaying(true);
    if (voiceUrl) {
      if (!voiceAudioRef.current) voiceAudioRef.current = new Audio();
      voiceAudioRef.current.src = voiceUrl;
      const seg = timelineSegments[Math.max(0, startIdx)];
      voiceAudioRef.current.currentTime = seg ? seg.startSec : 0;
      voiceAudioRef.current.play().catch(() => {});
    }
  };

  const stopPlayback = () => {
    setIsPlaying(false);
    if (voiceAudioRef.current) {
      voiceAudioRef.current.pause();
      voiceAudioRef.current.currentTime = 0;
    }
  };

  // PRO-MAX 8.0: Master Audio-Clock 60fps Playback Loop (0ms drift when voiceover is playing!)
  useEffect(() => {
    if (!isPlaying || step !== "preview") return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let running = true;
    const initProj = projectRef.current;
    let curIdx = Math.max(0, Math.min(playStartIdxRef.current, Math.max(0, initProj.scenes.length - 1)));
    const initDurMs = Math.max(1500, (initProj.scenes[curIdx]?.durationSec || 4) * 1000);
    let sceneStart = Date.now() - Math.max(0, Math.min(0.95, playStartProgressRef.current)) * initDurMs;
    let lastUiSync = 0;
    let lastSceneIdxForSfx = curIdx;

    const loop = () => {
      if (!running) return;
      const liveProj = projectRef.current;
      const now = Date.now();
      const audio = voiceAudioRef.current;
      const audioMasterActive = Boolean(
        voiceUrlRef.current && audio && !audio.paused && audio.readyState >= 2 && Number.isFinite(audio.currentTime)
      );

      let p = 0;
      let finished = false;

      if (audioMasterActive && audio) {
        // Lock frame directly to audio.currentTime -> mathematically 0ms drift!
        const loc = locateTimeOnTimeline50(liveProj.scenes, audio.currentTime);
        curIdx = loc.sceneIdx;
        p = loc.sceneProgress;
        if (audio.ended || (audio.duration > 0 && audio.currentTime >= audio.duration - 0.04)) {
          finished = true;
          p = 1;
        }
      } else {
        const sc = liveProj.scenes[curIdx];
        if (!sc) {
          setIsPlaying(false);
          return;
        }
        const durMs = Math.max(1500, (sc.durationSec || 4) * 1000);
        p = Math.max(0, Math.min(1, (now - sceneStart) / durMs));
        if (p >= 1) {
          if (curIdx + 1 < liveProj.scenes.length) {
            curIdx += 1;
            p = 0;
            sceneStart = now;
          } else {
            finished = true;
          }
        }
      }

      if (curIdx !== lastSceneIdxForSfx) {
        lastSceneIdxForSfx = curIdx;
        playStartIdxRef.current = curIdx;
        playStartProgressRef.current = 0;
        setActiveSceneIdx(curIdx);
        if (penSfxRef.current) {
          playPaperWhoosh80();
        }
      }

      try {
        renderWhiteboardFrame50(ctx, canvas.width, canvas.height, liveProj, curIdx, p);
      } catch {
        // keep loop alive
      }

      if (now - lastUiSync > 55 || finished) {
        lastUiSync = now;
        setProgress(p);
      }

      // Ultra-soft felt-marker glide only while pen is actively writing/drawing
      if (penSfxRef.current && p > 0.02 && p < 0.86 && now - lastTickRef.current > 270) {
        lastTickRef.current = now;
        playPenScratchTick50(liveProj.surface === "chalkboard");
      }

      if (finished) {
        setProgress(1);
        setIsPlaying(false);
        return;
      }
      rafRef.current = requestAnimationFrame(loop);
    };

    rafRef.current = requestAnimationFrame(loop);
    return () => {
      running = false;
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [isPlaying, step]);

  // Pack 4: Voiceover Mic Record, Upload & Auto-Sync Duration
  const toggleMicRecord = async () => {
    if (recording && mediaRecRef.current) {
      mediaRecRef.current.stop();
      setRecording(false);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const rec = new MediaRecorder(stream);
      const chunks: BlobPart[] = [];
      rec.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };
      rec.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunks, { type: "audio/webm" });
        const url = URL.createObjectURL(blob);
        const dur = await getAudioDurationFromUrl50(url);
        setVoiceUrl(url);
        setVoiceDuration(dur);
        if (dur > 1 && project.scenes.length > 0) {
          const perScene = Math.max(2, Math.round(dur / project.scenes.length));
          setProject((prev) => ({
            ...prev,
            scenes: prev.scenes.map((sc) => ({ ...sc, durationSec: perScene })),
          }));
        }
        flash(isEn ? `Voice recorded & synced (${dur.toFixed(1)}s)!` : `تم تسجيل صوتك ومزامنة المشاهد (${dur.toFixed(1)}ث)!`);
      };
      mediaRecRef.current = rec;
      rec.start();
      setRecording(true);
      flash(isEn ? "Recording voiceover... tap again to stop" : "جاري تسجيل صوتك... اضغط مرة أخرى للإيقاف");
    } catch {
      flash(isEn ? "Microphone permission denied" : "يرجى السماح بصلاحية الميكروفون للتسجيل");
    }
  };

  const handleVoiceUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    const dur = await getAudioDurationFromUrl50(url);
    setVoiceUrl(url);
    setVoiceDuration(dur);
    if (dur > 1 && project.scenes.length > 0) {
      const perScene = Math.max(2, Math.round(dur / project.scenes.length));
      setProject((prev) => ({
        ...prev,
        scenes: prev.scenes.map((sc) => ({ ...sc, durationSec: perScene })),
      }));
    }
    flash(isEn ? `Voiceover uploaded & synced (${dur.toFixed(1)}s)!` : `تم رفع الصوت ومزامنة المشاهد (${dur.toFixed(1)}ث)!`);
    e.target.value = "";
  };

  const autoSyncFromTextPace = () => {
    setProject((prev) => ({
      ...prev,
      scenes: prev.scenes.map((sc) => ({
        ...sc,
        durationSec: estimateSceneDurationSec50(sc.title, sc.subtitle),
      })),
    }));
    flash(isEn ? "Scene timings auto-synced to speaking pace!" : "تم ضبط مدة كل مشهد تلقائياً حسب سرعة القراءة!");
  };

  // Whiteboard ULTRA 6.0 (Pack 2/5): 1-Tap Per-Scene AI Arabic/English Voiceover + Exact Sync
  const handleGenerateAiVoiceover = async () => {
    if (aiVoiceLoading || project.scenes.length === 0) return;
    setIsPlaying(false);
    if (voiceAudioRef.current) {
      voiceAudioRef.current.pause();
      voiceAudioRef.current.currentTime = 0;
    }
    setAiVoiceLoading(true);
    setAiVoiceStatus(isEn ? "Generating AI voice..." : "جاري توليد التعليق الصوتي...");
    try {
      const { masterUrl, totalDurationSec, sceneDurations } =
        await generateAllScenesAiVoiceUltra60(
          project.scenes,
          aiVoiceId,
          aiVoiceStyle,
          (idx, total) => {
            setAiVoiceStatus(
              isEn
                ? `Synthesizing scene ${idx}/${total}...`
                : `جاري نطق مشهد ${idx} من ${total}...`
            );
          }
        );
      if (voiceUrl && voiceUrl.startsWith("blob:")) {
        try {
          URL.revokeObjectURL(voiceUrl);
        } catch {
          // ignore
        }
      }
      setVoiceUrl(masterUrl);
      setVoiceDuration(totalDurationSec);
      pushUndo(project);
      setProject((prev) => ({
        ...prev,
        scenes: prev.scenes.map((sc, i) => ({
          ...sc,
          durationSec: sceneDurations[i] || sc.durationSec,
        })),
      }));
      flash(
        isEn
          ? `AI voiceover synced (${totalDurationSec.toFixed(1)}s — zero music)!`
          : `تم توليد ومزامنة التعليق الصوتي لكل المشاهد (${totalDurationSec.toFixed(1)}ث — صفر موسيقى)!`
      );
    } catch {
      flash(isEn ? "Could not generate AI voiceover" : "تعذر توليد التعليق الصوتي حالياً");
    } finally {
      setAiVoiceLoading(false);
      setAiVoiceStatus("");
    }
  };

  const handleSketchUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const sketchUrl = convertImageToSketchDataUrl50(img);
      URL.revokeObjectURL(url);
      if (sketchUrl) {
        updateScene({ sketchDataUrl: sketchUrl, avatarPose: "none" });
        flash(isEn ? "Photo converted to whiteboard sketch!" : "تم تحويل الصورة لرسم سكتش على السبورة!");
      }
    };
    img.src = url;
    e.target.value = "";
  };

  // Phase 5: 1-Tap HD PNG Scene Snapshot Export
  const exportScenePng = () => {
    const isPort = project.aspect === "9:16";
    const c = document.createElement("canvas");
    c.width = isPort ? 1080 : 1920;
    c.height = isPort ? 1920 : 1080;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    renderWhiteboardFrame50(ctx, c.width, c.height, project, safeIdx, 1);
    const a = document.createElement("a");
    a.download = `wamda-whiteboard-scene-${safeIdx + 1}.png`;
    a.href = c.toDataURL("image/png");
    a.click();
    flash(isEn ? "HD Scene PNG downloaded!" : "تم تحميل صورة المشهد بجودة HD!");
  };

  // Pack 10 (Phases 46–50): Full HD Synced WebM Video, Batch Carousel PNG & JSON Project Save/Import
  const handleExportFullVideo = async () => {
    if (exportingVideo) return;
    setIsPlaying(false);
    if (voiceAudioRef.current) {
      voiceAudioRef.current.pause();
      voiceAudioRef.current.currentTime = 0;
    }
    exportCancelRef.current = { cancelled: false };
    setExportingVideo(true);
    setExportPct(1);
    setExportLabel(isEn ? "Starting video render..." : "جاري تجهيز تصدير الفيديو...");
    try {
      const { blob, filename } = await exportWhiteboardVideoWebm50({
        project,
        quality: exportQuality,
        voiceUrl,
        penSfxOn,
        cancelRef: exportCancelRef.current,
        onProgress: (pct, sIdx, total) => {
          setExportPct(pct);
          setExportLabel(
            isEn
              ? `Rendering ${pct}% • Scene ${sIdx + 1}/${total}`
              : `جاري التصدير ${pct}% • مشهد ${sIdx + 1} من ${total}`
          );
        },
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.download = filename;
      a.href = url;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      flash(
        isEn
          ? `Full ${exportQuality} video downloaded (${(blob.size / (1024 * 1024)).toFixed(1)} MB)!`
          : `تم تحميل الفيديو الكامل (${exportQuality}) بنجاح!`
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : "";
      if (msg === "CANCELLED") {
        flash(isEn ? "Video export cancelled" : "تم إلغاء تصدير الفيديو");
      } else {
        flash(isEn ? "Video export failed on this browser" : "تعذر تصدير الفيديو على هذا المتصفح");
      }
    } finally {
      setExportingVideo(false);
      setExportPct(0);
      setExportLabel("");
    }
  };

  const handleBatchCarouselPng = async () => {
    flash(isEn ? "Downloading all scenes as HD PNG..." : "جاري تحميل كل المشاهد كصور HD...");
    const count = await exportAllScenesCarouselPng50(project);
    flash(isEn ? `Exported ${count} HD slides!` : `تم تحميل ${count} شرائح HD بنجاح!`);
  };

  const handleImportProjectJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const raw = await file.text();
      const loaded = parseImportedProjectJson50(raw);
      if (!loaded) {
        flash(isEn ? "Invalid project JSON file" : "ملف المشروع غير صالح");
      } else {
        pushUndo(project);
        setIsPlaying(false);
        setProject(loaded);
        setActiveSceneIdx(0);
        setProgress(0.85);
        flash(
          isEn
            ? `Project loaded (${loaded.scenes.length} scenes)!`
            : `تم استيراد المشروع بنجاح (${loaded.scenes.length} مشاهد)!`
        );
      }
    } catch {
      flash(isEn ? "Could not read project file" : "تعذر قراءة ملف المشروع");
    }
    e.target.value = "";
  };

  const canvasW = project.aspect === "9:16" ? 540 : 960;
  const canvasH = project.aspect === "9:16" ? 960 : 540;

  return (
    <div dir={isEn ? "ltr" : "rtl"} className="rounded-3xl bg-[#090b12] border border-cyan-400/35 p-3.5 sm:p-4 space-y-3.5 shadow-2xl">
      {/* Clean Header */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div>
          <div className="flex items-center gap-1.5">
            <span className="px-2 py-0.5 rounded-lg bg-gradient-to-r from-cyan-400 to-amber-300 text-slate-950 text-[10px] font-black">
              WHITEBOARD REAL-HAND 9.0 • يد حقيقية + صور AI ✍️
            </span>
            <h2 className="text-sm sm:text-base font-black text-white">
              {isEn ? "Whiteboard & Hand-Draw Studio" : "استوديو الأنيميشن بورد السريع (بدون موسيقى)"}
            </h2>
          </div>
          <p className="text-[11px] text-white/60 mt-0.5">
            {isEn
              ? "Clean 3-step 60fps engine • 9:16 & 16:9 • Auto-saved locally"
              : "واجهة نظيفة في 3 خطوات بسرعة 60fps • مقاس ريلز ويوتيوب • حفظ تلقائي"}
          </p>
        </div>

        {/* Aspect Ratio & Total Duration Counter (Phase 38) */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="px-2 py-1 rounded-xl bg-white/[0.06] border border-white/10 text-[10.5px] font-black text-amber-200">
            ⏱ {formatClock50(totalDurationSec)} • {project.scenes.length} {isEn ? "sc" : "مشاهد"}
          </span>
          {(["9:16", "16:9"] as AspectMode50[]).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setProject((p) => ({ ...p, aspect: m }))}
              className={`px-2.5 py-1 rounded-xl text-[10.5px] font-black border ${
                project.aspect === m
                  ? "bg-cyan-400 text-slate-950 border-cyan-300"
                  : "bg-white/[0.05] text-white/75 border-white/10"
              }`}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      {/* 3-Step Clean Mobile Stepper */}
      <div className="grid grid-cols-3 gap-1.5">
        {(
          [
            ["scenes", isEn ? "1. Scenes" : "1. المشاهد والنص"],
            ["board", isEn ? "2. Board & Hand" : "2. السبورة واليد"],
            ["preview", isEn ? "3. Preview & Export" : "3. معاينة وتصدير"],
          ] as [StepTab, string][]
        ).map(([k, label]) => (
          <button
            key={k}
            type="button"
            onClick={() => { if (k === "preview") { startPlaybackFrom(0, 0); } else { stopPlayback(); setStep(k); } }}
            className={`py-2 px-2 rounded-xl text-[11px] font-black border transition ${
              step === k
                ? "bg-gradient-to-r from-cyan-400/30 to-amber-400/25 border-cyan-300 text-white"
                : "bg-white/[0.04] border-white/10 text-white/70 hover:bg-white/10"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {toast && (
        <div className="rounded-xl bg-emerald-500/20 border border-emerald-400/40 px-3 py-1.5 text-[11px] font-bold text-emerald-200">
          ✓ {toast}
        </div>
      )}

      {/* STEP 1: SCENES */}
      {step === "scenes" && currentScene && (
        <div className="space-y-2.5">
          {/* PRO-MAX 8.0: Big Prominent Full Script Box at the VERY TOP */}
          <div className="rounded-2xl bg-gradient-to-br from-emerald-500/18 via-cyan-500/14 to-indigo-500/18 border-2 border-emerald-400/50 p-3 space-y-2 shadow-lg">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="text-xs font-black text-emerald-200">
                📝 {isEn ? "Write or Paste Your Full Script Here" : "اكتب أو الصق الاسكربت الكامل هنا"}
              </span>
              <span className="text-[10px] font-bold text-white/65">
                {isEn ? "1 line = 1 synced animated scene" : "كل سطر أو جملة = مشهد برسومات AI وصوت متزامن"}
              </span>
            </div>
            <textarea
              rows={5}
              value={fullScript}
              onChange={(e) => setFullScript(e.target.value)}
              placeholder={
                isEn
                  ? "Paste your full script here...\nEach line or sentence becomes an illustrated scene synced with voice!"
                  : "اكتب أو الصق الاسكربت بتاعك هنا بالكامل...\nمثال:\nكان في راجل بيحلم يفتح مشروعه الخاص\nراح لدكتور عشان يطمن على صحته\nوالمدرس شرح للطلاب في المدرسة إزاي ينجحوا"
              }
              className="w-full rounded-xl bg-black/70 border border-emerald-300/35 px-3 py-2.5 text-xs leading-relaxed text-white placeholder:text-white/40"
            />
            <button
              type="button"
              disabled={scriptLoading || magicLoading || aiLoading}
              onClick={handleBuildFromFullScript}
              className="w-full py-2.5 px-3 rounded-xl bg-gradient-to-r from-emerald-400 via-cyan-300 to-amber-300 text-slate-950 text-xs font-black shadow-lg disabled:opacity-50"
            >
              {scriptLoading
                ? `⏳ ${scriptStatus}`
                : isEn
                ? "🎬 Convert Full Script → Illustrated Synced Video (AI Art + Voice)"
                : "🎬 حوّل الاسكربت لفيديو أنيميشن كامل (تقسيم + رسومات AI + صوت متزامن)"}
            </button>
          </div>
          {/* Pack 11 (Phases 51–55): 1-Tap AI Storyboard-to-Whiteboard */}
          <div className="rounded-2xl bg-gradient-to-br from-fuchsia-500/15 via-cyan-500/12 to-amber-500/15 border border-fuchsia-400/35 p-2.5 space-y-2">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="text-[11px] font-black text-fuchsia-200">
                ✨ {isEn ? "AI Idea → Full Whiteboard Video" : "حوّل فكرتك لمشاهد كاملة بالذكاء الاصطناعي"}
              </span>
              <div className="flex items-center gap-1">
                {[5, 6, 8].map((cnt) => (
                  <button
                    key={cnt}
                    type="button"
                    onClick={() => setAiSceneCount(cnt)}
                    className={`px-2 py-0.5 rounded-lg text-[10px] font-black border ${
                      aiSceneCount === cnt
                        ? "bg-fuchsia-400 text-slate-950 border-fuchsia-300"
                        : "bg-black/45 text-white/75 border-white/15"
                    }`}
                  >
                    {cnt} {isEn ? "sc" : "مشاهد"}
                  </button>
                ))}
              </div>
            </div>

            <input
              value={aiTopic}
              onChange={(e) => setAiTopic(e.target.value)}
              placeholder={
                isEn
                  ? "Type any idea (e.g. Perfume ad / Grammar lesson / Productivity tips)..."
                  : "اكتب فكرتك في سطر (مثلاً: إعلان متجر عطور / شرح درس تاريخ / 3 نصائح للتوفير)..."
              }
              className="w-full rounded-xl bg-black/60 border border-white/15 px-3 py-2 text-xs text-white"
            />

            <div className="flex items-center justify-between gap-1.5 flex-wrap">
              <div className="flex items-center gap-1 flex-wrap">
                {(
                  [
                    ["ad", isEn ? "🛍️ Ad" : "🛍️ إعلاني"],
                    ["edu", isEn ? "📘 Edu" : "📘 تعليمي"],
                    ["story", isEn ? "🎬 Story" : "🎬 قصصي"],
                    ["islamic", isEn ? "🕌 Islamic" : "🕌 إيماني"],
                  ] as ["ad" | "edu" | "story" | "islamic", string][]
                ).map(([tId, lbl]) => (
                  <button
                    key={tId}
                    type="button"
                    onClick={() => setAiTone(tId)}
                    className={`px-2 py-1 rounded-lg text-[10px] font-black border ${
                      aiTone === tId
                        ? "bg-cyan-400 text-slate-950 border-cyan-300"
                        : "bg-black/45 text-white/75 border-white/15"
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>

              <button
                type="button"
                disabled={aiLoading}
                onClick={handleGenerateAiStoryboard}
                className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-fuchsia-400 via-cyan-400 to-amber-300 text-slate-950 text-[11px] font-black disabled:opacity-50"
              >
                {aiLoading
                  ? isEn ? "⏳ Building scenes..." : "⏳ جاري توليد المشاهد..."
                  : isEn ? "✨ Generate Storyboard" : "✨ اصنع المشاهد الآن"}
              </button>
            </div>
            <button
              type="button"
              disabled={magicLoading || aiLoading || aiVoiceLoading}
              onClick={handleMagicAutoDirector}
              className="w-full py-2 px-3 rounded-xl bg-gradient-to-r from-amber-300 via-emerald-300 to-cyan-300 text-slate-950 text-[11.5px] font-black shadow-lg disabled:opacity-50"
            >
              {magicLoading
                ? `⏳ ${magicStatus}`
                : isEn
                ? "🚀 1-Tap Magic Auto-Director (Scenes + AI Art + Synced Voice + Infinite Board)"
                : "🚀 المخرج السحري بضغطة واحدة (مشاهد + صور AI + صوت متزامن + كاميرا لانهائية)"}
            </button>
            <button
              type="button"
              disabled={batchArtLoading || magicLoading}
              onClick={handleAutoIllustrateAllScenes}
              className="w-full py-1.5 px-3 rounded-xl bg-white/[0.08] hover:bg-white/[0.14] border border-cyan-300/40 text-cyan-100 text-[11px] font-black disabled:opacity-50"
            >
              {batchArtLoading
                ? `🎨 ${batchArtStatus}`
                : isEn
                ? "🎨 Auto-Illustrate All Scenes with AI VideoScribe Art (From Text)"
                : "🎨 ارسم صور AI لكل المشاهد الحالية تلقائياً حسب الكلام"}
            </button>
          </div>
          {/* Pack 9 (Phases 41–45): 12 1-Tap Ready Video Blueprints */}
          <div className="rounded-2xl bg-gradient-to-r from-indigo-500/15 via-cyan-500/10 to-amber-500/15 border border-cyan-400/30 p-2.5 space-y-2">
            <button
              type="button"
              onClick={() => setShowTemplates((v) => !v)}
              className="w-full flex items-center justify-between gap-2 text-start"
            >
              <span className="text-[11px] font-black text-cyan-200">
                📚 {isEn ? "12 Ready Video Blueprints (1-Tap)" : "مكتبة القوالب الجاهزة بضغطة واحدة (12 قالب)"}
              </span>
              <span className="px-2 py-0.5 rounded-lg bg-cyan-400/20 text-cyan-100 text-[10px] font-black">
                {showTemplates ? (isEn ? "Hide ▲" : "إخفاء ▲") : isEn ? "Browse ▼" : "تصفح ▼"}
              </span>
            </button>

            {showTemplates && (
              <div className="space-y-2 pt-1">
                <div className="flex items-center gap-1 overflow-x-auto pb-0.5">
                  {WB_TEMPLATE_CATEGORIES_50.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setTplCategory(cat.id)}
                      className={`shrink-0 px-2.5 py-1 rounded-lg text-[10px] font-black border ${
                        tplCategory === cat.id
                          ? "bg-amber-400 text-slate-950 border-amber-300"
                          : "bg-black/45 text-white/75 border-white/15"
                      }`}
                    >
                      {isEn ? cat.en : cat.ar}
                    </button>
                  ))}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-60 overflow-y-auto pe-0.5">
                  {filteredTemplates.map((tpl) => (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => applyTemplateBlueprint(tpl)}
                      className="rounded-xl bg-black/55 hover:bg-cyan-500/15 border border-white/15 hover:border-cyan-300/60 p-2 text-start transition space-y-0.5"
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-[11px] font-black text-white">
                          {tpl.emoji} {isEn ? tpl.en : tpl.ar}
                        </span>
                        <span className="px-1.5 py-0.5 rounded bg-white/10 text-[9.5px] font-black text-amber-200">
                          {tpl.project.aspect} • {tpl.project.scenes.length}
                        </span>
                      </div>
                      <p className="text-[10px] text-white/65 leading-snug">
                        {isEn ? tpl.descEn : tpl.descAr}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {project.scenes.map((sc, idx) => (
              <button
                key={sc.id}
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  setActiveSceneIdx(idx);
                }}
                className={`shrink-0 px-2.5 py-1.5 rounded-xl text-[11px] font-black border ${
                  idx === safeIdx
                    ? "bg-cyan-400 text-slate-950 border-cyan-300"
                    : "bg-white/[0.05] text-white/80 border-white/10"
                }`}
              >
                {isEn ? `Scene ${idx + 1}` : `مشهد ${idx + 1}`}
              </button>
            ))}
            <button
              type="button"
              onClick={addScene}
              className="shrink-0 px-2.5 py-1.5 rounded-xl bg-emerald-500/25 border border-emerald-400/50 text-emerald-200 text-[11px] font-black"
            >
              + {isEn ? "Add" : "إضافة"}
            </button>
          </div>

          {/* Pack 8 (Phases 36, 37, 40): Mobile Scene Reorder, Duplicate, Undo & Reset */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              type="button"
              onClick={() => moveScene(-1)}
              disabled={safeIdx === 0}
              className="px-2 py-1 rounded-lg bg-white/[0.06] border border-white/15 text-[10px] font-black text-white/85 disabled:opacity-35"
            >
              {isEn ? "◀ Move Left" : "▶ تقديم"}
            </button>
            <button
              type="button"
              onClick={() => moveScene(1)}
              disabled={safeIdx >= project.scenes.length - 1}
              className="px-2 py-1 rounded-lg bg-white/[0.06] border border-white/15 text-[10px] font-black text-white/85 disabled:opacity-35"
            >
              {isEn ? "Move Right ▶" : "تأخير ◀"}
            </button>
            <button
              type="button"
              onClick={duplicateCurrentScene}
              className="px-2 py-1 rounded-lg bg-indigo-500/20 border border-indigo-400/40 text-[10px] font-black text-indigo-100"
            >
              📋 {isEn ? "Duplicate" : "تكرار المشهد"}
            </button>
            {undoStack.length > 0 && (
              <button
                type="button"
                onClick={handleUndo}
                className="px-2 py-1 rounded-lg bg-amber-400/20 border border-amber-400/40 text-[10px] font-black text-amber-100"
              >
                ↩ {isEn ? "Undo" : "تراجع"}
              </button>
            )}
            <button
              type="button"
              onClick={resetProjectClean}
              className={`ms-auto px-2 py-1 rounded-lg text-[10px] font-black border ${
                confirmReset
                  ? "bg-rose-500 text-white border-rose-400 animate-pulse"
                  : "bg-white/[0.04] border-white/15 text-white/65"
              }`}
            >
              {confirmReset ? (isEn ? "Tap again to reset!" : "اضغط للتأكيد!") : isEn ? "🔄 Reset" : "🔄 إعادة ضبط"}
            </button>
          </div>

          {/* Whiteboard ULTRA 6.0 (Pack 4/5): 4 Pro Scene Layouts */}
          <div className="space-y-1.5 rounded-2xl bg-white/[0.03] border border-white/10 p-2">
            <div className="text-[10px] font-black text-amber-200">
              📐 {isEn ? "Scene Layout Style:" : "تخطيط المشهد (اختار شكل العرض):"}
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-1">
              {SCENE_LAYOUTS_60.map((lm) => (
                <button
                  key={lm.id}
                  type="button"
                  onClick={() => updateScene({ layoutMode: lm.id as SceneLayoutMode60 })}
                  className={`py-1.5 px-1 rounded-lg text-[10px] font-black border ${
                    (currentScene.layoutMode || "classic") === lm.id
                      ? "bg-amber-400 text-slate-950 border-amber-300"
                      : "bg-black/45 text-white/80 border-white/15"
                  }`}
                >
                  {isEn ? lm.en : lm.ar}
                </button>
              ))}
            </div>
            {currentScene.layoutMode === "cta_card" && (
              <input
                value={currentScene.ctaText || ""}
                onChange={(e) => updateScene({ ctaText: e.target.value })}
                placeholder={isEn ? "CTA Button Text (e.g. WhatsApp Now / Subscribe)" : "نص زر الكارت الختامي (مثلاً: تواصل واتساب الآن / اشترك في القناة)"}
                className="w-full rounded-lg bg-black/55 border border-amber-400/35 px-2.5 py-1.5 text-[11px] text-amber-200 font-bold"
              />
            )}
            {(currentScene.layoutMode === "checklist" || currentScene.layoutMode === "two_col") && (
              <p className="text-[9.5px] text-white/60">
                {currentScene.layoutMode === "checklist"
                  ? isEn
                    ? "Tip: Separate checklist items in the subtitle box using | or new lines."
                    : "ملاحظة: افصل النقاط في السطر التوضيحي بعلامة | أو سطر جديد (مثلاً: سرعة | جودة | توفير)."
                  : isEn
                  ? "Tip: Write Before | After separated by | in the subtitle box."
                  : "ملاحظة: اكتب النص الأول | النص الثاني مفصولين بعلامة | في السطر التوضيحي."}
              </p>
            )}
          </div>

          <input
            value={currentScene.title}
            onChange={(e) => updateScene({ title: e.target.value })}
            placeholder={isEn ? "Main headline..." : "العنوان الرئيسي للمشهد..."}
            className="w-full rounded-xl bg-black/55 border border-white/15 px-3 py-2 text-xs text-white font-bold"
          />
          <textarea
            value={currentScene.subtitle}
            onChange={(e) => updateScene({ subtitle: e.target.value })}
            rows={2}
            placeholder={isEn ? "Supporting line..." : "السطر التوضيحي أسفل العنوان..."}
            className="w-full rounded-xl bg-black/55 border border-white/15 p-2.5 text-xs text-white"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <input
              value={currentScene.highlightWord}
              onChange={(e) => updateScene({ highlightWord: e.target.value })}
              placeholder={isEn ? "Word to highlight (optional)" : "كلمة للتظليل بالهايلايتر (اختياري)"}
              className="rounded-xl bg-black/55 border border-white/15 px-3 py-2 text-xs text-amber-200"
            />
            <input
              value={currentScene.badgeText || ""}
              onChange={(e) => updateScene({ badgeText: e.target.value })}
              placeholder={isEn ? "Top badge (e.g. Step 1)" : "شارة أعلى العنوان (مثلاً: خطوة 1)"}
              className="rounded-xl bg-black/55 border border-white/15 px-3 py-2 text-xs text-cyan-200"
            />
            <label className="rounded-xl bg-white/[0.04] border border-white/10 px-3 py-2 text-xs text-white/85 flex items-center justify-between">
              <span>{isEn ? "Duration (sec):" : "مدة المشهد (ثواني):"}</span>
              <input
                type="number"
                min={2}
                max={15}
                value={currentScene.durationSec}
                onChange={(e) => updateScene({ durationSec: Math.max(2, Math.min(15, Number(e.target.value) || 4)) })}
                className="w-16 rounded-lg bg-black/60 border border-white/20 px-2 py-0.5 text-center text-white font-black"
              />
            </label>
          </div>

          <div className="grid grid-cols-4 gap-1.5">
            {DOODLES_50.map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => updateScene({ doodle: d.id as DoodleId50 })}
                className={`py-1.5 px-2 rounded-xl text-[10.5px] font-black border ${
                  currentScene.doodle === d.id
                    ? "bg-amber-400/25 border-amber-300 text-amber-100"
                    : "bg-white/[0.04] border-white/10 text-white/75"
                }`}
              >
                {d.emoji} {isEn ? d.en : d.ar}
              </button>
            ))}
          </div>


          {/* Pack 3: Arabic Presenter Avatar, Callout & Photo-to-Sketch */}
          <div className="space-y-2 rounded-2xl bg-white/[0.03] border border-white/10 p-2.5">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="text-[10.5px] font-black text-amber-200">
                {isEn ? "Presenter Avatar or Photo-to-Sketch:" : "شخصية مقدّم أو تحويل صورتك لسكتش:"}
              </span>
              <label className="px-2.5 py-1 rounded-lg bg-indigo-500/25 hover:bg-indigo-500/40 border border-indigo-400/50 text-indigo-100 text-[10px] font-black cursor-pointer">
                🖼️ {isEn ? "Photo → Sketch" : "صورة ← سكتش"}
                <input type="file" accept="image/*" onChange={handleSketchUpload} className="hidden" />
              </label>
            </div>
            {currentScene.sketchDataUrl && (
              <div className="flex items-center justify-between rounded-lg bg-emerald-500/15 border border-emerald-400/35 px-2.5 py-1 text-[10px] text-emerald-200 font-bold">
                <span>✓ {isEn ? "Custom sketch active on this scene" : "رسم السكتش المخصص مفعل لهذا المشهد"}</span>
                <button type="button" onClick={() => updateScene({ sketchDataUrl: "" })} className="text-rose-300 font-black">
                  {isEn ? "Clear" : "إزالة"}
                </button>
              </div>
            )}
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-1">
              {AVATAR_POSES_50.map((av) => (
                <button
                  key={av.id}
                  type="button"
                  onClick={() => updateScene({ avatarPose: av.id as AvatarPose50, sketchDataUrl: "" })}
                  className={`py-1.5 px-1 rounded-lg text-[10px] font-black border ${
                    (currentScene.avatarPose || "none") === av.id && !currentScene.sketchDataUrl
                      ? "bg-amber-400 text-slate-950 border-amber-300"
                      : "bg-black/45 text-white/80 border-white/15"
                  }`}
                >
                  {isEn ? av.en : av.ar}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-1 flex-wrap">
              <span className="text-[10px] font-bold text-white/60 me-1">{isEn ? "Title Frame:" : "إطار العنوان:"}</span>
              {(
                [
                  ["none", isEn ? "None" : "بدون"],
                  ["box", isEn ? "Box" : "صندوق"],
                  ["bubble", isEn ? "Bubble" : "فقاعة"],
                  ["ribbon", isEn ? "Ribbon" : "شريط"],
                ] as [CalloutStyle50, string][]
              ).map(([cId, lbl]) => (
                <button
                  key={cId}
                  type="button"
                  onClick={() => updateScene({ callout: cId })}
                  className={`px-2 py-1 rounded-lg text-[10px] font-black border ${
                    (currentScene.callout || "none") === cId
                      ? "bg-cyan-400 text-slate-950 border-cyan-300"
                      : "bg-black/45 text-white/75 border-white/15"
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
          </div>

          {/* Pack 12 (Phases 56–60): AI Custom Hand-Drawn Sketch & Multi-Object Arrow Composer */}
          <div className="space-y-2 rounded-2xl bg-gradient-to-r from-violet-500/12 via-cyan-500/10 to-emerald-500/10 border border-violet-400/30 p-2.5">
            <div className="text-[10.5px] font-black text-violet-200">
              🎨 {isEn ? "AI Custom Vector Sketch & Multi-Object Arrows:" : "رسم أي عنصر مخصص بالذكاء الاصطناعي + مخطط أسهم:"}
            </div>
            <div className="flex gap-1.5">
              <input
                value={sketchPrompt}
                onChange={(e) => setSketchPrompt(e.target.value)}
                placeholder={isEn ? "Sketch anything (e.g. coffee cup, perfume, laptop)..." : "ارسم أي حاجة (مثلاً: فنجان قهوة / زجاجة عطر / لابتوب)..."}
                className="flex-1 rounded-xl bg-black/55 border border-white/15 px-2.5 py-1.5 text-[11px] text-white"
              />
              <button
                type="button"
                disabled={artLoading}
                onClick={() => handleGenerateStudioLineArt()}
                className="shrink-0 px-2.5 py-1.5 rounded-xl bg-gradient-to-r from-amber-300 to-cyan-300 text-slate-950 text-[10.5px] font-black disabled:opacity-50"
              >
                {artLoading ? "⏳" : isEn ? "🎨 AI Pro Art" : "🎨 رسمة PRO"}
              </button>
              <button
                type="button"
                disabled={sketchLoading}
                onClick={handleGenerateCustomSketch}
                className="shrink-0 px-2 py-1.5 rounded-xl bg-violet-400/25 border border-violet-300/50 text-violet-100 text-[10px] font-black disabled:opacity-50"
              >
                {sketchLoading ? "⏳" : isEn ? "⚡ Fast" : "⚡ سريع"}
              </button>
            </div>
            <div className="flex items-center gap-1 overflow-x-auto pb-0.5">
              {(
                [
                  ["Arab entrepreneur explaining idea", "👔 رائد أعمال"],
                  ["Luxury glass perfume bottle", "🧴 زجاجة عطر"],
                  ["Beautiful Islamic mosque dome", "🕌 مسجد"],
                  ["Student studying with laptop and books", "📚 طالب يذاكر"],
                  ["Coffee cup with steam on desk", "☕ فنجان قهوة"],
                ] as [string, string][]
              ).map(([enPrompt, arLbl]) => (
                <button
                  key={enPrompt}
                  type="button"
                  disabled={artLoading}
                  onClick={() => handleGenerateStudioLineArt(enPrompt)}
                  className="shrink-0 px-2 py-0.5 rounded-lg bg-black/50 hover:bg-amber-400/20 border border-white/15 text-[9.5px] font-bold text-amber-100 disabled:opacity-40"
                >
                  {isEn ? enPrompt.split(" ").slice(0, 2).join(" ") : arLbl}
                </button>
              ))}
            </div>
            {currentScene.customSketchPaths && currentScene.customSketchPaths.length > 0 && (
              <div className="flex items-center justify-between rounded-lg bg-violet-500/20 border border-violet-400/40 px-2.5 py-1 text-[10px] text-violet-100 font-bold">
                <span>
                  ✓ {isEn ? `AI Sketch: ${currentScene.customSketchLabel || "Custom"}` : `سكتش مخصص مفعل: ${currentScene.customSketchLabel || "رسم يدوي"}`}
                </span>
                <button
                  type="button"
                  onClick={() => updateScene({ customSketchPaths: undefined, customSketchLabel: "" })}
                  className="text-rose-300 font-black"
                >
                  {isEn ? "Clear" : "إزالة"}
                </button>
              </div>
            )}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1">
              {(
                [
                  ["none", isEn ? "No Diagram" : "بدون مخطط"],
                  ["flow_arrow", isEn ? "➡️ A → B Flow" : "➡️ سهم تدفق"],
                  ["vs_split", isEn ? "⚡ VS Split" : "⚡ مقارنة VS"],
                  ["mind_hub", isEn ? "🕸️ Mind Map" : "🕸️ خريطة ذهنية"],
                ] as [SceneDiagramMode50, string][]
              ).map(([dm, lbl]) => (
                <button
                  key={dm}
                  type="button"
                  onClick={() =>
                    updateScene({
                      diagramMode: dm,
                      chartMode: dm === "none" ? currentScene.chartMode : "none",
                      diagramLabels:
                        currentScene.diagramLabels ||
                        (dm === "mind_hub"
                          ? isEn ? "Idea, Speed, Quality, Growth" : "الفكرة, سرعة, جودة, نتيجة"
                          : dm === "vs_split"
                          ? isEn ? "Old Way, Smart Way" : "الطريقة القديمة, الحل الذكي"
                          : isEn ? "Start, Result" : "البداية, النتيجة"),
                    })
                  }
                  className={`py-1.5 px-1 rounded-lg text-[10px] font-black border ${
                    (currentScene.diagramMode || "none") === dm
                      ? "bg-violet-400 text-slate-950 border-violet-300"
                      : "bg-black/45 text-white/80 border-white/15"
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
            {currentScene.diagramMode && currentScene.diagramMode !== "none" && (
              <input
                value={currentScene.diagramLabels || ""}
                onChange={(e) => updateScene({ diagramLabels: e.target.value })}
                placeholder={isEn ? "Labels separated by comma: A, B, C" : "الكلمات مفصولة بفاصلة: الفكرة, سرعة, جودة, نتيجة"}
                className="w-full rounded-lg bg-black/55 border border-white/15 px-2.5 py-1.5 text-[11px] text-violet-200"
              />
            )}
          </div>

          {/* Pack 7: Animated Infographic Charts & Timelines */}
          <div className="space-y-1.5 rounded-2xl bg-white/[0.03] border border-white/10 p-2.5">
            <div className="text-[10.5px] font-black text-cyan-200">
              {isEn ? "Animated Infographic / Chart (Optional):" : "رسم بياني / إنفوجرافيك متحرك للمشهد (اختياري):"}
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-1">
              {(
                [
                  ["none", isEn ? "Icon" : "أيقونة"],
                  ["bars", isEn ? "📊 Bars" : "📊 أعمدة"],
                  ["ring", isEn ? "⭕ KPI %" : "⭕ دائرة %"],
                  ["compare", isEn ? "⚖️ Before/After" : "⚖️ قبل/بعد"],
                  ["steps", isEn ? "🪜 3 Steps" : "🪜 3 خطوات"],
                ] as [ChartMode50, string][]
              ).map(([cm, lbl]) => (
                <button
                  key={cm}
                  type="button"
                  onClick={() =>
                    updateScene({
                      chartMode: cm,
                      chartData:
                        currentScene.chartData ||
                        (cm === "ring"
                          ? isEn ? "Goal:90" : "الإنجاز:90"
                          : cm === "steps"
                          ? isEn ? "Plan:30, Build:65, Launch:100" : "تخطيط:30, تنفيذ:65, إطلاق:100"
                          : isEn ? "Before:30, After:92" : "قبل:30, بعد:92"),
                    })
                  }
                  className={`py-1.5 px-1 rounded-lg text-[10px] font-black border ${
                    (currentScene.chartMode || "none") === cm
                      ? "bg-cyan-400 text-slate-950 border-cyan-300"
                      : "bg-black/45 text-white/80 border-white/15"
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
            {currentScene.chartMode && currentScene.chartMode !== "none" && (
              <input
                value={currentScene.chartData || ""}
                onChange={(e) => updateScene({ chartData: e.target.value })}
                placeholder={isEn ? "Format: Label:Value, Label:Value" : "الصيغة: قبل:30, بعد:92"}
                className="w-full rounded-lg bg-black/55 border border-white/15 px-2.5 py-1.5 text-[11px] text-emerald-200"
              />
            )}
          </div>

          <div className="flex justify-between gap-2">
            {project.scenes.length > 1 && (
              <button
                type="button"
                onClick={() => removeScene(safeIdx)}
                className="px-3 py-2 rounded-xl bg-rose-500/20 border border-rose-400/40 text-rose-200 text-xs font-black"
              >
                {isEn ? "Delete Scene" : "حذف المشهد"}
              </button>
            )}
            <button
              type="button"
              onClick={() => startPlaybackFrom(0, 0)}
              className="flex-1 py-2 rounded-xl bg-gradient-to-r from-cyan-400 to-amber-300 text-slate-950 text-xs font-black"
            >
              {isEn ? "Preview Hand-Draw Now →" : "معاينة الرسم باليد الآن ←"}
            </button>
          </div>
        </div>
      )}

      {/* STEP 2: BOARD SURFACE & HAND STYLE */}
      {step === "board" && (
        <div className="space-y-3">
          {/* Pack 4: Human Voiceover Sync & Zero-Music Pen SFX */}
          <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-2.5 space-y-2">
            <div className="flex items-center justify-between gap-2 flex-wrap text-[10.5px]">
              <span className="font-black text-emerald-300">
                🎙️ {isEn ? "Human Voice Sync (Zero Music)" : "مزامنة الصوت البشري (صفر موسيقى)"}
              </span>
              {voiceDuration > 0 && (
                <span className="text-amber-200 font-bold">
                  {isEn ? `Voice: ${voiceDuration.toFixed(1)}s` : `مدة الصوت: ${voiceDuration.toFixed(1)}ث`}
                </span>
              )}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
              <button
                type="button"
                onClick={toggleMicRecord}
                className={`py-1.5 px-2 rounded-xl text-[10.5px] font-black border ${
                  recording
                    ? "bg-rose-500 text-white border-rose-400 animate-pulse"
                    : "bg-emerald-500/20 text-emerald-100 border-emerald-400/40"
                }`}
              >
                {recording ? (isEn ? "⏹ Stop Mic" : "⏹ إيقاف التسجيل") : isEn ? "🎙️ Record Voice" : "🎙️ سجّل صوتك"}
              </button>
              <label className="text-center py-1.5 px-2 rounded-xl bg-indigo-500/20 border border-indigo-400/40 text-indigo-100 text-[10.5px] font-black cursor-pointer">
                📂 {isEn ? "Upload Audio" : "رفع ملف صوت"}
                <input type="file" accept="audio/*" onChange={handleVoiceUpload} className="hidden" />
              </label>
              <button
                type="button"
                onClick={autoSyncFromTextPace}
                className="py-1.5 px-2 rounded-xl bg-amber-400/20 border border-amber-400/40 text-amber-100 text-[10.5px] font-black"
              >
                ⏱️ {isEn ? "Auto-Sync Pace" : "ضبط التوقيت"}
              </button>
              <button
                type="button"
                onClick={() => setPenSfxOn((v) => !v)}
                className={`py-1.5 px-2 rounded-xl text-[10.5px] font-black border ${
                  penSfxOn
                    ? "bg-cyan-500/25 border-cyan-400 text-cyan-100"
                    : "bg-black/40 border-white/15 text-white/60"
                }`}
              >
                {penSfxOn ? (isEn ? "✍️ Pen SFX: ON" : "✍️ صوت القلم: شغال") : isEn ? "✍️ Pen SFX: OFF" : "✍️ صوت القلم: صامت"}
              </button>
            </div>

            {/* Whiteboard ULTRA 6.0 (Pack 2/5): 1-Tap AI Arabic Voiceover Studio */}
            <div className="pt-2 border-t border-white/10 space-y-1.5">
              <div className="text-[10.5px] font-black text-cyan-200">
                ✨ {isEn ? "1-Tap AI Voiceover for All Scenes (Auto-Synced):" : "توليد تعليق صوتي عربي بالذكاء الاصطناعي لكل المشاهد:"}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1">
                {ULTRA_VOICES_60.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setAiVoiceId(v.id)}
                    className={`py-1 px-1.5 rounded-lg text-[10px] font-black border ${
                      aiVoiceId === v.id
                        ? "bg-cyan-400 text-slate-950 border-cyan-300"
                        : "bg-black/45 text-white/80 border-white/15"
                    }`}
                  >
                    {isEn ? v.en : v.ar}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-1 flex-wrap">
                {ULTRA_VOICE_STYLES_60.map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => setAiVoiceStyle(st.id)}
                    className={`px-2 py-1 rounded-lg text-[10px] font-black border ${
                      aiVoiceStyle === st.id
                        ? "bg-amber-400 text-slate-950 border-amber-300"
                        : "bg-black/45 text-white/75 border-white/15"
                    }`}
                  >
                    {isEn ? st.en : st.ar}
                  </button>
                ))}
                <button
                  type="button"
                  disabled={aiVoiceLoading}
                  onClick={handleGenerateAiVoiceover}
                  className="flex-1 min-w-[160px] py-1.5 px-3 rounded-xl bg-gradient-to-r from-emerald-400 to-cyan-300 text-slate-950 text-[10.5px] font-black disabled:opacity-50"
                >
                  {aiVoiceLoading
                    ? `⏳ ${aiVoiceStatus}`
                    : isEn
                    ? "🎙️ Generate Synced AI Voice"
                    : "🎙️ ولّد الصوت وظامن المشاهد"}
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {(Object.keys(BOARD_SURFACES_50) as BoardSurface50[]).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setProject((p) => ({ ...p, surface: k }))}
                className={`py-2.5 px-3 rounded-xl text-xs font-black border ${
                  project.surface === k
                    ? "bg-cyan-400/25 border-cyan-300 text-white"
                    : "bg-white/[0.04] border-white/10 text-white/80"
                }`}
              >
                {isEn ? BOARD_SURFACES_50[k].en : BOARD_SURFACES_50[k].ar}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
            {(
              [
                ["marker_hand", isEn ? "✍️ Marker Hand" : "✍️ يد + ماركر"],
                ["chalk_hand", isEn ? "🖍️ Chalk Hand" : "🖍️ يد + طباشير"],
                ["pen_only", isEn ? "🖊️ Pen Only" : "🖊️ قلم فقط"],
                ["none", isEn ? "✨ No Hand" : "✨ بدون يد"],
              ] as [HandStyle50, string][]
            ).map(([k, label]) => (
              <button
                key={k}
                type="button"
                onClick={() => setProject((p) => ({ ...p, handStyle: k }))}
                className={`py-2 px-2 rounded-xl text-[10.5px] font-black border ${
                  project.handStyle === k
                    ? "bg-amber-400 text-slate-950 border-amber-300"
                    : "bg-white/[0.04] border-white/10 text-white/80"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Pack 2: Ink Color, Stroke Width & Sketch Wobble */}
          <div className="space-y-2 rounded-2xl bg-white/[0.03] border border-white/10 p-2.5">
            <div className="text-[10.5px] font-black text-cyan-200">
              {isEn ? "Ink Color & Stroke Thickness:" : "لون الحبر وسماكة القلم:"}
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-1">
              {(Object.keys(INK_PRESETS_50) as InkPreset50[]).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setProject((p) => ({ ...p, inkPreset: k }))}
                  className={`py-1.5 px-1.5 rounded-lg text-[10px] font-black border ${
                    (project.inkPreset || "auto") === k
                      ? "bg-white text-slate-950 border-white"
                      : "bg-black/45 text-white/80 border-white/15"
                  }`}
                >
                  {isEn ? INK_PRESETS_50[k].en : INK_PRESETS_50[k].ar}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              <div className="flex gap-1">
                {(
                  [
                    ["thin", isEn ? "Thin" : "رفيع"],
                    ["medium", isEn ? "Medium" : "متوسط"],
                    ["bold", isEn ? "Bold" : "سميك"],
                  ] as [StrokeWidth50, string][]
                ).map(([w, lbl]) => (
                  <button
                    key={w}
                    type="button"
                    onClick={() => setProject((p) => ({ ...p, strokeWidth: w }))}
                    className={`flex-1 py-1.5 rounded-lg text-[10px] font-black border ${
                      (project.strokeWidth || "medium") === w
                        ? "bg-cyan-400 text-slate-950 border-cyan-300"
                        : "bg-black/45 text-white/80 border-white/15"
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setProject((p) => ({ ...p, sketchWobble: p.sketchWobble === false }))}
                className={`py-1.5 px-2 rounded-lg text-[10px] font-black border ${
                  project.sketchWobble !== false
                    ? "bg-emerald-500/25 border-emerald-400 text-emerald-100"
                    : "bg-black/45 border-white/15 text-white/70"
                }`}
              >
                {project.sketchWobble !== false
                  ? isEn ? "☑ Natural Sketch Wobble" : "☑ تأثير خط اليد الطبيعي"
                  : isEn ? "☐ Clean Straight Lines" : "☐ خطوط هندسية مستقيمة"}
              </button>
            </div>
          </div>

          {/* Pack 5: Cinematic Camera Motion, Eraser Wipe & Studio Lighting */}
          <div className="space-y-2 rounded-2xl bg-white/[0.03] border border-white/10 p-2.5">
            <div className="text-[10.5px] font-black text-amber-200">
              {isEn ? "Camera Motion & Scene Transition:" : "حركة الكاميرا والانتقال بين المشاهد:"}
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-1">
              {(
                [
                  ["zoom_in", isEn ? "🔍 Zoom In" : "🔍 تقريب"],
                  ["zoom_out", isEn ? "🔎 Zoom Out" : "🔎 تبعيد"],
                  ["pan_left", isEn ? "⬅️ Pan Left" : "⬅️ سحب يسار"],
                  ["pan_right", isEn ? "➡️ Pan Right" : "➡️ سحب يمين"],
                  ["static", isEn ? "📌 Static" : "📌 ثابت"],
                ] as [CameraMode50, string][]
              ).map(([cId, lbl]) => (
                <button
                  key={cId}
                  type="button"
                  onClick={() => setProject((p) => ({ ...p, cameraMode: cId }))}
                  className={`py-1.5 px-1 rounded-lg text-[10px] font-black border ${
                    (project.cameraMode || "zoom_in") === cId
                      ? "bg-amber-400 text-slate-950 border-amber-300"
                      : "bg-black/45 text-white/80 border-white/15"
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1">
              {(
                [
                  ["eraser_wipe", isEn ? "🧽 Eraser Wipe" : "🧽 مسح بالبشورة"],
                  ["slide_pan", isEn ? "🎞️ Slide Pan" : "🎞️ انزلاق كاميرا"],
                  ["fade_clean", isEn ? "✨ Clean Fade" : "✨ تلاشي ناعم"],
                  ["none", isEn ? "⚡ Cut" : "⚡ قطع مباشر"],
                ] as [TransitionMode50, string][]
              ).map(([tId, lbl]) => (
                <button
                  key={tId}
                  type="button"
                  onClick={() => setProject((p) => ({ ...p, transitionMode: tId }))}
                  className={`py-1.5 px-1.5 rounded-lg text-[10px] font-black border ${
                    (project.transitionMode || "eraser_wipe") === tId
                      ? "bg-cyan-400 text-slate-950 border-cyan-300"
                      : "bg-black/45 text-white/80 border-white/15"
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setProject((p) => ({ ...p, studioLighting: p.studioLighting === false }))}
              className={`w-full py-1.5 rounded-lg text-[10.5px] font-black border ${
                project.studioLighting !== false
                  ? "bg-emerald-500/20 border-emerald-400/50 text-emerald-100"
                  : "bg-black/45 border-white/15 text-white/70"
              }`}
            >
              {project.studioLighting !== false
                ? isEn ? "☑ Studio Board Lighting ON" : "☑ إضاءة استوديو السبورة مفعلة"
                : isEn ? "☐ Flat Lighting" : "☐ إضاءة مسطحة"}
            </button>
            <button
              type="button"
              onClick={() => setProject((p) => ({ ...p, autoVisuals: p.autoVisuals === false }))}
              className={`w-full py-2 px-2.5 rounded-xl text-[10.5px] font-black border transition ${
                project.autoVisuals !== false
                  ? "bg-gradient-to-r from-emerald-500/25 to-cyan-500/20 border-emerald-400/60 text-emerald-100"
                  : "bg-black/45 border-white/15 text-white/75"
              }`}
            >
              {project.autoVisuals !== false
                ? isEn
                  ? "☑ 🧠 Smart Visual Brain 7.0 ON (2 Timed Drawings/Scene from Text)"
                  : "☑ 🧠 العقل البصري الذكي 7.0 مفعل (رسمتان متزامنتان مع الكلام في كل مشهد)"
                : isEn
                ? "☐ 🧠 Smart Visual Brain 7.0 OFF (Single Manual Doodle)"
                : "☐ 🧠 العقل البصري الذكي 7.0 متوقف (أيقونة يدوية واحدة)"}
            </button>
            <button
              type="button"
              onClick={() => setProject((p) => ({ ...p, infiniteBoard: !p.infiniteBoard }))}
              className={`w-full py-2 px-2.5 rounded-xl text-[10.5px] font-black border transition ${
                project.infiniteBoard
                  ? "bg-gradient-to-r from-cyan-400/30 to-amber-400/25 border-cyan-300 text-white"
                  : "bg-black/45 border-white/15 text-white/75"
              }`}
            >
              {project.infiniteBoard
                ? isEn
                  ? "☑ 🌐 Infinite VideoScribe Camera + Finale Zoom-Out ON"
                  : "☑ 🌐 كاميرا السبورة اللانهائية + Zoom Out ختامي (مفعل)"
                : isEn
                ? "☐ 🌐 Enable Infinite VideoScribe Panning & Finale Zoom-Out"
                : "☐ 🌐 تفعيل كاميرا السبورة اللانهائية (سحب VideoScribe + Zoom Out ختامي)"}
            </button>
            <button
              type="button"
              onClick={() => setProject((p) => ({ ...p, avatarLiveExpr: p.avatarLiveExpr === false }))}
              className={`w-full py-1.5 rounded-lg text-[10.5px] font-black border ${
                project.avatarLiveExpr !== false
                  ? "bg-fuchsia-500/20 border-fuchsia-400/50 text-fuchsia-100"
                  : "bg-black/45 border-white/15 text-white/70"
              }`}
            >
              {project.avatarLiveExpr !== false
                ? isEn ? "☑ Avatar Lip-Sync, Blinking & Gestures ON" : "☑ تحريك فم ورمش وإيماءات شخصية المقدّم مفعل"
                : isEn ? "☐ Static Avatar" : "☐ شخصية مقدّم ثابتة"}
            </button>
          </div>

          {/* Pack 6: Arabic Kinetic Typography, Font, Highlighter & Progress Bar */}
          <div className="space-y-2 rounded-2xl bg-white/[0.03] border border-white/10 p-2.5">
            <div className="text-[10.5px] font-black text-emerald-200">
              {isEn ? "Arabic Font, Text Motion & Highlighter:" : "الخط العربي وحركة النص ولون الهايلايتر:"}
            </div>
            <div className="grid grid-cols-3 gap-1">
              {(
                [
                  ["cairo", isEn ? "Cairo Bold" : "خط القاهرة"],
                  ["amiri", isEn ? "Amiri Serif" : "خط أميري"],
                  ["system", isEn ? "Clean Sans" : "خط عصري"],
                ] as [FontStyle50, string][]
              ).map(([fId, lbl]) => (
                <button
                  key={fId}
                  type="button"
                  onClick={() => setProject((p) => ({ ...p, fontStyle: fId }))}
                  className={`py-1.5 rounded-lg text-[10px] font-black border ${
                    (project.fontStyle || "cairo") === fId
                      ? "bg-emerald-400 text-slate-950 border-emerald-300"
                      : "bg-black/45 text-white/80 border-white/15"
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-3 gap-1">
              {(
                [
                  ["word_pop", isEn ? "⚡ Word Pop" : "⚡ كلمة بكلمة"],
                  ["typewriter", isEn ? "✍️ Typewriter" : "✍️ آلة كاتبة"],
                  ["slide_up", isEn ? "⬆️ Clean Line" : "⬆️ ظهور ناعم"],
                ] as [TextAnim50, string][]
              ).map(([aId, lbl]) => (
                <button
                  key={aId}
                  type="button"
                  onClick={() => setProject((p) => ({ ...p, textAnim: aId }))}
                  className={`py-1.5 rounded-lg text-[10px] font-black border ${
                    (project.textAnim || "word_pop") === aId
                      ? "bg-amber-400 text-slate-950 border-amber-300"
                      : "bg-black/45 text-white/80 border-white/15"
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
            <div className="flex items-center justify-between gap-1.5 flex-wrap">
              <div className="flex gap-1">
                {(["yellow", "green", "pink", "cyan"] as HighlightColor50[]).map((hc) => (
                  <button
                    key={hc}
                    type="button"
                    onClick={() => setProject((p) => ({ ...p, highlightColor: hc }))}
                    className={`px-2 py-1 rounded-lg text-[10px] font-black border ${
                      (project.highlightColor || "yellow") === hc
                        ? "bg-white text-slate-950 border-white"
                        : "bg-black/45 text-white/75 border-white/15"
                    }`}
                  >
                    {hc}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setProject((p) => ({ ...p, showProgressBar: p.showProgressBar === false }))}
                className={`px-2.5 py-1 rounded-lg text-[10px] font-black border ${
                  project.showProgressBar !== false
                    ? "bg-cyan-500/25 border-cyan-400 text-cyan-100"
                    : "bg-black/45 border-white/15 text-white/65"
                }`}
              >
                {project.showProgressBar !== false ? (isEn ? "☑ Progress Bar" : "☑ شريط التقدم") : isEn ? "☐ No Bar" : "☐ بدون شريط"}
              </button>
            </div>
          </div>

          <input
            value={project.brandTag}
            onChange={(e) => setProject((p) => ({ ...p, brandTag: e.target.value }))}
            placeholder={isEn ? "Brand watermark..." : "اسم قناتك / براندك أسفل السبورة..."}
            className="w-full rounded-xl bg-black/55 border border-white/15 px-3 py-2 text-xs text-white"
          />

          <button
            type="button"
            onClick={() => startPlaybackFrom(0, 0)}
            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-cyan-400 to-amber-300 text-slate-950 text-xs font-black"
          >
            {isEn ? "Go to Preview & Export →" : "انتقل للمعاينة والتصدير ←"}
          </button>
        </div>
      )}

      {/* STEP 3: LIVE 60FPS PREVIEW & SNAPSHOT EXPORT */}
      {step === "preview" && (
        <div className="space-y-3">
          <div className="flex justify-center">
            <div
              onClick={() => (isPlaying ? stopPlayback() : startPlaybackFrom(progress >= 0.98 ? 0 : safeIdx, progress >= 0.98 ? 0 : progress))}
              className={`relative cursor-pointer select-none ${
                project.aspect === "9:16" ? "w-full max-w-[290px]" : "w-full max-w-[520px]"
              }`}
            >
              <canvas
                ref={canvasRef}
                width={canvasW}
                height={canvasH}
                className={`w-full rounded-2xl border border-cyan-400/40 shadow-2xl bg-slate-950 ${
                  project.aspect === "9:16" ? "aspect-[9/16]" : "aspect-video"
                }`}
              />
              {/* Live Playback Indicator Badge */}
              <div className="absolute top-2.5 start-2.5 px-2 py-0.5 rounded-full bg-black/70 border border-white/15 text-[10px] font-black text-white pointer-events-none">
                {isPlaying
                  ? isEn
                    ? `🔴 Playing • ${Math.round(progress * 100)}%`
                    : `🔴 شغال • ${Math.round(progress * 100)}%`
                  : isEn
                  ? "⏸ Tap canvas to Play"
                  : "⏸ اضغط للتشغيل"}
              </div>
              {!isPlaying && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="w-14 h-14 rounded-full bg-cyan-400/90 text-slate-950 flex items-center justify-center text-2xl font-black shadow-2xl border-2 border-white">
                    ▶
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Pack 8 (Phases 38–39): Mobile Timeline Editor & Global Scrubber */}
          <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-2.5 space-y-2">
            <div className="flex items-center justify-between text-[10.5px] font-black">
              <span className="text-cyan-200">
                🎬 {formatClock50(globalPlayheadSec)} / {formatClock50(totalDurationSec)}
              </span>
              <span className="text-white/75">
                {isEn
                  ? `Scene ${safeIdx + 1} of ${project.scenes.length}`
                  : `مشهد ${safeIdx + 1} من ${project.scenes.length}`}
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => jumpToScene(safeIdx - 1)}
                  disabled={safeIdx === 0}
                  className="px-2 py-0.5 rounded-lg bg-black/50 border border-white/15 text-white disabled:opacity-35"
                >
                  ⏮
                </button>
                <button
                  type="button"
                  onClick={() => jumpToScene(safeIdx + 1)}
                  disabled={safeIdx >= project.scenes.length - 1}
                  className="px-2 py-0.5 rounded-lg bg-black/50 border border-white/15 text-white disabled:opacity-35"
                >
                  ⏭
                </button>
              </div>
            </div>

            <input
              type="range"
              min={0}
              max={Math.max(1, totalDurationSec)}
              step={0.05}
              value={Math.min(totalDurationSec, globalPlayheadSec)}
              onChange={(e) => scrubGlobalTimeline(Number(e.target.value))}
              className="w-full accent-cyan-400"
            />

            {/* Proportional Tap-to-Jump Scene Track */}
            <div className="flex items-stretch gap-1 overflow-x-auto pb-0.5">
              {timelineSegments.map((seg) => {
                const isAct = seg.index === safeIdx;
                const fillPct = isAct ? Math.round(progress * 100) : seg.index < safeIdx ? 100 : 0;
                return (
                  <button
                    key={seg.id}
                    type="button"
                    onClick={() => jumpToScene(seg.index)}
                    style={{ flexBasis: `${seg.widthPct}%`, minWidth: "74px" }}
                    className={`relative overflow-hidden rounded-xl border px-2 py-1.5 text-start transition ${
                      isAct
                        ? "border-cyan-300 bg-cyan-500/20 text-white"
                        : "border-white/15 bg-black/45 text-white/75"
                    }`}
                  >
                    <div
                      className="absolute inset-y-0 start-0 bg-cyan-400/20 pointer-events-none"
                      style={{ width: `${fillPct}%` }}
                    />
                    <div className="relative flex items-center justify-between gap-1 text-[10px] font-black">
                      <span>
                        #{seg.index + 1} {seg.emoji}
                        {seg.hasChart ? "📊" : ""}
                      </span>
                      <span className="text-amber-200">{seg.durationSec}s</span>
                    </div>
                    <div className="relative text-[9.5px] text-white/70 truncate mt-0.5">
                      {seg.title}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                if (isPlaying) {
                  setIsPlaying(false);
                  if (voiceAudioRef.current) {
                    voiceAudioRef.current.pause();
                    voiceAudioRef.current.currentTime = 0;
                  }
                } else {
                  playStartIdxRef.current = 0;
                  playStartProgressRef.current = 0;
                  setActiveSceneIdx(0);
                  setProgress(0);
                  setIsPlaying(true);
                  if (voiceUrl) {
                    if (!voiceAudioRef.current) voiceAudioRef.current = new Audio();
                    voiceAudioRef.current.src = voiceUrl;
                    voiceAudioRef.current.currentTime = 0;
                    voiceAudioRef.current.play().catch(() => {});
                  }
                }
              }}
              className="py-2.5 rounded-xl bg-cyan-400 text-slate-950 text-xs font-black"
            >
              {isPlaying ? (isEn ? "⏹ Stop" : "⏹ إيقاف") : isEn ? "▶ Play All Scenes" : "▶ تشغيل الرسم الحي"}
            </button>
            <button
              type="button"
              onClick={exportScenePng}
              className="py-2.5 rounded-xl bg-amber-400 text-slate-950 text-xs font-black"
            >
              🖼️ {isEn ? "Export Scene PNG (HD)" : "تحميل المشهد PNG (HD)"}
            </button>
          </div>

          {/* Pack 10 (Phases 46–50): Full HD Synced Video Export, Carousel PNG & Project JSON */}
          <div className="rounded-2xl bg-gradient-to-br from-emerald-500/12 via-cyan-500/10 to-indigo-500/12 border border-emerald-400/35 p-3 space-y-2.5">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="text-[11px] font-black text-emerald-200">
                🎬 {isEn ? "Full Video Export (Synced Voice + Pen SFX)" : "تصدير الفيديو الكامل (صوتك + صوت القلم)"}
              </span>
              <div className="flex gap-1">
                {(["720p", "1080p"] as ExportQuality50[]).map((q) => (
                  <button
                    key={q}
                    type="button"
                    disabled={exportingVideo}
                    onClick={() => setExportQuality(q)}
                    className={`px-2 py-0.5 rounded-lg text-[10px] font-black border ${
                      exportQuality === q
                        ? "bg-emerald-400 text-slate-950 border-emerald-300"
                        : "bg-black/45 text-white/75 border-white/15"
                    }`}
                  >
                    {q === "720p" ? (isEn ? "720p Fast" : "720p سريع") : "1080p Full HD"}
                  </button>
                ))}
              </div>
            </div>

            {exportingVideo ? (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[10.5px] font-black text-cyan-200">
                  <span>{exportLabel}</span>
                  <button
                    type="button"
                    onClick={() => {
                      exportCancelRef.current.cancelled = true;
                    }}
                    className="px-2 py-0.5 rounded-lg bg-rose-500/25 border border-rose-400/50 text-rose-200 text-[10px]"
                  >
                    ✕ {isEn ? "Cancel" : "إلغاء"}
                  </button>
                </div>
                <div className="w-full h-2.5 rounded-full bg-black/60 overflow-hidden border border-white/10">
                  <div
                    className="h-full bg-gradient-to-r from-emerald-400 to-cyan-400 transition-all duration-150"
                    style={{ width: `${exportPct}%` }}
                  />
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleExportFullVideo}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-emerald-400 via-cyan-400 to-amber-300 text-slate-950 text-xs font-black shadow-lg"
              >
                ⬇️ {isEn ? `Download Full Video (${exportQuality} WebM)` : `تصدير وتحميل الفيديو كامل (${exportQuality} WebM)`}
              </button>
            )}

            <div className="grid grid-cols-3 gap-1.5">
              <button
                type="button"
                disabled={exportingVideo}
                onClick={handleBatchCarouselPng}
                className="py-1.5 px-1.5 rounded-xl bg-white/[0.06] border border-white/15 text-[10px] font-black text-white/90 disabled:opacity-40"
              >
                🖼️ {isEn ? "All PNGs" : "كل الصور PNG"}
              </button>
              <button
                type="button"
                onClick={() => {
                  downloadProjectJson50(project);
                  flash(isEn ? "Project JSON saved!" : "تم حفظ نسخة المشروع JSON!");
                }}
                className="py-1.5 px-1.5 rounded-xl bg-white/[0.06] border border-white/15 text-[10px] font-black text-white/90"
              >
                💾 {isEn ? "Save JSON" : "حفظ مشروع"}
              </button>
              <label className="text-center py-1.5 px-1.5 rounded-xl bg-white/[0.06] border border-white/15 text-[10px] font-black text-cyan-200 cursor-pointer">
                📂 {isEn ? "Load JSON" : "استيراد مشروع"}
                <input type="file" accept=".json,application/json" onChange={handleImportProjectJson} className="hidden" />
              </label>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
