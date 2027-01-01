// ============================================================================
// WAMDA STUDIO V63 — POWERPOINT 4K TO NARRATED MP4 LESSON VIDEO EXPORTER
// Renders 4K Luxury Backgrounds + AI Engraved/Ultra/Map Images + Arabic RTL
// Text + Animated Entrance Transitions + Human Voiceover (ZERO MUSIC!)
// 100% ES5-Safe TypeScript • Zero new npm packages
// ============================================================================

import {
  DeckData,
  DeckThemeKey,
  DECK_THEMES,
  SlideTransitionStyle,
} from "./deckExportV59";
import { renderLuxurySlideBgDataUrl } from "./pptxUltraBgV62";
import {
  createUnlockedExportAudio,
  fetchSceneVoiceBuffer,
  ScheduledVoiceClip,
  waitMs,
} from "./audioSyncEngine";
import { exportStandardMp4WithWebCodecs } from "./standardMp4Encoder";
import { remuxFragmentedMp4ToStandard } from "./fmp4ToStandardMp4";
import { fixMp4DurationForReels } from "./mp4Fix";
import { drawViralFreeWatermarkV58 } from "./viralWatermarkV58";

function loadImgSafe(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    if (!src) {
      resolve(null);
      return;
    }
    const img = new Image();
    if (src.indexOf("data:") !== 0 && src.indexOf("blob:") !== 0) {
      img.crossOrigin = "anonymous";
    }
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawRoundedBox(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxW: number,
  maxLines: number
): string[] {
  const words = (text || "").trim().split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let cur = "";
  for (let i = 0; i < words.length; i++) {
    const test = cur ? `${cur} ${words[i]}` : words[i];
    if (ctx.measureText(test).width > maxW && cur) {
      lines.push(cur);
      cur = words[i];
      if (lines.length >= maxLines - 1) break;
    } else {
      cur = test;
    }
  }
  if (cur) lines.push(cur);
  return lines.slice(0, maxLines);
}

export async function exportDeckToNarratedMp4V63(opts: {
  deck: DeckData;
  themeKey: DeckThemeKey;
  brandFooter: string;
  isRtl: boolean;
  transitionStyle: SlideTransitionStyle;
  voiceId?: string;
  onProgress: (msg: string, pct: number) => void;
}): Promise<{ blob: Blob; durationSec: number }> {
  const { deck, themeKey, brandFooter, isRtl, transitionStyle, onProgress } = opts;
  const voiceId = opts.voiceId || "Charon";
  const slides = Array.isArray(deck.slides) ? deck.slides : [];
  if (slides.length === 0) throw new Error("لا توجد شرائح للتصدير");

  const th = DECK_THEMES[themeKey] || DECK_THEMES.royalEngraved;
  const W = 1280;
  const H = 720;

  onProgress("🎨 جاري تجهيز الخلفيات الـ 4K واللوحات المحفورة...", 5);
  const coverBgUrl = renderLuxurySlideBgDataUrl(themeKey, true);
  const innerBgUrl = renderLuxurySlideBgDataUrl(themeKey, false);
  const coverBgImg = await loadImgSafe(coverBgUrl);
  const innerBgImg = await loadImgSafe(innerBgUrl);

  const slideImgs: Array<HTMLImageElement | null> = [];
  for (let i = 0; i < slides.length; i++) {
    const url = slides[i].imageUrl || "";
    slideImgs.push(url ? await loadImgSafe(url) : null);
  }

  const { audioCtx, stopKeepAlive } = await createUnlockedExportAudio();
  const voiceClips: ScheduledVoiceClip[] = [];
  const slideDurs: number[] = [];
  let cursor = 0;

  try {
    for (let i = 0; i < slides.length; i++) {
      const s = slides[i];
      const spoken =
        (s.speakerNote && s.speakerNote.trim().length > 10
          ? s.speakerNote.trim()
          : `${s.title}. ${s.subtitle || ""} ${(s.bullets || s.mapHighlights || []).slice(0, 3).join(". ")}`).trim();

      onProgress(
        `🎙️ جاري تسجيل شرح الشريحة ${i + 1} من ${slides.length} (صوت بشري بدون موسيقى)...`,
        Math.round(10 + (i / slides.length) * 42)
      );

      let buf = await fetchSceneVoiceBuffer(
        spoken.slice(0, 380),
        voiceId,
        isRtl ? "شرح تعليمي عربي واضح ومشوّق" : "clear engaging educational narrator",
        audioCtx
      );
      if (!buf) {
        await waitMs(700);
        buf = await fetchSceneVoiceBuffer(
          spoken.slice(0, 240),
          voiceId,
          isRtl ? "شرح تعليمي عربي واضح" : "clear educational narrator",
          audioCtx
        );
      }

      const dur = buf ? Math.max(3.4, Number((buf.duration + 0.45).toFixed(2))) : 4.5;
      if (buf) {
        voiceClips.push({ buf, startSec: cursor + 0.15 });
      }
      slideDurs.push(dur);
      cursor += dur;
    }

    const totalDurSec = Math.max(4, cursor + 0.3);
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas unavailable");

    const renderFrame = (tSec: number) => {
      // Find active slide and local progress
      let acc = 0;
      let idx = 0;
      let localT = 0;
      for (let i = 0; i < slideDurs.length; i++) {
        if (tSec < acc + slideDurs[i] || i === slideDurs.length - 1) {
          idx = i;
          localT = Math.max(0, tSec - acc);
          break;
        }
        acc += slideDurs[i];
      }
      const dur = slideDurs[idx] || 4.5;
      const sc = slides[idx];
      const img = slideImgs[idx];
      const enterP = Math.min(1, localT / 0.55);
      const easeOut = 1 - Math.pow(1 - enterP, 3);

      // Base background
      ctx.save();
      ctx.fillStyle = `#${th.bg}`;
      ctx.fillRect(0, 0, W, H);
      const bgImg = sc.layout === "cover" || sc.layout === "closing" ? coverBgImg : innerBgImg;
      if (bgImg) {
        ctx.drawImage(bgImg, 0, 0, W, H);
      }

      // Apply entrance transition transform
      const trMode =
        transitionStyle === "autoMix"
          ? (["fade", "push", "zoom", "wipe"][idx % 4] as "fade" | "push" | "zoom" | "wipe")
          : transitionStyle;

      ctx.globalAlpha = 0.2 + 0.8 * easeOut;
      if (trMode === "push") {
        ctx.translate((1 - easeOut) * (isRtl ? -90 : 90), 0);
      } else if (trMode === "zoom") {
        const sScale = 0.93 + 0.07 * easeOut;
        ctx.translate(W / 2, H / 2);
        ctx.scale(sScale, sScale);
        ctx.translate(-W / 2, -H / 2);
      } else if (trMode === "wipe") {
        ctx.beginPath();
        ctx.rect(0, 0, W * easeOut, H);
        ctx.clip();
      }

      // Top accent ribbon
      ctx.fillStyle = `#${th.accent}`;
      ctx.fillRect(0, 0, W, 10);

      ctx.direction = isRtl ? "rtl" : "ltr";
      ctx.textBaseline = "top";

      const isCover = sc.layout === "cover" || sc.layout === "closing";
      if (isCover) {
        if (img) {
          const imgX = isRtl ? 70 : W - 570;
          const txtX = isRtl ? W - 80 : 80;
          ctx.fillStyle = `#${th.card}`;
          drawRoundedBox(ctx, imgX - 8, 125, 516, 466, 22);
          ctx.fill();
          ctx.strokeStyle = `#${th.accent}`;
          ctx.lineWidth = 4;
          ctx.stroke();

          ctx.save();
          drawRoundedBox(ctx, imgX, 133, 500, 450, 18);
          ctx.clip();
          ctx.drawImage(img, imgX, 133, 500, 450);
          ctx.restore();

          ctx.textAlign = isRtl ? "right" : "left";
          ctx.fillStyle = `#${th.text}`;
          ctx.font = "900 46px Cairo, Arial, sans-serif";
          const tLines = wrapCanvasText(ctx, sc.title || deck.deckTitle, 560, 3);
          for (let l = 0; l < tLines.length; l++) {
            ctx.fillText(tLines[l], txtX, 185 + l * 62);
          }
          if (sc.subtitle || deck.subtitle) {
            ctx.fillStyle = `#${th.accent}`;
            ctx.font = "700 24px Cairo, Arial, sans-serif";
            const sLines = wrapCanvasText(ctx, sc.subtitle || deck.subtitle || "", 560, 2);
            for (let l = 0; l < sLines.length; l++) {
              ctx.fillText(sLines[l], txtX, 395 + l * 36);
            }
          }
        } else {
          ctx.textAlign = "center";
          ctx.fillStyle = `#${th.text}`;
          ctx.font = "900 54px Cairo, Arial, sans-serif";
          const tLines = wrapCanvasText(ctx, sc.title || deck.deckTitle, 1020, 3);
          for (let l = 0; l < tLines.length; l++) {
            ctx.fillText(tLines[l], W / 2, 220 + l * 72);
          }
          if (sc.subtitle || deck.subtitle) {
            ctx.fillStyle = `#${th.sub}`;
            ctx.font = "700 26px Cairo, Arial, sans-serif";
            ctx.fillText((sc.subtitle || deck.subtitle || "").slice(0, 72), W / 2, 460);
          }
        }
      } else {
        // Inner slide title & subtitle
        const headX = isRtl ? W - 64 : 64;
        ctx.textAlign = isRtl ? "right" : "left";
        ctx.fillStyle = `#${th.text}`;
        ctx.font = "900 38px Cairo, Arial, sans-serif";
        ctx.fillText((sc.title || "").slice(0, 62), headX, 44);
        if (sc.subtitle) {
          ctx.fillStyle = `#${th.accent}`;
          ctx.font = "700 22px Cairo, Arial, sans-serif";
          ctx.fillText(sc.subtitle.slice(0, 82), headX, 100);
        }

        if (sc.layout === "stats" && sc.stats && sc.stats.length > 0) {
          const stList = sc.stats.slice(0, 3);
          const cw = 350;
          const gap = 36;
          const sx = (W - (stList.length * cw + (stList.length - 1) * gap)) / 2;
          for (let k = 0; k < stList.length; k++) {
            const bx = sx + k * (cw + gap);
            ctx.fillStyle = `#${th.card}`;
            drawRoundedBox(ctx, bx, 210, cw, 330, 22);
            ctx.fill();
            ctx.strokeStyle = `#${th.accent}`;
            ctx.lineWidth = 3;
            ctx.stroke();

            ctx.textAlign = "center";
            ctx.fillStyle = `#${th.accent}`;
            ctx.font = "900 58px Cairo, Arial, sans-serif";
            ctx.fillText(String(stList[k].value || ""), bx + cw / 2, 275);
            ctx.fillStyle = `#${th.text}`;
            ctx.font = "700 22px Cairo, Arial, sans-serif";
            const lblLines = wrapCanvasText(ctx, String(stList[k].label || ""), cw - 40, 3);
            for (let l = 0; l < lblLines.length; l++) {
              ctx.fillText(lblLines[l], bx + cw / 2, 375 + l * 32);
            }
          }
        } else if (sc.layout === "compare") {
          const cols = [
            { x: 64, title: sc.leftTitle || "الجانب الأول", pts: sc.leftPoints || [], col: th.accent },
            { x: 660, title: sc.rightTitle || "الجانب الثاني", pts: sc.rightPoints || [], col: th.accent2 },
          ];
          for (let c = 0; c < cols.length; c++) {
            ctx.fillStyle = `#${th.card}`;
            drawRoundedBox(ctx, cols[c].x, 175, 556, 440, 20);
            ctx.fill();
            ctx.strokeStyle = `#${cols[c].col}`;
            ctx.lineWidth = 3;
            ctx.stroke();

            const tx = isRtl ? cols[c].x + 528 : cols[c].x + 28;
            ctx.textAlign = isRtl ? "right" : "left";
            ctx.fillStyle = `#${cols[c].col}`;
            ctx.font = "900 26px Cairo, Arial, sans-serif";
            ctx.fillText(cols[c].title.slice(0, 34), tx, 198);

            ctx.fillStyle = `#${th.text}`;
            ctx.font = "700 20px Cairo, Arial, sans-serif";
            const pts = cols[c].pts.slice(0, 4);
            for (let p = 0; p < pts.length; p++) {
              ctx.fillText(`• ${pts[p].slice(0, 44)}`, tx, 265 + p * 78);
            }
          }
        } else {
          // Map or Bullets with framed 4K image
          const pts = (
            sc.layout === "map" || sc.isMap
              ? sc.mapHighlights && sc.mapHighlights.length > 0
                ? sc.mapHighlights
                : sc.bullets || []
              : sc.bullets || []
          ).slice(0, 4);

          if (img) {
            const imgX = isRtl ? 64 : W - 554;
            const listX = isRtl ? 590 : 64;
            const listW = 626;
            ctx.fillStyle = `#${th.card}`;
            drawRoundedBox(ctx, imgX - 6, 174, 502, 442, 20);
            ctx.fill();
            ctx.strokeStyle = `#${th.accent}`;
            ctx.lineWidth = 3.5;
            ctx.stroke();

            ctx.save();
            drawRoundedBox(ctx, imgX, 180, 490, 430, 16);
            ctx.clip();
            ctx.drawImage(img, imgX, 180, 490, 430);
            ctx.restore();

            for (let b = 0; b < pts.length; b++) {
              const itemDelay = Math.min(1, Math.max(0, (localT - b * 0.28) / 0.35));
              ctx.save();
              ctx.globalAlpha *= 0.25 + 0.75 * itemDelay;
              const by = 182 + b * 108;
              ctx.fillStyle = `#${th.card}`;
              drawRoundedBox(ctx, listX, by, listW, 90, 16);
              ctx.fill();
              ctx.strokeStyle = `#${th.accent}88`;
              ctx.lineWidth = 2;
              ctx.stroke();

              ctx.textAlign = isRtl ? "right" : "left";
              ctx.fillStyle = `#${th.text}`;
              ctx.font = "800 21px Cairo, Arial, sans-serif";
              const bLines = wrapCanvasText(
                ctx,
                `${sc.layout === "map" || sc.isMap ? "📍" : `${b + 1}.`} ${pts[b]}`,
                listW - 44,
                2
              );
              for (let l = 0; l < bLines.length; l++) {
                ctx.fillText(bLines[l], isRtl ? listX + listW - 22 : listX + 22, by + 18 + l * 30);
              }
              ctx.restore();
            }
          } else {
            for (let b = 0; b < pts.length; b++) {
              const by = 182 + b * 108;
              ctx.fillStyle = `#${th.card}`;
              drawRoundedBox(ctx, 64, by, W - 128, 90, 16);
              ctx.fill();
              ctx.strokeStyle = `#${th.accent}88`;
              ctx.lineWidth = 2;
              ctx.stroke();
              ctx.textAlign = isRtl ? "right" : "left";
              ctx.fillStyle = `#${th.text}`;
              ctx.font = "800 23px Cairo, Arial, sans-serif";
              ctx.fillText(`${b + 1}.  ${pts[b].slice(0, 74)}`, isRtl ? W - 92 : 92, by + 28);
            }
          }
        }
      }

      ctx.restore();

      // Footer & live animated chapter progress bar
      ctx.save();
      ctx.fillStyle = `#${th.sub}`;
      ctx.font = "700 16px Cairo, Arial, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "bottom";
      ctx.fillText(
        `${brandFooter || "ومضة ستوديو PRO"}  •  ${idx + 1} / ${slides.length}`,
        W / 2,
        H - 18
      );

      // Progress bar along bottom edge
      const prog = Math.min(1, tSec / totalDurSec);
      ctx.fillStyle = "rgba(255,255,255,0.12)";
      ctx.fillRect(0, H - 8, W, 8);
      ctx.fillStyle = `#${th.accent}`;
      ctx.fillRect(0, H - 8, W * prog, 8);
      ctx.restore();

      drawViralFreeWatermarkV58(ctx, W, H, tSec, !th.isDark);
    };

    onProgress("🎬 جاري تحويل الشرائح الـ 4K لفيديو MP4 مشروح...", 58);
    const mp4 = await exportStandardMp4WithWebCodecs({
      canvas,
      width: W,
      height: H,
      fps: 24,
      totalDurSec,
      renderFrame,
      voiceClips,
      sfxOffsets: [],
      sfxEnabled: false,
      playSfx: () => {},
      onProgress: (p) => {
        const norm = p > 1 ? Math.min(1, p / 100) : Math.max(0, p);
        onProgress(`🎬 جاري تصدير فيديو الشرح (${Math.round(norm * 100)}%)...`, Math.round(58 + norm * 40));
      },
    });

    if (mp4 && mp4.blob) {
      return mp4;
    }
    // WAMDA V119: Universal Android-Standard MP4 fallback via MediaRecorder + Remux
    onProgress("🎬 جاري التصدير عبر المحرك الاحتياطي المتوافق مع كل موبايلات أندرويد...", 65);
    const stream = canvas.captureStream(24);
    const mimeCandidates = [
      "video/mp4;codecs=avc1.42E01E,mp4a.40.2",
      "video/mp4",
      "video/webm;codecs=vp9,opus",
      "video/webm",
    ];
    let chosenMime = "";
    for (let i = 0; i < mimeCandidates.length; i++) {
      if (typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported(mimeCandidates[i])) {
        chosenMime = mimeCandidates[i];
        break;
      }
    }
    const rec = chosenMime
      ? new MediaRecorder(stream, { mimeType: chosenMime, videoBitsPerSecond: 3_500_000 })
      : new MediaRecorder(stream);
    const chunks: Blob[] = [];
    rec.ondataavailable = (ev) => {
      if (ev.data && ev.data.size > 0) chunks.push(ev.data);
    };
    const recDone = new Promise<Blob>((resolve) => {
      rec.onstop = () => resolve(new Blob(chunks, { type: chosenMime || "video/mp4" }));
    });
    rec.start(250);
    const t0 = performance.now();
    const totalMs = Math.max(2000, Math.round(totalDurSec * 1000));
    while (performance.now() - t0 < totalMs) {
      const elapsedSec = (performance.now() - t0) / 1000;
      renderFrame(elapsedSec);
      onProgress(
        `🎬 جاري التصدير الاحتياطي (${Math.min(96, Math.round((elapsedSec / totalDurSec) * 100))}%)...`,
        Math.min(96, Math.round(65 + (elapsedSec / totalDurSec) * 30))
      );
      await waitMs(42);
    }
    rec.stop();
    let finalBlob = await recDone;
    let finalExt: "mp4" | "webm" = chosenMime.includes("mp4") ? "mp4" : "webm";
    if (finalExt === "mp4") {
      try {
        const remuxed = await remuxFragmentedMp4ToStandard(finalBlob, totalDurSec);
        if (remuxed && remuxed.size > 1000) finalBlob = remuxed;
      } catch {
        try {
          const fixed = await fixMp4DurationForReels(finalBlob, totalDurSec);
          if (fixed && fixed.size > 1000) finalBlob = fixed;
        } catch {
          // keep original
        }
      }
    }
    return { blob: finalBlob, durationSec: totalDurSec };
  } finally {
    stopKeepAlive();
    try {
      await audioCtx.close();
    } catch {
      // ignore
    }
  }
}
