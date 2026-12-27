// Whiteboard PRO 5.0 — Modular Engine (Pack 2: True Stroke-by-Stroke Vector Doodles, Realistic Hand, Ink & Sketch Wobble)
// ZERO background music — 100% client-side 60fps Canvas
import {
  AvatarPose50,
  CalloutStyle50,
  EXTENDED_DOODLES_50,
  ExtendedDoodleId50,
  getAvatarPaths50,
  getExtraDoodlePaths50,
} from "./whiteboardAssets50";
import { ChartMode50, drawAnimatedChart50 } from "./whiteboardCharts50";
import {
  NormalizedStroke50,
  SceneDiagramMode50,
  drawComposedDiagram50,
  scaleNormalizedPaths50,
} from "./whiteboardComposer50";
import { drawAvatarLiveExpressions50 } from "./whiteboardAvatarLive50";
import { drawHandUltra60, drawIllustrationRevealUltra60 } from "./whiteboardHandUltra60";
import {
  computeInfiniteCamState60,
  drawInfiniteBoardFinale60,
} from "./whiteboardInfiniteCamera60";
import {
  SceneLayoutMode60,
  drawSpecialSceneLayout60,
} from "./whiteboardLayoutsUltra60";

export type AspectMode50 = "9:16" | "16:9";
export type BoardSurface50 = "whiteboard" | "chalkboard" | "blueprint" | "kraft";
export type HandStyle50 = "marker_hand" | "pen_only" | "chalk_hand" | "none";
export type DoodleId50 = ExtendedDoodleId50;
export type InkPreset50 = "auto" | "blue" | "emerald" | "crimson" | "gold" | "obsidian";
export type StrokeWidth50 = "thin" | "medium" | "bold";
export type CameraMode50 = "static" | "zoom_in" | "zoom_out" | "pan_left" | "pan_right";
export type TransitionMode50 = "eraser_wipe" | "slide_pan" | "fade_clean" | "none";
export type FontStyle50 = "cairo" | "amiri" | "system";
export type TextAnim50 = "typewriter" | "word_pop" | "slide_up";
export type HighlightColor50 = "yellow" | "green" | "pink" | "cyan";

export interface WbScene50 {
  id: string;
  title: string;
  subtitle: string;
  highlightWord: string;
  doodle: DoodleId50;
  avatarPose?: AvatarPose50;
  callout?: CalloutStyle50;
  sketchDataUrl?: string;
  badgeText?: string;
  chartMode?: ChartMode50;
  chartData?: string;
  diagramMode?: SceneDiagramMode50;
  diagramLabels?: string;
  customSketchPaths?: NormalizedStroke50[];
  customSketchLabel?: string;
  layoutMode?: SceneLayoutMode60;
  ctaText?: string;
  durationSec: number;
}

export interface WbProject50 {
  aspect: AspectMode50;
  surface: BoardSurface50;
  handStyle: HandStyle50;
  inkPreset?: InkPreset50;
  strokeWidth?: StrokeWidth50;
  sketchWobble?: boolean;
  cameraMode?: CameraMode50;
  transitionMode?: TransitionMode50;
  studioLighting?: boolean;
  fontStyle?: FontStyle50;
  textAnim?: TextAnim50;
  highlightColor?: HighlightColor50;
  showProgressBar?: boolean;
  avatarLiveExpr?: boolean;
  infiniteBoard?: boolean;
  brandTag: string;
  scenes: WbScene50[];
}

export const INK_PRESETS_50: Record<InkPreset50, { ar: string; en: string; color: string | null }> = {
  auto: { ar: "تلقائي", en: "Auto", color: null },
  blue: { ar: "أزرق ماركر", en: "Marker Blue", color: "#2563eb" },
  emerald: { ar: "أخضر زمردي", en: "Emerald", color: "#10b981" },
  crimson: { ar: "أحمر بارز", en: "Crimson", color: "#e11d48" },
  gold: { ar: "ذهبي فاخر", en: "Royal Gold", color: "#d97706" },
  obsidian: { ar: "أسود حبر", en: "Obsidian Ink", color: "#0f172a" },
};

export const BOARD_SURFACES_50: Record<
  BoardSurface50,
  { ar: string; en: string; bg: string; grid: string; ink: string; accent: string; highlight: string }
