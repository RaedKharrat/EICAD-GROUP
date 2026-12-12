import type { Metadata } from "next";
import { ViewTransition } from "react";
import { Inter, Outfit } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import WhatsAppButton from "@/components/WhatsAppButton";
import SmoothScroll from "@/components/SmoothScroll";
import RevealObserver from "@/components/RevealObserver";
import { getSiteSettings, whatsappNumbers } from "@/lib/settingsApi";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const outfit = Outfit({ subsets: ["latin"], variable: "--font-outfit", display: "swap" });

export async function generateMetadata(): Promise<Metadata> {
  const { company } = await getSiteSettings();
  return {
    title: `${company.name} | Architecture, interiors and construction`,
    description: company.description,
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = await getSiteSettings();
  return (
    <html
      lang="en"
      className={`${inter.variable} ${outfit.variable}`}
      // Scripts below set data-* flags on <html> before React hydrates
      suppressHydrationWarning
    >
      <body>
        {/* Hide scroll-reveal targets from first paint (no flash before they animate in) */}
        <Script id="reveal-flag" strategy="beforeInteractive">
          {"document.documentElement.dataset.js='1'"}
        </Script>
        <SmoothScroll />
        <RevealObserver />
        <Navbar />
        {/* Crossfades page content on every route change */}
        <ViewTransition default="page-fade">
          <main>{children}</main>
        </ViewTransition>
        <Footer />
        <WhatsAppButton phones={whatsappNumbers(settings)} />
      </body>
    </html>
  );
}
