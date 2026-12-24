"use client";

import React, { useState, useEffect } from "react";
import { Sparkles, Upload, Copy, Check, CreditCard, Loader2, Clapperboard, Download, Lock, Link2, Film } from "lucide-react";

interface AdVariant {
  title: string;
  body: string;
  cta: string;
  score: number;
  ctr: string;
  roas: string;
}

interface ScriptScene {
  time: string;
  label: string;
  text: string;
}

function cleanUrl(raw: string): string {
  const t = raw.trim();
  if (!t) return "";
  return `https://${t.replace(/^(https?:\/\/)+/i, "")}`;
}

function drawWrapped(
  ctx: CanvasRenderingContext2D,
  text: string,
  cx: number,
  startY: number,
  maxW: number,
  lineH: number
): number {
  const words = text.split(" ");
  let line = "";
  let y = startY;
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxW) {
      ctx.fillText(line, cx, y);
      line = w;
      y += lineH;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, cx, y);
  return y;
}

export default function HomePage() {
  const [productName, setProductName] = useState("تطبيق أكاديمية الاستماع الأمريكي");
  const [offer, setOffer] = useState("خصم 50% — اشتراك Pro بـ 100 بدلاً من 200");
  const [productLink, setProductLink] = useState("https://com-americanlistening-pro.en.uptodown.com/android");
  const [platform, setPlatform] = useState("تيك توك 9:16");
  const [angle, setAngle] = useState("عرض لا يُفوّت");
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [imageMime, setImageMime] = useState<string | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [variants, setVariants] = useState<AdVariant[]>([]);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [videoScript, setVideoScript] = useState<ScriptScene[]>([]);
  const [copied, setCopied] = useState(false);
  const [showPricing, setShowPricing] = useState(false);
  const [freeLeft, setFreeLeft] = useState<number>(3);
  const [isPro, setIsPro] = useState<boolean>(false);
  const [promoCode, setPromoCode] = useState<string>("");
  const [promoMsg, setPromoMsg] = useState<string | null>(null);

  const [videoLoading, setVideoLoading] = useState(false);
  const [videoProgress, setVideoProgress] = useState(0);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [videoExt, setVideoExt] = useState<string>("webm");

  useEffect(() => {
    try {
      if (localStorage.getItem("wamda_pro") === "1") setIsPro(true);
      const saved = localStorage.getItem("wamda_free_left");
      if (saved !== null) setFreeLeft(Number(saved));
    } catch {}
  }, []);

  const safeLink = cleanUrl(productLink);
  const activeVariant = variants[selectedIdx];

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageMime(file.type);
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || "");
      setImagePreview(dataUrl);
      setImageBase64(dataUrl.split(",")[1] || "");
    };
    reader.readAsDataURL(file);
  };

  const handleGenerate = async () => {
    if (!isPro && freeLeft <= 0) {
      setShowPricing(true);
      setError("انتهى رصيدك المجاني (3 إعلانات). اشترك في باقة Pro أو أدخل كود التفعيل للمتابعة.");
      return;
    }
    setLoading(true);
    setError(null);
    setVideoUrl(null);
    try {
      const res = await fetch("/api/generate-ad", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productName, offer, platform, angle, imageBase64, imageMimeType: imageMime }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "فشل توليد الإعلان");
      setVariants(data.variants || []);
      setVideoScript(data.videoScript || []);
      setSelectedIdx(0);
      if (!isPro) {
        const nextLeft = Math.max(0, freeLeft - 1);
        setFreeLeft(nextLeft);
        try { localStorage.setItem("wamda_free_left", String(nextLeft)); } catch {}
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "حدث خطأ غير متوقع");
    } finally {
      setLoading(false);
    }
  };

  const handleActivateCode = () => {
    if (promoCode.trim().toUpperCase() === "WAMDA-PRO") {
      setIsPro(true);
      try { localStorage.setItem("wamda_pro", "1"); } catch {}
      setPromoMsg("تم تفعيل باقة Pro بنجاح! يمكنك التوليد بلا حدود.");
      setError(null);
      setTimeout(() => setShowPricing(false), 1200);
    } else {
      setPromoMsg("كود التفعيل غير صحيح.");
    }
  };

  const handleSubscribe = async (planKey: "starter" | "pro" | "agency") => {
    setError(null);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planKey }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "يمكنك التفعيل الفوري بكود Pro بالأسفل");
      if (data.url) window.location.href = data.url;
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "تعذر الاتصال ببوابة الدفع");
    }
  };

  const copyActiveAd = () => {
    if (!activeVariant) return;
    const linkLine = safeLink ? `\n\n🔗 رابط التحميل / الطلب:\n${safeLink}` : "";
    navigator.clipboard.writeText(`${activeVariant.title}\n\n${activeVariant.body}\n\n${activeVariant.cta}${linkLine}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const generateAdVideo = async () => {
    if (!activeVariant) return;
    if (typeof MediaRecorder === "undefined") {
      setError("متصفحك لا يدعم تصنيع الفيديو المباشر—جرّب Chrome أو Brave.");
      return;
    }
    setVideoLoading(true);
    setVideoProgress(0);
    setVideoUrl(null);
    setError(null);

    const canvas = document.createElement("canvas");
    const isSquare = platform.includes("1:1");
    const W = 720;
    const H = isSquare ? 720 : 1280;
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      setVideoLoading(false);
      return;
    }

    let loadedImg: HTMLImageElement | null = null;
    if (imagePreview) {
      loadedImg = await new Promise<HTMLImageElement | null>((resolve) => {
        const img = new window.Image();
        img.onload = () => resolve(img);
        img.onerror = () => resolve(null);
        img.src = imagePreview;
      });
    }

    const mimeCandidates = ["video/mp4", "video/webm;codecs=vp9", "video/webm"];
    const chosenMime = mimeCandidates.find((m) => MediaRecorder.isTypeSupported(m)) || "";
    setVideoExt(chosenMime.includes("mp4") ? "mp4" : "webm");

    const stream = canvas.captureStream(30);
    const recorder = chosenMime ? new MediaRecorder(stream, { mimeType: chosenMime }) : new MediaRecorder(stream);
    const chunks: BlobPart[] = [];
    recorder.ondataavailable = (ev) => {
      if (ev.data && ev.data.size > 0) chunks.push(ev.data);
    };
    recorder.onstop = () => {
      const blob = new Blob(chunks, { type: chosenMime || "video/webm" });
      setVideoUrl(URL.createObjectURL(blob));
      setVideoLoading(false);
      setVideoProgress(100);
    };

    recorder.start();
    const duration = 9000;
    const start = performance.now();

    const renderFrame = (now: number) => {
      const elapsed = now - start;
      const p = Math.min(1, elapsed / duration);
      setVideoProgress(Math.round(p * 100));

      // Animated Gradient Background
      const bg = ctx.createLinearGradient(0, 0, W, H);
      bg.addColorStop(0, "#090915");
      bg.addColorStop(0.5, "#1e1645");
      bg.addColorStop(1, "#090910");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // Moving Glow Orb
      const orbX = W / 2 + Math.sin(p * Math.PI * 4) * 140;
      const orbY = H * 0.35 + Math.cos(p * Math.PI * 3) * 80;
      const glow = ctx.createRadialGradient(orbX, orbY, 10, orbX, orbY, 320);
      glow.addColorStop(0, "rgba(139, 92, 246, 0.38)");
      glow.addColorStop(1, "rgba(139, 92, 246, 0)");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, W, H);

      ctx.direction = "rtl";
      ctx.textAlign = "center";

      // Top Animated Offer Pill
      if (offer.trim()) {
        const slideY = Math.min(55, 55 * Math.min(1, p * 8));
        ctx.fillStyle = "#fbbf24";
        ctx.beginPath();
        ctx.roundRect(W / 2 - 280, slideY, 560, 56, 28);
        ctx.fill();
        ctx.fillStyle = "#09090f";
        ctx.font = "bold 22px Cairo, sans-serif";
        ctx.fillText(offer.slice(0, 42), W / 2, slideY + 36);
      }

      // Scene 1 (0 - 0.33): Big Hook
      if (p < 0.33) {
        const sp = p / 0.33;
        ctx.save();
        ctx.globalAlpha = Math.min(1, sp * 3);
        if (loadedImg) {
          const sz = (isSquare ? 220 : 340) * (0.92 + sp * 0.12);
          ctx.save();
          ctx.beginPath();
          ctx.roundRect((W - sz) / 2, isSquare ? 140 : 210, sz, sz, 30);
          ctx.clip();
          ctx.drawImage(loadedImg, (W - sz) / 2, isSquare ? 140 : 210, sz, sz);
          ctx.restore();
        }
        ctx.fillStyle = "#ffffff";
        ctx.font = "900 40px Cairo, sans-serif";
        drawWrapped(ctx, activeVariant.title, W / 2, isSquare ? 450 : 690, W - 90, 56);
        ctx.restore();
      }
      // Scene 2 (0.33 - 0.68): Product Zoom + Value
      else if (p < 0.68) {
        const sp = (p - 0.33) / 0.35;
        ctx.save();
        ctx.globalAlpha = Math.min(1, sp * 3);
        if (loadedImg) {
          const sz = (isSquare ? 260 : 410) * (0.95 + sp * 0.1);
          const imgY = isSquare ? 130 : 185;
          ctx.save();
          ctx.beginPath();
          ctx.roundRect((W - sz) / 2, imgY, sz, sz, 34);
          ctx.clip();
          ctx.drawImage(loadedImg, (W - sz) / 2, imgY, sz, sz);
          ctx.restore();
          ctx.strokeStyle = "rgba(129, 140, 248, 0.8)";
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.roundRect((W - sz) / 2, imgY, sz, sz, 34);
          ctx.stroke();
        }
        ctx.fillStyle = "#e4e4e7";
        ctx.font = "700 28px Cairo, sans-serif";
        drawWrapped(ctx, activeVariant.body, W / 2, isSquare ? 465 : 700, W - 100, 42);
        ctx.restore();
      }
      // Scene 3 (0.68 - 1.0): CTA + Link
      else {
        const sp = (p - 0.68) / 0.32;
        ctx.save();
        ctx.globalAlpha = Math.min(1, sp * 3);
        ctx.fillStyle = "#ffffff";
        ctx.font = "900 38px Cairo, sans-serif";
        drawWrapped(ctx, productName, W / 2, isSquare ? 220 : 390, W - 90, 52);

        const pulse = 1 + Math.sin(sp * Math.PI * 6) * 0.04;
        const btnW = 420 * pulse;
        const btnH = 74 * pulse;
        const btnY = isSquare ? 370 : 610;
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.roundRect(W / 2 - btnW / 2, btnY, btnW, btnH, 37);
        ctx.fill();
        ctx.fillStyle = "#09090f";
        ctx.font = "900 28px Cairo, sans-serif";
        ctx.fillText(activeVariant.cta, W / 2, btnY + btnH * 0.62);

        if (safeLink) {
          ctx.direction = "ltr";
          ctx.fillStyle = "#a5b4fc";
          ctx.font = "600 19px sans-serif";
          ctx.fillText(safeLink.replace(/^https?:\/\//, "").slice(0, 52), W / 2, btnY + 130);
        }
        ctx.restore();
      }

      if (elapsed < duration) {
        requestAnimationFrame(renderFrame);
      } else {
        recorder.stop();
      }
    };

    requestAnimationFrame(renderFrame);
  };

  return (
    <div className="min-h-screen bg-[#09090f] text-zinc-100">
      <header className="border-b border-white/10 bg-[#09090f]/80 backdrop-blur sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-fuchsia-500 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="font-black text-base text-white">ومضة ستوديو</h1>
              <p className="text-[11px] text-zinc-400">
                {isPro ? "حساب Pro مفعل ✨" : `الرصيد المجاني: ${freeLeft} / 3`}
              </p>
            </div>
          </div>
          <button onClick={() => setShowPricing(!showPricing)} className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-extrabold text-white flex items-center gap-1.5 transition">
            <CreditCard className="w-4 h-4" />
            <span>{showPricing ? "العودة للاستوديو" : "باقات الاشتراك"}</span>
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        {error && (
          <div className="mb-6 p-4 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-200 text-sm font-bold">
            {error}
          </div>
        )}

        {showPricing ? (
          <section className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                { key: "starter" as const, title: "المتاجر الصغيرة", price: "$39", desc: "100 حملة إعلانية + تصنيع فيديوهات" },
                { key: "pro" as const, title: "المتاجر المتوسطة", price: "$99", desc: "400 حملة إعلانية + تحليل صور بالـ AI" },
                { key: "agency" as const, title: "وكالات التسويق", price: "$299", desc: "2,000 حملة إعلانية + مساحات عمل متعددة" },
              ].map((p) => (
                <div key={p.key} className="rounded-2xl bg-zinc-900/80 border border-white/10 p-6 flex flex-col justify-between gap-6">
                  <div>
                    <h2 className="text-lg font-extrabold text-white">{p.title}</h2>
                    <div className="text-3xl font-black text-indigo-400 mt-2">
                      {p.price} <span className="text-xs text-zinc-400 font-normal">/ شهرياً</span>
                    </div>
                    <p className="text-sm text-zinc-300 mt-3">{p.desc}</p>
                  </div>
                  <button onClick={() => handleSubscribe(p.key)} className="w-full py-3 rounded-xl bg-white text-zinc-950 font-extrabold text-sm hover:bg-zinc-200 transition">
                    اشترك الآن
                  </button>
                </div>
              ))}
            </div>

            <div className="rounded-2xl bg-indigo-500/10 border border-indigo-400/30 p-5 max-w-md mx-auto space-y-3">
              <div className="text-sm font-extrabold text-white flex items-center gap-2">
                <Lock className="w-4 h-4 text-indigo-300" />
                <span>لديك كود تفعيل Pro؟</span>
              </div>
              <div className="flex gap-2">
                <input value={promoCode} onChange={(e) => setPromoCode(e.target.value)} placeholder="أدخل الكود هنا..." className="flex-1 rounded-xl bg-black/40 border border-white/15 px-3 py-2 text-sm text-white outline-none" />
                <button onClick={handleActivateCode} className="px-4 py-2 rounded-xl bg-emerald-500 text-zinc-950 font-extrabold text-xs">
                  تفعيل
                </button>
              </div>
              {promoMsg && <p className="text-xs font-bold text-emerald-300">{promoMsg}</p>}
            </div>
          </section>
        ) : (
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-5 rounded-2xl bg-zinc-900/70 border border-white/10 p-5 space-y-4">
              <h2 className="text-base font-extrabold text-white">بيانات المنتج والحملة</h2>

              <div>
                <label className="block text-xs font-bold text-zinc-400 mb-1.5">صورة المنتج أو اللوجو</label>
                <label className="flex items-center justify-center gap-2 w-full py-3 px-4 rounded-xl border border-dashed border-white/20 hover:border-indigo-400 cursor-pointer bg-white/5 text-xs font-bold text-zinc-300 transition">
                  <Upload className="w-4 h-4 text-indigo-400" />
                  <span>{imagePreview ? "تم رفع الصورة — اضغط للتغيير" : "ارفع صورة منتجك هنا"}</span>
                  <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                </label>
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-400 mb-1.5">اسم المنتج أو التطبيق</label>
                <input value={productName} onChange={(e) => setProductName(e.target.value)} className="w-full rounded-xl bg-white/5 border border-white/10 px-3 py-2.5 text-sm text-white outline-none focus:border-indigo-400" />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-400 mb-1.5">العرض الترويجي</label>
                <input value={offer} onChange={(e) => setOffer(e.target.value)} className="w-full rounded-xl bg-white/5 border border-white/10 px-3 py-2.5 text-sm text-white outline-none focus:border-indigo-400" />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-400 mb-1.5 flex items-center gap-1.5">
                  <Link2 className="w-3.5 h-3.5 text-indigo-400" />
                  <span>رابط التطبيق أو المتجر</span>
                </label>
                <input dir="ltr" value={productLink} onChange={(e) => setProductLink(e.target.value)} placeholder="https://..." className="w-full rounded-xl bg-white/5 border border-white/10 px-3 py-2.5 text-xs text-indigo-200 outline-none focus:border-indigo-400" />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-zinc-400 mb-1.5">المنصة</label>
                  <select value={platform} onChange={(e) => setPlatform(e.target.value)} className="w-full rounded-xl bg-zinc-950 border border-white/10 px-3 py-2.5 text-xs font-bold text-white">
                    <option>تيك توك 9:16</option>
                    <option>إنستغرام 1:1</option>
                    <option>ستوري 9:16</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-zinc-400 mb-1.5">الزاوية البيعية</label>
                  <select value={angle} onChange={(e) => setAngle(e.target.value)} className="w-full rounded-xl bg-zinc-950 border border-white/10 px-3 py-2.5 text-xs font-bold text-white">
                    <option>عرض لا يُفوّت</option>
                    <option>حل مشكلة فوري</option>
                    <option>فخامة وندرة</option>
                    <option>تجربة عفوية UGC</option>
                  </select>
                </div>
              </div>

              <button onClick={handleGenerate} disabled={loading} className="w-full py-3.5 rounded-xl bg-gradient-to-l from-indigo-600 to-fuchsia-600 hover:brightness-110 disabled:opacity-60 font-extrabold text-sm text-white flex items-center justify-center gap-2 transition">
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                <span>{loading ? "جاري التوليد..." : "ولّد الحملة الإعلانية الآن"}</span>
              </button>
            </div>

            <div className="lg:col-span-7 space-y-5">
              <div className="rounded-2xl bg-zinc-900/70 border border-white/10 p-5">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                  <h2 className="text-base font-extrabold text-white">النتائج والفيديو الإعلاني</h2>
                  {activeVariant && (
                    <div className="flex flex-wrap items-center gap-2">
                      <button onClick={copyActiveAd} className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold flex items-center gap-1.5">
                        {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copied ? "تم النسخ" : "نسخ النص"}</span>
                      </button>
                      <button onClick={generateAdVideo} disabled={videoLoading} className="px-3.5 py-1.5 rounded-lg bg-fuchsia-600 hover:bg-fuchsia-500 disabled:opacity-60 text-white text-xs font-extrabold flex items-center gap-1.5">
                        {videoLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Film className="w-3.5 h-3.5" />}
                        <span>{videoLoading ? `جاري التصنيع ${videoProgress}%` : "اصنع فيديو إعلاني 🎬"}</span>
                      </button>
                    </div>
                  )}
                </div>

                {videoUrl && (
                  <div className="mb-5 p-4 rounded-xl bg-black/50 border border-fuchsia-500/40 space-y-3">
                    <video src={videoUrl} controls playsInline className="w-full max-h-[420px] rounded-xl bg-black mx-auto" />
                    <a
                      href={videoUrl}
                      download={`wamda-ad-video.${videoExt}`}
                      className="w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-extrabold text-xs flex items-center justify-center gap-2"
                    >
                      <Download className="w-4 h-4" />
                      <span>تحميل الفيديو على موبايلك</span>
                    </a>
                  </div>
                )}

                {variants.length === 0 ? (
                  <div className="py-16 text-center text-zinc-400 text-sm">
                    اضغط <strong>"ولّد الحملة الإعلانية الآن"</strong> وبعدها اضغط <strong>"اصنع فيديو إعلاني 🎬"</strong> لتصنيع فيديو جاهز للنشر!
                  </div>
                ) : (
                  <div className="space-y-4">
                    {imagePreview && (
                      <div className="w-40 h-40 mx-auto rounded-xl overflow-hidden border border-white/15">
                        <img src={imagePreview} alt={productName} className="w-full h-full object-cover" />
                      </div>
                    )}
                    <div className="p-4 rounded-xl bg-indigo-500/10 border border-indigo-400/30 space-y-2.5">
                      <div className="text-base font-black text-white">{activeVariant.title}</div>
                      <p className="text-sm text-zinc-200 leading-relaxed">{activeVariant.body}</p>
                      {safeLink && (
                        <a href={safeLink} target="_blank" rel="noopener noreferrer" dir="ltr" className="block text-xs font-bold text-indigo-300 underline break-all bg-black/30 px-3 py-2 rounded-lg">
                          {safeLink}
                        </a>
                      )}
                      <div className="pt-1 flex flex-wrap items-center justify-between gap-2">
                        <span className="px-4 py-1.5 rounded-lg bg-white text-zinc-950 text-xs font-extrabold">{activeVariant.cta}</span>
                        <span className="text-xs font-bold text-emerald-300">توقع النقر: {activeVariant.ctr} · العائد: {activeVariant.roas}</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      {variants.map((v, i) => (
                        <button key={i} onClick={() => setSelectedIdx(i)} className={`p-3 rounded-xl border text-right transition ${i === selectedIdx ? "bg-indigo-500/20 border-indigo-400" : "bg-white/5 border-white/10 hover:border-white/20"}`}>
                          <div className="text-xs font-extrabold text-white line-clamp-1">نسخة #{i + 1}: {v.title}</div>
                          <div className="text-[11px] text-emerald-300 mt-1">ROAS: {v.roas}</div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {videoScript.length > 0 && (
                <div className="rounded-2xl bg-zinc-900/70 border border-white/10 p-5 space-y-3">
                  <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
                    <Clapperboard className="w-4 h-4 text-fuchsia-400" />
                    <span>سكريبت الفيديو القصير (15 ثانية)</span>
                  </h3>
                  {videoScript.map((scene, idx) => (
                    <div key={idx} className="p-3 rounded-xl bg-white/5 border border-white/10 flex items-start gap-3 text-xs">
                      <span className="px-2 py-1 rounded-lg bg-fuchsia-500/20 text-fuchsia-300 font-bold shrink-0">{scene.time}</span>
                      <div>
                        <div className="font-bold text-white">{scene.label}</div>
                        <p className="text-zinc-300 mt-0.5">{scene.text}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
