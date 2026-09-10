"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import DepthSelector from "@/components/DepthSelector";
import ApiKeySettings from "@/components/ApiKeySettings";
import Tooltip from "@/components/Tooltip";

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
                    <h1>Read the repo before you read the repo.</h1>
                    <p className="hero-lede">A sharp, structured briefing for unfamiliar GitHub repositories. Find the architecture, the entry points, and the places where one innocent change can set the whole thing on fire.</p>
                </div>

                <div className="hero-console">
                    <div className="console-chrome"><span /><span /><span /><code>briefing / setup</code><span className="console-index">READY</span></div>
                    <form onSubmit={handleSubmit} className="briefing-form">
                        <div className="field-block">
                            <label htmlFor="repo-url">Repository</label>
                            <div className="url-input-wrap"><span>↗</span><input id="repo-url" type="text" placeholder="github.com/owner/repository" value={url} onChange={(event) => { setUrl(event.target.value); setError(""); }} aria-invalid={Boolean(error)} aria-describedby={error ? "repo-url-error" : undefined} autoFocus /></div>
                        </div>
                        <div className="field-block">
                            <div className="field-label-row"><label>Reading level</label><span>Choose your altitude</span></div>
                            <DepthSelector value={depth} onChange={setDepth} />
                        </div>
                        <ApiKeySettings />
                        {error && <p id="repo-url-error" className="form-error" role="alert">↳ {error}</p>}
                        <button type="submit" className="btn btn-primary briefing-submit" disabled={loading}><span>{loading ? "Opening repo…" : "Build my briefing"}</span><span>↗</span></button>
                    </form>
                </div>
            </section>

            <section className="feature-strip container-wide" aria-label="Features">
                <div className="section-kicker"><span>What you get</span><span>01—04</span></div>
                <div className="feature-grid">
                    {features.map(([number, title, description]) => <article className="feature-card" key={number}><div className="feature-card-top"><span className="feature-number">{number}</span><Tooltip label={description}><span className="feature-info" aria-label={`More about ${title}`}>i</span></Tooltip></div><h2>{title}</h2><p>{description}</p></article>)}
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
