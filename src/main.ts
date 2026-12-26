import './style.css';
import { ART_H, ART_W, rasterizeSvg } from './art';
import { AudioEngine } from './audio';
import { Game, type HudState, type WinStats } from './game';
import { GrimeLayer } from './grime';
import { contractJob, storyJob, STORY_COUNT, type Job } from './jobs';
import { LEVELS, type LevelDef } from './levels';
import { loadSave, persistSave } from './save';
import {
  computeEffects,
  UPGRADE_DEFS,
  UPGRADE_LEVELS,
  UPGRADE_TIERS,
  type UpgradeDef,
  type UpgradeId,
} from './upgrades';

function $<T extends HTMLElement>(id: string): T {
  const node = document.getElementById(id);
  if (!node) throw new Error(`Missing element #${id}`);
  return node as T;
}

function el<K extends keyof HTMLElementTagNameMap>(tag: K, className?: string, text?: string): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function starsMarkup(stars: number): string {
  let out = '';
  for (let i = 0; i < 3; i++) out += `<span${i < stars ? ' class="on"' : ''}>★</span>`;
  return out;
}

function formatTime(seconds: number): string {
  const s = Math.max(0, Math.round(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function formatCoins(n: number): string {
  return Math.round(n).toLocaleString('en-US');
}

const ICON_SOUND =
  '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5h3L11.5 6v12L7 14.5H4z" fill="currentColor" fill-opacity=".15"/><path d="M15 9a4.5 4.5 0 0 1 0 6"/><path d="M17.8 6.4a8 8 0 0 1 0 11.2"/></svg>';
const ICON_MUTE =
  '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5h3L11.5 6v12L7 14.5H4z" fill="currentColor" fill-opacity=".15"/><path d="M15.5 9.5l5 5M20.5 9.5l-5 5"/></svg>';
const ICON_INFINITY =
  '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><path d="M8.5 9.2c-2 0-3.5 1.3-3.5 2.9s1.5 2.9 3.5 2.9c2.6 0 4.4-5.8 7-5.8 2 0 3.5 1.3 3.5 2.9s-1.5 2.9-3.5 2.9c-2.6 0-4.4-5.8-7-5.8Z"/></svg>';
const ICON_LOCK =
  '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="10" width="14" height="10" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>';

const UPGRADE_ICONS: Record<UpgradeId, string> = {
  nozzle:
    '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 9h6l3 3-3 3H3z"/><path d="M12 12h2"/><path d="M18 8v.01M21 12v.01M18 16v.01"/></svg>',
  pressure:
    '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 17a8 8 0 1 1 14 0"/><path d="M12 14l3.5-4"/><circle cx="12" cy="14" r="1.2" fill="currentColor"/></svg>',
  tank: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="4" width="14" height="17" rx="4"/><path d="M8 9h8M8 13h5"/></svg>',
  flow: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3s5 5.4 5 8.7A5 5 0 0 1 7 11.7C7 8.4 12 3 12 3Z"/><path d="M9.5 12.5a2.5 2.5 0 0 0 2.2 2.4"/></svg>',
  recycler:
    '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12a8 8 0 0 1 13.7-5.6"/><path d="M18 3v4h-4"/><path d="M20 12a8 8 0 0 1-13.7 5.6"/><path d="M6 21v-4h4"/></svg>',
  detergent:
    '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="14" r="4"/><circle cx="16" cy="9" r="2.5"/><circle cx="17" cy="16" r="1.5"/></svg>',
  charm:
    '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8"/><path d="M12 8l1.2 2.6 2.8.3-2.1 1.9.6 2.8L12 14.2 9.5 15.6l.6-2.8-2.1-1.9 2.8-.3z"/></svg>',
};

// ---------- DOM refs ----------
const canvas = $<HTMLCanvasElement>('game');
const jobPrefix = $('job-prefix');
const jobName = $('job-name');
const coinVal = $('coin-val');
const upgradeCoins = $('upgrade-coins');
const levelsBtn = $<HTMLButtonElement>('levels-btn');
const upgradesBtn = $<HTMLButtonElement>('upgrades-btn');
const soundBtn = $<HTMLButtonElement>('sound-btn');
const cleanVal = $('clean-val');
const cleanFill = $('clean-fill');
const waterStat = $('water-stat');
const waterVal = $('water-val');
const waterFill = $('water-fill');
const timeVal = $('time-val');
const hint = $('hint');
const hintText = $('hint-text');
const win = $('win');
const winTitle = $('win-title');
const starsEl = $('stars');
const starEls = Array.from(starsEl.querySelectorAll('span'));
const winStats = $('win-stats');
const winReward = $('win-reward');
const againBtn = $<HTMLButtonElement>('again-btn');
const nextBtn = $<HTMLButtonElement>('next-btn');
const footnote = $('footnote');
const levelsModal = $('levels-modal');
const levelGrid = $('level-grid');
const endlessCard = $('endless-card');
const upgradesModal = $('upgrades-modal');
const upgradeList = $('upgrade-list');
const toastEl = $('toast');

// ---------- State ----------
const save = loadSave();
const audio = new AudioEngine();
const artCache = new Map<string, HTMLCanvasElement>();
const thumbCache = new Map<string, string>();
let game: Game | null = null;
let currentJob: Job = storyJob(0);
let nextJob: Job | null = null;
let activeModal: HTMLElement | null = null;
let hideWinTimer = 0;
let toastTimer = 0;
let muted = false;

try {
  muted = localStorage.getItem('pw:muted') === '1';
} catch {
  muted = false;
}
audio.setMuted(muted);

// ---------- Small UI helpers ----------

function showToast(message: string): void {
  toastEl.textContent = message;
  toastEl.classList.add('show');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toastEl.classList.remove('show'), 2200);
}

function updateCoins(): void {
  const formatted = formatCoins(save.coins);
  coinVal.textContent = formatted;
  upgradeCoins.textContent = formatted;
}

function renderSoundButton(): void {
  soundBtn.innerHTML = muted ? ICON_MUTE : ICON_SOUND;
  const label = muted ? 'Unmute sound' : 'Mute sound';
  soundBtn.setAttribute('aria-label', label);
  soundBtn.setAttribute('aria-pressed', String(muted));
  soundBtn.title = label;
}

function isStoryUnlocked(index: number): boolean {
  if (index <= 0) return true;
  const prev = LEVELS[index - 1];
  if (!prev) return false;
  return (save.levels[prev.id]?.stars ?? 0) > 0;
}

function renderFootnote(): void {
  footnote.textContent = 'Scrub off every last bit of grime. Faster cleaning = more stars.';
  let extra: string | null = null;
  if (currentJob.kind === 'story') {
    const prog = save.levels[currentJob.object.id];
    if (prog) extra = `Best on ${currentJob.object.name}: ${'★'.repeat(prog.stars)}${'☆'.repeat(3 - prog.stars)} ${formatTime(prog.bestTime)}`;
  } else if (save.endless.best > 0) {
    extra = `Best contract: #${save.endless.best}`;
  }
  if (extra) {
    const strong = el('strong', undefined, extra);
    footnote.append(' ', strong);
  }
}

function initialJob(): Job {
  if (save.currentLevelId === 'contract' && save.endless.unlocked) return contractJob(save.endless.next);
  const found = LEVELS.findIndex((l) => l.id === save.currentLevelId);
  let index = found >= 0 ? found : 0;
  if (!isStoryUnlocked(index)) index = 0;
  return storyJob(index);
}

async function getArt(level: LevelDef): Promise<HTMLCanvasElement> {
  let art = artCache.get(level.id);
  if (!art) {
    art = await rasterizeSvg(level.svg, ART_W * 2, ART_H * 2);
    artCache.set(level.id, art);
  }
  return art;
}

async function makeThumbs(): Promise<void> {
  await Promise.all(
    LEVELS.map(async (level) => {
      if (thumbCache.has(level.id)) return;
      try {
        const c = await rasterizeSvg(level.svg, 320, 224);
        thumbCache.set(level.id, c.toDataURL('image/png'));
      } catch (err) {
        console.error(`Thumbnail failed for ${level.id}`, err);
      }
    }),
  );
}

// ---------- Modals ----------

function openModal(modal: HTMLElement): void {
  levelsModal.hidden = true;
  upgradesModal.hidden = true;
  activeModal = modal;
  modal.hidden = false;
  document.body.classList.add('modal-open');
  game?.setPaused(true);
}

function closeModals(resume = true): void {
  levelsModal.hidden = true;
  upgradesModal.hidden = true;
  activeModal = null;
  document.body.classList.remove('modal-open');
  if (resume) game?.setPaused(false);
}

// ---------- Job loading ----------

async function loadJob(job: Job): Promise<void> {
  const art = await getArt(job.object);
  currentJob = job;
  if (game) {
    const grime = new GrimeLayer(art, job.grime, job.object.peeks, job.crust);
    game.loadLevel(job, art, grime);
  }
  save.currentLevelId = job.kind === 'story' ? job.object.id : 'contract';
  persistSave(save);
  jobPrefix.textContent = job.chipLabel;
  jobName.textContent = job.chipName;
  hintText.textContent = job.hint;
  hint.classList.remove('hidden');
  canvas.setAttribute('aria-label', `${job.object.name}, covered in grime. Drag across it to blast the grime away.`);
  window.clearTimeout(hideWinTimer);
  win.hidden = true;
  nextJob = null;
  updateCoins();
  renderFootnote();
}

async function startJob(job: Job): Promise<void> {
  closeModals(false);
  game?.setPaused(true);
  try {
    await loadJob(job);
  } catch (err) {
    console.error(err);
    showToast('Could not load that job');
  } finally {
    game?.setPaused(false);
  }
}

// ---------- Levels modal ----------

function renderEndlessCard(): void {
  endlessCard.textContent = '';
  const unlocked = save.endless.unlocked;
  const nextNo = Math.max(1, save.endless.next);
  const preview = contractJob(nextNo);
  const active = currentJob.kind === 'contract';
  endlessCard.className = `endless-card${unlocked ? (active ? ' active' : '') : ' locked'}`;

  const icon = el('div', 'endless-icon');
  icon.innerHTML = unlocked ? ICON_INFINITY : ICON_LOCK;

  const info = el('div', 'endless-info');
  info.append(el('p', 'endless-kicker', 'Endless contracts'));
  const title = el('h3', undefined, unlocked ? 'Wash forever' : 'Unlocks after the lighthouse');
  const desc = el('p', 'endless-desc');
  if (unlocked) {
    desc.append(`Contract #${nextNo} next · Best #${save.endless.best} · `);
    desc.append(el('strong', undefined, `Tier ${preview.tier} · Crust ${Math.round(preview.crust * 100)}%`));
  } else {
    desc.textContent = 'Every contract is tougher, pays more, and the difficulty never stops climbing.';
  }
  info.append(title, desc);

  const action = el('div', 'endless-action');
  const btn = el('button', 'btn-primary');
  btn.type = 'button';
  if (!unlocked) {
    btn.disabled = true;
    btn.textContent = 'Locked';
  } else {
    const isCurrent = active && currentJob.contractNo === nextNo;
    btn.textContent = `Play contract #${nextNo}`;
    btn.addEventListener('click', () => {
      if (isCurrent) closeModals();
      else void startJob(preview);
    });
  }
  action.append(btn);
  endlessCard.append(icon, info, action);
}

function renderLevels(): void {
  renderEndlessCard();
  levelGrid.textContent = '';
  LEVELS.forEach((level, index) => {
    const unlocked = isStoryUnlocked(index);
    const prog = save.levels[level.id];
    const isCurrent = currentJob.kind === 'story' && currentJob.levelIndex === index;

    const card = el('button', 'level-card') as HTMLButtonElement;
    card.type = 'button';
    if (!unlocked) card.classList.add('locked');
    if (isCurrent) card.classList.add('current');
    card.disabled = !unlocked;
    card.setAttribute('aria-label', `${level.name}${unlocked ? '' : ' (locked)'}`);

    const thumb = el('div', 'level-thumb');
    const img = el('img') as HTMLImageElement;
    img.alt = '';
    img.loading = 'lazy';
    img.src = thumbCache.get(level.id) ?? '';
    thumb.append(img);

    const body = el('div', 'level-body');
    body.append(el('p', 'level-name', level.name));

    const meta = el('div', 'level-meta');
    const stars = el('span', 'level-stars');
    stars.innerHTML = starsMarkup(prog?.stars ?? 0);
    const right = el('span', 'level-right');
    if (prog) right.append(el('span', undefined, formatTime(prog.bestTime)));
    if (isCurrent) right.append(el('span', 'level-badge playing', 'Playing'));
    else if (prog) right.append(el('span', 'level-badge', 'Done'));
    else if (!unlocked) right.append(el('span', 'level-badge', 'Locked'));
    meta.append(stars, right);
    body.append(meta);

    const note = el('p', 'level-note');
    if (unlocked) {
      note.textContent = level.tagline;
    } else {
      const prev = LEVELS[index - 1];
      note.textContent = prev ? `Clean ${prev.name} first` : 'Locked';
    }
    body.append(note);

    card.append(thumb, body);
    card.addEventListener('click', () => {
      if (!isStoryUnlocked(index)) return;
      if (currentJob.kind === 'story' && currentJob.levelIndex === index) {
        closeModals();
        return;
      }
      void startJob(storyJob(index));
    });
    levelGrid.append(card);
  });
}

// ---------- Upgrades modal ----------

function buyUpgrade(def: UpgradeDef): void {
  const tier = save.upgrades[def.id];
  const cost = def.costs[tier];
  if (cost === undefined || save.coins < cost) return;
  save.coins -= cost;
  save.upgrades[def.id] = tier + 1;
  persistSave(save);
  game?.setUpgrades(save.upgrades, def.id === 'tank');
  updateCoins();
  renderUpgrades();
  audio.ensure();
  audio.purchase();
  showToast(`${def.name} reached Lv ${tier + 2}`);
}

function renderUpgrades(): void {
  upgradeCoins.textContent = formatCoins(save.coins);
  upgradeList.textContent = '';
  let lastGroup = '';

  for (const def of UPGRADE_DEFS) {
    if (def.group !== lastGroup) {
      lastGroup = def.group;
      upgradeList.append(el('p', 'upgrade-group', def.group));
    }

    const tier = save.upgrades[def.id];
    const maxed = tier >= UPGRADE_LEVELS - 1;
    const cost = def.costs[tier];

    const card = el('div', 'upgrade-card');

    const icon = el('div', 'upgrade-icon');
    icon.innerHTML = UPGRADE_ICONS[def.id];

    const info = el('div', 'upgrade-info');
    const nameRow = el('div', 'upgrade-name-row');
    nameRow.append(el('p', 'upgrade-name', def.name), el('span', 'upgrade-level', `Lv ${tier + 1} / ${UPGRADE_LEVELS}`));
    const blurb = el('p', 'upgrade-blurb', def.blurb);

    const effect = el('div', 'upgrade-effect');
    const pips = el('span', 'pips');
    for (let i = 0; i < UPGRADE_TIERS; i++) {
      pips.append(el('span', i < tier ? 'pip on' : 'pip'));
    }
    effect.append(pips, el('span', 'upgrade-now', def.value(tier)));
    if (!maxed) effect.append(el('span', 'upgrade-next', `→ ${def.value(tier + 1)}`));
    info.append(nameRow, blurb, effect);

    const side = el('div', 'upgrade-side');
    const buy = el('button', 'upgrade-buy') as HTMLButtonElement;
    buy.type = 'button';
    if (maxed) {
      buy.disabled = true;
      buy.textContent = 'Maxed';
    } else {
      buy.textContent = `Upgrade to Lv ${tier + 2} · ${formatCoins(cost)}`;
      buy.disabled = save.coins < cost;
      buy.addEventListener('click', () => buyUpgrade(def));
      if (save.coins < cost) {
        side.append(buy, el('span', 'upgrade-need', `Need ${formatCoins(cost - save.coins)} more`));
        card.append(icon, info, side);
        upgradeList.append(card);
        continue;
      }
    }
    side.append(buy);
    card.append(icon, info, side);
    upgradeList.append(card);
  }
}

// ---------- Game callbacks ----------

function handleHud(state: HudState): void {
  const cleanPct = Math.round(state.progress * 100);
  cleanVal.textContent = `${cleanPct}%`;
  cleanFill.style.width = `${state.progress * 100}%`;
  cleanFill.parentElement?.setAttribute('aria-valuenow', String(cleanPct));

  const waterPct = Math.round(state.water);
  waterVal.textContent = `${waterPct}%`;
  waterFill.style.width = `${state.water}%`;
  waterFill.parentElement?.setAttribute('aria-valuenow', String(waterPct));
  waterStat.classList.toggle('low', state.water < 25 && !state.refilling);
  waterStat.classList.toggle('refilling', state.refilling);

  timeVal.textContent = formatTime(state.elapsed);
}

function handleWin(stats: WinStats): void {
  const job = currentJob;
  const fx = computeEffects(save.upgrades);
  let base: number;
  let firstClear: boolean;
  let next: { job: Job; label: string } | null = null;

  if (job.kind === 'story') {
    const id = job.object.id;
    const prev = save.levels[id];
    firstClear = !prev;
    base = job.reward + stats.stars * 10 + (firstClear ? 30 : 0);
    const better = !prev || stats.stars > prev.stars || (stats.stars === prev.stars && stats.time < prev.bestTime);
    if (better) save.levels[id] = { stars: stats.stars, bestTime: Math.round(stats.time * 100) / 100 };

    if (job.levelIndex === STORY_COUNT - 1 && !save.endless.unlocked) {
      save.endless.unlocked = true;
      save.endless.next = Math.max(1, save.endless.next);
      window.setTimeout(() => showToast('Endless contracts unlocked'), 900);
    }

    const nextIndex = job.levelIndex + 1;
    if (nextIndex < STORY_COUNT && isStoryUnlocked(nextIndex)) {
      const candidate = storyJob(nextIndex);
      next = { job: candidate, label: `Next: ${candidate.object.name}` };
    } else if (nextIndex >= STORY_COUNT && save.endless.unlocked) {
      const candidate = contractJob(save.endless.next);
      next = { job: candidate, label: `Endless: Contract #${candidate.contractNo}` };
    }
  } else {
    const n = job.contractNo ?? 1;
    firstClear = n >= save.endless.next;
    base = job.reward + stats.stars * 10 + (firstClear ? 30 : 0);
    save.endless.best = Math.max(save.endless.best, n);
    save.endless.next = Math.max(save.endless.next, n + 1);
    save.endless.unlocked = true;
    const nextNo = Math.max(save.endless.next, n + 1);
    const candidate = contractJob(nextNo);
    next = { job: candidate, label: `Next: Contract #${nextNo}` };
  }

  const coinsEarned = Math.round(base * fx.coinMult);
  save.coins += coinsEarned;
  save.currentLevelId = job.kind === 'story' ? job.object.id : 'contract';
  persistSave(save);
  updateCoins();
  renderFootnote();

  // Win panel
  winTitle.textContent = job.winTitle;
  for (const s of starEls) {
    s.classList.remove('on');
    s.style.animationDelay = '';
  }
  starsEl.setAttribute('aria-label', `${stats.stars} of 3 stars`);
  winStats.innerHTML = `Time <strong>${formatTime(stats.time)}</strong> · Water used ${Math.round(stats.waterUsed)}%`;
  winReward.textContent = `+${formatCoins(coinsEarned)} coins`;

  if (next) {
    nextJob = next.job;
    nextBtn.hidden = false;
    nextBtn.textContent = next.label;
  } else {
    nextJob = null;
    nextBtn.hidden = true;
    nextBtn.textContent = 'Next';
  }

  window.clearTimeout(hideWinTimer);
  hideWinTimer = window.setTimeout(() => {
    win.hidden = false;
    // Pop the stars once the panel is actually visible, so they never animate unseen.
    for (const s of starEls) {
      s.classList.remove('on');
      s.style.animationDelay = '';
    }
    void starsEl.offsetWidth;
    starEls.forEach((s, i) => {
      if (i < stats.stars) {
        s.classList.add('on');
        s.style.animationDelay = `${0.04 + i * 0.11}s`;
      }
    });
    const rect = win.getBoundingClientRect();
    const overflow = rect.bottom - window.innerHeight + 12;
    if (overflow > 0) window.scrollBy({ top: overflow, behavior: 'smooth' });
  }, 550);
}

// ---------- Events ----------

levelsBtn.addEventListener('click', () => {
  if (activeModal === levelsModal) {
    closeModals();
    return;
  }
  renderLevels();
  openModal(levelsModal);
});

upgradesBtn.addEventListener('click', () => {
  if (activeModal === upgradesModal) {
    closeModals();
    return;
  }
  renderUpgrades();
  openModal(upgradesModal);
});

soundBtn.addEventListener('click', () => {
  muted = !muted;
  audio.setMuted(muted);
  try {
    localStorage.setItem('pw:muted', muted ? '1' : '0');
  } catch {
    // ignore storage failures
  }
  renderSoundButton();
});

for (const btn of Array.from(document.querySelectorAll<HTMLElement>('[data-close]'))) {
  btn.addEventListener('click', () => closeModals());
}
for (const modal of [levelsModal, upgradesModal]) {
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModals();
  });
}
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && activeModal) closeModals();
});

againBtn.addEventListener('click', () => {
  window.clearTimeout(hideWinTimer);
  win.hidden = true;
  nextJob = null;
  game?.setPaused(false);
  game?.reset();
  hintText.textContent = currentJob.hint;
  hint.classList.remove('hidden');
});

nextBtn.addEventListener('click', () => {
  if (!nextJob) return;
  void startJob(nextJob);
});

// ---------- Boot ----------

async function boot(): Promise<void> {
  renderSoundButton();
  updateCoins();
  currentJob = initialJob();
  try {
    await makeThumbs();
  } catch (err) {
    console.error(err);
  }
  game = new Game(canvas, audio, {
    onHud: handleHud,
    onWin: handleWin,
    onFirstScrub: () => hint.classList.add('hidden'),
  });
  game.setUpgrades(save.upgrades, false);
  await loadJob(currentJob);
  game.start();
}

void boot().catch((err) => {
  console.error(err);
  showToast('Could not start the game');
});
