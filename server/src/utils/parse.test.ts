import { describe, expect, it } from 'vitest';
import { filterTree, getFilesToRead, parseGitHubUrl, scorePriority } from './parse';

describe('repo parsing utilities', () => {
    it('parses GitHub URLs and shorthand', () => {
        expect(parseGitHubUrl('https://github.com/acme/widget.git')).toEqual({ owner: 'acme', repo: 'widget' });
        expect(parseGitHubUrl('acme/widget')).toEqual({ owner: 'acme', repo: 'widget' });
        expect(parseGitHubUrl('not a repo')).toBeNull();
    });

    it('prioritizes entry points and filters unsafe/large paths', () => {
        expect(scorePriority('src/index.ts')).toBe(1);
        const files = filterTree([
            { path: 'package.json', type: 'blob', size: 10 },
            { path: 'node_modules/x.js', type: 'blob', size: 10 },
            { path: 'huge.ts', type: 'blob', size: 300_000 },
        ]);
        expect(files.map(file => file.path)).toEqual(['package.json']);
        expect(getFilesToRead(files)).toHaveLength(1);
    });
});
