"use client";
import React, { useState } from "react";
import { triggerHaptic } from "./WamdaDesignSystem30";

export interface MotionTemplatePreset {
  id: string;
  arLabel: string;
  enLabel: string;
  topicAr: string;
  topicEn: string;
  offerAr: string;
  offerEn: string;
  goal: "sales" | "infographic" | "launch" | "edu";
}

const MOTION_PRESETS: MotionTemplatePreset[] = [
  {
    id: "app-launch",
    arLabel: "📱 إطلاق تطبيق",
    enLabel: "📱 App Launch",
    topicAr: "تطبيق ومضة الذكي لإدارة وقتك ومضاعفة إنتاجيتك",
    topicEn: "Smart mobile app to double your daily focus",
    offerAr: "حمّله مجاناً الآن وجرّب باقة PRO لمدة 7 أيام",
    offerEn: "Download free today — 7-day PRO trial",
    goal: "launch",
  },
  {
    id: "ecom-sale",
    arLabel: "🛍️ عرض متجر",
    enLabel: "🛍️ Store Sale",
    topicAr: "أقوى عروض التوفير على الساعات والإكسسوارات الأصلية",
    topicEn: "Flash sale on luxury watches & accessories",
    offerAr: "خصم 40% + شحن مجاني لحد باب البيت اليوم فقط",
    offerEn: "40% OFF + Free Express Delivery Today",
    goal: "sales",
  },
  {
    id: "course-edu",
    arLabel: "🎓 كورس تعليمي",
    enLabel: "🎓 Online Course",
    topicAr: "أتقن الإنجليزية الأمريكية في 30 يوم بدون حفظ ممل",
    topicEn: "Master spoken American English in 30 days",
    offerAr: "سجّل الآن واحصل على خصم 50% + متابعة يومية",
    offerEn: "Enroll now for 50% OFF + daily coaching",
    goal: "edu",
  },
  {
    id: "stats-info",
    arLabel: "📊 إنفوجرافيك أرقام",
    enLabel: "📊 Data Infographic",
    topicAr: "ليه 80% من الفيديوهات القصيرة بتجيب مبيعات أعلى في 2026؟",
    topicEn: "Why short-form video drives 80% higher conversions",
    offerAr: "احفظ الفيديو وابدأ تطبيق الخطة من النهاردة",
    offerEn: "Save this breakdown and start today",
    goal: "infographic",
  },
  {
    id: "local-biz",
    arLabel: "🏥 خدمة محلية",
    enLabel: "🏥 Local Service",
    topicAr: "عيادة وتجميل بأحدث الأجهزة العالمية ونتائج فورية",
    topicEn: "Modern clinic care with instant booking",
    offerAr: "احجز كشفك الأول بخصم خاص عبر واتساب",
    offerEn: "Book your first visit via WhatsApp today",
    goal: "sales",
  },
  {
    id: "real-estate",
    arLabel: "🏢 عقارات فاخرة",
    enLabel: "🏢 Real Estate",
    topicAr: "امتلك وحدتك السكنية بأطول فترة سداد بدون فوائد",
    topicEn: "Own your modern home with flexible installments",
    offerAr: "مقدم 10% وتقسيط حتى 8 سنوات — تواصل معنا الآن",
    offerEn: "10% down payment — Contact us today",
    goal: "launch",
  },
];

export function MotionQuickPresets30({
  isEn,
  scenesCount,
  totalDuration,
  onSelectPreset,
}: {
  isEn: boolean;
  scenesCount: number;
  totalDuration: number;
  onSelectPreset: (preset: MotionTemplatePreset) => void;
}) {
  const [picked, setPicked] = useState<string>("");

  return (
    <div className="rounded-2xl bg-black/45 border border-amber-400/25 p-3 space-y-2">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-1.5">
          <span className="px-2 py-0.5 rounded-lg bg-gradient-to-r from-amber-300 to-amber-500 text-slate-950 text-[10px] font-black">
            MOTION 3.0
          </span>
          <span className="text-[11px] font-black text-white">
            {isEn ? "1-Tap Commercial Presets" : "قوالب موشن تجارية جاهزة بضغطة"}
          </span>
        </div>
        <span className="text-[10px] font-bold text-emerald-300 bg-emerald-500/10 border border-emerald-400/25 px-2 py-0.5 rounded-full">
          🔇 {isEn ? "Zero Music • Pure SFX" : "بدون موسيقى 100%"} • {scenesCount}{" "}
          {isEn ? "scenes" : "مشهد"} ({totalDuration.toFixed(1)}s)
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
        {MOTION_PRESETS.map((p) => {
          const active = picked === p.id;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => {
                triggerHaptic("success");
                setPicked(p.id);
                onSelectPreset(p);
              }}
              className={`px-2.5 py-2 rounded-xl text-start border text-[11px] font-black wamda-press truncate ${
                active
                  ? "bg-amber-400 text-slate-950 border-amber-300"
                  : "bg-white/[0.05] text-white/85 border-white/10 hover:bg-amber-400/15 hover:border-amber-400/35"
              }`}
            >
              {isEn ? p.enLabel : p.arLabel}
            </button>
          );
        })}
      </div>
    </div>
  );
}

