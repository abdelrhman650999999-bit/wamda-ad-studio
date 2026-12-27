"use client";
import React, { useState, useMemo, useEffect } from "react";
import { WamdaBrandLogo } from "./WamdaIcons";

export type WamdaThemeId = "gold" | "violet" | "emerald" | "minimal";
export type WamdaMainTab = "studio" | "photoshoot" | "cracker" | "vault" | "pricing";
export type WamdaProLabTab =
  | "autopilot"
  | "whiteboard"
  | "videocover"
  | "scriptmotion"
  | "productad"
  | "docssuite"
  | "quran"
  | "longvideo"
  | "titan"
  | "montage"
  | "motion"
  | "portrait"
  | "product";

export function triggerHaptic(kind: "tap" | "success" | "heavy" = "tap") {
  if (typeof window === "undefined" || typeof navigator === "undefined") return;
  try {
    if (localStorage.getItem("wamda_haptics_v3") === "off") return;
    if ("vibrate" in navigator) {
      if (kind === "tap") navigator.vibrate(10);
      else if (kind === "success") navigator.vibrate([12, 24, 16]);
      else navigator.vibrate(24);
    }
  } catch {}
}

export function WamdaStudioSkeleton30() {
  return (
    <div className="wamda-glass-3 rounded-3xl p-5 my-4 space-y-4">
      <div className="flex items-center gap-3">
        <div className="w-11 h-11 rounded-2xl wamda-shimmer shrink-0 flex items-center justify-center">
          <WamdaBrandLogo className="w-7 h-7 opacity-70" />
        </div>
        <div className="flex-1 space-y-2">
          <div className="h-3.5 w-40 rounded-full wamda-shimmer" />
          <div className="h-2.5 w-24 rounded-full wamda-shimmer" />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2.5">
        <div className="h-16 rounded-2xl wamda-shimmer" />
        <div className="h-16 rounded-2xl wamda-shimmer" />
      </div>
      <div className="h-12 rounded-2xl wamda-shimmer" />
      <p className="text-center text-[11px] font-bold text-white/45">
        جاري تجهيز الاستوديو...
      </p>
    </div>
  );
}

export function WamdaToastBanner30({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed top-4 left-1/2 z-50 wamda-toast-enter pointer-events-none"
    >
      <div className="px-4 py-2 rounded-full bg-[#0d1019]/95 border border-amber-400/35 shadow-[0_14px_38px_-10px_rgba(0,0,0,0.95)] backdrop-blur-2xl flex items-center gap-2 whitespace-nowrap">
        <span className="w-2 h-2 rounded-full bg-amber-400 live-dot-v71" />
        <span className="text-xs font-extrabold text-white">{message}</span>
      </div>
    </div>
  );
}

interface PaletteItem {
  id: string;
  arTitle: string;
  enTitle: string;
  arDesc: string;
  enDesc: string;
  badge: string;
  keywords: string;
  targetTab: WamdaMainTab;
  targetSub?: WamdaProLabTab;
}

