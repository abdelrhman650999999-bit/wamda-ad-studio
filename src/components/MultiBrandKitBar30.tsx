"use client";
import WamdaWorkspaceGov40 from "./WamdaWorkspaceGov40";
import React, { useState, useEffect } from "react";
import { triggerHaptic } from "./WamdaDesignSystem30";
import {
  WamdaBrandKit30,
  loadBrandKits30,
  saveBrandKits30,
  loadActiveBrandKitId30,
  saveActiveBrandKitId30,
} from "../lib/multiBrandKits30";

const ACCENT_PALETTE = ["#f59e0b", "#10b981", "#8b5cf6", "#38bdf8", "#f43f5e"];

export default function MultiBrandKitBar30({
  isEn,
  currentName,
  currentOffer,
  currentLink,
  onSelectKit,
  onToast,
}: {
  isEn: boolean;
  currentName: string;
  currentOffer: string;
  currentLink: string;
  onSelectKit: (kit: WamdaBrandKit30) => void;
  onToast: (msg: string) => void;
}) {
  const [kits, setKits] = useState<WamdaBrandKit30[]>([]);
  const [activeId, setActiveId] = useState("");

  useEffect(() => {
    setKits(loadBrandKits30());
    setActiveId(loadActiveBrandKitId30());
  }, []);

  const handlePick = (kit: WamdaBrandKit30) => {
    triggerHaptic("success");
    setActiveId(kit.id);
    saveActiveBrandKitId30(kit.id);
    onSelectKit(kit);
    onToast(
      isEn ? `Switched Brand Kit: ${kit.name}` : `تم التبديل لبراند: ${kit.name} ✨`
    );
  };

  const handleSaveCurrent = () => {
    const cleanName = currentName.trim();
    if (!cleanName) {
      onToast(isEn ? "Enter a product/brand name first" : "اكتب اسم المنتج أو البراند أولاً");
      return;
    }
    triggerHaptic("success");
    const newKit: WamdaBrandKit30 = {
      id: `kit_${Date.now()}`,
      name: cleanName.slice(0, 36),
      offer: currentOffer.trim(),
      link: currentLink.trim(),
      accent: ACCENT_PALETTE[kits.length % ACCENT_PALETTE.length],
    };
    const next = [newKit, ...kits];
    setKits(next);
    saveBrandKits30(next);
    setActiveId(newKit.id);
    saveActiveBrandKitId30(newKit.id);
    onToast(
      isEn ? `Saved Brand Kit: ${newKit.name}` : `تم حفظ براند "${newKit.name}" في مكتبتك ✅`
    );
  };

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    triggerHaptic("tap");
    const next = kits.filter((k) => k.id !== id);
    if (next.length === 0) return;
    setKits(next);
    saveBrandKits30(next);
    if (activeId === id) {
      setActiveId(next[0].id);
      saveActiveBrandKitId30(next[0].id);
    }
    onToast(isEn ? "Brand Kit removed" : "تم حذف البراند من القائمة");
  };

  return (
    <div className="wamda-glass-3 rounded-2xl p-3 space-y-2 border border-white/10">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <span className="px-2 py-0.5 rounded-lg bg-gradient-to-r from-amber-300 to-emerald-400 text-slate-950 text-[10px] font-black">
            BRANDS 3.0
          </span>
          <span className="text-[11px] font-black text-white">
            {isEn ? `Brand Kits (${kits.length})` : `مكتبة برانداتك (${kits.length})`}
          </span>
        </div>
        <button
          type="button"
          onClick={handleSaveCurrent}
          className="px-2.5 py-1 rounded-xl bg-amber-400/20 hover:bg-amber-400/30 border border-amber-400/40 text-amber-200 text-[10px] font-black wamda-press"
        >
          ＋ {isEn ? "Save Current" : "حفظ البراند الحالي"}
        </button>
      </div>

      <div className="flex items-center gap-1.5 overflow-x-auto wamda-no-scrollbar pb-0.5">
        {kits.map((kit) => {
          const active = kit.id === activeId;
          return (
            <button
              key={kit.id}
              type="button"
              onClick={() => handlePick(kit)}
              className={`shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-[11px] font-black wamda-press ${
                active
                  ? "bg-white/[0.12] border-amber-400/50 text-white shadow"
                  : "bg-white/[0.04] border-white/10 text-white/75 hover:bg-white/[0.08]"
              }`}
            >
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{ backgroundColor: kit.accent }}
              />
              <span className="max-w-[140px] truncate">{kit.name}</span>
              {!kit.isDefault && (
                <span
                  onClick={(e) => handleDelete(kit.id, e)}
                  className="text-white/40 hover:text-rose-400 text-[10px] px-0.5"
                  title={isEn ? "Remove" : "حذف"}
                >
                  ✕
                </span>
              )}
            </button>
          );
        })}
      </div>
          <WamdaWorkspaceGov40 isEn={isEn} currentName={currentName} currentOffer={currentOffer} />
    </div>
  );
}
