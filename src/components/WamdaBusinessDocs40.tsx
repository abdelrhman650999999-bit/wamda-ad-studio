"use client";
import React, { useState } from "react";

interface Props {
  isEn?: boolean;
}

type BizTab = "invoice" | "notes" | "calendar" | "polisher" | "pitch";

interface InvoiceRow {
  id: string;
  desc: string;
  qty: number;
  price: number;
}

export default function WamdaBusinessDocs40({ isEn = false }: Props) {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<BizTab>("invoice");
  const [toast, setToast] = useState("");

  // Phase 66: Printable PDF Invoice / Quote
  const [bizName, setBizName] = useState(isEn ? "Wamda Creative Studio" : "استوديو ومضة للخدمات الرقمية");
  const [clientName, setClientName] = useState(isEn ? "Client Company" : "شركة العميل");
  const [currency, setCurrency] = useState<"EGP" | "SAR" | "USD">("EGP");
  const [paymentNote, setPaymentNote] = useState(
    isEn ? "Vodafone Cash: 01098872363" : "الدفع عبر فودافون كاش: 01098872363"
  );
  const [rows, setRows] = useState<InvoiceRow[]>([
    { id: "r1", desc: isEn ? "Ad Creative & Script Pack (5 Videos)" : "حزمة 5 سكريبتات وفيديوهات إعلانية (بدون موسيقى)", qty: 1, price: 2500 },
    { id: "r2", desc: isEn ? "Landing Page Copy & Design" : "كتابة وتصميم صفحة هبوط بيعية", qty: 1, price: 1500 },
  ]);

  // Phase 67: Meeting/Lecture Transcript Structurer
  const [transcript, setTranscript] = useState(
    isEn
      ? "We need to launch the new summer collection on Sunday.\nAction: Sara will finalize product photos by Thursday.\nAction: Karim will publish 5 Reels without background music.\nDecision: Keep free shipping on orders above 1000 EGP."
      : "محتاجين نطلق حملة العرض الجديد يوم الأحد القادم.\nمهمة: تجهيز صور المنتجات والأسعار النهائية قبل الخميس.\nمهمة: نشر 5 ريلز سريعة بصوت بشري واضح وبدون موسيقى.\nقرار: تثبيت الشحن المجاني للطلبات فوق 1000 جنيه."
  );

  // Phase 68: 30-Day Content Calendar CSV
  const [calNiche, setCalNiche] = useState(isEn ? "E-commerce Brand" : "متجر إلكتروني");
  const [calPlatform, setCalPlatform] = useState("TikTok / Reels");

  // Phase 69: Arabic/English Copy Polisher
  const [draftCopy, setDraftCopy] = useState(
    isEn
      ? "we have a very good product that helps people save time every day order now please"
      : "احنا عندنا منتج حلو جدا بيساعدك توفر وقتك كل يوم ونتيجته ممتازة اطلبه دلوقتي"
  );
  const [tone, setTone] = useState<"formal" | "egyptian" | "sales" | "academic">("sales");

  // Phase 70: Startup Pitch Deck Outline
  const [startupName, setStartupName] = useState("Wamda Studio");
  const [problem, setProblem] = useState(
    isEn ? "Small merchants spend hours and high budgets creating ads." : "أصحاب المتاجر الصغيرة بيضيعوا وقت وميزانية كبيرة في صناعة الإعلانات."
  );
  const [solution, setSolution] = useState(
    isEn ? "Mobile-first AI studio producing zero-music ads, docs & visual kits in minutes." : "استوديو ذكي يعمل من الموبايل لصناعة الإعلانات والمستندات والهوية البصرية في دقائق."
  );
  const [revModel, setRevModel] = useState(
    isEn ? "Monthly Pro subscriptions & agency packages (illustrative estimate)" : "اشتراكات شهرية Pro وباقات للوكالات (تقدير تخطيطي استرشادي)"
  );

  const flash = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2600);
  };

  // Phase 66 helpers
  const invoiceTotal = rows.reduce((s, r) => s + (Number(r.qty) || 0) * (Number(r.price) || 0), 0);

  const printInvoicePdf = () => {
    const safe = (v: string) => v.replace(/</g, "&lt;");
    const dir = isEn ? "ltr" : "rtl";
    const trs = rows
      .map(
        (r, i) =>
          `<tr><td>${i + 1}</td><td>${safe(r.desc)}</td><td>${r.qty}</td><td>${r.price.toLocaleString()} ${currency}</td><td>${(r.qty * r.price).toLocaleString()} ${currency}</td></tr>`
      )
      .join("");
    const html = `<!DOCTYPE html>
<html lang="${isEn ? "en" : "ar"}" dir="${dir}">
<head><meta charset="UTF-8"/><title>${safe(bizName)} - Invoice</title>
<style>
  body { font-family: Arial, Tahoma, sans-serif; color: #111827; max-width: 780px; margin: 24px auto; padding: 24px; }
  .head { display: flex; justify-content: space-between; border-bottom: 2px solid #0f172a; padding-bottom: 12px; margin-bottom: 18px; }
  table { width: 100%; border-collapse: collapse; margin-top: 12px; }
  th, td { border: 1px solid #cbd5e1; padding: 8px 10px; font-size: 13px; text-align: start; }
  th { background: #f1f5f9; }
  .total { margin-top: 16px; font-size: 18px; font-weight: bold; text-align: end; }
  .note { margin-top: 20px; padding: 10px; background: #f8fafc; border: 1px solid #e2e8f0; font-size: 13px; }
</style></head>
<body>
  <div class="head">
    <div><h2 style="margin:0">${safe(bizName)}</h2><div>${isEn ? "Client:" : "العميل:"} ${safe(clientName)}</div></div>
    <div><strong>${isEn ? "INVOICE / QUOTE" : "فاتورة / عرض سعر"}</strong><div>${new Date().toISOString().slice(0, 10)}</div></div>
  </div>
  <table>
    <thead><tr><th>#</th><th>${isEn ? "Description" : "البند"}</th><th>${isEn ? "Qty" : "الكمية"}</th><th>${isEn ? "Unit Price" : "سعر الوحدة"}</th><th>${isEn ? "Subtotal" : "الإجمالي"}</th></tr></thead>
    <tbody>${trs}</tbody>
  </table>
  <div class="total">${isEn ? "Grand Total:" : "الإجمالي النهائي:"} ${invoiceTotal.toLocaleString()} ${currency}</div>
  <div class="note">${safe(paymentNote)}</div>
</body></html>`;
    const w = window.open("", "_blank");
    if (w) {
      w.document.open();
      w.document.write(html);
      w.document.close();
      setTimeout(() => w.print(), 300);
      flash(isEn ? "Invoice opened for PDF print!" : "تم فتح الفاتورة للطباعة وحفظها PDF!");
    } else {
      const blob = new Blob([html], { type: "text/html;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "wamda-invoice-quote.html";
      a.click();
      URL.revokeObjectURL(url);
      flash(isEn ? "Invoice HTML downloaded!" : "تم تحميل ملف الفاتورة بنجاح!");
    }
  };

  // Phase 67 helpers
  const parsedLines = transcript
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  const actionItems = parsedLines.filter((l) => /action|todo|مهمة|تجهيز|نشر|إرسال/i.test(l));
  const decisionItems = parsedLines.filter((l) => /decision|قرار|تثبيت|اعتماد/i.test(l));

  const downloadNotesMd = () => {
    const md = [
      `# ${isEn ? "Structured Meeting / Study Summary" : "ملخص منظم للاجتماع / المحاضرة"}`,
      "",
      `## ${isEn ? "Key Points" : "أهم النقاط"}`,
      ...parsedLines.map((l) => `- ${l}`),
      "",
      `## ${isEn ? "Action Items" : "المهام المطلوبة"}`,
      ...(actionItems.length ? actionItems : [isEn ? "Review notes and assign owners" : "مراجعة النقاط وتحديد المسؤوليات"]).map(
        (l) => `- [ ] ${l}`
      ),
      "",
      `## ${isEn ? "Decisions" : "القرارات المعتمدة"}`,
      ...(decisionItems.length ? decisionItems : [isEn ? "No explicit decision tagged" : "لم يُذكر قرار صريح"]).map(
        (l) => `- ${l}`
      ),
    ].join("\n");
    const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "wamda-structured-notes.md";
    a.click();
    URL.revokeObjectURL(url);
    flash(isEn ? "Summary (.md) downloaded!" : "تم تحميل الملخص المنظم (.md)!");
  };

  // Phase 68: 30-Day Content Calendar CSV
  const pillarsAr = ["تعليمي", "حل مشكلة", "قبل وبعد", "رد على اعتراض", "عرض خاص", "كواليس"];
  const pillarsEn = ["Educational", "Problem/Solution", "Before & After", "Objection Reply", "Offer", "Behind the Scenes"];
  const calendarRows = Array.from({ length: 30 }, (_, i) => {
    const day = i + 1;
    const pillar = isEn ? pillarsEn[i % pillarsEn.length] : pillarsAr[i % pillarsAr.length];
    const hook = isEn
      ? `Day ${day}: ${pillar} insight for ${calNiche} (Zero-Music Voice)`
      : `اليوم ${day}: محتوى ${pillar} مخصص لـ ${calNiche} (صوت واضح بدون موسيقى)`;
    const cta = isEn ? "Message us for details" : "ابعتلنا رسالة للتفاصيل";
    return { day, pillar, platform: calPlatform, hook, cta };
  });

  const exportCalendarCsv = () => {
    const esc = (s: string) => `"${s.replace(/"/g, '""')}"`;
    const header = isEn
      ? "Day,Pillar,Platform,Content Idea,CTA"
      : "اليوم,الركيزة,المنصة,فكرة المحتوى,الدعوة لاتخاذ إجراء";
    const body = calendarRows
      .map((r) => [String(r.day), esc(r.pillar), esc(r.platform), esc(r.hook), esc(r.cta)].join(","))
      .join("\n");
    const csv = "\uFEFF" + header + "\n" + body;
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "wamda-30day-content-calendar.csv";
    a.click();
    URL.revokeObjectURL(url);
    flash(isEn ? "30-Day Calendar CSV exported!" : "تم تصدير جدول 30 يوم بصيغة CSV بنجاح!");
  };

  // Phase 69: Copy Polisher
  const cleaned = draftCopy.replace(/\s+/g, " ").trim();
  const polishedOutput = (() => {
    if (!cleaned) return "";
    if (tone === "formal") {
      return isEn
        ? `Professional Update: ${cleaned.charAt(0).toUpperCase()}${cleaned.slice(1)}. Contact our team to get started.`
        : `يسعدنا تقديم حل عملي وموثوق: ${cleaned}. تواصل معنا الآن للحصول على التفاصيل الكاملة.`;
    }
    if (tone === "egyptian") {
      return isEn
        ? `Quick heads-up: ${cleaned} — try it today and feel the difference!`
        : `بكل بساطة: ${cleaned} — جربه النهاردة ووفر وقتك ومجهودك، ابعتلنا دلوقتي!`;
    }
    if (tone === "academic") {
      return isEn
        ? `Key Statement: ${cleaned}. Structured clearly for objective review and clarity.`
        : `الخلاصة المنهجية: ${cleaned}. صياغة واضحة ومباشرة خالية من الحشو.`;
    }
    return isEn
      ? `Stop wasting time! ${cleaned.charAt(0).toUpperCase()}${cleaned.slice(1)} — Order today with fast support.`
      : `وفر وقتك ومجهودك من النهاردة! ${cleaned} — اطلب الآن واستفد من سرعة التنفيذ والدعم المباشر.`;
  })();

  const wordCount = cleaned ? cleaned.split(" ").length : 0;

  // Phase 70: 10-Slide Startup Pitch Deck
  const pitchSlides = [
    { n: 1, t: isEn ? "Cover & Vision" : "الغلاف والرؤية", d: `${startupName} — ${solution}` },
    { n: 2, t: isEn ? "The Problem" : "المشكلة الحالية", d: problem },
    { n: 3, t: isEn ? "Our Solution" : "الحل الذي نقدمه", d: solution },
    { n: 4, t: isEn ? "Why Now" : "لماذا الآن؟", d: isEn ? "Mobile-first commerce & short-form video demand." : "النمو السريع للتجارة الإلكترونية والمحتوى القصير من الموبايل." },
    { n: 5, t: isEn ? "Product Demo" : "عرض المنتج", d: isEn ? "All-in-one studio: zero-music video, docs, brand kits & analytics." : "استوديو متكامل: فيديو بدون موسيقى، مستندات، هوية بصرية، وتحليلات." },
    { n: 6, t: isEn ? "Target Market" : "السوق المستهدف", d: isEn ? "Egypt & MENA SMBs, educators, and solo creators." : "أصحاب المتاجر، المعلمين، وصناع المحتوى في مصر والخليج." },
    { n: 7, t: isEn ? "Business Model" : "نموذج الربح", d: revModel },
    { n: 8, t: isEn ? "Go-To-Market" : "خطة الانتشار", d: isEn ? "Organic reels, referral loops & local mobile payments." : "ريلز عضوية بدون موسيقى، نظام إحالة، ودفع محلي سهل." },
    { n: 9, t: isEn ? "Competitive Edge" : "الميزة التنافسية", d: isEn ? "Fast mobile PWA + Arabic-first workflows." : "تطبيق خفيف وسريع على الموبايل بتجربة عربية أصيلة." },
    { n: 10, t: isEn ? "Roadmap & Ask" : "خارطة الطريق والخطوة التالية", d: isEn ? "Next 90-day milestones (illustrative planning target)." : "أهداف الـ 90 يوم القادمة (تقديرات تخطيطية استرشادية غير مضمونة)." },
  ];

  const exportPitchMd = () => {
    const md = `# ${startupName} — Pitch Deck (10 Slides)\n\n` + pitchSlides.map((s) => `## ${s.n}. ${s.t}\n${s.d}`).join("\n\n");
    const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "wamda-startup-pitch-deck.md";
    a.click();
    URL.revokeObjectURL(url);
    flash(isEn ? "10-Slide Pitch Deck (.md) exported!" : "تم تحميل عرض المشروع الناشئ (10 شرائح .md)!");
  };

  return (
    <div className="mt-2 rounded-2xl bg-slate-900/80 border border-emerald-400/35 p-3 space-y-2.5">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-1.5">
          <span className="px-2 py-0.5 rounded-lg bg-gradient-to-r from-emerald-400 to-teal-300 text-slate-950 text-[10px] font-black">
            BIZ DOCS 4.0
          </span>
          <span className="text-[11px] font-black text-white">
            {isEn
              ? "Invoices, Notes, 30-Day CSV, Polisher & Pitch Deck (Phases 66–70)"
              : "الفواتير والملخصات وجدول 30 يوم وتنقيح النصوص وعرض المشروع (المراحل 66–70)"}
          </span>
        </div>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="px-2.5 py-1 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/35 border border-emerald-400/40 text-emerald-100 text-[10.5px] font-black"
        >
          {open ? (isEn ? "Hide ▲" : "إخفاء ▲") : isEn ? "Open Pack 14 ▼" : "فتح الحزمة 14 ▼"}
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
                ["invoice", isEn ? "🧾 Invoice PDF" : "🧾 فاتورة PDF"],
                ["notes", isEn ? "🎙️ Notes" : "🎙️ ملخص منظم"],
                ["calendar", isEn ? "📅 30-Day CSV" : "📅 جدول 30 يوم"],
                ["polisher", isEn ? "✨ Polisher" : "✨ تنقيح النص"],
                ["pitch", isEn ? "🚀 Pitch Deck" : "🚀 عرض مشروع"],
              ] as [BizTab, string][]
            ).map(([k, label]) => (
              <button
                key={k}
                type="button"
                onClick={() => setTab(k)}
                className={`px-2 py-1.5 rounded-xl text-[10.5px] font-black border ${
                  tab === k
                    ? "bg-emerald-500/30 border-emerald-300/60 text-white"
                    : "bg-white/[0.04] border-white/10 text-white/75 hover:bg-white/10"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {tab === "invoice" && (
            <div className="space-y-2">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
                <input
                  value={bizName}
                  onChange={(e) => setBizName(e.target.value)}
                  placeholder={isEn ? "Your Business" : "اسم نشاطك"}
                  className="rounded-lg bg-black/50 border border-white/15 px-2 py-1 text-[11px] text-white"
                />
                <input
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder={isEn ? "Client Name" : "اسم العميل"}
                  className="rounded-lg bg-black/50 border border-white/15 px-2 py-1 text-[11px] text-white"
                />
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value as "EGP" | "SAR" | "USD")}
                  className="rounded-lg bg-black/60 border border-white/15 px-2 py-1 text-[11px] text-white"
                >
                  <option value="EGP">EGP (جنيه مصري)</option>
                  <option value="SAR">SAR (ريال سعودي)</option>
                  <option value="USD">USD (دولار)</option>
                </select>
              </div>
              {rows.map((r, idx) => (
                <div key={r.id} className="grid grid-cols-12 gap-1">
                  <input
                    value={r.desc}
                    onChange={(e) =>
                      setRows((prev) => prev.map((x, i) => (i === idx ? { ...x, desc: e.target.value } : x)))
                    }
                    className="col-span-6 rounded-lg bg-black/50 border border-white/15 px-2 py-1 text-[10.5px] text-white"
                  />
                  <input
                    type="number"
                    min={1}
                    value={r.qty}
                    onChange={(e) =>
                      setRows((prev) => prev.map((x, i) => (i === idx ? { ...x, qty: Number(e.target.value) || 1 } : x)))
                    }
                    className="col-span-2 rounded-lg bg-black/50 border border-white/15 px-1.5 py-1 text-[10.5px] text-white text-center"
                  />
                  <input
                    type="number"
                    min={0}
                    value={r.price}
                    onChange={(e) =>
                      setRows((prev) => prev.map((x, i) => (i === idx ? { ...x, price: Number(e.target.value) || 0 } : x)))
                    }
                    className="col-span-4 rounded-lg bg-black/50 border border-white/15 px-2 py-1 text-[10.5px] text-white"
                  />
                </div>
              ))}
              <input
                value={paymentNote}
                onChange={(e) => setPaymentNote(e.target.value)}
                className="w-full rounded-lg bg-black/50 border border-white/15 px-2 py-1 text-[10.5px] text-emerald-200"
              />
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={() =>
                    setRows((p) => [...p, { id: `r_${Date.now()}`, desc: isEn ? "New Service" : "خدمة إضافية", qty: 1, price: 500 }])
                  }
                  className="px-2.5 py-1 rounded-lg bg-white/10 text-white text-[10.5px] font-bold"
                >
                  {isEn ? "+ Add Row" : "+ إضافة بند"}
                </button>
                <div className="text-[12px] font-black text-amber-300">
                  {isEn ? "Total:" : "الإجمالي:"} {invoiceTotal.toLocaleString()} {currency}
                </div>
                <button
                  type="button"
                  onClick={printInvoicePdf}
                  className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-emerald-400 to-cyan-300 text-slate-950 text-[11px] font-black"
                >
                  {isEn ? "Print / Save Invoice PDF" : "طباعة / حفظ الفاتورة PDF"}
                </button>
              </div>
            </div>
          )}

          {tab === "notes" && (
            <div className="space-y-2">
              <textarea
                value={transcript}
                onChange={(e) => setTranscript(e.target.value)}
                rows={4}
                className="w-full rounded-xl bg-black/50 border border-white/15 p-2 text-[11px] text-white"
                placeholder={isEn ? "Paste meeting or audio transcript..." : "الصق تفريغ الاجتماع أو المحاضرة هنا..."}
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[10.5px]">
                <div className="rounded-xl bg-white/[0.04] border border-white/10 p-2">
                  <div className="font-black text-emerald-300 mb-1">
                    {isEn ? `Action Items (${actionItems.length})` : `المهام المستخرجة (${actionItems.length})`}
                  </div>
                  {(actionItems.length ? actionItems : parsedLines.slice(0, 2)).map((a, i) => (
                    <div key={i} className="text-white/85">• {a}</div>
                  ))}
                </div>
                <div className="rounded-xl bg-white/[0.04] border border-white/10 p-2">
                  <div className="font-black text-amber-300 mb-1">
                    {isEn ? `Decisions (${decisionItems.length})` : `القرارات (${decisionItems.length})`}
                  </div>
                  {(decisionItems.length ? decisionItems : parsedLines.slice(-1)).map((d, i) => (
                    <div key={i} className="text-white/85">• {d}</div>
                  ))}
                </div>
              </div>
              <button
                type="button"
                onClick={downloadNotesMd}
                className="px-3 py-1.5 rounded-xl bg-emerald-400 text-slate-950 text-[11px] font-black"
              >
                {isEn ? "Download Structured Summary (.md)" : "تحميل الملخص المنظم (.md)"}
              </button>
            </div>
          )}

          {tab === "calendar" && (
            <div className="space-y-2">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                <input
                  value={calNiche}
                  onChange={(e) => setCalNiche(e.target.value)}
                  placeholder={isEn ? "Niche / Brand" : "المجال / اسم البراند"}
                  className="rounded-lg bg-black/50 border border-white/15 px-2 py-1 text-[11px] text-white"
                />
                <select
                  value={calPlatform}
                  onChange={(e) => setCalPlatform(e.target.value)}
                  className="rounded-lg bg-black/60 border border-white/15 px-2 py-1 text-[11px] text-white"
                >
                  <option value="TikTok / Reels">TikTok / Reels</option>
                  <option value="Facebook / Instagram">Facebook / Instagram</option>
                  <option value="YouTube Shorts">YouTube Shorts</option>
                  <option value="LinkedIn">LinkedIn</option>
                </select>
              </div>
              <div className="max-h-40 overflow-y-auto rounded-xl bg-black/40 border border-white/10 p-2 space-y-1 text-[10.5px]">
                {calendarRows.slice(0, 6).map((r) => (
                  <div key={r.day} className="text-white/85">
                    <span className="text-emerald-300 font-black">#{r.day}</span> [{r.pillar}] {r.hook}
                  </div>
                ))}
                <div className="text-white/50 font-bold">
                  {isEn ? "... +24 more days inside CSV export" : "... +24 يوم إضافي داخل ملف الـ CSV"}
                </div>
              </div>
              <button
                type="button"
                onClick={exportCalendarCsv}
                className="w-full py-2 rounded-xl bg-gradient-to-r from-emerald-400 to-teal-300 text-slate-950 text-[11.5px] font-black"
              >
                {isEn ? "Export 30-Day Content Calendar (.csv)" : "تصدير جدول محتوى 30 يوم (Excel / Sheets CSV)"}
              </button>
            </div>
          )}

          {tab === "polisher" && (
            <div className="space-y-2">
              <textarea
                value={draftCopy}
                onChange={(e) => setDraftCopy(e.target.value)}
                rows={3}
                className="w-full rounded-xl bg-black/50 border border-white/15 p-2 text-[11px] text-white"
              />
              <div className="flex gap-1.5 flex-wrap">
                {(
                  [
                    ["sales", isEn ? "Direct Sales" : "بيعي مباشر"],
                    ["egyptian", isEn ? "Friendly" : "مصري ودود"],
                    ["formal", isEn ? "Formal" : "رسمي"],
                    ["academic", isEn ? "Academic" : "أكاديمي"],
                  ] as [typeof tone, string][]
                ).map(([k, label]) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setTone(k)}
                    className={`px-2.5 py-1 rounded-lg text-[10.5px] font-black border ${
                      tone === k ? "bg-emerald-400 text-slate-950 border-emerald-300" : "bg-black/40 text-white/80 border-white/15"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <div className="rounded-xl bg-emerald-950/40 border border-emerald-400/30 p-2.5 text-[11.5px] text-emerald-100 leading-relaxed">
                {polishedOutput}
              </div>
              <div className="flex items-center justify-between text-[10.5px] text-white/70">
                <span>
                  {isEn ? `${wordCount} words • ${cleaned.length} chars` : `${wordCount} كلمة • ${cleaned.length} حرف`}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(polishedOutput);
                    flash(isEn ? "Polished copy copied!" : "تم نسخ النص المنقح!");
                  }}
                  className="px-3 py-1 rounded-lg bg-emerald-400 text-slate-950 font-black"
                >
                  {isEn ? "Copy Result" : "نسخ النتيجة"}
                </button>
              </div>
            </div>
          )}

          {tab === "pitch" && (
            <div className="space-y-2">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                <input
                  value={startupName}
                  onChange={(e) => setStartupName(e.target.value)}
                  placeholder={isEn ? "Startup Name" : "اسم المشروع"}
                  className="rounded-lg bg-black/50 border border-white/15 px-2 py-1 text-[11px] text-white"
                />
                <input
                  value={revModel}
                  onChange={(e) => setRevModel(e.target.value)}
                  placeholder={isEn ? "Revenue Model" : "نموذج الربح"}
                  className="rounded-lg bg-black/50 border border-white/15 px-2 py-1 text-[11px] text-white"
                />
              </div>
              <input
                value={problem}
                onChange={(e) => setProblem(e.target.value)}
                placeholder={isEn ? "Problem" : "المشكلة"}
                className="w-full rounded-lg bg-black/50 border border-white/15 px-2 py-1 text-[11px] text-white"
              />
              <input
                value={solution}
                onChange={(e) => setSolution(e.target.value)}
                placeholder={isEn ? "Solution" : "الحل"}
                className="w-full rounded-lg bg-black/50 border border-white/15 px-2 py-1 text-[11px] text-white"
              />
              <div className="max-h-40 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {pitchSlides.map((s) => (
                  <div key={s.n} className="rounded-lg bg-white/[0.04] border border-white/10 p-2 text-[10.5px]">
                    <div className="font-black text-emerald-300">
                      {s.n}. {s.t}
                    </div>
                    <div className="text-white/80">{s.d}</div>
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={exportPitchMd}
                className="w-full py-2 rounded-xl bg-gradient-to-r from-amber-300 to-emerald-400 text-slate-950 text-[11.5px] font-black"
              >
                {isEn ? "Download 10-Slide Pitch Deck (.md)" : "تحميل عرض المشروع الناشئ 10 شرائح (.md)"}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
