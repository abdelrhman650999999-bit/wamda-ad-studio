"use client";
import WamdaMotionTimeline40 from "./WamdaMotionTimeline40";

import React, { useMemo, useState } from "react";

interface WamdaWhiteboardHyper40Props {
  isEn: boolean;
  scriptText: string;
  onUpdateScript: (next: string) => void;
}

const ICON_PACKS: { cat: string; icons: { label: string; emoji: string }[] }[] = [
  {
    cat: "بيزنس ومبيعات",
    icons: [
      { label: "صاروخ نمو", emoji: "🚀" },
      { label: "هدف مبيعات", emoji: "🎯" },
      { label: "رسم صاعد", emoji: "📈" },
      { label: "محفظة", emoji: "💼" },
      { label: "متجر", emoji: "🛒" },
      { label: "تاج تميّز", emoji: "👑" },
    ],
  },
  {
    cat: "تعليم وشرح",
    icons: [
      { label: "فكرة لمبة", emoji: "💡" },
      { label: "كتاب مفتوح", emoji: "📖" },
      { label: "مخ وذكاء", emoji: "🧠" },
      { label: "علامة صح", emoji: "✅" },
      { label: "ساعة وقت", emoji: "⏱️" },
      { label: "شهادة", emoji: "🎓" },
    ],
  },
  {
    cat: "تقنية وموبايل",
    icons: [
      { label: "موبايل ذكي", emoji: "📱" },
      { label: "ذكاء اصطناعي", emoji: "🤖" },
      { label: "سحابة", emoji: "☁️" },
      { label: "قفل أمان", emoji: "🔒" },
      { label: "إشعار", emoji: "🔔" },
      { label: "سرعة برق", emoji: "⚡" },
    ],
  },
];

const AVATAR_POSES = [
  { id: "welcome", label: "👋 ترحيب", cue: "[شخصية: ترحيب بابتسامة]" },
  { id: "think", label: "🤔 تفكير", cue: "[شخصية: تفكير في المشكلة]" },
  { id: "idea", label: "💡 فكرة لامعة", cue: "[شخصية: إشارة لفكرة ذكية]" },
  { id: "explain", label: "📊 شرح بالأرقام", cue: "[شخصية: شرح على السبورة]" },
  { id: "warn", label: "⚠️ تنبيه مهم", cue: "[شخصية: تحذير من خطأ شائع]" },
  { id: "win", label: "🎉 نتيجة ناجحة", cue: "[شخصية: احتفال بالحل]" },
];

