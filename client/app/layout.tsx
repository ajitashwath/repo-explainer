import type { Metadata } from "next";
import { JetBrains_Mono } from "next/font/google";
import "./globals.css";

const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  weight: ["400", "500", "700", "800"],
});

export const metadata: Metadata = {
  title: "Repo Explainer — Understand the code before you touch it",
  description:
    "Paste a GitHub repo URL. Get a brutally honest explanation of what it does, where to start, and what not to touch. Like a senior dev onboarding you in 10 minutes.",
  keywords: [
    "github",
    "repo explainer",
    "code explanation",
    "developer tools",
    "onboarding",
  ],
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
          <div className="nav-links"><a href="/">Product</a><a href="/pricing">Pricing</a><span className="nav-status"><span className="live-dot" /> Online</span></div>
        </nav>

        {children}

        {/* Footer */}
        <footer className="site-footer"><span>Repo Explainer</span><span>Built for the first 30 minutes in a new codebase · {new Date().getFullYear()}</span><span>Groq inference</span></footer>
      </body>
    </html >
  );
}
