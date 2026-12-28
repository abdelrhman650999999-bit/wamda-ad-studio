// Whiteboard PRO-MAX 8.0 — Studio-Grade Realistic SVG Hand + Marker & Smooth Line-Art Reveal
// Exact nib anchored at (0, 0) with natural tripod pen grip — ZERO deformed oval claws!

import { BoardSurface50, HandStyle50 } from "./whiteboardEngine50";

const handSvgCache = new Map<string, HTMLImageElement>();

function buildRealisticHandSvgDataUrl(style: HandStyle50, accent: string): string {
  const isChalk = style === "chalk_hand";
  const penOnly = style === "pen_only";
  const nibColor = isChalk ? "#f8fafc" : accent || "#0f172a";
  const bandColor = isChalk ? "#cbd5e1" : accent || "#2563eb";

  // ViewBox 280x280 with exact marker nib tip at (12, 12) so offset is (-12, -12)
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="280" height="280" viewBox="0 0 280 280">
  <defs>
    <linearGradient id="skinMain" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#fde0c2"/>
      <stop offset="55%" stop-color="#eab68a"/>
      <stop offset="100%" stop-color="#ce8f5c"/>
    </linearGradient>
    <linearGradient id="skinDark" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#dfa474"/>
      <stop offset="100%" stop-color="#b87644"/>
    </linearGradient>
    <linearGradient id="barrel" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="50%" stop-color="#e2e8f0"/>
      <stop offset="100%" stop-color="#94a3b8"/>
    </linearGradient>
    <filter id="softShadow" x="-15%" y="-15%" width="140%" height="140%">
      <feDropShadow dx="6" dy="10" stdDeviation="6" flood-color="#0f172a" flood-opacity="0.28"/>
    </filter>
  </defs>
  <g filter="url(#softShadow)">
    ${
      penOnly
        ? `
    <!-- Clean Sleek Whiteboard Marker Only -->
    <polygon points="12,12 24,25 18,31" fill="${nibColor}"/>
    <polygon points="18,31 24,25 38,39 30,47" fill="#334155"/>
    <polygon points="30,47 38,39 112,113 96,129" fill="url(#barrel)" stroke="#64748b" stroke-width="1.2"/>
    <polygon points="44,61 52,53 72,73 60,85" fill="${bandColor}"/>
    <polygon points="96,129 112,113 122,123 106,139" fill="${bandColor}"/>
    `
        : `
    <!-- 1. Sleeve & Shirt Cuff (Bottom Right, clean & out of the way of Arabic RTL text) -->
    <path d="M138,162 L198,118 L278,218 L212,276 Z" fill="#1e293b"/>
    <path d="M128,154 L188,110 L199,122 L139,166 Z" fill="#f8fafc"/>

    <!-- 2. Marker / Chalk Body passing naturally through the tripod grip -->
    <polygon points="12,12 25,24 19,30" fill="${nibColor}"/>
    ${
      isChalk
        ? `<polygon points="19,30 25,24 98,94 84,108" fill="url(#barrel)" stroke="#cbd5e1" stroke-width="1"/>`
        : `
    <polygon points="19,30 25,24 39,37 31,45" fill="#1e293b"/>
    <polygon points="31,45 39,37 128,122 112,138" fill="url(#barrel)" stroke="#94a3b8" stroke-width="1"/>
    <polygon points="43,57 51,49 72,69 60,81" fill="${bandColor}"/>
    `
    }

    <!-- 3. Curled Middle, Ring & Pinky Fingers supporting underneath -->
    <path d="M52,82 C42,92 48,114 66,118 L106,124 C118,122 122,106 112,96 Z" fill="url(#skinDark)" stroke="#9a5c30" stroke-width="1.2"/>
    <path d="M62,108 C54,118 62,136 80,140 L118,144 C130,140 132,124 120,116 Z" fill="url(#skinDark)" stroke="#9a5c30" stroke-width="1.2"/>
    <path d="M78,132 C72,142 82,158 100,160 L132,162 C142,156 142,142 130,136 Z" fill="url(#skinDark)" stroke="#9a5c30" stroke-width="1.2"/>

    <!-- 4. Palm & Back of Hand -->
    <path d="M72,56 C98,42 134,50 158,76 C178,96 188,114 186,120 L136,158 C108,154 84,132 72,96 Z" fill="url(#skinMain)" stroke="#a6683b" stroke-width="1.3"/>

    <!-- 5. Index Finger resting naturally on top of the marker -->
    <path d="M36,40 C50,30 78,34 104,54 C114,62 112,76 98,78 C78,78 54,66 36,54 C30,50 30,44 36,40 Z" fill="url(#skinMain)" stroke="#a6683b" stroke-width="1.3"/>
    <!-- Index Fingernail -->
    <ellipse cx="42" cy="46" rx="6" ry="3.6" transform="rotate(28 42 46)" fill="#fff5eb" opacity="0.82"/>

    <!-- 6. Thumb wrapping naturally from the front-left side of the marker -->
    <path d="M32,64 C44,54 68,58 84,74 C92,82 88,96 74,98 C56,98 38,88 28,76 C24,71 26,67 32,64 Z" fill="url(#skinMain)" stroke="#a6683b" stroke-width="1.3"/>
    <!-- Thumb Fingernail -->
    <ellipse cx="36" cy="70" rx="5.5" ry="3.4" transform="rotate(22 36 70)" fill="#fff5eb" opacity="0.78"/>

    <!-- 7. Subtle Natural Knuckle & Crease Lines -->
    <path d="M68,46 Q74,52 70,58" fill="none" stroke="#9a5c30" stroke-width="1.2" opacity="0.45"/>
    <path d="M58,72 Q62,78 58,84" fill="none" stroke="#9a5c30" stroke-width="1.2" opacity="0.45"/>
    `
    }
  </g>
</svg>`;

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function getCachedHandImg(style: HandStyle50, accent: string): HTMLImageElement | null {
  if (typeof Image === "undefined") return null;
  const key = `${style}__${accent}`;
  let img = handSvgCache.get(key);
  if (!img) {
    img = new Image();
    img.src = buildRealisticHandSvgDataUrl(style, accent);
    handSvgCache.set(key, img);
  }
  return img;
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

  const scale = Math.max(0.62, Math.min(1.35, canvasMinDim / 640));
  const microTilt = Math.sin(phase * 34) * 0.025;
  const img = getCachedHandImg(style, accent);

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.rotate(microTilt);

  if (img && img.complete && img.naturalWidth > 0) {
    // Exact marker nib tip in SVG is at (12, 12), so translate by (-12, -12)
    ctx.drawImage(img, -12, -12, 240, 240);
  } else {
    // Instant crisp fallback marker tip while SVG decodes (first frame only)
    ctx.fillStyle = style === "chalk_hand" ? "#ffffff" : accent;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(14, 10);
    ctx.lineTo(8, 16);
    ctx.closePath();
    ctx.fill();
  }

  ctx.restore();
}

// Smooth Studio Line-Art Reveal for AI VideoScribe Illustrations
export function drawIllustrationRevealUltra60(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  cx: number,
  cy: number,
  r: number,
  drawPhase: number,
  surface: BoardSurface50
): [number, number] | null {
  const box = r * 2.55;
  const ratio = Math.min(box / Math.max(1, img.naturalWidth), box / Math.max(1, img.naturalHeight));
  const dw = img.naturalWidth * ratio;
  const dh = img.naturalHeight * ratio;
  const sx = cx - dw / 2;
  const sy = cy - dh / 2;
  const p = Math.max(0, Math.min(1, drawPhase));
  if (p <= 0.005) return null;

  ctx.save();

  // Diagonal progressive reveal polygon (top-right to bottom-left feels natural for Arabic boards!)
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

  // Multiply blends pure white #FFFFFF seamlessly onto whiteboard/kraft so ZERO white box ever appears!
  if (surface === "whiteboard" || surface === "kraft") {
    ctx.globalCompositeOperation = "multiply";
  } else {
    ctx.fillStyle = "rgba(248, 250, 252, 0.95)";
    ctx.fillRect(sx - 6, sy - 6, dw + 12, dh + 12);
  }

  ctx.drawImage(img, sx, sy, dw, dh);
  ctx.restore();

  if (p >= 1) return null;

  // Smooth zig-zag hand tip position along the live diagonal reveal edge
  const zig = (Math.sin(p * 38) + 1) * 0.5;
  const minX = Math.max(sx, sx + dw - sweep);
  const maxX = Math.min(sx + dw, sx + dw - (sweep - dh));
  const tipX = minX + (maxX - minX) * zig;
  const tipY = sy + sweep - (sx + dw - tipX);
  return [tipX, Math.max(sy, Math.min(sy + dh, tipY))];
}
