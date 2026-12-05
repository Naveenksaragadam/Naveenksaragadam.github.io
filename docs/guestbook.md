# Guestbook — design, test, rollback

## Requirements (owner, Dec 5, 2026)
- The guestbook actually works: a visitor posts, the entry appears and stays.
- First and last name required on every post.
- Captcha + honeypot on the write path, to keep bots out.
- Owner-only delete: only Naveen can delete entries he doesn't like.
- Entries stored persistently. The two existing entries (Sarah Mitchell,
  Alex Chen) stay for now, seeded as real rows (Dec 5), so the owner
  can delete them from the page like any other entry.
- Display shows the last-name initial only (Sarah M.), while the form
  still collects and stores the full last name.
- Admin unlock checks the token against the server right away; a
  wrong token fails at unlock, not only at delete time.

## Design
- **Storage: Prisma Postgres** (Marketplace integration, free tier:
  200k ops/month, 2 GB). Chosen over Upstash Redis (also free) because
  a guestbook is a permanent record, and a typed table with
  ORDER BY / DELETE beats JSON in a cache-style list. The integration
  sets `DATABASE_URL` (direct, migrations) and `DATABASE_URL_POOLED`
  (pooled, app traffic) automatically; `POSTGRES_URL` and
  `PRISMA_DATABASE_URL` are also set but unused by the code.
- **Access: plain `pg`, not the Prisma ORM.** The VM's npm 10.9.4
  cannot install the `prisma` CLI package (known arborist bug,
  `Cannot read properties of null (reading 'edgesOut')`, in
  `@prisma/composer-prisma-cloud`; fails with and without
  `--legacy-peer-deps`, across fresh worktrees). The ORM can be added
  later from a machine whose npm works; the table and queries are
  unchanged by that switch. `pg` + `@types/pg` install cleanly.
- **API: `app/api/guestbook/route.ts`** — GET (public list, newest
  first, max 200), POST (create), DELETE (owner-only), PATCH
  (owner-only edit). POST order: rate limit (5/IP/10min, same shape
  as the contact route) → honeypot (`website` field, 400 if filled)
  → validation (first/last name required, ≤50 chars; message
  required, ≤500 chars; CR/LF stripped from names) → Turnstile
  siteverify (fail-closed when the secret is set, skipped otherwise,
  same as the contact route) → store. DELETE order: admin token check
  first (401 on a wrong token, 503 if no token is configured) → id →
  delete. DELETE with no id is the admin unlock probe: 200
  `{verified: true, session}` means the token is valid, and the
  session is a 24h IP-bound value (see Delete). PATCH order: same
  owner gate → id → validation (same rules as POST) → update in
  place, keeping the original date; 404 if the id is gone. All
  queries are parameterized; no string-built SQL.
- **Delete and edit (owner-only):** a shared secret,
  `GUESTBOOK_ADMIN_TOKEN` (generate with `openssl rand -hex 32`), in
  Vercel + `.env.local`. The page has a discreet unlock: a small lock
  icon at the bottom opens the token box, with no "Admin" label
  anywhere a visitor can see, so nothing hints at delete. Unlock
  verifies the token against the server before unlocking; the feedback
  is success or failure only ("Wrong token. Please try again."). The
  token box has an eye toggle to show or hide the pasted token. A
  valid unlock mints a 24h admin session bound to the IP that unlocked
  (HMAC of `ip.expiry`, keyed by the token itself, so only the server
  can mint one and it cannot be replayed from another IP). The page
  stores the session in sessionStorage, never the raw token, and the
  pasted token is cleared from the input. On load the page starts
  locked and checks the saved session against the current IP
  (`GET ?admin=1`): it only stays unlocked for the same IP, anyone
  else starts locked, and a bad or expired session is cleared. No
  token means no unlock, ever. Delete and edit send the session
  header; the server accepts it or a Bearer token, compared with
  `timingSafeEqual`. A 401 re-locks the UI. No accounts, no OAuth —
  proportionate for a personal guestbook.
- **Page: `app/guestbook/page.tsx`** — same look (serif italic
  entries), first name + last name + message form, Turnstile widget,
  hidden honeypot field. On success the entry appears at the top and
  a `guestbook_sign` event fires. Entries show the first name plus
  the last-name initial only (`displayName`); the full last name is
  stored but never shown to visitors, while the owner-only delete
  confirm keeps the full name so entries can be told apart. Edit and
  delete buttons appear on entries only when unlocked. Edit opens an
  inline form on the entry itself (name fields + message, Save /
  Cancel); saving sends a PATCH with the same validation as a new
  post and updates the entry in place, keeping its date. The two
  former placeholders are real rows now (see
  `db/seed-placeholders.sql`), so they have edit and delete buttons
  too. Empty state: "No notes yet, be the first to sign."
- **Privacy:** the privacy policy now discloses the guestbook (what is
  stored, public display with the last-name initial only, removal on
  request), the `guestbook_sign` analytics event, and Cloudflare
  Turnstile in third parties. The cookie policy needs no change: the
  guestbook sets no cookies, and the admin token lives in
  sessionStorage on the owner's device only.
- **Graceful degradation:** no database configured → GET returns
  `{configured: false, entries: []}`, POST/DELETE answer 503, and the
  page shows a small "still being set up" note. Table missing (42P01)
  → 503 saying the table has not been created yet.

## Test plan
- `npx tsc --noEmit` clean; dev server 200 for `/guestbook`.
- GET with no database env → `{configured: false, entries: []}`.
- POST missing last name → 400; honeypot filled → 400; valid post
  with no database → 503 (validation passed, store unavailable).
- DELETE with no token configured → 503; with a token set, wrong
  token → 401, valid token with no id → 200 `{verified: true,
  session}` (the unlock probe). GET `?admin=1` with the session from
  the same IP → `{unlocked: true}`, from a different IP or with a
  fake session → `{unlocked: false}`.
- PATCH with a wrong session → 401; with a valid session and valid
  fields but no database → 503 (auth passed, store unavailable);
  with a valid session and a missing last name → 400; with no id →
  400. A Bearer token also authorizes PATCH.
- Full end-to-end (real POST → row → GET lists it → DELETE removes
  it) needs the database + table: the owner applies `db/schema.sql`
  once (see below), then tests on his Mac. The VM has no database
  credentials, so this step is owed on his side, not skipped.

## Owner steps (before the feature works end to end)
1. Prisma Postgres installed from the Marketplace and linked to the
   project (done Dec 5). Values copied to `.env.local`.
2. Apply the table once: `psql "$DATABASE_URL" -f db/schema.sql`,
   or paste `db/schema.sql` into the Prisma dashboard SQL editor.
   Then seed the two placeholder entries the same way:
   `psql "$DATABASE_URL" -f db/seed-placeholders.sql` (safe to
   re-run; without this step the two old entries do not appear).
3. Generate the admin token (`openssl rand -hex 32`), add
   `GUESTBOOK_ADMIN_TOKEN` to Vercel (Production + Preview +
   Development) and to `.env.local`.

## Rollout / rollback
- Merge `guestbook-page` to main per the branching skill, then a
  manual Vercel deploy (push auto-deploy is broken). Rollback is
  redeploying the previous production deployment. Entries live in
  Postgres, so a rollback never loses them; the old page simply
  shows no entries again.
- If the database ever goes down, the page shows the setup note and
  no entries instead of breaking.
