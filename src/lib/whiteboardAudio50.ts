// Whiteboard PRO-MAX 8.0 — Clean Studio Audio & Sync Engine
// Pure Human Voiceover + Ultra-Soft Realistic Felt-Marker Glide SFX — 100% ZERO BACKGROUND MUSIC

export function estimateSceneDurationSec50(title: string, subtitle: string): number {
  const words = `${title} ${subtitle}`.trim().split(/\s+/).filter(Boolean).length;
  // ~2.1 words/sec (~126 WPM calm broadcast Arabic/English pace), clamped 2.5s..14s
  const est = Math.max(2.5, Math.min(14, Number((words / 2.1 + 1.1).toFixed(1))));
  return Math.round(est);
}

export function getAudioDurationFromUrl50(url: string): Promise<number> {
  return new Promise((resolve) => {
    const a = new Audio();
    a.preload = "metadata";
    a.onloadedmetadata = () => {
      const d = Number.isFinite(a.duration) && a.duration > 0 ? a.duration : 0;
      resolve(d);
    };
    a.onerror = () => resolve(0);
    a.src = url;
  });
}

// PRO-MAX 8.0: Warm, Whisper-Soft Felt-Tip Marker / Soft Chalk Glide (Brown Noise + Lowpass, ZERO harsh clicks/static!)
let sfxCtx: AudioContext | null = null;
let cachedMarkerBuf: AudioBuffer | null = null;
let cachedChalkBuf: AudioBuffer | null = null;

function getAudioCtx(): AudioContext | null {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!sfxCtx) sfxCtx = new AudioCtx();
    if (sfxCtx.state === "suspended") sfxCtx.resume().catch(() => {});
    return sfxCtx;
  } catch {
    return null;
  }
}

function buildSoftFrictionBuffer(ctx: AudioContext, isChalk: boolean): AudioBuffer {
  const dur = 0.16;
  const size = Math.floor(ctx.sampleRate * dur);
  const buf = ctx.createBuffer(1, size, ctx.sampleRate);
  const data = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < size; i++) {
    const t = i / size;
    // Smooth raised-cosine bell envelope (zero hard attack or click!)
    const env = 0.5 - 0.5 * Math.cos(Math.PI * 2 * t);
    const white = Math.random() * 2 - 1;
    // Brown-ish smooth integration removes harsh static hiss
    last = (last + (isChalk ? 0.12 : 0.06) * white) / (isChalk ? 1.12 : 1.06);
    data[i] = last * env * (isChalk ? 0.45 : 0.35);
  }
  return buf;
}

export function playPenScratchTick50(isChalk = false) {
  try {
    const ctx = getAudioCtx();
    if (!ctx) return;

    if (isChalk && !cachedChalkBuf) cachedChalkBuf = buildSoftFrictionBuffer(ctx, true);
    if (!isChalk && !cachedMarkerBuf) cachedMarkerBuf = buildSoftFrictionBuffer(ctx, false);

    const src = ctx.createBufferSource();
    src.buffer = isChalk ? cachedChalkBuf! : cachedMarkerBuf!;
    // Slight natural pitch variation per stroke so it never sounds robotic
    src.playbackRate.value = 0.9 + Math.random() * 0.22;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = isChalk ? 1350 : 760;
    filter.Q.value = 0.9;

    const lowpass = ctx.createBiquadFilter();
    lowpass.type = "lowpass";
    lowpass.frequency.value = isChalk ? 2200 : 1250;

    const gain = ctx.createGain();
    // Whisper-soft subtle paper texture that never overpowers voiceover
    gain.gain.value = isChalk ? 0.055 : 0.045;

    src.connect(filter);
    filter.connect(lowpass);
    lowpass.connect(gain);
    gain.connect(ctx.destination);
    src.start();
  } catch {
    // ignore audio context restrictions
  }
}

export function playPaperWhoosh80() {
  try {
    const ctx = getAudioCtx();
    if (!ctx) return;
    const dur = 0.24;
    const size = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, size, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < size; i++) {
      const env = Math.sin((Math.PI * i) / size);
      last = (last + 0.05 * (Math.random() * 2 - 1)) / 1.05;
      data[i] = last * env * 0.5;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(420, ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(1100, ctx.currentTime + 0.1);
    filter.frequency.exponentialRampToValueAtTime(340, ctx.currentTime + dur);

    const gain = ctx.createGain();
    gain.gain.value = 0.05;

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start();
  } catch {
    // ignore
  }
}
