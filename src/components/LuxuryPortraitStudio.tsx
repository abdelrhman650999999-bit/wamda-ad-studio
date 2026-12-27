"use client";

import React, { useState, useRef, useEffect } from "react";
import { PortraitProLooksBar30 } from "./CommercialPhotoPro30";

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
type FrameMode = "none" | "gold" | "magazine" | "vipCircle" | "polaroid";

type PresetConfig = {
  id: PresetId;
  ar: string;
  en: string;
  brightness: number;
  contrast: number;
  saturation: number;
  warmth: number;
  skinGlow: number;
  clarity: number;
  bokeh: number;
  vignette: number;
  rimLight: RimMode;
  lightOrbs?: boolean;
};

const PORTRAIT_PRESETS: PresetConfig[] = [
  {
    id: "dubaiGold",
    ar: "👑 استوديو دبي الذهبي",
    en: "👑 Dubai Gold",
    brightness: 106,
    contrast: 116,
    saturation: 114,
    warmth: 16,
    skinGlow: 28,
    clarity: 32,
    bokeh: 26,
    vignette: 36,
    rimLight: "gold",
    lightOrbs: true,
  },
  {
    id: "hollywood",
    ar: "🎬 سينما هوليوود",
    en: "🎬 Hollywood",
    brightness: 102,
    contrast: 125,
    saturation: 108,
    warmth: 6,
    skinGlow: 18,
    clarity: 40,
    bokeh: 32,
    vignette: 48,
    rimLight: "sunset",
    lightOrbs: true,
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
    clarity: 36,
    bokeh: 22,
    vignette: 26,
    rimLight: "none",
    lightOrbs: false,
  },
  {
    id: "leicaNoir",
    ar: "🖤 لايكا أبيض وأسود",
    en: "🖤 Leica Noir",
    brightness: 104,
    contrast: 134,
    saturation: 0,
    warmth: 0,
    skinGlow: 14,
    clarity: 48,
    bokeh: 28,
    vignette: 54,
    rimLight: "none",
    lightOrbs: false,
  },
  {
    id: "goldenHour",
    ar: "🌅 الساعة الذهبية",
    en: "🌅 Golden Hour",
    brightness: 108,
    contrast: 109,
    saturation: 122,
    warmth: 26,
    skinGlow: 36,
    clarity: 24,
    bokeh: 34,
    vignette: 24,
    rimLight: "sunset",
    lightOrbs: true,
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
    clarity: 30,
    bokeh: 18,
    vignette: 14,
    rimLight: "none",
    lightOrbs: false,
  },
  {
    id: "neonStudio",
    ar: "🌌 نيون استوديو",
    en: "🌌 Neon Studio",
    brightness: 103,
    contrast: 122,
    saturation: 126,
    warmth: -10,
    skinGlow: 22,
    clarity: 38,
    bokeh: 30,
    vignette: 42,
    rimLight: "cyber",
    lightOrbs: true,
  },
  {
    id: "film35",
    ar: "📸 فيلم 35mm",
    en: "📸 35mm Film",
    brightness: 103,
    contrast: 111,
    saturation: 92,
    warmth: 14,
    skinGlow: 20,
    clarity: 28,
    bokeh: 20,
    vignette: 38,
    rimLight: "gold",
    lightOrbs: false,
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

  // Retouch & Lens Sliders
  const [brightness, setBrightness] = useState(106);
  const [contrast, setContrast] = useState(116);
  const [saturation, setSaturation] = useState(114);
  const [warmth, setWarmth] = useState(16);
  const [skinGlow, setSkinGlow] = useState(28);
  const [clarity, setClarity] = useState(32);
  const [bokeh, setBokeh] = useState(26);
  const [focusY, setFocusY] = useState(38);
  const [vignette, setVignette] = useState(36);

  // Lighting, FX & Geometry
  const [rimLight, setRimLight] = useState<RimMode>("gold");
  const [lightOrbs, setLightOrbs] = useState(true);
  const [filmGrain, setFilmGrain] = useState(false);
  const [flipH, setFlipH] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [zoom, setZoom] = useState(100);

  // Framing & Export
  const [ratio, setRatio] = useState<RatioMode>("original");
  const [frameMode, setFrameMode] = useState<FrameMode>("none");
  const [magazineTitle, setMagazineTitle] = useState("ROYAL VIP");
  const [signature, setSignature] = useState("");
  const [comparePos, setComparePos] = useState(100);

  // AI Director State
  const [aiLoading, setAiLoading] = useState(false);
  const [aiTip, setAiTip] = useState("");
  const [aiCaption, setAiCaption] = useState("");
  const [captionCopied, setCaptionCopied] = useState(false);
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
      setAiCaption("");
      setComparePos(100);
      setRotation(0);
      setFlipH(false);
      setZoom(100);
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
    setClarity(p.clarity);
    setBokeh(p.bokeh);
    setVignette(p.vignette);
    setRimLight(p.rimLight);
    setLightOrbs(Boolean(p.lightOrbs));
    setFilmGrain(p.id === "film35" || p.id === "leicaNoir");
  };

  const renderPortraitToCanvas = (
    canvas: HTMLCanvasElement,
    image: HTMLImageElement,
    maxDim: number,
    splitPercent: number
  ) => {
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const rotated90 = rotation % 180 !== 0;
    const iw = rotated90 ? image.naturalHeight || 1080 : image.naturalWidth || 1080;
    const ih = rotated90 ? image.naturalWidth || 1080 : image.naturalHeight || 1080;

    let outW = iw;
    let outH = ih;
    const effectiveRatio: RatioMode = frameMode === "vipCircle" ? "1:1" : ratio;

    if (effectiveRatio === "1:1") {
      outW = maxDim;
      outH = maxDim;
    } else if (effectiveRatio === "4:5") {
      outW = Math.round(maxDim * 0.8);
      outH = maxDim;
    } else if (effectiveRatio === "9:16") {
      outW = Math.round(maxDim * 0.5625);
      outH = maxDim;
    } else {
      const sc = Math.min(1, maxDim / Math.max(iw, ih));
      outW = Math.max(320, Math.round(iw * sc));
      outH = Math.max(320, Math.round(ih * sc));
    }

    canvas.width = outW;
    canvas.height = outH;

    const padX =
      frameMode === "gold"
        ? Math.round(Math.min(outW, outH) * 0.045)
        : frameMode === "polaroid"
        ? Math.round(Math.min(outW, outH) * 0.055)
        : 0;
    const padTop = padX;
    const padBottom =
      frameMode === "polaroid" ? Math.round(Math.min(outW, outH) * 0.16) : padX;

    const frameW = outW - padX * 2;
    const frameH = outH - padTop - padBottom;

    // Frame Background
    if (frameMode === "gold" || frameMode === "vipCircle") {
      const bgGrad = ctx.createLinearGradient(0, 0, outW, outH);
      bgGrad.addColorStop(0, "#07050f");
      bgGrad.addColorStop(0.5, "#191229");
      bgGrad.addColorStop(1, "#06040c");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, outW, outH);
    } else if (frameMode === "polaroid") {
      ctx.fillStyle = "#f8f7f4";
      ctx.fillRect(0, 0, outW, outH);
    }

    const drawTransformed = (targetCtx: CanvasRenderingContext2D) => {
      targetCtx.save();
      const cx = padX + frameW / 2;
      const cy = padTop + frameH / 2;
      targetCtx.translate(cx, cy);
      if (flipH) targetCtx.scale(-1, 1);
      if (rotation) targetCtx.rotate((rotation * Math.PI) / 180);
      const z = Math.max(1, zoom / 100);
      const rawW = image.naturalWidth || 1080;
      const rawH = image.naturalHeight || 1080;
      const sc = Math.max(frameW / iw, frameH / ih) * z;
      const dw = rawW * sc;
      const dh = rawH * sc;
      targetCtx.drawImage(image, -dw / 2, -dh / 2, dw, dh);
      targetCtx.restore();
    };

    const clipToFrame = (targetCtx: CanvasRenderingContext2D) => {
      targetCtx.beginPath();
      if (frameMode === "vipCircle") {
        const r = Math.min(outW, outH) * 0.43;
        targetCtx.arc(outW / 2, outH / 2, r, 0, Math.PI * 2);
      } else {
        targetCtx.rect(padX, padTop, frameW, frameH);
      }
      targetCtx.clip();
    };

    // 1. Original image underneath (right side of Before/After slider)
    ctx.save();
    clipToFrame(ctx);
    ctx.filter = "none";
    drawTransformed(ctx);
    ctx.restore();

    // 2. Luxury Edited Layer clipped to [0 .. splitX]
    const splitX = Math.round((outW * splitPercent) / 100);
    if (splitX > 0) {
      ctx.save();
      clipToFrame(ctx);
      ctx.beginPath();
      ctx.rect(0, 0, splitX, outH);
      ctx.clip();

      const sepiaAmt = warmth > 0 ? Math.min(35, Math.round(warmth * 0.75)) : 0;
      const hueShift = warmth < 0 ? Math.round(warmth * 0.45) : 0;
      const effContrast = Math.round(contrast + clarity * 0.18);
      const baseFilter = `brightness(${brightness}%) contrast(${effContrast}%) saturate(${saturation}%) sepia(${sepiaAmt}%) hue-rotate(${hueShift}deg)`;

      // DSLR f/1.4 Background Bokeh Blur Pass (blurred full frame, then sharp focal oval painted over face!)
      if (bokeh > 4) {
        const blurPx = Math.max(2, Math.round((bokeh / 100) * Math.min(outW, outH) * 0.022));
        ctx.save();
        ctx.filter = `${baseFilter} blur(${blurPx}px)`;
        drawTransformed(ctx);
        ctx.restore();

        // Paint sharp center-upper focal portrait onto offscreen canvas & feather mask it smoothly
        const sharpCanvas = document.createElement("canvas");
        sharpCanvas.width = outW;
        sharpCanvas.height = outH;
        const sctx = sharpCanvas.getContext("2d");
        if (sctx) {
          sctx.filter = baseFilter;
          drawTransformed(sctx);
          sctx.filter = "none";
          sctx.globalCompositeOperation = "destination-in";
          const fcx = padX + frameW * 0.5;
          const fcy = padTop + frameH * (focusY / 100);
          const rx = frameW * 0.42;
          const ry = frameH * 0.52;
          sctx.save();
          sctx.translate(fcx, fcy);
          sctx.scale(1, ry / Math.max(1, rx));
          const maskGrad = sctx.createRadialGradient(0, 0, rx * 0.48, 0, 0, rx * 1.15);
          maskGrad.addColorStop(0, "rgba(0,0,0,1)");
          maskGrad.addColorStop(0.68, "rgba(0,0,0,0.92)");
          maskGrad.addColorStop(1, "rgba(0,0,0,0)");
          sctx.fillStyle = maskGrad;
          sctx.fillRect(-rx * 2, -rx * 2, rx * 4, rx * 4);
          sctx.restore();
          ctx.drawImage(sharpCanvas, 0, 0);
        }
      } else {
        ctx.filter = baseFilter;
        drawTransformed(ctx);
        ctx.filter = "none";
      }

      // Ultra-HD Eye & Detail Clarity Micro-Contrast Pass
      if (clarity > 10) {
        ctx.save();
        ctx.globalCompositeOperation = "overlay";
        ctx.globalAlpha = Math.min(0.28, clarity / 260);
        ctx.filter = `contrast(${115 + Math.round(clarity * 0.4)}%) saturate(95%)`;
        drawTransformed(ctx);
        ctx.restore();
      }

      // Soft-Light Skin Radiance Bloom
      if (skinGlow > 0) {
        ctx.save();
        ctx.globalCompositeOperation = "soft-light";
        ctx.globalAlpha = Math.min(0.62, skinGlow / 115);
        ctx.filter = `blur(${Math.max(4, Math.round(Math.min(outW, outH) * 0.012))}px) brightness(112%)`;
        drawTransformed(ctx);
        ctx.restore();
      }

      // Cool tone tint when warmth < 0
      if (warmth < 0) {
        ctx.save();
        ctx.globalCompositeOperation = "soft-light";
        ctx.fillStyle = `rgba(56, 189, 248, ${Math.min(0.28, Math.abs(warmth) / 110).toFixed(3)})`;
        ctx.fillRect(padX, padTop, frameW, frameH);
        ctx.restore();
      }

      // Studio Rim Lighting Overlays
      if (rimLight === "gold") {
        ctx.save();
        ctx.globalCompositeOperation = "screen";
        const g1 = ctx.createRadialGradient(
          padX + frameW * 0.88,
          padTop + frameH * 0.16,
          10,
          padX + frameW * 0.88,
          padTop + frameH * 0.16,
          Math.max(frameW, frameH) * 0.72
        );
        g1.addColorStop(0, "rgba(253, 224, 71, 0.36)");
        g1.addColorStop(0.45, "rgba(245, 158, 11, 0.14)");
        g1.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = g1;
        ctx.fillRect(padX, padTop, frameW, frameH);
        ctx.restore();
      } else if (rimLight === "cyber") {
        ctx.save();
        ctx.globalCompositeOperation = "screen";
        const leftRim = ctx.createLinearGradient(padX, padTop, padX + frameW * 0.45, padTop + frameH * 0.4);
        leftRim.addColorStop(0, "rgba(34, 211, 238, 0.38)");
        leftRim.addColorStop(1, "rgba(34, 211, 238, 0)");
        ctx.fillStyle = leftRim;
        ctx.fillRect(padX, padTop, frameW, frameH);

        const rightRim = ctx.createLinearGradient(padX + frameW, padTop + frameH * 0.2, padX + frameW * 0.55, padTop + frameH * 0.7);
        rightRim.addColorStop(0, "rgba(217, 70, 239, 0.40)");
        rightRim.addColorStop(1, "rgba(217, 70, 239, 0)");
        ctx.fillStyle = rightRim;
        ctx.fillRect(padX, padTop, frameW, frameH);
        ctx.restore();
      } else if (rimLight === "sunset") {
        ctx.save();
        ctx.globalCompositeOperation = "screen";
        const sun = ctx.createRadialGradient(
          padX + frameW * 0.15,
          padTop + frameH * 0.12,
          10,
          padX + frameW * 0.15,
          padTop + frameH * 0.12,
          Math.max(frameW, frameH) * 0.8
        );
        sun.addColorStop(0, "rgba(251, 146, 60, 0.42)");
        sun.addColorStop(0.5, "rgba(244, 63, 94, 0.14)");
        sun.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = sun;
        ctx.fillRect(padX, padTop, frameW, frameH);
        ctx.restore();
      }

      // Cinematic Floating Bokeh Light Orbs
      if (lightOrbs) {
        ctx.save();
        ctx.globalCompositeOperation = "screen";
        const orbs = [
          { x: 0.12, y: 0.18, r: 0.08, c: rimLight === "cyber" ? "rgba(34,211,238,0.22)" : "rgba(253,224,71,0.22)" },
          { x: 0.88, y: 0.24, r: 0.11, c: rimLight === "cyber" ? "rgba(217,70,239,0.20)" : "rgba(251,191,36,0.20)" },
          { x: 0.16, y: 0.82, r: 0.09, c: "rgba(255,255,255,0.12)" },
          { x: 0.85, y: 0.78, r: 0.07, c: rimLight === "cyber" ? "rgba(56,189,248,0.22)" : "rgba(245,158,11,0.22)" },
          { x: 0.92, y: 0.52, r: 0.045, c: "rgba(254,240,138,0.28)" },
        ];
        for (let oi = 0; oi < orbs.length; oi++) {
          const ob = orbs[oi];
          const ox = padX + frameW * ob.x;
          const oy = padTop + frameH * ob.y;
          const orad = Math.min(frameW, frameH) * ob.r;
          const og = ctx.createRadialGradient(ox, oy, orad * 0.1, ox, oy, orad);
          og.addColorStop(0, ob.c);
          og.addColorStop(1, "rgba(0,0,0,0)");
          ctx.fillStyle = og;
          ctx.beginPath();
          ctx.arc(ox, oy, orad, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // Film matte lift & subtle analog grain
      if (activePreset === "film35") {
        ctx.save();
        ctx.globalCompositeOperation = "lighten";
        ctx.fillStyle = "rgba(26, 20, 32, 0.20)";
        ctx.fillRect(padX, padTop, frameW, frameH);
        ctx.restore();
      }
      if (filmGrain) {
        ctx.save();
        ctx.fillStyle = "rgba(255,255,255,0.06)";
        for (let gi = 0; gi < 420; gi++) {
          const gx = padX + ((gi * 7919) % Math.max(1, frameW));
          const gy = padTop + ((gi * 6271) % Math.max(1, frameH));
          ctx.fillRect(gx, gy, 2, 2);
        }
        ctx.restore();
      }

      // Luxury Vignette
      if (vignette > 0) {
        ctx.save();
        const cx = padX + frameW / 2;
        const cy = padTop + frameH / 2;
        const rInner = Math.min(frameW, frameH) * 0.32;
        const rOuter = Math.max(frameW, frameH) * 0.78;
        const vig = ctx.createRadialGradient(cx, cy, rInner, cx, cy, rOuter);
        vig.addColorStop(0, "rgba(0,0,0,0)");
        vig.addColorStop(1, `rgba(4,3,10,${Math.min(0.86, vignette / 95).toFixed(3)})`);
        ctx.fillStyle = vig;
        ctx.fillRect(padX, padTop, frameW, frameH);
        ctx.restore();
      }

      ctx.restore();
    }

    // Editorial Luxury Frames & Overlays
    if (frameMode === "gold") {
      ctx.save();
      const borderGrad = ctx.createLinearGradient(0, 0, outW, outH);
      borderGrad.addColorStop(0, "#fef08a");
      borderGrad.addColorStop(0.5, "#d97706");
      borderGrad.addColorStop(1, "#fde047");
      ctx.strokeStyle = borderGrad;
      ctx.lineWidth = Math.max(3, Math.round(Math.min(outW, outH) * 0.006));
      ctx.strokeRect(padX, padTop, frameW, frameH);
      ctx.restore();
    } else if (frameMode === "vipCircle") {
      ctx.save();
      const r = Math.min(outW, outH) * 0.43;
      const ringGrad = ctx.createLinearGradient(0, 0, outW, outH);
      ringGrad.addColorStop(0, "#fde047");
      ringGrad.addColorStop(0.5, "#d946ef");
      ringGrad.addColorStop(1, "#22d3ee");
      ctx.shadowColor = "rgba(253,224,71,0.65)";
      ctx.shadowBlur = Math.round(outW * 0.03);
      ctx.strokeStyle = ringGrad;
      ctx.lineWidth = Math.max(6, Math.round(outW * 0.018));
      ctx.beginPath();
      ctx.arc(outW / 2, outH / 2, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    } else if (frameMode === "magazine") {
      ctx.save();
      // Top Magazine Masthead Gradient
      const topGrad = ctx.createLinearGradient(0, 0, 0, outH * 0.25);
      topGrad.addColorStop(0, "rgba(0,0,0,0.72)");
      topGrad.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = topGrad;
      ctx.fillRect(0, 0, outW, outH * 0.25);

      const mastSize = Math.round(outW * 0.145);
      ctx.font = `900 ${mastSize}px Georgia, serif`;
      ctx.textAlign = "center";
      ctx.fillStyle = "#fde047";
      ctx.shadowColor = "rgba(0,0,0,0.85)";
      ctx.shadowBlur = 16;
      ctx.fillText((magazineTitle || "ROYAL VIP").toUpperCase().slice(0, 12), outW / 2, mastSize * 1.15);

      // Subtle luxury issue subtitle
      const subSize = Math.max(12, Math.round(outW * 0.028));
      ctx.font = `700 ${subSize}px sans-serif`;
      ctx.fillStyle = "rgba(255,255,255,0.88)";
      ctx.fillText("EXCLUSIVE EDITION  •  2026", outW / 2, mastSize * 1.42);

      // Outer thin editorial border
      ctx.strokeStyle = "rgba(253,224,71,0.75)";
      ctx.lineWidth = Math.max(2, Math.round(outW * 0.005));
      const mPad = Math.round(outW * 0.025);
      ctx.strokeRect(mPad, mPad, outW - mPad * 2, outH - mPad * 2);
      ctx.restore();
    } else if (frameMode === "polaroid") {
      ctx.save();
      ctx.strokeStyle = "rgba(0,0,0,0.12)";
      ctx.lineWidth = 2;
      ctx.strokeRect(padX, padTop, frameW, frameH);
      const capSize = Math.max(16, Math.round(Math.min(outW, outH) * 0.036));
      ctx.font = `700 italic ${capSize}px Georgia, serif`;
      ctx.textAlign = "center";
      ctx.fillStyle = "#18181b";
      ctx.fillText(
        signature.trim() || (isEn ? "Royal Studio Edition ✦" : "✦ إطلالة ملكية"),
        outW / 2,
        outH - Math.round(padBottom * 0.42)
      );
      ctx.restore();
    }

    // Custom Signature (for non-polaroid frames)
    if (signature.trim() && frameMode !== "polaroid") {
      ctx.save();
      const fontSize = Math.max(16, Math.round(Math.min(outW, outH) * 0.032));
      ctx.font = `800 ${fontSize}px sans-serif`;
      ctx.textAlign = "right";
      ctx.fillStyle = "rgba(255, 255, 255, 0.88)";
      ctx.shadowColor = "rgba(0,0,0,0.88)";
      ctx.shadowBlur = 10;
      ctx.fillText(
        signature.trim(),
        outW - padX - Math.round(fontSize * 0.9),
        outH - padBottom - Math.round(fontSize * 0.9)
      );
      ctx.restore();
    }

    // Before/After Divider Line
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
    clarity,
    bokeh,
    focusY,
    vignette,
    rimLight,
    lightOrbs,
    filmGrain,
    flipH,
    rotation,
    zoom,
    ratio,
    frameMode,
    magazineTitle,
    signature,
    comparePos,
  ]);

  const runAiAutoRetouch = async () => {
    if (!imgEl) return;
    setAiLoading(true);
    setAiTip("");
    setAiCaption("");
    try {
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
      if (typeof data.clarity === "number") setClarity(data.clarity);
      if (typeof data.bokeh === "number") setBokeh(data.bokeh);
      if (typeof data.vignette === "number") setVignette(data.vignette);
      if (data.rimLight) setRimLight(data.rimLight as RimMode);
      setComparePos(100);
      setAiTip(String(data.tip || ""));
      setAiCaption(String(data.caption || ""));
    } catch {
      setAiTip(
        isEn
          ? "Applied Royal Dubai Gold studio retouch."
          : "تم تطبيق إعدادات استوديو دبي الذهبي الملكية."
      );
      applyPreset(PORTRAIT_PRESETS[0]);
    } finally {
      setAiLoading(false);
    }
  };

  const exportUltraHdPortrait = (): string => {
    if (!imgEl) return "";
    const hd = document.createElement("canvas");
    renderPortraitToCanvas(hd, imgEl, 2048, 100);
    return hd.toDataURL("image/png", 1.0);
  };

  const downloadPortrait = () => {
    const url = exportUltraHdPortrait();
    if (!url) return;
    const a = document.createElement("a");
    a.href = url;
    a.download = `wamda-royal-portrait-${Date.now()}.png`;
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

  const copyAiCaption = async () => {
    if (!aiCaption) return;
    try {
      await navigator.clipboard.writeText(aiCaption);
      setCaptionCopied(true);
      window.setTimeout(() => setCaptionCopied(false), 2000);
    } catch {}
  };

  const resetAdjustments = () => {
    setBrightness(100);
    setContrast(100);
    setSaturation(100);
    setWarmth(0);
    setSkinGlow(0);
    setClarity(0);
    setBokeh(0);
    setVignette(0);
    setRimLight("none");
    setLightOrbs(false);
    setFilmGrain(false);
    setFrameMode("none");
    setFlipH(false);
    setRotation(0);
    setZoom(100);
    setComparePos(100);
  };

  return (
    <div className="glass-card rounded-3xl p-4 space-y-4 border border-amber-400/30">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="font-black text-base text-amber-200">
            {isEn ? "Luxury Portrait Studio 3.0 PRO" : "استوديو الصور الشخصية الملكي 3.0 PRO"}
          </h2>
          <p className="text-[11px] text-white/65">
            {isEn
              ? "DSLR f/1.4 Bokeh, Ultra-HD Eye Clarity, Magazine Covers & AI Retouch."
              : "عزل كاميرات DSLR f/1.4، حدة العيون Ultra-HD، أغلفة مجلات، وريتاتش ذكي."}
          </p>
        </div>
        <span className="px-2 py-0.5 rounded-full bg-amber-400/20 border border-amber-400/45 text-[10px] font-black text-amber-200 shrink-0">
          2K PRO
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
          <PortraitProLooksBar30
            isEn={isEn}
            onApplyLook={(lk) => {
              setBrightness(lk.brightness);
              setContrast(lk.contrast);
              setSaturation(lk.saturation);
              setWarmth(lk.warmth);
              setSkinGlow(lk.skinGlow);
              setClarity(lk.clarity);
              setBokeh(lk.bokeh);
              setVignette(lk.vignette);
              setFilmGrain(lk.filmGrain);
            }}
            onReset={() => {
              setBrightness(106);
              setContrast(116);
              setSaturation(114);
              setWarmth(16);
              setSkinGlow(28);
              setClarity(32);
              setBokeh(26);
              setVignette(36);
              setFilmGrain(false);
            }}
          />

          {/* Live High-Res Canvas Stage */}
          <div className="space-y-2">
            <div className="relative rounded-2xl overflow-hidden border border-amber-400/35 bg-black/75 shadow-2xl flex items-center justify-center">
              <canvas
                ref={previewCanvasRef}
                className="max-w-full max-h-[430px] w-auto h-auto object-contain block"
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

            {/* Interactive Before / After Slider + Quick Geometry Bar */}
            <div className="flex items-center gap-2 bg-black/45 px-3 py-1.5 rounded-xl border border-white/10">
              <span className="text-[10px] font-bold text-white/65 shrink-0">
                {isEn ? "Before/After:" : "قبل / بعد:"}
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

            <div className="grid grid-cols-4 gap-1.5">
              <button
                type="button"
                onClick={() => setFlipH((v) => !v)}
                className={`py-1.5 rounded-xl text-[10.5px] font-extrabold border ${
                  flipH ? "bg-purple-600/35 border-purple-400 text-white" : "bg-white/5 border-white/10 text-white/75"
                }`}
              >
                {isEn ? "↔️ Flip" : "↔️ قلب"}
              </button>
              <button
                type="button"
                onClick={() => setRotation((r) => (r + 90) % 360)}
                className="py-1.5 rounded-xl text-[10.5px] font-extrabold border bg-white/5 border-white/10 text-white/75 active:scale-95"
              >
                {isEn ? "↻ Rotate" : "↻ تدوير"}
              </button>
              <button
                type="button"
                onClick={() => setLightOrbs((v) => !v)}
                className={`py-1.5 rounded-xl text-[10.5px] font-extrabold border ${
                  lightOrbs ? "bg-amber-400/25 border-amber-400 text-amber-200" : "bg-white/5 border-white/10 text-white/65"
                }`}
              >
                {isEn ? "✨ Orbs" : "✨ بوكيه"}
              </button>
              <button
                type="button"
                onClick={() => setFilmGrain((v) => !v)}
                className={`py-1.5 rounded-xl text-[10.5px] font-extrabold border ${
                  filmGrain ? "bg-cyan-500/25 border-cyan-400 text-cyan-200" : "bg-white/5 border-white/10 text-white/65"
                }`}
              >
                {isEn ? "🎞️ Grain" : "🎞️ فيلم"}
              </button>
            </div>
          </div>

          {/* 1-Tap AI Vision Auto-Retouch + Luxury Caption Generator */}
          <button
            type="button"
            onClick={runAiAutoRetouch}
            disabled={aiLoading}
            className="w-full py-2.5 px-3 rounded-2xl bg-gradient-to-r from-amber-400 via-yellow-500 to-fuchsia-500 text-black font-black text-xs pro-sheen titanium-glow active:scale-[0.98] transition disabled:opacity-60"
          >
            {aiLoading
              ? isEn ? "⏳ AI Analyzing Portrait & Writing Caption..." : "⏳ الذكاء الاصطناعي بيظبط الإضاءة والعزل والكابشن..."
              : isEn ? "⚡ 1-Tap AI Royal Retouch + Caption" : "⚡ تحسين ملكي تلقائي بالذكاء الاصطناعي + كابشن"}
          </button>

          {(aiTip || aiCaption) && (
            <div className="rounded-2xl bg-amber-500/10 border border-amber-400/30 p-2.5 space-y-1.5">
              {aiTip && <p className="text-[11px] font-bold text-amber-200">✨ {aiTip}</p>}
              {aiCaption && (
                <div className="flex items-center justify-between gap-2 bg-black/45 rounded-xl px-2.5 py-1.5 border border-white/10">
                  <span className="text-[11px] text-white/90 font-semibold">{aiCaption}</span>
                  <button
                    type="button"
                    onClick={copyAiCaption}
                    className="px-2 py-1 rounded-lg bg-amber-400/25 border border-amber-400/45 text-[10px] font-black text-amber-200 shrink-0"
                  >
                    {captionCopied ? "✅" : isEn ? "Copy" : "نسخ"}
                  </button>
                </div>
              )}
            </div>
          )}

          {/* 8 Signature Luxury Studio Presets */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-white/85">
                {isEn ? "🎨 Signature Luxury Presets" : "🎨 فلاتر الاستوديو الملكية (بضغطة)"}
              </span>
              <button
                type="button"
                onClick={resetAdjustments}
                className="text-[10px] font-bold text-white/55 hover:text-white underline"
              >
                {isEn ? "Reset All" : "إعادة للأصل"}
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

          {/* 5 Luxury Editorial Frames & Covers */}
          <div className="space-y-2 rounded-2xl bg-black/40 border border-white/10 p-3">
            <span className="block text-[11px] font-extrabold text-amber-200">
              {isEn ? "🖼️ Luxury Covers & VIP Frames" : "🖼️ إطارات فخمة وأغلفة مجلات عالمية"}
            </span>
            <div className="grid grid-cols-3 gap-1">
              {(
                [
                  { id: "none", ar: "بدون إطار", en: "Clean" },
                  { id: "gold", ar: "👑 إطار ذهبي", en: "👑 Gold" },
                  { id: "magazine", ar: "📰 غلاف مجلة", en: "📰 Magazine" },
                  { id: "vipCircle", ar: "⭕ بروفايل VIP", en: "⭕ VIP Ring" },
                  { id: "polaroid", ar: "🎞️ بولارويد", en: "🎞️ Polaroid" },
                ] as Array<{ id: FrameMode; ar: string; en: string }>
              ).map((fm) => (
                <button
                  key={fm.id}
                  type="button"
                  onClick={() => setFrameMode(fm.id)}
                  className={`py-1.5 px-1 rounded-lg text-[10px] font-extrabold border ${
                    frameMode === fm.id
                      ? "bg-amber-400/25 border-amber-400 text-amber-100"
                      : "bg-white/5 border-white/10 text-white/65"
                  }`}
                >
                  {isEn ? fm.en : fm.ar}
                </button>
              ))}
            </div>

            {frameMode === "magazine" && (
              <input
                type="text"
                value={magazineTitle}
                onChange={(e) => setMagazineTitle(e.target.value)}
                placeholder="FORBES / VOGUE / ROYAL VIP"
                className="w-full rounded-lg bg-black/60 border border-amber-400/35 px-2.5 py-1.5 text-xs font-bold text-amber-200 outline-none"
              />
            )}

            <span className="block text-[11px] font-extrabold text-cyan-200 pt-1">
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
              {isEn ? "📐 Export Size & Custom Signature" : "📐 مقاس التصدير والتوقيع الشخصي"}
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

            <input
              type="text"
              value={signature}
              onChange={(e) => setSignature(e.target.value)}
              placeholder={isEn ? "Your signature / handle (optional)" : "توقيعك أو اسمك على الصورة (اختياري)"}
              className="w-full rounded-lg bg-black/60 border border-white/15 px-2.5 py-1.5 text-[11px] outline-none focus:border-amber-400"
            />
          </div>

          {/* 9 Pro DSLR Lens & Retouch Sliders */}
          <div className="grid grid-cols-2 gap-2.5 rounded-2xl bg-black/40 border border-white/10 p-3 text-[10.5px]">
            <label className="space-y-1">
              <span className="flex justify-between font-bold text-cyan-200">
                <span>{isEn ? "📸 DSLR Bokeh f/1.4" : "📸 عزل الخلفية f/1.4"}</span>
                <span>{bokeh}%</span>
              </span>
              <input
                type="range"
                min={0}
                max={100}
                value={bokeh}
                onChange={(e) => setBokeh(Number(e.target.value))}
                className="w-full accent-cyan-400"
              />
            </label>
            <label className="space-y-1">
              <span className="flex justify-between font-bold text-emerald-200">
                <span>{isEn ? "💎 Eye & HD Clarity" : "💎 حدة التفاصيل"}</span>
                <span>{clarity}%</span>
              </span>
              <input
                type="range"
                min={0}
                max={100}
                value={clarity}
                onChange={(e) => setClarity(Number(e.target.value))}
                className="w-full accent-emerald-400"
              />
            </label>
            <label className="space-y-1">
              <span className="flex justify-between font-bold text-amber-200">
                <span>{isEn ? "✨ Skin Glow" : "✨ نعومة البشرة"}</span>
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
              <span className="flex justify-between font-bold text-purple-200">
                <span>{isEn ? "🔍 Portrait Zoom" : "🔍 تقريب الكادر"}</span>
                <span>{zoom}%</span>
              </span>
              <input
                type="range"
                min={100}
                max={165}
                value={zoom}
                onChange={(e) => setZoom(Number(e.target.value))}
                className="w-full accent-purple-400"
              />
            </label>
            {bokeh > 4 && (
              <label className="space-y-1 col-span-2">
                <span className="flex justify-between font-bold text-sky-200">
                  <span>{isEn ? "🎯 Lens Focus Height (Face Position)" : "🎯 ارتفاع نقطة التركيز (مكان الوجه)"}</span>
                  <span>{focusY}%</span>
                </span>
                <input
                  type="range"
                  min={18}
                  max={72}
                  value={focusY}
                  onChange={(e) => setFocusY(Number(e.target.value))}
                  className="w-full accent-sky-400"
                />
              </label>
            )}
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
                <span>{isEn ? "🌗 Contrast" : "🌗 التباين"}</span>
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
                <span>{isEn ? "🔥 Warmth" : "🔥 الدفء"}</span>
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
            <label className="space-y-1 col-span-2">
              <span className="flex justify-between font-bold text-white/80">
                <span>{isEn ? "🕶️ Cinema Vignette" : "🕶️ تعتيم الحواف السينمائي"}</span>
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

          {/* Export Ultra-HD 2K PNG + Send to Video Presenter */}
          <div className="space-y-2">
            <button
              type="button"
              onClick={downloadPortrait}
              className="w-full py-3 rounded-2xl bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-400 text-black font-black text-sm shadow-lg active:scale-[0.98] transition"
            >
              {isEn ? "⬇️ Save Ultra-HD 2K Royal Portrait (PNG)" : "⬇️ حفظ الصورة الملكية بجودة 2K Ultra-HD"}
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
