// V69: MONTAGE PRO MASTER SUITE (1-Tap Studio Templates + Hollywood Color Wash + Animated Viral Stickers + Retention Bar)
// Pure Canvas2D • 60fps • ES5-Safe TypeScript • ZERO MUSIC

import type { CameraMotionKey, MontageVfxKey } from "./montageProFxV64";

export type MontageLutKeyV69 =
  | "natural"
  | "tealOrange"
  | "warmGolden"
  | "cyberNeon"
  | "noirCinema"
  | "viralCrisp"
  | "daheehWarm"
  | "emeraldQuran"
  | "arcticBlue"
  | "sunsetDrama"
  | "luxuryMatte"
  | "velvetRose";

export interface MontageLutPresetV69 {
  key: MontageLutKeyV69;
  badge: string;
  ar: string;
  en: string;
  brightness: number;
  contrast: number;
  saturation: number;
  vignette: number;
}

export const MONTAGE_LUT_PRESETS_V69: MontageLutPresetV69[] = [
  { key: "natural", badge: "🎞️", ar: "طبيعي متوازن", en: "Natural", brightness: 100, contrast: 104, saturation: 108, vignette: 20 },
  { key: "tealOrange", badge: "🎬", ar: "تيل وأورانج هوليوود", en: "Teal & Orange", brightness: 102, contrast: 118, saturation: 122, vignette: 38 },
  { key: "warmGolden", badge: "🌅", ar: "ساعة ذهبية دافئة", en: "Golden Hour", brightness: 106, contrast: 112, saturation: 118, vignette: 30 },
  { key: "cyberNeon", badge: "⚡", ar: "سايبر نيون مستقبلي", en: "Cyber Neon", brightness: 104, contrast: 124, saturation: 145, vignette: 42 },
  { key: "noirCinema", badge: "🖤", ar: "أبيض وأسود سينما", en: "Cinema Noir", brightness: 102, contrast: 132, saturation: 0, vignette: 52 },
  { key: "viralCrisp", badge: "💎", ar: "وضوح 4K فيرال", en: "4K Viral Crisp", brightness: 106, contrast: 120, saturation: 128, vignette: 24 },
  { key: "daheehWarm", badge: "🧠", ar: "تلوين الدحيح والوعي", en: "Daheeh Warm", brightness: 105, contrast: 118, saturation: 126, vignette: 32 },
  { key: "emeraldQuran", badge: "🌙", ar: "زمردي ذهبي قرآني", en: "Emerald Gold", brightness: 98, contrast: 116, saturation: 118, vignette: 42 },
  { key: "arcticBlue", badge: "❄️", ar: "أزرق جليدي حاد", en: "Arctic Crisp", brightness: 103, contrast: 122, saturation: 112, vignette: 34 },
  { key: "sunsetDrama", badge: "🔥", ar: "غروب درامي ناري", en: "Sunset Drama", brightness: 102, contrast: 124, saturation: 136, vignette: 38 },
  { key: "luxuryMatte", badge: "👑", ar: "مات فخم Editorial", en: "Luxury Matte", brightness: 96, contrast: 110, saturation: 92, vignette: 46 },
  { key: "velvetRose", badge: "🌹", ar: "مخملي سينمائي", en: "Velvet Cinema", brightness: 101, contrast: 116, saturation: 120, vignette: 36 },
];

export type MontageStickerKeyV69 =
  | "none"
  | "watchEnd"
  | "proTip"
  | "new2026"
  | "subscribe"
  | "topSecret"
  | "breakingNews"
  | "offer50"
  | "arrowTarget"
  | "verified"
  | "mindBlown"
  | "whatsappCta"
  | "quranVerse"
  | "part2";

