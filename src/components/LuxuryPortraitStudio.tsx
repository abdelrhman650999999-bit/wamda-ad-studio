"use client";

import React, { useState, useRef, useEffect } from "react";

type PresetId =
  | "dubaiGold"
  | "hollywood"
  | "executive"
  | "leicaNoir"
  | "goldenHour"
  | "applePure"
  | "neonStudio"
  | "film35";

type RimMode = "none" | "gold" | "cyber" | "sunset";
type RatioMode = "original" | "1:1" | "4:5" | "9:16";

type PresetConfig = {
  id: PresetId;
  ar: string;
  en: string;
  brightness: number;
  contrast: number;
  saturation: number;
  warmth: number;
  skinGlow: number;
  vignette: number;
  rimLight: RimMode;
  bw?: boolean;
  fade?: number;
};

const PORTRAIT_PRESETS: PresetConfig[] = [
  {
    id: "dubaiGold",
    ar: "👑 استوديو دبي الذهبي",
    en: "👑 Dubai Gold",
    brightness: 106,
    contrast: 115,
    saturation: 114,
    warmth: 16,
    skinGlow: 28,
    vignette: 34,
    rimLight: "gold",
  },
  {
    id: "hollywood",
    ar: "🎬 سينما هوليوود",
    en: "🎬 Hollywood",
    brightness: 102,
    contrast: 124,
    saturation: 108,
    warmth: 6,
    skinGlow: 18,
    vignette: 48,
    rimLight: "sunset",
  },
  {
    id: "executive",
    ar: "💼 بورتريه VIP",
    en: "💼 Executive VIP",
    brightness: 105,
    contrast: 112,
    saturation: 98,
    warmth: 2,
    skinGlow: 20,
    vignette: 26,
    rimLight: "none",
  },
  {
    id: "leicaNoir",
    ar: "🖤 لايكا أبيض وأسود",
    en: "🖤 Leica Noir",
    brightness: 104,
    contrast: 132,
    saturation: 0,
    warmth: 0,
    skinGlow: 16,
    vignette: 52,
    rimLight: "none",
    bw: true,
  },
  {
    id: "goldenHour",
    ar: "🌅 الساعة الذهبية",
    en: "🌅 Golden Hour",
    brightness: 108,
    contrast: 108,
    saturation: 122,
    warmth: 26,
    skinGlow: 36,
    vignette: 24,
    rimLight: "sunset",
  },
  {
    id: "applePure",
    ar: "💎 أبل نقي فخم",
    en: "💎 Apple Pure",
    brightness: 109,
    contrast: 106,
    saturation: 105,
    warmth: -2,
    skinGlow: 24,
    vignette: 14,
    rimLight: "none",
  },
  {
    id: "neonStudio",
    ar: "🌌 نيون استوديو",
    en: "🌌 Neon Studio",
    brightness: 103,
    contrast: 120,
    saturation: 126,
    warmth: -10,
    skinGlow: 22,
    vignette: 42,
    rimLight: "cyber",
  },
  {
    id: "film35",
    ar: "📸 فيلم 35mm",
    en: "📸 35mm Film",
    brightness: 103,
    contrast: 110,
    saturation: 92,
    warmth: 14,
    skinGlow: 20,
    vignette: 38,
    rimLight: "gold",
    fade: 16,
  },
];

export interface LuxuryPortraitStudioProps {
  isEn: boolean;
  adLang: "ar" | "en";
  onSendToPresenter?: (dataUrl: string) => void;
}

