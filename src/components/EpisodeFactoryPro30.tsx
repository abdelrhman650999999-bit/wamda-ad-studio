"use client";
import React, { useState, useMemo, useEffect, useRef } from "react";
import { triggerHaptic } from "./WamdaDesignSystem30";
import type { SavedEpisodeProject } from "../lib/brandBrain";

const NICHE_IDEA_PACKS: Array<{
  id: string;
  arLabel: string;
  enLabel: string;
  ideasAr: string[];
  ideasEn: string[];
}> = [
  {
    id: "focus",
    arLabel: "🧠 وعي وتركيز",
    enLabel: "🧠 Focus",
    ideasAr: [
      "ليه بنأجل المذاكرة والشغل حتى وإحنا عارفين إنه مهم؟",
      "قاعدة الـ 5 دقائق اللي هتنهي الكسل والتسويف نهائيًا",
      "إزاي تبطّل تفكير زايد قبل النوم في دقيقتين؟",
    ],
    ideasEn: [
      "Why we procrastinate even on things we truly care about",
      "The 5-minute rule that breaks laziness immediately",
      "How to stop overthinking before sleep in 2 minutes",
    ],
  },
  {
    id: "sales",
    arLabel: "💰 مبيعات ومتاجر",
    enLabel: "💰 E-Commerce",
    ideasAr: [
      "3 أخطاء بتخليك تخسر نص عملاءك في أول 5 ثواني من الإعلان",
      "إزاي تكتب عرض لا يُرفض يخلي العميل يشتري من غير تردد؟",
      "السر اللي بيخلي إعلان بسيط بموبايل يجيب مبيعات أكتر من شركة كبيرة",
    ],
    ideasEn: [
      "3 mistakes losing half your buyers in the first 5 seconds",
      "How to craft an irresistible offer customers act on immediately",
      "Why simple phone ads outperform expensive agency commercials",
    ],
  },
  {
    id: "ai",
    arLabel: "🤖 ذكاء اصطناعي",
    enLabel: "🤖 AI & Tech",
    ideasAr: [
      "5 أدوات ذكاء اصطناعي مجانية هتختصر عليك شغل 4 ساعات في 10 دقائق",
      "إزاي تبدأ قناة يوتيوب كاملة من موبايلك بس بدون ظهور بالوجه؟",
      "المهارة الوحيدة اللي محتاج تتعلمها في 2026 عشان دخلك يتضاعف",
    ],
    ideasEn: [
      "5 free AI tools that turn 4 hours of work into 10 minutes",
      "How to launch a faceless YouTube channel right from your phone",
      "The single skill worth mastering in 2026 to grow your income",
    ],
  },
  {
    id: "deen",
    arLabel: "🌙 إيماني وهادئ",
    enLabel: "🌙 Faith",
    ideasAr: [
      "آية واحدة في القرآن لو فهمتها صح هترتاح من قلق الرزق تمامًا",
      "3 أذكار قصيرة بعد الفجر بتغيّر بركة يومك بالكامل",
      "ليه ربنا بيأخر استجابة الدعاء أحيانًا؟ إجابة تطمّن قلبك",
    ],
    ideasEn: [
      "One Quranic reflection that brings instant peace about provision",
      "3 short morning remembrances that transform your entire day",
      "Finding patience and clarity when prayers take time",
    ],
  },
  {
    id: "lang",
    arLabel: "🎓 إنجليزي وتعلم",
    enLabel: "🎓 English",
    ideasAr: [
      "ليه بتفهم إنجليزي بس بتتجمد لما تيجي تتكلم؟ والحل في 3 خطوات",
      "5 جمل أمريكية يومية بتخلي كلامك طبيعي زي أهل اللغة",
      "خطة 15 دقيقة يوميًا لتحسين الاستماع الأمريكي بدون ملل",
    ],
    ideasEn: [
      "Why you understand English but freeze when speaking — 3-step fix",
      "5 everyday American phrases that make you sound natural",
      "A 15-minute daily listening plan that actually sticks",
    ],
  },
];