export const MONTAGE_STICKER_OPTIONS_V69: Array<{
  key: MontageStickerKeyV69;
  badge: string;
  ar: string;
  en: string;
  bg1: string;
  bg2: string;
}> = [
  { key: "none", badge: "🚫", ar: "بدون ملصق", en: "No Sticker", bg1: "#334155", bg2: "#1e293b" },
  { key: "watchEnd", badge: "🔥", ar: "شاهد للنهاية", en: "WATCH TILL END", bg1: "#f97316", bg2: "#dc2626" },
  { key: "proTip", badge: "⚡", ar: "سر احترافي", en: "PRO SECRET", bg1: "#eab308", bg2: "#ea580c" },
  { key: "new2026", badge: "✨", ar: "حصري 2026", en: "NEW 2026", bg1: "#06b6d4", bg2: "#2563eb" },
  { key: "subscribe", badge: "🔔", ar: "تابع للمزيد", en: "FOLLOW FOR MORE", bg1: "#10b981", bg2: "#047857" },
  { key: "topSecret", badge: "🚨", ar: "معلومة صادمة", en: "SHOCKING FACT", bg1: "#e11d48", bg2: "#7c3aed" },
  { key: "breakingNews", badge: "🔴", ar: "عاجل ومهم جداً", en: "BREAKING NEWS", bg1: "#dc2626", bg2: "#7f1d1d" },
  { key: "offer50", badge: "🏷️", ar: "عرض محدود 50%", en: "50% LIMITED", bg1: "#ea580c", bg2: "#b91c1c" },
  { key: "arrowTarget", badge: "🎯", ar: "ركّز هنا كويس", en: "LOOK HERE", bg1: "#f59e0b", bg2: "#b45309" },
  { key: "verified", badge: "✅", ar: "موثّق 100%", en: "VERIFIED PRO", bg1: "#0284c7", bg2: "#1d4ed8" },
  { key: "mindBlown", badge: "🤯", ar: "هتصدمك النتيجة", en: "MIND BLOWN", bg1: "#9333ea", bg2: "#db2777" },
  { key: "whatsappCta", badge: "💬", ar: "اطلب الآن واتساب", en: "ORDER WHATSAPP", bg1: "#16a34a", bg2: "#15803d" },
  { key: "quranVerse", badge: "🌙", ar: "تأمّل في المعنى", en: "REFLECT", bg1: "#047857", bg2: "#064e3b" },
  { key: "part2", badge: "🔥", ar: "الجزء الثاني قريباً", en: "PART 2 SOON", bg1: "#7c3aed", bg2: "#4f46e5" },
];

export interface MontageStudioTemplateV69 {
  id: string;
  badge: string;
  ar: string;
  en: string;
  descAr: string;
  descEn: string;
  lutWash: MontageLutKeyV69;
  vfx: MontageVfxKey;
  cameraMotion: CameraMotionKey;
  transitionOut: "cut" | "dissolve" | "zoom" | "whip" | "flash" | "lightLeak";
  cinemaBars: boolean;
  sticker: MontageStickerKeyV69;
  retentionBar: boolean;
  brightness: number;
  contrast: number;
  saturation: number;
  vignette: number;
}

