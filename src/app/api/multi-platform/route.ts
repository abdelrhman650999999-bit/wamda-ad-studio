export const maxDuration = 45;
import { NextRequest, NextResponse } from "next/server";
import { getRotatingGeminiAI, pickGeminiApiKey } from "@/lib/geminiKeyPool";

export async function POST(req: NextRequest) {
  try {
    const apiKey = pickGeminiApiKey();
    if (!apiKey) return NextResponse.json({ error: "GEMINI_API_KEY missing" }, { status: 500 });
    const { productName, offer, dialect, adLang } = await req.json();
    const isEn = adLang === "en";
    const genAI = getRotatingGeminiAI();
    const model = genAI.getGenerativeModel({
      model: "gemini-3.5-flash-lite",
      generationConfig: { responseMimeType: "application/json" },
    });
    const prompt = isEn
      ? `Repurpose this product into 5 platform-native high-converting ads in American English:
Product: ${productName}
Offer: ${offer || "Special limited offer"}
Return ONLY valid JSON:
{
  "tiktok": "Short punchy TikTok caption + 4 hashtags",
  "instagram": "Aesthetic Reels caption with save/share hook",
  "facebook": "Persuasive PAS storytelling Facebook post",
  "whatsapp": "Warm direct WhatsApp broadcast/status pitch",
  "google": "3 Google Search Headlines separated by | + 1 crisp description"
}`
      : `حوّل المنتج ده إلى 5 إعلانات مخصصة لكل منصة بأسلوبها الأصلي وبلهجة (${dialect || "egyptian"}):
المنتج: ${productName}
العرض: ${offer || "عرض خاص لفترة محدودة"}
أرجع JSON فقط بهذا الشكل:
{
  "tiktok": "كابشن تيك توك سريع خاطف + 4 هاشتاجات",
  "instagram": "كابشن إنستجرام ريلز شيك يشجع على الحفظ والمشاركة",
  "facebook": "بوست فيسبوك إقناعي بأسلوب القصة والحل (PAS)",
  "whatsapp": "رسالة واتساب/ستوري دافئة جاهزة للتحويل المباشر",
  "google": "3 عناوين لإعلانات بحث جوجل مفصولة بـ | + وصف مختصر قوي"
}`;
    const res = await model.generateContent(prompt);
    const raw = res.response.text().trim().replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
    return NextResponse.json(JSON.parse(raw));
  } catch (err: unknown) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Failed" }, { status: 500 });
  }
}