const PALETTE_ITEMS: PaletteItem[] = [
  {
    id: "main-studio",
    arTitle: "الاستوديو الرئيسي للإعلانات",
    enTitle: "Main Ad Studio",
    arDesc: "حملة إعلانية + سكريبت + بوستر + فيديو في ضغطة",
    enDesc: "Full ad campaign, script, poster & video",
    badge: "رئيسي",
    keywords: "اعلان حملة سكريبت بوستر استوديو ad studio main",
    targetTab: "studio",
  },
  {
    id: "pro-autopilot",
    arTitle: "مصنع الحلقات الكامل بضغطة",
    enTitle: "1-Click Episode Factory",
    arDesc: "فكرة ← سكريبت + عناوين + غلاف + ريلز أو يوتيوب",
    enDesc: "Idea to full episode script, titles & cover",
    badge: "الأكثر طلباً",
    keywords: "حلقات يوتيوب ريلز شورتس مصنع اوتوبايلوت autopilot episode",
    targetTab: "photoshoot",
    targetSub: "autopilot",
  },
  {
    id: "pro-montage",
    arTitle: "مونتاج السينما الاحترافي",
    enTitle: "Cinema Montage Pro",
    arDesc: "مونتاج + فلاتر + منطقة أمان تيك توك + مؤثرات بدون موسيقى",
    enDesc: "Pro NLE montage, safe-zones & cinema SFX",
    badge: "مونتاج",
    keywords: "مونتاج فيديو كاب كات فلاتر قص تيك توك montage edit video",
    targetTab: "photoshoot",
    targetSub: "montage",
  },
  {
    id: "pro-quran",
    arTitle: "استوديو القرآن الكريم السينمائي",
    enTitle: "Holy Quran Cinema Studio",
    arDesc: "تلاوات خاشعة + خط مصحف + خلفيات سينمائية بدون موسيقى",
    enDesc: "Quran reels & recitations with calligraphy",
    badge: "قرآن",
    keywords: "قران تلاوة ايات مصحف اسلامي ديني quran reels",
    targetTab: "photoshoot",
    targetSub: "quran",
  },
  {
    id: "pro-whiteboard",
    arTitle: "استوديو الوايت بورد والرسم باليد",
    enTitle: "Whiteboard Hand Animation",
    arDesc: "شرح تعليمي وإعلاني برسم يد حقيقي على السبورة",
    enDesc: "Real hand-drawing explainer animation",
    badge: "رسم",
    keywords: "وايت بورد سبورة رسم يد شرح تعليمي whiteboard doodle",
    targetTab: "photoshoot",
    targetSub: "whiteboard",
  },
  {
    id: "pro-motion",
    arTitle: "استوديو الموشن جرافيك",
    enTitle: "Motion Graphics Studio",
    arDesc: "شخصيات متحركة + مشاهد إعلانية عالية الجودة",
    enDesc: "Animated characters & commercial motion scenes",
    badge: "موشن",
    keywords: "موشن جرافيك انيميشن كرتون شخصيات motion graphics",
    targetTab: "photoshoot",
    targetSub: "motion",
  },
  {
    id: "pro-scriptmotion",
    arTitle: "تحويل السكريبت لموشن يوتيوب",
    enTitle: "Script to Motion YouTube",
    arDesc: "حوّل أي نص طويل لمشاهد متحركة متزامنة مع الصوت",
    enDesc: "Turn scripts into synced animated YouTube videos",
    badge: "يوتيوب",
    keywords: "سكريبت نص موشن يوتيوب فيديو طويل script motion",
    targetTab: "photoshoot",
    targetSub: "scriptmotion",
  },
  {
    id: "pro-productad",
    arTitle: "ريلز إعلان المنتج السريع",
    enTitle: "Product Ad Reel Studio",
    arDesc: "فيديو بيعي سريع لمنتجك بصوت بشري ومؤثرات",
    enDesc: "High-converting product ad reel with voiceover",
    badge: "مبيعات",
    keywords: "منتج ريلز اعلان مبيعات متجر product ad reel",
    targetTab: "photoshoot",
    targetSub: "productad",
  },
  {
    id: "pro-docssuite",
    arTitle: "استوديو المستندات والعروض والامتحانات",
    enTitle: "Docs, Slides & Exams Studio",
    arDesc: "بوربوينت + PDF + إنفوجرافيك + امتحانات تفاعلية",
    enDesc: "PowerPoint, PDF, infographics & interactive exams",
    badge: "دوكس",
    keywords: "بوربوينت عرض تقديمي مستند امتحان pdf pptx docs slides",
    targetTab: "photoshoot",
    targetSub: "docssuite",
  },
  {
    id: "pro-videocover",
    arTitle: "صانع الأغلفة والصور المصغرة",
    enTitle: "Thumbnail & Cover Studio",
    arDesc: "صور مصغرة تجذب النقرات لليوتيوب والريلز",
    enDesc: "High-CTR YouTube thumbnails & reel covers",
    badge: "غلاف",
    keywords: "غلاف صورة مصغرة ثامبنيل يوتيوب عنوان cover thumbnail",
    targetTab: "photoshoot",
    targetSub: "videocover",
  },
  {
    id: "pro-longvideo",
    arTitle: "استوديو الفيديوهات الطويلة",
    enTitle: "Long-Form Video Studio",
    arDesc: "بناء حلقات 3-10 دقائق كاملة لليوتيوب",
    enDesc: "Build multi-scene long-form YouTube episodes",
    badge: "طويل",
    keywords: "فيديو طويل حلقة يوتيوب long video",
    targetTab: "photoshoot",
    targetSub: "longvideo",
  },
  {
    id: "pro-portrait",
    arTitle: "استوديو البورتريه الفاخر",
    enTitle: "Luxury Portrait Studio",
    arDesc: "صور شخصية وتجارية بإضاءة استوديو احترافية",
    enDesc: "Studio-lit luxury commercial portraits",
    badge: "صور",
    keywords: "بورتريه صورة شخصية استوديو portrait photo",
    targetTab: "photoshoot",
    targetSub: "portrait",
  },
  {
    id: "pro-product",
    arTitle: "تصوير المنتجات 3D",
    enTitle: "3D Product Photoshoot",
    arDesc: "ضع منتجك في خلفيات فاخرة بدون مصور",
    enDesc: "Place products in luxury 3D scenes",
    badge: "3D",
    keywords: "تصوير منتج خلفية 3d photoshoot product",
    targetTab: "photoshoot",
    targetSub: "product",
  },
  {
    id: "pro-titan",
    arTitle: "جناح تيتان المتقدم",
    enTitle: "Titan Power Suite",
    arDesc: "أدوات النمو، خطط الأسبوع، وتحليل الإعلانات",
    enDesc: "Growth suite, weekly batch & ad doctor",
    badge: "تيتان",
    keywords: "تيتان نمو خطة اسبوع دكتور titan power suite",
    targetTab: "photoshoot",
    targetSub: "titan",
  },
  {
    id: "tab-cracker",
    arTitle: "رادار وتحليل المنافسين",
    enTitle: "Competitor Cracker",
    arDesc: "اكشف نقاط ضعف منافسك واكتب إعلان يتفوق عليه",
    enDesc: "Analyze competitor ads and beat their hooks",
    badge: "منافسين",
    keywords: "منافس منافسين رادار تحليل تجسس competitor spy cracker",
    targetTab: "cracker",
  },
  {
    id: "tab-vault",
    arTitle: "خزنة حملاتي المحفوظة",
    enTitle: "Campaign Vault",
    arDesc: "كل حملاتك وسكريبتاتك المحفوظة في مكان واحد",
    enDesc: "All your saved campaigns and scripts",
    badge: "حملاتي",
    keywords: "حملاتي خزنة محفوظات مشاريعي vault saved",
    targetTab: "vault",
  },
  {
    id: "tab-pricing",
    arTitle: "الباقات وتفعيل VIP",
    enTitle: "Plans & VIP Activation",
    arDesc: "اشترك أو فعّل كود VIP الخاص بك",
    enDesc: "Upgrade plans or activate your VIP code",
    badge: "VIP",
    keywords: "باقات اشتراك سعر كود تفعيل vip pricing plans",
    targetTab: "pricing",
  },
];

