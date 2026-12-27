"use client";
import React, { useState, useEffect } from "react";
import {
  IconSparkles,
  IconFilm,
  IconClapper,
  IconPenBoard,
  IconImageCover,
  IconScript,
  IconTvPlay,
  IconBolt,
  IconPortrait,
  IconCube3D,
  IconMegaphone,
  IconBookOpen,
  IconPresentation,
  IconCrown,
  IconTarget,
  IconCheck,
} from "./WamdaIcons";

type ProStudioId =
  | "autopilot"
  | "montage"
  | "motion"
  | "whiteboard"
  | "videocover"
  | "scriptmotion"
  | "longvideo"
  | "titan"
  | "portrait"
  | "product"
  | "productad"
  | "quran"
  | "docssuite";

const STUDIO_CARDS: Array<{
  id: ProStudioId;
  ar: string;
  en: string;
  subAr: string;
  subEn: string;
  accent: string;
  Icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: "montage", ar: "المونتاج السينمائي", en: "Cinema Montage", subAr: "تقطيع ذكي + إطار أمان تيك توك", subEn: "AI AutoCut + Safe Zone", accent: "from-amber-400/20 to-orange-500/5 border-amber-400/35", Icon: IconFilm },
  { id: "autopilot", ar: "مصنع الحلقات", en: "Episode Factory", subAr: "سكربت + عناوين + غلاف بضغطة", subEn: "1-Click Full Episode Kit", accent: "from-emerald-400/20 to-teal-500/5 border-emerald-400/35", Icon: IconClapper },
  { id: "motion", ar: "موشن جرافيك", en: "Motion Graphics", subAr: "فيديوهات إعلانية متحركة فخمة", subEn: "Kinetic Ad Motion", accent: "from-cyan-400/20 to-sky-500/5 border-cyan-400/35", Icon: IconBolt },
  { id: "whiteboard", ar: "أنيميشن بورد", en: "Whiteboard", subAr: "رسم يدوي احترافي للشرح", subEn: "Hand-Drawn Explainers", accent: "from-violet-400/20 to-indigo-500/5 border-violet-400/35", Icon: IconPenBoard },
  { id: "productad", ar: "ريلز المنتجات", en: "Product Reels", subAr: "إعلانات بيعية سريعة 9:16", subEn: "High-Converting 9:16", accent: "from-rose-400/20 to-pink-500/5 border-rose-400/35", Icon: IconMegaphone },
  { id: "quran", ar: "القرآن الكريم", en: "Holy Quran", subAr: "تلاوات نقية بدون موسيقى", subEn: "Pure Recitation Videos", accent: "from-emerald-400/25 to-emerald-900/10 border-emerald-400/40", Icon: IconBookOpen },
  { id: "videocover", ar: "غلاف وعنوان", en: "Viral Cover", subAr: "أغلفة يوتيوب وريلز عالية النقر", subEn: "High-CTR Thumbnails", accent: "from-amber-300/20 to-yellow-500/5 border-amber-300/35", Icon: IconImageCover },
  { id: "scriptmotion", ar: "اسكربت ← موشن", en: "Script to Motion", subAr: "حوّل كلامك لمشاهد سينمائية", subEn: "Text to Animated Scenes", accent: "from-sky-400/20 to-blue-500/5 border-sky-400/35", Icon: IconScript },
  { id: "portrait", ar: "صور ملكية AI", en: "Royal Portraits", subAr: "إضاءة DSLR وعزل فخم", subEn: "Studio DSLR Retouch", accent: "from-amber-400/20 to-amber-900/10 border-amber-400/35", Icon: IconPortrait },
  { id: "product", ar: "منتجات 3D", en: "3D Product", subAr: "تصوير منتجات على رخام فاخر", subEn: "Luxury 3D Pedestals", accent: "from-cyan-400/20 to-teal-900/10 border-cyan-400/35", Icon: IconCube3D },
  { id: "longvideo", ar: "فيديو طويل", en: "Long YouTube", subAr: "حلقات يوتيوب كاملة 16:9", subEn: "16:9 Chapter Videos", accent: "from-indigo-400/20 to-slate-900/10 border-indigo-400/35", Icon: IconTvPlay },
  { id: "docssuite", ar: "عروض ومذكرات", en: "Docs & Slides", subAr: "بوربوينت وPDF واختبارات", subEn: "Decks, PDFs & Quizzes", accent: "from-violet-400/20 to-purple-900/10 border-violet-400/35", Icon: IconPresentation },
  { id: "titan", ar: "أدوات خارقة 4×1", en: "Titan 4-in-1", subAr: "خطة حملة + جمهور + إعلانات", subEn: "Full Campaign Engine", accent: "from-amber-400/20 to-rose-900/10 border-amber-400/35", Icon: IconTarget },
];

