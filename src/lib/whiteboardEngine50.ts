// Whiteboard PRO 5.0 — Clean Modular Engine (Pack 1: Foundation Types, Surfaces & Progressive Renderer)
// ZERO background music — 100% client-side 60fps Canvas

export type AspectMode50 = "9:16" | "16:9";
export type BoardSurface50 = "whiteboard" | "chalkboard" | "blueprint" | "kraft";
export type HandStyle50 = "marker_hand" | "pen_only" | "chalk_hand" | "none";
export type DoodleId50 = "bulb" | "rocket" | "chart" | "check" | "heart" | "book" | "phone" | "target";

export interface WbScene50 {
  id: string;
  title: string;
  subtitle: string;
  highlightWord: string;
  doodle: DoodleId50;
  durationSec: number;
}

export interface WbProject50 {
  aspect: AspectMode50;
  surface: BoardSurface50;
  handStyle: HandStyle50;
  brandTag: string;
  scenes: WbScene50[];
}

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

export const DOODLES_50: Array<{ id: DoodleId50; ar: string; en: string; emoji: string }> = [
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

// Progressive vector stroke helper (draws 0..1 of a polyline and returns current pen tip)
function drawPolylineProgress(
  ctx: CanvasRenderingContext2D,
  pts: Array<[number, number]>,
  progress: number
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
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  let tip: [number, number] = pts[0];
  for (let i = 0; i < segLens.length; i++) {
    const len = segLens[i];
    if (remain >= len) {
      ctx.lineTo(pts[i + 1][0], pts[i + 1][1]);
      tip = pts[i + 1];
      remain -= len;
    } else {
      const f = len > 0 ? remain / len : 0;
      const nx = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f;
      const ny = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f;
      ctx.lineTo(nx, ny);
      tip = [nx, ny];
      break;
    }
  }
  ctx.stroke();
  return tip;
}

function getDoodlePaths(doodle: DoodleId50, cx: number, cy: number, r: number): Array<Array<[number, number]>> {
  if (doodle === "chart") {
    return [
      [
        [cx - r, cy + r * 0.7],
        [cx + r, cy + r * 0.7],
      ],
      [
        [cx - r * 0.85, cy + r * 0.6],
        [cx - r * 0.3, cy + r * 0.1],
        [cx + r * 0.15, cy + r * 0.3],
        [cx + r * 0.85, cy - r * 0.7],
      ],
      [
        [cx + r * 0.55, cy - r * 0.7],
        [cx + r * 0.85, cy - r * 0.7],
        [cx + r * 0.85, cy - r * 0.4],
      ],
    ];
  }
  if (doodle === "check") {
    return [
      [
        [cx - r * 0.8, cy + r * 0.05],
        [cx - r * 0.2, cy + r * 0.65],
        [cx + r * 0.85, cy - r * 0.65],
      ],
    ];
  }
  if (doodle === "rocket") {
    return [
      [
        [cx, cy - r],
        [cx + r * 0.45, cy - r * 0.2],
        [cx + r * 0.45, cy + r * 0.55],
        [cx - r * 0.45, cy + r * 0.55],
        [cx - r * 0.45, cy - r * 0.2],
        [cx, cy - r],
      ],
      [
        [cx - r * 0.45, cy + r * 0.2],
        [cx - r * 0.85, cy + r * 0.75],
        [cx - r * 0.45, cy + r * 0.55],
      ],
      [
        [cx + r * 0.45, cy + r * 0.2],
        [cx + r * 0.85, cy + r * 0.75],
        [cx + r * 0.45, cy + r * 0.55],
      ],
    ];
  }
  // Default clean iconic circle + inner symbol (bulb/target/book/phone/heart)
  const circle: Array<[number, number]> = [];
  for (let i = 0; i <= 24; i++) {
    const a = (Math.PI * 2 * i) / 24 - Math.PI / 2;
    circle.push([cx + Math.cos(a) * r * 0.75, cy + Math.sin(a) * r * 0.75]);
  }
  return [
    circle,
    [
      [cx - r * 0.3, cy],
      [cx, cy + r * 0.3],
      [cx + r * 0.38, cy - r * 0.32],
    ],
  ];
}

function drawHandCursor(ctx: CanvasRenderingContext2D, x: number, y: number, style: HandStyle50, accent: string) {
  if (style === "none") return;
  ctx.save();
  ctx.translate(x, y);
  // Pen / Marker tip
  ctx.fillStyle = style === "chalk_hand" ? "#f8fafc" : accent;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(14, 24);
  ctx.lineTo(4, 28);
  ctx.closePath();
  ctx.fill();

  // Marker body
  ctx.fillStyle = style === "chalk_hand" ? "#e2e8f0" : "#1e293b";
  ctx.beginPath();
  ctx.roundRect(6, 22, 16, 48, 5);
  ctx.fill();

  if (style !== "pen_only") {
    // Stylized clean hand gripping marker
    ctx.fillStyle = "#f1c27d";
    ctx.strokeStyle = "#b45309";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(24, 52, 20, 26, -0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

export function renderWhiteboardFrame50(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  project: WbProject50,
  sceneIdx: number,
  sceneProgress: number // 0..1
) {
  const surf = BOARD_SURFACES_50[project.surface];
  const scene = project.scenes[sceneIdx];

  // 1. Board background + subtle grid
  ctx.fillStyle = surf.bg;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = surf.grid;
  ctx.lineWidth = 1;
  const step = Math.round(w / 14);
  for (let x = step; x < w; x += step) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let y = step; y < h; y += step) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  if (!scene) return;

  const isPortrait = h > w;
  const doodleCx = isPortrait ? w / 2 : w * 0.25;
  const doodleCy = isPortrait ? h * 0.27 : h * 0.48;
  const doodleR = Math.min(w, h) * 0.16;

  // 2. Progressive Vector Doodle (0.00 -> 0.45 of scene)
  const drawPhase = Math.min(1, sceneProgress / 0.45);
  const paths = getDoodlePaths(scene.doodle, doodleCx, doodleCy, doodleR);
  ctx.strokeStyle = surf.accent;
  ctx.lineWidth = Math.max(4, Math.round(w * 0.009));
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  let penTip: [number, number] | null = null;
  const perPath = 1 / Math.max(1, paths.length);
  for (let i = 0; i < paths.length; i++) {
    const localP = Math.max(0, Math.min(1, (drawPhase - i * perPath) / perPath));
    if (localP > 0) {
      const tip = drawPolylineProgress(ctx, paths[i], localP);
      if (localP < 1) penTip = tip;
    }
  }

  // 3. Progressive Arabic/English Title & Subtitle (0.40 -> 0.85 of scene)
  const textPhase = Math.max(0, Math.min(1, (sceneProgress - 0.38) / 0.45));
  const textAreaX = isPortrait ? w / 2 : w * 0.67;
  const textMaxW = isPortrait ? w * 0.84 : w * 0.54;
  let textY = isPortrait ? h * 0.5 : h * 0.34;

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  const titleFont = Math.round(Math.min(w, h) * 0.068);
  ctx.font = `900 ${titleFont}px Cairo, sans-serif`;
  const titleLines = wrapLines(ctx, scene.title, textMaxW);
  const visibleTitleChars = Math.ceil(scene.title.length * Math.min(1, textPhase * 1.4));

  let charCursor = 0;
  for (const line of titleLines) {
    const take = Math.max(0, Math.min(line.length, visibleTitleChars - charCursor));
    const shown = line.slice(0, take);
    charCursor += line.length + 1;

    if (shown) {
      // Optional highlighter behind highlightWord once revealed
      if (scene.highlightWord.trim() && shown.includes(scene.highlightWord.trim())) {
        const mw = ctx.measureText(shown).width;
        ctx.fillStyle = surf.highlight;
        ctx.fillRect(textAreaX - mw / 2 - 6, textY - titleFont * 0.45, mw + 12, titleFont * 0.9);
      }
      ctx.fillStyle = surf.ink;
      ctx.fillText(shown, textAreaX, textY);
      if (take < line.length) {
        penTip = [textAreaX, textY + 6];
      }
    }
    textY += titleFont * 1.42;
  }

  // Subtitle
  const subPhase = Math.max(0, Math.min(1, (sceneProgress - 0.58) / 0.32));
  if (subPhase > 0 && scene.subtitle.trim()) {
    textY += 10;
    const subFont = Math.round(Math.min(w, h) * 0.04);
    ctx.font = `600 ${subFont}px Cairo, sans-serif`;
    ctx.fillStyle = surf.ink;
    ctx.globalAlpha = 0.82 * subPhase;
    const subLines = wrapLines(ctx, scene.subtitle, textMaxW);
    for (const sl of subLines) {
      ctx.fillText(sl, textAreaX, textY);
      textY += subFont * 1.5;
    }
    ctx.globalAlpha = 1;
  }

  // 4. Scene Counter & Brand Tag
  ctx.fillStyle = surf.ink;
  ctx.globalAlpha = 0.55;
  ctx.font = `700 ${Math.round(Math.min(w, h) * 0.028)}px Cairo, sans-serif`;
  ctx.fillText(
    `${project.brandTag ? project.brandTag + " • " : ""}${sceneIdx + 1}/${project.scenes.length}`,
    w / 2,
    h - Math.round(h * 0.045)
  );
  ctx.globalAlpha = 1;

  // 5. Animated Hand Cursor following active stroke
  if (penTip && sceneProgress < 0.88) {
    drawHandCursor(ctx, penTip[0], penTip[1], project.handStyle, surf.accent);
  }
}
