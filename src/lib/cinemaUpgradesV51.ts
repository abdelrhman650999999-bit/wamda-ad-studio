// ============================================================================
// WAMDA AD STUDIO V51 — MEGA CINEMA ANIMATION & MOTION UPGRADES
// Pure Canvas 2D + Web Audio SFX (ZERO MUSIC, ES5-Safe TypeScript)
// 1) Cinematic Transitions (Whip-Pan, Zoom-Through, Page Wipe, Ink Reveal)
// 2) 4 New Viral Motion Layouts (viralHook, mindMap, timelineRoad, beforeAfter)
// 3) Expressive Lip-Sync Talking Character Overlay
// 4) 3 Viral Caption Styles (Hormozi Pop, Highlighter Sweep, Cinema Clean)
// 5) YouTube Segmented Chapter Progress Bar
// ============================================================================

export type TransitionStyleKey = "auto" | "whipPan" | "zoomThrough" | "pageWipe" | "inkReveal";
export type CaptionStyleKey = "hormozi" | "highlighter" | "cinema";

function clamp(v: number, a: number, b: number): number {
  return Math.max(a, Math.min(b, v));
}

function easeOutCubic(t: number): number {
  const x = clamp(t, 0, 1);
  return 1 - Math.pow(1 - x, 3);
}

function easeOutBack(t: number): number {
  const x = clamp(t, 0, 1);
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
}

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.lineTo(x + w - rr, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
  ctx.lineTo(x + w, y + h - rr);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
  ctx.lineTo(x + rr, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
  ctx.lineTo(x, y + rr);
  ctx.quadraticCurveTo(x, y, x + rr, y);
  ctx.closePath();
}

// ----------------------------------------------------------------------------
// 1. CINEMATIC TRANSITIONS (Applied at scene entry localT < 0.45s)
// ----------------------------------------------------------------------------
export function applyCinematicTransition(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  localT: number,
  sceneIdx: number,
  style: TransitionStyleKey,
  accent: string
) {
  if (localT >= 0.48) return;
  const p = easeOutCubic(localT / 0.48);
  const modes: TransitionStyleKey[] = ["whipPan", "zoomThrough", "pageWipe", "inkReveal"];
  const chosen = style === "auto" ? modes[sceneIdx % modes.length] : style;

  if (chosen === "whipPan") {
    const dir = sceneIdx % 2 === 0 ? 1 : -1;
    const dx = (1 - p) * W * 0.14 * dir;
    ctx.translate(dx, 0);
  } else if (chosen === "zoomThrough") {
    const scale = 0.92 + p * 0.08;
    ctx.translate(W / 2, H / 2);
    ctx.scale(scale, scale);
    ctx.translate(-W / 2, -H / 2);
  } else if (chosen === "pageWipe") {
    const wipeX = p * W;
    ctx.beginPath();
    ctx.rect(0, 0, Math.max(20, wipeX), H);
    ctx.clip();
  } else if (chosen === "inkReveal") {
    const maxR = Math.hypot(W, H) * 0.65;
    const r = Math.max(40, p * maxR);
    ctx.beginPath();
    ctx.arc(W / 2, H / 2, r, 0, Math.PI * 2);
    ctx.clip();
  }
  void accent;
}

export function drawTransitionFlashOverlay(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  localT: number,
  sceneIdx: number,
  style: TransitionStyleKey,
  accent: string
) {
  if (localT >= 0.36) return;
  const inv = 1 - localT / 0.36;
  const modes: TransitionStyleKey[] = ["whipPan", "zoomThrough", "pageWipe", "inkReveal"];
  const chosen = style === "auto" ? modes[sceneIdx % modes.length] : style;

  ctx.save();
  if (chosen === "whipPan") {
    // Subtle kinetic motion streaks
    ctx.strokeStyle = accent;
    ctx.globalAlpha = inv * 0.28;
    ctx.lineWidth = 3;
    for (let i = 0; i < 6; i++) {
      const y = H * (0.14 + i * 0.14);
      const x = ((sceneIdx * 97 + i * 173) % Math.max(100, W * 0.6));
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + W * 0.28 * inv, y);
      ctx.stroke();
    }
  } else if (chosen === "pageWipe") {
    const p = easeOutCubic(localT / 0.36);
    const x = p * W;
    const grad = ctx.createLinearGradient(x - 40, 0, x + 20, 0);
    grad.addColorStop(0, "rgba(0,0,0,0)");
    grad.addColorStop(0.7, "rgba(0,0,0,0.22)");
    grad.addColorStop(1, "rgba(255,255,255,0.35)");
    ctx.fillStyle = grad;
    ctx.fillRect(x - 40, 0, 60, H);
  } else if (chosen === "zoomThrough") {
    ctx.fillStyle = accent;
    ctx.globalAlpha = inv * 0.14;
    ctx.fillRect(0, 0, W, H);
  }
  ctx.restore();
}

