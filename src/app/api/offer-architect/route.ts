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
      ? `Design 3 irresistible Hormozi-style Grand-Slam Offers for:
Product: ${productName}
Current Offer: ${offer || "None"}
Return ONLY valid JSON:
{
  "offers": [
    { "badge": "🎁 Bonus Stack", "headline": "Short irresistible offer line (under 11 words)", "why": "Why it doubles conversion" },
    { "badge": "🛡️ Risk Reversal", "headline": "...", "why": "..." },
    { "badge": "⏳ Scarcity VIP", "headline": "...", "why": "..." }
  ]
}`
      : `صمّم 3 عروض بيعية لا تُرفض (بأسلوب هورموزي — قيمة مضاعفة بدون حرق سعر) للمنتج:
المنتج: ${productName}
العرض الحالي: ${offer || "غير محدد"}
اللهجة: ${dialect || "egyptian"}
أرجع JSON فقط بهذا الشكل:
{
  "offers": [
    { "badge": "🎁 هدايا إضافية", "headline": "جملة العرض الجاهزة للإعلان (أقل من 11 كلمة)", "why": "ليه العرض ده هيضاعف المبيعات" },
    { "badge": "🛡️ ضمان بدون مخاطرة", "headline": "...", "why": "..." },
    { "badge": "⏳ ندرة وباقة VIP", "headline": "...", "why": "..." }
  ]
}`;
    const res = await model.generateContent(prompt);
    const raw = res.response.text().trim().replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
    return NextResponse.json(JSON.parse(raw));
  } catch (err: unknown) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Failed" }, { status: 500 });
  }
}
