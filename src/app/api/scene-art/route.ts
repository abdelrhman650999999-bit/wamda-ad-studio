import { NextRequest, NextResponse } from "next/server";
import { getGeminiApiKeys } from "@/lib/geminiKeyPool";

export const maxDuration = 30;

// ============================================================================
// V51 AI SCENE ART DIRECTOR (/api/scene-art)
// Generates custom scene artwork for Whiteboard (hand-drawn ink sketch) or
// Motion Graphics (Kurzgesagt / 3D cinematic illustration) using Multi-Key Gemini.
// Falls back cleanly to a bespoke AI-authored SVG vector scene if image quota is busy.
// ============================================================================
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const title = String(body.title || "").slice(0, 120);
    const narration = String(body.narration || "").slice(0, 350);
    const mode = String(body.mode || "motion"); // "whiteboard" | "motion"
    const ratio = String(body.ratio || "16:9");

    const keys = getGeminiApiKeys();
    if (keys.length === 0) {
      return NextResponse.json({ error: "Missing GEMINI_API_KEY" }, { status: 500 });
    }

    const imgPrompt =
      mode === "whiteboard"
        ? `Minimalist clean hand-drawn black ink whiteboard illustration on pure solid white #FFFFFF background, subtle amber/blue marker highlight accents, zero text, zero letters, clear visual metaphor for: ${title}. Context: ${narration}.`
        : `Ultra-crisp Kurzgesagt meets Apple Keynote 3D editorial vector illustration, deep cinematic dark navy background with glowing violet and cyan rim lighting, zero text, zero letters, clean focal subject representing: ${title}. Context: ${narration}.`;

    // Tier 1: Gemini Native Image Generation (multi-key failover)
    const imgModels = ["gemini-2.0-flash-exp-image-generation", "gemini-2.5-flash-image-preview"];
    for (let k = 0; k < keys.length; k++) {
      for (let m = 0; m < imgModels.length; m++) {
        try {
          const url = `https://generativelanguage.googleapis.com/v1beta/models/${imgModels[m]}:generateContent?key=${keys[k]}`;
          const res = await fetch(url, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              contents: [{ role: "user", parts: [{ text: imgPrompt }] }],
              generationConfig: { responseModalities: ["IMAGE", "TEXT"] },
            }),
          });
          if (!res.ok) continue;
          const data = await res.json();
          const parts = data?.candidates?.[0]?.content?.parts || [];
          for (let p = 0; p < parts.length; p++) {
            const inline = parts[p]?.inlineData;
            if (inline?.data && inline?.mimeType && inline.mimeType.indexOf("image/") === 0) {
              return NextResponse.json({
                dataUrl: `data:${inline.mimeType};base64,${inline.data}`,
                engine: imgModels[m],
              });
            }
          }
        } catch {
          // try next model/key
        }
      }
    }

    // Tier 2: Bespoke AI Vector SVG Artwork via Gemini 2.5 Flash (100% reliable fallback!)
    const svgW = ratio === "9:16" ? 720 : 960;
    const svgH = ratio === "9:16" ? 720 : 540;
    const svgPrompt =
      mode === "whiteboard"
        ? `Return ONLY raw valid <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${svgW} ${svgH}">...</svg> (no markdown fences, no text elements) drawing a clean, expressive hand-drawn black-ink whiteboard diagram/illustration (stroke="#1e293b" stroke-width="5" fill="none" with 2 subtle yellow/sky highlight shapes) depicting: ${title} (${narration}).`
        : `Return ONLY raw valid <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${svgW} ${svgH}">...</svg> (no markdown fences, no text elements) drawing a rich Kurzgesagt flat-vector cinematic scene with gradients and glowing geometric shapes on a dark navy backdrop depicting: ${title} (${narration}).`;

    for (let k = 0; k < keys.length; k++) {
      try {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${keys[k]}`;
        const res = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ role: "user", parts: [{ text: svgPrompt }] }],
            generationConfig: { temperature: 0.7, maxOutputTokens: 2048 },
          }),
        });
        if (!res.ok) continue;
        const data = await res.json();
        const txt = String(data?.candidates?.[0]?.content?.parts?.[0]?.text || "");
        const start = txt.indexOf("<svg");
        const end = txt.lastIndexOf("</svg>");
        if (start !== -1 && end !== -1 && end > start) {
          const cleanSvg = txt.slice(start, end + 6);
          const b64 = Buffer.from(cleanSvg, "utf-8").toString("base64");
          return NextResponse.json({
            dataUrl: `data:image/svg+xml;base64,${b64}`,
            engine: "gemini-svg-art",
          });
        }
      } catch {
        // try next key
      }
    }

    return NextResponse.json({ error: "Scene art busy" }, { status: 503 });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Scene art error" },
      { status: 500 }
    );
  }
}
