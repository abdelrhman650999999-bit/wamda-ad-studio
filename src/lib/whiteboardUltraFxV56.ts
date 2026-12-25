// ============================================================================
// WAMDA AD STUDIO V56 — ULTRA WHITEBOARD ANIMATION MASTER ENGINE
// Pure Canvas 2D 60fps • Zero Dependencies • ES5-Safe TypeScript • ZERO MUSIC
// 1) 8fps Hand-Drawn Sketch Boil + Volumetric Desk-Lamp Studio Lighting
// 2) Watercolor Brush Fill Reveal + Living Ink Particles
// 3) 6 Dynamic Whiteboard Scene Layouts (classic, splitVs, mindMap,
//    stepsLadder, bigQuote, spotlightNum) with Spring Physics
// 4) Progressive Diagonal Pen-Reveal for AI-Generated Scene Art
// ============================================================================

export type BoardLayoutKey =
  | "auto"
  | "classic"
  | "splitVs"
  | "mindMap"
  | "stepsLadder"
  | "bigQuote"
  | "spotlightNum";

export const BOARD_LAYOUT_CYCLE: BoardLayoutKey[] = [
  "classic",
  "mindMap",
  "splitVs",
  "stepsLadder",
  "spotlightNum",
  "bigQuote",
];

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function easeOutBack(t: number): number {
  const x = clamp01(t);
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
}

function easeOutCubic(t: number): number {
  const x = clamp01(t);
  return 1 - Math.pow(1 - x, 3);
}

// 8fps authentic hand-drawn "Line Boil" jitter (After Skool / RSA Animate feel!)
export function getSketchBoilOffset(globalSec: number, seed: number): { dx: number; dy: number; rot: number } {
  const frame = Math.floor(globalSec * 8);
  const s = Math.sin(frame * 12.9898 + seed * 78.233) * 43758.5453;
  const r1 = s - Math.floor(s);
  const s2 = Math.sin(frame * 39.346 + seed * 11.135) * 24634.6345;
  const r2 = s2 - Math.floor(s2);
  return {
    dx: (r1 - 0.5) * 1.9,
    dy: (r2 - 0.5) * 1.9,
    rot: (r1 - 0.5) * 0.008,
  };
}

