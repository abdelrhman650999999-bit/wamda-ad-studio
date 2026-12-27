// Whiteboard PRO 5.0 — Pack 3 Assets Module (Expanded Vector Doodles, Presenter Avatars & Photo-to-Sketch)
// 100% client-side, ZERO external dependencies, ZERO background music

export type ExtendedDoodleId50 =
  | "bulb"
  | "rocket"
  | "chart"
  | "check"
  | "heart"
  | "book"
  | "phone"
  | "target"
  | "cart"
  | "wallet"
  | "clock"
  | "star"
  | "shield"
  | "mic"
  | "globe"
  | "mosque";

export type AvatarPose50 = "none" | "explaining" | "pointing" | "celebrating" | "thinking";
export type CalloutStyle50 = "none" | "box" | "bubble" | "ribbon";

export const EXTENDED_DOODLES_50: Array<{ id: ExtendedDoodleId50; ar: string; en: string; emoji: string }> = [
  { id: "bulb", ar: "فكرة", en: "Idea", emoji: "💡" },
  { id: "rocket", ar: "انطلاق", en: "Launch", emoji: "🚀" },
  { id: "chart", ar: "نمو", en: "Growth", emoji: "📈" },
  { id: "check", ar: "حل", en: "Check", emoji: "✅" },
  { id: "book", ar: "تعليم", en: "Study", emoji: "📘" },
  { id: "phone", ar: "موبايل", en: "Phone", emoji: "📱" },
  { id: "target", ar: "هدف", en: "Target", emoji: "🎯" },
  { id: "heart", ar: "قيمة", en: "Care", emoji: "❤️" },
  { id: "cart", ar: "تسوق", en: "Shop", emoji: "🛒" },
  { id: "wallet", ar: "أرباح", en: "Wallet", emoji: "💼" },
  { id: "clock", ar: "وقت", en: "Time", emoji: "⏱️" },
  { id: "star", ar: "جودة", en: "Quality", emoji: "⭐" },
  { id: "shield", ar: "ضمان", en: "Trust", emoji: "🛡️" },
  { id: "mic", ar: "صوت", en: "Voice", emoji: "🎙️" },
  { id: "globe", ar: "عالمي", en: "Global", emoji: "🌍" },
  { id: "mosque", ar: "إسلامي", en: "Islamic", emoji: "🕌" },
];

export const AVATAR_POSES_50: Array<{ id: AvatarPose50; ar: string; en: string }> = [
  { id: "none", ar: "بدون شخصية", en: "No Avatar" },
  { id: "explaining", ar: "🧑‍🏫 يشرح", en: "🧑‍🏫 Explaining" },
  { id: "pointing", ar: "👉 يشير للعرض", en: "👉 Pointing" },
  { id: "celebrating", ar: "🙌 محتفل", en: "🙌 Celebrating" },
  { id: "thinking", ar: "🤔 يفكر", en: "🤔 Thinking" },
];

function circlePts(cx: number, cy: number, radius: number, steps = 20, start = -Math.PI / 2, sweep = Math.PI * 2): Array<[number, number]> {
  const out: Array<[number, number]> = [];
  for (let i = 0; i <= steps; i++) {
    const a = start + (sweep * i) / steps;
    out.push([cx + Math.cos(a) * radius, cy + Math.sin(a) * radius]);
  }
  return out;
}

export function getExtraDoodlePaths50(
  doodle: ExtendedDoodleId50,
  cx: number,
  cy: number,
  r: number
): Array<Array<[number, number]>> | null {
  if (doodle === "cart") {
    return [
      [[cx - r * 0.88, cy - r * 0.55], [cx - r * 0.58, cy - r * 0.55], [cx - r * 0.35, cy + r * 0.35], [cx + r * 0.65, cy + r * 0.35], [cx + r * 0.85, cy - r * 0.25], [cx - r * 0.48, cy - r * 0.25]],
      circlePts(cx - r * 0.2, cy + r * 0.62, r * 0.16, 14),
      circlePts(cx + r * 0.45, cy + r * 0.62, r * 0.16, 14),
    ];
  }
  if (doodle === "wallet") {
    return [
      [[cx - r * 0.82, cy - r * 0.5], [cx + r * 0.82, cy - r * 0.5], [cx + r * 0.82, cy + r * 0.62], [cx - r * 0.82, cy + r * 0.62], [cx - r * 0.82, cy - r * 0.5]],
      [[cx + r * 0.25, cy - r * 0.1], [cx + r * 0.88, cy - r * 0.1], [cx + r * 0.88, cy + r * 0.28], [cx + r * 0.25, cy + r * 0.28], [cx + r * 0.25, cy - r * 0.1]],
      circlePts(cx + r * 0.46, cy + r * 0.09, r * 0.07, 10),
    ];
  }
  if (doodle === "clock") {
    return [
      circlePts(cx, cy, r * 0.82, 24),
      [[cx, cy], [cx, cy - r * 0.48]],
      [[cx, cy], [cx + r * 0.36, cy + r * 0.18]],
      [[cx - r * 0.25, cy - r * 0.96], [cx + r * 0.25, cy - r * 0.96]],
    ];
  }
  if (doodle === "star") {
    const pts: Array<[number, number]> = [];
    for (let i = 0; i <= 10; i++) {
      const a = (Math.PI * 2 * i) / 10 - Math.PI / 2;
      const rad = i % 2 === 0 ? r * 0.88 : r * 0.38;
      pts.push([cx + Math.cos(a) * rad, cy + Math.sin(a) * rad]);
    }
    return [pts];
  }
  if (doodle === "shield") {
    return [
      [
        [cx, cy - r * 0.88],
        [cx + r * 0.72, cy - r * 0.56],
        [cx + r * 0.64, cy + r * 0.22],
        [cx, cy + r * 0.88],
        [cx - r * 0.64, cy + r * 0.22],
        [cx - r * 0.72, cy - r * 0.56],
        [cx, cy - r * 0.88],
      ],
      [[cx - r * 0.28, cy + r * 0.02], [cx - r * 0.04, cy + r * 0.28], [cx + r * 0.34, cy - r * 0.24]],
    ];
  }
  if (doodle === "mic") {
    return [
      [
        [cx - r * 0.28, cy - r * 0.78],
        [cx + r * 0.28, cy - r * 0.78],
        [cx + r * 0.28, cy + r * 0.06],
        [cx - r * 0.28, cy + r * 0.06],
        [cx - r * 0.28, cy - r * 0.78],
      ],
      circlePts(cx, cy - r * 0.05, r * 0.5, 16, 0, Math.PI),
      [[cx, cy + r * 0.45], [cx, cy + r * 0.84]],
      [[cx - r * 0.34, cy + r * 0.84], [cx + r * 0.34, cy + r * 0.84]],
    ];
  }
  if (doodle === "globe") {
    return [
      circlePts(cx, cy, r * 0.82, 24),
      [[cx - r * 0.82, cy], [cx + r * 0.82, cy]],
      [[cx, cy - r * 0.82], [cx, cy + r * 0.82]],
      circlePts(cx, cy, r * 0.42, 18),
    ];
  }
  if (doodle === "mosque") {
    const dome = circlePts(cx, cy + r * 0.08, r * 0.58, 18, Math.PI, Math.PI);
    return [
      dome,
      [[cx - r * 0.75, cy + r * 0.08], [cx + r * 0.75, cy + r * 0.08], [cx + r * 0.75, cy + r * 0.72], [cx - r * 0.75, cy + r * 0.72], [cx - r * 0.75, cy + r * 0.08]],
      [[cx - r * 0.2, cy + r * 0.72], [cx - r * 0.2, cy + r * 0.32], [cx + r * 0.2, cy + r * 0.32], [cx + r * 0.2, cy + r * 0.72]],
      [[cx, cy - r * 0.5], [cx, cy - r * 0.82]],
      circlePts(cx + r * 0.05, cy - r * 0.86, r * 0.12, 12, 0.4, Math.PI * 1.4),
    ];
  }
  return null;
}

