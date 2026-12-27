"use client";
import React, { useEffect, useState } from "react";

interface Props {
  isEn?: boolean;
}

type AgencyTab = "sync" | "backup" | "clients" | "brief" | "roles";

interface ClientWorkspace {
  id: string;
  name: string;
  niche: string;
  goal: string;
}

const CLIENTS_KEY = "wamda40_agency_clients_v1";
const ACTIVE_CLIENT_KEY = "wamda40_active_client_v1";
const BACKUP_META_KEY = "wamda40_backup_meta_v1";

const ROLE_TASKS: Record<string, { ar: string[]; en: string[] }> = {
  strategist: {
    ar: ["تحديد زاوية المنافس الأضعف", "اعتماد العرض والباقة الأساسية", "مراجعة جدول النشر الأسبوعي"],
    en: ["Identify top competitor weakness", "Approve core offer & bundle", "Sign off weekly content calendar"],
  },
  copywriter: {
    ar: ["كتابة 3 خطافات قوية لأول 3 ثوانٍ", "تجهيز 5 ردود جاهزة على اعتراضات الواتساب", "التأكد من وضوح الـ CTA بدون مبالغة"],
    en: ["Write 3 sharp 3-second hooks", "Prepare 5 WhatsApp objection replies", "Verify clear realistic CTA"],
  },
  editor: {
    ar: ["تصدير الفيديو 9:16 بصوت بشري واضح وبدون موسيقى", "التأكد من منطقة الأمان للكابشن", "إضافة اللوجو والـ Cover HD"],
    en: ["Export 9:16 video with clear voice & zero music", "Check caption safe zones", "Add logo watermark & HD cover"],
  },
};

