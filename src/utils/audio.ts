// Optional user-controlled Web Audio road-trip synthesizer + local audio file support.
// Never autoplays on page load.

class RoadtripAudioEngine {
  private ctx: AudioContext | null = null;
  private isSynthPlaying = false;
  private loopTimer: number | null = null;
  private step = 0;
  private customAudio: HTMLAudioElement | null = null;
  private customUrl: string | null = null;
  private listeners: Set<() => void> = new Set();

  public subscribe(fn: () => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  private notify() {
    this.listeners.forEach((fn) => fn());
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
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

  public getIsPlaying(): boolean {
    if (this.customAudio && this.customUrl) {
      return !this.customAudio.paused;
    }
    return this.isSynthPlaying;
  }

  public hasCustomTrack(): boolean {
    return Boolean(this.customUrl);
  }

  public loadCustomFile(file: File): string {
    this.stop();
    if (this.customUrl) {
      URL.revokeObjectURL(this.customUrl);
    }
    const url = URL.createObjectURL(file);
    this.customUrl = url;
    this.customAudio = new Audio(url);
    this.customAudio.loop = true;
    this.customAudio.onended = () => this.notify();
    this.customAudio.onpause = () => this.notify();
    this.customAudio.onplay = () => this.notify();
    this.notify();
    return file.name;
  }

  public clearCustomTrack() {
    this.stop();
    if (this.customUrl) {
      URL.revokeObjectURL(this.customUrl);
    }
    this.customAudio = null;
    this.customUrl = null;
    this.notify();
  }

  public togglePlayback(): boolean {
    if (this.customAudio && this.customUrl) {
      if (this.customAudio.paused) {
        this.customAudio.play().catch(() => {});
      } else {
        this.customAudio.pause();
      }
      this.notify();
      return !this.customAudio.paused;
    }

    if (this.isSynthPlaying) {
      this.stopSynth();
    } else {
      this.startSynth();
    }
    this.notify();
    return this.isSynthPlaying;
  }

  public stop() {
    if (this.customAudio) {
      this.customAudio.pause();
      this.customAudio.currentTime = 0;
    }
    this.stopSynth();
    this.notify();
  }

  private startSynth() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.isSynthPlaying = true;
    // Warm tropical major-7th lo-fi roadtrip chord progression (Fmaj7 - G6 - Em7 - Am7)
    const chords = [
      [174.61, 220.0, 261.63, 329.63],
      [196.0, 246.94, 293.66, 329.63],
      [164.81, 196.0, 246.94, 293.66],
      [220.0, 261.63, 329.63, 392.0],
    ];
    const melody = [523.25, 659.25, 587.33, 440.0, 523.25, 659.25, 783.99, 659.25];

    const tick = () => {
      if (!this.isSynthPlaying || !this.ctx) return;
      const now = this.ctx.currentTime;
      const chordIdx = Math.floor(this.step / 4) % chords.length;

      // Soft warm chord pad on beat 0 of bar
      if (this.step % 4 === 0) {
        chords[chordIdx].forEach((freq) => {
          if (!this.ctx) return;
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, now);
          gain.gain.setValueAtTime(0.001, now);
          gain.gain.linearRampToValueAtTime(0.032, now + 0.08);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 1.35);
          osc.connect(gain);
          gain.connect(this.ctx.destination);
          osc.start(now);
          osc.stop(now + 1.4);
        });
      }

      // Gentle marimba-like coastal pluck
      const melFreq = melody[this.step % melody.length];
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(melFreq, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.04, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.36);

      this.step += 1;
    };

    tick();
    this.loopTimer = window.setInterval(tick, 420);
  }

  public playKeycardUnlockChime() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const notes = [880, 1174.66, 1396.91]; // A5 -> D6 -> F6 crisp boutique chime
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + i * 0.075);
        gain.gain.setValueAtTime(0.001, now + i * 0.075);
        gain.gain.linearRampToValueAtTime(0.09, now + i * 0.075 + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.075 + 0.35);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.075);
        osc.stop(now + i * 0.075 + 0.38);
      });
    } catch {
      // Audio context guard
    }
  }

  private stopSynth() {
    this.isSynthPlaying = false;
    if (this.loopTimer !== null) {
      clearInterval(this.loopTimer);
      this.loopTimer = null;
    }
  }
}

export const roadtripAudio = new RoadtripAudioEngine();
