# Power Wash Restore

A satisfying browser game: drag a pressure washer over dirty things and blast the grime off to bring them back to spotless. Six story objects to restore, seven upgrade tracks to max out, and endless contracts that keep getting tougher.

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

No external network calls or third-party requests at runtime: the UI font (DM Sans, SIL OFL) is bundled locally, every object is an inline SVG, the grime is generated procedurally from seeds, and all sound is synthesized with WebAudio.

## Design

Mobile-first dark theme adapted from Spotify's design system: near-black `#121212`, charcoal `#181818` cards, a single functional green accent (`#1ed760`), pill controls, heavy dark shadows, and DM Sans (bundled in `src/dm-sans-latin.woff2`, OFL license in `src/dm-sans-OFL.txt`) with a system-ui fallback.

- The app is a phone-first column: two-row header (brand, coins and sound; job pill, Levels and Upgrades), a three-cell HUD strip, the full-width stage, then a bottom-sheet win card.
- At phone widths with room for it (`max-width: 699px`, `min-height: 760px`), the win card docks to the bottom edge as a sheet so the stage and footnote stay visible. On wider screens it sits under the stage as a horizontal card inside an 800px column.
- Levels and Upgrades open as bottom sheets: grab-handle card, green kicker, white title, sticky-feeling balance and close in the header, scrollable content, full-width green pill CTAs.
- Controls are 44px tall; the HUD labels stay on one line down to 320px wide (the job pill and buttons wrap at ≤330px).
- `prefers-reduced-motion` turns off the hint, star, sheet and toast animations.

## How to play

- Press and drag across the object (mouse, touch or pen) to scrub the grime away.
- Watch the Clean meter climb to 100%. It is measured from the grime pixels actually removed.
- The clock starts on your first press, so reading the screen costs you nothing.
- The water tank drains while you spray; if it empties it refills automatically for a moment.
- Finish fast for stars: each job has its own 3-star and 2-star par times.
- Cleaning pays coins: job reward + 10 per star + a 30 coin first-clean bonus.
- Spend coins in **Upgrades** on seven tracks, ten tiers each. Upgrades apply immediately and the game pauses while a menu is open.
- Clean an object to unlock the next story job. Clear all six to unlock **Endless Contracts**.
- Progress, coins, upgrades, story stars/best times, endless progress and the sound preference persist in `localStorage` (`pw:save`, `pw:muted`; old v1 saves migrate `pump` to `flow`, and the original single-level `pw:best` score is migrated too).

### Grime and hard crust

Every job has two layers of dirt:

- **Loose dirt** wipes off in one pass.
- **Hard crust** (baked-on mud, dried moss, rust scale, soot) only gives up a fraction of its strength per pass. Its power is `crust strip` divided by the job's `crust resist`; low power flakes crust off in chips instead of loosening it evenly.
- Jobs have a crust cover (how much of the object is crusted) and a crust resist. They both rise across story jobs and forever across contracts.
- Progress ignores a tiny alpha floor so you never have to chase an invisible film, and the last 2.5% still counts as clean.

### Story jobs

| # | Object | Grime | 3-star / 2-star | Reward | Crust | Resist |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Rusty Van | mud | 0:26 / 0:48 | 60 | 22% | 1.00 |
| 2 | Muddy Bicycle | mud | 0:28 / 0:50 | 70 | 30% | 1.08 |
| 3 | Garden Gnome | moss | 0:30 / 0:52 | 85 | 36% | 1.15 |
| 4 | Lucky Cat | soot | 0:32 / 0:55 | 100 | 42% | 1.24 |
| 5 | Retro Scooter | rust | 0:34 / 0:58 | 120 | 50% | 1.34 |
| 6 | Cliff Lighthouse | moss | 0:38 / 1:05 | 160 | 58% | 1.45 |

### Upgrades

All tracks have 11 levels (base Lv 1 plus 10 purchasable tiers). Full max-out costs 53,170 coins.

| Group | Upgrade | Effect per tier (base → max) | Costs per tier |
| --- | --- | --- | --- |
| Spray | Wide Nozzle | Brush radius 56 → 86 (+3) | 40, 60, 95, 150, 230, 360, 555, 860, 1,335, 2,065 |
| Spray | Piston Pump | Crust strip 40% → 90% per pass (+5%) | 50, 80, 125, 195, 310, 490, 780, 1,230, 1,940, 3,070 |
| Water | Oversize Tank | Tank 100 → 400 (+30) | 40, 60, 90, 135, 200, 305, 455, 685, 1,025, 1,540 |
| Water | Flow Regulator | Water use 5.5 → 2.5 per second (-0.3) | 45, 70, 110, 170, 260, 405, 625, 965, 1,500, 2,325 |
| Water | Water Recycler | Refill 1.6s → 0.7s | 40, 60, 90, 135, 200, 305, 455, 685, 1,025, 1,540 |
| Extras | Foam Detergent | Crust pre-soak 0% → 40% (+4%) | 60, 95, 155, 245, 395, 630, 1,005, 1,610, 2,575, 4,125 |
| Extras | Lucky Charm | Coins +0% → +60% (+6%) | 70, 110, 180, 285, 460, 735, 1,175, 1,880, 3,005, 4,810 |

Tank purchases top up the current tank by the capacity gained. Detergent softens crust at the start of every job, and buying it mid-job loosens more immediately.

