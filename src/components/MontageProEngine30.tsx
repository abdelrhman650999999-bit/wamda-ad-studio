"use client";
import WamdaZeroMusicFx40 from "./WamdaZeroMusicFx40";
import React, { useState, useMemo } from "react";
import { triggerHaptic } from "./WamdaDesignSystem30";
import type { MontageClip, TimedCaption, MontageRatioKey, CaptionStyleKey } from "./CinemaMontageStudio";

interface Props {
  isEn: boolean;
  clips: MontageClip[];
  captions: TimedCaption[];
  ratio: MontageRatioKey;
  totalDuration: number;
  sfxEnabled: boolean;
  showRetentionBar: boolean;
  onApplyLook: (mode: "tiktok" | "luxury" | "edu" | "promo") => void;
  onInjectCaptions: (newCaps: TimedCaption[]) => void;
  onFastPaceClips: (maxSecPerClip: number) => void;
  onAutoFixReadiness: () => void;
  onNotify: (msg: string) => void;
}

const HOOK_TEMPLATES: Array<{
  id: string;
  arLabel: string;
  enLabel: string;
  style: CaptionStyleKey;
  linesAr: string[];
  linesEn: string[];
}> = [
  {
    id: "problem",
    arLabel: "🔥 مشكلة وحل",
    enLabel: "🔥 Problem -> Fix",
    style: "hormozi",
    linesAr: [
      "لو لسه بتعاني من المشكلة دي… وقف ثانيتين!",
      "الحل طلع أبسط مما تتخيل بكتير 👇",
      "الفرق باين قدامك من أول استخدام ✨",
      "اطلبه دلوقتي قبل ما العرض يخلص 🚀",
    ],
    linesEn: [
      "Still struggling with this? Stop for 2 seconds!",
      "The fix is way simpler than you think 👇",
      "See the difference from day one ✨",
      "Grab it now before the offer ends 🚀",
    ],
  },
  {
    id: "shock",
    arLabel: "⚡ سؤال صادم",
    enLabel: "⚡ Scroll-Stopper",
    style: "neon",
    linesAr: [
      "ليه 90% من الناس بيقعوا في الغلطة دي؟",
      "السر اللي محدش بيقولهولك في 15 ثانية 🎯",
      "جرّب الطريقة دي وشوف النتيجة بنفسك 🔥",
      "ابعتلنا رسالة دلوقتي واحجز مكانك 📩",
    ],
    linesEn: [
      "Why do 90% of people make this mistake?",
      "The secret nobody shares in 15 seconds 🎯",
      "Try this method and see the results 🔥",
      "DM us right now to get started 📩",
    ],
  },
  {
    id: "luxury",
    arLabel: "👑 فخامة وعرض",
    enLabel: "👑 Luxury Offer",
    style: "gold",
    linesAr: [
      "تفاصيل بتتكلم عن نفسها… فخامة حقيقية ✨",
      "جودة استثنائية معمولالك مخصوص 👑",
      "خصم حصري لفترة محدودة جداً ⏳",
      "اضغط على الرابط واطلب الآن 💎",
    ],
    linesEn: [
      "Details that speak for themselves… pure luxury ✨",
      "Crafted to stand out every single time 👑",
      "Exclusive limited-time offer ⏳",
      "Tap the link and order today 💎",
    ],
  },
  {
    id: "edu",
    arLabel: "🎓 معلومة سريعة",
    enLabel: "🎓 Quick Tip",
    style: "glass",
    linesAr: [
      "3 خطوات هتختصر عليك ساعات طويلة ⏱️",
      "الخطوة الأولى: ركّز على الأساس الصح ✅",
      "الخطوة التانية: طبّق بشكل يومي مستمر 📈",
      "احفظ الفيديو عشان ترجعله وقت ما تحتاج 📌",
    ],
    linesEn: [
      "3 steps that will save you hours ⏱️",
      "Step 1: Nail the core foundation ✅",
      "Step 2: Stay consistent every day 📈",
      "Save this video for later 📌",
    ],
  },
];

