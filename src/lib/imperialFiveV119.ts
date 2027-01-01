// ============================================================================
// WAMDA STUDIO V119 — IMPERIAL FIVE ENGINE
// Shared Luxury Engine for ALL 5 Big Flagship Studios:
//   1. Cinema Montage PRO
//   2. Quran Studio 8.0
//   3. Whiteboard Animation Studio
//   4. Docs, Slides & Exams Suite
//   5. Screen Narrator Studio
// 100% Zero Music • 100% Zero Women • ES5-Safe TypeScript • Zero New Packages
// ============================================================================

export type ImperialStudioKey =
  | "montage"
  | "quran"
  | "whiteboard"
  | "docssuite"
  | "screennarrator";

export interface ImperialPublishPackV119 {
  titles: string[];
  description: string;
  hashtags: string[];
  pinnedComment: string;
  fullCopyText: string;
}

export interface QuranViralPresetV119 {
  id: string;
  badge: string;
  titleAr: string;
  titleEn: string;
  surah: number;
  fromAyah: number;
  toAyah: number;
  reciter: string;
  vibeNote: string;
}

export interface StudioBlueprintV119 {
  id: string;
  icon: string;
  labelAr: string;
  labelEn: string;
  tag: string;
  prompt: string;
}

export const QURAN_VIRAL_PRESETS_V119: QuranViralPresetV119[] = [
  {
    id: "kursi",
    badge: "⭐ الأكثر انتشارًا",
    titleAr: "آية الكرسي — البقرة 255",
    titleEn: "Ayat Al-Kursi (Al-Baqarah 255)",
    surah: 2,
    fromAyah: 255,
    toAyah: 255,
    reciter: "alafasy",
    vibeNote: "ريلز 45 ثانية مثالي للحفظ والانتشار",
  },
  {
    id: "sharh",
    badge: "💚 راحة نفسية",
    titleAr: "سورة الشرح كاملة (1–8)",
    titleEn: "Surah Ash-Sharh (1–8)",
    surah: 94,
    fromAyah: 1,
    toAyah: 8,
    reciter: "alafasy",
    vibeNote: "فإن مع العسر يسرًا — أعلى معدل حفظ",
  },
  {
    id: "baqarah_end",
    badge: "🌙 أذكار المساء",
    titleAr: "خواتيم البقرة (285–286)",
    titleEn: "End of Al-Baqarah (285–286)",
    surah: 2,
    fromAyah: 285,
    toAyah: 286,
    reciter: "husary",
    vibeNote: "من قرأهما في ليلة كفتاه",
  },
  {
    id: "duha",
    badge: "☀️ أمل وطمأنينة",
    titleAr: "سورة الضحى (1–11)",
    titleEn: "Surah Ad-Duha (1–11)",
    surah: 93,
    fromAyah: 1,
    toAyah: 11,
    reciter: "minshawi",
    vibeNote: "ما ودّعك ربك وما قلى — خشوع مؤثر",
  },
  {
    id: "yunus_dua",
    badge: "🤲 تفريج الكرب",
    titleAr: "دعاء ذي النون — الأنبياء (87–88)",
    titleEn: "Dua of Yunus (Al-Anbiya 87–88)",
    surah: 21,
    fromAyah: 87,
    toAyah: 88,
    reciter: "alafasy",
    vibeNote: "لا إله إلا أنت سبحانك إني كنت من الظالمين",
  },
  {
    id: "ikhlas",
    badge: "👑 ثلث القرآن",
    titleAr: "سورة الإخلاص (1–4)",
    titleEn: "Surah Al-Ikhlas (1–4)",
    surah: 112,
    fromAyah: 1,
    toAyah: 4,
    reciter: "sudais",
    vibeNote: "قصيرة ومركزة للستوري والشورتس",
  },
];

