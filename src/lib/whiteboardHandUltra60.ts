// Whiteboard REAL-HAND 9.0 — Photorealistic Transparent Human Hand Holding Marker (/wb-real-hand.png)
// Exact chisel marker nib anchored pixel-for-pixel at (0.0092 * W, 0.0841 * H)

import { BoardSurface50, HandStyle50 } from "./whiteboardEngine50";

let realHandImg: HTMLImageElement | null = null;

function getRealHandImage(): HTMLImageElement | null {
  if (typeof Image === "undefined") return null;
  if (!realHandImg) {
    realHandImg = new Image();
    realHandImg.src = "/wb-real-hand.png";
  }
  return realHandImg;
}

export function preloadRealHandImage90(): void {
  getRealHandImage();
}

export function drawHandUltra60(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  style: HandStyle50,
  accent: string,
  canvasMinDim: number,
  phase = 0
): void {
  if (style === "none") return;

  const microTilt = Math.sin(phase * 28) * 0.018;

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(microTilt);

  if (style === "pen_only") {
    const sc = Math.max(0.75, Math.min(1.4, canvasMinDim / 600));
    ctx.scale(sc, sc);
    ctx.shadowColor = "rgba(15, 23, 42, 0.25)";
    ctx.shadowBlur = 10;
    ctx.shadowOffsetX = 4;
    ctx.shadowOffsetY = 6;
    ctx.fillStyle = accent || "#0f172a";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(14, 7);
    ctx.lineTo(9, 14);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#1e293b";
    ctx.beginPath();
    ctx.moveTo(9, 14);
    ctx.lineTo(14, 7);
    ctx.lineTo(118, 68);
    ctx.lineTo(106, 82);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    return;
  }

  const img = getRealHandImage();
  if (img && img.complete && img.naturalWidth > 0) {
    // Proportional realistic hand size relative to canvas
    const targetH = Math.max(210, Math.min(430, canvasMinDim * 0.56));
    const targetW = targetH * (img.naturalWidth / img.naturalHeight);
    // Exact measured chisel marker nib in /wb-real-hand.png: (0.0092, 0.0841)
    const offsetX = -targetW * 0.0092;
    const offsetY = -targetH * 0.0841;

    ctx.shadowColor = "rgba(15, 23, 42, 0.24)";
    ctx.shadowBlur = 14;
    ctx.shadowOffsetX = 6;
    ctx.shadowOffsetY = 10;

    ctx.drawImage(img, offsetX, offsetY, targetW, targetH);
  }

  ctx.restore();
}

// Smooth Studio Line-Art Reveal for AI VideoScribe Illustrations (Large & Crisp)
export function drawIllustrationRevealUltra60(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  cx: number,
  cy: number,
  r: number,
  drawPhase: number,
  surface: BoardSurface50
): [number, number] | null {
  const box = r * 2.95;
  const ratio = Math.min(box / Math.max(1, img.naturalWidth), box / Math.max(1, img.naturalHeight));
  const dw = img.naturalWidth * ratio;
  const dh = img.naturalHeight * ratio;
  const sx = cx - dw / 2;
  const sy = cy - dh / 2;
  const p = Math.max(0, Math.min(1, drawPhase));
  if (p <= 0.005) return null;

  ctx.save();

  // Diagonal progressive reveal polygon (top-right to bottom-left matching natural right-hand motion!)
  const sweep = p * (dw + dh);
  ctx.beginPath();
  ctx.moveTo(sx + dw, sy);
  ctx.lineTo(sx + dw - Math.min(dw, sweep), sy);
  if (sweep > dw) {
    ctx.lineTo(sx, sy + Math.min(dh, sweep - dw));
  }
  if (sweep > dh) {
    ctx.lineTo(sx + dw - Math.min(dw, sweep - dh), sy + dh);
  }
  ctx.lineTo(sx + dw, sy + Math.min(dh, sweep));
  ctx.closePath();
  ctx.clip();

  // Multiply hides pure solid #FFFFFF background on Whiteboard & Kraft -> looks like real ink on board!
  if (surface === "whiteboard" || surface === "kraft") {
    ctx.globalCompositeOperation = "multiply";
  } else {
    ctx.fillStyle = "rgba(248, 250, 252, 0.96)";
    ctx.fillRect(sx - 6, sy - 6, dw + 12, dh + 12);
  }

  ctx.drawImage(img, sx, sy, dw, dh);
  ctx.restore();

  if (p >= 1) return null;

  // Realistic zig-zag marker tip position along the live reveal edge
  const zig = (Math.sin(p * 34) + 1) * 0.5;
  const minX = Math.max(sx, sx + dw - sweep);
  const maxX = Math.min(sx + dw, sx + dw - (sweep - dh));
  const tipX = minX + (maxX - minX) * zig;
  const tipY = sy + sweep - (sx + dw - tipX);
  return [tipX, Math.max(sy, Math.min(sy + dh, tipY))];
}
