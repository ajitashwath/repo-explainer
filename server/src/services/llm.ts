/**
 * LLM service — section-by-section repo explanation via OpenAI
 */

import OpenAI from 'openai';

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY || '',
});

const MODEL = process.env.OPENAI_MODEL || 'gpt-4o';

// System prompt base
const SYSTEM_PROMPT = `You are a brutally honest senior developer explaining a codebase.

Rules:
- Be clear, direct, and blunt.
- No buzzwords, no fluff, no corporate speak.
- Use plain English.
- Format output as clean Markdown.
- NEVER output the section title (e.g. "## Project Overview") as the first line. Start directly with the content.
- Use '###' for internal sub-headers. NEVER use '##' as it breaks the layout.
- Be extremely concise. Users want the "TL;DR", not an essay.`;

// Depth-specific instructions
const DEPTH_PROMPTS: Record<string, string> = {
    beginner: `The reader is a beginner. Explain choices simply.`,
    developer: `The reader is a developer. Skip basics. Focus on patterns and architecture. be efficient.`,
    advanced: `The reader is an expert. Focus on tradeoffs, edge cases, and "why".`,
};

export interface RepoContext {
    repoInfo: {
        full_name: string;
        description: string | null;
        language: string | null;
        stargazers_count: number;
        topics: string[];
    };
    treeString: string;
    fileContents: Map<string, string>;
    depth: string;
}

interface ExplanationSection {
    id: string;
    title: string;
    prompt: string;
}

function getSections(ctx: RepoContext): ExplanationSection[] {
    const fileList = Array.from(ctx.fileContents.keys()).join('\n');
    const fileContentsStr = Array.from(ctx.fileContents.entries())
        .map(([path, content]) => `--- ${path} ---\n${content.slice(0, 3000)}`)
        .join('\n\n');

    const repoSummary = `
Repository: ${ctx.repoInfo.full_name}
Description: ${ctx.repoInfo.description || 'None'}
Primary Language: ${ctx.repoInfo.language || 'Unknown'}
Stars: ${ctx.repoInfo.stargazers_count}
Topics: ${ctx.repoInfo.topics.join(', ') || 'None'}

File Tree:
${ctx.treeString}

Key File Contents:
${fileContentsStr}
  `.trim();

    return [
        {
            id: 'overview',
            title: '## Briefing',
            prompt: `${repoSummary}\n\nProvide a high-level briefing of this repository. What is it, who is it for, and what is the primary tech stack?
Rules:
- Max 3 sentences.
- Be extremely direct.
- No "This repository is..." boilerplate. Start with the subject.`,
        },
        {
            id: 'questions',
            title: '## Suggested Questions',
            prompt: `${repoSummary}\n\nGenerate 4 specific, technical follow-up questions a developer might ask about this repo.
Rules:
- Format as a purely bulleted list ( - Question? ).
- Questions should be about architecture, specific files, or tricky logic found in the context.
- Keep questions short (under 10 words).
- NO header, just the bullets.`,
        },
    ];
}

/**
 * Generate a single section explanation
 */
async function generateSection(section: ExplanationSection, depth: string): Promise<string> {
    const depthInstructions = DEPTH_PROMPTS[depth] || DEPTH_PROMPTS.developer;

    try {
        const response = await openai.chat.completions.create({
            model: MODEL,
            messages: [
                { role: 'system', content: `${SYSTEM_PROMPT}\n\n${depthInstructions}` },
                { role: 'user', content: section.prompt },
            ],
            temperature: 0.3,
            max_tokens: 1000, // Reduced token limit
        });

        return response.choices[0]?.message?.content?.trim() || 'Failed to generate this section.';
    } catch (error: any) {
        console.error(`[LLM] Error generating section "${section.id}":`, error.message);
        return `*Error generating this section: ${error.message}*`;
    }
}

/**
 * Generate full explanation — section by section
 * Returns the full markdown content
 */
export async function generateExplanation(ctx: RepoContext): Promise<string> {
    const sections = getSections(ctx);
    const results: string[] = [];

    results.push(`# ${ctx.repoInfo.full_name}\n`);

    if (ctx.repoInfo.description) {
        results.push(`> ${ctx.repoInfo.description}\n`);
    }

    results.push(`**Language:** ${ctx.repoInfo.language || 'Unknown'} · **Stars:** ${ctx.repoInfo.stargazers_count} · **Depth:** ${ctx.depth}\n`);
    results.push('---\n');

    // Generate sections sequentially to avoid rate limiting
    for (const section of sections) {
        console.log(`[LLM] Generating: ${section.title}`);
        const content = await generateSection(section, ctx.depth);
        results.push(`${section.title}\n\n${content}\n`);
    }

    return results.join('\n');
}

