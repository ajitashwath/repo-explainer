import type { Metadata } from "next";

export const metadata: Metadata = { title: "Terms of Use · Repo Explainer", description: "Terms of use for Repo Explainer.", alternates: { canonical: "/terms" } };

export default function TermsPage() {
    return <main className="content-page legal-page"><div className="content-intro"><p className="eyebrow">Terms of use</p><h1>Use the briefing as a starting point.</h1><p>Last updated September 11, 2026.</p></div><section className="prose-block"><h2>Service</h2><p>Repo Explainer analyzes public GitHub repositories using automated services. Results are informational and may be incomplete, stale, or wrong. Verify important decisions against the source repository.</p><h2>Acceptable use</h2><p>Do not use the service to abuse GitHub, evade access controls, submit secrets, or overload the API. Only submit repositories you are authorized to inspect.</p><h2>Keys and third parties</h2><p>Personal Groq keys are kept in the browser session and sent to the analysis server for the requested call. Do not paste keys into repository URLs, chat messages, or public issue trackers.</p><h2>Availability</h2><p>The service is provided as-is. We do not guarantee uninterrupted availability, model output, or retention of ephemeral cache data.</p></section></main>;
}
