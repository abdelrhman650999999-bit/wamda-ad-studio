"use client";
import React from "react";
import { savePendingStudioScript } from "../lib/brandBrain";

type QuickPathKey = "autopilot" | "whiteboard" | "scriptmotion" | "productad";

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
  const launchTemplate = (target: QuickPathKey, script: string) => {
    if (script) {
      savePendingStudioScript(script, target === "whiteboard" ? "whiteboard" : "motion", "@WamdaWai");
    }
    onSelectPath(target);
  };

  return (
    <div className="rounded-3xl bg-gradient-to-br from-indigo-950/75 via-slate-900/90 to-fuchsia-950/65 border border-fuchsia-400/30 p-3.5 space-y-3 shadow-2xl">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-black text-white flex items-center gap-1.5">
            <span>⚡</span>
            <span>{isEn ? "Quick-Start Studio Hub" : "ابدأ مشروعك في ثواني"}</span>
          </h2>
          <p className="text-[10px] text-white/65">
            {isEn
              ? "Pick one clear path or launch a 1-tap pro template"
              : "اختار المسار اللي عايزه أو شغّل قالب جاهز بضغطة واحدة"}
          </p>
        </div>
        {!isPro && (
          <button
            type="button"
            onClick={onOpenPricing}
            className="shrink-0 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-500 px-2.5 py-1.5 text-[10px] font-black text-slate-950 shadow-lg active:scale-95"
          >
            {isEn ? "👑 Remove Watermark" : "👑 شيل العلامة المائية"}
          </button>
        )}
      </div>

      {/* 4 Big Clear Executive Paths */}
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => onSelectPath("autopilot")}
          className={`text-right rounded-2xl p-2.5 border transition active:scale-[0.98] ${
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
          onClick={() => onSelectPath("whiteboard")}
          className={`text-right rounded-2xl p-2.5 border transition active:scale-[0.98] ${
            activeTab === "whiteboard"
              ? "bg-gradient-to-br from-amber-500/35 to-orange-500/25 border-amber-400/70"
              : "bg-white/[0.04] border-white/12 hover:bg-white/[0.08]"
          }`}
        >
          <div className="text-base">🖍️</div>
          <div className="text-[11px] font-black text-white mt-0.5">
            {isEn ? "Whiteboard Master" : "أنيميشن سبورة V58"}
          </div>
          <div className="text-[9px] text-white/65">
            {isEn ? "6 layouts + AI sketches + Voice" : "6 قوالب + رسم AI + صوت بشري"}
          </div>
        </button>

        <button
          type="button"
          onClick={() => onSelectPath("scriptmotion")}
          className={`text-right rounded-2xl p-2.5 border transition active:scale-[0.98] ${
            activeTab === "scriptmotion"
              ? "bg-gradient-to-br from-sky-500/35 to-indigo-500/25 border-sky-400/70"
              : "bg-white/[0.04] border-white/12 hover:bg-white/[0.08]"
          }`}
        >
          <div className="text-base">🎬</div>
          <div className="text-[11px] font-black text-white mt-0.5">
            {isEn ? "Cinema Motion Pro" : "موشن سينمائي PRO"}
          </div>
          <div className="text-[9px] text-white/65">
            {isEn ? "Kurzgesagt 3D + Viral Captions" : "ستايل الدحيح + كابشن فيروسي"}
          </div>
        </button>

        <button
          type="button"
          onClick={() => onSelectPath("productad")}
          className={`text-right rounded-2xl p-2.5 border transition active:scale-[0.98] ${
            activeTab === "productad"
              ? "bg-gradient-to-br from-emerald-500/35 to-teal-500/25 border-emerald-400/70"
              : "bg-emerald-500/10 border-emerald-400/30 hover:bg-emerald-500/20"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-base">🛍️</span>
            <span className="rounded-full bg-emerald-400 px-1.5 py-0.5 text-[8px] font-black text-slate-950">
              {isEn ? "NEW" : "جديد للتجار"}
            </span>
          </div>
          <div className="text-[11px] font-black text-white mt-0.5">
            {isEn ? "1-Tap Product Ad Reel" : "إعلان ريلز لمنتجك"}
          </div>
          <div className="text-[9px] text-emerald-200/80">
            {isEn ? "Photo + Price → Ready Sales Video" : "صورة + سعر → فيديو بيع جاهز"}
          </div>
        </button>
      </div>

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
          className="rounded-full bg-white/[0.06] border border-white/15 px-2.5 py-1 text-[10px] font-bold text-amber-200 hover:bg-white/10"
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
          className="rounded-full bg-white/[0.06] border border-white/15 px-2.5 py-1 text-[10px] font-bold text-sky-200 hover:bg-white/10"
        >
          🎬 قالب: موشن 3 نصائح سريعة
        </button>
        <button
          type="button"
          onClick={() => onSelectPath("productad")}
          className="rounded-full bg-emerald-500/15 border border-emerald-400/35 px-2.5 py-1 text-[10px] font-bold text-emerald-200 hover:bg-emerald-500/25"
        >
          🛍️ قالب: إعلان خصم 30% للتجار
        </button>
      </div>
    </div>
  );
}