> = {
  whiteboard: {
    ar: "⬜ سبورة بيضاء",
    en: "⬜ Classic Whiteboard",
    bg: "#f8fafc",
    grid: "rgba(15,23,42,0.05)",
    ink: "#0f172a",
    accent: "#2563eb",
    highlight: "rgba(250,204,21,0.45)",
  },
  chalkboard: {
    ar: "⬛ سبورة طباشير",
    en: "⬛ Dark Chalkboard",
    bg: "#111827",
    grid: "rgba(255,255,255,0.05)",
    ink: "#f8fafc",
    accent: "#34d399",
    highlight: "rgba(52,211,153,0.28)",
  },
  blueprint: {
    ar: "🟦 ورق هندسي",
    en: "🟦 Architect Grid",
    bg: "#0c2461",
    grid: "rgba(147,197,253,0.14)",
    ink: "#ffffff",
    accent: "#38bdf8",
    highlight: "rgba(56,189,248,0.32)",
  },
  kraft: {
    ar: "📜 ورق كرافت دافئ",
    en: "📜 Warm Kraft Paper",
    bg: "#f5ebd6",
    grid: "rgba(120,53,15,0.07)",
    ink: "#292524",
    accent: "#b45309",
    highlight: "rgba(245,158,11,0.35)",
  },
};

export const DOODLES_50 = EXTENDED_DOODLES_50;
const _LEGACY_DOODLES_50 = [
  { id: "bulb", ar: "فكرة", en: "Idea", emoji: "💡" },
  { id: "rocket", ar: "انطلاق", en: "Launch", emoji: "🚀" },
  { id: "chart", ar: "نمو", en: "Growth", emoji: "📈" },
  { id: "check", ar: "حل مضمون", en: "Verified", emoji: "✅" },
  { id: "book", ar: "تعليم", en: "Study", emoji: "📘" },
  { id: "phone", ar: "موبايل", en: "Mobile", emoji: "📱" },
  { id: "target", ar: "هدف", en: "Target", emoji: "🎯" },
  { id: "heart", ar: "قيمة", en: "Care", emoji: "❤️" },
];

export const DEFAULT_WB_PROJECT_50: WbProject50 = {
  aspect: "9:16",
  surface: "whiteboard",
  handStyle: "marker_hand",
  inkPreset: "auto",
  strokeWidth: "medium",
  sketchWobble: true,
  cameraMode: "zoom_in",
  transitionMode: "eraser_wipe",
  studioLighting: true,
  fontStyle: "cairo",
  textAnim: "word_pop",
  highlightColor: "yellow",
  showProgressBar: true,
  brandTag: "@WamdaStudio",
  scenes: [
    {
      id: "sc_1",
      title: "هل تعبت من ضياع وقتك في المونتاج؟",
      subtitle: "في 60 ثانية بس تقدر تحوّل فكرتك لفيديو وايت بورد احترافي من موبايلك.",
      highlightWord: "60 ثانية",
      doodle: "bulb",
      durationSec: 4,
    },
    {
      id: "sc_2",
      title: "رسم تدريجي واضح بصوتك البشري",
      subtitle: "بدون أي موسيقى خلفية — تركيز كامل على رسالتك التعليمية أو الإعلانية.",
      highlightWord: "بدون أي موسيقى",
      doodle: "rocket",
      durationSec: 4,
    },
    {
      id: "sc_3",
      title: "ابدأ مشروعك دلوقتي بضغطة واحدة",
      subtitle: "جرّب القوالب الجاهزة وصدّر فيديوهاتك بجودة HD في ثوانٍ.",
      highlightWord: "جودة HD",
      doodle: "target",
      durationSec: 4,
    },
  ],
};

function easeInOutCubic(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxW: number): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const out: string[] = [];
  let cur = words[0];
  for (let i = 1; i < words.length; i++) {
    const t = `${cur} ${words[i]}`;
    if (ctx.measureText(t).width <= maxW) cur = t;
    else {
      out.push(cur);
      cur = words[i];
    }
  }
  out.push(cur);
  return out;
}

// Deterministic organic wobble so hand-drawn lines feel alive without flickering
function wobbleOffset(idx: number, seed: number, enabled: boolean): [number, number] {
  if (!enabled) return [0, 0];
  const wx = Math.sin(idx * 12.9898 + seed * 78.233) * 1.6;
  const wy = Math.cos(idx * 4.1414 + seed * 39.112) * 1.6;
  return [wx, wy];
}

