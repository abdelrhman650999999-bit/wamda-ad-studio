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
  { id: "daheeh_cinema", icon: "🎬", ar: "سينما وثائقية (نتفلكس/الدحيح)", en: "Netflix Documentary" },
  { id: "pixar3d", icon: "🧸", ar: "فيلم 3D بيكسار", en: "3D Pixar Film" },
  { id: "anime_cinema", icon: "⚡", ar: "أنمي سينمائي عالمي", en: "Anime Cinema" },
  { id: "islamic_story", icon: "🌙", ar: "قصص تاريخية/إسلامية", en: "Historical / Islamic" },
  { id: "engraved4k", icon: "🏛️", ar: "ملحمي فاخر 4K", en: "Epic Engraved 4K" },
];

const DURATION_OPTIONS = [
  { mins: 5.5, labelAr: "5.5 دقيقة (24 مشهد)", labelEn: "5.5 min (24 scenes)" },
  { mins: 7, labelAr: "7 دقائق (30 مشهد)", labelEn: "7 min (30 scenes)" },
  { mins: 10, labelAr: "10 دقائق (38 مشهد)", labelEn: "10 min (38 scenes)" },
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

export default function ScriptToMovieFactoryV99({
  ratio,
  isEn = false,
  onLoadFullMovieToTimeline,
}: Props) {
  const [scriptText, setScriptText] = useState("");
  const [targetMinutes, setTargetMinutes] = useState<number>(5.5);
  const [styleMode, setStyleMode] = useState<string>("daheeh_cinema");
  const [heroFaceB64, setHeroFaceB64] = useState<string>("");
  const [heroFacePreview, setHeroFacePreview] = useState<string>("");
  const [building, setBuilding] = useState(false);
  const [progressText, setProgressText] = useState("");
  const [progressPct, setProgressPct] = useState(0);
  const [errorMsg, setErrorMsg] = useState("");
  const [assembledMovie, setAssembledMovie] = useState<FullMoviePayloadV99 | null>(null);
  const abortRef = useRef(false);

  const handleFaceFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    try {
      const res = await compressOptionalFace(f);
      setHeroFaceB64(res.base64);
      setHeroFacePreview(res.preview);
    } catch {
      // ignore
    } finally {
      e.target.value = "";
    }
  };

  const handleBuildFullMovie = async () => {
    if (scriptText.trim().length < 10) {
      setErrorMsg(
        isEn
          ? "Paste your script or story idea first!"
          : "اكتب أو الصق الاسكربت (أو حتى فكرة القصة) الأول عشان أصنعلك الفيلم الكامل!"
      );
      return;
    }

    abortRef.current = false;
    setBuilding(true);
    setErrorMsg("");
    setAssembledMovie(null);
    setProgressPct(5);
    setProgressText(
      isEn
        ? `🧠 Directing ${targetMinutes}-min screenplay & chapters...`
        : `🧠 جاري إخراج وتقسيم اسكربت الفيلم (${targetMinutes} دقيقة) إلى مشاهد وفصول...`
    );

    try {
      // Step 1: Get 24-38 timed cinematic scenes blueprint
      const bpRes = await fetch("/api/script-to-movie-v99", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          scriptText: scriptText.trim(),
          targetMinutes,
          styleMode,
          ratio,
          adLang: isEn ? "en" : "ar",
        }),
      });
      const bpData = await bpRes.json();
      if (!bpRes.ok || !bpData?.ok || !Array.isArray(bpData.scenes)) {
        setErrorMsg(bpData?.error || "تعذر تجهيز مخطط الفيلم، جرب مرة تانية");
        setBuilding(false);
        return;
      }

      const rawScenes = bpData.scenes as Array<{
        sceneNumber: number;
        chapterTitle: string;
        durationSec: number;
        narration: string;
        captionShort: string;
        visualPromptEn: string;
        cameraMotion: string;
        transitionOut: string;
        sfxCue: string;
      }>;
      const totalScenes = rawScenes.length;
      const completed: AssembledMovieSceneV99[] = [];

      // Step 2: Progressive Parallel Batches of 3 scenes at a time (Zero Timeout, Mobile-Safe RAM!)
      const BATCH_SIZE = 3;
      for (let i = 0; i < totalScenes; i += BATCH_SIZE) {
        if (abortRef.current) break;
        const batch = rawScenes.slice(i, i + BATCH_SIZE);
        setProgressText(
          isEn
            ? `🎨 Rendering scenes ${i + 1}-${Math.min(totalScenes, i + BATCH_SIZE)} of ${totalScenes}...`
            : `🎨 جاري رسم مشاهد الفيلم ${i + 1} إلى ${Math.min(totalScenes, i + BATCH_SIZE)} من ${totalScenes} مشهد...`
        );

        const batchResults = await Promise.all(
          batch.map(async (sc) => {
            try {
              // If user uploaded their face photo, feature them in every 3rd hero scene (or all if short)
              if (heroFaceB64 && sc.sceneNumber % 2 === 1) {
                const fr = await fetch("/api/face-scene-v98", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    faceBase64: heroFaceB64,
                    faceMimeType: "image/jpeg",
                    scenePrompt: sc.visualPromptEn,
                    stylePreset: "customFree",
                    ratio,
                    sceneCount: 1,
                  }),
                });
                const fd = await fr.json();
                if (fr.ok && fd?.ok && fd.scenes?.[0]?.dataUrl) {
                  return {
                    id: `movie99-s${sc.sceneNumber}-${Date.now()}`,
                    ...sc,
                    dataUrl: String(fd.scenes[0].dataUrl),
                  };
                }
              }

              const sr = await fetch("/api/scene-art", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  title: sc.chapterTitle,
                  narration: sc.visualPromptEn,
                  mode: styleMode,
                  ratio,
                }),
              });
              const sd = await sr.json();
              if (sr.ok && sd?.dataUrl) {
                return {
                  id: `movie99-s${sc.sceneNumber}-${Date.now()}`,
                  ...sc,
                  dataUrl: String(sd.dataUrl),
                };
              }
            } catch {
              // skip failed individual scene gracefully
            }
            return null;
          })
        );

        for (const item of batchResults) {
          if (item) completed.push(item);
        }
        const pct = Math.min(98, Math.round(10 + ((i + batch.length) / totalScenes) * 88));
        setProgressPct(pct);
      }

      if (completed.length === 0) {
        setErrorMsg("تعذر رسم مشاهد الفيلم حالياً، تأكد من الاتصال وجرب مرة تانية");
        setBuilding(false);
        return;
      }

      const finalTotalSec = Math.round(completed.reduce((a, b) => a + b.durationSec, 0));
      const payload: FullMoviePayloadV99 = {
        movieTitle: String(bpData.movieTitle || "فيلم ومضة السينمائي"),
        chapters: Array.isArray(bpData.chapters) ? bpData.chapters : [],
        totalDurationSec: finalTotalSec,
        scenes: completed,
      };
      setAssembledMovie(payload);
      setProgressPct(100);
      setProgressText(
        `✅ الفيلم جاهز! ${completed.length} مشهد — المدة الإجمالية ${Math.floor(finalTotalSec / 60)}:${String(
          finalTotalSec % 60
        ).padStart(2, "0")} دقيقة`
      );
      // Automatically inject the complete 5+ minute movie directly onto the Montage Timeline!
      onLoadFullMovieToTimeline(payload);
    } catch {
      setErrorMsg("حصل خطأ أثناء تجميع الفيلم الكامل");
    } finally {
      setBuilding(false);
    }
  };

  return (
    <div className="rounded-2xl bg-gradient-to-br from-indigo-950/75 via-slate-950/95 to-amber-950/65 border border-indigo-400/55 p-3 space-y-3 shadow-2xl">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="text-[11px] font-black text-indigo-200">
          🎞️ {isEn ? "V99 Script-to-Full-Movie Factory (5–10+ Minutes)" : "مصنع الأفلام الكاملة من الاسكربت V99 (فيلم كامل يتجاوز 5 إلى 10 دقائق!)"}
        </div>
        <span className="text-[9px] px-2 py-0.5 rounded-full bg-indigo-500/35 text-indigo-100 font-black">
          V99 FULL MOVIE +5 MIN
        </span>
      </div>

      {/* Script Textarea */}
      <textarea
        rows={3}
        value={scriptText}
        onChange={(e) => setScriptText(e.target.value)}
        placeholder="الصق الاسكربت الكامل هنا (أو اكتب فكرة الفيلم والذكاء الاصطناعي هيكتبلك السيناريو الكامل ويقسمه لـ 24-38 مشهد سينمائي بمدة تتجاوز 5 دقائق مع ترجمة متزامنة وفصول ومؤثرات صوتية بدون موسيقى)..."
        className="w-full rounded-xl bg-black/55 border border-indigo-400/35 px-3 py-2 text-[11px] text-white placeholder:text-white/40 focus:outline-none focus:border-amber-400"
      />

      {/* Duration & Optional Face Lock */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex flex-wrap gap-1">
          {DURATION_OPTIONS.map((d) => (
            <button
              key={d.mins}
              type="button"
              onClick={() => setTargetMinutes(d.mins)}
              className={`px-2.5 py-1.5 rounded-xl text-[10px] font-black border ${
                targetMinutes === d.mins
                  ? "bg-amber-400 text-slate-950 border-amber-300"
                  : "bg-white/5 border-white/15 text-white/80"
              }`}
            >
              ⏱️ {isEn ? d.labelEn : d.labelAr}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5">
          <label className="px-2.5 py-1.5 rounded-xl bg-rose-500/25 border border-rose-400/45 text-[10px] font-black text-rose-200 cursor-pointer">
            🦸‍♂️ {heroFacePreview ? "تغيير صورة البطل" : "اختياري: خلي الفيلم بصورتك"}
            <input type="file" accept="image/*" onChange={handleFaceFile} className="hidden" />
          </label>
          {heroFacePreview && (
            <button
              type="button"
              onClick={() => {
                setHeroFaceB64("");
                setHeroFacePreview("");
              }}
              className="text-[10px] px-1.5 py-1 rounded bg-white/10 text-rose-200 font-black"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* Style Presets */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-1">
        {MOVIE_STYLES.map((st) => (
          <button
            key={st.id}
            type="button"
            onClick={() => setStyleMode(st.id)}
            className={`py-1.5 px-2 rounded-xl text-[9px] font-black border ${
              styleMode === st.id
                ? "bg-indigo-400 text-slate-950 border-indigo-300"
                : "bg-white/5 border-white/10 text-white/80"
            }`}
          >
            {st.icon} {isEn ? st.en : st.ar}
          </button>
        ))}
      </div>

      {/* Action Button + Live Progress */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={handleBuildFullMovie}
          disabled={building}
          className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 via-violet-500 to-amber-500 text-white font-black text-[12px] shadow-lg disabled:opacity-55 transition"
        >
          {building
            ? "⏳ جاري إنتاج الفيلم الكامل..."
            : `🎬 اصنع فيلم كامل (${targetMinutes} دقيقة) وأنزله على التايم لاين!`}
        </button>
        {building && (
          <button
            type="button"
            onClick={() => {
              abortRef.current = true;
            }}
            className="px-3 py-2.5 rounded-xl bg-rose-500/30 border border-rose-400/50 text-[10px] font-black text-rose-200"
          >
            ⏹️ إيقاف
          </button>
        )}
      </div>

      {(building || progressPct > 0) && (
        <div className="space-y-1 bg-black/40 p-2 rounded-xl border border-white/10">
          <div className="flex items-center justify-between text-[10px] font-black text-amber-200">
            <span>{progressText}</span>
            <span>{progressPct}%</span>
          </div>
          <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-indigo-400 via-fuchsia-400 to-amber-400 transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      )}

      {errorMsg && (
        <div className="rounded-xl bg-rose-500/20 border border-rose-400/40 px-3 py-2 text-[10px] font-bold text-rose-200">
          ⚠️ {errorMsg}
        </div>
      )}

      {assembledMovie && (
        <div className="flex items-center justify-between gap-2 flex-wrap bg-emerald-500/15 border border-emerald-400/40 rounded-xl px-3 py-2">
          <div className="text-[10px] font-black text-emerald-200">
            🎬 «{assembledMovie.movieTitle}» — {assembledMovie.scenes.length} مشهد ({Math.floor(assembledMovie.totalDurationSec / 60)}:
            {String(assembledMovie.totalDurationSec % 60).padStart(2, "0")} دقيقة) جاهز على التايم لاين!
          </div>
          <button
            type="button"
            onClick={() => onLoadFullMovieToTimeline(assembledMovie)}
            className="px-2.5 py-1 rounded-lg bg-emerald-400 text-slate-950 text-[10px] font-black"
          >
            🔄 إعادة تحميل للتايم لاين
          </button>
        </div>
      )}
    </div>
  );
}