export function WamdaCommandPalette30({
  open,
  isEn,
  onClose,
  onNavigate,
}: {
  open: boolean;
  isEn: boolean;
  onClose: () => void;
  onNavigate: (tab: WamdaMainTab, sub?: WamdaProLabTab, label?: string) => void;
}) {
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (!open) setQuery("");
  }, [open]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return PALETTE_ITEMS;
    return PALETTE_ITEMS.filter(
      (item) =>
        item.arTitle.toLowerCase().includes(q) ||
        item.enTitle.toLowerCase().includes(q) ||
        item.arDesc.toLowerCase().includes(q) ||
        item.keywords.toLowerCase().includes(q)
    );
  }, [query]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-end sm:items-center justify-center p-3"
      onClick={onClose}
    >
      <div
        dir={isEn ? "ltr" : "rtl"}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-3xl bg-[#0b0d15] border border-white/15 shadow-[0_28px_80px_-14px_rgba(0,0,0,0.98)] overflow-hidden wamda-sheet-enter"
      >
        <div className="p-3.5 border-b border-white/10 flex items-center gap-2.5">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            className="w-4 h-4 text-amber-300 shrink-0"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" strokeLinecap="round" />
          </svg>
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              isEn
                ? "Jump to any studio (Montage, Quran, Reels...)"
                : "ابحث للوصول الفوري (مونتاج، قرآن، ريلز، وايت بورد...)"
            }
            className="w-full bg-transparent text-sm text-white placeholder:text-white/40 outline-none border-none focus:shadow-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="px-2.5 py-1 rounded-xl bg-white/[0.07] text-[11px] font-bold text-white/70 hover:text-white wamda-press"
          >
            {isEn ? "Close" : "إغلاق"}
          </button>
        </div>

        <div className="px-3.5 py-2 flex items-center gap-1.5 overflow-x-auto wamda-no-scrollbar border-b border-white/[0.06]">
          {[
            { q: "مونتاج", label: isEn ? "Montage" : "مونتاج" },
            { q: "حلقات", label: isEn ? "Episodes" : "مصنع الحلقات" },
            { q: "قران", label: isEn ? "Quran" : "قرآن" },
            { q: "وايت بورد", label: isEn ? "Whiteboard" : "وايت بورد" },
            { q: "ريلز", label: isEn ? "Reels" : "ريلز منتج" },
            { q: "بوربوينت", label: isEn ? "Docs" : "دوكس" },
          ].map((chip) => (
            <button
              key={chip.q}
              type="button"
              onClick={() => {
                triggerHaptic("tap");
                setQuery(chip.q);
              }}
              className="shrink-0 px-2.5 py-1 rounded-full text-[11px] font-bold bg-white/[0.06] hover:bg-amber-400/20 text-white/80 hover:text-amber-200 border border-white/10 wamda-press"
            >
              {chip.label}
            </button>
          ))}
        </div>

        <div className="max-h-[58vh] overflow-y-auto p-2 space-y-1">
          {results.length === 0 ? (
            <div className="py-8 text-center text-xs text-white/45">
              {isEn ? "No matching studio found" : "مفيش استوديو بالاسم ده — جرب كلمة تانية"}
            </div>
          ) : (
            results.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  triggerHaptic("success");
                  onNavigate(
                    item.targetTab,
                    item.targetSub,
                    isEn ? item.enTitle : item.arTitle
                  );
                  onClose();
                }}
                className="w-full text-start px-3.5 py-2.5 rounded-2xl bg-white/[0.025] hover:bg-white/[0.08] border border-transparent hover:border-amber-400/30 flex items-center justify-between gap-3 wamda-press"
              >
                <div className="min-w-0">
                  <div className="text-xs font-extrabold text-white truncate">
                    {isEn ? item.enTitle : item.arTitle}
                  </div>
                  <div className="text-[11px] text-white/50 truncate mt-0.5">
                    {isEn ? item.enDesc : item.arDesc}
                  </div>
                </div>
                <span className="shrink-0 text-[10px] font-black px-2 py-0.5 rounded-lg bg-amber-400/15 text-amber-300 border border-amber-400/25">
                  {item.badge}
                </span>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

