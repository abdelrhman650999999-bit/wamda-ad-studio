// ============================================================================
// WAMDA STUDIO V62 — ULTRA 4K ENGRAVED, MAPS & TRANSITIONS PPTX EXPORTER
// Zero npm dependencies required in package.json • ES5-Safe TypeScript
// ============================================================================

import {
  DeckThemeKey,
  DeckTheme,
  DECK_THEMES,
  SlideTransitionStyle,
  SlideArtStyle,
  renderLuxurySlideBgDataUrl,
  rasterizeImageForPptx,
  injectPptxTransitionsV62,
} from "./pptxUltraBgV62";

export type { DeckThemeKey, DeckTheme, SlideTransitionStyle, SlideArtStyle };
export { DECK_THEMES };

export type SlideItem = {
  layout: "cover" | "bullets" | "stats" | "compare" | "map" | "closing";
  title: string;
  subtitle?: string;
  bullets?: string[];
  stats?: Array<{ value: string; label: string }>;
  leftTitle?: string;
  leftPoints?: string[];
  rightTitle?: string;
  rightPoints?: string[];
  speakerNote?: string;
  imagePrompt?: string;
  imageUrl?: string;
  isMap?: boolean;
  mapRegion?: string;
  mapHighlights?: string[];
};

export type DeckData = {
  deckTitle: string;
  subtitle?: string;
  slides: SlideItem[];
};

type PptxCtor = new () => {
  layout: string;
  rtlMode: boolean;
  title: string;
  ShapeType: { rect: string; roundRect: string };
  addSlide: () => {
    background: { color?: string; data?: string };
    addNotes: (text: string) => void;
    addShape: (type: string, opts: Record<string, unknown>) => void;
    addText: (text: string, opts: Record<string, unknown>) => void;
    addImage: (opts: Record<string, unknown>) => void;
  };
  write: (opts: { outputType: "arraybuffer" }) => Promise<ArrayBuffer>;
  writeFile: (opts: { fileName: string }) => Promise<void>;
};

function loadPptxGenBrowser(): Promise<PptxCtor> {
  return new Promise((resolve, reject) => {
    const w = window as unknown as { PptxGenJS?: PptxCtor };
    if (w.PptxGenJS) {
      resolve(w.PptxGenJS);
      return;
    }
    const sc = document.createElement("script");
    sc.src = "https://cdn.jsdelivr.net/npm/pptxgenjs@3.12.0/dist/pptxgen.bundle.js";
    sc.async = true;
    sc.onload = () => {
      if (w.PptxGenJS) resolve(w.PptxGenJS);
      else reject(new Error("PPTX engine failed to initialize"));
    };
    sc.onerror = () => reject(new Error("تعذر تحميل محرك PowerPoint — تأكد من الاتصال بالإنترنت"));
    document.head.appendChild(sc);
  });
}

