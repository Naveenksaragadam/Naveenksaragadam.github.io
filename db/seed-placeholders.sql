-- Seed the two guestbook entries that used to be static placeholders on
-- the page (Sarah M., Alex C.). They are real rows now, so the owner can
-- delete them from the page like any other entry. Run once, after
-- db/schema.sql, with:
--   psql "$DATABASE_URL" -f db/seed-placeholders.sql
-- or paste it into the Prisma dashboard SQL editor. Safe to re-run: the
-- fixed ids make the second run a no-op. The full last names are stored;
-- the page displays only the initial (see displayName in
-- app/guestbook/page.tsx).
INSERT INTO guestbook_entries (id, first_name, last_name, message, created_at) VALUES
  ('63229c45-5638-4190-9456-854977a2ee34', 'Sarah', 'Mitchell', 'Love the portfolio design! The bento grid is super clean.', '2026-11-28 12:00:00+00'),
  ('7739da8c-5651-4a7c-9f02-2adfe1f1accf', 'Alex', 'Chen', 'Just passing through. Amazing work on the animations!', '2026-11-12 12:00:00+00')
ON CONFLICT (id) DO NOTHING;
