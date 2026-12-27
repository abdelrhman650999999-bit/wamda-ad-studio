export const maxDuration = 60;
import { NextRequest, NextResponse } from "next/server";
import { getRotatingGeminiAI, pickGeminiApiKey } from "@/lib/geminiKeyPool";

type V74Mode = "carousel" | "thumbnail" | "hook_doctor" | "repurpose" | "quote_card";

function extractJsonText(raw: string): string {
  const cleaned = String(raw || "")
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start !== -1 && end > start) {
    return cleaned.slice(start, end + 1);
  }
  return cleaned;
}

function buildFallback(mode: V74Mode, topic: string, channelHandle: string, isEn: boolean) {
  const ch = channelHandle || "@WamdaWai";
  const t = topic || (isEn ? "Mental Clarity & Focus" : "الهدوء النفسي والتركيز");

  if (mode === "carousel") {
    return {
      slides: isEn
        ? [
            { badge: "COVER", headline: t, body: "5 practical rules you can apply today without overthinking.", icon: "⚡" },
            { badge: "RULE 01", headline: "Start Before You Feel Ready", body: "Action creates clarity. Waiting for motivation only feeds hesitation.", icon: "🚀" },
            { badge: "RULE 02", headline: "Protect Your First Hour", body: "Avoid scrolling right after waking up so your mind stays calm and sharp.", icon: "🛡️" },
            { badge: "RULE 03", headline: "One Priority at a Time", body: "Finishing one real task beats starting five and leaving them open.", icon: "🎯" },
            { badge: "RULE 04", headline: "Mute Unnecessary Noise", body: "Peace grows the moment you stop explaining yourself to everyone.", icon: "🌿" },
            { badge: "SAVE THIS", headline: "Small Habits Win Daily", body: "Save this post and follow " + ch + " for daily practical awareness.", icon: "🔖" },
          ]
        : [
            { badge: "الغلاف", headline: t, body: "5 قواعد عملية بسيطة تغيّر يومك وتركيزك من النهاردة.", icon: "⚡" },
            { badge: "قاعدة 01", headline: "ابدأ قبل ما تحس إنك جاهز", body: "الفعل الصغير بيصنع الحماس، أما انتظار المثالية بيزود التسويف.", icon: "🚀" },
            { badge: "قاعدة 02", headline: "احمي أول ساعة في يومك", body: "ابعد عن التصفح العشوائي أول ما تصحى عشان عقلك يفضل صافي.", icon: "🛡️" },
            { badge: "قاعدة 03", headline: "مهمة واحدة بتركيز كامل", body: "إنجاز خطوة واحدة حقيقية أقوى من فتح 5 حاجات بدون نهاية.", icon: "🎯" },
            { badge: "قاعدة 04", headline: "قلّل التبرير والضغط", body: "سلامك النفسي بيزيد أول ما تبطّل تشرح نفسك لكل الناس.", icon: "🌿" },
            { badge: "احفظ البوست", headline: "العادة الصغيرة بتكسب", body: "احفظ الكاروسيل ده وتابع " + ch + " عشان كل يوم تاخد عادة عملية.", icon: "🔖" },
          ],
      caption: isEn
        ? `${t} — Save this carousel for later! Follow ${ch} #mindset #growth #carousel`
        : `${t} — احفظ الكاروسيل ده وارجعله وقت ما تحتاجه ✨ تابع ${ch} #ومضة_وعي #تطوير_الذات #وعي`,
    };
  }

  if (mode === "thumbnail") {
    return {
      options: isEn
        ? [
            { title: "STOP OVERTHINKING NOW", badge: "5-MIN RULE", icon: "🧠" },
            { title: "THE HIDDEN FOCUS TRAP", badge: "MUST WATCH", icon: "⚡" },
            { title: "CALM YOUR MIND FAST", badge: "DAILY HABIT", icon: "🛡️" },
          ]
        : [
            { title: "وقّف التفكير الزايد فوراً", badge: "قاعدة 5 دقايق", icon: "🧠" },
            { title: "الفخ اللي بيسرق تركيزك", badge: "لازم تعرفه", icon: "⚡" },
            { title: "ازاي تهدّي عقلك في ثواني", badge: "عادة يومية", icon: "🛡️" },
          ],
      ctrTip: isEn
        ? "Keep cover text under 4 bold words with strong contrast against the background."
        : "خلي عنوان الغلاف من 3 إلى 4 كلمات ضخمة بتباين عالي عشان يتقرأ في أقل من ثانية على الموبايل.",
    };
  }

  if (mode === "hook_doctor") {
    return {
      score: 76,
      verdict: isEn
        ? "Good core idea, but the opening can be sharper to stop the scroll in under 2 seconds."
        : "الفكرة الأساسية ممتازة، لكن أول جملتين محتاجين صدمة مباشرة أكتر عشان توقف المشاهد في أول ثانيتين.",
      boringLines: isEn
        ? ["Slow intro before revealing the real problem."]
        : ["مقدمة تقليدية قبل الدخول مباشرة في المشكلة أو الحقيقة."],
      strongerHooks: isEn
        ? [
            "Most people lose half their day to this silent habit without noticing.",
            "Stop trying harder—change this one 30-second rule instead.",
            "If your mind feels exhausted every night, watch the next 20 seconds.",
          ]
        : [
            "أكتر عادة صامتة بتسرق طاقتك كل يوم وإنت مش واخد بالك.",
            "المشكلة مش إنك كسلان، المشكلة في الخدعة اللي عقلك بيعملها فيك كل صبح.",
            "لو بتحس إن دماغك شغالة طول الليل، جرب القاعدة دي النهاردة بس.",
          ],
      rewrittenScript: isEn
        ? `Most people lose their calm because they try to fix everything at once. Apply this simple rule today: write down just one priority, set a 5-minute timer, and ignore the rest until it is done. Clarity beats speed every time. Follow ${ch} for daily habits.`
        : `أكتر سبب بيسرق هدوءك مش ضغط الشغل، لكن إنك بتحاول تحل كل حاجة في دماغك مرة واحدة. طبّق قاعدة بسيطة النهاردة: اكتب أهم خطوة واحدة بس في ورقة، واشتغل عليها خمس دقايق بدون تشتيت. الوضوح البسيط أقوى من ألف خطة معقدة. تابع ${ch} عشان كل يوم تاخد عادة تحمي بيها سلامك النفسي.`,
    };
  }

  if (mode === "repurpose") {
    return {
      reels: isEn
        ? [
            {
              title: "Angle 1: The Hidden Mistake ⚡",
              hook: "Here is the real reason most people stay stuck.",
              script: `Here is the real reason most people stay stuck with ${t}. They wait for the perfect moment instead of taking one tiny step today. Cut the task in half and start for five minutes right now. Momentum always follows action. Follow ${ch}.`,
            },
            {
              title: "Angle 2: The 30-Second Reset 🧠",
              hook: "Try this 30-second reset whenever you feel overwhelmed.",
              script: `Try this 30-second reset whenever ${t} feels overwhelming. Pause, breathe slowly, and ask yourself what is the single next step in front of me right now. Focusing on one step calms your nervous system immediately. Follow ${ch}.`,
            },
            {
              title: "Angle 3: The Golden Rule ✨",
              hook: "One rule that makes everything noticeably easier.",
              script: `One rule about ${t} makes everything easier: protect your energy before you spend it. Say no to one distraction today and watch your focus double before sunset. Follow ${ch}.`,
            },
          ]
        : [
            {
              title: "زاوية 1: الغلطة اللي الكل بيقع فيها ⚡",
              hook: "السبب الحقيقي إنك بتحس بالتشتت مش قلة الوقت.",
              script: `السبب الحقيقي إنك بتتعطل في ${t} مش قلة الوقت، لكن إنك مستني اللحظة المثالية. طبّق قاعدة بسيطة النهاردة: قسّم الخطوة لنصين وابدأ بخمس دقايق بس دلوقتي. أول خطوة صغيرة بتكسر كل الخوف. تابع ${ch} عشان كل يوم تاخد عادة تحمي بيها سلامك النفسي.`,
            },
            {
              title: "زاوية 2: قاعدة الـ 30 ثانية للهدوء 🧠",
              hook: "جرب الحركة دي في 30 ثانية أول ما تحس بضغط.",
              script: `أول ما تحس إن ${t} عامل عليك ضغط، وقّف كل حاجة تلاتين ثانية واسأل نفسك سؤال واحد: إيه أصغر خطوة أقدر أعملها دلوقتي؟ التركيز على خطوة واحدة بيهدّي عقلك فوراً. تابع ${ch} عشان كل يوم تاخد عادة تحمي بيها سلامك النفسي.`,
            },
            {
              title: "زاوية 3: القاعدة الذهبية ✨",
              hook: "قاعدة واحدة بسيطة هتفرق معاك من أول يوم.",
              script: `أقوى قاعدة في ${t} إنك تحمي طاقتك قبل ما تصرفها. قول لأ لمشتّت واحد بس النهاردة، وهتلاحظ إن هدوءك وإنتاجيتك اتضاعفوا قبل آخر اليوم. تابع ${ch} عشان كل يوم تاخد عادة تحمي بيها سلامك النفسي.`,
            },
          ],
      facebookPost: isEn
        ? `Quick reminder about ${t}:\n\nMost of our stress comes from trying to solve next month's problems with today's energy.\n\n1. Pick one clear step.\n2. Give it 5 focused minutes.\n3. Protect your peace.\n\nWhich step are you starting today? 👇\n${ch}`
        : `تذكير سريع عن ${t} ✨\n\nأغلب الضغط اللي بنحس بيه بيجي لأننا بنحاول نحل مشاكل الشهر الجاي بطاقة النهاردة.\n\n1️⃣ اختار خطوة واحدة واضحة.\n2️⃣ ادّيها 5 دقايق تركيز كامل.\n3️⃣ احمي هدوءك من التشتيت.\n\nإيه أول خطوة هتبدأ بيها النهاردة؟ 👇\n${ch}`,
      carouselTopic: t,
    };
  }

  // quote_card
  return {
    cards: isEn
      ? [
          { category: "DAILY CLARITY", quote: "Peace begins the moment you stop fighting things outside your control.", subtext: "Protect your energy for what truly matters." },
          { category: "FOCUS RULE", quote: "Small daily discipline quietly beats occasional bursts of motivation.", subtext: "Five honest minutes today beats zero." },
          { category: "MINDSET", quote: "Not every message deserves an instant reply, and not every argument deserves your peace.", subtext: "Choose calm over noise." },
        ]
      : [
          { category: "ومضة سلام نفسي", quote: "سلامك النفسي بيبدأ في اللحظة اللي تبطّل فيها تحارب حاجات برا سيطرتك.", subtext: "وفّر طاقتك للي فعلاً تقدر تغيّره النهاردة." },
          { category: "قاعدة تركيز", quote: "خمس دقايق التزام حقيقي كل يوم أقوى من حماس ساعة يختفي بكرة.", subtext: "الاستمرار الهادئ دايماً بيكسب." },
          { category: "وعي يومي", quote: "مش كل رسالة تستاهل رد فوري، ومش كل جدال يستاهل تضحّي بهدوءك عشانه.", subtext: "اختار هدوءك الأول." },
        ],
  };
}

