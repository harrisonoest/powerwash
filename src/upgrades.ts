import type { UpgradeState } from './save';

export const MAX_TIER = 3;

export interface UpgradeDef {
  id: keyof UpgradeState;
  name: string;
  blurb: string;
  costs: number[];
  /** Human-readable current effect at this tier. */
  current(tier: number): string;
  /** Human-readable effect at the next tier. */
  next(tier: number): string;
}

const PUMP_RATES = [5.5, 4.7, 4.0, 3.3];

export const UPGRADE_DEFS: UpgradeDef[] = [
  {
    id: 'nozzle',
    name: 'Wide Nozzle',
    blurb: 'A wider spray fan clears more grime with every stroke.',
    costs: [60, 140, 280],
    current: (tier) => `Spray width +${tier * 14}%`,
    next: (tier) => `+${(tier + 1) * 14}%`,
  },
  {
    id: 'tank',
    name: 'Big Tank',
    blurb: 'More water before the tank runs dry and has to refill.',
    costs: [50, 120, 240],
    current: (tier) => `Tank capacity ${100 + tier * 30}`,
    next: (tier) => `${100 + (tier + 1) * 30}`,
  },
  {
    id: 'pump',
    name: 'High-Pressure Pump',
    blurb: 'Sips less water per second of spraying.',
    costs: [50, 130, 250],
    current: (tier) => `Water use ${PUMP_RATES[tier]}/s`,
    next: (tier) => `${PUMP_RATES[tier + 1]}/s`,
  },
];
