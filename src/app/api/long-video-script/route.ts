export const maxDuration = 60;
import { NextRequest, NextResponse } from "next/server";
import { getRotatingGeminiAI, pickGeminiApiKey } from "@/lib/geminiKeyPool";

export async function POST(req: NextRequest) {
  try {
    const apiKey = pickGeminiApiKey();
    if (!apiKey) {
      return NextResponse.json({ error: "GEMINI_API_KEY missing" }, { status: 500 });
    }
    const { topic, targetMinutes, style, dialect, adLang } = await req.json();
    const isEn = adLang === "en";
    const mins = Math.max(1, Math.min(10, Number(targetMinutes) || 3));
    const chapterCount = mins <= 1 ? 5 : mins <= 3 ? 7 : mins <= 5 ? 9 : 12;
    const wordsPerChapter = mins <= 1 ? "25-35" : mins <= 3 ? "40-55" : "55-75";

    const genAI = getRotatingGeminiAI();
    const model = genAI.getGenerativeModel({
      model: "gemini-3.5-flash-lite",
      generationConfig: { responseMimeType: "application/json" },
    });

    const prompt = isEn
      ? `You are an elite YouTube Documentary Producer & Long-Form Scriptwriter.
Create a complete, binge-worthy ${mins}-minute long-form video blueprint with EXACTLY ${chapterCount} chapters for:
Topic: ${topic || "The Future of AI Entrepreneurship"}
Genre / Style: ${style || "documentary"}

Return ONLY valid JSON matching this exact schema:
{
  "videoTitle": "High-CTR YouTube video title",
  "youtubeDescription": "Engaging 3-line YouTube SEO description",
  "seoTags": ["tag1", "tag2", "tag3", "tag4", "tag5", "tag6"],
  "recommendedTheme": "cinemaDoc",
  "chapters": [
    {
      "chapterNum": 1,
      "chapterTitle": "Punchy Chapter Heading (3-6 words)",
      "icon": "🎬",
      "statHighlight": "2026",
      "statLabel": "Short metric label",
      "keyPoints": [
        "Crisp on-screen takeaway 1 (5-9 words)",
        "Crisp on-screen takeaway 2 (5-9 words)",
        "Crisp on-screen takeaway 3 (5-9 words)"
      ],
      "narration": "Rich, natural spoken documentary narration (${wordsPerChapter} words, smooth sentences, NO emojis, NO labels)."
    }
  ]
}
Rules:
- Exactly ${chapterCount} chapters: Chapter 1 is a gripping Hook & Intro, middle chapters dive deep with facts/stories/steps, final chapter is a powerful conclusion & Subscribe/CTA.
- recommendedTheme must be one of: "cinemaDoc", "youtubePro", "goldHistory", "techFuture", "cleanCourse".`
      : `أنت منتج أفلام وثائقية وكاتب سكريبتات يوتيوب طويلة محترف بمستوى أعلى قنوات الدحيح والوثائقيات العالمية.
اصنع خطة وسكريبت فيديو طويل متكامل مدته التقريبية ${mins} دقائق ومقسّم إلى ${chapterCount} فصول بالضبط عن:
الموضوع: ${topic || "كيف تبني مشروعك الرقمي بالذكاء الاصطناعي"}
نوع الفيديو: ${style || "documentary"}
اللهجة المطلوبة للمذيع والنصوص: ${dialect || "egyptian"}

أرجع JSON فقط بهذا الشكل الدقيق (بدون أي نص خارج JSON):
{
  "videoTitle": "عنوان يوتيوب ناري يحقق أعلى نسبة نقر CTR",
  "youtubeDescription": "وصف يوتيوب احترافي جذاب من 3 سطور متوافق مع الـ SEO",
  "seoTags": ["كلمة1", "كلمة2", "كلمة3", "كلمة4", "كلمة5", "كلمة6"],
  "recommendedTheme": "cinemaDoc",
  "chapters": [
    {
      "chapterNum": 1,
      "chapterTitle": "عنوان الفصل الجذاب (3 إلى 6 كلمات)",
      "icon": "🎬",
      "statHighlight": "2026",
      "statLabel": "وصف قصير للرقم أو الحقيقة",
      "keyPoints": [
        "نقطة مختصرة تظهر على الشاشة 1 (5 إلى 9 كلمات)",
        "نقطة مختصرة تظهر على الشاشة 2 (5 إلى 9 كلمات)",
        "نقطة مختصرة تظهر على الشاشة 3 (5 إلى 9 كلمات)"
      ],
      "narration": "فقرة تعليق صوتي بشري طبيعي ومشوّق جداً (${wordsPerChapter} كلمة، جمل مترابطة بدون إيموجي أو عناوين)."
    }
  ]
}
القواعد:
- أنشئ ${chapterCount} فصول بالضبط: الفصل الأول مقدمة خاطفة (Hook)، الفصول الوسطى شرح عميق وقصص وأرقام، والفصل الأخير خلاصة قوية ودعوة للاشتراك أو التطبيق.
- recommendedTheme يكون واحد من: "cinemaDoc", "youtubePro", "goldHistory", "techFuture", "cleanCourse".`;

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
      { error: err instanceof Error ? err.message : "Long-form script failed" },
      { status: 500 }
    );
  }
}
