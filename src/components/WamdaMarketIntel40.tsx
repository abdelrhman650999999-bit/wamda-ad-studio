"use client";
import WamdaHooksVault40 from "./WamdaHooksVault40";
import React, { useState } from "react";

interface Props {
  isEn?: boolean;
}

type IntelTab = "landing" | "matrix" | "research" | "radar" | "cmo";

interface CompetitorRow {
  name: string;
  price: string;
  delivery: string;
  angle: string;
  weakness: string;
}

const REGION_DATA = {
  egypt: {
    labelAr: "مصر",
    labelEn: "Egypt",
    peakAr: "الخميس مساءً والجمعة وأول 5 أيام بعد القبض",
    peakEn: "Thursday evening, Friday, and first 5 days after payday",
    payAr: "الدفع عند الاستلام + فودافون كاش (توضيح مصاريف الشحن مبكراً)",
    payEn: "Cash on Delivery + Vodafone Cash (clear shipping upfront)",
    painsAr: ["الخوف من اختلاف المنتج عن الصورة", "تأخير الشحن أو عدم المعاينة", "السعر مقارنة بالجودة"],
    painsEn: ["Fear product differs from photos", "Late delivery or no inspection", "Value for money"],
  },
  ksa: {
    labelAr: "السعودية",
    labelEn: "Saudi Arabia",
    peakAr: "نهاية الأسبوع (الخميس–السبت) وبعد نزول الراتب يوم 27",
    peakEn: "Weekends (Thu–Sat) and after the 27th payday",
    payAr: "الدفع الإلكتروني السريع والتقسيط المرن مع شحن سريع",
    payEn: "Fast online checkout, installments, and express shipping",
    painsAr: ["سرعة التوصيل للمدن", "ضمان الاستبدال السهل", "أصالة وجودة التغليف"],
    painsEn: ["Fast city delivery", "Easy exchange guarantee", "Authenticity & packaging"],
  },
  uae: {
    labelAr: "الإمارات",
    labelEn: "UAE",
    peakAr: "الجمعة إلى الأحد وساعات المساء بعد 7 مساءً",
    peakEn: "Friday–Sunday and evenings after 7 PM",
    payAr: "البطاقات والمحافظ الرقمية وتوصيل نفس اليوم أو اليوم التالي",
    payEn: "Cards, digital wallets, and same-day/next-day delivery",
    painsAr: ["جودة تجربة العميل", "الوضوح الكامل في المواصفات", "الالتزام بموعد التوصيل"],
    painsEn: ["Premium customer experience", "Transparent specs", "On-time delivery"],
  },
};

const TREND_RADAR: Record<string, { ar: string[]; en: string[] }> = {
  ecommerce: {
    ar: [
      "فيديو فتح العلبة + اختبار عملي خلال 15 ثانية (بدون موسيقى)",
      "مقارنة صريحة: ليه تدفع ضعف السعر لما نفس الجودة هنا؟",
      "رد مباشر على أكثر سؤال متكرر في التعليقات بصوت بشري واضح",
    ],
    en: [
      "15-second real unboxing + live durability test (zero background music)",
      "Honest side-by-side comparison showing practical daily value",
      "Direct voice reply to the #1 customer question in comments",
    ],
  },
  education: {
    ar: [
      "تلخيص قاعدة صعبة في 30 ثانية بخط يد واضح وصوت هادئ",
      "أشهر 3 أخطاء بيقع فيها الطلاب في الامتحان وإزاي تتجنبها",
      "تحدي سؤال سريع في أول 3 ثواني لرفع التعليقات والحفظ",
    ],
    en: [
      "30-second whiteboard breakdown of a tricky exam rule",
      "Top 3 mistakes students make and how to fix them fast",
      "3-second quiz hook to drive saves and comments",
    ],
  },
  services: {
    ar: [
      "كواليس تنفيذ شغل حقيقي لعميل من البداية للتسليم النهائي",
      "كم تكلفة الخدمة فعلياً؟ شفافية كاملة تبني ثقة فورية",
      "قبل وبعد واضح بالأرقام التخطيطية والنتيجة الملموسة",
    ],
    en: [
      "Behind-the-scenes walkthrough from brief to final delivery",
      "Transparent pricing breakdown to eliminate buyer hesitation",
      "Clear before-and-after workflow showing time saved",
    ],
  },
};

