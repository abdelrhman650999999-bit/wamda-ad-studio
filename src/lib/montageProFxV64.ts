// ============================================================================
// WAMDA STUDIO V64 — WORLD-CLASS CAPCUT / PREMIERE PRO MONTAGE ENGINE FX
// • 8 Cinema Camera Motions (Zoom In, Zoom Out, Beat Punch, Handheld, Pan)
// • 6 Kinetic Typography Animations (Karaoke Word-by-Word, Typewriter, Bounce)
// • 7 Viral Caption Styles (Hormozi, Gold, Neon, Lower3rd, Glass, Fire, Cinema)
// • 6 Live Pro Cinema VFX Overlays (Gold Dust, Film Grain, Light Leaks, VHS)
// 100% ES5-Safe TypeScript • Zero new npm packages
// ============================================================================

export type CameraMotionKey =
  | "zoomIn"
  | "zoomOut"
  | "zoomPunch"
  | "zoomOutPunch"
  | "panLeft"
  | "panRight"
  | "handheld"
  | "shakeBeat"
  | "tiltDutch"
  | "zoomSpinIn"
  | "kenBurnsPro"
  | "none";

export type CaptionAnimKey =
  | "karaoke"
  | "typewriter"
  | "bouncePop"
  | "slideUp"
  | "zoomBurst"
  | "glowWave"
  | "glitchText"
  | "neonFlicker"
  | "goldStamp"
  | "waveDance"
  | "cinematicReveal"
  | "fireHighlight";

export type MontageVfxKey =
  | "none"
  | "goldDust"
  | "filmGrain"
  | "lightLeaks"
  | "pulseBorder"
  | "vhsRetro"
  | "rgbSplit"
  | "neonRain"
  | "fireEmbers"
  | "snowMagic"
  | "lensFlare"
  | "cinemaBars"
  | "recCam"
  | "starfield"
  | "speedLines"
  | "spotlight";

export const CAMERA_MOTION_OPTIONS: Array<{
  id: CameraMotionKey;
  ar: string;
  en: string;
  icon: string;
}> = [
  { id: "zoomIn", ar: "زووم إن ناعم", en: "Zoom In", icon: "🔍" },
  { id: "zoomOut", ar: "زووم آوت سينمائي", en: "Zoom Out", icon: "🔎" },
  { id: "zoomPunch", ar: "زووم بانش خاطف", en: "Beat Punch In", icon: "💥" },
  { id: "zoomOutPunch", ar: "زووم آوت خاطف", en: "Drop Zoom Out", icon: "🚀" },
  { id: "panLeft", ar: "تحريك يسار + زووم", en: "Dolly Left", icon: "⬅️" },
  { id: "panRight", ar: "تحريك يمين + زووم", en: "Dolly Right", icon: "➡️" },
  { id: "handheld", ar: "كاميرا سينما حية", en: "Handheld Live", icon: "📹" },
  { id: "shakeBeat", ar: "اهتزاز صدمة درامي", en: "Impact Shake", icon: "💥" },
  { id: "tiltDutch", ar: "إمالة سينمائية Dutch", en: "Dutch Tilt", icon: "📐" },
  { id: "zoomSpinIn", ar: "زووم + دوران ناعم", en: "Swirl Zoom", icon: "🌀" },
  { id: "kenBurnsPro", ar: "كين بيرنز قطري PRO", en: "Ken Burns PRO", icon: "🎞️" },
  { id: "none", ar: "ثابت", en: "Static", icon: "⏹️" },
];

