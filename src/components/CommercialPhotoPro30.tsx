"use client";
import React, { useState, useMemo } from "react";
import { triggerHaptic } from "./WamdaDesignSystem30";

export interface ProductReelKit30 {
  id: string;
  arLabel: string;
  enLabel: string;
  brandName: string;
  productTitle: string;
  oldPrice: string;
  newPrice: string;
  discountBadge: string;
  featuresText: string;
  whatsappCta: string;
  voiceScript: string;
}

const PRODUCT_KITS: ProductReelKit30[] = [
  {
    id: "perfume",
    arLabel: "✨ عطور فاخرة",
    enLabel: "✨ Luxury Perfume",
    brandName: "دار العود الملكي",
    productTitle: "عطر عود وعنبر ثبات 48 ساعة",
    oldPrice: "950 ج",
    newPrice: "590 ج",
    discountBadge: "خصم 38% + عينة هدية",
    featuresText: "ثبات يدوم 48 ساعة على الملابس\nزيوت فرنسية أصلية 100%\nتوصيل سريع والدفع عند الاستلام",
    whatsappCta: "اطلب الآن على واتساب قبل نفاد الكمية",
    voiceScript:
      "ريحتك هي أول انطباع عنك! عطر العود الملكي بثبات يدوم 48 ساعة وبخصم 38% النهاردة بس، مع شحن سريع والدفع عند الاستلام.",
  },
  {
    id: "watch",
    arLabel: "⌚ ساعات وإلكترونيات",
    enLabel: "⌚ Smart Tech",
    brandName: "تك زون برو",
    productTitle: "ساعة ذكية ألترا شاشة AMOLED",
    oldPrice: "1,400 ج",
    newPrice: "899 ج",
    discountBadge: "خصم 35% اليوم فقط",
    featuresText: "شاشة AMOLED فائقة الوضوح تحت الشمس\nبطارية تدوم حتى 7 أيام متواصلة\nضمان استبدال فوري وتوصيل لكل المحافظات",
    whatsappCta: "احجز ساعتك الآن عبر واتساب",
    voiceScript:
      "الساعة الذكية ألترا بشاشة أموليد وبطارية 7 أيام متواصلة! اطلبها دلوقتي بـ 899 بدل 1400 جنيه والدفع عند الاستلام.",
  },
  {
    id: "fashion",
    arLabel: "👕 ملابس وموضة",
    enLabel: "👕 Fashion",
    brandName: "أوربان ستايل",
    productTitle: "طقم كاجوال قطن مصري 100%",
    oldPrice: "1,100 ج",
    newPrice: "699 ج",
    discountBadge: "عرض القطعتين بخصم 36%",
    featuresText: "خامة قطن طبيعي مريحة طوال اليوم\nمقاسات من M حتى 3XL\nإمكانية المعاينة قبل الاستلام",
    whatsappCta: "ابعت مقاسك على واتساب والشحن فوري",
    voiceScript:
      "شياكة وراحة في طقم واحد من القطن المصري الصافي! اطلب عرض النهاردة بـ 699 جنيه بس والمعاينة متاحة قبل الاستلام.",
  },
  {
    id: "skincare",
    arLabel: "🌿 عناية وبشرة",
    enLabel: "🌿 Skincare",
    brandName: "نقاء للعناية",
    productTitle: "سيروم فيتامين C للترطيب والنضارة",
    oldPrice: "650 ج",
    newPrice: "420 ج",
    discountBadge: "وفر 230 ج النهاردة",
    featuresText: "تركيبة طبيعية لطيفة على كل أنواع البشرة\nإشراقة وترطيب ملحوظ من أول أسبوع\nعبوة أصلية بباركود التحقق",
    whatsappCta: "اطلبي عبوتك الآن عبر واتساب",
    voiceScript:
      "بشرتك تستاهل عناية حقيقية! سيروم فيتامين سي الطبيعي لنضارة وترطيب يومي، متاح دلوقتي بخصم خاص وتوصيل لحد باب البيت.",
  },
  {
    id: "food",
    arLabel: "🍔 مطعم وكافيه",
    enLabel: "🍔 Cafe & Food",
    brandName: "بوكس السعادة",
    productTitle: "بوكس التوفير العائلي 4 وجبات",
    oldPrice: "580 ج",
    newPrice: "399 ج",
    discountBadge: "توصيل مجاني لأول طلب",
    featuresText: "أكل سخن وطازج يوصلك في 30 دقيقة\n4 وجبات كاملة + صوصات ومقبلات\nجودة مطعم 5 نجوم بسعر اقتصادي",
    whatsappCta: "اطلب بوكس العيلة دلوقتي على واتساب",
    voiceScript:
      "لمّة العيلة أحلى مع بوكس التوفير! 4 وجبات كاملة سخنة وطازجة بـ 399 جنيه بس وتوصيل مجاني لأول طلب.",
  },
  {
    id: "digital",
    arLabel: "📱 كورس / تطبيق",
    enLabel: "📱 Digital Offer",
    brandName: "أكاديمية ومضة",
    productTitle: "باقة التعلم الذكي الشاملة PRO",
    oldPrice: "400 ج",
    newPrice: "199 ج",
    discountBadge: "خصم 50% لفترة محدودة",
    featuresText: "تفعيل فوري خلال دقائق على موبايلك\nتحديثات مجانية مدى الحياة\nدعم فني مباشر عبر واتساب",
    whatsappCta: "فعّل اشتراكك الآن بخصم 50%",
    voiceScript:
      "طوّر مهاراتك من موبايلك بخطوات عملية كل يوم! فعّل باقة برو الآن بخصم 50% لفترة محدودة والتفعيل فوري.",
  },
];

