"use client";
import React, { useState, useEffect } from "react";
import {
  BrandBrainProfile,
  SavedEpisodeProject,
  loadBrandBrain,
  saveBrandBrain,
  loadSavedProjects,
  saveEpisodeProject,
  deleteSavedProject,
  setPendingStudioScript,
} from "../lib/brandBrain";
import {
  NicheIdeaMatrix30,
  EpisodeProAnalyticsBar30,
  EpisodeTeleprompterModal30,
} from "./EpisodeFactoryPro30";

interface AutoPilotProps {
  isEn: boolean;
  onOpenWhiteboard: () => void;
  onOpenMotion: () => void;
}

export default function AutoPilotEpisodeStudio({
  isEn,
  onOpenWhiteboard,
  onOpenMotion,
}: AutoPilotProps) {
  const [brand, setBrand] = useState<BrandBrainProfile>(loadBrandBrain);
  const [showBrainEditor, setShowBrainEditor] = useState(false);
  const [brainSavedToast, setBrainSavedToast] = useState(false);

  const [idea, setIdea] = useState("");
  const [format, setFormat] = useState<"reels" | "youtube">("reels");
  const [generating, setGenerating] = useState(false);
  const [genThumb, setGenThumb] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const [copiedKey, setCopiedKey] = useState("");

  const [currentEpisode, setCurrentEpisode] = useState<SavedEpisodeProject | null>(null);
  const [projects, setProjects] = useState<SavedEpisodeProject[]>([]);
  const [showProjects, setShowProjects] = useState(false);
  const [teleprompterOpen, setTeleprompterOpen] = useState(false);

  useEffect(() => {
    setBrand(loadBrandBrain());
    setProjects(loadSavedProjects());
  }, []);

  const handleSaveBrain = () => {
    saveBrandBrain(brand);
    setBrainSavedToast(true);
    setShowBrainEditor(false);
    window.setTimeout(() => setBrainSavedToast(false), 2200);
  };

  const handleCopy = (key: string, text: string) => {
    if (!text) return;
    navigator.clipboard?.writeText(text);
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey(""), 1600);
  };

  const generateFullEpisode = async () => {
    const cleanIdea = idea.trim();
    if (!cleanIdea || generating) return;
    setGenerating(true);
    setStatusMsg(
      isEn
        ? "⚡ Auto-Pilot building your full episode kit (Hook + Script + Titles + Hashtags)..."
        : "⚡ المصنع التلقائي بيبني حلقتك كاملة (هوك + سكريبت + عناوين + وصف + هاشتاجات)..."
    );
    try {
      const res = await fetch("/api/episode-factory", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idea: cleanIdea, format, isEn, brand }),
      });
      const data = await res.json();
      if (!res.ok || !data?.script) {
        setStatusMsg(isEn ? `⚠️ ${data?.error || "Busy — retry in 3s"}` : `⚠️ ${data?.error || "السيرفر مشغول لحظة — جرّب تاني"}`);
        setGenerating(false);
        return;
      }

      const project: SavedEpisodeProject = {
        id: `ep_${Date.now()}`,
        createdAt: new Date().toLocaleString(isEn ? "en-US" : "ar-EG", {
          month: "short",
          day: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        }),
        idea: cleanIdea,
        format,
        hook: String(data.hook || ""),
        script: String(data.script || ""),
        titles: Array.isArray(data.titles) ? data.titles : [],
        description: String(data.description || ""),
        timestamps: Array.isArray(data.timestamps) ? data.timestamps : [],
        hashtags: Array.isArray(data.hashtags) ? data.hashtags : [],
      };
      setCurrentEpisode(project);
      setProjects(saveEpisodeProject(project));
      setStatusMsg(
        isEn
          ? "✅ Full episode ready & auto-saved to My Projects!"
          : "✅ الحلقة كاملة جاهزة واتحفظت تلقائيًا في مشاريعي!"
      );
    } catch {
      setStatusMsg(isEn ? "⚠️ Connection error — retry." : "⚠️ خطأ اتصال — جرّب تاني.");
    }
    setGenerating(false);
  };

  const generateEpisodeThumbnail = async () => {
    if (!currentEpisode || genThumb) return;
    setGenThumb(true);
    try {
      const res = await fetch("/api/scene-art", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: currentEpisode.titles[0] || currentEpisode.idea,
          narration: currentEpisode.hook || currentEpisode.idea,
          mode: "motion",
          ratio: currentEpisode.format === "reels" ? "9:16" : "16:9",
        }),
      });
      const data = await res.json();
      if (res.ok && data?.dataUrl) {
        const updated: SavedEpisodeProject = { ...currentEpisode, thumbnailUrl: String(data.dataUrl) };
        setCurrentEpisode(updated);
        setProjects(saveEpisodeProject(updated));
      }
    } catch {
      // ignore
    }
    setGenThumb(false);
  };

  const sendToStudio = (target: "whiteboard" | "motion") => {
    if (!currentEpisode?.script) return;
    setPendingStudioScript(currentEpisode.script, brand.handle);
    if (target === "whiteboard") {
      onOpenWhiteboard();
    } else {
      onOpenMotion();
    }
  };


  return (
    <div className="space-y-3" dir={isEn ? "ltr" : "rtl"}>
      {/* Header + Brand Brain Summary Card */}
      <div className="rounded-3xl bg-gradient-to-br from-white/[0.05] via-black/90 to-amber-500/[0.05] border border-violet-400/30 p-3.5 shadow-2xl space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-black text-white">
              {isEn ? "🚀 1-Click Episode Factory (Auto-Pilot)" : "🚀 مصنع الحلقات الكامل بضغطة واحدة"}
            </h2>
            <p className="text-[11px] text-violet-200/80">
              {isEn
                ? "Idea -> Viral Script + Titles + Thumbnail + Instant Video Studio"
                : "فكرة واحدة ← سكريبت + عناوين + وصف + هاشتاجات + غلاف + نقل فوري للفيديو"}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowProjects((v) => !v)}
            className="shrink-0 rounded-xl bg-white/10 border border-white/15 px-2.5 py-1.5 text-[10px] font-black text-amber-200"
          >
            💾 {isEn ? `Projects (${projects.length})` : `مشاريعي (${projects.length})`}
          </button>
        </div>

        {/* Brand Brain Bar */}
        <div className="rounded-2xl bg-black/40 border border-white/10 p-2.5 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="text-[10px] font-black text-emerald-300">
              🧠 {isEn ? "Channel / Brand Brain" : "ذاكرة القناة والبراند (تشتغل تلقائيًا)"}
              {brainSavedToast && <span className="mr-2 text-amber-300">✅ تم الحفظ</span>}
            </div>
            <div className="text-[11px] font-bold text-white truncate">
              {brand.channelName} ({brand.handle}) • {brand.dialect}
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowBrainEditor((v) => !v)}
            className="shrink-0 rounded-xl bg-emerald-500/20 border border-emerald-400/40 px-2.5 py-1 text-[10px] font-black text-emerald-200"
          >
            {showBrainEditor ? (isEn ? "Close" : "إغلاق") : isEn ? "✏️ Edit" : "✏️ تعديل"}
          </button>
        </div>

        {showBrainEditor && (
          <div className="rounded-2xl bg-black/55 border border-emerald-400/30 p-3 space-y-2">
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={brand.channelName}
                onChange={(e) => setBrand({ ...brand, channelName: e.target.value })}
                placeholder={isEn ? "Channel Name" : "اسم القناة أو البراند"}
                className="rounded-xl bg-white/10 border border-white/15 px-2.5 py-2 text-xs text-white"
              />
              <input
                type="text"
                value={brand.handle}
                onChange={(e) => setBrand({ ...brand, handle: e.target.value })}
                placeholder="@Handle"
                className="rounded-xl bg-white/10 border border-white/15 px-2.5 py-2 text-xs text-white"
              />
            </div>
            <input
              type="text"
              value={brand.niche}
              onChange={(e) => setBrand({ ...brand, niche: e.target.value })}
              placeholder={isEn ? "Channel Niche" : "مجال القناة (مثلاً: تطوير الذات، قصص، تجارة)"}
              className="w-full rounded-xl bg-white/10 border border-white/15 px-2.5 py-2 text-xs text-white"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={brand.dialect}
                onChange={(e) => setBrand({ ...brand, dialect: e.target.value })}
                placeholder={isEn ? "Dialect / Language" : "اللهجة (مثلاً: مصري قريب)"}
                className="rounded-xl bg-white/10 border border-white/15 px-2.5 py-2 text-xs text-white"
              />
              <input
                type="text"
                value={brand.tone}
                onChange={(e) => setBrand({ ...brand, tone: e.target.value })}
                placeholder={isEn ? "Tone" : "الأسلوب (مشوّق وعملي)"}
                className="rounded-xl bg-white/10 border border-white/15 px-2.5 py-2 text-xs text-white"
              />
            </div>
            <button
              type="button"
              onClick={handleSaveBrain}
              className="w-full py-2 rounded-xl bg-emerald-500 text-black font-black text-xs"
            >
              ✅ {isEn ? "Save Channel Identity" : "حفظ هوية القناة تلقائيًا"}
            </button>
          </div>
        )}

        {/* Saved Projects Drawer */}
        {showProjects && (
          <div className="rounded-2xl bg-black/55 border border-amber-400/30 p-3 space-y-2 max-h-60 overflow-y-auto">
            <div className="text-[11px] font-black text-amber-200">
              📂 {isEn ? "Your Auto-Saved Episodes" : "مشاريعك وحلقاتك المحفوظة تلقائيًا"}
            </div>
            {projects.length === 0 ? (
              <p className="text-[11px] text-white/55">
                {isEn ? "No saved projects yet — generate your first episode below!" : "لسه مفيش مشاريع محفوظة — اصنع أول حلقة تحت وهتتحفظ تلقائيًا!"}
              </p>
            ) : (
              projects.map((p) => (
                <div
                  key={p.id}
                  className="rounded-xl bg-white/5 border border-white/10 p-2 flex items-center justify-between gap-2"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setCurrentEpisode(p);
                      setIdea(p.idea);
                      setFormat(p.format);
                      setShowProjects(false);
                    }}
                    className="text-right min-w-0 flex-1"
                  >
                    <div className="text-xs font-bold text-white truncate">{p.titles[0] || p.idea}</div>
                    <div className="text-[10px] text-white/50">
                      {p.format === "reels" ? "📱 Reels" : "📺 YouTube"} • {p.createdAt}
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setProjects(deleteSavedProject(p.id))}
                    className="shrink-0 px-2 py-1 rounded-lg bg-red-500/20 text-red-200 text-[10px] font-bold"
                  >
                    🗑️
                  </button>
                </div>
              ))
            )}
          </div>
        )}

        {/* Format Selector */}
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setFormat("reels")}
            className={`py-2 rounded-xl text-xs font-black border transition ${
              format === "reels"
                ? "bg-amber-500/25 border-amber-400 text-amber-100"
                : "bg-white/5 border-white/10 text-white/60"
            }`}
          >
            📱 {isEn ? "Viral Reel / Short (45s)" : "ريلز / شورتس (45 ثانية)"}
          </button>
          <button
            type="button"
            onClick={() => setFormat("youtube")}
            className={`py-2 rounded-xl text-xs font-black border transition ${
              format === "youtube"
                ? "bg-sky-500/25 border-sky-400 text-sky-100"
                : "bg-white/5 border-white/10 text-white/60"
            }`}
          >
            📺 {isEn ? "YouTube Episode (3-4m)" : "حلقة يوتيوب (3–4 دقائق)"}
          </button>
        </div>

        {/* Idea Input */}
        <textarea
          rows={3}
          value={idea}
          onChange={(e) => setIdea(e.target.value)}
          placeholder={
            isEn
              ? "Type ONE episode idea (e.g., How to beat procrastination in 5 minutes)..."
              : "اكتب فكرة الحلقة في سطر واحد (مثلاً: إزاي تبطل تسويف في 3 خطوات)..."
          }
          className="w-full rounded-2xl bg-black/45 border border-white/15 p-3 text-xs text-white placeholder-white/45 focus:outline-none focus:border-violet-400"
        />

        {/* Phase 5: Niche Idea Matrix 3.0 */}
        <NicheIdeaMatrix30 isEn={isEn} onPickIdea={(q) => setIdea(q)} />

        <button
          type="button"
          onClick={generateFullEpisode}
          disabled={generating || idea.trim().length < 3}
          className="w-full py-3 rounded-2xl bg-gradient-to-r from-violet-600 via-fuchsia-600 to-amber-500 text-white font-black text-xs shadow-xl active:scale-[0.98] disabled:opacity-50"
        >
          {generating
            ? isEn
              ? "⚡ Generating Full Episode Kit..."
              : "⚡ جاري بناء الحلقة الكاملة..."
            : isEn
            ? "🚀 Build Complete Episode in 1 Click"
            : "🚀 اصنع الحلقة الكاملة بضغطة واحدة"}
        </button>

        {statusMsg && (
          <div className="rounded-xl bg-black/40 border border-white/10 px-3 py-2 text-[11px] font-bold text-emerald-200 text-center">
            {statusMsg}
          </div>
        )}
      </div>

      {/* Generated Episode Package Output */}
      {currentEpisode && (
        <div className="rounded-3xl bg-slate-900/90 border border-white/15 p-3.5 space-y-3 shadow-2xl">
          <EpisodeProAnalyticsBar30
            isEn={isEn}
            episode={currentEpisode}
            onOpenTeleprompter={() => setTeleprompterOpen(true)}
            onCopiedAll={() =>
              setStatusMsg(
                isEn
                  ? "✅ Complete episode publish pack copied!"
                  : "✅ تم نسخ باقة الحلقة الكاملة للحافظة!"
              )
            }
          />

          {/* 1-Tap Direct Launch into Video Studios */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => sendToStudio("whiteboard")}
              className="py-2.5 px-2 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 text-black font-black text-xs shadow-lg active:scale-95"
            >
              🖍️ {isEn ? "Animate in Whiteboard" : "حوّله فيديو سبورة فورًا"}
            </button>
            <button
              type="button"
              onClick={() => sendToStudio("motion")}
              className="py-2.5 px-2 rounded-2xl bg-gradient-to-r from-sky-500 to-violet-600 text-white font-black text-xs shadow-lg active:scale-95"
            >
              🎬 {isEn ? "Animate in Motion Pro" : "حوّله موشن جرافيكس فورًا"}
            </button>
          </div>

          {/* 1-Click Episode Thumbnail */}
          <div className="rounded-2xl bg-black/40 border border-white/10 p-2.5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-black text-fuchsia-200">
                🎨 {isEn ? "Episode Cover / Thumbnail" : "غلاف الحلقة (Thumbnail)"}
              </span>
              <button
                type="button"
                onClick={generateEpisodeThumbnail}
                disabled={genThumb}
                className="rounded-xl bg-fuchsia-600/80 px-2.5 py-1 text-[10px] font-black text-white disabled:opacity-50"
              >
                {genThumb ? "⏳ جاري الرسم..." : currentEpisode.thumbnailUrl ? "🔄 غلاف آخر" : "✨ ولّد غلاف AI"}
              </button>
            </div>
            {currentEpisode.thumbnailUrl && (
              <div className="space-y-1.5">
                <img
                  src={currentEpisode.thumbnailUrl}
                  alt="Thumbnail"
                  className="w-full rounded-xl border border-white/15 max-h-56 object-cover"
                />
                <a
                  href={currentEpisode.thumbnailUrl}
                  download={`wamda-cover-${Date.now()}.png`}
                  className="block w-full text-center py-1.5 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-[11px] font-black"
                >
                  ⬇️ {isEn ? "Download Cover Image" : "تحميل صورة الغلاف"}
                </a>
              </div>
            )}
          </div>

          {/* Titles */}
          <div className="rounded-2xl bg-black/40 border border-white/10 p-2.5 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-black text-amber-300">
                🔥 {isEn ? "3 Viral Titles" : "3 عناوين خاطفة للنقر"}
              </span>
              <button
                type="button"
                onClick={() => handleCopy("titles", currentEpisode.titles.join("\n"))}
                className="text-[10px] font-bold text-white/70"
              >
                {copiedKey === "titles" ? "✅ تم النسخ" : "📋 نسخ"}
              </button>
            </div>
            {currentEpisode.titles.map((t, i) => (
              <div key={i} className="text-xs font-bold text-white bg-white/5 rounded-lg px-2.5 py-1.5">
                {i + 1}. {t}
              </div>
            ))}
          </div>

          {/* Full Script */}
          <div className="rounded-2xl bg-black/40 border border-white/10 p-2.5 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-black text-sky-300">
                📝 {isEn ? "Full Voiceover Script" : "السكريبت الكامل جاهز للتعليق الصوتي"}
              </span>
              <button
                type="button"
                onClick={() => handleCopy("script", currentEpisode.script)}
                className="text-[10px] font-bold text-white/70"
              >
                {copiedKey === "script" ? "✅ تم النسخ" : "📋 نسخ السكريبت"}
              </button>
            </div>
            <p className="text-xs text-white/90 whitespace-pre-wrap leading-relaxed">
              {currentEpisode.script}
            </p>
          </div>

          {/* Description + Timestamps + Hashtags */}
          <div className="rounded-2xl bg-black/40 border border-white/10 p-2.5 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-black text-emerald-300">
                📣 {isEn ? "Description, Chapters & Hashtags" : "الوصف والفصول والهاشتاجات (جاهز للنسخ)"}
              </span>
              <button
                type="button"
                onClick={() =>
                  handleCopy(
                    "meta",
                    `${currentEpisode.description}\n\n${currentEpisode.timestamps.join("\n")}\n\n${currentEpisode.hashtags.join(" ")}`
                  )
                }
                className="text-[10px] font-bold text-white/70"
              >
                {copiedKey === "meta" ? "✅ تم النسخ" : "📋 نسخ الكل"}
              </button>
            </div>
            <p className="text-[11px] text-white/80 whitespace-pre-wrap">{currentEpisode.description}</p>
            {currentEpisode.timestamps.length > 0 && (
              <div className="text-[10px] text-amber-200/90 font-mono whitespace-pre-wrap">
                {currentEpisode.timestamps.join("\n")}
              </div>
            )}
            {currentEpisode.hashtags.length > 0 && (
              <div className="text-[11px] text-sky-300 font-bold">
                {currentEpisode.hashtags.join(" ")}
              </div>
            )}
          </div>
        </div>
      )}

      {currentEpisode && (
        <EpisodeTeleprompterModal30
          open={teleprompterOpen}
          isEn={isEn}
          script={currentEpisode.script}
          title={currentEpisode.titles[0] || currentEpisode.idea}
          onClose={() => setTeleprompterOpen(false)}
        />
      )}
    </div>
  );
}
