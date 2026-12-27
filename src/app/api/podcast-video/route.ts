export const maxDuration = 60;
import { NextRequest, NextResponse } from "next/server";
import { getRotatingGeminiAI, pickGeminiApiKey } from "@/lib/geminiKeyPool";

export async function POST(req: NextRequest) {
  try {
    const apiKey = pickGeminiApiKey();
    if (!apiKey) {
      return NextResponse.json({ error: "GEMINI_API_KEY missing" }, { status: 500 });
    }
    const { topic, offer, dialect, adLang, hostName, guestName } = await req.json();
    const isEn = adLang === "en";
    const genAI = getRotatingGeminiAI();
    const model = genAI.getGenerativeModel({
      model: "gemini-3.5-flash-lite",
      generationConfig: { responseMimeType: "application/json" },
    });

    const prompt = isEn
      ? `Create a viral, scroll-stopping 6-turn 2-speaker podcast clip script (25-35 seconds total) about:
Topic / Product: ${topic || "Smart Digital Product"}
Offer / CTA: ${offer || "Special Launch Offer"}
Host (Speaker A): ${hostName || "Alex"}
Expert (Speaker B): ${guestName || "Sam"}

Return ONLY valid JSON:
{
  "podcastTitle": "Short punchy episode title",
  "turns": [
    {
      "speaker": "A",
      "name": "${hostName || "Alex"}",
      "line": "Natural spoken podcast question/reaction (8-14 words, no emojis)",
      "caption": "Short punchy 4-6 word highlight caption"
    }
  ]
}
Rules:
- Exactly 6 alternating turns: A, B, A, B, A, B.
- Sound like an authentic, candid viral podcast clip — NOT a robotic ad.`
      : `أنت كاتب ومخرج مقاطع بودكاست فايرال على تيك توك وريلز.
اكتب حوار بودكاست قصير وطبيعي جداً من 6 تبادلات سريعة (مدة 25-35 ثانية) بين مذيع وخبير عن:
الموضوع / المنتج: ${topic || "منتج رقمي ذكي"}
العرض / الدعوة: ${offer || "عرض خاص لفترة محدودة"}
اسم المذيع (A): ${hostName || "عمر"}
اسم الخبير (B): ${guestName || "كريم"}
اللهجة: ${dialect || "egyptian"}

أرجع JSON فقط بهذا الشكل الدقيق:
{
  "podcastTitle": "عنوان قصير خاطف للحلقة",
  "turns": [
    {
      "speaker": "A",
      "name": "${hostName || "عمر"}",
      "line": "جملة منطوقة طبيعية جداً وحماسية (8 إلى 14 كلمة بدون إيموجي)",
      "caption": "جملة كابشن قصيرة وخاطفة (4 إلى 6 كلمات)"
    }
  ]
}
القواعد:
- 6 تبادلات بالضبط بالتناوب: A ثم B ثم A ثم B ثم A ثم B.
- الحوار يبدأ بسؤال صادم يخطف الانتباه، ثم كشف السر والنتيجة، وينتهي بالعرض بطريقة طبيعية مقنعة جداً.`;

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
      { error: err instanceof Error ? err.message : "Podcast script failed" },
      { status: 500 }
    );
  }
}
