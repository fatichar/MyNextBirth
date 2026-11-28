# MyNextBirth

An interactive ethical thought experiment: imagine waiting before birth, choose the kind of Earth you would accept for your next life, then live the life you receive — and see what your own everyday choices add up to.

**Goal:** move people away from animal products, measurably. The approach is perspective-taking and allyship rather than guilt: the viewer lives an animal's life, tries (and fails) to escape it, sees the link from their own weekly habits to that life, and is invited to open the gate for some of the animals their habits affect. No caricatures, no shock-for-shock's-sake; every number is sourced on `/method`.

**Stack:** Next.js (App Router) · TypeScript · React · Tailwind CSS · PixiJS (animal field) · Framer Motion · PostgreSQL · Prisma · Docker Compose · Nginx (host) · first-party analytics (+ optional Umami)

---

## Features

- Immersive pre-birth journey (no conventional site chrome on the main flow)
- **Existing Earth** / **Vegan Earth** choice
- Weekly-servings **sliders** (each must be touched — no anchoring default) + age range, asked on both Earths
- Server-side weighted life-profile assignment; on Existing Earth the pool comes from the viewer's own answers, and the **causal link is revealed** at reflection ("you eat ~10 dairy servings a week → ~0.5 dairy cows, ~2 calves over your next 48 years")
- **Escape moments**: the viewer, as the animal, tries to get out; every attempt fails and is counted
- **Encounter at the fence** (A/B tested): a quiet person who cares and an ordinary, friendly person eating the viewer's own usual order, giving the common "4N" reasons (natural, normal, necessary, nice). Followed by "whose side were you on?"
- **Impact screen**: the same sliders, prefilled; a PixiJS field of line-art animals for the viewer's remaining lifetime; lowering a slider walks animals out through the gate; commit to a 30-day trial
- **Sharing** via the OS share sheet (with a PNG card), copy link, WhatsApp; `/s/<token>` landing page with link-preview image; anonymous referral tracking
- **30-day check-in** link + calendar reminder (`.ics`), no account or email
- Measurement as a first-class feature: INITIAL / COMMITTED / FOLLOWUP servings per journey, A/B content variants, share → visit → invited-commitment funnel, admin dashboard + impact CSV
- Life narratives in **source**, one file per profile (`src/content/profiles/<slug>.ts`), overlaid onto DB rows by slug
- Text-only path, transcripts, sources; `prefers-reduced-motion` respected (no walking animation)
- Privacy page, DNT respect, consent-gated Umami
- Health check, rate limiting, Docker + sample Nginx for VPS

---

## Quick start (development)

### Prerequisites

- Node.js 22+
- PostgreSQL 14+ (local or remote)
- npm

### 1. Install

```bash
cp .env.example .env
# Edit DATABASE_URL and secrets
npm install
```

### 2. Database

Create a dedicated database and user (do not reuse other apps’ DBs):

```sql
CREATE USER mynextbirth WITH PASSWORD 'strong_password';
CREATE DATABASE mynextbirth OWNER mynextbirth;
GRANT ALL PRIVILEGES ON DATABASE mynextbirth TO mynextbirth;
```

```bash
npx prisma migrate deploy
npm run db:seed
```

### 3. Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Admin: [http://localhost:3000/admin](http://localhost:3000/admin)  
Default dev credentials (only when `ADMIN_PASSWORD` unset or as set in `.env`): see `.env.example`.

---

## Scripts

