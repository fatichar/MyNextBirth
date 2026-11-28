# Architecture decisions

## Immersive single-flow experience

The public site is intentionally not a multi-page marketing site. The core journey lives on `/` as a phased client experience (`intro → choice → lifestyle? → reveal → life → reflection → results`). Informational pages (`/about`, `/privacy`) and `/admin` are separate.

## Lifestyle-gated assignment (Existing Earth)

After choosing Existing Earth, visitors answer short MCQs (diet, materials, entertainment, animal testing, companion animals). Answers stay anonymous and are stored on the journey. Server-side logic derives **relevance tags** (e.g. `diet.dairy`, `labor.slaughter`) and only assigns life profiles whose `relevanceTags` intersect those tags.

Examples:

- Lacto-vegetarian → dairy cow, breeding bull, dairy worker — not chicken, pig, fish, or slaughterhouse worker.
- Omnivore → broader pool including meat animals and related labour roles.
- Fully non-participating answers (vegan diet, no animal materials, no zoo/testing) → **fallback** profiles only (wild animal / general human), not industry roles.

Vegan Earth skips the questionnaire and assigns from free-living / sanctuary / human profiles only.

## Server-side species assignment

Assignment weights and outcomes are resolved only on the server via `POST /api/journey/assign` after Earth choice (and lifestyle answers when required). The UI may show a “randomisation” animation; the result is determined via `assignLifeProfile` with optional `ASSIGNMENT_SEED` for tests.

## Content model

**Narrative source of truth:** `src/content/life-profiles.ts` (titles, summaries, multi-paragraph stage text, illustration cues, relevance tags, weights).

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
- Share cards omit journey IDs.

## Deployment isolation

- App container binds `127.0.0.1:HOST_PORT` only.
- Uses existing host PostgreSQL via `DATABASE_URL`.
- Nginx vhost is additive under `sites-available`.
- No shared Docker network claims with other apps.
