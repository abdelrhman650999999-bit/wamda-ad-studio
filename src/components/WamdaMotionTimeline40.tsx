"use client";

import React, { useState } from "react";

interface WamdaMotionTimeline40Props {
  isEn: boolean;
  scriptText: string;
  onUpdateScript: (next: string) => void;
}

const INFOGRAPHIC_TEMPLATES = [
  {
    label: "📚 ملخص كتاب 60ث",
    script:
      "[مؤثر صوتي: Whoosh نقي]\nأهم 3 أفكار من كتاب النهاردة في دقيقة واحدة:\n1. الفكرة الأولى: ركّز على عادة صغيرة يومية بدل تغيير مفاجئ.\n2. الفكرة الثانية: قيس التقدم أسبوعياً عشان تحافظ على الاستمرارية.\n3. الفكرة الثالثة: طبّق فكرة واحدة فوراً النهاردة.\nاحفظ الفيديو عشان ترجعله!",
  },
  {
    label: "⚡ خبر تقني سريع",
    script:
      "[مؤثر صوتي: Click نقي]\nتحديث جديد بيغيّر طريقة الشغل على الموبايل!\nليه الخبر ده مهم ليك؟\nلأنه بيوفر وقتك وبيخليك تنجز مهامك في دقائق.\nاكتب رأيك في التعليقات!",
  },
  {
    label: "⚖️ مقارنة سريعة",
    script:
      "[مؤثر صوتي: Pop نقي]\nمقارنة سريعة قبل ما تشتري:\nالخيار الأول: سعر أوفر لكن عمر افتراضي أقصر.\nالخيار الثاني: جودة أعلى وضمان فعلي يوفرلك على المدى الطويل.\nاختار بذكاء حسب استخدامك اليومي.",
  },
  {
    label: "🎯 5 خطوات عملية",
    script:
      "[مؤثر صوتي: Ding نقي]\n5 خطوات عملية عشان تبدأ صح النهاردة:\n1. حدد هدف واحد واضح.\n2. جهّز أدواتك البسيطة.\n3. اعمل أول تجربة بدون انتظار الكمال.\n4. راجع النتيجة وحسّنها.\n5. استمر 30 يوم متواصلة.",
  },
];

const INTRO_OUTROS = [
  {
    label: "🎬 Intro شرح سريع (صفر موسيقى)",
    pos: "start" as const,
    text: "[مقدمة 3ث | مؤثر Whoosh نقي — بدون موسيقى]: أهلاً بيك! في أقل من دقيقة هنلخصلك الموضوع بأبسط شكل.",
  },
  {
    label: "🔥 Intro إعلان مباشر",
    pos: "start" as const,
    text: "[مقدمة 2ث | مؤثر Pop نقي — بدون موسيقى]: لو بتدور على حل عملي وسريع، الفيديو ده ليك!",
  },
  {
    label: "✅ Outro دعوة للمتابعة",
    pos: "end" as const,
    text: "[خاتمة 3ث | مؤثر Click نقي — بدون موسيقى]: لو استفدت، احفظ الفيديو وتابعنا عشان يوصلك الجديد أول بأول.",
  },
  {
    label: "💬 Outro طلب واتساب",
    pos: "end" as const,
    text: "[خاتمة 3ث | مؤثر Ding نقي — بدون موسيقى]: ابعتلنا رسالة دلوقتي على واتساب عشان نساعدك فوراً.",
  },
];

