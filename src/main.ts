import './style.css';
import { ART_H, ART_W, VAN_SVG, rasterizeSvg } from './art';
import { AudioEngine } from './audio';
import { Game, type HudState, type WinStats } from './game';
import { GrimeLayer } from './grime';
import { Particles } from './particles';

function $id<T extends HTMLElement>(id: string): T {
  const el = document.getElementById(id);
  if (!el) throw new Error(`Missing element #${id}`);
  return el as T;
}

const canvas = $id<HTMLCanvasElement>('game');
const cleanVal = $id('clean-val');
const cleanFill = $id('clean-fill');
const waterStat = $id('water-stat');
const waterVal = $id('water-val');
const waterFill = $id('water-fill');
const timeVal = $id('time-val');
const hint = $id('hint');
const winOverlay = $id('win');
const winStats = $id('win-stats');
const starsEl = $id('stars');
const againBtn = $id<HTMLButtonElement>('again-btn');
const soundBtn = $id<HTMLButtonElement>('sound-btn');
const footnote = $id('footnote');

const starEls = Array.from(starsEl.querySelectorAll('span'));

function formatTime(seconds: number): string {
  const total = Math.max(0, Math.floor(seconds));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
}

function starsText(n: number): string {
  return '★'.repeat(n) + '☆'.repeat(3 - n);
}

interface Best {
  stars: number;
  time: number;
}

function loadBest(): Best | null {
  try {
    const raw = localStorage.getItem('pw:best');
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<Best>;
    if (typeof parsed.stars === 'number' && typeof parsed.time === 'number') {
      return { stars: Math.max(1, Math.min(3, parsed.stars)), time: parsed.time };
    }
  } catch {
    // ignore corrupt saves
  }
  return null;
}

function saveBest(best: Best): void {
  try {
    localStorage.setItem('pw:best', JSON.stringify(best));
  } catch {
    // storage unavailable, keep going
  }
}

let best = loadBest();

function renderFootnote(): void {
  footnote.textContent = 'Scrub off every last bit of grime. Faster cleaning = more stars.';
  if (best) {
    const strong = document.createElement('strong');
    strong.textContent = `Best: ${starsText(best.stars)} ${formatTime(best.time)}`;
    footnote.append(' ', strong);
  }
}

const audio = new AudioEngine();
let muted = false;
try {
  muted = localStorage.getItem('pw:muted') === '1';
} catch {
  // ignore
}
audio.setMuted(muted);

function renderSoundButton(): void {
  soundBtn.textContent = muted ? '🔇' : '🔊';
  soundBtn.setAttribute('aria-label', muted ? 'Unmute sound' : 'Mute sound');
  soundBtn.title = muted ? 'Unmute sound' : 'Mute sound';
}
renderSoundButton();

soundBtn.addEventListener('click', () => {
  muted = !muted;
  audio.ensure();
  audio.setMuted(muted);
  renderSoundButton();
  try {
    localStorage.setItem('pw:muted', muted ? '1' : '0');
  } catch {
    // ignore
  }
});

let hideWinTimer: number | undefined;
let game: Game | null = null;

function onHud(state: HudState): void {
  const pct = Math.round(state.progress * 100);
  cleanVal.textContent = `${pct}%`;
  cleanFill.style.width = `${state.progress * 100}%`;
  cleanFill.parentElement?.setAttribute('aria-valuenow', String(pct));

  const w = Math.round(state.water);
  waterVal.textContent = state.refilling ? 'Refilling' : `${w}%`;
  waterFill.style.width = `${state.water}%`;
  waterFill.parentElement?.setAttribute('aria-valuenow', String(w));
  waterStat.classList.toggle('low', state.water <= 25 && !state.refilling);
  waterStat.classList.toggle('refilling', state.refilling);

  timeVal.textContent = formatTime(state.elapsed);
}

function showWin(stats: WinStats): void {
  const better = !best || stats.stars > best.stars || (stats.stars === best.stars && stats.time < best.time);
  if (better) {
    best = { stars: stats.stars, time: stats.time };
    saveBest(best);
    renderFootnote();
  }

  starEls.forEach((el, i) => {
    el.classList.remove('on');
    el.style.animationDelay = '';
    if (i < stats.stars) {
      void el.offsetWidth; // restart the pop animation
      el.classList.add('on');
      el.style.animationDelay = `${0.15 + i * 0.14}s`;
    }
  });

  winStats.textContent = '';
  const timeStrong = document.createElement('strong');
  timeStrong.textContent = formatTime(stats.time);
  winStats.append('Time ', timeStrong, ' · Water used ', String(stats.waterUsed), '%');

  window.clearTimeout(hideWinTimer);
  hideWinTimer = window.setTimeout(() => {
    winOverlay.hidden = false;
    winOverlay.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    againBtn.focus({ preventScroll: true });
  }, 550);
}

againBtn.addEventListener('click', () => {
  window.clearTimeout(hideWinTimer);
  winOverlay.hidden = true;
  game?.reset();
});

function onFirstScrub(): void {
  hint.classList.add('hidden');
}

async function boot(): Promise<void> {
  const artCanvas = await rasterizeSvg(VAN_SVG, ART_W * 2, ART_H * 2);
  const grime = new GrimeLayer(artCanvas);
  grime.reset();
  const particles = new Particles();
  game = new Game(canvas, artCanvas, grime, particles, audio, {
    onHud,
    onWin: showWin,
    onFirstScrub,
  });
  renderFootnote();
  game.start();
}

boot().catch((error: unknown) => {
  console.error(error);
  footnote.textContent = 'The game failed to load. Reload the page to try again.';
});
