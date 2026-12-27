export const maxDuration = 60;
import { NextRequest, NextResponse } from "next/server";
import { getRotatingGeminiAI, pickGeminiApiKey } from "@/lib/geminiKeyPool";

export async function POST(req: NextRequest) {
  try {
    const apiKey = pickGeminiApiKey();
    if (!apiKey) {
      return NextResponse.json({ error: "GEMINI_API_KEY missing" }, { status: 500 });
    }
    const { chunks, adLang, channelStyle } = await req.json();
    if (!Array.isArray(chunks) || chunks.length === 0) {
      return NextResponse.json({ error: "No script chunks provided" }, { status: 400 });
    }
    const isEn = adLang === "en";
    const safeChunks: string[] = chunks.slice(0, 12).map((c: unknown) => String(c || "").trim());

    const genAI = getRotatingGeminiAI();
    const model = genAI.getGenerativeModel({
      model: "gemini-3.5-flash-lite",
      generationConfig: { responseMimeType: "application/json" },
    });

    const numberedInput = safeChunks
      .map((txt, idx) => `Scene ${idx + 1}: ${txt}`)
      .join("\n\n");

    const prompt = isEn
      ? `You are an elite YouTube Motion Graphics Art Director (Kurzgesagt, Vox, Apple Keynote style).
I will give you ${safeChunks.length} sequential narration segments from a user's YouTube script.
Design a visually diverse, high-retention Motion Graphics visual storyboard WITH animated character direction and real photo search keywords for EVERY segment.
Channel Style: ${channelStyle || "kurzgesagt"}

Input Script Segments:
${numberedInput}

Return ONLY valid JSON:
{
  "scenes": [
    {
      "layout": "heroStat",
      "icon": "🚀",
      "kicker": "SHORT TAG (2-3 WORDS)",
      "headline": "Punchy visual headline (3-6 words)",
      "bullets": ["Point 1 (4-8 words)", "Point 2 (4-8 words)", "Point 3 (4-8 words)"],
      "statValue": "85%",
      "statLabel": "Short metric label",
      "chartValues": [28, 52, 76, 98],
      "compareLeft": "Old Way / Myth",
      "compareRight": "New Way / Fact",
      "character": "presenter",
      "characterPose": "explaining",
      "imageQuery": "person working laptop desk clock"
    }
  ]
}
Rules:
- Return EXACTLY ${safeChunks.length} items in "scenes" in the exact same order.
- Rotate "layout" across consecutive scenes so the video looks dynamic! Allowed layouts: "heroStat", "barChart", "processFlow", "splitCompare", "quoteSpotlight", "bulletReveal".
- Choose the best animated "character" from: "presenter", "business", "femaleHost", "student", "duo".
- Choose the best "characterPose" matching the emotion of the segment: "explaining", "pointing", "happy", "thinking", "stressed".
- Provide a clean 2-4 word English "imageQuery" describing a real photo relevant to that segment (e.g., "stressed man office clock", "woman reading book morning", "business meeting success").`
      : `أنت مخرج موشن جرافيك عالمي متخصص في قنوات يوتيوب الموشن جرافيك الكبرى (بمستوى Kurzgesagt و Vox و Apple Keynote).
سأعطيك ${safeChunks.length} فقرات متتالية من اسكربت يوتيوب حقيقي كتبه المستخدم.
صمّم لكل فقرة مشهداً بصرياً احترافياً ومتنوعاً للغاية مع اختيار الشخصية المتحركة المناسبة وتعابيرها وكلمة بحث إنجليزية لصورة واقعية مناسبة للمشهد.
ستايل القناة: ${channelStyle || "kurzgesagt"}

فقرات الاسكربت:
${numberedInput}

أرجع JSON فقط بهذا الشكل الدقيق:
{
  "scenes": [
    {
      "layout": "heroStat",
      "icon": "🚀",
      "kicker": "وسم قصير (كلمتين)",
      "headline": "عنوان بصري خاطف (3 إلى 6 كلمات)",
      "bullets": ["نقطة بصرية 1 (4-8 كلمات)", "نقطة بصرية 2 (4-8 كلمات)", "نقطة بصرية 3 (4-8 كلمات)"],
      "statValue": "85%",
      "statLabel": "وصف قصير للرقم",
      "chartValues": [30, 54, 78, 96],
      "compareLeft": "الطريقة القديمة / الخطأ",
      "compareRight": "الطريقة الصحيحة / الحل",
      "character": "presenter",
      "characterPose": "explaining",
      "imageQuery": "person working laptop clock"
    }
  ]
}
القواعد:
- أرجع ${safeChunks.length} عناصر بالضبط داخل "scenes" بنفس الترتيب.
- نوّع قيمة "layout" بين المشاهد المتتالية! القيم المسموحة فقط: "heroStat", "barChart", "processFlow", "splitCompare", "quoteSpotlight", "bulletReveal".
- اختر الشخصية المتحركة الأنسب في "character" من: "presenter", "business", "femaleHost", "student", "duo".
- اختر تعبير وحركة الشخصية في "characterPose" حسب معنى الفقرة من: "explaining", "pointing", "happy", "thinking", "stressed".
- اكتب في "imageQuery" من 2 إلى 4 كلمات إنجليزية واضحة تصف صورة حقيقية معبرة عن الفقرة (مثل: "person checking clock stress" أو "confident man notebook desk").
- اكتب النصوص البصرية بالعربية الواضحة المختصرة المناسبة لشاشة يوتيوب.`;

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
      { error: err instanceof Error ? err.message : "Script-to-motion failed" },
      { status: 500 }
    );
  }
}
