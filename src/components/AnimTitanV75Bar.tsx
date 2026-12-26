"use client";
import React from "react";
import type { V75AnimTitanFlags } from "../lib/worldClassAnimTitanV75";

type Props = {
  isEn: boolean;
  flags: V75AnimTitanFlags;
  onChange: (next: V75AnimTitanFlags) => void;
};

export default function AnimTitanV75Bar({ isEn, flags, onChange }: Props) {
  const toggle = (key: keyof V75AnimTitanFlags) => {
    onChange({ ...flags, [key]: !flags[key] });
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
    <div className="rounded-2xl bg-gradient-to-r from-amber-500/15 via-fuchsia-500/15 to-sky-500/15 border border-amber-400/40 p-2.5 space-y-2">
      <div className="flex items-center justify-between gap-2">
        <div className="text-[11px] font-black text-amber-200 flex items-center gap-1.5">
          <span>🏆</span>
          <span>
            {isEn
              ? "V75 World-Class Animation Titan (Zero Music)"
              : "محرك الأنيميشن العالمي V75 (بدون موسيقى)"}
          </span>
        </div>
        <span className="rounded-full bg-emerald-400/20 border border-emerald-400/40 px-2 py-0.5 text-[9px] font-black text-emerald-200">
          {isEn ? "5X PRO ACTIVE" : "5 ميزات نشطة"}
        </span>
      </div>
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
    </div>
  );
}