| Command | Purpose |
|--------|---------|
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm start` | Start production server |
| `npm test` | Unit tests (Vitest) |
| `npm run test:e2e` | Playwright e2e (needs app + DB) |
| `npm run db:migrate` | Apply migrations (`prisma migrate deploy`) |
| `npm run db:migrate:dev` | Create/apply migrations in dev |
| `npm run db:seed` | Seed species, life profiles, sample refs |
| `npm run db:studio` | Prisma Studio |
| `npm run db:reset` | Reset DB + re-seed (destructive) |

### Migration rollback

Prisma does not auto-rollback. To reverse a migration on this site’s DB only:

1. Restore from backup (preferred), or
2. Manually write a down SQL and apply with `psql` against **this** database only:

```bash
psql "$DATABASE_URL" -f path/to/down.sql
```

Never run destructive SQL against shared cluster databases belonging to other sites.

---

## Content & media

### Editing life text and weights

| What | Where |
|------|-------|
| Life profiles (one file each) | `src/content/profiles/<slug>.ts` |
| Escape moments / encounters | `src/content/interactions/*.ts`, attached with `withInteractions()` |
| Products, slider ranges, animals-per-serving factors, sources | `src/content/products.ts` |
| A/B content variants + share text | `src/content/experiments.ts` |
| Species | `src/content/species.ts` |

Narrative text is overlaid at read time, so prose edits need only a refresh. `Illustration cue:` paragraphs are art direction and are stripped before display. Bump a profile's `contentVersion` when its narrative changes materially.

**Writing encounters:** the consumer is ordinary and friendly — never mocking, never stupid. Use the real reasons people give. `{order}` is replaced with the profile product the viewer eats most (`orders` map), so the consumer is eating what the viewer eats.

Re-seed only when adding/removing profiles or stages:

```bash
npm run db:seed
```

**Warning:** re-seeding deletes and recreates content tables (species, profiles, stages, media, sources). Journey analytics rows are not wiped by the seed script unless you reset the whole DB.

Admin UI (`/admin`) can:

- Enable / disable life profiles
- Change assignment weights
- View aggregates and export CSV

Stage copy, sources, and video URLs for v1 are managed via seed content (or Prisma Studio / SQL). Mark `isDraftContent: false` only after fact-checking.

### Replacing videos

Each stage has `MediaAsset` rows with:

| Provider | Use |
|----------|-----|
| `PLACEHOLDER` | No video yet (default seed) |
| `SELF_HOSTED` | URL to your mp4/webm (e.g. `/media/dairy-birth.mp4` or CDN) |
| `YOUTUBE_PRIVACY` | youtube-nocookie embed URL |
| `VIMEO` | Vimeo embed URL |

Update via seed file or database; no React code changes required. Prefer licensed documentary / sanctuary / educational footage. **Do not commit copyrighted files without permission.**

Self-hosted files can be placed under `public/media/` or served from object storage.

---

## Analytics

### First-party (PostgreSQL)

Events: journey started, earth chosen, species assigned, stage opened, video lifecycle, escape attempted, encounter viewed, ally answered, impact viewed, commitment submitted, share clicked, share landing visited, follow-up submitted, final choice, completion.

**Impact (primary outcome):**

- `ConsumptionSnapshot` — servings per product per journey at `INITIAL` (questions), `COMMITTED` (impact screen), `FOLLOWUP` (30-day check-in)
- `Commitment` — animals before / after / released (recomputed server-side), 30-day trial flag, share token, private check-in token, landing visits, follow-up outcome
- `ShareEvent` — share method (native, native_file, copy, whatsapp)
- `Journey.contentVariant`, `referredByToken`, `allyAnswer` — for A/B, invite and framing analysis

Admin → Impact shows commit rate, reduction rate, released animals, per-product before/committed/check-in, breakdowns by variant, assigned life and ally answer, and the share → visit → invited-commitment funnel (invite rate > 1.0 means the experience spreads on its own). "Released" is stated intent; check-ins measure follow-through. Admin → Export impact CSV gives one row per committed journey.

A/B: edit weights in `src/content/experiments.ts` (default 50/50 encounter vs no encounter).

Watch time is summarised (not heartbeat-spammed). Duplicate client event IDs are ignored.

Public aggregates: `GET /api/stats`  
Admin dashboard: `/admin`  
CSV: Admin → Export CSV

### Umami (optional)

Set:

```env
NEXT_PUBLIC_UMAMI_SCRIPT_URL=https://your-umami.example/script.js
NEXT_PUBLIC_UMAMI_WEBSITE_ID=...
```

Script loads only after consent banner acceptance.

### Integrity notes

This is an **educational experience**, not a scientific poll. Self-selection, abandonment, and framing affect results. Completion is not re-counted on browser refresh.

---

## Deployment (Ubuntu VPS)

Assumes existing PostgreSQL, Docker, Nginx, and Let’s Encrypt workflows for **other** sites. This app must not claim ports `80`/`443`/`3000` publicly or alter global Nginx defaults.

### 1. Database on the host

Create a dedicated role + database (see Quick start). Note the `DATABASE_URL`.

If the app runs in Docker and Postgres on the host, use e.g.:

```env
DATABASE_URL=postgresql://mynextbirth:PASSWORD@172.17.0.1:5432/mynextbirth?schema=public
```

or `host.docker.internal` with `extra_hosts` in Compose (see comments in `docker-compose.yml`).

### 2. App configuration

```bash
cd /var/www/mynextbirth   # or your path
cp .env.example .env
# Set DATABASE_URL, ADMIN_*, APP_URL, NEXT_PUBLIC_SITE_URL, HOST_PORT, secrets
```

Choose an unused **loopback** port, e.g. `HOST_PORT=10020`.

### 3. Migrate & seed (from host Node or a one-off container)

```bash
npm ci
npx prisma migrate deploy
npm run db:seed
```

Or run migrations from a CI/release host that can reach Postgres.

### 4. Build & start with Docker Compose

```bash
docker compose build
docker compose up -d
curl -s http://127.0.0.1:10020/api/health
```

Container publishes **only** `127.0.0.1:HOST_PORT→3000`.

### 5. Nginx (manual, additive)

```bash
sudo cp nginx/mynextbirth.org.conf /etc/nginx/sites-available/mynextbirth.org
# Edit server_name and upstream port if HOST_PORT ≠ 10020
sudo ln -s /etc/nginx/sites-available/mynextbirth.org /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
sudo certbot --nginx -d mynextbirth.org -d www.mynextbirth.org
```

Do **not** replace other sites’ configs or the main `nginx.conf` unless you intend to.

### 6. Upgrade without affecting other apps

```bash
git pull
docker compose build
docker compose up -d
# Migrations if needed (against this app's database only):
npx prisma migrate deploy
```

Other containers, networks, and vhosts remain untouched.

### CDN

Put Cloudflare (free plan) or another CDN in front of Nginx before promoting share links: viral traffic arrives in bursts. `/_next/static/*` is immutable; `/api/share/<token>/card` is sent with `Cache-Control: public, max-age=3600`. Keep `/api/*` (except card images) uncached.

The rate limiter is in-memory (`src/lib/rate-limit.ts`): correct for one container; swap for Redis before running more than one.

### Health check

`GET /api/health` — used by Docker `HEALTHCHECK` and monitoring.

---

## Backup & restore (this site’s PostgreSQL data only)

### Backup

```bash
pg_dump -Fc -h 127.0.0.1 -U mynextbirth mynextbirth > mynextbirth-$(date +%F).dump
```

### Restore

```bash
pg_restore -h 127.0.0.1 -U mynextbirth -d mynextbirth --clean --if-exists mynextbirth-YYYY-MM-DD.dump
```

Schedule backups independently of other databases on the VPS.

---

## Testing

```bash
npm test                 # impact maths, content integrity, lifestyle, assignment, ics, rate limit
npm run test:e2e         # full journey (app + DB required)
```

Set `ASSIGNMENT_SEED=some-string` for deterministic assignment in automated tests.

---

## Accessibility & safeguards

- Keyboard focus styles, semantic structure, skip link
- `prefers-reduced-motion` respected for animations / starfield
- Captions/transcripts hooks; text-only path for intense stages
- No autoplay with sound; placeholders when media missing
- Draft content banners; source metadata fields
- Wild-animal lives not romanticised; vegan Earth ≠ zero suffering

---

## Project layout

```
src/app/                 # App Router pages & API routes (/s/<token>, /checkin/<token>, /method)
src/components/          # Experience UI, impact field, share, media, admin
src/content/             # Profiles, interactions, products & factors, experiments
src/lib/                 # Assignment, impact maths, analytics, auth, validation
prisma/schema.prisma     # Data model
prisma/seed.ts
nginx/                   # Sample server block
docker-compose.yml
Dockerfile
docs/ARCHITECTURE.md
```

---

## Security notes

- Never commit real `.env` secrets
- Set strong `ADMIN_PASSWORD` and `ADMIN_SESSION_SECRET` in production
- Admin session cookie is httpOnly; routes check server-side auth
- Public write APIs are rate-limited per truncated client key
- CSRF: same-site cookies + JSON APIs without cookie-based user sessions for journeys (journey ID is client-held public UUID)

---

## License

Proprietary / project-specific unless otherwise stated. Content sources must be attributed when you attach real media and references.
