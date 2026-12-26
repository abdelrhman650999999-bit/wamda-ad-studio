// V72: CAPCUT-GRADE MOBILE NLE CORE UTILITIES
// Thumbnail extractor • MP4 duration patcher • Script-to-Synced-Captions splitter • PiP B-Roll renderer
// 100% ES5-Safe TypeScript • ZERO MUSIC

export interface PipOverlayV72 {
  id: string;
  name: string;
  url: string;
  startSec: number;
  endSec: number;
  position: "topCenter" | "center" | "topRight" | "topLeft" | "bottomRight";
  scale: number; // 0.22 .. 0.65
  rounded: boolean;
}

export async function extractVideoThumbnailV72(videoUrl: string): Promise<{ thumbUrl: string; duration: number }> {
  return new Promise((resolve) => {
    const vid = document.createElement("video");
    vid.src = videoUrl;
    vid.muted = true;
    vid.playsInline = true;
    vid.preload = "auto";
    vid.crossOrigin = "anonymous";

    let settled = false;
    const finish = (thumbUrl: string, duration: number) => {
      if (settled) return;
      settled = true;
      resolve({ thumbUrl, duration: Math.max(1, Number.isFinite(duration) && duration > 0 ? duration : 6) });
    };

    const timer = setTimeout(() => finish("", vid.duration || 6), 4000);

    vid.onloadeddata = () => {
      try {
        const seekTo = Math.min(0.4, Math.max(0.05, (vid.duration || 4) * 0.12));
        vid.currentTime = seekTo;
      } catch {
        clearTimeout(timer);
        finish("", vid.duration || 6);
      }
    };

    vid.onseeked = () => {
      try {
        const c = document.createElement("canvas");
        c.width = 160;
        c.height = 160;
        const ctx = c.getContext("2d");
        if (ctx && vid.videoWidth > 0 && vid.videoHeight > 0) {
          const s = Math.max(c.width / vid.videoWidth, c.height / vid.videoHeight);
          const dw = vid.videoWidth * s;
          const dh = vid.videoHeight * s;
          ctx.drawImage(vid, (c.width - dw) / 2, (c.height - dh) / 2, dw, dh);
          clearTimeout(timer);
          finish(c.toDataURL("image/jpeg", 0.68), vid.duration || 6);
          return;
        }
      } catch {
        // ignore canvas capture error
      }
      clearTimeout(timer);
      finish("", vid.duration || 6);
    };

    vid.onerror = () => {
      clearTimeout(timer);
      finish("", 6);
    };
  });
}

// Split any Arabic or English script into punchy 4-5 word timed viral captions
export function splitScriptToTimedCaptionsV72(
  script: string,
  totalDuration: number
): Array<{ startSec: number; endSec: number; text: string }> {
  const clean = script
    .replace(/\s+/g, " ")
    .replace(/[*_`#]+/g, "")
    .trim();
  if (!clean || totalDuration <= 0.5) return [];

  const words = clean.split(" ").filter(Boolean);
  const chunks: string[] = [];
  let buf: string[] = [];
  for (let i = 0; i < words.length; i++) {
    buf.push(words[i]);
    const endsPunct = /[.!؟،,:;]$/.test(words[i]);
    if (buf.length >= 5 || (buf.length >= 3 && endsPunct)) {
      chunks.push(buf.join(" "));
      buf = [];
    }
  }
  if (buf.length > 0) chunks.push(buf.join(" "));

  const count = chunks.length;
  const slice = totalDuration / count;
  return chunks.map((text, idx) => ({
    startSec: Number((idx * slice).toFixed(2)),
    endSec: Number(Math.min(totalDuration, (idx + 1) * slice - 0.04).toFixed(2)),
    text,
  }));
}

function roundRectPathV72(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

export function drawPipOverlayV72(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  t: number,
  pip: PipOverlayV72,
  img: HTMLImageElement
) {
  if (t < pip.startSec || t > pip.endSec) return;
  if (!img.complete || img.naturalWidth === 0) return;

  const localT = t - pip.startSec;
  const remT = pip.endSec - t;
  const popIn = Math.min(1, localT / 0.22);
  const popOut = Math.min(1, remT / 0.18);
  const animScale = 0.82 + 0.18 * Math.min(popIn, popOut);
  const alpha = Math.min(1, Math.min(popIn, popOut));

  const targetW = Math.round(W * pip.scale);
  const aspect = img.naturalHeight / Math.max(1, img.naturalWidth);
  const targetH = Math.min(Math.round(H * 0.45), Math.round(targetW * aspect));
  const pad = Math.round(Math.min(W, H) * 0.055);

  let cx = W / 2;
  let cy = H * 0.34;
  if (pip.position === "topCenter") {
    cx = W / 2;
    cy = pad + targetH / 2 + Math.round(H * 0.08);
  } else if (pip.position === "center") {
    cx = W / 2;
    cy = H * 0.44;
  } else if (pip.position === "topRight") {
    cx = W - pad - targetW / 2;
    cy = pad + targetH / 2 + Math.round(H * 0.08);
  } else if (pip.position === "topLeft") {
    cx = pad + targetW / 2;
    cy = pad + targetH / 2 + Math.round(H * 0.08);
  } else if (pip.position === "bottomRight") {
    cx = W - pad - targetW / 2;
    cy = H - pad - targetH / 2 - Math.round(H * 0.18);
  }

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(cx, cy);
  ctx.scale(animScale, animScale);

  const rx = -targetW / 2;
  const ry = -targetH / 2;
  const radius = pip.rounded ? 22 : 4;

  ctx.shadowColor = "rgba(0,0,0,0.65)";
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 10;

  roundRectPathV72(ctx, rx, ry, targetW, targetH, radius);
  ctx.fillStyle = "#000000";
  ctx.fill();

  ctx.save();
  roundRectPathV72(ctx, rx, ry, targetW, targetH, radius);
  ctx.clip();
  ctx.drawImage(img, rx, ry, targetW, targetH);
  ctx.restore();

  ctx.shadowColor = "transparent";
  ctx.strokeStyle = "rgba(255,255,255,0.82)";
  ctx.lineWidth = 3;
  roundRectPathV72(ctx, rx, ry, targetW, targetH, radius);
  ctx.stroke();

  ctx.restore();
}

// Patch MP4 mvhd/tkhd/mdhd duration headers so Android/YouTube/Facebook read exact duration
export async function patchMp4DurationV72(blob: Blob, durationSec: number): Promise<Blob> {
  try {
    const ab = await blob.arrayBuffer();
    const u8 = new Uint8Array(ab);
    const dv = new DataView(ab);
    const len = u8.length;
    const readStr = (o: number) =>
      String.fromCharCode(u8[o], u8[o + 1], u8[o + 2], u8[o + 3]);

    const walk = (start: number, end: number) => {
      let pos = start;
      while (pos + 8 <= end) {
        let size = dv.getUint32(pos, false);
        if (size === 0) size = end - pos;
        if (size < 8 || pos + size > end) break;
        const type = readStr(pos + 4);
        if (type === "moov" || type === "trak" || type === "mdia") {
          walk(pos + 8, pos + size);
        } else if (type === "mvhd" || type === "mdhd") {
          const ver = u8[pos + 8];
          if (ver === 0 && pos + 28 <= end) {
            const timescale = dv.getUint32(pos + 20, false) || 1000;
            dv.setUint32(pos + 24, Math.max(1, Math.round(durationSec * timescale)), false);
          }
        }
        pos += size;
      }
    };
    walk(0, len);
    return new Blob([ab], { type: blob.type || "video/mp4" });
  } catch {
    return blob;
  }
}
