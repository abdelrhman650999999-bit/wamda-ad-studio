import { NextRequest, NextResponse } from "next/server";
import { getGeminiApiKeys } from "@/lib/geminiKeyPool";

export const maxDuration = 45;

function parseJsonStrict(raw: string): unknown {
  const clean = raw.replace(/```json/gi, "").replace(/```/g, "").trim();
  const s = clean.indexOf("{");
  const e = clean.lastIndexOf("}");
  if (s === -1 || e === -1 || e <= s) throw new Error("Invalid AI JSON");
  return JSON.parse(clean.slice(s, e + 1));
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const mode = String(body.mode || "slides");
    const topic = String(body.topic || "").trim().slice(0, 3500);
    const lang = String(body.lang || "ar");
    const count = Math.max(4, Math.min(15, Number(body.count || 7)));

    if (!topic) {
      return NextResponse.json({ ok: false, error: "اكتب الموضوع أو النص أولاً" }, { status: 400 });
    }

    const keys = getGeminiApiKeys();
    if (keys.length === 0) {
      return NextResponse.json({ ok: false, error: "Missing GEMINI_API_KEY" }, { status: 500 });
    }

    const langRule =
      lang === "en"
        ? "Write all content in crisp, executive English."
        : "اكتب المحتوى بالكامل بلغة عربية عصرية واضحة ومبهرة وجذابة.";

    let prompt = "";
    if (mode === "slides") {
      prompt = `Design a world-class ${count}-slide PowerPoint presentation about: "${topic}". ${langRule}
Return ONLY valid JSON:
{"deckTitle":"...","subtitle":"...","slides":[{"layout":"cover"|"bullets"|"stats"|"compare"|"closing","title":"...","subtitle":"...","bullets":["..."],"stats":[{"value":"85%","label":"..."}],"leftTitle":"...","leftPoints":["..."],"rightTitle":"...","rightPoints":["..."],"speakerNote":"..."}]}
Slide 1 must be "cover", last slide "closing", middle slides varied across "bullets", "stats", and "compare".`;
    } else if (mode === "pdf") {
      prompt = `Design a print-ready A4 PDF document/guide about: "${topic}". ${langRule}
Return ONLY valid JSON:
{"docTitle":"...","subtitle":"...","badge":"دليل احترافي","executiveSummary":"...","sections":[{"heading":"...","body":"...","bullets":["..."],"callout":"..."}],"tableHeaders":["البند","الشرح","التطبيق"],"tableRows":[["...","...","..."]],"conclusion":"..."}
Include 4 rich sections.`;
    } else if (mode === "infographic") {
      prompt = `Design a scannable vertical infographic about: "${topic}". ${langRule}
Return ONLY valid JSON:
{"title":"...","subtitle":"...","heroStats":[{"value":"90%","label":"..."},{"value":"3x","label":"..."},{"value":"5 د","label":"..."}],"steps":[{"icon":"🚀","title":"...","desc":"..."}],"takeaway":"..."}
Include 5 crisp steps.`;
    } else {
      prompt = `Create an interactive exam with ${count} questions (mix of mcq with 4 options and tf with 2 options) about: "${topic}". ${langRule}
Return ONLY valid JSON:
{"examTitle":"...","subject":"...","durationMin":15,"questions":[{"id":1,"type":"mcq"|"tf","question":"...","options":["..."],"correctIndex":0,"explanation":"..."}]}`;
    }

    const models = ["gemini-3.5-flash-lite", "gemini-2.5-flash"];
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
                temperature: 0.65,
                maxOutputTokens: 4096,
                responseMimeType: "application/json",
              },
            }),
          });
          if (!res.ok) {
            lastErr = `Status ${res.status}`;
            continue;
          }
          const data = await res.json();
          const txt = String(data?.candidates?.[0]?.content?.parts?.[0]?.text || "").trim();
          if (txt) {
            const parsed = parseJsonStrict(txt);
            return NextResponse.json({ ok: true, mode, data: parsed });
          }
        } catch (e: unknown) {
          lastErr = e instanceof Error ? e.message : "Network error";
        }
      }
    }

    return NextResponse.json({ ok: false, error: lastErr }, { status: 503 });
  } catch (err: unknown) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Server error" },
      { status: 500 }
    );
  }
}
