// Wamda Studio v109 — Omnipotent Instant Director Engine (Zero-Music, 9:16 Luxury Procedural Reel Builder)
import type { MontageLutKeyV69 } from "./montageMasterV69";
import type { CameraMotionKey, CaptionAnimKey } from "./montageProFxV64";

export type DirectorVibeKey = "luxury" | "dawah" | "edu" | "viral";

export interface DirectorSceneSpec {
  id: string;
  stepIndex: number;
  totalSteps: number;
  badge: string;
  headline: string;
  subline: string;
  captionText: string;
  captionStyle: "hormozi" | "gold" | "neon" | "lowerThird" | "glass" | "fire";
  captionAnim: CaptionAnimKey;
  c1: string;
  c2: string;
  accent: string;
  emblem: string;
  cam: CameraMotionKey;
  trans: "cut" | "whip" | "zoom" | "zoomOut" | "flash" | "lightLeak" | "shutter" | "dissolve";
  durationSec: number;
}

export interface DirectorBlueprintV109 {
  vibe: DirectorVibeKey;
  lut: MontageLutKeyV69;
  voiceoverScript: string;
  scenes: DirectorSceneSpec[];
}

const VIBE_PALETTES: Record<
  DirectorVibeKey,
  {
    lut: MontageLutKeyV69;
    c1: string;
    c2: string;
    accent: string;
    emblem: string;
    captionStyle: "gold" | "glass" | "lowerThird" | "hormozi";
  }
> = {
  luxury: {
    lut: "warmGolden",
    c1: "#070912",
    c2: "#171422",
    accent: "#f5c542",
    emblem: "💎",
    captionStyle: "gold",
  },
  dawah: {
    lut: "emeraldQuran",
    c1: "#051411",
    c2: "#0d2b22",
    accent: "#34d399",
    emblem: "🕌",
    captionStyle: "glass",
  },
  edu: {
    lut: "tealOrange",
    c1: "#07101f",
    c2: "#10233d",
    accent: "#38bdf8",
    emblem: "🎓",
    captionStyle: "lowerThird",
  },
  viral: {
    lut: "viralCrisp",
    c1: "#140710",
    c2: "#26101c",
    accent: "#fbbf24",
    emblem: "🔥",
    captionStyle: "hormozi",
  },
};

