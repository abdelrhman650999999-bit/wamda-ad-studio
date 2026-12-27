// V95: BEYOND CAPCUT & PREMIERE PRO — AI AUTO-DIRECTOR + BROADCAST GRAPHICS + BLUR-BG FRAME + LOWER-THIRD
// Pure Canvas2D • 60fps • ES5-Safe TypeScript • ZERO MUSIC

import type { CameraMotionKey, CaptionAnimKey, MontageVfxKey } from "./montageProFxV64";
import type { MontageLutKeyV69, MontageStickerKeyV69 } from "./montageMasterV69";
import type { SfxKindV70 } from "./montageSfxV70";
import type { VoiceFxPresetV93 } from "./audioStudioMasterV73";
import type { WaveformStyleV94 } from "./montageV94UltraEngine";

export type LayoutFxV95 = "normal" | "blurFrame" | "mirrorTwin" | "cinemaCard";

export const LAYOUT_FX_OPTIONS_V95: Array<{
  id: LayoutFxV95;
  ar: string;
  en: string;
  icon: string;
}> = [
  { id: "normal", ar: "ملء الشاشة", en: "Full Bleed", icon: "📱" },
  { id: "blurFrame", ar: "إطار عائم + خلفية Blur", en: "Blur-BG Pro Frame", icon: "🖼️" },
  { id: "mirrorTwin", ar: "انعكاس سينمائي مزدوج", en: "Mirror Twin FX", icon: "🪞" },
  { id: "cinemaCard", ar: "بطاقة سينما فخمة", en: "Cinema Floating Card", icon: "🎬" },
];

export interface AutoDirectorPresetV95 {
  id: string;
  badge: string;
  ar: string;
  en: string;
  lut: MontageLutKeyV69;
  vfx: MontageVfxKey;
  captionAnim: CaptionAnimKey;
  voiceFx: VoiceFxPresetV93;
  waveform: WaveformStyleV94;
  sticker: MontageStickerKeyV69;
  layoutFx: LayoutFxV95;
  cinemaBars: boolean;
  cameraCycle: CameraMotionKey[];
  transCycle: string[];
  sfxCycle: SfxKindV70[];
}

export const AI_DIRECTOR_PRESETS_V95: AutoDirectorPresetV95[] = [
  {
    id: "daheehMaster",
    badge: "🧠",
    ar: "مخرج الدحيح والوعي",
    en: "Daheeh AI Director",
    lut: "daheehWarm",
    vfx: "lensFlare",
    captionAnim: "fireHighlight",
    voiceFx: "crispViral",
    waveform: "goldWave",
    sticker: "mindBlown",
    layoutFx: "normal",
    cinemaBars: false,
    cameraCycle: ["zoomPunch", "kenBurnsPro", "shakeBeat", "zoomSpinIn"],
    transCycle: ["whip", "glitchCut", "burnWhite", "zoom"],
    sfxCycle: ["boom", "ding", "swooshFast", "pop"],
  },
  {
    id: "salesBeast",
    badge: "💰",
    ar: "مخرج الإعلانات والمبيعات",
    en: "Sales Ad Director",
    lut: "sunsetDrama",
    vfx: "fireEmbers",
    captionAnim: "goldStamp",
    voiceFx: "radioDeep",
    waveform: "neonBars",
    sticker: "offer50",
    layoutFx: "blurFrame",
    cinemaBars: false,
    cameraCycle: ["zoomPunch", "zoomOutPunch", "shakeBeat", "zoomIn"],
    transCycle: ["flash", "burnWhite", "whip", "splitCurtain"],
    sfxCycle: ["boom", "cashRegister", "swooshFast", "riser"],
  },
  {
    id: "quranEpic",
    badge: "🌙",
    ar: "مخرج القرآن والروحانيات",
    en: "Spiritual Cinema Director",
    lut: "emeraldQuran",
    vfx: "starfield",
    captionAnim: "cinematicReveal",
    voiceFx: "softHall",
    waveform: "goldWave",
    sticker: "quranVerse",
    layoutFx: "cinemaCard",
    cinemaBars: true,
    cameraCycle: ["zoomIn", "kenBurnsPro", "zoomOut", "panRight"],
    transCycle: ["dissolve", "lightLeak", "irisCircle", "dissolve"],
    sfxCycle: ["whoosh", "riser"],
  },
  {
    id: "breakingTrend",
    badge: "🚨",
    ar: "مخرج الأخبار والترند",
    en: "Breaking News Director",
    lut: "arcticBlue",
    vfx: "recCam",
    captionAnim: "glitchText",
    voiceFx: "crispViral",
    waveform: "minimalDots",
    sticker: "breakingNews",
    layoutFx: "normal",
    cinemaBars: false,
    cameraCycle: ["shakeBeat", "zoomPunch", "tiltDutch", "zoomOutPunch"],
    transCycle: ["glitchCut", "shutter", "splitCurtain", "whip"],
    sfxCycle: ["boom", "shutter", "glitch", "ding"],
  },
  {
    id: "hollywoodTrailer",
    badge: "🎬",
    ar: "مخرج تريلر هوليوود",
    en: "Hollywood Trailer Director",
    lut: "tealOrange",
    vfx: "cinemaBars",
    captionAnim: "neonFlicker",
    voiceFx: "cinemaEpic",
    waveform: "none",
    sticker: "watchEnd",
    layoutFx: "normal",
    cinemaBars: true,
    cameraCycle: ["kenBurnsPro", "handheld", "zoomSpinIn", "shakeBeat"],
    transCycle: ["burnWhite", "irisCircle", "splitCurtain", "flash"],
    sfxCycle: ["riser", "thunder", "boom", "heartbeat"],
  },
];

