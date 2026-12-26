"use client";
import { replaceTrackedBlobUrl } from "../lib/safeBlobUrl";
import React, { useEffect, useRef, useState } from "react";
import {
  CAPTION_LOOKS_V88,
  CINEMA_STYLES_V88,
  CaptionLookV88,
  CinemaSceneV88,
  CinemaStyleV88,
  SAMPLE_WAMDA_SCRIPT_V88,
  SFX_LEVELS_V88,
  SceneSfxKindV88,
  SfxLevelV88,
  renderCinemaFrameV88,
  scheduleCinemaSfxV88,
  splitScriptIntoCinemaScenesV88,
} from "../lib/cinemaAnimEngineV88";
import { exportStandardMp4WithWebCodecs } from "../lib/standardMp4Encoder";
import { remuxFragmentedMp4ToStandard } from "../lib/fmp4ToStandardMp4";
import { consumePendingStudioScript } from "../lib/brandBrain";

type Props = {
  isEn: boolean;
  adLang?: string;
  onSwitchClassic?: () => void;
};

const VOICE_OPTIONS_V88 = [
  { id: "Charon", icon: "🎙️", ar: "رجالي سينمائي عميق (وثائقي)", en: "Deep Cinema Male" },
  { id: "Fenrir", icon: "⚡", ar: "رجالي حماسي قوي (ريلز)", en: "Energetic Reels Male" },
  { id: "Puck", icon: "🚀", ar: "شبابي سريع وحيوي", en: "Dynamic Youth" },
  { id: "Aoede", icon: "✨", ar: "نسائي دافئ وسلس", en: "Warm Female" },
  { id: "Kore", icon: "🎯", ar: "نسائي واضح واحترافي", en: "Crisp Pro Female" },
];

const SFX_LABELS_V88: Record<SceneSfxKindV88, string> = {
  impact_boom: "💥 ضربة درامية",
  whoosh_cinema: "💨 انتقال هوائي",
  pop_crisp: "✨ نقرة جذابة",
  shutter_snap: "📸 فلاش سينمائي",
};

const SFX_CYCLE: SceneSfxKindV88[] = [
  "impact_boom",
  "whoosh_cinema",
  "pop_crisp",
  "shutter_snap",
];

