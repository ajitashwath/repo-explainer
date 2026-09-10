/** Process-local cache. It is intentionally ephemeral and is cleared on restart. */
import { db } from '../utils/local-db';

export const CACHE_SCHEMA_VERSION = 2;

export interface RepoRecord {
    id: string;
    github_url: string;
    owner: string;
    name: string;
    parsed_tree: any;
    repo_info: any;
    created_at: string;
}

export interface ExplanationRecord {
    id: string;
    repo_id: string;
    depth: string;
    content: string;
    schema_version: number;
    created_at: string;
}

export async function findRepo(owner: string, name: string): Promise<RepoRecord | null> {
    return db.repos.find(owner, name) as RepoRecord | null;
}

export async function saveRepo(githubUrl: string, owner: string, name: string, parsedTree: any, repoInfo: any): Promise<string | null> {
    return db.repos.create({ github_url: githubUrl, owner, name, parsed_tree: parsedTree, repo_info: repoInfo }).id;
}

export async function findExplanation(repoId: string, depth: string): Promise<ExplanationRecord | null> {
    return db.explanations.find(repoId, depth) as ExplanationRecord | null;
}

export async function saveExplanation(repoId: string, depth: string, content: string): Promise<string | null> {
    return db.explanations.create({ repo_id: repoId, depth, content, schema_version: CACHE_SCHEMA_VERSION }).id;
}
