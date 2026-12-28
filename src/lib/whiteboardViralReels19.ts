// Wamda Viral Reels Studio 19.0 — Exact Viral Polaroid + Checklist + Mascot + Karaoke Renderer
// Matches the exact visual look of wamda-whiteboard (8).mp4 at 60fps in both 9:16 & 16:9!
// Pure Human Voiceover ONLY — ZERO Music, ZERO Synthetic Pen SFX.

import { WbProject50, WbScene50 } from "./whiteboardEngine50";

export type ViralTemplate22 = "polaroid" | "quote" | "myth_fact" | "timeline" | "data_insight";
export type MascotStyle23 = "casual" | "doctor" | "teacher" | "founder";
export type CaptionStyle25 = "classic" | "neon" | "minimal";
export type CaptionSize25 = "sm" | "md" | "lg";
export type SceneTransition26 = "fade" | "slide" | "zoom";
export type PaletteId27 = "classic" | "neon_night" | "royal_gold" | "medical_calm";
export type BgPattern30 = "grid" | "dots" | "clean";
import { drawHandUltra60, drawIllustrationRevealUltra60 } from "./whiteboardHandUltra60";

const SCENE_PALETTES_27: Record<PaletteId27, Array<{ accent: string; soft: string; bubble: string; bubbleEn: string }>> = {
  classic: [
    { accent: "#ef4444", soft: "rgba(239,68,68,0.16)", bubble: "فكرة عبقرية 💡", bubbleEn: "Smart Idea 💡" },
    { accent: "#2563eb", soft: "rgba(37,99,235,0.16)", bubble: "انتبه هنا ⚡", bubbleEn: "Key Insight ⚡" },
    { accent: "#10b981", soft: "rgba(16,185,129,0.16)", bubble: "خطوة عملية ✅", bubbleEn: "Action Step ✅" },
    { accent: "#4f46e5", soft: "rgba(79,70,229,0.16)", bubble: "سؤال ذكي 🤔", bubbleEn: "Think About It 🤔" },
  ],
  neon_night: [
    { accent: "#06b6d4", soft: "rgba(6,182,212,0.18)", bubble: "سر مهم ⚡", bubbleEn: "Pro Secret ⚡" },
    { accent: "#ec4899", soft: "rgba(236,72,153,0.18)", bubble: "ركز جداً 🔥", bubbleEn: "Watch This 🔥" },
    { accent: "#84cc16", soft: "rgba(132,204,22,0.18)", bubble: "نتيجة فورية 🚀", bubbleEn: "Instant Result 🚀" },
    { accent: "#8b5cf6", soft: "rgba(139,92,246,0.18)", bubble: "خد بالك 💡", bubbleEn: "Key Point 💡" },
  ],
  royal_gold: [
    { accent: "#d97706", soft: "rgba(217,119,6,0.18)", bubble: "قيمة ذهبية ✨", bubbleEn: "Golden Tip ✨" },
    { accent: "#b45309", soft: "rgba(180,83,9,0.18)", bubble: "قرار ذكي 👑", bubbleEn: "Smart Move 👑" },
    { accent: "#059669", soft: "rgba(5,150,105,0.16)", bubble: "نمو مضاعف 📈", bubbleEn: "Real Growth 📈" },
    { accent: "#ca8a04", soft: "rgba(202,138,4,0.18)", bubble: "الخلاصة 🏆", bubbleEn: "Bottom Line 🏆" },
  ],
  medical_calm: [
    { accent: "#0d9488", soft: "rgba(13,148,136,0.16)", bubble: "معلومة موثوقة 🩺", bubbleEn: "Trusted Fact 🩺" },
    { accent: "#0284c7", soft: "rgba(2,132,199,0.16)", bubble: "نصيحة بسيطة 💙", bubbleEn: "Simple Tip 💙" },
    { accent: "#16a34a", soft: "rgba(22,163,74,0.16)", bubble: "عادة صحية ✅", bubbleEn: "Healthy Habit ✅" },
    { accent: "#475569", soft: "rgba(71,85,105,0.16)", bubble: "تذكير مهم 📌", bubbleEn: "Key Reminder 📌" },
  ],
};

const SCENE_THEMES = [
  { accent: "#ef4444", soft: "rgba(239,68,68,0.16)", bubble: "فكرة عبقرية 💡", bubbleEn: "Smart Idea 💡" },
  { accent: "#2563eb", soft: "rgba(37,99,235,0.16)", bubble: "انتبه هنا ⚡", bubbleEn: "Key Insight ⚡" },
  { accent: "#10b981", soft: "rgba(16,185,129,0.16)", bubble: "خطوة عملية ✅", bubbleEn: "Action Step ✅" },
  { accent: "#4f46e5", soft: "rgba(79,70,229,0.16)", bubble: "سؤال ذكي 🤔", bubbleEn: "Think About It 🤔" },
];

function rr(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  if (typeof ctx.roundRect === "function") {
    ctx.roundRect(x, y, w, h, r);
  } else {
    ctx.rect(x, y, w, h);
  }
}

function cleanTxt32(raw?: string): string {
  return String(raw || "")
    .replace(/^[\s.,،؛:!?؟\-–—]+/, "")
    .replace(/[\s.,،؛]+$/, "")
    .replace(/\s+/g, " ")
    .trim();
}

function easeOutCubic(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - c, 3);
}

function extractChecklistBullets(scene: WbScene50): string[] {
  const raw = (scene.subtitle || "").trim();
  if (!raw) return [];
  let parts = raw
    .split(/[\n.!؟?؛]+|(?:\s*[،,]\s*)/)
    .map((s) => s.trim())
    .filter((s) => s.length > 3);
  if (parts.length === 1) {
    const words = parts[0].split(/\s+/).filter(Boolean);
    if (words.length >= 10) {
      const mid = Math.ceil(words.length / 2);
      parts = [words.slice(0, mid).join(" "), words.slice(mid).join(" ")];
    }
  }
  return parts.slice(0, 3).map((p) => {
    const ws = p.split(/\s+/);
    return ws.length > 7 ? ws.slice(0, 7).join(" ") + "…" : p;
  });
}

