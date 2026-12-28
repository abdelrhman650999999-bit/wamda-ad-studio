import { NextRequest, NextResponse } from "next/server";
import { SURAH_LIST_V76 } from "@/lib/quranCatalogV76";

export const maxDuration = 30;

// 16 100%-Verified EveryAyah Ayah-by-Ayah Reciters (ALL 114 Surahs + 001001.mp3 Basmalah guaranteed)
export const EVERYAYAH_QARIS_50: Array<{
  id: string;
  folder: string;
  nameAr: string;
  nameEn: string;
}> = [
  { id: "alafasy", folder: "Alafasy_128kbps", nameAr: "مشاري راشد العفاسي", nameEn: "Mishary Alafasy" },
  { id: "husary", folder: "Husary_128kbps", nameAr: "محمود خليل الحصري", nameEn: "Mahmoud Al-Husary" },
  { id: "minshawi", folder: "Minshawy_Murattal_128kbps", nameAr: "محمد صديق المنشاوي", nameEn: "Al-Minshawi" },
  { id: "abdulbasit", folder: "Abdul_Basit_Murattal_192kbps", nameAr: "عبد الباسط عبد الصمد", nameEn: "Abdul Basit" },
  { id: "muaiqly", folder: "MaherAlMuaiqly128kbps", nameAr: "ماهر المعيقلي", nameEn: "Maher Al-Muaiqly" },
  { id: "dosari", folder: "Yasser_Ad-Dussary_128kbps", nameAr: "ياسر الدوسري", nameEn: "Yasser Al-Dosari" },
  { id: "qatami", folder: "Nasser_Alqatami_128kbps", nameAr: "ناصر القطامي", nameEn: "Nasser Al-Qatami" },
  { id: "ghamadi", folder: "Ghamadi_40kbps", nameAr: "سعد الغامدي", nameEn: "Saad Al-Ghamdi" },
  { id: "sudais", folder: "Abdurrahmaan_As-Sudais_192kbps", nameAr: "عبد الرحمن السديس", nameEn: "Al-Sudais" },
  { id: "shuraim", folder: "Saood_ash-Shuraym_128kbps", nameAr: "سعود الشريم", nameEn: "Saud Al-Shuraim" },
  { id: "fares", folder: "Fares_Abbad_64kbps", nameAr: "فارس عباد", nameEn: "Fares Abbad" },
  { id: "shatri", folder: "Abu_Bakr_Ash-Shaatree_128kbps", nameAr: "أبو بكر الشاطري", nameEn: "Abu Bakr Al-Shatri" },
  { id: "ajamy", folder: "ahmed_ibn_ali_al_ajamy_128kbps", nameAr: "أحمد بن علي العجمي", nameEn: "Ahmed Al-Ajamy" },
  { id: "hudhaify", folder: "Hudhaify_128kbps", nameAr: "علي الحذيفي", nameEn: "Ali Al-Hudhaify" },
  { id: "ayyoub", folder: "Muhammad_Ayyoub_128kbps", nameAr: "محمد أيوب", nameEn: "Muhammad Ayyub" },
  { id: "jibreel", folder: "Muhammad_Jibreel_128kbps", nameAr: "محمد جبريل", nameEn: "Muhammad Jibreel" },
];

const BASMALAH_TRANS: Record<string, string> = {
  "en.sahih": "In the name of Allah, the Entirely Merciful, the Especially Merciful.",
  "fr.hamidullah": "Au nom d'Allah, le Tout Miséricordieux, le Très Miséricordieux.",
  "tr.diyanet": "Rahmân ve Rahîm olan Allah'ın adıyla.",
  "id.indonesian": "Dengan menyebut nama Allah Yang Maha Pemurah lagi Maha Penyayang.",
  "ur.jalandhry": "شروع اللہ کے نام سے جو بڑا مہربان نہایت رحم والا ہے۔",
};

function pad3(n: number): string {
  return String(n).padStart(3, "0");
}