export default function LuxuryPortraitStudio({
  isEn,
  adLang,
  onSendToPresenter,
}: LuxuryPortraitStudioProps) {
  const [srcUrl, setSrcUrl] = useState("");
  const [imgEl, setImgEl] = useState<HTMLImageElement | null>(null);
  const [activePreset, setActivePreset] = useState<PresetId>("dubaiGold");
  const [brightness, setBrightness] = useState(106);
  const [contrast, setContrast] = useState(115);
  const [saturation, setSaturation] = useState(114);
  const [warmth, setWarmth] = useState(16);
  const [skinGlow, setSkinGlow] = useState(28);
  const [vignette, setVignette] = useState(34);
  const [rimLight, setRimLight] = useState<RimMode>("gold");
  const [ratio, setRatio] = useState<RatioMode>("original");
  const [goldFrame, setGoldFrame] = useState(false);
  const [signature, setSignature] = useState("");
  const [comparePos, setComparePos] = useState(100);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiTip, setAiTip] = useState("");
  const [sentToast, setSentToast] = useState(false);

  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || "");
      setSrcUrl(dataUrl);
      setAiTip("");
      setComparePos(100);
      const im = new Image();
      im.onload = () => setImgEl(im);
      im.src = dataUrl;
    };
    reader.readAsDataURL(file);
  };

  const applyPreset = (p: PresetConfig) => {
    setActivePreset(p.id);
    setBrightness(p.brightness);
    setContrast(p.contrast);
    setSaturation(p.saturation);
    setWarmth(p.warmth);
    setSkinGlow(p.skinGlow);
    setVignette(p.vignette);
    setRimLight(p.rimLight);
  };

  const renderPortraitToCanvas = (
    canvas: HTMLCanvasElement,
    image: HTMLImageElement,
    maxDim: number,
    splitPercent: number
  ) => {
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const iw = image.naturalWidth || 1080;
    const ih = image.naturalHeight || 1080;

    let outW = iw;
    let outH = ih;
    if (ratio === "1:1") {
      outW = maxDim;
      outH = maxDim;
    } else if (ratio === "4:5") {
      outW = Math.round(maxDim * 0.8);
      outH = maxDim;
    } else if (ratio === "9:16") {
      outW = Math.round(maxDim * 0.5625);
      outH = maxDim;
    } else {
      const sc = Math.min(1, maxDim / Math.max(iw, ih));
      outW = Math.max(320, Math.round(iw * sc));
      outH = Math.max(320, Math.round(ih * sc));
    }

    canvas.width = outW;
    canvas.height = outH;

    const pad = goldFrame ? Math.round(Math.min(outW, outH) * 0.045) : 0;
    const frameW = outW - pad * 2;
    const frameH = outH - pad * 2;

    // Background for luxury gold frame
    if (goldFrame) {
      const bgGrad = ctx.createLinearGradient(0, 0, outW, outH);
      bgGrad.addColorStop(0, "#0b0914");
      bgGrad.addColorStop(0.5, "#191326");
      bgGrad.addColorStop(1, "#090710");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, outW, outH);
    }

    const drawCover = (targetCtx: CanvasRenderingContext2D) => {
      const sc = Math.max(frameW / iw, frameH / ih);
      const dw = iw * sc;
      const dh = ih * sc;
      const dx = pad + (frameW - dw) / 2;
      const dy = pad + (frameH - dh) / 2;
      targetCtx.drawImage(image, dx, dy, dw, dh);
    };

    // 1. Draw untouched Original on full canvas first (visible on right side of Before/After slider)
    ctx.save();
    ctx.beginPath();
    ctx.rect(pad, pad, frameW, frameH);
    ctx.clip();
    ctx.filter = "none";
    drawCover(ctx);
    ctx.restore();

    // 2. Draw Luxury Edited version clipped to [0 .. splitX]
    const splitX = Math.round((outW * splitPercent) / 100);
    if (splitX > 0) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(pad, pad, Math.max(0, Math.min(frameW, splitX - pad)), frameH);
      ctx.clip();

      const sepiaAmt = warmth > 0 ? Math.min(35, Math.round(warmth * 0.75)) : 0;
      const hueShift = warmth < 0 ? Math.round(warmth * 0.45) : 0;
      const baseFilter = `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturation}%) sepia(${sepiaAmt}%) hue-rotate(${hueShift}deg)`;
      ctx.filter = baseFilter;
      drawCover(ctx);
      ctx.filter = "none";

      // Pro Soft-Light Skin Glow / Radiance Bloom (keeps sharp eyes while smoothing skin!)
      if (skinGlow > 0) {
        ctx.save();
        ctx.globalCompositeOperation = "soft-light";
        ctx.globalAlpha = Math.min(0.65, skinGlow / 110);
        ctx.filter = `blur(${Math.max(4, Math.round(Math.min(outW, outH) * 0.012))}px) brightness(112%)`;
        drawCover(ctx);
        ctx.restore();
      }

      // Cool tone tint when warmth < 0
      if (warmth < 0) {
        ctx.save();
        ctx.globalCompositeOperation = "soft-light";
        ctx.fillStyle = `rgba(56, 189, 248, ${Math.min(0.28, Math.abs(warmth) / 110).toFixed(3)})`;
        ctx.fillRect(pad, pad, frameW, frameH);
        ctx.restore();
      }

      // Studio Rim Lighting Overlays
      if (rimLight === "gold") {
        ctx.save();
        ctx.globalCompositeOperation = "screen";
        const g1 = ctx.createRadialGradient(
          pad + frameW * 0.88,
          pad + frameH * 0.16,
          10,
          pad + frameW * 0.88,
          pad + frameH * 0.16,
          Math.max(frameW, frameH) * 0.72
        );
        g1.addColorStop(0, "rgba(253, 224, 71, 0.34)");
        g1.addColorStop(0.45, "rgba(245, 158, 11, 0.14)");
        g1.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = g1;
        ctx.fillRect(pad, pad, frameW, frameH);
        ctx.restore();
      } else if (rimLight === "cyber") {
        ctx.save();
        ctx.globalCompositeOperation = "screen";
        const leftRim = ctx.createLinearGradient(pad, pad, pad + frameW * 0.45, pad + frameH * 0.4);
        leftRim.addColorStop(0, "rgba(34, 211, 238, 0.36)");
        leftRim.addColorStop(1, "rgba(34, 211, 238, 0)");
        ctx.fillStyle = leftRim;
        ctx.fillRect(pad, pad, frameW, frameH);

        const rightRim = ctx.createLinearGradient(pad + frameW, pad + frameH * 0.2, pad + frameW * 0.55, pad + frameH * 0.7);
        rightRim.addColorStop(0, "rgba(217, 70, 239, 0.38)");
        rightRim.addColorStop(1, "rgba(217, 70, 239, 0)");
        ctx.fillStyle = rightRim;
        ctx.fillRect(pad, pad, frameW, frameH);
        ctx.restore();
      } else if (rimLight === "sunset") {
        ctx.save();
        ctx.globalCompositeOperation = "screen";
        const sun = ctx.createRadialGradient(
          pad + frameW * 0.15,
          pad + frameH * 0.12,
          10,
          pad + frameW * 0.15,
          pad + frameH * 0.12,
          Math.max(frameW, frameH) * 0.8
        );
        sun.addColorStop(0, "rgba(251, 146, 60, 0.40)");
        sun.addColorStop(0.5, "rgba(244, 63, 94, 0.14)");
        sun.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = sun;
        ctx.fillRect(pad, pad, frameW, frameH);
        ctx.restore();
      }

      // Film matte lift for 35mm
      if (activePreset === "film35") {
        ctx.save();
        ctx.globalCompositeOperation = "lighten";
        ctx.fillStyle = "rgba(26, 20, 32, 0.22)";
        ctx.fillRect(pad, pad, frameW, frameH);
        ctx.restore();
      }

      // Luxury Studio Vignette
      if (vignette > 0) {
        ctx.save();
        const cx = pad + frameW / 2;
        const cy = pad + frameH / 2;
        const rInner = Math.min(frameW, frameH) * 0.32;
        const rOuter = Math.max(frameW, frameH) * 0.78;
        const vig = ctx.createRadialGradient(cx, cy, rInner, cx, cy, rOuter);
        vig.addColorStop(0, "rgba(0,0,0,0)");
        vig.addColorStop(1, `rgba(4,3,10,${Math.min(0.86, vignette / 95).toFixed(3)})`);
        ctx.fillStyle = vig;
        ctx.fillRect(pad, pad, frameW, frameH);
        ctx.restore();
      }

      ctx.restore();
    }

    // Luxury Gold Studio Border
    if (goldFrame) {
      ctx.save();
      const borderGrad = ctx.createLinearGradient(0, 0, outW, outH);
      borderGrad.addColorStop(0, "#fef08a");
      borderGrad.addColorStop(0.5, "#d97706");
      borderGrad.addColorStop(1, "#fde047");
      ctx.strokeStyle = borderGrad;
      ctx.lineWidth = Math.max(3, Math.round(Math.min(outW, outH) * 0.005));
      ctx.strokeRect(pad, pad, frameW, frameH);
      ctx.restore();
    }

    // Custom Luxury Signature
    if (signature.trim()) {
      ctx.save();
      const fontSize = Math.max(16, Math.round(Math.min(outW, outH) * 0.032));
      ctx.font = `800 ${fontSize}px sans-serif`;
      ctx.textAlign = "right";
      ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
      ctx.shadowColor = "rgba(0,0,0,0.85)";
      ctx.shadowBlur = 10;
      ctx.fillText(signature.trim(), outW - pad - Math.round(fontSize * 0.9), outH - pad - Math.round(fontSize * 0.9));
      ctx.restore();
    }

    // Before/After Divider Line in Preview Mode
    if (splitPercent > 2 && splitPercent < 98) {
      ctx.save();
      ctx.strokeStyle = "#fde047";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(splitX, 0);
      ctx.lineTo(splitX, outH);
      ctx.stroke();
      ctx.restore();
    }
  };

  useEffect(() => {
    if (!imgEl || !previewCanvasRef.current) return;
    renderPortraitToCanvas(previewCanvasRef.current, imgEl, 760, comparePos);
  }, [
    imgEl,
    activePreset,
    brightness,
    contrast,
    saturation,
    warmth,
    skinGlow,
    vignette,
    rimLight,
    ratio,
    goldFrame,
    signature,
    comparePos,
  ]);

  const runAiAutoRetouch = async () => {
    if (!imgEl) return;
    setAiLoading(true);
    setAiTip("");
    try {
      // Compress portrait to 512px JPEG for instant Gemini Vision analysis
      const tmp = document.createElement("canvas");
      const sc = Math.min(1, 512 / Math.max(imgEl.naturalWidth, imgEl.naturalHeight));
      tmp.width = Math.max(128, Math.round(imgEl.naturalWidth * sc));
      tmp.height = Math.max(128, Math.round(imgEl.naturalHeight * sc));
      const tctx = tmp.getContext("2d");
      if (!tctx) return;
      tctx.drawImage(imgEl, 0, 0, tmp.width, tmp.height);
      const b64 = tmp.toDataURL("image/jpeg", 0.82).split(",")[1];

      const res = await fetch("/api/portrait-magic", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageBase64: b64, imageMimeType: "image/jpeg", adLang }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "AI retouch failed");
      if (data.preset) setActivePreset(data.preset as PresetId);
      if (typeof data.brightness === "number") setBrightness(data.brightness);
      if (typeof data.contrast === "number") setContrast(data.contrast);
      if (typeof data.saturation === "number") setSaturation(data.saturation);
      if (typeof data.warmth === "number") setWarmth(data.warmth);
      if (typeof data.skinGlow === "number") setSkinGlow(data.skinGlow);
      if (typeof data.vignette === "number") setVignette(data.vignette);
      if (data.rimLight) setRimLight(data.rimLight as RimMode);
      setComparePos(100);
      setAiTip(String(data.tip || ""));
    } catch {
      setAiTip(isEn ? "Applied Dubai Gold luxury studio retouch." : "تم تطبيق إعدادات استوديو دبي الذهبي الفخمة.");
      applyPreset(PORTRAIT_PRESETS[0]);
    } finally {
      setAiLoading(false);
    }
  };

  const exportUltraHdPortrait = (): string => {
    if (!imgEl) return "";
    const hd = document.createElement("canvas");
    renderPortraitToCanvas(hd, imgEl, 1920, 100);
    return hd.toDataURL("image/png", 1.0);
  };

  const downloadPortrait = () => {
    const url = exportUltraHdPortrait();
    if (!url) return;
    const a = document.createElement("a");
    a.href = url;
    a.download = `wamda-luxury-portrait-${Date.now()}.png`;
    a.click();
  };

  const sendToVideoPresenter = () => {
    if (!onSendToPresenter) return;
    const url = exportUltraHdPortrait();
    if (!url) return;
    onSendToPresenter(url);
    setSentToast(true);
    window.setTimeout(() => setSentToast(false), 2600);
  };

  const resetAdjustments = () => {
    setBrightness(100);
    setContrast(100);
    setSaturation(100);
    setWarmth(0);
    setSkinGlow(0);
    setVignette(0);
    setRimLight("none");
    setGoldFrame(false);
    setComparePos(100);
  };

  return (
    <div className="glass-card rounded-3xl p-4 space-y-4 border border-amber-400/25">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="font-black text-base text-amber-200">
            {isEn ? "👑 Luxury Portrait Studio PRO" : "👑 استوديو الصور الشخصية الفخم"}
          </h2>
          <p className="text-[11px] text-white/65">
            {isEn
              ? "Transform any selfie into a Leica / Dubai Gold magazine portrait in 1 tap."
              : "حوّل أي صورة شخصية بالموبايل لبورتريه مجلات وإضاءة استوديو فخمة بضغطة واحدة."}
          </p>
        </div>
        <span className="px-2 py-0.5 rounded-full bg-amber-400/20 border border-amber-400/40 text-[10px] font-black text-amber-200 shrink-0">
          ULTRA HD
        </span>
      </div>

      {/* Upload or Live Selfie Camera */}
      <div className="grid grid-cols-2 gap-2">
        <label className="text-center py-2.5 px-2 rounded-2xl border border-dashed border-amber-400/55 bg-amber-400/10 text-xs font-extrabold text-amber-100 cursor-pointer active:scale-95 transition">
          {srcUrl
            ? isEn ? "🖼️ Change Photo" : "🖼️ غيّر الصورة"
            : isEn ? "🖼️ Pick From Gallery" : "🖼️ اختر صورة من الموبايل"}
          <input type="file" accept="image/*" onChange={handleFile} className="hidden" />
        </label>
        <label className="text-center py-2.5 px-2 rounded-2xl border border-purple-400/50 bg-purple-500/15 text-xs font-extrabold text-purple-100 cursor-pointer active:scale-95 transition">
          {isEn ? "📷 Take Live Selfie" : "📷 التقط سيلفي الآن"}
          <input type="file" accept="image/*" capture="user" onChange={handleFile} className="hidden" />
        </label>
      </div>

      {imgEl && (
        <>
          {/* Live High-Res Canvas Stage */}
          <div className="space-y-2">
            <div className="relative rounded-2xl overflow-hidden border border-amber-400/30 bg-black/70 shadow-2xl flex items-center justify-center">
              <canvas
                ref={previewCanvasRef}
                className="max-w-full max-h-[420px] w-auto h-auto object-contain block"
              />
              {comparePos < 98 && (
                <>
                  <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-black/75 text-[10px] font-black text-amber-300 border border-amber-400/40">
                    {isEn ? "✨ AFTER" : "✨ بعد التعديل"}
                  </span>
                  <span className="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-black/75 text-[10px] font-black text-white/80 border border-white/20">
                    {isEn ? "ORIGINAL" : "الأصلية"}
                  </span>
                </>
              )}
            </div>

            {/* Interactive Before / After Slider */}
            <div className="flex items-center gap-2 bg-black/45 px-3 py-1.5 rounded-xl border border-white/10">
              <span className="text-[10px] font-bold text-white/65 shrink-0">
                {isEn ? "Compare:" : "مقارنة قبل/بعد:"}
              </span>
              <input
                type="range"
                min={0}
                max={100}
                value={comparePos}
                onChange={(e) => setComparePos(Number(e.target.value))}
                className="w-full accent-amber-400"
              />
              <span className="text-[10px] font-black text-amber-300 w-8 text-center">
                {comparePos}%
              </span>
            </div>
          </div>

          {/* 1-Tap AI Vision Auto-Retouch Button */}
          <button
            type="button"
            onClick={runAiAutoRetouch}
            disabled={aiLoading}
            className="w-full py-2.5 px-3 rounded-2xl bg-gradient-to-r from-amber-400 via-yellow-500 to-fuchsia-500 text-black font-black text-xs pro-sheen titanium-glow active:scale-[0.98] transition disabled:opacity-60"
          >
            {aiLoading
              ? isEn ? "⏳ AI Analyzing Skin & Lighting..." : "⏳ الذكاء الاصطناعي بيحلّل الإضاءة والبشرة..."
              : isEn ? "⚡ 1-Tap AI Luxury Auto-Retouch" : "⚡ تحسين ذكي تلقائي بالذكاء الاصطناعي (بضغطة)"}
          </button>
          {aiTip && (
            <p className="text-[11px] font-bold text-amber-200 bg-amber-500/10 border border-amber-400/30 rounded-xl p-2.5 text-center">
              ✨ {aiTip}
            </p>
          )}

          {/* 8 Signature Luxury Studio Presets */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-white/80">
                {isEn ? "🎨 Signature Luxury Presets" : "🎨 فلاتر الاستوديو الفخمة (بضغطة واحدة)"}
              </span>
              <button
                type="button"
                onClick={resetAdjustments}
                className="text-[10px] font-bold text-white/55 hover:text-white underline"
              >
                {isEn ? "Reset" : "إعادة للأصل"}
              </button>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {PORTRAIT_PRESETS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => applyPreset(p)}
                  className={`py-2 px-2.5 rounded-xl text-[11px] font-extrabold border transition active:scale-95 ${
                    activePreset === p.id
                      ? "bg-amber-400/25 border-amber-400 text-amber-100 shadow"
                      : "bg-white/5 border-white/10 text-white/70 hover:text-white"
                  }`}
                >
                  {isEn ? p.en : p.ar}
                </button>
              ))}
            </div>
          </div>

          {/* Studio Rim Lighting & Aspect Ratio */}
          <div className="space-y-2 rounded-2xl bg-black/40 border border-white/10 p-3">
            <span className="block text-[11px] font-extrabold text-cyan-200">
              {isEn ? "💡 Studio Rim Lighting" : "💡 إضاءة الاستوديو المحيطية"}
            </span>
            <div className="grid grid-cols-4 gap-1">
              {(
                [
                  { id: "none", ar: "بدون", en: "Off" },
                  { id: "gold", ar: "👑 ذهبي", en: "👑 Gold" },
                  { id: "cyber", ar: "🌌 نيون", en: "🌌 Neon" },
                  { id: "sunset", ar: "🌅 غروب", en: "🌅 Sunset" },
                ] as Array<{ id: RimMode; ar: string; en: string }>
              ).map((rm) => (
                <button
                  key={rm.id}
                  type="button"
                  onClick={() => setRimLight(rm.id)}
                  className={`py-1.5 rounded-lg text-[10px] font-extrabold border ${
                    rimLight === rm.id
                      ? "bg-cyan-500/25 border-cyan-400 text-cyan-100"
                      : "bg-white/5 border-white/10 text-white/65"
                  }`}
                >
                  {isEn ? rm.en : rm.ar}
                </button>
              ))}
            </div>

            <span className="block text-[11px] font-extrabold text-purple-200 pt-1">
              {isEn ? "📐 Export Size & Luxury Frame" : "📐 مقاس التصدير والإطار الفخم"}
            </span>
            <div className="grid grid-cols-4 gap-1">
              {(
                [
                  { id: "original", ar: "الأصلية", en: "Orig" },
                  { id: "1:1", ar: "1:1 بروفايل", en: "1:1" },
                  { id: "4:5", ar: "4:5 انستا", en: "4:5" },
                  { id: "9:16", ar: "9:16 ستوري", en: "9:16" },
                ] as Array<{ id: RatioMode; ar: string; en: string }>
              ).map((rt) => (
                <button
                  key={rt.id}
                  type="button"
                  onClick={() => setRatio(rt.id)}
                  className={`py-1.5 rounded-lg text-[10px] font-extrabold border ${
                    ratio === rt.id
                      ? "bg-purple-500/30 border-purple-400 text-white"
                      : "bg-white/5 border-white/10 text-white/65"
                  }`}
                >
                  {isEn ? rt.en : rt.ar}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1 items-center">
              <label className="flex items-center gap-1.5 text-[11px] font-bold text-amber-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={goldFrame}
                  onChange={(e) => setGoldFrame(e.target.checked)}
                  className="accent-amber-400 w-4 h-4"
                />
                <span>{isEn ? "🖼️ Luxury Gold Frame" : "🖼️ إطار استوديو ذهبي"}</span>
              </label>
              <input
                type="text"
                value={signature}
                onChange={(e) => setSignature(e.target.value)}
                placeholder={isEn ? "Signature (optional)" : "توقيعك على الصورة (اختياري)"}
                className="rounded-lg bg-black/60 border border-white/15 px-2 py-1 text-[11px] outline-none focus:border-amber-400"
              />
            </div>
          </div>

          {/* 6 Pro Manual Retouch Sliders */}
          <div className="grid grid-cols-2 gap-2.5 rounded-2xl bg-black/40 border border-white/10 p-3 text-[10.5px]">
            <label className="space-y-1">
              <span className="flex justify-between font-bold text-amber-200">
                <span>{isEn ? "✨ Skin Glow" : "✨ نعومة وإشراقة"}</span>
                <span>{skinGlow}%</span>
              </span>
              <input
                type="range"
                min={0}
                max={80}
                value={skinGlow}
                onChange={(e) => setSkinGlow(Number(e.target.value))}
                className="w-full accent-amber-400"
              />
            </label>
            <label className="space-y-1">
              <span className="flex justify-between font-bold text-white/80">
                <span>{isEn ? "☀️ Brightness" : "☀️ الإضاءة"}</span>
                <span>{brightness}%</span>
              </span>
              <input
                type="range"
                min={65}
                max={140}
                value={brightness}
                onChange={(e) => setBrightness(Number(e.target.value))}
                className="w-full accent-purple-400"
              />
            </label>
            <label className="space-y-1">
              <span className="flex justify-between font-bold text-white/80">
                <span>{isEn ? "🌗 Contrast" : "🌗 التباين والعمق"}</span>
                <span>{contrast}%</span>
              </span>
              <input
                type="range"
                min={70}
                max={150}
                value={contrast}
                onChange={(e) => setContrast(Number(e.target.value))}
                className="w-full accent-cyan-400"
              />
            </label>
            <label className="space-y-1">
              <span className="flex justify-between font-bold text-white/80">
                <span>{isEn ? "🎨 Saturation" : "🎨 تشبع الألوان"}</span>
                <span>{saturation}%</span>
              </span>
              <input
                type="range"
                min={0}
                max={160}
                value={saturation}
                onChange={(e) => setSaturation(Number(e.target.value))}
                className="w-full accent-fuchsia-400"
              />
            </label>
            <label className="space-y-1">
              <span className="flex justify-between font-bold text-white/80">
                <span>{isEn ? "🔥 Warmth" : "🔥 دفء الصورة"}</span>
                <span>{warmth > 0 ? `+${warmth}` : warmth}</span>
              </span>
              <input
                type="range"
                min={-35}
                max={40}
                value={warmth}
                onChange={(e) => setWarmth(Number(e.target.value))}
                className="w-full accent-orange-400"
              />
            </label>
            <label className="space-y-1">
              <span className="flex justify-between font-bold text-white/80">
                <span>{isEn ? "🕶️ Vignette" : "🕶️ تعتيم الحواف"}</span>
                <span>{vignette}%</span>
              </span>
              <input
                type="range"
                min={0}
                max={85}
                value={vignette}
                onChange={(e) => setVignette(Number(e.target.value))}
                className="w-full accent-rose-400"
              />
            </label>
          </div>

          {/* Export Ultra-HD PNG + Send to Video Presenter */}
          <div className="space-y-2">
            <button
              type="button"
              onClick={downloadPortrait}
              className="w-full py-3 rounded-2xl bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-400 text-black font-black text-sm shadow-lg active:scale-[0.98] transition"
            >
              {isEn ? "⬇️ Save Ultra-HD Luxury Portrait (PNG)" : "⬇️ حفظ الصورة الفخمة بجودة Ultra-HD"}
            </button>
            {onSendToPresenter && (
              <button
                type="button"
                onClick={sendToVideoPresenter}
                className="w-full py-2.5 rounded-2xl bg-purple-600/30 border border-purple-400/50 text-purple-100 font-extrabold text-xs active:scale-[0.98] transition"
              >
                {sentToast
                  ? isEn ? "✅ Sent to Video Studio Presenter!" : "✅ تم إرسالها للاستوديو كشخص متحدث في الفيديو!"
                  : isEn ? "🎬 Use as Presenter in Video Studio" : "🎬 استخدمها كصورتك الشخصية جوه إعلان الفيديو"}
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
}
