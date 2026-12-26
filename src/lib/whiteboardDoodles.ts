// V66: ULTRA-REALISTIC HAND-DRAWN WHITEBOARD DOODLE & MARKER HAND ENGINE (ES5-safe)
// 30 Expressive Stroke-by-Stroke Vector Drawings (People, Devices, Tools, Roads, Cars, Life & Business)
// + Smart Arabic/English Text-to-Drawing Matcher + Sculpted Realistic Marker Hand

export type DoodleKey =
  | "lightbulb"
  | "clock"
  | "rocket"
  | "brain"
  | "trophy"
  | "personThinking"
  | "personSuccess"
  | "personWorking"
  | "personRunning"
  | "peopleTalking"
  | "teacherBoard"
  | "smartphone"
  | "laptop"
  | "camera"
  | "robotAi"
  | "headphones"
  | "wrenchGear"
  | "pencilRuler"
  | "microscope"
  | "magnet"
  | "car"
  | "roadPath"
  | "airplane"
  | "ship"
  | "house"
  | "moneyBag"
  | "globe"
  | "heartHealth"
  | "scales"
  | "shield"
  | "chartUp"
  | "book"
  | "target";

export type WhiteboardMood = "idea" | "warning" | "success" | "focus";

export const DOODLE_OPTIONS: { id: DoodleKey; icon: string; ar: string; en: string }[] = [
  // أشخاص (People)
  { id: "personThinking", icon: "🤔", ar: "شخص يفكر", en: "Thinking Person" },
  { id: "personSuccess", icon: "🙌", ar: "شخص ناجح", en: "Success Person" },
  { id: "personWorking", icon: "🧑‍💻", ar: "شخص يعمل / يذاكر", en: "Person Working" },
  { id: "personRunning", icon: "🏃", ar: "شخص يجري للهدف", en: "Running Person" },
  { id: "peopleTalking", icon: "🗣️", ar: "أشخاص يتحاورون", en: "People Talking" },
  { id: "teacherBoard", icon: "👨‍🏫", ar: "معلم يشرح", en: "Teacher Explaining" },
  // أجهزة وتكنولوجيا (Devices)
  { id: "smartphone", icon: "📱", ar: "موبايل / هاتف", en: "Smartphone" },
  { id: "laptop", icon: "💻", ar: "لابتوب / كمبيوتر", en: "Laptop" },
  { id: "camera", icon: "📷", ar: "كاميرا / تصوير", en: "Camera" },
  { id: "robotAi", icon: "🤖", ar: "ذكاء اصطناعي", en: "AI Robot" },
  { id: "headphones", icon: "🎧", ar: "سماعة / صوت", en: "Headphones" },
  // أدوات (Tools)
  { id: "wrenchGear", icon: "🛠️", ar: "أدوات وتروس", en: "Tools & Gear" },
  { id: "pencilRuler", icon: "📐", ar: "قلم ومسطرة", en: "Pencil & Ruler" },
  { id: "microscope", icon: "🔬", ar: "ميكروسكوب علوم", en: "Microscope" },
  { id: "magnet", icon: "🧲", ar: "مغناطيس جذب", en: "Magnet" },
  // طرق وعربيات ونقل (Roads & Vehicles)
  { id: "car", icon: "🚗", ar: "عربية / سيارة", en: "Car" },
  { id: "roadPath", icon: "🛣️", ar: "طريق ومسار", en: "Road & Signpost" },
  { id: "airplane", icon: "✈️", ar: "طائرة / سفر", en: "Airplane" },
  { id: "ship", icon: "🚢", ar: "سفينة / رحلة", en: "Ship" },
  // حياة وأعمال وتعليم (Life, Business & Study)
  { id: "house", icon: "🏠", ar: "بيت / منزل", en: "House" },
  { id: "moneyBag", icon: "💰", ar: "فلوس وأرباح", en: "Money & Profit" },
  { id: "globe", icon: "🌍", ar: "كرة أرضية", en: "World Globe" },
  { id: "heartHealth", icon: "❤️", ar: "قلب وصحة", en: "Heart & Health" },
  { id: "scales", icon: "⚖️", ar: "ميزان مقارنة", en: "Balance Scales" },
  { id: "shield", icon: "🛡️", ar: "درع حماية", en: "Security Shield" },
  { id: "lightbulb", icon: "💡", ar: "لمبة فكرة", en: "Idea Bulb" },
  { id: "clock", icon: "⏰", ar: "ساعة / وقت", en: "Time Clock" },
  { id: "rocket", icon: "🚀", ar: "صاروخ انطلاق", en: "Rocket Launch" },
  { id: "chartUp", icon: "📈", ar: "رسم صعود", en: "Growth Chart" },
  { id: "brain", icon: "🧠", ar: "عقل وتركيز", en: "Focus Brain" },
  { id: "target", icon: "🎯", ar: "هدف وسهم", en: "Bullseye Target" },
  { id: "book", icon: "📖", ar: "كتاب مفتوح", en: "Open Book" },
  { id: "trophy", icon: "🏆", ar: "كأس إنجاز", en: "Trophy" },
];

