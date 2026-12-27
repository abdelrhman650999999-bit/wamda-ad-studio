// ============================================================================
// WAMDA AD STUDIO V96 — ULTIMATE MASTER ENGINE
// Keyframes, Speed Ramp, Live Chroma Key, Focal Point Smart Crop,
// Spotlight / Privacy Blur / Animated Callouts, SRT Import/Export + Karaoke,
// and Auto-Save Project Drafts (100% Client-Side, Mobile-First, ZERO MUSIC)
// ============================================================================

export type SpeedRampPresetV96 =
  | "none"
  | "montageHero"
  | "bulletTime"
  | "flashIn"
  | "jumpOut";

export const SPEED_RAMP_OPTIONS_V96: Array<{
  id: SpeedRampPresetV96;
  icon: string;
  ar: string;
  en: string;
}> = [
  { id: "none", icon: "⏹️", ar: "عادي ثابت", en: "Constant" },
  { id: "montageHero", icon: "⚡", ar: "سريع ← بطيء ← سريع", en: "Hero Ramp" },
  { id: "bulletTime", icon: "🎯", ar: "سلو موشن بالمنتصف", en: "Bullet Time" },
  { id: "flashIn", icon: "🚀", ar: "دخول سريع ثم طبيعي", en: "Flash In" },
  { id: "jumpOut", icon: "💨", ar: "طبيعي ثم تسريع خروج", en: "Jump Out" },
];

export function computeSpeedRampMultiplierV96(
  preset: SpeedRampPresetV96,
  localP: number
): number {
  const p = Math.max(0, Math.min(1, localP));
  if (preset === "none") return 1;
  if (preset === "montageHero") {
    // Fast 2.2x at start/end, dramatic 0.45x slow-mo in middle
    if (p < 0.25) return 2.2 - (p / 0.25) * 1.75;
    if (p < 0.72) return 0.45;
    return 0.45 + ((p - 0.72) / 0.28) * 1.75;
  }
  if (preset === "bulletTime") {
    if (p < 0.3) return 1.0 - (p / 0.3) * 0.65;
    if (p < 0.7) return 0.35;
    return 0.35 + ((p - 0.7) / 0.3) * 0.65;
  }
  if (preset === "flashIn") {
    return p < 0.35 ? 2.4 - (p / 0.35) * 1.4 : 1.0;
  }
  if (preset === "jumpOut") {
    return p > 0.65 ? 1.0 + ((p - 0.65) / 0.35) * 1.5 : 1.0;
  }
  return 1;
}

export type KeyframeEasingV96 = "linear" | "easeInOut" | "easeOutBack";

export interface KeyframeConfigV96 {
  enabled: boolean;
  startScale: number; // 0.6 .. 2.0
  endScale: number;
  startX: number; // -40 .. 40 (% of width)
  endX: number;
  startY: number; // -40 .. 40 (% of height)
  endY: number;
  startOpacity: number; // 0.2 .. 1.0
  endOpacity: number;
  easing: KeyframeEasingV96;
}

export const DEFAULT_KEYFRAME_V96: KeyframeConfigV96 = {
  enabled: false,
  startScale: 1.0,
  endScale: 1.24,
  startX: 0,
  endX: 0,
  startY: 0,
  endY: -4,
  startOpacity: 1,
  endOpacity: 1,
  easing: "easeInOut",
};

export function evaluateKeyframeV96(
  cfg: KeyframeConfigV96,
  localP: number,
  W: number,
  H: number
): { scale: number; tx: number; ty: number; opacity: number } {
  if (!cfg.enabled) return { scale: 1, tx: 0, ty: 0, opacity: 1 };
  const t0 = Math.max(0, Math.min(1, localP));
  let e = t0;
  if (cfg.easing === "easeInOut") {
    e = t0 < 0.5 ? 2 * t0 * t0 : 1 - Math.pow(-2 * t0 + 2, 2) / 2;
  } else if (cfg.easing === "easeOutBack") {
    const c1 = 1.70158;
    const c3 = c1 + 1;
    e = 1 + c3 * Math.pow(t0 - 1, 3) + c1 * Math.pow(t0 - 1, 2);
  }
  const lerp = (a: number, b: number) => a + (b - a) * e;
  return {
    scale: Math.max(0.4, Math.min(3, lerp(cfg.startScale, cfg.endScale))),
    tx: (lerp(cfg.startX, cfg.endX) / 100) * W,
    ty: (lerp(cfg.startY, cfg.endY) / 100) * H,
    opacity: Math.max(0.1, Math.min(1, lerp(cfg.startOpacity, cfg.endOpacity))),
  };
}

