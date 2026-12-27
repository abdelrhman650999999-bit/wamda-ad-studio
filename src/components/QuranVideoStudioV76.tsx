"use client";
import QuranProCurator30 from "./QuranProCurator30";
import React, { useState, useEffect, useRef } from "react";
import {
  SURAH_LIST_V76,
  QURAN_QARIS_V76,
  QURAN_QUICK_PRESETS_V76,
  toArabicIndicDigitsV76,
} from "../lib/quranCatalogV76";
import {
  QURAN_BACKDROPS_V77,
  QURAN_TEXT_STYLES_V77,
  QuranBackdropIdV77,
  QuranTextStyleIdV77,
  renderQuranVerseStageV77,
} from "../lib/quranMotionEngineV77";
import { exportStandardMp4WithWebCodecs } from "../lib/standardMp4Encoder";
import {
  QURAN_VIRAL_TEMPLATES_V78,
  AUTO_MONTAGE_PACKS_V78,
  QURAN_VISUALIZER_STYLES_V78,
  computeAudioEnvelopeV78,
  type QuranAutoMontageModeV78,
  type QuranVisualizerStyleV78,
  type QuranViralTemplateV78,
} from "../lib/quranReelsPresetsV78";
import {
  QURAN_EXTRA_TEMPLATES_V79,
  loadFavoriteQariIdsV79,
  toggleFavoriteQariIdV79,
  buildQuranPublishCaptionV79,
  type QuranFrameStyleV79,
  type QuranTextPosV79,
} from "../lib/quranProToolsV79";
import {
  QURAN_COLOR_GRADES_V80,
  QURAN_TOPIC_CHIPS_V80,
  QURAN_WEEKLY_PLAN_V80,
  enhanceQariVoiceBufferV80,
  type QuranColorGradeV80,
  type QuranQualityV80,
  type QuranWeeklyDayV80,
} from "../lib/quranSupremeV80";
import {
  QURAN_30_JUZ_V81,
  QURANIC_DUAS_V81,
  QURAN_TRANSLATIONS_V81,
  saveChannelQuranStyleV81,
  loadChannelQuranStyleV81,
  type QuranTransEditionV81,
} from "../lib/quranGalaxyV81";
import {
  QURAN_RUQYAH_SETS_V82,
  buildQuranSrtFileV82,
} from "../lib/quranCosmosV82";
import {
  QURAN_CAMERA_MOTIONS_V83,
  QURAN_DAILY_INSPIRATIONS_V83,
  formatVerifiedVersesForCopyV83,
  type QuranCameraMotionV83,
} from "../lib/quranInfinityV83";
import {
  QURAN_OVERLAY_EFFECTS_V84,
  QURAN_TRANSITIONS_V84,
  QURAN_ACCENT_PALETTES_V84,
  loadRecentQuranProjectsV84,
  saveRecentQuranProjectV84,
  type QuranOverlayEffectV84,
  type QuranTextTransitionV84,
  type QuranAccentOverrideV84,
  type QuranProjectRecordV84,
} from "../lib/quranCrownV84";
import {
  QARI_AUDIO_PROFILES_V85,
  masterQariAudioBufferV85,
  formatMmSsV85,
  type QariAudioProfileV85,
} from "../lib/quranPerfectionV85";

type Props = {
  isEn: boolean;
  channelHandle?: string;
};

interface VerifiedVerseV77 {
  numberInSurah: number;
  globalNumber: number;
  textUthmani: string;
  audioUrl: string;
  tafsirMuyassar: string;
  translationEn: string;
  isBasmalah?: boolean;
}

interface Mp3QuranReciterV77 {
  id: number;
  name: string;
  moshafName: string;
  server: string;
  surahTotal: number;
  surahList: string;
}

type StudioModeKey = "top100" | "ayah_sync";
type AspectKey = "9:16" | "16:9" | "1:1";
type SubModeKey = "none" | "tafsir" | "english" | "both";

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function getDimensions(aspect: AspectKey, quality: QuranQualityV80 = "720p"): { W: number; H: number } {
  if (quality === "1080p") {
    if (aspect === "16:9") return { W: 1920, H: 1080 };
    if (aspect === "1:1") return { W: 1080, H: 1080 };
    return { W: 1080, H: 1920 };
  }
  if (aspect === "16:9") return { W: 1280, H: 720 };
  if (aspect === "1:1") return { W: 1080, H: 1080 };
  return { W: 720, H: 1280 };
}

function reciterHasSurah(rec: Mp3QuranReciterV77 | null, surahNum: number): boolean {
  if (!rec) return false;
  if (!rec.surahList) return true;
  const parts = rec.surahList.split(",");
  const target = String(surahNum);
  for (let i = 0; i < parts.length; i++) {
    if (parts[i].trim() === target) return true;
  }
  return false;
}

function buildSurahMp3Url(rec: Mp3QuranReciterV77, surahNum: number): string {
  const padded = String(surahNum).padStart(3, "0");
  const base = rec.server.endsWith("/") ? rec.server : rec.server + "/";
  return `${base}${padded}.mp3`;
}

// Slice an AudioBuffer cleanly between startSec and endSec (ES5-safe)
function sliceAudioBufferV77(
  ctx: AudioContext,
  src: AudioBuffer,
  startSec: number,
  endSec: number
): AudioBuffer {
  const sr = src.sampleRate;
  const s0 = Math.max(0, Math.min(src.length - 1, Math.floor(startSec * sr)));
  const s1 = Math.max(s0 + Math.floor(sr * 1.5), Math.min(src.length, Math.floor(endSec * sr)));
  const len = Math.max(1, s1 - s0);
  const out = ctx.createBuffer(src.numberOfChannels, len, sr);
  for (let ch = 0; ch < src.numberOfChannels; ch++) {
    const srcData = src.getChannelData(ch);
    const dstData = out.getChannelData(ch);
    for (let i = 0; i < len; i++) {
      dstData[i] = srcData[s0 + i] || 0;
    }
  }
  return out;
}

const VIP_CHIPS = [
  "حسن صالح",
  "هزاع البلوشي",
  "السيد سعيد",
  "المنشاوي",
  "عبدالباسط",
  "الحصري",
  "إسلام صبحي",
  "رعد",
  "ياسر الدوسري",
  "ماهر المعيقلي",
];

