import { SoundEffectPreset } from '../types';

export interface PlayTrackOptions {
  volume?: number; // 0 to 1
  startOffsetSec?: number;
  effect?: SoundEffectPreset;
}

interface SongPattern {
  melody: number[]; // frequency multipliers (0 = rest)
  bass: number[]; // bass ratios (0 = rest)
  wave: OscillatorType;
  formantHz: number;
  kickSteps: number[]; // steps out of 16
  snareSteps: number[]; // steps out of 16
}

const SONG_PATTERNS: Record<string, SongPattern> = {
  godly: {
    // Warm soulful Afropop singing melody
    melody: [1, 0, 1.25, 1.5, 1.33, 0, 1.25, 1, 1.125, 0, 1.25, 1.5, 1.66, 1.5, 1.25, 0],
    bass: [0.5, 0, 0, 0.5, 0.375, 0, 0, 0.375, 0.44, 0, 0, 0.44, 0.375, 0, 0.5, 0],
    wave: 'triangle',
    formantHz: 1450,
    kickSteps: [0, 3, 6, 8, 11, 14],
    snareSteps: [4, 12],
  },
  dj_kg_mix: {
    // High-energy Singeli / Amapiano DJ mix groove
    melody: [1, 1.5, 1.33, 1.5, 2, 0, 1.78, 1.5, 1.33, 1.5, 1.2, 1.33, 1.5, 0, 1.78, 2],
    bass: [0.5, 0, 0.5, 0.66, 0.5, 0, 0.75, 0, 0.44, 0, 0.44, 0.6, 0.5, 0.66, 0.5, 0],
    wave: 'sawtooth',
    formantHz: 2100,
    kickSteps: [0, 2, 4, 6, 8, 10, 12, 14],
    snareSteps: [2, 6, 10, 14],
  },
  gods_plan: {
    // Moody melodic trap hook
    melody: [1.5, 0, 1.33, 1.2, 0, 1, 1.2, 0, 1.5, 0, 1.78, 1.5, 1.33, 0, 1.2, 1],
    bass: [0.5, 0, 0, 0.5, 0, 0, 0.375, 0, 0.4, 0, 0, 0.4, 0, 0, 0.45, 0],
    wave: 'triangle',
    formantHz: 1200,
    kickSteps: [0, 3, 8, 10, 14],
    snareSteps: [4, 12],
  },
  zego_milly: {
    // Bouncy upbeat viral hook
    melody: [1.2, 1.5, 0, 1.8, 1.5, 1.2, 1.33, 0, 1.5, 1.8, 2, 0, 1.8, 1.5, 1.33, 1.2],
    bass: [0.5, 0, 0.5, 0, 0.66, 0, 0.5, 0.6, 0.45, 0, 0.45, 0, 0.6, 0, 0.5, 0],
    wave: 'sawtooth',
    formantHz: 1850,
    kickSteps: [0, 4, 7, 8, 12, 15],
    snareSteps: [4, 12],
  },
  bless_alone: {
    // Smooth emotional Afrobeats singing hook
    melody: [1, 1.125, 1.25, 0, 1.5, 1.33, 1.25, 0, 1.125, 1.25, 1.5, 0, 1.33, 1.25, 1, 0],
    bass: [0.5, 0, 0, 0.5, 0.375, 0, 0, 0, 0.44, 0, 0, 0.44, 0.375, 0, 0.5, 0],
    wave: 'sine',
    formantHz: 1350,
    kickSteps: [0, 3, 8, 11],
    snareSteps: [4, 12],
  },
  j_killer: {
    // Dark heavy Phonk / Drill synth hook
    melody: [1, 0, 1.06, 1.2, 1.5, 0, 1.42, 1.2, 1, 1.06, 1.2, 0, 1.6, 1.5, 1.2, 1.06],
    bass: [0.35, 0.35, 0, 0.35, 0.4, 0, 0.35, 0, 0.35, 0.35, 0, 0.42, 0.35, 0, 0.3, 0],
    wave: 'sawtooth',
    formantHz: 1650,
    kickSteps: [0, 3, 6, 8, 11, 13],
    snareSteps: [4, 12],
  },
};

