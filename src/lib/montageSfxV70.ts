// V92: PURE WEBAUDIO HOLLYWOOD & YOUTUBE SFX ENGINE FOR MONTAGE STUDIO
// 14 Synthesized Pro Sound Effects (ZERO MUSIC • Works Live & Inside Exported MP4/WebM)

export type SfxKindV70 =
  | "whoosh"
  | "pop"
  | "boom"
  | "shutter"
  | "glitch"
  | "riser"
  | "swooshFast"
  | "ding"
  | "typeClick"
  | "cashRegister"
  | "heartbeat"
  | "thunder"
  | "laserZap"
  | "applause";

export const SFX_LIBRARY_V92: Array<{
  id: SfxKindV70;
  ar: string;
  en: string;
  icon: string;
}> = [
  { id: "boom", ar: "ضربة سينمائية Boom", en: "Cinema Boom", icon: "💥" },
  { id: "whoosh", ar: "انتقال هواء Whoosh", en: "Air Whoosh", icon: "💨" },
  { id: "swooshFast", ar: "سويش خاطف سريع", en: "Whip Swoosh", icon: "⚡" },
  { id: "pop", ar: "فرقعة كابشن Pop", en: "Caption Pop", icon: "🫧" },
  { id: "shutter", ar: "فلاش كاميرا Shutter", en: "Camera Shutter", icon: "📸" },
  { id: "glitch", ar: "تشويش رقمي Glitch", en: "Digital Glitch", icon: "📺" },
  { id: "riser", ar: "تصاعد تشويقي Riser", en: "Tension Riser", icon: "📈" },
  { id: "ding", ar: "رنة فكرة ذكية Ding", en: "Smart Ding", icon: "🔔" },
  { id: "typeClick", ar: "نقرة آلة كاتبة", en: "Typewriter", icon: "⌨️" },
  { id: "cashRegister", ar: "صوت مبيعات كاشير", en: "Cash Cha-Ching", icon: "💰" },
  { id: "heartbeat", ar: "نبض قلب درامي", en: "Heartbeat", icon: "💓" },
  { id: "thunder", ar: "رعد سينمائي ضخم", en: "Cinema Thunder", icon: "🌩️" },
  { id: "laserZap", ar: "ليزر سايبر Zap", en: "Cyber Zap", icon: "🔫" },
  { id: "applause", ar: "تصفيق جمهور حي", en: "Crowd Applause", icon: "👏" },
];

let previewCtxV92: AudioContext | null = null;

export function previewSingleSfxV92(kind: SfxKindV70, volume = 1.0) {
  if (typeof window === "undefined") return;
  try {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    if (!previewCtxV92) previewCtxV92 = new AC();
    if (previewCtxV92.state === "suspended") previewCtxV92.resume().catch(() => {});
    playCinemaSfxV70(previewCtxV92, previewCtxV92.destination, previewCtxV92.currentTime + 0.01, kind, volume);
  } catch {
    // ignore
  }
}

function makeNoiseBuffer(ctx: AudioContext, durSec: number): AudioBuffer {
  const len = Math.max(1, Math.floor(ctx.sampleRate * durSec));
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  return buf;
}

