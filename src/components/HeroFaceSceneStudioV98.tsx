"use client";

import React, { useState } from "react";

export interface GeneratedHeroSceneV98 {
  id: string;
  dataUrl: string;
  title: string;
  cameraMotion: string;
  transitionOut: string;
  engine?: string;
}

interface Props {
  ratio: "9:16" | "16:9" | "1:1" | "4:5";
  isEn?: boolean;
  onInjectScenesToTimeline: (scenes: GeneratedHeroSceneV98[]) => void;
}

const HERO_PRESETS = [
  {
    id: "hollywoodAction",
    icon: "🔥",
    ar: "أكشن هوليوود",
    en: "Hollywood Action",
    sampleAr: "واقف في شارع ممطر بالليل وفيه انفجارات سينمائية وشرار نار خلفي ولابس جاكيت جلد أسود بنظرة بطولية",
  },
  {
    id: "luxuryDubai",
    icon: "🏎️",
    ar: "فخامة وسيارة خارقة",
    en: "Luxury Supercar",
    sampleAr: "واقف ببدلة فخمة قدام سيارة لامبورجيني سوداء وقت الغروب مع أبراج دبي المضيئة في الخلفية",
  },
  {
    id: "stadiumHero",
    icon: "⚽",
    ar: "بطل ملعب عالمي",
    en: "Stadium Hero",
    sampleAr: "لاعب كرة قدم بيحتفل بهدف عالمي في استاد ضخم بالليل تحت الأضواء الكاشفة والأمطار والجمهور بيهتف",
  },
  {
    id: "historicalEpic",
    icon: "⚔️",
    ar: "ملحمة تاريخية",
    en: "Historical Epic",
    sampleAr: "قائد تاريخي بعباءة ملكية ودرع ذهبي واقف على قمة جبل وسط غبار المعركة وأشعة الشمس الذهبية",
  },
  {
    id: "cyberpunkNeon",
    icon: "🌆",
    ar: "سايبربانك نيون",
    en: "Cyberpunk Neon",
    sampleAr: "في مدينة مستقبلية مليانة إضاءات نيون زرقاء وبنفسجية ومطر، لابس جاكيت مستقبلي بنظرة غامضة",
  },
  {
    id: "astronautSpace",
    icon: "🚀",
    ar: "رائد فضاء",
    en: "Space Astronaut",
    sampleAr: "رائد فضاء ببدلة فضاء متطورة وخوذة شفافة بتبين ملامحي بوضوح وخلفية كوكب الأرض والنجوم",
  },
  {
    id: "anime3d",
    icon: "🎮",
    ar: "بطل 3D سينمائي",
    en: "3D Cinema Hero",
    sampleAr: "شخصية بطل فيلم 3D عالمي بنفس ملامحي بالظبط في مشهد مغامرة خيالي بإضاءة سينمائية مبهرة",
  },
  {
    id: "customFree",
    icon: "✨",
    ar: "وصف حر بالكامل",
    en: "100% Free Prompt",
    sampleAr: "",
  },
];

async function compressFaceImageToBase64(file: File): Promise<{ base64: string; mimeType: string; preview: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("read failed"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("image load failed"));
      img.onload = () => {
        const maxSide = 768;
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const w = Math.max(64, Math.round(img.width * scale));
        const h = Math.max(64, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) return reject(new Error("no canvas ctx"));
        ctx.drawImage(img, 0, 0, w, h);
        const dataUrl = canvas.toDataURL("image/jpeg", 0.9);
        const base64 = dataUrl.replace(/^data:image\/jpeg;base64,/, "");
        resolve({ base64, mimeType: "image/jpeg", preview: dataUrl });
      };
      img.src = String(reader.result || "");
    };
    reader.readAsDataURL(file);
  });
}

