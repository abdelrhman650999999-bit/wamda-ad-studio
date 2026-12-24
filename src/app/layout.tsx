import type { Metadata } from "next";
import { Cairo } from "next/font/google";
import "./globals.css";

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  weight: ["400", "600", "700", "800", "900"],
  variable: "--font-cairo",
});

export const metadata: Metadata = {
  title: "ومضة ستوديو — مصنع الإعلانات الذكي للمتاجر الإلكترونية",
  description: "حوّل صورة منتجك إلى حملة إعلانية كاملة بالذكاء الاصطناعي في ثوانٍ.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl" className={cairo.variable}>
      <body className="font-cairo antialiased min-h-screen">{children}</body>
    </html>
  );
}
