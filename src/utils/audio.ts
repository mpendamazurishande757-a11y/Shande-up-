import { SoundEffectPreset } from '../types';

export interface PlayTrackOptions {
  volume?: number; // 0 to 1
  startOffsetSec?: number;
  effect?: SoundEffectPreset;
}

// Hybrid audio engine supporting uploaded audio tracks, trim offset, volume control, and voice/sound effects.
class SoundEngine {
  private ctx: AudioContext | null = null;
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
    if (this.audioEl) {
      this.audioEl.volume = Math.max(0, Math.min(1, vol));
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

    const pitchFactor =
      effect === 'chipmunk' ? 1.55 : effect === 'deep' ? 0.62 : effect === 'robot' ? 0.88 : 1;
    const tempoFactor = effect === 'chipmunk' ? 0.78 : effect === 'deep' ? 1.18 : 1;
    const stepMs = Math.max(100, Math.round((60 / Math.max(60, bpm)) * 500 * tempoFactor));
    let step = 0;
    const scale = [1, 1.2, 1.33, 1.5, 1.8];

    const playSingleOsc = (freq: number, delaySec: number, gainPeak: number) => {
      if (!this.ctx || this.activeId !== id) return;
      const now = this.ctx.currentTime + delaySec;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type =
        effect === 'robot' ? 'sawtooth' : step % 2 === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(Math.max(0.005, gainPeak * vol), now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.24);
    };

    const triggerNote = () => {
      if (!this.ctx || this.activeId !== id) return;
      const now = this.ctx.currentTime;
      const noteFreq = baseFreq * scale[step % scale.length] * pitchFactor;

      playSingleOsc(noteFreq, 0, 0.09);
      if (effect === 'echo') {
        playSingleOsc(noteFreq, 0.16, 0.045);
      }

      if (step % 4 === 0) {
        const kick = this.ctx.createOscillator();
        const kGain = this.ctx.createGain();
        kick.type = effect === 'robot' ? 'square' : 'sine';
        kick.frequency.setValueAtTime(125 * pitchFactor, now);
        kick.frequency.exponentialRampToValueAtTime(42 * pitchFactor, now + 0.14);
        kGain.gain.setValueAtTime(Math.max(0.01, 0.14 * vol), now);
        kGain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
        kick.connect(kGain);
        kGain.connect(this.ctx.destination);
        kick.start(now);
        kick.stop(now + 0.18);
      }

      step += 1;
    };

    triggerNote();
    this.timer = window.setInterval(triggerNote, stepMs);
  }

  public stop() {
    this.activeId = null;
    if (this.timer !== null) {
      window.clearInterval(this.timer);
      this.timer = null;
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
