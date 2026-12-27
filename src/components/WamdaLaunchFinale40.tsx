"use client";
import React, { useState } from "react";

interface Props {
  isEn?: boolean;
}

const TWA_CHECKS = [
  { id: "t1", ar: "التأكد من نجاح النشر الأخضر على Vercel (wamda-ad-studio.vercel.app)", en: "Confirm green Vercel deploy on wamda-ad-studio.vercel.app" },
  { id: "t2", ar: "اختبار Service Worker (wamda-4.0-final-100) وتثبيت PWA على الموبايل", en: "Verify Service Worker (wamda-4.0-final-100) & mobile PWA install" },
  { id: "t3", ar: "تحديث حزمة Android TWA (app.vercel.wamda_ad_studio.twa) مع رقم الإصدار الجديد", en: "Update Android TWA package (app.vercel.wamda_ad_studio.twa) version code" },
  { id: "t4", ar: "مراجعة أن جميع الفيديوهات والإعلانات بصوت بشري واضح وبدون موسيقى", en: "Verify all ads & reels use clear voice with zero background music" },
  { id: "t5", ar: "التأكد من ظهور رقم فودافون كاش 01098872363 وواتساب التفعيل فقط", en: "Confirm Vodafone Cash 01098872363 & WhatsApp activation only" },
];

const LAUNCH_30_DAYS = [
  { w: "الأسبوع 1 (أيام 1–7)", t: "إطلاق ريلز يومي (بدون موسيقى) يعرض ميزة واحدة من ومضة 4.0 في 20 ثانية + رابط التجربة." },
  { w: "الأسبوع 2 (أيام 8–14)", t: "حملة تحدي المدارس والمتاجر: عرض تحويل المذكرة لسلايدز وخريطة ذهنية + صفحة هبوط في دقيقة." },
  { w: "الأسبوع 3 (أيام 15–21)", t: "تفعيل برنامج الإحالة ومشاركة حالات استخدام الوكالات وفواتير PDF وتقارير White-Label." },
  { w: "الأسبوع 4 (أيام 22–30)", t: "نشر تحديث تطبيق الأندرويد TWA 4.0 وجمع تقييمات المستخدمين وتطوير النسخة التالية." },
];

