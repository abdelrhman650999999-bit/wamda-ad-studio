"use client";

import React, { useEffect, useState } from "react";

interface WamdaPowerBar40Props {
  isEn: boolean;
  activeTab: string;
  onSwitchTab: (tab: string) => void;
  onToast: (msg: string) => void;
}

const MAIN_TABS = ["studio", "prolab", "spy", "vault", "pricing"];
const LITE_MODE_KEY = "wamda_lite_mode_v40";

export default function WamdaPowerBar40({
  isEn,
  activeTab,
  onSwitchTab,
  onToast,
}: WamdaPowerBar40Props) {
  const [liteMode, setLiteMode] = useState(false);
  const [aiStatus, setAiStatus] = useState<{
    checking: boolean;
    ok: boolean | null;
    latencyMs?: number;
    readyKeys?: number;
  }>({ checking: false, ok: null });

  // Phase 7: Restore & apply Mobile 60fps Lite Mode
  useEffect(() => {
    try {
      const saved = localStorage.getItem(LITE_MODE_KEY) === "1";
      setLiteMode(saved);
      document.documentElement.classList.toggle("wamda-lite-mode", saved);
    } catch {
      // ignore
    }
  }, []);

  // Phase 6: Keyboard shortcuts (Alt + 1..5) for rapid tab switching
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!e.altKey) return;
      const idx = Number(e.key) - 1;
      if (idx >= 0 && idx < MAIN_TABS.length) {
        e.preventDefault();
        onSwitchTab(MAIN_TABS[idx]);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onSwitchTab]);

  const toggleLiteMode = () => {
    const next = !liteMode;
    setLiteMode(next);
    try {
      localStorage.setItem(LITE_MODE_KEY, next ? "1" : "0");
      document.documentElement.classList.toggle("wamda-lite-mode", next);
    } catch {
      // ignore
    }
    onToast(
      next
        ? isEn
          ? "⚡ 60fps Lite Mode ON (Ultra-fast mobile)"
          : "⚡ تم تفعيل وضع السرعة 60fps للموبايل"
        : isEn
        ? "✨ Full Obsidian Visual Effects ON"
        : "✨ تم تفعيل التأثيرات البصرية الكاملة"
    );
  };

  const checkAiHealth = async () => {
    if (aiStatus.checking) return;
    setAiStatus({ checking: true, ok: null });
    try {
      const res = await fetch("/api/ai-health", { cache: "no-store" });
      const data = await res.json();
      const ok = data?.status === "OK";
      setAiStatus({
        checking: false,
        ok,
        latencyMs: data?.latencyMs,
        readyKeys: data?.readyKeys,
      });
      onToast(
        ok
          ? isEn
            ? `AI Router Online (${data?.latencyMs || 0}ms)`
            : `محرك الذكاء الاصطناعي جاهز (${data?.latencyMs || 0}ms • ${data?.readyKeys || 1} مفاتيح)`
          : isEn
          ? "AI Router busy — auto-fallback active"
          : "المحرك مزدحم حالياً — التبديل التلقائي نشط"
      );
    } catch {
      setAiStatus({ checking: false, ok: false });
      onToast(isEn ? "Network check failed" : "تعذر فحص الاتصال حالياً");
    }
  };

  const cycleTab = (dir: 1 | -1) => {
    const idx = MAIN_TABS.indexOf(activeTab);
    const nextIdx =
      idx === -1
        ? 0
        : (idx + dir + MAIN_TABS.length) % MAIN_TABS.length;
    onSwitchTab(MAIN_TABS[nextIdx]);
  };

  return (
    <div className="max-w-xl mx-auto px-4 pt-1.5">
      <div className="flex items-center justify-between gap-2 rounded-2xl bg-white/[0.03] border border-white/[0.07] px-2.5 py-1.5 text-[10px]">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={toggleLiteMode}
            className={`px-2.5 py-1 rounded-xl font-extrabold border transition ${
              liteMode
                ? "bg-emerald-500/20 border-emerald-400/50 text-emerald-200"
                : "bg-white/[0.04] border-white/10 text-white/75"
            }`}
          >
            {liteMode
              ? isEn
                ? "⚡ 60fps Lite: ON"
                : "⚡ وضع السرعة: شغّال"
              : isEn
              ? "⚡ 60fps Lite"
              : "⚡ وضع السرعة 60fps"}
          </button>

          <button
            type="button"
            onClick={checkAiHealth}
            className="px-2.5 py-1 rounded-xl font-extrabold bg-white/[0.04] border border-white/10 text-white/80 flex items-center gap-1"
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                aiStatus.checking
                  ? "bg-amber-400 animate-ping"
                  : aiStatus.ok === true
                  ? "bg-emerald-400"
                  : aiStatus.ok === false
                  ? "bg-red-400"
                  : "bg-indigo-400"
              }`}
            />
            <span>
              {aiStatus.checking
                ? isEn
                  ? "Checking..."
                  : "فحص..."
                : aiStatus.ok === true
                ? `AI ${aiStatus.latencyMs || 0}ms`
                : isEn
                ? "AI Status"
                : "فحص الـ AI"}
            </span>
          </button>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => cycleTab(-1)}
            className="px-2 py-1 rounded-lg bg-white/[0.05] text-white/75 font-black"
            title={isEn ? "Previous tab" : "التبويب السابق"}
          >
            ‹
          </button>
          <button
            type="button"
            onClick={() => cycleTab(1)}
            className="px-2 py-1 rounded-lg bg-white/[0.05] text-white/75 font-black"
            title={isEn ? "Next tab" : "التبويب التالي"}
          >
            ›
          </button>
        </div>
      </div>
    </div>
  );
}
