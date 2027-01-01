import { NextRequest, NextResponse } from "next/server";
import {
  getGeminiApiKeys,
  VERIFIED_FAST_CHAIN,
  markKeyCooldown,
  isKeyCoolingDown,
} from "@/lib/geminiKeyPool";

export const maxDuration = 45;

type FrameInput = {
  timestampSec: number;
  imageBase64: string;
  mimeType?: string;
};

type NarratorSegment = {
  startSec: number;
  endSec: number;
  featureBadge: string;
  caption: string;
  narration: string;
  focusX: number;
  focusY: number;
  zoom: number;
};

function formatSec(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
}

function getDialectInstruction(dialect: string): string {
  switch (dialect) {
    case "gulf":
      return "اكتب الشرح باللهجة الخليجية البيضاء الطبيعية الواضحة (مثل: شوف هنا، بكل بساطة، تقدر تختار).";
    case "msa":
      return "اكتب الشرح بالعربية الفصحى السلسة الحديثة الواضحة المناسبة للتعليق الصوتي الاحترافي.";
    case "english":
      return "Write the entire hookTitle, narration, feature badges, captions, and social caption in natural, punchy American English.";
    default:
      return "اكتب الشرح باللهجة المصرية العامية الطبيعية الواضحة والقريبة للناس (مثل: بص هنا، بضغطة واحدة، هيطلعلك فوراً).";
  }
}

function getToneInstruction(tone: string): string {
  switch (tone) {
    case "tutorial":
      return "الأسلوب: شرح عملي هادئ وواضح خطوة بخطوة يوضح للمستخدم فائدة كل زرار وشاشة ظاهرة قدامه.";
    case "viral_hook":
      return "الأسلوب: سريع ومشوق جداً لريلز تيك توك وإنستجرام — ابدأ أول ثانيتين بخطاف يوقف التمرير، وخلي كل جملة قصيرة وحماسية.";
    default:
      return "الأسلوب: بيعي ذكي ومقنع — اربط كل ميزة ظاهرة على الشاشة بالفائدة المباشرة للمستخدم، واختم بدعوة واضحة للتجربة أو الاشتراك.";
  }
}