// Phase 12: Hand-Drawn Presenter Avatar Vector Paths
export function getAvatarPaths50(pose: AvatarPose50, cx: number, cy: number, r: number): Array<Array<[number, number]>> {
  const head = circlePts(cx, cy - r * 0.42, r * 0.3, 18);
  const smile =
    pose === "thinking"
      ? [[cx - r * 0.1, cy - r * 0.3], [cx + r * 0.1, cy - r * 0.3]]
      : circlePts(cx, cy - r * 0.38, r * 0.13, 10, 0.25, Math.PI - 0.5);
  const body: Array<[number, number]> = [
    [cx - r * 0.38, cy + r * 0.75],
    [cx - r * 0.32, cy - r * 0.04],
    [cx + r * 0.32, cy - r * 0.04],
    [cx + r * 0.38, cy + r * 0.75],
  ];
  const leftArm: Array<[number, number]> =
    pose === "celebrating"
      ? [[cx - r * 0.32, cy + r * 0.05], [cx - r * 0.72, cy - r * 0.42]]
      : pose === "thinking"
      ? [[cx - r * 0.32, cy + r * 0.08], [cx - r * 0.52, cy + r * 0.32], [cx - r * 0.14, cy - r * 0.16]]
      : [[cx - r * 0.32, cy + r * 0.06], [cx - r * 0.68, cy + r * 0.34]];
  const rightArm: Array<[number, number]> =
    pose === "celebrating"
      ? [[cx + r * 0.32, cy + r * 0.05], [cx + r * 0.72, cy - r * 0.42]]
      : pose === "pointing"
      ? [[cx + r * 0.32, cy + r * 0.06], [cx + r * 0.88, cy - r * 0.08]]
      : [[cx + r * 0.32, cy + r * 0.06], [cx + r * 0.66, cy - r * 0.12]];
  return [head, smile, body, leftArm, rightArm];
}

// Phase 13: Client-side Photo/Logo to High-Contrast Whiteboard Sketch Converter
export function convertImageToSketchDataUrl50(img: HTMLImageElement, maxDim = 420): string {
  const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
  const w = Math.max(60, Math.round(img.width * scale));
  const h = Math.max(60, Math.round(img.height * scale));
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");
  if (!ctx) return "";
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(img, 0, 0, w, h);

  const imgData = ctx.getImageData(0, 0, w, h);
  const d = imgData.data;
  const gray = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) {
    gray[i] = 0.299 * d[i * 4] + 0.587 * d[i * 4 + 1] + 0.114 * d[i * 4 + 2];
  }

  // Simple fast edge-detection sketch pass (Sobel-lite)
  const out = ctx.createImageData(w, h);
  const od = out.data;
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const idx = y * w + x;
      const gx = gray[idx + 1] - gray[idx - 1];
      const gy = gray[idx + w] - gray[idx - w];
      const edge = Math.min(255, Math.hypot(gx, gy) * 2.4);
      const isInk = edge > 42;
      od[idx * 4] = isInk ? 18 : 255;
      od[idx * 4 + 1] = isInk ? 28 : 255;
      od[idx * 4 + 2] = isInk ? 48 : 255;
      od[idx * 4 + 3] = isInk ? Math.min(255, Math.round(edge * 1.4)) : 0;
    }
  }
  ctx.putImageData(out, 0, 0);
  return c.toDataURL("image/png");
}
