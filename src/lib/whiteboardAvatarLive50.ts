// Whiteboard PRO 5.0 — Pack 13 Finale (Phases 61–65)
// Live Expressive Presenter Avatar Overlay: Talking Lip-Sync, Natural Eye Blinking & Gesture Accent Arcs

import { AvatarPose50 } from "./whiteboardAssets50";

export function drawAvatarLiveExpressions50(
  ctx: CanvasRenderingContext2D,
  pose: AvatarPose50,
  cx: number,
  cy: number,
  r: number,
  rawProgress: number,
  durationSec: number,
  inkColor: string,
  bgColor: string
): void {
  if (pose === "none" || rawProgress < 0.38) return;

  const tSec = rawProgress * Math.max(2, durationSec || 4);
  const fade = Math.min(1, (rawProgress - 0.38) / 0.12);

  ctx.save();
  ctx.globalAlpha = fade;
  ctx.strokeStyle = inkColor;
  ctx.fillStyle = inkColor;
  ctx.lineWidth = Math.max(2, r * 0.028);
  ctx.lineCap = "round";

  // 1. Natural Periodic Eye Blinking (blinks briefly every ~2.6s)
  const blinkCycle = tSec % 2.6;
  const isBlinking = blinkCycle > 2.42 && blinkCycle < 2.55;
  const eyeY = cy - r * 0.47;
  const eyeOffX = r * 0.1;
  const eyeR = Math.max(2.2, r * 0.036);

  for (const dir of [-1, 1]) {
    const ex = cx + dir * eyeOffX;
    if (isBlinking) {
      ctx.beginPath();
      ctx.moveTo(ex - eyeR * 1.3, eyeY);
      ctx.lineTo(ex + eyeR * 1.3, eyeY);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(ex, eyeY, eyeR, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 2. Voice-Cadence Lip-Sync Talking Mouth (active while narration/text plays 0.42..0.94)
  if (rawProgress >= 0.42 && rawProgress <= 0.94 && pose !== "thinking") {
    const syllable =
      Math.abs(Math.sin(tSec * 14.5)) * 0.65 + Math.abs(Math.sin(tSec * 23.0)) * 0.35;
    const mouthOpen = syllable > 0.25 ? syllable * r * 0.085 : 0;
    const mx = cx;
    const my = cy - r * 0.29;
    if (mouthOpen > 1.5) {
      ctx.fillStyle = bgColor;
      ctx.beginPath();
      ctx.ellipse(mx, my, r * 0.085, mouthOpen, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }

  // 3. Expressive Gesture Motion Arcs (waving/pointing/celebrating pulse)
  const pulse = (Math.sin(tSec * 7.5) + 1) * 0.5;
  if (pose === "celebrating") {
    ctx.globalAlpha = fade * (0.45 + pulse * 0.5);
    for (const dir of [-1, 1]) {
      const gx = cx + dir * r * 0.78;
      const gy = cy - r * 0.52;
      ctx.beginPath();
      ctx.arc(gx, gy, r * (0.1 + pulse * 0.04), -Math.PI * 0.8, -Math.PI * 0.2);
      ctx.stroke();
    }
  } else if (pose === "pointing" || pose === "explaining") {
    ctx.globalAlpha = fade * (0.4 + pulse * 0.55);
    const gx = cx + r * 0.86;
    const gy = cy - r * 0.12;
    ctx.beginPath();
    ctx.arc(gx, gy, r * (0.09 + pulse * 0.04), -0.7, 0.7);
    ctx.stroke();
  } else if (pose === "thinking") {
    // Subtle animated thought dots floating above head
    ctx.globalAlpha = fade * (0.45 + pulse * 0.5);
    const dots = [
      [cx + r * 0.34, cy - r * 0.68, r * 0.03],
      [cx + r * 0.44, cy - r * 0.78, r * 0.045],
      [cx + r * 0.56, cy - r * 0.88, r * 0.06],
    ];
    for (const [dx, dy, dr] of dots) {
      ctx.beginPath();
      ctx.arc(dx, dy - pulse * 4, dr, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  ctx.restore();
}
