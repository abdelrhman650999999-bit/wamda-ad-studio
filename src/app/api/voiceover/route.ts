import { NextRequest, NextResponse } from "next/server";
import { getGeminiApiKeys } from "@/lib/geminiKeyPool";
import { synthesizeEdgeNeuralMp3 } from "@/lib/edgeNeuralTts";

export const maxDuration = 30;

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function escapeXml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

// Broadcast Studio PCM-16 Mastering (DC removal + warm presence normalization to -1.5 dBFS)
function masterPcm16Studio(raw: Uint8Array): Uint8Array {
  if (raw.length < 48) return raw;
  // Skip if already a WAV container
  const hasHeader =
    raw[0] === 0x52 && raw[1] === 0x49 && raw[2] === 0x46 && raw[3] === 0x46;
  const startOff = hasHeader ? 44 : 0;
  const pcmLen = raw.length - startOff;
  const sampleCount = Math.floor(pcmLen / 2);
  if (sampleCount < 16) return raw;

  const out = new Uint8Array(raw.length);
  out.set(raw);
  const view = new DataView(out.buffer, out.byteOffset + startOff, sampleCount * 2);

  // 1. Compute DC mean & peak
  let sum = 0;
  for (let i = 0; i < sampleCount; i++) {
    sum += view.getInt16(i * 2, true);
  }
  const dc = sum / sampleCount;

  let peak = 1;
  for (let i = 0; i < sampleCount; i++) {
    const v = Math.abs(view.getInt16(i * 2, true) - dc);
    if (v > peak) peak = v;
  }

  // Target ~84% of full scale (-1.5 dBFS), cap max gain at 2.4x so silence isn't boosted
  const targetPeak = 27500;
  const gain = Math.min(2.4, Math.max(1.0, targetPeak / peak));

  for (let i = 0; i < sampleCount; i++) {
    let s = (view.getInt16(i * 2, true) - dc) * gain;
    // Soft knee limiter for warm radio sound
    if (s > 30000) s = 30000 + (s - 30000) * 0.25;
    if (s < -30000) s = -30000 + (s + 30000) * 0.25;
    if (s > 32767) s = 32767;
    if (s < -32768) s = -32768;
    view.setInt16(i * 2, Math.round(s), true);
  }
  return out;
}

