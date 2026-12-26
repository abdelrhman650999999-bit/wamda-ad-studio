// V76: Verified 114-Surah Metadata Catalog (Hafs 'an Asim / Madinah Mushaf) + Authentic Qaris + Luxury Islamic Themes
// 100% ES5-Safe TypeScript • ZERO AI Text Generation • ZERO MUSIC

export interface SurahMetaV76 {
  number: number;
  nameAr: string;
  nameEn: string;
  ayahs: number;
}

export interface QariMetaV76 {
  id: string;
  nameAr: string;
  nameEn: string;
}

export type QuranThemeIdV76 =
  | "makkah_gold"
  | "madinah_emerald"
  | "fajr_sky"
  | "mushaf_parchment"
  | "night_rain"
  | "kaaba_black";

export interface QuranThemeV76 {
  id: QuranThemeIdV76;
  labelAr: string;
  labelEn: string;
  bgTop: string;
  bgBottom: string;
  accent: string;
  accentSoft: string;
  textPrimary: string;
  textSub: string;
  isLight: boolean;
  particles: "gold" | "stars" | "rain" | "none";
}

export const QURAN_QARIS_V76: QariMetaV76[] = [
  { id: "ar.alafasy", nameAr: "مشاري راشد العفاسي", nameEn: "Mishary Alafasy" },
  { id: "ar.abdulbasitmurattal", nameAr: "عبد الباسط عبد الصمد (مرتل)", nameEn: "Abdul Basit (Murattal)" },
  { id: "ar.husary", nameAr: "محمود خليل الحصري", nameEn: "Mahmoud Al-Husary" },
  { id: "ar.minshawi", nameAr: "محمد صديق المنشاوي", nameEn: "Mohamed Al-Minshawi" },
  { id: "ar.mahermuaiqly", nameAr: "ماهر المعيقلي", nameEn: "Maher Al-Muaiqly" },
  { id: "ar.sudais", nameAr: "عبد الرحمن السديس", nameEn: "Abdul Rahman Al-Sudais" },
  { id: "ar.saoodshuraym", nameAr: "سعود الشريم", nameEn: "Saud Al-Shuraim" },
  { id: "ar.ahmedajamy", nameAr: "أحمد بن علي العجمي", nameEn: "Ahmed Al-Ajamy" },
  { id: "ar.shaatree", nameAr: "أبو بكر الشاطري", nameEn: "Abu Bakr Al-Shatri" },
];

export const QURAN_THEMES_V76: QuranThemeV76[] = [
  {
    id: "makkah_gold",
    labelAr: "ذهب الحرم الملكي",
    labelEn: "Royal Makkah Gold",
    bgTop: "#070911",
    bgBottom: "#141829",
    accent: "#e5c158",
    accentSoft: "rgba(229,193,88,0.22)",
    textPrimary: "#fcfaf2",
    textSub: "#d6c79c",
    isLight: false,
    particles: "gold",
  },
  {
    id: "madinah_emerald",
    labelAr: "الروضة الزمردية",
    labelEn: "Madinah Emerald",
    bgTop: "#031b16",
    bgBottom: "#08352b",
    accent: "#4ade80",
    accentSoft: "rgba(74,222,128,0.2)",
    textPrimary: "#f8fffc",
    textSub: "#bbf7d0",
    isLight: false,
    particles: "gold",
  },
  {
    id: "kaaba_black",
    labelAr: "ستار الكعبة الفاخر",
    labelEn: "Kaaba Kiswah Silk",
    bgTop: "#040405",
    bgBottom: "#0f0e0c",
    accent: "#d4af37",
    accentSoft: "rgba(212,175,55,0.24)",
    textPrimary: "#ffffff",
    textSub: "#e7d396",
    isLight: false,
    particles: "gold",
  },
  {
    id: "fajr_sky",
    labelAr: "سماء الفجر الهادئة",
    labelEn: "Serene Fajr Sky",
    bgTop: "#0b132b",
    bgBottom: "#2a2344",
    accent: "#f6bd60",
    accentSoft: "rgba(246,189,96,0.22)",
    textPrimary: "#ffffff",
    textSub: "#e2d9f3",
    isLight: false,
    particles: "stars",
  },
  {
    id: "night_rain",
    labelAr: "سكون الليل والمطر",
    labelEn: "Night Rain Serenity",
    bgTop: "#06101c",
    bgBottom: "#10253c",
    accent: "#7dd3fc",
    accentSoft: "rgba(125,211,252,0.2)",
    textPrimary: "#f8fafc",
    textSub: "#bae6fd",
    isLight: false,
    particles: "rain",
  },
  {
    id: "mushaf_parchment",
    labelAr: "مصحف المدينة الفاخر",
    labelEn: "Classic Mushaf Ivory",
    bgTop: "#fbf6ea",
    bgBottom: "#efe3c6",
    accent: "#9a6b1f",
    accentSoft: "rgba(154,107,31,0.18)",
    textPrimary: "#1c1710",
    textSub: "#5c4d35",
    isLight: true,
    particles: "none",
  },
];

