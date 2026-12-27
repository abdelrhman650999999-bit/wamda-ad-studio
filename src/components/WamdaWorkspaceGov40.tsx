"use client";
import React, { useEffect, useState } from "react";

interface Props {
  isEn?: boolean;
  currentName?: string;
  currentOffer?: string;
}

type GovTab = "snapshots" | "brandio" | "reminders" | "trilingual" | "privacy";

interface SnapshotItem {
  id: string;
  label: string;
  createdAt: string;
  data: Record<string, string>;
}

interface PublishReminder {
  id: string;
  title: string;
  platform: string;
  dateStr: string;
  done: boolean;
}

const SNAPSHOTS_KEY = "wamda40_snapshots_v1";
const REMINDERS_KEY = "wamda40_publish_reminders_v1";
const PRIVACY_KEY = "wamda40_privacy_shield_v1";

const TRILINGUAL_PACK = [
  {
    key: "cta",
    ar: "ابعتلنا رسالة دلوقتي للتفاصيل والمعاينة قبل الاستلام.",
    en: "Message us today for full details and inspection before payment.",
    fr: "Envoyez-nous un message dès maintenant pour les détails et la livraison.",
  },
  {
    key: "bio",
    ar: "محتوى احترافي بصوت واضح وبدون موسيقى | جودة مضمونة وتوصيل سريع.",
    en: "Clear zero-music content & fast doorstep delivery you can trust.",
    fr: "Contenu clair sans musique et livraison rapide partout.",
  },
  {
    key: "offer",
    ar: "عرض لفترة محدودة: اطلب قطعتين واستفيد بتوصيل مجاني.",
    en: "Limited-time bundle: order 2 items and unlock free shipping.",
    fr: "Offre limitée : commandez 2 articles et profitez de la livraison gratuite.",
  },
];

