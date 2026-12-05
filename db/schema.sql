-- Guestbook table for Prisma Postgres. Applied once, by the owner, with:
--   psql "$DATABASE_URL" -f db/schema.sql
-- or pasted into the Prisma dashboard SQL editor. Safe to re-run
-- (CREATE TABLE IF NOT EXISTS); it never drops data.
CREATE TABLE IF NOT EXISTS guestbook_entries (
    id TEXT PRIMARY KEY,
    first_name TEXT NOT NULL,
    last_name TEXT NOT NULL,
    message TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS guestbook_entries_created_at_idx
    ON guestbook_entries (created_at DESC);
