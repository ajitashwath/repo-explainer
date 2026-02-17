"use client";

import { useState, useEffect, useCallback, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import MarkdownRenderer from "@/components/MarkdownRenderer";
import CopyButton from "@/components/CopyButton";
import { explainRepoStream } from "@/lib/api";
import ChatInterface from "@/components/ChatInterface";

function ExplainContent() {
    const searchParams = useSearchParams();
    const url = searchParams.get("url") || "";
    const depth = searchParams.get("depth") || "developer";

    const [content, setContent] = useState("");
    const [isStreaming, setIsStreaming] = useState(false);
    const [error, setError] = useState("");
    const [started, setStarted] = useState(false);

    // Derived state for split content
    const [displayContent, setDisplayContent] = useState("");
    const [suggestedQuestions, setSuggestedQuestions] = useState<string[]>([]);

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

    // Parse content on change
    useEffect(() => {
        if (!content) return;

        // Split at "## Suggested Questions"
        const splitMarker = "## Suggested Questions";
        const parts = content.split(splitMarker);

        // Part 0 is the Overview/Briefing
        setDisplayContent(parts[0].trim());

        // Part 1 is the Questions list
        if (parts.length > 1) {
            const questionsText = parts[1];
            // Regex to find bullets: "- Question"
            const matches = questionsText.match(/-\s+(.*)/g);
            if (matches) {
                const questions = matches.map(m => m.replace(/-\s+/, "").trim());
                setSuggestedQuestions(questions.slice(0, 4));
            }
        }
    }, [content]);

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
        <main className="container" style={{ padding: "2rem 1.5rem 4rem", maxWidth: "800px", margin: "0 auto" }}>
            {/* Header */}
            <div
                style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: "2rem",
                }}
            >
                <div>
                    <a
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ color: "#fff", textDecoration: "none", fontSize: "1.1rem", fontWeight: 600 }}
                    >
                        {url.replace("https://github.com/", "")}
                    </a>
                </div>

                <div style={{ display: "flex", gap: "0.5rem" }}>
                    <a
                        href="/"
                        className="btn btn-secondary btn-sm"
                        style={{
                            fontSize: "0.75rem",
                            padding: "0.25rem 0.75rem",
                            textDecoration: "none",
                        }}
                    >
                        NEW REPO
                    </a>
                </div>
            </div>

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

            {/* Briefing Card */}
            {displayContent && (
                <div className="card markdown-content" style={{ marginBottom: "0rem", padding: "1.5rem" }}>
                    <MarkdownRenderer content={displayContent} isStreaming={isStreaming && !suggestedQuestions.length} />
                </div>
            )}

            {/* Loading / Streaming State */}
            {!content && !error && isStreaming && (
                <div style={{ textAlign: "center", padding: "4rem" }}>
                    <p className="loading-pulse" style={{ color: "#737373" }}>
                        Analyzing repo structure...
                    </p>
                </div>
            )}

            {/* Main Chat Interface */}
            {/* We show it once we have some content or if we are done streaming */}
            {(content || !isStreaming) && (
                <div className="fade-in">
                    <ChatInterface url={url} suggestedQuestions={suggestedQuestions} />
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
