/**
 * API routes for repo parsing, explanation, and change impact
 */

import { Router, Request, Response } from 'express';
import { parseGitHubUrl, filterTree, getFilesToRead, buildTreeString } from '../utils/parse';
import { getRepoInfo, fetchRepoTree, fetchMultipleFiles } from '../services/github';
import { generateExplanation, generateExplanationStream, generateChangeImpact, chatWithRepo, MODEL, RepoContext, EXPLANATION_SCHEMA_VERSION, isUsableBriefing } from '../services/llm';
import { findRepo, saveRepo, findExplanation, saveExplanation } from '../services/memory-cache';

export const repoRoutes = Router();
const MAX_URL_LENGTH = 500;
const MAX_FILE_PATH_LENGTH = 500;
const MAX_CHAT_MESSAGE_LENGTH = 6000;
const MAX_HISTORY_ITEMS = 12;

function requestApiKey(req: Request): string | undefined {
    const value = req.header('x-groq-api-key');
    const trimmed = value?.trim();
    if (!trimmed || trimmed.length > 300 || !/^gsk_[A-Za-z0-9_-]{20,}$/.test(trimmed)) return undefined;
    return trimmed;
}

function hasInvalidPersonalKey(req: Request): boolean {
    const value = req.header('x-groq-api-key')?.trim();
    return Boolean(value && !/^gsk_[A-Za-z0-9_-]{20,}$/.test(value));
}

function hasApiKey(apiKey?: string): boolean {
    return Boolean(apiKey || process.env.GROQ_API_KEY?.trim());
}

repoRoutes.get('/config', (_req: Request, res: Response) => {
    res.json({
        provider: 'groq',
        model: MODEL,
        hasBuiltInKey: Boolean(process.env.GROQ_API_KEY?.trim()),
    });
});

/**
 * POST /api/parse-repo
 * Validates GitHub URL, fetches tree, applies parsing rules
 */
repoRoutes.post('/parse-repo', async (req: Request, res: Response) => {
    try {
        const { url } = req.body;

        if (!url || typeof url !== 'string' || url.length > MAX_URL_LENGTH) {
            return res.status(400).json({ error: 'GitHub URL is required' });
        }

        const parsed = parseGitHubUrl(url);
        if (!parsed) {
            return res.status(400).json({ error: 'Invalid GitHub URL. Use format: https://github.com/owner/repo' });
        }

        const { owner, repo } = parsed;

        // Check cache first
        const cached = await findRepo(owner, repo);
        if (cached) {
            console.log(`[CACHE] Found cached repo: ${owner}/${repo}`);
            return res.json({
                id: cached.id,
                owner,
                repo,
                repoInfo: cached.repo_info,
                tree: cached.parsed_tree,
                fileCount: cached.parsed_tree?.files?.filter((file: { type: string }) => file.type === 'file').length || 0,
                cached: true,
                analysisMeta: cached.parsed_tree?.analysisMeta,
            });
        }

        console.log(`[PARSE] Fetching repo: ${owner}/${repo}`);

        // Fetch repo info + tree in parallel
        const [repoInfo, treeResult] = await Promise.all([
            getRepoInfo(owner, repo),
            fetchRepoTree(owner, repo, 'HEAD'),
        ]);

        // Apply parsing rules
        const rawTree = treeResult.items;
        const filteredTree = filterTree(rawTree);
        const treeString = buildTreeString(filteredTree);

        console.log(`[PARSE] ${rawTree.length} items → ${filteredTree.length} after filtering`);

        // Save to DB
        const id = await saveRepo(url, owner, repo, { files: filteredTree, treeString, analysisMeta: { truncated: treeResult.truncated, treeItemsReturned: rawTree.length, filesIncluded: filteredTree.filter(f => f.type === 'file').length } }, repoInfo);

        return res.json({
            id,
            owner,
            repo,
            repoInfo,
            tree: { files: filteredTree, treeString },
            fileCount: filteredTree.filter(f => f.type === 'file').length,
            cached: false,
            analysisMeta: { truncated: treeResult.truncated, treeItemsReturned: rawTree.length, filesIncluded: filteredTree.filter(f => f.type === 'file').length },
        });
    } catch (error: any) {
        console.error('[PARSE ERROR]', error.message);
        return res.status(500).json({ error: error.message });
    }
});

/**
 * POST /api/explain
 * Generates explanation for a parsed repo
 */
