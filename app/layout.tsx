import type { Metadata, Viewport } from "next";
import { Sora } from "next/font/google";

import Header from "@/components/Header";
import Nav from "@/components/Nav";
import TopLeftGlow from "@/components/TopLeftGlow";
import { seo, site } from "@/lib/data";

import "./globals.css";

const sora = Sora({
  subsets: ["latin"],
  variable: "--font-sora-family",
  // No `weight` list: Sora is a variable font, so one file covers every weight (instead of 8 files).
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(seo.url),
  title: seo.title,
  description: seo.description,
  keywords: ["Nikhil Patil", "web developer", "wordpress developer", "woocommerce", "elementor", "php", "navi mumbai"],
  authors: [{ name: site.fullName }],
  openGraph: {
    type: "website",
    url: "/",
    siteName: site.name,
    title: seo.title,
    description: seo.description,
    locale: "en_IN",
    images: [{ url: seo.image, width: 1200, height: 630, alt: seo.title }],
  },
  twitter: { card: "summary_large_image", title: seo.title, description: seo.description, images: [seo.image] },
};

export const viewport: Viewport = {
  themeColor: "#facc15",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${sora.variable} font-sora bg-site text-primary relative`}>
        <TopLeftGlow />
        <Nav />
        <Header />
        {children}
      </body>
    </html>
  );
}
