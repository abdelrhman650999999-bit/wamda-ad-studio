"use client";
import WamdaCampaignEngine40 from "./WamdaCampaignEngine40";

import React, { useState } from "react";

interface WamdaCommerceTitan40Props {
  isEn: boolean;
  productName: string;
  offer: string;
  onApplyOfferHint: (hint: string) => void;
  onToast: (msg: string) => void;
}

const FRAMEWORKS = [
  { id: "PAS", name: "PAS (مشكلة ← تضخيم ← حل)", hint: "بأسلوب PAS: ابدأ بالمشكلة اليومية، ضخّم تكلفتها، ثم قدّم المنتج كحل فوري" },
  { id: "AIDA", name: "AIDA (جذب ← اهتمام ← رغبة ← إجراء)", hint: "بأسلوب AIDA: هوك خاطف ثم ميزة رئيسية ثم رغبة عاجلة ثم طلب واتساب مباشر" },
  { id: "BAB", name: "BAB (قبل ← بعد ← الجسر)", hint: "بأسلوب Before-After-Bridge: صوّر المعاناة قبل المنتج والراحة بعده" },
  { id: "4U", name: "4U (عاجل + فريد + مفيد + محدد)", hint: "بأسلوب 4U: عرض محدد برقم واضح ومدة محدودة وميزة فريدة" },
  { id: "STORY", name: "Story-Sell (قصة عميل حقيقية)", hint: "بأسلوب القصة القصيرة: تجربة عميل واجه المشكلة وحلها بمنتجنا" },
  { id: "FAB", name: "FAB (ميزة ← فائدة ← نتيجة)", hint: "بأسلوب FAB: حوّل كل مواصفة فنية لنتيجة ملموسة في حياة العميل" },
  { id: "PROOF", name: "Social Proof (دليل اجتماعي)", hint: "بأسلوب الدليل الاجتماعي: ركّز على ثقة العملاء وتقييماتهم وتكرار الطلب" },
  { id: "CONTRARIAN", name: "Contrarian (كسر المألوف)", hint: "بأسلوب كسر المألوف: ابدأ بحقيقة صادمة تصحّح فكرة غلط عند الجمهور" },
  { id: "URGENCY", name: "Urgency (ندرة حقيقية)", hint: "بأسلوب العرض المحدود: كمية محدودة أو شحن مجاني لفترة قصيرة" },
  { id: "LISTICLE", name: "Listicle (3 أسباب سريعة)", hint: "بأسلوب النقاط: 3 أسباب واضحة تخلي العميل يختار منتجنا النهاردة" },
  { id: "OBJECTION", name: "Objection Killer (قتل التردد)", hint: "بأسلوب إزالة التردد: عالج أهم مخاوف العميل (الجودة، المعاينة، الضمان)" },
  { id: "DIRECT", name: "Direct Offer (عرض مباشر)", hint: "بأسلوب العرض المباشر: السعر + الخصم + طريقة الطلب في أول سطرين" },
];

const DIALECTS = [
  { id: "eg", label: "🇪🇬 مصري شبابي", tag: "باللهجة المصرية القريبة من القلب والطبيعية في البيع" },
  { id: "sa", label: "🇸🇦 سعودي خليجي", tag: "باللهجة السعودية المهذبة والجذابة للتجارة الإلكترونية" },
  { id: "ae", label: "🇦🇪 إماراتي راقي", tag: "باللهجة الإماراتية الراقية الموجهة للفئة المتوسطة والعليا" },
  { id: "ar", label: "🌙 فصحى احترافية", tag: "بالعربية الفصحى السلسة والمناسبة لكل الدول العربية" },
  { id: "en", label: "🌍 English Pro", tag: "In crisp, high-converting commercial English" },
];