function formatClock(sec: number): string {
  const s = Math.max(0, Math.round(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${r < 10 ? "0" : ""}${r}`;
}

export default function CinemaAnimStudioV88({ isEn, onSwitchClassic }: Props) {
  const [scriptText, setScriptText] = useState<string>(SAMPLE_WAMDA_SCRIPT_V88);
  const [style, setStyle] = useState<CinemaStyleV88>("pixar3d");
  const [ratio, setRatio] = useState<"9:16" | "16:9">("9:16");
  const [voiceId, setVoiceId] = useState<string>("Charon");
  const [captionLook, setCaptionLook] = useState<CaptionLookV88>("capcut_gold");
  const [showCaptions, setShowCaptions] = useState<boolean>(true);
  const [sfxLevel, setSfxLevel] = useState<SfxLevelV88>("strong");
  const [channelHandle, setChannelHandle] = useState<string>("@WamdaWai");

  const [scenes, setScenes] = useState<CinemaSceneV88[]>([]);
  const [building, setBuilding] = useState<boolean>(false);
  const [buildProgress, setBuildProgress] = useState<number>(0);
  const [buildStatus, setBuildStatus] = useState<string>("");

  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [activeSceneIdx, setActiveSceneIdx] = useState<number>(0);
  const [playClockSec, setPlayClockSec] = useState<number>(0);

  const [exporting, setExporting] = useState<boolean>(false);
  const [exportProgress, setExportProgress] = useState<number>(0);
  const [exportMsg, setExportMsg] = useState<string>("");
  const [exportedUrl, setExportedUrl] = useState<string>("");

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imgCacheRef = useRef<Record<string, HTMLImageElement>>({});
  const audioBuffersRef = useRef<Record<string, AudioBuffer>>({});
  const playAudioCtxRef = useRef<AudioContext | null>(null);
  const playStartWallRef = useRef<number>(0);
  const playOffsetRef = useRef<number>(0);
  const abortBuildRef = useRef<boolean>(false);
  const abortExportRef = useRef<boolean>(false);

  // Pick up any script forwarded from QuickStartHub
  useEffect(() => {
    try {
      const pending = consumePendingStudioScript("motion");
      if (pending && pending.script && pending.script.trim().length > 10) {
        setScriptText(pending.script.trim());
        if (pending.channelHandle) setChannelHandle(pending.channelHandle);
      }
    } catch {
      // ignore
    }
  }, []);

  // Preload scene images into HTMLImageElement cache
  useEffect(() => {
    for (let i = 0; i < scenes.length; i++) {
      const url = scenes[i].imageDataUrl;
      if (url && !imgCacheRef.current[url]) {
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.src = url;
        imgCacheRef.current[url] = img;
      }
    }
  }, [scenes]);

  const stopLivePlayback = () => {
    setIsPlaying(false);
    if (playAudioCtxRef.current) {
      try {
        playAudioCtxRef.current.close();
      } catch {
        // ignore
      }
      playAudioCtxRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      stopLivePlayback();
    };
  }, []);

  // Total duration calculation
  const getTotalDur = (list: CinemaSceneV88[]) => {
    let sum = 0;
    for (let i = 0; i < list.length; i++) {
      sum += Math.max(1.8, list[i].durationSec || 3.5);
    }
    return Math.max(1, sum);
  };

  // Live 60fps Synced Preview Loop
  useEffect(() => {
    let rafId = 0;
    const renderLoop = () => {
      const cv = canvasRef.current;
      if (cv && scenes.length > 0) {
        const W = ratio === "9:16" ? 720 : 1280;
        const H = ratio === "9:16" ? 1280 : 720;
        if (cv.width !== W || cv.height !== H) {
          cv.width = W;
          cv.height = H;
        }
        const ctx = cv.getContext("2d");
        if (ctx) {
          const tot = getTotalDur(scenes);
          let t = playOffsetRef.current;
          if (isPlaying) {
            const elapsed = (performance.now() - playStartWallRef.current) / 1000;
            t = playOffsetRef.current + elapsed;
            if (t >= tot) {
              stopLivePlayback();
              playOffsetRef.current = 0;
              t = 0;
              setPlayClockSec(0);
            } else {
              setPlayClockSec(t);
            }
          }
          const info = renderCinemaFrameV88(
            ctx,
            W,
            H,
            scenes,
            imgCacheRef.current,
            t,
            style,
            captionLook,
            showCaptions,
            channelHandle
          );
          setActiveSceneIdx(info.sceneIdx);
        }
      }
      rafId = requestAnimationFrame(renderLoop);
    };
    rafId = requestAnimationFrame(renderLoop);
    return () => cancelAnimationFrame(rafId);
  }, [scenes, isPlaying, ratio, style, captionLook, showCaptions, channelHandle]);

  // Start Synced Playback (Real Voice + Clear Cinema SFX + 60fps Visuals Locked to Audio Clock!)
  const startSyncedPlayback = (fromSec = 0) => {
    if (scenes.length === 0) return;
    stopLivePlayback();

    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      playAudioCtxRef.current = ctx;

      const masterGain = ctx.createGain();
      masterGain.gain.value = 1.0;
      masterGain.connect(ctx.destination);

      const startAt = ctx.currentTime + 0.06;
      let cursor = 0;
      for (let i = 0; i < scenes.length; i++) {
        const sc = scenes[i];
        const dur = Math.max(1.8, sc.durationSec || 3.5);
        const sceneEnd = cursor + dur;

        if (sceneEnd > fromSec) {
          const offsetInScene = Math.max(0, fromSec - cursor);
          const scheduleWhen = startAt + Math.max(0, cursor - fromSec);

          // Schedule clear cinema SFX right on the scene cut!
          if (offsetInScene < 0.08 && sfxLevel !== "off") {
            scheduleCinemaSfxV88(ctx, masterGain, scheduleWhen, sc.sfx, sfxLevel);
          }

          // Schedule real decoded Arabic voice clip in exact sync
          const buf = audioBuffersRef.current[sc.id];
          if (buf && offsetInScene < buf.duration) {
            const src = ctx.createBufferSource();
            src.buffer = buf;
            src.connect(masterGain);
            src.start(scheduleWhen, offsetInScene);
          }
        }
        cursor = sceneEnd;
      }
    } catch {
      // Fallback visual-only preview if audio context blocked
    }

    playOffsetRef.current = fromSec;
    playStartWallRef.current = performance.now();
    setPlayClockSec(fromSec);
    setIsPlaying(true);
  };

  // Test SFX Sound immediately so user hears the crisp cinema punch
  const testSfxPreview = () => {
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      scheduleCinemaSfxV88(ctx, ctx.destination, ctx.currentTime + 0.02, "impact_boom", sfxLevel === "off" ? "strong" : sfxLevel);
      scheduleCinemaSfxV88(ctx, ctx.destination, ctx.currentTime + 0.55, "whoosh_cinema", sfxLevel === "off" ? "strong" : sfxLevel);
      setTimeout(() => ctx.close().catch(() => {}), 1400);
    } catch {
      // ignore
    }
  };

  // Fetch AI Artwork for one scene
  const fetchSceneArt = async (sc: CinemaSceneV88, artMode: CinemaStyleV88, targetRatio: "9:16" | "16:9"): Promise<{ dataUrl: string; engine: string }> => {
    const res = await fetch("/api/scene-art", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: sc.text.slice(0, 70),
        narration: sc.text,
        mode: artMode,
        ratio: targetRatio,
      }),
    });
    if (!res.ok) throw new Error("Art generation failed");
    const data = await res.json();
    return {
      dataUrl: String(data.dataUrl || ""),
      engine: String(data.engine || "ai"),
    };
  };

  // Fetch Real Voiceover for one scene & measure exact AudioBuffer duration
  const fetchSceneVoice = async (
    sc: CinemaSceneV88,
    voice: string,
    decodeCtx: AudioContext
  ): Promise<{ audioUrl: string; buffer: AudioBuffer | null; durationSec: number }> => {
    try {
      const res = await fetch("/api/voiceover", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: sc.text,
          voice,
          style: isEn ? "cinematic engaging storyteller" : "مذيع قصصي وموشن جرافيك حماسي وواضح جداً",
        }),
      });
      if (!res.ok) throw new Error("Voice API error");
      const arr = await res.arrayBuffer();
      if (arr.byteLength < 500) throw new Error("Empty audio");
      const decoded = await decodeCtx.decodeAudioData(arr.slice(0));
      const blob = new Blob([arr], { type: "audio/wav" });
      const audioUrl = URL.createObjectURL(blob);
      return {
        audioUrl,
        buffer: decoded,
        durationSec: Number(Math.max(2.0, decoded.duration + 0.16).toFixed(2)),
      };
    } catch {
      return {
        audioUrl: "",
        buffer: null,
        durationSec: sc.durationSec,
      };
    }
  };

  // ============================================================================
  // 1-TAP FULL AI VIDEO BUILDER (Split -> AI 3D Art -> Synced Voice -> Ready!)
  // ============================================================================
  const buildFullCinemaVideo = async () => {
    const trimmed = scriptText.trim();
    if (!trimmed) return;
    stopLivePlayback();
    setExportedUrl("");
    setExportMsg("");
    abortBuildRef.current = false;

    const initial = splitScriptIntoCinemaScenesV88(trimmed);
    if (initial.length === 0) return;

    setScenes(initial);
    setBuilding(true);
    setBuildProgress(6);
    setBuildStatus(
      isEn
        ? `Splitting into ${initial.length} high-retention scenes...`
        : `تم تقسيم السكربت إلى ${initial.length} مشاهد سريعة وجذابة... جاري الرسم والصوت المتزامن!`
    );

    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const decodeCtx = new AudioCtx();
    const working: CinemaSceneV88[] = initial.map((x) => ({ ...x }));

    try {
      const totalSteps = working.length * 2;
      let doneSteps = 0;

      for (let i = 0; i < working.length; i++) {
        if (abortBuildRef.current) break;

        // Step A: Generate REAL AI 3D/Anime Artwork for scene i
        working[i] = { ...working[i], status: "art" };
        setScenes([...working]);
        setBuildStatus(
          isEn
            ? `Painting AI Scene ${i + 1} / ${working.length}...`
            : `🎨 جاري رسم مشهد ${i + 1} من ${working.length} بالذكاء الاصطناعي...`
        );

        try {
          const art = await fetchSceneArt(working[i], style, ratio);
          working[i] = {
            ...working[i],
            imageDataUrl: art.dataUrl,
            engineTag: art.engine,
          };
          if (art.dataUrl) {
            const img = new Image();
            img.crossOrigin = "anonymous";
            img.src = art.dataUrl;
            imgCacheRef.current[art.dataUrl] = img;
          }
        } catch {
          // keep graceful fallback
        }
        doneSteps++;
        setBuildProgress(Math.round((doneSteps / totalSteps) * 95));
        setScenes([...working]);

        if (abortBuildRef.current) break;

        // Step B: Generate REAL Arabic Voiceover for scene i & lock exact duration
        working[i] = { ...working[i], status: "voice" };
        setScenes([...working]);
        setBuildStatus(
          isEn
            ? `Generating synced voice for Scene ${i + 1} / ${working.length}...`
            : `🎙️ جاري توليد الصوت المتزامن للمشهد ${i + 1} من ${working.length}...`
        );

        const vo = await fetchSceneVoice(working[i], voiceId, decodeCtx);
        if (vo.buffer) {
          audioBuffersRef.current[working[i].id] = vo.buffer;
        }
        working[i] = {
          ...working[i],
          audioDataUrl: vo.audioUrl,
          durationSec: vo.durationSec,
          status: "ready",
        };
        doneSteps++;
        setBuildProgress(Math.round((doneSteps / totalSteps) * 100));
        setScenes([...working]);
      }

      setBuildStatus(
        isEn
          ? "✅ Video ready! Voice, AI visuals, captions & SFX are 100% synced."
          : "✅ الفيديو جاهز! الرسم بالذكاء الاصطناعي والصوت والكابشن والمؤثرات متزامنة 100% — اضغط تشغيل أو تحميل!"
      );
    } finally {
      decodeCtx.close().catch(() => {});
      setBuilding(false);
    }
  };

  // Regenerate single scene AI artwork in 1 tap
  const regenerateSingleSceneArt = async (idx: number) => {
    const sc = scenes[idx];
    if (!sc || building) return;
    const next = [...scenes];
    next[idx] = { ...sc, status: "art" };
    setScenes(next);
    try {
      const art = await fetchSceneArt(sc, style, ratio);
      const updated = [...scenes];
      updated[idx] = { ...sc, imageDataUrl: art.dataUrl, engineTag: art.engine, status: "ready" };
      if (art.dataUrl) {
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.src = art.dataUrl;
        imgCacheRef.current[art.dataUrl] = img;
      }
      setScenes(updated);
    } catch {
      const updated = [...scenes];
      updated[idx] = { ...sc, status: "ready" };
      setScenes(updated);
    }
  };

  // Upload custom photo for any single scene
  const handleSceneCustomUpload = (idx: number, file: File | null) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || "");
      if (!dataUrl) return;
      const img = new Image();
      img.src = dataUrl;
      imgCacheRef.current[dataUrl] = img;
      setScenes((prev) =>
        prev.map((item, i) => (i === idx ? { ...item, imageDataUrl: dataUrl, engineTag: "custom" } : item))
      );
    };
    reader.readAsDataURL(file);
  };

  // Cycle SFX for a specific scene
  const cycleSceneSfx = (idx: number) => {
    setScenes((prev) =>
      prev.map((item, i) => {
        if (i !== idx) return item;
        const pos = SFX_CYCLE.indexOf(item.sfx);
        const nextSfx = SFX_CYCLE[(pos + 1) % SFX_CYCLE.length];
        return { ...item, sfx: nextSfx };
      })
    );
  };

  // ============================================================================
  // 1-TAP HD MP4 EXPORT (Exact Voice + Loud Cinema SFX + 60fps AI Art • ZERO MUSIC)
  // ============================================================================
  const exportCinemaMp4V88 = async () => {
    if (scenes.length === 0 || exporting) return;
    stopLivePlayback();
    setExporting(true);
    setExportProgress(2);
    setExportedUrl("");
    abortExportRef.current = false;
    setExportMsg(isEn ? "Rendering HD MP4 with synced voice & cinema SFX..." : "🎬 جاري تصدير الفيديو HD MP4 بالصوت والمؤثرات السينمائية المتزامنة...");

    try {
      const W = ratio === "9:16" ? 720 : 1280;
      const H = ratio === "9:16" ? 1280 : 720;
      const outCv = document.createElement("canvas");
      outCv.width = W;
      outCv.height = H;
      const ctx = outCv.getContext("2d");
      if (!ctx) throw new Error("Canvas unavailable");

      const totalDur = getTotalDur(scenes);
      const voiceClips: Array<{ buffer: AudioBuffer; startSec: number }> = [];
      const sfxOffsets: number[] = [];
      const sfxKindsByOffset: SceneSfxKindV88[] = [];

      let cursor = 0;
      for (let i = 0; i < scenes.length; i++) {
        const sc = scenes[i];
        const dur = Math.max(1.8, sc.durationSec || 3.5);
        sfxOffsets.push(cursor);
        sfxKindsByOffset.push(sc.sfx);
        const buf = audioBuffersRef.current[sc.id];
        if (buf) {
          voiceClips.push({ buffer: buf, startSec: cursor });
        }
        cursor += dur;
      }

      const playMappedSfx = (audioCtx: BaseAudioContext, dest: AudioNode, whenSec: number) => {
        // Match closest scene offset to pick its exact SFX kind
        let bestKind: SceneSfxKindV88 = "whoosh_cinema";
        let bestDiff = 9999;
        for (let i = 0; i < sfxOffsets.length; i++) {
          const diff = Math.abs(whenSec - sfxOffsets[i]);
          if (diff < bestDiff) {
            bestDiff = diff;
            bestKind = sfxKindsByOffset[i];
          }
        }
        scheduleCinemaSfxV88(audioCtx, dest, whenSec, bestKind, sfxLevel);
      };

      const fastStd = await exportStandardMp4WithWebCodecs({
        canvas: outCv,
        width: W,
        height: H,
        fps: 25,
        totalDurSec: totalDur,
        renderFrame: (t) =>
          renderCinemaFrameV88(
            ctx,
            W,
            H,
            scenes,
            imgCacheRef.current,
            t,
            style,
            captionLook,
            showCaptions,
            channelHandle
          ),
        voiceClips,
        sfxOffsets,
        sfxEnabled: sfxLevel !== "off",
        playSfx: playMappedSfx,
        onProgress: (p) => setExportProgress(p),
        shouldAbort: () => abortExportRef.current,
      });

      if (fastStd) {
        setExportedUrl(replaceTrackedBlobUrl("cinemaAnim:export", fastStd.blob));
        setExportProgress(100);
        setExportMsg(
          isEn
            ? `✅ HD MP4 Ready (${formatClock(fastStd.durationSec)}) — Zero Music, 100% Synced!`
            : `✅ تم تجهيز فيديو الأنيميشن HD MP4 (${formatClock(fastStd.durationSec)}) — صوت + مؤثرات + رسم متزامن 100% بدون موسيقى!`
        );
        setExporting(false);
        return;
      }

      // Fallback MediaRecorder path
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const audioCtx = new AudioCtx();
      const dest = audioCtx.createMediaStreamDestination();
      const vStream = outCv.captureStream(25);
      const combined = new MediaStream([...vStream.getVideoTracks(), ...dest.stream.getAudioTracks()]);
      const mimes = ["video/mp4;codecs=avc1.42E01E,mp4a.40.2", "video/mp4", "video/webm;codecs=vp9,opus", "video/webm"];
      let chosen = "";
      for (let i = 0; i < mimes.length; i++) {
        if (typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported(mimes[i])) {
          chosen = mimes[i];
          break;
        }
      }
      const chunks: Blob[] = [];
      const rec = new MediaRecorder(combined, { mimeType: chosen || undefined, videoBitsPerSecond: 3800000 });
      rec.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunks.push(e.data);
      };
      const doneP = new Promise<Blob>((resolve) => {
        rec.onstop = () => resolve(new Blob(chunks, { type: chosen || "video/mp4" }));
      });
      rec.start();
      const t0 = audioCtx.currentTime + 0.1;
      for (let i = 0; i < voiceClips.length; i++) {
        const src = audioCtx.createBufferSource();
        src.buffer = voiceClips[i].buffer;
        src.connect(dest);
        src.start(t0 + voiceClips[i].startSec);
      }
      if (sfxLevel !== "off") {
        for (let i = 0; i < sfxOffsets.length; i++) {
          scheduleCinemaSfxV88(audioCtx, dest, t0 + sfxOffsets[i], sfxKindsByOffset[i], sfxLevel);
        }
      }

      const startWall = performance.now();
      await new Promise<void>((resolve) => {
        const step = () => {
          const el = (performance.now() - startWall) / 1000;
          if (el >= totalDur || abortExportRef.current) {
            resolve();
            return;
          }
          renderCinemaFrameV88(ctx, W, H, scenes, imgCacheRef.current, el, style, captionLook, showCaptions, channelHandle);
          setExportProgress(Math.min(98, Math.round((el / totalDur) * 100)));
          requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      });
      rec.stop();
      let blob = await doneP;
      audioCtx.close().catch(() => {});
      if (chosen.indexOf("mp4") !== -1) {
        try {
          blob = await remuxFragmentedMp4ToStandard(blob);
        } catch {
          // keep original blob
        }
      }
      setExportedUrl(replaceTrackedBlobUrl("cinemaAnim:export", blob));
      setExportProgress(100);
      setExportMsg(isEn ? "✅ Video Ready to Download!" : "✅ الفيديو جاهز للتحميل والمشاركة!");
    } catch (err) {
      setExportMsg(
        isEn
          ? `Export error: ${err instanceof Error ? err.message : "try again"}`
          : `حدث خطأ أثناء التصدير، جرّب مرة أخرى.`
      );
    } finally {
      setExporting(false);
    }
  };

  const totalDur = getTotalDur(scenes);

  return (
    <div className="space-y-4">
      {/* Clean Hero Header */}
      <div className="rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950/90 to-slate-950 border border-amber-400/40 p-4 shadow-2xl space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xl">🎬</span>
              <h2 className="text-base sm:text-lg font-black text-white">
                {isEn ? "V88 AI Cinema Animation Studio" : "استوديو الأنيميشن السينمائي AI الجديد كلياً V88"}
              </h2>
              <span className="rounded-full bg-amber-400 text-slate-950 px-2 py-0.5 text-[9px] font-black">
                {isEn ? "NEW FROM SCRATCH" : "جديد من الصفر"}
              </span>
            </div>
            <p className="text-[11px] text-white/70 mt-0.5">
              {isEn
                ? "Real AI 3D Pixar & Anime scenes per sentence • Zero clutter • Exact voice + captions + cinema SFX sync (Zero Music)."
                : "رسوم AI 3D بيكسار وأنمي حقيقية لكل جملة • بدون زحمة • تزامن 100% بين الصوت والكلام والرسم + مؤثرات صوتية سينمائية واضحة (بدون موسيقى)."}
            </p>
          </div>
          {onSwitchClassic && (
            <button
              type="button"
              onClick={onSwitchClassic}
              className="rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 px-3 py-1.5 text-[10px] font-bold text-white/80 transition"
            >
              {isEn ? "Classic Motion Studio" : "الاستوديو الكلاسيكي"}
            </button>
          )}
        </div>
      </div>

      {/* STEP 1: Simple 1-Tap Script & Style Card */}
      <div className="rounded-3xl bg-slate-950/85 border border-white/15 p-4 space-y-3.5 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label className="text-xs font-black text-amber-200">
            {isEn ? "1. Paste your script" : "1️⃣ الصق السكربت هنا (ريلز أو حلقة يوتيوب)"}
          </label>
          <button
            type="button"
            onClick={() => setScriptText(SAMPLE_WAMDA_SCRIPT_V88)}
            className="rounded-xl bg-amber-400/20 border border-amber-400/40 px-2.5 py-1 text-[10px] font-black text-amber-200 hover:bg-amber-400/30 transition"
          >
            ⚡ {isEn ? "Load Wamda Wai Sample" : "جرّب بسكربت ومضة وعي جاهز"}
          </button>
        </div>

        <textarea
          value={scriptText}
          onChange={(e) => setScriptText(e.target.value)}
          rows={4}
          dir="auto"
          placeholder={
            isEn
              ? "Paste your script here... Every sentence becomes a real AI animated 3D/Anime scene synced with voice & SFX!"
              : "الصق السكربت هنا... كل جملة هتتحول لمشهد أنيميشن AI سينمائي حقيقي متزامن مع الصوت والمؤثرات!"
          }
          className="w-full rounded-2xl bg-black/50 border border-white/15 focus:border-amber-400/70 focus:outline-none p-3 text-xs sm:text-sm text-white leading-relaxed"
        />

        {/* 5 Real AI Visual Styles */}
        <div className="space-y-1.5">
          <div className="text-[11px] font-black text-sky-200">
            {isEn ? "2. Choose AI Visual Style" : "2️⃣ اختار ستايل الرسم السينمائي (ذكاء اصطناعي حقيقي)"}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {CINEMA_STYLES_V88.map((st) => {
              const on = style === st.id;
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setStyle(st.id)}
                  className={`rounded-2xl p-2.5 text-right border transition active:scale-95 ${
                    on
                      ? "bg-gradient-to-br from-amber-400/25 to-fuchsia-500/25 border-amber-400 shadow-lg"
                      : "bg-white/[0.04] border-white/12 hover:bg-white/[0.08]"
                  }`}
                >
                  <div className="text-lg">{st.icon}</div>
                  <div className="text-[11px] font-black text-white mt-0.5">{isEn ? st.en : st.ar}</div>
                  <div className="text-[9px] text-white/60 leading-tight mt-0.5">{st.descAr}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Compact Row: Voice + Ratio + Captions + SFX */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          <div className="space-y-1">
            <div className="text-[10px] font-black text-white/75">{isEn ? "Narrator Voice" : "🎙️ صوت المعلّق"}</div>
            <select
              value={voiceId}
              onChange={(e) => setVoiceId(e.target.value)}
              className="w-full rounded-xl bg-slate-900 border border-white/15 px-2.5 py-2 text-[11px] font-bold text-white"
            >
              {VOICE_OPTIONS_V88.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.icon} {isEn ? v.en : v.ar}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <div className="text-[10px] font-black text-white/75">{isEn ? "Caption Look" : "✨ ستايل الكابشن الفايرال"}</div>
            <select
              value={captionLook}
              onChange={(e) => setCaptionLook(e.target.value as CaptionLookV88)}
              className="w-full rounded-xl bg-slate-900 border border-white/15 px-2.5 py-2 text-[11px] font-bold text-white"
            >
              {CAPTION_LOOKS_V88.map((c) => (
                <option key={c.id} value={c.id}>
                  {isEn ? c.en : c.ar}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <div className="text-[10px] font-black text-white/75 flex items-center justify-between">
              <span>{isEn ? "Cinema SFX (Zero Music)" : "💥 قوة المؤثرات الصوتية"}</span>
              <button type="button" onClick={testSfxPreview} className="text-[9px] text-amber-300 underline">
                {isEn ? "Test" : "اسمع الصوت 🔊"}
              </button>
            </div>
            <select
              value={sfxLevel}
              onChange={(e) => setSfxLevel(e.target.value as SfxLevelV88)}
              className="w-full rounded-xl bg-slate-900 border border-white/15 px-2.5 py-2 text-[11px] font-bold text-white"
            >
              {SFX_LEVELS_V88.map((l) => (
                <option key={l.id} value={l.id}>
                  {isEn ? l.en : l.ar}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <div className="text-[10px] font-black text-white/75">{isEn ? "Format & Channel" : "📐 المقاس واسم القناة"}</div>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => setRatio("9:16")}
                className={`flex-1 rounded-xl py-2 text-[10px] font-black border ${
                  ratio === "9:16" ? "bg-amber-400 text-slate-950 border-amber-300" : "bg-slate-900 text-white/75 border-white/15"
                }`}
              >
                📱 9:16
              </button>
              <button
                type="button"
                onClick={() => setRatio("16:9")}
                className={`flex-1 rounded-xl py-2 text-[10px] font-black border ${
                  ratio === "16:9" ? "bg-amber-400 text-slate-950 border-amber-300" : "bg-slate-900 text-white/75 border-white/15"
                }`}
              >
                📺 16:9
              </button>
              <button
                type="button"
                onClick={() => setShowCaptions((v) => !v)}
                className={`px-2.5 rounded-xl py-2 text-[10px] font-black border ${
                  showCaptions ? "bg-emerald-400 text-slate-950 border-emerald-300" : "bg-slate-900 text-white/60 border-white/15"
                }`}
                title="تفعيل/إخفاء الكابشن"
              >
                CC
              </button>
            </div>
          </div>
        </div>

        {/* GIANT 1-TAP GENERATE CTA */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <button
            type="button"
            disabled={building || !scriptText.trim()}
            onClick={buildFullCinemaVideo}
            className="flex-1 rounded-2xl bg-gradient-to-r from-amber-400 via-orange-400 to-fuchsia-500 text-slate-950 font-black text-sm py-3.5 px-5 shadow-xl hover:brightness-110 active:scale-[0.99] disabled:opacity-50 transition"
          >
            {building
              ? isEn
                ? `Generating AI Video... ${buildProgress}%`
                : `⏳ جاري صناعة الفيديو بالكامل... ${buildProgress}%`
              : isEn
              ? "✨ Create Full AI Animated Video (1-Tap Sync)"
              : "✨ اصنع فيديو الأنيميشن الكامل بضغطة واحدة (رسم AI + صوت + مؤثرات)"}
          </button>
          {building && (
            <button
              type="button"
              onClick={() => {
                abortBuildRef.current = true;
              }}
              className="rounded-2xl bg-rose-500/20 border border-rose-400/50 text-rose-200 font-black text-xs px-4 py-3.5"
            >
              {isEn ? "Stop" : "إيقاف"}
            </button>
          )}
        </div>

        {buildStatus && (
          <div className="space-y-1.5">
            <div className="text-[11px] font-bold text-emerald-200">{buildStatus}</div>
            {building && (
              <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-amber-400 to-emerald-400 transition-all duration-300"
                  style={{ width: `${buildProgress}%` }}
                />
              </div>
            )}
          </div>
        )}
      </div>

      {/* STEP 2 & 3: Synced Cinema Preview + Storyboard + 1-Tap HD MP4 Export */}
      {scenes.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          {/* Clean Cinema Canvas Player */}
          <div className="lg:col-span-5 rounded-3xl bg-slate-950/90 border border-amber-400/35 p-3.5 space-y-3 shadow-2xl">
            <div className="flex items-center justify-between text-[11px] font-black text-white/85">
              <span>
                🎥 {isEn ? `Scene ${activeSceneIdx + 1}/${scenes.length}` : `المشهد ${activeSceneIdx + 1} من ${scenes.length}`}
              </span>
              <span className="font-mono text-amber-300">
                {formatClock(playClockSec)} / {formatClock(totalDur)}
              </span>
            </div>

            <div className="flex justify-center bg-black/70 rounded-2xl overflow-hidden border border-white/10">
              <canvas
                ref={canvasRef}
                className={ratio === "9:16" ? "w-full max-w-[300px] aspect-[9/16] object-contain" : "w-full aspect-video object-contain"}
              />
            </div>

            {/* Playback & Export Controls */}
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => (isPlaying ? stopLivePlayback() : startSyncedPlayback(0))}
                className="flex-1 rounded-xl bg-emerald-400 text-slate-950 font-black text-xs py-2.5 shadow hover:bg-emerald-300 transition"
              >
                {isPlaying
                  ? isEn
                    ? "⏸ Pause Preview"
                    : "⏸ إيقاف المعاينة"
                  : isEn
                  ? "▶ Play Synced Preview"
                  : "▶ تشغيل بالصوت والمؤثرات"}
              </button>
              <button
                type="button"
                disabled={exporting || building}
                onClick={exportCinemaMp4V88}
                className="flex-1 rounded-xl bg-gradient-to-r from-amber-400 to-orange-400 text-slate-950 font-black text-xs py-2.5 shadow hover:brightness-110 disabled:opacity-50 transition"
              >
                {exporting
                  ? isEn
                    ? `Exporting ${exportProgress}%`
                    : `جاري التصدير ${exportProgress}%`
                  : isEn
                  ? "📥 Export HD MP4"
                  : "📥 تحميل الفيديو HD MP4"}
              </button>
            </div>

            {exportMsg && <div className="text-[11px] font-bold text-amber-200 text-center">{exportMsg}</div>}

            {exportedUrl && (
              <a
                href={exportedUrl}
                download={`wamda-ai-cinema-${ratio.replace(":", "x")}.mp4`}
                className="block w-full text-center rounded-xl bg-emerald-500 text-slate-950 font-black text-xs py-2.5 shadow-lg hover:bg-emerald-400 transition"
              >
                ⬇️ {isEn ? "Save HD MP4 to Device" : "حفظ الفيديو على جهازك الآن (MP4)"}
              </a>
            )}
          </div>

          {/* Per-Scene Storyboard Control Strip */}
          <div className="lg:col-span-7 rounded-3xl bg-slate-950/85 border border-white/15 p-3.5 space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-black text-white">
                🎞️ {isEn ? "AI Storyboard Scenes (Tap any scene to regenerate or swap SFX)" : "لوحة المشاهد المتزامنة (تقدر تغيّر أي رسمة أو مؤثر بضغطة)"}
              </h3>
              <span className="text-[10px] text-emerald-300 font-bold">
                {scenes.length} {isEn ? "Scenes" : "مشاهد"} • {formatClock(totalDur)}
              </span>
            </div>

            <div className="space-y-2 max-h-[540px] overflow-y-auto pr-1">
              {scenes.map((sc, idx) => {
                const isCur = idx === activeSceneIdx;
                return (
                  <div
                    key={sc.id}
                    className={`rounded-2xl p-2.5 border flex gap-3 items-center transition ${
                      isCur ? "bg-amber-400/15 border-amber-400/70" : "bg-white/[0.03] border-white/10"
                    }`}
                  >
                    {/* Scene AI Thumbnail */}
                    <div className="w-16 h-20 rounded-xl bg-slate-900 border border-white/15 overflow-hidden shrink-0 flex items-center justify-center relative">
                      {sc.imageDataUrl ? (
                        <img src={sc.imageDataUrl} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-xs text-amber-300 font-bold">
                          {sc.status === "art" ? "🎨..." : `#${idx + 1}`}
                        </span>
                      )}
                      <span className="absolute bottom-0.5 right-0.5 rounded bg-black/75 px-1 text-[8px] font-black text-amber-300">
                        {sc.durationSec.toFixed(1)}s
                      </span>
                    </div>

                    {/* Text & Quick Actions */}
                    <div className="flex-1 min-w-0 space-y-1.5">
                      <div className="text-[11px] font-bold text-white leading-snug line-clamp-2">{sc.text}</div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => cycleSceneSfx(idx)}
                          className="rounded-lg bg-fuchsia-500/20 border border-fuchsia-400/40 px-2 py-0.5 text-[9.5px] font-black text-fuchsia-200 hover:bg-fuchsia-500/30"
                        >
                          {SFX_LABELS_V88[sc.sfx]}
                        </button>
                        <button
                          type="button"
                          disabled={sc.status === "art" || building}
                          onClick={() => regenerateSingleSceneArt(idx)}
                          className="rounded-lg bg-sky-500/20 border border-sky-400/40 px-2 py-0.5 text-[9.5px] font-black text-sky-200 hover:bg-sky-500/30 disabled:opacity-50"
                        >
                          {sc.status === "art" ? "⏳ جاري الرسم..." : "🔄 رسمة AI جديدة"}
                        </button>
                        <label className="cursor-pointer rounded-lg bg-white/10 border border-white/15 px-2 py-0.5 text-[9.5px] font-bold text-white/80 hover:bg-white/15">
                          🖼️ صورة من جهازك
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => handleSceneCustomUpload(idx, e.target.files?.[0] || null)}
                          />
                        </label>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
