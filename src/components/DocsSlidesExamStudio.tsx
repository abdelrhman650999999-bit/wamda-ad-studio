"use client";
import React, { useState, useRef, useEffect } from "react";
import {
  DeckData,
  DeckThemeKey,
  DECK_THEMES,
  SlideArtStyle,
  SlideTransitionStyle,
  exportRealPptxV59,
} from "../lib/deckExportV59";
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

type PdfDocData = {
  docTitle: string;
  subtitle: string;
  badge: string;
  executiveSummary: string;
  sections: Array<{
    heading: string;
    body: string;
    bullets: string[];
    callout: string;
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

  // PDF state
  const [pdfDoc, setPdfDoc] = useState<PdfDocData | null>(null);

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
        setPdfDoc(json.data as PdfDocData);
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
        const url = URL.createObjectURL(wavBlob);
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
    const secsHtml = (pdfDoc.sections || [])
      .map(
        (s, idx) =>
          `<div style="break-inside:avoid;"><h2>${idx + 1}. ${s.heading}</h2><p>${s.body}</p>${
            s.bullets && s.bullets.length
              ? `<ul>${s.bullets.map((b) => `<li>${b}</li>`).join("")}</ul>`
              : ""
          }${s.callout ? `<div class="callout">💡 ${s.callout}</div>` : ""}</div>`
      )
      .join("");
    const tblHtml =
      pdfDoc.tableHeaders && pdfDoc.tableHeaders.length && pdfDoc.tableRows
        ? `<table><thead><tr>${pdfDoc.tableHeaders.map((h) => `<th>${h}</th>`).join("")}</tr></thead><tbody>${pdfDoc.tableRows
            .map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`)
            .join("")}</tbody></table>`
        : "";
    const html = `
      <div class="banner"><span class="badge">✦ ${pdfDoc.badge || "وثيقة احترافية"}</span><h1>${pdfDoc.docTitle}</h1><div>${pdfDoc.subtitle || ""}</div></div>
      ${pdfDoc.executiveSummary ? `<div class="summary"><strong>📌 الملخص التنفيذي:</strong><br/>${pdfDoc.executiveSummary}</div>` : ""}
      ${secsHtml}${tblHtml}
      ${pdfDoc.conclusion ? `<div class="callout" style="background:#ecfdf5;border-color:#10b981;">🏆 ${pdfDoc.conclusion}</div>` : ""}
      <footer><span>✦ ${brandName}</span><span>${new Date().toLocaleDateString("ar-EG")}</span></footer>`;
    printHtmlSheet(html, pdfDoc.docTitle || "Wamda PDF");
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
  const examPct = examTotal > 0 ? Math.round((examScore / examTotal) * 100) : 0;

  return (
    <div className="space-y-3">
      {/* 4-in-1 Sub-Mode Switcher */}
      <div className="rounded-3xl bg-gradient-to-br from-indigo-950/70 via-slate-900/90 to-amber-950/40 border border-indigo-400/35 p-3.5 space-y-3">
        <div>
          <h3 className="text-sm font-black text-white">
            {isEn
              ? "📚 PowerPoint • PDF • Infographic • Exam Auto-Grader"
              : "📚 استوديو العروض والـ PDF والإنفوجرافيك والامتحانات PRO"}
          </h3>
          <p className="text-[10px] text-indigo-200/80">
            {isEn
              ? "Design real .pptx decks, printable A4 PDFs, HD infographics, and auto-graded exams"
              : "صمّم عروض بوربوينت (.pptx) حقيقية، ملفات PDF فاخرة، إنفوجرافيك HD، وامتحانات بتصحيح تلقائي وشهادة"}
          </p>
        </div>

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

      {/* MODE 2 RESULT: PDF DESIGNER */}
      {mode === "pdf" && pdfDoc && (
        <div className="space-y-2.5">
          <button
            type="button"
            onClick={handlePrintPdfDoc}
            className="w-full rounded-2xl bg-emerald-500 py-3 text-xs font-black text-slate-950 shadow-lg"
          >
            🖨️ حفظ / طباعة ملف PDF فاخر (A4)
          </button>
          <div className="rounded-3xl bg-white text-slate-900 p-5 space-y-4">
            <div className="rounded-2xl bg-gradient-to-l from-indigo-950 to-slate-900 text-white p-4 space-y-1">
              <span className="inline-block rounded-full bg-amber-400 px-2.5 py-0.5 text-[10px] font-black text-slate-950">
                ✦ {pdfDoc.badge || "وثيقة احترافية"}
              </span>
              <h4 className="text-lg font-black">{pdfDoc.docTitle}</h4>
              <p className="text-xs text-indigo-100">{pdfDoc.subtitle}</p>
            </div>
            {pdfDoc.executiveSummary && (
              <div className="rounded-xl bg-indigo-50 border-r-4 border-indigo-600 p-3 text-xs text-slate-800">
                <strong>📌 الملخص:</strong> {pdfDoc.executiveSummary}
              </div>
            )}
            {(pdfDoc.sections || []).map((sec, idx) => (
              <div key={idx} className="space-y-1.5">
                <h5 className="text-sm font-black text-indigo-950">
                  {idx + 1}. {sec.heading}
                </h5>
                <p className="text-xs text-slate-700 leading-relaxed">{sec.body}</p>
                {sec.callout && (
                  <div className="rounded-lg bg-amber-50 border border-amber-300 p-2 text-[11px] font-bold text-amber-950">
                    💡 {sec.callout}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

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
        <div className="rounded-3xl bg-gradient-to-br from-fuchsia-950/60 via-slate-900 to-indigo-950/70 border border-fuchsia-400/40 p-4 space-y-3">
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