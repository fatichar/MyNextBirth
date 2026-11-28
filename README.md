# MyNextBirth

An interactive ethical thought experiment: imagine waiting before birth, choose the kind of Earth you would accept for your next life, then discover which life you may receive on that Earth.

Built for empathy and reflection — not guilt, graphic shock, or quiz-style moral signalling.

**Stack:** Next.js (App Router) · TypeScript · React · Tailwind CSS · PostgreSQL · Prisma · Docker Compose · Nginx (host) · first-party analytics (+ optional Umami)

---

## Features

- Immersive pre-birth journey (no conventional site chrome on the main flow)
- Balanced **Existing Earth** / **Vegan Earth** choice
- Brief multi-select questions on Existing Earth before assignment (neutral wording)
- Server-side weighted life-profile assignment (Existing Earth pool is lifestyle-aware; details are not exposed in the UI)
- Life stage narratives edited in **source** (`src/content/life-profiles.ts`), overlaid onto the DB by slug at read time
- Multi-stage life experiences with video abstraction, transcripts, sources, text-only path
- Reflection and second Earth choice (retain or change — not “correct”)
- Anonymous aggregates and shareable result card (no tracking ID)
- Privacy page, DNT respect, consent-gated Umami
- Lightweight admin: stats, CSV export, profile weights / enable flags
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

Primary content source: `prisma/content/life-profiles.ts`  
Re-seed after edits:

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

Events: journey started, earth chosen, species assigned, stage opened, video lifecycle, final choice, completion.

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
npm test                 # assignment, rate limit, IP truncation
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
src/app/                 # App Router pages & API routes
src/components/          # Experience UI, media, admin
src/lib/                 # Assignment, analytics, auth, validation
prisma/schema.prisma     # Data model
prisma/content/          # Seedable life profiles (draft)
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
