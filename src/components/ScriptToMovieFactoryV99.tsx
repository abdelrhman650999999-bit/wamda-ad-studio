"use client";

import React, { useRef, useState } from "react";

export interface AssembledMovieSceneV99 {
  id: string;
  sceneNumber: number;
  chapterTitle: string;
  durationSec: number;
  narration: string;
  captionShort: string;
  dataUrl: string;
  cameraMotion: string;
  transitionOut: string;
  sfxCue: string;
}

export interface FullMoviePayloadV99 {
  movieTitle: string;
  chapters: string[];
  totalDurationSec: number;
  scenes: AssembledMovieSceneV99[];
}

interface Props {
  ratio: "9:16" | "16:9" | "1:1" | "4:5";
  isEn?: boolean;
  onLoadFullMovieToTimeline: (movie: FullMoviePayloadV99) => void;
}

const MOVIE_STYLES = [
  { id: "daheeh_cinema", icon: "🎬", ar: "وثائقي سينمائي", subAr: "أسلوب نتفلكس والدحيح", en: "Netflix Documentary", subEn: "Sharp documentary look" },
  { id: "pixar3d", icon: "🧸", ar: "فيلم 3D بيكسار", subAr: "ألوان ساحرة وإضاءة ناعمة", en: "3D Pixar Film", subEn: "Vibrant 3D cinema" },
  { id: "anime_cinema", icon: "⚡", ar: "أنمي سينمائي", subAr: "تفاصيل حادة ودرامية", en: "Anime Cinema", subEn: "High-detail anime" },
  { id: "islamic_story", icon: "🌙", ar: "قصص تاريخية وإسلامية", subAr: "وقار وفخامة بصرية", en: "Historical / Islamic", subEn: "Respectful epic tone" },
  { id: "engraved4k", icon: "🏛️", ar: "ملحمي فاخر 4K", subAr: "عمق وتباين سينمائي", en: "Epic Engraved 4K", subEn: "Ultra-crisp 4K epic" },
];

const DURATION_OPTIONS = [
  { mins: 5.5, scenesCount: 24, labelAr: "5.5 دقيقة", subAr: "24 مشهد سينمائي", labelEn: "5.5 min", subEn: "24 scenes" },
  { mins: 7, scenesCount: 30, labelAr: "7 دقائق", subAr: "30 مشهد سينمائي", labelEn: "7 min", subEn: "30 scenes" },
  { mins: 10, scenesCount: 38, labelAr: "10 دقائق", subAr: "38 مشهد كامل", labelEn: "10 min", subEn: "38 scenes" },
];

const QUICK_SCRIPT_TEMPLATES = [
  {
    id: "doc",
    icon: "🧠",
    labelAr: "وثائقي شيّق",
    text: "في لحظة واحدة ممكن فكرة بسيطة تغير تاريخ العالم كله.\nالنهاردة هنفتح ملف واحد من أغرب الأسرار اللي غيرت حياة الملايين.\nالبداية كانت في ليلة هادية، لما محدش كان مصدق إن المحاولة دي ممكن تنجح.\nلكن مع كل خطوة، بدأت الصورة تبان أوضح، والتفاصيل الصغيرة صنعت الفرق الكبير.\nوفي النهاية، الدرس الحقيقي إن الاستمرار هو السر اللي بيصنع المعجزات.",
  },
  {
    id: "history",
    icon: "🕌",
    labelAr: "قصة تاريخية",
    text: "من قلب الصحراء الواسعة، طلعت قصة صبر وحكمة فضلت عايشة لمئات السنين.\nفي وقت كانت فيه التحديات أكبر من أي تصور، وقف أصحاب العزيمة بثبات.\nالقرار مكنش سهل، لكن الإيمان بالهدف خلاهم يشوفوا النور وسط العتمة.\nومع شروق الفجر، اتغير المسار تماماً وبدأت صفحة جديدة من المجد.\nقصة بتفكرنا كل يوم إن القوة الحقيقية بتبدأ من جوه الإنسان.",
  },
  {
    id: "motivation",
    icon: "🔥",
    labelAr: "تحفيزي سينمائي",
    text: "كل الناس بتشوف لحظة النجاح، لكن محدش بيشوف الساعات اللي قضيتها لوحدك بتحاول.\nفي أيام هتحس فيها إن الطريق طويل، وإن التعب مش باينله نتيجة.\nبس الحقيقة إن كل خطوة صغيرة بتبني جواك نسخة أقوى بكتير.\nما تستسلمش في آخر متر قبل ما توصل لحلمك.\nابدأ النهاردة، حتى لو بخطوة واحدة، وخلي بكرة يشهد على إصرارك.",
  },
];

