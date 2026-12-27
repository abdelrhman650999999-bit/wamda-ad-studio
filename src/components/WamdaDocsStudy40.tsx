"use client";
import WamdaBusinessDocs40 from "./WamdaBusinessDocs40";
import React, { useEffect, useState } from "react";

interface Props {
  isEn?: boolean;
}

type StudyTab = "slides" | "quiz" | "mindmap" | "flashcards" | "cv";

interface QuizItem {
  id: string;
  q: string;
  options: [string, string, string, string];
  correct: number;
  note: string;
}

interface Flashcard {
  id: string;
  front: string;
  back: string;
  box: 1 | 2 | 3;
}

const DEFAULT_QUIZ_AR: QuizItem[] = [
  {
    id: "q1",
    q: "ما هو العامل الأهم لزيادة معدل النقر (CTR) في أول 3 ثوانٍ من الإعلان؟",
    options: ["الخطاف البصري واللفظي الواضح", "تطويل المقدمة الترحيبية", "إضافة نصوص كثيرة على الشاشة", "تأخير ذكر المشكلة للنهاية"],
    correct: 0,
    note: "أول 3 ثوانٍ تحدد استمرار المشاهد عبر خطاف مباشر يلمس مشكلته.",
  },
  {
    id: "q2",
    q: "أي نظام مراجعة يضاعف تثبيت المعلومات في الذاكرة طويلة المدى؟",
    options: ["القراءة السريعة لمرة واحدة", "التكرار المتباعد (Spaced Repetition)", "الحفظ ليلة الامتحان فقط", "نسخ الدرس بدون فهم"],
    correct: 1,
    note: "نظام لايتنر للتكرار المتباعد يعيد البطاقات الصعبة بوتيرة أعلى.",
  },
  {
    id: "q3",
    q: "ما هي القاعدة الأساسية لتنسيق سيرة ذاتية متوافقة مع أنظمة ATS؟",
    options: ["استخدام جداول معقدة وصور كثيرة", "عمود واحد واضح وعناوين قياسية وكلمات مفتاحية", "كتابة السيرة بالكامل كصورة PNG", "إخفاء المهارات في الهوامش"],
    correct: 1,
    note: "أنظمة ATS تقرأ النص الخطي بعمود واحد بدقة أعلى بكثير.",
  },
];

const DEFAULT_CARDS_AR: Flashcard[] = [
  { id: "c1", front: "ما هو نظام لايتنر (Leitner System)؟", back: "طريقة مراجعة بالبطاقات تنقل المعلومة المتقنة لصندوق أبعد وتعيد الصعبة للصندوق الأول.", box: 1 },
  { id: "c2", front: "قاعدة 6×6 في العروض التقديمية", back: "لا تزيد عن 6 نقاط في الشريحة و6 كلمات في كل نقطة لسهولة القراءة والتركيز.", box: 1 },
  { id: "c3", front: "ما معنى سيرة ذاتية ATS-Friendly؟", back: "سيرة ذاتية منظمة نصياً بعمود واحد وكلمات مفتاحية دقيقة لتمر من برامج الفرز الآلي.", box: 2 },
];

const STORAGE_CARDS_KEY = "wamda40_leitner_cards_v1";

