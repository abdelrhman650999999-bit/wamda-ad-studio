// Pure-Node.js Zero-Dependency Microsoft Edge Neural TTS Synthesizer (V47)
// Real Human Egyptian Arabic (ar-EG-ShakirNeural, ar-EG-SalmaNeural), Arabic Documentary (ar-SA-HamedNeural),
// and English (en-US-AndrewMultilingualNeural, en-US-AvaMultilingualNeural) — 100% Free & Unlimited!
// Uses only Node.js built-in `tls` and `crypto` (zero external npm packages, ES5-safe TypeScript).

import * as tls from "tls";
import * as crypto from "crypto";

const TRUSTED_CLIENT_TOKEN = "6A5AA1D4EAFF4E9FB37E23D68491D6F4";
const EDGE_HOST = "speech.platform.bing.com";
const EDGE_UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36 Edg/130.0.0.0";

function generateSecMsGec(): string {
  // Windows filetime ticks (100-ns intervals since 1601-01-01), rounded down to 5-min boundary
  let sec = Math.floor(Date.now() / 1000) + 11644473600;
  sec -= sec % 300;
  const ticksStr = String(sec) + "0000000";
  return crypto
    .createHash("sha256")
    .update(ticksStr + TRUSTED_CLIENT_TOKEN, "ascii")
    .digest("hex")
    .toUpperCase();
}

function escapeXml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

// Build masked RFC 6455 client text frame
function buildWsTextFrame(payloadStr: string): Buffer {
  const payload = Buffer.from(payloadStr, "utf8");
  const len = payload.length;
  const mask = crypto.randomBytes(4);
  let header: Buffer;

  if (len < 126) {
    header = Buffer.alloc(6);
    header[0] = 0x81; // FIN + text opcode
    header[1] = 0x80 | len;
    mask.copy(header, 2);
  } else if (len < 65536) {
    header = Buffer.alloc(8);
    header[0] = 0x81;
    header[1] = 0x80 | 126;
    header.writeUInt16BE(len, 2);
    mask.copy(header, 4);
  } else {
    header = Buffer.alloc(14);
    header[0] = 0x81;
    header[1] = 0x80 | 127;
    header.writeUInt32BE(0, 2);
    header.writeUInt32BE(len, 6);
    mask.copy(header, 10);
  }

  const masked = Buffer.alloc(len);
  for (let i = 0; i < len; i++) {
    masked[i] = payload[i] ^ mask[i & 3];
  }
  return Buffer.concat([header, masked]);
}

function resolveEdgeVoice(wamdaVoice: string, isArabic: boolean): { voice: string; rate: string; pitch: string } {
  const v = (wamdaVoice || "Charon").toLowerCase();
  if (isArabic) {
    if (v === "kore") return { voice: "ar-EG-SalmaNeural", rate: "+2%", pitch: "+0Hz" };
    if (v === "zephyr") return { voice: "ar-SA-ZariyahNeural", rate: "+0%", pitch: "+0Hz" };
    if (v === "sulafat") return { voice: "ar-EG-SalmaNeural", rate: "-2%", pitch: "-1Hz" };
    if (v === "fenrir") return { voice: "ar-SA-HamedNeural", rate: "-2%", pitch: "-2Hz" };
    if (v === "puck") return { voice: "ar-EG-ShakirNeural", rate: "+7%", pitch: "+1Hz" };
    // Default "Charon": Rich Egyptian Male YouTube Studio Narrator
    return { voice: "ar-EG-ShakirNeural", rate: "+2%", pitch: "+0Hz" };
  }
  if (v === "kore") return { voice: "en-US-AvaMultilingualNeural", rate: "+2%", pitch: "+0Hz" };
  if (v === "zephyr") return { voice: "en-US-EmmaMultilingualNeural", rate: "+0%", pitch: "+0Hz" };
  if (v === "sulafat") return { voice: "en-US-JennyNeural", rate: "-2%", pitch: "+0Hz" };
  if (v === "fenrir") return { voice: "en-US-BrianMultilingualNeural", rate: "-2%", pitch: "-2Hz" };
  if (v === "puck") return { voice: "en-US-GuyNeural", rate: "+6%", pitch: "+1Hz" };
  return { voice: "en-US-AndrewMultilingualNeural", rate: "+2%", pitch: "+0Hz" };
}

