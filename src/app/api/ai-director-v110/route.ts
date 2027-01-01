import { NextRequest, NextResponse } from "next/server";
import { getRotatingGeminiAI, VERIFIED_FAST_CHAIN } from "@/lib/geminiKeyPool";

export const maxDuration = 35;

type VibeKey = "luxury" | "dawah" | "edu" | "viral";

interface AiSceneOut {
  badge: string;
  headline: string;
  subline: string;
  captionText: string;
  imagePrompt: string;
}

interface PublishPackOut {
  titles: string[];
  description: string;
  hashtags: string[];
  pinnedComment: string;
}

function buildSmartFallback(topic: string, vibe: VibeKey, isEn: boolean): {
  scenes: AiSceneOut[];
  voiceoverScript: string;
  publishPack: PublishPackOut;
} {
  const clean = topic.trim() || (isEn ? "Luxury Royal Oud Perfume" : "عطر عود ملكي فاخر");
  const shortT = clean.length > 44 ? clean.slice(0, 42) + "…" : clean;

  const artBase: Record<VibeKey, string[]> = {
    luxury: [
      `Luxury cinematic studio product photography of ${clean}, dark obsidian marble pedestal, dramatic warm golden rim lighting, volumetric mist, 8k editorial commercial, no people, no faces, no text`,
      `Ultra-detailed macro close-up luxury craftsmanship detail representing ${clean}, liquid gold accents, dark velvet backdrop, shallow depth of field, studio bokeh, no people, no text`,
      `Premium luxury gift box presentation on black slate with subtle amber light rays, minimalist high-end brand aesthetic, 8k architectural lighting, no people, no text`,
      `Minimalist royal dark gold architectural archway with glowing warm spotlight, luxury brand finale backdrop, ultra crisp 8k, no people, no text`,
    ],
    dawah: [
      `Serene Islamic geometric dome architecture at dawn, soft emerald and warm golden sunbeams, peaceful spiritual atmosphere, 8k fine art photography, no people, no faces, no text`,
      `Tranquil marble courtyard with warm lantern glow and subtle crescent light reflection on calm water, deep emerald night sky, ultra detailed, no people, no text`,
      `Golden morning sunlight filtering through intricate mashrabiya latticework onto polished stone, serene spiritual mood, 8k cinematic, no people, no text`,
      `Peaceful desert horizon at golden twilight with glowing stars and soft mist, calm contemplative aesthetic, 8k photography, no people, no text`,
    ],
    edu: [
      `Modern minimalist dark obsidian desk with glowing golden geometric diagrams and clean holographic light lines, smart educational aesthetic, 8k 3d render, no people, no text`,
      `Sleek futuristic glass prism refracting cyan and gold light beams in a dark studio, symbolizing clarity and knowledge, 8k render, no people, no text`,
      `Clean architectural library interior with warm focused reading lamp light and modern dark wood shelves, cinematic depth of field, no people, no text`,
      `Minimalist glowing golden lightbulb icon crafted from crystal glass on dark slate, symbol of mastery and insight, 8k studio lighting, no people, no text`,
    ],
    viral: [
      `Dramatic high-contrast dark studio spotlight hitting a glowing golden trophy object with dynamic light streaks, energetic commercial look, 8k, no people, no faces, no text`,
      `Sleek modern tech workspace in moody midnight lighting with crisp amber and cyan rim glow, high-retention editorial cinematography, no people, no text`,
      `Dynamic macro shot of sparkling golden energy particles rising over dark obsidian glass, ultra sharp 8k visual, no people, no text`,
      `Bold minimalist dark luxury stage with glowing golden horizon line, dramatic commercial outro background, 8k, no people, no text`,
    ],
  };

  const scenes: AiSceneOut[] = isEn
    ? [
        {
          badge: "01 • HOOK",
          headline: shortT,
          subline: "Watch how this changes the game in seconds",
          captionText: `✨ ${shortT}`,
          imagePrompt: artBase[vibe][0],
        },
        {
          badge: "02 • THE DIFFERENCE",
          headline: "Crafted for Unmatched Results",
          subline: "Every detail engineered to deliver immediate impact",
          captionText: "💎 Details that speak for themselves",
          imagePrompt: artBase[vibe][1],
        },
        {
          badge: "03 • WHY NOW",
          headline: "Don't Miss This Opportunity",
          subline: "Simple, fast, and built to stand out immediately",
          captionText: "⚡ Upgrade your results today",
          imagePrompt: artBase[vibe][2],
        },
        {
          badge: "04 • NEXT STEP",
          headline: "Save & Take Action Today",
          subline: "Message us or follow for more daily insights",
          captionText: "👇 Save & share this right now",
          imagePrompt: artBase[vibe][3],
        },
      ]
    : [
        {
          badge: "01 • خطف الانتباه",
          headline: shortT,
          subline: "تفاصيل استثنائية تصنع الفرق من أول ثانية",
          captionText: `✨ ${shortT}`,
          imagePrompt: artBase[vibe][0],
        },
        {
          badge: "02 • القيمة الحقيقية",
          headline: "جودة وتميز لا يقبل المقارنة",
          subline: "مصمم بعناية ليمنحك أفضل نتيجة بأعلى دقة ممكنة",
          captionText: "💎 جودة تفرض حضورها فوراً",
          imagePrompt: artBase[vibe][1],
        },
        {
          badge: "03 • الفرصة الذهبية",
          headline: "الوقت المثالي لتبدأ الآن",
          subline: "خطوة واحدة ذكية توفر وقتك وتضاعف نتائجك",
          captionText: "⚡ لا تفوّت هذه الفرصة الآن",
          imagePrompt: artBase[vibe][2],
        },
        {
          badge: "04 • الخطوة القادمة",
          headline: "احفظ الفيديو وتواصل معنا الآن",
          subline: "شارك الفيديو مع من يهمه الأمر وتابعنا للمزيد",
          captionText: "👇 احفظ الفيديو وتواصل معنا الآن",
          imagePrompt: artBase[vibe][3],
        },
      ];

  const voiceoverScript = scenes.map((s) => `${s.headline}. ${s.subline}`).join(" . ");

  const publishPack: PublishPackOut = isEn
    ? {
        titles: [
          `🔥 ${shortT} — Watch Before It's Gone!`,
          `✨ The Truth About ${shortT} in 15 Seconds`,
          `💎 Why Everyone Is Talking About ${shortT}`,
        ],
        description: `${clean}\n\nCrafted with pure voice and zero background music.\nSave this reel and share it with someone who needs it today!`,
        hashtags: ["#Reels", "#Viral", "#Luxury", "#Creator", "#Shorts", "#WamdaStudio", "#ZeroMusic", "#Trending"],
        pinnedComment: `👇 What do you think about ${shortT}? Drop a comment below!`,
      }
    : {
        titles: [
          `🔥 ${shortT} — شوف التفاصيل قبل ما تفوتك!`,
          `✨ سر التميز في ${shortT} في 15 ثانية فقط`,
          `💎 ليه الكل بيتكلم عن ${shortT} اليومين دول؟`,
        ],
        description: `${clean}\n\nفيديو سينمائي نقي 100% بدون موسيقى.\nاحفظ الريلز عندك وابعته لحد يستفيد منه النهارده!`,
        hashtags: ["#ريلز", "#اكسبلور", "#فيديو", "#مصر", "#السعودية", "#تسويق", "#بدون_موسيقى", "#ومضة_ستوديو"],
        pinnedComment: `👇 اكتب رأيك أو استفسارك عن (${shortT}) في التعليقات وهنرد عليك فوراً!`,
      };

  return { scenes, voiceoverScript, publishPack };
}