export const QURAN_QUICK_PRESETS_V76: Array<{
  labelAr: string;
  labelEn: string;
  surah: number;
  from: number;
  to: number;
}> = [
  { labelAr: "آية الكرسي", labelEn: "Ayat Al-Kursi", surah: 2, from: 255, to: 255 },
  { labelAr: "سورة الفاتحة", labelEn: "Al-Fatihah", surah: 1, from: 1, to: 7 },
  { labelAr: "سورة الإخلاص", labelEn: "Al-Ikhlas", surah: 112, from: 1, to: 4 },
  { labelAr: "سورة الشرح", labelEn: "Ash-Sharh", surah: 94, from: 1, to: 8 },
  { labelAr: "سورة الضحى", labelEn: "Ad-Duha", surah: 93, from: 1, to: 11 },
  { labelAr: "أواخر البقرة", labelEn: "Last 2 of Al-Baqarah", surah: 2, from: 285, to: 286 },
  { labelAr: "أول سورة الملك", labelEn: "Al-Mulk (1-5)", surah: 67, from: 1, to: 5 },
  { labelAr: "سورة العصر", labelEn: "Al-Asr", surah: 103, from: 1, to: 3 },
];

export function toArabicIndicDigitsV76(num: number): string {
  const digits = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];
  const s = String(Math.max(0, Math.floor(num)));
  let out = "";
  for (let i = 0; i < s.length; i++) {
    const code = s.charCodeAt(i) - 48;
    out += code >= 0 && code <= 9 ? digits[code] : s[i];
  }
  return out;
}

export function getQuranThemeV76(id: QuranThemeIdV76): QuranThemeV76 {
  for (let i = 0; i < QURAN_THEMES_V76.length; i++) {
    if (QURAN_THEMES_V76[i].id === id) return QURAN_THEMES_V76[i];
  }
  return QURAN_THEMES_V76[0];
}

