"use client";
import WamdaVideoRepurpose40 from "./WamdaVideoRepurpose40";

import React, { useState } from "react";
import type { TimedCaption, MontageRatioKey, CaptionStyleKey } from "./CinemaMontageStudio";

interface WamdaZeroMusicFx40Props {
  isEn: boolean;
  ratio: MontageRatioKey;
  totalDuration: number;
  onInjectCaptions: (newCaps: TimedCaption[]) => void;
  onFastPaceClips: (maxSecPerClip: number) => void;
  onNotify: (msg: string) => void;
}

type SfxKind = "whoosh" | "pop" | "boom" | "click" | "typewriter" | "ding";

// Phase 21: Pure Web Audio API Cinema SFX Synthesizer (100% ZERO background music)
function playPureCinemaSfx(kind: SfxKind) {
  if (typeof window === "undefined") return;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return;

  try {
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    if (kind === "whoosh") {
      const bufSize = ctx.sampleRate * 0.28;
      const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < bufSize; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / bufSize);
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(320, now);
      filter.frequency.exponentialRampToValueAtTime(2200, now + 0.14);
      filter.frequency.exponentialRampToValueAtTime(260, now + 0.28);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.01, now);
      gain.gain.linearRampToValueAtTime(0.45, now + 0.1);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
      src.connect(filter).connect(gain).connect(ctx.destination);
      src.start(now);
      src.stop(now + 0.29);
    } else if (kind === "pop") {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(140, now + 0.09);
      gain.gain.setValueAtTime(0.35, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.11);
    } else if (kind === "boom") {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(110, now);
      osc.frequency.exponentialRampToValueAtTime(36, now + 0.45);
      gain.gain.setValueAtTime(0.55, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.5);
    } else if (kind === "click") {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "square";
      osc.frequency.setValueAtTime(1250, now);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.03);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.035);
    } else if (kind === "typewriter") {
      [0, 0.06, 0.12].forEach((offset) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "square";
        osc.frequency.setValueAtTime(1800, now + offset);
        gain.gain.setValueAtTime(0.12, now + offset);
        gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.022);
        osc.connect(gain).connect(ctx.destination);
        osc.start(now + offset);
        osc.stop(now + offset + 0.025);
      });
    } else if (kind === "ding") {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(880, now);
      gain.gain.setValueAtTime(0.22, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.26);
    }

    setTimeout(() => {
      void ctx.close().catch(() => {});
    }, 650);
  } catch {
    // ignore audio context restrictions
  }
}

const KINETIC_PACKS: { label: string; style: CaptionStyleKey; lines: string[] }[] = [
  {
    label: "🔥 هوك ذهبي",
    style: "gold",
    lines: ["استنى ثانية واحدة!", "الفرق ده هيغيّر نتيجتك", "جرّبه بنفسك دلوقتي"],
  },
  {
    label: "⚡ تيك توك عريض",
    style: "hormozi",
    lines: ["أغلب الناس بتغلط هنا", "وده الحل الأسهل في 10 ثواني", "احفظ الفيديو عشان ترجعله"],
  },
  {
    label: "🎬 وثائقي نيون",
    style: "neon",
    lines: ["الحقيقة اللي محدش قالها", "شوف التفاصيل عن قرب", "النتيجة تتكلم عن نفسها"],
  },
  {
    label: "💎 زجاجي راقي",
    style: "glass",
    lines: ["جودة تفرق من أول نظرة", "معاينة كاملة قبل الاستلام", "اطلب الآن من الرابط"],
  },
];

