# Prompt: immersive first-person "life" — vertical slice

Paste everything below the line into the coding agent. Run each agent on its own branch
(`slice/gemini`, `slice/codex`, `slice/claude`) from the same starting commit so the
results can be compared side by side.

---

## Context

This is **MyNextBirth**, a Next.js 15 + React 19 + TypeScript + Tailwind + Prisma app. A
visitor chooses a world to be born into, says roughly what they eat each week, is assigned a
farmed animal's life, lives it, then "wakes up" and sees how many animals their own diet
needs over their lifetime, and can commit to cutting back for 30 days.

The life is currently a 2D SVG "game": `src/components/game/LifeGame.tsx` (player),
`src/components/game/SceneArt.tsx` (backdrops), `src/components/game/sprites.tsx`
(line-art animals). Scripts live in `src/content/game/*.ts` (types in
`src/content/game/types.ts`). It works, but it is not immersive: flat line art, a click per
line of text, and actions that look like UI rather than film.

Read these files before you start, plus `src/components/experience/JourneyExperience.tsx`
(how the life is mounted), `src/lib/client-api.ts` (analytics calls) and
`docs/ARCHITECTURE.md`.

## Goal

Build a **vertical slice** of a new life player that feels like a short animated film
you are *inside*, seen through the animal's eyes. Scope: **the dairy cow life only, three
moments**, taken from `src/content/game/dairy-cow.ts`:

1. **Taken from her mother** (scene `taken`, Day 3): a calf in a hutch at night; her
   mother calls from a barn across the yard.
2. **The milking parlour** (scene `milk`, Year 3): rotary parlour, the machine, the routine.
3. **The gate** (scene `gate`, Year 5): the truck queue at the slaughterhouse gate; a woman
   gives water through the slats; a man eats a milkshake nearby (the `encounter`).

Quality matters more than coverage. Three moments that move people beat eight that don't.

## Experience requirements

- **First person.** The camera is the animal's eyes: low, at calf height, with head bob,
  breathing and small involuntary movements. Other animals, bars, people are seen from
  there. Brief third-person cutaways are fine when they serve the story.
- **It flows on its own.** No "Next" button per line. Narration is short captions (and
  optionally voice) timed to the action, like film subtitles. The scene keeps playing.
- **Few, meaningful inputs.** Across the three moments, at most about **6 taps or holds**
  in total. Each one is a moment of agency at a climax, e.g. *hold to call for your
  mother*, *tap to push the gate*, *drink*. When a prompt appears, time slows and the
  prompt is obvious and big. Whatever the player does, the outcome plays as a cinematic
  beat (the push fails, the camera jolts, the bars flex and spring back), then the film
  carries on. If the player does nothing for ~6 s, the story continues anyway.
- **Looks like a good animated film, not UI.** Real lighting, depth, atmosphere (dust in
  lamp light, breath in cold air, rain on the truck), camera work (slow push-ins, rack
  focus, shake on impact), colour grading per moment, post-processing where it helps.
- **Sound** is half the immersion: ambience per scene, the mother's call, machine pulses,
  truck engine, heartbeat in tense moments. Muted by default with a clear sound toggle
  on first interaction; captions always on.
- **Nothing graphic.** The slaughter itself is never shown. The gate scene ends on the
  gate opening and a cut to black.
- **Accessible.** Respect `prefers-reduced-motion` (no shake, gentle cuts). Captions are
  real text. Keyboard works (Space/Enter for prompts).

## Technical constraints

- Must run **in the browser inside this Next.js app**, on a mid-range Android phone in
  Chrome (most visitors arrive from a WhatsApp link) and on desktop. A loading screen of a
  few seconds is fine; aim for **≤ 15 MB** first load for the slice, assets streamed.
- Choose the technology. Recommended: **three.js via `@react-three/fiber` + `drei`**,
  `postprocessing`, glTF/GLB models with skeletal animations, a timeline for sequencing
  (e.g. GSAP or Theatre.js). If you pick something else (Unity WebGL, Babylon.js, Spline,
  pre-rendered video with interactive overlays), justify it in the README with load size
  and mobile performance numbers.
- **Assets must be legally usable**: CC0, or CC-BY with attribution in
  `public/assets/CREDITS.md`, or clearly marked placeholders. Record source URL and licence
  for every asset. Do not ship assets with unclear licences. Good starting points:
  Quaternius (CC0 low-poly animated animals), Poly Pizza, Kenney, Freesound (CC0 audio).
- **Keep the contract with the rest of the app.** The new player must accept the same
  props as `LifeGame` (`journeyPublicId`, `assigned`, `showEncounter`, `consumption`,
  `onEscapeAttempt`, `onEncounterViewed`, `onDone`) and keep the analytics calls:
  `apiOpenStage` when a moment starts (match `stageSlug` to `assigned.stages`),
  `ESCAPE_ATTEMPTED` events for escape inputs, `ENCOUNTER_VIEWED` when the woman appears.
- Mount it **only for the dairy cow and only when the URL has `?engine=3d`**; otherwise
  the current `LifeGame` runs unchanged. Load it with `next/dynamic` (`ssr: false`) so the
  rest of the site stays light.
- Don't change the database schema, API routes, the survey, or the commitment screen.

## Done means

- `npx tsc --noEmit`, `npx next lint`, `npx vitest run` pass, and
  `npx playwright test` still passes (the default flow is untouched).
- A short README section `docs/IMMERSIVE_SLICE.md`: tech choice and why, how scenes are
  sequenced, measured first-load size, FPS on a throttled mobile profile, every asset
  with licence, and what it would take to do the other three lives (chicken, lamb,
  farmed fish).
- A screen recording or a set of screenshots of each moment.
- Commit on your branch with a clear message. Do not merge, do not push to `master`.

## How to try it

`npm run dev`, open `http://localhost:3000/?engine=3d`, choose "The world as it is", set
Dairy high (e.g. 20/week) and everything else to 0 so the dairy cow life is assigned, and
play through.
