import type { Metadata } from "next";
import { JetBrains_Mono } from "next/font/google";
import "./globals.css";
import CookieConsent from "@/components/CookieConsent";
import { siteConfig } from "@/lib/site";

const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  weight: ["400", "500", "700", "800"],
});

export const metadata: Metadata = {
  title: "Repo Explainer",
  description:
    "Paste a GitHub repo URL. Get a brutally honest explanation of what it does, where to start, and what not to touch. Like a senior dev onboarding you in 10 minutes.",
  keywords: [
    "github",
    "repo explainer",
    "code explanation",
    "developer tools",
    "onboarding",
  ],
  metadataBase: new URL(siteConfig.url),
  alternates: { canonical: "/" },
  icons: { icon: "/favicon.ico" },
  openGraph: { type: "website", title: "Repo Explainer", description: siteConfig.description, url: siteConfig.url, siteName: "Repo Explainer" },
  twitter: { card: "summary", title: "Repo Explainer", description: siteConfig.description },
  verification: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION ? { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION } : undefined,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body className={`${jetbrains.variable}`}>
        <nav className="topbar">
          <a href="/" className="brand"><span className="brand-glyph">/</span> repo explainer</a>
          <div className="nav-links"><a href="/">Product</a><a href="/about">About</a><a href="/blog">Journal</a><a href={siteConfig.githubUrl} target="_blank" rel="noreferrer">GitHub ↗</a><span className="nav-status"><span className="live-dot" /> Online</span></div>
        </nav>

        {children}
        <CookieConsent />

      </body>
    </html >
  );
}
