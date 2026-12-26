// V87: ANIMATION EMPIRE PRO ENGINE
// World-Class 2D/2.5D Cinema Animation Engine (Pixar 3D Cel-Glow, Kurzgesagt Cosmos,
// Anime Speed-Lines, Ted-Ed Paper Cutout, Comic Pop-Art, Al-Daheeh Documentary, Cyber Neon)
// + 8 Living Animated 2.5D Story Worlds + Dynamic Speech Bubbles + Cartoon Iris/Slash Transitions
// + Spring Character Entrance Physics + 8 One-Tap Viral Animation Presets
// 100% Pure Canvas2D • ES5-Safe TypeScript • ZERO MUSIC

import type { CharacterType } from "./motionCharacters";

export type AnimArtStyleV87 =
  | "pixar_3d"
  | "kurzgesagt"
  | "anime_cel"
  | "ted_paper"
  | "comic_pop"
  | "daheeh_doc"
  | "cyber_neon"
  | "classic_clean";

export type AnimWorldBgV87 =
  | "auto"
  | "podcast_studio"
  | "space_cosmos"
  | "city_night"
  | "nature_sky"
  | "futuristic_lab"
  | "cozy_library"
  | "smart_stage";

export type AnimTransitionV87 =
  | "iris_circle"
  | "comic_slash"
  | "curtain_wipe"
  | "zoom_blur";

export interface AnimEmpireConfigV87 {
  artStyle: AnimArtStyleV87;
  worldBg: AnimWorldBgV87;
  transition: AnimTransitionV87;
  speechBubbles: boolean;
  actionSpeedLines: boolean;
  volumetricLighting: boolean;
  cinemaLetterbox: boolean;
  springEntrance: boolean;
  whiteboardHost: CharacterType;
}

export const DEFAULT_ANIM_EMPIRE_V87: AnimEmpireConfigV87 = {
  artStyle: "pixar_3d",
  worldBg: "auto",
  transition: "iris_circle",
  speechBubbles: true,
  actionSpeedLines: true,
  volumetricLighting: true,
  cinemaLetterbox: false,
  springEntrance: true,
  whiteboardHost: "none",
};

export interface AnimStyleMetaV87 {
  id: AnimArtStyleV87;
  icon: string;
  ar: string;
  en: string;
  badge: string;
}

export const ANIM_ART_STYLES_V87: AnimStyleMetaV87[] = [
  { id: "pixar_3d", icon: "🎬", ar: "بيكسار 3D سينمائي", en: "Pixar 3D Glow", badge: "PRO" },
  { id: "kurzgesagt", icon: "🪐", ar: "كورتزغيزاغت", en: "Kurzgesagt Flat", badge: "VIRAL" },
  { id: "anime_cel", icon: "⚡", ar: "أنمي سينمائي", en: "Anime Cel", badge: "ACTION" },
  { id: "ted_paper", icon: "✂️", ar: "تيد-إد ورق 2.5D", en: "Ted-Ed Paper", badge: "EDU" },
  { id: "comic_pop", icon: "💥", ar: "كوميكس بوب آرت", en: "Comic Pop-Art", badge: "FUN" },
  { id: "daheeh_doc", icon: "🎙️", ar: "الدحيح / وثائقي", en: "Vox / Daheeh", badge: "TOP" },
  { id: "cyber_neon", icon: "🤖", ar: "سايبر نيون 3D", en: "Cyber Neon", badge: "TECH" },
  { id: "classic_clean", icon: "✨", ar: "نظيف كلاسيكي", en: "Clean Classic", badge: "LITE" },
];

export interface AnimWorldMetaV87 {
  id: AnimWorldBgV87;
  icon: string;
  ar: string;
  en: string;
}

export const ANIM_WORLD_BGS_V87: AnimWorldMetaV87[] = [
  { id: "auto", icon: "🎨", ar: "تلقائي ذكي", en: "Smart Auto" },
  { id: "podcast_studio", icon: "🎙️", ar: "استوديو بودكاست", en: "Podcast Studio" },
  { id: "space_cosmos", icon: "🌌", ar: "فضاء وكواكب", en: "Space Cosmos" },
  { id: "city_night", icon: "🌆", ar: "مدينة ليلية", en: "Night City" },
  { id: "nature_sky", icon: "⛰️", ar: "جبال وسحاب", en: "Nature Sky" },
  { id: "futuristic_lab", icon: "🚀", ar: "مختبر مستقبلي", en: "Sci-Fi Lab" },
  { id: "cozy_library", icon: "📚", ar: "مكتبة ومكتب", en: "Cozy Library" },
  { id: "smart_stage", icon: "🎭", ar: "مسرح عالمي", en: "TED Stage" },
];

