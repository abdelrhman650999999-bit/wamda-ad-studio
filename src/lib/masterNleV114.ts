// Wamda Studio v114 — Master NLE Engine (Premiere Pro • DaVinci Lumetri • KineMaster • CapCut Pro)
// 100% Client-Side 60fps Canvas Compositing • Zero Music • Android-Standard MP4 Ready

export type NleMaskKeyV114 = "none" | "roundedCard" | "circle" | "splitH" | "filmFrame";
export type NleCornerBadgeV114 = "none" | "exclusive" | "offer" | "new" | "natural";

export interface MasterNleStateV114 {
  // 1. Premiere Mask & Keyframe Motion
  mask: NleMaskKeyV114;
  keyframeEnabled: boolean;
  kfStartScale: number; // 1.0 .. 1.5
  kfEndScale: number;   // 1.0 .. 1.5
  // 2. DaVinci / Lumetri Color Post-FX
  vignette: number;     // 0 .. 100
  temperature: number;  // -50 (cool) .. +50 (warm)
  filmGrain: number;    // 0 .. 40
  // 3. KineMaster / Broadcast Graphics
  lowerThirdName: string;
  lowerThirdRole: string;
  tickerBanner: string;
  cornerBadge: NleCornerBadgeV114;
  // 4. Premiere Audio Mixer & Markers
  autoDucking: boolean;
  voiceEqPreset: "natural" | "podcast" | "broadcast" | "calm";
  markers: Array<{ id: string; timeSec: number; label: string }>;
}

export const DEFAULT_MASTER_NLE_V114: MasterNleStateV114 = {
  mask: "none",
  keyframeEnabled: false,
  kfStartScale: 1.0,
  kfEndScale: 1.18,
  vignette: 22,
  temperature: 6,
  filmGrain: 0,
  lowerThirdName: "",
  lowerThirdRole: "",
  tickerBanner: "",
  cornerBadge: "none",
  autoDucking: true,
  voiceEqPreset: "natural",
  markers: [],
};

export function computeKeyframeScaleV114(
  state: MasterNleStateV114,
  progress01: number
): number {
  if (!state.keyframeEnabled) return 1;
  const p = Math.max(0, Math.min(1, progress01));
  // Smooth cubic ease-in-out (Premiere Bezier curve)
  const eased = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
  return state.kfStartScale + (state.kfEndScale - state.kfStartScale) * eased;
}