repoRoutes.post('/explain', async (req: Request, res: Response) => {
    try {
        const { url, depth = 'developer', stream = false, force = false } = req.body;

        if (!url || typeof url !== 'string' || url.length > MAX_URL_LENGTH) {
            return res.status(400).json({ error: 'GitHub URL is required' });
        }

        if (!['beginner', 'developer', 'advanced'].includes(depth)) {
            return res.status(400).json({ error: 'Depth must be: beginner, developer, or advanced' });
        }

        const parsed = parseGitHubUrl(url);
        if (!parsed) {
            return res.status(400).json({ error: 'Invalid GitHub URL' });
        }

        const { owner, repo } = parsed;

        // Check for cached explanation
        const cachedRepo = await findRepo(owner, repo);
        if (cachedRepo && !force) {
            const cachedExplanation = await findExplanation(cachedRepo.id, depth);
            const isCurrentFormat = cachedExplanation?.schema_version === EXPLANATION_SCHEMA_VERSION;
            if (cachedExplanation && isCurrentFormat) {
                console.log(`[CACHE] Found cached explanation for ${owner}/${repo} @ ${depth}`);
                if (stream) {
                    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
                    res.setHeader('Cache-Control', 'no-cache');
                    return res.end(cachedExplanation.content);
                }
                return res.json({
                    repoId: cachedRepo.id,
                    explanation: cachedExplanation.content,
                    cached: true,
                });
            }
        }

        if (hasInvalidPersonalKey(req)) return res.status(400).json({ error: 'Invalid Groq API key format. Keys should start with gsk_.' });
        const apiKey = requestApiKey(req);
        if (!hasApiKey(apiKey)) {
            return res.status(400).json({ error: 'Add a Groq API key in Settings or configure GROQ_API_KEY on the server.' });
        }

        console.log(`[EXPLAIN] Generating explanation for ${owner}/${repo} @ ${depth}`);

        // Fetch repo info + tree
        const [repoInfo, treeResult] = await Promise.all([
            getRepoInfo(owner, repo),
            fetchRepoTree(owner, repo, 'HEAD'),
        ]);

        const rawTree = treeResult.items;
        const filteredTree = filterTree(rawTree);
        const treeString = buildTreeString(filteredTree);
        const filesToRead = getFilesToRead(filteredTree);

        console.log(`[EXPLAIN] Reading ${filesToRead.length} key files...`);

        // Fetch file contents
        const fileContents = await fetchMultipleFiles(
            owner,
            repo,
            filesToRead.map(f => f.path)
        );

        const ctx: RepoContext = {
            repoInfo,
            treeString,
            fileContents,
            depth,
        };

        if (stream) {
            // Streaming response
            res.setHeader('Content-Type', 'text/plain; charset=utf-8');
            res.setHeader('Transfer-Encoding', 'chunked');
            res.setHeader('Cache-Control', 'no-cache');

            let fullContent = '';
            for await (const chunk of generateExplanationStream(ctx, apiKey)) {
                fullContent += chunk;
                res.write(chunk);
            }
            // Cache in background
            if (isUsableBriefing(fullContent) && cachedRepo) {
                await saveExplanation(cachedRepo.id, depth, fullContent);
            } else if (isUsableBriefing(fullContent)) {
                const repoId = await saveRepo(url, owner, repo, { files: filteredTree, treeString }, repoInfo);
                if (repoId) await saveExplanation(repoId, depth, fullContent);
            } else if (!isUsableBriefing(fullContent)) {
                // The stream has already started, so make the failure explicit and never cache it.
                res.write('\n\n> Analysis failed: the model returned incomplete content. Please retry.');
            }
            res.end();
        } else {
            // Full response
            const explanation = await generateExplanation(ctx, apiKey);

            // Cache
            let repoId = cachedRepo?.id;
            if (!repoId) {
                repoId = await saveRepo(url, owner, repo, { files: filteredTree, treeString }, repoInfo) || undefined;
            }
            if (repoId) {
                await saveExplanation(repoId, depth, explanation);
            }

            return res.json({
                repoId,
                explanation,
                cached: false,
                analysisMeta: { truncated: treeResult.truncated, treeItemsReturned: rawTree.length, filesRead: filesToRead.length },
            });
        }
    } catch (error: any) {
        console.error('[EXPLAIN ERROR]', error.message);
        if (res.headersSent) return res.end('\n\n> Analysis failed while generating the briefing. Please retry.');
        return res.status(500).json({ error: error.message });
    }
});

/**
 * POST /api/change-impact
 * Analyzes impact of changing a specific file
 */
