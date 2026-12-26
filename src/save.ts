export interface LevelProgress {
  stars: number;
  bestTime: number;
}

export interface UpgradeState {
  nozzle: number;
  tank: number;
  pump: number;
}

export interface SaveData {
  version: 1;
  coins: number;
  currentLevelId: string;
  levels: Record<string, LevelProgress>;
  upgrades: UpgradeState;
}

const KEY = 'pw:save';

export const DEFAULT_UPGRADES: UpgradeState = { nozzle: 0, tank: 0, pump: 0 };

function clampTier(value: unknown): number {
  const n = Math.floor(Number(value));
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.min(3, n));
}

function defaultSave(): SaveData {
  return {
    version: 1,
    coins: 0,
    currentLevelId: 'van',
    levels: {},
    upgrades: { ...DEFAULT_UPGRADES },
  };
}

export function loadSave(): SaveData {
  const save = defaultSave();
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SaveData>;
      if (parsed && typeof parsed === 'object') {
        save.coins = Number.isFinite(Number(parsed.coins)) ? Math.max(0, Math.floor(Number(parsed.coins))) : 0;
        save.currentLevelId = typeof parsed.currentLevelId === 'string' ? parsed.currentLevelId : 'van';
        save.upgrades = {
          nozzle: clampTier(parsed.upgrades?.nozzle),
          tank: clampTier(parsed.upgrades?.tank),
          pump: clampTier(parsed.upgrades?.pump),
        };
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
        return save;
      }
    }

    // Migrate the single-level M0 best score into the new save format.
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