export const CAPTION_ANIM_OPTIONS: Array<{
  id: CaptionAnimKey;
  ar: string;
  en: string;
  icon: string;
}> = [
  { id: "karaoke", ar: "كاريوكي كلمة بكلمة", en: "Karaoke Pop", icon: "🎤" },
  { id: "typewriter", ar: "آلة كاتبة", en: "Typewriter", icon: "⌨️" },
  { id: "bouncePop", ar: "قفزة مرنة", en: "Elastic Pop", icon: "💥" },
  { id: "slideUp", ar: "انزلاق للأعلى", en: "Slide Up", icon: "⬆️" },
  { id: "zoomBurst", ar: "انفجار زووم", en: "Zoom Burst", icon: "🔍" },
  { id: "glowWave", ar: "وميض متوهج", en: "Glow Sweep", icon: "✨" },
  { id: "glitchText", ar: "جليتش RGB خارق", en: "Glitch RGB", icon: "⚡" },
  { id: "neonFlicker", ar: "نيون مضيء نابض", en: "Neon Flicker", icon: "💠" },
  { id: "goldStamp", ar: "ختم سينمائي ضارب", en: "Cinema Slam", icon: "🔨" },
  { id: "waveDance", ar: "موجة كلمات متحركة", en: "Wave Dance", icon: "🌊" },
  { id: "cinematicReveal", ar: "انكشاف سينمائي", en: "Cinema Reveal", icon: "🎬" },
  { id: "fireHighlight", ar: "توهج ناري للكلمة", en: "Fire Word Pop", icon: "🔥" },
];

export const MONTAGE_VFX_OPTIONS: Array<{
  id: MontageVfxKey;
  ar: string;
  en: string;
  icon: string;
}> = [
  { id: "none", ar: "بدون مؤثر", en: "Clean", icon: "⚪" },
  { id: "goldDust", ar: "غبار ذهبي سينمائي", en: "Gold Bokeh", icon: "✨" },
  { id: "lightLeaks", ar: "وميض عدسة دافئ", en: "Light Leaks", icon: "🌅" },
  { id: "filmGrain", ar: "فيلم 35mm أصلي", en: "35mm Grain", icon: "🎞️" },
  { id: "pulseBorder", ar: "إطار نيون متوهج", en: "Neon Frame", icon: "⚡" },
  { id: "vhsRetro", ar: "ريترو VHS", en: "Retro VHS", icon: "📼" },
  { id: "rgbSplit", ar: "تشويش RGB سينمائي", en: "RGB Glitch", icon: "🌈" },
  { id: "neonRain", ar: "مطر نيون سايبر", en: "Neon Rain", icon: "🌧️" },
  { id: "fireEmbers", ar: "شرر نار متصاعد", en: "Fire Embers", icon: "🔥" },
  { id: "snowMagic", ar: "ثلج سينمائي ناعم", en: "Magic Snow", icon: "❄️" },
  { id: "lensFlare", ar: "توهج عدسة هوليوود", en: "Anamorphic Flare", icon: "🌟" },
  { id: "cinemaBars", ar: "أشرطة سينما 21:9", en: "Cinema 21:9", icon: "🎬" },
  { id: "recCam", ar: "كاميرا تصوير 4K REC", en: "4K REC HUD", icon: "🔴" },
  { id: "starfield", ar: "نجوم ومجرة حية", en: "Galaxy Stars", icon: "🌌" },
  { id: "speedLines", ar: "خطوط سرعة أنمي", en: "Speed Lines", icon: "💨" },
  { id: "spotlight", ar: "كشاف مسرحي متحرك", en: "Stage Spotlight", icon: "🔦" },
];

