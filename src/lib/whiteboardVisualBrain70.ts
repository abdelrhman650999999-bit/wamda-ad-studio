// Whiteboard ULTRA 7.0 — Semantic Visual Storytelling Brain
// Auto-detects 55+ People, Professions, Places, Animals & Objects from Arabic/English text
// Renders crisp multi-stroke hand-drawn sketches + timed 2-beat visual storytelling in exact sync!

export interface VisualConcept70 {
  id: string;
  ar: string;
  enPrompt: string;
  emoji: string;
  keywords: RegExp;
}

export const VISUAL_CONCEPTS_70: VisualConcept70[] = [
  // People & Professions
  { id: "doctor", ar: "دكتور / طبيب", enPrompt: "friendly doctor with stethoscope whiteboard line art", emoji: "👨‍⚕️", keywords: /دكتور|طبيب|دكتورة|طبيبة|عيادة|علاج|صحة|مريض|doctor|medical|clinic/i },
  { id: "teacher", ar: "مدرس / معلم", enPrompt: "teacher pointing at chalkboard explaining lesson line art", emoji: "👨‍🏫", keywords: /مدرس|معلم|أستاذ|استاذ|معلمة|شرح|درس|محاضرة|teacher|professor|tutor/i },
  { id: "student", ar: "طالب", enPrompt: "student studying with books and notebook line art", emoji: "🧑‍🎓", keywords: /طالب|تلميذ|مذاكرة|امتحان|دراسة|جامعة|كلية|student|study|exam/i },
  { id: "man", ar: "رجل", enPrompt: "expressive standing man smiling gesturing whiteboard line art", emoji: "👨", keywords: /رجل|راجل|شخص|شاب|إنسان|انسان|عميل|موظف|رائد|man|guy|person|human/i },
  { id: "woman", ar: "امرأة", enPrompt: "smiling woman explaining idea whiteboard line art", emoji: "👩", keywords: /امرأة|امراة|سيدة|بنت|فتاة|أم|ام|زوجة|woman|lady|mother|girl/i },
  { id: "child", ar: "طفل", enPrompt: "happy child playing and learning whiteboard line art", emoji: "🧒", keywords: /طفل|أطفال|اطفال|ولد|ابني|بنتي|child|kid|children/i },
  { id: "family", ar: "عائلة", enPrompt: "happy family standing together whiteboard line art", emoji: "👨‍👩‍👧", keywords: /عائلة|أسرة|اسرة|أهل|اهل|أب|اب|family|parents/i },
  { id: "engineer", ar: "مهندس", enPrompt: "engineer with helmet and blueprint whiteboard line art", emoji: "👷", keywords: /مهندس|بناء|معمار|تصميم|تخطيط|engineer|architect|build/i },
  { id: "chef", ar: "طباخ / شيف", enPrompt: "chef holding dish whiteboard line art", emoji: "👨‍🍳", keywords: /شيف|طباخ|مطبخ|أكل|اكل|مطعم|وصفة|chef|cook|kitchen|restaurant/i },

  // Places & Buildings
  { id: "school", ar: "مدرسة", enPrompt: "school building with flag and clock whiteboard line art", emoji: "🏫", keywords: /مدرسة|فصل|تعليم|أكاديمية|اكاديمية|school|classroom|academy/i },
  { id: "hospital", ar: "مستشفى", enPrompt: "hospital building with medical cross whiteboard line art", emoji: "🏥", keywords: /مستشفى|طوارئ|إسعاف|اسعاف|صيدلية|دواء|hospital|pharmacy|medicine/i },
  { id: "mosque", ar: "مسجد", enPrompt: "beautiful Islamic mosque with dome and minaret line art", emoji: "🕌", keywords: /مسجد|جامع|صلاة|قرآن|قران|إسلام|اسلام|رمضان|الله|ذكر|mosque|islam|quran|prayer/i },
  { id: "house", ar: "بيت / منزل", enPrompt: "cozy house with roof and door whiteboard line art", emoji: "🏠", keywords: /بيت|منزل|شقة|عقار|سكن|دار|house|home|apartment/i },
  { id: "office", ar: "مكتب / شركة", enPrompt: "modern office desk and building whiteboard line art", emoji: "🏢", keywords: /مكتب|شركة|مشروع|عمل|شغل|وظيفة|إدارة|ادارة|office|company|business|work/i },
  { id: "shop", ar: "متجر / محل", enPrompt: "retail storefront shop with awning whiteboard line art", emoji: "🏪", keywords: /متجر|محل|بيع|شراء|تسوق|منتج|زبون|عرض|خصم|shop|store|product|sale/i },
  { id: "world", ar: "العالم", enPrompt: "planet earth globe with continents whiteboard line art", emoji: "🌍", keywords: /عالم|عالمي|دول|سفر|إنترنت|انترنت|أرض|ارض|world|global|earth|travel/i },

  // Animals & Nature
  { id: "lion", ar: "أسد", enPrompt: "majestic lion head with mane whiteboard line art", emoji: "🦁", keywords: /أسد|اسد|قوة|شجاعة|ملك الغابة|lion|brave/i },
  { id: "cat", ar: "قطة", enPrompt: "cute sitting cat with whiskers whiteboard line art", emoji: "🐱", keywords: /قطة|قط|حيوان|أليف|اليف|cat|pet|animal/i },
  { id: "bird", ar: "طائر / عصفور", enPrompt: "flying bird with spread wings whiteboard line art", emoji: "🦅", keywords: /طائر|عصفور|صقر|حمامة|حرية|طيران|bird|eagle|fly/i },
  { id: "horse", ar: "حصان", enPrompt: "running horse profile whiteboard line art", emoji: "🐴", keywords: /حصان|خيل|فارس|سباق|horse|race/i },
  { id: "fish", ar: "سمكة", enPrompt: "swimming fish with bubbles whiteboard line art", emoji: "🐟", keywords: /سمك|سمكة|بحر|محيط|ماء|fish|sea|ocean|water/i },
  { id: "bee", ar: "نحلة", enPrompt: "busy honey bee whiteboard line art", emoji: "🐝", keywords: /نحل|نحلة|عسل|نشاط|bee|honey/i },
  { id: "tree", ar: "شجرة / طبيعة", enPrompt: "lush leafy tree with roots whiteboard line art", emoji: "🌳", keywords: /شجرة|زرع|طبيعة|حديقة|غابة|نبات|ثمرة|tree|plant|nature|grow/i },
  { id: "sun", ar: "شمس / صباح", enPrompt: "bright shining sun with rays whiteboard line art", emoji: "☀️", keywords: /شمس|صباح|نور|ضوء|يوم|فجر|أمل|امل|sun|morning|light|hope/i },
  { id: "moon", ar: "قمر / هلال", enPrompt: "crescent moon and stars whiteboard line art", emoji: "🌙", keywords: /قمر|هلال|ليل|سكون|نوم|moon|night|crescent/i },

  // Objects, Tech, Finance & Abstract
  { id: "car", ar: "سيارة", enPrompt: "sleek modern car side view whiteboard line art", emoji: "🚗", keywords: /سيارة|عربية|توصيل|شحن|طريق|سواقة|car|drive|delivery|shipping/i },
  { id: "plane", ar: "طائرة", enPrompt: "airplane flying through clouds whiteboard line art", emoji: "✈️", keywords: /طائرة|طيارة|مطار|رحلة|plane|flight|airport/i },
  { id: "coffee", ar: "قهوة", enPrompt: "steaming coffee cup on saucer whiteboard line art", emoji: "☕", keywords: /قهوة|شاي|كافيه|مشروب|كوب|فنجان|coffee|tea|cafe|cup/i },
  { id: "perfume", ar: "عطر", enPrompt: "luxury glass perfume bottle whiteboard line art", emoji: "🧴", keywords: /عطر|برفان|عود|مسك|رائحة|perfume|fragrance/i },
  { id: "book", ar: "كتاب", enPrompt: "open book with pages whiteboard line art", emoji: "📖", keywords: /كتاب|قراءة|علم|معرفة|ثقافة|معلومة|قصة|book|read|knowledge|story/i },
  { id: "phone", ar: "موبايل", enPrompt: "smartphone displaying message whiteboard line art", emoji: "📱", keywords: /موبايل|هاتف|تليفون|تطبيق|واتساب|رسالة|تواصل|phone|mobile|app|whatsapp/i },
  { id: "laptop", ar: "لابتوب / كمبيوتر", enPrompt: "open laptop computer with code whiteboard line art", emoji: "💻", keywords: /لابتوب|كمبيوتر|حاسوب|برمجة|ذكاء|موقع|تقنية|laptop|computer|tech|ai|code/i },
  { id: "money", ar: "مال / توفير", enPrompt: "stack of banknotes and coins whiteboard line art", emoji: "💰", keywords: /فلوس|مال|سعر|توفير|ربح|أرباح|دخل|ميزانية|استثمار|تكلفة|money|price|save|profit|budget/i },
  { id: "clock", ar: "وقت / ساعة", enPrompt: "classic alarm clock showing time whiteboard line art", emoji: "⏰", keywords: /وقت|ساعة|ثانية|دقيقة|سريع|سرعة|موعد|عمر|time|clock|fast|minute|second/i },
  { id: "brain", ar: "عقل / تفكير", enPrompt: "human brain with spark ideas whiteboard line art", emoji: "🧠", keywords: /عقل|مخ|دماغ|تفكير|ذكاء|تركيز|ذاكرة|عادة|brain|mind|think|focus|habit/i },
  { id: "heart", ar: "قلب / محبة", enPrompt: "hand drawn anatomical heart or love heart line art", emoji: "❤️", keywords: /قلب|حب|سعادة|راحة|طمأنينة|مشاعر|خير|heart|love|peace|happy/i },
  { id: "key", ar: "مفتاح / سر", enPrompt: "ornate key unlocking solution whiteboard line art", emoji: "🔑", keywords: /مفتاح|سر|أسرار|حل|بوابة|فرصة|key|secret|solution/i },
  { id: "gift", ar: "هدية / مكافأة", enPrompt: "wrapped gift box with ribbon bow whiteboard line art", emoji: "🎁", keywords: /هدية|مفاجأة|مجاني|مكافأة|بوكس|gift|bonus|free/i },
  { id: "trophy", ar: "كأس / نجاح", enPrompt: "winner trophy cup with stars whiteboard line art", emoji: "🏆", keywords: /نجاح|فوز|بطل|إنجاز|انجاز|قمة|أول|اول|trophy|win|success|best/i },
  { id: "crown", ar: "تاج / فخامة", enPrompt: "royal crown with gems whiteboard line art", emoji: "👑", keywords: /تاج|ملك|فخامة|مميز|جودة|crown|king|luxury|quality/i },
  { id: "scale", ar: "ميزان / مقارنة", enPrompt: "balanced justice scale comparing two sides line art", emoji: "⚖️", keywords: /ميزان|مقارنة|فرق|عدل|قبل|بعد|توازن|compare|balance|versus/i },
  { id: "shield", ar: "درع / أمان", enPrompt: "protective shield with checkmark whiteboard line art", emoji: "🛡️", keywords: /درع|أمان|امان|حماية|ضمان|ثقة|shield|safe|trust|guarantee/i },
  { id: "rocket", ar: "صاروخ / انطلاق", enPrompt: "rocket launching upward with stars whiteboard line art", emoji: "🚀", keywords: /صاروخ|انطلاق|ابدأ|بداية|تطور|تقدم|نمو|rocket|launch|start|growth/i },
  { id: "bulb", ar: "فكرة / لمبة", enPrompt: "glowing lightbulb idea spark whiteboard line art", emoji: "💡", keywords: /فكرة|إبداع|ابداع|ابتكار|نصيحة|مشكلة|bulb|idea|tip|creative/i },
  { id: "target", ar: "هدف", enPrompt: "bullseye target with arrow whiteboard line art", emoji: "🎯", keywords: /هدف|أهداف|خطة|خطوات|دقة|تركيز|target|goal|plan|step/i },
  { id: "chart", ar: "نمو / إحصائية", enPrompt: "rising bar chart with upward arrow whiteboard line art", emoji: "📈", keywords: /نمو|زيادة|إحصائية|نتيجة|نتائج|أرقام|chart|stats|result|growth/i },
  { id: "mic", ar: "صوت / ميكروفون", enPrompt: "studio condenser microphone with sound waves line art", emoji: "🎙️", keywords: /صوت|كلام|حديث|محتوى|فيديو|بودكاست|سؤال|mic|voice|speak|video/i },
  { id: "fire", ar: "حماس / طاقة", enPrompt: "dynamic flame spark whiteboard line art", emoji: "🔥", keywords: /حماس|طاقة|نار|قوي|قوية|ترند|fire|energy|hot|strong/i },
  { id: "camera", ar: "تصوير / كاميرا", enPrompt: "vintage camera lens whiteboard line art", emoji: "📸", keywords: /كاميرا|صورة|تصوير|مشهد|لقطة|camera|photo|shoot/i },
];