// v6.0 Fix: Normalize Uthmani Alif Wasla (ٱ), Tatweel (ـ), Farsi Yeh (ی), BOM, and all diacritics
// so leading Basmalah is ALWAYS cleanly stripped from Ayah 1 (zero duplicate Basmalah!).
function stripLeadingBasmalahClean(raw: string, surahNum: number, ayahNum: number): string {
  const txt = raw.replace(/^\uFEFF/, "").trim();
  if (surahNum === 1 || surahNum === 9 || ayahNum !== 1) return txt;

  const cleanProbe = txt
    .replace(/[\u0610-\u061A\u0640\u064B-\u065F\u0670\u06D6-\u06ED\uFEFF]/g, "")
    .replace(/\u0671/g, "ا")
    .replace(/[\u06CC\u0649]/g, "ي")
    .replace(/\s+/g, " ")
    .trim();

  if (cleanProbe.startsWith("بسم الله الرحمن الرحيم")) {
    const words = txt.split(/\s+/);
    if (words.length > 4) {
      return words.slice(4).join(" ").trim();
    }
  }
  return txt;
}

function isAllowedAudioHost(hostname: string): boolean {
  const h = hostname.toLowerCase();
  return (
    h === "everyayah.com" ||
    h === "www.everyayah.com" ||
    h === "cdn.islamic.network" ||
    h === "verses.quran.com" ||
    h === "mp3quran.net" ||
    h.endsWith(".mp3quran.net")
  );
}