export async function exportRealPptxV59(
  deck: DeckData,
  themeKey: DeckThemeKey,
  brandFooter: string,
  isRtl: boolean,
  transitionStyle: SlideTransitionStyle = "autoMix"
): Promise<void> {
  const PptxGenJS = await loadPptxGenBrowser();
  const pptx = new PptxGenJS();
  pptx.layout = "LAYOUT_16x9";
  pptx.rtlMode = isRtl;
  pptx.title = deck.deckTitle || "Wamda Studio Deck";

  const th = DECK_THEMES[themeKey] || DECK_THEMES.royalEngraved;
  const align = isRtl ? "right" : "left";
  const slides = Array.isArray(deck.slides) ? deck.slides : [];

  const coverBgData = renderLuxurySlideBgDataUrl(themeKey, true);
  const innerBgData = renderLuxurySlideBgDataUrl(themeKey, false);

  for (let i = 0; i < slides.length; i++) {
    const sc = slides[i];
    const slide = pptx.addSlide();
    const isCoverOrClosing = sc.layout === "cover" || sc.layout === "closing";

    if (isCoverOrClosing && coverBgData) {
      slide.background = { data: coverBgData };
    } else if (!isCoverOrClosing && innerBgData) {
      slide.background = { data: innerBgData };
    } else {
      slide.background = { color: th.bg };
    }

    if (sc.speakerNote) {
      slide.addNotes(sc.speakerNote);
    }

    // Rasterize slide AI image (engraved 4K / ultra 4K / map 4K) if available
    let readyImg: string | null = null;
    if (sc.imageUrl) {
      readyImg = await rasterizeImageForPptx(sc.imageUrl, 1280, 720);
    }

    // Top golden/accent engraved ribbon
    slide.addShape(pptx.ShapeType.rect, {
      x: 0,
      y: 0,
      w: 10,
      h: 0.09,
      fill: { color: th.accent },
    });

    // ========================================================================
    // 1. COVER / CLOSING SLIDE (With 4K Visual Hero Frame if available)
    // ========================================================================
    if (isCoverOrClosing) {
      if (readyImg) {
        const imgX = isRtl ? 0.55 : 5.35;
        const txtX = isRtl ? 4.95 : 0.55;
        slide.addShape(pptx.ShapeType.roundRect, {
          x: imgX - 0.08,
          y: 0.92,
          w: 4.26,
          h: 3.76,
          fill: { color: th.card },
          line: { color: th.accent, width: 2.2 },
        });
        slide.addImage({
          data: readyImg,
          x: imgX,
          y: 1.0,
          w: 4.1,
          h: 3.6,
          rounding: true,
        });
        slide.addText(sc.title || deck.deckTitle, {
          x: txtX,
          y: 1.25,
          w: 4.5,
          h: 1.65,
          fontSize: 30,
          bold: true,
          color: th.text,
          align,
          fontFace: "Arial",
          rtlMode: isRtl,
        });
        if (sc.subtitle || deck.subtitle) {
          slide.addText(sc.subtitle || deck.subtitle || "", {
            x: txtX,
            y: 2.95,
            w: 4.5,
            h: 0.95,
            fontSize: 15,
            color: th.sub,
            align,
            fontFace: "Arial",
            rtlMode: isRtl,
          });
        }
        slide.addShape(pptx.ShapeType.roundRect, {
          x: isRtl ? 6.65 : 0.55,
          y: 4.2,
          w: 2.8,
          h: 0.46,
          fill: { color: th.accent },
        });
        slide.addText(brandFooter || "ومضة ستوديو PRO", {
          x: isRtl ? 6.65 : 0.55,
          y: 4.2,
          w: 2.8,
          h: 0.46,
          fontSize: 12,
          bold: true,
          color: th.isDark ? "0A0C16" : "FFFFFF",
          align: "center",
          valign: "middle",
          fontFace: "Arial",
          rtlMode: isRtl,
        });
      } else {
        slide.addShape(pptx.ShapeType.rect, {
          x: isRtl ? 9.58 : 0,
          y: 0.09,
          w: 0.42,
          h: 5.535,
          fill: { color: th.accent2, transparency: 72 },
        });
        slide.addText(sc.title || deck.deckTitle, {
          x: 0.8,
          y: 1.5,
          w: 8.4,
          h: 1.5,
          fontSize: 36,
          bold: true,
          color: th.text,
          align: "center",
          fontFace: "Arial",
          rtlMode: isRtl,
        });
        if (sc.subtitle || deck.subtitle) {
          slide.addText(sc.subtitle || deck.subtitle || "", {
            x: 1.2,
            y: 3.1,
            w: 7.6,
            h: 0.9,
            fontSize: 18,
            color: th.sub,
            align: "center",
            fontFace: "Arial",
            rtlMode: isRtl,
          });
        }
        slide.addShape(pptx.ShapeType.roundRect, {
          x: 3.6,
          y: 4.35,
          w: 2.8,
          h: 0.48,
          fill: { color: th.accent },
        });
        slide.addText(brandFooter || "ومضة ستوديو PRO", {
          x: 3.6,
          y: 4.35,
          w: 2.8,
          h: 0.48,
          fontSize: 13,
          bold: true,
          color: th.isDark ? "0A0C16" : "FFFFFF",
          align: "center",
          valign: "middle",
          fontFace: "Arial",
          rtlMode: isRtl,
        });
      }
      continue;
    }

    // Header Title + Subtitle for inner slides
    slide.addText(sc.title || "", {
      x: 0.55,
      y: 0.3,
      w: 8.9,
      h: 0.68,
      fontSize: 24,
      bold: true,
      color: th.text,
      align,
      fontFace: "Arial",
      rtlMode: isRtl,
    });

    if (sc.subtitle) {
      slide.addText(sc.subtitle, {
        x: 0.55,
        y: 0.96,
        w: 8.9,
        h: 0.4,
        fontSize: 13,
        color: th.accent,
        align,
        fontFace: "Arial",
        rtlMode: isRtl,
      });
    }

    // ========================================================================
    // 2. DEDICATED 4K CARTOGRAPHIC MAP SLIDE
    // ========================================================================
    if (sc.layout === "map" || sc.isMap) {
      const mapX = isRtl ? 0.55 : 4.25;
      const infoX = isRtl ? 6.05 : 0.55;
      slide.addShape(pptx.ShapeType.roundRect, {
        x: mapX - 0.06,
        y: 1.44,
        w: 5.32,
        h: 3.52,
        fill: { color: th.card },
        line: { color: th.accent, width: 2 },
      });
      if (readyImg) {
        slide.addImage({
          data: readyImg,
          x: mapX,
          y: 1.5,
          w: 5.2,
          h: 3.4,
          rounding: true,
        });
      } else {
        slide.addText(`🗺️ ${sc.mapRegion || sc.title}`, {
          x: mapX,
          y: 2.8,
          w: 5.2,
          h: 0.8,
          fontSize: 18,
          bold: true,
          color: th.accent,
          align: "center",
          fontFace: "Arial",
          rtlMode: isRtl,
        });
      }

      if (sc.mapRegion) {
        slide.addShape(pptx.ShapeType.roundRect, {
          x: infoX,
          y: 1.48,
          w: 3.4,
          h: 0.46,
          fill: { color: th.accent },
        });
        slide.addText(`🗺️ ${sc.mapRegion}`, {
          x: infoX,
          y: 1.48,
          w: 3.4,
          h: 0.46,
          fontSize: 13,
          bold: true,
          color: th.isDark ? "0A0C16" : "FFFFFF",
          align: "center",
          valign: "middle",
          fontFace: "Arial",
          rtlMode: isRtl,
        });
      }

      const mapPts = (sc.mapHighlights && sc.mapHighlights.length > 0 ? sc.mapHighlights : sc.bullets || []).slice(0, 4);
      for (let m = 0; m < mapPts.length; m++) {
        const my = 2.08 + m * 0.72;
        slide.addShape(pptx.ShapeType.roundRect, {
          x: infoX,
          y: my,
          w: 3.4,
          h: 0.6,
          fill: { color: th.card },
          line: { color: th.accent2, width: 1.2 },
        });
        slide.addText(`📍 ${mapPts[m]}`, {
          x: infoX + 0.12,
          y: my + 0.06,
          w: 3.16,
          h: 0.48,
          fontSize: 12,
          bold: true,
          color: th.text,
          align,
          valign: "middle",
          fontFace: "Arial",
          rtlMode: isRtl,
        });
      }
    } else if (sc.layout === "stats" && Array.isArray(sc.stats) && sc.stats.length > 0) {
      const stList = sc.stats.slice(0, 3);
      const cardW = 2.8;
      const gap = 0.25;
      const startX = (10 - (stList.length * cardW + (stList.length - 1) * gap)) / 2;
      for (let s = 0; s < stList.length; s++) {
        const cx = startX + s * (cardW + gap);
        slide.addShape(pptx.ShapeType.roundRect, {
          x: cx,
          y: 1.72,
          w: cardW,
          h: 2.85,
          fill: { color: th.card },
          line: { color: th.accent, width: 1.8 },
        });
        slide.addText(String(stList[s].value || ""), {
          x: cx + 0.15,
          y: 2.05,
          w: cardW - 0.3,
          h: 1.0,
          fontSize: 36,
          bold: true,
          color: th.accent,
          align: "center",
          fontFace: "Arial",
        });
        slide.addText(String(stList[s].label || ""), {
          x: cx + 0.18,
          y: 3.18,
          w: cardW - 0.36,
          h: 1.1,
          fontSize: 14,
          color: th.text,
          align: "center",
          fontFace: "Arial",
          rtlMode: isRtl,
        });
      }
    } else if (sc.layout === "compare") {
      const cols = [
        { x: 0.55, title: sc.leftTitle || "الجانب الأول", pts: sc.leftPoints || [], col: th.accent },
        { x: 5.15, title: sc.rightTitle || "الجانب الثاني", pts: sc.rightPoints || [], col: th.accent2 },
      ];
      for (let c = 0; c < cols.length; c++) {
        slide.addShape(pptx.ShapeType.roundRect, {
          x: cols[c].x,
          y: 1.58,
          w: 4.3,
          h: 3.32,
          fill: { color: th.card },
          line: { color: cols[c].col, width: 1.6 },
        });
        slide.addText(cols[c].title, {
          x: cols[c].x + 0.2,
          y: 1.74,
          w: 3.9,
          h: 0.52,
          fontSize: 17,
          bold: true,
          color: cols[c].col,
          align,
          fontFace: "Arial",
          rtlMode: isRtl,
        });
        const bodyTxt = cols[c].pts.slice(0, 4).map((p) => `• ${p}`).join("\n\n");
        slide.addText(bodyTxt, {
          x: cols[c].x + 0.2,
          y: 2.38,
          w: 3.9,
          h: 2.35,
          fontSize: 13.5,
          color: th.text,
          align,
          valign: "top",
          fontFace: "Arial",
          rtlMode: isRtl,
        });
      }
    } else {
      // BULLETS LAYOUT — Split 2-column with framed 4K Engraved / Ultra Artwork when present!
      const pts = (sc.bullets || []).slice(0, 4);
      if (readyImg) {
        const imgX = isRtl ? 0.55 : 5.75;
        const listX = isRtl ? 4.55 : 0.55;
        const listW = 4.9;
        slide.addShape(pptx.ShapeType.roundRect, {
          x: imgX - 0.06,
          y: 1.5,
          w: 3.82,
          h: 3.4,
          fill: { color: th.card },
          line: { color: th.accent, width: 2 },
        });
        slide.addImage({
          data: readyImg,
          x: imgX,
          y: 1.56,
          w: 3.7,
          h: 3.28,
          rounding: true,
        });
        for (let b = 0; b < pts.length; b++) {
          const by = 1.52 + b * 0.86;
          slide.addShape(pptx.ShapeType.roundRect, {
            x: listX,
            y: by,
            w: listW,
            h: 0.72,
            fill: { color: th.card },
            line: { color: th.accent, width: 1.1, transparency: 45 },
          });
          slide.addText(`${b + 1}.  ${pts[b]}`, {
            x: listX + 0.16,
            y: by + 0.06,
            w: listW - 0.32,
            h: 0.6,
            fontSize: 13.5,
            bold: true,
            color: th.text,
            align,
            valign: "middle",
            fontFace: "Arial",
            rtlMode: isRtl,
          });
        }
      } else {
        for (let b = 0; b < pts.length; b++) {
          const by = 1.58 + b * 0.85;
          slide.addShape(pptx.ShapeType.roundRect, {
            x: 0.55,
            y: by,
            w: 8.9,
            h: 0.7,
            fill: { color: th.card },
            line: { color: th.accent, width: 1.1, transparency: 45 },
          });
          slide.addText(`${b + 1}.  ${pts[b]}`, {
            x: 0.8,
            y: by + 0.08,
            w: 8.4,
            h: 0.54,
            fontSize: 15,
            bold: true,
            color: th.text,
            align,
            valign: "middle",
            fontFace: "Arial",
            rtlMode: isRtl,
          });
        }
      }
    }

    slide.addText(`${brandFooter || "ومضة ستوديو PRO"}  •  ${i + 1} / ${slides.length}`, {
      x: 0.6,
      y: 5.2,
      w: 8.8,
      h: 0.28,
      fontSize: 10,
      color: th.sub,
      align: "center",
      fontFace: "Arial",
    });
  }

  const safeName = (deck.deckTitle || "wamda-presentation")
    .replace(/[^\u0600-\u06FFa-zA-Z0-9_-]+/g, "-")
    .slice(0, 32);
  const fileName = `${safeName || "wamda-deck"}-4K.pptx`;

  // Inject real PowerPoint OOXML slide transitions (<p:transition>) into the archive!
  try {
    const rawBuf = await pptx.write({ outputType: "arraybuffer" });
    const finalBlob = await injectPptxTransitionsV62(rawBuf, transitionStyle);
    const url = URL.createObjectURL(finalBlob);
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  } catch {
    await pptx.writeFile({ fileName });
  }
}
