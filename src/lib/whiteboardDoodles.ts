// Progressive Hand-Drawn Whiteboard Doodle & Marker Hand Engine (ES5-safe)

export type DoodleKey =
  | "lightbulb"
  | "clock"
  | "rocket"
  | "brain"
  | "trophy"
  | "personThinking"
  | "personSuccess"
  | "chartUp"
  | "book"
  | "target";

export type WhiteboardMood = "idea" | "warning" | "success" | "focus";

export const DOODLE_OPTIONS: { id: DoodleKey; icon: string; ar: string; en: string }[] = [
  { id: "lightbulb", icon: "💡", ar: "لمبة فكرة", en: "Idea Bulb" },
  { id: "clock", icon: "⏰", ar: "ساعة / وقت", en: "Time Clock" },
  { id: "personThinking", icon: "🤔", ar: "شخص يفكر", en: "Thinking Person" },
  { id: "personSuccess", icon: "🙌", ar: "شخص ناجح", en: "Success Person" },
  { id: "rocket", icon: "🚀", ar: "صاروخ انطلاق", en: "Rocket Launch" },
  { id: "chartUp", icon: "📈", ar: "رسم صعود", en: "Growth Chart" },
  { id: "brain", icon: "🧠", ar: "عقل وتركيز", en: "Focus Brain" },
  { id: "target", icon: "🎯", ar: "هدف وسهم", en: "Bullseye Target" },
  { id: "book", icon: "📖", ar: "كتاب مفتوح", en: "Open Book" },
  { id: "trophy", icon: "🏆", ar: "كأس إنجاز", en: "Trophy" },
];

type StrokePoint = [number, number];
type SketchStroke = {
  pts: StrokePoint[];
  accent?: boolean;
  width?: number;
};

function circlePts(cx: number, cy: number, r: number, steps: number, startA = 0, endA = Math.PI * 2): StrokePoint[] {
  const arr: StrokePoint[] = [];
  for (let i = 0; i <= steps; i++) {
    const a = startA + (i / steps) * (endA - startA);
    arr.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
  }
  return arr;
}

