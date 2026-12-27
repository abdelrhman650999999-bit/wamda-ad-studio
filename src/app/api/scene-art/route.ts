import { NextRequest, NextResponse } from "next/server";
import { getGeminiApiKeys } from "@/lib/geminiKeyPool";

export const maxDuration = 45;

// ============================================================================
// V62 BULLETPROOF AI SCENE & 4K POWERPOINT ART DIRECTOR (/api/scene-art)
// Supports: whiteboard | motion | engraved4k | ultra4k | map4k
// 4-Tier Unbreakable Pipeline (100% Free, Zero Credit Card Required):
//   Tier 1: Live 2026 Gemini Native Image Models (gemini-2.5-flash-image,
//           gemini-3.1-flash-lite-image, gemini-3.1-flash-image)
//   Tier 2: Pollinations.ai Free Server-Proxied AI Illustration (up to 1280x720)
//   Tier 3: Gemini AI Vector SVG Art (gemini-2.5-flash + gemini-2.5-flash)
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
        headers: { "User-Agent": "WamdaStudio/62.0 (https://wamda-ad-studio.vercel.app)" },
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
  svg = svg.replace(/<script[\s\S]*?<\/script>/gi, "");
  svg = svg.replace(/<foreignObject[\s\S]*?<\/foreignObject>/gi, "");
  svg = svg.replace(/&(?!(?:amp|lt|gt|quot|apos|#\d+|#x[\da-fA-F]+);)/g, "&amp;");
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
    { re: /خريط|جغرافي|قار|دول|مصر|أفريقيا|آسيا|أوروبا|النيل|بحر|محيط|تضاريس|حدود/, visual: "detailed antique topographic cartographic map with glowing golden borders, compass rose, and sculpted mountain relief", keyword: "antique geographic map compass" },
    { re: /وقت|ساع|تأجيل|تسويف|كسل|5 دقائق|دقيق/, visual: "glowing golden hourglass and breaking chains of procrastination, person taking first energetic step", keyword: "hourglass clock productivity" },
    { re: /عقل|دماغ|تفكير|تركيز|انتباه|عادة|عادات/, visual: "illuminated human brain with glowing neural pathways, lightbulb spark of clarity", keyword: "brain lightbulb focus" },
    { re: /نجاح|هدف|أهداف|طموح|قمة|إنجاز|تقدم/, visual: "climber reaching glowing mountain peak with golden flag and rising sun", keyword: "mountain peak success" },
    { re: /مال|فلوس|ثروة|استثمار|ربح|مشروع|تجارة/, visual: "growing golden tree of coins and upward arrow chart, wealth building metaphor", keyword: "growth chart finance" },
    { re: /كتاب|قراءة|تعلم|دراسة|مذاكرة|علم/, visual: "open magical glowing book with floating stars, gears, and rocket launching", keyword: "open book learning" },
    { re: /تاريخ|حضار|فرعون|إسلام|دولة|معرك|حرب|ثور/, visual: "monumental classical stone relief carving with golden historical pillars, dramatic museum spotlight", keyword: "historical relief carving" },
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
    visual: "inspiring conceptual illustration of knowledge, glowing golden compass, architectural monument and rising light",
    keyword: "inspiration architecture golden",
  };
}

function buildGuaranteedVectorArt(
  mode: string,
  w: number,
  h: number,
  seedNum: number
): string {
  const cx = Math.round(w / 2);
  const cy = Math.round(h / 2);
  const r = Math.round(Math.min(w, h) * 0.28);

  // V62: Engraved Gold & Obsidian Relief Medallion Fallback
  if (mode === "engraved4k") {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
      <defs>
        <linearGradient id="ebg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#0b0d17"/><stop offset="100%" stop-color="#1e172a"/>
        </linearGradient>
        <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#fde68a"/><stop offset="50%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#b45309"/>
        </linearGradient>
      </defs>
      <rect width="${w}" height="${h}" fill="url(#ebg)"/>
      <rect x="24" y="24" width="${w - 48}" height="${h - 48}" fill="none" stroke="url(#gold)" stroke-width="3" stroke-opacity="0.65"/>
      <rect x="38" y="38" width="${w - 76}" height="${h - 76}" fill="none" stroke="#fde68a" stroke-width="1" stroke-dasharray="6 6" stroke-opacity="0.45"/>
      <circle cx="${cx}" cy="${cy}" r="${Math.round(r * 1.4)}" fill="none" stroke="url(#gold)" stroke-width="2" stroke-opacity="0.35"/>
      <circle cx="${cx}" cy="${cy}" r="${Math.round(r * 1.12)}" fill="none" stroke="url(#gold)" stroke-width="4"/>
      <circle cx="${cx}" cy="${cy}" r="${Math.round(r * 0.85)}" fill="#f59e0b" fill-opacity="0.12" stroke="#fde68a" stroke-width="2" stroke-dasharray="10 6"/>
      <polygon points="${cx},${cy - Math.round(r * 0.72)} ${cx + Math.round(r * 0.22)},${cy - Math.round(r * 0.22)} ${cx + Math.round(r * 0.72)},${cy} ${cx + Math.round(r * 0.22)},${cy + Math.round(r * 0.22)} ${cx},${cy + Math.round(r * 0.72)} ${cx - Math.round(r * 0.22)},${cy + Math.round(r * 0.22)} ${cx - Math.round(r * 0.72)},${cy} ${cx - Math.round(r * 0.22)},${cy - Math.round(r * 0.22)}" fill="url(#gold)" fill-opacity="0.88"/>
      <circle cx="${cx}" cy="${cy}" r="${Math.round(r * 0.18)}" fill="#0b0d17" stroke="#fde68a" stroke-width="3"/>
    </svg>`;
    return `data:image/svg+xml;base64,${Buffer.from(svg, "utf-8").toString("base64")}`;
  }

  // V62: Cartographic Topographic Map Fallback
  if (mode === "map4k") {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
      <defs>
        <linearGradient id="sea" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#07192f"/><stop offset="100%" stop-color="#0f294a"/>
        </linearGradient>
        <linearGradient id="land" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#d97706" stop-opacity="0.48"/><stop offset="100%" stop-color="#f59e0b" stop-opacity="0.24"/>
        </linearGradient>
      </defs>
      <rect width="${w}" height="${h}" fill="url(#sea)"/>
      <g stroke="#38bdf8" stroke-opacity="0.16" stroke-width="1">
        <line x1="0" y1="${Math.round(h * 0.25)}" x2="${w}" y2="${Math.round(h * 0.25)}"/>
        <line x1="0" y1="${Math.round(h * 0.5)}" x2="${w}" y2="${Math.round(h * 0.5)}"/>
        <line x1="0" y1="${Math.round(h * 0.75)}" x2="${w}" y2="${Math.round(h * 0.75)}"/>
        <line x1="${Math.round(w * 0.25)}" y1="0" x2="${Math.round(w * 0.25)}" y2="${h}"/>
        <line x1="${Math.round(w * 0.5)}" y1="0" x2="${Math.round(w * 0.5)}" y2="${h}"/>
        <line x1="${Math.round(w * 0.75)}" y1="0" x2="${Math.round(w * 0.75)}" y2="${h}"/>
      </g>
      <path d="M ${Math.round(w * 0.14)} ${Math.round(h * 0.35)} Q ${Math.round(w * 0.34)} ${Math.round(h * 0.16)} ${Math.round(w * 0.56)} ${Math.round(h * 0.28)} T ${Math.round(w * 0.84)} ${Math.round(h * 0.42)} Q ${Math.round(w * 0.78)} ${Math.round(h * 0.78)} ${Math.round(w * 0.52)} ${Math.round(h * 0.74)} T ${Math.round(w * 0.18)} ${Math.round(h * 0.68)} Z" fill="url(#land)" stroke="#fbbf24" stroke-width="3.5"/>
      <path d="M ${Math.round(w * 0.28)} ${Math.round(h * 0.52)} Q ${Math.round(w * 0.48)} ${Math.round(h * 0.38)} ${Math.round(w * 0.7)} ${Math.round(h * 0.48)}" fill="none" stroke="#38bdf8" stroke-width="4" stroke-dasharray="10 6"/>
      <circle cx="${Math.round(w * 0.28)}" cy="${Math.round(h * 0.52)}" r="10" fill="#facc15" stroke="#ffffff" stroke-width="3"/>
      <circle cx="${Math.round(w * 0.5)}" cy="${Math.round(h * 0.43)}" r="12" fill="#f59e0b" stroke="#ffffff" stroke-width="3"/>
      <circle cx="${Math.round(w * 0.7)}" cy="${Math.round(h * 0.48)}" r="10" fill="#38bdf8" stroke="#ffffff" stroke-width="3"/>
      <circle cx="${w - 90}" cy="90" r="44" fill="none" stroke="#fbbf24" stroke-width="2"/>
      <polygon points="${w - 90},52 ${w - 82},90 ${w - 90},128 ${w - 98},90" fill="#fbbf24"/>
      <polygon points="${w - 128},90 ${w - 90},82 ${w - 52},90 ${w - 90},98" fill="#fbbf24" fill-opacity="0.65"/>
    </svg>`;
    return `data:image/svg+xml;base64,${Buffer.from(svg, "utf-8").toString("base64")}`;
  }

  const isWb = mode === "whiteboard";
  const palettes = [
    { a: "#2563eb", b: "#f59e0b", c: "#10b981", bg1: "#0f172a", bg2: "#1e1b4b" },
    { a: "#7c3aed", b: "#06b6d4", c: "#f43f5e", bg1: "#090d1f", bg2: "#1e1038" },
    { a: "#0ea5e9", b: "#facc15", c: "#ec4899", bg1: "#081426", bg2: "#172554" },
  ];
  const pal = palettes[Math.abs(seedNum) % palettes.length];

  if (isWb) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
      <rect width="${w}" height="${h}" fill="#ffffff"/>
      <circle cx="${cx}" cy="${cy}" r="${Math.round(r * 1.25)}" fill="${pal.b}" fill-opacity="0.16"/>
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#1e293b" stroke-width="6" stroke-dasharray="14 8"/>
      <path d="M ${cx - r * 0.55} ${cy + r * 0.35} Q ${cx - r * 0.1} ${cy - r * 0.6} ${cx + r * 0.55} ${cy - r * 0.25}" fill="none" stroke="${pal.a}" stroke-width="9" stroke-linecap="round"/>
      <polygon points="${cx + r * 0.62},${cy - r * 0.28} ${cx + r * 0.34},${cy - r * 0.36} ${cx + r * 0.44},${cy - r * 0.08}" fill="${pal.a}"/>
      <circle cx="${cx}" cy="${cy - Math.round(r * 0.12)}" r="${Math.round(r * 0.34)}" fill="${pal.b}" fill-opacity="0.32" stroke="#1e293b" stroke-width="5"/>
    </svg>`;
    return `data:image/svg+xml;base64,${Buffer.from(svg, "utf-8").toString("base64")}`;
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
    <defs>
      <linearGradient id="gbg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${pal.bg1}"/><stop offset="100%" stop-color="${pal.bg2}"/>
      </linearGradient>
      <radialGradient id="gglow" cx="50%" cy="45%" r="55%">
        <stop offset="0%" stop-color="${pal.a}" stop-opacity="0.55"/><stop offset="100%" stop-color="${pal.bg1}" stop-opacity="0"/>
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
    const title = String(body.title || "").slice(0, 140);
    const narration = String(body.narration || "").slice(0, 380);
    const mode = String(body.mode || "motion"); // whiteboard | motion | engraved4k | ultra4k | map4k
    const ratio = String(body.ratio || "16:9");

    const keys = getGeminiApiKeys();
    const is4kDeck = mode === "engraved4k" || mode === "ultra4k" || mode === "map4k";
    const svgW = ratio === "9:16" ? 720 : is4kDeck ? 1280 : 960;
    const svgH = ratio === "9:16" ? 720 : is4kDeck ? 720 : 540;
    const seedNum = (title.length * 31 + narration.length * 17 + Date.now()) % 99999;

    // If narration is already crisp English (e.g. from V62 imagePrompt), use it directly; else translate Arabic
    let concept = buildEnglishConceptFallback(title, narration);
    const combinedInput = `${title} ${narration}`.trim();
    if (!/[\u0600-\u06FF]/.test(combinedInput) && combinedInput.length > 12) {
      concept = { visual: combinedInput.slice(0, 180), keyword: title.slice(0, 40) || concept.keyword };
    } else if (keys.length > 0 && /[\u0600-\u06FF]/.test(combinedInput)) {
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
                      text: `Translate this Arabic scene into a short vivid English visual description (max 20 words, concrete objects, no text in image) and 2 English keywords. Return ONLY JSON: {"visual":"...","keyword":"..."}. Scene: ${title}. ${narration}`,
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
                visual: String(parsed.visual).slice(0, 160),
                keyword: String(parsed.keyword || concept.keyword).slice(0, 40),
              };
            }
          }
        }
      } catch {
        // keep local concept
      }
    }

    const frameHint = ratio === "9:16"
      ? "vertical 9:16 portrait cinematic composition, dramatic focal subject centered in upper-middle frame leaving subtle breathing room at bottom"
      : "widescreen 16:9 cinematic film still composition";
    let imgPrompt = "";
    if (mode === "whiteboard") {
      imgPrompt = `Pure flat 2D black-ink marker line-art whiteboard vector drawing on a 100% solid pure white #FFFFFF background, crisp uniform black outlines with minimal clean blue or amber marker highlights, VideoScribe educational icon-illustration style, clearly recognizable everyday subject (people, devices, tools, roads, cars, objects), strictly NO abstract splatters, NO brown muddy watercolor blobs, NO background clutter, NO text, NO letters, NO numbers, depicting: ${concept.visual}`;
    } else if (mode === "pixar3d") {
      imgPrompt = `Stunning Disney Pixar 3D animated feature film still, ${frameHint}, rich volumetric golden and teal studio lighting, expressive 3D stylized characters and atmospheric environment, Unreal Engine 5 octane render quality, shallow depth of field, vibrant emotional storytelling, strictly NO text, NO letters, NO words, NO watermarks, depicting: ${concept.visual}`;
    } else if (mode === "anime_cinema") {
      imgPrompt = `Breathtaking theatrical Japanese anime movie still in Makoto Shinkai and Studio Ghibli style, ${frameHint}, luminous volumetric sunlight rays, crisp cel-shaded artwork, rich dramatic sky and detailed atmospheric scenery, emotional cinema framing, strictly NO text, NO letters, NO subtitles, NO watermarks, depicting: ${concept.visual}`;
    } else if (mode === "kurzgesagt_art") {
      imgPrompt = `Masterpiece Kurzgesagt In a Nutshell flat geometric editorial vector art illustration, ${frameHint}, ultra-crisp glowing neon gradients, deep midnight cosmos and vibrant coral/gold/cyan accents, clean iconic visual metaphor, strictly NO text, NO letters, NO numbers, depicting: ${concept.visual}`;
    } else if (mode === "daheeh_cinema") {
      imgPrompt = `High-end Netflix documentary and Vox editorial cinematic art illustration, ${frameHint}, moody dark studio atmosphere with dramatic amber and cyan rim lighting, bold surreal visual metaphor, film grain elegance, strictly NO text, NO letters, NO words, depicting: ${concept.visual}`;
    } else if (mode === "islamic_story") {
      imgPrompt = `Serene majestic 3D storybook golden-hour cinematic illustration, ${frameHint}, warm glowing lanterns, crescent moon sky, timeless Islamic geometric architecture and peaceful nature atmosphere, soft volumetric light beams, strictly NO text, NO Arabic letters, NO watermarks, depicting: ${concept.visual}`;
    } else if (mode === "engraved4k") {
      imgPrompt = `4K Ultra-HD museum-grade fine intaglio engraved illustration and sculpted bas-relief artwork, intricate gold leaf etching and deep carved obsidian-and-marble relief texture, dramatic chiaroscuro gallery lighting, razor-sharp engraved cross-hatching details, NO text, NO letters, NO words, depicting: ${concept.visual}`;
    } else if (mode === "ultra4k") {
      imgPrompt = `4K Ultra-HD hyper-detailed cinematic Apple Keynote 3D editorial render, dramatic volumetric rim lighting, translucent obsidian glass and brushed gold accents, razor-sharp focus, luxury studio composition, NO text, NO letters, NO watermarks, depicting: ${concept.visual}`;
    } else if (mode === "map4k") {
      imgPrompt = `4K Ultra-HD museum-grade geographic and historical cartographic relief map, sculpted 3D topographic elevation, glowing golden borders and trade routes, ornate brass compass rose, deep sapphire ocean and illuminated landmasses, NO text labels, NO gibberish letters, depicting map of: ${concept.visual}`;
    } else {
      imgPrompt = `Ultra-crisp Kurzgesagt meets Apple Keynote 3D editorial vector illustration, deep cinematic dark navy background with glowing violet and cyan rim lighting, NO text, NO letters, clean focal subject representing: ${concept.visual}`;
    }

    // ========================================================================
    // TIER 1: Live 2026 Gemini Native Image Generation (Multi-Key Failover)
    // ========================================================================
    const imgModels = [
      "gemini-3.1-flash-image", "gemini-2.5-flash-image",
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
            12000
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
    // TIER 2: Free Pollinations.ai AI Image Generator (1280x720 HD/4K style!)
    // ========================================================================
    try {
      const isV88Cinema = mode === "pixar3d" || mode === "anime_cinema" || mode === "kurzgesagt_art" || mode === "daheeh_cinema" || mode === "islamic_story";
      const pollW = ratio === "9:16" ? (isV88Cinema ? 720 : 640) : (is4kDeck || isV88Cinema) ? 1280 : 800;
      const pollH = ratio === "9:16" ? (isV88Cinema ? 1280 : 640) : (is4kDeck || isV88Cinema) ? 720 : 480;
      const pollUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(
        imgPrompt
      )}?width=${pollW}&height=${pollH}&nologo=true&seed=${seedNum}`;
      const pollDataUrl = await fetchImageAsDataUrl(pollUrl, 13000);
      if (pollDataUrl) {
        return NextResponse.json({
          dataUrl: pollDataUrl,
          engine: "pollinations-4k-ai",
        });
      }
    } catch {
      // fall through to Tier 3
    }

    // ========================================================================
    // TIER 3: Bespoke Gemini AI Vector SVG Art (Engraved / Map / Whiteboard / Motion)
    // ========================================================================
    let svgPrompt = "";
    if (mode === "whiteboard") {
      svgPrompt = `Return ONLY raw valid <svg xmlns="http://www.w3.org/2000/svg" width="${svgW}" height="${svgH}" viewBox="0 0 ${svgW} ${svgH}">...</svg> (no markdown fences, ZERO <text> tags). Draw an expressive After Skool hand-drawn black-ink whiteboard illustration on a white #FFFFFF rect background depicting: ${concept.visual}.`;
    } else if (mode === "engraved4k") {
      svgPrompt = `Return ONLY raw valid <svg xmlns="http://www.w3.org/2000/svg" width="${svgW}" height="${svgH}" viewBox="0 0 ${svgW} ${svgH}">...</svg> (no markdown fences, ZERO <text> tags). Draw an intricate museum-grade engraved gold-on-obsidian line-art relief illustration with fine gold hatching lines (#f59e0b, #fde68a) on dark #0b0d17 background depicting: ${concept.visual}. Use 18 to 32 clean paths/shapes.`;
    } else if (mode === "map4k") {
      svgPrompt = `Return ONLY raw valid <svg xmlns="http://www.w3.org/2000/svg" width="${svgW}" height="${svgH}" viewBox="0 0 ${svgW} ${svgH}">...</svg> (no markdown fences, ZERO <text> tags). Draw a crisp stylized cartographic geographic map on deep ocean navy #07192f with golden coastline paths (#fbbf24), latitude/longitude grid lines, a compass rose, and glowing location pins depicting: ${concept.visual}.`;
    } else {
      svgPrompt = `Return ONLY raw valid <svg xmlns="http://www.w3.org/2000/svg" width="${svgW}" height="${svgH}" viewBox="0 0 ${svgW} ${svgH}">...</svg> (no markdown fences, ZERO <text> tags). Draw a rich 4K Apple Keynote flat-vector cinematic illustration with linear/radial gradients and glowing geometric shapes on dark navy #0b1120 backdrop depicting: ${concept.visual}.`;
    }

    const svgModels = ["gemini-3.5-flash-lite", "gemini-3.8-flash", "gemini-3.5-flash-lite", "gemini-3.8-flash"];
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
    if (mode !== "engraved4k" && mode !== "map4k") {
      try {
        const ovRes = await fetchWithTimeout(
          `https://api.openverse.org/v1/images/?q=${encodeURIComponent(
            concept.keyword + (mode === "whiteboard" ? " illustration sketch" : " illustration")
          )}&page_size=4&mature=false`,
          { headers: { "User-Agent": "WamdaStudio/62.0" } },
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
    }

    return NextResponse.json({
      dataUrl: buildGuaranteedVectorArt(mode, svgW, svgH, seedNum),
      engine: "wamda-4k-vector-art",
    });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Scene art error" },
      { status: 500 }
    );
  }
}
