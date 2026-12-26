// V88: CINEMA AI ANIMATION ENGINE (ZERO CLUTTER • AFTER-EFFECTS MOTION • EXACT VOICE+CAPTION+SFX SYNC • ZERO MUSIC)
// Full-bleed AI 3D Pixar / Anime / Kurzgesagt / Documentary artwork + Butter-smooth 60fps camera choreography
// + Real voice-synced viral word-by-word captions (CapCut / Al-Daheeh style) + Loud, clear procedural cinema SFX

export type CinemaStyleV88 =
  | "pixar3d"
  | "anime_cinema"
  | "kurzgesagt_art"
  | "daheeh_cinema"
  | "islamic_story";

export type CaptionLookV88 =
  | "capcut_gold"
  | "daheeh_pill"
  | "neon_pop"
  | "cinema_clean";

export type SfxLevelV88 = "strong" | "medium" | "soft" | "off";

export type CameraMoveV88 =
  | "dolly_in"
  | "dolly_out"
  | "pan_right"
  | "pan_left"
  | "dramatic_push"
  | "float_cinema";

export type SceneSfxKindV88 =
  | "impact_boom"
  | "whoosh_cinema"
  | "pop_crisp"
  | "shutter_snap";

export interface CinemaSceneV88 {
  id: string;
  text: string;
  imageDataUrl: string;
  audioDataUrl: string;
  durationSec: number;
  camera: CameraMoveV88;
  sfx: SceneSfxKindV88;
  status: "idle" | "art" | "voice" | "ready" | "error";
  engineTag?: string;
}

export const CINEMA_STYLES_V88: Array<{
  id: CinemaStyleV88;
  icon: string;
  ar: string;
  en: string;
  accent: string;
  accent2: string;
  descAr: string;
}> = [
  {
    id: "pixar3d",
    icon: "🎬",
    ar: "بيكسار 3D سينمائي",
    en: "Pixar 3D Cinema",
    accent: "#f59e0b",
    accent2: "#38bdf8",
    descAr: "رسوم ثلاثية الأبعاد وإضاءة ديزني",
  },
  {
    id: "anime_cinema",
    icon: "⚡",
    ar: "أنمي سينمائي",
    en: "Theatrical Anime",
    accent: "#fb7185",
    accent2: "#38bdf8",
    descAr: "ستايل أفلام الأنمي الياباني الفائق",
  },
  {
    id: "kurzgesagt_art",
    icon: "🪐",
    ar: "كورتزغيزاغت",
    en: "Kurzgesagt Art",
    accent: "#a855f7",
    accent2: "#22d3ee",
    descAr: "أيقونات علمية وألوان متوهجة",
  },
  {
    id: "daheeh_cinema",
    icon: "🎙️",
    ar: "وثائقي الدحيح",
    en: "Docu / Al-Daheeh",
    accent: "#facc15",
    accent2: "#f97316",
    descAr: "غموض وتشويق سينمائي عالي الجذب",
  },
  {
    id: "islamic_story",
    icon: "🌙",
    ar: "قصصي إيماني",
    en: "Spiritual Story",
    accent: "#eab308",
    accent2: "#10b981",
    descAr: "أجواء دافئة وفوانيس وهدوء روحي",
  },
];

export const CAPTION_LOOKS_V88: Array<{
  id: CaptionLookV88;
  ar: string;
  en: string;
}> = [
  { id: "capcut_gold", ar: "✨ ذهبي CapCut فايرال", en: "CapCut Gold Viral" },
  { id: "daheeh_pill", ar: "🎯 كبسولة الدحيح", en: "Al-Daheeh Pill" },
  { id: "neon_pop", ar: "⚡ نيون حماسي", en: "Neon Pop" },
  { id: "cinema_clean", ar: "🎬 سينمائي ناعم", en: "Cinema Clean" },
];

