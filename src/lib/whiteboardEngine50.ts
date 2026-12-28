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
import { drawHandUltra60, drawIllustrationRevealUltra60, preloadRealHandImage90 } from "./whiteboardHandUltra60";
import { renderViralReelsFrame19 } from "./whiteboardViralReels19";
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
  sketchDataUrl2?: string;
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
  artStyle?: string;
  viralTemplate?: string;
  mascotStyle?: string;
  captionStyle?: string;
  captionSize?: string;
  sceneTransition?: string;
  paletteId?: string;
  bgPattern?: string;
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
  autoVisuals?: boolean;
  brandTag: string;
  logoDataUrl?: string;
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

const sketchImgCache = new Map<string, HTMLImageElement>();

export async function preloadProjectImages15(project: WbProject50): Promise<void> {
  if (typeof Image === "undefined") return;
  const urls = new Set<string>();
  for (const sc of project.scenes || []) {
    if (sc.sketchDataUrl) urls.add(sc.sketchDataUrl);
    if (sc.sketchDataUrl2) urls.add(sc.sketchDataUrl2);
  }
  if (project.logoDataUrl) urls.add(project.logoDataUrl);

  const loadOne = (src: string) =>
    new Promise<void>((resolve) => {
      let img = sketchImgCache.get(src);
      if (!img) {
        img = new Image();
        sketchImgCache.set(src, img);
        img.src = src;
      }
      if (img.complete && img.naturalWidth > 0) {
        resolve();
        return;
      }
      const done = () => resolve();
      img.addEventListener("load", done, { once: true });
      img.addEventListener("error", done, { once: true });
      setTimeout(done, 3000);
    });

  await Promise.all([preloadRealHandImage90(), ...Array.from(urls).map(loadOne)]);
}

