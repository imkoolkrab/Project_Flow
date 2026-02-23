-- 002_registered_users.sql
-- Cloud-synced user registry for cross-device admin visibility.
-- Stores non-sensitive metadata only (NO password hashes or salts).
-- Devices push registrations here; admin dashboard reads from here.

CREATE TABLE IF NOT EXISTS registered_users (
  id            UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  username      TEXT NOT NULL,
  email         TEXT NOT NULL,
  display_name  TEXT NOT NULL,
  avatar_color  TEXT DEFAULT '#EC4899',
  role          TEXT DEFAULT 'enduser'
                  CHECK (role IN ('admin', 'developer', 'enduser')),
  is_active     BOOLEAN DEFAULT true,
  device_id     TEXT,
  created_at    TIMESTAMPTZ DEFAULT now(),
  last_active_at TIMESTAMPTZ DEFAULT now(),
  terms_accepted_at TIMESTAMPTZ,
  total_focus_minutes INTEGER DEFAULT 0,
  total_sessions     INTEGER DEFAULT 0,
  synced_at     TIMESTAMPTZ DEFAULT now(),

  CONSTRAINT uq_registered_users_username UNIQUE (username)
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_ru_username ON registered_users (username);
CREATE INDEX IF NOT EXISTS idx_ru_email    ON registered_users (email);
CREATE INDEX IF NOT EXISTS idx_ru_role     ON registered_users (role);
CREATE INDEX IF NOT EXISTS idx_ru_active   ON registered_users (is_active);

-- RLS
ALTER TABLE registered_users ENABLE ROW LEVEL SECURITY;

-- NOTE: These policies use anon-key access for the testing/MVP phase.
-- For production, restrict inserts/updates to authenticated service-role
-- calls or add a device_token column for verification.

CREATE POLICY "anon_insert" ON registered_users
  FOR INSERT WITH CHECK (true);

CREATE POLICY "anon_select" ON registered_users
  FOR SELECT USING (true);

CREATE POLICY "anon_update" ON registered_users
  FOR UPDATE USING (true);
