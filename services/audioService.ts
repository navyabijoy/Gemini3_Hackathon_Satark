// Simple oscillator based alarm to avoid external dependencies
class AudioService {
  private ctx: AudioContext | null = null;
  private osc: OscillatorNode | null = null;
  private gain: GainNode | null = null;

  private getContext() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    return this.ctx;
  }

  public playAlarm() {
    const ctx = this.getContext();
    if (this.osc) return; // Already playing

    this.osc = ctx.createOscillator();
    this.gain = ctx.createGain();

    this.osc.connect(this.gain);
    this.gain.connect(ctx.destination);

    this.osc.type = 'sawtooth';
    this.osc.frequency.setValueAtTime(440, ctx.currentTime);
    this.osc.frequency.linearRampToValueAtTime(880, ctx.currentTime + 0.5);
    
    // LFO for Siren effect
    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = 2; // 2Hz siren
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 200; // Frequency range
    lfo.connect(lfoGain);
    lfoGain.connect(this.osc.frequency);
    lfo.start();

    this.gain.gain.setValueAtTime(0.5, ctx.currentTime);
    this.osc.start();
  }

  public stopAlarm() {
    if (this.osc) {
      try {
        this.osc.stop();
        this.osc.disconnect();
      } catch (e) {
        console.error("Error stopping oscillator", e);
      }
      this.osc = null;
    }
  }

  public playBeep() {
    const ctx = this.getContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    
    osc.type = 'sine';
    osc.frequency.value = 880;
    gain.gain.setValueAtTime(0.1, ctx.currentTime);
    
    osc.start();
    osc.stop(ctx.currentTime + 0.2);
  }
}

export const audioService = new AudioService();