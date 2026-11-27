// High-Up Executive DB Command Center - Multi-Track Ambient Audio Engine
// Seamless MP3 rotation per access for the Login screen

export interface AmbientSoundscape {
  id: string;
  name: string;
  category: string;
  description: string;
  src: string;
}

export const LOGIN_SOUNDSCAPES: AmbientSoundscape[] = [
  {
    id: 'beneath_the_hull',
    name: 'Beneath The Hull',
    category: 'Deep Marine Drone',
    description: 'Bajo subacuático profundo y resonancia envolvente de casco náutico.',
    src: '/sounds/Beneath_The_Hull.mp3',
  },
  {
    id: 'sunken_liturgy',
    name: 'The Sunken Liturgy',
    category: 'Abyssal Chime',
    description: 'Armonía etérea abisal con reverberación y eco cinematográfico.',
    src: '/sounds/The_Sunken_Liturgy.mp3',
  },
  {
    id: 'submerged_prayer',
    name: 'Submerged Prayer',
    category: 'Submarine Sanctuary',
    description: 'Colchón melódico templado con atmósfera serena de inmersión total.',
    src: '/sounds/Submerged_Prayer.mp3',
  },
  {
    id: 'submerged_rite',
    name: 'The Submerged Rite',
    category: 'Oceanic Horizon',
    description: 'Pulsación ceremonial mística con barridos tonales profundos.',
    src: '/sounds/The_Submerged_Rite.mp3',
  },
  {
    id: 'commercial_horn_lament',
    name: 'Horn Lament Horizon',
    category: 'Tactical Command Drone',
    description: 'Señal acústica de largo alcance con resonancia atmosférica de comando.',
    src: '/sounds/LOGIN_AMBIENT_COMMERCIAL_HORN_LAMENT_V4.mp3',
  },
];

class SoundSynthesizer {
  private ctx: AudioContext | null = null;
  private isMuted: boolean = false;
  private ambientAudio: HTMLAudioElement | null = null;
  private ambientVolume: number = 0.35;
  private isAmbientPlaying: boolean = false;
  private fadeInterval: number | null = null;
  private currentSoundscapeIndex: number = 0;

  constructor() {
    this.initRotationIndex();
  }

  // Pick the next rotating soundscape index per session / access
  private initRotationIndex() {
    if (typeof window === 'undefined') return;
    try {
      const stored = localStorage.getItem('highup_login_sound_index');
      let nextIndex = 0;
      if (stored !== null) {
        const parsed = parseInt(stored, 10);
        if (!isNaN(parsed)) {
          nextIndex = (parsed + 1) % LOGIN_SOUNDSCAPES.length;
        }
      } else {
        // Random initial pick
        nextIndex = Math.floor(Math.random() * LOGIN_SOUNDSCAPES.length);
      }
      localStorage.setItem('highup_login_sound_index', nextIndex.toString());
      this.currentSoundscapeIndex = nextIndex;
    } catch {
      this.currentSoundscapeIndex = 0;
    }
  }

  public getCurrentSoundscape(): AmbientSoundscape {
    return LOGIN_SOUNDSCAPES[this.currentSoundscapeIndex] || LOGIN_SOUNDSCAPES[0];
  }

  public getSoundscapeIndex(): number {
    return this.currentSoundscapeIndex;
  }

  public setSoundscapeIndex(index: number) {
    if (index >= 0 && index < LOGIN_SOUNDSCAPES.length) {
      const wasPlaying = this.isAmbientPlaying;
      this.currentSoundscapeIndex = index;
      try {
        localStorage.setItem('highup_login_sound_index', index.toString());
      } catch {}

      if (this.ambientAudio) {
        this.stopAmbientLogin(true);
      }

      if (wasPlaying && !this.isMuted) {
        setTimeout(() => this.playAmbientLogin(), 60);
      }
    }
  }

  public nextSoundscape(): AmbientSoundscape {
    const nextIdx = (this.currentSoundscapeIndex + 1) % LOGIN_SOUNDSCAPES.length;
    this.setSoundscapeIndex(nextIdx);
    return this.getCurrentSoundscape();
  }

  private initAmbientElement() {
    if (typeof window === 'undefined') return;
    const currentTrack = this.getCurrentSoundscape();

    if (!this.ambientAudio) {
      const audio = new Audio(currentTrack.src);
      audio.loop = true;
      audio.preload = 'auto';
      audio.volume = 0;
      this.ambientAudio = audio;
    } else if (!this.ambientAudio.src.endsWith(currentTrack.src)) {
      this.ambientAudio.pause();
      this.ambientAudio.src = currentTrack.src;
      this.ambientAudio.load();
      this.ambientAudio.loop = true;
      this.ambientAudio.volume = 0;
    }
  }

