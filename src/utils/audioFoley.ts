/**
 * Built-in dreamy birthday music-box & soft piano soundtrack + subtle foley.
 * Loops automatically across the whole experience once unlocked by the first
 * user tap/click (browser autoplay policy). Zero external audio files needed.
 */
class BirthdayAudioEngine {
  private ctx: AudioContext | null = null;
  private enabled = true;
  private loopRunning = false;
  private loopTimer: number | null = null;
  private stepIndex = 0;

  private ensureContext(): AudioContext | null {
    if (!this.enabled) return null;
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  /**
   * Called on the first user gesture anywhere on the page to satisfy
   * browser autoplay policies and begin the background soundtrack automatically.
   */
  public unlockAndStart(): boolean {
    if (!this.enabled) return false;
    this.ensureContext();
    return true;
  }

  public toggle(): boolean {
    this.enabled = !this.enabled;
    if (this.enabled) {
      this.ensureContext();
    } else {
      this.stopBackgroundLoop();
    }
    return this.enabled;
  }

  /** Full gentle Happy Birthday lullaby arrangement in C major (melody + warm chord) */
  private readonly score: Array<{
    note: number;
    chord?: number[];
    durBeats: number;
  }> = [
    // Phrase 1: Happy birthday to you
    { note: 392.0, durBeats: 0.75 }, // G4
    { note: 392.0, durBeats: 0.45 }, // G4
    { note: 440.0, chord: [261.63, 329.63], durBeats: 1.1 }, // A4 (C)
    { note: 392.0, durBeats: 1.0 }, // G4
    { note: 523.25, chord: [261.63, 329.63], durBeats: 1.05 }, // C5 (C)
    { note: 493.88, chord: [246.94, 293.66], durBeats: 2.0 }, // B4 (G)

    // Phrase 2: Happy birthday to you
    { note: 392.0, durBeats: 0.75 }, // G4
    { note: 392.0, durBeats: 0.45 }, // G4
    { note: 440.0, chord: [246.94, 293.66], durBeats: 1.1 }, // A4 (G)
    { note: 392.0, durBeats: 1.0 }, // G4
    { note: 587.33, chord: [246.94, 349.23], durBeats: 1.05 }, // D5 (G7)
    { note: 523.25, chord: [261.63, 329.63], durBeats: 2.0 }, // C5 (C)

    // Phrase 3: Happy birthday dear Tithi
    { note: 392.0, durBeats: 0.75 }, // G4
    { note: 392.0, durBeats: 0.45 }, // G4
    { note: 783.99, chord: [261.63, 329.63, 392.0], durBeats: 1.1 }, // G5 (C)
    { note: 659.25, durBeats: 1.0 }, // E5
    { note: 523.25, chord: [261.63, 349.23], durBeats: 1.0 }, // C5 (F)
    { note: 493.88, durBeats: 1.0 }, // B4
    { note: 440.0, chord: [220.0, 261.63, 349.23], durBeats: 1.8 }, // A4 (F)

    // Phrase 4: Happy birthday to you
    { note: 698.46, durBeats: 0.75 }, // F5
    { note: 698.46, durBeats: 0.45 }, // F5
    { note: 659.25, chord: [261.63, 329.63], durBeats: 1.1 }, // E5 (C)
    { note: 523.25, durBeats: 1.0 }, // C5
    { note: 587.33, chord: [246.94, 293.66], durBeats: 1.05 }, // D5 (G)
    { note: 523.25, chord: [261.63, 329.63, 392.0], durBeats: 2.8 }, // C5 (C)

    // Soft dreamy interlude arpeggio before repeating
    { note: 329.63, chord: [220.0, 261.63], durBeats: 0.9 }, // E4 (Am)
    { note: 392.0, durBeats: 0.9 }, // G4
    { note: 523.25, durBeats: 1.2 }, // C5
    { note: 440.0, chord: [174.61, 261.63], durBeats: 0.9 }, // A4 (F)
    { note: 523.25, durBeats: 0.9 }, // C5
    { note: 493.88, chord: [196.0, 293.66], durBeats: 1.9 }, // B4 (G)
  ];

  private startBackgroundLoop(): void {
    if (this.loopRunning || !this.enabled) return;
    this.loopRunning = true;
    const scheduleNext = () => {
      if (!this.loopRunning || !this.enabled) return;
      const item = this.score[this.stepIndex];
      const beatMs = 430;
      const durSec = Math.max(0.55, (item.durBeats * beatMs) / 1000 + 0.55);

      // Lead music-box bell voice
      this.playMusicBoxNote(item.note, 0.055, durSec);
      // Soft octave sparkle overtone
      this.playSoftChime(item.note * 2, 0.014, durSec * 0.65);
      // Warm soft pad chord underneath
      if (item.chord) {
        item.chord.forEach((f) => {
          this.playWarmPad(f, 0.022, durSec * 1.35);
        });
      }

      this.stepIndex = (this.stepIndex + 1) % this.score.length;
      this.loopTimer = window.setTimeout(scheduleNext, item.durBeats * beatMs);
    };

    scheduleNext();
  }

  public stopBackgroundLoop(): void {
    this.loopRunning = false;
    if (this.loopTimer !== null) {
      window.clearTimeout(this.loopTimer);
      this.loopTimer = null;
    }
  }

  public playBowRelease(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(175, now);
    osc.frequency.exponentialRampToValueAtTime(92, now + 0.24);
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.3);

    const bufferSize = Math.floor(ctx.sampleRate * 0.22);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(900, now);
    filter.frequency.exponentialRampToValueAtTime(2200, now + 0.18);
    filter.Q.value = 1.6;
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.07, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(ctx.destination);
    noise.start(now);
  }

  public playHeartHit(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      window.setTimeout(() => {
        this.playSoftChime(freq, 0.055, 1.0);
      }, i * 38);
    });
  }

  public playFlood(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(290, now + 0.48);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.07, now + 0.15);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.72);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.75);
  }

  public playBloomMelody(): void {
    // Background music is handled by the embedded YouTube player
  }

  public playPop(): void {
    this.playSoftChime(660 + Math.random() * 180, 0.04, 0.22);
  }

  public playMatch(): void {
    this.playSoftChime(587.33, 0.05, 0.35);
    window.setTimeout(() => this.playSoftChime(880, 0.055, 0.5), 90);
  }

  public playBlowOut(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const bufferSize = Math.floor(ctx.sampleRate * 0.28);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.sin((i / bufferSize) * Math.PI);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1100, now);
    filter.frequency.exponentialRampToValueAtTime(280, now + 0.28);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.07, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);
  }

  public playCelebration(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((freq, i) => {
      window.setTimeout(() => {
        this.playSoftChime(freq, 0.055, 0.9);
      }, i * 85);
    });
  }

  public stopMelody(): void {
    this.stopBackgroundLoop();
  }

  private playMusicBoxNote(freq: number, volume: number, duration: number): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2400, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.05);
  }

  private playWarmPad(freq: number, volume: number, duration: number): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.14);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.06);
  }

  private playSoftChime(freq: number, volume: number, duration: number): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.04);
  }
}

export const birthdayAudio = new BirthdayAudioEngine();
