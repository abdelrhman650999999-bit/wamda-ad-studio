// Hardware-Clock Audio-Video Sync Engine for Android Chrome / TWA / Desktop (ES5-safe)

export type ScheduledVoiceClip = {
  buf: AudioBuffer;
  startSec: number;
};

export function waitMs(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Unlocks AudioContext immediately inside user gesture & attaches silent keep-alive carrier
// so Android Chrome MediaRecorder NEVER drops or mutes the audio track during quiet gaps!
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

// Bulletproof Voiceover Fetcher with automatic retry & rate-limit pacing
export async function fetchSceneVoiceBuffer(
  text: string,
  voice: string,
  style: string,
  audioCtx: AudioContext
): Promise<AudioBuffer | null> {
  const clean = (text || "").trim();
  if (!clean) return null;

  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const res = await fetch("/api/voiceover", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: clean, voice, style }),
      });
      if (res.ok) {
        const arr = await res.arrayBuffer();
        if (arr.byteLength > 200) {
          const decoded = await audioCtx.decodeAudioData(arr.slice(0));
          if (decoded && decoded.duration > 0.2) {
            return decoded;
          }
        }
      }
    } catch {
      // retry below
    }
    if (attempt < 2) {
      await waitMs(1200 * (attempt + 1));
    }
  }
  return null;
}

// Quick 1-tap Live Preview of a single scene's voiceover (plays directly through speakers)
export async function previewSceneVoice(
  text: string,
  voice: string,
  style: string
): Promise<{ ok: boolean; durationSec?: number; error?: string }> {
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
    return { ok: true, durationSec: buf.duration };
  } catch (e: unknown) {
    if (ctx) ctx.close().catch(() => {});
    return { ok: false, error: e instanceof Error ? e.message : "Audio preview failed" };
  }
}
