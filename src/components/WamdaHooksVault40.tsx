"use client";
import React, { useEffect, useState } from "react";

interface Props {
  isEn?: boolean;
}

type VaultTab = "miner" | "hooks" | "journal" | "report" | "vault";

interface JournalEntry {
  id: string;
  name: string;
  spend: number;
  results: number;
  hook: string;
  lesson: string;
  date: string;
}

interface SavedAngle {
  id: string;
  text: string;
  tag: string;
  fav: boolean;
}

const HOOK_LIBRARY = [
  { id: "h1", cat: "problem", ar: "لو بتضيع وقتك كل يوم في [المشكلة].. شوف الحل العملي في 15 ثانية.", en: "Still wasting time on [Problem] every day? Watch this 15-second fix." },
  { id: "h2", cat: "problem", ar: "أكبر غلطة بيقع فيها 90% من الناس قبل ما يشتروا [المنتج]!", en: "The #1 mistake most buyers make before choosing [Product]." },
  { id: "h3", cat: "proof", ar: "جرّبناه قدام الكاميرا بدون أي مونتاج أو موسيقى.. ودي النتيجة الحقيقية.", en: "Tested live on camera with zero music or tricks — here is the real result." },
  { id: "h4", cat: "proof", ar: "قبل ما تدفع جنيه واحد.. افتح العلبة وعاين المنتج بنفسك الأول.", en: "Inspect the product yourself before paying — full peace of mind." },
  { id: "h5", cat: "curiosity", ar: "السر اللي مش هيقولولك عليه في [المجال] عشان توفر نص التكلفة.", en: "The simple workflow trick that cuts your [Niche] prep time in half." },
  { id: "h6", cat: "curiosity", ar: "إيه الفرق الحقيقي بين [الخيار الغالي] و [منتجنا] في الاستخدام اليومي؟", en: "What is the real difference between [Expensive Option] and [Our Product]?" },
  { id: "h7", cat: "offer", ar: "عرض الأسبوع ده: اطلب قطعتين ووفر الشحن بالكامل لحد باب البيت.", en: "This week's bundle: grab 2 and unlock free doorstep delivery." },
  { id: "h8", cat: "offer", ar: "لو محتاج [النتيجة] قبل نهاية الأسبوع.. ابعتلنا كلمة 'تفاصيل' دلوقتي.", en: "Need [Outcome] before the weekend? Message 'DETAILS' now." },
];

const JOURNAL_KEY = "wamda40_campaign_journal_v1";
const ANGLES_KEY = "wamda40_saved_angles_v1";

