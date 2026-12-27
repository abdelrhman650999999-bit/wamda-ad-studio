"use client";
import WamdaBrandIdentity40 from "./WamdaBrandIdentity40";

import React, { useMemo, useState } from "react";

interface WamdaYouTubeStudio40Props {
  isEn: boolean;
}

function scoreTitle(t: string): number {
  const s = t.trim();
  if (!s) return 0;
  let pts = 30;
  if (s.length >= 25 && s.length <= 62) pts += 25;
  else if (s.length > 10) pts += 12;
  if (/\d/.test(s)) pts += 15;
  if (/(سر|خطأ|أفضل|كيف|ازاي|إزاي|توقف|مقارنة|حقيقة|بدون|مجاناً|دليل|how|why|best|top|stop|secret)/i.test(s)) {
    pts += 20;
  }
  if (/[!؟?]/.test(s)) pts += 10;
  return Math.min(100, pts);
}

export default function WamdaYouTubeStudio40({ isEn }: WamdaYouTubeStudio40Props) {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<"ab" | "chapters" | "relight" | "carousel">("ab");
  const [toast, setToast] = useState<string | null>(null);

  // Phases 51-52: A/B Title Battle
  const [titleA, setTitleA] = useState("إزاي تعمل إعلان احترافي من موبايلك في 5 دقائق بدون موسيقى؟");
  const [titleB, setTitleB] = useState("شرح تطبيق ومضة ستوديو الجديد");

  // Phase 53: Long-Form Chapters & 90s Retention Hooks
  const [vidTopic, setVidTopic] = useState("");
  const [vidMins, setVidMins] = useState(10);

  // Phase 54: Client-Side Product Photo Relighting
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [lightFilter, setLightFilter] = useState<"studio" | "daylight" | "dramatic" | "gold">("studio");

  // Phase 55: Social Carousel Builder (1-5 Slides)
  const [carouselLines, setCarouselLines] = useState(
    "ليه 80% من الإعلانات بتفشل في أول 3 ثواني؟\nالسبب الأول: البداية المملة بدون هوك\nالسبب الثاني: عرض المواصفات بدل النتيجة\nالحل: استخدم إطار PAS + معاينة قبل الاستلام\nاحفظ البوست وابدأ طبّق النهاردة!"
  );

  const flash = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2000);
  };

  const scoreA = useMemo(() => scoreTitle(titleA), [titleA]);
  const scoreB = useMemo(() => scoreTitle(titleB), [titleB]);

  const chapters = useMemo(() => {
    const topic = vidTopic.trim() || "موضوع الفيديو";
    const stepSec = Math.max(60, Math.round((vidMins * 60) / 6));
    const names = [
      `المقدمة والوعد الرئيسي (${topic})`,
      "أكبر خطأ يقع فيه الجميع",
      "الخطوة الأولى التطبيقية (+ هوك احتفاظ)",
      "الخطوة الثانية والأسرار العملية",
      "مقارنة حية قبل وبعد التطبيق",
      "الخلاصة وخطة التنفيذ الفوري",
    ];
    return names.map((name, i) => {
      const sec = i * stepSec;
      const ts = `${String(Math.floor(sec / 60)).padStart(2, "0")}:${String(sec % 60).padStart(2, "0")}`;
      return `${ts} ${name}`;
    });
  }, [vidTopic, vidMins]);

  const filterCssMap: Record<typeof lightFilter, string> = {
    studio: "contrast(1.12) saturate(1.15) brightness(1.06)",
    daylight: "brightness(1.15) contrast(1.05) saturate(1.05)",
    dramatic: "contrast(1.28) brightness(0.95) saturate(1.18)",
    gold: "contrast(1.1) sepia(0.22) saturate(1.3) brightness(1.04)",
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setPhotoUrl(String(reader.result || ""));
    reader.readAsDataURL(file);
  };

  const downloadRelitPhoto = () => {
    if (!photoUrl || typeof document === "undefined") return;
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.naturalWidth || 1080;
      canvas.height = img.naturalHeight || 1080;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.filter = filterCssMap[lightFilter];
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const a = document.createElement("a");
      a.href = canvas.toDataURL("image/png");
      a.download = `wamda-relit-${lightFilter}-${Date.now()}.png`;
      a.click();
      flash("تم تحميل الصورة بالإضاءة الاحترافية PNG ✨");
    };
    img.src = photoUrl;
  };

  const downloadCarouselSlide = (text: string, idx: number, total: number) => {
    if (typeof document === "undefined") return;
    const canvas = document.createElement("canvas");
    canvas.width = 1080;
    canvas.height = 1080;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const grad = ctx.createLinearGradient(0, 0, 1080, 1080);
    grad.addColorStop(0, "#090c14");
    grad.addColorStop(1, "#1e1b4b");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1080, 1080);

    ctx.strokeStyle = "#f59e0b";
    ctx.lineWidth = 8;
    ctx.strokeRect(42, 42, 996, 996);

    ctx.fillStyle = "#fcd34d";
    ctx.font = "900 36px Cairo, Arial, sans-serif";
    ctx.textAlign = "right";
    ctx.direction = "rtl";
    ctx.fillText(`شريحة ${idx + 1} / ${total}`, 980, 120);

    ctx.fillStyle = "#ffffff";
    ctx.font = "900 60px Cairo, Arial, sans-serif";
    ctx.textAlign = "center";
    const words = text.split(" ");
    const lines: string[] = [];
    let cur = "";
    for (const w of words) {
      const test = cur ? `${cur} ${w}` : w;
      if (ctx.measureText(test).width > 860) {
        lines.push(cur);
        cur = w;
      } else {
        cur = test;
      }
    }
    if (cur) lines.push(cur);
    lines.forEach((ln, i) => ctx.fillText(ln, 540, 440 + i * 95));

    const a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = `wamda-carousel-slide-${idx + 1}.png`;
    a.click();
    flash(`تم تحميل الشريحة رقم ${idx + 1} بنجاح 🎨`);
  };

  const slides = carouselLines
    .split(/\n+/)
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 5);

  return (
    <div className="rounded-2xl bg-black/40 border border-blue-400/25 overflow-hidden mt-3">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full px-3 py-2.5 flex items-center justify-between gap-2 text-right"
      >
        <div>
          <p className="text-[11px] font-black text-blue-200">
            📺 استوديو يوتيوب والصور والكاروسيل 4.0 (المراحل 51–60 — المسار السادس 100%)
          </p>
          <p className="text-[10px] text-white/60">
            اختبار A/B للعناوين • فصول يوتيوب • إضاءة صور المنتجات • كاروسيل 5 شرائح
          </p>
        </div>
        <span className="text-[10px] font-black text-blue-300 shrink-0">
          {open ? "إخفاء ▲" : "فتح ▼"}
        </span>
      </button>

      {open && (
        <div className="px-3 pb-3 pt-2 border-t border-white/10 space-y-2.5">
          <div className="grid grid-cols-4 gap-1 text-[10px] font-extrabold">
            {[
              { id: "ab", label: "⚖️ اختبار A/B" },
              { id: "chapters", label: "📑 فصول 90ث" },
              { id: "relight", label: "💡 إضاءة منتج" },
              { id: "carousel", label: "🎠 كاروسيل" },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id as typeof tab)}
                className={`py-1.5 px-1 rounded-xl border text-center ${
                  tab === t.id
                    ? "bg-blue-500 text-white border-blue-300"
                    : "bg-white/[0.04] text-white/75 border-white/10"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* Phases 51-52: A/B Title Battle & Mobile Preview */}
          {tab === "ab" && (
            <div className="space-y-2 text-[10.5px]">
              <div className="space-y-1">
                <div className="flex justify-between font-bold">
                  <span className="text-amber-200">العنوان A</span>
                  <span className="text-emerald-300">قوة النقر: {scoreA}%</span>
                </div>
                <input
                  type="text"
                  value={titleA}
                  onChange={(e) => setTitleA(e.target.value)}
                  className="w-full rounded-xl bg-black/50 border border-white/15 px-2.5 py-1.5 text-white"
                />
              </div>
              <div className="space-y-1">
                <div className="flex justify-between font-bold">
                  <span className="text-indigo-200">العنوان B</span>
                  <span className="text-amber-300">قوة النقر: {scoreB}%</span>
                </div>
                <input
                  type="text"
                  value={titleB}
                  onChange={(e) => setTitleB(e.target.value)}
                  className="w-full rounded-xl bg-black/50 border border-white/15 px-2.5 py-1.5 text-white"
                />
              </div>
              <div className="rounded-xl bg-emerald-500/15 border border-emerald-400/30 p-2 text-emerald-200 font-black">
                🏆 الفائز المقترح:{" "}
                {scoreA >= scoreB ? "العنوان A" : "العنوان B"} (تقييم تقديري قبل النشر)
              </div>
            </div>
          )}

          {/* Phase 53: Long-Form Chapters */}
          {tab === "chapters" && (
            <div className="space-y-2">
              <div className="flex gap-1.5">
                <input
                  type="text"
                  value={vidTopic}
                  onChange={(e) => setVidTopic(e.target.value)}
                  placeholder="موضوع فيديو يوتيوب..."
                  className="flex-1 rounded-xl bg-black/50 border border-white/15 px-2.5 py-1.5 text-xs text-white"
                />
                <select
                  value={vidMins}
                  onChange={(e) => setVidMins(Number(e.target.value))}
                  className="rounded-xl bg-black/60 border border-white/15 px-2 text-xs text-amber-300 font-bold"
                >
                  <option value={8}>8 د</option>
                  <option value={10}>10 د</option>
                  <option value={15}>15 د</option>
                  <option value={20}>20 د</option>
                </select>
              </div>
              <pre className="rounded-xl bg-white/[0.03] border border-white/10 p-2.5 text-[10px] text-white/85 whitespace-pre-wrap font-sans">
                {chapters.join("\n")}
              </pre>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(chapters.join("\n"));
                  flash(isEn ? "Chapters copied!" : "تم نسخ فصول يوتيوب للوصف 📑");
                }}
                className="w-full py-2 rounded-xl bg-blue-500 text-white font-black text-[11px]"
              >
                📋 نسخ الفصول لوصف يوتيوب
              </button>
            </div>
          )}

          {/* Phase 54: Product Photo Relighting */}
          {tab === "relight" && (
            <div className="space-y-2">
              <input
                type="file"
                accept="image/*"
                onChange={handlePhotoUpload}
                className="block w-full text-[10px] text-white/75"
              />
              <div className="grid grid-cols-4 gap-1 text-[10px] font-bold">
                {(
                  [
                    { id: "studio", label: "✨ استوديو" },
                    { id: "daylight", label: "☀️ نهاري" },
                    { id: "dramatic", label: "🎬 درامي" },
                    { id: "gold", label: "👑 ذهبي" },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setLightFilter(f.id)}
                    className={`py-1.5 rounded-xl border ${
                      lightFilter === f.id
                        ? "bg-amber-400 text-black border-amber-300"
                        : "bg-white/[0.04] text-white/75 border-white/10"
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
              {photoUrl && (
                <div className="space-y-2">
                  <img
                    src={photoUrl}
                    alt="Preview"
                    style={{ filter: filterCssMap[lightFilter] }}
                    className="w-full max-h-44 object-contain rounded-xl bg-black/50 border border-white/10"
                  />
                  <button
                    type="button"
                    onClick={downloadRelitPhoto}
                    className="w-full py-2 rounded-xl bg-emerald-500 text-black font-black text-[11px]"
                  >
                    ⬇️ تحميل الصورة بعد تحسين الإضاءة (PNG)
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Phase 55: Social Carousel Builder */}
          {tab === "carousel" && (
            <div className="space-y-2">
              <textarea
                rows={4}
                value={carouselLines}
                onChange={(e) => setCarouselLines(e.target.value)}
                placeholder="اكتب كل شريحة كاروسيل في سطر (حتى 5 شرائح)..."
                className="w-full rounded-xl bg-black/50 border border-white/15 p-2 text-[11px] text-white"
              />
              <div className="flex flex-wrap gap-1.5">
                {slides.map((s, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => downloadCarouselSlide(s, idx, slides.length)}
                    className="px-2.5 py-1.5 rounded-xl bg-amber-400 text-black font-black text-[10px]"
                  >
                    ⬇️ شريحة {idx + 1}
                  </button>
                ))}
              </div>
            </div>
          )}

          {toast && (
            <div className="text-[10.5px] font-bold text-emerald-300 bg-emerald-500/10 border border-emerald-400/25 rounded-xl px-2.5 py-1">
              {toast}
            </div>
          )}
      <WamdaBrandIdentity40 isEn={isEn} />
        </div>
      )}
    </div>
  );
}
