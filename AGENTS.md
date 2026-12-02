# Portfolio redesign guardrails

## Goal
Evolve the existing portfolio into an experimental, editorial-quality engineering portfolio without replacing working product behavior.

## Preserve
- Next.js App Router and existing route structure.
- Existing command menu, global navigation, theme switching and contact modal.
- Existing Calendly, GitHub, Spotify and other integrations.
- Existing scrollytelling sequence and public asset paths unless a measured optimization is implemented.
- Existing project destinations and factual project descriptions.

## Visual direction
- Experimental digital editorial, independent design studio, high-contrast typography.
- Restrained near-black / warm-paper palette with a single acid-lime accent.
- Asymmetric composition, strong negative space, thin rules and custom technical diagrams.
- Avoid generic gradient meshes, repetitive rounded cards, default glassmorphism and decorative animation without purpose.
- Each major section should have a distinct composition while sharing design tokens.

## Content integrity
- Do not invent employers, dates, titles, credentials, project results or performance metrics.
- Flag inconsistent claims for owner review rather than silently changing them.
- Keep recruiter-critical information legible and easy to scan.

## Engineering
- Prefer existing dependencies; do not add packages without a concrete need.
- Keep animation restrained and respect reduced-motion preferences.
- Preserve keyboard navigation, visible focus, semantic landmarks and accessible labels.
- Avoid making all content client-rendered when server rendering is possible.
- Validate desktop and mobile layouts and test existing navigation and modal flows.

## Definition of done
- No broken routes or external links.
- No regression in theme, command menu, contact modal, scrollytelling or integrations.
- Responsive visual review at 390px, 768px and 1440px.
- Production build and lint pass.
- No unverified professional claims.
