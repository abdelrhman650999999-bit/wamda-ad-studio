export const maxDuration = 60;
import { NextRequest, NextResponse } from "next/server";
import { getRotatingGeminiAI, pickGeminiApiKey } from "@/lib/geminiKeyPool";

export async function POST(req: NextRequest) {
  try {
    const apiKey = pickGeminiApiKey();
    if (!apiKey) {
      return NextResponse.json({ error: "GEMINI_API_KEY missing" }, { status: 500 });
    }
    const { topic, offer, dialect, adLang, goal } = await req.json();
    const isEn = adLang === "en";
    const genAI = getRotatingGeminiAI();
    const model = genAI.getGenerativeModel({
      model: "gemini-3.5-flash-lite",
      generationConfig: { responseMimeType: "application/json" },
    });

    const prompt = isEn
      ? `You are an Apple Keynote & After Effects Senior Motion Graphics Director.
Design a sleek, high-impact 5-scene kinetic motion graphics video script for:
Topic / Brand: ${topic || "Premium Digital Product"}
Offer / CTA: ${offer || "Limited Time Launch Offer"}
Goal: ${goal || "High-converting social media explainer & ad"}

Return ONLY valid JSON with this exact schema:
{
  "recommendedTheme": "apple",
  "recommendedAnim": "slam",
  "scenes": [
    {
      "icon": "⚡",
      "tag": "THE HOOK",
      "headline": "3-5 bold words max",
      "subtext": "Short punchy supporting subtitle (6-9 words)",
      "statValue": "10X",
      "statLabel": "Faster Results",
      "chartValues": [28, 46, 72, 96],
      "voiceLine": "Natural spoken line for narrator (9-13 words, no emojis)",
      "duration": 3.5
    }
  ]
}
Rules:
- Exactly 5 scenes: 1) Scroll-Stopper Hook, 2) Core Problem / Pain, 3) Smart Solution Reveal, 4) Proof & Metrics, 5) Urgent Offer CTA.
- recommendedTheme must be one of: "apple", "cyber", "gold", "corporate", "viral", "pearl".
- recommendedAnim must be one of: "slam", "elastic", "flip", "counter", "shutter".
- chartValues must have 4 integers between 20 and 100.`
      : `أنت مخرج موشن جرافيك عالمي بمستوى Apple Keynote و After Effects متخصص في فيديوهات الإعلانات والإنفوجرافيك المتحرك الأعلى مبيعاً.
صمّم سيناريو موشن جرافيك قوي جداً من 5 مشاهد متتالية لـ:
الموضوع / البراند: ${topic || "منتج رقمي احترافي"}
العرض / الدعوة لاتخاذ إجراء: ${offer || "عرض خاص لفترة محدودة"}
الهدف: ${goal || "إعلان موشن جرافيك خاطف للأنظار على تيك توك وريلز"}
اللهجة المطلوبة للمذيع والنصوص: ${dialect || "egyptian"}

أرجع JSON فقط بهذا الشكل الدقيق (بدون أي نص خارج JSON):
{
  "recommendedTheme": "apple",
  "recommendedAnim": "slam",
  "scenes": [
    {
      "icon": "⚡",
      "tag": "خطف الانتباه",
      "headline": "عنوان خاطف 3 إلى 5 كلمات فقط",
      "subtext": "سطر توضيحي قصير وجذاب (6 إلى 9 كلمات)",
      "statValue": "10X",
      "statLabel": "سرعة مضاعفة",
      "chartValues": [30, 52, 76, 98],
      "voiceLine": "جملة المذيع المنطوقة بشكل طبيعي ومقنع (9 إلى 13 كلمة بدون إيموجي)",
      "duration": 3.5
    }
  ]
}
القواعد:
- أنشئ 5 مشاهد بالضبط: 1) خطف الانتباه (Hook)، 2) المشكلة الحقيقية، 3) الحل الذكي والميزة الكبرى، 4) الإثبات بالأرقام والنتائج، 5) العرض النهائي والدعوة الفورية (CTA).
- recommendedTheme يكون واحد من: "apple" أو "cyber" أو "gold" أو "corporate" أو "viral" أو "pearl".
- recommendedAnim يكون واحد من: "slam" أو "elastic" أو "flip" أو "counter" أو "shutter".
- chartValues مصفوفة من 4 أرقام صحيحة بين 20 و 100.`;

    const res = await model.generateContent(prompt);
    const raw = res.response
      .text()
      .trim()
      .replace(/^```json\s*/i, "")
      .replace(/```$/i, "")
      .trim();
    const parsed = JSON.parse(raw);
    return NextResponse.json(parsed);
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Motion script generation failed" },
      { status: 500 }
    );
  }
}
