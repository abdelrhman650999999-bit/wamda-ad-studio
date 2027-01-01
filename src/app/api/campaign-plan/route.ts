export const maxDuration = 45;
import { NextRequest, NextResponse } from "next/server";
import { getRotatingGeminiAI, pickGeminiApiKey } from "@/lib/geminiKeyPool";

export async function POST(req: NextRequest) {
  try {
    const apiKey = pickGeminiApiKey();
    if (!apiKey) {
      return NextResponse.json(
        { error: "مفتاح GEMINI_API_KEY غير مضاف في Vercel" },
        { status: 500 }
      );
    }

    const body = await req.json();
    const isEn = body.adLang === "en";
    const { productName, offer, platform } = body;

    if (!productName) {
      return NextResponse.json({ error: "اسم المنتج مطلوب" }, { status: 400 });
    }

    const genAI = getRotatingGeminiAI();
    const model = genAI.getGenerativeModel({
      model: "gemini-3.5-flash-lite",
      generationConfig: { responseMimeType: "application/json" },
    });

    const prompt = `أنت خبير إطلاق حملات إعلانية (Media Buyer) محترف للسوق المصري والعربي.
أعد خطة إطلاق عملية جاهزة للتنفيذ فوراً للمنتج التالي:
- المنتج/التطبيق: ${productName}
- العرض: ${offer || "عرض خاص لفترة محدودة"}
- المنصة: ${platform || "TikTok"}

أرجع النتيجة بصيغة JSON فقط بهذا الهيكل المطابق تماماً:
{
  "targeting": {
    "age": "مثال: 18 - 35 سنة",
    "gender": "الكل / رجال / نساء",
    "locations": "مثال: القاهرة، الجيزة، الإسكندرية، السعودية",
    "dailyBudget": "مثال: 150 - 300 جنيه يومياً (أو 5 - 10 دولار)",
    "bestTime": "مثال: من 7 مساءً حتى 11 مساءً",
    "interests": ["اهتمام 1", "اهتمام 2", "اهتمام 3", "اهتمام 4", "اهتمام 5"]
  },
  "hashtags": ["#هاشتاج1", "#هاشتاج2", "#هاشتاج3", "#هاشتاج4", "#هاشتاج5", "#هاشتاج6", "#هاشتاج7", "#هاشتاج8"],
  "salesReplies": [
    { "q": "السعر كام؟", "a": "رد بيعي مقنع يغلق البيعة فوراً" },
    { "q": "إزاي أطلب أو أشترك؟", "a": "رد عملي سريع وواضح" },
    { "q": "هل فعلاً يستاهل ومضمون؟", "a": "رد يبني ثقة قوية ويزيل التردد" },
    { "q": "فيه خصم تاني؟", "a": "رد يحافظ على السعر ويخلق استعجال" }
  ]
}`;

    const result = await model.generateContent(isEn ? `${prompt}\n\nIMPORTANT: Write ALL output text values strictly in natural, punchy American English (keep all JSON keys identical).` : prompt);
    const parsed = JSON.parse(result.response.text());
    return NextResponse.json(parsed);
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "حدث خطأ أثناء إعداد خطة الإطلاق";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
