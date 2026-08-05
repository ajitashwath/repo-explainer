# Repo Explainer

Repo Explainer turns a GitHub repository into a practical engineering briefing: architecture, setup, critical paths, watch-outs, a file map, change-impact analysis, and grounded follow-up chat.

## Stack

- Next.js 16 + React 19 + Tailwind CSS 4
- Express 5 + TypeScript 7
- Official `groq-sdk` with `llama-3.3-70b-versatile` by default
- GitHub REST API and a local JSON cache

## Run locally

1. Run `npm install` from the repository root.
2. Run `npm run install:all` if the nested dependencies are not installed yet.
3. Copy `server/.env.example` to `server/.env`.
4. Add `GROQ_API_KEY` for the built-in key path, or leave it blank and paste a personal key in the UI.
5. Run `npm run dev` from the repository root.

The client defaults to `http://localhost:3001`. Set `NEXT_PUBLIC_API_URL` when the API is deployed elsewhere.
For local development, copy `client/.env.local.example` to `client/.env.local`; do not point the local client at the production API.

The repository cache is process-local and ephemeral by design. It never writes to the deployment filesystem, which keeps the API safe on Vercel/serverless. Use Supabase or Redis if durable shared caching is needed later.

## Key handling

The optional personal key is stored in `sessionStorage` for the current browser session and sent as `x-groq-api-key` per request. The server does not persist it or include it in logs. The built-in key is read only from `GROQ_API_KEY` on the server.

## Verification

```text
server: npm run build
client: npm run build
```
