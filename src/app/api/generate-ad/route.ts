import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { supabaseAdmin } from "@/lib/supabase";

export async function POST(req: NextRequest) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "مفتاح GEMINI_API_KEY غير مضاف في ملف .env.local" },
        { status: 500 }
      );
    }

    const body = await req.json();
    const { productName, offer, platform, angle, imageBase64, imageMimeType, userId } = body;

    if (!productName) {
      return NextResponse.json({ error: "اسم المنتج مطلوب" }, { status: 400 });
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({
      model: "gemini-3.5-flash-lite",
      generationConfig: { responseMimeType: "application/json" },
    });

    const prompt = `أنت خبير تسويق إلكتروني وكتابة إعلانات (Performance Marketing Copywriter) للسوق العربي.
المطلوب: أنشئ حملة إعلانية عالية التحويل للمنتج التالي:
- اسم المنتج: ${productName}
- العرض الترويجي: ${offer || "عرض خاص لفترة محدودة"}
- المنصة المستهدفة: ${platform || "TikTok"}
- الزاوية البيعية: ${angle || "حل مشكلة فوري"}

أرجع النتيجة بصيغة JSON مطابقة تماماً لهذا الهيكل بدون أي نص إضافي:
{
  "variants": [
    {
      "title": "عنوان خاطف قصير (أقل من 9 كلمات)",
      "body": "نص إعلاني مقنع (جملتان كحد أقصى)",
      "cta": "نص زر الدعوة للشراء (3 إلى 5 كلمات)",
      "score": 94,
      "ctr": "4.8%",
      "roas": "4.3x"
    }
  ],
  "videoScript": [
    { "time": "0 - 3 ث", "label": "الهوك الخاطف", "text": "..." },
    { "time": "3 - 10 ث", "label": "الإثبات والقيمة", "text": "..." },
    { "time": "10 - 15 ث", "label": "الدعوة للشراء", "text": "..." }
  ]
}
ملاحظة: أنشئ 3 عناصر داخل مصفوفة variants بأفكار مختلفة لاختبار A/B.`;

    const parts: Array<string | { inlineData: { data: string; mimeType: string } }> = [prompt];
    if (imageBase64 && imageMimeType) {
      parts.push({
        inlineData: {
          data: imageBase64,
          mimeType: imageMimeType,
        },
      });
    }

    const result = await model.generateContent(parts);
    const rawText = result.response.text();
    const parsed = JSON.parse(rawText);

    // حفظ الحملة في Supabase تلقائياً في حال ربط قاعدة البيانات
    if (supabaseAdmin && userId) {
      await supabaseAdmin.from("ad_campaigns").insert({
        user_id: userId,
        product_name: productName,
        offer: offer || "",
        platform: platform || "TikTok",
        angle: angle || "problem",
        variants: parsed.variants,
        video_script: parsed.videoScript,
      });
    }

    return NextResponse.json(parsed);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "حدث خطأ أثناء توليد الإعلان";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
