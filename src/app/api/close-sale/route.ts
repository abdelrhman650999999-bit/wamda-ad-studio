export const maxDuration = 45;
import { NextRequest, NextResponse } from "next/server";
import { getRotatingGeminiAI, pickGeminiApiKey } from "@/lib/geminiKeyPool";

const DIALECT_MAP: Record<string, string> = {
  egyptian: "اللهجة المصرية العامية الودودة والذكية في الإقناع",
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

    const { productName, offer, productLink, customerMsg, dialect , adLang } = await req.json();
    const isEn = adLang === "en";
    if (!customerMsg || !String(customerMsg).trim()) {
      return NextResponse.json({ error: "اكتب رسالة أو اعتراض العميل الأول" }, { status: 400 });
    }

    const dialectText = DIALECT_MAP[String(dialect || "egyptian")] || DIALECT_MAP.egyptian;
    const genAI = getRotatingGeminiAI();
    const model = genAI.getGenerativeModel({
      model: "gemini-3.5-flash-lite",
      generationConfig: { responseMimeType: "application/json" },
    });

    const prompt = `أنت أقوى خبير مبيعات (Sales Closer) في السوق العربي.
المنتج: ${productName || "منتجنا"}
العرض: ${offer || "عرض خاص"}
الرابط: ${productLink || ""}
رسالة العميل أو اعتراضه: "${customerMsg}"
اللهجة المطلوبة: ${dialectText}

اكتب ردين جاهزين للنسخ والإرسال فوراً للعميل على واتساب أو الماسنجر لتقفيل البيع بلطف وثقة بدون إلحاح:
أرجع JSON فقط بهذا الشكل:
{
  "friendlyReply": "رد دافئ وذكي يعالج الاعتراض ويقفل البيع بسؤال بسيط",
  "urgentReply": "رد أقوى يبرز قيمة العرض والخصم ويشجع على الطلب الآن"
}`;

    const res = await model.generateContent(isEn ? `${prompt}\n\nIMPORTANT: Write ALL output text values strictly in natural, punchy American English (keep all JSON keys identical).` : prompt);
    const raw = res.response.text().trim();
    const cleaned = raw.replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
    const data = JSON.parse(cleaned);

    return NextResponse.json({
      friendlyReply: String(data.friendlyReply || ""),
      urgentReply: String(data.urgentReply || ""),
    });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "تعذر تجهيز الرد" },
      { status: 500 }
    );
  }
}
