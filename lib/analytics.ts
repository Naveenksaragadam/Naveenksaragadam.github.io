// Privacy-friendly event tracking via Vercel Analytics.
// Only meaningful actions are tracked: resume downloads, project visits,
// contact opens, booking opens, guestbook signs. No cookies, no personal
// data, no identifiers.
// Safe to call anywhere: no-ops on the server and never throws.
import { track } from "@vercel/analytics";

export type AnalyticsEvent =
  | "resume_download"
  | "project_visit"
  | "contact_open"
  | "booking_open"
  | "booking_scheduled"
  | "message_view"
  | "guestbook_sign"
  | "external_link";

export function trackEvent(event: AnalyticsEvent, props?: Record<string, string>) {
  try {
    if (typeof window === "undefined") return;
    track(event, props);
  } catch {
    // Analytics must never break the page.
  }
}