export interface FocalPointV96 {
  x: number; // 0..100 (50 = center)
  y: number; // 0..100 (50 = center)
}

export const FOCAL_PRESETS_V96: Array<{
  labelAr: string;
  labelEn: string;
  x: number;
  y: number;
}> = [
  { labelAr: "🎯 وسط", labelEn: "Center", x: 50, y: 50 },
  { labelAr: "👤 أعلى (الوجه)", labelEn: "Top/Face", x: 50, y: 22 },
  { labelAr: "➡️ يمين", labelEn: "Right", x: 80, y: 50 },
  { labelAr: "⬅️ شمال", labelEn: "Left", x: 20, y: 50 },
  { labelAr: "⬇️ أسفل", labelEn: "Bottom", x: 50, y: 78 },
];

export interface ChromaKeyConfigV96 {
  enabled: boolean;
  color: "green" | "blue";
  tolerance: number; // 20..120
  smoothness: number; // 5..60
}

export const DEFAULT_CHROMA_V96: ChromaKeyConfigV96 = {
  enabled: false,
  color: "green",
  tolerance: 58,
  smoothness: 24,
};

let chromaOffscreenCanvas: HTMLCanvasElement | null = null;

/**
 * Real-time mobile-friendly Chroma Key (Green / Blue screen removal)
 * Runs on a capped offscreen buffer (max 480px wide) to maintain 60fps on Android phones.
 */
export function renderChromaKeyedBufferV96(
  media: HTMLVideoElement | HTMLImageElement,
  mw: number,
  mh: number,
  cfg: ChromaKeyConfigV96
): HTMLCanvasElement | null {
  if (!cfg.enabled || !mw || !mh || typeof document === "undefined") return null;
  const maxW = 480;
  const scale = mw > maxW ? maxW / mw : 1;
  const cw = Math.max(16, Math.round(mw * scale));
  const ch = Math.max(16, Math.round(mh * scale));

  if (!chromaOffscreenCanvas) {
    chromaOffscreenCanvas = document.createElement("canvas");
  }
  if (chromaOffscreenCanvas.width !== cw || chromaOffscreenCanvas.height !== ch) {
    chromaOffscreenCanvas.width = cw;
    chromaOffscreenCanvas.height = ch;
  }
  const cctx = chromaOffscreenCanvas.getContext("2d", { willReadFrequently: true });
  if (!cctx) return null;

  try {
    cctx.clearRect(0, 0, cw, ch);
    cctx.drawImage(media, 0, 0, cw, ch);
    const imgData = cctx.getImageData(0, 0, cw, ch);
    const d = imgData.data;
    const tol = cfg.tolerance;
    const smooth = Math.max(4, cfg.smoothness);
    const isGreen = cfg.color === "green";

    for (let i = 0; i < d.length; i += 4) {
      const r = d[i];
      const g = d[i + 1];
      const b = d[i + 2];
      // Dominance metric for green or blue screen
      const dominance = isGreen ? g - Math.max(r, b) : b - Math.max(r, g);
      const minChannel = isGreen ? g : b;
      if (minChannel > 65 && dominance > tol - smooth) {
        if (dominance >= tol) {
          d[i + 3] = 0;
        } else {
          const ratio = (tol - dominance) / smooth;
          d[i + 3] = Math.round(d[i + 3] * Math.max(0, Math.min(1, ratio)));
          // Spill suppression
          if (isGreen) d[i + 1] = Math.min(g, Math.max(r, b));
          else d[i + 2] = Math.min(b, Math.max(r, g));
        }
      }
    }
    cctx.putImageData(imgData, 0, 0);
    return chromaOffscreenCanvas;
  } catch {
    return null;
  }
}

export interface ExplainOverlayV96 {
  spotlightEnabled: boolean;
  spotlightX: number; // 0..100
  spotlightY: number; // 0..100
  spotlightRadius: number; // 10..45 (% of min dim)
  blurEnabled: boolean;
  blurX: number; // 0..100
  blurY: number; // 0..100
  blurW: number; // 8..60
  blurH: number; // 6..40
  blurMode: "mosaic" | "blur";
  calloutEnabled: boolean;
  calloutStyle: "arrow" | "circle" | "box";
  calloutX: number; // 0..100
  calloutY: number; // 0..100
  calloutText: string;
}

