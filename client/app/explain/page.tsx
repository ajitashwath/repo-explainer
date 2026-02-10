"use client";

import { useState, useEffect, useCallback, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import MarkdownRenderer from "@/components/MarkdownRenderer";
import CopyButton from "@/components/CopyButton";
import { explainRepoStream } from "@/lib/api";

function ExplainContent() {
    const searchParams = useSearchParams();
    const url = searchParams.get("url") || "";
    const depth = searchParams.get("depth") || "developer";

    const [content, setContent] = useState("");
    const [isStreaming, setIsStreaming] = useState(false);
    const [error, setError] = useState("");
    const [started, setStarted] = useState(false);

    // Change Impact state
    const [impactPath, setImpactPath] = useState("");
    const [impactResult, setImpactResult] = useState("");
    const [impactLoading, setImpactLoading] = useState(false);

    const startExplain = useCallback(async () => {
        if (!url || started) return;
        setStarted(true);
        setIsStreaming(true);
        setError("");
        setContent("");

        try {
            const stream = await explainRepoStream(url, depth);
            const reader = stream.getReader();

            while (true) {
                const { done, value } = await reader.read();
                if (done) break;
                setContent((prev) => prev + value);
            }
        } catch (err: any) {
            setError(err.message || "Something went wrong");
        } finally {
            setIsStreaming(false);
        }
    }, [url, depth, started]);

    useEffect(() => {
        startExplain();
    }, [startExplain]);

    const handleChangeImpact = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!impactPath.trim()) return;
        setImpactLoading(true);
        setImpactResult("");

        try {
            const API_BASE =
                process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";
            const res = await fetch(`${API_BASE}/api/change-impact`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ url, filePath: impactPath }),
            });
            if (!res.ok) {
                const err = await res.json().catch(() => ({ error: "Failed" }));
                throw new Error(err.error);
            }
            const data = await res.json();
            setImpactResult(data.impact);
        } catch (err: any) {
            setImpactResult(`Error: ${err.message}`);
        } finally {
            setImpactLoading(false);
        }
    };

    const exportMarkdown = () => {
        const blob = new Blob([content], { type: "text/markdown" });
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = `repo-explanation-${depth}.md`;
        a.click();
        URL.revokeObjectURL(a.href);
    };

    if (!url) {
        return (
            <main className="container" style={{ padding: "4rem 1.5rem" }}>
                <h1 style={{ fontSize: "1.5rem", marginBottom: "1rem" }}>
                    NO URL PROVIDED
                </h1>
                <p style={{ color: "#737373" }}>
                    Go back to the{" "}
                    <a href="/" style={{ color: "#fff" }}>
                        home page
                    </a>{" "}
                    and paste a GitHub URL.
                </p>
            </main>
        );
    }

    return (
        <main className="container" style={{ padding: "2rem 1.5rem 4rem" }}>
            {/* Header */}
            <div
                style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                    marginBottom: "2rem",
                    flexWrap: "wrap",
                    gap: "1rem",
                }}
            >
                <div>
                    <p
                        style={{
                            fontSize: "0.75rem",
                            color: "#525252",
                            letterSpacing: "0.1em",
                            marginBottom: "0.25rem",
                        }}
                    >
                        EXPLAINING
                    </p>
                    <h1 style={{ fontSize: "1.25rem", wordBreak: "break-all" }}>
                        <a
                            href={url}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{ color: "#fff" }}
                        >
                            {url.replace("https://github.com/", "")}
                        </a>
                    </h1>
                    <p
                        style={{
                            fontSize: "0.75rem",
                            color: "#404040",
                            marginTop: "0.25rem",
                        }}
                    >
                        DEPTH: {depth.toUpperCase()}
                    </p>
                </div>

                <div style={{ display: "flex", gap: "0.5rem" }}>
                    {content && (
                        <>
                            <CopyButton text={content} label="COPY ALL" />
                            <button
                                onClick={exportMarkdown}
                                className="btn btn-secondary btn-sm"
                                style={{ fontSize: "0.625rem", padding: "0.25rem 0.75rem" }}
                            >
                                EXPORT .MD
                            </button>
                        </>
                    )}
                    <a
                        href="/"
                        className="btn btn-secondary btn-sm"
                        style={{
                            fontSize: "0.625rem",
                            padding: "0.25rem 0.75rem",
                            textDecoration: "none",
                        }}
                    >
                        ← NEW REPO
                    </a>
                </div>
            </div>

            {/* Status bar */}
            {isStreaming && (
                <div
                    className="loading-pulse"
                    style={{
                        padding: "0.75rem 1rem",
                        border: "1px solid #262626",
                        marginBottom: "1rem",
                        fontSize: "0.75rem",
                        color: "#737373",
                        display: "flex",
                        alignItems: "center",
                        gap: "0.5rem",
                    }}
                >
                    <span
                        style={{
                            display: "inline-block",
                            width: "6px",
                            height: "6px",
                            background: "#22c55e",
                        }}
                    />
                    STREAMING EXPLANATION... SECTIONS APPEAR AS THEY&apos;RE GENERATED
                </div>
            )}

            {/* Error */}
            {error && (
                <div
                    style={{
                        padding: "1rem",
                        border: "1px solid #ef4444",
                        marginBottom: "1rem",
                        fontSize: "0.875rem",
                        color: "#ef4444",
                    }}
                >
                    <strong>ERROR:</strong> {error}
                </div>
            )}

            {/* Loading state before any content */}
            {!content && !error && isStreaming && (
                <div
                    style={{
                        padding: "3rem",
                        border: "1px solid #262626",
                        textAlign: "center",
                    }}
                >
                    <p
                        className="loading-pulse"
                        style={{ color: "#525252", fontSize: "0.875rem" }}
                    >
                        Fetching repo structure and reading key files...
                        <br />
                        This takes 15-60 seconds depending on repo size.
                    </p>
                </div>
            )}

            {/* Explanation content */}
            {content && (
                <MarkdownRenderer content={content} isStreaming={isStreaming} />
            )}

            {/* Change Impact section */}
            {content && !isStreaming && (
                <div style={{ marginTop: "3rem" }}>
                    <hr className="divider" />
                    <h2
                        style={{
                            fontSize: "1.25rem",
                            marginBottom: "0.5rem",
                        }}
                    >
                        CHANGE IMPACT ANALYSIS
                    </h2>
                    <p
                        style={{
                            fontSize: "0.8125rem",
                            color: "#525252",
                            marginBottom: "1rem",
                        }}
                    >
                        Enter a file path to see what breaks if you change it.
                    </p>

                    <form
                        onSubmit={handleChangeImpact}
                        style={{ display: "flex", gap: "0.5rem", marginBottom: "1rem" }}
                    >
                        <input
                            type="text"
                            className="input"
                            placeholder="e.g. src/auth/middleware.ts"
                            value={impactPath}
                            onChange={(e) => setImpactPath(e.target.value)}
                            style={{ flex: 1 }}
                        />
                        <button
                            type="submit"
                            className="btn btn-primary"
                            disabled={impactLoading}
                            style={{ whiteSpace: "nowrap" }}
                        >
                            {impactLoading ? "ANALYZING..." : "ANALYZE →"}
                        </button>
                    </form>

                    {impactResult && (
                        <div
                            className="card markdown-content"
                            style={{ marginTop: "1rem" }}
                        >
                            <MarkdownRenderer content={impactResult} />
                        </div>
                    )}
                </div>
            )}
        </main>
    );
}

export default function ExplainPage() {
    return (
        <Suspense
            fallback={
                <main className="container" style={{ padding: "4rem 1.5rem" }}>
                    <p className="loading-pulse" style={{ color: "#525252" }}>
                        Loading...
                    </p>
                </main>
            }
        >
            <ExplainContent />
        </Suspense>
    );
}
