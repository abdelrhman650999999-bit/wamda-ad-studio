// V65: WORLD-CLASS ANIMATION & MOTION GRAPHICS ENGINE
// Inspired by Kurzgesagt, Vox / Johnny Harris, TED-Ed, Al Jazeera AJ+ / الدحيح, Apple Keynote & Dark Documentary
// 100% Pure Canvas2D • 60fps • ES5-Safe TypeScript • ZERO MUSIC

export type WorldChannelPresetV65 =
  | "kurzgesagt"
  | "vox_harris"
  | "ted_ed"
  | "dahih_aj"
  | "apple_keynote"
  | "gadzhi_dark";

export interface WorldChannelPresetMetaV65 {
  key: WorldChannelPresetV65;
  badge: string;
  ar: string;
  en: string;
  accent: string;
  accent2: string;
}

export const WORLD_CHANNEL_PRESETS_V65: WorldChannelPresetMetaV65[] = [
  {
    key: "kurzgesagt",
    badge: "🪐",
    ar: "كورتسجيزاجت الفضائي",
    en: "Kurzgesagt Cosmic",
    accent: "#38bdf8",
    accent2: "#f472b6",
  },
  {
    key: "vox_harris",
    badge: "🗺️",
    ar: "فوكس / جوني هاريس",
    en: "Vox / Johnny Harris",
    accent: "#eab308",
    accent2: "#ef4444",
  },
  {
    key: "ted_ed",
    badge: "🎭",
    ar: "تيد إيد القصصي",
    en: "TED-Ed Storybook",
    accent: "#f59e0b",
    accent2: "#a855f7",
  },
  {
    key: "dahih_aj",
    badge: "⚡",
    ar: "الدحيح / AJ+ الفيرال",
    en: "Viral Explainer AJ+",
    accent: "#00f08b",
    accent2: "#3b82f6",
  },
  {
    key: "apple_keynote",
    badge: "✨",
    ar: "أبل كينوت 4K",
    en: "Apple Keynote 4K",
    accent: "#60a5fa",
    accent2: "#c084fc",
  },
  {
    key: "gadzhi_dark",
    badge: "🎬",
    ar: "وثائقي فاخر داكن",
    en: "Dark Documentary",
    accent: "#fbbf24",
    accent2: "#f97316",
  },
];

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

