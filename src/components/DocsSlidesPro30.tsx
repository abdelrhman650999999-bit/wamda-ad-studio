"use client";
import WamdaDocsStudy40 from "./WamdaDocsStudy40";
import React from "react";
import { triggerHaptic } from "./WamdaDesignSystem30";

export type DocsMode30 =
  | "slides"
  | "pdf"
  | "infographic"
  | "exam"
  | "podcast"
  | "mindmap"
  | "flashcards";

export interface DocsBlueprint30 {
  id: string;
  arLabel: string;
  enLabel: string;
  mode: DocsMode30;
  count: number;
  topicAr: string;
  topicEn: string;
}

const DOCS_BLUEPRINTS_30: DocsBlueprint30[] = [
  {
    id: "pitch-deck",
    arLabel: "📊 عرض مشروع ناشئ",
    enLabel: "📊 Startup Pitch Deck",
    mode: "slides",
    count: 8,
    topicAr: "خطة إطلاق مشروع رقمي وتطبيق ذكي لتحقيق نمو سريع في 2026",
    topicEn: "2026 Digital Product & Mobile SaaS Launch Pitch Deck",
  },
  {
    id: "study-pdf",
    arLabel: "📄 مذكرة ومراجعة PDF",
    enLabel: "📄 Study Guide PDF",
    mode: "pdf",
    count: 6,
    topicAr: "مراجعة شاملة ومنظمة لأهم النقاط والتعريفات والمقارنات قبل الامتحان",
    topicEn: "Comprehensive Exam Review Guide: Key Concepts & Comparisons",
  },
  {
    id: "auto-exam",
    arLabel: "📝 امتحان 10 أسئلة",
    enLabel: "📝 10-Question Exam",
    mode: "exam",
    count: 10,
    topicAr: "اختبار تفاعلي شامل بأسئلة اختيار من متعدد وتصحيح فوري مع الشرح",
    topicEn: "Interactive Multiple-Choice Assessment with Instant Grading",
  },
  {
    id: "info-hd",
    arLabel: "🎨 إنفوجرافيك HD",
    enLabel: "🎨 HD Infographic",
    mode: "infographic",
    count: 6,
    topicAr: "6 خطوات عملية لإدارة الوقت ومضاعفة التركيز والإنجاز اليومي",
    topicEn: "6 Practical Steps to Master Time Management & Deep Focus",
  },
  {
    id: "mindmap",
    arLabel: "🧠 خريطة ذهنية",
    enLabel: "🧠 Study Mind Map",
    mode: "mindmap",
    count: 7,
    topicAr: "خريطة ذهنية مبسطة تربط أهم المفاهيم والأسباب والنتائج للدرس",
    topicEn: "Visual Mind Map Linking Core Concepts, Causes & Outcomes",
  },
  {
    id: "flashcards",
    arLabel: "🃏 بطاقات مراجعة",
    enLabel: "🃏 Flashcards Pack",
    mode: "flashcards",
    count: 10,
    topicAr: "أهم 10 مصطلحات وجمل أساسية مع الشرح والمثال التطبيقي",
    topicEn: "Top 10 Essential Concepts & Phrases with Practical Examples",
  },
];

export default function DocsSlidesPro30({
  isEn,
  activeMode,
  onApplyBlueprint,
}: {
  isEn: boolean;
  activeMode: DocsMode30;
  onApplyBlueprint: (bp: DocsBlueprint30) => void;
}) {
  return (
    <div className="rounded-2xl bg-black/45 border border-indigo-400/30 p-3 space-y-2">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-1.5">
          <span className="px-2 py-0.5 rounded-lg bg-gradient-to-r from-indigo-400 to-amber-300 text-slate-950 text-[10px] font-black">
            DOCS 3.0 PRO
          </span>
          <span className="text-[11px] font-black text-white">
            {isEn ? "6 Instant Academic & Business Kits" : "6 قوالب تعليمية وتجارية جاهزة بضغطة"}
          </span>
        </div>
        <span className="text-[10px] font-bold text-indigo-200/80">
          {isEn ? "PPTX • PDF • Exam • MindMap" : "بوربوينت • PDF • امتحان • خريطة"}
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
        {DOCS_BLUEPRINTS_30.map((bp) => {
          const active = activeMode === bp.mode;
          return (
            <button
              key={bp.id}
              type="button"
              onClick={() => {
                triggerHaptic("success");
                onApplyBlueprint(bp);
              }}
              className={`px-2.5 py-2 rounded-xl text-start border text-[10.5px] font-black wamda-press truncate ${
                active
                  ? "bg-indigo-400/25 text-amber-200 border-amber-300/50"
                  : "bg-white/[0.05] text-white/90 border-white/10 hover:bg-indigo-500/20 hover:border-indigo-400/40"
              }`}
            >
              {isEn ? bp.enLabel : bp.arLabel}
            </button>
          );
        })}
      </div>
          <WamdaDocsStudy40 isEn={isEn} />
    </div>
  );
}
