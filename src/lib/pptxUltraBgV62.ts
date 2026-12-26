// ============================================================================
// WAMDA STUDIO V62 — 4K LUXURY PROCEDURAL BACKGROUNDS + RASTERIZER +
// NATIVE POWERPOINT OOXML SLIDE TRANSITIONS INJECTOR
// Zero npm dependencies in package.json • 100% ES5-Safe TypeScript
// ============================================================================

export type DeckThemeKey =
  | "royalEngraved"
  | "pharaonicPapyrus"
  | "cyberUltra4k"
  | "executiveNavy"
  | "emeraldMarble"
  | "warmEditorial";

export type SlideTransitionStyle = "autoMix" | "fade" | "push" | "wipe" | "zoom";

export type SlideArtStyle = "engraved4k" | "ultra4k" | "map4k";

export type DeckTheme = {
  ar: string;
  bg: string;
  bg2: string;
  card: string;
  accent: string;
  accent2: string;
  text: string;
  sub: string;
  isDark: boolean;
  cssPreviewBg: string;
};

export const DECK_THEMES: Record<DeckThemeKey, DeckTheme> = {
  royalEngraved: {
    ar: "🏛️ محفور ذهبي 4K",
    bg: "0A0C16",
    bg2: "1A1526",
    card: "161A2E",
    accent: "F59E0B",
    accent2: "EAB308",
    text: "FFFFFF",
    sub: "D6D3D1",
    isDark: true,
    cssPreviewBg:
      "radial-gradient(circle at 18% 20%, rgba(245,158,11,0.22), transparent 52%), radial-gradient(circle at 85% 80%, rgba(168,85,247,0.18), transparent 48%), linear-gradient(135deg, #0A0C16 0%, #171324 55%, #0B0E1A 100%)",
  },
  pharaonicPapyrus: {
    ar: "🏺 بردي محفور فاخر",
    bg: "F7EFE1",
    bg2: "EADAC0",
    card: "FFFBF2",
    accent: "B45309",
    accent2: "0F766E",
    text: "1C1917",
    sub: "57534E",
    isDark: false,
    cssPreviewBg:
      "radial-gradient(circle at 80% 18%, rgba(180,83,9,0.16), transparent 50%), linear-gradient(135deg, #F8F0E3 0%, #EBD9BC 100%)",
  },
  cyberUltra4k: {
    ar: "🌌 فور كي نيون ألترا",
    bg: "050816",
    bg2: "0F172A",
    card: "0F1936",
    accent: "38BDF8",
    accent2: "C084FC",
    text: "F8FAFC",
    sub: "BAE6FD",
    isDark: true,
    cssPreviewBg:
      "radial-gradient(circle at 20% 20%, rgba(56,189,248,0.24), transparent 48%), radial-gradient(circle at 82% 78%, rgba(192,132,252,0.22), transparent 50%), linear-gradient(135deg, #050816 0%, #0F172A 100%)",
  },
  executiveNavy: {
    ar: "💼 أزرق تنفيذي",
    bg: "081426",
    bg2: "13294B",
    card: "112340",
    accent: "38BDF8",
    accent2: "2DD4BF",
    text: "F8FAFC",
    sub: "94A3B8",
    isDark: true,
    cssPreviewBg:
      "radial-gradient(circle at 85% 15%, rgba(45,212,191,0.18), transparent 45%), linear-gradient(135deg, #081426 0%, #13294B 100%)",
  },
  emeraldMarble: {
    ar: "🌿 رخام زمردي محفور",
    bg: "051D17",
    bg2: "0B352B",
    card: "0C2F26",
    accent: "10B981",
    accent2: "FACC15",
    text: "FFFFFF",
    sub: "A7F3D0",
    isDark: true,
    cssPreviewBg:
      "radial-gradient(circle at 15% 85%, rgba(250,204,21,0.14), transparent 45%), radial-gradient(circle at 82% 20%, rgba(16,185,129,0.24), transparent 52%), linear-gradient(135deg, #051D17 0%, #0B352B 100%)",
  },
  warmEditorial: {
    ar: "📜 تحريري دافئ",
    bg: "FDFBF7",
    bg2: "F3ECE1",
    card: "FFFFFF",
    accent: "9A3412",
    accent2: "1E3A8A",
    text: "1E293B",
    sub: "475569",
    isDark: false,
    cssPreviewBg:
      "radial-gradient(circle at 15% 15%, rgba(154,52,18,0.1), transparent 45%), linear-gradient(135deg, #FDFBF7 0%, #F2E9DB 100%)",
  },
};

