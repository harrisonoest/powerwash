import { ART_H, ART_W } from './art';

const SCALE = 2; // grime canvas pixels per logical art pixel

export type GrimeStyle = 'mud' | 'moss' | 'rust' | 'soot';

/** [x, y, radius, strength] in logical 800x560 art space. */
export type Peek = [number, number, number, number];

interface Palette {
  base: string;
  dirt: string[];
  dust: string[];
  speck: string[];
  cakedRgb: string;
  dripRgb: string;
  stains: { color: string; count: number }[];
}

const PALETTES: Record<GrimeStyle, Palette> = {
  mud: {
    base: 'rgba(74, 58, 40, 0.94)',
    dirt: ['#5c4630', '#6d5238', '#4b3a28', '#56543a', '#6a4a33', '#3f3a30', '#7a5c3c', '#46523a', '#4d5a32'],
    dust: ['rgba(196, 176, 136, 0.22)', 'rgba(168, 150, 110, 0.2)', 'rgba(214, 198, 160, 0.14)'],
    speck: ['rgba(30, 22, 14, 0.5)', 'rgba(52, 42, 28, 0.45)', 'rgba(110, 92, 60, 0.4)', 'rgba(150, 130, 90, 0.35)'],
    cakedRgb: '40, 33, 24',
    dripRgb: '44, 34, 22',
    stains: [
      { color: '#8a4a2a', count: 26 },
      { color: '#4f5f33', count: 30 },
      { color: '#9c8a63', count: 24 },
    ],
  },
  moss: {
    base: 'rgba(58, 70, 46, 0.93)',
    dirt: ['#55663e', '#4a5a36', '#3f5230', '#66724a', '#5a6142', '#3b4a33', '#6b6f4d', '#4a5535'],
    dust: ['rgba(176, 190, 150, 0.22)', 'rgba(150, 164, 122, 0.2)', 'rgba(200, 206, 174, 0.14)'],
    speck: ['rgba(22, 30, 16, 0.5)', 'rgba(40, 52, 28, 0.45)', 'rgba(86, 98, 62, 0.4)', 'rgba(126, 136, 94, 0.35)'],
    cakedRgb: '28, 38, 22',
    dripRgb: '30, 40, 26',
    stains: [
      { color: '#3f5a2a', count: 32 },
      { color: '#6b5a34', count: 20 },
      { color: '#8a8f68', count: 20 },
    ],
  },
  rust: {
    base: 'rgba(102, 62, 38, 0.94)',
    dirt: ['#8a4a2a', '#7a3f24', '#9a5a30', '#6e3a24', '#a4653a', '#83482e', '#5f3524', '#b06a3c'],
    dust: ['rgba(214, 170, 128, 0.2)', 'rgba(190, 146, 108, 0.2)', 'rgba(228, 190, 150, 0.13)'],
    speck: ['rgba(40, 22, 12, 0.5)', 'rgba(70, 36, 20, 0.45)', 'rgba(150, 84, 46, 0.4)', 'rgba(188, 118, 70, 0.35)'],
    cakedRgb: '48, 26, 16',
    dripRgb: '58, 28, 14',
    stains: [
      { color: '#a34f2a', count: 34 },
      { color: '#5c4a30', count: 18 },
      { color: '#c98a52', count: 20 },
    ],
  },
  soot: {
    base: 'rgba(44, 46, 50, 0.93)',
    dirt: ['#3a3d42', '#4a4e54', '#30343a', '#565a61', '#2c2f34', '#454a50', '#5d6168', '#3f434a'],
    dust: ['rgba(170, 178, 186, 0.18)', 'rgba(140, 148, 158, 0.18)', 'rgba(200, 206, 214, 0.12)'],
    speck: ['rgba(12, 14, 18, 0.52)', 'rgba(30, 34, 40, 0.45)', 'rgba(90, 96, 104, 0.4)', 'rgba(130, 136, 146, 0.32)'],
    cakedRgb: '18, 20, 24',
    dripRgb: '20, 22, 26',
    stains: [
      { color: '#5a4a3c', count: 20 },
      { color: '#3a4a52', count: 24 },
      { color: '#7a8088', count: 18 },
    ],
  },
};

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * A grime layer masked to an object's silhouette. Erasing with destination-out reveals the art below.
 * Progress is measured from the alpha actually removed, so it reflects real cleaning, not movement.
 */
