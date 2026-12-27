// Whiteboard PRO 5.0 — Pack 7 Animated Infographic Charts Engine (Phases 31-35)
// Draws live animated Bar Charts, KPI Progress Rings, Before/After Bars & 3-Step Timelines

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


export type ChartMode50 = "none" | "bars" | "ring" | "compare" | "steps";

export interface ChartDatum50 {
  label: string;
  value: number;
}

export function parseChartData50(raw?: string): ChartDatum50[] {
  const src = (raw || "قبل:30, بعد:90").trim();
  const parts = src.split(/[,،\n]+/).map((s) => s.trim()).filter(Boolean);
  const parsed: ChartDatum50[] = [];
  for (const p of parts.slice(0, 4)) {
    const [lbl, valStr] = p.split(":");
    const v = Math.max(5, Math.min(100, Number(valStr) || 65));
    parsed.push({ label: (lbl || "بند").trim().slice(0, 14), value: v });
  }
  return parsed.length > 0 ? parsed : [{ label: "قبل", value: 35 }, { label: "بعد", value: 92 }];
}

export function drawAnimatedChart50(
  ctx: CanvasRenderingContext2D,
  mode: ChartMode50,
  raw: string | undefined,
  cx: number,
  cy: number,
  r: number,
  progress: number, // 0..1
  inkColor: string,
  textColor: string,
  fontFamily: string
): [number, number] | null {
  if (mode === "none" || progress <= 0) return null;
  const data = parseChartData50(raw);
  const p = Math.max(0, Math.min(1, progress));

  ctx.save();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  if (mode === "ring") {
    const target = data[0]?.value || 85;
    const shownVal = Math.round(target * p);
    const radius = r * 0.78;
    // Track
    ctx.strokeStyle = "rgba(148,163,184,0.28)";
    ctx.lineWidth = Math.max(10, r * 0.16);
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.stroke();

    // Animated arc
    const endAng = -Math.PI / 2 + (Math.PI * 2 * (target / 100) * p);
    ctx.strokeStyle = inkColor;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.arc(cx, cy, radius, -Math.PI / 2, endAng);
    ctx.stroke();

    // Live percentage text
    ctx.fillStyle = textColor;
    ctx.font = `900 ${Math.round(r * 0.42)}px ${fontFamily}`;
    ctx.fillText(`${shownVal}%`, cx, cy - r * 0.04);
    ctx.font = `700 ${Math.round(r * 0.17)}px ${fontFamily}`;
    ctx.globalAlpha = 0.78;
    ctx.fillText(data[0]?.label || "", cx, cy + r * 0.3);
    ctx.restore();
    return [cx + Math.cos(endAng) * radius, cy + Math.sin(endAng) * radius];
  }

  if (mode === "steps") {
    const items = data.slice(0, 3);
    const span = r * 1.6;
    const startX = cx - span / 2;
    const stepX = items.length > 1 ? span / (items.length - 1) : 0;

    // Connecting line
    ctx.strokeStyle = inkColor;
    ctx.lineWidth = Math.max(3, r * 0.045);
    ctx.beginPath();
    ctx.moveTo(startX, cy);
    ctx.lineTo(startX + span * p, cy);
    ctx.stroke();

    let tip: [number, number] = [startX + span * p, cy];
    items.forEach((it, idx) => {
      const thresh = idx / Math.max(1, items.length);
      if (p < thresh) return;
      const nx = startX + idx * stepX;
      ctx.fillStyle = inkColor;
      ctx.beginPath();
      ctx.arc(nx, cy, r * 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.font = `900 ${Math.round(r * 0.18)}px ${fontFamily}`;
      ctx.fillText(String(idx + 1), nx, cy);
      ctx.fillStyle = textColor;
      ctx.font = `700 ${Math.round(r * 0.16)}px ${fontFamily}`;
      ctx.fillText(it.label, nx, cy + r * 0.38);
      tip = [nx, cy];
    });
    ctx.restore();
    return tip;
  }

  // "bars" or "compare"
  const items = mode === "compare" ? data.slice(0, 2) : data.slice(0, 4);
  const totalW = r * 1.85;
  const barGap = r * 0.16;
  const barW = (totalW - barGap * (items.length - 1)) / Math.max(1, items.length);
  const baseY = cy + r * 0.68;
  const maxBarH = r * 1.25;

  // Baseline
  ctx.strokeStyle = textColor;
  ctx.globalAlpha = 0.35;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx - totalW / 2 - 8, baseY);
  ctx.lineTo(cx + totalW / 2 + 8, baseY);
  ctx.stroke();
  ctx.globalAlpha = 1;

  let tip: [number, number] = [cx, baseY];
  items.forEach((it, idx) => {
    const bx = cx - totalW / 2 + idx * (barW + barGap);
    const bh = (it.value / 100) * maxBarH * p;
    ctx.fillStyle = mode === "compare" && idx === 0 ? "rgba(148,163,184,0.55)" : inkColor;
    ctx.beginPath();
    safeRoundRect(ctx, bx, baseY - bh, barW, Math.max(4, bh), [8, 8, 2, 2]);
    ctx.fill();

    ctx.fillStyle = textColor;
    ctx.font = `800 ${Math.round(r * 0.16)}px ${fontFamily}`;
    ctx.fillText(`${Math.round(it.value * p)}%`, bx + barW / 2, baseY - bh - r * 0.14);
    ctx.font = `700 ${Math.round(r * 0.14)}px ${fontFamily}`;
    ctx.fillText(it.label, bx + barW / 2, baseY + r * 0.16);
    tip = [bx + barW / 2, baseY - bh];
  });

  ctx.restore();
  return tip;
}