// Draw Broadcast Pro Layout FX (Blur-BG Floating Frame / Mirror Twin / Cinema Card)
export function applyLayoutFxV95(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  layoutFx: LayoutFxV95
) {
  if (layoutFx === "normal") return;
  try {
    // Snapshot current rendered frame onto offscreen canvas for compositing
    const snap = document.createElement("canvas");
    snap.width = W;
    snap.height = H;
    const sctx = snap.getContext("2d");
    if (!sctx) return;
    sctx.drawImage(ctx.canvas, 0, 0, W, H);

    ctx.save();
    if (layoutFx === "blurFrame" || layoutFx === "cinemaCard") {
      // Blurred dark background
      ctx.filter = "blur(18px) brightness(0.45)";
      ctx.drawImage(snap, -24, -24, W + 48, H + 48);
      ctx.filter = "none";

      // Crisp floating rounded foreground frame
      const insetX = Math.round(W * (layoutFx === "cinemaCard" ? 0.08 : 0.06));
      const insetY = Math.round(H * (layoutFx === "cinemaCard" ? 0.14 : 0.1));
      const fw = W - insetX * 2;
      const fh = H - insetY * 2;
      const rad = 28;

      ctx.shadowColor = "rgba(0,0,0,0.75)";
      ctx.shadowBlur = 32;
      ctx.beginPath();
      ctx.roundRect(insetX, insetY, fw, fh, rad);
      ctx.fillStyle = "#000";
      ctx.fill();

      ctx.shadowBlur = 0;
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(insetX, insetY, fw, fh, rad);
      ctx.clip();
      ctx.drawImage(snap, insetX, insetY, fw, fh);
      ctx.restore();

      ctx.strokeStyle = layoutFx === "cinemaCard" ? "#facc15" : "rgba(255,255,255,0.45)";
      ctx.lineWidth = layoutFx === "cinemaCard" ? 5 : 3;
      ctx.beginPath();
      ctx.roundRect(insetX, insetY, fw, fh, rad);
      ctx.stroke();
    } else if (layoutFx === "mirrorTwin") {
      // Left half normal, right half horizontally mirrored for hypnotic musicless visual impact
      ctx.drawImage(snap, 0, 0, W / 2, H, 0, 0, W / 2, H);
      ctx.translate(W, 0);
      ctx.scale(-1, 1);
      ctx.drawImage(snap, 0, 0, W / 2, H, 0, 0, W / 2, H);
    }
    ctx.restore();
  } catch {
    // ignore canvas security edge cases
  }
}

