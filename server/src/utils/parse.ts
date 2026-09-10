/**
 * Repo URL parsing and file filtering utilities
 */

// Directories to always skip
const IGNORED_DIRS = new Set([
    'node_modules', 'dist', 'build', '.next', '.nuxt', '.output',
    '__pycache__', '.git', '.svn', '.hg', 'vendor', 'bower_components',
    '.cache', '.parcel-cache', 'coverage', '.nyc_output', '.turbo',
    'target', 'bin', 'obj', '.gradle', '.idea', '.vscode',
]);

// File extensions to skip (binaries, media, etc.)
const IGNORED_EXTENSIONS = new Set([
    '.png', '.jpg', '.jpeg', '.gif', '.svg', '.ico', '.webp', '.bmp',
    '.mp3', '.mp4', '.wav', '.avi', '.mov', '.mkv',
    '.zip', '.tar', '.gz', '.rar', '.7z',
    '.exe', '.dll', '.so', '.dylib', '.o', '.a',
    '.woff', '.woff2', '.ttf', '.eot', '.otf',
    '.pdf', '.doc', '.docx', '.xls', '.xlsx',
    '.lock', '.sum',
    '.min.js', '.min.css',
    '.map',
]);

// High-priority files that should always be included
const PRIORITY_FILES = new Set([
    'readme.md', 'readme.txt', 'readme',
    'package.json', 'cargo.toml', 'go.mod', 'requirements.txt',
    'pyproject.toml', 'setup.py', 'pom.xml', 'build.gradle',
    'gemfile', 'composer.json',
    'dockerfile', 'docker-compose.yml', 'docker-compose.yaml',
    '.env.example', '.env.sample',
    'makefile',
]);

// Entry point patterns
const ENTRY_PATTERNS = [
    /^(src\/)?(index|main|app|server)\.(ts|js|tsx|jsx|py|go|rs)$/i,
    /^(src\/)?pages\/_app\.(ts|js|tsx|jsx)$/i,
    /^(src\/)?app\/layout\.(ts|js|tsx|jsx)$/i,
    /^(src\/)?app\/page\.(ts|js|tsx|jsx)$/i,
    /^manage\.py$/i,
    /^cmd\/.*\/main\.go$/i,
];

// Config file patterns
const CONFIG_PATTERNS = [
    /\.(config|conf|cfg)\.(ts|js|mjs|cjs|json|yaml|yml|toml)$/i,
    /^\..*rc(\.json|\.js|\.yaml|\.yml)?$/i,
    /^tsconfig.*\.json$/i,
    /^next\.config\.(ts|js|mjs)$/i,
    /^vite\.config\.(ts|js|mjs)$/i,
    /^tailwind\.config\.(ts|js|mjs)$/i,
    /^webpack\.config\.(ts|js|mjs)$/i,
];

// Constants
export const MAX_FILE_SIZE = 200 * 1024; // 200 KB
export const MAX_DEPTH = 5;
export const MAX_FILES_TO_READ = 30; // Max files to send to LLM

export interface ParsedFile {
    path: string;
    type: 'file' | 'dir';
    size?: number;
    priority: number; // 0 = highest priority
    content?: string;
}

/**
 * Extract owner and repo name from a GitHub URL
 */
