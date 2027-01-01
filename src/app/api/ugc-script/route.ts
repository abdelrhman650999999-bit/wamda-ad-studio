export const maxDuration = 45;
import { NextRequest, NextResponse } from "next/server";
import { getRotatingGeminiAI, pickGeminiApiKey } from "@/lib/geminiKeyPool";

const DIALECT_MAP: Record<string, string> = {
  egyptian: "اللهجة المصرية العامية الطبيعية التلقائية كأن شخص بيكلم صاحبه في الفيديو",
  gulf: "اللهجة الخليجية الطبيعية العفوية القريبة من الجمهور",
  msa: "العربية الفصحى السلسة الحديثة",
  levantine: "اللهجة الشامية الطبيعية التلقائية",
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

    const prompt = `أنت مخرج فيديوهات UGC وإعلانات مؤثرين (TikTok & Reels Director) محترف.
اكتب سكريبت تصوير عملي مدته 30 ثانية (5 مشاهد) للمنتج التالي:
- المنتج: ${productName}
- العرض: ${offer || "عرض خاص"}
- المنصة: ${platform || "TikTok"}
- اللهجة: ${dialectText}

أرجع JSON فقط بهذا الهيكل الدقيق:
{
  "title": "عنوان فكرة فيديو الـ UGC",
  "scenes": [
    {
      "time": "0 - 4 ث",
      "camera": "وصف دقيق لزاوية الكاميرا وحركة اليد أو المنتج",
      "spoken": "الكلام التلقائي الذي يقوله المصوّر أمام الكاميرا",
      "onScreen": "نص قصير يظهر على الشاشة (3 إلى 6 كلمات)"
    }
  ]
}
ملاحظة: يجب أن تحتوي مصفوفة scenes على 5 مشاهد متسلسلة: هوك، المشكلة، تجربة المنتج، النتيجة/الإثبات، والدعوة للشراء.`;

    const res = await model.generateContent(isEn ? `${prompt}\n\nIMPORTANT: Write ALL output text values strictly in natural, punchy American English (keep all JSON keys identical).` : prompt);
    const raw = res.response.text().trim();
    const cleaned = raw.replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
    const data = JSON.parse(cleaned);

    return NextResponse.json({
      title: String(data.title || "سكريبت UGC احترافي"),
      scenes: Array.isArray(data.scenes) ? data.scenes.slice(0, 5) : [],
    });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "تعذر إنشاء سكريبت الـ UGC" },
      { status: 500 }
    );
  }
}
