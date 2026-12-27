export const maxDuration = 60;
import { NextRequest, NextResponse } from "next/server";
import { getRotatingGeminiAI, pickGeminiApiKey } from "@/lib/geminiKeyPool";

export async function POST(req: NextRequest) {
  try {
    const apiKey = pickGeminiApiKey();
    if (!apiKey) {
      return NextResponse.json({ error: "GEMINI_API_KEY missing" }, { status: 500 });
    }
    const { imageBase64, mimeType, productName, offer, dialect, adLang } = await req.json();
    const isEn = adLang === "en";
    const genAI = getRotatingGeminiAI();
    const model = genAI.getGenerativeModel({
      model: "gemini-3.5-flash-lite",
      generationConfig: { responseMimeType: "application/json" },
    });

    const prompt = isEn
      ? `You are a 1-Tap Full-Stack Ad Agency Factory.
Analyze the product (and attached photo if provided):
Product Name: ${productName || "Inspect from image"}
Offer: ${offer || "Limited Time VIP Offer"}

Generate an entire ready-to-launch campaign in ONE JSON response:
{
  "detectedProduct": "Clean product name",
  "luxuryHeadline": "4-word luxury poster headline",
  "posterSub": "6-word subheadline",
  "priceBadge": "Short offer badge (e.g. 50% OFF)",
  "brandPrimary": "#6366f1",
  "brandAccent": "#f59e0b",
  "viralPostCopy": "Complete ready-to-publish TikTok/Instagram/Facebook ad post with hook, bullets, and CTA.",
  "whatsappCloser": "Warm persuasive WhatsApp reply message to close a customer asking 'How much?'",
  "promoScenes": [
    { "icon": "⚡", "headline": "Short 3-4 word hook", "sub": "Short supporting line" },
    { "icon": "💎", "headline": "Top Benefit", "sub": "Short supporting line" },
    { "icon": "🔥", "headline": "Social Proof", "sub": "Short supporting line" },
    { "icon": "👑", "headline": "Order Now", "sub": "Offer CTA line" }
  ],
  "voiceScript": "Smooth 14-second spoken commercial script without emojis."
}`
      : `أنت وكالة إعلانات متكاملة تصنع حملة كاملة في ضغطة واحدة.
حلّل المنتج (والصورة المرفقة إن وجدت):
اسم المنتج: ${productName || "استنتجه من الصورة"}
العرض: ${offer || "عرض خاص لفترة محدودة"}
اللهجة: ${dialect || "egyptian"}

أرجع حملة إطلاق كاملة في JSON واحد فقط بهذا الشكل الدقيق:
{
  "detectedProduct": "اسم المنتج بدقة",
  "luxuryHeadline": "عنوان بوستر فخم (3-4 كلمات)",
  "posterSub": "سطر توضيحي قصير للبوستر",
  "priceBadge": "شارة العرض (مثلاً: خصم 50%)",
  "brandPrimary": "#6366f1",
  "brandAccent": "#f59e0b",
  "viralPostCopy": "بوست إعلاني كامل جاهز للنشر على فيسبوك وإنستجرام وتيك توك بخطاف ومميزات و CTA.",
  "whatsappCloser": "رسالة رد واتساب ذكية ومقنعة تقفّل البيعة مع أي عميل يسأل بكام.",
  "promoScenes": [
    { "icon": "⚡", "headline": "خطاف 3 كلمات", "sub": "سطر قصير" },
    { "icon": "💎", "headline": "أقوى ميزة", "sub": "سطر قصير" },
    { "icon": "🔥", "headline": "إثبات وجودة", "sub": "سطر قصير" },
    { "icon": "👑", "headline": "اطلب الآن", "sub": "العرض النهائي" }
  ],
  "voiceScript": "سكريبت مذيع إعلاني مدته 14 ثانية سلس ومقنع بدون إيموجي."
}`;

    const parts: Array<string | { inlineData: { mimeType: string; data: string } }> = [];
    if (imageBase64) {
      parts.push({
        inlineData: {
          mimeType: mimeType || "image/jpeg",
          data: imageBase64,
        },
      });
    }
    parts.push(prompt);

    const res = await model.generateContent(parts);
    const raw = res.response
      .text()
      .trim()
      .replace(/^```json\s*/i, "")
      .replace(/```$/i, "")
      .trim();
    return NextResponse.json(JSON.parse(raw));
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Magic factory failed" },
      { status: 500 }
    );
  }
}
