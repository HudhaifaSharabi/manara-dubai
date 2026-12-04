import type { Metadata } from "next";
import {
  Cormorant_Garamond,
  Plus_Jakarta_Sans,
  Amiri,
  IBM_Plex_Sans_Arabic,
} from "next/font/google";
import "./globals.css";
import { LanguageProvider } from "./context/LanguageContext";
import { CurrencyProvider } from "./context/CurrencyContext";
import { PortfolioProvider } from "./context/PortfolioContext";
import { SmoothScrollProvider } from "./components/providers/SmoothScrollProvider";

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  style: ["normal", "italic"],
});

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

const amiri = Amiri({
  variable: "--font-amiri",
  subsets: ["arabic"],
  weight: ["400", "700"],
});

const ibmArabic = IBM_Plex_Sans_Arabic({
  variable: "--font-ibm-arabic",
  subsets: ["arabic"],
  weight: ["300", "400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "MANARA | Dubai Architectural Residences & 360° Private Estates",
  description:
    "Curated ultra-luxury residences across Palm Jumeirah, Downtown Dubai, and Emirates Hills—experienced through bespoke 360° spatial immersion.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" dir="ltr" suppressHydrationWarning>
      <body
        className={`${cormorant.variable} ${plusJakarta.variable} ${amiri.variable} ${ibmArabic.variable} antialiased bg-espresso text-espresso`}
      >
        <LanguageProvider>
          <CurrencyProvider>
            <PortfolioProvider>
              <SmoothScrollProvider>{children}</SmoothScrollProvider>
            </PortfolioProvider>
          </CurrencyProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
