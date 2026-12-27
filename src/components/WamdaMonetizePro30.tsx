"use client";
import WamdaGrowthEngine40 from "./WamdaGrowthEngine40";

import React, { useEffect, useState } from "react";

interface WamdaMonetizePro30Props {
  currency: "EGP" | "USD";
  vodafoneNumber?: string;
  whatsappNumber?: string;
  selectedPlanName?: string;
  selectedPlanPrice?: string;
}

const MY_REF_STORAGE_KEY = "wamda_my_ref_code_v30";
const REFERRED_BY_KEY = "wamda_referred_by_v30";

const QUICK_PLANS = [
  { id: "pro_monthly", name: "باقة Pro الشهرية", egp: "249 ج.م", usd: "$7" },
  { id: "pro_yearly", name: "باقة Pro السنوية", egp: "1,499 ج.م", usd: "$39" },
  { id: "lifetime", name: "باقة VIP مدى الحياة", egp: "2,999 ج.م", usd: "$79" },
];

function generatePersonalRefCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "WAMDA-";
  for (let i = 0; i < 4; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

export default function WamdaMonetizePro30({
  currency,
  vodafoneNumber = "01098872363",
  whatsappNumber = "201098872363",
  selectedPlanName,
  selectedPlanPrice,
}: WamdaMonetizePro30Props) {
  const [activePlanIdx, setActivePlanIdx] = useState(2);
  const [senderName, setSenderName] = useState("");
  const [senderLast4, setSenderLast4] = useState("");
  const [myRefCode, setMyRefCode] = useState("");
  const [referredBy, setReferredBy] = useState("");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    try {
      let existing = localStorage.getItem(MY_REF_STORAGE_KEY);
      if (!existing) {
        existing = generatePersonalRefCode();
        localStorage.setItem(MY_REF_STORAGE_KEY, existing);
      }
      setMyRefCode(existing);

      const params = new URLSearchParams(window.location.search);
      const urlRef = params.get("ref")?.trim().toUpperCase();
      if (urlRef && urlRef.startsWith("WAMDA-") && urlRef !== existing) {
        localStorage.setItem(REFERRED_BY_KEY, urlRef);
        setReferredBy(urlRef);
      } else {
        const savedRef = localStorage.getItem(REFERRED_BY_KEY) || "";
        setReferredBy(savedRef);
      }
    } catch {
      // ignore storage restrictions
    }
  }, []);

  const currentPlan = QUICK_PLANS[activePlanIdx] || QUICK_PLANS[0];
  const displayPlanName = selectedPlanName || currentPlan.name;
  const displayPlanPrice =
    selectedPlanPrice || (currency === "EGP" ? currentPlan.egp : currentPlan.usd);

  const cleanWa = whatsappNumber.replace(/[^0-9]/g, "") || "201098872363";
  const cleanVf = vodafoneNumber.trim() || "01098872363";

  const activationMessage = [
    "السلام عليكم، تم التحويل عبر فودافون كاش لتفعيل ومضة ستوديو 3.0",
    `• الباقة المطلوبة: ${displayPlanName} (${displayPlanPrice})`,
    `• رقم فودافون كاش المحوَّل إليه: ${cleanVf}`,
    senderName.trim() ? `• الاسم / البراند: ${senderName.trim()}` : null,
    senderLast4.trim()
      ? `• آخر 4 أرقام من الرقم المحوِّل: ${senderLast4.trim()}`
      : null,
    referredBy ? `• كود الإحالة: ${referredBy}` : null,
    "• مرفق صورة (سكرين شوت) إيصال التحويل لاستلام كود التفعيل.",
  ]
    .filter(Boolean)
    .join("\n");

  const whatsappUrl = `https://wa.me/${cleanWa}?text=${encodeURIComponent(
    activationMessage
  )}`;

  const referralLink = myRefCode
    ? `https://wamda-ad-studio.vercel.app/?ref=${myRefCode}`
    : "https://wamda-ad-studio.vercel.app/";

  const referralShareText = `جرّب ومضة ستوديو 3.0 — استوديو ذكاء اصطناعي متكامل لصناعة الإعلانات، المونتاج، الفيديوهات الدعائية، والعروض التقديمية من الموبايل بدون موسيقى.\nسجّل من الرابط ده واستخدم كود الإحالة ${myRefCode}:\n${referralLink}`;

  const copyText = (text: string, key: string) => {
    try {
      navigator.clipboard?.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="space-y-4">
      {/* 1. Vodafone Cash Direct Activation Engine */}
      <div className="rounded-3xl bg-gradient-to-br from-red-950/45 via-black/70 to-amber-950/35 border border-red-400/35 p-4 space-y-3.5 shadow-[0_18px_46px_-24px_rgba(0,0,0,0.95)]">
        <div className="flex items-center justify-between gap-2">
          <div>
            <span className="inline-block text-[10px] font-black px-2.5 py-0.5 rounded-full bg-red-500/20 border border-red-400/40 text-red-200 mb-1">
              فودافون كاش فقط • تفعيل سريع
            </span>
            <h3 className="text-sm font-black text-white">
              ⚡ تفعيل الاشتراك عبر فودافون كاش في 3 خطوات
            </h3>
          </div>
        </div>

        {/* Vodafone Cash Number Box */}
        <div className="rounded-2xl bg-black/55 border border-amber-400/35 p-3 flex items-center justify-between gap-3">
          <div>
            <p className="text-[11px] text-white/65 font-bold">
              رقم التحويل الرسمي (فودافون كاش):
            </p>
            <p
              dir="ltr"
              className="text-lg font-black tracking-wider text-amber-300 mt-0.5"
            >
              {cleanVf}
            </p>
          </div>
          <button
            type="button"
            onClick={() => copyText(cleanVf, "vf")}
            className="px-3.5 py-2 rounded-xl bg-amber-400 text-black font-black text-xs shrink-0 active:scale-95 transition"
          >
            {copiedKey === "vf" ? "✓ تم النسخ" : "نسخ الرقم"}
          </button>
        </div>

        {/* Quick Plan Picker (when user hasn't clicked a specific plan card above) */}
        {!selectedPlanName && (
          <div className="space-y-1.5">
            <p className="text-[11px] font-bold text-white/75">
              اختر الباقة التي حوّلت لها:
            </p>
            <div className="grid grid-cols-3 gap-1.5">
              {QUICK_PLANS.map((p, idx) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setActivePlanIdx(idx)}
                  className={`p-2 rounded-xl text-[10px] font-extrabold border text-center transition ${
                    activePlanIdx === idx
                      ? "bg-amber-400/20 border-amber-400 text-amber-200"
                      : "bg-white/[0.04] border-white/10 text-white/70"
                  }`}
                >
                  <div className="truncate">{p.name.replace("باقة ", "")}</div>
                  <div className="text-white font-black mt-0.5">
                    {currency === "EGP" ? p.egp : p.usd}
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Optional Transfer Verification Inputs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <input
            type="text"
            value={senderName}
            onChange={(e) => setSenderName(e.target.value)}
            placeholder="اسمك أو اسم مشروعك (اختياري)"
            className="w-full rounded-xl bg-black/50 border border-white/15 px-3 py-2 text-xs text-white placeholder:text-white/40 focus:outline-none focus:border-amber-400/60"
          />
          <input
            type="text"
            inputMode="numeric"
            maxLength={4}
            value={senderLast4}
            onChange={(e) =>
              setSenderLast4(e.target.value.replace(/[^0-9]/g, "").slice(0, 4))
            }
            placeholder="آخر 4 أرقام من رقمك المحوِّل (اختياري)"
            className="w-full rounded-xl bg-black/50 border border-white/15 px-3 py-2 text-xs text-white placeholder:text-white/40 focus:outline-none focus:border-amber-400/60"
          />
        </div>

        {referredBy && (
          <div className="rounded-xl bg-emerald-500/15 border border-emerald-400/30 px-3 py-2 text-[11px] text-emerald-200 font-bold">
            🎁 تم تطبيق كود الإحالة تلقائياً:{" "}
            <span dir="ltr" className="font-black text-white">
              {referredBy}
            </span>
          </div>
        )}

        {/* WhatsApp & Copy Buttons */}
        <div className="flex flex-col sm:flex-row gap-2">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noreferrer"
            className="flex-1 text-center py-3 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-black text-xs transition"
          >
            💬 إرسال سكرين شوت التحويل على واتساب وتفعيل الباقة
          </a>
          <button
            type="button"
            onClick={() => copyText(activationMessage, "msg")}
            className="px-3.5 py-3 rounded-xl bg-white/10 border border-white/15 text-white font-bold text-xs shrink-0"
          >
            {copiedKey === "msg" ? "✓ تم النسخ" : "نسخ الرسالة"}
          </button>
        </div>

        <p className="text-[10px] text-white/55 leading-relaxed">
          ملاحظة: وسيلة الدفع المتاحة حالياً هي <b>فودافون كاش فقط</b> على الرقم{" "}
          <span dir="ltr" className="text-amber-300 font-bold">
            {cleanVf}
          </span>
          . أرسل صورة إيصال التحويل على واتساب نفس الرقم لاستلام كود التفعيل.
        </p>
      </div>

      {/* 2. VIP Referral & Share Engine 3.0 */}
      <div className="rounded-3xl bg-gradient-to-br from-indigo-950/50 via-white/[0.03] to-purple-950/40 border border-indigo-400/30 p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="text-xs font-black text-white">
              🤝 رابط الإحالة الشخصي (شارك ومضة 3.0)
            </h3>
            <p className="text-[10px] text-white/60 mt-0.5">
              شارك رابطك مع أصحابك وصنّاع المحتوى؛ وأي اشتراك بكودك بيتسجل تلقائياً في رسالة واتساب.
            </p>
          </div>
          {myRefCode && (
            <span
              dir="ltr"
              className="text-[10px] font-black px-2.5 py-1 rounded-full bg-indigo-500/20 border border-indigo-400/40 text-indigo-200 shrink-0"
            >
              {myRefCode}
            </span>
          )}
        </div>

        <div className="rounded-xl bg-black/50 border border-white/10 px-3 py-2 flex items-center justify-between gap-2">
          <span
            dir="ltr"
            className="text-[11px] text-indigo-200 font-mono truncate"
          >
            {referralLink}
          </span>
          <button
            type="button"
            onClick={() => copyText(referralLink, "reflink")}
            className="px-2.5 py-1 rounded-lg bg-indigo-500/25 border border-indigo-400/40 text-indigo-100 text-[10px] font-extrabold shrink-0"
          >
            {copiedKey === "reflink" ? "✓ نُسخ" : "نسخ الرابط"}
          </button>
        </div>

        <button
          type="button"
          onClick={() => copyText(referralShareText, "share")}
          className="w-full py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-extrabold text-white transition"
        >
          {copiedKey === "share"
            ? "✓ تم نسخ رسالة الدعوة الجاهزة للمشاركة"
            : "📋 نسخ رسالة دعوة جاهزة لواتساب وفيسبوك"}
        </button>
      </div>
          <WamdaGrowthEngine40 vodafoneNumber={cleanVf} whatsappNumber={cleanWa} />
    </div>
  );
}
