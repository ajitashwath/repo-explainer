import request from 'supertest';
import { describe, expect, it } from 'vitest';
import app from './index';

describe('API validation', () => {
    it('exposes a health endpoint', async () => {
        const response = await request(app).get('/api/health');
        expect(response.status).toBe(200);
        expect(response.body.status).toBe('ok');
    });

    it('rejects invalid repo input before external calls', async () => {
        const response = await request(app).post('/api/parse-repo').send({ url: 'not-a-github-repo' });
        expect(response.status).toBe(400);
        expect(response.body.error).toMatch(/Invalid GitHub URL/);
    });

    it('rejects malformed personal Groq keys', async () => {
        const response = await request(app).post('/api/chat').send({ url: 'acme/widget', message: 'hello' }).set('x-groq-api-key', 'not-a-groq-key');
        expect(response.status).toBe(400);
        expect(response.body.error).toMatch(/Groq API key/);
    });

    it('validates explain depth before calling the model', async () => {
        const response = await request(app).post('/api/explain').send({ url: 'acme/widget', depth: 'invalid' });
        expect(response.status).toBe(400);
        expect(response.body.error).toMatch(/Depth must be/);
    });

    it('validates change-impact input before external calls', async () => {
        const response = await request(app).post('/api/change-impact').send({ url: 'acme/widget' });
        expect(response.status).toBe(400);
        expect(response.body.error).toMatch(/filePath/);
    });
});
