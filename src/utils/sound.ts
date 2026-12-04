// Lightweight Web Audio API sound effects (no external audio assets required)

class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;

  setMuted(muted: boolean) {
    this.muted = muted;
  }

  isMuted(): boolean {
    return this.muted;
  }

  private getContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.08,
    delay = 0
  ) {
    const ctx = this.getContext();
    if (!ctx) return;

    const startTime = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.exponentialRampToValueAtTime(volume, startTime + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  }

  playClick() {
    this.playTone(540, 0.06, 'sine', 0.05);
  }

  playTick() {
    this.playTone(880, 0.045, 'triangle', 0.035);
  }

  playCorrect(streak = 1) {
    const base = Math.min(523.25 * Math.pow(1.04, Math.max(0, streak - 1)), 740);
    this.playTone(base, 0.14, 'triangle', 0.08, 0);
    this.playTone(base * 1.25, 0.18, 'triangle', 0.085, 0.07);
    this.playTone(base * 1.5, 0.24, 'sine', 0.09, 0.14);
  }

  playWrong() {
    this.playTone(230, 0.18, 'sawtooth', 0.055, 0);
    this.playTone(175, 0.26, 'sawtooth', 0.05, 0.11);
  }

  playVictory() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.26, 'triangle', 0.085, idx * 0.09);
    });
  }

  playPurchase() {
    this.playTone(659.25, 0.12, 'triangle', 0.075, 0);
    this.playTone(880, 0.2, 'sine', 0.085, 0.08);
  }

  playPowerUp() {
    this.playTone(440, 0.1, 'sine', 0.07, 0);
    this.playTone(587.33, 0.12, 'sine', 0.075, 0.05);
    this.playTone(880, 0.18, 'triangle', 0.08, 0.1);
  }

  playFreeze() {
    this.playTone(987.77, 0.18, 'sine', 0.07, 0);
    this.playTone(1318.5, 0.28, 'sine', 0.06, 0.07);
  }
}

export const soundEngine = new SoundEngine();
