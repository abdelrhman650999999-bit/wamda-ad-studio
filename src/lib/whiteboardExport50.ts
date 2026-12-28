// Whiteboard PRO 5.0 — Pack 10 (Phases 46–50)
// Full HD Synced WebM Video Exporter (Canvas + Human Voiceover + Synthesized Pen SFX — ZERO Music)
// Plus Batch Carousel PNG Exporter & JSON Project Backup/Restore

import { WbProject50, renderWhiteboardFrame50 } from "./whiteboardEngine50";

export type ExportQuality50 = "720p" | "1080p";

export interface ExportVideoOptions50 {
  project: WbProject50;
  quality: ExportQuality50;
  voiceUrl?: string | null;
  penSfxOn?: boolean;
  onProgress?: (pct: number, sceneIdx: number, totalScenes: number) => void;
  cancelRef?: { cancelled: boolean };
}

function schedulePenScratchToDest(
  ctx: AudioContext,
  dest: MediaStreamAudioDestinationNode,
  isChalk: boolean
) {
  try {
    const dur = 0.055;
    const len = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const env = Math.sin((i / len) * Math.PI);
      data[i] = (Math.random() * 2 - 1) * env * (isChalk ? 0.08 : 0.05);
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = isChalk ? 1600 : 2800;
    filter.Q.value = 1.6;
    src.connect(filter);
    filter.connect(dest);
    src.start();
  } catch {
    // ignore audio synth hiccups
  }
}

function pickSupportedVideoMime50(): string {
  if (typeof MediaRecorder === "undefined") return "";
  // Fix #2: Prioritize native MP4 (H.264 + AAC) for WhatsApp, Android Gallery, TikTok & YouTube!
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
  const { project, quality, voiceUrl, penSfxOn = true, onProgress, cancelRef } = opts;
  if (typeof MediaRecorder === "undefined") {
    throw new Error("MediaRecorder is not supported on this browser.");
  }

  const isPort = project.aspect === "9:16";
  const width = quality === "1080p" ? (isPort ? 1080 : 1920) : isPort ? 720 : 1280;
  const height = quality === "1080p" ? (isPort ? 1920 : 1080) : isPort ? 1280 : 720;

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D context unavailable.");

  const AudioCtxCtor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;

  let audioCtx: AudioContext | null = null;
  let audioDest: MediaStreamAudioDestinationNode | null = null;
  let voiceSource: AudioBufferSourceNode | null = null;

  try {
    if (AudioCtxCtor) {
      audioCtx = new AudioCtxCtor();
      audioDest = audioCtx.createMediaStreamDestination();
      if (voiceUrl) {
        const resp = await fetch(voiceUrl);
        const arr = await resp.arrayBuffer();
        const decoded = await audioCtx.decodeAudioData(arr);
        voiceSource = audioCtx.createBufferSource();
        voiceSource.buffer = decoded;
        voiceSource.connect(audioDest);
      }
    }
  } catch {
    // Continue cleanly with video-only or pen SFX if audio decode fails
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
  const totalMs = project.scenes.reduce(
    (sum, sc) => sum + Math.max(1500, (sc.durationSec || 4) * 1000),
    0
  );

  // Render first frame before starting recorder
  renderWhiteboardFrame50(ctx, width, height, project, 0, 0);
  recorder.start(250);
  if (voiceSource) {
    try {
      voiceSource.start();
    } catch {
      // ignore
    }
  }

  let elapsedTotal = 0;
  let lastTick = 0;

  for (let i = 0; i < totalScenes; i++) {
    if (cancelRef?.cancelled) break;
    const sc = project.scenes[i];
    const durMs = Math.max(1500, (sc.durationSec || 4) * 1000);
    const startT = performance.now();

    await new Promise<void>((resolve) => {
      const stepFrame = (now: number) => {
        if (cancelRef?.cancelled) {
          resolve();
          return;
        }
        const localElapsed = now - startT;
        const p = Math.min(1, localElapsed / durMs);
        renderWhiteboardFrame50(ctx, width, height, project, i, p);

        if (penSfxOn && audioCtx && audioDest && p < 0.82 && now - lastTick > 210) {
          lastTick = now;
          schedulePenScratchToDest(audioCtx, audioDest, project.surface === "chalkboard");
        }

        const pct = Math.min(99, Math.round(((elapsedTotal + localElapsed) / Math.max(1, totalMs)) * 100));
        onProgress?.(pct, i, totalScenes);

        if (p >= 1) {
          resolve();
        } else {
          requestAnimationFrame(stepFrame);
        }
      };
      requestAnimationFrame(stepFrame);
    });

    elapsedTotal += durMs;
  }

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
  const blob = await stoppedPromise;
  if (audioCtx) {
    audioCtx.close().catch(() => {});
  }
  tracks.forEach((t) => t.stop());

  if (cancelRef?.cancelled) {
    throw new Error("CANCELLED");
  }

  onProgress?.(100, totalScenes - 1, totalScenes);
  const stamp = new Date().toISOString().slice(0, 10);
  return {
    blob,
    filename: `wamda-whiteboard-${quality}-${stamp}.webm`,
  };
}

export async function exportAllScenesCarouselPng50(
  project: WbProject50,
  onProgress?: (idx: number, total: number) => void
): Promise<number> {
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
      version: "wamda-wb-5.0",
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
