"use client";

import React, { useState } from "react";
import { IconBolt, IconCheck, IconCopy, IconCrown, IconMessage, IconSparkles, IconTarget } from "./WamdaIcons";

interface Props {
  isEn: boolean;
  isPro: boolean;
  onApplyTemplate: (product: string, offer: string) => void;
  onOpenPricing: () => void;
}

const INDUSTRY_TEMPLATES = [
  {
    id: "fashion",
    tagAr: "ملابس وأزياء",
    tagEn: "Fashion Store",
    productAr: "هودي شتوي أوفر سايز خامة قطن 100%",
    offerAr: "خصم 30% + شحن مجاني عند طلب قطعتين + معاينة قبل الاستلام",
    productEn: "Heavyweight Oversized Cotton Hoodie",
    offerEn: "30% OFF + Free Delivery on 2+ items + Pay on Delivery",
  },
  {
    id: "food",
    tagAr: "مطاعم وكافيهات",
    tagEn: "Restaurant & Cafe",
    productAr: "بوكس السعادة العائلي (4 ساندوتشات + بطاطس + صوصات)",
    offerAr: "سعر العرض 299 جنيه بدل 420 + توصيل سريع في 30 دقيقة",
    productEn: "Family Feast Box (4 Burgers + Fries + Sauces)",
    offerEn: "Limited Offer 30% OFF + 30-Min Hot Delivery",
  },
  {
    id: "clinic",
    tagAr: "عيادات وتجميل",
    tagEn: "Clinic & Beauty",
    productAr: "جلسة نضارة وتنظيف بشرة هيدرافيشل طبي",
    offerAr: "كشف واستشارة مجانية + خصم 40% لأول 15 حجز هذا الأسبوع",
    productEn: "Medical HydraFacial Skin Glow Session",
    offerEn: "Free Consultation + 40% OFF for first 15 bookings",
  },
  {
    id: "courses",
    tagAr: "كورسات ومدرسين",
    tagEn: "Courses & Tutoring",
    productAr: "مراجعة شاملة + بنك أسئلة تفاعلي ليلة الامتحان",
    offerAr: "أول حصة مجاناً + ملزمة PDF مجانية مع الاشتراك الشهري",
    productEn: "Complete Exam Revision & Interactive Q-Bank",
    offerEn: "First Class Free + Bonus Study Guide Included",
  },
  {
    id: "realestate",
    tagAr: "عقارات واستثمار",
    tagEn: "Real Estate",
    productAr: "شقة استلام فوري بموقع مميز وتشطيب سوبر لوكس",
    offerAr: "مقدم 10% وتقسيط حتى 8 سنوات بدون فوائد + معاينة مجانية",
    productEn: "Ready-to-Move Luxury Apartment",
    offerEn: "10% Down Payment + 8-Year Zero-Interest Plan",
  },
  {
    id: "perfume",
    tagAr: "عطور ومستحضرات",
    tagEn: "Perfumes & Cosmetics",
    productAr: "برفان ثبات 24 ساعة بتركيز فرنسي أصلي",
    offerAr: "اشتري عبوة وخد التانية بنص التمن + ضمان استرجاع خلال 7 أيام",
    productEn: "24-Hour Long-Lasting Eau de Parfum",
    offerEn: "Buy 1 Get 2nd 50% OFF + 7-Day Money-Back Guarantee",
  },
];

