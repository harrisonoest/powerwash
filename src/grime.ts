import { ART_H, ART_W } from './art';

const SCALE = 2; // grime canvas pixels per logical art pixel
const DIRT_BASE = 'rgba(74, 58, 40, 0.94)';
const DIRT_COLORS = ['#5c4630', '#6d5238', '#4b3a28', '#56543a', '#6a4a33', '#3f3a30', '#7a5c3c', '#46523a', '#4d5a32'];
const DUST_COLORS = ['rgba(196, 176, 136, 0.22)', 'rgba(168, 150, 110, 0.2)', 'rgba(214, 198, 160, 0.14)'];
const SPECK_COLORS = ['rgba(30, 22, 14, 0.5)', 'rgba(52, 42, 28, 0.45)', 'rgba(110, 92, 60, 0.4)', 'rgba(150, 130, 90, 0.35)'];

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
 * A grime layer masked to the van silhouette. Erasing with destination-out reveals the art below.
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

  constructor(private readonly art: HTMLCanvasElement) {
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
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;
    const s = SCALE;
    const rnd = mulberry32(seed);

    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = DIRT_BASE;
    ctx.fillRect(0, 0, w, h);

    // Big muddy splotches
    for (let i = 0; i < 190; i++) {
      const cx = rnd() * w;
      const cy = rnd() * h;
      const r = (22 + rnd() * 88) * s;
      const color = DIRT_COLORS[Math.floor(rnd() * DIRT_COLORS.length)];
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
    for (let i = 0; i < 34; i++) {
      const cx = rnd() * w;
      const cy = rnd() * h;
      const r = (14 + rnd() * 42) * s;
      const a = 0.55 + rnd() * 0.3;
      const g = ctx.createRadialGradient(cx, cy, r * 0.2, cx, cy, r);
      g.addColorStop(0, `rgba(40, 33, 24, ${a.toFixed(2)})`);
      g.addColorStop(0.7, `rgba(52, 43, 30, ${(a * 0.6).toFixed(2)})`);
      g.addColorStop(1, 'rgba(40, 33, 24, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Rust, moss and dried-dust stains
    const stains = [
      { color: '#8a4a2a', count: 26 },
      { color: '#4f5f33', count: 30 },
      { color: '#9c8a63', count: 24 },
    ];
    for (const stain of stains) {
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
      g.addColorStop(0, DUST_COLORS[Math.floor(rnd() * DUST_COLORS.length)]);
      g.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Drip streaks running down
    for (let i = 0; i < 70; i++) {
      const x = rnd() * w;
      const y = rnd() * h * 0.55;
      const sw = (4 + rnd() * 12) * s;
      const sh = (50 + rnd() * 190) * s;
      const g = ctx.createLinearGradient(0, y, 0, y + sh);
      g.addColorStop(0, 'rgba(44, 34, 22, 0.34)');
      g.addColorStop(0.8, 'rgba(44, 34, 22, 0.16)');
      g.addColorStop(1, 'rgba(44, 34, 22, 0)');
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
      ctx.fillStyle = SPECK_COLORS[Math.floor(rnd() * SPECK_COLORS.length)];
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Light patches where a hint of the clean art peeks through (keeps the dirty van readable).
    const peeks: Array<[number, number, number, number]> = [
      [400, 225, 170, 0.5],
      [400, 366, 86, 0.42],
      [238, 438, 78, 0.44],
      [584, 438, 78, 0.44],
      [158, 336, 56, 0.45],
    ];
    for (let i = 0; i < 12; i++) {
      peeks.push([rnd() * ART_W, rnd() * ART_H, 26 + rnd() * 54, 0.3 + rnd() * 0.25]);
    }
    ctx.globalCompositeOperation = 'destination-out';
    for (const [lx, ly, lr, a] of peeks) {
      const cx = lx * s;
      const cy = ly * s;
      const r = lr * s;
      const g = ctx.createRadialGradient(cx, cy, r * 0.15, cx, cy, r);
      g.addColorStop(0, `rgba(0, 0, 0, ${a.toFixed(2)})`);
      g.addColorStop(0.65, `rgba(0, 0, 0, ${(a * 0.45).toFixed(2)})`);
      g.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalCompositeOperation = 'source-over';

    // Mask the dirt to the van silhouette: no dirt floating in the background.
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