function resolvePattern(id: string): SongPattern {
  const norm = id.toLowerCase().replace(/[^a-z0-9]/g, '');
  if (norm.includes('godly')) return SONG_PATTERNS.godly;
  if (norm.includes('djkgmix') || norm.includes('motobike')) return SONG_PATTERNS.dj_kg_mix;
  if (norm.includes('godsplan') || norm.includes('girlwalking') || norm.includes('girldress'))
    return SONG_PATTERNS.gods_plan;
  if (norm.includes('zegomilly') || norm.includes('quotetext')) return SONG_PATTERNS.zego_milly;
  if (norm.includes('blessalone') || norm.includes('greyface')) return SONG_PATTERNS.bless_alone;
  if (norm.includes('jkiller')) return SONG_PATTERNS.j_killer;

  return {
    melody: [1, 0, 1.2, 1.33, 1.5, 0, 1.33, 1.2, 1, 1.2, 1.5, 0, 1.8, 1.5, 1.33, 0],
    bass: [0.5, 0, 0, 0.5, 0.375, 0, 0, 0.375, 0.5, 0, 0, 0.5, 0.4, 0, 0.5, 0],
    wave: 'triangle',
    formantHz: 1600,
    kickSteps: [0, 4, 8, 12],
    snareSteps: [4, 12],
  };
}

// Hybrid audio engine with instant multi-voice singing synth, zero-overlap fast switching, and HTMLAudio support.
class SoundEngine {
  private ctx: AudioContext | null = null;
  private trackGain: GainNode | null = null;
  private timer: number | null = null;
  private activeId: string | null = null;
  private audioEl: HTMLAudioElement | null = null;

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

  public unlock() {
    this.ensureContext();
  }

  public playTrack(
    id: string,
    bpm: number,
    baseFreq: number,
    audioUrl?: string,
    options?: PlayTrackOptions
  ) {
    this.stop();
    this.activeId = id;

    const vol = Math.max(0, Math.min(1, options?.volume ?? 0.85));
    const effect: SoundEffectPreset = options?.effect || 'none';
    const startSec = Math.max(0, options?.startOffsetSec ?? 0);

    if (vol <= 0.01) {
      return;
    }

    if (audioUrl && typeof Audio !== 'undefined') {
      try {
        const audio = new Audio(audioUrl);
        audio.loop = true;
        audio.volume = vol;
        audio.playbackRate = effect === 'chipmunk' ? 1.45 : effect === 'deep' ? 0.72 : 1.0;
        if (startSec > 0) {
          audio.addEventListener(
            'loadedmetadata',
            () => {
              if (audio.duration && startSec < audio.duration) {
                audio.currentTime = startSec;
              }
            },
            { once: true }
          );
        }
        this.audioEl = audio;
        audio.play().catch(() => {
          if (this.activeId === id) {
            this.startSynthLoop(id, bpm, baseFreq, vol, effect);
          }
        });
        return;
      } catch {
        // Fallback to synth loop
      }
    }

    this.startSynthLoop(id, bpm, baseFreq, vol, effect);
  }

  public playBeat(id: string, bpm: number, baseFreq: number) {
    this.playTrack(id, bpm, baseFreq);
  }

  public setVolume(vol: number) {
    const clamped = Math.max(0, Math.min(1, vol));
    if (this.audioEl) {
      this.audioEl.volume = clamped;
    }
    if (this.trackGain && this.ctx) {
      this.trackGain.gain.setTargetAtTime(clamped, this.ctx.currentTime, 0.02);
    }
  }

  private startSynthLoop(
    id: string,
    bpm: number,
    baseFreq: number,
    vol: number,
    effect: SoundEffectPreset
  ) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const bus = ctx.createGain();
    bus.gain.setValueAtTime(vol, ctx.currentTime);
    bus.connect(ctx.destination);
    this.trackGain = bus;

    const pattern = resolvePattern(id);
    const pitchFactor =
      effect === 'chipmunk' ? 1.55 : effect === 'deep' ? 0.62 : effect === 'robot' ? 0.88 : 1;
    const tempoFactor = effect === 'chipmunk' ? 0.78 : effect === 'deep' ? 1.18 : 1;
    // 16th-note step duration
    const stepMs = Math.max(95, Math.round((60 / Math.max(60, bpm)) * 250 * tempoFactor));
    let step = 0;

