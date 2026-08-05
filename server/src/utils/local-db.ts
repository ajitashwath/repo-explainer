/**
 * Ephemeral process-local cache.
 *
 * This service deliberately has no filesystem access. Vercel's function
 * bundle is read-only, and durable caching belongs in Supabase/Redis rather
 * than a JSON file next to the deployed code.
 */
interface DB {
    repos: any[];
    explanations: any[];
}

const data: DB = {
    repos: [],
    explanations: [],
};

export const db = {
    repos: {
        find: (owner: string, name: string) =>
            data.repos.find((repo) => repo.owner === owner && repo.name === name) || null,

        create: (repo: any) => {
            const index = data.repos.findIndex((item) => item.owner === repo.owner && item.name === repo.name);
            if (index >= 0) {
                data.repos[index] = { ...data.repos[index], ...repo };
                return data.repos[index];
            }

            const record = {
                ...repo,
                id: repo.id || crypto.randomUUID(),
                created_at: new Date().toISOString(),
            };
            data.repos.unshift(record);
            return record;
        },
    },
    explanations: {
        find: (repoId: string, depth: string) =>
            data.explanations.find((item) => item.repo_id === repoId && item.depth === depth) || null,

        create: (explanation: any) => {
            const index = data.explanations.findIndex(
                (item) => item.repo_id === explanation.repo_id && item.depth === explanation.depth,
            );
            if (index >= 0) {
                data.explanations[index] = { ...data.explanations[index], ...explanation };
                return data.explanations[index];
            }

            const record = {
                ...explanation,
                id: explanation.id || crypto.randomUUID(),
                created_at: new Date().toISOString(),
            };
            data.explanations.unshift(record);
            return record;
        },
    },
};