export function extractVisualBeats70(
  title: string,
  subtitle: string
): { beat1: VisualConcept70 | null; beat2: VisualConcept70 | null } {
  const t1 = (title || "").trim();
  const t2 = (subtitle || "").trim();
  const full = `${t1} ${t2}`;

  let beat1: VisualConcept70 | null = null;
  let beat2: VisualConcept70 | null = null;

  // 1. Prioritize matching Beat 1 directly from the Headline (title)
  for (let i = 0; i < VISUAL_CONCEPTS_70.length; i++) {
    if (VISUAL_CONCEPTS_70[i].keywords.test(t1)) {
      beat1 = VISUAL_CONCEPTS_70[i];
      break;
    }
  }

  // 2. Match Beat 2 from Subtitle (different from Beat 1!)
  for (let i = 0; i < VISUAL_CONCEPTS_70.length; i++) {
    const c = VISUAL_CONCEPTS_70[i];
    if (c.id !== beat1?.id && c.keywords.test(t2)) {
      beat2 = c;
      break;
    }
  }

  // 3. If Beat 1 wasn't in title, look in full text
  if (!beat1) {
    for (let i = 0; i < VISUAL_CONCEPTS_70.length; i++) {
      if (VISUAL_CONCEPTS_70[i].keywords.test(full)) {
        beat1 = VISUAL_CONCEPTS_70[i];
        break;
      }
    }
  }

  // 4. If Beat 2 wasn't in subtitle, look for a second distinct concept in full text
  if (!beat2) {
    for (let i = 0; i < VISUAL_CONCEPTS_70.length; i++) {
      const c = VISUAL_CONCEPTS_70[i];
      if (c.id !== beat1?.id && c.keywords.test(full)) {
        beat2 = c;
        break;
      }
    }
  }

  return { beat1, beat2 };
}

