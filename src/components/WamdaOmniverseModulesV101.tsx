"use client";
import WamdaMarketIntel40 from "./WamdaMarketIntel40";
import { triggerHaptic } from "./WamdaDesignSystem30";
import React, { useState } from "react";
import {
  IconSparkles,
  IconBolt,
  IconCopy,
  IconCheck,
  IconRadar,
  IconFolderVault,
  IconCrown,
  IconDownload,
  IconShare,
  IconCalculator,
  IconShieldCheck,
  IconTrash,
  IconTarget,
} from "./WamdaIcons";

/* ============================================================================
   1) V101 PRO LAB COMMAND DECK — TAILORED BOOSTER FOR ALL 13 PRO SUB-STUDIOS
   ============================================================================ */
type StudioGuide = {
  titleAr: string;
  titleEn: string;
  ratio: string;
  tipAr: string;
  tipEn: string;
  presets: Array<{ label: string; prompt: string }>;
};

const PRO_STUDIO_GUIDES: Record<string, StudioGuide> = {
  autopilot: {
    titleAr: "مصنع الحلقات الأوتوماتيكي",
    titleEn: "AutoPilot Episode Factory",
    ratio: "9:16 Reels / Shorts",
    tipAr: "اكتب فكرة الحلقة وهيتولد السكربت والمشاهد والصوت والمؤثرات بدون موسيقى.",
    tipEn: "Enter an episode idea to generate script, scenes, voiceover, and zero-music SFX.",
    presets: [
      { label: "سر تسويقي 60 ثانية", prompt: "ليه 90% من الإعلانات بتخسر فلوسها في أول 3 ثواني؟ السر في الهوك البصري وعرض القيمة الواضح." },
      { label: "قصة نجاح سريعة", prompt: "إزاي براند صغير بدأ بـ 5000 جنيه وحقق 200 أوردر في أسبوع واحد بخطة محتوى ذكية." },
    ],
  },
  montage: {
    titleAr: "استوديو المونتاج السينمائي",
    titleEn: "Cinema Montage Studio",
    ratio: "9:16 & 16:9 Cinema",
    tipAr: "ارفع لقطاتك وفعّل التقطيع السريع مع مؤثرات الانتقال السينمائية (بدون موسيقى).",
    tipEn: "Upload clips and enable punchy cuts with pure cinema SFX transitions (zero music).",
    presets: [
      { label: "تقطيع تيك توك سريع", prompt: "مونتاج سريع بإيقاع 1.8 ثانية لكل لقطة مع زوم ديناميكي وترجمة هرموزي واضحة." },
      { label: "استعراض منتج فاخر", prompt: "لقطات بطيئة ناعمة بإضاءة ذهبية وإبراز تفاصيل الخامة مع صوت تعليق فخم." },
    ],
  },
  motion: {
    titleAr: "استوديو الموشن جرافيك",
    titleEn: "Motion Graphics Studio",
    ratio: "9:16 & 1:1 Social",
    tipAr: "اختر 3 جمل قصيرة وقوية — الموشن جرافيك بيكسب بأرقام كبيرة وحركة ناعمة.",
    tipEn: "Use 3 crisp punchy lines — motion graphics win with bold numbers and smooth easing.",
    presets: [
      { label: "عرض خصم ناري", prompt: "خصم 40% لمدة 48 ساعة • شحن مجاني لكل المحافظات • اطلب الآن قبل نفاد الكمية" },
      { label: "تطبيق / خدمة رقمية", prompt: "وفّر 10 ساعات أسبوعياً • كل أدواتك في مكان واحد • ابدأ تجربتك المجانية اليوم" },
    ],
  },
  whiteboard: {
    titleAr: "استوديو أنيميشن بورد",
    titleEn: "Whiteboard Animation Studio",
    ratio: "16:9 & 9:16 Explainer",
    tipAr: "ممتاز للشرح التعليمي والكورسات وتبسيط الخدمات المعقدة برسوم اليد.",
    tipEn: "Ideal for courses, tutorials, and simplifying complex services with hand-drawn visuals.",
    presets: [
      { label: "شرح كورس تعليمي", prompt: "في 3 خطوات بسيطة هتتعلم إزاي تتكلم إنجليزي بطلاقة بدون تردد خلال 30 يوم فقط." },
      { label: "تبسيط خدمة تجارية", prompt: "مشكلتك مش في المنتج.. مشكلتك في طريقة عرضه! شوف إزاي بنضاعف مبيعاتك خطوة بخطوة." },
    ],
  },
  videocover: {
    titleAr: "استوديو الغلاف والعنوان الفيروسي",
    titleEn: "Viral Cover & Title Studio",
    ratio: "16:9 YouTube / 9:16 Reels",
    tipAr: "استخدم 3 إلى 4 كلمات فقط على الغلاف بلون متباين عشان تضاعف نسبة النقر CTR.",
    tipEn: "Keep cover text to 3-4 high-contrast words to maximize click-through rate.",
    presets: [
      { label: "عنوان فضولي قوي", prompt: "الغلطة اللي دمّرت مبيعاتك! (الحل في 60 ثانية)" },
      { label: "مقارنة صادمة", prompt: "قبل وبعد التطوير.. فرق مستحيل تصدقه!" },
    ],
  },
  scriptmotion: {
    titleAr: "استوديو تحويل السكربت لموشن",
    titleEn: "Script-to-Motion AI Studio",
    ratio: "9:16 & 16:9",
    tipAr: "قسّم السكربت لفقرات قصيرة (سطرين لكل مشهد) عشان كل مشهد ياخد حركة مضبوطة.",
    tipEn: "Split scripts into 2-line beats so each scene gets clean motion timing.",
    presets: [
      { label: "سكربت إعلان 30 ثانية", prompt: "زهقت من الإعلانات اللي محدش بيقف عندها؟\nومضة ستوديو بيحول فكرتك لإعلان احترافي في ثواني.\nاطلب نسختك الآن وابدأ البيع!" },
      { label: "سكربت توعية ومحتوى", prompt: "3 عادات يومية بتضاعف تركيزك وإنتاجيتك:\nأولاً: ابدأ بأهم مهمة قبل فتح الموبايل.\nثانياً: قسّم وقتك لبلوكات 25 دقيقة." },
    ],
  },
  longvideo: {
    titleAr: "استوديو الفيديو الطويل لليوتيوب",
    titleEn: "Long-Form YouTube Studio",
    ratio: "16:9 Full HD",
    tipAr: "قسّم الفيديو لفصول واضحة مع هوك قوي في أول 15 ثانية عشان تحافظ على المشاهدين.",
    tipEn: "Structure into clear chapters with a strong 15-second hook for high retention.",
    presets: [
      { label: "دليل شامل 5 دقائق", prompt: "الدليل الكامل لبناء مشروع رقمي مربح من الصفر خطوة بخطوة في 2026" },
      { label: "مراجعة ومقارنة", prompt: "أفضل 5 أدوات ذكاء اصطناعي لأصحاب المشاريع الصغيرة (مقارنة عملية)" },
    ],
  },
  titan: {
    titleAr: "جناح الأدوات الخارقة 4×1",
    titleEn: "Titan 4-in-1 Power Suite",
    ratio: "Multi-Format Pro",
    tipAr: "اجمع بين تحليل الجمهور، خطة المحتوى، وتنويعات الإعلانات في جلسة عمل واحدة.",
    tipEn: "Combine audience insights, content calendar, and ad variations in one workflow.",
    presets: [
      { label: "خطة إطلاق متكاملة", prompt: "خطة إطلاق منتج جديد لمدة 14 يوم على تيك توك وإنستجرام بميزانية ذكية." },
      { label: "حملة إعادة استهداف", prompt: "إعلانات إعادة استهداف للعملاء اللي سألوا على السعر ومكملوش الطلب." },
    ],
  },
  portrait: {
    titleAr: "استوديو الصور الفخمة والبورتريه",
    titleEn: "Luxury Portrait Studio",
    ratio: "4:5 & 9:16 Studio",
    tipAr: "استخدم إضاءة استوديو دافئة وخلفية داكنة فخمة لبروفايلات الأعمال والبراند الشخصي.",
    tipEn: "Use warm rim lighting and dark obsidian backdrops for executive personal branding.",
    presets: [
      { label: "بورتريه رائد أعمال", prompt: "إضاءة سينمائية دافئة، بدلة كاجوال داكنة، خلفية استوديو فخمة بعمق ميدان ناعم." },
      { label: "غلاف براند شخصي", prompt: "لقطة احترافية عالية الوضوح مع تباين ذهبي ناعم ومظهر مجلات عالمية." },
    ],
  },
  product: {
    titleAr: "استوديو تصوير المنتجات 3D",
    titleEn: "3D Product Showcase Studio",
    ratio: "1:1 & 4:5 E-Commerce",
    tipAr: "ارفع صورة منتجك بخلفية واضحة واختار منصة عرض رخام أو خشب فخم لرفع قيمة المنتج.",
    tipEn: "Upload a clean product shot and place it on marble or obsidian pedestals to elevate perceived value.",
    presets: [
      { label: "منصة رخام وإضاءة ذهبية", prompt: "منتج على قاعدة رخام أسود فاخر مع انعكاس إضاءة ذهبية ناعمة وظلال استوديو." },
      { label: "عرض متجر إلكتروني نظيف", prompt: "خلفية مينيمال ناعمة مع إضاءة نهارية طبيعية تبرز تفاصيل العبوة بوضوح." },
    ],
  },
  productad: {
    titleAr: "استوديو ريلز إعلانات المنتجات",
    titleEn: "Product Ad Reel Studio",
    ratio: "9:16 Vertical Ad",
    tipAr: "اعرض المنتج في أول ثانية مع السعر أو العرض الواضح ونداء إجراء مباشر للواتساب.",
    tipEn: "Show the product in second 1 with a clear offer and direct WhatsApp CTA.",
    presets: [
      { label: "ريلز مبيعات مباشر", prompt: "إعلان ريلز سريع يعرض المنتج من 3 زوايا مع ضمان استبدال وشحن خلال 48 ساعة." },
      { label: "ريلز مقارنة الجودة", prompt: "ليه تدفع أكتر لما تقدر تاخد نفس الجودة الفخمة بنص السعر؟ شوف الفرق بنفسك!" },
    ],
  },
  quran: {
    titleAr: "استوديو فيديوهات القرآن الكريم",
    titleEn: "Quran Video Studio",
    ratio: "9:16 & 16:9 Pure",
    tipAr: "تلاوات نقية بتصميم خط عربي واضح وخلفيات طبيعية هادئة (بدون أي موسيقى تماماً).",
    tipEn: "Pure recitations with crisp Arabic calligraphy and serene nature visuals (strictly zero music).",
    presets: [
      { label: "مقطع تلاوة قصير هادئ", prompt: "آيات السكينة والطمأنينة بخلفية ليلية هادئة وخط عثماني واضح ومريح للعين." },
      { label: "أذكار الصباح والمساء", prompt: "تصميم ريلز أذكار قصير بتباين ذهبي دافئ وحركة ناعمة." },
    ],
  },
  docssuite: {
    titleAr: "استوديو المستندات والعروض والاختبارات",
    titleEn: "Docs, Slides & Exams Studio",
    ratio: "A4 PDF & 16:9 Slides",
    tipAr: "اصنع عروض تقديمية احترافية أو ملخصات واختبارات جاهزة للطباعة والبيع في دقائق.",
    tipEn: "Generate print-ready PDFs, business slide decks, and interactive quizzes in minutes.",
    presets: [
      { label: "عرض مبيعات لعميل", prompt: "عرض تقديمي احترافي من 8 شرائح لتسويق خدمات تصميم الإعلانات للشركات." },
      { label: "مذكرة واختبار تفاعلي", prompt: "ملخص منظم + بنك أسئلة بالإجابات النموذجية جاهز للطباعة." },
    ],
  },
};

