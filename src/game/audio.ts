class SoundEngine {
  private ctx: AudioContext | null = null;
  private enabled = true;

  public setEnabled(enabled: boolean) {
    this.enabled = enabled;
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public unlock() {
    if (typeof window === 'undefined') return;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  private getCtx(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  /** Soft mechanical click on button/hover interactions */
  public playTick() {
    const ctx = this.getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(620, now);
    osc.frequency.exponentialRampToValueAtTime(340, now + 0.03);
    gain.gain.setValueAtTime(0.035, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.035);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.04);
  }

  /** Tactile crate lift/drop scaled by weight + ascending pentatonic streak note */
  public playPop(weight: number, streak: number, wasGreedy: boolean) {
    const ctx = this.getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;

    // 1. Low magnetic thump scaled softly by weight
    const thumpOsc = ctx.createOscillator();
    const thumpGain = ctx.createGain();
    const baseFreq = Math.max(85, 165 - Math.min(weight, 50) * 1.4);
    thumpOsc.type = 'sine';
    thumpOsc.frequency.setValueAtTime(baseFreq * 1.4, now);
    thumpOsc.frequency.exponentialRampToValueAtTime(baseFreq * 0.55, now + 0.11);
    thumpGain.gain.setValueAtTime(0.14, now);
    thumpGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.13);
    thumpOsc.connect(thumpGain);
    thumpGain.connect(ctx.destination);
    thumpOsc.start(now);
    thumpOsc.stop(now + 0.14);

    if (wasGreedy) {
      // 2. Crisp harmonic chime on greedy move (pentatonic climb)
      const scale = [392.0, 440.0, 493.88, 587.33, 659.25, 783.99, 880.0];
      const note = scale[Math.min(Math.max(0, streak - 1), scale.length - 1)];
      const chime = ctx.createOscillator();
      const chimeGain = ctx.createGain();
      chime.type = 'triangle';
      chime.frequency.setValueAtTime(note, now + 0.035);
      chimeGain.gain.setValueAtTime(0.0001, now);
      chimeGain.gain.linearRampToValueAtTime(0.075, now + 0.05);
      chimeGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
      chime.connect(chimeGain);
      chimeGain.connect(ctx.destination);
      chime.start(now);
      chime.stop(now + 0.26);
    } else {
      // 2. Muted wooden knock warning for non-greedy move
      const knock = ctx.createOscillator();
      const knockGain = ctx.createGain();
      knock.type = 'sawtooth';
      knock.frequency.setValueAtTime(195, now + 0.02);
      knock.frequency.exponentialRampToValueAtTime(125, now + 0.14);
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(480, now);
      knockGain.gain.setValueAtTime(0.07, now + 0.02);
      knockGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
      knock.connect(filter);
      filter.connect(knockGain);
      knockGain.connect(ctx.destination);
      knock.start(now + 0.02);
      knock.stop(now + 0.2);
    }
  }

  public playUndo() {
    const ctx = this.getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(300, now);
    osc.frequency.exponentialRampToValueAtTime(480, now + 0.1);
    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.13);
  }

  public playHint() {
    const ctx = this.getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    [523.25, 659.25].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.065);
      gain.gain.setValueAtTime(0.055, now + idx * 0.065);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.065 + 0.2);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.065);
      osc.stop(now + idx * 0.065 + 0.22);
    });
  }

  /** Rich equilibrium lock chord (major 9th bell shimmer) */
  public playSuccess(isZeroOptimal: boolean) {
    const ctx = this.getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const chord = isZeroOptimal
      ? [293.66, 369.99, 440.0, 587.33] // Clean D major resolution for zero-sum discovery
      : [261.63, 329.63, 392.0, 493.88, 587.33]; // Luminous Cmaj9

    chord.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx % 2 === 0 ? 'triangle' : 'sine';
      const t = now + idx * 0.055;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.075, t + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.85);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.9);
    });
  }

  public playMissedOptimal() {
    const ctx = this.getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    [329.63, 277.18].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const t = now + idx * 0.14;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.07, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.32);
    });
  }
}

export const soundEngine = new SoundEngine();