const bgCache: Record<string, string> = {};

/**
 * Generates an ultra-crisp 1920x1080 procedural luxury background (engraved guilloché,
 * marble veins, cosmic 4K rim lighting, corner filigree) cached per theme + variant.
 */
export function renderLuxurySlideBgDataUrl(
  themeKey: DeckThemeKey,
  isCover: boolean
): string {
  const cacheKey = `${themeKey}_${isCover ? "cover" : "inner"}`;
  if (bgCache[cacheKey]) return bgCache[cacheKey];

  const th = DECK_THEMES[themeKey] || DECK_THEMES.royalEngraved;
  const W = 1920;
  const H = 1080;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  // 1. Rich multi-stop base gradient
  const baseGrad = ctx.createLinearGradient(0, 0, W, H);
  baseGrad.addColorStop(0, `#${th.bg}`);
  baseGrad.addColorStop(0.55, `#${th.bg2}`);
  baseGrad.addColorStop(1, `#${th.bg}`);
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, W, H);

  // 2. Volumetric ambient glow orbs
  const g1 = ctx.createRadialGradient(W * 0.16, H * 0.18, 40, W * 0.16, H * 0.18, W * 0.55);
  g1.addColorStop(0, `#${th.accent}${th.isDark ? "33" : "22"}`);
  g1.addColorStop(1, `#${th.bg}00`);
  ctx.fillStyle = g1;
  ctx.fillRect(0, 0, W, H);

  const g2 = ctx.createRadialGradient(W * 0.85, H * 0.82, 40, W * 0.85, H * 0.82, W * 0.5);
  g2.addColorStop(0, `#${th.accent2}${th.isDark ? "2B" : "1A"}`);
  g2.addColorStop(1, `#${th.bg}00`);
  ctx.fillStyle = g2;
  ctx.fillRect(0, 0, W, H);

  // 3. Theme-specific engraved / architectural 4K details
  ctx.save();
  if (themeKey === "royalEngraved" || themeKey === "pharaonicPapyrus") {
    // Engraved concentric guilloché rings & fine carved geometry
    const cx = isCover ? W * 0.5 : W * 0.14;
    const cy = isCover ? H * 0.5 : H * 0.82;
    ctx.strokeStyle = `#${th.accent}`;
    for (let r = 140; r <= 780; r += 65) {
      ctx.globalAlpha = th.isDark ? 0.08 : 0.1;
      ctx.lineWidth = r % 130 === 0 ? 2.2 : 1;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    // Engraved diagonal hatch lines in top corner
    ctx.globalAlpha = th.isDark ? 0.05 : 0.07;
    ctx.lineWidth = 1.2;
    for (let d = -H; d < W; d += 44) {
      ctx.beginPath();
      ctx.moveTo(d, 0);
      ctx.lineTo(d + 240, 240);
      ctx.stroke();
    }
    // Ornate double-engraved border frame
    ctx.globalAlpha = th.isDark ? 0.32 : 0.4;
    ctx.lineWidth = 2.5;
    ctx.strokeRect(32, 32, W - 64, H - 64);
    ctx.globalAlpha = th.isDark ? 0.16 : 0.22;
    ctx.lineWidth = 1;
    ctx.strokeRect(46, 46, W - 92, H - 92);

    // Carved corner diamond medallions
    const corners = [
      [32, 32],
      [W - 32, 32],
      [32, H - 32],
      [W - 32, H - 32],
    ];
    ctx.globalAlpha = 0.65;
    ctx.fillStyle = `#${th.accent}`;
    for (let c = 0; c < corners.length; c++) {
      const [px, py] = corners[c];
      ctx.beginPath();
      ctx.moveTo(px, py - 12);
      ctx.lineTo(px + 12, py);
      ctx.lineTo(px, py + 12);
      ctx.lineTo(px - 12, py);
      ctx.closePath();
      ctx.fill();
    }
  } else if (themeKey === "cyberUltra4k") {
    // 4K Perspective horizon grid + luminous scan rings
    ctx.strokeStyle = `#${th.accent}`;
    ctx.globalAlpha = 0.08;
    ctx.lineWidth = 1.2;
    for (let x = 0; x <= W; x += 80) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
      ctx.stroke();
    }
    for (let y = 0; y <= H; y += 80) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }
    // Diagonal neon light streaks
    ctx.strokeStyle = `#${th.accent2}`;
    ctx.globalAlpha = 0.14;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, H * 0.25);
    ctx.lineTo(W * 0.45, 0);
    ctx.moveTo(W * 0.6, H);
    ctx.lineTo(W, H * 0.62);
    ctx.stroke();
  } else if (themeKey === "emeraldMarble") {
    // Golden marble veins across deep emerald
    ctx.strokeStyle = `#${th.accent2}`;
    ctx.lineCap = "round";
    for (let v = 0; v < 5; v++) {
      ctx.globalAlpha = 0.08 + v * 0.015;
      ctx.lineWidth = v % 2 === 0 ? 2.4 : 1.1;
      ctx.beginPath();
      let vx = 0;
      let vy = 120 + v * 210;
      ctx.moveTo(vx, vy);
      for (let s = 1; s <= 8; s++) {
        vx = (W / 8) * s;
        vy += Math.sin(s * 1.4 + v * 2.1) * 85;
        ctx.lineTo(vx, vy);
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 0.25;
    ctx.strokeStyle = `#${th.accent}`;
    ctx.lineWidth = 2;
    ctx.strokeRect(28, 28, W - 56, H - 56);
  } else {
    // Executive Navy & Warm Editorial precision dot matrix + diagonal glass beams
    ctx.fillStyle = `#${th.accent}`;
    ctx.globalAlpha = th.isDark ? 0.1 : 0.12;
    for (let gx = 80; gx < W; gx += 120) {
      for (let gy = 80; gy < H; gy += 120) {
        ctx.beginPath();
        ctx.arc(gx, gy, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.fillStyle = `#${th.accent2}`;
    ctx.globalAlpha = th.isDark ? 0.06 : 0.05;
    ctx.beginPath();
    ctx.moveTo(W * 0.72, 0);
    ctx.lineTo(W, 0);
    ctx.lineTo(W, H);
    ctx.lineTo(W * 0.56, H);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // 4. Subtle vignette for executive cinema contrast
  if (th.isDark) {
    const vig = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, W * 0.72);
    vig.addColorStop(0, "rgba(0,0,0,0)");
    vig.addColorStop(1, "rgba(0,0,0,0.42)");
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, W, H);
  }

  const out = canvas.toDataURL("image/jpeg", 0.91);
  bgCache[cacheKey] = out;
  return out;
}

/**
 * Converts any image dataUrl (including SVG or WebP) into a clean 1280x720 JPEG dataUrl
 * so Microsoft PowerPoint, WPS Office, and Google Slides render it 100% reliably.
 */
export function rasterizeImageForPptx(
  dataUrl: string,
  targetW = 1280,
  targetH = 720
): Promise<string | null> {
  return new Promise((resolve) => {
    if (!dataUrl || typeof document === "undefined") {
      resolve(null);
      return;
    }
    const img = new Image();
    img.onload = () => {
      try {
        const c = document.createElement("canvas");
        c.width = targetW;
        c.height = targetH;
        const ctx = c.getContext("2d");
        if (!ctx) {
          resolve(dataUrl);
          return;
        }
        ctx.fillStyle = "#0b1020";
        ctx.fillRect(0, 0, targetW, targetH);
        const scale = Math.max(targetW / (img.naturalWidth || targetW), targetH / (img.naturalHeight || targetH));
        const dw = (img.naturalWidth || targetW) * scale;
        const dh = (img.naturalHeight || targetH) * scale;
        ctx.drawImage(img, (targetW - dw) / 2, (targetH - dh) / 2, dw, dh);
        resolve(c.toDataURL("image/jpeg", 0.92));
      } catch {
        resolve(dataUrl.indexOf("image/svg") === -1 ? dataUrl : null);
      }
    };
    img.onerror = () => resolve(dataUrl.indexOf("image/svg") === -1 ? dataUrl : null);
    img.src = dataUrl;
  });
}

type JsZipStatic = {
  loadAsync: (data: ArrayBuffer) => Promise<{
    files: Record<string, { async: (type: "string") => Promise<string> }>;
    file: (name: string, content: string) => void;
    generateAsync: (opts: { type: "blob"; mimeType: string }) => Promise<Blob>;
  }>;
};

function loadJsZipBrowser(): Promise<JsZipStatic | null> {
  return new Promise((resolve) => {
    const w = window as unknown as { JSZip?: JsZipStatic };
    if (w.JSZip) {
      resolve(w.JSZip);
      return;
    }
    const sc = document.createElement("script");
    sc.src = "https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js";
    sc.async = true;
    sc.onload = () => resolve(w.JSZip || null);
    sc.onerror = () => resolve(null);
    document.head.appendChild(sc);
  });
}

function getOoxmlTransitionTag(style: SlideTransitionStyle, slideIndex: number): string {
  const mix: Array<"fade" | "push" | "wipe" | "zoom"> = ["fade", "push", "wipe", "zoom"];
  const chosen = style === "autoMix" ? mix[slideIndex % mix.length] : style;
  if (chosen === "push") {
    return '<p:transition spd="med" advClick="1"><p:push dir="l"/></p:transition>';
  }
  if (chosen === "wipe") {
    return '<p:transition spd="med" advClick="1"><p:wipe dir="l"/></p:transition>';
  }
  if (chosen === "zoom") {
    return '<p:transition spd="med" advClick="1"><p:zoom dir="in"/></p:transition>';
  }
  return '<p:transition spd="med" advClick="1"><p:fade thruBlk="0"/></p:transition>';
}

/**
 * Injects real native Microsoft PowerPoint OOXML slide transitions (<p:transition>)
 * into every ppt/slides/slideN.xml inside the generated .pptx archive.
 */
export async function injectPptxTransitionsV62(
  rawArrayBuffer: ArrayBuffer,
  transitionStyle: SlideTransitionStyle
): Promise<Blob> {
  const fallbackBlob = new Blob([rawArrayBuffer], {
    type: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  });
  try {
    const JSZip = await loadJsZipBrowser();
    if (!JSZip) return fallbackBlob;
    const zip = await JSZip.loadAsync(rawArrayBuffer);
    const fileNames = Object.keys(zip.files);
    for (let i = 0; i < fileNames.length; i++) {
      const fn = fileNames[i];
      const match = /^ppt\/slides\/slide(\d+)\.xml$/i.exec(fn);
      if (!match) continue;
      const slideNum = parseInt(match[1], 10) || 1;
      const xml = await zip.files[fn].async("string");
      if (xml.indexOf("<p:transition") !== -1) continue;
      const transXml = getOoxmlTransitionTag(transitionStyle, slideNum - 1);
      const patched = xml.replace("</p:sld>", `${transXml}</p:sld>`);
      zip.file(fn, patched);
    }
    return await zip.generateAsync({
      type: "blob",
      mimeType: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    });
  } catch {
    return fallbackBlob;
  }
}