export async function POST(req: NextRequest) {
  let mode: V74Mode = "carousel";
  let topic = "";
  let channelHandle = "@WamdaWai";
  let isEn = false;

  try {
    const body = await req.json();
    mode = (body.mode || "carousel") as V74Mode;
    topic = String(body.topic || body.script || "").trim();
    channelHandle = String(body.channelHandle || "@WamdaWai").trim();
    const slideCount = Math.max(5, Math.min(8, Number(body.slideCount || 6)));
    isEn = body.adLang === "en";

    const apiKey = pickGeminiApiKey();
    if (!apiKey) {
      return NextResponse.json(buildFallback(mode, topic, channelHandle, isEn));
    }

    const genAI = getRotatingGeminiAI();
    const model = genAI.getGenerativeModel({
      model: "gemini-3.5-flash-lite",
      generationConfig: { responseMimeType: "application/json" },
    });

    let prompt = "";
    if (mode === "carousel") {
      prompt = isEn
        ? `Create a high-saving ${slideCount}-slide social media Carousel for Instagram/Facebook/TikTok Photo Mode.
Topic/Script: ${topic || "Mental Clarity & Focus"}
Channel Handle: ${channelHandle}
Return ONLY valid JSON:
{
  "slides": [
    { "badge": "SHORT TAG", "headline": "Punchy 3-6 word headline", "body": "Concise 12-22 word actionable insight", "icon": "1 emoji" }
  ],
  "caption": "Engaging post caption with 4 hashtags"
}
Slide 1 must be a scroll-stopping cover. Final slide must be a save/follow CTA for ${channelHandle}. Exactly ${slideCount} slides.`
        : `أنشئ كاروسيل احترافي من ${slideCount} شرائح لفيسبوك وإنستجرام وتيك توك صور (بدون موسيقى).
الموضوع أو السكريبت: ${topic || "الهدوء النفسي والتركيز"}
اسم القناة: ${channelHandle}
أرجع JSON فقط بهذا الشكل:
{
  "slides": [
    { "badge": "وسم قصير مثل الغلاف أو قاعدة 01", "headline": "عنوان قوي من 3 إلى 6 كلمات", "body": "شرح عملي مختصر وسلس من 12 إلى 22 كلمة بالعامية المصرية الذكية", "icon": "إيموجي واحد معبّر" }
  ],
  "caption": "كابشن جاهز للنشر مع 4 هاشتاجات قوية"
}
الشريحة الأولى تكون غلاف خاطف، والأخيرة دعوة لحفظ البوست ومتابعة ${channelHandle}. أنشئ ${slideCount} شرائح بالظبط.`;
    } else if (mode === "thumbnail") {
      prompt = isEn
        ? `Generate 3 ultra high-CTR YouTube Thumbnail / Reels Cover title concepts for:
Topic: ${topic || "Overthinking & Peace of Mind"}
Return ONLY valid JSON:
{
  "options": [
    { "title": "2-4 BOLD WORDS MAX", "badge": "1-2 word badge", "icon": "1 emoji" }
  ],
  "ctrTip": "One crisp visual tip to maximize clicks"
}`
        : `أنشئ 3 اقتراحات لعناوين صورة مصغّرة (YouTube Thumbnail / غلاف ريلز) عالية النقر CTR للموضوع:
الموضوع: ${topic || "التفكير الزائد والهدوء النفسي"}
أرجع JSON فقط:
{
  "options": [
    { "title": "عنوان ضخم من 2 إلى 4 كلمات فقط يخطف العين", "badge": "شارة قصيرة كلمتين", "icon": "إيموجي واحد" }
  ],
  "ctrTip": "نصيحة بصرية واحدة عملية لرفع نسبة النقر"
}`;
    } else if (mode === "hook_doctor") {
      prompt = isEn
        ? `You are a Viral Retention & Hook Doctor for Shorts/Reels (Zero Music, pure spoken content).
Analyze this script:
"""${topic}"""
Channel: ${channelHandle}
Return ONLY valid JSON:
{
  "score": 82,
  "verdict": "Short honest diagnosis of the first 3 seconds and retention",
  "boringLines": ["Any weak or slow sentence/phrase that causes viewers to swipe away"],
  "strongerHooks": ["Hook option 1", "Hook option 2", "Hook option 3"],
  "rewrittenScript": "Upgraded 55-65 word pure spoken script ready for voiceover (NO emojis, NO brackets), ending with follow ${channelHandle}."
}`
        : `أنت دكتور هوك واحتفاظ بالمشاهد (Retention Doctor) لفيديوهات الريلز والشورتس (بدون موسيقى).
حلّل السكريبت ده بصدق ودقة:
"""${topic}"""
القناة: ${channelHandle}
أرجع JSON فقط:
{
  "score": 82,
  "verdict": "تقييم صريح ومختصر لقوة أول 3 ثواني ومعدل الاحتفاظ",
  "boringLines": ["جملة أو نقطة مملة ممكن تخلي المشاهد يقلّب الفيديو"],
  "strongerHooks": ["بديل هوك 1 أقوى", "بديل هوك 2 أقوى", "بديل هوك 3 أقوى"],
  "rewrittenScript": "السكريبت بعد التحسين بالعامية المصرية (55-65 كلمة صوتية صافية بدون إيموجي أو أقواس) جاهز للتسجيل وينتهي بدعوة متابعة ${channelHandle}."
}`;
    } else if (mode === "repurpose") {
      prompt = isEn
        ? `Repurpose this long text/article/idea into a complete 1-to-5 Content Pack for ${channelHandle} (Zero Music):
"""${topic.slice(0, 3500)}"""
Return ONLY valid JSON:
{
  "reels": [
    { "title": "Reel 1 angle", "hook": "2-sec hook", "script": "55-65 word pure spoken script (no emojis/brackets) ending with follow ${channelHandle}" },
    { "title": "Reel 2 angle", "hook": "2-sec hook", "script": "55-65 word pure spoken script" },
    { "title": "Reel 3 angle", "hook": "2-sec hook", "script": "55-65 word pure spoken script" }
  ],
  "facebookPost": "Ready-to-publish engaging Facebook post with clean line breaks and CTA",
  "carouselTopic": "A crisp 6-word carousel headline extracted from the text"
}`
        : `حوّل النص أو المقال أو الفكرة دي إلى حزمة محتوى كاملة (1 إلى 5) لقناة ${channelHandle} بالعامية المصرية الذكية (بدون موسيقى):
"""${topic.slice(0, 3500)}"""
أرجع JSON فقط:
{
  "reels": [
    { "title": "عنوان الريل الأول", "hook": "هوك أول ثانيتين", "script": "سكريبت صوتي صافي 55-65 كلمة بدون إيموجي أو أقواس ينتهي بدعوة متابعة ${channelHandle}" },
    { "title": "عنوان الريل الثاني", "hook": "هوك أول ثانيتين", "script": "سكريبت صوتي صافي 55-65 كلمة" },
    { "title": "عنوان الريل الثالث", "hook": "هوك أول ثانيتين", "script": "سكريبت صوتي صافي 55-65 كلمة" }
  ],
  "facebookPost": "بوست فيسبوك مكتوب وجاهز للنشر بفقرات منظمة وسؤال في الآخر للتفاعل",
  "carouselTopic": "عنوان كاروسيل جذاب ومختصر مستخرج من النص"
}`;
    } else {
      prompt = isEn
        ? `Generate 3 shareable Daily Quote / Tip Cards for ${channelHandle} about: ${topic || "Mental peace & daily habits"}.
Return ONLY valid JSON:
{
  "cards": [
    { "category": "SHORT CATEGORY", "quote": "Memorable 12-22 word insight", "subtext": "Short 6-12 word takeaway" }
  ]
}`
        : `أنشئ 3 كروت حكمة ونصيحة يومية شيك وجاهزة للنشر لفيسبوك وإنستجرام وحالات واتساب لقناة ${channelHandle} عن: ${topic || "السلام النفسي والعادات اليومية"}.
أرجع JSON فقط:
{
  "cards": [
    { "category": "تصنيف قصير مثل ومضة وعي", "quote": "حكمة أو قاعدة نفسية قوية من 10 إلى 22 كلمة بالعامية المصرية الراقية", "subtext": "جملة ختامية قصيرة 6 إلى 10 كلمات" }
  ]
}`;
    }

    const res = await model.generateContent(prompt);
    const parsed = JSON.parse(extractJsonText(res.response.text()));
    return NextResponse.json(parsed);
  } catch {
    return NextResponse.json(buildFallback(mode, topic, channelHandle, isEn));
  }
}
