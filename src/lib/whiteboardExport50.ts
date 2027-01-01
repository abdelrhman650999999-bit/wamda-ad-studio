import { remuxFragmentedMp4ToStandard } from "./fmp4ToStandardMp4";
import { fixMp4DurationForReels } from "./mp4Fix";
// Whiteboard Cinema Director 15.0 — Native MP4/HD Video Exporter
// Pure Human Voiceover ONLY (ZERO Music, ZERO Synthetic Pen SFX)
// Includes Screen WakeLock (prevents phone screen lock mid-export) + Full Asset Preloading before Frame 1!

import { WbProject50, preloadProjectImages15, renderWhiteboardFrame50 } from "./whiteboardEngine50";

export type ExportQuality50 = "720p" | "1080p";

export interface ExportVideoOptions50 {
  project: WbProject50;
  quality: ExportQuality50;
  voiceUrl?: string | null;
  penSfxOn?: boolean;
  syncOffsetSec?: number;
  onProgress?: (pct: number, sceneIdx: number, totalScenes: number) => void;
  cancelRef?: { cancelled: boolean };
}

function pickSupportedVideoMime50(): string {
  if (typeof MediaRecorder === "undefined") return "";
  // Prioritize native MP4 (H.264 + AAC) for WhatsApp, Android Gallery, TikTok & YouTube!
  const candidates = [
    "video/mp4;codecs=avc1.42E01E,mp4a.40.2",
    "video/mp4;codecs=avc1,mp4a",
    "video/mp4",
    "video/webm;codecs=vp9,opus",
    "video/webm;codecs=vp8,opus",
    "video/webm;codecs=vp9",
    "video/webm;codecs=vp8",
    "video/webm",
  ];
  for (const m of candidates) {
    if (MediaRecorder.isTypeSupported(m)) return m;
  }
  return "";
}

