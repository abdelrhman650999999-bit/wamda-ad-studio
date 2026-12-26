// ============================================================================
// WAMDA STUDIO V59 — REAL POWERPOINT (.pptx) + FULLSCREEN DECK EXPORTER
// Zero npm dependencies required in package.json • ES5-Safe TypeScript
// ============================================================================

export type DeckThemeKey = "royalDark" | "executiveNavy" | "warmEditorial" | "modernEmerald";

export type SlideItem = {
  layout: "cover" | "bullets" | "stats" | "compare" | "closing";
  title: string;
  subtitle?: string;
  bullets?: string[];
  stats?: Array<{ value: string; label: string }>;
  leftTitle?: string;
  leftPoints?: string[];
  rightTitle?: string;
  rightPoints?: string[];
  speakerNote?: string;
};

export type DeckData = {
  deckTitle: string;
  subtitle?: string;
  slides: SlideItem[];
};

export type DeckTheme = {
  ar: string;
  bg: string;
  card: string;
  accent: string;
  accent2: string;
  text: string;
  sub: string;
  isDark: boolean;
};

export const DECK_THEMES: Record<DeckThemeKey, DeckTheme> = {
  royalDark: {
    ar: "👑 داكن ملكي",
    bg: "0B1026",
    card: "161E3D",
    accent: "F59E0B",
    accent2: "818CF8",
    text: "FFFFFF",
    sub: "CBD5E1",
    isDark: true,
  },
  executiveNavy: {
    ar: "💼 أزرق تنفيذي",
    bg: "0A192F",
    card: "13294B",
    accent: "38BDF8",
    accent2: "2DD4BF",
    text: "F8FAFC",
    sub: "94A3B8",
    isDark: true,
  },
  warmEditorial: {
    ar: "📜 تحريري دافئ",
    bg: "FDFBF7",
    card: "F3ECE1",
    accent: "B45309",
    accent2: "1E3A8A",
    text: "1E293B",
    sub: "475569",
    isDark: false,
  },
  modernEmerald: {
    ar: "🌿 زمردي عصري",
    bg: "062019",
    card: "0D3329",
    accent: "10B981",
    accent2: "FACC15",
    text: "FFFFFF",
    sub: "A7F3D0",
    isDark: true,
  },
};

