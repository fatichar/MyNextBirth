# Architecture decisions

## Immersive single-flow experience

The public site is intentionally not a multi-page marketing site. The core journey lives on `/` as a phased client experience (`intro → choice → lifestyle → reveal → life → reflection → impact → results`). Informational pages (`/about`, `/privacy`, `/method`), the share landing page (`/s/<token>`), the check-in page (`/checkin/<token>`) and `/admin` are separate.

## Persuasion design

- **Perspective-taking, not blame.** The viewer is the animal; escape moments let them try and fail, which builds felt helplessness on the animal's side rather than defensiveness.
- **Causal link, shown.** Reflection states the viewer's own servings and what they add up to for this life.
- **Encounter without caricature.** The consumer is friendly and gives real reasons (the "4Ns"); mocking them would make most viewers (who are the consumer) side with them. A/B tested against no encounter.
- **Ally framing + small steps.** The impact screen rewards any reduction visibly (at least one icon walks out); commitment is a reversible 30-day trial; sharing makes it public, which raises follow-through.

## Impact measurement

Servings are snapshotted per product at `INITIAL`, `COMMITTED` and `FOLLOWUP`. The server recomputes animals from servings (`src/lib/impact.ts`); client numbers are display only. Share tokens and check-in tokens are separate random values: the share token is public and reveals only the released count; the check-in token is private.

## Lifestyle-gated assignment (Existing Earth)

After choosing an Earth, visitors move weekly-servings sliders (food), pick an age range, and answer short MCQs (materials, entertainment, animal testing, companion animals). Diet tags are derived from servings. Answers stay anonymous and are stored on the journey. Server-side logic derives **relevance tags** (e.g. `diet.dairy`, `labor.slaughter`) and only assigns life profiles whose `relevanceTags` intersect those tags.

Examples:

- Lacto-vegetarian → dairy cow, breeding bull, dairy worker — not chicken, pig, fish, or slaughterhouse worker.
- Omnivore → broader pool including meat animals and related labour roles.
- Fully non-participating answers (vegan diet, no animal materials, no zoo/testing) → **fallback** profiles only (wild animal / general human), not industry roles.

Vegan Earth also asks the questions (so impact can be measured for everyone) but does not filter by them: it assigns from free-living / sanctuary / human profiles only.

## Server-side species assignment

Assignment weights and outcomes are resolved only on the server via `POST /api/journey/assign` after Earth choice (and lifestyle answers when required). The UI may show a “randomisation” animation; the result is determined via `assignLifeProfile` with optional `ASSIGNMENT_SEED` for tests.

## Content model

**Narrative source of truth:** one file per profile in `src/content/profiles/` (titles, summaries, multi-paragraph stage text, illustration cues, relevance tags, weights, products, escape moments, encounters). `src/content/life-profiles.ts` re-exports them.

**Database** stores stable IDs, enabled flags, weights (for assignment queries), and analytics foreign keys (`Journey.assignedLifeId`, stage open / watch events).

When a journey is loaded, `hydrateLifeProfileFromSource` overlays file text onto DB rows by profile/stage **slug**. Editing copy in the TypeScript file updates the live experience after a refresh — no re-seed required for prose. Re-run `npm run db:seed` when you **add/remove profiles**, change slugs, or need new stage rows for analytics IDs.

Media providers are abstracted (`PLACEHOLDER`, `SELF_HOSTED`, `YOUTUBE_PRIVACY`, `VIMEO`).

## Analytics integrity

- Distinct event types for visit funnel stages.
- Client event IDs + unique constraint prevent double-counting on retries/refreshes.
- Watch time is accumulated client-side and summarised on pause / visibility / completion — not per-heartbeat rows.
- Completion is idempotent when `status === COMPLETED`.
- Refresh after assignment reuses the same journey and life profile.

## Privacy

- No accounts, names, or emails.
- No raw IP storage; optional truncated-IP hash for abuse prevention.
- Optional Umami gated behind consent.
- Share links use a separate random token (never the journey ID) and show only the number of animals released.
- Age is stored as a range only.

## Rendering the animal field

PixiJS (WebGL sprites) draws the field, so thousands of icons stay smooth on low-end phones. Group scale (animals per icon) is fixed when a group first appears, so icons never rescale while the viewer drags. Without WebGL it falls back to a static SVG grid; with reduced motion, icons are removed without walking. Escape moments use Framer Motion + SVG; swap in a Rive state machine (try → blocked → give up) once illustrated assets exist.

## Deployment isolation

- App container binds `127.0.0.1:HOST_PORT` only.
- Uses existing host PostgreSQL via `DATABASE_URL`.
- Nginx vhost is additive under `sites-available`.
- No shared Docker network claims with other apps.
