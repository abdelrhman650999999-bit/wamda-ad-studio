import type { Metadata, Viewport } from "next";
import { Cairo, Amiri } from "next/font/google";
import Script from "next/script";
import "./globals.css";

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  weight: ["400", "600", "700", "800", "900"],
  display: "swap",
  variable: "--font-cairo",
});

const amiri = Amiri({
  subsets: ["arabic", "latin"],
  weight: ["400", "700"],
  display: "swap",
  variable: "--font-amiri",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://wamda-ad-studio.vercel.app"),
  title: "ومضة ستوديو 4.0 — استوديو الإعلانات والمونتاج والمستندات والهوية البصرية",
  description:
    "ومضة ستوديو 4.0 (100 مرحلة مكتملة): منصة ذكاء اصطناعي متكاملة من الموبايل لصناعة الإعلانات، المونتاج بدون موسيقى، فيديوهات القرآن الكريم، الخرائط الذهنية، الفواتير، وتحليل المنافسين.",
  keywords: [
    "ومضة ستوديو",
    "Wamda Ad Studio",
    "صناعة إعلانات بالذكاء الاصطناعي",
    "مونتاج بدون موسيقى",
    "تصميم ريلز قرآن كريم",
    "سيرة ذاتية ATS",
    "خرائط ذهنية",
  ],
  manifest: "/manifest.json",
  openGraph: {
    type: "website",
    locale: "ar_EG",
    url: "https://wamda-ad-studio.vercel.app",
    siteName: "ومضة ستوديو 4.0",
    title: "ومضة ستوديو 4.0 — استوديو الإعلانات والمونتاج والمحتوى من الموبايل",
    description:
      "اصنع إعلانات احترافية، ريلز بدون موسيقى، بطاقات قرآن، سلايدز، فواتير PDF، وتحليل منافسين من موبايلك في دقائق.",
    images: [{ url: "/icon-512.png", width: 512, height: 512, alt: "Wamda Ad Studio 4.0" }],
  },
  twitter: {
    card: "summary",
    title: "ومضة ستوديو 4.0",
    description:
      "استوديو ذكاء اصطناعي متكامل لصناعة الإعلانات والمونتاج والمستندات من الموبايل — بدون موسيقى.",
    images: ["/icon-512.png"],
  },
  icons: {
    icon: [
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: "/icon-512.png",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "ومضة 4.0",
  },
};

export const viewport: Viewport = {
  themeColor: "#05060a",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
};

const WAMDA_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "Wamda Ad Studio 4.0",
  alternateName: "ومضة ستوديو 4.0",
  applicationCategory: "BusinessApplication",
  operatingSystem: "Android, Web, iOS",
  url: "https://wamda-ad-studio.vercel.app",
  inLanguage: ["ar", "en"],
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "EGP",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl" className={`${cairo.variable} ${amiri.variable}`}>
      <body className="font-cairo antialiased min-h-screen bg-[#05060a] text-white selection:bg-amber-400/30 selection:text-amber-100">
        {children}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(WAMDA_JSON_LD) }}
        />
        <Script id="wamda-sw-register" strategy="afterInteractive">
          {`if ("serviceWorker" in navigator) { window.addEventListener("load", function() { navigator.serviceWorker.register("/sw.js").catch(function() {}); }); }`}
        </Script>
      </body>
    </html>
  );
}