const YOUTUBE_SCRIPT_KITS: Array<{
  id: string;
  arLabel: string;
  enLabel: string;
  scriptAr: string;
  scriptEn: string;
}> = [
  {
    id: "ai-tech",
    arLabel: "🤖 ذكاء اصطناعي",
    enLabel: "🤖 AI & Future",
    scriptAr:
      "هل تخيلت يوم إنك تقدر تبني مشروع رقمي كامل من موبايلك بس؟ في الفيديو ده هنكشف 3 أدوات ذكاء اصطناعي بتوفر عليك 10 ساعات شغل كل أسبوع.\n\nالأداة الأولى هي تحويل أفكارك لسكريبتات ومشاهد جاهزة في ثواني، بدون ما تحتاج فريق إنتاج كبير.\n\nالأداة الثانية هي تنظيم وقتك ومهامك بجدول ذكي يركز على الحاجات اللي بتجيب نتيجة حقيقية.\n\nالأداة الثالثة هي تحليل منافسينك ومعرفة إيه اللي جمهورك فعلاً بيدور عليه قبل ما تبدأ.\n\nلو عايز تبدأ صح من النهاردة، اختار أداة واحدة بس وطبقها لمدة 7 أيام وهتشوف الفرق بنفسك!",
    scriptEn:
      "Have you ever wondered how solo creators build full digital businesses right from their phone? Today we break down 3 AI workflows that save 10 hours every week.\n\nFirst, turn raw ideas into structured scripts and motion scenes in seconds instead of spending days editing.\n\nSecond, automate your weekly publishing calendar so you stay consistent without burnout.\n\nThird, analyze top-performing hooks in your niche before recording a single line.\n\nPick just one workflow today, apply it for 7 days, and watch your output multiply.",
  },
  {
    id: "habits",
    arLabel: "🧠 عادات وتركيز",
    enLabel: "🧠 Deep Focus",
    scriptAr:
      "ليه بنحس إن اليوم بيخلص بسرعة من غير ما ننجز أهم حاجة علينا؟ السبب مش قلة الوقت، السبب هو تشتيت أول ساعة في يومك.\n\nلما تبدأ صباحك بتصفح السوشيال ميديا، عقلك بيدخل في وضع استهلاك بدل وضع الإنتاج.\n\nالحل العملي بسيط جدًا: طبّق قاعدة الـ 25 دقيقة بدون موبايل على أهم مهمة واحدة بس أول ما تصحى.\n\nبعد أسبوع واحد بس هتلاحظ إن هدوءك زاد وإنجازك تضاعف من غير ضغط عصبي.\n\nاكتبلي في التعليقات إيه أول مهمة هتبدأ بيها بكرة الصبح!",
    scriptEn:
      "Why do entire days fly by without finishing our most important task? It is rarely a lack of time — it is how we spend the first 60 minutes.\n\nWhen you start the morning scrolling feeds, your brain locks into passive consumption mode.\n\nThe fix is simple: run one distraction-free 25-minute sprint on your single highest-leverage task.\n\nWithin one week, your clarity and momentum will feel completely different.\n\nComment below the one task you will tackle first tomorrow morning!",
  },
  {
    id: "business",
    arLabel: "💰 تجارة ومبيعات",
    enLabel: "💰 Business",
    scriptAr:
      "العميل مش بيشتري المنتج نفسه، العميل بيشتري النتيجة اللي المنتج هيحققها في حياته.\n\nعشان كده أغلب الإعلانات بتفشل لما بتتكلم عن المواصفات التقنية وتنسى المشكلة الحقيقية اللي عند المشتري.\n\nفي أول 3 ثواني من أي فيديو إعلاني، لازم تسمّي المشكلة بوضوح عشان العميل يقول: ده بيتكلم عني!\n\nبعدها اعرض الحل ببساطة مع دليل حقيقي وعرض واضح يشجعه ياخد قرار النهاردة.\n\nجرّب المعادلة دي في إعلانك الجاي وشوف الفرق في الرسايل والمبيعات.",
    scriptEn:
      "Customers rarely buy features — they buy the transformation your product brings to their life.\n\nThat is why most ads stall when they list specs instead of addressing the real pain point.\n\nIn the first 3 seconds, name the exact problem clearly so the right buyer stops scrolling.\n\nThen present your solution with proof and a clear next step they can take right now.\n\nApply this formula on your next campaign and compare the response.",
  },
  {
    id: "history",
    arLabel: "🏛️ قصة وثائقية",
    enLabel: "🏛️ Documentary",
    scriptAr:
      "من أكتر من ألف سنة، كانت مكتبة بيت الحكمة في بغداد أعظم مركز علمي على وجه الأرض.\n\nاجتمع فيها علماء الرياضيات والفلك والطب لترجمة وتطوير علوم العالم، ومن هناك ظهرت أسس الجبر والخوارزميات اللي بيشتغل بيها كل كمبيوتر وموبايل في إيدنا النهاردة.\n\nالقصة دي بتفكرنا إن النهضة الحقيقية دايمًا بتبدأ بالفضول، والتعلم المستمر، والعمل الجماعي المنظم.\n\nاشترك في القناة عشان نكمل رحلتنا في أعظم قصص التاريخ والعلوم!",
    scriptEn:
      "Over a thousand years ago, the House of Wisdom stood as one of the greatest centers of learning in human history.\n\nScholars across mathematics, astronomy, and medicine gathered to preserve and advance knowledge — laying foundations for algebra and algorithms powering modern technology today.\n\nHistory reminds us that every leap forward begins with curiosity, discipline, and shared knowledge.\n\nSubscribe to explore more remarkable chapters of science and history!",
  },
];

