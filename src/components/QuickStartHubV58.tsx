"use client";
import React, { useState, useEffect } from "react";
import { savePendingStudioScript } from "../lib/brandBrain";
import { loadBrandKitV71, saveBrandKitV71 } from "../lib/brandKitV71";
import dynamic from "next/dynamic";
const WeeklyBatchFactoryV73 = dynamic(() => import("./WeeklyBatchFactoryV73"), { ssr: false });
const CreatorEmpireSuiteV74 = dynamic(() => import("./CreatorEmpireSuiteV74"), { ssr: false });
const GrowthEmpireHubV91 = dynamic(() => import("./GrowthEmpireHubV91"), { ssr: false });

type QuickPathKey = "autopilot" | "whiteboard" | "scriptmotion" | "montage" | "productad" | "docssuite" | "quran";

type Props = {
  isEn: boolean;
  isPro: boolean;
  activeTab: string;
  onSelectPath: (tab: QuickPathKey) => void;
  onOpenPricing: () => void;
};

export default function QuickStartHubV58({
  isEn,
  isPro,
  activeTab,
  onSelectPath,
  onOpenPricing,
}: Props) {
  const [channelHandle, setChannelHandle] = useState("@WamdaWai");
  const [savedToast, setSavedToast] = useState(false);

  useEffect(() => {
    const kit = loadBrandKitV71();
    setChannelHandle(kit.channelHandle);
  }, []);

  const handleSaveBrand = () => {
    const clean = channelHandle.trim() || "@WamdaWai";
    saveBrandKitV71({ channelHandle: clean });
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 1800);
  };

  const launchTemplate = (target: QuickPathKey, script: string) => {
    const cleanHandle = channelHandle.trim() || "@WamdaWai";
    if (script) {
      savePendingStudioScript(script, target === "whiteboard" ? "whiteboard" : "motion", cleanHandle);
    }
    onSelectPath(target);
  };

  return (
    <div className="rounded-3xl bg-gradient-to-br from-indigo-950/80 via-slate-900/95 to-fuchsia-950/70 border border-fuchsia-400/35 p-3.5 space-y-3 shadow-2xl titan-border-glow">
      {/* V71 Live Engine Status + Header */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-[9px] font-black text-emerald-200 mb-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 live-dot-v71" />
            <span>
              {isEn
                ? "V95 BEYOND CAPCUT & PREMIERE PRO • 3D Cinema AI + Holy Quran • Zero Music"
                : "إصدار V95 المخرج السينمائي الخارق (مخرج ذكي بضغطة + إطار Blur-BG + شريط إخباري وبطاقة تليفزيونية + 80+ مؤثر بدون موسيقى) (16 VFX + 12 كتابة + 14 SFX + 12 LUT + 14 ستيكر + 6 فلاتر صوت استوديو — بدون موسيقى) (بروفايل القناة + مصنع 5 ريلز + صور مصغّرة HD + دعوة + واتساب أدمن) (تحميل فوري للموبايل + استوديو الأنيميشن السينمائي AI + القرآن الكريم + حماية متطورة) • بدون موسيقى"}
            </span>
          </div>
          <h2 className="text-sm font-black text-white flex items-center gap-1.5">
            <span>⚡</span>
            <span>{isEn ? "Global Executive Studio Hub" : "مركز التحكم العالمي السريع"}</span>
          </h2>
        </div>
        {!isPro && (
          <button
            type="button"
            onClick={onOpenPricing}
            className="shrink-0 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-500 px-2.5 py-1.5 text-[10px] font-black text-slate-950 shadow-lg active:scale-95 pro-sheen"
          >
            {isEn ? "👑 Remove Watermark" : "👑 شيل العلامة المائية"}
          </button>
        )}
      </div>

      {/* V71 1-Tap Brand Handle Sync Bar */}
      <div className="flex items-center gap-1.5 rounded-2xl bg-black/40 border border-white/10 px-2.5 py-1.5">
        <span className="text-[10px] font-black text-amber-300 shrink-0">
          🏷️ {isEn ? "Channel:" : "قناتك:"}
        </span>
        <input
          type="text"
          value={channelHandle}
          onChange={(e) => setChannelHandle(e.target.value)}
          placeholder="@WamdaWai"
          className="flex-1 bg-transparent text-[11px] font-bold text-white outline-none min-w-0"
        />
        <button
          type="button"
          onClick={handleSaveBrand}
          className="px-2.5 py-1 rounded-xl bg-amber-400/20 border border-amber-400/40 text-[10px] font-black text-amber-200 active:scale-95 shrink-0"
        >
          {savedToast ? (isEn ? "✅ Saved" : "✅ تم الحفظ") : isEn ? "Save Brand" : "حفظ الهوية"}
        </button>
      </div>

      {/* V77 Crown Jewel: Holy Quran Luxury Cinema Studio (100% Verified Uthmani • Zero Music) */}
      <button
        type="button"
        onClick={() => onSelectPath("quran")}
        className={`w-full text-right rounded-2xl p-3 border transition active:scale-[0.98] flex items-center justify-between gap-3 ${
          activeTab === "quran"
            ? "bg-gradient-to-r from-emerald-800/80 via-teal-900/80 to-amber-700/60 border-amber-400 shadow-lg"
            : "bg-gradient-to-r from-emerald-950/90 via-slate-900/90 to-amber-950/70 border-amber-400/50 hover:border-amber-300"
        }`}
      >
        <div className="flex items-center gap-2.5">
          <span className="text-2xl">📖</span>
          <div>
            <div className="text-xs font-black text-white flex items-center gap-1.5">
              <span>{isEn ? "Holy Quran Luxury Video Studio" : "استوديو فيديوهات القرآن الكريم الفاخر"}</span>
              <span className="rounded-full bg-emerald-400 px-1.5 py-0.5 text-[8px] font-black text-slate-950">
                {isEn ? "100% VERIFIED" : "موثّق 100%"}
              </span>
            </div>
            <div className="text-[10px] text-amber-200/85">
              {isEn ? "100+ Top Qaris • All 114 Surahs & Clips • Animated Backdrops & 5 Calligraphy Styles" : "أفضل +100 قارئ (حسن صالح، هزاع، السيد سعيد، المنشاوي) • 114 سورة كاملة ومقاطع • خلفيات متحركة و5 طرق كتابة"}
            </div>
          </div>
        </div>
        <span className="shrink-0 rounded-xl bg-amber-400 px-2.5 py-1.5 text-[10px] font-black text-slate-950">
          {isEn ? "Open →" : "افتح القسم ←"}
        </span>
      </button>

      {/* 6 Big Clear Executive Studio Paths (Including Flagship 1-Tap AI Montage!) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
        <button
          type="button"
          onClick={() => onSelectPath("montage")}
          className={`text-right rounded-2xl p-2.5 border transition active:scale-[0.97] ${
            activeTab === "montage"
              ? "bg-gradient-to-br from-rose-600/40 to-amber-500/30 border-amber-400"
              : "bg-gradient-to-br from-rose-500/15 to-amber-500/10 border-rose-400/35 hover:border-amber-400/60"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-base">🎞️</span>
            <span className="rounded-full bg-amber-400 px-1.5 py-0.5 text-[8px] font-black text-slate-950">
              V86 PRO+
            </span>
          </div>
          <div className="text-[11px] font-black text-white mt-0.5">
            {isEn ? "1-Tap Auto Montage" : "مونتاج ذكي بضغطة"}
          </div>
          <div className="text-[9px] text-amber-200/85">
            {isEn ? "Zoom In/Out + Captions + SFX" : "زووم + كابشن + ألوان + صوتيات"}
          </div>
        </button>

        <button
          type="button"
          onClick={() => onSelectPath("whiteboard")}
          className={`text-right rounded-2xl p-2.5 border transition active:scale-[0.97] ${
            activeTab === "whiteboard"
              ? "bg-gradient-to-br from-amber-500/35 to-orange-500/25 border-amber-400/70"
              : "bg-white/[0.04] border-white/12 hover:bg-white/[0.08]"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-base">🖍️</span>
            <span className="rounded-full bg-amber-400/25 border border-amber-400/50 px-1.5 py-0.5 text-[8px] font-black text-amber-200">
              V87 عملاق
            </span>
          </div>
          <div className="text-[11px] font-black text-white mt-0.5">
            {isEn ? "Whiteboard Pro" : "أنيميشن يد وسبورة"}
          </div>
          <div className="text-[9px] text-white/65">
            {isEn ? "Real Hand + Ink AI + Human Voice" : "يد بترسم + حبر AI + صوت بشري"}
          </div>
        </button>

        <button
          type="button"
          onClick={() => onSelectPath("scriptmotion")}
          className={`text-right rounded-2xl p-2.5 border transition active:scale-[0.97] ${
            activeTab === "scriptmotion"
              ? "bg-gradient-to-br from-sky-500/35 to-indigo-500/25 border-sky-400/70"
              : "bg-white/[0.04] border-white/12 hover:bg-white/[0.08]"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-base">🎬</span>
            <span className="rounded-full bg-fuchsia-400/25 border border-fuchsia-300/50 px-1.5 py-0.5 text-[8px] font-black text-fuchsia-200">
              V88 AI جديد كلياً
            </span>
          </div>
          <div className="text-[11px] font-black text-white mt-0.5">
            {isEn ? "Animation Empire V87" : "استوديو الأنيميشن AI V88"}
          </div>
          <div className="text-[9px] text-white/65">
            {isEn ? "Pixar • Kurzgesagt • 8 2.5D Worlds" : "رسم AI 3D لكل جملة + صوت + مؤثرات"}
          </div>
        </button>

        <button
          type="button"
          onClick={() => onSelectPath("autopilot")}
          className={`text-right rounded-2xl p-2.5 border transition active:scale-[0.97] ${
            activeTab === "autopilot"
              ? "bg-gradient-to-br from-fuchsia-600/35 to-amber-500/25 border-amber-400/70"
              : "bg-white/[0.04] border-white/12 hover:bg-white/[0.08]"
          }`}
        >
          <div className="text-base">🚀</div>
          <div className="text-[11px] font-black text-white mt-0.5">
            {isEn ? "Full Episode Factory" : "مصنع الحلقات الكامل"}
          </div>
          <div className="text-[9px] text-white/65">
            {isEn ? "Idea → Script + Cover + Video" : "فكرة → سكريبت + عناوين + غلاف"}
          </div>
        </button>

        <button
          type="button"
          onClick={() => onSelectPath("productad")}
          className={`text-right rounded-2xl p-2.5 border transition active:scale-[0.97] ${
            activeTab === "productad"
              ? "bg-gradient-to-br from-emerald-500/35 to-teal-500/25 border-emerald-400/70"
              : "bg-emerald-500/10 border-emerald-400/30 hover:bg-emerald-500/20"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-base">🛍️</span>
            <span className="rounded-full bg-emerald-400 px-1.5 py-0.5 text-[8px] font-black text-slate-950">
              {isEn ? "SALES" : "للتجار"}
            </span>
          </div>
          <div className="text-[11px] font-black text-white mt-0.5">
            {isEn ? "1-Tap Product Ad" : "إعلان ريلز لمنتجك"}
          </div>
          <div className="text-[9px] text-emerald-200/80">
            {isEn ? "Photo + Price → Ready Sales Video" : "صورة + سعر → فيديو بيع جاهز"}
          </div>
        </button>

        <button
          type="button"
          onClick={() => onSelectPath("docssuite")}
          className={`text-right rounded-2xl p-2.5 border transition active:scale-[0.97] ${
            activeTab === "docssuite"
              ? "bg-gradient-to-br from-indigo-600/40 to-amber-500/30 border-amber-400"
              : "bg-indigo-900/30 border-indigo-400/35 hover:border-amber-400/60"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-base">📚</span>
            <span className="rounded-full bg-amber-400 px-1.5 py-0.5 text-[8px] font-black text-slate-950">
              PPTX/PDF
            </span>
          </div>
          <div className="text-[11px] font-black text-white mt-0.5">
            {isEn ? "Slides • PDF • Exams" : "بوربوينت • PDF • امتحانات"}
          </div>
          <div className="text-[9px] text-indigo-200/85">
            {isEn ? "4K Decks, A4 PDFs & Auto-Grader" : "عروض 4K وبودكاست وخرائط ذهنية"}
          </div>
        </button>
      </div>

      {/* V73 Feature #3: 7-Day Viral Batch Factory */}
      <WeeklyBatchFactoryV73
        isEn={isEn}
        channelHandle={channelHandle}
        onOpenWhiteboard={() => onSelectPath("whiteboard")}
        onOpenMotion={() => onSelectPath("scriptmotion")}
      />

      {/* V74 Creator Empire Suite (5 Pro Tools: Carousel ZIP, Thumbnails, Hook Doctor, 1-to-5, Quote Cards) */}
      <CreatorEmpireSuiteV74
        isEn={isEn}
        channelHandle={channelHandle}
        onOpenWhiteboard={() => onSelectPath("whiteboard")}
        onOpenMotion={() => onSelectPath("scriptmotion")}
      />

      {/* 3 Instant 1-Tap Pro Templates */}
      <div className="flex flex-wrap gap-1.5 pt-0.5">
        <button
          type="button"
          onClick={() =>
            launchTemplate(
              "whiteboard",
              "هل تعلم إن أكبر سبب للتسويف مش الكسل، لكن الخوف من البداية؟ قاعدة الـ 5 دقايق بتخدع عقلك: قول لنفسك هشتغل 5 دقايق بس، وبمجرد ما تبدأ الدوبامين بيتحرك وتكمل الساعة كلها بسهولة!"
            )
          }
          className="rounded-full bg-white/[0.06] border border-white/15 px-2.5 py-1 text-[10px] font-bold text-amber-200 hover:bg-white/10 active:scale-95"
        >
          ⚡ قالب: ريلز تطوير ذات جاهز
        </button>
        <button
          type="button"
          onClick={() =>
            launchTemplate(
              "scriptmotion",
              "3 عادات صباحية بسيطة بتضاعف تركيزك طول اليوم: أولاً ابعد الموبايل أول 30 دقيقة، ثانياً اشرب كوباية مية قبل القهوة، ثالثاً اكتب أهم مهمة واحدة بس لازم تخلصها النهاردة."
            )
          }
          className="rounded-full bg-white/[0.06] border border-white/15 px-2.5 py-1 text-[10px] font-bold text-sky-200 hover:bg-white/10 active:scale-95"
        >
          🎬 قالب: موشن 3 نصائح سريعة
        </button>
        <button
          type="button"
          onClick={() => onSelectPath("montage")}
          className="rounded-full bg-rose-500/15 border border-rose-400/35 px-2.5 py-1 text-[10px] font-bold text-rose-200 hover:bg-rose-500/25 active:scale-95"
        >
          🎞️ قالب: مونتاج ذكي بضغطة واحدة
        </button>
        <a
          href="https://wa.me/?text=%D8%AC%D8%B1%D9%91%D8%A8%20%D8%AA%D8%B7%D8%A8%D9%8A%D9%82%20%D9%88%D9%85%D8%B6%D8%A9%20%D8%B3%D8%AA%D9%88%D8%AF%D9%8A%D9%88%20PRO%20%F0%9F%9A%80%20%D8%A8%D9%8A%D8%B9%D9%85%D9%84%20%D9%85%D9%88%D9%86%D8%AA%D8%A7%D8%AC%20%D8%B0%D9%83%D9%8A%20%D8%A8%D8%B6%D8%BA%D8%B7%D8%A9%20%D9%88%D8%A7%D8%AD%D8%AF%D8%A9%20%D9%88%D8%A3%D9%86%D9%8A%D9%85%D9%8A%D8%B4%D9%86%20%D9%88%D8%A8%D9%88%D8%B1%D8%A8%D9%88%D9%8A%D9%86%D8%AA%20%D9%88%D8%A8%D9%88%D8%AF%D9%83%D8%A7%D8%B3%D8%AA%20%D8%A8%D8%AF%D9%88%D9%86%20%D9%85%D9%88%D8%B3%D9%8A%D9%82%D9%89%3A%20https%3A%2F%2Fwamda-ad-studio.vercel.app"
          target="_blank"
          rel="noreferrer"
          className="rounded-full bg-emerald-500/20 border border-emerald-400/50 px-2.5 py-1 text-[10px] font-black text-emerald-200"
        >
          🎁 شارك التطبيق على واتساب
        </a>
      </div>
    
      <GrowthEmpireHubV91 isEn={isEn} onSendScriptToAnim={(sc, h) => launchTemplate("scriptmotion", sc)} />
    </div>
  );
}