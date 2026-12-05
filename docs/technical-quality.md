# Technical quality pass — Dec 3, 2026

## Requirements (what "good" means here)
- SEO: Person + WebSite + CreativeWork JSON-LD, `metadataBase`, canonical on the
  home page. Sitemap + robots already existed (Dec 3) — verified, not re-added.
- Accessibility: keyboard-reachable everything, visible focus, modal dialog
  semantics (Escape, focus in/out), reduced-motion honoured everywhere, skip link.
- Performance: 120-frame sequence is 16.5 MB of WebP (plus 23.5 MB of unused
  PNG duplicates in `public/sequence` — dead weight, removal is a separate
  git decision, NOT done here). Mobile gets fewer frames + lower DPR + shorter
  scroll; reduced-motion gets a static first frame; preload moves to idle time.
- Analytics: Vercel Analytics pageviews already on. Add event tracking only for
  meaningful actions — resume download, project visit, contact open, booking
  open — no cookies, no personal data, privacy page updated to say so.
- Reliability: GitHub fetch distinguishes failure from "no data", retries once,
  reuses a <24h local cache on failure. Calendly scheduler shows a real fallback
  instead of spinning forever. Spotify polling pauses when the tab is hidden
  and stops after repeated failures. External icons hide instead of showing a
  broken image.
- Mobile: cinematic intro is intentionally lighter (40 frames, 300vh, DPR ≤1.5).

## Design (reviewed against the live code, Dec 3)
- One tiny wrapper `lib/analytics.ts` around Vercel `track()`; every event is
  a plain string + small props, try/catch, no-op server-side.
- No new dependencies, no new third parties, no visual redesign. All changes
  are additive except the mobile/reduced-motion sequence behaviour.
- Resume: the sendable v7 master PDF (`Naveen_Saragadam_AI_FDE.pdf`) is copied
  to `public/resume.pdf` and linked from the footer + /links. If Naveen does
  not want the PDF public, delete `public/resume.pdf` and the two links.
- About Me hero (Dec 3, review branch): "Download Resume" pill button with a
  lucide Download icon, in both the pinned desktop and mobile versions, next
  to the social icons. Plain `<a href="/resume.pdf" download>` so it saves
  the file instead of opening it; fires the same `resume_download` event as
  the footer. Pill matches the site's button language (fully round, one flat
  fill — white on dark, dark on light); row wraps on narrow screens.

## Test plan
- `npx tsc --noEmit` clean; `npm run dev` serves `/`, `/work`, `/book` 200.
- Live checks still owed on a real browser (VM screenshot harness is broken):
  skip link, modal Escape/focus, mobile sequence, dark-mode toggle.
- Vercel note: the site deploys from Vercel (project `naveenksaragadam`,
  `naveen-s.vercel.app`). Git-push auto-deploy is BROKEN (Dec 3) — pushes do
  not deploy. This change is local-only until a manual Vercel deployment is
  made from the pushed branch. Do not tell Naveen it is live until a
  deployment reports READY and the URL is checked.

## Rollback
- `git revert` the commit, or redeploy the previous production deployment
  (`dpl_BDEPhvkK5buiGgs2d498w1iNnBWQ`, main `6cb6884d`) from the Vercel
  dashboard. No data migration, no env change, no schema change.

## Not done (deliberate)
- PNG sequence duplicates NOT deleted (23.5 MB saved, but needs a git
  decision — they are committed files, not build output).
- /book "Send Message" form wired Dec 5 to POST /api/contact (Resend,
  same backend as the modal composer; Gmail-compose fallback). The
  "still dead" line above was stale and is now fixed.
- Calendly still needs `CALENDLY_API_TOKEN` in Vercel (unverified) — the
  scheduler now fails gracefully instead of spinning.
- Per-page canonicals for client pages (/work, /journey, /book) — added
  Dec 5 via per-route layout.tsx files (the pages are 'use client', so
  metadata lives in the layout, not the page). Home + privacy carry
  canonicals too.

## Merged from main (Dec 3, review branch, cca7e94)
- Compact role pin (90vh outer, 32px gap), minimal holds (110vh), modal
  message composer + direct-send via POST /api/contact (Gmail SMTP, falls
  back to mailto when GMAIL_APP_PASSWORD is unset in Vercel), strip-spaces
  fix. New dep: nodemailer (+ types).
