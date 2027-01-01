"use client";
import React, { useEffect, useRef, useState } from "react";
import {
  WHITEBOARD_BLUEPRINTS_V119,
  buildImperialPublishPackV119,
  shareMediaNativeV119,
  startArabicVoiceDictationV119,
} from "../lib/imperialFiveV119";
import {
  estimateSceneDurationSec50,
  getAudioDurationFromUrl50,
} from "../lib/whiteboardAudio50";
import { convertImageToSketchDataUrl50 } from "../lib/whiteboardAssets50";
import {
  computeTimelineSegments50,
  formatClock50,
  getGlobalTimeFromScene50,
  getTotalDurationSec50,
  locateTimeOnTimeline50,
  reorderScene50,
} from "../lib/whiteboardTimeline50";
import {
  ExportQuality50,
  exportAllScenesCarouselPng50,
  exportWhiteboardVideoWebm50,
} from "../lib/whiteboardExport50";
import {
  ULTRA_VOICES_60,
  ULTRA_VOICE_STYLES_60,
  UltraVoiceId60,
  UltraVoiceStyle60,
  generateAllScenesAiVoiceUltra60,
  detectSilenceSplitDurations22,
} from "../lib/whiteboardVoiceUltra60";
import { preloadRealHandImage90 } from "../lib/whiteboardHandUltra60";
import {
  loadStudioStateIdb14,
  loadVoiceBlobIdb15,
  saveStudioStateIdb14,
  saveVoiceBlobIdb15,
  listSavedProjectsIdb24,
  saveProjectToLibraryIdb24,
  loadProjectFromLibraryIdb24,
  deleteProjectFromLibraryIdb24,
  SavedProjectMeta24,
} from "../lib/whiteboardStorage14";
import { extractVisualBeats70 } from "../lib/whiteboardVisualBrain70";
import {
  AspectMode50,
  BoardSurface50,
  DEFAULT_WB_PROJECT_50,
  WbProject50,
  WbScene50,
  renderWhiteboardFrame50,
} from "../lib/whiteboardEngine50";


const VIRAL_SCRIPTS_23: Array<{ id: string; label: string; text: string }> = [
  { id: "will", label: "🔥 الإرادة", text: "أكبر كذبة صدقناها عن الإرادة\nإنك لازم تكون متحمس عشان تبدأ، الحماس شعور مؤقت\nالإرادة الحقيقية بتبدأ لما تكمل وإنت مكسل\nاكتب خطوة النهاردة في التعليقات كعهد على نفسك" },
  { id: "mkt", label: "💰 مبيعات", text: "ليه إعلانك مش بيجيب مبيعات\nأول 3 ثواني هما اللي بيحددوا المشاهد هيكمل ولا لأ\nاعرض المشكلة بوضوح قبل ما تتكلم عن منتجك\nجرب القاعدة دي في إعلانك الجاي وشوف الفرق" },
  { id: "sleep", label: "😴 النوم", text: "أكبر غلطة بتدمر نومك كل يوم\nالإضاءة الزرقاء من الموبايل بتمنع هرمون النوم\nاقفل الشاشات قبل ما تنام بنص ساعة فقط\nابدأ من الليلة وهتصحى بنشاط مضاعف" },
  { id: "eng", label: "🇺🇸 إنجليزي", text: "ليه بتنسى الكلمات الإنجليزي بسرعة\nالحفظ بالورقة والقلم بيضيع وقتك بدون نتيجة\nاحفظ كل كلمة جوه جملة حقيقية وانطقها بصوت عالي\nاحفظ الفيديو ده وابدأ بـ 5 جمل بس اليوم" },
  { id: "prod", label: "⚡ 80/20", text: "قاعدة الـ 20 في المية اللي بتضاعف شغلك\nمفيش داعي تخلص 10 مهام صغيرة طول اليوم\nركز على أهم مهمتين بيجيبوا 80 في المية من النتيجة\nاكتب أهم مهمة عندك النهاردة وابدأ بيها فوراً" },
  { id: "ai", label: "🤖 ذكاء اصطناعي", text: "هل الذكاء الاصطناعي هياخد شغلك\nالـ AI مش هياخد مكانك لكن اللي بيستخدمه أسرع منك هياخده\nاتعلم تستخدم أداة واحدة ذكية في مجالك كل أسبوع\nخلي التكنولوجيا تشتغل لصالحك من النهاردة" },
  { id: "hab", label: "☀️ الصباح", text: "سر أول ساعة في يومك\nلو بدأت يومك بالموبايل عقلك بيدخل وضع التشتت فوراً\nاشرب مياه وحدد 3 أولويات قبل ما تفتح أي تطبيق\nجربها 7 أيام وهتلاحظ فرق ضخم في تركيزك" },
  { id: "pers", label: "🗣️ إقناع", text: "سر الإقناع الهادئ بدون جدال\nالناس مش بتقتنع بالصوت العالي لكن بتقتنع باللي بيسمعها\nاسأل أسئلة ذكية تخلي الشخص يوصل للفكرة بنفسه\nجرب تسمع أكتر ما تتكلم في حوارك الجاي" },
  { id: "ecom", label: "🛒 تجارة", text: "ليه العميل بيسيب السلة ومش بيشتري\nالتردد بيحصل لما يلاقي مصاريف مخفية أو خطوات معقدة\nوضّح السعر النهائي وميزة الضمان في سطر واحد بسيط\nالتسهيل بيضاعف معدل الشراء فوراً" },
  { id: "study", label: "📚 مذاكرة", text: "أفضل طريقة للمذاكرة بدون ملل\nذاكر 25 دقيقة بتركيز كامل بدون أي موبايل\nخد 5 دقايق راحة تقوم تتحرك فيها بعيد عن المكتب\n4 جلسات بالطريقة دي تعادل يوم مذاكرة مشتت" },
  { id: "story", label: "🌟 قصة نجاح", text: "كل بداية كبيرة كانت خطوة صغيرة\nمحدش وصل للقمة وهو مستني اللحظة المثالية\nالمهم تستمر حتى لو خطواتك بطيئة في الأول\nكمل النهاردة ونسختك القادمة هتشكرك" },
  { id: "start", label: "🚀 ابدأ الآن", text: "أكتر قرار بيأخر نجاحك\nالتأجيل بحجة إنك لسه مش جاهز مية في المية\nالتعلم الحقيقي بيحصل وإنت شغال مش وإنت بتتفرج\nخد أول خطوة بسيطة دلوقتي حالاً" },
  { id: "health", label: "🥗 صحة وطاقة", text: "ليه بتصحى تعبان كل يوم؟\nقلة المية أول ما تصحى بتقلل تركيزك النص\nاشرب كوبايتين مية وامشي عشر دقايق في الشمس\nهتحس بفرق واضح في طاقتك خلال أسبوع" },
  { id: "finance", label: "💰 ادخار ذكي", text: "قاعدة بسيطة تحفظ فلوسك\nلو بتستنى آخر الشهر عشان تحوش عمرك ما هتحوش\nاقسم دخلك أول ما يوصلك وخلي الادخار أوتوماتيك\nالقليل المستمر بيصنع أمان مالي حقيقي" },
  { id: "sales", label: "🤝 إغلاق البيع", text: "ليه العميل بيقولك هفكر؟\nالسبب مش السعر زي ما إنت فاكر\nالعميل لسه مش شايف القيمة الواضحة للنتيجة\nاسأله عن مشكلته الأول وبعدين اعرض الحل" },
  { id: "quran", label: "🕌 تأمل قصير", text: "رسالة طمأنينة لقلبك النهارده\nربنا مابيضيعش تعب حد بيسعى بإخلاص\nكل تأخير وراه حكمة إنت لسه ما شوفتهاش\nاطمئن وكمّل سعيك بيقين" },
  { id: "parent", label: "👨‍👩‍👧 تربية هادية", text: "كلمة واحدة بتبني ثقة ابنك\nالنقد المستمر بيقتل المبادرة والخوف بيكبر\nامدح المحاولة والمجهود مش بس النتيجة النهائية\nالطفل اللي بيتشجع بيبدع دايماً" },
  { id: "focus", label: "🎯 علاج التشتت", text: "إزاي تشتغل ساعة بتركيز كامل؟\nالموبايل جنبك بيقطع تركيزك كل عشر دقايق\nاقفل الإشعارات وحط تايمر خمسة وعشرين دقيقة\nهتنجز في ساعة اللي كنت بتعمله في يوم" },
  { id: "cv", label: "📄 مقابلة عمل", text: "غلطتين بيضيعوا الإنترفيو\nالكلام العام بدون أرقام أو نتائج حقيقية\nركز على المشاكل اللي حليتها والفرق اللي عملته\nالثقة والوضوح هما سر القبول" },
  { id: "phone", label: "📱 موبايلك استثمار", text: "حول موبايلك لأداة دخل\nبدل ما تضيع أربع ساعات سكرول يومياً\nاتعلم مهارة واحدة وطبقها في مشروع صغير\nالوقت هو أغلى رأس مال معاك" },
  { id: "freelance", label: "🌍 عمل حر", text: "أول خطوة للعمل الحر\nمتتعلمش عشر مهارات في نفس الوقت\nاختار مهارة مطلوبة واعمل بيها تلات نماذج شغل\nاعرضهم بوضوح وهيجيلك أول عميل" },
  { id: "brand", label: "⭐ براند شخصي", text: "ليه البراند الشخصي أهم من الإعلانات؟\nالناس بتثق في الأشخاص مش في الشعارات\nشارك خبرتك اليومية وتجاربك الحقيقية بانتظام\nمع الوقت العملاء هما اللي هيطلبوك" },
  { id: "books", label: "📚 ملخص كتاب", text: "فكرة من أهم كتب تطوير الذات\nتغيير واحد في المية يومياً بيعمل نتيجة ضخمة\nركز على تحسين النظام اليومي مش الأهداف البعيدة\nالاستمرارية بتغلب الحماس المؤقت" },
  { id: "ramadan", label: "🌙 عادة روحانية", text: "أبسط عادة بتغير يومك\nدقيقتين ذكر وهدوء قبل ما تمسك موبايلك الصبح\nبداية اليوم الهادئة بتديك بركة وتركيز طول اليوم\nجرّبها بكرة الصبح وشوف الفرق" },
];

const STORAGE_KEY = "wamda_wb_signature_v10";

type StudioStep = "script" | "preview";
type SignatureArtStyle = "whiteboard" | "kraft" | "storybook" | "pixar3d" | "comic" | "chalkboard";

const SIGNATURE_STYLES: Array<{
  id: SignatureArtStyle;
  surface: BoardSurface50;
  ar: string;
  en: string;
  subAr: string;
}> = [
  { id: "whiteboard", surface: "whiteboard", ar: "✍️ سبورة بيضاء", en: "✍️ Whiteboard", subAr: "حبر أسود + يد حقيقية" },
  { id: "pixar3d", surface: "whiteboard", ar: "🧊 كرتون 3D بيكسار", en: "🧊 Pixar 3D Art", subAr: "شخصيات 3D جذابة جداً" },
  { id: "storybook", surface: "whiteboard", ar: "🎨 رسم قصصي ملون", en: "🎨 Storybook Art", subAr: "رسومات ألوان مائية" },
  { id: "kraft", surface: "kraft", ar: "📜 ورق كرافت", en: "📜 Vintage Kraft", subAr: "ستايل قصصي كلاسيك" },
  { id: "comic", surface: "whiteboard", ar: "📰 كوميكس حبر", en: "📰 Graphic Comic", subAr: "ستايل روايات مصورة" },
  { id: "chalkboard", surface: "chalkboard", ar: "⬛ سبورة سوداء", en: "⬛ Chalkboard", subAr: "تباين عالي وفخم" },
];