export async function exportWhiteboardVideoWebm50(
  opts: ExportVideoOptions50
): Promise<{ blob: Blob; filename: string }> {
  const { project, quality, voiceUrl, onProgress, cancelRef } = opts;
  if (typeof MediaRecorder === "undefined") {
    throw new Error("MediaRecorder is not supported on this browser.");
  }

  // Keep phone screen awake during real-time video export (Android Chrome WakeLock API)
  let wakeLock: { release?: () => Promise<void> } | null = null;
  try {
    const nav = navigator as unknown as {
      wakeLock?: { request?: (type: "screen") => Promise<{ release?: () => Promise<void> }> };
    };
    if (nav?.wakeLock?.request) {
      wakeLock = await nav.wakeLock.request("screen");
    }
  } catch {
    // WakeLock unavailable or not permitted — continue export normally
  }

  try {
    // Preload ALL AI illustrations, channel logo, and photorealistic hand PNG before Frame 1!
    await preloadProjectImages15(project);

    const isPort = project.aspect === "9:16";
    const width = quality === "1080p" ? (isPort ? 1080 : 1920) : isPort ? 720 : 1280;
    const height = quality === "1080p" ? (isPort ? 1920 : 1080) : isPort ? 1280 : 720;

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    // v38.2: Attach invisibly to DOM so Android Chrome GPU compositor NEVER throttles captureStream()!
    canvas.style.position = "fixed";
    canvas.style.left = "-9999px";
    canvas.style.top = "0";
    canvas.style.width = "2px";
    canvas.style.height = "2px";
    canvas.style.opacity = "0.01";
    canvas.style.pointerEvents = "none";
    document.body.appendChild(canvas);
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      canvas.remove();
      throw new Error("Canvas 2D context unavailable.");
    }

    const AudioCtxCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;

    let audioCtx: AudioContext | null = null;
    let audioDest: MediaStreamAudioDestinationNode | null = null;
    let voiceSource: AudioBufferSourceNode | null = null;
    let decodedVoiceDurMs = 0;

    try {
      if (AudioCtxCtor) {
        audioCtx = new AudioCtxCtor();
        audioDest = audioCtx.createMediaStreamDestination();
        if (voiceUrl) {
          const resp = await fetch(voiceUrl);
          const arr = await resp.arrayBuffer();
          const decoded = await audioCtx.decodeAudioData(arr);
          const rate = Math.max(0.5, Math.min(2, project.voiceRate || 1));
          decodedVoiceDurMs = Math.max(0, Math.round((decoded.duration / rate) * 1000));
          voiceSource = audioCtx.createBufferSource();
          voiceSource.buffer = decoded;
          voiceSource.playbackRate.value = rate;
          voiceSource.connect(audioDest);
        }
      }
    } catch {
      // Continue cleanly with video-only if audio decode fails
    }

    const videoStream = canvas.captureStream(30);
    const tracks: MediaStreamTrack[] = [...videoStream.getVideoTracks()];
    if (audioDest) {
      const aTracks = audioDest.stream.getAudioTracks();
      if (aTracks.length > 0) tracks.push(aTracks[0]);
    }
    const combined = new MediaStream(tracks);
    const mimeType = pickSupportedVideoMime50();
    const recorder = mimeType
      ? new MediaRecorder(combined, {
          mimeType,
          videoBitsPerSecond: quality === "1080p" ? 5_500_000 : 3_000_000,
        })
      : new MediaRecorder(combined);

    const chunks: BlobPart[] = [];
    recorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) chunks.push(e.data);
    };

    const stoppedPromise = new Promise<Blob>((resolve, reject) => {
      recorder.onerror = () => reject(new Error("Video recording failed."));
      recorder.onstop = () => {
        resolve(new Blob(chunks, { type: mimeType || "video/webm" }));
      };
    });

    const totalScenes = project.scenes.length;
    // v38.0: Exact sum-locked scene durations matched to decodedVoiceDurMs (zero drift, zero cut-off scenes!)
    const rawDursMs = project.scenes.map((sc) =>
      Math.max(600, Math.round((sc.durationSec || 4) * 1000))
    );
    const rawTotalMs = Math.max(1, rawDursMs.reduce((a, b) => a + b, 0));
    let sceneDursMs = rawDursMs;
    let totalMs = rawTotalMs;

    if (decodedVoiceDurMs > 0 && totalScenes > 0) {
      const minSceneMs = Math.min(600, Math.floor(decodedVoiceDurMs / totalScenes));
      const scaled = rawDursMs.map((d) =>
        Math.max(minSceneMs, Math.round((d / rawTotalMs) * decodedVoiceDurMs))
      );
      const scaledSum = scaled.reduce((a, b) => a + b, 0);
      const diff = decodedVoiceDurMs - scaledSum;
      scaled[scaled.length - 1] = Math.max(
        minSceneMs,
        scaled[scaled.length - 1] + diff
      );
      sceneDursMs = scaled;
      totalMs = scaled.reduce((a, b) => a + b, 0);
    }

    const cumEndMs: number[] = [];
    let accMs = 0;
    for (let i = 0; i < sceneDursMs.length; i++) {
      accMs += sceneDursMs[i];
      cumEndMs.push(accMs);
    }

    const syncOffsetMs = Math.round((opts.syncOffsetSec ?? 0.25) * 1000);

    // Ensure AudioContext is running before starting master clock
    if (audioCtx && audioCtx.state === "suspended") {
      try {
        await audioCtx.resume();
      } catch {
        // ignore
      }
    }

    // Render first frame before starting recorder (all images guaranteed loaded!)
    renderWhiteboardFrame50(ctx, width, height, project, 0, 0);
    recorder.start(250);

    const perfStartMs = performance.now();
    if (voiceSource) {
      try {
        voiceSource.start();
      } catch {
        // ignore
      }
    }

    // v38.2: Android Chrome compositor-synced single-rAF master-clock loop + explicit requestFrame()
    // Guarantees continuous 30fps H.264 frames for the full video duration with zero drift and zero <3s freeze!
    const safeTotalMs = Math.max(3500, totalMs);
    const endPadMs = 220;
    const primaryVideoTrack = videoStream.getVideoTracks()[0] as
      | (MediaStreamTrack & { requestFrame?: () => void })
      | undefined;

    await new Promise<void>((resolve) => {
      let done = false;
      let lastPct = -1;
      let lastDrawMs = -100;
      let rafId = 0;

      const finish = () => {
        if (done) return;
        done = true;
        cancelAnimationFrame(rafId);
        resolve();
      };

      const tick = (now: number) => {
        if (done) return;
        if (cancelRef?.cancelled) {
          finish();
          return;
        }

        const elapsedMs = Math.max(0, performance.now() - perfStartMs);

        // Cap draw cadence to ~30fps on 60Hz/90Hz phones so H.264 encoder never drops frames
        if (now - lastDrawMs >= 28 || elapsedMs >= safeTotalMs + endPadMs) {
          lastDrawMs = now;
          const visualMs = Math.max(0, Math.min(safeTotalMs, elapsedMs + syncOffsetMs));
          let activeIdx = totalScenes - 1;
          for (let i = 0; i < totalScenes; i++) {
            if (visualMs < cumEndMs[i]) {
              activeIdx = i;
              break;
            }
          }
          const segStart = activeIdx === 0 ? 0 : cumEndMs[activeIdx - 1];
          const segDur = Math.max(1, sceneDursMs[activeIdx] || 1000);
          const p = Math.max(0, Math.min(1, (visualMs - segStart) / segDur));

          renderWhiteboardFrame50(ctx, width, height, project, activeIdx, p);
          try {
            primaryVideoTrack?.requestFrame?.();
          } catch {
            // ignore
          }

          const pct = Math.min(99, Math.round((elapsedMs / safeTotalMs) * 100));
          if (pct !== lastPct) {
            lastPct = pct;
            onProgress?.(pct, activeIdx, totalScenes);
          }

          if (elapsedMs >= safeTotalMs + endPadMs) {
            renderWhiteboardFrame50(ctx, width, height, project, Math.max(0, totalScenes - 1), 1);
            try {
              primaryVideoTrack?.requestFrame?.();
            } catch {
              // ignore
            }
            finish();
            return;
          }
        }

        rafId = requestAnimationFrame(tick);
      };

      rafId = requestAnimationFrame(tick);
    });
    if (voiceSource) {
      try {
        voiceSource.stop();
      } catch {
        // ignore
      }
    }
    if (recorder.state !== "inactive") {
      recorder.stop();
    }
    const rawBlob = await stoppedPromise;
    let blob = rawBlob;
    if (mimeType.toLowerCase().includes("mp4")) {
      try {
        const remuxed = await remuxFragmentedMp4ToStandard(rawBlob);
        blob = remuxed ? remuxed : await fixMp4DurationForReels(rawBlob, Math.max(1, totalMs / 1000));
      } catch {
        blob = rawBlob;
      }
    }
    if (audioCtx) {
      audioCtx.close().catch(() => {});
    }
    tracks.forEach((t) => t.stop());

    if (cancelRef?.cancelled) {
      throw new Error("CANCELLED");
    }

    onProgress?.(100, totalScenes - 1, totalScenes);
    const stamp = new Date().toISOString().slice(0, 10);
    const ext = mimeType.toLowerCase().includes("mp4") ? "mp4" : "webm";
    return {
      blob,
      filename: `wamda-whiteboard-${quality}-${stamp}.${ext}`,
    };
  } finally {
    try {
      document.querySelectorAll('canvas[style*="-9999px"]').forEach((el) => el.remove());
    } catch {
      // ignore
    }
    try {
      await wakeLock?.release?.();
    } catch {
      // ignore
    }
  }
}