export default function MontageProEngine30({
  isEn,
  clips,
  captions,
  ratio,
  totalDuration,
  sfxEnabled,
  showRetentionBar,
  onApplyLook,
  onInjectCaptions,
  onFastPaceClips,
  onAutoFixReadiness,
  onNotify,
}: Props) {
  const [openPanel, setOpenPanel] = useState<"none" | "hooks" | "pacing" | "check">("none");
  const [customHook, setCustomHook] = useState("");
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const readiness = useMemo(() => {
    const checks = [
      {
        id: "clips",
        ok: clips.length > 0,
        ar: clips.length > 0 ? `تم تحميل ${clips.length} لقطة` : "أضف لقطات للتايم لاين",
        en: clips.length > 0 ? `${clips.length} clips loaded` : "Add clips to timeline",
        pts: 25,
      },
      {
        id: "duration",
        ok: totalDuration >= 6 && totalDuration <= 65,
        ar:
          totalDuration >= 6 && totalDuration <= 65
            ? `المدة مثالية (${totalDuration.toFixed(1)} ثانية)`
            : `المدة الحالية ${totalDuration.toFixed(1)} ث (المثالي 8–60 ث)`,
        en:
          totalDuration >= 6 && totalDuration <= 65
            ? `Ideal length (${totalDuration.toFixed(1)}s)`
            : `Length ${totalDuration.toFixed(1)}s (sweet spot 8–60s)`,
        pts: 20,
      },
      {
        id: "captions",
        ok: captions.length > 0,
        ar:
          captions.length > 0
            ? `الكابشن مفعّل (${captions.length} سطر)`
            : "لا يوجد كابشن (مهم للمشاهدة بدون صوت)",
        en:
          captions.length > 0
            ? `Captions active (${captions.length} lines)`
            : "No captions yet (crucial for muted viewers)",
        pts: 25,
      },
      {
        id: "ratio",
        ok: ratio === "9:16" || ratio === "16:9" || ratio === "4:5",
        ar: `مقاس الشاشة مضبوط (${ratio})`,
        en: `Aspect ratio ready (${ratio})`,
        pts: 15,
      },
      {
        id: "audio",
        ok: sfxEnabled,
        ar: sfxEnabled
          ? "مؤثرات سينمائية فقط مفعّلة (بدون موسيقى 100%)"
          : "فعّل المؤثرات السينمائية الصامتة بدون موسيقى",
        en: sfxEnabled
          ? "Pure Cinema SFX ON (100% zero music)"
          : "Enable pure cinema SFX (zero music)",
        pts: 15,
      },
    ];
    const score = checks.reduce((acc, c) => acc + (c.ok ? c.pts : 0), 0);
    return { checks, score };
  }, [clips.length, totalDuration, captions.length, ratio, sfxEnabled]);

  const applyHookTemplate = (tpl: (typeof HOOK_TEMPLATES)[number]) => {
    triggerHaptic("success");
    const dur = Math.max(4, totalDuration || 12);
    const lines = (isEn ? tpl.linesEn : tpl.linesAr).slice();
    if (customHook.trim()) {
      lines[0] = customHook.trim();
    }
    const seg = dur / lines.length;
    const generated: TimedCaption[] = lines.map((text, idx) => ({
      id: `cap30_${Date.now()}_${idx}`,
      startSec: Number((idx * seg).toFixed(2)),
      endSec: Number(Math.min(dur, (idx + 1) * seg - 0.08).toFixed(2)),
      text,
      style: tpl.style,
      anim: idx === 0 ? "zoomBurst" : "bouncePop",
      posY: idx === 0 ? "center" : "bottom",
      scale: idx === 0 ? 1.08 : 1,
    }));
    onInjectCaptions(generated);
    onNotify(
      isEn
        ? `Injected ${generated.length} timed viral captions across ${dur.toFixed(1)}s!`
        : `تم توزيع ${generated.length} جمل كابشن فيرال تلقائياً على مدار ${dur.toFixed(1)} ثانية! ✨`
    );
  };

  const saveDraftSnapshot = () => {
    triggerHaptic("success");
    try {
      const payload = {
        savedAt: Date.now(),
        ratio,
        sfxEnabled,
        showRetentionBar,
        captions,
        clipCount: clips.length,
        totalDuration,
      };
      localStorage.setItem("wamda_montage_draft_v3", JSON.stringify(payload));
      const msg = isEn
        ? "Saved Montage 3.0 Draft Snapshot!"
        : "تم حفظ نسخة احتياطية من مشروع المونتاج ✅";
      setSavedNotice(msg);
      onNotify(msg);
      setTimeout(() => setSavedNotice(null), 2400);
    } catch {}
  };

  const restoreCaptionsSnapshot = () => {
    triggerHaptic("tap");
    try {
      const raw = localStorage.getItem("wamda_montage_draft_v3");
      if (!raw) {
        onNotify(isEn ? "No saved snapshot yet" : "لا توجد نسخة محفوظة بعد");
        return;
      }
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed.captions) && parsed.captions.length > 0) {
        onInjectCaptions(parsed.captions);
        onNotify(
          isEn
            ? `Restored ${parsed.captions.length} saved captions!`
            : `تم استرجاع ${parsed.captions.length} سطر كابشن من النسخة المحفوظة ✅`
        );
      } else {
        onNotify(isEn ? "Saved snapshot had no captions" : "النسخة المحفوظة بدون كابشن");
      }
    } catch {}
  };

  return (
    <div className="wamda-glass-3 rounded-2xl p-3 space-y-2.5 border border-amber-400/25">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2">
          <span className="px-2 py-0.5 rounded-lg bg-gradient-to-r from-amber-300 to-amber-500 text-slate-950 text-[10px] font-black">
            3.0 PRO ENGINE
          </span>
          <span className="text-xs font-black text-white">
            {isEn ? "Viral Director & Readiness Bar" : "مُخرج الريلز وفاحص الجودة 3.0"}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <span
            className={`text-[10.5px] font-black px-2 py-0.5 rounded-full border ${
              readiness.score >= 85
                ? "bg-emerald-500/15 text-emerald-300 border-emerald-400/35"
                : readiness.score >= 60
                ? "bg-amber-400/15 text-amber-300 border-amber-400/35"
                : "bg-rose-500/15 text-rose-300 border-rose-400/35"
            }`}
          >
            {isEn ? `Score ${readiness.score}%` : `جاهزية ${readiness.score}%`}
          </span>
          <button
            type="button"
            onClick={saveDraftSnapshot}
            className="px-2 py-1 rounded-lg bg-white/[0.07] hover:bg-white/[0.14] text-[10px] font-bold text-white/85 wamda-press"
          >
            💾 {isEn ? "Save" : "حفظ"}
          </button>
        </div>
      </div>

      {/* 3 Compact Pill Toggles */}
      <div className="grid grid-cols-3 gap-1.5">
        {[
          {
            id: "hooks" as const,
            ar: "⚡ كابشن وهوك تلقائي",
            en: "⚡ Auto Hooks",
          },
          {
            id: "pacing" as const,
            ar: "🎚️ تقطيع الإيقاع",
            en: "🎚️ Smart Pace",
          },
          {
            id: "check" as const,
            ar: "✅ فاحص التصدير",
            en: "✅ Pre-Export",
          },
        ].map((tab) => {
          const active = openPanel === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                triggerHaptic("tap");
                setOpenPanel(active ? "none" : tab.id);
              }}
              className={`py-2 px-2 rounded-xl text-[10.5px] font-black border wamda-press truncate ${
                active
                  ? "bg-amber-400 text-slate-950 border-amber-300 shadow"
                  : "bg-white/[0.04] text-white/80 border-white/10 hover:bg-white/[0.09]"
              }`}
            >
              {isEn ? tab.en : tab.ar}
            </button>
          );
        })}
      </div>

      {savedNotice && (
        <div className="text-[11px] font-bold text-emerald-300 bg-emerald-500/10 border border-emerald-400/25 rounded-xl px-2.5 py-1.5">
          {savedNotice}
        </div>
      )}

      {/* PANEL 1: 1-TAP VIRAL HOOK & TIMED CAPTIONS */}
      {openPanel === "hooks" && (
        <div className="space-y-2 pt-1 border-t border-white/10">
          <input
            type="text"
            value={customHook}
            onChange={(e) => setCustomHook(e.target.value)}
            placeholder={
              isEn
                ? "Optional custom opening hook line..."
                : "اكتب جملة الهوك الافتتاحية (اختياري — أو سيبها فاضية للقوالب الجاهزة)"
            }
            className="w-full rounded-xl bg-black/50 border border-white/15 px-3 py-2 text-xs text-white placeholder:text-white/40 outline-none"
          />
          <div className="grid grid-cols-2 gap-1.5">
            {HOOK_TEMPLATES.map((tpl) => (
              <button
                key={tpl.id}
                type="button"
                onClick={() => applyHookTemplate(tpl)}
                className="p-2 rounded-xl bg-white/[0.05] hover:bg-amber-400/20 border border-white/10 hover:border-amber-400/40 text-start wamda-press"
              >
                <div className="text-[11px] font-black text-white">
                  {isEn ? tpl.enLabel : tpl.arLabel}
                </div>
                <div className="text-[10px] text-white/50 truncate mt-0.5">
                  {isEn ? tpl.linesEn[0] : tpl.linesAr[0]}
                </div>
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={restoreCaptionsSnapshot}
            className="w-full py-1.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-[10.5px] font-bold text-white/75 wamda-press"
          >
            ↩️ {isEn ? "Restore Last Saved Captions" : "استرجاع آخر كابشن محفوظ"}
          </button>
        </div>
      )}

      {/* PANEL 2: SMART PACING & RHYTHM SLICER */}
      {openPanel === "pacing" && (
        <div className="grid grid-cols-2 gap-2 pt-1 border-t border-white/10">
          <button
            type="button"
            onClick={() => {
              triggerHaptic("success");
              onFastPaceClips(1.8);
              onApplyLook("tiktok");
            }}
            className="p-2.5 rounded-xl bg-amber-400/15 hover:bg-amber-400/25 border border-amber-400/35 text-start wamda-press"
          >
            <div className="text-[11px] font-black text-amber-200">
              ⚡ {isEn ? "Viral Fast Cuts (1.8s)" : "تقطيع تيك توك صاروخي (1.8ث)"}
            </div>
            <div className="text-[10px] text-white/60 mt-0.5">
              {isEn ? "Tight cuts + whip + punch zoom" : "تقصير تلقائي للقطات + انتقال سريع + جذب"}
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              triggerHaptic("success");
              onFastPaceClips(3.5);
              onApplyLook("luxury");
            }}
            className="p-2.5 rounded-xl bg-purple-500/15 hover:bg-purple-500/25 border border-purple-400/35 text-start wamda-press"
          >
            <div className="text-[11px] font-black text-purple-200">
              🎬 {isEn ? "Cinema Smooth (3.5s)" : "إيقاع سينمائي فخم (3.5ث)"}
            </div>
            <div className="text-[10px] text-white/60 mt-0.5">
              {isEn ? "Smooth dissolve + cinema bars" : "تلاشي ناعم + أشرطة سينما + تباين فاخر"}
            </div>
          </button>
        </div>
      )}

      {/* PANEL 3: PRE-EXPORT READINESS CHECKLIST */}
      {openPanel === "check" && (
        <div className="space-y-2 pt-1 border-t border-white/10">
          <div className="space-y-1">
            {readiness.checks.map((c) => (
              <div
                key={c.id}
                className="flex items-center justify-between text-[11px] px-2.5 py-1.5 rounded-xl bg-black/40 border border-white/[0.07]"
              >
                <span className={c.ok ? "text-emerald-300 font-bold" : "text-amber-200 font-bold"}>
                  {c.ok ? "✅" : "⚠️"} {isEn ? c.en : c.ar}
                </span>
                <span className="text-[10px] font-black text-white/45">+{c.pts}%</span>
              </div>
            ))}
          </div>

          {readiness.score < 100 && (
            <button
              type="button"
              onClick={() => {
                triggerHaptic("success");
                onAutoFixReadiness();
              }}
              className="w-full py-2 rounded-xl wamda-gold-btn text-xs font-black wamda-press"
            >
              ✨ {isEn ? "Auto-Fix All Readiness Gaps (1-Tap)" : "إصلاح تلقائي لكل النواقص بضغطة واحدة ✨"}
            </button>
          )}
        </div>
      )}

      <WamdaZeroMusicFx40
        isEn={isEn}
        ratio={ratio}
        totalDuration={totalDuration}
        onInjectCaptions={onInjectCaptions}
        onFastPaceClips={onFastPaceClips}
        onNotify={onNotify}
      />
    </div>
  );
}
