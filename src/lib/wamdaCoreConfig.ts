// Wamda 3.0 Phase 1 — Core Types, Presets, Themes, Voices, Plans & Pure Helpers

export type Variant = {
  title: string;
  body: string;
  cta: string;
  score: number;
  ctr: string;
  roas: string;
};
export type ScriptLine = { time: string; label: string; text: string };
export type AdResult = { variants: Variant[]; videoScript: ScriptLine[] };
export type MediaClip = { id: string; url: string; type: "image" | "video"; name: string };
export type ThemeKey = "neon" | "gold" | "fire" | "clean";
export type SceneKey = "marble" | "neon" | "nature" | "apple" | "volcano";
export type TabKey = "studio" | "photoshoot" | "cracker" | "vault" | "pricing";
export type PosterFormat = "story" | "post" | "square";
export type DialectKey = "egyptian" | "gulf" | "msa" | "levantine";
export type ViralHook = { type: string; text: string };
export type WeekDayPlan = {
  day: string;
  format: string;
  bestTime: string;
  goal: string;
  hook: string;
  caption: string;
};
export type CloseReply = { friendlyReply: string; urgentReply: string };
export type MockupKey = "tiktok" | "instagram" | "facebook";
export type AdLang = "ar" | "en";
export type VideoMode = "cinema" | "phoneShowcase" | "beforeAfter";
export type ColorGrade = "vivid" | "cinema" | "golden" | "moody";
export type VideoPace = "fast" | "normal" | "smooth";

export const COLOR_GRADES: Array<{ id: ColorGrade; label: string; filter: string }> = [
  { id: "vivid", label: "✨ ناصع", filter: "contrast(1.1) saturate(1.22) brightness(1.04)" },
  { id: "cinema", label: "🎬 سينما", filter: "contrast(1.18) saturate(0.92) brightness(0.98)" },
  { id: "golden", label: "☀️ ذهبي", filter: "contrast(1.08) saturate(1.18) sepia(0.16)" },
  { id: "moody", label: "🖤 فخم", filter: "contrast(1.22) saturate(0.82) brightness(0.92)" },
];
export type AudioMixMode = "ducking" | "sequential" | "clipOnly";
export type ResultTabKey = "ad" | "design" | "video" | "growth";
export type SavedBrand = { id: string; name: string; logo: string; color: string; link: string };

export const SEASONS = [
  { id: "", label: "⚡ عادي" },
  { id: "عرض رمضان الكريم", label: "🌙 رمضان" },
  { id: "عرض العيد الخاص", label: "🎉 العيد" },
  { id: "خصم الجمعة البيضاء", label: "🖤 الجمعة البيضاء" },
  { id: "عروض الصيف القوية", label: "☀️ الصيف" },
  { id: "عرض العودة للمدارس", label: "🎒 المدارس" },
];
export type FollowUpMsg = { timing: string; goal: string; text: string };

export const NICHE_PRESETS: Array<{
  id: string;
  label: string;
  platform: string;
  angle: string;
  theme: ThemeKey;
  voiceId: string;
}> = [
  { id: "apps", label: "📱 تطبيقات ومواقع", platform: "TikTok", angle: "حل مشكلة فوري", theme: "neon", voiceId: "Puck" },
  { id: "fashion", label: "👗 ملابس وأزياء", platform: "Instagram Reels", angle: "عرض لا يُفوّت", theme: "fire", voiceId: "Kore" },
  { id: "beauty", label: "✨ عطور وتجميل", platform: "Instagram Reels", angle: "قصة نجاح وتجربة", theme: "gold", voiceId: "Aoede" },
  { id: "food", label: "🍔 مطاعم وكافيهات", platform: "TikTok", angle: "عرض لا يُفوّت", theme: "fire", voiceId: "Puck" },
  { id: "edu", label: "🎓 كورسات وتعليم", platform: "Facebook", angle: "حل مشكلة فوري", theme: "clean", voiceId: "Charon" },
  { id: "real", label: "🏠 عقارات", platform: "Facebook", angle: "مقارنة وتفوق", theme: "gold", voiceId: "Charon" },
];
export type UgcScene = { time: string; camera: string; spoken: string; onScreen: string };
export type UgcPlan = { title: string; scenes: UgcScene[] };
export type AbWinner = {
  winnerIndex: number;
  winProbability: string;
  whyItWins: string;
  budgetSplit: string;
};
export type AdDoctorReport = {
  scores: { hook: number; persuasion: number; clarity: number; cta: number };
  verdict: string;
  upgraded: { title: string; body: string; cta: string; score: number };
};

