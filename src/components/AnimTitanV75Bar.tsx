"use client";
import React, { useState } from "react";
import type { V75AnimTitanFlags } from "../lib/worldClassAnimTitanV75";
import {
  ANIM_ART_STYLES_V87,
  ANIM_PRESETS_V87,
  ANIM_TRANSITIONS_V87,
  ANIM_WORLD_BGS_V87,
  AnimEmpireConfigV87,
  AnimPresetV87,
} from "../lib/animEmpireV87";
import { CHARACTER_OPTIONS } from "../lib/motionCharacters";

type Props = {
  isEn: boolean;
  flags: V75AnimTitanFlags;
  onChange: (next: V75AnimTitanFlags) => void;
  v87?: AnimEmpireConfigV87;
  onChangeV87?: (next: AnimEmpireConfigV87) => void;
  onApplyPreset?: (preset: AnimPresetV87) => void;
  showWhiteboardHost?: boolean;
};

export default function AnimTitanV75Bar({
  isEn,
  flags,
  onChange,
  v87,
  onChangeV87,
  onApplyPreset,
  showWhiteboardHost,
}: Props) {
  const [expanded, setExpanded] = useState(true);
  const [activePresetId, setActivePresetId] = useState<string>("");

  const toggle = (key: keyof V75AnimTitanFlags) => {
    onChange({ ...flags, [key]: !flags[key] });
  };

  const updateV87 = (patch: Partial<AnimEmpireConfigV87>) => {
    if (!v87 || !onChangeV87) return;
    onChangeV87({ ...v87, ...patch });
  };

  const handlePreset = (p: AnimPresetV87) => {
    setActivePresetId(p.id);
    if (v87 && onChangeV87) {
      onChangeV87({
        ...v87,
        ...p.config,
        whiteboardHost: showWhiteboardHost ? p.character : v87.whiteboardHost,
      });
    }
    if (onApplyPreset) onApplyPreset(p);
  };

  const items: Array<{
    key: keyof V75AnimTitanFlags;
    icon: string;
    ar: string;
    en: string;
  }> = [
    { key: "cameraRig", icon: "🎥", ar: "كاميرا سينمائية + SFX", en: "Cinema Camera + SFX" },
    { key: "audioLipSync", icon: "🗣️", ar: "فم بالصوت + تعبير ذكي", en: "Real Audio Lip-Sync" },
    { key: "kineticInfographic", icon: "📊", ar: "إنفوجرافيك وأرقام", en: "Kinetic Data & VS" },
    { key: "wordPopCaptions", icon: "✨", ar: "كابشن كلمة بكلمة", en: "Word-Pop Captions" },
    { key: "parallaxDepth", icon: "🌌", ar: "عمق 2.5D Parallax", en: "2.5D Parallax Depth" },
  ];

  return (
    <div className="rounded-2xl bg-gradient-to-br from-amber-500/15 via-fuchsia-600/15 to-sky-500/15 border border-amber-400/45 p-3 space-y-2.5 shadow-xl">
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="text-[11px] font-black text-amber-200 flex items-center gap-1.5">
          <span>🏆</span>
          <span>
            {isEn
              ? "V87 Animation Empire PRO (Pixar • Kurzgesagt • Anime • Zero Music)"
              : "إمبراطورية الأنيميشن العملاقة V87 (بيكسار • كورتزغيزاغت • أنمي • بدون موسيقى)"}
          </span>
        </div>
        <button
          type="button"
          onClick={() => setExpanded((e) => !e)}
          className="rounded-full bg-amber-400/20 border border-amber-300/40 px-2.5 py-0.5 text-[9px] font-black text-amber-100 hover:bg-amber-400/30 transition"
        >
          {expanded
            ? isEn
              ? "Hide V87 ▲"
              : "طي اللوحة ▲"
            : isEn
            ? "Open V87 ▼"
            : "فتح إمبراطورية V87 ▼"}
        </button>
      </div>

      {/* V75 Core Engine Toggles */}
      <div className="flex flex-wrap gap-1.5">
        {items.map((it) => {
          const on = flags[it.key];
          return (
            <button
              key={it.key}
              type="button"
              onClick={() => toggle(it.key)}
              className={`rounded-xl px-2.5 py-1 text-[10px] font-black border transition active:scale-95 ${
                on
                  ? "bg-amber-400 text-slate-950 border-amber-300 shadow"
                  : "bg-black/40 text-white/65 border-white/15"
              }`}
            >
              <span>{it.icon} </span>
              <span>{isEn ? it.en : it.ar}</span>
            </button>
          );
        })}
      </div>

      {/* V87 Massive Expansion Deck */}
      {expanded && v87 && onChangeV87 && (
        <div className="space-y-2.5 pt-2 border-t border-white/15">
          {/* 1. One-Tap Viral Animation Studio Presets */}
          <div className="space-y-1">
            <div className="text-[10px] font-black text-fuchsia-200 flex items-center justify-between">
              <span>{isEn ? "⚡ 1-Tap Global Studio Presets" : "⚡ قوالب أنيميشن عالمية بضغطة واحدة (8 أنماط)"}</span>
              <span className="text-[9px] text-emerald-300">{isEn ? "Instant Look" : "تجهيز فوري"}</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {ANIM_PRESETS_V87.map((p) => {
                const active = activePresetId === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => handlePreset(p)}
                    className={`rounded-xl px-2.5 py-1 text-[10px] font-black border transition active:scale-95 ${
                      active
                        ? "bg-gradient-to-r from-fuchsia-500 to-amber-400 text-slate-950 border-white shadow-lg"
                        : "bg-slate-950/60 text-white/85 border-fuchsia-400/30 hover:border-amber-300/60"
                    }`}
                  >
                    {p.icon} {isEn ? p.en : p.ar}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Art Style Selector */}
          <div className="space-y-1">
            <div className="text-[10px] font-black text-sky-200">
              {isEn ? "🎨 Animation Art Style" : "🎨 مدرسة الرسم والإخراج الفني"}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
              {ANIM_ART_STYLES_V87.map((st) => {
                const on = v87.artStyle === st.id;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => updateV87({ artStyle: st.id })}
                    className={`rounded-xl px-2 py-1.5 text-[10px] font-black border text-start transition active:scale-95 flex items-center justify-between gap-1 ${
                      on
                        ? "bg-sky-400 text-slate-950 border-sky-200 shadow"
                        : "bg-black/40 text-white/75 border-white/15 hover:border-sky-400/40"
                    }`}
                  >
                    <span className="truncate">{st.icon} {isEn ? st.en : st.ar}</span>
                    <span className={`text-[8px] px-1 rounded ${on ? "bg-slate-950/20 text-slate-950" : "bg-white/10 text-sky-300"}`}>
                      {st.badge}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. Living 2.5D Animated Story Worlds */}
          <div className="space-y-1">
            <div className="text-[10px] font-black text-emerald-200">
              {isEn ? "🌍 Living 2.5D Animated World Backdrop" : "🌍 العوالم والخلفيات المتحركة 2.5D (مباشرة داخل الفيديو)"}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {ANIM_WORLD_BGS_V87.map((wb) => {
                const on = v87.worldBg === wb.id;
                return (
                  <button
                    key={wb.id}
                    type="button"
                    onClick={() => updateV87({ worldBg: wb.id })}
                    className={`rounded-xl px-2.5 py-1 text-[10px] font-black border transition active:scale-95 ${
                      on
                        ? "bg-emerald-400 text-slate-950 border-emerald-200 shadow"
                        : "bg-black/40 text-white/75 border-white/15 hover:border-emerald-400/40"
                    }`}
                  >
                    {wb.icon} {isEn ? wb.en : wb.ar}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 4. Pro Cartoon Transitions & Cinema FX Toggles */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div className="space-y-1">
              <div className="text-[10px] font-black text-amber-200">
                {isEn ? "🎞️ Cartoon Scene Transition" : "🎞️ انتقالات المشاهد الكرتونية"}
              </div>
              <div className="flex flex-wrap gap-1">
                {ANIM_TRANSITIONS_V87.map((tr) => {
                  const on = v87.transition === tr.id;
                  return (
                    <button
                      key={tr.id}
                      type="button"
                      onClick={() => updateV87({ transition: tr.id })}
                      className={`rounded-lg px-2 py-1 text-[9.5px] font-black border transition ${
                        on
                          ? "bg-amber-300 text-slate-950 border-amber-100"
                          : "bg-black/40 text-white/70 border-white/15"
                      }`}
                    >
                      {tr.icon} {isEn ? tr.en : tr.ar}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-1">
              <div className="text-[10px] font-black text-pink-200">
                {isEn ? "✨ Cinema FX & Physics" : "✨ مؤثرات السينما وفيزياء الحركة"}
              </div>
              <div className="flex flex-wrap gap-1">
                {(
                  [
                    { key: "speechBubbles", icon: "💬", ar: "فقاعات ذكية", en: "Speech Bubbles" },
                    { key: "actionSpeedLines", icon: "⚡", ar: "خطوط أنمي", en: "Speed Lines" },
                    { key: "volumetricLighting", icon: "🌟", ar: "إضاءة 3D", en: "3D Lighting" },
                    { key: "springEntrance", icon: "🦘", ar: "دخول زنبركي", en: "Spring Pop-In" },
                    { key: "cinemaLetterbox", icon: "🎬", ar: "سينما 21:9", en: "21:9 Bars" },
                  ] as const
                ).map((fx) => {
                  const on = v87[fx.key];
                  return (
                    <button
                      key={fx.key}
                      type="button"
                      onClick={() => updateV87({ [fx.key]: !on })}
                      className={`rounded-lg px-2 py-1 text-[9.5px] font-black border transition ${
                        on
                          ? "bg-pink-400 text-slate-950 border-pink-200"
                          : "bg-black/40 text-white/65 border-white/15"
                      }`}
                    >
                      {fx.icon} {isEn ? fx.en : fx.ar}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* 5. Optional Whiteboard Animated Host Picker */}
          {showWhiteboardHost && (
            <div className="space-y-1 pt-1 border-t border-white/10">
              <div className="text-[10px] font-black text-violet-200">
                {isEn ? "🧑‍💻 Animated Narrator Host on Whiteboard" : "🧑‍💻 إضافة شخصية كرتونية ناطقة بجانب السبورة"}
              </div>
              <div className="flex flex-wrap gap-1">
                {CHARACTER_OPTIONS.map((ch) => {
                  const on = v87.whiteboardHost === ch.id;
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => updateV87({ whiteboardHost: ch.id })}
                      className={`rounded-lg px-2 py-1 text-[9.5px] font-black border transition ${
                        on
                          ? "bg-violet-400 text-slate-950 border-violet-200"
                          : "bg-black/40 text-white/70 border-white/15"
                      }`}
                    >
                      {ch.icon} {isEn ? ch.en : ch.ar}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
