-- ============================================
-- Repo Explainer — Supabase Schema
-- Run this in your Supabase SQL Editor
-- ============================================

-- Repos table: stores parsed repo metadata
CREATE TABLE IF NOT EXISTS repos (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  github_url TEXT NOT NULL,
  owner TEXT NOT NULL,
  name TEXT NOT NULL,
  parsed_tree JSONB,
  repo_info JSONB,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Index for fast lookups
CREATE INDEX IF NOT EXISTS idx_repos_owner_name ON repos(owner, name);

-- Explanations table: cached LLM explanations
CREATE TABLE IF NOT EXISTS explanations (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  repo_id UUID REFERENCES repos(id) ON DELETE CASCADE,
  depth TEXT NOT NULL CHECK (depth IN ('beginner', 'developer', 'advanced')),
  content TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_explanations_repo_depth ON explanations(repo_id, depth);

-- ============================================
-- Row Level Security
-- ============================================

ALTER TABLE repos ENABLE ROW LEVEL SECURITY;
ALTER TABLE explanations ENABLE ROW LEVEL SECURITY;

-- Public read access for repos (anyone can browse)
CREATE POLICY "Public repo read" ON repos
  FOR SELECT USING (true);

-- Public read for all explanations (free for now, payments removed)
CREATE POLICY "Public explanation read" ON explanations
  FOR SELECT USING (true);

-- Service role can insert/update everything
-- (handled automatically by supabase-js with service key)
