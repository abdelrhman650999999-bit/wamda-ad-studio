"use client";
import WamdaAgencyCloud40 from "./WamdaAgencyCloud40";
import React, { useState, useEffect } from "react";
import { triggerHaptic } from "./WamdaDesignSystem30";
import {
  getWorkspaceStats30,
  downloadWorkspaceBackup30,
  restoreWorkspaceBackup30,
} from "../lib/wamdaCloudSync30";

export default function WamdaCloudVaultSheet30({
  open,
  isEn,
  onClose,
  onToast,
}: {
  open: boolean;
  isEn: boolean;
  onClose: () => void;
  onToast: (msg: string) => void;
}) {
  const [stats, setStats] = useState({ keysCount: 0, approxKb: 0, hasSupabase: false });
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setStats(getWorkspaceStats30());
      setStatusMsg(null);
    }
  }, [open]);

  if (!open) return null;

  const handleDownload = () => {
    triggerHaptic("success");
    const count = downloadWorkspaceBackup30();
    const msg = isEn
      ? `✅ Exported ${count} workspace records (.wamda.json)`
      : `✅ تم تحميل نسخة احتياطية كاملة (${count} سجل محفوظ) بنجاح!`;
    setStatusMsg(msg);
    onToast(msg);
  };

  const handleUploadRestore = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const res = restoreWorkspaceBackup30(String(reader.result || ""));
      if (res.ok) {
        triggerHaptic("success");
        const msg = isEn
          ? `✅ Restored ${res.restoredCount} items! Reloading studio...`
          : `✅ تم استعادة ${res.restoredCount} سجل بنجاح! جاري تحديث التطبيق...`;
        setStatusMsg(msg);
        onToast(msg);
        setTimeout(() => {
          if (typeof window !== "undefined") window.location.reload();
        }, 1200);
      } else {
        triggerHaptic("heavy");
        setStatusMsg(
          isEn
            ? "⚠️ Invalid backup file — please choose a .wamda.json file."
            : "⚠️ الملف غير صالح — اختر ملف نسخة احتياطية بصيغة .wamda.json"
        );
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-end sm:items-center justify-center p-3"
      onClick={onClose}
    >
      <div
        dir={isEn ? "ltr" : "rtl"}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-3xl bg-[#0b0d15] border border-white/15 shadow-[0_28px_80px_-14px_rgba(0,0,0,0.98)] p-4 space-y-4 wamda-sheet-enter max-h-[88vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-1.5">
              <span className="px-2 py-0.5 rounded-lg bg-gradient-to-r from-sky-400 to-emerald-400 text-slate-950 text-[10px] font-black">
                CLOUD 3.0
              </span>
              <h3 className="text-sm font-black text-white">
                {isEn ? "Cloud Backup & Device Sync" : "النسخ الاحتياطي ونقل بياناتك"}
              </h3>
            </div>
            <p className="text-[11px] text-white/50 mt-0.5">
              {isEn
                ? "Save or move all your campaigns, episodes & brand kits in 1 tap"
                : "احفظ أو انقل كل حملاتك وحلقاتك وإعداداتك لأي موبايل تاني بضغطة"}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-2.5 py-1 rounded-xl bg-white/[0.08] text-[11px] font-bold text-white/75 wamda-press"
          >
            {isEn ? "Close" : "إغلاق"}
          </button>
        </div>

        {/* Live Storage Stats */}
        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-2.5">
            <div className="text-[10px] text-white/50">{isEn ? "Saved Items" : "السجلات المحفوظة"}</div>
            <div className="text-sm font-black text-white mt-0.5">{stats.keysCount}</div>
          </div>
          <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-2.5">
            <div className="text-[10px] text-white/50">{isEn ? "Backup Size" : "حجم النسخة"}</div>
            <div className="text-sm font-black text-amber-300 mt-0.5">{stats.approxKb} KB</div>
          </div>
          <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-2.5">
            <div className="text-[10px] text-white/50">{isEn ? "Cloud Sync" : "الربط السحابي"}</div>
            <div className="text-[11px] font-black text-emerald-300 mt-1">
              {stats.hasSupabase ? "Supabase ON" : isEn ? "Local Ready" : "جاهز 100%"}
            </div>
          </div>
        </div>

        {/* Primary Backup & Restore Actions */}
        <div className="space-y-2">
          <button
            type="button"
            onClick={handleDownload}
            className="w-full py-3 rounded-2xl wamda-gold-btn text-xs font-black wamda-press"
          >
            ⬇️ {isEn ? "Download Full Workspace Backup (.wamda.json)" : "تحميل نسخة احتياطية كاملة (.wamda.json)"}
          </button>

          <label className="block w-full text-center py-3 rounded-2xl bg-white/[0.06] hover:bg-white/[0.11] border border-white/15 text-xs font-black text-white cursor-pointer wamda-press">
            ⬆️ {isEn ? "Restore Backup From Phone" : "استعادة نسخة احتياطية من موبايلك"}
            <input
              type="file"
              accept=".json,application/json"
              onChange={handleUploadRestore}
              className="hidden"
            />
          </label>
        </div>

        <WamdaAgencyCloud40 isEn={isEn} />

        {statusMsg && (
          <div className="rounded-2xl bg-emerald-500/15 border border-emerald-400/35 px-3 py-2 text-[11px] font-bold text-emerald-200 text-center">
            {statusMsg}
          </div>
        )}
      </div>
    </div>
  );
}
