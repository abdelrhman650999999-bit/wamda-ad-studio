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
  isEn: boolean,
  brandSignature?: string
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
    brandSignature?.trim() || (isEn ? "WAMDA SINGULARITY • ZERO MUSIC" : "ومضة سينجولاريتي • 100% بدون موسيقى"),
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

export interface DirectorPublishPackV110 {
  titles: string[];
  description: string;
  hashtags: string[];
  pinnedComment: string;
}

export async function renderDirectorSceneWithAiArtV110(
  sc: DirectorSceneSpec,
  isEn: boolean,
  aiImageDataUrl?: string | null,
  brandSignature?: string,
  productPhotoDataUrl?: string | null
): Promise<string> {
  if (!aiImageDataUrl && !productPhotoDataUrl) {
    return renderDirectorSceneDataUrlV109(sc, isEn, brandSignature);
  }
  const cv = document.createElement("canvas");
  cv.width = 720;
  cv.height = 1280;
  const g = cv.getContext("2d");
  if (!g) return renderDirectorSceneDataUrlV109(sc, isEn, brandSignature);

  // Base Obsidian Luxury Gradient (fallback when no AI bg)
  const baseBg = g.createLinearGradient(0, 0, 720, 1280);
  baseBg.addColorStop(0, sc.c1);
  baseBg.addColorStop(0.55, sc.c2);
  baseBg.addColorStop(1, "#04060c");
  g.fillStyle = baseBg;
  g.fillRect(0, 0, 720, 1280);

  // Load AI artwork safely if provided
  if (aiImageDataUrl) {
    const bgImg = await new Promise<HTMLImageElement | null>((resolve) => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = aiImageDataUrl;
    });
    if (bgImg && bgImg.naturalWidth) {
      const scale = Math.max(720 / bgImg.naturalWidth, 1280 / bgImg.naturalHeight);
      const drawW = bgImg.naturalWidth * scale;
      const drawH = bgImg.naturalHeight * scale;
      g.drawImage(bgImg, (720 - drawW) / 2, (1280 - drawH) / 2, drawW, drawH);
    }
  }

  // 2. Luxury Editorial Dark Scrim Vignette so golden Arabic typography pops like Netflix/Apple
  const scrim = g.createLinearGradient(0, 0, 0, 1280);
  scrim.addColorStop(0, "rgba(4, 6, 12, 0.72)");
  scrim.addColorStop(0.32, "rgba(4, 6, 12, 0.34)");
  scrim.addColorStop(0.62, "rgba(4, 6, 12, 0.68)");
  scrim.addColorStop(1, "rgba(4, 6, 12, 0.92)");
  g.fillStyle = scrim;
  g.fillRect(0, 0, 720, 1280);

  // 3. Subtle golden studio glow
  const glow = g.createRadialGradient(360, 560, 40, 360, 560, 420);
  glow.addColorStop(0, sc.accent + "28");
  glow.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = glow;
  g.fillRect(0, 0, 720, 1280);

  // 4. Luxury outer editorial frame + golden corner brackets
  g.strokeStyle = sc.accent + "55";
  g.lineWidth = 2;
  g.strokeRect(36, 70, 648, 1140);

  g.strokeStyle = sc.accent;
  g.lineWidth = 4;
  const corner = 36;
  g.beginPath();
  g.moveTo(36, 70 + corner); g.lineTo(36, 70); g.lineTo(36 + corner, 70);
  g.moveTo(684 - corner, 70); g.lineTo(684, 70); g.lineTo(684, 70 + corner);
  g.moveTo(36, 1210 - corner); g.lineTo(36, 1210); g.lineTo(36 + corner, 1210);
  g.moveTo(684 - corner, 1210); g.lineTo(684, 1210); g.lineTo(684, 1210 - corner);
  g.stroke();

  // 5. Scene step progress bars
  const barGap = 12;
  const totalBarW = 460;
  const segW = (totalBarW - barGap * (sc.totalSteps - 1)) / sc.totalSteps;
  const startX = (720 - totalBarW) / 2;
  for (let i = 0; i < sc.totalSteps; i++) {
    g.fillStyle = i <= sc.stepIndex ? sc.accent : "rgba(255,255,255,0.22)";
    g.fillRect(startX + i * (segW + barGap), 116, segW, 6);
  }

  // 6. Glassmorphic Badge Pill
  g.fillStyle = "rgba(6, 9, 18, 0.72)";
  g.fillRect(150, 168, 420, 52);
  g.strokeStyle = sc.accent;
  g.lineWidth = 2;
  g.strokeRect(150, 168, 420, 52);

  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillStyle = sc.accent;
  g.font = "900 23px Cairo, Tajawal, sans-serif";
  g.fillText(`${sc.emblem} ${sc.badge}`, 360, 194);

  // 6b. WAMDA v112 REAL PRODUCT PHOTO LUXURY SHOWCASE CARD (if merchant uploaded their product!)
  if (productPhotoDataUrl) {
    const prodImg = await new Promise<HTMLImageElement | null>((resolve) => {
      const el = new Image();
      el.crossOrigin = "anonymous";
      el.onload = () => resolve(el);
      el.onerror = () => resolve(null);
      el.src = productPhotoDataUrl;
    });
    if (prodImg && prodImg.naturalWidth) {
      const boxW = 460;
      const boxH = 440;
      const bx = (720 - boxW) / 2;
      const by = 248;
      const r = 34;

      // Soft studio floor glow behind product card
      const pGlow = g.createRadialGradient(360, by + boxH / 2, 30, 360, by + boxH / 2, 290);
      pGlow.addColorStop(0, sc.accent + "55");
      pGlow.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = pGlow;
      g.fillRect(0, by - 60, 720, boxH + 120);

      g.save();
      g.shadowColor = "rgba(0,0,0,0.75)";
      g.shadowBlur = 34;
      g.shadowOffsetY = 16;
      g.beginPath();
      g.moveTo(bx + r, by);
      g.lineTo(bx + boxW - r, by);
      g.quadraticCurveTo(bx + boxW, by, bx + boxW, by + r);
      g.lineTo(bx + boxW, by + boxH - r);
      g.quadraticCurveTo(bx + boxW, by + boxH, bx + boxW - r, by + boxH);
      g.lineTo(bx + r, by + boxH);
      g.quadraticCurveTo(bx, by + boxH, bx, by + boxH - r);
      g.lineTo(bx, by + r);
      g.quadraticCurveTo(bx, by, bx + r, by);
      g.closePath();
      g.fillStyle = "#0b0e18";
      g.fill();
      g.restore();

      // Clip and draw product photo with per-scene cinematic zoom (Scene 2 = macro detail!)
      g.save();
      g.beginPath();
      g.moveTo(bx + r, by);
      g.lineTo(bx + boxW - r, by);
      g.quadraticCurveTo(bx + boxW, by, bx + boxW, by + r);
      g.lineTo(bx + boxW, by + boxH - r);
      g.quadraticCurveTo(bx + boxW, by + boxH, bx + boxW - r, by + boxH);
      g.lineTo(bx + r, by + boxH);
      g.quadraticCurveTo(bx, by + boxH, bx, by + boxH - r);
      g.lineTo(bx, by + r);
      g.quadraticCurveTo(bx, by, bx + r, by);
      g.closePath();
      g.clip();

      const zoomFactor = sc.stepIndex === 1 ? 1.24 : sc.stepIndex === 2 ? 1.12 : 1.03;
      const pScale = Math.max(boxW / prodImg.naturalWidth, boxH / prodImg.naturalHeight) * zoomFactor;
      const pw = prodImg.naturalWidth * pScale;
      const ph = prodImg.naturalHeight * pScale;
      g.drawImage(prodImg, bx + (boxW - pw) / 2, by + (boxH - ph) / 2, pw, ph);

      // Subtle glossy top specular reflection
      const sheen = g.createLinearGradient(bx, by, bx + boxW, by + boxH * 0.45);
      sheen.addColorStop(0, "rgba(255,255,255,0.16)");
      sheen.addColorStop(0.5, "rgba(255,255,255,0)");
      g.fillStyle = sheen;
      g.fillRect(bx, by, boxW, boxH);
      g.restore();

      // Luxury Gold Border around real product showcase
      g.strokeStyle = sc.accent;
      g.lineWidth = 3.5;
      g.beginPath();
      g.moveTo(bx + r, by);
      g.lineTo(bx + boxW - r, by);
      g.quadraticCurveTo(bx + boxW, by, bx + boxW, by + r);
      g.lineTo(bx + boxW, by + boxH - r);
      g.quadraticCurveTo(bx + boxW, by + boxH, bx + boxW - r, by + boxH);
      g.lineTo(bx + r, by + boxH);
      g.quadraticCurveTo(bx, by + boxH, bx, by + boxH - r);
      g.lineTo(bx, by + r);
      g.quadraticCurveTo(bx, by, bx + r, by);
      g.closePath();
      g.stroke();
    }
  }

  // 7. Bottom-Center Cinematic Typography Card (keeps center AI art unobstructed!)
  g.save();
  g.shadowColor = "rgba(0,0,0,0.85)";
  g.shadowBlur = 22;
  g.shadowOffsetY = 6;
  g.fillStyle = "#ffffff";
  g.font = "900 48px Cairo, Tajawal, sans-serif";
  const headLines = wrapCanvasText(g, sc.headline, 580, 3);
  let y = 760;
  for (const line of headLines) {
    g.fillText(line, 360, y);
    y += 68;
  }
  g.restore();

  // Golden divider
  g.fillStyle = sc.accent;
  g.fillRect(290, y + 6, 140, 4);

  // Subline
  g.save();
  g.shadowColor = "rgba(0,0,0,0.85)";
  g.shadowBlur = 14;
  g.fillStyle = "rgba(241,245,249,0.95)";
  g.font = "700 28px Cairo, Tajawal, sans-serif";
  const subLines = wrapCanvasText(g, sc.subline, 560, 3);
  let sy = y + 58;
  for (const line of subLines) {
    g.fillText(line, 360, sy);
    sy += 44;
  }
  g.restore();

  // Bottom signature pill
  g.fillStyle = "rgba(5, 8, 16, 0.78)";
  g.fillRect(175, 1122, 370, 44);
  g.strokeStyle = sc.accent + "66";
  g.lineWidth = 1.2;
  g.strokeRect(175, 1122, 370, 44);
  g.fillStyle = "rgba(255,255,255,0.86)";
  g.font = "700 17px Cairo, Tajawal, sans-serif";
  g.fillText(
    brandSignature?.trim() || (isEn ? "WAMDA SINGULARITY • ZERO MUSIC" : "ومضة سينجولاريتي • 100% بدون موسيقى"),
    360,
    1144
  );

  return cv.toDataURL("image/jpeg", 0.92);
}

