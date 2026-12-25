// Bulletproof ISO BMFF MP4 Duration Patcher for Facebook Reels, YouTube Shorts, Instagram & TikTok (ES5-safe)
// Handles BOTH version 0 (32-bit) AND version 1 (64-bit) mvhd, tkhd, mdhd, mehd, and elst boxes
// and uses the exact movieTimescale read from mvhd (fixing the Facebook Reels "< 3 seconds" bug!).

function writeUint64AsTwo32(view: DataView, offset: number, value: number) {
  const safe = Math.max(0, Math.round(value));
  const hi = Math.floor(safe / 4294967296);
  const lo = safe >>> 0;
  view.setUint32(offset, hi, false);
  view.setUint32(offset + 4, lo, false);
}

export async function fixMp4DurationForReels(
  blob: Blob,
  durationSec: number
): Promise<Blob> {
  try {
    if (!blob || blob.type.indexOf("mp4") === -1) return blob;
    const buf = await blob.arrayBuffer();
    const bytes = new Uint8Array(buf);
    const view = new DataView(buf);
    const len = bytes.length;
    const safeDur = Math.max(3.5, durationSec);

    const readType = (o: number) =>
      String.fromCharCode(bytes[o], bytes[o + 1], bytes[o + 2], bytes[o + 3]);

    // Pass 1: Discover the exact movieTimescale from mvhd (NEVER hardcode 1000!)
    let movieTimescale = 1000;
    const findTimescale = (start: number, end: number) => {
      let pos = start;
      while (pos + 8 <= end) {
        let size = view.getUint32(pos, false);
        const type = readType(pos + 4);
        let headerSize = 8;
        if (size === 1 && pos + 16 <= end) {
          size = view.getUint32(pos + 12, false);
          headerSize = 16;
        } else if (size === 0) {
          size = end - pos;
        }
        if (size < headerSize || pos + size > end) break;
        const boxEnd = pos + size;
        if (type === "moov") {
          findTimescale(pos + headerSize, boxEnd);
        } else if (type === "mvhd") {
          const ver = bytes[pos + headerSize];
          if (ver === 0 && pos + headerSize + 20 <= boxEnd) {
            const ts = view.getUint32(pos + headerSize + 12, false);
            if (ts > 0) movieTimescale = ts;
          } else if (ver === 1 && pos + headerSize + 32 <= boxEnd) {
            const ts = view.getUint32(pos + headerSize + 20, false);
            if (ts > 0) movieTimescale = ts;
          }
        }
        pos = boxEnd;
      }
    };
    findTimescale(0, len);

    const movieDurTicks = Math.round(safeDur * movieTimescale);

    // Pass 2: Patch mvhd, tkhd, mdhd, mehd, and elst consistently (ver 0 AND ver 1)
    const containers = ["moov", "trak", "mdia", "mvex", "edts"];
    const patchBox = (start: number, end: number) => {
      let pos = start;
      while (pos + 8 <= end) {
        let size = view.getUint32(pos, false);
        const type = readType(pos + 4);
        let headerSize = 8;
        if (size === 1 && pos + 16 <= end) {
          size = view.getUint32(pos + 12, false);
          headerSize = 16;
        } else if (size === 0) {
          size = end - pos;
        }
        if (size < headerSize || pos + size > end) break;
        const boxEnd = pos + size;
        const body = pos + headerSize;

        if (containers.indexOf(type) !== -1) {
          patchBox(body, boxEnd);
        } else if (type === "mvhd") {
          const ver = bytes[body];
          if (ver === 0 && body + 20 <= boxEnd) {
            view.setUint32(body + 16, movieDurTicks, false);
          } else if (ver === 1 && body + 32 <= boxEnd) {
            writeUint64AsTwo32(view, body + 24, movieDurTicks);
          }
        } else if (type === "tkhd") {
          const ver = bytes[body];
          if (ver === 0 && body + 24 <= boxEnd) {
            view.setUint32(body + 20, movieDurTicks, false);
          } else if (ver === 1 && body + 36 <= boxEnd) {
            writeUint64AsTwo32(view, body + 28, movieDurTicks);
          }
        } else if (type === "mdhd") {
          const ver = bytes[body];
          if (ver === 0 && body + 20 <= boxEnd) {
            const mediaTs = view.getUint32(body + 12, false) || movieTimescale;
            view.setUint32(body + 16, Math.round(safeDur * mediaTs), false);
          } else if (ver === 1 && body + 32 <= boxEnd) {
            const mediaTs = view.getUint32(body + 20, false) || movieTimescale;
            writeUint64AsTwo32(view, body + 24, Math.round(safeDur * mediaTs));
          }
        } else if (type === "mehd") {
          const ver = bytes[body];
          if (ver === 0 && body + 8 <= boxEnd) {
            view.setUint32(body + 4, movieDurTicks, false);
          } else if (ver === 1 && body + 12 <= boxEnd) {
            writeUint64AsTwo32(view, body + 4, movieDurTicks);
          }
        } else if (type === "elst") {
          const ver = bytes[body];
          if (body + 8 <= boxEnd) {
            const entryCount = view.getUint32(body + 4, false);
            if (entryCount === 1) {
              if (ver === 0 && body + 20 <= boxEnd) {
                const segDur = view.getUint32(body + 8, false);
                if (segDur === 0 || segDur < movieTimescale * 3) {
                  view.setUint32(body + 8, movieDurTicks, false);
                }
              } else if (ver === 1 && body + 28 <= boxEnd) {
                writeUint64AsTwo32(view, body + 8, movieDurTicks);
              }
            }
          }
        }

        pos = boxEnd;
      }
    };

    patchBox(0, len);
    return new Blob([buf], { type: blob.type });
  } catch {
    return blob;
  }
}
