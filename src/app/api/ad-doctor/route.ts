export const maxDuration = 45;
import { NextRequest, NextResponse } from "next/server";
import { getRotatingGeminiAI, pickGeminiApiKey } from "@/lib/geminiKeyPool";

const DIALECT_MAP: Record<string, string> = {
  egyptian: "اللهجة المصرية العامية البيّاعة",
  gulf: "اللهجة الخليجية الفخمة",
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

    const { title, body, cta, productName, offer, dialect } = await req.json();
    if (!title && !body) {
      return NextResponse.json({ error: "ولّد إعلان أولاً عشان نحلله" }, { status: 400 });
    }

    const dialectText = DIALECT_MAP[String(dialect || "egyptian")] || DIALECT_MAP.egyptian;
    const genAI = getRotatingGeminiAI();
    const model = genAI.getGenerativeModel({
      model: "gemini-3.5-flash-lite",
      generationConfig: { responseMimeType: "application/json" },
    });

    const prompt = `أنت "دكتور الإعلانات" — أعلى خبير مراجعة وتحسين إعلانات ممولة في الشرق الأوسط.
راجع الإعلان التالي لمنتج "${productName || ""}" (العرض: ${offer || ""}):
- العنوان: ${title}
- النص: ${body}
- الدعوة للشراء: ${cta}

أعط تقييماً دقيقاً من 100 في 4 معايير، ونصيحة تحسين سريعة، ثم اكتب نسخة محسّنة أقوى بمراحل بـ ${dialectText}.
أرجع JSON فقط بهذا الشكل:
{
  "scores": {
    "hook": 88,
    "persuasion": 85,
    "clarity": 91,
    "cta": 86
  },
  "verdict": "جملة واحدة تلخص نقطة القوة وأهم تحسين مطلوب",
  "upgraded": {
    "title": "عنوان مطوّر أقوى وأكثر إغراءً (أقل من 9 كلمات)",
    "body": "نص مطوّر عالي التحويل (جملتان كحد أقصى)",
    "cta": "زر شراء أقوى (3 إلى 5 كلمات)",
    "score": 98
  }
}`;

    const res = await model.generateContent(prompt);
    const raw = res.response.text().trim();
    const cleaned = raw.replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
    const data = JSON.parse(cleaned);

    return NextResponse.json(data);
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "تعذر فحص الإعلان" },
      { status: 500 }
    );
  }
}