export default function WamdaMotionTimeline40({
  isEn,
  scriptText,
  onUpdateScript,
}: WamdaMotionTimeline40Props) {
  const [sub, setSub] = useState<"timeline" | "infographic" | "intro" | "cover">("timeline");
  const [coverTitle, setCoverTitle] = useState("");
  const [coverSub, setCoverSub] = useState("شرح مبسط بالسبورة البيضاء — بدون موسيقى");
  const [toast, setToast] = useState<string | null>(null);

  const flash = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 1900);
  };

  const scenes = scriptText
    .split(/\n+/)
    .map((l) => l.trim())
    .filter(Boolean);

  const moveScene = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= scenes.length) return;
    const copy = [...scenes];
    const tmp = copy[idx];
    copy[idx] = copy[target];
    copy[target] = tmp;
    onUpdateScript(copy.join("\n"));
    flash("تم إعادة ترتيب المشاهد ✅");
  };

  const removeScene = (idx: number) => {
    const copy = scenes.filter((_, i) => i !== idx);
    onUpdateScript(copy.join("\n"));
    flash("تم حذف المشهد");
  };

  const downloadCoverPng = (portrait: boolean) => {
    if (typeof document === "undefined") return;
    const canvas = document.createElement("canvas");
    canvas.width = portrait ? 1080 : 1280;
    canvas.height = portrait ? 1920 : 720;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    grad.addColorStop(0, "#090d16");
    grad.addColorStop(1, "#1e1b4b");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = "#f59e0b";
    ctx.lineWidth = 10;
    ctx.strokeRect(36, 36, canvas.width - 72, canvas.height - 72);

    const headline =
      coverTitle.trim() ||
      scenes[0]?.replace(/\[[^\]]+\]/g, "").trim() ||
      "عنوان الفيديو التوضيحي";

    ctx.fillStyle = "#fcd34d";
    ctx.font = portrait ? "900 72px Cairo, Arial, sans-serif" : "900 62px Cairo, Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.direction = "rtl";
    ctx.fillText(headline.slice(0, 38), canvas.width / 2, canvas.height * 0.46);

    ctx.fillStyle = "#e2e8f0";
    ctx.font = portrait ? "700 40px Cairo, Arial, sans-serif" : "700 34px Cairo, Arial, sans-serif";
    ctx.fillText(coverSub.trim().slice(0, 52), canvas.width / 2, canvas.height * 0.56);

    const url = canvas.toDataURL("image/png");
    const a = document.createElement("a");
    a.href = url;
    a.download = `wamda-motion-cover-${portrait ? "9x16" : "16x9"}-${Date.now()}.png`;
    a.click();
    flash(isEn ? "HD Cover PNG downloaded!" : "تم تحميل غلاف الفيديو عالي الدقة PNG 🖼️");
  };

  return (
    <div className="rounded-2xl bg-black/35 border border-indigo-400/25 p-2.5 space-y-2.5 mt-2">
      <p className="text-[11px] font-black text-indigo-200">
        🎞️ خط الزمن والانفوجرافيك والغلاف 4.0 (المراحل 36–40)
      </p>

      <div className="grid grid-cols-4 gap-1 text-[10px] font-extrabold">
        {[
          { id: "timeline", label: `📋 المشاهد (${scenes.length})` },
          { id: "infographic", label: "📰 انفوجرافيك" },
          { id: "intro", label: "🎬 Intro/Outro" },
          { id: "cover", label: "🖼️ غلاف PNG" },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setSub(t.id as typeof sub)}
            className={`py-1.5 px-1 rounded-xl border text-center ${
              sub === t.id
                ? "bg-indigo-500 text-white border-indigo-300"
                : "bg-white/[0.04] text-white/75 border-white/10"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Phase 38: Mobile Mini-Timeline Reorderer */}
      {sub === "timeline" && (
        <div className="space-y-1.5 max-h-48 overflow-y-auto">
          {scenes.length === 0 ? (
            <p className="text-[10px] text-white/60">
              أضف سطور السكريبت فوق عشان ترتّب المشاهد بضغطة واحدة.
            </p>
          ) : (
            scenes.map((line, idx) => (
              <div
                key={idx}
                className="rounded-xl bg-white/[0.03] border border-white/10 p-2 flex items-center justify-between gap-2 text-[10px]"
              >
                <span className="text-white/85 truncate flex-1">
                  <b className="text-amber-300">#{idx + 1}</b> {line}
                </span>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => moveScene(idx, -1)}
                    className="px-1.5 py-0.5 rounded bg-white/10 text-white font-bold"
                  >
                    ▲
                  </button>
                  <button
                    type="button"
                    onClick={() => moveScene(idx, 1)}
                    className="px-1.5 py-0.5 rounded bg-white/10 text-white font-bold"
                  >
                    ▼
                  </button>
                  <button
                    type="button"
                    onClick={() => removeScene(idx)}
                    className="px-1.5 py-0.5 rounded bg-red-500/20 text-red-200 font-bold"
                  >
                    ✕
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Phases 36-37: Infographic Motion Templates */}
      {sub === "infographic" && (
        <div className="grid grid-cols-2 gap-1.5">
          {INFOGRAPHIC_TEMPLATES.map((tpl, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => {
                onUpdateScript(tpl.script);
                flash(`تم تحميل قالب: ${tpl.label}`);
              }}
              className="p-2 rounded-xl bg-white/[0.04] hover:bg-amber-400/15 border border-white/10 text-right text-[10.5px] font-black text-amber-200"
            >
              {tpl.label}
            </button>
          ))}
        </div>
      )}

      {/* Phase 39: Zero-Music Intro & Outro */}
      {sub === "intro" && (
        <div className="grid grid-cols-2 gap-1.5">
          {INTRO_OUTROS.map((io, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => {
                const cur = scriptText.trim();
                const next =
                  io.pos === "start"
                    ? cur
                      ? `${io.text}\n${cur}`
                      : io.text
                    : cur
                    ? `${cur}\n${io.text}`
                    : io.text;
                onUpdateScript(next);
                flash(`تمت إضافة: ${io.label}`);
              }}
              className="p-2 rounded-xl bg-white/[0.04] hover:bg-emerald-500/15 border border-white/10 text-right text-[10px] font-bold text-white"
            >
              {io.label}
            </button>
          ))}
        </div>
      )}

      {/* Phase 40: High-Res Cover PNG Exporter */}
      {sub === "cover" && (
        <div className="space-y-2">
          <input
            type="text"
            value={coverTitle}
            onChange={(e) => setCoverTitle(e.target.value)}
            placeholder="عنوان الغلاف (اختياري — يأخذ أول سطر تلقائياً)"
            className="w-full rounded-xl bg-black/50 border border-white/15 px-2.5 py-1.5 text-xs text-white placeholder:text-white/40"
          />
          <input
            type="text"
            value={coverSub}
            onChange={(e) => setCoverSub(e.target.value)}
            placeholder="السطر الفرعي أسفل العنوان"
            className="w-full rounded-xl bg-black/50 border border-white/15 px-2.5 py-1.5 text-xs text-white"
          />
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => downloadCoverPng(false)}
              className="py-2 rounded-xl bg-amber-400 text-black font-black text-[10.5px]"
            >
              ⬇️ غلاف يوتيوب (16:9)
            </button>
            <button
              type="button"
              onClick={() => downloadCoverPng(true)}
              className="py-2 rounded-xl bg-emerald-500 text-black font-black text-[10.5px]"
            >
              ⬇️ غلاف ريلز (9:16)
            </button>
          </div>
        </div>
      )}

      {toast && (
        <div className="text-[10.5px] font-bold text-emerald-300 bg-emerald-500/10 border border-emerald-400/25 rounded-xl px-2.5 py-1">
          {toast}
        </div>
      )}
    </div>
  );
}
