import { UPGRADE_IDS, UPGRADE_TIERS, emptyUpgrades, type UpgradeState } from './upgrades';

export interface LevelProgress {
  stars: number;
  bestTime: number;
}

export interface EndlessState {
  unlocked: boolean;
  /** Next contract number to wash. */
  next: number;
  /** Highest contract number cleared. */
  best: number;
}

export interface SaveData {
  version: 2;
  coins: number;
  /** Story level id, or 'contract' when the last job was an endless contract. */
  currentLevelId: string;
  levels: Record<string, LevelProgress>;
  upgrades: UpgradeState;
  endless: EndlessState;
}

const KEY = 'pw:save';

function clampUpgrade(value: unknown): number {
  const n = Math.floor(Number(value));
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.min(UPGRADE_TIERS, n));
}

function defaultSave(): SaveData {
  return {
    version: 2,
    coins: 0,
    currentLevelId: 'van',
    levels: {},
    upgrades: emptyUpgrades(),
    endless: { unlocked: false, next: 1, best: 0 },
  };
}

export function loadSave(): SaveData {
  const save = defaultSave();
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as {
        coins?: unknown;
        currentLevelId?: unknown;
        levels?: unknown;
        upgrades?: Record<string, unknown>;
        endless?: Partial<EndlessState>;
      };
      if (parsed && typeof parsed === 'object') {
        save.coins = Number.isFinite(Number(parsed.coins)) ? Math.max(0, Math.floor(Number(parsed.coins))) : 0;
        save.currentLevelId = typeof parsed.currentLevelId === 'string' ? parsed.currentLevelId : 'van';

        const upgrades = parsed.upgrades && typeof parsed.upgrades === 'object' ? parsed.upgrades : {};
        for (const id of UPGRADE_IDS) {
          let value: unknown = upgrades[id];
          // v1 saves called the flow regulator "pump".
          if (value === undefined && id === 'flow') value = upgrades['pump'];
          save.upgrades[id] = clampUpgrade(value);
        }

        const levels = parsed.levels as Record<string, { stars?: unknown; bestTime?: unknown }> | undefined;
        if (levels && typeof levels === 'object') {
          for (const [id, p] of Object.entries(levels)) {
            if (!p || typeof p !== 'object') continue;
            const stars = Math.floor(Number(p.stars) || 0);
            const bestTime = Number(p.bestTime);
            if (stars > 0 && Number.isFinite(bestTime) && bestTime >= 0) {
              save.levels[id] = { stars: Math.min(3, stars), bestTime };
            }
          }
        }

        const endless = parsed.endless;
        if (endless && typeof endless === 'object') {
          save.endless.unlocked = Boolean(endless.unlocked);
          const next = Math.floor(Number(endless.next));
          const best = Math.floor(Number(endless.best));
          save.endless.next = Number.isFinite(next) ? Math.max(1, next) : 1;
          save.endless.best = Number.isFinite(best) ? Math.max(0, best) : 0;
        }
        if ((save.levels['lighthouse']?.stars ?? 0) > 0) save.endless.unlocked = true;
        save.endless.next = Math.max(save.endless.next, save.endless.best + 1);
        return save;
      }
    }

    // Migrate the single-level M0 best score into the save.
    const legacyRaw = localStorage.getItem('pw:best');
    if (legacyRaw) {
      const legacy = JSON.parse(legacyRaw) as { stars?: unknown; time?: unknown };
      const stars = Math.max(1, Math.min(3, Math.floor(Number(legacy.stars) || 0)));
      const bestTime = Number(legacy.time);
      if (Number.isFinite(bestTime) && bestTime >= 0) {
        save.levels.van = { stars, bestTime };
      }
    }
  } catch {
    // localStorage unavailable or corrupt save: keep defaults
  }
  return save;
}

export function persistSave(save: SaveData): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(save));
  } catch {
    // storage unavailable: progress lasts for the session
  }
}