const WHATSAPP_CLOSERS = [
  {
    id: "price",
    titleAr: "الرد الاحترافي على «بكام؟»",
    titleEn: "Pro Reply to 'How Much?'",
    textAr: "أهلاً بحضرتك يا فندم 🤍\nالسعر حالياً [السعر] بدل [السعر القديم] شامل [الميزة/الضمان].\nوكمان متاح المعاينة قبل الاستلام تماماً.\nتحب نأكدلك الأوردر باللون/المقاس المناسب لحضرتك؟",
    textEn: "Hello! Currently it's [Price] instead of [Old Price], including [Bonus/Guarantee]. Would you like me to reserve one for you today?",
  },
  {
    id: "hesitant",
    titleAr: "إقفال العميل المتردد",
    titleEn: "Close a Hesitant Buyer",
    textAr: "فاهم حضرتك جداً، وعشان تطمّن 100%: الدفع عند الاستلام وليك حق المعاينة قبل ما تدفع جنيه واحد.\nالعرض شغال لآخر اليوم بس — لو حابب أحجزلك قطعة باسمك ابعتلي العنوان ورقم الموبايل.",
    textEn: "Totally understand! You can inspect it before paying a cent. Today's offer ends tonight — send your address to lock your spot.",
  },
  {
    id: "followup",
    titleAr: "متابعة ذكية بعد ٢٤ ساعة",
    titleEn: "24-Hour Smart Follow-Up",
    textAr: "مساء الخير يا فندم 👋 حبيت أطمن لو لسه محتاج [اسم المنتج] قبل ما الكمية تخلص من عرض الأسبوع ده — تحت أمرك في أي استفسار.",
    textEn: "Hi again! Just checking if you still want to grab [Product] before this week's batch sells out. Happy to help!",
  },
  {
    id: "vip",
    titleAr: "تأكيد الأوردر وتقليل المرتجعات",
    titleEn: "Confirm Order (Cut Returns)",
    textAr: "تم تسجيل طلبك بنجاح ✅\nالمنتج: [المنتج] | الإجمالي: [السعر]\nالمندوب هيتواصل معاك قبل الوصول بساعة. شكراً لثقتك فينا!",
    textEn: "Your order is confirmed! Product: [Product] | Total: [Price]. Our courier will call 1 hour before delivery. Thank you!",
  },
];

function analyzeHookScore(text: string): {
  score: number;
  tips: string[];
  hooks: string[];
} {
  const clean = text.trim();
  if (!clean) {
    return { score: 0, tips: [], hooks: [] };
  }
  const words = clean.split(/\s+/).filter(Boolean);
  let score = 52;
  const tips: string[] = [];

  if (words.length >= 10 && words.length <= 75) {
    score += 14;
  } else if (words.length < 10) {
    tips.push("النص قصير جداً — أضف تفاصيل العرض أو الفائدة الأساسية للعميل.");
  } else {
    tips.push("اختصر الجمل الطويلة عشان أول ٣ ثواني تشد الانتباه بسرعة.");
  }

  const hasNumber = /[0-9٠-٩%٪]/.test(clean);
  if (hasNumber) {
    score += 12;
  } else {
    tips.push("أضف رقم واضح (مثل خصم 30%، في 3 دقايق، ضمان 7 أيام) لزيادة المصداقية.");
  }

  const hasCta = /اطلب|احجز|ابعت|تواصل|الآن|دلوقتي|الرابط|واتساب|كومنت|سجل|order|book|dm|now/i.test(clean);
  if (hasCta) {
    score += 12;
  } else {
    tips.push("أضف دعوة واضحة للشراء في الآخر (مثل: ابعت رسالة الآن أو اضغط على الرابط).");
  }

  const hasQuestionOrHook = /؟|\?|هل|لو|تخيل|ليه|إزاي|أخيراً|مفاجأة|توقف|stop|why|how/i.test(clean);
  if (hasQuestionOrHook) {
    score += 10;
  } else {
    tips.push("ابدأ بسؤال أو مشكلة يومية يواجهها العميل بدل البداية التقليدية.");
  }

  const finalScore = Math.min(98, score);
  const firstPhrase = words.slice(0, 5).join(" ");
  const hooks = [
    `لو لسه بتعاني عشان تلاقي ${firstPhrase} بسعر وجودة مضمونة، شوف ده في ١٥ ثانية...`,
    `ليه ٩٠٪ من الناس بتندم قبل ما تجرب الحل ده؟ السر كله في التفاصيل دي 👇`,
    `قبل ما تدفع جنيه واحد في ${firstPhrase} — اسمع الميزة اللي هتوفرلك نص المجهود!`,
  ];

  return { score: finalScore, tips, hooks };
}

