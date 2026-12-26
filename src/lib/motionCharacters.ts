// Shared Animated Motion-Graphics People & Photo Overlay Engine (V87 Pixar/Kurzgesagt Articulated Upgrade • ES5-safe)

export type CharacterType =
  | "none"
  | "presenter"
  | "business"
  | "femaleHost"
  | "student"
  | "duo"
  | "doctor"
  | "robot"
  | "storyteller"
  | "coach";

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
  { id: "robot", icon: "🤖", ar: "روبوت AI ذكي", en: "AI Robot Mascot" },
  { id: "business", icon: "👔", ar: "خبير بيزنس", en: "Business Pro" },
  { id: "femaleHost", icon: "👩‍🏫", ar: "مقدمة محتوى", en: "Female Host" },
  { id: "doctor", icon: "🩺", ar: "دكتور / خبير طبي", en: "Doctor / Medical" },
  { id: "storyteller", icon: "📜", ar: "حكواتي / أديب", en: "Storyteller" },
  { id: "coach", icon: "🏆", ar: "كوتش / محفز", en: "Pro Coach" },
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

function drawArticulatedArm(
  ctx: CanvasRenderingContext2D,
  shoulderX: number,
  shoulderY: number,
  upperAng: number,
  elbowBend: number,
  scale: number,
  outfit: string,
  skin: string
) {
  ctx.save();
  ctx.translate(shoulderX, shoulderY);
  ctx.rotate(upperAng);

  // Upper arm
  ctx.fillStyle = outfit;
  rr(ctx, -7.5 * scale, -4 * scale, 15 * scale, 26 * scale, 7.5 * scale);
  ctx.fill();

  // Forearm from elbow joint
  ctx.translate(0, 20 * scale);
  ctx.rotate(elbowBend);
  ctx.fillStyle = outfit;
  rr(ctx, -6.5 * scale, -3 * scale, 13 * scale, 23 * scale, 6.5 * scale);
  ctx.fill();

  // Hand with subtle highlight
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.arc(0, 22 * scale, 8 * scale, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// Pixar-Style Floating AI Robot Mascot (V87 Brand New Character)
function drawAiRobotMascot(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale: number,
  pose: CharacterPose,
  timeSec: number,
  accent: string,
  accent2: string,
  voiceEnergy?: number
) {
  ctx.save();
  const hover = Math.sin(timeSec * 3.6) * 7 * scale;
  const tilt = Math.sin(timeSec * 2.1) * 0.055;
  const energy =
    typeof voiceEnergy === "number"
      ? voiceEnergy
      : pose === "explaining" || pose === "pointing"
      ? 0.35 + 0.55 * Math.abs(Math.sin(timeSec * 9.5))
      : 0.12;

  ctx.translate(cx, cy + hover);
  ctx.rotate(tilt);

  // Hover thruster glow ring beneath robot
  const thrustGrad = ctx.createRadialGradient(0, 72 * scale, 4, 0, 72 * scale, 56 * scale);
  thrustGrad.addColorStop(0, `${accent}88`);
  thrustGrad.addColorStop(0.5, `${accent2}33`);
  thrustGrad.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = thrustGrad;
  ctx.beginPath();
  ctx.ellipse(0, 72 * scale, 52 * scale, 16 * scale, 0, 0, Math.PI * 2);
  ctx.fill();

  // Pulsing blue thruster flame
  const flameH = (16 + Math.sin(timeSec * 26) * 5) * scale;
  ctx.fillStyle = accent2;
  ctx.beginPath();
  ctx.moveTo(-12 * scale, 52 * scale);
  ctx.lineTo(12 * scale, 52 * scale);
  ctx.lineTo(0, 52 * scale + flameH);
  ctx.closePath();
  ctx.fill();

  // Floating sleek body (Pixar white-ceramic 3D gradient)
  const bodyGrad = ctx.createRadialGradient(-12 * scale, 10 * scale, 6 * scale, 0, 26 * scale, 46 * scale);
  bodyGrad.addColorStop(0, "#ffffff");
  bodyGrad.addColorStop(0.65, "#cbd5e1");
  bodyGrad.addColorStop(1, "#64748b");
  ctx.fillStyle = bodyGrad;
  rr(ctx, -30 * scale, 4 * scale, 60 * scale, 50 * scale, 24 * scale);
  ctx.fill();

  // Chest audio-reactive LED core
  const coreR = (10 + energy * 4.5) * scale;
  ctx.fillStyle = "#0f172a";
  ctx.beginPath();
  ctx.arc(0, 28 * scale, 14 * scale, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = accent;
  ctx.shadowColor = accent;
  ctx.shadowBlur = 14 * scale;
  ctx.beginPath();
  ctx.arc(0, 28 * scale, coreR, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;

  // Floating magnetic hands
  const rArmY = pose === "happy" ? -20 * scale : pose === "pointing" ? -8 * scale : 24 * scale + Math.sin(timeSec * 6) * 8 * scale;
  const lArmY = pose === "happy" ? -20 * scale : 26 * scale - Math.sin(timeSec * 5.2) * 6 * scale;
  ctx.fillStyle = "#e2e8f0";
  ctx.beginPath();
  ctx.ellipse(42 * scale, rArmY, 9 * scale, 14 * scale, -0.3, 0, Math.PI * 2);
  ctx.ellipse(-42 * scale, lArmY, 9 * scale, 14 * scale, 0.3, 0, Math.PI * 2);
  ctx.fill();

  // Head + Glowing Antenna
  ctx.save();
  ctx.translate(0, -30 * scale);
  ctx.rotate(Math.sin(timeSec * 4.2) * 0.05);

  // Antenna stem & glowing orb
  ctx.strokeStyle = "#94a3b8";
  ctx.lineWidth = 3.5 * scale;
  ctx.beginPath();
  ctx.moveTo(0, -28 * scale);
  ctx.lineTo(0, -44 * scale);
  ctx.stroke();
  ctx.fillStyle = accent2;
  ctx.shadowColor = accent2;
  ctx.shadowBlur = 12 * scale;
  ctx.beginPath();
  ctx.arc(0, -47 * scale, (5.5 + energy * 2) * scale, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;

  // Ceramic rounded head with 3D rim shading
  const headGrad = ctx.createRadialGradient(-10 * scale, -14 * scale, 5 * scale, 0, 0, 38 * scale);
  headGrad.addColorStop(0, "#ffffff");
  headGrad.addColorStop(0.7, "#e2e8f0");
  headGrad.addColorStop(1, "#64748b");
  ctx.fillStyle = headGrad;
  rr(ctx, -35 * scale, -28 * scale, 70 * scale, 54 * scale, 24 * scale);
  ctx.fill();

  // Glossy dark LED visor
  ctx.fillStyle = "#090d1a";
  rr(ctx, -27 * scale, -18 * scale, 54 * scale, 34 * scale, 14 * scale);
  ctx.fill();

  // Visor LED Eyes (expressive per pose)
  const blink = (timeSec % 3.2) > 3.06;
  ctx.fillStyle = pose === "stressed" ? "#fb7185" : accent2;
  ctx.strokeStyle = pose === "stressed" ? "#fb7185" : accent2;
  ctx.shadowColor = pose === "stressed" ? "#fb7185" : accent2;
  ctx.shadowBlur = 10 * scale;
  if (blink) {
    ctx.lineWidth = 3 * scale;
    ctx.beginPath();
    ctx.moveTo(-16 * scale, -4 * scale); ctx.lineTo(-6 * scale, -4 * scale);
    ctx.moveTo(6 * scale, -4 * scale); ctx.lineTo(16 * scale, -4 * scale);
    ctx.stroke();
  } else if (pose === "happy") {
    ctx.lineWidth = 3.5 * scale;
    ctx.beginPath();
    ctx.arc(-11 * scale, -2 * scale, 6 * scale, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(11 * scale, -2 * scale, 6 * scale, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.ellipse(-11 * scale, -4 * scale, 5 * scale, 7 * scale, 0, 0, Math.PI * 2);
    ctx.ellipse(11 * scale, -4 * scale, 5 * scale, 7 * scale, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Real Audio-Reactive LED Equalizer Mouth inside visor
  ctx.shadowBlur = 0;
  ctx.fillStyle = accent;
  const bars = 5;
  for (let b = 0; b < bars; b++) {
    const bw = 3.4 * scale;
    const bx = (-10 + b * 5) * scale;
    const wave = 0.4 + 0.6 * Math.abs(Math.sin(timeSec * 14 + b * 1.1));
    const bh = Math.max(2.5 * scale, energy * 10 * wave * scale);
    rr(ctx, bx - bw / 2, 9 * scale - bh / 2, bw, bh, 2 * scale);
    ctx.fill();
  }
  ctx.restore();

  ctx.restore();
}

type HumanVariant = "presenter" | "business" | "femaleHost" | "student" | "doctor" | "storyteller" | "coach";

function drawSinglePerson(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale: number,
  variant: HumanVariant,
  pose: CharacterPose,
  timeSec: number,
  accent: string,
  accent2: string,
  flipX: boolean,
  voiceEnergy?: number
) {
  ctx.save();
  // Real audio-driven energy drives mouth + subtle enthusiastic head bob!
  const hasRealEnergy = typeof voiceEnergy === "number" && voiceEnergy >= 0;
  const activeEnergy = hasRealEnergy
    ? voiceEnergy!
    : pose === "explaining" || pose === "pointing"
    ? 0.35 + 0.65 * Math.abs(Math.sin(timeSec * 10.5))
    : 0;

  const breathe = Math.sin(timeSec * 3.1) * 3.2 * scale;
  const headNod = Math.sin(timeSec * 4.4) * 0.042 + activeEnergy * 0.035;
  const blinkCycle = timeSec % 3.4;
  const isBlinking = blinkCycle > 3.24;
  const talkOpen =
    hasRealEnergy
      ? Math.min(1, activeEnergy * 1.15)
      : pose === "explaining" || pose === "pointing"
      ? 0.35 + 0.65 * Math.abs(Math.sin(timeSec * 10.5))
      : 0;

  ctx.translate(cx, cy + breathe);
  if (flipX) ctx.scale(-1, 1);

  // Soft floor / stage glow beneath character
  const glowGrad = ctx.createRadialGradient(0, 68 * scale, 4, 0, 68 * scale, 68 * scale);
  glowGrad.addColorStop(0, `${accent}55`);
  glowGrad.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = glowGrad;
  ctx.beginPath();
  ctx.ellipse(0, 68 * scale, 60 * scale, 16 * scale, 0, 0, Math.PI * 2);
  ctx.fill();

  // Outfit palette per character
  const skin =
    variant === "business" || variant === "storyteller"
      ? "#eab686"
      : variant === "femaleHost"
      ? "#f3c59f"
      : variant === "student" || variant === "coach"
      ? "#e5af80"
      : "#f0be93";
  const skinShadow = "#d69c6d";

  const outfit =
    variant === "business"
      ? "#1e293b"
      : variant === "femaleHost"
      ? "#4f46e5"
      : variant === "student"
      ? "#0ea5e9"
      : variant === "doctor"
      ? "#f8fafc"
      : variant === "storyteller"
      ? "#78350f"
      : variant === "coach"
      ? "#0f172a"
      : "#111827";

  const outfitAccent =
    variant === "business"
      ? accent2
      : variant === "femaleHost"
      ? "#f472b6"
      : variant === "student"
      ? "#facc15"
      : variant === "doctor"
      ? "#0ea5e9"
      : variant === "storyteller"
      ? "#f59e0b"
      : variant === "coach"
      ? "#22c55e"
      : accent;

  const hair = variant === "storyteller" ? "#334155" : variant === "business" ? "#1f2937" : "#0f172a";

  // 3D Cel-Shaded Torso / Shoulders with subtle rim highlight
  const torsoGrad = ctx.createLinearGradient(-40 * scale, 4 * scale, 40 * scale, 74 * scale);
  torsoGrad.addColorStop(0, outfit);
  torsoGrad.addColorStop(1, variant === "doctor" ? "#cbd5e1" : "#090d16");
  ctx.fillStyle = torsoGrad;
  rr(ctx, -40 * scale, 4 * scale, 80 * scale, 70 * scale, 26 * scale);
  ctx.fill();

  // Pixar rim-light edge along top-left shoulder
  ctx.strokeStyle = `${accent}66`;
  ctx.lineWidth = 2.2 * scale;
  rr(ctx, -39 * scale, 5 * scale, 78 * scale, 68 * scale, 25 * scale);
  ctx.stroke();

  // Character-specific outfit details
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
  } else if (variant === "doctor") {
    // Scrubs V-neck + Stethoscope
    ctx.fillStyle = "#0284c7";
    ctx.beginPath();
    ctx.moveTo(-14 * scale, 4 * scale);
    ctx.lineTo(14 * scale, 4 * scale);
    ctx.lineTo(0, 32 * scale);
    ctx.closePath();
    ctx.fill();
    // Stethoscope tube
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 3.2 * scale;
    ctx.beginPath();
    ctx.arc(0, 12 * scale, 20 * scale, 0.1 * Math.PI, 0.9 * Math.PI);
    ctx.stroke();
    ctx.fillStyle = "#94a3b8";
    ctx.beginPath();
    ctx.arc(20 * scale, 26 * scale, 5.5 * scale, 0, Math.PI * 2);
    ctx.fill();
    // Medical cross badge
    ctx.fillStyle = "#ef4444";
    ctx.fillRect(-26 * scale, 22 * scale, 10 * scale, 3 * scale);
    ctx.fillRect(-22.5 * scale, 18.5 * scale, 3 * scale, 10 * scale);
  } else if (variant === "storyteller") {
    // Classic warm vest & gold pocket button
    ctx.fillStyle = "#fef3c7";
    ctx.beginPath();
    ctx.moveTo(-14 * scale, 4 * scale);
    ctx.lineTo(14 * scale, 4 * scale);
    ctx.lineTo(0, 36 * scale);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = outfitAccent;
    ctx.beginPath();
    ctx.arc(0, 44 * scale, 3.5 * scale, 0, Math.PI * 2);
    ctx.arc(0, 56 * scale, 3.5 * scale, 0, Math.PI * 2);
    ctx.fill();
  } else if (variant === "coach") {
    // Athletic neon zip & shoulder stripes
    ctx.strokeStyle = outfitAccent;
    ctx.lineWidth = 4.5 * scale;
    ctx.beginPath();
    ctx.moveTo(0, 8 * scale);
    ctx.lineTo(0, 70 * scale);
    ctx.stroke();
    ctx.fillStyle = outfitAccent;
    rr(ctx, -34 * scale, 14 * scale, 14 * scale, 6 * scale, 3 * scale);
    ctx.fill();
    rr(ctx, 20 * scale, 14 * scale, 14 * scale, 6 * scale, 3 * scale);
    ctx.fill();
  } else if (variant === "presenter") {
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
    ctx.fillStyle = "#312e81";
    ctx.beginPath();
    ctx.ellipse(0, 14 * scale, 34 * scale, 22 * scale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = outfitAccent;
    ctx.beginPath();
    ctx.arc(0, 26 * scale, 4 * scale, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = outfitAccent;
    rr(ctx, -18 * scale, 8 * scale, 36 * scale, 12 * scale, 6 * scale);
    ctx.fill();
  }

  // 2-Bone Articulated Arms (Upper Arm + Elbow Bend + Forearm + Hand)
  const gestureBoost = activeEnergy * 0.25;
  const rightUpper =
    pose === "happy"
      ? -1.25 + Math.sin(timeSec * 8) * 0.22
      : pose === "pointing"
      ? -1.05 + Math.sin(timeSec * 5) * 0.1
      : pose === "stressed"
      ? -0.85 + Math.sin(timeSec * 12) * 0.08
      : pose === "thinking"
      ? -0.55
      : -0.35 + Math.sin(timeSec * 6.5) * (0.24 + gestureBoost);
  const rightElbow =
    pose === "thinking"
      ? -1.15
      : pose === "pointing"
      ? -0.35
      : -0.45 - Math.abs(Math.sin(timeSec * 6.5)) * 0.35;

  const leftUpper =
    pose === "happy"
      ? 1.25 - Math.sin(timeSec * 8) * 0.22
      : pose === "stressed"
      ? 0.85 - Math.sin(timeSec * 12) * 0.08
      : 0.25 - Math.sin(timeSec * 5) * 0.12;
  const leftElbow = pose === "happy" ? 0.35 : 0.4;

  drawArticulatedArm(ctx, 34 * scale, 18 * scale, rightUpper, rightElbow, scale, outfit, skin);
  drawArticulatedArm(ctx, -34 * scale, 18 * scale, leftUpper, leftElbow, scale, outfit, skin);

  // Neck + chin drop shadow
  ctx.fillStyle = skinShadow;
  rr(ctx, -10 * scale, -14 * scale, 20 * scale, 22 * scale, 6 * scale);
  ctx.fill();

  // Head Group
  ctx.save();
  ctx.translate(0, -34 * scale);
  ctx.rotate(headNod);

  if (variant === "femaleHost") {
    ctx.fillStyle = "#312e81";
    ctx.beginPath();
    ctx.arc(0, 0, 34 * scale, 0, Math.PI * 2);
    ctx.fill();
  }

  // Pixar 3D Radial Shaded Face
  const faceGrad = ctx.createRadialGradient(-8 * scale, -8 * scale, 4 * scale, 0, 0, 29 * scale);
  faceGrad.addColorStop(0, skin);
  faceGrad.addColorStop(0.82, skin);
  faceGrad.addColorStop(1, skinShadow);
  ctx.fillStyle = faceGrad;
  ctx.beginPath();
  ctx.arc(0, 0, 27 * scale, 0, Math.PI * 2);
  ctx.fill();

  // Subtle warm Pixar cheek blush
  ctx.fillStyle = "rgba(244,114,182,0.2)";
  ctx.beginPath();
  ctx.ellipse(-15 * scale, 6 * scale, 5.5 * scale, 3 * scale, 0, 0, Math.PI * 2);
  ctx.ellipse(15 * scale, 6 * scale, 5.5 * scale, 3 * scale, 0, 0, Math.PI * 2);
  ctx.fill();

  // Hair for male characters + specular highlight
  if (variant !== "femaleHost") {
    ctx.fillStyle = hair;
    ctx.beginPath();
    ctx.arc(0, -6 * scale, 27.5 * scale, Math.PI * 1.05, Math.PI * 1.95);
    ctx.lineTo(24 * scale, -14 * scale);
    ctx.quadraticCurveTo(0, -24 * scale, -24 * scale, -12 * scale);
    ctx.closePath();
    ctx.fill();
    // Hair shine arc
    ctx.strokeStyle = "rgba(255,255,255,0.22)";
    ctx.lineWidth = 2.2 * scale;
    ctx.beginPath();
    ctx.arc(-5 * scale, -12 * scale, 14 * scale, Math.PI * 1.2, Math.PI * 1.7);
    ctx.stroke();
  }

  // Classic neat beard for storyteller
  if (variant === "storyteller") {
    ctx.fillStyle = hair;
    ctx.beginPath();
    ctx.arc(0, 6 * scale, 23 * scale, 0.12 * Math.PI, 0.88 * Math.PI);
    ctx.quadraticCurveTo(0, 22 * scale, -21 * scale, 14 * scale);
    ctx.closePath();
    ctx.fill();
  }

  // Expressive Eyes with Saccade Glance Tracking
  const glanceX = Math.sin(timeSec * 1.4) * 1.4 * scale;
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
  } else if (pose === "happy") {
    // Joyful Pixar crescent eyes
    ctx.lineWidth = 2.8 * scale;
    ctx.strokeStyle = "#0f172a";
    ctx.beginPath();
    ctx.arc(-10 * scale, -1 * scale, 4.5 * scale, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(10 * scale, -1 * scale, 4.5 * scale, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
  } else {
    // White sclera + dark tracking pupils + twin specular catchlights
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.ellipse(-10 * scale, -3 * scale, 5.2 * scale, 5.6 * scale, 0, 0, Math.PI * 2);
    ctx.ellipse(10 * scale, -3 * scale, 5.2 * scale, 5.6 * scale, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#0f172a";
    ctx.beginPath();
    ctx.arc(-10 * scale + glanceX, -3 * scale, 3.3 * scale, 0, Math.PI * 2);
    ctx.arc(10 * scale + glanceX, -3 * scale, 3.3 * scale, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(-11.2 * scale + glanceX, -4.5 * scale, 1.3 * scale, 0, Math.PI * 2);
    ctx.arc(8.8 * scale + glanceX, -4.5 * scale, 1.3 * scale, 0, Math.PI * 2);
    ctx.fill();
  }

  // Glasses for student, doctor & storyteller
  if (variant === "student" || variant === "storyteller") {
    ctx.strokeStyle = variant === "storyteller" ? "#f59e0b" : "#1e293b";
    ctx.lineWidth = 2.2 * scale;
    rr(ctx, -18 * scale, -10 * scale, 15 * scale, 12 * scale, variant === "storyteller" ? 7 * scale : 4 * scale);
    ctx.stroke();
    rr(ctx, 3 * scale, -10 * scale, 15 * scale, 12 * scale, variant === "storyteller" ? 7 * scale : 4 * scale);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-3 * scale, -4 * scale);
    ctx.lineTo(3 * scale, -4 * scale);
    ctx.stroke();
  }

  // Expressive Eyebrows
  ctx.strokeStyle = "#1e293b";
  ctx.lineWidth = 2.5 * scale;
  ctx.beginPath();
  const browLift = activeEnergy * 2.2 * scale;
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
    ctx.moveTo(-15 * scale, -12 * scale - browLift);
    ctx.lineTo(-6 * scale, -13.5 * scale - browLift);
    ctx.moveTo(6 * scale, -13.5 * scale - browLift);
    ctx.lineTo(15 * scale, -12 * scale - browLift);
  }
  ctx.stroke();

  // Upgraded Real-Audio Lip-Sync Mouth (with upper teeth & tongue!)
  ctx.strokeStyle = "#7c2d12";
  ctx.fillStyle = "#7c2d12";
  ctx.lineWidth = 2.6 * scale;
  if (pose === "stressed" && talkOpen < 0.2) {
    ctx.beginPath();
    ctx.arc(0, 14 * scale, 7 * scale, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
  } else if (pose === "thinking" && talkOpen < 0.2) {
    ctx.beginPath();
    ctx.moveTo(-6 * scale, 11 * scale);
    ctx.lineTo(7 * scale, 9 * scale);
    ctx.stroke();
  } else if (pose === "happy" && talkOpen < 0.25) {
    ctx.beginPath();
    ctx.arc(0, 7 * scale, 9 * scale, 0.1 * Math.PI, 0.9 * Math.PI);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(-6 * scale, 7.5 * scale, 12 * scale, 2.5 * scale);
  } else {
    const mh = Math.max(2.2, talkOpen * 9.5) * scale;
    const mw = (6.8 + talkOpen * 2.4) * scale;
    ctx.beginPath();
    ctx.ellipse(0, 10 * scale, mw, mh, 0, 0, Math.PI * 2);
    ctx.fill();
    if (talkOpen > 0.28) {
      // Upper teeth
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(-mw * 0.65, 10 * scale - mh * 0.72, mw * 1.3, mh * 0.38);
      // Warm tongue curve
      ctx.fillStyle = "#fb7185";
      ctx.beginPath();
      ctx.ellipse(0, 10 * scale + mh * 0.45, mw * 0.55, mh * 0.32, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.restore(); // end Head

  // Floating Animated Emotion Props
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
  } else if (activeEnergy > 0.35) {
    // Subtle animated audio-speech wave arcs near mouth when speaking!
    ctx.strokeStyle = `${accent}99`;
    ctx.lineWidth = 2.2 * scale;
    const r1 = (10 + Math.sin(timeSec * 14) * 3) * scale;
    ctx.beginPath();
    ctx.arc(34 * scale, -26 * scale, r1, -0.5, 0.5);
    ctx.stroke();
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
  if (type === "robot") {
    drawAiRobotMascot(ctx, x, y, scale, pose, timeSec, accent, accent2, voiceEnergy);
    return;
  }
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

    ctx.beginPath();
    ctx.arc(cx, cy, r * (1.1 * pulse), 0, Math.PI * 2);
    ctx.strokeStyle = `${accent2}99`;
    ctx.lineWidth = 4;
    ctx.stroke();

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