export default function WamdaHooksVault40({ isEn = false }: Props) {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<VaultTab>("miner");
  const [toast, setToast] = useState("");

  // Phase 76: Comment Objection Miner
  const [comments, setComments] = useState(
    isEn
      ? "Too expensive compared to others\nIs delivery fast to Alexandria?\nHow do I know the quality is real?"
      : "السعر غالي شوية ليه؟\nهل فيه معاينة قبل الاستلام؟\nالشحن للمحافظات بياخد كام يوم؟"
  );

  // Phase 77: Categorized Hooks Library
  const [hookCat, setHookCat] = useState<"all" | "problem" | "proof" | "curiosity" | "offer">("all");
  const [hookSearch, setHookSearch] = useState("");

  // Phase 78: Campaign Performance Journal
  const [entries, setEntries] = useState<JournalEntry[]>([
    {
      id: "j1",
      name: isEn ? "Launch Reels Test #1" : "حملة ريلز اختبار #1",
      spend: 500,
      results: 42,
      hook: isEn ? "Live 15s demo without music" : "تجربة عملية 15 ثانية بدون موسيقى",
      lesson: isEn ? "Clear demo outperformed static banner." : "الفيديو العملي تفوق على الصورة الثابتة.",
      date: "2026-12-20",
    },
  ]);
  const [jName, setJName] = useState("");
  const [jSpend, setJSpend] = useState("");
  const [jResults, setJResults] = useState("");
  const [jHook, setJHook] = useState("");
  const [jLesson, setJLesson] = useState("");

  // Phase 79: White-Label Competitor PDF Report
  const [agencyName, setAgencyName] = useState(isEn ? "Wamda Growth Partner" : "وكالة ومضة للتسويق");
  const [repClient, setRepClient] = useState(isEn ? "Client Brand" : "عميل البراند");
  const [repFindings, setRepFindings] = useState(
    isEn
      ? "Competitors rely on generic discount banners.\nOpportunity: Lead with live zero-music demos and fast WhatsApp replies."
      : "المنافسون يعتمدون على خصومات شكلية متكررة.\nالفرصة: التفوق بفيديوهات تجربة عملية بدون موسيقى ورد سريع على الواتساب."
  );
  const [repPlan, setRepPlan] = useState(
    isEn
      ? "Publish 6 proof-first Reels in 14 days.\nTest 2 value bundles and track cost per message daily."
      : "نشر 6 ريلز إثبات عملي خلال 14 يوم.\nاختبار عرضين باقة ومراقبة تكلفة الرسالة يومياً."
  );

  // Phase 80: Vault Tag & Favorite Filter
  const [angles, setAngles] = useState<SavedAngle[]>([
    { id: "a1", text: isEn ? "Inspect before you pay — zero risk!" : "عاين المنتج بنفسك قبل ما تدفع جنيه واحد!", tag: "#reels", fav: true },
    { id: "a2", text: isEn ? "Clear 15-second voice demo, zero background music." : "شرح صوتي واضح في 15 ثانية بدون أي موسيقى.", tag: "#whatsapp", fav: false },
  ]);
  const [newAngle, setNewAngle] = useState("");
  const [newTag, setNewTag] = useState("#reels");
  const [filterTag, setFilterTag] = useState("all");
  const [onlyFavs, setOnlyFavs] = useState(false);

  useEffect(() => {
    try {
      const sj = localStorage.getItem(JOURNAL_KEY);
      if (sj) {
        const pj = JSON.parse(sj);
        if (Array.isArray(pj) && pj.length) setEntries(pj);
      }
      const sa = localStorage.getItem(ANGLES_KEY);
      if (sa) {
        const pa = JSON.parse(sa);
        if (Array.isArray(pa) && pa.length) setAngles(pa);
      }
    } catch {
      // ignore
    }
  }, []);

  const flash = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2400);
  };

  // Phase 76 miner
  const minedObjections = (() => {
    const lines = comments.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    return lines.map((line) => {
      if (/سعر|غالي|expensive|price|cost/i.test(line)) {
        return {
          raw: line,
          cat: isEn ? "Price" : "السعر",
          reply: isEn
            ? "Explain cost-per-use and highlight warranty/durability rather than discounting immediately."
            : "اشرح القيمة مقابل الاستخدام اليومي والضمان بدل ما تنزل السعر فوراً.",
        };
      }
      if (/شحن|توصيل|محافظ|delivery|ship/i.test(line)) {
        return {
          raw: line,
          cat: isEn ? "Shipping" : "الشحن",
          reply: isEn
            ? "State exact delivery window (24–72h) and clear shipping fee upfront."
            : "وضح مدة الشحن بدقة (24–72 ساعة) وتكلفة التوصيل بشفافية من البداية.",
        };
      }
      return {
        raw: line,
        cat: isEn ? "Trust / Quality" : "الثقة والجودة",
        reply: isEn
          ? "Record a 15-second live inspection video with clear voice and zero background music."
          : "صوّر فيديو معاينة حقيقية 15 ثانية بصوت واضح وبدون موسيقى لإثبات الجودة.",
      };
    });
  })();

  // Phase 77 filtered hooks
  const filteredHooks = HOOK_LIBRARY.filter((h) => {
    if (hookCat !== "all" && h.cat !== hookCat) return false;
    if (hookSearch.trim()) {
      const q = hookSearch.toLowerCase();
      return h.ar.toLowerCase().includes(q) || h.en.toLowerCase().includes(q);
    }
    return true;
  });

  // Phase 78 add journal entry
  const addJournal = () => {
    if (!jName.trim()) return;
    const entry: JournalEntry = {
      id: `j_${Date.now()}`,
      name: jName.trim(),
      spend: Number(jSpend) || 0,
      results: Number(jResults) || 0,
      hook: jHook.trim() || "-",
      lesson: jLesson.trim() || "-",
      date: new Date().toISOString().slice(0, 10),
    };
    const next = [entry, ...entries];
    setEntries(next);
    try {
      localStorage.setItem(JOURNAL_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
    setJName("");
    setJSpend("");
    setJResults("");
    setJHook("");
    setJLesson("");
    flash(isEn ? "Campaign logged!" : "تم تسجيل نتائج الحملة في الدفتر!");
  };

  // Phase 79 white-label report
  const exportWhiteLabelPdf = () => {
    const safe = (s: string) => s.replace(/</g, "&lt;");
    const dir = isEn ? "ltr" : "rtl";
    const toList = (t: string) =>
      t
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean)
        .map((l) => `<li>${safe(l)}</li>`)
        .join("");
    const html = `<!DOCTYPE html>
<html lang="${isEn ? "en" : "ar"}" dir="${dir}">
<head><meta charset="UTF-8"/><title>${safe(repClient)} - Market Report</title>
<style>
  body { font-family: Arial, Tahoma, sans-serif; color: #0f172a; max-width: 780px; margin: 24px auto; padding: 24px; line-height: 1.7; }
  .top { border-bottom: 3px solid #0f172a; padding-bottom: 10px; margin-bottom: 18px; display: flex; justify-content: space-between; }
  h2 { font-size: 16px; color: #1e293b; border-bottom: 1px solid #cbd5e1; padding-bottom: 4px; margin-top: 20px; }
  ul { padding-inline-start: 20px; }
  .foot { margin-top: 28px; font-size: 12px; color: #64748b; border-top: 1px solid #e2e8f0; padding-top: 10px; }
</style></head>
<body>
  <div class="top">
    <div><strong>${safe(agencyName)}</strong><div>${isEn ? "Prepared for:" : "تقرير مخصص لـ:"} ${safe(repClient)}</div></div>
    <div>${new Date().toISOString().slice(0, 10)}</div>
  </div>
  <h2>${isEn ? "Competitor & Market Findings" : "ملخص تحليل المنافسين والسوق"}</h2>
  <ul>${toList(repFindings)}</ul>
  <h2>${isEn ? "Next 14-Day Action Plan" : "خطة التنفيذ للـ 14 يوم القادمة"}</h2>
  <ul>${toList(repPlan)}</ul>
  <div class="foot">${isEn ? "Planning report — actual campaign metrics depend on market execution." : "تقرير تخطيطي استرشادي — النتائج الفعلية تعتمد على التنفيذ واستجابة السوق."}</div>
</body></html>`;
    const w = window.open("", "_blank");
    if (w) {
      w.document.open();
      w.document.write(html);
      w.document.close();
      setTimeout(() => w.print(), 300);
      flash(isEn ? "White-Label PDF opened!" : "تم فتح تقرير العميل White-Label للطباعة PDF!");
    } else {
      const blob = new Blob([html], { type: "text/html;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "wamda-whitelabel-report.html";
      a.click();
      URL.revokeObjectURL(url);
      flash(isEn ? "Report HTML downloaded!" : "تم تحميل ملف التقرير بنجاح!");
    }
  };

  // Phase 80 vault helpers
  const persistAngles = (next: SavedAngle[]) => {
    setAngles(next);
    try {
      localStorage.setItem(ANGLES_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const addAngle = () => {
    if (!newAngle.trim()) return;
    persistAngles([{ id: `a_${Date.now()}`, text: newAngle.trim(), tag: newTag, fav: false }, ...angles]);
    setNewAngle("");
    flash(isEn ? "Saved to Vault!" : "تم الحفظ في خزنة الخطافات!");
  };

  const visibleAngles = angles.filter((a) => {
    if (onlyFavs && !a.fav) return false;
    if (filterTag !== "all" && a.tag !== filterTag) return false;
    return true;
  });

  return (
    <div className="mt-2 rounded-2xl bg-slate-900/85 border border-rose-400/35 p-3 space-y-2.5">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-1.5">
          <span className="px-2 py-0.5 rounded-lg bg-gradient-to-r from-rose-400 to-amber-300 text-slate-950 text-[10px] font-black">
            HOOKS & VAULT 4.0
          </span>
          <span className="text-[11px] font-black text-white">
            {isEn
              ? "Objection Miner, Viral Hooks, Journal, White-Label PDF & Vault (Phases 76–80)"
              : "استخراج الاعتراضات ومكتبة الخطافات ودفتر الحملات وتقرير العميل (المراحل 76–80)"}
          </span>
        </div>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="px-2.5 py-1 rounded-xl bg-rose-500/20 hover:bg-rose-500/35 border border-rose-400/40 text-rose-100 text-[10.5px] font-black"
        >
          {open ? (isEn ? "Hide ▲" : "إخفاء ▲") : isEn ? "Open Pack 16 ▼" : "فتح الحزمة 16 ▼"}
        </button>
      </div>

      {toast && (
        <div className="px-2.5 py-1.5 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-[11px] font-bold">
          {toast}
        </div>
      )}

      {open && (
        <div className="space-y-3 pt-1">
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
            {(
              [
                ["miner", isEn ? "💬 Objections" : "💬 اعتراضات"],
                ["hooks", isEn ? "⚡ Viral Hooks" : "⚡ مكتبة خطافات"],
                ["journal", isEn ? "📒 Ad Journal" : "📒 دفتر حملات"],
                ["report", isEn ? "📑 Client PDF" : "📑 تقرير عميل"],
                ["vault", isEn ? "⭐ Tag Vault" : "⭐ خزنة وسوم"],
              ] as [VaultTab, string][]
            ).map(([k, label]) => (
              <button
                key={k}
                type="button"
                onClick={() => setTab(k)}
                className={`px-2 py-1.5 rounded-xl text-[10.5px] font-black border ${
                  tab === k
                    ? "bg-rose-500/30 border-rose-300/60 text-white"
                    : "bg-white/[0.04] border-white/10 text-white/75 hover:bg-white/10"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {tab === "miner" && (
            <div className="space-y-2">
              <textarea
                value={comments}
                onChange={(e) => setComments(e.target.value)}
                rows={3}
                className="w-full rounded-xl bg-black/50 border border-white/15 p-2 text-[11px] text-white"
                placeholder={isEn ? "Paste customer comments (1 per line)..." : "الصق تعليقات العملاء (كل تعليق في سطر)..."}
              />
              <div className="space-y-1.5">
                {minedObjections.map((m, i) => (
                  <div key={i} className="rounded-xl bg-white/[0.04] border border-white/10 p-2 text-[10.5px] space-y-0.5">
                    <div className="flex items-center justify-between">
                      <span className="font-black text-rose-300">{m.cat}</span>
                      <span className="text-white/60 truncate max-w-[70%]">{m.raw}</span>
                    </div>
                    <div className="text-emerald-200">💡 {m.reply}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === "hooks" && (
            <div className="space-y-2">
              <div className="flex gap-1.5 flex-wrap">
                {(["all", "problem", "proof", "curiosity", "offer"] as const).map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setHookCat(c)}
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-black border ${
                      hookCat === c ? "bg-rose-400 text-slate-950 border-rose-300" : "bg-black/40 text-white/80 border-white/15"
                    }`}
                  >
                    {c}
                  </button>
                ))}
                <input
                  value={hookSearch}
                  onChange={(e) => setHookSearch(e.target.value)}
                  placeholder={isEn ? "Search..." : "بحث..."}
                  className="flex-1 min-w-[110px] rounded-lg bg-black/50 border border-white/15 px-2 py-1 text-[10.5px] text-white"
                />
              </div>
              <div className="space-y-1.5 max-h-48 overflow-y-auto">
                {filteredHooks.map((h) => {
                  const txt = isEn ? h.en : h.ar;
                  return (
                    <div key={h.id} className="flex items-center justify-between gap-2 rounded-xl bg-white/[0.04] border border-white/10 p-2">
                      <span className="text-[11px] text-white/90">{txt}</span>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard?.writeText(txt);
                          flash(isEn ? "Hook copied!" : "تم نسخ الخطاف!");
                        }}
                        className="shrink-0 px-2 py-1 rounded-lg bg-rose-500/25 text-rose-200 text-[10px] font-black"
                      >
                        {isEn ? "Copy" : "نسخ"}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {tab === "journal" && (
            <div className="space-y-2">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
                <input value={jName} onChange={(e) => setJName(e.target.value)} placeholder={isEn ? "Campaign Name" : "اسم الحملة"} className="rounded-lg bg-black/50 border border-white/15 px-2 py-1 text-[10.5px] text-white" />
                <input type="number" value={jSpend} onChange={(e) => setJSpend(e.target.value)} placeholder={isEn ? "Spend" : "المصروف"} className="rounded-lg bg-black/50 border border-white/15 px-2 py-1 text-[10.5px] text-white" />
                <input type="number" value={jResults} onChange={(e) => setJResults(e.target.value)} placeholder={isEn ? "Messages / Orders" : "عدد الرسائل / الطلبات"} className="rounded-lg bg-black/50 border border-white/15 px-2 py-1 text-[10.5px] text-white" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                <input value={jHook} onChange={(e) => setJHook(e.target.value)} placeholder={isEn ? "Winning Hook" : "الخطاف المستخدم"} className="rounded-lg bg-black/50 border border-white/15 px-2 py-1 text-[10.5px] text-white" />
                <input value={jLesson} onChange={(e) => setJLesson(e.target.value)} placeholder={isEn ? "Key Lesson" : "الدرس المستفاد"} className="rounded-lg bg-black/50 border border-white/15 px-2 py-1 text-[10.5px] text-white" />
              </div>
              <button type="button" onClick={addJournal} className="px-3 py-1.5 rounded-xl bg-rose-400 text-slate-950 text-[11px] font-black">
                {isEn ? "+ Log Campaign" : "+ تسجيل الحملة"}
              </button>
              <div className="space-y-1.5 max-h-44 overflow-y-auto">
                {entries.map((e) => {
                  const cpr = e.results > 0 ? (e.spend / e.results).toFixed(1) : "—";
                  return (
                    <div key={e.id} className="rounded-xl bg-white/[0.04] border border-white/10 p-2 text-[10.5px]">
                      <div className="flex items-center justify-between font-black text-amber-200">
                        <span>{e.name} ({e.date})</span>
                        <span>{isEn ? `Cost/Result: ${cpr}` : `تكلفة النتيجة: ${cpr}`}</span>
                      </div>
                      <div className="text-white/80 mt-0.5">⚡ {e.hook} • 💡 {e.lesson}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {tab === "report" && (
            <div className="space-y-1.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                <input value={agencyName} onChange={(e) => setAgencyName(e.target.value)} placeholder={isEn ? "Agency / Your Name" : "اسم وكالتك / اسمك"} className="rounded-lg bg-black/50 border border-white/15 px-2 py-1 text-[11px] text-white" />
                <input value={repClient} onChange={(e) => setRepClient(e.target.value)} placeholder={isEn ? "Client Brand" : "اسم العميل"} className="rounded-lg bg-black/50 border border-white/15 px-2 py-1 text-[11px] text-white" />
              </div>
              <textarea value={repFindings} onChange={(e) => setRepFindings(e.target.value)} rows={2} className="w-full rounded-lg bg-black/50 border border-white/15 p-2 text-[11px] text-white" />
              <textarea value={repPlan} onChange={(e) => setRepPlan(e.target.value)} rows={2} className="w-full rounded-lg bg-black/50 border border-white/15 p-2 text-[11px] text-white" />
              <button type="button" onClick={exportWhiteLabelPdf} className="w-full py-2 rounded-xl bg-gradient-to-r from-rose-400 to-amber-300 text-slate-950 text-[11.5px] font-black">
                {isEn ? "Print / Save White-Label Client PDF" : "طباعة / حفظ تقرير العميل White-Label PDF"}
              </button>
            </div>
          )}

          {tab === "vault" && (
            <div className="space-y-2">
              <div className="flex gap-1.5 flex-wrap">
                <input value={newAngle} onChange={(e) => setNewAngle(e.target.value)} placeholder={isEn ? "Save winning angle..." : "احفظ خطاف أو زاوية ناجحة..."} className="flex-1 min-w-[140px] rounded-lg bg-black/50 border border-white/15 px-2 py-1 text-[10.5px] text-white" />
                <select value={newTag} onChange={(e) => setNewTag(e.target.value)} className="rounded-lg bg-black/60 border border-white/15 px-2 py-1 text-[10.5px] text-white">
                  <option value="#reels">#reels</option>
                  <option value="#offer">#offer</option>
                  <option value="#whatsapp">#whatsapp</option>
                  <option value="#egypt">#egypt</option>
                  <option value="#gulf">#gulf</option>
                </select>
                <button type="button" onClick={addAngle} className="px-2.5 py-1 rounded-lg bg-rose-400 text-slate-950 text-[10.5px] font-black">
                  {isEn ? "Save" : "حفظ"}
                </button>
              </div>
              <div className="flex items-center gap-1.5 flex-wrap">
                {["all", "#reels", "#offer", "#whatsapp", "#egypt", "#gulf"].map((t) => (
                  <button key={t} type="button" onClick={() => setFilterTag(t)} className={`px-2 py-0.5 rounded-lg text-[10px] font-black border ${filterTag === t ? "bg-white text-slate-950 border-white" : "bg-black/40 text-white/75 border-white/15"}`}>
                    {t}
                  </button>
                ))}
                <button type="button" onClick={() => setOnlyFavs((v) => !v)} className={`px-2 py-0.5 rounded-lg text-[10px] font-black border ${onlyFavs ? "bg-amber-400 text-slate-950 border-amber-300" : "bg-black/40 text-amber-200 border-white/15"}`}>
                  ★ {isEn ? "Favorites" : "المفضلة"}
                </button>
              </div>
              <div className="space-y-1 max-h-40 overflow-y-auto">
                {visibleAngles.map((a) => (
                  <div key={a.id} className="flex items-center justify-between gap-2 rounded-xl bg-white/[0.04] border border-white/10 p-2 text-[10.5px]">
                    <div>
                      <span className="text-rose-300 font-black me-1.5">{a.tag}</span>
                      <span className="text-white/90">{a.text}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => persistAngles(angles.map((x) => (x.id === a.id ? { ...x, fav: !x.fav } : x)))}
                      className={`text-[13px] ${a.fav ? "text-amber-300" : "text-white/35"}`}
                    >
                      ★
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