export const WHITEBOARD_BLUEPRINTS_V119: StudioBlueprintV119[] = [
  {
    id: "thanaweya",
    icon: "🎓",
    labelAr: "شرح درس ثانوية عامة",
    labelEn: "High School Lesson",
    tag: "تعليمي",
    prompt:
      "شرح مبسط ومشوق لقانون نيوتن الثاني والحركة التسارعية للثانوية العامة بأمثلة حياتية واضحة ورسومات سبورة متدرجة وخلاصة ليلة الامتحان",
  },
  {
    id: "history",
    icon: "🏛️",
    labelAr: "قصة تاريخية ملهمة",
    labelEn: "Historical Story",
    tag: "ثقافي",
    prompt:
      "قصة بيت الحكمة في بغداد وكيف غيّر العلماء المسلمون تاريخ الرياضيات والطب والفلك في 5 مشاهد سبورة مشوقة",
  },
  {
    id: "business",
    icon: "📈",
    labelAr: "قاعدة بيزنس وتسويق",
    labelEn: "Business Strategy",
    tag: "ريادة",
    prompt:
      "كيف تبني منتجًا رقميًا ناجحًا من الصفر باستخدام قاعدة 80/20 وتضاعف مبيعاتك بدون إعلانات مهدرة في 5 خطوات عملية",
  },
  {
    id: "habits",
    icon: "⚡",
    labelAr: "تنظيم الوقت والعادات",
    labelEn: "Atomic Habits",
    tag: "تطوير ذات",
    prompt:
      "لماذا تفشل خطط المذاكرة وكيف تطبق قاعدة الدقيقتين وتقنية بومودورو لمضاعفة تركيزك اليومي بسهولة",
  },
  {
    id: "health",
    icon: "🧠",
    labelAr: "معلومة علمية مذهلة",
    labelEn: "Science Explainer",
    tag: "علوم",
    prompt:
      "كيف يعمل الدماغ البشري أثناء النوم العميق ولماذا تتحسن الذاكرة والتركيز بنسبة هائلة بعد 8 ساعات نوم منتظم",
  },
  {
    id: "islamic_values",
    icon: "🕌",
    labelAr: "قيمة إسلامية تربوية",
    labelEn: "Islamic Value",
    tag: "دعوي",
    prompt:
      "معنى الإتقان والإحسان في العمل في الإسلام وكيف يحوّل العادات اليومية العادية إلى عبادة وبركة في الرزق والوقت",
  },
];

export const DOCS_BLUEPRINTS_V119: StudioBlueprintV119[] = [
  {
    id: "exam_rev",
    icon: "📚",
    labelAr: "مراجعة ليلة الامتحان",
    labelEn: "Exam Revision Pack",
    tag: "طلاب",
    prompt:
      "مراجعة شاملة لدرس الثورة الصناعية الحديثة: الأسباب، النتائج الاقتصادية والاجتماعية، أهم المقارنات، وأسئلة متوقعة بالإجابات النموذجية",
  },
  {
    id: "pitch_deck",
    icon: "🚀",
    labelAr: "عرض مشروع استثماري",
    labelEn: "Startup Pitch Deck",
    tag: "بيزنس",
    prompt:
      "خطة إطلاق منصة تعليمية ذكية بالذكاء الاصطناعي في الشرق الأوسط: المشكلة، الحل، حجم السوق، نموذج الربح، وخارطة النمو خلال 12 شهرًا",
  },
  {
    id: "medical_edu",
    icon: "🧬",
    labelAr: "محاضرة علمية جامعية",
    labelEn: "University Lecture",
    tag: "جامعي",
    prompt:
      "مقدمة شاملة في الذكاء الاصطناعي التوليدي والشبكات العصبية الحديثة: المفاهيم الأساسية، التطبيقات العملية، والمقارنة بين النماذج",
  },
  {
    id: "marketing_plan",
    icon: "🎯",
    labelAr: "خطة تسويق 2027",
    labelEn: "Marketing Strategy",
    tag: "تسويق",
    prompt:
      "استراتيجية تسويق متكاملة لمتجر إلكتروني عربي عبر الفيديوهات القصيرة: خطة المحتوى، قمع المبيعات، ومؤشرات قياس الأداء KPIs",
  },
  {
    id: "book_summary",
    icon: "📖",
    labelAr: "تلخيص كتاب عالمي",
    labelEn: "Book Summary",
    tag: "ثقافة",
    prompt:
      "تلخيص عملي لكتاب العادات الذرية: القوانين الأربعة لبناء العادات الإيجابية، أمثلة تطبيقية يومية، وخطة 30 يومًا للتغيير",
  },
  {
    id: "arabic_grammar",
    icon: "✍️",
    labelAr: "درس لغة عربية ونحو",
    labelEn: "Arabic Grammar Lesson",
    tag: "معلمون",
    prompt:
      "شرح مبسط ومنظم لأساليب الشرط والتوكيد في اللغة العربية مع أمثلة معربة، جدول فروق سريعة، واختبار تطبيقي متدرج",
  },
];

