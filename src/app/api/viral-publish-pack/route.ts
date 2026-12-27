import { NextRequest, NextResponse } from "next/server";
import { getGeminiApiKeys } from "@/lib/geminiKeyPool";

export const maxDuration = 25;

export interface ViralPublishPackData {
  viralTitle: string;
  altTitle: string;
  caption: string;
  hashtags: string[];
  pinnedComment: string;
  thumbnailHook: string;
  thumbnailBadge: string;
}

function buildFallbackPack(
  scriptText: string,
  title: string,
  channelHandle: string,
  adLang: "ar" | "en"
): ViralPublishPackData {
  const cleanTitle = (title || "").trim() || (adLang === "en" ? "One Habit That Changes Everything" : "عادة واحدة تغيّر يومك بالكامل");
  const firstSentence = (scriptText || "").split(/[.!؟\n]/)[0]?.trim().slice(0, 110) || cleanTitle;
  const handle = (channelHandle || "@WamdaWai").trim();

  if (adLang === "en") {
    return {
      viralTitle: `${cleanTitle} (Watch Till The End!) ⚡`,
      altTitle: `Why Nobody Tells You This About ${cleanTitle.slice(0, 32)}`,
      caption: `${firstSentence}\n\nSave this video so you can come back to it anytime, and follow ${handle} for daily actionable insights! ✨`,
      hashtags: ["#SelfImprovement", "#Mindset", "#Productivity", "#Psychology", "#DailyHabits", "#Shorts", "#Reels", "#Growth"],
      pinnedComment: "Which part hit you the hardest? Drop a comment below 👇",
      thumbnailHook: cleanTitle.split(/\s+/).slice(0, 4).join(" "),
      thumbnailBadge: "KEY RULE ⚡",
    };
  }

  return {
    viralTitle: `${cleanTitle} في 30 ثانية؟ 🧠⚡`,
    altTitle: `السر البسيط اللي هيغيّر نظرتك عن ${cleanTitle.slice(0, 28)}`,
    caption: `${firstSentence}\n\nاحفظ الفيديو عندك عشان ترجعله وقت ما تحتاجه، وتابع ${handle} عشان كل يوم تاخد فكرة عملية تفرق في حياتك 🤍✨`,
    hashtags: ["#ومضة_وعي", "#تطوير_الذات", "#علم_النفس", "#عادات_يومية", "#السلام_النفسي", "#وعي", "#ريلز", "#شورتس"],
    pinnedComment: "إيه أكتر نقطة لمستك في الفيديو ده؟ اكتبلي رأيك في التعليقات 👇",
    thumbnailHook: cleanTitle.split(/\s+/).slice(0, 4).join(" "),
    thumbnailBadge: "قاعدة ذهبية ⚡",
  };
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const scriptText = String(body.scriptText || "").slice(0, 2500);
    const title = String(body.title || "").slice(0, 140);
    const channelHandle = String(body.channelHandle || "@WamdaWai").slice(0, 40);
    const adLang: "ar" | "en" = body.adLang === "en" ? "en" : "ar";

    const fallback = buildFallbackPack(scriptText, title, channelHandle, adLang);
    const keys = getGeminiApiKeys();
    if (keys.length === 0 || (!scriptText.trim() && !title.trim())) {
      return NextResponse.json({ pack: fallback, source: "fallback" });
    }

    const prompt =
      adLang === "en"
        ? `You are a viral YouTube Shorts & Instagram Reels growth strategist. Based on this video script and title, return ONLY valid JSON:
{
  "viralTitle": "Punchy scroll-stopping title under 70 chars with 1-2 emojis",
  "altTitle": "Alternative curiosity-gap title under 70 chars",
  "caption": "Engaging 2-3 sentence caption mentioning ${channelHandle}",
  "hashtags": ["#Tag1", "#Tag2", "#Tag3", "#Tag4", "#Tag5", "#Tag6", "#Tag7", "#Tag8"],
  "pinnedComment": "Short engaging question to pin as first comment to boost replies",
  "thumbnailHook": "Ultra-short 2 to 4 word BIG headline for thumbnail",
  "thumbnailBadge": "2-word top badge like PRO SECRET ⚡"
}
Title: ${title}
Script: ${scriptText.slice(0, 1500)}`
        : `أنت خبير نمو قنوات يوتيوب شورتس وإنستجرام ريلز باللهجة المصرية الجذابة والواضحة. بناءً على السكربت والعنوان التالي، أرجع JSON فقط بهذا الشكل الدقيق بدون أي كلام إضافي:
{
  "viralTitle": "عنوان فيرال خاطف للانتباه أقل من 70 حرف مع إيموجي مناسب",
  "altTitle": "عنوان بديل يثير الفضول أقل من 70 حرف",
  "caption": "كابشن جذاب ومختصر من سطرين مع دعوة لمتابعة ${channelHandle}",
  "hashtags": ["#ومضة_وعي", "#هاشتاج2", "#هاشتاج3", "#هاشتاج4", "#هاشتاج5", "#هاشتاج6", "#هاشتاج7", "#هاشتاج8"],
  "pinnedComment": "سؤال ذكي وقصير لتثبيته كأول تعليق ورفع التفاعل",
  "thumbnailHook": "عنوان ضخم ومختصر جداً للصورة المصغرة (2 إلى 4 كلمات فقط)",
  "thumbnailBadge": "شارة علوية من كلمتين مثل: قاعدة ذهبية ⚡"
}
العنوان: ${title}
السكربت: ${scriptText.slice(0, 1500)}`;

    const models = ["gemini-3.5-flash-lite", "gemini-3.8-flash", "gemini-2.5-flash-lite"];
    for (let k = 0; k < Math.min(3, keys.length); k++) {
      for (let m = 0; m < models.length; m++) {
        try {
          const url = `https://generativelanguage.googleapis.com/v1beta/models/${models[m]}:generateContent?key=${keys[k]}`;
          const res = await fetch(url, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              contents: [{ role: "user", parts: [{ text: prompt }] }],
              generationConfig: { responseMimeType: "application/json", temperature: 0.7 },
            }),
          });
          if (!res.ok) continue;
          const data = await res.json();
          const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
          const parsed = JSON.parse(raw.replace(/```json|```/g, "").trim());
          if (parsed && typeof parsed.viralTitle === "string") {
            const pack: ViralPublishPackData = {
              viralTitle: String(parsed.viralTitle || fallback.viralTitle),
              altTitle: String(parsed.altTitle || fallback.altTitle),
              caption: String(parsed.caption || fallback.caption),
              hashtags: Array.isArray(parsed.hashtags) && parsed.hashtags.length > 0
                ? parsed.hashtags.slice(0, 10).map((h: unknown) => String(h))
                : fallback.hashtags,
              pinnedComment: String(parsed.pinnedComment || fallback.pinnedComment),
              thumbnailHook: String(parsed.thumbnailHook || fallback.thumbnailHook),
              thumbnailBadge: String(parsed.thumbnailBadge || fallback.thumbnailBadge),
            };
            return NextResponse.json({ pack, source: models[m] });
          }
        } catch {
          // try next model/key
        }
      }
    }

    return NextResponse.json({ pack: fallback, source: "fallback" });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to generate publish pack" },
      { status: 500 }
    );
  }
}
