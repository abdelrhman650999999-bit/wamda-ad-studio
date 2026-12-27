"use client";

import React, { useState } from "react";

interface WamdaDhikrBatch40Props {
  isEn: boolean;
}

const ADHKAR_CARDS = [
  {
    id: "morning",
    title: "☀️ أذكار الصباح",
    text: "أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ.",
  },
  {
    id: "evening",
    title: "🌙 أذكار المساء",
    text: "أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ.",
  },
  {
    id: "friday",
    title: "🕌 صلاة يوم الجمعة",
    text: "اللَّهُمَّ صَلِّ وَسَلِّمْ وَبَارِكْ عَلَى نَبِيِّنَا مُحَمَّدٍ وَعَلَى آلِهِ وَصَحْبِهِ أَجْمَعِينَ.",
  },
  {
    id: "istighfar",
    title: "🌿 الاستغفار",
    text: "أَسْتَغْفِرُ اللَّهَ الْعَظِيمَ الَّذِي لَا إِلَهَ إِلَّا هُوَ الْحَيَّ الْقَيُّومَ وَأَتُوبُ إِلَيْهِ.",
  },
];

const CAPTION_PACKS = [
  {
    label: "📖 تلاوة خاشعة",
    body: "استمع لهذه التلاوة الهادئة ودَع قلبك يطمئن بذكر الله 🌿\nشارك الفيديو لعلها تكون صدقة جارية لك ولمن تحب.\n#قرآن_كريم #تلاوة_خاشعة #راحة_نفسية #تلاوات #بدون_موسيقى",
  },
  {
    label: "☀️ أذكار يومية",
    body: "لا تنسَ نصيبك من الذكر اليوم 🤍\nردّدها الآن وذكّر بها من تحب.\n#أذكار_الصباح #أذكار_المساء #ذكر_الله #طمأنينة",
  },
  {
    label: "🕌 يوم الجمعة",
    body: "أكثروا من الصلاة على النبي ﷺ في يوم الجمعة ولا تنسوا قراءة سورة الكهف 🕌\n#يوم_الجمعة #سورة_الكهف #الصلاة_على_النبي",
  },
  {
    label: "🎙️ بودكاست هادف",
    body: "مقطع قصير يختصر فكرة نافعة ليومك (صوت واضح بدون موسيقى) 🎙️\nاحفظ المقطع للرجوع إليه.\n#محتوى_هادف #بودكاست_عربي #تطوير_الذات",
  },
];