function parseNumeric(val: string): number {
  const digits = val.replace(/[^\d.]/g, "");
  const n = Number(digits);
  return Number.isFinite(n) ? n : 0;
}

export function ProductReelPresets30({
  isEn,
  brandName,
  productTitle,
  oldPrice,
  newPrice,
  discountBadge,
  whatsappCta,
  onApplyKit,
}: {
  isEn: boolean;
  brandName: string;
  productTitle: string;
  oldPrice: string;
  newPrice: string;
  discountBadge: string;
  whatsappCta: string;
  onApplyKit: (kit: ProductReelKit30) => void;
}) {
  const [copied, setCopied] = useState(false);

  const savings = useMemo(() => {
    const oldN = parseNumeric(oldPrice);
    const newN = parseNumeric(newPrice);
    if (oldN > newN && newN > 0) {
      const diff = Math.round(oldN - newN);
      const pct = Math.round((diff / oldN) * 100);
      return { diff, pct };
    }
    return null;
  }, [oldPrice, newPrice]);

  const copySocialCaption = () => {
    triggerHaptic("success");
    const caption = `🔥 ${productTitle} — من ${brandName}\n💥 ${discountBadge}\n💰 السعر الآن: ${newPrice} (بدلاً من ${oldPrice})\n📩 ${whatsappCta}`;
    navigator.clipboard?.writeText(caption);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="rounded-2xl bg-black/45 border border-emerald-400/30 p-3 space-y-2.5">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-1.5">
          <span className="px-2 py-0.5 rounded-lg bg-gradient-to-r from-emerald-400 to-amber-300 text-slate-950 text-[10px] font-black">
            COMMERCE 3.0
          </span>
          <span className="text-[11px] font-black text-white">
            {isEn ? "6 Ready Product Ad Kits" : "6 قوالب إعلانات منتجات جاهزة بضغطة"}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          {savings && (
            <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-200 border border-amber-400/35">
              -{savings.pct}% ({savings.diff} ج توفير)
            </span>
          )}
          <button
            type="button"
            onClick={copySocialCaption}
            className="px-2.5 py-1 rounded-xl bg-white/[0.08] hover:bg-emerald-500/25 border border-white/15 text-[10px] font-black text-white wamda-press"
          >
            {copied ? "✅ تم النسخ" : isEn ? "📋 Copy Ad Post" : "📋 نسخ بوست الإعلان"}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
        {PRODUCT_KITS.map((k) => (
          <button
            key={k.id}
            type="button"
            onClick={() => {
              triggerHaptic("success");
              onApplyKit(k);
            }}
            className="px-2.5 py-2 rounded-xl bg-white/[0.05] hover:bg-emerald-500/20 border border-white/10 hover:border-emerald-400/40 text-start text-[10.5px] font-black text-white/90 wamda-press truncate"
          >
            {isEn ? k.enLabel : k.arLabel}
          </button>
        ))}
      </div>
    </div>
  );
}

