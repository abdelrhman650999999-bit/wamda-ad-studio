import { NextRequest, NextResponse } from "next/server";
import { SURAH_LIST_V76, QURAN_QARIS_V76 } from "@/lib/quranCatalogV76";
import { separateLeadingBasmalahV85 } from "@/lib/quranPerfectionV85";

export const maxDuration = 30;

// Priority VIP Qaris pinned at top of the Top 100+ Directory (including user's requested Qaris!)
const VIP_QARI_KEYWORDS = [
  "حسن صالح",
  "هزاع البلوشي",
  "السيد سعيد",
  "محمد صديق المنشاوي",
  "عبدالباسط عبدالصمد",
  "عبد الباسط",
  "محمود خليل الحصري",
  "مشاري العفاسي",
  "ماهر المعيقلي",
  "ياسر الدوسري",
  "ناصر القطامي",
  "إسلام صبحي",
  "رعد محمد الكردي",
  "إدريس أبكر",
  "خالد الجليل",
  "فارس عباد",
  "مصطفى إسماعيل",
  "محمود علي البنا",
  "سعد الغامدي",
  "أحمد بن علي العجمي",
  "وديع اليمني",
  "عبدالرحمن السديس",
  "سعود الشريم",
  "أبو بكر الشاطري",
  "بندر بليلة",
];

function isAllowedAudioHost(hostname: string): boolean {
  const h = hostname.toLowerCase();
  if (
    h === "cdn.islamic.network" ||
    h === "everyayah.com" ||
    h === "www.everyayah.com" ||
    h === "verses.quran.com" ||
    h === "mp3quran.net" ||
    h.endsWith(".mp3quran.net")
  ) {
    return true;
  }
  return false;
}

function isAllowedAyahReciter(id: string): boolean {
  for (let i = 0; i < QURAN_QARIS_V76.length; i++) {
    if (QURAN_QARIS_V76[i].id === id) return true;
  }
  return false;
}

function getVipRank(name: string): number {
  const clean = name.replace(/[أإآ]/g, "ا");
  for (let i = 0; i < VIP_QARI_KEYWORDS.length; i++) {
    const kw = VIP_QARI_KEYWORDS[i].replace(/[أإآ]/g, "ا");
    if (clean.indexOf(kw) !== -1) return i;
  }
  return 999;
}

