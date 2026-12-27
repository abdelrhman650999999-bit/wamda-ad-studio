export const maxDuration = 60;
import { NextRequest, NextResponse } from "next/server";
import { getRotatingGeminiAI, pickGeminiApiKey } from "@/lib/geminiKeyPool";

export async function POST(req: NextRequest) {
  try {
    const apiKey = pickGeminiApiKey();
    if (!apiKey) {
      return NextResponse.json({ error: "GEMINI_API_KEY missing" }, { status: 500 });
    }
    const { chunks, adLang, boardStyle } = await req.json();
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

    const numbered = safeChunks.map((txt, idx) => `Scene ${idx + 1}: ${txt}`).join("\n\n");

    const prompt = isEn
      ? `You are a master YouTube Whiteboard Animation Director (VideoScribe / Doodly / RSA Animate style).
Convert these ${safeChunks.length} sequential script segments into a lively, crystal-clear Whiteboard Sketch storyboard.
Board Style: ${boardStyle || "whiteboard"}

Script Segments:
${numbered}

Return ONLY valid JSON:
{
  "scenes": [
    {
      "doodle": "lightbulb",
      "title": "Short Marker Headline (3-5 words)",
      "points": ["Short sketch note 1", "Short sketch note 2", "Short sketch note 3"],
      "callout": "Key Sticky Note (2-4 words)",
      "mood": "idea"
    }
  ]
}
Rules:
- Return EXACTLY ${safeChunks.length} items in "scenes" in the same order.
- Choose the most relevant hand-drawn "doodle" from ONLY: "car", "roadPath", "smartphone", "laptop", "personWorking", "personRunning", "peopleTalking", "teacherBoard", "wrenchGear", "pencilRuler", "camera", "robotAi", "headphones", "microscope", "magnet", "airplane", "ship", "house", "moneyBag", "globe", "heartHealth", "scales", "shield", "lightbulb", "clock", "rocket", "brain", "trophy", "personThinking", "personSuccess", "chartUp", "book", "target". Rotate doodles so consecutive scenes feel fresh.
- Choose "mood" from: "idea", "warning", "success", "focus".
- Keep "title", "points", and "callout" super concise and punchy for a clean whiteboard.`
      : `أنت مخرج محترف لفيديوهات الأنيميشن بورد (السبورة البيضاء والرسم باليد بأسلوب VideoScribe وملخصات الكتب وتطوير الذات على يوتيوب).
حوّل الفقرات الـ ${safeChunks.length} التالية من اسكربت المستخدم إلى مشاهد سبورة مرسومة باليد جذابة وواضحة جداً.
نوع السبورة: ${boardStyle || "whiteboard"}

فقرات الاسكربت:
${numbered}

أرجع JSON فقط بهذا الشكل الدقيق:
{
  "scenes": [
    {
      "doodle": "lightbulb",
      "title": "عنوان مختصر بقلم الماركر (3 إلى 5 كلمات)",
      "points": ["نقطة مختصرة 1", "نقطة مختصرة 2", "نقطة مختصرة 3"],
      "callout": "ملحوظة ذهبية قصيرة (2 إلى 4 كلمات)",
      "mood": "idea"
    }
  ]
}
القواعد:
- أرجع ${safeChunks.length} مشاهد بالضبط داخل "scenes" بنفس الترتيب.
- اختر أنسب رسمة يدوية في "doodle" من هذه القائمة فقط: "car", "roadPath", "smartphone", "laptop", "personWorking", "personRunning", "peopleTalking", "teacherBoard", "wrenchGear", "pencilRuler", "camera", "robotAi", "headphones", "microscope", "magnet", "airplane", "ship", "house", "moneyBag", "globe", "heartHealth", "scales", "shield", "lightbulb", "clock", "rocket", "brain", "trophy", "personThinking", "personSuccess", "chartUp", "book", "target" مع التنويع بين المشاهد.
- اختر "mood" من: "idea", "warning", "success", "focus".
- اكتب النصوص باللغة العربية الواضحة المختصرة لتكون مريحة للعين على السبورة.`;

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
      { error: err instanceof Error ? err.message : "Whiteboard script failed" },
      { status: 500 }
    );
  }
}
