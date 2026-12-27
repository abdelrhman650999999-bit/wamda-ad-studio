// Whiteboard ULTRA 6.0 — Upgrade Pack 1 of 5
// Photorealistic Articulated Hand + Chisel Marker/Chalk Cursor & Diagonal Zig-Zag Line-Art Reveal

import { BoardSurface50, HandStyle50 } from "./whiteboardEngine50";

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

  const scale = Math.max(0.85, Math.min(2.1, canvasMinDim / 560));
  const microTilt = Math.sin(phase * 38) * 0.035;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.rotate(-0.24 + microTilt);

  // Realistic soft cast shadow on the board surface
  ctx.shadowColor = "rgba(15, 23, 42, 0.34)";
  ctx.shadowBlur = 16;
  ctx.shadowOffsetX = 7;
  ctx.shadowOffsetY = 10;

  const isChalk = style === "chalk_hand";

  // 1. Marker Nib / Chalk Tip touching (0, 0) exactly
  ctx.fillStyle = isChalk ? "#ffffff" : accent;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(8, 17);
  ctx.lineTo(1, 19);
  ctx.closePath();
  ctx.fill();

  // 2. Chisel Marker / Chalk Barrel
  if (isChalk) {
    const chalkGrad = ctx.createLinearGradient(1, 14, 15, 14);
    chalkGrad.addColorStop(0, "#f8fafc");
    chalkGrad.addColorStop(0.6, "#e2e8f0");
    chalkGrad.addColorStop(1, "#cbd5e1");
    ctx.fillStyle = chalkGrad;
    ctx.beginPath();
    ctx.moveTo(1, 16);
    ctx.lineTo(14, 14);
    ctx.lineTo(24, 72);
    ctx.lineTo(11, 74);
    ctx.closePath();
    ctx.fill();
  } else {
    // Tapered marker collar
    ctx.fillStyle = "#334155";
    ctx.beginPath();
    ctx.moveTo(1, 16);
    ctx.lineTo(11, 15);
    ctx.lineTo(16, 30);
    ctx.lineTo(3, 32);
    ctx.closePath();
    ctx.fill();

    // Marker body with glossy cylinder gradient
    const bodyGrad = ctx.createLinearGradient(3, 30, 22, 30);
    bodyGrad.addColorStop(0, "#f8fafc");
    bodyGrad.addColorStop(0.45, "#e2e8f0");
    bodyGrad.addColorStop(1, "#94a3b8");
    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    ctx.moveTo(3, 30);
    ctx.lineTo(18, 28);
    ctx.lineTo(30, 108);
    ctx.lineTo(14, 110);
    ctx.closePath();
    ctx.fill();

    // Accent color band & cap
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.moveTo(5, 38);
    ctx.lineTo(19, 36);
    ctx.lineTo(22, 54);
    ctx.lineTo(8, 56);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(13, 98);
    ctx.lineTo(29, 96);
    ctx.lineTo(31, 112);
    ctx.lineTo(15, 114);
    ctx.closePath();
    ctx.fill();
  }

  if (style !== "pen_only") {
    // Warm natural skin gradient
    const skinGrad = ctx.createLinearGradient(12, 36, 95, 130);
    skinGrad.addColorStop(0, "#fbd9b6");
    skinGrad.addColorStop(0.55, "#e9b688");
    skinGrad.addColorStop(1, "#d19361");

    const skinShadow = "#b97a49";

    // 3. Forearm & Studio Sleeve Cuff
    ctx.fillStyle = "#1e293b";
    ctx.beginPath();
    ctx.moveTo(58, 112);
    ctx.lineTo(106, 92);
    ctx.lineTo(154, 195);
    ctx.lineTo(94, 218);
    ctx.closePath();
    ctx.fill();

    // White inner shirt cuff accent
    ctx.fillStyle = "#f1f5f9";
    ctx.beginPath();
    ctx.moveTo(54, 105);
    ctx.lineTo(100, 86);
    ctx.lineTo(107, 96);
    ctx.lineTo(60, 115);
    ctx.closePath();
    ctx.fill();

    // 4. Back of Hand & Wrist
    ctx.fillStyle = skinGrad;
    ctx.strokeStyle = skinShadow;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(22, 52);
    ctx.bezierCurveTo(32, 36, 64, 40, 78, 58);
    ctx.bezierCurveTo(92, 74, 96, 88, 96, 94);
    ctx.lineTo(56, 110);
    ctx.bezierCurveTo(36, 102, 20, 84, 22, 52);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 5. Curled Middle & Ring Fingers supporting marker underneath
    ctx.shadowColor = "transparent";
    ctx.fillStyle = "#dfa574";
    for (let f = 0; f < 2; f++) {
      const fy = 58 + f * 15;
      ctx.beginPath();
      ctx.ellipse(26 + f * 4, fy, 15, 7.5, -0.22, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // 6. Index Finger pressing along marker barrel
    ctx.fillStyle = skinGrad;
    ctx.beginPath();
    ctx.moveTo(10, 32);
    ctx.bezierCurveTo(22, 26, 44, 34, 52, 48);
    ctx.bezierCurveTo(44, 56, 26, 54, 12, 46);
    ctx.bezierCurveTo(6, 42, 6, 35, 10, 32);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Index fingernail highlight
    ctx.fillStyle = "rgba(255, 245, 238, 0.72)";
    ctx.beginPath();
    ctx.ellipse(13, 38, 4.2, 2.8, -0.35, 0, Math.PI * 2);
    ctx.fill();

    // 7. Thumb gripping from the left side
    ctx.fillStyle = skinGrad;
    ctx.beginPath();
    ctx.moveTo(12, 54);
    ctx.bezierCurveTo(24, 50, 38, 58, 42, 72);
    ctx.bezierCurveTo(32, 78, 18, 74, 10, 66);
    ctx.bezierCurveTo(6, 62, 7, 56, 12, 54);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Subtle knuckle crease lines for natural realism
    ctx.strokeStyle = "rgba(146, 64, 14, 0.32)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(32, 40);
    ctx.quadraticCurveTo(35, 44, 32, 48);
    ctx.moveTo(26, 60);
    ctx.quadraticCurveTo(28, 64, 25, 68);
    ctx.stroke();
  }

  ctx.restore();
}

// Diagonal Zig-Zag Stroke-Reveal for High-Detail AI Line-Art Illustrations
export function drawIllustrationRevealUltra60(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  cx: number,
  cy: number,
  r: number,
  drawPhase: number,
  surface: BoardSurface50
): [number, number] | null {
  const box = r * 2.35;
  const ratio = Math.min(box / Math.max(1, img.naturalWidth), box / Math.max(1, img.naturalHeight));
  const dw = img.naturalWidth * ratio;
  const dh = img.naturalHeight * ratio;
  const sx = cx - dw / 2;
  const sy = cy - dh / 2;
  const p = Math.max(0, Math.min(1, drawPhase));

  ctx.save();

  // Diagonal progressive reveal polygon (top-left to bottom-right like a real artist sketching)
  const sweep = p * (dw + dh);
  ctx.beginPath();
  ctx.moveTo(sx, sy);
  ctx.lineTo(sx + Math.min(dw, sweep), sy);
  if (sweep > dw) {
    ctx.lineTo(sx + dw, sy + Math.min(dh, sweep - dw));
  }
  if (sweep > dh) {
    ctx.lineTo(sx + Math.min(dw, sweep - dh), sy + dh);
  }
  ctx.lineTo(sx, sy + Math.min(dh, sweep));
  ctx.closePath();
  ctx.clip();

  // Blend cleanly onto board texture (multiply hides pure white #FFFFFF on Whiteboard & Kraft!)
  if (surface === "whiteboard" || surface === "kraft") {
    ctx.globalCompositeOperation = "multiply";
  } else {
    // On dark Chalkboard/Blueprint, draw inside a subtle clean sketch paper card for high contrast
    ctx.fillStyle = "rgba(248, 250, 252, 0.94)";
    ctx.fillRect(sx - 8, sy - 8, dw + 16, dh + 16);
  }

  ctx.drawImage(img, sx, sy, dw, dh);
  ctx.restore();

  if (p >= 1) return null;

  // Compute realistic zig-zag hand tip position along the live diagonal reveal edge
  const zig = (Math.sin(p * 42) + 1) * 0.5;
  const minX = Math.max(sx, sx + sweep - dh);
  const maxX = Math.min(sx + dw, sx + sweep);
  const tipX = minX + (maxX - minX) * zig;
  const tipY = sy + sweep - (tipX - sx);
  return [
    Math.max(sx, Math.min(sx + dw, tipX)),
    Math.max(sy, Math.min(sy + dh, tipY)),
  ];
}