const THEME_CARDS: Array<{
  id: WamdaThemeId;
  ar: string;
  en: string;
  swatch: string;
  descAr: string;
}> = [
  {
    id: "gold",
    ar: "الذهبي الملكي",
    en: "Obsidian Gold",
    swatch: "from-amber-300 via-amber-500 to-purple-700",
    descAr: "فخامة داكنة + لمعة ذهبية",
  },
  {
    id: "violet",
    ar: "البنفسجي الكوني",
    en: "Cosmic Violet",
    swatch: "from-violet-400 via-purple-600 to-sky-500",
    descAr: "إضاءة نيون سينمائية",
  },
  {
    id: "emerald",
    ar: "الزمردي الهادئ",
    en: "Emerald Noor",
    swatch: "from-emerald-300 via-emerald-500 to-amber-500",
    descAr: "مريح للعين ومثالي للقرآن",
  },
  {
    id: "minimal",
    ar: "الأسود الصافي",
    en: "Pure Minimal",
    swatch: "from-zinc-200 via-zinc-500 to-zinc-900",
    descAr: "تركيز كامل بدون تشتيت",
  },
];

export function WamdaThemePickerSheet30({
  open,
  isEn,
  currentTheme,
  onSelectTheme,
  onClose,
}: {
  open: boolean;
  isEn: boolean;
  currentTheme: WamdaThemeId;
  onSelectTheme: (t: WamdaThemeId) => void;
  onClose: () => void;
}) {
  const [hapticsOn, setHapticsOn] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    try {
      setHapticsOn(localStorage.getItem("wamda_haptics_v3") !== "off");
      const rm = localStorage.getItem("wamda_reduced_motion_v3") === "true";
      setReducedMotion(rm);
      if (typeof document !== "undefined") {
        document.documentElement.dataset.reducedMotion = rm ? "true" : "false";
      }
    } catch {}
  }, [open]);

  if (!open) return null;

  const toggleHaptics = () => {
    const next = !hapticsOn;
    setHapticsOn(next);
    try {
      localStorage.setItem("wamda_haptics_v3", next ? "on" : "off");
    } catch {}
    if (next) triggerHaptic("success");
  };

  const toggleReducedMotion = () => {
    const next = !reducedMotion;
    setReducedMotion(next);
    try {
      localStorage.setItem("wamda_reduced_motion_v3", next ? "true" : "false");
    } catch {}
    if (typeof document !== "undefined") {
      document.documentElement.dataset.reducedMotion = next ? "true" : "false";
    }
    triggerHaptic("tap");
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-end sm:items-center justify-center p-3"
      onClick={onClose}
    >
      <div
        dir={isEn ? "ltr" : "rtl"}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-3xl bg-[#0b0d15] border border-white/15 shadow-[0_28px_80px_-14px_rgba(0,0,0,0.98)] p-4 space-y-4 wamda-sheet-enter"
      >
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-black text-white">
              {isEn ? "Wamda 3.0 Appearance" : "مظهر وإحساس ومضة 3.0"}
            </h3>
            <p className="text-[11px] text-white/50">
              {isEn ? "Pick your studio palette & feel" : "اختر ألوان الاستوديو وإعدادات السلاسة"}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-2.5 py-1 rounded-xl bg-white/[0.08] text-[11px] font-bold text-white/75 wamda-press"
          >
            {isEn ? "Done" : "تم"}
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {THEME_CARDS.map((card) => {
            const active = currentTheme === card.id;
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => {
                  triggerHaptic("success");
                  onSelectTheme(card.id);
                }}
                className={`p-3 rounded-2xl border text-start wamda-press ${
                  active
                    ? "bg-white/[0.09] border-amber-400/55 shadow-[0_0_24px_-10px_rgba(245,158,11,0.55)]"
                    : "bg-white/[0.03] border-white/10 hover:bg-white/[0.06]"
                }`}
              >
                <div className={`h-7 w-full rounded-xl bg-gradient-to-r ${card.swatch} mb-2`} />
                <div className="flex items-center justify-between gap-1">
                  <span className="text-xs font-black text-white">
                    {isEn ? card.en : card.ar}
                  </span>
                  {active && (
                    <span className="text-[10px] font-black text-amber-300">✓</span>
                  )}
                </div>
                <p className="text-[10px] text-white/45 mt-0.5">{card.descAr}</p>
              </button>
            );
          })}
        </div>

        <div className="space-y-2 pt-1 border-t border-white/10">
          <button
            type="button"
            onClick={toggleHaptics}
            className="w-full px-3.5 py-2.5 rounded-2xl bg-white/[0.04] border border-white/10 flex items-center justify-between wamda-press"
          >
            <div className="text-start">
              <div className="text-xs font-extrabold text-white">
                {isEn ? "Tactile Haptic Feedback" : "الاهتزاز اللمسي الذكي (Haptics)"}
              </div>
              <div className="text-[10.5px] text-white/45">
                {isEn ? "Subtle vibration on studio actions" : "إحساس لمسي ناعم مع الأزرار على الموبايل"}
              </div>
            </div>
            <span
              className={`px-2.5 py-1 rounded-full text-[10px] font-black ${
                hapticsOn
                  ? "bg-emerald-500/20 text-emerald-300 border border-emerald-400/30"
                  : "bg-white/10 text-white/50"
              }`}
            >
              {hapticsOn ? (isEn ? "ON" : "مفعّل") : isEn ? "OFF" : "متوقف"}
            </span>
          </button>

          <button
            type="button"
            onClick={toggleReducedMotion}
            className="w-full px-3.5 py-2.5 rounded-2xl bg-white/[0.04] border border-white/10 flex items-center justify-between wamda-press"
          >
            <div className="text-start">
              <div className="text-xs font-extrabold text-white">
                {isEn ? "Battery-Saver Motion" : "وضع توفير البطارية والسلاسة الفائقة"}
              </div>
              <div className="text-[10.5px] text-white/45">
                {isEn ? "Reduce decorative animations" : "تقليل الحركات الزائدة لأقصى سرعة"}
              </div>
            </div>
            <span
              className={`px-2.5 py-1 rounded-full text-[10px] font-black ${
                reducedMotion
                  ? "bg-amber-400/20 text-amber-300 border border-amber-400/35"
                  : "bg-white/10 text-white/50"
              }`}
            >
              {reducedMotion ? (isEn ? "ON" : "مفعّل") : isEn ? "OFF" : "عادي"}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
