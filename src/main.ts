import './style.css';
import { ART_H, ART_W, rasterizeSvg } from './art';
import { AudioEngine } from './audio';
import { Game, type HudState, type WinStats } from './game';
import { GrimeLayer } from './grime';
import { LEVELS, type LevelDef } from './levels';
import { loadSave, persistSave, type SaveData } from './save';
import { UPGRADE_DEFS, type UpgradeDef } from './upgrades';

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
const hintText = $id('hint-text');
const winOverlay = $id('win');
const winTitle = $id('win-title');
const winStats = $id('win-stats');
const winReward = $id('win-reward');
const starsEl = $id('stars');
const againBtn = $id<HTMLButtonElement>('again-btn');
const nextBtn = $id<HTMLButtonElement>('next-btn');
const soundBtn = $id<HTMLButtonElement>('sound-btn');
const footnote = $id('footnote');
const levelNumEl = $id('level-num');
const levelNameEl = $id('level-name');
const coinVal = $id('coin-val');
const levelsBtn = $id<HTMLButtonElement>('levels-btn');
const upgradesBtn = $id<HTMLButtonElement>('upgrades-btn');
const levelsModal = $id('levels-modal');
const upgradesModal = $id('upgrades-modal');
const levelGrid = $id('level-grid');
const upgradeList = $id('upgrade-list');
const upgradeCoins = $id('upgrade-coins');

const starEls = Array.from(starsEl.querySelectorAll('span'));

const save: SaveData = loadSave();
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

function formatTime(seconds: number): string {
  const total = Math.max(0, Math.floor(seconds));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
}

function starsText(n: number): string {
  return '★'.repeat(n) + '☆'.repeat(3 - n);
}

const artCache = new Map<string, HTMLCanvasElement>();
const thumbUrls = new Map<string, string>();

let levelIndex = Math.max(
  0,
  LEVELS.findIndex((level) => level.id === save.currentLevelId),
);
let currentLevel: LevelDef = LEVELS[levelIndex] ?? LEVELS[0];
let game: Game | null = null;
let hideWinTimer: number | undefined;

function isUnlocked(index: number): boolean {
  if (index <= 0) return true;
  if (index >= LEVELS.length) return false;
  const prev = LEVELS[index - 1];
  return (save.levels[prev.id]?.stars ?? 0) > 0;
}

function updateCoins(): void {
  coinVal.textContent = String(save.coins);
  upgradeCoins.textContent = String(save.coins);
}

function renderFootnote(): void {
  footnote.textContent = 'Scrub off every last bit of grime. Faster cleaning = more stars.';
  const prog = save.levels[currentLevel.id];
  if (prog) {
    const strong = document.createElement('strong');
    strong.textContent = `Best on ${currentLevel.name}: ${starsText(prog.stars)} ${formatTime(prog.bestTime)}`;
    footnote.append(' ', strong);
  }
}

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

function onFirstScrub(): void {
  hint.classList.add('hidden');
}

function showWin(stats: WinStats): void {
  const level = currentLevel;
  const prev = save.levels[level.id];
  const firstClear = !prev;
  const coinsEarned = level.reward + stats.stars * 10 + (firstClear ? 30 : 0);

  save.coins += coinsEarned;
  if (!prev || stats.stars > prev.stars || (stats.stars === prev.stars && stats.time < prev.bestTime)) {
    save.levels[level.id] = { stars: stats.stars, bestTime: stats.time };
  }
  save.currentLevelId = level.id;
  persistSave(save);
  updateCoins();
  renderFootnote();

  starEls.forEach((el, i) => {
    el.classList.remove('on');
    el.style.animationDelay = '';
    if (i < stats.stars) {
      void el.offsetWidth; // restart the pop animation
      el.classList.add('on');
      el.style.animationDelay = `${0.15 + i * 0.14}s`;
    }
  });

  winTitle.textContent = `${level.name} restored`;
  winStats.textContent = '';
  const timeStrong = document.createElement('strong');
  timeStrong.textContent = formatTime(stats.time);
  winStats.append('Time ', timeStrong, ' · Water used ', String(stats.waterUsed), '%');

  winReward.textContent = '';
  const dot = document.createElement('span');
  dot.className = 'coin-dot';
  dot.setAttribute('aria-hidden', 'true');
  winReward.append(dot, ` +${coinsEarned} coins`);

  const nextIndex = levelIndex + 1;
  if (nextIndex < LEVELS.length && isUnlocked(nextIndex)) {
    nextBtn.hidden = false;
    nextBtn.textContent = `Next: ${LEVELS[nextIndex].name}`;
  } else {
    nextBtn.hidden = true;
  }

  window.clearTimeout(hideWinTimer);
  hideWinTimer = window.setTimeout(() => {
    winOverlay.hidden = false;
    requestAnimationFrame(() => {
      const rect = winOverlay.getBoundingClientRect();
      const overflow = rect.bottom - window.innerHeight + 12;
      if (overflow > 0) window.scrollBy({ top: overflow, behavior: 'smooth' });
    });
    (nextBtn.hidden ? againBtn : nextBtn).focus({ preventScroll: true });
  }, 550);
}