export default function HeroFaceSceneStudioV98({
  ratio,
  isEn = false,
  onInjectScenesToTimeline,
}: Props) {
  const [facePreview, setFacePreview] = useState<string>("");
  const [faceBase64, setFaceBase64] = useState<string>("");
  const [faceMime, setFaceMime] = useState<string>("image/jpeg");
  const [stylePreset, setStylePreset] = useState<string>("hollywoodAction");
  const [scenePrompt, setScenePrompt] = useState<string>(HERO_PRESETS[0].sampleAr);
  const [sceneCount, setSceneCount] = useState<1 | 3>(1);
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>("");
  const [scenes, setScenes] = useState<GeneratedHeroSceneV98[]>([]);

  const handleFaceUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg("");
    try {
      const { base64, mimeType, preview } = await compressFaceImageToBase64(file);
      setFaceBase64(base64);
      setFaceMime(mimeType);
      setFacePreview(preview);
    } catch {
      setErrorMsg(isEn ? "Could not read photo" : "تعذر قراءة الصورة، جرب صورة تانية واضحة للوجه");
    } finally {
      e.target.value = "";
    }
  };

  const handleGenerate = async () => {
    if (!faceBase64) {
      setErrorMsg(isEn ? "Upload your face photo first!" : "ارفع صورتك الشخصية الأول عشان أعملك المشهد بملامحك بالظبط!");
      return;
    }
    if (!scenePrompt.trim()) {
      setErrorMsg(isEn ? "Describe the scene you want!" : "اكتب وصف المشهد اللي عايزه (أكشن، خيال، رياضة، أي حاجة في بالك)");
      return;
    }

    setLoading(true);
    setErrorMsg("");
    try {
      const res = await fetch("/api/face-scene-v98", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          faceBase64,
          faceMimeType: faceMime,
          scenePrompt: scenePrompt.trim(),
          stylePreset,
          ratio,
          sceneCount,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data?.ok || !Array.isArray(data.scenes)) {
        setErrorMsg(data?.error || (isEn ? "Generation failed" : "تعذر توليد المشهد حالياً، جرب مرة تانية"));
        return;
      }
      setScenes(data.scenes);
    } catch {
      setErrorMsg(isEn ? "Network error while generating scene" : "حصل خطأ في الاتصال أثناء توليد المشهد");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-2xl bg-gradient-to-br from-rose-950/70 via-slate-950/95 to-amber-950/65 border border-rose-400/55 p-3 space-y-3 shadow-2xl">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="text-[11px] font-black text-rose-200">
          🦸‍♂️ {isEn ? "V98 AI Hero Studio — Put YOURSELF in Any Movie Scene!" : "استوديو «أنت البطل» V98 — ارفع صورتك واصنع أي مشهد بملامحك بالظبط!"}
        </div>
        <span className="text-[9px] px-2 py-0.5 rounded-full bg-rose-500/30 text-rose-100 font-black">
          V98 FACE-LOCK AI
        </span>
      </div>

      {/* Step 1: Upload Face Photo + Scene Count */}
      <div className="flex items-center gap-2.5 flex-wrap bg-black/40 p-2.5 rounded-xl border border-white/10">
        <label className="flex items-center gap-2 px-3 py-2 rounded-xl bg-rose-500 hover:bg-rose-400 text-white text-[11px] font-black cursor-pointer transition shadow-lg">
          <span>📸 {facePreview ? "تغيير صورتك" : "ارفع صورتك الشخصية"}</span>
          <input type="file" accept="image/*" onChange={handleFaceUpload} className="hidden" />
        </label>

        {facePreview && (
          <div className="flex items-center gap-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={facePreview}
              alt="Your face reference"
              className="w-10 h-10 rounded-full object-cover border-2 border-amber-400 shadow"
            />
            <span className="text-[10px] font-black text-emerald-300">✅ ملامحك جاهزة للتركيب</span>
          </div>
        )}

        <div className="mr-auto flex items-center gap-1">
          <button
            type="button"
            onClick={() => setSceneCount(1)}
            className={`px-2.5 py-1.5 rounded-lg text-[10px] font-black border ${
              sceneCount === 1
                ? "bg-amber-400 text-slate-950 border-amber-300"
                : "bg-white/5 border-white/15 text-white/80"
            }`}
          >
            🎬 لقطة واحدة HD
          </button>
          <button
            type="button"
            onClick={() => setSceneCount(3)}
            className={`px-2.5 py-1.5 rounded-lg text-[10px] font-black border ${
              sceneCount === 3
                ? "bg-amber-400 text-slate-950 border-amber-300"
                : "bg-white/5 border-white/15 text-white/80"
            }`}
          >
            🎥 فيلم 3 مشاهد متتالية
          </button>
        </div>
      </div>

      {/* Step 2: 8 Quick Cinema Genres */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
        {HERO_PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => {
              setStylePreset(p.id);
              if (p.sampleAr) setScenePrompt(p.sampleAr);
            }}
            className={`py-1.5 px-2 rounded-xl text-[10px] font-black border text-right transition ${
              stylePreset === p.id
                ? "bg-amber-400 text-slate-950 border-amber-300"
                : "bg-white/5 border-white/10 text-white/85 hover:bg-white/10"
            }`}
          >
            {p.icon} {isEn ? p.en : p.ar}
          </button>
        ))}
      </div>

      {/* Step 3: Completely Open Free-Form Scene Description */}
      <div className="space-y-1.5">
        <textarea
          rows={2}
          value={scenePrompt}
          onChange={(e) => setScenePrompt(e.target.value)}
          placeholder="اكتب أي مشهد في خيالك بحرية كاملة (مثال: أنا واقف فوق ناطحة سحاب في عاصفة رعدية، أو بسوق موتوسيكل سريع في الصحراء، أو قاعد في استوديو بودكاست فخم)..."
          className="w-full rounded-xl bg-black/55 border border-rose-400/35 px-3 py-2 text-[11px] text-white placeholder:text-white/40 focus:outline-none focus:border-amber-400"
        />
        <button
          type="button"
          onClick={handleGenerate}
          disabled={loading}
          className="w-full py-2.5 rounded-xl bg-gradient-to-r from-rose-500 via-amber-500 to-fuchsia-600 text-slate-950 font-black text-[12px] shadow-lg disabled:opacity-50 transition"
        >
          {loading
            ? "⏳ جاري توليد المشهد السينمائي بملامحك بالظبط..."
            : sceneCount === 3
            ? "🔥 اصنع 3 مشاهد سينمائية بملامحي الآن!"
            : "🔥 اصنع المشهد السينمائي بملامحي الآن!"}
        </button>
      </div>

      {errorMsg && (
        <div className="rounded-xl bg-rose-500/20 border border-rose-400/40 px-3 py-2 text-[10px] font-bold text-rose-200">
          ⚠️ {errorMsg}
        </div>
      )}

      {/* Step 4: Generated Scenes Gallery + 1-Tap Inject to Montage Timeline */}
      {scenes.length > 0 && (
        <div className="space-y-2 pt-2 border-t border-white/10">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="text-[11px] font-black text-emerald-300">
              ✅ تم توليد {scenes.length} {scenes.length > 1 ? "مشاهد سينمائية" : "مشهد سينمائي"} بملامحك!
            </span>
            <button
              type="button"
              onClick={() => onInjectScenesToTimeline(scenes)}
              className="px-3 py-1.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 text-[11px] font-black shadow-lg"
            >
              🎬 أضف {scenes.length > 1 ? "المشاهد" : "المشهد"} للتايم لاين فوراً!
            </button>
          </div>
          <div className={`grid gap-2 ${scenes.length === 1 ? "grid-cols-1 max-w-[260px] mx-auto" : "grid-cols-3"}`}>
            {scenes.map((sc) => (
              <div key={sc.id} className="rounded-xl overflow-hidden bg-black/60 border border-white/15 space-y-1 p-1">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={sc.dataUrl} alt={sc.title} className="w-full h-36 object-cover rounded-lg" />
                <div className="flex items-center justify-between px-1">
                  <span className="text-[9px] font-bold text-white/80 truncate">{sc.title}</span>
                  <a
                    href={sc.dataUrl}
                    download={`${sc.id}.png`}
                    className="text-[9px] font-black text-amber-300 hover:underline"
                  >
                    📥 حفظ
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
