// ============================================================================
// WAMDA STUDIO V61 — INTERACTIVE RADIAL MIND MAP HD (1920x1080) &
// 2-HOST AI PODCAST WAV ENCODER (ZERO MUSIC • ZERO DEPENDENCIES • ES5-SAFE)
// ============================================================================

export type MindMapBranch = {
  title: string;
  items: string[];
};

export type MindMapData = {
  centerTitle: string;
  branches: MindMapBranch[];
};

export type PodcastTurn = {
  speaker: "male" | "female";
  name: string;
  line: string;
};

export type PodcastData = {
  episodeTitle: string;
  summary: string;
  turns: PodcastTurn[];
};

export type FlashcardItem = {
  front: string;
  back: string;
  tip?: string;
};

export type FlashcardsData = {
  deckTitle: string;
  cards: FlashcardItem[];
};

function roundPill(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.lineTo(x + w - rr, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
  ctx.lineTo(x + w, y + h - rr);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
  ctx.lineTo(x + rr, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
  ctx.lineTo(x, y + rr);
  ctx.quadraticCurveTo(x, y, x + rr, y);
  ctx.closePath();
}

export function renderMindMapCanvasV61(
  canvas: HTMLCanvasElement,
  data: MindMapData,
  brandFooter: string
) {
  const W = 1920;
  const H = 1080;
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const isRtl = /[\u0600-\u06FF]/.test(data.centerTitle || "");
  ctx.save();
  ctx.direction = isRtl ? "rtl" : "ltr";

  // Deep executive dark gradient background
  const bg = ctx.createRadialGradient(W / 2, H / 2, 80, W / 2, H / 2, W * 0.65);
  bg.addColorStop(0, "#151c3b");
  bg.addColorStop(0.55, "#0b1024");
  bg.addColorStop(1, "#050712");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Subtle dot grid
  ctx.fillStyle = "rgba(255,255,255,0.045)";
  for (let x = 40; x < W; x += 64) {
    for (let y = 40; y < H; y += 64) {
      ctx.fillRect(x, y, 2, 2);
    }
  }

  const branchColors = ["#f59e0b", "#38bdf8", "#a855f7", "#10b981", "#fb7185", "#facc15"];
  const branches = (data.branches || []).slice(0, 6);
  const cx = W / 2;
  const cy = H / 2;

  // Place up to 3 branches on the right, 3 on the left (clean balanced horizontal mind map!)
  const rightCount = Math.ceil(branches.length / 2);
  const leftCount = branches.length - rightCount;

  for (let i = 0; i < branches.length; i++) {
    const isRight = i < rightCount;
    const localIdx = isRight ? i : i - rightCount;
    const sideTotal = isRight ? rightCount : Math.max(1, leftCount);
    const col = branchColors[i % branchColors.length];

    const bx = isRight ? W * 0.72 : W * 0.28;
    const spreadY = sideTotal === 1 ? 0 : (localIdx / (sideTotal - 1) - 0.5) * (H * 0.64);
    const by = cy + spreadY;

    // Curved Bezier connector from Center -> Branch Node
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    const ctrlX = isRight ? cx + 220 : cx - 220;
    ctx.bezierCurveTo(ctrlX, cy, ctrlX, by, bx, by);
    ctx.strokeStyle = col;
    ctx.lineWidth = 6;
    ctx.shadowColor = col;
    ctx.shadowBlur = 12;
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Draw Sub-items radiating outward from branch node
    const items = (branches[i].items || []).slice(0, 3);
    for (let j = 0; j < items.length; j++) {
      const subY = by + (j - (items.length - 1) / 2) * 58;
      const subX = isRight ? W * 0.9 : W * 0.1;

      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.quadraticCurveTo((bx + subX) / 2, by, subX, subY);
      ctx.strokeStyle = col;
      ctx.globalAlpha = 0.55;
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.globalAlpha = 1;

      const pillW = 290;
      const pillH = 44;
      const px = isRight ? subX - pillW + 135 : subX - 135;
      ctx.fillStyle = "rgba(15, 23, 42, 0.9)";
      roundPill(ctx, px, subY - pillH / 2, pillW, pillH, 14);
      ctx.fill();
      ctx.strokeStyle = col;
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = "#f8fafc";
      ctx.font = '700 20px "Cairo", Arial, sans-serif';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(String(items[j] || "").slice(0, 26), px + pillW / 2, subY + 1);
    }

    // Main Branch Pill
    const bw = 270;
    const bh = 68;
    ctx.fillStyle = col;
    ctx.shadowColor = col;
    ctx.shadowBlur = 18;
    roundPill(ctx, bx - bw / 2, by - bh / 2, bw, bh, 22);
    ctx.fill();
    ctx.shadowBlur = 0;

    ctx.fillStyle = "#090d20";
    ctx.font = '900 24px "Cairo", Arial, sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(String(branches[i].title || "").slice(0, 22), bx, by + 1);
  }

  // Center Glowing Core Node
  const coreW = 360;
  const coreH = 136;
  ctx.fillStyle = "#1e1b4b";
  ctx.shadowColor = "#818cf8";
  ctx.shadowBlur = 36;
  roundPill(ctx, cx - coreW / 2, cy - coreH / 2, coreW, coreH, 36);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = "#facc15";
  ctx.lineWidth = 5;
  ctx.stroke();

  ctx.fillStyle = "#ffffff";
  ctx.font = '900 32px "Cairo", Arial, sans-serif';
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(String(data.centerTitle || "خريطة ذهنية").slice(0, 26), cx, cy + 2);

  // Top & Bottom Brand Signature
  ctx.fillStyle = "rgba(255,255,255,0.6)";
  ctx.font = '800 22px "Cairo", Arial, sans-serif';
  ctx.fillText(`✦ ${brandFooter || "ومضة ستوديو PRO"} • خريطة ذهنية تفاعلية ✦`, W / 2, H - 34);

  ctx.restore();
}

// Pure ES5-Safe 16-bit PCM WAV Encoder for Downloading 2-Host AI Podcasts!
export function encodeAudioBufferToWavBlob(buffer: AudioBuffer): Blob {
  const numChannels = 1;
  const sampleRate = buffer.sampleRate;
  const samples = buffer.getChannelData(0);
  const dataLength = samples.length * 2;
  const ab = new ArrayBuffer(44 + dataLength);
  const view = new DataView(ab);

  const writeStr = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeStr(0, "RIFF");
  view.setUint32(4, 36 + dataLength, true);
  writeStr(8, "WAVE");
  writeStr(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * numChannels * 2, true);
  view.setUint16(32, numChannels * 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, "data");
  view.setUint32(40, dataLength, true);

  let offset = 44;
  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
    offset += 2;
  }

  return new Blob([ab], { type: "audio/wav" });
}
