# ومضة ستوديو (Wamda Ad Studio) — مشروع SaaS حقيقي جاهز للنشر

مشروع ويب متكامل مبني بـ **Next.js 14 (App Router) + TypeScript + Tailwind CSS + Google Gemini API + Supabase + Stripe**.

## خطوات التشغيل والنشر الحقيقي (في 10 دقائق)

### 1. تثبيت المشروع محلياً
```bash
npm install
cp .env.example .env.local
```

### 2. إضافة مفاتيح الـ API داخل `.env.local`
1. **Gemini API Key:** احصل عليه من [Google AI Studio](https://aistudio.google.com/apikey) وضعه في `GEMINI_API_KEY`.
2. **Supabase (اختياري لحفظ الحملات والمستخدمين):** أنشئ مشروعاً مجانياً على [Supabase](https://supabase.com) وشغّل ملف `supabase/schema.sql` داخل SQL Editor، ثم انسخ الروابط والمفاتيح.
3. **Stripe (لتحصيل الاشتراكات):** أنشئ 3 باقات شهرية ($39 / $99 / $299) في [Stripe Dashboard](https://dashboard.stripe.com) وأضف مفاتيحك ومعرفات الأسعار.

### 3. التشغيل المحلي
```bash
npm run dev
```
افتح المتصفح على `http://localhost:3000`.

### 4. النشر أونلاين مجاناً على Vercel
1. ارفع هذا المجلد إلى مستودع خاص على GitHub.
2. اربط المستودع بحسابك على [Vercel](https://vercel.com).
3. أضف نفس متغيرات `.env.local` في إعدادات **Environment Variables** على Vercel واضغط **Deploy**.
