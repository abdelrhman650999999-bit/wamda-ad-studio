// ============================================================================
// WAMDA 3.0 MULTI-BRAND KITS MANAGER (Phase 15)
// - Unlimited switchable brand profiles persisted in localStorage (auto-synced by Phase 14)
// ============================================================================

export interface WamdaBrandKit30 {
  id: string;
  name: string;
  offer: string;
  link: string;
  accent: string;
  isDefault?: boolean;
}

const STORAGE_KEY = "wamda_brand_kits_v3";
const ACTIVE_KEY = "wamda_active_brand_kit_v3";

const DEFAULT_KITS: WamdaBrandKit30[] = [
  {
    id: "kit_wamda_pro",
    name: "ومضة ستوديو PRO",
    offer: "خصم 50% على باقة PRO — اصنع إعلاناتك ومونتاجك بدون موسيقى",
    link: "https://wamda-ad-studio.vercel.app",
    accent: "#f59e0b",
    isDefault: true,
  },
  {
    id: "kit_english_app",
    name: "أكاديمية الاستماع الأمريكي",
    offer: "خصم 50% — اشتراك Pro بـ 100 بدلاً من 200",
    link: "https://com-americanlistening-pro.en.uptodown.com/android",
    accent: "#38bdf8",
    isDefault: true,
  },
];

export function loadBrandKits30(): WamdaBrandKit30[] {
  if (typeof window === "undefined") return DEFAULT_KITS;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_KITS;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) return parsed;
  } catch {}
  return DEFAULT_KITS;
}

export function saveBrandKits30(kits: WamdaBrandKit30[]) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(kits));
  } catch {}
}

export function loadActiveBrandKitId30(): string {
  if (typeof window === "undefined") return DEFAULT_KITS[0].id;
  try {
    return localStorage.getItem(ACTIVE_KEY) || DEFAULT_KITS[0].id;
  } catch {
    return DEFAULT_KITS[0].id;
  }
}

export function saveActiveBrandKitId30(id: string) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(ACTIVE_KEY, id);
  } catch {}
}
