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
- /book "Send Message" form still dead — awaiting his pick on which follow-up
  card to fix (open since Dec 3). Only the tab switch is tracked.
- Calendly still needs `CALENDLY_API_TOKEN` in Vercel (unverified) — the
  scheduler now fails gracefully instead of spinning.
- Per-page canonicals for client pages (/work, /journey, /book) — they export
  no metadata; home + privacy carry canonicals.

## Merged from main (Dec 3, review branch, cca7e94)
- Compact role pin (90vh outer, 32px gap), minimal holds (110vh), modal
  message composer + direct-send via POST /api/contact (Gmail SMTP, falls
  back to mailto when GMAIL_APP_PASSWORD is unset in Vercel), strip-spaces
  fix. New dep: nodemailer (+ types).
- One merge conflict (ContactModal.tsx) — resolved keeping both sides: dialog
  semantics (Escape, focus trap incl. the composer's fields) + the composer.
