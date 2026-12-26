// ============================================================================
// WAMDA STUDIO V60 — 200+ PAGE MEGA-BOOK PDF & PHOTO READER (CLIENT-SIDE)
// Zero npm dependencies in package.json • ES5-Safe TypeScript
// - Dynamically loads PDF.js 3.11.174 in browser to read 200-1000+ page PDFs
//   locally on the user's phone (bypasses Vercel 4.5MB upload limit!)
// - Smart Map-Reduce Chapter Chunker so 200+ pages never time out
// - Compresses book photos for Gemini Vision OCR
// ============================================================================

type PdfJsLib = {
  GlobalWorkerOptions: { workerSrc: string };
  getDocument: (src: { data: Uint8Array }) => {
    promise: Promise<{
      numPages: number;
      getPage: (n: number) => Promise<{
        getTextContent: () => Promise<{ items: Array<{ str?: string }> }>;
      }>;
    }>;
  };
};

function loadPdfJsBrowser(): Promise<PdfJsLib> {
  return new Promise((resolve, reject) => {
    const w = window as unknown as { pdfjsLib?: PdfJsLib };
    if (w.pdfjsLib) {
      w.pdfjsLib.GlobalWorkerOptions.workerSrc =
        "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
      resolve(w.pdfjsLib);
      return;
    }
    const sc = document.createElement("script");
    sc.src = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js";
    sc.async = true;
    sc.onload = () => {
      if (w.pdfjsLib) {
        w.pdfjsLib.GlobalWorkerOptions.workerSrc =
          "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
        resolve(w.pdfjsLib);
      } else {
        reject(new Error("تعذر تهيئة قارئ الـ PDF"));
      }
    };
    sc.onerror = () => reject(new Error("تعذر تحميل محرك قراءة الـ PDF — تأكد من الإنترنت"));
    document.head.appendChild(sc);
  });
}

export type ExtractedBookResult = {
  totalPages: number;
  extractedPages: number;
  fullText: string;
  pageTexts: string[];
};

export async function extractMegaPdfPages(
  file: File,
  fromPage: number,
  toPage: number,
  onProgress: (done: number, total: number) => void
): Promise<ExtractedBookResult> {
  const pdfjs = await loadPdfJsBrowser();
  const buf = await file.arrayBuffer();
  const doc = await pdfjs.getDocument({ data: new Uint8Array(buf) }).promise;
  const totalPages = doc.numPages;

  const start = Math.max(1, Math.min(totalPages, fromPage || 1));
  const end = toPage > 0 ? Math.max(start, Math.min(totalPages, toPage)) : totalPages;
  const pageTexts: string[] = [];

  for (let p = start; p <= end; p++) {
    try {
      const page = await doc.getPage(p);
      const tc = await page.getTextContent();
      const parts: string[] = [];
      for (let i = 0; i < tc.items.length; i++) {
        const s = tc.items[i]?.str;
        if (s) parts.push(s);
      }
      const line = parts.join(" ").replace(/\s+/g, " ").trim();
      if (line) {
        pageTexts.push(`[صفحة ${p}] ${line}`);
      }
    } catch {
      // skip unreadable page without aborting 200+ page book
    }
    if (p === start || p === end || p % 5 === 0) {
      onProgress(p - start + 1, end - start + 1);
      // Yield to UI thread so Android browser never freezes on 300+ pages
      await new Promise((r) => setTimeout(r, 0));
    }
  }

  return {
    totalPages,
    extractedPages: end - start + 1,
    fullText: pageTexts.join("\n\n"),
    pageTexts,
  };
}

export type BookChunk = {
  index: number;
  label: string;
  text: string;
};

// Splits ANY 200+ / 500+ page book into smart ~10,000-char chunks (capped at 14 chunks by smart sampling if massive)
export function splitMegaBookIntoChunks(fullText: string, maxCharsPerChunk = 10000): BookChunk[] {
  const clean = (fullText || "").trim();
  if (!clean) return [];
  if (clean.length <= maxCharsPerChunk) {
    return [{ index: 1, label: "الكتاب كامل", text: clean }];
  }

  const rawChunks: string[] = [];
  let pos = 0;
  while (pos < clean.length) {
    let end = Math.min(clean.length, pos + maxCharsPerChunk);
    if (end < clean.length) {
      const nl = clean.lastIndexOf("\n", end);
      if (nl > pos + maxCharsPerChunk * 0.6) end = nl;
    }
    rawChunks.push(clean.slice(pos, end).trim());
    pos = end;
  }

  // If a book is 500+ pages (e.g. 30 chunks), evenly sample 12 representative chunks covering start-to-finish
  // so mobile processing completes smoothly in ~35-50 seconds without hitting free-tier quota limits!
  const MAX_CHUNKS = 12;
  let selected = rawChunks;
  if (rawChunks.length > MAX_CHUNKS) {
    selected = [];
    for (let i = 0; i < MAX_CHUNKS; i++) {
      const idx = Math.min(
        rawChunks.length - 1,
        Math.floor((i * (rawChunks.length - 1)) / (MAX_CHUNKS - 1))
      );
      selected.push(rawChunks[idx]);
    }
  }

  const out: BookChunk[] = [];
  for (let i = 0; i < selected.length; i++) {
    out.push({
      index: i + 1,
      label: `الجزء ${i + 1} من ${selected.length}`,
      text: selected[i],
    });
  }
  return out;
}

export function compressImageForOcr(file: File): Promise<{ base64: string; mimeType: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("تعذر قراءة الصورة"));
    reader.onload = () => {
      const dataUrl = String(reader.result || "");
      const img = new window.Image();
      img.onerror = () => reject(new Error("صورة غير صالحة"));
      img.onload = () => {
        const maxSide = 1400;
        let w = img.naturalWidth || 1000;
        let h = img.naturalHeight || 1000;
        if (w > maxSide || h > maxSide) {
          const ratio = Math.min(maxSide / w, maxSide / h);
          w = Math.round(w * ratio);
          h = Math.round(h * ratio);
        }
        const cv = document.createElement("canvas");
        cv.width = w;
        cv.height = h;
        const ctx = cv.getContext("2d");
        if (!ctx) {
          reject(new Error("Canvas unavailable"));
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        const outUrl = cv.toDataURL("image/jpeg", 0.82);
        const base64 = outUrl.split(",")[1] || "";
        resolve({ base64, mimeType: "image/jpeg" });
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}
