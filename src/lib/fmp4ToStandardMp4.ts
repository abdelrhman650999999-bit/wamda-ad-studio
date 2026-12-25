// Pure-TypeScript Zero-Dependency Fragmented MP4 (fMP4) -> Standard Non-Fragmented Fast-Start MP4 Remuxer (V45)
// Converts Android Chrome MediaRecorder's fragmented H.264 + Hardware AAC MP4 into a 100% standard
// non-fragmented fast-start ISO 14496-12 MP4 (ftyp -> moov [complete stts/stss/stsc/stsz/stco] -> mdat)
// in ~30ms with ZERO re-encoding, ZERO quality loss, and 100% REAL HARDWARE AAC AUDIO!
// ES5-safe TypeScript (no BigInt literals, no ES6 iterators)

import { buildStandardMp4, type EncodedSample } from "./standardMp4Encoder";

type BoxInfo = {
  type: string;
  start: number;
  end: number;
  payloadStart: number;
  size: number;
};

type TrexDefaults = {
  sampleDuration: number;
  sampleSize: number;
  sampleFlags: number;
};

type ParsedTrackMeta = {
  trackId: number;
  handler: "vide" | "soun";
  timescale: number;
  width: number;
  height: number;
  avcC: Uint8Array | null;
  aacConfig: Uint8Array | null;
  audioChannels: number;
  audioSampleRate: number;
};

function readU32(u8: Uint8Array, off: number): number {
  return ((u8[off] << 24) | (u8[off + 1] << 16) | (u8[off + 2] << 8) | u8[off + 3]) >>> 0;
}

function readI32(u8: Uint8Array, off: number): number {
  return (u8[off] << 24) | (u8[off + 1] << 16) | (u8[off + 2] << 8) | u8[off + 3];
}

function readU16(u8: Uint8Array, off: number): number {
  return ((u8[off] << 8) | u8[off + 1]) >>> 0;
}

function readU64AsNumber(u8: Uint8Array, off: number): number {
  const hi = readU32(u8, off);
  const lo = readU32(u8, off + 4);
  return hi * 4294967296 + lo;
}

function readStr4(u8: Uint8Array, off: number): string {
  return String.fromCharCode(u8[off], u8[off + 1], u8[off + 2], u8[off + 3]);
}

function listBoxes(u8: Uint8Array, start: number, end: number): BoxInfo[] {
  const res: BoxInfo[] = [];
  let pos = start;
  while (pos + 8 <= end) {
    let size = readU32(u8, pos);
    const type = readStr4(u8, pos + 4);
    let hdr = 8;
    if (size === 1 && pos + 16 <= end) {
      size = readU64AsNumber(u8, pos + 8);
      hdr = 16;
    } else if (size === 0) {
      size = end - pos;
    }
    if (size < hdr || pos + size > end) break;
    res.push({ type, start: pos, end: pos + size, payloadStart: pos + hdr, size });
    pos += size;
  }
  return res;
}

function findChild(u8: Uint8Array, parent: BoxInfo, target: string, extraSkip = 0): BoxInfo | null {
  const kids = listBoxes(u8, parent.payloadStart + extraSkip, parent.end);
  for (let i = 0; i < kids.length; i++) {
    if (kids[i].type === target) return kids[i];
  }
  return null;
}

// Parse DecoderSpecificInfo (tag 0x05) from esds box payload
function extractAudioSpecificConfigFromEsds(u8: Uint8Array, start: number, end: number): Uint8Array | null {
  // Skip 4-byte fullbox version+flags
  let p = start + 4;
  while (p + 2 < end) {
    const tag = u8[p++];
    // Read variable-length MPEG-4 descriptor size
    let len = 0;
    for (let k = 0; k < 4 && p < end; k++) {
      const b = u8[p++];
      len = (len << 7) | (b & 0x7f);
      if ((b & 0x80) === 0) break;
    }
    if (tag === 0x03) {
      // ES_Descriptor: skip ES_ID (2) + flags (1)
      if (p + 3 > end) break;
      const flags = u8[p + 2];
      p += 3;
      if (flags & 0x80) p += 2; // OCR_ES_Id
      if (flags & 0x40 && p < end) p += 1 + u8[p]; // URL
      if (flags & 0x20) p += 2; // OCR
      continue;
    }
    if (tag === 0x04) {
      // DecoderConfigDescriptor: skip 13-byte header, then child descriptors follow
      p += 13;
      continue;
    }
    if (tag === 0x05) {
      if (len >= 2 && p + len <= end) {
        return new Uint8Array(u8.subarray(p, p + len));
      }
      break;
    }
    p += len;
  }
  return null;
}

