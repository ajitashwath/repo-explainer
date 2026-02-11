import fs from 'fs';
import path from 'path';

const DB_PATH = path.join(__dirname, '../../data/db.json');
const DB_DIR = path.dirname(DB_PATH);

interface DB {
    repos: any[];
    explanations: any[];
}

// Initial state
const defaultData: DB = {
    repos: [],
    explanations: []
};

// Ensure DB exists
if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true });
}
if (!fs.existsSync(DB_PATH)) {
    fs.writeFileSync(DB_PATH, JSON.stringify(defaultData, null, 2));
}

// Helper to read DB
function readDB(): DB {
    try {
        const data = fs.readFileSync(DB_PATH, 'utf8');
        return JSON.parse(data);
    } catch (err) {
        return defaultData;
    }
}

// Helper to write DB
function writeDB(data: DB) {
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
}

export const db = {
    repos: {
        find: (owner: string, name: string) => {
            const data = readDB();
            return data.repos.find((r) => r.owner === owner && r.name === name) || null;
        },
        create: (repo: any) => {
            const data = readDB();
            // Remove existing if any (upsert logic simple version)
            const idx = data.repos.findIndex(r => r.owner === repo.owner && r.name === repo.name);
            if (idx >= 0) {
                // Update
                data.repos[idx] = { ...data.repos[idx], ...repo };
                writeDB(data);
                return data.repos[idx];
            } else {
                // Insert
                repo.id = repo.id || crypto.randomUUID();
                repo.created_at = new Date().toISOString();
                data.repos.unshift(repo); // Newest first
                writeDB(data);
                return repo;
            }
        }
    },
    explanations: {
        find: (repoId: string, depth: string) => {
            const data = readDB();
            return data.explanations.find((e) => e.repo_id === repoId && e.depth === depth) || null;
        },
        create: (explanation: any) => {
            const data = readDB();
            const idx = data.explanations.findIndex(e => e.repo_id === explanation.repo_id && e.depth === explanation.depth);
            if (idx >= 0) {
                data.explanations[idx] = { ...data.explanations[idx], ...explanation };
                writeDB(data);
                return data.explanations[idx];
            } else {
                explanation.id = explanation.id || crypto.randomUUID();
                explanation.created_at = new Date().toISOString();
                data.explanations.unshift(explanation);
                writeDB(data);
                return explanation;
            }
        }
    }
};
