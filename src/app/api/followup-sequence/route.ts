export const maxDuration = 45;
import { NextRequest, NextResponse } from "next/server";
import { getRotatingGeminiAI, pickGeminiApiKey } from "@/lib/geminiKeyPool";

const DIALECT_MAP: Record<string, string> = {
  egyptian: "اللهجة المصرية العامية الودودة والذكية في المتابعة",
  gulf: "اللهجة الخليجية الراقية المحترمة",
  msa: "العربية الفصحى السلسة اللطيفة",
  levantine: "اللهجة الشامية اللطيفة المقنعة",
};

export async function POST(req: NextRequest) {
  try {
    const apiKey = pickGeminiApiKey();
    if (!apiKey) {
      return NextResponse.json(
        { error: "مفتاح GEMINI_API_KEY غير مضبوط" },
        { status: 500 }
      );
    }

    const { productName, offer, productLink, dialect, adLang } = await req.json();
    if (!productName) {
      return NextResponse.json({ error: "اسم المنتج مطلوب" }, { status: 400 });
    }

    const isEn = adLang === "en";
    const dialectText = DIALECT_MAP[String(dialect || "egyptian")] || DIALECT_MAP.egyptian;

    const genAI = getRotatingGeminiAI();
    const model = genAI.getGenerativeModel({
      model: "gemini-3.5-flash-lite",
      generationConfig: { responseMimeType: "application/json" },
    });

    const prompt = isEn
      ? `You are an elite WhatsApp sales conversion specialist. Write a 4-message WhatsApp follow-up sequence to recover prospects who asked about the price and didn't buy yet:
Product: ${productName}
Offer: ${offer || "Special limited offer"}
Link: ${productLink || ""}

Return ONLY valid JSON:
{
  "messages": [
    { "timing": "After 1 Hour", "goal": "Soft check-in", "text": "Short warm WhatsApp message ready to send" },
    { "timing": "Next Day", "goal": "Value & proof", "text": "..." },
    { "timing": "Day 3", "goal": "Overcome hesitation", "text": "..." },
    { "timing": "Final Call", "goal": "Last chance offer", "text": "..." }
  ]
}`
      : `أنت خبير مبيعات واتساب محترف. اكتب سلسلة من 4 رسائل متابعة ذكية ولطيفة بدون إلحاح لاسترجاع العملاء اللي سألوا على السعر ومشتروش لسه:
المنتج: ${productName}
العرض: ${offer || "عرض خاص لفترة محدودة"}
الرابط: ${productLink || ""}
اللهجة: ${dialectText}

أرجع JSON فقط بهذا الشكل الدقيق:
{
  "messages": [
    { "timing": "بعد ساعة", "goal": "تذكير لطيف", "text": "رسالة واتساب قصيرة جاهزة للإرسال" },
    { "timing": "تاني يوم", "goal": "إثبات القيمة", "text": "..." },
    { "timing": "بعد 3 أيام", "goal": "كسر التردد", "text": "..." },
    { "timing": "العرض الأخير", "goal": "إغلاق البيع قبل انتهاء العرض", "text": "..." }
  ]
}`;

    const res = await model.generateContent(prompt);
    const raw = res.response.text().trim();
    const cleaned = raw.replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
    const data = JSON.parse(cleaned);

    return NextResponse.json({
      messages: Array.isArray(data.messages) ? data.messages.slice(0, 4) : [],
    });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "تعذر تجهيز رسائل المتابعة" },
      { status: 500 }
    );
  }
}