function parseJsonSafe(raw: string): Record<string, unknown> | null {
  const cleaned = raw
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```\s*$/i, "")
    .trim();
  try {
    return JSON.parse(cleaned) as Record<string, unknown>;
  } catch {
    const first = cleaned.indexOf("{");
    const last = cleaned.lastIndexOf("}");
    if (first !== -1 && last > first) {
      try {
        return JSON.parse(cleaned.slice(first, last + 1)) as Record<string, unknown>;
      } catch {
        return null;
      }
    }
    return null;
  }
}

function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n));
}

export async function POST(req: NextRequest) {
  try {
    const keys = getGeminiApiKeys();
    if (!keys.length) {
      return NextResponse.json(
        { error: "مفتاح GEMINI_API_KEY غير مضبوط على السيرفر" },
        { status: 500 }
      );
    }

    const body = await req.json();
    const rawFrames = Array.isArray(body.frames) ? (body.frames as FrameInput[]) : [];
    const durationSec = Math.max(4, Math.min(180, Number(body.durationSec) || 20));
    const appName = String(body.appName || "").trim().slice(0, 80);
    const offer = String(body.offer || "").trim().slice(0, 140);
    const dialect = String(body.dialect || "egyptian");
    const tone = String(body.tone || "sales");

    const frames = rawFrames
      .filter((f) => f && typeof f.imageBase64 === "string" && f.imageBase64.length > 100)
      .slice(0, 10);

    if (frames.length === 0) {
      return NextResponse.json(
        { error: "ارفع فيديو تسجيل شاشة الأول لاستخراج اللقطات" },
        { status: 400 }
      );
    }

    const targetSegments = Math.max(3, Math.min(7, Math.round(durationSec / 5)));

    const promptText = `أنت مخرج إعلانات ومونتير سينمائي ومعلّق صوتي محترف متخصص في فيديوهات شرح التطبيقات الفيرال (Apple-style App Demo Reels).
أمامك ${frames.length} لقطات حقيقية مأخوذة بالترتيب الزمني من تسجيل شاشة مدته ${durationSec.toFixed(1)} ثانية.
${appName ? `اسم التطبيق / المنتج: ${appName}` : ""}
${offer ? `العرض أو الدعوة المطلوبة في نهاية الفيديو: ${offer}` : ""}
${getDialectInstruction(dialect)}
${getToneInstruction(tone)}

قواعد صارمة جداً:
1. انظر بدقة لكل لقطة واقرأ الأزرار والنصوص والنتائج والشاشات الظاهرة فعلياً فيها. اشرح الميزات الحقيقية التي تراها أمامك بالترتيب الزمني ولا تخترع ميزات غير موجودة.
2. قسّم الشرح إلى ${targetSegments} مقاطع متتالية تغطي الفيديو من الثانية 0 إلى الثانية ${Math.round(durationSec)} بدون فراغات.
3. طول نص narration في كل مقطع يجب أن يناسب مدة المقطع بالثواني (حوالي 2.3 كلمة لكل ثانية) حتى يظل الصوت متزامناً مع الشاشة.
4. نص narration يكون كلاماً منطوقاً طبيعياً 100% بدون أي إيموجي أو رموز أو أقواس أو نجوم.
5. لكل مقطع حدّد إحداثيات الزوم والتركيز السينمائي على أهم زر أو بطاقة ظاهرة في الشاشة:
   - focusX: رقم من 20 إلى 80 (الموضع الأفقي للميزة بنسبة مئوية من الشاشة)
   - focusY: رقم من 20 إلى 80 (الموضع الرأسي للميزة بنسبة مئوية من الشاشة)
   - zoom: رقم بين 1.0 (شاشة كاملة) و 1.38 (زوم سينمائي على الميزة)
6. hookTitle: عنوان خطاف قصير وقوي جداً (3 إلى 7 كلمات) يظهر كغلاف وكارت افتتاحي في أول ثانيتين يوقف المشاهد.
7. featureBadge: عنوان قصير (2 إلى 4 كلمات) يظهر كشارة فوق الفيديو للميزة الظاهرة.
8. caption: جملة مختصرة وجذابة (4 إلى 9 كلمات) تظهر كترجمة كاريوكي متحركة.
9. socialCaption: كابشن جاهز للنشر على تيك توك وإنستجرام مع 5 هاشتاجات.

أرجع JSON فقط بهذا الشكل الدقيق بدون أي كلام إضافي:
{
  "detectedAppTitle": "اسم التطبيق أو الخدمة الظاهرة في الشاشة",
  "hookTitle": "عنوان خطاف قوي يوقف التمرير",
  "segments": [
    {
      "startSec": 0,
      "endSec": 4,
      "featureBadge": "اختبار سريع",
      "caption": "اختبر مستواك الحقيقي في 60 ثانية",
      "narration": "بص هنا أول ما تفتح التطبيق هيطلعلك اختبار سريع يعرفك مستواك الحقيقي",
      "focusX": 50,
      "focusY": 42,
      "zoom": 1.18
    }
  ],
  "socialCaption": "كابشن جاهز للنشر مع هاشتاجات"
}`;

    const parts: Array<Record<string, unknown>> = [{ text: promptText }];
    for (let i = 0; i < frames.length; i++) {
      const f = frames[i];
      parts.push({
        text: `لقطة #${i + 1} عند الثانية ${formatSec(f.timestampSec)} (${Number(f.timestampSec).toFixed(1)}s):`,
      });
      parts.push({
        inline_data: {
          mime_type: f.mimeType || "image/jpeg",
          data: f.imageBase64,
        },
      });
    }

    let lastError = "تعذر تحليل تسجيل الشاشة حالياً";

    for (const model of VERIFIED_FAST_CHAIN) {
      for (const apiKey of keys) {
        if (isKeyCoolingDown(apiKey)) continue;
        try {
          const controller = new AbortController();
          const timer = setTimeout(() => controller.abort(), 32000);
          const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
          const res = await fetch(url, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            signal: controller.signal,
            body: JSON.stringify({
              contents: [{ role: "user", parts }],
              generationConfig: {
                temperature: 0.45,
                responseMimeType: "application/json",
              },
            }),
          });
          clearTimeout(timer);

          if (res.status === 429) {
            markKeyCooldown(apiKey);
            lastError = "ضغط مؤقت على مفاتيح الذكاء الاصطناعي";
            continue;
          }
          if (!res.ok) {
            const errTxt = await res.text().catch(() => "");
            lastError = `HTTP ${res.status}: ${errTxt.slice(0, 120)}`;
            continue;
          }

          const json = (await res.json()) as {
            candidates?: Array<{
              content?: { parts?: Array<{ text?: string }> };
            }>;
          };
          const rawText =
            json?.candidates?.[0]?.content?.parts
              ?.map((p) => p.text || "")
              .join("\n")
              .trim() || "";

          const parsed = parseJsonSafe(rawText);
          const rawSegs = Array.isArray(parsed?.segments) ? parsed.segments : [];
          if (!rawSegs.length) {
            lastError = "الاستجابة لا تحتوي على مقاطع شرح صالحة";
            continue;
          }

          const step = durationSec / rawSegs.length;
          const segments: NarratorSegment[] = rawSegs.map((s: unknown, idx: number) => {
            const obj = (s && typeof s === "object" ? s : {}) as Record<string, unknown>;
            const fallbackStart = Number((idx * step).toFixed(1));
            const fallbackEnd = Number(
              (idx === rawSegs.length - 1 ? durationSec : (idx + 1) * step).toFixed(1)
            );
            const startSec =
              typeof obj.startSec === "number" && Number.isFinite(obj.startSec)
                ? Math.max(0, Math.min(durationSec, obj.startSec))
                : fallbackStart;
            const endSec =
              typeof obj.endSec === "number" && Number.isFinite(obj.endSec) && obj.endSec > startSec
                ? Math.min(durationSec, obj.endSec)
                : Math.max(startSec + 1.5, fallbackEnd);

            const cleanNarration = String(obj.narration || "")
              .replace(/[*#_`~[\]]/g, "")
              .replace(/\s+/g, " ")
              .trim();

            return {
              startSec,
              endSec,
              featureBadge: String(obj.featureBadge || `ميزة ${idx + 1}`).trim().slice(0, 42),
              caption: String(obj.caption || cleanNarration).trim().slice(0, 110),
              narration: cleanNarration,
              focusX: clamp(Number(obj.focusX) || 50, 20, 80),
              focusY: clamp(Number(obj.focusY) || 45, 20, 80),
              zoom: clamp(Number(obj.zoom) || (idx % 2 === 0 ? 1.08 : 1.22), 1.0, 1.38),
            };
          });

          for (let i = 0; i < segments.length; i++) {
            if (i === 0) segments[i].startSec = 0;
            else segments[i].startSec = segments[i - 1].endSec;
            if (i === segments.length - 1) {
              segments[i].endSec = Number(durationSec.toFixed(1));
            } else if (segments[i].endSec <= segments[i].startSec + 1) {
              segments[i].endSec = Number(
                Math.min(durationSec, segments[i].startSec + step).toFixed(1)
              );
            }
          }

          return NextResponse.json({
            model,
            detectedAppTitle: String(parsed?.detectedAppTitle || appName || "التطبيق").trim(),
            hookTitle: String(
              parsed?.hookTitle || segments[0]?.caption || appName || "اكتشف الميزة الجديدة"
            )
              .trim()
              .slice(0, 70),
            segments,
            socialCaption: String(parsed?.socialCaption || "").trim(),
          });
        } catch (err: unknown) {
          lastError = err instanceof Error ? err.message : "خطأ أثناء الاتصال بـ Gemini";
        }
      }
    }

    return NextResponse.json({ error: lastError }, { status: 502 });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "حدث خطأ غير متوقع" },
      { status: 500 }
    );
  }
}
