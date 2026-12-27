"use client";
import WamdaWhiteboardHyper40 from "./WamdaWhiteboardHyper40";
import React, { useState, useMemo } from "react";
import { triggerHaptic } from "./WamdaDesignSystem30";

export type WBThemeKey30 =
  | "whiteboard"
  | "notebook"
  | "chalkboard"
  | "blueprint"
  | "kraftPaper"
  | "neonGlass";

export interface WhiteboardStarter30 {
  id: string;
  arLabel: string;
  enLabel: string;
  board: WBThemeKey30;
  ratio: "16:9" | "9:16";
  scriptAr: string;
  scriptEn: string;
}

const WHITEBOARD_STARTERS: WhiteboardStarter30[] = [
  {
    id: "reel-viral",
    arLabel: "📱 ريلز شرح 9:16",
    enLabel: "📱 Viral Reel 9:16",
    board: "whiteboard",
    ratio: "9:16",
    scriptAr:
      "ليه 80% من الناس بتنسى اللي بتذاكره بعد يومين؟\n\nالسبب بسيط: القراءة السلبية من غير تطبيق!\n\nالحل هو قاعدة الاسترجاع النشط: اقفل الكتاب واشرح الدرس لنفسك في 3 دقايق.\n\nطبّق الطريقة دي النهاردة وهتشوف فرق مذهل في الحفظ والفهم!",
    scriptEn:
      "Why do 80% of learners forget what they study after 2 days?\n\nPassive rereading tricks your brain without building recall.\n\nUse Active Recall: close the book and explain the concept out loud in 3 minutes.\n\nTry it today and watch your retention skyrocket!",
  },
  {
    id: "classroom",
    arLabel: "🏫 درس تعليمي",
    enLabel: "🏫 Classroom Lesson",
    board: "chalkboard",
    ratio: "16:9",
    scriptAr:
      "أهلاً بكم في درس النهاردة — هنلخّص أهم 3 نقاط في أقل من دقيقتين.\n\nأولاً: افهم الفكرة الأساسية وسبب حدوثها قبل ما تحفظ التفاصيل.\n\nثانياً: اربط كل نقطة بمثال واقعي سهل تفتكره في الامتحان.\n\nثالثاً: حل 3 أسئلة سريعة بعد كل فقرة عشان المعلومة تثبت للأبد.",
    scriptEn:
      "Welcome to today's lesson — let's master the 3 core ideas in under 2 minutes.\n\nFirst: understand why the concept works before memorizing details.\n\nSecond: connect each point to a real-world example.\n\nThird: test yourself with 3 quick questions right after studying.",
  },
  {
    id: "book-summary",
    arLabel: "📖 ملخص كتاب",
    enLabel: "📖 Book Summary",
    board: "notebook",
    ratio: "16:9",
    scriptAr:
      "أهم فكرة من كتاب العادات الذرية في دقيقة واحدة:\n\nتحسّن 1% بس كل يوم يساوي 37 ضعف النتيجة بعد سنة كاملة.\n\nمتستناش الحماس الكبير — صغّر العادة لحد ما تبقى دقيقتين بس.\n\nالاستمرارية الهادئة دايمًا بتكسب المجهود المتقطع!",
    scriptEn:
      "The biggest takeaway from Atomic Habits in 60 seconds:\n\nImproving just 1% every day compounds to 37x growth in a single year.\n\nShrink any new habit down to a 2-minute starting ritual.\n\nQuiet daily consistency always beats occasional bursts of motivation.",
  },
  {
    id: "sales-ad",
    arLabel: "💰 إعلان بالرسم",
    enLabel: "💰 Sales Explainer",
    board: "kraftPaper",
    ratio: "9:16",
    scriptAr:
      "بتضيّع ساعات كل أسبوع في تجهيز إعلانات ومحتوى لصفحتك؟\n\nدلوقتي تقدر تصنع إعلانك كامل بالصوت والرسومات في دقائق من موبايلك.\n\nجودة احترافية، بدون موسيقى، وجاهز للنشر على تيك توك وريلز فورًا.\n\nاضغط على الرابط وابدأ تجربتك الآن!",
    scriptEn:
      "Spending hours every week creating ads and content for your page?\n\nNow you can build complete voiceover explainers right from your phone in minutes.\n\nCrisp studio quality, zero background music, ready for TikTok and Reels.\n\nTap the link and start today!",
  },
  {
    id: "blueprint-tech",
    arLabel: "📐 مخطط تقني",
    enLabel: "📐 Tech Blueprint",
    board: "blueprint",
    ratio: "16:9",
    scriptAr:
      "إزاي بتشتغل منظومة المحتوى الذكي في 4 خطوات واضحة:\n\n1. اختيار فكرة قوية بتحل مشكلة حقيقية عند الجمهور.\n\n2. كتابة سكريبت مختصر بهوك جذاب في أول 3 ثواني.\n\n3. تحويل النص لمشاهد مرئية مرسومة متزامنة مع الصوت البشري.\n\n4. نشر منتظم وتحليل النتائج لتطوير الحلقة الجاية.",
    scriptEn:
      "How a smart content engine works in 4 clear steps:\n\n1. Pick one high-value problem your audience cares about.\n\n2. Write a tight script with a 3-second opening hook.\n\n3. Turn each beat into hand-drawn visuals synced with human voiceover.\n\n4. Publish consistently and iterate based on retention.",
  },
  {
    id: "neon-modern",
    arLabel: "✨ نيون عصري",
    enLabel: "✨ Neon Modern",
    board: "neonGlass",
    ratio: "9:16",
    scriptAr:
      "3 مهارات مطلوبة جداً في 2026 وتقدر تبدأ تتعلمهم من البيت:\n\nالمهارة الأولى: صناعة الفيديوهات القصيرة والمونتاج السريع.\n\nالمهارة الثانية: استخدام أدوات الذكاء الاصطناعي في الشغل اليومي.\n\nالمهارة الثالثة: كتابة المحتوى البيعي الواضح والمقنع.",
    scriptEn:
      "3 high-demand skills in 2026 you can start learning from home:\n\nSkill 1: Short-form video storytelling and rapid editing.\n\nSkill 2: Practical AI workflows for daily productivity.\n\nSkill 3: Clear, persuasive copywriting that converts.",
  },
];

