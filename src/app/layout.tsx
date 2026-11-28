import type { Metadata, Viewport } from "next";
import { Inter, Literata, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { getPublicSiteUrl, getSiteName } from "@/lib/env";
import { ConsentAnalytics } from "@/components/ConsentAnalytics";

const inter = Inter({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const literata = Literata({
  variable: "--font-literata",
  subsets: ["latin"],
});

const siteUrl = getPublicSiteUrl();
const siteName = getSiteName();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${siteName} — An ethical thought experiment`,
    template: `%s · ${siteName}`,
  },
  description:
    "An interactive ethical thought experiment: choose the Earth of your next birth, then discover which life you may receive. Anonymous, reflective, and free of login.",
  openGraph: {
    type: "website",
    locale: "en_GB",
    url: siteUrl,
    siteName,
    title: `${siteName} — An ethical thought experiment`,
    description:
      "Imagine your next birth. Choose an Earth. Discover which life you might receive.",
  },
  twitter: {
    card: "summary_large_image",
    title: `${siteName} — An ethical thought experiment`,
    description:
      "Imagine your next birth. Choose an Earth. Discover which life you might receive.",
  },
  robots: {
    index: true,
    follow: true,
  },
  alternates: {
    canonical: siteUrl,
  },
};

export const viewport: Viewport = {
  themeColor: "#0c0a14",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${inter.variable} ${jetbrainsMono.variable} ${literata.variable} font-sans antialiased`}
      >
        {children}
        <ConsentAnalytics />
      </body>
    </html>
  );
}