export default function WamdaMarketIntel40({ isEn = false }: Props) {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<IntelTab>("landing");
  const [toast, setToast] = useState("");

  // Phase 71: Competitor Landing Page Analyzer
  const [compCopy, setCompCopy] = useState(
    isEn
      ? "Best smartwatch in town! Order now and get 10% off. Great quality and nice design."
      : "أفضل ساعة ذكية في السوق! اطلب الآن واحصل على خصم 10%. جودة ممتازة وشكل شيك جداً."
  );

  // Phase 72: 3-Competitor Comparison Matrix
  const [matrix, setMatrix] = useState<CompetitorRow[]>([
    { name: isEn ? "Your Brand" : "براندك", price: "650 EGP", delivery: "24–48h", angle: isEn ? "Inspection before pay + clear demo" : "معاينة قبل الاستلام + شرح عملي", weakness: isEn ? "Newer awareness" : "انتشار أحدث" },
    { name: isEn ? "Competitor A" : "منافس 1", price: "790 EGP", delivery: "3–5 days", angle: isEn ? "Big discount banners" : "خصومات شكلية متكررة", weakness: isEn ? "Slow WhatsApp replies" : "بطء الرد على الواتساب" },
    { name: isEn ? "Competitor B" : "منافس 2", price: "590 EGP", delivery: "4–6 days", angle: isEn ? "Lowest price" : "أقل سعر", weakness: isEn ? "No warranty details" : "لا يوضح سياسة الاستبدال" },
    { name: isEn ? "Competitor C" : "منافس 3", price: "950 EGP", delivery: "48h", angle: isEn ? "Luxury packaging" : "تغليف فاخر", weakness: isEn ? "High price barrier" : "سعر مرتفع لمعظم العملاء" },
  ]);

  // Phase 73: Egypt & Gulf Research Brief
  const [region, setRegion] = useState<"egypt" | "ksa" | "uae">("egypt");

  // Phase 74: Weekly Trend Radar
  const [radarNiche, setRadarNiche] = useState<"ecommerce" | "education" | "services">("ecommerce");

  // Phase 75: 5-Question CMO Agent
  const [cmoProduct, setCmoProduct] = useState(isEn ? "Natural Skincare Set" : "مجموعة عناية طبيعية");
  const [cmoPrice, setCmoPrice] = useState("450 EGP");
  const [cmoAudience, setCmoAudience] = useState(isEn ? "Women 22–38 in Egypt" : "سيدات 22–38 سنة في مصر");
  const [cmoBudget, setCmoBudget] = useState<"starter" | "growth" | "scale">("starter");
  const [cmoGoal, setCmoGoal] = useState<"messages" | "sales" | "awareness">("messages");

  const flash = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2500);
  };

  // Phase 71 scoring heuristic
  const analyzeCopy = () => {
    const text = compCopy.trim();
    const hasNumber = /\d/.test(text);
    const hasProof = /ضمان|معاينة|تجربة|تقييم|عميل|warranty|review|proof|test/i.test(text);
    const hasCta = /اطلب|تواصل|احجز|راسل|order|buy|message|book/i.test(text);
    const tooGeneric = /أفضل|ممتاز|شيك|best|great|nice/i.test(text);

    const hookScore = Math.min(95, (text.length > 35 ? 62 : 45) + (hasNumber ? 18 : 0) - (tooGeneric ? 10 : 0));
    const proofScore = hasProof ? 82 : 35;
    const ctaScore = hasCta ? 78 : 40;
    const overall = Math.round((hookScore + proofScore + ctaScore) / 3);

    const counters = isEn
      ? [
          "Counter-Angle 1 (Proof First): Open with a 5-second live demo instead of generic 'best quality' claims.",
          "Counter-Angle 2 (Risk Reversal): Highlight inspection before payment & clear exchange window.",
          "Counter-Angle 3 (Specific Outcome): Replace vague adjectives with one measurable daily benefit.",
        ]
      : [
          "زاوية مضادة 1 (الدليل أولاً): ابدأ بتجربة عملية 5 ثوانٍ بدلاً من كلمات عامة مثل 'أفضل جودة'.",
          "زاوية مضادة 2 (إزالة الخوف): اذكر المعاينة قبل الاستلام وسياسة الاستبدال الواضحة في أول سطر.",
          "زاوية مضادة 3 (نتيجة محددة): استبدل الصفات العامة بفائدة يومية ملموسة يراها العميل فوراً.",
        ];
    return { hookScore, proofScore, ctaScore, overall, counters };
  };

  const analysis = analyzeCopy();

  // Phase 72 export matrix
  const exportMatrixMd = () => {
    const header = "| Brand | Price | Delivery | Angle | Weakness |\n|---|---|---|---|---|";
    const body = matrix
      .map((r) => `| ${r.name} | ${r.price} | ${r.delivery} | ${r.angle} | ${r.weakness} |`)
      .join("\n");
    const blob = new Blob([header + "\n" + body], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "wamda-competitor-matrix.md";
    a.click();
    URL.revokeObjectURL(url);
    flash(isEn ? "Competitor Matrix (.md) downloaded!" : "تم تحميل مصفوفة المنافسين (.md)!");
  };

  const reg = REGION_DATA[region];

  // Phase 75 CMO 4-week plan
  const cmoWeeks = [
    {
      w: isEn ? "Week 1: Proof & Hooks" : "الأسبوع 1: التأسيس واختبار الخطافات",
      d: isEn
        ? `Publish 3 zero-music short videos for ${cmoProduct} (${cmoPrice}) targeting ${cmoAudience}. Focus on 1 clear pain point per video.`
        : `انشر 3 فيديوهات قصيرة بدون موسيقى لـ ${cmoProduct} (${cmoPrice}) موجهة لـ ${cmoAudience}، كل فيديو يعالج مشكلة واحدة واضحة.`,
    },
    {
      w: isEn ? "Week 2: Objection Crushing" : "الأسبوع 2: الرد على الاعتراضات",
      d: isEn
        ? `Turn top comments into direct voice replies + launch ${cmoGoal} campaign on the best-performing hook.`
        : `حوّل أهم أسئلة التعليقات لردود صوتية مباشرة، وابدأ حملة (${cmoGoal === "messages" ? "رسائل" : cmoGoal === "sales" ? "مبيعات" : "انتشار"}) بأقوى خطاف.`,
    },
    {
      w: isEn ? "Week 3: Offer & Bundle" : "الأسبوع 3: العرض والباقة",
      d: isEn
        ? `Test a value bundle or fast-shipping bonus suited for your ${cmoBudget} budget tier.`
        : `اختبر عرض باقة أو ميزة شحن سريعة تناسب مستوى ميزانيتك (${cmoBudget === "starter" ? "مبتدئة" : cmoBudget === "growth" ? "متوسطة" : "توسعية"}).`,
    },
    {
      w: isEn ? "Week 4: Review & Iterate" : "الأسبوع 4: المراجعة والتحسين",
      d: isEn
        ? "Pause weak ads, double down on the top 1–2 winning creatives, and refresh hooks (illustrative planning roadmap, results vary)."
        : "أوقف الإعلانات الأضعف، ركّز على أفضل إعلانين، وجدّد الخطافات (خطة تخطيطية استرشادية والنتائج تختلف حسب السوق والتنفيذ).",
    },
  ];

  return (
    <div className="mt-3 rounded-2xl bg-slate-950/80 border border-amber-400/35 p-3 space-y-2.5">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-1.5">
          <span className="px-2 py-0.5 rounded-lg bg-gradient-to-r from-amber-400 to-rose-400 text-slate-950 text-[10px] font-black">
            MARKET INTEL 4.0
          </span>
          <span className="text-[11px] font-black text-white">
            {isEn
              ? "Competitor Analyzer, Matrix, Regional Brief, Radar & CMO Agent (Phases 71–80 — Track 8 Complete)"
              : "ذكاء السوق وتحليل المنافسين ورادار الترند ومساعد CMO (المراحل 71–80 — المسار الثامن 100%)"}
          </span>
        </div>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="px-2.5 py-1 rounded-xl bg-amber-500/20 hover:bg-amber-500/35 border border-amber-400/40 text-amber-100 text-[10.5px] font-black"
        >
          {open ? (isEn ? "Hide ▲" : "إخفاء ▲") : isEn ? "Open Pack 15 ▼" : "فتح الحزمة 15 ▼"}
        </button>
      </div>

      {toast && (
        <div className="px-2.5 py-1.5 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-[11px] font-bold">
          {toast}
        </div>
      )}

      {open && (
        <div className="space-y-3 pt-1">
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
            {(
              [
                ["landing", isEn ? "🔍 Copy Audit" : "🔍 تحليل إعلان"],
                ["matrix", isEn ? "📊 3-Comp Matrix" : "📊 مصفوفة 3 منافسين"],
                ["research", isEn ? "🌍 Market Brief" : "🌍 بحث السوق"],
                ["radar", isEn ? "📡 Trend Radar" : "📡 رادار الترند"],
                ["cmo", isEn ? "🧠 CMO Agent" : "🧠 مساعد CMO"],
              ] as [IntelTab, string][]
            ).map(([k, label]) => (
              <button
                key={k}
                type="button"
                onClick={() => setTab(k)}
                className={`px-2 py-1.5 rounded-xl text-[10.5px] font-black border ${
                  tab === k
                    ? "bg-amber-500/30 border-amber-300/60 text-white"
                    : "bg-white/[0.04] border-white/10 text-white/75 hover:bg-white/10"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {tab === "landing" && (
            <div className="space-y-2">
              <textarea
                value={compCopy}
                onChange={(e) => setCompCopy(e.target.value)}
                rows={3}
                className="w-full rounded-xl bg-black/50 border border-white/15 p-2 text-[11px] text-white"
                placeholder={isEn ? "Paste competitor headline or ad copy..." : "الصق نص إعلان أو صفحة هبوط المنافس هنا..."}
              />
              <div className="grid grid-cols-4 gap-1.5 text-center">
                <div className="rounded-xl bg-white/[0.04] border border-white/10 p-2">
                  <div className="text-[10px] text-white/60">{isEn ? "Overall" : "التقييم"}</div>
                  <div className="text-[14px] font-black text-amber-300">{analysis.overall}/100</div>
                </div>
                <div className="rounded-xl bg-white/[0.04] border border-white/10 p-2">
                  <div className="text-[10px] text-white/60">{isEn ? "Hook" : "الخطاف"}</div>
                  <div className="text-[13px] font-black text-cyan-300">{analysis.hookScore}</div>
                </div>
                <div className="rounded-xl bg-white/[0.04] border border-white/10 p-2">
                  <div className="text-[10px] text-white/60">{isEn ? "Proof" : "الدليل"}</div>
                  <div className="text-[13px] font-black text-emerald-300">{analysis.proofScore}</div>
                </div>
                <div className="rounded-xl bg-white/[0.04] border border-white/10 p-2">
                  <div className="text-[10px] text-white/60">CTA</div>
                  <div className="text-[13px] font-black text-indigo-300">{analysis.ctaScore}</div>
                </div>
              </div>
              <div className="rounded-xl bg-amber-950/35 border border-amber-400/25 p-2.5 space-y-1">
                <div className="text-[11px] font-black text-amber-200">
                  {isEn ? "3 Sharper Counter-Angles:" : "3 زوايا مضادة أقوى لتتفوق عليهم:"}
                </div>
                {analysis.counters.map((c, i) => (
                  <div key={i} className="text-[10.5px] text-white/85">• {c}</div>
                ))}
              </div>
            </div>
          )}

          {tab === "matrix" && (
            <div className="space-y-2">
              <div className="space-y-1.5 max-h-52 overflow-y-auto">
                {matrix.map((row, idx) => (
                  <div key={idx} className="grid grid-cols-2 sm:grid-cols-5 gap-1 rounded-xl bg-white/[0.04] border border-white/10 p-1.5">
                    {(["name", "price", "delivery", "angle", "weakness"] as const).map((field) => (
                      <input
                        key={field}
                        value={row[field]}
                        onChange={(e) =>
                          setMatrix((prev) =>
                            prev.map((r, i) => (i === idx ? { ...r, [field]: e.target.value } : r))
                          )
                        }
                        className="rounded-lg bg-black/50 border border-white/15 px-1.5 py-1 text-[10px] text-white"
                      />
                    ))}
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={exportMatrixMd}
                className="w-full py-1.5 rounded-xl bg-gradient-to-r from-amber-400 to-rose-400 text-slate-950 text-[11px] font-black"
              >
                {isEn ? "Export Comparison Matrix (.md)" : "تصدير مصفوفة المقارنة (.md)"}
              </button>
            </div>
          )}

          {tab === "research" && (
            <div className="space-y-2">
              <div className="flex gap-1.5">
                {(["egypt", "ksa", "uae"] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRegion(r)}
                    className={`px-3 py-1 rounded-lg text-[10.5px] font-black border ${
                      region === r ? "bg-amber-400 text-slate-950 border-amber-300" : "bg-black/40 text-white/80 border-white/15"
                    }`}
                  >
                    {isEn ? REGION_DATA[r].labelEn : REGION_DATA[r].labelAr}
                  </button>
                ))}
              </div>
              <div className="rounded-xl bg-white/[0.04] border border-white/10 p-2.5 space-y-1.5 text-[11px]">
                <div>
                  <span className="font-black text-amber-300">{isEn ? "Peak Buying Windows: " : "أوقات الذروة الشرائية: "}</span>
                  <span className="text-white/85">{isEn ? reg.peakEn : reg.peakAr}</span>
                </div>
                <div>
                  <span className="font-black text-emerald-300">{isEn ? "Payment & Trust Cue: " : "الدفع وبناء الثقة: "}</span>
                  <span className="text-white/85">{isEn ? reg.payEn : reg.payAr}</span>
                </div>
                <div>
                  <span className="font-black text-cyan-300">{isEn ? "Top Customer Concerns: " : "أبرز مخاوف المشتري: "}</span>
                  <span className="text-white/85">{(isEn ? reg.painsEn : reg.painsAr).join(" • ")}</span>
                </div>
                <div className="text-[9.5px] text-white/50">
                  {isEn ? "* General regional planning insights — validate against your own analytics." : "* مؤشرات تخطيطية عامة للسوق — راجعها دائماً مع أرقام متجرك الفعلية."}
                </div>
              </div>
            </div>
          )}

          {tab === "radar" && (
            <div className="space-y-2">
              <div className="flex gap-1.5 flex-wrap">
                {(
                  [
                    ["ecommerce", isEn ? "E-commerce" : "متاجر إلكترونية"],
                    ["education", isEn ? "Education" : "تعليم وكورسات"],
                    ["services", isEn ? "Services" : "خدمات ووكالات"],
                  ] as [typeof radarNiche, string][]
                ).map(([k, label]) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setRadarNiche(k)}
                    className={`px-2.5 py-1 rounded-lg text-[10.5px] font-black border ${
                      radarNiche === k ? "bg-amber-400 text-slate-950 border-amber-300" : "bg-black/40 text-white/80 border-white/15"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <div className="space-y-1.5">
                {(isEn ? TREND_RADAR[radarNiche].en : TREND_RADAR[radarNiche].ar).map((idea, i) => (
                  <div key={i} className="flex items-center justify-between gap-2 rounded-xl bg-white/[0.04] border border-white/10 p-2">
                    <span className="text-[11px] text-white/90">{idea}</span>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(idea);
                        flash(isEn ? "Trend angle copied!" : "تم نسخ فكرة الترند!");
                      }}
                      className="shrink-0 px-2 py-1 rounded-lg bg-amber-500/25 text-amber-200 text-[10px] font-black"
                    >
                      {isEn ? "Copy" : "نسخ"}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === "cmo" && (
            <div className="space-y-2">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
                <input
                  value={cmoProduct}
                  onChange={(e) => setCmoProduct(e.target.value)}
                  placeholder={isEn ? "Product/Service" : "المنتج / الخدمة"}
                  className="rounded-lg bg-black/50 border border-white/15 px-2 py-1 text-[11px] text-white"
                />
                <input
                  value={cmoPrice}
                  onChange={(e) => setCmoPrice(e.target.value)}
                  placeholder={isEn ? "Price" : "السعر"}
                  className="rounded-lg bg-black/50 border border-white/15 px-2 py-1 text-[11px] text-white"
                />
                <input
                  value={cmoAudience}
                  onChange={(e) => setCmoAudience(e.target.value)}
                  placeholder={isEn ? "Target Audience" : "الجمهور المستهدف"}
                  className="rounded-lg bg-black/50 border border-white/15 px-2 py-1 text-[11px] text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                <select
                  value={cmoBudget}
                  onChange={(e) => setCmoBudget(e.target.value as "starter" | "growth" | "scale")}
                  className="rounded-lg bg-black/60 border border-white/15 px-2 py-1 text-[10.5px] text-white"
                >
                  <option value="starter">{isEn ? "Starter Budget" : "ميزانية مبتدئة"}</option>
                  <option value="growth">{isEn ? "Growth Budget" : "ميزانية متوسطة"}</option>
                  <option value="scale">{isEn ? "Scale Budget" : "ميزانية توسعية"}</option>
                </select>
                <select
                  value={cmoGoal}
                  onChange={(e) => setCmoGoal(e.target.value as "messages" | "sales" | "awareness")}
                  className="rounded-lg bg-black/60 border border-white/15 px-2 py-1 text-[10.5px] text-white"
                >
                  <option value="messages">{isEn ? "Goal: WhatsApp/DM Messages" : "الهدف: رسائل واتساب/ماسنجر"}</option>
                  <option value="sales">{isEn ? "Goal: Direct Sales" : "الهدف: مبيعات مباشرة"}</option>
                  <option value="awareness">{isEn ? "Goal: Reach & Trust" : "الهدف: انتشار وبناء ثقة"}</option>
                </select>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {cmoWeeks.map((w, i) => (
                  <div key={i} className="rounded-xl bg-white/[0.04] border border-white/10 p-2">
                    <div className="text-[10.5px] font-black text-amber-300">{w.w}</div>
                    <div className="text-[10.5px] text-white/85 mt-0.5">{w.d}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
          <WamdaHooksVault40 isEn={isEn} />
    </div>
  );
}
