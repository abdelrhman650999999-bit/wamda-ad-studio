import { getGeminiApiKeys } from "@/lib/geminiKeyPool";
import { NextRequest, NextResponse } from "next/server";
import { synthesizeEdgeNeuralMp3 } from "@/lib/edgeNeuralTts";

export const maxDuration = 30;

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function ensureWav(raw: Uint8Array): Uint8Array {
  if (
    raw.length >= 4 &&
    raw[0] === 0x52 &&
    raw[1] === 0x49 &&
    raw[2] === 0x46 &&
    raw[3] === 0x46
  ) {
    return raw;
  }
  const sampleRate = 24000;
  const numChannels = 1;
  const bitsPerSample = 16;
  const byteRate = (sampleRate * numChannels * bitsPerSample) / 8;
  const blockAlign = (numChannels * bitsPerSample) / 8;
  const header = new Uint8Array(44);
  const view = new DataView(header.buffer);
  const writeStr = (off: number, s: string) => {
    for (let i = 0; i < s.length; i++) view.setUint8(off + i, s.charCodeAt(i));
  };
  writeStr(0, "RIFF");
  view.setUint32(4, 36 + raw.length, true);
  writeStr(8, "WAVE");
  writeStr(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, byteRate, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, bitsPerSample, true);
  writeStr(36, "data");
  view.setUint32(40, raw.length, true);
  const out = new Uint8Array(44 + raw.length);
  out.set(header, 0);
  out.set(raw, 44);
  return out;
}