export async function renderViralCover1080x1920V111(params: {
  title: string;
  subtitle: string;
  bgDataUrl?: string | null;
  accent?: string;
  brandSignature?: string;
  isEn: boolean;
}): Promise<string> {
  const {
    title,
    subtitle,
    bgDataUrl,
    accent = "#f5c542",
    brandSignature,
    isEn,
  } = params;
  const cv = document.createElement("canvas");
  cv.width = 1080;
  cv.height = 1920;
  const g = cv.getContext("2d");
  if (!g) return "";

  // Base luxury obsidian gradient
  const bg = g.createLinearGradient(0, 0, 1080, 1920);
  bg.addColorStop(0, "#060811");
  bg.addColorStop(0.5, "#151126");
  bg.addColorStop(1, "#03050a");
  g.fillStyle = bg;
  g.fillRect(0, 0, 1080, 1920);

  if (bgDataUrl) {
    const img = await new Promise<HTMLImageElement | null>((resolve) => {
      const el = new Image();
      el.crossOrigin = "anonymous";
      el.onload = () => resolve(el);
      el.onerror = () => resolve(null);
      el.src = bgDataUrl;
    });
    if (img && img.naturalWidth) {
      const sc = Math.max(1080 / img.naturalWidth, 1920 / img.naturalHeight);
      const dw = img.naturalWidth * sc;
      const dh = img.naturalHeight * sc;
      g.drawImage(img, (1080 - dw) / 2, (1920 - dh) / 2, dw, dh);
    }
  }

  // Deep luxury editorial vignette
  const scrim = g.createLinearGradient(0, 0, 0, 1920);
  scrim.addColorStop(0, "rgba(4,6,12,0.78)");
  scrim.addColorStop(0.45, "rgba(4,6,12,0.42)");
  scrim.addColorStop(1, "rgba(4,6,12,0.92)");
  g.fillStyle = scrim;
  g.fillRect(0, 0, 1080, 1920);

  // Double gold frame
  g.strokeStyle = accent + "66";
  g.lineWidth = 3;
  g.strokeRect(52, 86, 976, 1748);
  g.strokeStyle = accent;
  g.lineWidth = 6;
  const c = 56;
  g.beginPath();
  g.moveTo(52, 86 + c); g.lineTo(52, 86); g.lineTo(52 + c, 86);
  g.moveTo(1028 - c, 86); g.lineTo(1028, 86); g.lineTo(1028, 86 + c);
  g.moveTo(52, 1834 - c); g.lineTo(52, 1834); g.lineTo(52 + c, 1834);
  g.moveTo(1028 - c, 1834); g.lineTo(1028, 1834); g.lineTo(1028, 1834 - c);
  g.stroke();

  // Top Hook Pill
  g.fillStyle = accent;
  g.fillRect(270, 210, 540, 74);
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillStyle = "#090b12";
  g.font = "900 34px Cairo, Tajawal, sans-serif";
  g.fillText(isEn ? "▶ WATCH THIS NOW" : "▶ شاهد التفاصيل الآن", 540, 247);

  // Center Massive Title (safe for 1:1 Instagram profile grid crop!)
  g.save();
  g.shadowColor = "rgba(0,0,0,0.9)";
  g.shadowBlur = 32;
  g.shadowOffsetY = 10;
  g.fillStyle = "#ffffff";
  g.font = "900 82px Cairo, Tajawal, sans-serif";
  const lines = wrapCanvasText(g, title.trim() || (isEn ? "WAMDA CINEMA" : "ومضة سينما PRO"), 880, 3);
  let y = 780;
  for (const ln of lines) {
    g.fillText(ln, 540, y);
    y += 110;
  }
  g.restore();

  // Gold divider
  g.fillStyle = accent;
  g.fillRect(390, y + 18, 300, 7);

  // Subtitle
  g.fillStyle = "rgba(241,245,249,0.95)";
  g.font = "700 42px Cairo, Tajawal, sans-serif";
  const slines = wrapCanvasText(g, subtitle.trim(), 840, 2);
  let sy = y + 96;
  for (const ln of slines) {
    g.fillText(ln, 540, sy);
    sy += 64;
  }

  // Brand Signature Footer
  g.fillStyle = "rgba(5,8,16,0.82)";
  g.fillRect(240, 1690, 600, 68);
  g.strokeStyle = accent + "88";
  g.lineWidth = 2;
  g.strokeRect(240, 1690, 600, 68);
  g.fillStyle = accent;
  g.font = "900 28px Cairo, Tajawal, sans-serif";
  g.fillText(
    brandSignature?.trim() || (isEn ? "WAMDA STUDIO PRO" : "ومضة ستوديو PRO"),
    540,
    1724
  );

  return cv.toDataURL("image/png");
}

