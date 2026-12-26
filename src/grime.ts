import { ART_H, ART_W } from './art';

const SCALE = 2; // grime canvas pixels per logical art pixel
/** How many brush stamps a single straight pass lays over a point, used to convert pass power to per-stamp alpha. */
const OVERLAP_STAMPS = 9;
/** Probe alpha at or below this counts as clean: otherwise a faint invisible film keeps progress below 100%. */
const ALPHA_FLOOR = 26;
/** Below this per-stamp alpha, 8-bit canvas blending can round erases away; chip bigger flakes instead. */
const MIN_STAMP_ALPHA = 0.02;
const CHIP_ALPHA = 0.16;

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
  crust: string[];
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
    crust: ['#2e2216', '#3b2b1b', '#241b12', '#453322', '#34271a', '#52402c', '#5f4a32'],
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
    crust: ['#26301c', '#2f3b22', '#1c2515', '#3b4527', '#2a3520', '#44522d'],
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
    crust: ['#4d2614', '#5e2f18', '#3a1c0f', '#6b3a1e', '#542a17', '#7a4220'],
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
    crust: ['#14161a', '#1c1f24', '#0f1114', '#24272d', '#191c21', '#2f333a'],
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
 * Two grime layers masked to an object:
 *  - `canvas`: loose dirt, clears at full strength in one pass.
 *  - `crustCanvas`: baked-on hard crust, clears only a fraction per pass (`crustPower`).
 * Progress is measured from the alpha actually removed across both layers.
 */
export class GrimeLayer {
  /** Loose dirt layer. */
  readonly canvas = document.createElement('canvas');
  /** Hard crust layer, drawn under the loose dirt. */
  readonly crustCanvas = document.createElement('canvas');
  readonly width = ART_W * SCALE;
  readonly height = ART_H * SCALE;

  private readonly ctx: CanvasRenderingContext2D;
  private readonly crustCtx: CanvasRenderingContext2D;
  private readonly probe = document.createElement('canvas');
  private readonly pctx: CanvasRenderingContext2D;
  private initialMass = 0;
  /** Fraction of crust removed per full pass, 0.02..1. */
  private crustPower = 0.4;
  private soakApplied = 0;

  constructor(
    private readonly art: HTMLCanvasElement,
    private readonly style: GrimeStyle = 'mud',
    private readonly peeks: Peek[] = [],
    private readonly crustCoverage = 0.3,
  ) {
    for (const c of [this.canvas, this.crustCanvas]) {
      c.width = this.width;
      c.height = this.height;
    }
    const ctx = this.canvas.getContext('2d', { willReadFrequently: true });
    const crustCtx = this.crustCanvas.getContext('2d', { willReadFrequently: true });
    if (!ctx || !crustCtx) throw new Error('2D canvas not supported');
    this.ctx = ctx;
    this.crustCtx = crustCtx;

    this.probe.width = 160;
    this.probe.height = 112;
    const pctx = this.probe.getContext('2d', { willReadFrequently: true });
    if (!pctx) throw new Error('2D canvas not supported');
    this.pctx = pctx;
  }

