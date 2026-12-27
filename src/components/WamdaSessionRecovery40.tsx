"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  WamdaSessionSnapshot40,
  loadSessionSnapshot40,
  scheduleSessionSave40,
} from "../lib/wamdaFastStore40";

interface WamdaSessionRecovery40Props {
  isEn: boolean;
  productName: string;
  offer: string;
  productLink: string;
  activeTab: string;
  onRestore: (snap: WamdaSessionSnapshot40) => void;
}

export default function WamdaSessionRecovery40({
  isEn,
  productName,
  offer,
  productLink,
  activeTab,
  onRestore,
}: WamdaSessionRecovery40Props) {
  const [candidate, setCandidate] = useState<WamdaSessionSnapshot40 | null>(null);
  const [dismissed, setDismissed] = useState(false);
  const checkedRef = useRef(false);

  // Check once on mount if there is a saved session from a previous visit/crash
  useEffect(() => {
    if (checkedRef.current) return;
    checkedRef.current = true;
    void loadSessionSnapshot40().then((snap) => {
      if (!snap || !snap.productName?.trim()) return;
      const ageMs = Date.now() - (snap.savedAt || 0);
      // Offer recovery if saved within the last 7 days and current form is empty
      if (ageMs < 7 * 24 * 60 * 60 * 1000 && !productName.trim()) {
        setCandidate(snap);
      }
    });
  }, [productName]);

  // Debounced auto-save to IndexedDB + localStorage whenever user edits
  useEffect(() => {
    if (!productName.trim() && !offer.trim()) return;
    scheduleSessionSave40({
      productName,
      offer,
      productLink,
      tab: activeTab,
      savedAt: Date.now(),
    });
  }, [productName, offer, productLink, activeTab]);

  if (!candidate || dismissed || productName.trim()) return null;

  return (
    <div className="max-w-xl mx-auto px-4 pt-2">
      <div className="rounded-2xl bg-gradient-to-r from-amber-500/15 via-indigo-950/60 to-emerald-500/15 border border-amber-400/35 px-3.5 py-2.5 flex items-center justify-between gap-2 shadow-lg">
        <div className="min-w-0">
          <p className="text-[11px] font-black text-amber-200 truncate">
            {isEn ? "⚡ Unsaved session detected" : "⚡ تم العثور على آخر جلسة محفوظة"}
          </p>
          <p className="text-[10px] text-white/70 truncate">
            {candidate.productName}
            {candidate.offer ? ` — ${candidate.offer}` : ""}
          </p>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              onRestore(candidate);
              setDismissed(true);
            }}
            className="px-3 py-1.5 rounded-xl bg-amber-400 text-black text-[10px] font-black active:scale-95 transition"
          >
            {isEn ? "Restore" : "استعادة"}
          </button>
          <button
            type="button"
            onClick={() => setDismissed(true)}
            className="px-2 py-1.5 rounded-xl bg-white/10 text-white/70 text-[10px] font-bold"
            aria-label="إغلاق"
          >
            ✕
          </button>
        </div>
      </div>
    </div>
  );
}
