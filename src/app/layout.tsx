import type { Metadata, Viewport } from "next";
import { Cairo, Amiri } from "next/font/google";
import Script from "next/script";
import "./globals.css";

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  weight: ["400", "600", "700", "800", "900"],
  variable: "--font-cairo",
});

const amiri = Amiri({
  subsets: ["arabic", "latin"],
  weight: ["400", "700"],
  variable: "--font-amiri",
});

export const metadata: Metadata = {
  title: "ومضة ستوديو PRO — استوديو الأنيميشن السينمائي والقرآن والإعلانات",
  description:
    "استوديو صناعة المحتوى الذكي V90: أنيميشن سينمائي 3D بالذكاء الاصطناعي، فيديوهات القرآن الكريم، ومونتاج وإعلانات احترافية بدون موسيقى.",
  manifest: "/manifest.json",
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
    title: "ومضة ستوديو",
  },
};

export const viewport: Viewport = {
  themeColor: "#070510",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl" className={`${cairo.variable} ${amiri.variable}`}>
      <body className="font-cairo antialiased min-h-screen bg-[#070510] text-white">
        {children}
        <Script id="wamda-sw-register" strategy="afterInteractive">
          {`if ("serviceWorker" in navigator) { window.addEventListener("load", function() { navigator.serviceWorker.register("/sw.js").catch(function() {}); }); }`}
        </Script>
      </body>
    </html>
  );
}
