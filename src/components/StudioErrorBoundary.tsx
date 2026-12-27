"use client";
import React from "react";

export default class StudioErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; message: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: "" };
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error?.message || "Unexpected error" };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="rounded-3xl bg-rose-950/40 border border-rose-400/35 p-5 text-center space-y-3">
          <p className="text-sm font-black text-rose-200">حدث خطأ مؤقت في تشغيل الاستوديو</p>
          <p className="text-[11px] text-white/70 font-mono break-all bg-black/60 p-2.5 rounded-2xl border border-white/10">
            {this.state.message}
          </p>
          <button
            type="button"
            onClick={() => this.setState({ hasError: false, message: "" })}
            className="px-5 py-2.5 rounded-2xl bg-amber-400 text-slate-950 text-xs font-black active:scale-95 transition"
          >
            إعادة تشغيل الاستوديو
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
