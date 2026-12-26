"use client";
import React, { useState } from "react";
import { savePendingStudioScript } from "../lib/brandBrain";

interface WeeklyItem {
  day: string;
  title: string;
  hook: string;
  script: string;
  hashtags: string;
  pinnedComment: string;
}

type Props = {
  isEn: boolean;
  channelHandle: string;
  onOpenWhiteboard: () => void;
  onOpenMotion: () => void;
};

export default function WeeklyBatchFactoryV73({
  isEn,
  channelHandle,
  onOpenWhiteboard,
  onOpenMotion,
}: Props) {
  const [open, setOpen] = useState(false);
  const [niche, setNiche] = useState(
    isEn ? "Mental clarity, psychology & daily habits" : "السلام النفسي وعلم النفس والعادات اليومية"
  );
  const [loading, setLoading] = useState(false);
  const [items, setItems] = useState<WeeklyItem[]>([]);
  const [copiedId, setCopiedId] = useState("");

  const generateWeek = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/weekly-batch-factory", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          niche,
          channelName: channelHandle.replace(/^@/, "") || "ومضة وعي",
          dialect: "egyptian",
          adLang: isEn ? "en" : "ar",
        }),
      });
      const data = await res.json();
      if (Array.isArray(data.items)) setItems(data.items);
    } catch {
      // handled gracefully
    } finally {
      setLoading(false);
    }
  };

  const copyText = (key: string, txt: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(txt).catch(() => {});
      setCopiedId(key);
      setTimeout(() => setCopiedId(""), 1500);
    }
  };

  const sendToStudio = (script: string, target: "whiteboard" | "motion") => {
    savePendingStudioScript(script, target, channelHandle || "@WamdaWai");
    if (target === "whiteboard") onOpenWhiteboard();
    else onOpenMotion();
  };

  return (
    <div className="rounded-2xl bg-gradient-to-r from-emerald-950/70 via-slate-900/90 to-indigo-950/70 border border-emerald-400/35 p-3 space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <div>
          <div className="text-xs font-black text-emerald-200">
            🗓️ {isEn ? "7-Day Viral Batch Factory (V73)" : "مصنع فيديوهات الأسبوع كامل — 7 ريلز بضغطة واحدة (V73)"}
          </div>
          <p className="text-[10px] text-white/65">
            {isEn
              ? "Generate 7 scripts, viral titles, hashtags & 1-tap open in Whiteboard or Motion"
              : "يجهزلك 7 سكريبتات وعناوين وهاشتاجات لأسبوع كامل وتفتح أي يوم فوراً في السبورة أو الموشن"}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="shrink-0 px-3 py-1.5 rounded-xl bg-emerald-400 text-slate-950 text-[10px] font-black shadow active:scale-95"
        >
          {open ? (isEn ? "Hide" : "إخفاء") : isEn ? "🚀 Open Factory" : "🚀 افتح المصنع"}
        </button>
      </div>

      {open && (
        <div className="space-y-2.5 pt-1">
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={niche}
              onChange={(e) => setNiche(e.target.value)}
              placeholder={isEn ? "Your channel niche..." : "اكتب مجال قناتك (مثلاً: علم النفس والسلام النفسي)..."}
              className="flex-1 rounded-xl bg-black/50 border border-white/15 px-3 py-2 text-xs text-white"
            />
            <button
              type="button"
              onClick={generateWeek}
              disabled={loading}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-400 to-cyan-400 text-slate-950 font-black text-xs shadow active:scale-95 disabled:opacity-50 shrink-0"
            >
              {loading
                ? isEn
                  ? "⏳ Building 7 Reels..."
                  : "⏳ جاري تجهيز 7 ريلز..."
                : isEn
                ? "⚡ Generate 7-Day Plan"
                : "⚡ جهّز 7 فيديوهات للأسبوع"}
            </button>
          </div>

          {items.length > 0 && (
            <div className="space-y-2 max-h-[380px] overflow-y-auto pr-0.5">
              {items.map((item, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl bg-black/45 border border-white/12 p-2.5 space-y-1.5 text-right"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-200 text-[9px] font-black">
                      {item.day}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        copyText(
                          `pack-${idx}`,
                          `${item.title}\n\n${item.hashtags}\n\nالتعليق المثبت: ${item.pinnedComment}`
                        )
                      }
                      className="px-2 py-0.5 rounded-lg bg-white/10 text-[9px] font-bold text-amber-200"
                    >
                      {copiedId === `pack-${idx}` ? "✅ تم النسخ" : "📋 نسخ العنوان والهاشتاجات"}
                    </button>
                  </div>
                  <div className="text-xs font-black text-white">{item.title}</div>
                  <p className="text-[11px] text-white/80 leading-relaxed bg-white/[0.03] rounded-xl p-2 border border-white/10">
                    {item.script}
                  </p>
                  <div className="flex items-center gap-1.5 flex-wrap pt-0.5">
                    <button
                      type="button"
                      onClick={() => sendToStudio(item.script, "whiteboard")}
                      className="px-2.5 py-1 rounded-xl bg-amber-400 text-slate-950 text-[10px] font-black active:scale-95"
                    >
                      🖍️ {isEn ? "Open in Whiteboard" : "افتح في السبورة"}
                    </button>
                    <button
                      type="button"
                      onClick={() => sendToStudio(item.script, "motion")}
                      className="px-2.5 py-1 rounded-xl bg-sky-400 text-slate-950 text-[10px] font-black active:scale-95"
                    >
                      🎬 {isEn ? "Open in Motion" : "افتح في الموشن"}
                    </button>
                    <button
                      type="button"
                      onClick={() => copyText(`sc-${idx}`, item.script)}
                      className="px-2.5 py-1 rounded-xl bg-white/10 text-white text-[10px] font-bold"
                    >
                      {copiedId === `sc-${idx}` ? "✅ نُسخ" : "📋 نسخ السكريبت"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
