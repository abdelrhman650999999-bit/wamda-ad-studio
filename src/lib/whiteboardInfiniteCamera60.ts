// Whiteboard ULTRA 6.0 — Upgrade Pack 3 of 5
// True Infinite Whiteboard Camera (VideoScribe Physical Panning + Finale Full-Board Zoom-Out)

import { DOODLES_50, WbProject50 } from "./whiteboardEngine50";

function easeInOutCubic(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

export interface InfiniteCamState60 {
  panOffsetX: number;
  panOffsetY: number;
  gridShiftX: number;
  gridShiftY: number;
  isPanningIn: boolean;
  panProgress: number;
  finaleZoomBlend: number; // 0 = normal scene, 0..1 = zooming out to full board overview
}

export function computeInfiniteCamState60(
  sceneIdx: number,
  totalScenes: number,
  rawProgress: number,
  w: number,
  h: number
): InfiniteCamState60 {
  // Pan-in glide on scenes > 0 during first 14% of scene
  const isPanningIn = sceneIdx > 0 && rawProgress < 0.15;
  const panP = isPanningIn ? easeInOutCubic(rawProgress / 0.15) : 1;

  // Alternate horizontal & diagonal panning directions like VideoScribe
  const dirPattern = sceneIdx % 3;
  const fromX = dirPattern === 1 ? w * 0.72 : dirPattern === 2 ? -w * 0.65 : w * 0.45;
  const fromY = dirPattern === 2 ? h * 0.45 : dirPattern === 0 ? -h * 0.42 : 0;

  const panOffsetX = isPanningIn ? fromX * (1 - panP) : 0;
  const panOffsetY = isPanningIn ? fromY * (1 - panP) : 0;

  // Cumulative world grid shift so the whiteboard background physically slides
  const worldX = sceneIdx * w * 0.48 - panOffsetX;
  const worldY = (sceneIdx % 2) * h * 0.25 - panOffsetY;

  // Finale Zoom-Out on the last scene (last 18% of final scene) when >= 2 scenes exist
  const isLast = totalScenes >= 2 && sceneIdx === totalScenes - 1;
  const finaleZoomBlend =
    isLast && rawProgress > 0.82 ? easeInOutCubic((rawProgress - 0.82) / 0.16) : 0;

  return {
    panOffsetX,
    panOffsetY,
    gridShiftX: worldX,
    gridShiftY: worldY,
    isPanningIn,
    panProgress: panP,
    finaleZoomBlend,
  };
}

export function drawInfiniteBoardFinale60(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  project: WbProject50,
  blend: number,
  bgColor: string,
  gridColor: string,
  inkColor: string,
  textColor: string,
  fontFamily: string
): void {
  if (blend <= 0.01) return;

  const total = project.scenes.length;
  const cols = w > h ? Math.min(4, Math.ceil(Math.sqrt(total))) : Math.min(2, total);
  const rows = Math.ceil(total / cols);

  const emojiMap = new Map<string, string>();
  for (const d of DOODLES_50) emojiMap.set(d.id, d.emoji);

  ctx.save();
  ctx.globalAlpha = Math.min(1, blend * 1.15);

  // Full zoomed-out infinite board canvas
  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, w, h);

  // Fine zoomed-out grid
  const step = Math.max(14, Math.round(Math.min(w, h) * 0.025));
  ctx.strokeStyle = gridColor;
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = 0; x < w; x += step) {
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
  }
  for (let y = 0; y < h; y += step) {
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
  }
  ctx.stroke();

  // Zoom-out scale animation (1.28 -> 1.00)
  const zoomScale = 1.28 - 0.28 * blend;
  ctx.translate(w / 2, h / 2);
  ctx.scale(zoomScale, zoomScale);
  ctx.translate(-w / 2, -h / 2);

  const padX = w * 0.07;
  const padTop = h * 0.13;
  const padBot = h * 0.1;
  const gapX = w * 0.04;
  const gapY = h * 0.04;
  const availW = w - padX * 2 - gapX * (cols - 1);
  const availH = h - padTop - padBot - gapY * (rows - 1);
  const cardW = availW / cols;
  const cardH = Math.min(availH / rows, cardW * 1.15);

  const startY = padTop + (availH - (cardH * rows + gapY * (rows - 1))) / 2;

  // Header Title on the zoomed-out board
  ctx.fillStyle = inkColor;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const headFont = Math.max(15, Math.round(Math.min(w, h) * 0.036));
  ctx.font = `900 ${headFont}px ${fontFamily}`;
  ctx.fillText(project.brandTag || "Wamda Whiteboard", w / 2, padTop * 0.52);

  // Draw connecting hand-drawn dashed arrows between cards
  const centers: Array<[number, number]> = [];
  for (let i = 0; i < total; i++) {
    const r = Math.floor(i / cols);
    const c = i % cols;
    const x = padX + c * (cardW + gapX);
    const y = startY + r * (cardH + gapY);
    centers.push([x + cardW / 2, y + cardH / 2]);
  }

  ctx.strokeStyle = inkColor;
  ctx.lineWidth = Math.max(2, Math.min(w, h) * 0.004);
  ctx.setLineDash([6, 5]);
  for (let i = 0; i < centers.length - 1; i++) {
    const [x1, y1] = centers[i];
    const [x2, y2] = centers[i + 1];
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }
  ctx.setLineDash([]);

  // Draw each scene card on the master board
  for (let i = 0; i < total; i++) {
    const sc = project.scenes[i];
    const r = Math.floor(i / cols);
    const c = i % cols;
    const x = padX + c * (cardW + gapX);
    const y = startY + r * (cardH + gapY);

    ctx.fillStyle = bgColor;
    ctx.strokeStyle = inkColor;
    ctx.lineWidth = Math.max(2, Math.min(w, h) * 0.0045);
    ctx.beginPath();
    if (typeof ctx.roundRect === "function") {
      ctx.roundRect(x, y, cardW, cardH, 14);
    } else {
      ctx.rect(x, y, cardW, cardH);
    }
    ctx.fill();
    ctx.stroke();

    // Number badge
    const badgeR = Math.max(10, Math.min(cardW, cardH) * 0.11);
    ctx.fillStyle = inkColor;
    ctx.beginPath();
    ctx.arc(x + badgeR + 8, y + badgeR + 8, badgeR, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.font = `900 ${Math.round(badgeR * 1.05)}px ${fontFamily}`;
    ctx.fillText(String(i + 1), x + badgeR + 8, y + badgeR + 9);

    // Emoji icon
    const em = emojiMap.get(sc.doodle) || "✍️";
    ctx.font = `${Math.round(Math.min(cardW, cardH) * 0.28)}px sans-serif`;
    ctx.fillText(em, x + cardW / 2, y + cardH * 0.36);

    // Short scene title
    ctx.fillStyle = textColor;
    const tSize = Math.max(10, Math.round(Math.min(cardW, cardH) * 0.12));
    ctx.font = `800 ${tSize}px ${fontFamily}`;
    const shortTitle = (sc.title || "").trim().slice(0, 22);
    ctx.fillText(shortTitle, x + cardW / 2, y + cardH * 0.72, cardW - 14);
  }

  ctx.restore();
}
