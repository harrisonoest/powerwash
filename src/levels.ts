import { VAN_SVG } from './art';
import { BIKE_SVG, CAT_SVG, GNOME_SVG, LIGHTHOUSE_SVG, SCOOTER_SVG } from './artworks';
import type { GrimeStyle, Peek } from './grime';

export interface ShadowSpec {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
}

export interface LevelDef {
  id: string;
  name: string;
  tagline: string;
  hint: string;
  reward: number;
  seed: number;
  grime: GrimeStyle;
  /** [three-star time, two-star time] in seconds. */
  starTimes: [number, number];
  shadow: ShadowSpec;
  /** Spots where the dirt stays a little thinner so the object reads under the grime. */
  peeks: Peek[];
  svg: string;
}

export const LEVELS: LevelDef[] = [
  {
    id: 'van',
    name: 'Rusty Van',
    tagline: 'The weekend camper that went feral.',
    hint: 'Drag across the van to blast the grime',
    reward: 50,
    seed: 20261225,
    grime: 'mud',
    starTimes: [30, 55],
    shadow: { cx: 400, cy: 496, rx: 280, ry: 28 },
    peeks: [
      [400, 225, 150, 0.48],
      [400, 366, 80, 0.42],
      [240, 438, 76, 0.42],
      [584, 438, 76, 0.42],
      [158, 336, 54, 0.42],
    ],
    svg: VAN_SVG,
  },
  {
    id: 'bike',
    name: 'Muddy Bicycle',
    tagline: 'A trail-day mud cake with wheels.',
    hint: 'Drag across the bicycle to blast the grime',
    reward: 55,
    seed: 7102,
    grime: 'mud',
    starTimes: [32, 58],
    shadow: { cx: 400, cy: 502, rx: 300, ry: 30 },
    peeks: [
      [220, 412, 74, 0.42],
      [580, 412, 74, 0.42],
      [392, 332, 95, 0.38],
      [612, 282, 62, 0.42],
    ],
    svg: BIKE_SVG,
  },
  {
    id: 'gnome',
    name: 'Garden Gnome',
    tagline: 'Mossy, but still watching the garden.',
    hint: 'Drag across the gnome to blast the grime',
    reward: 65,
    seed: 4301,
    grime: 'moss',
    starTimes: [30, 55],
    shadow: { cx: 400, cy: 498, rx: 200, ry: 24 },
    peeks: [
      [400, 286, 92, 0.46],
      [400, 150, 92, 0.4],
      [400, 398, 46, 0.4],
      [538, 288, 42, 0.4],
    ],
    svg: GNOME_SVG,
  },
  {
    id: 'cat',
    name: 'Lucky Cat',
    tagline: 'Sooty from years of incense.',
    hint: 'Drag across the lucky cat to blast the grime',
    reward: 75,
    seed: 8804,
    grime: 'soot',
    starTimes: [32, 58],
    shadow: { cx: 400, cy: 496, rx: 200, ry: 24 },
    peeks: [
      [400, 238, 92, 0.46],
      [400, 444, 64, 0.44],
      [536, 270, 48, 0.4],
      [400, 356, 40, 0.4],
    ],
    svg: CAT_SVG,
  },
  {
    id: 'scooter',
    name: 'Retro Scooter',
    tagline: 'A barn-find rust bucket.',
    hint: 'Drag across the scooter to blast the grime',
    reward: 90,
    seed: 5507,
    grime: 'rust',
    starTimes: [34, 60],
    shadow: { cx: 400, cy: 502, rx: 290, ry: 28 },
    peeks: [
      [348, 244, 66, 0.44],
      [528, 330, 100, 0.4],
      [230, 414, 64, 0.4],
      [560, 414, 64, 0.4],
      [540, 382, 44, 0.42],
    ],
    svg: SCOOTER_SVG,
  },
  {
    id: 'lighthouse',
    name: 'Cliff Lighthouse',
    tagline: 'Salt, moss, and seabird regrets.',
    hint: 'Drag across the lighthouse to blast the grime',
    reward: 120,
    seed: 9901,
    grime: 'moss',
    starTimes: [40, 70],
    shadow: { cx: 400, cy: 534, rx: 250, ry: 24 },
    peeks: [
      [400, 181, 64, 0.46],
      [400, 346, 78, 0.42],
      [400, 456, 44, 0.4],
      [400, 506, 86, 0.32],
    ],
    svg: LIGHTHOUSE_SVG,
  },
];
