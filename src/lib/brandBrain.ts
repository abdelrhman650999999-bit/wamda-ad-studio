// ============================================================================
// WAMDA AD STUDIO V54 — BRAND & CHANNEL BRAIN + MY PROJECTS AUTO-SAVE
// Persistent localStorage store (ES5-Safe TypeScript, Zero Dependencies)
// ============================================================================

export interface BrandBrainProfile {
  channelName: string;
  handle: string;
  niche: string;
  dialect: string;
  tone: string;
  audience: string;
}

export interface SavedEpisodeProject {
  id: string;
  createdAt: string;
  idea: string;
  format: "reels" | "youtube";
  hook: string;
  script: string;
  titles: string[];
  description: string;
  timestamps: string[];
  hashtags: string[];
  thumbnailUrl?: string;
}

const BRAIN_KEY = "wamda_v54_brand_brain";
const PROJECTS_KEY = "wamda_v54_saved_projects";
const PENDING_SCRIPT_KEY = "wamda_v54_pending_script";

export const DEFAULT_BRAND_BRAIN: BrandBrainProfile = {
  channelName: "ومضة وعي",
  handle: "@WamdaWai",
  niche: "تطوير الذات وإدارة الوقت والوعي",
  dialect: "عامية مصرية قريبة وواضحة",
  tone: "مشوّق وعملي بدون إطالة",
  audience: "الشباب والطلاب والطموحين في الوطن العربي",
};

export function loadBrandBrain(): BrandBrainProfile {
  if (typeof window === "undefined") return DEFAULT_BRAND_BRAIN;
  try {
    const raw = window.localStorage.getItem(BRAIN_KEY);
    if (!raw) return DEFAULT_BRAND_BRAIN;
    const parsed = JSON.parse(raw);
    return {
      channelName: String(parsed.channelName || DEFAULT_BRAND_BRAIN.channelName),
      handle: String(parsed.handle || DEFAULT_BRAND_BRAIN.handle),
      niche: String(parsed.niche || DEFAULT_BRAND_BRAIN.niche),
      dialect: String(parsed.dialect || DEFAULT_BRAND_BRAIN.dialect),
      tone: String(parsed.tone || DEFAULT_BRAND_BRAIN.tone),
      audience: String(parsed.audience || DEFAULT_BRAND_BRAIN.audience),
    };
  } catch {
    return DEFAULT_BRAND_BRAIN;
  }
}

export function saveBrandBrain(profile: BrandBrainProfile): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(BRAIN_KEY, JSON.stringify(profile));
  } catch {
    // ignore storage quota errors
  }
}

export function loadSavedProjects(): SavedEpisodeProject[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(PROJECTS_KEY);
    if (!raw) return [];
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? arr.slice(0, 25) : [];
  } catch {
    return [];
  }
}

export function saveEpisodeProject(project: SavedEpisodeProject): SavedEpisodeProject[] {
  const existing = loadSavedProjects();
  const filtered: SavedEpisodeProject[] = [];
  for (let i = 0; i < existing.length; i++) {
    if (existing[i].id !== project.id) filtered.push(existing[i]);
  }
  const updated = [project].concat(filtered).slice(0, 20);
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(PROJECTS_KEY, JSON.stringify(updated));
    } catch {
      // If thumbnail dataUrl exceeds localStorage quota, save without thumbnail
      const slim = updated.map((p) => ({ ...p, thumbnailUrl: undefined }));
      try {
        window.localStorage.setItem(PROJECTS_KEY, JSON.stringify(slim));
      } catch {
        // ignore
      }
    }
  }
  return updated;
}

export function deleteSavedProject(id: string): SavedEpisodeProject[] {
  const existing = loadSavedProjects();
  const updated: SavedEpisodeProject[] = [];
  for (let i = 0; i < existing.length; i++) {
    if (existing[i].id !== id) updated.push(existing[i]);
  }
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(PROJECTS_KEY, JSON.stringify(updated));
    } catch {
      // ignore
    }
  }
  return updated;
}

export function setPendingStudioScript(script: string, handle?: string): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      PENDING_SCRIPT_KEY,
      JSON.stringify({ script, handle: handle || "", ts: Date.now() })
    );
  } catch {
    // ignore
  }
}

export function consumePendingStudioScript(): { script: string; handle: string } | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(PENDING_SCRIPT_KEY);
    if (!raw) return null;
    window.localStorage.removeItem(PENDING_SCRIPT_KEY);
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed.script === "string" && parsed.script.trim().length > 5) {
      return { script: parsed.script, handle: String(parsed.handle || "") };
    }
  } catch {
    // ignore
  }
  return null;
}