### Endless Contracts

Every contract number `N` deterministically defines a job (saved progress only stores the next/best contract number):

- Object rotates through all six with a different order each lap; grime style rotates through mud/rust/moss/soot.
- Tier is `1 + floor((N - 1) / 5)`.
- Crust cover `0.44 + 0.022N` (capped 94%), crust resist `1.6 + 0.16N + 0.06 per lap`, water scale falls from 100% to 55%.
- Pay is `round((base reward + 35 + 20N) × 1.11^tier)`, plus star and first-clear bonuses; par times grow with `N` and `sqrt(N)`.
- There is no cap on contracts. Difficulty, pay and par times keep growing.

| Contract | Object | Tier | Crust | Resist | Water | Pay | 3★ / 2★ |
| --- | --- | --- | --- | --- | --- | --- | --- |
| #1 | Rusty Van | 1 | 46% | 1.76 | 100% | 115 | 0:42 / 1:11 |
| #10 | Cliff Lighthouse | 2 | 67% | 3.26 | 93% | 438 | 1:34 / 2:22 |
| #20 | Muddy Bicycle | 4 | 88% | 4.98 | 85% | 691 | 2:02 / 3:01 |
| #40 | Lucky Cat | 8 | 94% | 8.36 | 69% | 1,941 | 3:20 / 4:49 |
| #60 | Cliff Lighthouse | 12 | 94% | 11.74 | 55% | 4,397 | 4:37 / 6:39 |
| #100 | Cliff Lighthouse | 20 | 94% | 18.56 | 55% | 15,943 | 6:56 / 9:57 |

## What is implemented

- Canvas 2D renderer at 800x560 logical pixels, DPR-aware, responsive layout for desktop (1280x900) and mobile (390x844).
- Six SVG artworks rasterized once and reused as clean art, grime mask and thumbnail source.
- Two-layer procedural grime: loose dirt plus baked crust, four palettes (mud, moss, rust, soot), seeded per job, soft peeks so the object stays readable, mask to the art silhouette.
- `destination-out` soft brush erasing with interpolated strokes; loose dirt clears in one pass, crust strips by pass power (with stochastic flake chipping at low power so late contracts still clear).
- Progress measured from alpha above a visibility floor on a coarse probe canvas; the final 2.5% counts clean.
- Particles (spray, foam, streaks, dirt flecks, win confetti, sparkles), WebAudio scrub hiss with speed, win arpeggio, purchase blip, mute toggle.
- Water tank with auto-refill; seven upgrade tracks with instant effects and tank top-up.
- Story jobs with sequential unlocks, stars and best times; Endless Contracts with deterministic scaling, next/best progress, and "Next: Contract #N" flow.
- Win sheet below the stage (fixed to the bottom on phone screens, horizontal under the stage on desktop) so the clean art stays visible, animated stars, replay and Next actions, Levels and Upgrades bottom sheets, toasts, save migration v1/legacy to v2.

## Project layout

| File | Role |
| --- | --- |
| `index.html` | Page shell: topbar, HUD, canvas stage, hint, win panel, modals, toast |
| `src/main.ts` | DOM wiring, save/economy, story/endless job loading, modals, HUD, win flow |
| `src/jobs.ts` | Story and deterministic Endless Contract job builders and difficulty scaling |
| `src/game.ts` | Game loop, pointer input, water/timer/win state, upgrade effects, render |
| `src/levels.ts` | Six story objects: names, copy, seeds, grime, crust, par times, rewards, shadows, peeks |
| `src/upgrades.ts` | Seven upgrade definitions, cost ladders, effect computation, copy |
| `src/save.ts` | v2 save data, validation, localStorage load/save, v1 + legacy migration |
| `src/art.ts` | Van SVG, art constants, SVG-to-canvas rasterizer |
| `src/artworks.ts` | Bike, gnome, lucky cat, scooter, lighthouse SVGs |
| `src/grime.ts` | Palettes, dirt/crust generation, peeks, erasing, alpha-floor progress |
| `src/particles.ts` | Spray, dirt, confetti, sparkle particle system |
| `src/audio.ts` | Synthesized scrub noise, win chime, purchase blip |
| `src/style.css` | Spotify-inspired mobile-first theme: tokens, layout, bottom sheets, responsive rules |
| `src/dm-sans-latin.woff2` | Bundled DM Sans variable font (latin subset) |
| `src/dm-sans-OFL.txt` | SIL Open Font License for DM Sans |

## Deployment

GitHub Pages via GitHub Actions. The repo is expected at `harrisonoest/powerwash`, which serves at:

**https://harrisonoest.github.io/powerwash/**

- `vite.config.ts` sets `base: './'` (relative asset URLs), so the build works from `/powerwash/` on Pages and from `/` in local preview. Dev mode is at `/` too.
- `.github/workflows/deploy.yml` runs on every push to `main`: installs with `npm ci`, builds, uploads `dist/`, and deploys with the official Pages actions.
- One-time setup: repo Settings -> Pages -> Build and deployment -> Source = **GitHub Actions**.

Any push to `main` then publishes automatically. Verify `npm run build` (`tsc --noEmit && vite build`) before pushing.

## Next ideas

- More story objects and grime palettes (oil, sea salt, pollen).
- Daily contract modifier (e.g. low water, double crust, bonus pay).
- Achievements, before/after share image, upgrade respec.