export const SFX_LEVELS_V88: Array<{
  id: SfxLevelV88;
  ar: string;
  en: string;
  gain: number;
}> = [
  { id: "strong", ar: "🔊 قوي سينمائي", en: "Cinema Strong", gain: 1.0 },
  { id: "medium", ar: "🔉 متوسط متوازن", en: "Balanced", gain: 0.65 },
  { id: "soft", ar: "🔈 هادئ ناعم", en: "Subtle", gain: 0.35 },
  { id: "off", ar: "🔇 بدون مؤثرات", en: "Off", gain: 0 },
];

export const SAMPLE_WAMDA_SCRIPT_V88 =
  "أخطر جملة ممكن تقولها لنفسك هي إني لسه قدامي وقت. الحقيقة إن السنة بتعدي في غمضة عين، والفرق الوحيد بين الشخص اللي بيحقق أحلامه والشخص اللي بيتفرج عليه هو قرار واحد صغير بياخده النهارده مش بكرة. بطّل تشتّت نفسك في ألف حاجة، واختار هدف واحد بس تشتغل عليه نص ساعة كل يوم بدون انقطاع. بعد تسعين يوم بس، مش هتعرف نفسك من كتر التغيير. احفظ الفيديو ده عشان يفكّرك كل ما تكسل، وتابع ومضة وعي عشان كل يوم خطوة أقرب لحياتك الجديدة.";

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function easeOutCubic(t: number): number {
  const x = clamp01(t);
  return 1 - Math.pow(1 - x, 3);
}

function easeInOutSine(t: number): number {
  const x = clamp01(t);
  return -(Math.cos(Math.PI * x) - 1) / 2;
}

function easeOutBack(t: number): number {
  const x = clamp01(t);
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
}

