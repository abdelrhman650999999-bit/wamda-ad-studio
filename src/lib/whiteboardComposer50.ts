// Whiteboard PRO 5.0 — Pack 12 (Phases 56–60)
// AI Custom Vector Sketch Scaler + Procedural Multi-Object Scene Composer (Arrows, VS Split, Mind Hub)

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


export type SceneDiagramMode50 = "none" | "flow_arrow" | "vs_split" | "mind_hub";

export type NormalizedStroke50 = Array<[number, number]>;

export function scaleNormalizedPaths50(
  strokes: NormalizedStroke50[],
  cx: number,
  cy: number,
  r: number
): Array<Array<[number, number]>> {
  const size = r * 2.05;
  const x0 = cx - size / 2;
  const y0 = cy - size / 2;
  return strokes
    .filter((s) => Array.isArray(s) && s.length >= 2)
    .map((stroke) =>
      stroke.map(([nx, ny]) => [
        x0 + (Math.max(2, Math.min(98, nx)) / 100) * size,
        y0 + (Math.max(2, Math.min(98, ny)) / 100) * size,
      ])
    );
}

function drawHandArrow(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  p: number
): [number, number] {
  const clamped = Math.max(0, Math.min(1, p));
  const ex = x1 + (x2 - x1) * clamped;
  const ey = y1 + (y2 - y1) * clamped;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(ex, ey);
  ctx.stroke();

  if (clamped > 0.85) {
    const angle = Math.atan2(y2 - y1, x2 - x1);
    const head = 12;
    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - head * Math.cos(angle - 0.5), y2 - head * Math.sin(angle - 0.5));
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - head * Math.cos(angle + 0.5), y2 - head * Math.sin(angle + 0.5));
    ctx.stroke();
  }
  return [ex, ey];
}