function drawPolylineProgress(
  ctx: CanvasRenderingContext2D,
  pts: Array<[number, number]>,
  progress: number,
  wobble: boolean,
  seed: number
): [number, number] {
  if (pts.length < 2 || progress <= 0) return pts[0] || [0, 0];
  const segLens: number[] = [];
  let total = 0;
  for (let i = 1; i < pts.length; i++) {
    const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    segLens.push(d);
    total += d;
  }
  let remain = Math.min(1, progress) * total;
  const [w0x, w0y] = wobbleOffset(0, seed, wobble);
  ctx.beginPath();
  ctx.moveTo(pts[0][0] + w0x, pts[0][1] + w0y);
  let tip: [number, number] = pts[0];
  for (let i = 0; i < segLens.length; i++) {
    const len = segLens[i];
    const [wix, wiy] = wobbleOffset(i + 1, seed, wobble);
    if (remain >= len) {
      ctx.lineTo(pts[i + 1][0] + wix, pts[i + 1][1] + wiy);
      tip = [pts[i + 1][0] + wix, pts[i + 1][1] + wiy];
      remain -= len;
    } else {
      const f = len > 0 ? remain / len : 0;
      const nx = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f + wix * f;
      const ny = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f + wiy * f;
      ctx.lineTo(nx, ny);
      tip = [nx, ny];
      break;
    }
  }
  ctx.stroke();
  return tip;
}

function sampleCircle(cx: number, cy: number, radius: number, steps = 24, startAng = -Math.PI / 2, sweep = Math.PI * 2): Array<[number, number]> {
  const pts: Array<[number, number]> = [];
  for (let i = 0; i <= steps; i++) {
    const a = startAng + (sweep * i) / steps;
    pts.push([cx + Math.cos(a) * radius, cy + Math.sin(a) * radius]);
  }
  return pts;
}

// Phase 6: Unique hand-crafted multi-stroke vector paths for EVERY doodle!
function getDoodlePaths(doodle: DoodleId50, cx: number, cy: number, r: number): Array<Array<[number, number]>> {
  const extra = getExtraDoodlePaths50(doodle, cx, cy, r);
  if (extra) return extra;
  if (doodle === "bulb") {
    const glass = sampleCircle(cx, cy - r * 0.15, r * 0.52, 20, Math.PI * 0.72, Math.PI * 1.56);
    glass.push([cx + r * 0.24, cy + r * 0.45], [cx - r * 0.24, cy + r * 0.45], glass[0]);
    return [
      glass,
      [[cx - r * 0.22, cy + r * 0.6], [cx + r * 0.22, cy + r * 0.6]],
      [[cx - r * 0.16, cy + r * 0.74], [cx + r * 0.16, cy + r * 0.74]],
      [[cx, cy - r * 0.98], [cx, cy - r * 0.78]],
      [[cx - r * 0.76, cy - r * 0.6], [cx - r * 0.6, cy - r * 0.46]],
      [[cx + r * 0.76, cy - r * 0.6], [cx + r * 0.6, cy - r * 0.46]],
    ];
  }
  if (doodle === "rocket") {
    return [
      [
        [cx, cy - r],
        [cx + r * 0.42, cy - r * 0.25],
        [cx + r * 0.42, cy + r * 0.48],
        [cx - r * 0.42, cy + r * 0.48],
        [cx - r * 0.42, cy - r * 0.25],
        [cx, cy - r],
      ],
      sampleCircle(cx, cy - r * 0.1, r * 0.18, 16),
      [[cx - r * 0.42, cy + r * 0.15], [cx - r * 0.8, cy + r * 0.68], [cx - r * 0.42, cy + r * 0.48]],
      [[cx + r * 0.42, cy + r * 0.15], [cx + r * 0.8, cy + r * 0.68], [cx + r * 0.42, cy + r * 0.48]],
      [[cx - r * 0.18, cy + r * 0.56], [cx, cy + r * 0.96], [cx + r * 0.18, cy + r * 0.56]],
    ];
  }
  if (doodle === "chart") {
    return [
      [[cx - r * 0.9, cy - r * 0.75], [cx - r * 0.9, cy + r * 0.75], [cx + r * 0.95, cy + r * 0.75]],
      [[cx - r * 0.65, cy + r * 0.75], [cx - r * 0.65, cy + r * 0.25], [cx - r * 0.35, cy + r * 0.25], [cx - r * 0.35, cy + r * 0.75]],
      [[cx - r * 0.15, cy + r * 0.75], [cx - r * 0.15, cy - r * 0.1], [cx + r * 0.15, cy - r * 0.1], [cx + r * 0.15, cy + r * 0.75]],
      [[cx + r * 0.35, cy + r * 0.75], [cx + r * 0.35, cy - r * 0.52], [cx + r * 0.65, cy - r * 0.52], [cx + r * 0.65, cy + r * 0.75]],
      [[cx - r * 0.7, cy + r * 0.05], [cx, cy - r * 0.32], [cx + r * 0.75, cy - r * 0.78]],
    ];
  }
  if (doodle === "check") {
    return [
      sampleCircle(cx, cy, r * 0.82, 24),
      [[cx - r * 0.42, cy + r * 0.04], [cx - r * 0.08, cy + r * 0.38], [cx + r * 0.46, cy - r * 0.34]],
    ];
  }
  if (doodle === "book") {
    return [
      [[cx, cy - r * 0.52], [cx - r * 0.82, cy - r * 0.64], [cx - r * 0.82, cy + r * 0.56], [cx, cy + r * 0.68], [cx, cy - r * 0.52]],
      [[cx, cy - r * 0.52], [cx + r * 0.82, cy - r * 0.64], [cx + r * 0.82, cy + r * 0.56], [cx, cy + r * 0.68]],
      [[cx - r * 0.62, cy - r * 0.22], [cx - r * 0.18, cy - r * 0.16]],
      [[cx - r * 0.62, cy + r * 0.08], [cx - r * 0.18, cy + r * 0.14]],
      [[cx + r * 0.18, cy - r * 0.16], [cx + r * 0.62, cy - r * 0.22]],
      [[cx + r * 0.18, cy + r * 0.14], [cx + r * 0.62, cy + r * 0.08]],
    ];
  }
  if (doodle === "phone") {
    return [
      [
        [cx - r * 0.48, cy - r * 0.85],
        [cx + r * 0.48, cy - r * 0.85],
        [cx + r * 0.48, cy + r * 0.85],
        [cx - r * 0.48, cy + r * 0.85],
        [cx - r * 0.48, cy - r * 0.85],
      ],
      [[cx - r * 0.36, cy - r * 0.58], [cx + r * 0.36, cy - r * 0.58], [cx + r * 0.36, cy + r * 0.52], [cx - r * 0.36, cy + r * 0.52], [cx - r * 0.36, cy - r * 0.58]],
      [[cx - r * 0.12, cy + r * 0.68], [cx + r * 0.12, cy + r * 0.68]],
    ];
  }
  if (doodle === "target") {
    return [
      sampleCircle(cx, cy, r * 0.82, 24),
      sampleCircle(cx, cy, r * 0.48, 20),
      sampleCircle(cx, cy, r * 0.16, 14),
      [[cx + r * 0.88, cy - r * 0.88], [cx + r * 0.08, cy - r * 0.08]],
      [[cx + r * 0.88, cy - r * 0.88], [cx + r * 0.58, cy - r * 0.88]],
      [[cx + r * 0.88, cy - r * 0.88], [cx + r * 0.88, cy - r * 0.58]],
    ];
  }
  // heart
  const heartPts: Array<[number, number]> = [];
  for (let i = 0; i <= 32; i++) {
    const t = (Math.PI * 2 * i) / 32;
    const hx = 16 * Math.pow(Math.sin(t), 3);
    const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
    heartPts.push([cx + (hx / 18) * r * 0.9, cy + (hy / 18) * r * 0.9]);
  }
  return [heartPts];
}

