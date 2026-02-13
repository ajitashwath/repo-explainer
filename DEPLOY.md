
# 🛠 Repo Explainer Deployment Guide

This repository consists of two separate applications:
1. **Client**: A Next.js frontend
2. **Server**: An Express/Node.js backend

You can deploy them separately (e.g., Vercel + Render/Railway) or together on a VPS.

---

## 🚀 1. Deploying the Server (Backend)

The server handles GitHub parsing, LLM generation, and data storage.

### Prerequisites
- Node.js (v18+)
- An OpenAI API Key

### Environment Variables
Create a `.env` file in the `server/` directory (or set these in your cloud provider):

```ini
PORT=3001
# Allow requests from your client URL (e.g., https://your-client.vercel.app)
CLIENT_URL=http://localhost:3000
# Required for explanations
OPENAI_API_KEY=sk-...
# Optional: Set model (default: gpt-4o)
OPENAI_MODEL=gpt-4o
```

### Build & Run
```bash
cd server
npm install
npm run build
npm start
```

### ⚠️ Important Note on Storage
By default, the server uses a **local file-based database** (`data/db.json`) to cache repository parsing and explanations. 
- If you deploy to a **serverless platform** (like Vercel Functions) or **ephemeral container** (like Heroku/Render standard tiers), the data will be lost on restart.
- For persistent storage, ensure your deployment environment supports persistent volumes or update `src/services/supabase.ts` to use a real database (e.g., Supabase/PostgreSQL).

---

## 🌐 2. Deploying the Client (Frontend)

The client is a standard Next.js application.

### Environment Variables
Set these in your deployment dashboard (e.g., Vercel):

```ini
# URL of your deployed server (e.g., https://your-server.onrender.com)
NEXT_PUBLIC_API_URL=https://your-server-app.com
```

### Build & Run
```bash
cd client
npm install
npm run build
npm start
```

### Vercel Deployment (Recommended)
1. Push your code to GitHub.
2. Import the repository in Vercel.
3. Set the **Root Directory** to `client`.
4. Add the `NEXT_PUBLIC_API_URL` environment variable.
5. Deploy.

---

## 🛠 Manual VPS / Docker Deployment

If you want to run both on a single VPS or via Docker, you can create a `Dockerfile` for each or use `docker-compose`.

### Example `docker-compose.yml` (Root)

```yaml
version: '3.8'
services:
  server:
    build: ./server
    ports:
      - "3001:3001"
    environment:
      - PORT=3001
      - OPENAI_API_KEY=${OPENAI_API_KEY}
      - CLIENT_URL=http://localhost:3000
    volumes:
      - ./data:/app/data # Persist db.json

  client:
    build: ./client
    ports:
      - "3000:3000"
    environment:
      - NEXT_PUBLIC_API_URL=http://localhost:3001
    depends_on:
      - server
```
