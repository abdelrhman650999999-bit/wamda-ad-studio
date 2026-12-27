export const maxDuration = 60;
import { NextRequest, NextResponse } from "next/server";
import { getRotatingGeminiAI, pickGeminiApiKey } from "@/lib/geminiKeyPool";

export async function POST(req: NextRequest) {
  try {
    const apiKey = pickGeminiApiKey();
    if (!apiKey) {
      return NextResponse.json({ error: "GEMINI_API_KEY missing" }, { status: 500 });
    }

    const body = await req.json();
    const audioBase64 = String(body.audioBase64 || "").trim();
    const totalDuration = Math.max(1, Number(body.totalDuration) || 15);
    const adLang = body.adLang === "en" ? "en" : "ar";

    if (!audioBase64 || audioBase64.length < 100) {
      return NextResponse.json({ error: "No audio data received" }, { status: 400 });
    }

    const genAI = getRotatingGeminiAI();
    const model = genAI.getGenerativeModel({
      model: "gemini-3.5-flash-lite",
      generationConfig: { responseMimeType: "application/json" },
    });

    const prompt =
      adLang === "en"
        ? `Listen carefully to this spoken audio track (duration ~${totalDuration.toFixed(1)}s).
Transcribe EVERY spoken phrase accurately and break it into punchy viral short-video captions (3 to 5 words per caption) with accurate startSec and endSec timestamps.
Return ONLY valid JSON:
{
  "fullTranscript": "complete spoken transcript",
  "captions": [
    { "startSec": 0.0, "endSec": 1.8, "text": "exact spoken words" }
  ]
}
Rules:
- Keep timestamps strictly within 0 to ${totalDuration.toFixed(1)} seconds, non-overlapping and chronological.
- If the audio is Arabic, write clean Arabic text; if English, write clean English text.`
        : `استمع بدقة لهذا التسجيل الصوتي (مدته تقريباً ${totalDuration.toFixed(1)} ثانية).
فرّغ الكلام المنطوق حرفياً بدقة عالية جداً، وقسّمه لكابشنات فيرال قصيرة وسريعة (من 3 إلى 5 كلمات في كل كابشن) مع توقيت startSec و endSec دقيق بالثانية.
أرجع JSON فقط بهذا الشكل:
{
  "fullTranscript": "النص الكامل للكلام المنطوق",
  "captions": [
    { "startSec": 0.0, "endSec": 1.8, "text": "الكلام المنطوق بدقة" }
  ]
}
القواعد:
- التوقيتات لازم تكون متتالية وغير متداخلة بين 0 و ${totalDuration.toFixed(1)} ثانية.
- اكتب الكلام بنفس اللغة واللهجة المنطوقة في الصوت بوضوح وإملاء سليم.`;

    const res = await model.generateContent([
      {
        inlineData: {
          mimeType: "audio/wav",
          data: audioBase64,
        },
      },
      { text: prompt },
    ]);

    const raw = res.response
      .text()
      .trim()
      .replace(/^```json\s*/i, "")
      .replace(/```$/i, "")
      .trim();

    const parsed = JSON.parse(raw);
    const caps = Array.isArray(parsed.captions) ? parsed.captions : [];
    return NextResponse.json({
      fullTranscript: String(parsed.fullTranscript || ""),
      captions: caps
        .filter((c: { text?: string }) => c && String(c.text || "").trim().length > 0)
        .map((c: { startSec?: number; endSec?: number; text?: string }) => ({
          startSec: Math.max(0, Math.min(totalDuration - 0.1, Number(c.startSec) || 0)),
          endSec: Math.max(0.2, Math.min(totalDuration, Number(c.endSec) || 2)),
          text: String(c.text || "").trim(),
        })),
    });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Auto-captions transcription failed" },
      { status: 500 }
    );
  }
}
