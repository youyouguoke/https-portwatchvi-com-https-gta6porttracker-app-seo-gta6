-- GTA 6 Port Radar - schema.
-- Mirrors migrations/0001_init.sql. Kept as one idempotent file so local
-- smoke environments (wrangler dev, QA's backend check) can apply the same
-- tables the Worker expects.
-- Both stores are pruned of rows older than 90 days by the Worker.

CREATE TABLE IF NOT EXISTS shipsite_contact_messages (
  id TEXT PRIMARY KEY,
  path TEXT,
  payload TEXT,
  visitor TEXT,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS shipsite_events (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  path TEXT,
  props TEXT,
  visitor TEXT,
  occurred_at TEXT NOT NULL,
  sid TEXT
);

CREATE INDEX IF NOT EXISTS idx_shipsite_events_occurred_at ON shipsite_events(occurred_at);