export default function WamdaDhikrBatch40({ isEn }: WamdaDhikrBatch40Props) {
  const [sub, setSub] = useState<"adhkar" | "podcast" | "check" | "batch">("adhkar");
  const [dhikrIdx, setDhikrIdx] = useState(0);
  const [podTitle, setPodTitle] = useState("خاطرة إيمانية قصيرة");
  const [podSpeaker, setPodSpeaker] = useState("صوت واضح • بدون موسيقى");
  const [checkText, setCheckText] = useState("");
  const [toast, setToast] = useState<string | null>(null);

  const flash = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2000);
  };

  // Phase 46: Download Adhkar PNG card
  const downloadDhikrPng = () => {
    if (typeof document === "undefined") return;
    const item = ADHKAR_CARDS[dhikrIdx];
    const canvas = document.createElement("canvas");
    canvas.width = 1080;
    canvas.height = 1080;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const grad = ctx.createLinearGradient(0, 0, 1080, 1080);
    grad.addColorStop(0, "#051915");
    grad.addColorStop(1, "#0f2e28");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1080, 1080);

    ctx.strokeStyle = "#6ee7b7";
    ctx.lineWidth = 6;
    ctx.strokeRect(46, 46, 988, 988);

    ctx.fillStyle = "#fcd34d";
    ctx.font = "800 42px Cairo, Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.direction = "rtl";
    ctx.fillText(item.title, 540, 220);

    ctx.fillStyle = "#ffffff";
    ctx.font = "700 54px Amiri, serif";
    const words = item.text.split(" ");
    const lines: string[] = [];
    let cur = "";
    for (const w of words) {
      const test = cur ? `${cur} ${w}` : w;
      if (ctx.measureText(test).width > 880) {
        lines.push(cur);
        cur = w;
      } else {
        cur = test;
      }
    }
    if (cur) lines.push(cur);
    lines.forEach((ln, idx) => ctx.fillText(ln, 540, 440 + idx * 95));

    const a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = `wamda-dhikr-${item.id}.png`;
    a.click();
    flash(isEn ? "Adhkar card PNG downloaded!" : "تم تحميل بطاقة الذكر PNG بنجاح 🌿");
  };

  // Phase 47: Download Waveform Podcast Cover PNG
  const downloadPodcastCover = () => {
    if (typeof document === "undefined") return;
    const canvas = document.createElement("canvas");
    canvas.width = 1080;
    canvas.height = 1080;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = "#080b14";
    ctx.fillRect(0, 0, 1080, 1080);

    // Draw symmetric live-style waveform bars
    const heights = [60, 120, 210, 160, 280, 220, 320, 190, 260, 150, 210, 110, 70];
    heights.forEach((h, i) => {
      const x = 150 + i * 62;
      ctx.fillStyle = i % 2 === 0 ? "#10b981" : "#f59e0b";
      ctx.beginPath();
      ctx.roundRect(x, 580 - h / 2, 34, h, 17);
      ctx.fill();
    });

    ctx.fillStyle = "#ffffff";
    ctx.font = "900 58px Cairo, Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.direction = "rtl";
    ctx.fillText(podTitle.trim().slice(0, 32) || "بودكاست هادف", 540, 260);

    ctx.fillStyle = "#94a3b8";
    ctx.font = "700 34px Cairo, Arial, sans-serif";
    ctx.fillText(podSpeaker.trim().slice(0, 40) || "بدون موسيقى", 540, 330);

    const a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = `wamda-podcast-waveform-${Date.now()}.png`;
    a.click();
    flash("تم تحميل غلاف البودكاست بالموجة الصوتية PNG 🎙️");
  };

  // Phase 48: Arabic Text Cleanliness & Tashkeel Audit
  const auditRes = (() => {
    const t = checkText.trim();
    if (!t) return null;
    const hasTashkeel = /[\u064B-\u0652]/.test(t);
    const hasLatin = /[A-Za-z]/.test(t);
    const hasDoubleSpaces = /\s{2,}/.test(t);
    return { hasTashkeel, hasLatin, hasDoubleSpaces, words: t.split(/\s+/).length };
  })();

  // Phase 50: Weekly 5-Reels Batch Export
  const weeklyBatch = [
    "اليوم 1 (الأحد — بعد الفجر): سورة الشرح (1–8) • خلفية فجر دافئ • كابشن: بشارة انشراح الصدر.",
    "اليوم 2 (الإثنين — المغرب): آية الكرسي (البقرة 255) • خلفية زمردي هادئ • كابشن: حصن المسلم اليومي.",
    "اليوم 3 (الثلاثاء — العشاء): سورة الرعد (آية 28) • خلفية ليل ونجوم • كابشن: طمأنينة القلوب بذكر الله.",
    "اليوم 4 (الأربعاء — الظهر): أذكار الصباح والمساء • بطاقة Amiri • كابشن: ذكّر بها من تحب.",
    "اليوم 5 (الجمعة — صباحاً): الصلاة على النبي ﷺ وسورة الكهف • خلفية مخطوطة ذهبية • كابشن: نور ما بين الجمعتين.",
  ];

  const downloadWeeklyTxt = () => {
    if (typeof document === "undefined") return;
    const content = `خطة 5 ريلز قرآن وأذكار لأسبوع كامل (بدون موسيقى)\n================================================\n\n${weeklyBatch.join("\n\n")}\n`;
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `wamda-quran-weekly-5reels.txt`;
    a.click();
    URL.revokeObjectURL(url);
    flash("تم تحميل خطة الـ 5 ريلز الأسبوعية (.TXT) 📅");
  };

  return (
    <div className="rounded-2xl bg-black/35 border border-emerald-400/25 p-2.5 space-y-2.5 mt-2">
      <p className="text-[11px] font-black text-emerald-200">
        🌿 بطاقات الأذكار والبودكاست والخطة الأسبوعية (المراحل 46–50)
      </p>

      <div className="grid grid-cols-4 gap-1 text-[10px] font-extrabold">
        {[
          { id: "adhkar", label: "📿 أذكار PNG" },
          { id: "podcast", label: "🎙️ بودكاست" },
          { id: "check", label: "🔍 مدقق نص" },
          { id: "batch", label: "📅 خطة 5 ريلز" },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setSub(t.id as typeof sub)}
            className={`py-1.5 px-1 rounded-xl border text-center ${
              sub === t.id
                ? "bg-emerald-400 text-black border-emerald-300"
                : "bg-white/[0.04] text-white/75 border-white/10"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Phase 46: Adhkar Cards */}
      {sub === "adhkar" && (
        <div className="space-y-2">
          <div className="flex flex-wrap gap-1">
            {ADHKAR_CARDS.map((c, idx) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setDhikrIdx(idx)}
                className={`px-2 py-1 rounded-full text-[10px] font-bold border ${
                  dhikrIdx === idx
                    ? "bg-amber-400 text-black border-amber-300"
                    : "bg-white/[0.04] text-white/75 border-white/10"
                }`}
              >
                {c.title}
              </button>
            ))}
          </div>
          <p className="rounded-xl bg-white/[0.03] border border-white/10 p-2.5 text-xs font-amiri text-white leading-relaxed text-center">
            {ADHKAR_CARDS[dhikrIdx].text}
          </p>
          <button
            type="button"
            onClick={downloadDhikrPng}
            className="w-full py-2 rounded-xl bg-emerald-500 text-black font-black text-[11px]"
          >
            ⬇️ تحميل بطاقة الذكر بدقة عالية (PNG)
          </button>
        </div>
      )}

      {/* Phase 47: Podcast Waveform Cover */}
      {sub === "podcast" && (
        <div className="space-y-2">
          <input
            type="text"
            value={podTitle}
            onChange={(e) => setPodTitle(e.target.value)}
            placeholder="عنوان حلقة البودكاست أو الموعظة"
            className="w-full rounded-xl bg-black/50 border border-white/15 px-2.5 py-1.5 text-xs text-white"
          />
          <input
            type="text"
            value={podSpeaker}
            onChange={(e) => setPodSpeaker(e.target.value)}
            placeholder="اسم المتحدث / القناة"
            className="w-full rounded-xl bg-black/50 border border-white/15 px-2.5 py-1.5 text-xs text-white"
          />
          <button
            type="button"
            onClick={downloadPodcastCover}
            className="w-full py-2 rounded-xl bg-amber-400 text-black font-black text-[11px]"
          >
            ⬇️ تحميل غلاف البودكاست بالموجة الصوتية (PNG)
          </button>
        </div>
      )}

      {/* Phase 48 & 49: Text Checker + Caption Packs */}
      {sub === "check" && (
        <div className="space-y-2">
          <textarea
            rows={2}
            value={checkText}
            onChange={(e) => setCheckText(e.target.value)}
            placeholder="الصق النص أو الآية للتحقق من التشكيل والمسافات قبل النشر..."
            className="w-full rounded-xl bg-black/50 border border-white/15 p-2 text-xs text-white placeholder:text-white/40"
          />
          {auditRes && (
            <div className="rounded-xl bg-white/[0.04] border border-white/10 p-2 text-[10px] space-y-0.5 text-white/80">
              <p>التشكيل: {auditRes.hasTashkeel ? "✅ موجود" : "⚠️ غير مشكّل (يفضل مراجعة المصحف)"}</p>
              <p>حروف أجنبية عارضة: {auditRes.hasLatin ? "⚠️ يوجد حروف لاتينية" : "✅ نص عربي نقي"}</p>
              <p>عدد الكلمات: <b>{auditRes.words}</b></p>
            </div>
          )}
          <div className="grid grid-cols-2 gap-1.5">
            {CAPTION_PACKS.map((cp, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(cp.body);
                  flash(`تم نسخ كابشن: ${cp.label}`);
                }}
                className="p-2 rounded-xl bg-white/[0.04] border border-white/10 text-[10px] font-bold text-emerald-200 text-right"
              >
                📋 {cp.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Phase 50: Weekly 5-Reels Batch */}
      {sub === "batch" && (
        <div className="space-y-2">
          <div className="space-y-1 max-h-40 overflow-y-auto">
            {weeklyBatch.map((line, idx) => (
              <div
                key={idx}
                className="rounded-xl bg-white/[0.03] border border-white/10 p-2 text-[10px] text-white/85"
              >
                {line}
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={downloadWeeklyTxt}
            className="w-full py-2 rounded-xl bg-emerald-500 text-black font-black text-[11px]"
          >
            ⬇️ تحميل خطة الـ 5 ريلز الأسبوعية (.TXT)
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