export default function WamdaProSuiteV100({ isEn, isPro, onApplyTemplate, onOpenPricing }: Props) {
  const [activeTool, setActiveTool] = useState<"templates" | "hook" | "whatsapp">("templates");
  const [hookInput, setHookInput] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [appliedTpl, setAppliedTpl] = useState<string | null>(null);

  const analysis = analyzeHookScore(hookInput);

  const handleCopy = (id: string, text: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  return (
    <section className="rounded-3xl bg-white/[0.03] border border-white/[0.09] p-4 space-y-4 shadow-[0_20px_50px_-24px_rgba(0,0,0,0.9)]">
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-amber-400/15 border border-amber-400/35 text-amber-300 flex items-center justify-center">
            <IconSparkles className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-black text-white leading-tight">
              {isEn ? "Wamda Commercial Power Suite" : "حزمة النمو والمبيعات السريعة"}
            </h2>
            <p className="text-[11px] text-white/50">
              {isEn ? "Ready templates • Hook Doctor • WhatsApp Closers" : "قوالب جاهزة • دكتور الإعلان • ردود بيع واتساب"}
            </p>
          </div>
        </div>
        <span className="px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-400/25 text-[10px] font-bold text-emerald-300">
          {isEn ? "Zero Music" : "بدون موسيقى"}
        </span>
      </div>

      {/* Segmented Control (Apple-style) */}
      <div className="grid grid-cols-3 gap-1 p-1 rounded-2xl bg-black/50 border border-white/[0.08]">
        {[
          { id: "templates", labelAr: "قوالب سريعة", labelEn: "Templates", Icon: IconTarget },
          { id: "hook", labelAr: "دكتور الهوك", labelEn: "Hook Score", Icon: IconBolt },
          { id: "whatsapp", labelAr: "ردود واتساب", labelEn: "WA Closers", Icon: IconMessage },
        ].map((t) => {
          const active = activeTool === t.id;
          const IconComp = t.Icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTool(t.id as "templates" | "hook" | "whatsapp")}
              className={`py-2 px-2 rounded-xl text-[11px] font-bold flex items-center justify-center gap-1.5 transition ${
                active
                  ? "bg-white text-slate-950 shadow-md"
                  : "text-white/60 hover:text-white"
              }`}
            >
              <IconComp className="w-3.5 h-3.5" />
              <span>{isEn ? t.labelEn : t.labelAr}</span>
            </button>
          );
        })}
      </div>

      {/* PANEL 1: Industry Templates */}
      {activeTool === "templates" && (
        <div className="grid grid-cols-2 gap-2">
          {INDUSTRY_TEMPLATES.map((tpl) => {
            const applied = appliedTpl === tpl.id;
            return (
              <button
                key={tpl.id}
                type="button"
                onClick={() => {
                  onApplyTemplate(
                    isEn ? tpl.productEn : tpl.productAr,
                    isEn ? tpl.offerEn : tpl.offerAr
                  );
                  setAppliedTpl(tpl.id);
                  setTimeout(() => setAppliedTpl(null), 2000);
                }}
                className={`text-right rounded-2xl p-3 border transition active:scale-[0.98] ${
                  applied
                    ? "bg-emerald-500/15 border-emerald-400/50"
                    : "bg-white/[0.025] border-white/[0.08] hover:border-amber-400/40 hover:bg-white/[0.05]"
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-xs font-black text-white">{isEn ? tpl.tagEn : tpl.tagAr}</span>
                  {applied && <IconCheck className="w-3.5 h-3.5 text-emerald-300" />}
                </div>
                <p className="text-[10.5px] text-white/55 mt-1 line-clamp-2 leading-relaxed">
                  {isEn ? tpl.productEn : tpl.productAr}
                </p>
              </button>
            );
          })}
        </div>
      )}

      {/* PANEL 2: Viral Hook & Retention Doctor */}
      {activeTool === "hook" && (
        <div className="space-y-3">
          <textarea
            rows={3}
            value={hookInput}
            onChange={(e) => setHookInput(e.target.value)}
            placeholder={
              isEn
                ? "Paste your ad copy or reel opening to score retention & get 3 stronger hooks..."
                : "الصق نص إعلانك أو بداية الريل هنا عشان نحسب قوة التفاعل ونطلعلك ٣ هوكات أقوى..."
            }
            className="w-full rounded-2xl bg-black/55 border border-white/10 focus:border-amber-400/60 outline-none px-3.5 py-2.5 text-xs text-white placeholder:text-white/40 leading-relaxed"
          />

          {analysis.score > 0 && (
            <div className="space-y-2.5">
              <div className="rounded-2xl bg-black/50 border border-white/10 p-3 flex items-center justify-between">
                <div>
                  <div className="text-xs font-black text-white">
                    {isEn ? "Ad Retention Score" : "تقييم قوة الإعلان"}
                  </div>
                  <div className="text-[11px] text-white/55">
                    {analysis.score >= 82
                      ? isEn ? "High-converting copy" : "قوي وجاهز للنشر"
                      : isEn ? "Needs a sharper hook" : "محتاج تقوية في البداية والعرض"}
                  </div>
                </div>
                <div
                  className={`px-3 py-1.5 rounded-xl font-black text-base font-mono ${
                    analysis.score >= 82
                      ? "bg-emerald-500/20 text-emerald-300 border border-emerald-400/40"
                      : "bg-amber-500/20 text-amber-300 border border-amber-400/40"
                  }`}
                >
                  {analysis.score}/100
                </div>
              </div>

              {analysis.tips.length > 0 && (
                <ul className="space-y-1 text-[11px] text-amber-200/90 bg-amber-500/10 border border-amber-400/25 rounded-2xl p-3">
                  {analysis.tips.map((tip, idx) => (
                    <li key={idx}>• {tip}</li>
                  ))}
                </ul>
              )}

              <div className="space-y-1.5">
                <div className="text-[11px] font-black text-white/75">
                  {isEn ? "3 Stronger Opening Hooks:" : "٣ بدايات أقوى جاهزة للنسخ:"}
                </div>
                {analysis.hooks.map((h, i) => (
                  <div
                    key={i}
                    className="rounded-xl bg-white/[0.03] border border-white/10 px-3 py-2 flex items-center justify-between gap-2"
                  >
                    <p className="text-[11px] text-white/90 leading-relaxed">{h}</p>
                    <button
                      type="button"
                      onClick={() => handleCopy(`hook-${i}`, h)}
                      className="shrink-0 p-1.5 rounded-lg bg-white/10 text-white hover:bg-white/20"
                      title="نسخ"
                    >
                      {copiedId === `hook-${i}` ? <IconCheck className="w-3.5 h-3.5 text-emerald-300" /> : <IconCopy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* PANEL 3: WhatsApp Closer Scripts */}
      {activeTool === "whatsapp" && (
        <div className="space-y-2">
          {WHATSAPP_CLOSERS.map((wc) => {
            const body = isEn ? wc.textEn : wc.textAr;
            const copied = copiedId === wc.id;
            return (
              <div
                key={wc.id}
                className="rounded-2xl bg-white/[0.025] border border-white/[0.08] p-3 space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-black text-amber-200">{isEn ? wc.titleEn : wc.titleAr}</span>
                  <button
                    type="button"
                    onClick={() => handleCopy(wc.id, body)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/15 text-[10.5px] font-bold text-white"
                  >
                    {copied ? <IconCheck className="w-3 h-3 text-emerald-300" /> : <IconCopy className="w-3 h-3" />}
                    <span>{copied ? (isEn ? "Copied" : "تم النسخ") : isEn ? "Copy" : "نسخ"}</span>
                  </button>
                </div>
                <p className="text-[11px] text-white/70 whitespace-pre-line leading-relaxed">{body}</p>
              </div>
            );
          })}
        </div>
      )}

      {/* Smart Conversion Banner for Non-Pro Users */}
      {!isPro && (
        <div className="rounded-2xl bg-gradient-to-r from-amber-500/15 via-violet-500/15 to-transparent border border-amber-400/35 p-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-amber-400 text-slate-950 flex items-center justify-center shrink-0">
              <IconCrown className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-black text-white truncate">
                {isEn ? "Unlock Unlimited Pro Campaigns" : "افتح ومضة PRO بلا حدود"}
              </div>
              <div className="text-[10.5px] text-white/60 truncate">
                {isEn ? "Instant activation via Vodafone Cash / InstaPay" : "تفعيل فوري فودافون كاش أو إنستاباي: 01098872363"}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenPricing}
            className="shrink-0 px-3 py-2 rounded-xl bg-amber-400 text-slate-950 text-[11px] font-black active:scale-95 transition"
          >
            {isEn ? "Upgrade" : "اشترك الآن"}
          </button>
        </div>
      )}
    </section>
  );
}
