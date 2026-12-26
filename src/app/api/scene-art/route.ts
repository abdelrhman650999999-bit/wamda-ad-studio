import { NextRequest, NextResponse } from "next/server";
import { getGeminiApiKeys } from "@/lib/geminiKeyPool";

export const maxDuration = 45;

// ============================================================================
// V57 BULLETPROOF AI SCENE ART DIRECTOR (/api/scene-art)
// 4-Tier Unbreakable Pipeline (100% Free, Zero Credit Card Required):
//   Tier 1: Live 2026 Gemini Native Image Models (gemini-2.5-flash-image,
//           gemini-3.1-flash-lite-image, gemini-3.1-flash-image)
//   Tier 2: Pollinations.ai Free Server-Proxied AI Illustration (real raster)
//   Tier 3: Gemini AI Vector SVG Art (gemini-3.5-flash-lite + gemini-2.5-flash)
//           with strict XML sanitization & explicit width/height for Canvas
//   Tier 4: Openverse Creative Commons Visuals + Guaranteed Bespoke Vector Art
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

async function fetchImageAsDataUrl(url: string, timeoutMs: number): Promise<string | null> {
  try {
    const res = await fetchWithTimeout(
      url,
      {
        method: "GET",
        headers: { "User-Agent": "WamdaStudio/57.0 (https://wamda-ad-studio.vercel.app)" },
      },
      timeoutMs
    );
    if (!res.ok) return null;
    const ct = (res.headers.get("content-type") || "").toLowerCase();
    if (ct.indexOf("image/") !== 0) return null;
    const arr = await res.arrayBuffer();
    if (arr.byteLength < 3500 || arr.byteLength > 4500000) return null;
    const b64 = Buffer.from(arr).toString("base64");
    return `data:${ct.split(";")[0]};base64,${b64}`;
  } catch {
    return null;
  }
}