function renderLevelGrid(): void {
  levelGrid.textContent = '';
  LEVELS.forEach((lvl, i) => {
    const unlocked = isUnlocked(i);
    const prog = save.levels[lvl.id];
    const isCurrent = i === levelIndex;

    const card = document.createElement('button');
    card.type = 'button';
    card.className = `level-card${unlocked ? '' : ' locked'}${isCurrent ? ' current' : ''}`;
    card.disabled = !unlocked;
    const aria = unlocked
      ? `${lvl.name}${prog ? `, best ${prog.stars} stars, ${formatTime(prog.bestTime)}` : ', new job'}`
      : `${lvl.name}, locked. Clean ${LEVELS[i - 1]?.name ?? 'the previous job'} first.`;
    card.setAttribute('aria-label', aria);

    const thumb = document.createElement('div');
    thumb.className = 'level-thumb';
    const img = document.createElement('img');
    img.src = thumbUrls.get(lvl.id) ?? '';
    img.alt = '';
    img.draggable = false;
    img.loading = 'lazy';
    thumb.append(img);

    const body = document.createElement('div');
    body.className = 'level-body';
    const name = document.createElement('div');
    name.className = 'level-name';
    name.textContent = lvl.name;

    const meta = document.createElement('div');
    meta.className = 'level-meta';
    const stars = document.createElement('span');
    stars.className = 'level-stars';
    stars.setAttribute('aria-hidden', 'true');
    const earned = prog?.stars ?? 0;
    for (let s = 0; s < 3; s++) {
      const star = document.createElement('span');
      if (s < earned) star.className = 'on';
      star.textContent = '★';
      stars.append(star);
    }
    const right = document.createElement('span');
    right.className = 'level-right';
    const time = document.createElement('span');
    time.textContent = prog ? formatTime(prog.bestTime) : '';
    time.hidden = !prog;
    const badge = document.createElement('span');
    badge.className = `level-badge${isCurrent && unlocked ? ' playing' : ''}`;
    badge.textContent = !unlocked ? 'Locked' : isCurrent ? 'Playing' : `No. ${i + 1}`;
    right.append(time, badge);
    meta.append(stars, right);

    const note = document.createElement('div');
    note.className = 'level-note';
    note.textContent = !unlocked ? `Clean ${LEVELS[i - 1]?.name ?? 'the previous job'} to unlock` : lvl.tagline;
    body.append(name, meta, note);

    card.append(thumb, body);
    card.addEventListener('click', () => {
      if (i === levelIndex) {
        closeModals();
      } else {
        void selectLevel(i);
      }
    });
    levelGrid.append(card);
  });
}

function renderUpgradeList(): void {
  upgradeCoins.textContent = String(save.coins);
  upgradeList.textContent = '';
  const icons: Record<string, string> = { nozzle: '💦', tank: '🛢️', pump: '⚡' };

  for (const def of UPGRADE_DEFS) {
    const tier = save.upgrades[def.id];
    const maxed = tier >= def.costs.length;
    const cost = maxed ? null : def.costs[tier];

    const card = document.createElement('div');
    card.className = 'upgrade-card';

    const icon = document.createElement('div');
    icon.className = 'upgrade-icon';
    icon.textContent = icons[def.id] ?? '🔧';
    icon.setAttribute('aria-hidden', 'true');

    const info = document.createElement('div');
    info.className = 'upgrade-info';
    const name = document.createElement('p');
    name.className = 'upgrade-name';
    name.textContent = `${def.name} · Lv ${tier + 1} / ${def.costs.length + 1}`;
    const blurb = document.createElement('p');
    blurb.className = 'upgrade-blurb';
    blurb.textContent = def.blurb;

    const effect = document.createElement('div');
    effect.className = 'upgrade-effect';
    const pips = document.createElement('span');
    pips.className = 'pips';
    pips.setAttribute('aria-hidden', 'true');
    for (let i = 0; i <= def.costs.length; i++) {
      const pip = document.createElement('span');
      pip.className = `pip${i <= tier ? ' on' : ''}`;
      pips.append(pip);
    }
    const now = document.createElement('span');
    now.textContent = def.current(tier);
    effect.append(pips, now);
    if (!maxed) {
      const next = document.createElement('span');
      next.className = 'upgrade-next';
      next.textContent = `→ ${def.next(tier)}`;
      effect.append(next);
    }
    info.append(name, blurb, effect);

    const side = document.createElement('div');
    side.className = 'upgrade-side';
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'upgrade-buy';
    if (maxed || cost === null) {
      btn.disabled = true;
      btn.textContent = 'Maxed';
    } else {
      btn.textContent = `Upgrade to Lv ${tier + 2} · ${cost}`;
      btn.disabled = save.coins < cost;
      btn.addEventListener('click', () => buyUpgrade(def));
    }
    side.append(btn);
    if (!maxed && cost !== null && save.coins < cost) {
      const need = document.createElement('span');
      need.className = 'upgrade-need';
      need.textContent = `Need ${cost - save.coins} more`;
      side.append(need);
    }
    card.append(icon, info, side);
    upgradeList.append(card);
  }
}