export const SCREEN_NARRATOR_BLUEPRINTS_V119: StudioBlueprintV119[] = [
  {
    id: "app_walkthrough",
    icon: "📱",
    labelAr: "شرح تطبيق موبايل احترافي",
    labelEn: "Mobile App Walkthrough",
    tag: "شروحات",
    prompt:
      "أهلاً بكم في شرح سريع ومبسط لأهم مميزات التطبيق. في الخطوة الأولى نفتح الشاشة الرئيسية ونختار الأداة المناسبة. في الخطوة الثانية نضبط الإعدادات بضغطة واحدة ونحصل على نتيجة احترافية فورًا. احفظ الفيديو وشاركه مع صديقك!",
  },
  {
    id: "ai_tool_review",
    icon: "🤖",
    labelAr: "مراجعة أداة ذكاء اصطناعي",
    labelEn: "AI Tool Review",
    tag: "تقنية",
    prompt:
      "دي واحدة من أقوى أدوات الذكاء الاصطناعي المجانية في 2027. زي ما شايفين على الشاشة، بمجرد كتابة فكرتك بتحوّلها لنتيجة جاهزة في ثوانٍ بدون أي خبرة تقنية. جرّبها بنفسك واكتبلي رأيك في التعليقات!",
  },
  {
    id: "website_demo",
    icon: "🌐",
    labelAr: "عرض موقع أو متجر إلكتروني",
    labelEn: "Website / Store Demo",
    tag: "تجارة",
    prompt:
      "تعالَ نأخذ جولة سريعة داخل المنصة الجديدة. هنا بتلاقي كل الأقسام مرتبة بوضوح وسرعة فائقة، وتقدر تطلب أو تحجز في أقل من 30 ثانية بخطوات سهلة وآمنة تمامًا.",
  },
  {
    id: "android_trick",
    icon: "⚡",
    labelAr: "ميزة مخفية في الأندرويد",
    labelEn: "Hidden Android Trick",
    tag: "ريلز تقني",
    prompt:
      "ميزة رهيبة ومخفية في موبايلك هتوفر عليك وقت كبير جدًا! ادخل على الإعدادات، ثم فعّل الخيار اللي ظاهر قدامك على الشاشة، ولاحظ الفرق الفوري في السرعة والأداء!",
  },
  {
    id: "course_promo",
    icon: "🎓",
    labelAr: "شرح منصة تعليمية / كورس",
    labelEn: "Course Platform Tour",
    tag: "تعليم",
    prompt:
      "جولة كاملة داخل الكورس التفاعلي: كل درس مقسّم لمستويات واضحة مع تدريبات فورية واختبارات تقييمية تساعدك تتقن المهارة خطوة بخطوة من الموبايل في أي وقت.",
  },
  {
    id: "code_tutorial",
    icon: "💻",
    labelAr: "شرح برمجة أو تصميم",
    labelEn: "Coding / Design Tip",
    tag: "مطورون",
    prompt:
      "في أقل من دقيقة هوريك إزاي تحل المشكلة دي بخطوة واحدة نظيفة. ركّز على الجزء المحدد على الشاشة، عدّل الإعداد ده، وهتلاقي المشروع شغال بسلاسة وسرعة 60 فريم!",
  },
];

/**
 * Generates an instant Viral Publish Pack tailored to any of the 5 flagship studios.
 */