export function playCinemaSfxV70(
  ctx: AudioContext,
  dest: AudioNode,
  when: number,
  kind: SfxKindV70,
  volume = 1
) {
  try {
    const t0 = Math.max(ctx.currentTime + 0.005, when);
    const v = Math.max(0.05, Math.min(1.5, volume));

    if (kind === "pop") {
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(340, t0);
      osc.frequency.exponentialRampToValueAtTime(920, t0 + 0.045);
      osc.frequency.exponentialRampToValueAtTime(520, t0 + 0.085);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, t0);
      g.gain.linearRampToValueAtTime(0.18 * v, t0 + 0.012);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.095);
      osc.connect(g); g.connect(dest);
      osc.start(t0); osc.stop(t0 + 0.11);
      return;
    }

    if (kind === "boom") {
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(150, t0);
      osc.frequency.exponentialRampToValueAtTime(36, t0 + 0.32);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, t0);
      g.gain.linearRampToValueAtTime(0.32 * v, t0 + 0.018);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.38);
      osc.connect(g); g.connect(dest);
      osc.start(t0); osc.stop(t0 + 0.4);
      return;
    }

    if (kind === "shutter") {
      const src = ctx.createBufferSource();
      src.buffer = makeNoiseBuffer(ctx, 0.09);
      const flt = ctx.createBiquadFilter();
      flt.type = "highpass"; flt.frequency.setValueAtTime(2400, t0);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.24 * v, t0);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.085);
      src.connect(flt); flt.connect(g); g.connect(dest);
      src.start(t0); src.stop(t0 + 0.09);
      return;
    }

    if (kind === "glitch") {
      const osc = ctx.createOscillator();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(980, t0);
      osc.frequency.setValueAtTime(260, t0 + 0.04);
      osc.frequency.setValueAtTime(1420, t0 + 0.08);
      osc.frequency.setValueAtTime(180, t0 + 0.13);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.16 * v, t0);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.18);
      osc.connect(g); g.connect(dest);
      osc.start(t0); osc.stop(t0 + 0.19);
      return;
    }

    if (kind === "riser") {
      const dur = 0.85;
      const src = ctx.createBufferSource();
      src.buffer = makeNoiseBuffer(ctx, dur);
      const flt = ctx.createBiquadFilter();
      flt.type = "bandpass";
      flt.frequency.setValueAtTime(220, t0);
      flt.frequency.exponentialRampToValueAtTime(3400, t0 + dur);
      flt.Q.value = 3.2;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.005, t0);
      g.gain.exponentialRampToValueAtTime(0.26 * v, t0 + dur - 0.04);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
      src.connect(flt); flt.connect(g); g.connect(dest);
      src.start(t0); src.stop(t0 + dur + 0.02);
      return;
    }

    if (kind === "swooshFast") {
      const dur = 0.19;
      const src = ctx.createBufferSource();
      src.buffer = makeNoiseBuffer(ctx, dur);
      const flt = ctx.createBiquadFilter();
      flt.type = "bandpass";
      flt.frequency.setValueAtTime(2800, t0);
      flt.frequency.exponentialRampToValueAtTime(320, t0 + dur);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.26 * v, t0);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
      src.connect(flt); flt.connect(g); g.connect(dest);
      src.start(t0); src.stop(t0 + dur + 0.01);
      return;
    }

    if (kind === "ding") {
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(1568, t0);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.22 * v, t0);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.45);
      osc.connect(g); g.connect(dest);
      osc.start(t0); osc.stop(t0 + 0.46);
      return;
    }

    if (kind === "typeClick") {
      const src = ctx.createBufferSource();
      src.buffer = makeNoiseBuffer(ctx, 0.035);
      const flt = ctx.createBiquadFilter();
      flt.type = "bandpass"; flt.frequency.setValueAtTime(3200, t0);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.22 * v, t0);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.032);
      src.connect(flt); flt.connect(g); g.connect(dest);
      src.start(t0); src.stop(t0 + 0.04);
      return;
    }

    if (kind === "cashRegister") {
      [1318, 1760].forEach((freq, idx) => {
        const o = ctx.createOscillator();
        o.type = "triangle";
        o.frequency.setValueAtTime(freq, t0 + idx * 0.08);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.22 * v, t0 + idx * 0.08);
        g.gain.exponentialRampToValueAtTime(0.001, t0 + idx * 0.08 + 0.35);
        o.connect(g); g.connect(dest);
        o.start(t0 + idx * 0.08); o.stop(t0 + idx * 0.08 + 0.36);
      });
      return;
    }

    if (kind === "heartbeat") {
      [0, 0.24].forEach((off) => {
        const o = ctx.createOscillator();
        o.type = "sine";
        o.frequency.setValueAtTime(88, t0 + off);
        o.frequency.exponentialRampToValueAtTime(38, t0 + off + 0.14);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.3 * v, t0 + off);
        g.gain.exponentialRampToValueAtTime(0.001, t0 + off + 0.16);
        o.connect(g); g.connect(dest);
        o.start(t0 + off); o.stop(t0 + off + 0.18);
      });
      return;
    }

    if (kind === "thunder") {
      const dur = 1.1;
      const src = ctx.createBufferSource();
      src.buffer = makeNoiseBuffer(ctx, dur);
      const flt = ctx.createBiquadFilter();
      flt.type = "lowpass";
      flt.frequency.setValueAtTime(480, t0);
      flt.frequency.exponentialRampToValueAtTime(90, t0 + dur);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.32 * v, t0);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
      src.connect(flt); flt.connect(g); g.connect(dest);
      src.start(t0); src.stop(t0 + dur + 0.02);
      return;
    }

    if (kind === "laserZap") {
      const o = ctx.createOscillator();
      o.type = "sawtooth";
      o.frequency.setValueAtTime(1600, t0);
      o.frequency.exponentialRampToValueAtTime(140, t0 + 0.16);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.18 * v, t0);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.17);
      o.connect(g); g.connect(dest);
      o.start(t0); o.stop(t0 + 0.18);
      return;
    }

    if (kind === "applause") {
      const dur = 0.95;
      const src = ctx.createBufferSource();
      src.buffer = makeNoiseBuffer(ctx, dur);
      const flt = ctx.createBiquadFilter();
      flt.type = "bandpass"; flt.frequency.setValueAtTime(1250, t0); flt.Q.value = 0.7;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.01, t0);
      g.gain.linearRampToValueAtTime(0.2 * v, t0 + 0.15);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
      src.connect(flt); flt.connect(g); g.connect(dest);
      src.start(t0); src.stop(t0 + dur + 0.02);
      return;
    }

    // Default: Cinema Whoosh
    const dur = 0.32;
    const noise = ctx.createBufferSource();
    noise.buffer = makeNoiseBuffer(ctx, dur);
    const flt = ctx.createBiquadFilter();
    flt.type = "bandpass";
    flt.frequency.setValueAtTime(280, t0);
    flt.frequency.exponentialRampToValueAtTime(1850, t0 + dur * 0.5);
    flt.frequency.exponentialRampToValueAtTime(360, t0 + dur);
    flt.Q.value = 1.6;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, t0);
    g.gain.linearRampToValueAtTime(0.22 * v, t0 + dur * 0.45);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    noise.connect(flt); flt.connect(g); g.connect(dest);
    noise.start(t0); noise.stop(t0 + dur + 0.02);
  } catch {
    // Ignore audio context edge errors
  }
}

