// V70: PURE WEBAUDIO CINEMA SFX ENGINE FOR 1-TAP AUTO-MONTAGE
// 100% Synthesized Sound Effects (Whoosh, Caption Pop, Hook Boom, Shutter, Glitch)
// ZERO MUSIC • ES5-Safe TypeScript • Works in Live Preview & MP4/WebM Export

export type SfxKindV70 = "whoosh" | "pop" | "boom" | "shutter" | "glitch";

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
      // Crisp CapCut / Hormozi Caption Pop
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(340, t0);
      osc.frequency.exponentialRampToValueAtTime(880, t0 + 0.045);
      osc.frequency.exponentialRampToValueAtTime(520, t0 + 0.085);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, t0);
      g.gain.linearRampToValueAtTime(0.16 * v, t0 + 0.012);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.09);
      osc.connect(g);
      g.connect(dest);
      osc.start(t0);
      osc.stop(t0 + 0.1);
      return;
    }

    if (kind === "boom") {
      // Deep Cinema Sub-Impact (Hook / Zoom Punch)
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(145, t0);
      osc.frequency.exponentialRampToValueAtTime(38, t0 + 0.28);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, t0);
      g.gain.linearRampToValueAtTime(0.28 * v, t0 + 0.018);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.34);
      osc.connect(g);
      g.connect(dest);
      osc.start(t0);
      osc.stop(t0 + 0.36);
      return;
    }

    if (kind === "shutter") {
      // Crisp Camera Shutter / Flash Snap
      const osc = ctx.createOscillator();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(1650, t0);
      osc.frequency.exponentialRampToValueAtTime(260, t0 + 0.1);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, t0);
      g.gain.linearRampToValueAtTime(0.2 * v, t0 + 0.008);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.12);
      osc.connect(g);
      g.connect(dest);
      osc.start(t0);
      osc.stop(t0 + 0.14);
      return;
    }

    if (kind === "glitch") {
      // Digital Stutter Burst
      const osc = ctx.createOscillator();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(210, t0);
      osc.frequency.setValueAtTime(960, t0 + 0.035);
      osc.frequency.setValueAtTime(320, t0 + 0.08);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, t0);
      g.gain.linearRampToValueAtTime(0.14 * v, t0 + 0.012);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.15);
      osc.connect(g);
      g.connect(dest);
      osc.start(t0);
      osc.stop(t0 + 0.17);
      return;
    }

    // Default: Smooth Air Whoosh (Whip / Zoom / Spin Transition)
    const dur = 0.24;
    const count = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, count, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < count; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.sin((i / count) * Math.PI);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    const flt = ctx.createBiquadFilter();
    flt.type = "bandpass";
    flt.Q.setValueAtTime(1.4, t0);
    flt.frequency.setValueAtTime(320, t0);
    flt.frequency.exponentialRampToValueAtTime(2300, t0 + dur * 0.48);
    flt.frequency.exponentialRampToValueAtTime(380, t0 + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, t0);
    g.gain.linearRampToValueAtTime(0.24 * v, t0 + dur * 0.35);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    noise.connect(flt);
    flt.connect(g);
    g.connect(dest);
    noise.start(t0);
    noise.stop(t0 + dur + 0.02);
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
  captionStarts: number[]
) {
  // 1. Opening Cinema Hook Boom
  playCinemaSfxV70(ctx, dest, baseTime + 0.08, "boom", 0.9);

  // 2. Transition SFX on every clip cut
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

  // 3. Crisp Pop SFX on every caption appearance (spaced at least 0.5s apart)
  let lastPop = -1;
  for (let i = 0; i < captionStarts.length; i++) {
    const st = captionStarts[i];
    if (st >= 0.15 && st - lastPop >= 0.45) {
      playCinemaSfxV70(ctx, dest, baseTime + st, "pop", 0.85);
      lastPop = st;
    }
  }
}
