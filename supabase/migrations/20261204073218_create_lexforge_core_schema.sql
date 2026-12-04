/*
# LEXFORGE core schema (multi-user, auth-scoped)

1. Purpose
LEXFORGE is a cross-jurisdictional regulatory conflict resolver. This migration
creates the tables needed to store per-user compliance analyses, the legal
evidence documents they reference, simulated regulatory amendments, and
downloadable compliance reports.

2. New Tables
- `analyses`
  - `id` (uuid, primary key): analysis run identifier.
  - `user_id` (uuid, not null, defaults to the authenticated user): owner.
  - `feature_description` (text, not null): the proposed product feature.
  - `feature_name` (text): short human label for the feature.
  - `jurisdictions` (jsonb, not null, default '[]'): selected country codes.
  - `domains` (jsonb, not null, default '[]'): selected regulatory domains.
  - `status` (text, not null, default 'analyzing'): analyzing | complete | failed.
  - `risk_level` (text): low | medium | high | critical (null until scored).
  - `obligations` (jsonb, not null, default '[]'): extracted obligations with citations.
  - `conflicts` (jsonb, not null, default '[]'): detected cross-jurisdiction conflicts.
  - `architecture` (jsonb, not null, default '[]'): generated technical solutions.
  - `human_review_required` (boolean, not null, default false): rights-guardian flag.
  - `guardian_notes` (jsonb, not null, default '[]'): mandatory-rights findings.
  - `created_at`, `updated_at` (timestamptz).

- `documents`
  - `id` (uuid, primary key), `user_id` (uuid, default auth.uid()): owner.
  - `name` (text, not null): display name of the uploaded corpus file.
  - `storage_path` (text, not null): path inside the `evidence-vault` bucket.
  - `mime_type` (text, not null): application/pdf or docx mime.
  - `size_bytes` (bigint, not null): file size.
  - `is_simulated` (boolean, not null, default true): marks simulated corpus files.
  - `created_at` (timestamptz).

- `amendments`
  - `id` (uuid, primary key), `user_id` (uuid, default auth.uid()): owner.
  - `analysis_id` (uuid, references analyses on delete cascade): analysis amended.
  - `jurisdiction` (text, not null): country code being amended.
  - `amendment_title` (text, not null): label for the simulated amendment.
  - `old_clause` (text, not null): original clause text.
  - `new_clause` (text, not null): simulated replacement clause text.
  - `affected_obligations` (jsonb, not null, default '[]'): obligations impacted.
  - `updated_conflicts` (jsonb, not null, default '[]'): post-amendment conflicts.
  - `updated_architecture` (jsonb, not null, default '[]'): post-amendment solutions.
  - `is_simulated` (boolean, not null, default true): never real law.
  - `created_at` (timestamptz).

- `reports`
  - `id` (uuid, primary key), `user_id` (uuid, default auth.uid()): owner.
  - `analysis_id` (uuid, references analyses on delete cascade): report subject.
  - `title` (text, not null): report title.
  - `risk_level` (text): copied risk level at generation time.
  - `summary` (jsonb, not null, default '{}'): snapshot of the analysis payload.
  - `created_at` (timestamptz).

3. Modified Tables
- None. All tables are new.

4. Security
- RLS enabled on all four tables.
- All policies scoped `TO authenticated` with `auth.uid() = user_id`
  ownership predicates (app has sign-in; anon users can read nothing).
- Separate SELECT / INSERT / UPDATE / DELETE policies (no FOR ALL).
- Grants: SELECT/INSERT/UPDATE/DELETE to `authenticated` only.
- Child tables (documents, amendments, reports) scope access through their
  own user_id owner column with a foreign key back to analyses for integrity.
- Foreign keys to analyses use ON DELETE CASCADE so removing an analysis
  removes its dependent amendments and reports.

5. Notes
- Legal corpus content stored in jsonb payloads is simulated demonstration
  data and is labelled as such by the application. This migration contains no
  statutory data.
*/

