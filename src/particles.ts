type Shape = 'circle' | 'rect' | 'streak';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  gravity: number;
  drag: number;
  shape: Shape;
  rot: number;
  spin: number;
}

const MAX_PARTICLES = 900;
const SPRAY_COLORS = ['#d8f4ff', '#a5e2ff', '#ffffff', '#7fd3f7', '#bdeeff'];
const DIRT_COLORS = ['#6a5238', '#57432c', '#7c6142', '#4b5a35', '#5e5a45', '#8a6a45'];
const BURST_COLORS = ['#1ed760', '#7cf3a8', '#ffffff', '#b3b3b3', '#d7d7d7', '#3be377'];
const SPARKLE_COLORS = ['#ffffff', '#b3b3b3', '#8ff5b0'];

function pick<T>(list: T[]): T {
  return list[Math.floor(Math.random() * list.length)];
}

export class Particles {
  private items: Particle[] = [];

  clear(): void {
    this.items.length = 0;
  }

  emitSpray(x: number, y: number, dirX: number, dirY: number, speed: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const roll = Math.random();
      const baseX = x + (Math.random() - 0.5) * 24;
      const baseY = y + (Math.random() - 0.5) * 24;
      const boost = Math.min(speed, 1400) * 0.07;

      if (roll < 0.2) {
        // Foam bubble that hangs around the impact point.
        const sp = 15 + Math.random() * 80;
        const maxLife = 0.45 + Math.random() * 0.5;
        this.add({
          x: baseX,
          y: baseY,
          vx: Math.cos(angle) * sp,
          vy: Math.sin(angle) * sp - 12,
          life: maxLife,
          maxLife,
          size: 3 + Math.random() * 4,
          color: 'rgba(236, 251, 255, 0.8)',
          gravity: 140,
          drag: 2.2,
          shape: 'circle',
          rot: 0,
          spin: 0,
        });
        continue;
      }

      if (roll < 0.42) {
        // Fast pressure streak that shoots along the stroke direction.
        const moving = dirX !== 0 || dirY !== 0;
        const a = moving ? Math.atan2(dirY, dirX) + (Math.random() - 0.5) * 0.75 : Math.random() * Math.PI * 2;
        const sp = 260 + Math.random() * 420 + Math.min(speed, 1400) * 0.25;
        const maxLife = 0.16 + Math.random() * 0.16;
        this.add({
          x: baseX,
          y: baseY,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp,
          life: maxLife,
          maxLife,
          size: 2 + Math.random() * 2.2,
          color: pick(['#e8fbff', '#c3ecff', '#ffffff']),
          gravity: 120,
          drag: 0.6,
          shape: 'streak',
          rot: 0,
          spin: 0,
        });
        continue;
      }

      // Regular water droplets.
      const sp = 40 + Math.random() * 230 + boost;
      const maxLife = 0.3 + Math.random() * 0.35;
      this.add({
        x: baseX,
        y: baseY,
        vx: dirX * speed * 0.12 + Math.cos(angle) * sp,
        vy: dirY * speed * 0.12 + Math.sin(angle) * sp - 30,
        life: maxLife,
        maxLife,
        size: 2 + Math.random() * 3.2,
        color: pick(SPRAY_COLORS),
        gravity: 260,
        drag: 1.4,
        shape: 'circle',
        rot: 0,
        spin: 0,
      });
    }
  }

  emitDirt(x: number, y: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const sp = 60 + Math.random() * 220;
      const maxLife = 0.35 + Math.random() * 0.35;
      this.add({
        x: x + (Math.random() - 0.5) * 18,
        y: y + (Math.random() - 0.5) * 18,
        vx: Math.cos(angle) * sp,
        vy: Math.sin(angle) * sp - 50,
        life: maxLife,
        maxLife,
        size: 1.5 + Math.random() * 2.2,
        color: pick(DIRT_COLORS),
        gravity: 620,
        drag: 0.6,
        shape: Math.random() < 0.3 ? 'rect' : 'circle',
        rot: Math.random() * Math.PI,
        spin: (Math.random() - 0.5) * 12,
      });
    }
  }

  emitBurst(x: number, y: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const sp = 140 + Math.random() * 480;
      const maxLife = 0.7 + Math.random() * 0.8;
      const rect = Math.random() < 0.45;
      this.add({
        x,
        y,
        vx: Math.cos(angle) * sp,
        vy: Math.sin(angle) * sp - 80,
        life: maxLife,
        maxLife,
        size: 2.5 + Math.random() * 3,
        color: pick(BURST_COLORS),
        gravity: 380,
        drag: 0.9,
        shape: rect ? 'rect' : 'circle',
        rot: Math.random() * Math.PI,
        spin: (Math.random() - 0.5) * 14,
      });
    }
  }

  emitSparkle(x: number, y: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const sp = 20 + Math.random() * 70;
      const maxLife = 0.5 + Math.random() * 0.5;
      this.add({
        x,
        y,
        vx: Math.cos(angle) * sp,
        vy: Math.sin(angle) * sp - 20,
        life: maxLife,
        maxLife,
        size: 1.5 + Math.random() * 2,
        color: pick(SPARKLE_COLORS),
        gravity: -40,
        drag: 1.2,
        shape: 'circle',
        rot: 0,
        spin: 0,
      });
    }
  }

  update(dt: number): void {
    for (let i = this.items.length - 1; i >= 0; i--) {
      const p = this.items[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.items.splice(i, 1);
        continue;
      }
      p.vy += p.gravity * dt;
      if (p.drag > 0) {
        const d = Math.max(0, 1 - p.drag * dt);
        p.vx *= d;
        p.vy *= d;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.spin * dt;
    }
  }

  draw(ctx: CanvasRenderingContext2D): void {
    for (const p of this.items) {
      const k = Math.max(0, Math.min(1, p.life / p.maxLife));
      ctx.globalAlpha = k > 0.6 ? 1 : k / 0.6;
      ctx.fillStyle = p.color;
      if (p.shape === 'rect') {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillRect(-p.size, -p.size * 0.55, p.size * 2, p.size * 1.1);
        ctx.restore();
      } else if (p.shape === 'streak') {
        ctx.strokeStyle = p.color;
        ctx.lineWidth = p.size * (0.5 + 0.5 * k);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - p.vx * 0.025, p.y - p.vy * 0.025);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (0.4 + 0.6 * k), 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  }

  private add(p: Particle): void {
    if (this.items.length < MAX_PARTICLES) this.items.push(p);
  }
}