export function buildDirectorScenesV109(
  rawTopic: string,
  vibe: DirectorVibeKey,
  isEn: boolean
): DirectorBlueprintV109 {
  const cleanTopic =
    rawTopic.trim() ||
    (isEn ? "Luxury Royal Oud Perfume 40% Off" : "عطر عود ملكي فاخر بخصم 40%");
  const shortTitle = cleanTopic.length > 42 ? cleanTopic.slice(0, 40) + "…" : cleanTopic;
  const pal = VIBE_PALETTES[vibe];
  const now = Date.now();

  const templates: Record<
    DirectorVibeKey,
    Array<{
      badgeAr: string;
      badgeEn: string;
      headAr: string;
      headEn: string;
      subAr: string;
      subEn: string;
      capAr: string;
      capEn: string;
      cam: CameraMotionKey;
      trans: DirectorSceneSpec["trans"];
      anim: CaptionAnimKey;
    }>
  > = {
    luxury: [
      {
        badgeAr: "01 • خطف الانتباه",
        badgeEn: "01 • ROYAL HOOK",
        headAr: shortTitle,
        headEn: shortTitle,
        subAr: "فخامة استثنائية بتفاصيل تصنع الفرق من أول ثانية",
        subEn: "Exceptional luxury crafted to stand out from second one",
        capAr: `💎 ${shortTitle}`,
        capEn: `💎 ${shortTitle}`,
        cam: "zoomIn",
        trans: "whip",
        anim: "bouncePop",
      },
      {
        badgeAr: "02 • سر التميز",
        badgeEn: "02 • THE CRAFT",
        headAr: "جودة تفرض حضورها بلا منافس",
        headEn: "Unmatched Quality & Presence",
        subAr: "اختيار النخبة لمن يبحث عن التميز الحقيقي والثبات الطويل",
        subEn: "Built for those who demand authentic excellence",
        capAr: "✨ جودة استثنائية تفرض حضورها",
        capEn: "✨ Craftsmanship that speaks for itself",
        cam: "panRight",
        trans: "lightLeak",
        anim: "karaoke",
      },
      {
        badgeAr: "03 • العرض الذهبي",
        badgeEn: "03 • EXCLUSIVE OFFER",
        headAr: "لفترة محدودة فقط — لا تفوّت الفرصة",
        headEn: "Limited Edition — Don't Miss Out",
        subAr: "تجهيز فوري وتغليف فاخر يصلك حتى باب البيت",
        subEn: "Express delivery with signature luxury packaging",
        capAr: "⚡ عرض حصري لفترة محدودة",
        capEn: "⚡ Exclusive offer for a limited time",
        cam: "kenBurnsPro",
        trans: "dissolve",
        anim: "glowWave",
      },
      {
        badgeAr: "04 • اطلب الآن",
        badgeEn: "04 • ORDER NOW",
        headAr: "احجز نسختك الآن بضغطة واحدة",
        headEn: "Reserve Yours Today",
        subAr: "تواصل معنا مباشرة في الرسائل أو الواتساب الآن",
        subEn: "Message us directly on WhatsApp or DM today",
        capAr: "👇 تواصل معنا واحجز الآن",
        capEn: "👇 DM or WhatsApp us now",
        cam: "zoomOut",
        trans: "cut",
        anim: "slideUp",
      },
    ],
    dawah: [
      {
        badgeAr: "01 • تأمل واطمئنان",
        badgeEn: "01 • REFLECTION",
        headAr: shortTitle,
        headEn: shortTitle,
        subAr: "وقفة هادئة تملأ القلب سكينة ويقيناً بالله",
        subEn: "A calm moment that fills the heart with peace",
        capAr: `🕌 ${shortTitle}`,
        capEn: `🕌 ${shortTitle}`,
        cam: "kenBurnsPro",
        trans: "dissolve",
        anim: "glowWave",
      },
      {
        badgeAr: "02 • رسالة للقلب",
        badgeEn: "02 • PEACE WITHIN",
        headAr: "ما عند الله خيرٌ وأبقى",
        headEn: "What is with Allah is Better & Lasting",
        subAr: "كل ضيق بعده فرج، وكل صبر جزاؤه عظيم",
        subEn: "Every hardship is followed by ease and reward",
        capAr: "🌿 كل ضيق بعده فرج قريب",
        capEn: "🌿 After every hardship comes ease",
        cam: "zoomIn",
        trans: "lightLeak",
        anim: "karaoke",
      },
      {
        badgeAr: "03 • ذكر وطمأنينة",
        badgeEn: "03 • REMEMBRANCE",
        headAr: "ألا بذكر الله تطمئن القلوب",
        headEn: "In the Remembrance of Allah Hearts Find Rest",
        subAr: "اجعل لسانك رطباً بذكر الله في كل وقت",
        subEn: "Keep your heart anchored in gratitude and dhikr",
        capAr: "✨ ألا بذكر الله تطمئن القلوب",
        capEn: "✨ Hearts find peace in remembrance",
        cam: "panRight",
        trans: "dissolve",
        anim: "glowWave",
      },
      {
        badgeAr: "04 • انشر الخير",
        badgeEn: "04 • SHARE THE GOOD",
        headAr: "شاركها لعلها تكون صدقة جارية",
        headEn: "Share as an Ongoing Charity",
        subAr: "الدال على الخير كفاعله — احفظها وأرسلها لمن تحب",
        subEn: "Save and send this reminder to someone you care about",
        capAr: "🤍 شارك الخير ولك الأجر",
        capEn: "🤍 Share this reminder today",
        cam: "zoomOut",
        trans: "cut",
        anim: "slideUp",
      },
    ],
    edu: [
      {
        badgeAr: "01 • المعلومة الذهبية",
        badgeEn: "01 • KEY CONCEPT",
        headAr: shortTitle,
        headEn: shortTitle,
        subAr: "افهمها صح في أقل من 30 ثانية بدون تعقيد",
        subEn: "Master this concept in under 30 seconds",
        capAr: `🎓 ${shortTitle}`,
        capEn: `🎓 ${shortTitle}`,
        cam: "zoomIn",
        trans: "whip",
        anim: "bouncePop",
      },
      {
        badgeAr: "02 • القاعدة ببساطة",
        badgeEn: "02 • SIMPLE RULE",
        headAr: "الفكرة الأساسية في خطوة واحدة",
        headEn: "The Core Rule Made Simple",
        subAr: "ركّز على التطبيق العملي بدل الحفظ العشوائي",
        subEn: "Focus on real-world application instead of rote memory",
        capAr: "💡 الفهم العملي أسرع من الحفظ",
        capEn: "💡 Practical clarity beats memorization",
        cam: "panRight",
        trans: "zoom",
        anim: "karaoke",
      },
      {
        badgeAr: "03 • خطأ شائع انتبه له",
        badgeEn: "03 • AVOID THIS MISTAKE",
        headAr: "الفرق اللي بيخليك تتقنها من أول مرة",
        headEn: "The Detail That Makes It Click",
        subAr: "طبّق مثال واحد يومياً وهتلاقي مستواك اتغير تماماً",
        subEn: "Practice one example daily and watch your fluency jump",
        capAr: "⚡ طبّق مثال واحد كل يوم",
        capEn: "⚡ One daily example changes everything",
        cam: "kenBurnsPro",
        trans: "dissolve",
        anim: "slideUp",
      },
      {
        badgeAr: "04 • احفظ الدرس",
        badgeEn: "04 • SAVE THIS LESSON",
        headAr: "احفظ الفيديو وراجعها قبل الامتحان",
        headEn: "Save This Lesson for Quick Review",
        subAr: "تابعنا لدروس أكثر كل يوم بأسلوب مبسط وواضح",
        subEn: "Follow for daily bite-sized lessons",
        capAr: "📌 احفظ الدرس وتابعنا للمزيد",
        capEn: "📌 Save & follow for daily lessons",
        cam: "zoomOut",
        trans: "cut",
        anim: "bouncePop",
      },
    ],
    viral: [
      {
        badgeAr: "01 • توقّف ثانية!",
        badgeEn: "01 • STOP SCROLLING",
        headAr: shortTitle,
        headEn: shortTitle,
        subAr: "السر اللي 99% من الناس مش واخدين بالهم منه",
        subEn: "The detail 99% of people completely overlook",
        capAr: `🔥 ${shortTitle}`,
        capEn: `🔥 ${shortTitle}`,
        cam: "zoomPunch",
        trans: "whip",
        anim: "zoomBurst",
      },
      {
        badgeAr: "02 • الحقيقة الصادمة",
        badgeEn: "02 • THE TRUTH",
        headAr: "ليه أغلب الناس بتضيع وقتها؟",
        headEn: "Why Most People Waste Hours",
        subAr: "لأنهم بيشتغلوا بالطريقة القديمة بدل الذكية",
        subEn: "Because they use the slow way instead of the smart way",
        capAr: "⚡ الطريقة الذكية بتوفر 10 أضعاف الوقت",
        capEn: "⚡ Work 10x smarter, not harder",
        cam: "panRight",
        trans: "flash",
        anim: "karaoke",
      },
      {
        badgeAr: "03 • الحل السريع",
        badgeEn: "03 • THE FIX",
        headAr: "خطوة واحدة بتضاعف النتيجة فوراً",
        headEn: "One Switch Multiplies Results",
        subAr: "جرّبها النهارده وهتشوف الفرق بعينك في نفس اليوم",
        subEn: "Try it today and see the difference immediately",
        capAr: "🚀 خطوة واحدة = فرق فوري",
        capEn: "🚀 One step = instant upgrade",
        cam: "zoomIn",
        trans: "lightLeak",
        anim: "bouncePop",
      },
      {
        badgeAr: "04 • الخطوة الجاية",
        badgeEn: "04 • TAKE ACTION",
        headAr: "احفظ الريلز ده قبل ما يضيع منك",
        headEn: "Save This Before You Lose It",
        subAr: "اكتب رأيك في التعليقات وابعته لصاحبك دلوقتي",
        subEn: "Drop a comment and send this to a friend now",
        capAr: "👇 احفظه وابعته لصاحبك الآن",
        capEn: "👇 Save & share with a friend",
        cam: "zoomOut",
        trans: "cut",
        anim: "slideUp",
      },
    ],
  };

  const rows = templates[vibe];
  const scenes: DirectorSceneSpec[] = rows.map((row, idx) => ({
    id: `dir_v109_${now}_${idx}`,
    stepIndex: idx,
    totalSteps: rows.length,
    badge: isEn ? row.badgeEn : row.badgeAr,
    headline: isEn ? row.headEn : row.headAr,
    subline: isEn ? row.subEn : row.subAr,
    captionText: isEn ? row.capEn : row.capAr,
    captionStyle: pal.captionStyle,
    captionAnim: row.anim,
    c1: pal.c1,
    c2: pal.c2,
    accent: pal.accent,
    emblem: pal.emblem,
    cam: row.cam,
    trans: row.trans,
    durationSec: 3.1,
  }));

  const voiceoverScript = scenes
    .map((s) => `${s.headline}. ${s.subline}`)
    .join(" . ");

  return {
    vibe,
    lut: pal.lut,
    voiceoverScript,
    scenes,
  };
}