export function parseGitHubUrl(url: string): { owner: string; repo: string } | null {
    const value = url.trim();
    const shorthand = value.match(/^([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+)$/);
    if (shorthand) return { owner: shorthand[1], repo: shorthand[2].replace(/\.git$/, '') };
    try {
        const parsed = new URL(value.match(/^https?:\/\//i) ? value : `https://${value}`);
        if (parsed.hostname.toLowerCase() !== 'github.com') return null;
        const [owner, repo] = parsed.pathname.split('/').filter(Boolean);
        if (!owner || !repo || parsed.pathname.split('/').filter(Boolean).length !== 2) return null;
        return { owner, repo: repo.replace(/\.git$/, '') };
    } catch {
        return null;
    }
}

/**
 * Check if a path segment is in the ignored directories list
 */
function isIgnoredDir(pathSegment: string): boolean {
    return IGNORED_DIRS.has(pathSegment.toLowerCase());
}

/**
 * Check if a file has an ignored extension
 */
function isIgnoredExtension(filename: string): boolean {
    const lower = filename.toLowerCase();
    for (const ext of IGNORED_EXTENSIONS) {
        if (lower.endsWith(ext)) return true;
    }
    return false;
}

/**
 * Check depth of a path
 */
function getDepth(path: string): number {
    return path.split('/').length;
}

/**
 * Score file priority (lower = more important)
 */
export function scorePriority(path: string): number {
    const filename = path.split('/').pop()?.toLowerCase() || '';
    const lower = path.toLowerCase();

    // Priority files always first
    if (PRIORITY_FILES.has(filename)) return 0;

    // Entry points
    for (const pattern of ENTRY_PATTERNS) {
        if (pattern.test(lower)) return 1;
    }

    // Config files
    for (const pattern of CONFIG_PATTERNS) {
        if (pattern.test(filename)) return 2;
    }

    // API routes / controllers
    if (/\/(api|routes|controllers|handlers|endpoints)\//i.test(path)) return 3;

    // Models / schemas / types
    if (/\/(models|schemas|types|interfaces)\//i.test(path)) return 4;

    // Services / lib / utils
    if (/\/(services|lib|utils|helpers|middleware)\//i.test(path)) return 5;

    // Source code generally
    if (/\.(ts|js|tsx|jsx|py|go|rs|java|rb|php)$/i.test(filename)) return 6;

    // Everything else
    return 7;
}

/**
 * Filter and sort the repo tree
 */
export function filterTree(
    tree: Array<{ path: string; type: string; size?: number }>
): ParsedFile[] {
    const filtered: ParsedFile[] = [];

    for (const item of tree) {
        // Skip items exceeding max depth
        if (getDepth(item.path) > MAX_DEPTH) continue;

        // Skip ignored directories
        const segments = item.path.split('/');
        if (segments.some(s => isIgnoredDir(s))) continue;

        // Skip ignored file extensions
        if (item.type === 'blob' && isIgnoredExtension(item.path)) continue;

        // Skip files that are too large
        if (item.size && item.size > MAX_FILE_SIZE) continue;

        const priority = scorePriority(item.path);

        filtered.push({
            path: item.path,
            type: item.type === 'tree' ? 'dir' : 'file',
            size: item.size,
            priority,
        });
    }

    // Sort by priority (lower = more important)
    filtered.sort((a, b) => a.priority - b.priority);

    return filtered;
}

/**
 * Get the top N files to read content from
 */
export function getFilesToRead(files: ParsedFile[], maxFiles = MAX_FILES_TO_READ): ParsedFile[] {
    return files
        .filter(f => f.type === 'file')
        .slice(0, maxFiles);
}

/**
 * Build a tree string representation for display
 */
export function buildTreeString(files: ParsedFile[]): string {
    const lines: string[] = [];
    const dirs = new Set<string>();

    for (const file of files) {
        const segments = file.path.split('/');

        // Add directory entries
        for (let i = 1; i < segments.length; i++) {
            const dirPath = segments.slice(0, i).join('/');
            if (!dirs.has(dirPath)) {
                dirs.add(dirPath);
                const indent = '  '.repeat(i - 1);
                lines.push(`${indent}📁 ${segments[i - 1]}/`);
            }
        }

        // Add file entry
        const indent = '  '.repeat(segments.length - 1);
        const icon = file.priority <= 1 ? '⭐' : file.priority <= 3 ? '📄' : '  ';
        lines.push(`${indent}${icon} ${segments[segments.length - 1]}`);
    }

    return lines.join('\n');
}
