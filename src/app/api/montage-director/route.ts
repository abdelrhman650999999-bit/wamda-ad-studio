export const maxDuration = 60;
import { NextRequest, NextResponse } from "next/server";
import { getRotatingGeminiAI, pickGeminiApiKey } from "@/lib/geminiKeyPool";

const FALLBACK_MODELS = ["gemini-3.5-flash-lite", "gemini-3.8-flash", "gemini-2.5-flash-lite"];

function buildLocalSmartFallback(topic: string, dur: number, clipCount: number, isEn: boolean) {
  const count = Math.max(3, Math.min(6, Math.round(dur / 3.2)));
  const slice = dur / count;
  const arTexts = [
    topic ? `🔥 ${topic.slice(0, 28)}` : "🔥 ركّز في اللي جاي ده!",
    "⚡ السر اللي محدش بيقولهولك",
    "💎 خطوة واحدة هتفرق معاك",
    "🚀 النتيجة هتتصدم منها",
    "✨ جرّبها النهارده وشوف الفرق",
    "👇 احفظ الفيديو ده عندك",
  ];
  const enTexts = [
    topic ? `🔥 ${topic.slice(0, 28)}` : "🔥 Watch this closely!",
    "⚡ The secret nobody tells you",
    "💎 One step changes everything",
    "🚀 Wait for the final result",
    "✨ Try this today & see",
    "👇 Save this for later",
  ];
  const styles = ["hormozi", "gold", "neon", "hormozi", "gold", "lowerThird"];
  const anims = ["karaoke", "bouncePop", "zoomBurst", "slideUp", "karaoke", "glowWave"];
  const motions = ["zoomIn", "zoomOut", "zoomPunch", "zoomOutPunch", "panRight", "zoomIn"];

  const timedCaptions = [];
  for (let i = 0; i < count; i++) {
    timedCaptions.push({
      startSec: Number((i * slice).toFixed(2)),
      endSec: Number(Math.min(dur, (i + 1) * slice - 0.08).toFixed(2)),
      text: isEn ? enTexts[i % enTexts.length] : arTexts[i % arTexts.length],
      style: styles[i % styles.length],
      anim: anims[i % anims.length],
    });
  }

  const perClipMotions = [];
  const totalClips = Math.max(1, clipCount);
  for (let i = 0; i < totalClips; i++) {
    perClipMotions.push(motions[i % motions.length]);
  }

  return {
    recommendedLut: "tealOrange",
    recommendedV69Lut: "viralCrisp",
    recommendedVfx: "goldDust",
    recommendedTransition: "whip",
    recommendedSticker: "watchEnd",
    recommendedCaptionAnim: "karaoke",
    cinemaBars: false,
    brightness: 105,
    contrast: 118,
    saturation: 124,
    vignette: 26,
    perClipMotions,
    timedCaptions,
    voiceoverScript: isEn
      ? `Here is the fastest way to level up ${topic || "your results"}. Watch every second until the end.`
      : `دي أسرع وأقوى طريقة بخصوص ${topic || "الموضوع ده"}.. كمّل الفيديو للآخر عشان تعرف السر الكامل.`,
    proTip: isEn
      ? "Auto-applied alternating Zoom-In/Out, Hollywood grading, synced captions & cinema SFX (Zero Music)."
      : "تم تطبيق زووم إن وأوت متبادل + ألوان سينما + كابشن متزامن + مؤثرات صوتية تلقائية (بدون موسيقى).",
  };
}

