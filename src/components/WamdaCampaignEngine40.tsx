"use client";

import React, { useMemo, useState } from "react";

interface WamdaCampaignEngine40Props {
  isEn: boolean;
  productName: string;
  offer: string;
  onApplyOfferHint: (hint: string) => void;
  onToast: (msg: string) => void;
}

const NICHE_TEMPLATES: { niche: string; icon: string; items: { title: string; offer: string }[] }[] = [
  {
    niche: "ملابس وأزياء",
    icon: "👕",
    items: [
      { title: "طقم صيفي/شتوي قطن 100%", offer: "خصم 25% على القطعة الثانية + معاينة قبل الاستلام" },
      { title: "جاكيت وتربروف عملي", offer: "شحن مجاني لأول 50 طلب + استبدال مجاني خلال 14 يوم" },
      { title: "عباية خروج فخمة", offer: "طرحة هدية مع كل طلب + دفع عند الاستلام" },
      { title: "حذاء طبي مريح للمشي", offer: "عرض قطعتين بسعر خاص + تجربة مقاس مضمونة" },
      { title: "باك تيشيرتات أوفر سايز", offer: "3 تيشيرتات بسعر 2 + شحن سريع لكل المحافظات" },
    ],
  },
  {
    niche: "عطور وهدايا",
    icon: "✨",
    items: [
      { title: "عطر ثبات 24 ساعة", offer: "عبوة جيب هدية مجانية + ضمان استرجاع لو الثبات مش عاجبك" },
      { title: "بوكس هدايا فاخر", offer: "تغليف فاخر وكارت إهداء مجاني + توصيل في نفس اليوم" },
      { title: "مجموعة عود ومسك شرقي", offer: "خصم 30% على البوكس الكامل لفترة محدودة" },
      { title: "عطر رجالي كلاسيك", offer: "اشترِ زجاجة واحصل على الثانية بخصم 50%" },
      { title: "ميني تستر 5 روائح", offer: "جرّب 5 روائح عالمية بسعر اقتصادي قبل شراء العبوة الكبيرة" },
    ],
  },
  {
    niche: "مطاعم وكافيهات",
    icon: "🍔",
    items: [
      { title: "بوكس العيلة أو الصحاب", offer: "4 ساندويتشات + بطاطس + مشروبات بسعر موفّر" },
      { title: "وجبة الغداء السريعة", offer: "توصيل خلال 30 دقيقة + صوص إضافي هدية" },
      { title: "عرض القهوة المختصة", offer: "اطلب كوب قهوة واحصل على الحلو بخصم 40%" },
      { title: "مشويات على الفحم طازجة", offer: "سلطات وعيش سخن مجاناً مع كل كيلو مشويات" },
      { title: "عرض نهاية الأسبوع", offer: "توصيل مجاني لأي طلب فوق 250 ج.م" },
    ],
  },
  {
    niche: "كورسات وتعليم",
    icon: "🎓",
    items: [
      { title: "كورس إنجليزي عملي للمحادثة", offer: "خصم التسجيل المبكر 40% + ملفات صوتية مجانية" },
      { title: "مذكرة مراجعة نهائية شاملة", offer: "بنك أسئلة بالإجابات النموذجية + تسليم فوري PDF" },
      { title: "ورشة عمل تسويق ومونتاج", offer: "تطبيق عملي من الموبايل + متابعة أسبوعية على واتساب" },
      { title: "كورس برمجة للمبتدئين", offer: "مشروع عملي كامل + شهادة إتمام" },
      { title: "دبلومة تصميم جرافيك", offer: "مكتبة قوالب جاهزة هدية مع الاشتراك" },
    ],
  },
  {
    niche: "إلكترونيات وإكسسوارات",
    icon: "📱",
    items: [
      { title: "سماعة بلوتوث عزل ضوضاء", offer: "ضمان استبدال 6 شهور + جراب حماية هدية" },
      { title: "باور بانك شحن سريع 20000", offer: "كابل شحن سريع مجاني + معاينة وتجربة قبل الدفع" },
      { title: "ساعة ذكية مكالمات ورياضة", offer: "استيك إضافي هدية + شحن مجاني" },
      { title: "حامل موبايل للتصوير والإضاءة", offer: "مثالي لصناع المحتوى + خصم خاص عند طلب قطعتين" },
      { title: "شاحن أصلي متعدد المخارج", offer: "حماية كاملة للبطارية + ضمان فعلي" },
    ],
  },
  {
    niche: "عقارات وتشطيب",
    icon: "🏠",
    items: [
      { title: "شقة استلام فوري بمقدم مرن", offer: "أطول فترة سداد بدون فوائد + معاينة مجانية على الطبيعة" },
      { title: "باقة تشطيب شقة سوبر لوكس", offer: "تصميم 3D مجاني + جدول زمني واضح للتسليم" },
      { title: "وحدة تجارية بموقع حيوي", offer: "خصم الكاش 20% + خطة تقسيط مريحة" },
      { title: "شاليه مصيفي جاهز", offer: "استلام فوري + تسهيلات سداد مباشرة" },
      { title: "استشارة ديكور وتأسيس", offer: "معاينة ومقايسة مبدئية مجاناً داخل القاهرة والجيزة" },
    ],
  },
  {
    niche: "عناية بالبشرة والشعر",
    icon: "🌿",
    items: [
      { title: "روتين عناية طبيعي كامل", offer: "خصم 20% على المجموعة الكاملة + استشارة مجانية لنوع بشرتك" },
      { title: "سيروم ترطيب وإشراقة", offer: "مكونات آمنة ومرخصة + عبوة تكفي شهرين" },
      { title: "زيت طبيعي لتقوية الشعر", offer: "شحن مجاني عند طلب عبوتين + ضمان أصلي 100%" },
      { title: "واقي شمس خفيف غير دهني", offer: "مناسب للبشرة المختلطة والدهنية + عرض قطعتين" },
      { title: "مجموعة عناية بالرجل", offer: "بوكس متكامل بسعر اقتصادي وتوصيل سريع" },
    ],
  },
  {
    niche: "أدوات منزلية وديكور",
    icon: "🛋️",
    items: [
      { title: "منظم مطبخ ذكي موفّر للمساحة", offer: "قطعتين بسعر مميز + خامة متينة سهلة التنظيف" },
      { title: "طقم ملايات قطن فاخر", offer: "ثبات ألوان 100% + معاينة كاملة قبل الاستلام" },
      { title: "إضاءة ديكور LED حديثة", offer: "توفير كهرباء + تركيب سهل بدون تكسير" },
      { title: "مقلاة صحية مانعة للالتصاق", offer: "طقم 3 مقاسات + أداة تقليب سيليكون هدية" },
      { title: "تابلوهات مودرن للمنزل", offer: "طباعة عالية الدقة + خصم 25% على الطقم الكامل" },
    ],
  },
  {
    niche: "لياقة وتغذية",
    icon: "💪",
    items: [
      { title: "برنامج متابعة أونلاين للتنشيف", offer: "نظام غذائي مرن + جدول تمارين منزلي أو جيم" },
      { title: "أدوات تمرين منزلي متكاملة", offer: "حبال مقاومة + دليل تمارين PDF مجاني" },
      { title: "باقة وجبات صحية أسبوعية", offer: "محسوبة السعرات + توصيل يومي طازج" },
      { title: "استشارة تغذية رياضية", offer: "خطة مخصصة حسب وزنك وهدفك وميزانيتك" },
      { title: "مكملات أصلية بباركود", offer: "شيكر هدية مع كل طلب + ضمان أصلي 100%" },
    ],
  },
  {
    niche: "خدمات ومشاريع محلية",
    icon: "🛠️",
    items: [
      { title: "صيانة أجهزة منزلية وتكييف", offer: "كشف فني سريع + ضمان على قطع الغيار" },
      { title: "تنظيف سجاد ومفروشات بالبخار", offer: "خصم 20% لأول حجز + تجفيف سريع" },
      { title: "خدمات مونتاج وإدارة صفحات", offer: "باقة شهرية واضحة + أول فيديو تجريبي بسعر مخفّض" },
      { title: "طباعة وهدايا دعائية للشركات", offer: "تصميم مبدئي مجاني + تسليم سريع" },
      { title: "تصوير منتجات احترافي", offer: "باقة 15 صورة جاهزة للسوشيال ميديا بسعر اقتصادي" },
    ],
  },
];