// Normalized coordinates in [-100, 100] x [-100, 100]
function getDoodleStrokes(doodle: DoodleKey): SketchStroke[] {
  if (doodle === "lightbulb") {
    return [
      { pts: circlePts(0, -18, 46, 26, Math.PI * 0.72, Math.PI * 2.28), width: 5.5 },
      { pts: [[-29, 17], [-22, 42], [22, 42], [29, 17]], width: 5 },
      { pts: [[-18, 52], [18, 52]], width: 5 },
      { pts: [[-14, 62], [14, 62]], width: 5 },
      { pts: [[-8, 72], [8, 72]], width: 5 },
      // Filament
      { pts: [[-10, 40], [-10, 8], [-4, 14], [4, 6], [10, 14], [10, 40]], accent: true, width: 4 },
      // Rays
      { pts: [[0, -76], [0, -94]], accent: true, width: 4.5 },
      { pts: [[-54, -56], [-68, -68]], accent: true, width: 4.5 },
      { pts: [[54, -56], [68, -68]], accent: true, width: 4.5 },
      { pts: [[-64, -14], [-82, -14]], accent: true, width: 4.5 },
      { pts: [[64, -14], [82, -14]], accent: true, width: 4.5 },
    ];
  }

  if (doodle === "clock") {
    return [
      { pts: circlePts(0, 6, 62, 30), width: 5.5 },
      { pts: circlePts(0, 6, 52, 24), accent: true, width: 2.5 },
      // Top bells
      { pts: [[-48, -42], [-64, -60], [-36, -68], [-24, -52]], width: 5 },
      { pts: [[48, -42], [64, -60], [36, -68], [24, -52]], width: 5 },
      // Clock hands
      { pts: [[0, 6], [0, -32]], width: 6 },
      { pts: [[0, 6], [30, 18]], accent: true, width: 5.5 },
      // Feet
      { pts: [[-36, 58], [-48, 74]], width: 5.5 },
      { pts: [[36, 58], [48, 74]], width: 5.5 },
    ];
  }

  if (doodle === "rocket") {
    return [
      { pts: [[0, -82], [28, -32], [28, 36], [-28, 36], [-28, -32], [0, -82]], width: 5.5 },
      { pts: [[-28, 10], [-56, 46], [-28, 36]], accent: true, width: 5 },
      { pts: [[28, 10], [56, 46], [28, 36]], accent: true, width: 5 },
      { pts: circlePts(0, -14, 15, 18), accent: true, width: 4.5 },
      // Flame
      { pts: [[-16, 40], [-6, 76], [0, 58], [8, 84], [18, 40]], accent: true, width: 5 },
    ];
  }

  if (doodle === "brain") {
    return [
      { pts: circlePts(-24, -10, 36, 20, Math.PI * 0.45, Math.PI * 1.6), width: 5.5 },
      { pts: circlePts(24, -10, 36, 20, -Math.PI * 0.6, Math.PI * 0.55), width: 5.5 },
      { pts: [[-24, 26], [0, 34], [24, 26]], width: 5 },
      { pts: [[0, -44], [0, 34]], width: 4 },
      // Neural folds
      { pts: [[-40, -16], [-22, -24], [-14, -8]], accent: true, width: 4 },
      { pts: [[40, -16], [22, -24], [14, -8]], accent: true, width: 4 },
      { pts: [[-34, 8], [-16, 14]], accent: true, width: 4 },
      { pts: [[34, 8], [16, 14]], accent: true, width: 4 },
      // Spark above
      { pts: [[0, -64], [0, -84]], accent: true, width: 4.5 },
      { pts: [[-28, -58], [-40, -74]], accent: true, width: 4.5 },
      { pts: [[28, -58], [40, -74]], accent: true, width: 4.5 },
    ];
  }

  if (doodle === "trophy") {
    return [
      { pts: [[-46, -62], [46, -62], [34, 10], [0, 26], [-34, 10], [-46, -62]], width: 5.5 },
      { pts: [[-46, -46], [-72, -38], [-64, -4], [-38, -6]], accent: true, width: 5 },
      { pts: [[46, -46], [72, -38], [64, -4], [38, -6]], accent: true, width: 5 },
      { pts: [[0, 26], [0, 56]], width: 6 },
      { pts: [[-34, 56], [34, 56], [42, 74], [-42, 74], [-34, 56]], width: 5.5 },
      // Star inside
      { pts: [[0, -44], [8, -24], [26, -24], [12, -12], [17, 6], [0, -5], [-17, 6], [-12, -12], [-26, -24], [-8, -24], [0, -44]], accent: true, width: 3.8 },
    ];
  }

  if (doodle === "personThinking") {
    return [
      // Head
      { pts: circlePts(-12, -40, 24, 22), width: 5.5 },
      // Eyes & thinking brow
      { pts: [[-20, -44], [-17, -44]], width: 4.5 },
      { pts: [[-6, -44], [-3, -44]], width: 4.5 },
      { pts: [[-18, -28], [-6, -30]], width: 3.5 },
      // Body
      { pts: [[-12, -16], [-12, 42]], width: 5.5 },
      // Legs
      { pts: [[-12, 42], [-34, 82]], width: 5.5 },
      { pts: [[-12, 42], [10, 82]], width: 5.5 },
      // Arm to chin
      { pts: [[-12, 0], [16, 12], [4, -18]], width: 5 },
      { pts: [[-12, 0], [-40, 26]], width: 5 },
      // Thought bubble + ?
      { pts: circlePts(24, -44, 5, 10), accent: true, width: 3.5 },
      { pts: circlePts(44, -64, 24, 18), accent: true, width: 4.5 },
      { pts: [[38, -72], [46, -76], [52, -68], [44, -60], [44, -54]], accent: true, width: 4 },
    ];
  }

  if (doodle === "personSuccess") {
    return [
      // Head
      { pts: circlePts(0, -44, 23, 22), width: 5.5 },
      // Big smile
      { pts: circlePts(0, -44, 11, 10, 0.2 * Math.PI, 0.8 * Math.PI), accent: true, width: 4 },
      // Body
      { pts: [[0, -21], [0, 36]], width: 5.5 },
      // Arms raised in victory!
      { pts: [[0, -4], [-42, -32], [-56, -62]], width: 5.5 },
      { pts: [[0, -4], [42, -32], [56, -62]], width: 5.5 },
      // Legs
      { pts: [[0, 36], [-26, 82]], width: 5.5 },
      { pts: [[0, 36], [26, 82]], width: 5.5 },
      // Celebration sparks
      { pts: [[-66, -74], [-78, -86]], accent: true, width: 4.5 },
      { pts: [[66, -74], [78, -86]], accent: true, width: 4.5 },
      { pts: [[0, -76], [0, -92]], accent: true, width: 4.5 },
    ];
  }

  if (doodle === "chartUp") {
    return [
      // Axes
      { pts: [[-72, -68], [-72, 64], [76, 64]], width: 5.5 },
      // Bars
      { pts: [[-54, 64], [-54, 28], [-32, 28], [-32, 64]], width: 4.5 },
      { pts: [[-16, 64], [-16, 2], [6, 2], [6, 64]], width: 4.5 },
      { pts: [[22, 64], [22, -30], [44, -30], [44, 64]], accent: true, width: 5 },
      // Rising arrow
      { pts: [[-58, 12], [-8, -14], [58, -68]], accent: true, width: 5.5 },
      { pts: [[38, -68], [58, -68], [58, -48]], accent: true, width: 5.5 },
    ];
  }

  if (doodle === "book") {
    return [
      // Left page
      { pts: [[0, -44], [-66, -54], [-66, 44], [0, 56], [0, -44]], width: 5.5 },
      // Right page
      { pts: [[0, -44], [66, -54], [66, 44], [0, 56]], width: 5.5 },
      // Text lines left
      { pts: [[-52, -26], [-14, -22]], accent: true, width: 4 },
      { pts: [[-52, -4], [-14, 0]], accent: true, width: 4 },
      { pts: [[-52, 18], [-14, 22]], accent: true, width: 4 },
      // Text lines right
      { pts: [[14, -22], [52, -26]], accent: true, width: 4 },
      { pts: [[14, 0], [52, -4]], accent: true, width: 4 },
      { pts: [[14, 22], [52, 18]], accent: true, width: 4 },
    ];
  }

  // target
  return [
    { pts: circlePts(0, 6, 66, 28), width: 5.5 },
    { pts: circlePts(0, 6, 42, 24), accent: true, width: 5 },
    { pts: circlePts(0, 6, 18, 18), width: 5 },
    // Arrow hitting bullseye
    { pts: [[68, -62], [4, 2]], accent: true, width: 6 },
    { pts: [[4, 2], [22, -2]], accent: true, width: 5 },
    { pts: [[4, 2], [8, -16]], accent: true, width: 5 },
    { pts: [[56, -50], [72, -48]], accent: true, width: 4.5 },
    { pts: [[56, -50], [54, -66]], accent: true, width: 4.5 },
  ];
}