export function buildImperialPublishPackV119(opts: {
  studio: ImperialStudioKey;
  topic: string;
  brand?: string;
  isEn?: boolean;
}): ImperialPublishPackV119 {
  const cleanTopic = (opts.topic || "").trim() || "محتوى احترافي من ومضة ستوديو";
  const brand = (opts.brand || "@WamdaWai").trim();
  const isEn = Boolean(opts.isEn);

  let titles: string[] = [];
  let description = "";
  let hashtags: string[] = [];
  let pinnedComment = "";

  if (opts.studio === "quran") {
    titles = isEn
      ? [
          `${cleanTopic} — Pure Recitation for Peace of Heart`,
          `Listen & Reflect: ${cleanTopic} (4K Pure Voice)`,
          `Save this blessed recitation: ${cleanTopic}`,
        ]
      : [
          `تلاوة خاشعة تريح القلب: ${cleanTopic} ✨`,
          `استمع وتدبّر | ${cleanTopic} — صوت نقي بدون موسيقى 🕌`,
          `احفظ هذا المقطع وشاركه صدقة جارية: ${cleanTopic} 🤍`,
        ];
    description = isEn
      ? `${cleanTopic}\nPure Quran recitation with zero music.\nFollow ${brand} for daily high-definition Quran reels.`
      : `${cleanTopic}\nتلاوة قرآنية نقية بجودة سينمائية بدون أي موسيقى.\nشارك المقطع ليكون صدقة جارية، وتابع ${brand} لمقاطع قرآنية يومية.`;
    hashtags = [
      "#القرآن_الكريم",
      "#تلاوات_خاشعة",
      "#قرآن",
      "#راحة_نفسية",
      "#تدبر",
      "#صدقة_جارية",
      "#ريلز_ديني",
      "#تلاوة",
      "#القران",
      "#اسلاميات",
      "#Quran",
      "#WamdaStudio",
    ];
    pinnedComment = isEn
      ? "Drop a 'SubhanAllah' in the comments and share with someone who needs peace today 🤍"
      : "اكتب «سبحان الله وبحمده» في التعليقات وشارك المقطع مع من تحب ليكتب لك الأجر 🤍";
  } else if (opts.studio === "whiteboard") {
    titles = isEn
      ? [
          `${cleanTopic} Explained Simply in 60 Seconds!`,
          `Visual Whiteboard Breakdown: ${cleanTopic}`,
          `Never Forget ${cleanTopic} Again — Watch This!`,
        ]
      : [
          `أبسط شرح بالسبورة لـ ${cleanTopic} في دقيقة! ✏️🔥`,
          `افهم ${cleanTopic} من أول مرة — شرح مرئي عبقري 🧠`,
          `ملخص ${cleanTopic} بالرسم التفاعلي (احفظه للمراجعة) 📌`,
        ];
    description = isEn
      ? `Clear visual whiteboard explanation of ${cleanTopic} — pure voice narration, zero background music.\nFollow ${brand} for more visual lessons.`
      : `شرح مرئي مبسط بالسبورة البيضاء حول: ${cleanTopic} — بصوت بشري واضح وبدون موسيقى.\nاحفظ الفيديو للمراجعة وتابع ${brand} لشروحات يومية أقوى.`;
    hashtags = [
      "#شرح_سبورة",
      "#تعليم",
      "#ثانوية_عامة",
      "#معلومة_في_دقيقة",
      "#ملخصات",
      "#تطوير_الذات",
      "#مذاكرة",
      "#انيميشن",
      "#تعلم_بذكاء",
      "#محتوى_تعليمي",
      "#Whiteboard",
      "#WamdaStudio",
    ];
    pinnedComment = isEn
      ? "Which topic should we draw next on the whiteboard? Comment below! ✏️"
      : "تحب نشرح أي درس أو فكرة تانية بالسبورة في الفيديو الجاي؟ اكتبها في التعليقات! ✏️";
  } else if (opts.studio === "docssuite") {
    titles = isEn
      ? [
          `Complete Visual Guide: ${cleanTopic} (4K Slides)`,
          `${cleanTopic} — Full Structured Summary & Key Points`,
          `Master ${cleanTopic} Fast with This Presentation`,
        ]
      : [
          `الملخص الذهبي الكامل: ${cleanTopic} (عرض 4K) 📊✨`,
          `كل ما تحتاج معرفته عن ${cleanTopic} في شرائح منظمة 🎯`,
          `مراجعة ومذكرة شاملة لـ ${cleanTopic} — احفظها الآن 📚`,
        ];
    description = isEn
      ? `Full structured presentation & revision pack for ${cleanTopic} — narrated clearly with zero music.\nCreated with ${brand}.`
      : `عرض تقديمي ومراجعة منظمة بالكامل حول: ${cleanTopic} — شرح صوتي نقي بدون موسيقى.\nمُعدّ باحترافية عبر ${brand}.`;
    hashtags = [
      "#عروض_تقديمية",
      "#بوربوينت",
      "#مذكرات",
      "#مراجعة_نهائية",
      "#تعليم",
      "#ملخص_ذكي",
      "#بيزنس",
      "#تطوير",
      "#شروحات",
      "#محتوى_هادف",
      "#PowerPoint",
      "#WamdaStudio",
    ];
    pinnedComment = isEn
      ? "Want the next slide deck on a specific topic? Drop it below! 📊"
      : "محتاج عرض أو مذكرة مراجعة في أي مادة أو مجال تاني؟ اكتب اسم الموضوع في التعليقات! 📊";
  } else if (opts.studio === "screennarrator") {
    titles = isEn
      ? [
          `Step-by-Step Screen Guide: ${cleanTopic} 📱`,
          `How to Use ${cleanTopic} Like a Pro (Fast Tutorial)`,
          `Hidden Trick in ${cleanTopic} You Need to See! ⚡`,
        ]
      : [
          `شرح عملي خطوة بخطوة: ${cleanTopic} 📱⚡`,
          `إزاي تستخدم ${cleanTopic} باحتراف في أقل من دقيقة! 🔥`,
          `تريكة رهيبة في ${cleanTopic} لازم تجربها النهارده 👀`,
        ];
    description = isEn
      ? `Practical screen tutorial for ${cleanTopic} with crystal-clear narration and zero background music.\nFollow ${brand} for daily tech tutorials.`
      : `شرح عملي مباشر على الشاشة حول: ${cleanTopic} — بصوت واضح نقي بدون أي موسيقى.\nاحفظ الفيديو وتابع ${brand} لشروحات تقنية وتطبيقات يومية.`;
    hashtags = [
      "#شرح_تطبيقات",
      "#تقنية",
      "#تريكات_موبايل",
      "#ذكاء_اصطناعي",
      "#شروحات_تقنية",
      "#تطبيقات",
      "#اندرويد",
      "#تعلم_تقنية",
      "#فيديو_شرح",
      "#تكنولوجيا",
      "#TechTips",
      "#WamdaStudio",
    ];
    pinnedComment = isEn
      ? "Did this tutorial help you? Tell us which app or feature to explain next! 📱"
      : "هل الشرح فادك؟ اكتبلي اسم التطبيق أو الميزة اللي عايز نشرحها في الفيديو الجاي! 📱";
  } else {
    titles = isEn
      ? [
          `${cleanTopic} — Cinema Edition (4K)`,
          `Watch This Before Anything Else: ${cleanTopic}`,
          `The Ultimate Story of ${cleanTopic} ✨`,
        ]
      : [
          `${cleanTopic} — بجودة سينمائية فخمة 🎬👑`,
          `شاهد قبل الحذف: ${cleanTopic} بأسلوب سينمائي مبهر 🔥`,
          `القصة الكاملة: ${cleanTopic} (صوت نقي بدون موسيقى) ✨`,
        ];
    description = isEn
      ? `${cleanTopic} — produced in Cinema 4K with pure voice narration and zero music.\nFollow ${brand}.`
      : `${cleanTopic} — مونتاج سينمائي فخم بصوت بشري نقي بدون موسيقى.\nتابع ${brand} لمحتوى فاخر يوميًا.`;
    hashtags = [
      "#مونتاج_سينمائي",
      "#ريلز",
      "#محتوى_فخم",
      "#صناعة_المحتوى",
      "#فيديو_احترافي",
      "#ذكاء_اصطناعي",
      "#ترند",
      "#ريلز_عربي",
      "#محتوى_هادف",
      "#ابداع",
      "#CinemaReel",
      "#WamdaStudio",
    ];
    pinnedComment = isEn
      ? "Rate this cinematic edit from 1 to 10 in the comments! 🎬"
      : "قيّم المونتاج من 10 في التعليقات وقولنا فكرة الفيديو الجاي! 🎬👑";
  }

  const fullCopyText = [
    `🎯 ${titles[0]}`,
    "",
    description,
    "",
    hashtags.join(" "),
    "",
    `📌 ${isEn ? "Pinned Comment" : "تعليق مثبت"}: ${pinnedComment}`,
  ].join("\n");

  return { titles, description, hashtags, pinnedComment, fullCopyText };
}