type PptxCtor = new () => {
  layout: string;
  rtlMode: boolean;
  title: string;
  ShapeType: { rect: string; roundRect: string };
  addSlide: () => {
    background: { color: string };
    addNotes: (text: string) => void;
    addShape: (type: string, opts: Record<string, unknown>) => void;
    addText: (text: string, opts: Record<string, unknown>) => void;
  };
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
  isRtl: boolean
): Promise<void> {
  const PptxGenJS = await loadPptxGenBrowser();
  const pptx = new PptxGenJS();
  pptx.layout = "LAYOUT_16x9";
  pptx.rtlMode = isRtl;
  pptx.title = deck.deckTitle || "Wamda Studio Deck";

  const th = DECK_THEMES[themeKey] || DECK_THEMES.royalDark;
  const align = isRtl ? "right" : "left";
  const slides = Array.isArray(deck.slides) ? deck.slides : [];

  for (let i = 0; i < slides.length; i++) {
    const sc = slides[i];
    const slide = pptx.addSlide();
    slide.background = { color: th.bg };

    if (sc.speakerNote) {
      slide.addNotes(sc.speakerNote);
    }

    slide.addShape(pptx.ShapeType.rect, {
      x: 0,
      y: 0,
      w: 10,
      h: 0.1,
      fill: { color: th.accent },
    });

    if (sc.layout === "cover" || sc.layout === "closing") {
      slide.addShape(pptx.ShapeType.rect, {
        x: isRtl ? 9.55 : 0,
        y: 0.1,
        w: 0.45,
        h: 5.525,
        fill: { color: th.accent2, transparency: 75 },
      });

      slide.addText(sc.title || deck.deckTitle, {
        x: 0.8,
        y: 1.55,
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
          y: 3.15,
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
        color: th.isDark ? "0B1026" : "FFFFFF",
        align: "center",
        valign: "middle",
        fontFace: "Arial",
        rtlMode: isRtl,
      });
      continue;
    }

    slide.addText(sc.title || "", {
      x: 0.6,
      y: 0.35,
      w: 8.8,
      h: 0.72,
      fontSize: 26,
      bold: true,
      color: th.text,
      align,
      fontFace: "Arial",
      rtlMode: isRtl,
    });

    if (sc.subtitle) {
      slide.addText(sc.subtitle, {
        x: 0.6,
        y: 1.05,
        w: 8.8,
        h: 0.45,
        fontSize: 14,
        color: th.accent,
        align,
        fontFace: "Arial",
        rtlMode: isRtl,
      });
    }

    if (sc.layout === "stats" && Array.isArray(sc.stats) && sc.stats.length > 0) {
      const stList = sc.stats.slice(0, 3);
      const cardW = 2.75;
      const gap = 0.28;
      const startX = (10 - (stList.length * cardW + (stList.length - 1) * gap)) / 2;
      for (let s = 0; s < stList.length; s++) {
        const cx = startX + s * (cardW + gap);
        slide.addShape(pptx.ShapeType.roundRect, {
          x: cx,
          y: 1.8,
          w: cardW,
          h: 2.75,
          fill: { color: th.card },
          line: { color: th.accent, width: 1.5 },
        });
        slide.addText(String(stList[s].value || ""), {
          x: cx + 0.15,
          y: 2.15,
          w: cardW - 0.3,
          h: 1.0,
          fontSize: 38,
          bold: true,
          color: th.accent,
          align: "center",
          fontFace: "Arial",
        });
        slide.addText(String(stList[s].label || ""), {
          x: cx + 0.18,
          y: 3.25,
          w: cardW - 0.36,
          h: 1.0,
          fontSize: 14,
          color: th.text,
          align: "center",
          fontFace: "Arial",
          rtlMode: isRtl,
        });
      }
    } else if (sc.layout === "compare") {
      const cols = [
        { x: 0.6, title: sc.leftTitle || "الجانب الأول", pts: sc.leftPoints || [], col: th.accent },
        { x: 5.15, title: sc.rightTitle || "الجانب الثاني", pts: sc.rightPoints || [], col: th.accent2 },
      ];
      for (let c = 0; c < cols.length; c++) {
        slide.addShape(pptx.ShapeType.roundRect, {
          x: cols[c].x,
          y: 1.65,
          w: 4.25,
          h: 3.25,
          fill: { color: th.card },
          line: { color: cols[c].col, width: 1.5 },
        });
        slide.addText(cols[c].title, {
          x: cols[c].x + 0.2,
          y: 1.82,
          w: 3.85,
          h: 0.55,
          fontSize: 18,
          bold: true,
          color: cols[c].col,
          align,
          fontFace: "Arial",
          rtlMode: isRtl,
        });
        const bodyTxt = cols[c].pts.slice(0, 4).map((p) => `• ${p}`).join("\n\n");
        slide.addText(bodyTxt, {
          x: cols[c].x + 0.2,
          y: 2.48,
          w: 3.85,
          h: 2.25,
          fontSize: 14,
          color: th.text,
          align,
          valign: "top",
          fontFace: "Arial",
          rtlMode: isRtl,
        });
      }
    } else {
      const pts = (sc.bullets || []).slice(0, 4);
      for (let b = 0; b < pts.length; b++) {
        const by = 1.65 + b * 0.85;
        slide.addShape(pptx.ShapeType.roundRect, {
          x: 0.6,
          y: by,
          w: 8.8,
          h: 0.7,
          fill: { color: th.card },
          line: { color: th.accent, width: 1, transparency: 55 },
        });
        slide.addText(`${b + 1}.  ${pts[b]}`, {
          x: 0.85,
          y: by + 0.08,
          w: 8.3,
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

    slide.addText(`${brandFooter || "ومضة ستوديو PRO"}  •  ${i + 1} / ${slides.length}`, {
      x: 0.6,
      y: 5.18,
      w: 8.8,
      h: 0.3,
      fontSize: 10,
      color: th.sub,
      align: "center",
      fontFace: "Arial",
    });
  }

  const safeName = (deck.deckTitle || "wamda-presentation")
    .replace(/[^\u0600-\u06FFa-zA-Z0-9_-]+/g, "-")
    .slice(0, 32);
  await pptx.writeFile({ fileName: `${safeName || "wamda-deck"}.pptx` });
}
