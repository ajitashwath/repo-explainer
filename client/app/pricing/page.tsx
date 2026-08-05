export default function PricingPage() {
    return (
        <main className="page-shell">
            <header className="briefing-header"><div><p className="eyebrow"><span className="live-dot" /> Simple, transparent access</p><h1>Bring your key. Keep control.</h1><p>Repo Explainer uses Groq for fast, high-quality analysis. Use the app key when it is available, or connect your own key from the home screen.</p></div><a className="btn btn-primary btn-sm" href="/">Start a briefing ↗</a></header>
            <section className="feature-grid pricing-grid">
                <article className="feature-card"><span className="feature-number">01 / INCLUDED</span><h2>App key</h2><p>When configured by the deployment, the built-in Groq key is the quickest path. No account or setup in the browser.</p></article>
                <article className="feature-card"><span className="feature-number">02 / YOURS</span><h2>Personal key</h2><p>Paste your own Groq key in Settings. It stays in this browser session and is sent only with your requests.</p></article>
                <article className="feature-card"><span className="feature-number">03 / ALWAYS</span><h2>Full workspace</h2><p>Structured briefings, file maps, change-impact analysis, grounded chat, copy, and Markdown export are all part of the experience.</p></article>
                <article className="feature-card"><span className="feature-number">04 / OPEN</span><h2>Groq-native</h2><p>Fast inference through the official Groq TypeScript SDK with the production Llama 3.3 70B model by default.</p></article>
            </section>
        </main>
    );
}
