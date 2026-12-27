"use client";

import React, { useState } from "react";

interface WamdaBrandIdentity40Props {
  isEn: boolean;
}

const IDENTITY_PRESETS = [
  {
    id: "luxury",
    label: "👑 فخم وذهبي",
    primary: "#07090f",
    secondary: "#1e1b4b",
    accent: "#f59e0b",
    voice: "واثق، راقي، مختصر، يركّز على القيمة والجودة العالية",
  },
  {
    id: "fresh",
    label: "🌿 طبيعي وصحي",
    primary: "#052e23",
    secondary: "#0f4c3a",
    accent: "#34d399",
    voice: "دافئ، صادق، تعليمي، يبني الثقة بالشفافية",
  },
  {
    id: "tech",
    label: "⚡ تقني وعصري",
    primary: "#0b1120",
    secondary: "#172554",
    accent: "#38bdf8",
    voice: "ذكي، سريع، عملي، يركّز على السرعة والنتيجة",
  },
  {
    id: "bold",
    label: "🔥 شبابي وجريء",
    primary: "#180912",
    secondary: "#3b0d24",
    accent: "#fb7185",
    voice: "حماسي، مباشر، بلهجة قريبة من الشباب",
  },
];

export default function WamdaBrandIdentity40({ isEn }: WamdaBrandIdentity40Props) {
  const [sub, setSub] = useState<"identity" | "feed" | "seo">("identity");
  const [brandName, setBrandName] = useState("ومضة ستوديو");
  const [niche, setNiche] = useState("صناعة الإعلانات والمحتوى بالذكاء الاصطناعي");
  const [presetIdx, setPresetIdx] = useState(0);
  const [feedPlatform, setFeedPlatform] = useState<"fb" | "ig" | "tt">("fb");
  const [adPreviewCopy, setAdPreviewCopy] = useState(
    "وفّر ساعات الشغل كل أسبوع — اصنع إعلاناتك وفيديوهاتك الاحترافية من موبايلك في دقائق بدون موسيقى."
  );
  const [toast, setToast] = useState<string | null>(null);

  const preset = IDENTITY_PRESETS[presetIdx];
  const flash = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2000);
  };

  // Phase 56: Download 1024x1024 Brand Monogram Logo PNG
  const downloadLogoPng = () => {
    if (typeof document === "undefined") return;
    const canvas = document.createElement("canvas");
    canvas.width = 1024;
    canvas.height = 1024;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const grad = ctx.createLinearGradient(0, 0, 1024, 1024);
    grad.addColorStop(0, preset.primary);
    grad.addColorStop(1, preset.secondary);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1024, 1024);

    ctx.strokeStyle = preset.accent;
    ctx.lineWidth = 22;
    ctx.beginPath();
    ctx.arc(512, 460, 270, 0, Math.PI * 2);
    ctx.stroke();

    const firstChar = (brandName.trim() || "W").slice(0, 2);
    ctx.fillStyle = preset.accent;
    ctx.font = "900 220px Cairo, Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(firstChar, 512, 468);

    ctx.fillStyle = "#ffffff";
    ctx.font = "800 56px Cairo, Arial, sans-serif";
    ctx.direction = "rtl";
    ctx.fillText(brandName.trim().slice(0, 22), 512, 845);

    const a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = `wamda-brand-logo-${Date.now()}.png`;
    a.click();
    flash(isEn ? "Brand Logo PNG downloaded!" : "تم تحميل شعار البراند 1024px PNG 🎨");
  };

  // Phase 60: Download Brand Identity JSON Pack
  const exportBrandJson = () => {
    if (typeof document === "undefined") return;
    const payload = {
      brandName,
      niche,
      palette: {
        primary: preset.primary,
        secondary: preset.secondary,
        accent: preset.accent,
      },
      fonts: { heading: "Cairo", display: "Amiri" },
      voice: preset.voice,
      exportedAt: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `wamda-brand-kit-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    flash("تم تصدير ملف الهوية الكامل (.JSON) 📦");
  };

  // Phase 58: Bilingual YouTube SEO Builder
  const seoPack = `📌 ${brandName} — ${niche}\n\nفي هذا الفيديو نشرح عملياً كيفية تحقيق أفضل نتيجة في ${niche} بخطوات واضحة ومباشرة (صوت نقي بدون موسيقى).\n\n🔗 روابط مهمة:\n• الموقع الرسمي: https://wamda-ad-studio.vercel.app\n\n🏷️ الكلمات المفتاحية (AR + EN):\n#${brandName.replace(/\s+/g, "_")} #تسويق_رقمي #صناعة_المحتوى #ذكاء_اصطناعي #بدون_موسيقى #AIStudio #ContentCreation #MarketingTips`;

  return (
    <div className="rounded-2xl bg-black/35 border border-purple-400/25 p-2.5 space-y-2.5 mt-2">
      <p className="text-[11px] font-black text-purple-200">
        🎨 الهوية البصرية ومحاكاة الإعلان وSEO (المراحل 56–60)
      </p>

      <div className="grid grid-cols-3 gap-1 text-[10px] font-extrabold">
        {[
          { id: "identity", label: "🎨 هوية وشعار" },
          { id: "feed", label: "📱 محاكي الإعلان" },
          { id: "seo", label: "🔎 SEO ثنائي اللغة" },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setSub(t.id as typeof sub)}
            className={`py-1.5 px-1 rounded-xl border text-center ${
              sub === t.id
                ? "bg-purple-500 text-white border-purple-300"
                : "bg-white/[0.04] text-white/75 border-white/10"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Phases 56 & 60: Brand Identity & JSON Pack */}
      {sub === "identity" && (
        <div className="space-y-2">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
            <input
              type="text"
              value={brandName}
              onChange={(e) => setBrandName(e.target.value)}
              placeholder="اسم البراند"
              className="rounded-xl bg-black/50 border border-white/15 px-2.5 py-1.5 text-xs text-white"
            />
            <input
              type="text"
              value={niche}
              onChange={(e) => setNiche(e.target.value)}
              placeholder="المجال أو النشاط"
              className="rounded-xl bg-black/50 border border-white/15 px-2.5 py-1.5 text-xs text-white"
            />
          </div>
          <div className="flex flex-wrap gap-1">
            {IDENTITY_PRESETS.map((p, idx) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setPresetIdx(idx)}
                className={`px-2 py-1 rounded-full text-[10px] font-bold border ${
                  presetIdx === idx
                    ? "bg-amber-400 text-black border-amber-300"
                    : "bg-white/[0.04] text-white/75 border-white/10"
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
          <div className="rounded-xl bg-white/[0.03] border border-white/10 p-2 flex items-center justify-between gap-2 text-[10px]">
            <div className="flex items-center gap-1.5">
              {[preset.primary, preset.secondary, preset.accent].map((hex) => (
                <button
                  key={hex}
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(hex);
                    flash(`تم نسخ اللون ${hex}`);
                  }}
                  className="w-6 h-6 rounded-lg border border-white/30"
                  style={{ backgroundColor: hex }}
                  title={hex}
                />
              ))}
            </div>
            <span className="text-white/75 truncate">{preset.voice}</span>
          </div>
          <div className="grid grid-cols-2 gap-1.5 text-[10.5px] font-black">
            <button
              type="button"
              onClick={downloadLogoPng}
              className="py-2 rounded-xl bg-amber-400 text-black"
            >
              ⬇️ تحميل شعار PNG
            </button>
            <button
              type="button"
              onClick={exportBrandJson}
              className="py-2 rounded-xl bg-white/10 text-white border border-white/15"
            >
              📦 تصدير ملف الهوية JSON
            </button>
          </div>
        </div>
      )}

      {/* Phases 57 & 59: Live Social Feed Ad Simulator */}
      {sub === "feed" && (
        <div className="space-y-2">
          <div className="flex gap-1 text-[10px] font-bold">
            {(
              [
                { id: "fb", label: "Facebook" },
                { id: "ig", label: "Instagram" },
                { id: "tt", label: "TikTok" },
              ] as const
            ).map((pl) => (
              <button
                key={pl.id}
                type="button"
                onClick={() => setFeedPlatform(pl.id)}
                className={`flex-1 py-1 rounded-lg border ${
                  feedPlatform === pl.id
                    ? "bg-blue-500 text-white border-blue-300"
                    : "bg-white/[0.04] text-white/70 border-white/10"
                }`}
              >
                {pl.label}
              </button>
            ))}
          </div>
          <textarea
            rows={2}
            value={adPreviewCopy}
            onChange={(e) => setAdPreviewCopy(e.target.value)}
            className="w-full rounded-xl bg-black/50 border border-white/15 p-2 text-[11px] text-white"
          />
          <div className="rounded-2xl bg-[#111521] border border-white/15 p-3 space-y-2">
            <div className="flex items-center gap-2">
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-black text-black"
                style={{ backgroundColor: preset.accent }}
              >
                {(brandName.trim() || "W")[0]}
              </div>
              <div>
                <p className="text-[11px] font-black text-white">{brandName}</p>
                <p className="text-[9px] text-white/50">
                  مُموّل • {feedPlatform.toUpperCase()} Mobile Preview
                </p>
              </div>
            </div>
            <p className="text-[11px] text-white/90 leading-relaxed">{adPreviewCopy}</p>
            <div className="rounded-xl bg-white/[0.06] border border-white/10 px-3 py-2 flex items-center justify-between text-[10px]">
              <span className="font-bold text-white/80 truncate">{niche}</span>
              <span className="px-2.5 py-1 rounded-lg bg-amber-400 text-black font-black shrink-0">
                اطلب الآن
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Phase 58: Bilingual YouTube SEO */}
      {sub === "seo" && (
        <div className="space-y-2">
          <pre className="rounded-xl bg-white/[0.03] border border-white/10 p-2.5 text-[10px] text-white/85 whitespace-pre-wrap font-sans">
            {seoPack}
          </pre>
          <button
            type="button"
            onClick={() => {
              navigator.clipboard?.writeText(seoPack);
              flash("تم نسخ وصف وSEO ثنائي اللغة بنجاح 🔎");
            }}
            className="w-full py-2 rounded-xl bg-emerald-500 text-black font-black text-[11px]"
          >
            📋 نسخ باقة SEO (عربي + إنجليزي)
          </button>
        </div>
      )}

      {toast && (
        <div className="text-[10.5px] font-bold text-emerald-300 bg-emerald-500/10 border border-emerald-400/25 rounded-xl px-2.5 py-1">
          {toast}
        </div>
      )}
    </div>
  );
}
