"use client";
import WamdaDhikrBatch40 from "./WamdaDhikrBatch40";

import React, { useState } from "react";

interface WamdaQuranStudio40Props {
  isEn: boolean;
  activeSurahName: string;
  fromAyah: number;
  toAyah: number;
}

const VERIFIED_AYAHS = [
  {
    id: "sharh56",
    surah: "سورة الشرح — الآيتان 5–6",
    ar: "فَإِنَّ مَعَ الْعُسْرِ يُسْرًا ۝ إِنَّ مَعَ الْعُسْرِ يُسْرًا",
    tafsir: "بشارة ربانية مؤكدة بأن بعد كل شدة وضيق فرجاً قريباً ويسراً عظيماً.",
    en: "For indeed, with hardship will be ease. Indeed, with hardship will be ease.",
  },
  {
    id: "baqarah186",
    surah: "سورة البقرة — آية 186",
    ar: "وَإِذَا سَأَلَكَ عِبَادِي عَنِّي فَإِنِّي قَرِيبٌ ۖ أُجِيبُ دَعْوَةَ الدَّاعِ إِذَا دَعَانِ",
    tafsir: "طمأنينة للمؤمن بأن الله قريب سميع للدعاء يجيب من دعاه بصدق وإخلاص.",
    en: "And when My servants ask you concerning Me — indeed I am near. I respond to the invocation of the supplicant when he calls upon Me.",
  },
  {
    id: "rad28",
    surah: "سورة الرعد — آية 28",
    ar: "أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ",
    tafsir: "سكينة القلب وطمأنينة النفس تتحقق بذكر الله تعالى وتلاوة كتابه.",
    en: "Unquestionably, by the remembrance of Allah hearts are assured.",
  },
  {
    id: "talaq3",
    surah: "سورة الطلاق — آية 3",
    ar: "وَمَن يَتَوَكَّلْ عَلَى اللَّهِ فَهُوَ حَسْبُهُ",
    tafsir: "من اعتمد على الله وفوّض أمره إليه كفاه الله كل ما أهمّه.",
    en: "And whoever relies upon Allah — then He is sufficient for him.",
  },
  {
    id: "zumar53",
    surah: "سورة الزمر — آية 53",
    ar: "لَا تَقْنَطُوا مِن رَّحْمَةِ اللَّهِ ۚ إِنَّ اللَّهَ يَغْفِرُ الذُّنُوبَ جَمِيعًا",
    tafsir: "نداء رحمة وأمل للتائبين بعدم اليأس من مغفرة الله الواسعة.",
    en: "Do not despair of the mercy of Allah. Indeed, Allah forgives all sins.",
  },
];

const CALM_THEMES = [
  { id: "night", label: "🌌 ليل ونجوم", c1: "#050914", c2: "#16213e", accent: "#fcd34d" },
  { id: "emerald", label: "🕌 زمردي هادئ", c1: "#041c17", c2: "#0b3b2e", accent: "#6ee7b7" },
  { id: "ocean", label: "🌊 غروب البحر", c1: "#081c2e", c2: "#123456", accent: "#7dd3fc" },
  { id: "desert", label: "🌅 فجر دافئ", c1: "#1c1208", c2: "#3b2314", accent: "#fdba74" },
  { id: "mist", label: "⛰️ جبال ضبابية", c1: "#111827", c2: "#273449", accent: "#e2e8f0" },
  { id: "parchment", label: "📜 مخطوطة ذهبية", c1: "#1a140d", c2: "#2e2418", accent: "#fde68a" },
];