export interface PortraitLook30 {
  id: string;
  arLabel: string;
  enLabel: string;
  brightness: number;
  contrast: number;
  saturation: number;
  warmth: number;
  skinGlow: number;
  clarity: number;
  bokeh: number;
  vignette: number;
  filmGrain: boolean;
}

const PORTRAIT_LOOKS_30: PortraitLook30[] = [
  {
    id: "linkedin",
    arLabel: "💼 رسمي LinkedIn",
    enLabel: "💼 Executive Pro",
    brightness: 105,
    contrast: 108,
    saturation: 102,
    warmth: 4,
    skinGlow: 20,
    clarity: 36,
    bokeh: 30,
    vignette: 16,
    filmGrain: false,
  },
  {
    id: "vogue-gold",
    arLabel: "👑 مجلة ذهبية",
    enLabel: "👑 Vogue Gold",
    brightness: 106,
    contrast: 118,
    saturation: 114,
    warmth: 20,
    skinGlow: 30,
    clarity: 34,
    bokeh: 32,
    vignette: 38,
    filmGrain: false,
  },
  {
    id: "cinema-moody",
    arLabel: "🎬 سينمائي درامي",
    enLabel: "🎬 Cinema Moody",
    brightness: 98,
    contrast: 124,
    saturation: 92,
    warmth: -4,
    skinGlow: 14,
    clarity: 40,
    bokeh: 34,
    vignette: 48,
    filmGrain: true,
  },
  {
    id: "natural-day",
    arLabel: "☀️ طبيعي ناعم",
    enLabel: "☀️ Natural Soft",
    brightness: 108,
    contrast: 104,
    saturation: 108,
    warmth: 10,
    skinGlow: 34,
    clarity: 22,
    bokeh: 22,
    vignette: 14,
    filmGrain: false,
  },
];

export function PortraitProLooksBar30({
  isEn,
  onApplyLook,
  onReset,
}: {
  isEn: boolean;
  onApplyLook: (look: PortraitLook30) => void;
  onReset: () => void;
}) {
  const [activeId, setActiveId] = useState("");

  return (
    <div className="rounded-2xl bg-black/45 border border-amber-400/30 p-3 space-y-2">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <span className="px-2 py-0.5 rounded-lg bg-gradient-to-r from-amber-300 to-amber-500 text-slate-950 text-[10px] font-black">
            PORTRAIT 3.0
          </span>
          <span className="text-[11px] font-black text-white">
            {isEn ? "1-Tap Studio Lighting Looks" : "4 أوضاع إضاءة استوديو احترافية بضغطة"}
          </span>
        </div>
        <button
          type="button"
          onClick={() => {
            triggerHaptic("tap");
            setActiveId("");
            onReset();
          }}
          className="px-2 py-1 rounded-lg bg-white/[0.08] text-[10px] font-bold text-white/75 wamda-press"
        >
          ↺ {isEn ? "Reset" : "إعادة ضبط"}
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
        {PORTRAIT_LOOKS_30.map((lk) => {
          const active = activeId === lk.id;
          return (
            <button
              key={lk.id}
              type="button"
              onClick={() => {
                triggerHaptic("success");
                setActiveId(lk.id);
                onApplyLook(lk);
              }}
              className={`px-2 py-2 rounded-xl border text-[10.5px] font-black wamda-press truncate ${
                active
                  ? "bg-amber-400 text-slate-950 border-amber-300"
                  : "bg-white/[0.05] text-white/85 border-white/10 hover:bg-amber-400/15"
              }`}
            >
              {isEn ? lk.enLabel : lk.arLabel}
            </button>
          );
        })}
      </div>
    </div>
  );
}