export const ANIM_TRANSITIONS_V87: Array<{
  id: AnimTransitionV87;
  icon: string;
  ar: string;
  en: string;
}> = [
  { id: "iris_circle", icon: "⭕", ar: "عدسة كرتون Iris", en: "Cartoon Iris" },
  { id: "comic_slash", icon: "⚔️", ar: "قطعة أنمي مائلة", en: "Anime Slash" },
  { id: "curtain_wipe", icon: "🎭", ar: "ستارة سينما", en: "Cinema Wipe" },
  { id: "zoom_blur", icon: "🌀", ar: "اندفاع زووم", en: "Energy Zoom" },
];

export interface AnimPresetV87 {
  id: string;
  icon: string;
  ar: string;
  en: string;
  character: CharacterType;
  config: Partial<AnimEmpireConfigV87>;
}

export const ANIM_PRESETS_V87: AnimPresetV87[] = [
  {
    id: "kurzgesagt_sci",
    icon: "🪐",
    ar: "كورتزغيزاغت علوم",
    en: "Kurzgesagt Science",
    character: "robot",
    config: {
      artStyle: "kurzgesagt",
      worldBg: "space_cosmos",
      transition: "iris_circle",
      speechBubbles: true,
      actionSpeedLines: false,
      volumetricLighting: true,
      cinemaLetterbox: false,
      springEntrance: true,
    },
  },
  {
    id: "daheeh_story",
    icon: "🎙️",
    ar: "الدحيح / بودكاست",
    en: "Al-Daheeh Explainer",
    character: "presenter",
    config: {
      artStyle: "daheeh_doc",
      worldBg: "podcast_studio",
      transition: "curtain_wipe",
      speechBubbles: true,
      actionSpeedLines: true,
      volumetricLighting: true,
      cinemaLetterbox: false,
      springEntrance: true,
    },
  },
  {
    id: "anime_hook",
    icon: "⚡",
    ar: "أنمي حماسي",
    en: "Anime Action",
    character: "coach",
    config: {
      artStyle: "anime_cel",
      worldBg: "city_night",
      transition: "comic_slash",
      speechBubbles: true,
      actionSpeedLines: true,
      volumetricLighting: true,
      cinemaLetterbox: true,
      springEntrance: true,
    },
  },
  {
    id: "pixar_explainer",
    icon: "🎬",
    ar: "بيكسار 3D قصص",
    en: "Pixar 3D Story",
    character: "storyteller",
    config: {
      artStyle: "pixar_3d",
      worldBg: "nature_sky",
      transition: "iris_circle",
      speechBubbles: true,
      actionSpeedLines: false,
      volumetricLighting: true,
      cinemaLetterbox: true,
      springEntrance: true,
    },
  },
  {
    id: "ted_edu",
    icon: "📚",
    ar: "تيد-إد تعليمي",
    en: "Ted-Ed Classroom",
    character: "femaleHost",
    config: {
      artStyle: "ted_paper",
      worldBg: "cozy_library",
      transition: "curtain_wipe",
      speechBubbles: true,
      actionSpeedLines: false,
      volumetricLighting: true,
      cinemaLetterbox: false,
      springEntrance: true,
    },
  },
  {
    id: "comic_viral",
    icon: "💥",
    ar: "كوميكس ريلز سريع",
    en: "Viral Comic Reels",
    character: "student",
    config: {
      artStyle: "comic_pop",
      worldBg: "smart_stage",
      transition: "comic_slash",
      speechBubbles: true,
      actionSpeedLines: true,
      volumetricLighting: false,
      cinemaLetterbox: false,
      springEntrance: true,
    },
  },
  {
    id: "cyber_tech",
    icon: "🤖",
    ar: "ذكاء اصطناعي 3D",
    en: "AI & Future Tech",
    character: "robot",
    config: {
      artStyle: "cyber_neon",
      worldBg: "futuristic_lab",
      transition: "zoom_blur",
      speechBubbles: true,
      actionSpeedLines: true,
      volumetricLighting: true,
      cinemaLetterbox: false,
      springEntrance: true,
    },
  },
  {
    id: "med_expert",
    icon: "🩺",
    ar: "طبي / نصائح خبراء",
    en: "Medical & Expert",
    character: "doctor",
    config: {
      artStyle: "pixar_3d",
      worldBg: "smart_stage",
      transition: "curtain_wipe",
      speechBubbles: true,
      actionSpeedLines: false,
      volumetricLighting: true,
      cinemaLetterbox: false,
      springEntrance: true,
    },
  },
];

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function easeOutCubic(t: number): number {
  const x = clamp01(t);
  return 1 - Math.pow(1 - x, 3);
}

function easeOutBack(t: number): number {
  const x = clamp01(t);
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
}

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