function buyUpgrade(def: UpgradeDef): void {
  const tier = save.upgrades[def.id];
  if (tier >= def.costs.length) return;
  const cost = def.costs[tier];
  if (save.coins < cost) return;

  save.coins -= cost;
  save.upgrades[def.id] = tier + 1;
  persistSave(save);

  audio.ensure();
  audio.purchase();
  updateCoins();
  game?.setUpgrades(save.upgrades, true);
  renderUpgradeList();
}

function anyModalOpen(): boolean {
  return !levelsModal.hidden || !upgradesModal.hidden;
}

function hideModals(): void {
  levelsModal.hidden = true;
  upgradesModal.hidden = true;
  document.body.classList.remove('modal-open');
}

function closeModals(): void {
  if (!anyModalOpen()) return;
  hideModals();
  game?.setPaused(false);
}

function openLevels(): void {
  if (!game) return;
  hideModals();
  renderLevelGrid();
  levelsModal.hidden = false;
  document.body.classList.add('modal-open');
  game.setPaused(true);
}

function openUpgrades(): void {
  if (!game) return;
  hideModals();
  renderUpgradeList();
  upgradesModal.hidden = false;
  document.body.classList.add('modal-open');
  game.setPaused(true);
}

levelsBtn.addEventListener('click', openLevels);
upgradesBtn.addEventListener('click', openUpgrades);
document.querySelectorAll<HTMLButtonElement>('[data-close]').forEach((btn) => {
  btn.addEventListener('click', closeModals);
});
[levelsModal, upgradesModal].forEach((modal) => {
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModals();
  });
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && anyModalOpen()) closeModals();
});

async function loadLevel(index: number): Promise<void> {
  const level = LEVELS[index];
  if (!level || !isUnlocked(index)) return;
  levelIndex = index;
  currentLevel = level;
  save.currentLevelId = level.id;
  persistSave(save);

  let art = artCache.get(level.id);
  if (!art) {
    art = await rasterizeSvg(level.svg, ART_W * 2, ART_H * 2);
    artCache.set(level.id, art);
  }
  if (!game) throw new Error('Game is not ready');
  const grime = new GrimeLayer(art, level.grime, level.peeks);
  game.loadLevel(level, art, grime);

  hintText.textContent = level.hint;
  hint.classList.remove('hidden');
  levelNumEl.textContent = String(index + 1);
  levelNameEl.textContent = level.name;
  canvas.setAttribute('aria-label', `${level.name}, covered in grime. Drag across it to blast the grime away.`);

  window.clearTimeout(hideWinTimer);
  winOverlay.hidden = true;
  updateCoins();
  renderFootnote();
}

async function selectLevel(index: number): Promise<void> {
  if (!isUnlocked(index)) return;
  hideModals();
  game?.setPaused(true);
  try {
    await loadLevel(index);
  } finally {
    game?.setPaused(false);
  }
}

againBtn.addEventListener('click', () => {
  window.clearTimeout(hideWinTimer);
  winOverlay.hidden = true;
  game?.reset();
});

nextBtn.addEventListener('click', () => {
  const next = levelIndex + 1;
  if (next < LEVELS.length) void selectLevel(next);
});

async function makeThumbs(): Promise<void> {
  await Promise.all(
    LEVELS.map(async (level) => {
      const thumb = await rasterizeSvg(level.svg, 320, 224);
      thumbUrls.set(level.id, thumb.toDataURL('image/png'));
    }),
  );
}

async function boot(): Promise<void> {
  await makeThumbs();
  game = new Game(canvas, audio, {
    onHud,
    onWin: showWin,
    onFirstScrub,
  });
  game.setUpgrades(save.upgrades, false);
  if (levelIndex > 0 && !isUnlocked(levelIndex)) levelIndex = 0;
  await loadLevel(levelIndex);
  game.start();
}

boot().catch((error: unknown) => {
  console.error(error);
  footnote.textContent = 'The game failed to load. Reload the page to try again.';
});
