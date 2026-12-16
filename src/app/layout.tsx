import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "LabaCepat — Smart Financial Co-Pilot & Etalase Digital UMKM",
  description:
    "Hitung HPP akurat, simulasi komisi delivery, catat arus kas bahasa santai dengan AI, dan buka etalase WhatsApp tanpa potongan komisi.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={inter.variable}>
      <body>{children}</body>
    </html>
  );
}
