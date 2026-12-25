// Ultra Cinema Visual FX & Pro Animation Engine for Whiteboard & Motion Graphics PRO (V43)
// Zero external dependencies, 100% ES5-safe TypeScript, RTL Arabic + LTR English ready!

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - clamp01(t), 3);
}

function drawRounded(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

// 1. After-Effects-Style 3-Layer Parallax Particles & Geometric Shapes (Motion Graphics)
export function drawMotionParallaxFx(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  globalSec: number,
  accent: string,
  accent2: string,
  isLight: boolean
): void {
  ctx.save();

  // Diagonal cinematic volumetric light beams
  for (let b = 0; b < 2; b++) {
    const bx = W * (0.2 + b * 0.55 + Math.sin(globalSec * 0.22 + b * 2.1) * 0.12);
    const beamGrad = ctx.createLinearGradient(bx - 120, 0, bx + 160, H);
    beamGrad.addColorStop(0, "rgba(0,0,0,0)");
    beamGrad.addColorStop(0.5, isLight ? `${accent}12` : `${b === 0 ? accent : accent2}18`);
    beamGrad.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = beamGrad;
    ctx.beginPath();
    ctx.moveTo(bx - 90, 0);
    ctx.lineTo(bx + 90, 0);
    ctx.lineTo(bx + 240, H);
    ctx.lineTo(bx + 60, H);
    ctx.closePath();
    ctx.fill();
  }

  // 22 deterministic parallax floating particles (dots, rings, diamonds)
  const count = 22;
  for (let i = 0; i < count; i++) {
    const seed = i * 137.508;
    const depth = (i % 3) + 1; // 1 = far, 2 = mid, 3 = near
    const speed = 12 * depth;
    const px = ((seed * 3.7 + globalSec * speed * (i % 2 === 0 ? 0.55 : -0.35)) % (W + 80) + (W + 80)) % (W + 80) - 40;
    const py = ((seed * 5.3 - globalSec * speed * 0.7) % (H + 80) + (H + 80)) % (H + 80) - 40;
    const size = (2.5 + (i % 4) * 1.8) * (depth * 0.55);
    const pulse = 0.45 + 0.55 * Math.sin(globalSec * (1.4 + (i % 3) * 0.5) + i);

    ctx.globalAlpha = (isLight ? 0.22 : 0.34) * pulse;
    const col = i % 2 === 0 ? accent : accent2;
    ctx.fillStyle = col;
    ctx.strokeStyle = col;

    if (i % 3 === 0) {
      // Glowing soft orb
      ctx.beginPath();
      ctx.arc(px, py, size, 0, Math.PI * 2);
      ctx.fill();
    } else if (i % 3 === 1) {
      // Hollow crisp ring
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(px, py, size * 1.4, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      // Rotating diamond
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(globalSec * 0.8 + i);
      ctx.lineWidth = 1.6;
      ctx.strokeRect(-size, -size, size * 2, size * 2);
      ctx.restore();
    }
  }

  ctx.restore();
}

// 2. Pro 3D-Style Glassmorphism Card with Sweeping Specular Sheen (Motion Graphics)
export function drawProGlassCard(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  baseFill: string,
  borderColor: string,
  globalSec: number,
  phaseOffset: number,
  isLight: boolean
): void {
  ctx.save();

  // Deep ambient elevation shadow
  ctx.shadowColor = isLight ? "rgba(15, 23, 42, 0.14)" : "rgba(0, 0, 0, 0.45)";
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 10;
  drawRounded(ctx, x, y, w, h, r);
  ctx.fillStyle = baseFill;
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;

  // Clip interior for subtle top highlight + animated light sheen sweep
  ctx.save();
  drawRounded(ctx, x, y, w, h, r);
  ctx.clip();

  // Top glossy bevel gradient
  const topGlow = ctx.createLinearGradient(x, y, x, y + h * 0.45);
  topGlow.addColorStop(0, isLight ? "rgba(255,255,255,0.65)" : "rgba(255,255,255,0.12)");
  topGlow.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = topGlow;
  ctx.fillRect(x, y, w, h * 0.45);

  // Periodic cinematic specular sheen sweep across card
  const cycle = ((globalSec * 0.35 + phaseOffset) % 2.4);
  if (cycle < 1.0) {
    const sx = x - w * 0.4 + cycle * (w * 1.8);
    const sheen = ctx.createLinearGradient(sx - 60, y, sx + 60, y + h);
    sheen.addColorStop(0, "rgba(255,255,255,0)");
    sheen.addColorStop(0.5, isLight ? "rgba(255,255,255,0.35)" : "rgba(255,255,255,0.09)");
    sheen.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = sheen;
    ctx.fillRect(x, y, w, h);
  }
  ctx.restore();

  // Crisp glowing accent border
  drawRounded(ctx, x, y, w, h, r);
  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.restore();
}

// 3. Whiteboard Studio Watercolor Aura + Sketchy Double Ring + Living Sparkles & Curved Arrow
export function drawWhiteboardStudioAura(
  ctx: CanvasRenderingContext2D,
  doodleCx: number,
  doodleCy: number,
  doodleSize: number,
  doodleP: number,
  accent: string,
  ink: string,
  globalSec: number,
  isDark: boolean,
  arrowTargetX: number,
  arrowTargetY: number,
  showArrow: boolean
): void {
  ctx.save();
  const radius = doodleSize * 0.62;
  const pop = easeOutCubic(clamp01(doodleP * 1.6));

  // Soft watercolor / marker radial wash behind doodle
  const wash = ctx.createRadialGradient(doodleCx, doodleCy, radius * 0.1, doodleCx, doodleCy, radius * 1.15);
  wash.addColorStop(0, `${accent}${isDark ? "30" : "24"}`);
  wash.addColorStop(0.65, `${accent}${isDark ? "12" : "0d"}`);
  wash.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = wash;
  ctx.beginPath();
  ctx.arc(doodleCx, doodleCy, radius * 1.15 * pop, 0, Math.PI * 2);
  ctx.fill();

  // Subtle dashed rotating outer sketch ring
  ctx.save();
  ctx.translate(doodleCx, doodleCy);
  ctx.rotate(globalSec * 0.18);
  ctx.strokeStyle = `${accent}${isDark ? "55" : "44"}`;
  ctx.lineWidth = 2.5;
  ctx.setLineDash([14, 12]);
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.96 * pop, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  // 4 animated hand-drawn sparkle stars around the doodle
  const sparkleOffsets = [
    { dx: -0.95, dy: -0.72, ph: 0.0 },
    { dx: 0.96, dy: -0.64, ph: 1.5 },
    { dx: -0.88, dy: 0.72, ph: 3.0 },
    { dx: 0.92, dy: 0.68, ph: 4.5 },
  ];
  for (let i = 0; i < sparkleOffsets.length; i++) {
    const sp = sparkleOffsets[i];
    const sScale = (0.55 + 0.45 * Math.sin(globalSec * 3.2 + sp.ph)) * pop;
    const sx = doodleCx + sp.dx * radius;
    const sy = doodleCy + sp.dy * radius;
    const sr = 9 * sScale;
    ctx.strokeStyle = i % 2 === 0 ? accent : ink;
    ctx.lineWidth = 2.2;
    ctx.lineCap = "round";
    ctx.globalAlpha = 0.72 * pop;
    ctx.beginPath();
    ctx.moveTo(sx - sr, sy);
    ctx.lineTo(sx + sr, sy);
    ctx.moveTo(sx, sy - sr);
    ctx.lineTo(sx, sy + sr);
    ctx.stroke();
  }

  // Animated curved hand-drawn arrow connecting doodle -> notes
  if (showArrow && doodleP > 0.65) {
    const ap = easeOutCubic(clamp01((doodleP - 0.65) / 0.35));
    const startX = doodleCx + (arrowTargetX > doodleCx ? radius * 0.85 : -radius * 0.85);
    const startY = doodleCy - radius * 0.12;
    const midX = (startX + arrowTargetX) * 0.5;
    const midY = Math.min(startY, arrowTargetY) - 34;
    const curX = startX + (arrowTargetX - startX) * ap;
    const curY = startY + (arrowTargetY - startY) * ap;

    ctx.globalAlpha = 0.75 * ap;
    ctx.strokeStyle = accent;
    ctx.lineWidth = 3.2;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.quadraticCurveTo(midX, midY, curX, curY);
    ctx.stroke();
    ctx.setLineDash([]);

    if (ap > 0.85) {
      const ang = Math.atan2(curY - midY, curX - midX);
      ctx.beginPath();
      ctx.moveTo(curX, curY);
      ctx.lineTo(curX - Math.cos(ang - 0.55) * 14, curY - Math.sin(ang - 0.55) * 14);
      ctx.moveTo(curX, curY);
      ctx.lineTo(curX - Math.cos(ang + 0.55) * 14, curY - Math.sin(ang + 0.55) * 14);
      ctx.stroke();
    }
  }

  ctx.restore();
}

// 4. Live Animated Voice Waveform Equalizer Pill (Continuous Motion Boost!)
export function drawLiveVoiceWaveform(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  accent: string,
  globalSec: number,
  isDark: boolean
): void {
  const barCount = 11;
  const barW = 4;
  const gap = 4;
  const totalW = barCount * barW + (barCount - 1) * gap;
  const pillW = totalW + 24;
  const pillH = 26;

  ctx.save();
  drawRounded(ctx, cx - pillW / 2, cy - pillH / 2, pillW, pillH, 13);
  ctx.fillStyle = isDark ? "rgba(255,255,255,0.09)" : "rgba(15,23,42,0.08)";
  ctx.fill();
  ctx.strokeStyle = `${accent}66`;
  ctx.lineWidth = 1.2;
  ctx.stroke();

  const startX = cx - totalW / 2;
  for (let i = 0; i < barCount; i++) {
    const centerBias = 1 - Math.abs(i - (barCount - 1) / 2) / ((barCount + 1) / 2);
    const wave = 0.28 + 0.72 * Math.abs(Math.sin(globalSec * (7.5 + (i % 3) * 2.1) + i * 0.85));
    const bh = Math.max(4, Math.round(16 * wave * (0.45 + 0.55 * centerBias)));
    const bx = startX + i * (barW + gap);
    const by = cy - bh / 2;
    drawRounded(ctx, bx, by, barW, bh, 2);
    ctx.fillStyle = accent;
    ctx.fill();
  }
  ctx.restore();
}

// 5. Viral Reels Karaoke Subtitles (Word-by-Word Pop Highlight — Arabic RTL & English LTR!)
export function drawKaraokeSubtitles(
  ctx: CanvasRenderingContext2D,
  narration: string,
  localP: number,
  W: number,
  H: number,
  accent: string,
  isRtl: boolean,
  isWide: boolean
): void {
  const clean = (narration || "").trim();
  if (!clean) return;
  const words = clean.split(/\s+/);
  if (words.length === 0) return;

  const chunkSize = isWide ? 7 : 5;
  const totalWordIdx = Math.min(words.length - 1, Math.floor(clamp01(localP) * words.length));
  const chunkStart = Math.floor(totalWordIdx / chunkSize) * chunkSize;
  const chunkWords = words.slice(chunkStart, Math.min(words.length, chunkStart + chunkSize));
  const activeInChunk = totalWordIdx - chunkStart;

  if (chunkWords.length === 0) return;

  const fontSize = Math.round(Math.min(W, H) * (isWide ? 0.038 : 0.044));
  const safeBottom = Math.round(H * (isWide ? 0.042 : 0.105)); // Reels safe-zone above FB/IG bottom UI!
  const padX = Math.round(W * 0.065);
  const maxW = W - padX * 2;

  ctx.save();
  ctx.font = `900 ${fontSize}px "Cairo", "Inter", sans-serif`;
  ctx.direction = isRtl ? "rtl" : "ltr";

  // Measure words to lay out cleanly on 1 or 2 centered lines
  const spaceW = Math.round(fontSize * 0.34);
  const lines: Array<Array<{ word: string; idx: number; w: number }>> = [];
  let curLine: Array<{ word: string; idx: number; w: number }> = [];
  let curW = 0;

  for (let i = 0; i < chunkWords.length; i++) {
    const w = Math.ceil(ctx.measureText(chunkWords[i]).width) + 12;
    if (curLine.length > 0 && curW + spaceW + w > maxW - 36 && lines.length === 0) {
      lines.push(curLine);
      curLine = [{ word: chunkWords[i], idx: i, w }];
      curW = w;
    } else {
      curLine.push({ word: chunkWords[i], idx: i, w });
      curW += (curLine.length > 1 ? spaceW : 0) + w;
    }
  }
  if (curLine.length > 0) lines.push(curLine);

  const lineH = Math.round(fontSize * 1.48);
  const boxH = lines.length * lineH + 24;
  const boxW = Math.min(maxW, Math.max(240, maxW * 0.94));
  const boxX = Math.round((W - boxW) / 2);
  const boxY = H - boxH - safeBottom;

  // Frosted dark cinema caption pill with glowing accent rim
  ctx.shadowColor = "rgba(0,0,0,0.42)";
  ctx.shadowBlur = 20;
  ctx.shadowOffsetY = 6;
  drawRounded(ctx, boxX, boxY, boxW, boxH, 20);
  ctx.fillStyle = "rgba(10, 15, 28, 0.88)";
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;

  ctx.strokeStyle = `${accent}99`;
  ctx.lineWidth = 2;
  ctx.stroke();

  // Draw each line with active spoken word highlighted in a vibrant pill!
  ctx.textBaseline = "middle";
  ctx.textAlign = "center";

  for (let li = 0; li < lines.length; li++) {
    const row = lines[li];
    let rowTotalW = 0;
    for (let k = 0; k < row.length; k++) rowTotalW += row[k].w + (k > 0 ? spaceW : 0);

    const rowY = boxY + 12 + li * lineH + lineH / 2;
    // For RTL: start from right edge of centered row and move left; for LTR: start from left and move right
    let cursorX = isRtl ? W / 2 + rowTotalW / 2 : W / 2 - rowTotalW / 2;

    for (let k = 0; k < row.length; k++) {
      const item = row[k];
      const wordCx = isRtl ? cursorX - item.w / 2 : cursorX + item.w / 2;
      const isActive = item.idx === activeInChunk;
      const isSpoken = item.idx < activeInChunk;

      if (isActive) {
        // Highlighted active karaoke pill!
        drawRounded(ctx, wordCx - item.w / 2 - 2, rowY - fontSize * 0.66, item.w + 4, fontSize * 1.32, 10);
        ctx.fillStyle = accent;
        ctx.fill();
        ctx.fillStyle = "#090d16";
        ctx.fillText(item.word, wordCx, rowY + 1);
      } else {
        ctx.fillStyle = isSpoken ? "#ffffff" : "rgba(255, 255, 255, 0.72)";
        ctx.fillText(item.word, wordCx, rowY + 1);
      }

      cursorX = isRtl ? cursorX - item.w - spaceW : cursorX + item.w + spaceW;
    }
  }

  ctx.restore();
}

// 6. Virtual Cinema Camera (Smooth Ken Burns Zoom + Directional Scene Transition!)
export function applyCinemaCamera(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  localT: number,
  sDur: number,
  sIdx: number
): void {
  const localP = clamp01(localT / Math.max(1, sDur));
  const enterEase = easeOutCubic(clamp01(localT / 0.55));
  const exitEase = localT > sDur - 0.35 ? easeOutCubic(clamp01((sDur - localT) / 0.35)) : 1;

  // Gentle alternating Ken Burns zoom (1.00 -> 1.038 or 1.038 -> 1.00)
  const zoomIn = sIdx % 2 === 0;
  const kbScale = zoomIn ? 1.0 + 0.036 * localP : 1.036 - 0.036 * localP;
  const enterScale = 0.965 + 0.035 * enterEase;
  const finalScale = kbScale * enterScale;

  // Subtle horizontal slide-in on scene switch
  const dir = sIdx % 2 === 0 ? 1 : -1;
  const panX = (1 - enterEase) * 28 * dir + Math.sin(localP * Math.PI) * 8 * dir;
  const panY = (1 - exitEase) * -14;

  ctx.translate(W / 2 + panX, H / 2 + panY);
  ctx.scale(finalScale, finalScale);
  ctx.translate(-W / 2, -H / 2);
}

// 7. Soft Studio Lighting Vignette
export function drawStudioVignette(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  isDark: boolean
): void {
  ctx.save();
  const vig = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.38, W / 2, H / 2, Math.max(W, H) * 0.78);
  vig.addColorStop(0, "rgba(0,0,0,0)");
  vig.addColorStop(1, isDark ? "rgba(0,0,0,0.42)" : "rgba(15,23,42,0.11)");
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, W, H);
  ctx.restore();
}
