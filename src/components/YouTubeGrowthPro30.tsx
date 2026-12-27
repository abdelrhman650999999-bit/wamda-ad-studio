"use client";
import WamdaYouTubeStudio40 from "./WamdaYouTubeStudio40";
import React, { useState, useMemo } from "react";
import { triggerHaptic } from "./WamdaDesignSystem30";

export interface CoverPreset30 {
  id: string;
  arLabel: string;
  enLabel: string;
  badgeAr: string;
  badgeEn: string;
  bigAr: string;
  bigEn: string;
  subAr: string;
  subEn: string;
  contrast: number;
  vignette: number;
}

const COVER_PRESETS_30: CoverPreset30[] = [
  {
    id: "shock",
    arLabel: "⚡ صدمة ومفاجأة",
    enLabel: "⚡ Shock Reveal",
    badgeAr: "مفاجأة 2026 ⚡",
    badgeEn: "SHOCKING 2026 ⚡",
    bigAr: "السر اللي محدش قالهولك!",
    bigEn: "THE TRUTH NOBODY SHARES!",
    subAr: "شاهد قبل ما يضيع منك",
    subEn: "Watch before it's gone",
    contrast: 124,
    vignette: 55,
  },
  {
    id: "warning",
    arLabel: "🚨 تحذير عاجل",
    enLabel: "🚨 Stop Mistake",
    badgeAr: "احذر فورًا 🚨",
    badgeEn: "STOP DOING THIS 🚨",
    bigAr: "بطّل الغلطة دي النهاردة!",
    bigEn: "STOP THIS MISTAKE NOW!",
    subAr: "بتضيع 80% من وقتك",
    subEn: "Costing you 80% of results",
    contrast: 128,
    vignette: 60,
  },
  {
    id: "before-after",
    arLabel: "🔄 قبل وبعد",
    enLabel: "🔄 Before / After",
    badgeAr: "تجربة حقيقية ✨",
    badgeEn: "REAL RESULTS ✨",
    bigAr: "الفرق بعد 7 أيام بس!",
    bigEn: "7 DAYS TRANSFORMATION!",
    subAr: "خطوة بخطوة بالموبايل",
    subEn: "Step-by-step on mobile",
    contrast: 120,
    vignette: 44,
  },
  {
    id: "numbers",
    arLabel: "🔥 أرقام قوية",
    enLabel: "🔥 Number Hook",
    badgeAr: "دليل عملي 🔥",
    badgeEn: "PRO GUIDE 🔥",
    bigAr: "3 خطوات ضاعفت النتيجة!",
    bigEn: "3 STEPS THAT 2X RESULTS!",
    subAr: "ملخص كامل في 3 دقائق",
    subEn: "Full breakdown in 3 mins",
    contrast: 122,
    vignette: 48,
  },
  {
    id: "luxury",
    arLabel: "👑 فخم واحترافي",
    enLabel: "👑 Luxury Master",
    badgeAr: "حصري PRO 👑",
    badgeEn: "EXCLUSIVE PRO 👑",
    bigAr: "الدليل الكامل 2026",
    bigEn: "THE 2026 MASTERGUIDE",
    subAr: "كل اللي محتاجه في مكان واحد",
    subEn: "Everything in one place",
    contrast: 118,
    vignette: 52,
  },
  {
    id: "free-secret",
    arLabel: "🎁 مجاني 100%",
    enLabel: "🎁 100% Free",
    badgeAr: "مجاني بالكامل 🎁",
    badgeEn: "100% FREE 🎁",
    bigAr: "أقوى أداة بدون اشتراك!",
    bigEn: "BEST FREE TOOL IN 2026!",
    subAr: "جرّبها من موبايلك الآن",
    subEn: "Try it on your phone now",
    contrast: 125,
    vignette: 46,
  },
];

export function CoverCtrAnalyzer30({
  isEn,
  coverBigText,
  boostContrast,
  showBadge,
  onApplyPreset,
}: {
  isEn: boolean;
  coverBigText: string;
  boostContrast: number;
  showBadge: boolean;
  onApplyPreset: (p: CoverPreset30) => void;
}) {
  const ctr = useMemo(() => {
    const words = coverBigText.trim().split(/\s+/).filter(Boolean).length;
    let score = 55;
    if (words >= 2 && words <= 5) score += 20;
    else if (words > 0 && words <= 7) score += 10;
    if (boostContrast >= 115) score += 12;
    if (showBadge) score += 8;
    if (/[!؟?\d]/.test(coverBigText)) score += 5;
    return {
      score: Math.min(99, score),
      words,
      tipAr:
        words > 5
          ? "نصيحة: قلّل العنوان لـ 3–5 كلمات عشان يتقري بسرعة على الموبايل"
          : "ممتاز! عدد الكلمات مثالي للنقرات السريعة على يوتيوب وفيسبوك",
      tipEn:
        words > 5
          ? "Tip: Keep big cover text to 3–5 punchy words for mobile legibility"
          : "Great! Word count is in the high-CTR mobile sweet spot",
    };
  }, [coverBigText, boostContrast, showBadge]);

  return (
    <div className="rounded-2xl bg-black/45 border border-red-400/30 p-3 space-y-2.5">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-1.5">
          <span className="px-2 py-0.5 rounded-lg bg-gradient-to-r from-red-400 to-amber-300 text-slate-950 text-[10px] font-black">
            CTR 3.0 PRO
          </span>
          <span className="text-[11px] font-black text-white">
            {isEn ? "High-CTR Thumbnail Presets" : "محلل النقر وقوالب الأغلفة الجاهزة"}
          </span>
        </div>
        <span
          className={`text-[10.5px] font-black px-2 py-0.5 rounded-full border ${
            ctr.score >= 85
              ? "bg-emerald-500/15 text-emerald-300 border-emerald-400/35"
              : "bg-amber-400/15 text-amber-200 border-amber-400/35"
          }`}
        >
          CTR {ctr.score}% • {ctr.words} {isEn ? "words" : "كلمات"}
        </span>
      </div>

      <p className="text-[10.5px] text-white/65">{isEn ? ctr.tipEn : ctr.tipAr}</p>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
        {COVER_PRESETS_30.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => {
              triggerHaptic("success");
              onApplyPreset(p);
            }}
            className="px-2.5 py-2 rounded-xl bg-white/[0.05] hover:bg-red-500/20 border border-white/10 hover:border-red-400/40 text-start text-[10.5px] font-black text-white/90 wamda-press truncate"
          >
            {isEn ? p.enLabel : p.arLabel}
          </button>
        ))}
      </div>
    </div>
  );
}

