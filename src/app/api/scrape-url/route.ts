export const maxDuration = 45;
import { NextRequest, NextResponse } from "next/server";
import { getRotatingGeminiAI, pickGeminiApiKey } from "@/lib/geminiKeyPool";

const ALLOWED_ANGLES = [
  "عرض لا يُفوّت",
  "حل مشكلة فوري",
  "مقارنة وتفوق",
  "قصة نجاح وتجربة",
];

function extractMeta(html: string, key: string): string {
  const re1 = new RegExp(
    `<meta[^>]+(?:property|name)=["']${key}["'][^>]+content=["']([^"']+)["']`,
    "i"
  );
  const re2 = new RegExp(
    `<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["']${key}["']`,
    "i"
  );
  const m = html.match(re1) || html.match(re2);
  return m ? m[1].trim() : "";
}

function stripHtmlToText(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/\s+/g, " ")
    .trim();
}

export async function POST(req: NextRequest) {
  try {
    const apiKey = pickGeminiApiKey();
    if (!apiKey) {
      return NextResponse.json(
        { error: "مفتاح GEMINI_API_KEY غير مضبوط على السيرفر" },
        { status: 500 }
      );
    }

    const body = await req.json();
    let rawUrl = String(body?.url || "").trim();
    if (!rawUrl) {
      return NextResponse.json({ error: "اكتب رابط المنتج أو التطبيق الأول" }, { status: 400 });
    }
    rawUrl = rawUrl.replace(/^(https?:\/\/)+/i, "https://");
    if (!/^https?:\/\//i.test(rawUrl)) rawUrl = "https://" + rawUrl;

    let parsedUrl: URL;
    try {
      parsedUrl = new URL(rawUrl);
    } catch {
      return NextResponse.json({ error: "الرابط غير صحيح، تأكد من كتابته بشكل سليم" }, { status: 400 });
    }

    let title = "";
    let ogTitle = "";
    let ogDesc = "";
    let pageSnippet = "";

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 7000);
    try {
      const resp = await fetch(parsedUrl.toString(), {
        signal: controller.signal,
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36",
          Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
          "Accept-Language": "ar,en-US;q=0.9,en;q=0.8",
        },
        redirect: "follow",
      });
      if (resp.ok) {
        const html = (await resp.text()).slice(0, 120000);
        const tMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
        title = tMatch ? tMatch[1].replace(/\s+/g, " ").trim() : "";
        ogTitle = extractMeta(html, "og:title") || extractMeta(html, "twitter:title");
        ogDesc =
          extractMeta(html, "og:description") ||
          extractMeta(html, "description") ||
          extractMeta(html, "twitter:description");
        pageSnippet = stripHtmlToText(html).slice(0, 2200);
      }
    } catch {
      // Fallback gracefully to URL slug analysis if site blocks bots
    } finally {
      clearTimeout(timer);
    }

    const genAI = getRotatingGeminiAI();
    const model = genAI.getGenerativeModel({
      model: "gemini-3.5-flash-lite",
      generationConfig: { responseMimeType: "application/json" },
    });

    const prompt = `أنت خبير تسويق إلكتروني عربي. استخرج بيانات إعلانية جاهزة بالعربية من معلومات الرابط التالية:
URL: ${parsedUrl.toString()}
Title: ${title || "غير متوفر"}
OG Title: ${ogTitle || "غير متوفر"}
Description: ${ogDesc || "غير متوفر"}
Page Text: ${pageSnippet || "غير متوفر"}

أرجع JSON فقط بهذا الشكل الدقيق بدون أي نص إضافي:
{
  "productName": "اسم المنتج أو التطبيق بشكل جذاب ومختصر بالعربية (بحد أقصى 55 حرف)",
  "offer": "أقوى ميزة أو عرض ترويجي أو سعر مستخرج من الصفحة بالعربية (بحد أقصى 80 حرف)",
  "angle": "اختر قيمة واحدة بالضبط من: عرض لا يُفوّت | حل مشكلة فوري | مقارنة وتفوق | قصة نجاح وتجربة"
}`;

    const aiRes = await model.generateContent(prompt);
    const rawText = aiRes.response.text().trim();
    const cleaned = rawText.replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
    const data = JSON.parse(cleaned);

    const safeAngle = ALLOWED_ANGLES.includes(data.angle) ? data.angle : ALLOWED_ANGLES[0];

    return NextResponse.json({
      productName: String(data.productName || ogTitle || title || parsedUrl.hostname).slice(0, 80),
      offer: String(data.offer || ogDesc || "").slice(0, 120),
      angle: safeAngle,
    });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "تعذر سحب البيانات من الرابط" },
      { status: 500 }
    );
  }
}
