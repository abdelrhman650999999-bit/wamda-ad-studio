import { NextRequest, NextResponse } from "next/server";
import { getGeminiApiKeys } from "@/lib/geminiKeyPool";

export const maxDuration = 60;

// ============================================================================
// WAMDA AD STUDIO V98 — AI HERO FACE-CONSISTENT SCENE GENERATOR (/api/face-scene-v98)
// Takes user's uploaded face photo + ANY creative scene prompt (Arabic or English)
// and generates 1 or 3 cinematic movie frames starring the user's EXACT likeness
// via Gemini Native Multimodal Image Generation (multi-key failover).
// ============================================================================

async function fetchWithTimeout(
  url: string,
  init: RequestInit,
  timeoutMs: number
): Promise<Response> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: ctrl.signal });
  } finally {
    clearTimeout(timer);
  }
}

const STYLE_DIRECTIVES: Record<string, string> = {
  hollywoodAction:
    "Hollywood IMAX blockbuster action movie still, dramatic orange-and-teal volumetric lighting, flying sparks, lens flare, rain-slicked city street, 85mm anamorphic lens, ultra-photorealistic",
  luxuryDubai:
    "Ultra-luxury Dubai golden-hour editorial film still, futuristic skyline, sleek matte-black supercar, tailored suit, warm cinematic sunlight, magazine-cover photography, 8K photorealistic",
  cyberpunkNeon:
    "Futuristic cyberpunk sci-fi cinema still, glowing cyan and magenta neon reflections, sleek tactical jacket, holographic rain city at night, Blade Runner 2049 cinematography, photorealistic",
  historicalEpic:
    "Monumental epic historical cinema still, ancient Egyptian / desert kingdom grandeur, dramatic golden sunbeams, ornate royal armor and cloak, sweeping dust atmosphere, Ridley Scott film lighting, photorealistic",
  stadiumHero:
    "World Cup championship stadium night match cinema still, blinding stadium floodlights, roaring blurred crowd, dramatic rain and sweat detail, sports Nike commercial photography, ultra-sharp",
  astronautSpace:
    "Interstellar sci-fi movie still, detailed high-tech space suit with clear visor showing the face clearly, glowing Earth and nebula reflection, dramatic rim lighting, IMAX 70mm photorealistic",
  anime3d:
    "High-budget 3D Unreal Engine 5 stylized cinematic feature film still, dramatic rim lighting, expressive hyper-detailed character closely resembling the reference face, vibrant atmosphere",
  customFree:
    "Masterpiece theatrical cinema still, ultra-photorealistic 8K photography, dramatic natural lighting, shallow depth of field, IMAX 70mm film color grading",
};

const SHOT_ANGLES = [
  {
    shotLabel: "مشهد 1 — لقطة سينمائية واسعة",
    anglePrompt: "Wide cinematic establishing action shot, dynamic full-environment composition, dramatic depth",
    cameraMotion: "kenBurnsPro",
    transitionOut: "whip",
  },
  {
    shotLabel: "مشهد 2 — لقطة متوسطة درامية",
    anglePrompt: "Dynamic medium hero shot at slight low-angle Dutch tilt, intense cinematic motion energy",
    cameraMotion: "zoomSpinIn",
    transitionOut: "flash",
  },
  {
    shotLabel: "مشهد 3 — كلوز أب بطولي",
    anglePrompt: "Dramatic close-up hero portrait shot with crisp facial detail, glowing rim light, cinematic bokeh background",
    cameraMotion: "shakeBeat",
    transitionOut: "glitchCut",
  },
];

async function expandScenePromptToEnglish(
  rawPrompt: string,
  styleKey: string,
  keys: string[]
): Promise<string> {
  const cleaned = rawPrompt.trim();
  const baseStyle = STYLE_DIRECTIVES[styleKey] || STYLE_DIRECTIVES.customFree;
  if (!cleaned) return baseStyle;

  if (!/[\u0600-\u06FF]/.test(cleaned)) {
    return `${cleaned}. ${baseStyle}`;
  }

  for (let k = 0; k < Math.min(2, keys.length); k++) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${keys[k]}`;
      const res = await fetchWithTimeout(
        url,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [
              {
                role: "user",
                parts: [
                  {
                    text: `Translate and expand this Arabic movie scene description into ONE vivid, concrete English cinematography prompt (max 45 words, NO text or watermarks in the image). Keep the user's exact requested action, outfit, setting, and mood faithful. Return ONLY the English prompt text, nothing else.\n\nArabic scene: ${cleaned}`,
                  },
                ],
              },
            ],
            generationConfig: { temperature: 0.4, maxOutputTokens: 120 },
          }),
        },
        7000
      );
      if (res.ok) {
        const data = await res.json();
        const txt = String(data?.candidates?.[0]?.content?.parts?.[0]?.text || "").trim();
        if (txt.length > 8) {
          return `${txt}. ${baseStyle}`;
        }
      }
    } catch {
      // try next key
    }
  }
  return `${cleaned}. ${baseStyle}`;
}