const DAILY_SPARKS = [
  { tag: "ترند مبيعات", product: "براند ملابس شبابي أوفرسايز", offer: "قطعتين + الثالثة هدية + معاينة قبل الدفع" },
  { tag: "ترند مطاعم", product: "بوكس برجر وشاورما عائلي", offer: "توصيل مجاني في 30 دقيقة + صوصات هدية" },
  { tag: "ترند كورسات", product: "كورس إنجليزي للمحادثة في 30 يوم", offer: "أول حصة مجاناً + متابعة يومية على واتساب" },
  { tag: "ترند عطور", product: "عطر شرقي فخم ثبات 24 ساعة", offer: "خصم 40% + عينة مجانية للتجربة قبل الفتح" },
];

function getRank(xp: number, isEn: boolean) {
  if (xp >= 500) return isEn ? "Ad Empire Legend" : "إمبراطور الإعلانات";
  if (xp >= 250) return isEn ? "Cinema Director" : "مخرج سينمائي محترف";
  if (xp >= 100) return isEn ? "Viral Creator" : "صانع محتوى فايرال";
  return isEn ? "Rising Creator" : "مبدع صاعد";
}

export default function WamdaGenesis20({
  isEn,
  vaultCount,
  onLaunchStudio,
  onApplySpark,
  focusMode,
  onToggleFocusMode,
}: {
  isEn: boolean;
  vaultCount: number;
  onLaunchStudio: (id: ProStudioId) => void;
  onApplySpark: (product: string, offer: string) => void;
  focusMode: boolean;
  onToggleFocusMode: () => void;
}) {
  const [streak, setStreak] = useState(1);
  const [xp, setXp] = useState(40);
  const [appliedIdx, setAppliedIdx] = useState<number | null>(null);

  useEffect(() => {
    try {
      const today = new Date().toISOString().slice(0, 10);
      const lastDay = localStorage.getItem("wamda_g2_last_day");
      let curStreak = Number(localStorage.getItem("wamda_g2_streak") || "1");
      if (lastDay && lastDay !== today) {
        curStreak += 1;
        localStorage.setItem("wamda_g2_streak", String(curStreak));
      }
      localStorage.setItem("wamda_g2_last_day", today);
      setStreak(Math.max(1, curStreak));
      const baseXp = Number(localStorage.getItem("wamda_g2_xp") || "40");
      setXp(Math.max(baseXp, 40 + vaultCount * 25));
    } catch {}
  }, [vaultCount]);

  const addXp = (pts: number) => {
    setXp((prev) => {
      const next = prev + pts;
      try {
        localStorage.setItem("wamda_g2_xp", String(next));
      } catch {}
      return next;
    });
  };

  const level = Math.floor(xp / 100) + 1;
  const levelProgress = xp % 100;

  return (
    <div className="space-y-3.5 wamda-genesis-enter">
      {/* 1) GENESIS 2.0 CREATOR STREAK & LEVEL HERO CARD */}
      <div className="rounded-[26px] bg-gradient-to-br from-white/[0.06] via-[#090b12]/95 to-amber-500/[0.09] border border-white/[0.11] p-4 space-y-3.5 shadow-[0_20px_56px_-24px_rgba(0,0,0,0.95)]">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-amber-300 via-amber-400 to-orange-500 text-slate-950 font-black text-sm flex items-center justify-center shadow-lg shrink-0">
              L{level}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-black text-white truncate">{getRank(xp, isEn)}</span>
                <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-amber-400/15 border border-amber-400/35 text-amber-300 shrink-0">
                  {streak} {isEn ? "Day Streak" : "يوم متواصل"}
                </span>
              </div>
              <p className="text-[10px] text-white/55 mt-0.5">
                {xp} XP • {isEn ? "Zero-Music Flagship Engine 2.0" : "محرك ومضة 2.0 الفائق • بدون موسيقى"}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onToggleFocusMode}
            className={`px-3 py-1.5 rounded-xl text-[10px] font-black border transition active:scale-95 shrink-0 ${
              focusMode
                ? "bg-emerald-400/15 border-emerald-400/40 text-emerald-300"
                : "bg-white/[0.05] border-white/12 text-white/70"
            }`}
          >
            {focusMode
              ? isEn ? "Zen Mode: ON" : "وضع التركيز: شغال"
              : isEn ? "Zen Mode: OFF" : "وضع التركيز: مغلق"}
          </button>
        </div>

        {/* Sleek XP Progress Bar */}
        <div className="space-y-1">
          <div className="h-1.5 rounded-full bg-white/[0.07] overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-amber-300 via-amber-400 to-emerald-400 transition-all duration-500"
              style={{ width: `${Math.max(12, levelProgress)}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-[10px] text-white/45 font-bold">
            <span>{isEn ? `Level ${level}` : `المستوى ${level}`}</span>
            <span>{100 - levelProgress} XP {isEn ? "to next rank" : "للترقية القادمة"}</span>
          </div>
        </div>
      </div>

      {/* 2) NETFLIX / CAPCUT HORIZONTAL SWIPEABLE STUDIO CAROUSEL */}
      <div className="space-y-2">
        <div className="flex items-center justify-between px-1">
          <p className="text-xs font-black text-white flex items-center gap-1.5">
            <IconSparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>{isEn ? "Swipe Pro Studios (13)" : "اسحب واختار الاستوديو (13 استوديو)"}</span>
          </p>
          <span className="text-[10px] text-amber-300/80 font-bold">
            {isEn ? "1-Tap Launch" : "تشغيل فوري ←"}
          </span>
        </div>

        <div className="flex gap-2.5 overflow-x-auto pb-1.5 snap-x snap-mandatory wamda-no-scrollbar">
          {STUDIO_CARDS.map((card) => {
            const IconComp = card.Icon;
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => {
                  addXp(15);
                  onLaunchStudio(card.id);
                }}
                className={`snap-start shrink-0 w-[148px] text-right rounded-3xl bg-gradient-to-br ${card.accent} border p-3.5 space-y-2.5 transition active:scale-95 hover:brightness-110 shadow-lg`}
              >
                <div className="w-9 h-9 rounded-2xl bg-black/55 border border-white/15 flex items-center justify-center text-amber-300">
                  <IconComp className="w-4 h-4" />
                </div>
                <div className="space-y-0.5">
                  <p className="text-xs font-black text-white truncate">{isEn ? card.en : card.ar}</p>
                  <p className="text-[10px] text-white/60 line-clamp-2 leading-snug">
                    {isEn ? card.subEn : card.subAr}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 3) TRENDING TODAY 1-TAP VIRAL SPARKS */}
      <div className="rounded-[24px] bg-white/[0.025] border border-white/[0.08] p-3.5 space-y-2.5">
        <div className="flex items-center justify-between">
          <p className="text-xs font-black text-white flex items-center gap-1.5">
            <IconCrown className="w-3.5 h-3.5 text-amber-300" />
            <span>{isEn ? "Trending Viral Sparks — Tap to Auto-Fill" : "أفكار إعلانات ترند اليوم — اضغط للتعبئة الفورية"}</span>
          </p>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {DAILY_SPARKS.map((sp, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => {
                addXp(20);
                onApplySpark(sp.product, sp.offer);
                setAppliedIdx(idx);
                setTimeout(() => setAppliedIdx(null), 1600);
              }}
              className="text-right rounded-2xl bg-black/50 hover:bg-white/[0.06] border border-white/[0.08] hover:border-amber-400/40 p-2.5 space-y-1 transition active:scale-[0.97]"
            >
              <div className="flex items-center justify-between gap-1">
                <span className="text-[9px] font-black px-2 py-0.5 rounded-full bg-amber-400/15 text-amber-300">
                  {sp.tag}
                </span>
                {appliedIdx === idx && <IconCheck className="w-3.5 h-3.5 text-emerald-400" />}
              </div>
              <p className="text-[11px] font-black text-white truncate">{sp.product}</p>
              <p className="text-[10px] text-white/55 truncate">{sp.offer}</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
