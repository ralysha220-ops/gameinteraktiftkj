// Lightweight Web Audio API sound effects (no external audio assets required)
class SoundFxManager {
  private ctx: AudioContext | null = null;
  public muted = false;

  private getCtx(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  playTone(freq: number, duration = 0.08, type: OscillatorType = 'sine', gainVal = 0.06) {
    const ctx = this.getCtx();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(gainVal, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
  }

  playInteract() {
    this.playTone(540, 0.07, 'triangle', 0.07);
    setTimeout(() => this.playTone(760, 0.09, 'triangle', 0.06), 60);
  }

  playSuccess() {
    this.playTone(523.25, 0.09, 'sine', 0.07);
    setTimeout(() => this.playTone(659.25, 0.09, 'sine', 0.07), 90);
    setTimeout(() => this.playTone(783.99, 0.16, 'sine', 0.08), 180);
  }

  playAlert() {
    this.playTone(280, 0.12, 'sawtooth', 0.05);
    setTimeout(() => this.playTone(210, 0.15, 'sawtooth', 0.05), 110);
  }
}

export const soundFx = new SoundFxManager();