/**
 * Generate streaming explanation — yields markdown chunks
 */
export async function* generateExplanationStream(ctx: RepoContext): AsyncGenerator<string> {
    const sections = getSections(ctx);

    yield `# ${ctx.repoInfo.full_name}\n\n`;

    if (ctx.repoInfo.description) {
        yield `> ${ctx.repoInfo.description}\n\n`;
    }

    yield `**Language:** ${ctx.repoInfo.language || 'Unknown'} · **Stars:** ${ctx.repoInfo.stargazers_count} · **Depth:** ${ctx.depth}\n\n---\n\n`;

    for (const section of sections) {
        yield `${section.title}\n\n`;

        const depthInstructions = DEPTH_PROMPTS[ctx.depth] || DEPTH_PROMPTS.developer;

        try {
            const stream = await openai.chat.completions.create({
                model: MODEL,
                messages: [
                    { role: 'system', content: `${SYSTEM_PROMPT}\n\n${depthInstructions}` },
                    { role: 'user', content: section.prompt },
                ],
                temperature: 0.3,
                max_tokens: 1000,
                stream: true,
            });

            for await (const chunk of stream) {
                const content = chunk.choices[0]?.delta?.content;
                if (content) yield content;
            }

            yield '\n\n';
        } catch (error: any) {
            yield `*Error: ${error.message}*\n\n`;
        }
    }
}

/**
 * Generate change impact analysis for a specific file
 */
export async function generateChangeImpact(
    ctx: RepoContext,
    filePath: string
): Promise<string> {
    const fileContentsStr = Array.from(ctx.fileContents.entries())
        .map(([path, content]) => `--- ${path} ---\n${content.slice(0, 2000)}`)
        .join('\n\n');

    const prompt = `
Repository: ${ctx.repoInfo.full_name}
File Tree:
${ctx.treeString}

Key File Contents:
${fileContentsStr}

TASK: Analyze the impact of changing the file: \`${filePath}\`

Provide:
1. **What Will Likely Break** — List specific files/features that could break if this file is modified
2. **What Depends On This File** — List files that import from or depend on this file
3. **Risk Level** — Assess the risk (Low/Medium/High)

Be specific. Reference actual file paths from the tree. No vague answers.
  `.trim();

    try {
        const response = await openai.chat.completions.create({
            model: MODEL,
            messages: [
                { role: 'system', content: SYSTEM_PROMPT },
                { role: 'user', content: prompt },
            ],
            temperature: 0.3,
            max_tokens: 1000,
        });

        return response.choices[0]?.message?.content?.trim() || 'Failed to generate impact analysis.';
    } catch (error: any) {
        console.error(`[LLM] Error generating change impact:`, error.message);
        return `*Error: ${error.message}*`;
    }
}

/**
 * Chat with Repo
 * Allows users to ask follow-up questions
 */
export async function chatWithRepo(
    ctx: RepoContext,
    message: string,
    history: { role: 'user' | 'assistant'; content: string }[] = []
): Promise<string> {
    const fileContentsStr = Array.from(ctx.fileContents.entries())
        .map(([path, content]) => `--- ${path} ---\n${content.slice(0, 2000)}`)
        .join('\n\n');

    const systemContext = `
${SYSTEM_PROMPT}

You are chatting with a user about the following repository:
Repository: ${ctx.repoInfo.full_name}
Description: ${ctx.repoInfo.description || 'None'}

File Tree:
${ctx.treeString}

Key Files Context:
${fileContentsStr}

Answer the user's question specifically about this repository. Use the provided context.
Be concise.
    `.trim();

    // Limit history to last 6 messages to save tokens
    const recentHistory = history.slice(-6).map(h => ({ role: h.role, content: h.content }));

    try {
        const response = await openai.chat.completions.create({
            model: MODEL,
            messages: [
                { role: 'system', content: systemContext },
                ...recentHistory,
                { role: 'user', content: message }
            ],
            temperature: 0.3,
            max_tokens: 1000,
        });

        return response.choices[0]?.message?.content?.trim() || 'No response generated.';

    } catch (error: any) {
        console.error('[LLM] Chat error:', error.message);
        return `*Error: ${error.message}*`;
    }
}