export const MONTAGE_PRO_TEMPLATES_V69: MontageStudioTemplateV69[] = [
  {
    id: "reelsViral",
    badge: "🔥",
    ar: "رييلز فيرال سريع",
    en: "Viral Reels Fast-Cut",
    descAr: "وضوح 4K + زووم حماسي + شريط تقدم + ملصق شاهد للنهاية",
    descEn: "4K Crisp + Punch Zoom + Retention Bar + Watch Till End",
    lutWash: "viralCrisp",
    vfx: "none",
    cameraMotion: "zoomPunch",
    transitionOut: "whip",
    cinemaBars: false,
    sticker: "watchEnd",
    retentionBar: true,
    brightness: 106,
    contrast: 120,
    saturation: 128,
    vignette: 22,
  },
  {
    id: "hollywoodDoc",
    badge: "🎬",
    ar: "وثائقي هوليوود",
    en: "Hollywood Documentary",
    descAr: "أشرطة سينما + تيل وأورانج + إضاءة دافئة + زووم ناعم",
    descEn: "2.39:1 Bars + Teal & Orange + Light Leaks + Smooth Zoom",
    lutWash: "tealOrange",
    vfx: "lightLeaks",
    cameraMotion: "zoomIn",
    transitionOut: "dissolve",
    cinemaBars: true,
    sticker: "none",
    retentionBar: true,
    brightness: 102,
    contrast: 118,
    saturation: 120,
    vignette: 38,
  },
  {
    id: "techCyber",
    badge: "⚡",
    ar: "تك وذكاء اصطناعي",
    en: "Tech & AI Futuristic",
    descAr: "ألوان نيون + إطار متوهج + انتقال فلاش + ملصق حصري",
    descEn: "Cyber Neon + Pulse Border + Flash Cut + New 2026 Badge",
    lutWash: "cyberNeon",
    vfx: "pulseBorder",
    cameraMotion: "zoomOutPunch",
    transitionOut: "flash",
    cinemaBars: false,
    sticker: "new2026",
    retentionBar: true,
    brightness: 104,
    contrast: 124,
    saturation: 142,
    vignette: 40,
  },
  {
    id: "noirStory",
    badge: "🖤",
    ar: "قصة درامية سينما",
    en: "Cinema Noir Story",
    descAr: "أبيض وأسود + حبيبات 35mm + أشرطة سينما + حركة هادئة",
    descEn: "Monochrome + 35mm Film Grain + Cinema Bars + Slow Pan",
    lutWash: "noirCinema",
    vfx: "filmGrain",
    cameraMotion: "panRight",
    transitionOut: "dissolve",
    cinemaBars: true,
    sticker: "topSecret",
    retentionBar: false,
    brightness: 102,
    contrast: 132,
    saturation: 0,
    vignette: 52,
  },
  {
    id: "daheehViral",
    badge: "🧠",
    ar: "ستايل الدحيح والوعي",
    en: "Daheeh Viral Explainer",
    descAr: "تلوين دافئ + زووم خاطف + توهج عدسة + شارة معلومة صادمة",
    descEn: "Warm Grade + Zoom Punch + Lens Flare + Mind Blown",
    lutWash: "daheehWarm",
    vfx: "lensFlare",
    cameraMotion: "zoomPunch",
    transitionOut: "whip",
    cinemaBars: false,
    sticker: "mindBlown",
    retentionBar: true,
    brightness: 105,
    contrast: 118,
    saturation: 126,
    vignette: 30,
  },
  {
    id: "salesFire",
    badge: "💰",
    ar: "إعلان مبيعات ناري",
    en: "High-Converting Ad",
    descAr: "غروب ناري + شرر نار متصاعد + شارة عرض 50% + انتقال فلاش",
    descEn: "Sunset Fire + Embers + 50% Offer Badge + Flash Cut",
    lutWash: "sunsetDrama",
    vfx: "fireEmbers",
    cameraMotion: "zoomPunch",
    transitionOut: "flash",
    cinemaBars: false,
    sticker: "offer50",
    retentionBar: true,
    brightness: 104,
    contrast: 124,
    saturation: 136,
    vignette: 34,
  },
  {
    id: "quranGold",
    badge: "🌙",
    ar: "قرآني وروحاني فخم",
    en: "Spiritual Emerald Gold",
    descAr: "زمردي ذهبي + نجوم ومجرة + زووم ناعم + شارة تأمّل",
    descEn: "Emerald Gold + Galaxy Stars + Smooth Zoom + Reflect",
    lutWash: "emeraldQuran",
    vfx: "starfield",
    cameraMotion: "zoomIn",
    transitionOut: "dissolve",
    cinemaBars: true,
    sticker: "quranVerse",
    retentionBar: false,
    brightness: 98,
    contrast: 116,
    saturation: 118,
    vignette: 42,
  },
  {
    id: "cyberGlitch",
    badge: "🌈",
    ar: "سايبر جليتش وسرعة",
    en: "Cyber RGB Speed",
    descAr: "تشويش RGB + مطر نيون + ألوان جليدية + حركة سريعة",
    descEn: "RGB Split + Arctic Crisp + Punch Out + Whip Cut",
    lutWash: "arcticBlue",
    vfx: "rgbSplit",
    cameraMotion: "zoomOutPunch",
    transitionOut: "whip",
    cinemaBars: false,
    sticker: "breakingNews",
    retentionBar: true,
    brightness: 103,
    contrast: 124,
    saturation: 120,
    vignette: 36,
  },
];