export interface LongFormBlueprint30 {
  id: string;
  arLabel: string;
  enLabel: string;
  topicAr: string;
  topicEn: string;
  minutes: "1" | "3" | "5" | "10";
}

const LONG_BLUEPRINTS_30: LongFormBlueprint30[] = [
  {
    id: "doc-history",
    arLabel: "🏛️ وثائقي تاريخي",
    enLabel: "🏛️ Documentary",
    topicAr: "قصة أعظم اختراعات غيرت شكل العالم الحديث",
    topicEn: "The untold story of inventions that shaped the modern world",
    minutes: "5",
  },
  {
    id: "ai-guide",
    arLabel: "🤖 دليل تقني 2026",
    enLabel: "🤖 2026 AI Guide",
    topicAr: "الدليل العملي لبناء دخل إضافي باستخدام أدوات الذكاء الاصطناعي",
    topicEn: "Practical 2026 guide to building digital products with AI",
    minutes: "5",
  },
  {
    id: "mindset",
    arLabel: "🧠 تطوير الذات",
    enLabel: "🧠 Deep Focus",
    topicAr: "كيف تعيد برمجة عاداتك اليومية للتركيز والانضباط في 30 يوم",
    topicEn: "How to rewire your daily habits for deep focus in 30 days",
    minutes: "3",
  },
  {
    id: "course",
    arLabel: "🎓 درس تعليمي شامل",
    enLabel: "🎓 Full Lesson",
    topicAr: "شرح مبسط ومتكامل لأهم قواعد النطق والاستماع بالإنجليزية الأمريكية",
    topicEn: "Complete beginner-to-confident guide to American English listening",
    minutes: "10",
  },
  {
    id: "business",
    arLabel: "💼 تحليل مشاريع",
    enLabel: "💼 Business Case",
    topicAr: "كيف تنجح المشاريع الصغيرة أونلاين بميزانية محدودة وبدون تعقيد",
    topicEn: "How lean online businesses grow fast on a smart budget",
    minutes: "3",
  },
];

export function LongFormProBar30({
  isEn,
  videoTitle,
  ytDesc,
  seoTags,
  chaptersCount,
  onSelectBlueprint,
}: {
  isEn: boolean;
  videoTitle: string;
  ytDesc: string;
  seoTags: string[];
  chaptersCount: number;
  onSelectBlueprint: (bp: LongFormBlueprint30) => void;
}) {
  const [copiedSeo, setCopiedSeo] = useState(false);

  const copyYoutubeSeoPack = () => {
    triggerHaptic("success");
    const pack = [
      `📺 ${videoTitle}`,
      ytDesc ? `\n${ytDesc}` : "",
      seoTags.length > 0 ? `\n#${seoTags.join(" #").replace(/##+/g, "#")}` : "",
    ]
      .filter(Boolean)
      .join("\n");
    navigator.clipboard?.writeText(pack);
    setCopiedSeo(true);
    setTimeout(() => setCopiedSeo(false), 2000);
  };

  return (
    <div className="rounded-2xl bg-black/45 border border-blue-400/30 p-3 space-y-2">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-1.5">
          <span className="px-2 py-0.5 rounded-lg bg-gradient-to-r from-blue-400 to-amber-300 text-slate-950 text-[10px] font-black">
            LONG-FORM 3.0
          </span>
          <span className="text-[11px] font-black text-white">
            {isEn ? "5 Documentary & Course Blueprints" : "5 قوالب حلقات طويلة جاهزة بضغطة"}
          </span>
        </div>
        <button
          type="button"
          onClick={copyYoutubeSeoPack}
          className="px-2.5 py-1 rounded-xl bg-blue-500/20 hover:bg-blue-500/30 border border-blue-400/40 text-blue-200 text-[10px] font-black wamda-press"
        >
          {copiedSeo
            ? "✅ تم نسخ باقة SEO"
            : isEn
            ? `📋 Copy SEO (${chaptersCount} ch)`
            : `📋 نسخ وصف وSEO (${chaptersCount} فصل)`}
        </button>
      </div>

      <div className="flex items-center gap-1.5 overflow-x-auto wamda-no-scrollbar pb-0.5">
        {LONG_BLUEPRINTS_30.map((bp) => (
          <button
            key={bp.id}
            type="button"
            onClick={() => {
              triggerHaptic("success");
              onSelectBlueprint(bp);
            }}
            className="shrink-0 px-2.5 py-1.5 rounded-xl bg-white/[0.06] hover:bg-blue-500/20 border border-white/10 hover:border-blue-400/40 text-[10.5px] font-black text-white/90 wamda-press"
          >
            {isEn ? bp.enLabel : bp.arLabel} ({bp.minutes}m)
          </button>
        ))}
      </div>

      <WamdaYouTubeStudio40 isEn={isEn} />
    </div>
  );
}