  public playAmbientLogin() {
    if (this.isMuted) return;
    this.initAmbientElement();
    if (!this.ambientAudio) return;

    this.isAmbientPlaying = true;
    try {
      if (this.fadeInterval) {
        clearInterval(this.fadeInterval);
        this.fadeInterval = null;
      }

      const promise = this.ambientAudio.play();
      if (promise !== undefined) {
        promise
          .then(() => {
            // Smooth progressive fade-in to avoid audio pops
            let currentVol = this.ambientAudio?.volume || 0;
            const targetVol = this.ambientVolume;
            const step = 0.025;
            this.fadeInterval = window.setInterval(() => {
              if (!this.ambientAudio || this.isMuted) {
                if (this.fadeInterval) clearInterval(this.fadeInterval);
                return;
              }
              currentVol = Math.min(targetVol, currentVol + step);
              this.ambientAudio.volume = currentVol;
              if (currentVol >= targetVol) {
                if (this.fadeInterval) {
                  clearInterval(this.fadeInterval);
                  this.fadeInterval = null;
                }
              }
            }, 40);
          })
          .catch(() => {
            // Autoplay policy fallback: waiting for first user click
          });
      }
    } catch {
      // Audio fallback
    }
  }

  public stopAmbientLogin(fast: boolean = false) {
    this.isAmbientPlaying = false;
    if (!this.ambientAudio) return;

    if (this.fadeInterval) {
      clearInterval(this.fadeInterval);
      this.fadeInterval = null;
    }

    if (fast) {
      try {
        this.ambientAudio.pause();
        this.ambientAudio.currentTime = 0;
        this.ambientAudio.volume = 0;
      } catch {}
      return;
    }

    // Smooth fade-out
    try {
      let currentVol = this.ambientAudio.volume;
      const step = 0.05;
      this.fadeInterval = window.setInterval(() => {
        if (!this.ambientAudio) {
          if (this.fadeInterval) clearInterval(this.fadeInterval);
          return;
        }
        currentVol = Math.max(0, currentVol - step);
        this.ambientAudio.volume = currentVol;
        if (currentVol <= 0) {
          if (this.fadeInterval) {
            clearInterval(this.fadeInterval);
            this.fadeInterval = null;
          }
          this.ambientAudio.pause();
        }
      }, 30);
    } catch {
      this.ambientAudio.pause();
    }
  }

  public setMuted(muted: boolean) {
    this.isMuted = muted;
    if (muted) {
      this.stopAmbientLogin(true);
    } else {
      this.playAmbientLogin();
    }
  }

  public getIsMuted(): boolean {
    return this.isMuted;
  }

  public toggleMute(): boolean {
    this.setMuted(!this.isMuted);
    return this.isMuted;
  }

  private getContext(): AudioContext | null {
    if (this.isMuted) return null;
    try {
      if (!this.ctx && (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)) {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        this.ctx = new AudioCtx();
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  // Short, subtle & ultra-lightweight harmonic notification chime for login & console task success
  public playSuccessNotificationSound() {
    if (this.isMuted) return;
    const ctx = this.getContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;

      // Master output gain node with soft volume ceiling (0.048) and smooth organic envelope
      const master = ctx.createGain();
      master.connect(ctx.destination);
      master.gain.setValueAtTime(0.0001, now);
      master.gain.linearRampToValueAtTime(0.045, now + 0.012);
      master.gain.exponentialRampToValueAtTime(0.0001, now + 0.36);

      // Low-pass acoustic smoothing filter
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1400, now);
      filter.frequency.exponentialRampToValueAtTime(750, now + 0.36);
      filter.connect(master);

      // Note 1: Fundamental Sine Bell (C5 / 523.25Hz -> E5 / 659.25Hz)
      const osc1 = ctx.createOscillator();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(523.25, now);
      osc1.frequency.exponentialRampToValueAtTime(659.25, now + 0.07);

      // Note 2: Harmonic Fifth (G5 / 783.99Hz) entering with subtle 35ms offset
      const osc2 = ctx.createOscillator();
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(783.99, now + 0.035);

      // Sub-harmonic body tone (C4 / 261.63Hz)
      const oscSub = ctx.createOscillator();
      oscSub.type = 'triangle';
      oscSub.frequency.setValueAtTime(261.63, now);

      const subGain = ctx.createGain();
      subGain.gain.setValueAtTime(0.32, now);

      oscSub.connect(subGain);
      subGain.connect(filter);
      osc1.connect(filter);
      osc2.connect(filter);

      oscSub.start(now);
      osc1.start(now);
      osc2.start(now + 0.035);

      oscSub.stop(now + 0.36);
      osc1.stop(now + 0.36);
      osc2.stop(now + 0.36);
    } catch {
      // Audio fallback silent
    }
  }

  // Silent no-op functions (Click/tactile sounds disabled per user preference)
  public playMorphSound() {
    // Intentionally silent
  }

  public playClickSound() {
    // Intentionally silent
  }

  public playThemeSound() {
    // Intentionally silent
  }

  public playLoginSuccessSound() {
    this.stopAmbientLogin(false);
    this.playSuccessNotificationSound();
  }
}

export const loginAudio = new SoundSynthesizer();
