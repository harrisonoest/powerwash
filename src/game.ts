import { ART_H, ART_W } from './art';
import type { AudioEngine } from './audio';
import type { GrimeLayer } from './grime';
import type { Job } from './jobs';
import { Particles } from './particles';
import { computeEffects, emptyUpgrades, type UpgradeEffects, type UpgradeState } from './upgrades';

export interface HudState {
  progress: number;
  water: number;
  refilling: boolean;
  elapsed: number;
  won: boolean;
}

export interface WinStats {
  time: number;
  stars: number;
  waterUsed: number;
}

export interface GameCallbacks {
  onHud(state: HudState): void;
  onWin(stats: WinStats): void;
  /** Fired on the first press, so the "drag to scrub" hint can go away. */
  onFirstScrub(): void;
}

const WIN_PROGRESS = 0.975;

interface Point {
  x: number;
  y: number;
}

export class Game {
  private readonly ctx: CanvasRenderingContext2D;
  private readonly scene: HTMLCanvasElement;
  private readonly particles = new Particles();
  private dpr = 1;
  private pointer = { x: ART_W * 0.5, y: ART_H * 0.5, inside: false, down: false };
  private lastPoint: Point | null = null;
  private job: Job | null = null;
  private artCanvas: HTMLCanvasElement | null = null;
  private grime: GrimeLayer | null = null;
  private paused = false;
  private started = false;
  private elapsed = 0;

  // Setup stats derived from upgrades + the current job.
  private upgrades: UpgradeState = emptyUpgrades();
  private brushRadius = 56;
  private maxWater = 100;
  private drainPerSec = 5.5;
  private refillPerSec = 0.62;
  private crustPower = 0.4;

