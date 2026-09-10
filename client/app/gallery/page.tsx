import type { Metadata } from "next";

export const metadata: Metadata = { title: "Before / after · Repo Explainer", description: "See how Repo Explainer turns repository noise into an actionable briefing.", alternates: { canonical: "/gallery" } };

export default function GalleryPage() {
    return <main className="content-page"><div className="content-intro"><p className="eyebrow">Before / after</p><h1>From noise to a next move.</h1><p>A small visual gallery of the transformation Repo Explainer is designed to make.</p></div><div className="ba-gallery"><article><span className="gallery-label">BEFORE / RAW TREE</span><pre>{"apps/\n  web/\n  api/\npackages/\n  shared/\nsrc/\n  services/\n  routes/"}</pre><p>Useful evidence, but difficult to prioritize.</p></article><div className="gallery-arrow">→</div><article><span className="gallery-label">AFTER / BRIEFING</span><div className="gallery-result"><strong>Request path</strong><span>Browser → API route → service → persistence</span><strong>Start here</strong><span>Read the route, then inspect the shared schema and tests.</span><strong>Watch-out</strong><span>External model calls are the highest-cost failure boundary.</span></div><p>A short map with a practical entry point.</p></article></div></main>;
}
