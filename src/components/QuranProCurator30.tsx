"use client";
import WamdaQuranStudio40 from "./WamdaQuranStudio40";
import React, { useState } from "react";
import { triggerHaptic } from "./WamdaDesignSystem30";

export interface CuratedAyahPack30 {
  id: string;
  arTitle: string;
  enTitle: string;
  surah: number;
  from: number;
  to: number;
  surahAr: string;
}

const CURATED_QURAN_PACKS: CuratedAyahPack30[] = [
  {
    id: "sharh",
    arTitle: "🌿 انشراح الصدر (الشرح)",
    enTitle: "🌿 Relief (Ash-Sharh)",
    surah: 94,
    from: 1,
    to: 8,
    surahAr: "الشرح",
  },
  {
    id: "kursi",
    arTitle: "👑 آية الكرسي (البقرة 255)",
    enTitle: "👑 Ayat Al-Kursi",
    surah: 2,
    from: 255,
    to: 255,
    surahAr: "البقرة",
  },
  {
    id: "raad",
    arTitle: "🤍 طمأنينة القلب (الرعد 28)",
    enTitle: "🤍 Peace of Heart",
    surah: 13,
    from: 28,
    to: 29,
    surahAr: "الرعد",
  },
  {
    id: "talaq",
    arTitle: "✨ الرزق والتوكل (الطلاق 2-3)",
    enTitle: "✨ Provision & Trust",
    surah: 65,
    from: 2,
    to: 3,
    surahAr: "الطلاق",
  },
  {
    id: "zumar",
    arTitle: "🌙 باب الرحمة (الزمر 53-54)",
    enTitle: "🌙 Endless Mercy",
    surah: 39,
    from: 53,
    to: 54,
    surahAr: "الزمر",
  },
  {
    id: "kahf",
    arTitle: "🕌 نور الجمعة (الكهف 1-10)",
    enTitle: "🕌 Friday Al-Kahf",
    surah: 18,
    from: 1,
    to: 10,
    surahAr: "الكهف",
  },
  {
    id: "baqarah-end",
    arTitle: "🛡️ أواخر البقرة (285-286)",
    enTitle: "🛡️ End of Al-Baqarah",
    surah: 2,
    from: 285,
    to: 286,
    surahAr: "البقرة",
  },
  {
    id: "ikhlas",
    arTitle: "💎 سورة الإخلاص (1-4)",
    enTitle: "💎 Surah Al-Ikhlas",
    surah: 112,
    from: 1,
    to: 4,
    surahAr: "الإخلاص",
  },
];

export default function QuranProCurator30({
  isEn,
  activeSurahNum,
  activeSurahName,
  fromAyah,
  toAyah,
  onSelectPack,
}: {
  isEn: boolean;
  activeSurahNum: number;
  activeSurahName: string;
  fromAyah: number;
  toAyah: number;
  onSelectPack: (pack: CuratedAyahPack30) => void;
}) {
  const [copied, setCopied] = useState(false);

  const copyPublishCaption = () => {
    triggerHaptic("success");
    const text = isEn
      ? `📖 Holy Quran Recitation — Surah ${activeSurahName} (${fromAyah}–${toAyah})\n🤍 Pure recitation with zero background music. Share for Sadaqah Jariyah.\n#Quran #HolyQuran #QuranRecitation #IslamicReels`
      : `📖 تلاوة خاشعة من سورة ${activeSurahName} (الآيات ${fromAyah} – ${toAyah})\n🤍 تلاوة صافية بدون أي موسيقى — شاركها بنية الصدقة الجارية.\n#القرآن_الكريم #تلاوة_خاشعة #قرآن #سورة_${activeSurahName.replace(/\s+/g, "_")}`;
    navigator.clipboard?.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="rounded-2xl bg-black/45 border border-emerald-400/35 p-3 space-y-2.5">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-1.5">
          <span className="px-2 py-0.5 rounded-lg bg-gradient-to-r from-emerald-300 to-amber-300 text-slate-950 text-[10px] font-black">
            QURAN 3.0
          </span>
          <span className="text-[11px] font-black text-white">
            {isEn ? "8 Instant Viral Ayah Reels" : "8 باقات آيات مؤثرة جاهزة للريلز بضغطة"}
          </span>
        </div>
        <button
          type="button"
          onClick={copyPublishCaption}
          className="px-2.5 py-1 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/40 text-emerald-200 text-[10px] font-black wamda-press"
        >
          {copied ? "✅ تم نسخ وصف التلاوة" : isEn ? "📋 Copy Caption" : "📋 نسخ وصف النشر"}
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
        {CURATED_QURAN_PACKS.map((pk) => {
          const active =
            activeSurahNum === pk.surah && fromAyah === pk.from && toAyah === pk.to;
          return (
            <button
              key={pk.id}
              type="button"
              onClick={() => {
                triggerHaptic("success");
                onSelectPack(pk);
              }}
              className={`px-2.5 py-2 rounded-xl text-start border text-[10.5px] font-black wamda-press truncate ${
                active
                  ? "bg-emerald-400 text-slate-950 border-emerald-300 shadow"
                  : "bg-white/[0.05] text-white/90 border-white/10 hover:bg-emerald-500/20 hover:border-emerald-400/40"
              }`}
            >
              {isEn ? pk.enTitle : pk.arTitle}
            </button>
          );
        })}
      </div>

      <WamdaQuranStudio40
        isEn={isEn}
        activeSurahName={activeSurahName}
        fromAyah={fromAyah}
        toAyah={toAyah}
      />
    </div>
  );
}
