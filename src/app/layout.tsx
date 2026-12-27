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
  title: "ومضة ستوديو 3.0 PRO — استوديو الإعلانات والمونتاج وصناعة المحتوى",
  description:
    "ومضة ستوديو 3.0 PRO: منصة ذكاء اصطناعي متكاملة لصناعة الإعلانات، المونتاج السينمائي، فيديوهات القرآن الكريم، والعروض التقديمية من الموبايل — بدون موسيقى.",
  manifest: "/manifest.json",
  openGraph: {
    type: "website",
    locale: "ar_EG",
    url: "https://wamda-ad-studio.vercel.app",
    siteName: "ومضة ستوديو 3.0 PRO",
    title: "ومضة ستوديو 3.0 PRO — استوديو الإعلانات والمونتاج بالذكاء الاصطناعي",
    description:
      "اصنع إعلانات احترافية، مونتاج سينمائي، ريلز قرآن كريم، وعروض تقديمية من موبايلك في ثوانٍ — بدون موسيقى.",
    images: [{ url: "/icon-512.png", width: 512, height: 512, alt: "Wamda Ad Studio 3.0" }],
  },
  twitter: {
    card: "summary",
    title: "ومضة ستوديو 3.0 PRO",
    description:
      "استوديو ذكاء اصطناعي متكامل لصناعة الإعلانات والمونتاج والمحتوى من الموبايل — بدون موسيقى.",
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
    title: "ومضة 3.0",
  },
};

export const viewport: Viewport = {
  themeColor: "#05060a",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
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
        <Script id="wamda-sw-register" strategy="afterInteractive">
          {`if ("serviceWorker" in navigator) { window.addEventListener("load", function() { navigator.serviceWorker.register("/sw.js").catch(function() {}); }); }`}
        </Script>
      </body>
    </html>
  );
}