export class GrimeLayer {
  readonly canvas = document.createElement('canvas');
  readonly width = ART_W * SCALE;
  readonly height = ART_H * SCALE;

  private readonly ctx: CanvasRenderingContext2D;
  private readonly probe = document.createElement('canvas');
  private readonly pctx: CanvasRenderingContext2D;
  private initialMass = 0;

  constructor(
    private readonly art: HTMLCanvasElement,
    private readonly style: GrimeStyle = 'mud',
    private readonly peeks: Peek[] = [],
  ) {
    this.canvas.width = this.width;
    this.canvas.height = this.height;
    const ctx = this.canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) throw new Error('2D canvas not supported');
    this.ctx = ctx;

    this.probe.width = 160;
    this.probe.height = 112;
    const pctx = this.probe.getContext('2d', { willReadFrequently: true });
    if (!pctx) throw new Error('2D canvas not supported');
    this.pctx = pctx;
  }

  /** Regenerate the dirt from scratch. Always the same dirt for the same seed. */
  reset(seed = 20261225): void {
    const p = PALETTES[this.style];
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;
    const s = SCALE;
    const rnd = mulberry32(seed);

    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = p.base;
    ctx.fillRect(0, 0, w, h);

    // Big muddy splotches
    for (let i = 0; i < 190; i++) {
      const cx = rnd() * w;
      const cy = rnd() * h;
      const r = (22 + rnd() * 88) * s;
      const color = p.dirt[Math.floor(rnd() * p.dirt.length)];
      const g = ctx.createRadialGradient(cx, cy, r * 0.15, cx, cy, r);
      g.addColorStop(0, this.withAlpha(color, 0.42 + rnd() * 0.32));
      g.addColorStop(0.65, this.withAlpha(color, 0.18 + rnd() * 0.16));
      g.addColorStop(1, this.withAlpha(color, 0));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Caked-on dark clumps
    const caked = p.cakedRgb;
    for (let i = 0; i < 34; i++) {
      const cx = rnd() * w;
      const cy = rnd() * h;
      const r = (14 + rnd() * 42) * s;
      const a = 0.55 + rnd() * 0.3;
      const g = ctx.createRadialGradient(cx, cy, r * 0.2, cx, cy, r);
      g.addColorStop(0, `rgba(${caked}, ${a.toFixed(2)})`);
      g.addColorStop(0.7, `rgba(${caked}, ${(a * 0.6).toFixed(2)})`);
      g.addColorStop(1, `rgba(${caked}, 0)`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Stain patches
    for (const stain of p.stains) {
      for (let i = 0; i < stain.count; i++) {
        const cx = rnd() * w;
        const cy = rnd() * h;
        const r = (18 + rnd() * 64) * s;
        const a = 0.2 + rnd() * 0.24;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(1, 0.55 + rnd() * 0.5);
        const g = ctx.createRadialGradient(0, 0, r * 0.1, 0, 0, r);
        g.addColorStop(0, this.withAlpha(stain.color, a));
        g.addColorStop(0.6, this.withAlpha(stain.color, a * 0.45));
        g.addColorStop(1, this.withAlpha(stain.color, 0));
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    // Dusty light patches for depth
    for (let i = 0; i < 40; i++) {
      const cx = rnd() * w;
      const cy = rnd() * h;
      const r = (30 + rnd() * 80) * s;
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
      g.addColorStop(0, p.dust[Math.floor(rnd() * p.dust.length)]);
      g.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Drip streaks running down
    const drip = p.dripRgb;
    for (let i = 0; i < 70; i++) {
      const x = rnd() * w;
      const y = rnd() * h * 0.55;
      const sw = (4 + rnd() * 12) * s;
      const sh = (50 + rnd() * 190) * s;
      const g = ctx.createLinearGradient(0, y, 0, y + sh);
      g.addColorStop(0, `rgba(${drip}, 0.34)`);
      g.addColorStop(0.8, `rgba(${drip}, 0.16)`);
      g.addColorStop(1, `rgba(${drip}, 0)`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.roundRect(x, y, sw, sh, sw / 2);
      ctx.fill();
    }

    // Gritty speckles
    for (let i = 0; i < 1700; i++) {
      const x = rnd() * w;
      const y = rnd() * h;
      const r = (0.6 + rnd() * 1.8) * s;
      ctx.fillStyle = p.speck[Math.floor(rnd() * p.speck.length)];
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Soft peeks where a hint of the clean art shows through, keeping the dirty object readable.
    const peek = (cx: number, cy: number, r: number, a: number): void => {
      const g = ctx.createRadialGradient(cx, cy, r * 0.15, cx, cy, r);
      g.addColorStop(0, `rgba(0, 0, 0, ${a.toFixed(2)})`);
      g.addColorStop(0.65, `rgba(0, 0, 0, ${(a * 0.45).toFixed(2)})`);
      g.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
    };
    ctx.globalCompositeOperation = 'destination-out';
    for (const [lx, ly, lr, la] of this.peeks) {
      peek(lx * s, ly * s, lr * s, la);
    }
    for (let i = 0; i < 10; i++) {
      peek(rnd() * w, rnd() * h, (26 + rnd() * 64) * s, 0.3 + rnd() * 0.2);
    }
    ctx.globalCompositeOperation = 'source-over';

    // Mask the dirt to the object silhouette: no dirt floating in the background.
    ctx.globalCompositeOperation = 'destination-in';
    ctx.drawImage(this.art, 0, 0, w, h);
    ctx.globalCompositeOperation = 'source-over';

    this.initialMass = this.measureMass();
  }

  /** Erase a soft-edged circular patch at logical art coordinates. */
  eraseAt(x: number, y: number, radius: number): void {
    const cx = x * SCALE;
    const cy = y * SCALE;
    const r = radius * SCALE;
    const ctx = this.ctx;
    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    const g = ctx.createRadialGradient(cx, cy, r * 0.2, cx, cy, r);
    g.addColorStop(0, 'rgba(0, 0, 0, 1)');
    g.addColorStop(0.55, 'rgba(0, 0, 0, 0.96)');
    g.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  /** Erase along a segment so fast strokes stay continuous. */
  eraseStroke(x0: number, y0: number, x1: number, y1: number, radius: number): void {
    const dx = x1 - x0;
    const dy = y1 - y0;
    const dist = Math.hypot(dx, dy);
    const steps = Math.max(1, Math.ceil(dist / Math.max(2, radius * 0.22)));
    for (let i = 1; i <= steps; i++) {
      const jx = (Math.random() - 0.5) * 7;
      const jy = (Math.random() - 0.5) * 7;
      const r = radius * (0.93 + Math.random() * 0.1);
      this.eraseAt(x0 + (dx * i) / steps + jx, y0 + (dy * i) / steps + jy, r);
    }
  }

  /** Fraction of the dirt removed so far, 0..1. */
  progress(): number {
    if (this.initialMass === 0) return 0;
    const remaining = this.measureMass();
    return Math.max(0, Math.min(1, 1 - remaining / this.initialMass));
  }

  /** Wipe the remaining dirt (used when the level is completed). */
  clearAll(): void {
    this.ctx.clearRect(0, 0, this.width, this.height);
  }

  private measureMass(): number {
    this.pctx.clearRect(0, 0, this.probe.width, this.probe.height);
    this.pctx.drawImage(this.canvas, 0, 0, this.probe.width, this.probe.height);
    const data = this.pctx.getImageData(0, 0, this.probe.width, this.probe.height).data;
    let sum = 0;
    for (let i = 3; i < data.length; i += 4) sum += data[i];
    return sum;
  }

  private withAlpha(hex: string, alpha: number): string {
    const n = parseInt(hex.slice(1), 16);
    const r = (n >> 16) & 255;
    const g = (n >> 8) & 255;
    const b = n & 255;
    return `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)})`;
  }
}