export default function WamdaAgencyCloud40({ isEn = false }: Props) {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<AgencyTab>("sync");
  const [toast, setToast] = useState("");

  // Phase 81: Sync Transfer Code
  const [syncCode, setSyncCode] = useState("");

  // Phase 82: Backup Reminder
  const [cadence, setCadence] = useState<"daily" | "weekly" | "monthly">("weekly");
  const [lastBackup, setLastBackup] = useState<string>("");

  // Phase 83: Client Workspaces
  const [clients, setClients] = useState<ClientWorkspace[]>([
    { id: "cl_default", name: isEn ? "My Main Brand" : "براندك الأساسي", niche: isEn ? "E-commerce" : "متجر إلكتروني", goal: isEn ? "Weekly Reels & Sales" : "ريلز أسبوعية ومبيعات" },
  ]);
  const [activeClientId, setActiveClientId] = useState("cl_default");
  const [newClName, setNewClName] = useState("");
  const [newClNiche, setNewClNiche] = useState("");
  const [newClGoal, setNewClGoal] = useState("");

  // Phase 84: Client Review Brief
  const [briefItems, setBriefItems] = useState(
    isEn
      ? "3 Zero-Music Short Ad Scripts\n1 Landing Page Copy Draft\n5 Social Carousel Slides"
      : "3 سكريبتات إعلانية قصيرة (بدون موسيقى)\nمسودة صفحة هبوط بيعية\n5 شرائح كاروسيل سوشيال ميديا"
  );
  const [briefDeadline, setBriefDeadline] = useState("48h");

  // Phase 85: Role Checklist
  const [role, setRole] = useState<"strategist" | "copywriter" | "editor">("strategist");
  const [checked, setChecked] = useState<Record<string, boolean>>({});

  useEffect(() => {
    try {
      const sc = localStorage.getItem(CLIENTS_KEY);
      if (sc) {
        const parsed = JSON.parse(sc);
        if (Array.isArray(parsed) && parsed.length) setClients(parsed);
      }
      const ac = localStorage.getItem(ACTIVE_CLIENT_KEY);
      if (ac) setActiveClientId(ac);
      const bm = localStorage.getItem(BACKUP_META_KEY);
      if (bm) {
        const parsed = JSON.parse(bm);
        if (parsed.cadence) setCadence(parsed.cadence);
        if (parsed.lastBackup) setLastBackup(parsed.lastBackup);
      }
    } catch {
      // ignore
    }
  }, []);

  const flash = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2500);
  };

  // Phase 81: Generate compact Base64 transfer code for key Wamda40 records
  const generateSyncCode = () => {
    try {
      const payload: Record<string, string> = {};
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.startsWith("wamda40_")) {
          const v = localStorage.getItem(k);
          if (v !== null) payload[k] = v;
        }
      }
      const encoded = btoa(unescape(encodeURIComponent(JSON.stringify(payload))));
      setSyncCode(encoded);
      navigator.clipboard?.writeText(encoded);
      flash(isEn ? "Sync transfer code generated & copied!" : "تم توليد ونسخ كود النقل السريع بين الأجهزة!");
    } catch {
      flash(isEn ? "Could not build sync code" : "تعذر توليد كود النقل");
    }
  };

  const applySyncCode = () => {
    if (!syncCode.trim()) return;
    try {
      const decoded = JSON.parse(decodeURIComponent(escape(atob(syncCode.trim()))));
      let count = 0;
      Object.entries(decoded).forEach(([k, v]) => {
        if (k.startsWith("wamda40_") && typeof v === "string") {
          localStorage.setItem(k, v);
          count++;
        }
      });
      flash(isEn ? `Imported ${count} workspace keys!` : `تم استيراد ${count} سجل بنجاح!`);
    } catch {
      flash(isEn ? "Invalid transfer code" : "كود النقل غير صالح");
    }
  };

  // Phase 82: Save backup meta & download snapshot
  const runScheduledBackup = () => {
    const now = new Date().toISOString().slice(0, 10);
    setLastBackup(now);
    try {
      localStorage.setItem(BACKUP_META_KEY, JSON.stringify({ cadence, lastBackup: now }));
      const dump: Record<string, string> = {};
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && (k.startsWith("wamda") || k.startsWith("Wamda"))) {
          dump[k] = localStorage.getItem(k) || "";
        }
      }
      const blob = new Blob([JSON.stringify({ version: "4.0", exportedAt: now, data: dump }, null, 2)], {
        type: "application/json;charset=utf-8",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `wamda40-backup-${now}.json`;
      a.click();
      URL.revokeObjectURL(url);
      flash(isEn ? `Backup saved (${now})!` : `تم حفظ النسخة الاحتياطية (${now})!`);
    } catch {
      // ignore
    }
  };

  // Phase 83: Add / switch client
  const addClient = () => {
    if (!newClName.trim()) return;
    const item: ClientWorkspace = {
      id: `cl_${Date.now()}`,
      name: newClName.trim(),
      niche: newClNiche.trim() || (isEn ? "General" : "عام"),
      goal: newClGoal.trim() || (isEn ? "Growth" : "نمو ومبيعات"),
    };
    const next = [...clients, item];
    setClients(next);
    setActiveClientId(item.id);
    try {
      localStorage.setItem(CLIENTS_KEY, JSON.stringify(next));
      localStorage.setItem(ACTIVE_CLIENT_KEY, item.id);
    } catch {
      // ignore
    }
    setNewClName("");
    setNewClNiche("");
    setNewClGoal("");
    flash(isEn ? `Switched to ${item.name}` : `تمت إضافة وتفعيل مساحة: ${item.name}`);
  };

  const activeClient = clients.find((c) => c.id === activeClientId) || clients[0];

  // Phase 84: Copy review brief
  const copyReviewBrief = () => {
    const text = isEn
      ? `Client Review Brief — ${activeClient?.name || "Client"}\nDeliverables:\n${briefItems}\nNotes: Clear human voice, zero background music.\nRequested feedback within: ${briefDeadline}`
      : `ملخص مراجعة واعتماد — ${activeClient?.name || "العميل"}\nالمخرجات الجاهزة:\n${briefItems}\nملاحظة: تنفيذ بصوت بشري واضح وبدون أي موسيقى خلفية.\nيرجى الاعتماد أو إرسال التعديلات خلال: ${briefDeadline}`;
    navigator.clipboard?.writeText(text);
    flash(isEn ? "Client review brief copied!" : "تم نسخ رسالة الاعتماد للعميل!");
  };

  // Phase 85: Role checklist stats
  const roleItems = isEn ? ROLE_TASKS[role].en : ROLE_TASKS[role].ar;
  const doneCount = roleItems.filter((_, i) => checked[`${role}_${i}`]).length;

  return (
    <div className="rounded-2xl bg-slate-900/85 border border-sky-400/35 p-3 space-y-2.5">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-1.5">
          <span className="px-2 py-0.5 rounded-lg bg-gradient-to-r from-sky-400 to-indigo-400 text-slate-950 text-[10px] font-black">
            AGENCY 4.0
          </span>
          <span className="text-[11px] font-black text-white">
            {isEn
              ? "Device Sync, Backups, Client Workspaces & SOP (Phases 81–85)"
              : "نقل الأجهزة ومساحات العملاء وملخص الاعتماد وقائمة الفريق (المراحل 81–85)"}
          </span>
        </div>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="px-2.5 py-1 rounded-xl bg-sky-500/20 hover:bg-sky-500/35 border border-sky-400/40 text-sky-100 text-[10.5px] font-black"
        >
          {open ? (isEn ? "Hide ▲" : "إخفاء ▲") : isEn ? "Open Pack 17 ▼" : "فتح الحزمة 17 ▼"}
        </button>
      </div>

      {toast && (
        <div className="px-2.5 py-1.5 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-[11px] font-bold">
          {toast}
        </div>
      )}

      {open && (
        <div className="space-y-2.5 pt-1">
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-1">
            {(
              [
                ["sync", isEn ? "🔗 Sync Code" : "🔗 كود نقل"],
                ["backup", isEn ? "🛡️ Schedule" : "🛡️ جدولة نسخ"],
                ["clients", isEn ? "🏢 Clients" : "🏢 عملاء"],
                ["brief", isEn ? "📋 Review" : "📋 اعتماد عميل"],
                ["roles", isEn ? "✅ Team SOP" : "✅ مهام الفريق"],
              ] as [AgencyTab, string][]
            ).map(([k, label]) => (
              <button
                key={k}
                type="button"
                onClick={() => setTab(k)}
                className={`px-1.5 py-1.5 rounded-xl text-[10px] font-black border ${
                  tab === k
                    ? "bg-sky-500/30 border-sky-300/60 text-white"
                    : "bg-white/[0.04] border-white/10 text-white/75"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {tab === "sync" && (
            <div className="space-y-2">
              <textarea
                value={syncCode}
                onChange={(e) => setSyncCode(e.target.value)}
                rows={3}
                placeholder={isEn ? "Paste transfer code here or generate one..." : "الصق كود النقل من جهازك التاني أو اضغط توليد كود..."}
                className="w-full rounded-xl bg-black/50 border border-white/15 p-2 text-[10px] text-white font-mono"
              />
              <div className="grid grid-cols-2 gap-1.5">
                <button type="button" onClick={generateSyncCode} className="py-1.5 rounded-xl bg-sky-400 text-slate-950 text-[10.5px] font-black">
                  {isEn ? "Generate & Copy Code" : "توليد ونسخ الكود"}
                </button>
                <button type="button" onClick={applySyncCode} className="py-1.5 rounded-xl bg-emerald-400 text-slate-950 text-[10.5px] font-black">
                  {isEn ? "Import From Code" : "استيراد من الكود"}
                </button>
              </div>
            </div>
          )}

          {tab === "backup" && (
            <div className="space-y-2 text-[11px]">
              <div className="flex items-center justify-between rounded-xl bg-white/[0.04] border border-white/10 p-2">
                <span className="text-white/75">{isEn ? "Last Backup:" : "آخر نسخة احتياطية:"}</span>
                <span className="font-black text-amber-300">{lastBackup || (isEn ? "Not yet" : "لم تُحفظ بعد")}</span>
              </div>
              <div className="flex gap-1.5">
                {(["daily", "weekly", "monthly"] as const).map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => {
                      setCadence(c);
                      try {
                        localStorage.setItem(BACKUP_META_KEY, JSON.stringify({ cadence: c, lastBackup }));
                      } catch {
                        // ignore
                      }
                    }}
                    className={`flex-1 py-1 rounded-lg text-[10.5px] font-black border ${
                      cadence === c ? "bg-sky-400 text-slate-950 border-sky-300" : "bg-black/40 text-white/80 border-white/15"
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
              <button type="button" onClick={runScheduledBackup} className="w-full py-2 rounded-xl bg-gradient-to-r from-sky-400 to-emerald-400 text-slate-950 text-[11px] font-black">
                {isEn ? "Download Dated Backup Now (.json)" : "تحميل نسخة مؤرخة الآن (.json)"}
              </button>
            </div>
          )}

          {tab === "clients" && (
            <div className="space-y-2">
              <div className="space-y-1 max-h-32 overflow-y-auto">
                {clients.map((cl) => (
                  <button
                    key={cl.id}
                    type="button"
                    onClick={() => {
                      setActiveClientId(cl.id);
                      try {
                        localStorage.setItem(ACTIVE_CLIENT_KEY, cl.id);
                      } catch {
                        // ignore
                      }
                      flash(isEn ? `Active: ${cl.name}` : `المساحة النشطة: ${cl.name}`);
                    }}
                    className={`w-full text-start rounded-xl p-2 border text-[10.5px] ${
                      cl.id === activeClientId
                        ? "bg-sky-500/25 border-sky-300/60 text-white"
                        : "bg-white/[0.04] border-white/10 text-white/80"
                    }`}
                  >
                    <div className="font-black">{cl.name}</div>
                    <div className="text-[10px] text-white/60">{cl.niche} • {cl.goal}</div>
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-3 gap-1">
                <input value={newClName} onChange={(e) => setNewClName(e.target.value)} placeholder={isEn ? "Client" : "اسم العميل"} className="rounded-lg bg-black/50 border border-white/15 px-1.5 py-1 text-[10px] text-white" />
                <input value={newClNiche} onChange={(e) => setNewClNiche(e.target.value)} placeholder={isEn ? "Niche" : "المجال"} className="rounded-lg bg-black/50 border border-white/15 px-1.5 py-1 text-[10px] text-white" />
                <input value={newClGoal} onChange={(e) => setNewClGoal(e.target.value)} placeholder={isEn ? "Goal" : "الهدف"} className="rounded-lg bg-black/50 border border-white/15 px-1.5 py-1 text-[10px] text-white" />
              </div>
              <button type="button" onClick={addClient} className="w-full py-1.5 rounded-xl bg-sky-400 text-slate-950 text-[10.5px] font-black">
                {isEn ? "+ Add Client Workspace" : "+ إضافة مساحة عميل جديدة"}
              </button>
            </div>
          )}

          {tab === "brief" && (
            <div className="space-y-2">
              <div className="text-[10.5px] text-sky-200 font-bold">
                {isEn ? `Client: ${activeClient?.name}` : `العميل النشط: ${activeClient?.name}`}
              </div>
              <textarea value={briefItems} onChange={(e) => setBriefItems(e.target.value)} rows={3} className="w-full rounded-xl bg-black/50 border border-white/15 p-2 text-[10.5px] text-white" />
              <div className="flex items-center gap-2">
                <input value={briefDeadline} onChange={(e) => setBriefDeadline(e.target.value)} className="w-24 rounded-lg bg-black/50 border border-white/15 px-2 py-1 text-[10.5px] text-white" />
                <button type="button" onClick={copyReviewBrief} className="flex-1 py-1.5 rounded-xl bg-emerald-400 text-slate-950 text-[10.5px] font-black">
                  {isEn ? "Copy Client Approval Brief" : "نسخ ملخص الاعتماد للعميل"}
                </button>
              </div>
            </div>
          )}

          {tab === "roles" && (
            <div className="space-y-2">
              <div className="flex gap-1">
                {(["strategist", "copywriter", "editor"] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRole(r)}
                    className={`flex-1 py-1 rounded-lg text-[10px] font-black border ${
                      role === r ? "bg-sky-400 text-slate-950 border-sky-300" : "bg-black/40 text-white/80 border-white/15"
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
              <div className="text-[10px] font-bold text-emerald-300">
                {isEn ? `Completed: ${doneCount}/${roleItems.length}` : `المنجز: ${doneCount} من ${roleItems.length}`}
              </div>
              <div className="space-y-1">
                {roleItems.map((txt, i) => {
                  const key = `${role}_${i}`;
                  const isDone = !!checked[key];
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setChecked((p) => ({ ...p, [key]: !p[key] }))}
                      className={`w-full text-start px-2.5 py-1.5 rounded-xl border text-[10.5px] ${
                        isDone ? "bg-emerald-500/20 border-emerald-400/40 text-emerald-100 line-through" : "bg-white/[0.04] border-white/10 text-white/90"
                      }`}
                    >
                      {isDone ? "☑ " : "☐ "} {txt}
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
