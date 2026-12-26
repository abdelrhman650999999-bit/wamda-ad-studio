// V74 Creator Empire Graphics & Pure Zero-Dependency ZIP Engine
// 100% ES5-Safe TypeScript • High-Res HTML5 Canvas Renderer • Zero External Dependencies

export type V74ThemeId =
  | "midnight_gold"
  | "emerald_calm"
  | "royal_violet"
  | "cream_editorial"
  | "crimson_bold";

export interface V74ThemePalette {
  id: V74ThemeId;
  labelAr: string;
  labelEn: string;
  bgStart: string;
  bgEnd: string;
  accent: string;
  accentSoft: string;
  textPrimary: string;
  textSecondary: string;
  cardBg: string;
  badgeText: string;
}

export const V74_THEMES: V74ThemePalette[] = [
  {
    id: "midnight_gold",
    labelAr: "ذهبي ليلي فخم",
    labelEn: "Midnight Gold",
    bgStart: "#090d1a",
    bgEnd: "#171f38",
    accent: "#fbbf24",
    accentSoft: "rgba(251,191,36,0.18)",
    textPrimary: "#ffffff",
    textSecondary: "#cbd5e1",
    cardBg: "rgba(255,255,255,0.06)",
    badgeText: "#0f172a",
  },
  {
    id: "emerald_calm",
    labelAr: "زمردي هادئ",
    labelEn: "Emerald Calm",
    bgStart: "#04231d",
    bgEnd: "#0c3b30",
    accent: "#34d399",
    accentSoft: "rgba(52,211,153,0.18)",
    textPrimary: "#ffffff",
    textSecondary: "#d1fae5",
    cardBg: "rgba(255,255,255,0.07)",
    badgeText: "#022c22",
  },
  {
    id: "royal_violet",
    labelAr: "بنفسجي ملكي",
    labelEn: "Royal Violet",
    bgStart: "#140b29",
    bgEnd: "#2b1254",
    accent: "#e879f9",
    accentSoft: "rgba(232,121,249,0.2)",
    textPrimary: "#ffffff",
    textSecondary: "#e9d5ff",
    cardBg: "rgba(255,255,255,0.07)",
    badgeText: "#1e0a3c",
  },
  {
    id: "cream_editorial",
    labelAr: "كريمي مجلات",
    labelEn: "Cream Editorial",
    bgStart: "#fbf7ef",
    bgEnd: "#f1e7d5",
    accent: "#b45309",
    accentSoft: "rgba(180,83,9,0.12)",
    textPrimary: "#1c1917",
    textSecondary: "#57534e",
    cardBg: "rgba(28,25,23,0.05)",
    badgeText: "#ffffff",
  },
  {
    id: "crimson_bold",
    labelAr: "أحمر فايرال جريء",
    labelEn: "Crimson Viral",
    bgStart: "#1f080d",
    bgEnd: "#450a18",
    accent: "#fb7185",
    accentSoft: "rgba(251,113,133,0.2)",
    textPrimary: "#ffffff",
    textSecondary: "#ffe4e6",
    cardBg: "rgba(255,255,255,0.07)",
    badgeText: "#1f080d",
  },
];

export function getV74Theme(id: V74ThemeId): V74ThemePalette {
  for (let i = 0; i < V74_THEMES.length; i++) {
    if (V74_THEMES[i].id === id) return V74_THEMES[i];
  }
  return V74_THEMES[0];
}

function isArabicText(text: string): boolean {
  return /[\u0600-\u06FF]/.test(text);
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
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

function wrapCanvasLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const cleaned = String(text || "").replace(/\s+/g, " ").trim();
  if (!cleaned) return [];
  const words = cleaned.split(" ");
  const lines: string[] = [];
  let current = "";

  for (let i = 0; i < words.length; i++) {
    const test = current ? current + " " + words[i] : words[i];
    if (ctx.measureText(test).width <= maxWidth || !current) {
      current = test;
    } else {
      lines.push(current);
      current = words[i];
      if (lines.length >= maxLines - 1) {
        const rest = words.slice(i).join(" ");
        lines.push(rest);
        current = "";
        break;
      }
    }
  }
  if (current) lines.push(current);
  return lines.slice(0, maxLines);
}

