"use client";

import React, { useState, useRef, useEffect } from "react";

interface ViralPack {
  viralTitle: string;
  altTitle: string;
  caption: string;
  hashtags: string[];
  pinnedComment: string;
  thumbnailHook: string;
  thumbnailBadge: string;
}

type ThumbTheme = "goldDark" | "viralBlue" | "neonGreen" | "shockRed";

const THUMB_THEMES: Record<
  ThumbTheme,
  { ar: string; en: string; bg1: string; bg2: string; accent: string; badgeBg: string }
> = {
  goldDark: { ar: "ذهبي فاخر", en: "Luxury Gold", bg1: "#090d16", bg2: "#1e1b2e", accent: "#fbbf24", badgeBg: "#f59e0b" },
  viralBlue: { ar: "أزرق فيرال", en: "Viral Blue", bg1: "#061529", bg2: "#0f2d59", accent: "#38bdf8", badgeBg: "#0284c7" },
  neonGreen: { ar: "أخضر نيون", en: "Neon Emerald", bg1: "#051a14", bg2: "#0c3326", accent: "#00f08b", badgeBg: "#059669" },
  shockRed: { ar: "أحمر صدمة", en: "Shock Red", bg1: "#1a060b", bg2: "#3b0a16", accent: "#fb7185", badgeBg: "#e11d48" },
};

interface Props {
  isEn: boolean;
  adLang: "ar" | "en";
  scriptText: string;
  sceneTitle: string;
  channelHandle: string;
}