// Organize Arabic & English narration for natural human pacing, breath pauses, and clear diction
function organizeSpeechText(rawText: string): string {
  return rawText
    .replace(/https?:\/\/\S+/gi, "")
    .replace(/[#*_~`>|•✦★☆🔥⚡🎬🎙️✅❌⚠️]/g, " ")
    .replace(/\s*[-–—]\s*/g, "، ")
    .replace(/\n+/g, ". ")
    .replace(/\s+([.,،!؟?])/g, "$1")
    .replace(/([.,،!؟?])([^\s.,،!؟?])/g, "$1 $2")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 700);
}

function splitForFallbackTts(text: string, maxLen = 170): string[] {
  const chunks: string[] = [];
  let rest = text.trim();
  while (rest.length > 0) {
    if (rest.length <= maxLen) {
      chunks.push(rest);
      break;
    }
    const slice = rest.slice(0, maxLen);
    let cut = Math.max(
      slice.lastIndexOf("."),
      slice.lastIndexOf("،"),
      slice.lastIndexOf("!"),
      slice.lastIndexOf("؟"),
      slice.lastIndexOf("?")
    );
    if (cut < maxLen * 0.4) cut = slice.lastIndexOf(" ");
    if (cut <= 0) cut = maxLen;
    chunks.push(rest.slice(0, cut + 1).trim());
    rest = rest.slice(cut + 1).trim();
  }
  return chunks.filter((c) => c.length > 0);
}

async function fetchUnlimitedFallbackMp3(text: string): Promise<Uint8Array | null> {
  const isArabic = /[\u0600-\u06FF]/.test(text);
  const lang = isArabic ? "ar" : "en";
  const parts = splitForFallbackTts(text, 170);
  if (parts.length === 0) return null;

  const mp3Buffers: Uint8Array[] = [];
  for (let i = 0; i < parts.length; i++) {
    const q = encodeURIComponent(parts[i]);
    const urls = [
      `https://translate.googleapis.com/translate_tts?ie=UTF-8&client=gtx&tl=${lang}&q=${q}`,
      `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=${lang}&q=${q}`,
    ];
    let got: Uint8Array | null = null;
    for (let u = 0; u < urls.length; u++) {
      try {
        const res = await fetch(urls[u], {
          headers: {
            "User-Agent":
              "Mozilla/5.0 (Linux; Android 13; Mobile) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36",
            Referer: "https://translate.google.com/",
          },
        });
        if (res.ok) {
          const ab = await res.arrayBuffer();
          if (ab.byteLength > 200) {
            got = new Uint8Array(ab);
            break;
          }
        }
      } catch {
        // try next
      }
    }
    if (!got) return null;
    mp3Buffers.push(got);
  }

  let totalLen = 0;
  for (let i = 0; i < mp3Buffers.length; i++) totalLen += mp3Buffers[i].length;
  if (totalLen < 200) return null;

  const merged = new Uint8Array(totalLen);
  let offset = 0;
  for (let i = 0; i < mp3Buffers.length; i++) {
    merged.set(mp3Buffers[i], offset);
    offset += mp3Buffers[i].length;
  }
  return merged;
}

function collectGeminiKeys(): string[] {
  const keys: string[] = [];
  const pushUnique = (k?: string) => {
    const clean = (k || "").trim();
    if (clean && keys.indexOf(clean) === -1) keys.push(clean);
  };
  pushUnique(process.env.GEMINI_API_KEY);
  pushUnique(process.env.GEMINI_API_KEY_2);
  pushUnique(process.env.GEMINI_API_KEY_3);
  pushUnique(process.env.GEMINI_API_KEY_4);
  pushUnique(process.env.GEMINI_API_KEY_5);
  pushUnique(process.env.GEMINI_API_KEY_BACKUP);
  if (process.env.GEMINI_API_KEYS) {
    const list = process.env.GEMINI_API_KEYS.split(",");
    for (let i = 0; i < list.length; i++) pushUnique(list[i]);
  }
  return keys;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const rawText = String(body.text || "");
    const voice = String(body.voice || "Charon");

    const cleanText = organizeSpeechText(rawText);
    if (!cleanText) {
      return NextResponse.json({ error: "اكتب نص المشهد أولاً" }, { status: 400 });
    }

    // TIER 1 (PRIMARY): Microsoft Edge Neural Human Voices (ar-EG-ShakirNeural / SalmaNeural / HamedNeural / en-US-Andrew)
    // 100% REAL HUMAN NEURAL VOICE — COMPLETELY FREE, UNLIMITED, ZERO DAILY QUOTA!
    try {
      const neuralMp3 = await synthesizeEdgeNeuralMp3(cleanText, voice, 6500);
      if (neuralMp3 && neuralMp3.length > 300) {
        return new Response(neuralMp3.buffer as ArrayBuffer, {
          status: 200,
          headers: {
            "Content-Type": "audio/mpeg",
            "Cache-Control": "no-store",
            "X-Voice-Engine": "edge-neural-unlimited",
          },
        });
      }
    } catch {
      // fall through seamlessly to Tier 2
    }

    // TIER 2: Multi-Key Gemini 2.5 Studio Neural TTS (Flash + Pro pools)
    const keys = getGeminiApiKeys();
    const models = ["gemini-2.5-flash-preview-tts", "gemini-2.5-pro-preview-tts"];
    let lastErr = "تم استهلاك حصة صوت Gemini اليومية";

    for (let k = 0; k < keys.length; k++) {
      const apiKey = keys[k];
      for (let m = 0; m < models.length; m++) {
        const modelName = models[m];
        const payload = {
          contents: [{ role: "user", parts: [{ text: cleanText }] }],
          generationConfig: {
            responseModalities: ["AUDIO"],
            speechConfig: {
              voiceConfig: { prebuiltVoiceConfig: { voiceName: voice } },
            },
          },
        };

        const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`;
        try {
          const res = await fetch(url, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          });

          if (res.status === 429 || res.status === 503) {
            lastErr = `${modelName} quota (${res.status})`;
            await sleep(400);
            continue;
          }

          if (!res.ok) {
            const errTxt = await res.text();
            lastErr = `${modelName}: ${errTxt.slice(0, 140)}`;
            continue;
          }

          const data = await res.json();
          const parts = data?.candidates?.[0]?.content?.parts || [];
          const audioPart = parts.find(
            (p: { inlineData?: { data?: string } }) => p?.inlineData?.data
          );

          if (audioPart?.inlineData?.data) {
            const rawBytes = Uint8Array.from(
              Buffer.from(audioPart.inlineData.data, "base64")
            );
            if (rawBytes.length > 100) {
              const wavBytes = ensureWav(rawBytes);
              return new Response(wavBytes.buffer as ArrayBuffer, {
                status: 200,
                headers: {
                  "Content-Type": "audio/wav",
                  "Cache-Control": "no-store",
                  "X-Voice-Engine": modelName,
                },
              });
            }
          }
        } catch (netErr: unknown) {
          lastErr = netErr instanceof Error ? netErr.message : "Network error";
        }
      }
    }

    // TIER 3: 24/7 Unlimited Fallback TTS (Safety Net)
    const fallbackMp3 = await fetchUnlimitedFallbackMp3(cleanText);
    if (fallbackMp3) {
      return new Response(fallbackMp3.buffer as ArrayBuffer, {
        status: 200,
        headers: {
          "Content-Type": "audio/mpeg",
          "Cache-Control": "no-store",
          "X-Voice-Engine": "unlimited-fallback",
        },
      });
    }

    return NextResponse.json({ error: lastErr }, { status: 500 });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Voiceover error" },
      { status: 500 }
    );
  }
}
