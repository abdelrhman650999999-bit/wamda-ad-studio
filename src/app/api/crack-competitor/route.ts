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
    const { imageBase64, imageMimeType, myProduct, myOffer } = body;

    if (!imageBase64 || !imageMimeType) {
      return NextResponse.json(
        { error: "ارفع سكرين شوت لإعلان المنافس الأول" },
        { status: 400 }
      );
    }

    const genAI = getRotatingGeminiAI();
    const model = genAI.getGenerativeModel({
      model: "gemini-3.5-flash-lite",
      generationConfig: { responseMimeType: "application/json" },
    });

    const prompt = `أنت خبير تسويق إلكتروني وتحليل إعلانات منافسين (Performance Marketing Spy) للسوق العربي والمصري.
حلّل صورة إعلان المنافس المرفقة بدقة، ثم اصنع إعلاناً مضاداً أقوى منه لمنتج العميل:
- منتج العميل: ${myProduct || "منتج/تطبيق مشابه أفضل جودة وقيمة"}
- عرض العميل: ${myOffer || "عرض خاص لفترة محدودة"}

أرجع النتيجة بصيغة JSON فقط بهذا الهيكل المطابق تماماً:
{
  "competitorHook": "الجملة أو الفكرة التي جذبت العين في إعلان المنافس",
  "whyItWorks": ["سبب نجاح 1", "سبب نجاح 2", "سبب نجاح 3"],
  "weaknesses": ["نقطة ضعف 1 في إعلان المنافس", "نقطة ضعف 2"],
  "counterAd": {
    "title": "عنوان مضاد أقوى وأكثر إقناعاً (أقل من 9 كلمات)",
    "body": "نص إعلاني يضرب نقاط ضعف المنافس ويبرز ميزة منتجك (جملتان)",
    "cta": "دعوة واضحة للشراء أو التحميل (3 إلى 5 كلمات)",
    "videoHook": "جملة افتتاحية نارية لأول 3 ثوانٍ في الفيديو",
    "score": 96
  }
}`;

    const result = await model.generateContent([
      prompt,
      { inlineData: { data: imageBase64, mimeType: imageMimeType } },
    ]);

    const parsed = JSON.parse(result.response.text());
    return NextResponse.json(parsed);
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "حدث خطأ أثناء تحليل إعلان المنافس";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