// Draws a whiteboard doodle progressively (progress 0..1) and returns current pen tip position!
export function drawProgressiveDoodle(
  ctx: CanvasRenderingContext2D,
  doodle: DoodleKey,
  cx: number,
  cy: number,
  size: number,
  progress: number,
  inkColor: string,
  accentColor: string
): { tipX: number; tipY: number; isDrawing: boolean } {
  const strokes = getDoodleStrokes(doodle);
  const scale = size / 210;
  const p = Math.max(0, Math.min(1, progress));
  const totalStrokes = strokes.length;
  const exactStroke = p * totalStrokes;

  let tipX = cx;
  let tipY = cy;
  const isDrawing = p > 0.01 && p < 0.99;

  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  for (let s = 0; s < totalStrokes; s++) {
    if (s >= exactStroke) break;
    const st = strokes[s];
    const localP = Math.min(1, exactStroke - s);
    const pts = st.pts;
    if (pts.length < 2) continue;

    ctx.strokeStyle = st.accent ? accentColor : inkColor;
    ctx.lineWidth = (st.width || 5) * scale;

    const totalSegs = pts.length - 1;
    const drawSegs = localP * totalSegs;

    ctx.beginPath();
    ctx.moveTo(cx + pts[0][0] * scale, cy + pts[0][1] * scale);
    for (let i = 0; i < totalSegs; i++) {
      const x1 = cx + pts[i][0] * scale;
      const y1 = cy + pts[i][1] * scale;
      const x2 = cx + pts[i + 1][0] * scale;
      const y2 = cy + pts[i + 1][1] * scale;
      if (i + 1 <= drawSegs) {
        ctx.lineTo(x2, y2);
        tipX = x2;
        tipY = y2;
      } else {
        const frac = Math.max(0, drawSegs - i);
        const ix = x1 + (x2 - x1) * frac;
        const iy = y1 + (y2 - y1) * frac;
        ctx.lineTo(ix, iy);
        tipX = ix;
        tipY = iy;
        break;
      }
    }
    ctx.stroke();
  }

  ctx.restore();
  return { tipX, tipY, isDrawing };
}

// Draws a realistic stylized Hand holding a Marker Pen right at (tipX, tipY)
export function drawMarkerHand(
  ctx: CanvasRenderingContext2D,
  tipX: number,
  tipY: number,
  scale: number,
  markerColor: string,
  timeSec: number
) {
  ctx.save();
  const jitterX = Math.sin(timeSec * 38) * 1.4;
  const jitterY = Math.cos(timeSec * 44) * 1.4;
  ctx.translate(tipX + jitterX, tipY + jitterY);
  ctx.scale(scale, scale);

  // Soft shadow on whiteboard
  ctx.shadowColor = "rgba(0,0,0,0.28)";
  ctx.shadowBlur = 18;
  ctx.shadowOffsetX = 10;
  ctx.shadowOffsetY = 12;

  // Marker nib right at (0,0)
  ctx.fillStyle = markerColor;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(14, 8);
  ctx.lineTo(9, 16);
  ctx.closePath();
  ctx.fill();

  // Marker barrel angled downward-right
  ctx.save();
  ctx.rotate(0.58);
  ctx.fillStyle = "#1e293b";
  ctx.fillRect(14, -9, 118, 18);
  ctx.fillStyle = markerColor;
  ctx.fillRect(104, -9, 28, 18);
  ctx.restore();

  // Stylized Hand / Sleeve gripping the marker
  ctx.fillStyle = "#f1c29b";
  ctx.beginPath();
  ctx.ellipse(54, 46, 36, 26, 0.45, 0, Math.PI * 2);
  ctx.fill();

  // Thumb & index finger wrapping pen
  ctx.fillStyle = "#eab386";
  ctx.beginPath();
  ctx.ellipse(34, 24, 18, 9, 0.52, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(28, 42, 16, 9, 0.25, 0, Math.PI * 2);
  ctx.fill();

  // Wrist & Cuff
  ctx.fillStyle = "#0f172a";
  ctx.beginPath();
  ctx.moveTo(76, 56);
  ctx.lineTo(155, 118);
  ctx.lineTo(116, 162);
  ctx.lineTo(48, 86);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}
