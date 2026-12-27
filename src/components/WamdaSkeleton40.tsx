"use client";

import React from "react";

export function WamdaSkeleton40({
  lines = 3,
  title = "جاري تجهيز الاستوديو...",
}: {
  lines?: number;
  title?: string;
}) {
  return (
    <div className="rounded-3xl bg-white/[0.03] border border-white/[0.08] p-5 space-y-3 animate-pulse">
      <div className="flex items-center justify-between">
        <div className="h-4 w-40 rounded-lg bg-white/10" />
        <span className="text-[10px] font-bold text-amber-300/80">{title}</span>
      </div>
      <div className="space-y-2">
        {Array.from({ length: lines }).map((_, idx) => (
          <div
            key={idx}
            className={`h-3 rounded-lg bg-white/[0.07] ${
              idx === lines - 1 ? "w-2/3" : "w-full"
            }`}
          />
        ))}
      </div>
    </div>
  );
}
