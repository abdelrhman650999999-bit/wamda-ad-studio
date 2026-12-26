// V91 Channel DNA Profile + Viral Referral State (Zero Music, Mobile-First, SSR-Safe)

export type ChannelDnaV91 = {
  channelName: string;
  channelHandle: string;
  accentColor: string;
  captionFont: "Cairo" | "Amiri" | "Tajawal";
  voiceTone: "daheeh" | "documentary" | "islamic" | "commercial";
  outroLine: string;
  logoDataUrl: string;
};

export type ReferralStateV91 = {
  myCode: string;
  referralsCount: number;
  trialUntilMs: number;
  referredBy: string;
};

const DNA_KEY = "wamda_channel_dna_v91";
const REF_KEY = "wamda_referral_v91";
const DEVICE_KEY = "wamda_device_id_v91";

export const DEFAULT_DNA_V91: ChannelDnaV91 = {
  channelName: "ومضة وعي",
  channelHandle: "@WamdaWai",
  accentColor: "#facc15",
  captionFont: "Cairo",
  voiceTone: "daheeh",
  outroLine: "لو الفيديو فرق معاك، ابعته لحد محتاجه النهاردة.",
  logoDataUrl: "",
};

export function loadChannelDnaV91(): ChannelDnaV91 {
  if (typeof window === "undefined") return { ...DEFAULT_DNA_V91 };
  try {
    const raw = localStorage.getItem(DNA_KEY);
    if (!raw) return { ...DEFAULT_DNA_V91 };
    return { ...DEFAULT_DNA_V91, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULT_DNA_V91 };
  }
}

export function saveChannelDnaV91(patch: Partial<ChannelDnaV91>): ChannelDnaV91 {
  const next = { ...loadChannelDnaV91(), ...patch };
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(DNA_KEY, JSON.stringify(next));
    } catch {
      // ignore quota
    }
  }
  return next;
}

export function getOrCreateDeviceIdV91(): string {
  if (typeof window === "undefined") return "WMD-WEB";
  try {
    let id = localStorage.getItem(DEVICE_KEY);
    if (!id) {
      id = "WMD-" + Math.random().toString(36).slice(2, 8).toUpperCase();
      localStorage.setItem(DEVICE_KEY, id);
    }
    return id;
  } catch {
    return "WMD-WEB";
  }
}

export function loadReferralStateV91(): ReferralStateV91 {
  const fallback: ReferralStateV91 = {
    myCode: "REF-" + getOrCreateDeviceIdV91().replace("WMD-", ""),
    referralsCount: 0,
    trialUntilMs: 0,
    referredBy: "",
  };
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(REF_KEY);
    const state: ReferralStateV91 = raw ? { ...fallback, ...JSON.parse(raw) } : fallback;
    // Detect incoming ?ref=CODE in URL once
    const params = new URLSearchParams(window.location.search);
    const incoming = (params.get("ref") || "").trim().toUpperCase();
    if (incoming && incoming !== state.myCode && !state.referredBy) {
      state.referredBy = incoming;
      localStorage.setItem(REF_KEY, JSON.stringify(state));
    }
    return state;
  } catch {
    return fallback;
  }
}

export function recordReferralShareV91(): ReferralStateV91 {
  const state = loadReferralStateV91();
  const nextCount = Math.min(3, state.referralsCount + 1);
  const trialUntilMs =
    nextCount >= 3 ? Math.max(state.trialUntilMs, Date.now() + 48 * 3600 * 1000) : state.trialUntilMs;
  const next: ReferralStateV91 = { ...state, referralsCount: nextCount, trialUntilMs };
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(REF_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  }
  return next;
}
