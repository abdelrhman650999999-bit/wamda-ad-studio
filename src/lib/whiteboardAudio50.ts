// Whiteboard PRO 5.0 — Pack 4 Audio & Sync Engine (Phases 16-20)
// Pure Human Voiceover + Synthesized Soft Marker/Chalk Pen SFX — 100% ZERO BACKGROUND MUSIC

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

// Phase 19: Pure Web Audio Synthesized Soft Marker/Chalk Scratch SFX (ZERO MUSIC!)
let sfxCtx: AudioContext | null = null;

export function playPenScratchTick50(isChalk = false) {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!sfxCtx) sfxCtx = new AudioCtx();
    if (sfxCtx.state === "suspended") sfxCtx.resume().catch(() => {});

    const dur = 0.045;
    const bufferSize = Math.floor(sfxCtx.sampleRate * dur);
    const buffer = sfxCtx.createBuffer(1, bufferSize, sfxCtx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      const env = Math.sin((Math.PI * i) / bufferSize);
      data[i] = (Math.random() * 2 - 1) * env * 0.09;
    }

    const noise = sfxCtx.createBufferSource();
    noise.buffer = buffer;

    const filter = sfxCtx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = isChalk ? 2600 : 1450;
    filter.Q.value = isChalk ? 2.4 : 1.8;

    const gain = sfxCtx.createGain();
    gain.gain.value = 0.25;

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(sfxCtx.destination);
    noise.start();
  } catch {
    // ignore audio context restrictions
  }
}
