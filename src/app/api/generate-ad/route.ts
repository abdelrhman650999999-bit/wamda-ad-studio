import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

const DIALECT_GUIDES: Record<string, string> = {
  egyptian: "اللهجة المصرية العامية البيّاعة القريبة للناس في مصر (طبيعية، سريعة، ومقنعة بدون تكلف)",
  gulf: "اللهجة الخليجية الراقية الموجهة لسوق السعودية والإمارات والكويت (واثقة، فخمة، وقوية الإقناع)",
  msa: "العربية الفصحى العصرية الراقية السلسة المناسبة لجميع الدول العربية",
  levantine: "اللهجة الشامية الجذابة القريبة لجمهور الأردن ولبنان وسوريا",
};

export async function POST(req: NextRequest) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "مفتاح GEMINI_API_KEY غير مضبوط على السيرفر" },
        { status: 500 }
      );
    }

    const body = await req.json();
    const { productName, offer, platform, angle, dialect } = body;

    if (!productName) {
      return NextResponse.json({ error: "اسم المنتج مطلوب" }, { status: 400 });
    }

    const dialectInstruction =
      DIALECT_GUIDES[String(dialect || "egyptian")] || DIALECT_GUIDES.egyptian;

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({
      model: "gemini-3.5-flash-lite",
      generationConfig: { responseMimeType: "application/json" },
    });

    const prompt = `أنت خبير تسويق إلكتروني وكتابة إعلانات (Performance Marketing Copywriter) للسوق العربي.
المطلوب: أنشئ حملة إعلانية عالية التحويل للمنتج التالي:
- اسم المنتج: ${productName}
- العرض الترويجي: ${offer || "عرض خاص لفترة محدودة"}
- المنصة المستهدفة: ${platform || "TikTok"}
- الزاوية البيعية: ${angle || "حل مشكلة فوري"}
- اللهجة المطلوبة بدقة: ${dialectInstruction}

أرجع النتيجة بصيغة JSON مطابقة تماماً لهذا الهيكل بدون أي نص إضافي:
{
  "variants": [
    {
      "title": "عنوان خاطف قصير (أقل من 9 كلمات)",
      "body": "نص إعلاني مقنع (جملتان كحد أقصى)",
      "cta": "نص زر الدعوة للشراء (3 إلى 5 كلمات)",
      "score": 95,
      "ctr": "5.1%",
      "roas": "4.6x"
    }
  ],
  "videoScript": [
    { "time": "0 - 3 ث", "label": "الهوك الخاطف", "text": "..." },
    { "time": "3 - 10 ث", "label": "الإثبات والقيمة", "text": "..." },
    { "time": "10 - 15 ث", "label": "الدعوة للشراء", "text": "..." }
  ]
}
ملاحظة: أنشئ 3 عناصر داخل مصفوفة variants بأفكار وزوايا مختلفة تماماً لاختبار A/B، والتزم باللهجة المطلوبة في كل النصوص والسكريبت.`;

    const result = await model.generateContent(prompt);
    const rawText = result.response.text().trim();
    const cleaned = rawText.replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
    const parsed = JSON.parse(cleaned);

    return NextResponse.json(parsed);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "حدث خطأ أثناء توليد الإعلان";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