export default function WhiteboardProEngine30({
  isEn,
  scriptText,
  boardKey,
  ratio,
  onApplyStarter,
  onUpdateScript,
}: {
  isEn: boolean;
  scriptText: string;
  boardKey: WBThemeKey30;
  ratio: "16:9" | "9:16";
  onApplyStarter: (starter: WhiteboardStarter30) => void;
  onUpdateScript: (next: string) => void;
}) {
  const [notice, setNotice] = useState<string | null>(null);

  const metrics = useMemo(() => {
    const words = scriptText.trim().split(/\s+/).filter(Boolean).length;
    const paragraphs = scriptText
      .split(/\n+/)
      .map((s) => s.trim())
      .filter(Boolean).length;
    const estSec = Math.max(4, Math.round((words / 125) * 60));
    return { words, paragraphs: Math.max(1, paragraphs), estSec };
  }, [scriptText]);

  const optimizeForHandDraw = () => {
    triggerHaptic("success");
    if (!scriptText.trim()) {
      setNotice(isEn ? "Pick a starter template or paste a script first" : "اختر قالب جاهز أو الصق سكريبت أولاً");
      setTimeout(() => setNotice(null), 2200);
      return;
    }
    const cleaned = scriptText
      .replace(/\[[^\]]*(music|bgm|song|موسيقى|أغنية)[^\]]*\]/gi, "")
      .replace(/\([^)]*(music|bgm|song|موسيقى|أغنية)[^)]*\)/gi, "")
      .replace(/\r\n/g, "\n")
      .replace(/[ \t]+/g, " ")
      .replace(/\n{3,}/g, "\n\n")
      .trim();
    onUpdateScript(cleaned);
    setNotice(
      isEn
        ? "✅ Optimized for crisp hand-drawing & stripped any music cues!"
        : "✅ تم تنسيق السكريبت للرسم باليد بوضوح وتأكيد وضع بدون موسيقى 100%!"
    );
    setTimeout(() => setNotice(null), 2400);
  };

  return (
    <div className="rounded-2xl bg-black/45 border border-amber-400/30 p-3 space-y-2.5">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-1.5">
          <span className="px-2 py-0.5 rounded-lg bg-gradient-to-r from-amber-300 to-amber-500 text-slate-950 text-[10px] font-black">
            WHITEBOARD 3.0
          </span>
          <span className="text-[11px] font-black text-white">
            {isEn ? "1-Tap Board Presets & Optimizer" : "قوالب سبورة جاهزة + منسّق الرسم باليد"}
          </span>
        </div>
        <button
          type="button"
          onClick={optimizeForHandDraw}
          className="px-2.5 py-1 rounded-xl bg-amber-400/20 hover:bg-amber-400/30 border border-amber-400/40 text-amber-200 text-[10px] font-black wamda-press"
        >
          ✨ {isEn ? "Clean for Board" : "تنسيق للسبورة"}
        </button>
      </div>

      {/* Live Metrics Strip */}
      <div className="grid grid-cols-3 gap-1.5 text-center">
        <div className="rounded-xl bg-white/[0.04] border border-white/10 py-1.5 px-1">
          <div className="text-[9.5px] text-white/50 font-bold">
            {isEn ? "Boards" : "عدد اللوحات"}
          </div>
          <div className="text-xs font-black text-amber-300">{metrics.paragraphs}</div>
        </div>
        <div className="rounded-xl bg-white/[0.04] border border-white/10 py-1.5 px-1">
          <div className="text-[9.5px] text-white/50 font-bold">
            {isEn ? "Est. Time" : "مدة الرسم"}
          </div>
          <div className="text-xs font-black text-white">{metrics.estSec}s</div>
        </div>
        <div className="rounded-xl bg-white/[0.04] border border-white/10 py-1.5 px-1">
          <div className="text-[9.5px] text-white/50 font-bold">
            {isEn ? "Active Mode" : "الوضع الحالي"}
          </div>
          <div className="text-xs font-black text-emerald-300">
            {ratio} • 🔇
          </div>
        </div>
      </div>

      {/* 6 Starter Presets */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
        {WHITEBOARD_STARTERS.map((st) => {
          const active = boardKey === st.board && ratio === st.ratio;
          return (
            <button
              key={st.id}
              type="button"
              onClick={() => {
                triggerHaptic("success");
                onApplyStarter(st);
                setNotice(
                  isEn
                    ? `Loaded ${st.enLabel} (${st.ratio})`
                    : `تم تحميل قالب ${st.arLabel} بنجاح ✅`
                );
                setTimeout(() => setNotice(null), 2000);
              }}
              className={`px-2.5 py-2 rounded-xl text-start border text-[10.5px] font-black wamda-press truncate ${
                active
                  ? "bg-amber-400 text-slate-950 border-amber-300"
                  : "bg-white/[0.05] text-white/85 border-white/10 hover:bg-amber-400/15 hover:border-amber-400/35"
              }`}
            >
              {isEn ? st.enLabel : st.arLabel}
            </button>
          );
        })}
      </div>

      {notice && (
        <div className="text-[11px] font-bold text-emerald-300 bg-emerald-500/10 border border-emerald-400/25 rounded-xl px-2.5 py-1.5">
          {notice}
        </div>
      )}

      <WamdaWhiteboardHyper40
        isEn={isEn}
        scriptText={scriptText}
        onUpdateScript={onUpdateScript}
      />
    </div>
  );
}