function drawMascotPresenter(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale: number,
  accent: string,
  bubbleText: string,
  phase: number,
  mascotStyle: MascotStyle23 = "casual"
) {
  const bob = Math.sin(phase * 14) * 3.5 * scale;
  ctx.save();
  ctx.translate(cx, cy + bob);

  // Speech bubble above mascot head
  ctx.save();
  ctx.font = `900 ${Math.round(13 * scale)}px Cairo, sans-serif`;
  const bw = Math.max(88 * scale, ctx.measureText(bubbleText).width + 24 * scale);
  const bh = 28 * scale;
  const bx = -bw / 2;
  const by = -96 * scale;
  ctx.shadowColor = "rgba(15,23,42,0.22)";
  ctx.shadowBlur = 10 * scale;
  ctx.fillStyle = "#0f172a";
  rr(ctx, bx, by, bw, bh, 14 * scale);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-6 * scale, by + bh);
  ctx.lineTo(0, by + bh + 7 * scale);
  ctx.lineTo(6 * scale, by + bh);
  ctx.closePath();
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.fillStyle = "#fde047";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(bubbleText, 0, by + bh / 2 + 0.5);
  ctx.restore();

  // v23.0: 4 Distinct Mascot Presenter Outfits (casual | doctor | teacher | founder)
  const coatColor =
    mascotStyle === "doctor"
      ? "#f8fafc"
      : mascotStyle === "teacher"
      ? "#78350f"
      : mascotStyle === "founder"
      ? "#0f172a"
      : "#1e293b";
  ctx.fillStyle = coatColor;
  rr(ctx, -26 * scale, -18 * scale, 52 * scale, 48 * scale, 16 * scale);
  ctx.fill();
  if (mascotStyle === "doctor") {
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 2 * scale;
    ctx.stroke();
    // Stethoscope loop
    ctx.strokeStyle = "#0284c7";
    ctx.lineWidth = 2.6 * scale;
    ctx.beginPath();
    ctx.arc(0, -10 * scale, 11 * scale, 0.2, Math.PI - 0.2);
    ctx.stroke();
    ctx.fillStyle = "#38bdf8";
    ctx.beginPath();
    ctx.arc(0, 4 * scale, 4 * scale, 0, Math.PI * 2);
    ctx.fill();
  } else if (mascotStyle === "founder") {
    ctx.fillStyle = "#fbbf24";
    ctx.beginPath();
    ctx.moveTo(-10 * scale, -18 * scale);
    ctx.lineTo(10 * scale, -18 * scale);
    ctx.lineTo(0, 2 * scale);
    ctx.closePath();
    ctx.fill();
    // Gold pocket square
    ctx.fillStyle = "#fbbf24";
    ctx.fillRect(10 * scale, -6 * scale, 8 * scale, 5 * scale);
  } else {
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.moveTo(-10 * scale, -18 * scale);
    ctx.lineTo(10 * scale, -18 * scale);
    ctx.lineTo(0, 2 * scale);
    ctx.closePath();
    ctx.fill();
  }

  // Waving arms
  const wave = Math.sin(phase * 18) * 0.22;
  ctx.save();
  ctx.translate(-26 * scale, -8 * scale);
  ctx.rotate(-0.5 + wave);
  ctx.fillStyle = "#1e293b";
  rr(ctx, -18 * scale, -6 * scale, 22 * scale, 12 * scale, 6 * scale);
  ctx.fill();
  ctx.fillStyle = "#fdba74";
  ctx.beginPath();
  ctx.arc(-20 * scale, 0, 6.5 * scale, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.translate(26 * scale, -8 * scale);
  ctx.rotate(0.45 - wave * 0.6);
  ctx.fillStyle = "#1e293b";
  rr(ctx, -4 * scale, -6 * scale, 22 * scale, 12 * scale, 6 * scale);
  ctx.fill();
  ctx.fillStyle = "#fdba74";
  ctx.beginPath();
  ctx.arc(20 * scale, 0, 6.5 * scale, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Head
  ctx.fillStyle = "#fed7aa";
  ctx.beginPath();
  ctx.arc(0, -36 * scale, 22 * scale, 0, Math.PI * 2);
  ctx.fill();

  // Hair cap
  ctx.fillStyle = "#0f172a";
  ctx.beginPath();
  ctx.arc(0, -40 * scale, 22 * scale, Math.PI, Math.PI * 2);
  ctx.fill();
  if (mascotStyle === "teacher") {
    // Crisp round glasses
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 2 * scale;
    ctx.beginPath();
    ctx.arc(-7 * scale, -37 * scale, 6 * scale, 0, Math.PI * 2);
    ctx.arc(7 * scale, -37 * scale, 6 * scale, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-1 * scale, -37 * scale);
    ctx.lineTo(1 * scale, -37 * scale);
    ctx.stroke();
  }

  // v20.0: Natural blinking eyes & animated lip-sync talking mouth!
  const isBlink = Math.sin(phase * 11) > 0.96;
  ctx.fillStyle = "#0f172a";
  if (isBlink) {
    ctx.fillRect(-10 * scale, -37.5 * scale, 6 * scale, 1.8 * scale);
    ctx.fillRect(4 * scale, -37.5 * scale, 6 * scale, 1.8 * scale);
  } else {
    ctx.beginPath();
    ctx.arc(-7 * scale, -37 * scale, 2.7 * scale, 0, Math.PI * 2);
    ctx.arc(7 * scale, -37 * scale, 2.7 * scale, 0, Math.PI * 2);
    ctx.fill();
  }
  const talkOpen = phase > 0.02 && phase < 0.96 ? Math.abs(Math.sin(phase * 42)) * 4.5 * scale : 0;
  if (talkOpen > 1.8 * scale) {
    ctx.fillStyle = "#9a3412";
    ctx.beginPath();
    ctx.ellipse(0, -29 * scale, 5.5 * scale, talkOpen * 0.72, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.strokeStyle = "#9a3412";
    ctx.lineWidth = 2.2 * scale;
    ctx.beginPath();
    ctx.arc(0, -31 * scale, 7 * scale, 0.2, Math.PI - 0.2);
    ctx.stroke();
  }

  // Legs
  ctx.fillStyle = "#0f172a";
  rr(ctx, -16 * scale, 28 * scale, 11 * scale, 22 * scale, 5 * scale);
  ctx.fill();
  rr(ctx, 5 * scale, 28 * scale, 11 * scale, 22 * scale, 5 * scale);
  ctx.fill();

  ctx.restore();
}

function drawAvatarBadgeRing(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  accent: string,
  progress: number,
  logoDataUrl?: string,
  sketchImgCache?: Map<string, HTMLImageElement>
) {
  ctx.save();
  // Outer white card glow
  ctx.shadowColor = "rgba(15,23,42,0.18)";
  ctx.shadowBlur = 14;
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(cx, cy, r + 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowColor = "transparent";

  // Inner colored circle
  ctx.fillStyle = accent;
  ctx.globalAlpha = 0.16;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  let drewLogo = false;
  if (logoDataUrl && sketchImgCache) {
    let limg = sketchImgCache.get(logoDataUrl);
    if (!limg) {
      limg = new Image();
      limg.src = logoDataUrl;
      sketchImgCache.set(logoDataUrl, limg);
    }
    if (limg.complete && limg.naturalWidth > 0) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, r - 1, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(limg, cx - r, cy - r, r * 2, r * 2);
      ctx.restore();
      drewLogo = true;
    }
  }
  if (!drewLogo) {
    // Mini clean portrait bust
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(cx, cy + r * 0.42, r * 0.48, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fed7aa";
    ctx.beginPath();
    ctx.arc(cx, cy - r * 0.08, r * 0.28, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#1e293b";
    ctx.beginPath();
    ctx.arc(cx, cy - r * 0.14, r * 0.28, Math.PI, Math.PI * 2);
    ctx.fill();
  }

  // Animated progress ring
  ctx.strokeStyle = "rgba(15,23,42,0.1)";
  ctx.lineWidth = Math.max(4, r * 0.11);
  ctx.beginPath();
  ctx.arc(cx, cy, r + 2, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = accent;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.arc(cx, cy, r + 2, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, progress));
  ctx.stroke();
  ctx.restore();
}

function drawKaraokeSubtitlePill(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  fullText: string,
  progress: number,
  accent: string,
  captionStyle: CaptionStyle25 = "classic",
  captionSize: CaptionSize25 = "md",
  isDark = false
) {
  const words = fullText.split(/\s+/).filter(Boolean);
  if (words.length === 0) return;

  // Weighted active word index matching natural Arabic speech length
  const weights = words.map((wd) => Math.max(2, wd.length + 1.4) + (/[،,.!؟?]/.test(wd) ? 3.2 : 0));
  const totalW = weights.reduce((a, b) => a + b, 0);
  const targetW = totalW * Math.min(0.999, Math.max(0, progress));
  let acc = 0;
  let activeIdx = 0;
  for (let i = 0; i < weights.length; i++) {
    acc += weights[i];
    activeIdx = i;
    if (acc >= targetW) break;
  }

  const chunkSize = 4;
  const startIdx = Math.floor(activeIdx / chunkSize) * chunkSize;
  const chunk = words.slice(startIdx, startIdx + chunkSize);
  const localActive = activeIdx - startIdx;
  const isArabic = /[\u0600-\u06FF]/.test(fullText);

  const sizeMult = captionSize === "sm" ? 0.86 : captionSize === "lg" ? 1.15 : 1.0;
  const fontSize = Math.round(Math.min(w, h) * 0.044 * sizeMult);
  ctx.save();
  ctx.font = `900 ${fontSize}px Cairo, sans-serif`;
  const gap = Math.round(fontSize * 0.52);
  const wordWidths = chunk.map((wd) => ctx.measureText(wd).width);
  const contentW = wordWidths.reduce((a, b) => a + b, 0) + gap * Math.max(0, chunk.length - 1);
  const padX = Math.round(fontSize * 0.9);
  const pillW = Math.min(w * 0.92, contentW + padX * 2);
  const pillH = Math.round(fontSize * 1.95);
  const pillX = w / 2 - pillW / 2;
  const pillY = h - Math.round(h * 0.088) - pillH / 2;

  // v25.0: 3 Karaoke Caption Styles (classic | neon | minimal)
  if (captionStyle === "classic") {
    ctx.shadowColor = "rgba(0,0,0,0.28)";
    ctx.shadowBlur = 16;
    ctx.shadowOffsetY = 6;
    ctx.fillStyle = "rgba(15, 23, 42, 0.92)";
    rr(ctx, pillX, pillY, pillW, pillH, Math.round(pillH * 0.42));
    ctx.fill();
    ctx.shadowColor = "transparent";
  } else if (captionStyle === "neon") {
    ctx.shadowColor = accent;
    ctx.shadowBlur = 20;
    ctx.fillStyle = "rgba(2, 6, 23, 0.92)";
    rr(ctx, pillX, pillY, pillW, pillH, Math.round(pillH * 0.42));
    ctx.fill();
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.shadowColor = "transparent";
  }

  // Draw each word discretely (RTL order for Arabic -> zero overlap, crisp active pill!)
  const ordered = isArabic ? [...chunk].reverse() : chunk;
  const orderedWidths = isArabic ? [...wordWidths].reverse() : wordWidths;
  const activePos = isArabic ? chunk.length - 1 - localActive : localActive;

  let cursorX = w / 2 - contentW / 2;
  const textMidY = pillY + pillH / 2 + 1;
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";

  for (let i = 0; i < ordered.length; i++) {
    const ww = orderedWidths[i];
    if (i === activePos) {
      if (captionStyle === "minimal") {
        if (!isDark) {
          const hpX = 8;
          ctx.fillStyle = accent;
          rr(ctx, cursorX - hpX, pillY + Math.round(pillH * 0.16), ww + hpX * 2, Math.round(pillH * 0.68), 10);
          ctx.fill();
          ctx.fillStyle = "#ffffff";
        } else {
          ctx.shadowColor = "rgba(0,0,0,0.65)";
          ctx.shadowBlur = 10;
          ctx.fillStyle = "#facc15";
        }
      } else if (captionStyle === "neon") {
        const hpX = 8;
        ctx.fillStyle = "#facc15";
        ctx.shadowColor = "#facc15";
        ctx.shadowBlur = 12;
        rr(ctx, cursorX - hpX, pillY + Math.round(pillH * 0.16), ww + hpX * 2, Math.round(pillH * 0.68), 10);
        ctx.fill();
        ctx.shadowColor = "transparent";
        ctx.fillStyle = "#020617";
      } else {
        const hpX = 8;
        ctx.fillStyle = accent;
        rr(ctx, cursorX - hpX, pillY + Math.round(pillH * 0.16), ww + hpX * 2, Math.round(pillH * 0.68), 10);
        ctx.fill();
        ctx.fillStyle = "#ffffff";
      }
    } else {
      if (captionStyle === "minimal") {
        ctx.shadowColor = isDark ? "rgba(0,0,0,0.72)" : "rgba(255,255,255,0.9)";
        ctx.shadowBlur = isDark ? 9 : 6;
      }
      ctx.fillStyle = captionStyle === "minimal" ? (isDark ? "#ffffff" : "#0f172a") : "rgba(255,255,255,0.88)";
    }
    ctx.fillText(ordered[i], cursorX, textMidY);
    ctx.shadowColor = "transparent";
    cursorX += ww + gap;
  }
  ctx.restore();
}

function drawSceneExitTransition26(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  p: number,
  sceneDurSec: number,
  bg: string,
  accent: string,
  mode: SceneTransition26 = "fade"
) {
  const tFrac = Math.min(0.08, 0.4 / sceneDurSec);
  if (p <= 1 - tFrac) return;
  const tp = easeOutCubic((p - (1 - tFrac)) / Math.max(0.001, tFrac));

  if (mode === "slide") {
    const wipeW = w * tp;
    ctx.save();
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, wipeW, h);
    ctx.fillStyle = accent;
    ctx.fillRect(Math.max(0, wipeW - 8), 0, 8, h);
    ctx.restore();
  } else if (mode === "zoom") {
    // Dynamic radial burst iris + clean fade for punchy Reels energy
    ctx.save();
    ctx.fillStyle = accent;
    ctx.globalAlpha = tp * 0.22;
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, Math.max(w, h) * 0.85 * tp, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = bg;
    ctx.globalAlpha = Math.pow(tp, 1.35);
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  } else {
    ctx.fillStyle = bg;
    ctx.globalAlpha = tp;
    ctx.fillRect(0, 0, w, h);
    ctx.globalAlpha = 1;
  }
}

// v38.0: Crisp Offline Semantic Whiteboard Vector Sketch Renderer (guarantees 100% of scenes have a real hand-drawn illustration!)
function pickOfflineMotif38(scene: WbScene50, sceneIdx: number): string {
  const txt = `${scene.title || ""} ${scene.badgeText || ""} ${scene.narration || ""} ${scene.visualPrompt || ""}`.toLowerCase();
  if (/شجر|جذور|بذر|نمو|زرع|أرض|تحت|نبات|tree|root|grow|seed|plant/.test(txt)) return "tree";
  if (/وقت|ساعة|يوم|شهر|سنة|صبر|انتظر|تراكم|لحظ|clock|time|wait|day|hour/.test(txt)) return "clock";
  if (/فكر|عقل|ذكاء|سر|حقيق|مخ|اكتشف|وعي|idea|brain|light|mind|secret/.test(txt)) return "bulb";
  if (/هدف|تركيز|حلم|نش|دق|goal|target|focus|aim|dream/.test(txt)) return "target";
  if (/خطو|سلم|تقدم|مستوى|صعود|مكمل|كمل|استمر|تطور|step|climb|level|keep|stairs/.test(txt)) return "stairs";
  if (/نتيج|ربح|فلوس|مال|استثمار|إحصا|نسب|تضاعف|مليون|chart|money|profit|result|compound/.test(txt)) return "chart";
  if (/انضباط|التزام|قو|حماي|صح|تأكد|ثبات|أمان|shield|strong|check|habit/.test(txt)) return "shield";
  if (/قلب|نفس|إحساس|شعور|ناس|حياة|تعب|حب|مشاعر|heart|feel|life|self/.test(txt)) return "heart";
  if (/كتاب|تعلم|اقرأ|درس|معلوم|مذاكر|اكتب|قلم|book|learn|read|study|write/.test(txt)) return "book";
  if (/بطل|فوز|قمة|جائز|أفضل|ممتاز|كأس|نجاح|trophy|win|best|top|champion/.test(txt)) return "trophy";
  if (/انطلاق|صاروخ|سرع|طاق|بداي|شعل|rocket|launch|fast|energy|start/.test(txt)) return "rocket";
  const cycle = ["bulb", "stairs", "tree", "target", "clock", "chart", "shield", "heart", "book", "trophy", "rocket"];
  return cycle[sceneIdx % cycle.length];
}

function drawOfflineVectorSketch38(
  ctx: CanvasRenderingContext2D,
  scene: WbScene50,
  sceneIdx: number,
  cx: number,
  cy: number,
  size: number,
  drawPhase: number,
  accent: string,
  soft: string
): [number, number] | null {
  const motif = pickOfflineMotif38(scene, sceneIdx);
  const p = Math.max(0.02, Math.min(1, drawPhase));
  const r = size * 0.44;
  const ink = "#0f172a";

  ctx.save();
  ctx.translate(cx, cy);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  // Subtle hand-drawn pastel backdrop blob
  ctx.fillStyle = soft;
  ctx.globalAlpha = Math.min(0.95, p * 1.4);
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.92, 0, Math.PI * 2);
  ctx.fill();

  // Dashed whiteboard sketch ring
  ctx.strokeStyle = accent;
  ctx.globalAlpha = 0.28 * p;
  ctx.lineWidth = Math.max(2, size * 0.014);
  ctx.setLineDash([6, 6]);
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.96, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * p);
  ctx.stroke();
  ctx.setLineDash([]);

  // Reveal clip progressively from top-left to bottom-right for authentic hand-drawn feel
  ctx.globalAlpha = 1;
  ctx.beginPath();
  ctx.rect(-size * 0.6, -size * 0.6, size * 1.2, size * 1.2 * Math.min(1, p * 1.15));
  ctx.clip();

  const lw = Math.max(3, size * 0.026);
  ctx.strokeStyle = ink;
  ctx.lineWidth = lw;

  if (motif === "tree") {
    // Ground line
    ctx.beginPath();
    ctx.moveTo(-r * 0.72, r * 0.16);
    ctx.lineTo(r * 0.72, r * 0.16);
    ctx.stroke();
    // Deep roots below ground
    ctx.strokeStyle = "#92400e";
    ctx.lineWidth = lw * 0.85;
    const roots: [number, number, number, number][] = [
      [0, r * 0.16, -r * 0.34, r * 0.68],
      [0, r * 0.16, 0, r * 0.76],
      [0, r * 0.16, r * 0.34, r * 0.68],
      [-r * 0.18, r * 0.42, -r * 0.46, r * 0.56],
      [r * 0.18, r * 0.42, r * 0.46, r * 0.56],
    ];
    for (const [x1, y1, x2, y2] of roots) {
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.quadraticCurveTo((x1 + x2) * 0.5, (y1 + y2) * 0.5 + 8, x2, y2);
      ctx.stroke();
    }
    // Trunk
    ctx.fillStyle = "#b45309";
    ctx.strokeStyle = ink;
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.moveTo(-r * 0.1, r * 0.16);
    ctx.lineTo(-r * 0.07, -r * 0.24);
    ctx.lineTo(r * 0.07, -r * 0.24);
    ctx.lineTo(r * 0.1, r * 0.16);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Lush canopy
    ctx.fillStyle = "#22c55e";
    ctx.beginPath();
    ctx.arc(0, -r * 0.42, r * 0.36, 0, Math.PI * 2);
    ctx.arc(-r * 0.28, -r * 0.28, r * 0.24, 0, Math.PI * 2);
    ctx.arc(r * 0.28, -r * 0.28, r * 0.24, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (motif === "clock") {
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.68, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Ticks
    for (let k = 0; k < 12; k++) {
      const a = (k * Math.PI) / 6;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * r * 0.52, Math.sin(a) * r * 0.52);
      ctx.lineTo(Math.cos(a) * r * 0.61, Math.sin(a) * r * 0.61);
      ctx.stroke();
    }
    // Hands
    ctx.strokeStyle = accent;
    ctx.lineWidth = lw * 1.15;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -r * 0.38);
    ctx.moveTo(0, 0);
    ctx.lineTo(r * 0.3, r * 0.14);
    ctx.stroke();
    ctx.fillStyle = ink;
    ctx.beginPath();
    ctx.arc(0, 0, lw * 0.9, 0, Math.PI * 2);
    ctx.fill();
  } else if (motif === "bulb") {
    ctx.fillStyle = "#fde047";
    ctx.beginPath();
    ctx.arc(0, -r * 0.14, r * 0.44, Math.PI * 0.78, Math.PI * 0.22, false);
    ctx.lineTo(r * 0.2, r * 0.34);
    ctx.lineTo(-r * 0.2, r * 0.34);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Base
    ctx.fillStyle = "#cbd5e1";
    ctx.fillRect(-r * 0.18, r * 0.36, r * 0.36, r * 0.22);
    ctx.strokeRect(-r * 0.18, r * 0.36, r * 0.36, r * 0.22);
    // Rays
    ctx.strokeStyle = accent;
    for (let k = 0; k < 7; k++) {
      const a = -Math.PI * 0.95 + (k * Math.PI * 0.9) / 6;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * r * 0.58, -r * 0.14 + Math.sin(a) * r * 0.58);
      ctx.lineTo(Math.cos(a) * r * 0.76, -r * 0.14 + Math.sin(a) * r * 0.76);
      ctx.stroke();
    }
  } else if (motif === "target") {
    const rings: [number, string][] = [
      [0.68, "#ffffff"],
      [0.46, accent],
      [0.24, "#ffffff"],
      [0.1, "#ef4444"],
    ];
    for (const [frac, col] of rings) {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(0, 0, r * frac, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    // Arrow hitting center
    ctx.strokeStyle = ink;
    ctx.lineWidth = lw * 1.1;
    ctx.beginPath();
    ctx.moveTo(r * 0.65, -r * 0.65);
    ctx.lineTo(r * 0.04, -r * 0.04);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(r * 0.65, -r * 0.65);
    ctx.lineTo(r * 0.45, -r * 0.68);
    ctx.moveTo(r * 0.65, -r * 0.65);
    ctx.lineTo(r * 0.68, -r * 0.45);
    ctx.stroke();
  } else if (motif === "stairs") {
    ctx.fillStyle = "#e2e8f0";
    ctx.beginPath();
    ctx.moveTo(-r * 0.66, r * 0.56);
    ctx.lineTo(-r * 0.66, r * 0.26);
    ctx.lineTo(-r * 0.32, r * 0.26);
    ctx.lineTo(-r * 0.32, -r * 0.04);
    ctx.lineTo(r * 0.02, -r * 0.04);
    ctx.lineTo(r * 0.02, -r * 0.34);
    ctx.lineTo(r * 0.36, -r * 0.34);
    ctx.lineTo(r * 0.36, -r * 0.62);
    ctx.lineTo(r * 0.68, -r * 0.62);
    ctx.lineTo(r * 0.68, r * 0.56);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Rising arrow
    ctx.strokeStyle = accent;
    ctx.lineWidth = lw * 1.2;
    ctx.beginPath();
    ctx.moveTo(-r * 0.58, -r * 0.05);
    ctx.lineTo(r * 0.24, -r * 0.68);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(r * 0.24, -r * 0.68);
    ctx.lineTo(r * 0.02, -r * 0.66);
    ctx.moveTo(r * 0.24, -r * 0.68);
    ctx.lineTo(r * 0.22, -r * 0.46);
    ctx.stroke();
  } else if (motif === "chart") {
    // Axes
    ctx.beginPath();
    ctx.moveTo(-r * 0.66, -r * 0.62);
    ctx.lineTo(-r * 0.66, r * 0.56);
    ctx.lineTo(r * 0.7, r * 0.56);
    ctx.stroke();
    // 4 growing bars
    const heights = [0.24, 0.42, 0.62, 0.88];
    const cols = ["#93c5fd", "#60a5fa", "#3b82f6", accent];
    heights.forEach((hf, idx) => {
      const bx = -r * 0.52 + idx * r * 0.3;
      const bh = r * 1.05 * hf;
      ctx.fillStyle = cols[idx];
      ctx.fillRect(bx, r * 0.56 - bh, r * 0.2, bh);
      ctx.strokeRect(bx, r * 0.56 - bh, r * 0.2, bh);
    });
  } else if (motif === "shield") {
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.68);
    ctx.lineTo(r * 0.58, -r * 0.44);
    ctx.quadraticCurveTo(r * 0.56, r * 0.34, 0, r * 0.7);
    ctx.quadraticCurveTo(-r * 0.56, r * 0.34, -r * 0.58, -r * 0.44);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Bold white checkmark
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = lw * 1.5;
    ctx.beginPath();
    ctx.moveTo(-r * 0.24, r * 0.02);
    ctx.lineTo(-r * 0.04, r * 0.22);
    ctx.lineTo(r * 0.28, -r * 0.18);
    ctx.stroke();
  } else if (motif === "heart") {
    ctx.fillStyle = "#fb7185";
    ctx.beginPath();
    ctx.moveTo(0, r * 0.58);
    ctx.bezierCurveTo(-r * 0.82, r * 0.06, -r * 0.72, -r * 0.68, 0, -r * 0.24);
    ctx.bezierCurveTo(r * 0.72, -r * 0.68, r * 0.82, r * 0.06, 0, r * 0.58);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Pulse line
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = lw * 1.1;
    ctx.beginPath();
    ctx.moveTo(-r * 0.36, -r * 0.02);
    ctx.lineTo(-r * 0.14, -r * 0.02);
    ctx.lineTo(-r * 0.04, -r * 0.22);
    ctx.lineTo(r * 0.08, r * 0.18);
    ctx.lineTo(r * 0.18, -r * 0.02);
    ctx.lineTo(r * 0.36, -r * 0.02);
    ctx.stroke();
  } else if (motif === "book") {
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.42);
    ctx.quadraticCurveTo(-r * 0.38, -r * 0.58, -r * 0.68, -r * 0.42);
    ctx.lineTo(-r * 0.68, r * 0.46);
    ctx.quadraticCurveTo(-r * 0.38, r * 0.32, 0, r * 0.48);
    ctx.quadraticCurveTo(r * 0.38, r * 0.32, r * 0.68, r * 0.46);
    ctx.lineTo(r * 0.68, -r * 0.42);
    ctx.quadraticCurveTo(r * 0.38, -r * 0.58, 0, -r * 0.42);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.42);
    ctx.lineTo(0, r * 0.48);
    ctx.stroke();
    // Page lines
    ctx.strokeStyle = accent;
    ctx.lineWidth = lw * 0.75;
    for (let k = 0; k < 3; k++) {
      const ly = -r * 0.18 + k * r * 0.2;
      ctx.beginPath();
      ctx.moveTo(-r * 0.52, ly);
      ctx.lineTo(-r * 0.14, ly);
      ctx.moveTo(r * 0.14, ly);
      ctx.lineTo(r * 0.52, ly);
      ctx.stroke();
    }
  } else if (motif === "trophy") {
    ctx.fillStyle = "#facc15";
    ctx.beginPath();
    ctx.moveTo(-r * 0.42, -r * 0.58);
    ctx.lineTo(r * 0.42, -r * 0.58);
    ctx.quadraticCurveTo(r * 0.38, r * 0.1, 0, r * 0.18);
    ctx.quadraticCurveTo(-r * 0.38, r * 0.1, -r * 0.42, -r * 0.58);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Handles
    ctx.beginPath();
    ctx.arc(-r * 0.44, -r * 0.3, r * 0.18, Math.PI * 0.5, Math.PI * 1.5);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(r * 0.44, -r * 0.3, r * 0.18, -Math.PI * 0.5, Math.PI * 0.5);
    ctx.stroke();
    // Stem & Base
    ctx.beginPath();
    ctx.moveTo(0, r * 0.18);
    ctx.lineTo(0, r * 0.46);
    ctx.stroke();
    ctx.fillStyle = accent;
    ctx.fillRect(-r * 0.34, r * 0.46, r * 0.68, r * 0.18);
    ctx.strokeRect(-r * 0.34, r * 0.46, r * 0.68, r * 0.18);
  } else {
    // Rocket
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.72);
    ctx.quadraticCurveTo(r * 0.34, -r * 0.26, r * 0.26, r * 0.32);
    ctx.lineTo(-r * 0.26, r * 0.32);
    ctx.quadraticCurveTo(-r * 0.34, -r * 0.26, 0, -r * 0.72);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Window
    ctx.fillStyle = "#38bdf8";
    ctx.beginPath();
    ctx.arc(0, -r * 0.16, r * 0.14, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Fins & Flame
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.moveTo(-r * 0.26, r * 0.06);
    ctx.lineTo(-r * 0.5, r * 0.38);
    ctx.lineTo(-r * 0.24, r * 0.32);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(r * 0.26, r * 0.06);
    ctx.lineTo(r * 0.5, r * 0.38);
    ctx.lineTo(r * 0.24, r * 0.32);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#f97316";
    ctx.beginPath();
    ctx.moveTo(-r * 0.14, r * 0.34);
    ctx.lineTo(0, r * 0.72);
    ctx.lineTo(r * 0.14, r * 0.34);
    ctx.closePath();
    ctx.fill();
  }

  ctx.restore();

  if (p < 0.99) {
    const tipX = cx + Math.sin(p * Math.PI * 5) * r * 0.45;
    const tipY = cy - r * 0.6 + p * r * 1.25;
    return [tipX, tipY];
  }
  return null;
}