repoRoutes.post('/change-impact', async (req: Request, res: Response) => {
    try {
        const { url, filePath } = req.body;

        if (!url || !filePath || typeof url !== 'string' || typeof filePath !== 'string' || url.length > MAX_URL_LENGTH || filePath.length > MAX_FILE_PATH_LENGTH) {
            return res.status(400).json({ error: 'Both url and filePath are required' });
        }

        const parsed = parseGitHubUrl(url);
        if (!parsed) {
            return res.status(400).json({ error: 'Invalid GitHub URL' });
        }

        if (hasInvalidPersonalKey(req)) return res.status(400).json({ error: 'Invalid Groq API key format. Keys should start with gsk_.' });
        const apiKey = requestApiKey(req);
        if (!hasApiKey(apiKey)) {
            return res.status(400).json({ error: 'Add a Groq API key in Settings or configure GROQ_API_KEY on the server.' });
        }

        const { owner, repo } = parsed;

        console.log(`[IMPACT] Analyzing change impact for ${filePath} in ${owner}/${repo}`);

        const [repoInfo, treeResult] = await Promise.all([
            getRepoInfo(owner, repo),
            fetchRepoTree(owner, repo, 'HEAD'),
        ]);

        const rawTree = treeResult.items;
        const filteredTree = filterTree(rawTree);
        const treeString = buildTreeString(filteredTree);
        const filesToRead = getFilesToRead(filteredTree);

        const fileContents = await fetchMultipleFiles(
            owner,
            repo,
            filesToRead.map(f => f.path)
        );

        const ctx: RepoContext = {
            repoInfo,
            treeString,
            fileContents,
            depth: 'advanced',
        };

        const impact = await generateChangeImpact(ctx, filePath, apiKey);

        return res.json({
            filePath,
            impact,
        });
    } catch (error: any) {
        console.error('[IMPACT ERROR]', error.message);
        return res.status(500).json({ error: error.message });
    }
});

/**
 * POST /api/chat
 * Chat with the repo context
 */
repoRoutes.post('/chat', async (req: Request, res: Response) => {
    try {
        const { url, message, history } = req.body;

        if (!url || !message || typeof url !== 'string' || typeof message !== 'string' || url.length > MAX_URL_LENGTH || message.length > MAX_CHAT_MESSAGE_LENGTH) {
            return res.status(400).json({ error: 'URL and message are required' });
        }

        const parsed = parseGitHubUrl(url);
        if (!parsed) {
            return res.status(400).json({ error: 'Invalid GitHub URL' });
        }

        const { owner, repo } = parsed;
        if (hasInvalidPersonalKey(req)) return res.status(400).json({ error: 'Invalid Groq API key format. Keys should start with gsk_.' });
        const apiKey = requestApiKey(req);

        if (!hasApiKey(apiKey)) {
            return res.status(400).json({ error: 'Add a Groq API key in Settings or configure GROQ_API_KEY on the server.' });
        }

        // Fetch repo info + tree (re-using existing logic for now)
        // In a real app we'd load from vector DB, but here we rebuild context
        // for "stateless" simplicity or load from cache if possible.
        // For now, let's keep it simple and just re-fetch/read key files logic
        // or optimize by checking memory/cache. 

        // Optimization: Use Supabase cache if available to get the tree, 
        // but we still need file contents.

        const [repoInfo, treeResult] = await Promise.all([
            getRepoInfo(owner, repo),
            fetchRepoTree(owner, repo, 'HEAD'),
        ]);

        const rawTree = treeResult.items;
        const filteredTree = filterTree(rawTree);
        const treeString = buildTreeString(filteredTree);
        const filesToRead = getFilesToRead(filteredTree);

        const fileContents = await fetchMultipleFiles(
            owner,
            repo,
            filesToRead.map(f => f.path)
        );

        const ctx: RepoContext = {
            repoInfo,
            treeString,
            fileContents,
            depth: 'developer', // Default depth for chat context
        };

        const safeHistory = Array.isArray(history) ? history.slice(-MAX_HISTORY_ITEMS).filter((item: any) => item && (item.role === 'user' || item.role === 'assistant') && typeof item.content === 'string' && item.content.length <= MAX_CHAT_MESSAGE_LENGTH) : [];
        const reply = await chatWithRepo(ctx, message, safeHistory, apiKey);

        return res.json({
            reply,
        });

    } catch (error: any) {
        console.error('[CHAT ERROR]', error.message);
        return res.status(500).json({ error: error.message });
    }
});
