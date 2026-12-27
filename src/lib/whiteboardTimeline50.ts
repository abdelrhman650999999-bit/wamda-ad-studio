// Whiteboard PRO 5.0 — Pack 8 (Phases 36–40)
// Pure Mobile Timeline Editor utilities: reorder, duplicate, global scrubber, proportional segments

import { DOODLES_50, WbScene50 } from "./whiteboardEngine50";

export interface TimelineSegment50 {
  index: number;
  id: string;
  title: string;
  startSec: number;
  endSec: number;
  durationSec: number;
  widthPct: number;
  emoji: string;
  hasChart: boolean;
}

export function getTotalDurationSec50(scenes: WbScene50[]): number {
  if (!scenes || scenes.length === 0) return 0;
  return scenes.reduce((sum, sc) => sum + Math.max(1.5, sc.durationSec || 4), 0);
}

export function formatClock50(totalSec: number): string {
  const clamped = Math.max(0, Math.round(totalSec));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function computeTimelineSegments50(scenes: WbScene50[]): TimelineSegment50[] {
  const total = Math.max(1, getTotalDurationSec50(scenes));
  const emojiMap = new Map<string, string>();
  for (const d of DOODLES_50) {
    emojiMap.set(d.id, d.emoji);
  }
  let cursor = 0;
  return scenes.map((sc, index) => {
    const dur = Math.max(1.5, sc.durationSec || 4);
    const startSec = cursor;
    const endSec = cursor + dur;
    cursor = endSec;
    return {
      index,
      id: sc.id,
      title: sc.title || `#${index + 1}`,
      startSec,
      endSec,
      durationSec: dur,
      widthPct: Math.max(10, (dur / total) * 100),
      emoji: emojiMap.get(sc.doodle) || "✍️",
      hasChart: Boolean(sc.chartMode && sc.chartMode !== "none"),
    };
  });
}

export function locateTimeOnTimeline50(
  scenes: WbScene50[],
  globalSec: number
): { sceneIdx: number; sceneProgress: number } {
  if (!scenes || scenes.length === 0) return { sceneIdx: 0, sceneProgress: 0 };
  const clamped = Math.max(0, globalSec);
  let cursor = 0;
  for (let i = 0; i < scenes.length; i++) {
    const dur = Math.max(1.5, scenes[i].durationSec || 4);
    if (clamped <= cursor + dur || i === scenes.length - 1) {
      const localP = Math.max(0, Math.min(1, (clamped - cursor) / dur));
      return { sceneIdx: i, sceneProgress: localP };
    }
    cursor += dur;
  }
  return { sceneIdx: scenes.length - 1, sceneProgress: 1 };
}

export function getGlobalTimeFromScene50(
  scenes: WbScene50[],
  sceneIdx: number,
  sceneProgress: number
): number {
  if (!scenes || scenes.length === 0) return 0;
  const safeI = Math.max(0, Math.min(sceneIdx, scenes.length - 1));
  let cursor = 0;
  for (let i = 0; i < safeI; i++) {
    cursor += Math.max(1.5, scenes[i].durationSec || 4);
  }
  const curDur = Math.max(1.5, scenes[safeI].durationSec || 4);
  return cursor + Math.max(0, Math.min(1, sceneProgress)) * curDur;
}

export function reorderScene50(
  scenes: WbScene50[],
  fromIdx: number,
  delta: -1 | 1
): { scenes: WbScene50[]; nextIdx: number } {
  const targetIdx = fromIdx + delta;
  if (targetIdx < 0 || targetIdx >= scenes.length) {
    return { scenes, nextIdx: fromIdx };
  }
  const copy = [...scenes];
  const [moved] = copy.splice(fromIdx, 1);
  copy.splice(targetIdx, 0, moved);
  return { scenes: copy, nextIdx: targetIdx };
}

export function duplicateScene50(
  scenes: WbScene50[],
  idx: number
): { scenes: WbScene50[]; nextIdx: number } {
  const src = scenes[idx];
  if (!src) return { scenes, nextIdx: idx };
  const clone: WbScene50 = {
    ...src,
    id: `sc_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
  };
  const copy = [...scenes];
  copy.splice(idx + 1, 0, clone);
  return { scenes: copy, nextIdx: idx + 1 };
}
