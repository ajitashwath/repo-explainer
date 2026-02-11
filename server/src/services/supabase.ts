/**
 * Local File-based Database Service
 * Replaces Supabase/Postgres with a simple JSON file.
 * NOTE: File is named 'supabase.ts' to avoid refactoring imports in other files.
 */

import { db } from '../utils/local-db';

// ----- Repos -----

export interface RepoRecord {
    id: string;
    github_url: string;
    owner: string;
    name: string;
    parsed_tree: any;
    repo_info: any;
    created_at: string;
}

/**
 * Find existing cached repo
 */
export async function findRepo(owner: string, name: string): Promise<RepoRecord | null> {
    console.log(`[LOCAL DB] Finding repo: ${owner}/${name}`);
    const repo = db.repos.find(owner, name);
    return repo as RepoRecord | null;
}

/**
 * Save parsed repo
 */
export async function saveRepo(
    githubUrl: string,
    owner: string,
    name: string,
    parsedTree: any,
    repoInfo: any
): Promise<string | null> {
    console.log(`[LOCAL DB] Saving repo: ${owner}/${name}`);
    const repo = db.repos.create({
        github_url: githubUrl,
        owner,
        name,
        parsed_tree: parsedTree,
        repo_info: repoInfo
    });
    return repo.id;
}

// ----- Explanations -----

export interface ExplanationRecord {
    id: string;
    repo_id: string;
    depth: string;
    content: string;
    created_at: string;
}

/**
 * Find cached explanation
 */
export async function findExplanation(repoId: string, depth: string): Promise<ExplanationRecord | null> {
    console.log(`[LOCAL DB] Finding explanation for repo ${repoId} @ ${depth}`);
    const explanation = db.explanations.find(repoId, depth);
    return explanation as ExplanationRecord | null;
}

/**
 * Save explanation
 */
export async function saveExplanation(repoId: string, depth: string, content: string): Promise<string | null> {
    console.log(`[LOCAL DB] Saving explanation for repo ${repoId} @ ${depth}`);
    const explanation = db.explanations.create({
        repo_id: repoId,
        depth,
        content
    });
    return explanation.id;
}