export async function POST(req: NextRequest) {
  let topic = "";
  let dur = 12;
  let clipCount = 3;
  let isEn = false;

  try {
    const body = await req.json();
    topic = String(body.topic || "").trim();
    clipCount = Math.max(1, Math.min(20, Number(body.clipCount) || 3));
    dur = Math.max(4, Math.min(120, Number(body.totalDuration) || 12));
    const dialect = String(body.dialect || "egyptian");
    const adLang = String(body.adLang || "ar");
    const vibe = String(body.vibe || "");
    isEn = adLang === "en";

    const apiKey = pickGeminiApiKey();
    if (!apiKey) {
      return NextResponse.json(buildLocalSmartFallback(topic, dur, clipCount, isEn));
    }

    const genAI = getRotatingGeminiAI();
    const prompt = isEn
      ? `You are a World-Class CapCut Pro & Premiere Pro 1-Tap Auto-Montage AI Director.
Design a complete 1-tap automated montage blueprint for a ${dur.toFixed(1)}-second video (${clipCount} clips):
Topic / Story: ${topic || "High-retention viral video"}
Style / Vibe: ${vibe || "Fast viral retention montage"}

Return ONLY valid JSON matching this exact schema:
{
  "recommendedLut": "tealOrange",
  "recommendedV69Lut": "viralCrisp",
  "recommendedVfx": "goldDust",
  "recommendedTransition": "whip",
  "recommendedSticker": "watchEnd",
  "recommendedCaptionAnim": "karaoke",
  "cinemaBars": false,
  "brightness": 105,
  "contrast": 118,
  "saturation": 124,
  "vignette": 26,
  "perClipMotions": ["zoomIn", "zoomOut", "zoomPunch"],
  "timedCaptions": [
    {
      "startSec": 0,
      "endSec": 2.5,
      "text": "Short punchy 3-5 word hook",
      "style": "hormozi",
      "anim": "karaoke"
    }
  ],
  "voiceoverScript": "Natural spoken narration matching ${dur.toFixed(0)} seconds without emojis.",
  "proTip": "One crisp editing summary."
}
Allowed values:
- recommendedLut: "original", "tealOrange", "golden", "cinema", "cyber", "vintage", "noir", "vivid"
- recommendedV69Lut: "natural", "tealOrange", "warmGolden", "cyberNeon", "noirCinema", "viralCrisp"
- recommendedVfx: "none", "goldDust", "filmGrain", "lightLeaks", "pulseBorder", "vhsRetro"
- recommendedTransition: "dissolve", "zoom", "zoomOut", "spinZoom", "whip", "flash", "lightLeak", "shutter"
- recommendedSticker: "none", "watchEnd", "proTip", "new2026", "subscribe", "topSecret"
- recommendedCaptionAnim / anim: "karaoke", "typewriter", "bouncePop", "slideUp", "zoomBurst", "glowWave"
- perClipMotions: array of ${clipCount} alternating items from: "zoomIn", "zoomOut", "zoomPunch", "zoomOutPunch", "panLeft", "panRight"
- timedCaptions: 4 to 7 sequential non-overlapping captions covering 0 to ${dur.toFixed(1)}s. style from: "hormozi", "gold", "neon", "lowerThird".`
      : `أنت مخرج مونتاج ذكي بمستوى CapCut Pro و Premiere Pro ومهمتك مونتاج الفيديو بالكامل بضغطة واحدة.
صمّم خطة مونتاج شاملة لفيديو مدته ${dur.toFixed(1)} ثانية (عدد المقاطع: ${clipCount}):
الموضوع: ${topic || "فيديو فيرال جذاب"}
الأسلوب: ${vibe || "مونتاج سريع فيرال يخطف الانتباه"}
اللهجة: ${dialect}

أرجع JSON فقط بهذا الشكل الدقيق (بدون أي نص خارج JSON):
{
  "recommendedLut": "tealOrange",
  "recommendedV69Lut": "viralCrisp",
  "recommendedVfx": "goldDust",
  "recommendedTransition": "whip",
  "recommendedSticker": "watchEnd",
  "recommendedCaptionAnim": "karaoke",
  "cinemaBars": false,
  "brightness": 105,
  "contrast": 118,
  "saturation": 124,
  "vignette": 26,
  "perClipMotions": ["zoomIn", "zoomOut", "zoomPunch"],
  "timedCaptions": [
    {
      "startSec": 0,
      "endSec": 2.5,
      "text": "جملة كابشن قوية 3 إلى 5 كلمات",
      "style": "hormozi",
      "anim": "karaoke"
    }
  ],
  "voiceoverScript": "نص تعليق صوتي بشري طبيعي متناسق مع مدة ${dur.toFixed(0)} ثانية بدون إيموجي.",
  "proTip": "ملخص قصير للمونتاج المطبق."
}
القيم المسموحة فقط:
- recommendedLut: "original", "tealOrange", "golden", "cinema", "cyber", "vintage", "noir", "vivid"
- recommendedV69Lut: "natural", "tealOrange", "warmGolden", "cyberNeon", "noirCinema", "viralCrisp"
- recommendedVfx: "none", "goldDust", "filmGrain", "lightLeaks", "pulseBorder", "vhsRetro"
- recommendedTransition: "dissolve", "zoom", "zoomOut", "spinZoom", "whip", "flash", "lightLeak", "shutter"
- recommendedSticker: "none", "watchEnd", "proTip", "new2026", "subscribe", "topSecret"
- recommendedCaptionAnim / anim: "karaoke", "typewriter", "bouncePop", "slideUp", "zoomBurst", "glowWave"
- perClipMotions: مصفوفة بطول ${clipCount} تتبادل بين "zoomIn", "zoomOut", "zoomPunch", "zoomOutPunch", "panLeft", "panRight"
- timedCaptions: من 4 إلى 7 كابشنات متتالية وغير متداخلة تغطي من 0 إلى ${dur.toFixed(1)} ثانية. style من: "hormozi", "gold", "neon", "lowerThird".`;

    for (let i = 0; i < FALLBACK_MODELS.length; i++) {
      try {
        const model = genAI.getGenerativeModel({
          model: FALLBACK_MODELS[i],
          generationConfig: { responseMimeType: "application/json" },
        });
        const res = await model.generateContent(prompt);
        const raw = res.response
          .text()
          .trim()
          .replace(/^```json\s*/i, "")
          .replace(/```$/i, "")
          .trim();
        const parsed = JSON.parse(raw);
        return NextResponse.json(parsed);
      } catch {
        // Try next model
      }
    }

    return NextResponse.json(buildLocalSmartFallback(topic, dur, clipCount, isEn));
  } catch {
    return NextResponse.json(buildLocalSmartFallback(topic, dur, clipCount, isEn));
  }
}