// Phase 7: Realistic Angled Hand + Chisel Marker / Chalk Stick

function safeRoundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number | number[]
) {
  if (typeof ctx.roundRect === "function") {
    ctx.roundRect(x, y, w, h, r);
  } else {
    ctx.rect(x, y, w, h);
  }
}

function drawHandCursor(ctx: CanvasRenderingContext2D, x: number, y: number, style: HandStyle50, accent: string) {
  if (style === "none") return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.18);

  // Soft drop shadow for realistic depth
  ctx.shadowColor = "rgba(0,0,0,0.28)";
  ctx.shadowBlur = 10;
  ctx.shadowOffsetX = 4;
  ctx.shadowOffsetY = 6;

  // Nib / Tip
  ctx.fillStyle = style === "chalk_hand" ? "#ffffff" : accent;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(10, 22);
  ctx.lineTo(2, 25);
  ctx.closePath();
  ctx.fill();

  // Marker barrel
  ctx.fillStyle = style === "chalk_hand" ? "#e2e8f0" : "#1e293b";
  ctx.beginPath();
  safeRoundRect(ctx, 4, 20, 15, 56, 5);
  ctx.fill();
  ctx.fillStyle = accent;
  ctx.fillRect(4, 28, 15, 10);

  if (style !== "pen_only") {
    // Thumb + Index + Palm
    ctx.fillStyle = "#f1c27d";
    ctx.strokeStyle = "#92400e";
    ctx.lineWidth = 1.8;
    // Palm
    ctx.beginPath();
    ctx.ellipse(30, 62, 22, 28, -0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Gripping fingers
    ctx.beginPath();
    safeRoundRect(ctx, 10, 34, 20, 11, 5);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    safeRoundRect(ctx, 12, 46, 22, 11, 5);
    ctx.fill();
    ctx.stroke();
    // Sleeve cuff
    ctx.fillStyle = "#0f172a";
    ctx.beginPath();
    safeRoundRect(ctx, 30, 82, 36, 44, 8);
    ctx.fill();
  }
  ctx.restore();
}