async function compressOptionalFace(file: File): Promise<{ base64: string; mimeType: string; preview: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("read failed"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("img failed"));
      img.onload = () => {
        const sc = Math.min(1, 640 / Math.max(img.width, img.height));
        const c = document.createElement("canvas");
        c.width = Math.max(64, Math.round(img.width * sc));
        c.height = Math.max(64, Math.round(img.height * sc));
        const ctx = c.getContext("2d");
        if (!ctx) return reject(new Error("no ctx"));
        ctx.drawImage(img, 0, 0, c.width, c.height);
        const url = c.toDataURL("image/jpeg", 0.86);
        resolve({
          base64: url.replace(/^data:image\/jpeg;base64,/, ""),
          mimeType: "image/jpeg",
          preview: url,
        });
      };
      img.src = String(reader.result || "");
    };
    reader.readAsDataURL(file);
  });
}

export default function ScriptToMovieFactoryV99({ ratio, isEn = false, onLoadFullMovieToTimeline }: Props) {
  const [scriptText, setScriptText] = useState("");
  const [visualStyle, setVisualStyle] = useState("daheeh_cinema");
  const [targetMinutes, setTargetMinutes] = useState(5.5);
  const [showFaceOption, setShowFaceOption] = useState(false);
  const [heroFaceBase64, setHeroFaceBase64] = useState("");
  const [heroFaceMime, setHeroFaceMime] = useState("image/jpeg");
  const [heroFacePreview, setHeroFacePreview] = useState("");

  const [building, setBuilding] = useState(false);
  const [statusText, setStatusText] = useState("");
  const [progressPct, setProgressPct] = useState(0);
  const [errorMsg, setErrorMsg] = useState("");
  const [movieResult, setMovieResult] = useState<FullMoviePayloadV99 | null>(null);
  const [loadedToTimeline, setLoadedToTimeline] = useState(false);
  const cancelRef = useRef(false);

  const wordCount = scriptText
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  const activeStep = movieResult ? 3 : scriptText.trim().length >= 25 ? 2 : 1;

  const handleFaceFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    try {
      const res = await compressOptionalFace(f);
      setHeroFaceBase64(res.base64);
      setHeroFaceMime(res.mimeType);
      setHeroFacePreview(res.preview);
    } catch {
      setErrorMsg(isEn ? "Could not read hero photo." : "تعذر قراءة صورة البطل.");
    } finally {
      e.target.value = "";
    }
  };

  const handleBuildFullMovie = async () => {
    if (scriptText.trim().length < 25) {
      setErrorMsg(
        isEn
          ? "Write at least a few lines (or pick a ready template above)."
          : "اكتب سطرين على الأقل للسكربت (أو اضغط على قالب جاهز فوق عشان تجرب فوراً)."
      );
      return;
    }

    cancelRef.current = false;
    setBuilding(true);
    setErrorMsg("");
    setMovieResult(null);
    setLoadedToTimeline(false);
    setProgressPct(6);
    setStatusText(isEn ? "Writing cinematic storyboard & chapters..." : "🎬 جاري تقسيم السكربت لفصول ومشاهد سينمائية...");

    try {
      const bpRes = await fetch("/api/script-to-movie-v99", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          scriptText: scriptText.trim(),
          targetMinutes,
          visualStyle,
          hasHeroFace: Boolean(heroFaceBase64),
          ratio,
        }),
      });
      const bpData = await bpRes.json();
      if (!bpRes.ok || !bpData?.ok || !Array.isArray(bpData.scenes)) {
        setErrorMsg(bpData?.error || (isEn ? "Could not build storyboard." : "تعذر تجهيز خطة الفيلم حالياً."));
        setBuilding(false);
        return;
      }

      const blueprintScenes = bpData.scenes as Array<{
        sceneNumber: number;
        chapterTitle: string;
        durationSec: number;
        narration: string;
        captionShort: string;
        visualPrompt: string;
        cameraMotion: string;
        transitionOut: string;
        sfxCue: string;
      }>;

      const assembled: AssembledMovieSceneV99[] = [];
      const total = blueprintScenes.length;
      const batchSize = 3;

      for (let i = 0; i < total; i += batchSize) {
        if (cancelRef.current) break;
        const batch = blueprintScenes.slice(i, i + batchSize);
        setStatusText(
          isEn
            ? `Rendering scenes ${i + 1}–${Math.min(i + batchSize, total)} of ${total}...`
            : `🎨 جاري تصوير المشاهد ${i + 1} إلى ${Math.min(i + batchSize, total)} من ${total}...`
        );

        const renderedBatch = await Promise.all(
          batch.map(async (sc) => {
            try {
              if (heroFaceBase64 && sc.sceneNumber % 3 === 1) {
                const fr = await fetch("/api/face-scene-v98", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    faceBase64: heroFaceBase64,
                    faceMimeType: heroFaceMime,
                    scenePrompt: sc.visualPrompt,
                    stylePreset: "hollywoodAction",
                    ratio,
                    sceneCount: 1,
                  }),
                });
                const fd = await fr.json();
                if (fr.ok && fd?.ok && fd.scenes?.[0]?.dataUrl) {
                  return {
                    id: `movie_v99_s${sc.sceneNumber}`,
                    sceneNumber: sc.sceneNumber,
                    chapterTitle: sc.chapterTitle,
                    durationSec: sc.durationSec,
                    narration: sc.narration,
                    captionShort: sc.captionShort,
                    dataUrl: fd.scenes[0].dataUrl as string,
                    cameraMotion: sc.cameraMotion,
                    transitionOut: sc.transitionOut,
                    sfxCue: sc.sfxCue,
                  };
                }
              }

              const sr = await fetch("/api/scene-art", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  prompt: sc.visualPrompt,
                  style: visualStyle,
                  ratio,
                  title: sc.captionShort,
                }),
              });
              const sd = await sr.json();
              const url = sd?.imageUrl || sd?.dataUrl || sd?.url || "";
              if (url) {
                return {
                  id: `movie_v99_s${sc.sceneNumber}`,
                  sceneNumber: sc.sceneNumber,
                  chapterTitle: sc.chapterTitle,
                  durationSec: sc.durationSec,
                  narration: sc.narration,
                  captionShort: sc.captionShort,
                  dataUrl: url as string,
                  cameraMotion: sc.cameraMotion,
                  transitionOut: sc.transitionOut,
                  sfxCue: sc.sfxCue,
                };
              }
            } catch {
              // Skip failed individual scene cleanly
            }
            return null;
          })
        );

        for (const item of renderedBatch) {
          if (item) assembled.push(item);
        }
        setProgressPct(Math.min(98, Math.round(((i + batch.length) / total) * 100)));
      }

      if (assembled.length === 0) {
        setErrorMsg(isEn ? "No scenes could be rendered." : "لم يتم توليد مشاهد بسبب ضغط الاتصال، جرّب تاني.");
        setBuilding(false);
        return;
      }

      const totalSec = assembled.reduce((acc, s) => acc + (s.durationSec || 12), 0);
      setMovieResult({
        movieTitle: bpData.movieTitle || "فيلم ومضة السينمائي",
        chapters: Array.isArray(bpData.chapters) ? bpData.chapters : [],
        totalDurationSec: Math.round(totalSec),
        scenes: assembled,
      });
      setProgressPct(100);
      setStatusText(
        isEn
          ? `✅ Movie ready: ${assembled.length} scenes (${Math.round(totalSec / 60)} min)`
          : `✅ فيلمك جاهز: ${assembled.length} مشهد سينمائي (${(totalSec / 60).toFixed(1)} دقيقة)`
      );
    } catch {
      setErrorMsg(isEn ? "Connection error during movie build." : "حصل خطأ اتصال أثناء بناء الفيلم، جرّب تاني.");
    } finally {
      setBuilding(false);
    }
  };

  return (
    <div
      dir={isEn ? "ltr" : "rtl"}
      className="rounded-3xl bg-gradient-to-b from-[#0d1324] via-[#0a0d18] to-[#070910] border border-indigo-400/35 p-4 sm:p-5 space-y-5 shadow-[0_20px_60px_rgba(0,0,0,0.65)]"
    >
      {/* Header + 3-Step Director Rail */}
      <div className="space-y-3 border-b border-white/10 pb-4">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-indigo-500/20 border border-indigo-400/40 text-[11px] font-black text-indigo-200">
              <span>🎞️</span>
              <span>{isEn ? "FULL MOVIE FACTORY PRO" : "مصنع الأفلام السينمائية (+5 دقائق)"}</span>
            </div>
            <h3 className="text-base sm:text-lg font-black text-white leading-snug">
              {isEn ? "Turn Any Script Into a Multi-Chapter Movie" : "حوّل أي سكربت لفيلم كامل متقسم فصول ومشاهد"}
            </h3>
            <p className="text-xs text-white/60 leading-relaxed">
              {isEn
                ? "Auto-builds 24–38 timed scenes, synced Arabic captions, chapter titles & pure cinema SFX (ZERO music)."
                : "بيبني من 24 لـ 38 مشهد متزامن مع كابشن احترافي وفصول ومؤثرات سينمائية فقط (بدون موسيقى نهائياً)."}
            </p>
          </div>
          <span className="shrink-0 px-2.5 py-1 rounded-xl bg-emerald-500/15 border border-emerald-400/30 text-[10px] font-black text-emerald-300">
            🔇 بدون موسيقى
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {[
            { n: 1, ar: "1. السكربت", en: "1. Script" },
            { n: 2, ar: "2. الإخراج والمدة", en: "2. Style" },
            { n: 3, ar: "3. الفيلم الكامل", en: "3. Movie" },
          ].map((st) => {
            const done = activeStep > st.n;
            const current = activeStep === st.n;
            return (
              <div
                key={st.n}
                className={`rounded-xl px-2.5 py-2 text-center text-xs font-black border transition ${
                  current
                    ? "bg-indigo-500/25 border-indigo-400/60 text-indigo-100"
                    : done
                    ? "bg-emerald-500/15 border-emerald-400/40 text-emerald-200"
                    : "bg-white/[0.03] border-white/10 text-white/45"
                }`}
              >
                {done ? "✅ " : ""}
                {isEn ? st.en : st.ar}
              </div>
            );
          })}
        </div>
      </div>

      {/* STEP 1: Script Editor + 1-Tap Templates */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <span className="text-xs font-black text-white">
            ✍️ {isEn ? "Step 1 • Paste or Write Your Script" : "الخطوة 1 • اكتب السكربت أو اختار قالب جاهز للتجربة"}
          </span>
          <span className="text-[11px] font-bold text-indigo-300">
            {wordCount > 0 ? `${wordCount} كلمة` : isEn ? "Ready" : "جاهز للكتابة"}
          </span>
        </div>

        {/* 1-Tap Sample Templates */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {QUICK_SCRIPT_TEMPLATES.map((tpl) => (
            <button
              key={tpl.id}
              type="button"
              onClick={() => {
                setScriptText(tpl.text);
                setErrorMsg("");
              }}
              className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-500/15 hover:bg-indigo-500/25 border border-indigo-400/35 text-xs font-bold text-indigo-100 transition"
            >
              <span>{tpl.icon}</span>
              <span>{tpl.labelAr}</span>
            </button>
          ))}
        </div>

        <textarea
          rows={5}
          value={scriptText}
          onChange={(e) => setScriptText(e.target.value)}
          placeholder={
            isEn
              ? "Paste your story, documentary script, or topic here..."
              : "الصق هنا قصتك أو السكربت بتاعك (كل سطر هيتحول لمشهد سينمائي متكامل)..."
          }
          className="w-full rounded-2xl bg-black/60 border border-white/15 focus:border-indigo-400/70 outline-none px-3.5 py-3 text-xs sm:text-sm text-white placeholder:text-white/40 leading-relaxed"
        />

        {/* Optional Hero Face Toggle */}
        <div className="rounded-2xl bg-white/[0.03] border border-white/10 p-3 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-white/85">
              🦸‍♂️ {isEn ? "Include your face as movie hero? (Optional)" : "عايز تظهر بملامحك كبطل في مشاهد الفيلم؟ (اختياري)"}
            </span>
            <button
              type="button"
              onClick={() => setShowFaceOption((v) => !v)}
              className={`px-3 py-1 rounded-xl text-[11px] font-black border transition ${
                showFaceOption || heroFacePreview
                  ? "bg-amber-400 text-slate-950 border-amber-300"
                  : "bg-white/10 border-white/15 text-white/75"
              }`}
            >
              {showFaceOption || heroFacePreview ? (isEn ? "Enabled" : "مفعّل") : isEn ? "Add Face" : "تفعيل"}
            </button>
          </div>

          {showFaceOption && (
            <div className="flex items-center gap-3 pt-1">
              {heroFacePreview && (
                <img src={heroFacePreview} alt="Hero" className="w-12 h-12 rounded-xl object-cover border border-amber-400/60" />
              )}
              <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-amber-400/20 border border-amber-400/45 text-xs font-black text-amber-200 cursor-pointer">
                <span>📸 {heroFacePreview ? "تغيير صورة البطل" : "اختار صورتك من الموبايل"}</span>
                <input type="file" accept="image/*" onChange={handleFaceFile} className="hidden" />
              </label>
              {heroFacePreview && (
                <button
                  type="button"
                  onClick={() => {
                    setHeroFaceBase64("");
                    setHeroFacePreview("");
                  }}
                  className="text-[11px] font-bold text-rose-300"
                >
                  حذف
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* STEP 2: Visual Style + Duration */}
      <div className="space-y-4">
        <div className="space-y-2">
          <span className="text-xs font-black text-white">
            🎨 {isEn ? "Step 2 • Film Visual Style" : "الخطوة 2 • الستايل البصري للفيلم"}
          </span>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {MOVIE_STYLES.map((st) => {
              const selected = visualStyle === st.id;
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setVisualStyle(st.id)}
                  className={`text-right rounded-2xl p-3 border transition ${
                    selected
                      ? "bg-indigo-500/25 border-indigo-400 shadow-lg"
                      : "bg-white/[0.03] border-white/10 hover:bg-white/[0.06]"
                  }`}
                >
                  <div className="flex items-center gap-1.5">
                    <span className="text-base">{st.icon}</span>
                    <span className={`text-xs font-black ${selected ? "text-indigo-100" : "text-white"}`}>
                      {isEn ? st.en : st.ar}
                    </span>
                  </div>
                  <p className="text-[10px] text-white/55 mt-1">{isEn ? st.subEn : st.subAr}</p>
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-2">
          <span className="text-xs font-black text-white">
            ⏱️ {isEn ? "Target Duration" : "مدة الفيلم وعدد المشاهد"}
          </span>
          <div className="grid grid-cols-3 gap-2">
            {DURATION_OPTIONS.map((opt) => {
              const selected = targetMinutes === opt.mins;
              return (
                <button
                  key={opt.mins}
                  type="button"
                  onClick={() => setTargetMinutes(opt.mins)}
                  className={`rounded-2xl p-2.5 text-center border transition ${
                    selected
                      ? "bg-amber-400 text-slate-950 border-amber-300 shadow-lg"
                      : "bg-white/[0.03] border-white/10 text-white/80"
                  }`}
                >
                  <div className="text-xs font-black">{isEn ? opt.labelEn : opt.labelAr}</div>
                  <div className={`text-[10px] mt-0.5 ${selected ? "text-slate-900/80 font-bold" : "text-white/50"}`}>
                    {isEn ? opt.subEn : opt.subAr}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Action Button */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleBuildFullMovie}
            disabled={building}
            className="flex-1 py-3.5 px-5 rounded-2xl bg-gradient-to-r from-indigo-500 via-violet-500 to-amber-400 text-white font-black text-sm shadow-[0_12px_30px_rgba(99,102,241,0.35)] active:scale-[0.98] transition disabled:opacity-50"
          >
            {building
              ? isEn
                ? `⏳ Producing Movie (${progressPct}%)...`
                : `⏳ جاري إنتاج الفيلم (${progressPct}%)...`
              : isEn
              ? "🎬 Produce Full Cinema Movie Now"
              : "🎬 ابدأ إنتاج الفيلم السينمائي الكامل الآن"}
          </button>

          {building && (
            <button
              type="button"
              onClick={() => {
                cancelRef.current = true;
                setBuilding(false);
                setStatusText(isEn ? "Stopped." : "تم إيقاف التصوير.");
              }}
              className="px-4 py-3.5 rounded-2xl bg-rose-500/20 border border-rose-400/50 text-xs font-black text-rose-200"
            >
              ⏹️ إيقاف
            </button>
          )}
        </div>

        {/* Live Render Progress */}
        {(building || statusText) && (
          <div className="rounded-2xl bg-black/55 border border-indigo-400/30 p-3 space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-indigo-200">
              <span>{statusText}</span>
              <span className="font-mono text-amber-300">{progressPct}%</span>
            </div>
            <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-indigo-400 via-amber-400 to-emerald-400 transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        )}

        {errorMsg && (
          <div className="rounded-2xl bg-rose-500/15 border border-rose-400/45 px-3.5 py-2.5 text-xs font-bold text-rose-200">
            ⚠️ {errorMsg}
          </div>
        )}
      </div>

      {/* STEP 3: Visual Filmstrip Storyboard + 1-Tap Timeline Load */}
      {movieResult && movieResult.scenes.length > 0 && (
        <div className="space-y-3 pt-3 border-t border-white/10">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div>
              <h4 className="text-sm font-black text-white">{movieResult.movieTitle}</h4>
              <p className="text-[11px] text-emerald-300 font-bold">
                ✅ {movieResult.scenes.length} مشهد جاهز • المدة {(movieResult.totalDurationSec / 60).toFixed(1)} دقيقة
              </p>
            </div>
          </div>

          {/* Horizontal Filmstrip Preview */}
          <div className="flex gap-2.5 overflow-x-auto pb-2">
            {movieResult.scenes.map((sc) => (
              <div
                key={sc.id}
                className="shrink-0 w-32 rounded-2xl overflow-hidden bg-black/70 border border-white/15 flex flex-col"
              >
                <div className="relative w-full aspect-[9/16] bg-black">
                  <img src={sc.dataUrl} alt={sc.captionShort} className="w-full h-full object-cover" />
                  <span className="absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded-md bg-black/75 text-[10px] font-black text-amber-300">
                    مشهد {sc.sceneNumber}
                  </span>
                  <span className="absolute bottom-1.5 left-1.5 px-1.5 py-0.5 rounded-md bg-black/75 text-[9px] font-bold text-white/90">
                    {sc.durationSec}ث
                  </span>
                </div>
                <div className="p-2 space-y-0.5">
                  <div className="text-[10px] font-black text-indigo-300 truncate">{sc.chapterTitle}</div>
                  <div className="text-[10px] text-white/75 line-clamp-2 leading-snug">{sc.captionShort}</div>
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() => {
              onLoadFullMovieToTimeline(movieResult);
              setLoadedToTimeline(true);
            }}
            className="w-full py-3.5 px-5 rounded-2xl bg-gradient-to-r from-emerald-400 to-teal-500 text-slate-950 font-black text-sm shadow-xl active:scale-[0.98] transition"
          >
            {loadedToTimeline
              ? isEn
                ? "✅ Full Movie Loaded on Timeline!"
                : "✅ تم تحميل الفيلم بالكامل على تايم لاين المونتاج!"
              : isEn
              ? "🚀 Load Full Movie Into Montage Timeline"
              : "🚀 حمّل الفيلم الكامل على تايم لاين المونتاج الآن"}
          </button>
        </div>
      )}
    </div>
  );
}
