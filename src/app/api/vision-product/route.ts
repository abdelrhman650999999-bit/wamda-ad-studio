export const maxDuration = 45;
import { NextRequest, NextResponse } from "next/server";
import { getRotatingGeminiAI, pickGeminiApiKey } from "@/lib/geminiKeyPool";

const ALLOWED_ANGLES = [
  "عرض لا يُفوّت",
  "حل مشكلة فوري",
  "مقارنة وتفوق",
  "قصة نجاح وتجربة",
];

export async function POST(req: NextRequest) {
  try {
    const apiKey = pickGeminiApiKey();
    if (!apiKey) {
      return NextResponse.json(
        { error: "مفتاح GEMINI_API_KEY غير مضبوط" },
        { status: 500 }
      );
    }

    const { imageBase64, imageMimeType } = await req.json();
    if (!imageBase64) {
      return NextResponse.json({ error: "ارفع صورة المنتج الأول" }, { status: 400 });
    }

    const genAI = getRotatingGeminiAI();
    const model = genAI.getGenerativeModel({
      model: "gemini-3.5-flash-lite",
      generationConfig: { responseMimeType: "application/json" },
    });

    const prompt = `أنت خبير تسويق إلكتروني عربي. انظر إلى صورة هذا المنتج أو التطبيق واستخرج منه بيانات إعلانية جذابة بالعربية فوراً.
أرجع JSON فقط بهذا الشكل الدقيق:
{
  "productName": "اسم تسويقي جذاب للمنتج الظاهر في الصورة بالعربية (حد أقصى 50 حرف)",
  "offer": "أقوى ميزة بصرية أو عرض مقترح يشد العميل لشراء هذا المنتج (حد أقصى 75 حرف)",
  "angle": "اختر قيمة واحدة بالضبط من: عرض لا يُفوّت | حل مشكلة فوري | مقارنة وتفوق | قصة نجاح وتجربة"
}`;

    const res = await model.generateContent([
      prompt,
      {
        inlineData: {
          data: String(imageBase64),
          mimeType: String(imageMimeType || "image/jpeg"),
        },
      },
    ]);

    const raw = res.response.text().trim();
    const cleaned = raw.replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
    const data = JSON.parse(cleaned);

    return NextResponse.json({
      productName: String(data.productName || "").slice(0, 80),
      offer: String(data.offer || "").slice(0, 120),
      angle: ALLOWED_ANGLES.includes(data.angle) ? data.angle : ALLOWED_ANGLES[0],
    });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "تعذر تحليل صورة المنتج" },
      { status: 500 }
    );
  }
}