export default function QuranVideoStudioV76({ isEn, channelHandle }: Props) {
  const [studioMode, setStudioMode] = useState<StudioModeKey>("top100");
  const [surahNum, setSurahNum] = useState(1);
  const [fromAyah, setFromAyah] = useState(1);
  const [toAyah, setToAyah] = useState(7);
  const [surahSearch, setSurahSearch] = useState("");

  // Top 100+ MP3Quran Qaris Directory
  const [topReciters, setTopReciters] = useState<Mp3QuranReciterV77[]>([]);
  const [loadingReciters, setLoadingReciters] = useState(false);
  const [qariSearch, setQariSearch] = useState("");
  const [selectedTopQariId, setSelectedTopQariId] = useState<number>(0);

  // Full Surah vs Custom Seconds Clip (for Top 100+ Qaris)
  const [clipMode, setClipMode] = useState<"full" | "trim">("full");
  const [clipStartSec, setClipStartSec] = useState(0);
  const [clipEndSec, setClipEndSec] = useState(45);

  // Ayah-by-Ayah Sync Reciter (AlQuran.cloud)
  const [ayahReciter, setAyahReciter] = useState("ar.alafasy");

  // V77 Animated Backdrops + 5 Distinguished Verse Styles + Custom Media
  const [backdropId, setBackdropId] = useState<QuranBackdropIdV77>("starry_night");
  const [textStyle, setTextStyle] = useState<QuranTextStyleIdV77>("golden_silk");
  const [aspect, setAspect] = useState<AspectKey>("9:16");
  const [subMode, setSubMode] = useState<SubModeKey>("tafsir");
  const [showHandle, setShowHandle] = useState(true);
  const [autoMontage, setAutoMontage] = useState<QuranAutoMontageModeV78>("off");
  const [visualizerStyle, setVisualizerStyle] = useState<QuranVisualizerStyleV78>("gold_bars");
  const [showIntroCard, setShowIntroCard] = useState(true);
  const [activeTemplateId, setActiveTemplateId] = useState("");
  const [fontScale, setFontScale] = useState(1.0);
  const [textPos, setTextPos] = useState<QuranTextPosV79>("center");
  const [frameStyle, setFrameStyle] = useState<QuranFrameStyleV79>("ornate");
  const [showOutroCard, setShowOutroCard] = useState(true);
  const [basmalahOffsetSec, setBasmalahOffsetSec] = useState(0);
  const [favQariIds, setFavQariIds] = useState<number[]>([]);
  const [captionCopied, setCaptionCopied] = useState(false);
  const [colorGrade, setColorGrade] = useState<QuranColorGradeV80>("natural");
  const [cinemaBars, setCinemaBars] = useState(false);
  const [exportQuality, setExportQuality] = useState<QuranQualityV80>("720p");
  const [studioVoiceEq, setStudioVoiceEq] = useState(true);
  const [quranSearchQuery, setQuranSearchQuery] = useState("");
  const [searchingQuran, setSearchingQuran] = useState(false);
  const [quranSearchResults, setQuranSearchResults] = useState<Array<{
    surahNumber: number;
    surahNameAr: string;
    numberInSurah: number;
    text: string;
  }>>([]);
  const [showWeeklyPlan, setShowWeeklyPlan] = useState(false);
  const [carouselBusy, setCarouselBusy] = useState(false);
  const [transEdition, setTransEdition] = useState<QuranTransEditionV81>("en.sahih");
  const [showJuzNav, setShowJuzNav] = useState(false);
  const [showDuasBar, setShowDuasBar] = useState(false);
  const [styleSavedToast, setStyleSavedToast] = useState(false);
  const [showRuqyahBar, setShowRuqyahBar] = useState(false);
  const [versesPerSlide, setVersesPerSlide] = useState<1 | 2>(1);
  const [customLogoImg, setCustomLogoImg] = useState<HTMLImageElement | null>(null);
  const [cameraMotion, setCameraMotion] = useState<QuranCameraMotionV83>("slow_zoom_in");
  const [showMushafReader, setShowMushafReader] = useState(false);
  const [ayahCopied, setAyahCopied] = useState(false);
  const [overlayEffect, setOverlayEffect] = useState<QuranOverlayEffectV84>("none");
  const [verseTransition, setVerseTransition] = useState<QuranTextTransitionV84>("rise_up");
  const [accentOverride, setAccentOverride] = useState<QuranAccentOverrideV84>("auto");
  const [compareQariBId, setCompareQariBId] = useState<number>(0);
  const [recentProjects, setRecentProjects] = useState<QuranProjectRecordV84[]>([]);
  const [showHistoryBar, setShowHistoryBar] = useState(false);
  const [audioProfile, setAudioProfile] = useState<QariAudioProfileV85>("studio_clear");
  const [exportFps, setExportFps] = useState<25 | 30>(25);
  const [spokenBasmalah, setSpokenBasmalah] = useState(true);
  const [previewAudioCur, setPreviewAudioCur] = useState(0);
  const [previewAudioDur, setPreviewAudioDur] = useState(0);
  const [customImg, setCustomImg] = useState<HTMLImageElement | null>(null);
  const [customVideo, setCustomVideo] = useState<HTMLVideoElement | null>(null);

  // Loaded Verified Verses
  const [surahNameAr, setSurahNameAr] = useState("سُورَةُ الفَاتِحَةِ");
  const [verses, setVerses] = useState<VerifiedVerseV77[]>([]);
  const [loadingVerses, setLoadingVerses] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  // Live Preview
  const [previewPlaying, setPreviewPlaying] = useState(false);
  const [previewIdx, setPreviewIdx] = useState(0);
  const previewAudioRef = useRef<HTMLAudioElement | null>(null);
  const previewTimeRef = useRef(0);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Export State
  const [exporting, setExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);
  const [exportStatus, setExportStatus] = useState("");
  const [exportedUrl, setExportedUrl] = useState("");
  const [exportedExt, setExportedExt] = useState("mp4");
  const abortRef = useRef(false);

  const activeSurahMeta = SURAH_LIST_V76[surahNum - 1] || SURAH_LIST_V76[0];
  const selectedTopQari = (() => {
    for (let i = 0; i < topReciters.length; i++) {
      if (topReciters[i].id === selectedTopQariId) return topReciters[i];
    }
    return topReciters[0] || null;
  })();

  const activeQariDisplayName = (() => {
    if (studioMode === "top100" && selectedTopQari) {
      return selectedTopQari.name;
    }
    for (let i = 0; i < QURAN_QARIS_V76.length; i++) {
      if (QURAN_QARIS_V76[i].id === ayahReciter) return QURAN_QARIS_V76[i].nameAr;
    }
    return "مشاري راشد العفاسي";
  })();

  const cleanHandle = (channelHandle || "@WamdaWai").trim();

  // Load Top 120+ Verified Arabic Qaris from MP3Quran.net v3 on mount
  useEffect(() => {
    let active = true;
    setLoadingReciters(true);
    fetch("/api/quran-studio?action=reciters")
      .then((r) => r.json())
      .then((data) => {
        if (!active) return;
        if (Array.isArray(data.reciters) && data.reciters.length > 0) {
          setTopReciters(data.reciters);
          setSelectedTopQariId(data.reciters[0].id);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoadingReciters(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const stopPreview = () => {
    setPreviewPlaying(false);
    if (previewAudioRef.current) {
      previewAudioRef.current.pause();
      previewAudioRef.current.currentTime = 0;
    }
  };

  // Fetch verified verbatim Uthmani verses (ZERO AI!)
  const fetchVerifiedVerses = async (
    modeOverride = studioMode,
    sNum = surahNum,
    fromA = fromAyah,
    toA = toAyah,
    qId = ayahReciter,
    transEd: QuranTransEditionV81 = transEdition
  ) => {
    stopPreview();
    setLoadingVerses(true);
    setErrorMsg("");
    setExportedUrl("");
    try {
      const res = await fetch("/api/quran-studio", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: modeOverride === "top100" ? "full_surah" : "ayah_clip",
          surah: sNum,
          fromAyah: fromA,
          toAyah: toA,
          reciter: qId,
          transEdition: transEd,
          spokenBasmalah,
        }),
      });
      const data = await res.json();
      if (!res.ok || !Array.isArray(data.verses) || data.verses.length === 0) {
        setErrorMsg(
          String(
            data.error ||
              (isEn
                ? "Could not load verified Quran verses. Please try again."
                : "تعذّر تحميل الآيات الموثّقة حالياً، حاول مرة أخرى.")
          )
        );
        return;
      }
      setSurahNameAr(String(data.surahNameAr || `سورة ${activeSurahMeta.nameAr}`));
      setVerses(data.verses);
      setPreviewIdx(0);
      previewTimeRef.current = 0;
    } catch {
      setErrorMsg(
        isEn
          ? "Network error while fetching verified Mushaf text."
          : "خطأ في الاتصال أثناء جلب النص العثماني الموثّق، تأكد من الإنترنت."
      );
    } finally {
      setLoadingVerses(false);
    }
  };

  // Initial load: Al-Fatihah (1-7)
  useEffect(() => {
    setFavQariIds(loadFavoriteQariIdsV79());
    setRecentProjects(loadRecentQuranProjectsV84());
    fetchVerifiedVerses("top100", 1, 1, 7, "ar.alafasy");
    return () => {
      if (previewAudioRef.current) {
        previewAudioRef.current.pause();
        previewAudioRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Upload Custom Background Video OR Photo
  const handleCustomBgUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    if (file.type.indexOf("video/") === 0) {
      const url = URL.createObjectURL(file);
      const vid = document.createElement("video");
      vid.src = url;
      vid.muted = true;
      vid.loop = true;
      vid.playsInline = true;
      vid.onloadeddata = () => {
        vid.play().catch(() => {});
        setCustomImg(null);
        setCustomVideo(vid);
      };
    } else {
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          if (customVideo) customVideo.pause();
          setCustomVideo(null);
          setCustomImg(img);
        };
        img.src = String(reader.result || "");
      };
      reader.readAsDataURL(file);
    }
  };

  // Play Preview Audio (Top 100+ Full Surah/Clip OR Ayah-by-Ayah)
  const playAyahAt = (idx: number, list: VerifiedVerseV77[]) => {
    if (idx >= list.length) {
      setPreviewPlaying(false);
      setPreviewIdx(0);
      return;
    }
    setPreviewIdx(idx);
    const v = list[idx];
    if (!v.audioUrl) {
      setPreviewPlaying(false);
      return;
    }
    const proxied = "/api/quran-studio?audioUrl=" + encodeURIComponent(v.audioUrl);
    if (previewAudioRef.current) previewAudioRef.current.pause();
    const audio = new Audio(proxied);
    previewAudioRef.current = audio;
    audio.onended = () => playAyahAt(idx + 1, list);
    audio.onerror = () => setPreviewPlaying(false);
    audio.play().catch(() => setPreviewPlaying(false));
  };

  const togglePreview = () => {
    if (verses.length === 0) return;
    if (previewPlaying) {
      stopPreview();
      return;
    }

    if (studioMode === "top100") {
      if (!selectedTopQari) {
        setErrorMsg(isEn ? "Please wait for reciters to load." : "انتظر ثانية لحين تحميل قائمة القراء.");
        return;
      }
      if (!reciterHasSurah(selectedTopQari, surahNum)) {
        setErrorMsg(
          isEn
            ? "This Surah is not in this Qari's recording archive. Pick an available Surah or another Qari."
            : `سورة ${activeSurahMeta.nameAr} غير متوفرة في تسجيلات الشيخ ${selectedTopQari.name}، اختر سورة أخرى من المتاحة له أو اختر قارئاً آخر.`
        );
        return;
      }
      setErrorMsg("");
      const mp3Url = buildSurahMp3Url(selectedTopQari, surahNum);
      const proxied = "/api/quran-studio?audioUrl=" + encodeURIComponent(mp3Url);
      if (previewAudioRef.current) previewAudioRef.current.pause();
      const audio = new Audio(proxied);
      previewAudioRef.current = audio;
      audio.onloadedmetadata = () => {
        setPreviewAudioDur(isFinite(audio.duration) ? audio.duration : 0);
        if (clipMode === "trim" && clipStartSec > 0 && clipStartSec < audio.duration) {
          audio.currentTime = clipStartSec;
        }
      };
      audio.ontimeupdate = () => {
        setPreviewAudioCur(audio.currentTime || 0);
        if (clipMode === "trim" && audio.currentTime >= clipEndSec) {
          stopPreview();
        }
      };
      audio.onended = () => setPreviewPlaying(false);
      audio.onerror = () => {
        setPreviewPlaying(false);
        setErrorMsg(
          isEn
            ? "Could not stream this Surah from this Qari right now. Try another Qari."
            : "تعذّر تشغيل هذه السورة بصوت هذا القارئ حالياً، جرب قارئاً آخر."
        );
      };
      setPreviewPlaying(true);
      audio.play().catch(() => setPreviewPlaying(false));
    } else {
      setPreviewPlaying(true);
      playAyahAt(previewIdx < verses.length ? previewIdx : 0, verses);
    }
  };

  // Weighted ayah duration calculator for smooth Full-Surah verse progression
  const computeWeightedDurations = (list: VerifiedVerseV77[], totalSec: number): number[] => {
    const weights: number[] = [];
    let sumW = 0;
    for (let i = 0; i < list.length; i++) {
      const w = Math.max(3, list[i].textUthmani.split(/\s+/).length);
      weights.push(w);
      sumW += w;
    }
    const durs: number[] = [];
    for (let i = 0; i < weights.length; i++) {
      durs.push((weights[i] / Math.max(1, sumW)) * totalSec);
    }
    return durs;
  };

  // Live 30fps Animated Preview Loop
  useEffect(() => {
    let rafId = 0;
    let lastTs = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - lastTs) / 1000);
      lastTs = now;
      previewTimeRef.current += dt;

      const cv = canvasRef.current;
      if (cv) {
        const { W, H } = getDimensions(aspect);
        if (cv.width !== W || cv.height !== H) {
          cv.width = W;
          cv.height = H;
        }
        const ctx = cv.getContext("2d");
        if (ctx) {
          const audioEl = previewAudioRef.current;
          let activeIdx = previewIdx;
          let localT = 1.6;
          let vDur = 8;
          let totalP = 0;

          if (studioMode === "top100" && previewPlaying && audioEl && audioEl.duration && isFinite(audioEl.duration)) {
            const startS = clipMode === "trim" ? clipStartSec : 0;
            const endS = clipMode === "trim" ? Math.min(audioEl.duration, clipEndSec) : audioEl.duration;
            const span = Math.max(2, endS - startS);
            const relT = Math.max(0, audioEl.currentTime - startS);
            totalP = clamp01(relT / span);
            const durs = computeWeightedDurations(verses, span);
            let acc = 0;
            for (let i = 0; i < durs.length; i++) {
              if (relT < acc + durs[i] || i === durs.length - 1) {
                activeIdx = i;
                localT = Math.max(0, relT - acc);
                vDur = durs[i];
                break;
              }
              acc += durs[i];
            }
          } else if (studioMode === "ayah_sync" && previewPlaying && audioEl && audioEl.duration && isFinite(audioEl.duration)) {
            localT = audioEl.currentTime;
            vDur = audioEl.duration;
            totalP = verses.length > 0 ? (previewIdx + clamp01(localT / Math.max(1, vDur))) / verses.length : 0;
          } else {
            // Serene idle animation previewing the chosen calligraphy style!
            vDur = 7;
            localT = previewTimeRef.current % vDur;
            totalP = verses.length > 0 ? (previewIdx + localT / vDur) / verses.length : 0;
          }

          const curRaw = verses[activeIdx] || verses[0] || null;
          const isBasmCur = Boolean(curRaw && (curRaw.isBasmalah || curRaw.numberInSurah === 0));
          const baseIdx = !isBasmCur && versesPerSlide === 2 ? Math.floor(activeIdx / 2) * 2 : activeIdx;
          const curVerse = isBasmCur ? curRaw : verses[baseIdx] || verses[0] || null;
          const nextCand = !isBasmCur && versesPerSlide === 2 ? verses[baseIdx + 1] || null : null;
          const nextVerse = nextCand && !nextCand.isBasmalah && nextCand.numberInSurah !== 0 ? nextCand : null;
          const combinedUthmani = curVerse
            ? nextVerse
              ? `${curVerse.textUthmani} ﴿${toArabicIndicDigitsV76(curVerse.numberInSurah)}﴾  ${nextVerse.textUthmani}`
              : curVerse.textUthmani
            : "";
          const displayVerseNum = nextVerse ? nextVerse.numberInSurah : curVerse ? curVerse.numberInSurah : 1;
          const subStr =
            !curVerse
              ? ""
              : subMode === "tafsir" || subMode === "both"
              ? curVerse.tafsirMuyassar
              : subMode === "english"
              ? curVerse.translationEn
              : "";
          const subSecondStr =
            curVerse && subMode === "both" ? curVerse.translationEn : "";

          renderQuranVerseStageV77({
            ctx,
            W,
            H,
            globalSec: previewTimeRef.current,
            backdropId,
            textStyle,
            surahNameAr,
            qariNameAr: activeQariDisplayName,
            channelHandle: cleanHandle,
            showHandle,
            verseNumber: displayVerseNum,
            verseTextUthmani: combinedUthmani,
            subText: subStr,
            subTextSecond: subSecondStr,
            subIsRtl: subMode === "tafsir" || subMode === "both",
            localT,
            verseDur: vDur,
            totalProgress: totalP,
            customImg,
            customVideo,
            autoMontage,
            visualizerStyle,
            voiceLevel: previewPlaying ? 0.55 + 0.35 * Math.abs(Math.sin(previewTimeRef.current * 4.4)) : 0.25 + 0.18 * Math.abs(Math.sin(previewTimeRef.current * 2.1)),
            surahNumber: surahNum,
            introOverlayProgress: 0,
            outroOverlayProgress: 0,
            fontScale,
            textPos,
            frameStyle,
            colorGrade,
            cinemaBars,
            customLogoImg,
            cameraMotion,
            overlayEffect,
            verseTransition,
            accentOverride,
            hideBasmalahHeader: Boolean(verses[0] && (verses[0].isBasmalah || verses[0].numberInSurah === 0)),
          });
        }
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  });

  // 1-Tap HD Standard MP4 Export (100% Synced Real Qari Audio • ZERO Music • ZERO SFX!)
  const exportQuranVideo = async () => {
    if (verses.length === 0 || exporting) return;
    stopPreview();
    abortRef.current = false;
    setExporting(true);
    setExportProgress(2);
    setExportedUrl("");
    setErrorMsg("");

    let audioCtx: AudioContext | null = null;
    try {
      const AudioCtxCtor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      audioCtx = new AudioCtxCtor();
      if (audioCtx.state === "suspended") await audioCtx.resume();

      const voiceClips: Array<{ buf: AudioBuffer; startSec: number }> = [];
      let verseDurs: number[] = [];
      let totalDur = 10;

      if (studioMode === "top100") {
        if (!selectedTopQari || !reciterHasSurah(selectedTopQari, surahNum)) {
          throw new Error("SURAH_UNAVAILABLE");
        }
        setExportStatus(
          isEn
            ? `🎙️ Loading recitation by ${selectedTopQari.name}...`
            : `🎙️ جاري تحميل تلاوة الشيخ ${selectedTopQari.name}...`
        );
        setExportProgress(12);
        const mp3Url = buildSurahMp3Url(selectedTopQari, surahNum);
        const resp = await fetch("/api/quran-studio?audioUrl=" + encodeURIComponent(mp3Url));
        if (!resp.ok) throw new Error("Audio fetch failed");
        const arrBuf = await resp.arrayBuffer();
        setExportProgress(28);
        const fullDecoded = await audioCtx.decodeAudioData(arrBuf.slice(0));

        // Cap single mobile export to 180s max for rock-solid RAM safety
        const startS = clipMode === "trim" ? Math.max(0, clipStartSec) : 0;
        const maxEnd = Math.min(fullDecoded.duration, startS + 180);
        const endS = clipMode === "trim" ? Math.min(maxEnd, Math.max(startS + 3, clipEndSec)) : maxEnd;
        const finalBuf = sliceAudioBufferV77(audioCtx, fullDecoded, startS, endS);

        voiceClips.push({ buf: finalBuf, startSec: 0.08 });
        totalDur = Math.max(3, finalBuf.duration + 0.25);
        verseDurs = computeWeightedDurations(verses, finalBuf.duration);
      } else {
        let cursor = 0;
        for (let i = 0; i < verses.length; i++) {
          if (abortRef.current) throw new Error("ABORTED");
          const v = verses[i];
          setExportStatus(
            isEn
              ? `🎙️ Loading authentic ayah ${i + 1}/${verses.length}...`
              : `🎙️ جاري تحميل التلاوة الموثّقة للآية ${i + 1} من ${verses.length}...`
          );
          setExportProgress(Math.round(5 + (i / verses.length) * 32));
          const resp = await fetch("/api/quran-studio?audioUrl=" + encodeURIComponent(v.audioUrl));
          if (!resp.ok) throw new Error("Audio fetch failed");
          const arrBuf = await resp.arrayBuffer();
          const decoded = await audioCtx.decodeAudioData(arrBuf.slice(0));
          const dur = Math.max(2.0, Number((decoded.duration + 0.35).toFixed(2)));
          voiceClips.push({ buf: decoded, startSec: cursor + 0.08 });
          verseDurs.push(dur);
          cursor += dur;
        }
        totalDur = Math.max(2.5, cursor + 0.3);
      }

      if (audioProfile !== "raw_original" && voiceClips.length > 0) {
        setExportStatus(
          isEn
            ? "🎙️ Mastering pure Qari acoustics (Zero Music)..."
            : "🎙️ جاري معالجة نقاء ورحابة صوت القارئ (بدون أي موسيقى)..."
        );
        for (let vi = 0; vi < voiceClips.length; vi++) {
          voiceClips[vi].buf = await masterQariAudioBufferV85(voiceClips[vi].buf, audioProfile);
        }
      }

      const { W, H } = getDimensions(aspect, exportQuality);
      const outCv = document.createElement("canvas");
      outCv.width = W;
      outCv.height = H;
      const outCtx = outCv.getContext("2d");
      if (!outCtx) throw new Error("Canvas context failed");

      // V79: Optional 2.2s Intro Card + 2.0s Outro Card + Basmalah Delay + Real Qari Voice RMS Envelope
      const introDur = showIntroCard ? 2.2 : 0;
      const outroDur = showOutroCard ? 2.0 : 0;
      if (introDur > 0) {
        for (let ci = 0; ci < voiceClips.length; ci++) {
          voiceClips[ci].startSec += introDur;
        }
        totalDur += introDur;
      }
      const recitationEndSec = totalDur;
      totalDur += outroDur;
      const voiceEnvelope = computeAudioEnvelopeV78(voiceClips, totalDur, 25);
      const bDelay = studioMode === "top100" ? basmalahOffsetSec : 0;

      const renderAtTime = (t: number) => {
        const isIntro = introDur > 0 && t < introDur;
        const isOutro = outroDur > 0 && t >= recitationEndSec;
        const verseTime = Math.max(0, t - introDur - bDelay);
        let acc = 0;
        let activeIdx = verses.length - 1;
        let localT = 0;
        for (let i = 0; i < verseDurs.length; i++) {
          if (verseTime < acc + verseDurs[i] || i === verseDurs.length - 1) {
            activeIdx = i;
            localT = Math.max(0, verseTime - acc);
            break;
          }
          acc += verseDurs[i];
        }
        const curRawE = verses[activeIdx] || verses[0];
        const isBasmCurE = Boolean(curRawE && (curRawE.isBasmalah || curRawE.numberInSurah === 0));
        const baseIdxE = !isBasmCurE && versesPerSlide === 2 ? Math.floor(activeIdx / 2) * 2 : activeIdx;
        const curV = isBasmCurE ? curRawE : verses[baseIdxE] || verses[0];
        const nextCandE = !isBasmCurE && versesPerSlide === 2 ? verses[baseIdxE + 1] || null : null;
        const nextVE = nextCandE && !nextCandE.isBasmalah && nextCandE.numberInSurah !== 0 ? nextCandE : null;
        const combinedExpUthmani = nextVE
          ? `${curV.textUthmani} ﴿${toArabicIndicDigitsV76(curV.numberInSurah)}﴾  ${nextVE.textUthmani}`
          : curV.textUthmani;
        const displayExpNum = nextVE ? nextVE.numberInSurah : curV.numberInSurah;
        const subStr =
          subMode === "tafsir" || subMode === "both"
            ? curV.tafsirMuyassar
            : subMode === "english"
            ? curV.translationEn
            : "";
        const subSecondStr = subMode === "both" ? curV.translationEn : "";
        const envIdx = Math.min(voiceEnvelope.length - 1, Math.max(0, Math.floor(t * 25)));
        const realVoiceLvl = voiceEnvelope[envIdx] || 0;

        renderQuranVerseStageV77({
          ctx: outCtx,
          W,
          H,
          globalSec: t,
          backdropId,
          textStyle,
          surahNameAr,
          qariNameAr: activeQariDisplayName,
          channelHandle: cleanHandle,
          showHandle,
          verseNumber: displayExpNum,
          verseTextUthmani: combinedExpUthmani,
          subText: subStr,
          subTextSecond: subSecondStr,
          subIsRtl: subMode === "tafsir" || subMode === "both",
          localT,
          verseDur: verseDurs[activeIdx] || 5,
          totalProgress: clamp01(t / totalDur),
          customImg,
          customVideo,
          autoMontage,
          visualizerStyle,
          voiceLevel: realVoiceLvl,
          surahNumber: surahNum,
          introOverlayProgress: isIntro ? clamp01(t / introDur) : 0,
          outroOverlayProgress: isOutro ? clamp01((t - recitationEndSec) / Math.max(0.1, outroDur)) : 0,
          fontScale,
          textPos,
          frameStyle,
          colorGrade,
          cinemaBars,
          customLogoImg,
          cameraMotion,
          overlayEffect,
          verseTransition,
          accentOverride,
          hideBasmalahHeader: Boolean(verses[0] && (verses[0].isBasmalah || verses[0].numberInSurah === 0)),
        });
      };

      renderAtTime(0);
      setExportStatus(
        isEn
          ? "🎬 Rendering Luxury Animated Quran MP4 (Zero Music)..."
          : "🎬 جاري تصدير فيديو القرآن بالخلفية المتحركة بجودة عالية MP4 (بدون موسيقى)..."
      );

      const fastMp4 = await exportStandardMp4WithWebCodecs({
        canvas: outCv,
        width: W,
        height: H,
        fps: exportFps,
        totalDurSec: totalDur,
        renderFrame: renderAtTime,
        voiceClips,
        sfxOffsets: [],
        sfxEnabled: false,
        onProgress: (p) => setExportProgress(Math.round(38 + p * 0.62)),
        shouldAbort: () => abortRef.current,
      });

      if (fastMp4 && fastMp4.blob) {
        setExportedUrl(URL.createObjectURL(fastMp4.blob));
        setExportedExt("mp4");
        setExportProgress(100);
        setRecentProjects(
          saveRecentQuranProjectV84({
            id: `${surahNum}-${fromAyah}-${toAyah}-${Date.now()}`,
            ts: Date.now(),
            surah: surahNum,
            surahNameAr,
            fromAyah,
            toAyah,
            qariNameAr: activeQariDisplayName,
            backdropId,
            textStyle,
            colorGrade,
          })
        );
        setExportStatus(
          isEn
            ? "✅ Luxury HD Quran MP4 ready to share!"
            : "✅ فيديو القرآن الكريم جاهز للنشر بجودة عالية MP4!"
        );
        return;
      }

      // MediaRecorder fallback
      const dest = audioCtx.createMediaStreamDestination();
      const audioZero = audioCtx.currentTime + 0.12;
      for (let i = 0; i < voiceClips.length; i++) {
        const src = audioCtx.createBufferSource();
        src.buffer = voiceClips[i].buf;
        src.connect(dest);
        src.start(audioZero + voiceClips[i].startSec);
      }
      const stream = outCv.captureStream(25);
      const tracks = dest.stream.getAudioTracks();
      for (let i = 0; i < tracks.length; i++) stream.addTrack(tracks[i]);

      const mime = MediaRecorder.isTypeSupported("video/webm;codecs=vp8,opus")
        ? "video/webm;codecs=vp8,opus"
        : "video/webm";
      const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 3500000 });
      const chunks: Blob[] = [];
      rec.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) chunks.push(ev.data);
      };
      const blobPromise = new Promise<Blob>((resolve) => {
        rec.onstop = () => resolve(new Blob(chunks, { type: mime }));
      });
      rec.start();
      const startMs = performance.now();
      await new Promise<void>((resolve) => {
        const step = () => {
          const elapsed = (performance.now() - startMs) / 1000;
          if (elapsed >= totalDur || abortRef.current) {
            resolve();
            return;
          }
          renderAtTime(elapsed);
          setExportProgress(Math.round(38 + (elapsed / totalDur) * 62));
          requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      });
      rec.stop();
      const outBlob = await blobPromise;
      setExportedUrl(URL.createObjectURL(outBlob));
      setExportedExt("webm");
      setExportProgress(100);
      setExportStatus(isEn ? "✅ Luxury Quran Video ready!" : "✅ فيديو القرآن الكريم جاهز للتحميل!");
    } catch (e) {
      const msg = (e as Error).message;
      if (msg === "SURAH_UNAVAILABLE") {
        setErrorMsg(
          isEn
            ? "This Surah is not in this Qari's archive. Pick an available Surah or another Qari."
            : "هذه السورة غير متوفرة في تسجيلات هذا القارئ، اختر سورة متاحة له أو قارئاً آخر."
        );
      } else if (msg !== "ABORTED") {
        setErrorMsg(
          isEn
            ? "Export paused. Please check your connection or try a shorter clip (30-60s)."
            : "تعذّر إكمال التصدير، تأكد من الإنترنت أو جرب مقطعاً أقصر (30–60 ثانية)."
        );
      }
    } finally {
      setExporting(false);
      if (audioCtx) audioCtx.close().catch(() => {});
    }
  };

  const filteredTopQaris = topReciters.filter((r) => {
    const q = qariSearch.trim().replace(/[أإآ]/g, "ا");
    if (!q) return true;
    return r.name.replace(/[أإآ]/g, "ا").indexOf(q) !== -1;
  });

  const filteredSurahs = SURAH_LIST_V76.filter((s) => {
    const q = surahSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      s.nameAr.indexOf(q) !== -1 ||
      s.nameEn.toLowerCase().indexOf(q) !== -1 ||
      String(s.number) === q
    );
  });

  const selectVipByKeyword = (kw: string) => {
    const cleanKw = kw.replace(/[أإآ]/g, "ا");
    for (let i = 0; i < topReciters.length; i++) {
      if (topReciters[i].name.replace(/[أإآ]/g, "ا").indexOf(cleanKw) !== -1) {
        setSelectedTopQariId(topReciters[i].id);
        setQariSearch("");
        setErrorMsg("");
        return;
      }
    }
  };

  // V78: 1-Tap Viral Quran Reel Template Loader
  const applyViralTemplateV78 = (tpl: QuranViralTemplateV78) => {
    setActiveTemplateId(tpl.id);
    setSurahNum(tpl.surah);
    setFromAyah(tpl.fromAyah);
    setToAyah(tpl.toAyah);
    setBackdropId(tpl.backdropId);
    setTextStyle(tpl.textStyle);
    setAutoMontage(tpl.autoMontage);
    setVisualizerStyle(tpl.visualizer);
    setSubMode(tpl.subMode);
    setAyahReciter(tpl.ayahReciterFallback);
    selectVipByKeyword(tpl.qariKeyword);
    fetchVerifiedVerses(studioMode, tpl.surah, tpl.fromAyah, tpl.toAyah, tpl.ayahReciterFallback);
  };

  // V78: 1-Tap Luxury Cover Thumbnail / Quote Card PNG Downloader
  const downloadQuranCoverPng = () => {
    const cv = canvasRef.current;
    if (!cv) return;
    try {
      const dataUrl = cv.toDataURL("image/png");
      const a = document.createElement("a");
      a.href = dataUrl;
      a.download = `wamda-quran-cover-s${surahNum}-a${fromAyah}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } catch {
      setErrorMsg(isEn ? "Could not save cover PNG." : "تعذّر حفظ صورة الغلاف حالياً.");
    }
  };

  // V79: 1-Tap Copy Ready-to-Post Viral Caption + Hashtags
  const copyPublishCaption = () => {
    const txt = buildQuranPublishCaptionV79({
      surahNameAr,
      surahNameEn: activeSurahMeta.nameEn,
      fromAyah,
      toAyah,
      qariNameAr: activeQariDisplayName,
      channelHandle: cleanHandle,
      isFullSurah: studioMode === "top100" && clipMode === "full",
    });
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).catch(() => {});
    }
    setCaptionCopied(true);
    setTimeout(() => setCaptionCopied(false), 2500);
  };

  const allViralTemplates = QURAN_VIRAL_TEMPLATES_V78.concat(QURAN_EXTRA_TEMPLATES_V79);
  const favRecitersList = topReciters.filter((r) => favQariIds.indexOf(r.id) !== -1);

  // V80: Official 6,236-Ayah Verified Quran Search (ZERO AI!)
  const runQuranSearchV80 = async (overrideQ?: string) => {
    const q = (typeof overrideQ === "string" ? overrideQ : quranSearchQuery).trim();
    if (!q || q.length < 2) return;
    setQuranSearchQuery(q);
    setSearchingQuran(true);
    try {
      const res = await fetch("/api/quran-studio?action=search&q=" + encodeURIComponent(q));
      const data = await res.json();
      setQuranSearchResults(Array.isArray(data.matches) ? data.matches : []);
    } catch {
      setQuranSearchResults([]);
    } finally {
      setSearchingQuran(false);
    }
  };

  // V80: 1-Tap Weekly Channel Planner Loader
  const applyWeeklyDayV80 = (day: QuranWeeklyDayV80) => {
    setSurahNum(day.surah);
    setFromAyah(day.fromAyah);
    setToAyah(day.toAyah);
    setBackdropId(day.backdropId);
    setTextStyle(day.textStyle);
    setAutoMontage(day.autoMontage);
    setVisualizerStyle(day.visualizer);
    setColorGrade(day.colorGrade);
    setAyahReciter(day.ayahReciterFallback);
    selectVipByKeyword(day.qariKeyword);
    fetchVerifiedVerses(studioMode, day.surah, day.fromAyah, day.toAyah, day.ayahReciterFallback);
  };

  // V80: 1-Tap 3-Slide Quran Carousel PNG Pack (Cover + Verified Ayah + Authentic Tafsir)
  const exportQuranCarousel3SlidesV80 = () => {
    if (verses.length === 0 || carouselBusy) return;
    setCarouselBusy(true);
    try {
      const { W, H } = getDimensions(aspect, "1080p");
      const cv = document.createElement("canvas");
      cv.width = W;
      cv.height = H;
      const ctx = cv.getContext("2d");
      if (!ctx) return;
      const v0 = verses[previewIdx] || verses[0];

      const slides: Array<{ name: string; intro: number; outro: number; sub: string }> = [
        { name: `wamda-quran-slide1-cover-s${surahNum}.png`, intro: 0.5, outro: 0, sub: "" },
        { name: `wamda-quran-slide2-ayah-s${surahNum}-a${v0.numberInSurah}.png`, intro: 0, outro: 0, sub: "" },
        { name: `wamda-quran-slide3-tafsir-s${surahNum}-a${v0.numberInSurah}.png`, intro: 0, outro: 0, sub: v0.tafsirMuyassar || v0.translationEn },
      ];

      for (let i = 0; i < slides.length; i++) {
        const sl = slides[i];
        renderQuranVerseStageV77({
          ctx,
          W,
          H,
          globalSec: 2.5 + i * 3,
          backdropId,
          textStyle,
          surahNameAr,
          qariNameAr: activeQariDisplayName,
          channelHandle: cleanHandle,
          showHandle,
          verseNumber: v0.numberInSurah,
          verseTextUthmani: v0.textUthmani,
          subText: sl.sub,
          subIsRtl: true,
          localT: 3.5,
          verseDur: 8,
          totalProgress: (i + 1) / 3,
          customImg,
          customVideo,
          autoMontage,
          visualizerStyle,
          voiceLevel: 0.6,
          surahNumber: surahNum,
          introOverlayProgress: sl.intro,
          outroOverlayProgress: sl.outro,
          fontScale,
          textPos,
          frameStyle,
          colorGrade,
          cinemaBars,
          customLogoImg,
          cameraMotion,
          overlayEffect,
          verseTransition,
          accentOverride,
          hideBasmalahHeader: Boolean(verses[0] && (verses[0].isBasmalah || verses[0].numberInSurah === 0)),
        });
        const url = cv.toDataURL("image/png");
        const a = document.createElement("a");
        a.href = url;
        a.download = sl.name;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
      }
    } finally {
      setTimeout(() => setCarouselBusy(false), 600);
    }
  };

  // V81: Save & Apply User's Signature Channel Style Preset
  const handleSaveMyStyleV81 = () => {
    saveChannelQuranStyleV81({
      backdropId,
      textStyle,
      autoMontage,
      visualizerStyle,
      colorGrade,
      frameStyle,
      textPos,
      fontScale,
      cinemaBars,
    });
    setStyleSavedToast(true);
    setTimeout(() => setStyleSavedToast(false), 2200);
  };

  const handleLoadMyStyleV81 = () => {
    const saved = loadChannelQuranStyleV81();
    if (!saved) {
      setErrorMsg(isEn ? "No saved style yet. Tap Save Style first." : "لم تحفظ ستايل قناتك بعد، اضغط (حفظ ستايلي) أولاً.");
      return;
    }
    setBackdropId(saved.backdropId);
    setTextStyle(saved.textStyle);
    setAutoMontage(saved.autoMontage);
    setVisualizerStyle(saved.visualizerStyle);
    setColorGrade(saved.colorGrade);
    setFrameStyle(saved.frameStyle);
    setTextPos(saved.textPos);
    setFontScale(saved.fontScale);
    setCinemaBars(saved.cinemaBars);
    setErrorMsg("");
  };

  // V81: 1-Tap Direct Pure Qari Audio MP3 Download
  const downloadPureQariMp3V81 = () => {
    let mp3Url = "";
    if (studioMode === "top100" && selectedTopQari && reciterHasSurah(selectedTopQari, surahNum)) {
      mp3Url = buildSurahMp3Url(selectedTopQari, surahNum);
    } else if (verses.length > 0 && verses[previewIdx] && verses[previewIdx].audioUrl) {
      mp3Url = verses[previewIdx].audioUrl;
    }
    if (!mp3Url) return;
    const proxied = "/api/quran-studio?audioUrl=" + encodeURIComponent(mp3Url);
    const a = document.createElement("a");
    a.href = proxied;
    a.download = `wamda-quran-audio-s${surahNum}.mp3`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  // V82: Upload Custom Channel PNG Logo Watermark
  const handleCustomLogoUploadV82 = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => setCustomLogoImg(img);
      img.src = String(reader.result || "");
    };
    reader.readAsDataURL(file);
  };

  // V82: 1-Tap Export UTF-8 .SRT Subtitles File (YouTube / CapCut / Premiere)
  const downloadQuranSrtV82 = () => {
    if (verses.length === 0) return;
    const srtContent = buildQuranSrtFileV82({
      verses,
      includeSub: subMode,
      introOffsetSec: showIntroCard ? 2.2 : 0,
    });
    const blob = new Blob([srtContent], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `wamda-quran-s${surahNum}-a${fromAyah}-${toAyah}.srt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  };

  // V83: 1-Tap Blessed Daily Random Inspiration Loader
  const triggerRandomInspirationV83 = () => {
    const pick =
      QURAN_DAILY_INSPIRATIONS_V83[
        Math.floor(Math.random() * QURAN_DAILY_INSPIRATIONS_V83.length)
      ];
    if (!pick) return;
    setSurahNum(pick.surah);
    setFromAyah(pick.fromAyah);
    setToAyah(pick.toAyah);
    setBackdropId(pick.backdropId);
    setTextStyle(pick.textStyle);
    setColorGrade(pick.colorGrade);
    selectVipByKeyword(pick.qariKeyword);
    fetchVerifiedVerses(studioMode, pick.surah, pick.fromAyah, pick.toAyah, ayahReciter);
  };

  // V83: 1-Tap Copy Verified Uthmani Text + Tafsir (ZERO AI!)
  const copyVerifiedAyahsV83 = () => {
    if (verses.length === 0) return;
    const txt = formatVerifiedVersesForCopyV83({
      surahNameAr,
      qariNameAr: activeQariDisplayName,
      verses,
      includeTafsir: subMode === "tafsir" || subMode === "both",
      channelHandle: cleanHandle,
    });
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).catch(() => {});
    }
    setAyahCopied(true);
    setTimeout(() => setAyahCopied(false), 2400);
  };

  // V84: Instant Qari A/B Swap for side-by-side voice comparison
  const swapQariABV84 = () => {
    if (!selectedTopQari || topReciters.length < 2) return;
    const targetId = compareQariBId && compareQariBId !== selectedTopQari.id
      ? compareQariBId
      : topReciters[1].id === selectedTopQari.id
      ? topReciters[0].id
      : topReciters[1].id;
    setCompareQariBId(selectedTopQari.id);
    setSelectedTopQariId(targetId);
    stopPreview();
  };

  const estDurationSec = (() => {
    if (studioMode === "top100" && clipMode === "trim") {
      return Math.max(5, clipEndSec - clipStartSec);
    }
    let words = 0;
    for (let i = 0; i < verses.length; i++) {
      words += Math.max(3, verses[i].textUthmani.split(/\s+/).length);
    }
    return Math.min(180, Math.max(5, Math.round(words * 0.62)));
  })();

  return (
    <div className="rounded-3xl bg-gradient-to-br from-emerald-950/90 via-slate-950 to-amber-950/65 border border-amber-400/45 p-4 space-y-4 shadow-2xl">
      {/* Header */}
      <div className="space-y-1.5">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-[10px] font-black text-emerald-200">
          <span>🛡️</span>
          <span>
            {isEn
              ? "QURAN 3.0 PRO • Spoken Basmalah • 24 Cinema BGs • 100+ Qaris • Zero Music"
              : "QURAN 3.0 PRO • نطق وفصل البسملة • رحابة الحرم • 24 خلفية • +100 قارئ • بدون موسيقى 100%"}
          </span>
        </div>
        <h2 className="text-base font-black text-white flex items-center gap-2">
          <span>📖</span>
          <span>
            {isEn ? "Holy Quran Empire Video Studio" : "موسوعة واستوديو فيديوهات القرآن الكريم الفاخر"}
          </span>
        </h2>
      </div>

      <QuranProCurator30
        isEn={isEn}
        activeSurahNum={surahNum}
        activeSurahName={activeSurahMeta.name}
        fromAyah={fromAyah}
        toAyah={toAyah}
        onSelectPack={(pk) => {
          setStudioMode("ayah_sync");
          setSurahNum(pk.surah);
          setFromAyah(pk.from);
          setToAyah(pk.to);
          fetchVerifiedVerses("ayah_sync", pk.surah, pk.from, pk.to, ayahReciter);
        }}
      />

      {/* Mode Switcher: Top 100+ Qaris (Full Surah / Clip) vs Exact Ayah-by-Ayah */}
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => {
            setStudioMode("top100");
            fetchVerifiedVerses("top100", surahNum, 1, activeSurahMeta.ayahs, ayahReciter);
            setFromAyah(1);
            setToAyah(activeSurahMeta.ayahs);
          }}
          className={`rounded-2xl p-2.5 text-right border transition active:scale-95 ${
            studioMode === "top100"
              ? "bg-gradient-to-r from-amber-400 to-yellow-500 text-slate-950 border-amber-300 shadow-lg"
              : "bg-black/45 text-white/80 border-white/15"
          }`}
        >
          <div className="text-xs font-black">
            🌟 {isEn ? `Top ${topReciters.length || "100+"} Qaris` : `أفضل ${topReciters.length || "100+"} قارئ (سور كاملة ومقاطع)`}
          </div>
          <div className={`text-[9px] font-bold ${studioMode === "top100" ? "text-slate-900" : "text-white/60"}`}>
            {isEn ? "Hassan Saleh, Hazza, Al-Sayed Saeed, Minshawi..." : "حسن صالح • هزاع البلوشي • السيد سعيد • المنشاوي"}
          </div>
        </button>

        <button
          type="button"
          onClick={() => {
            const endA = Math.min(activeSurahMeta.ayahs, fromAyah + 6);
            setStudioMode("ayah_sync");
            setToAyah(endA);
            fetchVerifiedVerses("ayah_sync", surahNum, fromAyah, endA, ayahReciter);
          }}
          className={`rounded-2xl p-2.5 text-right border transition active:scale-95 ${
            studioMode === "ayah_sync"
              ? "bg-gradient-to-r from-emerald-400 to-teal-400 text-slate-950 border-emerald-300 shadow-lg"
              : "bg-black/45 text-white/80 border-white/15"
          }`}
        >
          <div className="text-xs font-black">
            🎯 {isEn ? "Exact Ayah-by-Ayah Sync" : "تزامن دقيق آية بآية (مقاطع قصيرة)"}
          </div>
          <div className={`text-[9px] font-bold ${studioMode === "ayah_sync" ? "text-slate-900" : "text-white/60"}`}>
            {isEn ? "Pick exact Ayah range (1-20 Ayahs)" : "اختار من آية إلى آية بتزامن صوتي 100%"}
          </div>
        </button>
      </div>

      {/* V80: Official Verified Search Across All 6,236 Ayahs + 7-Day Channel Planner */}
      <div className="rounded-2xl bg-black/45 border border-emerald-400/30 p-3 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="text-[10.5px] font-black text-emerald-300">
            🔍 {isEn ? "Search All 6,236 Verified Ayahs by Word or Topic:" : "ابحث في المصحف كاملاً (6,236 آية) بأي كلمة أو موضوع:"}
          </div>
          <div className="flex flex-wrap gap-1">
            <button
              type="button"
              onClick={() => {
                setShowJuzNav(!showJuzNav);
                setShowDuasBar(false);
                setShowWeeklyPlan(false);
              }}
              className={`rounded-full px-2 py-0.5 text-[9.5px] font-black border transition ${
                showJuzNav
                  ? "bg-emerald-400 text-slate-950 border-emerald-300"
                  : "bg-emerald-400/15 text-emerald-200 border-emerald-400/40"
              }`}
            >
              📚 {isEn ? "30 Juz" : "الأجزاء الـ30"}
            </button>
            <button
              type="button"
              onClick={() => {
                setShowDuasBar(!showDuasBar);
                setShowJuzNav(false);
                setShowWeeklyPlan(false);
              }}
              className={`rounded-full px-2 py-0.5 text-[9.5px] font-black border transition ${
                showDuasBar
                  ? "bg-teal-400 text-slate-950 border-teal-300"
                  : "bg-teal-400/15 text-teal-200 border-teal-400/40"
              }`}
            >
              🤲 {isEn ? "12 Quran Duas" : "أدعية قرآنية (12)"}
            </button>
            <button
              type="button"
              onClick={() => {
                setShowWeeklyPlan(!showWeeklyPlan);
                setShowJuzNav(false);
                setShowDuasBar(false);
              }}
              className={`rounded-full px-2 py-0.5 text-[9.5px] font-black border transition ${
                showWeeklyPlan
                  ? "bg-amber-400 text-slate-950 border-amber-300"
                  : "bg-amber-400/15 text-amber-200 border-amber-400/40"
              }`}
            >
              📅 {isEn ? "7-Day Plan" : "مصنع الأسبوع"}
            </button>
            <button
              type="button"
              onClick={() => {
                setShowRuqyahBar(!showRuqyahBar);
                setShowJuzNav(false);
                setShowDuasBar(false);
                setShowWeeklyPlan(false);
              }}
              className={`rounded-full px-2 py-0.5 text-[9.5px] font-black border transition ${
                showRuqyahBar
                  ? "bg-sky-400 text-slate-950 border-sky-300"
                  : "bg-sky-400/15 text-sky-200 border-sky-400/40"
              }`}
            >
              📿 {isEn ? "Ruqyah" : "الرقية والتحصين"}
            </button>
            <button
              type="button"
              onClick={() => setShowMushafReader(!showMushafReader)}
              className={`rounded-full px-2 py-0.5 text-[9.5px] font-black border transition ${
                showMushafReader
                  ? "bg-amber-300 text-slate-950 border-amber-200"
                  : "bg-white/10 text-amber-100 border-white/20"
              }`}
            >
              📖 {isEn ? "Mushaf Reader" : "المصحف التفاعلي"}
            </button>
            <button
              type="button"
              onClick={triggerRandomInspirationV83}
              className="rounded-full px-2.5 py-0.5 text-[9.5px] font-black bg-gradient-to-r from-amber-400 to-emerald-400 text-slate-950 active:scale-95"
            >
              🎲 {isEn ? "Daily Inspiration" : "آية اليوم (إلهام فوري)"}
            </button>
            <button
              type="button"
              onClick={() => setShowHistoryBar(!showHistoryBar)}
              className={`rounded-full px-2 py-0.5 text-[9.5px] font-black border transition ${
                showHistoryBar
                  ? "bg-amber-400 text-slate-950 border-amber-300"
                  : "bg-white/10 text-white/85 border-white/20"
              }`}
            >
              🕘 {isEn ? `History (${recentProjects.length})` : `سجل مشاريعي (${recentProjects.length})`}
            </button>
          </div>
        </div>

        <div className="flex gap-1.5">
          <input
            type="text"
            value={quranSearchQuery}
            onChange={(e) => setQuranSearchQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") runQuranSearchV80();
            }}
            placeholder={isEn ? "Type an Arabic word (e.g. الصبر, الرزق)..." : "اكتب كلمة من آية أو موضوع (مثلاً: الصبر، الرزق، تطمئن)..."}
            className="flex-1 rounded-xl bg-black/55 border border-white/15 px-3 py-1.5 text-xs text-white outline-none"
          />
          <button
            type="button"
            disabled={searchingQuran}
            onClick={() => runQuranSearchV80()}
            className="rounded-xl bg-emerald-400 px-3 py-1.5 text-xs font-black text-slate-950 active:scale-95 disabled:opacity-50"
          >
            {searchingQuran ? "⏳" : isEn ? "Search" : "بحث"}
          </button>
        </div>

        <div className="flex flex-wrap gap-1">
          {QURAN_TOPIC_CHIPS_V80.map((tp) => (
            <button
              key={tp.query}
              type="button"
              onClick={() => runQuranSearchV80(tp.query)}
              className="rounded-full bg-white/10 border border-white/15 px-2.5 py-0.5 text-[9.5px] font-bold text-emerald-100 hover:bg-emerald-400/20"
            >
              {tp.icon} {isEn ? tp.en : tp.ar}
            </button>
          ))}
        </div>

        {quranSearchResults.length > 0 && (
          <div className="max-h-36 overflow-y-auto space-y-1 pt-1 border-t border-white/10">
            {quranSearchResults.map((m, i) => (
              <button
                key={`${m.surahNumber}-${m.numberInSurah}-${i}`}
                type="button"
                onClick={() => {
                  const sMeta = SURAH_LIST_V76[m.surahNumber - 1] || SURAH_LIST_V76[0];
                  const endA = Math.min(sMeta.ayahs, m.numberInSurah + 2);
                  setSurahNum(m.surahNumber);
                  setFromAyah(m.numberInSurah);
                  setToAyah(endA);
                  setQuranSearchResults([]);
                  fetchVerifiedVerses(studioMode, m.surahNumber, m.numberInSurah, endA, ayahReciter);
                }}
                className="w-full text-right rounded-xl bg-black/50 hover:bg-emerald-500/20 border border-white/10 px-2.5 py-1.5 transition"
              >
                <div className="text-[10px] font-black text-amber-300">
                  📖 {m.surahNameAr} • الآية {toArabicIndicDigitsV76(m.numberInSurah)}
                </div>
                <div className="text-[10.5px] text-white/90 truncate">{m.text}</div>
              </button>
            ))}
          </div>
        )}

        {showJuzNav && (
          <div className="grid grid-cols-3 sm:grid-cols-5 gap-1 pt-2 border-t border-white/10 max-h-44 overflow-y-auto">
            {QURAN_30_JUZ_V81.map((jz) => (
              <button
                key={jz.juz}
                type="button"
                onClick={() => {
                  const sMeta = SURAH_LIST_V76[jz.surah - 1] || SURAH_LIST_V76[0];
                  const endA = Math.min(sMeta.ayahs, jz.ayah + 6);
                  setSurahNum(jz.surah);
                  setFromAyah(jz.ayah);
                  setToAyah(endA);
                  setShowJuzNav(false);
                  fetchVerifiedVerses(studioMode, jz.surah, jz.ayah, endA, ayahReciter);
                }}
                className="rounded-xl bg-black/50 hover:bg-emerald-500/25 border border-white/10 p-1.5 text-right transition"
              >
                <div className="text-[9.5px] font-black text-emerald-300">الجزء {jz.juz}</div>
                <div className="text-[9px] text-white/85 truncate">{jz.nameAr}</div>
              </button>
            ))}
          </div>
        )}

        {showDuasBar && (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 pt-2 border-t border-white/10 max-h-44 overflow-y-auto">
            {QURANIC_DUAS_V81.map((dua) => (
              <button
                key={dua.id}
                type="button"
                onClick={() => {
                  setSurahNum(dua.surah);
                  setFromAyah(dua.fromAyah);
                  setToAyah(dua.toAyah);
                  setShowDuasBar(false);
                  fetchVerifiedVerses(studioMode, dua.surah, dua.fromAyah, dua.toAyah, ayahReciter);
                }}
                className="rounded-xl bg-gradient-to-br from-teal-500/15 to-amber-400/10 border border-teal-400/35 p-2 text-right hover:border-teal-300"
              >
                <div className="text-[10px] font-black text-white leading-snug">
                  {dua.icon} {isEn ? dua.titleEn : dua.titleAr}
                </div>
              </button>
            ))}
          </div>
        )}

        {showHistoryBar && (
          <div className="space-y-1.5 pt-2 border-t border-white/10 max-h-40 overflow-y-auto">
            {recentProjects.length === 0 ? (
              <div className="text-[10px] text-white/60 text-center py-2">
                {isEn ? "Your exported Quran videos will appear here for 1-tap reopen." : "فيديوهاتك القرآنية اللي هتصدرها هتتحفظ هنا تلقائياً عشان تعيد فتحها بضغطة."}
              </div>
            ) : (
              recentProjects.map((pr) => (
                <button
                  key={pr.id}
                  type="button"
                  onClick={() => {
                    setSurahNum(pr.surah);
                    setFromAyah(pr.fromAyah);
                    setToAyah(pr.toAyah);
                    setBackdropId(pr.backdropId);
                    setTextStyle(pr.textStyle);
                    setColorGrade(pr.colorGrade);
                    setShowHistoryBar(false);
                    fetchVerifiedVerses(studioMode, pr.surah, pr.fromAyah, pr.toAyah, ayahReciter);
                  }}
                  className="w-full text-right rounded-xl bg-black/50 hover:bg-amber-400/15 border border-white/10 px-2.5 py-1.5 flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="text-[10.5px] font-black text-amber-200">
                      📖 {pr.surahNameAr} ({pr.fromAyah}-{pr.toAyah})
                    </div>
                    <div className="text-[9.5px] text-white/75">🎙️ {pr.qariNameAr}</div>
                  </div>
                  <span className="text-[9px] font-black text-emerald-300">إعادة فتح ↩️</span>
                </button>
              ))
            )}
          </div>
        )}

        {showMushafReader && verses.length > 0 && (
          <div className="max-h-48 overflow-y-auto space-y-1.5 pt-2 border-t border-amber-400/25">
            <div className="flex items-center justify-between text-[10px] font-black text-amber-200">
              <span>📖 {surahNameAr} — اضغط على أي آية للمعاينة الفورية:</span>
              <button
                type="button"
                onClick={copyVerifiedAyahsV83}
                className="rounded-lg bg-amber-400/20 border border-amber-400/40 px-2 py-0.5 text-[9.5px] text-amber-200"
              >
                {ayahCopied ? "✅ تم النسخ!" : "📋 نسخ النص العثماني"}
              </button>
            </div>
            {surahNum !== 1 && surahNum !== 9 && verses[0] && verses[0].numberInSurah === 1 && (
              <div
                className="text-center text-amber-300 text-sm font-bold py-1.5 border-b border-amber-400/20"
                style={{ fontFamily: 'Amiri, "Traditional Arabic", serif' }}
              >
                بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
              </div>
            )}
            {verses.slice(0, 40).map((v, idx) => (
              <button
                key={v.numberInSurah}
                type="button"
                onClick={() => {
                  setPreviewIdx(idx);
                  if (studioMode === "ayah_sync" && previewPlaying) playAyahAt(idx, verses);
                }}
                className={`w-full text-right rounded-xl p-2 border transition ${
                  previewIdx === idx
                    ? "bg-amber-400/20 border-amber-300 text-white"
                    : "bg-black/45 border-white/10 text-white/85 hover:border-amber-400/35"
                }`}
              >
                <div className="text-sm leading-relaxed" style={{ fontFamily: 'Amiri, "Traditional Arabic", serif' }}>
                  {v.textUthmani} <span className="text-amber-300 font-bold">{v.numberInSurah === 0 ? "✨ البسملة" : `﴿${toArabicIndicDigitsV76(v.numberInSurah)}﴾`}</span>
                </div>
              </button>
            ))}
          </div>
        )}

        {showRuqyahBar && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 pt-2 border-t border-white/10">
            {QURAN_RUQYAH_SETS_V82.map((rq) => (
              <button
                key={rq.id}
                type="button"
                onClick={() => {
                  setSurahNum(rq.surah);
                  setFromAyah(rq.fromAyah);
                  setToAyah(rq.toAyah);
                  setShowRuqyahBar(false);
                  fetchVerifiedVerses(studioMode, rq.surah, rq.fromAyah, rq.toAyah, ayahReciter);
                }}
                className="rounded-xl bg-sky-500/15 border border-sky-400/35 p-2 text-right hover:border-sky-300"
              >
                <div className="text-[10px] font-black text-white leading-snug">
                  {rq.icon} {isEn ? rq.titleEn : rq.titleAr}
                </div>
              </button>
            ))}
          </div>
        )}

        {showWeeklyPlan && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 pt-2 border-t border-white/10">
            {QURAN_WEEKLY_PLAN_V80.map((day) => (
              <button
                key={day.dayEn}
                type="button"
                onClick={() => applyWeeklyDayV80(day)}
                className="rounded-xl bg-gradient-to-br from-amber-400/15 to-emerald-500/15 border border-amber-400/35 p-2 text-right hover:border-amber-300 active:scale-95"
              >
                <div className="text-[10px] font-black text-amber-300">
                  📅 {isEn ? day.dayEn : day.dayAr}
                </div>
                <div className="text-[10.5px] font-black text-white leading-tight">
                  {isEn ? day.themeEn : day.themeAr}
                </div>
                <div className="text-[9px] text-emerald-200 font-bold">🎙️ {day.qariKeyword}</div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* V78: 1-Tap Viral Quran Reels Templates */}
      <div className="space-y-1.5">
        <div className="text-[10px] font-black text-amber-300 flex items-center justify-between">
          <span>🔥 {isEn ? "V78 Ready-Made Viral Quran Reels (1-Tap):" : "قوالب ريلز قرآنية جاهزة ومؤثرة بضغطة واحدة (16 قالب V79):"}</span>
        </div>
        <div className="flex items-stretch gap-2 overflow-x-auto pb-1.5">
          {allViralTemplates.map((tpl) => {
            const isAct = activeTemplateId === tpl.id;
            return (
              <button
                key={tpl.id}
                type="button"
                onClick={() => applyViralTemplateV78(tpl)}
                className={`shrink-0 w-44 rounded-2xl p-2.5 text-right border transition active:scale-95 ${
                  isAct
                    ? "bg-gradient-to-br from-amber-400/30 to-emerald-500/25 border-amber-300 shadow-lg"
                    : "bg-black/45 border-white/15 hover:border-amber-400/40"
                }`}
              >
                <div className="flex items-center justify-between gap-1 mb-1">
                  <span className="text-base">{tpl.icon}</span>
                  <span className="rounded-full bg-emerald-400/20 border border-emerald-400/35 px-1.5 py-0.5 text-[8px] font-black text-emerald-200">
                    {isEn ? tpl.badgeEn : tpl.badgeAr}
                  </span>
                </div>
                <div className="text-[11px] font-black text-white leading-tight">
                  {isEn ? tpl.titleEn : tpl.titleAr}
                </div>
                <div className="text-[9px] text-amber-200/80 font-bold mt-0.5">
                  🎙️ {tpl.qariKeyword}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Quick Presets */}
      <div className="flex flex-wrap gap-1.5">
        {QURAN_QUICK_PRESETS_V76.map((pr, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => {
              setSurahNum(pr.surah);
              setFromAyah(pr.from);
              setToAyah(pr.to);
              fetchVerifiedVerses(studioMode, pr.surah, pr.from, pr.to, ayahReciter);
            }}
            className="rounded-full bg-amber-400/15 border border-amber-400/35 px-3 py-1 text-[10px] font-black text-amber-200 hover:bg-amber-400/25 active:scale-95"
          >
            ✨ {isEn ? pr.labelEn : pr.labelAr}
          </button>
        ))}
      </div>

      {/* Qari & Surah Selection Panel */}
      <div className="space-y-3 rounded-2xl bg-black/45 border border-white/10 p-3">
        {/* VIP Qari Quick Chips (Top 100+ Mode) */}
        {studioMode === "top100" && (
          <div className="space-y-1.5">
            <div className="text-[10px] font-black text-amber-300">
              👑 {isEn ? "Instant VIP Qaris:" : "اختيار فوري لأشهر القراء (اضغط للاختيار):"}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {VIP_CHIPS.map((kw) => {
                const isSel =
                  selectedTopQari &&
                  selectedTopQari.name.replace(/[أإآ]/g, "ا").indexOf(kw.replace(/[أإآ]/g, "ا")) !== -1;
                return (
                  <button
                    key={kw}
                    type="button"
                    onClick={() => selectVipByKeyword(kw)}
                    className={`rounded-full px-2.5 py-1 text-[10px] font-black border transition active:scale-95 ${
                      isSel
                        ? "bg-amber-400 text-slate-950 border-amber-300"
                        : "bg-white/10 text-amber-100 border-white/15 hover:bg-white/15"
                    }`}
                  >
                    🎙️ {kw}
                  </button>
                );
              })}
            </div>
            {selectedTopQari && (
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                <button
                  type="button"
                  onClick={() => setFavQariIds(toggleFavoriteQariIdV79(selectedTopQari.id))}
                  className={`rounded-full px-2.5 py-0.5 text-[9.5px] font-black border transition ${
                    favQariIds.indexOf(selectedTopQari.id) !== -1
                      ? "bg-yellow-400 text-slate-950 border-yellow-300"
                      : "bg-white/10 text-yellow-200 border-yellow-400/35"
                  }`}
                >
                  {favQariIds.indexOf(selectedTopQari.id) !== -1
                    ? isEn ? "★ Saved in Favorites" : "★ محفوظ في مفضلتك"
                    : isEn ? "☆ Pin Qari to Favorites" : "☆ أضف القارئ للمفضلة"}
                </button>
                <button
                  type="button"
                  onClick={swapQariABV84}
                  className="rounded-full px-2.5 py-0.5 text-[9.5px] font-black bg-sky-500/20 text-sky-200 border border-sky-400/40 active:scale-95"
                >
                  ⚡ {isEn ? "Quick Swap Qari (A/B)" : "تبديل سريع بين قارئين (A/B)"}
                </button>
                {favRecitersList.map((fr) => (
                  <button
                    key={fr.id}
                    type="button"
                    onClick={() => setSelectedTopQariId(fr.id)}
                    className={`rounded-full px-2 py-0.5 text-[9.5px] font-bold border ${
                      selectedTopQariId === fr.id
                        ? "bg-emerald-400 text-slate-950 border-emerald-300"
                        : "bg-emerald-500/15 text-emerald-200 border-emerald-400/35"
                    }`}
                  >
                    ⭐ {fr.name}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {/* Qari Dropdown + Search */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-black text-amber-200">
              {studioMode === "top100"
                ? isEn
                  ? `1. Search & Select Qari (${topReciters.length || 100}+ Qaris)`
                  : `1. ابحث واختر القارئ (متاح ${topReciters.length || "100+"} قارئ)`
                : isEn
                ? "1. Select Ayah-Sync Qari"
                : "1. اختر القارئ (تزامن آية بآية)"}
            </label>
            {studioMode === "top100" ? (
              <>
                <input
                  type="text"
                  value={qariSearch}
                  onChange={(e) => setQariSearch(e.target.value)}
                  placeholder={isEn ? "Search Qari name..." : "ابحث باسم أي قارئ (مثلاً: حسن صالح، هزاع، السيد سعيد)..."}
                  className="w-full rounded-xl bg-black/50 border border-white/15 px-2.5 py-1.5 text-[11px] text-white outline-none"
                />
                <select
                  value={selectedTopQariId}
                  onChange={(e) => setSelectedTopQariId(Number(e.target.value))}
                  className="w-full rounded-xl bg-slate-900 border border-white/20 px-2.5 py-2 text-xs font-bold text-white"
                >
                  {loadingReciters && <option>جاري تحميل قائمة أفضل 100+ قارئ...</option>}
                  {filteredTopQaris.map((q) => (
                    <option key={q.id} value={q.id}>
                      🎙️ {q.name} ({q.surahTotal} سورة)
                    </option>
                  ))}
                </select>
              </>
            ) : (
              <select
                value={ayahReciter}
                onChange={(e) => setAyahReciter(e.target.value)}
                className="w-full rounded-xl bg-slate-900 border border-white/20 px-2.5 py-2 text-xs font-bold text-white"
              >
                {QURAN_QARIS_V76.map((q) => (
                  <option key={q.id} value={q.id}>
                    🎙️ {isEn ? q.nameEn : `الشيخ ${q.nameAr}`}
                  </option>
                ))}
              </select>
            )}
          </div>

          {/* Surah Dropdown + Search + Range */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-black text-amber-200">
              {isEn ? "2. Select Surah (All 114 Surahs)" : "2. اختر السورة (114 سورة كاملة)"}
            </label>
            <input
              type="text"
              value={surahSearch}
              onChange={(e) => setSurahSearch(e.target.value)}
              placeholder={isEn ? "Search Surah..." : "ابحث باسم السورة أو رقمها..."}
              className="w-full rounded-xl bg-black/50 border border-white/15 px-2.5 py-1.5 text-[11px] text-white outline-none"
            />
            <select
              value={surahNum}
              onChange={(e) => {
                const n = Number(e.target.value);
                const m = SURAH_LIST_V76[n - 1] || SURAH_LIST_V76[0];
                setSurahNum(n);
                setFromAyah(1);
                setToAyah(studioMode === "top100" ? m.ayahs : Math.min(7, m.ayahs));
              }}
              className="w-full rounded-xl bg-slate-900 border border-white/20 px-2.5 py-2 text-xs font-bold text-white"
            >
              {filteredSurahs.map((s) => {
                const avail = studioMode !== "top100" || !selectedTopQari || reciterHasSurah(selectedTopQari, s.number);
                return (
                  <option key={s.number} value={s.number}>
                    {avail ? "✅" : "⚠️"} {s.number}. سورة {s.nameAr} ({s.ayahs} آية)
                  </option>
                );
              })}
            </select>
          </div>
        </div>

        {/* Clip / Ayah Range Row */}
        <div className="flex flex-wrap items-end gap-2 pt-1 border-t border-white/10">
          {studioMode === "top100" && (
            <div className="flex rounded-xl overflow-hidden border border-white/15">
              <button
                type="button"
                onClick={() => setClipMode("full")}
                className={`px-2.5 py-1.5 text-[10px] font-black ${
                  clipMode === "full" ? "bg-amber-400 text-slate-950" : "bg-black/40 text-white/75"
                }`}
              >
                📜 {isEn ? "Full Surah" : "السورة كاملة"}
              </button>
              <button
                type="button"
                onClick={() => setClipMode("trim")}
                className={`px-2.5 py-1.5 text-[10px] font-black ${
                  clipMode === "trim" ? "bg-amber-400 text-slate-950" : "bg-black/40 text-white/75"
                }`}
              >
                ✂️ {isEn ? "Custom Clip (Sec)" : "مقطع بالثواني (ريلز)"}
              </button>
            </div>
          )}

          {studioMode === "top100" && clipMode === "trim" && (
            <>
              <div>
                <span className="text-[9px] text-white/60 block">{isEn ? "Start (s)" : "من ثانية"}</span>
                <input
                  type="number"
                  min={0}
                  value={clipStartSec}
                  onChange={(e) => setClipStartSec(Math.max(0, Number(e.target.value) || 0))}
                  className="w-16 rounded-xl bg-black/50 border border-white/15 px-2 py-1 text-xs font-bold text-white text-center"
                />
              </div>
              <div>
                <span className="text-[9px] text-white/60 block">{isEn ? "End (s)" : "إلى ثانية"}</span>
                <input
                  type="number"
                  min={clipStartSec + 5}
                  value={clipEndSec}
                  onChange={(e) => setClipEndSec(Math.max(clipStartSec + 5, Number(e.target.value) || 45))}
                  className="w-16 rounded-xl bg-black/50 border border-white/15 px-2 py-1 text-xs font-bold text-white text-center"
                />
              </div>
            </>
          )}

          {studioMode === "top100" && (
            <div>
              <span className="text-[9px] text-amber-200/80 block">{isEn ? "Basmalah Delay" : "تأخير البسملة"}</span>
              <select
                value={basmalahOffsetSec}
                onChange={(e) => setBasmalahOffsetSec(Number(e.target.value) || 0)}
                className="rounded-xl bg-black/50 border border-white/15 px-2 py-1 text-xs font-bold text-white"
              >
                <option value={0}>0s</option>
                <option value={3}>3s</option>
                <option value={6}>6s</option>
                <option value={9}>9s</option>
              </select>
            </div>
          )}
          <div>
            <span className="text-[9px] text-white/60 block">{isEn ? "From Ayah" : "من آية"}</span>
            <input
              type="number"
              min={1}
              max={activeSurahMeta.ayahs}
              value={fromAyah}
              onChange={(e) => {
                const v = Math.max(1, Math.min(activeSurahMeta.ayahs, Number(e.target.value) || 1));
                setFromAyah(v);
                if (toAyah < v) setToAyah(v);
              }}
              className="w-16 rounded-xl bg-black/50 border border-white/15 px-2 py-1 text-xs font-bold text-white text-center"
            />
          </div>
          <div>
            <span className="text-[9px] text-white/60 block">{isEn ? "To Ayah" : "إلى آية"}</span>
            <input
              type="number"
              min={fromAyah}
              max={studioMode === "ayah_sync" ? Math.min(activeSurahMeta.ayahs, fromAyah + 19) : activeSurahMeta.ayahs}
              value={toAyah}
              onChange={(e) => {
                const cap = studioMode === "ayah_sync" ? Math.min(activeSurahMeta.ayahs, fromAyah + 19) : activeSurahMeta.ayahs;
                setToAyah(Math.max(fromAyah, Math.min(cap, Number(e.target.value) || fromAyah)));
              }}
              className="w-16 rounded-xl bg-black/50 border border-white/15 px-2 py-1 text-xs font-bold text-white text-center"
            />
          </div>

          <button
            type="button"
            disabled={loadingVerses}
            onClick={() => fetchVerifiedVerses(studioMode, surahNum, fromAyah, toAyah, ayahReciter)}
            className="flex-1 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-500 px-3 py-1.5 text-xs font-black text-slate-950 active:scale-95 disabled:opacity-50"
          >
            {loadingVerses ? "⏳" : isEn ? "Load Verified Verses" : "📥 جلب الآيات الموثّقة"}
          </button>
        </div>
      </div>

      {errorMsg && (
        <div className="rounded-xl bg-rose-500/20 border border-rose-400/45 p-2.5 text-xs font-bold text-rose-200 text-center">
          ⚠️ {errorMsg}
        </div>
      )}

      {/* 8 Living Animated Backdrops */}
      <div className="space-y-1.5">
        <div className="text-[10px] font-black text-amber-200">
          🎬 {isEn ? "Animated Moving Backdrops (60fps):" : "الخلفيات المتحركة أثناء الفيديو (اختر الخلفية):"}
        </div>
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {QURAN_BACKDROPS_V77.map((bd) => (
            <button
              key={bd.id}
              type="button"
              onClick={() => setBackdropId(bd.id)}
              className={`shrink-0 flex items-center gap-1.5 rounded-full px-3 py-1 text-[10px] font-black border transition ${
                backdropId === bd.id
                  ? "border-amber-400 bg-amber-400/25 text-amber-100"
                  : "border-white/15 bg-black/40 text-white/75"
              }`}
            >
              <span>{bd.icon}</span>
              <span>{isEn ? bd.en : bd.ar}</span>
            </button>
          ))}
        </div>

        {/* V81: Global 5-Language Verified Translation + Save/Load Channel Style + Pure MP3 */}
        <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-white/10">
          <span className="text-[9.5px] font-black text-emerald-300">
            🌍 {isEn ? "Translation:" : "لغة الترجمة:"}
          </span>
          {QURAN_TRANSLATIONS_V81.map((tr) => (
            <button
              key={tr.id}
              type="button"
              onClick={() => {
                setTransEdition(tr.id);
                if (subMode === "none" || subMode === "tafsir") setSubMode("both");
                fetchVerifiedVerses(studioMode, surahNum, fromAyah, toAyah, ayahReciter, tr.id);
              }}
              className={`rounded-lg px-2 py-0.5 text-[9.5px] font-bold border ${
                transEdition === tr.id
                  ? "bg-emerald-400 text-slate-950 border-emerald-300"
                  : "bg-black/40 text-white/75 border-white/15"
              }`}
            >
              {tr.flag} {isEn ? tr.en : tr.ar}
            </button>
          ))}

          <button
            type="button"
            onClick={handleSaveMyStyleV81}
            className="rounded-lg bg-amber-400/20 border border-amber-400/45 px-2 py-0.5 text-[9.5px] font-black text-amber-200"
          >
            {styleSavedToast ? "✅ تم حفظ ستايلي!" : "💾 حفظ ستايل قناتي"}
          </button>
          <button
            type="button"
            onClick={handleLoadMyStyleV81}
            className="rounded-lg bg-white/10 border border-white/20 px-2 py-0.5 text-[9.5px] font-bold text-white"
          >
            ⚡ تطبيق ستايلي
          </button>
          <button
            type="button"
            onClick={downloadPureQariMp3V81}
            className="rounded-lg bg-teal-400/20 border border-teal-400/45 px-2 py-0.5 text-[9.5px] font-black text-teal-200"
          >
            🎧 تحميل الصوت MP3
          </button>
          <button
            type="button"
            onClick={downloadQuranSrtV82}
            disabled={verses.length === 0}
            className="rounded-lg bg-sky-400/20 border border-sky-400/45 px-2 py-0.5 text-[9.5px] font-black text-sky-200 disabled:opacity-50"
          >
            📄 {isEn ? "Export .SRT" : "تصدير ملف SRT"}
          </button>
          <button
            type="button"
            onClick={() => setVersesPerSlide(versesPerSlide === 1 ? 2 : 1)}
            className={`rounded-lg px-2 py-0.5 text-[9.5px] font-black border ${
              versesPerSlide === 2
                ? "bg-amber-400 text-slate-950 border-amber-300"
                : "bg-black/40 text-white/75 border-white/15"
            }`}
          >
            🔢 {versesPerSlide === 2 ? (isEn ? "2 Ayahs/Screen" : "آيتان بالشاشة") : (isEn ? "1 Ayah/Screen" : "آية بالشاشة")}
          </button>
          <label className="cursor-pointer rounded-lg bg-white/10 border border-white/20 px-2 py-0.5 text-[9.5px] font-bold text-white">
            🖼️ {isEn ? "Channel Logo PNG" : "لوجو قناتك PNG"}
            <input type="file" accept="image/*" onChange={handleCustomLogoUploadV82} className="hidden" />
          </label>
          {customLogoImg && (
            <button
              type="button"
              onClick={() => setCustomLogoImg(null)}
              className="rounded-lg bg-rose-500/20 border border-rose-400/40 px-1.5 py-0.5 text-[9.5px] font-bold text-rose-200"
            >
              ✕
            </button>
          )}
        </div>

        {/* V83: Cinema Camera Motion + Copy Verified Uthmani Text */}
        <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-white/10">
          <span className="text-[9.5px] font-black text-amber-200">
            🎥 {isEn ? "Camera:" : "حركة الكاميرا:"}
          </span>
          {QURAN_CAMERA_MOTIONS_V83.map((cm) => (
            <button
              key={cm.id}
              type="button"
              onClick={() => setCameraMotion(cm.id)}
              className={`rounded-lg px-2 py-0.5 text-[9.5px] font-bold border ${
                cameraMotion === cm.id
                  ? "bg-amber-400 text-slate-950 border-amber-300"
                  : "bg-black/40 text-white/75 border-white/15"
              }`}
            >
              {cm.icon} {isEn ? cm.en : cm.ar}
            </button>
          ))}
          <button
            type="button"
            onClick={copyVerifiedAyahsV83}
            disabled={verses.length === 0}
            className="rounded-lg bg-emerald-400/20 border border-emerald-400/45 px-2 py-0.5 text-[9.5px] font-black text-emerald-200 disabled:opacity-50"
          >
            {ayahCopied ? "✅ تم نسخ النص!" : "📋 نسخ الآيات والتفسير"}
          </button>
        </div>

        {/* V84: Ambient Particle Overlay + Verse Transitions + Royal Accent Palettes */}
        <div className="space-y-1.5 pt-1 border-t border-white/10">
          <div className="flex flex-wrap items-center gap-1">
            <span className="text-[9.5px] font-black text-amber-200">
              ✨ {isEn ? "Particle Overlay:" : "مؤثر نوري فوق الفيديو:"}
            </span>
            {QURAN_OVERLAY_EFFECTS_V84.map((ov) => (
              <button
                key={ov.id}
                type="button"
                onClick={() => setOverlayEffect(ov.id)}
                className={`rounded-lg px-2 py-0.5 text-[9.5px] font-bold border ${
                  overlayEffect === ov.id
                    ? "bg-amber-400 text-slate-950 border-amber-300"
                    : "bg-black/40 text-white/75 border-white/15"
                }`}
              >
                {ov.icon} {isEn ? ov.en : ov.ar}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1">
            <span className="text-[9.5px] font-black text-emerald-300">
              🎬 {isEn ? "Verse Transition:" : "انتقال الآيات:"}
            </span>
            {QURAN_TRANSITIONS_V84.map((tr) => (
              <button
                key={tr.id}
                type="button"
                onClick={() => setVerseTransition(tr.id)}
                className={`rounded-lg px-2 py-0.5 text-[9.5px] font-bold border ${
                  verseTransition === tr.id
                    ? "bg-emerald-400 text-slate-950 border-emerald-300"
                    : "bg-black/40 text-white/75 border-white/15"
                }`}
              >
                {tr.icon} {isEn ? tr.en : tr.ar}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1">
            <span className="text-[9.5px] font-black text-sky-300">
              👑 {isEn ? "Text Palette:" : "لون الخط والزخرفة:"}
            </span>
            {QURAN_ACCENT_PALETTES_V84.map((pal) => (
              <button
                key={pal.id}
                type="button"
                onClick={() => setAccentOverride(pal.id)}
                className={`rounded-lg px-2 py-0.5 text-[9.5px] font-bold border ${
                  accentOverride === pal.id
                    ? "bg-sky-400 text-slate-950 border-sky-300"
                    : "bg-black/40 text-white/75 border-white/15"
                }`}
              >
                {pal.icon} {isEn ? pal.en : pal.ar}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1">
            <span className="text-[9.5px] font-black text-teal-300">
              🎙️ {isEn ? "Qari Sound Mastering:" : "معادل صوت القارئ (بدون موسيقى):"}
            </span>
            {QARI_AUDIO_PROFILES_V85.map((ap) => (
              <button
                key={ap.id}
                type="button"
                onClick={() => setAudioProfile(ap.id)}
                className={`rounded-lg px-2 py-0.5 text-[9.5px] font-bold border ${
                  audioProfile === ap.id
                    ? "bg-teal-400 text-slate-950 border-teal-300"
                    : "bg-black/40 text-white/75 border-white/15"
                }`}
              >
                {ap.icon} {isEn ? ap.en : ap.ar}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 5 Distinguished Calligraphy & Verse-Writing Styles */}
      <div className="space-y-1.5">
        <div className="text-[10px] font-black text-emerald-300">
          ✒️ {isEn ? "Distinguished Verse-Writing Styles:" : "طريقة كتابة وعرض الآيات المميزة:"}
        </div>
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {QURAN_TEXT_STYLES_V77.map((st) => (
            <button
              key={st.id}
              type="button"
              onClick={() => setTextStyle(st.id)}
              className={`shrink-0 flex items-center gap-1 rounded-full px-3 py-1 text-[10px] font-black border transition ${
                textStyle === st.id
                  ? "border-emerald-400 bg-emerald-400 text-slate-950"
                  : "border-white/15 bg-black/40 text-white/75"
              }`}
            >
              <span>{st.icon}</span>
              <span>{isEn ? st.en : st.ar}</span>
            </button>
          ))}
        </div>
      </div>

      {/* V78: Auto-Montage (Fajr / Maghrib / Night) & Golden Voice Visualizer */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 rounded-2xl bg-black/35 border border-white/10 p-2.5">
        <div className="space-y-1.5">
          <div className="text-[10px] font-black text-amber-200">
            🌅 {isEn ? "Auto-Montage Backdrop Transitions:" : "المونتاج التلقائي للخلفيات (الفجر / المغرب / الليل):"}
          </div>
          <div className="flex flex-wrap gap-1">
            {AUTO_MONTAGE_PACKS_V78.map((pack) => (
              <button
                key={pack.id}
                type="button"
                onClick={() => setAutoMontage(pack.id)}
                className={`rounded-xl px-2 py-1 text-[9.5px] font-black border transition ${
                  autoMontage === pack.id
                    ? "bg-amber-400 text-slate-950 border-amber-300"
                    : "bg-black/40 text-white/75 border-white/15"
                }`}
              >
                {pack.icon} {isEn ? pack.en : pack.ar}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="text-[10px] font-black text-emerald-300">
            〰️ {isEn ? "Live Golden Qari Voice Spectrum:" : "موجة صوت القارئ الذهبية المتفاعلة:"}
          </div>
          <div className="flex flex-wrap gap-1">
            {QURAN_VISUALIZER_STYLES_V78.map((vz) => (
              <button
                key={vz.id}
                type="button"
                onClick={() => setVisualizerStyle(vz.id)}
                className={`rounded-xl px-2 py-1 text-[9.5px] font-black border transition ${
                  visualizerStyle === vz.id
                    ? "bg-emerald-400 text-slate-950 border-emerald-300"
                    : "bg-black/40 text-white/75 border-white/15"
                }`}
              >
                {vz.icon} {isEn ? vz.en : vz.ar}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Aspect Ratio + Subtext + Custom Video/Photo BG */}
      <div className="flex flex-wrap items-center gap-1.5">
        {(["9:16", "16:9", "1:1"] as const).map((asp) => (
          <button
            key={asp}
            type="button"
            onClick={() => setAspect(asp)}
            className={`rounded-xl px-2.5 py-1 text-[10px] font-black border ${
              aspect === asp
                ? "bg-amber-400 text-slate-950 border-amber-300"
                : "bg-black/40 text-white/75 border-white/15"
            }`}
          >
            {asp === "9:16" ? "9:16 ريلز" : asp === "16:9" ? "16:9 يوتيوب" : "1:1 مربع"}
          </button>
        ))}

        {(
          [
            { id: "tafsir", ar: "التفسير الميسر", en: "Tafsir" },
            { id: "english", ar: "ترجمة إنجليزية", en: "English" },
            { id: "both", ar: "تفسير + ترجمة معاً", en: "Tafsir + EN" },
            { id: "none", ar: "الآية فقط", en: "Ayah Only" },
          ] as const
        ).map((sm) => (
          <button
            key={sm.id}
            type="button"
            onClick={() => setSubMode(sm.id)}
            className={`rounded-xl px-2.5 py-1 text-[10px] font-black border ${
              subMode === sm.id
                ? "bg-emerald-400 text-slate-950 border-emerald-300"
                : "bg-black/40 text-white/75 border-white/15"
            }`}
          >
            {isEn ? sm.en : sm.ar}
          </button>
        ))}

        <label className="cursor-pointer rounded-xl bg-white/10 border border-white/20 px-2.5 py-1 text-[10px] font-bold text-white">
          🎥 {isEn ? "Upload BG Video/Photo" : "رفع فيديو/صورة خلفية"}
          <input type="file" accept="image/*,video/*" onChange={handleCustomBgUpload} className="hidden" />
        </label>
        {(customImg || customVideo) && (
          <button
            type="button"
            onClick={() => {
              if (customVideo) customVideo.pause();
              setCustomImg(null);
              setCustomVideo(null);
            }}
            className="rounded-xl bg-rose-500/20 border border-rose-400/40 px-2 py-1 text-[10px] font-bold text-rose-200"
          >
            ✕
          </button>
        )}
        <button
          type="button"
          onClick={() => setShowHandle(!showHandle)}
          className={`rounded-xl px-2.5 py-1 text-[10px] font-bold border ${
            showHandle
              ? "bg-white/15 border-amber-400/40 text-amber-200"
              : "bg-black/40 border-white/15 text-white/50"
          }`}
        >
          🏷️ {cleanHandle}
        </button>
        <button
          type="button"
          onClick={() => setShowIntroCard(!showIntroCard)}
          className={`rounded-xl px-2.5 py-1 text-[10px] font-bold border ${
            showIntroCard
              ? "bg-amber-400/20 border-amber-400/50 text-amber-100"
              : "bg-black/40 border-white/15 text-white/55"
          }`}
        >
          🎬 {isEn ? "Surah Intro Card" : "شارة بداية السورة"}
        </button>
        <button
          type="button"
          onClick={() => {
            const nextVal = !spokenBasmalah;
            setSpokenBasmalah(nextVal);
          }}
          className={`rounded-xl px-2.5 py-1 text-[10px] font-bold border ${
            spokenBasmalah
              ? "bg-emerald-400/20 border-emerald-400/50 text-emerald-100"
              : "bg-black/40 border-white/15 text-white/55"
          }`}
        >
          🎙️ {isEn ? "Spoken Basmalah" : "نطق البسملة بصوت القارئ"}
        </button>
        <button
          type="button"
          onClick={downloadQuranCoverPng}
          className="rounded-xl bg-emerald-500/20 border border-emerald-400/45 px-2.5 py-1 text-[10px] font-black text-emerald-200 active:scale-95"
        >
          🖼️ {isEn ? "Save Cover PNG" : "تحميل غلاف PNG"}
        </button>
      </div>

      {/* V79: Pro Typography, Position, Frame Style & Publish Tools */}
      <div className="rounded-2xl bg-black/35 border border-white/10 p-2.5 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-black text-amber-200">
              🔎 {isEn ? "Ayah Size:" : "حجم الخط:"} {Math.round(fontScale * 100)}%
            </span>
            <input
              type="range"
              min={80}
              max={135}
              step={5}
              value={Math.round(fontScale * 100)}
              onChange={(e) => setFontScale(Number(e.target.value) / 100)}
              className="w-24 accent-amber-400"
            />
          </div>

          <div className="flex items-center gap-1">
            {(
              [
                { id: "top", ar: "أعلى", en: "Top" },
                { id: "center", ar: "وسط", en: "Center" },
                { id: "bottom", ar: "أسفل", en: "Bottom" },
              ] as const
            ).map((pos) => (
              <button
                key={pos.id}
                type="button"
                onClick={() => setTextPos(pos.id)}
                className={`rounded-lg px-2 py-0.5 text-[9.5px] font-black border ${
                  textPos === pos.id
                    ? "bg-amber-400 text-slate-950 border-amber-300"
                    : "bg-black/40 text-white/70 border-white/15"
                }`}
              >
                {isEn ? pos.en : pos.ar}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: "ornate", ar: "👑 إطار عثماني", en: "Ornate Frame" },
              { id: "minimal", ar: "▫️ إطار ناعم", en: "Minimal" },
              { id: "none", ar: "🎬 بدون إطار", en: "Frameless" },
            ] as const
          ).map((fr) => (
            <button
              key={fr.id}
              type="button"
              onClick={() => setFrameStyle(fr.id)}
              className={`rounded-xl px-2 py-1 text-[9.5px] font-black border ${
                frameStyle === fr.id
                  ? "bg-emerald-400 text-slate-950 border-emerald-300"
                  : "bg-black/40 text-white/75 border-white/15"
              }`}
            >
              {isEn ? fr.en : fr.ar}
            </button>
          ))}

          <button
            type="button"
            onClick={() => setShowOutroCard(!showOutroCard)}
            className={`rounded-xl px-2 py-1 text-[9.5px] font-bold border ${
              showOutroCard
                ? "bg-amber-400/20 border-amber-400/50 text-amber-100"
                : "bg-black/40 border-white/15 text-white/55"
            }`}
          >
            🤍 {isEn ? "Outro Card" : "شارة النهاية"}
          </button>

          <button
            type="button"
            onClick={() => setCinemaBars(!cinemaBars)}
            className={`rounded-xl px-2 py-1 text-[9.5px] font-bold border ${
              cinemaBars
                ? "bg-amber-400/20 border-amber-400/50 text-amber-100"
                : "bg-black/40 border-white/15 text-white/55"
            }`}
          >
            🎞️ {isEn ? "Cinema Bars" : "أشرطة السينما"}
          </button>

          <button
            type="button"
            onClick={() => setStudioVoiceEq(!studioVoiceEq)}
            className={`rounded-xl px-2 py-1 text-[9.5px] font-bold border ${
              studioVoiceEq
                ? "bg-emerald-400/20 border-emerald-400/50 text-emerald-100"
                : "bg-black/40 border-white/15 text-white/55"
            }`}
          >
            🎙️ {isEn ? "Pure Voice Clarity" : "نقاء صوت القارئ HD"}
          </button>

          <button
            type="button"
            onClick={() => setExportFps(exportFps === 25 ? 30 : 25)}
            className="rounded-xl px-2 py-1 text-[9.5px] font-black border bg-black/40 text-sky-200 border-sky-400/35"
          >
            🎞️ {exportFps}fps
          </button>

          <button
            type="button"
            onClick={() => setExportQuality(exportQuality === "720p" ? "1080p" : "720p")}
            className={`rounded-xl px-2.5 py-1 text-[9.5px] font-black border ${
              exportQuality === "1080p"
                ? "bg-amber-400 text-slate-950 border-amber-300"
                : "bg-black/40 text-amber-200 border-amber-400/35"
            }`}
          >
            ⚡ {exportQuality === "1080p" ? "1080p Full HD" : "720p سريع"}
          </button>

          <button
            type="button"
            disabled={verses.length === 0 || carouselBusy}
            onClick={exportQuranCarousel3SlidesV80}
            className="rounded-xl bg-teal-400/20 border border-teal-400/50 px-2.5 py-1 text-[9.5px] font-black text-teal-200 active:scale-95 disabled:opacity-50"
          >
            📸 {carouselBusy ? "⏳" : isEn ? "3-Slide Carousel PNG" : "تصدير 3 كروت PNG"}
          </button>

          <button
            type="button"
            onClick={copyPublishCaption}
            className="rounded-xl bg-amber-400/20 border border-amber-400/50 px-2.5 py-1 text-[9.5px] font-black text-amber-200 active:scale-95"
          >
            {captionCopied
              ? isEn ? "✅ Caption Copied!" : "✅ تم نسخ الوصف والهاشتاجات!"
              : isEn ? "📋 Copy Viral Caption" : "📋 نسخ وصف وهاشتاجات النشر"}
          </button>
        </div>

        {/* V80 Cinema Color Grading Row */}
        <div className="flex flex-wrap items-center gap-1 pt-1 border-t border-white/10">
          <span className="text-[9.5px] font-black text-amber-200 ml-1">
            🎨 {isEn ? "Color Grade:" : "فلتر الألوان:"}
          </span>
          {QURAN_COLOR_GRADES_V80.map((cg) => (
            <button
              key={cg.id}
              type="button"
              onClick={() => setColorGrade(cg.id)}
              className={`rounded-lg px-2 py-0.5 text-[9.5px] font-bold border ${
                colorGrade === cg.id
                  ? "bg-amber-400 text-slate-950 border-amber-300"
                  : "bg-black/40 text-white/75 border-white/15"
              }`}
            >
              {cg.icon} {isEn ? cg.en : cg.ar}
            </button>
          ))}
        </div>
      </div>

      {/* Live Luxury Animated Canvas Preview */}
      <div className="flex flex-col items-center gap-2.5">
        <canvas
          ref={canvasRef}
          className="max-h-[420px] max-w-full rounded-2xl border border-amber-400/35 shadow-2xl"
        />

        {/* V85: Live Interactive Audio Timeline Scrubber + 1-Tap Mark Clip Start/End */}
        {studioMode === "top100" && previewAudioDur > 0 && (
          <div className="w-full rounded-2xl bg-black/50 border border-amber-400/30 p-2.5 space-y-1.5">
            <div className="flex items-center justify-between text-[10px] font-black text-amber-200">
              <span>🎧 {formatMmSsV85(previewAudioCur)}</span>
              <span>{isEn ? "Scrub to pick exact favorite moment" : "اسحب الشريط لتحديد أجمل لحظة في التلاوة"}</span>
              <span>{formatMmSsV85(previewAudioDur)}</span>
            </div>
            <input
              type="range"
              min={0}
              max={Math.max(1, Math.floor(previewAudioDur))}
              value={Math.floor(previewAudioCur)}
              onChange={(e) => {
                const sec = Number(e.target.value) || 0;
                setPreviewAudioCur(sec);
                if (previewAudioRef.current) previewAudioRef.current.currentTime = sec;
              }}
              className="w-full accent-amber-400"
            />
            <div className="flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => {
                  const s = Math.floor(previewAudioCur);
                  setClipMode("trim");
                  setClipStartSec(s);
                  if (clipEndSec <= s + 5) setClipEndSec(Math.min(Math.floor(previewAudioDur), s + 35));
                }}
                className="rounded-lg bg-amber-400/20 border border-amber-400/45 px-2.5 py-0.5 text-[9.5px] font-black text-amber-200"
              >
                ✂️ {isEn ? "Set Clip Start Here" : "اضبط بداية المقطع هنا"}
              </button>
              <button
                type="button"
                onClick={() => {
                  const e = Math.max(clipStartSec + 5, Math.floor(previewAudioCur));
                  setClipMode("trim");
                  setClipEndSec(e);
                }}
                className="rounded-lg bg-emerald-400/20 border border-emerald-400/45 px-2.5 py-0.5 text-[9.5px] font-black text-emerald-200"
              >
                ✂️ {isEn ? "Set Clip End Here" : "اضبط نهاية المقطع هنا"}
              </button>
            </div>
          </div>
        )}

        {verses.length > 1 && verses.length <= 25 && (
          <div className="flex flex-wrap justify-center gap-1">
            {verses.map((v, idx) => (
              <button
                key={v.numberInSurah}
                type="button"
                onClick={() => {
                  setPreviewIdx(idx);
                  if (studioMode === "ayah_sync" && previewPlaying) playAyahAt(idx, verses);
                }}
                className={`rounded-lg px-2 py-0.5 text-[10px] font-black border ${
                  previewIdx === idx
                    ? "bg-amber-400 text-slate-950 border-amber-300"
                    : "bg-black/40 text-white/75 border-white/15"
                }`}
              >
                {v.numberInSurah === 0 ? "✨ البسملة" : `﴿${toArabicIndicDigitsV76(v.numberInSurah)}﴾`}
              </button>
            ))}
          </div>
        )}

        {/* V83: Smart Estimated Duration & Platform Fit Readiness Badge */}
        <div className="w-full flex flex-wrap items-center justify-center gap-1.5 text-[9.5px] font-bold text-white/80">
          <span className="rounded-full bg-white/10 px-2.5 py-0.5">⏱️ ~{estDurationSec}s</span>
          <span className="rounded-full bg-amber-400/15 text-amber-200 px-2.5 py-0.5">⚡ {exportQuality} • {aspect}</span>
          <span className="rounded-full bg-emerald-500/15 text-emerald-200 px-2.5 py-0.5">
            {estDurationSec <= 30 ? "✅ واتساب + ريلز + تيك توك" : estDurationSec <= 60 ? "✅ ريلز + شورتس + تيك توك" : "✅ يوتيوب + تيك توك"}
          </span>
        </div>

        {/* Action Buttons */}
        <div className="w-full grid grid-cols-2 gap-2">
          <button
            type="button"
            disabled={verses.length === 0 || exporting}
            onClick={togglePreview}
            className="rounded-2xl bg-white/10 border border-amber-400/40 py-2.5 text-xs font-black text-amber-200 active:scale-95 disabled:opacity-50"
          >
            {previewPlaying
              ? isEn
                ? "⏹️ Stop Recitation"
                : "⏹️ إيقاف التلاوة"
              : isEn
              ? "▶️ Preview with Qari"
              : "▶️ استمع وشاهد المعاينة"}
          </button>

          <button
            type="button"
            disabled={verses.length === 0 || exporting}
            onClick={exportQuranVideo}
            className="rounded-2xl bg-gradient-to-r from-emerald-400 via-teal-400 to-amber-400 py-2.5 text-xs font-black text-slate-950 shadow-lg active:scale-95 disabled:opacity-50"
          >
            {exporting
              ? `${exportProgress}% ⏳`
              : isEn
              ? "🎬 Export HD Quran MP4"
              : "🎬 تصدير فيديو القرآن HD"}
          </button>
        </div>

        {exporting && (
          <div className="w-full space-y-1.5">
            <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-emerald-400 to-amber-400 transition-all"
                style={{ width: `${exportProgress}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] font-bold text-amber-200">
              <span>{exportStatus}</span>
              <button
                type="button"
                onClick={() => {
                  abortRef.current = true;
                }}
                className="text-rose-300 underline"
              >
                {isEn ? "Cancel" : "إلغاء"}
              </button>
            </div>
          </div>
        )}

        {exportedUrl && (
          <div className="w-full rounded-2xl bg-emerald-500/15 border border-emerald-400/45 p-3 space-y-2 text-center">
            <div className="text-xs font-black text-emerald-200">{exportStatus}</div>
            <video
              src={exportedUrl}
              controls
              playsInline
              className="mx-auto max-h-64 rounded-xl border border-white/15"
            />
            <a
              href={exportedUrl}
              download={`wamda-quran-s${surahNum}-a${fromAyah}-${toAyah}.${exportedExt}`}
              className="inline-block w-full rounded-xl bg-emerald-400 py-2.5 text-xs font-black text-slate-950 shadow active:scale-95"
            >
              ⬇️ {isEn ? `Download Video (.${exportedExt.toUpperCase()})` : `تحميل الفيديو على موبايلك (.${exportedExt.toUpperCase()})`}
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