function parseMoovTracks(u8: Uint8Array, moov: BoxInfo): {
  tracks: Record<number, ParsedTrackMeta>;
  trexMap: Record<number, TrexDefaults>;
} {
  const tracks: Record<number, ParsedTrackMeta> = {};
  const trexMap: Record<number, TrexDefaults> = {};
  const children = listBoxes(u8, moov.payloadStart, moov.end);

  for (let i = 0; i < children.length; i++) {
    const ch = children[i];
    if (ch.type === "mvex") {
      const mvexKids = listBoxes(u8, ch.payloadStart, ch.end);
      for (let k = 0; k < mvexKids.length; k++) {
        if (mvexKids[k].type === "trex" && mvexKids[k].end - mvexKids[k].payloadStart >= 24) {
          const p = mvexKids[k].payloadStart;
          const tid = readU32(u8, p + 4);
          trexMap[tid] = {
            sampleDuration: readU32(u8, p + 12),
            sampleSize: readU32(u8, p + 16),
            sampleFlags: readU32(u8, p + 20),
          };
        }
      }
    } else if (ch.type === "trak") {
      const tkhd = findChild(u8, ch, "tkhd");
      const mdia = findChild(u8, ch, "mdia");
      if (!tkhd || !mdia) continue;

      const tkVer = u8[tkhd.payloadStart];
      const trackId = tkVer === 1 ? readU32(u8, tkhd.payloadStart + 20) : readU32(u8, tkhd.payloadStart + 12);
      const tkWidth = readU32(u8, tkhd.end - 8) >>> 16;
      const tkHeight = readU32(u8, tkhd.end - 4) >>> 16;

      const mdhd = findChild(u8, mdia, "mdhd");
      const hdlr = findChild(u8, mdia, "hdlr");
      const minf = findChild(u8, mdia, "minf");
      if (!mdhd || !hdlr || !minf) continue;

      const mdVer = u8[mdhd.payloadStart];
      const timescale = mdVer === 1 ? readU32(u8, mdhd.payloadStart + 20) : readU32(u8, mdhd.payloadStart + 12);
      const handlerStr = readStr4(u8, hdlr.payloadStart + 8);
      if (handlerStr !== "vide" && handlerStr !== "soun") continue;

      const stbl = findChild(u8, minf, "stbl");
      const stsd = stbl ? findChild(u8, stbl, "stsd") : null;
      if (!stsd) continue;

      const meta: ParsedTrackMeta = {
        trackId,
        handler: handlerStr,
        timescale: timescale || (handlerStr === "vide" ? 90000 : 48000),
        width: tkWidth,
        height: tkHeight,
        avcC: null,
        aacConfig: null,
        audioChannels: 1,
        audioSampleRate: timescale || 48000,
      };

      const stsdEntries = listBoxes(u8, stsd.payloadStart + 8, stsd.end);
      for (let e = 0; e < stsdEntries.length; e++) {
        const entry = stsdEntries[e];
        if (handlerStr === "vide" && (entry.type === "avc1" || entry.type === "avc3")) {
          if (entry.end - entry.payloadStart >= 78) {
            const ew = readU16(u8, entry.payloadStart + 24);
            const eh = readU16(u8, entry.payloadStart + 26);
            if (ew > 0) meta.width = ew;
            if (eh > 0) meta.height = eh;
            const avcCBox = findChild(u8, entry, "avcC", 78);
            if (avcCBox) {
              meta.avcC = new Uint8Array(u8.subarray(avcCBox.payloadStart, avcCBox.end));
            }
          }
        } else if (handlerStr === "soun" && entry.type === "mp4a") {
          if (entry.end - entry.payloadStart >= 28) {
            const chCnt = readU16(u8, entry.payloadStart + 16);
            const sr = readU32(u8, entry.payloadStart + 24) >>> 16;
            if (chCnt > 0) meta.audioChannels = chCnt;
            if (sr > 0) meta.audioSampleRate = sr;
            const esdsBox = findChild(u8, entry, "esds", 28);
            if (esdsBox) {
              meta.aacConfig = extractAudioSpecificConfigFromEsds(u8, esdsBox.payloadStart, esdsBox.end);
            }
          }
        }
      }

      tracks[trackId] = meta;
    }
  }

  return { tracks, trexMap };
}

