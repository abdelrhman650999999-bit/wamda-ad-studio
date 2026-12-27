"use client";
import React, { useState, useEffect, useRef } from "react";
import {
  ChannelDnaV91,
  loadChannelDnaV91,
  saveChannelDnaV91,
  loadReferralStateV91,
  recordReferralShareV91,
  getOrCreateDeviceIdV91,
} from "../lib/channelDnaV91";
import { saveBrandKitV71 } from "../lib/brandKitV71";
import { savePendingStudioScript } from "../lib/brandBrain";
import { replaceTrackedBlobUrl } from "../lib/safeBlobUrl";

type HubTab = "dna" | "batch5" | "thumb" | "referral" | "whatsapp";

type BatchReelItem = {
  day: string;
  title: string;
  hook: string;
  spokenScript: string;
  caption: string;
  hashtags: string;
};

type Props = {
  isEn: boolean;
  onSendScriptToAnim: (script: string, handle: string) => void;
};

const THUMB_THEMES = [
  { id: "daheeh", label: "⚡ الدحيح (أصفر/أسود)", bg1: "#09090b", bg2: "#27272a", accent: "#facc15", badgeBg: "#ef4444", text: "#ffffff" },
  { id: "wamda", label: "💎 ومضة وعي (بنفسجي/ذهبي)", bg1: "#0f0726", bg2: "#2e1065", accent: "#fbbf24", badgeBg: "#7c3aed", text: "#ffffff" },
  { id: "quran", label: "🌙 قرآني فخم (زمردي/ذهبي)", bg1: "#022c22", bg2: "#064e3b", accent: "#fde047", badgeBg: "#047857", text: "#f8fafc" },
  { id: "fire", label: "🔥 إعلاني ناري (أحمر/أسود)", bg1: "#180408", bg2: "#4c0519", accent: "#ff3b5c", badgeBg: "#f97316", text: "#ffffff" },
];

const OWNER_WA = "201098872363";

