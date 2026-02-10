/**
 * Supabase client and DB helpers
 */

import { createClient, SupabaseClient } from '@supabase/supabase-js';

let supabase: SupabaseClient | null = null;

function getClient(): SupabaseClient | null {
    if (supabase) return supabase;

    const url = process.env.SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_KEY;

    if (!url || !key || url === 'https://your-project.supabase.co') {
        console.warn('[WARN] Supabase not configured — running without database caching');
        return null;
    }

    supabase = createClient(url, key);
    return supabase;
}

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
    const client = getClient();
    if (!client) return null;

    const { data, error } = await client
        .from('repos')
        .select('*')
        .eq('owner', owner)
        .eq('name', name)
        .order('created_at', { ascending: false })
        .limit(1)
        .single();

    if (error || !data) return null;
    return data as RepoRecord;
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
    const client = getClient();
    if (!client) return null;

    const { data, error } = await client
        .from('repos')
        .insert({ github_url: githubUrl, owner, name, parsed_tree: parsedTree, repo_info: repoInfo })
        .select('id')
        .single();

    if (error) {
        console.error('[DB] Failed to save repo:', error.message);
        return null;
    }
    return data.id;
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
    const client = getClient();
    if (!client) return null;

    const { data, error } = await client
        .from('explanations')
        .select('*')
        .eq('repo_id', repoId)
        .eq('depth', depth)
        .order('created_at', { ascending: false })
        .limit(1)
        .single();

    if (error || !data) return null;
    return data as ExplanationRecord;
}

/**
 * Save explanation
 */
export async function saveExplanation(repoId: string, depth: string, content: string): Promise<string | null> {
    const client = getClient();
    if (!client) return null;

    const { data, error } = await client
        .from('explanations')
        .insert({ repo_id: repoId, depth, content })
        .select('id')
        .single();

    if (error) {
        console.error('[DB] Failed to save explanation:', error.message);
        return null;
    }
    return data.id;
}
