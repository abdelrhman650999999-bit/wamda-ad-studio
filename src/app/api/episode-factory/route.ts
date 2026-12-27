import { NextRequest, NextResponse } from "next/server";
import { getGeminiApiKeys } from "@/lib/geminiKeyPool";

export const maxDuration = 30;

// ============================================================================
// V54 1-CLICK FULL EPISODE FACTORY (/api/episode-factory)
// Uses Multi-Key Gemini Pool + Brand Brain to generate a complete publish kit:
// Viral Hook + Full Script + 3 Titles + Description + Timestamps + Hashtags
// ============================================================================
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const idea = String(body.idea || "").trim().slice(0, 300);
    const format = body.format === "youtube" ? "youtube" : "reels";
    const isEn = Boolean(body.isEn);
    const brand = body.brand || {};

    if (!idea) {
      return NextResponse.json({ error: isEn ? "Enter an episode idea first" : "اكتب فكرة الحلقة أولاً" }, { status: 400 });
    }

    const keys = getGeminiApiKeys();
    if (keys.length === 0) {
      return NextResponse.json({ error: "Missing GEMINI_API_KEY" }, { status: 500 });
    }

    const channelName = String(brand.channelName || "ومضة وعي");
    const handle = String(brand.handle || "@WamdaWai");
    const niche = String(brand.niche || "تطوير الذات وإدارة الوقت");
    const dialect = String(brand.dialect || (isEn ? "Clear engaging English" : "عامية مصرية قريبة وواضحة"));
    const tone = String(brand.tone || "مشوّق وعملي");
    const audience = String(brand.audience || "الشباب والطلاب");

    const wordTarget = format === "youtube" ? "320 to 460 words (3–4 min YouTube episode)" : "95 to 140 words (40–55 sec Viral Reel / Short)";

    const prompt = `You are the Chief Creative Director for the channel "${channelName}" (${handle}), niche: ${niche}, target audience: ${audience}.
Write a complete, publish-ready ${format === "youtube" ? "YouTube Video" : "Facebook Reel / YouTube Short"} episode package for this idea:
"${idea}"

Language & Dialect: ${dialect}
Tone: ${tone}
Script length: ${wordTarget}
Rules:
- Start with an irresistible 3-second scroll-stopping hook.
- Write clean spoken narration paragraphs ready for voiceover (NO stage directions like [music] or [cut], ZERO mention of music).
- Return ONLY valid JSON with this exact schema (no markdown fences):
{
  "hook": "The opening 1-2 punchy hook sentences",
  "script": "The complete spoken script including the hook, split into clean short paragraphs",
  "titles": ["Viral Title 1", "Viral Title 2", "Viral Title 3"],
  "description": "Ready-to-paste YouTube/Facebook description mentioning ${channelName} (${handle})",
  "timestamps": ["00:00 - المقدمة والهوك", "00:15 - السبب الحقيقي", "00:35 - الحل العملي"],
  "hashtags": ["#ومضة_وعي", "#تطوير_الذات", "#إدارة_الوقت", "#نجاح", "#ريلز"]
}`;

    const models = ["gemini-3.5-flash-lite", "gemini-3.8-flash", "gemini-2.5-flash-lite"];
    let lastErr = "AI busy";

    for (let k = 0; k < keys.length; k++) {
      for (let m = 0; m < models.length; m++) {
        try {
          const url = `https://generativelanguage.googleapis.com/v1beta/models/${models[m]}:generateContent?key=${keys[k]}`;
          const res = await fetch(url, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              contents: [{ role: "user", parts: [{ text: prompt }] }],
              generationConfig: {
                temperature: 0.78,
                maxOutputTokens: 2400,
                responseMimeType: "application/json",
              },
            }),
          });
          if (!res.ok) {
            lastErr = `Status ${res.status}`;
            continue;
          }
          const data = await res.json();
          let raw = String(data?.candidates?.[0]?.content?.parts?.[0]?.text || "").trim();
          raw = raw.replace(/^```json\s*/i, "").replace(/^```\s*/i, "").replace(/```$/i, "").trim();
          const firstBrace = raw.indexOf("{");
          const lastBrace = raw.lastIndexOf("}");
          if (firstBrace !== -1 && lastBrace > firstBrace) {
            const parsed = JSON.parse(raw.slice(firstBrace, lastBrace + 1));
            if (parsed && typeof parsed.script === "string" && parsed.script.trim().length > 20) {
              return NextResponse.json({
                hook: String(parsed.hook || ""),
                script: String(parsed.script || ""),
                titles: Array.isArray(parsed.titles) ? parsed.titles.map(String).slice(0, 4) : [idea],
                description: String(parsed.description || ""),
                timestamps: Array.isArray(parsed.timestamps) ? parsed.timestamps.map(String).slice(0, 8) : [],
                hashtags: Array.isArray(parsed.hashtags) ? parsed.hashtags.map(String).slice(0, 10) : [],
              });
            }
          }
        } catch (e: unknown) {
          lastErr = e instanceof Error ? e.message : "Parse error";
        }
      }
    }

    return NextResponse.json({ error: lastErr }, { status: 503 });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Episode factory error" },
      { status: 500 }
    );
  }
}