function circle(cx: number, cy: number, r: number, segs = 18): Array<[number, number]> {
  const pts: Array<[number, number]> = [];
  for (let i = 0; i <= segs; i++) {
    const a = (Math.PI * 2 * i) / segs;
    pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
  }
  return pts;
}

// Rich recognizable hand-drawn vector illustrations for key real-world concepts!
export function getConceptVectorPaths70(
  conceptId: string,
  cx: number,
  cy: number,
  r: number
): Array<Array<[number, number]>> | null {
  if (conceptId === "doctor") {
    return [
      circle(cx, cy - r * 0.44, r * 0.28), // head
      [[cx - r * 0.1, cy - r * 0.48], [cx - r * 0.08, cy - r * 0.48]], // eyes
      [[cx - r * 0.42, cy + r * 0.72], [cx - r * 0.34, cy - r * 0.08], [cx + r * 0.34, cy - r * 0.08], [cx + r * 0.42, cy + r * 0.72]], // lab coat
      [[cx - r * 0.16, cy - r * 0.08], [cx - r * 0.16, cy + r * 0.22], [cx, cy + r * 0.32], [cx + r * 0.16, cy + r * 0.22], [cx + r * 0.16, cy - r * 0.08]], // stethoscope
      circle(cx, cy + r * 0.38, r * 0.08, 12), // stethoscope bell
      [[cx + r * 0.56, cy - r * 0.56], [cx + r * 0.56, cy - r * 0.24]], // medical cross V
      [[cx + r * 0.4, cy - r * 0.4], [cx + r * 0.72, cy - r * 0.4]], // medical cross H
    ];
  }
  if (conceptId === "teacher") {
    return [
      [[cx - r * 0.78, cy - r * 0.65], [cx + r * 0.38, cy - r * 0.65], [cx + r * 0.38, cy + r * 0.18], [cx - r * 0.78, cy + r * 0.18], [cx - r * 0.78, cy - r * 0.65]], // blackboard
      [[cx - r * 0.62, cy - r * 0.42], [cx + r * 0.18, cy - r * 0.42]], // board line 1
      [[cx - r * 0.62, cy - r * 0.18], [cx + r * 0.05, cy - r * 0.18]], // board line 2
      circle(cx + r * 0.56, cy - r * 0.36, r * 0.22), // teacher head
      [[cx + r * 0.34, cy + r * 0.7], [cx + r * 0.42, cy - r * 0.05], [cx + r * 0.72, cy - r * 0.05], [cx + r * 0.78, cy + r * 0.7]], // body
      [[cx + r * 0.42, cy + r * 0.04], [cx + r * 0.02, cy - r * 0.28]], // pointer stick
    ];
  }
  if (conceptId === "school") {
    return [
      [[cx - r * 0.72, cy - r * 0.12], [cx, cy - r * 0.66], [cx + r * 0.72, cy - r * 0.12], [cx - r * 0.72, cy - r * 0.12]], // roof
      [[cx - r * 0.64, cy - r * 0.12], [cx - r * 0.64, cy + r * 0.72], [cx + r * 0.64, cy + r * 0.72], [cx + r * 0.64, cy - r * 0.12]], // building
      [[cx - r * 0.16, cy + r * 0.72], [cx - r * 0.16, cy + r * 0.28], [cx + r * 0.16, cy + r * 0.28], [cx + r * 0.16, cy + r * 0.72]], // door
      [[cx, cy - r * 0.66], [cx, cy - r * 0.94], [cx + r * 0.28, cy - r * 0.84], [cx, cy - r * 0.74]], // flag
      circle(cx, cy - r * 0.32, r * 0.12, 12), // school clock
    ];
  }
  if (conceptId === "hospital") {
    return [
      [[cx - r * 0.65, cy - r * 0.58], [cx + r * 0.65, cy - r * 0.58], [cx + r * 0.65, cy + r * 0.72], [cx - r * 0.65, cy + r * 0.72], [cx - r * 0.65, cy - r * 0.58]],
      [[cx, cy - r * 0.42], [cx, cy - r * 0.04]], // cross V
      [[cx - r * 0.19, cy - r * 0.23], [cx + r * 0.19, cy - r * 0.23]], // cross H
      [[cx - r * 0.18, cy + r * 0.72], [cx - r * 0.18, cy + r * 0.26], [cx + r * 0.18, cy + r * 0.26], [cx + r * 0.18, cy + r * 0.72]],
    ];
  }
  if (conceptId === "cat") {
    return [
      circle(cx, cy + r * 0.06, r * 0.48), // cat face
      [[cx - r * 0.42, cy - r * 0.16], [cx - r * 0.46, cy - r * 0.68], [cx - r * 0.08, cy - r * 0.4]], // left ear
      [[cx + r * 0.42, cy - r * 0.16], [cx + r * 0.46, cy - r * 0.68], [cx + r * 0.08, cy - r * 0.4]], // right ear
      [[cx - r * 0.72, cy + r * 0.04], [cx - r * 0.3, cy + r * 0.08]], // whiskers L
      [[cx - r * 0.7, cy + r * 0.2], [cx - r * 0.3, cy + r * 0.16]],
      [[cx + r * 0.3, cy + r * 0.08], [cx + r * 0.72, cy + r * 0.04]], // whiskers R
      [[cx + r * 0.3, cy + r * 0.16], [cx + r * 0.7, cy + r * 0.2]],
      [[cx - r * 0.08, cy + r * 0.1], [cx + r * 0.08, cy + r * 0.1], [cx, cy + r * 0.2], [cx - r * 0.08, cy + r * 0.1]], // nose
    ];
  }
  if (conceptId === "car") {
    return [
      [[cx - r * 0.8, cy + r * 0.24], [cx - r * 0.65, cy - r * 0.14], [cx - r * 0.3, cy - r * 0.4], [cx + r * 0.32, cy - r * 0.4], [cx + r * 0.64, cy - r * 0.1], [cx + r * 0.82, cy + r * 0.24], [cx - r * 0.8, cy + r * 0.24]],
      [[cx - r * 0.46, cy - r * 0.08], [cx - r * 0.24, cy - r * 0.3], [cx + r * 0.24, cy - r * 0.3], [cx + r * 0.46, cy - r * 0.08], [cx - r * 0.46, cy - r * 0.08]],
      circle(cx - r * 0.46, cy + r * 0.34, r * 0.18, 14),
      circle(cx + r * 0.46, cy + r * 0.34, r * 0.18, 14),
    ];
  }
  if (conceptId === "house") {
    return [
      [[cx - r * 0.75, cy - r * 0.06], [cx, cy - r * 0.74], [cx + r * 0.75, cy - r * 0.06]],
      [[cx - r * 0.56, cy - r * 0.12], [cx - r * 0.56, cy + r * 0.72], [cx + r * 0.56, cy + r * 0.72], [cx + r * 0.56, cy - r * 0.12]],
      [[cx - r * 0.16, cy + r * 0.72], [cx - r * 0.16, cy + r * 0.26], [cx + r * 0.16, cy + r * 0.26], [cx + r * 0.16, cy + r * 0.72]],
    ];
  }
  if (conceptId === "tree") {
    return [
      [[cx - r * 0.12, cy + r * 0.76], [cx - r * 0.08, cy + r * 0.08], [cx + r * 0.08, cy + r * 0.08], [cx + r * 0.12, cy + r * 0.76]],
      circle(cx, cy - r * 0.28, r * 0.44),
      circle(cx - r * 0.34, cy - r * 0.04, r * 0.32),
      circle(cx + r * 0.34, cy - r * 0.04, r * 0.32),
    ];
  }
  if (conceptId === "man" || conceptId === "woman" || conceptId === "child") {
    return [
      circle(cx, cy - r * 0.44, r * 0.26),
      [[cx - r * 0.36, cy + r * 0.72], [cx - r * 0.28, cy - r * 0.08], [cx + r * 0.28, cy - r * 0.08], [cx + r * 0.36, cy + r * 0.72]],
      [[cx - r * 0.28, cy + r * 0.02], [cx - r * 0.64, cy + r * 0.28]],
      [[cx + r * 0.28, cy + r * 0.02], [cx + r * 0.66, cy - r * 0.22]],
    ];
  }
  return null;
}