export function drawGoldWaveformV112(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  t: number
): void {
  const barCount = 24;
  const totalW = Math.min(W * 0.62, 420);
  const gap = totalW / barCount;
  const barW = Math.max(3, gap * 0.46);
  const startX = (W - totalW) / 2;
  const baseY = H - Math.round(H * 0.085);
  const maxBarH = Math.round(Math.min(W, H) * 0.055);

  ctx.save();
  for (let i = 0; i < barCount; i++) {
    const centerDist = Math.abs(i - (barCount - 1) / 2) / ((barCount - 1) / 2);
    const envelope = Math.max(0.22, 1 - centerDist * 0.78);
    const wave =
      0.5 +
      0.32 * Math.sin(t * 7.4 + i * 0.65) +
      0.18 * Math.cos(t * 11.2 - i * 0.9);
    const h = Math.max(5, maxBarH * envelope * wave);
    const x = startX + i * gap;
    const grad = ctx.createLinearGradient(x, baseY - h / 2, x, baseY + h / 2);
    grad.addColorStop(0, "rgba(254, 240, 138, 0.95)");
    grad.addColorStop(0.5, "rgba(245, 197, 66, 0.95)");
    grad.addColorStop(1, "rgba(180, 118, 12, 0.85)");
    ctx.fillStyle = grad;
    ctx.fillRect(x, baseY - h / 2, barW, h);
  }
  ctx.restore();
}

