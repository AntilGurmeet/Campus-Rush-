export class GameAudio {
  private ctx: AudioContext | null = null;
  private muted = false;

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
  }

  public unlock(): void {
    if (typeof window === 'undefined') return;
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
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.08,
    delay = 0,
    endFreq?: number,
  ): void {
    if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
    try {
      const now = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq !== undefined) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
      }
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(volume, now + 0.014);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch {
      // Ignore restricted browser audio errors
    }
  }

  public playStart(): void {
    this.unlock();
    this.playTone(523.25, 0.11, 'triangle', 0.08, 0);
    this.playTone(659.25, 0.14, 'triangle', 0.08, 0.08);
  }

  public playOpenTask(): void {
    this.unlock();
    this.playTone(392, 0.08, 'sine', 0.06, 0);
    this.playTone(587.33, 0.1, 'sine', 0.06, 0.05);
  }

  public playTap(): void {
    this.unlock();
    this.playTone(660, 0.045, 'triangle', 0.055, 0);
  }

  public playSimonTone(index: number): void {
    this.unlock();
    const notes = [261.63, 293.66, 329.63, 349.23, 392.0, 440.0, 493.88, 523.25, 587.33];
    this.playTone(notes[index % notes.length], 0.16, 'sine', 0.08, 0);
  }

  public playWireSnap(): void {
    this.unlock();
    this.playTone(540, 0.07, 'triangle', 0.07, 0, 860);
  }

  public playCardSuccess(): void {
    this.unlock();
    this.playTone(880, 0.09, 'sine', 0.07, 0);
    this.playTone(1318.5, 0.18, 'sine', 0.07, 0.09);
  }

  public playError(): void {
    this.unlock();
    this.playTone(210, 0.12, 'sawtooth', 0.045, 0, 145);
  }

  public playTaskComplete(): void {
    this.playTone(523.25, 0.12, 'triangle', 0.085, 0);
    this.playTone(783.99, 0.15, 'sine', 0.085, 0.08);
    this.playTone(1046.5, 0.24, 'sine', 0.065, 0.16);
  }

  public playUnlockFinal(): void {
    this.playTone(659.25, 0.11, 'triangle', 0.09, 0.18);
    this.playTone(783.99, 0.11, 'triangle', 0.09, 0.26);
    this.playTone(1046.5, 0.3, 'sine', 0.1, 0.34);
  }

  public playLockedBump(): void {
    this.playTone(210, 0.1, 'square', 0.04, 0, 150);
    this.playTone(165, 0.13, 'square', 0.04, 0.09, 130);
  }

  public playUrgentTick(): void {
    this.playTone(940, 0.055, 'sine', 0.045, 0, 740);
  }

  public playWin(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, idx === notes.length - 1 ? 0.44 : 0.14, 'triangle', 0.09, idx * 0.09);
    });
  }

  public playLose(): void {
    this.playTone(880, 0.14, 'triangle', 0.07, 0);
    this.playTone(880, 0.14, 'triangle', 0.07, 0.14);
    this.playTone(360, 0.26, 'sawtooth', 0.04, 0.28, 250);
  }

  public playPrincipalSpot(): void {
    this.unlock();
    this.playTone(580, 0.09, 'sawtooth', 0.055, 0, 880);
    this.playTone(880, 0.14, 'triangle', 0.065, 0.08, 690);
  }

  public playCaught(): void {
    this.unlock();
    this.playTone(340, 0.14, 'sawtooth', 0.07, 0, 220);
    this.playTone(220, 0.18, 'square', 0.055, 0.12, 140);
    this.playTone(140, 0.34, 'sawtooth', 0.06, 0.26, 95);
  }
}