function drawAmbientBackground(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  theme: V74ThemePalette
): void {
  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, theme.bgStart);
  grad.addColorStop(1, theme.bgEnd);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Subtle ambient glow orbs
  const orb1 = ctx.createRadialGradient(w * 0.85, h * 0.14, 10, w * 0.85, h * 0.14, w * 0.45);
  orb1.addColorStop(0, theme.accentSoft);
  orb1.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = orb1;
  ctx.fillRect(0, 0, w, h);

  const orb2 = ctx.createRadialGradient(w * 0.12, h * 0.88, 10, w * 0.12, h * 0.88, w * 0.4);
  orb2.addColorStop(0, theme.accentSoft);
  orb2.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = orb2;
  ctx.fillRect(0, 0, w, h);

  // Elegant subtle border frame
  ctx.strokeStyle = theme.accentSoft;
  ctx.lineWidth = 3;
  drawRoundedRect(ctx, 28, 28, w - 56, h - 56, 36);
  ctx.stroke();
}

export interface CarouselSlideInputV74 {
  badge: string;
  headline: string;
  body: string;
  icon?: string;
}

export function renderCarouselSlideToDataUrlV74(opts: {
  slide: CarouselSlideInputV74;
  index: number;
  total: number;
  aspect: "4:5" | "1:1";
  themeId: V74ThemeId;
  channelHandle: string;
}): string {
  const w = 1080;
  const h = opts.aspect === "4:5" ? 1350 : 1080;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  const theme = getV74Theme(opts.themeId);
  const rtl = isArabicText(opts.slide.headline + " " + opts.slide.body);
  const fontStack = "Cairo, Tajawal, 'Segoe UI', system-ui, sans-serif";

  drawAmbientBackground(ctx, w, h, theme);

  // Top Header: Slide counter + Badge
  const counterLabel =
    String(opts.index + 1).padStart(2, "0") + " / " + String(opts.total).padStart(2, "0");
  ctx.font = "800 30px " + fontStack;
  const counterW = ctx.measureText(counterLabel).width + 44;
  ctx.fillStyle = theme.cardBg;
  drawRoundedRect(ctx, 72, 74, counterW, 56, 28);
  ctx.fill();
  ctx.fillStyle = theme.accent;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(counterLabel, 72 + counterW / 2, 103);

  // Badge pill on opposite side
  const badgeText = (opts.slide.badge || (rtl ? "ومضة" : "TIP")).slice(0, 26);
  ctx.font = "900 28px " + fontStack;
  const badgeW = Math.min(460, ctx.measureText(badgeText).width + 54);
  ctx.fillStyle = theme.accent;
  drawRoundedRect(ctx, w - 72 - badgeW, 74, badgeW, 56, 28);
  ctx.fill();
  ctx.fillStyle = theme.badgeText;
  ctx.textAlign = "center";
  ctx.fillText(badgeText, w - 72 - badgeW / 2, 103);

  // Icon medallion
  const iconStr = opts.slide.icon || "✨";
  const medY = opts.aspect === "4:5" ? 270 : 225;
  ctx.fillStyle = theme.accentSoft;
  ctx.beginPath();
  ctx.arc(w / 2, medY, 64, 0, Math.PI * 2);
  ctx.fill();
  ctx.font = "64px 'Apple Color Emoji', 'Segoe UI Emoji', sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(iconStr, w / 2, medY + 4);

  // Headline
  ctx.direction = rtl ? "rtl" : "ltr";
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  ctx.fillStyle = theme.textPrimary;
  const headFontSize = opts.index === 0 ? 74 : 62;
  ctx.font = "900 " + headFontSize + "px " + fontStack;
  const headLines = wrapCanvasLines(ctx, opts.slide.headline, w - 160, 3);
  let yCursor = medY + 102;
  for (let i = 0; i < headLines.length; i++) {
    ctx.fillText(headLines[i], w / 2, yCursor);
    yCursor += headFontSize * 1.28;
  }

  // Accent divider bar
  ctx.fillStyle = theme.accent;
  drawRoundedRect(ctx, w / 2 - 70, yCursor + 18, 140, 8, 4);
  ctx.fill();
  yCursor += 58;

  // Body card
  ctx.font = "600 42px " + fontStack;
  const bodyLines = wrapCanvasLines(ctx, opts.slide.body, w - 210, 6);
  const bodyBoxH = Math.max(150, bodyLines.length * 64 + 68);
  ctx.fillStyle = theme.cardBg;
  drawRoundedRect(ctx, 78, yCursor, w - 156, bodyBoxH, 32);
  ctx.fill();

  ctx.fillStyle = theme.textSecondary;
  let bodyY = yCursor + 36;
  for (let i = 0; i < bodyLines.length; i++) {
    ctx.fillText(bodyLines[i], w / 2, bodyY);
    bodyY += 64;
  }

  // Footer: Brand handle + Swipe indicator
  ctx.direction = "ltr";
  const footerY = h - 98;
  ctx.fillStyle = theme.accent;
  ctx.font = "800 32px " + fontStack;
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText(opts.channelHandle || "@WamdaWai", 78, footerY);

  const swipeText =
    opts.index < opts.total - 1
      ? rtl
        ? "اسحب للتالي ←"
        : "Swipe →"
      : rtl
      ? "احفظ البوست وشاركه 🔖"
      : "Save & Share 🔖";
  ctx.fillStyle = theme.textPrimary;
  ctx.font = "800 30px " + fontStack;
  ctx.textAlign = "right";
  ctx.fillText(swipeText, w - 78, footerY);

  // Progress dots
  const dotSpacing = 22;
  const dotsStartX = w / 2 - ((opts.total - 1) * dotSpacing) / 2;
  for (let d = 0; d < opts.total; d++) {
    ctx.fillStyle = d === opts.index ? theme.accent : theme.accentSoft;
    ctx.beginPath();
    ctx.arc(dotsStartX + d * dotSpacing, footerY + 38, d === opts.index ? 7 : 5, 0, Math.PI * 2);
    ctx.fill();
  }

  return canvas.toDataURL("image/png");
}

