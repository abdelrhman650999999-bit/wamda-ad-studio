// V71: Lightweight Global Brand Kit Persistence (Channel Handle & Brand Name)
// 100% ES5-Safe TypeScript • Works offline via localStorage

export interface BrandKitV71 {
  channelHandle: string;
  brandName: string;
}

const STORAGE_KEY = "wamda_brand_kit_v71";

const DEFAULT_BRAND_KIT: BrandKitV71 = {
  channelHandle: "@WamdaWai",
  brandName: "ومضة وعي",
};

export function loadBrandKitV71(): BrandKitV71 {
  if (typeof window === "undefined") return DEFAULT_BRAND_KIT;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_BRAND_KIT;
    const parsed = JSON.parse(raw) as Partial<BrandKitV71>;
    return {
      channelHandle:
        typeof parsed.channelHandle === "string" && parsed.channelHandle.trim()
          ? parsed.channelHandle.trim()
          : DEFAULT_BRAND_KIT.channelHandle,
      brandName:
        typeof parsed.brandName === "string" && parsed.brandName.trim()
          ? parsed.brandName.trim()
          : DEFAULT_BRAND_KIT.brandName,
    };
  } catch {
    return DEFAULT_BRAND_KIT;
  }
}

export function saveBrandKitV71(kit: Partial<BrandKitV71>): BrandKitV71 {
  const current = loadBrandKitV71();
  const next: BrandKitV71 = {
    channelHandle:
      typeof kit.channelHandle === "string" && kit.channelHandle.trim()
        ? kit.channelHandle.trim()
        : current.channelHandle,
    brandName:
      typeof kit.brandName === "string" && kit.brandName.trim()
        ? kit.brandName.trim()
        : current.brandName,
  };
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
  }
  return next;
}