export default function WamdaQuranStudio40({
  isEn,
  activeSurahName,
  fromAyah,
  toAyah,
}: WamdaQuranStudio40Props) {
  const [open, setOpen] = useState(false);
  const [ayahIdx, setAyahIdx] = useState(0);
  const [themeIdx, setThemeIdx] = useState(1);
  const [showTafsir, setShowTafsir] = useState(true);
  const [showEnTrans, setShowEnTrans] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const ayah = VERIFIED_AYAHS[ayahIdx];
  const theme = CALM_THEMES[themeIdx];
  const ayahCount = Math.max(1, toAyah - fromAyah + 1);
  const estRecitationSec = ayahCount * 7;

  const flash = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2000);
  };

  const downloadAyahCardPng = (portrait: boolean) => {
    if (typeof document === "undefined") return;
    const canvas = document.createElement("canvas");
    canvas.width = portrait ? 1080 : 1080;
    canvas.height = portrait ? 1920 : 1080;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    grad.addColorStop(0, theme.c1);
    grad.addColorStop(1, theme.c2);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle decorative frame
    ctx.strokeStyle = theme.accent;
    ctx.globalAlpha = 0.45;
    ctx.lineWidth = 6;
    ctx.strokeRect(48, 48, canvas.width - 96, canvas.height - 96);
    ctx.globalAlpha = 1;

    // Surah header
    ctx.fillStyle = theme.accent;
    ctx.font = "700 34px Cairo, Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.direction = "rtl";
    ctx.fillText(ayah.surah, canvas.width / 2, portrait ? 420 : 210);

    // Ayah text (wrapped cleanly)
    ctx.fillStyle = "#ffffff";
    ctx.font = portrait ? "700 66px Amiri, serif" : "700 58px Amiri, serif";
    const words = ayah.ar.split(" ");
    const lines: string[] = [];
    let current = "";
    for (const w of words) {
      const test = current ? `${current} ${w}` : w;
      if (ctx.measureText(test).width > canvas.width - 180) {
        lines.push(current);
        current = w;
      } else {
        current = test;
      }
    }
    if (current) lines.push(current);

    const startY = portrait ? 760 : 440;
    lines.forEach((ln, i) => {
      ctx.fillText(ln, canvas.width / 2, startY + i * (portrait ? 110 : 94));
    });

    // Optional brief Tafsir or English meaning
    const extraY = startY + lines.length * (portrait ? 110 : 94) + 70;
    if (showTafsir) {
      ctx.fillStyle = "#cbd5e1";
      ctx.font = "600 30px Cairo, Arial, sans-serif";
      ctx.fillText(ayah.tafsir.slice(0, 68), canvas.width / 2, extraY);
    }
    if (showEnTrans) {
      ctx.fillStyle = "#94a3b8";
      ctx.font = "500 26px Arial, sans-serif";
      ctx.direction = "ltr";
      ctx.fillText(ayah.en.slice(0, 74), canvas.width / 2, extraY + 56);
    }

    const url = canvas.toDataURL("image/png");
    const a = document.createElement("a");
    a.href = url;
    a.download = `wamda-quran-${ayah.id}-${portrait ? "9x16" : "1x1"}.png`;
    a.click();
    flash(isEn ? "Quran card PNG downloaded!" : "تم تحميل بطاقة الآية الكريمة بدقة عالية 🕌");
  };

  return (
    <div className="rounded-2xl bg-black/40 border border-emerald-400/25 overflow-hidden mt-3">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full px-3 py-2.5 flex items-center justify-between gap-2 text-right"
      >
        <div>
          <p className="text-[11px] font-black text-emerald-200">
            🕌 استوديو القرآن والمحتوى الهادف 4.0 (المراحل 41–50 — المسار الخامس 100%)
          </p>
          <p className="text-[10px] text-white/60">
            آيات مضبوطة بالتشكيل • 6 خلفيات هادئة (صفر موسيقى) • تفسير وترجمة • بطاقات PNG
          </p>
        </div>
        <span className="text-[10px] font-black text-emerald-300 shrink-0">
          {open ? "إخفاء ▲" : "فتح ▼"}
        </span>
      </button>

      {open && (
        <div className="px-3 pb-3 pt-2 border-t border-white/10 space-y-2.5">
          {/* Phase 42: Active Recitation Timing */}
          <div className="rounded-xl bg-emerald-500/10 border border-emerald-400/25 px-2.5 py-1.5 flex items-center justify-between text-[10px]">
            <span className="text-emerald-200 font-bold">
              السورة الحالية: {activeSurahName} ({fromAyah}–{toAyah})
            </span>
            <span className="text-white/80 font-black">
              توقيت مقترح ≈ {estRecitationSec} ثانية
            </span>
          </div>

          {/* Phase 41: Verified Ayahs */}
          <div className="flex flex-wrap gap-1">
            {VERIFIED_AYAHS.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setAyahIdx(idx)}
                className={`px-2 py-1 rounded-full text-[10px] font-bold border ${
                  ayahIdx === idx
                    ? "bg-emerald-400 text-black border-emerald-300"
                    : "bg-white/[0.04] text-white/75 border-white/10"
                }`}
              >
                {item.surah.split("—")[0].trim()}
              </button>
            ))}
          </div>

          {/* Preview Box */}
          <div
            className="rounded-2xl p-3.5 text-center space-y-1.5 border border-white/15"
            style={{ background: `linear-gradient(135deg, ${theme.c1}, ${theme.c2})` }}
          >
            <p className="text-[10px] font-bold" style={{ color: theme.accent }}>
              {ayah.surah}
            </p>
            <p className="text-base font-bold text-white leading-loose font-amiri">{ayah.ar}</p>
            {showTafsir && (
              <p className="text-[10px] text-white/80 leading-relaxed">{ayah.tafsir}</p>
            )}
            {showEnTrans && (
              <p dir="ltr" className="text-[10px] text-white/65 italic">
                {ayah.en}
              </p>
            )}
          </div>

          {/* Phase 43: Calm Background Themes */}
          <div className="flex flex-wrap gap-1">
            {CALM_THEMES.map((t, idx) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setThemeIdx(idx)}
                className={`px-2 py-1 rounded-lg text-[10px] font-bold border ${
                  themeIdx === idx
                    ? "bg-amber-400 text-black border-amber-300"
                    : "bg-white/[0.04] text-white/70 border-white/10"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* Phase 45: Tafsir & English toggles */}
          <div className="flex items-center gap-3 text-[10px] font-bold text-white/80">
            <label className="flex items-center gap-1 cursor-pointer">
              <input
                type="checkbox"
                checked={showTafsir}
                onChange={(e) => setShowTafsir(e.target.checked)}
                className="accent-emerald-400"
              />
              إظهار التفسير الميسر
            </label>
            <label className="flex items-center gap-1 cursor-pointer">
              <input
                type="checkbox"
                checked={showEnTrans}
                onChange={(e) => setShowEnTrans(e.target.checked)}
                className="accent-emerald-400"
              />
              ترجمة إنجليزية
            </label>
          </div>

          {/* Phase 44: Download PNG Cards & Copy */}
          <div className="grid grid-cols-3 gap-1.5 text-[10px] font-black">
            <button
              type="button"
              onClick={() => downloadAyahCardPng(true)}
              className="py-2 rounded-xl bg-emerald-500 text-black"
            >
              ⬇️ بطاقة ريلز 9:16
            </button>
            <button
              type="button"
              onClick={() => downloadAyahCardPng(false)}
              className="py-2 rounded-xl bg-amber-400 text-black"
            >
              ⬇️ بوست مربع 1:1
            </button>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(`${ayah.ar}\n(${ayah.surah})\n${ayah.tafsir}`);
                flash("تم نسخ الآية بالتشكيل الكامل ✅");
              }}
              className="py-2 rounded-xl bg-white/10 text-white border border-white/15"
            >
              📋 نسخ النص
            </button>
          </div>

          {toast && (
            <div className="text-[10.5px] font-bold text-emerald-300 bg-emerald-500/10 border border-emerald-400/25 rounded-xl px-2.5 py-1">
              {toast}
            </div>
          )}

          <WamdaDhikrBatch40 isEn={isEn} />
        </div>
      )}
    </div>
  );
}
