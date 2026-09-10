/**
 * API client for the Repo Explainer backend
 */

const configuredApiBase = process.env.NEXT_PUBLIC_API_URL?.trim();
if (!configuredApiBase && process.env.NODE_ENV === "production") {
    console.warn("NEXT_PUBLIC_API_URL is missing. Configure it before deploying the client.");
}
const API_BASE = configuredApiBase || (process.env.NODE_ENV === "development" ? "http://localhost:3001" : "");

function apiUrl(path: string): string {
    if (!API_BASE) throw new Error("The API is not configured. Set NEXT_PUBLIC_API_URL and rebuild the client.");
    return `${API_BASE}${path}`;
}

export interface RequestOptions {
    apiKey?: string;
}

function headers(options?: RequestOptions): HeadersInit {
    return options?.apiKey?.trim()
        ? { "Content-Type": "application/json", "x-groq-api-key": options.apiKey.trim() }
        : { "Content-Type": "application/json" };
}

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
    analysisMeta?: { truncated: boolean; treeItemsReturned: number; filesIncluded: number; filesRead?: number };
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

export interface AppConfig {
    provider: "groq";
    model: string;
    hasBuiltInKey: boolean;
}

export async function getAppConfig(): Promise<AppConfig> {
    const res = await fetch(apiUrl("/api/config"));
    if (!res.ok) throw new Error("The API is not reachable.");
    return res.json();
}

/**
 * Parse a GitHub repo — fetch structure and metadata
 */
export async function parseRepo(url: string): Promise<ParseResult> {
    const res = await fetch(apiUrl("/api/parse-repo"), {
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
    depth: string,
    options?: RequestOptions,
): Promise<ExplainResult> {
    const res = await fetch(apiUrl("/api/explain"), {
        method: "POST",
        headers: headers(options),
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
    depth: string,
    options?: RequestOptions,
): Promise<ReadableStream<string>> {
    const res = await fetch(apiUrl("/api/explain"), {
        method: "POST",
        headers: headers(options),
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
    filePath: string,
    options?: RequestOptions,
): Promise<ChangeImpactResult> {
    const res = await fetch(apiUrl("/api/change-impact"), {
        method: "POST",
        headers: headers(options),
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
    history: Array<{ role: "user" | "assistant"; content: string }>,
    options?: RequestOptions,
): Promise<string> {
    const res = await fetch(apiUrl("/api/chat"), {
        method: "POST",
        headers: headers(options),
        body: JSON.stringify({ url, message, history }),
    });

    if (!res.ok) {
        const err = await res.json().catch(() => ({ error: "Request failed" }));
        throw new Error(err.error || `HTTP ${res.status}`);
    }

    const data = await res.json();
    return data.reply;
}
