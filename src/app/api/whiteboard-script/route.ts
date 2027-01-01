export const maxDuration = 45;
// Whiteboard PRO 5.0 — Pack 11 (Phases 51–55)
// AI Storyboard-to-Whiteboard API Route (Zero Music, Strict Whitelist Sanitization + Smart Fallback)

import { NextRequest, NextResponse } from "next/server";
import { callGeminiRestJSON } from "../../../lib/geminiKeyPool";

const VALID_DOODLES = new Set([
  "bulb", "rocket", "chart", "check", "heart", "book", "phone", "target",
  "cart", "wallet", "clock", "star", "shield", "mic", "globe", "mosque",
]);
const VALID_AVATARS = new Set(["none", "explaining", "pointing", "celebrating", "thinking"]);
const VALID_CALLOUTS = new Set(["none", "box", "bubble", "ribbon"]);
const VALID_CHARTS = new Set(["none", "bars", "ring", "compare", "steps"]);
const VALID_SURFACES = new Set(["whiteboard", "chalkboard", "blueprint", "kraft"]);
const VALID_FONTS = new Set(["cairo", "amiri", "system"]);

type ToneMode = "ad" | "edu" | "story" | "islamic";

interface RawAiScene {
  badgeText?: string;
  title?: string;
  subtitle?: string;
  highlightWord?: string;
  doodle?: string;
  avatarPose?: string;
  callout?: string;
  chartMode?: string;
  chartData?: string;
  durationSec?: number;
}

interface RawAiPayload {
  surface?: string;
  fontStyle?: string;
  scenes?: RawAiScene[];
}

