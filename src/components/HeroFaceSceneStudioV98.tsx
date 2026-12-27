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
    subAr: "مطر • إضاءة نارية • نظرة بطولية",
    en: "Hollywood Action",
    subEn: "Rain • Fire sparks • Heroic gaze",
    sampleAr: "واقف في شارع ممطر بالليل وفيه شرار نار خلفي ولابس جاكيت جلد أسود بنظرة بطولية سينمائية",
  },
  {
    id: "luxuryDubai",
    icon: "🏎️",
    ar: "فخامة وسيارة خارقة",
    subAr: "بدلة رسمية • غروب ذهبي • أبراج",
    en: "Luxury Supercar",
    subEn: "Tailored suit • Golden sunset",
    sampleAr: "واقف ببدلة فخمة قدام سيارة لامبورجيني سوداء وقت الغروب مع أبراج مضيئة في الخلفية",
  },
  {
    id: "stadiumHero",
    icon: "⚽",
    ar: "بطل ملعب عالمي",
    subAr: "أضواء كاشفة • جمهور • احتفال",
    en: "Stadium Hero",
    subEn: "Floodlights • Crowd • Victory",
    sampleAr: "لاعب كرة قدم بيحتفل بهدف عالمي في استاد ضخم بالليل تحت الأضواء الكاشفة والأمطار والجمهور بيهتف",
  },
  {
    id: "historicalEpic",
    icon: "⚔️",
    ar: "ملحمة تاريخية",
    subAr: "عباءة ملكية • جبل • شمس ذهبية",
    en: "Historical Epic",
    subEn: "Royal cloak • Golden sunlight",
    sampleAr: "قائد تاريخي بعباءة ملكية ودرع ذهبي واقف على قمة جبل وسط غبار المعركة وأشعة الشمس الذهبية",
  },
  {
    id: "cyberpunkNeon",
    icon: "🌆",
    ar: "سايبربانك نيون",
    subAr: "مدينة مستقبلية • نيون أزرق ومطر",
    en: "Cyberpunk Neon",
    subEn: "Futuristic city • Neon rain",
    sampleAr: "في مدينة مستقبلية مليانة إضاءات نيون زرقاء وبنفسجية ومطر، لابس جاكيت مستقبلي بنظرة واثقة",
  },
  {
    id: "astronautSpace",
    icon: "🚀",
    ar: "رائد فضاء",
    subAr: "خوذة شفافة • كوكب الأرض • نجوم",
    en: "Space Astronaut",
    subEn: "Clear visor • Earth & stars",
    sampleAr: "رائد فضاء ببدلة فضاء متطورة وخوذة شفافة بتبين ملامحي بوضوح وخلفية كوكب الأرض والنجوم",
  },
  {
    id: "anime3d",
    icon: "🎮",
    ar: "بطل أنمي 3D",
    subAr: "إضاءة سينمائية • تفاصيل فائقة",
    en: "3D Anime Hero",
    subEn: "Stylized 3D • Epic aura",
    sampleAr: "شخصية بطل أنمي 3D سينمائي بنفس ملامح وجهي بالظبط مع إضاءة درامية وخلفية أسطورية",
  },
  {
    id: "documentaryHost",
    icon: "🎙️",
    ar: "مقدم برنامج عالمي",
    subAr: "استوديو فاخر • إضاءة ناعمة",
    en: "Pro Studio Host",
    subEn: "Luxury studio • Soft key light",
    sampleAr: "مقدم برنامج وثائقي في استوديو سينمائي فاخر بإضاءة دافئة وميكروفون بودكاست احترافي",
  },
];

const CAMERA_ANGLES = [
  { id: "medium", ar: "لقطة متوسطة متوازنة", en: "Medium Shot", promptTag: "medium cinematic shot, sharp facial focus" },
  { id: "closeup", ar: "بورتريه قريب (Close-Up)", en: "Hero Close-Up", promptTag: "dramatic close-up portrait, 85mm lens, shallow depth of field" },
  { id: "lowangle", ar: "زاوية بطولية منخفضة", en: "Heroic Low Angle", promptTag: "epic low-angle hero shot, towering cinematic presence" },
  { id: "wide", ar: "لقطة سينمائية واسعة", en: "Wide Cinema", promptTag: "anamorphic wide-angle establishing shot, dramatic atmosphere" },
];