export default function WamdaZeroMusicFx40({
  isEn,
  ratio,
  totalDuration,
  onInjectCaptions,
  onFastPaceClips,
  onNotify,
}: WamdaZeroMusicFx40Props) {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<"sfx" | "captions" | "pacing" | "broll">("sfx");
  const [scriptText, setScriptText] = useState("");

  const injectPack = (pack: (typeof KINETIC_PACKS)[number]) => {
    const dur = Math.max(6, totalDuration || 12);
    const seg = dur / pack.lines.length;
    const caps: TimedCaption[] = pack.lines.map((text, idx) => ({
      id: `cap40_${Date.now()}_${idx}`,
      startSec: Number((idx * seg).toFixed(2)),
      endSec: Number(Math.min(dur, (idx + 1) * seg - 0.08).toFixed(2)),
      text,
      style: pack.style,
      anim: idx === 0 ? "zoomBurst" : "bouncePop",
      posY: idx === 0 ? "center" : "bottom",
      scale: idx === 0 ? 1.08 : 1,
    }));
    onInjectCaptions(caps);
    onNotify(`تم حقن ${caps.length} كابشن بنمط (${pack.label}) ✨`);
  };

  const brollShots = scriptText
    .split(/[\n.!؟]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 3)
    .slice(0, 8)
    .map((line, idx) => {
      const cues = [
        "لقطة مقربة (Close-Up) سريعة + مؤثر Whoosh",
        "لقطة توضيحية للمشكلة بدون موسيقى",
        "كشف المنتج بزاوية سينمائية + Pop SFX",
        "لقطة استخدام حقيقي باليد (POV Shot)",
        "لقطة تفاصيل الجودة والخامة (Macro)",
        "كارت عرض وسعر واضح + Click SFX",
      ];
      return {
        shot: idx + 1,
        line,
        visual: cues[idx % cues.length],
      };
    });

  return (
    <div className="rounded-2xl bg-black/40 border border-amber-400/25 overflow-hidden mt-3">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-right"
      >
        <div>
          <p className="text-[11px] font-black text-amber-200">
            🎬 محرك المونتاج بدون موسيقى 4.0 (المراحل 21–30 — المسار الثالث 100%)
          </p>
          <p className="text-[10px] text-white/60">
            مؤثرات سينمائية نقية (0% موسيقى) • كابشن حركي • قص الصمت • B-Roll
          </p>
        </div>
        <span className="text-[10px] font-black text-amber-300 shrink-0">
          {open ? "إخفاء ▲" : "فتح ▼"}
        </span>
      </button>

      {open && (
        <div className="px-3.5 pb-3.5 pt-2 border-t border-white/10 space-y-3">
          <div className="grid grid-cols-4 gap-1 text-[10px] font-extrabold">
            {[
              { id: "sfx", label: "🔊 مؤثرات نقية" },
              { id: "captions", label: "💬 كابشن حركي" },
              { id: "pacing", label: "✂️ قص الصمت" },
              { id: "broll", label: "🎥 خطة B-Roll" },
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

          {/* Phase 21: Zero-Music Pure SFX */}
          {tab === "sfx" && (
            <div className="space-y-2">
              <p className="text-[10px] text-emerald-200 font-bold">
                ✅ مؤثرات صوتية سينمائية نقية 100% — صفر موسيقى خلفية (اضغط للمعاينة الفورية):
              </p>
              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    { id: "whoosh", label: "💨 Whoosh انتقال" },
                    { id: "pop", label: "🫧 Pop ظهور" },
                    { id: "boom", label: "💥 Cinema Boom" },
                    { id: "click", label: "🖱️ UI Click" },
                    { id: "typewriter", label: "⌨️ آلة كاتبة" },
                    { id: "ding", label: "🔔 تنبيه نقي" },
                  ] as { id: SfxKind; label: string }[]
                ).map((fx) => (
                  <button
                    key={fx.id}
                    type="button"
                    onClick={() => {
                      playPureCinemaSfx(fx.id);
                      onNotify(`تم تشغيل مؤثر: ${fx.label} (بدون موسيقى)`);
                    }}
                    className="py-2 px-2 rounded-xl bg-white/[0.05] hover:bg-amber-400/20 border border-white/10 text-[10px] font-black text-white active:scale-95 transition"
                  >
                    {fx.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Phase 22: Kinetic Arabic Captions */}
          {tab === "captions" && (
            <div className="grid grid-cols-2 gap-1.5">
              {KINETIC_PACKS.map((pk, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => injectPack(pk)}
                  className="p-2.5 rounded-xl bg-white/[0.04] hover:bg-amber-400/15 border border-white/10 text-right transition"
                >
                  <p className="text-[11px] font-black text-amber-200">{pk.label}</p>
                  <p className="text-[10px] text-white/65 truncate mt-0.5">{pk.lines[0]}</p>
                </button>
              ))}
            </div>
          )}

          {/* Phases 23 & 24: Silence Trimmer Pacing + Safe Zones */}
          {tab === "pacing" && (
            <div className="space-y-2.5">
              <div className="grid grid-cols-3 gap-1.5">
                {[
                  { sec: 1.8, label: "⚡ تيك توك سريع (1.8ث)" },
                  { sec: 2.5, label: "🔥 ريلز ديناميك (2.5ث)" },
                  { sec: 3.5, label: "🎬 سرد هادئ (3.5ث)" },
                ].map((p) => (
                  <button
                    key={p.sec}
                    type="button"
                    onClick={() => {
                      onFastPaceClips(p.sec);
                      onNotify(`تم ضبط القص التلقائي وإزالة الصمت (${p.sec} ثانية/لقطة)`);
                    }}
                    className="py-2 px-1.5 rounded-xl bg-indigo-500/20 border border-indigo-400/40 text-[10px] font-black text-indigo-100"
                  >
                    {p.label}
                  </button>
                ))}
              </div>
              <div className="rounded-xl bg-white/[0.03] border border-white/10 p-2.5 text-[10px] text-white/75 space-y-1">
                <p className="font-black text-amber-200">
                  📐 دليل المنطقة الآمنة لنسبة ({ratio}):
                </p>
                <p>
                  {ratio === "9:16"
                    ? "اترك 15% أعلى الشاشة و22% أسفلها فارغين عشان أزرار تيك توك وريلز متغطيش الكابشن العربي."
                    : ratio === "1:1"
                    ? "حافظ على النصوص في المنتصف بهامش 8% من كل جانب لمثالية فيد فيسبوك وإنستجرام."
                    : "اترك 10% أسفل الشاشة فارغاً لشريط تشغيل يوتيوب والترجمة."}
                </p>
              </div>
            </div>
          )}

          {/* Phase 25: AI B-Roll Scene Planner */}
          {tab === "broll" && (
            <div className="space-y-2">
              <textarea
                rows={3}
                value={scriptText}
                onChange={(e) => setScriptText(e.target.value)}
                placeholder="الصق السكريبت هنا (كل جملة في سطر) لتحويله لخطة لقطات B-Roll جاهزة للتصوير..."
                className="w-full rounded-xl bg-black/50 border border-white/15 p-2.5 text-[11px] text-white placeholder:text-white/40"
              />
              {brollShots.length > 0 && (
                <div className="space-y-1.5">
                  {brollShots.map((s) => (
                    <div
                      key={s.shot}
                      className="rounded-xl bg-white/[0.03] border border-white/10 p-2 text-[10px]"
                    >
                      <p className="font-black text-amber-200">
                        لقطة #{s.shot}: {s.visual}
                      </p>
                      <p className="text-white/80 mt-0.5">{s.line}</p>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => {
                      const out = brollShots
                        .map((s) => `لقطة ${s.shot}: ${s.line}\n↳ التصوير: ${s.visual}`)
                        .join("\n\n");
                      navigator.clipboard?.writeText(out);
                      onNotify(isEn ? "B-Roll shot list copied!" : "تم نسخ خطة لقطات B-Roll بنجاح 🎥");
                    }}
                    className="w-full py-2 rounded-xl bg-emerald-500 text-black font-black text-[11px]"
                  >
                    📋 نسخ خطة التصوير كاملة
                  </button>
                </div>
              )}
            </div>
          )}

          <WamdaVideoRepurpose40
            isEn={isEn}
            totalDuration={totalDuration}
            onNotify={onNotify}
          />
        </div>
      )}
    </div>
  );
}
