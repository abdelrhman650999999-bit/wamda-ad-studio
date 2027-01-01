export const maxDuration = 45;
import { NextRequest, NextResponse } from "next/server";
import { getRotatingGeminiAI, pickGeminiApiKey } from "@/lib/geminiKeyPool";

export async function POST(req: NextRequest) {
  try {
    const apiKey = pickGeminiApiKey();
    if (!apiKey) return NextResponse.json({ error: "GEMINI_API_KEY missing" }, { status: 500 });
    const { productName, offer, dialect, adLang } = await req.json();
    const isEn = adLang === "en";
    const genAI = getRotatingGeminiAI();
    const model = genAI.getGenerativeModel({
      model: "gemini-3.5-flash-lite",
      generationConfig: { responseMimeType: "application/json" },
    });
    const prompt = isEn
      ? `Generate 4 high-converting pinned comments and 3 smart replies to skeptical comments for TikTok/Reels/FB ads:
Product: ${productName}
Offer: ${offer || "Special offer"}
Return ONLY valid JSON:
{
  "pinned": ["...", "...", "...", "..."],
  "replies": [
    { "comment": "Is this real?", "reply": "..." },
    { "comment": "Too expensive!", "reply": "..." },
    { "comment": "How do I get it?", "reply": "..." }
  ]
}`
      : `اكتب 4 تعليقات مثبتة (Pinned Comments) ترفع التفاعل والمبيعات + 3 ردود ذكية على تعليقات المتشككين لإعلانات تيك توك وريلز وفيسبوك:
المنتج: ${productName}
العرض: ${offer || "عرض خاص"}
اللهجة: ${dialect || "egyptian"}
أرجع JSON فقط بهذا الشكل:
{
  "pinned": ["...", "...", "...", "..."],
  "replies": [
    { "comment": "هل ده حقيقي فعلاً؟", "reply": "..." },
    { "comment": "السعر غالي!", "reply": "..." },
    { "comment": "أحمله أو أطلبه إزاي؟", "reply": "..." }
  ]
}`;
    const res = await model.generateContent(prompt);
    const raw = res.response.text().trim().replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
    return NextResponse.json(JSON.parse(raw));
  } catch (err: unknown) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Failed" }, { status: 500 });
  }
}