export default function WamdaWhiteboardHyper40({
  isEn,
  scriptText,
  onUpdateScript,
}: WamdaWhiteboardHyper40Props) {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<"icons" | "avatars" | "charts" | "sync">("icons");
  const [catIdx, setCatIdx] = useState(0);
  const [toast, setToast] = useState<string | null>(null);

  // Phase 34: Animated KPI Chart Builder
  const [kpi1Label, setKpi1Label] = useState("توفير الوقت");
  const [kpi1Val, setKpi1Val] = useState(85);
  const [kpi2Label, setKpi2Label] = useState("وضوح الفكرة");
  const [kpi2Val, setKpi2Val] = useState(94);
  const [kpi3Label, setKpi3Label] = useState("تفاعل المشاهد");
  const [kpi3Val, setKpi3Val] = useState(78);

  const flash = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2000);
  };

  const appendCue = (cue: string, label: string) => {
    const next = scriptText.trim() ? `${scriptText.trim()}\n${cue} ` : `${cue} `;
    onUpdateScript(next);
    flash(isEn ? `Added: ${label}` : `تمت إضافة: ${label}`);
  };

  // Phase 35: Audio-Scene Timing Synchronizer (130 WPM Arabic/English pacing)
  const syncedScenes = useMemo(() => {
    const lines = scriptText
      .split(/\n+/)
      .map((l) => l.trim())
      .filter(Boolean);
    let cursor = 0;
    return lines.map((line, idx) => {
      const words = Math.max(3, line.split(/\s+/).length);
      const sec = Math.max(2, Math.round((words / 130) * 60));
      const start = cursor;
      cursor += sec;
      const fmt = (s: number) =>
        `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
      return { idx: idx + 1, start: fmt(start), end: fmt(cursor), sec, line };
    });
  }, [scriptText]);

  const downloadChartPng = () => {
    if (typeof document === "undefined") return;
    const canvas = document.createElement("canvas");
    canvas.width = 1280;
    canvas.height = 720;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Clean Whiteboard Background
    ctx.fillStyle = "#fafaf9";
    ctx.fillRect(0, 0, 1280, 720);
    ctx.strokeStyle = "#e7e5e4";
    ctx.lineWidth = 8;
    ctx.strokeRect(24, 24, 1232, 672);

    ctx.fillStyle = "#0f172a";
    ctx.font = "900 48px Cairo, Arial, sans-serif";
    ctx.textAlign = "right";
    ctx.direction = "rtl";
    ctx.fillText("ملخص الأرقام والمؤشرات التوضيحية", 1180, 110);

    const bars = [
      { label: kpi1Label, val: Math.min(100, Math.max(5, kpi1Val)), color: "#f59e0b" },
      { label: kpi2Label, val: Math.min(100, Math.max(5, kpi2Val)), color: "#10b981" },
      { label: kpi3Label, val: Math.min(100, Math.max(5, kpi3Val)), color: "#6366f1" },
    ];

    bars.forEach((b, i) => {
      const y = 210 + i * 150;
      ctx.fillStyle = "#1e293b";
      ctx.font = "700 34px Cairo, Arial, sans-serif";
      ctx.textAlign = "right";
      ctx.fillText(`${b.label} (${b.val}%)`, 1180, y);

      ctx.fillStyle = "#e2e8f0";
      ctx.beginPath();
      ctx.roundRect(100, y + 22, 1080, 48, 16);
      ctx.fill();

      ctx.fillStyle = b.color;
      ctx.beginPath();
      ctx.roundRect(100 + (1080 * (100 - b.val)) / 100, y + 22, (1080 * b.val) / 100, 48, 16);
      ctx.fill();
    });

    const url = canvas.toDataURL("image/png");
    const a = document.createElement("a");
    a.href = url;
    a.download = `wamda-whiteboard-chart-${Date.now()}.png`;
    a.click();
    flash("تم تحميل شريحة الرسم البياني PNG 📊");
  };

  return (
    <div className="rounded-2xl bg-black/40 border border-amber-400/25 overflow-hidden mt-3">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full px-3 py-2.5 flex items-center justify-between gap-2 text-right"
      >
        <div>
          <p className="text-[11px] font-black text-amber-200">
            ✏️ محرك السبورة والموشن 4.0 (المراحل 31–40 — المسار الرابع 100%)
          </p>
          <p className="text-[10px] text-white/60">
            أيقونات رسم • شخصيات توضيحية • رسوم بيانية PNG • مزامنة صوتية
          </p>
        </div>
        <span className="text-[10px] font-black text-amber-300 shrink-0">
          {open ? "إخفاء ▲" : "فتح ▼"}
        </span>
      </button>

      {open && (
        <div className="px-3 pb-3 pt-2 border-t border-white/10 space-y-2.5">
          <div className="grid grid-cols-4 gap-1 text-[10px] font-extrabold">
            {[
              { id: "icons", label: "🎨 أيقونات" },
              { id: "avatars", label: "🧑 شخصيات" },
              { id: "charts", label: "📊 رسم بياني" },
              { id: "sync", label: "⏱️ مزامنة" },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id as typeof tab)}
                className={`py-1.5 px-1 rounded-xl border text-center ${
                  tab === t.id
                    ? "bg-amber-400 text-black border-amber-300"
                    : "bg-white/[0.04] text-white/75 border-white/10"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* Phases 31-32: Progressive Draw Icons */}
          {tab === "icons" && (
            <div className="space-y-2">
              <div className="flex flex-wrap gap-1">
                {ICON_PACKS.map((p, idx) => (
                  <button
                    key={p.cat}
                    type="button"
                    onClick={() => setCatIdx(idx)}
                    className={`px-2 py-1 rounded-full text-[10px] font-bold border ${
                      catIdx === idx
                        ? "bg-indigo-500 text-white border-indigo-300"
                        : "bg-white/[0.04] text-white/70 border-white/10"
                    }`}
                  >
                    {p.cat}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {ICON_PACKS[catIdx].icons.map((ic) => (
                  <button
                    key={ic.label}
                    type="button"
                    onClick={() => appendCue(`[رسم يدوي: ${ic.emoji} ${ic.label}]`, ic.label)}
                    className="p-2 rounded-xl bg-white/[0.04] hover:bg-amber-400/15 border border-white/10 text-[10px] font-bold text-white flex items-center justify-center gap-1"
                  >
                    <span>{ic.emoji}</span>
                    <span className="truncate">{ic.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Phase 33: Explainer Avatars */}
          {tab === "avatars" && (
            <div className="grid grid-cols-2 gap-1.5">
              {AVATAR_POSES.map((av) => (
                <button
                  key={av.id}
                  type="button"
                  onClick={() => appendCue(av.cue, av.label)}
                  className="p-2 rounded-xl bg-white/[0.04] hover:bg-indigo-500/20 border border-white/10 text-[10.5px] font-black text-white text-right"
                >
                  {av.label}
                </button>
              ))}
            </div>
          )}

          {/* Phase 34: Animated Chart & KPI Slide */}
          {tab === "charts" && (
            <div className="space-y-2 text-[10px]">
              {[
                { label: kpi1Label, setL: setKpi1Label, val: kpi1Val, setV: setKpi1Val },
                { label: kpi2Label, setL: setKpi2Label, val: kpi2Val, setV: setKpi2Val },
                { label: kpi3Label, setL: setKpi3Label, val: kpi3Val, setV: setKpi3Val },
              ].map((row, idx) => (
                <div key={idx} className="flex items-center gap-1.5">
                  <input
                    type="text"
                    value={row.label}
                    onChange={(e) => row.setL(e.target.value)}
                    className="flex-1 rounded-lg bg-black/50 border border-white/15 px-2 py-1 text-white font-bold"
                  />
                  <input
                    type="number"
                    min={5}
                    max={100}
                    value={row.val}
                    onChange={(e) => row.setV(Number(e.target.value) || 0)}
                    className="w-16 rounded-lg bg-black/50 border border-white/15 px-2 py-1 text-amber-300 font-black text-center"
                  />
                  <span className="text-white/60">%</span>
                </div>
              ))}
              <button
                type="button"
                onClick={downloadChartPng}
                className="w-full py-2 rounded-xl bg-emerald-500 text-black font-black text-[11px]"
              >
                ⬇️ تحميل شريحة الرسم البياني للسبورة (PNG)
              </button>
            </div>
          )}

          {/* Phase 35: Audio-Scene Timing Synchronizer */}
          {tab === "sync" && (
            <div className="space-y-1.5">
              {syncedScenes.length === 0 ? (
                <p className="text-[10px] text-white/60">
                  اكتب السكريبت فوق (كل مشهد في سطر) لعرض التوقيت التلقائي بالثانية لكل لوحة.
                </p>
              ) : (
                <div className="space-y-1 max-h-44 overflow-y-auto">
                  {syncedScenes.map((s) => (
                    <div
                      key={s.idx}
                      className="rounded-xl bg-white/[0.03] border border-white/10 p-2 flex items-start justify-between gap-2 text-[10px]"
                    >
                      <span className="text-white/85 truncate">{s.line}</span>
                      <span dir="ltr" className="text-amber-300 font-mono font-bold shrink-0">
                        {s.start}–{s.end}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {toast && (
            <div className="text-[10.5px] font-bold text-emerald-300 bg-emerald-500/10 border border-emerald-400/25 rounded-xl px-2.5 py-1.5">
              {toast}
            </div>
          )}

          <WamdaMotionTimeline40
            isEn={isEn}
            scriptText={scriptText}
            onUpdateScript={onUpdateScript}
          />
        </div>
      )}
    </div>
  );
}
