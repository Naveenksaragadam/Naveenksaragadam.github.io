# Calendly booking integration

Branch: `calendly-booking-integration` (base `097c2a5`; main has since
moved to `9fbe564`, guestbook merge. The branch could not be recreated
through the GitHub tools, so sync it with main before merging. None of
the files main touched since the base overlap with this branch's files,
and the build was verified against a copy synced to main for the files
main had touched.)

## What changed and why

The /book page already had a custom dark calendar (InterviewScheduler)
that fetched availability from Calendly and opened a Calendly popup to
book. The booking itself worked, but the experience around it did not:

- The picked slot was thrown away. The popup opened the plain Calendly
  page, so the visitor picked a date and time a second time.
- Nothing confirmed the booking. After scheduling, the page looked
  unchanged.
- The token was undocumented and the failure modes were one generic
  error. A missing token, an invalid token, and a Calendly outage all
  looked the same.
- Timezone was only a selector. Nothing said which timezone the shown
  times were in.
- The previous month button could go into the past, and the popup was
  mounted through a `main-root` lookup for an element that does not
  exist.

### Files touched

- `app/components/InterviewScheduler.tsx`: slot prefill, revalidation
  before opening the popup, confirmation panel, explicit timezone line,
  event context header, persistent email and direct Calendly fallback
  links, prev-month guard, 44px date targets, aria labels, loading
  guards, `document.body` as the popup root.
- `app/api/calendly/shared.ts` (new): one Calendly fetch with a 10s
  timeout, error kinds (`config`, `auth`, `rate_limited`, `upstream`,
  `bad_request`), and URI validation. Never logs or returns any part of
  the token, or upstream error bodies.
- `app/api/calendly/user/route.ts`, `event-types/route.ts`,
  `availability/route.ts`: rewritten on the shared helper. Availability
  also validates the window (valid dates, end after start, at most 31
  days).
- `lib/analytics.ts`: added the `booking_scheduled` event.
- `.env.example`: documents `CALENDLY_API_TOKEN` and where to get it.

### How it works now

1. The visitor picks a date, then a time. The slot is re-fetched from
   Calendly first. If it is gone, the list refreshes with a plain
   message and the date stays selected. If the check fails, nothing
   opens and the visitor is told to try again.
2. The popup opens with the picked slot prefilled (`prefill.date`), so
   the visitor only confirms name and email inside Calendly.
3. When Calendly reports `calendly.event_scheduled`, the popup closes
   and a confirmation panel shows the booked date, time range, timezone,
   duration, and Google Meet format, plus a note that the invite, email,
   and reschedule/cancel links are on the way.
4. Failures are distinct: missing or invalid token says booking is not
   set up yet; rate limits retry once after 2s; outages and timeouts
   get a retry button. Every failure state keeps the email fallback,
   and a persistent line under the calendar links to email and to the
   direct Calendly page.

## Test plan

- `npx tsc --noEmit`: clean.
- `npm run build`: passes.
- Dev server, no token set: `/book` renders (200) and
  `/api/calendly/user` returns 500 with code `config`.
- Dev server, invalid token: `/api/calendly/user` returns 500 with code
  `auth` (needs a bad token in `.env.local`).
- Real booking test (on the owner's Mac, after the token is set): pick
  a real slot on localhost with a test email, complete the popup,
  confirm the confirmation panel shows the right date, time, and
  timezone, confirm the event appears in Calendly and the email
  arrives, reschedule it from the email link, then cancel it and
  confirm the slot frees up again.

## Rollback

Do not merge the branch. Nothing on main changed, no database, no
migration, no new dependency. The old behavior is the branch base.

## Follow-ups deliberately not built

- Calendly webhook receiver. It needs a public HTTPS endpoint, a
  webhook signing secret, and a Calendly webhook subscription set up by
  the owner. The browser event is enough for the confirmation UI; the
  webhook would only add a server-side record of bookings.
- Booking database. No concrete use for stored bookings yet.
- Distributed rate limiting. The availability window validation and the
  single retry are enough for a personal portfolio.
- Multiple event types. The scheduler still auto-picks the 30 minute
  event type, or the first active one.
- Funnel analytics beyond `booking_open` and `booking_scheduled`.
- All of the above are free on the Calendly free plan and the Vercel
  free tier. No paid plan, service, or dependency was added in this
  work, per the owner's free-only rule.
