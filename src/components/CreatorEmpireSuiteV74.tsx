"use client";
import React, { useState, useEffect } from "react";
import { savePendingStudioScript } from "../lib/brandBrain";
import {
  V74_THEMES,
  V74ThemeId,
  CarouselSlideInputV74,
  renderCarouselSlideToDataUrlV74,
  renderThumbnailCoverToDataUrlV74,
  renderQuoteCardToDataUrlV74,
  dataUrlToUint8ArrayV74,
  buildStoredZipBlobV74,
} from "../lib/creatorGraphicsEngineV74";

type ToolTab = "carousel" | "thumbnail" | "hook_doctor" | "repurpose" | "quote_card";

type Props = {
  isEn: boolean;
  channelHandle: string;
  onOpenWhiteboard: () => void;
  onOpenMotion: () => void;
};

interface ThumbOption {
  title: string;
  badge: string;
  icon: string;
}

interface HookDoctorResult {
  score: number;
  verdict: string;
  boringLines: string[];
  strongerHooks: string[];
  rewrittenScript: string;
}

interface RepurposeResult {
  reels: Array<{ title: string; hook: string; script: string }>;
  facebookPost: string;
  carouselTopic: string;
}

interface QuoteIdea {
  category: string;
  quote: string;
  subtext: string;
}

