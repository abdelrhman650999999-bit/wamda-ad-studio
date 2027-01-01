export const maxDuration = 45;
import { NextRequest, NextResponse } from "next/server";
import { getRotatingGeminiAI, pickGeminiApiKey } from "@/lib/geminiKeyPool";

const DIALECT_MAP: Record<string, string> = {
  egyptian: "اللهجة المصرية العامية القوية الجذابة",
  gulf: "اللهجة الخليجية الراقية القوية",
  msa: "العربية الفصحى السلسة الجذابة",
  levantine: "اللهجة الشامية القريبة للجمهور",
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

    const prompt = `أنت خبير فيديوهات فيرال (Viral Reels & TikTok Hooks) في السوق العربي.
المنتج: ${productName}
العرض: ${offer || "عرض خاص"}
المنصة: ${platform || "TikTok"}
اللهجة: ${dialectText}

اكتب 10 جمل افتتاحية (Hooks) لأول 3 ثواني في الفيديو توقف التمرير (Scroll-Stopping) فوراً، متنوعة بين (فضول، صدمة، حل مشكلة، إثبات، عرض لا يقاوم).
أرجع JSON فقط بهذا الشكل:
{
  "hooks": [
    { "type": "فضول", "text": "الجملة الافتتاحية هنا (6 إلى 12 كلمة)" }
  ]
}`;

    const res = await model.generateContent(isEn ? `${prompt}\n\nIMPORTANT: Write ALL output text values strictly in natural, punchy American English (keep all JSON keys identical).` : prompt);
    const raw = res.response.text().trim();
    const cleaned = raw.replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
    const data = JSON.parse(cleaned);

    return NextResponse.json({ hooks: Array.isArray(data.hooks) ? data.hooks.slice(0, 10) : [] });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "تعذر توليد الهوكات" },
      { status: 500 }
    );
  }
}
