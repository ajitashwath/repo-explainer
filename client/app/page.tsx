"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import DepthSelector from "@/components/DepthSelector";
import ApiKeySettings from "@/components/ApiKeySettings";

const features = [
    ["01", "Architecture map", "Turn a noisy tree into a useful mental model."],
    ["02", "Critical paths", "See where requests, data, and side effects move."],
    ["03", "Change impact", "Pick a file and surface the likely blast radius."],
    ["04", "Repo chat", "Ask grounded follow-ups without re-explaining context."],
];

export default function Home() {
    const [url, setUrl] = useState("");
    const [depth, setDepth] = useState("developer");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const router = useRouter();

    const handleSubmit = (event: React.FormEvent) => {
        event.preventDefault();
        const value = url.trim().replace(/\.git$/, "");
        if (!value) {
            setError("Paste a GitHub URL to get started.");
            return;
        }
        if (!/^(https?:\/\/)?github\.com\/[^/]+\/[^/?#]+$/i.test(value) && !/^[^/]+\/[^/]+$/.test(value)) {
            setError("Use a URL like github.com/owner/repository.");
            return;
        }
        setError("");
        setLoading(true);
        router.push(`/explain?${new URLSearchParams({ url: value, depth }).toString()}`);
    };

    return (
        <main className="home-shell">
            <section className="hero-grid container-wide">
                <div className="hero-copy">
                    <p className="eyebrow"><span className="live-dot" /> Repository intelligence · powered by Groq</p>
                    <h1>Understand the code before you touch it.</h1>
                    <p className="hero-lede">A sharp, structured briefing for unfamiliar GitHub repositories. Find the architecture, the entry points, and the places where one innocent change can set the whole thing on fire.</p>
                    <div className="hero-proof"><span>✦</span><span>Built for the first 30 minutes in a new codebase</span></div>
                </div>

                <div className="hero-console">
                    <div className="console-chrome"><span /><span /><span /><code>new briefing</code><span className="console-index">01 / 01</span></div>
                    <form onSubmit={handleSubmit} className="briefing-form">
                        <div className="field-block">
                            <label htmlFor="repo-url">Repository</label>
                            <div className="url-input-wrap"><span>↗</span><input id="repo-url" type="text" placeholder="github.com/owner/repository" value={url} onChange={(event) => { setUrl(event.target.value); setError(""); }} autoFocus /></div>
                        </div>
                        <div className="field-block">
                            <div className="field-label-row"><label>Reading level</label><span>Choose your altitude</span></div>
                            <DepthSelector value={depth} onChange={setDepth} />
                        </div>
                        <ApiKeySettings />
                        {error && <p className="form-error">↳ {error}</p>}
                        <button type="submit" className="btn btn-primary briefing-submit" disabled={loading}><span>{loading ? "Opening repo…" : "Build my briefing"}</span><span>↗</span></button>
                    </form>
                    <div className="console-foot"><span>No account required</span><span>·</span><span>Keys stay yours</span><span>·</span><span>Markdown export</span></div>
                </div>
            </section>

            <section className="feature-strip container-wide" aria-label="Features">
                <div className="section-kicker"><span>What you get</span><span>01—04</span></div>
                <div className="feature-grid">
                    {features.map(([number, title, description]) => <article className="feature-card" key={number}><span className="feature-number">{number}</span><h2>{title}</h2><p>{description}</p></article>)}
                </div>
            </section>

            <section className="manifesto container-wide">
                <div className="manifesto-mark">“</div>
                <p>Good onboarding is not a tour of every file. It is knowing what matters, what connects, and where the traps are.</p>
                <span>— Repo Explainer</span>
            </section>
        </main>
    );
}