export const VIRAL_TEMPLATES_V112: Array<{
  id: string;
  vibe: DirectorVibeKey;
  labelAr: string;
  labelEn: string;
  promptAr: string;
  promptEn: string;
}> = [
  {
    id: "perfume",
    vibe: "luxury",
    labelAr: "💎 إعلان منتج فاخر",
    labelEn: "💎 Luxury Product",
    promptAr: "عطر عود ملكي فاخر بخصم 40% والتوصيل مجاني لفترة محدودة",
    promptEn: "Royal Oud Luxury Perfume 40% Off with Free Express Delivery",
  },
  {
    id: "dawah",
    vibe: "dawah",
    labelAr: "🕌 تدبّر قرآني",
    labelEn: "🕌 Islamic Reflection",
    promptAr: "وقفة تدبر مع آية إن مع العسر يسراً واطمئنان القلب بالله",
    promptEn: "Peaceful reflection on ease after hardship and trusting Allah",
  },
  {
    id: "edu",
    vibe: "edu",
    labelAr: "🎓 درس 30 ثانية",
    labelEn: "🎓 30s Micro-Lesson",
    promptAr: "أسرع طريقة لإتقان النطق الأمريكي في 10 دقائق يومياً",
    promptEn: "Fastest way to master American English pronunciation in 10 min/day",
  },
  {
    id: "cafe",
    vibe: "luxury",
    labelAr: "☕ افتتاح كافيه",
    labelEn: "☕ Specialty Cafe",
    promptAr: "افتتاح كافيه قهوة مختصة فاخرة — مشروبك الثاني مجاناً اليوم",
    promptEn: "Grand opening specialty coffee lounge — buy one get one free today",
  },
  {
    id: "app",
    vibe: "viral",
    labelAr: "📱 مراجعة تطبيق",
    labelEn: "📱 App / Course",
    promptAr: "أداة ذكاء اصطناعي بتصنع فيديوهات ومونتاج سينمائي في 5 ثواني",
    promptEn: "AI tool that builds full cinema reels and voiceovers in 5 seconds",
  },
  {
    id: "estate",
    vibe: "luxury",
    labelAr: "🏡 عرض عقار",
    labelEn: "🏡 Real Estate",
    promptAr: "شقة فاخرة بالتجمع الخامس استلام فوري بمقدم 10% وتقسيط 8 سنوات",
    promptEn: "Luxury apartment ready to move in with 10% down payment",
  },
];