export default function WamdaDocsStudy40({ isEn = false }: Props) {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<StudyTab>("slides");
  const [toast, setToast] = useState("");

  // Phase 61: Text-to-Slides Outline
  const [rawText, setRawText] = useState(
    isEn
      ? "Digital Marketing Fundamentals\nUnderstand your audience pain points before writing copy.\nBuild a clear offer with strong proof and simple CTA.\nMeasure click-through rate and conversion daily.\nOptimize weak steps weekly for steady growth."
      : "أساسيات المذاكرة الذكية وإنتاج المحتوى التعليمي\nتقسيم الدرس إلى وحدات قصيرة لا تتجاوز 25 دقيقة تركيز.\nتحويل الفقرات الطويلة إلى نقاط وعناوين بصرية واضحة.\nاستخدام الخرائط الذهنية لربط الأسباب والنتائج بسرعة.\nاختبار النفس بأسئلة اختيار من متعدد بعد كل وحدة."
  );
  const [slideCount, setSlideCount] = useState(5);

  // Phase 62: Interactive Quiz Auto-Grader
  const [quiz, setQuiz] = useState<QuizItem[]>(DEFAULT_QUIZ_AR);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [newQ, setNewQ] = useState("");
  const [newOpts, setNewOpts] = useState<[string, string, string, string]>(["", "", "", ""]);
  const [newCorrect, setNewCorrect] = useState(0);

  // Phase 63: Mind Map PNG Builder
  const [mmCenter, setMmCenter] = useState(isEn ? "Wamda Study Plan" : "خطة التفوق الدراسي");
  const [mmBranches, setMmBranches] = useState(
    isEn
      ? "Core Concepts\nDaily Practice\nMind Maps\nTimed Quizzes\nSpaced Review\nRest & Focus"
      : "فهم المفاهيم\nتلخيص بالنقاط\nخرائط ذهنية\nاختبارات قصيرة\nمراجعة متباعدة\nنوم وتركيز"
  );
  const [mmTheme, setMmTheme] = useState<"indigo" | "emerald" | "amber">("indigo");

  // Phase 64: Spaced-Repetition Flashcards
  const [cards, setCards] = useState<Flashcard[]>(DEFAULT_CARDS_AR);
  const [cardIdx, setCardIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [newFront, setNewFront] = useState("");
  const [newBack, setNewBack] = useState("");

  // Phase 65: ATS CV Builder
  const [cvName, setCvName] = useState(isEn ? "Ahmed Mohamed" : "أحمد محمد علي");
  const [cvRole, setCvRole] = useState(isEn ? "Digital Marketing Specialist" : "أخصائي تسويق رقمي ومحتوى");
  const [cvContact, setCvContact] = useState("Cairo, Egypt | email@example.com | +20 100 000 0000");
  const [cvSummary, setCvSummary] = useState(
    isEn
      ? "Results-focused specialist experienced in content strategy, paid social planning, and clear visual reporting."
      : "متخصص في تخطيط الحملات الإعلانية وكتابة المحتوى البيعي وتحليل الأداء مع قدرة عالية على تنظيم المشاريع والالتزام بالمواعيد."
  );
  const [cvExp, setCvExp] = useState(
    isEn
      ? "Content & Ad Strategist — Studio X (2024–Present): Built structured ad campaigns and landing pages.\nMarketing Coordinator — Brand Y (2022–2024): Managed weekly content calendars and customer replies."
      : "أخصائي محتوى وإعلانات — شركة X (2024–الآن): إعداد خطط المحتوى والصفحات البيعية وتقارير الأداء.\nمنسق تسويق — متجر Y (2022–2024): إدارة جدول النشر الأسبوعي والرد على استفسارات العملاء."
  );
  const [cvSkills, setCvSkills] = useState(
    isEn
      ? "Copywriting, Campaign Planning, Landing Pages, Analytics, Arabic/English Content, Presentation Design"
      : "كتابة المحتوى الإعلاني، تخطيط الحملات، تحليل المنافسين، تصميم العروض التقديمية، إدارة المتاجر، Excel و Google Docs"
  );
  const [cvEdu, setCvEdu] = useState(isEn ? "Bachelor's Degree — Cairo University" : "بكالوريوس — جامعة القاهرة");

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_CARDS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) setCards(parsed);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const persistCards = (next: Flashcard[]) => {
    setCards(next);
    try {
      localStorage.setItem(STORAGE_CARDS_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const flash = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2600);
  };

  // Phase 61: Build Slides Outline
  const buildSlides = () => {
    const lines = rawText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    const title = lines[0] || (isEn ? "Untitled Deck" : "عرض تقديمي بدون عنوان");
    const body = lines.slice(1);
    const total = Math.max(3, Math.min(10, slideCount));
    const slides: { num: number; heading: string; bullets: string[] }[] = [];
    slides.push({
      num: 1,
      heading: title,
      bullets: [
        isEn ? "Clear opening hook & main objective" : "مقدمة سريعة والهدف الأساسي من العرض",
        isEn ? "Key agenda overview" : "محاور العرض باختصار",
      ],
    });
    const innerCount = total - 2;
    for (let i = 0; i < innerCount; i++) {
      const item = body[i % Math.max(1, body.length)] || (isEn ? `Key Point ${i + 1}` : `المحور رقم ${i + 1}`);
      slides.push({
        num: i + 2,
        heading: isEn ? `Slide ${i + 2}: Core Insight` : `شريحة ${i + 2}: محور رئيسي`,
        bullets: [
          item,
          isEn ? "Practical real-world example" : "مثال تطبيقي مباشر من الواقع",
          isEn ? "Actionable takeaway for audience" : "خطوة عملية يمكن تنفيذها فوراً",
        ],
      });
    }
    slides.push({
      num: total,
      heading: isEn ? "Summary & Next Action" : "الخلاصة والخطوة التالية",
      bullets: [
        isEn ? "Recap top 3 takeaways" : "تلخيص أهم 3 نقاط في العرض",
        isEn ? "Clear call-to-action or Q&A" : "دعوة واضحة لاتخاذ خطوة أو فتح الأسئلة",
      ],
    });
    return slides;
  };

  const slidesOutline = buildSlides();

  const exportSlidesMd = () => {
    const md = slidesOutline
      .map((s) => `## ${s.num}. ${s.heading}\n` + s.bullets.map((b) => `- ${b}`).join("\n"))
      .join("\n\n");
    const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "wamda-slides-outline.md";
    a.click();
    URL.revokeObjectURL(url);
    flash(isEn ? "Slides outline (.md) downloaded!" : "تم تحميل مخطط السلايدز (.md) بنجاح!");
  };

  // Phase 62: Quiz handlers
  const quizScore = quiz.reduce((acc, q) => acc + (answers[q.id] === q.correct ? 1 : 0), 0);

  const addQuizQuestion = () => {
    if (!newQ.trim() || newOpts.some((o) => !o.trim())) {
      flash(isEn ? "Fill question and all 4 options" : "اكتب السؤال والـ 4 اختيارات أولاً");
      return;
    }
    const item: QuizItem = {
      id: `q_${Date.now()}`,
      q: newQ.trim(),
      options: [newOpts[0].trim(), newOpts[1].trim(), newOpts[2].trim(), newOpts[3].trim()],
      correct: newCorrect,
      note: isEn ? "Custom added question." : "سؤال مضاف يدوياً للمراجعة.",
    };
    setQuiz((prev) => [...prev, item]);
    setNewQ("");
    setNewOpts(["", "", "", ""]);
    setSubmitted(false);
    flash(isEn ? "Question added!" : "تمت إضافة السؤال للاختبار!");
  };

  // Phase 63: Export Mind Map PNG
  const exportMindMapPng = () => {
    const branches = mmBranches
      .split(/\r?\n/)
      .map((b) => b.trim())
      .filter(Boolean)
      .slice(0, 6);
    if (branches.length === 0) return;

    const canvas = document.createElement("canvas");
    canvas.width = 1200;
    canvas.height = 800;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const palettes = {
      indigo: { bg1: "#0f172a", bg2: "#1e1b4b", center: "#6366f1", node: "#312e81", stroke: "#a5b4fc" },
      emerald: { bg1: "#022c22", bg2: "#064e3b", center: "#10b981", node: "#065f46", stroke: "#6ee7b7" },
      amber: { bg1: "#1c1917", bg2: "#451a03", center: "#f59e0b", node: "#78350f", stroke: "#fcd34d" },
    };
    const pal = palettes[mmTheme];

    const grad = ctx.createLinearGradient(0, 0, 1200, 800);
    grad.addColorStop(0, pal.bg1);
    grad.addColorStop(1, pal.bg2);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1200, 800);

    const cx = 600;
    const cy = 400;
    const rx = 380;
    const ry = 250;

    branches.forEach((label, idx) => {
      const angle = (Math.PI * 2 * idx) / branches.length - Math.PI / 2;
      const bx = cx + Math.cos(angle) * rx;
      const by = cy + Math.sin(angle) * ry;

      ctx.strokeStyle = pal.stroke;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.quadraticCurveTo((cx + bx) / 2, cy, bx, by);
      ctx.stroke();

      const nw = 250;
      const nh = 74;
      ctx.fillStyle = pal.node;
      ctx.strokeStyle = pal.stroke;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(bx - nw / 2, by - nh / 2, nw, nh, 18);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 22px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(label.slice(0, 24), bx, by);
    });

    // Center node
    ctx.fillStyle = pal.center;
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(cx - 170, cy - 55, 340, 110, 28);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 28px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(mmCenter.slice(0, 26), cx, cy);

    ctx.fillStyle = "rgba(255,255,255,0.55)";
    ctx.font = "bold 16px sans-serif";
    ctx.fillText("Wamda 4.0 Mind Map Studio", 600, 765);

    const link = document.createElement("a");
    link.download = "wamda-mindmap-hd.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
    flash(isEn ? "Mind Map PNG (1200×800) downloaded!" : "تم تحميل الخريطة الذهنية PNG بجودة HD!");
  };

  // Phase 64: Flashcards handlers
  const activeCard = cards[cardIdx % Math.max(1, cards.length)];
  const masteredCount = cards.filter((c) => c.box === 3).length;

  const rateCard = (knew: boolean) => {
    if (!activeCard) return;
    const next = cards.map((c) => {
      if (c.id !== activeCard.id) return c;
      const nextBox: 1 | 2 | 3 = knew ? (c.box === 1 ? 2 : 3) : 1;
      return { ...c, box: nextBox };
    });
    persistCards(next);
    setFlipped(false);
    setCardIdx((prev) => (prev + 1) % next.length);
  };

  const addFlashcard = () => {
    if (!newFront.trim() || !newBack.trim()) return;
    const next: Flashcard[] = [
      ...cards,
      { id: `c_${Date.now()}`, front: newFront.trim(), back: newBack.trim(), box: 1 },
    ];
    persistCards(next);
    setNewFront("");
    setNewBack("");
    flash(isEn ? "Flashcard saved!" : "تم حفظ البطاقة في صندوق المراجعة!");
  };

  // Phase 65: ATS CV HTML/Print Export
  const buildCvHtml = () => {
    const dir = isEn ? "ltr" : "rtl";
    const expItems = cvExp
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean)
      .map((l) => `<li>${l.replace(/</g, "&lt;")}</li>`)
      .join("");
    const safe = (s: string) => s.replace(/</g, "&lt;");
    return `<!DOCTYPE html>
<html lang="${isEn ? "en" : "ar"}" dir="${dir}">
<head>
<meta charset="UTF-8" />
<title>${safe(cvName)} - ATS CV</title>
<style>
  body { font-family: Arial, Tahoma, sans-serif; color: #111827; max-width: 780px; margin: 24px auto; padding: 24px; line-height: 1.6; }
  h1 { margin: 0; font-size: 26px; }
  .role { font-size: 16px; font-weight: bold; color: #374151; margin: 4px 0; }
  .contact { font-size: 13px; color: #4b5563; border-bottom: 2px solid #111827; padding-bottom: 10px; margin-bottom: 16px; }
  h2 { font-size: 15px; text-transform: uppercase; border-bottom: 1px solid #d1d5db; padding-bottom: 4px; margin-top: 18px; }
  ul { padding-inline-start: 20px; margin: 8px 0; }
  li { margin-bottom: 6px; font-size: 14px; }
  p { font-size: 14px; margin: 6px 0; }
  @media print { body { margin: 0; padding: 12px; } }
</style>
</head>
<body>
  <h1>${safe(cvName)}</h1>
  <div class="role">${safe(cvRole)}</div>
  <div class="contact">${safe(cvContact)}</div>
  <h2>${isEn ? "Professional Summary" : "الملخص المهني"}</h2>
  <p>${safe(cvSummary)}</p>
  <h2>${isEn ? "Experience" : "الخبرات العملية"}</h2>
  <ul>${expItems}</ul>
  <h2>${isEn ? "Core Skills" : "المهارات الأساسية"}</h2>
  <p>${safe(cvSkills)}</p>
  <h2>${isEn ? "Education" : "التعليم"}</h2>
  <p>${safe(cvEdu)}</p>
</body>
</html>`;
  };

  const printAtsCv = () => {
    const html = buildCvHtml();
    const w = window.open("", "_blank");
    if (w) {
      w.document.open();
      w.document.write(html);
      w.document.close();
      setTimeout(() => w.print(), 300);
      flash(isEn ? "ATS CV opened for PDF print!" : "تم فتح السيرة الذاتية ATS للطباعة كـ PDF!");
    } else {
      const blob = new Blob([html], { type: "text/html;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "wamda-ats-cv.html";
      a.click();
      URL.revokeObjectURL(url);
      flash(isEn ? "ATS CV HTML downloaded!" : "تم تحميل ملف السيرة الذاتية ATS بنجاح!");
    }
  };

  return (
    <div className="mt-2 rounded-2xl bg-slate-950/75 border border-indigo-400/35 p-3 space-y-2.5">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-1.5">
          <span className="px-2 py-0.5 rounded-lg bg-gradient-to-r from-indigo-500 to-cyan-400 text-slate-950 text-[10px] font-black">
            WAMDA 4.0 STUDY
          </span>
          <span className="text-[11px] font-black text-white">
            {isEn
              ? "Docs, Quiz, MindMap, Flashcards & ATS CV (Phases 61–70 — Track 7 Complete)"
              : "استوديو المستندات والمذاكرة والـ CV (المراحل 61–70 — المسار السابع 100%)"}
          </span>
        </div>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="px-2.5 py-1 rounded-xl bg-indigo-500/20 hover:bg-indigo-500/35 border border-indigo-400/40 text-indigo-100 text-[10.5px] font-black"
        >
          {open ? (isEn ? "Hide ▲" : "إخفاء ▲") : isEn ? "Open Pack 13 ▼" : "فتح الحزمة 13 ▼"}
        </button>
      </div>

      {toast && (
        <div className="px-2.5 py-1.5 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-[11px] font-bold">
          {toast}
        </div>
      )}

      {open && (
        <div className="space-y-3 pt-1">
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
            {(
              [
                ["slides", isEn ? "📊 Slides" : "📊 سلايدز"],
                ["quiz", isEn ? "📝 Auto Quiz" : "📝 اختبار فوري"],
                ["mindmap", isEn ? "🧠 MindMap PNG" : "🧠 خريطة PNG"],
                ["flashcards", isEn ? "🃏 Leitner" : "🃏 بطاقات لايتنر"],
                ["cv", isEn ? "📄 ATS CV PDF" : "📄 سيرة ATS"],
              ] as [StudyTab, string][]
            ).map(([k, label]) => (
              <button
                key={k}
                type="button"
                onClick={() => setTab(k)}
                className={`px-2 py-1.5 rounded-xl text-[10.5px] font-black border ${
                  tab === k
                    ? "bg-indigo-500/35 border-cyan-300/60 text-white"
                    : "bg-white/[0.04] border-white/10 text-white/75 hover:bg-white/10"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {tab === "slides" && (
            <div className="space-y-2">
              <textarea
                value={rawText}
                onChange={(e) => setRawText(e.target.value)}
                rows={4}
                className="w-full rounded-xl bg-black/50 border border-white/15 p-2 text-[11.5px] text-white"
                placeholder={isEn ? "Paste notes or PDF text..." : "الصق نص الدرس أو المذكرة هنا..."}
              />
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <label className="text-[11px] text-indigo-200 font-bold flex items-center gap-2">
                  {isEn ? "Slides:" : "عدد الشرائح:"}
                  <input
                    type="number"
                    min={3}
                    max={10}
                    value={slideCount}
                    onChange={(e) => setSlideCount(Number(e.target.value) || 5)}
                    className="w-14 rounded-lg bg-black/60 border border-white/20 px-2 py-0.5 text-white text-center"
                  />
                </label>
                <button
                  type="button"
                  onClick={exportSlidesMd}
                  className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-indigo-500 to-cyan-400 text-slate-950 text-[11px] font-black"
                >
                  {isEn ? "Download Outline (.md)" : "تحميل مخطط السلايدز (.md)"}
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-56 overflow-y-auto">
                {slidesOutline.map((s) => (
                  <div key={s.num} className="rounded-xl bg-white/[0.04] border border-white/10 p-2 space-y-1">
                    <div className="text-[11px] font-black text-cyan-200">
                      {s.num}. {s.heading}
                    </div>
                    <ul className="list-disc ps-4 text-[10.5px] text-white/80 space-y-0.5">
                      {s.bullets.map((b, i) => (
                        <li key={i}>{b}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === "quiz" && (
            <div className="space-y-2.5">
              {quiz.map((item, idx) => (
                <div key={item.id} className="rounded-xl bg-white/[0.04] border border-white/10 p-2.5 space-y-1.5">
                  <div className="text-[11.5px] font-black text-white">
                    {idx + 1}. {item.q}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1">
                    {item.options.map((opt, oi) => {
                      const picked = answers[item.id] === oi;
                      const isRight = submitted && oi === item.correct;
                      const isWrong = submitted && picked && oi !== item.correct;
                      return (
                        <button
                          key={oi}
                          type="button"
                          onClick={() => setAnswers((p) => ({ ...p, [item.id]: oi }))}
                          className={`px-2 py-1.5 rounded-lg text-start text-[10.5px] font-bold border ${
                            isRight
                              ? "bg-emerald-500/30 border-emerald-400 text-emerald-100"
                              : isWrong
                              ? "bg-rose-500/30 border-rose-400 text-rose-100"
                              : picked
                              ? "bg-indigo-500/35 border-indigo-300 text-white"
                              : "bg-black/40 border-white/10 text-white/80"
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {submitted && <div className="text-[10px] text-cyan-200/90 font-bold">💡 {item.note}</div>}
                </div>
              ))}
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={() => setSubmitted(true)}
                  className="px-3 py-1.5 rounded-xl bg-emerald-400 text-slate-950 text-[11px] font-black"
                >
                  {isEn ? "Grade Exam Now" : "تصحيح الاختبار فوراً"}
                </button>
                {submitted && (
                  <span className="text-[12px] font-black text-amber-300">
                    {isEn ? "Score:" : "النتيجة:"} {quizScore} / {quiz.length} (
                    {Math.round((quizScore / Math.max(1, quiz.length)) * 100)}%)
                  </span>
                )}
              </div>
              <div className="rounded-xl bg-black/40 border border-white/10 p-2 space-y-1.5">
                <div className="text-[10.5px] font-black text-indigo-200">
                  {isEn ? "+ Add Custom Question" : "+ أضف سؤال جديد للاختبار"}
                </div>
                <input
                  value={newQ}
                  onChange={(e) => setNewQ(e.target.value)}
                  placeholder={isEn ? "Question text..." : "نص السؤال..."}
                  className="w-full rounded-lg bg-black/50 border border-white/15 px-2 py-1 text-[11px] text-white"
                />
                <div className="grid grid-cols-2 gap-1">
                  {newOpts.map((val, i) => (
                    <input
                      key={i}
                      value={val}
                      onChange={(e) => {
                        const copy: [string, string, string, string] = [...newOpts] as [string, string, string, string];
                        copy[i] = e.target.value;
                        setNewOpts(copy);
                      }}
                      placeholder={`${isEn ? "Option" : "اختيار"} ${i + 1}`}
                      className="rounded-lg bg-black/50 border border-white/15 px-2 py-1 text-[10.5px] text-white"
                    />
                  ))}
                </div>
                <div className="flex items-center justify-between gap-2">
                  <select
                    value={newCorrect}
                    onChange={(e) => setNewCorrect(Number(e.target.value))}
                    className="rounded-lg bg-black/60 border border-white/15 px-2 py-1 text-[10.5px] text-white"
                  >
                    {[0, 1, 2, 3].map((i) => (
                      <option key={i} value={i}>
                        {isEn ? `Correct: Option ${i + 1}` : `الإجابة الصحيحة: اختيار ${i + 1}`}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={addQuizQuestion}
                    className="px-2.5 py-1 rounded-lg bg-indigo-500 text-white text-[10.5px] font-black"
                  >
                    {isEn ? "Add" : "إضافة"}
                  </button>
                </div>
              </div>
            </div>
          )}

          {tab === "mindmap" && (
            <div className="space-y-2">
              <input
                value={mmCenter}
                onChange={(e) => setMmCenter(e.target.value)}
                placeholder={isEn ? "Central Topic" : "العنوان المركزي للخريطة"}
                className="w-full rounded-xl bg-black/50 border border-white/15 px-2.5 py-1.5 text-[11.5px] text-white font-bold"
              />
              <textarea
                value={mmBranches}
                onChange={(e) => setMmBranches(e.target.value)}
                rows={4}
                placeholder={isEn ? "One branch per line (up to 6)" : "اكتب كل فرع في سطر (حتى 6 فروع)"}
                className="w-full rounded-xl bg-black/50 border border-white/15 p-2 text-[11px] text-white"
              />
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex gap-1.5">
                  {(["indigo", "emerald", "amber"] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setMmTheme(t)}
                      className={`px-2.5 py-1 rounded-lg text-[10.5px] font-black border ${
                        mmTheme === t ? "bg-white text-slate-950 border-white" : "bg-black/40 text-white/80 border-white/15"
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={exportMindMapPng}
                  className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-cyan-400 to-indigo-400 text-slate-950 text-[11px] font-black"
                >
                  {isEn ? "Export HD Mind Map PNG" : "تصدير خريطة ذهنية PNG (HD)"}
                </button>
              </div>
            </div>
          )}

          {tab === "flashcards" && activeCard && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-[10.5px] font-bold text-indigo-200">
                <span>
                  {isEn ? `Box ${activeCard.box} / 3` : `صندوق لايتنر ${activeCard.box} من 3`}
                </span>
                <span>
                  {isEn
                    ? `Mastered: ${masteredCount}/${cards.length}`
                    : `متقنة: ${masteredCount} من ${cards.length}`}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setFlipped((f) => !f)}
                className="w-full min-h-[100px] rounded-2xl bg-gradient-to-br from-indigo-900/60 to-slate-900 border border-indigo-300/40 p-4 text-center space-y-1.5"
              >
                <div className="text-[10px] font-black text-cyan-300">
                  {flipped ? (isEn ? "ANSWER" : "الإجابة") : isEn ? "QUESTION (TAP TO FLIP)" : "السؤال (اضغط لقلب البطاقة)"}
                </div>
                <div className="text-[13px] font-black text-white">
                  {flipped ? activeCard.back : activeCard.front}
                </div>
              </button>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => rateCard(false)}
                  className="py-1.5 rounded-xl bg-rose-500/25 border border-rose-400/50 text-rose-100 text-[11px] font-black"
                >
                  {isEn ? "Review Again (Box 1)" : "راجعها تاني (صندوق 1)"}
                </button>
                <button
                  type="button"
                  onClick={() => rateCard(true)}
                  className="py-1.5 rounded-xl bg-emerald-500/25 border border-emerald-400/50 text-emerald-100 text-[11px] font-black"
                >
                  {isEn ? "I Know It (Level Up)" : "أتقنتها (ترقية الصندوق)"}
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
                <input
                  value={newFront}
                  onChange={(e) => setNewFront(e.target.value)}
                  placeholder={isEn ? "New front..." : "سؤال بطاقة جديدة..."}
                  className="rounded-lg bg-black/50 border border-white/15 px-2 py-1 text-[10.5px] text-white"
                />
                <input
                  value={newBack}
                  onChange={(e) => setNewBack(e.target.value)}
                  placeholder={isEn ? "New answer..." : "الإجابة..."}
                  className="rounded-lg bg-black/50 border border-white/15 px-2 py-1 text-[10.5px] text-white"
                />
                <button
                  type="button"
                  onClick={addFlashcard}
                  className="rounded-lg bg-indigo-500 text-white text-[10.5px] font-black py-1"
                >
                  {isEn ? "+ Add Card" : "+ إضافة بطاقة"}
                </button>
              </div>
            </div>
          )}

          {tab === "cv" && (
            <div className="space-y-1.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                <input
                  value={cvName}
                  onChange={(e) => setCvName(e.target.value)}
                  placeholder={isEn ? "Full Name" : "الاسم الكامل"}
                  className="rounded-lg bg-black/50 border border-white/15 px-2 py-1 text-[11px] text-white"
                />
                <input
                  value={cvRole}
                  onChange={(e) => setCvRole(e.target.value)}
                  placeholder={isEn ? "Target Job Title" : "المسمى الوظيفي المستهدف"}
                  className="rounded-lg bg-black/50 border border-white/15 px-2 py-1 text-[11px] text-white"
                />
              </div>
              <input
                value={cvContact}
                onChange={(e) => setCvContact(e.target.value)}
                placeholder={isEn ? "City | Email | Phone" : "المدينة | البريد | الهاتف"}
                className="w-full rounded-lg bg-black/50 border border-white/15 px-2 py-1 text-[11px] text-white"
              />
              <textarea
                value={cvSummary}
                onChange={(e) => setCvSummary(e.target.value)}
                rows={2}
                placeholder={isEn ? "Professional summary" : "الملخص المهني"}
                className="w-full rounded-lg bg-black/50 border border-white/15 p-2 text-[11px] text-white"
              />
              <textarea
                value={cvExp}
                onChange={(e) => setCvExp(e.target.value)}
                rows={2}
                placeholder={isEn ? "Experience (one item per line)" : "الخبرات (كل خبرة في سطر)"}
                className="w-full rounded-lg bg-black/50 border border-white/15 p-2 text-[11px] text-white"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                <input
                  value={cvSkills}
                  onChange={(e) => setCvSkills(e.target.value)}
                  placeholder={isEn ? "Skills" : "المهارات"}
                  className="rounded-lg bg-black/50 border border-white/15 px-2 py-1 text-[11px] text-white"
                />
                <input
                  value={cvEdu}
                  onChange={(e) => setCvEdu(e.target.value)}
                  placeholder={isEn ? "Education" : "التعليم"}
                  className="rounded-lg bg-black/50 border border-white/15 px-2 py-1 text-[11px] text-white"
                />
              </div>
              <button
                type="button"
                onClick={printAtsCv}
                className="w-full py-2 rounded-xl bg-gradient-to-r from-amber-300 to-emerald-300 text-slate-950 text-[11.5px] font-black"
              >
                {isEn ? "Print / Save ATS CV as PDF" : "طباعة / حفظ السيرة الذاتية ATS بصيغة PDF"}
              </button>
            </div>
          )}
        </div>
      )}
          <WamdaBusinessDocs40 isEn={isEn} />
    </div>
  );
}
