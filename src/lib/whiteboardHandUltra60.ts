// Whiteboard Cinema Director 15.0 — Real Photorealistic Hand + True Ink-Contour Stroke Tracer
// Samples actual dark ink pixels of each AI drawing and traces a connected nearest-neighbor artist path!
// Preserves bright whites cleanly in colored Pixar 3D & Storybook art styles without grid bleed-through.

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

export function preloadRealHandImage90(): Promise<void> {
  const img = getRealHandImage();
  if (!img || (img.complete && img.naturalWidth > 0)) return Promise.resolve();
  return new Promise((resolve) => {
    const done = () => resolve();
    img.addEventListener("load", done, { once: true });
    img.addEventListener("error", done, { once: true });
    setTimeout(done, 2500);
  });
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

// Cache traced normalized ink contour points ([nx, ny] in 0..1) per image src
const inkPathCache = new Map<string, Array<[number, number]>>();

function getOrTraceInkPath14(img: HTMLImageElement): Array<[number, number]> {
  const key = img.src;
  const cached = inkPathCache.get(key);
  if (cached) return cached;

  const G = 42;
  const pts: Array<[number, number]> = [];
  try {
    const off = document.createElement("canvas");
    off.width = G;
    off.height = G;
    const octx = off.getContext("2d", { willReadFrequently: true });
    if (octx) {
      octx.fillStyle = "#ffffff";
      octx.fillRect(0, 0, G, G);
      octx.drawImage(img, 0, 0, G, G);
      const data = octx.getImageData(0, 0, G, G).data;

      // Collect non-white ink cells (luminance < 226)
      const rawCells: Array<[number, number]> = [];
      for (let y = 0; y < G; y++) {
        for (let x = 0; x < G; x++) {
          const i = (y * G + x) * 4;
          const lum = data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114;
          if (lum < 226) {
            rawCells.push([(x + 0.5) / G, (y + 0.5) / G]);
          }
        }
      }

      if (rawCells.length > 6) {
        // Order ink cells using greedy nearest-neighbor contour tracing starting from top-most ink pixel!
        const used = new Uint8Array(rawCells.length);
        let cur = 0;
        used[cur] = 1;
        pts.push(rawCells[cur]);

        const maxPts = Math.min(rawCells.length, 320);
        const stepStride = Math.max(1, Math.floor(rawCells.length / maxPts));

        for (let step = 1; step < rawCells.length; step++) {
          const [cx, cy] = rawCells[cur];
          let bestIdx = -1;
          let bestDist = 999;
          for (let j = 0; j < rawCells.length; j++) {
            if (used[j]) continue;
            const dx = rawCells[j][0] - cx;
            const dy = rawCells[j][1] - cy;
            const d = dx * dx + dy * dy;
            if (d < bestDist) {
              bestDist = d;
              bestIdx = j;
              if (d < 0.0012) break;
            }
          }
          if (bestIdx === -1) break;
          used[bestIdx] = 1;
          cur = bestIdx;
          if (step % stepStride === 0 || step === rawCells.length - 1) {
            pts.push(rawCells[cur]);
          }
        }
      }
    }
  } catch {
    // CORS or canvas fallback
  }

  // Fallback organic zig-zag path if image had no extractable pixels
  if (pts.length < 6) {
    for (let i = 0; i <= 36; i++) {
      const t = i / 36;
      pts.push([0.15 + 0.7 * ((Math.sin(t * 14) + 1) * 0.5), 0.12 + 0.76 * t]);
    }
  }

  inkPathCache.set(key, pts);
  return pts;
}

// Cinema Director 15.0: True Ink-Contour Stroke Reveal + Clean White-Preserving Compositing for Pixar 3D & Storybook
export function drawIllustrationRevealUltra60(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  cx: number,
  cy: number,
  r: number,
  drawPhase: number,
  surface: BoardSurface50,
  preserveWhites = false
): [number, number] | null {
  const box = r * 2.95;
  const ratio = Math.min(box / Math.max(1, img.naturalWidth), box / Math.max(1, img.naturalHeight));
  const dw = img.naturalWidth * ratio;
  const dh = img.naturalHeight * ratio;
  const sx = cx - dw / 2;
  const sy = cy - dh / 2;
  const p = Math.max(0, Math.min(1, drawPhase));
  if (p <= 0.005) return null;

  const drawCleanImage = () => {
    if (preserveWhites) {
      // Clean white-preserving rounded card with subtle studio shadow so Pixar 3D / Storybook pops cleanly
      const rad = Math.max(12, Math.min(dw, dh) * 0.07);
      ctx.save();
      ctx.shadowColor = "rgba(15, 23, 42, 0.14)";
      ctx.shadowBlur = 18;
      ctx.shadowOffsetY = 8;
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      if (typeof ctx.roundRect === "function") {
        ctx.roundRect(sx, sy, dw, dh, rad);
      } else {
        ctx.rect(sx, sy, dw, dh);
      }
      ctx.fill();
      ctx.restore();

      ctx.save();
      ctx.beginPath();
      if (typeof ctx.roundRect === "function") {
        ctx.roundRect(sx, sy, dw, dh, rad);
      } else {
        ctx.rect(sx, sy, dw, dh);
      }
      ctx.clip();
      ctx.drawImage(img, sx, sy, dw, dh);
      ctx.restore();
      return;
    }

    if (surface === "whiteboard" || surface === "kraft") {
      ctx.globalCompositeOperation = "multiply";
    } else {
      ctx.fillStyle = "rgba(248, 250, 252, 0.96)";
      ctx.fillRect(sx - 6, sy - 6, dw + 12, dh + 12);
    }
    ctx.drawImage(img, sx, sy, dw, dh);
  };

  // Once finished drawing, render crisp full image directly with zero clip overhead
  if (p >= 0.99) {
    ctx.save();
    drawCleanImage();
    ctx.restore();
    return null;
  }

  const inkPts = getOrTraceInkPath14(img);
  const exactIdx = p * (inkPts.length - 1);
  const count = Math.max(1, Math.floor(exactIdx));
  const frac = exactIdx - Math.floor(exactIdx);

  // Brush radius proportional to image size so traced strokes fuse seamlessly without gaps
  const brushR = Math.max(16, Math.min(dw, dh) * 0.125);

  ctx.save();
  ctx.beginPath();
  for (let i = 0; i <= count; i++) {
    const px = sx + inkPts[i][0] * dw;
    const py = sy + inkPts[i][1] * dh;
    ctx.moveTo(px + brushR, py);
    ctx.arc(px, py, brushR, 0, Math.PI * 2);
  }
  ctx.clip();
  drawCleanImage();
  ctx.restore();

  // Interpolate exact smooth hand tip along the real ink contour!
  const pA = inkPts[Math.min(inkPts.length - 1, count)];
  const pB = inkPts[Math.min(inkPts.length - 1, count + 1)];
  const tipX = sx + (pA[0] + (pB[0] - pA[0]) * frac) * dw;
  const tipY = sy + (pA[1] + (pB[1] - pA[1]) * frac) * dh;
  return [tipX, tipY];
}
