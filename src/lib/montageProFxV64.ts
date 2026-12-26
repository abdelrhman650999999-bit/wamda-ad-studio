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
  | "none";

export type CaptionAnimKey =
  | "karaoke"
  | "typewriter"
  | "bouncePop"
  | "slideUp"
  | "zoomBurst"
  | "glowWave";

export type MontageVfxKey =
  | "none"
  | "goldDust"
  | "filmGrain"
  | "lightLeaks"
  | "pulseBorder"
  | "vhsRetro";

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
  if (anim === "karaoke" && lines.length > 0) {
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
          ctx.fillStyle = cap.style === "neon" ? "#22d3ee" : cap.style === "fireViral" ? "#f97316" : "#facc15";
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