// Pure Procedural Transition Whoosh/Pop SFX (ZERO MUSIC!)
export function playCinemaTransitionSfx(
  ctx: AudioContext,
  dest: AudioNode,
  whenSec: number,
  sceneIdx: number
) {
  try {
    const start = Math.max(ctx.currentTime + 0.01, whenSec);
    // Soft air whoosh via filtered noise
    const dur = 0.22;
    const sampleCount = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) {
      const env = Math.sin((i / sampleCount) * Math.PI);
      data[i] = (Math.random() * 2 - 1) * env * 0.18;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(sceneIdx % 2 === 0 ? 450 : 1200, start);
    filter.frequency.exponentialRampToValueAtTime(sceneIdx % 2 === 0 ? 1500 : 480, start + dur);
    filter.Q.value = 1.6;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, start);
    gain.gain.linearRampToValueAtTime(0.24, start + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.001, start + dur);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    noise.start(start);
    noise.stop(start + dur + 0.02);

    // Subtle pop cue
    const osc = ctx.createOscillator();
    const og = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(320, start + 0.04);
    osc.frequency.exponentialRampToValueAtTime(640, start + 0.11);
    og.gain.setValueAtTime(0.001, start + 0.04);
    og.gain.linearRampToValueAtTime(0.09, start + 0.06);
    og.gain.exponentialRampToValueAtTime(0.001, start + 0.13);
    osc.connect(og);
    og.connect(dest);
    osc.start(start + 0.04);
    osc.stop(start + 0.14);
  } catch {
    // ignore SFX errors
  }
}

// ----------------------------------------------------------------------------
// 2. YOUTUBE SEGMENTED CHAPTER PROGRESS BAR
// ----------------------------------------------------------------------------
export function drawChapterProgressBar(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  globalT: number,
  durations: number[],
  activeIdx: number,
  chapterTitle: string,
  accent: string,
  isLightBg: boolean
) {
  if (durations.length === 0) return;
  let total = 0;
  for (let i = 0; i < durations.length; i++) total += Math.max(1, durations[i]);
  if (total <= 0) return;

  ctx.save();
  const padX = W * 0.04;
  const barY = Math.max(14, H * 0.018);
  const barW = W - padX * 2;
  const barH = Math.max(5, H * 0.0065);
  const gap = Math.min(6, barW / (durations.length * 4));

  let accSec = 0;
  for (let i = 0; i < durations.length; i++) {
    const d = Math.max(1, durations[i]);
    const segX = padX + (accSec / total) * barW;
    const segW = Math.max(4, (d / total) * barW - gap);

    ctx.fillStyle = isLightBg ? "rgba(15,23,42,0.14)" : "rgba(255,255,255,0.18)";
    roundRectPath(ctx, segX, barY, segW, barH, barH / 2);
    ctx.fill();

    const segProgress = clamp((globalT - accSec) / d, 0, 1);
    if (segProgress > 0) {
      ctx.fillStyle = accent;
      roundRectPath(ctx, segX, barY, Math.max(barH, segW * segProgress), barH, barH / 2);
      ctx.fill();
    }
    accSec += d;
  }

  // Subtle chapter pill label
  if (chapterTitle) {
    const isAr = /[\u0600-\u06FF]/.test(chapterTitle);
    const label = `${activeIdx + 1}/${durations.length} • ${chapterTitle.slice(0, 34)}`;
    const fs = Math.max(12, Math.round(W * (W > H ? 0.012 : 0.02)));
    ctx.font = `700 ${fs}px "Cairo", "Tajawal", sans-serif`;
    const tw = ctx.measureText(label).width;
    const pw = tw + 22;
    const ph = fs + 12;
    const px = isAr ? W - padX - pw : padX;
    const py = barY + barH + 8;
    ctx.fillStyle = isLightBg ? "rgba(15,23,42,0.08)" : "rgba(0,0,0,0.45)";
    roundRectPath(ctx, px, py, pw, ph, ph / 2);
    ctx.fill();
    ctx.fillStyle = isLightBg ? "#0f172a" : "rgba(255,255,255,0.9)";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, px + pw / 2, py + ph / 2 + 1);
  }
  ctx.restore();
}