export function NicheIdeaMatrix30({
  isEn,
  onPickIdea,
}: {
  isEn: boolean;
  onPickIdea: (text: string) => void;
}) {
  const [nicheId, setNicheId] = useState("focus");
  const activePack = NICHE_IDEA_PACKS.find((n) => n.id === nicheId) || NICHE_IDEA_PACKS[0];
  const ideas = isEn ? activePack.ideasEn : activePack.ideasAr;

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-1.5 overflow-x-auto wamda-no-scrollbar pb-0.5">
        {NICHE_IDEA_PACKS.map((n) => {
          const active = n.id === nicheId;
          return (
            <button
              key={n.id}
              type="button"
              onClick={() => {
                triggerHaptic("tap");
                setNicheId(n.id);
              }}
              className={`shrink-0 px-2.5 py-1 rounded-full text-[10.5px] font-black border wamda-press ${
                active
                  ? "bg-amber-400 text-slate-950 border-amber-300"
                  : "bg-white/[0.05] text-white/75 border-white/10 hover:bg-white/[0.1]"
              }`}
            >
              {isEn ? n.enLabel : n.arLabel}
            </button>
          );
        })}
      </div>
      <div className="flex flex-wrap gap-1.5">
        {ideas.map((q) => (
          <button
            key={q}
            type="button"
            onClick={() => {
              triggerHaptic("success");
              onPickIdea(q);
            }}
            className="text-start text-[11px] font-bold px-3 py-1.5 rounded-2xl bg-white/[0.05] hover:bg-amber-400/20 border border-white/10 hover:border-amber-400/40 text-white/90 wamda-press"
          >
            ✨ {q}
          </button>
        ))}
      </div>
    </div>
  );
}