    const playVocalLead = (freq: number, delaySec: number, peak: number) => {
      if (!this.ctx || !this.trackGain || this.activeId !== id) return;
      const now = this.ctx.currentTime + delaySec;
      const dur = (stepMs / 1000) * 1.35;

      const osc = this.ctx.createOscillator();
      const harm = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const vibrato = this.ctx.createOscillator();
      const vibGain = this.ctx.createGain();
      const env = this.ctx.createGain();

      osc.type = effect === 'robot' ? 'sawtooth' : pattern.wave;
      osc.frequency.setValueAtTime(freq, now);
      harm.type = 'triangle';
      harm.frequency.setValueAtTime(freq * 2, now);

      // Gentle vocal vibrato
      vibrato.frequency.setValueAtTime(5.4, now);
      vibGain.gain.setValueAtTime(freq * 0.012, now);
      vibrato.connect(vibGain);
      vibGain.connect(osc.frequency);

      // Formant vowel filter
      filter.type = 'lowpass';
      filter.Q.setValueAtTime(3.2, now);
      filter.frequency.setValueAtTime(pattern.formantHz * 0.75, now);
      filter.frequency.exponentialRampToValueAtTime(pattern.formantHz * 1.25, now + dur * 0.45);

      const harmGain = this.ctx.createGain();
      harmGain.gain.setValueAtTime(0.28, now);

      env.gain.setValueAtTime(0.001, now);
      env.gain.exponentialRampToValueAtTime(Math.max(0.006, peak), now + 0.02);
      env.gain.exponentialRampToValueAtTime(0.001, now + dur);

      osc.connect(filter);
      harm.connect(harmGain);
      harmGain.connect(filter);
      filter.connect(env);
      env.connect(bus);

      osc.start(now);
      harm.start(now);
      vibrato.start(now);
      osc.stop(now + dur + 0.02);
      harm.stop(now + dur + 0.02);
      vibrato.stop(now + dur + 0.02);
    };

    const playBass = (freq: number) => {
      if (!this.ctx || this.activeId !== id) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const env = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      env.gain.setValueAtTime(0.001, now);
      env.gain.exponentialRampToValueAtTime(0.18, now + 0.015);
      env.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      osc.connect(env);
      env.connect(bus);
      osc.start(now);
      osc.stop(now + 0.26);
    };

    const triggerStep = () => {
      if (!this.ctx || this.activeId !== id) return;
      const now = this.ctx.currentTime;
      const idx = step % 16;

      const melMult = pattern.melody[idx];
      if (melMult > 0) {
        const noteFreq = baseFreq * melMult * pitchFactor;
        playVocalLead(noteFreq, 0, 0.14);
        if (effect === 'echo') {
          playVocalLead(noteFreq, 0.14, 0.065);
        }
      }

      const bassMult = pattern.bass[idx];
      if (bassMult > 0) {
        playBass(baseFreq * bassMult * pitchFactor);
      }

      if (pattern.kickSteps.includes(idx)) {
        const kick = this.ctx.createOscillator();
        const kGain = this.ctx.createGain();
        kick.type = effect === 'robot' ? 'square' : 'sine';
        kick.frequency.setValueAtTime(132 * pitchFactor, now);
        kick.frequency.exponentialRampToValueAtTime(42 * pitchFactor, now + 0.13);
        kGain.gain.setValueAtTime(0.22, now);
        kGain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
        kick.connect(kGain);
        kGain.connect(bus);
        kick.start(now);
        kick.stop(now + 0.16);
      }

      if (pattern.snareSteps.includes(idx)) {
        // Crisp clap / hi-hat snap
        const snap = this.ctx.createOscillator();
        const sGain = this.ctx.createGain();
        snap.type = 'triangle';
        snap.frequency.setValueAtTime(480 * pitchFactor, now);
        snap.frequency.exponentialRampToValueAtTime(160 * pitchFactor, now + 0.06);
        sGain.gain.setValueAtTime(0.08, now);
        sGain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
        snap.connect(sGain);
        sGain.connect(bus);
        snap.start(now);
        snap.stop(now + 0.09);
      }

      step += 1;
    };

    triggerStep();
    this.timer = window.setInterval(triggerStep, stepMs);
  }

  public stop() {
    this.activeId = null;
    if (this.timer !== null) {
      window.clearInterval(this.timer);
      this.timer = null;
    }
    if (this.trackGain) {
      try {
        this.trackGain.disconnect();
      } catch {
        // ignore
      }
      this.trackGain = null;
    }
    if (this.audioEl) {
      try {
        this.audioEl.pause();
        this.audioEl.currentTime = 0;
      } catch {
        // ignore
      }
      this.audioEl = null;
    }
  }

  public isPlaying(id: string): boolean {
    return this.activeId === id;
  }
}

export const soundEngine = new SoundEngine();