function buildSmartFallback(topic: string, tone: ToneMode, count: number, isEn: boolean) {
  const cleanTopic = topic.trim() || (isEn ? "Your Idea" : "فكرتك");
  const surface = tone === "islamic" ? "chalkboard" : tone === "edu" ? "blueprint" : tone === "story" ? "kraft" : "whiteboard";
  const fontStyle = tone === "islamic" ? "amiri" : "cairo";

  const templatesAr = [
    {
      badgeText: "البداية",
      title: `ليه موضوع "${cleanTopic}" مهم جداً ليك دلوقتي؟`,
      subtitle: "في ثواني بسيطة هنلخصلك الفكرة كلها على السبورة بوضوح.",
      highlightWord: "مهم",
      doodle: tone === "islamic" ? "mosque" : "bulb",
      avatarPose: "thinking",
      callout: "bubble",
      chartMode: "none",
      chartData: "",
      durationSec: 4,
    },
    {
      badgeText: "المشكلة",
      title: "أغلب الناس بتقع في نفس الخطأ البسيط",
      subtitle: "التركيز على التفاصيل الجانبية قبل فهم الأساس بيضيع الوقت.",
      highlightWord: "الأساس",
      doodle: "clock",
      avatarPose: "none",
      callout: "box",
      chartMode: "none",
      chartData: "",
      durationSec: 4,
    },
    {
      badgeText: "خطة عملية",
      title: `3 خطوات واضحة لتطبيق ${cleanTopic}`,
      subtitle: "ابدأ بخطوة صغيرة ثابتة وشوف الفرق الحقيقي بنفسك.",
      highlightWord: "3 خطوات",
      doodle: "target",
      avatarPose: "none",
      callout: "none",
      chartMode: "steps",
      chartData: "فهم:35, تطبيق:70, استمرار:100",
      durationSec: 5,
    },
    {
      badgeText: "الفرق الواضح",
      title: "مقارنة توضيحية قبل وبعد التنظيم",
      subtitle: "أرقام تقديرية للتخطيط توضح أثر الالتزام بخطة مرتبة.",
      highlightWord: "التنظيم",
      doodle: "chart",
      avatarPose: "none",
      callout: "none",
      chartMode: "compare",
      chartData: "قبل:30, بعد:90",
      durationSec: 5,
    },
    {
      badgeText: "ميزة أساسية",
      title: "البساطة والوضوح هما سر الاستمرار",
      subtitle: "كل ما كانت الفكرة واضحة، كان تنفيذها أسهل وأسرع.",
      highlightWord: "الاستمرار",
      doodle: tone === "islamic" ? "heart" : "star",
      avatarPose: "explaining",
      callout: "box",
      chartMode: "none",
      chartData: "",
      durationSec: 4,
    },
    {
      badgeText: "الخلاصة",
      title: `ابدأ النهاردة خطوتك الأولى في ${cleanTopic}`,
      subtitle: "احفظ الفيديو وشاركه مع غيرك عشان الفائدة تكبر.",
      highlightWord: "النهاردة",
      doodle: tone === "islamic" ? "book" : "rocket",
      avatarPose: "celebrating",
      callout: "ribbon",
      chartMode: "none",
      chartData: "",
      durationSec: 4,
    },
  ];

  const templatesEn = [
    {
      badgeText: "Hook",
      title: `Why ${cleanTopic} matters right now`,
      subtitle: "Here is the clearest whiteboard breakdown in under 30 seconds.",
      highlightWord: "matters",
      doodle: "bulb",
      avatarPose: "thinking",
      callout: "bubble",
      chartMode: "none",
      chartData: "",
      durationSec: 4,
    },
    {
      badgeText: "Core Problem",
      title: "Most people overcomplicate the first step",
      subtitle: "Focusing on noise instead of fundamentals wastes hours every week.",
      highlightWord: "first",
      doodle: "clock",
      avatarPose: "none",
      callout: "box",
      chartMode: "none",
      chartData: "",
      durationSec: 4,
    },
    {
      badgeText: "3-Step Plan",
      title: `Simple roadmap for ${cleanTopic}`,
      subtitle: "Follow these three clear milestones to stay consistent.",
      highlightWord: "roadmap",
      doodle: "target",
      avatarPose: "none",
      callout: "none",
      chartMode: "steps",
      chartData: "Plan:35, Build:70, Review:100",
      durationSec: 5,
    },
    {
      badgeText: "Comparison",
      title: "Illustrative impact of a structured approach",
      subtitle: "Planning estimate showing clarity before vs after simplifying.",
      highlightWord: "structured",
      doodle: "chart",
      avatarPose: "none",
      callout: "none",
      chartMode: "compare",
      chartData: "Before:30, After:90",
      durationSec: 5,
    },
    {
      badgeText: "Key Takeaway",
      title: "Clarity always beats complexity",
      subtitle: "Small daily improvements compound faster than perfectionism.",
      highlightWord: "Clarity",
      doodle: "star",
      avatarPose: "explaining",
      callout: "box",
      chartMode: "none",
      chartData: "",
      durationSec: 4,
    },
    {
      badgeText: "Action Step",
      title: `Start your first step with ${cleanTopic} today`,
      subtitle: "Save this clip and share it with someone who needs it.",
      highlightWord: "today",
      doodle: "rocket",
      avatarPose: "celebrating",
      callout: "ribbon",
      chartMode: "none",
      chartData: "",
      durationSec: 4,
    },
  ];

  const pool = isEn ? templatesEn : templatesAr;
  const clamped = Math.max(4, Math.min(8, count));
  const out = [];
  for (let i = 0; i < clamped; i++) {
    const item = pool[i % pool.length];
    out.push({ ...item, id: `ai_fb_${Date.now()}_${i}` });
  }
  return { surface, fontStyle, scenes: out };
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const topic = String(body?.topic || "").trim();
    const tone = (["ad", "edu", "story", "islamic"].includes(body?.tone) ? body.tone : "ad") as ToneMode;
    const sceneCount = Math.max(4, Math.min(8, Number(body?.sceneCount) || 5));
    const aspect = body?.aspect === "16:9" ? "16:9" : "9:16";
    const isEn = body?.lang === "en";

    if (!topic) {
      return NextResponse.json(
        { error: isEn ? "Please enter a topic first." : "اكتب فكرة الفيديو أولاً." },
        { status: 400 }
      );
    }

    const systemInstruction = [
      "You are an expert Whiteboard Animation Director creating punchy hand-drawn video storyboards.",
      "Rules:",
      "- Return ONLY valid JSON matching the exact schema requested.",
      "- NEVER mention background music or songs (human voiceover + pen sound only).",
      "- NEVER promise guaranteed sales, profit, or ROI; label any numeric chart as illustrative estimates.",
      "- Write concise, natural, high-retention lines suitable for whiteboard hand-drawing.",
      isEn
        ? "- Write all text in crisp, engaging English."
        : "- Write all text in natural, clear Arabic (modern conversational / Egyptian friendly tone, or serene eloquent Arabic for islamic tone).",
    ].join("\n");

    const prompt = `Create a ${sceneCount}-scene whiteboard animation storyboard for topic: "${topic}".
Style tone: ${tone}. Aspect ratio: ${aspect}.
Return JSON with this exact structure:
{
  "surface": "whiteboard" | "chalkboard" | "blueprint" | "kraft",
  "fontStyle": "cairo" | "amiri" | "system",
  "scenes": [
    {
      "badgeText": "short 1-3 word top badge",
      "title": "punchy headline (max 9 words)",
      "subtitle": "clear supporting line (max 16 words)",
      "highlightWord": "1 exact word from title to highlight",
      "doodle": "bulb" | "rocket" | "chart" | "check" | "heart" | "book" | "phone" | "target" | "cart" | "wallet" | "clock" | "star" | "shield" | "mic" | "globe" | "mosque",
      "avatarPose": "none" | "explaining" | "pointing" | "celebrating" | "thinking",
      "callout": "none" | "box" | "bubble" | "ribbon",
      "chartMode": "none" | "bars" | "ring" | "compare" | "steps",
      "chartData": "Label:Value, Label:Value (required if chartMode != none, else empty string)",
      "durationSec": 4
    }
  ]
}
Include at least 1 animated chart scene (bars, ring, compare, or steps) where helpful, and vary doodles and callouts across scenes.`;

    try {
      const { data, modelUsed } = await callGeminiRestJSON<RawAiPayload>({
        prompt,
        systemInstruction,
        temperature: 0.75,
        timeoutMs: 22_000,
      });

      const rawScenes = Array.isArray(data?.scenes) ? data.scenes : [];
      if (rawScenes.length < 2) {
        throw new Error("Insufficient AI scenes");
      }

      const stamp = Date.now();
      const sanitizedScenes = rawScenes.slice(0, 8).map((sc, idx) => {
        const chartMode = VALID_CHARTS.has(String(sc.chartMode || "")) ? String(sc.chartMode) : "none";
        return {
          id: `ai_sc_${stamp}_${idx}`,
          badgeText: String(sc.badgeText || "").slice(0, 32),
          title: String(sc.title || (isEn ? `Scene ${idx + 1}` : `مشهد ${idx + 1}`)).slice(0, 90),
          subtitle: String(sc.subtitle || "").slice(0, 160),
          highlightWord: String(sc.highlightWord || "").slice(0, 30),
          doodle: VALID_DOODLES.has(String(sc.doodle || "")) ? String(sc.doodle) : "bulb",
          avatarPose: VALID_AVATARS.has(String(sc.avatarPose || "")) ? String(sc.avatarPose) : "none",
          callout: VALID_CALLOUTS.has(String(sc.callout || "")) ? String(sc.callout) : "none",
          chartMode,
          chartData: chartMode !== "none" ? String(sc.chartData || (isEn ? "Before:30, After:90" : "قبل:30, بعد:90")).slice(0, 80) : "",
          durationSec: Math.max(3, Math.min(8, Math.round(Number(sc.durationSec) || 4))),
        };
      });

      return NextResponse.json({
        source: "ai",
        modelUsed,
        surface: VALID_SURFACES.has(String(data?.surface || "")) ? String(data.surface) : "whiteboard",
        fontStyle: VALID_FONTS.has(String(data?.fontStyle || "")) ? String(data.fontStyle) : "cairo",
        scenes: sanitizedScenes,
      });
    } catch {
      const fallback = buildSmartFallback(topic, tone, sceneCount, isEn);
      return NextResponse.json({
        source: "smart-fallback",
        ...fallback,
      });
    }
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload" },
      { status: 400 }
    );
  }
}