function triggerDownloadUrl(url: string, filename: string) {
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

export default function CreatorEmpireSuiteV74({
  isEn,
  channelHandle,
  onOpenWhiteboard,
  onOpenMotion,
}: Props) {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<ToolTab>("carousel");
  const [themeId, setThemeId] = useState<V74ThemeId>("midnight_gold");
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState("");

  // 1. Carousel State
  const [carouselTopic, setCarouselTopic] = useState(
    isEn ? "5 habits that protect your mental peace" : "5 عادات تحمي بيها سلامك النفسي كل يوم"
  );
  const [carouselCount, setCarouselCount] = useState(6);
  const [carouselAspect, setCarouselAspect] = useState<"4:5" | "1:1">("4:5");
  const [slides, setSlides] = useState<CarouselSlideInputV74[]>([]);
  const [carouselCaption, setCarouselCaption] = useState("");
  const [activeSlideIdx, setActiveSlideIdx] = useState(0);
  const [carouselPreview, setCarouselPreview] = useState("");

  // 2. Thumbnail / Cover State
  const [thumbTopic, setThumbTopic] = useState(
    isEn ? "How to stop overthinking at night" : "ازاي توقف التفكير الزائد بالليل"
  );
  const [thumbAspect, setThumbAspect] = useState<"16:9" | "9:16">("16:9");
  const [thumbTitle, setThumbTitle] = useState(
    isEn ? "STOP OVERTHINKING NOW" : "وقّف التفكير الزايد فوراً"
  );
  const [thumbBadge, setThumbBadge] = useState(isEn ? "5-MIN RULE" : "قاعدة 5 دقايق");
  const [thumbIcon, setThumbIcon] = useState("🧠");
  const [thumbOptions, setThumbOptions] = useState<ThumbOption[]>([]);
  const [thumbCtrTip, setThumbCtrTip] = useState("");
  const [thumbPhotoImg, setThumbPhotoImg] = useState<HTMLImageElement | null>(null);
  const [thumbPreview, setThumbPreview] = useState("");

  // 3. Hook Doctor State
  const [doctorInput, setDoctorInput] = useState("");
  const [doctorResult, setDoctorResult] = useState<HookDoctorResult | null>(null);

  // 4. 1-to-5 Repurposer State
  const [repurposeInput, setRepurposeInput] = useState("");
  const [repurposeResult, setRepurposeResult] = useState<RepurposeResult | null>(null);

  // 5. Instant Quote Card State
  const [quoteTopic, setQuoteTopic] = useState(
    isEn ? "Calm mindset & daily discipline" : "الهدوء النفسي والانضباط اليومي"
  );
  const [quoteCategory, setQuoteCategory] = useState(isEn ? "DAILY CLARITY" : "ومضة وعي");
  const [quoteText, setQuoteText] = useState(
    isEn
      ? "Peace begins the moment you stop fighting things outside your control."
      : "سلامك النفسي بيبدأ في اللحظة اللي تبطّل فيها تحارب حاجات برا سيطرتك."
  );
  const [quoteSubtext, setQuoteSubtext] = useState(
    isEn ? "Protect your energy for what truly matters." : "وفّر طاقتك للي فعلاً تقدر تغيّره النهاردة."
  );
  const [quoteAspect, setQuoteAspect] = useState<"1:1" | "4:5" | "9:16">("4:5");
  const [quoteIdeas, setQuoteIdeas] = useState<QuoteIdea[]>([]);
  const [quotePreview, setQuotePreview] = useState("");

  const cleanHandle = channelHandle.trim() || "@WamdaWai";

  const flashToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2200);
  };

  // Live Canvas Previews
  useEffect(() => {
    if (!open || tab !== "carousel" || slides.length === 0) return;
    const safeIdx = Math.min(activeSlideIdx, slides.length - 1);
    const url = renderCarouselSlideToDataUrlV74({
      slide: slides[safeIdx],
      index: safeIdx,
      total: slides.length,
      aspect: carouselAspect,
      themeId,
      channelHandle: cleanHandle,
    });
    setCarouselPreview(url);
  }, [open, tab, slides, activeSlideIdx, carouselAspect, themeId, cleanHandle]);

  useEffect(() => {
    if (!open || tab !== "thumbnail") return;
    const url = renderThumbnailCoverToDataUrlV74({
      title: thumbTitle,
      badge: thumbBadge,
      icon: thumbIcon,
      aspect: thumbAspect,
      themeId,
      channelHandle: cleanHandle,
      photoImg: thumbPhotoImg,
    });
    setThumbPreview(url);
  }, [open, tab, thumbTitle, thumbBadge, thumbIcon, thumbAspect, themeId, cleanHandle, thumbPhotoImg]);

  useEffect(() => {
    if (!open || tab !== "quote_card") return;
    const url = renderQuoteCardToDataUrlV74({
      category: quoteCategory,
      quote: quoteText,
      subtext: quoteSubtext,
      aspect: quoteAspect,
      themeId,
      channelHandle: cleanHandle,
    });
    setQuotePreview(url);
  }, [open, tab, quoteCategory, quoteText, quoteSubtext, quoteAspect, themeId, cleanHandle]);

  const callApi = async (payload: Record<string, unknown>) => {
    setLoading(true);
    try {
      const res = await fetch("/api/creator-empire-v74", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...payload,
          channelHandle: cleanHandle,
          adLang: isEn ? "en" : "ar",
        }),
      });
      return await res.json();
    } finally {
      setLoading(false);
    }
  };

  // Handlers
  const generateCarousel = async (overrideTopic?: string) => {
    const t = (overrideTopic || carouselTopic).trim();
    if (!t) return;
    const data = await callApi({ mode: "carousel", topic: t, slideCount: carouselCount });
    if (Array.isArray(data.slides) && data.slides.length > 0) {
      setSlides(data.slides);
      setActiveSlideIdx(0);
      setCarouselCaption(String(data.caption || ""));
      flashToast(isEn ? "✅ Carousel ready!" : "✅ الكاروسيل جاهز للتحميل!");
    }
  };

  const downloadAllCarouselZip = () => {
    if (slides.length === 0) return;
    const files: Array<{ name: string; data: Uint8Array }> = [];
    for (let i = 0; i < slides.length; i++) {
      const dataUrl = renderCarouselSlideToDataUrlV74({
        slide: slides[i],
        index: i,
        total: slides.length,
        aspect: carouselAspect,
        themeId,
        channelHandle: cleanHandle,
      });
      const idxStr = String(i + 1).padStart(2, "0");
      files.push({
        name: "wamda-carousel-slide-" + idxStr + ".png",
        data: dataUrlToUint8ArrayV74(dataUrl),
      });
    }
    const zipBlob = buildStoredZipBlobV74(files);
    const blobUrl = URL.createObjectURL(zipBlob);
    triggerDownloadUrl(blobUrl, "wamda-carousel-pack-v74.zip");
    setTimeout(() => URL.revokeObjectURL(blobUrl), 3000);
    flashToast(isEn ? "📦 ZIP downloaded!" : "📦 تم تحميل ملف ZIP بكل الشرائح!");
  };

  const generateThumbTitles = async () => {
    if (!thumbTopic.trim()) return;
    const data = await callApi({ mode: "thumbnail", topic: thumbTopic });
    if (Array.isArray(data.options) && data.options.length > 0) {
      setThumbOptions(data.options);
      setThumbTitle(data.options[0].title || thumbTitle);
      setThumbBadge(data.options[0].badge || thumbBadge);
      setThumbIcon(data.options[0].icon || "🔥");
      setThumbCtrTip(String(data.ctrTip || ""));
    }
  };

  const handleThumbPhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => setThumbPhotoImg(img);
      img.src = String(reader.result || "");
    };
    reader.readAsDataURL(file);
  };

  const runHookDoctor = async () => {
    if (!doctorInput.trim()) return;
    const data = await callApi({ mode: "hook_doctor", script: doctorInput });
    if (typeof data.score === "number") {
      setDoctorResult({
        score: data.score,
        verdict: String(data.verdict || ""),
        boringLines: Array.isArray(data.boringLines) ? data.boringLines : [],
        strongerHooks: Array.isArray(data.strongerHooks) ? data.strongerHooks : [],
        rewrittenScript: String(data.rewrittenScript || ""),
      });
    }
  };

  const runRepurposer = async () => {
    if (!repurposeInput.trim()) return;
    const data = await callApi({ mode: "repurpose", topic: repurposeInput });
    if (Array.isArray(data.reels)) {
      setRepurposeResult({
        reels: data.reels,
        facebookPost: String(data.facebookPost || ""),
        carouselTopic: String(data.carouselTopic || repurposeInput.slice(0, 60)),
      });
    }
  };

  const generateQuoteIdeas = async () => {
    const data = await callApi({ mode: "quote_card", topic: quoteTopic });
    if (Array.isArray(data.cards) && data.cards.length > 0) {
      setQuoteIdeas(data.cards);
      setQuoteCategory(data.cards[0].category || quoteCategory);
      setQuoteText(data.cards[0].quote || quoteText);
      setQuoteSubtext(data.cards[0].subtext || "");
    }
  };

  const sendScriptToStudio = (script: string, target: "whiteboard" | "motion") => {
    if (!script.trim()) return;
    savePendingStudioScript(script, target, cleanHandle);
    if (target === "whiteboard") onOpenWhiteboard();
    else onOpenMotion();
  };

  const copyText = (txt: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(txt).catch(() => {});
    }
    flashToast(isEn ? "✅ Copied!" : "✅ تم النسخ!");
  };

  const tabs: Array<{ id: ToolTab; icon: string; labelAr: string; labelEn: string }> = [
    { id: "carousel", icon: "🎠", labelAr: "كاروسيل", labelEn: "Carousel" },
    { id: "thumbnail", icon: "🖼️", labelAr: "أغلفة ويوتيوب", labelEn: "Covers" },
    { id: "hook_doctor", icon: "🩺", labelAr: "دكتور الهوك", labelEn: "Hook Doctor" },
    { id: "repurpose", icon: "♻️", labelAr: "محوّل 1 لـ 5", labelEn: "1-to-5" },
    { id: "quote_card", icon: "💎", labelAr: "كارت يومي", labelEn: "Quote Card" },
  ];

  const renderThemePicker = () => (
    <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
      {V74_THEMES.map((th) => (
        <button
          key={th.id}
          type="button"
          onClick={() => setThemeId(th.id)}
          className={`shrink-0 flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold border transition ${
            themeId === th.id
              ? "border-amber-400 bg-amber-400/20 text-amber-200"
              : "border-white/15 bg-black/30 text-white/75"
          }`}
        >
          <span
            className="w-2.5 h-2.5 rounded-full inline-block border border-white/40"
            style={{ background: th.accent }}
          />
          <span>{isEn ? th.labelEn : th.labelAr}</span>
        </button>
      ))}
    </div>
  );

  return (
    <div className="rounded-2xl bg-gradient-to-br from-amber-500/15 via-slate-900/90 to-fuchsia-600/15 border border-amber-400/40 p-3 space-y-2.5">
      {/* Header Toggle */}
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between gap-2 text-right"
      >
        <div className="flex items-center gap-2">
          <span className="text-lg">👑</span>
          <div>
            <div className="text-xs font-black text-white flex items-center gap-1.5">
              <span>
                {isEn
                  ? "V74 Creator Empire Suite (5 Pro Tools)"
                  : "إمبراطورية صانع المحتوى V74 (5 أدوات خرافية)"}
              </span>
              <span className="rounded-full bg-amber-400 px-1.5 py-0.5 text-[8px] font-black text-slate-950">
                NEW
              </span>
            </div>
            <div className="text-[10px] text-amber-200/80">
              {isEn
                ? "Carousel ZIP • Thumbnails • Hook Doctor • 1-to-5 Repurposer • Quote Cards"
                : "كاروسيل ZIP • أغلفة يوتيوب • دكتور الهوك • محوّل 1 لـ 5 • كروت يومية"}
            </div>
          </div>
        </div>
        <span className="text-xs font-black text-amber-300 shrink-0">
          {open ? (isEn ? "Hide ▲" : "إخفاء ▲") : isEn ? "Open ▼" : "فتح الأدوات ▼"}
        </span>
      </button>

      {toast && (
        <div className="rounded-xl bg-emerald-500/25 border border-emerald-400/50 px-2.5 py-1 text-[11px] font-bold text-emerald-200 text-center">
          {toast}
        </div>
      )}

      {open && (
        <div className="space-y-3 pt-1 border-t border-white/10">
          {/* 5-Tab Bar */}
          <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5">
            {tabs.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`rounded-xl px-2 py-1.5 text-[10px] font-black border transition active:scale-95 ${
                  tab === t.id
                    ? "bg-amber-400 text-slate-950 border-amber-300 shadow"
                    : "bg-black/40 text-white/80 border-white/15 hover:bg-white/10"
                }`}
              >
                <span>{t.icon} </span>
                <span>{isEn ? t.labelEn : t.labelAr}</span>
              </button>
            ))}
          </div>

          {/* TAB 1: VIRAL CAROUSEL MAKER */}
          {tab === "carousel" && (
            <div className="space-y-2.5">
              <textarea
                rows={2}
                value={carouselTopic}
                onChange={(e) => setCarouselTopic(e.target.value)}
                placeholder={
                  isEn
                    ? "Enter topic or paste script to turn into 5-8 carousel slides..."
                    : "اكتب فكرة البوست أو الزق سكريبت لتحويله إلى 5-8 شرائح كاروسيل..."
                }
                className="w-full rounded-xl bg-black/50 border border-white/15 p-2 text-xs text-white outline-none"
              />
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={carouselCount}
                  onChange={(e) => setCarouselCount(Number(e.target.value))}
                  className="rounded-xl bg-black/50 border border-white/15 px-2.5 py-1.5 text-[11px] font-bold text-white"
                >
                  {[5, 6, 7, 8].map((n) => (
                    <option key={n} value={n}>
                      {isEn ? `${n} Slides` : `${n} شرائح`}
                    </option>
                  ))}
                </select>
                <div className="flex rounded-xl overflow-hidden border border-white/15">
                  {(["4:5", "1:1"] as const).map((asp) => (
                    <button
                      key={asp}
                      type="button"
                      onClick={() => setCarouselAspect(asp)}
                      className={`px-2.5 py-1.5 text-[10px] font-black ${
                        carouselAspect === asp ? "bg-amber-400 text-slate-950" : "bg-black/40 text-white/75"
                      }`}
                    >
                      {asp}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => generateCarousel()}
                  className="flex-1 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 px-3 py-1.5 text-xs font-black text-slate-950 active:scale-95 disabled:opacity-50"
                >
                  {loading
                    ? isEn
                      ? "⏳ Designing..."
                      : "⏳ جاري تصميم الكاروسيل..."
                    : isEn
                    ? "✨ Generate Carousel"
                    : "✨ اصنع الكاروسيل بالذكاء الاصطناعي"}
                </button>
              </div>

              {renderThemePicker()}

              {slides.length > 0 && (
                <div className="space-y-2.5 rounded-2xl bg-black/40 border border-white/10 p-2.5">
                  {/* Slide Selector Pills */}
                  <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                    {slides.map((s, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setActiveSlideIdx(idx)}
                        className={`shrink-0 rounded-lg px-2.5 py-1 text-[10px] font-black border ${
                          activeSlideIdx === idx
                            ? "bg-amber-400 text-slate-950 border-amber-300"
                            : "bg-white/5 text-white/75 border-white/10"
                        }`}
                      >
                        {idx + 1}. {s.badge || (isEn ? "Slide" : "شريحة")}
                      </button>
                    ))}
                  </div>

                  {/* Live Canvas Preview */}
                  {carouselPreview && (
                    <div className="flex justify-center">
                      <img
                        src={carouselPreview}
                        alt="Carousel Slide Preview"
                        className="max-h-72 rounded-2xl border border-white/15 shadow-xl"
                      />
                    </div>
                  )}

                  {/* Quick Inline Editor for Active Slide */}
                  {slides[activeSlideIdx] && (
                    <div className="space-y-1.5">
                      <input
                        type="text"
                        value={slides[activeSlideIdx].headline}
                        onChange={(e) => {
                          const next = slides.slice();
                          next[activeSlideIdx] = { ...next[activeSlideIdx], headline: e.target.value };
                          setSlides(next);
                        }}
                        className="w-full rounded-lg bg-black/50 border border-white/15 px-2.5 py-1 text-[11px] font-bold text-white"
                      />
                      <textarea
                        rows={2}
                        value={slides[activeSlideIdx].body}
                        onChange={(e) => {
                          const next = slides.slice();
                          next[activeSlideIdx] = { ...next[activeSlideIdx], body: e.target.value };
                          setSlides(next);
                        }}
                        className="w-full rounded-lg bg-black/50 border border-white/15 px-2.5 py-1 text-[11px] text-white/90"
                      />
                    </div>
                  )}

                  {/* Export Buttons */}
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        carouselPreview &&
                        triggerDownloadUrl(
                          carouselPreview,
                          `wamda-slide-${activeSlideIdx + 1}.png`
                        )
                      }
                      className="rounded-xl bg-white/10 border border-white/20 py-2 text-[11px] font-black text-white active:scale-95"
                    >
                      ⬇️ {isEn ? "Download Slide PNG" : "تحميل الشريحة PNG"}
                    </button>
                    <button
                      type="button"
                      onClick={downloadAllCarouselZip}
                      className="rounded-xl bg-emerald-400 py-2 text-[11px] font-black text-slate-950 active:scale-95"
                    >
                      📦 {isEn ? `Download All (${slides.length} ZIP)` : `تحميل الكل (${slides.length} صور ZIP)`}
                    </button>
                  </div>

                  {carouselCaption && (
                    <div className="rounded-xl bg-white/[0.04] border border-white/10 p-2 flex items-start justify-between gap-2">
                      <p className="text-[10px] text-white/80 leading-relaxed">{carouselCaption}</p>
                      <button
                        type="button"
                        onClick={() => copyText(carouselCaption)}
                        className="shrink-0 rounded-lg bg-amber-400/20 px-2 py-1 text-[10px] font-black text-amber-200"
                      >
                        📋 {isEn ? "Copy" : "نسخ"}
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* TAB 2: VIRAL THUMBNAIL & REEL COVER STUDIO */}
          {tab === "thumbnail" && (
            <div className="space-y-2.5">
              <div className="flex gap-1.5">
                <input
                  type="text"
                  value={thumbTopic}
                  onChange={(e) => setThumbTopic(e.target.value)}
                  placeholder={isEn ? "Video topic for 3 High-CTR titles..." : "موضوع الفيديو لاقتراح 3 عناوين غلاف..."}
                  className="flex-1 rounded-xl bg-black/50 border border-white/15 px-2.5 py-1.5 text-xs text-white outline-none"
                />
                <button
                  type="button"
                  disabled={loading}
                  onClick={generateThumbTitles}
                  className="shrink-0 rounded-xl bg-amber-400 px-3 py-1.5 text-[11px] font-black text-slate-950 active:scale-95 disabled:opacity-50"
                >
                  {loading ? "⏳" : isEn ? "✨ 3 Titles" : "✨ اقترح 3 عناوين"}
                </button>
              </div>

              {thumbOptions.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {thumbOptions.map((opt, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setThumbTitle(opt.title);
                        setThumbBadge(opt.badge);
                        setThumbIcon(opt.icon || "🔥");
                      }}
                      className="rounded-xl bg-white/10 border border-amber-400/35 px-2.5 py-1 text-[10px] font-bold text-amber-100"
                    >
                      {opt.icon} {opt.title}
                    </button>
                  ))}
                </div>
              )}

              <div className="grid grid-cols-2 gap-1.5">
                <input
                  type="text"
                  value={thumbTitle}
                  onChange={(e) => setThumbTitle(e.target.value)}
                  placeholder={isEn ? "Big Cover Title" : "العنوان الضخم"}
                  className="rounded-xl bg-black/50 border border-white/15 px-2.5 py-1.5 text-xs font-bold text-white"
                />
                <input
                  type="text"
                  value={thumbBadge}
                  onChange={(e) => setThumbBadge(e.target.value)}
                  placeholder={isEn ? "Top Badge" : "الشارة العلوية"}
                  className="rounded-xl bg-black/50 border border-white/15 px-2.5 py-1.5 text-xs text-amber-200"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="flex rounded-xl overflow-hidden border border-white/15">
                  {(["16:9", "9:16"] as const).map((asp) => (
                    <button
                      key={asp}
                      type="button"
                      onClick={() => setThumbAspect(asp)}
                      className={`px-2.5 py-1.5 text-[10px] font-black ${
                        thumbAspect === asp ? "bg-amber-400 text-slate-950" : "bg-black/40 text-white/75"
                      }`}
                    >
                      {asp === "16:9" ? (isEn ? "16:9 YouTube" : "16:9 يوتيوب") : isEn ? "9:16 Reels" : "9:16 ريلز"}
                    </button>
                  ))}
                </div>
                <label className="cursor-pointer rounded-xl bg-white/10 border border-white/20 px-2.5 py-1.5 text-[10px] font-bold text-white">
                  📸 {isEn ? "Upload Photo (Optional)" : "رفع صورتك (اختياري)"}
                  <input type="file" accept="image/*" onChange={handleThumbPhotoUpload} className="hidden" />
                </label>
                {thumbPhotoImg && (
                  <button
                    type="button"
                    onClick={() => setThumbPhotoImg(null)}
                    className="rounded-xl bg-rose-500/20 border border-rose-400/40 px-2 py-1 text-[10px] font-bold text-rose-200"
                  >
                    ✕ {isEn ? "Clear" : "إزالة الصورة"}
                  </button>
                )}
              </div>

              {renderThemePicker()}

              {thumbPreview && (
                <div className="space-y-2 text-center">
                  <img
                    src={thumbPreview}
                    alt="Thumbnail Preview"
                    className="mx-auto max-h-64 rounded-2xl border border-white/15 shadow-xl"
                  />
                  {thumbCtrTip && <p className="text-[10px] text-amber-200/85">💡 {thumbCtrTip}</p>}
                  <button
                    type="button"
                    onClick={() =>
                      triggerDownloadUrl(
                        thumbPreview,
                        `wamda-cover-${thumbAspect.replace(":", "x")}.png`
                      )
                    }
                    className="w-full rounded-xl bg-emerald-400 py-2 text-xs font-black text-slate-950 active:scale-95"
                  >
                    ⬇️ {isEn ? "Download HD Cover PNG" : "تحميل الغلاف بجودة عالية PNG"}
                  </button>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: AI VIRAL HOOK & RETENTION DOCTOR */}
          {tab === "hook_doctor" && (
            <div className="space-y-2.5">
              <textarea
                rows={3}
                value={doctorInput}
                onChange={(e) => setDoctorInput(e.target.value)}
                placeholder={
                  isEn
                    ? "Paste your Reel/Short script here to score your first 3 seconds and fix boring lines..."
                    : "الزق السكريبت بتاعك هنا عشان دكتور الهوك يقيّمه من 100 ويطلّعلك نقاط الملل و3 بدائل أقوى..."
                }
                className="w-full rounded-xl bg-black/50 border border-white/15 p-2.5 text-xs text-white outline-none"
              />
              <button
                type="button"
                disabled={loading || !doctorInput.trim()}
                onClick={runHookDoctor}
                className="w-full rounded-xl bg-gradient-to-r from-rose-500 to-amber-400 py-2 text-xs font-black text-slate-950 active:scale-95 disabled:opacity-50"
              >
                {loading
                  ? isEn
                    ? "🩺 Analyzing Retention..."
                    : "🩺 جاري فحص الهوك والسكريبت..."
                  : isEn
                  ? "🩺 Score & Upgrade My Script"
                  : "🩺 افحص السكريبت وطلّع بدائل هوك أقوى"}
              </button>

              {doctorResult && (
                <div className="space-y-2.5 rounded-2xl bg-black/45 border border-white/10 p-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black text-white">
                      {isEn ? "Retention Score" : "تقييم قوة الهوك والاحتفاظ"}
                    </span>
                    <span
                      className={`text-lg font-black ${
                        doctorResult.score >= 80
                          ? "text-emerald-400"
                          : doctorResult.score >= 60
                          ? "text-amber-400"
                          : "text-rose-400"
                      }`}
                    >
                      {doctorResult.score} / 100
                    </span>
                  </div>
                  <p className="text-[11px] text-white/85 leading-relaxed">{doctorResult.verdict}</p>

                  {doctorResult.boringLines.length > 0 && (
                    <div className="rounded-xl bg-rose-500/15 border border-rose-400/30 p-2 space-y-1">
                      <div className="text-[10px] font-black text-rose-200">
                        ⚠️ {isEn ? "Drop-Off / Boring Points:" : "نقاط ملل ممكن تخلي المشاهد يقلّب:"}
                      </div>
                      {doctorResult.boringLines.map((line, i) => (
                        <div key={i} className="text-[10px] text-rose-100/90">
                          • {line}
                        </div>
                      ))}
                    </div>
                  )}

                  {doctorResult.strongerHooks.length > 0 && (
                    <div className="space-y-1">
                      <div className="text-[10px] font-black text-amber-300">
                        🔥 {isEn ? "3 Stronger Opening Hooks:" : "3 بدائل هوك أقوى لأول ثانيتين:"}
                      </div>
                      {doctorResult.strongerHooks.map((hk, i) => (
                        <div
                          key={i}
                          className="flex items-center justify-between gap-2 rounded-xl bg-white/[0.05] border border-white/10 px-2.5 py-1.5"
                        >
                          <span className="text-[11px] text-white/90">{hk}</span>
                          <button
                            type="button"
                            onClick={() => copyText(hk)}
                            className="shrink-0 text-[10px] font-black text-amber-300"
                          >
                            📋
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  {doctorResult.rewrittenScript && (
                    <div className="rounded-xl bg-emerald-500/10 border border-emerald-400/30 p-2.5 space-y-2">
                      <div className="text-[10px] font-black text-emerald-300">
                        ✨ {isEn ? "Upgraded Ready-to-Record Script:" : "السكريبت بعد التحسين (جاهز للتسجيل فوراً):"}
                      </div>
                      <p className="text-[11px] text-white/90 leading-relaxed">
                        {doctorResult.rewrittenScript}
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        <button
                          type="button"
                          onClick={() => sendScriptToStudio(doctorResult.rewrittenScript, "whiteboard")}
                          className="rounded-xl bg-amber-400 px-2.5 py-1.5 text-[10px] font-black text-slate-950"
                        >
                          🖍️ {isEn ? "Open in Whiteboard" : "افتح في السبورة"}
                        </button>
                        <button
                          type="button"
                          onClick={() => sendScriptToStudio(doctorResult.rewrittenScript, "motion")}
                          className="rounded-xl bg-sky-400 px-2.5 py-1.5 text-[10px] font-black text-slate-950"
                        >
                          🎬 {isEn ? "Open in Motion" : "افتح في الموشن"}
                        </button>
                        <button
                          type="button"
                          onClick={() => copyText(doctorResult.rewrittenScript)}
                          className="rounded-xl bg-white/10 px-2.5 py-1.5 text-[10px] font-black text-white"
                        >
                          📋 {isEn ? "Copy" : "نسخ"}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* TAB 4: 1-TO-5 CONTENT REPURPOSER */}
          {tab === "repurpose" && (
            <div className="space-y-2.5">
              <textarea
                rows={3}
                value={repurposeInput}
                onChange={(e) => setRepurposeInput(e.target.value)}
                placeholder={
                  isEn
                    ? "Paste any article, book summary, or long idea to split into 3 Reels + Facebook Post + Carousel..."
                    : "الزق نص مقال، ملخص كتاب، أو فكرة طويلة وهيطلعلك منها 3 ريلز + بوست فيسبوك + كاروسيل جاهز..."
                }
                className="w-full rounded-xl bg-black/50 border border-white/15 p-2.5 text-xs text-white outline-none"
              />
              <button
                type="button"
                disabled={loading || !repurposeInput.trim()}
                onClick={runRepurposer}
                className="w-full rounded-xl bg-gradient-to-r from-emerald-400 to-teal-400 py-2 text-xs font-black text-slate-950 active:scale-95 disabled:opacity-50"
              >
                {loading
                  ? isEn
                    ? "♻️ Splitting into 5 Pieces..."
                    : "♻️ جاري التحويل لـ 5 قطع محتوى..."
                  : isEn
                  ? "♻️ Turn Into 3 Reels + FB Post + Carousel"
                  : "♻️ حوّل النص لـ 3 ريلز + بوست فيسبوك + كاروسيل"}
              </button>

              {repurposeResult && (
                <div className="space-y-2.5">
                  {repurposeResult.reels.map((r, i) => (
                    <div
                      key={i}
                      className="rounded-xl bg-black/45 border border-white/10 p-2.5 space-y-1.5"
                    >
                      <div className="text-[11px] font-black text-amber-300">{r.title}</div>
                      <p className="text-[11px] text-white/85 leading-relaxed">{r.script}</p>
                      <div className="flex flex-wrap gap-1.5">
                        <button
                          type="button"
                          onClick={() => sendScriptToStudio(r.script, "whiteboard")}
                          className="rounded-lg bg-amber-400/20 border border-amber-400/40 px-2 py-1 text-[10px] font-black text-amber-200"
                        >
                          🖍️ {isEn ? "Whiteboard" : "للسبورة"}
                        </button>
                        <button
                          type="button"
                          onClick={() => sendScriptToStudio(r.script, "motion")}
                          className="rounded-lg bg-sky-400/20 border border-sky-400/40 px-2 py-1 text-[10px] font-black text-sky-200"
                        >
                          🎬 {isEn ? "Motion" : "للموشن"}
                        </button>
                        <button
                          type="button"
                          onClick={() => copyText(r.script)}
                          className="rounded-lg bg-white/10 px-2 py-1 text-[10px] font-bold text-white"
                        >
                          📋 {isEn ? "Copy" : "نسخ"}
                        </button>
                      </div>
                    </div>
                  ))}

                  {repurposeResult.facebookPost && (
                    <div className="rounded-xl bg-indigo-500/15 border border-indigo-400/35 p-2.5 space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-black text-indigo-200">
                          📘 {isEn ? "Ready Facebook Post" : "بوست فيسبوك جاهز للنشر"}
                        </span>
                        <button
                          type="button"
                          onClick={() => copyText(repurposeResult.facebookPost)}
                          className="rounded-lg bg-indigo-400 px-2 py-0.5 text-[10px] font-black text-slate-950"
                        >
                          📋 {isEn ? "Copy Post" : "نسخ البوست"}
                        </button>
                      </div>
                      <p className="text-[11px] text-white/85 whitespace-pre-line leading-relaxed">
                        {repurposeResult.facebookPost}
                      </p>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      const nextTopic = repurposeResult.carouselTopic || repurposeInput.slice(0, 80);
                      setCarouselTopic(nextTopic);
                      setTab("carousel");
                      generateCarousel(nextTopic);
                    }}
                    className="w-full rounded-xl bg-fuchsia-500/25 border border-fuchsia-400/50 py-2 text-xs font-black text-fuchsia-100 active:scale-95"
                  >
                    🎠 {isEn ? "Send to Carousel Maker Now →" : "حوّل الفكرة دي لكاروسيل صور دلوقتي ←"}
                  </button>
                </div>
              )}
            </div>
          )}

          {/* TAB 5: INSTANT QUOTE & TIP CARD MAKER */}
          {tab === "quote_card" && (
            <div className="space-y-2.5">
              <div className="flex gap-1.5">
                <input
                  type="text"
                  value={quoteTopic}
                  onChange={(e) => setQuoteTopic(e.target.value)}
                  placeholder={isEn ? "Topic for daily quote cards..." : "موضوع كارت الحكمة اليومي..."}
                  className="flex-1 rounded-xl bg-black/50 border border-white/15 px-2.5 py-1.5 text-xs text-white outline-none"
                />
                <button
                  type="button"
                  disabled={loading}
                  onClick={generateQuoteIdeas}
                  className="shrink-0 rounded-xl bg-amber-400 px-3 py-1.5 text-[11px] font-black text-slate-950 active:scale-95 disabled:opacity-50"
                >
                  {loading ? "⏳" : isEn ? "✨ 3 Quotes" : "✨ اقترح 3 كروت"}
                </button>
              </div>

              {quoteIdeas.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {quoteIdeas.map((q, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setQuoteCategory(q.category);
                        setQuoteText(q.quote);
                        setQuoteSubtext(q.subtext);
                      }}
                      className="rounded-xl bg-white/10 border border-white/15 px-2.5 py-1 text-[10px] font-bold text-amber-100"
                    >
                      💎 {q.category} #{idx + 1}
                    </button>
                  ))}
                </div>
              )}

              <div className="space-y-1.5">
                <input
                  type="text"
                  value={quoteCategory}
                  onChange={(e) => setQuoteCategory(e.target.value)}
                  placeholder={isEn ? "Category badge" : "تصنيف الكارت"}
                  className="w-full rounded-xl bg-black/50 border border-white/15 px-2.5 py-1 text-[11px] font-bold text-amber-200"
                />
                <textarea
                  rows={2}
                  value={quoteText}
                  onChange={(e) => setQuoteText(e.target.value)}
                  placeholder={isEn ? "Main quote or rule..." : "الحكمة أو النصيحة الأساسية..."}
                  className="w-full rounded-xl bg-black/50 border border-white/15 px-2.5 py-1.5 text-xs font-bold text-white"
                />
                <input
                  type="text"
                  value={quoteSubtext}
                  onChange={(e) => setQuoteSubtext(e.target.value)}
                  placeholder={isEn ? "Short takeaway line" : "جملة ختامية قصيرة"}
                  className="w-full rounded-xl bg-black/50 border border-white/15 px-2.5 py-1 text-[11px] text-white/85"
                />
              </div>

              <div className="flex items-center gap-1.5">
                {(["1:1", "4:5", "9:16"] as const).map((asp) => (
                  <button
                    key={asp}
                    type="button"
                    onClick={() => setQuoteAspect(asp)}
                    className={`flex-1 rounded-xl py-1.5 text-[10px] font-black border ${
                      quoteAspect === asp
                        ? "bg-amber-400 text-slate-950 border-amber-300"
                        : "bg-black/40 text-white/75 border-white/15"
                    }`}
                  >
                    {asp === "1:1"
                      ? isEn
                        ? "1:1 Square"
                        : "1:1 مربع"
                      : asp === "4:5"
                      ? isEn
                        ? "4:5 Feed"
                        : "4:5 فيسبوك/إنستا"
                      : isEn
                      ? "9:16 Status"
                      : "9:16 ستوري/واتساب"}
                  </button>
                ))}
              </div>

              {renderThemePicker()}

              {quotePreview && (
                <div className="space-y-2 text-center">
                  <img
                    src={quotePreview}
                    alt="Quote Card Preview"
                    className="mx-auto max-h-64 rounded-2xl border border-white/15 shadow-xl"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      triggerDownloadUrl(
                        quotePreview,
                        `wamda-quote-card-${quoteAspect.replace(":", "x")}.png`
                      )
                    }
                    className="w-full rounded-xl bg-emerald-400 py-2 text-xs font-black text-slate-950 active:scale-95"
                  >
                    ⬇️ {isEn ? "Download Quote Card PNG" : "تحميل الكارت بجودة عالية PNG"}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
