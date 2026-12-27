// ============================================================================
// WAMDA AD STUDIO V97 — CINEMA MOTION GRAPHICS & VIRAL ENGINE PRO
// 10 Jaw-Dropping Live 60fps Modules (100% Client-Side, Mobile-First, ZERO MUSIC):
// 1. Before/After Wipe & Split-Screen (topBottom / leftRight / beforeAfterWipe)
// 2. Animated Arabic WhatsApp / Chat Popups
// 3. Animated Stats Counter & Live Urgency Countdown Timer
// 4. Price-Slash Ad Badge & 5-Star Rating Card
// 5. TikTok / Reels Safe-Zone Overlay Guide (Preview-Only, Never Exported)
// 6. Original vs Graded Split Compare Mode (+ 1-Tap HD Cover PNG Export)
// 7. Live Viral Social-Proof Notification Banner (FOMO Alert)
// 8. Luxury 3D Frosted Quote / Wisdom / Quranic Verse Card
// 9. Animated On-Screen Poll / Quiz Card with Live Filling Bars
// 10. Auto-Advancing Documentary Chapter Progress Pills
// ============================================================================

export type SplitScreenModeV97 =
  | "none"
  | "beforeAfterWipe"
  | "topBottom"
  | "leftRight";

export const SPLIT_SCREEN_OPTIONS_V97: Array<{
  id: SplitScreenModeV97;
  icon: string;
  ar: string;
  en: string;
}> = [
  { id: "none", icon: "⬜", ar: "عادي", en: "Normal" },
  { id: "beforeAfterWipe", icon: "✨", ar: "ستارة قبل/بعد", en: "Before/After Wipe" },
  { id: "topBottom", icon: "⬆️⬇️", ar: "فوق وتحت", en: "Top / Bottom" },
  { id: "leftRight", icon: "⬅️➡️", ar: "يمين وشمال", en: "Side by Side" },
];

export interface ChatPopupConfigV97 {
  enabled: boolean;
  senderName: string;
  incomingMsg: string;
  replyMsg: string;
}

export const DEFAULT_CHAT_V97: ChatPopupConfigV97 = {
  enabled: false,
  senderName: "عميل ومضة",
  incomingMsg: "بجد النتيجة طلعت تحفة في أقل من دقيقة! 😍",
  replyMsg: "ألف مبروك! والخصم لسه شغال دلوقتي 🔥",
};

export type CounterModeV97 = "none" | "stats" | "countdown";

export interface CounterConfigV97 {
  mode: CounterModeV97;
  targetNumber: number;
  suffix: string;
  label: string;
  countdownStartSec: number;
}

export const DEFAULT_COUNTER_V97: CounterConfigV97 = {
  mode: "none",
  targetNumber: 50000,
  suffix: "+",
  label: "عميل سعيد",
  countdownStartSec: 59,
};

export type PromoBadgeModeV97 = "none" | "priceSlash" | "ratingStars";

export interface PromoBadgeConfigV97 {
  mode: PromoBadgeModeV97;
  oldPrice: string;
  newPrice: string;
  discountTag: string;
  ratingText: string;
}

export const DEFAULT_PROMO_V97: PromoBadgeConfigV97 = {
  mode: "none",
  oldPrice: "500 ج",
  newPrice: "299 ج",
  discountTag: "خصم 40%",
  ratingText: "تقييم 4.9/5 من العملاء",
};

export interface SocialAlertConfigV97 {
  enabled: boolean;
  title: string;
  subtitle: string;
}

export const DEFAULT_SOCIAL_ALERT_V97: SocialAlertConfigV97 = {
  enabled: false,
  title: "🔥 طلب جديد الآن — القاهرة",
  subtitle: "128 شخص يشاهدون هذا العرض حالياً",
};

export interface QuoteCardConfigV97 {
  enabled: boolean;
  text: string;
  author: string;
}

export const DEFAULT_QUOTE_V97: QuoteCardConfigV97 = {
  enabled: false,
  text: "النجاح يبدأ بخطوة واحدة جريئة اليوم",
  author: "ومضة وعي",
};