// GET /api/quran-studio?action=reciters  -> Live Top 120+ Verified Arabic Qaris from MP3Quran.net v3
// GET /api/quran-studio?audioUrl=...     -> CORS-safe proxy for authentic Qari MP3 streams
export async function GET(req: NextRequest) {
  const action = req.nextUrl.searchParams.get("action") || "";

  // V80: Official Verified Quran Search across all 6,236 Ayahs (ZERO AI!)
  if (action === "search") {
    const q = (req.nextUrl.searchParams.get("q") || "").trim();
    if (!q || q.length < 2) {
      return NextResponse.json({ matches: [] });
    }
    try {
      const apiUrl = `https://api.alquran.cloud/v1/search/${encodeURIComponent(q)}/all/quran-simple-clean`;
      const res = await fetch(apiUrl, {
        headers: { "User-Agent": "WamdaQuranStudio/80.0" },
        next: { revalidate: 3600 },
      });
      if (!res.ok) {
        return NextResponse.json({ matches: [] });
      }
      const json = await res.json();
      const rawMatches = json && json.data && Array.isArray(json.data.matches) ? json.data.matches : [];
      const matches: Array<{
        surahNumber: number;
        surahNameAr: string;
        numberInSurah: number;
        text: string;
      }> = [];
      for (let i = 0; i < Math.min(20, rawMatches.length); i++) {
        const m = rawMatches[i];
        const sNum = Number(m && m.surah ? m.surah.number : 0);
        const aNum = Number(m ? m.numberInSurah : 0);
        if (sNum >= 1 && sNum <= 114 && aNum >= 1) {
          matches.push({
            surahNumber: sNum,
            surahNameAr: String((m.surah && m.surah.name) || ""),
            numberInSurah: aNum,
            text: String(m.text || "").slice(0, 140),
          });
        }
      }
      return NextResponse.json({ matches, count: rawMatches.length });
    } catch {
      return NextResponse.json({ matches: [] });
    }
  }

  if (action === "reciters") {
    try {
      const res = await fetch("https://www.mp3quran.net/api/v3/reciters?language=ar", {
        headers: { "User-Agent": "WamdaQuranStudio/77.0" },
        next: { revalidate: 86400 },
      });
      if (!res.ok) throw new Error("MP3Quran reciters fetch failed");
      const json = await res.json();
      const rawList = Array.isArray(json.reciters) ? json.reciters : [];

      const mapped: Array<{
        id: number;
        name: string;
        moshafName: string;
        server: string;
        surahTotal: number;
        surahList: string;
        vipRank: number;
      }> = [];

      for (let i = 0; i < rawList.length; i++) {
        const rec = rawList[i];
        const moshafs = Array.isArray(rec.moshaf) ? rec.moshaf : [];
        if (moshafs.length === 0) continue;

        // Pick best moshaf (prefer highest surah_total & Hafs)
        let best = moshafs[0];
        for (let m = 1; m < moshafs.length; m++) {
          const cand = moshafs[m];
          if (Number(cand.surah_total || 0) > Number(best.surah_total || 0)) {
            best = cand;
          }
        }
        const server = String(best.server || "").trim();
        if (!server || server.indexOf("http") !== 0) continue;

        const name = String(rec.name || "").trim();
        mapped.push({
          id: Number(rec.id || i + 1),
          name,
          moshafName: String(best.name || "حفص عن عاصم"),
          server: server.endsWith("/") ? server : server + "/",
          surahTotal: Number(best.surah_total || 0),
          surahList: String(best.surah_list || ""),
          vipRank: getVipRank(name),
        });
      }

      // Sort: VIP requested Qaris first, then by full 114-surah coverage
      mapped.sort((a, b) => {
        if (a.vipRank !== b.vipRank) return a.vipRank - b.vipRank;
        return b.surahTotal - a.surahTotal;
      });

      return NextResponse.json({
        source: "MP3Quran.net Official API v3",
        count: Math.min(130, mapped.length),
        reciters: mapped.slice(0, 130),
      });
    } catch {
      return NextResponse.json({
        source: "fallback",
        count: 0,
        reciters: [],
      });
    }
  }

  // Audio Proxy Mode (CORS-safe for browser AudioContext decoding & video export)
  try {
    const rawUrl = req.nextUrl.searchParams.get("audioUrl") || "";
    if (!rawUrl) {
      return NextResponse.json({ error: "Missing audioUrl" }, { status: 400 });
    }
    const parsed = new URL(rawUrl);
    if (
      (parsed.protocol !== "https:" && parsed.protocol !== "http:") ||
      !isAllowedAudioHost(parsed.hostname)
    ) {
      return NextResponse.json({ error: "Audio host not allowed" }, { status: 403 });
    }

    const upstream = await fetch(parsed.toString(), {
      headers: { "User-Agent": "WamdaQuranStudio/77.0" },
    });
    if (!upstream.ok) {
      return NextResponse.json({ error: "Upstream audio unavailable" }, { status: 502 });
    }

    const buf = await upstream.arrayBuffer();
    return new NextResponse(buf, {
      status: 200,
      headers: {
        "Content-Type": upstream.headers.get("content-type") || "audio/mpeg",
        "Cache-Control": "public, max-age=86400",
      },
    });
  } catch {
    return NextResponse.json({ error: "Failed to proxy Quran audio" }, { status: 500 });
  }
}

