// Shared Animated Motion-Graphics People & Photo Overlay Engine (ES5-safe)

export type CharacterType =
  | "none"
  | "presenter"
  | "business"
  | "femaleHost"
  | "student"
  | "duo";

export type CharacterPose =
  | "explaining"
  | "happy"
  | "thinking"
  | "stressed"
  | "pointing";

export type PhotoDisplayMode = "sideCard" | "bgCinema" | "pipCircle";

export const CHARACTER_OPTIONS: {
  id: CharacterType;
  icon: string;
  ar: string;
  en: string;
}[] = [
  { id: "presenter", icon: "🧑‍💻", ar: "مقدم يوتيوب", en: "YouTuber Host" },
  { id: "business", icon: "👔", ar: "خبير بيزنس", en: "Business Pro" },
  { id: "femaleHost", icon: "👩‍🏫", ar: "مقدمة محتوى", en: "Female Host" },
  { id: "student", icon: "🎓", ar: "شاب / متعلم", en: "Learner" },
  { id: "duo", icon: "👥", ar: "شخصان معاً", en: "Two People" },
  { id: "none", icon: "🚫", ar: "بدون شخصية", en: "No Character" },
];

export const POSE_OPTIONS: {
  id: CharacterPose;
  icon: string;
  ar: string;
  en: string;
}[] = [
  { id: "explaining", icon: "🗣️", ar: "يشرح ويتكلم", en: "Explaining" },
  { id: "pointing", icon: "👆", ar: "يشير للشاشة", en: "Pointing" },
  { id: "happy", icon: "🎉", ar: "سعيد / نجاح", en: "Celebrating" },
  { id: "thinking", icon: "💡", ar: "يفكر / فكرة", en: "Thinking" },
  { id: "stressed", icon: "😰", ar: "متوتر / مشكلة", en: "Stressed" },
];

export const PHOTO_MODE_OPTIONS: {
  id: PhotoDisplayMode;
  icon: string;
  ar: string;
  en: string;
}[] = [
  { id: "sideCard", icon: "🖼️", ar: "بطاقة جانبية", en: "Side Card" },
  { id: "bgCinema", icon: "🎬", ar: "خلفية سينمائية", en: "Cinema BG" },
  { id: "pipCircle", icon: "⭕", ar: "دائرة مقدم PiP", en: "PiP Circle" },
];

