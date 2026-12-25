import { NextRequest, NextResponse } from "next/server";
import { getRotatingGeminiAI, pickGeminiApiKey } from "@/lib/geminiKeyPool";

export async function POST(req: NextRequest) {
  try {
    const apiKey = pickGeminiApiKey();
    if (!apiKey) {
      return NextResponse.json({ error: "GEMINI_API_KEY missing" }, { status: 500 });
    }
    const { topic, clipCount, totalDuration, dialect, adLang, vibe } = await req.json();
    const isEn = adLang === "en";
    const dur = Math.max(4, Math.min(90, Number(totalDuration) || 12));
    const genAI = getRotatingGeminiAI();
    const model = genAI.getGenerativeModel({
      model: "gemini-3.5-flash-lite",
      generationConfig: { responseMimeType: "application/json" },
    });

    const prompt = isEn
      ? `You are a Hollywood & CapCut Pro Senior Video Editor and Viral Retention Director.
Build a timed montage blueprint for a ${dur.toFixed(1)}-second video (${clipCount || 3} clips):
Topic / Story: ${topic || "High-impact brand montage"}
Editing Vibe: ${vibe || "Fast viral social media"}

Return ONLY valid JSON with this exact schema:
{
  "recommendedLut": "tealOrange",
  "recommendedTransition": "whip",
  "timedCaptions": [
    {
      "startSec": 0,
      "endSec": 2.5,
      "text": "Short bold 3-5 word caption",
      "style": "hormozi"
    }
  ],
  "voiceoverScript": "Natural spoken commercial narration matching ${dur.toFixed(0)} seconds without emojis or labels.",
  "proTip": "One short actionable editing tip."
}
Rules:
- recommendedLut must be one of: "original", "tealOrange", "golden", "cinema", "cyber", "vintage", "noir", "vivid".
- recommendedTransition must be one of: "cut", "dissolve", "zoom", "whip", "flash", "glitch", "slide".
- timedCaptions: generate 4 to 7 sequential non-overlapping captions spanning 0 to ${dur.toFixed(1)} seconds. style must be one of: "hormozi", "gold", "neon", "lowerThird".`
      : `أنت مونتير سينمائي عالمي ومتخصص في مونتاج الفيديوهات الفايرال بمستوى Premiere Pro و CapCut Pro.
صمّم خطة مونتاج وكابشن متزامن بالثانية لفيديو مدته ${dur.toFixed(1)} ثانية (عدد المقاطع: ${clipCount || 3}):
الموضوع / القصة: ${topic || "فيديو إعلاني ومونتاج احترافي"}
أسلوب المونتاج: ${vibe || "فايرال سريع يخطف الانتباه"}
اللهجة: ${dialect || "egyptian"}

أرجع JSON فقط بهذا الشكل الدقيق (بدون أي نص خارج JSON):
{
  "recommendedLut": "tealOrange",
  "recommendedTransition": "whip",
  "timedCaptions": [
    {
      "startSec": 0,
      "endSec": 2.5,
      "text": "جملة كابشن قوية 3 إلى 5 كلمات",
      "style": "hormozi"
    }
  ],
  "voiceoverScript": "نص تعليق صوتي بشري طبيعي متناسق مع مدة ${dur.toFixed(0)} ثانية بدون إيموجي أو عناوين.",
  "proTip": "نصيحة مونتاج احترافية قصيرة جداً."
}
القواعد:
- recommendedLut يكون واحد من: "original", "tealOrange", "golden", "cinema", "cyber", "vintage", "noir", "vivid".
- recommendedTransition يكون واحد من: "cut", "dissolve", "zoom", "whip", "flash", "glitch", "slide".
- timedCaptions: أنشئ من 4 إلى 7 كابشنات متتالية وغير متداخلة تغطي من 0 إلى ${dur.toFixed(1)} ثانية. style يكون واحد من: "hormozi", "gold", "neon", "lowerThird".`;

    const res = await model.generateContent(prompt);
    const raw = res.response
      .text()
      .trim()
      .replace(/^```json\s*/i, "")
      .replace(/```$/i, "")
      .trim();
    return NextResponse.json(JSON.parse(raw));
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Montage director failed" },
      { status: 500 }
    );
  }
}
