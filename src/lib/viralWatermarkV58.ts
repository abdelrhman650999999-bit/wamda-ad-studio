// ============================================================================
// WAMDA AD STUDIO V58 — VIRAL FREE-TIER WATERMARK & COMMERCIAL PRO GATE
// Zero Dependencies • ES5-Safe TypeScript
// - Paying PRO / Owner VIP users (localStorage wamda_pro === "1") export 100% CLEAN
// - Free-tier users get a sleek, glowing "✦ صُنع بواسطة ومضة ستوديو PRO" badge
//   so every free video shared on TikTok/Reels markets the app organically!
// ============================================================================

export function isUserProActive(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem("wamda_pro") === "1";
  } catch {
    return false;
  }
}

export function drawViralFreeWatermarkV58(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  globalSec: number,
  isLightBg: boolean
) {
  if (isUserProActive()) return; // 100% clean export for PRO / Owner VIP!

  const isWide = W >= H;
  const label = "✦ صُنع بواسطة ومضة ستوديو PRO";
  const fs = Math.round(Math.min(W, H) * (isWide ? 0.021 : 0.025));

  ctx.save();
  ctx.font = `900 ${fs}px "Cairo", "Tajawal", sans-serif`;
  ctx.direction = "rtl";
  const tw = ctx.measureText(label).width;
  const padX = Math.round(fs * 0.9);
  const bw = tw + padX * 2;
  const bh = Math.round(fs * 1.9);

  // Reels/Shorts safe corner (top-center-right below header or bottom-right above safe zone)
  const bx = isWide ? W - bw - Math.round(W * 0.03) : Math.round((W - bw) / 2);
  const by = isWide ? H - bh - Math.round(H * 0.035) : Math.round(H * 0.115);

  const pulse = 0.88 + Math.sin(globalSec * 2.4) * 0.1;
  ctx.globalAlpha = pulse;

  // Sleek glass pill
  const r = Math.round(bh / 2);
  ctx.beginPath();
  ctx.moveTo(bx + r, by);
  ctx.lineTo(bx + bw - r, by);
  ctx.quadraticCurveTo(bx + bw, by, bx + bw, by + r);
  ctx.lineTo(bx + bw, by + bh - r);
  ctx.quadraticCurveTo(bx + bw, by + bh, bx + bw - r, by + bh);
  ctx.lineTo(bx + r, by + bh);
  ctx.quadraticCurveTo(bx, by + bh, bx, by + bh - r);
  ctx.lineTo(bx, by + r);
  ctx.quadraticCurveTo(bx, by, bx + r, by);
  ctx.closePath();

  ctx.fillStyle = isLightBg ? "rgba(15, 23, 42, 0.82)" : "rgba(15, 23, 42, 0.72)";
  ctx.fill();
  ctx.strokeStyle = "rgba(250, 204, 21, 0.65)";
  ctx.lineWidth = 1.8;
  ctx.stroke();

  ctx.fillStyle = "#fef08a";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(label, bx + bw / 2, by + bh / 2 + 1);
  ctx.restore();
}