export function renderThumbnailCoverToDataUrlV74(opts: {
  title: string;
  badge: string;
  icon: string;
  aspect: "16:9" | "9:16";
  themeId: V74ThemeId;
  channelHandle: string;
  photoImg?: HTMLImageElement | null;
}): string {
  const w = opts.aspect === "16:9" ? 1280 : 1080;
  const h = opts.aspect === "16:9" ? 720 : 1920;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  const theme = getV74Theme(opts.themeId);
  const rtl = isArabicText(opts.title + " " + opts.badge);
  const fontStack = "Cairo, Tajawal, 'Segoe UI', system-ui, sans-serif";

  drawAmbientBackground(ctx, w, h, theme);

  if (opts.photoImg) {
    // Draw uploaded portrait/photo cleanly with cover crop + dramatic dark vignette
    const img = opts.photoImg;
    if (opts.aspect === "16:9") {
      // Photo on left 45%, bold title on right 55%
      const boxW = Math.round(w * 0.46);
      const scale = Math.max(boxW / img.width, h / img.height);
      const dw = img.width * scale;
      const dh = img.height * scale;
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, boxW, h);
      ctx.clip();
      ctx.drawImage(img, (boxW - dw) / 2, (h - dh) / 2, dw, dh);
      ctx.restore();

      // Gradient fade into background
      const fade = ctx.createLinearGradient(boxW - 140, 0, boxW + 20, 0);
      fade.addColorStop(0, "rgba(9,13,26,0)");
      fade.addColorStop(1, theme.bgStart);
      ctx.fillStyle = fade;
      ctx.fillRect(boxW - 140, 0, 180, h);
    } else {
      // 9:16 Reels cover: full bleed photo with dark bottom/top scrim
      const scale = Math.max(w / img.width, h / img.height);
      const dw = img.width * scale;
      const dh = img.height * scale;
      ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);

      const scrim = ctx.createLinearGradient(0, 0, 0, h);
      scrim.addColorStop(0, "rgba(0,0,0,0.55)");
      scrim.addColorStop(0.45, "rgba(0,0,0,0.28)");
      scrim.addColorStop(1, "rgba(0,0,0,0.88)");
      ctx.fillStyle = scrim;
      ctx.fillRect(0, 0, w, h);
    }
  } else {
    // Bold focal icon medallion when no photo is uploaded
    const cx = opts.aspect === "16:9" ? w * 0.22 : w * 0.5;
    const cy = opts.aspect === "16:9" ? h * 0.5 : h * 0.34;
    const r = opts.aspect === "16:9" ? 135 : 155;
    ctx.fillStyle = theme.accentSoft;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = theme.accent;
    ctx.lineWidth = 6;
    ctx.stroke();

    ctx.font = (opts.aspect === "16:9" ? "130px" : "150px") + " 'Apple Color Emoji', 'Segoe UI Emoji', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(opts.icon || "🔥", cx, cy + 8);
  }

  // Badge Pill
  const badgeStr = (opts.badge || (rtl ? "سر مهم ⚡" : "MUST WATCH")).slice(0, 24);
  ctx.font = "900 " + (opts.aspect === "16:9" ? "34px " : "44px ") + fontStack;
  const badgeW = Math.min(w - 140, ctx.measureText(badgeStr).width + 64);
  const badgeH = opts.aspect === "16:9" ? 66 : 82;
  const textCenterX = opts.aspect === "16:9" ? w * 0.69 : w * 0.5;
  const badgeY = opts.aspect === "16:9" ? 120 : 1080;

  ctx.fillStyle = theme.accent;
  drawRoundedRect(ctx, textCenterX - badgeW / 2, badgeY, badgeW, badgeH, 20);
  ctx.fill();
  ctx.fillStyle = theme.badgeText;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(badgeStr, textCenterX, badgeY + badgeH / 2 + 2);

  // Huge High-CTR Title
  ctx.direction = rtl ? "rtl" : "ltr";
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  const titleSize = opts.aspect === "16:9" ? 84 : 104;
  ctx.font = "900 " + titleSize + "px " + fontStack;
  const maxTextW = opts.aspect === "16:9" ? w * 0.52 : w - 130;
  const lines = wrapCanvasLines(ctx, opts.title, maxTextW, 3);
  let ty = badgeY + badgeH + (opts.aspect === "16:9" ? 42 : 56);

  ctx.shadowColor = "rgba(0,0,0,0.85)";
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 8;

  for (let i = 0; i < lines.length; i++) {
    ctx.fillStyle = i === lines.length - 1 ? theme.accent : "#ffffff";
    ctx.fillText(lines[i], textCenterX, ty);
    ty += titleSize * 1.24;
  }

  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;

  // Channel brand watermark pill
  ctx.direction = "ltr";
  ctx.font = "800 32px " + fontStack;
  ctx.fillStyle = theme.textSecondary;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(opts.channelHandle || "@WamdaWai", textCenterX, h - 78);

  return canvas.toDataURL("image/png");
}

