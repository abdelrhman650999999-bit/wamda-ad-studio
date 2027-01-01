export const maxDuration = 45;
import { NextRequest, NextResponse } from "next/server";
import { getRotatingGeminiAI, pickGeminiApiKey } from "@/lib/geminiKeyPool";

export async function POST(req: NextRequest) {
  try {
    const apiKey = pickGeminiApiKey();
    if (!apiKey) {
      return NextResponse.json({ error: "GEMINI_API_KEY missing" }, { status: 500 });
    }
    const { productName, price, cost, dailyBudget, adLang } = await req.json();
    const isEn = adLang === "en";
    const p = Math.max(1, Number(price) || 199);
    const c = Math.max(0, Number(cost) || 30);
    const b = Math.max(50, Number(dailyBudget) || 300);
    const margin = Math.max(1, p - c);
    const breakEvenRoas = Number((p / margin).toFixed(2));
    const maxCpa = Number((margin * 0.65).toFixed(0));

    const genAI = getRotatingGeminiAI();
    const model = genAI.getGenerativeModel({
      model: "gemini-3.5-flash-lite",
      generationConfig: { responseMimeType: "application/json" },
    });

    const prompt = isEn
      ? `You are a sharp e-commerce & SaaS Profit Advisor.
Product: ${productName}
Selling Price: ${p} | Product Cost: ${c} | Net Margin: ${margin}
Daily Ad Budget: ${b} | Break-Even ROAS: ${breakEvenRoas}x | Target Max CPA: ${maxCpa}

Return ONLY valid JSON:
{
  "verdict": "1-sentence honest financial health verdict on these margins",
  "upsellIdea": "1 concrete bundle or order-bump idea to raise Average Order Value by 35%+",
  "scalingLadder": [
    "Stage 1 (Test): ...",
    "Stage 2 (Validate): ...",
    "Stage 3 (Scale): ..."
  ],
  "stopLossRule": "Exact metric threshold where you immediately pause an ad to protect cash"
}`
      : `أنت مستشار أرباح وإعلانات ممولة (Performance CFO) لمشاريع التجارة الإلكترونية والتطبيقات.
المنتج: ${productName}
سعر البيع: ${p} | التكلفة: ${c} | صافي الربح للقطعة: ${margin}
ميزانية الإعلانات اليومية: ${b} | نقطة التعادل (Break-Even ROAS): ${breakEvenRoas}x | أقصى تكلفة بيع رابحة (Max CPA): ${maxCpa}

أرجع JSON فقط بهذا الشكل الدقيق:
{
  "verdict": "تقييم مالي صريح في جملة واحدة لقوة هامش الربح ده",
  "upsellIdea": "فكرة عرض إضافي (Bundle / Upsell) تزوّد قيمة الطلب بنسبة 35% على الأقل",
  "scalingLadder": [
    "المرحلة 1 (الاختبار): ...",
    "المرحلة 2 (التثبيت): ...",
    "المرحلة 3 (مضاعفة الأرباح): ..."
  ],
  "stopLossRule": "قاعدة وقف الخسارة بالرقم: إمتى تقفل الإعلان فوراً عشان متحرقش فلوسك"
}`;

    const res = await model.generateContent(prompt);
    const raw = res.response
      .text()
      .trim()
      .replace(/^```json\s*/i, "")
      .replace(/```$/i, "")
      .trim();
    const parsed = JSON.parse(raw);
    return NextResponse.json({
      ...parsed,
      metrics: { price: p, cost: c, margin, breakEvenRoas, maxCpa, dailyBudget: b },
    });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Profit advisor failed" },
      { status: 500 }
    );
  }
}