export function ScriptToMotionToolkit30({
  isEn,
  scriptText,
  onSetScript,
}: {
  isEn: boolean;
  scriptText: string;
  onSetScript: (next: string) => void;
}) {
  const [notice, setNotice] = useState<string | null>(null);

  const cleanAndFormatScript = () => {
    triggerHaptic("success");
    if (!scriptText.trim()) {
      setNotice(isEn ? "Paste a script first or pick a starter kit below" : "الصق سكريبت أولاً أو اختر قالب جاهز تحت");
      setTimeout(() => setNotice(null), 2200);
      return;
    }
    const cleaned = scriptText
      // Strip any [music] or (موسيقى) cues automatically — zero music policy!
      .replace(/\[[^\]]*(music|bgm|song|موسيقى|أغنية)[^\]]*\]/gi, "")
      .replace(/\([^)]*(music|bgm|song|موسيقى|أغنية)[^)]*\)/gi, "")
      .replace(/\r\n/g, "\n")
      .replace(/[ \t]+/g, " ")
      .replace(/\n{3,}/g, "\n\n")
      .trim();
    onSetScript(cleaned);
    setNotice(
      isEn
        ? "✅ Cleaned script, formatted scene breaks & stripped any music cues!"
        : "✅ تم تنظيف السكريبت وتقسيم الفقرات وإزالة أي إشارات موسيقى تلقائياً!"
    );
    setTimeout(() => setNotice(null), 2500);
  };

  return (
    <div className="rounded-2xl bg-black/40 border border-sky-400/25 p-3 space-y-2">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-1.5">
          <span className="px-2 py-0.5 rounded-lg bg-gradient-to-r from-sky-400 to-amber-300 text-slate-950 text-[10px] font-black">
            SCRIPT 3.0
          </span>
          <span className="text-[11px] font-black text-white">
            {isEn ? "Starter Scripts & Auto-Cleaner" : "قوالب اسكربتات جاهزة + منظّف تلقائي"}
          </span>
        </div>
        <button
          type="button"
          onClick={cleanAndFormatScript}
          className="px-2.5 py-1 rounded-xl bg-amber-400/20 hover:bg-amber-400/30 border border-amber-400/40 text-amber-200 text-[10px] font-black wamda-press"
        >
          ✂️ {isEn ? "Clean & Split Scenes" : "تنظيف وتقسيم تلقائي"}
        </button>
      </div>

      <div className="flex items-center gap-1.5 overflow-x-auto wamda-no-scrollbar pb-0.5">
        {YOUTUBE_SCRIPT_KITS.map((kit) => (
          <button
            key={kit.id}
            type="button"
            onClick={() => {
              triggerHaptic("success");
              onSetScript(isEn ? kit.scriptEn : kit.scriptAr);
              setNotice(
                isEn
                  ? `Loaded ${kit.enLabel} starter script!`
                  : `تم تحميل قالب ${kit.arLabel} جاهز للتوليد ✅`
              );
              setTimeout(() => setNotice(null), 2200);
            }}
            className="shrink-0 px-2.5 py-1.5 rounded-xl bg-white/[0.06] hover:bg-sky-400/20 border border-white/10 hover:border-sky-400/40 text-[10.5px] font-black text-white/90 wamda-press"
          >
            {isEn ? kit.enLabel : kit.arLabel}
          </button>
        ))}
      </div>

      {notice && (
        <div className="text-[11px] font-bold text-emerald-300 bg-emerald-500/10 border border-emerald-400/25 rounded-xl px-2.5 py-1.5">
          {notice}
        </div>
      )}
    </div>
  );
}
