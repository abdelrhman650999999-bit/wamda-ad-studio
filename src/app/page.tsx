"use client";
import { VIRAL_TEMPLATES_V112 } from "../lib/instantDirectorV109";
import React, { useState, useRef, useEffect } from "react";
import dynamic from "next/dynamic";
const WamdaCommerceTitan40 = dynamic(() => import("../components/WamdaCommerceTitan40"), { ssr: false });
const WamdaPowerBar40 = dynamic(() => import("../components/WamdaPowerBar40"), { ssr: false });
const WamdaSessionRecovery40 = dynamic(() => import("../components/WamdaSessionRecovery40"), { ssr: false });
const WamdaMonetizePro30 = dynamic(() => import("../components/WamdaMonetizePro30"), { ssr: false });
const MultiBrandKitBar30 = dynamic(() => import("../components/MultiBrandKitBar30"), { ssr: false });
const WamdaCloudVaultSheet30 = dynamic(() => import("../components/WamdaCloudVaultSheet30"), { ssr: false });
const WamdaProSuiteV100 = dynamic(() => import("../components/WamdaProSuiteV100"), { ssr: false });
const WamdaGenesis20 = dynamic(() => import("../components/WamdaGenesis20"), { ssr: false });
import StudioErrorBoundary from "../components/StudioErrorBoundary";
import {
  WamdaCommandPalette30,
  WamdaThemePickerSheet30,
  WamdaToastBanner30,
  WamdaStudioSkeleton30,
  triggerHaptic,
  WamdaThemeId,
} from "../components/WamdaDesignSystem30";
import {
  Variant,
  ScriptLine,
  AdResult,
  MediaClip,
  ThemeKey,
  SceneKey,
  TabKey,
  PosterFormat,
  DialectKey,
  ViralHook,
  WeekDayPlan,
  CloseReply,
  MockupKey,
  AdLang,
  VideoMode,
  ColorGrade,
  VideoPace,
  COLOR_GRADES,
  AudioMixMode,
  ResultTabKey,
  SavedBrand,
  SEASONS,
  FollowUpMsg,
  NICHE_PRESETS,
  UgcScene,
  UgcPlan,
  AbWinner,
  AdDoctorReport,
  QUICK_OBJECTIONS,
  DIALECTS,
  PlanTier,
  ActivePlan,
  BRAND_COLORS,
  CompetitorReport,
  CampaignPlan,
  SavedCampaign,
  THEMES,
  SCENES,
  VOICES,
  PLANS,
  sanitizeUrl,
  stripForSpeech,
  wrapLines,
} from "../lib/wamdaCoreConfig";
import {
  ProLabCommandBarV101,
  CompetitorCrackerProV101,
  CampaignVaultProV101,
  PricingConversionHeaderV101,
  PricingTrustFooterV101,
} from "../components/WamdaOmniverseModulesV101";
import {
  WamdaBrandLogo,
  IconSparkles,
  IconLayers,
  IconRadar,
  IconFolderVault,
  IconCrown,
  IconFilm,
  IconClapper,
  IconPenBoard,
  IconImageCover,
  IconScript,
  IconTvPlay,
  IconBolt,
  IconCube3D,
  IconPalette,
  IconPortrait,
  IconBookOpen,
  IconPresentation,
  IconMegaphone,
} from "../components/WamdaIcons";

const StudioLazyFallback = () => <WamdaStudioSkeleton30 />;

const LuxuryPortraitStudio = dynamic(() => import("../components/LuxuryPortraitStudio"), { ssr: false, loading: StudioLazyFallback });
const MotionGraphicsStudio = dynamic(() => import("../components/MotionGraphicsStudio"), { ssr: false, loading: StudioLazyFallback });
const CinemaMontageStudio = dynamic(() => import("../components/CinemaMontageStudio"), { ssr: false, loading: StudioLazyFallback });
const TitanPowerSuite = dynamic(() => import("../components/TitanPowerSuite"), { ssr: false, loading: StudioLazyFallback });
const LongFormVideoStudio = dynamic(() => import("../components/LongFormVideoStudio"), { ssr: false, loading: StudioLazyFallback });
const ScriptToMotionStudio = dynamic(() => import("../components/ScriptToMotionStudio"), { ssr: false, loading: StudioLazyFallback });
const CinemaAnimStudioV88 = dynamic(() => import("../components/CinemaAnimStudioV88"), { ssr: false, loading: StudioLazyFallback });
const VideoCoverTitleStudio = dynamic(() => import("../components/VideoCoverTitleStudio"), { ssr: false, loading: StudioLazyFallback });
const WhiteboardAnimationStudio = dynamic(() => import("../components/WhiteboardAnimationStudio"), { ssr: false, loading: StudioLazyFallback });
const AutoPilotEpisodeStudio = dynamic(() => import("../components/AutoPilotEpisodeStudio"), { ssr: false, loading: StudioLazyFallback });
const QuranVideoStudioV76 = dynamic(() => import("../components/QuranVideoStudioV76"), { ssr: false, loading: StudioLazyFallback });
const ScreenNarratorStudio = dynamic(() => import("../components/ScreenNarratorStudio"), { ssr: false, loading: StudioLazyFallback });
const ProductAdReelStudio = dynamic(() => import("../components/ProductAdReelStudio"), { ssr: false, loading: StudioLazyFallback });
const DocsSlidesExamStudio = dynamic(() => import("../components/DocsSlidesExamStudio"), { ssr: false, loading: StudioLazyFallback });

const QuickStartHubV58 = dynamic(() => import("../components/QuickStartHubV58"), { ssr: false });

export default function Home() {
  const [tab, setTab] = useState<TabKey>("studio");

  // Main Studio state
  const [productName, setProductName] = useState("تطبيق أكاديمية الاستماع الأمريكي");
  const [offer, setOffer] = useState("خصم 50% — اشتراك Pro بـ 100 بدلاً من 200");
  const [studioTheme, setStudioTheme] = useState<WamdaThemeId>("gold");
  const [cmdOpen, setCmdOpen] = useState(false);
  const [themeSheetOpen, setThemeSheetOpen] = useState(false);
  const [cloudSheetOpen, setCloudSheetOpen] = useState(false);
  const [uiToast, setUiToast] = useState<string | null>(null);
  const uiToastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const flashUiToast = (msg: string) => {
    setUiToast(msg);
    if (uiToastTimerRef.current) clearTimeout(uiToastTimerRef.current);
    uiToastTimerRef.current = setTimeout(() => setUiToast(null), 2400);
  };

  const applyStudioTheme = (next: WamdaThemeId) => {
    setStudioTheme(next);
    if (typeof document !== "undefined") {
      document.documentElement.dataset.theme = next;
    }
    try {
      localStorage.setItem("wamda_theme_v100", next);
    } catch {}
    const labels: Record<WamdaThemeId, string> = {
      gold: "تم تفعيل الثيم الذهبي الملكي ✨",
      violet: "تم تفعيل الثيم البنفسجي الكوني ✨",
      emerald: "تم تفعيل الثيم الزمردي الهادئ ✨",
      minimal: "تم تفعيل الثيم الأسود الصافي ✨",
    };
    flashUiToast(labels[next]);
  };

  const cycleStudioTheme = () => {
    triggerHaptic("tap");
    setThemeSheetOpen(true);
  };
  useEffect(() => {
    try {
      const saved = localStorage.getItem("wamda_theme_v100") as "gold" | "violet" | "emerald" | "minimal" | null;
      if (saved && ["gold", "violet", "emerald", "minimal"].includes(saved)) {
        setStudioTheme(saved);
        document.documentElement.dataset.theme = saved;
      }
    } catch {}
  }, []);
  const [productLink, setProductLink] = useState(
    "https://com-americanlistening-pro.en.uptodown.com/android"
  );
  const [platform, setPlatform] = useState("TikTok");
  const [angle, setAngle] = useState("عرض لا يُفوّت");
  const [dialect, setDialect] = useState<DialectKey>("egyptian");
  const [hooksLoading, setHooksLoading] = useState(false);
  const [hooksError, setHooksError] = useState("");
  const [viralHooks, setViralHooks] = useState<ViralHook[]>([]);
  const [landingReadyMsg, setLandingReadyMsg] = useState("");

  // V14 ULTRA state: Carousel + 7-Day Calendar + Objection Closer + Profit Calculator
  const [carouselSlides, setCarouselSlides] = useState<string[]>([]);
  const [carouselLoading, setCarouselLoading] = useState(false);
  const [weekPlan, setWeekPlan] = useState<WeekDayPlan[]>([]);
  const [weekLoading, setWeekLoading] = useState(false);
  const [weekError, setWeekError] = useState("");
  const [customerMsg, setCustomerMsg] = useState("");
  const [closeLoading, setCloseLoading] = useState(false);
  const [closeError, setCloseError] = useState("");
  const [closeReply, setCloseReply] = useState<CloseReply | null>(null);
  const [calcOpen, setCalcOpen] = useState(false);
  const [calcPrice, setCalcPrice] = useState("250");
  const [calcCost, setCalcCost] = useState("80");
  const [calcAdBudget, setCalcAdBudget] = useState("300");

  // V15 GOD MODE state: Autopilot, Vision Product-to-Ad, Live Social Mockup, AI Ad Doctor, Viral Referral
  const [autopilotRunning, setAutopilotRunning] = useState(false);
  const [autopilotStep, setAutopilotStep] = useState("");
  const [visionLoading, setVisionLoading] = useState(false);
  const [visionMsg, setVisionMsg] = useState("");
  const [showMockup, setShowMockup] = useState(true);
  const [mockupPlatform, setMockupPlatform] = useState<MockupKey>("tiktok");
  const [doctorLoading, setDoctorLoading] = useState(false);
  const [doctorError, setDoctorError] = useState("");
  const [doctorReport, setDoctorReport] = useState<AdDoctorReport | null>(null);
  const [refClaimed, setRefClaimed] = useState(false);

  // V16 TITAN state: UGC Director, AI A/B Winner Predictor, Client PDF Report, Vault Analytics Search
  const [ugcLoading, setUgcLoading] = useState(false);
  const [ugcError, setUgcError] = useState("");
  const [ugcPlan, setUgcPlan] = useState<UgcPlan | null>(null);
  const [abLoading, setAbLoading] = useState(false);
  const [abError, setAbError] = useState("");
  const [abWinner, setAbWinner] = useState<AbWinner | null>(null);
  const [reportSavedMsg, setReportSavedMsg] = useState("");
  const [vaultQuery, setVaultQuery] = useState("");
  const [vaultPlatFilter, setVaultPlatFilter] = useState("ALL");

  // V17 INFINITY state: Language, Niche, Video Mode (Karaoke + Before/After), Follow-up Sequence, Cloud License & Pay Link
  const [adLang, setAdLang] = useState<AdLang>("ar");
  const isEn = adLang === "en";
  const [editorPreset, setEditorPreset] = useState<"capcut" | "apple" | "cinema">("capcut");
  const [sfxPack, setSfxPack] = useState<"hollywood" | "viral" | "apple">("hollywood");
  const [videoAspect, setVideoAspect] = useState<"9:16" | "1:1" | "16:9">("9:16");
  const [watermarkHandle, setWatermarkHandle] = useState("");
  const [dialogueLines, setDialogueLines] = useState<Array<{ speaker: string; voice: string; text: string }>>([]);
  const [dialogueLoading, setDialogueLoading] = useState(false);
  const [dialogueAudioLoading, setDialogueAudioLoading] = useState(false);
  const [retentionAudit, setRetentionAudit] = useState<{
    hookScore: number;
    holdScore: number;
    ctaScore: number;
    verdict: string;
    boostedScript: string;
  } | null>(null);
  const [retentionLoading, setRetentionLoading] = useState(false);
  // V24 QUANTUM: UGC Face-Cam Presenter + Caption Styles/Position + Viral Thumbnail + AI Director Chat
  const [presenterUrl, setPresenterUrl] = useState("");
  const [presenterKind, setPresenterKind] = useState<"image" | "video" | "">("");
  const [presenterLayout, setPresenterLayout] = useState<"bubble" | "split">("bubble");
  const [captionStyle, setCaptionStyle] = useState<"hormozi" | "glass" | "neon">("hormozi");
  const [captionPos, setCaptionPos] = useState<"bottom" | "middle" | "top">("bottom");
  const [directorQ, setDirectorQ] = useState("");
  const [directorAns, setDirectorAns] = useState("");
  const [directorLoading, setDirectorLoading] = useState(false);
  // V25 SINGULARITY: Live Video Scarcity Timer + 5-Platform Pack + Offer Architect + Comment Magnet
  const [showScarcityTimer, setShowScarcityTimer] = useState(true);
  const [multiPack, setMultiPack] = useState<Record<string, string> | null>(null);
  const [multiPackLoading, setMultiPackLoading] = useState(false);
  const [grandOffers, setGrandOffers] = useState<Array<{ badge: string; headline: string; why: string }>>([]);
  const [offersLoading, setOffersLoading] = useState(false);
  const [commentMagnet, setCommentMagnet] = useState<{ pinned: string[]; replies: Array<{ comment: string; reply: string }> } | null>(null);
  const [commentLoading, setCommentLoading] = useState(false);
  const [showProTools, setShowProTools] = useState(false);
  // V27 OMEGA: Built-in Studio Mic Recorder + A/B Hook Switcher + Studio Broadcast Mastering + SRT Export
  const [micRecording, setMicRecording] = useState(false);
  const micRecRef = useRef<MediaRecorder | null>(null);
  const micChunksRef = useRef<Blob[]>([]);

  // V28 INFINITY TITANIUM: Cinema Particles + Luxury End-Card + AI Scene Director + Viral Remixer + Visual Timeline
  const [cinemaParticles, setCinemaParticles] = useState(true);
  const [cinemaEndCard, setCinemaEndCard] = useState(true);
  const [magicDirecting, setMagicDirecting] = useState(false);
  const [magicDirectorMsg, setMagicDirectorMsg] = useState("");
  const [storyboard, setStoryboard] = useState<{
    hookScore?: number;
    recommendedRecipe?: string;
    scenes: Array<{
      time: string;
      shotTitle: string;
      visualDirection: string;
      onScreenText: string;
      voiceLine: string;
    }>;
    fullVoiceover: string;
  } | null>(null);
  const [storyboardLoading, setStoryboardLoading] = useState(false);
  const [remixSource, setRemixSource] = useState("");
  const [remixResult, setRemixResult] = useState<{
    viralFormula: string;
    remixes: Array<{ angle: string; hook: string; script: string }>;
  } | null>(null);
  const [remixLoading, setRemixLoading] = useState(false);

  // V29 GODMODE APEX: Live Motion Preview Player + Full HD 1080p + Social Proof Popups + Brand DNA + Launch Kit (#23) + Profit Advisor (#24)
  const [videoQuality, setVideoQuality] = useState<"720p" | "1080p">("720p");
  const [focusMode, setFocusMode] = useState(true);
  const [photoStudioTab, setPhotoStudioTab] = useState<"autopilot" | "screennarrator" | "whiteboard" | "videocover" | "scriptmotion" | "productad" | "docssuite" | "quran" | "longvideo" | "titan" | "montage" | "motion" | "portrait" | "product">("montage");
  const [showBrandToolsV106, setShowBrandToolsV106] = useState(false);
  const [showOnboardingV107, setShowOnboardingV107] = useState(false);
  const [heroDirectorPromptV109, setHeroDirectorPromptV109] = useState("");
  const [heroMicActiveV111, setHeroMicActiveV111] = useState(false);

  const handleHeroMicV111 = () => {
    if (typeof window === "undefined") return;
    const SR =
      (window as unknown as { SpeechRecognition?: new () => unknown; webkitSpeechRecognition?: new () => unknown })
        .SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => unknown }).webkitSpeechRecognition;
    if (!SR) return;
    try {
      const rec = new SR() as {
        lang: string;
        interimResults: boolean;
        onstart: () => void;
        onend: () => void;
        onerror: () => void;
        onresult: (ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
        start: () => void;
      };
      rec.lang = isEn ? "en-US" : "ar-EG";
      rec.interimResults = false;
      rec.onstart = () => setHeroMicActiveV111(true);
      rec.onend = () => setHeroMicActiveV111(false);
      rec.onerror = () => setHeroMicActiveV111(false);
      rec.onresult = (ev) => {
        const spoken = ev.results?.[0]?.[0]?.transcript?.trim();
        if (spoken) setHeroDirectorPromptV109(spoken);
      };
      rec.start();
    } catch {
      setHeroMicActiveV111(false);
    }
  };
  const [heroDirectorVibeV109, setHeroDirectorVibeV109] = useState<"luxury" | "dawah" | "edu" | "viral">("luxury");
  const [showSpotlightV109, setShowSpotlightV109] = useState(false);
  const [spotlightQueryV109, setSpotlightQueryV109] = useState("");

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setShowSpotlightV109((v) => !v);
      } else if (e.key === "Escape") {
        setShowSpotlightV109(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const launchHeroDirectorV109 = () => {
    triggerHaptic("tap");
    try {
      sessionStorage.setItem(
        "wamda_v109_pending_director",
        JSON.stringify({
          prompt: heroDirectorPromptV109.trim(),
          vibe: heroDirectorVibeV109,
        })
      );
    } catch {
      // ignore
    }
    setPhotoStudioTab("montage");
    setTab("photoshoot");
  };

  useEffect(() => {
    try {
      if (typeof window !== "undefined" && !localStorage.getItem("wamda_v108_onboarded")) {
        setShowOnboardingV107(true);
      }
    } catch {
      // ignore
    }
  }, []);

  const finishOnboardingV107 = (targetStudio?: "montage" | "quran" | "whiteboard" | "productad") => {
    try {
      localStorage.setItem("wamda_v108_onboarded", "1");
    } catch {
      // ignore
    }
    setShowOnboardingV107(false);
    if (targetStudio) {
      triggerHaptic("tap");
      setPhotoStudioTab(targetStudio);
      setTab("photoshoot");
    }
  };
  const [showMoreStudios, setShowMoreStudios] = useState(false);
  const [useClassicMotionV88, setUseClassicMotionV88] = useState(false);
  const [socialProofPopups, setSocialProofPopups] = useState(true);
  const [previewPlaying, setPreviewPlaying] = useState(false);
  const [previewTick, setPreviewTick] = useState(0);
  const [brandDnaMsg, setBrandDnaMsg] = useState("");
  const [socialPackCopied, setSocialPackCopied] = useState(false);
  const [launchKitLoading, setLaunchKitLoading] = useState(false);
  const [launchKit, setLaunchKit] = useState<{
    audience: { ageAndProfile: string; topPainPoints: string[]; bestPostingTimes: string };
    mediaBuying: { dailyBudgetPlan: string; targetingInterests: string[]; killOrScaleRule: string };
    landingPage: { headline: string; subheadline: string; bullets: string[]; guaranteeBadge: string };
    dmCloser: Array<{ step: string; message: string }>;
  } | null>(null);
  const [profitLoading, setProfitLoading] = useState(false);
  const [profitAdvice, setProfitAdvice] = useState<{
    verdict: string;
    upsellIdea: string;
    scalingLadder: string[];
    stopLossRule: string;
    metrics?: { price: number; cost: number; margin: number; breakEvenRoas: number; maxCpa: number; dailyBudget: number };
  } | null>(null);

  useEffect(() => {
    if (!previewPlaying) return;
    const id = window.setInterval(() => {
      setPreviewTick((t) => (t + 1) % 3000);
    }, 150);
    return () => window.clearInterval(id);
  }, [previewPlaying]);

  const switchAppLang = (lang: AdLang) => {
    setAdLang(lang);
    try {
      localStorage.setItem("wamda_lang", lang);
    } catch {}
    if (lang === "en" && productName === "تطبيق أكاديمية الاستماع الأمريكي") {
      setProductName("American Listening Pro App");
      setOffer("50% OFF — Pro Plan for $5 instead of $10");
    } else if (lang === "ar" && productName === "American Listening Pro App") {
      setProductName("تطبيق أكاديمية الاستماع الأمريكي");
      setOffer("خصم 50% — اشتراك Pro بـ 100 بدلاً من 200");
    }
  };
  const [activeNiche, setActiveNiche] = useState("");
  const [videoMode, setVideoMode] = useState<VideoMode>("cinema");
  const [karaokeEnabled, setKaraokeEnabled] = useState(true);
  const [colorGrade, setColorGrade] = useState<ColorGrade>("vivid");
  const [videoPace, setVideoPace] = useState<VideoPace>("fast");
  const [showWaveform, setShowWaveform] = useState(true);
  const [introSlam, setIntroSlam] = useState(true);
  const [motionStickers, setMotionStickers] = useState(true);

  // V18: Smart Screen-Recording Audio Mixer (ZERO MUSIC!)
  const [keepClipAudio, setKeepClipAudio] = useState(true);
  const [audioMixMode, setAudioMixMode] = useState<AudioMixMode>("ducking");
  const [clipVolume, setClipVolume] = useState(85);
  const [voiceVolume, setVoiceVolume] = useState(95);

  // V18: QR Code on Posters, Multi-Brand Agency Switcher, Seasonal Booster
  const [includeQr, setIncludeQr] = useState(true);
  const [savedBrands, setSavedBrands] = useState<SavedBrand[]>([]);
  const [activeSeason, setActiveSeason] = useState("");
  const [resultTab, setResultTab] = useState<ResultTabKey>("ad");
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [followLoading, setFollowLoading] = useState(false);
  const [followError, setFollowError] = useState("");
  const [followMsgs, setFollowMsgs] = useState<FollowUpMsg[]>([]);
  const [ownerPayLink, setOwnerPayLink] = useState("");
  const [cloudActive, setCloudActive] = useState(false);
  const [clips, setClips] = useState<MediaClip[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<AdResult | null>(null);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [theme, setTheme] = useState<ThemeKey>("neon");
  const [copied, setCopied] = useState(false);

  // V11: URL-to-Ad & Brand Kit state
  const [scraping, setScraping] = useState(false);
  const [scrapeMsg, setScrapeMsg] = useState("");
  const [brandLogo, setBrandLogo] = useState("");
  const [brandColor, setBrandColor] = useState("");
  const [brandKitOpen, setBrandKitOpen] = useState(false);

  // Campaign Strategist state (V10)
  const [planLoading, setPlanLoading] = useState(false);
  const [planError, setPlanError] = useState("");
  const [campaignPlan, setCampaignPlan] = useState<CampaignPlan | null>(null);
  const [copiedTag, setCopiedTag] = useState("");

  // Human Voiceover state (V10)
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [voiceId, setVoiceId] = useState(VOICES[0].id);
  const [voiceScript, setVoiceScript] = useState("");
  const [voiceLoading, setVoiceLoading] = useState(false);
  const [voiceAudioUrl, setVoiceAudioUrl] = useState("");
  const [voiceError, setVoiceError] = useState("");
  const voiceBytesRef = useRef<{ key: string; bytes: ArrayBuffer } | null>(null);

  // Cinema Video state (pure SFX + Human Voiceover — ZERO MUSIC)
  const [rendering, setRendering] = useState(false);
  const [renderProgress, setRenderProgress] = useState(0);
  const [renderStatus, setRenderStatus] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [videoExt, setVideoExt] = useState<"mp4" | "webm">("mp4");

  // Photoshoot Studio state
  const [photoSrc, setPhotoSrc] = useState("");
  const [scene, setScene] = useState<SceneKey>("marble");
  const [removeBg, setRemoveBg] = useState(true);
  const [badgeText, setBadgeText] = useState("خصم 50%");
  const [studioOutputUrl, setStudioOutputUrl] = useState("");
  const [photoRendering, setPhotoRendering] = useState(false);
  const [addedToMontage, setAddedToMontage] = useState(false);

  // Competitor Cracker state
  const [compPreview, setCompPreview] = useState("");
  const [compBase64, setCompBase64] = useState("");
  const [compMime, setCompMime] = useState("");
  const [compProduct, setCompProduct] = useState("");
  const [compOffer, setCompOffer] = useState("");
  const [cracking, setCracking] = useState(false);
  const [crackErr, setCrackErr] = useState("");
  const [compReport, setCompReport] = useState<CompetitorReport | null>(null);

  // Campaign Vault state (V10)
  const [vault, setVault] = useState<SavedCampaign[]>([]);

  // Monetization & Secret Admin Panel state (V10)
  const [currency, setCurrency] = useState<"EGP" | "USD">("EGP");
  const [checkoutPlan, setCheckoutPlan] = useState<(typeof PLANS)[0] | null>(null);
  const [freeLeft, setFreeLeft] = useState(3);
  const [isPro, setIsPro] = useState(false);
  const [activePlan, setActivePlan] = useState<ActivePlan | null>(null);
  const [promoCode, setPromoCode] = useState("");
  const [promoMsg, setPromoMsg] = useState("");

  // Admin state
  const [showAdminGate, setShowAdminGate] = useState(false);
  const [logoTaps, setLogoTaps] = useState(0);
  const [adminPin, setAdminPin] = useState("");
  const [adminUnlocked, setAdminUnlocked] = useState(false);
  const [ownerWhatsApp, setOwnerWhatsApp] = useState("201098872363");
  const [ownerVodafone, setOwnerVodafone] = useState("01098872363");
  const [ownerInstaPay, setOwnerInstaPay] = useState("01098872363");
  const [customCodes, setCustomCodes] = useState<string[]>([]);
  const [adminSavedMsg, setAdminSavedMsg] = useState("");

  useEffect(() => {
    try {
      const savedPlanRaw = localStorage.getItem("wamda_plan_v12");
      if (savedPlanRaw) {
        const parsed: ActivePlan = JSON.parse(savedPlanRaw);
        const notExpired = !parsed.expiresAt || Date.now() < parsed.expiresAt;
        const hasQuota = parsed.remaining === null || parsed.remaining > 0;
        if (notExpired && hasQuota) {
          setActivePlan(parsed);
          setIsPro(true);
        } else {
          setActivePlan(parsed);
          setIsPro(false);
        }
      } else if (localStorage.getItem("wamda_pro") === "1") {
        const migrated: ActivePlan = {
          tier: "lifetime",
          name: "مدى الحياة VIP",
          remaining: null,
          expiresAt: null,
          code: "VIP",
        };
        setActivePlan(migrated);
        setIsPro(true);
      }
    } catch {}
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get("admin") === "2026") {
        setShowAdminGate(true);
        setAdminUnlocked(true);
        setTab("pricing");
      }
    } catch {}
    const savedLeft = localStorage.getItem("wamda_free_left");
    if (savedLeft !== null) setFreeLeft(Math.max(0, parseInt(savedLeft, 10) || 0));

    try {
      const hist = JSON.parse(localStorage.getItem("wamda_history_v10") || "[]");
      if (Array.isArray(hist)) setVault(hist);
    } catch {}

    try {
      const cfg = JSON.parse(localStorage.getItem("wamda_pay_cfg") || "{}");
      if (cfg.wa && cfg.wa !== "201098872363") setOwnerWhatsApp(cfg.wa);
      if (cfg.vf && cfg.vf !== "01098872363") setOwnerVodafone(cfg.vf);
      if (cfg.ip && cfg.ip !== "01098872363") setOwnerInstaPay(cfg.ip);
      if (cfg.payLink) setOwnerPayLink(cfg.payLink);
    } catch {}
    fetch("/api/license", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "status" }),
    })
      .then((r) => r.json())
      .then((d) => {
        if (d?.cloudEnabled) setCloudActive(true);
      })
      .catch(() => {});

    try {
      const codes = JSON.parse(localStorage.getItem("wamda_admin_codes") || "[]");
      if (Array.isArray(codes)) setCustomCodes(codes);
    } catch {}

    try {
      const savedLogo = localStorage.getItem("wamda_brand_logo") || "";
      if (savedLogo) setBrandLogo(savedLogo);
      const savedColor = localStorage.getItem("wamda_brand_color") || "";
      if (savedColor) setBrandColor(savedColor);
      setRefClaimed(localStorage.getItem("wamda_ref_claimed") === "1");
      const sb = JSON.parse(localStorage.getItem("wamda_brands_v18") || "[]");
      if (Array.isArray(sb)) setSavedBrands(sb);
    } catch {}
  }, []);

  // V11: URL-to-Ad auto-fill handler
  const scrapeFromUrl = async () => {
    const target = productLink.trim();
    if (!target) {
      setScrapeMsg("⚠️ الصق رابط المنتج أو التطبيق الأول");
      return;
    }
    setScraping(true);
    setScrapeMsg("");
    try {
      const res = await fetch("/api/scrape-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: target }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "تعذر سحب البيانات");
      if (data.productName) setProductName(data.productName);
      if (data.offer) setOffer(data.offer);
      if (data.angle) setAngle(data.angle);
      setScrapeMsg("✅ تم سحب اسم المنتج والعرض من الرابط تلقائياً!");
      setTimeout(() => setScrapeMsg(""), 3500);
    } catch (err: unknown) {
      setScrapeMsg(
        err instanceof Error ? `⚠️ ${err.message}` : "⚠️ تعذر قراءة الرابط"
      );
    } finally {
      setScraping(false);
    }
  };

  // V11: Brand Kit logo uploader (auto-resized to <=256px PNG for safe localStorage)
  const handleBrandLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => {
      const im = new Image();
      im.onload = () => {
        const maxSide = 256;
        const sc = Math.min(1, maxSide / Math.max(im.width, im.height));
        const cw = Math.max(1, Math.round(im.width * sc));
        const ch = Math.max(1, Math.round(im.height * sc));
        const c = document.createElement("canvas");
        c.width = cw;
        c.height = ch;
        const cctx = c.getContext("2d");
        if (cctx) {
          cctx.drawImage(im, 0, 0, cw, ch);
          const dataUrl = c.toDataURL("image/png");
          setBrandLogo(dataUrl);
          try {
            localStorage.setItem("wamda_brand_logo", dataUrl);
          } catch {}
        }
      };
      im.src = String(reader.result || "");
    };
    reader.readAsDataURL(f);
    e.target.value = "";
  };

  const saveCurrentBrandProfile = () => {
    const label = productName.trim().slice(0, 28) || "براند جديد";
    const entry: SavedBrand = {
      id: `br-${Date.now()}`,
      name: label,
      logo: brandLogo,
      color: brandColor,
      link: productLink,
    };
    setSavedBrands((prev) => {
      const next = [entry, ...prev.filter((b) => b.name !== label)].slice(0, 10);
      try {
        localStorage.setItem("wamda_brands_v18", JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const loadBrandProfile = (b: SavedBrand) => {
    setProductName(b.name);
    setBrandLogo(b.logo);
    setBrandColor(b.color);
    if (b.link) setProductLink(b.link);
    try {
      if (b.logo) localStorage.setItem("wamda_brand_logo", b.logo);
      if (b.color) localStorage.setItem("wamda_brand_color", b.color);
    } catch {}
  };

  const deleteBrandProfile = (id: string) => {
    setSavedBrands((prev) => {
      const next = prev.filter((b) => b.id !== id);
      try {
        localStorage.setItem("wamda_brands_v18", JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const applySeason = (seasonId: string) => {
    setActiveSeason(seasonId);
    if (seasonId && !offer.includes(seasonId)) {
      setOffer((prev) => (prev.trim() ? `${seasonId} — ${prev.trim()}` : `${seasonId} — خصم لفترة محدودة`));
    }
  };

  const loadQrImage = async (targetUrl: string): Promise<HTMLImageElement | null> => {
    if (!includeQr || !targetUrl) return null;
    return await new Promise<HTMLImageElement | null>((resolve) => {
      const im = new Image();
      im.crossOrigin = "anonymous";
      const timer = setTimeout(() => resolve(null), 3500);
      im.onload = () => {
        clearTimeout(timer);
        resolve(im);
      };
      im.onerror = () => {
        clearTimeout(timer);
        resolve(null);
      };
      im.src = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&margin=6&data=${encodeURIComponent(
        targetUrl
      )}`;
    });
  };

  const downloadComparisonPoster = async () => {
    if (!activeVariant) return;
    const t = THEMES[theme];
    const accent = brandColor || t.accent;
    const W = 1080;
    const H = 1350;
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, t.bg1);
    g.addColorStop(1, t.bg2);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    const logoImg = await loadBrandLogoImage();
    if (logoImg) drawLogoBadge(ctx, logoImg, 54, 48, 108);

    ctx.direction = adLang === "en" ? "ltr" : "rtl";
    ctx.textAlign = "center";
    ctx.fillStyle = t.text;
    ctx.font = "bold 52px sans-serif";
    ctx.fillText(
      adLang === "en" ? "Why Choose Us?" : "ليه تختار منتجنا عن غيره؟",
      W / 2,
      145
    );
    ctx.fillStyle = t.badge;
    ctx.font = "bold 34px sans-serif";
    ctx.fillText(productName.slice(0, 36), W / 2, 205);

    // Two columns: Our Product (Right in RTL) vs Others (Left in RTL)
    // Right Card (Winner)
    ctx.fillStyle = "rgba(16, 185, 129, 0.16)";
    ctx.beginPath();
    ctx.roundRect(560, 260, 460, 740, 32);
    ctx.fill();
    ctx.strokeStyle = "#34d399";
    ctx.lineWidth = 4;
    ctx.stroke();

    // Left Card (Others)
    ctx.fillStyle = "rgba(244, 63, 94, 0.12)";
    ctx.beginPath();
    ctx.roundRect(60, 260, 460, 740, 32);
    ctx.fill();
    ctx.strokeStyle = "rgba(251, 113, 133, 0.5)";
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.font = "bold 36px sans-serif";
    ctx.fillStyle = "#4ade80";
    ctx.fillText(adLang === "en" ? "✅ OUR PRODUCT" : "✅ منتجنا", 790, 335);
    ctx.fillStyle = "#fb7185";
    ctx.fillText(adLang === "en" ? "❌ OTHERS" : "❌ البدائل العادية", 290, 335);

    const pros = adLang === "en"
      ? [
          "Instant real results",
          offer.slice(0, 28) || "Best value offer",
          "Premium quality & support",
          "Fast & easy experience",
        ]
      : [
          "نتائج سريعة ومضمونة",
          offer.slice(0, 28) || "أقوى قيمة مقابل السعر",
          "جودة عالية وتجربة سهلة",
          "دعم فوري وثقة كاملة",
        ];
    const cons = adLang === "en"
      ? [
          "Slow or unclear results",
          "Overpriced with hidden fees",
          "Complicated & frustrating",
          "No real guarantee",
        ]
      : [
          "نتائج بطيئة وغير مضمونة",
          "أسعار عالية بدون قيمة",
          "تجربة معقدة ومضيعة للوقت",
          "بدون دعم أو متابعة",
        ];

    ctx.font = "bold 28px sans-serif";
    pros.forEach((txt, i) => {
      const yPos = 450 + i * 135;
      ctx.fillStyle = "#ecfdf5";
      wrapLines(ctx, `✓ ${txt}`, 400).slice(0, 2).forEach((ln, li) => {
        ctx.fillText(ln, 790, yPos + li * 38);
      });
    });
    cons.forEach((txt, i) => {
      const yPos = 450 + i * 135;
      ctx.fillStyle = "rgba(255,228,230,0.8)";
      wrapLines(ctx, `✕ ${txt}`, 400).slice(0, 2).forEach((ln, li) => {
        ctx.fillText(ln, 290, yPos + li * 38);
      });
    });

    // CTA
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.roundRect(190, 1065, 700, 96, 48);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 40px sans-serif";
    ctx.fillText(activeVariant.cta.slice(0, 28), W / 2, 1127);

    if (cleanLink) {
      ctx.fillStyle = t.badge;
      ctx.font = "bold 26px sans-serif";
      ctx.fillText(cleanLink.replace(/^https?:\/\//, "").slice(0, 48), W / 2, 1230);
    }

    const qrImg = await loadQrImage(cleanLink);
    if (qrImg) {
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.roundRect(54, 1170, 130, 130, 18);
      ctx.fill();
      ctx.drawImage(qrImg, 62, 1178, 114, 114);
    }

    const a = document.createElement("a");
    a.download = `wamda-compare-${Date.now()}.png`;
    a.href = canvas.toDataURL("image/png");
    a.click();
  };

  const clearBrandLogo = () => {
    setBrandLogo("");
    try {
      localStorage.removeItem("wamda_brand_logo");
    } catch {}
  };

  const selectBrandColor = (val: string) => {
    setBrandColor(val);
    try {
      if (val) localStorage.setItem("wamda_brand_color", val);
      else localStorage.removeItem("wamda_brand_color");
    } catch {}
  };

  const loadBrandLogoImage = async (): Promise<HTMLImageElement | null> => {
    if (!brandLogo) return null;
    return await new Promise<HTMLImageElement | null>((resolve) => {
      const im = new Image();
      im.onload = () => resolve(im);
      im.onerror = () => resolve(null);
      im.src = brandLogo;
    });
  };

  const drawLogoBadge = (
    ctx: CanvasRenderingContext2D,
    logo: HTMLImageElement,
    x: number,
    y: number,
    size: number
  ) => {
    ctx.save();
    ctx.fillStyle = "rgba(10, 8, 20, 0.72)";
    ctx.beginPath();
    ctx.roundRect(x, y, size, size, Math.round(size * 0.24));
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.28)";
    ctx.lineWidth = 2.5;
    ctx.stroke();
    const pad = Math.round(size * 0.14);
    const maxInner = size - pad * 2;
    const sc = Math.min(maxInner / logo.naturalWidth, maxInner / logo.naturalHeight);
    const dw = logo.naturalWidth * sc;
    const dh = logo.naturalHeight * sc;
    ctx.drawImage(logo, x + (size - dw) / 2, y + (size - dh) / 2, dw, dh);
    ctx.restore();
  };

  const saveCampaignToVault = (pName: string, pOffer: string, pLink: string, pPlat: string, data: AdResult) => {
    const entry: SavedCampaign = {
      id: `cmp-${Date.now()}`,
      createdAt: new Date().toLocaleDateString("ar-EG", {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }),
      productName: pName,
      offer: pOffer,
      productLink: pLink,
      platform: pPlat,
      result: data,
    };
    setVault((prev) => {
      const next = [entry, ...prev].slice(0, 25);
      localStorage.setItem("wamda_history_v10", JSON.stringify(next));
      return next;
    });
  };

  const deleteFromVault = (id: string) => {
    setVault((prev) => {
      const next = prev.filter((c) => c.id !== id);
      localStorage.setItem("wamda_history_v10", JSON.stringify(next));
      return next;
    });
  };

  const loadFromVault = (item: SavedCampaign) => {
    setProductName(String(item.productName || ""));
    setOffer(String(item.offer || ""));
    setProductLink(String(item.productLink || ""));
    setPlatform(String(item.platform || "TikTok"));
    setResult(item.result);
    setSelectedIdx(0);
    setCampaignPlan(null);
    setViralHooks([]);
    setHooksError("");
    setCarouselSlides([]);
    setWeekPlan([]);
    setWeekError("");
    setDoctorReport(null);
    setDoctorError("");
    setUgcPlan(null);
    setUgcError("");
    setAbWinner(null);
    setAbError("");
    setFollowMsgs([]);
    setFollowError("");
    const scriptText = (item.result.videoScript || []).map((s) => s.text).join(" . ");
    setVoiceScript(stripForSpeech(scriptText || item.result.variants?.[0]?.title || ""));
    setTab("studio");
  };

  const handleUploadClips = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    const remaining = Math.max(0, 6 - clips.length);
    const picked = files.slice(0, remaining).map((f) => ({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      url: URL.createObjectURL(f),
      type: (f.type.startsWith("video/") ? "video" : "image") as "image" | "video",
      name: f.name,
    }));
    setClips((prev) => [...prev, ...picked]);
    e.target.value = "";
  };

  const moveClip = (idx: number, dir: -1 | 1) => {
    setClips((prev) => {
      const next = [...prev];
      const target = idx + dir;
      if (target < 0 || target >= next.length) return prev;
      const tmp = next[idx];
      next[idx] = next[target];
      next[target] = tmp;
      return next;
    });
  };

  const removeClip = (id: string) => {
    setClips((prev) => prev.filter((c) => c.id !== id));
  };

  const generateAd = async () => {
    if (!productName.trim()) {
      setError("اكتب اسم المنتج أو التطبيق الأول");
      return;
    }
    const planExpired = Boolean(activePlan?.expiresAt && Date.now() >= activePlan.expiresAt);
    const planOut = Boolean(activePlan && activePlan.remaining !== null && activePlan.remaining <= 0);
    const hasActivePaidPlan = Boolean(activePlan && !planExpired && !planOut);

    if (!hasActivePaidPlan && freeLeft <= 0) {
      setError(
        planExpired
          ? "انتهت مدة باقتك الشهرية — جدّد اشتراكك أو فعّل باقة مدى الحياة"
          : planOut
          ? "استهلكت رصيد حملات باقتك — جدّد أو رقّي لباقة أعلى"
          : "انتهى الرصيد المجاني — اختر باقتك للمتابعة"
      );
      setTab("pricing");
      return;
    }
    setError("");
    setLoading(true);
    setVideoUrl("");
    setCampaignPlan(null);
    setVoiceAudioUrl("");
    voiceBytesRef.current = null;

    try {
      const res = await fetch("/api/generate-ad", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productName, offer, platform, angle, dialect, adLang }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "فشل توليد الإعلان");
      setResult(data);
      setSelectedIdx(0);

      const scriptFromVideo = Array.isArray(data.videoScript)
        ? data.videoScript.map((s: ScriptLine) => s.text).join(" . ")
        : "";
      const firstVar = data.variants?.[0];
      const fallbackSpeech = firstVar
        ? `${firstVar.title} . ${firstVar.body} . ${firstVar.cta}`
        : productName;
      setVoiceScript(stripForSpeech(scriptFromVideo || fallbackSpeech));

      saveCampaignToVault(productName, offer, productLink, platform, data);

      if (activePlan && (!activePlan.expiresAt || Date.now() < activePlan.expiresAt)) {
        if (activePlan.remaining !== null) {
          const nextRem = Math.max(0, activePlan.remaining - 1);
          const updatedPlan: ActivePlan = { ...activePlan, remaining: nextRem };
          setActivePlan(updatedPlan);
          localStorage.setItem("wamda_plan_v12", JSON.stringify(updatedPlan));
          if (nextRem <= 0) setIsPro(false);
        }
      } else {
        const nextLeft = Math.max(0, freeLeft - 1);
        setFreeLeft(nextLeft);
        localStorage.setItem("wamda_free_left", String(nextLeft));
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "حدث خطأ غير متوقع");
    } finally {
      setLoading(false);
    }
  };

  const generateViralHooks = async () => {
    setHooksLoading(true);
    setHooksError("");
    try {
      const res = await fetch("/api/viral-hooks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productName, offer, platform, dialect, adLang }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "تعذر توليد الهوكات");
      setViralHooks(Array.isArray(data.hooks) ? data.hooks : []);
    } catch (err: unknown) {
      setHooksError(err instanceof Error ? err.message : "حدث خطأ غير متوقع");
    } finally {
      setHooksLoading(false);
    }
  };

  const applyViralHook = (hookText: string) => {
    if (!result) return;
    const nextVariants = result.variants.map((v, i) =>
      i === selectedIdx ? { ...v, title: hookText } : v
    );
    const nextScript = (result.videoScript || []).map((s, i) =>
      i === 0 ? { ...s, text: hookText } : s
    );
    setResult({ variants: nextVariants, videoScript: nextScript });
    const fullSpeech = nextScript.map((s) => s.text).join(" . ");
    setVoiceScript(stripForSpeech(fullSpeech || hookText));
    voiceBytesRef.current = null;
    setVoiceAudioUrl("");
  };

  const downloadLandingPage = async () => {
    if (!activeVariant) return;
    const t = THEMES[theme];
    const accent = brandColor || t.accent;
    let heroImgData = "";
    const firstImg = clips.find((c) => c.type === "image");
    if (firstImg) {
      heroImgData = await new Promise<string>((resolve) => {
        const im = new Image();
        im.crossOrigin = "anonymous";
        im.onload = () => {
          const maxW = 900;
          const sc = Math.min(1, maxW / im.naturalWidth);
          const c = document.createElement("canvas");
          c.width = Math.round(im.naturalWidth * sc);
          c.height = Math.round(im.naturalHeight * sc);
          const cx = c.getContext("2d");
          if (cx) {
            cx.drawImage(im, 0, 0, c.width, c.height);
            resolve(c.toDataURL("image/jpeg", 0.85));
          } else {
            resolve("");
          }
        };
        im.onerror = () => resolve("");
        im.src = firstImg.url;
      });
    }

    const esc = (s: string) =>
      s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    const ctaHref = cleanLink || `https://wa.me/${ownerWhatsApp.replace(/[^0-9]/g, "")}`;
    const bulletsHtml = (result?.videoScript || [])
      .map(
        (s) =>
          `<div class="card"><div class="tag">${esc(s.label)}</div><p>${esc(s.text)}</p></div>`
      )
      .join("");

    const html = `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${esc(productName)}</title>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: system-ui, -apple-system, 'Cairo', sans-serif; background: linear-gradient(160deg, ${t.bg1}, ${t.bg2}); color: #fff; min-height: 100vh; padding-bottom: 96px; }
  .wrap { max-width: 560px; margin: 0 auto; padding: 20px 16px; }
  .top { display: flex; align-items: center; justify-content: space-between; margin-bottom: 18px; }
  .logo { width: 52px; height: 52px; border-radius: 14px; object-fit: contain; background: rgba(255,255,255,0.08); padding: 6px; border: 1px solid rgba(255,255,255,0.18); }
  .timer { background: ${accent}; color: #fff; font-weight: 800; font-size: 13px; padding: 8px 14px; border-radius: 999px; }
  .hero { text-align: center; background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.12); border-radius: 24px; padding: 22px 18px; margin-bottom: 16px; }
  .hero img { width: 100%; max-height: 360px; object-fit: cover; border-radius: 18px; margin-bottom: 16px; }
  .offer { display: inline-block; background: rgba(255,255,255,0.12); color: ${t.badge}; font-weight: 800; font-size: 13px; padding: 6px 14px; border-radius: 999px; margin-bottom: 12px; }
  h1 { font-size: 26px; line-height: 1.35; margin-bottom: 12px; }
  .body-txt { font-size: 15px; line-height: 1.7; color: rgba(255,255,255,0.85); margin-bottom: 18px; }
  .btn { display: block; width: 100%; text-align: center; background: ${accent}; color: #fff; text-decoration: none; font-weight: 900; font-size: 17px; padding: 15px; border-radius: 16px; box-shadow: 0 12px 30px rgba(0,0,0,0.35); }
  .cards { display: grid; gap: 12px; margin-top: 16px; }
  .card { background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1); border-radius: 16px; padding: 14px; }
  .tag { color: ${t.badge}; font-size: 12px; font-weight: 800; margin-bottom: 6px; }
  .card p { font-size: 14px; line-height: 1.6; color: rgba(255,255,255,0.9); }
  .sticky { position: fixed; bottom: 0; inset-inline: 0; background: rgba(7,5,16,0.92); backdrop-filter: blur(10px); padding: 12px 16px; border-top: 1px solid rgba(255,255,255,0.12); }
  .sticky .btn { max-width: 560px; margin: 0 auto; }
</style>
</head>
<body>
  <div class="wrap">
    <div class="top">
      ${brandLogo ? `<img src="${brandLogo}" class="logo" alt="Logo" />` : `<div style="font-weight:900;font-size:16px">✦ ${esc(productName.slice(0, 24))}</div>`}
      <div class="timer">⏳ العرض ينتهي خلال: <span id="cd">14:59</span></div>
    </div>
    <div class="hero">
      ${heroImgData ? `<img src="${heroImgData}" alt="${esc(productName)}" />` : ""}
      ${offer ? `<div class="offer">🔥 ${esc(offer)}</div>` : ""}
      <h1>${esc(activeVariant.title)}</h1>
      <p class="body-txt">${esc(activeVariant.body)}</p>
      <a class="btn" href="${esc(ctaHref)}" target="_blank" rel="noreferrer">${esc(activeVariant.cta)} ←</a>
    </div>
    <div class="cards">${bulletsHtml}</div>
  </div>
  <div class="sticky">
    <a class="btn" href="${esc(ctaHref)}" target="_blank" rel="noreferrer">⚡ ${esc(activeVariant.cta)}</a>
  </div>
  <script>
    var sec = 899;
    setInterval(function () {
      if (sec > 0) sec--;
      var m = String(Math.floor(sec / 60)).padStart(2, "0");
      var s = String(sec % 60).padStart(2, "0");
      var el = document.getElementById("cd");
      if (el) el.textContent = m + ":" + s;
    }, 1000);
  </script>
</body>
</html>`;

    const blob = new Blob([html], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `wamda-landing-${Date.now()}.html`;
    a.click();
    setLandingReadyMsg("✅ تم تحميل صفحة الهبوط الجاهزة!");
    setTimeout(() => setLandingReadyMsg(""), 3000);
  };

  const applyNichePreset = (preset: (typeof NICHE_PRESETS)[0]) => {
    setActiveNiche(preset.id);
    setPlatform(preset.platform);
    setAngle(preset.angle);
    setTheme(preset.theme);
    setVoiceId(preset.voiceId);
  };

  const generateFollowUpSequence = async () => {
    setFollowLoading(true);
    setFollowError("");
    try {
      const res = await fetch("/api/followup-sequence", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productName,
          offer,
          productLink: cleanLink,
          dialect,
          adLang,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "تعذر تجهيز رسائل المتابعة");
      setFollowMsgs(Array.isArray(data.messages) ? data.messages : []);
    } catch (err: unknown) {
      setFollowError(err instanceof Error ? err.message : "حدث خطأ غير متوقع");
    } finally {
      setFollowLoading(false);
    }
  };

  const generateUgcScript = async () => {
    setUgcLoading(true);
    setUgcError("");
    try {
      const res = await fetch("/api/ugc-script", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productName, offer, platform, dialect, adLang }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "تعذر إنشاء سكريبت الـ UGC");
      setUgcPlan(data);
    } catch (err: unknown) {
      setUgcError(err instanceof Error ? err.message : "حدث خطأ غير متوقع");
    } finally {
      setUgcLoading(false);
    }
  };

  const runAbPredict = async () => {
    if (!result?.variants?.length) return;
    setAbLoading(true);
    setAbError("");
    try {
      const res = await fetch("/api/ab-predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          variants: result.variants,
          productName,
          platform,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "تعذر تشغيل اختبار A/B");
      setAbWinner(data);
    } catch (err: unknown) {
      setAbError(err instanceof Error ? err.message : "حدث خطأ غير متوقع");
    } finally {
      setAbLoading(false);
    }
  };

  const exportClientReport = () => {
    if (!result) return;
    const esc = (s: string) =>
      String(s || "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
    const accent = brandColor || THEMES[theme].accent;

    const variantsHtml = result.variants
      .map(
        (v, i) => `
      <div class="box">
        <div class="row"><strong>نسخة إعلانية #${i + 1}</strong><span class="pill">قوة ${v.score}% • CTR ${esc(v.ctr)} • ROAS ${esc(v.roas)}</span></div>
        <h3>${esc(v.title)}</h3>
        <p>${esc(v.body)}</p>
        <p class="cta">زر الشراء: ${esc(v.cta)}</p>
      </div>`
      )
      .join("");

    const hooksHtml = viralHooks.length
      ? `<h2>🔥 10 هوكات فيرال (أول 3 ثواني)</h2><ul>${viralHooks
          .map((h) => `<li><strong>[${esc(h.type)}]</strong> ${esc(h.text)}</li>`)
          .join("")}</ul>`
      : "";

    const planHtml = campaignPlan
      ? `<h2>🎯 خطة الاستهداف وردود المبيعات</h2>
         <div class="box">
           <p><strong>العمر والجنس:</strong> ${esc(campaignPlan.targeting?.age)} — ${esc(campaignPlan.targeting?.gender)}</p>
           <p><strong>الميزانية اليومية المقترحة:</strong> ${esc(campaignPlan.targeting?.dailyBudget)}</p>
           <p><strong>الاهتمامات:</strong> ${(campaignPlan.targeting?.interests || []).map(esc).join(" • ")}</p>
           <p><strong>الهاشتاجات:</strong> ${(campaignPlan.hashtags || []).map(esc).join(" ")}</p>
         </div>`
      : "";

    const weekHtml = weekPlan.length
      ? `<h2>📅 خطة محتوى 7 أيام</h2>${weekPlan
          .map(
            (d) =>
              `<div class="box"><strong>${esc(d.day)} (${esc(d.format)} • ${esc(d.bestTime)})</strong><p>🎯 ${esc(d.hook)}</p><p>${esc(d.caption)}</p></div>`
          )
          .join("")}`
      : "";

    const ugcHtml = ugcPlan?.scenes?.length
      ? `<h2>🤝 سكريبت تصوير UGC (${esc(ugcPlan.title)})</h2>${ugcPlan.scenes
          .map(
            (sc, i) =>
              `<div class="box"><strong>مشهد ${i + 1} (${esc(sc.time)})</strong><p>🎥 الكاميرا: ${esc(sc.camera)}</p><p>🎙️ الكلام: ${esc(sc.spoken)}</p><p>📝 على الشاشة: ${esc(sc.onScreen)}</p></div>`
          )
          .join("")}`
      : "";

    const html = `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>تقرير حملة — ${esc(productName)}</title>
<style>
  body { font-family: system-ui, -apple-system, 'Cairo', sans-serif; background: #f8fafc; color: #0f172a; margin: 0; padding: 24px; line-height: 1.65; }
  .sheet { max-width: 820px; margin: 0 auto; background: #ffffff; border-radius: 20px; padding: 32px; box-shadow: 0 10px 35px rgba(15,23,42,0.08); }
  .head { display: flex; align-items: center; justify-content: space-between; border-bottom: 3px solid ${accent}; padding-bottom: 16px; margin-bottom: 24px; gap: 16px; }
  .logo { width: 58px; height: 58px; border-radius: 14px; object-fit: contain; border: 1px solid #e2e8f0; padding: 4px; }
  h1 { margin: 0; font-size: 24px; color: #0f172a; }
  h2 { font-size: 18px; color: ${accent}; margin: 24px 0 12px; border-right: 4px solid ${accent}; padding-right: 10px; }
  h3 { margin: 8px 0; font-size: 16px; }
  .box { border: 1px solid #e2e8f0; border-radius: 14px; padding: 14px 16px; margin-bottom: 12px; background: #fcfdff; }
  .row { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 8px; }
  .pill { background: #ede9fe; color: #5b21b6; font-size: 12px; font-weight: 700; padding: 3px 10px; border-radius: 999px; }
  .cta { color: ${accent}; font-weight: 800; margin-top: 6px; }
  .print-btn { background: ${accent}; color: #fff; border: none; border-radius: 12px; padding: 10px 18px; font-weight: 800; cursor: pointer; font-size: 14px; }
  ul { padding-right: 20px; }
  li { margin-bottom: 6px; }
  @media print { body { background: #fff; padding: 0; } .sheet { box-shadow: none; padding: 0; } .no-print { display: none !important; } }
</style>
</head>
<body>
  <div class="sheet">
    <div class="head">
      <div style="display:flex;align-items:center;gap:12px;">
        ${brandLogo ? `<img src="${brandLogo}" class="logo" alt="Logo" />` : ""}
        <div>
          <h1>تقرير الحملة الإعلانية: ${esc(productName)}</h1>
          <div style="font-size:13px;color:#475569;">المنصة: ${esc(platform)} • العرض: ${esc(offer || "—")} ${cleanLink ? `• الرابط: ${esc(cleanLink)}` : ""}</div>
        </div>
      </div>
      <button class="print-btn no-print" onclick="window.print()">🖨️ حفظ كـ PDF</button>
    </div>
    <h2>✨ النسخ الإعلانية المقترحة (A/B Testing)</h2>
    ${variantsHtml}
    ${hooksHtml}
    ${planHtml}
    ${weekHtml}
    ${ugcHtml}
    <div style="margin-top:28px;padding-top:14px;border-top:1px solid #e2e8f0;font-size:12px;color:#64748b;text-align:center;">
      تم إعداد هذا التقرير بواسطة ومضة ستوديو PRO
    </div>
  </div>
</body>
</html>`;

    const blob = new Blob([html], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `wamda-client-report-${Date.now()}.html`;
    a.click();
    setReportSavedMsg("✅ تم تحميل تقرير العميل القابل للطباعة PDF!");
    setTimeout(() => setReportSavedMsg(""), 3500);
  };

  const analyzeProductPhoto = async () => {
    const firstImg = clips.find((c) => c.type === "image");
    if (!firstImg) {
      setVisionMsg("⚠️ ارفع صورة منتج فوق الأول");
      return;
    }
    setVisionLoading(true);
    setVisionMsg("");
    try {
      const b64 = await new Promise<string>((resolve, reject) => {
        const im = new Image();
        im.crossOrigin = "anonymous";
        im.onload = () => {
          const maxSide = 768;
          const sc = Math.min(1, maxSide / Math.max(im.naturalWidth, im.naturalHeight));
          const c = document.createElement("canvas");
          c.width = Math.max(1, Math.round(im.naturalWidth * sc));
          c.height = Math.max(1, Math.round(im.naturalHeight * sc));
          const cx = c.getContext("2d");
          if (!cx) return reject(new Error("تعذر قراءة الصورة"));
          cx.drawImage(im, 0, 0, c.width, c.height);
          const dataUrl = c.toDataURL("image/jpeg", 0.82);
          resolve(dataUrl.split(",")[1] || "");
        };
        im.onerror = () => reject(new Error("تعذر تحميل الصورة"));
        im.src = firstImg.url;
      });

      const res = await fetch("/api/vision-product", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageBase64: b64, imageMimeType: "image/jpeg" }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "تعذر تحليل الصورة");
      if (data.productName) setProductName(data.productName);
      if (data.offer) setOffer(data.offer);
      if (data.angle) setAngle(data.angle);
      setVisionMsg("✅ الذكاء الاصطناعي قرأ صورة منتجك وملى الخانات تلقائياً!");
      setTimeout(() => setVisionMsg(""), 3500);
    } catch (err: unknown) {
      setVisionMsg(err instanceof Error ? `⚠️ ${err.message}` : "⚠️ تعذر قراءة الصورة");
    } finally {
      setVisionLoading(false);
    }
  };

  const runFullAutopilot = async () => {
    if (!productName.trim()) {
      setError("اكتب اسم المنتج أو التطبيق الأول");
      return;
    }
    const planExpired = Boolean(activePlan?.expiresAt && Date.now() >= activePlan.expiresAt);
    const planOut = Boolean(activePlan && activePlan.remaining !== null && activePlan.remaining <= 0);
    const hasActivePaidPlan = Boolean(activePlan && !planExpired && !planOut);
    if (!hasActivePaidPlan && freeLeft <= 0) {
      setTab("pricing");
      return;
    }

    setAutopilotRunning(true);
    setAutopilotStep("⚡ جاري إطلاق 4 محركات AI معاً (إعلان + 10 هوكات + استهداف + خطة أسبوع)...");
    setError("");
    setDoctorReport(null);
    try {
      const [adRes, hooksRes, planRes, weekRes] = await Promise.all([
        fetch("/api/generate-ad", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ productName, offer, platform, angle, dialect, adLang }),
        }),
        fetch("/api/viral-hooks", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ productName, offer, platform, dialect, adLang }),
        }),
        fetch("/api/campaign-plan", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ productName, offer, platform, adLang }),
        }),
        fetch("/api/week-plan", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ productName, offer, platform, dialect, adLang }),
        }),
      ]);

      const adData = await adRes.json();
      if (!adRes.ok) throw new Error(adData.error || "فشل توليد الحملة");
      setResult(adData);
      setSelectedIdx(0);
      const scriptFromVideo = Array.isArray(adData.videoScript)
        ? adData.videoScript.map((s: ScriptLine) => s.text).join(" . ")
        : "";
      const firstVar = adData.variants?.[0];
      setVoiceScript(
        stripForSpeech(
          scriptFromVideo ||
            (firstVar ? `${firstVar.title} . ${firstVar.body} . ${firstVar.cta}` : productName)
        )
      );
      saveCampaignToVault(productName, offer, productLink, platform, adData);

      try {
        const hData = await hooksRes.json();
        if (hooksRes.ok && Array.isArray(hData.hooks)) setViralHooks(hData.hooks);
      } catch {}
      try {
        const pData = await planRes.json();
        if (planRes.ok && pData.targeting) setCampaignPlan(pData);
      } catch {}
      try {
        const wData = await weekRes.json();
        if (weekRes.ok && Array.isArray(wData.days)) setWeekPlan(wData.days);
      } catch {}

      if (activePlan && (!activePlan.expiresAt || Date.now() < activePlan.expiresAt)) {
        if (activePlan.remaining !== null) {
          const nextRem = Math.max(0, activePlan.remaining - 1);
          const updatedPlan: ActivePlan = { ...activePlan, remaining: nextRem };
          setActivePlan(updatedPlan);
          localStorage.setItem("wamda_plan_v12", JSON.stringify(updatedPlan));
          if (nextRem <= 0) setIsPro(false);
        }
      } else {
        const nextLeft = Math.max(0, freeLeft - 1);
        setFreeLeft(nextLeft);
        localStorage.setItem("wamda_free_left", String(nextLeft));
      }
      setAutopilotStep("✅ تم تجهيز حملة الوكالة الكاملة بنجاح!");
      setTimeout(() => setAutopilotStep(""), 3500);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "حدث خطأ في الطيار الآلي");
      setAutopilotStep("");
    } finally {
      setAutopilotRunning(false);
    }
  };

  const runAdDoctor = async () => {
    if (!activeVariant) return;
    setDoctorLoading(true);
    setDoctorError("");
    try {
      const res = await fetch("/api/ad-doctor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: activeVariant.title,
          body: activeVariant.body,
          cta: activeVariant.cta,
          productName,
          offer,
          dialect,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "تعذر فحص الإعلان");
      setDoctorReport(data);
    } catch (err: unknown) {
      setDoctorError(err instanceof Error ? err.message : "حدث خطأ في الفحص");
    } finally {
      setDoctorLoading(false);
    }
  };

  const applyDoctorUpgrade = () => {
    if (!doctorReport?.upgraded || !result) return;
    const up = doctorReport.upgraded;
    const nextVars = result.variants.map((v, i) =>
      i === selectedIdx
        ? { ...v, title: up.title, body: up.body, cta: up.cta, score: up.score || 98 }
        : v
    );
    setResult({ ...result, variants: nextVars });
    setVoiceScript(stripForSpeech(`${up.title} . ${up.body} . ${up.cta}`));
    voiceBytesRef.current = null;
    setVoiceAudioUrl("");
  };

  const claimReferralBonus = () => {
    const shareText = encodeURIComponent(
      "جرب ومضة ستوديو PRO — بيعمل إعلانات تيك توك وفيسبوك وبوسترات وفيديو بمذيع بشري في ثواني 🔥👇\nhttps://wamda-ad-studio.vercel.app"
    );
    window.open(`https://wa.me/?text=${shareText}`, "_blank", "noopener,noreferrer");
    if (!refClaimed) {
      const next = freeLeft + 2;
      setFreeLeft(next);
      setRefClaimed(true);
      try {
        localStorage.setItem("wamda_free_left", String(next));
        localStorage.setItem("wamda_ref_claimed", "1");
      } catch {}
    }
  };

  const generateCarouselSlides = async () => {
    if (!activeVariant) return;
    setCarouselLoading(true);
    try {
      const t = THEMES[theme];
      const accent = brandColor || t.accent;
      const logoImg = await loadBrandLogoImage();
      const firstImg = clips.find((c) => c.type === "image");
      let prodImg: HTMLImageElement | null = null;
      if (firstImg) {
        prodImg = await new Promise<HTMLImageElement | null>((resolve) => {
          const im = new Image();
          im.crossOrigin = "anonymous";
          im.onload = () => resolve(im);
          im.onerror = () => resolve(null);
          im.src = firstImg.url;
        });
      }

      const s0 = result?.videoScript?.[0]?.text || activeVariant.title;
      const s1 = result?.videoScript?.[1]?.text || activeVariant.body;
      const s2 = result?.videoScript?.[2]?.text || activeVariant.cta;

      const slideSpecs = [
        { tag: "1 / 5 • الغلاف", title: activeVariant.title, sub: offer || productName, showImg: true, isCta: false },
        { tag: "2 / 5 • المشكلة والحل", title: "ليه الكل بيتكلم عنه؟", sub: s0, showImg: false, isCta: false },
        { tag: "3 / 5 • القيمة الحقيقية", title: productName.slice(0, 34), sub: s1, showImg: false, isCta: false },
        { tag: "4 / 5 • العرض الأقوى", title: offer || "عرض لفترة محدودة", sub: activeVariant.body, showImg: true, isCta: false },
        { tag: "5 / 5 • اطلب الآن", title: activeVariant.cta, sub: s2, showImg: false, isCta: true },
      ];

      const urls: string[] = [];
      const W = 1080;
      const H = 1350;

      for (let idx = 0; idx < slideSpecs.length; idx++) {
        const sp = slideSpecs[idx];
        const canvas = document.createElement("canvas");
        canvas.width = W;
        canvas.height = H;
        const ctx = canvas.getContext("2d");
        if (!ctx) continue;

        const g = ctx.createLinearGradient(0, 0, W, H);
        g.addColorStop(0, t.bg1);
        g.addColorStop(1, t.bg2);
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);

        // Top slide progress bar
        for (let b = 0; b < 5; b++) {
          ctx.fillStyle = b <= idx ? accent : "rgba(255,255,255,0.16)";
          ctx.beginPath();
          ctx.roundRect(80 + b * 188, 42, 172, 10, 5);
          ctx.fill();
        }

        if (logoImg) {
          drawLogoBadge(ctx, logoImg, 54, 78, 96);
        }

        ctx.direction = "rtl";
        ctx.textAlign = "right";
        ctx.fillStyle = t.badge;
        ctx.font = "bold 30px sans-serif";
        ctx.fillText(sp.tag, W - 70, 136);

        let y = 260;
        if (sp.showImg && prodImg) {
          const boxW = 920;
          const boxH = 470;
          const sc = Math.max(boxW / prodImg.width, boxH / prodImg.height);
          const dw = prodImg.width * sc;
          const dh = prodImg.height * sc;
          ctx.save();
          ctx.beginPath();
          ctx.roundRect(80, 210, boxW, boxH, 34);
          ctx.clip();
          ctx.drawImage(prodImg, 80 + (boxW - dw) / 2, 210 + (boxH - dh) / 2, dw, dh);
          ctx.restore();
          y = 770;
        } else {
          y = 430;
        }

        ctx.textAlign = "center";
        ctx.fillStyle = t.text;
        ctx.font = "bold 58px sans-serif";
        wrapLines(ctx, sp.title, 920)
          .slice(0, 3)
          .forEach((line) => {
            ctx.fillText(line, W / 2, y);
            y += 76;
          });

        ctx.fillStyle = "rgba(255,255,255,0.88)";
        ctx.font = "36px sans-serif";
        wrapLines(ctx, sp.sub, 880)
          .slice(0, 4)
          .forEach((line) => {
            ctx.fillText(line, W / 2, y + 18);
            y += 54;
          });

        if (sp.isCta) {
          ctx.fillStyle = accent;
          ctx.beginPath();
          ctx.roundRect(190, 1040, 700, 104, 52);
          ctx.fill();
          ctx.fillStyle = "#ffffff";
          ctx.font = "bold 42px sans-serif";
          ctx.fillText(activeVariant.cta.slice(0, 28), W / 2, 1106);
          if (cleanLink) {
            ctx.fillStyle = t.badge;
            ctx.font = "bold 26px sans-serif";
            ctx.fillText(cleanLink.replace(/^https?:\/\//, "").slice(0, 48), W / 2, 1215);
          }
        } else {
          ctx.fillStyle = "rgba(255,255,255,0.12)";
          ctx.beginPath();
          ctx.roundRect(350, 1185, 380, 72, 36);
          ctx.fill();
          ctx.fillStyle = "#ffffff";
          ctx.font = "bold 30px sans-serif";
          ctx.fillText("اسحب للشريحة التالية ←", W / 2, 1232);
        }

        urls.push(canvas.toDataURL("image/png"));
      }
      setCarouselSlides(urls);
    } finally {
      setCarouselLoading(false);
    }
  };

  const generateWeekPlan = async () => {
    setWeekLoading(true);
    setWeekError("");
    try {
      const res = await fetch("/api/week-plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productName, offer, platform, dialect, adLang }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "تعذر بناء خطة الأسبوع");
      setWeekPlan(Array.isArray(data.days) ? data.days : []);
    } catch (err: unknown) {
      setWeekError(err instanceof Error ? err.message : "حدث خطأ غير متوقع");
    } finally {
      setWeekLoading(false);
    }
  };

  const generateCloseReply = async (overrideMsg?: string) => {
    const msg = (overrideMsg !== undefined ? overrideMsg : customerMsg).trim();
    if (!msg) {
      setCloseError("اكتب رسالة أو اعتراض العميل الأول");
      return;
    }
    if (overrideMsg !== undefined) setCustomerMsg(overrideMsg);
    setCloseLoading(true);
    setCloseError("");
    try {
      const res = await fetch("/api/close-sale", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productName,
          offer,
          productLink: cleanLink,
          customerMsg: msg,
          dialect,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "تعذر تجهيز الرد");
      setCloseReply(data);
    } catch (err: unknown) {
      setCloseError(err instanceof Error ? err.message : "حدث خطأ غير متوقع");
    } finally {
      setCloseLoading(false);
    }
  };

  const generateCampaignPlan = async () => {
    setPlanLoading(true);
    setPlanError("");
    try {
      const res = await fetch("/api/campaign-plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productName, offer, platform, adLang }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "فشل إعداد خطة الإطلاق");
      setCampaignPlan(data);
    } catch (err: unknown) {
      setPlanError(err instanceof Error ? err.message : "حدث خطأ غير متوقع");
    } finally {
      setPlanLoading(false);
    }
  };

  const fetchVoiceoverBytes = async (overrideText?: string): Promise<ArrayBuffer> => {
    const selectedVoice = VOICES.find((v) => v.id === voiceId) || VOICES[0];
    const clean = stripForSpeech(overrideText !== undefined ? overrideText : voiceScript);
    if (!clean) throw new Error("اكتب الكلام اللي المذيع هيقوله الأول");
    const cacheKey = `${selectedVoice.id}::${clean}`;
    if (voiceBytesRef.current && voiceBytesRef.current.key === cacheKey) {
      return voiceBytesRef.current.bytes.slice(0);
    }

    const res = await fetch("/api/voiceover", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        text: clean,
        voice: selectedVoice.id,
        style: selectedVoice.style,
      }),
    });

    if (!res.ok) {
      let msg = "تعذر توليد صوت المذيع";
      try {
        const j = await res.json();
        if (j?.error) msg = j.error;
      } catch {}
      throw new Error(msg);
    }

    const buf = await res.arrayBuffer();
    voiceBytesRef.current = { key: cacheKey, bytes: buf.slice(0) };
    const blobUrl = URL.createObjectURL(new Blob([buf], { type: "audio/wav" }));
    setVoiceAudioUrl(blobUrl);
    return buf;
  };

  const previewVoiceover = async () => {
    setVoiceError("");
    setVoiceLoading(true);
    try {
      await fetchVoiceoverBytes();
    } catch (err: unknown) {
      setVoiceError(err instanceof Error ? err.message : "تعذر تشغيل الصوت");
    } finally {
      setVoiceLoading(false);
    }
  };

  // V23 APEX: Dual-Speaker Viral Podcast Ad Engine (2 real voices stitched into 1 WAV!)
  const encodePcmToWav = (samples: Float32Array, sampleRate: number): ArrayBuffer => {
    const buffer = new ArrayBuffer(44 + samples.length * 2);
    const view = new DataView(buffer);
    const writeStr = (off: number, s: string) => {
      for (let i = 0; i < s.length; i++) view.setUint8(off + i, s.charCodeAt(i));
    };
    writeStr(0, "RIFF");
    view.setUint32(4, 36 + samples.length * 2, true);
    writeStr(8, "WAVE");
    writeStr(12, "fmt ");
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeStr(36, "data");
    view.setUint32(40, samples.length * 2, true);
    let offset = 44;
    for (let i = 0; i < samples.length; i++) {
      const s = Math.max(-1, Math.min(1, samples[i]));
      view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
      offset += 2;
    }
    return buffer;
  };

  const generateDialogueAd = async () => {
    setDialogueLoading(true);
    setVoiceError("");
    try {
      const res = await fetch("/api/dialogue-ad", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productName, offer, dialect, adLang }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed");
      const lines = Array.isArray(data.lines) ? data.lines : [];
      setDialogueLines(lines);
      if (lines.length > 0) {
        setVoiceScript(lines.map((l: { text: string }) => l.text).join(" "));
      }
    } catch (err: unknown) {
      setVoiceError(err instanceof Error ? err.message : "تعذر توليد حوار المذيعين");
    } finally {
      setDialogueLoading(false);
    }
  };

  const recordDualSpeakerAudio = async () => {
    if (dialogueLines.length === 0) return;
    setDialogueAudioLoading(true);
    setVoiceError("");
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      const decoded: AudioBuffer[] = [];
      for (let i = 0; i < dialogueLines.length; i++) {
        const ln = dialogueLines[i];
        const res = await fetch("/api/voiceover", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: ln.text, voice: ln.voice || (i % 2 === 0 ? "Fenrir" : "Zephyr") }),
        });
        if (!res.ok) throw new Error("تعذر تسجيل أحد أصوات الحوار");
        const arr = await res.arrayBuffer();
        const buf = await ctx.decodeAudioData(arr.slice(0));
        decoded.push(buf);
      }
      const sr = decoded[0].sampleRate;
      const gapSamples = Math.floor(sr * 0.16);
      let totalLen = 0;
      decoded.forEach((b, idx) => {
        totalLen += b.length + (idx < decoded.length - 1 ? gapSamples : 0);
      });
      const merged = new Float32Array(totalLen);
      let pos = 0;
      decoded.forEach((b, idx) => {
        merged.set(b.getChannelData(0), pos);
        pos += b.length + (idx < decoded.length - 1 ? gapSamples : 0);
      });
      const wavBuf = encodePcmToWav(merged, sr);
      const fullSpoken = stripForSpeech(dialogueLines.map((l) => l.text).join(" "));
      setVoiceScript(fullSpoken);
      const selectedVoice = VOICES.find((v) => v.id === voiceId) || VOICES[0];
      voiceBytesRef.current = { key: `${selectedVoice.id}::${fullSpoken}`, bytes: wavBuf.slice(0) };
      setVoiceAudioUrl(URL.createObjectURL(new Blob([wavBuf], { type: "audio/wav" })));
      try { ctx.close(); } catch {}
    } catch (err: unknown) {
      setVoiceError(err instanceof Error ? err.message : "تعذر دمج صوتي الحوار");
    } finally {
      setDialogueAudioLoading(false);
    }
  };

  const runRetentionAudit = async () => {
    setRetentionLoading(true);
    try {
      const res = await fetch("/api/retention-audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productName,
          offer,
          script: voiceScript || activeVariant?.body || "",
          adLang,
        }),
      });
      const data = await res.json();
      if (res.ok) setRetentionAudit(data);
    } catch {}
    finally {
      setRetentionLoading(false);
    }
  };

  // V24 QUANTUM: Upload/Capture Presenter Face-Cam (Image or Video)
  const handlePresenterUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (presenterUrl) {
      try { URL.revokeObjectURL(presenterUrl); } catch {}
    }
    setPresenterUrl(URL.createObjectURL(f));
    setPresenterKind(f.type.startsWith("video/") ? "video" : "image");
  };

  // V24 QUANTUM: Viral High-CTR Video Thumbnail / Cover Generator (1080x1920 or 1280x720)
  const exportViralThumbnail = async (wide: boolean) => {
    if (!activeVariant) return;
    const W = wide ? 1280 : 1080;
    const H = wide ? 720 : 1920;
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, "#090418");
    bg.addColorStop(0.55, "#1f0a3c");
    bg.addColorStop(1, "#05030b");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Draw first image clip or presenter photo in spotlight if available
    const firstImgClip = clips.find((c) => c.type === "image");
    const imgSrc = firstImgClip?.url || (presenterKind === "image" ? presenterUrl : "");
    if (imgSrc) {
      const im = await new Promise<HTMLImageElement | null>((res) => {
        const el = new Image();
        el.onload = () => res(el);
        el.onerror = () => res(null);
        el.src = imgSrc;
      });
      if (im) {
        const sc = Math.max(W / im.naturalWidth, H / im.naturalHeight);
        ctx.save();
        ctx.globalAlpha = 0.52;
        ctx.drawImage(im, (W - im.naturalWidth * sc) / 2, (H - im.naturalHeight * sc) / 2, im.naturalWidth * sc, im.naturalHeight * sc);
        ctx.restore();
      }
    }

    // Dramatic dark vignette + radial spotlight
    const rad = ctx.createRadialGradient(W / 2, H * 0.45, 60, W / 2, H * 0.45, Math.max(W, H) * 0.72);
    rad.addColorStop(0, "rgba(139,92,246,0.18)");
    rad.addColorStop(1, "rgba(4,2,10,0.92)");
    ctx.fillStyle = rad;
    ctx.fillRect(0, 0, W, H);

    // Glowing border frame
    ctx.strokeStyle = "#fde047";
    ctx.lineWidth = 10;
    ctx.strokeRect(18, 18, W - 36, H - 36);

    // Top-right HOT badge
    ctx.save();
    ctx.translate(W - 190, 115);
    ctx.rotate(-0.08);
    ctx.fillStyle = "#f43f5e";
    ctx.beginPath();
    ctx.roundRect(-145, -42, 290, 84, 42);
    ctx.fill();
    ctx.strokeStyle = "#fde047";
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.direction = isEn ? "ltr" : "rtl";
    ctx.textAlign = "center";
    ctx.fillStyle = "#ffffff";
    ctx.font = "900 34px sans-serif";
    ctx.fillText(isEn ? "🔥 MUST WATCH" : "🔥 شاهد الآن", 0, 12);
    ctx.restore();

    // Giant MrBeast-style high-CTR Hook Headline
    ctx.direction = isEn ? "ltr" : "rtl";
    ctx.textAlign = "center";
    ctx.font = wide ? "900 76px sans-serif" : "900 92px sans-serif";
    const headlineLines = wrapLines(ctx, activeVariant.title, W - 140).slice(0, 3);
    const startY = wide ? H * 0.44 : H * 0.42;
    headlineLines.forEach((ln, idx) => {
      const y = startY + idx * (wide ? 92 : 114);
      ctx.lineWidth = 14;
      ctx.strokeStyle = "#000000";
      ctx.strokeText(ln, W / 2, y);
      ctx.fillStyle = idx === 0 ? "#fde047" : "#ffffff";
      ctx.fillText(ln, W / 2, y);
    });

    // Bottom Offer CTA Pill
    ctx.fillStyle = brandColor || "#7c3aed";
    ctx.beginPath();
    ctx.roundRect(W / 2 - 340, H - (wide ? 150 : 280), 680, 96, 48);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.font = "900 38px sans-serif";
    ctx.fillText((offer || activeVariant.cta).slice(0, 34), W / 2, H - (wide ? 88 : 218));

    const logoIm = await loadBrandLogoImage();
    if (logoIm) {
      drawLogoBadge(ctx, logoIm, 52, 52, 110);
    }

    const a = document.createElement("a");
    a.download = `wamda-thumbnail-${wide ? "16x9" : "9x16"}-${Date.now()}.png`;
    a.href = canvas.toDataURL("image/png");
    a.click();
  };

  // V24 QUANTUM: AI Creative & Marketing Director Chat
  const askCreativeDirector = async (customQ?: string) => {
    const q = (customQ || directorQ).trim();
    if (!q) return;
    if (customQ) setDirectorQ(customQ);
    setDirectorLoading(true);
    setDirectorAns("");
    try {
      const res = await fetch("/api/creative-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productName, offer, question: q, adLang }),
      });
      const data = await res.json();
      if (res.ok && data.answer) setDirectorAns(data.answer);
      else setDirectorAns(data.error || "تعذر الرد حالياً");
    } catch {
      setDirectorAns("تعذر الاتصال بالمخرج الذكي");
    } finally {
      setDirectorLoading(false);
    }
  };

  // V25 SINGULARITY: 5-Platform Native Ad Pack
  const generateMultiPlatformPack = async () => {
    setMultiPackLoading(true);
    try {
      const res = await fetch("/api/multi-platform", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productName, offer, dialect, adLang }),
      });
      const data = await res.json();
      if (res.ok) setMultiPack(data);
    } catch {}
    finally {
      setMultiPackLoading(false);
    }
  };

  // V25 SINGULARITY: Hormozi Offer Architect
  const generateGrandSlamOffers = async () => {
    setOffersLoading(true);
    try {
      const res = await fetch("/api/offer-architect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productName, offer, dialect, adLang }),
      });
      const data = await res.json();
      if (res.ok && Array.isArray(data.offers)) setGrandOffers(data.offers);
    } catch {}
    finally {
      setOffersLoading(false);
    }
  };

  // V25 SINGULARITY: Viral Comment Magnet
  const generateCommentMagnet = async () => {
    setCommentLoading(true);
    try {
      const res = await fetch("/api/comment-magnet", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productName, offer, dialect, adLang }),
      });
      const data = await res.json();
      if (res.ok) setCommentMagnet(data);
    } catch {}
    finally {
      setCommentLoading(false);
    }
  };

  // #2: Studio Product Photoshoot
  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setPhotoSrc(URL.createObjectURL(f));
    setStudioOutputUrl("");
    setAddedToMontage(false);
    e.target.value = "";
  };

  const renderStudioPhoto = async () => {
    if (!photoSrc) return;
    setPhotoRendering(true);
    setAddedToMontage(false);
    try {
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const im = new Image();
        im.crossOrigin = "anonymous";
        im.onload = () => resolve(im);
        im.onerror = () => reject(new Error("تعذر قراءة الصورة"));
        im.src = photoSrc;
      });

      const S = 1080;
      const canvas = document.createElement("canvas");
      canvas.width = S;
      canvas.height = S;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      const sc = SCENES[scene];

      const bg = ctx.createLinearGradient(0, 0, 0, S);
      bg.addColorStop(0, sc.top);
      bg.addColorStop(1, sc.bottom);
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, S, S);

      const halo = ctx.createRadialGradient(S / 2, S * 0.44, 40, S / 2, S * 0.44, 520);
      halo.addColorStop(0, sc.rim);
      halo.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = halo;
      ctx.fillRect(0, 0, S, S);

      for (let i = 0; i < 14; i++) {
        const bx = (i * 193) % S;
        const by = (i * 127) % (S * 0.72);
        const br = 12 + (i % 5) * 14;
        ctx.fillStyle =
          scene === "apple" ? "rgba(255,255,255,0.45)" : "rgba(255,255,255,0.06)";
        ctx.beginPath();
        ctx.arc(bx, by, br, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.save();
      ctx.fillStyle = sc.podiumSide;
      ctx.fillRect(140, 770, 800, 310);
      ctx.beginPath();
      ctx.ellipse(S / 2, 770, 400, 72, 0, 0, Math.PI * 2);
      ctx.fillStyle = sc.podiumTop;
      ctx.fill();
      ctx.strokeStyle = sc.rim;
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.restore();

      const sh = ctx.createRadialGradient(S / 2, 765, 20, S / 2, 765, 290);
      sh.addColorStop(0, "rgba(0,0,0,0.62)");
      sh.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = sh;
      ctx.beginPath();
      ctx.ellipse(S / 2, 765, 290, 52, 0, 0, Math.PI * 2);
      ctx.fill();

      const maxW = 640;
      const maxH = 600;
      const scale = Math.min(maxW / img.naturalWidth, maxH / img.naturalHeight);
      const pw = Math.round(img.naturalWidth * scale);
      const ph = Math.round(img.naturalHeight * scale);

      const prodCanvas = document.createElement("canvas");
      prodCanvas.width = pw;
      prodCanvas.height = ph;
      const pctx = prodCanvas.getContext("2d");
      if (pctx) {
        pctx.filter = "contrast(1.08) saturate(1.12) brightness(1.03)";
        pctx.drawImage(img, 0, 0, pw, ph);

        if (removeBg) {
          const imgData = pctx.getImageData(0, 0, pw, ph);
          const d = imgData.data;
          const corners = [
            0,
            (pw - 1) * 4,
            (ph - 1) * pw * 4,
            ((ph - 1) * pw + (pw - 1)) * 4,
          ];
          let cr = 0,
            cg = 0,
            cb = 0;
          for (let c = 0; c < corners.length; c++) {
            cr += d[corners[c]];
            cg += d[corners[c] + 1];
            cb += d[corners[c] + 2];
          }
          cr /= 4;
          cg /= 4;
          cb /= 4;

          for (let i = 0; i < d.length; i += 4) {
            const dist = Math.sqrt(
              (d[i] - cr) * (d[i] - cr) +
                (d[i + 1] - cg) * (d[i + 1] - cg) +
                (d[i + 2] - cb) * (d[i + 2] - cb)
            );
            if (dist < 44) {
              d[i + 3] = 0;
            } else if (dist < 72) {
              d[i + 3] = Math.round(((dist - 44) / 28) * 255);
            }
          }
          pctx.putImageData(imgData, 0, 0);
        }
      }

      const dx = Math.round((S - pw) / 2);
      const dy = Math.round(755 - ph);

      ctx.save();
      ctx.shadowColor = "rgba(0,0,0,0.48)";
      ctx.shadowBlur = 45;
      ctx.shadowOffsetY = 24;
      if (!removeBg) {
        ctx.beginPath();
        ctx.roundRect(dx, dy, pw, ph, 36);
        ctx.clip();
      }
      ctx.drawImage(prodCanvas, dx, dy);
      ctx.restore();

      const logoImg = await loadBrandLogoImage();
      if (logoImg) {
        drawLogoBadge(ctx, logoImg, 54, 54, 118);
      }

      if (badgeText.trim()) {
        ctx.direction = "rtl";
        ctx.textAlign = "center";
        ctx.fillStyle = brandColor || (scene === "apple" ? "#0f172a" : "#a855f7");
        ctx.beginPath();
        ctx.roundRect(S - 390, 56, 330, 82, 41);
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 34px sans-serif";
        ctx.fillText(badgeText.trim().slice(0, 20), S - 225, 108);
      }

      if (productName.trim()) {
        ctx.direction = "rtl";
        ctx.textAlign = "center";
        ctx.fillStyle = sc.textCol;
        ctx.font = "bold 42px sans-serif";
        ctx.fillText(productName.trim().slice(0, 32), S / 2, 950);
      }

      setStudioOutputUrl(canvas.toDataURL("image/png"));
    } finally {
      setPhotoRendering(false);
    }
  };

  const sendStudioPhotoToMontage = () => {
    if (!studioOutputUrl) return;
    if (clips.length < 6) {
      setClips((prev) => [
        ...prev,
        {
          id: `studio-${Date.now()}`,
          url: studioOutputUrl,
          type: "image",
          name: "studio-shot.png",
        },
      ]);
    }
    setAddedToMontage(true);
    setTab("studio");
  };

  // #3: Competitor Ad Cracker
  const handleCompUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setCompPreview(URL.createObjectURL(f));
    setCompMime(f.type || "image/jpeg");
    setCompReport(null);
    setCrackErr("");
    const reader = new FileReader();
    reader.onload = () => {
      const res = String(reader.result || "");
      const b64 = res.includes(",") ? res.split(",")[1] : res;
      setCompBase64(b64);
    };
    reader.readAsDataURL(f);
    e.target.value = "";
  };

  const crackCompetitor = async () => {
    if (!compBase64) {
      setCrackErr("ارفع سكرين شوت لإعلان المنافس الأول");
      return;
    }
    setCracking(true);
    setCrackErr("");
    try {
      const res = await fetch("/api/crack-competitor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageBase64: compBase64,
          imageMimeType: compMime,
          myProduct: compProduct || productName,
          myOffer: compOffer || offer,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "فشل تحليل الإعلان");
      setCompReport(data);
    } catch (err: unknown) {
      setCrackErr(err instanceof Error ? err.message : "حدث خطأ في التحليل");
    } finally {
      setCracking(false);
    }
  };

  const applyCounterAdToStudio = () => {
    if (!compReport) return;
    const pName = compProduct.trim() || productName;
    const pOffer = compOffer.trim() || offer;
    if (compProduct.trim()) setProductName(pName);
    if (compOffer.trim()) setOffer(pOffer);
    const c = compReport.counterAd;
    const newRes: AdResult = {
      variants: [
        {
          title: c.title,
          body: c.body,
          cta: c.cta,
          score: c.score || 96,
          ctr: "5.4%",
          roas: "4.9x",
        },
      ],
      videoScript: [
        { time: "0 - 3 ث", label: "الهوك الخاطف", text: c.videoHook || c.title },
        { time: "3 - 9 ث", label: "الإثبات والقيمة", text: c.body },
        { time: "9 - 13 ث", label: "الدعوة للشراء", text: c.cta },
      ],
    };
    setResult(newRes);
    setSelectedIdx(0);
    setVoiceScript(stripForSpeech(`${c.videoHook || c.title} . ${c.body} . ${c.cta}`));
    saveCampaignToVault(pName, pOffer, productLink, platform, newRes);
    setTab("studio");
  };

  const activeVariant = result?.variants?.[selectedIdx];
  const cleanLink = sanitizeUrl(productLink);

  const applyMasterRecipe = (recipe: "tiktok" | "app3d" | "luxury") => {
    if (recipe === "tiktok") {
      setVideoAspect("9:16");
      setVideoMode("cinema");
      setEditorPreset("capcut");
      setSfxPack("hollywood");
      setCaptionStyle("hormozi");
      setCaptionPos("bottom");
      setTheme("neon");
      setShowScarcityTimer(true);
      setIntroSlam(true);
      setMotionStickers(true);
      setKaraokeEnabled(true);
      setShowWaveform(true);
    } else if (recipe === "app3d") {
      setVideoAspect("9:16");
      setVideoMode("phoneShowcase");
      setEditorPreset("apple");
      setSfxPack("apple");
      setCaptionStyle("glass");
      setCaptionPos("bottom");
      setTheme("clean");
      setShowScarcityTimer(false);
      setIntroSlam(true);
      setMotionStickers(true);
      setKaraokeEnabled(true);
      setShowWaveform(true);
    } else {
      setVideoAspect("9:16");
      setVideoMode("cinema");
      setEditorPreset("cinema");
      setSfxPack("hollywood");
      setCaptionStyle("glass");
      setCaptionPos("bottom");
      setTheme("gold");
      setShowScarcityTimer(false);
      setIntroSlam(true);
      setMotionStickers(false);
      setKaraokeEnabled(true);
      setShowWaveform(true);
    }
  };


  const extractBrandDnaColor = () => {
    const imgUrl = brandLogo || clips.find((c) => c.type === "image")?.url || "";
    if (!imgUrl) {
      setBrandDnaMsg(adLang === "en" ? "Upload a logo or photo first" : "ارفع لوجو أو صورة منتج الأول");
      return;
    }
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      try {
        const c = document.createElement("canvas");
        c.width = 24;
        c.height = 24;
        const cx = c.getContext("2d");
        if (!cx) return;
        cx.drawImage(img, 0, 0, 24, 24);
        const data = cx.getImageData(0, 0, 24, 24).data;
        let bestScore = -1;
        let bestHex = "#a855f7";
        for (let i = 0; i < data.length; i += 4) {
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          const a = data[i + 3];
          if (a < 180) continue;
          const max = Math.max(r, g, b);
          const min = Math.min(r, g, b);
          const lum = (max + min) / 2;
          if (lum < 45 || lum > 225) continue;
          const sat = max - min;
          const score = sat * 1.6 + (140 - Math.abs(135 - lum));
          if (score > bestScore) {
            bestScore = score;
            const toHex = (n: number) => n.toString(16).padStart(2, "0");
            bestHex = `#${toHex(r)}${toHex(g)}${toHex(b)}`;
          }
        }
        setBrandColor(bestHex);
        setBrandDnaMsg(
          adLang === "en"
            ? `🎨 Brand DNA color extracted: ${bestHex}`
            : `🎨 تم استخراج لون البراند تلقائياً: ${bestHex}`
        );
      } catch {
        setBrandDnaMsg(adLang === "en" ? "Could not sample image" : "تعذر قراءة ألوان الصورة");
      }
    };
    img.src = imgUrl;
  };

  const copyViralSocialPack = async () => {
    const title = activeVariant?.title || productName;
    const body = activeVariant?.body || voiceScript || offer;
    const cta = activeVariant?.cta || (adLang === "en" ? "Tap the link in bio now!" : "اضغط على الرابط في البايو الآن!");
    const tags =
      adLang === "en"
        ? "#viral #fyp #tiktokmademebuyit #musthave #specialoffer"
        : "#اكسبلور #تيك_توك #عرض_خاص #مصر #تسوق";
    const pack = `${title}

${body}

${cta}${productLink ? `
🔗 ${productLink}` : ""}

${tags}`;
    try {
      await navigator.clipboard.writeText(pack);
      setSocialPackCopied(true);
      window.setTimeout(() => setSocialPackCopied(false), 2200);
    } catch {}
  };

  const runLaunchKit = async () => {
    if (!productName.trim()) return;
    setLaunchKitLoading(true);
    try {
      const res = await fetch("/api/launch-kit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productName, offer, platform, dialect, adLang }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Launch kit failed");
      if (data.audience) setLaunchKit(data);
    } catch {
      // silent UI fallback
    } finally {
      setLaunchKitLoading(false);
    }
  };

  const exportLaunchKitHtml = () => {
    if (!launchKit) return;
    const dir = adLang === "en" ? "ltr" : "rtl";
    const esc = (s: string) =>
      String(s || "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");
    const html = `<!doctype html><html lang="${adLang}" dir="${dir}"><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/><title>${esc(productName)} — Launch Blueprint</title><style>body{font-family:system-ui,sans-serif;background:#070512;color:#f8fafc;margin:0;padding:28px;line-height:1.65}.wrap{max-width:780px;margin:auto}.card{background:#120e24;border:1px solid rgba(255,255,255,.14);border-radius:18px;padding:18px 20px;margin-bottom:16px}h1{color:#fde047;margin:0 0 6px}h2{color:#38bdf8;font-size:17px;margin:0 0 10px}ul{margin:6px 0;padding-inline-start:20px}.badge{display:inline-block;background:#7c3aed;color:#fff;padding:4px 12px;border-radius:999px;font-size:12px;font-weight:700}</style></head><body><div class="wrap"><div class="card"><span class="badge">Wamda Studio PRO — V29 Launch Blueprint</span><h1>${esc(productName)}</h1><p>${esc(offer)}</p></div><div class="card"><h2>🎯 Audience & Timing</h2><p><strong>${esc(launchKit.audience.ageAndProfile)}</strong></p><ul>${launchKit.audience.topPainPoints.map((x) => `<li>${esc(x)}</li>`).join("")}</ul><p>⏰ ${esc(launchKit.audience.bestPostingTimes)}</p></div><div class="card"><h2>📊 Paid Ads Media Buying</h2><p>${esc(launchKit.mediaBuying.dailyBudgetPlan)}</p><p><strong>Interests:</strong> ${esc(launchKit.mediaBuying.targetingInterests.join(" • "))}</p><p>⚡ ${esc(launchKit.mediaBuying.killOrScaleRule)}</p></div><div class="card"><h2>🖥️ Landing Page Copy</h2><h3>${esc(launchKit.landingPage.headline)}</h3><p>${esc(launchKit.landingPage.subheadline)}</p><ul>${launchKit.landingPage.bullets.map((x) => `<li>${esc(x)}</li>`).join("")}</ul><p>🛡️ ${esc(launchKit.landingPage.guaranteeBadge)}</p></div><div class="card"><h2>💬 DM / WhatsApp Closer Scripts</h2>${launchKit.dmCloser.map((d) => `<p><strong>${esc(d.step)}:</strong><br/>${esc(d.message)}</p>`).join("")}</div></div></body></html>`;
    const blob = new Blob([html], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "wamda-launch-blueprint.html";
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1500);
  };

  const runProfitAdvisor = async () => {
    setProfitLoading(true);
    try {
      const res = await fetch("/api/profit-advisor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productName,
          price: calcPrice,
          cost: calcCost,
          dailyBudget: calcAdBudget,
          adLang,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Profit advisor failed");
      if (data.verdict) setProfitAdvice(data);
    } catch {
      // silent UI fallback
    } finally {
      setProfitLoading(false);
    }
  };

  const runSceneDirector = async () => {
    if (!productName.trim()) return;
    setStoryboardLoading(true);
    try {
      const res = await fetch("/api/scene-director", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productName, offer, platform, dialect, adLang }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Scene director failed");
      if (Array.isArray(data.scenes)) {
        setStoryboard(data);
      }
    } catch {
      // silent UI fallback
    } finally {
      setStoryboardLoading(false);
    }
  };

  const runMagicAutoDirector = async () => {
    if (!productName.trim()) return;
    setMagicDirecting(true);
    setMagicDirectorMsg(
      adLang === "en"
        ? "🎬 AI Director is crafting 4 high-retention scenes..."
        : "🎬 المخرج الذكي بيكتب سيناريو 4 مشاهد عالية التحويل..."
    );
    setVoiceError("");
    try {
      const res = await fetch("/api/scene-director", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productName, offer, platform, dialect, adLang }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Director failed");
      if (Array.isArray(data.scenes)) {
        setStoryboard(data);
      }
      const scriptText = String(data.fullVoiceover || "").trim();
      if (scriptText) {
        setVoiceScript(scriptText);
        setVoiceEnabled(true);
        setVoiceAudioUrl("");
        voiceBytesRef.current = null;
        if (data.recommendedRecipe === "app3d" || data.recommendedRecipe === "luxury" || data.recommendedRecipe === "tiktok") {
          applyMasterRecipe(data.recommendedRecipe);
        } else {
          applyMasterRecipe("tiktok");
        }
        setMagicDirectorMsg(
          adLang === "en"
            ? "🎙️ Recording studio broadcast voiceover..."
            : "🎙️ جاري تسجيل صوت المذيع الاحترافي تلقائياً..."
        );
        await fetchVoiceoverBytes(scriptText);
        setMagicDirectorMsg(
          adLang === "en"
            ? "✅ 4-Scene Script + Studio Voice Ready! Tap Start Montage below."
            : "✅ تم تجهيز 4 مشاهد + صوت المذيع الاحترافي! اضغط ابدأ المونتاج بالأسفل."
        );
      }
    } catch (err: unknown) {
      setMagicDirectorMsg(
        err instanceof Error ? `⚠️ ${err.message}` : "⚠️ تعذر تشغيل المخرج التلقائي"
      );
    } finally {
      setMagicDirecting(false);
    }
  };

  const runViralRemixer = async () => {
    if (!remixSource.trim() || !productName.trim()) return;
    setRemixLoading(true);
    try {
      const res = await fetch("/api/viral-remixer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sourceScript: remixSource,
          productName,
          offer,
          dialect,
          adLang,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Remixer failed");
      if (Array.isArray(data.remixes)) {
        setRemixResult(data);
      }
    } catch {
      // silent UI fallback
    } finally {
      setRemixLoading(false);
    }
  };

  // V27 OMEGA: Built-in Studio Microphone Voiceover Recorder (Record your own real voice!)
  const toggleMicRecording = async () => {
    if (micRecording && micRecRef.current) {
      try { micRecRef.current.stop(); } catch {}
      setMicRecording(false);
      return;
    }
    setVoiceError("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const rec = new MediaRecorder(stream);
      micChunksRef.current = [];
      rec.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) micChunksRef.current.push(e.data);
      };
      rec.onstop = async () => {
        stream.getTracks().forEach((tr) => tr.stop());
        const blob = new Blob(micChunksRef.current, { type: rec.mimeType || "audio/webm" });
        const arr = await blob.arrayBuffer();
        const spoken = stripForSpeech(voiceScript) || activeVariant?.title || productName;
        const selectedVoice = VOICES.find((v) => v.id === voiceId) || VOICES[0];
        voiceBytesRef.current = { key: `${selectedVoice.id}::${spoken}`, bytes: arr.slice(0) };
        setVoiceAudioUrl(URL.createObjectURL(blob));
      };
      micRecRef.current = rec;
      rec.start();
      setMicRecording(true);
    } catch {
      setVoiceError(isEn ? "Microphone permission denied" : "يرجى السماح بصلاحية الميكروفون للتسجيل بصوتك");
    }
  };

  // V27 OMEGA: Export Pro .SRT Subtitles File (Ready for YouTube / CapCut / Premiere)
  const exportSrtSubtitles = () => {
    const spoken = stripForSpeech(voiceScript) || activeVariant?.body || productName;
    const words = spoken.split(/\s+/).filter(Boolean);
    if (words.length === 0) return;
    const fmt = (sec: number) => {
      const h = String(Math.floor(sec / 3600)).padStart(2, "0");
      const m = String(Math.floor((sec % 3600) / 60)).padStart(2, "0");
      const s = String(Math.floor(sec % 60)).padStart(2, "0");
      const ms = String(Math.floor((sec % 1) * 1000)).padStart(3, "0");
      return `${h}:${m}:${s},${ms}`;
    };
    const chunkSize = 5;
    const chunks: string[] = [];
    for (let i = 0; i < words.length; i += chunkSize) {
      chunks.push(words.slice(i, i + chunkSize).join(" "));
    }
    const perChunk = 2.1;
    const srt = chunks
      .map((line, idx) => `${idx + 1}\n${fmt(idx * perChunk)} --> ${fmt((idx + 1) * perChunk)}\n${line}\n`)
      .join("\n");
    const blob = new Blob([srt], { type: "text/plain;charset=utf-8" });
    const a = document.createElement("a");
    a.download = `wamda-subtitles-${Date.now()}.srt`;
    a.href = URL.createObjectURL(blob);
    a.click();
  };


  const copyTextHelper = (text: string, tag: string) => {
    navigator.clipboard.writeText(text);
    setCopiedTag(tag);
    setTimeout(() => setCopiedTag(""), 1800);
  };

  const copyAdText = () => {
    if (!activeVariant) return;
    const full = [
      activeVariant.title,
      "",
      activeVariant.body,
      "",
      `${activeVariant.cta}${cleanLink ? `\n👇 الرابط:\n${cleanLink}` : ""}`,
    ].join("\n");
    navigator.clipboard.writeText(full);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadPoster = async (format: PosterFormat = "post") => {
    if (!activeVariant) return;
    const t = THEMES[theme];
    const accentCol = brandColor || t.accent;
    const W = 1080;
    const H = format === "story" ? 1920 : format === "square" ? 1080 : 1350;
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, t.bg1);
    g.addColorStop(1, t.bg2);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    // Subtle ambient glow
    const glow = ctx.createRadialGradient(W / 2, H * 0.28, 30, W / 2, H * 0.28, 560);
    glow.addColorStop(0, "rgba(168, 85, 247, 0.22)");
    glow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    const imgTop = format === "story" ? 170 : format === "square" ? 70 : 90;
    const imgH = format === "story" ? 860 : format === "square" ? 440 : 610;
    const firstImg = clips.find((c) => c.type === "image");
    if (firstImg) {
      await new Promise<void>((resolve) => {
        const im = new Image();
        im.crossOrigin = "anonymous";
        im.onload = () => {
          const boxW = 920;
          const scale = Math.max(boxW / im.width, imgH / im.height);
          const dw = im.width * scale;
          const dh = im.height * scale;
          ctx.save();
          ctx.beginPath();
          ctx.roundRect(80, imgTop, boxW, imgH, 36);
          ctx.clip();
          ctx.drawImage(im, 80 + (boxW - dw) / 2, imgTop + (imgH - dh) / 2, dw, dh);
          ctx.restore();
          resolve();
        };
        im.onerror = () => resolve();
        im.src = firstImg.url;
      });
    }

    // Stamp Brand Logo badge if uploaded
    const logoImg = await loadBrandLogoImage();
    if (logoImg) {
      drawLogoBadge(ctx, logoImg, 54, 48, 114);
    }

    // Top Offer pill on Story format
    if (format === "story" && offer.trim()) {
      ctx.direction = "rtl";
      ctx.textAlign = "center";
      ctx.fillStyle = accentCol;
      ctx.beginPath();
      ctx.roundRect(210, 68, 660, 66, 33);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 30px sans-serif";
      ctx.fillText(offer.trim().slice(0, 34), W / 2, 111);
    }

    ctx.direction = adLang === "en" ? "ltr" : "rtl";
    ctx.textAlign = "center";
    ctx.fillStyle = t.text;
    const titleSize = format === "square" ? 48 : format === "story" ? 60 : 54;
    ctx.font = `bold ${titleSize}px sans-serif`;
    let y = firstImg
      ? imgTop + imgH + (format === "square" ? 72 : 90)
      : format === "story"
      ? 620
      : format === "square"
      ? 290
      : 420;

    wrapLines(ctx, activeVariant.title, 920)
      .slice(0, format === "square" ? 2 : 3)
      .forEach((line) => {
        ctx.fillText(line, W / 2, y);
        y += titleSize + 16;
      });

    ctx.fillStyle = "rgba(255,255,255,0.88)";
    const bodySize = format === "square" ? 30 : format === "story" ? 38 : 34;
    ctx.font = `${bodySize}px sans-serif`;
    wrapLines(ctx, activeVariant.body, 900)
      .slice(0, format === "square" ? 3 : 4)
      .forEach((line) => {
        ctx.fillText(line, W / 2, y + 10);
        y += bodySize + 16;
      });

    const ctaY = H - (cleanLink ? 220 : 160);
    ctx.fillStyle = accentCol;
    ctx.beginPath();
    ctx.roundRect(210, ctaY, 660, 96, 48);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 40px sans-serif";
    ctx.fillText(activeVariant.cta.slice(0, 28), W / 2, ctaY + 62);

    if (cleanLink) {
      ctx.fillStyle = t.badge;
      ctx.font = "bold 26px sans-serif";
      ctx.fillText(cleanLink.replace(/^https?:\/\//, "").slice(0, 52), W / 2, H - 62);
    }

    const qrImg = await loadQrImage(cleanLink);
    if (qrImg) {
      const qrSize = format === "square" ? 116 : 136;
      const qx = 46;
      const qy = H - qrSize - 42;
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.roundRect(qx - 8, qy - 8, qrSize + 16, qrSize + 16, 18);
      ctx.fill();
      ctx.drawImage(qrImg, qx, qy, qrSize, qrSize);
    }

    const a = document.createElement("a");
    a.download = `wamda-${format}-${Date.now()}.png`;
    a.href = canvas.toDataURL("image/png");
    a.click();
  };

  // V23 MP4 DURATION HEADER FIXER: patches mvhd/tkhd/mdhd duration so TikTok/Reels/YouTube read exact duration (never 0s!)
  const patchMp4Duration = async (blob: Blob, durationSec: number): Promise<Blob> => {
    try {
      if (!blob.type.includes("mp4") || !durationSec || durationSec < 1) return blob;
      const buf = await blob.arrayBuffer();
      const bytes = new Uint8Array(buf);
      const view = new DataView(buf);
      const len = bytes.length;
      const readType = (pos: number) =>
        String.fromCharCode(bytes[pos], bytes[pos + 1], bytes[pos + 2], bytes[pos + 3]);

      let movieTimescale = 1000;
      const walkBoxes = (start: number, end: number) => {
        let pos = start;
        while (pos + 8 <= end) {
          let size = view.getUint32(pos, false);
          const type = readType(pos + 4);
          if (size === 0) size = end - pos;
          if (size < 8 || pos + size > end) break;

          if (type === "moov" || type === "trak" || type === "mdia") {
            walkBoxes(pos + 8, pos + size);
          } else if (type === "mvhd" || type === "mdhd") {
            const ver = bytes[pos + 8];
            if (ver === 0 && pos + 28 <= pos + size) {
              const ts = view.getUint32(pos + 20, false) || 1000;
              if (type === "mvhd") movieTimescale = ts;
              const curDur = view.getUint32(pos + 24, false);
              if (curDur === 0 || curDur === 0xffffffff || curDur < ts * 2) {
                view.setUint32(pos + 24, Math.round(durationSec * ts), false);
              }
            } else if (ver === 1 && pos + 40 <= pos + size) {
              const ts = view.getUint32(pos + 28, false) || 1000;
              if (type === "mvhd") movieTimescale = ts;
              const hi = view.getUint32(pos + 32, false);
              const lo = view.getUint32(pos + 36, false);
              if ((hi === 0 && lo < ts * 2) || (hi === 0xffffffff && lo === 0xffffffff)) {
                view.setUint32(pos + 32, 0, false);
                view.setUint32(pos + 36, Math.round(durationSec * ts), false);
              }
            }
          } else if (type === "tkhd") {
            const ver = bytes[pos + 8];
            if (ver === 0 && pos + 32 <= pos + size) {
              const curDur = view.getUint32(pos + 28, false);
              if (curDur === 0 || curDur === 0xffffffff || curDur < movieTimescale * 2) {
                view.setUint32(pos + 28, Math.round(durationSec * movieTimescale), false);
              }
            } else if (ver === 1 && pos + 44 <= pos + size) {
              const hi = view.getUint32(pos + 36, false);
              const lo = view.getUint32(pos + 40, false);
              if ((hi === 0 && lo < movieTimescale * 2) || (hi === 0xffffffff && lo === 0xffffffff)) {
                view.setUint32(pos + 36, 0, false);
                view.setUint32(pos + 40, Math.round(durationSec * movieTimescale), false);
              }
            }
          }
          pos += size;
        }
      };

      walkBoxes(0, len);
      return new Blob([buf], { type: blob.type || "video/mp4" });
    } catch {
      return blob;
    }
  };

  const generateCinemaVideo = async () => {
    if (!activeVariant) return;
    setRendering(true);
    setRenderProgress(5);
    setVoiceError("");
    setVideoUrl("");

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const audioCtx = new AudioCtx();
    audioCtx.resume().catch(() => {});
    const rawDest = audioCtx.createMediaStreamDestination();
    // V27 OMEGA: Broadcast Studio Mastering Chain (Warm EQ + Presence Boost + Dynamics Compressor — ZERO clipping!)
    const masterBus = audioCtx.createGain();
    masterBus.gain.value = 1.05;
    const warmEq = audioCtx.createBiquadFilter();
    warmEq.type = "lowshelf";
    warmEq.frequency.value = 180;
    warmEq.gain.value = 2.0;
    const presenceEq = audioCtx.createBiquadFilter();
    presenceEq.type = "peaking";
    presenceEq.frequency.value = 3200;
    presenceEq.Q.value = 1.1;
    presenceEq.gain.value = 2.5;
    const compressor = audioCtx.createDynamicsCompressor();
    compressor.threshold.value = -16;
    compressor.knee.value = 18;
    compressor.ratio.value = 4.5;
    compressor.attack.value = 0.005;
    compressor.release.value = 0.14;
    masterBus.connect(warmEq);
    warmEq.connect(presenceEq);
    presenceEq.connect(compressor);
    compressor.connect(rawDest);
    const dest = masterBus as unknown as MediaStreamAudioDestinationNode;
    (dest as unknown as { stream: MediaStream }).stream = rawDest.stream;

    const keepOsc = audioCtx.createOscillator();
    const keepGain = audioCtx.createGain();
    keepOsc.frequency.value = 60;
    keepGain.gain.value = 0.00015;
    keepOsc.connect(keepGain);
    keepGain.connect(dest);
    keepGain.connect(audioCtx.destination);
    keepOsc.start();

    // V22 PRO SOUND DESIGNER ENGINE (100% ZERO MUSIC — Stereo Air Whoosh, Trailer Riser, Shutter, Taptic, Crystal Ping)
    let panSide = -1;
    const makeStereoOut = (atTime: number) => {
      try {
        if (typeof audioCtx.createStereoPanner === "function") {
          const panner = audioCtx.createStereoPanner();
          panSide = -panSide;
          panner.pan.setValueAtTime(panSide * 0.55, atTime);
          panner.pan.linearRampToValueAtTime(-panSide * 0.55, atTime + 0.28);
          panner.connect(dest);
          return panner;
        }
      } catch {}
      return dest;
    };

    const triggerIntroSlamSfx = (atTime: number) => {
      const out = makeStereoOut(atTime);
      const riseDur = sfxPack === "viral" ? 0.24 : 0.48;
      const rBuf = audioCtx.createBuffer(1, Math.floor(audioCtx.sampleRate * riseDur), audioCtx.sampleRate);
      const rCh = rBuf.getChannelData(0);
      let rb = 0;
      for (let i = 0; i < rCh.length; i++) {
        const w = Math.random() * 2 - 1;
        rb = 0.96 * rb + w * 0.08;
        rCh[i] = rb * 2.1;
      }
      const rSrc = audioCtx.createBufferSource();
      rSrc.buffer = rBuf;
      const rFilt = audioCtx.createBiquadFilter();
      rFilt.type = "bandpass";
      rFilt.frequency.setValueAtTime(180, atTime);
      rFilt.frequency.exponentialRampToValueAtTime(sfxPack === "apple" ? 1400 : 2800, atTime + riseDur);
      rFilt.Q.value = 2.0;
      const rGain = audioCtx.createGain();
      rGain.gain.setValueAtTime(0.001, atTime);
      rGain.gain.exponentialRampToValueAtTime(sfxPack === "apple" ? 0.22 : 0.36, atTime + riseDur * 0.9);
      rGain.gain.exponentialRampToValueAtTime(0.001, atTime + riseDur);
      rSrc.connect(rFilt);
      rFilt.connect(rGain);
      rGain.connect(out);
      rSrc.start(atTime);

      const hitAt = atTime + riseDur * 0.85;
      const sub = audioCtx.createOscillator();
      const sg = audioCtx.createGain();
      sub.type = "sine";
      sub.frequency.setValueAtTime(sfxPack === "apple" ? 135 : 108, hitAt);
      sub.frequency.exponentialRampToValueAtTime(sfxPack === "apple" ? 48 : 28, hitAt + 0.45);
      sg.gain.setValueAtTime(0.001, hitAt);
      sg.gain.linearRampToValueAtTime(sfxPack === "apple" ? 0.32 : 0.56, hitAt + 0.02);
      sg.gain.exponentialRampToValueAtTime(0.001, hitAt + 0.48);
      sub.connect(sg);
      sg.connect(dest);
      sub.start(hitAt);
      sub.stop(hitAt + 0.5);

      const ping = audioCtx.createOscillator();
      const pg = audioCtx.createGain();
      ping.type = "sine";
      ping.frequency.setValueAtTime(sfxPack === "apple" ? 1760 : 2200, hitAt);
      ping.frequency.exponentialRampToValueAtTime(1180, hitAt + 0.14);
      pg.gain.setValueAtTime(0.001, hitAt);
      pg.gain.linearRampToValueAtTime(0.11, hitAt + 0.01);
      pg.gain.exponentialRampToValueAtTime(0.001, hitAt + 0.16);
      ping.connect(pg);
      pg.connect(out);
      ping.start(hitAt);
      ping.stop(hitAt + 0.18);
    };

    const triggerCutSfx = (atTime: number, ducked: boolean) => {
      const volScale = ducked ? 0.2 : sfxPack === "apple" ? 0.42 : 0.62;
      const out = makeStereoOut(atTime);
      const dur = sfxPack === "viral" ? 0.2 : sfxPack === "apple" ? 0.28 : 0.36;
      const buf = audioCtx.createBuffer(1, Math.floor(audioCtx.sampleRate * dur), audioCtx.sampleRate);
      const ch = buf.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0;
      for (let i = 0; i < ch.length; i++) {
        const w = Math.random() * 2 - 1;
        b0 = 0.997 * b0 + w * 0.029;
        b1 = 0.985 * b1 + w * 0.032;
        b2 = 0.95 * b2 + w * 0.048;
        ch[i] = (b0 + b1 + b2 + w * (sfxPack === "viral" ? 0.06 : 0.02)) * 1.65;
      }
      const noise = audioCtx.createBufferSource();
      noise.buffer = buf;
      const filter = audioCtx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(sfxPack === "viral" ? 500 : 280, atTime);
      filter.frequency.exponentialRampToValueAtTime(sfxPack === "viral" ? 2600 : 1850, atTime + dur * 0.42);
      filter.frequency.exponentialRampToValueAtTime(220, atTime + dur);
      filter.Q.value = sfxPack === "apple" ? 1.1 : 1.7;
      const g = audioCtx.createGain();
      g.gain.setValueAtTime(0.001, atTime);
      g.gain.linearRampToValueAtTime(0.46 * volScale, atTime + dur * 0.32);
      g.gain.exponentialRampToValueAtTime(0.001, atTime + dur);
      noise.connect(filter);
      filter.connect(g);
      g.connect(out);
      noise.start(atTime);

      const sub = audioCtx.createOscillator();
      const sg = audioCtx.createGain();
      sub.type = "sine";
      sub.frequency.setValueAtTime(sfxPack === "apple" ? 120 : 96, atTime);
      sub.frequency.exponentialRampToValueAtTime(32, atTime + 0.32);
      sg.gain.setValueAtTime(0.001, atTime);
      sg.gain.linearRampToValueAtTime(0.46 * volScale, atTime + 0.022);
      sg.gain.exponentialRampToValueAtTime(0.001, atTime + 0.35);
      sub.connect(sg);
      sg.connect(dest);
      sub.start(atTime);
      sub.stop(atTime + 0.37);
    };

    const triggerPopSfx = (atTime: number) => {
      const out = makeStereoOut(atTime);
      const pop = audioCtx.createOscillator();
      const pg = audioCtx.createGain();
      pop.type = sfxPack === "apple" ? "sine" : "triangle";
      pop.frequency.setValueAtTime(sfxPack === "viral" ? 740 : sfxPack === "apple" ? 1120 : 580, atTime);
      pop.frequency.exponentialRampToValueAtTime(sfxPack === "apple" ? 640 : 180, atTime + 0.075);
      pg.gain.setValueAtTime(0.001, atTime);
      pg.gain.linearRampToValueAtTime(sfxPack === "apple" ? 0.13 : 0.19, atTime + 0.01);
      pg.gain.exponentialRampToValueAtTime(0.001, atTime + 0.085);
      pop.connect(pg);
      pg.connect(out);
      pop.start(atTime);
      pop.stop(atTime + 0.095);
    };

    try {
      let voiceBuffer: AudioBuffer | null = null;
      if (voiceEnabled && stripForSpeech(voiceScript)) {
        setRenderStatus("🎙️ جاري تسجيل صوت المذيع البشري...");
        try {
          const wavBytes = await fetchVoiceoverBytes();
          voiceBuffer = await audioCtx.decodeAudioData(wavBytes.slice(0));
        } catch (vErr: unknown) {
          setVoiceError(
            vErr instanceof Error
              ? `${vErr.message} (سيتم إخراج الفيديو بالمؤثرات السينمائية فقط)`
              : "تعذر توليد صوت المذيع، جاري الإخراج بالمؤثرات فقط"
          );
        }
        setRenderProgress(22);
      }

      setRenderStatus("🎬 جاري تجهيز المشاهد والمونتاج...");
      type LoadedAsset =
        | { kind: "image"; el: HTMLImageElement }
        | { kind: "video"; el: HTMLVideoElement; gainNode: GainNode | null };
      const assets: LoadedAsset[] = [];
      let hasVideoWithAudio = false;

      for (let i = 0; i < clips.length; i++) {
        const clip = clips[i];
        if (clip.type === "image") {
          const img = await new Promise<HTMLImageElement | null>((resolve) => {
            const im = new Image();
            im.crossOrigin = "anonymous";
            im.onload = () => resolve(im);
            im.onerror = () => resolve(null);
            im.src = clip.url;
          });
          if (img) assets.push({ kind: "image", el: img });
        } else {
          const vid = await new Promise<HTMLVideoElement | null>((resolve) => {
            const v = document.createElement("video");
            v.crossOrigin = "anonymous";
            v.muted = !keepClipAudio;
            v.volume = keepClipAudio ? 1 : 0;
            v.playsInline = true;
            v.loop = true;
            v.onloadeddata = () => resolve(v);
            v.onerror = () => resolve(null);
            v.src = clip.url;
            v.load();
          });
          if (vid) {
            let gainNode: GainNode | null = null;
            if (keepClipAudio) {
              try {
                const mediaSrc = audioCtx.createMediaElementSource(vid);
                gainNode = audioCtx.createGain();
                gainNode.gain.value = 0;
                mediaSrc.connect(gainNode);
                gainNode.connect(dest);
                hasVideoWithAudio = true;
              } catch {
                vid.muted = true;
              }
            }
            vid.currentTime = 0;
            vid.play().catch(() => {});
            assets.push({ kind: "video", el: vid, gainNode });
          }
        }
      }

      const useVoiceNow = Boolean(voiceBuffer && audioMixMode !== "clipOnly");
      const voiceDur = useVoiceNow && voiceBuffer ? voiceBuffer.duration : 0;
      // Add extra solo showcase seconds for screen-recording audio when video clip is present!
      const extraClipShowcaseSec =
        hasVideoWithAudio && useVoiceNow
          ? audioMixMode === "sequential"
            ? 4.2
            : 2.8
          : 0;

      const outroSec = 1.8;
      const paceUnit = videoPace === "fast" ? 1.85 : videoPace === "smooth" ? 3.4 : 2.6;
      const minScenes = videoPace === "fast" ? 5 : 3;
      const sceneCount = Math.max(minScenes, assets.length);
      const mainSec = useVoiceNow
        ? Math.max(6.0, voiceDur + 0.35 + extraClipShowcaseSec)
        : Math.max(7.4, sceneCount * paceUnit);
      const totalSec = mainSec + outroSec;
      const sceneSec = mainSec / sceneCount;
      const activeGradeFilter =
        (COLOR_GRADES.find((g) => g.id === colorGrade) || COLOR_GRADES[0]).filter;

      // Pre-compute 10Hz voice activity envelope for smooth real-time Auto-Ducking!
      const voiceEnv: number[] = [];
      if (useVoiceNow && voiceBuffer) {
        const ch0 = voiceBuffer.getChannelData(0);
        const step = Math.max(1, Math.floor(voiceBuffer.sampleRate / 10));
        for (let p = 0; p < ch0.length; p += step) {
          let sumSq = 0;
          const end = Math.min(ch0.length, p + step);
          for (let j = p; j < end; j++) sumSq += ch0[j] * ch0[j];
          voiceEnv.push(Math.sqrt(sumSq / Math.max(1, end - p)));
        }
      }

      const W = videoAspect === "16:9" ? 1280 : videoAspect === "1:1" ? 900 : 720;
      const H = videoAspect === "16:9" ? 720 : videoAspect === "1:1" ? 900 : 1280;
      const resScale = videoQuality === "1080p" ? 1.5 : 1;
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(W * resScale);
      canvas.height = Math.round(H * resScale);
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      if (audioCtx.state === "suspended") await audioCtx.resume();
      const startAudioAt = audioCtx.currentTime + 0.08;

      if (useVoiceNow && voiceBuffer) {
        const voiceSrc = audioCtx.createBufferSource();
        voiceSrc.buffer = voiceBuffer;
        const comp = audioCtx.createDynamicsCompressor();
        comp.threshold.value = -16;
        comp.ratio.value = 3.5;
        const vGain = audioCtx.createGain();
        vGain.gain.value = Math.max(0.05, (voiceVolume / 100) * 1.25);
        voiceSrc.connect(comp);
        comp.connect(vGain);
        vGain.connect(dest);
        voiceSrc.start(startAudioAt);
      }

      const duck = Boolean(voiceBuffer);
      for (let s = 0; s < sceneCount; s++) {
        triggerCutSfx(startAudioAt + s * sceneSec, duck);
      }
      triggerCutSfx(startAudioAt + mainSec, false);

      const canvasStream = canvas.captureStream(30);
      const combined = new MediaStream([
        ...canvasStream.getVideoTracks(),
        ...dest.stream.getAudioTracks(),
      ]);
      const mimeCandidates = [
        "video/mp4;codecs=avc1.42E01E,mp4a.40.2",
        "video/mp4;codecs=avc1,mp4a.40.2",
        "video/mp4;codecs=h264,aac",
        "video/mp4",
        "video/webm;codecs=vp9,opus",
        "video/webm;codecs=vp8,opus",
        "video/webm",
      ];
      const mimeType =
        mimeCandidates.find((m) => MediaRecorder.isTypeSupported(m)) || "";
      const isMp4 = mimeType.includes("mp4");
      setVideoExt(isMp4 ? "mp4" : "webm");

      const recorder = new MediaRecorder(
        combined,
        mimeType ? { mimeType, videoBitsPerSecond: videoQuality === "1080p" ? 8000000 : 4200000 } : undefined
      );
      const chunks: Blob[] = [];
      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunks.push(e.data);
      };
      const recordedDone = new Promise<Blob>((resolve) => {
        let resolved = false;
        const done = () => {
          if (resolved) return;
          resolved = true;
          resolve(new Blob(chunks, { type: mimeType || (isMp4 ? "video/mp4" : "video/webm") }));
        };
        recorder.onstop = done;
        recorder.onerror = done;
      });

      const t = THEMES[theme];
      const videoAccent = brandColor || t.accent;
      const videoLogo = await loadBrandLogoImage();
      const videoQr = await loadQrImage(cleanLink);
      let presenterAsset: { kind: "image"; el: HTMLImageElement } | { kind: "video"; el: HTMLVideoElement } | null = null;
      if (presenterUrl && presenterKind === "image") {
        const pim = await new Promise<HTMLImageElement | null>((res) => {
          const im = new Image();
          im.onload = () => res(im);
          im.onerror = () => res(null);
          im.src = presenterUrl;
        });
        if (pim) presenterAsset = { kind: "image", el: pim };
      } else if (presenterUrl && presenterKind === "video") {
        const pv = await new Promise<HTMLVideoElement | null>((res) => {
          const v = document.createElement("video");
          v.src = presenterUrl;
          v.muted = true;
          v.loop = true;
          v.playsInline = true;
          v.onloadeddata = () => res(v);
          v.onerror = () => res(null);
        });
        if (pv) {
          try { await pv.play(); } catch {}
          presenterAsset = { kind: "video", el: pv };
        }
      }
      if (introSlam) {
        triggerIntroSlamSfx(startAudioAt + 0.02);
      }
      if (motionStickers) {
        triggerPopSfx(startAudioAt + 0.35);
        triggerPopSfx(startAudioAt + Math.max(1.2, mainSec * 0.55));
      }
      const spokenText = stripForSpeech(voiceScript);
      const buildExactCaptions = (text: string): string[] => {
        const allWords = text.split(/\s+/).filter(Boolean);
        if (allWords.length === 0) return [];
        const chunks: string[] = [];
        const chunkSize = 5;
        for (let i = 0; i < allWords.length; i += chunkSize) {
          chunks.push(allWords.slice(i, i + chunkSize).join(" "));
        }
        return chunks;
      };
      const exactVoiceCaptions =
        useVoiceNow && spokenText ? buildExactCaptions(spokenText) : [];
      const captions =
        exactVoiceCaptions.length > 0
          ? exactVoiceCaptions
          : [
              activeVariant.title,
              ...(result?.videoScript?.map((s) => s.text) || [activeVariant.body]),
              activeVariant.cta,
            ].filter(Boolean);
      const captionTotalSec =
        exactVoiceCaptions.length > 0 && voiceDur > 0.5 ? voiceDur : mainSec;

      const bokeh = Array.from({ length: 18 }, (_, i) => ({
        x: (i * 137) % W,
        y: (i * 211) % H,
        r: 14 + (i % 5) * 10,
        vy: 18 + (i % 4) * 12,
      }));

      const drawMediaCover = (asset: LoadedAsset, zoom: number, ox = 0, oy = 0) => {
        const iw = asset.kind === "image" ? asset.el.naturalWidth : asset.el.videoWidth;
        const ih = asset.kind === "image" ? asset.el.naturalHeight : asset.el.videoHeight;
        if (!iw || !ih) return;
        const scale = Math.max(W / iw, H / ih) * zoom;
        const dw = iw * scale;
        const dh = ih * scale;
        ctx.save();
        ctx.filter = activeGradeFilter;
        ctx.drawImage(asset.el, (W - dw) / 2 + ox, (H - dh) / 2 + oy, dw, dh);
        ctx.restore();
      };

      const drawPhoneShowcase3D = (asset: LoadedAsset, elapsedSec: number, punchZoom: number) => {
        // Blurred ambient background from the clip itself
        ctx.save();
        ctx.filter = "blur(26px) brightness(0.42) saturate(1.4)";
        const iw = asset.kind === "image" ? asset.el.naturalWidth : asset.el.videoWidth;
        const ih = asset.kind === "image" ? asset.el.naturalHeight : asset.el.videoHeight;
        if (iw && ih) {
          const bsc = Math.max(W / iw, H / ih) * 1.15;
          ctx.drawImage(asset.el, (W - iw * bsc) / 2, (H - ih * bsc) / 2, iw * bsc, ih * bsc);
        }
        ctx.restore();

        // Floating 3D Titanium Smartphone Frame
        const pw = 420;
        const ph = 770;
        const floatY = Math.sin(elapsedSec * 2.2) * 10;
        const tilt = Math.sin(elapsedSec * 1.5) * 0.025;
        ctx.save();
        ctx.translate(W / 2, 540 + floatY);
        ctx.rotate(tilt);
        ctx.scale(punchZoom, punchZoom);

        // Soft studio drop shadow
        ctx.shadowColor = "rgba(0,0,0,0.75)";
        ctx.shadowBlur = 55;
        ctx.shadowOffsetY = 28;
        ctx.fillStyle = "#18181b";
        ctx.beginPath();
        ctx.roundRect(-pw / 2 - 14, -ph / 2 - 14, pw + 28, ph + 28, 56);
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.shadowOffsetY = 0;

        // Titanium metallic outer rim
        ctx.strokeStyle = "rgba(255,255,255,0.38)";
        ctx.lineWidth = 4;
        ctx.stroke();

        // Clip inner screen & draw crisp app recording / photo
        ctx.save();
        ctx.beginPath();
        ctx.roundRect(-pw / 2, -ph / 2, pw, ph, 44);
        ctx.clip();
        ctx.fillStyle = "#000000";
        ctx.fillRect(-pw / 2, -ph / 2, pw, ph);
        if (iw && ih) {
          const sc = Math.max(pw / iw, ph / ih);
          const dw = iw * sc;
          const dh = ih * sc;
          ctx.filter = activeGradeFilter;
          ctx.drawImage(asset.el, -dw / 2, -dh / 2, dw, dh);
          ctx.filter = "none";
        }
        // Dynamic glass reflection sweep across screen
        const glareX = ((elapsedSec * 260) % (pw * 2.4)) - pw * 1.2;
        const glare = ctx.createLinearGradient(glareX, -ph / 2, glareX + 180, ph / 2);
        glare.addColorStop(0, "rgba(255,255,255,0)");
        glare.addColorStop(0.5, "rgba(255,255,255,0.16)");
        glare.addColorStop(1, "rgba(255,255,255,0)");
        ctx.fillStyle = glare;
        ctx.fillRect(-pw / 2, -ph / 2, pw, ph);
        ctx.restore();

        // Dynamic Island notch
        ctx.fillStyle = "#09090b";
        ctx.beginPath();
        ctx.roundRect(-56, -ph / 2 + 14, 112, 26, 13);
        ctx.fill();

        ctx.restore();
      };

      setRenderStatus("✨ جاري إخراج المونتاج السينمائي...");
      recorder.start();
      const t0 = performance.now();

      await new Promise<void>((resolve) => {
        let finished = false;
        const finishNow = () => {
          if (finished) return;
          finished = true;
          try {
            if (recorder.state !== "inactive") recorder.stop();
          } catch {}
          resolve();
        };
        const safetyTimer = window.setTimeout(finishNow, Math.ceil((totalSec + 3) * 1000));
        const tick = () => {
          if (finished) return;
          const elapsed = Math.max(0, (performance.now() - t0) / 1000);
          setRenderProgress(Math.min(99, 25 + Math.round((elapsed / Math.max(1, totalSec)) * 74)));
          try {
          ctx.setTransform(resScale, 0, 0, resScale, 0, 0);

          const bg = ctx.createLinearGradient(0, 0, W, H);
          bg.addColorStop(0, t.bg1);
          bg.addColorStop(1, t.bg2);
          ctx.fillStyle = bg;
          ctx.fillRect(0, 0, W, H);

          // Real-time Smart Audio Mixer for uploaded screen recordings!
          const activeSceneIdx = Math.max(0, Math.min(sceneCount - 1, Math.floor(elapsed / Math.max(0.2, sceneSec))));
          const activeAssetIdx = assets.length > 0 ? activeSceneIdx % assets.length : -1;
          const envIdx = Math.floor(elapsed * 10);
          const narratorSpeaking =
            useVoiceNow && elapsed < voiceDur && (voiceEnv[envIdx] || 0) > 0.022;
          const targetClipBase = Math.max(0, clipVolume / 100);
          let desiredClipGain = targetClipBase;
          if (elapsed >= mainSec) {
            desiredClipGain = 0;
          } else if (useVoiceNow) {
            if (audioMixMode === "sequential") {
              desiredClipGain = elapsed < voiceDur ? targetClipBase * 0.28 : targetClipBase * 1.08;
            } else {
              // Smart Auto-Ducking: clearly audible under narrator (55%), jumps to 105% in pauses & after narrator!
              desiredClipGain = narratorSpeaking ? targetClipBase * 0.55 : targetClipBase * 1.05;
            }
          }
          assets.forEach((a, ai) => {
            if (a.kind === "video" && a.gainNode) {
              const isVisible =
                ai === activeAssetIdx || (videoMode === "beforeAfter" && (ai === 0 || ai === 1));
              const gVal = isVisible ? desiredClipGain : 0;
              a.gainNode.gain.setTargetAtTime(gVal, audioCtx.currentTime, 0.08);
            }
          });

          if (elapsed < mainSec) {
            const sIdx = activeSceneIdx;
            const localT = (elapsed - sIdx * sceneSec) / sceneSec;
            const easeOut = 1 - Math.pow(1 - Math.min(1, localT * 3), 3);

            if (assets.length > 0) {
              if (videoMode === "beforeAfter" && assets.length >= 2) {
                const prog = (elapsed / mainSec) % 1;
                const splitX = Math.round(W * (0.18 + 0.64 * (0.5 + 0.5 * Math.sin(prog * Math.PI * 2 - Math.PI / 2))));
                drawMediaCover(assets[0], 1.06);
                ctx.save();
                ctx.beginPath();
                ctx.rect(0, 0, splitX, H);
                ctx.clip();
                drawMediaCover(assets[1], 1.08);
                ctx.restore();
                // Glowing divider bar
                ctx.fillStyle = "#fde047";
                ctx.fillRect(splitX - 3, 0, 6, H);
                ctx.direction = "rtl";
                ctx.font = "bold 26px sans-serif";
                ctx.fillStyle = "rgba(0,0,0,0.72)";
                ctx.beginPath();
                ctx.roundRect(28, 155, 130, 48, 24);
                ctx.roundRect(W - 158, 155, 130, 48, 24);
                ctx.fill();
                ctx.textAlign = "center";
                ctx.fillStyle = "#4ade80";
                ctx.fillText(adLang === "en" ? "AFTER ✓" : "بعد ✅", 93, 188);
                ctx.fillStyle = "#fb7185";
                ctx.fillText(adLang === "en" ? "BEFORE ✕" : "قبل ❌", W - 93, 188);
              } else if (videoMode === "phoneShowcase") {
                const curAsset = assets[sIdx % assets.length];
                const punch = localT < 0.2 ? 1.09 - (localT / 0.2) * 0.09 : 1.0;
                drawPhoneShowcase3D(curAsset, elapsed, punch);
              } else {
                const curAsset = assets[sIdx % assets.length];
                const prevAsset = assets[(sIdx - 1 + assets.length) % assets.length];
                const transType = sIdx % 6;
                // Impact micro-shake on first 0.22s of every cut (synced with sub-bass drop!)
                const shakeAmp = localT < 0.22 ? (1 - localT / 0.22) * 7 : 0;
                const shakeX = shakeAmp ? Math.sin(elapsed * 95) * shakeAmp : 0;
                const shakeY = shakeAmp ? Math.cos(elapsed * 85) * shakeAmp : 0;
                const punchZoom = localT < 0.24 ? 1.24 - easeOut * 0.18 : 1.06 + localT * 0.12;

                if (sIdx > 0 && localT < 0.24) {
                  const p = localT / 0.24;
                  drawMediaCover(prevAsset, 1.08 + p * 0.16);
                  ctx.save();
                  if (transType === 0) {
                    ctx.translate((1 - easeOut) * W, 0);
                  } else if (transType === 1) {
                    ctx.beginPath();
                    ctx.arc(W / 2, H / 2, easeOut * H * 0.85, 0, Math.PI * 2);
                    ctx.clip();
                  } else if (transType === 2) {
                    ctx.beginPath();
                    ctx.moveTo(0, 0);
                    ctx.lineTo(W * easeOut * 1.4, 0);
                    ctx.lineTo(W * easeOut * 1.4 - 220, H);
                    ctx.lineTo(0, H);
                    ctx.closePath();
                    ctx.clip();
                  } else if (transType === 3) {
                    // Split shutter open from center
                    const halfH = (H / 2) * easeOut;
                    ctx.beginPath();
                    ctx.rect(0, H / 2 - halfH, W, halfH * 2);
                    ctx.clip();
                  } else if (transType === 4) {
                    // Vertical whip up
                    ctx.translate(0, (1 - easeOut) * H * 0.55);
                    ctx.globalAlpha = easeOut;
                  } else {
                    ctx.globalAlpha = easeOut;
                  }
                  drawMediaCover(curAsset, punchZoom, shakeX, shakeY);
                  ctx.restore();

                  // Cinema Flash-Cut Glow
                  if (p < 0.45) {
                    ctx.fillStyle = `rgba(255,255,255,${((1 - p / 0.45) * 0.34).toFixed(3)})`;
                    ctx.fillRect(0, 0, W, H);
                  }
                } else {
                  const panX = (sIdx % 2 === 0 ? 1 : -1) * (localT - 0.5) * 34;
                  drawMediaCover(curAsset, punchZoom, panX + shakeX, shakeY);
                }
              }
            }

            const vig = ctx.createLinearGradient(0, 0, 0, H);
            vig.addColorStop(0, "rgba(0,0,0,0.48)");
            vig.addColorStop(0.45, "rgba(0,0,0,0.12)");
            vig.addColorStop(0.75, "rgba(0,0,0,0.68)");
            vig.addColorStop(1, "rgba(0,0,0,0.92)");
            ctx.fillStyle = vig;
            ctx.fillRect(0, 0, W, H);

            ctx.save();
            const lx = ((elapsed * 140) % (W + 300)) - 150;
            const leak = ctx.createRadialGradient(lx, 240, 10, lx, 240, 260);
            leak.addColorStop(0, "rgba(255,210,140,0.18)");
            leak.addColorStop(1, "rgba(255,210,140,0)");
            ctx.fillStyle = leak;
            ctx.fillRect(0, 0, W, H);
            if (cinemaParticles) {
              bokeh.forEach((b) => {
                const by = (b.y - elapsed * b.vy + H * 10) % H;
                ctx.fillStyle = "rgba(255,255,255,0.09)";
                ctx.beginPath();
                ctx.arc(b.x, by, b.r, 0, Math.PI * 2);
                ctx.fill();
              });
              // V28 INFINITY: Cinematic multi-depth glowing bokeh & gold/violet/cyan sparks
              for (let sp = 0; sp < 20; sp++) {
                const sx = ((sp * 89 + Math.sin(elapsed * 1.5 + sp) * 24 + elapsed * (28 + (sp % 4) * 13)) % (W + 40)) - 20;
                const sy = H - ((elapsed * (52 + (sp % 5) * 20) + sp * 115) % (H + 60));
                const sr = 2.2 + (sp % 4) * 1.6;
                ctx.fillStyle =
                  sp % 3 === 0
                    ? "rgba(253,224,71,0.62)"
                    : sp % 3 === 1
                    ? "rgba(192,132,252,0.52)"
                    : "rgba(34,211,238,0.48)";
                ctx.beginPath();
                ctx.arc(sx, sy, sr, 0, Math.PI * 2);
                ctx.fill();
              }
            }
            ctx.restore();

            // V21 KINETIC INTRO HOOK SLAM (0.0s - 1.15s) — stops scroll immediately!
            if (introSlam && elapsed < 1.15) {
              const ip = elapsed / 1.15;
              const slamScale = ip < 0.25 ? 1.65 - (ip / 0.25) * 0.65 : 1.0 + Math.sin(ip * Math.PI) * 0.04;
              const slamAlpha = ip > 0.78 ? Math.max(0, 1 - (ip - 0.78) / 0.22) : 1;
              ctx.save();
              ctx.globalAlpha = slamAlpha;
              ctx.fillStyle = "rgba(6,4,14,0.48)";
              ctx.fillRect(0, 0, W, H);
              ctx.translate(W / 2, H * 0.42);
              ctx.scale(slamScale, slamScale);
              ctx.direction = adLang === "en" ? "ltr" : "rtl";
              ctx.textAlign = "center";
              ctx.fillStyle = "#fde047";
              ctx.font = "900 54px sans-serif";
              ctx.shadowColor = "rgba(0,0,0,0.9)";
              ctx.shadowBlur = 18;
              wrapLines(ctx, activeVariant.title, W - 120)
                .slice(0, 2)
                .forEach((ln, li) => {
                  ctx.fillText(ln, 0, -20 + li * 68);
                });
              ctx.shadowBlur = 0;
              ctx.restore();
            }

            // V21 ANIMATED MOTION GRAPHICS STICKERS (Trust 5-Stars + Pulsing Offer Ribbon + Bouncing Link Arrow)
            if (motionStickers && elapsed >= 1.0) {
              // Top-left rotating Offer Badge
              const pulse = 1 + Math.sin(elapsed * 7) * 0.05;
              ctx.save();
              ctx.translate(W - 110, 215);
              ctx.rotate(-0.08 + Math.sin(elapsed * 3.5) * 0.04);
              ctx.scale(pulse, pulse);
              ctx.fillStyle = "#f43f5e";
              ctx.beginPath();
              ctx.roundRect(-84, -26, 168, 52, 26);
              ctx.fill();
              ctx.strokeStyle = "#fde047";
              ctx.lineWidth = 2.5;
              ctx.stroke();
              ctx.direction = adLang === "en" ? "ltr" : "rtl";
              ctx.textAlign = "center";
              ctx.fillStyle = "#ffffff";
              ctx.font = "900 22px sans-serif";
              ctx.fillText(adLang === "en" ? "🔥 HOT DEAL" : "🔥 عرض خاص", 0, 8);
              ctx.restore();

              // Mid-video 5-Star Social Proof Pill
              if (elapsed > mainSec * 0.35 && elapsed < mainSec * 0.85) {
                const slideIn = Math.min(1, (elapsed - mainSec * 0.35) / 0.35);
                ctx.save();
                ctx.globalAlpha = slideIn;
                ctx.translate((1 - slideIn) * -120, 0);
                ctx.fillStyle = "rgba(10,8,22,0.78)";
                ctx.beginPath();
                ctx.roundRect(28, 152, 210, 44, 22);
                ctx.fill();
                ctx.strokeStyle = "rgba(253,224,71,0.65)";
                ctx.lineWidth = 2;
                ctx.stroke();
                ctx.textAlign = "center";
                ctx.fillStyle = "#fde047";
                ctx.font = "bold 20px sans-serif";
                ctx.fillText("⭐⭐⭐⭐⭐ 4.9/5", 133, 181);
                ctx.restore();
              }

              // Final 2.8s bouncing CTA Arrow pill
              if (elapsed > mainSec - 2.8) {
                const bounceY = Math.sin(elapsed * 10) * 6;
                ctx.save();
                ctx.fillStyle = videoAccent;
                ctx.beginPath();
                ctx.roundRect(W / 2 - 150, H - 122 + bounceY, 300, 48, 24);
                ctx.fill();
                ctx.direction = adLang === "en" ? "ltr" : "rtl";
                ctx.textAlign = "center";
                ctx.fillStyle = "#ffffff";
                ctx.font = "bold 24px sans-serif";
                ctx.fillText(
                  adLang === "en" ? "👇 TAP LINK NOW" : "👇 اضغط على الرابط الآن",
                  W / 2,
                  H - 90 + bounceY
                );
                ctx.restore();
              }
            }

            // V24 QUANTUM: REAL PERSON / UGC PRESENTER OVERLAY (Audio-Reactive Bubble or Split-Screen!)
            if (presenterAsset) {
              const piw = presenterAsset.kind === "image" ? presenterAsset.el.naturalWidth : presenterAsset.el.videoWidth;
              const pih = presenterAsset.kind === "image" ? presenterAsset.el.naturalHeight : presenterAsset.el.videoHeight;
              if (piw && pih) {
                const talkPulse = narratorSpeaking ? 1 + Math.min(0.08, (voiceEnv[envIdx] || 0.04) * 1.4) : 1;
                if (presenterLayout === "split") {
                  const splitH = Math.round(H * 0.36);
                  ctx.save();
                  ctx.beginPath();
                  ctx.rect(0, 0, W, splitH);
                  ctx.clip();
                  const psc = Math.max(W / piw, splitH / pih);
                  ctx.drawImage(presenterAsset.el, (W - piw * psc) / 2, (splitH - pih * psc) / 2, piw * psc, pih * psc);
                  ctx.restore();
                  ctx.fillStyle = videoAccent;
                  ctx.fillRect(0, splitH - 3, W, 6);
                } else {
                  const br = Math.round(Math.min(W, H) * 0.13);
                  const bx = adLang === "en" ? W - br - 30 : br + 30;
                  const by = Math.round(H * 0.32);
                  ctx.save();
                  ctx.translate(bx, by);
                  ctx.scale(talkPulse, talkPulse);
                  // Audio-reactive glowing ring
                  ctx.shadowColor = narratorSpeaking ? "#fde047" : videoAccent;
                  ctx.shadowBlur = narratorSpeaking ? 24 : 12;
                  ctx.beginPath();
                  ctx.arc(0, 0, br + 5, 0, Math.PI * 2);
                  ctx.fillStyle = narratorSpeaking ? "#fde047" : videoAccent;
                  ctx.fill();
                  ctx.shadowBlur = 0;
                  ctx.beginPath();
                  ctx.arc(0, 0, br, 0, Math.PI * 2);
                  ctx.clip();
                  const psc = Math.max((br * 2) / piw, (br * 2) / pih);
                  ctx.drawImage(presenterAsset.el, (-piw * psc) / 2, (-pih * psc) / 2, piw * psc, pih * psc);
                  ctx.restore();
                }
              }
            }

            // Subtle cinematic opening letterbox reveal (first 0.55s)
            if (elapsed < 0.55) {
              const barH = Math.round((1 - elapsed / 0.55) * 76);
              ctx.fillStyle = "#000000";
              ctx.fillRect(0, 0, W, barH);
              ctx.fillRect(0, H - barH, W, barH);
            }

            if (videoLogo) {
              drawLogoBadge(ctx, videoLogo, 28, 56, 78);
            }

            // V22 PRO EDITOR VISUAL FX: RGB Chromatic Split Flash (CapCut Pro) + Glass Sheen (Apple) + Anamorphic Flare (Cinema)
            if (editorPreset === "capcut" && localT < 0.22) {
              const gAlpha = (1 - localT / 0.22) * 0.26;
              ctx.save();
              ctx.globalCompositeOperation = "screen";
              ctx.fillStyle = `rgba(0, 240, 255, ${gAlpha})`;
              ctx.fillRect(8, 0, W, H);
              ctx.fillStyle = `rgba(255, 0, 110, ${gAlpha})`;
              ctx.fillRect(-8, 0, W, H);
              ctx.restore();
            }
            if (editorPreset === "apple" || editorPreset === "cinema") {
              const sheenX = ((elapsed * 420) % (W + 460)) - 230;
              ctx.save();
              const sheenGrad = ctx.createLinearGradient(sheenX - 110, 0, sheenX + 110, H * 0.65);
              sheenGrad.addColorStop(0, "rgba(255,255,255,0)");
              sheenGrad.addColorStop(0.5, editorPreset === "cinema" ? "rgba(253,224,71,0.12)" : "rgba(255,255,255,0.13)");
              sheenGrad.addColorStop(1, "rgba(255,255,255,0)");
              ctx.fillStyle = sheenGrad;
              ctx.fillRect(0, 0, W, H);
              ctx.restore();
            }
            if (editorPreset === "cinema") {
              ctx.fillStyle = "rgba(0,0,0,0.88)";
              ctx.fillRect(0, 0, W, 38);
              ctx.fillRect(0, H - 38, W, 38);
              const fl = ctx.createLinearGradient(0, H * 0.28, W, H * 0.28);
              fl.addColorStop(0, "rgba(251,191,36,0)");
              fl.addColorStop(0.5, "rgba(251,191,36,0.22)");
              fl.addColorStop(1, "rgba(251,191,36,0)");
              ctx.fillStyle = fl;
              ctx.fillRect(0, H * 0.28, W, 4);
            }

            // V22 REELS / STORY MULTI-SEGMENT TIMELINE PROGRESS BAR
            const segCount = Math.max(1, sceneCount);
            const segGap = 8;
            const segW = (W - 48 - segGap * (segCount - 1)) / segCount;
            for (let sgIdx = 0; sgIdx < segCount; sgIdx++) {
              const sx = 24 + sgIdx * (segW + segGap);
              ctx.fillStyle = "rgba(255,255,255,0.22)";
              ctx.beginPath();
              ctx.roundRect(sx, 18, segW, 5, 3);
              ctx.fill();
              const fillRatio = sgIdx < sIdx ? 1 : sgIdx === sIdx ? Math.max(0, Math.min(1, localT)) : 0;
              if (fillRatio > 0) {
                ctx.fillStyle = "#ffffff";
                ctx.beginPath();
                ctx.roundRect(sx, 18, segW * fillRatio, 5, 3);
                ctx.fill();
              }
            }

            // V22 BILINGUAL PRO LOWER-THIRD MOTION RIBBON
            if (elapsed > 1.1 && elapsed < mainSec - 0.6) {
              const ltEase = Math.min(1, (elapsed - 1.1) / 0.35);
              const ltEaseOut = 1 - Math.pow(1 - ltEase, 3);
              ctx.save();
              ctx.globalAlpha = ltEaseOut;
              const slideOff = (1 - ltEaseOut) * (adLang === "en" ? -140 : 140);
              ctx.translate(slideOff, 0);
              ctx.fillStyle = "rgba(8, 6, 18, 0.78)";
              ctx.beginPath();
              ctx.roundRect(36, 134, W - 72, 62, 18);
              ctx.fill();
              ctx.strokeStyle = "rgba(255,255,255,0.16)";
              ctx.lineWidth = 1.5;
              ctx.stroke();
              ctx.fillStyle = videoAccent;
              ctx.beginPath();
              ctx.roundRect(adLang === "en" ? 48 : W - 56, 146, 8, 38, 4);
              ctx.fill();
              ctx.direction = adLang === "en" ? "ltr" : "rtl";
              ctx.textAlign = adLang === "en" ? "left" : "right";
              ctx.fillStyle = "#ffffff";
              ctx.font = "800 22px sans-serif";
              ctx.fillText(productName.slice(0, 30), adLang === "en" ? 70 : W - 70, 173);
              ctx.restore();
            }

            ctx.direction = adLang === "en" ? "ltr" : "rtl";
            ctx.textAlign = "center";
            ctx.fillStyle = videoAccent;
            ctx.beginPath();
            ctx.roundRect(130, 56, W - 260, 54, 27);
            ctx.fill();
            ctx.fillStyle = "#ffffff";
            ctx.font = "bold 25px sans-serif";
            ctx.fillText((offer || productName).slice(0, 34), W / 2, 92);

            const capProgress = Math.min(0.999, Math.max(0, elapsed / Math.max(0.5, captionTotalSec)));
            const capIdx = Math.min(
              captions.length - 1,
              Math.floor(capProgress * captions.length)
            );
            const afterVoiceFinished = exactVoiceCaptions.length > 0 && elapsed > voiceDur + 0.25;
            const capText = afterVoiceFinished
              ? stripForSpeech(activeVariant.cta || offer || productName)
              : stripForSpeech(captions[capIdx] || activeVariant.title);
            const words = capText.split(/\s+/).filter(Boolean);
            const sceneLocalProg = afterVoiceFinished ? 1 : (capProgress * captions.length) % 1;
            const visibleCount = afterVoiceFinished
              ? words.length
              : Math.max(1, Math.ceil(words.length * Math.min(1, sceneLocalProg * 1.25)));
            const shownText = words.slice(0, visibleCount).join(" ");

            // Live 18-Bar Neon Audio Spectrum Visualizer (dances with voiceover & recording audio!)
            if (showWaveform) {
              const barCount = 18;
              const barW = 10;
              const gap = 8;
              const totalW = barCount * (barW + gap) - gap;
              const startX = (W - totalW) / 2;
              const baseLineY = H - 382;
              const voiceAmp = narratorSpeaking ? Math.min(1, (voiceEnv[envIdx] || 0.05) * 6.5) : hasVideoWithAudio && keepClipAudio ? 0.52 : 0.16;
              for (let bi = 0; bi < barCount; bi++) {
                const wave = 0.35 + 0.65 * Math.abs(Math.sin(elapsed * 11 + bi * 0.72));
                const bh = Math.max(8, Math.round(10 + wave * voiceAmp * 54));
                ctx.fillStyle = bi % 2 === 0 ? videoAccent : "#fde047";
                ctx.beginPath();
                ctx.roundRect(startX + bi * (barW + gap), baseLineY - bh, barW, bh, 5);
                ctx.fill();
              }
            }

            // V24 QUANTUM: 3 PRO CAPTION STYLES (Hormozi / Apple Glass / Neon) + 3 POSITIONS (bottom / middle / top)
            const capCenterY = captionPos === "top" ? Math.round(H * 0.25) : captionPos === "middle" ? Math.round(H * 0.54) : H - 255;
            const wordPop = 1 + Math.max(0, 1 - ((sceneLocalProg * words.length) % 1) * 3.5) * (captionStyle === "hormozi" ? 0.065 : 0.03);
            ctx.save();
            ctx.translate(W / 2, capCenterY);
            ctx.scale(wordPop, wordPop);
            ctx.translate(-W / 2, -capCenterY);

            if (captionStyle === "glass") {
              ctx.fillStyle = "rgba(8,6,18,0.74)";
              ctx.beginPath();
              ctx.roundRect(42, capCenterY - 98, W - 84, 196, 28);
              ctx.fill();
              ctx.strokeStyle = "rgba(255,255,255,0.22)";
              ctx.lineWidth = 2;
              ctx.stroke();
            } else if (captionStyle === "neon") {
              ctx.fillStyle = "rgba(5,4,16,0.62)";
              ctx.beginPath();
              ctx.roundRect(42, capCenterY - 98, W - 84, 196, 28);
              ctx.fill();
              ctx.shadowColor = "#22d3ee";
              ctx.shadowBlur = 20;
              ctx.strokeStyle = "#22d3ee";
              ctx.lineWidth = 3;
              ctx.stroke();
              ctx.shadowBlur = 0;
            }

            ctx.direction = adLang === "en" ? "ltr" : "rtl";
            ctx.font = captionStyle === "hormozi" ? "900 42px sans-serif" : "bold 36px sans-serif";
            let ty = capCenterY - 30;
            const activeWord = words[Math.max(0, visibleCount - 1)] || "";
            const linesOut = wrapLines(ctx, shownText, W - 120).slice(0, 3);
            linesOut.forEach((ln, li) => {
              const isHighlight = karaokeEnabled && li === linesOut.length - 1 && activeWord;
              if (isHighlight && captionStyle === "hormozi") {
                // V28 INFINITY: Electric kinetic glow backdrop on active spoken phrase
                const mw = Math.min(W - 96, ctx.measureText(ln).width + 38);
                ctx.fillStyle = "rgba(250, 204, 21, 0.22)";
                ctx.beginPath();
                ctx.roundRect(W / 2 - mw / 2, ty - 42, mw, 54, 16);
                ctx.fill();
              }
              if (captionStyle === "hormozi") {
                ctx.lineWidth = 11;
                ctx.strokeStyle = "#000000";
                ctx.strokeText(ln, W / 2, ty);
                ctx.shadowColor = isHighlight ? "rgba(253,224,71,0.85)" : "rgba(0,0,0,0.6)";
                ctx.shadowBlur = isHighlight ? 18 : 6;
                ctx.fillStyle = isHighlight ? "#fde047" : "#ffffff";
                ctx.fillText(ln, W / 2, ty);
                ctx.shadowBlur = 0;
              } else if (captionStyle === "neon") {
                ctx.shadowColor = isHighlight ? "#f43f5e" : "#22d3ee";
                ctx.shadowBlur = isHighlight ? 24 : 16;
                ctx.fillStyle = isHighlight ? "#fde047" : "#e0f2fe";
                ctx.fillText(ln, W / 2, ty);
                ctx.shadowBlur = 0;
              } else {
                ctx.fillStyle = isHighlight ? "#fde047" : "#ffffff";
                ctx.shadowColor = isHighlight ? "rgba(253,224,71,0.75)" : "rgba(0,0,0,0.85)";
                ctx.shadowBlur = isHighlight ? 16 : 10;
                ctx.fillText(ln, W / 2, ty);
                ctx.shadowBlur = 0;
              }
              ty += captionStyle === "hormozi" ? 56 : 50;
            });
            ctx.restore();

            // V29 GODMODE: LIVE SOCIAL PROOF NOTIFICATION POPUPS & VIEWER COUNTER (ZERO MUSIC)
            if (socialProofPopups && elapsed > 1.2 && elapsed < mainSec - 2.1) {
              // Subtle top-left live viewer badge
              ctx.save();
              ctx.fillStyle = "rgba(10, 8, 22, 0.72)";
              ctx.beginPath();
              ctx.roundRect(26, 118, 138, 34, 17);
              ctx.fill();
              ctx.strokeStyle = "rgba(244, 63, 94, 0.65)";
              ctx.lineWidth = 1.5;
              ctx.stroke();
              ctx.fillStyle = "#f43f5e";
              ctx.beginPath();
              ctx.arc(44, 135, 5, 0, Math.PI * 2);
              ctx.fill();
              ctx.direction = "ltr";
              ctx.textAlign = "left";
              ctx.fillStyle = "#ffffff";
              ctx.font = "800 16px sans-serif";
              ctx.fillText("LIVE 2.4K", 56, 141);
              ctx.restore();

              // Sliding iOS-style glassmorphic purchase/activity notification toasts
              const toast1 = elapsed >= 3.0 && elapsed <= 6.4;
              const toast2 = elapsed >= 8.2 && elapsed <= 11.6;
              if (toast1 || toast2) {
                const tStart = toast1 ? 3.0 : 8.2;
                const tLocal = elapsed - tStart;
                const slideIn = Math.min(1, tLocal / 0.35);
                const slideOut = tLocal > 3.0 ? Math.max(0, 1 - (tLocal - 3.0) / 0.4) : 1;
                const tAlpha = slideIn * slideOut;
                const tyOff = (1 - slideIn) * -40;
                ctx.save();
                ctx.globalAlpha = tAlpha;
                const tw = Math.min(W - 64, 520);
                const tx = (W - tw) / 2;
                const tyToast = 204 + tyOff;
                ctx.fillStyle = "rgba(15, 12, 30, 0.88)";
                ctx.beginPath();
                ctx.roundRect(tx, tyToast, tw, 64, 20);
                ctx.fill();
                ctx.strokeStyle = "rgba(52, 211, 153, 0.65)";
                ctx.lineWidth = 2;
                ctx.stroke();
                ctx.direction = adLang === "en" ? "ltr" : "rtl";
                ctx.textAlign = "center";
                ctx.fillStyle = "#6ee7b7";
                ctx.font = "800 20px sans-serif";
                const msg = toast1
                  ? adLang === "en"
                    ? "🔔 New customer just joined • Moments ago"
                    : "🔔 عميل جديد اشترك الآن • منذ لحظة"
                  : adLang === "en"
                  ? "🔥 1,420+ active users this week"
                  : "🔥 +1,420 مستخدم انضموا هذا الأسبوع";
                ctx.fillText(msg, W / 2, tyToast + 40);
                ctx.restore();
              }
            }

            // V28 INFINITY: LUXURY ANIMATED END-CARD CTA SLAM (Final 2.0 seconds)
            if (cinemaEndCard && elapsed > mainSec - 2.0 && mainSec > 4) {
              const ecProg = Math.min(1, (elapsed - (mainSec - 2.0)) / 0.35);
              const ecEase = 1 - Math.pow(1 - ecProg, 3);
              const ctaPulse = 1 + Math.sin(elapsed * 10) * 0.04;
              ctx.save();
              ctx.globalAlpha = ecEase;
              const ecGrad = ctx.createLinearGradient(0, H * 0.62, 0, H);
              ecGrad.addColorStop(0, "rgba(5,4,14,0)");
              ecGrad.addColorStop(0.35, "rgba(5,4,14,0.88)");
              ecGrad.addColorStop(1, "rgba(5,4,14,0.97)");
              ctx.fillStyle = ecGrad;
              ctx.fillRect(0, H * 0.62, W, H * 0.38);

              const cardW = Math.min(W - 64, 580);
              const cardX = (W - cardW) / 2;
              const cardY = H - 245 + (1 - ecEase) * 60;
              ctx.fillStyle = "rgba(17, 13, 36, 0.92)";
              ctx.beginPath();
              ctx.roundRect(cardX, cardY, cardW, 195, 28);
              ctx.fill();
              ctx.strokeStyle = "#fde047";
              ctx.lineWidth = 2.5;
              ctx.stroke();

              ctx.direction = adLang === "en" ? "ltr" : "rtl";
              ctx.textAlign = "center";
              ctx.fillStyle = "#fde047";
              ctx.font = "900 22px sans-serif";
              ctx.fillText("★★★★★  4.9/5", W / 2, cardY + 38);

              ctx.fillStyle = "#ffffff";
              ctx.font = "900 28px sans-serif";
              ctx.fillText(productName.slice(0, 30), W / 2, cardY + 84);

              ctx.save();
              ctx.translate(W / 2, cardY + 144);
              ctx.scale(ctaPulse, ctaPulse);
              ctx.fillStyle = videoAccent;
              ctx.shadowColor = videoAccent;
              ctx.shadowBlur = 22;
              ctx.beginPath();
              ctx.roundRect(-180, -28, 360, 56, 28);
              ctx.fill();
              ctx.shadowBlur = 0;
              ctx.fillStyle = "#ffffff";
              ctx.font = "900 24px sans-serif";
              ctx.fillText(
                adLang === "en" ? "👇 TAP LINK IN BIO NOW" : "👇 اضغط على الرابط الآن",
                0,
                9
              );
              ctx.restore();
              ctx.restore();
            }

            if (hasVideoWithAudio && !narratorSpeaking && keepClipAudio) {
              ctx.save();
              ctx.direction = "rtl";
              ctx.fillStyle = "rgba(16, 185, 129, 0.88)";
              ctx.beginPath();
              ctx.roundRect(W - 245, 145, 215, 42, 21);
              ctx.fill();
              ctx.fillStyle = "#042f2e";
              ctx.font = "bold 20px sans-serif";
              ctx.textAlign = "center";
              ctx.fillText("🔊 صوت التسجيل مباشر", W - 137, 173);
              ctx.restore();
            }

            // V25 SINGULARITY: LIVE TICKING SCARCITY COUNTDOWN PILL INSIDE MP4 VIDEO
            if (showScarcityTimer && elapsed >= 1.2) {
              const remSec = Math.max(0, 299 - Math.floor(elapsed));
              const mm = String(Math.floor(remSec / 60)).padStart(2, "0");
              const ss = String(remSec % 60).padStart(2, "0");
              const tLabel = adLang === "en" ? `⏳ ENDS IN ${mm}:${ss}` : `⏳ ينتهي العرض ${mm}:${ss}`;
              ctx.save();
              ctx.fillStyle = "rgba(225, 29, 72, 0.88)";
              ctx.beginPath();
              ctx.roundRect(W / 2 - 132, 206, 264, 40, 20);
              ctx.fill();
              ctx.strokeStyle = "rgba(253, 224, 71, 0.85)";
              ctx.lineWidth = 2;
              ctx.stroke();
              ctx.direction = adLang === "en" ? "ltr" : "rtl";
              ctx.textAlign = "center";
              ctx.fillStyle = "#ffffff";
              ctx.font = "900 19px sans-serif";
              ctx.fillText(tLabel, W / 2, 232);
              ctx.restore();
            }

            if (watermarkHandle.trim()) {
              ctx.save();
              ctx.direction = "ltr";
              ctx.textAlign = "center";
              ctx.fillStyle = "rgba(255,255,255,0.62)";
              ctx.font = "bold 20px sans-serif";
              ctx.fillText(watermarkHandle.trim().slice(0, 26), W / 2, H - 30);
              ctx.restore();
            }

            ctx.fillStyle = "rgba(255,255,255,0.2)";
            ctx.fillRect(0, H - 10, W, 10);
            ctx.fillStyle = t.badge;
            ctx.fillRect(0, H - 10, W * (elapsed / totalSec), 10);
          } else {
            const op = Math.min(1, (elapsed - mainSec) / 0.45);
            ctx.save();
            ctx.globalAlpha = op;
            ctx.direction = "rtl";
            ctx.textAlign = "center";

            if (videoLogo) {
              drawLogoBadge(ctx, videoLogo, W / 2 - 74, 240, 148);
            }

            ctx.fillStyle = t.text;
            ctx.font = "bold 54px sans-serif";
            wrapLines(ctx, productName, W - 120)
              .slice(0, 2)
              .forEach((ln, i) => {
                ctx.fillText(ln, W / 2, 460 + i * 70);
              });

            if (offer) {
              ctx.fillStyle = t.badge;
              ctx.font = "bold 36px sans-serif";
              ctx.fillText(offer.slice(0, 40), W / 2, 620);
            }

            const ctaPulse = 1 + Math.sin(elapsed * 9) * 0.035;
            ctx.save();
            ctx.translate(W / 2, 758);
            ctx.scale(ctaPulse, ctaPulse);
            ctx.shadowColor = videoAccent;
            ctx.shadowBlur = 28;
            ctx.fillStyle = videoAccent;
            ctx.beginPath();
            ctx.roundRect(-(W - 180) / 2, -48, W - 180, 96, 48);
            ctx.fill();
            ctx.shadowBlur = 0;
            ctx.fillStyle = "#ffffff";
            ctx.font = "bold 36px sans-serif";
            ctx.fillText(activeVariant.cta.slice(0, 28), 0, 12);
            ctx.restore();

            if (cleanLink) {
              ctx.fillStyle = "rgba(255,255,255,0.92)";
              ctx.font = "bold 24px sans-serif";
              ctx.fillText(
                cleanLink.replace(/^https?:\/\//, "").slice(0, 44),
                W / 2,
                870
              );
            }

            if (videoQr) {
              ctx.fillStyle = "#ffffff";
              ctx.beginPath();
              ctx.roundRect(W / 2 - 86, 920, 172, 172, 22);
              ctx.fill();
              ctx.drawImage(videoQr, W / 2 - 74, 932, 148, 148);
            }
            ctx.restore();
          }

          } catch (frameErr) {
            console.error("Frame render warning:", frameErr);
          }

          if (elapsed < totalSec && !finished) {
            window.setTimeout(tick, 33);
          } else {
            window.clearTimeout(safetyTimer);
            finishNow();
          }
        };
        tick();
      });

      const rawBlob = await recordedDone;
      const actualDur = Math.max(totalSec, (performance.now() - t0) / 1000);
      const blob = await patchMp4Duration(rawBlob, actualDur);
      setVideoUrl(URL.createObjectURL(blob));
      setRenderProgress(100);
      setRenderStatus(isMp4 ? "تم إخراج الفيديو بصيغة MP4 جاهز للنشر! 🎉" : "تم إخراج الفيديو بنجاح! 🎉");
    } finally {
      try {
        keepOsc.stop();
        audioCtx.close();
      } catch {}
      setRendering(false);
    }
  };

  const activatePromo = async () => {
    const code = promoCode.trim().toUpperCase();
    if (!code) {
      setPromoMsg("أدخل كود التفعيل أولاً");
      return;
    }

    try {
      const licRes = await fetch("/api/license", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "verify",
          code,
          deviceId: navigator.userAgent.slice(0, 48),
        }),
      });
      const licData = await licRes.json();
      if (!licRes.ok || !licData.valid) {
        setPromoMsg(licData.error || "الكود غير صحيح، تأكد من كود التفعيل");
        return;
      }
    } catch {}

    let usedCodes: string[] = [];
    try {
      const u = JSON.parse(localStorage.getItem("wamda_used_codes") || "[]");
      if (Array.isArray(u)) usedCodes = u;
    } catch {}

    if (usedCodes.includes(code)) {
      setPromoMsg("تم استخدام هذا الكود من قبل على هذا الجهاز");
      return;
    }

    let matchedTier: PlanTier | null = null;
    if (/^WAMDA-LT-[A-Z0-9]{4}$/.test(code)) {
      matchedTier = "lifetime";
    } else if (/^WAMDA-ST-[A-Z0-9]{4}$/.test(code)) {
      matchedTier = "starter";
    } else if (/^WAMDA-PR-[A-Z0-9]{4}$/.test(code)) {
      matchedTier = "pro";
    } else if (/^WAMDA-AG-[A-Z0-9]{4}$/.test(code)) {
      matchedTier = "agency";
    } else if (/^WAMDA-[A-Z0-9]{4}-PRO$/.test(code) || customCodes.includes(code)) {
      matchedTier = "lifetime";
    }

    if (!matchedTier) {
      setPromoMsg("الكود غير صحيح، تأكد من كود التفعيل");
      return;
    }

    const planDef = PLANS.find((p) => p.id === matchedTier) || PLANS[3];
    const nextPlan: ActivePlan = {
      tier: planDef.id,
      name: planDef.name,
      remaining: planDef.quota,
      expiresAt: planDef.days ? Date.now() + planDef.days * 24 * 60 * 60 * 1000 : null,
      code,
    };

    localStorage.setItem("wamda_plan_v12", JSON.stringify(nextPlan));
    localStorage.setItem("wamda_pro", "1");
    const nextUsed = [code, ...usedCodes].slice(0, 50);
    localStorage.setItem("wamda_used_codes", JSON.stringify(nextUsed));
    setActivePlan(nextPlan);
    setIsPro(true);
    setPromoCode("");
    setPromoMsg(
      planDef.id === "lifetime"
        ? "👑 تم تفعيل باقة مدى الحياة VIP بنجاح! استمتع بحملات لا محدودة للأبد 🚀"
        : `✅ تم تفعيل باقة ${planDef.name} (${planDef.quota} حملة لمدة 30 يوم) بنجاح 🚀`
    );
  };

  const generateClientCode = (tier: PlanTier) => {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let rand = "";
    for (let i = 0; i < 4; i++) {
      rand += chars[Math.floor(Math.random() * chars.length)];
    }
    const prefixMap: Record<PlanTier, string> = {
      starter: "ST",
      pro: "PR",
      agency: "AG",
      lifetime: "LT",
    };
    const newCode = `WAMDA-${prefixMap[tier]}-${rand}`;
    fetch("/api/license", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "register", code: newCode, tier, pin: "2026" }),
    }).catch(() => {});
    setCustomCodes((prev) => {
      const next = [newCode, ...prev].slice(0, 40);
      localStorage.setItem("wamda_admin_codes", JSON.stringify(next));
      return next;
    });
  };

  const getCodeTierLabel = (c: string): string => {
    if (c.startsWith("WAMDA-LT-")) return "👑 مدى الحياة";
    if (c.startsWith("WAMDA-AG-")) return "🏢 وكالات";
    if (c.startsWith("WAMDA-PR-")) return "🚀 متوسطة";
    if (c.startsWith("WAMDA-ST-")) return "🟢 بداية";
    return "⭐ PRO";
  };

  const saveAdminPaymentSettings = () => {
    localStorage.setItem(
      "wamda_pay_cfg",
      JSON.stringify({ wa: ownerWhatsApp, vf: ownerVodafone, ip: ownerInstaPay, payLink: ownerPayLink })
    );
    setAdminSavedMsg("تم حفظ بيانات الدفع بنجاح ✅");
    setTimeout(() => setAdminSavedMsg(""), 2500);
  };

  const unlockAdmin = () => {
    if (adminPin.trim() === "2026") {
      setAdminUnlocked(true);
    }
  };

  return (
    <main dir={isEn ? "ltr" : "rtl"} className="min-h-screen text-white font-sans pb-28">
      {/* V100 FLAGSHIP OBSIDIAN GLASS HEADER */}
      <header className="sticky top-0 z-30 backdrop-blur-2xl bg-[#05060a]/85 border-b border-white/[0.08] shadow-[0_12px_36px_-16px_rgba(0,0,0,0.9)]">
        <div className="max-w-xl mx-auto px-4 py-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => {
                const next = logoTaps + 1;
                if (next >= 5) {
                  setLogoTaps(0);
                  setShowAdminGate(true);
                  setTab("pricing");
                } else {
                  setLogoTaps(next);
                }
              }}
              className="shrink-0 select-none cursor-pointer active:scale-95 transition"
              aria-label="Wamda Studio"
            >
              <WamdaBrandLogo className="w-10 h-10 drop-shadow-[0_6px_18px_rgba(245,158,11,0.3)]" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h1 className="font-black text-[15.5px] tracking-tight wamda-gold-text truncate">
                  {isEn ? "Wamda Studio" : "ومضة ستوديو"}
                </h1>
                <span className="text-[9px] px-1.5 py-0.5 rounded-md bg-gradient-to-r from-amber-300 to-amber-500 text-slate-950 font-black tracking-wide">
                  PRO
                </span>
              </div>
              <p className="text-[10.5px] text-white/55 mt-0.5 truncate">
                {activePlan && isPro
                  ? activePlan.remaining === null
                    ? isEn
                      ? "Lifetime VIP"
                      : `${activePlan.name}`
                    : isEn
                    ? `${activePlan.remaining} campaigns left`
                    : `${activePlan.name} • متبقي ${activePlan.remaining} حملة${
                        activePlan.expiresAt
                          ? ` (${Math.max(
                              1,
                              Math.ceil((activePlan.expiresAt - Date.now()) / 86400000)
                            )} يوم)`
                          : ""
                      }`
                  : isEn
                  ? `Free credits: ${freeLeft} / 3`
                  : `الرصيد المجاني: ${freeLeft} / 3`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                triggerHaptic("tap");
                setShowSpotlightV109(true);
              }}
              title={isEn ? "Quick Studio Search (Ctrl+K)" : "البحث السريع في كل الاستوديوهات"}
              className="w-8 h-8 rounded-full bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 text-amber-200 flex items-center justify-center text-xs wamda-press"
            >
              🔍
            </button>
            <button
              type="button"
              onClick={() => {
                triggerHaptic("tap");
                setShowOnboardingV107(true);
              }}
              title={isEn ? "Quick Goal Launcher" : "الدليل السريع: ماذا تريد أن تصنع؟"}
              className="w-8 h-8 rounded-full bg-amber-400/15 hover:bg-amber-400/25 border border-amber-400/35 text-amber-300 flex items-center justify-center text-xs wamda-press"
            >
              🧭
            </button>
            <button
              type="button"
              onClick={() => {
                triggerHaptic("tap");
                setCmdOpen(true);
              }}
              title={isEn ? "Quick Jump to Studio" : "البحث السريع في الاستوديوهات"}
              className="w-8 h-8 rounded-full bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-white/80 hover:text-amber-300 flex items-center justify-center wamda-press"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" className="w-4 h-4">
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" strokeLinecap="round" />
              </svg>
            </button>
            <button
              type="button"
              onClick={() => {
                triggerHaptic("tap");
                setCloudSheetOpen(true);
              }}
              title={isEn ? "Cloud Backup & Sync" : "النسخ الاحتياطي ونقل البيانات"}
              className="w-8 h-8 rounded-full bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-sky-300 flex items-center justify-center wamda-press"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" className="w-4 h-4">
                <path d="M6.5 19h11a4.5 4.5 0 0 0 .9-8.9A6 6 0 0 0 6.7 8.4 4 4 0 0 0 6.5 19Z" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <button
              type="button"
              onClick={cycleStudioTheme}
              title={isEn ? "Appearance & Themes" : "المظهر والألوان"}
              className="w-8 h-8 rounded-full bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-amber-300 flex items-center justify-center wamda-press"
            >
              <IconPalette className="w-4 h-4" />
            </button>

            <div className="flex bg-white/[0.06] p-0.5 rounded-full border border-white/10">
              <button
                type="button"
                onClick={() => switchAppLang("ar")}
                className={`px-2 py-1 rounded-full text-[10px] font-extrabold transition ${
                  !isEn ? "bg-white text-slate-950 shadow" : "text-white/55 hover:text-white"
                }`}
              >
                AR
              </button>
              <button
                type="button"
                onClick={() => switchAppLang("en")}
                className={`px-2 py-1 rounded-full text-[10px] font-extrabold transition ${
                  isEn ? "bg-white text-slate-950 shadow" : "text-white/55 hover:text-white"
                }`}
              >
                EN
              </button>
            </div>

            {!isPro ? (
              <button
                type="button"
                onClick={() => setTab("pricing")}
                className="pro-sheen inline-flex items-center gap-1 px-3 py-1.5 rounded-full wamda-gold-btn text-[10.5px] font-black active:scale-95 transition"
              >
                <IconCrown className="w-3.5 h-3.5" />
                <span>{isEn ? "PRO" : "ترقية"}</span>
              </button>
            ) : (
              <span className="inline-flex items-center gap-1 text-[10px] px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-300 font-bold border border-emerald-500/25">
                <IconCrown className="w-3 h-3" />
                <span>{isEn ? "VIP" : "مفعّل"}</span>
              </span>
            )}
          </div>
        </div>
      </header>

      {/* TAB 4: V101 OMNIVERSE CAMPAIGN VAULT & AGENCY DASHBOARD */}
      {tab === "vault" && (
        <CampaignVaultProV101
          vault={vault}
          vaultQuery={vaultQuery}
          setVaultQuery={setVaultQuery}
          vaultPlatFilter={vaultPlatFilter}
          setVaultPlatFilter={setVaultPlatFilter}
          loadFromVault={loadFromVault}
          deleteFromVault={deleteFromVault}
          onCreateFirst={() => setTab("studio")}
        />
      )}

      {/* TAB 2: STUDIO PRODUCT PHOTOSHOOT */}
      {tab === "photoshoot" && (
        <section className="max-w-xl mx-auto p-4 space-y-4">
          {/* V102 CLEAN FLAGSHIP PRO LAB SWITCHER (TOP 4 CORE STUDIOS + COLLAPSIBLE MORE TOOLS) */}
          <div className="p-3 rounded-3xl bg-white/[0.03] border border-white/[0.09] space-y-2.5 shadow-[0_16px_44px_-22px_rgba(0,0,0,0.9)]">
            <div className="flex items-center justify-between px-1">
              <span className="text-[11px] font-black text-amber-300/90">
                {isEn ? "⚡ Core Flagship Studios" : "⚡ أقوى 4 استوديوهات أساسية"}
              </span>
              <span className="text-[10px] font-bold text-white/45">
                {isEn ? "Clean Focus Mode" : "واجهة مركّزة وسريعة"}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {[
                {
                  id: "montage",
                  ar: "المونتاج السينمائي 🎬",
                  en: "Cinema Montage PRO",
                  subAr: "قص الصمت • كابشن • فلاتر • MP4 قياسي",
                  subEn: "Auto-Cut • Karaoke • LUTs • 1080p MP4",
                  Icon: IconFilm,
                },
                {
                  id: "productad",
                  ar: "ريلز منتج 🔥",
                  en: "Product Ad Reel",
                  subAr: "إعلان ريلز فوري من صورة منتج",
                  subEn: "Instant product ad reel",
                  Icon: IconMegaphone,
                },
                {
                  id: "whiteboard",
                  ar: "أنيميشن بورد ✍️",
                  en: "Whiteboard",
                  subAr: "فيديوهات شرح وايت بورد احترافية",
                  subEn: "Hand-drawn explainer video",
                  Icon: IconPenBoard,
                },
                {
                  id: "quran",
                  ar: "القرآن الكريم 🕌",
                  en: "Quran Cinema",
                  subAr: "تلاوات وكاروسيل وريلز فخم",
                  subEn: "Luxury Quran reels & cards",
                  Icon: IconBookOpen,
                },
              ].map((st) => {
                const active = photoStudioTab === st.id;
                const IconComp = st.Icon;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => setPhotoStudioTab(st.id as typeof photoStudioTab)}
                    className={`p-3 rounded-2xl text-right flex flex-col gap-1 border transition active:scale-[0.98] ${
                      active
                        ? "bg-gradient-to-br from-amber-300 via-amber-400 to-amber-500 text-slate-950 border-amber-300 shadow-lg"
                        : "bg-white/[0.035] border-white/[0.08] text-white hover:bg-white/[0.07]"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <IconComp className={`w-4 h-4 shrink-0 ${active ? "text-slate-950" : "text-amber-300"}`} />
                      <span className="text-xs font-black truncate">{isEn ? st.en : st.ar}</span>
                    </div>
                    <span className={`text-[10px] leading-snug line-clamp-1 ${active ? "text-slate-900/80 font-bold" : "text-white/55"}`}>
                      {isEn ? st.subEn : st.subAr}
                    </span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setShowMoreStudios((v) => !v)}
              className="w-full py-2.5 px-3 rounded-2xl bg-white/[0.03] hover:bg-white/[0.06] border border-white/[0.08] text-[11px] font-black text-white/80 flex items-center justify-between transition"
            >
              <span>
                {isEn
                  ? "✨ More Specialized Studios (10 tools)"
                  : "✨ أدوات واستوديوهات إضافية متقدمة (10 أدوات)"}
              </span>
              <span className="text-amber-300">{showMoreStudios ? "▲ إخفاء" : "▼ عرض الكل"}</span>
            </button>

            {showMoreStudios && (
              <div className="grid grid-cols-3 gap-1.5 pt-1">
                {[
                  { id: "autopilot", ar: "مصنع الحلقات", en: "Episode Factory", Icon: IconClapper },
                  { id: "screennarrator", ar: "شرح الشاشة", en: "Screen Narrator", Icon: IconTvPlay },
                  { id: "motion", ar: "موشن جرافيك", en: "Motion", Icon: IconClapper },
                  { id: "videocover", ar: "غلاف وعنوان", en: "Cover + Title", Icon: IconImageCover },
                  { id: "scriptmotion", ar: "اسكربت ← موشن", en: "Script → Motion", Icon: IconScript },
                  { id: "longvideo", ar: "فيديو طويل", en: "Long Video", Icon: IconTvPlay },
                  { id: "titan", ar: "أدوات خارقة", en: "4-in-1 Pro", Icon: IconBolt },
                  { id: "portrait", ar: "صور فخمة", en: "Portrait", Icon: IconPortrait },
                  { id: "product", ar: "منتجات 3D", en: "3D Studio", Icon: IconCube3D },
                  { id: "docssuite", ar: "عروض ومذكرات", en: "Docs & Slides", Icon: IconPresentation },
                ].map((st) => {
                  const active = photoStudioTab === st.id;
                  const IconComp = st.Icon;
                  return (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => setPhotoStudioTab(st.id as typeof photoStudioTab)}
                      className={`py-2.5 px-2 rounded-2xl text-[11px] font-bold flex flex-col items-center justify-center gap-1.5 border transition active:scale-95 ${
                        active
                          ? "bg-white text-slate-950 border-white shadow-md"
                          : "bg-white/[0.025] border-white/[0.06] text-white/70 hover:text-white hover:bg-white/[0.05]"
                      }`}
                    >
                      <IconComp className={`w-4 h-4 ${active ? "text-slate-950" : "text-amber-300/90"}`} />
                      <span className="truncate max-w-full">{isEn ? st.en : st.ar}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <ProLabCommandBarV101 activeTab={photoStudioTab} isEn={isEn} />

          {!focusMode && (
            <QuickStartHubV58
              isEn={isEn}
              isPro={isPro}
              activeTab={photoStudioTab}
              onSelectPath={(t) => setPhotoStudioTab(t)}
              onOpenPricing={() => setTab("pricing")}
            />
          )}

          {photoStudioTab === "productad" && (
            <StudioErrorBoundary>
              <ProductAdReelStudio isEn={isEn} adLang={adLang} />
            </StudioErrorBoundary>
          )}

          {photoStudioTab === "screennarrator" && (
            <StudioErrorBoundary>
              <ScreenNarratorStudio isEn={isEn} />
            </StudioErrorBoundary>
          )}

          {photoStudioTab === "quran" && (
            <QuranVideoStudioV76 isEn={isEn} />
          )}
          {photoStudioTab === "docssuite" && (
            <StudioErrorBoundary>
              <DocsSlidesExamStudio isEn={isEn} adLang={adLang} />
            </StudioErrorBoundary>
          )}

          {photoStudioTab === "autopilot" && (
            <StudioErrorBoundary>
              <AutoPilotEpisodeStudio
                isEn={isEn}
                onOpenWhiteboard={() => setPhotoStudioTab("whiteboard")}
                onOpenMotion={() => setPhotoStudioTab("scriptmotion")}
              />
            </StudioErrorBoundary>
          )}

          {photoStudioTab === "whiteboard" && (
            <StudioErrorBoundary>
              <WhiteboardAnimationStudio isEn={isEn} adLang={adLang} />
            </StudioErrorBoundary>
          )}

          {photoStudioTab === "videocover" && (
            <StudioErrorBoundary>
              <VideoCoverTitleStudio isEn={isEn} adLang={adLang} dialect={dialect} />
            </StudioErrorBoundary>
          )}

          {photoStudioTab === "scriptmotion" && (
            <StudioErrorBoundary>
              {useClassicMotionV88 ? (
                <div className="space-y-2.5">
                  <button
                    type="button"
                    onClick={() => setUseClassicMotionV88(false)}
                    className="rounded-xl bg-amber-400 text-slate-950 font-black text-xs px-3.5 py-2 shadow"
                  >
                    ✨ {isEn ? "Back to NEW V88 AI Cinema Studio" : "العودة لاستوديو الأنيميشن AI الجديد V88"}
                  </button>
                  <ScriptToMotionStudio isEn={isEn} adLang={adLang} />
                </div>
              ) : (
                <CinemaAnimStudioV88
                  isEn={isEn}
                  adLang={adLang}
                  onSwitchClassic={() => setUseClassicMotionV88(true)}
                />
              )}
            </StudioErrorBoundary>
          )}

          {photoStudioTab === "longvideo" && (
            <StudioErrorBoundary>
              <LongFormVideoStudio
                isEn={isEn}
                adLang={adLang}
                dialect={dialect}
                defaultTopic={productName}
              />
            </StudioErrorBoundary>
          )}

          {photoStudioTab === "titan" && (
            <StudioErrorBoundary>
              <TitanPowerSuite
                isEn={isEn}
                adLang={adLang}
                dialect={dialect}
                defaultTopic={productName}
                defaultOffer={offer}
              />
            </StudioErrorBoundary>
          )}

          {photoStudioTab === "montage" && (
            <StudioErrorBoundary>
              <CinemaMontageStudio
                isEn={isEn}
                adLang={adLang}
                dialect={dialect}
                defaultTopic={productName}
                defaultBrandLogo={brandLogo}
              />
            </StudioErrorBoundary>
          )}

          {photoStudioTab === "motion" && (
            <StudioErrorBoundary>
              <MotionGraphicsStudio
                isEn={isEn}
                adLang={adLang}
                dialect={dialect}
                defaultTopic={productName}
                defaultOffer={offer}
                defaultBrandLogo={brandLogo}
              />
            </StudioErrorBoundary>
          )}

          {photoStudioTab === "portrait" && (
            <StudioErrorBoundary>
              <LuxuryPortraitStudio
                isEn={isEn}
                adLang={adLang}
                onSendToPresenter={(dataUrl) => {
                  setPresenterUrl(dataUrl);
                  setPresenterKind("image");
                }}
              />
            </StudioErrorBoundary>
          )}

          {photoStudioTab === "product" && (
          <div className="rounded-2xl bg-white/5 border border-white/10 p-4 space-y-3.5">
            <h2 className="font-bold text-base">📸 استوديو تصوير المنتجات الفاخر</h2>
            <p className="text-xs text-white/65">
              ارفع صورة منتجك العادية بالموبايل، وحوّلها لصورة استوديو إعلانية على منصة ثلاثية الأبعاد بإضاءة احترافية.
            </p>

            <label className="block w-full text-center py-3 rounded-xl border border-dashed border-purple-400/60 bg-purple-500/10 text-xs font-bold cursor-pointer">
              {photoSrc
                ? "✅ تم اختيار الصورة (اضغط لتغييرها)"
                : "📤 ارفع صورة منتجك من الموبايل"}
              <input
                type="file"
                accept="image/*"
                onChange={handlePhotoUpload}
                className="hidden"
              />
            </label>

            {photoSrc && (
              <img
                src={photoSrc}
                alt="Product"
                className="w-36 h-36 mx-auto object-contain rounded-xl border border-white/15 bg-black/40 p-2"
              />
            )}

            <div className="space-y-1.5">
              <p className="text-xs font-bold text-white/75">اختر مشهد الاستوديو:</p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {(Object.keys(SCENES) as SceneKey[]).map((k) => (
                  <button
                    key={k}
                    onClick={() => setScene(k)}
                    className={`py-2 px-2.5 rounded-xl text-xs font-bold border ${
                      scene === k
                        ? "bg-purple-600 border-purple-400"
                        : "bg-white/5 border-white/10 text-white/70"
                    }`}
                  >
                    {SCENES[k].label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between bg-black/30 rounded-xl px-3 py-2.5 border border-white/10">
              <span className="text-xs font-bold">
                عزل الخلفية تلقائياً (للخلفيات السادة)
              </span>
              <input
                type="checkbox"
                checked={removeBg}
                onChange={(e) => setRemoveBg(e.target.checked)}
                className="accent-purple-500 w-4 h-4"
              />
            </div>

            <input
              value={badgeText}
              onChange={(e) => setBadgeText(e.target.value)}
              placeholder="شارة اختيارية على الصورة (مثال: خصم 50%)"
              className="w-full rounded-xl bg-black/40 border border-white/15 px-3.5 py-2.5 text-xs outline-none"
            />

            <button
              onClick={renderStudioPhoto}
              disabled={!photoSrc || photoRendering}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-black font-extrabold text-sm disabled:opacity-40"
            >
              {photoRendering
                ? "جاري التصوير في الاستوديو..."
                : "✨ حوّلها لصورة استوديو HD الآن"}
            </button>

            {studioOutputUrl && (
              <div className="space-y-2.5 pt-2">
                <img
                  src={studioOutputUrl}
                  alt="Studio Shot"
                  className="w-full rounded-2xl border border-white/15 shadow-2xl"
                />
                <div className="grid grid-cols-2 gap-2">
                  <a
                    href={studioOutputUrl}
                    download={`wamda-studio-shot-${Date.now()}.png`}
                    className="text-center py-2.5 rounded-xl bg-white text-black font-bold text-xs"
                  >
                    ⬇️ تحميل الصورة HD
                  </a>
                  <button
                    onClick={sendStudioPhotoToMontage}
                    className="py-2.5 rounded-xl bg-purple-600 font-bold text-xs"
                  >
                    {addedToMontage ? "✅ أضيفت للمونتاج!" : "🎬 أضفها لمونتاج الفيديو"}
                  </button>
                </div>
              </div>
            )}
          </div>
          )}
        </section>
      )}

      {/* TAB 3: V101 OMNIVERSE COMPETITOR AD CRACKER PRO */}
      {tab === "cracker" && (
        <CompetitorCrackerProV101
          compPreview={compPreview}
          compProduct={compProduct}
          setCompProduct={setCompProduct}
          compOffer={compOffer}
          setCompOffer={setCompOffer}
          crackErr={crackErr}
          cracking={cracking}
          handleCompUpload={handleCompUpload}
          crackCompetitor={crackCompetitor}
          compReport={compReport}
          applyCounterAdToStudio={applyCounterAdToStudio}
        />
      )}

      {/* TAB 5: PRICING + CHECKOUT + SECRET ADMIN PANEL */}
      {tab === "pricing" && (
        <section className="max-w-xl mx-auto p-4 space-y-4">
          <PricingConversionHeaderV101 currency={currency} />
          <div className="flex items-center justify-between bg-white/[0.03] rounded-2xl p-3 border border-white/[0.09]">
            <span className="text-xs font-bold">العملة:</span>
            <div className="flex gap-1.5">
              <button
                onClick={() => setCurrency("EGP")}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold ${
                  currency === "EGP" ? "bg-emerald-500 text-black" : "bg-white/10 text-white/70"
                }`}
              >
                🇪🇬 جنيه مصري
              </button>
              <button
                onClick={() => setCurrency("USD")}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold ${
                  currency === "USD" ? "bg-indigo-500 text-white" : "bg-white/10 text-white/70"
                }`}
              >
                💵 دولار USD
              </button>
            </div>
          </div>

          {PLANS.map((plan) => (
            <div
              key={plan.id}
              className={`rounded-2xl p-5 space-y-3 border ${
                plan.id === "lifetime"
                  ? "bg-gradient-to-br from-amber-500/20 via-purple-950/60 to-black border-amber-400/60 shadow-lg shadow-amber-500/10"
                  : "bg-white/5 border-white/10"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="space-y-1">
                  <h2 className="font-bold text-lg flex items-center gap-2">
                    <span>{plan.name}</span>
                    {plan.badge && (
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-400 text-black font-extrabold">
                        {plan.badge}
                      </span>
                    )}
                  </h2>
                </div>
                <div className="text-left shrink-0">
                  <span
                    className={`text-2xl font-extrabold block leading-none ${
                      plan.id === "lifetime" ? "text-amber-300" : "text-indigo-400"
                    }`}
                  >
                    {currency === "EGP" ? plan.egp : plan.usd}
                  </span>
                  <span className="text-[11px] text-white/60">{plan.period}</span>
                </div>
              </div>
              <p className="text-sm text-white/75">{plan.desc}</p>
              <button
                onClick={() => setCheckoutPlan(plan)}
                className={`w-full py-2.5 rounded-xl font-extrabold text-sm ${
                  plan.id === "lifetime"
                    ? "bg-gradient-to-r from-amber-400 to-yellow-300 text-black"
                    : "bg-white text-black"
                }`}
              >
                {plan.id === "lifetime"
                  ? "👑 امتلك باقة مدى الحياة الآن (دفعة واحدة)"
                  : "اشترك الآن (فودافون كاش)"}
              </button>
            </div>
          ))}

          {checkoutPlan && (
            <div className="rounded-2xl bg-emerald-950/50 border border-emerald-500/40 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-sm text-emerald-300">
                  💳 إتمام الاشتراك في باقة: {checkoutPlan.name} (
                  {currency === "EGP" ? checkoutPlan.egp : checkoutPlan.usd})
                </h3>
                <button
                  onClick={() => setCheckoutPlan(null)}
                  className="text-xs text-white/60 px-2"
                >
                  ✕
                </button>
              </div>
              <div className="space-y-2 text-xs bg-black/40 p-3 rounded-xl border border-white/10">
                <div className="flex items-center justify-between gap-2">
                  <p>
                    <b>فودافون كاش:</b>{" "}
                    <span dir="ltr" className="text-amber-300 font-bold">{ownerVodafone}</span>
                  </p>
                  <button
                    type="button"
                    onClick={() => navigator.clipboard?.writeText(ownerVodafone)}
                    className="px-2.5 py-1 rounded-lg bg-amber-500/15 border border-amber-400/30 text-amber-200 text-[10px] font-bold shrink-0"
                  >
                    نسخ
                  </button>
                </div>
                <p className="text-white/65">
                  بعد التحويل، اضغط على زر واتساب تحت لإرسال صورة التحويل واستلام كود التفعيل خلال دقائق.
                </p>
              </div>
              {ownerPayLink && (
                <a
                  href={sanitizeUrl(ownerPayLink)}
                  target="_blank"
                  rel="noreferrer"
                  className="block w-full text-center py-3 rounded-xl bg-gradient-to-r from-indigo-500 to-cyan-500 text-black font-extrabold text-sm"
                >
                  💳 الدفع الفوري بالكارت / فوري (Paymob)
                </a>
              )}
              <a
                href={`https://wa.me/${ownerWhatsApp.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(
                  `السلام عليكم، عايز أشترك في ومضة ستوديو — باقة ${checkoutPlan.name} (${
                    currency === "EGP" ? checkoutPlan.egp : checkoutPlan.usd
                  })`
                )}`}
                target="_blank"
                rel="noreferrer"
                className="block w-full text-center py-3 rounded-xl bg-emerald-500 text-black font-extrabold text-sm"
              >
                💬 إرسال إيصال التحويل على واتساب وتفعيل الباقة
              </a>
            </div>
          )}

          <WamdaMonetizePro30
            currency={currency}
            vodafoneNumber={ownerVodafone}
            whatsappNumber={ownerWhatsApp}
            selectedPlanName={checkoutPlan?.name}
            selectedPlanPrice={
              checkoutPlan
                ? currency === "EGP"
                  ? checkoutPlan.egp
                  : checkoutPlan.usd
                : undefined
            }
          />

          <PricingTrustFooterV101 />

          <div className="rounded-3xl bg-white/[0.03] border border-indigo-400/30 p-5 space-y-3">
            <p className="font-black text-sm text-white">لديك كود تفعيل Pro؟</p>
            <div className="flex gap-2">
              <input
                value={promoCode}
                onChange={(e) => setPromoCode(e.target.value)}
                placeholder="أدخل كود التفعيل الذي وصلك على واتساب..."
                dir="ltr"
                className="flex-1 rounded-xl bg-black/40 border border-white/15 px-3 py-2 text-sm outline-none text-left"
              />
              <button
                onClick={activatePromo}
                className="px-4 py-2 rounded-xl bg-emerald-500 text-black font-bold text-sm"
              >
                تفعيل
              </button>
            </div>
            {promoMsg && <p className="text-xs text-emerald-300">{promoMsg}</p>}
          </div>

          {/* COMPLETELY HIDDEN OWNER ADMIN PANEL (opens only via ?admin=2026 or 5 taps on ✦ logo) */}
          {showAdminGate && (
          <div className="pt-2">

            {showAdminGate && !adminUnlocked && (
              <div className="mt-2 rounded-2xl bg-white/5 border border-white/10 p-4 flex gap-2">
                <input
                  type="password"
                  value={adminPin}
                  onChange={(e) => setAdminPin(e.target.value)}
                  placeholder="أدخل الرقم السري للأدمن..."
                  className="flex-1 rounded-xl bg-black/40 border border-white/15 px-3 py-2 text-xs outline-none"
                />
                <button
                  onClick={unlockAdmin}
                  className="px-4 py-2 rounded-xl bg-purple-600 text-xs font-bold"
                >
                  دخول
                </button>
              </div>
            )}

            {showAdminGate && adminUnlocked && (
              <div className="mt-3 rounded-2xl bg-purple-950/40 border border-purple-500/40 p-4 space-y-4">
                <h3 className="font-bold text-sm text-purple-300">
                  👑 لوحة تحكم المالك — ومضة ستوديو
                </h3>

                <div className="space-y-2">
                  <p className="text-xs font-bold text-white/80">
                    1. بيانات استلام الأرباح (بتظهر للعملاء في شاشة الدفع):
                  </p>
                  <input
                    value={ownerWhatsApp}
                    onChange={(e) => setOwnerWhatsApp(e.target.value)}
                    placeholder="رقم واتساب بالصيغة الدولية (مثال: 201012345678)"
                    dir="ltr"
                    className="w-full rounded-xl bg-black/50 border border-white/15 px-3 py-2 text-xs text-left"
                  />
                  <input
                    value={ownerVodafone}
                    onChange={(e) => setOwnerVodafone(e.target.value)}
                    placeholder="رقم فودافون كاش"
                    dir="ltr"
                    className="w-full rounded-xl bg-black/50 border border-white/15 px-3 py-2 text-xs text-left"
                  />

                  <input
                    value={ownerPayLink}
                    onChange={(e) => setOwnerPayLink(e.target.value)}
                    placeholder="رابط الدفع بالكارت اختياري (Paymob / Kashier / Fawry)"
                    dir="ltr"
                    className="w-full rounded-xl bg-black/50 border border-white/15 px-3 py-2 text-xs text-left"
                  />
                  <div className="text-[11px] bg-black/40 px-3 py-2 rounded-xl border border-white/10 flex items-center justify-between">
                    <span>☁️ حالة قفل الأكواد السحابي (Supabase):</span>
                    <span className={cloudActive ? "text-emerald-300 font-bold" : "text-amber-300 font-bold"}>
                      {cloudActive ? "متصل ✅" : "وضع محلي (جاهز للربط)"}
                    </span>
                  </div>
                  <button
                    onClick={saveAdminPaymentSettings}
                    className="w-full py-2 rounded-xl bg-emerald-500 text-black font-bold text-xs"
                  >
                    💾 حفظ بيانات الدفع
                  </button>
                  {adminSavedMsg && (
                    <p className="text-xs text-emerald-300">{adminSavedMsg}</p>
                  )}
                </div>

                <div className="space-y-2.5 pt-2 border-t border-white/10">
                  <p className="text-xs font-bold text-white/80">
                    2. مولّد أكواد التفعيل المخصصة لكل باقة:
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => generateClientCode("starter")}
                      className="py-2.5 px-2 rounded-xl bg-emerald-600/30 border border-emerald-400/40 font-bold text-[11px]"
                    >
                      🟢 البداية (100 / شهر)
                    </button>
                    <button
                      onClick={() => generateClientCode("pro")}
                      className="py-2.5 px-2 rounded-xl bg-sky-600/30 border border-sky-400/40 font-bold text-[11px]"
                    >
                      🚀 المتوسطة (400 / شهر)
                    </button>
                    <button
                      onClick={() => generateClientCode("agency")}
                      className="py-2.5 px-2 rounded-xl bg-purple-600/35 border border-purple-400/40 font-bold text-[11px]"
                    >
                      🏢 الوكالات (2,000 / شهر)
                    </button>
                    <button
                      onClick={() => generateClientCode("lifetime")}
                      className="py-2.5 px-2 rounded-xl bg-amber-400 text-black font-extrabold text-[11px]"
                    >
                      👑 مدى الحياة VIP
                    </button>
                  </div>
                  {customCodes.length > 0 && (
                    <div className="space-y-1.5 max-h-48 overflow-y-auto">
                      {customCodes.map((c) => (
                        <div
                          key={c}
                          className="flex items-center justify-between gap-2 bg-black/50 px-3 py-2 rounded-xl border border-white/10 text-xs"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/10 shrink-0">
                              {getCodeTierLabel(c)}
                            </span>
                            <span dir="ltr" className="font-mono font-bold text-cyan-300 truncate">
                              {c}
                            </span>
                          </div>
                          <button
                            onClick={() => copyTextHelper(c, c)}
                            className="px-2.5 py-1 rounded-lg bg-white/10 text-[10px] font-bold shrink-0"
                          >
                            {copiedTag === c ? "✅ اتنسخ" : "نسخ"}
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                <button
                  onClick={() => {
                    setShowAdminGate(false);
                    setAdminUnlocked(false);
                  }}
                  className="w-full py-2 rounded-xl bg-white/10 text-xs font-bold"
                >
                  🔒 إغلاق وإخفاء لوحة الأدمن
                </button>
              </div>
            )}
          </div>
          )}
        </section>
      )}

      {/* TAB 1: MAIN AD STUDIO */}
      <WamdaPowerBar40
        isEn={isEn}
        activeTab={tab}
        onSwitchTab={(nextTab) => setTab(nextTab as typeof tab)}
        onToast={(msg) => flashUiToast(msg)}
      />

      <WamdaSessionRecovery40
        isEn={isEn}
        productName={productName}
        offer={offer}
        productLink={productLink}
        activeTab={tab}
        onRestore={(snap) => {
          setProductName(snap.productName);
          if (snap.offer) setOffer(snap.offer);
          if (snap.productLink) setProductLink(snap.productLink);
          flashUiToast(isEn ? "Session restored!" : "تمت استعادة آخر جلسة بنجاح ⚡");
        }}
      />

      {tab === "studio" && (
        <section className="max-w-xl mx-auto p-4 space-y-4">
          {/* WAMDA v106 OMNIVERSE LUXURY HERO SHOWCASE */}
          <div className="wamda-hero-luxury rounded-3xl p-4 space-y-3.5">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-[10px] font-black text-emerald-300">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 live-dot-v71" />
                <span>{isEn ? "100% Zero Music • Android 1080p MP4" : "100% بدون موسيقى • تصدير 1080p MP4 للأندرويد"}</span>
              </span>
              <span className="text-[10px] font-black text-amber-300/90 bg-amber-400/10 border border-amber-400/25 px-2 py-0.5 rounded-full">
                v114 MASTER NLE
              </span>
            </div>

            <div className="space-y-1">
              <h2 className="text-lg sm:text-xl font-black leading-snug tracking-tight">
                <span className="wamda-gold-text">
                  {isEn ? "Create Cinema-Grade Reels & Ads in Seconds" : "اصنع فيديوهات ومونتاج سينمائي مبهر في ثواني"}
                </span>
              </h2>
              <p className="text-[11.5px] text-white/70 leading-relaxed">
                {isEn
                  ? "All-in-one creative studio: AI Cinema Montage, Quran 8.0, Whiteboard Animation & Viral Ads — pure human voice, zero clutter."
                  : "كل استوديوهات الإبداع في مكان واحد: مونتاج سينمائي بالذكاء الاصطناعي، استوديو القرآن، أنيميشن السبورة، وإعلانات فيرال بصوت بشري نقي."}
              </p>
            </div>

            {/* WAMDA v109 HERO 1-LINE INSTANT REEL CREATOR */}
            <div className="wamda-director-box rounded-2xl p-3 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-black wamda-gold-text">
                  {isEn ? "⚡ 1-Line Instant AI Reel Director" : "⚡ اصنع ريلز كامل من جملة واحدة"}
                </span>
                <span className="text-[9.5px] font-bold text-emerald-300/90">
                  {isEn ? "AI Script + AI Art + Human Voice" : "سيناريو AI + صور AI + صوت بشري"}
                </span>
              </div>
              <div className="flex gap-1.5">
                <input
                  type="text"
                  value={heroDirectorPromptV109}
                  onChange={(e) => setHeroDirectorPromptV109(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") launchHeroDirectorV109();
                  }}
                  placeholder={
                    isEn
                      ? "e.g. Royal Oud Perfume 40% Off..."
                      : "اكتب فكرتك (مثال: عطر عود ملكي بخصم 40%)..."
                  }
                  className="flex-1 min-w-0 rounded-xl bg-black/50 border border-amber-400/30 px-3 py-2 text-xs text-white placeholder:text-white/45 focus:outline-none focus:border-amber-300"
                />
                <button
                  type="button"
                  onClick={handleHeroMicV111}
                  title={isEn ? "Speak your idea" : "اتكلم بفكرتك بالميكروفون"}
                  className={`px-2.5 py-2 rounded-xl border text-xs font-black shrink-0 transition ${
                    heroMicActiveV111
                      ? "bg-rose-500/30 border-rose-400 text-rose-200 animate-pulse"
                      : "bg-white/[0.06] hover:bg-amber-400/20 border-amber-400/35 text-amber-200"
                  }`}
                >
                  🎤
                </button>
                <button
                  type="button"
                  onClick={launchHeroDirectorV109}
                  className="px-3.5 py-2 rounded-xl wamda-gold-btn pro-sheen font-black text-xs shrink-0 active:scale-95 transition"
                >
                  {isEn ? "⚡ Go" : "⚡ اصنع"}
                </button>
              </div>
              <div className="grid grid-cols-4 gap-1">
                {(
                  [
                    { id: "luxury", ar: "💎 إعلان", en: "💎 Ad" },
                    { id: "dawah", ar: "🕌 دعوي", en: "🕌 Dawah" },
                    { id: "edu", ar: "🎓 تعليمي", en: "🎓 Edu" },
                    { id: "viral", ar: "🔥 ترند", en: "🔥 Viral" },
                  ] as const
                ).map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setHeroDirectorVibeV109(v.id)}
                    className={`py-1 rounded-lg text-[10px] font-black border transition ${
                      heroDirectorVibeV109 === v.id
                        ? "bg-amber-400/25 border-amber-300 text-amber-200"
                        : "bg-white/[0.03] border-white/10 text-white/60"
                    }`}
                  >
                    {isEn ? v.en : v.ar}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 pt-0.5 no-scrollbar">
                {VIRAL_TEMPLATES_V112.map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => {
                      triggerHaptic("tap");
                      const p = isEn ? tpl.promptEn : tpl.promptAr;
                      setHeroDirectorPromptV109(p);
                      setHeroDirectorVibeV109(tpl.vibe);
                      try {
                        sessionStorage.setItem(
                          "wamda_v109_pending_director",
                          JSON.stringify({ prompt: p, vibe: tpl.vibe })
                        );
                      } catch {}
                      setPhotoStudioTab("montage");
                      setTab("photoshoot");
                    }}
                    className="shrink-0 px-2.5 py-1 rounded-full bg-white/[0.04] hover:bg-amber-400/20 border border-white/10 hover:border-amber-400/40 text-[10px] font-bold text-white/80 hover:text-amber-200 transition"
                  >
                    {isEn ? tpl.labelEn : tpl.labelAr}
                  </button>
                ))}
              </div>
            </div>

            {/* #1 FEATURED HERO PORTAL: CINEMA MONTAGE v105 */}
            <button
              type="button"
              onClick={() => {
                triggerHaptic("tap");
                setPhotoStudioTab("montage");
                setTab("photoshoot");
              }}
              className="w-full wamda-portal-featured pro-sheen rounded-2xl p-3.5 text-right flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-11 h-11 rounded-2xl wamda-gold-btn flex items-center justify-center shrink-0">
                  <IconFilm className="w-5 h-5 text-slate-950" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-sm font-black text-white">
                      {isEn ? "Cinema Montage Studio PRO" : "استوديو المونتاج السينمائي PRO"}
                    </span>
                    <span className="text-[9.5px] font-black px-2 py-0.5 rounded-full bg-rose-500 text-white">
                      {isEn ? "TOP HIT 🔥" : "الأكثر طلباً 🔥"}
                    </span>
                  </div>
                  <p className="text-[10.5px] text-amber-100/80 mt-0.5 truncate">
                    {isEn
                      ? "1-Tap AutoCut • Silence Remover • Karaoke Captions • Instant Demo"
                      : "قص الصمت تلقائياً • كابشن كارايوكي • 6 فلاتر سينما • تجربة فورية"}
                  </p>
                </div>
              </div>
              <span className="shrink-0 px-2.5 py-1.5 rounded-xl bg-black/45 border border-amber-300/40 text-amber-200 text-[11px] font-black">
                {isEn ? "Open →" : "افتح ←"}
              </span>
            </button>

            {/* 4 LUXURY 1-TAP STUDIO PORTALS */}
            <div className="grid grid-cols-2 gap-2">
              {[
                {
                  id: "quran" as const,
                  ar: "القرآن الكريم 8.0 🕌",
                  en: "Quran Cinema 8.0",
                  subAr: "كارايوكي ذهبي وتلاوات فخمة",
                  subEn: "Word glow & luxury reels",
                  Icon: IconBookOpen,
                  tint: "text-emerald-300",
                },
                {
                  id: "whiteboard" as const,
                  ar: "أنيميشن السبورة ✍️",
                  en: "Whiteboard Studio",
                  subAr: "رسم يد حي + تعليق بشري",
                  subEn: "Live hand-drawn explainer",
                  Icon: IconPenBoard,
                  tint: "text-sky-300",
                },
                {
                  id: "productad" as const,
                  ar: "ريلز منتج فوري 🔥",
                  en: "Product Ad Reel",
                  subAr: "حوّل صورة منتج لفيديو إعلان",
                  subEn: "Photo to viral product ad",
                  Icon: IconMegaphone,
                  tint: "text-amber-300",
                },
                {
                  id: "screennarrator" as const,
                  ar: "شرح الشاشة 🎙️",
                  en: "Screen Narrator",
                  subAr: "تعليق صوتي ذكي متزامن",
                  subEn: "AI synced screen demo",
                  Icon: IconTvPlay,
                  tint: "text-fuchsia-300",
                },
              ].map((p) => {
                const PIcon = p.Icon;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      triggerHaptic("tap");
                      setPhotoStudioTab(p.id);
                      setTab("photoshoot");
                    }}
                    className="wamda-portal-card rounded-2xl p-2.5 text-right flex flex-col gap-1"
                  >
                    <div className="flex items-center gap-1.5">
                      <PIcon className={`w-4 h-4 shrink-0 ${p.tint}`} />
                      <span className="text-[11.5px] font-black text-white truncate">
                        {isEn ? p.en : p.ar}
                      </span>
                    </div>
                    <span className="text-[10px] text-white/55 truncate">
                      {isEn ? p.subEn : p.subAr}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Clean Toggle for Brand Kits & Templates (Zero Home Clutter) */}
          <button
            type="button"
            onClick={() => setShowBrandToolsV106((v) => !v)}
            className="w-full py-2.5 px-3.5 rounded-2xl bg-white/[0.035] hover:bg-white/[0.06] border border-white/[0.09] text-[11px] font-black text-white/80 flex items-center justify-between transition"
          >
            <span>{isEn ? "🧰 Brand Kits, Offers & Ready Templates" : "🧰 هويات البراند والقوالب الإعلانية الجاهزة"}</span>
            <span className="text-amber-300">{showBrandToolsV106 ? "▲ إخفاء" : "▼ فتح"}</span>
          </button>

          {showBrandToolsV106 && (
            <div className="space-y-3">
          <MultiBrandKitBar30
            isEn={isEn}
            currentName={productName}
            currentOffer={offer}
            currentLink={productLink}
            onSelectKit={(kit) => {
              setProductName(kit.name);
              setOffer(kit.offer);
              if (kit.link) setProductLink(kit.link);
            }}
            onToast={(msg) => flashUiToast(msg)}
          />
          <WamdaCommerceTitan40
            isEn={isEn}
            productName={productName}
            offer={offer}
            onApplyOfferHint={(hint) =>
              setOffer((prev) => (prev ? `${prev} — ${hint}` : hint))
            }
            onToast={(msg) => flashUiToast(msg)}
          />
          <WamdaProSuiteV100
            isEn={isEn}
            isPro={isPro}
            onApplyTemplate={(prod, off) => {
              setProductName(prod);
              setOffer(off);
            }}
            onOpenPricing={() => setTab("pricing")}
          />
            </div>
          )}

          {/* V15 VIRAL GROWTH & TRUST BAR */}
          <div className="rounded-2xl wamda-royal-bar px-3.5 py-2.5 flex items-center justify-between gap-2">
            <div className="text-[11px] leading-snug">
              <p className="font-extrabold text-amber-200">✦ 14 استوديو ذكاء اصطناعي — مونتاج سينمائي + قرآن + سبورة + قبل/بعد</p>
              <p className="text-[10px] text-white/60">فيديو بدون موسيقى • مذيع بشري • صفحة هبوط • كاروسيل</p>
            </div>
            {!isPro && (
              <button
                type="button"
                onClick={claimReferralBonus}
                className="px-2.5 py-1.5 rounded-xl bg-amber-400 text-black font-extrabold text-[10px] shrink-0"
              >
                {refClaimed ? "🎁 شارك التطبيق" : "🎁 شارك واكسب +2 مجاناً"}
              </button>
            )}
          </div>
          <div className="glass-card rounded-3xl p-4 space-y-3.5">
            <div className="flex items-center justify-between">
              <h2 className="font-extrabold text-sm text-white/95 tracking-tight">
                {isEn ? "✨ Product & Media Studio" : "✨ بيانات المنتج والميديا"}
              </h2>
              <div className="flex gap-1 bg-black/50 p-0.5 rounded-xl border border-white/10">
                <button
                  type="button"
                  onClick={() => switchAppLang("ar")}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition ${
                    adLang === "ar" ? "bg-purple-600 text-white" : "text-white/60"
                  }`}
                >
                  🇪🇬 عربي
                </button>
                <button
                  type="button"
                  onClick={() => switchAppLang("en")}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition ${
                    adLang === "en" ? "bg-cyan-400 text-black" : "text-white/60"
                  }`}
                >
                  🇺🇸 EN
                </button>
              </div>
            </div>
            <label className="block w-full text-center py-3 rounded-2xl border border-dashed border-violet-400/45 bg-violet-500/[0.09] hover:bg-violet-500/[0.15] text-xs font-bold cursor-pointer transition">
              {isEn ? `📤 Upload Photos or Videos (${clips.length} / 6)` : `📤 أضف صور أو فيديوهات (${clips.length} / 6)`}
              <input
                type="file"
                accept="image/*,video/*"
                multiple
                onChange={handleUploadClips}
                className="hidden"
              />
            </label>

            {clips.some((c) => c.type === "image") && (
              <div className="space-y-1">
                <button
                  type="button"
                  onClick={analyzeProductPhoto}
                  disabled={visionLoading}
                  className="w-full py-2 rounded-xl bg-indigo-500/20 border border-indigo-400/40 text-indigo-200 text-xs font-bold disabled:opacity-50"
                >
                  {visionLoading
                    ? "👁️ جاري قراءة صورة المنتج بالذكاء الاصطناعي..."
                    : "👁️ اقرأ صورة المنتج واملى البيانات تلقائياً (AI Vision)"}
                </button>
                {visionMsg && (
                  <p className="text-[11px] text-emerald-300 font-bold">{visionMsg}</p>
                )}
              </div>
            )}

            {clips.length > 0 && (
              <div className="grid grid-cols-3 gap-2">
                {clips.map((c, idx) => (
                  <div
                    key={c.id}
                    className="relative rounded-xl overflow-hidden border border-white/15 bg-black aspect-[9/12]"
                  >
                    {c.type === "image" ? (
                      <img src={c.url} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <video src={c.url} muted className="w-full h-full object-cover" />
                    )}
                    <div className="absolute bottom-1 inset-x-1 flex justify-between gap-1">
                      <button
                        onClick={() => moveClip(idx, -1)}
                        className="bg-black/75 px-1.5 py-0.5 rounded text-[10px]"
                      >
                        ↑
                      </button>
                      <button
                        onClick={() => moveClip(idx, 1)}
                        className="bg-black/75 px-1.5 py-0.5 rounded text-[10px]"
                      >
                        ↓
                      </button>
                      <button
                        onClick={() => removeClip(c.id)}
                        className="bg-rose-600 px-1.5 py-0.5 rounded text-[10px]"
                      >
                        ×
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <input
              value={productName}
              onChange={(e) => setProductName(e.target.value)}
              placeholder="اسم المنتج أو التطبيق"
              className="w-full rounded-xl bg-black/40 border border-white/15 px-3.5 py-2.5 text-sm outline-none focus:border-purple-400"
            />
            <input
              value={offer}
              onChange={(e) => setOffer(e.target.value)}
              placeholder="العرض الترويجي"
              className="w-full rounded-xl bg-black/40 border border-white/15 px-3.5 py-2.5 text-sm outline-none focus:border-purple-400"
            />
            <div className="space-y-1.5">
              <div className="flex gap-2">
                <input
                  value={productLink}
                  onChange={(e) => setProductLink(e.target.value)}
                  placeholder="رابط التطبيق أو المتجر"
                  dir="ltr"
                  className="flex-1 min-w-0 rounded-xl bg-black/40 border border-white/15 px-3.5 py-2.5 text-sm outline-none focus:border-purple-400 text-left"
                />
                <button
                  type="button"
                  onClick={scrapeFromUrl}
                  disabled={scraping}
                  className="px-3 py-2.5 rounded-xl bg-cyan-500/20 border border-cyan-400/40 text-cyan-200 font-bold text-xs shrink-0 disabled:opacity-50"
                >
                  {scraping ? "⏳ جاري السحب..." : "🪄 سحب من الرابط"}
                </button>
              </div>
              {scrapeMsg && (
                <p className="text-[11px] text-cyan-300 font-bold">{scrapeMsg}</p>
              )}
            </div>

            {/* V11 COLLAPSIBLE BRAND KIT */}
            <div className="rounded-xl bg-black/35 border border-white/10 overflow-hidden">
              <button
                type="button"
                onClick={() => setBrandKitOpen((v) => !v)}
                className="w-full px-3.5 py-2.5 flex items-center justify-between text-xs font-bold text-white/85"
              >
                <span className="flex items-center gap-2">
                  <span>🎨 هوية البراند (اللوجو واللون)</span>
                  {brandLogo && (
                    <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[10px]">
                      مفعّل ✓
                    </span>
                  )}
                </span>
                <span className="text-white/50">{brandKitOpen ? "▲" : "▼"}</span>
              </button>
              {brandKitOpen && (
                <div className="px-3.5 pb-3.5 pt-1 space-y-3 border-t border-white/10">
                  <div className="flex items-center gap-3">
                    {brandLogo ? (
                      <img
                        src={brandLogo}
                        alt="Brand Logo"
                        className="w-12 h-12 rounded-xl object-contain bg-black/60 border border-white/20 p-1 shrink-0"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-xl bg-white/5 border border-dashed border-white/20 flex items-center justify-center text-lg shrink-0">
                        🏷️
                      </div>
                    )}
                    <div className="flex-1 flex gap-2">
                      <label className="flex-1 text-center py-2 rounded-xl bg-purple-600/30 border border-purple-400/40 text-xs font-bold cursor-pointer">
                        {brandLogo ? "تغيير اللوجو" : "📤 ارفع لوجو براندك"}
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleBrandLogoUpload}
                          className="hidden"
                        />
                      </label>
                      {brandLogo && (
                        <button
                          type="button"
                          onClick={clearBrandLogo}
                          className="px-3 py-2 rounded-xl bg-rose-600/20 text-rose-300 border border-rose-500/30 text-xs font-bold"
                        >
                          حذف
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[11px] text-white/60">لون براندك المميز (للبوستر والفيديو):</p>
                    <div className="flex flex-wrap gap-1.5">
                      {BRAND_COLORS.map((bc) => (
                        <button
                          type="button"
                          key={bc.label}
                          onClick={() => selectBrandColor(bc.value)}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border flex items-center gap-1.5 ${
                            brandColor === bc.value
                              ? "border-white bg-white/15 text-white"
                              : "border-white/10 bg-white/5 text-white/70"
                          }`}
                        >
                          {bc.value && (
                            <span
                              className="w-2.5 h-2.5 rounded-full inline-block"
                              style={{ backgroundColor: bc.value }}
                            />
                          )}
                          {bc.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-2 pt-2 border-t border-white/10">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-cyan-200">
                        🏪 تبديل براندات العملاء ({savedBrands.length}/10):
                      </span>
                      <button
                        type="button"
                        onClick={saveCurrentBrandProfile}
                        className="px-2.5 py-1 rounded-lg bg-cyan-500/20 border border-cyan-400/40 text-cyan-200 text-[10px] font-bold"
                      >
                        💾 احفظ البراند الحالي
                      </button>
                    </div>
                    {savedBrands.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {savedBrands.map((b) => (
                          <div
                            key={b.id}
                            className="flex items-center gap-1 bg-white/5 border border-white/15 rounded-lg px-2 py-1 text-[10px]"
                          >
                            <button
                              type="button"
                              onClick={() => loadBrandProfile(b)}
                              className="font-bold text-white/90"
                            >
                              {b.name}
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteBrandProfile(b.id)}
                              className="text-rose-400 font-bold px-0.5"
                            >
                              ×
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                  <p className="text-[10px] text-white/50">
                    يتحفظ تلقائياً ويتطبع أوتوماتيك على كل البوسترات وصور الاستوديو والفيديو!
                  </p>
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2">
              <select
                value={platform}
                onChange={(e) => setPlatform(e.target.value)}
                className="rounded-xl bg-black/50 border border-white/15 px-3 py-2 text-sm"
              >
                <option value="TikTok">تيك توك 9:16</option>
                <option value="Instagram Reels">إنستجرام ريلز</option>
                <option value="Facebook">فيسبوك</option>
                <option value="YouTube Shorts">يوتيوب شورتس</option>
              </select>
              <select
                value={angle}
                onChange={(e) => setAngle(e.target.value)}
                className="rounded-xl bg-black/50 border border-white/15 px-3 py-2 text-sm"
              >
                <option value="عرض لا يُفوّت">عرض لا يُفوّت</option>
                <option value="حل مشكلة فوري">حل مشكلة فوري</option>
                <option value="مقارنة وتفوق">مقارنة وتفوق</option>
                <option value="قصة نجاح وتجربة">قصة نجاح وتجربة</option>
              </select>
            </div>

            {/* COLLAPSIBLE ADVANCED SETTINGS (Niche + Seasons + Dialect) */}
            <div className="rounded-xl bg-black/35 border border-white/10 overflow-hidden">
              <button
                type="button"
                onClick={() => setAdvancedOpen((v) => !v)}
                className="w-full px-3.5 py-2.5 flex items-center justify-between text-xs font-bold text-white/85"
              >
                <span>⚙️ خيارات متقدمة (اللهجة، المجال، المواسم)</span>
                <span className="text-white/50">{advancedOpen ? "▲" : "▼"}</span>
              </button>
              {advancedOpen && (
                <div className="px-3.5 pb-3.5 pt-2 space-y-3 border-t border-white/10">
                  <div className="space-y-1">
                    <p className="text-[11px] font-bold text-white/60">🌍 لهجة الإعلان:</p>
                    <div className="grid grid-cols-4 gap-1.5">
                      {DIALECTS.map((d) => (
                        <button
                          type="button"
                          key={d.id}
                          onClick={() => setDialect(d.id)}
                          className={`py-1.5 px-1 rounded-xl text-[10px] font-bold border truncate ${
                            dialect === d.id
                              ? "bg-purple-600 border-purple-400 text-white"
                              : "bg-white/5 border-white/10 text-white/70"
                          }`}
                        >
                          {d.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[11px] font-bold text-white/60">🛍️ قوالب حسب المجال:</p>
                    <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                      {NICHE_PRESETS.map((np) => (
                        <button
                          key={np.id}
                          type="button"
                          onClick={() => applyNichePreset(np)}
                          className={`px-2.5 py-1.5 rounded-xl text-[10px] font-bold shrink-0 border ${
                            activeNiche === np.id
                              ? "bg-purple-600 border-purple-400 text-white"
                              : "bg-white/5 border-white/10 text-white/75"
                          }`}
                        >
                          {np.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[11px] font-bold text-white/60">🌙 تحويل لموسم بيعي:</p>
                    <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                      {SEASONS.map((s) => (
                        <button
                          key={s.label}
                          type="button"
                          onClick={() => applySeason(s.id)}
                          className={`px-2.5 py-1 rounded-lg text-[10px] font-bold shrink-0 border ${
                            activeSeason === s.id
                              ? "bg-amber-400 border-amber-300 text-black"
                              : "bg-white/5 border-white/10 text-white/65"
                          }`}
                        >
                          {s.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {error && <p className="text-xs text-rose-400">{error}</p>}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                onClick={generateAd}
                disabled={loading || autopilotRunning}
                className="w-full py-3 rounded-xl bg-white/10 border border-white/15 font-bold text-xs disabled:opacity-50"
              >
                {loading ? "⏳ جاري كتابة الإعلان..." : isEn ? "✨ Quick Generate Ad Copy" : "✨ توليد سريع للإعلان فقط"}
              </button>
              <button
                onClick={runFullAutopilot}
                disabled={loading || autopilotRunning}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-purple-600 via-fuchsia-600 to-amber-500 font-extrabold text-xs shadow-lg shadow-purple-500/25 disabled:opacity-50"
              >
                {autopilotRunning
                  ? "⚡ الطيار الآلي شغّال..."
                  : isEn ? "🚀 Autopilot: Full Campaign in 1 Tap" : "🚀 الطيار الآلي: حملة كاملة بضغطة واحدة"}
              </button>
            </div>
            {autopilotStep && (
              <p className="text-xs text-amber-300 font-bold text-center">{autopilotStep}</p>
            )}
          </div>

          {result && activeVariant && (
            <div className="space-y-4">
              {/* V19 LUXURY 4-TAB RESULTS HUB — ZERO CLUTTER */}
              <div className="sticky top-[65px] z-20 p-1 rounded-2xl bg-[#0e0b1d]/95 backdrop-blur-xl border border-white/10 shadow-xl grid grid-cols-4 gap-1">
                {(
                  [
                    { id: "ad", label: isEn ? "✨ Ad" : "✨ الإعلان" },
                    { id: "design", label: isEn ? "🎨 Design" : "🎨 التصميم" },
                    { id: "video", label: isEn ? "🎬 Video" : "🎬 الفيديو" },
                    { id: "growth", label: isEn ? "📈 Growth" : "📈 الخطة" },
                  ] as Array<{ id: ResultTabKey; label: string }>
                ).map((rt) => (
                  <button
                    key={rt.id}
                    type="button"
                    onClick={() => setResultTab(rt.id)}
                    className={`py-2.5 px-1 rounded-xl text-[11px] font-extrabold transition ${
                      resultTab === rt.id
                        ? "bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white shadow-md shadow-purple-600/25"
                        : "text-white/65 hover:text-white"
                    }`}
                  >
                    {rt.label}
                  </button>
                ))}
              </div>

              {/* RESULT TAB 1: AD COPY + LIVE MOCKUP + A/B BATTLE + AD DOCTOR */}
              {resultTab === "ad" && (
              <div className="space-y-4">
              <div className="space-y-2">
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {result.variants.map((v, i) => (
                    <button
                      key={i}
                      onClick={() => setSelectedIdx(i)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-bold shrink-0 border ${
                        selectedIdx === i
                          ? "bg-purple-600 border-purple-400"
                          : "bg-white/5 border-white/10 text-white/70"
                      }`}
                    >
                      {abWinner?.winnerIndex === i ? "🏆 " : ""}نسخة #{i + 1} (تقييم {v.score}%)
                    </button>
                  ))}
                </div>

                {result.variants.length > 1 && (
                  <div className="rounded-xl bg-gradient-to-r from-amber-950/40 to-purple-950/40 border border-amber-400/30 p-3 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-extrabold text-amber-200">
                        🏆 منافسة A/B (أي نسخة هتكسب في المموّل؟)
                      </span>
                      <button
                        type="button"
                        onClick={runAbPredict}
                        disabled={abLoading}
                        className="px-2.5 py-1 rounded-lg bg-amber-400 text-black font-extrabold text-[11px] shrink-0 disabled:opacity-50"
                      >
                        {abLoading ? "⏳ جاري التحكيم..." : "⚡ اختر النسخة الفائزة"}
                      </button>
                    </div>
                    {abError && <p className="text-xs text-rose-400">⚠️ {abError}</p>}
                    {abWinner && (
                      <div className="space-y-1.5 text-xs bg-black/45 p-2.5 rounded-lg border border-white/10">
                        <div className="flex items-center justify-between">
                          <span className="font-extrabold text-emerald-300">
                            🏆 الفائزة: نسخة #{abWinner.winnerIndex + 1} (احتمال فوز {abWinner.winProbability})
                          </span>
                          <button
                            type="button"
                            onClick={() => setSelectedIdx(abWinner.winnerIndex)}
                            className="px-2 py-0.5 rounded bg-purple-600 text-[10px] font-bold"
                          >
                            اختيارها
                          </button>
                        </div>
                        <p className="text-white/85 leading-relaxed">{abWinner.whyItWins}</p>
                        <p className="text-[11px] text-cyan-300 font-bold">
                          💰 توزيع الميزانية: {abWinner.budgetSplit}
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* V15 LIVE SOCIAL AD MOCKUP PREVIEW */}
              <div className="rounded-2xl bg-black/60 border border-white/15 p-3.5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setShowMockup((v) => !v)}
                    className="text-xs font-extrabold text-cyan-300"
                  >
                    📱 معاينة الإعلان الحية {showMockup ? "▲" : "▼"}
                  </button>
                  <div className="flex gap-1">
                    {(
                      [
                        { id: "tiktok", label: "TikTok" },
                        { id: "instagram", label: "Instagram" },
                        { id: "facebook", label: "Facebook" },
                      ] as Array<{ id: MockupKey; label: string }>
                    ).map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => {
                          setMockupPlatform(m.id);
                          setShowMockup(true);
                        }}
                        className={`px-2 py-1 rounded-lg text-[10px] font-bold ${
                          mockupPlatform === m.id
                            ? "bg-cyan-500 text-black"
                            : "bg-white/10 text-white/70"
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                </div>
                {showMockup && (() => {
                  const previewImg = clips.find((c) => c.type === "image")?.url || "";
                  const accent = brandColor || THEMES[theme].accent;
                  return (
                    <div className="mx-auto max-w-[300px] rounded-[24px] overflow-hidden border border-white/20 bg-[#0d0b16] shadow-2xl">
                      <div className="px-3 py-2 flex items-center justify-between border-b border-white/10 bg-black/50">
                        <div className="flex items-center gap-2 min-w-0">
                          {brandLogo ? (
                            <img src={brandLogo} alt="" className="w-7 h-7 rounded-full object-contain bg-white/10 p-0.5" />
                          ) : (
                            <div className="w-7 h-7 rounded-full bg-purple-600 flex items-center justify-center text-xs font-bold">✦</div>
                          )}
                          <div className="min-w-0">
                            <p className="text-[11px] font-bold truncate">{productName.slice(0, 22)}</p>
                            <p className="text-[9px] text-white/50">
                              مموّل • {mockupPlatform === "tiktok" ? "تيك توك" : mockupPlatform === "instagram" ? "إنستجرام" : "فيسبوك"}
                            </p>
                          </div>
                        </div>
                        <span className="text-[10px] text-white/50">•••</span>
                      </div>
                      <div className="relative bg-gradient-to-br from-purple-950 to-black aspect-[4/5] flex items-end">
                        {previewImg && (
                          <img src={previewImg} alt="" className="absolute inset-0 w-full h-full object-cover" />
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-transparent" />
                        {mockupPlatform === "tiktok" && (
                          <div className="absolute left-2.5 bottom-16 flex flex-col items-center gap-2 text-[10px] font-bold">
                            <span>❤️ 4.8K</span>
                            <span>💬 312</span>
                            <span>↗️ 940</span>
                          </div>
                        )}
                        <div className="relative z-10 p-3 space-y-1.5 w-full">
                          {offer && (
                            <span className="inline-block px-2 py-0.5 rounded-full text-[9px] font-extrabold bg-black/65 text-amber-300 border border-amber-400/40">
                              🔥 {offer.slice(0, 32)}
                            </span>
                          )}
                          <p className="text-xs font-extrabold leading-snug">{activeVariant.title}</p>
                          <p className="text-[10px] text-white/80 line-clamp-2">{activeVariant.body}</p>
                          <div
                            className="w-full text-center py-2 rounded-xl text-[11px] font-extrabold text-white"
                            style={{ backgroundColor: accent }}
                          >
                            {activeVariant.cta} ←
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })()}
              </div>

              {/* V15 AI AD DOCTOR */}
              <div className="rounded-2xl bg-gradient-to-b from-amber-950/35 to-black border border-amber-500/35 p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-bold text-sm">🩺 دكتور الإعلانات (فحص وتطوير لـ 98%)</h3>
                  <button
                    type="button"
                    onClick={runAdDoctor}
                    disabled={doctorLoading}
                    className="px-3 py-1.5 rounded-xl bg-amber-400 text-black font-extrabold text-xs shrink-0 disabled:opacity-50"
                  >
                    {doctorLoading ? "⏳ جاري الفحص..." : "🩺 افحص وطوّر الإعلان"}
                  </button>
                </div>
                {doctorError && <p className="text-xs text-rose-400">⚠️ {doctorError}</p>}
                {doctorReport && (
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-2 text-[11px]">
                      {[
                        { label: "قوة الهوك", val: doctorReport.scores?.hook || 88 },
                        { label: "الإقناع البيعي", val: doctorReport.scores?.persuasion || 86 },
                        { label: "الوضوح", val: doctorReport.scores?.clarity || 91 },
                        { label: "قوة زر الشراء", val: doctorReport.scores?.cta || 87 },
                      ].map((m) => (
                        <div key={m.label} className="bg-black/45 p-2 rounded-xl border border-white/10 space-y-1">
                          <div className="flex justify-between font-bold">
                            <span className="text-white/75">{m.label}</span>
                            <span className="text-amber-300">{m.val}%</span>
                          </div>
                          <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-amber-400 to-emerald-400"
                              style={{ width: `${Math.min(100, m.val)}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                    <p className="text-xs text-amber-200 leading-relaxed">💡 {doctorReport.verdict}</p>
                    {doctorReport.upgraded && (
                      <div className="bg-emerald-950/35 border border-emerald-500/35 rounded-xl p-3 space-y-1.5">
                        <p className="text-[11px] font-extrabold text-emerald-300">
                          ✨ النسخة المطوّرة ({doctorReport.upgraded.score || 98}%):
                        </p>
                        <p className="text-xs font-bold">{doctorReport.upgraded.title}</p>
                        <p className="text-xs text-white/85">{doctorReport.upgraded.body}</p>
                        <button
                          type="button"
                          onClick={applyDoctorUpgrade}
                          className="w-full mt-1 py-2 rounded-xl bg-emerald-500 text-black font-extrabold text-xs"
                        >
                          ⚡ اعتمد النسخة المطوّرة فوراً
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="rounded-2xl bg-white/5 border border-white/10 p-4 space-y-3">
                <h3 className="font-bold text-lg text-purple-300">{activeVariant.title}</h3>
                <p className="text-sm text-white/85 leading-relaxed">{activeVariant.body}</p>
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="px-2.5 py-1 rounded-lg bg-purple-500/20 text-purple-200 font-bold">
                    {activeVariant.cta}
                  </span>
                  {cleanLink && (
                    <a
                      href={cleanLink}
                      target="_blank"
                      rel="noreferrer"
                      className="px-2.5 py-1 rounded-lg bg-cyan-500/20 text-cyan-300 underline break-all"
                    >
                      {cleanLink}
                    </a>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    onClick={copyAdText}
                    className="py-2.5 rounded-xl bg-white text-black text-xs font-extrabold"
                  >
                    {copied ? "✅ تم النسخ بالرابط!" : "📋 نسخ الإعلان + الرابط"}
                  </button>
                  <a
                    href={`https://wa.me/?text=${encodeURIComponent(
                      `${activeVariant.title}\n\n${activeVariant.body}\n\n${activeVariant.cta}${
                        cleanLink ? `\n👇 ${cleanLink}` : ""
                      }`
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                    className="text-center py-2.5 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-xs font-bold"
                  >
                    📲 مشاركة واتساب
                  </a>
                </div>
              </div>
              </div>
              )}

              {/* RESULT TAB 2: DESIGN STUDIO (3-FORMAT POSTERS + COMPARISON + QR + CAROUSEL + LANDING PAGE + PDF REPORT) */}
              {resultTab === "design" && (
              <div className="space-y-4">
                <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-extrabold text-sm">🖼️ محرك البوسترات الاحترافي</h3>
                    <label className="flex items-center gap-1.5 text-[11px] font-bold text-cyan-200 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={includeQr}
                        onChange={(e) => setIncludeQr(e.target.checked)}
                        className="accent-cyan-400 w-3.5 h-3.5"
                      />
                      📱 QR Code
                    </label>
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    <button
                      onClick={() => downloadPoster("story")}
                      className="py-2.5 rounded-xl bg-purple-600/30 border border-purple-400/35 text-[11px] font-bold"
                    >
                      📱 ستوري 9:16
                    </button>
                    <button
                      onClick={() => downloadPoster("post")}
                      className="py-2.5 rounded-xl bg-white/10 border border-white/10 text-[11px] font-bold"
                    >
                      🟦 بوست 4:5
                    </button>
                    <button
                      onClick={() => downloadPoster("square")}
                      className="py-2.5 rounded-xl bg-white/10 border border-white/10 text-[11px] font-bold"
                    >
                      ⬜ مربع 1:1
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={downloadComparisonPoster}
                    className="w-full py-2.5 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-xs font-bold"
                  >
                    ⚔️ تحميل بوستر المقارنة (منتجنا ✅ vs البدائل ❌)
                  </button>
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <button
                      onClick={downloadLandingPage}
                      className="py-2.5 rounded-xl bg-gradient-to-r from-amber-500/30 to-orange-500/30 border border-amber-400/40 text-amber-200 text-[11px] font-bold"
                    >
                      {landingReadyMsg || "🌐 صفحة هبوط HTML"}
                    </button>
                    <button
                      type="button"
                      onClick={exportClientReport}
                      className="py-2.5 rounded-xl bg-indigo-500/25 border border-indigo-400/40 text-indigo-200 text-[11px] font-bold"
                    >
                      {reportSavedMsg || "📄 تقرير العميل PDF"}
                    </button>
                  </div>
                </div>

                {/* V14 ULTRA: 5-SLIDE VISUAL CAROUSEL ENGINE (MOVED INTO DESIGN TAB) */}
                <div className="rounded-2xl bg-gradient-to-b from-fuchsia-950/35 to-black border border-fuchsia-500/30 p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-bold text-sm">🎠 مصنع الكاروسيل (5 شرائح جاهزة)</h3>
                    <button
                      onClick={generateCarouselSlides}
                      disabled={carouselLoading}
                      className="px-3 py-1.5 rounded-xl bg-fuchsia-600 text-xs font-bold shrink-0 disabled:opacity-50"
                    >
                      {carouselLoading ? "⏳ جاري التصميم..." : "✨ صمّم 5 شرائح PNG"}
                    </button>
                  </div>
                  {carouselSlides.length > 0 && (
                    <div className="flex gap-2.5 overflow-x-auto pb-2">
                      {carouselSlides.map((slideUrl, idx) => (
                        <div
                          key={idx}
                          className="w-44 shrink-0 space-y-1.5 bg-black/50 p-2 rounded-xl border border-white/10"
                        >
                          <img
                            src={slideUrl}
                            alt={`Slide ${idx + 1}`}
                            className="w-full rounded-lg border border-white/10"
                          />
                          <a
                            href={slideUrl}
                            download={`wamda-carousel-${idx + 1}.png`}
                            className="block w-full text-center py-1.5 rounded-lg bg-white text-black font-bold text-[10px]"
                          >
                            ⬇️ تحميل شريحة {idx + 1}
                          </a>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
              )}

              {/* RESULT TAB 4: GROWTH, HOOKS, TARGETING, 7-DAY CALENDAR, UGC & SALES CLOSING */}
              {resultTab === "growth" && (
              <div className="space-y-4">
              {/* V13 VIRAL HOOKS FACTORY (10 SCROLL-STOPPING HOOKS) */}
              <div className="rounded-2xl bg-gradient-to-b from-rose-950/35 to-black border border-rose-500/30 p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-bold text-sm">🔥 مصنع 10 هوكات فيرال (أول 3 ثواني)</h3>
                  <button
                    onClick={generateViralHooks}
                    disabled={hooksLoading}
                    className="px-3 py-1.5 rounded-xl bg-rose-600 text-xs font-bold shrink-0 disabled:opacity-50"
                  >
                    {hooksLoading ? "⏳ جاري التوليد..." : "⚡ ولّد 10 هوكات"}
                  </button>
                </div>
                {hooksError && <p className="text-xs text-rose-400">⚠️ {hooksError}</p>}
                {viralHooks.length > 0 && (
                  <div className="space-y-2 max-h-72 overflow-y-auto">
                    {viralHooks.map((h, i) => (
                      <div
                        key={i}
                        className="bg-black/45 p-2.5 rounded-xl border border-white/10 space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[10px] px-2 py-0.5 rounded-md bg-rose-500/20 text-rose-300 font-bold">
                            #{i + 1} • {h.type}
                          </span>
                          <button
                            onClick={() => applyViralHook(h.text)}
                            className="text-[10px] px-2.5 py-1 rounded-lg bg-purple-600 font-bold"
                          >
                            ⚡ طبّق في الإعلان والفيديو
                          </button>
                        </div>
                        <p className="text-xs text-white/90 font-bold leading-relaxed">{h.text}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>



              {/* V14 ULTRA: 7-DAY CONTENT CALENDAR */}
              <div className="rounded-2xl bg-gradient-to-b from-cyan-950/35 to-black border border-cyan-500/30 p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-bold text-sm">📅 خطة محتوى 7 أيام كاملة</h3>
                  <button
                    onClick={generateWeekPlan}
                    disabled={weekLoading}
                    className="px-3 py-1.5 rounded-xl bg-cyan-600 text-black text-xs font-extrabold shrink-0 disabled:opacity-50"
                  >
                    {weekLoading ? "⏳ جاري الجدولة..." : "⚡ خطط لي أسبوع كامل"}
                  </button>
                </div>
                {weekError && <p className="text-xs text-rose-400">⚠️ {weekError}</p>}
                {weekPlan.length > 0 && (
                  <div className="space-y-2">
                    <button
                      onClick={() =>
                        copyTextHelper(
                          weekPlan
                            .map(
                              (d) =>
                                `${d.day} (${d.format} - ${d.bestTime})\nالهوك: ${d.hook}\n${d.caption}`
                            )
                            .join("\n\n---\n\n"),
                          "week-all"
                        )
                      }
                      className="w-full py-2 rounded-xl bg-white/10 text-xs font-bold"
                    >
                      {copiedTag === "week-all"
                        ? "✅ تم نسخ خطة الـ 7 أيام بالكامل!"
                        : "📋 نسخ خطة الأسبوع كله"}
                    </button>
                    <div className="space-y-2 max-h-80 overflow-y-auto">
                      {weekPlan.map((d, i) => (
                        <div
                          key={i}
                          className="bg-black/45 p-3 rounded-xl border border-white/10 space-y-1.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-extrabold text-cyan-300">
                              {d.day} • {d.format}
                            </span>
                            <span className="text-[10px] text-white/55">⏰ {d.bestTime}</span>
                          </div>
                          <p className="text-xs font-bold text-amber-200">🎯 {d.hook}</p>
                          <p className="text-xs text-white/80 leading-relaxed">{d.caption}</p>
                          <button
                            onClick={() =>
                              copyTextHelper(`${d.hook}\n${d.caption}`, `day-${i}`)
                            }
                            className="text-[10px] px-2.5 py-1 rounded-lg bg-white/10 font-bold"
                          >
                            {copiedTag === `day-${i}` ? "✅ اتنسخ" : "نسخ بوست اليوم"}
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* V14 ULTRA: AI OBJECTION CLOSER */}
              <div className="rounded-2xl bg-gradient-to-b from-emerald-950/35 to-black border border-emerald-500/30 p-4 space-y-3">
                <h3 className="font-bold text-sm">🤖 مساعد تقفيل البيع الفوري (ردود الاعتراضات)</h3>
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_OBJECTIONS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => generateCloseReply(q)}
                      className="px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 text-[10px] font-bold text-emerald-200"
                    >
                      {q}
                    </button>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    value={customerMsg}
                    onChange={(e) => setCustomerMsg(e.target.value)}
                    placeholder="اكتب أو الصق رسالة العميل هنا..."
                    className="flex-1 min-w-0 rounded-xl bg-black/50 border border-white/15 px-3 py-2 text-xs outline-none"
                  />
                  <button
                    onClick={() => generateCloseReply()}
                    disabled={closeLoading}
                    className="px-3.5 py-2 rounded-xl bg-emerald-500 text-black font-extrabold text-xs shrink-0 disabled:opacity-50"
                  >
                    {closeLoading ? "⏳" : "رد يقفل البيع"}
                  </button>
                </div>
                {closeError && <p className="text-xs text-rose-400">⚠️ {closeError}</p>}
                {closeReply && (
                  <div className="space-y-2">
                    <div className="bg-black/45 p-3 rounded-xl border border-white/10 space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-emerald-300">💬 رد ودود وذكي:</span>
                        <button
                          onClick={() => copyTextHelper(closeReply.friendlyReply, "cl-f")}
                          className="text-[10px] px-2 py-0.5 rounded bg-white/10 font-bold"
                        >
                          {copiedTag === "cl-f" ? "✅ اتنسخ" : "نسخ"}
                        </button>
                      </div>
                      <p className="text-xs text-white/90 leading-relaxed">{closeReply.friendlyReply}</p>
                    </div>
                    <div className="bg-black/45 p-3 rounded-xl border border-white/10 space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-amber-300">🔥 رد حاسم بالعرض:</span>
                        <button
                          onClick={() => copyTextHelper(closeReply.urgentReply, "cl-u")}
                          className="text-[10px] px-2 py-0.5 rounded bg-white/10 font-bold"
                        >
                          {copiedTag === "cl-u" ? "✅ اتنسخ" : "نسخ"}
                        </button>
                      </div>
                      <p className="text-xs text-white/90 leading-relaxed">{closeReply.urgentReply}</p>
                    </div>
                  </div>
                )}
              </div>

              {/* V17 INFINITY: WHATSAPP 4-MESSAGE FOLLOW-UP SEQUENCE */}
              <div className="rounded-2xl bg-gradient-to-b from-teal-950/35 to-black border border-teal-500/35 p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-bold text-sm">💬 سلسلة 4 رسائل متابعة واتساب (استرجاع المبيعات)</h3>
                  <button
                    type="button"
                    onClick={generateFollowUpSequence}
                    disabled={followLoading}
                    className="px-3 py-1.5 rounded-xl bg-teal-500 text-black font-extrabold text-xs shrink-0 disabled:opacity-50"
                  >
                    {followLoading ? "⏳ جاري الكتابة..." : "⚡ اكتب 4 رسائل متابعة"}
                  </button>
                </div>
                {followError && <p className="text-xs text-rose-400">⚠️ {followError}</p>}
                {followMsgs.length > 0 && (
                  <div className="space-y-2">
                    {followMsgs.map((fm, i) => (
                      <div
                        key={i}
                        className="bg-black/45 p-3 rounded-xl border border-white/10 space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-extrabold text-teal-300">
                            ⏰ {fm.timing} • {fm.goal}
                          </span>
                          <div className="flex gap-1">
                            <button
                              type="button"
                              onClick={() => copyTextHelper(fm.text, `fu-${i}`)}
                              className="text-[10px] px-2 py-0.5 rounded bg-white/10 font-bold"
                            >
                              {copiedTag === `fu-${i}` ? "✅ اتنسخ" : "نسخ"}
                            </button>
                            <a
                              href={`https://wa.me/?text=${encodeURIComponent(fm.text)}`}
                              target="_blank"
                              rel="noreferrer"
                              className="text-[10px] px-2 py-0.5 rounded bg-emerald-600/40 text-emerald-200 font-bold"
                            >
                              واتساب
                            </a>
                          </div>
                        </div>
                        <p className="text-xs text-white/90 leading-relaxed">{fm.text}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* V14 ULTRA: LIVE AD PROFIT & ROAS CALCULATOR */}
              <div className="rounded-2xl bg-white/5 border border-white/10 overflow-hidden">
                <button
                  type="button"
                  onClick={() => setCalcOpen((v) => !v)}
                  className="w-full px-4 py-3 flex items-center justify-between text-xs font-bold"
                >
                  <span>🧮 حاسبة الأرباح ونقطة التعادل للإعلان (ROAS)</span>
                  <span className="text-white/50">{calcOpen ? "▲" : "▼"}</span>
                </button>
                {calcOpen && (() => {
                  const p = Math.max(0, parseFloat(calcPrice) || 0);
                  const c = Math.max(0, parseFloat(calcCost) || 0);
                  const ad = Math.max(0, parseFloat(calcAdBudget) || 0);
                  const margin = p - c;
                  const breakEven = margin > 0 ? Math.ceil(ad / margin) : 0;
                  const net15 = margin * 15 - ad;
                  const net30 = margin * 30 - ad;
                  const roas15 = ad > 0 ? ((p * 15) / ad).toFixed(1) : "0";
                  return (
                    <div className="px-4 pb-4 space-y-3 border-t border-white/10 pt-3">
                      <div className="grid grid-cols-3 gap-2">
                        <label className="space-y-1">
                          <span className="text-[10px] text-white/60 block">سعر البيع</span>
                          <input
                            type="number"
                            value={calcPrice}
                            onChange={(e) => setCalcPrice(e.target.value)}
                            className="w-full rounded-lg bg-black/50 border border-white/15 px-2.5 py-1.5 text-xs"
                          />
                        </label>
                        <label className="space-y-1">
                          <span className="text-[10px] text-white/60 block">التكلفة</span>
                          <input
                            type="number"
                            value={calcCost}
                            onChange={(e) => setCalcCost(e.target.value)}
                            className="w-full rounded-lg bg-black/50 border border-white/15 px-2.5 py-1.5 text-xs"
                          />
                        </label>
                        <label className="space-y-1">
                          <span className="text-[10px] text-white/60 block">ميزانية الإعلان</span>
                          <input
                            type="number"
                            value={calcAdBudget}
                            onChange={(e) => setCalcAdBudget(e.target.value)}
                            className="w-full rounded-lg bg-black/50 border border-white/15 px-2.5 py-1.5 text-xs"
                          />
                        </label>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <div className="bg-black/40 p-2.5 rounded-xl border border-white/10">
                          <p className="text-[10px] text-white/55">صافي ربح القطعة</p>
                          <p className="font-extrabold text-emerald-300 mt-0.5">{margin} ج.م</p>
                        </div>
                        <div className="bg-black/40 p-2.5 rounded-xl border border-white/10">
                          <p className="text-[10px] text-white/55">نقطة التعادل (تغطي الإعلان)</p>
                          <p className="font-extrabold text-amber-300 mt-0.5">{breakEven} بيعة</p>
                        </div>
                        <div className="bg-black/40 p-2.5 rounded-xl border border-white/10">
                          <p className="text-[10px] text-white/55">ربحك الصافي عند 15 بيعة</p>
                          <p className="font-extrabold text-cyan-300 mt-0.5">
                            {net15} ج.م (ROAS {roas15}x)
                          </p>
                        </div>
                        <div className="bg-black/40 p-2.5 rounded-xl border border-white/10">
                          <p className="text-[10px] text-white/55">ربحك الصافي عند 30 بيعة</p>
                          <p className="font-extrabold text-purple-300 mt-0.5">{net30} ج.م</p>
                        </div>
                      </div>
                    </div>
                  );
                })()}
              </div>

              {/* V16 TITAN: UGC & INFLUENCER VIDEO DIRECTOR */}
              <div className="rounded-2xl bg-gradient-to-b from-violet-950/40 to-black border border-violet-400/35 p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-bold text-sm">🤝 مخرج فيديوهات UGC والمؤثرين (30 ثانية)</h3>
                  <button
                    type="button"
                    onClick={generateUgcScript}
                    disabled={ugcLoading}
                    className="px-3 py-1.5 rounded-xl bg-violet-600 text-xs font-bold shrink-0 disabled:opacity-50"
                  >
                    {ugcLoading ? "⏳ جاري الإخراج..." : "🎬 اكتب سكريبت التصوير"}
                  </button>
                </div>
                {ugcError && <p className="text-xs text-rose-400">⚠️ {ugcError}</p>}
                {ugcPlan && (
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-extrabold text-violet-200">{ugcPlan.title}</p>
                      <button
                        type="button"
                        onClick={() => {
                          const spokenAll = (ugcPlan.scenes || [])
                            .map((s) => s.spoken)
                            .join(" . ");
                          setVoiceScript(stripForSpeech(spokenAll));
                          voiceBytesRef.current = null;
                          setVoiceAudioUrl("");
                        }}
                        className="px-2.5 py-1 rounded-lg bg-emerald-500 text-black font-extrabold text-[10px] shrink-0"
                      >
                        🎙️ ابعته للمذيع البشري
                      </button>
                    </div>
                    <div className="space-y-2 max-h-72 overflow-y-auto">
                      {(ugcPlan.scenes || []).map((sc, i) => (
                        <div
                          key={i}
                          className="bg-black/50 p-3 rounded-xl border border-white/10 space-y-1 text-xs"
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-extrabold text-violet-300">
                              مشهد {i + 1} ({sc.time})
                            </span>
                            <span className="text-[10px] px-2 py-0.5 rounded bg-amber-500/20 text-amber-200 font-bold">
                              📝 {sc.onScreen}
                            </span>
                          </div>
                          <p className="text-[11px] text-cyan-200">🎥 الكاميرا: {sc.camera}</p>
                          <p className="text-white/90 font-bold leading-relaxed">🎙️ {sc.spoken}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>



              {/* V10 CAMPAIGN STRATEGIST */}
              <div className="rounded-2xl bg-gradient-to-b from-indigo-950/40 to-black border border-indigo-500/30 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-sm">🎯 خطة الاستهداف وردود بيع الزباين</h3>
                  <button
                    onClick={generateCampaignPlan}
                    disabled={planLoading}
                    className="px-3 py-1.5 rounded-xl bg-indigo-600 text-xs font-bold disabled:opacity-50"
                  >
                    {planLoading ? "⏳ جاري التحليل..." : "⚡ استخراج الخطة"}
                  </button>
                </div>
                {planError && <p className="text-xs text-rose-400">⚠️ {planError}</p>}

                {campaignPlan && (
                  <div className="space-y-3 pt-1">
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="bg-white/5 p-2.5 rounded-xl border border-white/10">
                        <p className="text-white/50">العمر والجنس</p>
                        <p className="font-bold mt-0.5">
                          {campaignPlan.targeting?.age} — {campaignPlan.targeting?.gender}
                        </p>
                      </div>
                      <div className="bg-white/5 p-2.5 rounded-xl border border-white/10">
                        <p className="text-white/50">الميزانية المقترحة</p>
                        <p className="font-bold mt-0.5 text-emerald-300">
                          {campaignPlan.targeting?.dailyBudget}
                        </p>
                      </div>
                      <div className="bg-white/5 p-2.5 rounded-xl border border-white/10 col-span-2">
                        <p className="text-white/50">الاهتمامات (انسخها في مدير الإعلانات):</p>
                        <div className="flex flex-wrap gap-1.5 mt-1.5">
                          {(campaignPlan.targeting?.interests || []).map((it, i) => (
                            <span
                              key={i}
                              className="px-2 py-0.5 rounded-lg bg-indigo-500/20 text-indigo-200 font-bold"
                            >
                              {it}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    {campaignPlan.hashtags?.length > 0 && (
                      <div className="bg-white/5 p-2.5 rounded-xl border border-white/10 space-y-1.5">
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-white/60 font-bold"># هاشتاجات جاهزة</span>
                          <button
                            onClick={() =>
                              copyTextHelper(campaignPlan.hashtags.join(" "), "tags")
                            }
                            className="text-[11px] text-cyan-300 font-bold"
                          >
                            {copiedTag === "tags" ? "✅ اتنسخت" : "نسخ الكل"}
                          </button>
                        </div>
                        <p className="text-xs text-cyan-200 leading-relaxed">
                          {campaignPlan.hashtags.join(" ")}
                        </p>
                      </div>
                    )}

                    {campaignPlan.salesReplies?.length > 0 && (
                      <div className="space-y-2">
                        <p className="text-xs font-bold text-amber-300">
                          💬 ردود جاهزة لتقفيل البيع في الرسائل والتعليقات:
                        </p>
                        {campaignPlan.salesReplies.map((sr, i) => (
                          <div
                            key={i}
                            className="bg-black/40 p-2.5 rounded-xl border border-white/10 space-y-1"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-bold text-purple-300">
                                س: {sr.q}
                              </span>
                              <button
                                onClick={() => copyTextHelper(sr.a, `sr-${i}`)}
                                className="text-[10px] px-2 py-0.5 rounded bg-white/10 shrink-0"
                              >
                                {copiedTag === `sr-${i}` ? "✅ اتنسخ" : "نسخ الرد"}
                              </button>
                            </div>
                            <p className="text-xs text-white/85">{sr.a}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>

              </div>
              )}

              {/* RESULT TAB 3: VIDEO STUDIO + HUMAN VOICEOVER + SMART SCREEN-RECORDING AUDIO MIXER */}
              {resultTab === "video" && (
              <StudioErrorBoundary>
              <div className="space-y-4">
                {/* V28 INFINITY TITANIUM: 1-TAP AI MAGIC DIRECTOR + LIVE STAGE + VISUAL TIMELINE */}
                <div className="glass-card rounded-3xl p-3.5 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black text-white">
                      {isEn ? "⚡ V29 Live Motion Studio & AI Director" : "⚡ استوديو المعاينة الحية المتحركة V29"}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setPreviewPlaying((p) => !p)}
                        className={`text-[10px] px-2.5 py-0.5 rounded-full font-black border transition active:scale-95 ${
                          previewPlaying
                            ? "bg-rose-500/30 text-rose-200 border-rose-400/50 animate-pulse"
                            : "bg-emerald-500/25 text-emerald-200 border-emerald-400/40"
                        }`}
                      >
                        {previewPlaying
                          ? isEn ? "⏸️ Pause" : "⏸️ إيقاف"
                          : isEn ? "▶️ Play Live" : "▶️ تشغيل حي"}
                      </button>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/10 text-amber-200 font-bold border border-white/15">
                        {String(videoQuality || "720p").toUpperCase()}
                      </span>
                    </div>
                  </div>

                  {/* V28 FLAGSHIP: 1-TAP AI MAGIC DIRECTOR AUTO-PILOT */}
                  <button
                    type="button"
                    onClick={runMagicAutoDirector}
                    disabled={magicDirecting}
                    className="w-full py-2.5 px-3 rounded-2xl bg-gradient-to-r from-violet-600 via-fuchsia-600 to-amber-500 text-white text-xs font-black pro-sheen titanium-glow active:scale-[0.98] transition disabled:opacity-60"
                  >
                    {magicDirecting
                      ? isEn
                        ? "⏳ AI Director Working..."
                        : "⏳ المخرج الذكي شغال على الإعلان..."
                      : isEn
                      ? "⚡ 1-Tap AI Magic Director (4-Scene Script + Voice)"
                      : "⚡ إخراج سحري بضغطة واحدة (سيناريو 4 مشاهد + صوت المذيع)"}
                  </button>
                  {magicDirectorMsg && (
                    <p className="text-[11px] font-bold text-amber-200 bg-amber-500/10 border border-amber-400/30 rounded-xl px-2.5 py-1.5 text-center">
                      {magicDirectorMsg}
                    </p>
                  )}

                  {/* 3 One-Tap Master Recipes */}
                  <div className="grid grid-cols-3 gap-1.5">
                    <button
                      type="button"
                      onClick={() => applyMasterRecipe("tiktok")}
                      className="py-2 px-1.5 rounded-xl bg-gradient-to-r from-fuchsia-600/30 to-amber-500/25 border border-fuchsia-400/40 text-[10.5px] font-extrabold text-white active:scale-95 transition"
                    >
                      {isEn ? "🔥 Viral TikTok" : "🔥 فيرال تيك توك"}
                    </button>
                    <button
                      type="button"
                      onClick={() => applyMasterRecipe("app3d")}
                      className="py-2 px-1.5 rounded-xl bg-gradient-to-r from-cyan-500/25 to-blue-600/25 border border-cyan-400/40 text-[10.5px] font-extrabold text-white active:scale-95 transition"
                    >
                      {isEn ? "📱 3D App Ad" : "📱 إعلان تطبيق 3D"}
                    </button>
                    <button
                      type="button"
                      onClick={() => applyMasterRecipe("luxury")}
                      className="py-2 px-1.5 rounded-xl bg-gradient-to-r from-amber-500/25 to-yellow-600/25 border border-amber-400/40 text-[10.5px] font-extrabold text-white active:scale-95 transition"
                    >
                      {isEn ? "🎬 Luxury Film" : "🎬 فيلم براند فخم"}
                    </button>
                  </div>

                  {/* Live Real-Time Stage Reflecting Every Setting Instantly */}
                  <div className="flex justify-center">
                    <div
                      className={`relative overflow-hidden rounded-2xl border border-white/15 shadow-2xl transition-all duration-300 ${
                        videoAspect === "16:9"
                          ? "w-full aspect-video"
                          : videoAspect === "1:1"
                          ? "w-56 aspect-square"
                          : "w-44 aspect-[9/16]"
                      }`}
                      style={{
                        background: `linear-gradient(160deg, ${(THEMES[theme] || THEMES.neon).bg1}, ${(THEMES[theme] || THEMES.neon).bg2})`,
                      }}
                    >
                      {/* Background Clip Preview (Animated cycling when Play Live is active!) */}
                      {(() => {
                        const imgClips = (Array.isArray(clips) ? clips : []).filter((c) => c.type === "image");
                        const activePreviewClip =
                          imgClips.length > 0
                            ? imgClips[previewPlaying ? Math.floor(previewTick / 18) % imgClips.length : 0]
                            : null;
                        return (
                          <>
                            {activePreviewClip && (
                              <img
                                src={activePreviewClip.url}
                                alt=""
                                className={`absolute inset-0 w-full h-full object-cover transition-transform duration-500 ${
                                  videoMode === "phoneShowcase"
                                    ? "blur-md opacity-40 scale-110"
                                    : previewPlaying
                                    ? "opacity-80 scale-105"
                                    : "opacity-75"
                                }`}
                              />
                            )}
                            {videoMode === "phoneShowcase" && (
                              <div className="absolute inset-x-6 inset-y-8 rounded-[18px] border-2 border-white/40 bg-black/75 shadow-xl flex items-center justify-center overflow-hidden">
                                {activePreviewClip ? (
                                  <img src={activePreviewClip.url} alt="" className="w-full h-full object-cover" />
                                ) : (
                                  <span className="text-[10px] text-white/60 font-bold">📱 3D Phone</span>
                                )}
                              </div>
                            )}
                          </>
                        );
                      })()}
                      {/* Cinema Letterbox */}
                      {editorPreset === "cinema" && (
                        <>
                          <div className="absolute top-0 inset-x-0 h-2.5 bg-black/90" />
                          <div className="absolute bottom-0 inset-x-0 h-2.5 bg-black/90" />
                        </>
                      )}
                      {/* Reels Progress Bar */}
                      <div className="absolute top-2 inset-x-2 flex gap-1">
                        <div className="h-0.5 flex-1 bg-white rounded-full" />
                        <div className="h-0.5 flex-1 bg-white/35 rounded-full" />
                        <div className="h-0.5 flex-1 bg-white/35 rounded-full" />
                      </div>
                      {/* Offer Ribbon */}
                      <div
                        className="absolute top-4 inset-x-4 py-0.5 px-2 rounded-full text-[8px] font-black text-white text-center truncate shadow"
                        style={{ backgroundColor: brandColor || (THEMES[theme] || THEMES.neon).accent }}
                      >
                        {String(offer || productName || "").slice(0, 26)}
                      </div>
                      {/* Live Scarcity Timer Preview (Ticks live when playing!) */}
                      {showScarcityTimer && (
                        <div className="absolute top-10 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full bg-rose-600/90 border border-amber-300/80 text-[7px] font-black text-white whitespace-nowrap">
                          {(() => {
                            const rem = Math.max(0, 299 - (previewPlaying ? Math.floor(previewTick / 6) % 299 : 0));
                            const mm = String(Math.floor(rem / 60)).padStart(2, "0");
                            const ss = String(rem % 60).padStart(2, "0");
                            return isEn ? `⏳ ENDS ${mm}:${ss}` : `⏳ ينتهي ${mm}:${ss}`;
                          })()}
                        </div>
                      )}
                      {/* V29 Live Social Proof Notification Preview */}
                      {socialProofPopups && (
                        <div className="absolute top-16 inset-x-2.5 px-2 py-0.5 rounded-lg bg-black/80 border border-emerald-400/55 text-[6.5px] font-extrabold text-emerald-300 text-center truncate shadow">
                          {isEn ? "🔔 New buyer just joined • LIVE 2.4K" : "🔔 عميل جديد اشترك الآن • LIVE 2.4K"}
                        </div>
                      )}
                      {/* Presenter Bubble / Split Indicator */}
                      {presenterUrl && (
                        <div
                          className={
                            presenterLayout === "split"
                              ? "absolute top-0 inset-x-0 h-[36%] bg-cyan-500/30 border-b-2 border-cyan-300 flex items-center justify-center text-[9px] font-black"
                              : "absolute top-14 left-2 w-9 h-9 rounded-full border-2 border-amber-300 bg-black/70 flex items-center justify-center text-[10px] shadow-lg"
                          }
                        >
                          👤
                        </div>
                      )}
                      {/* Live Synced Caption Preview */}
                      <div
                        className={`absolute inset-x-2 px-2 py-1.5 rounded-xl text-center transition-all ${
                          captionPos === "top"
                            ? "top-16"
                            : captionPos === "middle"
                            ? "top-1/2 -translate-y-1/2"
                            : "bottom-6"
                        } ${
                          captionStyle === "glass"
                            ? "bg-black/70 border border-white/25 backdrop-blur"
                            : captionStyle === "neon"
                            ? "bg-black/65 border border-cyan-400 shadow-[0_0_12px_rgba(34,211,238,0.6)]"
                            : ""
                        }`}
                      >
                        <p
                          className={`text-[9px] font-black leading-tight line-clamp-2 ${
                            captionStyle === "hormozi"
                              ? "text-amber-300 drop-shadow-[0_2px_2px_rgba(0,0,0,1)]"
                              : captionStyle === "neon"
                              ? "text-cyan-200"
                              : "text-white"
                          }`}
                        >
                          {(() => {
                            const rawCap = stripForSpeech(voiceScript || activeVariant?.title || productName);
                            if (!previewPlaying) return rawCap.slice(0, 48);
                            const wArr = rawCap.split(/\s+/).filter(Boolean);
                            if (wArr.length <= 5) return rawCap;
                            const chunkStart = (Math.floor(previewTick / 10) * 4) % wArr.length;
                            return wArr.slice(chunkStart, chunkStart + 5).join(" ");
                          })()}
                        </p>
                      </div>
                      {/* V28 Live Preview Sparkles */}
                      {cinemaParticles && (
                        <>
                          <span className="spark-float absolute top-14 right-3 text-[10px] pointer-events-none">✨</span>
                          <span className="spark-float absolute bottom-14 left-3 text-[9px] pointer-events-none">✦</span>
                        </>
                      )}
                      {/* V28 Live End-Card Pill Preview */}
                      {cinemaEndCard && (
                        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full bg-amber-400/90 text-black text-[7px] font-black whitespace-nowrap shadow">
                          {isEn ? "★ 4.9 • TAP LINK" : "★ 4.9 • بطاقة ختام"}
                        </div>
                      )}
                      {/* Watermark Preview */}
                      {String(watermarkHandle || "").trim() && (
                        <div className="absolute bottom-1 inset-x-0 text-center text-[7px] text-white/70 font-bold">
                          {String(watermarkHandle || "").trim()}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* V29 GODMODE Studio Visual FX, Quality & Brand DNA Bar */}
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => setCinemaParticles((v) => !v)}
                      className={`py-1.5 px-2 rounded-xl text-[10.5px] font-extrabold border transition active:scale-95 ${
                        cinemaParticles
                          ? "bg-amber-400/20 border-amber-400/50 text-amber-200"
                          : "bg-white/5 border-white/10 text-white/55"
                      }`}
                    >
                      {isEn ? "✨ Cinema Sparks" : "✨ جزيئات سينمائية"}: {cinemaParticles ? "ON" : "OFF"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setCinemaEndCard((v) => !v)}
                      className={`py-1.5 px-2 rounded-xl text-[10.5px] font-extrabold border transition active:scale-95 ${
                        cinemaEndCard
                          ? "bg-fuchsia-500/20 border-fuchsia-400/50 text-fuchsia-200"
                          : "bg-white/5 border-white/10 text-white/55"
                      }`}
                    >
                      {isEn ? "🏆 Luxury End-Card" : "🏆 بطاقة ختام CTA"}: {cinemaEndCard ? "ON" : "OFF"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setSocialProofPopups((v) => !v)}
                      className={`py-1.5 px-2 rounded-xl text-[10.5px] font-extrabold border transition active:scale-95 ${
                        socialProofPopups
                          ? "bg-emerald-500/20 border-emerald-400/50 text-emerald-200"
                          : "bg-white/5 border-white/10 text-white/55"
                      }`}
                    >
                      {isEn ? "🔔 Social Proof" : "🔔 إشعارات مبيعات"}: {socialProofPopups ? "ON" : "OFF"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setVideoQuality((q) => (q === "720p" ? "1080p" : "720p"))}
                      className={`py-1.5 px-2 rounded-xl text-[10.5px] font-extrabold border transition active:scale-95 ${
                        videoQuality === "1080p"
                          ? "bg-cyan-500/25 border-cyan-400/55 text-cyan-100"
                          : "bg-white/10 border-white/20 text-white/80"
                      }`}
                    >
                      {videoQuality === "1080p"
                        ? isEn ? "💎 Full HD 1080p" : "💎 جودة 1080p سينمائية"
                        : isEn ? "⚡ Fast HD 720p" : "⚡ جودة 720p فائقة السرعة"}
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={extractBrandDnaColor}
                      className="py-1.5 px-2 rounded-xl bg-violet-500/20 border border-violet-400/40 text-violet-100 text-[10.5px] font-extrabold active:scale-95 transition"
                    >
                      {isEn ? "🎨 Auto Brand Color" : "🎨 استخراج لون البراند"}
                    </button>
                    <button
                      type="button"
                      onClick={copyViralSocialPack}
                      className="py-1.5 px-2 rounded-xl bg-sky-500/20 border border-sky-400/40 text-sky-100 text-[10.5px] font-extrabold active:scale-95 transition"
                    >
                      {socialPackCopied
                        ? isEn ? "✅ Copied Post Pack!" : "✅ تم نسخ البوست والهاشتاج!"
                        : isEn ? "📋 Copy Viral Post Pack" : "📋 نسخ بوست + هاشتاجات"}
                    </button>
                  </div>
                  {brandDnaMsg && (
                    <p className="text-[10px] text-center font-bold text-violet-200">{brandDnaMsg}</p>
                  )}

                  {/* V28 INFINITY: INTERACTIVE VISUAL SCENE TIMELINE STRIP */}
                  {clips.length > 0 && (
                    <div className="rounded-2xl bg-black/45 border border-white/10 p-2.5 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[10.5px] font-extrabold text-cyan-200">
                          {isEn
                            ? `🎞️ Scene Timeline (${clips.length} clips)`
                            : `🎞️ تايم لاين المشاهد (${clips.length} لقطات — رتّبهم بضغطة)`}
                        </span>
                        <span className="text-[10px] font-bold text-emerald-300">
                          ⏱️ ~{Math.max(8, clips.length * 4)}s
                        </span>
                      </div>
                      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
                        {clips.map((cl, ci) => (
                          <div
                            key={cl.id}
                            className="shrink-0 w-24 rounded-xl bg-white/[0.06] border border-white/15 p-1.5 space-y-1"
                          >
                            <div className="relative h-14 rounded-lg overflow-hidden bg-black/70 flex items-center justify-center">
                              {cl.type === "image" ? (
                                <img src={cl.url} alt="" className="w-full h-full object-cover" />
                              ) : (
                                <span className="text-lg">🎬</span>
                              )}
                              <span className="absolute top-1 left-1 px-1.5 py-0.5 rounded bg-black/80 text-[9px] font-black text-amber-300">
                                #{ci + 1}
                              </span>
                            </div>
                            <div className="flex items-center justify-between gap-0.5">
                              <button
                                type="button"
                                onClick={() => moveClip(ci, -1)}
                                disabled={ci === 0}
                                className="flex-1 py-0.5 rounded bg-white/10 text-[10px] disabled:opacity-25"
                                title="Move earlier"
                              >
                                {isEn ? "◀" : "▶"}
                              </button>
                              <button
                                type="button"
                                onClick={() => moveClip(ci, 1)}
                                disabled={ci === clips.length - 1}
                                className="flex-1 py-0.5 rounded bg-white/10 text-[10px] disabled:opacity-25"
                                title="Move later"
                              >
                                {isEn ? "▶" : "◀"}
                              </button>
                              <button
                                type="button"
                                onClick={() => setClips((prev) => prev.filter((c) => c.id !== cl.id))}
                                className="px-1.5 py-0.5 rounded bg-rose-500/30 text-rose-200 text-[10px] font-bold"
                                title="Remove"
                              >
                                ✕
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              {/* V10 HUMAN AI VOICEOVER + CINEMA AUTO-MONTAGE */}
              <div className="rounded-2xl bg-gradient-to-b from-purple-950/40 to-black border border-purple-500/30 p-4 space-y-3.5">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-base">
                    🎬 المذيع البشري + المونتاج السينمائي
                  </h3>
                  <label className="flex items-center gap-1.5 text-xs font-bold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={voiceEnabled}
                      onChange={(e) => setVoiceEnabled(e.target.checked)}
                      className="accent-purple-500 w-4 h-4"
                    />
                    صوت إنسان
                  </label>
                </div>

                {voiceEnabled && (
                  <div className="space-y-2.5 rounded-xl bg-black/40 p-3 border border-white/10">
                    <div className="grid grid-cols-2 gap-2">
                      {VOICES.map((v) => (
                        <button
                          key={v.id}
                          type="button"
                          onClick={() => {
                            setVoiceId(v.id);
                            setVoiceAudioUrl("");
                            voiceBytesRef.current = null;
                          }}
                          className={`p-2 rounded-xl text-[11px] font-bold border transition ${
                            isEn ? "text-left" : "text-right"
                          } ${
                            voiceId === v.id
                              ? "bg-purple-600/45 border-purple-400 text-white shadow"
                              : "bg-white/5 border-white/10 text-white/70 hover:text-white"
                          }`}
                        >
                          {isEn ? v.enLabel : v.label}
                        </button>
                      ))}
                    </div>

                    <textarea
                      rows={3}
                      value={voiceScript}
                      onChange={(e) => setVoiceScript(e.target.value)}
                      placeholder="الكلام اللي المذيع هيقوله في الفيديو..."
                      className="w-full rounded-xl bg-black/60 border border-white/15 p-2.5 text-xs leading-relaxed outline-none focus:border-purple-400"
                    />

                    {/* V27 OMEGA: 3-HOOK A/B QUICK SWITCHER + STUDIO MIC RECORDER + SRT EXPORT */}
                    {result?.variants && result.variants.length > 1 && (
                      <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
                        <span className="text-[10px] text-white/55 font-bold shrink-0">
                          {isEn ? "A/B Hook:" : "تبديل الهوك:"}
                        </span>
                        {result.variants.map((vr, vi) => (
                          <button
                            key={vi}
                            type="button"
                            onClick={() => {
                              setSelectedIdx(vi);
                              setVoiceScript(`${vr.title}. ${vr.body} ${vr.cta}`);
                              setVoiceAudioUrl("");
                              voiceBytesRef.current = null;
                            }}
                            className={`px-2 py-1 rounded-lg text-[10px] font-extrabold border shrink-0 transition ${
                              selectedIdx === vi
                                ? "border-amber-400 bg-amber-400/20 text-amber-200"
                                : "border-white/10 bg-white/5 text-white/60"
                            }`}
                          >
                            {isEn ? `Hook ${vi + 1}` : `هوك ${vi + 1}`}
                          </button>
                        ))}
                      </div>
                    )}

                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        type="button"
                        onClick={toggleMicRecording}
                        className={`py-2 px-2 rounded-xl text-[11px] font-extrabold border transition ${
                          micRecording
                            ? "bg-rose-600 border-rose-400 text-white animate-pulse"
                            : "bg-rose-500/15 border-rose-400/35 text-rose-200"
                        }`}
                      >
                        {micRecording
                          ? isEn ? "⏹️ Stop Recording" : "⏹️ إيقاف التسجيل"
                          : isEn ? "🎤 Record Your Voice" : "🎤 سجّل بصوتك الحقيقي"}
                      </button>
                      <button
                        type="button"
                        onClick={exportSrtSubtitles}
                        className="py-2 px-2 rounded-xl bg-cyan-500/15 border border-cyan-400/35 text-cyan-200 text-[11px] font-extrabold"
                      >
                        {isEn ? "📝 Export .SRT" : "📝 تحميل ترجمة .SRT"}
                      </button>
                    </div>

                    <button
                      onClick={previewVoiceover}
                      disabled={voiceLoading}
                      className="w-full py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-bold disabled:opacity-50"
                    >
                      {voiceLoading
                        ? "⏳ جاري تسجيل صوت المذيع..."
                        : "🎧 اسمع صوت المذيع الأول قبل المونتاج"}
                    </button>

                    {voiceAudioUrl && (
                      <audio controls src={voiceAudioUrl} className="w-full h-9" />
                    )}
                  </div>
                )}

                <div className="space-y-2">
                  <p className="text-[11px] font-bold text-white/65">🎞️ ستايل المونتاج السينمائي:</p>
                  <div className="grid grid-cols-3 gap-1.5">
                    <button
                      type="button"
                      onClick={() => setVideoMode("cinema")}
                      className={`py-2 px-1 rounded-xl text-[10px] font-bold border ${
                        videoMode === "cinema"
                          ? "bg-purple-600 border-purple-400 text-white"
                          : "bg-white/5 border-white/10 text-white/70"
                      }`}
                    >
                      🎬 سينمائي خارق
                    </button>
                    <button
                      type="button"
                      onClick={() => setVideoMode("phoneShowcase")}
                      className={`py-2 px-1 rounded-xl text-[10px] font-bold border ${
                        videoMode === "phoneShowcase"
                          ? "bg-cyan-500 border-cyan-300 text-black font-extrabold"
                          : "bg-white/5 border-white/10 text-white/70"
                      }`}
                    >
                      📱 إطار موبايل 3D
                    </button>
                    <button
                      type="button"
                      onClick={() => setVideoMode("beforeAfter")}
                      className={`py-2 px-1 rounded-xl text-[10px] font-bold border ${
                        videoMode === "beforeAfter"
                          ? "bg-amber-400 border-amber-300 text-black font-extrabold"
                          : "bg-white/5 border-white/10 text-white/70"
                      }`}
                    >
                      ⚡ قبل وبعد
                    </button>
                  </div>

                  <div className="grid grid-cols-3 gap-1.5">
                    {(
                      [
                        { id: "fast", label: "🔥 إيقاع تيك توك سريع" },
                        { id: "normal", label: "🎬 إيقاع متوازن" },
                        { id: "smooth", label: "💎 هادئ فاخر" },
                      ] as Array<{ id: VideoPace; label: string }>
                    ).map((vp) => (
                      <button
                        key={vp.id}
                        type="button"
                        onClick={() => setVideoPace(vp.id)}
                        className={`py-1.5 px-1 rounded-lg text-[10px] font-bold border ${
                          videoPace === vp.id
                            ? "bg-white/20 border-white text-white"
                            : "bg-white/5 border-white/10 text-white/60"
                        }`}
                      >
                        {vp.label}
                      </button>
                    ))}
                  </div>

                  <div className="grid grid-cols-4 gap-1.5">
                    {COLOR_GRADES.map((cg) => (
                      <button
                        key={cg.id}
                        type="button"
                        onClick={() => setColorGrade(cg.id)}
                        className={`py-1.5 rounded-lg text-[10px] font-bold border ${
                          colorGrade === cg.id
                            ? "bg-fuchsia-600/40 border-fuchsia-400 text-white"
                            : "bg-white/5 border-white/10 text-white/65"
                        }`}
                      >
                        {cg.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* V18 SMART SCREEN-RECORDING AUDIO MIXER */}
                <div className="rounded-xl bg-emerald-950/30 border border-emerald-400/35 p-3 space-y-2.5">
                  <label className="flex items-center justify-between text-xs font-extrabold text-emerald-200 cursor-pointer">
                    <span>🔊 الحفاظ على صوت تسجيل الشاشة وتنسيقه مع المذيع</span>
                    <input
                      type="checkbox"
                      checked={keepClipAudio}
                      onChange={(e) => setKeepClipAudio(e.target.checked)}
                      className="accent-emerald-400 w-4 h-4"
                    />
                  </label>
                  {keepClipAudio && (
                    <div className="space-y-2.5 pt-1">
                      <div className="grid grid-cols-3 gap-1">
                        {(
                          [
                            { id: "ducking", label: "🎛️ دمج ذكي" },
                            { id: "sequential", label: "🎙️ مذيع ← تسجيل" },
                            { id: "clipOnly", label: "🔊 تسجيل فقط" },
                          ] as Array<{ id: AudioMixMode; label: string }>
                        ).map((m) => (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() => setAudioMixMode(m.id)}
                            className={`py-1.5 px-1 rounded-lg text-[10px] font-bold border ${
                              audioMixMode === m.id
                                ? "bg-emerald-500 text-black border-emerald-300"
                                : "bg-black/40 text-white/75 border-white/10"
                            }`}
                          >
                            {m.label}
                          </button>
                        ))}
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-[10px]">
                        <label className="space-y-1">
                          <span className="flex justify-between text-white/75 font-bold">
                            <span>🔊 صوت التسجيل</span>
                            <span className="text-emerald-300">{clipVolume}%</span>
                          </span>
                          <input
                            type="range"
                            min={10}
                            max={100}
                            value={clipVolume}
                            onChange={(e) => setClipVolume(Number(e.target.value))}
                            className="w-full accent-emerald-400"
                          />
                        </label>
                        <label className="space-y-1">
                          <span className="flex justify-between text-white/75 font-bold">
                            <span>🎙️ صوت المذيع</span>
                            <span className="text-purple-300">{voiceVolume}%</span>
                          </span>
                          <input
                            type="range"
                            min={10}
                            max={100}
                            value={voiceVolume}
                            onChange={(e) => setVoiceVolume(Number(e.target.value))}
                            className="w-full accent-purple-400"
                          />
                        </label>
                      </div>
                      <p className="text-[10px] text-white/60 leading-snug">
                        {audioMixMode === "ducking"
                          ? "🎛️ الدمج الذكي: صوت التسجيل يفضل ظاهر بوضوح تحت المذيع ويرتفع تلقائياً لـ 100% في السكتات وفي آخر الفيديو!"
                          : audioMixMode === "sequential"
                          ? "🎙️ مذيع ← تسجيل: المذيع يقدّم الإعلان الأول، وأول ما يخلص صوت تسجيل الشاشة يظهر صافي 100% لمدة 4 ثواني!"
                          : "🔊 تسجيل فقط: يخرج الفيديو بصوت تسجيل الشاشة الأصلي 100% بدون صوت مذيع."}
                      </p>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-1.5">
                  <label className="flex items-center justify-between bg-black/40 px-2.5 py-2 rounded-xl border border-white/10 text-[11px] font-bold cursor-pointer">
                    <span>✨ كاريوكي أصفر</span>
                    <input
                      type="checkbox"
                      checked={karaokeEnabled}
                      onChange={(e) => setKaraokeEnabled(e.target.checked)}
                      className="accent-amber-400 w-3.5 h-3.5"
                    />
                  </label>
                  <label className="flex items-center justify-between bg-black/40 px-2.5 py-2 rounded-xl border border-white/10 text-[11px] font-bold cursor-pointer">
                    <span>〰️ موجات صوتية</span>
                    <input
                      type="checkbox"
                      checked={showWaveform}
                      onChange={(e) => setShowWaveform(e.target.checked)}
                      className="accent-cyan-400 w-3.5 h-3.5"
                    />
                  </label>
                  <label className="flex items-center justify-between bg-black/40 px-2.5 py-2 rounded-xl border border-white/10 text-[11px] font-bold cursor-pointer">
                    <span>💥 انترو خاطف</span>
                    <input
                      type="checkbox"
                      checked={introSlam}
                      onChange={(e) => setIntroSlam(e.target.checked)}
                      className="accent-fuchsia-400 w-3.5 h-3.5"
                    />
                  </label>
                  <label className="flex items-center justify-between bg-black/40 px-2.5 py-2 rounded-xl border border-white/10 text-[11px] font-bold cursor-pointer">
                    <span>🔥 ملصقات حركة</span>
                    <input
                      type="checkbox"
                      checked={motionStickers}
                      onChange={(e) => setMotionStickers(e.target.checked)}
                      className="accent-rose-400 w-3.5 h-3.5"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-4 gap-1.5">
                  {(Object.keys(THEMES) as ThemeKey[]).map((k) => (
                    <button
                      key={k}
                      onClick={() => setTheme(k)}
                      className={`py-1.5 rounded-lg text-[11px] font-bold border ${
                        theme === k
                          ? "border-white bg-white/15"
                          : "border-white/10 bg-white/5 text-white/60"
                      }`}
                    >
                      {THEMES[k].label}
                    </button>
                  ))}
                </div>

                {voiceError && (
                  <p className="text-xs text-amber-300 bg-amber-950/40 p-2 rounded-lg">
                    ⚠️ {voiceError}
                  </p>
                )}

                {/* V26 CLEAN COLLAPSIBLE PRO POWER DRAWER — ZERO CLUTTER */}
                <button
                  type="button"
                  onClick={() => setShowProTools((p) => !p)}
                  className="w-full py-2.5 px-3.5 rounded-2xl bg-white/[0.06] hover:bg-white/[0.1] border border-white/15 flex items-center justify-between text-xs font-extrabold text-purple-200 transition"
                >
                  <span>
                    {isEn
                      ? "🛠️ Pro Agency Power Tools (Face-Cam, Podcast, 5 Platforms, AI Director)"
                      : "🛠️ أدوات المحترفين والوكالة (ظهور أشخاص، حوار مذيعين، 5 منصات، مخرج ذكي)"}
                  </span>
                  <span className="text-sm">{showProTools ? "▲" : "▼"}</span>
                </button>

                {showProTools && (
                <div className="space-y-3">
                {/* V29 GODMODE APEX: API #23 360° LAUNCH WAR-ROOM KIT + PRINTABLE HTML BLUEPRINT & API #24 AI ROAS PROFIT ADVISOR */}
                <div className="space-y-2.5 rounded-2xl bg-gradient-to-br from-amber-950/45 via-purple-950/45 to-emerald-950/35 p-3 border border-amber-400/35">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-black text-amber-200">
                      {isEn ? "👑 V29 War-Room: 360° Launch Kit & AI CFO (24 AI Engines)" : "👑 غرفة عمليات الإطلاق 360° + مستشار الأرباح (24 محرك AI)"}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={runLaunchKit}
                      disabled={launchKitLoading}
                      className="py-2 px-2 rounded-xl bg-amber-400/25 border border-amber-400/50 text-amber-100 text-[10.5px] font-black disabled:opacity-50"
                    >
                      {launchKitLoading
                        ? "..."
                        : isEn ? "🚀 Build 360° Launch Kit" : "🚀 جهّز حزمة الإطلاق 360°"}
                    </button>
                    <button
                      type="button"
                      onClick={runProfitAdvisor}
                      disabled={profitLoading}
                      className="py-2 px-2 rounded-xl bg-emerald-500/25 border border-emerald-400/50 text-emerald-100 text-[10.5px] font-black disabled:opacity-50"
                    >
                      {profitLoading
                        ? "..."
                        : isEn ? "💰 AI ROAS & Profit Plan" : "💰 خطة الأرباح والـ ROAS"}
                    </button>
                  </div>

                  {launchKit && (
                    <div className="space-y-2 rounded-xl bg-black/55 border border-white/10 p-2.5 text-[10.5px]">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-black text-amber-300">
                          {isEn ? "🎯 Complete Launch Blueprint Ready" : "🎯 خطة الإطلاق الشاملة جاهزة"}
                        </span>
                        <button
                          type="button"
                          onClick={exportLaunchKitHtml}
                          className="px-2 py-1 rounded-lg bg-sky-500/30 border border-sky-400/50 text-sky-100 text-[10px] font-black"
                        >
                          {isEn ? "📄 Export .HTML" : "📄 تحميل ملف .HTML"}
                        </button>
                      </div>
                      <p className="text-white/90"><strong>👥 {isEn ? "Audience:" : "الجمهور:"}</strong> {launchKit.audience.ageAndProfile}</p>
                      <p className="text-cyan-200"><strong>📊 {isEn ? "Media Buying:" : "الميديا باينج:"}</strong> {launchKit.mediaBuying.dailyBudgetPlan}</p>
                      <p className="text-amber-200"><strong>⚡ {isEn ? "Kill/Scale Rule:" : "قاعدة التوسع:"}</strong> {launchKit.mediaBuying.killOrScaleRule}</p>
                      <p className="text-emerald-200"><strong>🖥️ {isEn ? "Landing Headline:" : "عنوان صفحة البيع:"}</strong> {launchKit.landingPage.headline}</p>
                      <div className="space-y-1 pt-1 border-t border-white/10">
                        {launchKit.dmCloser.map((dm, di) => (
                          <div key={di} className="bg-white/5 rounded-lg p-1.5">
                            <span className="font-bold text-fuchsia-300">{dm.step}: </span>
                            <span className="text-white/85">{dm.message}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {profitAdvice && (
                    <div className="space-y-1.5 rounded-xl bg-black/55 border border-emerald-400/30 p-2.5 text-[10.5px]">
                      {profitAdvice.metrics && (
                        <div className="grid grid-cols-3 gap-1 text-center">
                          <div className="rounded-lg bg-white/5 p-1.5">
                            <div className="text-[9px] text-white/55">{isEn ? "Net Margin" : "صافي الربح"}</div>
                            <div className="font-black text-emerald-300">{profitAdvice.metrics.margin}</div>
                          </div>
                          <div className="rounded-lg bg-white/5 p-1.5">
                            <div className="text-[9px] text-white/55">Break-Even ROAS</div>
                            <div className="font-black text-amber-300">{profitAdvice.metrics.breakEvenRoas}x</div>
                          </div>
                          <div className="rounded-lg bg-white/5 p-1.5">
                            <div className="text-[9px] text-white/55">{isEn ? "Max CPA" : "أقصى تكلفة بيع"}</div>
                            <div className="font-black text-cyan-300">{profitAdvice.metrics.maxCpa}</div>
                          </div>
                        </div>
                      )}
                      <p className="text-white/95 font-bold">💡 {profitAdvice.verdict}</p>
                      <p className="text-amber-200">🎁 {profitAdvice.upsellIdea}</p>
                      <div className="space-y-0.5 text-white/85">
                        {profitAdvice.scalingLadder.map((st, si) => (
                          <p key={si}>📈 {st}</p>
                        ))}
                      </div>
                      <p className="text-rose-300 font-bold">🛑 {profitAdvice.stopLossRule}</p>
                    </div>
                  )}
                </div>

                {/* V28 INFINITY TITANIUM: 4-SCENE AI COMMERCIAL STORYBOARD DIRECTOR + VIRAL AD REMIXER */}
                <div className="space-y-2.5 rounded-2xl bg-gradient-to-br from-indigo-950/50 via-purple-950/45 to-cyan-950/40 p-3 border border-cyan-400/30">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-black text-cyan-200">
                      {isEn ? "🎬 V28 AI Scene Director (4-Shot Commercial)" : "🎬 المخرج السينمائي AI (سيناريو 4 مشاهد احترافي)"}
                    </span>
                    <button
                      type="button"
                      onClick={runSceneDirector}
                      disabled={storyboardLoading}
                      className="px-2.5 py-1 rounded-xl bg-cyan-500/25 border border-cyan-400/50 text-[10px] font-black text-cyan-100 disabled:opacity-50"
                    >
                      {storyboardLoading ? "..." : isEn ? "Generate Shots" : "✨ اكتب المشاهد"}
                    </button>
                  </div>

                  {storyboard && (
                    <div className="space-y-2">
                      <div className="grid grid-cols-1 gap-1.5">
                        {storyboard.scenes.map((sc, si) => (
                          <div key={si} className="rounded-xl bg-black/50 border border-white/10 p-2 space-y-0.5">
                            <div className="flex items-center justify-between text-[10px]">
                              <span className="font-black text-amber-300">
                                {sc.time} — {sc.shotTitle}
                              </span>
                              <span className="text-cyan-300 font-bold">{sc.onScreenText}</span>
                            </div>
                            <p className="text-[10px] text-white/60">🎥 {sc.visualDirection}</p>
                            <p className="text-[11px] text-white/95 font-medium">🎙️ {sc.voiceLine}</p>
                          </div>
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setVoiceScript(storyboard.fullVoiceover);
                          setVoiceEnabled(true);
                          setVoiceAudioUrl("");
                          voiceBytesRef.current = null;
                        }}
                        className="w-full py-2 rounded-xl bg-emerald-500/25 border border-emerald-400/50 text-emerald-100 text-[11px] font-black"
                      >
                        {isEn ? "✅ Apply Storyboard Script to Video Studio" : "✅ طبّق سكريبت المخرج على استوديو الفيديو"}
                      </button>
                    </div>
                  )}

                  {/* V28 VIRAL AD SPY & 3x SUPERIOR REMIXER */}
                  <div className="pt-2 border-t border-white/10 space-y-2">
                    <span className="block text-[11px] font-black text-fuchsia-200">
                      {isEn ? "🧬 Viral Ad Spy & 3x Superior Remixer" : "🧬 ناسخ ومطور الإعلانات الفايرال (هندسة عكسية)"}
                    </span>
                    <textarea
                      rows={2}
                      value={remixSource}
                      onChange={(e) => setRemixSource(e.target.value)}
                      placeholder={
                        isEn
                          ? "Paste any viral TikTok/Reels ad script here to remix it 3x stronger for your product..."
                          : "الزق هنا أي إعلان فايرال شفته على تيك توك أو ريلز عشان نعملك 3 نسخ أقوى منه لمنتجك..."
                      }
                      className="w-full rounded-xl bg-black/55 border border-white/15 p-2 text-[11px] outline-none focus:border-fuchsia-400"
                    />
                    <button
                      type="button"
                      onClick={runViralRemixer}
                      disabled={remixLoading || !remixSource.trim()}
                      className="w-full py-2 rounded-xl bg-fuchsia-500/25 border border-fuchsia-400/50 text-fuchsia-100 text-[11px] font-black disabled:opacity-45"
                    >
                      {remixLoading
                        ? isEn ? "⏳ Dissecting Viral Formula..." : "⏳ جاري تحليل السر النفسي وتوليد 3 نسخ أقوى..."
                        : isEn ? "🧬 Remix Into 3 Superior Scripts" : "🧬 حلّل واصنع 3 نسخ أقوى لمنتجي"}
                    </button>
                    {remixResult && (
                      <div className="space-y-1.5">
                        <p className="text-[10.5px] text-amber-200 bg-amber-500/10 border border-amber-400/25 rounded-lg p-2">
                          💡 {remixResult.viralFormula}
                        </p>
                        {remixResult.remixes.map((rm, ri) => (
                          <div key={ri} className="rounded-xl bg-black/50 border border-white/10 p-2 space-y-1">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[10.5px] font-black text-fuchsia-300">{rm.angle}</span>
                              <button
                                type="button"
                                onClick={() => {
                                  setVoiceScript(rm.script);
                                  setVoiceEnabled(true);
                                  setVoiceAudioUrl("");
                                  voiceBytesRef.current = null;
                                }}
                                className="px-2 py-0.5 rounded-lg bg-emerald-500/25 border border-emerald-400/40 text-[10px] font-bold text-emerald-200"
                              >
                                {isEn ? "Use in Video" : "🎬 استخدم في الفيديو"}
                              </button>
                            </div>
                            <p className="text-[10.5px] text-amber-200 font-bold">⚡ {rm.hook}</p>
                            <p className="text-[10.5px] text-white/85 leading-relaxed">{rm.script}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* V25 SINGULARITY: LIVE SCARCITY TIMER + 5-PLATFORM PACK + OFFER ARCHITECT + COMMENT MAGNET */}
                <div className="space-y-2.5 rounded-2xl bg-gradient-to-br from-rose-950/40 via-purple-950/40 to-amber-950/30 p-3 border border-rose-400/25">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-extrabold text-rose-200">
                      {isEn ? "🚀 V28 Agency Power Suite (22 AI Engines)" : "🚀 أدوات الوكالة الخارقة V28 (22 محرك AI)"}
                    </span>
                    <label className="flex items-center gap-1.5 text-[10px] font-bold text-amber-200 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={showScarcityTimer}
                        onChange={(e) => setShowScarcityTimer(e.target.checked)}
                        className="accent-rose-500 w-3.5 h-3.5"
                      />
                      <span>{isEn ? "⏳ Live Timer" : "⏳ عداد عرض حي"}</span>
                    </label>
                  </div>

                  <div className="grid grid-cols-3 gap-1.5">
                    <button
                      type="button"
                      onClick={generateMultiPlatformPack}
                      disabled={multiPackLoading}
                      className="py-2 px-1.5 rounded-xl bg-sky-500/20 border border-sky-400/40 text-sky-100 font-extrabold text-[10px] disabled:opacity-50"
                    >
                      {multiPackLoading ? "..." : isEn ? "🌐 5 Platforms" : "🌐 5 منصات"}
                    </button>
                    <button
                      type="button"
                      onClick={generateGrandSlamOffers}
                      disabled={offersLoading}
                      className="py-2 px-1.5 rounded-xl bg-amber-400/20 border border-amber-400/40 text-amber-100 font-extrabold text-[10px] disabled:opacity-50"
                    >
                      {offersLoading ? "..." : isEn ? "💰 Offer Lab" : "💰 مهندس العروض"}
                    </button>
                    <button
                      type="button"
                      onClick={generateCommentMagnet}
                      disabled={commentLoading}
                      className="py-2 px-1.5 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-100 font-extrabold text-[10px] disabled:opacity-50"
                    >
                      {commentLoading ? "..." : isEn ? "💬 Comments" : "💬 تعليقات تبيع"}
                    </button>
                  </div>

                  {multiPack && (
                    <div className="space-y-1.5 pt-1">
                      {(
                        [
                          { k: "tiktok", title: "TikTok" },
                          { k: "instagram", title: "Instagram Reels" },
                          { k: "facebook", title: "Facebook" },
                          { k: "whatsapp", title: "WhatsApp" },
                          { k: "google", title: "Google Ads" },
                        ] as const
                      ).map((pl) =>
                        multiPack[pl.k] ? (
                          <div key={pl.k} className="bg-black/50 p-2 rounded-xl border border-white/10 space-y-1">
                            <div className="flex items-center justify-between">
                              <span className="text-[10px] font-black text-sky-300">{pl.title}</span>
                              <button
                                type="button"
                                onClick={() => copyTextHelper(multiPack[pl.k], `mp-${pl.k}`)}
                                className="text-[9.5px] px-2 py-0.5 rounded bg-white/10 font-bold"
                              >
                                {copiedTag === `mp-${pl.k}` ? "✅" : isEn ? "Copy" : "نسخ"}
                              </button>
                            </div>
                            <p className="text-[10.5px] text-white/85 whitespace-pre-wrap">{multiPack[pl.k]}</p>
                          </div>
                        ) : null
                      )}
                    </div>
                  )}

                  {grandOffers.length > 0 && (
                    <div className="space-y-1.5 pt-1">
                      {grandOffers.map((go, gi) => (
                        <div key={gi} className="bg-black/50 p-2 rounded-xl border border-amber-400/25 space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[10px] font-black text-amber-300">{go.badge}</span>
                            <button
                              type="button"
                              onClick={() => setOffer(go.headline)}
                              className="text-[9.5px] px-2 py-0.5 rounded bg-amber-400 text-black font-black"
                            >
                              {isEn ? "Apply Offer" : "⚡ طبّق العرض"}
                            </button>
                          </div>
                          <p className="text-[11px] font-bold text-white">{go.headline}</p>
                          <p className="text-[10px] text-white/65">{go.why}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  {commentMagnet && (
                    <div className="space-y-1.5 pt-1">
                      {commentMagnet.pinned?.map((pc, pi) => (
                        <div key={pi} className="bg-black/50 p-2 rounded-xl border border-emerald-400/25 flex items-start justify-between gap-2">
                          <p className="text-[10.5px] text-emerald-100">📌 {pc}</p>
                          <button
                            type="button"
                            onClick={() => copyTextHelper(pc, `pin-${pi}`)}
                            className="text-[9.5px] px-2 py-0.5 rounded bg-white/10 shrink-0 font-bold"
                          >
                            {copiedTag === `pin-${pi}` ? "✅" : isEn ? "Copy" : "نسخ"}
                          </button>
                        </div>
                      ))}
                      {commentMagnet.replies?.map((rp, ri) => (
                        <div key={ri} className="bg-black/45 p-2 rounded-xl border border-white/10 space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[10px] font-bold text-rose-300">💬 {rp.comment}</span>
                            <button
                              type="button"
                              onClick={() => copyTextHelper(rp.reply, `rep-${ri}`)}
                              className="text-[9.5px] px-2 py-0.5 rounded bg-white/10 font-bold"
                            >
                              {copiedTag === `rep-${ri}` ? "✅" : isEn ? "Copy" : "نسخ"}
                            </button>
                          </div>
                          <p className="text-[10.5px] text-white/85">{rp.reply}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* V24 QUANTUM: UGC FACE-CAM PRESENTER + CAPTION PRO STYLES + VIRAL THUMBNAIL + AI DIRECTOR */}
                <div className="space-y-2.5 rounded-2xl bg-gradient-to-br from-cyan-950/45 to-indigo-950/35 p-3 border border-cyan-400/25">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-extrabold text-cyan-200">
                      {isEn ? "👤 Add Real Person / Face-Cam (Free UGC)" : "👤 إظهار شخص / كاميرا المذيع في الفيديو (مجاني)"}
                    </span>
                    {presenterUrl && (
                      <button
                        type="button"
                        onClick={() => { setPresenterUrl(""); setPresenterKind(""); }}
                        className="text-[10px] text-rose-300 font-bold"
                      >
                        {isEn ? "Remove ✕" : "إزالة ✕"}
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    <label className="text-center py-2 px-2 rounded-xl bg-cyan-500/20 border border-cyan-400/40 text-[10.5px] font-extrabold text-cyan-100 cursor-pointer">
                      {isEn ? "🎥 Upload Person Video/Photo" : "🎥 ارفع فيديو أو صورة شخص"}
                      <input type="file" accept="video/*,image/*" onChange={handlePresenterUpload} className="hidden" />
                    </label>
                    <label className="text-center py-2 px-2 rounded-xl bg-purple-500/20 border border-purple-400/40 text-[10.5px] font-extrabold text-purple-100 cursor-pointer">
                      {isEn ? "📸 Record Selfie Cam" : "📸 صوّر نفسك بالكاميرا"}
                      <input type="file" accept="video/*" capture="user" onChange={handlePresenterUpload} className="hidden" />
                    </label>
                  </div>
                  {presenterUrl && (
                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        type="button"
                        onClick={() => setPresenterLayout("bubble")}
                        className={`py-1.5 rounded-xl text-[10.5px] font-extrabold border ${
                          presenterLayout === "bubble" ? "border-amber-400 bg-amber-400/20 text-amber-200" : "border-white/10 bg-black/40 text-white/60"
                        }`}
                      >
                        {isEn ? "⭕ Glowing Bubble (PiP)" : "⭕ فقاعة مذيع مضيئة"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setPresenterLayout("split")}
                        className={`py-1.5 rounded-xl text-[10.5px] font-extrabold border ${
                          presenterLayout === "split" ? "border-amber-400 bg-amber-400/20 text-amber-200" : "border-white/10 bg-black/40 text-white/60"
                        }`}
                      >
                        {isEn ? "📱 Split-Screen UGC" : "📱 شاشة مقسومة UGC"}
                      </button>
                    </div>
                  )}

                  {/* Caption Style + Position */}
                  <div className="pt-1.5 border-t border-white/10 space-y-1.5">
                    <div className="grid grid-cols-3 gap-1">
                      {(
                        [
                          { id: "hormozi", ar: "🟡 هورموزي", en: "🟡 Hormozi" },
                          { id: "glass", ar: "💎 زجاجي", en: "💎 Glass" },
                          { id: "neon", ar: "🔥 نيون", en: "🔥 Neon" },
                        ] as const
                      ).map((cs) => (
                        <button
                          key={cs.id}
                          type="button"
                          onClick={() => setCaptionStyle(cs.id)}
                          className={`py-1.5 rounded-lg text-[10px] font-extrabold border ${
                            captionStyle === cs.id ? "border-amber-400 bg-amber-400/20 text-amber-200" : "border-white/10 bg-black/40 text-white/60"
                          }`}
                        >
                          {isEn ? cs.en : cs.ar}
                        </button>
                      ))}
                    </div>
                    <div className="grid grid-cols-3 gap-1">
                      {(
                        [
                          { id: "bottom", ar: "⬇️ كلام تحت", en: "⬇️ Bottom" },
                          { id: "middle", ar: "⏺️ كلام وسط", en: "⏺️ Middle" },
                          { id: "top", ar: "⬆️ كلام فوق", en: "⬆️ Top" },
                        ] as const
                      ).map((cp) => (
                        <button
                          key={cp.id}
                          type="button"
                          onClick={() => setCaptionPos(cp.id)}
                          className={`py-1 rounded-lg text-[10px] font-bold border ${
                            captionPos === cp.id ? "border-cyan-400 bg-cyan-500/20 text-cyan-200" : "border-white/10 bg-black/40 text-white/55"
                          }`}
                        >
                          {isEn ? cp.en : cp.ar}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Viral Thumbnail Export + AI Creative Director */}
                  <div className="pt-1.5 border-t border-white/10 grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => exportViralThumbnail(false)}
                      className="py-2 rounded-xl bg-amber-400/20 border border-amber-400/40 text-amber-200 font-extrabold text-[10.5px]"
                    >
                      {isEn ? "🖼️ Cover 9:16 (Reels)" : "🖼️ غلاف فيرال 9:16"}
                    </button>
                    <button
                      type="button"
                      onClick={() => exportViralThumbnail(true)}
                      className="py-2 rounded-xl bg-rose-500/20 border border-rose-400/40 text-rose-200 font-extrabold text-[10.5px]"
                    >
                      {isEn ? "🖼️ Cover 16:9 (YT)" : "🖼️ غلاف يوتيوب 16:9"}
                    </button>
                  </div>

                  <div className="pt-1.5 border-t border-white/10 space-y-1.5">
                    <p className="text-[11px] font-extrabold text-purple-200">
                      {isEn ? "🤖 Ask AI Creative Director" : "🤖 اسأل المخرج الإبداعي الذكي عن حملتك"}
                    </p>
                    <div className="flex gap-1.5">
                      <input
                        value={directorQ}
                        onChange={(e) => setDirectorQ(e.target.value)}
                        placeholder={isEn ? "e.g. Best daily budget? Or 5 pinned comments..." : "مثال: أصرف كام يومياً؟ أو اكتب 5 تعليقات مثبتة تبيع..."}
                        className="flex-1 rounded-xl bg-black/50 border border-white/15 px-2.5 py-1.5 text-[11px] outline-none focus:border-purple-400"
                      />
                      <button
                        type="button"
                        onClick={() => askCreativeDirector()}
                        disabled={directorLoading}
                        className="px-3 py-1.5 rounded-xl bg-purple-600 text-white font-extrabold text-[11px] shrink-0 disabled:opacity-50"
                      >
                        {directorLoading ? "..." : isEn ? "Ask" : "اسأل"}
                      </button>
                    </div>
                    {directorAns && (
                      <div className="text-[11px] leading-relaxed bg-black/55 p-2.5 rounded-xl border border-purple-400/30 text-white/90 whitespace-pre-wrap">
                        {directorAns}
                      </div>
                    )}
                  </div>
                </div>

                {/* V23 APEX: VIDEO ASPECT RATIO (9:16 / 1:1 / 16:9) + @HANDLE WATERMARK */}
                <div className="space-y-2 rounded-2xl bg-black/40 p-3 border border-white/10">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-extrabold text-white/85">
                      {isEn ? "📐 Video Aspect Ratio" : "📐 مقاس الفيديو (تيك توك / فيد / يوتيوب)"}
                    </span>
                    <div className="flex gap-1">
                      {(["9:16", "1:1", "16:9"] as const).map((ar) => (
                        <button
                          key={ar}
                          type="button"
                          onClick={() => setVideoAspect(ar)}
                          className={`px-2 py-1 rounded-lg text-[10px] font-extrabold border transition ${
                            videoAspect === ar
                              ? "border-purple-400 bg-purple-600/40 text-white"
                              : "border-white/10 bg-white/5 text-white/60"
                          }`}
                        >
                          {ar}
                        </button>
                      ))}
                    </div>
                  </div>
                  <input
                    value={watermarkHandle}
                    onChange={(e) => setWatermarkHandle(e.target.value)}
                    placeholder={isEn ? "Optional watermark (e.g. @wamdastudio)" : "علامة مائية اختيارية لحسابك (مثال: @wamda.pro)"}
                    dir="ltr"
                    className="w-full rounded-xl bg-black/50 border border-white/10 px-3 py-1.5 text-[11px] text-white/90 outline-none focus:border-purple-400"
                  />
                </div>

                {/* V23 APEX: DUAL-SPEAKER VIRAL PODCAST AD STUDIO + RETENTION HEATMAP */}
                <div className="space-y-2.5 rounded-2xl bg-gradient-to-br from-violet-950/50 to-fuchsia-950/30 p-3 border border-violet-400/25">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-extrabold text-violet-200">
                      {isEn ? "🎙️ Dual-Speaker Podcast Ad (2 Real Voices)" : "🎙️ إعلان حوار مذيعين (أقوى ترند فيرال)"}
                    </span>
                    <button
                      type="button"
                      onClick={generateDialogueAd}
                      disabled={dialogueLoading}
                      className="px-2.5 py-1 rounded-xl bg-violet-500 text-white text-[10px] font-extrabold disabled:opacity-50"
                    >
                      {dialogueLoading
                        ? isEn ? "Writing..." : "جاري الكتابة..."
                        : isEn ? "✨ Generate Dialogue" : "✨ اكتب حوار مذيعين"}
                    </button>
                  </div>
                  {dialogueLines.length > 0 && (
                    <div className="space-y-1.5">
                      {dialogueLines.map((dl, di) => (
                        <div
                          key={di}
                          className="text-[11px] bg-black/45 px-2.5 py-1.5 rounded-xl border border-white/10 flex gap-2 items-start"
                        >
                          <span className={di % 2 === 0 ? "text-amber-300 font-black shrink-0" : "text-cyan-300 font-black shrink-0"}>
                            {di % 2 === 0 ? (isEn ? "Host A:" : "مذيع 1:") : (isEn ? "Host B:" : "مذيع 2:")}
                          </span>
                          <span className="text-white/90">{dl.text}</span>
                        </div>
                      ))}
                      <button
                        type="button"
                        onClick={recordDualSpeakerAudio}
                        disabled={dialogueAudioLoading}
                        className="w-full py-2 rounded-xl bg-gradient-to-r from-amber-400 to-orange-400 text-black font-black text-[11px] disabled:opacity-50"
                      >
                        {dialogueAudioLoading
                          ? isEn ? "🎙️ Recording 2 Voices..." : "⏳ جاري تسجيل ودمج الصوتين..."
                          : isEn ? "🎙️ Record Both Voices for Video" : "🎙️ سجّل الحوار بصوتين حقيقيين للفيديو"}
                      </button>
                    </div>
                  )}

                  <div className="pt-2 border-t border-white/10 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-extrabold text-amber-200">
                        {isEn ? "⚡ Viral Retention Heatmap" : "⚡ فحص قوة الفيرال والثواني الحاسمة"}
                      </span>
                      <button
                        type="button"
                        onClick={runRetentionAudit}
                        disabled={retentionLoading}
                        className="px-2.5 py-1 rounded-xl bg-amber-400/20 border border-amber-400/40 text-amber-200 text-[10px] font-extrabold disabled:opacity-50"
                      >
                        {retentionLoading
                          ? isEn ? "Auditing..." : "جاري الفحص..."
                          : isEn ? "🔍 Audit Script" : "🔍 افحص السكريبت"}
                      </button>
                    </div>
                    {retentionAudit && (
                      <div className="space-y-2 bg-black/45 p-2.5 rounded-xl border border-white/10">
                        <div className="grid grid-cols-3 gap-1.5 text-center">
                          <div className="bg-white/5 rounded-lg p-1.5">
                            <p className="text-[9px] text-white/60">0-3s Hook</p>
                            <p className="text-xs font-black text-emerald-300">{retentionAudit.hookScore}%</p>
                          </div>
                          <div className="bg-white/5 rounded-lg p-1.5">
                            <p className="text-[9px] text-white/60">3-8s Hold</p>
                            <p className="text-xs font-black text-cyan-300">{retentionAudit.holdScore}%</p>
                          </div>
                          <div className="bg-white/5 rounded-lg p-1.5">
                            <p className="text-[9px] text-white/60">8-15s CTA</p>
                            <p className="text-xs font-black text-amber-300">{retentionAudit.ctaScore}%</p>
                          </div>
                        </div>
                        <p className="text-[10.5px] text-white/80">{retentionAudit.verdict}</p>
                        {retentionAudit.boostedScript && (
                          <button
                            type="button"
                            onClick={() => {
                              setVoiceScript(retentionAudit.boostedScript);
                              setVoiceAudioUrl("");
                              voiceBytesRef.current = null;
                            }}
                            className="w-full py-1.5 rounded-lg bg-emerald-500/25 border border-emerald-400/40 text-emerald-200 font-extrabold text-[10.5px]"
                          >
                            {isEn ? "⚡ Apply 99% Viral Boosted Script" : "⚡ طبّق النسخة الفيرال 99% للمذيع والفيديو"}
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                </div>
                )}

                {/* V22 PRO EDITOR PRESET & DISTINCTIVE SOUND DESIGN PACKS (ZERO MUSIC) */}
                <div className="space-y-2 pt-1">
                  <p className="text-[11px] font-extrabold text-purple-200">
                    {isEn ? "🎬 Pro Editor Montage Style" : "🎬 ستايل المونتاج الاحترافي (أفضل الممنتجين)"}
                  </p>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(
                      [
                        { id: "capcut", ar: "🔥 فيرال CapCut", en: "🔥 Viral Pro" },
                        { id: "apple", ar: "🍏 إعلان Apple", en: "🍏 Apple Ad" },
                        { id: "cinema", ar: "🎬 سينما فخمة", en: "🎬 Cinema" },
                      ] as const
                    ).map((ep) => (
                      <button
                        key={ep.id}
                        type="button"
                        onClick={() => setEditorPreset(ep.id)}
                        className={`py-2 px-1.5 rounded-xl text-[10.5px] font-extrabold border transition ${
                          editorPreset === ep.id
                            ? "border-fuchsia-400 bg-gradient-to-r from-purple-600/40 to-fuchsia-600/35 text-white shadow"
                            : "border-white/10 bg-black/40 text-white/60"
                        }`}
                      >
                        {isEn ? ep.en : ep.ar}
                      </button>
                    ))}
                  </div>

                  <p className="text-[11px] font-extrabold text-cyan-200 pt-1">
                    {isEn ? "🔊 Distinctive SFX Sound Pack (Zero Music)" : "🔊 باقة المؤثرات الصوتية المميزة (بدون موسيقى)"}
                  </p>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(
                      [
                        { id: "hollywood", ar: "🎬 هوليوود 3D", en: "🎬 Hollywood" },
                        { id: "viral", ar: "⚡ فيرال سريع", en: "⚡ Viral Snap" },
                        { id: "apple", ar: "💎 أبل ناعم", en: "💎 Apple Clean" },
                      ] as const
                    ).map((sp) => (
                      <button
                        key={sp.id}
                        type="button"
                        onClick={() => setSfxPack(sp.id)}
                        className={`py-2 px-1.5 rounded-xl text-[10.5px] font-extrabold border transition ${
                          sfxPack === sp.id
                            ? "border-cyan-400 bg-cyan-500/25 text-cyan-100 shadow"
                            : "border-white/10 bg-black/40 text-white/60"
                        }`}
                      >
                        {isEn ? sp.en : sp.ar}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  onClick={generateCinemaVideo}
                  disabled={rendering}
                  className="pro-sheen w-full py-3.5 rounded-2xl bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-400 text-black font-black text-sm shadow-lg shadow-emerald-500/25 disabled:opacity-50 active:scale-[0.99] transition"
                >
                  {rendering
                    ? `${renderStatus} (${renderProgress}%)`
                    : isEn ? "🎥 Render Pro MP4 Video (No Music)" : "🎥 اصنع الفيديو الآن (بدون موسيقى)"}
                </button>

                {videoUrl && (
                  <div className="space-y-2 pt-2">
                    <video
                      src={videoUrl}
                      controls
                      playsInline
                      className="w-full rounded-2xl border border-white/15 bg-black max-h-[520px]"
                    />
                    <a
                      href={videoUrl}
                      download={`wamda-ad-${Date.now()}.${videoExt}`}
                      className="block w-full text-center py-2.5 rounded-xl bg-purple-600 font-bold text-xs"
                    >
                      {isEn ? `⬇️ Download ${videoExt.toUpperCase()} Video` : `⬇️ تحميل الفيديو (${videoExt.toUpperCase()}) على موبايلك`}
                    </a>
                  </div>
                )}
              </div>
              </div>
              </StudioErrorBoundary>
              )}
            </div>
          )}
        </section>
      )}

      {/* WAMDA v108 SMART 10-SECOND ONBOARDING LAUNCHER */}
      {/* WAMDA v109 SMART SPOTLIGHT COMMAND PALETTE */}
      {showSpotlightV109 && (
        <div
          className="fixed inset-0 z-[95] wamda-spotlight-backdrop flex items-start justify-center pt-16 p-4"
          onClick={() => setShowSpotlightV109(false)}
        >
          <div
            className="w-full max-w-md wamda-hero-luxury rounded-3xl p-4 space-y-3 wamda-sheet-enter"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2">
              <span className="text-amber-300 text-sm">🔍</span>
              <input
                type="text"
                autoFocus
                value={spotlightQueryV109}
                onChange={(e) => setSpotlightQueryV109(e.target.value)}
                placeholder={
                  isEn
                    ? "Jump to any studio (montage, quran, whiteboard, docs)..."
                    : "ابحث عن أي استوديو (مونتاج، قرآن، سبورة، إعلان، بوربوينت)..."
                }
                className="flex-1 bg-transparent text-xs font-bold text-white placeholder:text-white/45 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowSpotlightV109(false)}
                className="w-7 h-7 rounded-full bg-white/10 text-white/75 text-xs flex items-center justify-center"
              >
                ✕
              </button>
            </div>
            <div className="space-y-1.5 max-h-72 overflow-y-auto">
              {[
                {
                  id: "montage" as const,
                  icon: "🎬",
                  ar: "استوديو المونتاج السينمائي PRO",
                  en: "Cinema Montage Studio PRO",
                  kw: "مونتاج فيديو ريلز قص صمت كابشن montage video reel",
                  action: () => {
                    setPhotoStudioTab("montage");
                    setTab("photoshoot");
                  },
                },
                {
                  id: "quran" as const,
                  icon: "🕌",
                  ar: "استوديو القرآن الكريم 8.0",
                  en: "Quran Cinema Studio 8.0",
                  kw: "قرآن آية تلاوة دعوي quran verse",
                  action: () => {
                    setPhotoStudioTab("quran");
                    setTab("photoshoot");
                  },
                },
                {
                  id: "whiteboard" as const,
                  icon: "✍️",
                  ar: "أنيميشن السبورة البيضاء",
                  en: "Whiteboard Animation Studio",
                  kw: "سبورة رسم شرح تعليمي whiteboard draw",
                  action: () => {
                    setPhotoStudioTab("whiteboard");
                    setTab("photoshoot");
                  },
                },
                {
                  id: "productad" as const,
                  icon: "🛍️",
                  ar: "ريلز إعلان المنتجات",
                  en: "Product Ad Reel Studio",
                  kw: "منتج إعلان عطر متجر تسويق product ad",
                  action: () => {
                    setPhotoStudioTab("productad");
                    setTab("photoshoot");
                  },
                },
                {
                  id: "screennarrator" as const,
                  icon: "📱",
                  ar: "الراوي الذكي لتسجيل الشاشة",
                  en: "Screen Narrator Studio",
                  kw: "شاشة شرح تطبيق راوي screen narrator",
                  action: () => {
                    setPhotoStudioTab("screennarrator");
                    setTab("photoshoot");
                  },
                },
                {
                  id: "docssuite" as const,
                  icon: "📊",
                  ar: "بوربوينت ومستندات وامتحانات",
                  en: "Docs, Slides & Exam Studio",
                  kw: "بوربوينت ملف شرائح امتحان pdf pptx docs slides",
                  action: () => {
                    setPhotoStudioTab("docssuite");
                    setTab("photoshoot");
                  },
                },
                {
                  id: "videocover" as const,
                  icon: "🖼️",
                  ar: "أغلفة يوتيوب والريلز",
                  en: "Video Cover & Title Studio",
                  kw: "غلاف صورة مصغرة يوتيوب thumbnail cover",
                  action: () => {
                    setPhotoStudioTab("videocover");
                    setTab("photoshoot");
                  },
                },
              ]
                .filter((item) => {
                  const q = spotlightQueryV109.trim().toLowerCase();
                  if (!q) return true;
                  return (
                    item.ar.toLowerCase().includes(q) ||
                    item.en.toLowerCase().includes(q) ||
                    item.kw.toLowerCase().includes(q)
                  );
                })
                .map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      triggerHaptic("tap");
                      item.action();
                      setShowSpotlightV109(false);
                      setSpotlightQueryV109("");
                    }}
                    className="w-full flex items-center justify-between gap-2.5 p-2.5 rounded-2xl bg-white/[0.04] hover:bg-amber-400/15 border border-white/10 hover:border-amber-400/40 text-right transition"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="text-lg shrink-0">{item.icon}</span>
                      <span className="text-xs font-black text-white truncate">
                        {isEn ? item.en : item.ar}
                      </span>
                    </div>
                    <span className="text-[10px] font-bold text-amber-300 shrink-0">
                      {isEn ? "Open →" : "افتح ←"}
                    </span>
                  </button>
                ))}
            </div>
          </div>
        </div>
      )}

      {showOnboardingV107 && (
        <div className="fixed inset-0 z-50 wamda-onboard-backdrop flex items-center justify-center p-4">
          <div className="w-full max-w-md wamda-hero-luxury rounded-3xl p-5 space-y-4 wamda-sheet-enter">
            <div className="text-center space-y-1.5">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-[10.5px] font-black text-emerald-300">
                <span>✨ {isEn ? "Welcome to Wamda Studio v114 MASTER NLE" : "أهلاً بك في ومضة ستوديو v114 MASTER NLE"}</span>
              </span>
              <h2 className="text-xl font-black wamda-gold-text">
                {isEn ? "What do you want to create right now?" : "عايز تصنع إيه دلوقتي؟"}
              </h2>
              <p className="text-xs text-white/65">
                {isEn
                  ? "Pick your goal — jump straight into the studio in 1 tap (Zero Music • 1080p MP4)"
                  : "اختار هدفك وهندخّلك مباشرة على الاستوديو المناسب في ثانية (بدون موسيقى • MP4 قياسي)"}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {[
                {
                  id: "montage" as const,
                  emoji: "🎬",
                  ar: "مونتاج فيديو ريلز",
                  en: "Cinema Montage",
                  subAr: "قص صمت + كابشن + قبل/بعد",
                  subEn: "Auto-Cut + Captions + B/A",
                  featured: true,
                },
                {
                  id: "quran" as const,
                  emoji: "🕌",
                  ar: "ريلز قرآن كريم",
                  en: "Quran Cinema 8.0",
                  subAr: "كارايوكي ذهبي وتلاوات",
                  subEn: "Gold word-glow reels",
                  featured: false,
                },
                {
                  id: "whiteboard" as const,
                  emoji: "✍️",
                  ar: "فيديو سبورة بيضاء",
                  en: "Whiteboard Video",
                  subAr: "رسم حي باليد + صوت بشري",
                  subEn: "Hand-drawn explainer",
                  featured: false,
                },
                {
                  id: "productad" as const,
                  emoji: "🔥",
                  ar: "إعلان لمنتجي",
                  en: "Product Ad Reel",
                  subAr: "من صورة منتج لإعلان فيرال",
                  subEn: "Photo to viral ad reel",
                  featured: false,
                },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => finishOnboardingV107(opt.id)}
                  className={`p-3.5 rounded-2xl text-right flex flex-col gap-1 transition active:scale-95 ${
                    opt.featured ? "wamda-portal-featured" : "wamda-portal-card"
                  }`}
                >
                  <span className="text-2xl">{opt.emoji}</span>
                  <span className="text-xs font-black text-white">{isEn ? opt.en : opt.ar}</span>
                  <span className="text-[10px] text-white/60 leading-snug">
                    {isEn ? opt.subEn : opt.subAr}
                  </span>
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => finishOnboardingV107()}
              className="w-full py-2.5 rounded-2xl bg-white/[0.06] hover:bg-white/[0.1] border border-white/10 text-xs font-black text-white/75 transition"
            >
              {isEn ? "Skip to Full Studio →" : "تخطي ودخول الاستوديو الكامل ←"}
            </button>
          </div>
        </div>
      )}

      {/* WAMDA 3.0 FLOATING NATIVE GLASS DOCK */}
      <nav className="fixed bottom-2 inset-x-2.5 z-30 pointer-events-none pb-[env(safe-area-inset-bottom)]">
        <div className="max-w-xl mx-auto wamda-dock-3 rounded-3xl p-1.5 grid grid-cols-5 gap-1 pointer-events-auto">
          {[
            { id: "studio", Icon: IconSparkles, label: isEn ? "Studio" : "الاستوديو" },
            { id: "photoshoot", Icon: IconLayers, label: isEn ? "Pro Lab" : "أدوات PRO" },
            { id: "cracker", Icon: IconRadar, label: isEn ? "Spy" : "المنافسين" },
            { id: "vault", Icon: IconFolderVault, label: isEn ? `Vault (${vault.length})` : `حملاتي (${vault.length})` },
            { id: "pricing", Icon: IconCrown, label: isEn ? "Plans" : "الباقات" },
          ].map((item) => {
            const active = tab === item.id;
            const IconComp = item.Icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  triggerHaptic("tap");
                  setTab(item.id as TabKey);
                }}
                className={`relative py-2 px-1 rounded-2xl flex flex-col items-center justify-center gap-1 wamda-press ${
                  active
                    ? "bg-gradient-to-b from-amber-400/18 to-amber-500/5 text-amber-300 border border-amber-400/35 shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]"
                    : "text-white/50 hover:text-white/85 border border-transparent"
                }`}
              >
                {active && (
                  <span className="absolute top-0.5 w-6 h-[2.5px] rounded-full bg-amber-300 shadow-[0_0_10px_rgba(251,191,36,0.9)]" />
                )}
                <IconComp className="w-[18px] h-[18px]" />
                <span className="text-[10px] font-bold truncate max-w-full leading-none">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      <WamdaToastBanner30 message={uiToast} />
      <WamdaCommandPalette30
        open={cmdOpen}
        isEn={isEn}
        onClose={() => setCmdOpen(false)}
        onNavigate={(targetTab, targetSub, label) => {
          setTab(targetTab as TabKey);
          if (targetSub) {
            setPhotoStudioTab(targetSub);
          }
          if (label) {
            flashUiToast(isEn ? `Opened ${label}` : `تم فتح ${label}`);
          }
          if (typeof window !== "undefined") {
            window.scrollTo({ top: 0, behavior: "smooth" });
          }
        }}
      />
      <WamdaThemePickerSheet30
        open={themeSheetOpen}
        isEn={isEn}
        currentTheme={studioTheme}
        onSelectTheme={applyStudioTheme}
        onClose={() => setThemeSheetOpen(false)}
      />
      <WamdaCloudVaultSheet30
        open={cloudSheetOpen}
        isEn={isEn}
        onClose={() => setCloudSheetOpen(false)}
        onToast={(msg) => flashUiToast(msg)}
      />
    </main>
  );
}
