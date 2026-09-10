"use client";

import { useCallback, useEffect, useMemo, useRef, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import MarkdownRenderer from "@/components/MarkdownRenderer";
import CopyButton from "@/components/CopyButton";
import ChatInterface from "@/components/ChatInterface";
import { explainRepoStream, getChangeImpact, parseRepo, type ParseResult } from "@/lib/api";
import { getStoredApiKey } from "@/lib/key-settings";
import ErrorBoundary from "@/components/ErrorBoundary";

function ExplainContent() {
    const searchParams = useSearchParams();
    const url = searchParams.get("url") || "";
    const depth = searchParams.get("depth") || "developer";
    const [repo, setRepo] = useState<ParseResult | null>(null);
    const [content, setContent] = useState("");
    const [isStreaming, setIsStreaming] = useState(false);
    const [error, setError] = useState("");
    const [impact, setImpact] = useState("");
    const [impactLoading, setImpactLoading] = useState(false);
    const [selectedFile, setSelectedFile] = useState("");
    const [apiKey, setApiKey] = useState<string>();
    const requestKeyRef = useRef("");

    const fileOptions = useMemo(() => repo?.tree.files.filter((file) => file.type === "file").map((file) => file.path) || [], [repo]);
    const suggestedQuestions = useMemo(() => {
        const part = content.split(/^## Suggested questions\s*$/im)[1] || "";
        return (part.match(/^[-*]\s+(.+)$/gm) || []).map((line) => line.replace(/^[-*]\s+/, "").trim()).slice(0, 4);
    }, [content]);

    const startExplain = useCallback(async () => {
        if (!url) return;
        const requestKey = `${url}|${depth}`;
        if (requestKeyRef.current === requestKey) return;
        requestKeyRef.current = requestKey;
        setError("");
        setContent("");
        setIsStreaming(true);
        const key = getStoredApiKey();
        setApiKey(key);
        try {
            const [repoResult, stream] = await Promise.all([parseRepo(url), explainRepoStream(url, depth, { apiKey: key })]);
            setRepo(repoResult);
            setSelectedFile(repoResult.tree.files.find((file) => file.type === "file")?.path || "");
            const reader = stream.getReader();
            const decoder = new TextDecoder();
            while (true) {
                const { done, value } = await reader.read();
                if (done) break;
                setContent((previous) => previous + (typeof value === "string" ? value : decoder.decode(value, { stream: true })));
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : "Could not analyze this repository.");
        } finally { setIsStreaming(false); }
    }, [url, depth]);

    useEffect(() => { void startExplain(); }, [startExplain]);

    const runImpact = async () => {
        if (!selectedFile || impactLoading) return;
        setImpactLoading(true);
        setImpact("");
        try { setImpact((await getChangeImpact(url, selectedFile, { apiKey })).impact); }
        catch (err) { setImpact(err instanceof Error ? err.message : "Could not calculate impact."); }
        finally { setImpactLoading(false); }
    };

    const exportMarkdown = () => {
        const blob = new Blob([content], { type: "text/markdown" });
        const link = document.createElement("a");
        link.href = URL.createObjectURL(blob);
        link.download = `${repo?.repo || "repo"}-briefing.md`;
        link.click();
        URL.revokeObjectURL(link.href);
    };

    if (!url) return <main className="page-shell"><div className="error-card">No repository URL provided. Go back and paste a GitHub URL.</div></main>;

    return (
        <main className="page-shell">
            <header className="briefing-header">
                <div><p className="eyebrow"><span className="live-dot" /> {isStreaming ? "Building briefing" : "Briefing ready"}</p><h1>{repo?.repoInfo.full_name || url.replace(/^https?:\/\/github\.com\//, "")}</h1><p>{repo?.repoInfo.description || "Reading the repository tree and its highest-signal files."}</p></div>
                <div className="header-actions"><CopyButton text={content} label="Copy" /><button className="btn btn-secondary btn-sm" onClick={exportMarkdown} disabled={!content}>Export .md</button><a href="/" className="btn btn-primary btn-sm">New repo ↗</a></div>
            </header>

            {error && <div className="error-card" role="alert">{error}</div>}
            <div className="briefing-layout">
                <section className="briefing-main">
                    {!content && isStreaming && <div className="loading-state"><strong>Reading the repository</strong><span className="loading-pulse">Mapping the tree, finding entry points, and preparing your briefing…</span></div>}
                    {content && <ErrorBoundary><div className="fade-in"><MarkdownRenderer content={content} isStreaming={isStreaming} /></div></ErrorBoundary>}
                    {impact && <ErrorBoundary><div className="tool-card fade-in" style={{ margin: "1rem 0" }}><div className="section-kicker"><span>Impact report · {selectedFile}</span><span>AI analysis</span></div><MarkdownRenderer content={impact} /></div></ErrorBoundary>}
                    {(content || !isStreaming) && <div className="fade-in" style={{ marginTop: "2rem" }}><ChatInterface url={url} apiKey={apiKey} suggestedQuestions={suggestedQuestions} /></div>}
                </section>

                <aside className="briefing-aside">
                    <div className="meta-card"><h2>Repository snapshot</h2>{repo ? <div className="repo-meta"><div className="meta-row"><span>Language</span><span>{repo.repoInfo.language || "Mixed"}</span></div><div className="meta-row"><span>Stars</span><span>{repo.repoInfo.stargazers_count.toLocaleString()}</span></div><div className="meta-row"><span>Files included</span><span>{repo.fileCount}</span></div><div className="meta-row"><span>Depth</span><span>{depth}</span></div>{repo.analysisMeta?.truncated && <p className="form-error" role="status">GitHub returned a truncated tree. This briefing uses a partial view ({repo.analysisMeta.treeItemsReturned} tree items; up to 30 file contents read).</p>}{repo.repoInfo.topics.length > 0 && <div className="topic-list">{repo.repoInfo.topics.slice(0, 6).map((topic) => <span className="topic" key={topic}>{topic}</span>)}</div>}</div> : <p>Loading metadata…</p>}</div>
                    {repo && <div className="meta-card"><h2>File map</h2><div className="tree-list">{repo.tree.treeString}</div></div>}
                    <div className="tool-card"><h2>Change impact</h2><p>Choose a file to see what it touches, what might break, and a safer change sequence.</p><select className="file-picker" value={selectedFile} onChange={(event) => { setSelectedFile(event.target.value); setImpact(""); }}><option value="">Select a file…</option>{fileOptions.map((file) => <option key={file} value={file}>{file}</option>)}</select><button className="btn btn-primary btn-sm" onClick={runImpact} disabled={!selectedFile || impactLoading}>{impactLoading ? "Analyzing…" : "Analyze impact ↗"}</button></div>
                </aside>
            </div>
        </main>
    );
}

export default function ExplainPage() {
    return <Suspense fallback={<main className="page-shell"><div className="loading-state"><span className="loading-pulse">Loading briefing…</span></div></main>}><ExplainContent /></Suspense>;
}
