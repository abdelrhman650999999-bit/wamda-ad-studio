"use client";

import React, { useEffect, useRef, useState } from "react";

interface WamdaVideoRepurpose40Props {
  isEn: boolean;
  totalDuration: number;
  onNotify: (msg: string) => void;
}

const TRANSITIONS = [
  { id: "zoom", label: "⚡ Zoom-Whip", desc: "انتقال سريع لشد الانتباه في أول 3 ثواني (+ Whoosh SFX)" },
  { id: "flash", label: "✨ Flash-Cut", desc: "ومضة بيضاء خاطفة بين لقطة المشكلة ولقطة الحل" },
  { id: "slide", label: "🎬 Slide-Snap", desc: "انزلاق أفقي نظيف مناسب لشرح المنتجات والمقارنات" },
  { id: "clean", label: "🎯 Clean-Cut", desc: "قطع مباشر احترافي بدون أي تشتيت للوثائقيات والقرآن" },
];

export default function WamdaVideoRepurpose40({
  isEn,
  totalDuration,
  onNotify,
}: WamdaVideoRepurpose40Props) {
  const [sub, setSub] = useState<"repurpose" | "watermark" | "prompter" | "export">("repurpose");

  // Phase 26: Transition selector
  const [activeTrans, setActiveTrans] = useState("zoom");

  // Phase 27: Transparent PNG Watermark / Lower-Third
  const [brandTitle, setBrandTitle] = useState("ومضة ستوديو");
  const [brandTag, setBrandTag] = useState("صناعة محتوى بدون موسيقى");

  // Phase 28: Auto-Scrolling Teleprompter
  const [prompterText, setPrompterText] = useState("");
  const [prompterOpen, setPrompterOpen] = useState(false);
  const [prompterPlaying, setPrompterPlaying] = useState(false);
  const [prompterSpeed, setPrompterSpeed] = useState(2);
  const prompterRef = useRef<HTMLDivElement | null>(null);

  // Phase 29: Export Size Estimator
  const [exportRes, setExportRes] = useState<"720p" | "1080p">("1080p");

  // Phase 30: Long-Form to 5 Reels Repurpose
  const [longText, setLongText] = useState("");

  useEffect(() => {
    if (!prompterOpen || !prompterPlaying) return;
    const id = window.setInterval(() => {
      if (prompterRef.current) {
        prompterRef.current.scrollTop += prompterSpeed;
      }
    }, 35);
    return () => window.clearInterval(id);
  }, [prompterOpen, prompterPlaying, prompterSpeed]);

  const downloadWatermarkPng = () => {
    if (typeof document === "undefined") return;
    const canvas = document.createElement("canvas");
    canvas.width = 1080;
    canvas.height = 220;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Sleek Obsidian + Gold Lower-Third Bar
    ctx.fillStyle = "rgba(7, 9, 15, 0.86)";
    ctx.beginPath();
    ctx.roundRect(40, 34, 1000, 152, 28);
    ctx.fill();
    ctx.strokeStyle = "#f59e0b";
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.fillStyle = "#fcd34d";
    ctx.font = "900 54px Cairo, Arial, sans-serif";
    ctx.textAlign = "right";
    ctx.direction = "rtl";
    ctx.fillText(brandTitle.trim() || "براندك", 990, 105);

    ctx.fillStyle = "#e2e8f0";
    ctx.font = "600 32px Cairo, Arial, sans-serif";
    ctx.fillText(brandTag.trim() || "تابعنا للمزيد", 990, 156);

    const url = canvas.toDataURL("image/png");
    const a = document.createElement("a");
    a.href = url;
    a.download = `wamda-watermark-${Date.now()}.png`;
    a.click();
    onNotify(isEn ? "Transparent PNG watermark downloaded!" : "تم تحميل العلامة المائية الشفافة PNG ✨");
  };

  const repurposedReels = (() => {
    const clean = longText.trim();
    if (!clean) return [];
    const sentences = clean
      .split(/[\n.!؟]+/)
      .map((s) => s.trim())
      .filter((s) => s.length > 6);
    if (sentences.length === 0) return [];
    const hooks = [
      "🔥 ريلز 1 (هوك الصدمة):",
      "💡 ريلز 2 (الخطأ الشائع):",
      "⚡ ريلز 3 (الخطوة العملية):",
      "🎯 ريلز 4 (السر المخفي):",
      "🚀 ريلز 5 (الخلاصة السريعة):",
    ];
    return hooks.map((label, idx) => {
      const slice = sentences.filter((_, sIdx) => sIdx % 5 === idx);
      const body = slice.length > 0 ? slice.join(" — ") : sentences[idx % sentences.length];
      return {
        label,
        script: `${body}\n[مؤثر صوتي: Whoosh نقي — بدون موسيقى]\nCTA: احفظ الفيديو وشاركه مع حد محتاجه!`,
      };
    });
  })();

  const durSec = Math.max(10, Math.round(totalDuration || 30));
  const estMb = ((durSec * (exportRes === "1080p" ? 6.5 : 3.2)) / 8).toFixed(1);

  return (
    <div className="rounded-2xl bg-black/35 border border-indigo-400/25 p-3 space-y-2.5 mt-2">
      <p className="text-[11px] font-black text-indigo-200">
        🎞️ أدوات الإخراج وإعادة التدوير 4.0 (المراحل 26–30)
      </p>

      {/* Phase 26: Transition Presets */}
      <div className="flex flex-wrap gap-1">
        {TRANSITIONS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => {
              setActiveTrans(t.id);
              onNotify(`${t.label}: ${t.desc}`);
            }}
            className={`px-2 py-1 rounded-full text-[10px] font-bold border ${
              activeTrans === t.id
                ? "bg-indigo-500 text-white border-indigo-300"
                : "bg-white/[0.04] text-white/70 border-white/10"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-4 gap-1 text-[10px] font-extrabold">
        {[
          { id: "repurpose", label: "♻️ 5 ريلز" },
          { id: "watermark", label: "🏷️ لوجو PNG" },
          { id: "prompter", label: "📺 تيليبرومبتر" },
          { id: "export", label: "⚙️ التصدير" },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setSub(t.id as typeof sub)}
            className={`py-1.5 px-1 rounded-xl border text-center ${
              sub === t.id
                ? "bg-amber-400 text-black border-amber-300"
                : "bg-white/[0.04] text-white/75 border-white/10"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Phase 30: Long-Form to 5 Reels */}
      {sub === "repurpose" && (
        <div className="space-y-2">
          <textarea
            rows={3}
            value={longText}
            onChange={(e) => setLongText(e.target.value)}
            placeholder="الصق سكريبت فيديو طويل أو مقال هنا لتحويله فوراً لـ 5 ريلز قصيرة (بدون موسيقى)..."
            className="w-full rounded-xl bg-black/50 border border-white/15 p-2 text-[11px] text-white placeholder:text-white/40"
          />
          {repurposedReels.length > 0 && (
            <div className="space-y-1.5">
              {repurposedReels.map((r, idx) => (
                <div
                  key={idx}
                  className="rounded-xl bg-white/[0.03] border border-white/10 p-2 text-[10px]"
                >
                  <p className="font-black text-amber-200">{r.label}</p>
                  <p className="text-white/80 whitespace-pre-line mt-0.5">{r.script}</p>
                </div>
              ))}
              <button
                type="button"
                onClick={() => {
                  const all = repurposedReels.map((r) => `${r.label}\n${r.script}`).join("\n\n");
                  navigator.clipboard?.writeText(all);
                  onNotify("تم نسخ الـ 5 ريلز كاملة بنجاح ♻️");
                }}
                className="w-full py-2 rounded-xl bg-emerald-500 text-black font-black text-[11px]"
              >
                📋 نسخ الـ 5 ريلز كاملة
              </button>
            </div>
          )}
        </div>
      )}

      {/* Phase 27: Transparent Watermark PNG */}
      {sub === "watermark" && (
        <div className="space-y-2">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
            <input
              type="text"
              value={brandTitle}
              onChange={(e) => setBrandTitle(e.target.value)}
              placeholder="اسم البراند أو القناة"
              className="rounded-xl bg-black/50 border border-white/15 px-2.5 py-1.5 text-xs text-white"
            />
            <input
              type="text"
              value={brandTag}
              onChange={(e) => setBrandTag(e.target.value)}
              placeholder="السطر التوضيحي أسفل الاسم"
              className="rounded-xl bg-black/50 border border-white/15 px-2.5 py-1.5 text-xs text-white"
            />
          </div>
          <button
            type="button"
            onClick={downloadWatermarkPng}
            className="w-full py-2 rounded-xl bg-amber-400 text-black font-black text-[11px]"
          >
            ⬇️ تحميل شريط اللوجو الشفاف (PNG)
          </button>
        </div>
      )}

      {/* Phase 28: Mobile Teleprompter */}
      {sub === "prompter" && (
        <div className="space-y-2">
          <textarea
            rows={3}
            value={prompterText}
            onChange={(e) => setPrompterText(e.target.value)}
            placeholder="اكتب أو الصق النص الذي تريد قراءته أمام الكاميرا..."
            className="w-full rounded-xl bg-black/50 border border-white/15 p-2 text-[11px] text-white placeholder:text-white/40"
          />
          <div className="flex items-center justify-between gap-2 text-[10px]">
            <span className="text-white/75 font-bold">سرعة التمرير: {prompterSpeed}x</span>
            <input
              type="range"
              min={1}
              max={6}
              value={prompterSpeed}
              onChange={(e) => setPrompterSpeed(Number(e.target.value))}
              className="flex-1 accent-amber-400"
            />
            <button
              type="button"
              onClick={() => {
                setPrompterOpen(true);
                setPrompterPlaying(true);
              }}
              className="px-3 py-1.5 rounded-xl bg-emerald-500 text-black font-black"
            >
              ▶ فتح ملء الشاشة
            </button>
          </div>
        </div>
      )}

      {/* Phase 29: Export Quality Estimator */}
      {sub === "export" && (
        <div className="space-y-2 text-[10px]">
          <div className="flex gap-1.5">
            {(["720p", "1080p"] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setExportRes(r)}
                className={`flex-1 py-1.5 rounded-xl font-black border ${
                  exportRes === r
                    ? "bg-emerald-500/25 border-emerald-400 text-emerald-200"
                    : "bg-white/[0.04] border-white/10 text-white/70"
                }`}
              >
                {r === "1080p" ? "🎬 Full HD 1080p" : "⚡ Fast 720p"}
              </button>
            ))}
          </div>
          <div className="rounded-xl bg-white/[0.03] border border-white/10 p-2.5 flex items-center justify-between">
            <span className="text-white/75">
              المدة: <b>{durSec} ثانية</b> • الجودة: <b>{exportRes}</b>
            </span>
            <span className="text-amber-300 font-black">حجم تقديري ≈ {estMb} MB</span>
          </div>
        </div>
      )}

      {/* Fullscreen Teleprompter Overlay */}
      {prompterOpen && (
        <div className="fixed inset-0 z-[120] bg-black/95 flex flex-col p-4">
          <div className="flex items-center justify-between pb-3 border-b border-white/15">
            <button
              type="button"
              onClick={() => setPrompterPlaying((p) => !p)}
              className="px-4 py-2 rounded-xl bg-amber-400 text-black font-black text-xs"
            >
              {prompterPlaying ? "⏸ إيقاف مؤقت" : "▶ استكمال"}
            </button>
            <button
              type="button"
              onClick={() => {
                setPrompterPlaying(false);
                setPrompterOpen(false);
              }}
              className="px-3 py-2 rounded-xl bg-white/10 text-white font-bold text-xs"
            >
              ✕ إغلاق
            </button>
          </div>
          <div
            ref={prompterRef}
            className="flex-1 overflow-y-auto py-16 px-4 text-right text-2xl sm:text-3xl font-black leading-[2] text-white whitespace-pre-line"
          >
            {prompterText.trim() || "أضف نص السكريبت أولاً للبدء في القراءة أمام الكاميرا."}
          </div>
        </div>
      )}
    </div>
  );
}