function parseLabels(raw: string | undefined, defaults: string[]): string[] {
  if (!raw || !raw.trim()) return defaults;
  const parts = raw
    .split(/[,،]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  if (parts.length === 0) return defaults;
  return defaults.map((d, i) => parts[i] || d);
}

export function drawComposedDiagram50(
  ctx: CanvasRenderingContext2D,
  mode: SceneDiagramMode50,
  labelsRaw: string | undefined,
  cx: number,
  cy: number,
  r: number,
  phase: number,
  inkColor: string,
  textColor: string,
  fontFamily: string
): [number, number] | null {
  if (mode === "none" || phase <= 0.01) return null;

  ctx.save();
  ctx.strokeStyle = inkColor;
  ctx.fillStyle = textColor;
  ctx.lineWidth = Math.max(2.5, r * 0.036);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  const lblFont = Math.max(12, Math.round(r * 0.165));
  ctx.font = `800 ${lblFont}px ${fontFamily}`;
  let tip: [number, number] = [cx, cy];

  if (mode === "flow_arrow") {
    const [a, b] = parseLabels(labelsRaw, ["البداية", "النتيجة"]);
    const bw = r * 0.82;
    const bh = r * 0.56;
    const leftX = cx - r * 0.68;
    const rightX = cx + r * 0.68;

    // Box 1 (0 -> 0.35)
    const p1 = Math.min(1, phase / 0.35);
    ctx.globalAlpha = p1;
    ctx.beginPath();
    safeRoundRect(ctx, leftX - bw / 2, cy - bh / 2, bw, bh, 14);
    ctx.stroke();
    ctx.fillText(a.slice(0, 14), leftX, cy);
    tip = [leftX + bw / 2, cy];

    // Arrow (0.35 -> 0.7)
    if (phase > 0.35) {
      ctx.globalAlpha = 1;
      const pa = Math.min(1, (phase - 0.35) / 0.35);
      tip = drawHandArrow(ctx, leftX + bw / 2 + 8, cy, rightX - bw / 2 - 8, cy, pa);
    }

    // Box 2 (0.68 -> 1.0)
    if (phase > 0.68) {
      const p2 = Math.min(1, (phase - 0.68) / 0.32);
      ctx.globalAlpha = p2;
      ctx.fillStyle = "rgba(34,211,238,0.14)";
      ctx.beginPath();
      safeRoundRect(ctx, rightX - bw / 2, cy - bh / 2, bw, bh, 14);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = textColor;
      ctx.fillText(b.slice(0, 14), rightX, cy);
      tip = [rightX, cy + bh / 2];
    }
  } else if (mode === "vs_split") {
    const [a, b] = parseLabels(labelsRaw, ["التقليدي", "الحل الذكي"]);
    const bw = r * 0.82;
    const bh = r * 0.64;
    const leftX = cx - r * 0.64;
    const rightX = cx + r * 0.64;

    // Center divider + VS badge
    const pDiv = Math.min(1, phase / 0.35);
    ctx.beginPath();
    ctx.moveTo(cx, cy - r * 0.65);
    ctx.lineTo(cx, cy - r * 0.65 + r * 1.3 * pDiv);
    ctx.stroke();
    tip = [cx, cy - r * 0.65 + r * 1.3 * pDiv];

    if (phase > 0.3) {
      ctx.fillStyle = inkColor;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.22, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.font = `900 ${Math.round(lblFont * 0.9)}px ${fontFamily}`;
      ctx.fillText("VS", cx, cy + 1);
      ctx.font = `800 ${lblFont}px ${fontFamily}`;
    }

    if (phase > 0.45) {
      const pSides = Math.min(1, (phase - 0.45) / 0.55);
      ctx.globalAlpha = pSides;
      ctx.strokeStyle = "#f43f5e";
      ctx.beginPath();
      safeRoundRect(ctx, leftX - bw / 2, cy - bh / 2, bw, bh, 14);
      ctx.stroke();
      ctx.fillStyle = textColor;
      ctx.fillText(a.slice(0, 14), leftX, cy);

      ctx.strokeStyle = "#10b981";
      ctx.beginPath();
      safeRoundRect(ctx, rightX - bw / 2, cy - bh / 2, bw, bh, 14);
      ctx.stroke();
      ctx.fillText(b.slice(0, 14), rightX, cy);
      tip = [rightX + bw / 2, cy];
    }
  } else if (mode === "mind_hub") {
    const [hub, n1, n2, n3] = parseLabels(labelsRaw, ["الفكرة", "سرعة", "جودة", "نتيجة"]);
    const hubR = r * 0.34;
    const pHub = Math.min(1, phase / 0.35);

    // Center Hub
    ctx.beginPath();
    ctx.arc(cx, cy, hubR, 0, Math.PI * 2 * pHub);
    ctx.stroke();
    if (pHub > 0.6) {
      ctx.fillText(hub.slice(0, 12), cx, cy);
    }
    tip = [cx + hubR * Math.cos(Math.PI * 2 * pHub), cy + hubR * Math.sin(Math.PI * 2 * pHub)];

    const nodes = [
      { label: n1, angle: -Math.PI / 2 },
      { label: n2, angle: Math.PI / 6 },
      { label: n3, angle: (5 * Math.PI) / 6 },
    ];

    if (phase > 0.35) {
      const pBranches = Math.min(1, (phase - 0.35) / 0.65);
      const dist = r * 0.88;
      const nodeR = r * 0.28;
      for (let i = 0; i < nodes.length; i++) {
        const localP = Math.max(0, Math.min(1, pBranches * 3 - i));
        if (localP <= 0) continue;
        const nd = nodes[i];
        const sx = cx + Math.cos(nd.angle) * (hubR + 4);
        const sy = cy + Math.sin(nd.angle) * (hubR + 4);
        const ex = cx + Math.cos(nd.angle) * (dist - nodeR - 4);
        const ey = cy + Math.sin(nd.angle) * (dist - nodeR - 4);
        tip = drawHandArrow(ctx, sx, sy, ex, ey, Math.min(1, localP * 1.4));

        if (localP > 0.55) {
          const nx = cx + Math.cos(nd.angle) * dist;
          const ny = cy + Math.sin(nd.angle) * dist;
          ctx.beginPath();
          ctx.arc(nx, ny, nodeR, 0, Math.PI * 2);
          ctx.stroke();
          ctx.font = `800 ${Math.max(11, Math.round(lblFont * 0.85))}px ${fontFamily}`;
          ctx.fillText(nd.label.slice(0, 11), nx, ny);
          tip = [nx, ny];
        }
      }
    }
  }

  ctx.restore();
  return tip;
}
