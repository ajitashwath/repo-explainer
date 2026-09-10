/** Groq-backed repository intelligence. The Groq SDK speaks the native Groq API. */

import Groq from 'groq-sdk';

// Groq retired llama-3.3-70b-versatile for developer/free-tier usage in Aug 2026.
export const MODEL = process.env.GROQ_MODEL || 'openai/gpt-oss-120b';
export const EXPLANATION_SCHEMA_VERSION = 2;

export class LlmOutputError extends Error {
    constructor(message: string) { super(message); this.name = 'LlmOutputError'; }
}

export function isUsableBriefing(content: string): boolean {
    const value = content.trim();
    return Boolean(value) && !/^\s*\**error\s*:/i.test(value) && !/403 .*does not have access/i.test(value) && value.includes('## Architecture map');
}

const SYSTEM_PROMPT = `You are the lead engineer onboarding someone into an unfamiliar repository.
Be specific, candid, and useful. Ground every claim in the supplied tree or file excerpts.
Never invent files, commands, dependencies, or runtime behavior. If the evidence is missing, say so.
Write polished Markdown with exactly these top-level headings, in this order:
## Executive summary
## Architecture map
## Getting started
## Critical paths
## Watch-outs
## Suggested questions

Formatting rules:
- Use short paragraphs, bullets, and tables where they improve scanability.
- Use file paths in backticks and include concrete references.
- Use fenced code blocks only for commands or tiny illustrative snippets.
- Keep the answer dense but readable. Avoid generic advice and boilerplate.
- Under Suggested questions, output 4 concise bullets and nothing else.`;

const DEPTH_PROMPTS: Record<string, string> = {
    beginner: 'Explain unfamiliar concepts in plain language and define important terms briefly.',
    developer: 'Assume the reader ships software. Prioritize architecture, boundaries, data flow, and practical entry points.',
    advanced: 'Assume an experienced engineer. Emphasize tradeoffs, coupling, failure modes, operational risk, and what deserves refactoring.',
};

export interface RepoContext {
    repoInfo: {
        full_name: string;
        description: string | null;
        language: string | null;
        default_branch: string;
        stargazers_count: number;
        topics: string[];
    };
    treeString: string;
    fileContents: Map<string, string>;
    depth: string;
}

function getRepoContext(ctx: RepoContext): string {
    const MAX_FILE_CONTEXT_CHARS = 18000;
    const fileParts: string[] = [];
    let fileChars = 0;
    for (const [path, content] of Array.from(ctx.fileContents.entries()).slice(0, 24)) {
        if (fileChars >= MAX_FILE_CONTEXT_CHARS) break;
        const excerpt = content.slice(0, Math.min(1400, MAX_FILE_CONTEXT_CHARS - fileChars));
        fileParts.push(`--- ${path} ---\n${excerpt}`);
        fileChars += excerpt.length;
    }
    const fileContentsStr = fileParts.join('\n\n');

    return `
Repository: ${ctx.repoInfo.full_name}
Description: ${ctx.repoInfo.description || 'None'}
Primary Language: ${ctx.repoInfo.language || 'Unknown'}
Stars: ${ctx.repoInfo.stargazers_count}
Topics: ${ctx.repoInfo.topics.join(', ') || 'None'}
Default branch: ${ctx.repoInfo.default_branch}

File Tree:
${ctx.treeString.slice(0, 8000)}

Representative File Contents:
${fileContentsStr}
  `.trim();
}

function createClient(apiKey?: string): Groq {
    const key = apiKey?.trim() || process.env.GROQ_API_KEY?.trim();
    if (!key) {
        throw new Error('No Groq API key available. Add your own key or configure GROQ_API_KEY on the server.');
    }
    return new Groq({ apiKey: key });
}

function buildPrompt(ctx: RepoContext): string {
    return `${getRepoContext(ctx)}

Produce the full briefing now. The selected reading level is: ${DEPTH_PROMPTS[ctx.depth] || DEPTH_PROMPTS.developer}`;
}

function assertGeneratedContent(content: string, kind: 'briefing' | 'impact' | 'chat'): string {
    const value = content.trim();
    if (!value || /^\s*(error|\*?error)\s*:/i.test(value) || /403 .*does not have access/i.test(value)) {
        throw new LlmOutputError('The model did not return usable analysis. Please retry or check the configured Groq model/key.');
    }
    if (kind === 'briefing' && !value.includes('## Architecture map')) {
        throw new LlmOutputError('The model returned an incomplete briefing. Please retry.');
    }
    return value;
}

