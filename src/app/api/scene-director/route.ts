export const maxDuration = 45;
import { NextRequest, NextResponse } from "next/server";
import { getRotatingGeminiAI, pickGeminiApiKey } from "@/lib/geminiKeyPool";

export async function POST(req: NextRequest) {
  try {
    const apiKey = pickGeminiApiKey();
    if (!apiKey) {
      return NextResponse.json({ error: "GEMINI_API_KEY missing" }, { status: 500 });
    }
    const { productName, offer, platform, dialect, adLang } = await req.json();
    const isEn = adLang === "en";
    const genAI = getRotatingGeminiAI();
    const model = genAI.getGenerativeModel({
      model: "gemini-3.5-flash-lite",
      generationConfig: { responseMimeType: "application/json" },
    });

    const prompt = isEn
      ? `You are a world-class performance video commercial director (TikTok/Reels/Shorts).
Create a high-converting 4-scene video ad storyboard (18-22 seconds total) for:
Product: ${productName}
Offer: ${offer || "Special limited offer"}
Platform: ${platform || "TikTok"}

Return ONLY valid JSON with this exact schema:
{
  "recommendedRecipe": "tiktok",
  "hookScore": 97,
  "scenes": [
    {
      "time": "0-3s",
      "shotTitle": "Scroll-Stopper Hook",
      "visualDirection": "Fast punch-in shot showing the #1 pain point",
      "onScreenText": "Short bold 4-word headline",
      "voiceLine": "Natural spoken line (10-14 words)"
    },
    {
      "time": "3-8s",
      "shotTitle": "Proof & Reveal",
      "visualDirection": "Dynamic product/app showcase in action",
      "onScreenText": "Short bold proof text",
      "voiceLine": "Natural spoken line (12-16 words)"
    },
    {
      "time": "8-15s",
      "shotTitle": "Transformation",
      "visualDirection": "Before vs After benefit highlight",
      "onScreenText": "Short bold benefit",
      "voiceLine": "Natural spoken line (12-16 words)"
    },
    {
      "time": "15-20s",
      "shotTitle": "Irresistible CTA",
      "visualDirection": "Offer badge + urgent CTA close",
      "onScreenText": "Tap Link Now",
      "voiceLine": "Urgent call to action mentioning the offer (10-14 words)"
    }
  ],
  "fullVoiceover": "All 4 voiceLines combined smoothly as one natural spoken commercial script without labels or emojis."
}`
      : `أنت مخرج إعلانات فيديو عالمي متخصص في إعلانات السوشيال ميديا الأعلى مبيعاً (TikTok / Reels / Shorts).
صمّم سيناريو إخراجي احترافي من 4 مشاهد (مدة 18-22 ثانية) لـ:
المنتج: ${productName}
العرض: ${offer || "عرض خاص لفترة محدودة"}
المنصة: ${platform || "TikTok"}
اللهجة: ${dialect || "egyptian"}

أرجع JSON فقط بهذا الشكل الدقيق (بدون أي نص خارج JSON):
{
  "recommendedRecipe": "tiktok",
  "hookScore": 97,
  "scenes": [
    {
      "time": "0-3 ث",
      "shotTitle": "خطف الانتباه (Hook)",
      "visualDirection": "وصف سريع للقطة البصرية المناسبة",
      "onScreenText": "جملة قصيرة جداً للشاشة (4-5 كلمات)",
      "voiceLine": "جملة المذيع المنطوقة بشكل طبيعي وجذاب (10-14 كلمة)"
    },
    {
      "time": "3-8 ث",
      "shotTitle": "المشكلة والحل السريع",
      "visualDirection": "وصف اللقطة البصرية",
      "onScreenText": "نص قصير للشاشة",
      "voiceLine": "جملة المذيع المنطوقة (12-16 كلمة)"
    },
    {
      "time": "8-15 ث",
      "shotTitle": "الإثبات والنتيجة",
      "visualDirection": "وصف اللقطة البصرية",
      "onScreenText": "نص قصير للشاشة",
      "voiceLine": "جملة المذيع المنطوقة (12-16 كلمة)"
    },
    {
      "time": "15-20 ث",
      "shotTitle": "العرض والـ CTA القاتل",
      "visualDirection": "وصف لقطة الختام والعرض",
      "onScreenText": "اضغط على الرابط الآن",
      "voiceLine": "دعوة عاجلة لاتخاذ قرار مع ذكر العرض (10-14 كلمة)"
    }
  ],
  "fullVoiceover": "دمج جمل المذيع الأربعة في سكريبت منطوق واحد سلس وطبيعي بدون إيموجي أو عناوين مشاهد."
}`;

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
      { error: err instanceof Error ? err.message : "Scene director failed" },
      { status: 500 }
    );
  }
}