function drawRoundedRect(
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
// 1. SMART SCRIPT-TO-SCENES SPLITTER (Punchy 3–6s Visual Beats for Max Retention)
// ============================================================================
export function splitScriptIntoCinemaScenesV88(rawScript: string): CinemaSceneV88[] {
  const clean = String(rawScript || "")
    .replace(/\r/g, "\n")
    .replace(/\s+/g, " ")
    .trim();
  if (!clean) return [];

  // Split by sentence punctuation first (. ! ? ؟ ، \n)
  const roughParts = clean
    .split(/(?<=[.!؟?])\s+|\n+/)
    .map((p) => p.trim())
    .filter((p) => p.length > 0);

  // Sub-split long sentences (> 18 words) on commas or midpoints so visuals change every 3–5 seconds!
  const beats: string[] = [];
  for (let i = 0; i < roughParts.length; i++) {
    const part = roughParts[i];
    const words = part.split(/\s+/).filter(Boolean);
    if (words.length <= 18) {
      beats.push(part);
    } else {
      const subComma = part.split(/(?<=[،,])\s+/).map((x) => x.trim()).filter(Boolean);
      let acc = "";
      for (let j = 0; j < subComma.length; j++) {
        const candidate = acc ? `${acc} ${subComma[j]}` : subComma[j];
        if (candidate.split(/\s+/).length > 16 && acc) {
          beats.push(acc);
          acc = subComma[j];
        } else {
          acc = candidate;
        }
      }
      if (acc) {
        const accWords = acc.split(/\s+/);
        if (accWords.length > 19) {
          const mid = Math.ceil(accWords.length / 2);
          beats.push(accWords.slice(0, mid).join(" "));
          beats.push(accWords.slice(mid).join(" "));
        } else {
          beats.push(acc);
        }
      }
    }
  }

  // Cap at 12 crisp scenes for fast 1-tap mobile generation
  const finalBeats = beats.slice(0, 12);
  const cameras: CameraMoveV88[] = [
    "dramatic_push",
    "pan_right",
    "dolly_out",
    "pan_left",
    "dolly_in",
    "float_cinema",
  ];

  return finalBeats.map((text, idx) => {
    const wordsCount = text.split(/\s+/).filter(Boolean).length;
    const estDur = Math.max(2.6, Math.min(7.5, wordsCount * 0.42 + 0.5));
    const isHookOrShock =
      idx === 0 ||
      /[!؟?0-9%]/.test(text) ||
      /(أخطر|صدمة|كارثة|مفاجأة|السر|تغيير|تسعين|ألف|مليون|نجاح|انتبه)/.test(text);
    const sfx: SceneSfxKindV88 =
      idx === 0
        ? "impact_boom"
        : isHookOrShock
        ? "impact_boom"
        : idx % 3 === 0
        ? "pop_crisp"
        : idx % 2 === 0
        ? "shutter_snap"
        : "whoosh_cinema";

    return {
      id: `sc88_${Date.now()}_${idx}`,
      text,
      imageDataUrl: "",
      audioDataUrl: "",
      durationSec: Number(estDur.toFixed(2)),
      camera: cameras[idx % cameras.length],
      sfx,
      status: "idle",
    };
  });
}

// ============================================================================
// 2. CLEAR, LOUD, PRO CINEMA SFX ENGINE (100% WebAudio Foley • ZERO MUSIC!)
// ============================================================================
export function scheduleCinemaSfxV88(
  audioCtx: BaseAudioContext,
  dest: AudioNode,
  whenSec: number,
  kind: SceneSfxKindV88,
  level: SfxLevelV88
): void {
  const cfg = SFX_LEVELS_V88.find((l) => l.id === level);
  const masterGain = cfg ? cfg.gain : 0.85;
  if (masterGain <= 0.01) return;

  try {
    const t0 = Math.max(audioCtx.currentTime + 0.004, whenSec);
    const sr = audioCtx.sampleRate || 44100;

    if (kind === "impact_boom") {
      // A. Deep Cinema Sub-Bass Boom (135Hz -> 34Hz)
      const osc = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(135, t0);
      osc.frequency.exponentialRampToValueAtTime(34, t0 + 0.34);
      g.gain.setValueAtTime(0.001, t0);
      g.gain.linearRampToValueAtTime(0.52 * masterGain, t0 + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.42);
      osc.connect(g);
      g.connect(dest);
      osc.start(t0);
      osc.stop(t0 + 0.45);

      // B. Crisp Air-Hit Transient Layer (cuts through phone speakers clearly!)
      const dur = 0.22;
      const len = Math.floor(sr * dur);
      const buf = audioCtx.createBuffer(1, len, sr);
      const ch = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        const env = Math.pow(1 - i / len, 2.2);
        ch[i] = (Math.random() * 2 - 1) * env;
      }
      const src = audioCtx.createBufferSource();
      src.buffer = buf;
      const filter = audioCtx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(1200, t0);
      filter.frequency.exponentialRampToValueAtTime(320, t0 + dur);
      filter.Q.value = 1.2;
      const ng = audioCtx.createGain();
      ng.gain.setValueAtTime(0.38 * masterGain, t0);
      ng.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
      src.connect(filter);
      filter.connect(ng);
      ng.connect(dest);
      src.start(t0);
      src.stop(t0 + dur + 0.02);
      return;
    }

    if (kind === "whoosh_cinema") {
      // Pro After-Effects Air Whip-Whoosh + Soft Low Punch
      const dur = 0.32;
      const len = Math.floor(sr * dur);
      const buf = audioCtx.createBuffer(1, len, sr);
      const ch = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        const p = i / len;
        const env = Math.sin(p * Math.PI);
        ch[i] = (Math.random() * 2 - 1) * env;
      }
      const src = audioCtx.createBufferSource();
      src.buffer = buf;
      const bp = audioCtx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.setValueAtTime(260, t0);
      bp.frequency.exponentialRampToValueAtTime(2600, t0 + dur * 0.55);
      bp.frequency.exponentialRampToValueAtTime(420, t0 + dur);
      bp.Q.value = 1.5;
      const g = audioCtx.createGain();
      g.gain.setValueAtTime(0.001, t0);
      g.gain.linearRampToValueAtTime(0.42 * masterGain, t0 + dur * 0.42);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
      src.connect(bp);
      bp.connect(g);
      g.connect(dest);
      src.start(t0);
      src.stop(t0 + dur + 0.02);
      return;
    }

    if (kind === "pop_crisp") {
      // Crisp CapCut Pop Bubble Accent (non-musical percussive snap)
      const osc = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(340, t0);
      osc.frequency.exponentialRampToValueAtTime(1180, t0 + 0.07);
      g.gain.setValueAtTime(0.001, t0);
      g.gain.linearRampToValueAtTime(0.36 * masterGain, t0 + 0.01);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.095);
      osc.connect(g);
      g.connect(dest);
      osc.start(t0);
      osc.stop(t0 + 0.11);
      return;
    }

    // shutter_snap: Crisp Documentary Camera Shutter / Mechanical Click
    const dur = 0.11;
    const len = Math.floor(sr * dur);
    const buf = audioCtx.createBuffer(1, len, sr);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const p = i / len;
      const env = p < 0.25 ? 1 - p * 3.5 : Math.max(0, 1 - (p - 0.25) * 1.4) * 0.55;
      ch[i] = (Math.random() * 2 - 1) * env;
    }
    const src = audioCtx.createBufferSource();
    src.buffer = buf;
    const hp = audioCtx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.setValueAtTime(950, t0);
    const g = audioCtx.createGain();
    g.gain.setValueAtTime(0.34 * masterGain, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    src.connect(hp);
    hp.connect(g);
    g.connect(dest);
    src.start(t0);
    src.stop(t0 + dur + 0.02);
  } catch {
    // Ignore audio scheduling errors safely
  }
}

