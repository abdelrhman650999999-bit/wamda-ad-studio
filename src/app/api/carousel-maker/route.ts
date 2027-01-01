export const maxDuration = 45;
import { NextRequest, NextResponse } from "next/server";
import { getRotatingGeminiAI, pickGeminiApiKey } from "@/lib/geminiKeyPool";

export async function POST(req: NextRequest) {
  try {
    const apiKey = pickGeminiApiKey();
    if (!apiKey) {
      return NextResponse.json({ error: "GEMINI_API_KEY missing" }, { status: 500 });
    }
    const { topic, offer, dialect, adLang } = await req.json();
    const isEn = adLang === "en";
    const genAI = getRotatingGeminiAI();
    const model = genAI.getGenerativeModel({
      model: "gemini-3.5-flash-lite",
      generationConfig: { responseMimeType: "application/json" },
    });

    const prompt = isEn
      ? `You are a top Instagram/LinkedIn Carousel Designer and High-CTR YouTube Thumbnail Strategist.
Create a complete 6-slide viral carousel deck AND a high-CTR thumbnail concept for:
Topic / Brand: ${topic || "Digital Growth System"}
Offer / CTA: ${offer || "Grab Your Access Today"}

Return ONLY valid JSON:
{
  "thumbnail": {
    "badge": "2-3 WORD BADGE",
    "bigText": "3-4 HUGE WORDS",
    "subText": "Short curiosity hook"
  },
  "slides": [
    {
      "icon": "🔥",
      "tag": "SLIDE 01",
      "headline": "Punchy 3-6 word headline",
      "body": "Clear high-value insight (12-18 words)",
      "highlight": "Key takeaway or metric"
    }
  ]
}
Rules:
- Exactly 6 slides: 1) Viral Cover Hook, 2-5) Actionable Value / Proof Steps, 6) Strong CTA & Offer.`
      : `أنت مصمم كاروسيل عالمي لإنستجرام ولينكدإن وتيك توك، وخبير صور مصغّرة (YouTube/Reels Thumbnails) تحقق أعلى نسبة نقر CTR.
صمّم كاروسيل فايرال من 6 شرائح متناسقة + فكرة غلاف Thumbnail خاطف لـ:
الموضوع / البراند: ${topic || "منتج رقمي احترافي"}
العرض / الدعوة: ${offer || "احجز عرضك دلوقتي"}
اللهجة: ${dialect || "egyptian"}

أرجع JSON فقط بهذا الشكل الدقيق:
{
  "thumbnail": {
    "badge": "وسم قصير 2-3 كلمات",
    "bigText": "عنوان ضخم 3 كلمات",
    "subText": "سطر فضول يخطف النقر"
  },
  "slides": [
    {
      "icon": "🔥",
      "tag": "شريحة 01",
      "headline": "عنوان قوي 3 إلى 6 كلمات",
      "body": "شرح عملي ومقنع (12 إلى 18 كلمة)",
      "highlight": "نقطة أو رقم مميز"
    }
  ]
}
القواعد:
- 6 شرائح بالضبط: 1) غلاف خطف الانتباه، 2-5) قيمة وأسرار وإثباتات، 6) العرض والـ CTA القوي.`;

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
      { error: err instanceof Error ? err.message : "Carousel generation failed" },
      { status: 500 }
    );
  }
}