  private water = 100;
  private waterUsed = 0;
  private refilling = false;
  private won = false;
  private winTimer = 0;
  private winBurstIndex = 0;
  private readonly winBurstTimes = [0.12, 0.34, 0.58];
  private sparkleTimer = 0;
  private progress = 0;
  private sampleTimer = 0;
  private hudTimer = 0;
  private recentSpeed = 0;
  private lastScrubAt = 0;
  private emitAcc = 0;
  private lastFrame = 0;

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly audio: AudioEngine,
    private readonly callbacks: GameCallbacks,
  ) {
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2D canvas not supported');
    this.ctx = ctx;
    this.scene = buildScene();
    this.resize();
    this.bindInput();
    window.addEventListener('resize', () => this.resize());
  }

  start(): void {
    this.lastFrame = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - this.lastFrame) / 1000));
      this.lastFrame = now;
      this.update(dt);
      this.draw();
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  /** Switch to a new job. The grime layer is re-dirtied for the job seed. */
  loadLevel(job: Job, artCanvas: HTMLCanvasElement, grime: GrimeLayer): void {
    this.job = job;
    this.artCanvas = artCanvas;
    this.grime = grime;
    this.paused = false;
    this.resetRun();
  }

  /** Re-dirty the current job and start over. */
  reset(): void {
    this.resetRun();
  }

  /** Apply purchased upgrades. When the tank grows, optionally top it up by the same amount. */
  setUpgrades(upgrades: UpgradeState, topUpTank = false): void {
    const oldMax = this.maxWater;
    this.upgrades = { ...upgrades };
    const fx = this.refreshStats();
    this.grime?.setCrustPower(this.crustPower);
    this.grime?.setSoak(fx.crustSoak);
    if (topUpTank && this.maxWater > oldMax) {
      this.water = Math.min(this.maxWater, this.water + (this.maxWater - oldMax));
    }
    this.water = Math.min(this.water, this.maxWater);
    this.emitHud();
  }

  /** Freeze the simulation while a menu is open. */
  setPaused(paused: boolean): void {
    if (paused === this.paused) return;
    this.paused = paused;
    if (paused) {
      this.pointer.down = false;
      this.lastPoint = null;
      this.audio.setScrubbing(false, 0);
    } else {
      this.lastScrubAt = performance.now();
    }
  }

  private refreshStats(): UpgradeEffects {
    const fx = computeEffects(this.upgrades);
    this.brushRadius = fx.brushRadius;
    this.drainPerSec = fx.drainPerSec;
    this.refillPerSec = fx.refillPerSec;
    this.maxWater = fx.tankCapacity * (this.job?.waterScale ?? 1);
    this.crustPower = Math.max(0.04, fx.crustPower / (this.job?.crustResist ?? 1));
    return fx;
  }

  private resetRun(): void {
    const fx = this.refreshStats();
    this.grime?.setCrustPower(this.crustPower);
    this.grime?.reset(this.job?.seed ?? 1, fx.crustSoak);
    this.particles.clear();
    this.started = false;
    this.elapsed = 0;
    this.water = this.maxWater;
    this.waterUsed = 0;
    this.refilling = false;
    this.won = false;
    this.winTimer = 0;
    this.winBurstIndex = 0;
    this.sparkleTimer = 0;
    this.progress = 0;
    this.sampleTimer = 0;
    this.hudTimer = 0;
    this.recentSpeed = 0;
    this.emitAcc = 0;
    this.lastPoint = null;
    this.pointer.down = false;
    this.lastScrubAt = performance.now();
    this.audio.setScrubbing(false, 0);
    this.emitHud();
    this.draw();
  }

  private resize(): void {
    this.dpr = Math.min(2, Math.max(1, window.devicePixelRatio || 1));
    this.canvas.width = Math.round(ART_W * this.dpr);
    this.canvas.height = Math.round(ART_H * this.dpr);
    this.draw();
  }

  private bindInput(): void {
    const c = this.canvas;
    c.addEventListener('pointerdown', (e) => this.onPointerDown(e));
    c.addEventListener('pointermove', (e) => this.onPointerMove(e));
    c.addEventListener('pointerup', (e) => this.onPointerUp(e));
    c.addEventListener('pointercancel', (e) => this.onPointerUp(e));
    c.addEventListener('pointerenter', () => {
      this.pointer.inside = true;
    });
    c.addEventListener('pointerleave', () => {
      if (!this.pointer.down) this.pointer.inside = false;
    });
    c.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  private toLocal(e: PointerEvent): Point {
    const r = this.canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - r.left) / r.width) * ART_W,
      y: ((e.clientY - r.top) / r.height) * ART_H,
    };
  }

  private onPointerDown(e: PointerEvent): void {
    if (!e.isPrimary) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    this.audio.ensure();
    const p = this.toLocal(e);
    this.pointer.x = p.x;
    this.pointer.y = p.y;
    this.pointer.inside = true;
    if (this.won || this.paused || !this.grime) return;
    this.started = true;
    try {
      this.canvas.setPointerCapture(e.pointerId);
    } catch {
      // pointer capture is a nice-to-have, not required
    }
    this.pointer.down = true;
    this.lastPoint = p;
    this.lastScrubAt = performance.now();
    this.recentSpeed = 0;
    this.callbacks.onFirstScrub();
    e.preventDefault();
  }

  private onPointerMove(e: PointerEvent): void {
    const coalesced = typeof e.getCoalescedEvents === 'function' ? e.getCoalescedEvents() : [];
    if (coalesced.length > 0) {
      for (const ev of coalesced) this.handleMove(ev);
    } else {
      this.handleMove(e);
    }
  }

  private handleMove(e: PointerEvent): void {
    const p = this.toLocal(e);
    this.pointer.x = p.x;
    this.pointer.y = p.y;
    this.pointer.inside = true;
    if (!this.pointer.down || this.won || this.paused || !this.grime) return;
    if (this.refilling) {
      this.lastPoint = p;
      return;
    }
    const last = this.lastPoint;
    this.lastPoint = p;
    if (!last) return;

    const dx = p.x - last.x;
    const dy = p.y - last.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 0.4) return;

    this.grime.eraseStroke(last.x, last.y, p.x, p.y, this.brushRadius);

    const now = performance.now();
    const dt = Math.max(0.008, (now - this.lastScrubAt) / 1000);
    this.lastScrubAt = now;
    const speed = dist / dt;
    this.recentSpeed = Math.max(this.recentSpeed, speed);

    this.emitAcc += dist;
    while (this.emitAcc >= 7) {
      this.emitAcc -= 7;
      this.particles.emitSpray(p.x, p.y, dx / dist, dy / dist, speed, 3);
      if (Math.random() < (1 - this.progress) * 0.9) this.particles.emitDirt(p.x, p.y, 1);
    }
  }

  private onPointerUp(e: PointerEvent): void {
    if (!e.isPrimary) return;
    this.pointer.down = false;
    this.lastPoint = null;
    this.audio.setScrubbing(false, 0);
    if (e.pointerType !== 'mouse') this.pointer.inside = false;
    try {
      if (this.canvas.hasPointerCapture(e.pointerId)) this.canvas.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  }

  private update(dt: number): void {
    if (this.paused || !this.job || !this.grime) return;

    if (this.won) {
      this.winTimer += dt;
      this.runWinFlourish(dt);
      this.particles.update(dt);
      this.hudTimer += dt;
      if (this.hudTimer >= 0.08) {
        this.hudTimer = 0;
        this.emitHud();
      }
      return;
    }

    if (this.started) this.elapsed += dt;

    if (this.refilling) {
      this.water = Math.min(this.maxWater, this.water + this.maxWater * this.refillPerSec * dt);
      if (this.water >= this.maxWater) this.refilling = false;
    } else if (this.pointer.down) {
      const drain = this.drainPerSec * dt;
      this.water = Math.max(0, this.water - drain);
      this.waterUsed += drain;
      if (this.water <= 0) {
        this.refilling = true;
        this.lastPoint = null;
      }
    }

    if (this.pointer.down && !this.refilling) {
      this.particles.emitSpray(
        this.pointer.x + (Math.random() - 0.5) * 34,
        this.pointer.y + (Math.random() - 0.5) * 34,
        0,
        0,
        this.recentSpeed,
        1,
      );
    }

    this.particles.update(dt);

    this.sampleTimer += dt;
    if (this.sampleTimer >= 0.1) {
      this.sampleTimer = 0;
      this.progress = this.grime.progress();
      if (this.progress >= WIN_PROGRESS) {
        this.win();
        return;
      }
    }

    this.audio.setScrubbing(this.pointer.down && !this.refilling, this.recentSpeed);
    this.recentSpeed *= Math.exp(-dt * 9);

    this.hudTimer += dt;
    if (this.hudTimer >= 0.06) {
      this.hudTimer = 0;
      this.emitHud();
    }
  }

  private runWinFlourish(dt: number): void {
    if (this.winBurstIndex < this.winBurstTimes.length && this.winTimer >= this.winBurstTimes[this.winBurstIndex]) {
      this.winBurstIndex++;
      this.particles.emitBurst(ART_W * (0.28 + Math.random() * 0.44), ART_H * (0.2 + Math.random() * 0.3), 70);
    }
    if (this.winTimer < 1.8) {
      this.sparkleTimer -= dt;
      if (this.sparkleTimer <= 0) {
        this.sparkleTimer = 0.07;
        this.particles.emitSparkle(130 + Math.random() * 540, 100 + Math.random() * 340, 2);
      }
    }
  }

  private win(): void {
    if (this.won || !this.job) return;
    this.won = true;
    this.winTimer = 0;
    this.winBurstIndex = 0;
    this.sparkleTimer = 0;
    this.progress = 1;
    this.pointer.down = false;
    this.lastPoint = null;
    this.grime?.clearAll();
    this.audio.setScrubbing(false, 0);
    this.audio.chime();
    this.particles.emitBurst(ART_W / 2, ART_H * 0.46, 130);

    const time = this.elapsed;
    const [three, two] = this.job.starTimes;
    const stars = time <= three ? 3 : time <= two ? 2 : 1;
    this.emitHud();
    this.callbacks.onWin({
      time,
      stars,
      waterUsed: Math.round((this.waterUsed / this.maxWater) * 100),
    });
  }

  private emitHud(): void {
    this.callbacks.onHud({
      progress: this.won ? 1 : this.progress,
      water: (this.water / this.maxWater) * 100,
      refilling: this.refilling,
      elapsed: this.elapsed,
      won: this.won,
    });
  }

  private draw(): void {
    const ctx = this.ctx;
    const dpr = this.dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    ctx.clearRect(0, 0, ART_W, ART_H);

    ctx.drawImage(this.scene, 0, 0, ART_W, ART_H);

    if (!this.job || !this.artCanvas || !this.grime) return;

    const sh = this.job.object.shadow;
    ctx.save();
    ctx.translate(sh.cx, sh.cy);
    ctx.scale(1, sh.ry / sh.rx);
    const shadow = ctx.createRadialGradient(0, 0, sh.rx * 0.15, 0, 0, sh.rx);
    shadow.addColorStop(0, 'rgba(0, 0, 0, 0.62)');
    shadow.addColorStop(0.7, 'rgba(0, 0, 0, 0.32)');
    shadow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = shadow;
    ctx.beginPath();
    ctx.arc(0, 0, sh.rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.drawImage(this.artCanvas, 0, 0, ART_W, ART_H);
    // Hard crust sits under the loose dirt; clean the loose layer first to see it.
    ctx.drawImage(this.grime.crustCanvas, 0, 0, ART_W, ART_H);
    ctx.drawImage(this.grime.canvas, 0, 0, ART_W, ART_H);

    if (this.won && this.winTimer < 0.9) {
      const sweep = this.winTimer / 0.9;
      const x = -260 + sweep * 1320;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createLinearGradient(x - 90, 0, x + 90, 0);
      g.addColorStop(0, 'rgba(255, 255, 255, 0)');
      g.addColorStop(0.5, 'rgba(255, 255, 255, 0.22)');
      g.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(x - 90, 0);
      ctx.lineTo(x + 90, 0);
      ctx.lineTo(x + 310, ART_H);
      ctx.lineTo(x + 130, ART_H);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    this.particles.draw(ctx);

    if (!this.won && !this.paused && this.pointer.inside) this.drawCursor(ctx);
  }

  private drawCursor(ctx: CanvasRenderingContext2D): void {
    const { x, y, down } = this.pointer;
    const r = this.brushRadius;
    const color = this.refilling
      ? 'rgba(255, 178, 110, 0.9)'
      : down
        ? 'rgba(255, 255, 255, 0.92)'
        : 'rgba(255, 255, 255, 0.6)';

    ctx.save();
    const g = ctx.createRadialGradient(x, y, r * 0.25, x, y, r);
    g.addColorStop(0, down ? 'rgba(200, 240, 255, 0.24)' : 'rgba(255, 255, 255, 0.04)');
    g.addColorStop(0.45, down ? 'rgba(150, 220, 250, 0.1)' : 'rgba(255, 255, 255, 0)');
    g.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();

    ctx.lineWidth = 2;
    ctx.strokeStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, 2.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

/** Pre-render the garage backdrop once: wall, spotlight, floor and perspective lines. */
function buildScene(): HTMLCanvasElement {
  const scale = 2;
  const c = document.createElement('canvas');
  c.width = ART_W * scale;
  c.height = ART_H * scale;
  const ctx = c.getContext('2d');
  if (!ctx) throw new Error('2D canvas not supported');
  ctx.scale(scale, scale);

  const wall = ctx.createLinearGradient(0, 0, 0, 400);
  wall.addColorStop(0, '#1d3a4d');
  wall.addColorStop(0.65, '#152b3a');
  wall.addColorStop(1, '#112330');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, ART_W, 400);

  const glow = ctx.createRadialGradient(400, 250, 40, 400, 250, 430);
  glow.addColorStop(0, 'rgba(96, 196, 205, 0.28)');
  glow.addColorStop(0.55, 'rgba(70, 150, 170, 0.1)');
  glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, ART_W, 420);

  ctx.save();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.035)';
  ctx.lineWidth = 2;
  for (let x = 80; x < ART_W; x += 130) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 400);
    ctx.stroke();
  }
  ctx.restore();

  const floor = ctx.createLinearGradient(0, 400, 0, ART_H);
  floor.addColorStop(0, '#122531');
  floor.addColorStop(1, '#081018');
  ctx.fillStyle = floor;
  ctx.fillRect(0, 400, ART_W, ART_H - 400);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
  ctx.fillRect(0, 400, ART_W, 2);

  ctx.save();
  ctx.strokeStyle = 'rgba(160, 220, 230, 0.05)';
  ctx.lineWidth = 2;
  for (let i = -4; i <= 4; i++) {
    ctx.beginPath();
    ctx.moveTo(400 + i * 46, 402);
    ctx.lineTo(400 + i * 250, ART_H);
    ctx.stroke();
  }
  ctx.restore();

  return c;
}
