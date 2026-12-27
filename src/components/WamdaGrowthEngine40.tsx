"use client";
import WamdaLaunchFinale40 from "./WamdaLaunchFinale40";
import React, { useEffect, useState } from "react";

interface Props {
  isEn?: boolean;
  vodafoneNumber?: string;
  whatsappNumber?: string;
}

type GrowthTab = "tracker" | "referrals" | "onboarding" | "showcase" | "community";

interface OrderTicket {
  id: string;
  plan: string;
  last4: string;
  date: string;
  status: "pending" | "sent";
}

const ORDERS_KEY = "wamda40_vf_orders_v1";

const ONBOARDING_STEPS = [
  { n: 1, ar: "احفظ براندك في مكتبة البراندات بألوانك وعرضك الأساسي.", en: "Save your brand kit with your colors and core offer." },
  { n: 2, ar: "أنشئ أول إعلان أو ريلز 9:16 بصوت بشري واضح بدون موسيقى.", en: "Create your first 9:16 zero-music ad or reel." },
  { n: 3, ar: "صدّر لوجو المونوجرام أو السلايدز أو الخريطة الذهنية بجودة HD.", en: "Export your HD logo, slides, or mind map." },
  { n: 4, ar: "احفظ نسخة احتياطية .wamda.json على موبايلك في ثانية.", en: "Save a 1-tap .wamda.json backup on your phone." },
];

const USE_CASES = [
  {
    roleAr: "صاحب متجر إلكتروني",
    roleEn: "E-Commerce Store Owner",
    flowAr: "يستخدم محرك التجارة + الرد على اعتراضات الواتساب + حاسبة الهامش التخطيطية لتجهيز حملة الأسبوع من الموبايل.",
    flowEn: "Uses Commerce Titan + WhatsApp objection replies + illustrative margin planner from mobile.",
  },
  {
    roleAr: "معلم أو صانع محتوى تعليمي",
    roleEn: "Educator / Tutor",
    flowAr: "يحوّل المذكرة لسلايدز واختبار تفاعلي وخريطة ذهنية PNG وبطاقات لايتنر للطلاب بدون أي موسيقى.",
    flowEn: "Turns lesson notes into slides, auto-graded quizzes, HD mind maps, and Leitner flashcards.",
  },
  {
    roleAr: "مستقل / وكالة تسويق صغيرة",
    roleEn: "Freelancer / Boutique Agency",
    flowAr: "يدير مساحات عمل العملاء، يصدّر فواتير PDF وتقارير White-Label، وينقل بياناته بكود سريع.",
    flowEn: "Manages client workspaces, exports PDF invoices & white-label reports, and syncs across devices.",
  },
];

