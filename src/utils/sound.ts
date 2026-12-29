// Efek suara disintesis dengan Web Audio API: tanpa file audio eksternal.
// AudioContext hanya dibuat dari aksi pengguna (klik tombol), sesuai kebijakan autoplay browser.

type SoundName = 'type' | 'startup' | 'glitch' | 'lightning' | 'click';

export class SoundEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private volume = 0.4;
  enabled = false;

  /** Dipanggil dari event klik pengguna. */
  async enable(): Promise<void> {
    if (!this.ctx) {
      const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new Ctor();
      this.master = this.ctx.createGain();
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') await this.ctx.resume();
    this.enabled = true;
    this.applyVolume();
  }

  disable(): void {
    this.enabled = false;
  }

  setVolume(v: number): void {
    this.volume = Math.min(1, Math.max(0, v));
    this.applyVolume();
  }

  getVolume(): number {
    return this.volume;
  }

  private applyVolume(): void {
    if (this.master) this.master.gain.value = this.enabled ? this.volume : 0;
  }

  play(name: SoundName): void {
    if (!this.enabled || !this.ctx || !this.master) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const out = this.master;
    const tone = (freq: number, dur: number, type: OscillatorType, gain: number, sweepTo?: number) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t);
      if (sweepTo) osc.frequency.exponentialRampToValueAtTime(sweepTo, t + dur);
      g.gain.setValueAtTime(gain, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(g).connect(out);
      osc.start(t);
      osc.stop(t + dur);
    };
    const noise = (dur: number, gain: number) => {
      const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
      const src = ctx.createBufferSource();
      const g = ctx.createGain();
      src.buffer = buf;
      g.gain.value = gain;
      src.connect(g).connect(out);
      src.start(t);
    };
    switch (name) {
      case 'type':
        tone(1200 + Math.random() * 400, 0.03, 'square', 0.05);
        break;
      case 'click':
        tone(880, 0.05, 'triangle', 0.12);
        break;
      case 'startup':
        tone(220, 0.6, 'sawtooth', 0.08, 880);
        break;
      case 'glitch':
        noise(0.12, 0.25);
        tone(300, 0.12, 'square', 0.05, 60);
        break;
      case 'lightning':
        noise(0.5, 0.35);
        tone(90, 0.5, 'sawtooth', 0.12, 30);
        break;
    }
  }
}

export const soundEngine = new SoundEngine();
