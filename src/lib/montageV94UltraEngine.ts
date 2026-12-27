// V94: AFTER-EFFECTS CINEMA OVERLAYS FOR MONTAGE STUDIO
// • 5 Live Animated Audio Waveform Visualizers (Neon Bars, Gold Wave, Pulse Ring, Minimal Dots)
// • Animated 2.0s Opening Hook Title Card + 2.2s Closing CTA Outro Card
// Pure Canvas2D • 60fps • ES5-Safe TypeScript • ZERO MUSIC

export type WaveformStyleV94 = "none" | "neonBars" | "goldWave" | "pulseRing" | "minimalDots";

export const WAVEFORM_OPTIONS_V94: Array<{
  id: WaveformStyleV94;
  ar: string;
  en: string;
  icon: string;
}> = [
  { id: "none", ar: "بدون موجة", en: "Off", icon: "⚪" },
  { id: "neonBars", ar: "أعمدة نيون حية", en: "Neon Bars", icon: "📊" },
  { id: "goldWave", ar: "موجة ذهبية ناعمة", en: "Gold Wave", icon: "〰️" },
  { id: "pulseRing", ar: "حلقة نبض دائرية", en: "Pulse Ring", icon: "⭕" },
  { id: "minimalDots", ar: "نقاط إيقاعية", en: "Rhythm Dots", icon: "✨" },
];

export function drawAudioWaveformV94(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  t: number,
  style: WaveformStyleV94,
  barOffset: number
) {
  if (style === "none") return;
  ctx.save();
  const baseY = H - barOffset - Math.round(H * 0.085);

  if (style === "neonBars") {
    const bars = 32;
    const totalW = W * 0.78;
    const startX = (W - totalW) / 2;
    const gap = totalW / bars;
    const bw = Math.max(4, gap * 0.56);
    for (let i = 0; i < bars; i++) {
      const centerWeight = 1 - Math.abs(i - bars / 2) / (bars / 2);
      const wave =
        Math.abs(Math.sin(t * 7.5 + i * 0.55) * 0.65 + Math.cos(t * 11.2 - i * 0.35) * 0.35);
      const bh = Math.max(8, (18 + wave * 68) * (0.45 + centerWeight * 0.75));
      const g = ctx.createLinearGradient(0, baseY - bh, 0, baseY);
      g.addColorStop(0, "#22d3ee");
      g.addColorStop(0.5, "#a855f7");
      g.addColorStop(1, "#facc15");
      ctx.fillStyle = g;
      ctx.shadowColor = "#22d3ee";
      ctx.shadowBlur = 10;
      ctx.fillRect(startX + i * gap, baseY - bh, bw, bh);
    }
  } else if (style === "goldWave") {
    ctx.strokeStyle = "#fde047";
    ctx.lineWidth = 4.5;
    ctx.shadowColor = "#f59e0b";
    ctx.shadowBlur = 14;
    ctx.beginPath();
    const startX = W * 0.1;
    const endX = W * 0.9;
    const steps = 64;
    for (let i = 0; i <= steps; i++) {
      const p = i / steps;
      const x = startX + (endX - startX) * p;
      const env = Math.sin(p * Math.PI);
      const y = baseY - 24 + Math.sin(t * 9 + p * 18) * 26 * env + Math.cos(t * 5 - p * 10) * 10 * env;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  } else if (style === "pulseRing") {
    const cx = W / 2;
    const cy = H * 0.5;
    const rBase = Math.min(W, H) * 0.22;
    const segments = 48;
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 4;
    ctx.shadowColor = "#38bdf8";
    ctx.shadowBlur = 16;
    ctx.beginPath();
    for (let i = 0; i <= segments; i++) {
      const a = (i / segments) * Math.PI * 2;
      const r = rBase + Math.sin(t * 8 + i * 0.7) * 14 + Math.cos(t * 13 - i * 0.4) * 7;
      const x = cx + Math.cos(a) * r;
      const y = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.stroke();
  } else if (style === "minimalDots") {
    const dots = 24;
    const totalW = W * 0.72;
    const startX = (W - totalW) / 2;
    const gap = totalW / (dots - 1);
    for (let i = 0; i < dots; i++) {
      const amp = Math.sin(t * 8 + i * 0.65) * 18;
      const rad = 4 + Math.abs(Math.cos(t * 6 + i * 0.5)) * 4;
      ctx.fillStyle = i % 2 === 0 ? "#facc15" : "#ffffff";
      ctx.beginPath();
      ctx.arc(startX + i * gap, baseY - 22 + amp, rad, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

export function drawIntroOutroCardsV94(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  t: number,
  totalSec: number,
  introTitle: string,
  outroEnabled: boolean,
  channelHandle: string
) {
  // 1. Animated Opening Hook Title Card (0.0s .. 2.0s)
  if (introTitle.trim() && t >= 0 && t <= 2.0) {
    const enter = Math.min(1, t / 0.35);
    const exit = t > 1.55 ? Math.max(0, 1 - (t - 1.55) / 0.45) : 1;
    const alpha = enter * exit;
    const scale = 0.85 + 0.15 * enter;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = "rgba(4, 8, 22, 0.72)";
    ctx.fillRect(0, 0, W, H);
    ctx.translate(W / 2, H / 2);
    ctx.scale(scale, scale);

    // Accent bars
    ctx.fillStyle = "#facc15";
    ctx.fillRect(-130, -90, 260, 6);
    ctx.fillRect(-130, 82, 260, 6);

    const fSize = Math.round(Math.min(W, H) * 0.072);
    ctx.font = `900 ${fSize}px "Cairo", "Inter", sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.direction = /[؀-ۿ]/.test(introTitle) ? "rtl" : "ltr";
    ctx.shadowColor = "rgba(0,0,0,0.9)";
    ctx.shadowBlur = 20;
    ctx.fillStyle = "#ffffff";
    ctx.fillText(introTitle.trim().slice(0, 42), 0, -4, W * 0.84);

    if (channelHandle.trim()) {
      ctx.font = `800 ${Math.round(fSize * 0.42)}px "Cairo", sans-serif`;
      ctx.fillStyle = "#38bdf8";
      ctx.fillText(channelHandle.trim(), 0, 52);
    }
    ctx.restore();
  }

  // 2. Animated Closing CTA Outro Card (last 2.2s)
  if (outroEnabled && totalSec > 3.5 && t >= totalSec - 2.2) {
    const p = Math.min(1, (t - (totalSec - 2.2)) / 0.4);
    ctx.save();
    ctx.globalAlpha = p;
    const grad = ctx.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, "rgba(7, 11, 30, 0.86)");
    grad.addColorStop(1, "rgba(46, 16, 101, 0.86)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    const fSize = Math.round(Math.min(W, H) * 0.064);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.direction = "rtl";
    ctx.font = `900 ${fSize}px "Cairo", sans-serif`;
    ctx.fillStyle = "#facc15";
    ctx.fillText("تابع القناة للمزيد 🔔", W / 2, H * 0.46);

    ctx.font = `800 ${Math.round(fSize * 0.56)}px "Cairo", sans-serif`;
    ctx.fillStyle = "#ffffff";
    ctx.fillText(channelHandle.trim() || "@WamdaWai", W / 2, H * 0.56);
    ctx.restore();
  }
}
