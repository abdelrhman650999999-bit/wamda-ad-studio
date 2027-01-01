// ============================================================================
// WAMDA STUDIO V125 — CAPCUT PRO REAL DSP & TIMELINE ENGINE
// 1. Real Web Audio Voice Denoiser & Studio Enhancer (Highpass + Lowpass + Presence + Compressor)
// 2. Real Client-Side Extract Audio from Video to 16-bit PCM WAV (with optional Denoise)
// 3. Overlay Opacity & Canvas Blend Modes
// 100% Zero Music • 100% Client-Side • ES5-Safe TypeScript • Zero New Packages
// ============================================================================

export type CapCutBlendModeV125 =
  | "source-over"
  | "screen"
  | "multiply"
  | "overlay"
  | "lighten";

export const CAPCUT_BLEND_MODES_V125: Array<{
  id: CapCutBlendModeV125;
  ar: string;
  en: string;
}> = [
  { id: "source-over", ar: "عادي", en: "Normal" },
  { id: "screen", ar: "إضاءة", en: "Screen" },
  { id: "multiply", ar: "تعتيم", en: "Multiply" },
  { id: "overlay", ar: "تباين", en: "Overlay" },
  { id: "lighten", ar: "تفتيح", en: "Lighten" },
];

/**
 * Builds a real Web Audio studio voice cleanup chain:
 * Highpass (85Hz rumble cut) -> Lowpass (7.8kHz hiss cut) -> Vocal Presence (+3.5dB @ 3.2kHz) -> Compressor.
 * Returns the entry AudioNode to connect sources into.
 */
export function createVoiceDenoiseChainV125(
  ctx: BaseAudioContext,
  destination: AudioNode,
  enabled: boolean
): AudioNode {
  if (!enabled) return destination;

  const hp = ctx.createBiquadFilter();
  hp.type = "highpass";
  hp.frequency.value = 85;
  hp.Q.value = 0.7;

  const lp = ctx.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = 7800;
  lp.Q.value = 0.7;

  const presence = ctx.createBiquadFilter();
  presence.type = "peaking";
  presence.frequency.value = 3200;
  presence.Q.value = 1.1;
  presence.gain.value = 3.5;

  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -22;
  comp.knee.value = 18;
  comp.ratio.value = 3.5;
  comp.attack.value = 0.005;
  comp.release.value = 0.14;

  hp.connect(lp);
  lp.connect(presence);
  presence.connect(comp);
  comp.connect(destination);

  return hp;
}

function encodeAudioBufferToWavV125(buffer: AudioBuffer): Blob {
  const numChannels = Math.min(2, buffer.numberOfChannels || 1);
  const sampleRate = buffer.sampleRate || 44100;
  const numFrames = buffer.length;
  const bytesPerSample = 2;
  const blockAlign = numChannels * bytesPerSample;
  const dataSize = numFrames * blockAlign;
  const ab = new ArrayBuffer(44 + dataSize);
  const view = new DataView(ab);

  const writeStr = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeStr(0, "RIFF");
  view.setUint32(4, 36 + dataSize, true);
  writeStr(8, "WAVE");
  writeStr(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * blockAlign, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, 16, true);
  writeStr(36, "data");
  view.setUint32(40, dataSize, true);

  const channels: Float32Array[] = [];
  for (let ch = 0; ch < numChannels; ch++) {
    channels.push(buffer.getChannelData(ch));
  }

  let offset = 44;
  for (let i = 0; i < numFrames; i++) {
    for (let ch = 0; ch < numChannels; ch++) {
      const s = Math.max(-1, Math.min(1, channels[ch][i] || 0));
      view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
      offset += 2;
    }
  }

  return new Blob([ab], { type: "audio/wav" });
}

/**
 * Extracts the real audio track from a video/audio Blob into a clean downloadable 16-bit WAV,
 * optionally applying the studio Voice Denoiser & Enhancer DSP offline.
 */
export async function extractAudioToWavBlobV125(
  mediaBlob: Blob,
  denoise = true
): Promise<{ blob: Blob; durationSec: number }> {
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  const ctx = new AudioCtx();
  try {
    const ab = await mediaBlob.arrayBuffer();
    const decoded = await ctx.decodeAudioData(ab.slice(0));

    if (!denoise || typeof OfflineAudioContext === "undefined") {
      return {
        blob: encodeAudioBufferToWavV125(decoded),
        durationSec: decoded.duration,
      };
    }

    const offline = new OfflineAudioContext(
      Math.min(2, decoded.numberOfChannels || 1),
      decoded.length,
      decoded.sampleRate
    );
    const src = offline.createBufferSource();
    src.buffer = decoded;
    const entry = createVoiceDenoiseChainV125(offline, offline.destination, true);
    src.connect(entry);
    src.start(0);
    const rendered = await offline.startRendering();
    return {
      blob: encodeAudioBufferToWavV125(rendered),
      durationSec: rendered.duration,
    };
  } finally {
    try {
      await ctx.close();
    } catch {
      // ignore
    }
  }
}
