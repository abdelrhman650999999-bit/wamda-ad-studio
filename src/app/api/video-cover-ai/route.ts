export const maxDuration = 60;
import { NextRequest, NextResponse } from "next/server";
import { getRotatingGeminiAI, pickGeminiApiKey } from "@/lib/geminiKeyPool";

export async function POST(req: NextRequest) {
  try {
    const apiKey = pickGeminiApiKey();
    if (!apiKey) {
      return NextResponse.json({ error: "GEMINI_API_KEY missing" }, { status: 500 });
    }
    const { frameBase64, mimeType, hint, platform, dialect, adLang } = await req.json();
    const isEn = adLang === "en";
    const genAI = getRotatingGeminiAI();
    const model = genAI.getGenerativeModel({
      model: "gemini-3.5-flash-lite",
      generationConfig: { responseMimeType: "application/json" },
    });

    const prompt = isEn
      ? `You are a top YouTube & Facebook Viral Packaging Strategist (MrBeast / Alex Hormozi CTR specialist).
Analyze this video frame${hint ? ` and creator note: "${hint}"` : ""} for platform: ${platform || "YouTube 16:9"}.

Return ONLY valid JSON:
{
  "coverBadge": "2-3 WORD BADGE (e.g. MUST WATCH)",
  "coverBigText": "3-4 HUGE THUMBNAIL WORDS",
  "coverSubText": "Short curiosity line (5-7 words)",
  "recommendedStyle": "mrbeast",
  "viralTitles": [
    "High-CTR Title Option 1",
    "High-CTR Title Option 2",
    "High-CTR Title Option 3",
    "High-CTR Title Option 4",
    "High-CTR Title Option 5"
  ],
  "postCaption": "Engaging ready-to-paste YouTube/Facebook caption with 5 relevant hashtags."
}
Rules:
- recommendedStyle must be one of: "mrbeast", "fbViral", "documentary", "goldVip", "neonShock".
- coverBigText MUST be ultra-short (2-4 words) so it looks massive on mobile screens.`
      : `أنت خبير عالمي في صناعة أغلفة وعناوين الفيديوهات الأعلى نقراً (CTR) على يوتيوب وفيسبوك (بمستوى أكبر القنوات العربية والعالمية).
حلّل لقطة الفيديو المرفقة${hint ? ` وملاحظة صاحب الفيديو: "${hint}"` : ""} للمنصة المستهدفة: ${platform || "يوتيوب 16:9"}.
اللهجة: ${dialect || "egyptian"}

أرجع JSON فقط بهذا الشكل الدقيق:
{
  "coverBadge": "وسم قصير جداً (مثلاً: حصري 2026 أو صدمة!)",
  "coverBigText": "عنوان الغلاف الضخم (2 إلى 4 كلمات قوية فقط)",
  "coverSubText": "سطر فضول قصير أسفل العنوان (4 إلى 7 كلمات)",
  "recommendedStyle": "mrbeast",
  "viralTitles": [
    "عنوان يوتيوب/فيسبوك ناري 1",
    "عنوان يوتيوب/فيسبوك ناري 2",
    "عنوان يوتيوب/فيسبوك ناري 3",
    "عنوان يوتيوب/فيسبوك ناري 4",
    "عنوان يوتيوب/فيسبوك ناري 5"
  ],
  "postCaption": "وصف جاهز للنشر على فيسبوك أو يوتيوب مع 5 هاشتاجات قوية."
}
القواعد:
- recommendedStyle يكون واحد من: "mrbeast", "fbViral", "documentary", "goldVip", "neonShock".
- coverBigText لازم يكون قصير جداً (2 إلى 4 كلمات فقط) عشان يظهر ضخم ويخطف العين على شاشة الموبايل.`;

    const parts: Array<string | { inlineData: { mimeType: string; data: string } }> = [];
    if (frameBase64) {
      parts.push({
        inlineData: {
          mimeType: mimeType || "image/jpeg",
          data: frameBase64,
        },
      });
    }
    parts.push(prompt);

    const res = await model.generateContent(parts);
    const raw = res.response
      .text()
      .trim()
      .replace(/^```json\s*/i, "")
      .replace(/```$/i, "")
      .trim();
    return NextResponse.json(JSON.parse(raw));
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Video cover AI failed" },
      { status: 500 }
    );
  }
}