export function renderWhiteboardFrame50(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  project: WbProject50,
  sceneIdx: number,
  rawProgress: number
) {
  // Wamda Viral Reels Studio 19.0: Signature Polaroid + Checklist + Mascot + Karaoke Reels look!
  if ((project as { viralMode?: boolean }).viralMode !== false) {
    renderViralReelsFrame19(ctx, w, h, project, sceneIdx, rawProgress, sketchImgCache);
    return;
  }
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

  // v17.0: Soft cinematic studio radial lighting vignette for depth & polish
  const vig = ctx.createRadialGradient(w * 0.5, h * 0.45, Math.min(w, h) * 0.25, w * 0.5, h * 0.5, Math.max(w, h) * 0.78);
  vig.addColorStop(0, "rgba(255,255,255,0)");
  vig.addColorStop(1, project.surface === "chalkboard" || project.surface === "blueprint" ? "rgba(0,0,0,0.28)" : "rgba(15,23,42,0.065)");
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, w, h);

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
  const sceneDurSec = Math.max(2.0, scene.durationSec || 4);
  const transFrac = Math.min(0.08, 0.45 / sceneDurSec);
  const transStart = 1 - transFrac;
  const transP = rawProgress > transStart ? Math.min(1, (rawProgress - transStart) / Math.max(0.001, transFrac)) : 0;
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

  const fontFamily =
    project.fontStyle === "amiri"
      ? "Amiri, serif"
      : project.fontStyle === "system"
      ? "system-ui, sans-serif"
      : "Cairo, sans-serif";

  // 2. REAL-HAND 9.0 — Crisp AI VideoScribe Line-Art First (ZERO stick figures or emoji circles!)
  const drawFrac = Math.min(0.32, 2.8 / sceneDurSec);
  const drawPhase = easeInOutCubic(Math.min(1, rawProgress / Math.max(0.08, drawFrac)));
  const useChart = Boolean(scene.chartMode && scene.chartMode !== "none");
  const useDiagram = !useChart && Boolean(scene.diagramMode && scene.diagramMode !== "none");
  const useCustomVec = !useChart && !useDiagram && Array.isArray(scene.customSketchPaths) && scene.customSketchPaths.length > 0;
  const useSketch = !useChart && !useDiagram && !useCustomVec && Boolean(scene.sketchDataUrl);
  const useAvatar = !useChart && !useDiagram && !useCustomVec && !useSketch && scene.avatarPose && scene.avatarPose !== "none";

  ctx.strokeStyle = inkColor;
  ctx.lineWidth = Math.max(3, Math.round(w * 0.0085 * strokeMult));
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  let penTip: [number, number] | null = null;

  const drawVectorStrokeSet = (
    strokeSet: Array<Array<[number, number]>>,
    phase: number,
    seedOffset: number
  ): [number, number] | null => {
    let tipOut: [number, number] | null = null;
    const per = 1 / Math.max(1, strokeSet.length);
    for (let i = 0; i < strokeSet.length; i++) {
      const lp = Math.max(0, Math.min(1, (phase - i * per) / per));
      if (lp > 0) {
        const t = drawPolylineProgress(ctx, strokeSet[i], lp, wobble, i + seedOffset);
        if (lp < 1) tipOut = t;
      }
    }
    return tipOut;
  };

  if (useSketch && scene.sketchDataUrl) {
    const hasSecondArt = Boolean(scene.sketchDataUrl2);
    let simg = sketchImgCache.get(scene.sketchDataUrl);
    if (!simg) {
      simg = new Image();
      simg.src = scene.sketchDataUrl;
      sketchImgCache.set(scene.sketchDataUrl, simg);
    }

    if (hasSecondArt && scene.sketchDataUrl2) {
      // Cinema Director 13.0: Dual-Beat Split AI Storytelling (2 Crisp AI Illustrations Timed to Speech!)
      let simg2 = sketchImgCache.get(scene.sketchDataUrl2);
      if (!simg2) {
        simg2 = new Image();
        simg2.src = scene.sketchDataUrl2;
        sketchImgCache.set(scene.sketchDataUrl2, simg2);
      }

      const cx1 = isPortrait ? w * 0.71 : w * 0.35;
      const cx2 = isPortrait ? w * 0.29 : w * 0.13;
      const dualR = doodleR * 0.74;
      const p1 = easeInOutCubic(Math.min(1, rawProgress / 0.4));
      const arrowP = Math.max(0, Math.min(1, (rawProgress - 0.4) / 0.1));
      const p2 = easeInOutCubic(Math.max(0, Math.min(1, (rawProgress - 0.48) / 0.34)));

      if (simg.complete && simg.naturalWidth > 0) {
        const b1R = dualR * (1 + Math.max(0, rawProgress - 0.42) * 0.05);
        const preserveWhites = project.artStyle === "pixar3d" || project.artStyle === "storybook";
        const t1 = drawIllustrationRevealUltra60(ctx, simg, cx1, doodleCy, b1R, p1, project.surface, preserveWhites);
        if (t1 && p1 < 1) penTip = t1;
      }

      if (arrowP > 0) {
        const ax1 = cx1 - dualR * 0.92;
        const ax2 = cx2 + dualR * 0.92;
        const midX = (ax1 + ax2) / 2;
        const arrowPts: Array<[number, number]> = [
          [ax1, doodleCy - dualR * 0.12],
          [midX, doodleCy - dualR * 0.36],
          [ax2, doodleCy - dualR * 0.12],
          [ax2 + 12, doodleCy - dualR * 0.25],
          [ax2, doodleCy - dualR * 0.12],
          [ax2 + 12, doodleCy + dualR * 0.01],
        ];
        ctx.strokeStyle = inkColor;
        ctx.lineWidth = Math.max(2.5, Math.round(w * 0.0055 * strokeMult));
        const aTip = drawPolylineProgress(ctx, arrowPts, arrowP, wobble, sceneIdx * 17 + 2);
        if (arrowP < 1) penTip = aTip;
      }

      if (p2 > 0.01 && simg2.complete && simg2.naturalWidth > 0) {
        const b2R = dualR * (1 + Math.max(0, rawProgress - 0.82) * 0.06);
        const preserveWhites2 = project.artStyle === "pixar3d" || project.artStyle === "storybook";
        const t2 = drawIllustrationRevealUltra60(ctx, simg2, cx2, doodleCy, b2R, p2, project.surface, preserveWhites2);
        if (t2 && p2 < 1) penTip = t2;
      }
    } else if (simg.complete && simg.naturalWidth > 0) {
      // Signature Elite: Subtle Ken Burns cinematic breathing after drawing finishes
      const breathR = doodleR * (1 + Math.max(0, rawProgress - 0.45) * 0.085);
      const preserveWhites = project.artStyle === "pixar3d" || project.artStyle === "storybook";
      const tip = drawIllustrationRevealUltra60(
        ctx,
        simg,
        doodleCx,
        doodleCy,
        breathR,
        drawPhase,
        project.surface,
        preserveWhites
      );
      if (tip && drawPhase < 1) {
        penTip = tip;
      }
    }
  } else if (useChart && scene.chartMode) {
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
      fontFamily
    );
    if (cTip && drawPhase < 1) penTip = cTip;
  } else if (useDiagram && scene.diagramMode) {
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
      fontFamily
    );
    if (dTip && drawPhase < 1) penTip = dTip;
  } else if (useCustomVec) {
    const paths = scaleNormalizedPaths50(scene.customSketchPaths!, doodleCx, doodleCy, doodleR);
    const tipClassic = drawVectorStrokeSet(paths, drawPhase, sceneIdx * 7);
    if (tipClassic) penTip = tipClassic;
  } else if (useAvatar) {
    const paths = getAvatarPaths50(scene.avatarPose as AvatarPose50, doodleCx, doodleCy, doodleR);
    const tipAv = drawVectorStrokeSet(paths, drawPhase, sceneIdx * 7);
    if (tipAv) penTip = tipAv;
    if (project.avatarLiveExpr !== false) {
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
  }
  // When no AI sketch/chart/diagram exists yet, keep board clean & crisp (no ugly stick figures or emoji circles!)

  // 3. EXACT ARABIC WORD-BY-WORD WRITING (v16.0 — ZERO dead blank screen, instant start when no image!)
  const hasVisual = Boolean(useSketch || useChart || useDiagram || useCustomVec || useAvatar);
  const hasSubtitle = Boolean(scene.subtitle && scene.subtitle.trim());
  const textStart = hasVisual ? Math.min(0.18, drawFrac * 0.55) : 0.02;
  const textSpan = hasSubtitle ? (0.48 - textStart * 0.4) : (0.82 - textStart);
  const textPhase = Math.max(0, Math.min(1, (rawProgress - textStart) / Math.max(0.18, textSpan)));
  const textAreaX = !hasVisual ? w / 2 : isFullVisual ? w / 2 : isPortrait ? w / 2 : w * 0.67;
  const textMaxW = !hasVisual ? w * 0.88 : isFullVisual ? w * 0.88 : isPortrait ? w * 0.86 : w * 0.54;
  let textY = !hasVisual ? h * 0.38 : isFullVisual ? h * 0.76 : isPortrait ? h * 0.54 : h * 0.36;

  ctx.textBaseline = "middle";

  const hlMap: Record<HighlightColor50, string> = {
    yellow: "rgba(250,204,21,0.48)",
    green: "rgba(52,211,153,0.38)",
    pink: "rgba(244,114,182,0.40)",
    cyan: "rgba(56,189,248,0.40)",
  };
  const activeHighlight = project.highlightColor ? hlMap[project.highlightColor] : surf.highlight;

  // v15.1: Auto-fit font size so long scene text NEVER overlaps the bottom voice waveform!
  const maxTextBottomY = h - Math.round(h * 0.145);
  let titleFont = Math.round(Math.min(w, h) * 0.062);
  ctx.font = `900 ${titleFont}px ${fontFamily}`;
  let titleLines = wrapLines(ctx, scene.title, textMaxW);
  const subFontBase = Math.round(Math.min(w, h) * 0.042);
  let subFont = subFontBase;
  let subLinesPreview: string[] = [];
  if (hasSubtitle) {
    ctx.font = `700 ${subFont}px ${fontFamily}`;
    subLinesPreview = wrapLines(ctx, scene.subtitle, textMaxW);
  }
  const minTitleFont = Math.round(Math.min(w, h) * 0.036);
  while (titleFont > minTitleFont) {
    const neededH =
      titleLines.length * titleFont * 1.44 +
      (hasSubtitle ? 14 + subLinesPreview.length * subFont * 1.48 : 0);
    if (textY + neededH <= maxTextBottomY) break;
    titleFont = Math.max(minTitleFont, titleFont - 2);
    subFont = Math.max(Math.round(Math.min(w, h) * 0.028), Math.round(titleFont * 0.72));
    ctx.font = `900 ${titleFont}px ${fontFamily}`;
    titleLines = wrapLines(ctx, scene.title, textMaxW);
    if (hasSubtitle) {
      ctx.font = `700 ${subFont}px ${fontFamily}`;
      subLinesPreview = wrapLines(ctx, scene.subtitle, textMaxW);
    }
  }
  ctx.font = `900 ${titleFont}px ${fontFamily}`;

  // Fix #4: Phonetic Character-Length + Punctuation Weighted Word Timing (matches real Arabic speech cadence!)
  const calcWeightedWordsShown = (lineWordsArr: string[][], phase: number): number => {
    if (phase <= 0.01) return 0;
    const weights: number[] = [];
    for (const arr of lineWordsArr) {
      for (const wd of arr) {
        const pauseBonus = /[،,.!؟?]/.test(wd) ? 3.5 : 0;
        weights.push(Math.max(2, wd.length + 1.5) + pauseBonus);
      }
    }
    if (weights.length === 0) return 0;
    const totalW = weights.reduce((a, b) => a + b, 0);
    const targetW = totalW * Math.min(1, phase);
    let acc = 0;
    let shown = 0;
    for (let i = 0; i < weights.length; i++) {
      acc += weights[i];
      shown = i + 1;
      if (acc >= targetW) break;
    }
    return shown;
  };
  const titleLineWords = titleLines.map((l) => l.split(/\s+/).filter(Boolean));
  const shownTitleWords = calcWeightedWordsShown(titleLineWords, textPhase);

  // v17.0: Crisp minimalist scene number badge above headline (instant visual structure!)
  if (project.scenes.length > 1) {
    ctx.save();
    const numTxt = String(sceneIdx + 1).padStart(2, "0");
    const badgeFont = Math.max(12, Math.round(Math.min(w, h) * 0.024));
    ctx.font = `900 ${badgeFont}px Cairo, sans-serif`;
    const bw = Math.max(badgeFont * 2.2, ctx.measureText(numTxt).width + 18);
    const bh = Math.round(badgeFont * 1.45);
    const bx = textAreaX - bw / 2;
    const by = textY - titleFont * 0.85 - bh;
    if (by > h * 0.06) {
      ctx.fillStyle = project.surface === "chalkboard" || project.surface === "blueprint"
        ? "rgba(56, 189, 248, 0.2)"
        : "rgba(15, 23, 42, 0.07)";
      ctx.beginPath();
      safeRoundRect(ctx, bx, by, bw, bh, 99);
      ctx.fill();
      ctx.fillStyle = inkColor;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(numTxt, textAreaX, by + bh / 2 + 1);
    }
    ctx.restore();
    ctx.font = `900 ${titleFont}px ${fontFamily}`;
    ctx.textBaseline = "middle";
  }

  let wordCursor = 0;
  for (let li = 0; li < titleLines.length; li++) {
    const line = titleLines[li];
    const words = titleLineWords[li];
    const takeW = Math.max(0, Math.min(words.length, shownTitleWords - wordCursor));
    const isLineActive = shownTitleWords > wordCursor && shownTitleWords <= wordCursor + words.length && textPhase < 0.99;
    wordCursor += words.length;

    if (takeW > 0) {
      const isArabicLine = /[\u0600-\u06FF]/.test(line);
      const shownText = words.slice(0, takeW).join(" ");
      const fullW = ctx.measureText(line).width;
      const shownW = ctx.measureText(shownText).width;
      const rightEdge = textAreaX + fullW / 2;
      const leftEdge = textAreaX - fullW / 2;

      ctx.save();
      try {
        (ctx as unknown as { direction: string }).direction = isArabicLine ? "rtl" : "ltr";
      } catch {
        // ignore older browsers
      }

      // Clean subtle active marker underline (never overlaps or breaks connected Arabic glyphs!)
      if (isLineActive) {
        const lineW = Math.max(24, shownW);
        const ulX = isArabicLine ? rightEdge - lineW : leftEdge;
        ctx.fillStyle = project.surface === "chalkboard" || project.surface === "blueprint"
          ? "rgba(56, 189, 248, 0.65)"
          : "rgba(37, 99, 235, 0.45)";
        ctx.beginPath();
        safeRoundRect(ctx, ulX, textY + titleFont * 0.46, lineW, Math.max(3, Math.round(titleFont * 0.08)), 99);
        ctx.fill();
      }

      if (scene.highlightWord.trim() && shownText.includes(scene.highlightWord.trim())) {
        ctx.fillStyle = activeHighlight;
        ctx.fillRect(leftEdge - 6, textY - titleFont * 0.44, fullW + 12, titleFont * 0.88);
      }

      ctx.fillStyle = surf.ink;
      if (takeW >= words.length) {
        ctx.textAlign = "center";
        ctx.fillText(line, textAreaX, textY);
      } else {
        // Anchor Arabic cleanly to rightEdge (and English to leftEdge) so previous words NEVER shift!
        ctx.textAlign = isArabicLine ? "right" : "left";
        ctx.fillText(shownText, isArabicLine ? rightEdge : leftEdge, textY);
      }
      ctx.restore();

      if (isLineActive) {
        const tipX = isArabicLine ? rightEdge - shownW : leftEdge + shownW;
        const tipY = textY + Math.sin(rawProgress * 50) * 3 + titleFont * 0.14;
        penTip = [tipX, tipY];
      }
    }
    textY += titleFont * 1.44;
  }

  // Clean Whole-Word Subtitle Writing (0.66 -> 0.92)
  const subStart = Math.min(0.55, textStart + textSpan * 0.92);
  const subSpan = Math.max(0.22, transStart - subStart - 0.04);
  const subPhase = Math.max(0, Math.min(1, (rawProgress - subStart) / subSpan));
  if (subPhase > 0.01 && hasSubtitle) {
    ctx.save();
    ctx.fillStyle = inkColor;
    ctx.globalAlpha = Math.min(0.6, subPhase * 1.4);
    const divW = Math.round(Math.min(w, h) * 0.14 * Math.min(1, subPhase * 2));
    ctx.beginPath();
    safeRoundRect(ctx, textAreaX - divW / 2, textY - titleFont * 0.18, divW, 4, 99);
    ctx.fill();
    ctx.restore();
    textY += 20;
    ctx.font = `700 ${subFont}px ${fontFamily}`;
    const subLines = subLinesPreview.length > 0 ? subLinesPreview : wrapLines(ctx, scene.subtitle, textMaxW);
    const subLineWords = subLines.map((l) => l.split(/\s+/).filter(Boolean));
    const shownSubWords = calcWeightedWordsShown(subLineWords, subPhase);
    let subCursor = 0;

    for (let si2 = 0; si2 < subLines.length; si2++) {
      const sl = subLines[si2];
      const sws = subLineWords[si2];
      const sTake = Math.max(0, Math.min(sws.length, shownSubWords - subCursor));
      const isSubActive = shownSubWords > subCursor && shownSubWords <= subCursor + sws.length && subPhase < 0.99;
      subCursor += sws.length;

      if (sTake > 0) {
        const isArSub = /[\u0600-\u06FF]/.test(sl);
        const sShown = sws.slice(0, sTake).join(" ");
        const sFullW = ctx.measureText(sl).width;
        const sShownW = ctx.measureText(sShown).width;
        const sRight = textAreaX + sFullW / 2;
        const sLeft = textAreaX - sFullW / 2;

        ctx.save();
        try {
          (ctx as unknown as { direction: string }).direction = isArSub ? "rtl" : "ltr";
        } catch {
          // ignore
        }
        ctx.fillStyle = surf.ink;
        ctx.globalAlpha = 0.92;
        if (sTake >= sws.length) {
          ctx.textAlign = "center";
          ctx.fillText(sl, textAreaX, textY);
        } else {
          ctx.textAlign = isArSub ? "right" : "left";
          ctx.fillText(sShown, isArSub ? sRight : sLeft, textY);
        }
        ctx.restore();

        if (isSubActive && !penTip) {
          const sTipX = isArSub ? sRight - sShownW : sLeft + sShownW;
          penTip = [sTipX, textY + Math.sin(rawProgress * 52) * 2.5 + subFont * 0.14];
        }
      }
      textY += subFont * 1.48;
    }
    ctx.globalAlpha = 1;
    ctx.textAlign = "center";
  }

  // Signature Elite 11.0: Minimalist Studio Voice Waveform Bar (pure visual voice energy!)
  if (rawProgress > 0.02 && rawProgress < 0.94) {
    ctx.save();
    const bars = 19;
    const barW = Math.max(3, Math.round(w * 0.006));
    const gap = Math.max(3, Math.round(w * 0.0065));
    const totalWaveW = bars * barW + (bars - 1) * gap;
    const startX = w / 2 - totalWaveW / 2;
    const baseY = h - Math.round(h * 0.088);
    ctx.fillStyle = inkColor;
    for (let b = 0; b < bars; b++) {
      const distCenter = 1 - Math.abs(b - (bars - 1) / 2) / ((bars - 1) / 2);
      const wave = 0.25 + 0.75 * Math.abs(Math.sin(rawProgress * 28 + b * 0.85));
      const bh = Math.max(4, Math.round(distCenter * wave * Math.min(w, h) * 0.042));
      ctx.globalAlpha = 0.28 + distCenter * 0.42;
      ctx.beginPath();
      safeRoundRect(ctx, startX + b * (barW + gap), baseY - bh / 2, barW, bh, 99);
      ctx.fill();
    }
    ctx.restore();
  }

  // Signature Master 12.0: Sleek Top Reels/YouTube Chapter Progress Bars
  if (project.scenes.length > 1) {
    ctx.save();
    const n = project.scenes.length;
    const padX = Math.round(w * 0.045);
    const gap = Math.max(4, Math.round(w * 0.01));
    const segW = (w - padX * 2 - gap * (n - 1)) / n;
    const barY = Math.round(h * 0.022);
    const barH = Math.max(4, Math.round(Math.min(w, h) * 0.008));
    for (let i = 0; i < n; i++) {
      const bx = padX + i * (segW + gap);
      ctx.fillStyle = project.surface === "chalkboard" || project.surface === "blueprint"
        ? "rgba(255,255,255,0.22)"
        : "rgba(15,23,42,0.14)";
      ctx.beginPath();
      safeRoundRect(ctx, bx, barY, segW, barH, 99);
      ctx.fill();

      const fillRatio = i < sceneIdx ? 1 : i === sceneIdx ? Math.min(1, rawProgress) : 0;
      if (fillRatio > 0) {
        ctx.fillStyle = inkColor;
        ctx.beginPath();
        safeRoundRect(ctx, bx, barY, Math.max(barH, segW * fillRatio), barH, 99);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  // Cinema Director 13.0: Optional Custom Channel Logo Watermark (Top-Left Corner)
  if (project.logoDataUrl) {
    let limg = sketchImgCache.get(project.logoDataUrl);
    if (!limg) {
      limg = new Image();
      limg.src = project.logoDataUrl;
      sketchImgCache.set(project.logoDataUrl, limg);
    }
    if (limg.complete && limg.naturalWidth > 0) {
      ctx.save();
      const logoSize = Math.round(Math.min(w, h) * 0.095);
      const lx = Math.round(w * 0.045);
      const ly = Math.round(h * 0.052);
      ctx.globalAlpha = 0.88;
      ctx.beginPath();
      safeRoundRect(ctx, lx, ly, logoSize, logoSize, 14);
      ctx.clip();
      ctx.drawImage(limg, lx, ly, logoSize, logoSize);
      ctx.restore();
    }
  }

  // v18.0: Subtle editorial studio corner bracket ticks framing the board
  ctx.save();
  const cPad = Math.round(Math.min(w, h) * 0.032);
  const cLen = Math.round(Math.min(w, h) * 0.036);
  ctx.strokeStyle = project.surface === "chalkboard" || project.surface === "blueprint"
    ? "rgba(255,255,255,0.22)"
    : "rgba(15,23,42,0.12)";
  ctx.lineWidth = Math.max(2, Math.round(Math.min(w, h) * 0.003));
  ctx.beginPath();
  // Top-left
  ctx.moveTo(cPad, cPad + cLen); ctx.lineTo(cPad, cPad); ctx.lineTo(cPad + cLen, cPad);
  // Top-right
  ctx.moveTo(w - cPad - cLen, cPad); ctx.lineTo(w - cPad, cPad); ctx.lineTo(w - cPad, cPad + cLen);
  // Bottom-left
  ctx.moveTo(cPad, h - cPad - cLen); ctx.lineTo(cPad, h - cPad); ctx.lineTo(cPad + cLen, h - cPad);
  // Bottom-right
  ctx.moveTo(w - cPad - cLen, h - cPad); ctx.lineTo(w - cPad, h - cPad); ctx.lineTo(w - cPad, h - cPad - cLen);
  ctx.stroke();
  ctx.restore();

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

  // 5. Realistic Hand Cursor with smooth exit glide toward bottom-right
  if (penTip && rawProgress < transStart) {
    drawHandUltra60(ctx, penTip[0], penTip[1], project.handStyle, inkColor, Math.min(w, h), rawProgress);
  } else if (project.handStyle !== "none" && rawProgress >= transStart && rawProgress < transStart + 0.04) {
    const exitT = (rawProgress - transStart) / 0.04;
    const ex = w * (0.72 + exitT * 0.45);
    const ey = h * (0.72 + exitT * 0.45);
    drawHandUltra60(ctx, ex, ey, project.handStyle, inkColor, Math.min(w, h), rawProgress);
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
