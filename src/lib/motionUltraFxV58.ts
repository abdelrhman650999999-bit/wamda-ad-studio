// ============================================================================
// WAMDA AD STUDIO V58 — ULTRA MOTION GRAPHICS ENGINE (KURZGESAGT x KEYNOTE)
// Pure Canvas 2D 60fps • Zero Dependencies • ES5-Safe TypeScript
// 1) Volumetric Rim Lighting + 3D Depth Floating Orbs + Subtle Motion Grid
// 2) Kinetic Scene Stamp Pill (01 / 06) with Spring Physics
// 3) Glowing 3D Glass Card Frame for V57 AI Scene Artwork
// ============================================================================

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function easeOutBack(t: number): number {
  const x = clamp01(t);
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
}

export function drawMotionUltraBackdropV58(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  globalSec: number,
  accent: string,
  accent2: string
) {
  ctx.save();

  // Subtle architectural perspective dot grid
  ctx.fillStyle = "rgba(255, 255, 255, 0.045)";
  const step = Math.round(Math.min(W, H) * 0.068);
  const shiftX = (globalSec * 8) % step;
  const shiftY = (globalSec * 4) % step;
  for (let x = -step + shiftX; x < W + step; x += step) {
    for (let y = -step + shiftY; y < H + step; y += step) {
      ctx.fillRect(x, y, 2, 2);
    }
  }

  // 2 Volumetric breathing rim-light orbs (Kurzgesagt cinema depth)
  const orb1X = W * (0.22 + Math.sin(globalSec * 0.4) * 0.09);
  const orb1Y = H * (0.25 + Math.cos(globalSec * 0.32) * 0.08);
  const g1 = ctx.createRadialGradient(orb1X, orb1Y, 10, orb1X, orb1Y, Math.max(W, H) * 0.42);
  g1.addColorStop(0, accent);
  g1.addColorStop(1, "rgba(0,0,0,0)");
  ctx.globalAlpha = 0.16;
  ctx.fillStyle = g1;
  ctx.fillRect(0, 0, W, H);

  const orb2X = W * (0.78 + Math.cos(globalSec * 0.36) * 0.09);
  const orb2Y = H * (0.74 + Math.sin(globalSec * 0.28) * 0.08);
  const g2 = ctx.createRadialGradient(orb2X, orb2Y, 10, orb2X, orb2Y, Math.max(W, H) * 0.4);
  g2.addColorStop(0, accent2);
  g2.addColorStop(1, "rgba(0,0,0,0)");
  ctx.globalAlpha = 0.14;
  ctx.fillStyle = g2;
  ctx.fillRect(0, 0, W, H);

  // Subtle floating micro-particles
  ctx.globalAlpha = 0.32;
  for (let i = 0; i < 12; i++) {
    const px = ((i * 197.3 + globalSec * (12 + (i % 4) * 5)) % (W + 40)) - 20;
    const py = ((i * 131.7 + Math.sin(globalSec * 0.8 + i) * 30) % H + H) % H;
    const rad = 1.6 + (i % 3) * 1.1;
    ctx.beginPath();
    ctx.arc(px, py, rad, 0, Math.PI * 2);
    ctx.fillStyle = i % 2 === 0 ? accent : accent2;
    ctx.fill();
  }

  ctx.restore();
}

export function drawMotionSceneBadgeV58(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  sceneIdx: number,
  totalScenes: number,
  localT: number,
  accent: string
) {
  const pop = easeOutBack(clamp01(localT / 0.42));
  const fs = Math.round(Math.min(W, H) * 0.025);
  const label = `${String(sceneIdx + 1).padStart(2, "0")} / ${String(totalScenes).padStart(2, "0")}`;
  const x = Math.round(W * 0.065);
  const y = Math.round(H * 0.13);

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(pop, pop);
  ctx.font = `900 ${fs}px "Cairo", "Inter", sans-serif`;
  const tw = ctx.measureText(label).width;
  const bw = tw + 26;
  const bh = Math.round(fs * 1.75);
  const r = Math.round(bh / 2);

  ctx.beginPath();
  ctx.moveTo(r, 0);
  ctx.lineTo(bw - r, 0);
  ctx.quadraticCurveTo(bw, 0, bw, r);
  ctx.lineTo(bw, bh - r);
  ctx.quadraticCurveTo(bw, bh, bw - r, bh);
  ctx.lineTo(r, bh);
  ctx.quadraticCurveTo(0, bh, 0, bh - r);
  ctx.lineTo(0, r);
  ctx.quadraticCurveTo(0, 0, r, 0);
  ctx.closePath();

  ctx.fillStyle = "rgba(15, 23, 42, 0.78)";
  ctx.fill();
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2;
  ctx.shadowColor = accent;
  ctx.shadowBlur = 12;
  ctx.stroke();
  ctx.shadowBlur = 0;

  ctx.fillStyle = "#ffffff";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(label, bw / 2, bh / 2 + 1);
  ctx.restore();
}

export function drawMotionGlassAiArtV58(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  W: number,
  H: number,
  localT: number,
  globalSec: number,
  accent: string
) {
  const isWide = W >= H;
  const cardW = Math.round(isWide ? W * 0.34 : W * 0.72);
  const cardH = Math.round(isWide ? H * 0.44 : H * 0.25);
  const cx = isWide ? W * 0.22 : W * 0.5;
  const cy = isWide ? H * 0.52 : H * 0.29;
  const pop = easeOutBack(clamp01(localT / 0.65));
  const floatY = Math.sin(globalSec * 1.8) * 5;

  ctx.save();
  ctx.translate(cx, cy + floatY);
  ctx.scale(pop, pop);

  // Glowing rim shadow
  ctx.shadowColor = accent;
  ctx.shadowBlur = 24;
  ctx.fillStyle = "rgba(15, 23, 42, 0.75)";
  const r = 18;
  const x = -cardW / 2;
  const y = -cardH / 2;

  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + cardW - r, y);
  ctx.quadraticCurveTo(x + cardW, y, x + cardW, y + r);
  ctx.lineTo(x + cardW, y + cardH - r);
  ctx.quadraticCurveTo(x + cardW, y + cardH, x + cardW - r, y + cardH);
  ctx.lineTo(x + r, y + cardH);
  ctx.quadraticCurveTo(x, y + cardH, x, y + cardH - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
  ctx.fill();
  ctx.shadowBlur = 0;

  // Clipped breathing image
  ctx.save();
  ctx.clip();
  const zoom = 1 + Math.sin(globalSec * 0.7) * 0.03;
  ctx.scale(zoom, zoom);
  ctx.drawImage(img, x, y, cardW, cardH);
  ctx.restore();

  // Crisp glass rim
  ctx.strokeStyle = "rgba(255, 255, 255, 0.35)";
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.restore();
}