export function drawMasterNleOverlaysV114(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  t: number,
  state: MasterNleStateV114,
  isEn: boolean
): void {
  // 1. Lumetri Color Temperature Overlay
  if (Math.abs(state.temperature) >= 2) {
    ctx.save();
    const alpha = Math.min(0.24, Math.abs(state.temperature) / 220);
    ctx.globalCompositeOperation = "soft-light";
    ctx.fillStyle =
      state.temperature > 0
        ? `rgba(255, 176, 66, ${alpha.toFixed(3)})`
        : `rgba(72, 168, 255, ${alpha.toFixed(3)})`;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }

  // 2. Cinema Radial Vignette
  if (state.vignette > 0) {
    ctx.save();
    const vAlpha = Math.min(0.82, (state.vignette / 100) * 0.78);
    const rad = ctx.createRadialGradient(
      W / 2,
      H / 2,
      Math.min(W, H) * 0.28,
      W / 2,
      H / 2,
      Math.max(W, H) * 0.72
    );
    rad.addColorStop(0, "rgba(0,0,0,0)");
    rad.addColorStop(1, `rgba(2, 4, 10, ${vAlpha.toFixed(3)})`);
    ctx.fillStyle = rad;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }

  // 3. Subtle 35mm Cinema Film Grain (deterministic lightweight stipple — 60fps safe on mobile)
  if (state.filmGrain > 0) {
    ctx.save();
    const dots = Math.min(180, Math.round(state.filmGrain * 4.5));
    const seed = Math.floor(t * 24);
    ctx.fillStyle = "rgba(255,255,255,0.09)";
    for (let i = 0; i < dots; i++) {
      const rx = ((seed * 9301 + i * 49297 + 233280) % 233280) / 233280;
      const ry = ((seed * 49297 + i * 9301 + 111111) % 233280) / 233280;
      ctx.fillRect(rx * W, ry * H, 2, 2);
    }
    ctx.restore();
  }

  // 4. Premiere / CapCut Mask & Frame Overlays
  if (state.mask === "roundedCard") {
    ctx.save();
    const pad = Math.round(Math.min(W, H) * 0.045);
    ctx.strokeStyle = "rgba(245, 197, 66, 0.75)";
    ctx.lineWidth = Math.max(3, Math.round(W * 0.005));
    ctx.strokeRect(pad, pad, W - pad * 2, H - pad * 2);
    ctx.restore();
  } else if (state.mask === "circle") {
    ctx.save();
    const r = Math.min(W, H) * 0.42;
    ctx.fillStyle = "rgba(4, 6, 12, 0.88)";
    ctx.beginPath();
    ctx.rect(0, 0, W, H);
    ctx.arc(W / 2, H / 2, r, 0, Math.PI * 2, true);
    ctx.fill("evenodd");
    ctx.strokeStyle = "#f5c542";
    ctx.lineWidth = Math.max(3, Math.round(W * 0.006));
    ctx.beginPath();
    ctx.arc(W / 2, H / 2, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  } else if (state.mask === "splitH") {
    ctx.save();
    ctx.fillStyle = "rgba(245, 197, 66, 0.85)";
    ctx.fillRect(0, H / 2 - 2, W, 4);
    ctx.restore();
  } else if (state.mask === "filmFrame") {
    ctx.save();
    const pad = Math.round(Math.min(W, H) * 0.05);
    const len = Math.round(Math.min(W, H) * 0.065);
    ctx.strokeStyle = "rgba(255,255,255,0.85)";
    ctx.lineWidth = Math.max(2.5, Math.round(W * 0.004));
    ctx.beginPath();
    // 4 viewfinder corner brackets
    ctx.moveTo(pad, pad + len); ctx.lineTo(pad, pad); ctx.lineTo(pad + len, pad);
    ctx.moveTo(W - pad - len, pad); ctx.lineTo(W - pad, pad); ctx.lineTo(W - pad, pad + len);
    ctx.moveTo(pad, H - pad - len); ctx.lineTo(pad, H - pad); ctx.lineTo(pad + len, H - pad);
    ctx.moveTo(W - pad - len, H - pad); ctx.lineTo(W - pad, H - pad); ctx.lineTo(W - pad, H - pad - len);
    ctx.stroke();

    // Blinking REC dot + Live SMPTE Timecode
    const blink = Math.floor(t * 2) % 2 === 0;
    if (blink) {
      ctx.fillStyle = "#ef4444";
      ctx.beginPath();
      ctx.arc(pad + 22, pad + 26, 7, 0, Math.PI * 2);
      ctx.fill();
    }
    const mins = Math.floor(t / 60).toString().padStart(2, "0");
    const secs = Math.floor(t % 60).toString().padStart(2, "0");
    const frames = Math.floor((t % 1) * 30).toString().padStart(2, "0");
    ctx.font = `800 ${Math.round(Math.min(W, H) * 0.026)}px monospace`;
    ctx.fillStyle = "rgba(255,255,255,0.92)";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(`REC  00:${mins}:${secs}:${frames}  4K`, pad + 38, pad + 27);
    ctx.restore();
  }

  // 5. KineMaster Corner Callout Badge
  if (state.cornerBadge !== "none") {
    const map: Record<Exclude<NleCornerBadgeV114, "none">, { ar: string; en: string; bg: string; fg: string }> = {
      exclusive: { ar: "💎 حصري", en: "💎 EXCLUSIVE", bg: "#f5c542", fg: "#090b12" },
      offer: { ar: "🔥 عرض خاص", en: "🔥 SPECIAL OFFER", bg: "#ef4444", fg: "#ffffff" },
      new: { ar: "✨ جديد", en: "✨ NEW", bg: "#10b981", fg: "#04120d" },
      natural: { ar: "🌿 طبيعي 100%", en: "🌿 100% PURE", bg: "#059669", fg: "#ffffff" },
    };
    const b = map[state.cornerBadge];
    const pad = Math.round(Math.min(W, H) * 0.045);
    const bw = Math.round(Math.min(W, H) * 0.34);
    const bh = Math.round(Math.min(W, H) * 0.068);
    ctx.save();
    ctx.fillStyle = b.bg;
    ctx.fillRect(W - pad - bw, pad + Math.round(H * 0.055), bw, bh);
    ctx.fillStyle = b.fg;
    ctx.font = `900 ${Math.round(bh * 0.48)}px Cairo, Tajawal, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(isEn ? b.en : b.ar, W - pad - bw / 2, pad + Math.round(H * 0.055) + bh / 2);
    ctx.restore();
  }

  // 6. Premiere Broadcast Animated Lower-Third Nameplate
  if (state.lowerThirdName.trim()) {
    const slideIn = Math.min(1, t / 0.6);
    const ease = 1 - Math.pow(1 - slideIn, 3);
    const pad = Math.round(Math.min(W, H) * 0.05);
    const boxW = Math.round(W * 0.68);
    const boxH = Math.round(Math.min(W, H) * 0.13);
    const bx = pad - (1 - ease) * 80;
    const by = H - Math.round(H * 0.24);

    ctx.save();
    ctx.globalAlpha = ease;
    ctx.fillStyle = "rgba(8, 11, 20, 0.86)";
    ctx.fillRect(bx, by, boxW, boxH);
    // Royal gold vertical accent bar
    ctx.fillStyle = "#f5c542";
    ctx.fillRect(bx + boxW - 8, by, 8, boxH);
    ctx.fillStyle = "#ffffff";
    ctx.font = `900 ${Math.round(boxH * 0.36)}px Cairo, Tajawal, sans-serif`;
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    ctx.fillText(state.lowerThirdName.trim().slice(0, 32), bx + boxW - 22, by + boxH * 0.36);
    if (state.lowerThirdRole.trim()) {
      ctx.fillStyle = "#fcd34d";
      ctx.font = `700 ${Math.round(boxH * 0.24)}px Cairo, Tajawal, sans-serif`;
      ctx.fillText(state.lowerThirdRole.trim().slice(0, 42), bx + boxW - 22, by + boxH * 0.72);
    }
    ctx.restore();
  }

  // 7. Broadcast News / Offer Scrolling Ticker Tape
  if (state.tickerBanner.trim()) {
    const barH = Math.round(Math.min(W, H) * 0.068);
    const by = H - barH;
    const txt = `  ✦  ${state.tickerBanner.trim()}  ✦  ${state.tickerBanner.trim()}  `;
    ctx.save();
    ctx.fillStyle = "rgba(9, 12, 22, 0.92)";
    ctx.fillRect(0, by, W, barH);
    ctx.fillStyle = "#f5c542";
    ctx.fillRect(0, by, W, 3);
    ctx.font = `800 ${Math.round(barH * 0.48)}px Cairo, Tajawal, sans-serif`;
    ctx.fillStyle = "#fef3c7";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    const tw = Math.max(W, ctx.measureText(txt).width);
    const offset = (t * 95) % tw;
    ctx.fillText(txt, W - offset, by + barH / 2 + 1);
    ctx.fillText(txt, W - offset + tw, by + barH / 2 + 1);
    ctx.restore();
  }
}