export interface PollCardConfigV97 {
  enabled: boolean;
  question: string;
  optionA: string;
  optionB: string;
  percentA: number;
}

export const DEFAULT_POLL_V97: PollCardConfigV97 = {
  enabled: false,
  question: "أي تصميم يعجبك أكتر؟",
  optionA: "الأول 🔥",
  optionB: "الثاني ✨",
  percentA: 78,
};

export interface ChaptersConfigV97 {
  enabled: boolean;
  titles: string; // comma-separated, e.g. "المقدمة, السر الحقيقي, النتيجة"
}

export const DEFAULT_CHAPTERS_V97: ChaptersConfigV97 = {
  enabled: false,
  titles: "المقدمة, السر الحقيقي, النتيجة النهائية",
};

export interface MotionGraphicsBundleV97 {
  splitMode: SplitScreenModeV97;
  compareOriginal: boolean;
  safeZone: boolean;
  chat: ChatPopupConfigV97;
  counter: CounterConfigV97;
  promo: PromoBadgeConfigV97;
  socialAlert: SocialAlertConfigV97;
  quote: QuoteCardConfigV97;
  poll: PollCardConfigV97;
  chapters: ChaptersConfigV97;
}

export const DEFAULT_V97_BUNDLE: MotionGraphicsBundleV97 = {
  splitMode: "none",
  compareOriginal: false,
  safeZone: false,
  chat: DEFAULT_CHAT_V97,
  counter: DEFAULT_COUNTER_V97,
  promo: DEFAULT_PROMO_V97,
  socialAlert: DEFAULT_SOCIAL_ALERT_V97,
  quote: DEFAULT_QUOTE_V97,
  poll: DEFAULT_POLL_V97,
  chapters: DEFAULT_CHAPTERS_V97,
};

// Reusable offscreen buffer for Before/After & Compare-Original wipe
let rawCompareBufferV97: HTMLCanvasElement | null = null;

export function captureRawSnapshotV97(
  sourceCanvas: HTMLCanvasElement,
  W: number,
  H: number
): HTMLCanvasElement | null {
  if (typeof document === "undefined") return null;
  if (!rawCompareBufferV97) rawCompareBufferV97 = document.createElement("canvas");
  if (rawCompareBufferV97.width !== W || rawCompareBufferV97.height !== H) {
    rawCompareBufferV97.width = W;
    rawCompareBufferV97.height = H;
  }
  const rctx = rawCompareBufferV97.getContext("2d");
  if (!rctx) return null;
  rctx.clearRect(0, 0, W, H);
  rctx.drawImage(sourceCanvas, 0, 0, W, H);
  return rawCompareBufferV97;
}

/**
 * Draws the animated Before/After Wipe or Original-vs-Graded Compare Split
 */
