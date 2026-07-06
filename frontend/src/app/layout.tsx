import type { Metadata } from "next";
import { Inter, Outfit } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-body",
  subsets: ["latin"],
  display: "swap",
});

const outfit = Outfit({
  variable: "--font-heading",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "SkyMind AI | Enterprise Airline Intelligence Platform",
  description:
    "AI-powered aviation operations platform delivering real-time flight tracking, predictive analytics, intelligent dashboards, and ML-driven decision support for modern airlines.",
  keywords: [
    "airline intelligence",
    "aviation AI",
    "flight tracking",
    "predictive analytics",
    "airline operations",
    "SkyMind AI",
  ],
  authors: [{ name: "SkyMind AI" }],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`dark ${inter.variable} ${outfit.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-midnight text-slate-100 font-body">
        {children}
      </body>
    </html>
  );
}