export const DEFAULT_EXPLAIN_V96: ExplainOverlayV96 = {
  spotlightEnabled: false,
  spotlightX: 50,
  spotlightY: 45,
  spotlightRadius: 22,
  blurEnabled: false,
  blurX: 50,
  blurY: 70,
  blurW: 32,
  blurH: 12,
  blurMode: "mosaic",
  calloutEnabled: false,
  calloutStyle: "arrow",
  calloutX: 55,
  calloutY: 42,
  calloutText: "ركز هنا!",
};

let blurTmpCanvas: HTMLCanvasElement | null = null;

export function drawExplainAndPrivacyOverlaysV96(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  t: number,
  cfg: ExplainOverlayV96
) {
  // 1) Privacy Blur / Pixelated Mosaic Box (hides phone numbers, plates, faces)
  if (cfg.blurEnabled && typeof document !== "undefined") {
    const bw = Math.max(24, Math.round((cfg.blurW / 100) * W));
    const bh = Math.max(18, Math.round((cfg.blurH / 100) * H));
    const bx = Math.max(0, Math.min(W - bw, Math.round((cfg.blurX / 100) * W - bw / 2)));
    const by = Math.max(0, Math.min(H - bh, Math.round((cfg.blurY / 100) * H - bh / 2)));

    ctx.save();
    if (cfg.blurMode === "mosaic") {
      if (!blurTmpCanvas) blurTmpCanvas = document.createElement("canvas");
      const tinyW = Math.max(6, Math.round(bw / 14));
      const tinyH = Math.max(4, Math.round(bh / 14));
      blurTmpCanvas.width = tinyW;
      blurTmpCanvas.height = tinyH;
      const bctx = blurTmpCanvas.getContext("2d");
      if (bctx) {
        bctx.imageSmoothingEnabled = false;
        bctx.drawImage(ctx.canvas, bx, by, bw, bh, 0, 0, tinyW, tinyH);
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(blurTmpCanvas, 0, 0, tinyW, tinyH, bx, by, bw, bh);
        ctx.imageSmoothingEnabled = true;
      }
    } else {
      ctx.beginPath();
      ctx.rect(bx, by, bw, bh);
      ctx.clip();
      ctx.filter = "blur(16px)";
      ctx.drawImage(ctx.canvas, 0, 0);
      ctx.filter = "none";
    }
    ctx.strokeStyle = "rgba(255,255,255,0.22)";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(bx, by, bw, bh);
    ctx.restore();
  }

  // 2) Cinematic Spotlight Mask (dims everything except circular focus area)
  if (cfg.spotlightEnabled) {
    const cx = (cfg.spotlightX / 100) * W;
    const cy = (cfg.spotlightY / 100) * H;
    const r = (cfg.spotlightRadius / 100) * Math.min(W, H);
    ctx.save();
    const grad = ctx.createRadialGradient(cx, cy, r * 0.72, cx, cy, r * 1.35);
    grad.addColorStop(0, "rgba(0,0,0,0)");
    grad.addColorStop(0.75, "rgba(0,0,0,0.45)");
    grad.addColorStop(1, "rgba(0,0,0,0.82)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);
    // Subtle glowing ring around spotlight
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(250, 204, 21, ${0.55 + Math.sin(t * 5) * 0.25})`;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();
  }

  // 3) Animated Callout (Pulsing Arrow / Circle / Highlight Box + Label)
  if (cfg.calloutEnabled) {
    const cx = (cfg.calloutX / 100) * W;
    const cy = (cfg.calloutY / 100) * H;
    const pulse = 1 + Math.sin(t * 7) * 0.08;
    const unit = Math.min(W, H);

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(pulse, pulse);
    ctx.shadowColor = "rgba(0,0,0,0.75)";
    ctx.shadowBlur = 12;

    if (cfg.calloutStyle === "circle") {
      const rad = unit * 0.1;
      ctx.beginPath();
      ctx.arc(0, 0, rad, 0, Math.PI * 2);
      ctx.strokeStyle = "#f43f5e";
      ctx.lineWidth = 6;
      ctx.stroke();
    } else if (cfg.calloutStyle === "box") {
      const bw = unit * 0.28;
      const bh = unit * 0.14;
      ctx.strokeStyle = "#facc15";
      ctx.lineWidth = 5;
      ctx.strokeRect(-bw / 2, -bh / 2, bw, bh);
    } else {
      // Bold animated pointing arrow
      const len = unit * 0.15;
      ctx.strokeStyle = "#facc15";
      ctx.fillStyle = "#facc15";
      ctx.lineWidth = 7;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(len * 0.9, -len * 0.9);
      ctx.lineTo(0, 0);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(len * 0.38, -len * 0.06);
      ctx.lineTo(len * 0.06, -len * 0.38);
      ctx.closePath();
      ctx.fill();
    }

    if (cfg.calloutText.trim()) {
      const fs = Math.round(unit * 0.036);
      ctx.font = `900 ${fs}px "Cairo", "Inter", sans-serif`;
      const txt = cfg.calloutText.trim().slice(0, 28);
      const tw = ctx.measureText(txt).width;
      const pillW = tw + 24;
      const pillH = fs + 14;
      const py = -unit * 0.17;
      ctx.fillStyle = "rgba(15, 23, 42, 0.92)";
      ctx.strokeStyle = "#facc15";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-pillW / 2, py - pillH / 2, pillW, pillH, 10);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#ffffff";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(txt, 0, py + 1);
    }
    ctx.restore();
  }
}

// ============================================================================
// SRT IMPORT / EXPORT + WORD-BY-WORD KARAOKE CAPTION RENDERER
// ============================================================================

function parseSrtTimeToSec(ts: string): number {
  const m = ts.trim().match(/(\d{1,2}):(\d{2}):(\d{2})[,.](\d{1,3})/);
  if (!m) return 0;
  return (
    parseInt(m[1], 10) * 3600 +
    parseInt(m[2], 10) * 60 +
    parseInt(m[3], 10) +
    parseInt(m[4].padEnd(3, "0"), 10) / 1000
  );
}

function fmtSecToSrtTime(sec: number): string {
  const s = Math.max(0, sec);
  const hh = Math.floor(s / 3600);
  const mm = Math.floor((s % 3600) / 60);
  const ss = Math.floor(s % 60);
  const ms = Math.round((s - Math.floor(s)) * 1000) % 1000;
  return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}:${String(
    ss
  ).padStart(2, "0")},${String(ms).padStart(3, "0")}`;
}

export interface SimpleCaptionV96 {
  id: string;
  text: string;
  startSec: number;
  endSec: number;
  yPct: number;
  fontSize: number;
  color: string;
}

export function parseSrtToCaptionsV96(srtRaw: string): SimpleCaptionV96[] {
  const blocks = srtRaw
    .replace(/\r\n/g, "\n")
    .trim()
    .split(/\n{2,}/);
  const out: SimpleCaptionV96[] = [];
  for (let i = 0; i < blocks.length; i++) {
    const lines = blocks[i].split("\n").map((l) => l.trim()).filter(Boolean);
    if (lines.length < 2) continue;
    const timeLineIdx = lines.findIndex((l) => l.includes("-->"));
    if (timeLineIdx < 0) continue;
    const [a, b] = lines[timeLineIdx].split("-->");
    const startSec = parseSrtTimeToSec(a || "");
    const endSec = Math.max(startSec + 0.5, parseSrtTimeToSec(b || ""));
    const text = lines.slice(timeLineIdx + 1).join(" ").trim();
    if (!text) continue;
    out.push({
      id: `srt-${Date.now()}-${i}`,
      text,
      startSec: Number(startSec.toFixed(2)),
      endSec: Number(endSec.toFixed(2)),
      yPct: 76,
      fontSize: 42,
      color: "#ffffff",
    });
  }
  return out;
}

export function exportCaptionsToSrtV96(
  captions: Array<{ text: string; startSec: number; endSec: number }>
): string {
  return captions
    .filter((c) => c.text.trim())
    .map(
      (c, idx) =>
        `${idx + 1}\n${fmtSecToSrtTime(c.startSec)} --> ${fmtSecToSrtTime(
          c.endSec
        )}\n${c.text.trim()}\n`
    )
    .join("\n");
}

/**
 * Word-by-word Viral Karaoke Highlight (RTL-aware Arabic + English)
 */
export function drawKaraokeCaptionV96(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  barOffset: number,
  timeSec: number,
  cap: { text: string; startSec: number; endSec: number; yPct: number; fontSize: number; color: string },
  accentColor = "#facc15"
) {
  const words = cap.text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return;

  const dur = Math.max(0.2, cap.endSec - cap.startSec);
  const progress = Math.max(0, Math.min(0.999, (timeSec - cap.startSec) / dur));
  const activeWordIdx = Math.floor(progress * words.length);
  const isArabic = /[\u0600-\u06FF]/.test(cap.text);

  const fs = Math.round((cap.fontSize / 1080) * Math.min(W, H) * 1.15);
  ctx.save();
  ctx.font = `900 ${fs}px "Cairo", "Inter", sans-serif`;
  ctx.textBaseline = "middle";
  ctx.textAlign = "center";

  // Wrap into max 2 lines of ~4 words each for mobile readability
  const maxLineW = W * 0.86;
  const lines: Array<Array<{ word: string; idx: number }>> = [];
  let curLine: Array<{ word: string; idx: number }> = [];
  let curW = 0;
  const spaceW = fs * 0.36;

  for (let i = 0; i < words.length; i++) {
    const ww = ctx.measureText(words[i]).width + spaceW;
    if (curLine.length > 0 && curW + ww > maxLineW) {
      lines.push(curLine);
      curLine = [{ word: words[i], idx: i }];
      curW = ww;
    } else {
      curLine.push({ word: words[i], idx: i });
      curW += ww;
    }
  }
  if (curLine.length > 0) lines.push(curLine);

  const baseY =
    barOffset + (cap.yPct / 100) * (H - barOffset * 2) - ((lines.length - 1) * fs * 1.35) / 2;

  for (let li = 0; li < lines.length; li++) {
    const row = isArabic ? [...lines[li]].reverse() : lines[li];
    const widths = row.map((item) => ctx.measureText(item.word).width);
    const totalW = widths.reduce((a, b) => a + b, 0) + Math.max(0, row.length - 1) * spaceW;
    let x = W / 2 - totalW / 2;
    const y = baseY + li * fs * 1.38;

    for (let wi = 0; wi < row.length; wi++) {
      const item = row[wi];
      const wWidth = widths[wi];
      const cx = x + wWidth / 2;
      const isActive = item.idx === activeWordIdx;

      ctx.save();
      ctx.translate(cx, y);
      if (isActive) {
        ctx.scale(1.12, 1.12);
        const padX = fs * 0.22;
        const padY = fs * 0.16;
        ctx.fillStyle = accentColor;
        ctx.beginPath();
        ctx.roundRect(-wWidth / 2 - padX, -fs / 2 - padY, wWidth + padX * 2, fs + padY * 2, 12);
        ctx.fill();
        ctx.fillStyle = "#09090b";
        ctx.fillText(item.word, 0, 2);
      } else {
        ctx.lineWidth = Math.max(4, fs * 0.14);
        ctx.strokeStyle = "rgba(0,0,0,0.92)";
        ctx.strokeText(item.word, 0, 2);
        ctx.fillStyle = item.idx < activeWordIdx ? "#e2e8f0" : cap.color || "#ffffff";
        ctx.fillText(item.word, 0, 2);
      }
      ctx.restore();

      x += wWidth + spaceW;
    }
  }
  ctx.restore();
}

// ============================================================================
// AUTO-SAVE PROJECT DRAFTS (localStorage)
// ============================================================================

export const WAMDA_MONTAGE_DRAFT_KEY_V96 = "wamda_montage_v96_draft_v1";

export interface MontageDraftPayloadV96 {
  savedAt: string;
  ratio: string;
  quality: "720p" | "1080p";
  v69Lut: string;
  vfxOverlay: string;
  viralSticker: string;
  voiceFxPreset: string;
  waveformStyle: string;
  layoutFxV95: string;
  introHookTitle: string;
  outroCardEnabled: boolean;
  speakerNameV95: string;
  speakerRoleV95: string;
  tickerTextV95: string;
  watermarkText: string;
  cinemaBars: boolean;
  brightness: number;
  contrast: number;
  saturation: number;
  vignette: number;
  speedRampV96: SpeedRampPresetV96;
  keyframeV96: KeyframeConfigV96;
  focalPointV96: FocalPointV96;
  chromaV96: ChromaKeyConfigV96;
  explainV96: ExplainOverlayV96;
  karaokeEnabledV96: boolean;
  karaokeColorV96: string;
  captions: Array<Record<string, unknown>>;
  customSfxMarkers: Array<{ id: string; timeSec: number; kind: string }>;
}

export function saveMontageDraftV96(payload: MontageDraftPayloadV96): boolean {
  try {
    if (typeof window === "undefined") return false;
    window.localStorage.setItem(WAMDA_MONTAGE_DRAFT_KEY_V96, JSON.stringify(payload));
    return true;
  } catch {
    return false;
  }
}

export function loadMontageDraftV96(): MontageDraftPayloadV96 | null {
  try {
    if (typeof window === "undefined") return null;
    const raw = window.localStorage.getItem(WAMDA_MONTAGE_DRAFT_KEY_V96);
    if (!raw) return null;
    return JSON.parse(raw) as MontageDraftPayloadV96;
  } catch {
    return null;
  }
}

export function clearMontageDraftV96(): void {
  try {
    if (typeof window !== "undefined") {
      window.localStorage.removeItem(WAMDA_MONTAGE_DRAFT_KEY_V96);
    }
  } catch {
    // ignore
  }
}