// ----------------------------------------------------------------------------
// 3. EXPRESSIVE LIP-SYNC TALKING CHARACTER OVERLAY
// ----------------------------------------------------------------------------
function detectMoodEmoji(text: string): string {
  const t = (text || "").toLowerCase();
  if (/تحذير|خطأ|مشكلة|وقف|غلط|warning|mistake|stop|danger/.test(t)) return "⚠️";
  if (/فكرة|سر|ذكاء|وعي|مخ|عقل|idea|secret|brain|smart|tip/.test(t)) return "💡";
  if (/نجاح|هدف|قوة|إنجاز|تطور|goal|win|success|growth|power/.test(t)) return "🎯";
  if (/وقت|ساعة|دقيقة|يوم|time|hour|minute|fast/.test(t)) return "⏱️";
  return "✨";
}

export function drawTalkingCharacterV51(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  localT: number,
  sceneDur: number,
  narration: string,
  accent: string,
  isLightBg: boolean
) {
  const isVertical = H > W;
  const r = Math.max(30, Math.min(W, H) * (isVertical ? 0.068 : 0.062));
  const cx = isVertical ? W - r - 22 : r + 26;
  const cy = isVertical ? H * 0.72 : H - r - 26;

  // Speech lip-sync envelope synced to narration rhythm
  const speaking = narration.trim().length > 0 && localT > 0.15 && localT < sceneDur - 0.25;
  const mouthOpen = speaking
    ? clamp(
        0.18 +
          0.45 * Math.abs(Math.sin(localT * 15.5)) +
          0.37 * Math.abs(Math.sin(localT * 8.3 + 1.2)),
        0.08,
        1
      )
    : 0.08;

  // Natural eye blink every ~3.4 seconds
  const blinkPhase = localT % 3.4;
  const eyeScaleY = blinkPhase > 3.24 ? 0.12 : 1;
  const bobY = Math.sin(localT * 3.1) * 3.5;

  ctx.save();
  ctx.translate(cx, cy + bobY);

  // Outer glowing speaker ring (pulses with speech!)
  ctx.beginPath();
  ctx.arc(0, 0, r + 5 + mouthOpen * 5, 0, Math.PI * 2);
  ctx.strokeStyle = accent;
  ctx.globalAlpha = speaking ? 0.45 + mouthOpen * 0.4 : 0.2;
  ctx.lineWidth = 3.5;
  ctx.stroke();

  // Avatar badge background
  ctx.globalAlpha = 1;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fillStyle = isLightBg ? "#f8fafc" : "#111827";
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = accent;
  ctx.stroke();

  // Clip inside badge
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, 0, r - 2, 0, Math.PI * 2);
  ctx.clip();

  // Shoulders / Hoodie
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.ellipse(0, r * 0.92, r * 0.72, r * 0.55, 0, Math.PI, Math.PI * 2);
  ctx.fill();

  // Neck
  ctx.fillStyle = "#e8b48a";
  ctx.fillRect(-r * 0.14, r * 0.26, r * 0.28, r * 0.26);

  // Head
  ctx.fillStyle = "#f2c29b";
  ctx.beginPath();
  ctx.ellipse(0, -r * 0.08, r * 0.42, r * 0.46, 0, 0, Math.PI * 2);
  ctx.fill();

  // Hair
  ctx.fillStyle = "#1e293b";
  ctx.beginPath();
  ctx.arc(0, -r * 0.2, r * 0.43, Math.PI * 0.95, Math.PI * 2.05);
  ctx.fill();

  // Eyes (with natural blink)
  ctx.fillStyle = "#0f172a";
  ctx.save();
  ctx.translate(-r * 0.15, -r * 0.12);
  ctx.scale(1, eyeScaleY);
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.055, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.translate(r * 0.15, -r * 0.12);
  ctx.scale(1, eyeScaleY);
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.055, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Eyebrows (expressive lift when speaking)
  ctx.strokeStyle = "#1e293b";
  ctx.lineWidth = Math.max(2, r * 0.045);
  ctx.lineCap = "round";
  const browLift = mouthOpen * r * 0.04;
  ctx.beginPath();
  ctx.moveTo(-r * 0.23, -r * 0.23 - browLift);
  ctx.lineTo(-r * 0.08, -r * 0.25 - browLift);
  ctx.moveTo(r * 0.08, -r * 0.25 - browLift);
  ctx.lineTo(r * 0.23, -r * 0.23 - browLift);
  ctx.stroke();

  // Animated Lip-Sync Mouth
  ctx.fillStyle = "#7f1d1d";
  ctx.beginPath();
  ctx.ellipse(0, r * 0.11, r * (0.09 + mouthOpen * 0.06), r * (0.025 + mouthOpen * 0.095), 0, 0, Math.PI * 2);
  ctx.fill();
  if (mouthOpen > 0.35) {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(-r * 0.07, r * 0.05, r * 0.14, r * 0.032);
  }
  ctx.restore();

  // Floating Mood Badge (💡 / 🎯 / ⚠️)
  const mood = detectMoodEmoji(narration);
  const badgeR = r * 0.34;
  ctx.beginPath();
  ctx.arc(r * 0.72, -r * 0.72, badgeR, 0, Math.PI * 2);
  ctx.fillStyle = isLightBg ? "#ffffff" : "#1e293b";
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = accent;
  ctx.stroke();
  ctx.font = `${Math.round(badgeR * 1.15)}px sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(mood, r * 0.72, -r * 0.7);

  ctx.restore();
}

// ----------------------------------------------------------------------------
// 4. 3 VIRAL CAPTION STYLES (Hormozi Pop / Highlighter Sweep / Cinema Clean)
// ----------------------------------------------------------------------------
export function drawStyledSubtitlesV51(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  narration: string,
  localT: number,
  sceneDur: number,
  accent: string,
  style: CaptionStyleKey,
  isLightBg: boolean
) {
  const clean = (narration || "").replace(/\s+/g, " ").trim();
  if (!clean) return;
  const words = clean.split(" ");
  if (words.length === 0) return;

  const isAr = /[\u0600-\u06FF]/.test(clean);
  const isVertical = H > W;
  const progress = clamp((localT - 0.1) / Math.max(0.8, sceneDur - 0.35), 0, 0.999);
  const activeWordIdx = Math.floor(progress * words.length);
  const chunkSize = isVertical ? 4 : 6;
  const chunkIdx = Math.floor(activeWordIdx / chunkSize);
  const startW = chunkIdx * chunkSize;
  const visible = words.slice(startW, Math.min(words.length, startW + chunkSize));
  const localActive = activeWordIdx - startW;

  const baseFs = Math.round(W * (isVertical ? 0.048 : 0.026));
  const centerY = isVertical ? H * 0.81 : H * 0.87;

  ctx.save();
  ctx.textBaseline = "middle";
  ctx.font = `900 ${baseFs}px "Cairo", "Tajawal", sans-serif`;

  // Measure total line width
  const spaceW = baseFs * 0.34;
  const widths: number[] = [];
  let totalW = 0;
  for (let i = 0; i < visible.length; i++) {
    const w = ctx.measureText(visible[i]).width;
    widths.push(w);
    totalW += w + (i > 0 ? spaceW : 0);
  }
  const maxW = W * 0.88;
  const scaleDown = totalW > maxW ? maxW / totalW : 1;

  ctx.translate(W / 2, centerY);
  ctx.scale(scaleDown, scaleDown);

  if (style === "cinema") {
    // Clean Netflix/Vox dark bar
    const padX = 24;
    const padY = 12;
    ctx.fillStyle = "rgba(9,13,22,0.82)";
    roundRectPath(ctx, -totalW / 2 - padX, -baseFs / 2 - padY, totalW + padX * 2, baseFs + padY * 2, 14);
    ctx.fill();
  }

  // Draw words in RTL or LTR order
  let cursorX = isAr ? totalW / 2 : -totalW / 2;
  for (let i = 0; i < visible.length; i++) {
    const word = visible[i];
    const ww = widths[i];
    const wordCenterX = isAr ? cursorX - ww / 2 : cursorX + ww / 2;
    const isActive = i === localActive;

    ctx.save();
    ctx.translate(wordCenterX, 0);

    if (style === "hormozi") {
      const pop = isActive ? 1.18 : 1;
      ctx.scale(pop, pop);
      if (isActive) {
        ctx.fillStyle = "#facc15";
        roundRectPath(ctx, -ww / 2 - 10, -baseFs * 0.62, ww + 20, baseFs * 1.24, 12);
        ctx.fill();
      }
      ctx.textAlign = "center";
      ctx.lineWidth = Math.max(4, baseFs * 0.14);
      ctx.strokeStyle = isActive ? "#0f172a" : "rgba(0,0,0,0.88)";
      ctx.strokeText(word, 0, 0);
      ctx.fillStyle = isActive ? "#0f172a" : "#ffffff";
      ctx.fillText(word, 0, 0);
    } else if (style === "highlighter") {
      if (isActive) {
        ctx.fillStyle = accent;
        ctx.globalAlpha = 0.88;
        roundRectPath(ctx, -ww / 2 - 8, -baseFs * 0.56, ww + 16, baseFs * 1.12, 8);
        ctx.fill();
        ctx.globalAlpha = 1;
      }
      ctx.textAlign = "center";
      ctx.fillStyle = isActive ? "#ffffff" : isLightBg ? "#0f172a" : "#f8fafc";
      if (!isLightBg && !isActive) {
        ctx.lineWidth = 4;
        ctx.strokeStyle = "rgba(0,0,0,0.75)";
        ctx.strokeText(word, 0, 0);
      }
      ctx.fillText(word, 0, 0);
    } else {
      ctx.textAlign = "center";
      ctx.fillStyle = isActive ? accent : "#ffffff";
      ctx.fillText(word, 0, 0);
    }

    ctx.restore();
    cursorX += isAr ? -(ww + spaceW) : ww + spaceW;
  }

  ctx.restore();
}

// ----------------------------------------------------------------------------
// 5. 4 NEW VIRAL MOTION GRAPHICS LAYOUTS (viralHook, mindMap, timelineRoad, beforeAfter)
// ----------------------------------------------------------------------------
export function drawExtraMotionLayoutV51(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  layout: string,
  headline: string,
  subtext: string,
  bullets: string[],
  statValue: string,
  localT: number,
  accent: string,
  accent2: string
): boolean {
  const isAr = /[\u0600-\u06FF]/.test(headline + subtext);
  const isVertical = H > W;
  const cx = W / 2;
  const cy = H * (isVertical ? 0.44 : 0.49);

  if (layout === "viralHook") {
    const slam = easeOutBack(clamp(localT / 0.45, 0, 1));
    ctx.save();
    // Expanding shockwave rings
    for (let r = 0; r < 3; r++) {
      const rp = (localT * 0.8 + r * 0.33) % 1;
      ctx.beginPath();
      ctx.arc(cx, cy, 80 + rp * Math.min(W, H) * 0.42, 0, Math.PI * 2);
      ctx.strokeStyle = r % 2 === 0 ? accent : accent2;
      ctx.globalAlpha = (1 - rp) * 0.35;
      ctx.lineWidth = 4;
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.translate(cx, cy);
    ctx.scale(slam, slam);

    // Top viral badge
    const badge = statValue || (isAr ? "⚡ انتبه لده!" : "⚡ WATCH THIS");
    const bfs = Math.round(W * (isVertical ? 0.036 : 0.02));
    ctx.font = `900 ${bfs}px "Cairo", sans-serif`;
    const bw = ctx.measureText(badge).width + 44;
    ctx.fillStyle = accent;
    roundRectPath(ctx, -bw / 2, -H * 0.16, bw, bfs + 20, 999);
    ctx.fill();
    ctx.fillStyle = "#0b0f19";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(badge, 0, -H * 0.16 + (bfs + 20) / 2);

    // Huge kinetic hook headline
    const hfs = Math.round(W * (isVertical ? 0.072 : 0.046));
    ctx.font = `900 ${hfs}px "Cairo", sans-serif`;
    ctx.fillStyle = "#ffffff";
    ctx.shadowColor = accent;
    ctx.shadowBlur = 24;
    const words = headline.split(" ");
    const mid = Math.ceil(words.length / 2);
    const l1 = words.slice(0, mid).join(" ");
    const l2 = words.slice(mid).join(" ");
    ctx.fillText(l1, 0, -hfs * 0.35);
    if (l2) {
      ctx.fillStyle = accent2;
      ctx.fillText(l2, 0, hfs * 0.85);
    }
    ctx.restore();
    return true;
  }

  if (layout === "mindMap") {
    const items = (bullets && bullets.length > 0 ? bullets : [subtext || headline]).slice(0, 4);
    ctx.save();
    const coreR = Math.min(W, H) * (isVertical ? 0.13 : 0.12);
    const orbitX = W * (isVertical ? 0.3 : 0.29);
    const orbitY = H * (isVertical ? 0.18 : 0.22);
    const angles = isVertical
      ? [-Math.PI * 0.72, -Math.PI * 0.28, Math.PI * 0.72, Math.PI * 0.28]
      : [-Math.PI * 0.78, -Math.PI * 0.22, Math.PI * 0.78, Math.PI * 0.22];

    for (let i = 0; i < items.length; i++) {
      const p = easeOutBack(clamp((localT - 0.25 - i * 0.22) / 0.45, 0, 1));
      if (p <= 0.01) continue;
      const nx = cx + Math.cos(angles[i]) * orbitX * p;
      const ny = cy + Math.sin(angles[i]) * orbitY * p;

      // Glowing branch curve
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.quadraticCurveTo((cx + nx) / 2, cy, nx, ny);
      ctx.strokeStyle = i % 2 === 0 ? accent : accent2;
      ctx.lineWidth = 4;
      ctx.stroke();

      // Node card
      const cardW = W * (isVertical ? 0.38 : 0.26);
      const cardH = Math.max(58, H * 0.09);
      ctx.fillStyle = "rgba(15,23,42,0.88)";
      roundRectPath(ctx, nx - cardW / 2, ny - cardH / 2, cardW, cardH, 16);
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = i % 2 === 0 ? accent : accent2;
      ctx.stroke();

      const fs = Math.round(W * (isVertical ? 0.028 : 0.016));
      ctx.font = `800 ${fs}px "Cairo", sans-serif`;
      ctx.fillStyle = "#ffffff";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(items[i].slice(0, 26), nx, ny);
    }

    // Center glowing core node
    const corePop = easeOutBack(clamp(localT / 0.35, 0, 1));
    ctx.beginPath();
    ctx.arc(cx, cy, coreR * corePop, 0, Math.PI * 2);
    ctx.fillStyle = accent;
    ctx.shadowColor = accent;
    ctx.shadowBlur = 28;
    ctx.fill();
    ctx.shadowBlur = 0;

    const cfs = Math.round(W * (isVertical ? 0.036 : 0.022));
    ctx.font = `900 ${cfs}px "Cairo", sans-serif`;
    ctx.fillStyle = "#0b0f19";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(headline.slice(0, 18), cx, cy);
    ctx.restore();
    return true;
  }

  if (layout === "timelineRoad") {
    const steps = (bullets && bullets.length > 0 ? bullets : [headline, subtext]).slice(0, 4);
    ctx.save();
    const startX = W * 0.12;
    const endX = W * 0.88;
    const roadY = cy + H * 0.04;
    const drawP = easeOutCubic(clamp(localT / 0.9, 0, 1));

    // Title top
    const tfs = Math.round(W * (isVertical ? 0.048 : 0.03));
    ctx.font = `900 ${tfs}px "Cairo", sans-serif`;
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";
    ctx.fillText(headline.slice(0, 36), cx, H * 0.22);

    // Base track
    ctx.strokeStyle = "rgba(255,255,255,0.16)";
    ctx.lineWidth = 8;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(startX, roadY);
    ctx.lineTo(endX, roadY);
    ctx.stroke();

    // Glowing progress road
    ctx.strokeStyle = accent;
    ctx.shadowColor = accent;
    ctx.shadowBlur = 16;
    ctx.beginPath();
    ctx.moveTo(startX, roadY);
    ctx.lineTo(startX + (endX - startX) * drawP, roadY);
    ctx.stroke();
    ctx.shadowBlur = 0;

    for (let i = 0; i < steps.length; i++) {
      const frac = steps.length === 1 ? 0.5 : i / (steps.length - 1);
      const sx = startX + (endX - startX) * frac;
      const sp = easeOutBack(clamp((localT - 0.2 - i * 0.22) / 0.4, 0, 1));
      if (sp <= 0.01) continue;

      ctx.beginPath();
      ctx.arc(sx, roadY, 18 * sp, 0, Math.PI * 2);
      ctx.fillStyle = i % 2 === 0 ? accent : accent2;
      ctx.fill();
      ctx.fillStyle = "#0b0f19";
      ctx.font = `900 ${Math.round(16 * sp)}px sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(String(i + 1), sx, roadY + 1);

      const labelY = i % 2 === 0 ? roadY - 68 : roadY + 68;
      const fs = Math.round(W * (isVertical ? 0.028 : 0.017));
      ctx.font = `800 ${fs}px "Cairo", sans-serif`;
      ctx.fillStyle = "#f8fafc";
      ctx.fillText(steps[i].slice(0, 22), sx, labelY);
    }
    ctx.restore();
    return true;
  }

  if (layout === "beforeAfter") {
    const leftText = (bullets && bullets[0]) || (isAr ? "تشتت وضغط مستمر" : "Chaos & Stress");
    const rightText = (bullets && bullets[1]) || subtext || (isAr ? "وضوح وإنجاز حقيقي" : "Clarity & Focus");
    ctx.save();
    const cardW = W * 0.84;
    const cardH = H * (isVertical ? 0.34 : 0.44);
    const x0 = (W - cardW) / 2;
    const y0 = cy - cardH / 2;
    const scanFrac = clamp(0.15 + easeOutCubic(clamp(localT / 1.4, 0, 1)) * 0.38, 0.15, 0.53);
    const splitX = x0 + cardW * scanFrac;

    // Title
    const tfs = Math.round(W * (isVertical ? 0.048 : 0.03));
    ctx.font = `900 ${tfs}px "Cairo", sans-serif`;
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";
    ctx.fillText(headline.slice(0, 36), cx, y0 - 34);

    // BEFORE side (red tint)
    ctx.fillStyle = "rgba(127,29,29,0.55)";
    roundRectPath(ctx, x0, y0, cardW, cardH, 22);
    ctx.fill();

    // AFTER side (emerald/accent glow)
    ctx.save();
    ctx.beginPath();
    ctx.rect(splitX, y0, x0 + cardW - splitX, cardH);
    ctx.clip();
    ctx.fillStyle = "rgba(6,95,70,0.68)";
    roundRectPath(ctx, x0, y0, cardW, cardH, 22);
    ctx.fill();
    ctx.restore();

    // Glowing laser divider
    ctx.strokeStyle = "#34d399";
    ctx.shadowColor = "#34d399";
    ctx.shadowBlur = 22;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(splitX, y0 - 6);
    ctx.lineTo(splitX, y0 + cardH + 6);
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Labels
    const fs = Math.round(W * (isVertical ? 0.034 : 0.022));
    ctx.font = `900 ${fs}px "Cairo", sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#fca5a5";
    ctx.fillText(isAr ? "❌ قبل" : "❌ BEFORE", x0 + (splitX - x0) / 2, y0 + cardH * 0.3);
    ctx.fillStyle = "#ffffff";
    ctx.font = `700 ${Math.round(fs * 0.85)}px "Cairo", sans-serif`;
    ctx.fillText(leftText.slice(0, 22), x0 + (splitX - x0) / 2, y0 + cardH * 0.6);

    ctx.font = `900 ${fs}px "Cairo", sans-serif`;
    ctx.fillStyle = "#6ee7b7";
    ctx.fillText(isAr ? "✅ بعد" : "✅ AFTER", splitX + (x0 + cardW - splitX) / 2, y0 + cardH * 0.3);
    ctx.fillStyle = "#ffffff";
    ctx.font = `700 ${Math.round(fs * 0.85)}px "Cairo", sans-serif`;
    ctx.fillText(rightText.slice(0, 22), splitX + (x0 + cardW - splitX) / 2, y0 + cardH * 0.6);

    ctx.restore();
    return true;
  }

  return false;
}