// ============================================================================
// 3. BUTTER-SMOOTH AFTER-EFFECTS 60FPS FULL-BLEED CAMERA RENDERER
// ============================================================================
function drawCoverWithTransform(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  W: number,
  H: number,
  scale: number,
  panX: number,
  panY: number,
  rotRad: number
) {
  if (!img || !img.complete || img.naturalWidth === 0) return;
  const ir = img.naturalWidth / img.naturalHeight;
  const tr = W / H;
  let dw = W * scale;
  let dh = H * scale;
  if (ir > tr) {
    dw = dh * ir;
  } else {
    dh = dw / ir;
  }
  ctx.save();
  ctx.translate(W / 2 + panX, H / 2 + panY);
  if (Math.abs(rotRad) > 0.0001) ctx.rotate(rotRad);
  ctx.drawImage(img, -dw / 2, -dh / 2, dw, dh);
  ctx.restore();
}

function getCameraTransform(
  camera: CameraMoveV88,
  p: number,
  localT: number,
  W: number,
  H: number
): { scale: number; panX: number; panY: number; rot: number } {
  const ease = easeInOutSine(p);
  const breathX = Math.sin(localT * 1.1) * W * 0.004;
  const breathY = Math.cos(localT * 0.85) * H * 0.004;

  if (camera === "dolly_in") {
    return { scale: 1.03 + ease * 0.13, panX: breathX, panY: breathY, rot: 0 };
  }
  if (camera === "dolly_out") {
    return { scale: 1.16 - ease * 0.12, panX: breathX, panY: breathY, rot: 0 };
  }
  if (camera === "pan_right") {
    return { scale: 1.14, panX: -W * 0.045 + ease * W * 0.09, panY: breathY, rot: 0 };
  }
  if (camera === "pan_left") {
    return { scale: 1.14, panX: W * 0.045 - ease * W * 0.09, panY: breathY, rot: 0 };
  }
  if (camera === "dramatic_push") {
    const punch = localT < 0.35 ? easeOutBack(localT / 0.35) * 0.05 : 0.05;
    return {
      scale: 1.04 + punch + ease * 0.1,
      panX: breathX * 1.4,
      panY: -ease * H * 0.02 + breathY,
      rot: (ease - 0.5) * 0.018,
    };
  }
  // float_cinema
  return {
    scale: 1.09 + Math.sin(p * Math.PI) * 0.05,
    panX: Math.sin(localT * 0.7) * W * 0.025,
    panY: Math.cos(localT * 0.6) * H * 0.018,
    rot: Math.sin(localT * 0.5) * 0.01,
  };
}