CREATE TABLE IF NOT EXISTS analyses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  feature_description text NOT NULL,
  feature_name text,
  jurisdictions jsonb NOT NULL DEFAULT '[]'::jsonb,
  domains jsonb NOT NULL DEFAULT '[]'::jsonb,
  status text NOT NULL DEFAULT 'analyzing',
  risk_level text,
  obligations jsonb NOT NULL DEFAULT '[]'::jsonb,
  conflicts jsonb NOT NULL DEFAULT '[]'::jsonb,
  architecture jsonb NOT NULL DEFAULT '[]'::jsonb,
  human_review_required boolean NOT NULL DEFAULT false,
  guardian_notes jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL,
  storage_path text NOT NULL,
  mime_type text NOT NULL,
  size_bytes bigint NOT NULL DEFAULT 0,
  is_simulated boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS amendments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  analysis_id uuid NOT NULL REFERENCES analyses(id) ON DELETE CASCADE,
  jurisdiction text NOT NULL,
  amendment_title text NOT NULL,
  old_clause text NOT NULL,
  new_clause text NOT NULL,
  affected_obligations jsonb NOT NULL DEFAULT '[]'::jsonb,
  updated_conflicts jsonb NOT NULL DEFAULT '[]'::jsonb,
  updated_architecture jsonb NOT NULL DEFAULT '[]'::jsonb,
  is_simulated boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  analysis_id uuid NOT NULL REFERENCES analyses(id) ON DELETE CASCADE,
  title text NOT NULL,
  risk_level text,
  summary jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_analyses_user_created ON analyses (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_documents_user_created ON documents (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_amendments_analysis ON amendments (analysis_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_reports_analysis ON reports (analysis_id, created_at DESC);

ALTER TABLE analyses ENABLE ROW LEVEL SECURITY;
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE amendments ENABLE ROW LEVEL SECURITY;
ALTER TABLE reports ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON analyses TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON documents TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON amendments TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON reports TO authenticated;

DROP POLICY IF EXISTS "select_own_analyses" ON analyses;
CREATE POLICY "select_own_analyses" ON analyses FOR SELECT
TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_analyses" ON analyses;
CREATE POLICY "insert_own_analyses" ON analyses FOR INSERT
TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_analyses" ON analyses;
CREATE POLICY "update_own_analyses" ON analyses FOR UPDATE
TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_analyses" ON analyses;
CREATE POLICY "delete_own_analyses" ON analyses FOR DELETE
TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "select_own_documents" ON documents;
CREATE POLICY "select_own_documents" ON documents FOR SELECT
TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_documents" ON documents;
CREATE POLICY "insert_own_documents" ON documents FOR INSERT
TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_documents" ON documents;
CREATE POLICY "update_own_documents" ON documents FOR UPDATE
TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_documents" ON documents;
CREATE POLICY "delete_own_documents" ON documents FOR DELETE
TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "select_own_amendments" ON amendments;
CREATE POLICY "select_own_amendments" ON amendments FOR SELECT
TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_amendments" ON amendments;
CREATE POLICY "insert_own_amendments" ON amendments FOR INSERT
TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_amendments" ON amendments;
CREATE POLICY "update_own_amendments" ON amendments FOR UPDATE
TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_amendments" ON amendments;
CREATE POLICY "delete_own_amendments" ON amendments FOR DELETE
TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "select_own_reports" ON reports;
CREATE POLICY "select_own_reports" ON reports FOR SELECT
TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_reports" ON reports;
CREATE POLICY "insert_own_reports" ON reports FOR INSERT
TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_reports" ON reports;
CREATE POLICY "update_own_reports" ON reports FOR UPDATE
TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_reports" ON reports;
CREATE POLICY "delete_own_reports" ON reports FOR DELETE
TO authenticated USING (auth.uid() = user_id);
