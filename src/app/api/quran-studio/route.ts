import { NextRequest, NextResponse } from "next/server";
import { SURAH_LIST_V76, QURAN_QARIS_V76 } from "@/lib/quranCatalogV76";

export const maxDuration = 30;

// Strict audio proxy allowlist (ONLY official authentic Quran recitation CDNs)
const ALLOWED_AUDIO_HOSTS = [
  "cdn.islamic.network",
  "everyayah.com",
  "www.everyayah.com",
  "verses.quran.com",
];

function isAllowedReciter(id: string): boolean {
  for (let i = 0; i < QURAN_QARIS_V76.length; i++) {
    if (QURAN_QARIS_V76[i].id === id) return true;
  }
  return false;
}

// GET /api/quran-studio?audioUrl=... -> CORS-safe proxy for authentic Qari MP3 streams
export async function GET(req: NextRequest) {
  try {
    const rawUrl = req.nextUrl.searchParams.get("audioUrl") || "";
    if (!rawUrl) {
      return NextResponse.json({ error: "Missing audioUrl" }, { status: 400 });
    }
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== "https:" || ALLOWED_AUDIO_HOSTS.indexOf(parsed.hostname) === -1) {
      return NextResponse.json({ error: "Audio host not allowed" }, { status: 403 });
    }

    const upstream = await fetch(parsed.toString(), {
      headers: { "User-Agent": "WamdaQuranStudio/76.0" },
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

// POST /api/quran-studio -> Fetch 100% authentic Uthmani text + real Qari audio + Tafsir Al-Muyassar + Sahih International
// ZERO AI generation — every letter & diacritic comes verbatim from AlQuran.cloud verified Mushaf editions
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const surahNum = Math.max(1, Math.min(114, Math.floor(Number(body.surah) || 1)));
    const meta = SURAH_LIST_V76[surahNum - 1];
    if (!meta) {
      return NextResponse.json({ error: "Invalid surah number" }, { status: 400 });
    }

    const fromAyah = Math.max(1, Math.min(meta.ayahs, Math.floor(Number(body.fromAyah) || 1)));
    const requestedTo = Math.max(fromAyah, Math.min(meta.ayahs, Math.floor(Number(body.toAyah) || fromAyah)));
    // Cap at 15 ayahs per clip for smooth mobile video rendering & memory safety
    const toAyah = Math.min(requestedTo, fromAyah + 14);

    const reciter = isAllowedReciter(String(body.reciter || ""))
      ? String(body.reciter)
      : "ar.alafasy";

    const apiUrl = `https://api.alquran.cloud/v1/surah/${surahNum}/editions/quran-uthmani,${reciter},ar.muyassar,en.sahih`;
    const res = await fetch(apiUrl, {
      headers: { "User-Agent": "WamdaQuranStudio/76.0" },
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
        textUthmani: String(a.text || "").trim(),
        audioUrl: primaryAudio || fallbackAudio,
        tafsirMuyassar: String(tafsirItem.text || "").trim(),
        translationEn: String(enItem.text || "").trim(),
      });
    }

    if (verses.length === 0) {
      return NextResponse.json({ error: "لم يتم العثور على الآيات المطلوبة." }, { status: 404 });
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
