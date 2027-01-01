"use client";
import DocsSlidesPro30 from "./DocsSlidesPro30";
import { replaceTrackedBlobUrl } from "../lib/safeBlobUrl";
import React, { useState, useRef, useEffect } from "react";
import {
  DOCS_BLUEPRINTS_V119,
  buildImperialPublishPackV119,
  shareMediaNativeV119,
  startArabicVoiceDictationV119,
} from "../lib/imperialFiveV119";
import {
  DeckData,
  DeckThemeKey,
  DECK_THEMES,
  SlideArtStyle,
  SlideTransitionStyle,
  exportRealPptxV59,
} from "../lib/deckExportV59";
import { exportDeckToNarratedMp4V63 } from "../lib/deckVideoExporterV63";
import {
  InfographicData,
  InfoPaletteKey,
  INFO_PALETTES,
  renderInfographicV59,
  downloadCertificatePngV59,
} from "../lib/docsInfographicAndCertV59";
import {
  extractMegaPdfPages,
  splitMegaBookIntoChunks,
  compressImageForOcr,
} from "../lib/megaPdfReaderV60";
import { savePendingStudioScript } from "../lib/brandBrain";
import {
  MindMapData,
  PodcastData,
  FlashcardsData,
  renderMindMapCanvasV61,
  encodeAudioBufferToWavBlob,
} from "../lib/mindMapAndPodcastV61";
import {
  createUnlockedExportAudio,
  fetchSceneVoiceBuffer,
  mixVoiceClipsToSingleMasterBuffer,
  ScheduledVoiceClip,
} from "../lib/audioSyncEngine";

type DocsMode = "slides" | "pdf" | "infographic" | "exam" | "podcast" | "mindmap" | "flashcards";

type PdfThemeKey = "royalGold" | "emeraldFresh" | "sunsetCreative" | "classicBook";

const PDF_THEMES: Record<
  PdfThemeKey,
  {
    ar: string;
    bannerCss: string;
    accent: string;
    accentLight: string;
    border: string;
    badgeBg: string;
    badgeText: string;
    fontCss: string;
    pageBg: string;
  }
> = {
  royalGold: {
    ar: "👑 ملكي أزرق وذهبي",
    bannerCss: "linear-gradient(135deg, #1e1b4b 0%, #0f172a 60%, #312e81 100%)",
    accent: "#4f46e5",
    accentLight: "#eef2ff",
    border: "#c7d2fe",
    badgeBg: "#f59e0b",
    badgeText: "#0f172a",
    fontCss: "'Cairo', 'Tajawal', Arial, sans-serif",
    pageBg: "#ffffff",
  },
  emeraldFresh: {
    ar: "🌿 زمردي مريح للمذاكرة",
    bannerCss: "linear-gradient(135deg, #064e3b 0%, #065f46 55%, #0f766e 100%)",
    accent: "#059669",
    accentLight: "#ecfdf5",
    border: "#a7f3d0",
    badgeBg: "#facc15",
    badgeText: "#064e3b",
    fontCss: "'Tajawal', 'Cairo', Arial, sans-serif",
    pageBg: "#fcfffd",
  },
  sunsetCreative: {
    ar: "🎨 إبداعي محفّز للطلاب",
    bannerCss: "linear-gradient(135deg, #7c2d12 0%, #9d174d 55%, #4c1d95 100%)",
    accent: "#db2777",
    accentLight: "#fdf2f8",
    border: "#fbcfe8",
    badgeBg: "#fde047",
    badgeText: "#4c1d95",
    fontCss: "'Cairo', Arial, sans-serif",
    pageBg: "#fffdfd",
  },
  classicBook: {
    ar: "📜 كتاب مطبوع فاخر",
    bannerCss: "linear-gradient(135deg, #292524 0%, #44403c 60%, #78350f 100%)",
    accent: "#b45309",
    accentLight: "#fffbeb",
    border: "#fde68a",
    badgeBg: "#fef3c7",
    badgeText: "#78350f",
    fontCss: "'Amiri', 'Cairo', Georgia, serif",
    pageBg: "#fdfbf7",
  },
};

type PdfDocData = {
  docTitle: string;
  subtitle: string;
  badge: string;
  motivationQuote?: string;
  executiveSummary: string;
  sections: Array<{
    icon?: string;
    heading: string;
    body: string;
    bullets: string[];
    memoryHook?: string;
    callout: string;
    imagePrompt?: string;
    imageUrl?: string;
  }>;
  tableHeaders: string[];
  tableRows: string[][];
  conclusion: string;
};

type ExamQuestion = {
  id: number;
  type: "mcq" | "tf";
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
};

type ExamData = {
  examTitle: string;
  subject: string;
  durationMin: number;
  questions: ExamQuestion[];
};

const SAMPLE_PROMPTS: Record<DocsMode, string[]> = {
  slides: [
    "استراتيجية التسويق الرقمي لزيادة المبيعات في 2026",
    "الذكاء الاصطناعي في التعليم وكيف يضاعف إنتاجية المعلم والطالب",
    "إدارة الوقت والتغلب على التسويف بخطة عملية",
  ],
  pdf: [
    "مذكرة مراجعة شاملة: الثورة الصناعية وأثرها على العالم الحديث",
    "دليل عملي لبدء مشروع تجارة إلكترونية ناجح من الصفر",
    "خطة تطوير الذات وبناء 5 عادات يومية للنجاح",
  ],
  infographic: [
    "5 قواعد ذهبية لإدارة وقتك ومضاعفة تركيزك",
    "خطوات إطلاق متجر أونلاين ناجح في مصر",
    "أهم 5 مهارات مطلوبة في سوق العمل 2026",
  ],
  exam: [
    "امتحان شامل على قارات العالم والمناخ للصف الثالث الإعدادي",
    "اختبار أساسيات التسويق الرقمي وإعلانات السوشيال ميديا",
    "امتحان قواعد اللغة الإنجليزية (الأزمنة والمبني للمجهول)",
  ],
  podcast: [
    "لماذا يقع معظم الناس في فخ التسويف وكيف نكسره علميًا؟",
    "أسرار بناء مشروع ناجح من الصفر على الإنترنت في 2026",
    "كيف تذاكر بذكاء في نصف الوقت وتتفوق في الامتحانات؟",
  ],
  mindmap: [
    "خريطة ذهنية شاملة للذكاء الاصطناعي وتطبيقاته اليومية",
    "قواعد النجاح المالي وإدارة المصروف والادخار",
    "خريطة مراجعة شاملة لمنهج التاريخ الحديث",
  ],
  flashcards: [
    "أهم المصطلحات والمفاهيم في التسويق الرقمي",
    "مراجعة سريعة لقواعد اللغة الإنجليزية الأساسية",
    "أهم التواريخ والشخصيات في التاريخ الحديث",
  ],
};

type Props = {
  isEn: boolean;
  adLang: "ar" | "en";
};

