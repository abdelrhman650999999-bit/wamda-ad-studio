"use client";
import { replaceTrackedBlobUrl } from "../lib/safeBlobUrl";
import React, { useState, useRef, useEffect } from "react";
import { LongFormProBar30 } from "./YouTubeGrowthPro30";

type LongThemeKey = "cinemaDoc" | "youtubePro" | "goldHistory" | "techFuture" | "cleanCourse";
type LongStyleKey = "documentary" | "youtube_edu" | "storytelling" | "business" | "faceless_top";
type LongRatioKey = "16:9" | "9:16";

type LongChapter = {
  id: string;
  chapterNum: number;
  chapterTitle: string;
  icon: string;
  statHighlight: string;
  statLabel: string;
  keyPoints: string[];
  narration: string;
  durationSec: number;
  bgImageUrl?: string;
};

type LongTheme = {
  ar: string;
  en: string;
  badge: string;
  bg1: string;
  bg2: string;
  accent: string;
  accent2: string;
  text: string;
  sub: string;
  cardBg: string;
  isLight?: boolean;
};

const LONG_THEMES: Record<LongThemeKey, LongTheme> = {
  cinemaDoc: {
    ar: "وثائقي سينمائي",
    en: "Cinema Doc",
    badge: "🎬",
    bg1: "#07070c",
    bg2: "#161224",
    accent: "#e11d48",
    accent2: "#f59e0b",
    text: "#ffffff",
    sub: "rgba(226,232,240,0.84)",
    cardBg: "rgba(15,15,25,0.72)",
  },
  youtubePro: {
    ar: "يوتيوب احترافي",
    en: "YouTube Pro",
    badge: "📺",
    bg1: "#060b1c",
    bg2: "#111f42",
    accent: "#3b82f6",
    accent2: "#22d3ee",
    text: "#ffffff",
    sub: "rgba(224,242,254,0.85)",
    cardBg: "rgba(15,23,42,0.74)",
  },
  goldHistory: {
    ar: "تاريخي ملكي ذهبي",
    en: "Royal Gold Story",
    badge: "👑",
    bg1: "#0b0804",
    bg2: "#211608",
    accent: "#f5c542",
    accent2: "#d97706",
    text: "#fffbeb",
    sub: "rgba(254,243,199,0.84)",
    cardBg: "rgba(28,19,8,0.76)",
  },
  techFuture: {
    ar: "تقني مستقبلي",
    en: "Tech Future",
    badge: "⚡",
    bg1: "#030712",
    bg2: "#0e172a",
    accent: "#00f5d4",
    accent2: "#8b5cf6",
    text: "#f8fafc",
    sub: "rgba(203,213,225,0.86)",
    cardBg: "rgba(9,16,32,0.76)",
  },
  cleanCourse: {
    ar: "كورسات وشرح نظيف",
    en: "Clean Course",
    badge: "🎓",
    bg1: "#f8fafc",
    bg2: "#e2e8f0",
    accent: "#4f46e5",
    accent2: "#0284c7",
    text: "#0f172a",
    sub: "rgba(30,41,59,0.82)",
    cardBg: "rgba(255,255,255,0.88)",
    isLight: true,
  },
};

const VOICE_LIST = [
  { id: "Charon", ar: "راوي وثائقي فخم (Charon)", en: "Deep Documentary (Charon)" },
  { id: "Fenrir", ar: "يوتيوبر حماسي (Fenrir)", en: "Energetic YouTuber (Fenrir)" },
  { id: "Puck", ar: "شاب شبابي (Puck)", en: "Youthful Host (Puck)" },
  { id: "Kore", ar: "مذيعة واثقة (Kore)", en: "Confident Female (Kore)" },
  { id: "Zephyr", ar: "بنت حماسية (Zephyr)", en: "Upbeat Female (Zephyr)" },
  { id: "Sulafat", ar: "راوية ناعمة (Sulafat)", en: "Warm Narrator (Sulafat)" },
];

