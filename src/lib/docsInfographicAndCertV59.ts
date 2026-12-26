// ============================================================================
// WAMDA STUDIO V59 — HD INFOGRAPHIC (1080x1920 PNG) & EXAM CERTIFICATE ENGINE
// Zero Dependencies • Pure Canvas 2D • ES5-Safe TypeScript
// ============================================================================

export type InfographicData = {
  title: string;
  subtitle: string;
  heroStats: Array<{ value: string; label: string }>;
  steps: Array<{ icon: string; title: string; desc: string }>;
  takeaway: string;
};

export type InfoPaletteKey = "midnightGold" | "oceanTeal" | "sunsetCoral" | "cleanPaper";

export const INFO_PALETTES: Record<
  InfoPaletteKey,
  { ar: string; bg1: string; bg2: string; card: string; accent: string; accent2: string; text: string; sub: string }
> = {
  midnightGold: {
    ar: "👑 ليلي ذهبي",
    bg1: "#090d20",
    bg2: "#161032",
    card: "rgba(255,255,255,0.07)",
    accent: "#f59e0b",
    accent2: "#38bdf8",
    text: "#ffffff",
    sub: "#cbd5e1",
  },
  oceanTeal: {
    ar: "🌊 محيطي عصري",
    bg1: "#042029",
    bg2: "#0a2e3f",
    card: "rgba(255,255,255,0.08)",
    accent: "#2dd4bf",
    accent2: "#facc15",
    text: "#ffffff",
    sub: "#bae6fd",
  },
  sunsetCoral: {
    ar: "🔥 غروب ناري",
    bg1: "#1f0919",
    bg2: "#331126",
    card: "rgba(255,255,255,0.08)",
    accent: "#fb7185",
    accent2: "#fbbf24",
    text: "#ffffff",
    sub: "#fecdd3",
  },
  cleanPaper: {
    ar: "📄 أبيض مطبوع",
    bg1: "#f8fafc",
    bg2: "#e2e8f0",
    card: "#ffffff",
    accent: "#2563eb",
    accent2: "#f59e0b",
    text: "#0f172a",
    sub: "#475569",
  },
};

function roundBox(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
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

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxW: number, maxLines: number): string[] {
  const words = String(text || "").trim().split(/\s+/);
  const lines: string[] = [];
  let cur = "";
  for (let i = 0; i < words.length; i++) {
    const test = cur ? `${cur} ${words[i]}` : words[i];
    if (ctx.measureText(test).width > maxW && cur) {
      lines.push(cur);
      cur = words[i];
      if (lines.length >= maxLines - 1) break;
    } else {
      cur = test;
    }
  }
  if (cur) lines.push(cur);
  return lines.slice(0, maxLines);
}

export function renderInfographicV59(
  canvas: HTMLCanvasElement,
  data: InfographicData,
  paletteKey: InfoPaletteKey,
  brandFooter: string
) {
  const W = 1080;
  const H = 1920;
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const pal = INFO_PALETTES[paletteKey] || INFO_PALETTES.midnightGold;
  const isRtl = /[\u0600-\u06FF]/.test(data.title + data.subtitle);

  ctx.save();
  ctx.direction = isRtl ? "rtl" : "ltr";

  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, pal.bg1);
  bg.addColorStop(1, pal.bg2);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  const glow = ctx.createRadialGradient(W / 2, 220, 40, W / 2, 220, 620);
  glow.addColorStop(0, pal.accent);
  glow.addColorStop(1, "rgba(0,0,0,0)");
  ctx.globalAlpha = 0.2;
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, 700);
  ctx.globalAlpha = 1;

  ctx.fillStyle = pal.accent;
  roundBox(ctx, W / 2 - 190, 64, 380, 56, 28);
  ctx.fill();
  ctx.fillStyle = "#090d20";
  ctx.font = '900 26px "Cairo", Arial, sans-serif';
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(`✦ ${brandFooter || "ومضة ستوديو PRO"} ✦`, W / 2, 93);

  ctx.fillStyle = pal.text;
  ctx.font = '900 62px "Cairo", Arial, sans-serif';
  const tLines = wrapLines(ctx, data.title || "", W - 140, 2);
  for (let i = 0; i < tLines.length; i++) {
    ctx.fillText(tLines[i], W / 2, 195 + i * 82);
  }

  ctx.fillStyle = pal.sub;
  ctx.font = '700 30px "Cairo", Arial, sans-serif';
  const sLines = wrapLines(ctx, data.subtitle || "", W - 160, 2);
  for (let i = 0; i < sLines.length; i++) {
    ctx.fillText(sLines[i], W / 2, 345 + i * 44);
  }

  const stats = (data.heroStats || []).slice(0, 3);
  const statW = 300;
  const statGap = 28;
  const startX = (W - (stats.length * statW + (stats.length - 1) * statGap)) / 2;
  for (let i = 0; i < stats.length; i++) {
    const sx = startX + i * (statW + statGap);
    const sy = 445;
    ctx.fillStyle = pal.card;
    roundBox(ctx, sx, sy, statW, 185, 26);
    ctx.fill();
    ctx.strokeStyle = i === 1 ? pal.accent2 : pal.accent;
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = i === 1 ? pal.accent2 : pal.accent;
    ctx.font = '900 58px "Cairo", Arial, sans-serif';
    ctx.fillText(String(stats[i].value || ""), sx + statW / 2, sy + 72);

    ctx.fillStyle = pal.text;
    ctx.font = '700 24px "Cairo", Arial, sans-serif';
    const lLines = wrapLines(ctx, String(stats[i].label || ""), statW - 28, 2);
    for (let l = 0; l < lLines.length; l++) {
      ctx.fillText(lLines[l], sx + statW / 2, sy + 132 + l * 30);
    }
  }

  const steps = (data.steps || []).slice(0, 5);
  const stepStartY = 685;
  const stepH = 180;
  const stepGap = 26;
  const spineX = isRtl ? W - 120 : 120;

  ctx.strokeStyle = pal.accent;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(spineX, stepStartY + 40);
  ctx.lineTo(spineX, stepStartY + Math.max(0, steps.length - 1) * (stepH + stepGap) + 90);
  ctx.stroke();

  for (let i = 0; i < steps.length; i++) {
    const y = stepStartY + i * (stepH + stepGap);
    const cardX = isRtl ? 70 : 195;
    const cardW = W - 265;

    ctx.beginPath();
    ctx.arc(spineX, y + stepH / 2, 42, 0, Math.PI * 2);
    ctx.fillStyle = pal.accent;
    ctx.fill();
    ctx.fillStyle = "#090d20";
    ctx.font = '900 34px "Cairo", Arial, sans-serif';
    ctx.textAlign = "center";
    ctx.fillText(String(i + 1), spineX, y + stepH / 2 + 2);

    ctx.fillStyle = pal.card;
    roundBox(ctx, cardX, y, cardW, stepH, 26);
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.16)";
    ctx.lineWidth = 2;
    ctx.stroke();

    const textAnchor = isRtl ? cardX + cardW - 34 : cardX + 34;
    ctx.textAlign = isRtl ? "right" : "left";
    ctx.fillStyle = pal.accent2;
    ctx.font = '900 34px "Cairo", Arial, sans-serif';
    ctx.fillText(`${steps[i].icon || "✦"}  ${String(steps[i].title || "").slice(0, 34)}`, textAnchor, y + 54);

    ctx.fillStyle = pal.text;
    ctx.font = '600 27px "Cairo", Arial, sans-serif';
    const dLines = wrapLines(ctx, String(steps[i].desc || ""), cardW - 68, 2);
    for (let d = 0; d < dLines.length; d++) {
      ctx.fillText(dLines[d], textAnchor, y + 108 + d * 38);
    }
  }

  const boxY = 1720;
  ctx.fillStyle = pal.accent;
  roundBox(ctx, 70, boxY, W - 140, 128, 28);
  ctx.fill();
  ctx.fillStyle = "#090d20";
  ctx.textAlign = "center";
  ctx.font = '900 30px "Cairo", Arial, sans-serif';
  const tkLines = wrapLines(ctx, `💡 ${data.takeaway || ""}`, W - 200, 2);
  for (let t = 0; t < tkLines.length; t++) {
    ctx.fillText(tkLines[t], W / 2, boxY + (tkLines.length === 1 ? 66 : 46 + t * 40));
  }

  ctx.restore();
}