/**
 * Generate full explanation — section by section
 * Returns the full markdown content
 */
export async function generateExplanation(ctx: RepoContext, apiKey?: string): Promise<string> {
    const response = await createClient(apiKey).chat.completions.create({
        model: MODEL,
        messages: [
            { role: 'system', content: `${SYSTEM_PROMPT}\n\n${DEPTH_PROMPTS[ctx.depth] || DEPTH_PROMPTS.developer}` },
            { role: 'user', content: buildPrompt(ctx) },
        ],
        temperature: 0.25,
        max_completion_tokens: 2600,
    });

    const body = assertGeneratedContent(response.choices[0]?.message?.content || '', 'briefing');
    return `# ${ctx.repoInfo.full_name}\n\n${ctx.repoInfo.description ? `> ${ctx.repoInfo.description}\n\n` : ''}**${ctx.repoInfo.language || 'Unknown'}** · ${ctx.repoInfo.stargazers_count.toLocaleString()} stars · ${ctx.depth} briefing\n\n${body}`;
}

/**
 * Generate streaming explanation — yields markdown chunks
 */
export async function* generateExplanationStream(ctx: RepoContext, apiKey?: string): AsyncGenerator<string> {
    yield `# ${ctx.repoInfo.full_name}\n\n`;
    if (ctx.repoInfo.description) yield `> ${ctx.repoInfo.description}\n\n`;
    yield `**${ctx.repoInfo.language || 'Unknown'}** · ${ctx.repoInfo.stargazers_count.toLocaleString()} stars · ${ctx.depth} briefing\n\n`;

    const stream = await createClient(apiKey).chat.completions.create({
        model: MODEL,
        messages: [
            { role: 'system', content: `${SYSTEM_PROMPT}\n\n${DEPTH_PROMPTS[ctx.depth] || DEPTH_PROMPTS.developer}` },
            { role: 'user', content: buildPrompt(ctx) },
        ],
        temperature: 0.25,
        max_completion_tokens: 2600,
        stream: true,
    });

    for await (const chunk of stream) {
        const content = chunk.choices[0]?.delta?.content;
        if (content) yield content;
    }
}

/**
 * Generate change impact analysis for a specific file
 */
export async function generateChangeImpact(
    ctx: RepoContext,
    filePath: string,
    apiKey?: string,
): Promise<string> {
    const prompt = `
${getRepoContext(ctx)}

TASK: Analyze the impact of changing the file: \`${filePath}\`

Return a concise Markdown report with exactly these headings: **Risk level**, **Likely blast radius**, **Dependencies to inspect**, **Safe change plan**. Reference actual paths and clearly label uncertainty.
  `.trim();

    const response = await createClient(apiKey).chat.completions.create({
        model: MODEL,
        messages: [{ role: 'system', content: SYSTEM_PROMPT }, { role: 'user', content: prompt }],
        temperature: 0.2,
        max_completion_tokens: 2200,
    });
    return assertGeneratedContent(response.choices[0]?.message?.content || '', 'impact');
}

/**
 * Chat with Repo
 * Allows users to ask follow-up questions
 */
export async function chatWithRepo(
    ctx: RepoContext,
    message: string,
    history: { role: 'user' | 'assistant'; content: string }[] = [],
    apiKey?: string,
): Promise<string> {
    const systemContext = `
${SYSTEM_PROMPT}

You are chatting with a user about this repository:
${getRepoContext(ctx)}

Answer the user's question specifically about this repository. Use the provided context.
If the question asks for a file or symbol not present in the context, say that plainly and suggest the closest inspected path.
    `.trim();

    // Limit history to last 6 messages to save tokens
    const recentHistory = history.slice(-6).map(h => ({ role: h.role, content: h.content }));

    const response = await createClient(apiKey).chat.completions.create({
        model: MODEL,
        messages: [{ role: 'system', content: systemContext }, ...recentHistory, { role: 'user', content: message }],
        temperature: 0.25,
        max_completion_tokens: 1800,
    });

    return assertGeneratedContent(response.choices[0]?.message?.content || '', 'chat');
}
