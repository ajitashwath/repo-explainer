/**
 * API client for the Repo Explainer backend
 */

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "https://repo-explainer-srv.vercel.app";

export interface RepoInfo {
    full_name: string;
    description: string | null;
    language: string | null;
    stargazers_count: number;
    topics: string[];
}

export interface ParseResult {
    id: string | null;
    owner: string;
    repo: string;
    repoInfo: RepoInfo;
    tree: {
        files: Array<{
            path: string;
            type: "file" | "dir";
            size?: number;
            priority: number;
        }>;
        treeString: string;
    };
    fileCount: number;
    cached: boolean;
}

export interface ExplainResult {
    repoId: string;
    explanation: string;
    cached: boolean;
}

export interface ChangeImpactResult {
    filePath: string;
    impact: string;
}

/**
 * Parse a GitHub repo — fetch structure and metadata
 */
export async function parseRepo(url: string): Promise<ParseResult> {
    const res = await fetch(`${API_BASE}/api/parse-repo`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
    });

    if (!res.ok) {
        const err = await res.json().catch(() => ({ error: "Request failed" }));
        throw new Error(err.error || `HTTP ${res.status}`);
    }

    return res.json();
}

/**
 * Get full explanation (non-streaming)
 */
export async function explainRepo(
    url: string,
    depth: string
): Promise<ExplainResult> {
    const res = await fetch(`${API_BASE}/api/explain`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url, depth, stream: false }),
    });

    if (!res.ok) {
        const err = await res.json().catch(() => ({ error: "Request failed" }));
        throw new Error(err.error || `HTTP ${res.status}`);
    }

    return res.json();
}

/**
 * Get streaming explanation — returns a ReadableStream of text chunks
 */
export async function explainRepoStream(
    url: string,
    depth: string
): Promise<ReadableStream<string>> {
    const res = await fetch(`${API_BASE}/api/explain`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url, depth, stream: true }),
    });

    if (!res.ok) {
        const err = await res.json().catch(() => ({ error: "Request failed" }));
        throw new Error(err.error || `HTTP ${res.status}`);
    }

    const reader = res.body!.getReader();
    const decoder = new TextDecoder();

    return new ReadableStream({
        async pull(controller) {
            const { done, value } = await reader.read();
            if (done) {
                controller.close();
                return;
            }
            controller.enqueue(decoder.decode(value, { stream: true }));
        },
    });
}

/**
 * Get change impact analysis
 */
export async function getChangeImpact(
    url: string,
    filePath: string
): Promise<ChangeImpactResult> {
    const res = await fetch(`${API_BASE}/api/change-impact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url, filePath }),
    });

    if (!res.ok) {
        const err = await res.json().catch(() => ({ error: "Request failed" }));
        throw new Error(err.error || `HTTP ${res.status}`);
    }

    return res.json();
}

/**
 * Send a chat message to the repo context
 */
export async function sendChatMessage(
    url: string,
    message: string,
    history: Array<{ role: "user" | "assistant"; content: string }>
): Promise<string> {
    const res = await fetch(`${API_BASE}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url, message, history }),
    });

    if (!res.ok) {
        const err = await res.json().catch(() => ({ error: "Request failed" }));
        throw new Error(err.error || `HTTP ${res.status}`);
    }

    const data = await res.json();
    return data.reply;
}
