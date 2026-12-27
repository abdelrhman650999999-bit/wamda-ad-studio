export const maxDuration = 60;
import { NextRequest, NextResponse } from "next/server";
import { getRotatingGeminiAI, pickGeminiApiKey } from "@/lib/geminiKeyPool";

export async function POST(req: NextRequest) {
  try {
    const apiKey = pickGeminiApiKey();
    if (!apiKey) {
      return NextResponse.json({ error: "GEMINI_API_KEY missing" }, { status: 500 });
    }
    const { productName, offer, platform, dialect, adLang } = await req.json();
    const isEn = adLang === "en";
    const genAI = getRotatingGeminiAI();
    const model = genAI.getGenerativeModel({
      model: "gemini-3.5-flash-lite",
      generationConfig: { responseMimeType: "application/json" },
    });

    const prompt = isEn
      ? `You are a Chief Marketing Officer & Performance Media Buyer.
Build a complete 360-degree Product Launch War-Room Kit for:
Product: ${productName}
Offer: ${offer || "Special launch offer"}
Primary Platform: ${platform || "TikTok"}

Return ONLY valid JSON:
{
  "audience": {
    "ageAndProfile": "Exact ideal buyer demographic & mindset",
    "topPainPoints": ["Pain 1", "Pain 2", "Pain 3"],
    "bestPostingTimes": "Exact high-conversion posting hours"
  },
  "mediaBuying": {
    "dailyBudgetPlan": "Smart starter daily budget split for testing",
    "targetingInterests": ["Interest 1", "Interest 2", "Interest 3", "Interest 4"],
    "killOrScaleRule": "Exact rule for when to kill a losing ad vs scale a winner"
  },
  "landingPage": {
    "headline": "High-converting above-the-fold headline",
    "subheadline": "Compelling 1-sentence value promise",
    "bullets": ["Benefit 1", "Benefit 2", "Benefit 3"],
    "guaranteeBadge": "Zero-risk guarantee badge text"
  },
  "dmCloser": [
    { "step": "1. Instant Greeting", "message": "Ready-to-send reply when a customer comments or DMs" },
    { "step": "2. Handle Price Objection", "message": "Persuasive reply when they say it's expensive" },
    { "step": "3. Close & Payment", "message": "Friendly urgent close with payment instructions" }
  ]
}`
      : `أنت مدير تسويق تنفيذي وخبير Media Buying لإطلاق المنتجات الرقمية والتجارية بأعلى عائد استثمار.
جهّز "حزمة إطلاق الحملة الكاملة 360°" للمنتج التالي:
المنتج: ${productName}
العرض: ${offer || "عرض إطلاق خاص"}
المنصة الأساسية: ${platform || "TikTok"}
اللهجة: ${dialect || "egyptian"}

أرجع JSON فقط بهذا الشكل الدقيق:
{
  "audience": {
    "ageAndProfile": "السن والفئة المستهدفة المثالية بدقة",
    "topPainPoints": ["ألم/مشكلة 1", "ألم/مشكلة 2", "ألم/مشكلة 3"],
    "bestPostingTimes": "أفضل أوقات النشر والإعلانات في مصر والخليج"
  },
  "mediaBuying": {
    "dailyBudgetPlan": "خطة توزيع الميزانية اليومية الذكية للاختبار",
    "targetingInterests": ["اهتمام 1", "اهتمام 2", "اهتمام 3", "اهتمام 4"],
    "killOrScaleRule": "القاعدة الذهبية: إمتى توقف الإعلان الخسران وإمتى تضاعف الميزانية للرابح"
  },
  "landingPage": {
    "headline": "عنوان رئيسي خاطف لصفحة البيع",
    "subheadline": "جملة فرعية تشرح القيمة في ثانية",
    "bullets": ["ميزة 1 مقنعة", "ميزة 2 مقنعة", "ميزة 3 مقنعة"],
    "guaranteeBadge": "نص شارة الضمان اللي تطمّن المشتري"
  },
  "dmCloser": [
    { "step": "1. الرد الفوري على الرسالة", "message": "رسالة واتساب/خاص جاهزة أول ما العميل يسأل" },
    { "step": "2. الرد على اعتراض السعر", "message": "رد ذكي يقنع العميل بالقيمة بدون خصم عشوائي" },
    { "step": "3. إغلاق البيعة والدفع", "message": "رسالة تقفيل البيعة واستلام التحويل بسلاسة" }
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
      { error: err instanceof Error ? err.message : "Launch kit failed" },
      { status: 500 }
    );
  }
}
