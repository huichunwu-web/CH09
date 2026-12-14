class SoundEngine {
  private ctx: AudioContext | null = null;
  private enabled = true;

  public setEnabled(val: boolean) {
    this.enabled = val;
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  private getContext(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    startTimeOffset = 0,
    peakGain = 0.14
  ) {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + startTimeOffset;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(peakGain, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playCorrect() {
    // Bright C5 -> E5 -> G5 ascending chime
    this.playTone(523.25, 0.14, 'triangle', 0, 0.14);
    this.playTone(659.25, 0.16, 'triangle', 0.08, 0.14);
    this.playTone(783.99, 0.28, 'sine', 0.16, 0.15);
  }

  public playWrong() {
    // Muted low double buzzer
    this.playTone(233.08, 0.16, 'sawtooth', 0, 0.07);
    this.playTone(185.0, 0.24, 'sawtooth', 0.12, 0.07);
  }

  public playFlip() {
    // Crisp soft card flip pop
    this.playTone(440, 0.06, 'sine', 0, 0.07);
    this.playTone(587.33, 0.06, 'sine', 0.03, 0.05);
  }

  public playMastered() {
    // Warm two-note confirmation
    this.playTone(587.33, 0.12, 'sine', 0, 0.1);
    this.playTone(880.0, 0.24, 'triangle', 0.08, 0.12);
  }

  public playComplete() {
    // Celebratory triad arpeggio
    this.playTone(523.25, 0.15, 'triangle', 0, 0.12);
    this.playTone(659.25, 0.15, 'triangle', 0.09, 0.12);
    this.playTone(783.99, 0.15, 'triangle', 0.18, 0.12);
    this.playTone(1046.5, 0.36, 'sine', 0.27, 0.14);
  }

  public playClick() {
    this.playTone(360, 0.04, 'sine', 0, 0.04);
  }
}

export const soundEngine = new SoundEngine();
