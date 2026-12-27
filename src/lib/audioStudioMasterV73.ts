// V73: AUDIO STUDIO MASTER ENGINE (Pure WebAudio — ZERO MUSIC!)
// 1. Compact 16kHz Mono PCM-16 WAV Encoder for True Video Auto-Captions (Gemini 2.5 Audio)
// 2. Smart Silence Detector for 1-Tap Auto Jump-Cut / Silence Remover
// 3. Broadcast Studio Mic Enhancer Chain (High-Pass + Presence EQ + De-Mud + Compressor)
// 100% ES5-Safe TypeScript • Zero external npm packages

export interface SpeechSegmentV73 {
  startSec: number;
  endSec: number;
}

// Encode any decoded AudioBuffer into a tiny 16kHz Mono 16-bit WAV Base64 string (<= 65s capped for fast upload)
export function encodeAudioBufferTo16kWavBase64V73(buffer: AudioBuffer, maxSec = 65): string {
  const targetRate = 16000;
  const srcRate = buffer.sampleRate || 44100;
  const srcData = buffer.getChannelData(0);
  const maxSrcSamples = Math.min(srcData.length, Math.floor(srcRate * maxSec));
  const step = srcRate / targetRate;
  const outLen = Math.max(1, Math.floor(maxSrcSamples / step));

  const wavBytes = 44 + outLen * 2;
  const ab = new ArrayBuffer(wavBytes);
  const dv = new DataView(ab);

  const writeStr = (offset: number, s: string) => {
    for (let i = 0; i < s.length; i++) dv.setUint8(offset + i, s.charCodeAt(i));
  };

  writeStr(0, "RIFF");
  dv.setUint32(4, wavBytes - 8, true);
  writeStr(8, "WAVE");
  writeStr(12, "fmt ");
  dv.setUint32(16, 16, true);
  dv.setUint16(20, 1, true); // PCM
  dv.setUint16(22, 1, true); // Mono
  dv.setUint32(24, targetRate, true);
  dv.setUint32(28, targetRate * 2, true);
  dv.setUint16(32, 2, true);
  dv.setUint16(34, 16, true);
  writeStr(36, "data");
  dv.setUint32(40, outLen * 2, true);

  let pos = 44;
  for (let i = 0; i < outLen; i++) {
    const idx = Math.min(maxSrcSamples - 1, Math.floor(i * step));
    const sample = Math.max(-1, Math.min(1, srcData[idx] || 0));
    dv.setInt16(pos, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
    pos += 2;
  }

  // Convert ArrayBuffer to Base64 in chunks (avoids call-stack overflow on mobile)
  const u8 = new Uint8Array(ab);
  let binary = "";
  const chunkSize = 8192;
  for (let i = 0; i < u8.length; i += chunkSize) {
    const slice = u8.subarray(i, Math.min(u8.length, i + chunkSize));
    let sub = "";
    for (let j = 0; j < slice.length; j++) sub += String.fromCharCode(slice[j]);
    binary += sub;
  }
  return btoa(binary);
}

// Detect active speech segments and strip dead-air silences (> minSilenceSec) for YouTube/Reels Jump-Cuts
export function detectSpeechSegmentsV73(
  buffer: AudioBuffer,
  trimStart: number,
  trimEnd: number,
  minSilenceSec = 0.48
): SpeechSegmentV73[] {
  const sr = buffer.sampleRate || 44100;
  const ch = buffer.getChannelData(0);
  const startSample = Math.max(0, Math.floor(trimStart * sr));
  const endSample = Math.min(ch.length, Math.floor(trimEnd * sr));
  if (endSample - startSample < sr * 1.2) {
    return [{ startSec: trimStart, endSec: trimEnd }];
  }

  const winSec = 0.05;
  const winSamples = Math.max(1, Math.floor(sr * winSec));
  const rmsList: number[] = [];
  let maxRms = 0;

  for (let pos = startSample; pos < endSample; pos += winSamples) {
    const stop = Math.min(endSample, pos + winSamples);
    let sumSq = 0;
    for (let j = pos; j < stop; j++) {
      const v = ch[j];
      sumSq += v * v;
    }
    const rms = Math.sqrt(sumSq / Math.max(1, stop - pos));
    rmsList.push(rms);
    if (rms > maxRms) maxRms = rms;
  }

  if (maxRms < 0.004) {
    return [{ startSec: trimStart, endSec: trimEnd }];
  }

  // Adaptive threshold (12% of peak RMS, floor 0.014)
  const threshold = Math.max(0.014, maxRms * 0.12);
  const minSilentWindows = Math.max(4, Math.round(minSilenceSec / winSec));
  const padSec = 0.12;

  const rawSegs: SpeechSegmentV73[] = [];
  let inSpeech = false;
  let segStartIdx = 0;
  let silentRun = 0;

  for (let i = 0; i < rmsList.length; i++) {
    const loud = rmsList[i] >= threshold;
    if (loud) {
      if (!inSpeech) {
        inSpeech = true;
        segStartIdx = i;
      }
      silentRun = 0;
    } else if (inSpeech) {
      silentRun++;
      if (silentRun >= minSilentWindows) {
        const endIdx = i - silentRun + 1;
        const s = Math.max(trimStart, trimStart + segStartIdx * winSec - padSec);
        const e = Math.min(trimEnd, trimStart + endIdx * winSec + padSec);
        if (e - s >= 0.35) rawSegs.push({ startSec: Number(s.toFixed(2)), endSec: Number(e.toFixed(2)) });
        inSpeech = false;
        silentRun = 0;
      }
    }
  }

  if (inSpeech) {
    const s = Math.max(trimStart, trimStart + segStartIdx * winSec - padSec);
    const e = Math.min(trimEnd, trimEnd);
    if (e - s >= 0.35) rawSegs.push({ startSec: Number(s.toFixed(2)), endSec: Number(e.toFixed(2)) });
  }

  if (rawSegs.length === 0) {
    return [{ startSec: trimStart, endSec: trimEnd }];
  }

  // Merge overlapping or nearly-touching segments (< 0.18s gap)
  const merged: SpeechSegmentV73[] = [rawSegs[0]];
  for (let i = 1; i < rawSegs.length; i++) {
    const prev = merged[merged.length - 1];
    if (rawSegs[i].startSec <= prev.endSec + 0.18) {
      prev.endSec = Math.max(prev.endSec, rawSegs[i].endSec);
    } else {
      merged.push(rawSegs[i]);
    }
  }
  return merged;
}

// Broadcast Studio Mic Enhancer Chain (Adobe Podcast-style pure WebAudio clarity — ZERO MUSIC!)
export function connectWithStudioEnhancerV73(
  ctx: AudioContext,
  sourceNode: AudioNode,
  destNode: AudioNode,
  enabled: boolean
) {
  if (!enabled) {
    sourceNode.connect(destNode);
    return;
  }

  // 1. High-Pass Rumble Filter (kills AC hum, wind & mic thumps below 85Hz)
  const hp = ctx.createBiquadFilter();
  hp.type = "highpass";
  hp.frequency.value = 85;
  hp.Q.value = 0.7;

  // 2. De-Mud Cut (reduces boxy room echo around 420Hz)
  const deMud = ctx.createBiquadFilter();
  deMud.type = "peaking";
  deMud.frequency.value = 420;
  deMud.Q.value = 1.2;
  deMud.gain.value = -2.5;

  // 3. Vocal Presence & Clarity Boost (3.2kHz for crisp speech intelligibility)
  const presence = ctx.createBiquadFilter();
  presence.type = "peaking";
  presence.frequency.value = 3200;
  presence.Q.value = 1.0;
  presence.gain.value = 4.2;

  // 4. Gentle Air Shelf (8.5kHz studio sheen)
  const air = ctx.createBiquadFilter();
  air.type = "highshelf";
  air.frequency.value = 8500;
  air.gain.value = 1.8;

  // 5. Broadcast Voice Leveler Compressor
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -22;
  comp.knee.value = 18;
  comp.ratio.value = 4;
  comp.attack.value = 0.006;
  comp.release.value = 0.14;

  // 6. Makeup Gain
  const makeup = ctx.createGain();
  makeup.gain.value = 1.28;

  sourceNode.connect(hp);
  hp.connect(deMud);
  deMud.connect(presence);
  presence.connect(air);
  air.connect(comp);
  comp.connect(makeup);
  makeup.connect(destNode);
}


// ============================================================================
// V93 PRO STUDIO VOICE FX PRESETS (6 Broadcast Voice Filters — ZERO MUSIC!)
// ============================================================================
export type VoiceFxPresetV93 =
  | "natural"
  | "radioDeep"
  | "cinemaEpic"
  | "softHall"
  | "crispViral"
  | "documentary";

export const VOICE_FX_PRESETS_V93: Array<{
  id: VoiceFxPresetV93;
  ar: string;
  en: string;
  icon: string;
}> = [
  { id: "natural", ar: "استوديو نقي", en: "Clean Studio", icon: "🎙️" },
  { id: "radioDeep", ar: "إذاعي عميق Bass", en: "Deep Radio", icon: "📻" },
  { id: "cinemaEpic", ar: "تريلر سينمائي فخم", en: "Epic Trailer", icon: "🎬" },
  { id: "softHall", ar: "صدى قاعة هادئ", en: "Soft Hall", icon: "🕌" },
  { id: "crispViral", ar: "ريلز حاد وواضح", en: "Crisp Viral", icon: "⚡" },
  { id: "documentary", ar: "وثائقي دافئ", en: "Documentary", icon: "🎥" },
];

export function connectWithVoicePresetV93(
  ctx: AudioContext,
  src: AudioNode,
  dest: AudioNode,
  preset: VoiceFxPresetV93,
  enhanceEnabled: boolean
) {
  try {
    if (!enhanceEnabled && preset === "natural") {
      src.connect(dest);
      return;
    }

    const hp = ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = preset === "radioDeep" || preset === "cinemaEpic" ? 65 : 85;

    const low = ctx.createBiquadFilter();
    low.type = "lowshelf";
    low.frequency.value = 180;
    low.gain.value =
      preset === "radioDeep" ? 7.5 :
      preset === "cinemaEpic" ? 6.5 :
      preset === "documentary" ? 4.0 :
      preset === "crispViral" ? -1.5 : 1.5;

    const presence = ctx.createBiquadFilter();
    presence.type = "peaking";
    presence.frequency.value = preset === "crispViral" ? 3600 : 2800;
    presence.Q.value = 1.1;
    presence.gain.value =
      preset === "crispViral" ? 6.0 :
      preset === "radioDeep" ? 3.5 :
      preset === "documentary" ? 2.8 : 2.5;

    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = preset === "cinemaEpic" ? -24 : -18;
    comp.knee.value = 16;
    comp.ratio.value = preset === "cinemaEpic" ? 5 : 3.5;
    comp.attack.value = 0.005;
    comp.release.value = 0.16;

    src.connect(hp);
    hp.connect(low);
    low.connect(presence);
    presence.connect(comp);
    comp.connect(dest);

    // Subtle procedural echo for softHall / cinemaEpic (ZERO MUSIC!)
    if (preset === "softHall" || preset === "cinemaEpic") {
      const delay = ctx.createDelay(0.4);
      delay.delayTime.value = preset === "softHall" ? 0.13 : 0.085;
      const wet = ctx.createGain();
      wet.gain.value = preset === "softHall" ? 0.24 : 0.14;
      const damp = ctx.createBiquadFilter();
      damp.type = "lowpass";
      damp.frequency.value = 2400;
      comp.connect(delay);
      delay.connect(damp);
      damp.connect(wet);
      wet.connect(dest);
    }
  } catch {
    try {
      src.connect(dest);
    } catch {
      // ignore
    }
  }
}