export function synthesizeEdgeNeuralMp3(
  text: string,
  wamdaVoice: string,
  timeoutMs = 6500
): Promise<Uint8Array | null> {
  return new Promise((resolve) => {
    const clean = (text || "").trim();
    if (!clean) {
      resolve(null);
      return;
    }

    const isArabic = /[\u0600-\u06FF]/.test(clean);
    const chosen = resolveEdgeVoice(wamdaVoice, isArabic);
    const reqId = crypto.randomBytes(16).toString("hex");
    const wsKey = crypto.randomBytes(16).toString("base64");
    const secMsGec = generateSecMsGec();
    const path = `/consumer/speech/synthesize/readaloud/edge/v1?TrustedClientToken=${TRUSTED_CLIENT_TOKEN}&Sec-MS-GEC=${secMsGec}&Sec-MS-GEC-Version=1-130.0.2849.68&ConnectionId=${reqId}`;

    let finished = false;
    let upgraded = false;
    let recvBuf = Buffer.alloc(0);
    const audioChunks: Buffer[] = [];

    const finish = (result: Uint8Array | null) => {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      try {
        socket.destroy();
      } catch {
        // ignore
      }
      resolve(result);
    };

    const timer = setTimeout(() => {
      if (audioChunks.length > 0) {
        const merged = Buffer.concat(audioChunks);
        finish(merged.length > 200 ? new Uint8Array(merged) : null);
      } else {
        finish(null);
      }
    }, timeoutMs);

    const socket = tls.connect(
      {
        host: EDGE_HOST,
        port: 443,
        servername: EDGE_HOST,
      },
      () => {
        const reqLines = [
          `GET ${path} HTTP/1.1`,
          `Host: ${EDGE_HOST}`,
          "Upgrade: websocket",
          "Connection: Upgrade",
          `Sec-WebSocket-Key: ${wsKey}`,
          "Sec-WebSocket-Version: 13",
          "Origin: chrome-extension://jdiccldimpdaibmpdkjnbmckianbfold",
          `User-Agent: ${EDGE_UA}`,
          "Pragma: no-cache",
          "Cache-Control: no-cache",
          "",
          "",
        ];
        socket.write(reqLines.join("\r\n"));
      }
    );

    socket.on("error", () => finish(null));
    socket.on("close", () => {
      if (!finished) {
        if (audioChunks.length > 0) {
          const merged = Buffer.concat(audioChunks);
          finish(merged.length > 200 ? new Uint8Array(merged) : null);
        } else {
          finish(null);
        }
      }
    });

    socket.on("data", (chunk: Buffer) => {
      if (finished) return;
      recvBuf = Buffer.concat([recvBuf, chunk]);

      if (!upgraded) {
        const sepIdx = recvBuf.indexOf("\r\n\r\n");
        if (sepIdx === -1) return;
        const headerStr = recvBuf.subarray(0, sepIdx).toString("utf8");
        if (headerStr.indexOf(" 101 ") === -1) {
          finish(null);
          return;
        }
        upgraded = true;
        recvBuf = recvBuf.subarray(sepIdx + 4);

        // Send speech.config + SSML synthesis request immediately
        const nowStr = new Date().toUTCString();
        const cfgMsg =
          `X-Timestamp:${nowStr}\r\n` +
          "Content-Type:application/json; charset=utf-8\r\n" +
          "Path:speech.config\r\n\r\n" +
          '{"context":{"synthesis":{"audio":{"metadataoptions":{"sentenceBoundaryEnabled":"false","wordBoundaryEnabled":"false"},"outputFormat":"audio-24khz-48kbitrate-mono-mp3"}}}}';

        const ssml =
          `<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='${isArabic ? "ar-EG" : "en-US"}'>` +
          `<voice name='${chosen.voice}'>` +
          `<prosody pitch='${chosen.pitch}' rate='${chosen.rate}' volume='+0%'>${escapeXml(clean)}</prosody>` +
          "</voice></speak>";

        const ssmlMsg =
          `X-RequestId:${reqId}\r\n` +
          "Content-Type:application/ssml+xml\r\n" +
          `X-Timestamp:${nowStr}\r\n` +
          "Path:ssml\r\n\r\n" +
          ssml;

        socket.write(buildWsTextFrame(cfgMsg));
        socket.write(buildWsTextFrame(ssmlMsg));
      }

      // Parse incoming RFC 6455 frames
      while (recvBuf.length >= 2) {
        const b0 = recvBuf[0];
        const b1 = recvBuf[1];
        const opcode = b0 & 0x0f;
        let payloadLen = b1 & 0x7f;
        let offset = 2;

        if (payloadLen === 126) {
          if (recvBuf.length < 4) break;
          payloadLen = recvBuf.readUInt16BE(2);
          offset = 4;
        } else if (payloadLen === 127) {
          if (recvBuf.length < 10) break;
          payloadLen = recvBuf.readUInt32BE(6);
          offset = 10;
        }

        if (recvBuf.length < offset + payloadLen) break;
        const frameData = recvBuf.subarray(offset, offset + payloadLen);
        recvBuf = recvBuf.subarray(offset + payloadLen);

        if (opcode === 0x08) {
          // Close frame
          const merged = audioChunks.length > 0 ? Buffer.concat(audioChunks) : null;
          finish(merged && merged.length > 200 ? new Uint8Array(merged) : null);
          return;
        } else if (opcode === 0x01) {
          // Text frame (check for turn.end)
          const txt = frameData.toString("utf8");
          if (txt.indexOf("Path:turn.end") !== -1) {
            const merged = audioChunks.length > 0 ? Buffer.concat(audioChunks) : null;
            finish(merged && merged.length > 200 ? new Uint8Array(merged) : null);
            return;
          }
        } else if (opcode === 0x02) {
          // Binary audio frame: 2-byte big-endian header length + header + raw MP3 bytes
          if (frameData.length > 2) {
            const hdrLen = frameData.readUInt16BE(0);
            const audioStart = 2 + hdrLen;
            if (audioStart < frameData.length) {
              audioChunks.push(Buffer.from(frameData.subarray(audioStart)));
            }
          }
        }
      }
    });
  });
}
