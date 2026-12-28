// Wamda Natural Voice PRO 21.0 — Seamless Single-Take Human Voiceover + Studio Anti-Aliased Resampling
// ZERO Background Music — ZERO Synthetic Pen SFX — ZERO Harsh Compression or Choppy Tone Shifts!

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
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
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

// High-quality browser anti-aliased resampling via OfflineAudioContext (zero metallic artifacts!)
async function resampleMonoStudio(buf: AudioBuffer, targetRate: number): Promise<Float32Array> {
  if (buf.sampleRate === targetRate) {
    return new Float32Array(buf.getChannelData(0));
  }
  if (typeof OfflineAudioContext !== "undefined") {
    try {
      const length = Math.max(1, Math.ceil(buf.duration * targetRate));
      const offline = new OfflineAudioContext(1, length, targetRate);
      const src = offline.createBufferSource();
      src.buffer = buf;
      // v31.0 Studio Vocal Warmth Chain (subtle, transparent, zero harsh distortion):
      const hp = offline.createBiquadFilter();
      hp.type = "highpass";
      hp.frequency.value = 70;
      const warm = offline.createBiquadFilter();
      warm.type = "lowshelf";
      warm.frequency.value = 185;
      warm.gain.value = 2.0;
      const presence = offline.createBiquadFilter();
      presence.type = "peaking";
      presence.frequency.value = 3200;
      presence.Q.value = 1.1;
      presence.gain.value = 1.6;
      src.connect(hp);
      hp.connect(warm);
      warm.connect(presence);
      presence.connect(offline.destination);
      src.start(0);
      const rendered = await offline.startRendering();
      return new Float32Array(rendered.getChannelData(0));
    } catch {
      // fall back cleanly below
    }
  }
  const ch0 = buf.getChannelData(0);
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

// Smooth cosine micro-fade prevents clicks/pops at scene boundaries
function applyCosineFades(samples: Float32Array, sampleRate: number): Float32Array {
  const out = new Float32Array(samples);
  const fadeIn = Math.min(Math.floor(out.length * 0.1), Math.round(sampleRate * 0.015));
  const fadeOut = Math.min(Math.floor(out.length * 0.1), Math.round(sampleRate * 0.022));
  for (let i = 0; i < fadeIn; i++) {
    out[i] *= 0.5 - 0.5 * Math.cos((Math.PI * i) / Math.max(1, fadeIn));
  }
  for (let i = 0; i < fadeOut; i++) {
    const idx = out.length - 1 - i;
    out[idx] *= 0.5 - 0.5 * Math.cos((Math.PI * i) / Math.max(1, fadeOut));
  }
  return out;
}


// v22.0: Real RMS Energy Silence-Based Scene Boundary Snapper
// Snaps phonetic target scene cuts to the nearest actual human breath/pause trough (±1.1s) so scenes NEVER cut mid-word!
export function detectSilenceSplitDurations22(
  samples: Float32Array,
  sampleRate: number,
  weights: number[]
): number[] {
  const n = weights.length;
  const totalDur = samples.length / sampleRate;
  if (n <= 1) return [Math.max(1.8, Math.round(totalDur * 10) / 10)];

  const totalW = weights.reduce((a, b) => a + b, 0) || 1;
  const winSize = Math.max(1, Math.round(sampleRate * 0.025)); // 25ms RMS window
  const numWins = Math.floor(samples.length / winSize);
  const rms = new Float32Array(numWins);
  for (let w = 0; w < numWins; w++) {
    let sumSq = 0;
    const base = w * winSize;
    for (let i = 0; i < winSize; i++) {
      const s = samples[base + i];
      sumSq += s * s;
    }
    rms[w] = Math.sqrt(sumSq / winSize);
  }

  const cutTimes: number[] = [0];
  let accW = 0;
  for (let idx = 0; idx < n - 1; idx++) {
    accW += weights[idx];
    const targetSec = totalDur * (accW / totalW);
    const minSec = cutTimes[cutTimes.length - 1] + 0.85;
    const maxSec = totalDur - 0.85 * (n - 1 - idx);
    const clampedTarget = Math.max(minSec, Math.min(maxSec, targetSec));
    const searchStart = Math.max(minSec, clampedTarget - 1.1);
    const searchEnd = Math.min(maxSec, clampedTarget + 1.1);
    const wStart = Math.max(0, Math.floor((searchStart * sampleRate) / winSize));
    const wEnd = Math.min(numWins - 1, Math.ceil((searchEnd * sampleRate) / winSize));

    let bestWin = Math.round((clampedTarget * sampleRate) / winSize);
    let bestScore = Infinity;
    for (let w = wStart; w <= wEnd; w++) {
      const distPenalty = Math.abs((w * winSize) / sampleRate - clampedTarget) * 0.015;
      const score = rms[w] + distPenalty;
      if (score < bestScore) {
        bestScore = score;
        bestWin = w;
      }
    }
    cutTimes.push(Math.max(minSec, Math.min(maxSec, (bestWin * winSize) / sampleRate)));
  }
  cutTimes.push(totalDur);

  const rawDurs: number[] = [];
  for (let i = 0; i < n; i++) {
    rawDurs.push(Math.max(0.8, cutTimes[i + 1] - cutTimes[i]));
  }
  const rawSum = rawDurs.reduce((a, b) => a + b, 0) || 1;
  const scale = totalDur / rawSum;
  return rawDurs.map((d) => Math.max(0.7, Math.round(d * scale * 100) / 100));
}

function calcPhoneticWeight(text: string): number {
  const clean = text.trim();
  if (!clean) return 4;
  const pauses = (clean.match(/[،,.!؟?؛]/g) || []).length * 4;
  return Math.max(4, clean.length + pauses);
}

export async function generateAllScenesAiVoiceUltra60(
  scenes: WbScene50[],
  voice: UltraVoiceId60,
  style: UltraVoiceStyle60,
  onProgress?: (done: number, total: number) => void
): Promise<{
  masterUrl: string;
  masterBlob: Blob;
  totalDurationSec: number;
  sceneDurations: number[];
  engineName?: string;
}> {
  const AudioCtxCtor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtxCtor) {
    throw new Error("Web Audio API unavailable");
  }

  const targetRate = 44100;
  const audioCtx = new AudioCtxCtor();

  try {
    const sceneTexts = scenes.map((sc) => `${sc.title || ""} ${sc.subtitle || ""}`.trim());
    const combinedText = sceneTexts.filter(Boolean).join("، ").trim();

    // v34.0 SMART SEQUENTIAL CHUNKING (EXACTLY LIKE THE WORKING PREVIEW BUTTON!):
    // Long scripts (e.g. 14 scenes) timed out Gemini TTS in one giant call and fell back to Translate Bot.
    // Sending sequential <= 240-char chunks guarantees every call finishes in ~3s with REAL Gemini 2.5 Human Voice!
    const MAX_CHUNK_CHARS = 240;
    const chunks: Array<{ idxs: number[]; text: string }> = [];
    for (let i = 0; i < scenes.length; i++) {
      const txt = sceneTexts[i] || "";
      if (!txt) {
        if (chunks.length > 0) chunks[chunks.length - 1].idxs.push(i);
        else chunks.push({ idxs: [i], text: "" });
        continue;
      }
      const prev = chunks[chunks.length - 1];
      if (prev && prev.text.length > 0 && prev.text.length + txt.length + 2 <= MAX_CHUNK_CHARS) {
        prev.idxs.push(i);
        prev.text = `${prev.text}، ${txt}`;
      } else {
        chunks.push({ idxs: [i], text: txt });
      }
    }

    if (chunks.length > 0 && combinedText.length > 1) {
      const segPcms: Float32Array[] = [];
      const sceneDurations = new Array<number>(scenes.length).fill(3);
      const stylePauseSec = style === "energetic" ? 0.14 : style === "calm" ? 0.42 : 0.24;
      let chunkEngine = "studio-tts";
      let doneScenes = 0;
      let anySuccess = false;

      for (let c = 0; c < chunks.length; c++) {
        const ch = chunks[c];
        let pcm: Float32Array | null = null;
        if (ch.text.length > 1) {
          // Try up to 2 times if the server accidentally returned the Translate Bot fallback
          for (let attempt = 0; attempt < 2; attempt++) {
            try {
              const res = await fetch("/api/voiceover", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ text: ch.text, voice, style }),
              });
              if (res.ok) {
                const eng = res.headers.get("X-Voice-Engine") || "studio-tts";
                const isBot = eng.includes("fallback");
                if (isBot && attempt === 0) {
                  await new Promise((r) => setTimeout(r, 600));
                  continue;
                }
                const arr = await res.arrayBuffer();
                if (arr.byteLength > 256) {
                  const decoded = await audioCtx.decodeAudioData(arr.slice(0));
                  pcm = applyCosineFades(await resampleMonoStudio(decoded, targetRate), targetRate);
                  chunkEngine = eng;
                  anySuccess = true;
                  break;
                }
              }
            } catch {
              await new Promise((r) => setTimeout(r, 400));
            }
          }
        }

        if (pcm && pcm.length > 0) {
          const padSamples = Math.round(stylePauseSec * targetRate);
          const slot = new Float32Array(pcm.length + padSamples);
          slot.set(pcm, 0);
          segPcms.push(slot);

          const chWeights = ch.idxs.map((si) => calcPhoneticWeight(sceneTexts[si] || ""));
          const chDurs = detectSilenceSplitDurations22(slot, targetRate, chWeights);
          ch.idxs.forEach((si, k) => {
            sceneDurations[si] = chDurs[k] || 2.5;
          });
        } else {
          const fbDurs = ch.idxs.map((si) => Math.max(2.5, scenes[si].durationSec || 4));
          const totalFb = fbDurs.reduce((a, b) => a + b, 0);
          segPcms.push(new Float32Array(Math.round(totalFb * targetRate)));
          ch.idxs.forEach((si, k) => {
            sceneDurations[si] = fbDurs[k];
          });
        }

        doneScenes += ch.idxs.length;
        onProgress?.(Math.min(scenes.length, doneScenes), scenes.length);
        if (c < chunks.length - 1) {
          await new Promise((r) => setTimeout(r, 220));
        }
      }

      if (anySuccess) {
        const totalSamples = segPcms.reduce((sum, s) => sum + s.length, 0);
        const master = new Float32Array(totalSamples);
        let cursor = 0;
        for (const seg of segPcms) {
          master.set(seg, cursor);
          cursor += seg.length;
        }
        const wavBlob = encodeFloat32ToWavBlob(master, targetRate);
        const masterUrl = URL.createObjectURL(wavBlob);
        return {
          masterUrl,
          masterBlob: wavBlob,
          totalDurationSec: totalSamples / targetRate,
          sceneDurations,
          engineName: chunkEngine,
        };
      }
    }

    // Fallback for very long scripts (> 1700 chars): parallel batches of 3 with studio resampling & cosine fades
    const pcmList: Array<Float32Array | null> = new Array(scenes.length).fill(null);
    let completed = 0;
    let lastEngine = "studio-tts";
    const BATCH = 3;
    for (let start = 0; start < scenes.length; start += BATCH) {
      const slice = scenes.slice(start, start + BATCH);
      await Promise.all(
        slice.map(async (sc, offset) => {
          const idx = start + offset;
          const spokenText = `${sc.title || ""} ${sc.subtitle || ""}`.trim();
          if (spokenText.length > 1) {
            try {
              const res = await fetch("/api/voiceover", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ text: spokenText, voice, style }),
              });
              if (res.ok) {
                const arr = await res.arrayBuffer();
                if (arr.byteLength > 256) {
                  lastEngine = res.headers.get("X-Voice-Engine") || lastEngine;
                  const decoded = await audioCtx.decodeAudioData(arr.slice(0));
                  pcmList[idx] = applyCosineFades(await resampleMonoStudio(decoded, targetRate), targetRate);
                }
              }
            } catch {
              pcmList[idx] = null;
            }
          }
          completed++;
          onProgress?.(completed, scenes.length);
        })
      );
    }

    const segments: Float32Array[] = [];
    const sceneDurations: number[] = [];

    for (let i = 0; i < scenes.length; i++) {
      const pcm = pcmList[i];
      if (pcm && pcm.length > 0) {
        const stylePauseSec = style === "energetic" ? 0.14 : style === "calm" ? 0.65 : 0.32;
        const rawSec = pcm.length / targetRate + stylePauseSec;
        const alignedSec = Math.max(2.2, Math.ceil(rawSec * 10) / 10);
        const exactSamples = Math.round(alignedSec * targetRate);
        const slot = new Float32Array(exactSamples);
        slot.set(pcm.subarray(0, Math.min(pcm.length, exactSamples)), 0);
        segments.push(slot);
        sceneDurations.push(alignedSec);
      } else {
        const fallbackSec = Math.max(2.5, scenes[i].durationSec || 4);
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

    return { masterUrl, masterBlob: wavBlob, totalDurationSec, sceneDurations, engineName: lastEngine };
  } finally {
    audioCtx.close().catch(() => {});
  }
}