function sanitizeSvgForCanvas(rawSvg: string, w: number, h: number): string | null {
  const start = rawSvg.indexOf("<svg");
  const end = rawSvg.lastIndexOf("</svg>");
  if (start === -1 || end === -1 || end <= start) return null;
  let svg = rawSvg.slice(start, end + 6);
  // Remove any script tags or foreignObject for strict safety
  svg = svg.replace(/<script[\s\S]*?<\/script>/gi, "");
  svg = svg.replace(/<foreignObject[\s\S]*?<\/foreignObject>/gi, "");
  // Escape stray bare ampersands that break Chrome SVG image decoding
  svg = svg.replace(/&(?!(?:amp|lt|gt|quot|apos|#\d+|#x[\da-fA-F]+);)/g, "&amp;");
  // Ensure explicit xmlns, width, height, and viewBox on root <svg> tag
  svg = svg.replace(/<svg\b([^>]*)>/i, (_match, attrs: string) => {
    let a = String(attrs || "");
    if (!/\bxmlns\s*=/i.test(a)) a += ' xmlns="http://www.w3.org/2000/svg"';
    if (!/\bviewBox\s*=/i.test(a)) a += ` viewBox="0 0 ${w} ${h}"`;
    a = a.replace(/\bwidth\s*=\s*["'][^"']*["']/gi, "");
    a = a.replace(/\bheight\s*=\s*["'][^"']*["']/gi, "");
    a += ` width="${w}" height="${h}"`;
    return `<svg${a}>`;
  });
  return svg;
}

function buildEnglishConceptFallback(title: string, narration: string): { visual: string; keyword: string } {
  const combined = (title + " " + narration).toLowerCase();
  const rules: Array<{ re: RegExp; visual: string; keyword: string }> = [
    { re: /وقت|ساع|تأجيل|تسويف|كسل|5 دقائق|دقيق/, visual: "glowing golden hourglass and breaking chains of procrastination, person taking first energetic step", keyword: "hourglass clock productivity" },
    { re: /عقل|دماغ|تفكير|تركيز|انتباه|عادة|عادات/, visual: "illuminated human brain with glowing neural pathways, lightbulb spark of clarity", keyword: "brain lightbulb focus" },
    { re: /نجاح|هدف|أهداف|طموح|قمة|إنجاز|تقدم/, visual: "climber reaching glowing mountain peak with golden flag and rising sun", keyword: "mountain peak success" },
    { re: /مال|فلوس|ثروة|استثمار|ربح|مشروع|تجارة/, visual: "growing golden tree of coins and upward arrow chart, wealth building metaphor", keyword: "growth chart finance" },
    { re: /كتاب|قراءة|تعلم|دراسة|مذاكرة|علم/, visual: "open magical glowing book with floating stars, gears, and rocket launching", keyword: "open book learning" },
    { re: /نوم|راحة|هدوء|توتر|قلق|نفس|سعادة/, visual: "peaceful calm mind silhouette under starry crescent moon, serene glowing waves", keyword: "calm meditation night" },
    { re: /صباح|يوم|روتين|نشاط|طاقة|رياضة/, visual: "bright sunrise over desk with coffee cup, notebook, and rising energy bolt", keyword: "sunrise morning routine" },
    { re: /تواصل|ناس|علاق|حب|صديق|فريق/, visual: "two silhouettes bridging a glowing connection of warm light sparks", keyword: "teamwork connection" },
  ];
  for (let i = 0; i < rules.length; i++) {
    if (rules[i].re.test(combined)) {
      return { visual: rules[i].visual, keyword: rules[i].keyword };
    }
  }
  return {
    visual: "inspiring conceptual illustration of personal growth, glowing lightbulb, upward compass and rising stars",
    keyword: "inspiration lightbulb growth",
  };
}

function buildGuaranteedVectorArt(
  mode: string,
  w: number,
  h: number,
  seedNum: number
): string {
  const isWb = mode === "whiteboard";
  const palettes = [
    { a: "#2563eb", b: "#f59e0b", c: "#10b981", bg1: "#0f172a", bg2: "#1e1b4b" },
    { a: "#7c3aed", b: "#06b6d4", c: "#f43f5e", bg1: "#090d1f", bg2: "#1e1038" },
    { a: "#0ea5e9", b: "#facc15", c: "#ec4899", bg1: "#081426", bg2: "#172554" },
  ];
  const pal = palettes[Math.abs(seedNum) % palettes.length];
  const cx = Math.round(w / 2);
  const cy = Math.round(h / 2);
  const r = Math.round(Math.min(w, h) * 0.27);

  if (isWb) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
      <rect width="${w}" height="${h}" fill="#ffffff"/>
      <circle cx="${cx}" cy="${cy}" r="${Math.round(r * 1.25)}" fill="${pal.b}" fill-opacity="0.16"/>
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#1e293b" stroke-width="6" stroke-dasharray="14 8"/>
      <path d="M ${cx - r * 0.55} ${cy + r * 0.35} Q ${cx - r * 0.1} ${cy - r * 0.6} ${cx + r * 0.55} ${cy - r * 0.25}" fill="none" stroke="${pal.a}" stroke-width="9" stroke-linecap="round"/>
      <polygon points="${cx + r * 0.62},${cy - r * 0.28} ${cx + r * 0.34},${cy - r * 0.36} ${cx + r * 0.44},${cy - r * 0.08}" fill="${pal.a}"/>
      <circle cx="${cx}" cy="${cy - Math.round(r * 0.12)}" r="${Math.round(r * 0.34)}" fill="${pal.b}" fill-opacity="0.32" stroke="#1e293b" stroke-width="5"/>
      <path d="M ${cx - 18} ${cy + Math.round(r * 0.28)} L ${cx + 18} ${cy + Math.round(r * 0.28)} M ${cx - 12} ${cy + Math.round(r * 0.38)} L ${cx + 12} ${cy + Math.round(r * 0.38)}" stroke="#1e293b" stroke-width="6" stroke-linecap="round"/>
      <path d="M ${cx} ${cy - Math.round(r * 0.68)} L ${cx} ${cy - Math.round(r * 0.88)} M ${cx - Math.round(r * 0.55)} ${cy - Math.round(r * 0.45)} L ${cx - Math.round(r * 0.72)} ${cy - Math.round(r * 0.58)} M ${cx + Math.round(r * 0.55)} ${cy - Math.round(r * 0.45)} L ${cx + Math.round(r * 0.72)} ${cy - Math.round(r * 0.58)}" stroke="${pal.b}" stroke-width="7" stroke-linecap="round"/>
    </svg>`;
    return `data:image/svg+xml;base64,${Buffer.from(svg, "utf-8").toString("base64")}`;
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
    <defs>
      <linearGradient id="gbg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${pal.bg1}"/>
        <stop offset="100%" stop-color="${pal.bg2}"/>
      </linearGradient>
      <radialGradient id="gglow" cx="50%" cy="45%" r="55%">
        <stop offset="0%" stop-color="${pal.a}" stop-opacity="0.55"/>
        <stop offset="100%" stop-color="${pal.bg1}" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="${w}" height="${h}" fill="url(#gbg)"/>
    <circle cx="${cx}" cy="${cy}" r="${Math.round(r * 1.8)}" fill="url(#gglow)"/>
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${pal.b}" stroke-width="4" stroke-opacity="0.6"/>
    <circle cx="${cx}" cy="${cy}" r="${Math.round(r * 0.65)}" fill="${pal.a}" fill-opacity="0.25" stroke="${pal.c}" stroke-width="5"/>
    <polygon points="${cx},${cy - Math.round(r * 0.45)} ${cx + Math.round(r * 0.36)},${cy + Math.round(r * 0.25)} ${cx - Math.round(r * 0.36)},${cy + Math.round(r * 0.25)}" fill="${pal.b}" fill-opacity="0.88"/>
  </svg>`;
  return `data:image/svg+xml;base64,${Buffer.from(svg, "utf-8").toString("base64")}`;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const title = String(body.title || "").slice(0, 120);
    const narration = String(body.narration || "").slice(0, 350);
    const mode = String(body.mode || "motion"); // "whiteboard" | "motion"
    const ratio = String(body.ratio || "16:9");

    const keys = getGeminiApiKeys();
    const svgW = ratio === "9:16" ? 720 : 960;
    const svgH = ratio === "9:16" ? 720 : 540;
    const seedNum = (title.length * 31 + narration.length * 17 + Date.now()) % 99999;

    // Step 0: Quick English visual prompt & keyword (fast fallback if keys empty/busy)
    let concept = buildEnglishConceptFallback(title, narration);
    if (keys.length > 0 && /[\u0600-\u06FF]/.test(title + narration)) {
      try {
        const trUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${keys[0]}`;
        const trRes = await fetchWithTimeout(
          trUrl,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              contents: [
                {
                  role: "user",
                  parts: [
                    {
                      text: `Translate this Arabic video scene into a short vivid English visual scene description (max 18 words, concrete objects, no text in image) and 2 English search keywords. Return ONLY JSON: {"visual":"...","keyword":"..."}. Scene: ${title}. ${narration}`,
                    },
                  ],
                },
              ],
              generationConfig: { temperature: 0.3, maxOutputTokens: 120 },
            }),
          },
          5500
        );
        if (trRes.ok) {
          const trData = await trRes.json();
          const raw = String(trData?.candidates?.[0]?.content?.parts?.[0]?.text || "");
          const m = raw.match(/\{[\s\S]*\}/);
          if (m) {
            const parsed = JSON.parse(m[0]);
            if (parsed?.visual && String(parsed.visual).length > 5) {
              concept = {
                visual: String(parsed.visual).slice(0, 140),
                keyword: String(parsed.keyword || concept.keyword).slice(0, 40),
              };
            }
          }
        }
      } catch {
        // keep local concept
      }
    }

    const imgPrompt =
      mode === "whiteboard"
        ? `Minimalist hand-drawn black ink whiteboard sketch illustration on pure solid white #FFFFFF background, subtle warm amber and blue marker accents, clean After Skool editorial doodle style, NO text, NO letters, NO numbers, depicting: ${concept.visual}`
        : `Ultra-crisp Kurzgesagt meets Apple Keynote 3D editorial vector illustration, deep cinematic dark navy background with glowing violet and cyan rim lighting, NO text, NO letters, clean focal subject representing: ${concept.visual}`;

    // ========================================================================
    // TIER 1: Live 2026 Gemini Native Image Generation (Multi-Key Failover)
    // ========================================================================
    const imgModels = [
      "gemini-2.5-flash-image",
      "gemini-3.1-flash-lite-image",
      "gemini-3.1-flash-image",
    ];
    for (let k = 0; k < Math.min(2, keys.length); k++) {
      for (let m = 0; m < imgModels.length; m++) {
        try {
          const url = `https://generativelanguage.googleapis.com/v1beta/models/${imgModels[m]}:generateContent?key=${keys[k]}`;
          const res = await fetchWithTimeout(
            url,
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                contents: [{ role: "user", parts: [{ text: imgPrompt }] }],
                generationConfig: { responseModalities: ["IMAGE", "TEXT"] },
              }),
            },
            11000
          );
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

    // ========================================================================
    // TIER 2: Free Pollinations.ai AI Image Generator (Real Raster Artwork!)
    // ========================================================================
    try {
      const pollW = ratio === "9:16" ? 640 : 800;
      const pollH = ratio === "9:16" ? 640 : 480;
      const pollUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(
        imgPrompt
      )}?width=${pollW}&height=${pollH}&nologo=true&seed=${seedNum}`;
      const pollDataUrl = await fetchImageAsDataUrl(pollUrl, 12000);
      if (pollDataUrl) {
        return NextResponse.json({
          dataUrl: pollDataUrl,
          engine: "pollinations-ai",
        });
      }
    } catch {
      // fall through to Tier 3
    }

    // ========================================================================
    // TIER 3: Bespoke Gemini AI Vector SVG Art (Explicit width/height + Clean XML)
    // ========================================================================
    const svgPrompt =
      mode === "whiteboard"
        ? `Return ONLY raw valid <svg xmlns="http://www.w3.org/2000/svg" width="${svgW}" height="${svgH}" viewBox="0 0 ${svgW} ${svgH}">...</svg> (no markdown fences, ZERO <text> tags). Draw a rich, expressive After Skool hand-drawn black-ink whiteboard illustration on a white #FFFFFF rect background (stroke="#1e293b" stroke-width="5" stroke-linecap="round" fill="none" plus 3 warm yellow #facc15 and sky #38bdf8 marker highlight fills) depicting: ${concept.visual}. Use 12 to 25 clean paths/circles/polygons.`
        : `Return ONLY raw valid <svg xmlns="http://www.w3.org/2000/svg" width="${svgW}" height="${svgH}" viewBox="0 0 ${svgW} ${svgH}">...</svg> (no markdown fences, ZERO <text> tags). Draw a rich Kurzgesagt flat-vector cinematic illustration with linear/radial gradients and glowing geometric shapes on a dark navy #0b1120 backdrop depicting: ${concept.visual}. Use 15 to 28 clean shapes.`;

    const svgModels = ["gemini-3.5-flash-lite", "gemini-2.5-flash"];
    for (let k = 0; k < keys.length; k++) {
      for (let m = 0; m < svgModels.length; m++) {
        try {
          const url = `https://generativelanguage.googleapis.com/v1beta/models/${svgModels[m]}:generateContent?key=${keys[k]}`;
          const res = await fetchWithTimeout(
            url,
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                contents: [{ role: "user", parts: [{ text: svgPrompt }] }],
                generationConfig: { temperature: 0.7, maxOutputTokens: 2400 },
              }),
            },
            10000
          );
          if (!res.ok) continue;
          const data = await res.json();
          const txt = String(data?.candidates?.[0]?.content?.parts?.[0]?.text || "");
          const cleanSvg = sanitizeSvgForCanvas(txt, svgW, svgH);
          if (cleanSvg) {
            const b64 = Buffer.from(cleanSvg, "utf-8").toString("base64");
            return NextResponse.json({
              dataUrl: `data:image/svg+xml;base64,${b64}`,
              engine: `gemini-svg-${svgModels[m]}`,
            });
          }
        } catch {
          // try next model/key
        }
      }
    }

    // ========================================================================
    // TIER 4: Openverse Free Creative Commons Visual -> Guaranteed Vector Art
    // ========================================================================
    try {
      const ovRes = await fetchWithTimeout(
        `https://api.openverse.org/v1/images/?q=${encodeURIComponent(
          concept.keyword + (mode === "whiteboard" ? " illustration sketch" : " illustration")
        )}&page_size=4&mature=false`,
        { headers: { "User-Agent": "WamdaStudio/57.0" } },
        5500
      );
      if (ovRes.ok) {
        const ovData = await ovRes.json();
        const results = Array.isArray(ovData.results) ? ovData.results : [];
        for (let i = 0; i < Math.min(3, results.length); i++) {
          const candidate = results[i]?.thumbnail || results[i]?.url;
          if (typeof candidate === "string" && candidate.indexOf("http") === 0) {
            const dataUrl = await fetchImageAsDataUrl(candidate, 5500);
            if (dataUrl) {
              return NextResponse.json({
                dataUrl,
                engine: "openverse-visual",
              });
            }
          }
        }
      }
    } catch {
      // fall through to guaranteed vector art
    }

    // Guaranteed 100% Zero-Fail Bespoke Vector Artwork
    return NextResponse.json({
      dataUrl: buildGuaranteedVectorArt(mode, svgW, svgH, seedNum),
      engine: "wamda-vector-art",
    });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Scene art error" },
      { status: 500 }
    );
  }
}