export async function POST(req: NextRequest) {
  let topic = "";
  let vibe: VibeKey = "luxury";
  let isEn = false;

  try {
    const body = await req.json();
    topic = String(body.topic || body.prompt || body.idea || "").trim().slice(0, 260);
    const rawVibe = String(body.vibe || "luxury");
    vibe = (["luxury", "dawah", "edu", "viral"].includes(rawVibe) ? rawVibe : "luxury") as VibeKey;
    isEn = Boolean(body.isEn);

    if (!topic) {
      const fb = buildSmartFallback(topic, vibe, isEn);
      return NextResponse.json({ ok: true, source: "fallback", ...fb });
    }

    const vibeDesc: Record<VibeKey, string> = {
      luxury: "High-end luxury commercial advertisement (persuasive, royal, premium tone)",
      dawah: "Calm, authentic Islamic reflection / Dawah reminder (serene, respectful, zero music)",
      edu: "Crisp, high-retention educational micro-lesson (clear, structured, memorable)",
      viral: "High-retention TikTok/Reels viral hook style (punchy, curiosity-driven, fast paced)",
    };

    const sysPrompt = `You are an elite Arab & global cinema reel director.
Create a complete 4-scene vertical 9:16 video screenplay AND viral publish pack for the user's exact topic: "${topic}".
Style: ${vibeDesc[vibe]}.
Output language for badges, headlines, sublines, captions, voiceoverScript, and publishPack: ${isEn ? "English" : "Natural persuasive Arabic (Egyptian/MSA depending on topic)"}.

STRICT RULES:
1. Return ONLY valid JSON (no markdown fences, no commentary).
2. ZERO mentions of background music or songs.
3. Every scene's "imagePrompt" MUST be in crisp English, cinematic 8k photography/3D art tailored specifically to "${topic}", and MUST strictly forbid people, women, or human faces ("no people, no women, no human faces, no text"). Focus on luxury products, architecture, nature, objects, light, or abstract concepts.
4. Keep "headline" short & punchy (max 7 words), "subline" max 12 words, "captionText" max 7 words with 1 fitting emoji.
5. "voiceoverScript" must be a smooth, natural 25-45 word spoken narration ready for a human TTS narrator.

JSON Schema:
{
  "scenes": [
    { "badge": "01 • ...", "headline": "...", "subline": "...", "captionText": "...", "imagePrompt": "..." },
    { "badge": "02 • ...", "headline": "...", "subline": "...", "captionText": "...", "imagePrompt": "..." },
    { "badge": "03 • ...", "headline": "...", "subline": "...", "captionText": "...", "imagePrompt": "..." },
    { "badge": "04 • ...", "headline": "...", "subline": "...", "captionText": "...", "imagePrompt": "..." }
  ],
  "voiceoverScript": "...",
  "publishPack": {
    "titles": ["...", "...", "..."],
    "description": "...",
    "hashtags": ["#...", "#...", "#...", "#...", "#...", "#...", "#...", "#..."],
    "pinnedComment": "..."
  }
}`;

    const ai = getRotatingGeminiAI();
    if (ai) {
      for (const modelName of VERIFIED_FAST_CHAIN) {
        try {
          const model = ai.getGenerativeModel({
            model: modelName,
            generationConfig: {
              temperature: 0.75,
              maxOutputTokens: 1400,
              responseMimeType: "application/json",
            },
          });
          const resp = await model.generateContent(sysPrompt);
          const rawText = resp.response.text().trim();
          const cleaned = rawText
            .replace(/^```json\s*/i, "")
            .replace(/^```\s*/i, "")
            .replace(/\s*```$/i, "")
            .trim();
          const parsed = JSON.parse(cleaned) as {
            scenes?: AiSceneOut[];
            voiceoverScript?: string;
            publishPack?: PublishPackOut;
          };

          if (Array.isArray(parsed.scenes) && parsed.scenes.length >= 4) {
            const safeScenes = parsed.scenes.slice(0, 4).map((s, idx) => ({
              badge: String(s.badge || `0${idx + 1}`).slice(0, 34),
              headline: String(s.headline || topic).slice(0, 68),
              subline: String(s.subline || "").slice(0, 110),
              captionText: String(s.captionText || s.headline || "").slice(0, 64),
              imagePrompt: `${String(s.imagePrompt || `Luxury cinematic studio visual of ${topic}`)}, no people, no women, no human faces, no text`.slice(0, 260),
            }));
            const fb = buildSmartFallback(topic, vibe, isEn);
            const safePack: PublishPackOut = {
              titles:
                Array.isArray(parsed.publishPack?.titles) && parsed.publishPack!.titles.length > 0
                  ? parsed.publishPack!.titles.slice(0, 3).map((t) => String(t).slice(0, 100))
                  : fb.publishPack.titles,
              description: String(parsed.publishPack?.description || fb.publishPack.description).slice(0, 500),
              hashtags:
                Array.isArray(parsed.publishPack?.hashtags) && parsed.publishPack!.hashtags.length > 0
                  ? parsed.publishPack!.hashtags.slice(0, 12).map((h) => String(h).slice(0, 40))
                  : fb.publishPack.hashtags,
              pinnedComment: String(parsed.publishPack?.pinnedComment || fb.publishPack.pinnedComment).slice(0, 220),
            };
            const voiceoverScript = String(
              parsed.voiceoverScript || safeScenes.map((s) => `${s.headline}. ${s.subline}`).join(" . ")
            ).slice(0, 600);

            return NextResponse.json({
              ok: true,
              source: "gemini",
              scenes: safeScenes,
              voiceoverScript,
              publishPack: safePack,
            });
          }
        } catch {
          // Try next model in verified chain
        }
      }
    }

    const fb = buildSmartFallback(topic, vibe, isEn);
    return NextResponse.json({ ok: true, source: "fallback", ...fb });
  } catch {
    const fb = buildSmartFallback(topic, vibe, isEn);
    return NextResponse.json({ ok: true, source: "fallback", ...fb });
  }
}