const LIGHTING_MOODS = [
  { id: "golden", ar: "☀️ غروب ذهبي", en: "☀️ Golden Hour", promptTag: "warm golden hour rim lighting" },
  { id: "dramatic", ar: "🎬 سينمائي درامي", en: "🎬 Moody Cinema", promptTag: "high-contrast theatrical chiaroscuro lighting" },
  { id: "neon", ar: "🟣 نيون ليلي", en: "🟣 Night Neon", promptTag: "vibrant cyan and magenta night reflections" },
  { id: "studio", ar: "💡 إضاءة استوديو", en: "💡 Studio Soft", promptTag: "clean broadcast softbox key lighting" },
];

async function compressFaceImageToBase64(file: File): Promise<{ base64: string; mimeType: string; preview: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("read failed"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("img failed"));
      img.onload = () => {
        const maxSide = 768;
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(64, Math.round(img.width * scale));
        canvas.height = Math.max(64, Math.round(img.height * scale));
        const ctx = canvas.getContext("2d");
        if (!ctx) return reject(new Error("no ctx"));
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL("image/jpeg", 0.9);
        resolve({
          base64: dataUrl.replace(/^data:image\/jpeg;base64,/, ""),
          mimeType: "image/jpeg",
          preview: dataUrl,
        });
      };
      img.src = String(reader.result || "");
    };
    reader.readAsDataURL(file);
  });
}