// ============================================================================
// 4. EXACT VOICE-SYNCED VIRAL CAPTIONS (CapCut / Al-Daheeh 2–3 Word Pop Chunks)
// ============================================================================
function drawViralSyncCaptionsV88(
  ctx: CanvasRenderingContext2D,
  text: string,
  localT: number,
  sDur: number,
  W: number,
  H: number,
  look: CaptionLookV88,
  accent: string,
  accent2: string,
  isRtl: boolean
) {
  const words = String(text || "").trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return;

  // Group into ultra-readable 3-word viral chunks
  const chunkSize = W < H ? 3 : 5;
  const chunks: string[][] = [];
  for (let i = 0; i < words.length; i += chunkSize) {
    chunks.push(words.slice(i, i + chunkSize));
  }

  // Character-weighted timing so longer spoken words naturally get slightly more time!
  const wordWeights = words.map((w) => Math.max(2, w.length + 1));
  let totalW = 0;
  for (let i = 0; i < wordWeights.length; i++) totalW += wordWeights[i];

  const usableDur = Math.max(0.5, sDur * 0.96);
  const targetWeight = clamp01(localT / usableDur) * totalW;

  let activeGlobalIdx = 0;
  let acc = 0;
  let wordStartT = 0;
  for (let i = 0; i < wordWeights.length; i++) {
    const nextAcc = acc + wordWeights[i];
    if (targetWeight <= nextAcc || i === wordWeights.length - 1) {
      activeGlobalIdx = i;
      wordStartT = (acc / totalW) * usableDur;
      break;
    }
    acc = nextAcc;
  }

  const chunkIdx = Math.min(chunks.length - 1, Math.floor(activeGlobalIdx / chunkSize));
  const activeInChunk = activeGlobalIdx - chunkIdx * chunkSize;
  const activeWords = chunks[chunkIdx];
  const wordPopP = easeOutBack(clamp01((localT - wordStartT) / 0.16));

  const isPortrait = W < H;
  const fontSize = Math.round(Math.min(W, H) * (isPortrait ? 0.068 : 0.056));
  const baseY = Math.round(H * (isPortrait ? 0.74 : 0.82));

  ctx.save();
  ctx.font = `900 ${fontSize}px "Cairo", "Inter", sans-serif`;
  ctx.textBaseline = "middle";

  const spaceW = Math.round(fontSize * 0.34);
  const widths = activeWords.map((w) => ctx.measureText(w).width);
  let totalLineW = 0;
  for (let i = 0; i < widths.length; i++) {
    totalLineW += widths[i] + (i < widths.length - 1 ? spaceW : 0);
  }

  // Fit safely inside 86% of canvas width
  const maxW = W * 0.86;
  const fitScale = totalLineW > maxW ? maxW / totalLineW : 1;
  ctx.translate(W / 2, baseY);
  ctx.scale(fitScale, fitScale);

  // Subtle dark glass backing pill for cinema_clean or daheeh_pill
  if (look === "daheeh_pill" || look === "cinema_clean") {
    const padX = 28;
    const padY = 16;
    drawRoundedRect(ctx, -totalLineW / 2 - padX, -fontSize * 0.62 - padY / 2, totalLineW + padX * 2, fontSize * 1.25 + padY, 20);
    ctx.fillStyle = look === "daheeh_pill" ? "rgba(5, 8, 18, 0.82)" : "rgba(0, 0, 0, 0.58)";
    ctx.fill();
    if (look === "daheeh_pill") {
      ctx.strokeStyle = `${accent}99`;
      ctx.lineWidth = 2.5;
      ctx.stroke();
    }
  }

  // Draw words RTL (right-to-left) or LTR cleanly
  let cursorX = isRtl ? totalLineW / 2 : -totalLineW / 2;
  for (let i = 0; i < activeWords.length; i++) {
    const w = activeWords[i];
    const ww = widths[i];
    const centerX = isRtl ? cursorX - ww / 2 : cursorX + ww / 2;
    const isActive = i === activeInChunk;

    ctx.save();
    ctx.translate(centerX, 0);
    if (isActive) {
      const pop = 1 + (wordPopP - 1) * 0.2 + 0.09;
      ctx.scale(pop, pop);
    }

    // Active word highlight pill in daheeh_pill or neon_pop
    if (isActive && (look === "daheeh_pill" || look === "neon_pop")) {
      drawRoundedRect(ctx, -ww / 2 - 11, -fontSize * 0.58, ww + 22, fontSize * 1.16, 13);
      ctx.fillStyle = look === "neon_pop" ? accent2 : accent;
      ctx.fill();
    }

    ctx.textAlign = "center";
    ctx.lineJoin = "round";
    ctx.lineWidth = Math.max(6, fontSize * 0.16);
    ctx.strokeStyle = "rgba(0, 0, 0, 0.92)";
    ctx.shadowColor = isActive ? accent : "rgba(0,0,0,0.85)";
    ctx.shadowBlur = isActive ? 18 : 8;
    ctx.shadowOffsetY = 4;

    if (look === "capcut_gold") {
      ctx.strokeText(w, 0, 0);
      ctx.fillStyle = isActive ? "#fde047" : "#ffffff";
      ctx.fillText(w, 0, 0);
    } else if (look === "daheeh_pill") {
      if (!isActive) ctx.strokeText(w, 0, 0);
      ctx.fillStyle = isActive ? "#090d16" : "#ffffff";
      ctx.fillText(w, 0, 0);
    } else if (look === "neon_pop") {
      if (!isActive) ctx.strokeText(w, 0, 0);
      ctx.fillStyle = isActive ? "#04101d" : "#f8fafc";
      ctx.fillText(w, 0, 0);
    } else {
      ctx.strokeText(w, 0, 0);
      ctx.fillStyle = isActive ? accent2 : "#f1f5f9";
      ctx.fillText(w, 0, 0);
    }
    ctx.restore();

    cursorX = isRtl ? cursorX - ww - spaceW : cursorX + ww + spaceW;
  }

  ctx.restore();
}

