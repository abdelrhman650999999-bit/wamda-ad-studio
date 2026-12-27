// Whiteboard ULTRA 6.0 — Upgrade Pack 2 of 5
// Built-In Per-Scene AI Arabic/English Voiceover Synthesizer & Master Synced WAV Stitcher (ZERO Music)

import { WbScene50 } from "./whiteboardEngine50";

export type UltraVoiceId60 = "Charon" | "Kore" | "Puck" | "Fenrir";
export type UltraVoiceStyle60 = "storyteller" | "energetic" | "calm";

export const ULTRA_VOICES_60: Array<{ id: UltraVoiceId60; ar: string; en: string }> = [
  { id: "Charon", ar: "🎙️ رجالي فخم", en: "🎙️ Deep Male" },
  { id: "Kore", ar: "🎙️ نسائي ناعم", en: "🎙️ Warm Female" },
  { id: "Puck", ar: "🎙️ شبابي حماسي", en: "🎙️ Energetic" },
  { id: "Fenrir", ar: "🎙️ وثائقي مؤثر", en: "🎙️ Documentary" },
];

export const ULTRA_VOICE_STYLES_60: Array<{ id: UltraVoiceStyle60; ar: string; en: string }> = [
  { id: "storyteller", ar: "راوي شيّق", en: "Storyteller" },
  { id: "energetic", ar: "إعلاني سريع", en: "Ad Energy" },
  { id: "calm", ar: "هادئ تعليمي", en: "Calm Edu" },
];

function encodeFloat32ToWavBlob(samples: Float32Array, sampleRate: number): Blob {
  const buffer = new ArrayBuffer(44 + samples.length * 2);
  const view = new DataView(buffer);
  const writeStr = (off: number, s: string) => {
    for (let i = 0; i < s.length; i++) view.setUint8(off + i, s.charCodeAt(i));
  };
  writeStr(0, "RIFF");
  view.setUint32(4, 36 + samples.length * 2, true);
  writeStr(8, "WAVE");
  writeStr(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, 1, true); // Mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, "data");
  view.setUint32(40, samples.length * 2, true);

  let offset = 44;
  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
    offset += 2;
  }
  return new Blob([buffer], { type: "audio/wav" });
}

function resampleMono(buf: AudioBuffer, targetRate: number): Float32Array {
  const ch0 = buf.getChannelData(0);
  if (buf.sampleRate === targetRate) return ch0;
  const ratio = buf.sampleRate / targetRate;
  const outLen = Math.max(1, Math.round(ch0.length / ratio));
  const out = new Float32Array(outLen);
  for (let i = 0; i < outLen; i++) {
    const srcPos = i * ratio;
    const i0 = Math.floor(srcPos);
    const i1 = Math.min(ch0.length - 1, i0 + 1);
    const frac = srcPos - i0;
    out[i] = ch0[i0] * (1 - frac) + ch0[i1] * frac;
  }
  return out;
}

export async function generateAllScenesAiVoiceUltra60(
  scenes: WbScene50[],
  voice: UltraVoiceId60,
  style: UltraVoiceStyle60,
  onProgress?: (idx: number, total: number) => void
): Promise<{
  masterUrl: string;
  totalDurationSec: number;
  sceneDurations: number[];
}> {
  const AudioCtxCtor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtxCtor) {
    throw new Error("Web Audio API unavailable");
  }

  const targetRate = 24000;
  const audioCtx = new AudioCtxCtor();
  const segments: Float32Array[] = [];
  const sceneDurations: number[] = [];

  try {
    for (let i = 0; i < scenes.length; i++) {
      onProgress?.(i + 1, scenes.length);
      const sc = scenes[i];
      const spokenText = `${sc.title || ""}. ${sc.subtitle || ""}`.trim();
      let pcm: Float32Array | null = null;

      if (spokenText.length > 2) {
        try {
          const res = await fetch("/api/voiceover", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ text: spokenText, voice, style }),
          });
          if (res.ok) {
            const arr = await res.arrayBuffer();
            if (arr.byteLength > 256) {
              const decoded = await audioCtx.decodeAudioData(arr.slice(0));
              pcm = resampleMono(decoded, targetRate);
            }
          }
        } catch {
          pcm = null;
        }
      }

      if (pcm && pcm.length > 0) {
        // Pad with 0.35s natural breath pause and round scene duration cleanly to 0.1s
        const rawSec = pcm.length / targetRate + 0.35;
        const alignedSec = Math.max(2.5, Math.ceil(rawSec * 10) / 10);
        const exactSamples = Math.round(alignedSec * targetRate);
        const slot = new Float32Array(exactSamples);
        slot.set(pcm.subarray(0, Math.min(pcm.length, exactSamples)), 0);
        segments.push(slot);
        sceneDurations.push(alignedSec);
      } else {
        // Preserve clean silent slot matching scene's existing duration if a single line fails
        const fallbackSec = Math.max(2.5, sc.durationSec || 4);
        segments.push(new Float32Array(Math.round(fallbackSec * targetRate)));
        sceneDurations.push(fallbackSec);
      }
    }

    const totalSamples = segments.reduce((sum, s) => sum + s.length, 0);
    const master = new Float32Array(totalSamples);
    let cursor = 0;
    for (const seg of segments) {
      master.set(seg, cursor);
      cursor += seg.length;
    }

    const wavBlob = encodeFloat32ToWavBlob(master, targetRate);
    const masterUrl = URL.createObjectURL(wavBlob);
    const totalDurationSec = totalSamples / targetRate;

    return { masterUrl, totalDurationSec, sceneDurations };
  } finally {
    audioCtx.close().catch(() => {});
  }
}