export function renderQuoteCardToDataUrlV74(opts: {
  category: string;
  quote: string;
  subtext: string;
  aspect: "1:1" | "4:5" | "9:16";
  themeId: V74ThemeId;
  channelHandle: string;
}): string {
  const w = 1080;
  const h = opts.aspect === "1:1" ? 1080 : opts.aspect === "4:5" ? 1350 : 1920;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  const theme = getV74Theme(opts.themeId);
  const rtl = isArabicText(opts.quote + " " + opts.category);
  const fontStack = "Cairo, Tajawal, 'Segoe UI', system-ui, sans-serif";

  drawAmbientBackground(ctx, w, h, theme);

  // Category Pill
  const catStr = (opts.category || (rtl ? "ومضة اليوم ✨" : "DAILY INSIGHT")).slice(0, 28);
  ctx.font = "900 30px " + fontStack;
  const catW = Math.min(540, ctx.measureText(catStr).width + 64);
  const topY = opts.aspect === "9:16" ? 310 : 120;
  ctx.fillStyle = theme.accentSoft;
  drawRoundedRect(ctx, w / 2 - catW / 2, topY, catW, 60, 30);
  ctx.fill();
  ctx.strokeStyle = theme.accent;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = theme.accent;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(catStr, w / 2, topY + 31);

  // Giant quotation mark
  ctx.fillStyle = theme.accent;
  ctx.font = "900 160px Georgia, serif";
  ctx.fillText("“", w / 2, topY + 185);

  // Main Quote
  ctx.direction = rtl ? "rtl" : "ltr";
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  ctx.fillStyle = theme.textPrimary;
  const qSize = opts.quote.length > 110 ? 52 : 64;
  ctx.font = "900 " + qSize + "px " + fontStack;
  const qLines = wrapCanvasLines(ctx, opts.quote, w - 180, 5);
  let qY = topY + 240;
  for (let i = 0; i < qLines.length; i++) {
    ctx.fillText(qLines[i], w / 2, qY);
    qY += qSize * 1.38;
  }

  // Accent bar
  ctx.fillStyle = theme.accent;
  drawRoundedRect(ctx, w / 2 - 55, qY + 24, 110, 7, 4);
  ctx.fill();

  // Optional Subtext
  if (opts.subtext && opts.subtext.trim()) {
    ctx.fillStyle = theme.textSecondary;
    ctx.font = "600 36px " + fontStack;
    const subLines = wrapCanvasLines(ctx, opts.subtext, w - 210, 3);
    let sY = qY + 62;
    for (let i = 0; i < subLines.length; i++) {
      ctx.fillText(subLines[i], w / 2, sY);
      sY += 54;
    }
  }

  // Brand footer
  ctx.direction = "ltr";
  const footY = h - (opts.aspect === "9:16" ? 180 : 95);
  ctx.fillStyle = theme.accent;
  ctx.font = "900 36px " + fontStack;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(opts.channelHandle || "@WamdaWai", w / 2, footY);

  return canvas.toDataURL("image/png");
}

