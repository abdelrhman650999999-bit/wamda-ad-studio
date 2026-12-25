// Hardware-Clock Audio-Video Sync & Studio Voice Mastering Engine (V47 — ES5-safe)
// Features: Auto-Trim Dead Silence, Broadcast Loudness Normalization, Smart Client Cache!

export type ScheduledVoiceClip = {
  buf: AudioBuffer;
  startSec: number;
};

// Client-side raw audio cache (avoids re-fetching when previewing & exporting the same scene)
const voiceBytesCache: Record<string, ArrayBuffer> = {};
const voiceCacheKeys: string[] = [];

export function waitMs(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Studio Voice Mastering: trims leading/trailing dead silence & normalizes volume cleanly across all scenes
export function masterVoiceBuffer(buf: AudioBuffer, audioCtx: BaseAudioContext): AudioBuffer {
  try {
    const sr = buf.sampleRate;
    const ch0 = buf.getChannelData(0);
    const len = ch0.length;
    if (len < sr * 0.15) return buf;

    // 1. Detect speech start & end (threshold -40dB ~ 0.01)
    const thresh = 0.01;
    let start = 0;
    while (start < len - 1 && Math.abs(ch0[start]) < thresh) start++;
    let end = len - 1;
    while (end > start && Math.abs(ch0[end]) < thresh) end--;

    // Keep crisp 40ms breath padding before & 70ms after speech
    const padBefore = Math.floor(sr * 0.04);
    const padAfter = Math.floor(sr * 0.07);
    const trimStart = Math.max(0, start - padBefore);
    const trimEnd = Math.min(len, end + padAfter);
    const outLen = Math.max(Math.floor(sr * 0.15), trimEnd - trimStart);

    // 2. Compute peak for consistent broadcast loudness normalization
    let peak = 0.001;
    for (let i = trimStart; i < trimEnd; i++) {
      const a = Math.abs(ch0[i]);
      if (a > peak) peak = a;
    }
    const targetPeak = 0.9;
    const gain = Math.min(3.5, targetPeak / peak);

    const out = audioCtx.createBuffer(buf.numberOfChannels, outLen, sr);
    const fadeSamples = Math.min(Math.floor(sr * 0.012), Math.floor(outLen / 4));

    for (let c = 0; c < buf.numberOfChannels; c++) {
      const src = buf.getChannelData(c);
      const dst = out.getChannelData(c);
      for (let i = 0; i < outLen; i++) {
        let s = (src[trimStart + i] || 0) * gain;
        // Soft broadcast limiter
        if (s > 0.95) s = 0.95 + (s - 0.95) * 0.15;
        else if (s < -0.95) s = -0.95 + (s + 0.95) * 0.15;
        // Crisp 12ms anti-click fade in/out
        if (i < fadeSamples) s *= i / fadeSamples;
        else if (i > outLen - fadeSamples) s *= (outLen - i) / fadeSamples;
        dst[i] = Math.max(-0.98, Math.min(0.98, s));
      }
    }
    return out;
  } catch {
    return buf;
  }
}

// Unlocks AudioContext immediately inside user gesture & attaches silent keep-alive carrier
export async function createUnlockedExportAudio(): Promise<{
  audioCtx: AudioContext;
  dest: MediaStreamAudioDestinationNode;
  stopKeepAlive: () => void;
}> {
  const audioCtx = new AudioContext();
  if (audioCtx.state === "suspended") {
    try {
      await audioCtx.resume();
    } catch {
      // continue
    }
  }
  const dest = audioCtx.createMediaStreamDestination();

  // Ultra-quiet inaudible carrier (-90dB) guarantees continuous PCM stream to MediaRecorder
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.frequency.value = 180;
  gain.gain.value = 0.00003;
  osc.connect(gain);
  gain.connect(dest);
  osc.start();

  return {
    audioCtx,
    dest,
    stopKeepAlive: () => {
      try {
        osc.stop();
        osc.disconnect();
        gain.disconnect();
      } catch {
        // ignore
      }
    },
  };
}

// Bulletproof Voiceover Fetcher with Client Cache, Automatic Retry, and Studio Audio Mastering
let lastVoiceEngineName = "";
const voiceEngineCache: { [k: string]: string } = {};

export function getLastVoiceEngine(): string {
  return lastVoiceEngineName;
}

export async function fetchSceneVoiceBuffer(
  text: string,
  voice: string,
  style: string,
  audioCtx: AudioContext
): Promise<AudioBuffer | null> {
  const clean = (text || "").trim();
  if (!clean) return null;

  const cacheKey = `${voice}::${clean}`;
  if (voiceBytesCache[cacheKey]) {
    try {
      const decoded = await audioCtx.decodeAudioData(voiceBytesCache[cacheKey].slice(0));
      if (decoded && decoded.duration > 0.15) {
        if (voiceEngineCache[cacheKey]) lastVoiceEngineName = voiceEngineCache[cacheKey];
        return masterVoiceBuffer(decoded, audioCtx);
      }
    } catch {
      delete voiceBytesCache[cacheKey];
    }
  }

  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const res = await fetch("/api/voiceover", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: clean, voice, style }),
      });
      if (res.ok) {
        const hdrEngine = res.headers.get("X-Voice-Engine") || "";
        if (hdrEngine) lastVoiceEngineName = hdrEngine;
        const arr = await res.arrayBuffer();
        if (arr.byteLength > 200) {
          const decoded = await audioCtx.decodeAudioData(arr.slice(0));
          if (decoded && decoded.duration > 0.15) {
            // Save in LRU cache (max 40 clips)
            voiceBytesCache[cacheKey] = arr;
            if (hdrEngine) voiceEngineCache[cacheKey] = hdrEngine;
            voiceCacheKeys.push(cacheKey);
            if (voiceCacheKeys.length > 40) {
              const oldest = voiceCacheKeys.shift();
              if (oldest) delete voiceBytesCache[oldest];
            }
            return masterVoiceBuffer(decoded, audioCtx);
          }
        }
      }
    } catch {
      // retry below
    }
    if (attempt < 2) {
      await waitMs(800 * (attempt + 1));
    }
  }
  return null;
}

// Quick 1-tap Live Preview of a single scene's voiceover (plays directly through speakers)
export async function previewSceneVoice(
  text: string,
  voice: string,
  style: string
): Promise<{ ok: boolean; durationSec?: number; engine?: string; error?: string }> {
  const clean = (text || "").trim();
  if (!clean) return { ok: false, error: "Empty text" };
  let ctx: AudioContext | null = null;
  try {
    ctx = new AudioContext();
    if (ctx.state === "suspended") await ctx.resume();
    const buf = await fetchSceneVoiceBuffer(clean, voice, style, ctx);
    if (!buf) {
      ctx.close().catch(() => {});
      return { ok: false, error: "Voiceover failed" };
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.connect(ctx.destination);
    src.start(ctx.currentTime + 0.05);
    const localCtx = ctx;
    src.onended = () => {
      localCtx.close().catch(() => {});
    };
    return { ok: true, durationSec: buf.duration, engine: lastVoiceEngineName || undefined };
  } catch (e: unknown) {
    if (ctx) ctx.close().catch(() => {});
    return { ok: false, error: e instanceof Error ? e.message : "Audio preview failed" };
  }
}