export default function HeroFaceSceneStudioV98({ ratio, isEn = false, onInjectScenesToTimeline }: Props) {
  const [faceBase64, setFaceBase64] = useState("");
  const [faceMime, setFaceMime] = useState("image/jpeg");
  const [facePreview, setFacePreview] = useState("");
  const [stylePreset, setStylePreset] = useState("hollywoodAction");
  const [cameraAngle, setCameraAngle] = useState("medium");
  const [lightingMood, setLightingMood] = useState("dramatic");
  const [scenePrompt, setScenePrompt] = useState(HERO_PRESETS[0].sampleAr);
  const [sceneCount, setSceneCount] = useState<1 | 3>(3);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [scenes, setScenes] = useState<GeneratedHeroSceneV98[]>([]);
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);
  const [injectedOk, setInjectedOk] = useState(false);

  const activeStep = scenes.length > 0 ? 3 : faceBase64 ? 2 : 1;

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
      setErrorMsg(isEn ? "Could not read photo, please try a clearer face photo." : "تعذر قراءة الصورة، جرّب صورة تانية واضحة للوجه.");
    } finally {
      e.target.value = "";
    }
  };

  const handleGenerate = async () => {
    if (!faceBase64) {
      setErrorMsg(isEn ? "Upload a clear face photo first." : "ارفع صورتك الشخصية الأول في الخطوة 1 عشان ندمج ملامحك بدقة.");
      return;
    }
    if (!scenePrompt.trim()) {
      setErrorMsg(isEn ? "Describe the scene you want." : "اكتب وصف المشهد اللي في بالك أو اختار عالم جاهز.");
      return;
    }

    const angleObj = CAMERA_ANGLES.find((a) => a.id === cameraAngle);
    const lightObj = LIGHTING_MOODS.find((l) => l.id === lightingMood);
    const enrichedPrompt = `${scenePrompt.trim()} — Camera: ${angleObj?.promptTag || "cinematic shot"}, Lighting: ${lightObj?.promptTag || "dramatic lighting"}, ultra-detailed 8K realism, preserve exact facial identity.`;

    setLoading(true);
    setErrorMsg("");
    setInjectedOk(false);
    try {
      const res = await fetch("/api/face-scene-v98", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          faceBase64,
          faceMimeType: faceMime,
          scenePrompt: enrichedPrompt,
          stylePreset,
          ratio,
          sceneCount,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data?.ok || !Array.isArray(data.scenes)) {
        setErrorMsg(data?.error || (isEn ? "Generation failed, please try again." : "تعذر توليد المشهد حالياً، جرّب مرة تانية."));
        return;
      }
      setScenes(data.scenes);
    } catch {
      setErrorMsg(isEn ? "Network error while generating." : "حصل خطأ في الاتصال أثناء توليد المشهد، تأكد من النت وجرّب تاني.");
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadImage = (dataUrl: string, idx: number) => {
    const a = document.createElement("a");
    a.href = dataUrl;
    a.download = `wamda-hero-scene-${idx + 1}.png`;
    a.click();
  };

  return (
    <div
      dir={isEn ? "ltr" : "rtl"}
      className="rounded-3xl bg-gradient-to-b from-[#130d19] via-[#0c0c14] to-[#08080e] border border-amber-400/35 p-4 sm:p-5 space-y-5 shadow-[0_20px_60px_rgba(0,0,0,0.65)]"
    >
      {/* Header + 3-Step Precision Rail */}
      <div className="space-y-3 border-b border-white/10 pb-4">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-400/15 border border-amber-400/35 text-[11px] font-black text-amber-300">
              <span>🦸‍♂️</span>
              <span>{isEn ? "HERO FACE STUDIO PRO" : "استوديو «أنت البطل» السينمائي"}</span>
            </div>
            <h3 className="text-base sm:text-lg font-black text-white leading-snug">
              {isEn ? "Put Your Real Face Into Any Movie Scene" : "حط ملامحك الحقيقية جوه أي مشهد هوليوودي بدقة"}
            </h3>
            <p className="text-xs text-white/60 leading-relaxed">
              {isEn
                ? "Upload 1 portrait, pick your world, camera & lighting, then send straight to montage."
                : "ارفع صورة واضحة لوشك، اختار العالم وزاوية الكاميرا والإضاءة، وهنطلعلك لقطات HD بملامحك جاهزة للمونتاج."}
            </p>
          </div>
          <span className="shrink-0 px-2.5 py-1 rounded-xl bg-white/5 border border-white/10 text-[11px] font-bold text-amber-200">
            {ratio}
          </span>
        </div>

        {/* Step Indicator */}
        <div className="grid grid-cols-3 gap-2">
          {[
            { n: 1, ar: "1. صورتك", en: "1. Face" },
            { n: 2, ar: "2. الإخراج", en: "2. Direct" },
            { n: 3, ar: "3. النتيجة HD", en: "3. HD Shots" },
          ].map((st) => {
            const done = activeStep > st.n;
            const current = activeStep === st.n;
            return (
              <div
                key={st.n}
                className={`rounded-xl px-2.5 py-2 text-center text-xs font-black border transition ${
                  current
                    ? "bg-amber-400/20 border-amber-400/60 text-amber-200"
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

      {/* STEP 1: Face Portrait Upload */}
      <div className="rounded-2xl bg-white/[0.03] border border-white/10 p-3.5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-black text-white">
            {isEn ? "Step 1 • Your Face Reference" : "الخطوة 1 • صورة ملامحك"}
          </span>
          {facePreview && (
            <button
              type="button"
              onClick={() => {
                setFaceBase64("");
                setFacePreview("");
              }}
              className="text-[11px] font-bold text-rose-300 hover:text-rose-200"
            >
              {isEn ? "Remove" : "تغيير الصورة"}
            </button>
          )}
        </div>

        <div className="flex items-center gap-3.5">
          <label className="relative w-20 h-20 rounded-2xl overflow-hidden border-2 border-dashed border-amber-400/50 bg-black/50 flex flex-col items-center justify-center shrink-0 cursor-pointer hover:border-amber-300 transition">
            {facePreview ? (
              <img src={facePreview} alt="Face" className="w-full h-full object-cover" />
            ) : (
              <>
                <span className="text-2xl">📸</span>
                <span className="text-[10px] font-bold text-amber-200 mt-0.5">{isEn ? "Upload" : "ارفع صورة"}</span>
              </>
            )}
            <input type="file" accept="image/*" onChange={handleFaceUpload} className="hidden" />
          </label>

          <div className="flex-1 space-y-2">
            {facePreview ? (
              <div className="rounded-xl bg-emerald-500/15 border border-emerald-400/35 px-3 py-2 text-xs font-bold text-emerald-200">
                {isEn ? "✅ Face locked with high clarity!" : "✅ تم قفل ملامحك بنجاح وجاهزة للدمج السينمائي"}
              </div>
            ) : (
              <p className="text-xs text-white/65 leading-relaxed">
                {isEn
                  ? "Pick a clear front-facing photo in good light for the most accurate likeness."
                  : "اختار صورة واضحة لوشك في إضاءة كويسة (بدون نظارة شمس) عشان الملامح تطلع طبق الأصل."}
              </p>
            )}
            <label className="inline-flex items-center justify-center gap-2 w-full sm:w-auto px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-rose-500 text-slate-950 font-black text-xs cursor-pointer active:scale-95 transition">
              <span>{facePreview ? (isEn ? "Change Portrait" : "🔄 اختيار صورة تانية") : isEn ? "Choose Portrait Photo" : "📁 اختار صورتك من الموبايل"}</span>
              <input type="file" accept="image/*" onChange={handleFaceUpload} className="hidden" />
            </label>
          </div>
        </div>
      </div>

      {/* STEP 2: Cinema World + Precision Camera & Lighting */}
      <div className="space-y-4">
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black text-white">
              {isEn ? "Step 2 • Choose Your Cinema World" : "الخطوة 2 • اختار عالم المشهد"}
            </span>
            <span className="text-[11px] text-white/50">{isEn ? "8 Worlds" : "٨ عوالم سينمائية"}</span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {HERO_PRESETS.map((p) => {
              const selected = stylePreset === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setStylePreset(p.id);
                    setScenePrompt(p.sampleAr);
                  }}
                  className={`text-right rounded-2xl p-3 border transition active:scale-[0.98] ${
                    selected
                      ? "bg-gradient-to-br from-amber-400/20 to-rose-500/20 border-amber-400 shadow-lg"
                      : "bg-white/[0.03] border-white/10 hover:bg-white/[0.06]"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="text-lg">{p.icon}</span>
                    <span className={`text-xs font-black ${selected ? "text-amber-200" : "text-white"}`}>
                      {isEn ? p.en : p.ar}
                    </span>
                  </div>
                  <p className="text-[11px] text-white/55 mt-1 line-clamp-1">
                    {isEn ? p.subEn : p.subAr}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Precision Camera & Lighting */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="rounded-2xl bg-white/[0.03] border border-white/10 p-3 space-y-2">
            <span className="text-[11px] font-black text-amber-200">
              🎥 {isEn ? "Camera Angle" : "زاوية الكاميرا"}
            </span>
            <div className="grid grid-cols-2 gap-1.5">
              {CAMERA_ANGLES.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setCameraAngle(c.id)}
                  className={`py-2 px-2 rounded-xl text-[11px] font-bold border transition ${
                    cameraAngle === c.id
                      ? "bg-amber-400 text-slate-950 border-amber-300"
                      : "bg-black/40 border-white/10 text-white/75"
                  }`}
                >
                  {isEn ? c.en : c.ar}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-2xl bg-white/[0.03] border border-white/10 p-3 space-y-2">
            <span className="text-[11px] font-black text-amber-200">
              💡 {isEn ? "Lighting Mood" : "إضاءة المشهد"}
            </span>
            <div className="grid grid-cols-2 gap-1.5">
              {LIGHTING_MOODS.map((l) => (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => setLightingMood(l.id)}
                  className={`py-2 px-2 rounded-xl text-[11px] font-bold border transition ${
                    lightingMood === l.id
                      ? "bg-rose-400 text-slate-950 border-rose-300"
                      : "bg-black/40 border-white/10 text-white/75"
                  }`}
                >
                  {isEn ? l.en : l.ar}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Scene Description */}
        <div className="space-y-1.5">
          <label className="block text-xs font-black text-white">
            ✍️ {isEn ? "Scene Details (Editable)" : "تفاصيل المشهد (تقدر تعدّل أي كلمة براحتك)"}
          </label>
          <textarea
            rows={3}
            value={scenePrompt}
            onChange={(e) => setScenePrompt(e.target.value)}
            placeholder={
              isEn
                ? "Describe where you are, what you wear, and the action..."
                : "اوصف إنت فين ولابس إيه وبتعمل إيه في المشهد..."
            }
            className="w-full rounded-2xl bg-black/60 border border-white/15 focus:border-amber-400/70 outline-none px-3.5 py-3 text-xs sm:text-sm text-white placeholder:text-white/40 leading-relaxed"
          />
        </div>

        {/* Shot Count Selector */}
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setSceneCount(1)}
            className={`py-3 px-3 rounded-2xl text-xs font-black border transition ${
              sceneCount === 1
                ? "bg-white text-slate-950 border-white shadow-lg"
                : "bg-white/[0.04] border-white/15 text-white/75"
            }`}
          >
            🖼️ {isEn ? "1 Master HD Shot" : "لقطة واحدة فائقة HD"}
          </button>
          <button
            type="button"
            onClick={() => setSceneCount(3)}
            className={`py-3 px-3 rounded-2xl text-xs font-black border transition ${
              sceneCount === 3
                ? "bg-gradient-to-r from-amber-400 to-rose-400 text-slate-950 border-amber-300 shadow-lg"
                : "bg-white/[0.04] border-white/15 text-white/75"
            }`}
          >
            🎬 {isEn ? "3-Shot Movie Sequence" : "سلسلة 3 لقطات سينمائية"}
          </button>
        </div>

        {/* Primary CTA */}
        <button
          type="button"
          onClick={handleGenerate}
          disabled={loading}
          className="w-full py-3.5 px-5 rounded-2xl bg-gradient-to-r from-amber-400 via-rose-500 to-fuchsia-600 text-white font-black text-sm shadow-[0_12px_30px_rgba(244,63,94,0.35)] active:scale-[0.98] transition disabled:opacity-50"
        >
          {loading
            ? isEn
              ? "⏳ Rendering your face into cinema scenes..."
              : "⏳ جاري تصوير المشاهد بملامحك بدقة سينمائية..."
            : isEn
            ? `✨ Generate ${sceneCount === 3 ? "3 Connected Scenes" : "HD Hero Shot"}`
            : `✨ صوّر ${sceneCount === 3 ? "3 مشاهد متصلة بملامحي الآن" : "لقطتي السينمائية الآن"}`}
        </button>

        {errorMsg && (
          <div className="rounded-2xl bg-rose-500/15 border border-rose-400/45 px-3.5 py-2.5 text-xs font-bold text-rose-200">
            ⚠️ {errorMsg}
          </div>
        )}
      </div>

      {/* STEP 3: Generated HD Gallery */}
      {scenes.length > 0 && (
        <div className="space-y-3 pt-2 border-t border-white/10">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-black text-emerald-300">
              ✅ {isEn ? `${scenes.length} HD Scenes Ready` : `تم تصوير ${scenes.length} لقطات HD بملامحك`}
            </span>
            <button
              type="button"
              onClick={handleGenerate}
              disabled={loading}
              className="text-[11px] font-bold text-amber-300 hover:text-amber-200"
            >
              🔄 {isEn ? "Regenerate" : "إعادة التصوير"}
            </button>
          </div>

          <div className={`grid gap-2.5 ${scenes.length === 1 ? "grid-cols-1 max-w-xs mx-auto" : "grid-cols-3"}`}>
            {scenes.map((sc, i) => (
              <div
                key={sc.id || i}
                className="rounded-2xl overflow-hidden bg-black/70 border border-white/15 flex flex-col"
              >
                <button
                  type="button"
                  onClick={() => setLightboxUrl(sc.dataUrl)}
                  className="relative w-full aspect-[9/16] bg-black overflow-hidden group"
                >
                  <img src={sc.dataUrl} alt={sc.title} className="w-full h-full object-cover" />
                  <span className="absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded-md bg-black/70 text-[10px] font-black text-amber-300">
                    #{i + 1}
                  </span>
                </button>
                <div className="p-2 flex items-center justify-between gap-1">
                  <span className="text-[10px] font-bold text-white/80 truncate">{sc.title}</span>
                  <button
                    type="button"
                    onClick={() => handleDownloadImage(sc.dataUrl, i)}
                    className="shrink-0 px-2 py-1 rounded-lg bg-white/10 text-[10px] font-black text-white"
                    title="تحميل الصورة"
                  >
                    ⬇️
                  </button>
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() => {
              onInjectScenesToTimeline(scenes);
              setInjectedOk(true);
            }}
            className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-emerald-400 to-teal-500 text-slate-950 font-black text-sm shadow-xl active:scale-[0.98] transition"
          >
            {injectedOk
              ? isEn
                ? "✅ Sent to Montage Timeline!"
                : "✅ تم إرسال المشاهد لتايم لاين المونتاج!"
              : isEn
              ? "🚀 Send All Scenes to Montage Timeline"
              : "🚀 ابعت المشاهد كلها لتايم لاين المونتاج فوراً"}
          </button>
        </div>
      )}

      {/* Fullscreen Lightbox */}
      {lightboxUrl && (
        <div
          onClick={() => setLightboxUrl(null)}
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="relative max-w-md w-full space-y-2" onClick={(e) => e.stopPropagation()}>
            <img src={lightboxUrl} alt="Preview" className="w-full max-h-[80vh] object-contain rounded-2xl border border-white/20" />
            <button
              type="button"
              onClick={() => setLightboxUrl(null)}
              className="w-full py-2.5 rounded-xl bg-white text-slate-950 font-black text-xs"
            >
              {isEn ? "Close Preview" : "إغلاق المعاينة"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