// POST /api/quran-studio -> Fetch 100% authentic Uthmani text + Tafsir + Translation (ZERO AI)
// Supports BOTH:
//   mode: "ayah_clip"  -> Per-ayah synced audio from AlQuran.cloud
//   mode: "full_surah" -> Full Surah (or ayah subset) verbatim text paired with ANY of the Top 100+ MP3Quran Qaris
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const mode = body.mode === "full_surah" ? "full_surah" : "ayah_clip";
    const surahNum = Math.max(1, Math.min(114, Math.floor(Number(body.surah) || 1)));
    const meta = SURAH_LIST_V76[surahNum - 1];
    if (!meta) {
      return NextResponse.json({ error: "Invalid surah number" }, { status: 400 });
    }

    const fromAyah = Math.max(1, Math.min(meta.ayahs, Math.floor(Number(body.fromAyah) || 1)));
    const requestedTo = Math.max(
      fromAyah,
      Math.min(meta.ayahs, Math.floor(Number(body.toAyah) || (mode === "full_surah" ? meta.ayahs : fromAyah)))
    );
    const toAyah = mode === "full_surah" ? requestedTo : Math.min(requestedTo, fromAyah + 19);
    const ALLOWED_TRANS = ["en.sahih", "fr.hamidullah", "tr.diyanet", "id.indonesian", "ur.jalandhry"];
    const reqTrans = String(body.transEdition || "en.sahih");
    const transEdition = ALLOWED_TRANS.indexOf(reqTrans) !== -1 ? reqTrans : "en.sahih";

    if (mode === "full_surah") {
      const apiUrl = `https://api.alquran.cloud/v1/surah/${surahNum}/editions/quran-uthmani,ar.muyassar,${transEdition}`;
      const res = await fetch(apiUrl, {
        headers: { "User-Agent": "WamdaQuranStudio/77.0" },
        next: { revalidate: 86400 },
      });
      if (!res.ok) {
        return NextResponse.json(
          { error: "تعذّر الاتصال بمصدر المصحف الموثّق حالياً، يرجى المحاولة مرة أخرى." },
          { status: 502 }
        );
      }
      const json = await res.json();
      const editions = Array.isArray(json.data) ? json.data : [];
      if (editions.length < 1) {
        return NextResponse.json({ error: "لم تكتمل بيانات السورة." }, { status: 502 });
      }
      const uthmaniEd = editions[0];
      const tafsirEd = editions[1] || null;
      const enEd = editions[2] || null;
      const uthmaniAyahs = Array.isArray(uthmaniEd.ayahs) ? uthmaniEd.ayahs : [];
      const tafsirAyahs = tafsirEd && Array.isArray(tafsirEd.ayahs) ? tafsirEd.ayahs : [];
      const enAyahs = enEd && Array.isArray(enEd.ayahs) ? enEd.ayahs : [];

      const verses: Array<{
        numberInSurah: number;
        globalNumber: number;
        textUthmani: string;
        audioUrl: string;
        tafsirMuyassar: string;
        translationEn: string;
      }> = [];

      for (let i = 0; i < uthmaniAyahs.length; i++) {
        const a = uthmaniAyahs[i];
        const numInSurah = Number(a.numberInSurah || i + 1);
        if (numInSurah < fromAyah || numInSurah > toAyah) continue;
        verses.push({
          numberInSurah: numInSurah,
          globalNumber: Number(a.number || 0),
          textUthmani: separateLeadingBasmalahV85(String(a.text || ""), surahNum, numInSurah).cleanText,
          audioUrl: "",
          tafsirMuyassar: String((tafsirAyahs[i] || {}).text || "").trim(),
          translationEn: String((enAyahs[i] || {}).text || "").trim(),
        });
      }

      return NextResponse.json({
        verifiedSource: "AlQuran.cloud (Madinah Mushaf • quran-uthmani) + MP3Quran.net",
        surahNumber: surahNum,
        surahNameAr: String(uthmaniEd.name || `سورة ${meta.nameAr}`),
        surahNameEn: meta.nameEn,
        fromAyah,
        toAyah,
        verses,
      });
    }

    // Ayah-by-Ayah exact synced mode
    const reciter = isAllowedAyahReciter(String(body.reciter || ""))
      ? String(body.reciter)
      : "ar.alafasy";

    const apiUrl = `https://api.alquran.cloud/v1/surah/${surahNum}/editions/quran-uthmani,${reciter},ar.muyassar,${transEdition}`;
    const res = await fetch(apiUrl, {
      headers: { "User-Agent": "WamdaQuranStudio/77.0" },
      next: { revalidate: 86400 },
    });

    if (!res.ok) {
      return NextResponse.json(
        { error: "تعذّر الاتصال بمصدر المصحف الموثّق حالياً، يرجى المحاولة مرة أخرى." },
        { status: 502 }
      );
    }

    const json = await res.json();
    const editions = Array.isArray(json.data) ? json.data : [];
    if (editions.length < 2) {
      return NextResponse.json(
        { error: "لم تكتمل بيانات السورة من المصدر الموثّق." },
        { status: 502 }
      );
    }

    const uthmaniEd = editions[0];
    const audioEd = editions[1];
    const tafsirEd = editions[2] || null;
    const enEd = editions[3] || null;

    const uthmaniAyahs = Array.isArray(uthmaniEd.ayahs) ? uthmaniEd.ayahs : [];
    const audioAyahs = Array.isArray(audioEd.ayahs) ? audioEd.ayahs : [];
    const tafsirAyahs = tafsirEd && Array.isArray(tafsirEd.ayahs) ? tafsirEd.ayahs : [];
    const enAyahs = enEd && Array.isArray(enEd.ayahs) ? enEd.ayahs : [];

    const verses: Array<{
      numberInSurah: number;
      globalNumber: number;
      textUthmani: string;
      audioUrl: string;
      tafsirMuyassar: string;
      translationEn: string;
      isBasmalah?: boolean;
    }> = [];

    for (let i = 0; i < uthmaniAyahs.length; i++) {
      const a = uthmaniAyahs[i];
      const numInSurah = Number(a.numberInSurah || i + 1);
      if (numInSurah < fromAyah || numInSurah > toAyah) continue;

      const audioItem = audioAyahs[i] || {};
      const tafsirItem = tafsirAyahs[i] || {};
      const enItem = enAyahs[i] || {};

      const primaryAudio = typeof audioItem.audio === "string" ? audioItem.audio : "";
      const fallbackAudio =
        Array.isArray(audioItem.audioSecondary) && audioItem.audioSecondary.length > 0
          ? String(audioItem.audioSecondary[0])
          : "";

      verses.push({
        numberInSurah: numInSurah,
        globalNumber: Number(a.number || 0),
        textUthmani: separateLeadingBasmalahV85(String(a.text || ""), surahNum, numInSurah).cleanText,
        audioUrl: primaryAudio || fallbackAudio,
        tafsirMuyassar: String(tafsirItem.text || "").trim(),
        translationEn: String(enItem.text || "").trim(),
      });
    }

    if (verses.length === 0) {
      return NextResponse.json({ error: "لم يتم العثور على الآيات المطلوبة." }, { status: 404 });
    }

    // V86: Prepend the Qari's REAL spoken Basmalah audio (Global Ayah #1) when starting from Ayah 1
    // (Skip Surah 1 Al-Fatihah where Basmalah IS Ayah 1, and Surah 9 At-Tawbah which has no Basmalah)
    const wantSpokenBasmalah = body.spokenBasmalah !== false;
    if (wantSpokenBasmalah && surahNum !== 1 && surahNum !== 9 && fromAyah === 1 && verses[0].audioUrl) {
      const basmalahAudioUrl = verses[0].audioUrl.replace(/\/\d+\.mp3(\?.*)?$/, "/1.mp3");
      if (basmalahAudioUrl && basmalahAudioUrl !== verses[0].audioUrl) {
        verses.unshift({
          numberInSurah: 0,
          globalNumber: 1,
          textUthmani: "بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ",
          audioUrl: basmalahAudioUrl,
          tafsirMuyassar: "",
          translationEn: "",
          isBasmalah: true,
        });
      }
    }

    return NextResponse.json({
      verifiedSource: "AlQuran.cloud (Madinah Mushaf • quran-uthmani)",
      surahNumber: surahNum,
      surahNameAr: String(uthmaniEd.name || `سورة ${meta.nameAr}`),
      surahNameEn: meta.nameEn,
      reciter,
      fromAyah,
      toAyah,
      verses,
    });
  } catch {
    return NextResponse.json(
      { error: "حدث خطأ مؤقت أثناء جلب الآيات الموثّقة، تأكد من اتصال الإنترنت وجرب تاني." },
      { status: 500 }
    );
  }
}
