import { NextRequest, NextResponse } from "next/server";
import { getGeminiApiKeys } from "@/lib/geminiKeyPool";

export const maxDuration = 60;

// ============================================================================
// WAMDA AD STUDIO V99 — 5-MINUTE+ SCRIPT-TO-FULL-MOVIE DIRECTOR (/api/script-to-movie-v99)
// Turns ANY Arabic or English script (or story idea) into a complete 5 to 10 minute
// cinematic movie blueprint (24 to 40 timed scenes, 12-15s each = 300s-600s total)
// with synced narration, captions, chapter titles, camera motions, transitions,
// and pure cinema SFX cues (ZERO MUSIC!).
// ============================================================================

export interface MovieSceneBlueprintV99 {
  sceneNumber: number;
  chapterTitle: string;
  durationSec: number;
  narration: string;
  captionShort: string;
  visualPromptEn: string;
  cameraMotion: string;
  transitionOut: string;
  sfxCue: string;
}

const CAMERA_CYCLE = [
  "kenBurnsPro",
  "zoomIn",
  "panRight",
  "zoomSpinIn",
  "panLeft",
  "tiltDutch",
  "zoomOut",
  "shakeBeat",
];

const TRANS_CYCLE = ["dissolve", "whip", "flash", "burnWhite", "irisCircle", "splitCurtain"];
const SFX_CYCLE = ["whoosh", "riser", "boom", "shutter", "pop"];

