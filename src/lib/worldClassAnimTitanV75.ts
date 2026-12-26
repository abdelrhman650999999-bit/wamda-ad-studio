// V75: WORLD-CLASS ANIMATION TITAN ENGINE
// 1. Cinema Camera Rig + Impact Shake + Whip-Pan/Zoom-Through Transitions + Pure SFX (ZERO MUSIC)
// 2. Real Audio-Reactive Lip-Sync Envelope Extractor + Smart Emotion Detection
// 3. Kinetic Data, Animated Counters, Mini Bar Charts & VS Split-Screen Engine
// 4. Word-by-Word Kinetic Pop Typography (Hormozi / Al-Daheeh Style)
// 5. 2.5D Parallax Depth Planes & Volumetric Cinema Lighting
// 100% Pure Canvas2D + WebAudio • ES5-Safe TypeScript • ZERO MUSIC

import type { CharacterPose } from "./motionCharacters";

export interface V75AnimTitanFlags {
  cameraRig: boolean;
  audioLipSync: boolean;
  kineticInfographic: boolean;
  wordPopCaptions: boolean;
  parallaxDepth: boolean;
}

export const DEFAULT_V75_FLAGS: V75AnimTitanFlags = {
  cameraRig: true,
  audioLipSync: true,
  kineticInfographic: true,
  wordPopCaptions: true,
  parallaxDepth: true,
};

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function easeOutCubic(t: number): number {
  const x = clamp01(t);
  return 1 - Math.pow(1 - x, 3);
}

function easeOutBack(t: number): number {
  const x = clamp01(t);
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
}

function drawPillRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

// ============================================================================
// FEATURE #1: CINEMA CAMERA RIG + IMPACT SHAKE + TRANSITIONS + ZERO-MUSIC SFX
// ============================================================================
export function applyCinemaCameraRigV75(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  localT: number,
  sDur: number,
  sIdx: number,
  sceneText: string
): void {
  const p = clamp01(localT / Math.max(1, sDur));
  // Alternating smooth Dolly-In / Dolly-Out like Vox & MagnatesMedia
  const zoomDir = sIdx % 2 === 0 ? 1 : -1;
  const dollyScale = zoomDir > 0 ? 1.0 + p * 0.055 : 1.055 - p * 0.055;

  // Subtle organic camera pan drift
  const panX = Math.sin(localT * 0.65 + sIdx * 1.7) * (W * 0.008);
  const panY = Math.cos(localT * 0.5 + sIdx * 1.1) * (H * 0.006);

  // Impact Camera Shake on first 0.28s when scene has shocking numbers or exclamation
  let shakeX = 0;
  let shakeY = 0;
  const hasShock = /[0-9%!]/.test(sceneText || "");
  if (hasShock && localT < 0.28) {
    const decay = 1 - localT / 0.28;
    const amp = decay * decay * 9;
    shakeX = Math.sin(localT * 95) * amp;
    shakeY = Math.cos(localT * 82) * amp * 0.7;
  }

  // Whip-Pan entry slide during first 0.24s
  let whipX = 0;
  if (localT < 0.24) {
    const wp = 1 - easeOutCubic(localT / 0.24);
    whipX = (sIdx % 2 === 0 ? 1 : -1) * wp * W * 0.065;
  }

  ctx.translate(W / 2 + panX + shakeX + whipX, H / 2 + panY + shakeY);
  ctx.scale(dollyScale, dollyScale);
  ctx.translate(-W / 2, -H / 2);
}