// Smart Arabic + English Keyword-to-Doodle Auto Matcher
const DOODLE_RULES: { key: DoodleKey; words: string[] }[] = [
  { key: "car", words: ["عربية", "سيارة", "سيارات", "عربيات", "قيادة", "مرور", "سواقة", "محرك", "car", "drive", "vehicle", "traffic", "auto"] },
  { key: "roadPath", words: ["طريق", "طرق", "مسار", "خطوات", "رحلة", "اتجاه", "مفترق", "توجيه", "road", "path", "journey", "way", "route", "direction", "steps"] },
  { key: "smartphone", words: ["موبايل", "هاتف", "تليفون", "جوال", "تطبيق", "اشعار", "إشعار", "رسالة", "شاشة", "phone", "mobile", "app", "notification", "screen"] },
  { key: "laptop", words: ["لابتوب", "كمبيوتر", "حاسوب", "برمجة", "انترنت", "إنترنت", "موقع", "كود", "laptop", "computer", "code", "website", "internet", "tech"] },
  { key: "robotAi", words: ["ذكاء", "اصطناعي", "روبوت", "خوارزمية", "تكنولوجيا", "آلي", "ai", "robot", "artificial", "automation", "bot"] },
  { key: "camera", words: ["كاميرا", "تصوير", "فيديو", "صورة", "مونتاج", "فيلم", "قناة", "يوتيوب", "camera", "video", "photo", "film", "shoot", "youtube"] },
  { key: "headphones", words: ["صوت", "سماعة", "بودكاست", "استماع", "موسيقى", "تعليق", "audio", "podcast", "listen", "voice", "sound", "headphone"] },
  { key: "wrenchGear", words: ["اداة", "أداة", "ادوات", "أدوات", "اصلاح", "إصلاح", "صيانة", "نظام", "ترس", "تروس", "تنظيم", "عملية", "tool", "tools", "fix", "gear", "system", "build", "repair"] },
  { key: "pencilRuler", words: ["تصميم", "رسم", "كتابة", "ورقة", "قلم", "تخطيط", "هندسة", "مقاس", "design", "draw", "write", "plan", "sketch", "paper", "ruler"] },
  { key: "microscope", words: ["علوم", "علم", "تجربة", "بحث", "مختبر", "تحليل", "ذرة", "خلية", "science", "research", "lab", "study", "analysis", "biology"] },
  { key: "magnet", words: ["جذب", "عملاء", "تسويق", "جمهور", "مشاهدات", "مغناطيس", "انتباه", "attract", "marketing", "audience", "viral", "magnet", "hook"] },
  { key: "airplane", words: ["سفر", "طائرة", "طيران", "مطار", "دولة", "سياحة", "خارج", "travel", "flight", "plane", "airport", "trip"] },
  { key: "ship", words: ["سفينة", "بحر", "محيط", "إبحار", "تجارة", "ميناء", "ship", "sea", "ocean", "sail", "trade"] },
  { key: "house", words: ["بيت", "منزل", "أسرة", "اسرة", "عائلة", "عقار", "سكن", "غرفة", "house", "home", "family", "real estate", "building"] },
  { key: "moneyBag", words: ["فلوس", "مال", "اموال", "أموال", "ربح", "ارباح", "أرباح", "دخل", "ميزانية", "سعر", "شراء", "بيع", "مشروع", "تجارة", "money", "profit", "income", "budget", "rich", "sales", "business", "dollar"] },
  { key: "globe", words: ["عالم", "دول", "خريطة", "كوكب", "أرض", "جغرافيا", "تاريخ", "عالمي", "world", "globe", "earth", "map", "global", "history", "country"] },
  { key: "heartHealth", words: ["قلب", "صحة", "حب", "مشاعر", "نفسية", "رياضة", "طاقة", "سعادة", "حياة", "heart", "health", "love", "feelings", "fitness", "life", "happy"] },
  { key: "scales", words: ["ميزان", "عدل", "عدالة", "مقارنة", "فرق", "توازن", "قرار", "قانون", "حق", "balance", "compare", "law", "justice", "decision", "versus"] },
  { key: "shield", words: ["حماية", "أمان", "امان", "دفاع", "خصوصية", "ثقة", "قوة", "درع", "protect", "security", "safe", "shield", "trust", "defense"] },
  { key: "peopleTalking", words: ["حوار", "تواصل", "نقاش", "اجتماع", "ناس", "اشخاص", "أشخاص", "صديق", "فريق", "مجتمع", "علاقات", "talk", "people", "team", "social", "friend", "conversation", "communicate"] },
  { key: "teacherBoard", words: ["معلم", "مدرس", "شرح", "درس", "فصل", "تعليم", "محاضرة", "طالب", "طلاب", "مذاكرة", "teacher", "lesson", "class", "explain", "school", "student", "lecture"] },
  { key: "personWorking", words: ["شغل", "عمل", "موظف", "مكتب", "مذاكرة", "انجاز", "إنجاز", "انتاجية", "إنتاجية", "work", "office", "focus", "productive", "desk", "job"] },
  { key: "personRunning", words: ["جري", "سرعة", "سباق", "حركة", "تقدم", "استمرار", "سعي", "انطلاق", "run", "fast", "speed", "race", "move", "progress", "action"] },
  { key: "clock", words: ["وقت", "ساعة", "دقيقة", "يوم", "بكرة", "تأجيل", "تسويف", "زمن", "عمر", "time", "clock", "minute", "hour", "today", "tomorrow", "deadline"] },
  { key: "brain", words: ["عقل", "مخ", "تركيز", "تشتت", "ذاكرة", "تفكير", "وعي", "عادة", "عادات", "نفس", "brain", "mind", "focus", "memory", "habit", "psychology", "attention"] },
  { key: "book", words: ["كتاب", "قراءة", "معرفة", "ثقافة", "تعلم", "معلومة", "ملخص", "مقال", "book", "read", "knowledge", "learn", "summary", "education"] },
  { key: "chartUp", words: ["نمو", "زيادة", "تطور", "إحصائية", "نسبة", "نجاح", "نتائج", "تضاعف", "growth", "chart", "increase", "results", "compound", "percent", "stats"] },
  { key: "target", words: ["هدف", "أهداف", "مهمة", "أولوية", "اولوية", "تركيز", "دقة", "غاية", "target", "goal", "priority", "mission", "aim"] },
  { key: "rocket", words: ["انطلاق", "صاروخ", "قفزة", "إطلاق", "بداية", "طموح", "مستقبل", "فضاء", "rocket", "launch", "start", "future", "boost", "skyrocket"] },
  { key: "trophy", words: ["كأس", "فوز", "بطل", "تتويج", "مكافأة", "قمة", "تميز", "احترام", "trophy", "win", "champion", "award", "best", "success"] },
  { key: "personSuccess", words: ["نجاح", "ناجح", "فرحة", "انتصار", "فخر", "بطل", "ثقة", "winner", "celebrate", "proud", "achieve", "victory"] },
  { key: "personThinking", words: ["سؤال", "ليه", "لماذا", "كيف", "فكرة", "مشكلة", "حيرة", "تفكير", "why", "how", "question", "think", "problem", "wonder"] },
  { key: "lightbulb", words: ["فكرة", "أفكار", "إبداع", "حل", "ابتكار", "سر", "إلهام", "idea", "creative", "solution", "tip", "secret", "insight"] },
];