function buildLocalFallbackMovie(
  scriptText: string,
  targetMinutes: number
): { movieTitle: string; chapters: string[]; scenes: MovieSceneBlueprintV99[] } {
  const targetSec = Math.max(305, Math.min(600, Math.round(targetMinutes * 60)));
  const sceneCount = Math.max(24, Math.min(40, Math.round(targetSec / 13)));
  const perScene = Number((targetSec / sceneCount).toFixed(1));

  const rawSentences = scriptText
    .replace(/\r\n/g, "\n")
    .split(/(?<=[.!؟\n])+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 3);

  const chapterNames = [
    "البداية المشوقة",
    "بناء العالم والتفاصيل",
    "نقطة التحول الكبرى",
    "ذروة الأحداث",
    "الخاتمة والرسالة",
  ];

  const scenes: MovieSceneBlueprintV99[] = [];
  for (let i = 0; i < sceneCount; i++) {
    const chIdx = Math.min(chapterNames.length - 1, Math.floor((i / sceneCount) * chapterNames.length));
    const line =
      rawSentences.length > 0
        ? rawSentences[i % rawSentences.length]
        : `المشهد رقم ${i + 1} من الفيلم السينمائي`;
    scenes.push({
      sceneNumber: i + 1,
      chapterTitle: chapterNames[chIdx],
      durationSec: perScene,
      narration: line,
      captionShort: line.slice(0, 62),
      visualPromptEn: `Cinematic theatrical film still for scene ${i + 1}, dramatic volumetric lighting, atmospheric storytelling, 8K ultra-detailed`,
      cameraMotion: CAMERA_CYCLE[i % CAMERA_CYCLE.length],
      transitionOut: TRANS_CYCLE[i % TRANS_CYCLE.length],
      sfxCue: SFX_CYCLE[i % SFX_CYCLE.length],
    });
  }

  return {
    movieTitle: rawSentences[0]?.slice(0, 48) || "فيلم ومضة السينمائي الكامل",
    chapters: chapterNames,
    scenes,
  };
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const scriptText = String(body.scriptText || "").trim().slice(0, 12000);
    const targetMinutes = Math.max(5, Math.min(10, Number(body.targetMinutes) || 5.5));
    const styleMode = String(body.styleMode || "daheeh_cinema");
    const isEn = body.adLang === "en";

    if (!scriptText || scriptText.length < 10) {
      return NextResponse.json(
        { ok: false, error: "اكتب الاسكربت أو فكرة الفيلم الأول (على الأقل سطرين)" },
        { status: 400 }
      );
    }

    const targetSec = Math.round(targetMinutes * 60); // e.g., 5.5m = 330s
    const desiredScenes = Math.max(24, Math.min(38, Math.round(targetSec / 13.5)));
    const avgDur = Number((targetSec / desiredScenes).toFixed(1));

    const keys = getGeminiApiKeys();
    if (keys.length === 0) {
      const fb = buildLocalFallbackMovie(scriptText, targetMinutes);
      return NextResponse.json({ ok: true, ...fb, totalDurationSec: targetSec, fallback: true });
    }

    const prompt = `You are an elite Hollywood & Arabic Documentary Film Director.
Convert the user's script/story below into a COMPLETE, continuous ${targetMinutes}-minute (${targetSec} seconds total) cinematic movie divided into EXACTLY ${desiredScenes} scenes (each around ${avgDur} seconds so the total duration is AT LEAST ${targetSec} seconds, strictly exceeding 5 minutes / 300 seconds!).

Visual Style: ${styleMode}
Language of narration & captions: ${isEn ? "English" : "Arabic (Egyptian/Clear Modern Arabic matching the script tone)"}

RULES:
1. Preserve the user's script storyline faithfully; if the input is short, expand it richly into a gripping full ${targetMinutes}-minute screenplay with 5 dramatic chapters.
2. NEVER mention background music — sound design is strictly pure cinema SFX (whoosh, riser, boom, shutter, pop).
3. For EVERY scene, provide a vivid, concrete English "visualPromptEn" (16-28 words, NO text/letters in image) describing the exact cinematic shot, environment, lighting, and subject.
4. Return ONLY valid JSON matching this exact schema:
{
  "movieTitle": "Short cinematic title",
  "chapters": ["Chapter 1", "Chapter 2", "Chapter 3", "Chapter 4", "Chapter 5"],
  "scenes": [
    {
      "sceneNumber": 1,
      "chapterTitle": "Chapter 1",
      "durationSec": ${avgDur},
      "narration": "Full engaging narration lines spoken during this ${avgDur}s scene",
      "captionShort": "Punchy 4-9 word subtitle hook for on-screen display",
      "visualPromptEn": "Vivid English cinematic movie frame description without any text",
      "cameraMotion": "kenBurnsPro",
      "transitionOut": "dissolve",
      "sfxCue": "whoosh"
    }
  ]
}

USER SCRIPT / STORY:
${scriptText}`;

    for (let k = 0; k < Math.min(3, keys.length); k++) {
      try {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${keys[k]}`;
        const ctrl = new AbortController();
        const timer = setTimeout(() => ctrl.abort(), 35000);
        const res = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: ctrl.signal,
          body: JSON.stringify({
            contents: [{ role: "user", parts: [{ text: prompt }] }],
            generationConfig: {
              responseMimeType: "application/json",
              temperature: 0.65,
              maxOutputTokens: 8192,
            },
          }),
        });
        clearTimeout(timer);
        if (!res.ok) continue;

        const data = await res.json();
        const rawText = String(data?.candidates?.[0]?.content?.parts?.[0]?.text || "")
          .trim()
          .replace(/^```json\s*/i, "")
          .replace(/```$/i, "")
          .trim();

        const parsed = JSON.parse(rawText);
        if (Array.isArray(parsed?.scenes) && parsed.scenes.length >= 10) {
          const normalized: MovieSceneBlueprintV99[] = parsed.scenes.map(
            (s: Record<string, unknown>, idx: number) => ({
              sceneNumber: idx + 1,
              chapterTitle: String(s.chapterTitle || "فصل سينمائي"),
              durationSec: Math.max(10, Math.min(20, Number(s.durationSec) || avgDur)),
              narration: String(s.narration || s.captionShort || ""),
              captionShort: String(s.captionShort || s.narration || "").slice(0, 72),
              visualPromptEn: String(
                s.visualPromptEn ||
                  "Cinematic 8K film still, dramatic lighting, atmospheric storytelling, no text"
              ),
              cameraMotion: CAMERA_CYCLE[idx % CAMERA_CYCLE.length],
              transitionOut: TRANS_CYCLE[idx % TRANS_CYCLE.length],
              sfxCue: SFX_CYCLE[idx % SFX_CYCLE.length],
            })
          );

          // Guarantee total duration strictly exceeds 305 seconds (5+ minutes!)
          let totalSec = normalized.reduce((acc, s) => acc + s.durationSec, 0);
          if (totalSec < 305) {
            const boost = Number((312 / totalSec).toFixed(2));
            for (let i = 0; i < normalized.length; i++) {
              normalized[i].durationSec = Number((normalized[i].durationSec * boost).toFixed(1));
            }
            totalSec = normalized.reduce((acc, s) => acc + s.durationSec, 0);
          }

          const chapters =
            Array.isArray(parsed.chapters) && parsed.chapters.length > 0
              ? parsed.chapters.map(String)
              : Array.from(new Set(normalized.map((s) => s.chapterTitle)));

          return NextResponse.json({
            ok: true,
            movieTitle: String(parsed.movieTitle || "فيلم ومضة السينمائي"),
            chapters,
            scenes: normalized,
            totalDurationSec: Math.round(totalSec),
          });
        }
      } catch {
        // try next key
      }
    }

    // Fallback guarantees 5+ minute movie even under API congestion
    const fb = buildLocalFallbackMovie(scriptText, targetMinutes);
    return NextResponse.json({
      ok: true,
      ...fb,
      totalDurationSec: Math.round(fb.scenes.reduce((a, b) => a + b.durationSec, 0)),
      fallback: true,
    });
  } catch (err) {
    console.error("script-to-movie-v99 error:", err);
    return NextResponse.json(
      { ok: false, error: "تعذر تجهيز مخطط الفيلم حالياً، جرب مرة تانية" },
      { status: 500 }
    );
  }
}
