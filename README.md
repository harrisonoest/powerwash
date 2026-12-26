# Power Wash Restore

A satisfying browser game: drag a pressure washer over dirty things and blast the grime off to bring them back to spotless. One level right now (the Rusty Van); this repo is the M0 spike that proves the scrubbing feels good before building out the full game from the plan.

## Run it

```sh
npm install
npm run dev
```

Open the printed local URL (the dev server runs at `/`). For a production build:

```sh
npm run build
npm run preview   # serves the built site on the printed local URL
```

For a Pages-style check locally: `mkdir -p .tmp-pages/powerwash && cp -r dist/. .tmp-pages/powerwash/` then serve `.tmp-pages` and open `/powerwash/` (relative asset URLs make that work unchanged).

No external assets or network calls: the van is an inline SVG, the grime is generated procedurally from a fixed seed, and all sound is synthesized with WebAudio.

## How to play

- Press and drag across the van (mouse, touch or pen) to scrub the grime away.
- Watch the Clean meter climb to 100%. It is measured from the grime pixels actually removed.
- The clock starts on your first press, so reading the screen costs you nothing.
- The water tank drains while you spray; if it empties it refills automatically for a moment.
- Finish fast for 3 stars: 3 stars under 30s, 2 under 55s, otherwise 1.
- Your best time/stars and sound preference are saved in `localStorage`.

## What is implemented (M0)

- Canvas 2D renderer at 800x560 logical pixels, DPR-aware, responsive.
- The van artwork lives in `src/art.ts` as inline SVG; it is rasterized once and used both as the clean art and as the alpha mask for grime.
- Grime is a procedural offscreen canvas (mottled mud, drips, speckles) masked to the van silhouette. Erasing uses `destination-out` with a soft radial brush, and strokes are interpolated so fast drags stay continuous.
- Progress is sampled from the grime alpha on a coarse probe canvas, not inferred from pointer movement.
- Particles: water spray, flying dirt flecks, victory confetti, and sparkles.
- WebAudio spray hiss that follows scrub speed, plus a win arpeggio. Mute toggle.
- Water tank with auto-refill, timer, star rating, win card, replay, and best-score persistence.

## Project layout

| File | Role |
| --- | --- |
| `index.html` | Page shell: header, HUD, canvas stage, hint, win card |
| `src/main.ts` | DOM wiring, HUD updates, win flow, persistence, boot |
| `src/game.ts` | Game loop, pointer input, water/timer/win state, scene render |
| `src/art.ts` | Van SVG and SVG-to-canvas rasterizer |
| `src/grime.ts` | Grime generation, erasing, progress measurement |
| `src/particles.ts` | Spray, dirt, confetti, sparkle particle system |
| `src/audio.ts` | Synthesized scrub noise and win chime |
| `src/style.css` | Layout and visual design |

## Deployment

GitHub Pages via GitHub Actions. The repo is expected at `harrisonoest/powerwash`, which serves at:

**https://harrisonoest.github.io/powerwash/**

- `vite.config.ts` sets `base: './'` (relative asset URLs), so the build works from `/powerwash/` on Pages and from `/` in local preview. Dev mode is at `/` too.
- `.github/workflows/deploy.yml` runs on every push to `main`: installs with `npm ci`, builds, uploads `dist/`, and deploys with the official Pages actions.
- One-time setup: repo Settings -> Pages -> Build and deployment -> Source = **GitHub Actions**.

Any push to `main` then publishes automatically. For a local production check, `npm run build && npm run preview` and open the `/powerwash/` URL it prints.

## Next milestones (from the plan)

- M1: level manifest + level select with more objects, per-level unlock progression and stars.
- M2: hidden collectibles, combo meter, richer juice.
- M3: dirt types, tool tray (washer, scrub brush, sander), coins and upgrades.
- M4: daily challenge, before/after share image, washer skins.
- Stretch: chapters, mega objects, achievements.
