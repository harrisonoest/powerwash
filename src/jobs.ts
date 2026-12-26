import type { GrimeStyle } from './grime';
import { LEVELS, type LevelDef } from './levels';

export type JobKind = 'story' | 'contract';

export interface Job {
  id: string;
  kind: JobKind;
  /** Story index (0-5), or -1 for endless contracts. */
  levelIndex: number;
  contractNo?: number;
  tier?: number;
  object: LevelDef;
  chipLabel: string;
  chipName: string;
  hint: string;
  winTitle: string;
  reward: number;
  seed: number;
  grime: GrimeStyle;
  starTimes: [number, number];
  crust: number;
  crustResist: number;
  waterScale: number;
}

export const STORY_COUNT = LEVELS.length;

const CONTRACT_STYLES: GrimeStyle[] = ['mud', 'rust', 'moss', 'soot'];

export function storyJob(index: number): Job {
  const i = Math.max(0, Math.min(STORY_COUNT - 1, Math.floor(index)));
  const level = LEVELS[i];
  return {
    id: `story:${level.id}`,
    kind: 'story',
    levelIndex: i,
    object: level,
    chipLabel: `Level ${i + 1}`,
    chipName: level.name,
    hint: level.hint,
    winTitle: `${level.name} restored`,
    reward: level.reward,
    seed: level.seed,
    grime: level.grime,
    starTimes: level.starTimes,
    crust: level.crust,
    crustResist: level.crustResist,
    waterScale: 1,
  };
}

/**
 * Endless contract N. Every number is derived from N only, so a contract is
 * always the same job: same object, dirt seed, difficulty, par times and pay.
 */
export function contractJob(number: number): Job {
  const n = Math.max(1, Math.floor(number));
  const cycle = Math.floor((n - 1) / STORY_COUNT);
  const objectIndex = ((n - 1) + cycle * 2) % STORY_COUNT;
  const object = LEVELS[objectIndex];
  const tier = 1 + Math.floor((n - 1) / 5);

  // Contracts start around the lighthouse's difficulty and climb forever.
  const crust = Math.min(0.94, 0.44 + n * 0.022 + (cycle % 3) * 0.01);
  const crustResist = 1.6 + n * 0.16 + cycle * 0.06;
  const waterScale = Math.max(0.55, 1 - (n - 1) * 0.008);
  const reward = Math.round((object.reward + 35 + n * 20) * Math.pow(1.11, Math.floor((n - 1) / 5)));
  const par3 = Math.round(object.starTimes[0] + 8 + n * 3.2 + Math.sqrt(n) * 5);
  const par2 = Math.round(object.starTimes[1] + 12 + n * 4.6 + Math.sqrt(n) * 6);
  const seed = (0x9e3779b1 ^ Math.imul(n, 2654435761)) >>> 0;
  const grime = CONTRACT_STYLES[(n + cycle * 2 + objectIndex) % CONTRACT_STYLES.length];

  return {
    id: `contract:${n}`,
    kind: 'contract',
    levelIndex: -1,
    contractNo: n,
    tier,
    object,
    chipLabel: 'Endless',
    chipName: `Contract #${n}`,
    hint: object.hint,
    winTitle: `Contract #${n} cleared`,
    reward,
    seed,
    grime,
    starTimes: [par3, par2],
    crust,
    crustResist,
    waterScale,
  };
}

/** Short difficulty line shown in the Endless card and on contract win panels. */
export function jobDifficulty(job: Job): string {
  if (job.kind === 'story') return `Crust ${Math.round(job.crust * 100)}%`;
  return `Tier ${job.tier} · Crust ${Math.round(job.crust * 100)}% · Water ${Math.round(job.waterScale * 100)}%`;
}
