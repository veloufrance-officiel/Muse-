/*
# Create Muse workspace storage

1. New Tables
- `muse_workspace` stores the single shared Muse workspace used by this no-login prototype.
- `id` identifies the workspace row.
- `credits` stores the available credit balance.
- `renewal_date` stores the next credit renewal date.
- `created_at` and `updated_at` track the workspace lifecycle.
- `muse_activity` stores generated content summaries for the recent activity list.
- `id`, `kind`, `title`, `preview`, `platform`, and `created_at` describe each creation.

2. Security
- Row level security is enabled on both tables.
- The app has no sign-in screen, so anonymous and authenticated sessions can use the intentionally shared single workspace.
- Four separate CRUD policies are provided for each table.

3. Important Notes
- The workspace is seeded with 50 credits only when it does not already exist.
- No existing data is removed or altered.
*/

CREATE TABLE IF NOT EXISTS muse_workspace (
  id integer PRIMARY KEY,
  credits integer NOT NULL DEFAULT 50 CHECK (credits >= 0),
  renewal_date date NOT NULL DEFAULT (CURRENT_DATE + INTERVAL '18 days'),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS muse_activity (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  kind text NOT NULL CHECK (kind IN ('hook', 'script')),
  title text NOT NULL,
  preview text NOT NULL,
  platform text NOT NULL DEFAULT 'TikTok',
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE muse_workspace ENABLE ROW LEVEL SECURITY;
ALTER TABLE muse_activity ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "public_select_muse_workspace" ON muse_workspace;
CREATE POLICY "public_select_muse_workspace" ON muse_workspace FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "public_insert_muse_workspace" ON muse_workspace;
CREATE POLICY "public_insert_muse_workspace" ON muse_workspace FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "public_update_muse_workspace" ON muse_workspace;
CREATE POLICY "public_update_muse_workspace" ON muse_workspace FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "public_delete_muse_workspace" ON muse_workspace;
CREATE POLICY "public_delete_muse_workspace" ON muse_workspace FOR DELETE TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "public_select_muse_activity" ON muse_activity;
CREATE POLICY "public_select_muse_activity" ON muse_activity FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "public_insert_muse_activity" ON muse_activity;
CREATE POLICY "public_insert_muse_activity" ON muse_activity FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "public_update_muse_activity" ON muse_activity;
CREATE POLICY "public_update_muse_activity" ON muse_activity FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "public_delete_muse_activity" ON muse_activity;
CREATE POLICY "public_delete_muse_activity" ON muse_activity FOR DELETE TO anon, authenticated USING (true);

INSERT INTO muse_workspace (id, credits)
VALUES (1, 50)
ON CONFLICT (id) DO NOTHING;