async function generateOneFaceScene(
  faceBase64: string,
  faceMimeType: string,
  fullPrompt: string,
  keys: string[]
): Promise<{ dataUrl: string; engine: string } | null> {
  const imgModels = [
    "gemini-2.5-flash-image",
    "gemini-3.1-flash-image",
    "gemini-3.1-flash-lite-image",
  ];

  for (let k = 0; k < Math.min(3, keys.length); k++) {
    for (let m = 0; m < imgModels.length; m++) {
      try {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${imgModels[m]}:generateContent?key=${keys[k]}`;
        const res = await fetchWithTimeout(
          url,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              contents: [
                {
                  role: "user",
                  parts: [
                    {
                      inlineData: {
                        mimeType: faceMimeType || "image/jpeg",
                        data: faceBase64,
                      },
                    },
                    { text: fullPrompt },
                  ],
                },
              ],
              generationConfig: { responseModalities: ["IMAGE", "TEXT"] },
            }),
          },
          22000
        );
        if (!res.ok) continue;
        const data = await res.json();
        const parts = data?.candidates?.[0]?.content?.parts || [];
        for (let p = 0; p < parts.length; p++) {
          const inline = parts[p]?.inlineData;
          if (inline?.data && inline?.mimeType && inline.mimeType.indexOf("image/") === 0) {
            return {
              dataUrl: `data:${inline.mimeType};base64,${inline.data}`,
              engine: imgModels[m],
            };
          }
        }
      } catch {
        // failover to next model/key
      }
    }
  }
  return null;
}

export async function POST(req: NextRequest) {
  try {
    const keys = getGeminiApiKeys();
    if (!keys || keys.length === 0) {
      return NextResponse.json(
        { ok: false, error: "مفتاح GEMINI_API_KEY غير مضبوط على السيرفر" },
        { status: 500 }
      );
    }

    const body = await req.json();
    const faceBase64 = String(body.faceBase64 || "").replace(/^data:image\/[^;]+;base64,/, "");
    const faceMimeType = String(body.faceMimeType || "image/jpeg");
    const scenePrompt = String(body.scenePrompt || "").slice(0, 600);
    const stylePreset = String(body.stylePreset || "hollywoodAction");
    const ratio = String(body.ratio || "9:16");
    const sceneCount = Math.max(1, Math.min(3, Number(body.sceneCount) || 1));

    if (!faceBase64 || faceBase64.length < 100) {
      return NextResponse.json(
        { ok: false, error: "ارفع صورتك الشخصية الأول عشان أركّبلك المشهد بملامحك بالظبط" },
        { status: 400 }
      );
    }

    const expandedEnglish = await expandScenePromptToEnglish(scenePrompt, stylePreset, keys);
    const ratioHint =
      ratio === "9:16"
        ? "vertical 9:16 portrait movie frame"
        : ratio === "1:1"
        ? "square 1:1 cinematic frame"
        : ratio === "4:5"
        ? "4:5 vertical cinematic portrait frame"
        : "widescreen 16:9 IMAX movie frame";

    const identityLock =
      "CRITICAL IDENTITY PRESERVATION: The main protagonist in this generated scene MUST be the EXACT same person from the attached reference photo — preserve their exact facial structure, eyes, nose, mouth, skin tone, hair/beard style, and unmistakable real likeness. Seamless photorealistic integration with matching scene lighting on the face. Strictly NO text, NO letters, NO watermarks, NO logos.";

    const shotsToMake = SHOT_ANGLES.slice(0, sceneCount);
    const results = await Promise.all(
      shotsToMake.map(async (shot, idx) => {
        const finalPrompt = `${identityLock} Frame aspect: ${ratioHint}. Camera angle: ${shot.anglePrompt}. Scene description: ${expandedEnglish}`;
        const out = await generateOneFaceScene(faceBase64, faceMimeType, finalPrompt, keys);
        if (!out) return null;
        return {
          id: `hero-v98-${Date.now()}-${idx}`,
          dataUrl: out.dataUrl,
          engine: out.engine,
          title: shot.shotLabel,
          cameraMotion: shot.cameraMotion,
          transitionOut: shot.transitionOut,
        };
      })
    );

    const validScenes = results.filter((x): x is NonNullable<typeof x> => Boolean(x));
    if (validScenes.length === 0) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "تعذر توليد المشهد حالياً (قد يكون بسبب ضغط على خدمة الصور أو صياغة المشهد). جرّب وصفاً سينمائياً واضحاً أو صورة أوضح للوجه.",
        },
        { status: 502 }
      );
    }

    return NextResponse.json({
      ok: true,
      scenes: validScenes,
      engine: validScenes[0].engine,
    });
  } catch (err) {
    console.error("face-scene-v98 error:", err);
    return NextResponse.json(
      { ok: false, error: "حدث خطأ غير متوقع أثناء توليد المشهد" },
      { status: 500 }
    );
  }
}
