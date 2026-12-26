/**
 * WebAudio sound, all synthesized: looping filtered noise for the spray, an arpeggio for winning.
 * Nothing is downloaded and no AudioContext is created until the first user gesture.
 */
export class AudioEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private noiseGain: GainNode | null = null;
  private noiseFilter: BiquadFilterNode | null = null;
  private muted = false;
  private lastActive = false;
  private lastSpeed = -1;
  private lastUpdate = 0;

  ensure(): void {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') void this.ctx.resume();
      return;
    }
    const Ctor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return;

    const ctx = new Ctor();
    const master = ctx.createGain();
    master.gain.value = this.muted ? 0 : 1;
    master.connect(ctx.destination);

    const length = Math.floor(ctx.sampleRate * 2);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1100;
    filter.Q.value = 0.7;

    const gain = ctx.createGain();
    gain.gain.value = 0;

    source.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    source.start();

    this.ctx = ctx;
    this.master = master;
    this.noiseGain = gain;
    this.noiseFilter = filter;
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(muted ? 0 : 1, this.ctx.currentTime, 0.02);
    }
  }

  /** Follow the scrub: on/off plus pointer speed, throttled so we don't spam automation events. */
  setScrubbing(active: boolean, speed: number): void {
    if (!this.ctx || !this.noiseGain || !this.noiseFilter) return;
    const now = performance.now();
    if (active === this.lastActive && Math.abs(speed - this.lastSpeed) < 120 && now - this.lastUpdate < 90) return;
    this.lastActive = active;
    this.lastSpeed = speed;
    this.lastUpdate = now;

    const t = this.ctx.currentTime;
    const level = active ? 0.035 + Math.min(speed, 1200) * 0.000055 : 0;
    this.noiseGain.gain.setTargetAtTime(level, t, 0.035);
    this.noiseFilter.frequency.setTargetAtTime(700 + Math.min(speed, 1400) * 0.7, t, 0.05);
  }

  /** Short two-note blip when buying an upgrade. */
  purchase(): void {
    const ctx = this.ctx;
    const master = this.master;
    if (!ctx || !master || this.muted) return;
    const t0 = ctx.currentTime + 0.01;
    [660, 990].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = freq;
      const start = t0 + i * 0.08;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.14, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.22);
      osc.connect(gain);
      gain.connect(master);
      osc.start(start);
      osc.stop(start + 0.25);
    });
  }

  /** Winning arpeggio. */
  chime(): void {
    const ctx = this.ctx;
    const master = this.master;
    if (!ctx || !master || this.muted) return;
    const t0 = ctx.currentTime + 0.03;
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = i >= 3 ? 'sine' : 'triangle';
      osc.frequency.value = freq;
      const start = t0 + i * 0.085;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.2, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.7);
      osc.connect(gain);
      gain.connect(master);
      osc.start(start);
      osc.stop(start + 0.75);
    });
  }
}