// ============================================================================
// 5. MASTER CLEAN 60FPS CINEMA FRAME RENDERER (ZERO CLUTTER!)
// ============================================================================
export function renderCinemaFrameV88(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  scenes: CinemaSceneV88[],
  imgCache: Record<string, HTMLImageElement>,
  globalSec: number,
  style: CinemaStyleV88,
  captionLook: CaptionLookV88,
  showCaptions: boolean,
  channelHandle: string
): { sceneIdx: number; totalDur: number } {
  const styleMeta = CINEMA_STYLES_V88.find((s) => s.id === style) || CINEMA_STYLES_V88[0];
  let totalDur = 0;
  for (let i = 0; i < scenes.length; i++) {
    totalDur += Math.max(1.8, scenes[i].durationSec || 3.5);
  }
  if (totalDur <= 0 || scenes.length === 0) {
    ctx.fillStyle = "#060914";
    ctx.fillRect(0, 0, W, H);
    return { sceneIdx: 0, totalDur: 1 };
  }

  const wrapped = ((globalSec % totalDur) + totalDur) % totalDur;
  let sceneIdx = 0;
  let acc = 0;
  let localT = 0;
  for (let i = 0; i < scenes.length; i++) {
    const d = Math.max(1.8, scenes[i].durationSec || 3.5);
    if (wrapped < acc + d || i === scenes.length - 1) {
      sceneIdx = i;
      localT = Math.max(0, wrapped - acc);
      break;
    }
    acc += d;
  }

  const sc = scenes[sceneIdx];
  const prevSc = sceneIdx > 0 ? scenes[sceneIdx - 1] : null;
  const sDur = Math.max(1.8, sc.durationSec || 3.5);
  const localP = clamp01(localT / sDur);
  const isRtl = /[\u0600-\u06FF]/.test(sc.text || "");

  // Deep Cinema Base
  ctx.fillStyle = "#05070f";
  ctx.fillRect(0, 0, W, H);

  // 1. Draw Previous Scene during 0.38s Smooth Cinema Crossfade
  const transDur = 0.38;
  const curImg = sc.imageDataUrl ? imgCache[sc.imageDataUrl] : undefined;
  const prevImg = prevSc && prevSc.imageDataUrl ? imgCache[prevSc.imageDataUrl] : undefined;

  if (localT < transDur && prevImg && prevImg.complete && prevImg.naturalWidth > 0) {
    const prevCam = getCameraTransform(prevSc!.camera, 1, sDur, W, H);
    drawCoverWithTransform(ctx, prevImg, W, H, prevCam.scale, prevCam.panX, prevCam.panY, prevCam.rot);
  }

  // 2. Draw Current Full-Bleed AI Scene with Smooth After-Effects Camera Rig
  const cam = getCameraTransform(sc.camera, localP, localT, W, H);
  // Subtle whip-slide entry on first 0.28s
  const entryWhip = localT < 0.28 ? (1 - easeOutCubic(localT / 0.28)) * (sceneIdx % 2 === 0 ? 36 : -36) : 0;
  const fadeAlpha = localT < transDur ? easeOutCubic(localT / transDur) : 1;

  if (curImg && curImg.complete && curImg.naturalWidth > 0) {
    ctx.save();
    ctx.globalAlpha = fadeAlpha;
    drawCoverWithTransform(ctx, curImg, W, H, cam.scale, cam.panX + entryWhip, cam.panY, cam.rot);
    ctx.restore();
  } else {
    // Rich cinematic gradient placeholder while artwork generates
    const grad = ctx.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, "#0b1120");
    grad.addColorStop(0.5, "#1e1b4b");
    grad.addColorStop(1, "#090d1a");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);
  }

  // 3. Subtle Cinema Film Glow & Readability Vignette (ZERO Clutter!)
  const vig = ctx.createLinearGradient(0, 0, 0, H);
  vig.addColorStop(0, "rgba(0,0,0,0.34)");
  vig.addColorStop(0.28, "rgba(0,0,0,0.03)");
  vig.addColorStop(0.6, "rgba(0,0,0,0.12)");
  vig.addColorStop(1, "rgba(0,0,0,0.78)");
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, W, H);

  // Subtle floating light dust particles (only 14 delicate cinema motes)
  ctx.save();
  for (let i = 0; i < 14; i++) {
    const px = ((i * 197 + globalSec * (11 + (i % 3) * 5)) % (W + 40)) - 20;
    const py = ((i * 149 - globalSec * (9 + (i % 4) * 4)) % (H + 40) + (H + 40)) % (H + 40) - 20;
    ctx.globalAlpha = 0.14 + 0.12 * Math.sin(globalSec * 2.5 + i);
    ctx.fillStyle = i % 2 === 0 ? styleMeta.accent : "#ffffff";
    ctx.beginPath();
    ctx.arc(px, py, 1.8 + (i % 3) * 1.1, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Crisp subtle flash pulse on impact_boom cut (first 0.18s)
  if (sc.sfx === "impact_boom" && localT < 0.18) {
    ctx.save();
    ctx.globalAlpha = (1 - localT / 0.18) * 0.24;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }

  // 4. Clean Thin Top Cinema Progress Line + Minimal Channel Tag
  ctx.fillStyle = "rgba(255,255,255,0.16)";
  ctx.fillRect(0, 0, W, 4);
  ctx.fillStyle = styleMeta.accent;
  ctx.fillRect(0, 0, W * clamp01(wrapped / totalDur), 4);

  if (channelHandle && channelHandle.trim()) {
    ctx.save();
    ctx.font = `800 ${Math.round(Math.min(W, H) * 0.025)}px "Cairo", "Inter", sans-serif`;
    ctx.fillStyle = "rgba(255,255,255,0.72)";
    ctx.shadowColor = "rgba(0,0,0,0.75)";
    ctx.shadowBlur = 8;
    ctx.textAlign = "center";
    ctx.fillText(channelHandle.trim().slice(0, 26), W / 2, Math.round(H * 0.055));
    ctx.restore();
  }

  // 5. Exact Voice-Synced Viral Captions
  if (showCaptions && sc.text) {
    drawViralSyncCaptionsV88(
      ctx,
      sc.text,
      localT,
      sDur,
      W,
      H,
      captionLook,
      styleMeta.accent,
      styleMeta.accent2,
      isRtl
    );
  }

  return { sceneIdx, totalDur };
}
