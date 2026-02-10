import type { Metadata } from "next";
import { JetBrains_Mono } from "next/font/google";
import "./globals.css";

const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  weight: ["400", "500", "700", "800"],
});

export const metadata: Metadata = {
  title: "Repo Explainer — Explain This Repo Like I'm Not Stupid",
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
    <html lang="en">
      <body className={`${jetbrains.variable}`}>
        {/* Top bar */}
        <nav
          style={{
            borderBottom: "1px solid #262626",
            padding: "0.75rem 1.5rem",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontFamily: "var(--font-mono)",
          }}
        >
          <a
            href="/"
            style={{
              textDecoration: "none",
              color: "#fff",
              fontWeight: 700,
              fontSize: "0.875rem",
              letterSpacing: "0.1em",
              textTransform: "uppercase",
            }}
          >
            REPO_EXPLAINER//
          </a>
          <div style={{ display: "flex", gap: "1.5rem", fontSize: "0.75rem" }}>
            <a
              href="/"
              style={{ color: "#737373", textDecoration: "none" }}
            >
              HOME
            </a>
            <a
              href="/pricing"
              style={{ color: "#737373", textDecoration: "none" }}
            >
              PRICING
            </a>
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: "#737373", textDecoration: "none" }}
            >
              GITHUB
            </a>
          </div>
        </nav>

        {children}

        {/* Footer */}
        <footer
          style={{
            borderTop: "1px solid #262626",
            padding: "2rem 1.5rem",
            textAlign: "center",
            fontFamily: "var(--font-mono)",
            fontSize: "0.75rem",
            color: "#525252",
          }}
        >
          BUILT FOR DEVS WHO DON'T HAVE TIME FOR BS — {new Date().getFullYear()}
        </footer>
      </body>
    </html>
  );
}