export default function ViralPublishPackModalV68({
  isEn,
  adLang,
  scriptText,
  sceneTitle,
  channelHandle,
}: Props) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [pack, setPack] = useState<ViralPack | null>(null);
  const [copiedKey, setCopiedKey] = useState("");
  const [thumbTheme, setThumbTheme] = useState<ThumbTheme>("goldDark");
  const [thumbRatio, setThumbRatio] = useState<"16:9" | "9:16">("16:9");
  const thumbCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const generatePack = async () => {
    setOpen(true);
    setLoading(true);
    try {
      const res = await fetch("/api/viral-publish-pack", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          scriptText,
          title: sceneTitle,
          channelHandle,
          adLang,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data?.pack) setPack(data.pack);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  const copyText = (key: string, val: string) => {
    try {
      navigator.clipboard.writeText(val);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(""), 1800);
    } catch {
      // ignore
    }
  };

  // Draw live high-CTR Auto Thumbnail on Canvas
  useEffect(() => {
    if (!open || !pack || !thumbCanvasRef.current) return;
    const cv = thumbCanvasRef.current;
    const W = thumbRatio === "16:9" ? 1280 : 1080;
    const H = thumbRatio === "16:9" ? 720 : 1920;
    cv.width = W;
    cv.height = H;
    const ctx = cv.getContext("2d");
    if (!ctx) return;

    const th = THUMB_THEMES[thumbTheme];
    const isRtl = adLang === "ar";
    const isWide = W >= H;

    // 1. Cinematic radial gradient backdrop
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, th.bg1);
    bg.addColorStop(1, th.bg2);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // 2. Spotlight glow behind headline
    const glow = ctx.createRadialGradient(W * 0.5, H * 0.48, 30, W * 0.5, H * 0.48, Math.max(W, H) * 0.58);
    glow.addColorStop(0, th.accent + "44");
    glow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    // 3. Subtle studio grid lines
    ctx.strokeStyle = "rgba(255,255,255,0.06)";
    ctx.lineWidth = 2;
    const step = 70;
    for (let x = 0; x < W; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
      ctx.stroke();
    }
    for (let y = 0; y < H; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }

    // 4. Outer accent border
    ctx.strokeStyle = th.accent;
    ctx.lineWidth = isWide ? 14 : 18;
    ctx.strokeRect(24, 24, W - 48, H - 48);

    // 5. Top glowing badge pill
    const badgeText = (pack.thumbnailBadge || "قاعدة ذهبية ⚡").slice(0, 24);
    const badgeFont = isWide ? 40 : 54;
    ctx.font = `900 ${badgeFont}px "Cairo", "Inter", sans-serif`;
    const bw = Math.min(W * 0.72, ctx.measureText(badgeText).width + 90);
    const bh = isWide ? 82 : 110;
    const bx = (W - bw) / 2;
    const by = isWide ? H * 0.14 : H * 0.24;
    ctx.fillStyle = th.badgeBg;
    ctx.beginPath();
    ctx.roundRect(bx, by, bw, bh, 999);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.direction = isRtl ? "rtl" : "ltr";
    ctx.fillText(badgeText, W / 2, by + bh / 2 + 2);

    // 6. Giant Scroll-Stopping Hook Headline (word wrapped)
    const hookText = (pack.thumbnailHook || pack.viralTitle).slice(0, 44);
    const hFont = isWide ? 96 : 112;
    ctx.font = `900 ${hFont}px "Cairo", "Inter", sans-serif`;
    const words = hookText.split(/\s+/).filter(Boolean);
    const lines: string[] = [];
    let cur = "";
    const maxW = W * 0.84;
    for (let i = 0; i < words.length; i++) {
      const test = cur ? `${cur} ${words[i]}` : words[i];
      if (ctx.measureText(test).width > maxW && cur) {
        lines.push(cur);
        cur = words[i];
      } else {
        cur = test;
      }
    }
    if (cur) lines.push(cur);
    const finalLines = lines.slice(0, 3);
    const lineH = Math.round(hFont * 1.24);
    const startY = H * 0.52 - ((finalLines.length - 1) * lineH) / 2;

    ctx.shadowColor = "rgba(0,0,0,0.65)";
    ctx.shadowBlur = 24;
    ctx.shadowOffsetY = 8;
    for (let i = 0; i < finalLines.length; i++) {
      ctx.fillStyle = i === finalLines.length - 1 ? th.accent : "#ffffff";
      ctx.fillText(finalLines[i], W / 2, startY + i * lineH);
    }
    ctx.shadowColor = "transparent";

    // 7. Bottom Channel Handle Stamp
    const handle = (channelHandle || "@WamdaWai").trim();
    ctx.font = `800 ${isWide ? 34 : 46}px "Inter", "Cairo", sans-serif`;
    ctx.fillStyle = "rgba(255,255,255,0.85)";
    ctx.fillText(handle, W / 2, isWide ? H - 72 : H - 180);
  }, [open, pack, thumbTheme, thumbRatio, adLang, channelHandle]);

  const downloadThumb = () => {
    const cv = thumbCanvasRef.current;
    if (!cv) return;
    const a = document.createElement("a");
    a.href = cv.toDataURL("image/png");
    a.download = `wamda-thumbnail-${thumbRatio === "16:9" ? "youtube" : "reels"}.png`;
    a.click();
  };

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={generatePack}
        disabled={loading}
        className="w-full py-2.5 px-3 rounded-2xl bg-gradient-to-r from-fuchsia-600/80 via-purple-600/80 to-amber-500/80 border border-white/20 text-white font-black text-xs shadow-lg active:scale-[0.98]"
      >
        {loading
          ? isEn
            ? "⏳ Generating Viral Pack & Auto Thumbnail..."
            : "⏳ جاري تجهيز باقة النشر الفيرال والصورة المصغرة..."
          : isEn
          ? "🚀 1-Tap Viral Publish Pack + Auto Thumbnail (V68)"
          : "🚀 باقة النشر الفيرال + صورة مصغرة تلقائية بضغطة واحدة (V68)"}
      </button>

      {open && pack && (
        <div className="rounded-2xl bg-slate-950/90 border border-amber-400/35 p-3.5 space-y-3 text-right">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black text-amber-300">
              🚀 {isEn ? "Viral Publish Pack Ready" : "باقة النشر الفيرال جاهزة للنسخ"}
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="text-[11px] px-2 py-0.5 rounded-lg bg-white/10 text-white/75"
            >
              ✕
            </button>
          </div>

          <div className="space-y-2 text-xs">
            <div className="rounded-xl bg-white/5 border border-white/10 p-2.5 space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-emerald-300">
                  {isEn ? "Viral Title" : "العنوان الفيرال"}
                </span>
                <button
                  type="button"
                  onClick={() => copyText("t1", pack.viralTitle)}
                  className="text-[10px] px-2 py-0.5 rounded-md bg-emerald-500/25 text-emerald-200 font-bold"
                >
                  {copiedKey === "t1" ? "✅ تم النسخ" : "📋 نسخ"}
                </button>
              </div>
              <p className="text-white font-black">{pack.viralTitle}</p>
            </div>

            <div className="rounded-xl bg-white/5 border border-white/10 p-2.5 space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-sky-300">
                  {isEn ? "Caption + Hashtags" : "الكابشن + الهاشتاجات"}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    copyText("cap", `${pack.caption}\n\n${pack.hashtags.join(" ")}`)
                  }
                  className="text-[10px] px-2 py-0.5 rounded-md bg-sky-500/25 text-sky-200 font-bold"
                >
                  {copiedKey === "cap" ? "✅ تم النسخ" : "📋 نسخ الكل"}
                </button>
              </div>
              <p className="text-white/90 whitespace-pre-line leading-relaxed">{pack.caption}</p>
              <p className="text-[11px] text-amber-300/90 font-bold">{pack.hashtags.join(" ")}</p>
            </div>

            <div className="rounded-xl bg-white/5 border border-white/10 p-2.5 space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-fuchsia-300">
                  {isEn ? "Pinned Comment Hook" : "أول تعليق تثبّته لرفع التفاعل"}
                </span>
                <button
                  type="button"
                  onClick={() => copyText("pin", pack.pinnedComment)}
                  className="text-[10px] px-2 py-0.5 rounded-md bg-fuchsia-500/25 text-fuchsia-200 font-bold"
                >
                  {copiedKey === "pin" ? "✅ تم النسخ" : "📋 نسخ"}
                </button>
              </div>
              <p className="text-white/90">{pack.pinnedComment}</p>
            </div>
          </div>

          {/* Auto Thumbnail Studio */}
          <div className="rounded-xl bg-white/5 border border-white/10 p-2.5 space-y-2">
            <div className="flex items-center justify-between flex-wrap gap-1.5">
              <span className="text-[11px] font-black text-amber-300">
                🖼️ {isEn ? "Auto High-CTR Thumbnail" : "الصورة المصغرة التلقائية (PNG)"}
              </span>
              <div className="flex gap-1">
                <button
                  type="button"
                  onClick={() => setThumbRatio("16:9")}
                  className={`px-2 py-0.5 rounded-md text-[10px] font-bold border ${
                    thumbRatio === "16:9"
                      ? "bg-amber-500/30 border-amber-400 text-white"
                      : "bg-white/5 border-white/10 text-white/60"
                  }`}
                >
                  YouTube 16:9
                </button>
                <button
                  type="button"
                  onClick={() => setThumbRatio("9:16")}
                  className={`px-2 py-0.5 rounded-md text-[10px] font-bold border ${
                    thumbRatio === "9:16"
                      ? "bg-amber-500/30 border-amber-400 text-white"
                      : "bg-white/5 border-white/10 text-white/60"
                  }`}
                >
                  Reels 9:16
                </button>
              </div>
            </div>

            <div className="grid grid-cols-4 gap-1">
              {(Object.keys(THUMB_THEMES) as ThumbTheme[]).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setThumbTheme(k)}
                  className={`py-1 px-1.5 rounded-lg text-[10px] font-bold border ${
                    thumbTheme === k
                      ? "bg-white/20 border-white text-white"
                      : "bg-white/5 border-white/10 text-white/65"
                  }`}
                >
                  {isEn ? THUMB_THEMES[k].en : THUMB_THEMES[k].ar}
                </button>
              ))}
            </div>

            <canvas
              ref={thumbCanvasRef}
              className="w-full max-h-[220px] object-contain rounded-xl border border-white/15 bg-black mx-auto block"
            />

            <button
              type="button"
              onClick={downloadThumb}
              className="w-full py-2 rounded-xl bg-gradient-to-r from-amber-500 to-emerald-500 text-slate-950 font-black text-xs"
            >
              ⬇️ {isEn ? "Download Thumbnail PNG" : "تحميل الصورة المصغرة عالية الجودة PNG"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