const sketchImgCache = new Map<string, HTMLImageElement>();

export function renderWhiteboardFrame50(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  project: WbProject50,
  sceneIdx: number,
  rawProgress: number
) {
  const surf = BOARD_SURFACES_50[project.surface];
  const scene = project.scenes[sceneIdx];
  const inkColor =
    (project.inkPreset && INK_PRESETS_50[project.inkPreset]?.color) || surf.accent;
  const strokeMult = project.strokeWidth === "thin" ? 0.72 : project.strokeWidth === "bold" ? 1.38 : 1;
  const wobble = project.sketchWobble !== false;

  // 1. Board surface + subtle architectural grid
  ctx.fillStyle = surf.bg;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = surf.grid;
  ctx.lineWidth = 1;
  const infCam = project.infiniteBoard
    ? computeInfiniteCamState60(sceneIdx, project.scenes.length, rawProgress, w, h)
    : null;
  const step = Math.round(w / 14);
  const gxOff = infCam ? ((infCam.gridShiftX % step) + step) % step : 0;
  const gyOff = infCam ? ((infCam.gridShiftY % step) + step) % step : 0;
  for (let x = gxOff; x < w; x += step) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let y = gyOff; y < h; y += step) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  if (!scene) return;

  const camMode: CameraMode50 = project.cameraMode || "zoom_in";
  const transMode: TransitionMode50 = project.transitionMode || "eraser_wipe";
  const camP = easeInOutCubic(Math.min(1, rawProgress / 0.88));
  let camScale = 1;
  let camTx = 0;
  let camTy = 0;
  if (camMode === "zoom_in") camScale = 0.96 + 0.08 * camP;
  else if (camMode === "zoom_out") camScale = 1.06 - 0.08 * camP;
  else if (camMode === "pan_left") camTx = (0.5 - camP) * w * 0.06;
  else if (camMode === "pan_right") camTx = (camP - 0.5) * w * 0.06;

  // Infinite Board VideoScribe Pan-In Offset
  if (infCam) {
    camTx += infCam.panOffsetX;
    camTy += infCam.panOffsetY;
  }

  // Slide pan exit offset
  const transP = rawProgress > 0.88 ? (rawProgress - 0.88) / 0.12 : 0;
  if (!infCam && transMode === "slide_pan" && transP > 0) {
    camTx -= easeInOutCubic(transP) * w;
  }

  ctx.save();
  ctx.translate(w / 2 + camTx, h / 2 + camTy);
  ctx.scale(camScale, camScale);
  ctx.translate(-w / 2, -h / 2);

  const layoutMode: SceneLayoutMode60 = scene.layoutMode || "classic";
  const isSpecialLayout =
    layoutMode === "checklist" || layoutMode === "two_col" || layoutMode === "cta_card";

  if (isSpecialLayout) {
    const lFont =
      project.fontStyle === "amiri"
        ? "Amiri, serif"
        : project.fontStyle === "system"
        ? "system-ui, sans-serif"
        : "Cairo, sans-serif";
    const spTip = drawSpecialSceneLayout60(
      ctx,
      layoutMode,
      w,
      h,
      scene.title,
      scene.subtitle,
      scene.ctaText,
      project.brandTag,
      rawProgress,
      inkColor,
      surf.ink,
      surf.bg,
      lFont
    );
    if (spTip && rawProgress < 0.9) {
      drawHandUltra60(ctx, spTip[0], spTip[1], project.handStyle, inkColor, Math.min(w, h), rawProgress);
    }
    ctx.restore();
    if (infCam && infCam.finaleZoomBlend > 0.01) {
      drawInfiniteBoardFinale60(
        ctx, w, h, project, infCam.finaleZoomBlend, surf.bg, surf.grid, inkColor, surf.ink, lFont
      );
    }
    if (project.showProgressBar !== false && project.scenes.length > 0) {
      const overallP = (sceneIdx + Math.min(1, rawProgress)) / project.scenes.length;
      ctx.fillStyle = "rgba(148,163,184,0.22)";
      ctx.fillRect(0, h - 8, w, 8);
      ctx.fillStyle = inkColor;
      ctx.fillRect(0, h - 8, w * overallP, 8);
    }
    return;
  }

  const isPortrait = h > w;
  const isFullVisual = layoutMode === "full_visual";
  const doodleCx = isFullVisual ? w / 2 : isPortrait ? w / 2 : w * 0.25;
  const doodleCy = isFullVisual ? h * 0.4 : isPortrait ? h * 0.26 : h * 0.48;
  const doodleR = Math.min(w, h) * (isFullVisual ? 0.27 : 0.165);

  // 2. Smooth Eased Progressive Vector Doodle (0.00 -> 0.46)
  const drawPhase = easeInOutCubic(Math.min(1, rawProgress / 0.46));
  const useChart = Boolean(scene.chartMode && scene.chartMode !== "none");
  const useDiagram = !useChart && Boolean(scene.diagramMode && scene.diagramMode !== "none");
  const useCustomVec = !useChart && !useDiagram && Array.isArray(scene.customSketchPaths) && scene.customSketchPaths.length > 0;
  const useSketch = !useChart && !useDiagram && !useCustomVec && Boolean(scene.sketchDataUrl);
  const useAvatar = !useChart && !useDiagram && !useCustomVec && !useSketch && scene.avatarPose && scene.avatarPose !== "none";
  const paths = useChart || useDiagram || useSketch
    ? []
    : useCustomVec
    ? scaleNormalizedPaths50(scene.customSketchPaths!, doodleCx, doodleCy, doodleR)
    : useAvatar
    ? getAvatarPaths50(scene.avatarPose as AvatarPose50, doodleCx, doodleCy, doodleR)
    : getDoodlePaths(scene.doodle, doodleCx, doodleCy, doodleR);
  ctx.strokeStyle = inkColor;
  ctx.lineWidth = Math.max(3, Math.round(w * 0.0085 * strokeMult));
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  let penTip: [number, number] | null = null;
  const perPath = 1 / Math.max(1, paths.length);
  for (let i = 0; i < paths.length; i++) {
    const localP = Math.max(0, Math.min(1, (drawPhase - i * perPath) / perPath));
    if (localP > 0) {
      const tip = drawPolylineProgress(ctx, paths[i], localP, wobble, i + sceneIdx * 7);
      if (localP < 1) penTip = tip;
    }
  }

  // Pack 13 Finale (Phases 61–62): Live Expressive Presenter Lip-Sync, Eye Blinking & Gestures
  if (useAvatar && project.avatarLiveExpr !== false) {
    drawAvatarLiveExpressions50(
      ctx,
      scene.avatarPose as AvatarPose50,
      doodleCx,
      doodleCy,
      doodleR,
      rawProgress,
      scene.durationSec || 4,
      inkColor,
      surf.bg
    );
  }

  if (useChart && scene.chartMode) {
    const cFont =
      project.fontStyle === "amiri"
        ? "Amiri, serif"
        : project.fontStyle === "system"
        ? "system-ui, sans-serif"
        : "Cairo, sans-serif";
    const cTip = drawAnimatedChart50(
      ctx,
      scene.chartMode,
      scene.chartData,
      doodleCx,
      doodleCy,
      doodleR,
      drawPhase,
      inkColor,
      surf.ink,
      cFont
    );
    if (cTip && drawPhase < 1) penTip = cTip;
  }

  if (useDiagram && scene.diagramMode) {
    const dFont =
      project.fontStyle === "amiri"
        ? "Amiri, serif"
        : project.fontStyle === "system"
        ? "system-ui, sans-serif"
        : "Cairo, sans-serif";
    const dTip = drawComposedDiagram50(
      ctx,
      scene.diagramMode,
      scene.diagramLabels,
      doodleCx,
      doodleCy,
      doodleR,
      drawPhase,
      inkColor,
      surf.ink,
      dFont
    );
    if (dTip && drawPhase < 1) penTip = dTip;
  }

  if (useSketch && scene.sketchDataUrl) {
    let simg = sketchImgCache.get(scene.sketchDataUrl);
    if (!simg) {
      simg = new Image();
      simg.src = scene.sketchDataUrl;
      sketchImgCache.set(scene.sketchDataUrl, simg);
    }
    if (simg.complete && simg.naturalWidth > 0) {
      const tip = drawIllustrationRevealUltra60(
        ctx,
        simg,
        doodleCx,
        doodleCy,
        doodleR,
        drawPhase,
        project.surface
      );
      if (tip && drawPhase < 1) {
        penTip = tip;
      }
    }
  }

  // 3. Progressive Title + Decorative Hand-Drawn Underline Flourish (0.40 -> 0.84)
  const textPhase = Math.max(0, Math.min(1, (rawProgress - 0.4) / 0.42));
  const textAreaX = isFullVisual ? w / 2 : isPortrait ? w / 2 : w * 0.67;
  const textMaxW = isFullVisual ? w * 0.88 : isPortrait ? w * 0.84 : w * 0.54;
  let textY = isFullVisual ? h * 0.76 : isPortrait ? h * 0.5 : h * 0.34;

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  const fontFamily =
    project.fontStyle === "amiri"
      ? "Amiri, serif"
      : project.fontStyle === "system"
      ? "system-ui, sans-serif"
      : "Cairo, sans-serif";
  const textAnim: TextAnim50 = project.textAnim || "word_pop";
  const hlMap: Record<HighlightColor50, string> = {
    yellow: "rgba(250,204,21,0.48)",
    green: "rgba(52,211,153,0.38)",
    pink: "rgba(244,114,182,0.40)",
    cyan: "rgba(56,189,248,0.40)",
  };
  const activeHighlight = project.highlightColor ? hlMap[project.highlightColor] : surf.highlight;

  const titleFont = Math.round(Math.min(w, h) * 0.066);
  // Phase 30: Optional Scene Badge Pill
  if (scene.badgeText && scene.badgeText.trim() && textPhase > 0.05) {
    const bf = Math.round(Math.min(w, h) * 0.032);
    ctx.font = `800 ${bf}px ${fontFamily}`;
    const bw = ctx.measureText(scene.badgeText.trim()).width + 28;
    const bh = bf * 1.7;
    const by = textY - titleFont * 1.15;
    ctx.fillStyle = inkColor;
    ctx.beginPath();
    safeRoundRect(ctx, textAreaX - bw / 2, by - bh / 2, bw, bh, 999);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.fillText(scene.badgeText.trim(), textAreaX, by + 1);
  }
  ctx.font = `900 ${titleFont}px ${fontFamily}`;
  const titleLines = wrapLines(ctx, scene.title, textMaxW);
  const visibleTitleChars = Math.ceil(scene.title.length * Math.min(1, textPhase * 1.35));

  if (scene.callout && scene.callout !== "none" && textPhase > 0.15) {
    ctx.save();
    ctx.strokeStyle = inkColor;
    ctx.lineWidth = Math.max(2.5, Math.round(w * 0.005 * strokeMult));
    const cw = textMaxW * 0.94;
    const ch = Math.max(80, titleLines.length * titleFont * 1.45 + 24);
    const cxBox = textAreaX - cw / 2;
    const cyBox = textY - titleFont * 0.72;
    ctx.beginPath();
    if (scene.callout === "bubble") {
      safeRoundRect(ctx, cxBox, cyBox, cw, ch, 26);
    } else if (scene.callout === "ribbon") {
      ctx.fillStyle = activeHighlight;
      ctx.fillRect(cxBox, cyBox, cw, ch);
      ctx.rect(cxBox, cyBox, cw, ch);
    } else {
      safeRoundRect(ctx, cxBox, cyBox, cw, ch, 10);
    }
    ctx.stroke();
    ctx.restore();
  }

  let charCursor = 0;
  for (const line of titleLines) {
    const take = Math.max(0, Math.min(line.length, visibleTitleChars - charCursor));
    let shown = line.slice(0, take);
    if (textAnim === "word_pop") {
      const lWords = line.split(" ");
      const countW = Math.ceil(lWords.length * Math.min(1, textPhase * 1.35));
      shown = lWords.slice(0, countW).join(" ");
    } else if (textAnim === "slide_up") {
      shown = textPhase > 0.1 ? line : "";
    }
    charCursor += line.length + 1;

    if (shown) {
      if (scene.highlightWord.trim() && shown.includes(scene.highlightWord.trim())) {
        const mw = ctx.measureText(shown).width;
        ctx.fillStyle = activeHighlight;
        ctx.fillRect(textAreaX - mw / 2 - 6, textY - titleFont * 0.44, mw + 12, titleFont * 0.88);
      }
      ctx.fillStyle = surf.ink;
      ctx.fillText(shown, textAreaX, textY);
      if (take < line.length) {
        penTip = [textAreaX, textY + 6];
      }
    }
    textY += titleFont * 1.4;
  }

  // Phase 10: Hand-drawn underline flourish under title
  const flourishP = Math.max(0, Math.min(1, (rawProgress - 0.72) / 0.14));
  if (flourishP > 0) {
    ctx.strokeStyle = inkColor;
    ctx.lineWidth = Math.max(3, Math.round(w * 0.006 * strokeMult));
    const flW = Math.min(textMaxW * 0.45, 160);
    const flPts: Array<[number, number]> = [
      [textAreaX - flW, textY - 8],
      [textAreaX, textY - 4],
      [textAreaX + flW, textY - 10],
    ];
    const tip = drawPolylineProgress(ctx, flPts, flourishP, wobble, 99);
    if (flourishP < 1) penTip = tip;
  }

  // Subtitle
  const subPhase = Math.max(0, Math.min(1, (rawProgress - 0.62) / 0.28));
  if (subPhase > 0 && scene.subtitle.trim()) {
    textY += 16;
    const subFont = Math.round(Math.min(w, h) * 0.04);
    ctx.font = `600 ${subFont}px ${fontFamily}`;
    ctx.fillStyle = surf.ink;
    ctx.globalAlpha = 0.85 * subPhase;
    const subLines = wrapLines(ctx, scene.subtitle, textMaxW);
    for (const sl of subLines) {
      ctx.fillText(sl, textAreaX, textY);
      textY += subFont * 1.48;
    }
    ctx.globalAlpha = 1;
  }

  // 4. Footer Brand Tag
  ctx.fillStyle = surf.ink;
  ctx.globalAlpha = 0.55;
  ctx.font = `700 ${Math.round(Math.min(w, h) * 0.028)}px Cairo, sans-serif`;
  ctx.fillText(
    `${project.brandTag ? project.brandTag + " • " : ""}${sceneIdx + 1}/${project.scenes.length}`,
    w / 2,
    h - Math.round(h * 0.045)
  );
  ctx.globalAlpha = 1;

  // 5. Realistic Hand Cursor
  if (penTip && rawProgress < 0.9) {
    drawHandUltra60(ctx, penTip[0], penTip[1], project.handStyle, inkColor, Math.min(w, h), rawProgress);
  }
  ctx.restore();

  // Phase 22: Realistic Felt Whiteboard Eraser Wipe Transition
  if (!infCam && transMode === "eraser_wipe" && transP > 0) {
    const ep = easeInOutCubic(transP);
    const wipeX = ep * (w + 160) - 80;
    ctx.fillStyle = surf.bg;
    ctx.fillRect(0, 0, Math.max(0, wipeX), h);
    // Draw physical felt eraser sweeping across
    const ey = h * (0.25 + 0.45 * Math.sin(ep * Math.PI * 2));
    ctx.save();
    ctx.translate(wipeX, ey);
    ctx.rotate(-0.12);
    ctx.shadowColor = "rgba(0,0,0,0.35)";
    ctx.shadowBlur = 14;
    ctx.fillStyle = "#1e293b";
    ctx.beginPath();
    safeRoundRect(ctx, -22, -65, 44, 130, 10);
    ctx.fill();
    ctx.fillStyle = "#f59e0b";
    ctx.fillRect(-16, -55, 16, 110);
    ctx.restore();
  } else if (!infCam && transMode === "fade_clean" && transP > 0) {
    ctx.fillStyle = surf.bg;
    ctx.globalAlpha = easeInOutCubic(transP);
    ctx.fillRect(0, 0, w, h);
    ctx.globalAlpha = 1;
  }

  // Whiteboard ULTRA 6.0 (Pack 3/5): Finale Full-Board Zoom-Out Overview
  if (infCam && infCam.finaleZoomBlend > 0.01) {
    const fFont =
      project.fontStyle === "amiri"
        ? "Amiri, serif"
        : project.fontStyle === "system"
        ? "system-ui, sans-serif"
        : "Cairo, sans-serif";
    drawInfiniteBoardFinale60(
      ctx,
      w,
      h,
      project,
      infCam.finaleZoomBlend,
      surf.bg,
      surf.grid,
      inkColor,
      surf.ink,
      fFont
    );
  }

  // Phase 24: Subtle Studio Overhead Lighting Vignette
  if (project.studioLighting !== false) {
    const vig = ctx.createRadialGradient(w / 2, h * 0.42, w * 0.2, w / 2, h / 2, Math.max(w, h) * 0.72);
    vig.addColorStop(0, "rgba(255,255,255,0.04)");
    vig.addColorStop(1, "rgba(0,0,0,0.16)");
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);
  }

  // Phase 29: Sleek Bottom Video Progress Bar
  if (project.showProgressBar !== false && project.scenes.length > 0) {
    const overallP = (sceneIdx + Math.min(1, rawProgress)) / project.scenes.length;
    ctx.fillStyle = "rgba(148,163,184,0.22)";
    ctx.fillRect(0, h - 8, w, 8);
    ctx.fillStyle = inkColor;
    ctx.fillRect(0, h - 8, w * overallP, 8);
  }
}