export function renderViralReelsFrame19(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  project: WbProject50,
  sceneIdx: number,
  rawProgress: number,
  sketchImgCache: Map<string, HTMLImageElement>
): void {
  const rawScene = project.scenes[sceneIdx];
  if (!rawScene) return;
  const scene: WbScene50 = {
    ...rawScene,
    title: cleanTxt32(rawScene.title),
    subtitle: cleanTxt32(rawScene.subtitle),
  };

  const isPortrait = h > w;
  const activePaletteId: PaletteId27 = ((project as { paletteId?: PaletteId27 }).paletteId) || "classic";
  const activePalette = SCENE_PALETTES_27[activePaletteId] || SCENE_THEMES;
  const theme = activePalette[sceneIdx % activePalette.length];
  const isDark = project.surface === "chalkboard" || project.surface === "blueprint";
  const bg = project.surface === "chalkboard" ? "#0f172a" : project.surface === "kraft" ? "#f5ebd6" : "#f3f5f8";
  const ink = isDark ? "#f8fafc" : "#0f172a";
  const gridCol = isDark ? "rgba(255,255,255,0.06)" : "rgba(15,23,42,0.055)";
  const p = Math.max(0, Math.min(1, rawProgress));
  const sceneDurSec = Math.max(2, scene.durationSec || 4);
  const drawFrac = Math.min(0.32, 2.5 / sceneDurSec);
  const drawPhase = easeOutCubic(Math.min(1, p / Math.max(0.1, drawFrac)));

  // 1. Clean grid whiteboard background + soft vignette
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // v30.0: Selectable Board Background Pattern (grid | dots | clean)
  const activeBgPattern: BgPattern30 = ((project as { bgPattern?: BgPattern30 }).bgPattern) || "grid";
  const step = Math.round(Math.min(w, h) / 14);
  if (activeBgPattern === "grid") {
    ctx.strokeStyle = gridCol;
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 0; y < h; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
  } else if (activeBgPattern === "dots") {
    ctx.fillStyle = gridCol;
    const dotR = Math.max(1.5, Math.round(Math.min(w, h) * 0.0032));
    for (let x = step / 2; x < w; x += step) {
      for (let y = step / 2; y < h; y += step) {
        ctx.beginPath();
        ctx.arc(x, y, dotR, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  const vig = ctx.createRadialGradient(w * 0.5, h * 0.44, Math.min(w, h) * 0.22, w * 0.5, h * 0.5, Math.max(w, h) * 0.78);
  vig.addColorStop(0, "rgba(255,255,255,0)");
  vig.addColorStop(1, isDark ? "rgba(0,0,0,0.3)" : "rgba(15,23,42,0.09)");
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, w, h);

  // v20.0: Subtle floating ambient accent particles for high-retention Reels energy
  ctx.save();
  for (let i = 0; i < 10; i++) {
    const px = ((i * 197 + 40) % 100) / 100 * w + Math.sin(p * Math.PI * 2 + i) * 14;
    const py = (((i * 131 + 15) % 100) / 100 * h - p * 46 + h) % h;
    const pr = 2.5 + (i % 3) * 1.8;
    ctx.fillStyle = i % 2 === 0 ? theme.accent : "#facc15";
    ctx.globalAlpha = 0.08 + (i % 3) * 0.04;
    ctx.beginPath();
    ctx.arc(px, py, pr, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // 2. Top Segmented Progress Bars + Header Bar (@Handle | Mini Waveform | Scene Pill)
  const n = Math.max(1, project.scenes.length);
  const padX = Math.round(w * 0.045);
  const segGap = Math.max(4, Math.round(w * 0.012));
  const segW = (w - padX * 2 - segGap * (n - 1)) / n;
  const barY = Math.round(h * 0.02);
  const barH = Math.max(4, Math.round(Math.min(w, h) * 0.008));

  for (let i = 0; i < n; i++) {
    const bx = padX + i * (segW + segGap);
    ctx.fillStyle = isDark ? "rgba(255,255,255,0.2)" : "rgba(15,23,42,0.14)";
    rr(ctx, bx, barY, segW, barH, 99);
    ctx.fill();
    const fill = i < sceneIdx ? 1 : i === sceneIdx ? p : 0;
    if (fill > 0) {
      ctx.fillStyle = activePalette[i % activePalette.length].accent;
      rr(ctx, bx, barY, Math.max(barH, segW * fill), barH, 99);
      ctx.fill();
    }
  }

  // Handle & counter left
  const hdrY = Math.round(h * 0.056);
  ctx.save();
  ctx.font = `900 ${Math.round(Math.min(w, h) * 0.026)}px Cairo, sans-serif`;
  ctx.fillStyle = isDark ? "rgba(255,255,255,0.85)" : "#1e293b";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText(project.brandTag || "@WamdaWai", padX, hdrY);

  // Mini animated waveform top-center
  const bars = 13;
  const bw = Math.max(2.5, Math.round(w * 0.0055));
  const bgap = Math.max(2.5, Math.round(w * 0.005));
  const tw = bars * bw + (bars - 1) * bgap;
  const wx = w / 2 - tw / 2;
  ctx.fillStyle = theme.accent;
  for (let b = 0; b < bars; b++) {
    const dc = 1 - Math.abs(b - (bars - 1) / 2) / ((bars - 1) / 2);
    const wave = 0.3 + 0.7 * Math.abs(Math.sin(p * 26 + b * 0.9));
    const bh = Math.max(3, Math.round(dc * wave * Math.min(w, h) * 0.032));
    ctx.globalAlpha = 0.35 + dc * 0.65;
    rr(ctx, wx + b * (bw + bgap), hdrY - bh / 2, bw, bh, 99);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Scene title pill top-right
  const shortTitle = (scene.title || "").split(/\s+/).slice(0, 4).join(" ");
  const pillLabel = `${String(sceneIdx + 1).padStart(2, "0")}/${String(n).padStart(2, "0")} • ${shortTitle}`;
  ctx.font = `800 ${Math.round(Math.min(w, h) * 0.021)}px Cairo, sans-serif`;
  const tpW = Math.min(w * 0.44, ctx.measureText(pillLabel).width + 22);
  const tpH = Math.round(Math.min(w, h) * 0.05);
  ctx.shadowColor = "rgba(15,23,42,0.08)";
  ctx.shadowBlur = 8;
  ctx.fillStyle = isDark ? "rgba(30,41,59,0.92)" : "#ffffff";
  rr(ctx, w - padX - tpW, hdrY - tpH / 2, tpW, tpH, 12);
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.fillStyle = isDark ? "#f8fafc" : "#0f172a";
  ctx.textAlign = "right";
  ctx.fillText(pillLabel, w - padX - 10, hdrY + 1, tpW - 18);
  ctx.restore();

  // Big colored scene number circle badge (top-left under handle)
  const badgeR = Math.round(Math.min(w, h) * 0.038);
  const badgeCx = padX + badgeR;
  const badgeCy = hdrY + badgeR * 1.9;
  ctx.save();
  ctx.shadowColor = "rgba(15,23,42,0.18)";
  ctx.shadowBlur = 10;
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(badgeCx, badgeCy, badgeR + 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = theme.accent;
  ctx.beginPath();
  ctx.arc(badgeCx, badgeCy, badgeR - 1, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.fillStyle = "#ffffff";
  ctx.font = `900 ${Math.round(badgeR * 0.95)}px Cairo, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(String(sceneIdx + 1).padStart(2, "0"), badgeCx, badgeCy + 1);
  ctx.restore();

  const activeTpl: ViralTemplate22 = ((project as { viralTemplate?: ViralTemplate22 }).viralTemplate) || "polaroid";
  const activeMascot: MascotStyle23 = ((project as { mascotStyle?: MascotStyle23 }).mascotStyle) || "casual";
  const activeCapStyle: CaptionStyle25 = ((project as { captionStyle?: CaptionStyle25 }).captionStyle) || "classic";
  const activeCapSize: CaptionSize25 = ((project as { captionSize?: CaptionSize25 }).captionSize) || "md";
  const activeTransition: SceneTransition26 = ((project as { sceneTransition?: SceneTransition26 }).sceneTransition) || "fade";

  if (activeTpl === "quote") {
    // v22.0 Template 2: Dramatic Editorial Quote Card
    const qCardW = isPortrait ? w * 0.84 : w * 0.66;
    const qCardH = isPortrait ? h * 0.39 : h * 0.48;
    const qCx = w / 2;
    const qCy = isPortrait ? h * 0.41 : h * 0.45;
    const popS = 0.9 + 0.1 * easeOutCubic(Math.min(1, p / 0.2));

    ctx.save();
    ctx.translate(qCx, qCy + Math.sin(p * Math.PI * 2) * 4);
    ctx.scale(popS, popS);
    ctx.shadowColor = "rgba(15,23,42,0.18)";
    ctx.shadowBlur = 28;
    ctx.shadowOffsetY = 12;
    ctx.fillStyle = isDark ? "#1e293b" : "#ffffff";
    rr(ctx, -qCardW / 2, -qCardH / 2, qCardW, qCardH, 24);
    ctx.fill();
    ctx.shadowColor = "transparent";

    // Top accent strip
    ctx.fillStyle = theme.accent;
    rr(ctx, -qCardW / 2, -qCardH / 2, qCardW, 10, 10);
    ctx.fill();

    // Giant quote glyph
    ctx.fillStyle = theme.accent;
    ctx.globalAlpha = 0.16;
    ctx.font = `900 ${Math.round(Math.min(w, h) * 0.22)}px Georgia, serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("“", 0, -qCardH * 0.27);
    ctx.globalAlpha = 1;

    // Headline quote text
    const qFont = Math.round(Math.min(w, h) * 0.056);
    ctx.font = `900 ${qFont}px Cairo, sans-serif`;
    ctx.fillStyle = ink;
    const qHead = (scene.title || "").trim();
    ctx.fillText(qHead, 0, -qCardH * 0.06, qCardW - 48);

    // Accent bar
    ctx.fillStyle = theme.accent;
    rr(ctx, -44, qCardH * 0.1, 88, 5, 99);
    ctx.fill();

    // Subtitle takeaway
    if (scene.subtitle) {
      const qsFont = Math.round(Math.min(w, h) * 0.036);
      ctx.font = `700 ${qsFont}px Cairo, sans-serif`;
      ctx.fillStyle = isDark ? "rgba(248,250,252,0.85)" : "rgba(15,23,42,0.78)";
      ctx.fillText(scene.subtitle.trim().slice(0, 72), 0, qCardH * 0.25, qCardW - 54);
    }
    ctx.restore();

    // Mascot, avatar ring, karaoke captions & transition
    const mascotScaleQ = isPortrait ? Math.min(w, h) / 560 : Math.min(w, h) / 680;
    drawMascotPresenter(ctx, isPortrait ? w * 0.19 : w * 0.1, h - Math.round(h * 0.195), mascotScaleQ, theme.accent, theme.bubble, p, activeMascot);
    drawAvatarBadgeRing(ctx, isPortrait ? w * 0.85 : w * 0.92, h - Math.round(h * 0.185), Math.round(Math.min(w, h) * 0.068), theme.accent, p, project.logoDataUrl, sketchImgCache);
    drawKaraokeSubtitlePill(ctx, w, h, `${scene.title || ""} ${scene.subtitle || ""}`.trim(), p, theme.accent, activeCapStyle, activeCapSize, isDark);
    drawSceneExitTransition26(ctx, w, h, p, sceneDurSec, bg, theme.accent, activeTransition);
    return;
  }

  if (activeTpl === "myth_fact") {
    // v22.0 Template 3: Split Myth vs Fact (خطأ ❌ / صح ✅) Comparison Card
    const cW = isPortrait ? w * 0.84 : w * 0.38;
    const cH = isPortrait ? h * 0.18 : h * 0.34;
    const bulletsMF = extractChecklistBullets(scene);
    const mythTxt = bulletsMF[0] || (scene.title || "").trim();
    const factTxt = bulletsMF[1] || (scene.subtitle || "").trim() || "ابدأ بخطوة صغيرة اليوم";

    const popM = easeOutCubic(Math.min(1, p / 0.22));
    const popF = easeOutCubic(Math.max(0, Math.min(1, (p - 0.24) / 0.24)));

    // Header title
    ctx.save();
    ctx.font = `900 ${Math.round(Math.min(w, h) * 0.048)}px Cairo, sans-serif`;
    ctx.fillStyle = ink;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText((scene.title || "").trim(), w / 2, isPortrait ? h * 0.185 : h * 0.2, w * 0.86);
    ctx.restore();

    // Myth Card (Red)
    const mCx = isPortrait ? w / 2 : w * 0.72;
    const mCy = isPortrait ? h * 0.325 : h * 0.45;
    ctx.save();
    ctx.globalAlpha = popM;
    ctx.translate(mCx, mCy + (1 - popM) * 20);
    ctx.shadowColor = "rgba(239,68,68,0.18)";
    ctx.shadowBlur = 18;
    ctx.fillStyle = isDark ? "rgba(127,29,29,0.45)" : "#fef2f2";
    rr(ctx, -cW / 2, -cH / 2, cW, cH, 20);
    ctx.fill();
    ctx.strokeStyle = "#ef4444";
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.shadowColor = "transparent";
    ctx.fillStyle = "#ef4444";
    ctx.font = `900 ${Math.round(Math.min(w, h) * 0.036)}px Cairo, sans-serif`;
    ctx.textAlign = "center";
    ctx.fillText("❌ الاعتقاد الخاطئ", 0, -cH * 0.22);
    ctx.fillStyle = ink;
    ctx.font = `800 ${Math.round(Math.min(w, h) * 0.034)}px Cairo, sans-serif`;
    ctx.fillText(mythTxt, 0, cH * 0.14, cW - 36);
    ctx.restore();

    // Fact Card (Green)
    const fCx = isPortrait ? w / 2 : w * 0.28;
    const fCy = isPortrait ? h * 0.545 : h * 0.45;
    if (popF > 0.01) {
      ctx.save();
      ctx.globalAlpha = popF;
      ctx.translate(fCx, fCy + (1 - popF) * 20);
      ctx.shadowColor = "rgba(16,185,129,0.2)";
      ctx.shadowBlur = 18;
      ctx.fillStyle = isDark ? "rgba(6,78,59,0.5)" : "#ecfdf5";
      rr(ctx, -cW / 2, -cH / 2, cW, cH, 20);
      ctx.fill();
      ctx.strokeStyle = "#10b981";
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.shadowColor = "transparent";
      ctx.fillStyle = "#10b981";
      ctx.font = `900 ${Math.round(Math.min(w, h) * 0.036)}px Cairo, sans-serif`;
      ctx.textAlign = "center";
      ctx.fillText("✅ الحقيقة العملية", 0, -cH * 0.22);
      ctx.fillStyle = ink;
      ctx.font = `800 ${Math.round(Math.min(w, h) * 0.034)}px Cairo, sans-serif`;
      ctx.fillText(factTxt, 0, cH * 0.14, cW - 36);
      ctx.restore();
    }

    const mascotScaleMF = isPortrait ? Math.min(w, h) / 560 : Math.min(w, h) / 680;
    drawMascotPresenter(ctx, isPortrait ? w * 0.19 : w * 0.1, h - Math.round(h * 0.195), mascotScaleMF, theme.accent, theme.bubble, p, activeMascot);
    drawAvatarBadgeRing(ctx, isPortrait ? w * 0.85 : w * 0.92, h - Math.round(h * 0.185), Math.round(Math.min(w, h) * 0.068), theme.accent, p, project.logoDataUrl, sketchImgCache);
    drawKaraokeSubtitlePill(ctx, w, h, `${scene.title || ""} ${scene.subtitle || ""}`.trim(), p, theme.accent, activeCapStyle, activeCapSize, isDark);
    drawSceneExitTransition26(ctx, w, h, p, sceneDurSec, bg, theme.accent, activeTransition);
    return;
  }

  if (activeTpl === "timeline") {
    // v24.0 Template 4: Vertical Story Timeline with Animated Step Nodes
    const stepsTL = extractChecklistBullets(scene);
    const itemsTL = stepsTL.length > 0 ? stepsTL.slice(0, 3) : [(scene.title || "").trim(), (scene.subtitle || "").trim() || "طبّق الخطوة اليوم"];

    ctx.save();
    ctx.font = `900 ${Math.round(Math.min(w, h) * 0.048)}px Cairo, sans-serif`;
    ctx.fillStyle = ink;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText((scene.title || "").trim(), w / 2, isPortrait ? h * 0.17 : h * 0.19, w * 0.86);
    ctx.restore();

    const startY = isPortrait ? h * 0.255 : h * 0.295;
    const stepGap = isPortrait ? h * 0.125 : h * 0.145;
    const spineX = isPortrait ? w * 0.84 : w * 0.8;
    const cardWTL = isPortrait ? w * 0.68 : w * 0.6;
    const cardHTL = isPortrait ? h * 0.092 : h * 0.112;

    // Animated vertical timeline spine
    const spineProg = easeOutCubic(Math.min(1, p / 0.62));
    const totalSpineH = stepGap * Math.max(1, itemsTL.length - 1);
    ctx.save();
    ctx.strokeStyle = isDark ? "rgba(255,255,255,0.16)" : "rgba(15,23,42,0.14)";
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(spineX, startY);
    ctx.lineTo(spineX, startY + totalSpineH);
    ctx.stroke();

    ctx.strokeStyle = theme.accent;
    ctx.beginPath();
    ctx.moveTo(spineX, startY);
    ctx.lineTo(spineX, startY + totalSpineH * spineProg);
    ctx.stroke();
    ctx.restore();

    itemsTL.forEach((txt, idx) => {
      const revealAt = 0.06 + idx * 0.2;
      const alpha = easeOutCubic(Math.max(0, Math.min(1, (p - revealAt) / 0.2)));
      if (alpha <= 0.01) return;
      const cy = startY + idx * stepGap;
      const nodeR = Math.round(Math.min(w, h) * 0.03);

      // Node circle
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(spineX, cy, nodeR + 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = theme.accent;
      ctx.beginPath();
      ctx.arc(spineX, cy, nodeR, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.font = `900 ${Math.round(nodeR * 0.9)}px Cairo, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(String(idx + 1), spineX, cy + 1);

      // Step card to the left of node
      const cx = spineX - nodeR - 14 - cardWTL;
      ctx.translate((1 - alpha) * -18, 0);
      ctx.shadowColor = "rgba(15,23,42,0.12)";
      ctx.shadowBlur = 16;
      ctx.fillStyle = isDark ? "#1e293b" : "#ffffff";
      rr(ctx, cx, cy - cardHTL / 2, cardWTL, cardHTL, 16);
      ctx.fill();
      ctx.shadowColor = "transparent";
      ctx.fillStyle = theme.accent;
      rr(ctx, cx + cardWTL - 7, cy - cardHTL / 2 + 10, 5, cardHTL - 20, 99);
      ctx.fill();
      ctx.fillStyle = ink;
      ctx.font = `800 ${Math.round(Math.min(w, h) * 0.032)}px Cairo, sans-serif`;
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      ctx.fillText(txt, cx + cardWTL - 20, cy + 1, cardWTL - 36);
      ctx.restore();
    });

    const mascotScaleTL = isPortrait ? Math.min(w, h) / 560 : Math.min(w, h) / 680;
    drawMascotPresenter(ctx, isPortrait ? w * 0.19 : w * 0.1, h - Math.round(h * 0.195), mascotScaleTL, theme.accent, theme.bubble, p, activeMascot);
    drawAvatarBadgeRing(ctx, isPortrait ? w * 0.85 : w * 0.92, h - Math.round(h * 0.185), Math.round(Math.min(w, h) * 0.068), theme.accent, p, project.logoDataUrl, sketchImgCache);
    drawKaraokeSubtitlePill(ctx, w, h, `${scene.title || ""} ${scene.subtitle || ""}`.trim(), p, theme.accent, activeCapStyle, activeCapSize, isDark);
    drawSceneExitTransition26(ctx, w, h, p, sceneDurSec, bg, theme.accent, activeTransition);
    return;
  }

  if (activeTpl === "data_insight") {
    // v24.0 Template 5: Hero KPI Stat / Data Insight Card
    const rawCombined = `${scene.title || ""} ${scene.subtitle || ""}`;
    const numMatch = rawCombined.match(/(\d+(?:[.,]\d+)?\s*%?)/);
    const heroNum = numMatch ? numMatch[1].replace(/\s+/g, "") : `${(sceneIdx + 1) * 25}%`;
    const pctVal = Math.max(15, Math.min(100, parseFloat(heroNum.replace(/[^0-9.]/g, "")) || 75));
    const popD = easeOutCubic(Math.min(1, p / 0.25));
    const ringFill = (pctVal / 100) * easeOutCubic(Math.min(1, p / 0.55));

    const dW = isPortrait ? w * 0.84 : w * 0.66;
    const dH = isPortrait ? h * 0.43 : h * 0.5;
    const dCx = w / 2;
    const dCy = isPortrait ? h * 0.41 : h * 0.45;

    ctx.save();
    ctx.translate(dCx, dCy + Math.sin(p * Math.PI * 2) * 3);
    ctx.scale(0.92 + 0.08 * popD, 0.92 + 0.08 * popD);
    ctx.shadowColor = "rgba(15,23,42,0.18)";
    ctx.shadowBlur = 26;
    ctx.fillStyle = isDark ? "#1e293b" : "#ffffff";
    rr(ctx, -dW / 2, -dH / 2, dW, dH, 26);
    ctx.fill();
    ctx.shadowColor = "transparent";

    // Circular KPI Ring
    const rKpi = Math.round(Math.min(dW, dH) * 0.25);
    const kpiCy = -dH * 0.14;
    ctx.lineWidth = Math.max(8, Math.round(rKpi * 0.16));
    ctx.strokeStyle = isDark ? "rgba(255,255,255,0.12)" : "rgba(15,23,42,0.09)";
    ctx.beginPath();
    ctx.arc(0, kpiCy, rKpi, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = theme.accent;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.arc(0, kpiCy, rKpi, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ringFill);
    ctx.stroke();

    ctx.fillStyle = theme.accent;
    ctx.font = `900 ${Math.round(rKpi * 0.66)}px Cairo, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(heroNum, 0, kpiCy + 2, rKpi * 1.7);

    // Title & insight summary
    ctx.fillStyle = ink;
    ctx.font = `900 ${Math.round(Math.min(w, h) * 0.044)}px Cairo, sans-serif`;
    ctx.fillText((scene.title || "").trim(), 0, dH * 0.17, dW - 44);

    if (scene.subtitle) {
      ctx.fillStyle = isDark ? "rgba(248,250,252,0.82)" : "rgba(15,23,42,0.74)";
      ctx.font = `700 ${Math.round(Math.min(w, h) * 0.032)}px Cairo, sans-serif`;
      ctx.fillText(scene.subtitle.trim().slice(0, 68), 0, dH * 0.3, dW - 48);
    }

    // Horizontal progress bar
    const barW = dW * 0.7;
    ctx.fillStyle = isDark ? "rgba(255,255,255,0.14)" : "rgba(15,23,42,0.1)";
    rr(ctx, -barW / 2, dH * 0.4, barW, 8, 99);
    ctx.fill();
    ctx.fillStyle = theme.accent;
    rr(ctx, -barW / 2, dH * 0.4, Math.max(8, barW * ringFill), 8, 99);
    ctx.fill();
    ctx.restore();

    const mascotScaleDI = isPortrait ? Math.min(w, h) / 560 : Math.min(w, h) / 680;
    drawMascotPresenter(ctx, isPortrait ? w * 0.19 : w * 0.1, h - Math.round(h * 0.195), mascotScaleDI, theme.accent, theme.bubble, p, activeMascot);
    drawAvatarBadgeRing(ctx, isPortrait ? w * 0.85 : w * 0.92, h - Math.round(h * 0.185), Math.round(Math.min(w, h) * 0.068), theme.accent, p, project.logoDataUrl, sketchImgCache);
    drawKaraokeSubtitlePill(ctx, w, h, `${scene.title || ""} ${scene.subtitle || ""}`.trim(), p, theme.accent, activeCapStyle, activeCapSize, isDark);
    drawSceneExitTransition26(ctx, w, h, p, sceneDurSec, bg, theme.accent, activeTransition);
    return;
  }

  // 3. Polaroid Photo Card with Yellow Masking Tape & Sticky-Note Caption!
  const cardW = isPortrait ? w * 0.56 : w * 0.34;
  const cardH = cardW * 0.84;
  const cardCx = isPortrait ? w / 2 : w * 0.24;
  const cardCy = isPortrait ? h * 0.27 : h * 0.44;
  const cardTilt = (sceneIdx % 2 === 0 ? -1 : 1) * 0.022 + Math.sin(p * Math.PI * 2) * 0.008;
  const entryScale = 0.88 + 0.12 * easeOutCubic(Math.min(1, p / 0.18));

  let penTip: [number, number] | null = null;

  ctx.save();
  ctx.translate(cardCx, cardCy + Math.sin(p * Math.PI * 2) * 4);
  ctx.rotate(cardTilt);
  ctx.scale(entryScale, entryScale);

  // Soft Polaroid shadow
  ctx.shadowColor = "rgba(15,23,42,0.2)";
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 12;
  ctx.fillStyle = "#ffffff";
  rr(ctx, -cardW / 2, -cardH / 2, cardW, cardH + cardH * 0.14, 14);
  ctx.fill();
  ctx.shadowColor = "transparent";

  // Inner image slot
  const imgPad = Math.round(cardW * 0.055);
  const iw = cardW - imgPad * 2;
  const ih = cardH - imgPad * 1.4;
  const ix = -iw / 2;
  const iy = -cardH / 2 + imgPad;

  ctx.fillStyle = "#f8fafc";
  rr(ctx, ix, iy, iw, ih, 8);
  ctx.fill();

  if (scene.sketchDataUrl) {
    let simg = sketchImgCache.get(scene.sketchDataUrl);
    if (!simg) {
      simg = new Image();
      simg.src = scene.sketchDataUrl;
      sketchImgCache.set(scene.sketchDataUrl, simg);
    }
    if (simg.complete && simg.naturalWidth > 0) {
      ctx.save();
      rr(ctx, ix, iy, iw, ih, 8);
      ctx.clip();
      const preserve = project.artStyle === "pixar3d" || project.artStyle === "storybook";
      const t = drawIllustrationRevealUltra60(
        ctx,
        simg,
        0,
        iy + ih / 2,
        Math.min(iw, ih) * 0.36,
        drawPhase,
        "whiteboard",
        preserve
      );
      if (t && drawPhase < 0.99) {
        penTip = [cardCx + t[0], cardCy + t[1]];
      }
      ctx.restore();
    } else {
      ctx.save();
      rr(ctx, ix, iy, iw, ih, 8);
      ctx.clip();
      const vt = drawOfflineVectorSketch38(
        ctx,
        scene,
        sceneIdx,
        0,
        iy + ih / 2,
        Math.min(iw, ih) * 0.92,
        drawPhase,
        theme.accent,
        theme.soft
      );
      if (vt && drawPhase < 0.99) {
        penTip = [cardCx + vt[0], cardCy + vt[1]];
      }
      ctx.restore();
    }
  } else {
    // v38.0: Progressive offline semantic whiteboard vector sketch (zero empty number boxes ever!)
    ctx.save();
    rr(ctx, ix, iy, iw, ih, 8);
    ctx.clip();
    const vt = drawOfflineVectorSketch38(
      ctx,
      scene,
      sceneIdx,
      0,
      iy + ih / 2,
      Math.min(iw, ih) * 0.92,
      drawPhase,
      theme.accent,
      theme.soft
    );
    if (vt && drawPhase < 0.99) {
      penTip = [cardCx + vt[0], cardCy + vt[1]];
    }
    ctx.restore();
  }

  // Yellow masking tape strip on top center of Polaroid
  ctx.save();
  ctx.fillStyle = "rgba(250, 204, 21, 0.78)";
  ctx.translate(0, -cardH / 2 - 2);
  ctx.rotate(-cardTilt * 0.8);
  rr(ctx, -cardW * 0.19, -11, cardW * 0.38, 22, 3);
  ctx.fill();
  ctx.restore();

  // Yellow sticky-note caption below Polaroid
  const captionTxt =
    (scene.badgeText || "").trim() ||
    (scene.title || "").split(/\s+/).slice(0, 4).join(" ");
  if (captionTxt) {
    ctx.save();
    ctx.font = `900 ${Math.round(Math.min(w, h) * 0.025)}px Cairo, sans-serif`;
    const cw = Math.min(cardW * 1.05, ctx.measureText(captionTxt).width + 26);
    const ch = Math.round(Math.min(w, h) * 0.056);
    ctx.shadowColor = "rgba(15,23,42,0.14)";
    ctx.shadowBlur = 10;
    ctx.fillStyle = "#fef08a";
    rr(ctx, -cw / 2, cardH / 2 + 8, cw, ch, 8);
    ctx.fill();
    ctx.shadowColor = "transparent";
    ctx.fillStyle = "#0f172a";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(captionTxt, 0, cardH / 2 + 8 + ch / 2 + 1, cw - 14);
    ctx.restore();
  }

  ctx.restore();

  // v20.0: Quick subtle sparkle pop right when the Polaroid finishes drawing!
  if (p > drawFrac && p < drawFrac + 0.14) {
    const sp = (p - drawFrac) / 0.14;
    ctx.save();
    ctx.fillStyle = "#facc15";
    ctx.globalAlpha = Math.max(0, 1 - sp);
    for (let s = 0; s < 6; s++) {
      const ang = (Math.PI * 2 * s) / 6 + 0.3;
      const dist = cardW * (0.48 + sp * 0.22);
      const sx = cardCx + Math.cos(ang) * dist;
      const sy = cardCy + Math.sin(ang) * dist * 0.72;
      const sr = (1 - sp) * 6 + 2;
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // 4. Bold Highlighter Headline + Animated Checkbox Bullets!
  const textAreaX = isPortrait ? w / 2 : w * 0.68;
  const textMaxW = isPortrait ? w * 0.84 : w * 0.5;
  const headY = isPortrait ? h * 0.545 : h * 0.28;
  const titleFont = Math.round(Math.min(w, h) * 0.052);
  const headText = (scene.title || "").trim();

  ctx.save();
  ctx.font = `900 ${titleFont}px Cairo, sans-serif`;
  const hw = Math.min(textMaxW, ctx.measureText(headText).width + 28);
  const hlAlpha = Math.min(1, p * 4);

  // Yellow highlighter swipe behind headline
  ctx.fillStyle = "rgba(253, 224, 71, 0.58)";
  ctx.globalAlpha = hlAlpha;
  rr(ctx, textAreaX - hw / 2, headY - titleFont * 0.52, hw, titleFont * 1.08, 10);
  ctx.fill();
  ctx.globalAlpha = 1;

  // Accent underline under headline
  const ulP = easeOutCubic(Math.min(1, p / 0.28));
  ctx.fillStyle = theme.accent;
  rr(ctx, textAreaX - (hw * ulP) / 2, headY + titleFont * 0.58, hw * ulP, 5, 99);
  ctx.fill();

  ctx.fillStyle = ink;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(headText, textAreaX, headY, textMaxW);
  ctx.restore();

  // Animated Checkbox Bullets (up to 3 crisp lines!)
  const bullets = extractChecklistBullets(scene);
  const bulletFont = Math.round(Math.min(w, h) * 0.036);
  let by = headY + titleFont * 1.45;
  const rowGap = bulletFont * 1.72;
  const rightAnchor = isPortrait ? w * 0.88 : w * 0.92;

  for (let i = 0; i < bullets.length; i++) {
    const startB = 0.05 + i * 0.12;
    const bp = easeOutCubic(Math.max(0, Math.min(1, (p - startB) / 0.13)));
    if (bp > 0.02) {
      const boxSize = Math.round(bulletFont * 0.85);
      const bx = rightAnchor - boxSize;
      const slideOffset = (1 - bp) * 20;

      ctx.save();
      ctx.globalAlpha = bp;
      ctx.translate(slideOffset, 0);

      // Checkbox
      ctx.fillStyle = theme.accent;
      ctx.globalAlpha = bp * 0.18;
      rr(ctx, bx, by - boxSize / 2, boxSize, boxSize, 7);
      ctx.fill();
      ctx.globalAlpha = bp;
      ctx.strokeStyle = theme.accent;
      ctx.lineWidth = 2.5;
      rr(ctx, bx, by - boxSize / 2, boxSize, boxSize, 7);
      ctx.stroke();

      // Checkmark
      if (bp > 0.45) {
        ctx.beginPath();
        ctx.moveTo(bx + boxSize * 0.22, by + boxSize * 0.04);
        ctx.lineTo(bx + boxSize * 0.42, by + boxSize * 0.26);
        ctx.lineTo(bx + boxSize * 0.78, by - boxSize * 0.22);
        ctx.stroke();
      }

      // Bullet text (clean RTL right-aligned, zero overlap!)
      ctx.font = `800 ${bulletFont}px Cairo, sans-serif`;
      ctx.fillStyle = ink;
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      try {
        (ctx as unknown as { direction: string }).direction = "rtl";
      } catch {
        // ignore
      }
      ctx.fillText(bullets[i], bx - 14, by + 1, textMaxW - boxSize - 18);
      ctx.restore();

      if (bp > 0.08 && bp < 0.92 && !penTip) {
        penTip = [bx - 40 * bp, by + 4];
      }
    }
    by += rowGap;
  }

  // 5. Bottom Viral Mascot Presenter (left) & Circular Avatar Progress Ring (right)
  const mascotScale = isPortrait ? Math.min(w, h) / 560 : Math.min(w, h) / 680;
  const mascotY = h - Math.round(h * 0.195);
  drawMascotPresenter(
    ctx,
    isPortrait ? w * 0.19 : w * 0.1,
    mascotY,
    mascotScale,
    theme.accent,
    theme.bubble,
    p,
    activeMascot
  );

  const ringR = Math.round(Math.min(w, h) * 0.068);
  drawAvatarBadgeRing(
    ctx,
    isPortrait ? w * 0.85 : w * 0.92,
    h - Math.round(h * 0.185),
    ringR,
    theme.accent,
    p,
    project.logoDataUrl,
    sketchImgCache
  );

  // 6. Real Photorealistic Hand Cursor (active while tracing Polaroid or checking bullets!)
  if (penTip && p < 0.86 && project.handStyle !== "none") {
    drawHandUltra60(ctx, penTip[0], penTip[1], project.handStyle, theme.accent, Math.min(w, h), p);
  }

  // 7. Bottom Dark Rounded Karaoke Subtitle Pill (Reels/TikTok Captions!)
  const fullNarration = `${scene.title || ""} ${scene.subtitle || ""}`.trim();
  drawKaraokeSubtitlePill(ctx, w, h, fullNarration, p, theme.accent, activeCapStyle, activeCapSize, isDark);

  // 8. v26.0 Cinematic Scene Exit Transition (fade | slide | zoom)
  drawSceneExitTransition26(ctx, w, h, p, sceneDurSec, bg, theme.accent, activeTransition);
}