// Complete Verified 114 Surahs of the Holy Quran (Hafs 'an Asim)
export const SURAH_LIST_V76: SurahMetaV76[] = [
  { number: 1, nameAr: "الفاتحة", nameEn: "Al-Fatihah", ayahs: 7 },
  { number: 2, nameAr: "البقرة", nameEn: "Al-Baqarah", ayahs: 286 },
  { number: 3, nameAr: "آل عمران", nameEn: "Aal-E-Imran", ayahs: 200 },
  { number: 4, nameAr: "النساء", nameEn: "An-Nisa", ayahs: 176 },
  { number: 5, nameAr: "المائدة", nameEn: "Al-Ma'idah", ayahs: 120 },
  { number: 6, nameAr: "الأنعام", nameEn: "Al-An'am", ayahs: 165 },
  { number: 7, nameAr: "الأعراف", nameEn: "Al-A'raf", ayahs: 206 },
  { number: 8, nameAr: "الأنفال", nameEn: "Al-Anfal", ayahs: 75 },
  { number: 9, nameAr: "التوبة", nameEn: "At-Tawbah", ayahs: 129 },
  { number: 10, nameAr: "يونس", nameEn: "Yunus", ayahs: 109 },
  { number: 11, nameAr: "هود", nameEn: "Hud", ayahs: 123 },
  { number: 12, nameAr: "يوسف", nameEn: "Yusuf", ayahs: 111 },
  { number: 13, nameAr: "الرعد", nameEn: "Ar-Ra'd", ayahs: 43 },
  { number: 14, nameAr: "إبراهيم", nameEn: "Ibrahim", ayahs: 52 },
  { number: 15, nameAr: "الحجر", nameEn: "Al-Hijr", ayahs: 99 },
  { number: 16, nameAr: "النحل", nameEn: "An-Nahl", ayahs: 128 },
  { number: 17, nameAr: "الإسراء", nameEn: "Al-Isra", ayahs: 111 },
  { number: 18, nameAr: "الكهف", nameEn: "Al-Kahf", ayahs: 110 },
  { number: 19, nameAr: "مريم", nameEn: "Maryam", ayahs: 98 },
  { number: 20, nameAr: "طه", nameEn: "Ta-Ha", ayahs: 135 },
  { number: 21, nameAr: "الأنبياء", nameEn: "Al-Anbiya", ayahs: 112 },
  { number: 22, nameAr: "الحج", nameEn: "Al-Hajj", ayahs: 78 },
  { number: 23, nameAr: "المؤمنون", nameEn: "Al-Mu'minun", ayahs: 118 },
  { number: 24, nameAr: "النور", nameEn: "An-Nur", ayahs: 64 },
  { number: 25, nameAr: "الفرقان", nameEn: "Al-Furqan", ayahs: 77 },
  { number: 26, nameAr: "الشعراء", nameEn: "Ash-Shu'ara", ayahs: 227 },
  { number: 27, nameAr: "النمل", nameEn: "An-Naml", ayahs: 93 },
  { number: 28, nameAr: "القصص", nameEn: "Al-Qasas", ayahs: 88 },
  { number: 29, nameAr: "العنكبوت", nameEn: "Al-Ankabut", ayahs: 69 },
  { number: 30, nameAr: "الروم", nameEn: "Ar-Rum", ayahs: 60 },
  { number: 31, nameAr: "لقمان", nameEn: "Luqman", ayahs: 34 },
  { number: 32, nameAr: "السجدة", nameEn: "As-Sajdah", ayahs: 30 },
  { number: 33, nameAr: "الأحزاب", nameEn: "Al-Ahzab", ayahs: 73 },
  { number: 34, nameAr: "سبأ", nameEn: "Saba", ayahs: 54 },
  { number: 35, nameAr: "فاطر", nameEn: "Fatir", ayahs: 45 },
  { number: 36, nameAr: "يس", nameEn: "Ya-Sin", ayahs: 83 },
  { number: 37, nameAr: "الصافات", nameEn: "As-Saffat", ayahs: 182 },
  { number: 38, nameAr: "ص", nameEn: "Sad", ayahs: 88 },
  { number: 39, nameAr: "الزمر", nameEn: "Az-Zumar", ayahs: 75 },
  { number: 40, nameAr: "غافر", nameEn: "Ghafir", ayahs: 85 },
  { number: 41, nameAr: "فصلت", nameEn: "Fussilat", ayahs: 54 },
  { number: 42, nameAr: "الشورى", nameEn: "Ash-Shura", ayahs: 53 },
  { number: 43, nameAr: "الزخرف", nameEn: "Az-Zukhruf", ayahs: 89 },
  { number: 44, nameAr: "الدخان", nameEn: "Ad-Dukhan", ayahs: 59 },
  { number: 45, nameAr: "الجاثية", nameEn: "Al-Jathiyah", ayahs: 37 },
  { number: 46, nameAr: "الأحقاف", nameEn: "Al-Ahqaf", ayahs: 35 },
  { number: 47, nameAr: "محمد", nameEn: "Muhammad", ayahs: 38 },
  { number: 48, nameAr: "الفتح", nameEn: "Al-Fath", ayahs: 29 },
  { number: 49, nameAr: "الحجرات", nameEn: "Al-Hujurat", ayahs: 18 },
  { number: 50, nameAr: "ق", nameEn: "Qaf", ayahs: 45 },
  { number: 51, nameAr: "الذاريات", nameEn: "Adh-Dhariyat", ayahs: 60 },
  { number: 52, nameAr: "الطور", nameEn: "At-Tur", ayahs: 49 },
  { number: 53, nameAr: "النجم", nameEn: "An-Najm", ayahs: 62 },
  { number: 54, nameAr: "القمر", nameEn: "Al-Qamar", ayahs: 55 },
  { number: 55, nameAr: "الرحمن", nameEn: "Ar-Rahman", ayahs: 78 },
  { number: 56, nameAr: "الواقعة", nameEn: "Al-Waqi'ah", ayahs: 96 },
  { number: 57, nameAr: "الحديد", nameEn: "Al-Hadid", ayahs: 29 },
  { number: 58, nameAr: "المجادلة", nameEn: "Al-Mujadila", ayahs: 22 },
  { number: 59, nameAr: "الحشر", nameEn: "Al-Hashr", ayahs: 24 },
  { number: 60, nameAr: "الممتحنة", nameEn: "Al-Mumtahanah", ayahs: 13 },
  { number: 61, nameAr: "الصف", nameEn: "As-Saff", ayahs: 14 },
  { number: 62, nameAr: "الجمعة", nameEn: "Al-Jumu'ah", ayahs: 11 },
  { number: 63, nameAr: "المنافقون", nameEn: "Al-Munafiqun", ayahs: 11 },
  { number: 64, nameAr: "التغابن", nameEn: "At-Taghabun", ayahs: 18 },
  { number: 65, nameAr: "الطلاق", nameEn: "At-Talaq", ayahs: 12 },
  { number: 66, nameAr: "التحريم", nameEn: "At-Tahrim", ayahs: 12 },
  { number: 67, nameAr: "الملك", nameEn: "Al-Mulk", ayahs: 30 },
  { number: 68, nameAr: "القلم", nameEn: "Al-Qalam", ayahs: 52 },
  { number: 69, nameAr: "الحاقة", nameEn: "Al-Haqqah", ayahs: 52 },
  { number: 70, nameAr: "المعارج", nameEn: "Al-Ma'arij", ayahs: 44 },
  { number: 71, nameAr: "نوح", nameEn: "Nuh", ayahs: 28 },
  { number: 72, nameAr: "الجن", nameEn: "Al-Jinn", ayahs: 28 },
  { number: 73, nameAr: "المزمل", nameEn: "Al-Muzzammil", ayahs: 20 },
  { number: 74, nameAr: "المدثر", nameEn: "Al-Muddaththir", ayahs: 56 },
  { number: 75, nameAr: "القيامة", nameEn: "Al-Qiyamah", ayahs: 40 },
  { number: 76, nameAr: "الإنسان", nameEn: "Al-Insan", ayahs: 31 },
  { number: 77, nameAr: "المرسلات", nameEn: "Al-Mursalat", ayahs: 50 },
  { number: 78, nameAr: "النبأ", nameEn: "An-Naba", ayahs: 40 },
  { number: 79, nameAr: "النازعات", nameEn: "An-Nazi'at", ayahs: 46 },
  { number: 80, nameAr: "عبس", nameEn: "Abasa", ayahs: 42 },
  { number: 81, nameAr: "التكوير", nameEn: "At-Takwir", ayahs: 29 },
  { number: 82, nameAr: "الانفطار", nameEn: "Al-Infitar", ayahs: 19 },
  { number: 83, nameAr: "المطففين", nameEn: "Al-Mutaffifin", ayahs: 36 },
  { number: 84, nameAr: "الانشقاق", nameEn: "Al-Inshiqaq", ayahs: 25 },
  { number: 85, nameAr: "البروج", nameEn: "Al-Buruj", ayahs: 22 },
  { number: 86, nameAr: "الطارق", nameEn: "At-Tariq", ayahs: 17 },
  { number: 87, nameAr: "الأعلى", nameEn: "Al-A'la", ayahs: 19 },
  { number: 88, nameAr: "الغاشية", nameEn: "Al-Ghashiyah", ayahs: 26 },
  { number: 89, nameAr: "الفجر", nameEn: "Al-Fajr", ayahs: 30 },
  { number: 90, nameAr: "البلد", nameEn: "Al-Balad", ayahs: 20 },
  { number: 91, nameAr: "الشمس", nameEn: "Ash-Shams", ayahs: 15 },
  { number: 92, nameAr: "الليل", nameEn: "Al-Layl", ayahs: 21 },
  { number: 93, nameAr: "الضحى", nameEn: "Ad-Duha", ayahs: 11 },
  { number: 94, nameAr: "الشرح", nameEn: "Ash-Sharh", ayahs: 8 },
  { number: 95, nameAr: "التين", nameEn: "At-Tin", ayahs: 8 },
  { number: 96, nameAr: "العلق", nameEn: "Al-Alaq", ayahs: 19 },
  { number: 97, nameAr: "القدر", nameEn: "Al-Qadr", ayahs: 5 },
  { number: 98, nameAr: "البينة", nameEn: "Al-Bayyinah", ayahs: 8 },
  { number: 99, nameAr: "الزلزلة", nameEn: "Az-Zalzalah", ayahs: 8 },
  { number: 100, nameAr: "العاديات", nameEn: "Al-Adiyat", ayahs: 11 },
  { number: 101, nameAr: "القارعة", nameEn: "Al-Qari'ah", ayahs: 11 },
  { number: 102, nameAr: "التكاثر", nameEn: "At-Takathur", ayahs: 8 },
  { number: 103, nameAr: "العصر", nameEn: "Al-Asr", ayahs: 3 },
  { number: 104, nameAr: "الهمزة", nameEn: "Al-Humazah", ayahs: 9 },
  { number: 105, nameAr: "الفيل", nameEn: "Al-Fil", ayahs: 5 },
  { number: 106, nameAr: "قريش", nameEn: "Quraysh", ayahs: 4 },
  { number: 107, nameAr: "الماعون", nameEn: "Al-Ma'un", ayahs: 7 },
  { number: 108, nameAr: "الكوثر", nameEn: "Al-Kawthar", ayahs: 3 },
  { number: 109, nameAr: "الكافرون", nameEn: "Al-Kafirun", ayahs: 6 },
  { number: 110, nameAr: "النصر", nameEn: "An-Nasr", ayahs: 3 },
  { number: 111, nameAr: "المسد", nameEn: "Al-Masad", ayahs: 5 },
  { number: 112, nameAr: "الإخلاص", nameEn: "Al-Ikhlas", ayahs: 4 },
  { number: 113, nameAr: "الفلق", nameEn: "Al-Falaq", ayahs: 5 },
  { number: 114, nameAr: "الناس", nameEn: "An-Nas", ayahs: 6 },
];
