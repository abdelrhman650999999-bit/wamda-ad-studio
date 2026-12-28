// Whiteboard REAL-HAND 9.0 — Pure Human Voice Audio Engine
// 100% ZERO synthetic pen noise & ZERO background music (pure human voiceover only!)

export function estimateSceneDurationSec50(title: string, subtitle: string): number {
  const words = `${title} ${subtitle}`.trim().split(/\s+/).filter(Boolean).length;
  // ~2.1 words/sec (~126 WPM calm broadcast Arabic/English pace), clamped 2.5s..14s
  const est = Math.max(2.5, Math.min(14, Number((words / 2.1 + 1.1).toFixed(1))));
  return Math.round(est);
}

export function getAudioDurationFromUrl50(url: string): Promise<number> {
  return new Promise((resolve) => {
    const a = new Audio();
    a.preload = "metadata";
    a.onloadedmetadata = () => {
      const d = Number.isFinite(a.duration) && a.duration > 0 ? a.duration : 0;
      resolve(d);
    };
    a.onerror = () => resolve(0);
    a.src = url;
  });
}

// Synthetic pen/whoosh SFX permanently disabled per user preference — pure human voice only!
export function playPenScratchTick50(_isChalk = false): void {
  // intentionally silent
}

export function playPaperWhoosh80(): void {
  // intentionally silent
}