- One merge conflict (ContactModal.tsx) — resolved keeping both sides: dialog
  semantics (Escape, focus trap incl. the composer's fields) + the composer.

## Synced from main again (Dec 5, review branch, cherry-picks 6cc5b2c..1e04112)
- Four commits cherry-picked in order, all clean, no conflicts: Get in Touch
  modal finalization (Gmail compose for Email Me, visible labels, inline
  validation, Cmd/Ctrl+Enter, Send stays enabled), Send fallback now opens
  Gmail compose in a new tab instead of mailto, name/email mandatory (*)
  with optional phone (country code), Email Me back to mailto link.
- Contact form now sends via Resend API key (`RESEND_API_KEY`) instead of
  Gmail SMTP. nodemailer (+ types) removed; new dep: resend ^6.42.0.
  Sender is Resend's test address onboarding@resend.dev; recipient is
  naveens0519@gmail.com; replies go to the visitor. Without the key,
  POST /api/contact answers 503 and the modal falls back to Gmail compose.
- Review-branch additions preserved through the picks: dialog semantics
  (Escape, focus trap incl. the composer's fields, focus return), Download
  Resume button, footer Resume (PDF) link.
- Verified: npm install + tsc clean; home 200, /book 200, POST /api/contact
  503 (no key); "Download Resume" 2x in home HTML.

## Synced from main again (Dec 5, review branch, cherry-picks 3e3bb07..db42f9a)
- Four more commits cherry-picked in order: .env.example template for the
  Resend key, /book Send Message tab wired to the same Resend /api/contact
  backend (name/email mandatory, phone optional, Gmail-compose fallback),
  /book universal background (solid #0a0a0a removed, page + form
  theme-aware), lib/analytics.ts (already on this branch, identical, the
  pick was empty and skipped).
- One conflict (app/book/page.tsx, the Send Message wiring): resolved
  taking main's form state/validation/handleSend, keeping this branch's
  skip-link target (`id="main-content"`) and tab tracking
  (`booking_open` / `message_view`).
- Verified: npm install + tsc clean; home 200, /book 200, POST /api/contact
  503 (no key); "Download Resume" 2x in home HTML.

## Synced from main again (Dec 5, review branch, cherry-picks f4dab9b..026ca38)
- Six more commits cherry-picked in order, all clean, no conflicts: npm
  audit fix, CSP unsafe-eval in dev only, contact-and-security merge
  (privacy discloses contact-form collection, rate limit 5/IP/10min),
  cookie-banner merge (CookieBanner.tsx wired into layout, Cookie Policy
  updated), honeypot merge (hidden "website" field on both forms, server
  400s bots), .env.example cleanup + Next.js-generated AGENTS.md.
- DELIBERATELY SKIPPED: cc75ffe "Add hero tile images" (main). Main's
  tiles are the OLD versions (1600x1600, orange glow); this branch keeps
  the refreshed Dec 2 tiles (1344x1792, near-black, blue/cyan, no orange).
  When this branch merges to main, the refreshed tiles win. Also skipped
  994f551 (his local merge commit, no unique content).
- Review-branch additions preserved: JSON-LD + skip link in layout,
  dialog semantics + focus trap in the modal, Download Resume button,
  refreshed tiles.
- Verified: npm install + tsc clean; home 200, /book 200, Cookie Policy
  link renders on home; POST /api/contact empty honeypot 503 (no key),
  filled honeypot 400; "Download Resume" 2x in home HTML.

## Synced from main again (Dec 5, review branch, cherry-pick b45f599)
- Main's dc96fe3 (the real Turnstile + minimal banner + skip-link fix
  re-push; c35843c was empty on this branch and skipped). Applied clean,
  no conflicts: Turnstile widget on both forms + server siteverify
  (graceful fallback without keys), minimal pill banner, skip link now
  the clip-based visually-hidden pattern (this is the clip fix he asked
  for — it came in via main's version, no separate fix was needed).
- Review-branch additions preserved: JSON-LD + skip-link target in
  layout, dialog semantics + focus trap in the modal, Download Resume
  button, refreshed tiles, :focus-visible + reduced-motion CSS.
- Verified: npm install + tsc clean; home 200, /book 200; POST
  /api/contact empty honeypot 503 (no key), filled honeypot 400;
  "Download Resume" 2x in home HTML. (Banner text is client-rendered
  after mount, so it does not appear in SSR HTML — same as before.)

## Code-review follow-ups (Dec 5, branch fix-code-review-followups)
- CSP: `va.vercel-scripts.com` added to connect-src, so Vercel Analytics
  beacons are no longer blocked in prod.
- Rate limit (contact + guestbook routes): client IP is now the last
  X-Forwarded-For hop (the one the trusted proxy appends), not the
  spoofable first hop; the in-memory map evicts entries older than the
  10-minute window on each check.
- Turnstile siteverify (contact + guestbook routes): now sends the client
  IP as remoteip and requires the response hostname to be
  naveen-s.vercel.app or localhost (local dev), not just success.
- Spotify tile: error-payload responses (HTTP 200 with json.error) now
  count toward the 3 consecutive failures that stop polling, same as
  network errors.
- GitHub profile fetch: 2 retries with backoff (500ms, 1000ms) via a
  fetchWithRetry helper; contributions already had a GraphQL -> page ->
  REST fallback.
- Per-page canonicals: /work, /journey, /book now carry title, description
  and canonical via per-route layout.tsx files (pages are 'use client').
- /uses page: AI credit added (Meta Muse, ChatGPT, Claude AI).
- Deliberately NOT done here: the 120 PNG duplicates in public/sequence
  (his git call), the live browser checks (skip link, modal Escape/focus,
  mobile sequence, dark-mode toggle — manual, on his Mac).
- Rollback: `git revert` the merge commit; no data migration, no env change.
- Verified: tsc clean; home, /work, /journey, /book 200 on dev.