export function ProLabCommandBarV101({
  activeTab,
  isEn,
}: {
  activeTab: string;
  isEn: boolean;
}) {
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const guide = PRO_STUDIO_GUIDES[activeTab] || PRO_STUDIO_GUIDES.autopilot;

  const copyPreset = (text: string, idx: number) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 1600);
  };

  return (
    <div className="rounded-3xl bg-gradient-to-br from-white/[0.04] via-white/[0.02] to-amber-500/[0.04] border border-white/[0.1] p-3.5 space-y-2.5 shadow-[0_12px_36px_-18px_rgba(0,0,0,0.85)]">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="w-7 h-7 rounded-xl bg-amber-400/15 border border-amber-400/30 flex items-center justify-center text-amber-300 shrink-0">
            <IconSparkles className="w-3.5 h-3.5" />
          </span>
          <div className="min-w-0">
            <p className="text-xs font-black text-white truncate">
              {isEn ? guide.titleEn : guide.titleAr}
            </p>
            <p className="text-[10px] text-white/55 truncate">
              {guide.ratio} • {isEn ? "Zero-Music Cinema SFX" : "مؤثرات سينمائية بدون موسيقى"}
            </p>
          </div>
        </div>
        <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 shrink-0">
          V101 PRO
        </span>
      </div>

      <p className="text-[11px] text-white/75 leading-relaxed">
        {isEn ? guide.tipEn : guide.tipAr}
      </p>

      <div className="grid grid-cols-2 gap-1.5">
        {guide.presets.map((p, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => copyPreset(p.prompt, idx)}
            className="text-right rounded-2xl bg-black/40 hover:bg-white/[0.07] border border-white/[0.08] px-2.5 py-2 transition active:scale-[0.98] flex items-center justify-between gap-1.5"
          >
            <span className="text-[10px] font-bold text-white/85 truncate">{p.label}</span>
            <span className="text-amber-300 shrink-0">
              {copiedIdx === idx ? <IconCheck className="w-3.5 h-3.5 text-emerald-400" /> : <IconCopy className="w-3.5 h-3.5" />}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

/* ============================================================================
   2) V101 COMPETITOR CRACKER PRO — FULL OBSIDIAN OVERHAUL FOR SPY TAB
   ============================================================================ */
type CompetitorReportLike = {
  competitorHook?: string;
  whyItWorks?: string[];
  weaknesses?: string[];
  counterAd?: {
    title?: string;
    body?: string;
    videoHook?: string;
    score?: number;
  };
};

const WEAKNESS_BOOSTERS = [
  { label: "السعر مبالغ فيه", text: "نفس الجودة الفخمة بسعر أذكى بـ 30% + ضمان استبدال" },
  { label: "مفيش ضمان واضح", text: "ضمان ذهبي 14 يوم واسترجاع فوري لو معجبكش" },
  { label: "التوصيل بطيء", text: "شحن سريع خلال 24-48 ساعة ومعاينة قبل الدفع" },
  { label: "عرض غامض", text: "عرض واضح ومباشر: قطعتين + هدية مجانية لفترة محدودة" },
];

const COUNTER_FRAMEWORKS = [
  {
    name: "ضربة المقارنة الذكية",
    copy: "قبل ما تدفع فلوسك في إعلان شكله حلو وخلاص.. اسأل نفسك: هل فيه ضمان ومعاينة قبل الدفع؟ عندنا بتشوف الجودة بعينك الأول وتدفع وإنت مطمّن!",
  },
  {
    name: "ضربة التوفير الفوري",
    copy: "ليه تدفع ضعف السعر عشان اسم البراند بس؟ جبنالك نفس الخامة الأصلية بسعر مباشر من المصنع وخصم لفترة محدودة — الحق قبل ما الكمية تخلص.",
  },
  {
    name: "ضربة الحل الأسرع",
    copy: "الفرق بين الإعلان العادي والنتيجة الحقيقية هو الوقت: معانا بتستلم النتيجة في دقائق مش أيام، وبدعم مباشر خطوة بخطوة على واتساب.",
  },
];

export function CompetitorCrackerProV101({
  compPreview,
  compProduct,
  setCompProduct,
  compOffer,
  setCompOffer,
  crackErr,
  cracking,
  handleCompUpload,
  crackCompetitor,
  compReport,
  applyCounterAdToStudio,
}: {
  compPreview: string;
  compProduct: string;
  setCompProduct: (v: string) => void;
  compOffer: string;
  setCompOffer: (v: string) => void;
  crackErr: string;
  cracking: boolean;
  handleCompUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  crackCompetitor: () => void;
  compReport: CompetitorReportLike | null;
  applyCounterAdToStudio: () => void;
}) {
  const [copiedKey, setCopiedKey] = useState<string>("");

  const copyText = (key: string, text: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(""), 1600);
  };

  const counterScore = compReport?.counterAd?.score || 96;
  const compScore = Math.max(58, Math.min(82, counterScore - 18));

  return (
    <section className="max-w-xl mx-auto p-4 space-y-4">
      <div className="rounded-3xl bg-white/[0.03] border border-white/[0.09] p-4 space-y-3.5 shadow-[0_16px_44px_-22px_rgba(0,0,0,0.9)]">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-2xl bg-cyan-400/15 border border-cyan-400/30 flex items-center justify-center text-cyan-300">
              <IconRadar className="w-5 h-5" />
            </span>
            <div>
              <h2 className="font-black text-sm text-white">رادار تفكيك إعلانات المنافسين</h2>
              <p className="text-[11px] text-white/55">حلّل إعلان منافسك واكتب إعلان مضاد يكسر السوق</p>
            </div>
          </div>
          <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-cyan-400/15 border border-cyan-400/30 text-cyan-300">
            SPY 3.0 PRO
          </span>
        </div>

        <label className="block w-full text-center py-4 px-3 rounded-2xl border border-dashed border-cyan-400/45 bg-cyan-500/[0.06] hover:bg-cyan-500/[0.1] text-xs font-bold text-cyan-200 cursor-pointer transition">
          {compPreview
            ? "تم رفع سكرين شوت المنافس بنجاح (اضغط للتغيير)"
            : "ارفع سكرين شوت لأي إعلان منافس (فيسبوك / تيك توك / إنستجرام)"}
          <input
            type="file"
            accept="image/*"
            onChange={handleCompUpload}
            className="hidden"
          />
        </label>

        {compPreview && (
          <img
            src={compPreview}
            alt="Competitor Ad"
            className="w-full max-h-60 object-contain rounded-2xl border border-white/10 bg-black/60"
          />
        )}

        {/* Phase 13: 4 Quick Counter-Attack Angle Chips */}
        <div className="space-y-1.5">
          <div className="text-[10px] font-black text-cyan-200/80">
            ⚡ زوايا الهجوم المضاد السريعة (اضغط لتعبئة عرضك المضاد):
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            {[
              { label: "🛡️ ضمان استبدال فوري", text: "ضمان استبدال فوري + المعاينة قبل الدفع + شحن أسرع" },
              { label: "⚡ تسليم أسرع 2x", text: "توصيل خلال 24 ساعة مع دعم مباشر على واتساب" },
              { label: "🎁 هدية + خصم حصري", text: "خصم 30% اليوم فقط + هدية مجانية مع كل طلب" },
              { label: "⭐ جودة أعلى بسعر أذكى", text: "خامة أصلية مضمونة بتقييم 4.9/5 وبسعر أقل من السوق" },
            ].map((ang) => (
              <button
                key={ang.label}
                type="button"
                onClick={() => {
                  triggerHaptic("success");
                  setCompOffer(ang.text);
                }}
                className="px-2.5 py-1.5 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-400/25 text-[10px] font-black text-cyan-100 text-start wamda-press truncate"
              >
                {ang.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <input
            value={compProduct}
            onChange={(e) => setCompProduct(e.target.value)}
            placeholder="اسم منتجك أو خدمتك أو تطبيقك"
            className="w-full rounded-2xl bg-black/50 border border-white/12 px-3.5 py-2.5 text-xs text-white placeholder:text-white/40 outline-none focus:border-cyan-400/60"
          />
          <input
            value={compOffer}
            onChange={(e) => setCompOffer(e.target.value)}
            placeholder="ميزتك أو عرضك الأقوى (مثال: خصم 40% + معاينة قبل الدفع)"
            className="w-full rounded-2xl bg-black/50 border border-white/12 px-3.5 py-2.5 text-xs text-white placeholder:text-white/40 outline-none focus:border-cyan-400/60"
          />
        </div>

        <div className="space-y-1.5">
          <p className="text-[10px] font-bold text-white/55">أضف ميزة تنافسية قاتلة بضغطة واحدة:</p>
          <div className="flex flex-wrap gap-1.5">
            {WEAKNESS_BOOSTERS.map((b, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setCompOffer(b.text)}
                className="px-2.5 py-1.5 rounded-xl bg-white/[0.04] hover:bg-cyan-500/15 border border-white/[0.08] hover:border-cyan-400/40 text-[10px] font-bold text-white/80 transition active:scale-95"
              >
                + {b.label}
              </button>
            ))}
          </div>
        </div>

        {crackErr && (
          <p className="text-xs text-rose-300 bg-rose-500/10 border border-rose-500/30 rounded-xl px-3 py-2">
            {crackErr}
          </p>
        )}

        <button
          type="button"
          onClick={crackCompetitor}
          disabled={cracking}
          className="w-full py-3 rounded-2xl bg-gradient-to-r from-cyan-400 via-sky-400 to-indigo-400 text-slate-950 font-black text-xs flex items-center justify-center gap-2 shadow-lg disabled:opacity-50 active:scale-[0.98] transition"
        >
          <IconBolt className="w-4 h-4" />
          <span>{cracking ? "جاري تفكيك إعلان المنافس..." : "فكّك إعلان المنافس واكتب إعلان مضاد أقوى"}</span>
        </button>
      </div>

      {compReport && (
        <div className="rounded-3xl bg-gradient-to-b from-cyan-950/35 via-black/80 to-black border border-cyan-500/30 p-4 space-y-4 shadow-xl">
          {/* Score Comparison Meter */}
          <div className="rounded-2xl bg-black/50 border border-white/10 p-3 space-y-2">
            <div className="flex items-center justify-between text-[11px] font-bold">
              <span className="text-white/60">قوة إعلان المنافس: {compScore}%</span>
              <span className="text-emerald-300">قوة إعلانك المضاد: {counterScore}%</span>
            </div>
            <div className="h-2 rounded-full bg-white/10 overflow-hidden flex">
              <div className="bg-rose-400/80 h-full" style={{ width: `${compScore / 2}%` }} />
              <div className="bg-emerald-400 h-full" style={{ width: `${counterScore / 2}%` }} />
            </div>
          </div>

          <div className="space-y-1">
            <p className="text-[11px] text-cyan-300 font-black flex items-center gap-1.5">
              <IconTarget className="w-3.5 h-3.5" /> الهوك اللي شدّ العين عند المنافس:
            </p>
            <p className="text-xs font-bold text-white bg-white/[0.04] rounded-xl p-2.5 border border-white/[0.07]">
              {compReport.competitorHook}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div className="rounded-2xl bg-emerald-500/[0.06] border border-emerald-500/20 p-3 space-y-1.5">
              <p className="text-[11px] text-emerald-300 font-black">نقاط قوته:</p>
              <ul className="list-disc pr-4 text-[11px] text-white/80 space-y-1">
                {(compReport.whyItWorks || []).map((w, i) => (
                  <li key={i}>{w}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl bg-rose-500/[0.06] border border-rose-500/20 p-3 space-y-1.5">
              <p className="text-[11px] text-rose-300 font-black">نقاط ضعفه (مكان الضربة):</p>
              <ul className="list-disc pr-4 text-[11px] text-white/80 space-y-1">
                {(compReport.weaknesses || []).map((w, i) => (
                  <li key={i}>{w}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="rounded-2xl bg-white/[0.04] border border-amber-400/35 p-3.5 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-black text-amber-300">إعلانك المضاد الجاهز للنشر</span>
              <button
                type="button"
                onClick={() =>
                  copyText(
                    "counter",
                    `${compReport.counterAd?.title || ""}\n\n${compReport.counterAd?.body || ""}\n\nهوك الفيديو: ${compReport.counterAd?.videoHook || ""}`
                  )
                }
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-white/10 text-[10px] font-bold text-white"
              >
                {copiedKey === "counter" ? <IconCheck className="w-3.5 h-3.5 text-emerald-400" /> : <IconCopy className="w-3.5 h-3.5" />}
                {copiedKey === "counter" ? "تم النسخ" : "نسخ الإعلان"}
              </button>
            </div>
            <h3 className="font-black text-sm text-white">{compReport.counterAd?.title}</h3>
            <p className="text-xs text-white/80 leading-relaxed whitespace-pre-line">
              {compReport.counterAd?.body}
            </p>
            {compReport.counterAd?.videoHook && (
              <p className="text-[11px] text-amber-200 bg-amber-400/10 border border-amber-400/25 rounded-xl p-2 font-bold">
                هوك أول 3 ثواني: {compReport.counterAd.videoHook}
              </p>
            )}
            <button
              type="button"
              onClick={applyCounterAdToStudio}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-amber-300 text-slate-950 font-black text-xs flex items-center justify-center gap-1.5 active:scale-[0.98] transition"
            >
              <IconSparkles className="w-4 h-4" />
              <span>انقله للاستوديو واعمل منه فيديو وبوستر فوراً</span>
            </button>
          </div>
        </div>
      )}

      {/* Ready-to-use Competitive Frameworks */}
      <div className="rounded-3xl bg-white/[0.025] border border-white/[0.08] p-4 space-y-2.5">
        <p className="text-xs font-black text-white">3 زوايا هجوم تنافسية جاهزة للنسخ الفوري</p>
        <div className="space-y-2">
          {COUNTER_FRAMEWORKS.map((fw, idx) => (
            <div key={idx} className="rounded-2xl bg-black/40 border border-white/[0.07] p-3 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-black text-cyan-300">{fw.name}</span>
                <button
                  type="button"
                  onClick={() => copyText(`fw-${idx}`, fw.copy)}
                  className="inline-flex items-center gap-1 text-[10px] font-bold text-white/75 hover:text-white"
                >
                  {copiedKey === `fw-${idx}` ? <IconCheck className="w-3.5 h-3.5 text-emerald-400" /> : <IconCopy className="w-3.5 h-3.5" />}
                  {copiedKey === `fw-${idx}` ? "تم" : "نسخ"}
                </button>
              </div>
              <p className="text-[11px] text-white/75 leading-relaxed">{fw.copy}</p>
            </div>
          ))}
        </div>
      </div>
      <WamdaMarketIntel40 />
    </section>
  );
}

/* ============================================================================
   3) V101 CAMPAIGN VAULT PRO — AGENCY ANALYTICS + EXPORT + 1-TAP CLIENT SHARE
   ============================================================================ */
type VaultCampaignLike = {
  id: string;
  productName: string;
  offer: string;
  platform: string;
  createdAt: string;
  result?: {
    variants?: Array<{ title?: string; body?: string; score?: number }>;
  };
};

export function CampaignVaultProV101<T extends VaultCampaignLike>({
  vault,
  vaultQuery,
  setVaultQuery,
  vaultPlatFilter,
  setVaultPlatFilter,
  loadFromVault,
  deleteFromVault,
  onCreateFirst,
}: {
  vault: T[];
  vaultQuery: string;
  setVaultQuery: (v: string) => void;
  vaultPlatFilter: string;
  setVaultPlatFilter: (v: string) => void;
  loadFromVault: (item: T) => void;
  deleteFromVault: (id: string) => void;
  onCreateFirst: () => void;
}) {
  const [sortBy, setSortBy] = useState<"newest" | "score">("newest");
  const [copiedId, setCopiedId] = useState<string>("");

  const avgScore = vault.length
    ? Math.round(
        vault.reduce((acc, c) => acc + (c.result?.variants?.[0]?.score || 94), 0) /
          vault.length
      )
    : 0;
  const hoursSaved = (vault.length * 2.5).toFixed(1);
  const egpSaved = (vault.length * 650).toLocaleString("en-US");

  const filteredVault = vault
    .filter((item) => {
      const matchesPlat = vaultPlatFilter === "ALL" || item.platform === vaultPlatFilter;
      const q = vaultQuery.trim().toLowerCase();
      const matchesQ =
        !q ||
        item.productName.toLowerCase().includes(q) ||
        item.offer.toLowerCase().includes(q);
      return matchesPlat && matchesQ;
    })
    .sort((a, b) => {
      if (sortBy === "score") {
        return (b.result?.variants?.[0]?.score || 94) - (a.result?.variants?.[0]?.score || 94);
      }
      return 0;
    });

  const copyCampaign = (item: T, mode: "ad" | "client") => {
    const v0 = item.result?.variants?.[0];
    const txt =
      mode === "client"
        ? `ملخص حملة إعلانية جاهزة — ${item.productName}\nالمنصة: ${item.platform}\nالعرض: ${item.offer || "—"}\nتقييم القوة: ${v0?.score || 94}%\n\nالعنوان:\n${v0?.title || ""}\n\nنص الإعلان:\n${v0?.body || ""}\n\n(تم التجهيز عبر ومضة ستوديو PRO)`
        : `${v0?.title || item.productName}\n\n${v0?.body || item.offer}`;
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(txt).catch(() => {});
    }
    setCopiedId(`${item.id}-${mode}`);
    setTimeout(() => setCopiedId(""), 1600);
  };

  const exportAllBackup = () => {
    if (!vault.length || typeof document === "undefined") return;
    const lines = vault.map((c, idx) => {
      const v0 = c.result?.variants?.[0];
      return `=== حملة #${idx + 1}: ${c.productName} (${c.platform}) ===\nالتاريخ: ${c.createdAt}\nالعرض: ${c.offer}\nالعنوان: ${v0?.title || ""}\nالنص:\n${v0?.body || ""}\n`;
    });
    const blob = new Blob([lines.join("\n\n")], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `wamda-campaigns-backup-${vault.length}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportAllCsv = () => {
    if (!vault.length || typeof document === "undefined") return;
    triggerHaptic("success");
    const esc = (s: string) => `"${String(s || "").replace(/"/g, '""').replace(/\r?\n/g, " ")}"`;
    const header = ["#", "المنتج", "المنصة", "التاريخ", "العرض", "التقييم", "العنوان", "نص الإعلان"].join(",");
    const rows = vault.map((c, idx) => {
      const v0 = c.result?.variants?.[0];
      return [
        idx + 1,
        esc(c.productName),
        esc(c.platform),
        esc(c.createdAt),
        esc(c.offer),
        `${v0?.score || 94}%`,
        esc(v0?.title || ""),
        esc(v0?.body || ""),
      ].join(",");
    });
    const csvContent = "\uFEFF" + [header, ...rows].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `wamda-campaigns-vault-${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="max-w-xl mx-auto p-4 space-y-4">
      {/* Header + Export */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="w-9 h-9 rounded-2xl bg-amber-400/15 border border-amber-400/30 flex items-center justify-center text-amber-300">
            <IconFolderVault className="w-5 h-5" />
          </span>
          <div>
            <h2 className="font-black text-sm text-white">خزنة حملاتك وإحصائيات الوكالة</h2>
            <p className="text-[11px] text-white/55">إدارة، نسخ، وتصدير حملاتك بضغطة واحدة</p>
          </div>
        </div>
        {vault.length > 0 && (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={exportAllCsv}
              className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/35 text-[10.5px] font-black text-emerald-200 wamda-press"
            >
              <span>📊 CSV</span>
            </button>
            <button
              type="button"
              onClick={exportAllBackup}
              className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.1] border border-white/12 text-[10.5px] font-bold text-amber-300 wamda-press"
            >
              <IconDownload className="w-3.5 h-3.5" />
              <span>TXT</span>
            </button>
          </div>
        )}
      </div>

      {/* 4 Agency KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        <div className="rounded-2xl bg-white/[0.03] border border-white/[0.09] p-3 text-center">
          <p className="text-[10px] text-white/55">إجمالي الحملات</p>
          <p className="text-lg font-black text-white mt-0.5">{vault.length}</p>
        </div>
        <div className="rounded-2xl bg-emerald-500/[0.07] border border-emerald-500/25 p-3 text-center">
          <p className="text-[10px] text-emerald-200/70">متوسط القوة</p>
          <p className="text-lg font-black text-emerald-300 mt-0.5">{avgScore ? `${avgScore}%` : "—"}</p>
        </div>
        <div className="rounded-2xl bg-amber-500/[0.07] border border-amber-500/25 p-3 text-center">
          <p className="text-[10px] text-amber-200/70">ساعات موفّرة</p>
          <p className="text-lg font-black text-amber-300 mt-0.5">{hoursSaved} س</p>
        </div>
        <div className="rounded-2xl bg-violet-500/[0.08] border border-violet-500/25 p-3 text-center">
          <p className="text-[10px] text-violet-200/75">قيمة موفّرة</p>
          <p className="text-sm font-black text-violet-300 mt-1">{egpSaved} ج.م</p>
        </div>
      </div>

      {/* Search + Platform Filter + Sort */}
      <div className="flex flex-wrap gap-2">
        <input
          value={vaultQuery}
          onChange={(e) => setVaultQuery(e.target.value)}
          placeholder="ابحث باسم المنتج أو العرض..."
          className="flex-1 min-w-[160px] rounded-2xl bg-black/50 border border-white/12 px-3.5 py-2 text-xs text-white placeholder:text-white/40 outline-none focus:border-amber-400/50"
        />
        <select
          value={vaultPlatFilter}
          onChange={(e) => setVaultPlatFilter(e.target.value)}
          className="rounded-2xl bg-black/70 border border-white/12 px-2.5 py-2 text-xs text-white"
        >
          <option value="ALL">كل المنصات</option>
          <option value="TikTok">TikTok</option>
          <option value="Instagram Reels">Instagram</option>
          <option value="Facebook">Facebook</option>
          <option value="YouTube Shorts">YouTube</option>
        </select>
        <button
          type="button"
          onClick={() => setSortBy(sortBy === "newest" ? "score" : "newest")}
          className="px-3 py-2 rounded-2xl bg-white/[0.05] border border-white/12 text-[11px] font-bold text-white/80"
        >
          {sortBy === "newest" ? "الأحدث" : "الأقوى %"}
        </button>
      </div>

      {/* Campaign Cards */}
      {filteredVault.length === 0 ? (
        <div className="rounded-3xl bg-white/[0.03] border border-white/[0.08] p-7 text-center space-y-3">
          <p className="text-sm font-bold text-white/80">لسه مفيش حملات محفوظة في خزنتك</p>
          <p className="text-xs text-white/50">كل إعلان بتعمله في الاستوديو بيتحفظ هنا تلقائياً عشان ترجعله أو تبعته لعميلك.</p>
          <button
            type="button"
            onClick={onCreateFirst}
            className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-amber-400 to-amber-300 text-slate-950 text-xs font-black inline-flex items-center gap-1.5"
          >
            <IconBolt className="w-4 h-4" />
            <span>أنشئ أول حملة دلوقتي</span>
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredVault.map((item) => {
            const score = item.result?.variants?.[0]?.score || 94;
            return (
              <div
                key={item.id}
                className="rounded-3xl bg-white/[0.03] border border-white/[0.09] p-4 space-y-2.5 shadow-lg"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="font-black text-sm text-white truncate">{item.productName}</h3>
                    <p className="text-[10px] text-white/50 mt-0.5">
                      {item.platform} • {item.createdAt}
                    </p>
                  </div>
                  <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 shrink-0">
                    {score}%
                  </span>
                </div>

                {item.offer && <p className="text-xs text-amber-200/90 font-semibold">{item.offer}</p>}
                {item.result?.variants?.[0]?.title && (
                  <p className="text-xs text-white/65 line-clamp-2">{item.result.variants[0].title}</p>
                )}

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 pt-1">
                  <button
                    type="button"
                    onClick={() => loadFromVault(item)}
                    className="py-2 px-2.5 rounded-xl bg-white text-slate-950 text-[11px] font-black transition active:scale-95"
                  >
                    فتح للاستوديو
                  </button>
                  <button
                    type="button"
                    onClick={() => copyCampaign(item, "ad")}
                    className="py-2 px-2.5 rounded-xl bg-white/[0.06] border border-white/10 text-white text-[11px] font-bold inline-flex items-center justify-center gap-1"
                  >
                    {copiedId === `${item.id}-ad` ? <IconCheck className="w-3.5 h-3.5 text-emerald-400" /> : <IconCopy className="w-3.5 h-3.5" />}
                    <span>{copiedId === `${item.id}-ad` ? "نُسخ" : "نسخ الإعلان"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => copyCampaign(item, "client")}
                    className="py-2 px-2.5 rounded-xl bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-[11px] font-bold inline-flex items-center justify-center gap-1"
                  >
                    {copiedId === `${item.id}-client` ? <IconCheck className="w-3.5 h-3.5" /> : <IconShare className="w-3.5 h-3.5" />}
                    <span>{copiedId === `${item.id}-client` ? "جاهز" : "ملخص للعميل"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteFromVault(item.id)}
                    className="py-2 px-2.5 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-[11px] font-bold inline-flex items-center justify-center gap-1"
                  >
                    <IconTrash className="w-3.5 h-3.5" />
                    <span>حذف</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

/* ============================================================================
   4) V101 PRICING CONVERSION PRO — ROI CALCULATOR + COMPARISON + FAQ
   ============================================================================ */
const PRICING_FAQS = [
  {
    q: "التفعيل بياخد وقت قد إيه بعد التحويل؟",
    a: "بتبعت صورة التحويل على واتساب وبيوصلك كود التفعيل خلال دقائق قليلة وبتشتغل فورًا.",
  },
  {
    q: "هل التطبيق شغال بالكامل من الموبايل؟",
    a: "أيوة، مصمم مخصوص للموبايل (أندرويد وآيفون) والكمبيوتر بدون ما تحتاج برامج مونتاج تقيلة.",
  },
  {
    q: "هل الفيديوهات فيها موسيقى خلفية؟",
    a: "لأ نهائياً — كل استوديوهات ومضة تعتمد على المؤثرات الصوتية السينمائية النقية والتعليق الصوتي فقط بدون موسيقى.",
  },
];

export function PricingConversionHeaderV101({ currency }: { currency: "EGP" | "USD" }) {
  const [monthlyAds, setMonthlyAds] = useState(12);
  const agencyCostEgp = monthlyAds * 1200;
  const agencyCostUsd = monthlyAds * 25;

  return (
    <div className="space-y-3">
      {/* Value Anchor + Live ROI Savings Calculator */}
      <div className="rounded-3xl bg-gradient-to-br from-amber-500/15 via-white/[0.03] to-emerald-500/10 border border-amber-400/30 p-4 space-y-3 shadow-[0_16px_44px_-22px_rgba(0,0,0,0.9)]">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-xl bg-amber-400/20 border border-amber-400/40 flex items-center justify-center text-amber-300">
              <IconCalculator className="w-4 h-4" />
            </span>
            <div>
              <h2 className="text-xs font-black text-white">حاسبة التوفير الشهري مقارنة بالوكالات</h2>
              <p className="text-[10px] text-white/60">حرّك المؤشر وشوف ومضة هيوفرلك كام شهرياً</p>
            </div>
          </div>
          <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-300">
            <IconCrown className="w-3 h-3 inline ml-1" />VIP
          </span>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs font-bold">
            <span className="text-white/75">عدد الإعلانات / الفيديوهات شهرياً:</span>
            <span className="text-amber-300 font-black">{monthlyAds} إعلان</span>
          </div>
          <input
            type="range"
            min={4}
            max={40}
            step={2}
            value={monthlyAds}
            onChange={(e) => setMonthlyAds(Number(e.target.value))}
            className="w-full accent-amber-400 cursor-pointer"
          />
        </div>

        <div className="rounded-2xl bg-black/50 border border-white/10 p-3 flex items-center justify-between gap-2">
          <div>
            <p className="text-[10px] text-white/55">تكلفة نفس الشغل عند مصمم/وكالة:</p>
            <p className="text-base font-black text-emerald-300">
              {currency === "EGP"
                ? `${agencyCostEgp.toLocaleString("en-US")} ج.م / شهرياً`
                : `$${agencyCostUsd.toLocaleString("en-US")} / mo`}
            </p>
          </div>
          <span className="text-[10px] font-black text-emerald-200 bg-emerald-500/15 border border-emerald-400/30 rounded-xl px-2.5 py-1.5 text-center">
            توفير يصل لـ 92%
          </span>
        </div>
      </div>
    </div>
  );
}

export function PricingTrustFooterV101() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  return (
    <div className="rounded-3xl bg-white/[0.025] border border-white/[0.08] p-4 space-y-2.5">
      <div className="flex items-center gap-2">
        <IconShieldCheck className="w-4 h-4 text-emerald-300" />
        <h3 className="text-xs font-black text-white">أسئلة سريعة قبل الاشتراك</h3>
      </div>
      <div className="space-y-1.5">
        {PRICING_FAQS.map((item, idx) => (
          <div key={idx} className="rounded-2xl bg-black/40 border border-white/[0.07] overflow-hidden">
            <button
              type="button"
              onClick={() => setOpenIdx(openIdx === idx ? null : idx)}
              className="w-full px-3 py-2.5 text-right text-[11px] font-bold text-white flex items-center justify-between gap-2"
            >
              <span>{item.q}</span>
              <span className="text-amber-300 font-black">{openIdx === idx ? "−" : "+"}</span>
            </button>
            {openIdx === idx && (
              <p className="px-3 pb-3 text-[11px] text-white/70 leading-relaxed">{item.a}</p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}


/* ============================================================================
   5) V103 FIRST-TIME VISITOR FLAGSHIP WELCOME & 3-STEP CONVERSION SHOWCASE
   ============================================================================ */
export function WamdaWelcomeBannerV103({
  isEn,
  onStartStudio,
  onOpenProLab,
}: {
  isEn: boolean;
  onStartStudio: () => void;
  onOpenProLab: () => void;
}) {
  const [hidden, setHidden] = useState(false);

  React.useEffect(() => {
    try {
      if (typeof window !== "undefined" && window.localStorage.getItem("wamda_v103_welcome_seen") === "1") {
        setHidden(true);
      }
    } catch {}
  }, []);

  if (hidden) return null;

  const dismiss = () => {
    setHidden(true);
    try {
      window.localStorage.setItem("wamda_v103_welcome_seen", "1");
    } catch {}
  };

  return (
    <div className="rounded-3xl bg-gradient-to-br from-amber-500/15 via-black/90 to-emerald-500/10 border border-amber-400/35 p-4 space-y-3 shadow-[0_18px_48px_-24px_rgba(0,0,0,0.95)]">
      <div className="flex items-start justify-between gap-2">
        <div className="space-y-1">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-black bg-amber-400/20 text-amber-300 border border-amber-400/35">
            <IconSparkles className="w-3 h-3" />
            <span>{isEn ? "WAMDA V103 OMNIVERSE PRO" : "أهلاً بك في ومضة ستوديو V103 PRO"}</span>
          </span>
          <h2 className="text-sm font-black text-white">
            {isEn
              ? "Your Complete Pocket Ad & Video Agency — Zero Music"
              : "وكالة الإعلانات والمونتاج الكاملة في جيبك — بدون موسيقى"}
          </h2>
        </div>
        <button
          type="button"
          onClick={dismiss}
          className="text-xs text-white/50 hover:text-white px-2 py-1 rounded-lg bg-white/[0.05]"
          aria-label="Close"
        >
          ✕
        </button>
      </div>

      <div className="grid grid-cols-3 gap-1.5 text-center">
        <div className="rounded-2xl bg-black/50 border border-white/[0.08] p-2.5 space-y-0.5">
          <p className="text-xs font-black text-amber-300">13</p>
          <p className="text-[10px] text-white/75 font-bold">{isEn ? "Pro Studios" : "استوديو احترافي"}</p>
        </div>
        <div className="rounded-2xl bg-black/50 border border-white/[0.08] p-2.5 space-y-0.5">
          <p className="text-xs font-black text-emerald-300">100%</p>
          <p className="text-[10px] text-white/75 font-bold">{isEn ? "Zero Music" : "بدون موسيقى"}</p>
        </div>
        <div className="rounded-2xl bg-black/50 border border-white/[0.08] p-2.5 space-y-0.5">
          <p className="text-xs font-black text-cyan-300">60s</p>
          <p className="text-[10px] text-white/75 font-bold">{isEn ? "Ready to Post" : "جاهز للنشر"}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => {
            dismiss();
            onStartStudio();
          }}
          className="py-2.5 px-3 rounded-2xl bg-gradient-to-r from-amber-300 to-amber-400 text-slate-950 font-black text-xs active:scale-95 transition"
        >
          {isEn ? "Start Ad Now" : "ابدأ أول إعلان فوراً"}
        </button>
        <button
          type="button"
          onClick={() => {
            dismiss();
            onOpenProLab();
          }}
          className="py-2.5 px-3 rounded-2xl bg-white/[0.07] border border-white/15 text-white font-black text-xs active:scale-95 transition"
        >
          {isEn ? "Explore 13 Studios" : "استكشف الـ 13 استوديو"}
        </button>
      </div>
    </div>
  );
}
