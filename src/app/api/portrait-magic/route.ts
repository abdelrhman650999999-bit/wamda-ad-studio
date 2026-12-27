export const maxDuration = 60;
import { NextRequest, NextResponse } from "next/server";
import { getRotatingGeminiAI, pickGeminiApiKey } from "@/lib/geminiKeyPool";

const ALLOWED_PRESETS = [
  "dubaiGold",
  "hollywood",
  "executive",
  "leicaNoir",
  "goldenHour",
  "applePure",
  "neonStudio",
  "film35",
];

const ALLOWED_RIMS = ["none", "gold", "cyber", "sunset"];

export async function POST(req: NextRequest) {
  try {
    const apiKey = pickGeminiApiKey();
    if (!apiKey) {
      return NextResponse.json({ error: "GEMINI_API_KEY missing" }, { status: 500 });
    }
    const { imageBase64, imageMimeType, adLang } = await req.json();
    if (!imageBase64) {
      return NextResponse.json({ error: "Missing portrait image" }, { status: 400 });
    }
    const isEn = adLang === "en";
    const genAI = getRotatingGeminiAI();
    const model = genAI.getGenerativeModel({
      model: "gemini-3.5-flash-lite",
      generationConfig: { responseMimeType: "application/json" },
    });

    const prompt = isEn
      ? `You are a world-class celebrity portrait photographer & Lightroom master retoucher.
Inspect this personal portrait photo (lighting, exposure, skin tone, shadows, mood) and return the EXACT optimal luxury retouch settings + a short classy Instagram/LinkedIn caption matching the photo's vibe.
Return ONLY valid JSON:
{
  "preset": "one of: dubaiGold | hollywood | executive | leicaNoir | goldenHour | applePure | neonStudio | film35",
  "brightness": 106,
  "contrast": 115,
  "saturation": 112,
  "warmth": 10,
  "skinGlow": 28,
  "clarity": 32,
  "bokeh": 28,
  "vignette": 34,
  "rimLight": "one of: none | gold | cyber | sunset",
  "tip": "1 short flattering pro photographer note explaining what was enhanced",
  "caption": "1 classy, confident, short social media caption (with 1 subtle emoji) matching this portrait"
}`
      : `أنت مصور بورتريه عالمي وخبير ريتاتش Lightroom للصور الشخصية الفخمة.
افحص الصورة الشخصية دي (الإضاءة، التعريض، لون البشرة، الظلال، والجو العام) واختار أدق إعدادات تعديل فخمة تطلعها بأعلى جودة، مع كتابة كابشن قصير فخم وجذاب مناسب للصورة (للإنستجرام أو الواتساب).
أرجع JSON فقط بهذا الشكل الدقيق:
{
  "preset": "قيمة واحدة فقط من: dubaiGold | hollywood | executive | leicaNoir | goldenHour | applePure | neonStudio | film35",
  "brightness": 106,
  "contrast": 115,
  "saturation": 112,
  "warmth": 10,
  "skinGlow": 28,
  "clarity": 32,
  "bokeh": 28,
  "vignette": 34,
  "rimLight": "قيمة واحدة فقط من: none | gold | cyber | sunset",
  "tip": "جملة قصيرة مشجعة واحترافية بالعربية تشرح التعديل اللي اتعمل عشان تطلع الصورة فخمة",
  "caption": "كابشن قصير فخم وواثق بالعربية (بإيموجي واحد راقي) مناسب لنشر الصورة على إنستجرام أو واتساب"
}`;

    const res = await model.generateContent([
      prompt,
      {
        inlineData: {
          data: String(imageBase64),
          mimeType: String(imageMimeType || "image/jpeg"),
        },
      },
    ]);

    const raw = res.response
      .text()
      .trim()
      .replace(/^```json\s*/i, "")
      .replace(/```$/i, "")
      .trim();
    const data = JSON.parse(raw);

    const clamp = (val: unknown, min: number, max: number, fb: number) => {
      const n = Number(val);
      if (Number.isNaN(n)) return fb;
      return Math.max(min, Math.min(max, Math.round(n)));
    };

    return NextResponse.json({
      preset: ALLOWED_PRESETS.includes(data.preset) ? data.preset : "dubaiGold",
      brightness: clamp(data.brightness, 75, 130, 106),
      contrast: clamp(data.contrast, 85, 140, 115),
      saturation: clamp(data.saturation, 0, 145, 112),
      warmth: clamp(data.warmth, -30, 35, 10),
      skinGlow: clamp(data.skinGlow, 0, 70, 26),
      clarity: clamp(data.clarity, 0, 80, 30),
      bokeh: clamp(data.bokeh, 0, 70, 25),
      vignette: clamp(data.vignette, 0, 75, 32),
      rimLight: ALLOWED_RIMS.includes(data.rimLight) ? data.rimLight : "gold",
      tip: String(
        data.tip ||
          (isEn
            ? "Balanced studio lighting, DSLR depth & golden skin radiance applied."
            : "تم ضبط الإضاءة الاستوديو وعزل الخلفية وتنعيم البشرة بلمسة فخمة.")
      ),
      caption: String(
        data.caption ||
          (isEn ? "Built for the next level. ✨" : "الهدوء قوة… والنتائج بتتكلم. ✨")
      ),
    });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Portrait magic failed" },
      { status: 500 }
    );
  }
}