export default function GrowthEmpireHubV91({ isEn, onSendScriptToAnim }: Props) {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<HubTab>("dna");
  const [toast, setToast] = useState("");

  // 1) Channel DNA
  const [dna, setDna] = useState<ChannelDnaV91>(() => loadChannelDnaV91());

  // 2) Batch 5 Reels
  const [batchTopic, setBatchTopic] = useState("");
  const [batchDialect, setBatchDialect] = useState("egyptian");
  const [batchLoading, setBatchLoading] = useState(false);
  const [batchReels, setBatchReels] = useState<BatchReelItem[]>([]);

  // 3) Viral Thumbnail Maker
  const [thumbRatio, setThumbRatio] = useState<"16:9" | "9:16">("16:9");
  const [thumbTheme, setThumbTheme] = useState(THUMB_THEMES[0].id);
  const [thumbBadge, setThumbBadge] = useState("الحقيقة الصادمة ⚡");
  const [thumbLine1, setThumbLine1] = useState("ليه عقلك بيخدعك");
  const [thumbLine2, setThumbLine2] = useState("كل يوم بدون ما تحس؟");
  const [thumbPhotoUrl, setThumbPhotoUrl] = useState("");
  const thumbCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // 4) Referral
  const [refState, setRefState] = useState(() => loadReferralStateV91());

  // 5) WhatsApp Auto-Buy & Admin Code Generator
  const [selectedPlan, setSelectedPlan] = useState<"starter" | "pro" | "agency" | "lifetime">("pro");
  const [adminPin, setAdminPin] = useState("");
  const [adminTier, setAdminTier] = useState<"starter" | "pro" | "agency" | "lifetime">("pro");
  const [customerPhone, setCustomerPhone] = useState("");
  const [generatedCode, setGeneratedCode] = useState("");
  const [adminBusy, setAdminBusy] = useState(false);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2600);
  };

  useEffect(() => {
    setDna(loadChannelDnaV91());
    setRefState(loadReferralStateV91());
  }, []);

  // Draw Thumbnail Canvas whenever settings change
  useEffect(() => {
    if (!open || tab !== "thumb") return;
    const cv = thumbCanvasRef.current;
    if (!cv) return;
    const W = thumbRatio === "16:9" ? 1280 : 1080;
    const H = thumbRatio === "16:9" ? 720 : 1920;
    cv.width = W;
    cv.height = H;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    const theme = THUMB_THEMES.find((t) => t.id === thumbTheme) || THUMB_THEMES[0];

    const renderBase = (img?: HTMLImageElement) => {
      const grad = ctx.createLinearGradient(0, 0, W, H);
      grad.addColorStop(0, theme.bg1);
      grad.addColorStop(1, theme.bg2);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      if (img) {
        const scale = Math.max(W / img.width, H / img.height);
        const dw = img.width * scale;
        const dh = img.height * scale;
        ctx.save();
        ctx.globalAlpha = 0.42;
        ctx.drawImage(img, (W - dw) / 2, (H - dh) / 2, dw, dh);
        ctx.restore();
      }

      // Dramatic spotlight glow
      const glow = ctx.createRadialGradient(W * 0.5, H * 0.45, 40, W * 0.5, H * 0.45, W * 0.65);
      glow.addColorStop(0, theme.accent + "33");
      glow.addColorStop(1, "rgba(0,0,0,0.68)");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, W, H);

      // Border frame
      ctx.strokeStyle = theme.accent;
      ctx.lineWidth = 14;
      ctx.strokeRect(20, 20, W - 40, H - 40);

      // Top Badge
      ctx.textAlign = "center";
      ctx.direction = "rtl";
      if (thumbBadge.trim()) {
        const bw = Math.min(W - 140, Math.max(360, thumbBadge.length * 34));
        const bh = 74;
        const bx = (W - bw) / 2;
        const by = thumbRatio === "16:9" ? 86 : 380;
        ctx.fillStyle = theme.badgeBg;
        ctx.beginPath();
        ctx.roundRect(bx, by, bw, bh, 18);
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.font = `900 ${thumbRatio === "16:9" ? 38 : 44}px ${dna.captionFont}, Cairo, sans-serif`;
        ctx.fillText(thumbBadge.trim(), W / 2, by + 50);
      }

      // Giant Headline Line 1 & 2
      const fSize = thumbRatio === "16:9" ? 94 : 108;
      const y1 = thumbRatio === "16:9" ? 320 : 880;
      const y2 = y1 + fSize * 1.32;
      ctx.font = `900 ${fSize}px ${dna.captionFont}, Cairo, sans-serif`;
      ctx.lineWidth = 14;
      ctx.strokeStyle = "#000000";

      ctx.strokeText(thumbLine1, W / 2, y1, W - 120);
      ctx.fillStyle = theme.text;
      ctx.fillText(thumbLine1, W / 2, y1, W - 120);

      ctx.strokeText(thumbLine2, W / 2, y2, W - 120);
      ctx.fillStyle = theme.accent;
      ctx.fillText(thumbLine2, W / 2, y2, W - 120);

      // Channel Handle watermark at bottom
      ctx.font = `800 ${thumbRatio === "16:9" ? 34 : 40}px ${dna.captionFont}, Cairo, sans-serif`;
      ctx.fillStyle = "rgba(255,255,255,0.86)";
      ctx.fillText(`${dna.channelName}  •  ${dna.channelHandle}`, W / 2, H - 64);
    };

    if (thumbPhotoUrl) {
      const im = new Image();
      im.crossOrigin = "anonymous";
      im.onload = () => renderBase(im);
      im.onerror = () => renderBase();
      im.src = thumbPhotoUrl;
    } else {
      renderBase();
    }
  }, [open, tab, thumbRatio, thumbTheme, thumbBadge, thumbLine1, thumbLine2, thumbPhotoUrl, dna]);

  const handleSaveDna = () => {
    const updated = saveChannelDnaV91(dna);
    setDna(updated);
    saveBrandKitV71({ channelHandle: updated.channelHandle || "@WamdaWai" });
    notify("✅ تم حفظ بروفايل قناتك وربطه بكل الاستوديوهات!");
  };

  const handleGenerateBatch5 = async () => {
    if (!batchTopic.trim()) {
      notify("اكتب فكرة أو موضوع السلسلة الأول!");
      return;
    }
    setBatchLoading(true);
    try {
      const res = await fetch("/api/batch-reels-v91", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic: batchTopic.trim(),
          dialect: batchDialect,
          channelName: dna.channelName,
          outroLine: dna.outroLine,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "فشل التوليد");
      setBatchReels(Array.isArray(data.reels) ? data.reels : []);
      notify("🎬 تم تجهيز 5 ريلز متكاملة جاهزة للتنفيذ والنشر!");
    } catch (e: unknown) {
      notify(e instanceof Error ? e.message : "حدث خطأ أثناء التوليد");
    } finally {
      setBatchLoading(false);
    }
  };

  const handleDownloadThumb = () => {
    const cv = thumbCanvasRef.current;
    if (!cv) return;
    cv.toBlob((blob) => {
      if (!blob) return;
      const url = replaceTrackedBlobUrl("v91:thumbDownload", blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `wamda-thumbnail-${thumbRatio.replace(":", "x")}.png`;
      a.click();
      notify("✅ تم تحميل الصورة المصغّرة بجودة HD!");
    }, "image/png");
  };

  const refLink =
    typeof window !== "undefined"
      ? `${window.location.origin}/?ref=${refState.myCode}`
      : `https://wamda-ad-studio.vercel.app/?ref=${refState.myCode}`;

  const handleShareReferral = () => {
    const updated = recordReferralShareV91();
    setRefState(updated);
    const msg = `جرّب تطبيق ومضة ستوديو PRO لصناعة فيديوهات الأنيميشن AI والقرآن والإعلانات من الموبايل بدون موسيقى 🔥👇
${refLink}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, "_blank");
    if (updated.referralsCount >= 3) {
      notify("🎉 مبروك! تم تفعيل مكافأة يومين PRO مجاناً!");
    } else {
      notify(`✅ تم تسجيل مشاركة (${updated.referralsCount}/3) لفتح يومين PRO!`);
    }
  };

  const handleCustomerWaBuy = () => {
    const devId = getOrCreateDeviceIdV91();
    const planNames: Record<string, string> = {
      starter: "باقة البداية Starter",
      pro: "باقة المحترفين PRO",
      agency: "باقة الوكالات Agency",
      lifetime: "باقة مدى الحياة VIP",
    };
    const msg = `السلام عليكم، أريد الاشتراك في ${planNames[selectedPlan]} في تطبيق ومضة ستوديو PRO.
كود جهازي: ${devId}
سأقوم بالتحويل عبر فودافون كاش (01098872363) الآن.`;
    window.open(`https://wa.me/${OWNER_WA}?text=${encodeURIComponent(msg)}`, "_blank");
  };

  const handleAdminGenCode = async () => {
    if (!adminPin.trim()) {
      notify("أدخل رقم الأدمن PIN أولاً");
      return;
    }
    setAdminBusy(true);
    try {
      const prefixMap: Record<string, string> = { starter: "ST", pro: "PR", agency: "AG", lifetime: "LT" };
      const rand4 = Math.random().toString(36).slice(2, 6).toUpperCase().replace(/[^A-Z0-9]/g, "X");
      const code = `WAMDA-${prefixMap[adminTier]}-${rand4}`;
      const res = await fetch("/api/license", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "register", code, tier: adminTier, pin: adminPin.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "رقم PIN غير صحيح");
      setGeneratedCode(code);
      notify(`✅ تم توليد وتسجيل الكود: ${code}`);
    } catch (e: unknown) {
      notify(e instanceof Error ? e.message : "خطأ في التوليد");
    } finally {
      setAdminBusy(false);
    }
  };

  const trialActive = refState.trialUntilMs > Date.now();

  return (
    <div className="rounded-2xl bg-slate-950/90 border border-amber-400/35 p-3 space-y-3">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div>
          <div className="text-xs font-black text-amber-300 flex items-center gap-1.5">
            <span>🚀</span>
            <span>{isEn ? "V91 Growth & Creator Empire Tools (5 Pro Tools)" : "أدوات النمو والانتشار الاحترافية V91 (5 أدوات جديدة)"}</span>
          </div>
          <div className="text-[10px] text-slate-400">
            بروفايل القناة • مصنع 5 ريلز • صانع الصور المصغّرة • نظام الدعوة • لوحة اشتراكات واتساب
          </div>
        </div>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-300 text-slate-950 text-[11px] font-black shadow"
        >
          {open ? "إغلاق الأدوات ▲" : "افتح أدوات V91 ▼"}
        </button>
      </div>

      {toast && (
        <div className="rounded-xl bg-emerald-500/20 border border-emerald-400/40 px-3 py-2 text-[11px] font-bold text-emerald-200">
          {toast}
        </div>
      )}

      {open && (
        <div className="space-y-3 pt-1 border-t border-white/10">
          {/* Sub-Tabs */}
          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {[
              { id: "dna", label: "🧬 بروفايل القناة" },
              { id: "batch5", label: "🎬 مصنع 5 ريلز" },
              { id: "thumb", label: "🖼️ صورة مصغّرة HD" },
              { id: "referral", label: "🎁 دعوة الأصدقاء" },
              { id: "whatsapp", label: "💬 واتساب والأدمن" },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id as HubTab)}
                className={`px-2.5 py-1.5 rounded-xl text-[11px] font-black whitespace-nowrap border ${
                  tab === item.id
                    ? "bg-amber-400 text-slate-950 border-amber-300"
                    : "bg-slate-900 text-slate-300 border-white/10"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* TAB 1: CHANNEL DNA */}
          {tab === "dna" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
              <label className="space-y-1">
                <span className="text-[11px] text-slate-300 font-bold">اسم القناة / البراند</span>
                <input
                  value={dna.channelName}
                  onChange={(e) => setDna({ ...dna, channelName: e.target.value })}
                  className="w-full rounded-xl bg-slate-900 border border-white/15 px-3 py-2 text-white"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[11px] text-slate-300 font-bold">معرّف القناة (@Handle)</span>
                <input
                  value={dna.channelHandle}
                  onChange={(e) => setDna({ ...dna, channelHandle: e.target.value })}
                  className="w-full rounded-xl bg-slate-900 border border-white/15 px-3 py-2 text-white"
                  dir="ltr"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[11px] text-slate-300 font-bold">خط الكابشن والغلاف</span>
                <select
                  value={dna.captionFont}
                  onChange={(e) => setDna({ ...dna, captionFont: e.target.value as ChannelDnaV91["captionFont"] })}
                  className="w-full rounded-xl bg-slate-900 border border-white/15 px-3 py-2 text-white"
                >
                  <option value="Cairo">Cairo (عصري وقوي)</option>
                  <option value="Amiri">Amiri (قرآني وكلاسيكي)</option>
                  <option value="Tajawal">Tajawal (نظيف وسلس)</option>
                </select>
              </label>
              <label className="space-y-1">
                <span className="text-[11px] text-slate-300 font-bold">أسلوب الصوت البشري الافتراضي</span>
                <select
                  value={dna.voiceTone}
                  onChange={(e) => setDna({ ...dna, voiceTone: e.target.value as ChannelDnaV91["voiceTone"] })}
                  className="w-full rounded-xl bg-slate-900 border border-white/15 px-3 py-2 text-white"
                >
                  <option value="daheeh">أسلوب الدحيح والوعي</option>
                  <option value="documentary">وثائقي فخم</option>
                  <option value="islamic">دعوي وروحاني</option>
                  <option value="commercial">إعلاني بيعي</option>
                </select>
              </label>
              <label className="space-y-1 sm:col-span-2">
                <span className="text-[11px] text-slate-300 font-bold">جملة الختام الثابتة (CTA)</span>
                <input
                  value={dna.outroLine}
                  onChange={(e) => setDna({ ...dna, outroLine: e.target.value })}
                  className="w-full rounded-xl bg-slate-900 border border-white/15 px-3 py-2 text-white"
                />
              </label>
              <button
                type="button"
                onClick={handleSaveDna}
                className="sm:col-span-2 py-2.5 rounded-xl bg-emerald-500 text-slate-950 font-black text-xs"
              >
                💾 حفظ بروفايل القناة وتطبيقه على كل الاستوديوهات
              </button>
            </div>
          )}

          {/* TAB 2: BATCH 5 REELS */}
          {tab === "batch5" && (
            <div className="space-y-2.5">
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  value={batchTopic}
                  onChange={(e) => setBatchTopic(e.target.value)}
                  placeholder="مثال: أسرار التركيز وبناء العادات / تأملات في سورة الكهف / عروض براند عطور..."
                  className="flex-1 rounded-xl bg-slate-900 border border-white/15 px-3 py-2 text-xs text-white"
                />
                <select
                  value={batchDialect}
                  onChange={(e) => setBatchDialect(e.target.value)}
                  className="rounded-xl bg-slate-900 border border-white/15 px-3 py-2 text-xs text-white"
                >
                  <option value="egyptian">عامية مصرية</option>
                  <option value="msa">فصحى سلسة</option>
                  <option value="gulf">خليجية بيضاء</option>
                </select>
                <button
                  type="button"
                  disabled={batchLoading}
                  onClick={handleGenerateBatch5}
                  className="px-4 py-2 rounded-xl bg-fuchsia-500 text-white font-black text-xs disabled:opacity-50"
                >
                  {batchLoading ? "جاري التوليد..." : "⚡ ولّد 5 ريلز الآن"}
                </button>
              </div>

              {batchReels.length > 0 && (
                <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
                  {batchReels.map((r, i) => (
                    <div key={i} className="rounded-xl bg-slate-900/90 border border-white/10 p-3 space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-black text-amber-300">{r.day} — {r.title}</span>
                        <span className="text-[10px] text-emerald-300 font-bold">ريل #{i + 1}</span>
                      </div>
                      <p className="text-[11px] text-slate-200 leading-relaxed">{r.spokenScript}</p>
                      <div className="text-[10px] text-cyan-300">{r.hashtags}</div>
                      <div className="flex gap-2 flex-wrap pt-1">
                        <button
                          type="button"
                          onClick={() => {
                            savePendingStudioScript(r.spokenScript, "motion", dna.channelHandle);
                            onSendScriptToAnim(r.spokenScript, dna.channelHandle);
                            notify("🎬 تم إرسال السكربت لاستوديو الأنيميشن السينمائي!");
                          }}
                          className="px-3 py-1.5 rounded-lg bg-amber-400 text-slate-950 font-black text-[11px]"
                        >
                          🎬 نفّذه فيديو أنيميشن AI فوراً
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard?.writeText(`${r.title}

${r.caption}
${r.hashtags}`).catch(() => {});
                            notify("📋 تم نسخ الوصف والهاشتاجات!");
                          }}
                          className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-200 font-bold text-[11px]"
                        >
                          📋 نسخ الكابشن
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: VIRAL THUMBNAIL MAKER */}
          {tab === "thumb" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 items-start">
              <div className="space-y-2 text-xs">
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setThumbRatio("16:9")}
                    className={`flex-1 py-1.5 rounded-lg font-black ${thumbRatio === "16:9" ? "bg-amber-400 text-slate-950" : "bg-slate-900 text-slate-300"}`}
                  >
                    📺 يوتيوب 16:9
                  </button>
                  <button
                    type="button"
                    onClick={() => setThumbRatio("9:16")}
                    className={`flex-1 py-1.5 rounded-lg font-black ${thumbRatio === "9:16" ? "bg-amber-400 text-slate-950" : "bg-slate-900 text-slate-300"}`}
                  >
                    📱 غلاف ريلز 9:16
                  </button>
                </div>
                <select
                  value={thumbTheme}
                  onChange={(e) => setThumbTheme(e.target.value)}
                  className="w-full rounded-xl bg-slate-900 border border-white/15 px-3 py-2 text-white"
                >
                  {THUMB_THEMES.map((t) => (
                    <option key={t.id} value={t.id}>{t.label}</option>
                  ))}
                </select>
                <input
                  value={thumbBadge}
                  onChange={(e) => setThumbBadge(e.target.value)}
                  placeholder="شارة علوية (مثال: الحقيقة الصادمة)"
                  className="w-full rounded-xl bg-slate-900 border border-white/15 px-3 py-2 text-white"
                />
                <input
                  value={thumbLine1}
                  onChange={(e) => setThumbLine1(e.target.value)}
                  placeholder="السطر الأول الضخم"
                  className="w-full rounded-xl bg-slate-900 border border-white/15 px-3 py-2 text-white"
                />
                <input
                  value={thumbLine2}
                  onChange={(e) => setThumbLine2(e.target.value)}
                  placeholder="السطر الثاني الملوّن"
                  className="w-full rounded-xl bg-slate-900 border border-white/15 px-3 py-2 text-white"
                />
                <label className="block rounded-xl bg-slate-900 border border-dashed border-white/25 px-3 py-2 text-center cursor-pointer text-[11px] text-slate-300">
                  📷 أضف صورة خلفية اختيارية من موبايلك
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) setThumbPhotoUrl(replaceTrackedBlobUrl("v91:thumbBg", f));
                    }}
                  />
                </label>
                <button
                  type="button"
                  onClick={handleDownloadThumb}
                  className="w-full py-2.5 rounded-xl bg-emerald-500 text-slate-950 font-black"
                >
                  ⬇️ تحميل الصورة المصغّرة HD (PNG)
                </button>
              </div>
              <div className="rounded-xl overflow-hidden border border-white/15 bg-black flex justify-center">
                <canvas
                  ref={thumbCanvasRef}
                  className={thumbRatio === "16:9" ? "w-full h-auto" : "max-h-72 w-auto"}
                />
              </div>
            </div>
          )}

          {/* TAB 4: REFERRAL VIRAL LOOP */}
          {tab === "referral" && (
            <div className="rounded-xl bg-slate-900/90 border border-cyan-400/30 p-3 space-y-2.5 text-xs">
              <div className="font-black text-cyan-300">
                🎁 شارك التطبيق مع 3 أصدقاء واحصل على يومين PRO مجاناً!
              </div>
              <div className="w-full h-2.5 rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-cyan-400 to-emerald-400 transition-all"
                  style={{ width: `${Math.min(100, (refState.referralsCount / 3) * 100)}%` }}
                />
              </div>
              <div className="flex justify-between text-[11px] text-slate-300 font-bold">
                <span>التقدّم: {refState.referralsCount} / 3 مشاركات</span>
                <span>{trialActive ? "✅ مكافأة PRO مفعّلة!" : "متاح الآن"}</span>
              </div>
              <div className="rounded-lg bg-slate-950 px-3 py-2 text-[11px] text-amber-200 break-all" dir="ltr">
                {refLink}
              </div>
              <div className="flex gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={handleShareReferral}
                  className="flex-1 py-2 rounded-xl bg-emerald-500 text-slate-950 font-black"
                >
                  📲 شارك الرابط على واتساب الآن
                </button>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(refLink).catch(() => {});
                    notify("📋 تم نسخ رابط الدعوة الخاص بك!");
                  }}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-white font-bold"
                >
                  نسخ الرابط
                </button>
              </div>
            </div>
          )}

          {/* TAB 5: WHATSAPP AUTO-BUY & ADMIN GENERATOR */}
          {tab === "whatsapp" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              {/* Customer Fast WhatsApp Subscription */}
              <div className="rounded-xl bg-slate-900/90 border border-emerald-400/30 p-3 space-y-2">
                <div className="font-black text-emerald-300">💳 اشتراك فوري عبر واتساب (للعملاء)</div>
                <select
                  value={selectedPlan}
                  onChange={(e) => setSelectedPlan(e.target.value as typeof selectedPlan)}
                  className="w-full rounded-xl bg-slate-950 border border-white/15 px-3 py-2 text-white"
                >
                  <option value="starter">باقة البداية Starter</option>
                  <option value="pro">باقة المحترفين PRO</option>
                  <option value="agency">باقة الوكالات Agency</option>
                  <option value="lifetime">باقة مدى الحياة VIP</option>
                </select>
                <div className="text-[11px] text-slate-400">
                  كود جهازك: <b className="text-amber-300">{getOrCreateDeviceIdV91()}</b>
                </div>
                <button
                  type="button"
                  onClick={handleCustomerWaBuy}
                  className="w-full py-2 rounded-xl bg-emerald-500 text-slate-950 font-black"
                >
                  💬 إرسال طلب الاشتراك على واتساب
                </button>
              </div>

              {/* Owner Admin Quick Code Generator */}
              <div className="rounded-xl bg-slate-900/90 border border-amber-400/30 p-3 space-y-2">
                <div className="font-black text-amber-300">🔐 لوحة الأدمن لتوليد وإرسال الأكواد</div>
                <div className="flex gap-2">
                  <input
                    type="password"
                    value={adminPin}
                    onChange={(e) => setAdminPin(e.target.value)}
                    placeholder="Admin PIN"
                    className="w-1/2 rounded-xl bg-slate-950 border border-white/15 px-3 py-2 text-white"
                  />
                  <select
                    value={adminTier}
                    onChange={(e) => setAdminTier(e.target.value as typeof adminTier)}
                    className="w-1/2 rounded-xl bg-slate-950 border border-white/15 px-2 py-2 text-white"
                  >
                    <option value="starter">Starter</option>
                    <option value="pro">PRO</option>
                    <option value="agency">Agency</option>
                    <option value="lifetime">Lifetime</option>
                  </select>
                </div>
                <input
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="رقم واتساب العميل (مثال: 2010xxxxxxxx)"
                  className="w-full rounded-xl bg-slate-950 border border-white/15 px-3 py-2 text-white"
                  dir="ltr"
                />
                <button
                  type="button"
                  disabled={adminBusy}
                  onClick={handleAdminGenCode}
                  className="w-full py-2 rounded-xl bg-amber-400 text-slate-950 font-black disabled:opacity-50"
                >
                  {adminBusy ? "جاري التسجيل..." : "⚡ ولّد وسجّل كود تفعيل جديد"}
                </button>
                {generatedCode && (
                  <div className="rounded-lg bg-slate-950 p-2 flex items-center justify-between gap-2">
                    <span className="font-black text-emerald-300" dir="ltr">{generatedCode}</span>
                    <button
                      type="button"
                      onClick={() => {
                        const phone = customerPhone.replace(/[^0-9]/g, "");
                        const txt = `أهلاً بك في ومضة ستوديو PRO 🌟
كود التفعيل الخاص بك هو:
${generatedCode}
افتح التطبيق ← الباقات ← أدخل الكود واضغط تفعيل.`;
                        window.open(`https://wa.me/${phone}?text=${encodeURIComponent(txt)}`, "_blank");
                      }}
                      className="px-2.5 py-1 rounded-lg bg-emerald-500 text-slate-950 font-black text-[11px]"
                    >
                      إرسال للعميل 📲
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