export function drawBeforeAfterWipeOverlayV97(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  t: number,
  mode: SplitScreenModeV97,
  compareOriginal: boolean
) {
  if (!rawCompareBufferV97) return;
  if (mode !== "beforeAfterWipe" && !compareOriginal) return;

  const splitX = compareOriginal
    ? Math.round(W * 0.5)
    : Math.round(W * (0.5 + Math.sin(t * 1.4) * 0.36));

  ctx.save();
  // Left side shows RAW ungraded video
  ctx.beginPath();
  ctx.rect(0, 0, splitX, H);
  ctx.clip();
  ctx.drawImage(rawCompareBufferV97, 0, 0, W, H);
  ctx.restore();

  // Glowing golden divider line + handle
  ctx.save();
  ctx.strokeStyle = "#facc15";
  ctx.lineWidth = Math.max(3, Math.round(W * 0.006));
  ctx.shadowColor = "rgba(0,0,0,0.85)";
  ctx.shadowBlur = 10;
  ctx.beginPath();
  ctx.moveTo(splitX, 0);
  ctx.lineTo(splitX, H);
  ctx.stroke();

  // Center circular handle
  const r = Math.round(Math.min(W, H) * 0.036);
  ctx.fillStyle = "#facc15";
  ctx.beginPath();
  ctx.arc(splitX, H * 0.5, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#09090b";
  ctx.font = `900 ${Math.round(r * 1.05)}px "Cairo", sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("⇆", splitX, H * 0.5 + 1);

  // Badges: قبل (left) / بعد (right)
  const fs = Math.round(Math.min(W, H) * 0.032);
  ctx.font = `900 ${fs}px "Cairo", sans-serif`;
  const drawPill = (txt: string, cx: number, bg: string, fg: string) => {
    const tw = ctx.measureText(txt).width + 24;
    const th = fs + 12;
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.roundRect(cx - tw / 2, H * 0.14 - th / 2, tw, th, 999);
    ctx.fill();
    ctx.fillStyle = fg;
    ctx.fillText(txt, cx, H * 0.14 + 1);
  };
  if (splitX > W * 0.18) drawPill("قبل (الأصل)", Math.max(60, splitX * 0.5), "rgba(15,23,42,0.85)", "#e2e8f0");
  if (splitX < W * 0.82) drawPill("بعد ومضة ✨", Math.min(W - 60, splitX + (W - splitX) * 0.5), "rgba(250,204,21,0.94)", "#09090b");
  ctx.restore();
}

/**
 * Draws Dual-Clip Split Screen (Top/Bottom or Left/Right) using two media elements
 */
export function drawDualSplitScreenV97(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  mode: SplitScreenModeV97,
  mediaA: HTMLVideoElement | HTMLImageElement | undefined,
  mediaB: HTMLVideoElement | HTMLImageElement | undefined
): boolean {
  if (mode !== "topBottom" && mode !== "leftRight") return false;
  if (!mediaA) return false;
  const second = mediaB || mediaA;

  const drawFitted = (
    m: HTMLVideoElement | HTMLImageElement,
    rx: number,
    ry: number,
    rw: number,
    rh: number
  ) => {
    const mw = "videoWidth" in m ? m.videoWidth : m.naturalWidth;
    const mh = "videoHeight" in m ? m.videoHeight : m.naturalHeight;
    if (!mw || !mh) return;
    ctx.save();
    ctx.beginPath();
    ctx.rect(rx, ry, rw, rh);
    ctx.clip();
    const sc = Math.max(rw / mw, rh / mh);
    const dw = mw * sc;
    const dh = mh * sc;
    ctx.drawImage(m, rx + (rw - dw) / 2, ry + (rh - dh) / 2, dw, dh);
    ctx.restore();
  };

  if (mode === "topBottom") {
    drawFitted(mediaA, 0, 0, W, H / 2);
    drawFitted(second, 0, H / 2, W, H / 2);
    ctx.save();
    ctx.strokeStyle = "#facc15";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, H / 2);
    ctx.lineTo(W, H / 2);
    ctx.stroke();
    ctx.restore();
  } else {
    drawFitted(mediaA, 0, 0, W / 2, H);
    drawFitted(second, W / 2, 0, W / 2, H);
    ctx.save();
    ctx.strokeStyle = "#facc15";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(W / 2, 0);
    ctx.lineTo(W / 2, H);
    ctx.stroke();
    ctx.restore();
  }
  return true;
}

function easeOutBack(x: number): number {
  const t = Math.max(0, Math.min(1, x));
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

/**
 * Renders all active V97 Motion Graphics Layers (Chat, Counter, Price/Stars,
 * Social Proof Alert, Quote Card, Poll Card, Chapter Pills, and Preview-Only Safe-Zone)
 */
export function drawMotionGraphicsV97(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  t: number,
  totalDur: number,
  barOffset: number,
  cfg: MotionGraphicsBundleV97,
  isExportPass: boolean
) {
  const unit = Math.min(W, H);

  // 1) Documentary Chapter Progress Pills (top bar)
  if (cfg.chapters.enabled && cfg.chapters.titles.trim()) {
    const list = cfg.chapters.titles
      .split(/[,،\n]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (list.length > 0) {
      const p = totalDur > 0 ? Math.max(0, Math.min(0.999, t / totalDur)) : 0;
      const idx = Math.floor(p * list.length);
      const label = `الفصل ${idx + 1}/${list.length} • ${list[idx]}`;
      ctx.save();
      const fs = Math.round(unit * 0.029);
      ctx.font = `900 ${fs}px "Cairo", sans-serif`;
      const tw = ctx.measureText(label).width + 28;
      const th = fs + 14;
      const x = W / 2 - tw / 2;
      const y = barOffset + unit * 0.055;
      ctx.fillStyle = "rgba(9, 13, 24, 0.82)";
      ctx.strokeStyle = "rgba(250, 204, 21, 0.7)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(x, y, tw, th, 999);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#fde047";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(label, W / 2, y + th / 2 + 1);
      ctx.restore();
    }
  }

  // 2) Live Viral Social-Proof Notification Banner (slides down smoothly from top)
  if (cfg.socialAlert.enabled && (cfg.socialAlert.title.trim() || cfg.socialAlert.subtitle.trim())) {
    const cycle = t % 7.5;
    if (cycle >= 0.4 && cycle <= 5.4) {
      const enter = Math.min(1, (cycle - 0.4) / 0.45);
      const exit = cycle > 4.9 ? Math.max(0, (5.4 - cycle) / 0.5) : 1;
      const anim = easeOutBack(enter) * exit;
      const cardW = Math.min(W * 0.86, unit * 0.86);
      const cardH = Math.round(unit * 0.12);
      const x = (W - cardW) / 2;
      const y = barOffset + unit * 0.11 - (1 - anim) * 80;

      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, exit));
      ctx.shadowColor = "rgba(0,0,0,0.6)";
      ctx.shadowBlur = 18;
      ctx.fillStyle = "rgba(15, 23, 42, 0.9)";
      ctx.strokeStyle = "rgba(56, 189, 248, 0.7)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(x, y, cardW, cardH, 18);
      ctx.fill();
      ctx.stroke();

      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      const fs1 = Math.round(unit * 0.032);
      const fs2 = Math.round(unit * 0.025);
      ctx.font = `900 ${fs1}px "Cairo", sans-serif`;
      ctx.fillStyle = "#ffffff";
      ctx.fillText(cfg.socialAlert.title.trim().slice(0, 36), x + cardW - 18, y + cardH * 0.36);
      ctx.font = `700 ${fs2}px "Cairo", sans-serif`;
      ctx.fillStyle = "#7dd3fc";
      ctx.fillText(cfg.socialAlert.subtitle.trim().slice(0, 44), x + cardW - 18, y + cardH * 0.72);
      ctx.restore();
    }
  }

  // 3) Animated Arabic WhatsApp / Chat Popups
  if (cfg.chat.enabled) {
    const padX = W * 0.06;
    const maxBubbleW = W * 0.74;
    const fs = Math.round(unit * 0.031);
    const baseY = H * 0.34;

    const drawBubble = (
      msg: string,
      isOutgoing: boolean,
      yPos: number,
      appearAt: number
    ) => {
      if (!msg.trim() || t < appearAt) return;
      const sc = easeOutBack(Math.min(1, (t - appearAt) / 0.38));
      ctx.save();
      ctx.font = `800 ${fs}px "Cairo", sans-serif`;
      const txt = msg.trim().slice(0, 48);
      const tw = Math.min(maxBubbleW, ctx.measureText(txt).width + 44);
      const bh = fs * 2.15;
      const bx = isOutgoing ? W - padX - tw : padX;

      ctx.translate(bx + tw / 2, yPos + bh / 2);
      ctx.scale(sc, sc);
      ctx.shadowColor = "rgba(0,0,0,0.55)";
      ctx.shadowBlur = 14;
      ctx.fillStyle = isOutgoing ? "#059669" : "rgba(15, 23, 42, 0.94)";
      ctx.strokeStyle = isOutgoing ? "#34d399" : "rgba(255,255,255,0.22)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-tw / 2, -bh / 2, tw, bh, 18);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#ffffff";
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      ctx.fillText(txt, tw / 2 - 16, -2);

      // Sender tag or blue ticks
      ctx.font = `700 ${Math.round(fs * 0.62)}px "Cairo", sans-serif`;
      ctx.fillStyle = isOutgoing ? "#a7f3d0" : "#94a3b8";
      ctx.textAlign = "left";
      ctx.fillText(isOutgoing ? "✓✓ الآن" : cfg.chat.senderName || "عميل", -tw / 2 + 14, bh / 2 - 11);
      ctx.restore();
    };

    drawBubble(cfg.chat.incomingMsg, false, baseY, 0.4);
    drawBubble(cfg.chat.replyMsg, true, baseY + fs * 2.55, 1.5);
  }

  // 4) Animated Stats Counter & Live Urgency Countdown Timer
  if (cfg.counter.mode !== "none") {
    ctx.save();
    const boxW = Math.round(unit * 0.56);
    const boxH = Math.round(unit * 0.18);
    const x = W / 2 - boxW / 2;
    const y = H * 0.21;

    ctx.shadowColor = "rgba(0,0,0,0.7)";
    ctx.shadowBlur = 20;
    ctx.fillStyle = cfg.counter.mode === "countdown" ? "rgba(127, 29, 29, 0.9)" : "rgba(15, 23, 42, 0.9)";
    ctx.strokeStyle = cfg.counter.mode === "countdown" ? "#fb7185" : "#facc15";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(x, y, boxW, boxH, 20);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const bigFs = Math.round(unit * 0.068);
    const smallFs = Math.round(unit * 0.03);

    if (cfg.counter.mode === "stats") {
      const prog = Math.min(1, t / 2.2);
      const eased = 1 - Math.pow(1 - prog, 3);
      const currentVal = Math.round(cfg.counter.targetNumber * eased);
      ctx.font = `900 ${bigFs}px "Cairo", "Inter", sans-serif`;
      ctx.fillStyle = "#fde047";
      ctx.fillText(`${currentVal.toLocaleString("en-US")}${cfg.counter.suffix || ""}`, W / 2, y + boxH * 0.42);
      ctx.font = `800 ${smallFs}px "Cairo", sans-serif`;
      ctx.fillStyle = "#f8fafc";
      ctx.fillText(cfg.counter.label || "عميل سعيد", W / 2, y + boxH * 0.78);
    } else {
      const rem = Math.max(0, Math.ceil(cfg.counter.countdownStartSec - t));
      const mm = String(Math.floor(rem / 60)).padStart(2, "0");
      const ss = String(rem % 60).padStart(2, "0");
      const pulse = 1 + Math.sin(t * 8) * 0.04;
      ctx.translate(W / 2, y + boxH * 0.42);
      ctx.scale(pulse, pulse);
      ctx.font = `900 ${bigFs}px "Cairo", monospace`;
      ctx.fillStyle = "#ffffff";
      ctx.fillText(`⏳ ${mm}:${ss}`, 0, 0);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.font = `800 ${smallFs}px "Cairo", sans-serif`;
      ctx.fillStyle = "#fecdd3";
      ctx.fillText(cfg.counter.label || "ينتهي العرض الخاص خلال", W / 2, y + boxH * 0.78);
    }
    ctx.restore();
  }

  // 5) Price-Slash Ad Badge & 5-Star Rating Card
  if (cfg.promo.mode !== "none") {
    ctx.save();
    const bw = Math.round(unit * 0.56);
    const bh = Math.round(unit * 0.17);
    const x = W - bw - W * 0.05;
    const y = H * 0.54;
    const pop = easeOutBack(Math.min(1, Math.max(0, (t - 0.3) / 0.45)));

    ctx.translate(x + bw / 2, y + bh / 2);
    ctx.scale(pop, pop);
    ctx.shadowColor = "rgba(0,0,0,0.75)";
    ctx.shadowBlur = 18;
    ctx.fillStyle = "rgba(9, 13, 24, 0.93)";
    ctx.strokeStyle = "#facc15";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(-bw / 2, -bh / 2, bw, bh, 18);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    if (cfg.promo.mode === "priceSlash") {
      // Discount pill on top
      const dFs = Math.round(unit * 0.026);
      ctx.font = `900 ${dFs}px "Cairo", sans-serif`;
      ctx.fillStyle = "#e11d48";
      ctx.beginPath();
      ctx.roundRect(-bw * 0.32, -bh / 2 - dFs * 0.75, bw * 0.64, dFs * 1.5, 999);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.fillText(cfg.promo.discountTag || "عرض خاص", 0, -bh / 2 + 1);

      // Old price with animated red slash
      const oldFs = Math.round(unit * 0.036);
      ctx.font = `800 ${oldFs}px "Cairo", sans-serif`;
      ctx.fillStyle = "#94a3b8";
      const oldTxt = cfg.promo.oldPrice || "500 ج";
      ctx.fillText(oldTxt, -bw * 0.22, 6);
      const oldW = ctx.measureText(oldTxt).width;
      const slashP = Math.min(1, Math.max(0, (t - 0.7) / 0.35));
      ctx.strokeStyle = "#f43f5e";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-bw * 0.22 - oldW / 2 - 4, 14);
      ctx.lineTo(-bw * 0.22 - oldW / 2 - 4 + (oldW + 8) * slashP, -6);
      ctx.stroke();

      // New glowing golden price
      const newFs = Math.round(unit * 0.052);
      ctx.font = `900 ${newFs}px "Cairo", sans-serif`;
      ctx.fillStyle = "#fde047";
      ctx.fillText(cfg.promo.newPrice || "299 ج", bw * 0.2, 6);
    } else {
      // 5-Star Rating popping in sequentially
      const starFs = Math.round(unit * 0.044);
      ctx.font = `900 ${starFs}px sans-serif`;
      const starsShown = Math.min(5, Math.max(1, Math.floor((t + 0.3) * 3)));
      const starsStr = "⭐".repeat(starsShown);
      ctx.fillText(starsStr, 0, -bh * 0.16);
      const rFs = Math.round(unit * 0.028);
      ctx.font = `900 ${rFs}px "Cairo", sans-serif`;
      ctx.fillStyle = "#fde047";
      ctx.fillText(cfg.promo.ratingText || "تقييم 4.9/5", 0, bh * 0.24);
    }
    ctx.restore();
  }

  // 6) Luxury 3D Frosted Quote / Wisdom / Quranic Verse Card
  if (cfg.quote.enabled && cfg.quote.text.trim()) {
    const floatY = Math.sin(t * 2.2) * 5;
    const cw = W * 0.84;
    const ch = Math.round(unit * 0.22);
    const x = (W - cw) / 2;
    const y = H * 0.39 + floatY;

    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,0.7)";
    ctx.shadowBlur = 24;
    ctx.fillStyle = "rgba(15, 23, 42, 0.78)";
    ctx.strokeStyle = "rgba(250, 204, 21, 0.75)";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(x, y, cw, ch, 22);
    ctx.fill();
    ctx.stroke();

    // Ornamental golden corner brackets
    const bLen = 18;
    ctx.strokeStyle = "#fde047";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x + 12, y + 12 + bLen); ctx.lineTo(x + 12, y + 12); ctx.lineTo(x + 12 + bLen, y + 12);
    ctx.moveTo(x + cw - 12 - bLen, y + ch - 12); ctx.lineTo(x + cw - 12, y + ch - 12); ctx.lineTo(x + cw - 12, y + ch - 12 - bLen);
    ctx.stroke();

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const qFs = Math.round(unit * 0.036);
    ctx.font = `900 ${qFs}px "Cairo", sans-serif`;
    ctx.fillStyle = "#ffffff";
    ctx.fillText(`« ${cfg.quote.text.trim().slice(0, 48)} »`, W / 2, y + ch * 0.44);

    if (cfg.quote.author.trim()) {
      ctx.font = `700 ${Math.round(unit * 0.025)}px "Cairo", sans-serif`;
      ctx.fillStyle = "#fde047";
      ctx.fillText(`— ${cfg.quote.author.trim().slice(0, 30)}`, W / 2, y + ch * 0.78);
    }
    ctx.restore();
  }

  // 7) Interactive On-Screen Poll / Quiz Card with Live Filling Bars
  if (cfg.poll.enabled && cfg.poll.question.trim()) {
    const cw = Math.round(unit * 0.74);
    const ch = Math.round(unit * 0.25);
    const x = (W - cw) / 2;
    const y = H * 0.44;
    const fillP = Math.min(1, Math.max(0, (t - 0.5) / 1.4));
    const pA = Math.max(5, Math.min(95, cfg.poll.percentA || 75));
    const pB = 100 - pA;

    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,0.75)";
    ctx.shadowBlur = 22;
    ctx.fillStyle = "rgba(15, 23, 42, 0.92)";
    ctx.strokeStyle = "rgba(168, 85, 247, 0.8)";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(x, y, cw, ch, 20);
    ctx.fill();
    ctx.stroke();

    const qFs = Math.round(unit * 0.032);
    ctx.font = `900 ${qFs}px "Cairo", sans-serif`;
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(cfg.poll.question.trim().slice(0, 36), W / 2, y + ch * 0.22);

    const drawBar = (label: string, pct: number, by: number, col: string) => {
      const bw = cw - 32;
      const bh = ch * 0.24;
      const bx = x + 16;
      ctx.fillStyle = "rgba(255,255,255,0.1)";
      ctx.beginPath();
      ctx.roundRect(bx, by, bw, bh, 12);
      ctx.fill();
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.roundRect(bx, by, Math.max(18, bw * ((pct / 100) * fillP)), bh, 12);
      ctx.fill();

      ctx.font = `800 ${Math.round(unit * 0.026)}px "Cairo", sans-serif`;
      ctx.fillStyle = "#ffffff";
      ctx.textAlign = "right";
      ctx.fillText(label.slice(0, 22), bx + bw - 12, by + bh / 2 + 1);
      ctx.textAlign = "left";
      ctx.fillText(`${Math.round(pct * fillP)}%`, bx + 12, by + bh / 2 + 1);
    };

    drawBar(cfg.poll.optionA || "الخيار الأول", pA, y + ch * 0.4, "rgba(250, 204, 21, 0.88)");
    drawBar(cfg.poll.optionB || "الخيار الثاني", pB, y + ch * 0.69, "rgba(56, 189, 248, 0.85)");
    ctx.restore();
  }

  // 8) TikTok / Reels Safe-Zone Overlay Guide (PREVIEW ONLY — NEVER DRAWN IN EXPORT!)
  if (cfg.safeZone && !isExportPass) {
    ctx.save();
    // Right action column (Like, Comment, Bookmark, Share)
    const rightColW = W * 0.16;
    const bottomAreaH = H * 0.22;
    const topAreaH = H * 0.11;

    ctx.fillStyle = "rgba(244, 63, 94, 0.18)";
    ctx.fillRect(0, 0, W, topAreaH);
    ctx.fillRect(0, H - bottomAreaH, W, bottomAreaH);
    ctx.fillRect(W - rightColW, H * 0.42, rightColW, H - bottomAreaH - H * 0.42);

    ctx.setLineDash([8, 6]);
    ctx.strokeStyle = "rgba(251, 113, 133, 0.85)";
    ctx.lineWidth = 2;
    ctx.strokeRect(W * 0.04, topAreaH, W - rightColW - W * 0.04, H - topAreaH - bottomAreaH);
    ctx.setLineDash([]);

    // Helpful icon markers on right side
    ctx.font = `700 ${Math.round(unit * 0.032)}px "Cairo", sans-serif`;
    ctx.fillStyle = "rgba(255,255,255,0.75)";
    ctx.textAlign = "center";
    const ix = W - rightColW / 2;
    ["❤️", "💬", "🔖", "↗️"].forEach((ic, idx) => {
      ctx.fillText(ic, ix, H * (0.49 + idx * 0.075));
    });
    ctx.font = `900 ${Math.round(unit * 0.024)}px "Cairo", sans-serif`;
    ctx.fillStyle = "#fda4af";
    ctx.fillText("منطقة أزرار تيك توك/ريلز (مخفية عند التصدير)", W / 2, H - bottomAreaH / 2);
    ctx.restore();
  }
}