export function EpisodeProAnalyticsBar30({
  isEn,
  episode,
  onOpenTeleprompter,
  onCopiedAll,
}: {
  isEn: boolean;
  episode: SavedEpisodeProject;
  onOpenTeleprompter: () => void;
  onCopiedAll: () => void;
}) {
  const stats = useMemo(() => {
    const words = episode.script
      .trim()
      .split(/\s+/)
      .filter(Boolean).length;
    const estSec = Math.max(5, Math.round((words / 135) * 60));
    const mins = Math.floor(estSec / 60);
    const secs = estSec % 60;
    const timeLabel = mins > 0 ? `${mins}:${String(secs).padStart(2, "0")}` : `${secs}ث`;

    const hook = (episode.hook || episode.script.slice(0, 90)).trim();
    let hookScore = 62;
    if (/[؟?]/.test(hook)) hookScore += 12;
    if (/\d/.test(hook)) hookScore += 10;
    if (hook.length >= 20 && hook.length <= 120) hookScore += 10;
    if (/ليه|إزاي|السر|وقف|خطأ|قاعدة|why|how|secret|stop/i.test(hook)) hookScore += 6;
    hookScore = Math.min(99, hookScore);

    return { words, timeLabel, hookScore };
  }, [episode.script, episode.hook]);

  const downloadTxtKit = () => {
    triggerHaptic("success");
    const fullText = [
      `=== ${episode.idea} ===`,
      `Format: ${episode.format.toUpperCase()}`,
      `Hook:\n${episode.hook}`,
      `\n--- TITLES ---\n${episode.titles.map((t, i) => `${i + 1}. ${t}`).join("\n")}`,
      `\n--- SCRIPT (Zero Music Broadcast Voiceover) ---\n${episode.script}`,
      `\n--- DESCRIPTION ---\n${episode.description}`,
      episode.timestamps.length > 0 ? `\n--- CHAPTERS ---\n${episode.timestamps.join("\n")}` : "",
      episode.hashtags.length > 0 ? `\n--- HASHTAGS ---\n${episode.hashtags.join(" ")}` : "",
    ]
      .filter(Boolean)
      .join("\n");

    const blob = new Blob([fullText], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `wamda-episode-${Date.now()}.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  };

  const copyCompleteKit = () => {
    triggerHaptic("success");
    const fullText = `${episode.titles[0] || episode.idea}\n\n${episode.script}\n\n${episode.description}\n\n${episode.hashtags.join(" ")}`;
    navigator.clipboard?.writeText(fullText);
    onCopiedAll();
  };

  return (
    <div className="rounded-2xl bg-gradient-to-br from-amber-500/10 via-black/50 to-purple-500/10 border border-amber-400/25 p-3 space-y-2.5">
      <div className="grid grid-cols-3 gap-2 text-center">
        <div className="rounded-xl bg-black/45 border border-white/10 py-2 px-1">
          <div className="text-[10px] text-white/50 font-bold">
            {isEn ? "Words" : "عدد الكلمات"}
          </div>
          <div className="text-sm font-black text-white">{stats.words}</div>
        </div>
        <div className="rounded-xl bg-black/45 border border-white/10 py-2 px-1">
          <div className="text-[10px] text-white/50 font-bold">
            {isEn ? "Voice Duration" : "مدة الإلقاء"}
          </div>
          <div className="text-sm font-black text-amber-300">{stats.timeLabel}</div>
        </div>
        <div className="rounded-xl bg-black/45 border border-white/10 py-2 px-1">
          <div className="text-[10px] text-white/50 font-bold">
            {isEn ? "Hook Power" : "قوة الهوك"}
          </div>
          <div className="text-sm font-black text-emerald-300">{stats.hookScore}%</div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-1.5">
        <button
          type="button"
          onClick={() => {
            triggerHaptic("tap");
            onOpenTeleprompter();
          }}
          className="py-2 px-2 rounded-xl bg-amber-400 text-slate-950 text-[10.5px] font-black wamda-press"
        >
          📺 {isEn ? "Teleprompter" : "وضع الملقّن"}
        </button>
        <button
          type="button"
          onClick={copyCompleteKit}
          className="py-2 px-2 rounded-xl bg-white/[0.08] hover:bg-white/[0.15] border border-white/12 text-[10.5px] font-black text-white wamda-press"
        >
          📋 {isEn ? "Copy Kit" : "نسخ الباقة"}
        </button>
        <button
          type="button"
          onClick={downloadTxtKit}
          className="py-2 px-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/35 text-[10.5px] font-black text-emerald-200 wamda-press"
        >
          ⬇️ {isEn ? "Save .TXT" : "حفظ .TXT"}
        </button>
      </div>
    </div>
  );
}

export function EpisodeTeleprompterModal30({
  open,
  isEn,
  script,
  title,
  onClose,
}: {
  open: boolean;
  isEn: boolean;
  script: string;
  title: string;
  onClose: () => void;
}) {
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(2);
  const [fontSize, setFontSize] = useState(26);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open || !playing) return;
    const id = window.setInterval(() => {
      if (scrollRef.current) {
        scrollRef.current.scrollTop += speed;
      }
    }, 45);
    return () => window.clearInterval(id);
  }, [open, playing, speed]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/95 flex flex-col">
      <div className="p-3.5 border-b border-white/10 flex items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="text-xs font-black text-amber-300">
            📺 {isEn ? "Wamda Broadcast Teleprompter 3.0" : "الملقّن التلفزيوني للتصوير 3.0"}
          </div>
          <div className="text-[11px] text-white/50 truncate">{title}</div>
        </div>
        <button
          type="button"
          onClick={() => {
            setPlaying(false);
            onClose();
          }}
          className="px-3 py-1.5 rounded-xl bg-white/10 text-xs font-black text-white wamda-press"
        >
          {isEn ? "Close" : "إغلاق"}
        </button>
      </div>

      {/* Center reading guide line */}
      <div className="relative flex-1 overflow-hidden">
        <div className="pointer-events-none absolute inset-x-0 top-1/3 h-14 border-y border-amber-400/35 bg-amber-400/[0.04]" />
        <div
          ref={scrollRef}
          dir={isEn ? "ltr" : "rtl"}
          className="h-full overflow-y-auto px-6 py-24 text-center font-extrabold text-white leading-relaxed whitespace-pre-wrap"
          style={{ fontSize: `${fontSize}px` }}
        >
          {script}
          <div className="h-48" />
        </div>
      </div>

      <div className="p-3.5 border-t border-white/10 bg-[#08090f] space-y-2.5">
        <div className="flex items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => {
              triggerHaptic("tap");
              setPlaying((p) => !p);
            }}
            className="px-6 py-2.5 rounded-2xl wamda-gold-btn text-xs font-black wamda-press"
          >
            {playing ? (isEn ? "⏸ Pause" : "⏸ إيقاف مؤقت") : isEn ? "▶ Start Scroll" : "▶ ابدأ التمرير"}
          </button>
          <button
            type="button"
            onClick={() => {
              if (scrollRef.current) scrollRef.current.scrollTop = 0;
              setPlaying(false);
            }}
            className="px-4 py-2.5 rounded-2xl bg-white/10 text-xs font-black text-white wamda-press"
          >
            ↺ {isEn ? "Top" : "البداية"}
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3 text-[11px] text-white/75 max-w-md mx-auto">
          <label className="flex flex-col gap-1">
            <span>{isEn ? `Speed: ${speed}x` : `السرعة: ${speed}`}</span>
            <input
              type="range"
              min={1}
              max={6}
              value={speed}
              onChange={(e) => setSpeed(Number(e.target.value))}
              className="accent-amber-400"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span>{isEn ? `Font: ${fontSize}px` : `حجم الخط: ${fontSize}`}</span>
            <input
              type="range"
              min={18}
              max={42}
              value={fontSize}
              onChange={(e) => setFontSize(Number(e.target.value))}
              className="accent-amber-400"
            />
          </label>
        </div>
      </div>
    </div>
  );
}
