export const maxDuration = 45;
import { NextRequest, NextResponse } from "next/server";
import { getRotatingGeminiAI, pickGeminiApiKey } from "@/lib/geminiKeyPool";

export async function POST(req: NextRequest) {
  try {
    const apiKey = pickGeminiApiKey();
    if (!apiKey) {
      return NextResponse.json({ error: "GEMINI_API_KEY missing" }, { status: 500 });
    }
    const { productName, offer, script, adLang } = await req.json();
    const isEn = adLang === "en";
    const genAI = getRotatingGeminiAI();
    const model = genAI.getGenerativeModel({
      model: "gemini-3.5-flash-lite",
      generationConfig: { responseMimeType: "application/json" },
    });

    const prompt = isEn
      ? `Audit this short-form video ad script for TikTok/Reels viral retention:
Product: ${productName}
Offer: ${offer}
Script: ${script}
Return ONLY valid JSON:
{
  "hookScore": 84,
  "holdScore": 79,
  "ctaScore": 88,
  "verdict": "One punchy sentence on what will boost scroll-stop rate",
  "boostedScript": "A rewritten 99% viral scroll-stopping version of the spoken script (under 55 words, ready for voiceover)"
}`
      : `حلّل سكريبت الفيديو الإعلاني ده كخبير مونتاج وميديا باير لتيك توك وريلز:
المنتج: ${productName}
العرض: ${offer}
السكريبت الحالي: ${script}
أرجع JSON فقط بهذا الشكل:
{
  "hookScore": 84,
  "holdScore": 78,
  "ctaScore": 86,
  "verdict": "جملة واحدة حاسمة تقول إيه اللي هيضاعف المشاهدات والمبيعات",
  "boostedScript": "نسخة مطوّرة فيرال 99% جاهزة مباشرة لصوت المذيع (أقل من 55 كلمة بلهجة جذابة وسريعة)"
}`;

    const res = await model.generateContent(prompt);
    const raw = res.response.text().trim().replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
    return NextResponse.json(JSON.parse(raw));
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to run retention audit" },
      { status: 500 }
    );
  }
}