export default function WamdaGrowthEngine40({
  isEn = false,
  vodafoneNumber = "01098872363",
  whatsappNumber = "201098872363",
}: Props) {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<GrowthTab>("tracker");
  const [toast, setToast] = useState("");

  // Phase 91: Vodafone Cash Order Tracker
  const [orders, setOrders] = useState<OrderTicket[]>([]);
  const [ordPlan, setOrdPlan] = useState("Pro شهري (249 ج.م)");
  const [ordLast4, setOrdLast4] = useState("");

  // Phase 92: Referral Tiers
  const [refCount, setRefCount] = useState(1);

  // Phase 93: 60s Onboarding Walkthrough
  const [stepIdx, setStepIdx] = useState(0);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(ORDERS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) setOrders(parsed);
      }
    } catch {
      // ignore
    }
  }, []);

  const flash = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2400);
  };

  const cleanWa = whatsappNumber.replace(/[^0-9]/g, "") || "201098872363";
  const cleanVf = vodafoneNumber.trim() || "01098872363";

  const createOrderTicket = () => {
    const ticket: OrderTicket = {
      id: `VF-${Date.now().toString().slice(-5)}`,
      plan: ordPlan,
      last4: ordLast4.trim() || "----",
      date: new Date().toISOString().slice(0, 10),
      status: "sent",
    };
    const next = [ticket, ...orders].slice(0, 6);
    setOrders(next);
    try {
      localStorage.setItem(ORDERS_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
    const msg = `متابعة طلب تفعيل ومضة 4.0\n• رقم المتابعة: ${ticket.id}\n• الباقة: ${ticket.plan}\n• رقم فودافون كاش: ${cleanVf}\n• آخر 4 أرقام: ${ticket.last4}`;
    window.open(`https://wa.me/${cleanWa}?text=${encodeURIComponent(msg)}`, "_blank", "noopener,noreferrer");
    setOrdLast4("");
    flash(isEn ? `Ticket ${ticket.id} logged!` : `تم تسجيل طلب المتابعة ${ticket.id} وفتح واتساب!`);
  };

  return (
    <div className="rounded-3xl bg-slate-950/85 border border-emerald-400/35 p-3.5 space-y-2.5">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-1.5">
          <span className="px-2 py-0.5 rounded-lg bg-gradient-to-r from-emerald-400 to-amber-300 text-slate-950 text-[10px] font-black">
            GROWTH 4.0
          </span>
          <span className="text-[11px] font-black text-white">
            {isEn
              ? "Vodafone Cash Tracker, Referral Tiers, 60s Guide & Use Cases (Phases 91–100 — Wamda 4.0 Complete)"
              : "متابعة فودافون كاش ومستويات الإحالة وجولة 60 ثانية وحالات الاستخدام (المراحل 91–100 — ومضة 4.0 مكتملة 100%)"}
          </span>
        </div>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="px-2.5 py-1 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/35 border border-emerald-400/40 text-emerald-100 text-[10.5px] font-black"
        >
          {open ? (isEn ? "Hide ▲" : "إخفاء ▲") : isEn ? "Open Pack 19 ▼" : "فتح الحزمة 19 ▼"}
        </button>
      </div>

      {toast && (
        <div className="px-2.5 py-1.5 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-[11px] font-bold">
          {toast}
        </div>
      )}

      {open && (
        <div className="space-y-3 pt-1">
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-1">
            {(
              [
                ["tracker", isEn ? "📲 VF Tracker" : "📲 متابعة كاش"],
                ["referrals", isEn ? "🎁 Rewards" : "🎁 مستويات إحالة"],
                ["onboarding", isEn ? "⚡ 60s Guide" : "⚡ جولة 60ث"],
                ["showcase", isEn ? "💎 Free vs Pro" : "💎 مجاني vs برو"],
                ["community", isEn ? "👥 Use Cases" : "👥 حالات استخدام"],
              ] as [GrowthTab, string][]
            ).map(([k, label]) => (
              <button
                key={k}
                type="button"
                onClick={() => setTab(k)}
                className={`px-1.5 py-1.5 rounded-xl text-[10px] font-black border ${
                  tab === k
                    ? "bg-emerald-500/30 border-emerald-300/60 text-white"
                    : "bg-white/[0.04] border-white/10 text-white/75"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {tab === "tracker" && (
            <div className="space-y-2">
              <div className="text-[10.5px] text-amber-200 font-bold">
                {isEn
                  ? `Vodafone Cash ONLY: ${cleanVf} — Save ticket & message WhatsApp`
                  : `الدفع عبر فودافون كاش فقط (${cleanVf}) — سجّل رقم المتابعة وتابع عبر واتساب`}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                <select value={ordPlan} onChange={(e) => setOrdPlan(e.target.value)} className="rounded-lg bg-black/60 border border-white/15 px-2 py-1.5 text-[10.5px] text-white">
                  <option value="Pro شهري (249 ج.م)">Pro شهري (249 ج.م)</option>
                  <option value="Pro سنوي (1,499 ج.م)">Pro سنوي (1,499 ج.م)</option>
                  <option value="VIP مدى الحياة (2,999 ج.م)">VIP مدى الحياة (2,999 ج.م)</option>
                </select>
                <input
                  value={ordLast4}
                  onChange={(e) => setOrdLast4(e.target.value.replace(/[^0-9]/g, "").slice(0, 4))}
                  placeholder={isEn ? "Last 4 digits of sender number" : "آخر 4 أرقام من الرقم المحوِّل"}
                  className="rounded-lg bg-black/50 border border-white/15 px-2 py-1.5 text-[10.5px] text-white"
                />
              </div>
              <button type="button" onClick={createOrderTicket} className="w-full py-2 rounded-xl bg-emerald-400 text-slate-950 text-[11px] font-black">
                {isEn ? "Log Ticket & Open WhatsApp Confirmation" : "تسجيل طلب المتابعة وفتح واتساب التأكيد"}
              </button>
              {orders.length > 0 && (
                <div className="space-y-1 max-h-28 overflow-y-auto">
                  {orders.map((o) => (
                    <div key={o.id} className="flex items-center justify-between rounded-xl bg-white/[0.04] border border-white/10 px-2.5 py-1.5 text-[10px]">
                      <span className="font-black text-amber-200">{o.id} • {o.plan}</span>
                      <span className="text-emerald-300 font-bold">{o.date}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === "referrals" && (
            <div className="space-y-2 text-[10.5px]">
              <div className="flex items-center justify-between">
                <span className="text-white/80 font-bold">{isEn ? "Simulated Friends Invited:" : "عدد الأصدقاء المدعوين (تخطيطي):"}</span>
                <div className="flex gap-1">
                  {[1, 3, 5].map((n) => (
                    <button key={n} type="button" onClick={() => setRefCount(n)} className={`px-2.5 py-0.5 rounded-lg font-black border ${refCount === n ? "bg-amber-400 text-slate-950 border-amber-300" : "bg-black/40 text-white/80 border-white/15"}`}>
                      {n}
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-3 gap-1.5 text-center">
                <div className={`rounded-xl p-2 border ${refCount >= 1 ? "bg-emerald-500/20 border-emerald-400/50" : "bg-white/[0.03] border-white/10"}`}>
                  <div className="font-black text-amber-300">1 {isEn ? "Friend" : "صديق"}</div>
                  <div className="text-white/85 mt-0.5">{isEn ? "+3 Bonus Days" : "+3 أيام هدية"}</div>
                </div>
                <div className={`rounded-xl p-2 border ${refCount >= 3 ? "bg-emerald-500/20 border-emerald-400/50" : "bg-white/[0.03] border-white/10"}`}>
                  <div className="font-black text-amber-300">3 {isEn ? "Friends" : "أصدقاء"}</div>
                  <div className="text-white/85 mt-0.5">{isEn ? "+15 Bonus Days" : "+15 يوم هدية"}</div>
                </div>
                <div className={`rounded-xl p-2 border ${refCount >= 5 ? "bg-emerald-500/20 border-emerald-400/50" : "bg-white/[0.03] border-white/10"}`}>
                  <div className="font-black text-amber-300">5 {isEn ? "Friends" : "أصدقاء"}</div>
                  <div className="text-white/85 mt-0.5">{isEn ? "1 Month Pro" : "شهر Pro كامل"}</div>
                </div>
              </div>
            </div>
          )}

          {tab === "onboarding" && (
            <div className="space-y-2">
              <div className="rounded-xl bg-white/[0.05] border border-emerald-400/30 p-3 space-y-1">
                <div className="text-[10px] font-black text-emerald-300">
                  {isEn ? `Step ${stepIdx + 1} of ${ONBOARDING_STEPS.length}` : `خطوة ${stepIdx + 1} من ${ONBOARDING_STEPS.length}`}
                </div>
                <div className="text-[12px] font-black text-white">
                  {isEn ? ONBOARDING_STEPS[stepIdx].en : ONBOARDING_STEPS[stepIdx].ar}
                </div>
              </div>
              <div className="flex justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
                  className="px-3 py-1 rounded-lg bg-white/10 text-white text-[10.5px] font-black"
                >
                  {isEn ? "Prev" : "السابق"}
                </button>
                <button
                  type="button"
                  onClick={() => setStepIdx((i) => (i + 1) % ONBOARDING_STEPS.length)}
                  className="px-3 py-1 rounded-lg bg-emerald-400 text-slate-950 text-[10.5px] font-black"
                >
                  {stepIdx === ONBOARDING_STEPS.length - 1 ? (isEn ? "Restart" : "إعادة الجولة") : isEn ? "Next" : "التالي"}
                </button>
              </div>
            </div>
          )}

          {tab === "showcase" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[10.5px]">
              <div className="rounded-xl bg-white/[0.04] border border-white/10 p-2.5 space-y-1">
                <div className="font-black text-white">{isEn ? "Free Starter" : "الباقة المجانية"}</div>
                <div className="text-white/80">• {isEn ? "Core ad scripts & zero-music SFX" : "سكريبتات إعلانية ومؤثرات سينمائية بدون موسيقى"}</div>
                <div className="text-white/80">• {isEn ? "Local backup & study tools" : "أدوات المذاكرة والنسخ الاحتياطي المحلي"}</div>
              </div>
              <div className="rounded-xl bg-amber-500/15 border border-amber-400/40 p-2.5 space-y-1">
                <div className="font-black text-amber-200">{isEn ? "Pro & VIP" : "باقات Pro و VIP"}</div>
                <div className="text-white/90">• {isEn ? "Unlimited AI generations & client workspaces" : "توليد موسّع بالذكاء الاصطناعي ومساحات عملاء"}</div>
                <div className="text-white/90">• {isEn ? "White-label PDFs, invoices & priority support" : "تقارير White-Label وفواتير PDF ودعم مباشر"}</div>
              </div>
            </div>
          )}

          {tab === "community" && (
            <div className="space-y-1.5">
              {USE_CASES.map((u, i) => (
                <div key={i} className="rounded-xl bg-white/[0.04] border border-white/10 p-2 text-[10.5px]">
                  <div className="font-black text-emerald-300">{isEn ? u.roleEn : u.roleAr}</div>
                  <div className="text-white/85 mt-0.5">{isEn ? u.flowEn : u.flowAr}</div>
                </div>
              ))}
              <div className="text-[9.5px] text-white/50">
                {isEn ? "* Representative workflow scenarios showing how Wamda 4.0 tools fit together." : "* أمثلة توضيحية لمسارات العمل داخل ومضة 4.0."}
              </div>
            </div>
          )}
        </div>
      )}
          <WamdaLaunchFinale40 isEn={isEn} />
    </div>
  );
}
