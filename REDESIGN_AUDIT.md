# Portfolio redesign audit

Repository: `Naveenksaragadam/Naveenksaragadam.github.io`
Baseline: `main` at the start of the redesign
Direction: experimental digital editorial / engineering studio
Priority: visual distinction first; preserve interaction and performance

## Existing product surface to preserve

- Next.js App Router routes: home, work, journey, booking and existing content routes.
- Global navigation and active-section behavior.
- Cmd/Ctrl+K command palette and search/filter behavior.
- Dark/light/system theme support.
- Contact modal and Calendly booking integration.
- GitHub contribution/profile data and Spotify integration.
- Home-page 120-frame scrollytelling sequence, preloader and scroll progress.
- Existing project destinations and public assets.

## Audit findings

### Visual system
- The font files/variables are loaded in `app/layout.tsx`, but `app/globals.css` overrode the body font with Arial. This made the declared type system ineffective.
- The site mixed blue/purple/cyan gradients, blurred color meshes, glass surfaces and several different display styles without a consistent hierarchy.
- Rounded card grids were used repeatedly for projects, skills and certification content. The repetition made sections feel like one generic component rather than a deliberate editorial narrative.
- The profile section used an auto-rotating three-card carousel. It was visually busy and made the core professional proposition less immediately scannable.
- The cinematic overlay and the following profile section both acted as introductions, creating a repeated first impression.

### Content and information architecture
- The existing home page places the cinematic intro, profile hero, timeline, education, contribution graph, projects and skills/tiles in a long continuous scroll. The content needs stronger section pacing and clearer visual transitions.
- Project cards contain three distinct public project destinations. They are better presented as individual case-study features with distinct technical illustrations than as identical cards.
- The timeline, metadata, README and profile components contain overlapping employment, title, date, tenure and certification claims. Some claims conflict with details previously shared for resume work. These are flagged for owner verification; this redesign does not silently alter them.
- The README describes Next.js 14 while `package.json` currently declares Next.js 16.1.5. Documentation should be reconciled.

### Performance and accessibility
- The scrollytelling canvas sized its backing store in CSS pixels only, so it could appear soft on high-DPI screens.
- Every scroll update scheduled a new animation frame without cancelling a pending render. Coalescing pending frames reduces redundant canvas work.
- The profile carousel rotated automatically every five seconds and had no pause control.
- Smooth scrolling already checks reduced-motion preference, but Framer Motion animations were not globally configured to respect it.
- The canvas is a decorative visual sequence and should remain non-blocking: first-frame readiness must not wait for all 120 frames.

## Redesign decisions implemented in this branch

1. Added a shared editorial design system: near-black / warm-paper surfaces, a single restrained lime accent, typography tokens, fine rules, grid texture and focus styling.
2. Rebuilt the profile feature around a strong editorial headline, concise professional summary, clear contact actions and a static systems map instead of an auto-rotating carousel.
3. Rebuilt the three project presentations as alternating case-study layouts with purpose-built CSS diagrams and preserved outbound destinations.
4. Restyled the scrollytelling overlay to use the new typography and accent system.
5. Capped canvas device-pixel ratio at 2 and coalesced pending animation-frame renders.
6. Added global Framer Motion reduced-motion configuration.
7. Added `AGENTS.md` as a persistent design and implementation guardrail.

## Remaining redesign work

- Rework the timeline, education and contribution graph into a more cohesive experience chapter; preserve the source data pending fact verification.
- Replace the repeated skills/certification card treatment with an editorial capability map and a compact, verifiable credential index.
- Refine the global navbar, command palette, footer, modal and secondary routes so they share the design system without losing their behaviors.
- Review mobile navigation and scrollytelling ergonomics, including reduced-motion and low-memory devices.
- Reconcile README/framework documentation and audit metadata/SEO copy after the owner verifies current title, tenure, employer and credential claims.
- Run lint, production build, keyboard checks and browser review at 390px, 768px and 1440px before merging.

## Verification status

The branch diff has been reviewed against `main`. No GitHub Actions workflow runs or status checks were reported for the branch at the time of this audit. Local lint/build and visual browser QA have not yet been run.