export function detectExpressiveDoodleFromText(text: string, fallbackIdx = 0): DoodleKey {
  const clean = (text || "").toLowerCase();
  let bestKey: DoodleKey | null = null;
  let bestScore = 0;
  for (let i = 0; i < DOODLE_RULES.length; i++) {
    const rule = DOODLE_RULES[i];
    let score = 0;
    for (let j = 0; j < rule.words.length; j++) {
      if (clean.indexOf(rule.words[j]) !== -1) {
        score += rule.words[j].length >= 4 ? 2 : 1;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestKey = rule.key;
    }
  }
  if (bestKey) return bestKey;
  const fallbackPool: DoodleKey[] = [
    "personWorking",
    "smartphone",
    "roadPath",
    "lightbulb",
    "car",
    "wrenchGear",
    "peopleTalking",
    "laptop",
    "brain",
    "chartUp",
    "clock",
    "rocket",
  ];
  return fallbackPool[Math.abs(fallbackIdx) % fallbackPool.length];
}

type StrokePoint = [number, number];
type SketchStroke = {
  pts: StrokePoint[];
  accent?: boolean;
  width?: number;
};

function circlePts(cx: number, cy: number, r: number, steps: number, startA = 0, endA = Math.PI * 2): StrokePoint[] {
  const arr: StrokePoint[] = [];
  for (let i = 0; i <= steps; i++) {
    const a = startA + (i / steps) * (endA - startA);
    arr.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
  }
  return arr;
}

function rectPts(x: number, y: number, w: number, h: number): StrokePoint[] {
  return [
    [x, y],
    [x + w, y],
    [x + w, y + h],
    [x, y + h],
    [x, y],
  ];
}

// Normalized coordinates in [-100, 100] x [-100, 100]
function getDoodleStrokes(doodle: DoodleKey): SketchStroke[] {
  if (doodle === "car") {
    return [
      // Road under car
      { pts: [[-94, 54], [94, 54]], accent: true, width: 4 },
      // Lower body
      { pts: [[-82, 34], [-82, 8], [-54, 4], [-30, -34], [26, -34], [54, 4], [84, 10], [84, 34], [62, 34]], width: 5.5 },
      { pts: [[-82, 34], [-62, 34]], width: 5.5 },
      { pts: [[-24, 34], [24, 34]], width: 5.5 },
      // Windows
      { pts: [[-44, 2], [-26, -24], [0, -24], [0, 2], [-44, 2]], accent: true, width: 4 },
      { pts: [[8, 2], [8, -24], [24, -24], [44, 2], [8, 2]], accent: true, width: 4 },
      // Wheels
      { pts: circlePts(-43, 36, 18, 20), width: 5.5 },
      { pts: circlePts(-43, 36, 7, 12), accent: true, width: 3.5 },
      { pts: circlePts(43, 36, 18, 20), width: 5.5 },
      { pts: circlePts(43, 36, 7, 12), accent: true, width: 3.5 },
      // Headlight & motion lines
      { pts: [[76, 16], [84, 16]], accent: true, width: 5 },
      { pts: [[-96, -8], [-74, -8]], accent: true, width: 3.5 },
      { pts: [[-92, 6], [-84, 6]], accent: true, width: 3.5 },
    ];
  }

  if (doodle === "roadPath") {
    return [
      // Winding perspective road
      { pts: [[-78, 84], [-42, 36], [-28, 4], [-14, -26], [-8, -68]], width: 5.5 },
      { pts: [[78, 84], [46, 36], [26, 4], [14, -26], [8, -68]], width: 5.5 },
      // Dashed center line
      { pts: [[0, 74], [0, 52]], accent: true, width: 4.5 },
      { pts: [[0, 36], [0, 18]], accent: true, width: 4.5 },
      { pts: [[0, 2], [0, -14]], accent: true, width: 4 },
      { pts: [[0, -28], [0, -42]], accent: true, width: 3.5 },
      // Direction signpost on right
      { pts: [[56, 34], [56, -68]], width: 5 },
      { pts: [[56, -62], [92, -62], [98, -50], [92, -38], [56, -38]], accent: true, width: 4.5 },
      { pts: [[56, -32], [22, -32], [16, -20], [22, -8], [56, -8]], width: 4.5 },
      // Destination flag at horizon
      { pts: [[0, -68], [0, -90], [22, -83], [0, -76]], accent: true, width: 4.5 },
    ];
  }

  if (doodle === "smartphone") {
    return [
      // Outer phone body
      { pts: rectPts(-46, -82, 92, 164), width: 6 },
      // Screen
      { pts: rectPts(-36, -62, 72, 122), width: 3.5 },
      // Speaker & Home bar
      { pts: [[-14, -72], [14, -72]], width: 4 },
      { pts: [[-16, 70], [16, 70]], width: 4.5 },
      // App cards & chat bubbles on screen
      { pts: rectPts(-26, -48, 52, 24), accent: true, width: 4 },
      { pts: [[-18, -36], [14, -36]], accent: true, width: 3.5 },
      { pts: rectPts(-26, -14, 24, 24), width: 3.5 },
      { pts: rectPts(4, -14, 22, 24), accent: true, width: 3.5 },
      { pts: [[-26, 26], [26, 26]], width: 4 },
      { pts: [[-26, 40], [12, 40]], width: 4 },
      // Notification ping bell/waves
      { pts: circlePts(44, -74, 14, 16), accent: true, width: 4.5 },
      { pts: [[64, -78], [76, -86]], accent: true, width: 4 },
      { pts: [[66, -64], [80, -64]], accent: true, width: 4 },
    ];
  }

  if (doodle === "laptop") {
    return [
      // Screen lid
      { pts: rectPts(-66, -62, 132, 86), width: 5.5 },
      { pts: rectPts(-56, -52, 112, 66), width: 3.5 },
      // Base keyboard deck
      { pts: [[-66, 24], [-88, 56], [88, 56], [66, 24]], width: 5.5 },
      { pts: [[-88, 56], [-88, 66], [88, 66], [88, 56]], width: 5 },
      // Code / chart lines inside screen
      { pts: [[-42, -34], [-10, -34]], accent: true, width: 4.5 },
      { pts: [[-42, -18], [22, -18]], width: 4 },
      { pts: [[-42, -2], [38, -2]], accent: true, width: 4 },
      // Mini bar chart on right of screen
      { pts: [[18, -4], [18, -22]], accent: true, width: 5 },
      { pts: [[30, -4], [30, -36]], accent: true, width: 5 },
      { pts: [[42, -4], [42, -44]], accent: true, width: 5 },
      // Trackpad
      { pts: [[-18, 40], [18, 40], [22, 50], [-22, 50], [-18, 40]], width: 3 },
    ];
  }

  if (doodle === "personWorking") {
    return [
      // Desk
      { pts: [[-88, 42], [88, 42]], width: 5.5 },
      { pts: [[-74, 42], [-74, 84]], width: 5 },
      { pts: [[74, 42], [74, 84]], width: 5 },
      // Person head & torso on left
      { pts: circlePts(-38, -46, 20, 20), width: 5.5 },
      { pts: [[-44, -48], [-42, -48]], width: 4 },
      { pts: [[-30, -48], [-28, -48]], width: 4 },
      { pts: [[-42, -38], [-32, -38]], width: 3.5 },
      { pts: [[-38, -26], [-38, 40]], width: 5.5 },
      // Arms typing on laptop
      { pts: [[-38, -10], [-6, 16], [14, 34]], width: 5 },
      { pts: [[-38, -6], [-18, 22], [4, 36]], width: 5 },
      // Laptop on desk
      { pts: [[10, 40], [58, 40], [70, -6], [26, -6], [10, 40]], accent: true, width: 5 },
      // Idea sparks above head
      { pts: [[-38, -76], [-38, -90]], accent: true, width: 4 },
      { pts: [[-64, -66], [-74, -76]], accent: true, width: 4 },
      { pts: [[-12, -66], [-2, -76]], accent: true, width: 4 },
    ];
  }

  if (doodle === "personRunning") {
    return [
      // Head
      { pts: circlePts(22, -62, 18, 20), width: 5.5 },
      // Leaning dynamic torso
      { pts: [[14, -44], [-8, 6]], width: 6 },
      // Pumping arms
      { pts: [[8, -30], [42, -20], [56, -38]], width: 5.5 },
      { pts: [[6, -28], [-28, -22], [-44, -4]], width: 5.5 },
      // Striding legs
      { pts: [[-8, 6], [26, 24], [14, 68]], width: 6 },
      { pts: [[-8, 6], [-38, 30], [-68, 44]], width: 6 },
      // Speed wind lines
      { pts: [[-86, -42], [-44, -42]], accent: true, width: 4 },
      { pts: [[-92, -16], [-56, -16]], accent: true, width: 4 },
      { pts: [[-84, 12], [-50, 12]], accent: true, width: 4 },
      // Finish ribbon/ground
      { pts: [[-80, 76], [86, 76]], accent: true, width: 4 },
    ];
  }

  if (doodle === "peopleTalking") {
    return [
      // Person 1 (left)
      { pts: circlePts(-50, -24, 18, 18), width: 5.5 },
      { pts: [[-50, -6], [-50, 44]], width: 5.5 },
      { pts: [[-50, 10], [-22, 4]], width: 5 },
      { pts: [[-50, 10], [-72, 26]], width: 5 },
      { pts: [[-50, 44], [-66, 80]], width: 5.5 },
      { pts: [[-50, 44], [-34, 80]], width: 5.5 },
      // Person 2 (right)
      { pts: circlePts(50, -24, 18, 18), width: 5.5 },
      { pts: [[50, -6], [50, 44]], width: 5.5 },
      { pts: [[50, 10], [22, 4]], width: 5 },
      { pts: [[50, 10], [72, 26]], width: 5 },
      { pts: [[50, 44], [34, 80]], width: 5.5 },
      { pts: [[50, 44], [66, 80]], width: 5.5 },
      // Speech bubbles between them
      { pts: [[-34, -84], [10, -84], [10, -54], [-14, -54], [-26, -42], [-22, -54], [-34, -54], [-34, -84]], accent: true, width: 4.5 },
      { pts: [[-22, -70], [-2, -70]], accent: true, width: 3.5 },
      { pts: [[2, -62], [44, -62], [44, -36], [34, -36], [38, -26], [24, -36], [2, -36], [2, -62]], width: 4 },
    ];
  }

  if (doodle === "teacherBoard") {
    return [
      // Classroom board
      { pts: rectPts(-20, -76, 106, 84), width: 5.5 },
      { pts: [[-8, -56], [52, -56]], accent: true, width: 4.5 },
      { pts: [[-8, -36], [70, -36]], width: 4 },
      { pts: [[-8, -16], [42, -16]], accent: true, width: 4 },
      // Stand legs
      { pts: [[10, 8], [-4, 72]], width: 4.5 },
      { pts: [[56, 8], [70, 72]], width: 4.5 },
      // Teacher on left pointing with stick
      { pts: circlePts(-58, -40, 18, 18), width: 5.5 },
      { pts: [[-58, -22], [-58, 34]], width: 5.5 },
      { pts: [[-58, -8], [-22, -24], [16, -42]], accent: true, width: 4.5 },
      { pts: [[-58, -6], [-80, 18]], width: 5 },
      { pts: [[-58, 34], [-74, 80]], width: 5.5 },
      { pts: [[-58, 34], [-42, 80]], width: 5.5 },
    ];
  }

  if (doodle === "wrenchGear") {
    return [
      // Gear circle
      { pts: circlePts(24, 16, 36, 22), accent: true, width: 5.5 },
      { pts: circlePts(24, 16, 16, 16), accent: true, width: 4.5 },
      // Gear teeth
      { pts: [[24, -20], [24, -32]], accent: true, width: 6 },
      { pts: [[24, 52], [24, 64]], accent: true, width: 6 },
      { pts: [[-12, 16], [-24, 16]], accent: true, width: 6 },
      { pts: [[60, 16], [72, 16]], accent: true, width: 6 },
      { pts: [[50, -10], [58, -18]], accent: true, width: 6 },
      { pts: [[-2, 42], [-10, 50]], accent: true, width: 6 },
      // Diagonal Wrench
      { pts: [[-66, 68], [-8, -10]], width: 8 },
      { pts: circlePts(-22, -32, 24, 18, 0.5, Math.PI * 1.9), width: 5.5 },
      { pts: [[-10, -48], [-26, -32], [-12, -18]], width: 5 },
    ];
  }

  if (doodle === "pencilRuler") {
    return [
      // Ruler (angled vertical-left)
      { pts: [[-68, -74], [-34, -74], [-34, 76], [-68, 76], [-68, -74]], width: 5 },
      { pts: [[-68, -50], [-52, -50]], accent: true, width: 3.5 },
      { pts: [[-68, -24], [-48, -24]], accent: true, width: 3.5 },
      { pts: [[-68, 2], [-52, 2]], accent: true, width: 3.5 },
      { pts: [[-68, 28], [-48, 28]], accent: true, width: 3.5 },
      { pts: [[-68, 54], [-52, 54]], accent: true, width: 3.5 },
      // Big Pencil crossing
      { pts: [[54, -72], [74, -52], [-4, 48], [-30, 62], [-22, 32], [54, -72]], width: 5.5 },
      { pts: [[40, -56], [60, -36]], accent: true, width: 4.5 },
      { pts: [[-22, 32], [-4, 48]], accent: true, width: 4.5 },
    ];
  }

  if (doodle === "camera") {
    return [
      // Camera body
      { pts: [[-78, -32], [-34, -32], [-22, -56], [22, -56], [34, -32], [78, -32], [78, 56], [-78, 56], [-78, -32]], width: 5.5 },
      // Lens
      { pts: circlePts(0, 12, 32, 24), width: 5.5 },
      { pts: circlePts(0, 12, 18, 18), accent: true, width: 4.5 },
      // Shutter button & flash
      { pts: [[-58, -32], [-58, -44], [-40, -44], [-40, -32]], accent: true, width: 4.5 },
      { pts: circlePts(54, -12, 6, 12), accent: true, width: 4 },
      // Flash rays
      { pts: [[0, -68], [0, -84]], accent: true, width: 4 },
      { pts: [[-24, -64], [-34, -76]], accent: true, width: 4 },
      { pts: [[24, -64], [34, -76]], accent: true, width: 4 },
    ];
  }

  if (doodle === "robotAi") {
    return [
      // Antenna
      { pts: [[0, -60], [0, -84]], accent: true, width: 5 },
      { pts: circlePts(0, -88, 7, 12), accent: true, width: 4.5 },
      // Head
      { pts: rectPts(-54, -60, 108, 78), width: 5.5 },
      // Eyes
      { pts: circlePts(-22, -26, 12, 16), accent: true, width: 4.5 },
      { pts: circlePts(22, -26, 12, 16), accent: true, width: 4.5 },
      // Mouth grid
      { pts: rectPts(-26, -2, 52, 12), width: 4 },
      { pts: [[-10, -2], [-10, 10]], width: 3.5 },
      { pts: [[10, -2], [10, 10]], width: 3.5 },
      // Ears
      { pts: [[-54, -34], [-70, -34], [-70, -8], [-54, -8]], width: 4.5 },
      { pts: [[54, -34], [70, -34], [70, -8], [54, -8]], width: 4.5 },
      // Body shoulders
      { pts: [[-44, 24], [44, 24], [54, 78], [-54, 78], [-44, 24]], width: 5.5 },
      { pts: circlePts(0, 50, 14, 16), accent: true, width: 4.5 },
    ];
  }

  if (doodle === "headphones") {
    return [
      // Headband arc
      { pts: circlePts(0, 6, 62, 26, Math.PI, Math.PI * 2), width: 6.5 },
      // Left earcup
      { pts: rectPts(-76, 4, 26, 52), width: 5.5 },
      { pts: [[-50, 12], [-42, 12], [-42, 48], [-50, 48]], accent: true, width: 4.5 },
      // Right earcup
      { pts: rectPts(50, 4, 26, 52), width: 5.5 },
      { pts: [[50, 12], [42, 12], [42, 48], [50, 48]], accent: true, width: 4.5 },
      // Voice wave bars in center
      { pts: [[-22, 28], [-22, 14]], accent: true, width: 5 },
      { pts: [[-8, 40], [-8, 2]], accent: true, width: 5 },
      { pts: [[8, 34], [8, 8]], accent: true, width: 5 },
      { pts: [[22, 26], [22, 16]], accent: true, width: 5 },
    ];
  }

  if (doodle === "microscope") {
    return [
      // Base
      { pts: [[-60, 76], [64, 76]], width: 6.5 },
      { pts: [[-40, 76], [-20, 54], [44, 54], [54, 76]], width: 5 },
      // Arm curve
      { pts: [[26, 54], [48, 20], [44, -22], [16, -44]], width: 5.5 },
      // Eyepiece tube
      { pts: [[-10, -76], [16, -64], [-10, -6], [-36, -18], [-10, -76]], accent: true, width: 5 },
      // Stage
      { pts: [[-56, 26], [18, 26]], width: 5.5 },
      // Slide & lens glow
      { pts: [[-34, 16], [-4, 16]], accent: true, width: 4.5 },
    ];
  }

  if (doodle === "magnet") {
    return [
      // U-shape outer
      { pts: [[-54, -64], [-54, 14], ...circlePts(0, 14, 54, 20, Math.PI, 0), [54, -64]], width: 6 },
      // U-shape inner
      { pts: [[-26, -64], [-26, 14], ...circlePts(0, 14, 26, 16, Math.PI, 0), [26, -64]], width: 5.5 },
      // Pole caps
      { pts: [[-54, -64], [-26, -64]], width: 5.5 },
      { pts: [[26, -64], [54, -64]], width: 5.5 },
      { pts: [[-54, -38], [-26, -38]], accent: true, width: 5 },
      { pts: [[26, -38], [54, -38]], accent: true, width: 5 },
      // Magnetic attraction bolts
      { pts: [[-40, -88], [-32, -74]], accent: true, width: 4.5 },
      { pts: [[0, -90], [0, -72]], accent: true, width: 4.5 },
      { pts: [[40, -88], [32, -74]], accent: true, width: 4.5 },
    ];
  }

  if (doodle === "airplane") {
    return [
      // Fuselage
      { pts: [[-78, 28], [64, -44], [82, -46], [70, -28], [-64, 42], [-78, 28]], width: 5.5 },
      // Upper wing
      { pts: [[-6, -8], [-58, -56], [-36, -64], [24, -22]], accent: true, width: 5 },
      // Lower wing
      { pts: [[8, 6], [42, 66], [22, 72], [-18, 18]], accent: true, width: 5 },
      // Tail fin
      { pts: [[-64, 24], [-86, -4], [-72, -10], [-48, 14]], width: 4.5 },
      // Cloud trail
      { pts: [[-90, 56], [-56, 56]], accent: true, width: 3.5 },
    ];
  }

  if (doodle === "ship") {
    return [
      // Hull
      { pts: [[-80, 22], [80, 22], [58, 56], [-58, 56], [-80, 22]], width: 5.5 },
      // Cabin & chimney
      { pts: rectPts(-42, -14, 78, 36), width: 5 },
      { pts: rectPts(-18, -46, 22, 32), accent: true, width: 5 },
      // Portholes
      { pts: circlePts(-20, 4, 6, 10), accent: true, width: 3.5 },
      { pts: circlePts(4, 4, 6, 10), accent: true, width: 3.5 },
      { pts: circlePts(28, 4, 6, 10), accent: true, width: 3.5 },
      // Waves
      { pts: [[-90, 70], [-60, 62], [-30, 70], [0, 62], [30, 70], [60, 62], [90, 70]], accent: true, width: 4.5 },
    ];
  }

  if (doodle === "house") {
    return [
      // Roof
      { pts: [[-82, -6], [0, -76], [82, -6]], accent: true, width: 6 },
      // Chimney
      { pts: [[38, -44], [38, -68], [58, -68], [58, -26]], width: 5 },
      // Walls
      { pts: [[-64, -6], [-64, 72], [64, 72], [64, -6]], width: 5.5 },
      // Door
      { pts: [[-18, 72], [-18, 20], [18, 20], [18, 72]], accent: true, width: 5 },
      // Windows
      { pts: rectPts(-50, 12, 22, 22), width: 4 },
      { pts: rectPts(28, 12, 22, 22), width: 4 },
    ];
  }

  if (doodle === "moneyBag") {
    return [
      // Bag top frill
      { pts: [[-26, -74], [26, -74], [14, -46], [-14, -46], [-26, -74]], width: 5 },
      // Tie ribbon
      { pts: [[-24, -46], [24, -46]], accent: true, width: 6 },
      // Bag round body
      { pts: [[-16, -46], [-56, -8], [-64, 42], [-40, 74], [40, 74], [64, 42], [56, -8], [16, -46]], width: 5.5 },
      // Big $ symbol
      { pts: [[18, -14], [-14, -14], [-18, 4], [18, 12], [18, 36], [-18, 36]], accent: true, width: 5.5 },
      { pts: [[0, -26], [0, 48]], accent: true, width: 4.5 },
    ];
  }

  if (doodle === "globe") {
    return [
      { pts: circlePts(0, 0, 68, 32), width: 5.5 },
      // Equator & latitudes
      { pts: [[-68, 0], [68, 0]], accent: true, width: 4 },
      { pts: [[-56, -34], [56, -34]], width: 3.5 },
      { pts: [[-56, 34], [56, 34]], width: 3.5 },
      // Meridians
      { pts: [[0, -68], [0, 68]], width: 3.5 },
      { pts: [[0, -68], [-32, -30], [-36, 0], [-32, 30], [0, 68]], accent: true, width: 4 },
      { pts: [[0, -68], [32, -30], [36, 0], [32, 30], [0, 68]], accent: true, width: 4 },
    ];
  }

  if (doodle === "heartHealth") {
    return [
      {
        pts: [
          [0, 74],
          [-64, 14],
          [-74, -24],
          [-50, -58],
          [-16, -54],
          [0, -30],
          [16, -54],
          [50, -58],
          [74, -24],
          [64, 14],
          [0, 74],
        ],
        accent: true,
        width: 6,
      },
      // ECG Pulse line inside
      { pts: [[-48, 4], [-22, 4], [-10, -24], [6, 26], [18, -8], [28, 4], [48, 4]], width: 5 },
    ];
  }

  if (doodle === "scales") {
    return [
      // Base & pillar
      { pts: [[-44, 76], [44, 76]], width: 6 },
      { pts: [[0, 76], [0, -64]], width: 5.5 },
      // Top beam
      { pts: [[-72, -46], [72, -46]], accent: true, width: 5.5 },
      // Left pan
      { pts: [[-72, -46], [-88, 12], [-56, 12], [-72, -46]], width: 4 },
      { pts: [[-92, 12], [-72, 26], [-52, 12]], accent: true, width: 5 },
      // Right pan
      { pts: [[72, -46], [56, 12], [88, 12], [72, -46]], width: 4 },
      { pts: [[52, 12], [72, 26], [92, 12]], accent: true, width: 5 },
    ];
  }

  if (doodle === "shield") {
    return [
      { pts: [[0, -78], [66, -50], [58, 16], [0, 80], [-58, 16], [-66, -50], [0, -78]], width: 6 },
      // Checkmark inside shield
      { pts: [[-26, 2], [-6, 24], [32, -24]], accent: true, width: 6.5 },
    ];
  }

  if (doodle === "lightbulb") {
    return [
      { pts: circlePts(0, -18, 46, 26, Math.PI * 0.72, Math.PI * 2.28), width: 5.5 },
      { pts: [[-29, 17], [-22, 42], [22, 42], [29, 17]], width: 5 },
      { pts: [[-18, 52], [18, 52]], width: 5 },
      { pts: [[-14, 62], [14, 62]], width: 5 },
      { pts: [[-8, 72], [8, 72]], width: 5 },
      { pts: [[-10, 40], [-10, 8], [-4, 14], [4, 6], [10, 14], [10, 40]], accent: true, width: 4 },
      { pts: [[0, -76], [0, -94]], accent: true, width: 4.5 },
      { pts: [[-54, -56], [-68, -68]], accent: true, width: 4.5 },
      { pts: [[54, -56], [68, -68]], accent: true, width: 4.5 },
      { pts: [[-64, -14], [-82, -14]], accent: true, width: 4.5 },
      { pts: [[64, -14], [82, -14]], accent: true, width: 4.5 },
    ];
  }

  if (doodle === "clock") {
    return [
      { pts: circlePts(0, 6, 62, 30), width: 5.5 },
      { pts: circlePts(0, 6, 52, 24), accent: true, width: 2.5 },
      { pts: [[-48, -42], [-64, -60], [-36, -68], [-24, -52]], width: 5 },
      { pts: [[48, -42], [64, -60], [36, -68], [24, -52]], width: 5 },
      { pts: [[0, 6], [0, -32]], width: 6 },
      { pts: [[0, 6], [30, 18]], accent: true, width: 5.5 },
      { pts: [[-36, 58], [-48, 74]], width: 5.5 },
      { pts: [[36, 58], [48, 74]], width: 5.5 },
    ];
  }

  if (doodle === "rocket") {
    return [
      { pts: [[0, -86], [28, -44], [34, 24], [-34, 24], [-28, -44], [0, -86]], width: 5.5 },
      { pts: circlePts(0, -24, 16, 18), accent: true, width: 4.5 },
      { pts: [[-32, -2], [-64, 34], [-34, 24]], width: 5 },
      { pts: [[32, -2], [64, 34], [34, 24]], width: 5 },
      { pts: [[-18, 28], [-10, 68], [0, 48], [10, 74], [20, 28]], accent: true, width: 5 },
    ];
  }

  if (doodle === "brain") {
    return [
      { pts: circlePts(-22, -22, 32, 18, Math.PI * 0.5, Math.PI * 1.9), width: 5.5 },
      { pts: circlePts(-24, 22, 28, 16, Math.PI * 0.2, Math.PI * 1.4), width: 5.5 },
      { pts: circlePts(22, -22, 32, 18, -Math.PI * 0.9, Math.PI * 0.5), width: 5.5 },
      { pts: circlePts(24, 22, 28, 16, -Math.PI * 0.4, Math.PI * 0.8), width: 5.5 },
      { pts: [[0, -52], [0, 50]], accent: true, width: 4 },
      { pts: [[-34, -18], [-14, -8], [-28, 12]], accent: true, width: 3.5 },
      { pts: [[34, -18], [14, -8], [28, 12]], accent: true, width: 3.5 },
    ];
  }

  if (doodle === "personThinking") {
    return [
      { pts: circlePts(-18, -34, 24, 22), width: 5.5 },
      { pts: [[-26, -38], [-24, -38]], width: 4.5 },
      { pts: [[-10, -38], [-8, -38]], width: 4.5 },
      { pts: [[-24, -22], [-10, -24]], width: 4 },
      { pts: [[-18, -10], [-18, 46]], width: 5.5 },
      { pts: [[-18, 10], [8, 4], [-2, -14]], width: 5 },
      { pts: [[-18, 10], [-46, 32]], width: 5 },
      { pts: [[-18, 46], [-38, 84]], width: 5.5 },
      { pts: [[-18, 46], [2, 84]], width: 5.5 },
      { pts: circlePts(26, -44, 6, 10), accent: true, width: 4 },
      { pts: circlePts(44, -64, 18, 18), accent: true, width: 4.5 },
      { pts: [[40, -70], [48, -70], [48, -62], [44, -58]], accent: true, width: 3.5 },
    ];
  }

  if (doodle === "personSuccess") {
    return [
      { pts: circlePts(0, -44, 22, 22), width: 5.5 },
      { pts: [[-10, -38], [0, -31], [10, -38]], accent: true, width: 4 },
      { pts: [[0, -22], [0, 38]], width: 5.5 },
      { pts: [[0, -4], [-42, -38], [-58, -62]], width: 5.5 },
      { pts: [[0, -4], [42, -38], [58, -62]], width: 5.5 },
      { pts: [[0, 38], [-28, 82]], width: 5.5 },
      { pts: [[0, 38], [28, 82]], width: 5.5 },
      { pts: [[-66, -74], [-54, -74]], accent: true, width: 4 },
      { pts: [[54, -74], [66, -74]], accent: true, width: 4 },
      { pts: [[0, -76], [0, -90]], accent: true, width: 4.5 },
    ];
  }

  if (doodle === "chartUp") {
    return [
      { pts: [[-74, -70], [-74, 68], [78, 68]], width: 5.5 },
      { pts: [[-54, 68], [-54, 34], [-34, 34], [-34, 68]], width: 4.5 },
      { pts: [[-16, 68], [-16, 8], [4, 8], [4, 68]], width: 4.5 },
      { pts: [[22, 68], [22, -26], [42, -26], [42, 68]], accent: true, width: 4.5 },
      { pts: [[-58, 22], [-14, -8], [24, -22], [68, -66]], accent: true, width: 6 },
      { pts: [[48, -66], [68, -66], [68, -46]], accent: true, width: 6 },
    ];
  }

  if (doodle === "book") {
    return [
      { pts: [[-74, -46], [-4, -36], [-4, 56], [-74, 46], [-74, -46]], width: 5.5 },
      { pts: [[74, -46], [4, -36], [4, 56], [74, 46], [74, -46]], width: 5.5 },
      { pts: [[-58, -22], [-18, -16]], accent: true, width: 4 },
      { pts: [[-58, 0], [-18, 6]], width: 4 },
      { pts: [[-58, 22], [-18, 28]], width: 4 },
      { pts: [[18, -16], [58, -22]], accent: true, width: 4 },
      { pts: [[18, 6], [58, 0]], width: 4 },
      { pts: [[18, 28], [58, 22]], width: 4 },
    ];
  }

  if (doodle === "trophy") {
    return [
      { pts: [[-48, -64], [48, -64], [36, 4], [0, 24], [-36, 4], [-48, -64]], width: 5.5 },
      { pts: [[-46, -46], [-72, -40], [-66, -6], [-38, -8]], width: 4.5 },
      { pts: [[46, -46], [72, -40], [66, -6], [38, -8]], width: 4.5 },
      { pts: [[0, 24], [0, 56]], width: 6 },
      { pts: [[-36, 56], [36, 56], [44, 74], [-44, 74], [-36, 56]], accent: true, width: 5 },
      { pts: [[0, -46], [6, -30], [22, -30], [10, -20], [14, -4], [0, -14], [-14, -4], [-10, -20], [-22, -30], [-6, -30], [0, -46]], accent: true, width: 4 },
    ];
  }

  // target (default)
  return [
    { pts: circlePts(0, 0, 68, 30), width: 5 },
    { pts: circlePts(0, 0, 44, 24), accent: true, width: 4.5 },
    { pts: circlePts(0, 0, 20, 18), width: 5 },
    { pts: [[72, -72], [4, -4]], accent: true, width: 6 },
    { pts: [[24, -4], [4, -4], [4, -24]], accent: true, width: 5.5 },
  ];
}

// Draws the doodle progressively (0..1) and returns current pen tip position for the hand!
export function drawProgressiveDoodle(
  ctx: CanvasRenderingContext2D,
  doodle: DoodleKey,
  cx: number,
  cy: number,
  radius: number,
  progress: number,
  inkColor: string,
  accentColor: string
): { tipX: number; tipY: number; isDrawing: boolean } {
  const strokes = getDoodleStrokes(doodle);
  const scale = radius / 100;
  const p = Math.max(0, Math.min(1, progress));

  // Soft marker tint wash appears smoothly once outline passes 75%
  if (p > 0.72) {
    const washAlpha = Math.min(1, (p - 0.72) / 0.28) * 0.14;
    ctx.save();
    ctx.globalAlpha = washAlpha;
    ctx.fillStyle = accentColor;
    ctx.beginPath();
    ctx.arc(cx, cy, radius * 0.86, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  const lengths: number[] = [];
  let totalLen = 0;
  for (let i = 0; i < strokes.length; i++) {
    const pts = strokes[i].pts;
    let l = 0;
    for (let j = 1; j < pts.length; j++) {
      const dx = pts[j][0] - pts[j - 1][0];
      const dy = pts[j][1] - pts[j - 1][1];
      l += Math.sqrt(dx * dx + dy * dy);
    }
    lengths.push(Math.max(1, l));
    totalLen += Math.max(1, l);
  }

  let budget = totalLen * p;
  let tipX = cx;
  let tipY = cy;
  let isDrawing = p > 0.01 && p < 0.99;

  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  for (let i = 0; i < strokes.length; i++) {
    if (budget <= 0) break;
    const st = strokes[i];
    const pts = st.pts;
    if (pts.length < 2) continue;

    ctx.strokeStyle = st.accent ? accentColor : inkColor;
    ctx.lineWidth = (st.width || 5) * scale;
    ctx.beginPath();
    ctx.moveTo(cx + pts[0][0] * scale, cy + pts[0][1] * scale);

    for (let j = 1; j < pts.length; j++) {
      const x1 = pts[j - 1][0];
      const y1 = pts[j - 1][1];
      const x2 = pts[j][0];
      const y2 = pts[j][1];
      const seg = Math.sqrt((x2 - x1) * (x2 - x1) + (y2 - y1) * (y2 - y1));
      if (budget >= seg) {
        const px = cx + x2 * scale;
        const py = cy + y2 * scale;
        ctx.lineTo(px, py);
        tipX = px;
        tipY = py;
        budget -= seg;
      } else {
        const ratio = seg > 0 ? budget / seg : 0;
        const px = cx + (x1 + (x2 - x1) * ratio) * scale;
        const py = cy + (y1 + (y2 - y1) * ratio) * scale;
        ctx.lineTo(px, py);
        tipX = px;
        tipY = py;
        budget = 0;
        break;
      }
    }
    ctx.stroke();
  }

  ctx.restore();
  return { tipX, tipY, isDrawing };
}

// V66: Ultra-Realistic VideoScribe-Style Sculpted Hand holding a Chisel-Tip Whiteboard Marker
export function drawMarkerHand(
  ctx: CanvasRenderingContext2D,
  tipX: number,
  tipY: number,
  scale: number,
  markerColor: string,
  timeSec: number
) {
  ctx.save();
  // Natural organic hand-writing micro-oscillation
  const jitterX = Math.sin(timeSec * 42) * 1.8;
  const jitterY = Math.cos(timeSec * 51) * 1.5;
  const wristTilt = Math.sin(timeSec * 14) * 0.035;
  ctx.translate(tipX + jitterX, tipY + jitterY);
  ctx.rotate(wristTilt);
  ctx.scale(scale * 1.15, scale * 1.15);

  // Subtle ink sparkle right at contact point (0,0)
  ctx.fillStyle = markerColor;
  ctx.globalAlpha = 0.25;
  ctx.beginPath();
  ctx.arc(0, 0, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  // Soft realistic drop shadow on the whiteboard surface
  ctx.shadowColor = "rgba(15, 23, 42, 0.34)";
  ctx.shadowBlur = 22;
  ctx.shadowOffsetX = 12;
  ctx.shadowOffsetY = 16;

  // 1. Sleek Whiteboard Marker (Chisel nib at 0,0)
  ctx.save();
  ctx.rotate(0.54);
  // Felt nib
  ctx.fillStyle = markerColor;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(14, -4.5);
  ctx.lineTo(14, 4.5);
  ctx.closePath();
  ctx.fill();
  // Tapered cone
  ctx.fillStyle = "#e2e8f0";
  ctx.beginPath();
  ctx.moveTo(13, -5);
  ctx.lineTo(32, -9.5);
  ctx.lineTo(32, 9.5);
  ctx.lineTo(13, 5);
  ctx.closePath();
  ctx.fill();
  // Glossy marker barrel
  const barrelGrad = ctx.createLinearGradient(0, -10, 0, 10);
  barrelGrad.addColorStop(0, "#ffffff");
  barrelGrad.addColorStop(0.45, "#f1f5f9");
  barrelGrad.addColorStop(1, "#cbd5e1");
  ctx.fillStyle = barrelGrad;
  ctx.fillRect(32, -9.5, 96, 19);
  // Colored brand band & end cap
  ctx.fillStyle = markerColor;
  ctx.fillRect(46, -9.5, 14, 19);
  ctx.fillRect(114, -9.5, 22, 19);
  ctx.restore();

  // 2. Sculpted Hand Anatomy (Natural Skin Gradient)
  const skinGrad = ctx.createRadialGradient(52, 42, 8, 66, 62, 74);
  skinGrad.addColorStop(0, "#fbd5b5");
  skinGrad.addColorStop(0.6, "#eab489");
  skinGrad.addColorStop(1, "#cf9166");

  // Curled ring & pinky fingers underneath
  ctx.fillStyle = "#d99d73";
  ctx.beginPath();
  ctx.ellipse(42, 58, 19, 10, 0.32, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(48, 70, 17, 9, 0.25, 0, Math.PI * 2);
  ctx.fill();

  // Palm & back of hand
  ctx.fillStyle = skinGrad;
  ctx.beginPath();
  ctx.ellipse(66, 58, 38, 29, 0.55, 0, Math.PI * 2);
  ctx.fill();

  // Index finger pressing along top of marker
  ctx.fillStyle = skinGrad;
  ctx.beginPath();
  ctx.ellipse(38, 22, 24, 9.5, 0.52, 0, Math.PI * 2);
  ctx.fill();
  // Index fingernail highlight
  ctx.fillStyle = "#fce7d6";
  ctx.beginPath();
  ctx.ellipse(21, 13, 6.5, 4.2, 0.52, 0, Math.PI * 2);
  ctx.fill();

  // Thumb gripping from below
  ctx.fillStyle = "#f2be96";
  ctx.beginPath();
  ctx.ellipse(34, 44, 20, 10, 0.18, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#fce7d6";
  ctx.beginPath();
  ctx.ellipse(19, 41, 6, 4.2, 0.15, 0, Math.PI * 2);
  ctx.fill();

  // 3. Crisp White Shirt Cuff + Dark Studio Sleeve
  ctx.fillStyle = "#f8fafc";
  ctx.beginPath();
  ctx.moveTo(82, 62);
  ctx.lineTo(106, 82);
  ctx.lineTo(74, 114);
  ctx.lineTo(54, 90);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#0f172a";
  ctx.beginPath();
  ctx.moveTo(96, 72);
  ctx.lineTo(175, 138);
  ctx.lineTo(132, 184);
  ctx.lineTo(64, 104);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}
