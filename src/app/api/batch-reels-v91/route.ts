export const maxDuration = 60;
import { NextRequest, NextResponse } from "next/server";
import { callGeminiWithFallback } from "../../../lib/geminiKeyPool";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const topic = String(body?.topic || "").trim();
    const dialect = String(body?.dialect || "egyptian");
    const channelName = String(body?.channelName || "ومضة وعي").trim();
    const outroLine = String(body?.outroLine || "").trim();

    if (!topic) {
      return NextResponse.json({ error: "اكتب موضوع السلسلة أولاً" }, { status: 400 });
    }

    const dialectLabel =
      dialect === "msa"
        ? "العربية الفصحى السلسة"
        : dialect === "gulf"
        ? "اللهجة الخليجية البيضاء"
        : "العامية المصرية الذكية والقريبة من الناس";

    const prompt = `أنت كاتب محتوى فيرال محترف لقناة "${channelName}".
المطلوب: توليد سلسلة من 5 ريلز متتالية (مدة كل ريل 30-40 ثانية) حول الموضوع التالي:
"${topic}"

الشروط الإلزامية:
1. اللهجة: ${dialectLabel}.
2. كل ريل يحتوي على نص صوتي واحد متصل جاهز للقراءة الصوتية مباشرة بدون أي إرشادات إخراجية أو أقواس أو أرقام رقمية (اكتب الأرقام بالحروف).
3. بدون أي إشارة للموسيقى إطلاقاً.
${outroLine ? `4. اختم كل ريل بجملة قريبة من: "${outroLine}".` : ""}

أعد JSON فقط بهذا الشكل بالضبط بدون أي نص خارجه:
{
  "reels": [
    {
      "day": "اليوم الأول",
      "title": "عنوان جذاب قصير",
      "hook": "جملة خطف الانتباه أول ثانيتين",
      "spokenScript": "النص الصوتي الكامل المتصل للريل...",
      "caption": "وصف قصير للنشر",
      "hashtags": "#هاشتاج1 #هاشتاج2 #هاشتاج3"
    }
  ]
}`;

    const { text } = await callGeminiWithFallback({
      model: "gemini-3.5-flash-lite",
      prompt,
      generationConfig: { temperature: 0.75, responseMimeType: "application/json" },
    });

    const clean = text.replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
    const parsed = JSON.parse(clean);
    const reels = Array.isArray(parsed?.reels) ? parsed.reels.slice(0, 5) : [];

    return NextResponse.json({ reels });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "تعذّر توليد الـ 5 ريلز" },
      { status: 500 }
    );
  }
}
