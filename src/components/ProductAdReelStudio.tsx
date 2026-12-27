"use client";
import { replaceTrackedBlobUrl } from "../lib/safeBlobUrl";
import React, { useState, useRef, useEffect } from "react";
import ViralPublishPackModalV68 from "./ViralPublishPackModalV68";
import { exportStandardMp4WithWebCodecs } from "../lib/standardMp4Encoder";
import {
  createUnlockedExportAudio,
  fetchSceneVoiceBuffer,
  ScheduledVoiceClip,
} from "../lib/audioSyncEngine";
import { drawViralFreeWatermarkV58 } from "../lib/viralWatermarkV58";
import { drawStudioVignette } from "../lib/cinemaVisualFx";
import { ProductReelPresets30 } from "./CommercialPhotoPro30";

type AdThemeKey = "luxuryGold" | "neonBrand" | "appleClean";

type AdTheme = {
  ar: string;
  en: string;
  bg1: string;
  bg2: string;
  accent: string;
  accent2: string;
  text: string;
  sub: string;
  isLight: boolean;
};

const AD_THEMES: Record<AdThemeKey, AdTheme> = {
  luxuryGold: {
    ar: "👑 ذهبي فاخر",
    en: "👑 Luxury Gold",
    bg1: "#09080e",
    bg2: "#1c1408",
    accent: "#f59e0b",
    accent2: "#fef08a",
    text: "#ffffff",
    sub: "#fde68a",
    isLight: false,
  },
  neonBrand: {
    ar: "⚡ نيون براند",
    en: "⚡ Neon Brand",
    bg1: "#070b1a",
    bg2: "#1e1038",
    accent: "#ec4899",
    accent2: "#38bdf8",
    text: "#ffffff",
    sub: "#e0f2fe",
    isLight: false,
  },
  appleClean: {
    ar: "🤍 أبيض عصري",
    en: "🤍 Apple Clean",
    bg1: "#f8fafc",
    bg2: "#e2e8f0",
    accent: "#2563eb",
    accent2: "#f59e0b",
    text: "#0f172a",
    sub: "#334155",
    isLight: true,
  },
};

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function easeOutBack(t: number): number {
  const x = clamp01(t);
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
}

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.lineTo(x + w - rr, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
  ctx.lineTo(x + w, y + h - rr);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
  ctx.lineTo(x + rr, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
  ctx.lineTo(x, y + rr);
  ctx.quadraticCurveTo(x, y, x + rr, y);
  ctx.closePath();
}

type Props = {
  isEn: boolean;
  adLang: "ar" | "en";
};

export default function ProductAdReelStudio({ isEn, adLang }: Props) {
  const [brandName, setBrandName] = useState("متجر ومضة الفاخر");
  const [productTitle, setProductTitle] = useState("ساعة ذكية ألترا مقاومة للماء");
  const [oldPrice, setOldPrice] = useState("1,200 ج");
  const [newPrice, setNewPrice] = useState("799 ج");
  const [discountBadge, setDiscountBadge] = useState("خصم 33% اليوم فقط");
  const [featuresText, setFeaturesText] = useState("بطارية تدوم 7 أيام\nشحن سريع وتوصيل لكل المحافظات\nضمان استبدال فوري 14 يوم");
  const [whatsappCta, setWhatsappCta] = useState("اطلب الآن على واتساب • الدفع عند الاستلام");
  const [voiceScript, setVoiceScript] = useState(
    "عرض اليوم مش هيتكرر! الساعة الذكية ألترا المقاومة للماء بخصم 33 في المية، بسعر 799 جنيه بس بدل 1200 جنيه، والتوصيل لحد باب البيت والدفع عند الاستلام. ابعتلنا على واتساب دلوقتي قبل نفاد الكمية!"
  );
  const [themeKey, setThemeKey] = useState<AdThemeKey>("luxuryGold");
  const [ratio, setRatio] = useState<"9:16" | "16:9">("9:16");
  const [photoDataUrl, setPhotoDataUrl] = useState<string>("");
  const [generatingImg, setGeneratingImg] = useState(false);

  const [isPlaying, setIsPlaying] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [exportMsg, setExportMsg] = useState("");
  const [exportedUrl, setExportedUrl] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const secRef = useRef<number>(0);
  const lastRef = useRef<number>(0);
  const DURATION_SEC = 14;

  useEffect(() => {
    if (!photoDataUrl) {
      imgRef.current = null;
      return;
    }
    const im = new window.Image();
    if (photoDataUrl.indexOf("http") === 0) im.crossOrigin = "anonymous";
    im.src = photoDataUrl;
    imgRef.current = im;
  }, [photoDataUrl]);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") setPhotoDataUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const generateAiProductPhoto = async () => {
    if (generatingImg) return;
    setGeneratingImg(true);
    setExportMsg(isEn ? "🎨 Drawing luxury product visual..." : "🎨 جاري تصميم صورة احترافية للمنتج بالـ AI...");
    try {
      const res = await fetch("/api/scene-art", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: productTitle,
          narration: `Commercial luxury product photography of ${productTitle}, studio spotlight, ultra sharp`,
          mode: "motion",
          ratio,
        }),
      });
      const data = await res.json();
      if (res.ok && data?.dataUrl) {
        setPhotoDataUrl(String(data.dataUrl));
        setExportMsg(isEn ? "✅ Product visual ready!" : "✅ تم تصميم صورة المنتج بنجاح!");
      }
    } catch {
      setExportMsg(isEn ? "⚠️ Could not generate photo, try uploading yours" : "⚠️ تعذر الرسم، يمكنك رفع صورة منتجك مباشرة");
    } finally {
      setGeneratingImg(false);
    }
  };

  const autoBuildSalesScript = () => {
    const feats = featuresText
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 2)
      .join("، و");
    const built = `عرض ناري مش هيتكرر من ${brandName}! ${productTitle}، ${feats ? feats + "، " : ""}دلوقتي بـ ${newPrice} بس بدل ${oldPrice}! ${discountBadge}. اطلب دلوقتي من واتساب والدفع عند الاستلام.`;
    setVoiceScript(built);
  };

  const renderAdFrame = (ctx: CanvasRenderingContext2D, W: number, H: number, t: number) => {
    const th = AD_THEMES[themeKey] || AD_THEMES.luxuryGold;
    const isWide = W >= H;
    const wrapped = ((t % DURATION_SEC) + DURATION_SEC) % DURATION_SEC;

    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, W, H);

    // 1. Luxury Gradient Backdrop
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, th.bg1);
    bg.addColorStop(1, th.bg2);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // 2. Animated Studio Spotlight Beam
    const spotX = W * (0.5 + Math.sin(wrapped * 0.7) * 0.16);
    const spotY = H * (isWide ? 0.45 : 0.34);
    const spot = ctx.createRadialGradient(spotX, spotY, 20, spotX, spotY, Math.max(W, H) * 0.6);
    spot.addColorStop(0, th.accent);
    spot.addColorStop(1, "rgba(0,0,0,0)");
    ctx.globalAlpha = th.isLight ? 0.16 : 0.24;
    ctx.fillStyle = spot;
    ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = 1;

    // 3. Top Brand Header + Discount Starburst Pill
    ctx.direction = "rtl";
    const topY = Math.round(H * (isWide ? 0.08 : 0.065));
    const brandFs = Math.round(Math.min(W, H) * 0.036);
    ctx.font = `900 ${brandFs}px "Cairo", "Tajawal", sans-serif`;
    ctx.fillStyle = th.sub;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(`✦ ${brandName.slice(0, 32)} ✦`, W / 2, topY);

    // Bouncing Discount Badge
    const badgePop = easeOutBack(clamp01(wrapped / 0.55));
    const pulse = 1 + Math.sin(wrapped * 5.2) * 0.04;
    const badgeFs = Math.round(Math.min(W, H) * 0.034);
    ctx.save();
    ctx.translate(W / 2, topY + Math.round(brandFs * 1.75));
    ctx.scale(badgePop * pulse, badgePop * pulse);
    ctx.font = `900 ${badgeFs}px "Cairo", sans-serif`;
    const bw = Math.min(W * 0.8, ctx.measureText(discountBadge.slice(0, 28)).width + 44);
    const bh = Math.round(badgeFs * 1.85);
    ctx.fillStyle = th.accent;
    ctx.shadowColor = th.accent;
    ctx.shadowBlur = 18;
    roundRectPath(ctx, -bw / 2, -bh / 2, bw, bh, bh / 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = "#09080e";
    ctx.fillText(`🔥 ${discountBadge.slice(0, 28)}`, 0, 2);
    ctx.restore();

    // 4. 3D Floating Product Showcase Frame
    const cardW = Math.round(isWide ? W * 0.36 : W * 0.72);
    const cardH = Math.round(isWide ? H * 0.54 : H * 0.32);
    const cardCx = isWide ? W * 0.25 : W * 0.5;
    const cardCy = isWide ? H * 0.54 : H * 0.37;
    const floatY = Math.sin(wrapped * 2.2) * 8;
    const cardPop = easeOutBack(clamp01((wrapped - 0.15) / 0.7));

    ctx.save();
    ctx.translate(cardCx, cardCy + floatY);
    ctx.scale(cardPop, cardPop);
    ctx.shadowColor = th.accent;
    ctx.shadowBlur = 28;
    ctx.fillStyle = th.isLight ? "#ffffff" : "rgba(15, 23, 42, 0.85)";
    roundRectPath(ctx, -cardW / 2, -cardH / 2, cardW, cardH, 24);
    ctx.fill();
    ctx.shadowBlur = 0;

    const im = imgRef.current;
    if (im && im.complete && im.naturalWidth > 0) {
      ctx.save();
      roundRectPath(ctx, -cardW / 2 + 8, -cardH / 2 + 8, cardW - 16, cardH - 16, 18);
      ctx.clip();
      const zoom = 1 + Math.sin(wrapped * 0.9) * 0.04;
      ctx.scale(zoom, zoom);
      ctx.drawImage(im, -cardW / 2 + 8, -cardH / 2 + 8, cardW - 16, cardH - 16);
      ctx.restore();
    } else {
      ctx.fillStyle = th.accent;
      ctx.font = `900 ${Math.round(Math.min(cardW, cardH) * 0.26)}px "Cairo", sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("🛍️", 0, -16);
      ctx.fillStyle = th.sub;
      ctx.font = `800 ${Math.round(Math.min(W, H) * 0.028)}px "Cairo", sans-serif`;
      ctx.fillText(isEn ? "Upload Product Photo" : "ارفع صورة منتجك هنا", 0, 34);
    }
    ctx.strokeStyle = th.accent;
    ctx.lineWidth = 3;
    roundRectPath(ctx, -cardW / 2, -cardH / 2, cardW, cardH, 24);
    ctx.stroke();
    ctx.restore();

    // 5. Right/Bottom Commercial Copy + Animated Price Slash + Features
    const infoCx = isWide ? W * 0.71 : W * 0.5;
    const titleY = isWide ? H * 0.34 : H * 0.59;
    const titleFs = Math.round(Math.min(W, H) * (isWide ? 0.048 : 0.052));
    ctx.font = `900 ${titleFs}px "Cairo", "Tajawal", sans-serif`;
    ctx.fillStyle = th.text;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(productTitle.slice(0, 32), infoCx, titleY);

    // Price Box (Old Price Slashed + New Price Giant Pop)
    const priceY = titleY + Math.round(titleFs * 1.9);
    const pricePop = easeOutBack(clamp01((wrapped - 0.9) / 0.65));
    if (pricePop > 0.02) {
      ctx.save();
      ctx.translate(infoCx, priceY);
      ctx.scale(pricePop, pricePop);
      const pBoxW = Math.round(isWide ? W * 0.44 : W * 0.76);
      const pBoxH = Math.round(titleFs * 2.1);
      ctx.fillStyle = th.isLight ? "rgba(37, 99, 235, 0.1)" : "rgba(255, 255, 255, 0.08)";
      roundRectPath(ctx, -pBoxW / 2, -pBoxH / 2, pBoxW, pBoxH, 18);
      ctx.fill();
      ctx.strokeStyle = th.accent;
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // New Price
      ctx.font = `900 ${Math.round(titleFs * 1.12)}px "Cairo", sans-serif`;
      ctx.fillStyle = th.accent;
      ctx.fillText(newPrice.slice(0, 14), pBoxW * 0.16, 2);

      // Old Price with Red Slash
      ctx.font = `800 ${Math.round(titleFs * 0.72)}px "Cairo", sans-serif`;
      ctx.fillStyle = th.isLight ? "#64748b" : "#94a3b8";
      const oldX = -pBoxW * 0.24;
      ctx.fillText(oldPrice.slice(0, 14), oldX, 2);
      const ow = ctx.measureText(oldPrice.slice(0, 14)).width;
      ctx.strokeStyle = "#ef4444";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(oldX - ow / 2 - 6, 10);
      ctx.lineTo(oldX + ow / 2 + 6, -10);
      ctx.stroke();
      ctx.restore();
    }

    // 3 Feature Pills popping sequentially
    const feats = featuresText
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 3);
    const featStartY = priceY + Math.round(titleFs * 1.85);
    const featFs = Math.round(Math.min(W, H) * 0.031);
    for (let i = 0; i < feats.length; i++) {
      const fp = easeOutBack(clamp01((wrapped - 2.0 - i * 0.9) / 0.6));
      if (fp <= 0.02) continue;
      const fy = featStartY + i * Math.round(featFs * 2.05);
      ctx.save();
      ctx.translate(infoCx, fy);
      ctx.scale(fp, fp);
      ctx.font = `800 ${featFs}px "Cairo", sans-serif`;
      const fw = Math.min(isWide ? W * 0.45 : W * 0.84, ctx.measureText(feats[i].slice(0, 38)).width + 44);
      const fh = Math.round(featFs * 1.65);
      ctx.fillStyle = th.isLight ? "rgba(15, 23, 42, 0.07)" : "rgba(255, 255, 255, 0.08)";
      roundRectPath(ctx, -fw / 2, -fh / 2, fw, fh, 12);
      ctx.fill();
      ctx.fillStyle = th.text;
      ctx.fillText(`✅ ${feats[i].slice(0, 38)}`, 0, 2);
      ctx.restore();
    }

    // 6. WhatsApp CTA Footer Bar
    const ctaY = H - Math.round(H * (isWide ? 0.095 : 0.09));
    const ctaW = Math.round(W * (isWide ? 0.62 : 0.86));
    const ctaH = Math.round(Math.min(W, H) * 0.085);
    const ctaPulse = 1 + Math.sin(wrapped * 4) * 0.02;
    ctx.save();
    ctx.translate(W / 2, ctaY);
    ctx.scale(ctaPulse, ctaPulse);
    ctx.fillStyle = "#16a34a";
    ctx.shadowColor = "rgba(22, 163, 74, 0.55)";
    ctx.shadowBlur = 20;
    roundRectPath(ctx, -ctaW / 2, -ctaH / 2, ctaW, ctaH, ctaH / 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = "#ffffff";
    ctx.font = `900 ${Math.round(Math.min(W, H) * 0.032)}px "Cairo", sans-serif`;
    ctx.fillText(`💬 ${whatsappCta.slice(0, 42)}`, 0, 2);
    ctx.restore();

    drawStudioVignette(ctx, W, H, !th.isLight);
    drawViralFreeWatermarkV58(ctx, W, H, wrapped, th.isLight);
    ctx.restore();
  };

  useEffect(() => {
    let raf = 0;
    const loop = (now: number) => {
      const cv = canvasRef.current;
      if (cv) {
        const W = ratio === "16:9" ? 1280 : 720;
        const H = ratio === "16:9" ? 720 : 1280;
        if (cv.width !== W || cv.height !== H) {
          cv.width = W;
          cv.height = H;
        }
        const ctx = cv.getContext("2d");
        if (ctx) {
          if (isPlaying && !exporting) {
            if (lastRef.current > 0) {
              secRef.current = (secRef.current + Math.min(0.1, (now - lastRef.current) / 1000)) % DURATION_SEC;
            }
            lastRef.current = now;
          } else {
            lastRef.current = 0;
          }
          try {
            renderAdFrame(ctx, W, H, secRef.current);
          } catch {
            // keep alive
          }
        }
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  });

  const exportProductAdMp4 = async () => {
    if (exporting) return;
    setExporting(true);
    setExportedUrl(null);
    setExportMsg(isEn ? "🎙️ Generating commercial voiceover..." : "🎙️ جاري تجهيز التعليق الصوتي الإعلاني (بدون موسيقى)...");
    try {
      const W = ratio === "16:9" ? 1280 : 720;
      const H = ratio === "16:9" ? 720 : 1280;
      const exportCanvas = document.createElement("canvas");
      exportCanvas.width = W;
      exportCanvas.height = H;
      const ctx = exportCanvas.getContext("2d");
      if (!ctx) throw new Error("Canvas unavailable");

      const { audioCtx, stopKeepAlive } = await createUnlockedExportAudio();
      const clips: ScheduledVoiceClip[] = [];
      let totalDur = DURATION_SEC;
      try {
        if (voiceScript.trim()) {
          const buf = await fetchSceneVoiceBuffer(
            voiceScript.trim(),
            "Fenrir",
            adLang === "en" ? "energetic commercial" : "حماسي إعلاني مصري",
            audioCtx
          );
          if (buf) {
            clips.push({ buf, startSec: 0.2 });
            totalDur = Math.max(10, Math.ceil(buf.duration + 1.2));
          }
        }
      } finally {
        stopKeepAlive();
        try {
          await audioCtx.close();
        } catch {
          // ignore
        }
      }

      setExportMsg(isEn ? "🎬 Rendering MP4 Reel..." : "🎬 جاري تصدير فيديو الإعلان بجودة MP4...");
      const resMp4 = await exportStandardMp4WithWebCodecs({
        canvas: exportCanvas,
        width: W,
        height: H,
        fps: 25,
        totalDurSec: totalDur,
        renderFrame: (tSec: number) => {
          renderAdFrame(ctx, W, H, tSec);
        },
        voiceClips: clips,
        sfxOffsets: [],
        sfxEnabled: false,
        playSfx: () => {
          // ZERO MUSIC / clean voice-only commercial
        },
        onProgress: (pct: number) => {
          setExportMsg(
            isEn
              ? `🎬 Exporting MP4... ${Math.round(pct)}%`
              : `🎬 جاري التصدير بجودة MP4... ${Math.round(pct)}%`
          );
        },
      });
      if (!resMp4 || !resMp4.blob) throw new Error("MP4 encoder unavailable on this browser");
      const url = replaceTrackedBlobUrl("productad:export", resMp4.blob);
      setExportedUrl(url);
      setExportMsg(isEn ? "✅ Sales Ad Reel Ready to Download!" : "✅ فيديو الإعلان جاهز للتحميل والنشر فورًا!");
    } catch (err: unknown) {
      setExportMsg(
        isEn
          ? `⚠️ Export error: ${err instanceof Error ? err.message : "try again"}`
          : `⚠️ خطأ أثناء التصدير: ${err instanceof Error ? err.message : "حاول مرة أخرى"}`
      );
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="space-y-3">
      <div className="rounded-3xl bg-gradient-to-br from-emerald-950/60 via-slate-900/90 to-amber-950/50 border border-emerald-400/35 p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-black text-white">
              {isEn ? "🛍️ 1-Tap Product Ad Reel (B2B Pro)" : "🛍️ صانع إعلانات الريلز للتجار والبراندات 3.0 PRO"}
            </h3>
            <p className="text-[10px] text-emerald-200/80">
              {isEn
                ? "Upload product photo + price → Instant high-converting sales video (Zero Music)"
                : "ارفع صورة منتجك + السعر والخصم → فيديو إعلاني جاهز للبيع بصوت بشري (بدون موسيقى)"}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setRatio((r) => (r === "9:16" ? "16:9" : "9:16"))}
            className="rounded-xl bg-white/10 border border-white/20 px-2.5 py-1 text-[10px] font-black text-white"
          >
            {ratio}
          </button>
        </div>

        <ProductReelPresets30
          isEn={isEn}
          brandName={brandName}
          productTitle={productTitle}
          oldPrice={oldPrice}
          newPrice={newPrice}
          discountBadge={discountBadge}
          whatsappCta={whatsappCta}
          onApplyKit={(k) => {
            setBrandName(k.brandName);
            setProductTitle(k.productTitle);
            setOldPrice(k.oldPrice);
            setNewPrice(k.newPrice);
            setDiscountBadge(k.discountBadge);
            setFeaturesText(k.featuresText);
            setWhatsappCta(k.whatsappCta);
            setVoiceScript(k.voiceScript);
          }}
        />

        {/* Live 60fps Commercial Preview */}
        <div className="relative rounded-2xl overflow-hidden bg-black border border-white/15 flex justify-center">
          <canvas
            ref={canvasRef}
            className={ratio === "9:16" ? "max-h-[420px] w-auto" : "w-full h-auto"}
          />
          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            className="absolute bottom-2 right-2 rounded-full bg-black/70 border border-white/25 px-3 py-1 text-[10px] font-black text-white"
          >
            {isPlaying ? "⏸️ إيقاف" : "▶️ تشغيل"}
          </button>
        </div>

        {/* 3 Commercial Themes */}
        <div className="grid grid-cols-3 gap-1.5">
          {(Object.keys(AD_THEMES) as AdThemeKey[]).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setThemeKey(k)}
              className={`py-2 px-2 rounded-xl text-[10px] font-black border ${
                themeKey === k
                  ? "bg-emerald-500/30 border-emerald-400 text-white"
                  : "bg-white/5 border-white/10 text-white/70"
              }`}
            >
              {isEn ? AD_THEMES[k].en : AD_THEMES[k].ar}
            </button>
          ))}
        </div>

        {/* Photo Upload or AI Draw */}
        <div className="grid grid-cols-2 gap-2">
          <label className="cursor-pointer rounded-xl bg-white/10 border border-white/20 py-2 px-3 text-center text-[11px] font-black text-white">
            📸 {isEn ? "Upload Product Photo" : "ارفع صورة منتجك"}
            <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
          </label>
          <button
            type="button"
            onClick={generateAiProductPhoto}
            disabled={generatingImg}
            className="rounded-xl bg-gradient-to-r from-fuchsia-600 to-sky-600 py-2 px-3 text-[11px] font-black text-white disabled:opacity-50"
          >
            {generatingImg ? "⏳ جاري الرسم..." : "🎨 صمّم صورة للمنتج بالـ AI"}
          </button>
        </div>

        {/* Product Details Inputs */}
        <div className="grid grid-cols-2 gap-2">
          <input
            value={brandName}
            onChange={(e) => setBrandName(e.target.value)}
            placeholder="اسم البراند / المحل"
            className="rounded-xl bg-black/40 border border-white/15 px-3 py-2 text-xs text-white"
          />
          <input
            value={discountBadge}
            onChange={(e) => setDiscountBadge(e.target.value)}
            placeholder="شارة الخصم (مثال: خصم 30%)"
            className="rounded-xl bg-black/40 border border-white/15 px-3 py-2 text-xs text-white"
          />
        </div>
        <input
          value={productTitle}
          onChange={(e) => setProductTitle(e.target.value)}
          placeholder="اسم المنتج"
          className="w-full rounded-xl bg-black/40 border border-white/15 px-3 py-2 text-xs text-white"
        />
        <div className="grid grid-cols-2 gap-2">
          <input
            value={oldPrice}
            onChange={(e) => setOldPrice(e.target.value)}
            placeholder="السعر قبل الخصم"
            className="rounded-xl bg-black/40 border border-white/15 px-3 py-2 text-xs text-white"
          />
          <input
            value={newPrice}
            onChange={(e) => setNewPrice(e.target.value)}
            placeholder="السعر بعد الخصم"
            className="rounded-xl bg-black/40 border border-white/15 px-3 py-2 text-xs text-emerald-300 font-bold"
          />
        </div>
        <textarea
          rows={3}
          value={featuresText}
          onChange={(e) => setFeaturesText(e.target.value)}
          placeholder="3 مميزات للمنتج (كل ميزة في سطر)"
          className="w-full rounded-xl bg-black/40 border border-white/15 px-3 py-2 text-xs text-white"
        />
        <input
          value={whatsappCta}
          onChange={(e) => setWhatsappCta(e.target.value)}
          placeholder="جملة الطلب على واتساب"
          className="w-full rounded-xl bg-black/40 border border-white/15 px-3 py-2 text-xs text-white"
        />

        {/* Sales Voiceover Script */}
        <div className="space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-black text-amber-200">
              🎙️ نص التعليق الصوتي الإعلاني (بشري بدون موسيقى):
            </span>
            <button
              type="button"
              onClick={autoBuildSalesScript}
              className="rounded-lg bg-amber-500/20 border border-amber-400/40 px-2 py-0.5 text-[10px] font-black text-amber-200"
            >
              ✨ اكتب نص بيعي تلقائي
            </button>
          </div>
          <textarea
            rows={2}
            value={voiceScript}
            onChange={(e) => setVoiceScript(e.target.value)}
            className="w-full rounded-xl bg-black/40 border border-white/15 px-3 py-2 text-xs text-white"
          />
        </div>

        {/* Export Button */}
        <button
          type="button"
          onClick={exportProductAdMp4}
          disabled={exporting}
          className="w-full rounded-2xl bg-gradient-to-r from-emerald-500 via-teal-500 to-amber-500 py-3 text-sm font-black text-slate-950 shadow-xl disabled:opacity-50"
        >
          {exporting ? "⏳ جاري إنتاج الإعلان..." : "🎬 صدّر فيديو الإعلان MP4 بصوت بشري"}
        </button>

        {/* V71: 1-Tap Viral Publish Pack & Auto-Thumbnail */}
        <ViralPublishPackModalV68
          isEn={isEn}
          adLang={adLang}
          scriptText={voiceScript}
          sceneTitle={productTitle}
          channelHandle={brandName}
        />

        {exportMsg && (
          <div className="rounded-xl bg-black/45 border border-white/15 px-3 py-2 text-center text-[11px] font-bold text-amber-200">
            {exportMsg}
          </div>
        )}

        {exportedUrl && (
          <div className="space-y-2">
            <video src={exportedUrl} controls playsInline className="w-full rounded-2xl border border-emerald-400/40" />
            <a
              href={exportedUrl}
              download={`wamda-product-ad-${Date.now()}.mp4`}
              className="block w-full rounded-xl bg-emerald-500 py-2.5 text-center text-xs font-black text-slate-950"
            >
              ⬇️ تحميل فيديو الإعلان على الموبايل (MP4)
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
