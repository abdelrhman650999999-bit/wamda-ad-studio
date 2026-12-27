// Whiteboard ULTRA 6.0 — Upgrade Pack 4 of 5
// 4 Pro Scene Layouts: Checklist Bullets, 2-Column Compare, Full-Visual Caption, CTA Outro Card

export type SceneLayoutMode60 =
  | "classic"
  | "checklist"
  | "two_col"
  | "full_visual"
  | "cta_card";

export const SCENE_LAYOUTS_60: Array<{ id: SceneLayoutMode60; ar: string; en: string }> = [
  { id: "classic", ar: "📐 كلاسيكي", en: "📐 Classic" },
  { id: "checklist", ar: "✅ قائمة نقاط", en: "✅ Checklist" },
  { id: "two_col", ar: "⚖️ عمودين", en: "⚖️ 2-Column" },
  { id: "full_visual", ar: "🖼️ صورة كاملة", en: "🖼️ Full Visual" },
  { id: "cta_card", ar: "📣 كارت ختامي", en: "📣 CTA Outro" },
];

function rr(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  if (typeof ctx.roundRect === "function") ctx.roundRect(x, y, w, h, r);
  else ctx.rect(x, y, w, h);
}

export function drawSpecialSceneLayout60(
  ctx: CanvasRenderingContext2D,
  mode: SceneLayoutMode60,
  w: number,
  h: number,
  title: string,
  subtitle: string,
  ctaText: string | undefined,
  brandTag: string,
  rawProgress: number,
  inkColor: string,
  textColor: string,
  bgColor: string,
  fontFamily: string
): [number, number] | null {
  if (mode === "classic" || mode === "full_visual") return null;

  const p = Math.max(0, Math.min(1, rawProgress / 0.85));
  const minD = Math.min(w, h);
  let tip: [number, number] | null = null;

  ctx.save();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  if (mode === "checklist") {
    // Title at top
    const titleF = Math.round(minD * 0.062);
    ctx.font = `900 ${titleF}px ${fontFamily}`;
    ctx.fillStyle = textColor;
    ctx.fillText(title.slice(0, 42), w / 2, h * 0.17, w * 0.86);

    // Animated underline under title
    const ulP = Math.min(1, p / 0.2);
    ctx.strokeStyle = inkColor;
    ctx.lineWidth = Math.max(3, minD * 0.007);
    ctx.beginPath();
    ctx.moveTo(w * 0.22, h * 0.23);
    ctx.lineTo(w * 0.22 + w * 0.56 * ulP, h * 0.23);
    ctx.stroke();
    if (ulP < 1) tip = [w * 0.22 + w * 0.56 * ulP, h * 0.23];

    // Parse 3-4 checklist points from subtitle (split by newline, |, or comma)
    const rawItems = subtitle
      .split(/[\n|،,]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    const items =
      rawItems.length >= 2
        ? rawItems.slice(0, 4)
        : [
            rawItems[0] || "النقطة الأولى بوضوح تام",
            "خطوة عملية سهلة التنفيذ",
            "نتيجة مرتبة واحترافية",
          ];

    const startY = h * 0.34;
    const rowGap = Math.min(h * 0.145, (h * 0.52) / items.length);
    const boxW = w * 0.82;
    const boxH = rowGap * 0.72;
    const boxX = (w - boxW) / 2;
    const itemF = Math.round(minD * 0.044);

    for (let i = 0; i < items.length; i++) {
      const slotStart = 0.18 + (i / items.length) * 0.72;
      const localP = Math.max(0, Math.min(1, (p - slotStart) / (0.72 / items.length)));
      if (localP <= 0) continue;

      const cy = startY + i * rowGap;
      ctx.globalAlpha = Math.min(1, localP * 1.4);
      ctx.strokeStyle = inkColor;
      ctx.lineWidth = Math.max(2.5, minD * 0.005);
      ctx.beginPath();
      rr(ctx, boxX, cy - boxH / 2, boxW, boxH, 16);
      ctx.stroke();

      // Check circle on the right (RTL-friendly)
      const chkX = boxX + boxW - boxH * 0.48;
      const chkR = boxH * 0.28;
      ctx.fillStyle = "#10b981";
      ctx.beginPath();
      ctx.arc(chkX, cy, chkR * Math.min(1, localP * 1.5), 0, Math.PI * 2);
      ctx.fill();

      // Checkmark
      if (localP > 0.4) {
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = Math.max(2.5, chkR * 0.28);
        ctx.beginPath();
        ctx.moveTo(chkX - chkR * 0.42, cy);
        ctx.lineTo(chkX - chkR * 0.1, cy + chkR * 0.35);
        ctx.lineTo(chkX + chkR * 0.45, cy - chkR * 0.32);
        ctx.stroke();
      }

      // Item text
      ctx.fillStyle = textColor;
      ctx.font = `800 ${itemF}px ${fontFamily}`;
      ctx.fillText(items[i].slice(0, 38), boxX + (boxW - boxH * 0.9) / 2, cy, boxW - boxH * 1.1);

      if (localP < 1) {
        tip = [chkX, cy];
      }
    }
  } else if (mode === "two_col") {
    // 2-Column Comparison Layout
    const titleF = Math.round(minD * 0.058);
    ctx.font = `900 ${titleF}px ${fontFamily}`;
    ctx.fillStyle = textColor;
    ctx.fillText(title.slice(0, 42), w / 2, h * 0.15, w * 0.88);

    const parts = subtitle
      .split(/[\n|]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    const leftText = parts[0] || "الطريقة التقليدية البطيئة";
    const rightText = parts[1] || "الحل الذكي السريع والمنظم";

    // Center hand-drawn vertical divider
    const divP = Math.min(1, p / 0.28);
    ctx.strokeStyle = inkColor;
    ctx.lineWidth = Math.max(3, minD * 0.006);
    ctx.beginPath();
    ctx.moveTo(w / 2, h * 0.24);
    ctx.lineTo(w / 2, h * 0.24 + h * 0.58 * divP);
    ctx.stroke();
    if (divP < 1) tip = [w / 2, h * 0.24 + h * 0.58 * divP];

    const colW = w * 0.4;
    const colH = h * 0.52;
    const colY = h * 0.27;
    const leftX = w * 0.06;
    const rightX = w * 0.54;
    const bodyF = Math.round(minD * 0.044);

    if (p > 0.25) {
      const pL = Math.min(1, (p - 0.25) / 0.35);
      ctx.globalAlpha = pL;
      ctx.strokeStyle = "#f43f5e";
      ctx.lineWidth = Math.max(3, minD * 0.006);
      ctx.beginPath();
      rr(ctx, leftX, colY, colW, colH, 18);
      ctx.stroke();

      ctx.fillStyle = "#f43f5e";
      ctx.beginPath();
      rr(ctx, leftX + 12, colY + 12, colW - 24, minD * 0.075, 10);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.font = `900 ${Math.round(minD * 0.038)}px ${fontFamily}`;
      ctx.fillText("❌ قبل", leftX + colW / 2, colY + 12 + minD * 0.038);

      ctx.fillStyle = textColor;
      ctx.font = `800 ${bodyF}px ${fontFamily}`;
      ctx.fillText(leftText.slice(0, 28), leftX + colW / 2, colY + colH * 0.58, colW - 20);
      if (pL < 1) tip = [leftX + colW / 2, colY + colH * pL];
    }

    if (p > 0.55) {
      const pR = Math.min(1, (p - 0.55) / 0.45);
      ctx.globalAlpha = pR;
      ctx.strokeStyle = "#10b981";
      ctx.lineWidth = Math.max(3, minD * 0.006);
      ctx.beginPath();
      rr(ctx, rightX, colY, colW, colH, 18);
      ctx.stroke();

      ctx.fillStyle = "#10b981";
      ctx.beginPath();
      rr(ctx, rightX + 12, colY + 12, colW - 24, minD * 0.075, 10);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.font = `900 ${Math.round(minD * 0.038)}px ${fontFamily}`;
      ctx.fillText("✅ بعد", rightX + colW / 2, colY + 12 + minD * 0.038);

      ctx.fillStyle = textColor;
      ctx.font = `800 ${bodyF}px ${fontFamily}`;
      ctx.fillText(rightText.slice(0, 28), rightX + colW / 2, colY + colH * 0.58, colW - 20);
      if (pR < 1) tip = [rightX + colW / 2, colY + colH * pR];
    }
  } else if (mode === "cta_card") {
    // High-Converting Brand / Channel / WhatsApp CTA Outro Card
    const frameW = w * 0.84;
    const frameH = h * 0.68;
    const fx = (w - frameW) / 2;
    const fy = (h - frameH) / 2;

    // Animated outer double hand-drawn frame
    const fp = Math.min(1, p / 0.35);
    ctx.strokeStyle = inkColor;
    ctx.lineWidth = Math.max(3.5, minD * 0.007);
    ctx.globalAlpha = fp;
    ctx.beginPath();
    rr(ctx, fx, fy, frameW, frameH, 28);
    ctx.stroke();
    ctx.lineWidth = Math.max(1.5, minD * 0.003);
    ctx.beginPath();
    rr(ctx, fx + 10, fy + 10, frameW - 20, frameH - 20, 22);
    ctx.stroke();
    if (fp < 1) tip = [fx + frameW * fp, fy];

    // Headline & Subtitle
    if (p > 0.25) {
      const tp = Math.min(1, (p - 0.25) / 0.35);
      ctx.globalAlpha = tp;
      ctx.fillStyle = textColor;
      ctx.font = `900 ${Math.round(minD * 0.068)}px ${fontFamily}`;
      ctx.fillText(title.slice(0, 36), w / 2, fy + frameH * 0.28, frameW - 44);

      ctx.globalAlpha = tp * 0.85;
      ctx.font = `700 ${Math.round(minD * 0.04)}px ${fontFamily}`;
      ctx.fillText(subtitle.slice(0, 56), w / 2, fy + frameH * 0.44, frameW - 50);
    }

    // Bold Animated CTA Pill Button
    if (p > 0.52) {
      const bp = Math.min(1, (p - 0.52) / 0.35);
      const pulse = 1 + Math.sin(rawProgress * 18) * 0.025;
      const btnW = frameW * 0.72 * pulse;
      const btnH = Math.max(54, minD * 0.115) * pulse;
      const bx = w / 2 - btnW / 2;
      const by = fy + frameH * 0.66 - btnH / 2;

      ctx.globalAlpha = bp;
      ctx.fillStyle = inkColor;
      ctx.beginPath();
      rr(ctx, bx, by, btnW, btnH, 999);
      ctx.fill();

      ctx.fillStyle = bgColor === "#f8fafc" || bgColor === "#f5e6cc" ? "#ffffff" : "#0f172a";
      ctx.font = `900 ${Math.round(minD * 0.046)}px ${fontFamily}`;
      const label = (ctaText && ctaText.trim()) || brandTag || "تواصل معنا الآن";
      ctx.fillText(label.slice(0, 28), w / 2, fy + frameH * 0.66 + 1, btnW - 28);
      if (bp < 1) tip = [bx + btnW * bp, by + btnH / 2];
    }
  }

  ctx.restore();
  return tip;
}