  /** Regenerate dirt + crust from scratch. `soak` pre-softens a fraction of the crust. */
  reset(seed = 20261225, soak = 0): void {
    const p = PALETTES[this.style];
    const ctx = this.ctx;
    const crust = this.crustCtx;
    const w = this.width;
    const h = this.height;
    const s = SCALE;
    const rnd = mulberry32(seed);

    // ---------- Loose dirt ----------
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = p.base;
    ctx.fillRect(0, 0, w, h);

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

    for (let i = 0; i < 1700; i++) {
      const x = rnd() * w;
      const y = rnd() * h;
      const r = (0.6 + rnd() * 1.8) * s;
      ctx.fillStyle = p.speck[Math.floor(rnd() * p.speck.length)];
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // ---------- Hard crust ----------
    crust.globalCompositeOperation = 'source-over';
    crust.globalAlpha = 1;
    crust.clearRect(0, 0, w, h);
    const rndC = mulberry32((seed ^ 0x9e3779b9) >>> 0);
    const blobs = Math.round(34 + this.crustCoverage * 240);
    for (let i = 0; i < blobs; i++) {
      const cx = rndC() * w;
      const cy = rndC() * h;
      const r = (16 + rndC() * 58) * s;
      const color = p.crust[Math.floor(rndC() * p.crust.length)];
      const a = 0.8 + rndC() * 0.19;
      const g = crust.createRadialGradient(cx, cy, r * 0.15, cx, cy, r);
      g.addColorStop(0, this.withAlpha(color, a));
      g.addColorStop(0.8, this.withAlpha(color, a * 0.97));
      g.addColorStop(0.94, this.withAlpha(color, a * 0.72));
      g.addColorStop(1, this.withAlpha(color, 0));
      crust.fillStyle = g;
      crust.beginPath();
      crust.arc(cx, cy, r, 0, Math.PI * 2);
      crust.fill();
    }

    // Texture is drawn source-atop so it only lands on crust that already exists.
    crust.globalCompositeOperation = 'source-atop';

    // Baked clods and lumps.
    const clods = Math.round(70 + this.crustCoverage * 260);
    for (let i = 0; i < clods; i++) {
      const cx = rndC() * w;
      const cy = rndC() * h;
      const r = (3 + rndC() * 13) * s;
      const color = p.crust[Math.floor(rndC() * p.crust.length)];
      crust.fillStyle = this.withAlpha(color, 0.4 + rndC() * 0.45);
      crust.beginPath();
      crust.ellipse(cx, cy, r, r * (0.65 + rndC() * 0.5), rndC() * Math.PI, 0, Math.PI * 2);
      crust.fill();
    }

    // Dry cracks wandering through the crust.
    const cracks = Math.round(26 + this.crustCoverage * 46);
    crust.lineCap = 'round';
    crust.lineJoin = 'round';
    for (let i = 0; i < cracks; i++) {
      let x = rndC() * w;
      let y = rndC() * h;
      const ang = rndC() * Math.PI * 2;
      const segs = 3 + Math.floor(rndC() * 3);
      crust.strokeStyle = `rgba(${p.cakedRgb}, ${(0.45 + rndC() * 0.3).toFixed(2)})`;
      crust.lineWidth = (1.2 + rndC() * 2.2) * s;
      crust.beginPath();
      crust.moveTo(x, y);
      for (let k = 0; k < segs; k++) {
        const a = ang + (rndC() - 0.5) * 1.3;
        x += Math.cos(a) * (12 + rndC() * 26) * s;
        y += Math.sin(a) * (12 + rndC() * 26) * s;
        crust.lineTo(x, y);
      }
      crust.stroke();
    }

    // Grit, crumbs and pale dried flecks.
    for (let i = 0; i < 900; i++) {
      const x = rndC() * w;
      const y = rndC() * h;
      const r = (0.7 + rndC() * 2.8) * s;
      crust.fillStyle = p.crust[Math.floor(rndC() * p.crust.length)];
      crust.globalAlpha = 0.3 + rndC() * 0.5;
      crust.beginPath();
      crust.arc(x, y, r, 0, Math.PI * 2);
      crust.fill();
    }
    for (let i = 0; i < 240; i++) {
      const x = rndC() * w;
      const y = rndC() * h;
      const r = (1 + rndC() * 2.6) * s;
      crust.fillStyle = p.dirt[Math.floor(rndC() * p.dirt.length)];
      crust.globalAlpha = 0.22 + rndC() * 0.32;
      crust.beginPath();
      crust.arc(x, y, r, 0, Math.PI * 2);
      crust.fill();
    }
    crust.globalAlpha = 1;
    crust.globalCompositeOperation = 'source-over';

    // ---------- Mask both layers to the art silhouette ----------
    for (const c of [ctx, crust]) {
      c.globalCompositeOperation = 'destination-in';
      c.drawImage(this.art, 0, 0, w, h);
      c.globalCompositeOperation = 'source-over';
    }

    // ---------- Soft peeks on both layers so the object stays readable ----------
    const peekRnd = mulberry32((seed ^ 0x85ebca6b) >>> 0);
    const spots: [number, number, number, number][] = [];
    for (const [lx, ly, lr, la] of this.peeks) spots.push([lx * s, ly * s, lr * s, la]);
    for (let i = 0; i < 10; i++) {
      spots.push([peekRnd() * w, peekRnd() * h, (26 + peekRnd() * 64) * s, 0.3 + peekRnd() * 0.2]);
    }
    for (const c of [ctx, crust]) {
      c.save();
      c.globalCompositeOperation = 'destination-out';
      for (const [cx, cy, r, a] of spots) {
        const g = c.createRadialGradient(cx, cy, r * 0.15, cx, cy, r);
        g.addColorStop(0, `rgba(0, 0, 0, ${a.toFixed(2)})`);
        g.addColorStop(0.65, `rgba(0, 0, 0, ${(a * 0.45).toFixed(2)})`);
        g.addColorStop(1, 'rgba(0, 0, 0, 0)');
        c.fillStyle = g;
        c.beginPath();
        c.arc(cx, cy, r, 0, Math.PI * 2);
        c.fill();
      }
      c.restore();
    }

    // ---------- Detergent pre-soak (measured after soak so progress starts at 0) ----------
    this.soakApplied = Math.max(0, Math.min(0.95, soak));
    if (this.soakApplied > 0) {
      crust.save();
      crust.globalCompositeOperation = 'destination-out';
      crust.fillStyle = `rgba(0, 0, 0, ${this.soakApplied.toFixed(3)})`;
      crust.fillRect(0, 0, w, h);
      crust.restore();
    }

    this.initialMass = this.measureMass();
  }

  /** Fraction of crust removed per full pass (already divided by job resistance). */
  setCrustPower(power: number): void {
    this.crustPower = Math.max(0.02, Math.min(1, power));
  }

  /**
   * Pre-soften the crust up to `target` (0..1) of its current remaining mass.
   * Buying detergent mid-job instantly loosens more crust, which bumps progress.
   */
  setSoak(target: number): void {
    const t = Math.max(0, Math.min(0.95, target));
    if (t <= this.soakApplied) return;
    const delta = 1 - (1 - t) / (1 - this.soakApplied);
    const c = this.crustCtx;
    c.save();
    c.globalCompositeOperation = 'destination-out';
    c.fillStyle = `rgba(0, 0, 0, ${Math.max(0, Math.min(1, delta)).toFixed(4)})`;
    c.fillRect(0, 0, this.width, this.height);
    c.restore();
    this.soakApplied = t;
  }

  /** Erase a soft-edged circular patch at logical art coordinates. */
  eraseAt(x: number, y: number, radius: number): void {
    const cx = x * SCALE;
    const cy = y * SCALE;
    const r = radius * SCALE;
    this.eraseCircle(this.ctx, cx, cy, r, 1, 0.55);
    this.eraseCrust(cx, cy, r);
  }

  private eraseCrust(cx: number, cy: number, r: number): void {
    if (this.crustPower <= 0) return;
    const q = 1 - Math.pow(1 - this.crustPower, 1 / OVERLAP_STAMPS);
    if (q >= MIN_STAMP_ALPHA) {
      this.eraseCircle(this.crustCtx, cx, cy, r, q, 0.55);
      return;
    }
    // Low power: 8-bit alpha cannot resolve micro-erases, so occasionally chip off a
    // bigger flake. On average this still removes q per stamp, matching crustPower.
    if (Math.random() < q / CHIP_ALPHA) {
      this.eraseCircle(this.crustCtx, cx, cy, r * (0.72 + Math.random() * 0.32), CHIP_ALPHA, 0.55);
    }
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

  /** Fraction of all grime removed so far, 0..1. */
  progress(): number {
    if (this.initialMass === 0) return 0;
    const remaining = this.measureMass();
    return Math.max(0, Math.min(1, 1 - remaining / this.initialMass));
  }

  /** Wipe the remaining dirt (used when the job is completed). */
  clearAll(): void {
    this.ctx.clearRect(0, 0, this.width, this.height);
    this.crustCtx.clearRect(0, 0, this.width, this.height);
  }

  private eraseCircle(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, alpha: number, solidStop: number): void {
    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    const g = ctx.createRadialGradient(cx, cy, r * 0.2, cx, cy, r);
    g.addColorStop(0, `rgba(0, 0, 0, ${alpha})`);
    g.addColorStop(solidStop, `rgba(0, 0, 0, ${alpha * 0.96})`);
    g.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  private measureMass(): number {
    return this.measureCanvas(this.canvas) + this.measureCanvas(this.crustCanvas);
  }

  private measureCanvas(canvas: HTMLCanvasElement): number {
    this.pctx.clearRect(0, 0, this.probe.width, this.probe.height);
    this.pctx.drawImage(canvas, 0, 0, this.probe.width, this.probe.height);
    const data = this.pctx.getImageData(0, 0, this.probe.width, this.probe.height).data;
    let sum = 0;
    for (let i = 3; i < data.length; i += 4) {
      const a = data[i];
      if (a > ALPHA_FLOOR) sum += a - ALPHA_FLOOR;
    }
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