export function downloadCertificatePngV59(
  studentName: string,
  examTitle: string,
  score: number,
  total: number,
  brandFooter: string
) {
  const canvas = document.createElement("canvas");
  const W = 1200;
  const H = 800;
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const pct = total > 0 ? Math.round((score / total) * 100) : 0;
  const grade =
    pct >= 90 ? "امتياز 🏆" : pct >= 75 ? "جيد جدًا ⭐" : pct >= 60 ? "جيد ✅" : "حاول مرة أخرى 💪";

  ctx.save();
  ctx.direction = "rtl";

  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, "#0b1126");
  bg.addColorStop(1, "#1b1438");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = "#f59e0b";
  ctx.lineWidth = 10;
  ctx.strokeRect(28, 28, W - 56, H - 56);
  ctx.strokeStyle = "rgba(250, 204, 21, 0.45)";
  ctx.lineWidth = 3;
  ctx.strokeRect(48, 48, W - 96, H - 96);

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#fde68a";
  ctx.font = '900 32px "Cairo", Arial, sans-serif';
  ctx.fillText("✦ شهادة اجتياز ونتيجة اختبار ✦", W / 2, 130);

  ctx.fillStyle = "#ffffff";
  ctx.font = '900 54px "Cairo", Arial, sans-serif';
  ctx.fillText(studentName || "طالب متميز", W / 2, 240);

  ctx.fillStyle = "#cbd5e1";
  ctx.font = '700 30px "Cairo", Arial, sans-serif';
  ctx.fillText(`في اختبار: ${examTitle.slice(0, 48)}`, W / 2, 330);

  ctx.beginPath();
  ctx.arc(W / 2, 485, 105, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(245, 158, 11, 0.16)";
  ctx.fill();
  ctx.strokeStyle = "#f59e0b";
  ctx.lineWidth = 6;
  ctx.stroke();

  ctx.fillStyle = "#facc15";
  ctx.font = '900 62px "Cairo", Arial, sans-serif';
  ctx.fillText(`${pct}%`, W / 2, 468);

  ctx.fillStyle = "#ffffff";
  ctx.font = '800 28px "Cairo", Arial, sans-serif';
  ctx.fillText(`${score} من ${total}`, W / 2, 532);

  ctx.fillStyle = "#34d399";
  ctx.font = '900 40px "Cairo", Arial, sans-serif';
  ctx.fillText(`التقدير: ${grade}`, W / 2, 650);

  ctx.fillStyle = "#94a3b8";
  ctx.font = '700 22px "Cairo", Arial, sans-serif';
  ctx.fillText(`${brandFooter || "ومضة ستوديو PRO"} • ${new Date().toLocaleDateString("ar-EG")}`, W / 2, 725);

  ctx.restore();

  const link = document.createElement("a");
  link.download = `wamda-certificate-${pct}pct.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
}
