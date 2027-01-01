export const maxDuration = 45;
import { NextRequest, NextResponse } from "next/server";
import { getRotatingGeminiAI, pickGeminiApiKey } from "@/lib/geminiKeyPool";

const DIALECT_MAP: Record<string, string> = {
  egyptian: "اللهجة المصرية العامية البيّاعة",
  gulf: "اللهجة الخليجية الراقية",
  msa: "العربية الفصحى السلسة",
  levantine: "اللهجة الشامية الجذابة",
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

    const { productName, offer, platform, dialect , adLang } = await req.json();
    const isEn = adLang === "en";
    if (!productName) {
      return NextResponse.json({ error: "اسم المنتج مطلوب" }, { status: 400 });
    }

    const dialectText = DIALECT_MAP[String(dialect || "egyptian")] || DIALECT_MAP.egyptian;
    const genAI = getRotatingGeminiAI();
    const model = genAI.getGenerativeModel({
      model: "gemini-3.5-flash-lite",
      generationConfig: { responseMimeType: "application/json" },
    });

    const prompt = `أنت مدير تسويق إلكتروني محترف. صمم خطة محتوى كاملة لمدة 7 أيام لإطلاق وبيع المنتج التالي:
- المنتج: ${productName}
- العرض: ${offer || "عرض خاص لفترة محدودة"}
- المنصة: ${platform || "TikTok"}
- اللهجة: ${dialectText}

أرجع JSON فقط بهذا الهيكل الدقيق:
{
  "days": [
    {
      "day": "اليوم 1",
      "format": "ريلز / ستوري / كاروسيل / بوست",
      "bestTime": "8:30 مساءً",
      "goal": "جذب الانتباه / إثبات القيمة / كسر الاعتراض / إغلاق البيع",
      "hook": "الجملة الافتتاحية القوية",
      "caption": "نص البوست أو السكريبت الجاهز للنشر (2 إلى 3 جمل)"
    }
  ]
}
ملاحظة: يجب أن تحتوي مصفوفة days على 7 أيام بالضبط (اليوم 1 إلى اليوم 7) بتدرج تسويقي ذكي من التشويق حتى إغلاق العرض.`;

    const res = await model.generateContent(isEn ? `${prompt}\n\nIMPORTANT: Write ALL output text values strictly in natural, punchy American English (keep all JSON keys identical).` : prompt);
    const raw = res.response.text().trim();
    const cleaned = raw.replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
    const data = JSON.parse(cleaned);

    return NextResponse.json({ days: Array.isArray(data.days) ? data.days.slice(0, 7) : [] });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "تعذر بناء خطة الـ 7 أيام" },
      { status: 500 }
    );
  }
}