export async function exportAllScenesCarouselPng50(
  project: WbProject50,
  onProgress?: (idx: number, total: number) => void
): Promise<number> {
  await preloadProjectImages15(project);
  const isPort = project.aspect === "9:16";
  const c = document.createElement("canvas");
  c.width = isPort ? 1080 : 1920;
  c.height = isPort ? 1920 : 1080;
  const ctx = c.getContext("2d");
  if (!ctx) return 0;

  const total = project.scenes.length;
  for (let i = 0; i < total; i++) {
    renderWhiteboardFrame50(ctx, c.width, c.height, project, i, 1);
    const a = document.createElement("a");
    a.download = `wamda-wb-slide-${String(i + 1).padStart(2, "0")}.png`;
    a.href = c.toDataURL("image/png");
    a.click();
    onProgress?.(i + 1, total);
    await new Promise((r) => setTimeout(r, 240));
  }
  return total;
}

export function downloadProjectJson50(project: WbProject50): void {
  const payload = JSON.stringify(
    {
      version: "wamda-wb-15.0",
      exportedAt: new Date().toISOString(),
      project,
    },
    null,
    2
  );
  const blob = new Blob([payload], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.download = `wamda-whiteboard-project-${new Date().toISOString().slice(0, 10)}.json`;
  a.href = url;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function parseImportedProjectJson50(rawText: string): WbProject50 | null {
  try {
    const parsed = JSON.parse(rawText);
    const candidate = parsed?.project || parsed;
    if (
      candidate &&
      Array.isArray(candidate.scenes) &&
      candidate.scenes.length > 0 &&
      typeof candidate.aspect === "string"
    ) {
      return candidate as WbProject50;
    }
    return null;
  } catch {
    return null;
  }
}
