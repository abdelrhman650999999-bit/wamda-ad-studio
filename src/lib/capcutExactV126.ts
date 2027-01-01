// WAMDA v126 CAPCUT-EXACT TOUCH, TIMELINE & WAKE-LOCK ENGINE
// Pure TypeScript, zero external dependencies, 100% browser-native & Realme 10 60fps safe.

export interface PipDragPosV126 {
  nx: number; // 0.08 .. 0.92 normalized canvas X
  ny: number; // 0.08 .. 0.92 normalized canvas Y
}

export interface ScreenWakeLockSentinelLike {
  release: () => Promise<void>;
}

/**
 * Prevents Android / mobile screens from locking during real-time MP4 export.
 */
export async function acquireScreenWakeLockV126(): Promise<ScreenWakeLockSentinelLike | null> {
  try {
    const nav = navigator as Navigator & {
      wakeLock?: { request: (type: "screen") => Promise<ScreenWakeLockSentinelLike> };
    };
    if (nav.wakeLock && typeof nav.wakeLock.request === "function") {
      return await nav.wakeLock.request("screen");
    }
  } catch {
    // Ignore on browsers that deny wakeLock
  }
  return null;
}

export async function releaseScreenWakeLockV126(
  sentinel: ScreenWakeLockSentinelLike | null
): Promise<void> {
  if (!sentinel) return;
  try {
    await sentinel.release();
  } catch {
    // Ignore already released sentinel
  }
}

/**
 * Converts a pointer event on <canvas> into clamped 0..1 normalized coordinates.
 */
export function computeCanvasNormPointV126(
  clientX: number,
  clientY: number,
  canvas: HTMLCanvasElement | null
): PipDragPosV126 | null {
  if (!canvas) return null;
  const rect = canvas.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return null;
  const nx = Math.max(0.08, Math.min(0.92, (clientX - rect.left) / rect.width));
  const ny = Math.max(0.08, Math.min(0.92, (clientY - rect.top) / rect.height));
  return { nx, ny };
}

/**
 * Maps a vertical normalized position (0..1) to CapCut-style Caption snap zones.
 */
export function normYToCaptionPosV126(ny: number): "top" | "center" | "bottom" {
  if (ny < 0.34) return "top";
  if (ny > 0.66) return "bottom";
  return "center";
}

/**
 * Maps pointer clientX across the filmstrip timeline container to exact playhead seconds.
 */
export function computeTimelineScrubSecV126(
  clientX: number,
  trackEl: HTMLElement | null,
  totalDuration: number
): number {
  if (!trackEl || totalDuration <= 0) return 0;
  const rect = trackEl.getBoundingClientRect();
  if (rect.width <= 0) return 0;
  const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
  return Number((ratio * totalDuration).toFixed(2));
}

/**
 * Draws a free-dragged PIP overlay at its exact finger-positioned (nx, ny) on the canvas.
 */
export function drawDraggedPipV126(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  t: number,
  startSec: number,
  endSec: number,
  scale: number,
  rounded: boolean,
  pos: PipDragPosV126,
  img: HTMLImageElement
): void {
  if (t < startSec || t > endSec) return;
  const iw = img.naturalWidth || img.width || 1;
  const ih = img.naturalHeight || img.height || 1;
  const maxW = W * Math.max(0.18, Math.min(0.75, scale || 0.38));
  const drawW = maxW;
  const drawH = Math.min(H * 0.72, (drawW * ih) / iw);
  const cx = pos.nx * W;
  const cy = pos.ny * H;
  const x = Math.max(8, Math.min(W - drawW - 8, cx - drawW / 2));
  const y = Math.max(8, Math.min(H - drawH - 8, cy - drawH / 2));
  const r = rounded ? Math.min(22, drawW * 0.1) : 4;

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + drawW - r, y);
  ctx.quadraticCurveTo(x + drawW, y, x + drawW, y + r);
  ctx.lineTo(x + drawW, y + drawH - r);
  ctx.quadraticCurveTo(x + drawW, y + drawH, x + drawW - r, y + drawH);
  ctx.lineTo(x + r, y + drawH);
  ctx.quadraticCurveTo(x, y + drawH, x, y + drawH - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
  ctx.clip();
  ctx.drawImage(img, x, y, drawW, drawH);
  ctx.restore();

  // Subtle crisp CapCut-style border
  ctx.save();
  ctx.strokeStyle = "rgba(255,255,255,0.45)";
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, drawW, drawH);
  ctx.restore();
}