export async function GET(req: NextRequest) {
  const action = req.nextUrl.searchParams.get("action") || "";

  // Verified Quran Search (ZERO AI)
  if (action === "search") {
    const q = (req.nextUrl.searchParams.get("q") || "").trim();
    if (!q || q.length < 2) return NextResponse.json({ matches: [] });
    try {
      const apiUrl = `https://api.alquran.cloud/v1/search/${encodeURIComponent(q)}/all/quran-simple-clean`;
      const res = await fetch(apiUrl, {
        headers: { "User-Agent": "WamdaQuranStudio/6.0" },
        next: { revalidate: 3600 },
      });
      if (!res.ok) return NextResponse.json({ matches: [] });
      const json = await res.json();
      const rawMatches = json?.data?.matches && Array.isArray(json.data.matches) ? json.data.matches : [];
      const matches = rawMatches.slice(0, 18).map((m: Record<string, unknown>) => {
        const sObj = (m.surah as Record<string, unknown>) || {};
        return {
          surahNumber: Number(sObj.number || 1),
          surahNameAr: String(sObj.name || ""),
          numberInSurah: Number(m.numberInSurah || 1),
          text: String(m.text || "").slice(0, 160),
        };
      });
      return NextResponse.json({ matches, count: rawMatches.length });
    } catch {
      return NextResponse.json({ matches: [] });
    }
  }

  if (action === "reciters") {
    return NextResponse.json({
      source: "EveryAyah Verified 114-Surah Synced Qaris",
      count: EVERYAYAH_QARIS_50.length,
      reciters: EVERYAYAH_QARIS_50,
    });
  }

  // CORS-Safe Audio Proxy for guaranteed browser AudioContext decoding & MP4 export
  try {
    const rawUrl = req.nextUrl.searchParams.get("audioUrl") || "";
    if (!rawUrl) return NextResponse.json({ error: "Missing audioUrl" }, { status: 400 });
    const parsed = new URL(rawUrl);
    if ((parsed.protocol !== "https:" && parsed.protocol !== "http:") || !isAllowedAudioHost(parsed.hostname)) {
      return NextResponse.json({ error: "Audio host not allowed" }, { status: 403 });
    }
    const upstream = await fetch(parsed.toString(), {
      headers: { "User-Agent": "WamdaQuranStudio/6.0" },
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

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const surahNum = Math.max(1, Math.min(114, Math.floor(Number(body.surah) || 94)));
    const meta = SURAH_LIST_V76[surahNum - 1];
    if (!meta) return NextResponse.json({ error: "Invalid surah" }, { status: 400 });

    const fromAyah = Math.max(1, Math.min(meta.ayahs, Math.floor(Number(body.fromAyah) || 1)));
    const requestedTo = Math.max(fromAyah, Math.min(meta.ayahs, Math.floor(Number(body.toAyah) || fromAyah)));
    const toAyah = Math.min(requestedTo, fromAyah + 29);

    const ALLOWED_TRANS = ["en.sahih", "fr.hamidullah", "tr.diyanet", "id.indonesian", "ur.jalandhry"];
    const reqTrans = String(body.transEdition || "en.sahih");
    const transEdition = ALLOWED_TRANS.includes(reqTrans) ? reqTrans : "en.sahih";

    const qariId = String(body.reciter || "alafasy");
    const qari = EVERYAYAH_QARIS_50.find((q) => q.id === qariId) || EVERYAYAH_QARIS_50[0];

    // Fetch verbatim Madinah Mushaf Uthmani + Al-Muyassar Tafsir + Full Authentic Translation
    const apiUrl = `https://api.alquran.cloud/v1/surah/${surahNum}/editions/quran-uthmani,ar.muyassar,${transEdition}`;
    const res = await fetch(apiUrl, {
      headers: { "User-Agent": "WamdaQuranStudio/6.0" },
      next: { revalidate: 86400 },
    });
    if (!res.ok) {
      return NextResponse.json(
        { error: "تعذّر الاتصال بمصدر المصحف الموثّق حالياً، جرب مرة أخرى." },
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
    const transEd = editions[2] || null;

    const uthmaniAyahs = Array.isArray(uthmaniEd.ayahs) ? uthmaniEd.ayahs : [];
    const tafsirAyahs = tafsirEd && Array.isArray(tafsirEd.ayahs) ? tafsirEd.ayahs : [];
    const transAyahs = transEd && Array.isArray(transEd.ayahs) ? transEd.ayahs : [];

    const verses: Array<{
      numberInSurah: number;
      globalNumber: number;
      textUthmani: string;
      audioUrl: string;
      tafsirMuyassar: string;
      translationEn: string;
      isBasmalah?: boolean;
    }> = [];

    // Guaranteed Dedicated Basmalah Slide + Spoken Audio (001001.mp3) whenever starting from Ayah 1 (except Al-Fatiha & At-Tawbah)
    const wantBasmalah = body.spokenBasmalah !== false;
    if (wantBasmalah && fromAyah === 1 && surahNum !== 1 && surahNum !== 9) {
      verses.push({
        numberInSurah: 0,
        globalNumber: 1,
        textUthmani: "بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ",
        audioUrl: `https://everyayah.com/data/${qari.folder}/001001.mp3`,
        tafsirMuyassar: "أبدأ قراءتي مستعيناً بالله تعالى، الرحمن الرحيم.",
        translationEn: BASMALAH_TRANS[transEdition] || BASMALAH_TRANS["en.sahih"],
        isBasmalah: true,
      });
    }

    for (let i = 0; i < uthmaniAyahs.length; i++) {
      const a = uthmaniAyahs[i];
      const numInSurah = Number(a.numberInSurah || i + 1);
      if (numInSurah < fromAyah || numInSurah > toAyah) continue;

      const exactAudioUrl = `https://everyayah.com/data/${qari.folder}/${pad3(surahNum)}${pad3(numInSurah)}.mp3`;
      verses.push({
        numberInSurah: numInSurah,
        globalNumber: Number(a.number || 0),
        textUthmani: stripLeadingBasmalahClean(String(a.text || ""), surahNum, numInSurah),
        audioUrl: exactAudioUrl,
        tafsirMuyassar: String((tafsirAyahs[i] || {}).text || "").trim(),
        translationEn: String((transAyahs[i] || {}).text || "").trim(),
      });
    }

    if (verses.length === 0) {
      return NextResponse.json({ error: "لم يتم العثور على الآيات المطلوبة." }, { status: 404 });
    }

    return NextResponse.json({
      verifiedSource: "AlQuran.cloud (Madinah Mushaf) + EveryAyah Exact Sync",
      surahNumber: surahNum,
      surahNameAr: String(uthmaniEd.name || `سورة ${meta.nameAr}`),
      surahNameEn: meta.nameEn,
      reciter: qari.id,
      reciterNameAr: qari.nameAr,
      reciterNameEn: qari.nameEn,
      fromAyah,
      toAyah,
      verses,
    });
  } catch {
    return NextResponse.json(
      { error: "حدث خطأ مؤقت أثناء جلب الآيات الموثّقة، تأكد من الاتصال وجرب تاني." },
      { status: 500 }
    );
  }
}