function wrapCanvasText(
  g: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let current = "";
  for (const w of words) {
    const test = current ? `${current} ${w}` : w;
    if (g.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = w;
      if (lines.length >= maxLines) break;
    } else {
      current = test;
    }
  }
  if (current && lines.length < maxLines) lines.push(current);
  return lines;
}

export function renderDirectorSceneDataUrlV109(
  sc: DirectorSceneSpec,
  isEn: boolean
): string {
  const cv = document.createElement("canvas");
  cv.width = 720;
  cv.height = 1280;
  const g = cv.getContext("2d");
  if (!g) return "";

  // 1. Deep Obsidian/Niche vertical gradient
  const bg = g.createLinearGradient(0, 0, 720, 1280);
  bg.addColorStop(0, sc.c1);
  bg.addColorStop(0.55, sc.c2);
  bg.addColorStop(1, "#04060c");
  g.fillStyle = bg;
  g.fillRect(0, 0, 720, 1280);

  // 2. Volumetric studio radial glow
  const orbTop = g.createRadialGradient(360, 340, 20, 360, 340, 440);
  orbTop.addColorStop(0, sc.accent + "3d");
  orbTop.addColorStop(0.5, sc.accent + "12");
  orbTop.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = orbTop;
  g.fillRect(0, 0, 720, 1280);

  const orbBot = g.createRadialGradient(580, 1020, 10, 580, 1020, 320);
  orbBot.addColorStop(0, sc.accent + "26");
  orbBot.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = orbBot;
  g.fillRect(0, 0, 720, 1280);

  // 3. Subtle diagonal specular light sweep
  g.save();
  g.translate(360, 640);
  g.rotate(-0.35);
  const beam = g.createLinearGradient(-400, 0, 400, 0);
  beam.addColorStop(0, "rgba(255,255,255,0)");
  beam.addColorStop(0.5, "rgba(255,255,255,0.045)");
  beam.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = beam;
  g.fillRect(-450, -90, 900, 180);
  g.restore();

  // 4. Luxury outer editorial frame + golden corner brackets
  g.strokeStyle = sc.accent + "42";
  g.lineWidth = 2;
  g.strokeRect(38, 72, 644, 1136);

  g.strokeStyle = sc.accent;
  g.lineWidth = 4;
  const corner = 34;
  // Top-left
  g.beginPath();
  g.moveTo(38, 72 + corner);
  g.lineTo(38, 72);
  g.lineTo(38 + corner, 72);
  // Top-right
  g.moveTo(682 - corner, 72);
  g.lineTo(682, 72);
  g.lineTo(682, 72 + corner);
  // Bottom-left
  g.moveTo(38, 1208 - corner);
  g.lineTo(38, 1208);
  g.lineTo(38 + corner, 1208);
  // Bottom-right
  g.moveTo(682 - corner, 1208);
  g.lineTo(682, 1208);
  g.lineTo(682, 1208 - corner);
  g.stroke();

  // 5. Scene step progress bars at top
  const barGap = 12;
  const totalBarW = 460;
  const segW = (totalBarW - barGap * (sc.totalSteps - 1)) / sc.totalSteps;
  const startX = (720 - totalBarW) / 2;
  for (let i = 0; i < sc.totalSteps; i++) {
    g.fillStyle = i <= sc.stepIndex ? sc.accent : "rgba(255,255,255,0.16)";
    g.fillRect(startX + i * (segW + barGap), 118, segW, 6);
  }

  // 6. Glowing Emblem Medallion
  g.beginPath();
  g.arc(360, 255, 62, 0, Math.PI * 2);
  g.fillStyle = sc.accent + "22";
  g.fill();
  g.lineWidth = 2.5;
  g.strokeStyle = sc.accent + "99";
  g.stroke();

  g.textAlign = "center";
  g.textBaseline = "middle";
  g.font = "54px sans-serif";
  g.fillText(sc.emblem, 360, 258);

  // 7. Badge Pill
  g.fillStyle = sc.accent + "24";
  g.fillRect(160, 355, 400, 52);
  g.strokeStyle = sc.accent + "cc";
  g.lineWidth = 1.8;
  g.strokeRect(160, 355, 400, 52);

  g.fillStyle = sc.accent;
  g.font = "900 23px Cairo, Tajawal, sans-serif";
  g.fillText(sc.badge, 360, 381);

  // 8. Wrapped Main Headline with Studio Soft Shadow
  g.save();
  g.shadowColor = "rgba(0,0,0,0.65)";
  g.shadowBlur = 18;
  g.shadowOffsetY = 6;
  g.fillStyle = "#ffffff";
  g.font = "900 50px Cairo, Tajawal, sans-serif";
  const headLines = wrapCanvasText(g, sc.headline, 580, 3);
  let y = 490;
  for (const line of headLines) {
    g.fillText(line, 360, y);
    y += 72;
  }
  g.restore();

  // Golden divider accent
  const divW = 140;
  g.fillStyle = sc.accent;
  g.fillRect(360 - divW / 2, y + 8, divW, 4);

  // 9. Wrapped Subline
  g.fillStyle = "rgba(226,232,240,0.92)";
  g.font = "700 29px Cairo, Tajawal, sans-serif";
  const subLines = wrapCanvasText(g, sc.subline, 560, 3);
  let sy = y + 66;
  for (const line of subLines) {
    g.fillText(line, 360, sy);
    sy += 46;
  }

  // 10. Bottom signature badge
  g.fillStyle = "rgba(255,255,255,0.06)";
  g.fillRect(185, 1118, 350, 46);
  g.strokeStyle = "rgba(255,255,255,0.16)";
  g.lineWidth = 1;
  g.strokeRect(185, 1118, 350, 46);
  g.fillStyle = "rgba(255,255,255,0.75)";
  g.font = "700 18px Cairo, Tajawal, sans-serif";
  g.fillText(
    isEn ? "WAMDA DIRECTOR PRO • ZERO MUSIC" : "ومضة المخرج الملكي • 100% بدون موسيقى",
    360,
    1141
  );

  return cv.toDataURL("image/jpeg", 0.92);
}