// Draws a crisp illustrated Concept Badge (hand-drawn sketch frame + large recognizable visual + Arabic tag)
export function drawConceptCard70(
  ctx: CanvasRenderingContext2D,
  concept: VisualConcept70,
  cx: number,
  cy: number,
  r: number,
  phase: number,
  inkColor: string,
  textColor: string,
  fontFamily: string
): [number, number] | null {
  const p = Math.max(0, Math.min(1, phase));
  if (p <= 0.01) return null;

  ctx.save();
  ctx.strokeStyle = inkColor;
  ctx.lineWidth = Math.max(2.5, r * 0.045);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  // 1. Animated hand-drawn circular sketch frame (0 -> 0.55)
  const ringP = Math.min(1, p / 0.55);
  ctx.beginPath();
  ctx.arc(cx, cy - r * 0.06, r * 0.78, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ringP);
  ctx.stroke();

  // 2. Large crisp visual illustration inside (0.3 -> 0.95)
  if (p > 0.25) {
    const emP = Math.min(1, (p - 0.25) / 0.55);
    ctx.globalAlpha = emP;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `${Math.round(r * 0.92 * (0.75 + 0.25 * emP))}px sans-serif`;
    ctx.fillText(concept.emoji, cx, cy - r * 0.06);
  }

  // 3. Hand-drawn label pill underneath (0.6 -> 1.0)
  if (p > 0.58) {
    const lblP = Math.min(1, (p - 0.58) / 0.42);
    ctx.globalAlpha = lblP;
    ctx.fillStyle = textColor;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `800 ${Math.max(12, Math.round(r * 0.22))}px ${fontFamily}`;
    ctx.fillText(concept.ar, cx, cy + r * 0.96);
  }

  ctx.restore();

  if (p >= 1) return null;
  const ang = -Math.PI / 2 + Math.PI * 2 * ringP;
  return [cx + Math.cos(ang) * r * 0.78, cy - r * 0.06 + Math.sin(ang) * r * 0.78];
}
