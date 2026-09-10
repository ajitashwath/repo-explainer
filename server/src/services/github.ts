/**
 * GitHub API service — fetches repo trees and file contents
 */

const GITHUB_API = 'https://api.github.com';

function getHeaders(): Record<string, string> {
    const headers: Record<string, string> = {
        'Accept': 'application/vnd.github.v3+json',
        'User-Agent': 'repo-explainer',
    };
    if (process.env.GITHUB_TOKEN) {
        headers['Authorization'] = `Bearer ${process.env.GITHUB_TOKEN}`;
    }
    return headers;
}

export interface GitHubTreeItem {
    path: string;
    mode: string;
    type: 'blob' | 'tree';
    sha: string;
    size?: number;
    url: string;
}

export interface RepoTree {
    items: GitHubTreeItem[];
    truncated: boolean;
}

export interface RepoInfo {
    full_name: string;
    description: string | null;
    language: string | null;
    default_branch: string;
    stargazers_count: number;
    topics: string[];
}

/**
 * Get basic repo info
 */
export async function getRepoInfo(owner: string, repo: string): Promise<RepoInfo> {
    const res = await fetch(`${GITHUB_API}/repos/${owner}/${repo}`, {
        headers: getHeaders(),
    });

    if (!res.ok) {
        if (res.status === 404) throw new Error(`Repository ${owner}/${repo} not found`);
        if (res.status === 403) throw new Error('GitHub API rate limit exceeded. Set GITHUB_TOKEN in .env for higher limits.');
        throw new Error(`GitHub API error: ${res.status} ${res.statusText}`);
    }

    const data = await res.json();
    return {
        full_name: data.full_name,
        description: data.description,
        language: data.language,
        default_branch: data.default_branch,
        stargazers_count: data.stargazers_count,
        topics: data.topics || [],
    };
}

/**
 * Fetch the full repo tree recursively
 */
export async function fetchRepoTree(owner: string, repo: string, branch: string): Promise<RepoTree> {
    const res = await fetch(
        `${GITHUB_API}/repos/${owner}/${repo}/git/trees/${branch}?recursive=1`,
        { headers: getHeaders() }
    );

    if (!res.ok) {
        throw new Error(`Failed to fetch repo tree: ${res.status} ${res.statusText}`);
    }

    const data = await res.json();

    if (data.truncated) {
        console.warn(`[WARN] Repo tree was truncated — very large repo. Some files may be missing.`);
    }

    return { items: (data.tree || []) as GitHubTreeItem[], truncated: Boolean(data.truncated) };
}

/**
 * Fetch raw content of a single file
 */
export async function fetchFileContent(owner: string, repo: string, path: string): Promise<string> {
    const res = await fetch(
        `${GITHUB_API}/repos/${owner}/${repo}/contents/${path}`,
        { headers: getHeaders() }
    );

    if (!res.ok) {
        console.warn(`[WARN] Failed to fetch ${path}: ${res.status}`);
        return '';
    }

    const data = await res.json();

    if (data.encoding === 'base64' && data.content) {
        return Buffer.from(data.content, 'base64').toString('utf-8');
    }

    // If file is too large, GitHub returns download_url
    if (data.download_url) {
        const rawRes = await fetch(data.download_url);
        if (rawRes.ok) return rawRes.text();
    }

    return '';
}

/**
 * Fetch content for multiple files in parallel (with concurrency limit)
 */
export async function fetchMultipleFiles(
    owner: string,
    repo: string,
    paths: string[],
    concurrency = 5
): Promise<Map<string, string>> {
    const results = new Map<string, string>();

    for (let i = 0; i < paths.length; i += concurrency) {
        const batch = paths.slice(i, i + concurrency);
        const contents = await Promise.all(
            batch.map(async (path) => {
                const content = await fetchFileContent(owner, repo, path);
                return { path, content };
            })
        );
        for (const { path, content } of contents) {
            if (content) results.set(path, content);
        }
    }

    return results;
}
