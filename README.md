# Power Wash Restore

A satisfying browser game: drag a pressure washer over dirty things and blast the grime off to bring them back to spotless. Six objects to restore, coins to earn, and a workshop full of upgrades for your washer.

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

No external assets or network calls: every object is an inline SVG, the grime is generated procedurally from per-level seeds, and all sound is synthesized with WebAudio.

## How to play

- Press and drag across the object (mouse, touch or pen) to scrub the grime away.
- Watch the Clean meter climb to 100%. It is measured from the grime pixels actually removed.
- The clock starts on your first press, so reading the screen costs you nothing.
- The water tank drains while you spray; if it empties it refills automatically for a moment.
- Finish fast for stars: each level has its own 3-star and 2-star par times.
- Cleaning pays coins: level reward + 10 per star + a 30 coin first-clean bonus.
- Spend coins in **Upgrades** on a wider nozzle, a bigger tank, or a more efficient pump. Upgrades apply immediately and the game pauses while a menu is open.
- Clean an object to unlock the next job. The **Levels** menu shows thumbnails, stars, best times, and what is still locked.
- Progress, coins, upgrades, level stars/best times and the sound preference persist in `localStorage` (`pw:save`, `pw:muted`; the old single-level `pw:best` is migrated on first load).

### Levels

| # | Object | Grime | 3-star / 2-star | Reward |
| --- | --- | --- | --- | --- |
| 1 | Rusty Van | mud | 0:30 / 0:55 | 50 |
| 2 | Muddy Bicycle | mud | 0:32 / 0:58 | 55 |
| 3 | Garden Gnome | moss | 0:30 / 0:55 | 65 |
| 4 | Lucky Cat | soot | 0:32 / 0:58 | 75 |
| 5 | Retro Scooter | rust | 0:34 / 1:00 | 90 |
| 6 | Cliff Lighthouse | moss | 0:40 / 1:10 | 120 |

### Upgrades

| Upgrade | Effect | Costs |
| --- | --- | --- |
| Wide Nozzle | +8 brush radius per tier (56 to 80) | 60 / 140 / 280 |
| Big Tank | +30 water capacity per tier (100 to 190) | 50 / 120 / 240 |
| High-Pressure Pump | less water per second (5.5 to 3.3) | 50 / 130 / 250 |

## What is implemented

- Canvas 2D renderer at 800x560 logical pixels, DPR-aware, responsive.
- Six SVG artworks, each rasterized once and used both as the clean art and as the alpha mask for grime. The clean art for the objects lives in `src/art.ts` (van) and `src/artworks.ts` (bike, gnome, lucky cat, scooter, lighthouse); level metadata lives in `src/levels.ts`.
- Grime is a procedural offscreen canvas masked to the object silhouette, with four palettes (mud, moss, rust, soot), procedural peeks so the dirty object stays readable, and per-level seeds. Erasing uses `destination-out` with a soft radial brush, and strokes are interpolated and jittered so fast drags stay continuous and edges stay organic.
- Progress is sampled from the grime alpha on a coarse probe canvas, not inferred from pointer movement.
- Particles: water spray with foam bubbles and directional streaks, flying dirt flecks, victory confetti, and sparkles.
- WebAudio spray hiss that follows scrub speed, a win arpeggio, and a purchase blip. Mute toggle.
- Water tank with auto-refill, upgradeable nozzle/tank/pump, timer, per-level star rating, coin rewards, win panel with replay and "Next" buttons, level select modal, upgrade shop modal, and saved progress.
- Win panel sits below the stage so the restored object stays visible; on shorter screens it scrolls into view.

## Project layout

| File | Role |
| --- | --- |
| `index.html` | Page shell: topbar, HUD, canvas stage, hint, win panel, modals |
| `src/main.ts` | DOM wiring, save/economy, level loading, modals, HUD updates, win flow |
| `src/game.ts` | Game loop, pointer input, water/timer/win state, upgrades, scene render |
| `src/levels.ts` | Level definitions: names, copy, seeds, grime style, par times, rewards, shadows, peeks |
| `src/upgrades.ts` | Upgrade definitions and effect copy |
| `src/save.ts` | Save data types, localStorage load/save, legacy best migration |
| `src/art.ts` | Van SVG, art constants, SVG-to-canvas rasterizer |
| `src/artworks.ts` | Bike, gnome, lucky cat, scooter, lighthouse SVGs |
| `src/grime.ts` | Grime palettes, generation, peeks, erasing, progress measurement |
| `src/particles.ts` | Spray, dirt, confetti, sparkle particle system |
| `src/audio.ts` | Synthesized scrub noise, win chime, purchase blip |
| `src/style.css` | Layout and visual design |

## Deployment

GitHub Pages via GitHub Actions. The repo is expected at `harrisonoest/powerwash`, which serves at:

**https://harrisonoest.github.io/powerwash/**

- `vite.config.ts` sets `base: './'` (relative asset URLs), so the build works from `/powerwash/` on Pages and from `/` in local preview. Dev mode is at `/` too.
- `.github/workflows/deploy.yml` runs on every push to `main`: installs with `npm ci`, builds, uploads `dist/`, and deploys with the official Pages actions.
- One-time setup: repo Settings -> Pages -> Build and deployment -> Source = **GitHub Actions**.

Any push to `main` then publishes automatically. For a local production check, `npm run build && npm run preview` and open the printed URL.

## Next milestones (from the plan)

- M2: hidden collectibles, combo meter, richer juice.
- M3: dirt types that need the right tool, tool tray (washer, scrub brush, sander).
- M4: daily challenge, before/after share image, washer skins, achievements.
- Stretch: chapters, mega objects, more upgrades.