export function drawCinemaTransitionV75(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  localT: number,
  sIdx: number,
  accent: string
): void {
  if (localT > 0.32) return;
  const p = clamp01(localT / 0.32);
  const inv = 1 - p;
  ctx.save();

  if (sIdx % 2 === 0) {
    // Whip-Pan Light Streak Sweep
    const sweepX = -W * 0.3 + easeOutCubic(p) * W * 1.6;
    const grad = ctx.createLinearGradient(sweepX - 180, 0, sweepX + 180, 0);
    grad.addColorStop(0, "rgba(255,255,255,0)");
    grad.addColorStop(0.5, accent);
    grad.addColorStop(1, "rgba(255,255,255,0)");
    ctx.globalAlpha = inv * 0.32;
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);
  } else {
    // Zoom-Through Energy Ring
    const maxR = Math.hypot(W, H) * 0.6;
    const r = easeOutCubic(p) * maxR;
    ctx.globalAlpha = inv * 0.45;
    ctx.strokeStyle = accent;
    ctx.lineWidth = Math.max(2, inv * 24);
    ctx.beginPath();
    ctx.arc(W / 2, H / 2, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

// Pure Synthesized Cinema SFX (ZERO MUSIC — pure percussive/air transient SFX)
export function playAnimTitanSfxV75(
  ctx: BaseAudioContext,
  dest: AudioNode,
  when: number,
  kind: "whoosh" | "pop" | "impact" | "tick" = "whoosh"
): void {
  try {
    const t0 = Math.max(ctx.currentTime + 0.005, when);
    if (kind === "whoosh") {
      // Soft cinema air whoosh via filtered white noise
      const dur = 0.24;
      const sampleRate = ctx.sampleRate || 44100;
      const len = Math.floor(sampleRate * dur);
      const buf = ctx.createBuffer(1, len, sampleRate);
      const ch = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        const env = Math.sin((i / len) * Math.PI);
        ch[i] = (Math.random() * 2 - 1) * env * 0.45;
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(320, t0);
      filter.frequency.exponentialRampToValueAtTime(1950, t0 + dur * 0.65);
      filter.Q.value = 1.4;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.001, t0);
      gain.gain.linearRampToValueAtTime(0.18, t0 + dur * 0.35);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(dest);
      src.start(t0);
      src.stop(t0 + dur + 0.02);
      return;
    }

    if (kind === "pop" || kind === "tick") {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      const startF = kind === "pop" ? 420 : 880;
      const endF = kind === "pop" ? 960 : 520;
      osc.frequency.setValueAtTime(startF, t0);
      osc.frequency.exponentialRampToValueAtTime(endF, t0 + 0.065);
      gain.gain.setValueAtTime(0.001, t0);
      gain.gain.linearRampToValueAtTime(0.14, t0 + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.08);
      osc.connect(gain);
      gain.connect(dest);
      osc.start(t0);
      osc.stop(t0 + 0.09);
      return;
    }

    // impact: subtle low documentary thud (non-musical)
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(115, t0);
    osc.frequency.exponentialRampToValueAtTime(38, t0 + 0.22);
    gain.gain.setValueAtTime(0.001, t0);
    gain.gain.linearRampToValueAtTime(0.22, t0 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.26);
    osc.connect(gain);
    gain.connect(dest);
    osc.start(t0);
    osc.stop(t0 + 0.28);
  } catch {
    // Ignore audio scheduling errors safely
  }
}

// ============================================================================
// FEATURE #2: REAL AUDIO-REACTIVE LIP-SYNC & SMART EMOTION DETECTOR
// ============================================================================
export function extractVoiceEnvelopeV75(buffer: AudioBuffer, fps = 30): Float32Array {
  const sr = buffer.sampleRate || 44100;
  const ch0 = buffer.getChannelData(0);
  const hop = Math.max(1, Math.floor(sr / fps));
  const frames = Math.max(1, Math.ceil(ch0.length / hop));
  const out = new Float32Array(frames);

  let peak = 0.01;
  for (let f = 0; f < frames; f++) {
    const start = f * hop;
    const end = Math.min(ch0.length, start + hop);
    let sumSq = 0;
    for (let i = start; i < end; i++) {
      const s = ch0[i];
      sumSq += s * s;
    }
    const rms = Math.sqrt(sumSq / Math.max(1, end - start));
    out[f] = rms;
    if (rms > peak) peak = rms;
  }

  // Normalize 0..1 with noise gate
  for (let f = 0; f < frames; f++) {
    const norm = out[f] / peak;
    out[f] = norm < 0.08 ? 0 : clamp01((norm - 0.08) / 0.72);
  }
  return out;
}

export function sampleVoiceEnergyV75(
  envelope: Float32Array | null | undefined,
  localT: number,
  fps = 30
): number {
  if (!envelope || envelope.length === 0) {
    // Natural speech-cadence fallback when previewing without audio
    const syllable = Math.abs(Math.sin(localT * 12.5)) * (Math.sin(localT * 2.1) > -0.45 ? 1 : 0.15);
    return clamp01(syllable * 0.75);
  }
  const idx = Math.floor(Math.max(0, localT) * fps);
  if (idx >= envelope.length) return 0;
  return envelope[idx];
}

export function detectEmotionPoseV75(text: string, fallback: CharacterPose = "explaining"): CharacterPose {
  const t = (text || "").toLowerCase();
  if (/خطر|فخ|غلط|مشكلة|ضغط|توتر|خوف|تسويف|سرق|stress|trap|mistake|fear|stop|danger/.test(t)) {
    return "stressed";
  }
  if (/نجاح|مكسب|سلام|هدوء|سعادة|أقوى|ربح|ممتاز|win|success|calm|peace|happy|great/.test(t)) {
    return "happy";
  }
  if (/ازاي|لماذا|تخيل|سؤال|فكرة|عقل|دماغ|تفكير|why|how|imagine|think|brain|idea/.test(t)) {
    return "thinking";
  }
  if (/قاعدة|خطوة|أول|ثاني|ثالث|رقم|%|تابع|احفظ|rule|step|first|follow|save/.test(t)) {
    return "pointing";
  }
  return fallback;
}

// ============================================================================
// FEATURE #3: KINETIC DATA, ANIMATED COUNTERS, MINI BAR CHARTS & VS SPLIT
// ============================================================================
export function drawKineticInfographicOverlayV75(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  localT: number,
  sceneText: string,
  accent: string,
  accent2: string,
  isDark: boolean,
  isRtl: boolean
): void {
  const txt = String(sceneText || "");
  const enterP = easeOutBack(clamp01(localT / 0.55));
  const isWide = W >= H;
  const fontStack = '"Cairo", "Inter", sans-serif';

  // Detect numeric / percentage figure in scene text
  const numMatch = txt.match(/(\d+(?:\.\d+)?)\s*(%|٪|x|X|دقايق|دقيقة|ثواني|ثانية|خطوات|أيام|مرات)?/);
  const hasVs = /(قبل|بعد|بدل|مش\s+\S+\s+لكن|vs\.?|before|after|instead)/i.test(txt);

  if (numMatch) {
    const rawNum = parseFloat(numMatch[1]);
    if (!isNaN(rawNum) && rawNum > 0 && rawNum <= 100000) {
      const suffix = numMatch[2] || "";
      const animVal = rawNum * easeOutCubic(clamp01(localT / 0.9));
      const dispVal = rawNum % 1 === 0 ? String(Math.round(animVal)) : animVal.toFixed(1);

      const cardW = isWide ? 240 : 210;
      const cardH = 112;
      const cx = isRtl ? W - cardW - Math.round(W * 0.045) : Math.round(W * 0.045);
      const cy = Math.round(H * (isWide ? 0.14 : 0.12));

      ctx.save();
      ctx.translate(cx + cardW / 2, cy + cardH / 2);
      ctx.scale(enterP, enterP);
      ctx.translate(-(cx + cardW / 2), -(cy + cardH / 2));

      // Glassmorphic data card
      drawPillRect(ctx, cx, cy, cardW, cardH, 22);
      ctx.fillStyle = isDark ? "rgba(10, 15, 30, 0.84)" : "rgba(255, 255, 255, 0.92)";
      ctx.fill();
      ctx.strokeStyle = accent;
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // Animated Counter Text
      ctx.direction = isRtl ? "rtl" : "ltr";
      ctx.fillStyle = accent;
      ctx.font = `900 ${isWide ? 36 : 32}px ${fontStack}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(`${dispVal}${suffix ? " " + suffix : ""}`, cx + cardW / 2, cy + 38);

      // Animated Mini Bar Chart (5 rising kinetic bars)
      const bars = [0.35, 0.55, 0.48, 0.78, 1.0];
      const barW = 18;
      const gap = 10;
      const totalBarW = bars.length * barW + (bars.length - 1) * gap;
      const bx0 = cx + (cardW - totalBarW) / 2;
      const baseY = cy + cardH - 16;
      const maxBarH = 34;

      for (let i = 0; i < bars.length; i++) {
        const bp = easeOutCubic(clamp01((localT - i * 0.08) / 0.45));
        const bh = Math.max(4, bars[i] * maxBarH * bp);
        ctx.fillStyle = i === bars.length - 1 ? accent : accent2;
        drawPillRect(ctx, bx0 + i * (barW + gap), baseY - bh, barW, bh, 5);
        ctx.fill();
      }

      ctx.restore();
      return;
    }
  }

  if (hasVs) {
    // Sleek Animated VS Split Comparison Pill (Ali Abdaal / Vox Style)
    const pillW = isWide ? 280 : 250;
    const pillH = 54;
    const px = W / 2 - pillW / 2;
    const py = Math.round(H * (isWide ? 0.13 : 0.11));

    ctx.save();
    ctx.translate(W / 2, py + pillH / 2);
    ctx.scale(enterP, enterP);
    ctx.translate(-W / 2, -(py + pillH / 2));

    drawPillRect(ctx, px, py, pillW, pillH, 27);
    ctx.fillStyle = isDark ? "rgba(10,15,30,0.85)" : "rgba(255,255,255,0.94)";
    ctx.fill();
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Left / Right labels
    ctx.font = `800 18px ${fontStack}`;
    ctx.textBaseline = "middle";
    ctx.textAlign = "center";
    ctx.fillStyle = "#fb7185";
    ctx.fillText(isRtl ? "✕ القديم" : "✕ OLD", px + pillW * 0.24, py + pillH / 2);
    ctx.fillStyle = "#34d399";
    ctx.fillText(isRtl ? "✓ الصح" : "✓ SMART", px + pillW * 0.76, py + pillH / 2);

    // Center VS badge
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(W / 2, py + pillH / 2, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#090d1a";
    ctx.font = `900 13px ${fontStack}`;
    ctx.fillText("VS", W / 2, py + pillH / 2 + 1);
    ctx.restore();
  }
}

// ============================================================================
// FEATURE #4: WORD-BY-WORD KINETIC POP TYPOGRAPHY (HORMOZI / AL-DAHEEH STYLE)
// ============================================================================
export function drawKineticWordCaptionsV75(
  ctx: CanvasRenderingContext2D,
  text: string,
  localT: number,
  sDur: number,
  W: number,
  H: number,
  accent: string,
  isRtl: boolean
): void {
  const words = String(text || "")
    .replace(/\s+/g, " ")
    .trim()
    .split(" ")
    .filter(Boolean);
  if (words.length === 0) return;

  const progress = clamp01(localT / Math.max(0.5, sDur));
  const activeGlobalIdx = Math.min(words.length - 1, Math.floor(progress * words.length));
  const chunkSize = W >= H ? 5 : 4;
  const chunkIdx = Math.floor(activeGlobalIdx / chunkSize);
  const start = chunkIdx * chunkSize;
  const chunkWords = words.slice(start, start + chunkSize);
  const localActive = activeGlobalIdx - start;

  const isWide = W >= H;
  const fontSize = Math.round(Math.min(W, H) * (isWide ? 0.048 : 0.056));
  const fontStack = '"Cairo", "Tajawal", "Inter", sans-serif';
  const baseY = Math.round(H * (isWide ? 0.87 : 0.82));

  ctx.save();
  ctx.direction = isRtl ? "rtl" : "ltr";
  ctx.font = `900 ${fontSize}px ${fontStack}`;
  ctx.textBaseline = "middle";
  ctx.textAlign = "center";

  // Measure word widths
  const gap = Math.round(fontSize * 0.36);
  const widths: number[] = [];
  let totalW = 0;
  for (let i = 0; i < chunkWords.length; i++) {
    const w = ctx.measureText(chunkWords[i]).width;
    widths.push(w);
    totalW += w + (i > 0 ? gap : 0);
  }

  // Dark cinema pill backdrop behind active chunk
  const padX = 28;
  const padY = 16;
  const boxW = Math.min(W - 40, totalW + padX * 2);
  const boxH = fontSize + padY * 2;
  drawPillRect(ctx, W / 2 - boxW / 2, baseY - boxH / 2, boxW, boxH, 22);
  ctx.fillStyle = "rgba(6, 10, 22, 0.78)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.14)";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Draw words left-to-right or right-to-left
  const order: number[] = [];
  for (let i = 0; i < chunkWords.length; i++) order.push(i);
  if (isRtl) order.reverse();

  let cursorX = W / 2 - totalW / 2;
  const wordDuration = Math.max(0.15, sDur / words.length);
  const wordLocalT = (localT % wordDuration) / wordDuration;
  const popScale = 1 + (1 - easeOutCubic(clamp01(wordLocalT * 2.4))) * 0.16;

  for (let k = 0; k < order.length; k++) {
    const idx = order[k];
    const wStr = chunkWords[idx];
    const ww = widths[idx];
    const wx = cursorX + ww / 2;
    const isActive = idx === localActive;

    ctx.save();
    ctx.translate(wx, baseY);
    if (isActive) {
      ctx.scale(popScale, popScale);
      // Neon highlight pill behind active spoken word
      drawPillRect(ctx, -ww / 2 - 12, -fontSize * 0.62, ww + 24, fontSize * 1.24, 14);
      ctx.fillStyle = accent;
      ctx.fill();
      ctx.fillStyle = "#090d1a";
      ctx.fillText(wStr, 0, 2);
    } else {
      ctx.lineWidth = 5;
      ctx.strokeStyle = "rgba(0,0,0,0.85)";
      ctx.strokeText(wStr, 0, 2);
      ctx.fillStyle = idx < localActive ? "#ffffff" : "rgba(255,255,255,0.72)";
      ctx.fillText(wStr, 0, 2);
    }
    ctx.restore();

    cursorX += ww + gap;
  }

  ctx.restore();
}

// ============================================================================
// FEATURE #5: 2.5D PARALLAX DEPTH PLANES & VOLUMETRIC CINEMA LIGHTING
// ============================================================================
export function drawParallaxDepthLayerV75(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  globalSec: number,
  accent: string,
  accent2: string,
  isDark: boolean
): void {
  ctx.save();

  // Plane 1 (Far): Slow drifting volumetric light beam
  const beamX = W * (0.25 + 0.5 * Math.sin(globalSec * 0.28));
  const beam = ctx.createRadialGradient(beamX, H * 0.15, 20, beamX, H * 0.15, Math.max(W, H) * 0.55);
  beam.addColorStop(0, isDark ? `${accent}26` : `${accent}16`);
  beam.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = beam;
  ctx.fillRect(0, 0, W, H);

  // Plane 2 (Mid): Floating 2.5D bokeh depth orbs
  const count = 10;
  for (let i = 0; i < count; i++) {
    const depth = 0.35 + (i % 3) * 0.35; // 0.35, 0.7, 1.05 parallax speeds
    const px = ((i * 197 + globalSec * 28 * depth) % (W + 120)) - 60;
    const py = ((i * 131 + Math.sin(globalSec * 0.9 + i) * 35 * depth) % H + H) % H;
    const rad = 6 + (i % 4) * 7 * depth;
    ctx.globalAlpha = (isDark ? 0.16 : 0.1) * depth;
    ctx.fillStyle = i % 2 === 0 ? accent : accent2;
    ctx.beginPath();
    ctx.arc(px, py, rad, 0, Math.PI * 2);
    ctx.fill();
  }

  // Plane 3 (Near): Subtle top & bottom cinema edge depth rim
  ctx.globalAlpha = isDark ? 0.24 : 0.08;
  const rim = ctx.createLinearGradient(0, 0, W, H);
  rim.addColorStop(0, accent);
  rim.addColorStop(0.5, "rgba(0,0,0,0)");
  rim.addColorStop(1, accent2);
  ctx.strokeStyle = rim;
  ctx.lineWidth = 6;
  ctx.strokeRect(3, 3, W - 6, H - 6);

  ctx.restore();
}