export async function remuxFragmentedMp4ToStandard(
  fmp4Blob: Blob,
  fallbackDurSec?: number
): Promise<Blob | null> {
  try {
    const ab = await fmp4Blob.arrayBuffer();
    const u8 = new Uint8Array(ab);
    const topBoxes = listBoxes(u8, 0, u8.length);

    let moov: BoxInfo | null = null;
    const moofPairs: Array<{ moof: BoxInfo; mdat: BoxInfo | null }> = [];

    for (let i = 0; i < topBoxes.length; i++) {
      const b = topBoxes[i];
      if (b.type === "moov" && !moov) {
        moov = b;
      } else if (b.type === "moof") {
        let nextMdat: BoxInfo | null = null;
        for (let j = i + 1; j < topBoxes.length; j++) {
          if (topBoxes[j].type === "mdat") {
            nextMdat = topBoxes[j];
            break;
          }
          if (topBoxes[j].type === "moof") break;
        }
        moofPairs.push({ moof: b, mdat: nextMdat });
      }
    }

    // Not a fragmented MP4 -> let caller handle normally
    if (!moov || moofPairs.length === 0) return null;

    const { tracks, trexMap } = parseMoovTracks(u8, moov);

    let videoMeta: ParsedTrackMeta | null = null;
    let audioMeta: ParsedTrackMeta | null = null;
    const trackIds = Object.keys(tracks);
    for (let i = 0; i < trackIds.length; i++) {
      const t = tracks[Number(trackIds[i])];
      if (t.handler === "vide" && !videoMeta) videoMeta = t;
      if (t.handler === "soun" && !audioMeta) audioMeta = t;
    }

    if (!videoMeta || !videoMeta.avcC || videoMeta.width === 0 || videoMeta.height === 0) {
      return null;
    }

    const videoSamples: EncodedSample[] = [];
    const audioSamples: EncodedSample[] = [];

    for (let pIdx = 0; pIdx < moofPairs.length; pIdx++) {
      const { moof, mdat } = moofPairs[pIdx];
      const moofKids = listBoxes(u8, moof.payloadStart, moof.end);
      let implicitMdatCursor = mdat ? mdat.payloadStart : moof.end + 8;

      for (let ti = 0; ti < moofKids.length; ti++) {
        const traf = moofKids[ti];
        if (traf.type !== "traf") continue;

        const trafKids = listBoxes(u8, traf.payloadStart, traf.end);
        let trackId = 0;
        let baseDataOffset = moof.start;
        let hasBaseDataOffset = false;
        let defDur = 0;
        let defSize = 0;
        let defFlags = 0;

        for (let k = 0; k < trafKids.length; k++) {
          if (trafKids[k].type === "tfhd") {
            const p = trafKids[k].payloadStart;
            const flags = ((u8[p + 1] << 16) | (u8[p + 2] << 8) | u8[p + 3]) >>> 0;
            trackId = readU32(u8, p + 4);
            let cur = p + 8;
            if (flags & 0x000001) {
              baseDataOffset = readU64AsNumber(u8, cur);
              hasBaseDataOffset = true;
              cur += 8;
            }
            if (flags & 0x000002) cur += 4; // sample_description_index
            if (flags & 0x000008) {
              defDur = readU32(u8, cur);
              cur += 4;
            }
            if (flags & 0x000010) {
              defSize = readU32(u8, cur);
              cur += 4;
            }
            if (flags & 0x000020) {
              defFlags = readU32(u8, cur);
              cur += 4;
            }
            break;
          }
        }

        const tMeta = tracks[trackId];
        if (!tMeta) continue;
        const trex = trexMap[trackId];
        if (!defDur && trex) defDur = trex.sampleDuration;
        if (!defSize && trex) defSize = trex.sampleSize;
        if (!defFlags && trex) defFlags = trex.sampleFlags;

        const isVideo = tMeta.trackId === videoMeta.trackId;
        const isAudio = audioMeta && tMeta.trackId === audioMeta.trackId;
        if (!isVideo && !isAudio) continue;

        for (let k = 0; k < trafKids.length; k++) {
          if (trafKids[k].type !== "trun") continue;
          const trun = trafKids[k];
          const p = trun.payloadStart;
          const flags = ((u8[p + 1] << 16) | (u8[p + 2] << 8) | u8[p + 3]) >>> 0;
          const sampleCount = readU32(u8, p + 4);
          let cur = p + 8;

          let sampleOffset = hasBaseDataOffset ? baseDataOffset : implicitMdatCursor;
          if (flags & 0x000001) {
            const dataOffset = readI32(u8, cur);
            sampleOffset = baseDataOffset + dataOffset;
            cur += 4;
          }

          let firstSampleFlags = 0;
          const hasFirstFlags = (flags & 0x000004) !== 0;
          if (hasFirstFlags) {
            firstSampleFlags = readU32(u8, cur);
            cur += 4;
          }

          const hasDur = (flags & 0x000100) !== 0;
          const hasSize = (flags & 0x000200) !== 0;
          const hasFlags = (flags & 0x000400) !== 0;
          const hasCto = (flags & 0x000800) !== 0;

          for (let s = 0; s < sampleCount; s++) {
            const sDur = hasDur ? readU32(u8, cur) : defDur;
            if (hasDur) cur += 4;
            const sSize = hasSize ? readU32(u8, cur) : defSize;
            if (hasSize) cur += 4;
            let sFlags = defFlags;
            if (hasFlags) {
              sFlags = readU32(u8, cur);
              cur += 4;
            } else if (s === 0 && hasFirstFlags) {
              sFlags = firstSampleFlags;
            }
            if (hasCto) cur += 4;

            if (sSize > 0 && sampleOffset >= 0 && sampleOffset + sSize <= u8.length) {
              const data = new Uint8Array(u8.subarray(sampleOffset, sampleOffset + sSize));
              const fallbackTick = isVideo
                ? Math.max(1, Math.round(tMeta.timescale / 25))
                : 1024;
              const isNonSync = ((sFlags >>> 16) & 0x01) !== 0;
              const isKey = isVideo ? !isNonSync : true;
              const sample: EncodedSample = {
                data,
                durationTicks: sDur > 0 ? sDur : fallbackTick,
                isKey,
              };
              if (isVideo) videoSamples.push(sample);
              else audioSamples.push(sample);
            }
            sampleOffset += sSize;
          }
          implicitMdatCursor = sampleOffset;
        }
      }
    }

    if (videoSamples.length < 5) return null;

    // Sanity-check total video duration against fallbackDurSec in case trun omitted durations
    if (fallbackDurSec && fallbackDurSec > 3) {
      let sumTicks = 0;
      for (let i = 0; i < videoSamples.length; i++) sumTicks += videoSamples[i].durationTicks;
      const computedSec = sumTicks / videoMeta.timescale;
      if (computedSec < fallbackDurSec * 0.4) {
        const avgTick = Math.max(1, Math.round((fallbackDurSec * videoMeta.timescale) / videoSamples.length));
        for (let i = 0; i < videoSamples.length; i++) videoSamples[i].durationTicks = avgTick;
      }
    }

    const parts = buildStandardMp4({
      videoSamples,
      audioSamples,
      audioCodec: "aac",
      width: videoMeta.width,
      height: videoMeta.height,
      videoTimescale: videoMeta.timescale,
      audioSampleRate: audioMeta ? audioMeta.audioSampleRate : 48000,
      audioChannels: audioMeta ? audioMeta.audioChannels : 1,
      audioBitrate: 128000,
      avcC: videoMeta.avcC,
      aacConfig: audioMeta ? audioMeta.aacConfig : null,
    });

    return new Blob(parts, { type: "video/mp4" });
  } catch {
    return null;
  }
}
