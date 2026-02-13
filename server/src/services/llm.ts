/**
 * LLM service — section-by-section repo explanation via OpenAI
 */

import OpenAI from 'openai';

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY || '',
});

const MODEL = process.env.OPENAI_MODEL || 'gpt-4o';

// System prompt base
const SYSTEM_PROMPT = `You are a brutally honest senior developer explaining a codebase to someone new. 

Rules:
- Be clear, direct, and blunt
- No buzzwords, no fluff, no corporate speak
- Use plain English
- If something is messy, say it's messy
- If something is clever, explain why
- Format output as clean Markdown
- Use code blocks for file names and paths
- Keep explanations scannable with headers and bullet points
- NEVER output the section title (e.g. "## What Problem...") as the first line. Start directly with the content.
- Use '###' for internal sub-headers. NEVER use '##' as it breaks the layout.
- Be concise. Less is more.`;

// Depth-specific instructions
const DEPTH_PROMPTS: Record<string, string> = {
    beginner: `The reader is a beginner. Assume they know basic programming but nothing about this specific stack. Explain every technology choice. Define acronyms. Be thorough but not condescending.`,
    developer: `The reader is a working developer. They know common stacks and patterns. Skip the basics, focus on architecture decisions, patterns used, and how things connect. Be efficient.`,
    advanced: `The reader is experienced. They want architecture, tradeoffs, edge cases, and the "why" behind decisions. Point out potential issues, scaling concerns, and clever/stupid design choices.`,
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
            id: 'problem',
            title: '## What Problem This Repo Solves',
            prompt: `${repoSummary}\n\nBased on the above, explain what problem this repository solves. Be specific. What does this thing actually DO? Who would use it and why? Keep it to 3 sentences max. Direct and to the point.`,
        },
        {
            id: 'audience',
            title: '## Who This Is For',
            prompt: `${repoSummary}\n\nWho is the target audience? library for devs? tool for end users? 2 sentences max.`,
        },
        {
            id: 'architecture',
            title: '## High-Level Architecture',
            prompt: `${repoSummary}\n\nDescribe the high-level architecture. Major components? Communication patterns? standard MVC? Microservices? Bullet list.`,
        },
        {
            id: 'folders',
            title: '## Folder-by-Folder Breakdown',
            prompt: `${repoSummary}\n\nExplain the *critical* folders only. Skip trivial ones.
For each important folder, use this format:

### \`folder/path\`
One sentence explaining what lives here.

Limit to the top 5 folders.`,
        },
        {
            id: 'entry_point',
            title: '## Application Entry Point',
            prompt: `${repoSummary}\n\nIdentify the main entry point(s). Where does execution start? Briefly explain the startup flow.`,
        },
        {
            id: 'must_read',
            title: '## Files You Must Read First',
            prompt: `${repoSummary}\n\nList the 3-5 most important files.
Format as a numbered list:
1. **\`path/to/file\`**: One sentence on why it's critical.`,
        },
        {
            id: 'dont_touch',
            title: '## Files You Should NOT Touch Casually',
            prompt: `${repoSummary}\n\nList files that are fragile or core infrastructure.
Format as a bullet list:
- **\`path/to/file\`**: Why it's risky (e.g. "Complex regex magic").`,
        },
        {
            id: 'bug_hotspots',
            title: '## Where Bugs Usually Hide',
            prompt: `${repoSummary}\n\nIdentify areas where bugs are most likely to occur. Complex logic? Fragile dependencies? 3-5 bullet points.`,
        },
        {
            id: 'open_source',
            title: '## Potential Open Sourcing Options',
            prompt: `${repoSummary}\n\nAnalyze this repo's potential for open-source contribution/monetization.
Provide:
1. **Commercial Potential**: Can this be wrapped as a SaaS? (Yes/No + 1 sentence why).
2. **Contribution Areas**: Where could community devs easily contribute? (e.g. "Adding new adapters", "UI Themes").
3. **License Check**: Based on the files, is there a license? If not, recommend one.`,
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
            max_tokens: 1500,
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
                max_tokens: 1500,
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
3. **What This File Depends On** — List this file's own dependencies
4. **Risk Level** — Assess the risk:
   - 🟢 Low — mostly isolated, changes here are safe
   - 🟡 Medium — shared logic, test after changes
   - 🔴 High — core system file, changes ripple everywhere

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
            max_tokens: 2000,
        });

        return response.choices[0]?.message?.content?.trim() || 'Failed to generate impact analysis.';
    } catch (error: any) {
        console.error(`[LLM] Error generating change impact:`, error.message);
        return `*Error: ${error.message}*`;
    }
}