export default function WamdaCampaignEngine40({
  isEn,
  productName,
  offer,
  onApplyOfferHint,
  onToast,
}: WamdaCampaignEngine40Props) {
  const [section, setSection] = useState<"score" | "launch7" | "bundles" | "templates">("score");
  const [nicheIdx, setNicheIdx] = useState(0);

  const pName = productName.trim() || "منتجك المميز";
  const pOffer = offer.trim();

  // Phase 16: Deterministic Ad Quality Scorer (0-100)
  const audit = useMemo(() => {
    const checks = [
      {
        label: "اسم المنتج واضح ومحدد",
        pass: productName.trim().length >= 4,
        pts: 20,
      },
      {
        label: "وجود عرض رقمي (خصم % أو سعر أو هدية)",
        pass: /(%|خصم|سعر|هدية|مجاني|مجاناً|عرض|بـ|\d)/i.test(pOffer),
        pts: 25,
      },
      {
        label: "إزالة التردد (معاينة / ضمان / استبدال)",
        pass: /(معاينة|ضمان|استبدال|استرجاع|أصلي|دفع عند الاستلام)/i.test(pOffer),
        pts: 20,
      },
      {
        label: "عنصر استعجال حقيقي (لفترة محدودة / كمية)",
        pass: /(محدود|اليوم|ساعات|أول|ينتهي|فوري|سريع)/i.test(pOffer),
        pts: 15,
      },
      {
        label: "طول وصف العرض مناسب للقراءة السريعة",
        pass: pOffer.length >= 18,
        pts: 20,
      },
    ];
    const score = checks.reduce((sum, c) => sum + (c.pass ? c.pts : 0), 0);
    return { score, checks };
  }, [productName, pOffer]);

  // Phase 17: 7-Day Launch Campaign Sequence
  const launchDays = [
    { day: "اليوم 1 — تشويق", angle: `سؤال يلمس المشكلة بدون كشف كامل عن ${pName}: "ليه أغلب الناس بتضيع فلوسها في بدائل رديئة؟ بكرة بنعلن عن الحل."` },
    { day: "اليوم 2 — قصة المشكلة", angle: `احكي موقف يومي حقيقي بيعاني منه عميلك قبل ما يجرب ${pName} وازاي بيأثر على وقته أو فلوسه.` },
    { day: "اليوم 3 — الإطلاق الرسمي", angle: `إعلان واضح ومباشر عن ${pName} مع استعراض أهم 3 مميزات + عرض الإطلاق (${pOffer || "عرض خاص لفترة محدودة"}).` },
    { day: "اليوم 4 — تجربة حية / معاينة", angle: `فيديو قصير 20 ثانية بالموبايل (بدون موسيقى — صوت واضح ومؤثرات خفيفة) يوري جودة ${pName} على الطبيعة.` },
    { day: "اليوم 5 — عرض الباندل", angle: `ارفع قيمة الطلب بعرض قطعتين أو هدية إضافية عند طلب ${pName} النهاردة.` },
    { day: "اليوم 6 — الرد على الاعتراضات", angle: `بوست أو ريلز يجاوب على أشهر 3 أسئلة: السعر، الشحن، والمعاينة قبل الاستلام.` },
    { day: "اليوم 7 — الفرصة الأخيرة", angle: `تذكير هادئ ومحترم إن عرض الإطلاق على ${pName} بيخلص بليل + رابط واتساب المباشر للطلب.` },
  ];

  // Phase 18: Bundle, Upsell & Cross-Sell Offers
  const bundles = [
    {
      title: "📦 عرض القطعتين (Bundle)",
      text: `اطلب قطعتين من ${pName} واحصل على خصم 25% على القطعة الثانية + شحن مخفّض + معاينة قبل الاستلام.`,
    },
    {
      title: "⬆️ عرض الترقية الفورية (Upsell)",
      text: `رقّي طلبك من ${pName} للباقة الكاملة مع الإكسسوار/الإضافة الأصلية بفرق سعر بسيط وضمان ممتد.`,
    },
    {
      title: "🎁 عرض الهدية المكملة (Cross-Sell)",
      text: `مع كل طلب لـ ${pName} النهاردة، تقدر تضيف المنتج المكمّل بخصم 40% فوري داخل نفس الشحنة بدون مصاريف شحن إضافية.`,
    },
  ];

  const copyText = (txt: string, label: string) => {
    try {
      navigator.clipboard?.writeText(txt);
      onToast(isEn ? `Copied: ${label}` : `تم نسخ: ${label}`);
    } catch {
      // ignore
    }
  };

  // Phase 20: Printable Client Campaign Brief (Save as PDF)
  const exportPrintablePdf = () => {
    if (typeof window === "undefined") return;
    const win = window.open("", "_blank", "width=820,height=960");
    if (!win) {
      onToast("اسمح بفتح النوافذ المنبثقة لحفظ ملف PDF");
      return;
    }
    const safeName = pName.replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const safeOffer = (pOffer || "عرض خاص لفترة محدودة + معاينة قبل الاستلام")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");

    const daysHtml = launchDays
      .map((d) => `<div class="box"><b>${d.day}:</b> ${d.angle}</div>`)
      .join("");
    const bundlesHtml = bundles
      .map((b) => `<div class="box"><b>${b.title}:</b> ${b.text}</div>`)
      .join("");

    win.document.write(`<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="UTF-8" />
<title>خطة حملة ${safeName}</title>
<style>
  body { font-family: system-ui, -apple-system, sans-serif; color:#111; padding:28px; line-height:1.7; max-width:760px; margin:0 auto; }
  h1 { margin:0 0 6px; font-size:24px; color:#0f172a; }
  h2 { margin:22px 0 8px; font-size:16px; border-bottom:2px solid #f59e0b; padding-bottom:4px; }
  .meta { color:#475569; font-size:13px; margin-bottom:14px; }
  .box { background:#f8fafc; border:1px solid #e2e8f0; border-radius:10px; padding:10px 14px; margin:8px 0; font-size:13px; }
  @media print { button { display:none; } }
</style>
</head>
<body>
  <button onclick="window.print()" style="background:#0f172a;color:#fff;border:0;padding:10px 18px;border-radius:8px;font-weight:bold;cursor:pointer;margin-bottom:16px;">🖨️ حفظ / طباعة كملف PDF</button>
  <h1>خطة الحملة الإعلانية: ${safeName}</h1>
  <div class="meta">العرض الأساسي: ${safeOffer} • تقييم الجاهزية: ${audit.score}/100</div>
  <h2>خطة الإطلاق لمدة 7 أيام</h2>
  ${daysHtml}
  <h2>عروض رفع متوسط السلة (Bundle / Upsell / Cross-Sell)</h2>
  ${bundlesHtml}
</body>
</html>`);
    win.document.close();
  };

  return (
    <div className="rounded-2xl bg-black/35 border border-indigo-400/25 p-3 space-y-3 mt-2">
      <div className="flex items-center justify-between gap-2">
        <p className="text-[11px] font-black text-indigo-200">
          🚀 محرك الحملات 4.0 (المراحل 16–20)
        </p>
        <button
          type="button"
          onClick={exportPrintablePdf}
          className="px-2.5 py-1 rounded-lg bg-indigo-500/25 border border-indigo-400/40 text-indigo-100 text-[10px] font-black"
        >
          📄 تصدير PDF للعميل
        </button>
      </div>

      <div className="grid grid-cols-4 gap-1 text-[10px] font-extrabold">
        {[
          { id: "score", label: `🎯 تقييم ${audit.score}%` },
          { id: "launch7", label: "📅 خطة 7 أيام" },
          { id: "bundles", label: "🎁 باندل/Upsell" },
          { id: "templates", label: "📚 50 قالب" },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setSection(t.id as typeof section)}
            className={`py-1.5 px-1 rounded-xl border text-center transition ${
              section === t.id
                ? "bg-indigo-500 text-white border-indigo-400"
                : "bg-white/[0.04] text-white/75 border-white/10"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Phase 16: Ad Score */}
      {section === "score" && (
        <div className="space-y-2">
          <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
            <div
              className={`h-full transition-all ${
                audit.score >= 80
                  ? "bg-emerald-400"
                  : audit.score >= 50
                  ? "bg-amber-400"
                  : "bg-red-400"
              }`}
              style={{ width: `${audit.score}%` }}
            />
          </div>
          <div className="space-y-1">
            {audit.checks.map((c, idx) => (
              <div key={idx} className="flex items-center justify-between text-[10px]">
                <span className={c.pass ? "text-emerald-200" : "text-white/60"}>
                  {c.pass ? "✅" : "⬜"} {c.label}
                </span>
                <span className="text-white/50 font-bold">+{c.pts}</span>
              </div>
            ))}
          </div>
          {audit.score < 100 && (
            <button
              type="button"
              onClick={() => {
                onApplyOfferHint(
                  "خصم 25% لفترة محدودة + معاينة كاملة قبل الاستلام + ضمان استبدال فوري"
                );
                onToast("تم تحسين العرض ورفع تقييم الإعلان إلى 100% ⚡");
              }}
              className="w-full py-2 rounded-xl bg-emerald-500 text-black font-black text-[11px]"
            >
              ⚡ تحسين تلقائي لرفع التقييم إلى 100%
            </button>
          )}
        </div>
      )}

      {/* Phase 17: 7-Day Launch Sequence */}
      {section === "launch7" && (
        <div className="space-y-2">
          <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
            {launchDays.map((d, idx) => (
              <div
                key={idx}
                className="rounded-xl bg-white/[0.03] border border-white/10 p-2 text-[10px]"
              >
                <p className="font-black text-amber-200">{d.day}</p>
                <p className="text-white/75 mt-0.5 leading-relaxed">{d.angle}</p>
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={() =>
              copyText(
                launchDays.map((d) => `${d.day}:\n${d.angle}`).join("\n\n"),
                "خطة الـ 7 أيام"
              )
            }
            className="w-full py-2 rounded-xl bg-amber-400 text-black font-black text-[11px]"
          >
            📋 نسخ خطة الـ 7 أيام كاملة
          </button>
        </div>
      )}

      {/* Phase 18: Bundles & Upsells */}
      {section === "bundles" && (
        <div className="space-y-1.5">
          {bundles.map((b, idx) => (
            <div
              key={idx}
              className="rounded-xl bg-white/[0.03] border border-white/10 p-2.5 flex items-start justify-between gap-2"
            >
              <div className="space-y-0.5">
                <p className="text-[11px] font-black text-amber-200">{b.title}</p>
                <p className="text-[10px] text-white/75 leading-relaxed">{b.text}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  onApplyOfferHint(b.text);
                  onToast(`تم تطبيق ${b.title}`);
                }}
                className="px-2.5 py-1.5 rounded-lg bg-indigo-500/25 border border-indigo-400/40 text-indigo-100 text-[10px] font-black shrink-0"
              >
                تطبيق
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Phase 19: 50-Template Niche Library */}
      {section === "templates" && (
        <div className="space-y-2">
          <div className="flex flex-wrap gap-1">
            {NICHE_TEMPLATES.map((n, idx) => (
              <button
                key={n.niche}
                type="button"
                onClick={() => setNicheIdx(idx)}
                className={`px-2 py-1 rounded-full text-[10px] font-bold border ${
                  nicheIdx === idx
                    ? "bg-amber-400 text-black border-amber-300"
                    : "bg-white/[0.04] text-white/75 border-white/10"
                }`}
              >
                {n.icon} {n.niche}
              </button>
            ))}
          </div>
          <div className="space-y-1.5">
            {NICHE_TEMPLATES[nicheIdx].items.map((item, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  onApplyOfferHint(`${item.title} — ${item.offer}`);
                  onToast(`تم تطبيق قالب: ${item.title}`);
                }}
                className="w-full text-right p-2 rounded-xl bg-white/[0.03] hover:bg-amber-400/15 border border-white/10 transition"
              >
                <p className="text-[11px] font-black text-white">{item.title}</p>
                <p className="text-[10px] text-amber-200/80">{item.offer}</p>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
