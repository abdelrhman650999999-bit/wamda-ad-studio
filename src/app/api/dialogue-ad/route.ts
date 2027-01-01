export const maxDuration = 45;
import { NextRequest, NextResponse } from "next/server";
import { getRotatingGeminiAI, pickGeminiApiKey } from "@/lib/geminiKeyPool";

export async function POST(req: NextRequest) {
  try {
    const apiKey = pickGeminiApiKey();
    if (!apiKey) {
      return NextResponse.json({ error: "GEMINI_API_KEY missing" }, { status: 500 });
    }
    const { productName, offer, dialect, adLang } = await req.json();
    const isEn = adLang === "en";
    const genAI = getRotatingGeminiAI();
    const model = genAI.getGenerativeModel({
      model: "gemini-3.5-flash-lite",
      generationConfig: { responseMimeType: "application/json" },
    });

    const prompt = isEn
      ? `Write a super punchy 4-line viral TikTok/Reels podcast-style dialogue ad between two speakers (Speaker A = curious/skeptical friend, Speaker B = excited insider) promoting:
Product: ${productName}
Offer: ${offer || "Special limited offer"}
Keep each line short (under 14 words), natural, fast-paced, and high-converting.
Return ONLY valid JSON:
{
  "lines": [
    { "speaker": "A", "voice": "Fenrir", "text": "..." },
    { "speaker": "B", "voice": "Zephyr", "text": "..." },
    { "speaker": "A", "voice": "Fenrir", "text": "..." },
    { "speaker": "B", "voice": "Zephyr", "text": "..." }
  ]
}`
      : `اكتب حوار إعلاني فيرال سريع جداً بأسلوب بودكاست تيك توك وريلز من 4 جمل فقط بين شخصين (A = صديق متشكك/مستغرب، B = خبير متحمس بيكشف الحل) للمنتج:
المنتج: ${productName}
العرض: ${offer || "عرض خاص لفترة محدودة"}
اللهجة: ${dialect || "egyptian"} (عامية طبيعية سريعة جداً وجذابة، كل جملة أقل من 14 كلمة).
أرجع JSON فقط بهذا الشكل الدقيق:
{
  "lines": [
    { "speaker": "A", "voice": "Fenrir", "text": "..." },
    { "speaker": "B", "voice": "Zephyr", "text": "..." },
    { "speaker": "A", "voice": "Fenrir", "text": "..." },
    { "speaker": "B", "voice": "Zephyr", "text": "..." }
  ]
}`;

    const res = await model.generateContent(prompt);
    const raw = res.response.text().trim().replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
    return NextResponse.json(JSON.parse(raw));
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to generate dialogue" },
      { status: 500 }
    );
  }
}