function rr(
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

// 1. World-Class Channel Background Atmosphere Layer
export function drawWorldClassAtmosphereV65(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  globalSec: number,
  localT: number,
  preset: WorldChannelPresetV65,
  accent: string,
  accent2: string,
  isDark: boolean
) {
  ctx.save();
  const baseAlpha = isDark ? 1 : 0.72;

  if (preset === "kurzgesagt") {
    // Layered cosmic parallax orbs + twinkling vector starfield + crisp orbital arcs
    const ox = Math.sin(globalSec * 0.45) * 28;
    const oy = Math.cos(globalSec * 0.35) * 18;

    // Distant glowing planet silhouette (top-right)
    const px = W * 0.86 + ox;
    const py = H * 0.18 + oy;
    const pr = Math.min(W, H) * 0.14;
    const pg = ctx.createRadialGradient(px - pr * 0.3, py - pr * 0.3, pr * 0.1, px, py, pr);
    pg.addColorStop(0, accent);
    pg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.globalAlpha = 0.22 * baseAlpha;
    ctx.fillStyle = pg;
    ctx.beginPath();
    ctx.arc(px, py, pr, 0, Math.PI * 2);
    ctx.fill();

    // Tilted planetary ring
    ctx.globalAlpha = 0.24 * baseAlpha;
    ctx.strokeStyle = accent2;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(px, py, pr * 1.55, pr * 0.32, -0.35 + Math.sin(globalSec * 0.3) * 0.05, 0, Math.PI * 2);
    ctx.stroke();

    // Twinkling geometric stars / plus-sparks
    for (let i = 0; i < 22; i++) {
      const sx = ((i * 197 + 43) % 100) * 0.01 * W + Math.sin(globalSec * 0.4 + i) * 6;
      const sy = ((i * 131 + 19) % 100) * 0.01 * H;
      const tw = 0.35 + 0.65 * Math.abs(Math.sin(globalSec * (1.2 + (i % 4) * 0.4) + i));
      const sz = (i % 3 === 0 ? 4.5 : 2.5) * tw;
      ctx.globalAlpha = 0.38 * tw * baseAlpha;
      ctx.fillStyle = i % 2 === 0 ? accent : accent2;
      ctx.beginPath();
      ctx.arc(sx, sy, sz, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (preset === "vox_harris") {
    // Editorial documentary coordinate grid + live animated map crosshair + golden highlight bar
    ctx.globalAlpha = (isDark ? 0.12 : 0.1) * baseAlpha;
    ctx.strokeStyle = isDark ? "#fde047" : "#334155";
    ctx.lineWidth = 1;
    const step = 64;
    const drift = (globalSec * 12) % step;
    for (let x = -step; x < W + step; x += step) {
      ctx.beginPath();
      ctx.moveTo(x + drift, 0);
      ctx.lineTo(x + drift, H);
      ctx.stroke();
    }
    for (let y = 0; y < H; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }

    // Animated map radar crosshair
    const cx = W * 0.14 + Math.sin(globalSec * 0.5) * 18;
    const cy = H * 0.82 + Math.cos(globalSec * 0.4) * 12;
    ctx.globalAlpha = 0.32 * baseAlpha;
    ctx.strokeStyle = "#ef4444";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, 24 + Math.sin(globalSec * 2.5) * 4, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - 34, cy);
    ctx.lineTo(cx + 34, cy);
    ctx.moveTo(cx, cy - 34);
    ctx.lineTo(cx, cy + 34);
    ctx.stroke();

    // Subtle editorial coordinate stamp
    ctx.globalAlpha = 0.45;
    ctx.fillStyle = isDark ? "#fde047" : "#b91c1c";
    ctx.font = '700 11px "Inter", monospace';
    ctx.textAlign = "left";
    const lat = (30.04 + Math.sin(globalSec * 0.2) * 0.15).toFixed(2);
    const lng = (31.23 + Math.cos(globalSec * 0.2) * 0.15).toFixed(2);
    ctx.fillText(`DOC // ${lat}°N ${lng}°E`, cx + 40, cy + 4);
  } else if (preset === "ted_ed") {
    // Theatrical museum spotlight cones + warm floating storybook motes + filigree corners
    const cone = ctx.createRadialGradient(W * 0.5, -H * 0.1, 20, W * 0.5, H * 0.35, Math.max(W, H) * 0.72);
    cone.addColorStop(0, "rgba(251, 191, 36, 0.22)");
    cone.addColorStop(0.55, "rgba(168, 85, 247, 0.08)");
    cone.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = cone;
    ctx.fillRect(0, 0, W, H);

    // Corner golden filigree brackets
    ctx.strokeStyle = "#f59e0b";
    ctx.globalAlpha = 0.35;
    ctx.lineWidth = 2.5;
    const m = 22;
    const arm = 36;
    const corners: [number, number, number, number][] = [
      [m, m, 1, 1],
      [W - m, m, -1, 1],
      [m, H - m, 1, -1],
      [W - m, H - m, -1, -1],
    ];
    for (let i = 0; i < corners.length; i++) {
      const c = corners[i];
      ctx.beginPath();
      ctx.moveTo(c[0], c[1] + c[3] * arm);
      ctx.lineTo(c[0], c[1]);
      ctx.lineTo(c[0] + c[2] * arm, c[1]);
      ctx.stroke();
    }
  } else if (preset === "dahih_aj") {
    // High-energy kinetic diagonal studio speed-bars + animated halftone dots
    ctx.globalAlpha = 0.13 * baseAlpha;
    ctx.fillStyle = accent;
    const barShift = (globalSec * 90) % 180;
    for (let i = -2; i < 10; i++) {
      const bx = i * 180 + barShift;
      ctx.beginPath();
      ctx.moveTo(bx, 0);
      ctx.lineTo(bx + 36, 0);
      ctx.lineTo(bx - 64, H);
      ctx.lineTo(bx - 100, H);
      ctx.closePath();
      ctx.fill();
    }
    // Pulsing studio corner glow
    const g1 = ctx.createRadialGradient(0, H, 10, 0, H, W * 0.45);
    g1.addColorStop(0, accent2);
    g1.addColorStop(1, "rgba(0,0,0,0)");
    ctx.globalAlpha = 0.18;
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, W, H);
  } else if (preset === "apple_keynote") {
    // Sweeping specular light beam across canvas + precision minimal ring
    const sweepX = ((globalSec * 0.22) % 1.6 - 0.3) * W;
    const beam = ctx.createLinearGradient(sweepX - 180, 0, sweepX + 180, H);
    beam.addColorStop(0, "rgba(255,255,255,0)");
    beam.addColorStop(0.5, isDark ? "rgba(255,255,255,0.09)" : "rgba(59,130,246,0.08)");
    beam.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = beam;
    ctx.fillRect(0, 0, W, H);

    // Subtle breathing glass ring
    ctx.globalAlpha = 0.14;
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(W * 0.5, H * 0.5, Math.min(W, H) * (0.42 + Math.sin(globalSec * 0.9) * 0.015), 0, Math.PI * 2);
    ctx.stroke();
  } else if (preset === "gadzhi_dark") {
    // Liquid gold floating bokeh particles + cinematic subtle letterbox vignette
    for (let i = 0; i < 18; i++) {
      const px = ((i * 211 + globalSec * (14 + (i % 5) * 4)) % (W + 80)) - 40;
      const py = ((i * 157 - globalSec * (10 + (i % 4) * 3)) % (H + 80) + (H + 80)) % (H + 80) - 40;
      const r = 4 + (i % 4) * 4;
      const g = ctx.createRadialGradient(px, py, 0.5, px, py, r * 2.2);
      g.addColorStop(0, "rgba(251, 191, 36, 0.45)");
      g.addColorStop(1, "rgba(251, 191, 36, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(px, py, r * 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
    // Subtle top/bottom cinema rim lines
    ctx.globalAlpha = 0.3;
    ctx.fillStyle = "#fbbf24";
    ctx.fillRect(0, 0, W * clamp01(localT * 1.5), 3);
    ctx.fillRect(W * (1 - clamp01(localT * 1.5)), H - 3, W, 3);
  }

  ctx.restore();
}

// 2. Auto-Detected Live Animated Data / Stat Widget (Vox / Kurzgesagt Style)
export function drawLiveStatWidgetV65(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  localT: number,
  sceneText: string,
  accent: string,
  isDark: boolean,
  isRtl: boolean
) {
  if (!sceneText) return;
  // Detect percentage (e.g. 85%) or multiplier (e.g. 3x, 10x) or prominent number (e.g. 20, 2026, 500)
  const pctMatch = sceneText.match(/(\d{1,3})\s*%/);
  const multMatch = !pctMatch ? sceneText.match(/(\d{1,2})\s*[xX×]/) : null;
  const numMatch = !pctMatch && !multMatch ? sceneText.match(/\b(\d{2,4})\b/) : null;
  if (!pctMatch && !multMatch && !numMatch) return;

  const p = easeOutBack(clamp01((localT - 0.35) / 0.55));
  if (p <= 0.02) return;

  const isWide = W >= H;
  const cardW = Math.round(Math.min(W, H) * (isWide ? 0.22 : 0.34));
  const cardH = Math.round(cardW * 0.46);
  const x = isRtl ? Math.round(W * 0.045) : W - cardW - Math.round(W * 0.045);
  const y = Math.round(H * (isWide ? 0.13 : 0.12));

  ctx.save();
  ctx.translate(x + cardW / 2, y + cardH / 2);
  ctx.scale(0.8 + 0.2 * p, 0.8 + 0.2 * p);
  ctx.globalAlpha = clamp01(p);
  ctx.translate(-cardW / 2, -cardH / 2);

  // Glass pill background
  rr(ctx, 0, 0, cardW, cardH, 14);
  ctx.fillStyle = isDark ? "rgba(10, 16, 30, 0.84)" : "rgba(255, 255, 255, 0.92)";
  ctx.fill();
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2.2;
  ctx.stroke();

  const countP = easeOutCubic(clamp01((localT - 0.4) / 1.1));
  if (pctMatch) {
    const target = Math.min(100, parseInt(pctMatch[1], 10));
    const cur = Math.round(target * countP);
    const r = cardH * 0.34;
    const cx = cardH * 0.52;
    const cy = cardH * 0.5;
    ctx.strokeStyle = isDark ? "rgba(255,255,255,0.14)" : "rgba(15,23,42,0.12)";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = accent;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (cur / 100));
    ctx.stroke();

    ctx.fillStyle = isDark ? "#ffffff" : "#0f172a";
    ctx.font = `900 ${Math.round(cardH * 0.38)}px "Inter", "Cairo", sans-serif`;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(`${cur}%`, cx + r + 12, cy);
  } else if (multMatch) {
    const target = parseInt(multMatch[1], 10);
    const cur = Math.max(1, Math.round(target * countP));
    ctx.fillStyle = accent;
    ctx.font = `900 ${Math.round(cardH * 0.5)}px "Inter", sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(`${cur}X ⚡`, cardW / 2, cardH / 2);
  } else if (numMatch) {
    const target = parseInt(numMatch[1], 10);
    const cur = Math.round(target * countP);
    ctx.fillStyle = accent;
    ctx.font = `900 ${Math.round(cardH * 0.46)}px "Inter", sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(`#${cur}`, cardW / 2, cardH / 2);
  }

  ctx.restore();
}

// 3. Broadcast Lower-Third / Chapter Ribbon Overlay
export function drawBroadcastLowerThirdV65(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  localT: number,
  sceneDur: number,
  sceneIdx: number,
  totalScenes: number,
  title: string,
  preset: WorldChannelPresetV65,
  accent: string,
  isDark: boolean,
  isRtl: boolean
) {
  // Show cleanly during first 2.6 seconds of each scene
  if (localT > 2.8 || localT < 0.08) return;
  const enter = easeOutCubic(clamp01((localT - 0.08) / 0.38));
  const exit = localT > 2.3 ? 1 - easeOutCubic(clamp01((localT - 2.3) / 0.45)) : 1;
  const alpha = enter * exit;
  if (alpha <= 0.02) return;

  const meta =
    WORLD_CHANNEL_PRESETS_V65.find((m) => m.key === preset) ||
    WORLD_CHANNEL_PRESETS_V65[0];
  const isWide = W >= H;
  const pillW = Math.min(Math.round(W * (isWide ? 0.34 : 0.62)), 440);
  const pillH = Math.round(Math.min(W, H) * 0.068);
  const padX = Math.round(W * 0.045);
  const baseX = isRtl ? W - padX - pillW : padX;
  const slideOffset = (1 - enter) * (isRtl ? 50 : -50);
  const y = Math.round(H * (isWide ? 0.095 : 0.11));

  ctx.save();
  ctx.globalAlpha = alpha * 0.94;
  ctx.translate(baseX + slideOffset, y);

  rr(ctx, 0, 0, pillW, pillH, 10);
  ctx.fillStyle = isDark ? "rgba(8, 13, 25, 0.86)" : "rgba(255, 255, 255, 0.92)";
  ctx.fill();

  // Glowing side accent bar
  ctx.fillStyle = accent;
  const barX = isRtl ? pillW - 6 : 0;
  rr(ctx, barX, 0, 6, pillH, 3);
  ctx.fill();

  ctx.fillStyle = isDark ? "#f8fafc" : "#0f172a";
  ctx.font = `800 ${Math.round(pillH * 0.42)}px "Cairo", "Inter", sans-serif`;
  ctx.direction = isRtl ? "rtl" : "ltr";
  ctx.textAlign = isRtl ? "right" : "left";
  ctx.textBaseline = "middle";
  const label = `${meta.badge} ${String(sceneIdx + 1).padStart(2, "0")}/${String(totalScenes).padStart(2, "0")} • ${(title || "").slice(0, 26)}`;
  ctx.fillText(label, isRtl ? pillW - 16 : 16, pillH / 2);

  // Subtle scene progress underline
  const prog = clamp01(localT / Math.max(1, sceneDur));
  ctx.fillStyle = accent;
  ctx.globalAlpha = alpha * 0.7;
  ctx.fillRect(6, pillH - 3, (pillW - 12) * prog, 3);

  ctx.restore();
}

// 4. World-Class Broadcast Scene Transition Flash / Wipe
export function drawWorldClassTransitionOverlayV65(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  localT: number,
  sceneIdx: number,
  preset: WorldChannelPresetV65,
  accent: string,
  accent2: string
) {
  if (sceneIdx === 0 || localT > 0.42) return;
  const p = easeOutCubic(clamp01(localT / 0.42));
  const inv = 1 - p;

  ctx.save();
  if (preset === "dahih_aj" || preset === "vox_harris") {
    // Diagonal High-Energy Whip Wipe
    const shift = p * (W + H * 0.5);
    ctx.globalAlpha = inv * 0.85;
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.moveTo(shift - 120, 0);
    ctx.lineTo(shift + 90, 0);
    ctx.lineTo(shift - 160, H);
    ctx.lineTo(shift - 370, H);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = accent2;
    ctx.beginPath();
    ctx.moveTo(shift + 90, 0);
    ctx.lineTo(shift + 150, 0);
    ctx.lineTo(shift - 100, H);
    ctx.lineTo(shift - 160, H);
    ctx.closePath();
    ctx.fill();
  } else if (preset === "kurzgesagt") {
    // Expanding Cosmic Ring Pulse
    ctx.globalAlpha = inv * 0.75;
    ctx.strokeStyle = accent;
    ctx.lineWidth = Math.max(4, 38 * inv);
    ctx.beginPath();
    ctx.arc(W / 2, H / 2, Math.hypot(W, H) * 0.6 * p, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    // Cinema Light Bloom Flash (Apple / TED-Ed / Dark Doc)
    ctx.globalAlpha = inv * 0.42;
    const g = ctx.createRadialGradient(W / 2, H / 2, 10, W / 2, H / 2, Math.max(W, H) * 0.75);
    g.addColorStop(0, "#ffffff");
    g.addColorStop(0.5, accent);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }
  ctx.restore();
}