// ============================================================================
// 1. CHARACTER SPRING ENTRANCE PHYSICS (Squash & Stretch Elastic Pop-In)
// ============================================================================
export function getCharacterEntranceV87(
  localT: number,
  enabled: boolean
): { offsetY: number; scaleX: number; scaleY: number; alpha: number } {
  if (!enabled || localT >= 0.65) {
    return { offsetY: 0, scaleX: 1, scaleY: 1, alpha: 1 };
  }
  const p = clamp01(localT / 0.55);
  const b = easeOutBack(p);
  const offsetY = (1 - b) * 95;
  // Subtle Pixar squash-and-stretch on landing
  const wave = Math.sin(p * Math.PI * 2) * (1 - p) * 0.11;
  return {
    offsetY,
    scaleX: 1 - wave,
    scaleY: 1 + wave,
    alpha: clamp01(localT / 0.18),
  };
}

// ============================================================================
// 2. LIVING ANIMATED 2.5D STORY WORLDS (8 Procedural Animated Backdrops)
// ============================================================================
export function drawAnimWorldBgV87(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  globalSec: number,
  worldBg: AnimWorldBgV87,
  accent: string,
  accent2: string,
  isLightBase: boolean
): void {
  if (worldBg === "auto") return;
  ctx.save();
  // In light/whiteboard mode keep world backdrop subtle so ink remains crystal clear
  const masterAlpha = isLightBase ? 0.22 : 0.92;
  ctx.globalAlpha = masterAlpha;

  if (worldBg === "space_cosmos") {
    // Kurzgesagt Cosmic Gradient + Orbiting Ringed Planet + Shooting Star
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, "#070b24");
    bg.addColorStop(0.5, "#15113d");
    bg.addColorStop(1, "#090d26");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Nebula glow clouds
    const neb1 = ctx.createRadialGradient(W * 0.25, H * 0.3, 10, W * 0.25, H * 0.3, W * 0.45);
    neb1.addColorStop(0, "rgba(236,72,153,0.22)");
    neb1.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = neb1;
    ctx.fillRect(0, 0, W, H);

    const neb2 = ctx.createRadialGradient(W * 0.78, H * 0.68, 10, W * 0.78, H * 0.68, W * 0.42);
    neb2.addColorStop(0, "rgba(56,189,248,0.2)");
    neb2.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = neb2;
    ctx.fillRect(0, 0, W, H);

    // Twinkling starfield (48 stars)
    for (let i = 0; i < 48; i++) {
      const sx = ((i * 197.3 + globalSec * (4 + (i % 4) * 2)) % (W + 20)) - 10;
      const sy = ((i * 131.7) % H);
      const tw = 0.35 + 0.65 * Math.abs(Math.sin(globalSec * (1.8 + (i % 5) * 0.6) + i));
      ctx.fillStyle = i % 5 === 0 ? "#fde047" : "#ffffff";
      ctx.globalAlpha = masterAlpha * tw;
      ctx.beginPath();
      ctx.arc(sx, sy, (i % 3) + 1.1, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = masterAlpha;

    // Kurzgesagt Flat Ringed Planet floating top-right
    const px = W * 0.78 + Math.sin(globalSec * 0.45) * 16;
    const py = H * 0.24 + Math.cos(globalSec * 0.6) * 10;
    const pr = Math.min(W, H) * 0.11;
    // Back ring
    ctx.strokeStyle = "rgba(250,204,21,0.55)";
    ctx.lineWidth = Math.max(5, pr * 0.14);
    ctx.beginPath();
    ctx.ellipse(px, py, pr * 1.85, pr * 0.45, -0.25, Math.PI, Math.PI * 2);
    ctx.stroke();
    // Planet sphere with flat cel-shadow
    const pg = ctx.createRadialGradient(px - pr * 0.35, py - pr * 0.35, pr * 0.1, px, py, pr);
    pg.addColorStop(0, "#fb7185");
    pg.addColorStop(0.65, "#9333ea");
    pg.addColorStop(1, "#3b0764");
    ctx.fillStyle = pg;
    ctx.beginPath();
    ctx.arc(px, py, pr, 0, Math.PI * 2);
    ctx.fill();
    // Front ring
    ctx.strokeStyle = "rgba(253,224,71,0.85)";
    ctx.beginPath();
    ctx.ellipse(px, py, pr * 1.85, pr * 0.45, -0.25, 0, Math.PI);
    ctx.stroke();

    // Orbiting mini moon
    const mx = px + Math.cos(globalSec * 1.2) * pr * 2.1;
    const my = py + Math.sin(globalSec * 1.2) * pr * 0.65;
    ctx.fillStyle = "#38bdf8";
    ctx.beginPath();
    ctx.arc(mx, my, pr * 0.2, 0, Math.PI * 2);
    ctx.fill();

    // Periodic shooting star
    const shootP = (globalSec * 0.35) % 1;
    if (shootP < 0.25) {
      const sp = shootP / 0.25;
      const sx0 = W * (0.1 + sp * 0.55);
      const sy0 = H * (0.08 + sp * 0.25);
      const sg = ctx.createLinearGradient(sx0, sy0, sx0 - 90, sy0 - 38);
      sg.addColorStop(0, "rgba(255,255,255,0.9)");
      sg.addColorStop(1, "rgba(255,255,255,0)");
      ctx.strokeStyle = sg;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(sx0, sy0);
      ctx.lineTo(sx0 - 90, sy0 - 38);
      ctx.stroke();
    }
  } else if (worldBg === "podcast_studio") {
    // Cozy Pro Podcast Studio: Acoustic Panels + Glowing ON AIR Neon Sign + Studio Desk
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#120d1f");
    bg.addColorStop(0.7, "#1e1633");
    bg.addColorStop(1, "#0c0914");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Acoustic wall slats
    ctx.fillStyle = "rgba(255,255,255,0.035)";
    const slatW = Math.max(18, Math.round(W / 32));
    for (let x = 0; x < W; x += slatW * 2) {
      ctx.fillRect(x, 0, slatW, H * 0.78);
    }

    // Warm LED accent strip behind desk
    const ledGrad = ctx.createRadialGradient(W * 0.5, H * 0.62, 20, W * 0.5, H * 0.62, W * 0.55);
    ledGrad.addColorStop(0, `${accent}44`);
    ledGrad.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = ledGrad;
    ctx.fillRect(0, 0, W, H);

    // Glowing "ON AIR" Neon Sign top-left
    const neonPulse = 0.78 + 0.22 * Math.sin(globalSec * 4.2);
    const nx = W * 0.08;
    const ny = H * 0.14;
    const nw = Math.min(150, W * 0.22);
    const nh = 38;
    ctx.save();
    ctx.globalAlpha = masterAlpha * neonPulse;
    ctx.shadowColor = "#ef4444";
    ctx.shadowBlur = 18;
    rr(ctx, nx, ny, nw, nh, 10);
    ctx.strokeStyle = "#f87171";
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = "rgba(239,68,68,0.16)";
    ctx.fill();
    ctx.fillStyle = "#fecaca";
    ctx.font = `900 ${Math.round(nh * 0.45)}px "Inter", sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("● ON AIR", nx + nw / 2, ny + nh / 2 + 1);
    ctx.restore();

    // Studio wooden desk at bottom
    const deskY = H * 0.79;
    const deskGrad = ctx.createLinearGradient(0, deskY, 0, H);
    deskGrad.addColorStop(0, "#2b1d17");
    deskGrad.addColorStop(1, "#140d0a");
    ctx.fillStyle = deskGrad;
    ctx.fillRect(0, deskY, W, H - deskY);
    ctx.fillStyle = accent;
    ctx.globalAlpha = masterAlpha * 0.45;
    ctx.fillRect(0, deskY, W, 3);
  } else if (worldBg === "city_night") {
    // 3-Layer Parallax Cyber/Cinema Night Skyline with Glowing Windows & Moon
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, "#050a1e");
    sky.addColorStop(0.55, "#111b40");
    sky.addColorStop(1, "#1e163b");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    // Glowing Crescent/Full Moon
    const moonX = W * 0.8;
    const moonY = H * 0.18;
    const moonR = Math.min(W, H) * 0.065;
    const mg = ctx.createRadialGradient(moonX, moonY, moonR * 0.3, moonX, moonY, moonR * 3);
    mg.addColorStop(0, "rgba(254,249,195,0.45)");
    mg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = mg;
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#fef9c3";
    ctx.beginPath();
    ctx.arc(moonX, moonY, moonR, 0, Math.PI * 2);
    ctx.fill();

    // Back & Front Parallax Skyscrapers
    for (let layer = 0; layer < 2; layer++) {
      const speed = layer === 0 ? 10 : 24;
      const bCount = 12;
      const col = layer === 0 ? "#0c1430" : "#070c1f";
      const baseH = layer === 0 ? H * 0.46 : H * 0.34;
      const bw = Math.ceil(W / 9);
      for (let i = 0; i < bCount; i++) {
        const bx = (((i * bw * 0.95 - globalSec * speed) % (W + bw * 2)) + (W + bw * 2)) % (W + bw * 2) - bw;
        const bh = baseH * (0.55 + ((i * 37 + layer * 19) % 10) * 0.065);
        const by = H - bh;
        ctx.fillStyle = col;
        ctx.fillRect(bx, by, bw - 6, bh);
        // Lit windows
        ctx.fillStyle = layer === 0 ? "rgba(250,204,21,0.3)" : `${accent}66`;
        for (let wy = by + 16; wy < H - 30; wy += 24) {
          for (let wx = bx + 10; wx < bx + bw - 22; wx += 18) {
            if (((wx + wy + i) % 3) !== 0) {
              ctx.fillRect(wx, wy, 8, 12);
            }
          }
        }
      }
    }
  } else if (worldBg === "nature_sky") {
    // Pixar-Style Sunset/Golden Mountains + Drifting Clouds + Flying Birds
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, "#0f172a");
    sky.addColorStop(0.45, "#312e81");
    sky.addColorStop(0.78, "#9d174d");
    sky.addColorStop(1, "#f59e0b");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    // Glowing Sun behind mountains
    const sunX = W * 0.5;
    const sunY = H * 0.62;
    const sunR = Math.min(W, H) * 0.14;
    const sg = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, sunR * 2.5);
    sg.addColorStop(0, "rgba(254,240,138,0.85)");
    sg.addColorStop(0.5, "rgba(251,146,60,0.35)");
    sg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = sg;
    ctx.fillRect(0, 0, W, H);

    // Drifting soft clouds
    ctx.fillStyle = "rgba(255,255,255,0.16)";
    for (let c = 0; c < 5; c++) {
      const cx = ((c * W * 0.28 + globalSec * (14 + c * 4)) % (W + 220)) - 110;
      const cy = H * (0.14 + (c % 3) * 0.11);
      ctx.beginPath();
      ctx.ellipse(cx, cy, 78, 22, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 35, cy - 10, 48, 18, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Two layered mountain silhouettes
    const mColors = ["#1e1b4b", "#0f172a"];
    for (let m = 0; m < 2; m++) {
      ctx.fillStyle = mColors[m];
      ctx.beginPath();
      ctx.moveTo(0, H);
      const base = H * (0.64 + m * 0.12);
      for (let x = 0; x <= W + 80; x += 80) {
        const y = base - Math.abs(Math.sin(x * 0.005 + m * 2.4)) * (H * (0.18 - m * 0.05));
        ctx.lineTo(x, y);
      }
      ctx.lineTo(W, H);
      ctx.closePath();
      ctx.fill();
    }
  } else if (worldBg === "futuristic_lab") {
    // Sci-Fi Hologram Lab: Perspective Floor Grid + Rotating HUD Rings + Scan Line
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#020617");
    bg.addColorStop(0.65, "#082f49");
    bg.addColorStop(1, "#020617");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Perspective synth grid on lower 35%
    const horizon = H * 0.66;
    ctx.strokeStyle = `${accent}44`;
    ctx.lineWidth = 1.4;
    for (let i = -8; i <= 8; i++) {
      ctx.beginPath();
      ctx.moveTo(W * 0.5 + i * 28, horizon);
      ctx.lineTo(W * 0.5 + i * (W * 0.16), H);
      ctx.stroke();
    }
    const gridScroll = (globalSec * 45) % 36;
    for (let y = horizon + gridScroll; y < H; y += 36) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }

    // Giant rotating hologram HUD ring in center-back
    ctx.save();
    ctx.translate(W * 0.5, H * 0.42);
    ctx.rotate(globalSec * 0.35);
    ctx.strokeStyle = `${accent2}44`;
    ctx.lineWidth = 3;
    ctx.setLineDash([28, 16]);
    ctx.beginPath();
    ctx.arc(0, 0, Math.min(W, H) * 0.28, 0, Math.PI * 2);
    ctx.stroke();
    ctx.rotate(-globalSec * 0.75);
    ctx.strokeStyle = `${accent}55`;
    ctx.setLineDash([12, 10]);
    ctx.beginPath();
    ctx.arc(0, 0, Math.min(W, H) * 0.2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  } else if (worldBg === "cozy_library") {
    // Warm Academic Library: Bookshelves + Golden Desk Lamp Light Cone
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#1c130d");
    bg.addColorStop(1, "#0f0a07");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Bookshelf rows in background
    const shelfGap = Math.round(H * 0.22);
    const bookColors = ["#7c2d12", "#1e3a8a", "#065f46", "#78350f", "#581c87", "#991b1b"];
    for (let sy = shelfGap; sy < H * 0.82; sy += shelfGap) {
      ctx.fillStyle = "#291c14";
      ctx.fillRect(0, sy, W, 10);
      let bx = 18;
      let idx = sy;
      while (bx < W - 20) {
        const bw = 18 + (idx % 16);
        const bh = 48 + ((idx * 7) % 34);
        ctx.fillStyle = bookColors[idx % bookColors.length];
        ctx.globalAlpha = masterAlpha * 0.45;
        ctx.fillRect(bx, sy - bh, bw - 3, bh);
        bx += bw;
        idx++;
      }
    }
    ctx.globalAlpha = masterAlpha;

    // Warm golden lamp cone from top-center
    const cone = ctx.createRadialGradient(W * 0.5, 0, 20, W * 0.5, H * 0.5, Math.max(W, H) * 0.75);
    cone.addColorStop(0, "rgba(251,191,36,0.26)");
    cone.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = cone;
    ctx.fillRect(0, 0, W, H);
  } else if (worldBg === "smart_stage") {
    // TED-Style Global Keynote Stage: Dual Sweeping Spotlights + Stage Floor
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#09090b");
    bg.addColorStop(0.75, "#18181b");
    bg.addColorStop(1, "#09090b");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Dual sweeping volumetric spotlights
    const sway1 = Math.sin(globalSec * 0.7) * W * 0.12;
    const sway2 = Math.cos(globalSec * 0.6) * W * 0.12;
    const spots = [
      { sx: W * 0.22, tx: W * 0.45 + sway1, col: `${accent}33` },
      { sx: W * 0.78, tx: W * 0.55 + sway2, col: `${accent2}2e` },
    ];
    for (let s = 0; s < spots.length; s++) {
      const sp = spots[s];
      const g = ctx.createLinearGradient(sp.sx, 0, sp.tx, H * 0.85);
      g.addColorStop(0, sp.col);
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(sp.sx - 25, 0);
      ctx.lineTo(sp.sx + 25, 0);
      ctx.lineTo(sp.tx + W * 0.22, H * 0.88);
      ctx.lineTo(sp.tx - W * 0.22, H * 0.88);
      ctx.closePath();
      ctx.fill();
    }

    // Glowing Stage Ellipse at bottom
    ctx.fillStyle = "rgba(239,68,68,0.22)";
    ctx.beginPath();
    ctx.ellipse(W * 0.5, H * 0.88, W * 0.42, H * 0.065, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

// ============================================================================
// 3. DYNAMIC COMIC SPEECH BUBBLE & SMART REACTION BADGE
// ============================================================================
function pickSmartReactionV87(text: string, isRtl: boolean): { icon: string; label: string; color: string } {
  const t = text || "";
  if (/[؟?]/.test(t)) return { icon: "🤔", label: isRtl ? "سؤال ذكي!" : "GREAT QUESTION!", color: "#38bdf8" };
  if (/(مفاجأة|صدمة|خطير|تحذير|احذر|غلط|مشكلة|!)/.test(t)) return { icon: "⚡", label: isRtl ? "انتبه هنا!" : "HEADS UP!", color: "#f97316" };
  if (/[0-9%]/.test(t)) return { icon: "📈", label: isRtl ? "رقم صادم!" : "KEY STAT!", color: "#10b981" };
  if (/(نجاح|مبروك|ممتاز|سر|ذهبي|كنز|رائع|أفضل)/.test(t)) return { icon: "🔥", label: isRtl ? "السر الذهبي!" : "PRO SECRET!", color: "#f59e0b" };
  return { icon: "💡", label: isRtl ? "فكرة عبقرية" : "KEY INSIGHT", color: "#a855f7" };
}

export function drawSpeechBubbleV87(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  localT: number,
  sDur: number,
  sceneText: string,
  artStyle: AnimArtStyleV87,
  isRtl: boolean,
  anchorX?: number,
  anchorY?: number
): void {
  // Show during 0.35s .. min(4.2s, sDur - 0.4s) so it feels snappy and never clutters
  const showStart = 0.35;
  const showEnd = Math.min(4.2, Math.max(2.0, sDur - 0.35));
  if (localT < showStart || localT > showEnd) return;

  const enterP = easeOutBack((localT - showStart) / 0.35);
  const exitP = localT > showEnd - 0.25 ? clamp01((showEnd - localT) / 0.25) : 1;
  const scale = Math.max(0.01, enterP * exitP);

  const rx = pickSmartReactionV87(sceneText, isRtl);
  const isComic = artStyle === "comic_pop" || artStyle === "anime_cel";

  const bx = typeof anchorX === "number" ? anchorX : isRtl ? W * 0.22 : W * 0.78;
  const by = typeof anchorY === "number" ? anchorY : H * 0.62;
  const bob = Math.sin(localT * 4.5) * 4;

  ctx.save();
  ctx.translate(bx, by + bob);
  ctx.scale(scale, scale);
  ctx.globalAlpha = clamp01(exitP);

  const fontSize = Math.round(Math.min(W, H) * 0.024);
  ctx.font = `900 ${fontSize}px "Cairo", "Inter", sans-serif`;
  const textStr = `${rx.icon} ${rx.label}`;
  const tw = ctx.measureText(textStr).width;
  const padX = 16;
  const bw = Math.max(115, tw + padX * 2);
  const bh = Math.round(fontSize * 2.1);

  ctx.shadowColor = "rgba(0,0,0,0.38)";
  ctx.shadowBlur = isComic ? 0 : 18;
  ctx.shadowOffsetX = isComic ? 5 : 0;
  ctx.shadowOffsetY = isComic ? 5 : 6;

  rr(ctx, -bw / 2, -bh / 2, bw, bh, isComic ? 12 : bh / 2);
  ctx.fillStyle = isComic ? "#fef08a" : "rgba(15,23,42,0.92)";
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 0;

  ctx.strokeStyle = isComic ? "#0f172a" : rx.color;
  ctx.lineWidth = isComic ? 3.5 : 2.5;
  ctx.stroke();

  // Speech bubble pointer tail pointing down toward character
  ctx.beginPath();
  ctx.moveTo(-8, bh / 2 - 2);
  ctx.lineTo(0, bh / 2 + 12);
  ctx.lineTo(10, bh / 2 - 2);
  ctx.closePath();
  ctx.fillStyle = isComic ? "#fef08a" : "rgba(15,23,42,0.92)";
  ctx.fill();
  ctx.strokeStyle = isComic ? "#0f172a" : rx.color;
  ctx.lineWidth = isComic ? 3 : 2;
  ctx.stroke();

  ctx.fillStyle = isComic ? "#0f172a" : "#ffffff";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(textStr, 0, 1);

  ctx.restore();
}

// ============================================================================
// 4. ART STYLE POST-FX: ANIME SPEED LINES + VOLUMETRIC RAYS + HALFTONE + BARS
// ============================================================================
export function drawAnimCinemaFxV87(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  globalSec: number,
  localT: number,
  config: AnimEmpireConfigV87,
  accent: string,
  accent2: string,
  sceneText: string
): void {
  ctx.save();

  // A. Volumetric Diagonal God-Rays / Pixar Studio Glow
  if (config.volumetricLighting && config.artStyle !== "classic_clean") {
    const rayShift = Math.sin(globalSec * 0.5) * W * 0.08;
    const rg = ctx.createLinearGradient(W * 0.15 + rayShift, 0, W * 0.65 + rayShift, H * 0.9);
    rg.addColorStop(0, `${accent}1e`);
    rg.addColorStop(0.5, `${accent2}0d`);
    rg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.moveTo(W * 0.05 + rayShift, 0);
    ctx.lineTo(W * 0.36 + rayShift, 0);
    ctx.lineTo(W * 0.85 + rayShift, H);
    ctx.lineTo(W * 0.42 + rayShift, H);
    ctx.closePath();
    ctx.fill();

    // Soft floating Pixar/Kurzgesagt bokeh orbs
    const orbCount = config.artStyle === "pixar_3d" ? 12 : 7;
    for (let i = 0; i < orbCount; i++) {
      const ox = ((i * 211 + globalSec * (12 + (i % 4) * 5)) % (W + 80)) - 40;
      const oy = ((i * 157 - globalSec * (8 + (i % 3) * 4)) % (H + 80) + (H + 80)) % (H + 80) - 40;
      const or = 10 + (i % 4) * 8;
      ctx.globalAlpha = 0.08 + 0.05 * Math.sin(globalSec * 2 + i);
      ctx.fillStyle = i % 2 === 0 ? accent : accent2;
      ctx.beginPath();
      ctx.arc(ox, oy, or, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  // B. Anime Radial Action Speed Lines (on first 0.75s or shock/impact scenes)
  const isImpact = localT < 0.75 || (/[0-9%!]/.test(sceneText || "") && localT < 1.35);
  if (config.actionSpeedLines && (config.artStyle === "anime_cel" || config.artStyle === "comic_pop" || isImpact)) {
    const fade = config.artStyle === "anime_cel"
      ? (isImpact ? 0.36 : 0.14)
      : isImpact
      ? clamp01(1 - localT / 0.85) * 0.3
      : 0;
    if (fade > 0.01) {
      ctx.save();
      ctx.translate(W / 2, H / 2);
      ctx.strokeStyle = config.artStyle === "comic_pop" ? "#facc15" : "#ffffff";
      ctx.globalAlpha = fade;
      const maxR = Math.hypot(W, H) * 0.62;
      const innerR = Math.min(W, H) * 0.36;
      const lines = 36;
      const jitter = Math.floor(globalSec * 16) * 0.07;
      for (let i = 0; i < lines; i++) {
        const ang = (i / lines) * Math.PI * 2 + jitter;
        const r0 = innerR + ((i * 29) % 45);
        ctx.lineWidth = 1.5 + (i % 3) * 1.4;
        ctx.beginPath();
        ctx.moveTo(Math.cos(ang) * r0, Math.sin(ang) * r0);
        ctx.lineTo(Math.cos(ang) * maxR, Math.sin(ang) * maxR);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  // C. Art-Style Signature Frame Overlays
  if (config.artStyle === "comic_pop") {
    // Bold Pop-Art Comic Frame + Corner Halftone Dots
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 10;
    ctx.strokeRect(6, 6, W - 12, H - 12);
    ctx.strokeStyle = "#facc15";
    ctx.lineWidth = 3;
    ctx.strokeRect(13, 13, W - 26, H - 26);
  } else if (config.artStyle === "ted_paper") {
    // Tactile Ted-Ed 2.5D Paper Cutout Inner Shadow Border
    ctx.strokeStyle = "rgba(255,248,220,0.22)";
    ctx.lineWidth = 14;
    ctx.strokeRect(7, 7, W - 14, H - 14);
  } else if (config.artStyle === "daheeh_doc") {
    // Subtle Al-Daheeh / Vox Corner Viewfinder Marks
    const m = 24;
    const len = 26;
    ctx.strokeStyle = `${accent}99`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    // TL
    ctx.moveTo(m, m + len); ctx.lineTo(m, m); ctx.lineTo(m + len, m);
    // TR
    ctx.moveTo(W - m - len, m); ctx.lineTo(W - m, m); ctx.lineTo(W - m, m + len);
    // BL
    ctx.moveTo(m, H - m - len); ctx.lineTo(m, H - m); ctx.lineTo(m + len, H - m);
    // BR
    ctx.moveTo(W - m - len, H - m); ctx.lineTo(W - m, H - m); ctx.lineTo(W - m, H - m - len);
    ctx.stroke();
  }

  // D. Optional 2.35:1 Anamorphic Cinema Letterbox Bars
  if (config.cinemaLetterbox) {
    const barH = Math.round(H * 0.068);
    ctx.fillStyle = "#000000";
    ctx.fillRect(0, 0, W, barH);
    ctx.fillRect(0, H - barH, W, barH);
  }

  ctx.restore();
}

// ============================================================================
// 5. PRO CARTOON / ANIME SCENE TRANSITIONS (Iris, Comic Slash, Curtain, Zoom)
// ============================================================================
export function drawAnimTransitionV87(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  localT: number,
  transition: AnimTransitionV87,
  accent: string,
  accent2: string
): void {
  const dur = 0.42;
  if (localT > dur) return;
  const p = easeOutCubic(localT / dur);
  const inv = 1 - p;

  ctx.save();

  if (transition === "iris_circle") {
    // Classic Cartoon Iris Open Wipe
    const maxR = Math.hypot(W, H) * 0.65;
    const r = p * maxR;
    ctx.fillStyle = "#030712";
    ctx.beginPath();
    ctx.rect(0, 0, W, H);
    ctx.arc(W / 2, H / 2, r, 0, Math.PI * 2, true);
    ctx.fill("evenodd");
    // Glowing cartoon iris rim
    ctx.strokeStyle = accent;
    ctx.lineWidth = Math.max(2, inv * 10);
    ctx.beginPath();
    ctx.arc(W / 2, H / 2, r, 0, Math.PI * 2);
    ctx.stroke();
  } else if (transition === "comic_slash") {
    // Diagonal Anime Slash Split Reveal
    const offset = p * W * 1.1;
    ctx.fillStyle = "#09090b";
    ctx.beginPath();
    ctx.moveTo(-offset, 0);
    ctx.lineTo(W * 0.65 - offset, 0);
    ctx.lineTo(W * 0.35 - offset, H);
    ctx.lineTo(-offset, H);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(W * 0.65 + offset, 0);
    ctx.lineTo(W + offset, 0);
    ctx.lineTo(W + offset, H);
    ctx.lineTo(W * 0.35 + offset, H);
    ctx.closePath();
    ctx.fill();

    // Glowing diagonal anime blade flash
    ctx.strokeStyle = accent2;
    ctx.globalAlpha = inv * 0.9;
    ctx.lineWidth = Math.max(3, inv * 22);
    ctx.beginPath();
    ctx.moveTo(W * 0.65, 0);
    ctx.lineTo(W * 0.35, H);
    ctx.stroke();
  } else if (transition === "curtain_wipe") {
    // Smooth Dual Cinema Curtain Wipe
    const cw = (W / 2) * inv;
    ctx.fillStyle = "#090d1a";
    ctx.fillRect(0, 0, cw, H);
    ctx.fillRect(W - cw, 0, cw, H);
    ctx.fillStyle = accent;
    ctx.fillRect(cw - 4, 0, 4, H);
    ctx.fillRect(W - cw, 0, 4, H);
  } else if (transition === "zoom_blur") {
    // Energy Zoom Ring Flash
    const maxR = Math.hypot(W, H) * 0.58;
    const r = p * maxR;
    const g = ctx.createRadialGradient(W / 2, H / 2, r * 0.7, W / 2, H / 2, maxR);
    g.addColorStop(0, "rgba(0,0,0,0)");
    g.addColorStop(1, accent);
    ctx.globalAlpha = inv * 0.55;
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }

  ctx.restore();
}