export default function WhiteboardAnimationStudio({
  isEn = false,
}: {
  isEn?: boolean;
  adLang?: string;
}) {
  const [step, setStep] = useState<StudioStep>("script");
  const [project, setProject] = useState<WbProject50>({
    ...DEFAULT_WB_PROJECT_50,
    surface: "whiteboard",
    handStyle: "marker_hand",
    transitionMode: "fade_clean",
    cameraMode: "zoom_in",
    textAnim: "typewriter",
    infiniteBoard: false,
  });
  const [artStyle, setArtStyle] = useState<SignatureArtStyle>("whiteboard");
  const [characterLock, setCharacterLock] = useState("");
  const [idbLoaded, setIdbLoaded] = useState(false);
  const [fullScript, setFullScript] = useState("");
  const [aiIdea, setAiIdea] = useState("");
  const [ideaLoading, setIdeaLoading] = useState(false);

  const [aiVoiceId, setAiVoiceId] = useState<UltraVoiceId60>("Charon");
  const [aiVoiceStyle, setAiVoiceStyle] = useState<UltraVoiceStyle60>("storyteller");
  const [sceneArtPrompts, setSceneArtPrompts] = useState<Record<string, string>>({});
  const [voiceUrl, setVoiceUrl] = useState<string | null>(null);
  const [recording, setRecording] = useState(false);

  const [activeSceneIdx, setActiveSceneIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0.85);
  const [toast, setToast] = useState("");
  const [dictatingV119, setDictatingV119] = useState(false);
  const stopDictationRefV119 = useRef<(() => void) | null>(null);

  const [building, setBuilding] = useState(false);
  const [buildStatus, setBuildStatus] = useState("");
  const [regenIdx, setRegenIdx] = useState<number | null>(null);
  const [voiceSyncing, setVoiceSyncing] = useState(false);
  const [fillingArt, setFillingArt] = useState(false);
  const [previewingVoice, setPreviewingVoice] = useState(false);
  const [viralTemplate, setViralTemplate] = useState<"polaroid" | "quote" | "myth_fact" | "timeline" | "data_insight">("polaroid");
  const [savedProjects, setSavedProjects] = useState<SavedProjectMeta24[]>([]);
  const [showLibrary, setShowLibrary] = useState(false);
  const [mascotStyle, setMascotStyle] = useState<"casual" | "doctor" | "teacher" | "founder">("casual");
  const [captionStyle, setCaptionStyle] = useState<"classic" | "neon" | "minimal">("classic");
  const [captionSize, setCaptionSize] = useState<"sm" | "md" | "lg">("md");
  const [sceneTransition, setSceneTransition] = useState<"fade" | "slide" | "zoom">("fade");
  const [paletteId, setPaletteId] = useState<"classic" | "neon_night" | "royal_gold" | "medical_calm">("classic");
  const [voiceSpeed, setVoiceSpeed] = useState<number>(1.0);
  const [bgPattern, setBgPattern] = useState<"grid" | "dots" | "clean">("grid");
  const [activeVoiceEngine, setActiveVoiceEngine] = useState<string>("");
  const [activeVoiceDebug, setActiveVoiceDebug] = useState<string>("");
  const [customVoiceLocked, setCustomVoiceLocked] = useState<boolean>(false);
  const [customVoiceDurSec, setCustomVoiceDurSec] = useState<number>(0);
  const [syncOffsetSec, setSyncOffsetSec] = useState<number>(0.25);
  const syncOffsetRef = useRef<number>(0.25);
  syncOffsetRef.current = syncOffsetSec;
  const customVoiceAudioBufRef = useRef<{ samples: Float32Array; sampleRate: number } | null>(null);

  const [exportQuality, setExportQuality] = useState<ExportQuality50>("720p");
  const [exporting, setExporting] = useState(false);
  const [exportPct, setExportPct] = useState(0);
  const exportCancelRef = useRef({ cancelled: false });

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const voiceAudioRef = useRef<HTMLAudioElement | null>(null);
  const mediaRecRef = useRef<MediaRecorder | null>(null);
  const playStartIdxRef = useRef(0);
  const playStartProgressRef = useRef(0);

  const projectRef = useRef(project);
  projectRef.current = project;
  const voiceUrlRef = useRef<string | null>(null);
  voiceUrlRef.current = voiceUrl;

  const flash = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3200);
  };

  // Preload photorealistic human hand PNG + load unlimited IndexedDB studio state (Fix #6)
  useEffect(() => {
    preloadRealHandImage90();
    let mounted = true;
    loadStudioStateIdb14<{
      project?: WbProject50;
      fullScript?: string;
      artStyle?: SignatureArtStyle;
      characterLock?: string;
    }>().then((parsed) => {
      if (!mounted) return;
      if (parsed?.project?.scenes?.length) {
        setProject({
          ...parsed.project,
          artStyle: parsed.artStyle || parsed.project.artStyle || "whiteboard",
        });
      }
      if (typeof parsed?.fullScript === "string") setFullScript(parsed.fullScript);
      if (parsed?.artStyle) setArtStyle(parsed.artStyle);
      if (typeof parsed?.characterLock === "string") setCharacterLock(parsed.characterLock);
      setIdbLoaded(true);
    });
    loadVoiceBlobIdb15().then((savedBlob) => {
      if (!mounted || !savedBlob) return;
      const restoredUrl = URL.createObjectURL(savedBlob);
      setVoiceUrl(restoredUrl);
      voiceUrlRef.current = restoredUrl;
    });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!idbLoaded) return;
    saveStudioStateIdb14({ project, fullScript, artStyle, characterLock });
  }, [idbLoaded, project, fullScript, artStyle, characterLock]);

  const safeIdx = Math.min(activeSceneIdx, Math.max(0, project.scenes.length - 1));
  const totalDurationSec = getTotalDurationSec50(project.scenes);
  const timelineSegments = computeTimelineSegments50(project.scenes);
  const globalPlayheadSec = getGlobalTimeFromScene50(project.scenes, safeIdx, progress);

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

  const fetchSceneIllustration = async (promptText: string, style: SignatureArtStyle): Promise<string | null> => {
    const attempts = [promptText, promptText.split(/[،,.]/)[0].trim().slice(0, 70) || promptText];
    for (let a = 0; a < attempts.length; a++) {
      try {
        const res = await fetch("/api/whiteboard-art", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ prompt: attempts[a], artStyle: style, characterLock: characterLock.trim() }),
        });
        const data = await res.json();
        if (res.ok && data?.ok && data?.dataUrl) {
          return await prepareLineArtDataUrl(data.dataUrl, Boolean(data.needsSketchFilter));
        }
      } catch {
        // retry once with simplified prompt
      }
    }
    // v33.0 Client-Side Direct Fallback: bypasses Vercel datacenter IP rate-limits!
    try {
      const cleanP = promptText.slice(0, 90).replace(/[^a-zA-Z0-9\u0600-\u06FF\s,.-]/g, " ").trim();
      const styleHint =
        style === "pixar3d"
          ? "pixar 3d render white background no text"
          : style === "storybook"
          ? "watercolor illustration white background no text"
          : "minimalist black ink line art white background no text";
      const directUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(`${cleanP}, ${styleHint}`)}?width=512&height=512&model=turbo&nologo=true&seed=${Math.floor(Math.random() * 999999)}`;
      const r = await fetch(directUrl);
      if (r.ok) {
        const blob = await r.blob();
        if (blob.size > 1500) {
          const dataUrl = await new Promise<string>((resolve, reject) => {
            const rd = new FileReader();
            rd.onload = () => resolve(String(rd.result || ""));
            rd.onerror = () => reject(new Error("read_fail"));
            rd.readAsDataURL(blob);
          });
          if (dataUrl.startsWith("data:image/")) {
            return await prepareLineArtDataUrl(dataUrl, false);
          }
        }
      }
    } catch {
      // direct fallback blocked or offline
    }
    return null;
  };

  // Optional 1-line AI Idea -> Writes a clean full script directly into the Script Box!
  const handleWriteScriptFromIdea = async () => {
    const q = aiIdea.trim();
    if (!q || ideaLoading) {
      if (!q) flash(isEn ? "Type a short idea first!" : "اكتب فكرة قصيرة الأول!");
      return;
    }
    setIdeaLoading(true);
    try {
      const res = await fetch("/api/whiteboard-script", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic: q, tone: "story", sceneCount: 5, aspect: project.aspect, lang: isEn ? "en" : "ar" }),
      });
      const data = await res.json();
      if (res.ok && Array.isArray(data?.scenes) && data.scenes.length > 0) {
        const scriptLines = (data.scenes as WbScene50[])
          .map((s) => `${s.title}${s.subtitle ? " - " + s.subtitle : ""}`.trim())
          .join("\n");
        setFullScript(scriptLines);
        flash(isEn ? "Script drafted! Review or tap Create Video." : "تم كتابة الاسكربت! راجعه واضغط اصنع الفيديو.");
      } else {
        flash(isEn ? "Could not draft script right now" : "تعذر كتابة الاسكربت حالياً");
      }
    } catch {
      flash(isEn ? "Network error" : "خطأ في الاتصال");
    } finally {
      setIdeaLoading(false);
    }
  };

  // HERO ACTION: Full Script -> Split Scenes + AI Illustrations + Master-Synced Voiceover -> Auto-Play!
  const handleCreateFullVideo = async () => {
    const raw = fullScript.trim();
    if (!raw || building) {
      if (!raw) flash(isEn ? "Write or paste your script first!" : "اكتب أو الصق الاسكربت بتاعك الأول!");
      return;
    }
    setIsPlaying(false);
    setBuilding(true);
    setBuildStatus(isEn ? "1/3 Splitting script into scenes..." : "1/3 جاري تقسيم الاسكربت لمشاهد...");

    try {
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
      // v16.0: Auto-split long paragraphs (>18 words) into punchy 5–8s scenes so video never stalls!
      const expandedChunks: string[] = [];
      for (const ch of chunks) {
        const wds = ch.split(/\s+/).filter(Boolean);
        if (wds.length <= 18) {
          expandedChunks.push(ch);
        } else {
          const subParts = ch
            .split(/(?<=[.!؟?؛])\s+|\s*[،,]\s*(?=.{18,})/)
            .map((s) => s.trim())
            .filter((s) => s.length > 2);
          if (subParts.length > 1) {
            expandedChunks.push(...subParts);
          } else {
            for (let k = 0; k < wds.length; k += 14) {
              expandedChunks.push(wds.slice(k, k + 14).join(" "));
            }
          }
        }
      }
      chunks = expandedChunks.length > 0 ? expandedChunks : [raw];
      chunks = chunks.slice(0, 14);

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
          id: `sc_${Date.now()}_${i}`,
          title,
          subtitle,
          highlightWord: "",
          doodle: "bulb",
          layoutMode: "classic",
          durationSec: estimateSceneDurationSec50(title, subtitle),
        };
      });

      // Fix #5: 3x Faster Parallel Batch AI Illustration Generation (batches of 3!)
      const illustratedScenes: WbScene50[] = [...baseScenes];
      let artOk = 0;
      let doneArt = 0;
      const ART_BATCH = 3;
      for (let start = 0; start < illustratedScenes.length; start += ART_BATCH) {
        const batch = illustratedScenes.slice(start, start + ART_BATCH);
        setBuildStatus(
          isEn
            ? `2/3 Drawing AI scenes ${start + 1}-${Math.min(illustratedScenes.length, start + ART_BATCH)} of ${illustratedScenes.length}...`
            : `2/3 جاري رسم مشاهد ${start + 1}–${Math.min(illustratedScenes.length, start + ART_BATCH)} من ${illustratedScenes.length} بالتوازي (أسرع 3x)...`
        );
        await Promise.all(
          batch.map(async (sc, offset) => {
            const idx = start + offset;
            const beats = extractVisualBeats70(sc.title, sc.subtitle);
            const promptQ = beats.beat1?.enPrompt || `${sc.title} ${sc.subtitle}`.slice(0, 100);
            const [imgUrl, second] = await Promise.all([
              fetchSceneIllustration(promptQ, artStyle),
              beats.beat2 && beats.beat2.id !== beats.beat1?.id
                ? fetchSceneIllustration(beats.beat2.enPrompt, artStyle)
                : Promise.resolve(null),
            ]);
            if (imgUrl) {
              illustratedScenes[idx] = {
                ...sc,
                sketchDataUrl: imgUrl,
                sketchDataUrl2: second || undefined,
              };
              artOk++;
            }
            doneArt++;
            setBuildStatus(
              isEn
                ? `2/3 Illustrated ${doneArt}/${illustratedScenes.length} scenes...`
                : `2/3 تم رسم ${doneArt} من ${illustratedScenes.length} مشاهد...`
            );
          })
        );
      }

      let finalScenes = illustratedScenes;
      let nextVoiceUrl: string | null = voiceUrlRef.current || voiceUrl;

      if (customVoiceLocked && nextVoiceUrl) {
        // v36.0: Preserve user's uploaded/recorded human voiceover and sync scene durations by text weight!
        setBuildStatus(isEn ? "3/3 Syncing your uploaded voiceover..." : "3/3 جاري مزامنة صوتك المرفوع مع المشاهد...");
        const totalDur = customVoiceDurSec > 1 ? customVoiceDurSec : illustratedScenes.length * 4;
        const weights = illustratedScenes.map((sc) => {
          const t = `${sc.title || ""} ${sc.subtitle || ""}`.trim();
          const pauses = (t.match(/[،,.!؟?؛]/g) || []).length * 4;
          return Math.max(4, t.length + pauses);
        });
        let exactDurs: number[];
        if (customVoiceAudioBufRef.current) {
          exactDurs = detectSilenceSplitDurations22(
            customVoiceAudioBufRef.current.samples,
            customVoiceAudioBufRef.current.sampleRate,
            weights
          );
        } else {
          const totalW = weights.reduce((a, b) => a + b, 0) || 1;
          exactDurs = weights.map((w) => Math.max(0.7, Math.round(((w / totalW) * totalDur) * 100) / 100));
        }
        finalScenes = illustratedScenes.map((sc, idx) => ({
          ...sc,
          durationSec: exactDurs[idx] || sc.durationSec,
        }));
      } else {
        setBuildStatus(isEn ? "3/3 Recording synced voiceover..." : "3/3 جاري تسجيل الصوت ومزامنة المشاهد...");
        try {
          const { masterUrl, masterBlob, sceneDurations, engineName } = await generateAllScenesAiVoiceUltra60(
            illustratedScenes,
            aiVoiceId,
            aiVoiceStyle,
            (idx, total) => {
              setBuildStatus(isEn ? `3/3 Voice scene ${idx}/${total}...` : `3/3 صوت مشهد ${idx} من ${total}...`);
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
          if (engineName) setActiveVoiceEngine(engineName);
          saveVoiceBlobIdb15(masterBlob).catch(() => {});
          finalScenes = illustratedScenes.map((sc, idx) => ({
            ...sc,
            durationSec: sceneDurations[idx] || sc.durationSec,
          }));
        } catch {
          // Keep estimated durations if voice API is busy
        }
      }

      const styleObj = SIGNATURE_STYLES.find((s) => s.id === artStyle) || SIGNATURE_STYLES[0];
      setProject((prev) => ({
        ...prev,
        surface: styleObj.surface,
        artStyle,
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
        voiceAudioRef.current.playbackRate = voiceSpeed;
        voiceAudioRef.current.preservesPitch = true;
        voiceAudioRef.current.play().catch(() => {});
      }

      flash(
        artOk > 0
          ? isEn
            ? `Video ready (${finalScenes.length} scenes, ${artOk} AI illustrations)!`
            : `الفيديو جاهز (${finalScenes.length} مشاهد و ${artOk} رسمة AI متزامنة مع الصوت)!`
          : isEn
          ? `Scenes & voice ready (AI illustrations unavailable right now).`
          : `المشاهد والصوت جاهزين (تعذر تحميل صور AI حالياً — تأكد من مفتاح Gemini API).`
      );
    } finally {
      setBuilding(false);
      setBuildStatus("");
    }
  };

  const handleRegenerateSceneArt = async (idx: number) => {
    const sc = project.scenes[idx];
    if (!sc || regenIdx !== null) return;
    setRegenIdx(idx);
    try {
      const customQ = (sceneArtPrompts[sc.id] || "").trim();
      const beats = extractVisualBeats70(sc.title, sc.subtitle);
      const q = customQ || beats.beat1?.enPrompt || `${sc.title} ${sc.subtitle}`.slice(0, 100);
      const imgUrl = await fetchSceneIllustration(q, artStyle);
      if (imgUrl) {
        setProject((prev) => ({
          ...prev,
          scenes: prev.scenes.map((item, i) => (i === idx ? { ...item, sketchDataUrl: imgUrl } : item)),
        }));
        flash(isEn ? `Scene ${idx + 1} illustration updated!` : `تم تحديث رسمة مشهد ${idx + 1}!`);
      } else {
        flash(isEn ? "Could not generate image right now" : "تعذر توليد رسمة جديدة حالياً");
      }
    } finally {
      setRegenIdx(null);
    }
  };

  // 1-Tap Re-sync Voice Only (without regenerating AI illustrations!)

  // v18.0: 1-Tap Fill Missing AI Illustrations Only (never overwrites existing drawings or voiceover!)
  const handleFillMissingArt = async () => {
    if (fillingArt || building) return;
    const missingIdxs = project.scenes
      .map((sc, idx) => (!sc.sketchDataUrl ? idx : -1))
      .filter((idx) => idx >= 0);
    if (missingIdxs.length === 0) {
      flash(isEn ? "All scenes already have illustrations!" : "كل المشاهد ليها رسومات بالفعل!");
      return;
    }
    setFillingArt(true);
    let added = 0;
    try {
      const nextScenes = [...project.scenes];
      for (let k = 0; k < missingIdxs.length; k++) {
        const idx = missingIdxs[k];
        const sc = nextScenes[idx];
        const beats = extractVisualBeats70(sc.title, sc.subtitle);
        const q = (sceneArtPrompts[sc.id] || "").trim() || beats.beat1?.enPrompt || `${sc.title} ${sc.subtitle}`.slice(0, 100);
        const imgUrl = await fetchSceneIllustration(q, artStyle);
        if (imgUrl) {
          nextScenes[idx] = { ...sc, sketchDataUrl: imgUrl };
          added++;
          // Progressive live save so you see each scene fill in immediately!
          setProject((prev) => ({ ...prev, scenes: [...nextScenes] }));
        }
        if (k < missingIdxs.length - 1) {
          await new Promise((res) => setTimeout(res, 350));
        }
      }
      flash(
        added > 0
          ? isEn
            ? `Added ${added} missing illustration(s)!`
            : `تم رسم ${added} مشهد ناقص بنجاح!`
          : isEn
          ? "Could not generate missing illustrations right now"
          : "تعذر توليد الرسومات الناقصة حالياً — جرّب تاني بعد لحظة"
      );
    } finally {
      setFillingArt(false);
    }
  };


  // v22.0: 1-Tap Live Voice Sample Preview before building the full video
  const handlePreviewVoice = async () => {
    if (previewingVoice) return;
    setPreviewingVoice(true);
    try {
      const sampleText = isEn
        ? "Welcome! Here is a quick preview of this natural voice."
        : "أهلاً بيك! ده نموذج سريع لنبرة الصوت قبل ما نعمل الفيديو الكامل.";
      const res = await fetch("/api/voiceover", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: sampleText, voice: aiVoiceId, style: aiVoiceStyle }),
      });
      if (!res.ok) throw new Error("fail");
      const eng = res.headers.get("X-Voice-Engine") || "studio-tts";
      const dbg = res.headers.get("X-Voice-Debug") || "";
      setActiveVoiceEngine(eng);
      setActiveVoiceDebug(dbg);
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = new Audio(url);
      a.onended = () => URL.revokeObjectURL(url);
      await a.play();
    } catch {
      flash(isEn ? "Could not preview voice right now" : "تعذر تشغيل معاينة الصوت حالياً");
    } finally {
      setPreviewingVoice(false);
    }
  };

  const handleRegenerateVoiceOnly = async () => {
    if (voiceSyncing || building || project.scenes.length === 0) return;
    pausePlayback();
    setVoiceSyncing(true);
    try {
      const { masterUrl, masterBlob, sceneDurations } = await generateAllScenesAiVoiceUltra60(
        project.scenes,
        aiVoiceId,
        aiVoiceStyle
      );
      if (voiceUrl && voiceUrl.startsWith("blob:")) {
        try {
          URL.revokeObjectURL(voiceUrl);
        } catch {
          // ignore
        }
      }
      setVoiceUrl(masterUrl);
      voiceUrlRef.current = masterUrl;
      saveVoiceBlobIdb15(masterBlob).catch(() => {});
      setProject((prev) => ({
        ...prev,
        scenes: prev.scenes.map((sc, idx) => ({
          ...sc,
          durationSec: sceneDurations[idx] || sc.durationSec,
        })),
      }));
      flash(isEn ? "Voice re-synced to scenes (illustrations kept)!" : "تم تحديث ومزامنة الصوت مع المشاهد (بدون مساس بالرسومات)!");
    } catch {
      flash(isEn ? "Could not update voice right now" : "تعذر تحديث الصوت حالياً");
    } finally {
      setVoiceSyncing(false);
    }
  };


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
        voiceUrlRef.current = url;
        setCustomVoiceLocked(true);
        setActiveVoiceEngine("custom-human-audio");
        saveVoiceBlobIdb15(blob).catch(() => {});
        if (dur > 1 && project.scenes.length > 0) {
          const per = Math.max(2, Math.round(dur / project.scenes.length));
          setProject((prev) => ({ ...prev, scenes: prev.scenes.map((s) => ({ ...s, durationSec: per })) }));
        }
        flash(isEn ? "Your voice recording synced!" : "تم تسجيل صوتك ومزامنته مع المشاهد!");
      };
      rec.start();
      mediaRecRef.current = rec;
      setRecording(true);
    } catch {
      flash(isEn ? "Microphone permission denied" : "يرجى السماح بصلاحية الميكروفون");
    }
  };

  const handleUploadScenePhoto = (idx: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || "");
      if (!dataUrl) return;
      setProject((prev) => ({
        ...prev,
        scenes: prev.scenes.map((item, i) => (i === idx ? { ...item, sketchDataUrl: dataUrl } : item)),
      }));
      flash(isEn ? `Photo added to Scene ${idx + 1}!` : `تمت إضافة صورتك لمشهد ${idx + 1}!`);
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handleUploadVoiceAudio = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    const dur = await getAudioDurationFromUrl50(url);
    setVoiceUrl(url);
    voiceUrlRef.current = url;
    saveVoiceBlobIdb15(file).catch(() => {});
    if (dur > 1 && project.scenes.length > 0) {
      const per = Math.max(2, Math.round(dur / project.scenes.length));
      setProject((prev) => ({ ...prev, scenes: prev.scenes.map((s) => ({ ...s, durationSec: per })) }));
    }
    flash(isEn ? "Audio file uploaded & synced!" : "تم رفع ملف الصوت ومزامنته مع المشاهد!");
    e.target.value = "";
  };

  const handleDownloadThumbnail = () => {
    const off = document.createElement("canvas");
    off.width = project.aspect === "9:16" ? 1080 : 1920;
    off.height = project.aspect === "9:16" ? 1920 : 1080;
    const ctx = off.getContext("2d");
    if (!ctx) return;
    renderWhiteboardFrame50(ctx, off.width, off.height, { ...project, handStyle: "none" }, safeIdx, 0.94);
    const a = document.createElement("a");
    a.download = `wamda-thumbnail-scene-${safeIdx + 1}.png`;
    a.href = off.toDataURL("image/png");
    a.click();
    flash(isEn ? "HD Thumbnail PNG downloaded!" : "تم تحميل الصورة المصغّرة HD بنجاح!");
  };

  const handleUploadChannelLogo = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || "");
      if (dataUrl) {
        setProject((p) => ({ ...p, logoDataUrl: dataUrl }));
        flash(isEn ? "Channel logo added!" : "تم رفع لوجو قناتك على الفيديو!");
      }
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handleDownloadSrt = () => {
    const fmtSrt = (sec: number) => {
      const ms = Math.round(sec * 1000);
      const h = Math.floor(ms / 3600000);
      const m = Math.floor((ms % 3600000) / 60000);
      const s = Math.floor((ms % 60000) / 1000);
      const r = ms % 1000;
      return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")},${String(r).padStart(3, "0")}`;
    };
    const segs = computeTimelineSegments50(project.scenes);
    const srt = project.scenes
      .map((sc, idx) => {
        const seg = segs[idx];
        const text = `${sc.title}${sc.subtitle ? "\n" + sc.subtitle : ""}`.trim();
        return `${idx + 1}\n${fmtSrt(seg?.startSec || 0)} --> ${fmtSrt(seg?.endSec || 4)}\n${text}`;
      })
      .join("\n\n");
    const blob = new Blob([srt], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.download = "wamda-subtitles.srt";
    a.href = url;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 3000);
    flash(isEn ? "Synced SRT subtitles downloaded!" : "تم تحميل ملف الترجمة المتزامن SRT!");
  };

  // Static frame render when paused
  useEffect(() => {
    if (isPlaying || step !== "preview") return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    try {
      renderWhiteboardFrame50(ctx, canvas.width, canvas.height, project, safeIdx, progress);
    } catch {
      // resilient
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
      voiceAudioRef.current.playbackRate = voiceSpeed;
      voiceAudioRef.current.preservesPitch = true;
      voiceAudioRef.current.play().catch(() => {});
    }
  };

  const pausePlayback = () => {
    setIsPlaying(false);
    if (voiceAudioRef.current) voiceAudioRef.current.pause();
  };

  // Master Audio-Clock 60fps Playback Loop (0ms drift between voice & picture!)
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

    const loop = () => {
      if (!running) return;
      const liveProj = projectRef.current;
      const now = Date.now();
      const audio = voiceAudioRef.current;
      const audioMaster = Boolean(
        voiceUrlRef.current && audio && !audio.paused && audio.readyState >= 2 && Number.isFinite(audio.currentTime)
      );

      let p = 0;
      let finished = false;

      if (audioMaster && audio) {
        const loc = locateTimeOnTimeline50(liveProj.scenes, Math.max(0, audio.currentTime + syncOffsetRef.current));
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
            setActiveSceneIdx(curIdx);
          } else {
            finished = true;
          }
        }
      }

      try {
        renderWhiteboardFrame50(ctx, canvas.width, canvas.height, liveProj, curIdx, p);
      } catch {
        // keep loop alive
      }

      if (now - lastUiSync > 55 || finished) {
        lastUiSync = now;
        setActiveSceneIdx(curIdx);
        setProgress(p);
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

  const handleExportVideo = async () => {
    if (exporting) return;
    pausePlayback();
    setExporting(true);
    setExportPct(0);
    exportCancelRef.current.cancelled = false;
    try {
      const { blob, filename } = await exportWhiteboardVideoWebm50({
        project,
        quality: exportQuality,
        voiceUrl: voiceUrlRef.current || voiceUrl,
        penSfxOn: false,
        syncOffsetSec: syncOffsetRef.current,
        cancelRef: exportCancelRef.current,
        onProgress: (pct) => setExportPct(pct),
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.download = filename;
      a.href = url;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      flash(isEn ? `HD Video downloaded (${exportQuality})!` : `تم تحميل الفيديو بنجاح (${exportQuality})!`);
    } catch (err) {
      if (err instanceof Error && err.message === "CANCELLED") {
        flash(isEn ? "Video export cancelled." : "تم إلغاء تحميل الفيديو.");
      } else {
        flash(isEn ? "Video export failed on this browser" : "تعذر تصدير الفيديو على هذا المتصفح");
      }
    } finally {
      setExporting(false);
      setExportPct(0);
    }
  };

  // v24.0 Mega-Pack 3: Multi-Project Library + JSON Backup/Restore
  useEffect(() => {
    listSavedProjectsIdb24().then(setSavedProjects).catch(() => {});
  }, []);

  const handleSaveToLibrary = async () => {
    const firstTitle = project.scenes?.[0]?.title?.trim() || (isEn ? "Untitled Project" : "مشروع ومضة جديد");
    const id = `wb_${Date.now()}`;
    const updated = await saveProjectToLibraryIdb24(
      id,
      firstTitle,
      { project, fullScript, characterLock, viralTemplate, mascotStyle },
      {
        sceneCount: project.scenes.length,
        viralTemplate,
        mascotStyle,
      }
    );
    setSavedProjects(updated);
    flash(isEn ? "💾 Saved to your project library!" : "💾 اتحفظ المشروع في مكتبتك!");
  };

  const handleLoadFromLibrary = async (id: string) => {
    const loaded = await loadProjectFromLibraryIdb24<{
      project?: WbProject50;
      fullScript?: string;
      characterLock?: string;
      viralTemplate?: "polaroid" | "quote" | "myth_fact" | "timeline" | "data_insight";
      mascotStyle?: "casual" | "doctor" | "teacher" | "founder";
    }>(id);
    if (!loaded?.project) return;
    setProject(loaded.project);
    if (typeof loaded.fullScript === "string") setFullScript(loaded.fullScript);
    if (typeof loaded.characterLock === "string") setCharacterLock(loaded.characterLock);
    if (loaded.viralTemplate) setViralTemplate(loaded.viralTemplate);
    if (loaded.mascotStyle) setMascotStyle(loaded.mascotStyle);
    setActiveSceneIdx(0);
    setProgress(0.85);
    setShowLibrary(false);
    flash(isEn ? "✅ Project loaded!" : "✅ تم فتح المشروع بنجاح!");
  };

  const handleDeleteFromLibrary = async (id: string) => {
    const updated = await deleteProjectFromLibraryIdb24(id);
    setSavedProjects(updated);
    flash(isEn ? "🗑️ Removed from library" : "🗑️ تم حذف المشروع من المكتبة");
  };

  const handleExportProjectJson = () => {
    try {
      const payload = JSON.stringify({ version: "24.0", project, fullScript, characterLock, viralTemplate, mascotStyle }, null, 2);
      const blob = new Blob([payload], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `wamda-project-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      flash(isEn ? "⬇️ JSON backup downloaded!" : "⬇️ تم تحميل نسخة احتياطية JSON!");
    } catch {
      flash(isEn ? "Export failed" : "تعذر تصدير النسخة الاحتياطية");
    }
  };

  const handleImportProjectJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || "{}"));
        if (!parsed?.project?.scenes) throw new Error("Invalid");
        setProject(parsed.project);
        if (typeof parsed.fullScript === "string") setFullScript(parsed.fullScript);
        if (typeof parsed.characterLock === "string") setCharacterLock(parsed.characterLock);
        if (parsed.viralTemplate) setViralTemplate(parsed.viralTemplate);
        if (parsed.mascotStyle) setMascotStyle(parsed.mascotStyle);
        setActiveSceneIdx(0);
        setProgress(0.85);
        flash(isEn ? "⬆️ Project restored from JSON!" : "⬆️ تم استيراد المشروع من JSON بنجاح!");
      } catch {
        flash(isEn ? "Invalid JSON backup file" : "ملف النسخة الاحتياطية غير صالح");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  // v25.0 Mega-Pack 4: Export standards-compliant UTF-8 .srt subtitle file
  const handleExportSrt = () => {
    const fmt = (sec: number) => {
      const totalMs = Math.max(0, Math.round(sec * 1000));
      const hh = String(Math.floor(totalMs / 3600000)).padStart(2, "0");
      const mm = String(Math.floor((totalMs % 3600000) / 60000)).padStart(2, "0");
      const ss = String(Math.floor((totalMs % 60000) / 1000)).padStart(2, "0");
      const ms = String(totalMs % 1000).padStart(3, "0");
      return `${hh}:${mm}:${ss},${ms}`;
    };
    let cursor = 0;
    const blocks = project.scenes.map((sc, idx) => {
      const dur = Math.max(1.5, sc.durationSec || 4);
      const start = fmt(cursor);
      cursor += dur;
      const end = fmt(cursor);
      const text = [sc.title, sc.subtitle].filter(Boolean).join("\n").trim() || `Scene ${idx + 1}`;
      return `${idx + 1}\n${start} --> ${end}\n${text}`;
    });
    const blob = new Blob([blocks.join("\n\n") + "\n"], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `wamda-subtitles-${new Date().toISOString().slice(0, 10)}.srt`;
    a.click();
    URL.revokeObjectURL(url);
    flash(isEn ? "📝 .SRT subtitles downloaded!" : "📝 تم تحميل ملف الترجمة .SRT بنجاح!");
  };

  // v26.0 Mega-Pack 5: 1-Tap PNG Cover / Thumbnail Export
  const handleExportThumbnail = () => {
    const cv = canvasRef.current;
    if (!cv) {
      flash(isEn ? "Open Preview first" : "افتح المعاينة أولاً لتحميل الغلاف");
      return;
    }
    try {
      const url = cv.toDataURL("image/png");
      const a = document.createElement("a");
      a.href = url;
      a.download = `wamda-thumbnail-${new Date().toISOString().slice(0, 10)}.png`;
      a.click();
      flash(isEn ? "🖼️ Thumbnail PNG saved!" : "🖼️ تم حفظ صورة الغلاف PNG بنجاح!");
    } catch {
      flash(isEn ? "Could not export thumbnail" : "تعذر حفظ صورة الغلاف");
    }
  };

  // v27.0 Mega-Pack 6: Custom Brand Logo Upload
  const handleUploadBrandLogo = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || "");
      if (!dataUrl.startsWith("data:image/")) return;
      setProject((p) => ({ ...p, logoDataUrl: dataUrl }));
      flash(isEn ? "🖼️ Brand logo updated!" : "🖼️ تم تحديث شعار القناة بنجاح!");
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  // v28.0 Mega-Pack 7: 1-Tap Duplicate Scene & Storyboard TXT Export
  const handleDuplicateScene = (idx: number) => {
    setProject((prev) => {
      const target = prev.scenes[idx];
      if (!target) return prev;
      const copy = {
        ...target,
        id: `sc_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      };
      const nextScenes = [...prev.scenes];
      nextScenes.splice(idx + 1, 0, copy);
      return { ...prev, scenes: nextScenes };
    });
    flash(isEn ? "📋 Scene duplicated!" : "📋 تم تكرار المشهد بنجاح!");
  };

  const handleExportScriptTxt = () => {
    const lines = project.scenes.map(
      (sc, idx) => `--- مشهد ${idx + 1} (${sc.durationSec || 4}ث) ---\n${sc.title || ""}\n${sc.subtitle || ""}`.trim()
    );
    const header = `مشروع: ${project.brandTag || "@WamdaWai"} | عدد المشاهد: ${project.scenes.length}\n\n`;
    const blob = new Blob([header + lines.join("\n\n") + "\n"], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `wamda-script-${new Date().toISOString().slice(0, 10)}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    flash(isEn ? "📄 Script TXT exported!" : "📄 تم تحميل ملف الاسكربت TXT!");
  };

  // v29.0 Mega-Pack 8: Sync live voice playback speed & compute video readiness stats
  useEffect(() => {
    if (voiceAudioRef.current) {
      voiceAudioRef.current.playbackRate = voiceSpeed;
      voiceAudioRef.current.preservesPitch = true;
    }
  }, [voiceSpeed]);

  const totalDurSec29 = Math.round(
    project.scenes.reduce((acc, s) => acc + Math.max(1.5, s.durationSec || 4), 0) / Math.max(0.5, voiceSpeed)
  );
  const totalWords29 = project.scenes
    .map((s) => `${s.title || ""} ${s.subtitle || ""}`)
    .join(" ")
    .split(/\s+/)
    .filter(Boolean).length;
  const illustratedCount29 = project.scenes.filter((s) => Boolean(s.sketchDataUrl)).length;
  const readinessLabel29 =
    illustratedCount29 === project.scenes.length && project.scenes.length > 0 && totalDurSec29 <= 90
      ? isEn ? "Ready!" : "جاهز للريلز ✅"
      : illustratedCount29 < project.scenes.length
      ? isEn ? "Add art" : "كمّل الرسومات"
      : isEn ? "Long (>90s)" : "طويل (+90ث)";

  // v30.0 Golden: 1-Tap Clean New Project Reset (does NOT delete saved library!)
  const handleNewBlankProject = () => {
    setFullScript("");
    setProject((p) => ({
      ...p,
      scenes: [
        {
          id: `sc_${Date.now()}`,
          title: isEn ? "Your Big Hook Here" : "اكتب جملة البداية القوية هنا",
          subtitle: isEn ? "Add 2–3 short lines for a viral Reel" : "أضف سطرين قصيرين لفيديو ريلز احترافي",
          durationSec: 4,
        },
      ],
    }));
    setActiveSceneIdx(0);
    setProgress(0.85);
    flash(isEn ? "✨ Fresh project ready!" : "✨ تم فتح مشروع جديد نظيف!");
  };

  // v36.0: Bulletproof Upload Custom Studio Human Voiceover (WAV/MP3/M4A — locked & immediately playable!)
  const handleUploadCustomVoice = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      pausePlayback();
      const url = URL.createObjectURL(file);
      setVoiceUrl(url);
      voiceUrlRef.current = url;
      setCustomVoiceLocked(true);
      setActiveVoiceEngine("custom-human-audio");
      setActiveVoiceDebug("");
      if (!voiceAudioRef.current) voiceAudioRef.current = new Audio();
      voiceAudioRef.current.src = url;
      voiceAudioRef.current.load();
      await saveVoiceBlobIdb15(file);

      // Decode exact duration reliably (works for Google AI Studio WAV, MP3, M4A, OGG!)
      let dur = 0;
      try {
        const AudioCtxCtor =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (AudioCtxCtor) {
          const ctxA = new AudioCtxCtor();
          const ab = await file.arrayBuffer();
          const decoded = await ctxA.decodeAudioData(ab.slice(0));
          dur = decoded.duration;
          customVoiceAudioBufRef.current = {
            samples: new Float32Array(decoded.getChannelData(0)),
            sampleRate: decoded.sampleRate,
          };
          ctxA.close().catch(() => {});
        }
      } catch {
        // fallback to HTMLAudioElement metadata below
      }

      const applyDur = (totalDur: number) => {
        if (!totalDur || !Number.isFinite(totalDur)) return;
        setCustomVoiceDurSec(totalDur);
        setProject((prev) => {
          if (prev.scenes.length === 0) return prev;
          const weights = prev.scenes.map((sc) => {
            const t = `${sc.title || ""} ${sc.subtitle || ""}`.trim();
            const pauses = (t.match(/[،,.!؟?؛]/g) || []).length * 4;
            return Math.max(4, t.length + pauses);
          });
          let exactDurs: number[];
          if (customVoiceAudioBufRef.current) {
            exactDurs = detectSilenceSplitDurations22(
              customVoiceAudioBufRef.current.samples,
              customVoiceAudioBufRef.current.sampleRate,
              weights
            );
          } else {
            const totalW = weights.reduce((a, b) => a + b, 0) || 1;
            exactDurs = weights.map((w) => Math.max(0.7, Math.round(((w / totalW) * totalDur) * 100) / 100));
          }
          return {
            ...prev,
            scenes: prev.scenes.map((sc, idx) => ({
              ...sc,
              durationSec: exactDurs[idx] || sc.durationSec,
            })),
          };
        });
      };

      if (dur > 0.5) {
        applyDur(dur);
      } else {
        const probe = new Audio(url);
        probe.onloadedmetadata = () => applyDur(probe.duration);
      }

      flash(
        isEn
          ? `🎙️ Custom voice locked (${file.name})! Tap Preview or Create Video.`
          : `🎙️ تم تثبيت صوتك (${Math.round(dur || 0)}ث)! اضغط المعاينة أو اصنع الفيديو.`
      );
    } catch {
      flash(isEn ? "Could not load audio file" : "تعذر قراءة ملف الصوت");
    }
    e.target.value = "";
  };

  // WAMDA V119 IMPERIAL: Voice Dictation + Viral Lesson Publish Pack
  const handleToggleVoiceDictationV119 = () => {
    if (dictatingV119 && stopDictationRefV119.current) {
      stopDictationRefV119.current();
      stopDictationRefV119.current = null;
      setDictatingV119(false);
      return;
    }
    setDictatingV119(true);
    const stop = startArabicVoiceDictationV119({
      lang: isEn ? "en-US" : "ar-EG",
      onTranscript: (txt) => {
        setAiIdea((prev) => (prev ? `${prev} ${txt}` : txt));
        setToast(isEn ? "🎤 Voice captured!" : "🎤 تم تحويل صوتك لفكرة درس فورًا!");
      },
      onEnd: () => {
        setDictatingV119(false);
        stopDictationRefV119.current = null;
      },
      onError: (msg) => {
        setDictatingV119(false);
        setToast(`⚠️ ${msg}`);
      },
    });
    stopDictationRefV119.current = stop;
    if (!stop) setDictatingV119(false);
  };

  const handleShareWhiteboardPackV119 = async () => {
    const pack = buildImperialPublishPackV119({
      studio: "whiteboard",
      topic: aiIdea || fullScript.slice(0, 60) || "شرح مرئي بالسبورة البيضاء",
      brand: "@WamdaWai",
      isEn,
    });
    const res = await shareMediaNativeV119({
      title: pack.titles[0],
      text: pack.fullCopyText,
    });
    setToast(
      res === "shared"
        ? isEn
          ? "📤 Shared Lesson Publish Pack!"
          : "📤 تم فتح المشاركة الفورية لحزمة نشر الدرس!"
        : isEn
        ? "📋 Copied Viral Lesson Publish Pack!"
        : "📋 تم نسخ حزمة النشر الفيروسية للدرس (العناوين + 12 هاشتاج)!"
    );
  };

  const canvasW = project.aspect === "9:16" ? 540 : 960;
  const canvasH = project.aspect === "9:16" ? 960 : 540;

  return (
    <div dir={isEn ? "ltr" : "rtl"} className="rounded-3xl bg-[#090c14] border border-white/15 p-3.5 sm:p-5 space-y-4 shadow-2xl">
      {/* Ultra-Clean Studio Header */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div>
          <span className="inline-block px-2.5 py-0.5 rounded-full bg-gradient-to-r from-emerald-400 to-cyan-300 text-slate-950 text-[10px] font-black tracking-wide">
            WAMDA VIRAL STUDIO • 38.2 🎯
          </span>
          <h2 className="text-base sm:text-lg font-black text-white mt-1">
            {isEn ? "Viral Polaroid & Reels Studio" : "استوديو الفيديوهات الفايرال (بولارويد + كاريوكي)"}
          </h2>
          <p className="text-[11px] text-white/55">
            {isEn ? "Polaroid card • Animated checklist • Mascot & Karaoke captions" : "كارت بولارويد بشريط أصفر • قائمة مهام متحركة • شخصية معبّرة وكاريوكي"}
          </p>
        </div>

        {/* Clean Aspect Ratio Switch */}
        <div className="flex items-center gap-1.5 bg-white/[0.05] p-1 rounded-xl border border-white/10">
          {(["9:16", "16:9"] as AspectMode50[]).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setProject((p) => ({ ...p, aspect: m }))}
              className={`px-3 py-1 rounded-lg text-[11px] font-black transition ${
                project.aspect === m ? "bg-white text-slate-950 shadow" : "text-white/70 hover:text-white"
              }`}
            >
              {m === "9:16" ? (isEn ? "📱 9:16 Reels" : "📱 9:16 ريلز") : isEn ? "📺 16:9 YouTube" : "📺 16:9 يوتيوب"}
            </button>
          ))}
        </div>
      </div>

      {/* WAMDA V119 IMPERIAL: 6 Viral Lesson Blueprints + Voice Mic + Share Pack */}
      <div className="rounded-2xl bg-gradient-to-r from-amber-500/10 via-cyan-500/10 to-emerald-500/10 border border-amber-400/30 p-3 space-y-2.5">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <span className="text-[11px] font-black text-amber-200">
            👑 {isEn ? "Imperial 1-Tap Lesson Blueprints" : "قوالب دروس وشروحات سبورة فاخرة بضغطة واحدة"}
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleToggleVoiceDictationV119}
              className={`px-2.5 py-1 rounded-lg text-[10.5px] font-black border transition ${
                dictatingV119
                  ? "bg-rose-500/30 border-rose-400 text-rose-100 animate-pulse"
                  : "bg-amber-400/15 border-amber-300/40 text-amber-200 hover:bg-amber-400/25"
              }`}
            >
              {dictatingV119 ? "⏹️ إيقاف الإملاء" : "🎤 املِ فكرة الدرس بصوتك"}
            </button>
            <button
              type="button"
              onClick={handleShareWhiteboardPackV119}
              className="px-2.5 py-1 rounded-lg text-[10.5px] font-black bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 hover:bg-emerald-500/30 transition"
            >
              📤 {isEn ? "Publish Pack" : "حزمة النشر + مشاركة"}
            </button>
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
          {WHITEBOARD_BLUEPRINTS_V119.map((bp) => (
            <button
              key={bp.id}
              type="button"
              onClick={() => {
                setAiIdea(bp.prompt);
                setToast(`👑 تم تحميل قالب: ${bp.labelAr} — اضغط «توليد بالذكاء الاصطناعي» الآن!`);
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

      {/* v24.0 Compact Project Library & JSON Backup Bar */}
      <div className="space-y-2">
        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            type="button"
            onClick={handleNewBlankProject}
            className="px-2.5 py-1.5 rounded-xl text-[10.5px] font-black bg-white/[0.06] border border-white/15 text-white/90 hover:bg-white/[0.12] transition"
          >
            ✨ {isEn ? "New" : "مشروع جديد"}
          </button>
          <button
            type="button"
            onClick={handleSaveToLibrary}
            className="px-2.5 py-1.5 rounded-xl text-[10.5px] font-black bg-emerald-500/15 border border-emerald-400/35 text-emerald-200 hover:bg-emerald-500/25 transition"
          >
            💾 {isEn ? "Save" : "حفظ في مكتبتي"}
          </button>
          <button
            type="button"
            onClick={() => setShowLibrary((v) => !v)}
            className="px-2.5 py-1.5 rounded-xl text-[10.5px] font-black bg-white/[0.05] border border-white/15 text-white/85 hover:bg-white/[0.1] transition"
          >
            📚 {isEn ? `Library (${savedProjects.length})` : `مشاريعي (${savedProjects.length})`}
          </button>
          <button
            type="button"
            onClick={handleExportProjectJson}
            className="px-2.5 py-1.5 rounded-xl text-[10.5px] font-black bg-cyan-500/15 border border-cyan-400/30 text-cyan-200 hover:bg-cyan-500/25 transition"
          >
            ⬇️ JSON
          </button>
          <label className="px-2.5 py-1.5 rounded-xl text-[10.5px] font-black bg-white/[0.05] border border-white/15 text-white/85 hover:bg-white/[0.1] transition cursor-pointer">
            ⬆️ {isEn ? "Import" : "استيراد"}
            <input type="file" accept="application/json,.json" className="hidden" onChange={handleImportProjectJson} />
          </label>
        </div>

        {showLibrary && (
          <div className="rounded-2xl bg-white/[0.04] border border-white/15 p-2.5 space-y-1.5 max-h-52 overflow-y-auto">
            {savedProjects.length === 0 ? (
              <div className="text-[11px] text-white/50 text-center py-2">
                {isEn ? "No saved projects yet — tap Save above!" : "لسه مفيش مشاريع محفوظة — اضغط «حفظ في مكتبتي» فوق!"}
              </div>
            ) : (
              savedProjects.map((item) => (
                <div key={item.id} className="flex items-center justify-between gap-2 rounded-xl bg-white/[0.04] px-2.5 py-2 border border-white/10">
                  <button
                    type="button"
                    onClick={() => handleLoadFromLibrary(item.id)}
                    className="flex-1 text-right text-[11px] font-black text-white/90 hover:text-amber-300 truncate"
                  >
                    {item.title}{" "}
                    <span className="text-white/45 font-normal">
                      ({item.sceneCount} {isEn ? "scenes" : "مشاهد"})
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteFromLibrary(item.id)}
                    className="text-[10px] font-black px-2 py-1 rounded-lg bg-red-500/20 text-red-200 hover:bg-red-500/35"
                  >
                    ✕
                  </button>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* 2-Step Minimal Navigation */}
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => {
            pausePlayback();
            setStep("script");
          }}
          className={`py-2.5 rounded-2xl text-xs font-black border transition ${
            step === "script"
              ? "bg-white text-slate-950 border-white shadow-lg"
              : "bg-white/[0.04] text-white/75 border-white/10 hover:bg-white/[0.08]"
          }`}
        >
          {isEn ? "1. Script & Scenes" : "1. الاسكربت والرسومات"}
        </button>
        <button
          type="button"
          onClick={() => startPlaybackFrom(0, 0)}
          className={`py-2.5 rounded-2xl text-xs font-black border transition ${
            step === "preview"
              ? "bg-gradient-to-r from-emerald-400 to-cyan-300 text-slate-950 border-emerald-300 shadow-lg"
              : "bg-white/[0.04] text-white/75 border-white/10 hover:bg-white/[0.08]"
          }`}
        >
          {isEn ? "2. Watch & Download" : "2. العرض والتحميل"}
        </button>
      </div>

      {toast && (
        <div className="rounded-xl bg-emerald-500/20 border border-emerald-400/45 px-3 py-2 text-xs font-bold text-emerald-200">
          ✓ {toast}
        </div>
      )}

      {/* STEP 1: ULTRA-CLEAN SCRIPT & VISUALS */}
      {/* v29.0 Live Video Readiness Stats Strip */}
      <div className="grid grid-cols-4 gap-1.5">
        <div className="rounded-xl bg-white/[0.04] border border-white/10 p-2 text-center">
          <div className="text-[10px] text-white/55">{isEn ? "Duration" : "المدة"}</div>
          <div className="text-xs font-black text-cyan-300 mt-0.5">⏱ {totalDurSec29}s</div>
        </div>
        <div className="rounded-xl bg-white/[0.04] border border-white/10 p-2 text-center">
          <div className="text-[10px] text-white/55">{isEn ? "Words" : "الكلمات"}</div>
          <div className="text-xs font-black text-white mt-0.5">{totalWords29}</div>
        </div>
        <div className="rounded-xl bg-white/[0.04] border border-white/10 p-2 text-center">
          <div className="text-[10px] text-white/55">{isEn ? "Art" : "الرسومات"}</div>
          <div className={`text-xs font-black mt-0.5 ${illustratedCount29 === project.scenes.length ? "text-emerald-300" : "text-amber-300"}`}>
            {illustratedCount29}/{project.scenes.length}
          </div>
        </div>
        <div className="rounded-xl bg-white/[0.04] border border-white/10 p-2 text-center">
          <div className="text-[10px] text-white/55">{isEn ? "Status" : "الحالة"}</div>
          <div className="text-[10px] font-black text-emerald-200 mt-0.5 truncate">{readinessLabel29}</div>
        </div>
      </div>

      {step === "script" && (
        <div className="space-y-4">
          {/* 1. Prominent Full Script Box */}
          <div className="rounded-2xl bg-white/[0.04] border border-white/15 p-3.5 space-y-3">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="text-xs font-black text-emerald-300">
                📝 {isEn ? "Write or Paste Your Full Script" : "اكتب أو الصق الاسكربت الكامل هنا"}
              </span>
              <span className="text-[10.5px] text-white/50">
                {isEn ? "Each line = 1 illustrated scene" : "كل سطر = مشهد برسمة AI خاصة بيه"}
              </span>
            </div>

            <textarea
              rows={5}
              value={fullScript}
              onChange={(e) => setFullScript(e.target.value)}
              placeholder={
                isEn
                  ? "Paste your full script here...\nLine 1: A man dreamed of building his own project\nLine 2: He visited a doctor to take care of his health"
                  : "اكتب أو الصق الاسكربت بتاعك هنا...\nمثال:\nكان في راجل بيحلم يبدأ مشروعه الجديد\nراح للدكتور عشان يطمن على صحته\nوالمدرس شرح للطلاب في المدرسة سر النجاح"
              }
              className="w-full rounded-xl bg-black/70 border border-white/15 focus:border-emerald-400/70 outline-none px-3.5 py-2.5 text-xs leading-relaxed text-white placeholder:text-white/35"
            />

            {/* Optional 1-line AI Script Helper */}
            <div className="flex gap-1.5">
              <input
                value={aiIdea}
                onChange={(e) => setAiIdea(e.target.value)}
                placeholder={isEn ? "Or type an idea and let AI write the script..." : "أو اكتب فكرة في سطر والـ AI يكتبلك الاسكربت..."}
                className="flex-1 rounded-xl bg-black/50 border border-white/10 px-3 py-2 text-[11.5px] text-white placeholder:text-white/35"
              />
              <button
                type="button"
                disabled={ideaLoading}
                onClick={handleWriteScriptFromIdea}
                className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-[11px] font-black disabled:opacity-50"
              >
                {ideaLoading ? "⏳" : isEn ? "✨ Draft" : "✨ اكتبلي"}
              </button>
            </div>
            {/* v23.0: 12 1-Click Viral Script Presets */}
            <div className="flex gap-1.5 overflow-x-auto pb-1">
              {VIRAL_SCRIPTS_23.map((sc) => (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => {
                    setFullScript(sc.text);
                    flash(`تم تحميل اسكربت: ${sc.label}`);
                  }}
                  className="px-2.5 py-1 rounded-full bg-white/[0.06] hover:bg-emerald-400/20 border border-white/10 text-[10px] font-black text-white/85 whitespace-nowrap shrink-0"
                >
                  {sc.label}
                </button>
              ))}
            </div>
          </div>

          {/* 2. Signature Visual Style Picker (4 Clean Looks) */}
          <div className="space-y-2">
            <div className="text-[11px] font-black text-white/75">
              {isEn ? "Visual Style:" : "ستايل السبورة والرسومات:"}
            </div>
            <div className="grid grid-cols-2 gap-2">
              {SIGNATURE_STYLES.map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => {
                    setArtStyle(st.id);
                    setProject((p) => ({ ...p, surface: st.surface, artStyle: st.id, ...(viralTemplate ? { viralTemplate } : {}) }));
                  }}
                  className={`p-2.5 rounded-xl border text-start transition ${
                    artStyle === st.id
                      ? "bg-emerald-400/15 border-emerald-400 text-white shadow"
                      : "bg-white/[0.03] border-white/10 text-white/70 hover:bg-white/[0.06]"
                  }`}
                >
                  <div className="text-xs font-black">{isEn ? st.en : st.ar}</div>
                  <div className="text-[10px] text-white/55 mt-0.5">{st.subAr}</div>
                </button>
              ))}
            </div>
          </div>

          {/* 2.5 v22.0: 1-Tap Viral Video Layout Templates */}
          <div className="space-y-1.5">
            <div className="text-[11px] font-black text-white/75">
              {isEn ? "Video Layout Template:" : "قالب إخراج الفيديو:"}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
              {([
                { id: "polaroid", ar: "📸 بولارويد", en: "📸 Polaroid" },
                { id: "quote", ar: "💬 اقتباس", en: "💬 Quote" },
                { id: "myth_fact", ar: "⚖️ خطأ / صح", en: "⚖️ Myth / Fact" },
                { id: "timeline", ar: "🕒 خط زمني", en: "🕒 Timeline" },
                { id: "data_insight", ar: "📊 إحصائية", en: "📊 KPI Stat" },
              ] as const).map((tp) => (
                <button
                  key={tp.id}
                  type="button"
                  onClick={() => {
                    setViralTemplate(tp.id);
                    setProject((p) => ({ ...p, viralTemplate: tp.id } as WbProject50));
                  }}
                  className={`py-2 px-2 rounded-xl text-[10.5px] font-black border transition ${
                    viralTemplate === tp.id
                      ? "bg-amber-400 text-slate-950 border-amber-300 shadow"
                      : "bg-white/[0.03] text-white/75 border-white/10"
                  }`}
                >
                  {isEn ? tp.en : tp.ar}
                </button>
              ))}
            </div>
          </div>

          {/* 2.6 v23.0: 4 Mascot Presenter Characters */}
          <div className="space-y-1.5">
            <div className="text-[11px] font-black text-white/75">
              {isEn ? "Mascot Character:" : "شخصية المذيع:"}
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {([
                { id: "casual", ar: "😎 شاب", en: "😎 Casual" },
                { id: "doctor", ar: "🩺 دكتور", en: "🩺 Doctor" },
                { id: "teacher", ar: "🤓 مدرّس", en: "🤓 Teacher" },
                { id: "founder", ar: "💼 رائد أعمال", en: "💼 Founder" },
              ] as const).map((mc) => (
                <button
                  key={mc.id}
                  type="button"
                  onClick={() => {
                    setMascotStyle(mc.id);
                    setProject((p) => ({ ...p, mascotStyle: mc.id } as WbProject50));
                  }}
                  className={`py-1.5 px-1 rounded-xl text-[10px] font-black border transition ${
                    mascotStyle === mc.id
                      ? "bg-emerald-400 text-slate-950 border-emerald-300 shadow"
                      : "bg-white/[0.03] text-white/75 border-white/10"
                  }`}
                >
                  {isEn ? mc.en : mc.ar}
                </button>
              ))}
            </div>
          </div>

          {/* 2.7 v25.0: Karaoke Caption Style & Size */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-black text-white/75">
                {isEn ? "Karaoke Caption Style:" : "ستايل وحجم الترجمة (كاريوكي):"}
              </span>
              <div className="flex items-center gap-1">
                {([
                  { id: "sm", label: isEn ? "S" : "صغير" },
                  { id: "md", label: isEn ? "M" : "وسط" },
                  { id: "lg", label: isEn ? "L" : "كبير" },
                ] as const).map((sz) => (
                  <button
                    key={sz.id}
                    type="button"
                    onClick={() => {
                      setCaptionSize(sz.id);
                      setProject((p) => ({ ...p, captionSize: sz.id } as WbProject50));
                    }}
                    className={`px-2 py-0.5 rounded-lg text-[10px] font-black border transition ${
                      captionSize === sz.id
                        ? "bg-cyan-400 text-slate-950 border-cyan-300"
                        : "bg-white/[0.04] text-white/70 border-white/10"
                    }`}
                  >
                    {sz.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {([
                { id: "classic", ar: "🎬 كلاسيك", en: "🎬 Classic" },
                { id: "neon", ar: "⚡ نيون", en: "⚡ Neon" },
                { id: "minimal", ar: "✨ مينيمال", en: "✨ Minimal" },
              ] as const).map((cs) => (
                <button
                  key={cs.id}
                  type="button"
                  onClick={() => {
                    setCaptionStyle(cs.id);
                    setProject((p) => ({ ...p, captionStyle: cs.id } as WbProject50));
                  }}
                  className={`py-1.5 px-2 rounded-xl text-[10.5px] font-black border transition ${
                    captionStyle === cs.id
                      ? "bg-amber-400 text-slate-950 border-amber-300 shadow"
                      : "bg-white/[0.03] text-white/75 border-white/10"
                  }`}
                >
                  {isEn ? cs.en : cs.ar}
                </button>
              ))}
            </div>
          </div>

          {/* 2.8 v26.0: Cinematic Scene Transitions */}
          <div className="space-y-1.5">
            <div className="text-[11px] font-black text-white/75">
              {isEn ? "Scene Transition:" : "حركة الانتقال بين المشاهد:"}
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {([
                { id: "fade", ar: "🌫️ تلاشي ناعم", en: "🌫️ Fade" },
                { id: "slide", ar: "➡️ انزلاق سريع", en: "➡️ Slide" },
                { id: "zoom", ar: "💥 نبضة زووم", en: "💥 Zoom Pulse" },
              ] as const).map((tr) => (
                <button
                  key={tr.id}
                  type="button"
                  onClick={() => {
                    setSceneTransition(tr.id);
                    setProject((p) => ({ ...p, sceneTransition: tr.id } as WbProject50));
                  }}
                  className={`py-1.5 px-2 rounded-xl text-[10.5px] font-black border transition ${
                    sceneTransition === tr.id
                      ? "bg-emerald-400 text-slate-950 border-emerald-300 shadow"
                      : "bg-white/[0.03] text-white/75 border-white/10"
                  }`}
                >
                  {isEn ? tr.en : tr.ar}
                </button>
              ))}
            </div>
          </div>

          {/* 2.9 v27.0: Brand Kit & Color Palettes */}
          <div className="rounded-2xl bg-white/[0.03] border border-white/10 p-2.5 space-y-2">
            <div className="text-[11px] font-black text-white/80">
              {isEn ? "🎨 Brand Identity & Palette:" : "🎨 هوية القناة ولوحة الألوان:"}
            </div>
            <div className="flex items-center gap-1.5 flex-wrap">
              <input
                type="text"
                dir="ltr"
                value={project.brandTag || "@WamdaWai"}
                onChange={(e) => setProject((p) => ({ ...p, brandTag: e.target.value }))}
                placeholder="@WamdaWai"
                className="flex-1 min-w-[140px] px-2.5 py-1.5 rounded-xl bg-black/35 border border-white/15 text-[11px] font-bold text-white outline-none focus:border-amber-400"
              />
              <label className="px-2.5 py-1.5 rounded-xl bg-white/[0.08] hover:bg-white/[0.15] border border-white/15 text-[10.5px] font-black text-white cursor-pointer shrink-0">
                🖼️ {isEn ? "Logo" : "شعار القناة"}
                <input type="file" accept="image/*" className="hidden" onChange={handleUploadBrandLogo} />
              </label>
              {project.logoDataUrl && (
                <button
                  type="button"
                  onClick={() => setProject((p) => ({ ...p, logoDataUrl: undefined }))}
                  className="px-2 py-1.5 rounded-xl bg-red-500/20 text-red-200 text-[10.5px] font-black"
                >
                  ✕
                </button>
              )}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
              {([
                { id: "classic", ar: "🔴 كلاسيك", en: "🔴 Classic" },
                { id: "neon_night", ar: "⚡ نيون ليلي", en: "⚡ Neon Night" },
                { id: "royal_gold", ar: "👑 ذهبي فاخر", en: "👑 Royal Gold" },
                { id: "medical_calm", ar: "🩺 طبي هادئ", en: "🩺 Calm Teal" },
              ] as const).map((pl) => (
                <button
                  key={pl.id}
                  type="button"
                  onClick={() => {
                    setPaletteId(pl.id);
                    setProject((p) => ({ ...p, paletteId: pl.id } as WbProject50));
                  }}
                  className={`py-1.5 px-1.5 rounded-xl text-[10px] font-black border transition ${
                    paletteId === pl.id
                      ? "bg-amber-400 text-slate-950 border-amber-300 shadow"
                      : "bg-white/[0.03] text-white/75 border-white/10"
                  }`}
                >
                  {isEn ? pl.en : pl.ar}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-3 gap-1.5 pt-1">
              {([
                { id: "grid", ar: "▦ مربعات", en: "▦ Grid" },
                { id: "dots", ar: "⋮ نقط", en: "⋮ Dots" },
                { id: "clean", ar: "▢ سادة", en: "▢ Clean" },
              ] as const).map((bp) => (
                <button
                  key={bp.id}
                  type="button"
                  onClick={() => {
                    setBgPattern(bp.id);
                    setProject((p) => ({ ...p, bgPattern: bp.id } as WbProject50));
                  }}
                  className={`py-1 px-2 rounded-xl text-[10px] font-black border transition ${
                    bgPattern === bp.id
                      ? "bg-cyan-400 text-slate-950 border-cyan-300"
                      : "bg-white/[0.03] text-white/75 border-white/10"
                  }`}
                >
                  {isEn ? bp.en : bp.ar}
                </button>
              ))}
            </div>
          </div>

          {/* 3. Clean Human Voiceover Picker (ZERO Music / ZERO Pen Noise) */}
          <div className="rounded-2xl bg-white/[0.03] border border-white/10 p-3 space-y-2">
            {customVoiceLocked && voiceUrl && (
              <div className="flex items-center justify-between gap-2 rounded-xl bg-emerald-500/20 border border-emerald-400/50 px-2.5 py-1.5 text-[10.5px] font-black text-emerald-100">
                <span>✅ صوتك المرفوع مُثبّت وجاهز ({Math.round(customVoiceDurSec || 0)}ث) — لن يُستبدل بصوت بوت</span>
                <button
                  type="button"
                  onClick={() => {
                    setCustomVoiceLocked(false);
                    setActiveVoiceEngine("");
                    flash(isEn ? "Switched back to AI voice" : "تم إلغاء تثبيت الصوت المرفوع");
                  }}
                  className="px-2 py-0.5 rounded-lg bg-black/30 text-white/80 hover:text-white shrink-0"
                >
                  ✕
                </button>
              </div>
            )}
            {activeVoiceEngine && activeVoiceEngine !== "custom-human-audio" && (
              <div className={`text-[10px] font-black px-2.5 py-1 rounded-xl border ${
                activeVoiceEngine.includes("fallback")
                  ? "bg-rose-500/20 border-rose-400/40 text-rose-200"
                  : "bg-emerald-500/15 border-emerald-400/35 text-emerald-200"
              }`}>
                {activeVoiceEngine.includes("fallback")
                  ? `⚠️ حصة Gemini المجانية خلصت مؤقتاً (${activeVoiceDebug || "gem_429"}). الحل الفوري: ضيف AZURE_SPEECH_KEY (مجاني 500 ألف حرف/شهر) أو GEMINI_API_KEY_2 في Vercel، أو استخدم «سجّل بصوتك / ارفع صوتك»!`
                  : activeVoiceEngine.includes("elevenlabs")
                  ? "🎙️ المحرك النشط: ElevenLabs استوديو بشري"
                  : activeVoiceEngine.includes("gemini")
                  ? `🎙️ المحرك النشط: ${activeVoiceEngine.replace("gemini-human-studio-", "")} (صوت استوديو بشري)`
                  : activeVoiceEngine.includes("edge")
                  ? "🎙️ المحرك النشط: صوت مصري طبيعي (Edge Neural)"
                  : `🎙️ المحرك النشط: ${activeVoiceEngine}`}
              </div>
            )}
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="text-[11px] font-black text-white/80">
                🎙️ {isEn ? "Voiceover (Pure Human Voice)" : "التعليق الصوتي (صوت بشري نقي بدون موسيقى)"}
              </span>
              <div className="flex items-center gap-1">
                {([
                  { v: 0.85, label: isEn ? "0.85x" : "0.85× هادي" },
                  { v: 1.0, label: isEn ? "1.0x" : "1.0× طبيعي" },
                  { v: 1.15, label: isEn ? "1.15x" : "1.15× سريع" },
                ] as const).map((sp) => (
                  <button
                    key={sp.v}
                    type="button"
                    onClick={() => {
                      setVoiceSpeed(sp.v);
                      flash(isEn ? `Speed set to ${sp.v}x` : `سرعة الصوت: ${sp.label}`);
                    }}
                    className={`px-2 py-0.5 rounded-lg text-[10px] font-black border transition ${
                      Math.abs(voiceSpeed - sp.v) < 0.01
                        ? "bg-cyan-400 text-slate-950 border-cyan-300"
                        : "bg-white/[0.05] text-white/75 border-white/10"
                    }`}
                  >
                    {sp.label}
                  </button>
                ))}
              </div>
              <span className="hidden">
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={previewingVoice}
                  onClick={handlePreviewVoice}
                  className="px-2.5 py-1 rounded-lg text-[10.5px] font-black border bg-cyan-400/20 text-cyan-200 border-cyan-400/40 disabled:opacity-50"
                >
                  {previewingVoice ? "⏳" : isEn ? "🎧 Sample" : "🎧 جرّب"}
                </button>
                <label className="px-2.5 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/40 text-emerald-200 text-[10px] font-black cursor-pointer">
                  📁 {isEn ? "Upload MP3" : "ارفع صوتك"}
                  <input type="file" accept="audio/*" className="hidden" onChange={handleUploadCustomVoice} />
                </label>
                <label className="px-2.5 py-1 rounded-lg text-[10.5px] font-black border bg-white/[0.06] text-white/80 border-white/15 cursor-pointer">
                  📂 {isEn ? "Upload Audio" : "ارفع صوت"}
                  <input type="file" accept="audio/*" onChange={handleUploadVoiceAudio} className="hidden" />
                </label>
                <button
                  type="button"
                  onClick={toggleMicRecord}
                className={`px-2.5 py-1 rounded-lg text-[10.5px] font-black border ${
                  recording
                    ? "bg-rose-500 text-white border-rose-400 animate-pulse"
                    : "bg-white/[0.06] text-white/80 border-white/15"
                }`}
              >
                {recording ? (isEn ? "⏹ Stop Mic" : "⏹ إيقاف التسجيل") : isEn ? "🎤 Record My Voice" : "🎤 سجّل بصوتك"}
              </button>
              </div>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
              {ULTRA_VOICES_60.map((v) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setAiVoiceId(v.id)}
                  className={`py-1.5 px-2 rounded-xl text-[10.5px] font-black border transition ${
                    aiVoiceId === v.id
                      ? "bg-cyan-400 text-slate-950 border-cyan-300"
                      : "bg-black/45 text-white/75 border-white/10"
                  }`}
                >
                  {isEn ? v.en : v.ar}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-3 gap-1.5 pt-1">
              {ULTRA_VOICE_STYLES_60.map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setAiVoiceStyle(st.id)}
                  className={`py-1 px-2 rounded-lg text-[10px] font-black border transition ${
                    aiVoiceStyle === st.id
                      ? "bg-amber-400 text-slate-950 border-amber-300"
                      : "bg-black/40 text-white/65 border-white/10"
                  }`}
                >
                  {isEn ? st.en : st.ar}
                </button>
              ))}
            </div>
          </div>

          {/* 3.5 Clean Channel Signature Watermark */}
          <div className="flex items-center gap-2 rounded-xl bg-white/[0.03] border border-white/10 px-3 py-2">
            <span className="text-[11px] font-black text-amber-300 shrink-0">
              🏷️ {isEn ? "Channel Tag:" : "توقيع قناتك:"}
            </span>
            <input
              value={project.brandTag}
              onChange={(e) => setProject((p) => ({ ...p, brandTag: e.target.value }))}
              placeholder={isEn ? "@YourChannel" : "@اسم_قناتك (يظهر كتوقيع أنيق على الفيديو)"}
              className="flex-1 bg-transparent outline-none text-xs text-white placeholder:text-white/35"
            />
            <label className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/15 border border-white/15 text-[10px] font-black text-white/90 cursor-pointer shrink-0">
              {project.logoDataUrl ? (isEn ? "✓ Logo" : "✓ اللوجو") : isEn ? "🖼️ Logo" : "🖼️ لوجو"}
              <input type="file" accept="image/*" onChange={handleUploadChannelLogo} className="hidden" />
            </label>
          </div>

          {/* Fix #3: Optional Character Consistency Lock across ALL scenes */}
          <div className="flex items-center gap-2 rounded-xl bg-white/[0.03] border border-cyan-400/20 px-3 py-2">
            <span className="text-[11px] font-black text-cyan-300 shrink-0">
              👤 {isEn ? "Character Lock:" : "تثبيت الشخصية:"}
            </span>
            <input
              value={characterLock}
              onChange={(e) => setCharacterLock(e.target.value)}
              placeholder={
                isEn
                  ? "Optional (e.g. young Arab man with glasses & blue shirt)"
                  : "اختياري (مثلاً: شاب عربي بنضارة وقميص أزرق — يثبت شكله في كل المشاهد)"
              }
              className="flex-1 bg-transparent outline-none text-xs text-white placeholder:text-white/35"
            />
          </div>

          {/* 4. ONE Hero Action Button */}
          <button
            type="button"
            disabled={building}
            onClick={handleCreateFullVideo}
            className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-emerald-400 via-cyan-300 to-amber-300 text-slate-950 text-sm font-black shadow-xl active:scale-[0.99] transition disabled:opacity-60"
          >
            {building
              ? `⏳ ${buildStatus}`
              : isEn
              ? "🎬 Create Full Video Now (AI Art + Synced Voice)"
              : "🎬 اصنع الفيديو الكامل الآن (رسومات AI + صوت متزامن)"}
          </button>

          {/* 5. Clean Compact Scene Cards (Edit text or regenerate any illustration) */}
          <div className="space-y-2 pt-1">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="text-xs font-black text-white/80">
                {isEn ? `Scenes (${project.scenes.length})` : `المشاهد الحالية (${project.scenes.length}) • ⏱ ${formatClock50(totalDurationSec)}`}
              </span>
              <div className="flex items-center gap-1.5">
                {project.scenes.some((s) => !s.sketchDataUrl) && (
                  <button
                    type="button"
                    disabled={fillingArt || building}
                    onClick={handleFillMissingArt}
                    className="px-2.5 py-1 rounded-lg bg-cyan-400/20 border border-cyan-400/40 text-cyan-200 text-[10.5px] font-black disabled:opacity-50"
                  >
                    {fillingArt
                      ? "⏳ جاري الرسم..."
                      : isEn
                      ? "🖼️ Fill Missing Art"
                      : "🖼️ كمّل الرسومات"}
                  </button>
                )}
                <button
                  type="button"
                  disabled={voiceSyncing || building}
                  onClick={handleRegenerateVoiceOnly}
                  className="px-2.5 py-1 rounded-lg bg-emerald-400/20 border border-emerald-400/40 text-emerald-200 text-[10.5px] font-black disabled:opacity-50"
                >
                  {voiceSyncing
                    ? "⏳ جاري تحديث الصوت..."
                    : isEn
                    ? "🎙️ Sync Voice Only"
                    : "🎙️ حدّث الصوت فقط"}
                </button>
                <button
                  type="button"
                onClick={() =>
                  setProject((prev) => ({
                    ...prev,
                    scenes: [
                      ...prev.scenes,
                      {
                        id: `sc_${Date.now()}`,
                        title: isEn ? `Scene ${prev.scenes.length + 1}` : `مشهد ${prev.scenes.length + 1}`,
                        subtitle: "",
                        highlightWord: "",
                        doodle: "bulb",
                        durationSec: 4,
                      },
                    ],
                  }))
                }
                className="px-2.5 py-1 rounded-lg bg-white/10 text-white text-[10.5px] font-black"
              >
                + {isEn ? "Add Scene" : "مشهد جديد"}
                </button>
                <button
                  type="button"
                  onClick={handleExportScriptTxt}
                  className="px-2.5 py-1 rounded-xl bg-white/[0.08] border border-white/15 text-white/85 text-[10.5px] font-black"
                >
                  📄 TXT
                </button>
              </div>
            </div>

            <div className="space-y-2">
              {project.scenes.map((sc, i) => (
                <div
                  key={sc.id}
                  className="rounded-2xl bg-white/[0.03] border border-white/10 p-2.5 flex items-start gap-2.5"
                >
                  {/* Scene Thumbnail */}
                  <div className="w-16 h-16 rounded-xl bg-white/95 border border-white/20 shrink-0 overflow-hidden flex items-center justify-center">
                    {sc.sketchDataUrl ? (
                      <img src={sc.sketchDataUrl} alt="" className="w-full h-full object-contain p-1" />
                    ) : (
                      <span className="text-[10px] font-black text-slate-400">#{i + 1}</span>
                    )}
                  </div>

                  {/* Scene Text & Quick Actions */}
                  <div className="flex-1 min-w-0 space-y-1.5">
                    <input
                      value={sc.title}
                      onChange={(e) =>
                        setProject((prev) => ({
                          ...prev,
                          scenes: prev.scenes.map((item, idx) => (idx === i ? { ...item, title: e.target.value } : item)),
                        }))
                      }
                      className="w-full rounded-lg bg-black/50 border border-white/10 px-2.5 py-1 text-xs font-bold text-white"
                      placeholder={isEn ? "Scene headline..." : "عنوان المشهد..."}
                    />
                    <input
                      value={sc.subtitle}
                      onChange={(e) =>
                        setProject((prev) => ({
                          ...prev,
                          scenes: prev.scenes.map((item, idx) => (idx === i ? { ...item, subtitle: e.target.value } : item)),
                        }))
                      }
                      className="w-full rounded-lg bg-black/35 border border-white/10 px-2.5 py-1 text-[11px] text-white/80"
                      placeholder={isEn ? "Continuation text (optional)..." : "تكملة الكلام (اختياري)..."}
                    />
                    <input
                      value={sceneArtPrompts[sc.id] || ""}
                      onChange={(e) => setSceneArtPrompts((prev) => ({ ...prev, [sc.id]: e.target.value }))}
                      className="w-full rounded-lg bg-black/30 border border-cyan-400/20 px-2.5 py-1 text-[10.5px] text-cyan-100 placeholder:text-white/35"
                      placeholder={isEn ? "Optional custom drawing description..." : "وصف رسمة مخصصة للمشهد (مثلاً: دكتور بيفحص مريض)..."}
                    />
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <button
                        type="button"
                        disabled={regenIdx === i}
                        onClick={() => handleRegenerateSceneArt(i)}
                        className="px-2.5 py-1 rounded-lg bg-cyan-400/20 border border-cyan-400/40 text-cyan-200 text-[10px] font-black disabled:opacity-50"
                      >
                        {regenIdx === i ? "⏳ جاري الرسم..." : isEn ? "🎨 Draw AI Art" : "🎨 ارسم/غيّر الرسمة"}
                      </button>
                      <label className="px-2.5 py-1 rounded-lg bg-white/10 border border-white/15 text-white/85 text-[10px] font-black cursor-pointer">
                        📷 {isEn ? "Photo" : "ارفع صورة"}
                        <input type="file" accept="image/*" onChange={(e) => handleUploadScenePhoto(i, e)} className="hidden" />
                      </label>
                      <div className="flex items-center gap-0.5 rounded-lg bg-black/50 border border-white/10 px-1 py-0.5 text-[10px] font-black text-amber-200">
                        <button
                          type="button"
                          onClick={() =>
                            setProject((prev) => ({
                              ...prev,
                              scenes: prev.scenes.map((item, idx) =>
                                idx === i ? { ...item, durationSec: Math.max(2, (item.durationSec || 4) - 1) } : item
                              ),
                            }))
                          }
                          className="px-1 hover:text-white"
                        >
                          −
                        </button>
                        <span>⏱ {sc.durationSec || 4}s</span>
                        <button
                          type="button"
                          onClick={() =>
                            setProject((prev) => ({
                              ...prev,
                              scenes: prev.scenes.map((item, idx) =>
                                idx === i ? { ...item, durationSec: Math.min(20, (item.durationSec || 4) + 1) } : item
                              ),
                            }))
                          }
                          className="px-1 hover:text-white"
                        >
                          +
                        </button>
                      </div>
                      <button
                        type="button"
                        title={isEn ? "Duplicate scene" : "تكرار المشهد"}
                        onClick={() => handleDuplicateScene(i)}
                        className="px-1.5 py-1 rounded-lg bg-amber-400/20 text-amber-200 text-[10px] font-black"
                      >
                        📋
                      </button>
                      {i > 0 && (
                        <button
                          type="button"
                          onClick={() =>
                            setProject((prev) => ({
                              ...prev,
                              scenes: reorderScene50(prev.scenes, i, -1).scenes,
                            }))
                          }
                          className="px-1.5 py-1 rounded-lg bg-white/10 text-white text-[10px] font-black"
                        >
                          ⬆️
                        </button>
                      )}
                      {i < project.scenes.length - 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setProject((prev) => ({
                              ...prev,
                              scenes: reorderScene50(prev.scenes, i, 1).scenes,
                            }))
                          }
                          className="px-1.5 py-1 rounded-lg bg-white/10 text-white text-[10px] font-black"
                        >
                          ⬇️
                        </button>
                      )}
                      {project.scenes.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setProject((prev) => ({
                              ...prev,
                              scenes: prev.scenes.filter((_, idx) => idx !== i),
                            }))
                          }
                          className="px-2 py-1 rounded-lg bg-rose-500/15 text-rose-300 text-[10px] font-black"
                        >
                          🗑
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* STEP 2: CLEAN CINEMA PREVIEW & HD DOWNLOAD */}
      {step === "preview" && (
        <div className="space-y-3.5">
          {/* Canvas Player */}
          <div className="relative flex justify-center bg-black/60 rounded-2xl p-2 border border-white/10">
            <canvas
              ref={canvasRef}
              width={canvasW}
              height={canvasH}
              onClick={() => (isPlaying ? pausePlayback() : startPlaybackFrom(progress >= 0.99 ? 0 : safeIdx, progress >= 0.99 ? 0 : progress))}
              className={`rounded-xl shadow-2xl cursor-pointer ${
                project.aspect === "9:16" ? "max-h-[470px] w-auto" : "w-full max-w-[680px] h-auto"
              }`}
            />
            {!isPlaying && (
              <button
                type="button"
                onClick={() => startPlaybackFrom(progress >= 0.99 ? 0 : safeIdx, progress >= 0.99 ? 0 : progress)}
                className="absolute inset-0 flex items-center justify-center bg-black/25 rounded-2xl"
              >
                <span className="px-5 py-2.5 rounded-full bg-emerald-400 text-slate-950 text-xs font-black shadow-2xl">
                  ▶ {isEn ? "Play Video" : "تشغيل الفيديو"}
                </span>
              </button>
            )}
          </div>

          {/* Clean Playback & Timeline Bar */}
          <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-3 space-y-2.5">
            <div className="flex items-center justify-between gap-2 text-[11px] font-black text-white/80">
              <span>
                {isEn ? `Scene ${safeIdx + 1}/${project.scenes.length}` : `مشهد ${safeIdx + 1} من ${project.scenes.length}`}
              </span>
              <span>
                {formatClock50(globalPlayheadSec)} / {formatClock50(totalDurationSec)}
              </span>
            </div>

            <input
              type="range"
              min={0}
              max={Math.max(0.1, totalDurationSec)}
              step={0.05}
              value={Math.min(totalDurationSec, globalPlayheadSec)}
              onChange={(e) => {
                pausePlayback();
                const sec = Number(e.target.value);
                const loc = locateTimeOnTimeline50(project.scenes, sec);
                setActiveSceneIdx(loc.sceneIdx);
                setProgress(loc.sceneProgress);
                if (voiceAudioRef.current) {
                  try {
                    voiceAudioRef.current.currentTime = sec;
                  } catch {
                    // ignore
                  }
                }
              }}
              className="w-full accent-emerald-400"
            />

            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => (isPlaying ? pausePlayback() : startPlaybackFrom(progress >= 0.99 ? 0 : safeIdx, progress >= 0.99 ? 0 : progress))}
                className="py-2 rounded-xl bg-emerald-400 text-slate-950 text-xs font-black"
              >
                {isPlaying ? (isEn ? "⏸ Pause" : "⏸ إيقاف") : isEn ? "▶ Play" : "▶ تشغيل"}
              </button>
              <button
                type="button"
                onClick={() => startPlaybackFrom(0, 0)}
                className="py-2 rounded-xl bg-white/10 text-white text-xs font-black"
              >
                ↺ {isEn ? "Replay" : "من الأول"}
              </button>
              <button
                type="button"
                onClick={() =>
                  setProject((p) => ({
                    ...p,
                    handStyle: p.handStyle === "none" ? "marker_hand" : "none",
                  }))
                }
                className="py-2 rounded-xl bg-white/10 text-white text-xs font-black"
              >
                {project.handStyle === "none" ? (isEn ? "✍️ Show Hand" : "✍️ إظهار اليد") : isEn ? "✨ Hide Hand" : "✨ إخفاء اليد"}
              </button>
            </div>
          </div>

          {/* Clean HD Export Section */}
          <div className="rounded-2xl bg-gradient-to-r from-emerald-500/15 to-cyan-500/15 border border-emerald-400/35 p-3 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-black text-emerald-200">
                ⬇️ {isEn ? "Download Video" : "تحميل الفيديو النهائي"}
              </span>
              <div className="flex gap-1">
                {(["720p", "1080p"] as ExportQuality50[]).map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => setExportQuality(q)}
                    className={`px-2.5 py-0.5 rounded-lg text-[10.5px] font-black ${
                      exportQuality === q ? "bg-emerald-400 text-slate-950" : "bg-black/45 text-white/70"
                    }`}
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>

            {/* v37.0: 1-Tap Live Voice-to-Text Sync Fine-Tuner */}
            <div className="flex items-center justify-between gap-1.5 flex-wrap rounded-xl bg-white/[0.04] border border-white/10 px-2.5 py-1.5">
              <span className="text-[10.5px] font-black text-white/80">
                🎯 {isEn ? `Text Sync: ${syncOffsetSec >= 0 ? "+" : ""}${syncOffsetSec.toFixed(2)}s` : `تزامن الكتابة: ${syncOffsetSec >= 0 ? "+" : ""}${syncOffsetSec.toFixed(2)}ث`}
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setSyncOffsetSec((v) => Math.round(Math.max(-2, v - 0.25) * 100) / 100)}
                  className="px-2 py-0.5 rounded-lg bg-white/10 hover:bg-white/20 text-[10px] font-black text-white"
                >
                  🐢 أبطأ
                </button>
                <button
                  type="button"
                  onClick={() => setSyncOffsetSec(0.25)}
                  className="px-2 py-0.5 rounded-lg bg-white/10 hover:bg-white/20 text-[10px] font-black text-cyan-200"
                >
                  ↺ تلقائي
                </button>
                <button
                  type="button"
                  onClick={() => setSyncOffsetSec((v) => Math.round(Math.min(2.5, v + 0.25) * 100) / 100)}
                  className="px-2 py-0.5 rounded-lg bg-emerald-500/25 hover:bg-emerald-500/35 text-[10px] font-black text-emerald-200"
                >
                  ⚡ الكتابة أسرع
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div className="flex gap-1.5">
                <button
                  type="button"
                  disabled={exporting}
                  onClick={handleExportVideo}
                  className="flex-1 py-2.5 px-3 rounded-xl bg-gradient-to-r from-emerald-400 to-cyan-300 text-slate-950 text-xs font-black shadow-lg disabled:opacity-60"
                >
                  {exporting
                    ? `⏳ ${isEn ? "Exporting" : "جاري التحميل"} ${exportPct}%`
                    : isEn
                    ? `⬇️ Download HD Video (${exportQuality})`
                    : `⬇️ تحميل الفيديو MP4 / HD (${exportQuality})`}
                </button>
                {exporting && (
                  <button
                    type="button"
                    onClick={() => {
                      exportCancelRef.current.cancelled = true;
                    }}
                    className="px-3 py-2.5 rounded-xl bg-rose-500/25 hover:bg-rose-500/40 border border-rose-400/50 text-rose-200 text-xs font-black shrink-0"
                  >
                    {isEn ? "✖ Cancel" : "✖ إلغاء"}
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleExportSrt}
                  className="px-3 py-2.5 rounded-xl bg-white/[0.08] hover:bg-white/[0.15] border border-white/15 text-white text-xs font-black shrink-0"
                >
                  📝 .SRT
                </button>
                <button
                  type="button"
                  onClick={handleExportThumbnail}
                  className="px-3 py-2.5 rounded-xl bg-amber-400/20 hover:bg-amber-400/35 border border-amber-300/40 text-amber-200 text-xs font-black shrink-0"
                >
                  🖼️ PNG
                </button>
              </div>
              <button
                type="button"
                onClick={handleDownloadThumbnail}
                className="py-2.5 px-3 rounded-xl bg-amber-400/20 hover:bg-amber-400/30 text-amber-200 text-xs font-black border border-amber-400/40"
              >
                📸 {isEn ? "Download HD Thumbnail" : "تحميل صورة مصغّرة HD"}
              </button>
              <button
                type="button"
                onClick={async () => {
                  const cnt = await exportAllScenesCarouselPng50(project);
                  flash(isEn ? `Downloaded ${cnt} HD slides!` : `تم تحميل ${cnt} صور شرائح HD!`);
                }}
                className="py-2 px-3 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-black border border-white/15"
              >
                🖼️ {isEn ? "All Slides (PNG)" : "كل المشاهد (PNG)"}
              </button>
              <button
                type="button"
                onClick={handleDownloadSrt}
                className="py-2 px-3 rounded-xl bg-cyan-400/15 hover:bg-cyan-400/25 text-cyan-200 text-xs font-black border border-cyan-400/35"
              >
                📝 {isEn ? "Download SRT Subtitles" : "تحميل ملف ترجمة SRT"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