function makeDefaultChapters(isEn: boolean, topic?: string): LongChapter[] {
  const t = (topic || "").trim() || (isEn ? "Building a Digital Empire With AI" : "كيف تبني مشروعك الرقمي بالذكاء الاصطناعي");
  if (isEn) {
    return [
      {
        id: "ch-1",
        chapterNum: 1,
        chapterTitle: "The Hidden Shift Nobody Saw Coming",
        icon: "🎬",
        statHighlight: "2026",
        statLabel: "Turning Point",
        keyPoints: [
          `Why ${t} is rewriting the rules right now`,
          "How solo creators outperform full traditional teams",
          "What separates the top 1% from everyone else",
        ],
        narration:
          "Right now we are witnessing the biggest creative shift in modern history. A single person with the right workflow can now produce studio-grade work in minutes instead of weeks.",
        durationSec: 12,
      },
      {
        id: "ch-2",
        chapterNum: 2,
        chapterTitle: "The 3-Step Core Framework",
        icon: "🧠",
        statHighlight: "3X",
        statLabel: "Faster Growth",
        keyPoints: [
          "Step 1: Hook attention in the first 3 seconds",
          "Step 2: Deliver structured, visual storytelling",
          "Step 3: Convert viewers with a crystal-clear offer",
        ],
        narration:
          "Every viral long-form video follows three clear pillars: an unforgettable hook, clear chapter-by-chapter value, and a natural call to action that feels genuinely helpful.",
        durationSec: 12,
      },
      {
        id: "ch-3",
        chapterNum: 3,
        chapterTitle: "Your Next Action Plan",
        icon: "🚀",
        statHighlight: "100%",
        statLabel: "Actionable Today",
        keyPoints: [
          "Publish consistently with chaptered YouTube SEO",
          "Repurpose key chapters into short vertical clips",
          "Subscribe and launch your first video today",
        ],
        narration:
          "You do not need expensive cameras or a giant studio to start today. Take this blueprint, publish your first full video, and watch your channel grow week after week.",
        durationSec: 12,
      },
    ];
  }
  return [
    {
      id: "ch-1",
      chapterNum: 1,
      chapterTitle: "التحوّل الكبير اللي غيّر اللعبة تماماً",
      icon: "🎬",
      statHighlight: "2026",
      statLabel: "نقطة التحول",
      keyPoints: [
        `ليه موضوع ${t} بقى أهم فرصة دلوقتي`,
        "إزاي شخص واحد بموبايله ينافس شركات كاملة",
        "السر اللي بيفرق بين الـ 1% والباقي",
      ],
      narration:
        "في الفترة الأخيرة حصل تحوّل ضخم غيّر قواعد اللعبة بالكامل. النهارده شخص واحد بموبايله والذكاء الاصطناعي يقدر ينتج محتوى وثائقي وتعليمي احترافي في دقايق بدل أسابيع.",
      durationSec: 13,
    },
    {
      id: "ch-2",
      chapterNum: 2,
      chapterTitle: "النظام الذهبي من 3 خطوات عملية",
      icon: "🧠",
      statHighlight: "3X",
      statLabel: "سرعة نمو مضاعفة",
      keyPoints: [
        "الخطوة الأولى: خطف الانتباه في أول 5 ثواني",
        "الخطوة الثانية: تقسيم الفيديو لفصول مشوّقة بالأرقام",
        "الخطوة الثالثة: خاتمة قوية تحوّل المشاهد لعميل دائم",
      ],
      narration:
        "أي فيديو طويل ناجح على يوتيوب بيعتمد على ثلاث ركائز أساسية: بداية تخطف الفضول فوراً، وتقسيم ذكي للفصول عشان المشاهد يكمل للآخر، وخاتمة واضحة تدعو للتفاعل.",
      durationSec: 13,
    },
    {
      id: "ch-3",
      chapterNum: 3,
      chapterTitle: "خطة التنفيذ الفورية من النهارده",
      icon: "🚀",
      statHighlight: "100%",
      statLabel: "جاهز للتطبيق",
      keyPoints: [
        "انشر فيديوهاتك الطويلة بتوقيتات فصول SEO جاهزة",
        "اقطع أهم لحظة وحوّلها لريلز وتيك توك",
        "ابدأ أول فيديو طويل ليك النهارده بدون تأجيل",
      ],
      narration:
        "مش محتاج كاميرات غالية ولا استوديو ضخم عشان تبدأ. خد الخطة دي، ابدأ أول فيديو طويل ليك النهارده، ومع الاستمرارية هتشوف نتائج خرافية في قناتك ومبيعاتك.",
      durationSec: 13,
    },
  ];
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function formatTimestamp(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m < 10 ? "0" : ""}${m}:${r < 10 ? "0" : ""}${r}`;
}

function drawRoundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxW: number, maxLines: number): string[] {
  const words = (text || "").trim().split(/\s+/);
  const lines: string[] = [];
  let cur = "";
  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    const test = cur ? `${cur} ${w}` : w;
    if (ctx.measureText(test).width > maxW && cur) {
      lines.push(cur);
      cur = w;
      if (lines.length >= maxLines - 1) break;
    } else {
      cur = test;
    }
  }
  if (cur) lines.push(cur);
  return lines.slice(0, maxLines);
}

function getSubtitleChunkForTime(narration: string, localProgress: number): string {
  const words = (narration || "").trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "";
  const chunkSize = 7;
  const totalChunks = Math.max(1, Math.ceil(words.length / chunkSize));
  const idx = Math.min(totalChunks - 1, Math.floor(clamp01(localProgress) * totalChunks));
  return words.slice(idx * chunkSize, (idx + 1) * chunkSize).join(" ");
}

// Pure-JS ISO BMFF MP4 Duration Patcher
async function patchMp4Duration(blob: Blob, durationSec: number): Promise<Blob> {
  try {
    if (!blob.type.includes("mp4")) return blob;
    const buf = await blob.arrayBuffer();
    const bytes = new Uint8Array(buf);
    const view = new DataView(buf);
    const len = bytes.length;
    const safeDur = Math.max(4, durationSec);
    const readType = (o: number) =>
      String.fromCharCode(bytes[o], bytes[o + 1], bytes[o + 2], bytes[o + 3]);
    const patchBox = (start: number, end: number) => {
      let pos = start;
      while (pos + 8 <= end) {
        let size = view.getUint32(pos, false);
        const type = readType(pos + 4);
        if (size === 0) size = end - pos;
        if (size < 8 || pos + size > end) break;
        const boxEnd = pos + size;
        if (type === "moov" || type === "trak" || type === "mdia") {
          patchBox(pos + 8, boxEnd);
        } else if (type === "mvhd") {
          const ver = bytes[pos + 8];
          if (ver === 0 && pos + 28 <= boxEnd) {
            const ts = view.getUint32(pos + 20, false) || 1000;
            view.setUint32(pos + 24, Math.round(safeDur * ts), false);
          }
        } else if (type === "tkhd") {
          const ver = bytes[pos + 8];
          if (ver === 0 && pos + 32 <= boxEnd) {
            view.setUint32(pos + 28, Math.round(safeDur * 1000), false);
          }
        } else if (type === "mdhd") {
          const ver = bytes[pos + 8];
          if (ver === 0 && pos + 28 <= boxEnd) {
            const ts = view.getUint32(pos + 20, false) || 1000;
            view.setUint32(pos + 24, Math.round(safeDur * ts), false);
          }
        }
        pos = boxEnd;
      }
    };
    patchBox(0, len);
    return new Blob([buf], { type: blob.type });
  } catch {
    return blob;
  }
}

// Pure Procedural Chapter Whoosh SFX (ZERO MUSIC!)
function playChapterWhoosh(ctx: AudioContext, dest: AudioNode, when: number) {
  try {
    const dur = 0.3;
    const count = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, count, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < count; i++) data[i] = (Math.random() * 2 - 1) * Math.sin((i / count) * Math.PI);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const flt = ctx.createBiquadFilter();
    flt.type = "bandpass";
    flt.frequency.setValueAtTime(280, when);
    flt.frequency.exponentialRampToValueAtTime(1800, when + dur * 0.5);
    flt.frequency.exponentialRampToValueAtTime(360, when + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, when);
    g.gain.linearRampToValueAtTime(0.22, when + 0.08);
    g.gain.exponentialRampToValueAtTime(0.001, when + dur);
    src.connect(flt);
    flt.connect(g);
    g.connect(dest);
    src.start(when);
    src.stop(when + dur + 0.02);
  } catch {
    // ignore
  }
}

type Props = {
  isEn: boolean;
  adLang: "ar" | "en";
  dialect: string;
  defaultTopic?: string;
};

export default function LongFormVideoStudio({ isEn, adLang, dialect, defaultTopic }: Props) {
  const [topic, setTopic] = useState(
    defaultTopic || (isEn ? "How AI Is Transforming Business in 2026" : "كيف تبني مشروعك الرقمي بالذكاء الاصطناعي")
  );
  const [targetMinutes, setTargetMinutes] = useState<"1" | "3" | "5" | "10">("3");
  const [style, setStyle] = useState<LongStyleKey>("documentary");
  const [themeKey, setThemeKey] = useState<LongThemeKey>("cinemaDoc");
  const [ratio, setRatio] = useState<LongRatioKey>("16:9");

  const [videoTitle, setVideoTitle] = useState(
    isEn ? "The Complete AI Blueprint (Full Documentary)" : "الدليل الكامل للنجاح بالذكاء الاصطناعي (فيلم وثائقي)"
  );
  const [ytDesc, setYtDesc] = useState("");
  const [seoTags, setSeoTags] = useState<string[]>([]);
  const [chapters, setChapters] = useState<LongChapter[]>(() => makeDefaultChapters(isEn, defaultTopic));
  const [activeChIdx, setActiveChIdx] = useState(0);

  // Live preview state
  const [isPlaying, setIsPlaying] = useState(true);
  const [playTimeSec, setPlayTimeSec] = useState(0);
  const playTimeRef = useRef(0);
  const lastRafRef = useRef(0);

  // Audio & Subtitles (ZERO MUSIC!)
  const [voEnabled, setVoEnabled] = useState(true);
  const [voVoice, setVoVoice] = useState("Charon");
  const [sfxEnabled, setSfxEnabled] = useState(true);
  const [subtitlesOn, setSubtitlesOn] = useState(true);

  // AI & Export Status
  const [aiLoading, setAiLoading] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);
  const [statusMsg, setStatusMsg] = useState("");
  const [exportedUrl, setExportedUrl] = useState<string | null>(null);
  const [exportedExt, setExportedExt] = useState<"mp4" | "webm">("mp4");
  const [seoCopied, setSeoCopied] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const bgImgCacheRef = useRef<Map<string, HTMLImageElement>>(new Map());

  const getTotalDur = (list: LongChapter[]) => {
    let sum = 0;
    for (let i = 0; i < list.length; i++) sum += Math.max(4, list[i].durationSec || 12);
    return Math.max(6, sum);
  };

  const totalDur = getTotalDur(chapters);
  const safeIdx = Math.min(activeChIdx, Math.max(0, chapters.length - 1));
  const activeChapter = chapters[safeIdx] || chapters[0];

  // Generate Full Multi-Chapter Long-Form Script (API #32)
  const generateLongScript = async () => {
    if (!topic.trim()) return;
    setAiLoading(true);
    setStatusMsg(
      isEn
        ? `AI writing a ${targetMinutes}-min multi-chapter documentary script...`
        : `جاري تأليف سكريبت وفصول الفيديو الطويل (${targetMinutes} دقائق)...`
    );
    try {
      const res = await fetch("/api/long-video-script", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic: topic.trim(),
          targetMinutes: Number(targetMinutes),
          style,
          dialect,
          adLang,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed");
      if (data.videoTitle) setVideoTitle(String(data.videoTitle));
      if (data.youtubeDescription) setYtDesc(String(data.youtubeDescription));
      if (Array.isArray(data.seoTags)) setSeoTags(data.seoTags.map((t: unknown) => String(t)));
      if (data.recommendedTheme && LONG_THEMES[data.recommendedTheme as LongThemeKey]) {
        setThemeKey(data.recommendedTheme as LongThemeKey);
      }
      if (Array.isArray(data.chapters) && data.chapters.length > 0) {
        const mapped: LongChapter[] = data.chapters.map((c: Partial<LongChapter>, i: number) => {
          const nar = String(c.narration || "");
          const wordCount = nar.trim().split(/\s+/).filter(Boolean).length;
          // Estimate ~2.4 words/sec spoken pace
          const estDur = Math.max(8, Math.round(wordCount / 2.3) + 2);
          return {
            id: `lch-${Date.now()}-${i}`,
            chapterNum: i + 1,
            chapterTitle: String(c.chapterTitle || `Chapter ${i + 1}`),
            icon: String(c.icon || "🎬"),
            statHighlight: String(c.statHighlight || `0${i + 1}`),
            statLabel: String(c.statLabel || ""),
            keyPoints: Array.isArray(c.keyPoints)
              ? c.keyPoints.slice(0, 3).map((kp) => String(kp))
              : [],
            narration: nar,
            durationSec: estDur,
          };
        });
        setChapters(mapped);
        setActiveChIdx(0);
        playTimeRef.current = 0;
        setStatusMsg(
          isEn
            ? `✅ Created ${mapped.length} chapters (~${formatTimestamp(getTotalDur(mapped))}) + YouTube SEO Pack!`
            : `✅ تم تأليف ${mapped.length} فصول كاملة (المدة التقريبية ${formatTimestamp(getTotalDur(mapped))}) مع وصف وتوقيتات يوتيوب!`
        );
      }
    } catch (err: unknown) {
      setStatusMsg(
        isEn
          ? `Error: ${err instanceof Error ? err.message : "Failed"}`
          : `حصل خطأ: ${err instanceof Error ? err.message : "جرّب تاني"}`
      );
    } finally {
      setAiLoading(false);
    }
  };

  // Upload optional B-Roll background image for active chapter
  const handleChapterBgUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !activeChapter) return;
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      bgImgCacheRef.current.set(activeChapter.id, img);
    };
    img.src = url;
    setChapters((prev) =>
      prev.map((c, idx) => (idx === safeIdx ? { ...c, bgImageUrl: url } : c))
    );
  };

  // Core Documentary & YouTube Long-Form Frame Renderer
  const renderLongFrame = (
    ctx: CanvasRenderingContext2D,
    W: number,
    H: number,
    globalSec: number,
    chList: LongChapter[]
  ) => {
    const th = LONG_THEMES[themeKey] || LONG_THEMES.cinemaDoc;
    const tot = getTotalDur(chList);
    const wrapped = ((globalSec % tot) + tot) % tot;

    let acc = 0;
    let cIdx = 0;
    let localT = 0;
    let cDur = 12;
    for (let i = 0; i < chList.length; i++) {
      const d = Math.max(4, chList[i].durationSec || 12);
      if (wrapped <= acc + d || i === chList.length - 1) {
        cIdx = i;
        localT = Math.max(0, wrapped - acc);
        cDur = d;
        break;
      }
      acc += d;
    }

    const ch = chList[cIdx] || chList[0];
    const localP = clamp01(localT / cDur);
    const isWide = W >= H;
    const isRtl = /[\u0600-\u06FF]/.test(ch.chapterTitle + ch.narration);

    ctx.save();
    ctx.clearRect(0, 0, W, H);

    // 1. Background: Custom B-Roll with Ken Burns OR Luxury Documentary Gradient
    const bgImg = bgImgCacheRef.current.get(ch.id);
    if (bgImg && bgImg.naturalWidth > 0) {
      const kbScale = 1.04 + 0.1 * localP;
      const sc = Math.max(W / bgImg.naturalWidth, H / bgImg.naturalHeight) * kbScale;
      const dw = bgImg.naturalWidth * sc;
      const dh = bgImg.naturalHeight * sc;
      ctx.drawImage(bgImg, (W - dw) / 2, (H - dh) / 2, dw, dh);
      ctx.fillStyle = th.isLight ? "rgba(248,250,252,0.78)" : "rgba(5,7,14,0.72)";
      ctx.fillRect(0, 0, W, H);
    } else {
      const bg = ctx.createLinearGradient(0, 0, W, H);
      bg.addColorStop(0, th.bg1);
      bg.addColorStop(1, th.bg2);
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // Slow ambient spotlight
      const sx = W * (0.25 + 0.5 * Math.sin(globalSec * 0.25));
      const sy = H * 0.3;
      const rad = ctx.createRadialGradient(sx, sy, 20, sx, sy, Math.max(W, H) * 0.65);
      rad.addColorStop(0, `${th.accent}33`);
      rad.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = rad;
      ctx.fillRect(0, 0, W, H);
    }

    // 2. Top Chapter Progress Bar
    const padX = Math.round(W * 0.05);
    const topY = Math.round(H * 0.038);
    const gap = 6;
    const segW = (W - padX * 2 - gap * (chList.length - 1)) / Math.max(1, chList.length);
    for (let i = 0; i < chList.length; i++) {
      const x = padX + i * (segW + gap);
      drawRoundRect(ctx, x, topY, segW, 6, 3);
      ctx.fillStyle = th.isLight ? "rgba(15,23,42,0.14)" : "rgba(255,255,255,0.18)";
      ctx.fill();
      const fill = i < cIdx ? 1 : i === cIdx ? localP : 0;
      if (fill > 0) {
        drawRoundRect(ctx, x, topY, Math.max(6, segW * fill), 6, 3);
        ctx.fillStyle = th.accent;
        ctx.fill();
      }
    }

    // Chapter Intro Splash Card (first 1.6s of each chapter)
    if (localT < 1.6) {
      const p = clamp01(localT / 0.55);
      ctx.save();
      ctx.globalAlpha = p;
      ctx.font = `900 ${Math.round(Math.min(W, H) * 0.038)}px "Cairo", "Inter", sans-serif`;
      ctx.fillStyle = th.accent2;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(
        isEn ? `CHAPTER ${cIdx + 1} OF ${chList.length}` : `الفصل ${cIdx + 1} من ${chList.length}`,
        W / 2,
        H * 0.34
      );

      ctx.font = `900 ${Math.round(Math.min(W, H) * (isWide ? 0.08 : 0.072))}px "Cairo", "Inter", sans-serif`;
      ctx.direction = isRtl ? "rtl" : "ltr";
      ctx.fillStyle = th.text;
      const tLines = wrapLines(ctx, ch.chapterTitle, W * 0.84, 3);
      for (let i = 0; i < tLines.length; i++) {
        ctx.fillText(tLines[i], W / 2, H * 0.48 + i * Math.round(Math.min(W, H) * 0.1));
      }
      ctx.restore();
    } else {
      // Main Documentary Content Card
      const cardX = padX;
      const cardY = Math.round(H * 0.11);
      const cardW = W - padX * 2;
      const cardH = Math.round(H * (subtitlesOn ? 0.67 : 0.78));

      drawRoundRect(ctx, cardX, cardY, cardW, cardH, 28);
      ctx.fillStyle = th.cardBg;
      ctx.fill();
      ctx.strokeStyle = `${th.accent}77`;
      ctx.lineWidth = 2;
      ctx.stroke();

      // Chapter Header Pill inside card
      ctx.font = `800 ${Math.round(Math.min(W, H) * 0.028)}px "Cairo", "Inter", sans-serif`;
      ctx.fillStyle = th.accent2;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(`${ch.icon}  ${ch.chapterTitle}`, W / 2, cardY + 46);

      // Stat Callout Box
      const statW = isWide ? cardW * 0.28 : cardW * 0.84;
      const statH = isWide ? cardH * 0.56 : cardH * 0.24;
      const statX = isWide ? cardX + 36 : (W - statW) / 2;
      const statY = isWide ? cardY + 100 : cardY + 90;

      drawRoundRect(ctx, statX, statY, statW, statH, 22);
      ctx.fillStyle = `${th.accent}26`;
      ctx.fill();
      ctx.strokeStyle = th.accent;
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.font = `900 ${Math.round(Math.min(W, H) * (isWide ? 0.085 : 0.082))}px "Inter", "Cairo", sans-serif`;
      ctx.fillStyle = th.accent2;
      ctx.fillText((ch.statHighlight || `0${cIdx + 1}`).slice(0, 10), statX + statW / 2, statY + statH * 0.44);

      ctx.font = `700 ${Math.round(Math.min(W, H) * 0.026)}px "Cairo", "Inter", sans-serif`;
      ctx.fillStyle = th.sub;
      ctx.fillText((ch.statLabel || "").slice(0, 22), statX + statW / 2, statY + statH * 0.78);

      // Animated Key Points Reveal (staggered over chapter duration)
      const listX = isWide ? statX + statW + 40 : cardX + 32;
      const listW = isWide ? cardW - statW - 110 : cardW - 64;
      const listY = isWide ? cardY + 110 : statY + statH + 34;
      const kpFont = Math.round(Math.min(W, H) * (isWide ? 0.036 : 0.036));
      ctx.font = `800 ${kpFont}px "Cairo", "Inter", sans-serif`;
      ctx.direction = isRtl ? "rtl" : "ltr";

      const pts = ch.keyPoints || [];
      for (let i = 0; i < pts.length; i++) {
        const revealAt = 1.6 + i * ((cDur - 2.2) / Math.max(1, pts.length));
        const alpha = clamp01((localT - revealAt + 0.8) / 0.55);
        if (alpha <= 0.02) continue;
        const rowY = listY + i * (isWide ? 102 : 112);

        ctx.save();
        ctx.globalAlpha = alpha;
        drawRoundRect(ctx, listX, rowY, listW, isWide ? 82 : 94, 18);
        ctx.fillStyle = th.isLight ? "rgba(15,23,42,0.06)" : "rgba(255,255,255,0.06)";
        ctx.fill();
        ctx.fillStyle = th.accent;
        ctx.fillRect(isRtl ? listX + listW - 8 : listX, rowY + 14, 8, isWide ? 54 : 66);

        ctx.fillStyle = th.text;
        ctx.textAlign = isRtl ? "right" : "left";
        ctx.textBaseline = "middle";
        const ptLines = wrapLines(ctx, pts[i], listW - 44, 2);
        const tx = isRtl ? listX + listW - 24 : listX + 24;
        for (let li = 0; li < ptLines.length; li++) {
          ctx.fillText(ptLines[li], tx, rowY + (ptLines.length === 1 ? 42 : 28 + li * 34));
        }
        ctx.restore();
      }
    }

    // 3. Bottom Auto-Synced Subtitles Bar
    if (subtitlesOn && ch.narration.trim()) {
      const subText = getSubtitleChunkForTime(ch.narration, localP);
      if (subText) {
        const subFont = Math.round(Math.min(W, H) * (isWide ? 0.038 : 0.042));
        ctx.save();
        ctx.font = `900 ${subFont}px "Cairo", "Inter", sans-serif`;
        ctx.direction = isRtl ? "rtl" : "ltr";
        const sLines = wrapLines(ctx, subText, W * 0.86, 2);
        const boxH = sLines.length * (subFont * 1.35) + 26;
        const boxY = H - boxH - Math.round(H * 0.038);
        drawRoundRect(ctx, padX, boxY, W - padX * 2, boxH, 18);
        ctx.fillStyle = "rgba(0,0,0,0.78)";
        ctx.fill();
        ctx.fillStyle = "#fde68a";
        ctx.textAlign = "center";
        ctx.textBaseline = "top";
        for (let i = 0; i < sLines.length; i++) {
          ctx.fillText(sLines[i], W / 2, boxY + 14 + i * (subFont * 1.32));
        }
        ctx.restore();
      }
    }

    ctx.restore();
  };

  // Live Preview Loop
  useEffect(() => {
    let rafId = 0;
    const loop = (now: number) => {
      const cv = canvasRef.current;
      if (cv) {
        const W = ratio === "16:9" ? 1280 : 720;
        const H = ratio === "16:9" ? 720 : 1280;
        if (cv.width !== W || cv.height !== H) {
          cv.width = W;
          cv.height = H;
        }
        const ctx = cv.getContext("2d");
        if (ctx) {
          if (isPlaying && !exporting) {
            if (lastRafRef.current > 0) {
              const dt = Math.min(0.1, (now - lastRafRef.current) / 1000);
              playTimeRef.current = (playTimeRef.current + dt) % totalDur;
            }
            lastRafRef.current = now;
            setPlayTimeSec(playTimeRef.current);
          } else {
            lastRafRef.current = 0;
          }
          renderLongFrame(ctx, W, H, playTimeRef.current, chapters);
        }
      }
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  });

  // Jump to chapter
  const jumpToChapter = (idx: number) => {
    setActiveChIdx(idx);
    let acc = 0;
    for (let i = 0; i < idx && i < chapters.length; i++) acc += Math.max(4, chapters[i].durationSec || 12);
    playTimeRef.current = acc + 2.2;
    setPlayTimeSec(playTimeRef.current);
  };

  // Build YouTube Chapter Timestamps Pack
  const buildYoutubePackText = () => {
    let acc = 0;
    const lines: string[] = [videoTitle, "", ytDesc || "", "", isEn ? "Chapters:" : "فصول الفيديو:"];
    for (let i = 0; i < chapters.length; i++) {
      lines.push(`${formatTimestamp(acc)} - ${chapters[i].chapterTitle}`);
      acc += Math.max(4, chapters[i].durationSec || 12);
    }
    if (seoTags.length > 0) {
      lines.push("", seoTags.map((t) => `#${t.replace(/\s+/g, "_")}`).join(" "));
    }
    return lines.join("\n");
  };

  // EXPORT FULL CONTINUOUS LONG-FORM VIDEO (Multi-Chapter Human Voiceover + Pure SFX, ZERO MUSIC!)
  const exportLongFormVideo = async () => {
    if (exporting || chapters.length === 0) return;
    setExporting(true);
    setExportProgress(2);
    setExportedUrl(null);
    setIsPlaying(false);

    let audioCtx: AudioContext | null = null;
    try {
      audioCtx = new AudioContext();
      const dest = audioCtx.createMediaStreamDestination();
      const syncedChapters: LongChapter[] = [];
      const voiceClips: { buf: AudioBuffer; startSec: number }[] = [];
      let cursor = 0.25;

      for (let i = 0; i < chapters.length; i++) {
        const ch = chapters[i];
        let realDur = Math.max(5, ch.durationSec || 12);

        if (voEnabled && ch.narration.trim()) {
          setStatusMsg(
            isEn
              ? `🎙️ Synthesizing human narrator for Chapter ${i + 1} / ${chapters.length}...`
              : `🎙️ جاري توليد صوت الراوي البشري للفصل ${i + 1} من ${chapters.length}...`
          );
          setExportProgress(Math.round(5 + (i / chapters.length) * 40));
          try {
            const res = await fetch("/api/voiceover", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                text: ch.narration.trim(),
                voice: voVoice,
                style: isEn ? "engaging documentary YouTube narrator" : "راوي وثائقي ويوتيوبر مشوّق وواضح",
              }),
            });
            if (res.ok) {
              const arr = await res.arrayBuffer();
              const decoded = await audioCtx.decodeAudioData(arr.slice(0));
              realDur = Math.max(5, Number((decoded.duration + 1.1).toFixed(2)));
              voiceClips.push({ buf: decoded, startSec: cursor + 0.55 });
            }
          } catch {
            // fallback to estimated duration
          }
        }

        if (sfxEnabled) {
          playChapterWhoosh(audioCtx, dest, audioCtx.currentTime + cursor + 0.05);
        }

        syncedChapters.push({ ...ch, durationSec: realDur });
        cursor += realDur;
      }

      const finalTotal = Math.max(6, cursor);
      // Schedule all chapter voiceovers onto continuous timeline
      for (let i = 0; i < voiceClips.length; i++) {
        const src = audioCtx.createBufferSource();
        src.buffer = voiceClips[i].buf;
        src.connect(dest);
        src.start(audioCtx.currentTime + voiceClips[i].startSec);
      }

      setStatusMsg(
        isEn
          ? `🎬 Rendering full ${formatTimestamp(finalTotal)} Long-Form Video (Zero Music)...`
          : `🎬 جاري تصدير الفيديو الطويل الكامل (${formatTimestamp(finalTotal)} — بدون موسيقى)...`
      );

      const W = ratio === "16:9" ? 1280 : 720;
      const H = ratio === "16:9" ? 720 : 1280;
      const outCv = document.createElement("canvas");
      outCv.width = W;
      outCv.height = H;
      const ctx = outCv.getContext("2d");
      if (!ctx) throw new Error("Canvas error");

      const vStream = outCv.captureStream(25);
      const combined = new MediaStream([...vStream.getVideoTracks(), ...dest.stream.getAudioTracks()]);
      const mimes = ["video/mp4;codecs=avc1.42E01E,mp4a.40.2", "video/mp4", "video/webm;codecs=vp9,opus", "video/webm"];
      let chosen = "";
      for (let i = 0; i < mimes.length; i++) {
        if (typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported(mimes[i])) {
          chosen = mimes[i];
          break;
        }
      }
      const isMp4 = chosen.indexOf("mp4") !== -1;
      const chunks: Blob[] = [];
      const rec = new MediaRecorder(combined, { mimeType: chosen || undefined, videoBitsPerSecond: 3600000 });
      rec.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunks.push(e.data);
      };
      const doneP = new Promise<Blob>((resolve) => {
        rec.onstop = () => resolve(new Blob(chunks, { type: chosen || (isMp4 ? "video/mp4" : "video/webm") }));
      });

      rec.start();
      const startWall = performance.now();
      await new Promise<void>((resolve) => {
        const step = (now: number) => {
          const el = (now - startWall) / 1000;
          renderLongFrame(ctx, W, H, Math.min(el, finalTotal - 0.02), syncedChapters);
          setExportProgress(Math.min(99, Math.round(48 + (el / finalTotal) * 51)));
          if (el < finalTotal) requestAnimationFrame(step);
          else resolve();
        };
        requestAnimationFrame(step);
      });

      rec.stop();
      let blob = await doneP;
      if (isMp4) blob = await patchMp4Duration(blob, finalTotal);
      setExportedUrl(replaceTrackedBlobUrl("longform:export", blob));
      setExportedExt(isMp4 ? "mp4" : "webm");
      setExportProgress(100);
      setStatusMsg(
        isEn
          ? `✅ Long-Form Video ready (${formatTimestamp(finalTotal)}, Zero Music)!`
          : `✅ الفيديو الطويل جاهز للتحميل والنشر على يوتيوب (${formatTimestamp(finalTotal)} — بدون موسيقى)!`
      );
    } catch (err: unknown) {
      setStatusMsg(
        isEn
          ? `Export failed: ${err instanceof Error ? err.message : ""}`
          : `حصل خطأ في التصدير: ${err instanceof Error ? err.message : "جرّب تاني"}`
      );
    } finally {
      if (audioCtx) audioCtx.close().catch(() => {});
      setExporting(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* HEADER & AI LONG-FORM BLUEPRINT GENERATOR */}
      <div className="rounded-3xl bg-gradient-to-br from-white/[0.05] via-black/90 to-amber-500/[0.05] border border-blue-400/35 p-4 shadow-2xl space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-black bg-blue-500/20 text-blue-200 border border-blue-400/35 mb-1">
              📺 LONG-FORM VIDEO 3.0 PRO
            </span>
            <h2 className="text-lg font-black text-white">
              {isEn ? "AI Long-Form YouTube & Documentary Maker" : "صانع الفيديوهات الطويلة بالذكاء الاصطناعي"}
            </h2>
            <p className="text-xs text-white/65">
              {isEn
                ? "1 to 10-minute chaptered YouTube videos, documentaries & courses with human narrator — Zero Music!"
                : "فيديوهات يوتيوب ووثائقيات وكورسات طويلة (من دقيقة لـ 10 دقائق) مقسّمة لفصول بالراوي البشري — بدون موسيقى."}
            </p>
          </div>
          <div className="text-right shrink-0">
            <div className="text-[10px] font-bold text-blue-300">{chapters.length} {isEn ? "Chapters" : "فصول"}</div>
            <div className="text-xs font-black text-white">{formatTimestamp(totalDur)}</div>
          </div>
        </div>

        <input
          type="text"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          placeholder={isEn ? "Enter your YouTube / Documentary topic..." : "اكتب موضوع الفيديو الطويل أو الوثائقي..."}
          className="w-full rounded-xl bg-black/40 border border-white/15 px-3 py-2.5 text-xs text-white placeholder-white/40"
        />

        <LongFormProBar30
          isEn={isEn}
          videoTitle={videoTitle}
          ytDesc={ytDesc}
          seoTags={seoTags}
          chaptersCount={chapters.length}
          onSelectBlueprint={(bp) => {
            setTopic(isEn ? bp.topicEn : bp.topicAr);
            setTargetMinutes(bp.minutes);
            setRatio("16:9");
          }}
        />

        {/* Target Length Selector */}
        <div className="grid grid-cols-4 gap-1.5">
          {(
            [
              { id: "1", ar: "⏱️ 1-2 دقيقة", en: "⏱️ 1-2 min" },
              { id: "3", ar: "📺 3-5 دقائق", en: "📺 3-5 min" },
              { id: "5", ar: "🎬 5-8 دقائق", en: "🎬 5-8 min" },
              { id: "10", ar: "👑 10 دقائق", en: "👑 10 min" },
            ] as { id: "1" | "3" | "5" | "10"; ar: string; en: string }[]
          ).map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() => setTargetMinutes(d.id)}
              className={`py-2 rounded-xl text-[10px] font-black border ${
                targetMinutes === d.id
                  ? "bg-blue-500 text-white border-blue-300 shadow"
                  : "bg-white/5 text-white/70 border-white/10"
              }`}
            >
              {isEn ? d.en : d.ar}
            </button>
          ))}
        </div>

        {/* Genre Selector */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
          {(
            [
              { id: "documentary", ar: "🎬 وثائقي", en: "🎬 Doc" },
              { id: "youtube_edu", ar: "🎓 شرح وتعليم", en: "🎓 Edu" },
              { id: "storytelling", ar: "📖 قصص وحكايات", en: "📖 Story" },
              { id: "business", ar: "💼 بيزنس ومال", en: "💼 Business" },
              { id: "faceless_top", ar: "🔥 توب 10", en: "🔥 Top 10" },
            ] as { id: LongStyleKey; ar: string; en: string }[]
          ).map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() => setStyle(g.id)}
              className={`py-1.5 rounded-xl text-[10px] font-bold border ${
                style === g.id
                  ? "bg-rose-500/30 border-rose-400 text-white"
                  : "bg-white/5 border-white/10 text-white/65"
              }`}
            >
              {isEn ? g.en : g.ar}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={generateLongScript}
          disabled={aiLoading}
          className="w-full py-3 rounded-2xl bg-gradient-to-r from-blue-500 via-indigo-500 to-rose-500 text-white font-black text-xs shadow-xl active:scale-[0.98] disabled:opacity-50"
        >
          {aiLoading
            ? isEn
              ? "⚡ AI Producing Full Multi-Chapter Blueprint..."
              : "⚡ الذكاء الاصطناعي يكتب الفصول والسكريبت الكامل..."
            : isEn
            ? "✨ 1-Tap AI Generate Full Long-Form Video Script"
            : "✨ تأليف سكريبت وفصول الفيديو الطويل بضغطة واحدة"}
        </button>
      </div>

      {/* LIVE DOCUMENTARY MONITOR */}
      <div className="rounded-3xl bg-[#070712] border border-white/15 p-3.5 space-y-3 shadow-2xl">
        <div className="flex items-center justify-between gap-2">
          <div className="flex gap-1.5">
            {(["16:9", "9:16"] as LongRatioKey[]).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRatio(r)}
                className={`px-2.5 py-1 rounded-lg text-[10px] font-black ${
                  ratio === r ? "bg-white text-black" : "bg-white/10 text-white/70"
                }`}
              >
                {r === "16:9" ? (isEn ? "16:9 YouTube" : "16:9 يوتيوب") : "9:16"}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            className="px-3 py-1 rounded-lg bg-blue-500 text-white text-xs font-black"
          >
            {isPlaying ? (isEn ? "⏸️ Pause" : "⏸️ إيقاف") : isEn ? "▶️ Live Preview" : "▶️ معاينة حية"}
          </button>
        </div>

        <div className="flex justify-center bg-black/60 rounded-2xl p-2 border border-white/10">
          <canvas
            ref={canvasRef}
            className={`rounded-xl shadow-2xl ${
              ratio === "16:9" ? "w-full max-w-[460px] aspect-video" : "w-full max-w-[250px] aspect-[9/16]"
            }`}
          />
        </div>

        <div className="space-y-1">
          <input
            type="range"
            min={0}
            max={totalDur}
            step={0.1}
            value={Math.min(playTimeSec, totalDur)}
            onChange={(e) => {
              const v = parseFloat(e.target.value);
              playTimeRef.current = v;
              setPlayTimeSec(v);
            }}
            className="w-full accent-blue-400"
          />
          <div className="flex justify-between text-[10px] font-mono text-white/55">
            <span>{formatTimestamp(playTimeSec)}</span>
            <span>{formatTimestamp(totalDur)}</span>
          </div>
        </div>

        {/* Chapter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {chapters.map((ch, idx) => (
            <button
              key={ch.id}
              type="button"
              onClick={() => jumpToChapter(idx)}
              className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-black border ${
                idx === safeIdx
                  ? "bg-blue-500/30 border-blue-400 text-white"
                  : "bg-white/5 border-white/10 text-white/65"
              }`}
            >
              {ch.icon} {isEn ? `Ch ${idx + 1}` : `فصل ${idx + 1}`}
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              const nextNum = chapters.length + 1;
              setChapters((prev) => [
                ...prev,
                {
                  id: `ch-${Date.now()}`,
                  chapterNum: nextNum,
                  chapterTitle: isEn ? `Chapter ${nextNum}` : `الفصل ${nextNum}`,
                  icon: "✨",
                  statHighlight: `0${nextNum}`,
                  statLabel: isEn ? "Key Fact" : "نقطة مهمة",
                  keyPoints: [isEn ? "Key point 1" : "نقطة مهمة 1", isEn ? "Key point 2" : "نقطة مهمة 2"],
                  narration: isEn ? "Add your narrator text for this chapter here." : "اكتب كلام الراوي لهذا الفصل هنا.",
                  durationSec: 10,
                },
              ]);
              setActiveChIdx(chapters.length);
            }}
            className="shrink-0 px-3 py-1.5 rounded-xl text-xs font-black bg-emerald-500/20 border border-emerald-400/40 text-emerald-200"
          >
            + {isEn ? "Chapter" : "فصل"}
          </button>
        </div>
      </div>

      {/* 5 THEMES + ACTIVE CHAPTER EDITOR */}
      <div className="rounded-3xl bg-white/[0.04] border border-white/12 p-4 space-y-3">
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
          {(Object.keys(LONG_THEMES) as LongThemeKey[]).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setThemeKey(k)}
              className={`py-2 px-2 rounded-xl text-[10px] font-black border ${
                themeKey === k
                  ? "bg-blue-500/25 border-blue-400 text-white"
                  : "bg-white/5 border-white/10 text-white/65"
              }`}
            >
              {LONG_THEMES[k].badge} {isEn ? LONG_THEMES[k].en : LONG_THEMES[k].ar}
            </button>
          ))}
        </div>

        {activeChapter && (
          <div className="rounded-2xl bg-black/35 border border-white/10 p-3 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black text-blue-300">
                ✏️ {isEn ? `Edit Chapter ${safeIdx + 1}` : `تعديل الفصل ${safeIdx + 1}`}
              </span>
              <div className="flex items-center gap-1.5">
                <label className="px-2.5 py-1 rounded-lg bg-white/10 text-[10px] font-bold text-white cursor-pointer">
                  <span>🖼️ {activeChapter.bgImageUrl ? (isEn ? "Change B-Roll" : "تغيير الخلفية") : isEn ? "Add B-Roll Photo" : "صورة خلفية للفصل"}</span>
                  <input type="file" accept="image/*" onChange={handleChapterBgUpload} className="hidden" />
                </label>
                {chapters.length > 1 && (
                  <button
                    type="button"
                    onClick={() => {
                      setChapters((prev) => prev.filter((_, idx) => idx !== safeIdx));
                      setActiveChIdx(Math.max(0, safeIdx - 1));
                    }}
                    className="px-2 py-1 rounded-lg bg-rose-500/20 text-rose-200 text-xs"
                  >
                    🗑️
                  </button>
                )}
              </div>
            </div>

            <input
              type="text"
              value={activeChapter.chapterTitle}
              onChange={(e) =>
                setChapters((prev) =>
                  prev.map((c, i) => (i === safeIdx ? { ...c, chapterTitle: e.target.value } : c))
                )
              }
              className="w-full rounded-xl bg-white/5 border border-white/15 px-3 py-2 text-xs font-bold text-white"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={activeChapter.statHighlight}
                onChange={(e) =>
                  setChapters((prev) =>
                    prev.map((c, i) => (i === safeIdx ? { ...c, statHighlight: e.target.value } : c))
                  )
                }
                placeholder="2026 / 95%"
                className="rounded-xl bg-white/5 border border-white/15 px-3 py-1.5 text-xs font-black text-amber-300"
              />
              <input
                type="text"
                value={activeChapter.statLabel}
                onChange={(e) =>
                  setChapters((prev) =>
                    prev.map((c, i) => (i === safeIdx ? { ...c, statLabel: e.target.value } : c))
                  )
                }
                placeholder={isEn ? "Metric Label" : "وصف الرقم"}
                className="rounded-xl bg-white/5 border border-white/15 px-3 py-1.5 text-xs text-white"
              />
            </div>
            <textarea
              rows={3}
              value={activeChapter.narration}
              onChange={(e) =>
                setChapters((prev) =>
                  prev.map((c, i) => (i === safeIdx ? { ...c, narration: e.target.value } : c))
                )
              }
              className="w-full rounded-xl bg-white/5 border border-white/15 px-3 py-2 text-xs text-white/90"
            />
          </div>
        )}
      </div>

      {/* CONTINUOUS HUMAN NARRATOR & LONG-FORM EXPORT (ZERO MUSIC) */}
      <div className="rounded-3xl bg-gradient-to-br from-emerald-950/55 via-[#0b0d1b] to-blue-950/60 border border-emerald-400/30 p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-black text-white">
            🎙️ {isEn ? "Narrator & Long-Form MP4 Export (Zero Music)" : "الراوي البشري وتصدير الفيديو الطويل (بدون موسيقى)"}
          </h3>
          <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-200 border border-emerald-400/30">
            🔇 NO MUSIC
          </span>
        </div>

        <div className="grid grid-cols-3 gap-1.5">
          <button
            type="button"
            onClick={() => setVoEnabled((v) => !v)}
            className={`py-2 rounded-xl text-[10px] font-black border ${
              voEnabled ? "bg-blue-500/25 border-blue-400 text-blue-100" : "bg-white/5 border-white/10 text-white/50"
            }`}
          >
            🎙️ {isEn ? "Human Voice" : "صوت الراوي"}
          </button>
          <button
            type="button"
            onClick={() => setSubtitlesOn((v) => !v)}
            className={`py-2 rounded-xl text-[10px] font-black border ${
              subtitlesOn ? "bg-amber-500/25 border-amber-400 text-amber-100" : "bg-white/5 border-white/10 text-white/50"
            }`}
          >
            📝 {isEn ? "Subtitles" : "ترجمة أسفل"}
          </button>
          <button
            type="button"
            onClick={() => setSfxEnabled((v) => !v)}
            className={`py-2 rounded-xl text-[10px] font-black border ${
              sfxEnabled ? "bg-cyan-500/25 border-cyan-400 text-cyan-100" : "bg-white/5 border-white/10 text-white/50"
            }`}
          >
            💥 {isEn ? "Chapter SFX" : "مؤثرات الفصول"}
          </button>
        </div>

        {voEnabled && (
          <select
            value={voVoice}
            onChange={(e) => setVoVoice(e.target.value)}
            className="w-full rounded-xl bg-black/45 border border-white/15 px-3 py-2 text-xs text-white"
          >
            {VOICE_LIST.map((v) => (
              <option key={v.id} value={v.id} className="bg-slate-900">
                {isEn ? v.en : v.ar}
              </option>
            ))}
          </select>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <button
            type="button"
            onClick={exportLongFormVideo}
            disabled={exporting}
            className="sm:col-span-2 py-3 rounded-2xl bg-gradient-to-r from-emerald-500 via-blue-500 to-indigo-500 text-white font-black text-xs shadow-xl active:scale-[0.98] disabled:opacity-50"
          >
            {exporting
              ? `🎬 ${exportProgress}%...`
              : isEn
              ? `🎬 Export Full Long-Form Video (${formatTimestamp(totalDur)})`
              : `🎬 تصدير الفيديو الطويل الكامل (${formatTimestamp(totalDur)})`}
          </button>
          <button
            type="button"
            onClick={() => {
              navigator.clipboard?.writeText(buildYoutubePackText());
              setSeoCopied(true);
            }}
            className="py-3 rounded-2xl bg-white/10 border border-white/15 text-white font-bold text-xs"
          >
            {seoCopied ? "✅ تم النسخ" : isEn ? "📋 Copy YT SEO" : "📋 نسخ وصف يوتيوب"}
          </button>
        </div>

        {exporting && (
          <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-emerald-400 to-blue-400 transition-all duration-150"
              style={{ width: `${exportProgress}%` }}
            />
          </div>
        )}

        {statusMsg && <p className="text-xs text-emerald-200 font-bold text-center">{statusMsg}</p>}

        {exportedUrl && (
          <div className="rounded-2xl bg-black/50 border border-emerald-400/40 p-3 space-y-2.5">
            <video src={exportedUrl} controls playsInline className="w-full max-h-[340px] rounded-xl bg-black" />
            <a
              href={exportedUrl}
              download={`wamda-long-video.${exportedExt}`}
              className="block w-full text-center py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-black text-xs shadow-lg"
            >
              ⬇️ {isEn ? `Download Long-Form Video (.${exportedExt.toUpperCase()})` : `تحميل الفيديو الطويل (.${exportedExt.toUpperCase()})`}
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
