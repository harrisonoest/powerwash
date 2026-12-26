export const UPGRADE_IDS = ['nozzle', 'pressure', 'tank', 'flow', 'recycler', 'detergent', 'charm'] as const;

export type UpgradeId = (typeof UPGRADE_IDS)[number];

export type UpgradeState = Record<UpgradeId, number>;

/** Purchasable tiers per upgrade track (Lv 1 is the base, so 11 levels total). */
export const UPGRADE_TIERS = 10;
export const UPGRADE_LEVELS = UPGRADE_TIERS + 1;

export function emptyUpgrades(): UpgradeState {
  return { nozzle: 0, pressure: 0, tank: 0, flow: 0, recycler: 0, detergent: 0, charm: 0 };
}

export function clampTier(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(UPGRADE_TIERS, Math.floor(value)));
}

export interface UpgradeEffects {
  /** Brush radius in logical art pixels. */
  brushRadius: number;
  /** Fraction of crust stripped per full pass, before job resistance. */
  crustPower: number;
  /** Water capacity in water units, before job water scale. */
  tankCapacity: number;
  /** Water units drained per second of spraying. */
  drainPerSec: number;
  /** Fraction of the tank refilled per second while refilling. */
  refillPerSec: number;
  /** Fraction of crust pre-softened at the start of a job. */
  crustSoak: number;
  /** Coin multiplier from the Lucky Charm. */
  coinMult: number;
}

function recyclerRate(tier: number): number {
  return 0.62 * (1 + 0.14 * tier);
}

export function computeEffects(state: UpgradeState): UpgradeEffects {
  const nozzle = clampTier(state.nozzle);
  const pressure = clampTier(state.pressure);
  const tank = clampTier(state.tank);
  const flow = clampTier(state.flow);
  const recycler = clampTier(state.recycler);
  const detergent = clampTier(state.detergent);
  const charm = clampTier(state.charm);

  return {
    brushRadius: 56 + nozzle * 3,
    crustPower: 0.4 + pressure * 0.05,
    tankCapacity: 100 + tank * 30,
    drainPerSec: 5.5 - flow * 0.3,
    refillPerSec: recyclerRate(recycler),
    crustSoak: detergent * 0.04,
    coinMult: 1 + charm * 0.06,
  };
}

export interface UpgradeDef {
  id: UpgradeId;
  name: string;
  group: 'Spray' | 'Water' | 'Extras';
  blurb: string;
  /** Cost of each purchasable tier, cheapest first. */
  costs: number[];
  /** Human-readable value at a given tier (0 = base level). */
  value(tier: number): string;
}

function buildCosts(base: number, growth: number): number[] {
  const costs: number[] = [];
  let cost = base;
  for (let i = 0; i < UPGRADE_TIERS; i++) {
    costs.push(Math.round(cost / 5) * 5);
    cost *= growth;
  }
  return costs;
}

export const UPGRADE_DEFS: UpgradeDef[] = [
  {
    id: 'nozzle',
    name: 'Wide Nozzle',
    group: 'Spray',
    blurb: 'A broader fan of water clears more ground with every stroke.',
    costs: buildCosts(40, 1.55),
    value: (tier) => `Spray width +${Math.round(((56 + tier * 3) / 56 - 1) * 100)}%`,
  },
  {
    id: 'pressure',
    name: 'Piston Pump',
    group: 'Spray',
    blurb: 'More pressure strips stubborn crust in fewer passes.',
    costs: buildCosts(50, 1.58),
    value: (tier) => `Crust strip ${Math.round((0.4 + tier * 0.05) * 100)}%/pass`,
  },
  {
    id: 'tank',
    name: 'Oversize Tank',
    group: 'Water',
    blurb: 'Carry more water before the tank runs dry.',
    costs: buildCosts(40, 1.5),
    value: (tier) => `Tank capacity ${100 + tier * 30}`,
  },
  {
    id: 'flow',
    name: 'Flow Regulator',
    group: 'Water',
    blurb: 'Sips less water per second of spraying.',
    costs: buildCosts(45, 1.55),
    value: (tier) => `Water use ${(5.5 - tier * 0.3).toFixed(1)}/s`,
  },
  {
    id: 'recycler',
    name: 'Water Recycler',
    group: 'Water',
    blurb: 'Refills the tank faster when it runs empty.',
    costs: buildCosts(40, 1.5),
    value: (tier) => `Refill ${(1 / recyclerRate(tier)).toFixed(1)}s`,
  },
  {
    id: 'detergent',
    name: 'Foam Detergent',
    group: 'Extras',
    blurb: 'Pre-soaks hard crust so there is less of it to scrub.',
    costs: buildCosts(60, 1.6),
    value: (tier) => `Crust pre-soak ${tier * 4}%`,
  },
  {
    id: 'charm',
    name: 'Lucky Charm',
    group: 'Extras',
    blurb: 'Every clean pays a bigger tip.',
    costs: buildCosts(70, 1.6),
    value: (tier) => `Coins +${tier * 6}%`,
  },
];