/**
 * Native Android / Web Share helper with graceful clipboard fallback.
 */
export async function shareMediaNativeV119(opts: {
  title: string;
  text: string;
  file?: File | null;
}): Promise<"shared" | "copied" | "unsupported"> {
  try {
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      if (
        opts.file &&
        typeof navigator.canShare === "function" &&
        navigator.canShare({ files: [opts.file] })
      ) {
        await navigator.share({
          title: opts.title,
          text: opts.text,
          files: [opts.file],
        });
        return "shared";
      }
      await navigator.share({
        title: opts.title,
        text: opts.text,
      });
      return "shared";
    }
  } catch (err) {
    // User canceled native share sheet — treat silently
    if (err && typeof err === "object" && "name" in err && (err as { name?: string }).name === "AbortError") {
      return "shared";
    }
  }
  try {
    if (typeof navigator !== "undefined" && navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(`${opts.title}\n\n${opts.text}`);
      return "copied";
    }
  } catch {
    // ignore
  }
  return "unsupported";
}

/**
 * Draws an ultra-luxurious 24-Bar Liquid Gold Audio Waveform on any Canvas.
 * Lightweight (zero heavy shadow loops), 60fps safe on mid-range Android.
 */
export function drawImperialGoldWaveformV119(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  timeSec: number,
  yRatio = 0.87,
  accentHex = "#f5d061"
): void {
  const bars = 24;
  const totalW = Math.min(w * 0.56, 460);
  const startX = (w - totalW) / 2;
  const centerY = h * yRatio;
  const barW = Math.max(3, Math.floor((totalW / bars) * 0.56));
  const gap = totalW / bars;
  const maxBarH = Math.max(22, Math.round(h * 0.042));

  ctx.save();
  for (let i = 0; i < bars; i++) {
    const centerBias = 1 - Math.abs(i - (bars - 1) / 2) / (bars / 2);
    const wave =
      0.28 +
      0.72 *
        Math.abs(
          Math.sin(timeSec * 5.6 + i * 0.52) * 0.62 +
            Math.cos(timeSec * 3.1 - i * 0.37) * 0.38
        );
    const bh = Math.max(6, Math.round(maxBarH * wave * (0.45 + 0.55 * centerBias)));
    const bx = Math.round(startX + i * gap);
    const by = Math.round(centerY - bh / 2);

    ctx.fillStyle = accentHex;
    ctx.globalAlpha = 0.5 + 0.45 * centerBias;
    ctx.beginPath();
    const r = Math.min(barW / 2, 4);
    ctx.moveTo(bx + r, by);
    ctx.lineTo(bx + barW - r, by);
    ctx.quadraticCurveTo(bx + barW, by, bx + barW, by + r);
    ctx.lineTo(bx + barW, by + bh - r);
    ctx.quadraticCurveTo(bx + barW, by + bh, bx + barW - r, by + bh);
    ctx.lineTo(bx + r, by + bh);
    ctx.quadraticCurveTo(bx, by + bh, bx, by + bh - r);
    ctx.lineTo(bx, by + r);
    ctx.quadraticCurveTo(bx, by, bx + r, by);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Draws a Broadcast 4K REC HUD + Animated Glowing Gold Laser Spotlight Ring
 * for Screen Narrator Studio preview and exported MP4.
 */
export function drawImperialScreenHudV119(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  timeSec: number,
  opts: {
    showRecBadge?: boolean;
    showSpotlightRing?: boolean;
    showWaveform?: boolean;
    brandName?: string;
  }
): void {
  if (opts.showRecBadge) {
    ctx.save();
    const pad = Math.max(14, Math.round(w * 0.028));
    const pillW = 152;
    const pillH = 34;
    ctx.fillStyle = "rgba(8, 12, 22, 0.72)";
    ctx.strokeStyle = "rgba(245, 208, 97, 0.65)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(pad, pad, pillW, pillH, 17);
    ctx.fill();
    ctx.stroke();

    const pulse = 0.5 + 0.5 * Math.sin(timeSec * 5.2);
    ctx.fillStyle = `rgba(239, 68, 68, ${0.45 + 0.55 * pulse})`;
    ctx.beginPath();
    ctx.arc(pad + 18, pad + pillH / 2, 5.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#f8fafc";
    ctx.font = "800 13px Cairo, Arial, sans-serif";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText("4K PRO  •  PURE", pad + 32, pad + pillH / 2 + 0.5);
    ctx.restore();
  }

  if (opts.showSpotlightRing) {
    ctx.save();
    const cx = w * (0.5 + 0.22 * Math.sin(timeSec * 0.85));
    const cy = h * (0.46 + 0.14 * Math.cos(timeSec * 1.1));
    const baseR = Math.max(24, Math.round(Math.min(w, h) * 0.048));
    const pulseR = baseR + Math.sin(timeSec * 5.5) * 6;

    ctx.strokeStyle = "rgba(245, 208, 97, 0.88)";
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(cx, cy, pulseR, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = "rgba(255, 255, 255, 0.55)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy, pulseR + 9, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = "rgba(245, 208, 97, 0.22)";
    ctx.beginPath();
    ctx.arc(cx, cy, pulseR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (opts.showWaveform) {
    drawImperialGoldWaveformV119(ctx, w, h, timeSec, 0.91, "#f5d061");
  }

  if (opts.brandName && opts.brandName.trim()) {
    ctx.save();
    const pad = Math.max(14, Math.round(w * 0.028));
    ctx.fillStyle = "rgba(245, 208, 97, 0.9)";
    ctx.font = "800 15px Cairo, Arial, sans-serif";
    ctx.textAlign = "right";
    ctx.textBaseline = "top";
    ctx.fillText(opts.brandName.trim(), w - pad, pad + 6);
    ctx.restore();
  }
}

/**
 * Renders a 1080x1920 Luxury Islamic Reel Cover PNG for Quran Studio 8.0.
 */
export function renderQuranLuxuryCoverPngV119(opts: {
  surahNameAr: string;
  ayahRangeLabel: string;
  reciterLabel: string;
  channelName: string;
  sampleAyahText?: string;
}): string | null {
  if (typeof document === "undefined") return null;
  const W = 1080;
  const H = 1920;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  // Royal Emerald & Obsidian radial luxury background
  const bg = ctx.createRadialGradient(W / 2, H * 0.38, 80, W / 2, H / 2, H * 0.85);
  bg.addColorStop(0, "#0b3b2c");
  bg.addColorStop(0.5, "#051b16");
  bg.addColorStop(1, "#02080a");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Subtle geometric gold arch frame
  ctx.save();
  ctx.strokeStyle = "rgba(245, 208, 97, 0.52)";
  ctx.lineWidth = 4;
  ctx.strokeRect(56, 56, W - 112, H - 112);
  ctx.strokeStyle = "rgba(245, 208, 97, 0.24)";
  ctx.lineWidth = 2;
  ctx.strokeRect(76, 76, W - 152, H - 152);
  ctx.restore();

  // Top ornate pill
  ctx.save();
  ctx.fillStyle = "rgba(245, 208, 97, 0.14)";
  ctx.strokeStyle = "rgba(245, 208, 97, 0.65)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(W / 2 - 230, 175, 460, 68, 34);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#f5d061";
  ctx.font = "800 30px Cairo, Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("تلاوة قرآنية نقية  •  4K", W / 2, 209);
  ctx.restore();

  // Surah Name (Hero)
  ctx.save();
  ctx.fillStyle = "#fef3c7";
  ctx.font = "900 112px Cairo, Amiri, serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(opts.surahNameAr || "القرآن الكريم", W / 2, H * 0.37);

  // Gold divider line
  const grad = ctx.createLinearGradient(W * 0.25, 0, W * 0.75, 0);
  grad.addColorStop(0, "rgba(245,208,97,0)");
  grad.addColorStop(0.5, "#f5d061");
  grad.addColorStop(1, "rgba(245,208,97,0)");
  ctx.fillStyle = grad;
  ctx.fillRect(W * 0.22, H * 0.44, W * 0.56, 4);

  // Ayah Range
  ctx.fillStyle = "#a7f3d0";
  ctx.font = "800 44px Cairo, Arial, sans-serif";
  ctx.fillText(opts.ayahRangeLabel, W / 2, H * 0.495);

  // Sample Ayah snippet wrapped nicely
  if (opts.sampleAyahText && opts.sampleAyahText.trim()) {
    const words = opts.sampleAyahText.trim().split(/\s+/).slice(0, 18);
    const lines: string[] = [];
    let cur = "";
    ctx.font = "700 46px Amiri, Cairo, serif";
    for (let i = 0; i < words.length; i++) {
      const test = cur ? `${cur} ${words[i]}` : words[i];
      if (ctx.measureText(test).width > W - 220 && cur) {
        lines.push(cur);
        cur = words[i];
      } else {
        cur = test;
      }
    }
    if (cur) lines.push(cur);
    ctx.fillStyle = "#ffffff";
    const startY = H * 0.58;
    for (let i = 0; i < Math.min(3, lines.length); i++) {
      ctx.fillText(`﴿ ${lines[i]} ﴾`.replace("﴿ ", i === 0 ? "﴿ " : "").replace(" ﴾", i === Math.min(3, lines.length) - 1 ? " ﴾" : ""), W / 2, startY + i * 74);
    }
  }

  // Reciter pill
  ctx.fillStyle = "rgba(16, 185, 129, 0.16)";
  ctx.strokeStyle = "rgba(52, 211, 153, 0.55)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(W / 2 - 270, H * 0.77, 540, 74, 37);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#d1fae5";
  ctx.font = "800 34px Cairo, Arial, sans-serif";
  ctx.fillText(`🎙️ القارئ: ${opts.reciterLabel}`, W / 2, H * 0.77 + 37);

  // Decorative static gold waveform
  drawImperialGoldWaveformV119(ctx, W, H, 1.35, 0.865, "#f5d061");

  // Channel signature
  ctx.fillStyle = "#f5d061";
  ctx.font = "800 34px Cairo, Arial, sans-serif";
  ctx.fillText(opts.channelName || "@WamdaQuran", W / 2, H - 135);
  ctx.restore();

  return canvas.toDataURL("image/png");
}

/**
 * Starts 1-tap Arabic (ar-EG) or English (en-US) live voice dictation.
 * Returns a stop() function or null if SpeechRecognition is unavailable.
 */
export function startArabicVoiceDictationV119(opts: {
  lang?: "ar-EG" | "en-US";
  onTranscript: (text: string) => void;
  onEnd?: () => void;
  onError?: (msg: string) => void;
}): (() => void) | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as {
    SpeechRecognition?: new () => {
      lang: string;
      interimResults: boolean;
      maxAlternatives: number;
      onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
      onerror: ((e: { error?: string }) => void) | null;
      onend: (() => void) | null;
      start: () => void;
      stop: () => void;
    };
    webkitSpeechRecognition?: new () => {
      lang: string;
      interimResults: boolean;
      maxAlternatives: number;
      onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
      onerror: ((e: { error?: string }) => void) | null;
      onend: (() => void) | null;
      start: () => void;
      stop: () => void;
    };
  };
  const Rec = w.SpeechRecognition || w.webkitSpeechRecognition;
  if (!Rec) {
    if (opts.onError) opts.onError("المتصفح لا يدعم الإملاء الصوتي — جرّب Chrome");
    return null;
  }
  try {
    const rec = new Rec();
    rec.lang = opts.lang || "ar-EG";
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    rec.onresult = (ev) => {
      try {
        const txt = ev.results?.[0]?.[0]?.transcript || "";
        if (txt.trim()) opts.onTranscript(txt.trim());
      } catch {
        // ignore
      }
    };
    rec.onerror = (ev) => {
      if (opts.onError) opts.onError(`تعذّر التقاط الصوت (${ev?.error || "mic"})`);
    };
    rec.onend = () => {
      if (opts.onEnd) opts.onEnd();
    };
    rec.start();
    return () => {
      try {
        rec.stop();
      } catch {
        // ignore
      }
    };
  } catch {
    if (opts.onError) opts.onError("تعذّر تشغيل الميكروفون");
    return null;
  }
}