export const QUICK_OBJECTIONS = [
  "السعر غالي شوية",
  "هفكر وأرجعلك",
  "مش واثق في الشراء أونلاين",
  "في خصم لو طلبت دلوقتي؟",
];

export const DIALECTS: Array<{ id: DialectKey; label: string }> = [
  { id: "egyptian", label: "🇪🇬 مصري بيّاع" },
  { id: "gulf", label: "🇸🇦 خليجي فخم" },
  { id: "msa", label: "📰 فصحى راقية" },
  { id: "levantine", label: "🇱🇧 شامي جذاب" },
];
export type PlanTier = "starter" | "pro" | "agency" | "lifetime";
export type ActivePlan = {
  tier: PlanTier;
  name: string;
  remaining: number | null;
  expiresAt: number | null;
  code: string;
};

export const BRAND_COLORS = [
  { label: "تلقائي", value: "" },
  { label: "بنفسجي", value: "#9333ea" },
  { label: "ذهبي", value: "#eab308" },
  { label: "أحمر ناري", value: "#f43f5e" },
  { label: "أزرق سماوي", value: "#0ea5e9" },
  { label: "أخضر زمردي", value: "#10b981" },
];

export type CompetitorReport = {
  competitorHook: string;
  whyItWorks: string[];
  weaknesses: string[];
  counterAd: {
    title: string;
    body: string;
    cta: string;
    videoHook: string;
    score: number;
  };
};

export type CampaignPlan = {
  targeting: {
    age: string;
    gender: string;
    locations: string;
    dailyBudget: string;
    bestTime: string;
    interests: string[];
  };
  hashtags: string[];
  salesReplies: Array<{ q: string; a: string }>;
};

export type SavedCampaign = {
  id: string;
  createdAt: string;
  productName: string;
  offer: string;
  productLink: string;
  platform: string;
  result: AdResult;
};

export const THEMES: Record<
  ThemeKey,
  { label: string; bg1: string; bg2: string; accent: string; text: string; badge: string }
> = {
  neon: {
    label: "نيون تيك توك",
    bg1: "#090418",
    bg2: "#1d1042",
    accent: "#a855f7",
    text: "#ffffff",
    badge: "#22d3ee",
  },
  gold: {
    label: "فاخر ذهبي",
    bg1: "#0c0a07",
    bg2: "#261d0e",
    accent: "#eab308",
    text: "#fefce8",
    badge: "#f59e0b",
  },
  fire: {
    label: "ناري للعروض",
    bg1: "#170507",
    bg2: "#3b0a14",
    accent: "#f43f5e",
    text: "#ffffff",
    badge: "#fb923c",
  },
  clean: {
    label: "أبيض عصري",
    bg1: "#0f172a",
    bg2: "#1e293b",
    accent: "#38bdf8",
    text: "#f8fafc",
    badge: "#34d399",
  },
};

export const SCENES: Record<
  SceneKey,
  {
    label: string;
    top: string;
    bottom: string;
    rim: string;
    podiumTop: string;
    podiumSide: string;
    textCol: string;
  }
> = {
  marble: {
    label: "🏛️ رخام ذهبي",
    top: "#0e0c0a",
    bottom: "#2a2117",
    rim: "rgba(250, 204, 21, 0.35)",
    podiumTop: "#3a2e1f",
    podiumSide: "#1a140d",
    textCol: "#fde68a",
  },
  neon: {
    label: "⚡ نيون سايبر",
    top: "#070316",
    bottom: "#1e0b3a",
    rim: "rgba(34, 211, 238, 0.38)",
    podiumTop: "#2b1252",
    podiumSide: "#120624",
    textCol: "#67e8f9",
  },
  nature: {
    label: "🌿 شمس وطبيعة",
    top: "#1c2b20",
    bottom: "#3c4f37",
    rim: "rgba(253, 224, 71, 0.30)",
    podiumTop: "#d6c3a5",
    podiumSide: "#9c8566",
    textCol: "#fef9c3",
  },
  apple: {
    label: "🍎 استوديو أبل",
    top: "#e2e8f0",
    bottom: "#cbd5e1",
    rim: "rgba(255, 255, 255, 0.85)",
    podiumTop: "#f8fafc",
    podiumSide: "#94a3b8",
    textCol: "#0f172a",
  },
  volcano: {
    label: "🔥 درامي ناري",
    top: "#160405",
    bottom: "#3b0a0f",
    rim: "rgba(251, 146, 60, 0.38)",
    podiumTop: "#2c1114",
    podiumSide: "#140608",
    textCol: "#fed7aa",
  },
};

