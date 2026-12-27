export const maxDuration = 60;
import { NextRequest, NextResponse } from "next/server";
import { getRotatingGeminiAI, pickGeminiApiKey } from "@/lib/geminiKeyPool";

export interface WeeklyReelItemV73 {
  day: string;
  title: string;
  hook: string;
  script: string;
  hashtags: string;
  pinnedComment: string;
}

function buildFallbackWeek(channelName: string, isEn: boolean): WeeklyReelItemV73[] {
  const ch = channelName || (isEn ? "Wamda Wai" : "ومضة وعي");
  if (isEn) {
    return [
      {
        day: "Day 1",
        title: "The 5-Minute Rule to Beat Procrastination ⚡",
        hook: "Procrastination is not laziness—it is fear of starting.",
        script: `Procrastination is not laziness, it is just your brain fearing a big task. Whenever you feel stuck, apply one simple rule: promise yourself you will work for only five minutes, and then you can stop. Once you break the starting wall, momentum takes over automatically. Small action beats a perfect plan. Follow ${ch} for daily clarity habits.`,
        hashtags: "#mindset #productivity #psychology #shorts",
        pinnedComment: "What task have you been delaying this week? Tell us below!",
      },
      {
        day: "Day 2",
        title: "The 3-Second Silence Trick in Any Argument 🤫",
        hook: "The strongest weapon in any argument is 3 seconds of silence.",
        script: `The strongest psychological weapon in any conversation is not talking more, it is three seconds of calm silence. When someone provokes you or exaggerates, pause for three full seconds and look calmly. The human brain hates awkward silence, so the other person immediately gets nervous and backs down. Stay calm and stay in control. Follow ${ch}.`,
        hashtags: "#psychology #communication #confidence #reels",
        pinnedComment: "Have you ever tried staying silent during an argument?",
      },
    ];
  }
  return [
    {
      day: "اليوم 1 (الأحد)",
      title: "قاعدة الـ 5 دقايق اللي بتقضي على التسويف فوراً ⚡",
      hook: "التسويف مش كسل، هو بس خوف عقلك من البداية.",
      script: `التسويف مش كسل، هو بس خوف عقلك من إن المهمة كبيرة وصعبة. لما تلاقي نفسك مأجل حاجة مهمة، طبّق قاعدة بسيطة جدًا: اتفق مع عقلك تشتغل خمس دقايق بس، وبعدها ليك الحرية توقف. أول ما تكسر حاجز البداية، عقلك بيهدى ويكمّل لوحده. البداية الصغيرة أقوى من ألف خطة مثالية. تابع ${ch} عشان كل يوم تاخد عادة تحمي بيها سلامك النفسي.`,
      hashtags: "#ومضة_وعي #تطوير_الذات #علم_النفس #ريلز #شورتس",
      pinnedComment: "إيه أكتر مهمة مأجلها من أول الأسبوع؟ اكتبها وهنبدأ فيها النهاردة 👇",
    },
    {
      day: "اليوم 2 (الإثنين)",
      title: "فخ المقارنة اللي بيسرق فرحتك كل يوم! 🧠",
      hook: "المقارنة بغيرك مش بتحفزك، هي بتسرق سلامك.",
      script: `المقارنة بغيرك مش بتحفزك، هي بس بتسرق فرحتك باللي في إيدك وبتخليك تحس إنك دايمًا متأخر. لما تلاقي نفسك بتقارن حياتك بناس على السوشيال ميديا، طبّق قاعدة بسيطة جدًا: اقفل الموبايل فورًا، واكتب تلات حاجات إنت النهاردة أحسن فيهم من نفسك من سنة فاتت. السباق الحقيقي مع نسختك القديمة مش مع غيرك. تابع ${ch} عشان كل يوم تاخد عادة تحمي بيها سلامك النفسي.`,
      hashtags: "#ومضة_وعي #سلام_نفسي #وعي #ريلز #شورتس",
      pinnedComment: "إيه أكتر حاجة اتطورت فيها عن نفسك من سنة فاتت؟ 👇✨",
    },
  ];
}

export async function POST(req: NextRequest) {
  let channelName = "ومضة وعي";
  let isEn = false;

  try {
    const body = await req.json();
    const niche = String(body.niche || "السلام النفسي وعلم النفس وتطوير الذات").trim();
    channelName = String(body.channelName || "ومضة وعي").trim();
    const dialect = String(body.dialect || "egyptian");
    isEn = body.adLang === "en";

    const apiKey = pickGeminiApiKey();
    if (!apiKey) {
      return NextResponse.json({ items: buildFallbackWeek(channelName, isEn) });
    }

    const genAI = getRotatingGeminiAI();
    const model = genAI.getGenerativeModel({
      model: "gemini-3.5-flash-lite",
      generationConfig: { responseMimeType: "application/json" },
    });

    const prompt = isEn
      ? `You are a Viral Short-Form Content Strategist.
Create a complete 7-Day Viral Reels / YouTube Shorts batch for:
Channel: ${channelName}
Niche: ${niche}

Return ONLY valid JSON:
{
  "items": [
    {
      "day": "Day 1 (Sunday)",
      "title": "High-CTR viral title with 1-2 emojis",
      "hook": "First 2-second punchy hook",
      "script": "55-65 word pure spoken script ready for voiceover (NO emojis, NO brackets, NO stage directions), ending with a CTA to follow ${channelName}.",
      "hashtags": "#tag1 #tag2 #tag3 #shorts #reels",
      "pinnedComment": "Engaging question for comments"
    }
  ]
}
Generate exactly 7 distinct, non-repeating daily items.`
      : `أنت خبير محتوى فيرال لقنوات يوتيوب شورتس وفيسبوك ريلز.
أنشئ خطة أسبوع كامل (7 أيام متتالية بدون أي تكرار) لقناة:
اسم القناة: ${channelName}
المجال: ${niche}
اللهجة: ${dialect === "egyptian" ? "عامية مصرية ذكية وسلسة" : dialect}

أرجع JSON فقط بهذا الشكل الدقيق:
{
  "items": [
    {
      "day": "اليوم 1 (الأحد)",
      "title": "عنوان فيرال جذاب مع إيموجي واحد أو اتنين",
      "hook": "جملة الهوك في أول ثانيتين",
      "script": "سكريبت صوتي صافي من 55 إلى 65 كلمة فقط (مدة 25 ثانية)، بدون أي إيموجي أو أقواس أو رموز، بأسلوب: حقيقة صادمة مباشرة + قاعدة عملية بسيطة تتطبق فوراً + جملة ذهبية + خاتمة دعوة لمتابعة ${channelName}.",
      "hashtags": "#هاشتاج1 #هاشتاج2 #هاشتاج3 #ريلز #شورتس",
      "pinnedComment": "سؤال ذكي يشجع الناس تكتب تعليقات"
    }
  ]
}
أنشئ 7 أيام بالظبط (الأحد إلى السبت) بأفكار قوية ومختلفة تماماً.`;

    const res = await model.generateContent(prompt);
    const raw = res.response
      .text()
      .trim()
      .replace(/^```json\s*/i, "")
      .replace(/```$/i, "")
      .trim();
    const parsed = JSON.parse(raw);
    const items = Array.isArray(parsed.items) && parsed.items.length > 0 ? parsed.items : buildFallbackWeek(channelName, isEn);
    return NextResponse.json({ items });
  } catch {
    return NextResponse.json({ items: buildFallbackWeek(channelName, isEn) });
  }
}
