"use client";
import React, { useState, useMemo } from "react";
import { triggerHaptic } from "./WamdaDesignSystem30";

export type TitanMode30 = "captions" | "podcast" | "carousel" | "factory";

export default function TitanCampaignPro30({
  isEn,
  activeMode,
  onSwitchMode,
  onLoadPodcastPreset,
}: {
  isEn: boolean;
  activeMode: TitanMode30;
  onSwitchMode: (m: TitanMode30) => void;
  onLoadPodcastPreset: (data: {
    topic: string;
    offer: string;
    host: string;
    guest: string;
  }) => void;
}) {
  const [showCalc, setShowCalc] = useState(false);
  const [dailyBudget, setDailyBudget] = useState(500);
  const [unitPrice, setUnitPrice] = useState(600);

  const est = useMemo(() => {
    const estReach = Math.round(dailyBudget * 18);
    const estClicks = Math.max(10, Math.round(dailyBudget * 0.45));
    const breakEvenOrders = Math.max(1, Math.ceil(dailyBudget / Math.max(1, unitPrice * 0.35)));
    return { estReach, estClicks, breakEvenOrders };
  }, [dailyBudget, unitPrice]);

  return (
    <div className="rounded-2xl bg-black/45 border border-fuchsia-400/30 p-3 space-y-2.5">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-1.5">
          <span className="px-2 py-0.5 rounded-lg bg-gradient-to-r from-fuchsia-400 to-amber-300 text-slate-950 text-[10px] font-black">
            TITAN 3.0
          </span>
          <span className="text-[11px] font-black text-white">
            {isEn ? "Quick Launchers & Budget Planner" : "اختصارات سريعة + حاسبة ميزانية الحملة"}
          </span>
        </div>
        <button
          type="button"
          onClick={() => {
            triggerHaptic("tap");
            setShowCalc((s) => !s);
          }}
          className="px-2.5 py-1 rounded-xl bg-amber-400/20 hover:bg-amber-400/30 border border-amber-400/40 text-amber-200 text-[10px] font-black wamda-press"
        >
          🧮 {showCalc ? (isEn ? "Hide Planner" : "إخفاء الحاسبة") : isEn ? "Ad Budget Calc" : "حاسبة الميزانية"}
        </button>
      </div>

      <div className="grid grid-cols-2 gap-1.5">
        <button
          type="button"
          onClick={() => {
            triggerHaptic("success");
            onLoadPodcastPreset({
              topic: isEn
                ? "How to double local sales with short phone videos"
                : "إزاي تضاعف مبيعاتك بفيديوهات قصيرة من موبايلك بدون موسيقى",
              offer: isEn ? "Free 7-Day Studio Trial" : "خصم 50% لفترة محدودة + تفعيل فوري",
              host: isEn ? "Omar" : "عمر",
              guest: isEn ? "Kareem" : "كريم",
            });
            onSwitchMode("podcast");
          }}
          className={`px-2.5 py-2 rounded-xl border text-start text-[10.5px] font-black wamda-press ${
            activeMode === "podcast"
              ? "bg-fuchsia-500/25 border-fuchsia-300 text-white"
              : "bg-white/[0.05] border-white/10 text-white/85 hover:bg-fuchsia-500/15"
          }`}
        >
          🎧 {isEn ? "1-Tap Viral Podcast Setup" : "تجهيز حوار بودكاست جاهز"}
        </button>

        <button
          type="button"
          onClick={() => {
            triggerHaptic("success");
            onSwitchMode("factory");
          }}
          className={`px-2.5 py-2 rounded-xl border text-start text-[10.5px] font-black wamda-press ${
            activeMode === "factory"
              ? "bg-amber-400/25 border-amber-300 text-amber-100"
              : "bg-white/[0.05] border-white/10 text-white/85 hover:bg-amber-400/15"
          }`}
        >
          ⚡ {isEn ? "Launch 1-Tap Full Campaign" : "افتح مصنع الحملة الكاملة"}
        </button>
      </div>

      {showCalc && (
        <div className="rounded-xl bg-black/50 border border-white/10 p-2.5 space-y-2">
          <div className="grid grid-cols-2 gap-2 text-[10.5px] text-white/80">
            <label className="space-y-1">
              <span className="font-bold">
                {isEn ? `Daily Budget: ${dailyBudget} EGP` : `ميزانية اليوم: ${dailyBudget} ج`}
              </span>
              <input
                type="range"
                min={100}
                max={5000}
                step={50}
                value={dailyBudget}
                onChange={(e) => setDailyBudget(Number(e.target.value))}
                className="w-full accent-amber-400"
              />
            </label>
            <label className="space-y-1">
              <span className="font-bold">
                {isEn ? `Product Price: ${unitPrice} EGP` : `سعر المنتج: ${unitPrice} ج`}
              </span>
              <input
                type="range"
                min={100}
                max={3000}
                step={50}
                value={unitPrice}
                onChange={(e) => setUnitPrice(Number(e.target.value))}
                className="w-full accent-fuchsia-400"
              />
            </label>
          </div>
          <div className="grid grid-cols-3 gap-1.5 text-center">
            <div className="rounded-lg bg-white/[0.04] p-1.5">
              <div className="text-[9.5px] text-white/50">{isEn ? "Est. Reach" : "وصول تقديري"}</div>
              <div className="text-xs font-black text-white">~{est.estReach.toLocaleString()}</div>
            </div>
            <div className="rounded-lg bg-white/[0.04] p-1.5">
              <div className="text-[9.5px] text-white/50">{isEn ? "Est. Clicks" : "نقرات تقديرية"}</div>
              <div className="text-xs font-black text-amber-300">~{est.estClicks}</div>
            </div>
            <div className="rounded-lg bg-white/[0.04] p-1.5">
              <div className="text-[9.5px] text-white/50">{isEn ? "Break-even" : "نقطة التعادل"}</div>
              <div className="text-xs font-black text-emerald-300">
                {est.breakEvenOrders} {isEn ? "orders" : "أوردر"}
              </div>
            </div>
          </div>
          <p className="text-[9.5px] text-white/45 text-center">
            {isEn
              ? "Illustrative planning estimates only — actual ad performance depends on creative & targeting."
              : "أرقام تقديرية للتخطيط فقط — النتائج الفعلية تعتمد على جودة الإعلان والاستهداف."}
          </p>
        </div>
      )}
    </div>
  );
}