function rr(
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

function drawSinglePerson(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale: number,
  variant: "presenter" | "business" | "femaleHost" | "student",
  pose: CharacterPose,
  timeSec: number,
  accent: string,
  accent2: string,
  flipX: boolean,
  voiceEnergy?: number
) {
  ctx.save();
  const breathe = Math.sin(timeSec * 3.1) * 3.5 * scale;
  const headNod = Math.sin(timeSec * 4.4) * 0.045;
  const blinkCycle = timeSec % 3.4;
  const isBlinking = blinkCycle > 3.24;
  const talkOpen =
    pose === "explaining" || pose === "pointing"
      ? 0.35 + 0.65 * Math.abs(Math.sin(timeSec * 10.5))
      : 0;

  ctx.translate(cx, cy + breathe);
  if (flipX) ctx.scale(-1, 1);

  // Soft floor / stage glow beneath character
  const glowGrad = ctx.createRadialGradient(0, 68 * scale, 4, 0, 68 * scale, 64 * scale);
  glowGrad.addColorStop(0, `${accent}44`);
  glowGrad.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = glowGrad;
  ctx.beginPath();
  ctx.ellipse(0, 68 * scale, 58 * scale, 16 * scale, 0, 0, Math.PI * 2);
  ctx.fill();

  // Outfit palette per character
  const skin =
    variant === "business"
      ? "#eab686"
      : variant === "femaleHost"
      ? "#f3c59f"
      : variant === "student"
      ? "#e5af80"
      : "#f0be93";
  const outfit =
    variant === "business"
      ? "#1e293b"
      : variant === "femaleHost"
      ? "#4f46e5"
      : variant === "student"
      ? "#0ea5e9"
      : "#111827";
  const outfitAccent =
    variant === "business"
      ? accent2
      : variant === "femaleHost"
      ? "#f472b6"
      : variant === "student"
      ? "#facc15"
      : accent;
  const hair = variant === "business" ? "#1f2937" : "#0f172a";

  // Torso / Shoulders
  ctx.fillStyle = outfit;
  rr(ctx, -40 * scale, 4 * scale, 80 * scale, 70 * scale, 26 * scale);
  ctx.fill();

  // Shirt / Lapel / Tie details
  if (variant === "business") {
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.moveTo(-14 * scale, 4 * scale);
    ctx.lineTo(14 * scale, 4 * scale);
    ctx.lineTo(0, 38 * scale);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = outfitAccent;
    ctx.beginPath();
    ctx.moveTo(-5 * scale, 10 * scale);
    ctx.lineTo(5 * scale, 10 * scale);
    ctx.lineTo(7 * scale, 46 * scale);
    ctx.lineTo(0, 56 * scale);
    ctx.lineTo(-7 * scale, 46 * scale);
    ctx.closePath();
    ctx.fill();
  } else if (variant === "presenter") {
    // Hoodie center stripe + lapel mic
    ctx.strokeStyle = outfitAccent;
    ctx.lineWidth = 4 * scale;
    ctx.beginPath();
    ctx.moveTo(0, 12 * scale);
    ctx.lineTo(0, 68 * scale);
    ctx.stroke();
    ctx.fillStyle = "#ef4444";
    ctx.beginPath();
    ctx.arc(14 * scale, 24 * scale, 4.5 * scale, 0, Math.PI * 2);
    ctx.fill();
  } else if (variant === "femaleHost") {
    // Scarf / Hijab drape over shoulders
    ctx.fillStyle = "#312e81";
    ctx.beginPath();
    ctx.ellipse(0, 14 * scale, 34 * scale, 22 * scale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = outfitAccent;
    ctx.beginPath();
    ctx.arc(0, 26 * scale, 4 * scale, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Student hoodie collar
    ctx.fillStyle = outfitAccent;
    rr(ctx, -18 * scale, 8 * scale, 36 * scale, 12 * scale, 6 * scale);
    ctx.fill();
  }

  // Animated Left & Right Arms
  const waveAngle =
    pose === "happy"
      ? -1.15 + Math.sin(timeSec * 8) * 0.25
      : pose === "pointing"
      ? -0.95 + Math.sin(timeSec * 5) * 0.12
      : pose === "stressed"
      ? -0.8 + Math.sin(timeSec * 12) * 0.08
      : pose === "thinking"
      ? -0.45
      : -0.35 + Math.sin(timeSec * 6.5) * 0.28;

  // Right arm (gesturing)
  ctx.save();
  ctx.translate(34 * scale, 18 * scale);
  ctx.rotate(waveAngle);
  ctx.fillStyle = outfit;
  rr(ctx, -8 * scale, 0, 16 * scale, 42 * scale, 8 * scale);
  ctx.fill();
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.arc(0, 44 * scale, 9 * scale, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Left arm
  ctx.save();
  ctx.translate(-34 * scale, 18 * scale);
  const leftAng =
    pose === "happy"
      ? 1.15 - Math.sin(timeSec * 8) * 0.25
      : pose === "stressed"
      ? 0.8 - Math.sin(timeSec * 12) * 0.08
      : 0.22 - Math.sin(timeSec * 5) * 0.1;
  ctx.rotate(leftAng);
  ctx.fillStyle = outfit;
  rr(ctx, -8 * scale, 0, 16 * scale, 40 * scale, 8 * scale);
  ctx.fill();
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.arc(0, 42 * scale, 8.5 * scale, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Neck
  ctx.fillStyle = skin;
  rr(ctx, -10 * scale, -14 * scale, 20 * scale, 22 * scale, 6 * scale);
  ctx.fill();

  // Head Group
  ctx.save();
  ctx.translate(0, -34 * scale);
  ctx.rotate(headNod);

  // Hijab outer wrap for femaleHost
  if (variant === "femaleHost") {
    ctx.fillStyle = "#312e81";
    ctx.beginPath();
    ctx.arc(0, 0, 34 * scale, 0, Math.PI * 2);
    ctx.fill();
  }

  // Face circle
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.arc(0, 0, 27 * scale, 0, Math.PI * 2);
  ctx.fill();

  // Hair for male characters
  if (variant !== "femaleHost") {
    ctx.fillStyle = hair;
    ctx.beginPath();
    ctx.arc(0, -6 * scale, 27.5 * scale, Math.PI * 1.05, Math.PI * 1.95);
    ctx.lineTo(24 * scale, -14 * scale);
    ctx.quadraticCurveTo(0, -24 * scale, -24 * scale, -12 * scale);
    ctx.closePath();
    ctx.fill();
  }

  // Eyes (animated blinking)
  ctx.fillStyle = "#0f172a";
  if (isBlinking) {
    ctx.lineWidth = 2.6 * scale;
    ctx.strokeStyle = "#0f172a";
    ctx.beginPath();
    ctx.moveTo(-14 * scale, -3 * scale);
    ctx.lineTo(-6 * scale, -3 * scale);
    ctx.moveTo(6 * scale, -3 * scale);
    ctx.lineTo(14 * scale, -3 * scale);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(-10 * scale, -3 * scale, 3.6 * scale, 0, Math.PI * 2);
    ctx.arc(10 * scale, -3 * scale, 3.6 * scale, 0, Math.PI * 2);
    ctx.fill();
    // Eye highlights
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(-11 * scale, -4.5 * scale, 1.3 * scale, 0, Math.PI * 2);
    ctx.arc(9 * scale, -4.5 * scale, 1.3 * scale, 0, Math.PI * 2);
    ctx.fill();
  }

  // Glasses for student
  if (variant === "student") {
    ctx.strokeStyle = "#1e293b";
    ctx.lineWidth = 2.2 * scale;
    rr(ctx, -18 * scale, -10 * scale, 15 * scale, 12 * scale, 4 * scale);
    ctx.stroke();
    rr(ctx, 3 * scale, -10 * scale, 15 * scale, 12 * scale, 4 * scale);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-3 * scale, -4 * scale);
    ctx.lineTo(3 * scale, -4 * scale);
    ctx.stroke();
  }

  // Eyebrows per emotion
  ctx.strokeStyle = "#1e293b";
  ctx.lineWidth = 2.5 * scale;
  ctx.beginPath();
  if (pose === "stressed") {
    ctx.moveTo(-15 * scale, -10 * scale);
    ctx.lineTo(-6 * scale, -13 * scale);
    ctx.moveTo(6 * scale, -13 * scale);
    ctx.lineTo(15 * scale, -10 * scale);
  } else if (pose === "thinking") {
    ctx.moveTo(-15 * scale, -12 * scale);
    ctx.lineTo(-6 * scale, -12 * scale);
    ctx.moveTo(6 * scale, -15 * scale);
    ctx.lineTo(15 * scale, -11 * scale);
  } else {
    ctx.moveTo(-15 * scale, -12 * scale);
    ctx.lineTo(-6 * scale, -13 * scale);
    ctx.moveTo(6 * scale, -13 * scale);
    ctx.lineTo(15 * scale, -12 * scale);
  }
  ctx.stroke();

  // Mouth (animated speaking / happy / stressed / thinking)
  ctx.strokeStyle = "#7c2d12";
  ctx.fillStyle = "#7c2d12";
  ctx.lineWidth = 2.6 * scale;
  if (pose === "stressed") {
    ctx.beginPath();
    ctx.arc(0, 14 * scale, 7 * scale, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
  } else if (pose === "thinking") {
    ctx.beginPath();
    ctx.moveTo(-6 * scale, 11 * scale);
    ctx.lineTo(7 * scale, 9 * scale);
    ctx.stroke();
  } else if (pose === "happy") {
    ctx.beginPath();
    ctx.arc(0, 7 * scale, 9 * scale, 0.1 * Math.PI, 0.9 * Math.PI);
    ctx.fill();
  } else {
    const mh = Math.max(2.5, talkOpen * 8.5) * scale;
    ctx.beginPath();
    ctx.ellipse(0, 10 * scale, 7.5 * scale, mh, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore(); // end Head

  // Floating Emotion Props (Idea Bulb / Sparkles / Stress Drop)
  if (pose === "thinking") {
    const bob = Math.sin(timeSec * 4) * 5 * scale;
    ctx.font = `${Math.round(28 * scale)}px sans-serif`;
    ctx.textAlign = "center";
    ctx.fillText("💡", 36 * scale, -54 * scale + bob);
  } else if (pose === "happy") {
    const bob = Math.sin(timeSec * 6) * 6 * scale;
    ctx.font = `${Math.round(26 * scale)}px sans-serif`;
    ctx.textAlign = "center";
    ctx.fillText("✨", -44 * scale, -48 * scale + bob);
    ctx.fillText("🎉", 44 * scale, -52 * scale - bob);
  } else if (pose === "stressed") {
    const bob = Math.sin(timeSec * 9) * 4 * scale;
    ctx.font = `${Math.round(24 * scale)}px sans-serif`;
    ctx.textAlign = "center";
    ctx.fillText("⚡", 38 * scale, -54 * scale + bob);
  }

  ctx.restore();
}

export function drawAnimatedCharacter(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  type: CharacterType,
  pose: CharacterPose,
  timeSec: number,
  accent: string,
  accent2: string,
  voiceEnergy?: number
) {
  if (type === "none") return;
  const scale = size / 160;
  if (type === "duo") {
    drawSinglePerson(ctx, x - 44 * scale, y + 6 * scale, scale * 0.82, "presenter", pose, timeSec, accent, accent2, false, voiceEnergy);
    drawSinglePerson(ctx, x + 44 * scale, y + 6 * scale, scale * 0.82, "femaleHost", pose === "stressed" ? "thinking" : "happy", timeSec + 0.7, accent2, accent, true, typeof voiceEnergy === "number" ? voiceEnergy * 0.45 : undefined);
    return;
  }
  drawSinglePerson(ctx, x, y, scale, type, pose, timeSec, accent, accent2, false, voiceEnergy);
}

// Cover-crop helper for sharp Ken Burns photo rendering
export function drawImageCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
  zoom: number
) {
  if (!img || !img.complete || img.naturalWidth === 0) return;
  const ir = img.naturalWidth / img.naturalHeight;
  const tr = w / h;
  let dw = w * zoom;
  let dh = h * zoom;
  if (ir > tr) {
    dw = dh * ir;
  } else {
    dh = dw / ir;
  }
  const dx = x + (w - dw) / 2;
  const dy = y + (h - dh) / 2;
  ctx.drawImage(img, dx, dy, dw, dh);
}

export function drawPhotoOverlay(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | null | undefined,
  W: number,
  H: number,
  mode: PhotoDisplayMode,
  localP: number,
  enterP: number,
  exitP: number,
  accent: string,
  accent2: string,
  isWide: boolean,
  isRtl: boolean,
  globalSec: number
) {
  if (!img || !img.complete || img.naturalWidth === 0) return;

  if (mode === "bgCinema") {
    ctx.save();
    ctx.globalAlpha = 0.42 * enterP * exitP;
    const zoom = 1.02 + localP * 0.1;
    drawImageCover(ctx, img, 0, 0, W, H, zoom);
    ctx.restore();

    // Cinematic readability veil
    const veil = ctx.createLinearGradient(0, 0, 0, H);
    veil.addColorStop(0, "rgba(4,7,18,0.58)");
    veil.addColorStop(0.5, "rgba(4,7,18,0.44)");
    veil.addColorStop(1, "rgba(4,7,18,0.78)");
    ctx.fillStyle = veil;
    ctx.fillRect(0, 0, W, H);
    return;
  }

  if (mode === "sideCard") {
    const padX = Math.round(W * 0.05);
    const cardW = isWide ? Math.round(W * 0.31) : Math.round(W * 0.44);
    const cardH = isWide ? Math.round(H * 0.5) : Math.round(H * 0.24);
    const cx = isRtl ? padX : W - padX - cardW;
    const cy = isWide ? Math.round(H * 0.27) : Math.round(H * 0.56);

    ctx.save();
    ctx.globalAlpha = enterP * exitP;
    ctx.shadowColor = "rgba(0,0,0,0.55)";
    ctx.shadowBlur = 28;
    ctx.shadowOffsetY = 12;

    rr(ctx, cx, cy, cardW, cardH, 24);
    ctx.fillStyle = "#0b1120";
    ctx.fill();
    ctx.shadowColor = "transparent";

    ctx.save();
    rr(ctx, cx, cy, cardW, cardH, 24);
    ctx.clip();
    drawImageCover(ctx, img, cx, cy, cardW, cardH, 1.03 + localP * 0.09);
    ctx.restore();

    rr(ctx, cx, cy, cardW, cardH, 24);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 3.5;
    ctx.stroke();
    ctx.restore();
    return;
  }

  if (mode === "pipCircle") {
    const r = Math.round(Math.min(W, H) * (isWide ? 0.105 : 0.11));
    const cx = isRtl ? Math.round(W * 0.055) + r : W - Math.round(W * 0.055) - r;
    const cy = Math.round(H * (isWide ? 0.72 : 0.76));
    const pulse = 1 + Math.sin(globalSec * 7.5) * 0.05;

    ctx.save();
    ctx.globalAlpha = enterP * exitP;

    // Animated sound-pulse outer ring
    ctx.beginPath();
    ctx.arc(cx, cy, r * (1.1 * pulse), 0, Math.PI * 2);
    ctx.strokeStyle = `${accent2}99`;
    ctx.lineWidth = 4;
    ctx.stroke();

    // Clipped circular portrait
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.clip();
    drawImageCover(ctx, img, cx - r, cy - r, r * 2, r * 2, 1.05);
    ctx.restore();

    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 4.5;
    ctx.stroke();
    ctx.restore();
  }
}
