export const maxDuration = 45;
import { NextRequest, NextResponse } from "next/server";
import { getRotatingGeminiAI, pickGeminiApiKey } from "@/lib/geminiKeyPool";

export async function POST(req: NextRequest) {
  try {
    const apiKey = pickGeminiApiKey();
    if (!apiKey) {
      return NextResponse.json({ error: "GEMINI_API_KEY missing" }, { status: 500 });
    }
    const { productName, offer, question, adLang } = await req.json();
    const isEn = adLang === "en";
    if (!question) {
      return NextResponse.json({ error: "Question is required" }, { status: 400 });
    }

    const genAI = getRotatingGeminiAI();
    const model = genAI.getGenerativeModel({ model: "gemini-3.5-flash-lite" });

    const prompt = isEn
      ? `You are a $10,000/month Performance Marketing & Creative Director.
Client Product: ${productName}
Current Offer: ${offer || "None"}
User Question: ${question}
Answer concisely, practically, and actionably in American English (max 140 words, bullet points where helpful).`
      : `أنت مدير تسويق وإبداع عالمي (Performance Marketing & Creative Director) بتشتغل مع أكبر البراندات في مصر والخليج.
منتج العميل: ${productName}
العرض الحالي: ${offer || "غير محدد"}
سؤال العميل: ${question}
أجب بإجابة عملية ومباشرة وقابلة للتنفيذ فوراً بالعامية المصرية الراقية (بحد أقصى 140 كلمة، بنقاط واضحة وأرقام واقعية).`;

    const res = await model.generateContent(prompt);
    return NextResponse.json({ answer: res.response.text().trim() });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to answer" },
      { status: 500 }
    );
  }
}
