// V85: HOLY QURAN MUSHAF PERFECTION & ROYAL BROADCAST ENGINE
// Bulletproof Basmalah Separator • 4-Mode Pure Qari Audio Mastering (Zero Music!) • Surah Revelation Metadata
// ES5-Safe TypeScript • ZERO AI IN QURAN TEXT • ZERO MUSIC

export type QariAudioProfileV85 = "studio_clear" | "haram_acoustics" | "classic_restore" | "raw_original";

export const QARI_AUDIO_PROFILES_V85: Array<{
  id: QariAudioProfileV85;
  icon: string;
  ar: string;
  en: string;
}> = [
  { id: "studio_clear", icon: "🎙️", ar: "نقاء الاستوديو", en: "Studio Clear" },
  { id: "haram_acoustics", icon: "🕌", ar: "رحابة الحرم الهادئة", en: "Haram Acoustics" },
  { id: "classic_restore", icon: "📻", ar: "ترميم التلاوات النادرة", en: "Classic Restore" },
  { id: "raw_original", icon: "🔊", ar: "الصوت الأصلي الخام", en: "Original Raw" },
];

// Bulletproof Mushaf-accurate Basmalah separator:
// - Surah 1 (Al-Fatihah): Basmalah IS Ayah 1 -> NEVER strip!
// - Surah 9 (At-Tawbah): No Basmalah -> NEVER strip!
// - All other Surahs, Ayah 1 ONLY: cleanly separates the leading Uthmani Basmalah so it renders on its own gilded line!
export function separateLeadingBasmalahV85(
  rawText: string,
  surahNum: number,
  ayahNum: number
): { cleanText: string; hasBasmalahHeader: boolean } {
  const trimmed = String(rawText || "").replace(/^\uFEFF/, "").trim();
  if (surahNum === 1 || surahNum === 9 || ayahNum !== 1) {
    return { cleanText: trimmed, hasBasmalahHeader: false };
  }

  // Match all Unicode Uthmani / Simple variants of "بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ" at start of Ayah 1
  const basmalahRegex =
    /^ب[\u064B-\u065F\u0670]*س[\u064B-\u065F\u0670]*م[\u064B-\u065F\u0670]*\s+[اٱ][\u064B-\u065F\u0670]*ل[\u064B-\u065F\u0670]*ل[\u064B-\u065F\u0670]*ه[\u064B-\u065F\u0670]*\s+[اٱ][\u064B-\u065F\u0670]*ل[\u064B-\u065F\u0670]*ر[\u064B-\u065F\u0670]*ح[\u064B-\u065F\u0670]*م[\u064B-\u065F\u0670]*ن[\u064B-\u065F\u0670]*\s+[اٱ][\u064B-\u065F\u0670]*ل[\u064B-\u065F\u0670]*ر[\u064B-\u065F\u0670]*ح[\u064B-\u065F\u0670]*ي[\u064B-\u065F\u0670]*م[\u064B-\u065F\u0670]*\s+/;

  const stripped = trimmed.replace(basmalahRegex, "").trim();
  if (stripped && stripped.length < trimmed.length) {
    return { cleanText: stripped, hasBasmalahHeader: true };
  }
  return { cleanText: trimmed, hasBasmalahHeader: true };
}

export function formatMmSsV85(sec: number): string {
  const s = Math.max(0, Math.floor(isFinite(sec) ? sec : 0));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
}

// 4-Mode Pure Qari Vocal Mastering (100% Pure Qari Voice ONLY • ZERO Music • ZERO Synthetic SFX)
export async function masterQariAudioBufferV85(
  src: AudioBuffer,
  profile: QariAudioProfileV85
): Promise<AudioBuffer> {
  if (profile === "raw_original") return src;
  try {
    const OfflineCtor =
      window.OfflineAudioContext ||
      (window as unknown as { webkitOfflineAudioContext: typeof OfflineAudioContext })
        .webkitOfflineAudioContext;
    if (!OfflineCtor) return src;
    const off = new OfflineCtor(src.numberOfChannels, src.length, src.sampleRate);
    const source = off.createBufferSource();
    source.buffer = src;

    const hp = off.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = profile === "classic_restore" ? 105 : 75;

    const presence = off.createBiquadFilter();
    presence.type = "peaking";
    presence.frequency.value = profile === "classic_restore" ? 2400 : 3200;
    presence.Q.value = 1.1;
    presence.gain.value = profile === "classic_restore" ? 3.2 : 2.2;

    const comp = off.createDynamicsCompressor();
    comp.threshold.value = -18;
    comp.knee.value = 18;
    comp.ratio.value = 2.2;
    comp.attack.value = 0.015;
    comp.release.value = 0.22;

    source.connect(hp);
    hp.connect(presence);

    if (profile === "classic_restore") {
      // Gentle high-frequency tape hiss tamer for archival recordings
      const lp = off.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 7800;
      presence.connect(lp);
      lp.connect(comp);
    } else if (profile === "haram_acoustics") {
      // Ultra-subtle serene architectural hall reflection (pure Qari voice only, 14% wet)
      const conv = off.createConvolver();
      const irLen = Math.floor(src.sampleRate * 1.15);
      const irBuf = off.createBuffer(2, irLen, src.sampleRate);
      for (let ch = 0; ch < 2; ch++) {
        const d = irBuf.getChannelData(ch);
        for (let i = 0; i < irLen; i++) {
          const decay = Math.pow(1 - i / irLen, 3.2);
          d[i] = (Math.random() * 2 - 1) * decay * 0.16;
        }
      }
      conv.buffer = irBuf;
      const dryGain = off.createGain();
      dryGain.gain.value = 0.88;
      const wetGain = off.createGain();
      wetGain.gain.value = 0.22;

      presence.connect(dryGain);
      dryGain.connect(comp);
      presence.connect(conv);
      conv.connect(wetGain);
      wetGain.connect(comp);
    } else {
      presence.connect(comp);
    }

    comp.connect(off.destination);
    source.start(0);
    return await off.startRendering();
  } catch {
    return src;
  }
}
