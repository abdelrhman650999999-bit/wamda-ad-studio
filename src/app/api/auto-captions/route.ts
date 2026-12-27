export const maxDuration = 60;
import { NextRequest, NextResponse } from "next/server";
import { getRotatingGeminiAI, pickGeminiApiKey } from "@/lib/geminiKeyPool";

export async function POST(req: NextRequest) {
  try {
    const apiKey = pickGeminiApiKey();
    if (!apiKey) {
      return NextResponse.json({ error: "GEMINI_API_KEY missing" }, { status: 500 });
    }
    const { audioBase64, mimeType, dialect, adLang, durationSec } = await req.json();
    if (!audioBase64) {
      return NextResponse.json({ error: "Missing audio payload" }, { status: 400 });
    }
    const isEn = adLang === "en";
    const dur = Math.max(2, Math.min(180, Number(durationSec) || 15));
    const genAI = getRotatingGeminiAI();
    const model = genAI.getGenerativeModel({
      model: "gemini-3.5-flash-lite",
      generationConfig: { responseMimeType: "application/json" },
    });

    const prompt = isEn
      ? `Listen carefully to the attached audio (total duration ~${dur.toFixed(1)} seconds) and transcribe every spoken phrase into short, viral Hormozi/TikTok-style timed subtitle chunks (2 to 5 words per chunk).
Return ONLY valid JSON:
{
  "detectedLanguage": "en",
  "segments": [
    {
      "startSec": 0.0,
      "endSec": 1.8,
      "text": "Short spoken phrase",
      "highlightWord": "spoken"
    }
  ]
}
Rules:
- Timestamps must be sequential, accurate to the speech rhythm, and within 0 to ${dur.toFixed(1)}s.
- Keep every chunk punchy (2-5 words max) for big bold mobile captions.`
      : `استمع بدقة شديدة للصوت المرفق (مدته تقريباً ${dur.toFixed(1)} ثانية) وفرّغ الكلام المنطوق باللهجة الحقيقية (${dialect || "egyptian"} — عامية مصرية أو عربية أو إنجليزية حسب كلام المتحدث) إلى شرائح كابشن فايرال قصيرة (2 إلى 5 كلمات في كل شريحة) مثل Captions و CapCut Pro.
أرجع JSON فقط بهذا الشكل الدقيق:
{
  "detectedLanguage": "ar",
  "segments": [
    {
      "startSec": 0.0,
      "endSec": 1.8,
      "text": "جملة منطوقة قصيرة",
      "highlightWord": "أهم كلمة"
    }
  ]
}
القواعد:
- احترم التوقيت بالثانية بدقة من 0 حتى ${dur.toFixed(1)} ثانية بدون تداخل.
- اكتب الكلمات بالعامية المصرية/العربية الطبيعية الصحيحة كما نُطقت تماماً.
- كل شريحة تكون قصيرة (2 إلى 5 كلمات) عشان تظهر ضخمة وجذابة على الموبايل.`;

    const res = await model.generateContent([
      {
        inlineData: {
          mimeType: mimeType || "audio/wav",
          data: audioBase64,
        },
      },
      prompt,
    ]);

    const raw = res.response
      .text()
      .trim()
      .replace(/^```json\s*/i, "")
      .replace(/```$/i, "")
      .trim();
    return NextResponse.json(JSON.parse(raw));
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Auto-captions failed" },
      { status: 500 }
    );
  }
}