export function easeInOutCubic(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

export function easeOutBack(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(c - 1, 3) + c1 * Math.pow(c - 1, 2);
}

export function computeCameraMotionTransform(
  motion: CameraMotionKey | undefined,
  localP: number,
  W: number,
  H: number
): { scale: number; tx: number; ty: number; rotRad: number } {
  const p = Math.max(0, Math.min(1, localP));
  const eased = easeInOutCubic(p);

  if (!motion || motion === "none") {
    return { scale: 1, tx: 0, ty: 0, rotRad: 0 };
  }
  if (motion === "zoomIn") {
    return { scale: 1.0 + 0.24 * eased, tx: 0, ty: 0, rotRad: 0 };
  }
  if (motion === "zoomOut") {
    return { scale: 1.26 - 0.26 * eased, tx: 0, ty: 0, rotRad: 0 };
  }
  if (motion === "zoomPunch") {
    // CapCut beat punch-in on entrance + gentle breathing zoom
    const enter = Math.min(1, p / 0.22);
    const punch = 1.32 - 0.26 * easeOutBack(enter);
    const pulse = Math.sin(p * Math.PI * 3) * 0.025;
    return { scale: Math.max(1.0, punch + pulse), tx: 0, ty: 0, rotRad: 0 };
  }
  if (motion === "zoomOutPunch") {
    const enter = Math.min(1, p / 0.25);
    const drop = 1.02 + 0.24 * (1 - easeOutBack(enter));
    return { scale: Math.max(1.0, drop - 0.06 * p), tx: 0, ty: 0, rotRad: 0 };
  }
  if (motion === "panLeft") {
    return { scale: 1.16, tx: (0.5 - eased) * W * 0.11, ty: 0, rotRad: 0 };
  }
  if (motion === "panRight") {
    return { scale: 1.16, tx: (eased - 0.5) * W * 0.11, ty: 0, rotRad: 0 };
  }
  // handheld cinema breathing
  const tx = Math.sin(p * Math.PI * 4.2) * W * 0.012;
  const ty = Math.cos(p * Math.PI * 3.1) * H * 0.012;
  const rotRad = Math.sin(p * Math.PI * 2.5) * 0.012;
    if (motion === "shakeBeat") {
    const decay = Math.max(0.15, 1 - p * 1.4);
    return { scale: 1.12, tx: Math.sin(p * 65) * W * 0.022 * decay, ty: Math.cos(p * 52) * H * 0.018 * decay, rotRad: Math.sin(p * 48) * 0.025 * decay };
  }
  if (motion === "tiltDutch") {
    return { scale: 1.14 + 0.08 * eased, tx: 0, ty: 0, rotRad: -0.07 + 0.14 * eased };
  }
  if (motion === "zoomSpinIn") {
    return { scale: 1.04 + 0.24 * eased, tx: 0, ty: 0, rotRad: (1 - eased) * 0.16 };
  }
  if (motion === "kenBurnsPro") {
    return { scale: 1.08 + 0.22 * eased, tx: (eased - 0.5) * W * 0.09, ty: (0.5 - eased) * H * 0.07, rotRad: 0 };
  }
  return { scale: 1.07 + Math.sin(p * Math.PI * 2) * 0.02, tx, ty, rotRad };
}

export function drawMontageVfxOverlay(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  timeSec: number,
  vfx: MontageVfxKey
) {
  if (!vfx || vfx === "none") return;
  ctx.save();
  if (vfx === "goldDust") {
    for (let i = 0; i < 24; i++) {
      const seed = i * 97.31;
      const px = ((seed * 13 + timeSec * (18 + (i % 5) * 7)) % (W + 40)) - 20;
      const py = H - (((seed * 7 + timeSec * (26 + (i % 4) * 11)) % (H + 40)) - 20);
      const rad = 2.2 + (i % 5) * 1.4;
      const alpha = 0.22 + 0.45 * Math.abs(Math.sin(timeSec * 2.1 + i));
      const g = ctx.createRadialGradient(px, py, 0, px, py, rad * 3);
      g.addColorStop(0, `rgba(253, 224, 71, ${alpha.toFixed(2)})`);
      g.addColorStop(1, "rgba(245, 158, 11, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(px, py, rad * 3, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (vfx === "lightLeaks") {
    const wave = (Math.sin(timeSec * 1.6) + 1) / 2;
    const gx = W * (0.1 + 0.8 * wave);
    const g = ctx.createRadialGradient(gx, H * 0.22, 10, gx, H * 0.22, Math.max(W, H) * 0.65);
    g.addColorStop(0, "rgba(251, 146, 60, 0.32)");
    g.addColorStop(0.45, "rgba(244, 63, 94, 0.14)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.globalCompositeOperation = "screen";
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  } else if (vfx === "filmGrain") {
    const flicker = 0.03 + Math.abs(Math.sin(timeSec * 24)) * 0.04;
    ctx.fillStyle = `rgba(255, 245, 220, ${flicker.toFixed(3)})`;
    for (let i = 0; i < 65; i++) {
      const gx = Math.abs(Math.sin(timeSec * 41 + i * 19.7)) * W;
      const gy = Math.abs(Math.cos(timeSec * 37 + i * 11.3)) * H;
      ctx.fillRect(gx, gy, 2.5, 2.5);
    }
    // Subtle vertical scratch line
    const sx = ((timeSec * 190) % W);
    ctx.fillStyle = "rgba(255,255,255,0.08)";
    ctx.fillRect(sx, 0, 1.5, H);
  } else if (vfx === "pulseBorder") {
    const glow = 0.55 + 0.4 * Math.sin(timeSec * 4.5);
    ctx.strokeStyle = `rgba(34, 211, 238, ${glow.toFixed(2)})`;
    ctx.lineWidth = Math.max(6, Math.round(Math.min(W, H) * 0.012));
    ctx.shadowColor = "#22d3ee";
    ctx.shadowBlur = 24;
    ctx.strokeRect(12, 12, W - 24, H - 24);
  } else if (vfx === "vhsRetro") {
    ctx.fillStyle = "rgba(0,0,0,0.14)";
    for (let y = 0; y < H; y += 6) {
      ctx.fillRect(0, y, W, 2);
    }
    const barY = (timeSec * 140) % H;
    ctx.fillStyle = "rgba(255,255,255,0.09)";
    ctx.fillRect(0, barY, W, 18);
  } else if (vfx === "rgbSplit") {
    const shift = Math.sin(timeSec * 18) * 10;
    ctx.globalCompositeOperation = "screen";
    ctx.fillStyle = "rgba(255,0,90,0.14)";
    ctx.fillRect(shift, 0, W, H);
    ctx.fillStyle = "rgba(0,229,255,0.14)";
    ctx.fillRect(-shift, 0, W, H);
    for (let i = 0; i < 6; i++) {
      const gy = ((Math.sin(timeSec * 11 + i * 7.3) * 0.5 + 0.5) * H);
      ctx.fillStyle = i % 2 === 0 ? "rgba(0,229,255,0.35)" : "rgba(255,0,128,0.32)";
      ctx.fillRect(0, gy, W, 4 + (i % 3) * 3);
    }
  } else if (vfx === "neonRain") {
    ctx.lineWidth = 2.5;
    for (let i = 0; i < 48; i++) {
      const rx = ((i * 97.3) % W);
      const ry = ((timeSec * (420 + (i % 5) * 90) + i * 131) % (H + 80)) - 60;
      ctx.strokeStyle = i % 2 === 0 ? "rgba(0,229,255,0.55)" : "rgba(217,70,239,0.5)";
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 8, ry + 42);
      ctx.stroke();
    }
  } else if (vfx === "fireEmbers") {
    ctx.globalCompositeOperation = "lighter";
    for (let i = 0; i < 42; i++) {
      const ex = ((i * 73.1 + Math.sin(timeSec * 2.2 + i) * 38) % W + W) % W;
      const ey = H - ((timeSec * (110 + (i % 6) * 28) + i * 91) % (H + 40));
      const r = 2.5 + (i % 4) * 1.4;
      ctx.fillStyle = i % 3 === 0 ? "rgba(254,240,138,0.85)" : "rgba(249,115,22,0.75)";
      ctx.beginPath();
      ctx.arc(ex, ey, r, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (vfx === "snowMagic") {
    for (let i = 0; i < 54; i++) {
      const sx = ((i * 61.7 + Math.sin(timeSec * 1.4 + i) * 26) % W + W) % W;
      const sy = ((timeSec * (55 + (i % 5) * 18) + i * 83) % (H + 20)) - 10;
      const r = 2 + (i % 4) * 1.3;
      ctx.fillStyle = "rgba(255,255,255,0.72)";
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (vfx === "lensFlare") {
    ctx.globalCompositeOperation = "screen";
    const fx = W * (0.2 + 0.6 * (Math.sin(timeSec * 0.9) * 0.5 + 0.5));
    const fy = H * 0.28;
    const g = ctx.createRadialGradient(fx, fy, 8, fx, fy, W * 0.36);
    g.addColorStop(0, "rgba(255,250,220,0.75)");
    g.addColorStop(0.3, "rgba(56,189,248,0.35)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "rgba(56,189,248,0.28)";
    ctx.fillRect(0, fy - 4, W, 8);
  } else if (vfx === "cinemaBars") {
    const barH = Math.round(H * 0.11);
    ctx.fillStyle = "#000000";
    ctx.fillRect(0, 0, W, barH);
    ctx.fillRect(0, H - barH, W, barH);
  } else if (vfx === "recCam") {
    const pad = Math.round(Math.min(W, H) * 0.05);
    const L = 34;
    ctx.strokeStyle = "rgba(255,255,255,0.8)";
    ctx.lineWidth = 4;
    [[pad, pad, 1, 1], [W - pad, pad, -1, 1], [pad, H - pad, 1, -1], [W - pad, H - pad, -1, -1]].forEach(([x, y, dx, dy]) => {
      ctx.beginPath(); ctx.moveTo(x, y + dy * L); ctx.lineTo(x, y); ctx.lineTo(x + dx * L, y); ctx.stroke();
    });
    const blink = Math.floor(timeSec * 2) % 2 === 0;
    if (blink) {
      ctx.fillStyle = "#ef4444";
      ctx.beginPath(); ctx.arc(pad + 22, pad + 26, 9, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = "#ffffff";
    ctx.font = "900 22px monospace";
    ctx.textAlign = "left";
    ctx.fillText(`REC  4K 60FPS  00:${String(Math.floor(timeSec) % 60).padStart(2, "0")}`, pad + 40, pad + 34);
  } else if (vfx === "starfield") {
    ctx.globalCompositeOperation = "lighter";
    for (let i = 0; i < 60; i++) {
      const x = (i * 113.7) % W;
      const y = (i * 79.3) % H;
      const tw = Math.sin(timeSec * 5 + i * 2.1) * 0.5 + 0.5;
      ctx.fillStyle = `rgba(255,250,220,${0.25 + tw * 0.7})`;
      ctx.beginPath();
      ctx.arc(x, y, 1.5 + tw * 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (vfx === "speedLines") {
    ctx.strokeStyle = "rgba(255,255,255,0.34)";
    ctx.lineWidth = 3;
    const cx = W / 2, cy = H / 2;
    const outer = Math.hypot(W, H) * 0.65;
    for (let i = 0; i < 36; i++) {
      const ang = (i / 36) * Math.PI * 2 + Math.sin(timeSec * 14 + i) * 0.03;
      const inner = outer * (0.55 + ((i * 17 + Math.floor(timeSec * 24)) % 10) * 0.025);
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(ang) * inner, cy + Math.sin(ang) * inner);
      ctx.lineTo(cx + Math.cos(ang) * outer, cy + Math.sin(ang) * outer);
      ctx.stroke();
    }
  } else if (vfx === "spotlight") {
    const sx = W * (0.5 + Math.sin(timeSec * 1.2) * 0.25);
    const sy = H * (0.45 + Math.cos(timeSec * 0.9) * 0.15);
    const g = ctx.createRadialGradient(sx, sy, Math.min(W, H) * 0.16, sx, sy, Math.max(W, H) * 0.62);
    g.addColorStop(0, "rgba(0,0,0,0)");
    g.addColorStop(1, "rgba(0,0,0,0.72)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }
  ctx.restore();
}

function drawBoxRounded(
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
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function wrapCapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = (text || "").trim().split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let cur = "";
  for (let i = 0; i < words.length; i++) {
    const test = cur ? `${cur} ${words[i]}` : words[i];
    if (ctx.measureText(test).width > maxWidth && cur) {
      lines.push(cur);
      cur = words[i];
      if (lines.length >= maxLines - 1) break;
    } else {
      cur = test;
    }
  }
  if (cur) lines.push(cur);
  return lines.slice(0, maxLines);
}

export function drawKineticMontageCaptionV64(opts: {
  ctx: CanvasRenderingContext2D;
  W: number;
  H: number;
  barOffset: number;
  timeSec: number;
  cap: {
    startSec: number;
    endSec: number;
    text: string;
    style: string;
    anim?: CaptionAnimKey;
    posY: "top" | "center" | "bottom";
    scale: number;
  };
}) {
  const { ctx, W, H, barOffset, timeSec, cap } = opts;
  const fullText = (cap.text || "").trim();
  if (!fullText) return;

  const dur = Math.max(0.3, cap.endSec - cap.startSec);
  const elapsed = Math.max(0, timeSec - cap.startSec);
  const progress = Math.max(0, Math.min(1, elapsed / dur));
  const enterP = Math.max(0, Math.min(1, elapsed / 0.28));
  const anim: CaptionAnimKey = cap.anim || "karaoke";
  const isRtl = /[\u0600-\u06FF]/.test(fullText);

  let displayText = fullText;
  let scaleAnim = 1;
  let offsetY = 0;
  let alphaAnim = 1;

  if (anim === "typewriter") {
    const revealChars = Math.max(1, Math.ceil(fullText.length * Math.min(1, progress * 1.35)));
    const cursorBlink = Math.floor(timeSec * 6) % 2 === 0 ? "|" : "";
    displayText = fullText.slice(0, revealChars) + (revealChars < fullText.length ? cursorBlink : "");
  } else if (anim === "bouncePop") {
    scaleAnim = 0.45 + 0.55 * easeOutBack(enterP);
    alphaAnim = Math.min(1, enterP * 1.8);
  } else if (anim === "slideUp") {
    offsetY = (1 - easeInOutCubic(enterP)) * 46;
    alphaAnim = easeInOutCubic(enterP);
  } else if (anim === "zoomBurst") {
    scaleAnim = 1.48 - 0.48 * easeOutBack(enterP);
    alphaAnim = Math.min(1, enterP * 2);
  } else if (anim === "glowWave") {
    alphaAnim = easeInOutCubic(enterP);
    scaleAnim = 0.94 + 0.06 * easeInOutCubic(enterP);
  } else if (anim === "glitchText") {
    scaleAnim = 0.96 + 0.04 * easeOutBack(enterP);
    offsetY = Math.sin(timeSec * 42) * (elapsed < 0.35 ? 6 : 1.5);
  } else if (anim === "neonFlicker") {
    const fl = Math.sin(timeSec * 28) > -0.75 ? 1 : 0.45;
    alphaAnim = easeInOutCubic(enterP) * fl;
    scaleAnim = 0.95 + 0.05 * easeOutBack(enterP);
  } else if (anim === "goldStamp") {
    scaleAnim = 1.95 - 0.95 * easeOutBack(Math.min(1, elapsed / 0.22));
    alphaAnim = Math.min(1, elapsed / 0.12);
  } else if (anim === "waveDance") {
    offsetY = Math.sin(timeSec * 7.5) * 10;
    scaleAnim = 0.92 + 0.08 * easeOutBack(enterP);
  } else if (anim === "cinematicReveal") {
    alphaAnim = easeInOutCubic(Math.min(1, elapsed / 0.45));
    scaleAnim = 0.9 + 0.1 * easeInOutCubic(Math.min(1, elapsed / 0.45));
  } else if (anim === "fireHighlight") {
    scaleAnim = 0.88 + 0.12 * easeOutBack(enterP);
  } else {
    // karaoke
    scaleAnim = 0.88 + 0.12 * easeOutBack(enterP);
  }

  const fontSize = Math.round(Math.min(W, H) * 0.056 * (cap.scale || 1));
  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, alphaAnim));
  ctx.font = `900 ${fontSize}px "Cairo", "Inter", system-ui, sans-serif`;
  ctx.direction = isRtl ? "rtl" : "ltr";

  const lines = wrapCapLines(ctx, displayText, W * 0.84, 3);
  const lineH = fontSize * 1.32;
  const blockH = lines.length * lineH;
  const baseY =
    (cap.posY === "top"
      ? H * 0.17 + barOffset
      : cap.posY === "center"
      ? H * 0.5 - blockH / 2
      : H * 0.78 - barOffset - blockH / 2) + offsetY;

  ctx.translate(W / 2, baseY + blockH / 2);
  ctx.scale(scaleAnim, scaleAnim);
  ctx.translate(-W / 2, -(baseY + blockH / 2));

  let maxLineW = 0;
  for (let li = 0; li < lines.length; li++) {
    maxLineW = Math.max(maxLineW, ctx.measureText(lines[li]).width);
  }

  // Backdrop cards by style
  if (cap.style === "lowerThird") {
    const boxW = W * 0.86;
    const boxH = blockH + 28;
    const bx = (W - boxW) / 2;
    const by = baseY - 14;
    drawBoxRounded(ctx, bx, by, boxW, boxH, 16);
    ctx.fillStyle = "rgba(7,10,24,0.86)";
    ctx.fill();
    ctx.fillStyle = "#22d3ee";
    ctx.fillRect(isRtl ? bx + boxW - 8 : bx, by + 8, 8, boxH - 16);
  } else if (cap.style === "glassCard") {
    const boxW = Math.min(W * 0.9, maxLineW + 52);
    const boxH = blockH + 28;
    drawBoxRounded(ctx, (W - boxW) / 2, baseY - 14, boxW, boxH, 20);
    ctx.fillStyle = "rgba(15, 23, 42, 0.58)";
    ctx.fill();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.35)";
    ctx.lineWidth = 2.5;
    ctx.stroke();
  } else if (cap.style === "hormozi") {
    const boxW = Math.min(W * 0.9, maxLineW + 44);
    const boxH = blockH + 24;
    drawBoxRounded(ctx, (W - boxW) / 2, baseY - 12, boxW, boxH, 18);
    ctx.fillStyle = "rgba(0,0,0,0.74)";
    ctx.fill();
    ctx.strokeStyle = "#facc15";
    ctx.lineWidth = 3;
    ctx.stroke();
  } else if (cap.style === "cinemaTitle") {
    ctx.fillStyle = "#f59e0b";
    ctx.fillRect(W / 2 - Math.min(180, maxLineW * 0.45), baseY - 14, Math.min(360, maxLineW * 0.9), 3);
    ctx.fillRect(W / 2 - Math.min(180, maxLineW * 0.45), baseY + blockH + 8, Math.min(360, maxLineW * 0.9), 3);
  }

  // Karaoke word-by-word highlight pill!
  if ((anim === "karaoke" || anim === "fireHighlight") && lines.length > 0) {
    const allWords = displayText.split(/\s+/).filter(Boolean);
    const activeWordIdx = Math.min(allWords.length - 1, Math.floor(progress * allWords.length));
    let runningWord = 0;

    ctx.textBaseline = "top";
    for (let li = 0; li < lines.length; li++) {
      const ly = baseY + li * lineH;
      const lineWords = lines[li].split(/\s+/).filter(Boolean);
      const totalLineW = ctx.measureText(lines[li]).width;
      const spaceW = ctx.measureText(" ").width;
      let cursorX = isRtl ? W / 2 + totalLineW / 2 : W / 2 - totalLineW / 2;

      for (let wi = 0; wi < lineWords.length; wi++) {
        const wTxt = lineWords[wi];
        const wWidth = ctx.measureText(wTxt).width;
        const isHot = runningWord === activeWordIdx;
        const drawX = isRtl ? cursorX - wWidth / 2 : cursorX + wWidth / 2;

        if (isHot) {
          drawBoxRounded(ctx, drawX - wWidth / 2 - 10, ly - 5, wWidth + 20, fontSize * 1.15, 12);
          ctx.fillStyle = anim === "fireHighlight" ? "#f97316" : cap.style === "neon" ? "#22d3ee" : cap.style === "fireViral" ? "#f97316" : "#facc15";
          ctx.fill();
        }

        ctx.textAlign = "center";
        ctx.lineWidth = 5;
        ctx.strokeStyle = "rgba(0,0,0,0.9)";
        ctx.strokeText(wTxt, drawX, ly);
        ctx.fillStyle = isHot ? "#090910" : "#ffffff";
        ctx.fillText(wTxt, drawX, ly);

        cursorX = isRtl ? cursorX - wWidth - spaceW : cursorX + wWidth + spaceW;
        runningWord++;
      }
    }
    ctx.restore();
    return;
  }

  // Standard multi-line styled render for other 5 animations
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  for (let li = 0; li < lines.length; li++) {
    const ly = baseY + li * lineH;
    if (anim === "glitchText") {
      const gx = Math.sin(timeSec * 36 + li) * 6;
      ctx.fillStyle = "rgba(0,229,255,0.85)";
      ctx.fillText(lines[li], W / 2 - gx, ly);
      ctx.fillStyle = "rgba(255,0,100,0.85)";
      ctx.fillText(lines[li], W / 2 + gx, ly);
    }
    if (cap.style === "hormozi") {
      ctx.lineWidth = 6;
      ctx.strokeStyle = "#000000";
      ctx.strokeText(lines[li], W / 2, ly);
      ctx.fillStyle = li === 0 ? "#facc15" : "#ffffff";
      ctx.fillText(lines[li], W / 2, ly);
    } else if (cap.style === "fireViral") {
      const grad = ctx.createLinearGradient(0, ly, 0, ly + fontSize);
      grad.addColorStop(0, "#fef08a");
      grad.addColorStop(0.5, "#f97316");
      grad.addColorStop(1, "#ef4444");
      ctx.lineWidth = 6;
      ctx.strokeStyle = "#1c0a00";
      ctx.strokeText(lines[li], W / 2, ly);
      ctx.fillStyle = grad;
      ctx.fillText(lines[li], W / 2, ly);
    } else if (cap.style === "gold" || cap.style === "cinemaTitle") {
      ctx.shadowColor = "rgba(0,0,0,0.88)";
      ctx.shadowBlur = 16;
      ctx.fillStyle = "#fde68a";
      ctx.fillText(lines[li], W / 2, ly);
    } else if (cap.style === "neon") {
      ctx.shadowColor = "#22d3ee";
      ctx.shadowBlur = anim === "glowWave" ? 32 : 22;
      ctx.fillStyle = "#ffffff";
      ctx.fillText(lines[li], W / 2, ly);
    } else {
      ctx.shadowColor = "rgba(0,0,0,0.75)";
      ctx.shadowBlur = 10;
      ctx.fillStyle = "#ffffff";
      ctx.fillText(lines[li], W / 2, ly);
    }
  }

  ctx.restore();
}
