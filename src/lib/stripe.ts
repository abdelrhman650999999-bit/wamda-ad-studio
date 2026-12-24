import Stripe from "stripe";

export const stripe = process.env.STRIPE_SECRET_KEY
  ? new Stripe(process.env.STRIPE_SECRET_KEY)
  : null;

export const PLANS = {
  starter: {
    name: "باقة المتاجر الصغيرة",
    priceUsd: 39,
    credits: 100,
    priceId: process.env.STRIPE_PRICE_STARTER || "",
    features: ["100 حملة إعلانية شهرياً", "توليد نصوص + سكريبتات فيديو", "دعم تيك توك وإنستغرام"],
  },
  pro: {
    name: "باقة النمو للمتاجر المتوسطة",
    priceUsd: 99,
    credits: 400,
    priceId: process.env.STRIPE_PRICE_PRO || "",
    features: ["400 حملة إعلانية شهرياً", "تحليل صور المنتجات بالذكاء الاصطناعي", "حفظ وتصدير غير محدود"],
  },
  agency: {
    name: "باقة وكالات التسويق",
    priceUsd: 299,
    credits: 2000,
    priceId: process.env.STRIPE_PRICE_AGENCY || "",
    features: ["2,000 حملة إعلانية شهرياً", "مساحات عمل متعددة للعملاء", "أولوية في سرعة التوليد"],
  },
} as const;

export type PlanKey = keyof typeof PLANS;