function sketchRect(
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

// ----------------------------------------------------------------------------
// 1. VOLUMETRIC DESK-LAMP LIGHTING + PAPER CRAFT FRAME + LIVING INK SPARKS
// ----------------------------------------------------------------------------
export function drawUltraStudioAtmosphere(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  globalSec: number,
  accent: string,
  isDark: boolean,
  isNeon: boolean
) {
  ctx.save();
  // Soft moving studio lamp glow from top corner
  const lampX = W * (0.5 + Math.sin(globalSec * 0.35) * 0.18);
  const lampY = H * 0.12;
  const lampGrad = ctx.createRadialGradient(lampX, lampY, 20, lampX, lampY, Math.max(W, H) * 0.72);
  if (isNeon) {
    lampGrad.addColorStop(0, "rgba(56, 189, 248, 0.22)");
    lampGrad.addColorStop(0.5, "rgba(168, 85, 247, 0.1)");
    lampGrad.addColorStop(1, "rgba(0,0,0,0)");
  } else if (isDark) {
    lampGrad.addColorStop(0, "rgba(250, 204, 21, 0.11)");
    lampGrad.addColorStop(1, "rgba(0,0,0,0)");
  } else {
    lampGrad.addColorStop(0, "rgba(255, 251, 235, 0.55)");
    lampGrad.addColorStop(0.6, "rgba(254, 243, 199, 0.12)");
    lampGrad.addColorStop(1, "rgba(0,0,0,0)");
  }
  ctx.fillStyle = lampGrad;
  ctx.fillRect(0, 0, W, H);

  // Hand-drawn double sketchbook border (with subtle 8fps boil!)
  const boil = getSketchBoilOffset(globalSec, 1);
  const m = Math.round(Math.min(W, H) * 0.022);
  ctx.strokeStyle = isNeon ? accent : isDark ? "rgba(255,255,255,0.14)" : "rgba(15,23,42,0.12)";
  ctx.lineWidth = isNeon ? 2.5 : 1.6;
  if (isNeon) {
    ctx.shadowColor = accent;
    ctx.shadowBlur = 12;
  }
  sketchRect(ctx, m + boil.dx, m + boil.dy, W - m * 2, H - m * 2, 18);
  ctx.stroke();
  ctx.shadowBlur = 0;

  // Floating subtle paper/ink dust motes
  for (let i = 0; i < 8; i++) {
    const px = ((i * 197 + globalSec * (14 + i * 3)) % (W - 80)) + 40;
    const py = ((i * 131 + Math.sin(globalSec * 0.8 + i) * 35) % (H - 120)) + 60;
    const pr = 2 + (i % 3) * 1.4;
    ctx.beginPath();
    ctx.arc(px, py, pr, 0, Math.PI * 2);
    ctx.fillStyle = i % 2 === 0 ? accent : isDark ? "#ffffff" : "#94a3b8";
    ctx.globalAlpha = isNeon ? 0.35 : 0.16;
    ctx.fill();
  }
  ctx.restore();
}

// ----------------------------------------------------------------------------
// 2. PROGRESSIVE DIAGONAL PEN-REVEAL FOR AI ARTWORK + WATERCOLOR SPLASH
// ----------------------------------------------------------------------------
export function drawAiArtWithPenReveal(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  cx: number,
  cy: number,
  size: number,
  doodleP: number,
  accent: string,
  globalSec: number
): { handX: number; handY: number; active: boolean } {
  const pw = size * 1.14;
  const ph = size * 0.96;
  const boil = getSketchBoilOffset(globalSec, 7);
  const reveal = easeOutCubic(doodleP);

  ctx.save();
  ctx.translate(cx + boil.dx, cy + boil.dy);
  ctx.rotate(-0.025 + boil.rot);

  // Soft watercolor wash behind card
  if (reveal > 0.2) {
    const wash = ctx.createRadialGradient(0, 0, size * 0.1, 0, 0, size * 0.68);
    wash.addColorStop(0, accent);
    wash.addColorStop(1, "rgba(0,0,0,0)");
    ctx.globalAlpha = clamp01((reveal - 0.2) / 0.8) * 0.22;
    ctx.fillStyle = wash;
    ctx.beginPath();
    ctx.arc(0, 0, size * 0.68, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  // Polaroid / Sketchbook paper card with 3D shadow
  ctx.shadowColor = "rgba(0,0,0,0.28)";
  ctx.shadowBlur = 26;
  ctx.shadowOffsetY = 10;
  ctx.fillStyle = "#ffffff";
  sketchRect(ctx, -pw / 2, -ph / 2, pw, ph + 24, 14);
  ctx.fill();
  ctx.shadowColor = "transparent";

  // Progressive diagonal brush reveal of the AI image
  ctx.save();
  const imgX = -pw / 2 + 12;
  const imgY = -ph / 2 + 12;
  const imgW = pw - 24;
  const imgH = ph - 12;
  ctx.beginPath();
  ctx.rect(imgX, imgY, imgW, Math.max(4, imgH * reveal));
  ctx.clip();
  ctx.drawImage(img, imgX, imgY, imgW, imgH);
  ctx.restore();

  // Washi tape strip on top
  ctx.fillStyle = "rgba(250, 204, 21, 0.82)";
  ctx.fillRect(-44, -ph / 2 - 11, 88, 22);
  ctx.restore();

  // Moving hand tip sweeps side-to-side along the reveal line while drawing!
  const active = reveal < 0.96;
  const sweep = Math.sin(globalSec * 14) * (pw * 0.36);
  return {
    handX: cx + sweep,
    handY: cy - ph / 2 + 12 + ph * reveal,
    active,
  };
}

// ----------------------------------------------------------------------------
// 3. KINETIC SCENE NUMBER STAMP (01, 02, 03...)
// ----------------------------------------------------------------------------
export function drawSceneNumberStamp(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  sceneIdx: number,
  localT: number,
  accent: string,
  isDark: boolean
) {
  const pop = easeOutBack(clamp01(localT / 0.4));
  const r = Math.max(22, Math.min(W, H) * 0.036);
  const x = W * 0.075;
  const y = H * 0.145;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(pop, pop);
  ctx.rotate(-0.12);
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fillStyle = accent;
  ctx.shadowColor = accent;
  ctx.shadowBlur = 14;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = isDark ? "#ffffff" : "#0f172a";
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.fillStyle = "#ffffff";
  ctx.font = `900 ${Math.round(r * 0.92)}px "Cairo", sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(String(sceneIdx + 1).padStart(2, "0"), 0, 2);
  ctx.restore();
}

// ----------------------------------------------------------------------------
// 4. 5 NEW SPECIAL WHITEBOARD LAYOUTS (splitVs, mindMap, stepsLadder, bigQuote, spotlightNum)
// Returns true if this special layout handled the scene; false -> fall through to enhanced Classic
// ----------------------------------------------------------------------------
export function drawSpecialWhiteboardLayoutV56(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  layout: BoardLayoutKey,
  title: string,
  points: string[],
  callout: string,
  localT: number,
  globalSec: number,
  accent: string,
  ink: string,
  inkSub: string,
  highlight: string,
  isDark: boolean,
  isNeon: boolean
): boolean {
  if (layout === "classic" || layout === "auto") return false;

  const isWide = W >= H;
  const isRtl = /[\u0600-\u06FF]/.test(title + (points[0] || ""));
  const cx = W / 2;
  const cy = H * (isWide ? 0.5 : 0.45);
  const boil = getSketchBoilOffset(globalSec, 3);
  const safePts = points && points.length > 0 ? points : [title];

  ctx.save();
  ctx.direction = isRtl ? "rtl" : "ltr";

  // Helper to draw glowing/hand-drawn title at top
  const drawHeader = (yPos: number) => {
    const p = easeOutBack(clamp01(localT / 0.55));
    const fs = Math.round(Math.min(W, H) * (isWide ? 0.052 : 0.056));
    ctx.save();
    ctx.translate(cx + boil.dx, yPos + boil.dy);
    ctx.scale(p, p);
    ctx.font = `900 ${fs}px "Cairo", "Tajawal", sans-serif`;
    const tw = Math.min(W * 0.84, ctx.measureText(title.slice(0, 38)).width + 44);
    ctx.fillStyle = highlight;
    sketchRect(ctx, -tw / 2, -fs * 0.56, tw, fs * 1.18, 12);
    ctx.fill();
    ctx.fillStyle = ink;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(title.slice(0, 38), 0, 2);
    ctx.restore();
  };

  if (layout === "splitVs") {
    drawHeader(H * 0.19);
    const cardW = isWide ? W * 0.39 : W * 0.42;
    const cardH = isWide ? H * 0.46 : H * 0.38;
    const y0 = cy - cardH * 0.42;
    const leftX = cx - cardW - W * 0.03;
    const rightX = cx + W * 0.03;

    const pL = easeOutBack(clamp01((localT - 0.35) / 0.5));
    const pR = easeOutBack(clamp01((localT - 0.85) / 0.5));

    // Left (Problem / Wrong ❌)
    ctx.save();
    ctx.translate(leftX + cardW / 2, y0 + cardH / 2);
    ctx.scale(pL, pL);
    ctx.fillStyle = isDark ? "rgba(127, 29, 29, 0.45)" : "rgba(254, 226, 226, 0.9)";
    sketchRect(ctx, -cardW / 2, -cardH / 2, cardW, cardH, 20);
    ctx.fill();
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = "#ef4444";
    ctx.stroke();
    const fs = Math.round(Math.min(W, H) * 0.034);
    ctx.font = `900 ${fs}px "Cairo", sans-serif`;
    ctx.fillStyle = "#ef4444";
    ctx.textAlign = "center";
    ctx.fillText(isRtl ? "❌ الطريقة الغلط" : "❌ WRONG WAY", 0, -cardH * 0.24);
    ctx.fillStyle = ink;
    ctx.font = `800 ${Math.round(fs * 0.86)}px "Cairo", sans-serif`;
    ctx.fillText((safePts[0] || "").slice(0, 28), 0, cardH * 0.06);
    ctx.restore();

    // Right (Solution / Right ✅)
    ctx.save();
    ctx.translate(rightX + cardW / 2, y0 + cardH / 2);
    ctx.scale(pR, pR);
    ctx.fillStyle = isDark ? "rgba(6, 78, 59, 0.5)" : "rgba(209, 250, 229, 0.92)";
    sketchRect(ctx, -cardW / 2, -cardH / 2, cardW, cardH, 20);
    ctx.fill();
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = "#10b981";
    ctx.stroke();
    ctx.font = `900 ${fs}px "Cairo", sans-serif`;
    ctx.fillStyle = "#10b981";
    ctx.textAlign = "center";
    ctx.fillText(isRtl ? "✅ الحل الذكي" : "✅ SMART WAY", 0, -cardH * 0.24);
    ctx.fillStyle = ink;
    ctx.font = `800 ${Math.round(fs * 0.86)}px "Cairo", sans-serif`;
    ctx.fillText((safePts[1] || callout || title).slice(0, 28), 0, cardH * 0.06);
    ctx.restore();

    // Center VS badge
    const vsP = easeOutBack(clamp01((localT - 0.6) / 0.4));
    ctx.save();
    ctx.translate(cx, y0 + cardH / 2);
    ctx.scale(vsP, vsP);
    ctx.beginPath();
    ctx.arc(0, 0, Math.min(W, H) * 0.048, 0, Math.PI * 2);
    ctx.fillStyle = accent;
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.font = `900 ${Math.round(Math.min(W, H) * 0.032)}px sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("VS", 0, 1);
    ctx.restore();

    ctx.restore();
    return true;
  }

  if (layout === "mindMap") {
    const coreR = Math.min(W, H) * (isWide ? 0.13 : 0.14);
    const orbitX = W * (isWide ? 0.31 : 0.31);
    const orbitY = H * (isWide ? 0.22 : 0.19);
    const branches = safePts.slice(0, 4);
    const angles = [-Math.PI * 0.78, -Math.PI * 0.22, Math.PI * 0.78, Math.PI * 0.22];

    for (let i = 0; i < branches.length; i++) {
      const bp = easeOutBack(clamp01((localT - 0.45 - i * 0.28) / 0.48));
      if (bp <= 0.02) continue;
      const nx = cx + Math.cos(angles[i]) * orbitX * bp;
      const ny = cy + Math.sin(angles[i]) * orbitY * bp;

      // Hand-drawn curved ink arrow
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.quadraticCurveTo((cx + nx) / 2, cy - 20, nx, ny);
      ctx.strokeStyle = accent;
      ctx.lineWidth = 4;
      if (isNeon) {
        ctx.shadowColor = accent;
        ctx.shadowBlur = 12;
      }
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Branch sticky card
      const cw = W * (isWide ? 0.27 : 0.38);
      const ch = Math.max(54, H * 0.088);
      ctx.fillStyle = isDark ? "rgba(15,23,42,0.9)" : "#ffffff";
      ctx.shadowColor = "rgba(0,0,0,0.16)";
      ctx.shadowBlur = 14;
      sketchRect(ctx, nx - cw / 2 + boil.dx, ny - ch / 2 + boil.dy, cw, ch, 14);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = accent;
      ctx.stroke();

      const fs = Math.round(Math.min(W, H) * 0.028);
      ctx.font = `800 ${fs}px "Cairo", sans-serif`;
      ctx.fillStyle = ink;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(branches[i].slice(0, 26), nx, ny + 1);
    }

    // Center pulsing concept circle
    const cp = easeOutBack(clamp01(localT / 0.45));
    ctx.save();
    ctx.translate(cx + boil.dx, cy + boil.dy);
    ctx.scale(cp, cp);
    ctx.beginPath();
    ctx.arc(0, 0, coreR, 0, Math.PI * 2);
    ctx.fillStyle = accent;
    ctx.shadowColor = accent;
    ctx.shadowBlur = 24;
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = isDark ? "#ffffff" : "#0f172a";
    ctx.stroke();

    const cfs = Math.round(Math.min(W, H) * 0.034);
    ctx.font = `900 ${cfs}px "Cairo", sans-serif`;
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(title.slice(0, 20), 0, 2);
    ctx.restore();

    ctx.restore();
    return true;
  }

  if (layout === "stepsLadder") {
    drawHeader(H * 0.17);
    const steps = safePts.slice(0, 3);
    const baseW = W * 0.72;
    const stepH = Math.max(66, H * 0.11);
    const startY = H * 0.64;

    for (let i = 0; i < steps.length; i++) {
      const sp = easeOutBack(clamp01((localT - 0.35 - i * 0.38) / 0.5));
      if (sp <= 0.02) continue;
      const sx = W * 0.14 + i * (W * 0.05);
      const sy = startY - i * (stepH + 18);
      const sw = baseW - i * (W * 0.1);

      ctx.save();
      ctx.translate(sx + sw / 2, sy + stepH / 2);
      ctx.scale(sp, sp);
      ctx.fillStyle = isDark ? "rgba(30,41,59,0.88)" : "#ffffff";
      ctx.shadowColor = "rgba(0,0,0,0.16)";
      ctx.shadowBlur = 16;
      sketchRect(ctx, -sw / 2, -stepH / 2, sw, stepH, 16);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.lineWidth = 3;
      ctx.strokeStyle = accent;
      ctx.stroke();

      // Step number badge
      const bx = isRtl ? sw / 2 - 34 : -sw / 2 + 34;
      ctx.beginPath();
      ctx.arc(bx, 0, 22, 0, Math.PI * 2);
      ctx.fillStyle = accent;
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.font = `900 20px sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(String(i + 1), bx, 1);

      // Step text
      const fs = Math.round(Math.min(W, H) * 0.032);
      ctx.font = `800 ${fs}px "Cairo", sans-serif`;
      ctx.fillStyle = ink;
      ctx.textAlign = "center";
      ctx.fillText(steps[i].slice(0, 36), 0, 2);
      ctx.restore();
    }

    ctx.restore();
    return true;
  }

  if (layout === "spotlightNum") {
    const p = easeOutBack(clamp01(localT / 0.55));
    const ringR = Math.min(W, H) * (isWide ? 0.21 : 0.22);
    const numMatch = (title + " " + (callout || "")).match(/\d+[%xX+]?/);
    const bigVal = numMatch ? numMatch[0] : (callout || "★").slice(0, 10);

    // Spinning dashed halo
    ctx.save();
    ctx.translate(cx, cy - H * 0.05);
    ctx.rotate(globalSec * 0.5);
    ctx.setLineDash([14, 10]);
    ctx.beginPath();
    ctx.arc(0, 0, ringR + 18, 0, Math.PI * 2);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // Core badge
    ctx.save();
    ctx.translate(cx + boil.dx, cy - H * 0.05 + boil.dy);
    ctx.scale(p, p);
    ctx.beginPath();
    ctx.arc(0, 0, ringR, 0, Math.PI * 2);
    ctx.fillStyle = isDark ? "rgba(15,23,42,0.92)" : "#ffffff";
    ctx.shadowColor = accent;
    ctx.shadowBlur = 28;
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.lineWidth = 5;
    ctx.strokeStyle = accent;
    ctx.stroke();

    const bfs = Math.round(ringR * 0.65);
    ctx.font = `900 ${bfs}px "Cairo", sans-serif`;
    ctx.fillStyle = accent;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(bigVal, 0, 4);
    ctx.restore();

    // Title & sub-point below
    const tfs = Math.round(Math.min(W, H) * 0.044);
    ctx.font = `900 ${tfs}px "Cairo", sans-serif`;
    ctx.fillStyle = ink;
    ctx.textAlign = "center";
    ctx.fillText(title.slice(0, 40), cx, cy + ringR + 42);
    ctx.font = `700 ${Math.round(tfs * 0.72)}px "Cairo", sans-serif`;
    ctx.fillStyle = inkSub;
    ctx.fillText((safePts[0] || "").slice(0, 46), cx, cy + ringR + 86);

    ctx.restore();
    return true;
  }

  if (layout === "bigQuote") {
    const p = easeOutBack(clamp01(localT / 0.5));
    const cardW = W * 0.82;
    const cardH = H * (isWide ? 0.5 : 0.42);
    ctx.save();
    ctx.translate(cx + boil.dx, cy + boil.dy);
    ctx.scale(p, p);

    ctx.fillStyle = isDark ? "rgba(15,23,42,0.88)" : "#ffffff";
    ctx.shadowColor = "rgba(0,0,0,0.22)";
    ctx.shadowBlur = 28;
    sketchRect(ctx, -cardW / 2, -cardH / 2, cardW, cardH, 26);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.lineWidth = 4;
    ctx.strokeStyle = accent;
    ctx.stroke();

    // Giant quote marks
    ctx.fillStyle = accent;
    ctx.globalAlpha = 0.28;
    ctx.font = `900 ${Math.round(Math.min(W, H) * 0.16)}px Georgia, serif`;
    ctx.textAlign = "center";
    ctx.fillText("“", -cardW * 0.38, -cardH * 0.12);
    ctx.fillText("”", cardW * 0.38, cardH * 0.38);
    ctx.globalAlpha = 1;

    // Highlighted wisdom text
    const qfs = Math.round(Math.min(W, H) * (isWide ? 0.05 : 0.052));
    ctx.font = `900 ${qfs}px "Cairo", sans-serif`;
    ctx.fillStyle = ink;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(title.slice(0, 36), 0, -qfs * 0.45);
    ctx.font = `700 ${Math.round(qfs * 0.72)}px "Cairo", sans-serif`;
    ctx.fillStyle = accent;
    ctx.fillText((safePts[0] || callout || "").slice(0, 44), 0, qfs * 0.78);

    ctx.restore();
    ctx.restore();
    return true;
  }

  ctx.restore();
  return false;
}