// Draw Live Broadcast Lower-Third Speaker Card + Scrolling Breaking News Ticker
export function drawBroadcastGraphicsV95(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  t: number,
  barOffset: number,
  speakerName: string,
  speakerRole: string,
  tickerText: string
) {
  // 1. Animated Broadcast Lower-Third (visible from 1.2s to 7.5s)
  if (speakerName.trim() && t >= 1.0 && t <= 7.5) {
    const enter = Math.min(1, (t - 1.0) / 0.35);
    const exit = t > 6.9 ? Math.max(0, 1 - (t - 6.9) / 0.6) : 1;
    const alpha = enter * exit;
    const slideX = (1 - enter) * 80;
    ctx.save();
    ctx.globalAlpha = alpha;
    const pad = Math.round(W * 0.05);
    const boxH = Math.round(Math.min(W, H) * 0.115);
    const boxW = Math.min(W * 0.78, Math.max(280, (speakerName.length + 6) * 24));
    const bx = W - pad - boxW + slideX;
    const by = H - barOffset - boxH - (tickerText.trim() ? 66 : 28);

    ctx.fillStyle = "rgba(6, 12, 28, 0.88)";
    ctx.beginPath();
    ctx.roundRect(bx, by, boxW, boxH, 14);
    ctx.fill();

    // Glowing right gold bar (RTL)
    ctx.fillStyle = "#facc15";
    ctx.fillRect(bx + boxW - 10, by + 8, 7, boxH - 16);

    ctx.textAlign = "right";
    ctx.direction = "rtl";
    ctx.fillStyle = "#ffffff";
    ctx.font = `900 ${Math.round(boxH * 0.36)}px "Cairo", sans-serif`;
    ctx.fillText(speakerName.trim().slice(0, 32), bx + boxW - 24, by + boxH * 0.42);

    if (speakerRole.trim()) {
      ctx.fillStyle = "#38bdf8";
      ctx.font = `700 ${Math.round(boxH * 0.25)}px "Cairo", sans-serif`;
      ctx.fillText(speakerRole.trim().slice(0, 42), bx + boxW - 24, by + boxH * 0.78);
    }
    ctx.restore();
  }

  // 2. Live Scrolling Broadcast News / Offer Ticker at Bottom
  if (tickerText.trim()) {
    ctx.save();
    const th = 44;
    const ty = H - barOffset - th;
    ctx.fillStyle = "rgba(10, 14, 30, 0.9)";
    ctx.fillRect(0, ty, W, th);

    // Top glowing accent line
    ctx.fillStyle = "#ef4444";
    ctx.fillRect(0, ty, W, 3);

    // Scrolling RTL text
    ctx.font = '800 22px "Cairo", sans-serif';
    const fullStr = `   ★   ${tickerText.trim()}   ★   ${tickerText.trim()}   ★   `;
    const tw = Math.max(W, ctx.measureText(fullStr).width);
    const scrollX = ((t * 115) % tw);
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(fullStr, scrollX - tw * 0.5, ty + th / 2 + 1);
    ctx.fillText(fullStr, scrollX + tw * 0.5, ty + th / 2 + 1);

    // Fixed Right Badge ("عاجل / ومضة")
    const bw = 112;
    ctx.fillStyle = "#dc2626";
    ctx.fillRect(W - bw, ty, bw, th);
    ctx.fillStyle = "#ffffff";
    ctx.font = '900 20px "Cairo", sans-serif';
    ctx.textAlign = "center";
    ctx.fillText("🔴 مباشر", W - bw / 2, ty + th / 2 + 1);
    ctx.restore();
  }
}