function ensureWav(raw: Uint8Array): Uint8Array {
  const mastered = masterPcm16Studio(raw);
  if (
    mastered.length >= 4 &&
    mastered[0] === 0x52 &&
    mastered[1] === 0x49 &&
    mastered[2] === 0x46 &&
    mastered[3] === 0x46
  ) {
    return mastered;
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
  view.setUint32(4, 36 + mastered.length, true);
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
  view.setUint32(40, mastered.length, true);
  const out = new Uint8Array(44 + mastered.length);
  out.set(header, 0);
  out.set(mastered, 44);
  return out;
}

// Organize Arabic & English narration for natural human pacing, breath pauses, and clear diction
function organizeSpeechText(rawText: string): string {
  return rawText
    .replace(/https?:\/\/\S+/gi, "")
    .replace(/[#*_~`>|•✦★☆🔥⚡🎬🎙️✅❌⚠️🌍🪐🗺️🎭✨💡⏰🚀🧠🏆🎯📖]/g, " ")
    .replace(/\s*[-–—]\s*/g, "، ")
    .replace(/\n+/g, ". ")
    .replace(/\s+([.,،!؟?])/g, "$1")
    .replace(/([.,،!؟?])([^\s.,،!؟?])/g, "$1 $2")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 750);
}

// Map any requested voice label to a guaranteed valid Gemini 2.5 Studio Prebuilt Voice
const VALID_GEMINI_VOICES = [
  "Charon",
  "Fenrir",
  "Kore",
  "Aoede",
  "Puck",
  "Orus",
  "Zephyr",
  "Sulafat",
  "Leda",
  "Achird",
  "Algieba",
  "Schedar",
];

function resolveGeminiVoiceName(wamdaVoice: string): string {
  const clean = (wamdaVoice || "Charon").trim();
  for (let i = 0; i < VALID_GEMINI_VOICES.length; i++) {
    if (VALID_GEMINI_VOICES[i].toLowerCase() === clean.toLowerCase()) {
      return VALID_GEMINI_VOICES[i];
    }
  }
  const low = clean.toLowerCase();
  if (low.indexOf("female") !== -1 || low.indexOf("salma") !== -1 || low.indexOf("woman") !== -1) {
    return "Kore";
  }
  if (low.indexOf("deep") !== -1 || low.indexOf("doc") !== -1 || low.indexOf("hamed") !== -1) {
    return "Fenrir";
  }
  if (low.indexOf("energy") !== -1 || low.indexOf("fast") !== -1) {
    return "Puck";
  }
  return "Charon";
}

// Build a studio voice-acting direction prompt so Gemini 2.5 TTS sounds 100% human & expressive
function buildHumanDirectorPrompt(cleanText: string, style: string): string {
  const isArabic = /[\u0600-\u06FF]/.test(cleanText);
  const st = (style || "").toLowerCase();

  if (isArabic) {
    let tone =
      "بصوت بشري دافئ وطبيعي جداً مثل أفضل صانعي محتوى يوتيوب والوثائقيات العربية (أسلوب قريب من القلب، نبرة متفاعلة، وقفات تنفس طبيعية، وتنويع واضح في طبقة الصوت بدون أي جمود أو نبرة روبوتية)";
    if (st.indexOf("hype") !== -1 || st.indexOf("energy") !== -1 || st.indexOf("ad") !== -1) {
      tone =
        "بصوت بشري حماسي ومقنع جداً مثل معلق إعلانات احترافي (طاقة عالية، مخارج حروف واضحة، إيقاع سريع وجذاب بدون أي برود آلي)";
    } else if (st.indexOf("teacher") !== -1 || st.indexOf("study") !== -1 || st.indexOf("calm") !== -1) {
      tone =
        "بصوت معلم بشري هادئ وودود ومشجع يشرح لطلابه بحب ووضوح مع وقفات مريحة ومخارج حروف سليمة";
    }
    return `اقرأ النص التالي فقط بصوت عالٍ ${tone}. لا تقرأ هذه التعليمات، وانطق فقط الكلام الموجود داخل علامتي التنصيص:\n"${cleanText}"`;
  }

  let enTone =
    "in a warm, natural, expressive human YouTube documentary storyteller voice with genuine emotion, natural breathing pauses, and dynamic intonation — never flat or robotic";
  if (st.indexOf("hype") !== -1 || st.indexOf("energy") !== -1 || st.indexOf("ad") !== -1) {
    enTone =
      "in an energetic, charismatic human commercial voiceover style with punchy emphasis and lively rhythm";
  } else if (st.indexOf("teacher") !== -1 || st.indexOf("calm") !== -1) {
    enTone =
      "in a warm, clear, encouraging human mentor voice with calm pacing and crisp articulation";
  }
  return `Read ONLY the text inside the quotation marks aloud ${enTone}. Do not speak these instructions:\n"${cleanText}"`;
}

// ============================================================================
// TIER 1: ElevenLabs Studio Human Voice (when ELEVENLABS_API_KEY is set)
// ============================================================================
function collectElevenLabsKeys(): string[] {
  const keys: string[] = [];
  const push = (v?: string) => {
    const c = (v || "").trim();
    if (c && keys.indexOf(c) === -1) keys.push(c);
  };
  push(process.env.ELEVENLABS_API_KEY);
  push(process.env.ELEVENLABS_API_KEY_2);
  push(process.env.ELEVENLABS_API_KEY_3);
  if (process.env.ELEVENLABS_API_KEYS) {
    const parts = process.env.ELEVENLABS_API_KEYS.split(",");
    for (let i = 0; i < parts.length; i++) push(parts[i]);
  }
  return keys;
}

function isFemaleWamdaVoice(wamdaVoice: string): boolean {
  const v = (wamdaVoice || "Charon").toLowerCase();
  return v === "kore" || v === "zephyr" || v === "sulafat" || v === "aoede";
}

function resolveElevenLabsCandidateIds(wamdaVoice: string): string[] {
  const out: string[] = [];
  const custom = (process.env.ELEVENLABS_VOICE_ID || "").trim();
  if (custom) out.push(custom);

  const v = (wamdaVoice || "Charon").toLowerCase();
  if (v === "kore" || v === "aoede") {
    out.push("OZ0L6eISlOejga3XjDFt");
    out.push("dvbL7qkNGZY1IqPGZAjM");
  } else if (v === "zephyr" || v === "sulafat") {
    out.push("dvbL7qkNGZY1IqPGZAjM");
    out.push("OZ0L6eISlOejga3XjDFt");
  } else if (v === "fenrir") {
    out.push("6WwXjDDEMyNmFG95zycZ");
    out.push("gOupLcAkjEnguROwi4oS");
  } else if (v === "puck") {
    out.push("jSuBIjxMKhqIfb0wCK1F");
    out.push("gOupLcAkjEnguROwi4oS");
  } else {
    out.push("gOupLcAkjEnguROwi4oS");
    out.push("6WwXjDDEMyNmFG95zycZ");
  }
  return out;
}

interface ElCachedVoices {
  ts: number;
  maleId: string;
  femaleId: string;
  anyId: string;
}

const elAccountVoiceCache: { [keyPrefix: string]: ElCachedVoices } = {};

async function discoverAccountElevenLabsVoice(apiKey: string, wantFemale: boolean): Promise<string | null> {
  const cacheId = apiKey.slice(0, 12);
  const now = Date.now();
  const cached = elAccountVoiceCache[cacheId];
  if (cached && now - cached.ts < 600000) {
    return (wantFemale ? cached.femaleId : cached.maleId) || cached.anyId || null;
  }
  try {
    const res = await fetch("https://api.elevenlabs.io/v1/voices", {
      method: "GET",
      headers: { "xi-api-key": apiKey, Accept: "application/json" },
    });
    if (!res.ok) return null;
    const data = await res.json();
    const list = Array.isArray(data?.voices) ? data.voices : [];
    let maleId = "";
    let femaleId = "";
    let anyId = "";
    for (let i = 0; i < list.length; i++) {
      const item = list[i];
      const vid = typeof item?.voice_id === "string" ? item.voice_id : "";
      if (!vid) continue;
      if (!anyId) anyId = vid;
      const g = String(item?.labels?.gender || "").toLowerCase();
      if (!maleId && g === "male") maleId = vid;
      if (!femaleId && g === "female") femaleId = vid;
    }
    if (anyId) {
      elAccountVoiceCache[cacheId] = { ts: now, maleId, femaleId, anyId };
      return (wantFemale ? femaleId : maleId) || anyId;
    }
  } catch {
    // ignore discovery error
  }
  return null;
}

async function callElevenLabsTts(apiKey: string, voiceId: string, text: string): Promise<Uint8Array | null> {
  const models = ["eleven_multilingual_v2", "eleven_flash_v2_5"];
  for (let m = 0; m < models.length; m++) {
    try {
      const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`, {
        method: "POST",
        headers: {
          "xi-api-key": apiKey,
          "Content-Type": "application/json",
          Accept: "audio/mpeg",
        },
        body: JSON.stringify({
          text,
          model_id: models[m],
          voice_settings: {
            stability: 0.45,
            similarity_boost: 0.8,
            style: 0.35,
            use_speaker_boost: true,
          },
        }),
      });
      if (res.ok) {
        const ab = await res.arrayBuffer();
        if (ab.byteLength > 300) return new Uint8Array(ab);
      }
      if (res.status === 401 || res.status === 402) return null;
    } catch {
      // try next model
    }
  }
  return null;
}

async function fetchElevenLabsMp3(text: string, wamdaVoice: string): Promise<Uint8Array | null> {
  const keys = collectElevenLabsKeys();
  if (keys.length === 0) return null;
  const candidates = resolveElevenLabsCandidateIds(wamdaVoice);
  const wantFemale = isFemaleWamdaVoice(wamdaVoice);

  for (let i = 0; i < keys.length; i++) {
    const apiKey = keys[i];
    const discovered = await discoverAccountElevenLabsVoice(apiKey, wantFemale);
    const tryOrder: string[] = [];
    const customEnv = (process.env.ELEVENLABS_VOICE_ID || "").trim();
    if (customEnv) tryOrder.push(customEnv);
    if (discovered && tryOrder.indexOf(discovered) === -1) tryOrder.push(discovered);
    for (let c = 0; c < candidates.length; c++) {
      if (tryOrder.indexOf(candidates[c]) === -1) tryOrder.push(candidates[c]);
    }
    for (let v = 0; v < tryOrder.length && v < 3; v++) {
      const mp3 = await callElevenLabsTts(apiKey, tryOrder[v], text);
      if (mp3) return mp3;
    }
  }
  return null;
}

// ============================================================================
// TIER 2 (PRIMARY FREE ENGINE): Gemini 2.5 Studio Human Neural TTS
// Uses existing free GEMINI_API_KEY pool + Studio Voice-Acting Direction + Broadcast Mastering
// ============================================================================
async function fetchGeminiHumanWav(
  cleanText: string,
  wamdaVoice: string,
  style: string
): Promise<{ wav: Uint8Array; model: string } | null> {
  const keys = getGeminiApiKeys();
  if (keys.length === 0) return null;

  const geminiVoice = resolveGeminiVoiceName(wamdaVoice);
  const directedPrompt = buildHumanDirectorPrompt(cleanText, style);
  const models = ["gemini-3.8-flash-tts", "gemini-3.8-flash-lite-tts", "gemini-2.5-flash-preview-tts"];

  for (let k = 0; k < keys.length; k++) {
    const apiKey = keys[k];
    for (let m = 0; m < models.length; m++) {
      const modelName = models[m];
      const payload = {
        contents: [{ role: "user", parts: [{ text: directedPrompt }] }],
        generationConfig: {
          responseModalities: ["AUDIO"],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: geminiVoice } },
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
          await sleep(250);
          continue;
        }
        if (!res.ok) continue;

        const data = await res.json();
        const parts = data?.candidates?.[0]?.content?.parts || [];
        const audioPart = parts.find(
          (p: { inlineData?: { data?: string } }) => p?.inlineData?.data
        );

        if (audioPart?.inlineData?.data) {
          const rawBytes = Uint8Array.from(
            Buffer.from(audioPart.inlineData.data, "base64")
          );
          if (rawBytes.length > 400) {
            return { wav: ensureWav(rawBytes), model: modelName };
          }
        }
      } catch {
        // try next key/model
      }
    }
  }
  return null;
}

// ============================================================================
// TIER 3: Microsoft Azure Speech Official API (500,000 FREE Neural Chars/Month!)
// ============================================================================
function resolveAzureVoice(wamdaVoice: string, isArabic: boolean): { voice: string; rate: string } {
  const v = (wamdaVoice || "Charon").toLowerCase();
  if (isArabic) {
    if (v === "kore" || v === "aoede") return { voice: "ar-EG-SalmaNeural", rate: "+2%" };
    if (v === "zephyr") return { voice: "ar-SA-ZariyahNeural", rate: "+0%" };
    if (v === "sulafat") return { voice: "ar-EG-SalmaNeural", rate: "-2%" };
    if (v === "fenrir") return { voice: "ar-SA-HamedNeural", rate: "-2%" };
    if (v === "puck") return { voice: "ar-EG-ShakirNeural", rate: "+6%" };
    return { voice: "ar-EG-ShakirNeural", rate: "+2%" };
  }
  if (v === "kore" || v === "aoede") return { voice: "en-US-AvaMultilingualNeural", rate: "+2%" };
  if (v === "zephyr") return { voice: "en-US-EmmaMultilingualNeural", rate: "+0%" };
  if (v === "sulafat") return { voice: "en-US-JennyNeural", rate: "-2%" };
  if (v === "fenrir") return { voice: "en-US-BrianMultilingualNeural", rate: "-2%" };
  if (v === "puck") return { voice: "en-US-GuyNeural", rate: "+6%" };
  return { voice: "en-US-AndrewMultilingualNeural", rate: "+2%" };
}

async function fetchAzureOfficialMp3(text: string, wamdaVoice: string): Promise<Uint8Array | null> {
  const key = (process.env.AZURE_SPEECH_KEY || "").trim();
  if (!key) return null;
  const region = (process.env.AZURE_SPEECH_REGION || "eastus").trim();
  const isArabic = /[\u0600-\u06FF]/.test(text);
  const chosen = resolveAzureVoice(wamdaVoice, isArabic);

  const ssml =
    `<speak version='1.0' xml:lang='${isArabic ? "ar-EG" : "en-US"}'>` +
    `<voice name='${chosen.voice}'>` +
    `<prosody rate='${chosen.rate}'>${escapeXml(text)}</prosody>` +
    "</voice></speak>";

  try {
    const res = await fetch(`https://${region}.tts.speech.microsoft.com/cognitiveservices/v1`, {
      method: "POST",
      headers: {
        "Ocp-Apim-Subscription-Key": key,
        "Content-Type": "application/ssml+xml",
        "X-Microsoft-OutputFormat": "audio-24khz-96kbitrate-mono-mp3",
        "User-Agent": "WamdaAdStudioPro",
      },
      body: ssml,
    });
    if (res.ok) {
      const ab = await res.arrayBuffer();
      if (ab.byteLength > 300) return new Uint8Array(ab);
    }
  } catch {
    // fall through
  }
  return null;
}

// ============================================================================
// TIER 5: Emergency Safety Net (only if ALL 4 human neural engines fail)
// ============================================================================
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

function cleanTtsScriptV71(raw: string): string {
  return String(raw || "")
    .replace(/[*_`#~<>|]+/g, " ")
    .replace(/\[[^\]]*\]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const rawText = String(body.text || "");
    const voice = String(body.voice || "Charon");
    const style = String(body.style || "storyteller");

    const cleanText = organizeSpeechText(rawText);
    if (!cleanText) {
      return NextResponse.json({ error: "اكتب نص المشهد أولاً" }, { status: 400 });
    }

    // TIER 1: ElevenLabs Studio Human Voice (when ELEVENLABS_API_KEY is configured)
    const elMp3 = await fetchElevenLabsMp3(cleanText, voice);
    if (elMp3) {
      return new Response(elMp3.buffer as ArrayBuffer, {
        status: 200,
        headers: {
          "Content-Type": "audio/mpeg",
          "Cache-Control": "no-store",
          "X-Voice-Engine": "elevenlabs-multilingual-v2",
        },
      });
    }

    // TIER 2 (V67 PRIMARY FREE STUDIO HUMAN VOICE): Gemini 2.5 Studio Neural TTS
    // With vocal acting direction + broadcast PCM studio mastering!
    const gemRes = await fetchGeminiHumanWav(cleanText, voice, style);
    if (gemRes) {
      return new Response(gemRes.wav.buffer as ArrayBuffer, {
        status: 200,
        headers: {
          "Content-Type": "audio/wav",
          "Cache-Control": "no-store",
          "X-Voice-Engine": `gemini-human-studio-${gemRes.model}`,
        },
      });
    }

    // TIER 3: Microsoft Azure Speech Official Neural API (when AZURE_SPEECH_KEY is configured)
    const azMp3 = await fetchAzureOfficialMp3(cleanText, voice);
    if (azMp3) {
      return new Response(azMp3.buffer as ArrayBuffer, {
        status: 200,
        headers: {
          "Content-Type": "audio/mpeg",
          "Cache-Control": "no-store",
          "X-Voice-Engine": "azure-official-neural",
        },
      });
    }

    // TIER 4: Free Edge Neural Human Voices (ar-EG-ShakirNeural / SalmaNeural)
    try {
      const neuralMp3 = await synthesizeEdgeNeuralMp3(cleanText, voice, 6500);
      if (neuralMp3 && neuralMp3.length > 300) {
        return new Response(neuralMp3.buffer as ArrayBuffer, {
          status: 200,
          headers: {
            "Content-Type": "audio/mpeg",
            "Cache-Control": "no-store",
            "X-Voice-Engine": "edge-neural-v67",
          },
        });
      }
    } catch {
      // fall through
    }

    // TIER 5: Emergency Safety Net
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

    return NextResponse.json(
      { error: "تعذر توليد الصوت حالياً — جرّب مرة تانية" },
      { status: 500 }
    );
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Voiceover error" },
      { status: 500 }
    );
  }
}
