/**
 * API routes for repo parsing, explanation, and change impact
 */

import { Router, Request, Response } from 'express';
import { parseGitHubUrl, filterTree, getFilesToRead, buildTreeString } from '../utils/parse';
import { getRepoInfo, fetchRepoTree, fetchMultipleFiles } from '../services/github';
import { generateExplanation, generateExplanationStream, generateChangeImpact, chatWithRepo, RepoContext } from '../services/llm';
import { findRepo, saveRepo, findExplanation, saveExplanation } from '../services/supabase';

export const repoRoutes = Router();

/**
 * POST /api/parse-repo
 * Validates GitHub URL, fetches tree, applies parsing rules
 */
repoRoutes.post('/parse-repo', async (req: Request, res: Response) => {
    try {
        const { url } = req.body;

        if (!url) {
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
                cached: true,
            });
        }

        console.log(`[PARSE] Fetching repo: ${owner}/${repo}`);

        // Fetch repo info + tree in parallel
        const [repoInfo, rawTree] = await Promise.all([
            getRepoInfo(owner, repo),
            fetchRepoTree(owner, repo, 'HEAD'),
        ]);

        // Apply parsing rules
        const filteredTree = filterTree(rawTree);
        const treeString = buildTreeString(filteredTree);

        console.log(`[PARSE] ${rawTree.length} items → ${filteredTree.length} after filtering`);

        // Save to DB
        const id = await saveRepo(url, owner, repo, { files: filteredTree, treeString }, repoInfo);

        return res.json({
            id,
            owner,
            repo,
            repoInfo,
            tree: { files: filteredTree, treeString },
            fileCount: filteredTree.filter(f => f.type === 'file').length,
            cached: false,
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

        if (!url) {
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
            if (cachedExplanation) {
                console.log(`[CACHE] Found cached explanation for ${owner}/${repo} @ ${depth}`);
                return res.json({
                    repoId: cachedRepo.id,
                    explanation: cachedExplanation.content,
                    cached: true,
                });
            }
        }

        if (!process.env.OPENAI_API_KEY) {
            return res.status(500).json({ error: 'OPENAI_API_KEY not configured. Set it in server/.env' });
        }

        console.log(`[EXPLAIN] Generating explanation for ${owner}/${repo} @ ${depth}`);

        // Fetch repo info + tree
        const [repoInfo, rawTree] = await Promise.all([
            getRepoInfo(owner, repo),
            fetchRepoTree(owner, repo, 'HEAD'),
        ]);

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
            for await (const chunk of generateExplanationStream(ctx)) {
                fullContent += chunk;
                res.write(chunk);
            }
            res.end();

            // Cache in background
            if (cachedRepo) {
                await saveExplanation(cachedRepo.id, depth, fullContent);
            } else {
                const repoId = await saveRepo(url, owner, repo, { files: filteredTree, treeString }, repoInfo);
                if (repoId) await saveExplanation(repoId, depth, fullContent);
            }
        } else {
            // Full response
            const explanation = await generateExplanation(ctx);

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
            });
        }
    } catch (error: any) {
        console.error('[EXPLAIN ERROR]', error.message);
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

        if (!url || !filePath) {
            return res.status(400).json({ error: 'Both url and filePath are required' });
        }

        const parsed = parseGitHubUrl(url);
        if (!parsed) {
            return res.status(400).json({ error: 'Invalid GitHub URL' });
        }

        if (!process.env.OPENAI_API_KEY) {
            return res.status(500).json({ error: 'OPENAI_API_KEY not configured.' });
        }

        const { owner, repo } = parsed;

        console.log(`[IMPACT] Analyzing change impact for ${filePath} in ${owner}/${repo}`);

        const [repoInfo, rawTree] = await Promise.all([
            getRepoInfo(owner, repo),
            fetchRepoTree(owner, repo, 'HEAD'),
        ]);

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

        const impact = await generateChangeImpact(ctx, filePath);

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

        if (!url || !message) {
            return res.status(400).json({ error: 'URL and message are required' });
        }

        const parsed = parseGitHubUrl(url);
        if (!parsed) {
            return res.status(400).json({ error: 'Invalid GitHub URL' });
        }

        const { owner, repo } = parsed;

        // Fetch repo info + tree (re-using existing logic for now)
        // In a real app we'd load from vector DB, but here we rebuild context
        // for "stateless" simplicity or load from cache if possible.
        // For now, let's keep it simple and just re-fetch/read key files logic
        // or optimize by checking memory/cache. 

        // Optimization: Use Supabase cache if available to get the tree, 
        // but we still need file contents.

        const [repoInfo, rawTree] = await Promise.all([
            getRepoInfo(owner, repo),
            fetchRepoTree(owner, repo, 'HEAD'),
        ]);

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

        const reply = await chatWithRepo(ctx, message, history || []);

        return res.json({
            reply,
        });

    } catch (error: any) {
        console.error('[CHAT ERROR]', error.message);
        return res.status(500).json({ error: error.message });
    }
});
