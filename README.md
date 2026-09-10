# Repo Explainer

Repo Explainer turns a GitHub repository into a practical engineering briefing: architecture, setup, critical paths, watch-outs, a file map, change-impact analysis, and grounded follow-up chat.

The project has two runtime parts: a Next.js App Router client in `client/` and an Express API in `server/`. The client owns the product pages, SEO metadata, static content, cookie preference, and briefing UI. The API validates GitHub repositories, samples high-signal files, calls Groq, and keeps an ephemeral process-local cache.

## Stack

- Next.js 16 + React 19 + Tailwind CSS 4
- Express 5 + TypeScript 7
- Official `groq-sdk` with `openai/gpt-oss-120b` by default
- GitHub REST API and an ephemeral process-local cache

## Site surface

The public client includes:

- `/` — repository briefing entry point
- `/explain` — streamed briefing, file map, change impact, and repo chat
- `/about` — product principles, limits, and guarantee statement
- `/contact` — configurable email and optional tap-to-call support number
- `/gallery` — before/after briefing example
- `/services/repository-briefings`, `/services/change-impact`, `/services/repo-chat` — service pages
- `/blog` plus five static posts — repository onboarding notes
- `/terms` — Terms of Use
- `/sitemap.xml`, `/robots.txt`, `/llms.txt` — crawler and AI-reader resources

## Run locally

1. Run `npm install` from the repository root.
2. Run `npm run install:all` if the nested dependencies are not installed yet.
3. Copy `server/.env.example` to `server/.env`.
4. Add `GROQ_API_KEY` for the built-in key path, or leave it blank and paste a personal key in the UI.
5. Run `npm run dev` from the repository root.

The client defaults to `http://localhost:3001`. Set `NEXT_PUBLIC_API_URL` when the API is deployed elsewhere.
For local development, copy `client/.env.local.example` to `client/.env.local`; do not point the local client at the production API.

For production SEO, set `NEXT_PUBLIC_SITE_URL` to the public HTTPS origin and set `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` to the token supplied by Google Search Console. Canonical, Open Graph, Twitter, sitemap, and robots metadata are generated from that site URL. Set `NEXT_PUBLIC_CONTACT_EMAIL` and, only if a real support line exists, `NEXT_PUBLIC_SUPPORT_PHONE`. The app exposes `/sitemap.xml`, `/robots.txt`, and `/llms.txt`.

Client configuration is documented in [`client/.env.local.example`](client/.env.local.example):

```env
NEXT_PUBLIC_API_URL=http://localhost:3001
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_CONTACT_EMAIL=hello@repoexplainer.dev
NEXT_PUBLIC_SUPPORT_PHONE=
NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION=
```

The phone link is intentionally hidden when `NEXT_PUBLIC_SUPPORT_PHONE` is empty so the site does not publish a fabricated number. The cookie notice stores only an essential-only preference in `localStorage`; no analytics cookies are installed by default. Image optimization is configured for AVIF and WebP output, and the current gallery uses lightweight text/CSS surfaces rather than shipping large raster assets.

The repository cache is process-local and ephemeral by design: all cached repos and briefings are cleared when the server restarts or redeploys. The UI treats cache as an optimization, not durable storage.

Analysis limits are intentionally bounded: files larger than 200 KB are skipped, paths deeper than 5 segments are skipped, and at most 30 file contents are sent to the model. GitHub may also truncate very large trees; the briefing UI surfaces that partial-analysis state.

## Key handling

The optional personal key is stored in `sessionStorage` for the current browser session and sent as `x-groq-api-key` per request. The server does not persist it or include it in logs. The built-in key is read only from `GROQ_API_KEY` on the server.

The expensive API routes are rate-limited per client IP (30 requests per 15 minutes by default; set `API_RATE_LIMIT` to tune this), the JSON body is capped at 2 MB, and chat inputs/history are bounded. Personal Groq keys must use the `gsk_...` format.

## Reliability and safety

- LLM responses are validated before they are cached; incomplete or provider-error output is not treated as a valid briefing.
- Cached explanations carry an explicit schema version instead of relying on heading string matching.
- GitHub tree truncation and file sampling limits are surfaced to the user.
- Markdown rendering is wrapped in error boundaries, and fenced code blocks are rendered as readable plain text with independent copy controls.
- The four expensive API routes are protected by rate limiting and input-size bounds.
- The server does not log personal Groq keys or persist them.

## Verification

```text
npm run build
npm test --prefix server
```

`npm run build` compiles both the server and client and statically generates the public content routes. The server test suite covers URL parsing, tree filtering/prioritization, API validation, and health behavior.