export default function WamdaWorkspaceGov40({
  isEn = false,
  currentName = "",
  currentOffer = "",
}: Props) {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<GovTab>("snapshots");
  const [toast, setToast] = useState("");

  // Phase 86: Version History Snapshots
  const [snapshots, setSnapshots] = useState<SnapshotItem[]>([]);
  const [snapLabel, setSnapLabel] = useState("");

  // Phase 87: Single-Brand .brand.json Export/Import
  const [brandColor, setBrandColor] = useState("#f59e0b");
  const [brandVoice, setBrandVoice] = useState(isEn ? "Clear Human Voice (Zero Music)" : "صوت بشري واضح (بدون موسيقى)");

  // Phase 88: Content Publishing Reminder Scheduler
  const [reminders, setReminders] = useState<PublishReminder[]>([
    { id: "rem1", title: isEn ? "Publish Proof Reel #1" : "نشر ريلز التجربة العملية #1", platform: "TikTok / Reels", dateStr: "2026-12-28 20:00", done: false },
  ]);
  const [remTitle, setRemTitle] = useState("");
  const [remPlatform, setRemPlatform] = useState("TikTok / Reels");
  const [remDate, setRemDate] = useState("2026-12-29 20:00");

  // Phase 89: Trilingual Helper
  const [triLang, setTriLang] = useState<"ar" | "en" | "fr">("ar");

  // Phase 90: Privacy & Data Manager
  const [privacyShield, setPrivacyShield] = useState(false);
  const [storageCount, setStorageCount] = useState(0);

  useEffect(() => {
    try {
      const ss = localStorage.getItem(SNAPSHOTS_KEY);
      if (ss) {
        const parsed = JSON.parse(ss);
        if (Array.isArray(parsed)) setSnapshots(parsed);
      }
      const sr = localStorage.getItem(REMINDERS_KEY);
      if (sr) {
        const parsed = JSON.parse(sr);
        if (Array.isArray(parsed) && parsed.length) setReminders(parsed);
      }
      setPrivacyShield(localStorage.getItem(PRIVACY_KEY) === "1");
      setStorageCount(localStorage.length);
    } catch {
      // ignore
    }
  }, [open]);

  const flash = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2500);
  };

  // Phase 86: Save & Restore Snapshot
  const saveSnapshot = () => {
    const data: Record<string, string> = {};
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith("wamda40_") && k !== SNAPSHOTS_KEY) {
        data[k] = localStorage.getItem(k) || "";
      }
    }
    const item: SnapshotItem = {
      id: `sn_${Date.now()}`,
      label: snapLabel.trim() || (isEn ? `Snapshot #${snapshots.length + 1}` : `نسخة #${snapshots.length + 1}`),
      createdAt: new Date().toLocaleString(),
      data,
    };
    const next = [item, ...snapshots].slice(0, 8);
    setSnapshots(next);
    setSnapLabel("");
    try {
      localStorage.setItem(SNAPSHOTS_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
    flash(isEn ? "Version snapshot saved!" : "تم حفظ لقطة الإصدار بنجاح!");
  };

  const restoreSnapshot = (sn: SnapshotItem) => {
    Object.entries(sn.data).forEach(([k, v]) => {
      try {
        localStorage.setItem(k, v);
      } catch {
        // ignore
      }
    });
    flash(isEn ? `Restored: ${sn.label}` : `تمت استعادة النسخة: ${sn.label}`);
  };

  // Phase 87: Single Brand Export/Import
  const exportSingleBrand = () => {
    const payload = {
      format: "wamda-brand-4.0",
      name: currentName.trim() || (isEn ? "My Brand" : "براندك"),
      offer: currentOffer.trim(),
      accentColor: brandColor,
      voiceStyle: brandVoice,
      zeroBackgroundMusic: true,
      exportedAt: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${(payload.name || "brand").replace(/\s+/g, "-").toLowerCase()}.brand.json`;
    a.click();
    URL.revokeObjectURL(url);
    flash(isEn ? ".brand.json exported!" : "تم تصدير ملف البراند (.brand.json)!");
  };

  const importSingleBrand = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || "{}"));
        if (parsed.accentColor) setBrandColor(parsed.accentColor);
        if (parsed.voiceStyle) setBrandVoice(parsed.voiceStyle);
        flash(isEn ? `Loaded brand: ${parsed.name || "OK"}` : `تم استيراد البراند: ${parsed.name || "بنجاح"}`);
      } catch {
        flash(isEn ? "Invalid .brand.json file" : "ملف .brand.json غير صالح");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  // Phase 88: Reminders + .ics export
  const persistReminders = (next: PublishReminder[]) => {
    setReminders(next);
    try {
      localStorage.setItem(REMINDERS_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const addReminder = () => {
    if (!remTitle.trim()) return;
    persistReminders([
      { id: `rem_${Date.now()}`, title: remTitle.trim(), platform: remPlatform, dateStr: remDate, done: false },
      ...reminders,
    ]);
    setRemTitle("");
    flash(isEn ? "Publish reminder added!" : "تمت إضافة تذكير النشر!");
  };

  const exportIcs = (r: PublishReminder) => {
    const cleanDate = r.dateStr.replace(/[-:\s]/g, "").slice(0, 12);
    const dtStart = cleanDate.length >= 12 ? `${cleanDate.slice(0, 8)}T${cleanDate.slice(8, 12)}00` : "20261229T200000";
    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Wamda 4.0//Publish Scheduler//EN",
      "BEGIN:VEVENT",
      `SUMMARY:${r.title} (${r.platform})`,
      `DTSTART:${dtStart}`,
      "DESCRIPTION:Wamda Ad Studio Zero-Music Content Publish Reminder",
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");
    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "wamda-publish-reminder.ics";
    a.click();
    URL.revokeObjectURL(url);
    flash(isEn ? "Calendar (.ics) downloaded!" : "تم تحميل تذكير التقويم (.ics)!");
  };

  // Phase 90: Privacy toggle & safe clear
  const togglePrivacy = () => {
    const next = !privacyShield;
    setPrivacyShield(next);
    try {
      localStorage.setItem(PRIVACY_KEY, next ? "1" : "0");
    } catch {
      // ignore
    }
    flash(next ? (isEn ? "Privacy Shield ON" : "تم تفعيل درع الخصوصية") : isEn ? "Privacy Shield OFF" : "تم إيقاف درع الخصوصية");
  };

  const clearTempSnapshots = () => {
    try {
      localStorage.removeItem(SNAPSHOTS_KEY);
      setSnapshots([]);
      setStorageCount(localStorage.length);
      flash(isEn ? "Temporary snapshots cleared!" : "تم مسح لقطات النسخ المؤقتة بأمان!");
    } catch {
      // ignore
    }
  };

  return (
    <div className="pt-1 border-t border-white/10 space-y-2">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-1.5">
          <span className="px-2 py-0.5 rounded-lg bg-gradient-to-r from-violet-400 to-fuchsia-400 text-slate-950 text-[9.5px] font-black">
            GOV 4.0
          </span>
          <span className="text-[10.5px] font-black text-white/90">
            {isEn
              ? "Snapshots, .brand.json, Calendar, AR/EN/FR & Privacy (Phases 86–90)"
              : "الإصدارات وملف البراند وتذكير النشر واللغات والخصوصية (المراحل 86–90 — المسار التاسع 100%)"}
          </span>
        </div>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="px-2 py-0.5 rounded-lg bg-violet-500/20 hover:bg-violet-500/35 border border-violet-400/40 text-violet-100 text-[10px] font-black"
        >
          {open ? (isEn ? "Hide ▲" : "إخفاء ▲") : isEn ? "Open Pack 18 ▼" : "فتح الحزمة 18 ▼"}
        </button>
      </div>

      {toast && (
        <div className="px-2.5 py-1 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-[10.5px] font-bold">
          {toast}
        </div>
      )}

      {open && (
        <div className="space-y-2.5 pt-1">
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-1">
            {(
              [
                ["snapshots", isEn ? "🕒 Versions" : "🕒 إصدارات"],
                ["brandio", isEn ? "📦 .brand.json" : "📦 ملف براند"],
                ["reminders", isEn ? "🔔 Schedule" : "🔔 تذكير نشر"],
                ["trilingual", isEn ? "🌐 AR/EN/FR" : "🌐 3 لغات"],
                ["privacy", isEn ? "🔒 Privacy" : "🔒 الخصوصية"],
              ] as [GovTab, string][]
            ).map(([k, label]) => (
              <button
                key={k}
                type="button"
                onClick={() => setTab(k)}
                className={`px-1.5 py-1.5 rounded-xl text-[10px] font-black border ${
                  tab === k
                    ? "bg-violet-500/30 border-violet-300/60 text-white"
                    : "bg-white/[0.04] border-white/10 text-white/75"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {tab === "snapshots" && (
            <div className="space-y-2">
              <div className="flex gap-1.5">
                <input value={snapLabel} onChange={(e) => setSnapLabel(e.target.value)} placeholder={isEn ? "Snapshot label..." : "اسم اللقطة (مثلاً: قبل حملة رمضان)..."} className="flex-1 rounded-lg bg-black/50 border border-white/15 px-2 py-1 text-[10.5px] text-white" />
                <button type="button" onClick={saveSnapshot} className="px-2.5 py-1 rounded-lg bg-violet-400 text-slate-950 text-[10.5px] font-black">
                  {isEn ? "Save" : "حفظ لقطة"}
                </button>
              </div>
              <div className="space-y-1 max-h-36 overflow-y-auto">
                {snapshots.length === 0 ? (
                  <div className="text-[10.5px] text-white/50 text-center py-2">
                    {isEn ? "No snapshots yet." : "لا توجد لقطات محفوظة بعد."}
                  </div>
                ) : (
                  snapshots.map((sn) => (
                    <div key={sn.id} className="flex items-center justify-between gap-2 rounded-xl bg-white/[0.04] border border-white/10 p-2 text-[10.5px]">
                      <div>
                        <div className="font-black text-white">{sn.label}</div>
                        <div className="text-[9.5px] text-white/50">{sn.createdAt}</div>
                      </div>
                      <button type="button" onClick={() => restoreSnapshot(sn)} className="px-2 py-1 rounded-lg bg-emerald-500/25 text-emerald-200 text-[10px] font-black">
                        {isEn ? "Restore" : "استعادة"}
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {tab === "brandio" && (
            <div className="space-y-2">
              <div className="grid grid-cols-2 gap-1.5">
                <input value={brandColor} onChange={(e) => setBrandColor(e.target.value)} className="rounded-lg bg-black/50 border border-white/15 px-2 py-1 text-[10.5px] text-white" />
                <input value={brandVoice} onChange={(e) => setBrandVoice(e.target.value)} className="rounded-lg bg-black/50 border border-white/15 px-2 py-1 text-[10.5px] text-white" />
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                <button type="button" onClick={exportSingleBrand} className="py-1.5 rounded-xl bg-violet-400 text-slate-950 text-[10.5px] font-black">
                  {isEn ? "Export .brand.json" : "تصدير .brand.json"}
                </button>
                <label className="text-center py-1.5 rounded-xl bg-white/10 border border-white/15 text-white text-[10.5px] font-black cursor-pointer">
                  {isEn ? "Import .brand.json" : "استيراد .brand.json"}
                  <input type="file" accept=".json,application/json" onChange={importSingleBrand} className="hidden" />
                </label>
              </div>
            </div>
          )}

          {tab === "reminders" && (
            <div className="space-y-2">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-1">
                <input value={remTitle} onChange={(e) => setRemTitle(e.target.value)} placeholder={isEn ? "Post title..." : "عنوان المنشور..."} className="rounded-lg bg-black/50 border border-white/15 px-2 py-1 text-[10.5px] text-white" />
                <input value={remPlatform} onChange={(e) => setRemPlatform(e.target.value)} className="rounded-lg bg-black/50 border border-white/15 px-2 py-1 text-[10.5px] text-white" />
                <input value={remDate} onChange={(e) => setRemDate(e.target.value)} className="rounded-lg bg-black/50 border border-white/15 px-2 py-1 text-[10.5px] text-white" />
              </div>
              <button type="button" onClick={addReminder} className="w-full py-1.5 rounded-xl bg-violet-400 text-slate-950 text-[10.5px] font-black">
                {isEn ? "+ Add Publish Reminder" : "+ إضافة تذكير نشر"}
              </button>
              <div className="space-y-1 max-h-36 overflow-y-auto">
                {reminders.map((r) => (
                  <div key={r.id} className="flex items-center justify-between gap-2 rounded-xl bg-white/[0.04] border border-white/10 p-2 text-[10.5px]">
                    <div>
                      <div className="font-black text-white">{r.title}</div>
                      <div className="text-[9.5px] text-white/60">{r.platform} • {r.dateStr}</div>
                    </div>
                    <button type="button" onClick={() => exportIcs(r)} className="px-2 py-1 rounded-lg bg-cyan-500/25 text-cyan-200 text-[10px] font-black">
                      .ICS
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === "trilingual" && (
            <div className="space-y-2">
              <div className="flex gap-1.5">
                {(["ar", "en", "fr"] as const).map((l) => (
                  <button key={l} type="button" onClick={() => setTriLang(l)} className={`flex-1 py-1 rounded-lg text-[10.5px] font-black border ${triLang === l ? "bg-violet-400 text-slate-950 border-violet-300" : "bg-black/40 text-white/80 border-white/15"}`}>
                    {l.toUpperCase()}
                  </button>
                ))}
              </div>
              <div className="space-y-1.5">
                {TRILINGUAL_PACK.map((item) => (
                  <div key={item.key} className="flex items-center justify-between gap-2 rounded-xl bg-white/[0.04] border border-white/10 p-2 text-[10.5px]">
                    <span className="text-white/90">{item[triLang]}</span>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(item[triLang]);
                        flash(isEn ? "Copied!" : "تم النسخ!");
                      }}
                      className="shrink-0 px-2 py-1 rounded-lg bg-violet-500/25 text-violet-200 text-[10px] font-black"
                    >
                      {isEn ? "Copy" : "نسخ"}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === "privacy" && (
            <div className="space-y-2 text-[10.5px]">
              <div className="flex items-center justify-between rounded-xl bg-white/[0.04] border border-white/10 p-2">
                <span className="text-white/85">{isEn ? `Local Records Stored: ${storageCount}` : `عدد السجلات المحلية على جهازك: ${storageCount}`}</span>
                <span className="text-emerald-300 font-black">100% Local</span>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                <button type="button" onClick={togglePrivacy} className={`py-1.5 rounded-xl font-black border ${privacyShield ? "bg-emerald-400 text-slate-950 border-emerald-300" : "bg-white/10 text-white border-white/15"}`}>
                  {privacyShield ? (isEn ? "Shield: ON" : "درع الخصوصية: مفعل") : isEn ? "Shield: OFF" : "درع الخصوصية: متوقف"}
                </button>
                <button type="button" onClick={clearTempSnapshots} className="py-1.5 rounded-xl bg-rose-500/25 border border-rose-400/40 text-rose-200 font-black">
                  {isEn ? "Clear Snapshots" : "مسح اللقطات المؤقتة"}
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