// Convert DataURL (image/png) to raw Uint8Array for zero-dependency ZIP export
export function dataUrlToUint8ArrayV74(dataUrl: string): Uint8Array {
  const parts = dataUrl.split(",");
  const base64 = parts.length > 1 ? parts[1] : parts[0];
  const binary = window.atob(base64);
  const len = binary.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

// Pure ES5-safe CRC32 table for ZIP archive
let crcTableCache: Uint32Array | null = null;
function getCrcTable(): Uint32Array {
  if (crcTableCache) return crcTableCache;
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) !== 0 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c >>> 0;
  }
  crcTableCache = table;
  return table;
}

function crc32Bytes(data: Uint8Array): number {
  const table = getCrcTable();
  let crc = 0xffffffff;
  for (let i = 0; i < data.length; i++) {
    crc = table[(crc ^ data[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function encodeAsciiBytes(str: string): Uint8Array {
  const out = new Uint8Array(str.length);
  for (let i = 0; i < str.length; i++) {
    out[i] = str.charCodeAt(i) & 0x7f;
  }
  return out;
}

// Pure zero-dependency uncompressed ZIP (Store method 0) — works on all mobile browsers
export function buildStoredZipBlobV74(
  files: Array<{ name: string; data: Uint8Array }>
): Blob {
  const localParts: Uint8Array[] = [];
  const centralParts: Uint8Array[] = [];
  let offset = 0;

  for (let i = 0; i < files.length; i++) {
    const f = files[i];
    const nameBytes = encodeAsciiBytes(f.name);
    const crc = crc32Bytes(f.data);
    const size = f.data.length;

    // Local file header (30 bytes + name)
    const lh = new Uint8Array(30 + nameBytes.length);
    const lhv = new DataView(lh.buffer);
    lhv.setUint32(0, 0x04034b50, true);
    lhv.setUint16(4, 20, true);
    lhv.setUint16(6, 0, true);
    lhv.setUint16(8, 0, true); // Store (uncompressed)
    lhv.setUint16(10, 0, true);
    lhv.setUint16(12, 0, true);
    lhv.setUint32(14, crc, true);
    lhv.setUint32(18, size, true);
    lhv.setUint32(22, size, true);
    lhv.setUint16(26, nameBytes.length, true);
    lhv.setUint16(28, 0, true);
    lh.set(nameBytes, 30);

    localParts.push(lh);
    localParts.push(f.data);

    // Central directory header (46 bytes + name)
    const cd = new Uint8Array(46 + nameBytes.length);
    const cdv = new DataView(cd.buffer);
    cdv.setUint32(0, 0x02014b50, true);
    cdv.setUint16(4, 20, true);
    cdv.setUint16(6, 20, true);
    cdv.setUint16(8, 0, true);
    cdv.setUint16(10, 0, true);
    cdv.setUint16(12, 0, true);
    cdv.setUint16(14, 0, true);
    cdv.setUint32(16, crc, true);
    cdv.setUint32(20, size, true);
    cdv.setUint32(24, size, true);
    cdv.setUint16(28, nameBytes.length, true);
    cdv.setUint16(30, 0, true);
    cdv.setUint16(32, 0, true);
    cdv.setUint16(34, 0, true);
    cdv.setUint16(36, 0, true);
    cdv.setUint32(38, 0, true);
    cdv.setUint32(42, offset, true);
    cd.set(nameBytes, 46);

    centralParts.push(cd);
    offset += lh.length + size;
  }

  let centralSize = 0;
  for (let i = 0; i < centralParts.length; i++) {
    centralSize += centralParts[i].length;
  }

  // End of central directory record (22 bytes)
  const eocd = new Uint8Array(22);
  const eocdv = new DataView(eocd.buffer);
  eocdv.setUint32(0, 0x06054b50, true);
  eocdv.setUint16(4, 0, true);
  eocdv.setUint16(6, 0, true);
  eocdv.setUint16(8, files.length, true);
  eocdv.setUint16(10, files.length, true);
  eocdv.setUint32(12, centralSize, true);
  eocdv.setUint32(16, offset, true);
  eocdv.setUint16(20, 0, true);

  const blobParts: BlobPart[] = [];
  for (let i = 0; i < localParts.length; i++) blobParts.push(localParts[i] as unknown as BlobPart);
  for (let i = 0; i < centralParts.length; i++) blobParts.push(centralParts[i] as unknown as BlobPart);
  blobParts.push(eocd as unknown as BlobPart);

  return new Blob(blobParts, { type: "application/zip" });
}
