import { NextRequest, NextResponse } from "next/server";
import { getGeminiApiKeys } from "@/lib/geminiKeyPool";

export const maxDuration = 60;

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
    const mode = String(body.mode || "slides"); // slides | pdf | infographic | exam | podcast | mindmap | flashcards | chunkDistill | ocrImage
    const lang = String(body.lang || "ar");
    const keys = getGeminiApiKeys();

    if (keys.length === 0) {
      return NextResponse.json({ ok: false, error: "Missing GEMINI_API_KEY" }, { status: 500 });
    }

    const models = ["gemini-3.5-flash-lite", "gemini-3.8-flash", "gemini-2.5-flash-lite"];

    // ------------------------------------------------------------------------
    // MODE A: OCR Book Page Photo via Gemini Vision
    // ------------------------------------------------------------------------
    if (mode === "ocrImage") {
      const imageBase64 = String(body.imageBase64 || "");
      const mimeType = String(body.mimeType || "image/jpeg");
      if (!imageBase64) {
        return NextResponse.json({ ok: false, error: "Missing image" }, { status: 400 });
      }
      let lastErr = "OCR busy";
      for (let k = 0; k < keys.length; k++) {
        for (let m = 0; m < models.length; m++) {
          try {
            const url = `https://generativelanguage.googleapis.com/v1beta/models/${models[m]}:generateContent?key=${keys[k]}`;
            const res = await fetch(url, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                contents: [
                  {
                    role: "user",
                    parts: [
                      {
                        text: "Extract ALL readable text from this book/document page accurately (preserving Arabic or English headings, bullet points, definitions, and numbers). Return plain clean text only.",
                      },
                      { inlineData: { mimeType, data: imageBase64 } },
                    ],
                  },
                ],
                generationConfig: { temperature: 0.2, maxOutputTokens: 2048 },
              }),
            });
            if (!res.ok) {
              lastErr = `Status ${res.status}`;
              continue;
            }
            const data = await res.json();
            const txt = String(data?.candidates?.[0]?.content?.parts?.[0]?.text || "").trim();
            if (txt) return NextResponse.json({ ok: true, mode, text: txt });
          } catch (e: unknown) {
            lastErr = e instanceof Error ? e.message : "OCR error";
          }
        }
      }
      return NextResponse.json({ ok: false, error: lastErr }, { status: 503 });
    }

    // ------------------------------------------------------------------------
    // MODE B: Map-Phase Chapter Distiller for 200+ Page Mega Books
    // ------------------------------------------------------------------------
    if (mode === "chunkDistill") {
      const chunkText = String(body.chunkText || "").trim().slice(0, 14000);
      const chunkLabel = String(body.chunkLabel || "الجزء");
      if (!chunkText) {
        return NextResponse.json({ ok: false, error: "Empty chunk" }, { status: 400 });
      }
      const distillPrompt = `You are distilling "${chunkLabel}" of a large book (200+ pages).
Extract the most important headings, key concepts, numbers/dates, geographic regions/maps if any, definitions, and 2–3 high-value facts from this excerpt in ${
        lang === "en" ? "concise English" : "العربية الفصحى الواضحة والمركزة"
      } (max 220 words, structured bullet points).
Excerpt:
${chunkText}`;

      let lastErr = "Distill busy";
      for (let k = 0; k < keys.length; k++) {
        for (let m = 0; m < models.length; m++) {
          try {
            const url = `https://generativelanguage.googleapis.com/v1beta/models/${models[m]}:generateContent?key=${keys[k]}`;
            const res = await fetch(url, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                contents: [{ role: "user", parts: [{ text: distillPrompt }] }],
                generationConfig: { temperature: 0.4, maxOutputTokens: 900 },
              }),
            });
            if (!res.ok) {
              lastErr = `Status ${res.status}`;
              continue;
            }
            const data = await res.json();
            const txt = String(data?.candidates?.[0]?.content?.parts?.[0]?.text || "").trim();
            if (txt) return NextResponse.json({ ok: true, mode, summary: txt });
          } catch (e: unknown) {
            lastErr = e instanceof Error ? e.message : "Distill error";
          }
        }
      }
      return NextResponse.json({ ok: false, error: lastErr }, { status: 503 });
    }

    // ------------------------------------------------------------------------
    // MODE C: Final Generation (V62 4K Engraved + Maps Slides up to 30, PDF, Infographic, Exam, Podcast, MindMap, Flashcards)
    // ------------------------------------------------------------------------
    const topic = String(body.topic || "").trim().slice(0, 32000);
    const count = Math.max(4, Math.min(mode === "exam" ? 40 : 30, Number(body.count || 7)));

    if (!topic) {
      return NextResponse.json({ ok: false, error: "اكتب الموضوع أو ارفع ملف PDF أولاً" }, { status: 400 });
    }

    const langRule =
      lang === "en"
        ? "Write all content in crisp, executive English."
        : "اكتب المحتوى بالكامل بلغة عربية عصرية واضحة ومبهرة وجذابة.";

    let prompt = "";
    if (mode === "slides") {
      prompt = `Design a world-class ${count}-slide 4K visual PowerPoint presentation covering ALL major chapters/ideas in this material:
"${topic}"
${langRule}
IMPORTANT VISUAL & MAP RULES:
- For EVERY slide, include a vivid, concrete English "imagePrompt" (12 to 20 words, NO text in image) describing a symbolic visual artwork or map for that slide.
- If the topic involves geography, countries, continents, Egypt, the Arab world, empires, history, battles, climate, rivers, or trade routes, include 1 to 3 slides with layout "map", setting "isMap": true, "mapRegion": "اسم المنطقة أو القارة", "mapHighlights": ["أهم معلم 1","أهم معلم 2","أهم معلم 3"], and a detailed cartographic English "imagePrompt" of that exact region.
Return ONLY valid JSON:
{"deckTitle":"...","subtitle":"...","slides":[{"layout":"cover"|"bullets"|"stats"|"compare"|"map"|"closing","title":"...","subtitle":"...","bullets":["..."],"stats":[{"value":"85%","label":"..."}],"leftTitle":"...","leftPoints":["..."],"rightTitle":"...","rightPoints":["..."],"isMap":false,"mapRegion":"","mapHighlights":["..."],"imagePrompt":"vivid English visual scene or geographic map description without text","speakerNote":"..."}]}
Slide 1 must be "cover", last slide "closing", middle slides varied across "bullets", "stats", "compare", and "map" (whenever geography/places/history appear).`;
    } else if (mode === "pdf") {
      prompt = `Design an ultra-engaging, student-motivating, magazine-grade A4 PDF study master guide covering ALL major chapters/ideas in this material:
"${topic}"
${langRule}
Make it visually inspiring for students: give every section a fitting emoji "icon", a vivid English "imagePrompt" (12-18 words, NO text in image) for an educational illustration or diagram, a clever "memoryHook" (حيلة ذكية لتثبيت المعلومة), and a motivating "callout".
Return ONLY valid JSON:
{"docTitle":"...","subtitle":"...","badge":"مذكرة تفوّق احترافية","motivationQuote":"جملة تحفيزية قصيرة تشجع الطالب على المذاكرة","executiveSummary":"...","sections":[{"icon":"⚡","heading":"...","body":"...","bullets":["..."],"memoryHook":"...","callout":"...","imagePrompt":"vivid English educational diagram or engraved concept illustration without text"}],"tableHeaders":["المفهوم / الفصل","الشرح المبسط","نقطة الامتحان الذهبية"],"tableRows":[["...","...","..."]],"conclusion":"..."}
Include 5 to 7 rich, crystal-clear sections.`;
    } else if (mode === "pdfToAnimationScript") {
      prompt = `You are an elite Arabic/English educational YouTube Whiteboard Animation scriptwriter (like After Skool & Kurzgesagt).
Transform this PDF lesson/book content into a SUPER engaging, vivid, high-retention whiteboard animation voiceover script that makes students LOVE the lesson and remember every idea:
"${topic}"
${
  lang === "en"
    ? "Write in energetic, crystal-clear storytelling English."
    : "اكتب السكربت بأسلوب شرح ممتع ومشوّق جدًا يجمع بين الفصحى السلسة ولمسة قريبة للطالب (بدون أي مقدمات مملة)."
}
Structure into 6 to 10 short, punchy paragraphs (each paragraph = 1 visual animated scene, 28 to 45 words). Start with a powerful hook question, explain every concept with a concrete visual metaphor, and end with a memorable 3-point recap.
Return ONLY valid JSON:
{"scriptTitle":"...","script":"Paragraph 1...\n\nParagraph 2...\n\nParagraph 3..."}`;
    } else if (mode === "infographic") {
      prompt = `Design a high-impact vertical infographic distilling the core pillars of this material:
"${topic}"
${langRule}
Return ONLY valid JSON:
{"title":"...","subtitle":"...","heroStats":[{"value":"90%","label":"..."},{"value":"3x","label":"..."},{"value":"5 د","label":"..."}],"steps":[{"icon":"🚀","title":"...","desc":"..."}],"takeaway":"..."}
Include 5 crisp steps.`;
    } else if (mode === "podcast") {
      prompt = `You are a viral NotebookLM-style 2-host podcast producer.
Create an engaging, lively, natural 2-host podcast dialogue (8 to 10 back-and-forth turns, alternating male host "أحمد" and female host "سلمى") discussing and simplifying the deepest insights of this material:
"${topic}"
${
  lang === "en"
    ? "Write in super natural, warm conversational English."
    : "اكتب الحوار بالعامية المصرية الراقية القريبة للقلب زي بودكاست يوتيوب شهير، مع أسئلة ذكية وردود ممتعة بدون أي مقدمات مملة."
}
Return ONLY valid JSON:
{"episodeTitle":"عنوان الحلقة الجذاب","summary":"ملخص سريع للحلقة في سطرين","turns":[{"speaker":"male","name":"أحمد","line":"..."},{"speaker":"female","name":"سلمى","line":"..."}]}`;
    } else if (mode === "mindmap") {
      prompt = `Distill this material into a crisp visual Mind Map structure:
"${topic}"
${langRule}
Return ONLY valid JSON:
{"centerTitle":"الفكرة المركزية (4 كلمات بحد أقصى)","branches":[{"title":"فرع رئيسي قصير","items":["نقطة قصيرة 1","نقطة قصيرة 2","نقطة قصيرة 3"]}]}
Include exactly 6 main branches, each with 3 ultra-concise items (max 4 words per item).`;
    } else if (mode === "flashcards") {
      prompt = `Create ${Math.max(8, Math.min(20, count))} high-retention study flashcards covering the most important concepts, definitions, and exam traps in this material:
"${topic}"
${langRule}
Return ONLY valid JSON:
{"deckTitle":"عنوان مجموعة البطاقات","cards":[{"front":"سؤال قصير أو مصطلح","back":"الإجابة الواضحة المركزة","tip":"حيلة ذكية لتثبيت المعلومة في الذاكرة"}]}`;
    } else {
      prompt = `Create a thorough interactive exam with ${count} questions (mix of mcq with 4 options and tf with 2 options) covering ALL sections of this material:
"${topic}"
${langRule}
Return ONLY valid JSON:
{"examTitle":"...","subject":"...","durationMin":${Math.max(15, Math.round(count * 1.5))},"questions":[{"id":1,"type":"mcq"|"tf","question":"...","options":["..."],"correctIndex":0,"explanation":"..."}]}`;
    }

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
                temperature: 0.6,
                maxOutputTokens: 8192,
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
