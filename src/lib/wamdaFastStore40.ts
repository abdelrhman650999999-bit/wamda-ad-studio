// Wamda 4.0 Hyper-Scale — Phases 1 & 2: Fast Debounced Store & Lazy Preload Helpers

import { idbGet40, idbSet40 } from "./wamdaIndexedDb40";

export interface WamdaSessionSnapshot40 {
  productName: string;
  offer: string;
  productLink: string;
  tab: string;
  savedAt: number;
}

const SESSION_KEY = "wamda_last_session_v40";
const LS_FALLBACK_KEY = "wamda_last_session_ls_v40";

let saveTimer: ReturnType<typeof setTimeout> | null = null;

export function scheduleSessionSave40(snapshot: WamdaSessionSnapshot40, delayMs = 1500): void {
  if (typeof window === "undefined") return;
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    try {
      localStorage.setItem(LS_FALLBACK_KEY, JSON.stringify(snapshot));
    } catch {
      // ignore quota limits
    }
    void idbSet40(SESSION_KEY, snapshot);
  }, delayMs);
}

export async function loadSessionSnapshot40(): Promise<WamdaSessionSnapshot40 | null> {
  const idbRes = await idbGet40<WamdaSessionSnapshot40>(SESSION_KEY);
  if (idbRes?.value && idbRes.value.productName) {
    return idbRes.value;
  }
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(LS_FALLBACK_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as WamdaSessionSnapshot40;
    return parsed && parsed.productName ? parsed : null;
  } catch {
    return null;
  }
}

export function clearSessionSnapshot40(): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(LS_FALLBACK_KEY);
  } catch {
    // ignore
  }
}