export const VOICES = [
  {
    id: "Fenrir",
    label: "🔥 شاب حماسي (إعلانات قوية)",
    enLabel: "🔥 Hype Male (Ads)",
    style: "energetic, punchy commercial delivery",
  },
  {
    id: "Puck",
    label: "🎙️ شاب شبابي (تيك توك)",
    enLabel: "🎙️ Upbeat Male (TikTok)",
    style: "upbeat, lively, friendly delivery",
  },
  {
    id: "Charon",
    label: "🎬 رجل فخم (براند عالمي)",
    enLabel: "🎬 Deep Male (Luxury)",
    style: "calm, deep, authoritative luxury delivery",
  },
  {
    id: "Zephyr",
    label: "✨ بنت حماسية (ريلز)",
    enLabel: "✨ Bright Female (Reels)",
    style: "bright, cheerful, fast-paced social delivery",
  },
  {
    id: "Sulafat",
    label: "💎 بنت ناعمة (عطور وفخامة)",
    enLabel: "💎 Warm Female (Luxury)",
    style: "warm, smooth, elegant delivery",
  },
  {
    id: "Kore",
    label: "💼 بنت واثقة (رسمي)",
    enLabel: "💼 Firm Female (Pro)",
    style: "clear, confident, professional delivery",
  },
];

export const PLANS: Array<{
  id: PlanTier;
  name: string;
  egp: string;
  usd: string;
  period: string;
  quota: number | null;
  days: number | null;
  badge?: string;
  desc: string;
}> = [
  {
    id: "starter",
    name: "البداية",
    egp: "99 ج.م",
    usd: "$5",
    period: "/ شهرياً",
    quota: 100,
    days: 30,
    desc: "100 حملة إعلانية شهرياً + مذيع بشري + تصوير منتجات + خطة استهداف",
  },
  {
    id: "pro",
    name: "المتاجر المتوسطة",
    egp: "199 ج.م",
    usd: "$12",
    period: "/ شهرياً",
    quota: 400,
    days: 30,
    desc: "400 حملة إعلانية شهرياً + مونتاج سينمائي + هوية براند + كاشف المنافسين",
  },
  {
    id: "agency",
    name: "وكالات التسويق",
    egp: "499 ج.م",
    usd: "$29",
    period: "/ شهرياً",
    quota: 2000,
    days: 30,
    desc: "2,000 حملة إعلانية شهرياً + دعم أولوية + استخدام تجاري لعملائك",
  },
  {
    id: "lifetime",
    name: "مدى الحياة VIP",
    egp: "999 ج.م",
    usd: "$59",
    period: "دفعة واحدة مدى الحياة",
    quota: null,
    days: null,
    badge: "الأكثر توفيراً 👑",
    desc: "حملات لا محدودة مدى الحياة + بدون تجديد شهري + كل التحديثات المستقبلية مجاناً",
  },
];

export function sanitizeUrl(raw: string): string {
  let s = raw.trim();
  if (!s) return "";
  s = s.replace(/^(https?:\/\/)+/i, "https://");
  if (!/^https?:\/\//i.test(s)) s = "https://" + s;
  return s;
}

export function stripForSpeech(raw?: string | null): string {
  return String(raw || "")
    .replace(/https?:\/\/\S+/gi, "")
    .replace(/[#*_~`>|]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxW: number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let cur = "";
  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    const test = cur ? `${cur} ${w}` : w;
    if (ctx.measureText(test).width > maxW && cur) {
      lines.push(cur);
      cur = w;
    } else {
      cur = test;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}