export function transitionToSfxKindV70(trans: string): SfxKindV70 {
  if (trans === "flash" || trans === "shutter") return "shutter";
  if (trans === "glitch") return "glitch";
  if (trans === "zoom" || trans === "spinZoom") return "boom";
  return "whoosh";
}

export function scheduleAllAutoSfxV70(
  ctx: AudioContext,
  dest: AudioNode,
  baseTime: number,
  clipDurations: number[],
  transitions: string[],
  captionStarts: number[],
  customMarkers?: Array<{ timeSec: number; kind: SfxKindV70 }>
) {
  playCinemaSfxV70(ctx, dest, baseTime + 0.08, "boom", 0.9);

  let cursor = 0;
  for (let i = 0; i < clipDurations.length; i++) {
    cursor += clipDurations[i];
    if (i < clipDurations.length - 1) {
      const tr = transitions[i] || "whip";
      if (tr !== "cut") {
        const kind = transitionToSfxKindV70(tr);
        playCinemaSfxV70(ctx, dest, baseTime + Math.max(0.15, cursor - 0.14), kind, 0.95);
        if (kind === "boom") {
          playCinemaSfxV70(ctx, dest, baseTime + Math.max(0.15, cursor - 0.16), "whoosh", 0.65);
        }
      }
    }
  }

  let lastPop = -1;
  for (let i = 0; i < captionStarts.length; i++) {
    const st = captionStarts[i];
    if (st >= 0.15 && st - lastPop >= 0.45) {
      playCinemaSfxV70(ctx, dest, baseTime + st, "pop", 0.85);
      lastPop = st;
    }
  }

  // V92 User-Pinned Custom Timeline SFX Markers
  if (Array.isArray(customMarkers)) {
    for (let i = 0; i < customMarkers.length; i++) {
      const mk = customMarkers[i];
      playCinemaSfxV70(ctx, dest, baseTime + Math.max(0.05, mk.timeSec), mk.kind, 1.05);
    }
  }
}