export default function WamdaCommerceTitan40({
  isEn,
  productName,
  offer,
  onApplyOfferHint,
  onToast,
}: WamdaCommerceTitan40Props) {
  const [open, setOpen] = useState(false);
  const [activeTool, setActiveTool] = useState<"frameworks" | "objections" | "margin" | "landing">("frameworks");
  const [dialectIdx, setDialectIdx] = useState(0);

  // Phase 15: Illustrative Pricing & Margin Planner state
  const [sellPrice, setSellPrice] = useState(550);
  const [unitCost, setUnitCost] = useState(210);
  const [shippingCost, setShippingCost] = useState(65);
  const [adCost, setAdCost] = useState(95);
  const [returnRate, setReturnRate] = useState(12);

  // Phase 13: Landing page WhatsApp number
  const [lpPhone, setLpPhone] = useState("");

  const pName = productName.trim() || "منتجك المميز";
  const pOffer = offer.trim() || "خصم خاص لفترة محدودة + معاينة قبل الاستلام";

  const deliveredRatio = Math.max(0.1, (100 - returnRate) / 100);
  const effectiveAdCost = adCost / deliveredRatio;
  const returnShippingDrag = (shippingCost * (returnRate / 100)) / deliveredRatio;
  const estNetPerOrder = Math.round(sellPrice - unitCost - shippingCost - effectiveAdCost - returnShippingDrag);
  const estMarginPct = sellPrice > 0 ? Math.round((estNetPerOrder / sellPrice) * 100) : 0;

  const objectionReplies = [
    {
      title: "💬 السعر غالي شوية",
      text: `أهلاً بحضرتك! سعر ${pName} شامل الخامة الأصلية والضمان الفعلي (${pOffer}) — ولو حسبتها على عمر الاستخدام هتلاقيه أوفر بكتير من البدائل اللي بتبوظ بسرعة. تحب أأكدلك الأوردر بالعرض الحالي قبل ما ينتهي؟`,
    },
    {
      title: "🚚 فيه شحن لمحافظتي؟",
      text: `أيوة طبعاً! بنشحن ${pName} لكل محافظات مصر لحد باب البيت خلال 2–4 أيام عمل، والدفع عند الاستلام بعد المعاينة. ابعتلي الاسم والعنوان ورقم الموبايل عشان أجهّزه لحضرتك فوراً.`,
    },
    {
      title: "👀 ممكن أعاين قبل الاستلام؟",
      text: `طبعاً من حقك تماماً تعاين ${pName} وتتأكد من الجودة بنفسك قبل ما تدفع جنيه واحد للمندوب، ولو مش مطابق للوصف بترجعه فوراً بدون أي التزام.`,
    },
    {
      title: "⏳ هفكر وأرجعلك",
      text: `خُد وقتك بالكامل! بس حبيت أنبّهك إن عرض (${pOffer}) على ${pName} متاح لفترة محدودة جداً، فلو حابب أحجزلك قطعة بالسعر ده لحد بليل قولّي كلمة "احجز".`,
    },
    {
      title: "🎁 فيه خصم على قطعتين؟",
      text: `أيوة! لو طلبت قطعتين من ${pName} بنعملك خصم إضافي + شحن مخفّض. ابعتلي بياناتك دلوقتي وأحسبلك إجمالي العرض فوراً.`,
    },
    {
      title: "✅ إزاي أأكد الأوردر؟",
      text: `لتأكيد طلب ${pName} (${pOffer}) ابعتلنا بس:\n1. الاسم بالكامل\n2. العنوان بالتفصيل والمحافظة\n3. رقم موبايل شغّال\nوهنؤكد معاك الشحن فوراً!`,
    },
  ];

  const copyText = (text: string, label: string) => {
    try {
      navigator.clipboard?.writeText(text);
      onToast(isEn ? `Copied: ${label}` : `تم نسخ: ${label}`);
    } catch {
      // ignore
    }
  };

  const downloadLandingHtml = () => {
    if (typeof document === "undefined") return;
    const cleanPhone = lpPhone.replace(/[^0-9]/g, "");
    const waHref = cleanPhone
      ? `https://wa.me/${cleanPhone}?text=${encodeURIComponent(`السلام عليكم، عايز أطلب ${pName} (${pOffer})`)}`
      : "#order";
    const safeTitle = pName.replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const safeOffer = pOffer.replace(/</g, "&lt;").replace(/>/g, "&gt;");

    const html = `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${safeTitle}</title>
<style>
  body { margin:0; font-family: system-ui, -apple-system, sans-serif; background:#07090f; color:#fff; line-height:1.7; }
  .wrap { max-width:560px; margin:0 auto; padding:24px 18px 48px; }
  .badge { display:inline-block; background:rgba(245,158,11,.18); color:#fcd34d; border:1px solid rgba(245,158,11,.4); padding:4px 12px; border-radius:999px; font-size:12px; font-weight:800; }
  h1 { font-size:28px; margin:14px 0 8px; line-height:1.3; }
  .card { background:rgba(255,255,255,.04); border:1px solid rgba(255,255,255,.1); border-radius:20px; padding:18px; margin:16px 0; }
  .cta { display:block; text-align:center; background:linear-gradient(90deg,#f59e0b,#eab308); color:#000; text-decoration:none; font-weight:900; padding:16px; border-radius:16px; font-size:16px; margin-top:18px; }
  ul { padding-right:18px; margin:8px 0; color:#d1d5db; }
</style>
</head>
<body>
  <div class="wrap">
    <span class="badge">عرض خاص لفترة محدودة</span>
    <h1>${safeTitle}</h1>
    <p style="color:#cbd5e1;font-size:15px;">${safeOffer}</p>
    <div class="card">
      <h2 style="font-size:16px;margin:0 0 8px;color:#fcd34d;">لماذا يختار العملاء هذا المنتج؟</h2>
      <ul>
        <li>خامة ممتازة ومطابقة للوصف 100%</li>
        <li>معاينة كاملة قبل الدفع للمندوب</li>
        <li>شحن سريع لجميع المحافظات</li>
      </ul>
    </div>
    <a class="cta" id="order" href="${waHref}">💬 اطلب الآن عبر واتساب</a>
  </div>
</body>
</html>`;

    const blob = new Blob([html], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `wamda-landing-${Date.now()}.html`;
    a.click();
    URL.revokeObjectURL(url);
    onToast(isEn ? "Landing page HTML downloaded!" : "تم تحميل صفحة الهبوط HTML بنجاح 🚀");
  };

  return (
    <div className="rounded-3xl bg-gradient-to-br from-amber-500/10 via-white/[0.025] to-indigo-500/10 border border-amber-400/25 overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full px-4 py-3 flex items-center justify-between gap-2 text-right"
      >
        <div className="flex items-center gap-2">
          <span className="text-base">🛍️</span>
          <div>
            <p className="text-xs font-black text-white">
              {isEn
                ? "Commerce Titan 4.0 (12 Frameworks • Dialects • Margin • Landing)"
                : "أدوات التجارة والإعلانات 4.0 (12 إطار • لهجات • ردود • هامش • صفحة هبوط)"}
            </p>
            <p className="text-[10px] text-amber-200/75">
              {isEn ? "Phases 11–20 Complete Commerce Pack" : "حزمة المراحل 11–20 الكاملة (المسار الثاني 100%)"}
            </p>
          </div>
        </div>
        <span className="text-xs font-black text-amber-300 shrink-0">
          {open ? "إخفاء ▲" : "فتح ▼"}
        </span>
      </button>

      {open && (
        <div className="px-4 pb-4 space-y-3 border-t border-white/[0.07] pt-3">
          {/* Sub-tool Switcher */}
          <div className="grid grid-cols-4 gap-1.5 text-[10px] font-extrabold">
            {[
              { id: "frameworks", label: "🧠 12 إطار + لهجة" },
              { id: "objections", label: "💬 ردود العملاء" },
              { id: "margin", label: "📊 حاسبة الهامش" },
              { id: "landing", label: "🚀 صفحة هبوط" },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTool(t.id as typeof activeTool)}
                className={`py-2 px-1.5 rounded-xl border text-center transition ${
                  activeTool === t.id
                    ? "bg-amber-400 text-black border-amber-300"
                    : "bg-black/40 text-white/75 border-white/10"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* Phases 11 & 12: 12 Frameworks + Dialect */}
          {activeTool === "frameworks" && (
            <div className="space-y-2.5">
              <div className="flex flex-wrap gap-1.5">
                {DIALECTS.map((d, idx) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => setDialectIdx(idx)}
                    className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${
                      dialectIdx === idx
                        ? "bg-emerald-500/25 border-emerald-400 text-emerald-200"
                        : "bg-white/[0.04] border-white/10 text-white/70"
                    }`}
                  >
                    {d.label}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {FRAMEWORKS.map((fw) => (
                  <button
                    key={fw.id}
                    type="button"
                    onClick={() => {
                      const combined = `${fw.hint} — ${DIALECTS[dialectIdx].tag}`;
                      onApplyOfferHint(combined);
                      onToast(`تم تطبيق إطار ${fw.id} (${DIALECTS[dialectIdx].label})`);
                    }}
                    className="p-2 rounded-xl bg-black/45 hover:bg-amber-400/15 border border-white/10 text-right transition"
                  >
                    <div className="text-[11px] font-black text-amber-200">{fw.id}</div>
                    <div className="text-[10px] text-white/70 truncate">{fw.name}</div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Phase 14: Objection Handling Scripts */}
          {activeTool === "objections" && (
            <div className="space-y-2">
              {objectionReplies.map((item, idx) => (
                <div
                  key={idx}
                  className="rounded-xl bg-black/45 border border-white/10 p-2.5 flex items-start justify-between gap-2"
                >
                  <div className="space-y-1 min-w-0">
                    <p className="text-[11px] font-black text-amber-200">{item.title}</p>
                    <p className="text-[10px] text-white/75 leading-relaxed whitespace-pre-line">
                      {item.text}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => copyText(item.text, item.title)}
                    className="px-2.5 py-1.5 rounded-lg bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-[10px] font-black shrink-0"
                  >
                    نسخ
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Phase 15: Illustrative Pricing & Margin Planner */}
          {activeTool === "margin" && (
            <div className="space-y-2.5">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-[10px]">
                <label className="space-y-1">
                  <span className="text-white/70 font-bold">سعر البيع</span>
                  <input
                    type="number"
                    value={sellPrice}
                    onChange={(e) => setSellPrice(Number(e.target.value) || 0)}
                    className="w-full rounded-lg bg-black/50 border border-white/15 px-2.5 py-1.5 text-white font-bold"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-white/70 font-bold">تكلفة المنتج</span>
                  <input
                    type="number"
                    value={unitCost}
                    onChange={(e) => setUnitCost(Number(e.target.value) || 0)}
                    className="w-full rounded-lg bg-black/50 border border-white/15 px-2.5 py-1.5 text-white font-bold"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-white/70 font-bold">الشحن</span>
                  <input
                    type="number"
                    value={shippingCost}
                    onChange={(e) => setShippingCost(Number(e.target.value) || 0)}
                    className="w-full rounded-lg bg-black/50 border border-white/15 px-2.5 py-1.5 text-white font-bold"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-white/70 font-bold">إعلان / أوردر</span>
                  <input
                    type="number"
                    value={adCost}
                    onChange={(e) => setAdCost(Number(e.target.value) || 0)}
                    className="w-full rounded-lg bg-black/50 border border-white/15 px-2.5 py-1.5 text-white font-bold"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-white/70 font-bold">نسبة المرتجع %</span>
                  <input
                    type="number"
                    min={0}
                    max={80}
                    value={returnRate}
                    onChange={(e) => setReturnRate(Math.min(80, Math.max(0, Number(e.target.value) || 0)))}
                    className="w-full rounded-lg bg-black/50 border border-white/15 px-2.5 py-1.5 text-white font-bold"
                  />
                </label>
              </div>
              <div className="rounded-xl bg-black/55 border border-white/10 p-3 flex items-center justify-between">
                <div>
                  <p className="text-[10px] text-white/60">صافي تقديري لكل أوردر مُسلَّم:</p>
                  <p
                    className={`text-base font-black ${
                      estNetPerOrder > 0 ? "text-emerald-300" : "text-red-300"
                    }`}
                  >
                    {estNetPerOrder} ج.م ({estMarginPct}%)
                  </p>
                </div>
                <span className="text-[10px] text-white/55 max-w-[160px] text-left">
                  حاسبة تخطيط تقديرية فقط وليست ضماناً للربح
                </span>
              </div>
            </div>
          )}

          {/* Phase 13: 1-Tap Landing Page HTML Builder */}
          {activeTool === "landing" && (
            <div className="space-y-2.5">
              <p className="text-[11px] text-white/80">
                ينشئ ملف صفحة هبوط HTML احترافي لـ <b className="text-amber-300">{pName}</b> جاهز للرفع مجاناً.
              </p>
              <input
                type="tel"
                value={lpPhone}
                onChange={(e) => setLpPhone(e.target.value)}
                placeholder="رقم واتساب استلام الطلبات بالصيغة الدولية (مثال: 2010xxxxxxxx)"
                className="w-full rounded-xl bg-black/50 border border-white/15 px-3 py-2 text-xs text-white placeholder:text-white/40"
              />
              <button
                type="button"
                onClick={downloadLandingHtml}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-300 text-black font-black text-xs"
              >
                ⬇️ تحميل صفحة الهبوط HTML جاهزة الآن
              </button>
            </div>
          )}

          <WamdaCampaignEngine40
            isEn={isEn}
            productName={productName}
            offer={offer}
            onApplyOfferHint={onApplyOfferHint}
            onToast={onToast}
          />
        </div>
      )}
    </div>
  );
}
