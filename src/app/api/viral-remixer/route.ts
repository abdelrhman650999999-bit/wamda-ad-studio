export const maxDuration = 45;
import { NextRequest, NextResponse } from "next/server";
import { getRotatingGeminiAI, pickGeminiApiKey } from "@/lib/geminiKeyPool";

export async function POST(req: NextRequest) {
  try {
    const apiKey = pickGeminiApiKey();
    if (!apiKey) {
      return NextResponse.json({ error: "GEMINI_API_KEY missing" }, { status: 500 });
    }
    const { sourceScript, productName, offer, dialect, adLang } = await req.json();
    if (!sourceScript || !String(sourceScript).trim()) {
      return NextResponse.json({ error: "Missing source script" }, { status: 400 });
    }
    const isEn = adLang === "en";
    const genAI = getRotatingGeminiAI();
    const model = genAI.getGenerativeModel({
      model: "gemini-3.5-flash-lite",
      generationConfig: { responseMimeType: "application/json" },
    });

    const prompt = isEn
      ? `You are an elite viral ad spy & direct-response copywriter.
Analyze this viral reference ad/script:
"""
${String(sourceScript).slice(0, 1500)}
"""
Now remix its winning psychological structure into 3 SUPERIOR, 100% original video ad scripts for:
Product: ${productName}
Offer: ${offer || "Special offer"}

Return ONLY valid JSON:
{
  "viralFormula": "1-sentence breakdown of why the original hooks viewers",
  "remixes": [
    {
      "angle": "🔥 Contrarian Hook",
      "hook": "Opening 3-second punchline",
      "script": "Full natural spoken voiceover script (45-65 words, no emojis)"
    },
    {
      "angle": "⚡ Story / Proof",
      "hook": "Opening 3-second punchline",
      "script": "Full natural spoken voiceover script (45-65 words, no emojis)"
    },
    {
      "angle": "💎 Luxury Urgent Offer",
      "hook": "Opening 3-second punchline",
      "script": "Full natural spoken voiceover script (45-65 words, no emojis)"
    }
  ]
}`
      : `أنت خبير تحليل إعلانات فايرال وكتابة إعلانات بيعية (Direct Response Copywriter).
حلّل الإعلان أو السكريبت الناجح ده:
"""
${String(sourceScript).slice(0, 1500)}
"""
ودلوقتي استخلص السر النفسي لنجاحه، واكتب 3 سكريبتات فيديو جديدة وأقوى منه بكتير وأصلية 100% ومفصّلة على:
المنتج: ${productName}
العرض: ${offer || "عرض خاص"}
اللهجة: ${dialect || "egyptian"}

أرجع JSON فقط بهذا الشكل الدقيق:
{
  "viralFormula": "ملخص في جملة واحدة للسر النفسي اللي خلّى الإعلان الأصلي يجيب مشاهدات",
  "remixes": [
    {
      "angle": "🔥 هوك صادم ومختلف",
      "hook": "جملة أول 3 ثواني لخطف الانتباه",
      "script": "سكريبت صوتي منطوق كامل وجاهز للمذيع (45-65 كلمة بدون إيموجي)"
    },
    {
      "angle": "⚡ قصة وتجربة حقيقية",
      "hook": "جملة أول 3 ثواني",
      "script": "سكريبت صوتي منطوق كامل وجاهز للمذيع (45-65 كلمة بدون إيموجي)"
    },
    {
      "angle": "💎 عرض لا يُرفض وندرة",
      "hook": "جملة أول 3 ثواني",
      "script": "سكريبت صوتي منطوق كامل وجاهز للمذيع (45-65 كلمة بدون إيموجي)"
    }
  ]
}`;

    const res = await model.generateContent(prompt);
    const raw = res.response
      .text()
      .trim()
      .replace(/^```json\s*/i, "")
      .replace(/```$/i, "")
      .trim();
    return NextResponse.json(JSON.parse(raw));
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Viral remixer failed" },
      { status: 500 }
    );
  }
}
