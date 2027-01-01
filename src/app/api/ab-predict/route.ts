export const maxDuration = 45;
import { NextRequest, NextResponse } from "next/server";
import { getRotatingGeminiAI, pickGeminiApiKey } from "@/lib/geminiKeyPool";

export async function POST(req: NextRequest) {
  try {
    const apiKey = pickGeminiApiKey();
    if (!apiKey) {
      return NextResponse.json(
        { error: "مفتاح GEMINI_API_KEY غير مضبوط" },
        { status: 500 }
      );
    }

    const { variants, productName, platform } = await req.json();
    if (!Array.isArray(variants) || variants.length === 0) {
      return NextResponse.json({ error: "لا توجد نسخ للمقارنة" }, { status: 400 });
    }

    const genAI = getRotatingGeminiAI();
    const model = genAI.getGenerativeModel({
      model: "gemini-3.5-flash-lite",
      generationConfig: { responseMimeType: "application/json" },
    });

    const summary = variants
      .map(
        (v: { title?: string; body?: string; cta?: string }, i: number) =>
          `نسخة #${i + 1}:\n- العنوان: ${v.title || ""}\n- النص: ${v.body || ""}\n- الزر: ${v.cta || ""}`
      )
      .join("\n\n");

    const prompt = `أنت Media Buyer خبير إعلانات ممولة على ${platform || "TikTok"} لمنتج "${productName || ""}".
قارن بين النسخ الإعلانية التالية وحدد أي نسخة ستحقق أعلى نقر (CTR) وأقل تكلفة شراء في اختبار A/B:

${summary}

أرجع JSON فقط بهذا الشكل:
{
  "winnerIndex": 0,
  "winProbability": "89%",
  "whyItWins": "سبب واضح ومباشر في جملتين ليه النسخة دي هتكسب الباقي",
  "budgetSplit": "توزيع ميزانية الاختبار المقترح (مثال: 60% للنسخة الفائزة، 25% للثانية، 15% للثالثة)"
}`;

    const res = await model.generateContent(prompt);
    const raw = res.response.text().trim();
    const cleaned = raw.replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
    const data = JSON.parse(cleaned);

    const idx = Math.max(0, Math.min(variants.length - 1, Number(data.winnerIndex) || 0));
    return NextResponse.json({
      winnerIndex: idx,
      winProbability: String(data.winProbability || "88%"),
      whyItWins: String(data.whyItWins || ""),
      budgetSplit: String(data.budgetSplit || "60% / 25% / 15%"),
    });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "تعذر تشغيل اختبار A/B" },
      { status: 500 }
    );
  }
}