export default function DocsSlidesExamStudio({ isEn, adLang }: Props) {
  const [mode, setMode] = useState<DocsMode>("slides");
  const [topic, setTopic] = useState("");
  const [itemCount, setItemCount] = useState(7);
  const [brandName, setBrandName] = useState("ومضة ستوديو PRO");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [statusMsg, setStatusMsg] = useState("");
  const [dictatingTopicV119, setDictatingTopicV119] = useState(false);
  const stopDocDictRefV119 = useRef<(() => void) | null>(null);
  const [megaBookText, setMegaBookText] = useState("");
  const [megaBookMeta, setMegaBookMeta] = useState("");
  const [fromPage, setFromPage] = useState<string>("");
  const [toPage, setToPage] = useState<string>("");
  const [readingBook, setReadingBook] = useState(false);

  // Slides state (V62: 4K Engraved + Ultra 4K + Maps + Transitions + Auto-Play)
  const [deck, setDeck] = useState<DeckData | null>(null);
  const [deckTheme, setDeckTheme] = useState<DeckThemeKey>("royalEngraved");
  const [artStyle, setArtStyle] = useState<SlideArtStyle>("engraved4k");
  const [transitionStyle, setTransitionStyle] = useState<SlideTransitionStyle>("autoMix");
  const [drawingSlideArt, setDrawingSlideArt] = useState(false);
  const [autoPlayDeck, setAutoPlayDeck] = useState(false);
  const [slideIdx, setSlideIdx] = useState(0);
  const [exportingPptx, setExportingPptx] = useState(false);

  // V63 Slide Editor & Deck-to-MP4 Video state
  const [editingSlide, setEditingSlide] = useState(false);
  const [exportingDeckVideo, setExportingDeckVideo] = useState(false);
  const [deckVideoUrl, setDeckVideoUrl] = useState<string | null>(null);
  const [deckVideoPct, setDeckVideoPct] = useState(0);

  // PDF state (V63 Magazine Student Themes + AI Educational Illustrations)
  const [pdfDoc, setPdfDoc] = useState<PdfDocData | null>(null);
  const [pdfTheme, setPdfTheme] = useState<PdfThemeKey>("royalGold");
  const [drawingPdfArt, setDrawingPdfArt] = useState(false);

  // Infographic state
  const [infoData, setInfoData] = useState<InfographicData | null>(null);
  const [infoPalette, setInfoPalette] = useState<InfoPaletteKey>("midnightGold");
  const infoCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Exam state
  const [examData, setExamData] = useState<ExamData | null>(null);
  const [studentName, setStudentName] = useState("");
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submittedExam, setSubmittedExam] = useState(false);
  const [showAnswerKeyPrint, setShowAnswerKeyPrint] = useState(false);

  // V61: 2-Host AI Podcast, Visual Mind Map, and 3D Study Flashcards
  const [podcastData, setPodcastData] = useState<PodcastData | null>(null);
  const [podcastAudioUrl, setPodcastAudioUrl] = useState<string | null>(null);
  const [renderingPodcast, setRenderingPodcast] = useState(false);
  const [mindMapData, setMindMapData] = useState<MindMapData | null>(null);
  const mindMapCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [flashcardsData, setFlashcardsData] = useState<FlashcardsData | null>(null);
  const [cardIdx, setCardIdx] = useState(0);
  const [cardFlipped, setCardFlipped] = useState(false);
  const [masteredCards, setMasteredCards] = useState<Record<number, boolean>>({});

  useEffect(() => {
    if (infoData && infoCanvasRef.current) {
      renderInfographicV59(infoCanvasRef.current, infoData, infoPalette, brandName);
    }
  }, [infoData, infoPalette, brandName]);

  useEffect(() => {
    if (mindMapData && mindMapCanvasRef.current) {
      renderMindMapCanvasV61(mindMapCanvasRef.current, mindMapData, brandName);
    }
  }, [mindMapData, brandName]);

  useEffect(() => {
    if (!autoPlayDeck || !deck || !deck.slides || deck.slides.length <= 1) return;
    const t = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % deck.slides.length);
    }, 3800);
    return () => clearInterval(t);
  }, [autoPlayDeck, deck]);

  const draw4kArtForDeck = async (targetDeck: DeckData, chosenStyle: SlideArtStyle) => {
    if (!targetDeck || !targetDeck.slides || targetDeck.slides.length === 0) return;
    setDrawingSlideArt(true);
    const updatedSlides = targetDeck.slides.slice();
    try {
      for (let i = 0; i < updatedSlides.length; i++) {
        const s = updatedSlides[i];
        const needsArt =
          s.layout === "cover" ||
          s.layout === "bullets" ||
          s.layout === "map" ||
          s.layout === "closing" ||
          Boolean(s.isMap);
        if (!needsArt) continue;
        const reqMode: SlideArtStyle = s.layout === "map" || s.isMap ? "map4k" : chosenStyle;
        setStatusMsg(
          reqMode === "map4k"
            ? `🗺️ جاري رسم خريطة 4K للشريحة ${i + 1} من ${updatedSlides.length}...`
            : `🏛️ جاري رسم لوحة 4K (${chosenStyle === "engraved4k" ? "محفورة" : "ألترا"}) للشريحة ${i + 1} من ${updatedSlides.length}...`
        );
        try {
          const artRes = await fetch("/api/scene-art", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              title: s.mapRegion || s.title || targetDeck.deckTitle,
              narration: s.imagePrompt || s.subtitle || (s.bullets || []).join(" "),
              mode: reqMode,
              ratio: "16:9",
            }),
          });
          const artJson = await artRes.json();
          if (artRes.ok && artJson?.dataUrl) {
            updatedSlides[i] = { ...s, imageUrl: String(artJson.dataUrl) };
            setDeck({ ...targetDeck, slides: updatedSlides.slice() });
          }
        } catch {
          // continue remaining slides gracefully
        }
      }
      setStatusMsg("✅ اكتمل رسم جميع اللوحات المحفورة والخرايط 4K! اضغط تحميل PowerPoint الآن.");
    } finally {
      setDrawingSlideArt(false);
    }
  };

  const handleMegaPdfUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setReadingBook(true);
    setErrorMsg("");
    setStatusMsg("📖 جاري فتح الملف وقراءة الصفحات محليًا على جهازك...");
    try {
      const nameLower = file.name.toLowerCase();
      if (nameLower.endsWith(".txt") || nameLower.endsWith(".md")) {
        const txt = await file.text();
        setMegaBookText(txt);
        setMegaBookMeta(`📄 ${file.name} (${txt.length.toLocaleString()} حرف)`);
        if (!topic.trim()) setTopic(file.name.replace(/\.(txt|md)$/i, ""));
        setStatusMsg("✅ تم تحميل الملف النصي الضخم بالكامل وجاهز للتحويل!");
      } else {
        const fP = parseInt(fromPage, 10) || 1;
        const tP = parseInt(toPage, 10) || 0;
        const res = await extractMegaPdfPages(file, fP, tP, (done, tot) => {
          setStatusMsg(`📖 جاري قراءة صفحة ${done} من ${tot} (بدون حد أقصى للصفحات)...`);
        });
        if (!res.fullText.trim()) {
          throw new Error("ملف الـ PDF عبارة عن صور ممسوحة ضوئيًا بدون نص — استخدم زرار '📸 صوّر صفحات الكتاب' لقراءتها بالـ AI Vision!");
        }
        setMegaBookText(res.fullText);
        setMegaBookMeta(`📚 ${file.name} • ${res.extractedPages} من ${res.totalPages} صفحة (${res.fullText.length.toLocaleString()} حرف)`);
        if (!topic.trim()) setTopic(file.name.replace(/\.pdf$/i, ""));
        setStatusMsg(`✅ تم استخراج ${res.extractedPages} صفحة بنجاح! اضغط الآن على زر التصميم لتحويل الكتاب بالكامل.`);
      }
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "تعذر قراءة الملف");
      setStatusMsg("");
    } finally {
      setReadingBook(false);
      e.target.value = "";
    }
  };

  const handleBookPhotoOcr = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setReadingBook(true);
    setErrorMsg("");
    let collected = megaBookText ? megaBookText + "\n\n" : "";
    let okCount = 0;
    try {
      for (let i = 0; i < files.length; i++) {
        setStatusMsg(`📸 الذكاء الاصطناعي يقرأ صفحة الكتاب ${i + 1} من ${files.length}...`);
        const { base64, mimeType } = await compressImageForOcr(files[i]);
        const res = await fetch("/api/docs-suite", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ mode: "ocrImage", imageBase64: base64, mimeType, lang: adLang }),
        });
        const json = await res.json();
        if (res.ok && json?.text) {
          collected += `[صفحة مصورة ${i + 1}]\n${String(json.text)}\n\n`;
          okCount++;
        }
      }
      if (okCount === 0) throw new Error("تعذر قراءة النص من الصور، جرب صورة أوضح");
      setMegaBookText(collected.trim());
      setMegaBookMeta(`📸 ${okCount} صفحة كتاب مصوّرة (${collected.length.toLocaleString()} حرف)`);
      if (!topic.trim()) setTopic("ملخص واختبار صفحات الكتاب المصورة");
      setStatusMsg(`✅ تمت قراءة ${okCount} صفحة كتاب بنجاح!`);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "خطأ أثناء قراءة الصور");
      setStatusMsg("");
    } finally {
      setReadingBook(false);
      e.target.value = "";
    }
  };

  const handleGenerate = async () => {
    const combinedSource = megaBookText.trim()
      ? (topic.trim() ? `العنوان المطلوب: ${topic.trim()}\n\n` : "") + megaBookText.trim()
      : topic.trim();
    if (!combinedSource || loading) return;
    setLoading(true);
    setErrorMsg("");
    setStatusMsg("");
    try {
      let finalPayloadText = combinedSource;

      // V60 MAP-REDUCE ENGINE FOR 200+ / 500+ PAGE BOOKS!
      if (combinedSource.length > 11000) {
        const chunks = splitMegaBookIntoChunks(combinedSource, 10000);
        const distilledParts: string[] = [];
        for (let i = 0; i < chunks.length; i++) {
          setStatusMsg(`🧠 محرك الكتب الضخمة يحلل ${chunks[i].label} (تغطية شاملة من أول صفحة لآخر صفحة)...`);
          try {
            const cRes = await fetch("/api/docs-suite", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                mode: "chunkDistill",
                chunkText: chunks[i].text,
                chunkLabel: chunks[i].label,
                lang: adLang,
              }),
            });
            const cJson = await cRes.json();
            if (cRes.ok && cJson?.summary) {
              distilledParts.push(`### ${chunks[i].label}\n${String(cJson.summary)}`);
            }
          } catch {
            // continue remaining chapters
          }
        }
        if (distilledParts.length > 0) {
          finalPayloadText =
            (topic.trim() ? `عنوان الكتاب: ${topic.trim()}\n\n` : "") +
            distilledParts.join("\n\n");
        }
      }

      setStatusMsg("✨ جاري بناء التصميم النهائي الاحترافي...");
      const res = await fetch("/api/docs-suite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode,
          topic: finalPayloadText,
          lang: adLang,
          count: itemCount,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json?.ok) throw new Error(json?.error || `Status ${res.status}`);
      if (mode === "slides") {
        const newDeck = json.data as DeckData;
        setDeck(newDeck);
        setSlideIdx(0);
        setAutoPlayDeck(false);
        void draw4kArtForDeck(newDeck, artStyle);
      } else if (mode === "pdf") {
        const newPdf = json.data as PdfDocData;
        setPdfDoc(newPdf);
        void drawIllustrationsForPdf(newPdf);
      } else if (mode === "infographic") {
        setInfoData(json.data as InfographicData);
      } else if (mode === "podcast") {
        setPodcastData(json.data as PodcastData);
        setPodcastAudioUrl(null);
      } else if (mode === "mindmap") {
        setMindMapData(json.data as MindMapData);
      } else if (mode === "flashcards") {
        setFlashcardsData(json.data as FlashcardsData);
        setCardIdx(0);
        setCardFlipped(false);
        setMasteredCards({});
      } else {
        setExamData(json.data as ExamData);
        setAnswers({});
        setSubmittedExam(false);
      }
      setStatusMsg("✅ تم تحويل المحتوى بنجاح!");
    } catch (e: unknown) {
      setErrorMsg(e instanceof Error ? e.message : "حدث خطأ أثناء الإنشاء");
      setStatusMsg("");
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPptx = async () => {
    if (!deck || exportingPptx) return;
    setExportingPptx(true);
    setErrorMsg("");
    try {
      await exportRealPptxV59(deck, deckTheme, brandName, adLang === "ar", transitionStyle);
    } catch (e: unknown) {
      setErrorMsg(e instanceof Error ? e.message : "تعذر تصدير PowerPoint");
    } finally {
      setExportingPptx(false);
    }
  };

  const handleExportDeckVideo = async () => {
    if (!deck || exportingDeckVideo) return;
    setExportingDeckVideo(true);
    setDeckVideoUrl(null);
    setDeckVideoPct(4);
    setErrorMsg("");
    try {
      const res = await exportDeckToNarratedMp4V63({
        deck,
        themeKey: deckTheme,
        brandFooter: brandName,
        isRtl: adLang === "ar",
        transitionStyle,
        onProgress: (msg, pct) => {
          setStatusMsg(msg);
          setDeckVideoPct(pct);
        },
      });
      const url = replaceTrackedBlobUrl("docs:video", res.blob);
      setDeckVideoUrl(url);
      setDeckVideoPct(100);
      setStatusMsg(`✅ تم تحويل الباوربوينت لفيديو MP4 مشروح (${res.durationSec.toFixed(1)} ثانية — بدون موسيقى)!`);
    } catch (e: unknown) {
      setErrorMsg(e instanceof Error ? e.message : "تعذر تصدير فيديو الباوربوينت");
    } finally {
      setExportingDeckVideo(false);
    }
  };

  const updateCurrentSlide = (patch: Partial<DeckData["slides"][number]>) => {
    if (!deck) return;
    const safeI = Math.min(slideIdx, deck.slides.length - 1);
    const next = deck.slides.slice();
    next[safeI] = { ...next[safeI], ...patch };
    setDeck({ ...deck, slides: next });
  };

  const handleUploadSlideImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !deck) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        updateCurrentSlide({ imageUrl: reader.result });
      }
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const redrawSingleSlide = async () => {
    if (!deck || drawingSlideArt) return;
    const safeI = Math.min(slideIdx, deck.slides.length - 1);
    const s = deck.slides[safeI];
    setDrawingSlideArt(true);
    setStatusMsg(`🎨 جاري إعادة رسم الشريحة ${safeI + 1} بأسلوب 4K...`);
    try {
      const reqMode: SlideArtStyle = s.layout === "map" || s.isMap ? "map4k" : artStyle;
      const artRes = await fetch("/api/scene-art", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: s.mapRegion || s.title || deck.deckTitle,
          narration: s.imagePrompt || s.subtitle || (s.bullets || []).join(" "),
          mode: reqMode,
          ratio: "16:9",
        }),
      });
      const artJson = await artRes.json();
      if (artRes.ok && artJson?.dataUrl) {
        updateCurrentSlide({ imageUrl: String(artJson.dataUrl) });
        setStatusMsg("✅ تم تحديث صورة الشريحة بنجاح!");
      }
    } catch {
      setErrorMsg("تعذر إعادة رسم الشريحة");
    } finally {
      setDrawingSlideArt(false);
    }
  };

  const drawIllustrationsForPdf = async (targetDoc: PdfDocData) => {
    if (!targetDoc || !targetDoc.sections || targetDoc.sections.length === 0) return;
    setDrawingPdfArt(true);
    const nextSecs = targetDoc.sections.slice();
    try {
      const maxToDraw = Math.min(4, nextSecs.length);
      for (let i = 0; i < maxToDraw; i++) {
        const sec = nextSecs[i];
        setStatusMsg(`🎨 جاري رسم توضيح تعليمي مبهر للفقرة ${i + 1} من ${maxToDraw}...`);
        try {
          const artRes = await fetch("/api/scene-art", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              title: sec.heading || targetDoc.docTitle,
              narration: sec.imagePrompt || sec.body || sec.heading,
              mode: i % 2 === 0 ? "ultra4k" : "engraved4k",
              ratio: "16:9",
            }),
          });
          const artJson = await artRes.json();
          if (artRes.ok && artJson?.dataUrl) {
            nextSecs[i] = { ...sec, imageUrl: String(artJson.dataUrl) };
            setPdfDoc({ ...targetDoc, sections: nextSecs.slice() });
          }
        } catch {
          // continue remaining sections
        }
      }
      setStatusMsg("✅ تم تجهيز مذكرة الـ PDF بالرسومات التوضيحية والألوان التحفيزية!");
    } finally {
      setDrawingPdfArt(false);
    }
  };

  const synthesizeTwoHostPodcast = async () => {
    if (!podcastData || !podcastData.turns || podcastData.turns.length === 0 || renderingPodcast) return;
    setRenderingPodcast(true);
    setErrorMsg("");
    setStatusMsg("🎙️ جاري تسجيل حوار البودكاست بصوتين بشريين (مذيع + مذيعة بدون موسيقى)...");
    try {
      const { audioCtx, stopKeepAlive } = await createUnlockedExportAudio();
      const clips: ScheduledVoiceClip[] = [];
      let cursor = 0.2;
      try {
        for (let i = 0; i < podcastData.turns.length; i++) {
          const turn = podcastData.turns[i];
          setStatusMsg(`🎙️ تسجيل جملة ${i + 1} من ${podcastData.turns.length} (${turn.name})...`);
          const voiceId = turn.speaker === "female" ? "Kore" : "Charon";
          const styleStr = adLang === "en" ? "warm natural podcast host" : "حوار بودكاست مصري طبيعي ودافي";
          const buf = await fetchSceneVoiceBuffer(turn.line, voiceId, styleStr, audioCtx);
          if (buf) {
            clips.push({ buf, startSec: cursor });
            cursor += buf.duration + 0.22;
          }
        }
        if (clips.length === 0) throw new Error("تعذر توليد الصوت، حاول مرة أخرى");
        const master = mixVoiceClipsToSingleMasterBuffer(clips, cursor + 0.5, audioCtx);
        if (!master) throw new Error("تعذر دمج صوت البودكاست");
        const wavBlob = encodeAudioBufferToWavBlob(master);
        const url = replaceTrackedBlobUrl("docs:podcast", wavBlob);
        setPodcastAudioUrl(url);
        setStatusMsg("✅ حلقة البودكاست الحوارية جاهزة للاستماع والتحميل الآن!");
      } finally {
        stopKeepAlive();
        try {
          await audioCtx.close();
        } catch {
          // ignore
        }
      }
    } catch (e: unknown) {
      setErrorMsg(e instanceof Error ? e.message : "خطأ أثناء تسجيل البودكاست");
      setStatusMsg("");
    } finally {
      setRenderingPodcast(false);
    }
  };

  const handleDownloadMindMap = () => {
    if (!mindMapCanvasRef.current) return;
    const link = document.createElement("a");
    link.download = `wamda-mindmap-${Date.now()}.png`;
    link.href = mindMapCanvasRef.current.toDataURL("image/png");
    link.click();
  };

  const handleDownloadInfographic = () => {
    if (!infoCanvasRef.current) return;
    const link = document.createElement("a");
    link.download = `wamda-infographic-${Date.now()}.png`;
    link.href = infoCanvasRef.current.toDataURL("image/png");
    link.click();
  };

  const printHtmlSheet = (htmlBody: string, docTitle: string) => {
    const win = window.open("", "_blank");
    if (!win) {
      window.print();
      return;
    }
    win.document.write(`<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>${docTitle}</title>
      <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;700;900&display=swap" rel="stylesheet">
      <style>
        @page { size: A4 portrait; margin: 14mm; }
        body { font-family: 'Cairo', Arial, sans-serif; color: #0f172a; background: #fff; margin: 0; padding: 18px; line-height: 1.75; }
        .banner { background: linear-gradient(135deg, #1e1b4b, #0f172a); color: #fff; padding: 22px; border-radius: 16px; margin-bottom: 18px; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
        .badge { display: inline-block; background: #f59e0b; color: #0f172a; font-weight: 900; padding: 3px 12px; border-radius: 99px; font-size: 12px; }
        h1 { margin: 8px 0 4px; font-size: 24px; }
        h2 { color: #1e1b4b; font-size: 18px; margin-top: 18px; border-right: 4px solid #4f46e5; padding-right: 10px; }
        .summary { background: #eef2ff; border-right: 4px solid #4f46e5; padding: 14px; border-radius: 12px; margin-bottom: 16px; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
        .callout { background: #fffbeb; border: 1px solid #f59e0b; padding: 10px 14px; border-radius: 10px; font-weight: 700; margin-top: 8px; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
        table { width: 100%; border-collapse: collapse; margin-top: 14px; font-size: 13px; }
        th { background: #0f172a; color: #fff; padding: 8px; border: 1px solid #334155; text-align: right; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
        td { padding: 8px; border: 1px solid #cbd5e1; }
        .qcard { border: 1px solid #cbd5e1; border-radius: 12px; padding: 12px; margin-bottom: 12px; break-inside: avoid; }
        .ans { background: #dcfce7; border: 1px solid #16a34a; padding: 4px 10px; border-radius: 8px; font-weight: 700; display: inline-block; margin-top: 6px; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
        footer { margin-top: 24px; padding-top: 10px; border-top: 1px solid #cbd5e1; font-size: 11px; color: #64748b; display: flex; justify-content: space-between; }
      </style></head><body>${htmlBody}<script>setTimeout(function(){ window.print(); }, 450);</script></body></html>`);
    win.document.close();
  };

  const handlePrintPdfDoc = () => {
    if (!pdfDoc) return;
    const pt = PDF_THEMES[pdfTheme] || PDF_THEMES.royalGold;
    const secsHtml = (pdfDoc.sections || [])
      .map(
        (s, idx) =>
          `<div style="break-inside:avoid;background:#fff;border:1.5px solid ${pt.border};border-radius:16px;padding:16px;margin-bottom:14px;box-shadow:0 4px 12px rgba(15,23,42,0.05);">
            <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid ${pt.accentLight};padding-bottom:8px;margin-bottom:10px;">
              <h2 style="margin:0;border:none;padding:0;color:${pt.accent};font-size:18px;">${s.icon || "📘"} ${idx + 1}. ${s.heading}</h2>
              <span style="font-size:11px;color:#475569;border:1px solid ${pt.border};padding:2px 10px;border-radius:99px;">☐ تم الفهم</span>
            </div>
            ${
              s.imageUrl
                ? `<div style="margin:10px 0 12px;text-align:center;"><img src="${s.imageUrl}" style="max-width:100%;max-height:210px;border-radius:12px;border:2px solid ${pt.border};object-fit:cover;"/></div>`
                : ""
            }
            <p style="margin:0 0 8px;font-size:13.5px;">${s.body}</p>
            ${
              s.bullets && s.bullets.length
                ? `<ul style="margin:6px 0 10px;padding-right:20px;">${s.bullets.map((b) => `<li style="margin-bottom:4px;font-size:13px;">${b}</li>`).join("")}</ul>`
                : ""
            }
            ${
              s.memoryHook
                ? `<div style="background:${pt.accentLight};border-right:4px solid ${pt.accent};padding:8px 12px;border-radius:10px;font-size:12.5px;font-weight:700;margin-top:8px;-webkit-print-color-adjust:exact;print-color-adjust:exact;">🧠 حيلة تثبيت المعلومة: ${s.memoryHook}</div>`
                : ""
            }
            ${s.callout ? `<div class="callout" style="margin-top:8px;">💡 ${s.callout}</div>` : ""}
          </div>`
      )
      .join("");
    const tblHtml =
      pdfDoc.tableHeaders && pdfDoc.tableHeaders.length && pdfDoc.tableRows
        ? `<table style="border-radius:12px;overflow:hidden;"><thead><tr>${pdfDoc.tableHeaders.map((h) => `<th style="background:${pt.accent};">${h}</th>`).join("")}</tr></thead><tbody>${pdfDoc.tableRows
            .map((r, ri) => `<tr style="background:${ri % 2 === 0 ? "#ffffff" : pt.accentLight};">${r.map((c) => `<td>${c}</td>`).join("")}</tr>`)
            .join("")}</tbody></table>`
        : "";
    const win = window.open("", "_blank");
    if (!win) {
      window.print();
      return;
    }
    win.document.write(`<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>${pdfDoc.docTitle || "Wamda PDF"}</title>
      <link href="https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&family=Cairo:wght@400;700;900&family=Tajawal:wght@400;700;800&display=swap" rel="stylesheet">
      <style>
        @page { size: A4 portrait; margin: 12mm; }
        body { font-family: ${pt.fontCss}; color: #0f172a; background: ${pt.pageBg}; margin: 0; padding: 14px; line-height: 1.78; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
        .banner { background: ${pt.bannerCss}; color: #fff; padding: 24px; border-radius: 20px; margin-bottom: 16px; }
        .badge { display: inline-block; background: ${pt.badgeBg}; color: ${pt.badgeText}; font-weight: 900; padding: 4px 14px; border-radius: 99px; font-size: 12px; }
        h1 { margin: 10px 0 4px; font-size: 25px; }
        .quote { background: rgba(255,255,255,0.14); border-radius: 12px; padding: 8px 14px; margin-top: 12px; font-size: 12.5px; font-weight: 700; }
        .summary { background: ${pt.accentLight}; border-right: 5px solid ${pt.accent}; padding: 14px; border-radius: 14px; margin-bottom: 16px; }
        .callout { background: #fffbeb; border: 1.5px solid #f59e0b; padding: 9px 14px; border-radius: 10px; font-weight: 700; font-size: 12.5px; }
        table { width: 100%; border-collapse: collapse; margin-top: 14px; font-size: 12.5px; }
        th { color: #fff; padding: 9px; border: 1px solid ${pt.border}; text-align: right; }
        td { padding: 8px; border: 1px solid ${pt.border}; }
        footer { margin-top: 22px; padding-top: 10px; border-top: 1.5px solid ${pt.border}; font-size: 11px; color: #64748b; display: flex; justify-content: space-between; }
      </style></head><body>
      <div class="banner">
        <span class="badge">✦ ${pdfDoc.badge || "مذكرة تفوّق احترافية"}</span>
        <h1>${pdfDoc.docTitle}</h1>
        <div style="opacity:0.92;">${pdfDoc.subtitle || ""}</div>
        ${pdfDoc.motivationQuote ? `<div class="quote">✨ ${pdfDoc.motivationQuote}</div>` : ""}
      </div>
      ${pdfDoc.executiveSummary ? `<div class="summary"><strong>📌 خريطة الدرس والملخص السريع:</strong><br/>${pdfDoc.executiveSummary}</div>` : ""}
      ${secsHtml}${tblHtml}
      ${pdfDoc.conclusion ? `<div class="callout" style="background:#ecfdf5;border-color:#10b981;margin-top:14px;">🏆 ${pdfDoc.conclusion}</div>` : ""}
      <footer><span>✦ ${brandName}</span><span>تاريخ الإصدار: ${new Date().toLocaleDateString("ar-EG")}</span></footer>
      <script>setTimeout(function(){ window.print(); }, 650);</script></body></html>`);
    win.document.close();
  };

  const handlePrintExamPdf = (withAnswers: boolean) => {
    if (!examData) return;
    const qsHtml = (examData.questions || [])
      .map(
        (q, i) =>
          `<div class="qcard"><strong>${i + 1}. ${q.question}</strong><ul>${(q.options || [])
            .map((o, oi) => `<li>${o}${withAnswers && oi === q.correctIndex ? " ✅" : ""}</li>`)
            .join("")}</ul>${
            withAnswers ? `<div class="ans">💡 الإجابة والشرح: ${q.explanation}</div>` : ""
          }</div>`
      )
      .join("");
    const html = `
      <div class="banner"><span class="badge">${withAnswers ? "🔑 نموذج الإجابة" : "📝 ورقة الامتحان"}</span><h1>${examData.examTitle}</h1><div>${examData.subject} • ${examData.questions.length} أسئلة • الزمن: ${examData.durationMin || 15} دقيقة</div></div>
      ${!withAnswers ? `<p><strong>اسم الطالب:</strong> ..................................................... &nbsp;&nbsp; <strong>الدرجة:</strong> ....... / ${examData.questions.length}</p>` : ""}
      ${qsHtml}
      <footer><span>✦ ${brandName}</span><span>${new Date().toLocaleDateString("ar-EG")}</span></footer>`;
    printHtmlSheet(html, examData.examTitle || "Wamda Exam");
  };

  const examTotal = examData?.questions?.length || 0;
  let examScore = 0;
  if (examData && submittedExam) {
    for (let i = 0; i < examData.questions.length; i++) {
      if (answers[i] === examData.questions[i].correctIndex) examScore++;
    }
  }
  // WAMDA V119 IMPERIAL: Voice Topic Dictation + Viral Deck/Lesson Publish Pack
  const handleToggleDocVoiceV119 = () => {
    if (dictatingTopicV119 && stopDocDictRefV119.current) {
      stopDocDictRefV119.current();
      stopDocDictRefV119.current = null;
      setDictatingTopicV119(false);
      return;
    }
    setDictatingTopicV119(true);
    const stop = startArabicVoiceDictationV119({
      lang: isEn ? "en-US" : "ar-EG",
      onTranscript: (txt) => {
        setTopic((prev) => (prev ? `${prev} ${txt}` : txt));
        setStatusMsg(isEn ? "🎤 Voice topic captured!" : "🎤 تم التقاط موضوع العرض/المذكرة بصوتك!");
      },
      onEnd: () => {
        setDictatingTopicV119(false);
        stopDocDictRefV119.current = null;
      },
      onError: (msg) => {
        setDictatingTopicV119(false);
        setErrorMsg(msg);
      },
    });
    stopDocDictRefV119.current = stop;
    if (!stop) setDictatingTopicV119(false);
  };

  const handleShareDocPackV119 = async () => {
    const pack = buildImperialPublishPackV119({
      studio: "docssuite",
      topic: topic || "عرض تقديمي ومذكرة مراجعة ذكية",
      brand: brandName || "ومضة ستوديو PRO",
      isEn,
    });
    const res = await shareMediaNativeV119({
      title: pack.titles[0],
      text: pack.fullCopyText,
    });
    setStatusMsg(
      res === "shared"
        ? isEn
          ? "📤 Shared Presentation Publish Pack!"
          : "📤 تم فتح المشاركة الفورية لحزمة النشر!"
        : isEn
        ? "📋 Copied Viral Presentation Pack!"
        : "📋 تم نسخ حزمة النشر الاحترافية (العناوين + الوصف + 12 هاشتاج)!"
    );
  };

  const examPct = examTotal > 0 ? Math.round((examScore / examTotal) * 100) : 0;

  return (
    <div className="space-y-3">
      {/* 4-in-1 Sub-Mode Switcher */}
      <div className="rounded-3xl bg-gradient-to-br from-white/[0.05] via-black/90 to-amber-500/[0.05] border border-indigo-400/35 p-3.5 space-y-3">
        <div>
          <h3 className="text-sm font-black text-white">
            {isEn
              ? "📚 PowerPoint • PDF • Infographic • Exam Auto-Grader"
              : "📚 استوديو العروض والـ PDF والإنفوجرافيك والامتحانات 3.0 PRO"}
          </h3>
          <p className="text-[10px] text-indigo-200/80">
            {isEn
              ? "Design real .pptx decks, printable A4 PDFs, HD infographics, and auto-graded exams"
              : "صمّم عروض بوربوينت (.pptx) حقيقية، ملفات PDF فاخرة، إنفوجرافيك HD، وامتحانات بتصحيح تلقائي وشهادة"}
          </p>
        </div>

        {/* WAMDA V119 IMPERIAL: 6 Academic & Business Blueprints + Voice Mic + Share Pack */}
        <div className="rounded-2xl bg-gradient-to-r from-indigo-500/15 via-amber-500/10 to-emerald-500/10 border border-amber-400/30 p-2.5 space-y-2">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="text-[11px] font-black text-amber-200">
              👑 {isEn ? "Imperial Instant Blueprints (Android-Standard MP4 Ready)" : "قوالب إمبراطورية فورية (بوربوينت + PDF + فيديو MP4)"}
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleToggleDocVoiceV119}
                className={`px-2.5 py-1 rounded-lg text-[10.5px] font-black border transition ${
                  dictatingTopicV119
                    ? "bg-rose-500/30 border-rose-400 text-rose-100 animate-pulse"
                    : "bg-amber-400/15 border-amber-300/40 text-amber-200 hover:bg-amber-400/25"
                }`}
              >
                {dictatingTopicV119 ? "⏹️ إيقاف" : "🎤 املِ الموضوع بصوتك"}
              </button>
              <button
                type="button"
                onClick={handleShareDocPackV119}
                className="px-2.5 py-1 rounded-lg text-[10.5px] font-black bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 hover:bg-emerald-500/30 transition"
              >
                📤 {isEn ? "Share Pack" : "حزمة النشر"}
              </button>
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
            {DOCS_BLUEPRINTS_V119.map((bp) => (
              <button
                key={bp.id}
                type="button"
                onClick={() => {
                  setTopic(bp.prompt);
                  setErrorMsg("");
                  setStatusMsg(`👑 تم تحميل قالب: ${bp.labelAr}`);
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

        <DocsSlidesPro30
          isEn={isEn}
          activeMode={mode}
          onApplyBlueprint={(bp) => {
            setMode(bp.mode);
            setTopic(isEn ? bp.topicEn : bp.topicAr);
            setItemCount(bp.count);
            setErrorMsg("");
          }}
        />

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
          {[
            { id: "slides" as DocsMode, icon: "📊", label: "بوربوينت .pptx" },
            { id: "pdf" as DocsMode, icon: "📄", label: "مصمم PDF" },
            { id: "infographic" as DocsMode, icon: "🎨", label: "إنفوجرافيك HD" },
            { id: "exam" as DocsMode, icon: "📝", label: "امتحان وتصحيح" },
            { id: "podcast" as DocsMode, icon: "🎙️", label: "بودكاست حواري" },
            { id: "mindmap" as DocsMode, icon: "🧠", label: "خريطة ذهنية HD" },
            { id: "flashcards" as DocsMode, icon: "🃏", label: "بطاقات مذاكرة" },
          ].map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => {
                setMode(m.id);
                setErrorMsg("");
              }}
              className={`py-2 px-2 rounded-xl text-[11px] font-black border transition ${
                mode === m.id
                  ? "bg-gradient-to-r from-indigo-500 to-amber-500 text-slate-950 border-amber-300 shadow-lg"
                  : "bg-white/5 border-white/10 text-white/75"
              }`}
            >
              {m.icon} {m.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <input
            value={brandName}
            onChange={(e) => setBrandName(e.target.value)}
            placeholder="اسمك أو اسم مدرستك/قناتك"
            className="rounded-xl bg-black/40 border border-white/15 px-3 py-2 text-xs text-white"
          />
          {(mode === "slides" || mode === "exam") && (
            <div className="flex items-center justify-between rounded-xl bg-black/40 border border-white/15 px-3 py-2 text-xs">
              <span className="text-white/75 font-bold">
                {mode === "slides" ? "عدد الشرائح:" : "عدد الأسئلة:"}
              </span>
              <select
                value={itemCount}
                onChange={(e) => setItemCount(Number(e.target.value))}
                className="bg-transparent text-amber-300 font-black outline-none"
              >
                {(mode === "exam" ? [5, 10, 15, 25, 40] : [5, 7, 10, 15, 20, 30]).map((n) => (
                  <option key={n} value={n} className="bg-slate-900">
                    {n}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* V60 MEGA-BOOK 200+ PAGES PDF & BOOK PHOTO READER */}
        <div className="rounded-2xl bg-black/35 border border-amber-400/35 p-3 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-black text-amber-300">
              📚 محرك الكتب الضخمة (يدعم 200+ و500+ صفحة PDF أو صور كتاب!)
            </span>
            {megaBookText && (
              <button
                type="button"
                onClick={() => {
                  setMegaBookText("");
                  setMegaBookMeta("");
                  setStatusMsg("");
                }}
                className="text-[10px] font-bold text-rose-300"
              >
                ✕ مسح الكتاب
              </button>
            )}
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            <label className="cursor-pointer rounded-xl bg-gradient-to-r from-amber-500/25 to-orange-500/25 border border-amber-400/50 py-2 px-2 text-center text-[11px] font-black text-amber-100">
              {readingBook ? "⏳ جاري القراءة..." : "📄 ارفع ملف PDF (حتى 500 صفحة)"}
              <input
                type="file"
                accept=".pdf,.txt,.md,application/pdf,text/plain"
                onChange={handleMegaPdfUpload}
                disabled={readingBook}
                className="hidden"
              />
            </label>
            <label className="cursor-pointer rounded-xl bg-gradient-to-r from-sky-500/25 to-indigo-500/25 border border-sky-400/50 py-2 px-2 text-center text-[11px] font-black text-sky-100">
              {readingBook ? "⏳ جاري القراءة..." : "📸 صوّر صفحات كتاب (AI OCR)"}
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleBookPhotoOcr}
                disabled={readingBook}
                className="hidden"
              />
            </label>
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            <input
              type="number"
              min={1}
              value={fromPage}
              onChange={(e) => setFromPage(e.target.value)}
              placeholder="من صفحة (اختياري — افتراضي 1)"
              className="rounded-lg bg-black/45 border border-white/15 px-2.5 py-1.5 text-[10px] text-white"
            />
            <input
              type="number"
              min={1}
              value={toPage}
              onChange={(e) => setToPage(e.target.value)}
              placeholder="إلى صفحة (اتركه فارغ لكل الكتاب)"
              className="rounded-lg bg-black/45 border border-white/15 px-2.5 py-1.5 text-[10px] text-white"
            />
          </div>
          {megaBookMeta && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-emerald-950/60 border border-emerald-400/40 px-2.5 py-1.5 text-[10px] font-bold text-emerald-200">
              <span>{megaBookMeta}</span>
              <button
                type="button"
                onClick={() => {
                  savePendingStudioScript(megaBookText.slice(0, 4500), "whiteboard", brandName);
                  setStatusMsg("✅ تم نسخ نص الكتاب لاستوديو أنيميشن السبورة — اضغط على تبويب أنيميشن بورد فوق!");
                }}
                className="rounded-lg bg-emerald-400 px-2 py-0.5 text-[9px] font-black text-slate-950"
              >
                🖍️ أرسله لفيديو أنيميشن
              </button>
            </div>
          )}
          {statusMsg && (
            <div className="rounded-xl bg-indigo-950/70 border border-indigo-400/35 px-2.5 py-1.5 text-[11px] font-bold text-indigo-100">
              {statusMsg}
            </div>
          )}
        </div>

        <textarea
          rows={3}
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          placeholder={
            mode === "slides"
              ? "اكتب عنوان العرض أو الصق محتوى الدرس لتحويله لعرض PowerPoint عالمي..."
              : mode === "pdf"
              ? "اكتب موضوع المذكرة أو التقرير أو الكتاب المصغّر..."
              : mode === "infographic"
              ? "اكتب الفكرة اللي عايز تحولها لإنفوجرافيك احترافي..."
              : "اكتب اسم الدرس أو الصق فقرة من المنهج لصناعة امتحان وتصحيحه تلقائيًا..."
          }
          className="w-full rounded-2xl bg-black/45 border border-white/15 p-3 text-xs text-white placeholder:text-white/40"
        />

        <div className="flex flex-wrap gap-1.5">
          {SAMPLE_PROMPTS[mode].map((sp, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setTopic(sp)}
              className="rounded-full bg-white/[0.06] border border-white/15 px-2.5 py-1 text-[10px] font-bold text-amber-200"
            >
              ✨ {sp.slice(0, 38)}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={handleGenerate}
          disabled={loading || readingBook || (!topic.trim() && !megaBookText.trim())}
          className="w-full rounded-2xl bg-gradient-to-r from-indigo-500 via-fuchsia-500 to-amber-400 py-3 text-xs font-black text-slate-950 shadow-xl disabled:opacity-50"
        >
          {loading
            ? "⏳ جاري التصميم بالذكاء الاصطناعي..."
            : mode === "slides"
            ? "📊 صمّم عرض PowerPoint عالمي الآن"
            : mode === "pdf"
            ? "📄 صمّم ملف PDF فاخر للطباعة"
            : mode === "infographic"
            ? "🎨 صمّم إنفوجرافيك عالي الدقة (PNG)"
            : mode === "podcast"
            ? "🎙️ اصنع بودكاست حواري (مذيع + مذيعة)"
            : mode === "mindmap"
            ? "🧠 ارسم خريطة ذهنية احترافية HD"
            : mode === "flashcards"
            ? "🃏 أنشئ بطاقات المذاكرة الذكية 3D"
            : "📝 أنشئ الامتحان التفاعلي + التصحيح الذكي"}
        </button>

        {errorMsg && (
          <div className="rounded-xl bg-rose-950/60 border border-rose-400/40 p-2 text-center text-xs font-bold text-rose-200">
            ⚠️ {errorMsg}
          </div>
        )}
      </div>

      {/* MODE 1 RESULT: POWERPOINT STUDIO (V62 4K ENGRAVED + MAPS + TRANSITIONS) */}
      {mode === "slides" && deck && deck.slides && deck.slides.length > 0 && (
        <div className="rounded-3xl bg-white/[0.04] border border-amber-400/30 p-4 space-y-3">
          <style>{`
            @keyframes wamdaFadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
            @keyframes wamdaPushIn { from { opacity: 0; transform: translateX(28px); } to { opacity: 1; transform: translateX(0); } }
            @keyframes wamdaZoomIn { from { opacity: 0; transform: scale(0.92); } to { opacity: 1; transform: scale(1); } }
            @keyframes wamdaWipeIn { from { clip-path: inset(0 100% 0 0); opacity: 0.4; } to { clip-path: inset(0 0 0 0); opacity: 1; } }
          `}</style>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-xs font-black text-amber-300">📊 {deck.deckTitle}</h4>
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setAutoPlayDeck((p) => !p)}
                className={`rounded-xl px-2.5 py-2 text-[11px] font-black border ${
                  autoPlayDeck
                    ? "bg-amber-400 text-slate-950 border-amber-300"
                    : "bg-white/10 text-white border-white/15"
                }`}
              >
                {autoPlayDeck ? "⏸️ إيقاف العرض" : "▶️ عرض سينمائي"}
              </button>
              <button
                type="button"
                onClick={handleDownloadPptx}
                disabled={exportingPptx || drawingSlideArt}
                className="rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-black text-slate-950 disabled:opacity-50"
              >
                {exportingPptx ? "⏳ جاري التصدير..." : "⬇️ تحميل PowerPoint 4K (.pptx)"}
              </button>
              <button
                type="button"
                onClick={handleExportDeckVideo}
                disabled={exportingDeckVideo || drawingSlideArt}
                className="rounded-xl bg-gradient-to-r from-fuchsia-500 to-amber-400 px-3 py-2 text-xs font-black text-slate-950 disabled:opacity-50"
              >
                {exportingDeckVideo ? `🎬 ${deckVideoPct}%` : "🎬 تصدير فيديو MP4 مشروح"}
              </button>
            </div>
          </div>

          {/* 6 Distinctive 4K Luxury Backgrounds */}
          <div className="space-y-1">
            <div className="text-[10px] font-bold text-white/70">🎨 خلفيات مميزة 4K:</div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
              {(Object.keys(DECK_THEMES) as DeckThemeKey[]).map((tk) => (
                <button
                  key={tk}
                  type="button"
                  onClick={() => setDeckTheme(tk)}
                  className={`py-1.5 px-2 rounded-xl text-[10px] font-black border transition ${
                    deckTheme === tk
                      ? "bg-amber-500/25 border-amber-400 text-white shadow"
                      : "bg-white/5 border-white/10 text-white/70"
                  }`}
                >
                  {DECK_THEMES[tk].ar}
                </button>
              ))}
            </div>
          </div>

          {/* Art Style (Engraved 4K / Ultra 4K / Maps) + Entrance Transition Picker */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div className="rounded-2xl bg-black/35 border border-white/10 p-2 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-amber-200">🏛️ ستايل الرسومات 4K:</span>
                <button
                  type="button"
                  disabled={drawingSlideArt}
                  onClick={() => void draw4kArtForDeck(deck, artStyle)}
                  className="rounded-lg bg-amber-400/20 border border-amber-400/50 px-2 py-0.5 text-[9px] font-black text-amber-200 disabled:opacity-50"
                >
                  {drawingSlideArt ? "⏳ جاري الرسم..." : "✨ إعادة رسم الشرائح"}
                </button>
              </div>
              <div className="grid grid-cols-3 gap-1">
                {[
                  { id: "engraved4k" as SlideArtStyle, lbl: "🏛️ محفور 4K" },
                  { id: "ultra4k" as SlideArtStyle, lbl: "🎬 ألترا 4K" },
                  { id: "map4k" as SlideArtStyle, lbl: "🗺️ خرايط 4K" },
                ].map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => setArtStyle(st.id)}
                    className={`py-1 px-1.5 rounded-lg text-[9px] font-black border ${
                      artStyle === st.id
                        ? "bg-amber-400 text-slate-950 border-amber-300"
                        : "bg-white/5 border-white/10 text-white/75"
                    }`}
                  >
                    {st.lbl}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-2xl bg-black/35 border border-white/10 p-2 space-y-1.5">
              <div className="text-[10px] font-bold text-sky-200">✨ تأثيرات الدخول (Transitions):</div>
              <div className="grid grid-cols-5 gap-1">
                {[
                  { id: "autoMix" as SlideTransitionStyle, lbl: "🎭 تلقائي" },
                  { id: "fade" as SlideTransitionStyle, lbl: "✨ تلاشي" },
                  { id: "push" as SlideTransitionStyle, lbl: "🚀 دفع" },
                  { id: "wipe" as SlideTransitionStyle, lbl: "🌊 مسح" },
                  { id: "zoom" as SlideTransitionStyle, lbl: "🔍 تكبير" },
                ].map((tr) => (
                  <button
                    key={tr.id}
                    type="button"
                    onClick={() => setTransitionStyle(tr.id)}
                    className={`py-1 px-1 rounded-lg text-[9px] font-black border ${
                      transitionStyle === tr.id
                        ? "bg-sky-400 text-slate-950 border-sky-300"
                        : "bg-white/5 border-white/10 text-white/75"
                    }`}
                  >
                    {tr.lbl}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {(() => {
            const safeIdx = Math.min(slideIdx, deck.slides.length - 1);
            const sc = deck.slides[safeIdx];
            const th = DECK_THEMES[deckTheme] || DECK_THEMES.royalEngraved;
            const animName =
              transitionStyle === "push"
                ? "wamdaPushIn"
                : transitionStyle === "zoom"
                ? "wamdaZoomIn"
                : transitionStyle === "wipe"
                ? "wamdaWipeIn"
                : transitionStyle === "autoMix"
                ? ["wamdaFadeIn", "wamdaPushIn", "wamdaZoomIn", "wamdaWipeIn"][safeIdx % 4]
                : "wamdaFadeIn";

            return (
              <div
                key={`${safeIdx}-${deckTheme}-${transitionStyle}`}
                className="rounded-2xl p-4 min-h-[265px] border-2 flex flex-col justify-between overflow-hidden"
                style={{
                  background: th.cssPreviewBg,
                  color: `#${th.text}`,
                  borderColor: `#${th.accent}66`,
                  animation: `${animName} 0.48s cubic-bezier(0.22, 1, 0.36, 1) both`,
                }}
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-[10px] opacity-80">
                    <span className="font-bold">✦ {brandName}</span>
                    <span className="rounded-full px-2 py-0.5 text-[9px] font-black" style={{ backgroundColor: `#${th.accent}25`, color: `#${th.accent}` }}>
                      {sc.layout === "map" || sc.isMap ? "🗺️ خريطة 4K" : "4K ULTRA"} • {safeIdx + 1} / {deck.slides.length}
                    </span>
                  </div>
                  <div className="text-base font-black">{sc.title}</div>
                  {sc.subtitle && (
                    <div className="text-xs font-bold" style={{ color: `#${th.accent}` }}>
                      {sc.subtitle}
                    </div>
                  )}

                  {sc.layout === "map" || sc.isMap ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1 items-center">
                      <div className="rounded-xl overflow-hidden border-2" style={{ borderColor: `#${th.accent}` }}>
                        {sc.imageUrl ? (
                          <img src={sc.imageUrl} alt={sc.mapRegion || sc.title} className="w-full h-36 object-cover" />
                        ) : (
                          <div className="h-36 flex items-center justify-center text-xs font-bold opacity-75" style={{ backgroundColor: `#${th.card}` }}>
                            🗺️ جاري رسم الخريطة 4K...
                          </div>
                        )}
                      </div>
                      <div className="space-y-1.5">
                        {sc.mapRegion && (
                          <div className="inline-block rounded-full px-2.5 py-0.5 text-[10px] font-black" style={{ backgroundColor: `#${th.accent}`, color: th.isDark ? "#0A0C16" : "#FFFFFF" }}>
                            🗺️ {sc.mapRegion}
                          </div>
                        )}
                        {(sc.mapHighlights && sc.mapHighlights.length > 0 ? sc.mapHighlights : sc.bullets || []).slice(0, 4).map((mp, idx) => (
                          <div key={idx} className="rounded-lg px-2.5 py-1 text-[11px] font-bold" style={{ backgroundColor: `#${th.card}` }}>
                            📍 {mp}
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : sc.layout === "stats" && sc.stats && sc.stats.length > 0 ? (
                    <div className="grid grid-cols-3 gap-2 pt-1">
                      {sc.stats.slice(0, 3).map((st, idx) => (
                        <div
                          key={idx}
                          className="rounded-xl p-2.5 text-center border"
                          style={{ backgroundColor: `#${th.card}`, borderColor: `#${th.accent}55` }}
                        >
                          <div className="text-lg font-black" style={{ color: `#${th.accent}` }}>
                            {st.value}
                          </div>
                          <div className="text-[10px] mt-0.5 opacity-90">{st.label}</div>
                        </div>
                      ))}
                    </div>
                  ) : sc.layout === "compare" ? (
                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <div className="rounded-xl p-2.5 border" style={{ backgroundColor: `#${th.card}`, borderColor: `#${th.accent}55` }}>
                        <div className="text-xs font-black mb-1" style={{ color: `#${th.accent}` }}>
                          {sc.leftTitle}
                        </div>
                        {(sc.leftPoints || []).map((p, idx) => (
                          <div key={idx} className="text-[10px]">
                            • {p}
                          </div>
                        ))}
                      </div>
                      <div className="rounded-xl p-2.5 border" style={{ backgroundColor: `#${th.card}`, borderColor: `#${th.accent2}55` }}>
                        <div className="text-xs font-black mb-1" style={{ color: `#${th.accent2}` }}>
                          {sc.rightTitle}
                        </div>
                        {(sc.rightPoints || []).map((p, idx) => (
                          <div key={idx} className="text-[10px]">
                            • {p}
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className={`grid gap-2.5 pt-1 items-center ${sc.imageUrl ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-1"}`}>
                      {sc.imageUrl && (
                        <div className="rounded-xl overflow-hidden border-2 shadow-lg" style={{ borderColor: `#${th.accent}` }}>
                          <img src={sc.imageUrl} alt={sc.title} className="w-full h-36 object-cover" />
                        </div>
                      )}
                      <div className="space-y-1.5">
                        {(sc.bullets || []).slice(0, 4).map((b, idx) => (
                          <div
                            key={idx}
                            className="rounded-xl px-3 py-1.5 text-xs font-bold border"
                            style={{ backgroundColor: `#${th.card}`, borderColor: `#${th.accent}35` }}
                          >
                            {idx + 1}. {b}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
                {sc.speakerNote && (
                  <div className="mt-3 pt-2 border-t border-white/15 text-[10px] opacity-80">
                    🎙️ {sc.speakerNote}
                  </div>
                )}
              </div>
            );
          })()}

          {deckVideoUrl && (
            <div className="rounded-2xl bg-black/50 border border-fuchsia-400/40 p-3 space-y-2">
              <div className="text-xs font-black text-fuchsia-200">🎬 فيديو الشرح الجاهز من الباوربوينت (بدون موسيقى):</div>
              <video src={deckVideoUrl} controls className="w-full rounded-xl max-h-56 bg-black" />
              <a
                href={deckVideoUrl}
                download="wamda-slides-lesson.mp4"
                className="block w-full text-center rounded-xl bg-emerald-500 py-2 text-xs font-black text-slate-950"
              >
                ⬇️ تحميل فيديو الشرح (.mp4)
              </a>
            </div>
          )}

          {/* V63 CANVA-STYLE INLINE SLIDE EDITOR */}
          <div className="flex flex-wrap items-center justify-between gap-1.5">
            <button
              type="button"
              onClick={() => setEditingSlide((v) => !v)}
              className={`rounded-xl px-3 py-1.5 text-[11px] font-black border ${
                editingSlide
                  ? "bg-amber-400 text-slate-950 border-amber-300"
                  : "bg-white/10 text-amber-200 border-white/15"
              }`}
            >
              {editingSlide ? "✅ إغلاق محرر الشريحة" : "✏️ تعديل الشريحة (زي Canva)"}
            </button>
            <div className="flex gap-1.5">
              <label className="cursor-pointer rounded-xl bg-sky-500/20 border border-sky-400/40 px-2.5 py-1.5 text-[10px] font-black text-sky-200">
                🖼️ ارفع صورة/خريطة من جهازك
                <input type="file" accept="image/*" onChange={handleUploadSlideImage} className="hidden" />
              </label>
              <button
                type="button"
                disabled={drawingSlideArt}
                onClick={redrawSingleSlide}
                className="rounded-xl bg-amber-500/20 border border-amber-400/40 px-2.5 py-1.5 text-[10px] font-black text-amber-200 disabled:opacity-50"
              >
                🎨 أعد رسم هذه الشريحة
              </button>
            </div>
          </div>

          {editingSlide && (() => {
            const curS = deck.slides[Math.min(slideIdx, deck.slides.length - 1)];
            return (
              <div className="rounded-2xl bg-black/45 border border-amber-400/35 p-3 space-y-2">
                <input
                  value={curS.title || ""}
                  onChange={(e) => updateCurrentSlide({ title: e.target.value })}
                  placeholder="عنوان الشريحة"
                  className="w-full rounded-xl bg-white/5 border border-white/15 px-3 py-1.5 text-xs font-bold text-white"
                />
                <input
                  value={curS.subtitle || ""}
                  onChange={(e) => updateCurrentSlide({ subtitle: e.target.value })}
                  placeholder="العنوان الفرعي"
                  className="w-full rounded-xl bg-white/5 border border-white/15 px-3 py-1.5 text-xs text-amber-200"
                />
                <textarea
                  rows={3}
                  value={(curS.bullets || curS.mapHighlights || []).join("\n")}
                  onChange={(e) => {
                    const lines = e.target.value.split("\n").filter((l) => l.trim().length > 0);
                    if (curS.layout === "map" || curS.isMap) {
                      updateCurrentSlide({ mapHighlights: lines, bullets: lines });
                    } else {
                      updateCurrentSlide({ bullets: lines });
                    }
                  }}
                  placeholder="كل نقطة في سطر منفصل..."
                  className="w-full rounded-xl bg-white/5 border border-white/15 px-3 py-1.5 text-xs text-white"
                />
                <textarea
                  rows={2}
                  value={curS.speakerNote || ""}
                  onChange={(e) => updateCurrentSlide({ speakerNote: e.target.value })}
                  placeholder="نص الشرح الصوتي اللي هيقرأه المذيع في فيديو الشرح..."
                  className="w-full rounded-xl bg-white/5 border border-white/15 px-3 py-1.5 text-[11px] text-emerald-200"
                />
              </div>
            );
          })()}

          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => setSlideIdx((i) => Math.max(0, i - 1))}
              className="rounded-xl bg-white/10 px-3 py-1.5 text-xs font-black text-white"
            >
              ◀ السابقة
            </button>
            <span className="text-xs font-bold text-white/70">
              شريحة {slideIdx + 1} من {deck.slides.length}
            </span>
            <button
              type="button"
              onClick={() => setSlideIdx((i) => Math.min(deck.slides.length - 1, i + 1))}
              className="rounded-xl bg-white/10 px-3 py-1.5 text-xs font-black text-white"
            >
              التالية ▶
            </button>
          </div>
        </div>
      )}

      {/* MODE 2 RESULT: V63 MAGAZINE STUDENT PDF DESIGNER */}
      {mode === "pdf" && pdfDoc && (() => {
        const pt = PDF_THEMES[pdfTheme] || PDF_THEMES.royalGold;
        return (
          <div className="space-y-2.5">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handlePrintPdfDoc}
                className="flex-1 rounded-2xl bg-emerald-500 py-3 px-4 text-xs font-black text-slate-950 shadow-lg"
              >
                🖨️ حفظ / طباعة مذكرة PDF الفاخرة (A4 بالألوان والرسومات)
              </button>
              <button
                type="button"
                disabled={drawingPdfArt}
                onClick={() => void drawIllustrationsForPdf(pdfDoc)}
                className="rounded-2xl bg-amber-400/20 border border-amber-400/50 px-3 py-2 text-[11px] font-black text-amber-200 disabled:opacity-50"
              >
                {drawingPdfArt ? "⏳ جاري الرسم..." : "🎨 إعادة رسم صور الـ PDF"}
              </button>
            </div>

            {/* 4 Student-Inspiring Magazine PDF Themes */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
              {(Object.keys(PDF_THEMES) as PdfThemeKey[]).map((tk) => (
                <button
                  key={tk}
                  type="button"
                  onClick={() => setPdfTheme(tk)}
                  className={`py-1.5 px-2 rounded-xl text-[10px] font-black border transition ${
                    pdfTheme === tk
                      ? "bg-amber-400 text-slate-950 border-amber-300 shadow"
                      : "bg-white/5 border-white/10 text-white/75"
                  }`}
                >
                  {PDF_THEMES[tk].ar}
                </button>
              ))}
            </div>

            <div className="rounded-3xl text-slate-900 p-4 sm:p-5 space-y-4 shadow-2xl" style={{ backgroundColor: pt.pageBg }}>
              <div className="rounded-2xl text-white p-4 space-y-1.5" style={{ background: pt.bannerCss }}>
                <span
                  className="inline-block rounded-full px-3 py-0.5 text-[10px] font-black"
                  style={{ backgroundColor: pt.badgeBg, color: pt.badgeText }}
                >
                  ✦ {pdfDoc.badge || "مذكرة تفوّق احترافية"}
                </span>
                <h4 className="text-lg font-black">{pdfDoc.docTitle}</h4>
                <p className="text-xs opacity-90">{pdfDoc.subtitle}</p>
                {pdfDoc.motivationQuote && (
                  <div className="mt-2 rounded-xl bg-white/15 px-3 py-1.5 text-[11px] font-bold">
                    ✨ {pdfDoc.motivationQuote}
                  </div>
                )}
              </div>

              {pdfDoc.executiveSummary && (
                <div
                  className="rounded-xl p-3 text-xs text-slate-800"
                  style={{ backgroundColor: pt.accentLight, borderRight: `4px solid ${pt.accent}` }}
                >
                  <strong>📌 خريطة الدرس والملخص السريع:</strong> {pdfDoc.executiveSummary}
                </div>
              )}

              {(pdfDoc.sections || []).map((sec, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl bg-white p-3.5 space-y-2 shadow-sm"
                  style={{ border: `1.5px solid ${pt.border}` }}
                >
                  <div className="flex items-center justify-between gap-2 border-b pb-1.5" style={{ borderColor: pt.accentLight }}>
                    <h5 className="text-sm font-black" style={{ color: pt.accent }}>
                      {sec.icon || "📘"} {idx + 1}. {sec.heading}
                    </h5>
                    <span className="rounded-full px-2 py-0.5 text-[10px] font-bold text-slate-500 border" style={{ borderColor: pt.border }}>
                      ☐ تم الفهم
                    </span>
                  </div>
                  {sec.imageUrl && (
                    <div className="rounded-xl overflow-hidden border-2" style={{ borderColor: pt.border }}>
                      <img src={sec.imageUrl} alt={sec.heading} className="w-full max-h-48 object-cover" />
                    </div>
                  )}
                  <p className="text-xs leading-relaxed text-slate-700">{sec.body}</p>
                  {sec.bullets && sec.bullets.length > 0 && (
                    <ul className="list-disc pr-5 text-xs space-y-1 text-slate-800">
                      {sec.bullets.map((b, bi) => (
                        <li key={bi}>{b}</li>
                      ))}
                    </ul>
                  )}
                  {sec.memoryHook && (
                    <div
                      className="rounded-xl px-3 py-1.5 text-[11px] font-bold text-slate-900"
                      style={{ backgroundColor: pt.accentLight, borderRight: `4px solid ${pt.accent}` }}
                    >
                      🧠 حيلة تثبيت المعلومة: {sec.memoryHook}
                    </div>
                  )}
                  {sec.callout && (
                    <div className="rounded-xl bg-amber-50 border border-amber-300 px-3 py-1.5 text-[11px] font-bold text-amber-900">
                      💡 {sec.callout}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        );
      })()}

      {/* MODE 3 RESULT: HD INFOGRAPHIC */}
      {mode === "infographic" && infoData && (
        <div className="rounded-3xl bg-white/[0.04] border border-white/15 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-black text-amber-300">🎨 إنفوجرافيك HD (1080×1920)</span>
            <button
              type="button"
              onClick={handleDownloadInfographic}
              className="rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-black text-slate-950"
            >
              ⬇️ تحميل الصورة (PNG)
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
            {(Object.keys(INFO_PALETTES) as InfoPaletteKey[]).map((pk) => (
              <button
                key={pk}
                type="button"
                onClick={() => setInfoPalette(pk)}
                className={`py-1.5 px-2 rounded-xl text-[10px] font-black border ${
                  infoPalette === pk
                    ? "bg-amber-500/25 border-amber-400 text-white"
                    : "bg-white/5 border-white/10 text-white/70"
                }`}
              >
                {INFO_PALETTES[pk].ar}
              </button>
            ))}
          </div>
          <div className="flex justify-center bg-black/50 rounded-2xl p-2">
            <canvas ref={infoCanvasRef} className="max-h-[480px] w-auto rounded-xl" />
          </div>
        </div>
      )}

      {/* MODE 4 RESULT: INTERACTIVE EXAM + AUTO-GRADER */}
      {mode === "exam" && examData && (
        <div className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <input
              value={studentName}
              onChange={(e) => setStudentName(e.target.value)}
              placeholder="اسم الطالب (للشهادة)"
              className="rounded-xl bg-black/45 border border-white/15 px-3 py-2 text-xs text-white"
            />
            <button
              type="button"
              onClick={() => handlePrintExamPdf(false)}
              className="rounded-xl bg-white/10 border border-white/20 py-2 text-[11px] font-black text-white"
            >
              🖨️ طباعة ورقة الامتحان PDF
            </button>
            <button
              type="button"
              onClick={() => handlePrintExamPdf(true)}
              className="rounded-xl bg-indigo-500/30 border border-indigo-400/50 py-2 text-[11px] font-black text-indigo-100"
            >
              🔑 طباعة نموذج الإجابة
            </button>
          </div>

          {submittedExam && (
            <div className="rounded-3xl bg-gradient-to-r from-emerald-950/80 via-slate-900 to-amber-950/70 border border-emerald-400/50 p-4 text-center space-y-2">
              <div className="text-2xl font-black text-amber-300">
                {examScore} / {examTotal} ({examPct}%)
              </div>
              <div className="flex flex-wrap justify-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    downloadCertificatePngV59(
                      studentName,
                      examData.examTitle,
                      examScore,
                      examTotal,
                      brandName
                    )
                  }
                  className="rounded-xl bg-amber-400 px-3.5 py-2 text-xs font-black text-slate-950"
                >
                  🏅 تحميل شهادة النتيجة (PNG)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAnswers({});
                    setSubmittedExam(false);
                  }}
                  className="rounded-xl bg-white/10 px-3.5 py-2 text-xs font-black text-white"
                >
                  🔄 إعادة المحاولة
                </button>
              </div>
            </div>
          )}

          <div className="rounded-3xl bg-white/[0.04] border border-white/15 p-4 space-y-3">
            <div className="flex items-center justify-between border-b border-white/10 pb-2">
              <h4 className="text-sm font-black text-amber-300">📝 {examData.examTitle}</h4>
              <span className="text-[10px] text-white/65">{examTotal} أسئلة</span>
            </div>
            {(examData.questions || []).map((q, qIdx) => {
              const picked = answers[qIdx];
              return (
                <div
                  key={qIdx}
                  className="rounded-2xl bg-black/35 border border-white/10 p-3 space-y-2"
                >
                  <div className="text-xs font-black text-white">
                    {qIdx + 1}. {q.question}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                    {(q.options || []).map((opt, oIdx) => {
                      const isPicked = picked === oIdx;
                      const isCorrect = oIdx === q.correctIndex;
                      let cls = "bg-white/[0.05] border-white/15 text-white/85";
                      if (submittedExam || showAnswerKeyPrint) {
                        if (isCorrect) cls = "bg-emerald-500/25 border-emerald-400 text-emerald-100";
                        else if (isPicked && !isCorrect) cls = "bg-rose-500/25 border-rose-400 text-rose-100";
                      } else if (isPicked) {
                        cls = "bg-indigo-500/35 border-amber-400 text-white";
                      }
                      return (
                        <button
                          key={oIdx}
                          type="button"
                          disabled={submittedExam}
                          onClick={() => setAnswers((prev) => ({ ...prev, [qIdx]: oIdx }))}
                          className={`text-right rounded-xl border px-3 py-1.5 text-xs font-bold ${cls}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {(submittedExam || showAnswerKeyPrint) && q.explanation && (
                    <div className="rounded-xl bg-indigo-950/60 border border-indigo-400/30 p-2 text-[11px] text-indigo-100 font-bold">
                      💡 {q.explanation}
                    </div>
                  )}
                </div>
              );
            })}
            {!submittedExam && (
              <button
                type="button"
                onClick={() => {
                  setShowAnswerKeyPrint(false);
                  setSubmittedExam(true);
                }}
                className="w-full rounded-2xl bg-gradient-to-r from-emerald-400 to-teal-500 py-3 text-xs font-black text-slate-950 shadow-xl"
              >
                ✅ صحّح الامتحان الآن واعرض النتيجة والشهادة
              </button>
            )}
          </div>
        </div>
      )}

      {/* MODE 5 RESULT: 2-HOST AI PODCAST (NOTEBOOKLM KILLER!) */}
      {mode === "podcast" && podcastData && (
        <div className="rounded-3xl bg-gradient-to-br from-white/[0.05] via-black/90 to-amber-500/[0.05] border border-fuchsia-400/40 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h4 className="text-sm font-black text-amber-300">🎙️ {podcastData.episodeTitle}</h4>
              <p className="text-[11px] text-white/75">{podcastData.summary}</p>
            </div>
            <button
              type="button"
              onClick={synthesizeTwoHostPodcast}
              disabled={renderingPodcast}
              className="rounded-xl bg-gradient-to-r from-emerald-400 to-teal-500 px-3.5 py-2 text-xs font-black text-slate-950 shadow-lg disabled:opacity-50"
            >
              {renderingPodcast ? "⏳ جاري التسجيل..." : "🔊 سجّل الحلقة بصوتين بشريين"}
            </button>
          </div>

          {podcastAudioUrl && (
            <div className="rounded-2xl bg-black/50 border border-emerald-400/40 p-3 space-y-2">
              <audio src={podcastAudioUrl} controls className="w-full" />
              <a
                href={podcastAudioUrl}
                download={`wamda-podcast-${Date.now()}.wav`}
                className="block w-full rounded-xl bg-emerald-500 py-2 text-center text-xs font-black text-slate-950"
              >
                ⬇️ تحميل حلقة البودكاست الكاملة (WAV بدون موسيقى)
              </a>
            </div>
          )}

          <div className="space-y-2 max-h-[360px] overflow-y-auto pr-1">
            {(podcastData.turns || []).map((t, idx) => (
              <div
                key={idx}
                className={`rounded-2xl p-3 border text-xs leading-relaxed ${
                  t.speaker === "female"
                    ? "bg-fuchsia-500/15 border-fuchsia-400/35 text-fuchsia-50"
                    : "bg-sky-500/15 border-sky-400/35 text-sky-50"
                }`}
              >
                <div className="font-black text-[11px] mb-1 text-amber-300">
                  {t.speaker === "female" ? "🎙️👩" : "🎙️👨"} {t.name}
                </div>
                <div>{t.line}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MODE 6 RESULT: VISUAL RADIAL MIND MAP HD (1920x1080 PNG) */}
      {mode === "mindmap" && mindMapData && (
        <div className="rounded-3xl bg-white/[0.04] border border-white/15 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-black text-amber-300">🧠 خريطة ذهنية فائقة الجودة (1920×1080)</span>
            <button
              type="button"
              onClick={handleDownloadMindMap}
              className="rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-black text-slate-950"
            >
              ⬇️ تحميل الخريطة الذهنية (PNG)
            </button>
          </div>
          <div className="bg-black/50 rounded-2xl p-2 border border-white/10">
            <canvas ref={mindMapCanvasRef} className="w-full h-auto rounded-xl" />
          </div>
        </div>
      )}

      {/* MODE 7 RESULT: 3D FLIP STUDY FLASHCARDS WITH MASTERY TRACKER */}
      {mode === "flashcards" && flashcardsData && flashcardsData.cards && flashcardsData.cards.length > 0 && (
        <div className="rounded-3xl bg-white/[0.04] border border-white/15 p-4 space-y-3">
          {(() => {
            const totalC = flashcardsData.cards.length;
            const cur = flashcardsData.cards[Math.min(cardIdx, totalC - 1)];
            let masteredCount = 0;
            for (let m = 0; m < totalC; m++) {
              if (masteredCards[m]) masteredCount++;
            }
            return (
              <>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-black text-amber-300">🃏 {flashcardsData.deckTitle}</span>
                  <span className="font-bold text-emerald-300">
                    تم حفظ {masteredCount} / {totalC}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setCardFlipped((f) => !f)}
                  className={`w-full min-h-[190px] rounded-2xl p-5 border text-center flex flex-col items-center justify-center gap-2 transition active:scale-[0.99] ${
                    cardFlipped
                      ? "bg-gradient-to-br from-emerald-950/80 to-slate-900 border-emerald-400/60"
                      : "bg-gradient-to-br from-indigo-950/80 to-fuchsia-950/60 border-indigo-400/50"
                  }`}
                >
                  <span className="text-[10px] font-black uppercase tracking-wider text-amber-300">
                    {cardFlipped ? "✅ الإجابة — اضغط للرجوع للسؤال" : "❓ السؤال — اضغط لكشف الإجابة"}
                  </span>
                  <div className="text-base font-black text-white leading-relaxed">
                    {cardFlipped ? cur.back : cur.front}
                  </div>
                  {cardFlipped && cur.tip && (
                    <div className="mt-1 rounded-xl bg-amber-400/15 border border-amber-400/35 px-3 py-1.5 text-[11px] font-bold text-amber-200">
                      💡 حيلة للحفظ: {cur.tip}
                    </div>
                  )}
                </button>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setCardFlipped(false);
                      setCardIdx((i) => Math.max(0, i - 1));
                    }}
                    className="rounded-xl bg-white/10 py-2 text-xs font-black text-white"
                  >
                    ◀ السابق
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMasteredCards((prev) => ({ ...prev, [cardIdx]: !prev[cardIdx] }));
                      setCardFlipped(false);
                      if (cardIdx < totalC - 1) setCardIdx((i) => i + 1);
                    }}
                    className="rounded-xl bg-emerald-500 py-2 text-xs font-black text-slate-950"
                  >
                    {masteredCards[cardIdx] ? "✓ محفوظة" : "✅ حفظتها"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCardFlipped(false);
                      setCardIdx((i) => Math.min(totalC - 1, i + 1));
                    }}
                    className="rounded-xl bg-white/10 py-2 text-xs font-black text-white"
                  >
                    التالي ▶
                  </button>
                </div>
              </>
            );
          })()}
        </div>
      )}
    </div>
  );
}