export default function WamdaLaunchFinale40({ isEn = false }: Props) {
  const [open, setOpen] = useState(false);
  const [done, setDone] = useState<Record<string, boolean>>({});
  const [toast, setToast] = useState("");

  const flash = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2500);
  };

  // Phase 96: Native Web Share API 2.0
  const shareNative = async () => {
    const shareData = {
      title: isEn ? "Wamda Ad Studio 4.0" : "ومضة ستوديو 4.0 — استوديو الإعلانات والمحتوى",
      text: isEn
        ? "Create zero-music ads, reels, slides, mind maps, and brand kits right from your phone!"
        : "اصنع إعلاناتك، ريلز، خرائط ذهنية، فواتير، وهوية بصرية من موبايلك في دقائق — بدون موسيقى!",
      url: "https://wamda-ad-studio.vercel.app/",
    };
    try {
      if (typeof navigator !== "undefined" && navigator.share) {
        await navigator.share(shareData);
        flash(isEn ? "Shared via native menu!" : "تمت المشاركة عبر قائمة الموبايل!");
      } else {
        await navigator.clipboard?.writeText(`${shareData.title}\n${shareData.text}\n${shareData.url}`);
        flash(isEn ? "Share link copied!" : "تم نسخ رسالة ورابط المشاركة!");
      }
    } catch {
      // user cancelled share sheet
    }
  };

  // Phase 100: Export 30-Day Launch Plan .md
  const exportLaunchPlan = () => {
    const md = [
      "# Wamda Ad Studio 4.0 — 30-Day Zero-Music Launch Plan",
      "",
      "- Live URL: https://wamda-ad-studio.vercel.app",
      "- Android TWA: app.vercel.wamda_ad_studio.twa",
      "- Payment & Support: Vodafone Cash / WhatsApp 01098872363",
      "",
      "## 4-Week Execution Roadmap",
      ...LAUNCH_30_DAYS.map((x) => `- **${x.w}**: ${x.t}`),
      "",
      "## Pre-Launch TWA & QA Checklist",
      ...TWA_CHECKS.map((c) => `- [ ] ${c.ar}`),
    ].join("\n");
    const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "wamda-4.0-launch-plan-30days.md";
    a.click();
    URL.revokeObjectURL(url);
    flash(isEn ? "30-Day Launch Plan (.md) downloaded!" : "تم تحميل خطة إطلاق 30 يوم (.md) بنجاح!");
  };

  const completed = TWA_CHECKS.filter((c) => done[c.id]).length;

  return (
    <div className="mt-2 rounded-2xl bg-gradient-to-br from-amber-950/45 via-slate-900 to-emerald-950/40 border border-amber-400/45 p-3 space-y-2.5">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-1.5">
          <span className="px-2 py-0.5 rounded-lg bg-gradient-to-r from-amber-300 via-yellow-300 to-emerald-300 text-slate-950 text-[10px] font-black">
            WAMDA 4.0 • 100/100
          </span>
          <span className="text-[11px] font-black text-white">
            {isEn
              ? "Web Share 2.0, Android TWA Checklist & 30-Day Launch Plan (Phases 96–100)"
              : "المشاركة الفورية وقائمة إطلاق أندرويد TWA وخطة 30 يوم (المراحل 96–100)"}
          </span>
        </div>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="px-2.5 py-1 rounded-xl bg-amber-400/20 hover:bg-amber-400/35 border border-amber-300/50 text-amber-100 text-[10.5px] font-black"
        >
          {open ? (isEn ? "Hide ▲" : "إخفاء ▲") : isEn ? "Open Pack 20 ▼" : "فتح الختام 20 ▼"}
        </button>
      </div>

      {toast && (
        <div className="px-2.5 py-1.5 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-[11px] font-bold">
          {toast}
        </div>
      )}

      {/* Always-accessible Phase 96 Direct Share Bar */}
      <div className="grid grid-cols-2 gap-1.5">
        <button
          type="button"
          onClick={shareNative}
          className="py-2 rounded-xl bg-gradient-to-r from-amber-300 to-emerald-300 text-slate-950 text-[11px] font-black"
        >
          🚀 {isEn ? "Share Wamda 4.0 Now" : "شارك ومضة 4.0 بضغطة"}
        </button>
        <button
          type="button"
          onClick={exportLaunchPlan}
          className="py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white text-[11px] font-black"
        >
          📥 {isEn ? "30-Day Launch Plan" : "تحميل خطة الإطلاق (.md)"}
        </button>
      </div>

      {open && (
        <div className="space-y-2.5 pt-1">
          <div className="space-y-1">
            <div className="flex items-center justify-between text-[10.5px] font-black text-amber-200">
              <span>{isEn ? "Android TWA 4.0 Checklist" : "قائمة مراجعة إطلاق Android TWA 4.0"}</span>
              <span>{completed}/{TWA_CHECKS.length}</span>
            </div>
            {TWA_CHECKS.map((c) => {
              const checked = !!done[c.id];
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setDone((p) => ({ ...p, [c.id]: !p[c.id] }))}
                  className={`w-full text-start px-2.5 py-1.5 rounded-xl border text-[10.5px] ${
                    checked ? "bg-emerald-500/20 border-emerald-400/40 text-emerald-100 line-through" : "bg-black/40 border-white/10 text-white/90"
                  }`}
                >
                  {checked ? "☑ " : "☐ "} {isEn ? c.en : c.ar}
                </button>
              );
            })}
          </div>

          <div className="space-y-1">
            <div className="text-[10.5px] font-black text-emerald-300">
              {isEn ? "30-Day Zero-Music Launch Plan" : "خطة الإطلاق 30 يوم (بدون موسيقى)"}
            </div>
            {LAUNCH_30_DAYS.map((x, i) => (
              <div key={i} className="rounded-xl bg-white/[0.04] border border-white/10 p-2 text-[10.5px]">
                <span className="font-black text-amber-200">{x.w}: </span>
                <span className="text-white/85">{x.t}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
