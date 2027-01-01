export const maxDuration = 45;
// Whiteboard PRO 5.0 — Pack 12 (Phases 56–60)
// AI Custom Line-Art Vector Sketch Generator (/api/whiteboard-sketch)
// Returns clean 0..100 normalized hand-drawn polylines + rich keyword fallback library

import { NextRequest, NextResponse } from "next/server";
import { callGeminiRestJSON } from "../../../lib/geminiKeyPool";

type Stroke = Array<[number, number]>;

const FALLBACK_SKETCHES: Record<string, Stroke[]> = {
  coffee: [
    [[26, 36], [28, 72], [36, 80], [60, 80], [68, 72], [70, 36], [26, 36]],
    [[70, 44], [82, 46], [82, 62], [69, 64]],
    [[20, 84], [76, 84]],
    [[38, 28], [35, 18], [40, 12]],
    [[50, 26], [48, 16], [53, 10]],
    [[60, 28], [58, 19], [62, 13]],
  ],
  perfume: [
    [[32, 38], [68, 38], [72, 82], [28, 82], [32, 38]],
    [[42, 38], [42, 26], [58, 26], [58, 38]],
    [[40, 26], [40, 16], [60, 16], [60, 26]],
    [[38, 52], [62, 52], [62, 68], [38, 68], [38, 52]],
    [[44, 60], [56, 60]],
  ],
  laptop: [
    [[22, 24], [78, 24], [78, 62], [22, 62], [22, 24]],
    [[27, 30], [73, 30], [73, 56], [27, 56], [27, 30]],
    [[14, 62], [86, 62], [90, 74], [10, 74], [14, 62]],
    [[42, 68], [58, 68]],
  ],
  car: [
    [[16, 62], [22, 44], [36, 34], [64, 34], [78, 46], [86, 62], [16, 62]],
    [[30, 46], [38, 38], [60, 38], [70, 46], [30, 46]],
    [[24, 66], [30, 60], [36, 66], [30, 72], [24, 66]],
    [[64, 66], [70, 60], [76, 66], [70, 72], [64, 66]],
    [[12, 74], [88, 74]],
  ],
  house: [
    [[18, 48], [50, 18], [82, 48]],
    [[26, 46], [26, 82], [74, 82], [74, 46]],
    [[44, 82], [44, 58], [56, 58], [56, 82]],
    [[32, 54], [40, 54], [40, 64], [32, 64], [32, 54]],
    [[60, 54], [68, 54], [68, 64], [60, 64], [60, 54]],
  ],
  gift: [
    [[24, 42], [76, 42], [76, 82], [24, 82], [24, 42]],
    [[20, 32], [80, 32], [80, 42], [20, 42], [20, 32]],
    [[50, 32], [50, 82]],
    [[50, 32], [36, 18], [46, 16], [50, 32]],
    [[50, 32], [64, 18], [54, 16], [50, 32]],
  ],
  crown: [
    [[18, 72], [22, 32], [38, 50], [50, 22], [62, 50], [78, 32], [82, 72], [18, 72]],
    [[22, 78], [78, 78]],
  ],
  moon: [
    [[62, 18], [42, 24], [30, 42], [32, 64], [48, 80], [68, 82], [54, 72], [46, 54], [50, 34], [62, 18]],
    [[72, 28], [75, 36], [83, 36], [76, 41], [79, 49], [72, 44], [65, 49], [68, 41], [61, 36], [69, 36], [72, 28]],
  ],
  diamond: [
    [[28, 28], [72, 28], [86, 46], [50, 84], [14, 46], [28, 28]],
    [[14, 46], [86, 46]],
    [[28, 28], [38, 46], [50, 84]],
    [[72, 28], [62, 46], [50, 84]],
    [[38, 46], [50, 28], [62, 46]],
  ],
};

function pickFallbackSketch(prompt: string): Stroke[] {
  const p = prompt.toLowerCase();
  if (/coffee|قهوة|كافيه|شاي|كوب|مج/.test(p)) return FALLBACK_SKETCHES.coffee;
  if (/perfume|عطر|برفان|عود|مسك/.test(p)) return FALLBACK_SKETCHES.perfume;
  if (/laptop|لابتوب|كمبيوتر|برمجة|كود|موقع/.test(p)) return FALLBACK_SKETCHES.laptop;
  if (/car|سيارة|عربية|موتور|شحن/.test(p)) return FALLBACK_SKETCHES.car;
  if (/house|home|بيت|عقار|شقة|منزل/.test(p)) return FALLBACK_SKETCHES.house;
  if (/gift|هدية|عرض|خصم|بوكس/.test(p)) return FALLBACK_SKETCHES.gift;
  if (/crown|تاج|ملك|فخامة|vip|مميز/.test(p)) return FALLBACK_SKETCHES.crown;
  if (/moon|هلال|رمضان|قمر|ليل/.test(p)) return FALLBACK_SKETCHES.moon;
  return FALLBACK_SKETCHES.diamond;
}

function sanitizeStrokes(raw: unknown): Stroke[] {
  if (!Array.isArray(raw)) return [];
  const out: Stroke[] = [];
  for (const s of raw.slice(0, 14)) {
    if (!Array.isArray(s) || s.length < 2) continue;
    const pts: Stroke = [];
    for (const pt of s.slice(0, 32)) {
      if (Array.isArray(pt) && pt.length >= 2) {
        const x = Number(pt[0]);
        const y = Number(pt[1]);
        if (Number.isFinite(x) && Number.isFinite(y)) {
          pts.push([Math.max(5, Math.min(95, Math.round(x))), Math.max(5, Math.min(95, Math.round(y)))]);
        }
      }
    }
    if (pts.length >= 2) out.push(pts);
  }
  return out;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const prompt = String(body?.prompt || "").trim();
    if (!prompt) {
      return NextResponse.json({ error: "Missing sketch prompt" }, { status: 400 });
    }

    try {
      const { data, modelUsed } = await callGeminiRestJSON<{ strokes?: unknown }>({
        systemInstruction:
          "You are a minimalist whiteboard line-art vector illustrator. Return ONLY JSON with key `strokes`: an array of 4 to 10 polylines, where each polyline is an array of [x, y] integer coordinates inside 10..90 representing a clean, recognizable hand-drawn icon sketch of the requested object.",
        prompt: `Draw a clean minimalist whiteboard sketch icon of: "${prompt}".
Return JSON: { "strokes": [ [[x1,y1],[x2,y2],...], ... ] }`,
        temperature: 0.4,
        timeoutMs: 16_000,
      });

      const clean = sanitizeStrokes(data?.strokes);
      if (clean.length >= 2) {
        return NextResponse.json({ source: "ai", modelUsed, strokes: clean });
      }
    } catch {
      // fall through cleanly to keyword vector fallback
    }

    return NextResponse.json({
      source: "procedural-fallback",
      strokes: pickFallbackSketch(prompt),
    });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
