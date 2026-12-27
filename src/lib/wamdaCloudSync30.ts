// ============================================================================
// WAMDA 3.0 CLOUD SYNC & WORKSPACE BACKUP ENGINE (Phase 14)
// - Zero-cost instant full-workspace export/import (.wamda.json)
// - Captures all wamda_* localStorage data (campaigns, episodes, brand kits, settings)
// - Ready for optional Supabase REST sync when NEXT_PUBLIC_SUPABASE_URL is set
// ============================================================================

export interface WamdaWorkspaceBackupV3 {
  schema: "wamda-workspace-v3";
  exportedAt: string;
  itemCount: number;
  data: Record<string, string>;
}

export function getWorkspaceStats30() {
  if (typeof window === "undefined") {
    return { keysCount: 0, approxKb: 0, hasSupabase: false };
  }
  let keysCount = 0;
  let totalChars = 0;
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (!k) continue;
      if (k.startsWith("wamda") || k.includes("brand") || k.includes("vault")) {
        keysCount++;
        totalChars += (localStorage.getItem(k) || "").length;
      }
    }
  } catch {}
  const hasSupabase = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
  return {
    keysCount,
    approxKb: Math.max(1, Math.round((totalChars * 2) / 1024)),
    hasSupabase,
  };
}

export function buildWorkspaceBackup30(): WamdaWorkspaceBackupV3 {
  const data: Record<string, string> = {};
  if (typeof window !== "undefined") {
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (!k) continue;
        if (k.startsWith("wamda") || k.includes("brand") || k.includes("vault")) {
          const val = localStorage.getItem(k);
          if (val !== null) data[k] = val;
        }
      }
    } catch {}
  }
  return {
    schema: "wamda-workspace-v3",
    exportedAt: new Date().toISOString(),
    itemCount: Object.keys(data).length,
    data,
  };
}

export function downloadWorkspaceBackup30(): number {
  const backup = buildWorkspaceBackup30();
  if (typeof document === "undefined") return 0;
  const blob = new Blob([JSON.stringify(backup, null, 2)], {
    type: "application/json;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `wamda-backup-${new Date().toISOString().slice(0, 10)}.wamda.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
  return backup.itemCount;
}

export function restoreWorkspaceBackup30(rawJson: string): {
  ok: boolean;
  restoredCount: number;
  error?: string;
} {
  try {
    const parsed = JSON.parse(rawJson) as Partial<WamdaWorkspaceBackupV3>;
    if (
      parsed?.schema !== "wamda-workspace-v3" ||
      !parsed.data ||
      typeof parsed.data !== "object"
    ) {
      return { ok: false, restoredCount: 0, error: "INVALID_SCHEMA" };
    }
    let count = 0;
    const entries = Object.entries(parsed.data);
    for (let i = 0; i < entries.length; i++) {
      const [k, v] = entries[i];
      if (typeof k === "string" && typeof v === "string") {
        localStorage.setItem(k, v);
        count++;
      }
    }
    return { ok: true, restoredCount: count };
  } catch {
    return { ok: false, restoredCount: 0, error: "PARSE_ERROR" };
  }
}