export function computeViralScoreV109(params: {
  clipsCount: number;
  captionsCount: number;
  lut: string;
  ratio: string;
  showRetentionBar: boolean;
  hasVoiceoverOrAudio: boolean;
  zeroMusicSafe: boolean;
  isEn: boolean;
}): { score: number; checks: Array<{ label: string; ok: boolean; pts: number }> } {
  const {
    clipsCount,
    captionsCount,
    lut,
    ratio,
    showRetentionBar,
    hasVoiceoverOrAudio,
    zeroMusicSafe,
    isEn,
  } = params;
  const checks = [
    {
      label: isEn ? "Multi-scene visual flow" : "مشاهد متعددة مترابطة",
      ok: clipsCount >= 2,
      pts: 25,
    },
    {
      label: isEn ? "Synced viral captions" : "كابشن متزامن جاذب",
      ok: captionsCount >= 1,
      pts: 20,
    },
    {
      label: isEn ? "Cinema LUT color grade" : "ألوان سينمائية فاخرة",
      ok: lut !== "natural",
      pts: 15,
    },
    {
      label: isEn ? "9:16 Reels + retention bar" : "مقاس ريلز 9:16 + شريط الاحتفاظ",
      ok: ratio === "9:16" && showRetentionBar,
      pts: 15,
    },
    {
      label: isEn ? "Clean human voice / audio" : "صوت بشري نقي / صوت أصلي",
      ok: hasVoiceoverOrAudio,
      pts: 15,
    },
    {
      label: isEn ? "Zero Music & Android MP4" : "بدون موسيقى + MP4 للأندرويد",
      ok: zeroMusicSafe,
      pts: 10,
    },
  ];
  const score = checks.reduce((acc, c) => acc + (c.ok ? c.pts : 0), 0);
  return { score, checks };
}
