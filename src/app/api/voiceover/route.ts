import { NextRequest, NextResponse } from "next/server";

export const maxDuration = 30;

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

export async function POST(req: NextRequest) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "مفتاح GEMINI_API_KEY غير مضاف في Vercel" },
        { status: 500 }
      );
    }

    const body = await req.json();
    const rawText = String(body.text || "");
    const voice = String(body.voice || "Puck");
    const style = String(
      body.style ||
        "energetic, charismatic Arabic commercial announcer, warm, clear and persuasive"
    );

    const cleanText = rawText
      .replace(/https?:\/\/\S+/gi, "")
      .replace(/[#*_~`>|]/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 550);

    if (!cleanText) {
      return NextResponse.json({ error: "اكتب نص الإعلان الأول" }, { status: 400 });
    }

    const attempts = [
      {
        model: "gemini-3.8-flash-tts",
        payload: {
          contents: [{ role: "user", parts: [{ text: cleanText }] }],
          generationConfig: {
            responseModalities: ["AUDIO"],
            speechConfig: {
              voiceConfig: { prebuiltVoiceConfig: { voiceName: voice } },
            },
          },
        },
      },
      {
        model: "gemini-3.8-flash-lite-tts",
        payload: {
          contents: [{ role: "user", parts: [{ text: cleanText }] }],
          generationConfig: {
            responseModalities: ["AUDIO"],
            speechConfig: {
              voiceConfig: { prebuiltVoiceConfig: { voiceName: voice } },
            },
          },
        },
      },
      {
        model: "gemini-3.8-flash-tts",
        payload: {
          contents: [
            { role: "user", parts: [{ text: cleanText, speechMetadata: { style } }] },
          ],
          generationConfig: {
            responseModalities: ["AUDIO"],
            speechConfig: { voiceConfig: { voice } },
          },
        },
      },
      {
        model: "gemini-3.8-flash-lite-tts",
        payload: {
          contents: [{ role: "user", parts: [{ text: cleanText }] }],
          generationConfig: {
            responseModalities: ["AUDIO"],
            speechConfig: { voiceConfig: { voice } },
          },
        },
      },
    ];

    let lastErr = "تعذر توليد الصوت حالياً";

    for (let i = 0; i < attempts.length; i++) {
      const attempt = attempts[i];
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${attempt.model}:generateContent?key=${apiKey}`;
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(attempt.payload),
      });

      if (!res.ok) {
        const errTxt = await res.text();
        lastErr = `${attempt.model}: ${errTxt.slice(0, 200)}`;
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
        const wavBytes = ensureWav(rawBytes);
        return new Response(wavBytes.buffer as ArrayBuffer, {
          status: 200,
          headers: {
            "Content-Type": "audio/wav",
            "Cache-Control": "no-store",
          },
        });
      }
    }

    return NextResponse.json({ error: lastErr }, { status: 500 });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "خطأ غير متوقع في الصوت";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