function roundRectPathV69(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

export function drawLutColorWashV69(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  lut: MontageLutKeyV69
) {
  if (lut === "natural" || lut === "noirCinema" || lut === "viralCrisp") return;
  ctx.save();
  if (lut === "tealOrange") {
    const g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, "rgba(14, 165, 233, 0.14)");
    g.addColorStop(0.55, "rgba(0, 0, 0, 0)");
    g.addColorStop(1, "rgba(249, 115, 22, 0.18)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  } else if (lut === "warmGolden") {
    const g = ctx.createRadialGradient(W * 0.25, H * 0.15, 20, W * 0.5, H * 0.5, Math.max(W, H) * 0.8);
    g.addColorStop(0, "rgba(251, 191, 36, 0.2)");
    g.addColorStop(1, "rgba(180, 83, 9, 0.08)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  } else if (lut === "cyberNeon") {
    const g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, "rgba(168, 85, 247, 0.18)");
    g.addColorStop(1, "rgba(6, 182, 212, 0.18)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  } else if (lut === "daheehWarm") {
    const g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, "rgba(250, 204, 21, 0.14)");
    g.addColorStop(1, "rgba(15, 23, 42, 0.2)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  } else if (lut === "emeraldQuran") {
    const g = ctx.createRadialGradient(W * 0.5, H * 0.25, 20, W * 0.5, H * 0.5, Math.max(W, H) * 0.85);
    g.addColorStop(0, "rgba(253, 224, 71, 0.16)");
    g.addColorStop(1, "rgba(4, 120, 87, 0.24)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  } else if (lut === "arcticBlue") {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "rgba(56, 189, 248, 0.18)");
    g.addColorStop(1, "rgba(30, 58, 138, 0.16)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  } else if (lut === "sunsetDrama") {
    const g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, "rgba(249, 115, 22, 0.2)");
    g.addColorStop(1, "rgba(190, 18, 60, 0.18)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  } else if (lut === "luxuryMatte") {
    ctx.fillStyle = "rgba(18, 18, 24, 0.18)";
    ctx.fillRect(0, 0, W, H);
  } else if (lut === "velvetRose") {
    const g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, "rgba(219, 39, 119, 0.16)");
    g.addColorStop(1, "rgba(88, 28, 135, 0.18)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }
  ctx.restore();
}

export function drawAnimatedViralStickerV69(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  globalSec: number,
  sticker: MontageStickerKeyV69,
  isEn: boolean
) {
  if (sticker === "none") return;
  const opt = MONTAGE_STICKER_OPTIONS_V69.find((o) => o.key === sticker);
  if (!opt) return;

  const text = `${opt.badge} ${isEn ? opt.en : opt.ar}`;
  const isWide = W >= H;
  const pulse = 1 + Math.sin(globalSec * 5.2) * 0.035;
  const tilt = Math.sin(globalSec * 2.4) * 0.035;

  ctx.save();
  const fontSize = Math.round(Math.min(W, H) * (isWide ? 0.036 : 0.04));
  ctx.font = `900 ${fontSize}px "Cairo", "Inter", sans-serif`;
  const tw = ctx.measureText(text).width;
  const pw = tw + Math.round(fontSize * 1.4);
  const ph = Math.round(fontSize * 1.85);
  const cx = isWide ? W - pw / 2 - 44 : W / 2;
  const cy = isWide ? 66 : Math.round(H * 0.095);

  ctx.translate(cx, cy);
  ctx.rotate(tilt);
  ctx.scale(pulse, pulse);

  ctx.shadowColor = "rgba(0, 0, 0, 0.55)";
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 6;

  const grad = ctx.createLinearGradient(-pw / 2, -ph / 2, pw / 2, ph / 2);
  grad.addColorStop(0, opt.bg1);
  grad.addColorStop(1, opt.bg2);
  ctx.fillStyle = grad;
  roundRectPathV69(ctx, -pw / 2, -ph / 2, pw, ph, ph / 2);
  ctx.fill();

  ctx.strokeStyle = "rgba(255, 255, 255, 0.72)";
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.shadowColor = "transparent";
  ctx.fillStyle = "#ffffff";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.direction = isEn ? "ltr" : "rtl";
  ctx.fillText(text, 0, 2);

  ctx.restore();
}

export function drawMontageProgressBarV69(
  ctx: CanvasRenderingContext2D,
  W: number,
  progress: number
) {
  const p = Math.max(0, Math.min(1, progress));
  ctx.save();
  ctx.fillStyle = "rgba(255, 255, 255, 0.16)";
  ctx.fillRect(0, 0, W, 8);
  const g = ctx.createLinearGradient(0, 0, W * Math.max(0.05, p), 0);
  g.addColorStop(0, "#00f08b");
  g.addColorStop(0.5, "#38bdf8");
  g.addColorStop(1, "#fbbf24");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W * p, 8);
  ctx.restore();
}
