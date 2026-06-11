type TrackType = 'menu' | 'game' | 'shop';

const NOTE_FREQUENCIES: Record<string, number> = {
  'C4': 261.63, 'D4': 293.66, 'E4': 329.63, 'F4': 349.23,
  'G4': 392.00, 'A4': 440.00, 'B4': 493.88,
  'C5': 523.25, 'D5': 587.33, 'E5': 659.25, 'F5': 698.46,
  'G5': 783.99, 'A5': 880.00, 'B5': 987.77,
  'C6': 1046.50,
  'F3': 174.61, 'G3': 196.00, 'A3': 220.00, 'B3': 246.94,
  'C3': 130.81, 'D3': 146.83, 'E3': 164.81,
};

const BGM_TRACKS: Record<TrackType, Array<{ note: string; duration: number; type: OscillatorType }>> = {
  menu: [
    { note: 'C4', duration: 0.25, type: 'square' },
    { note: 'E4', duration: 0.25, type: 'square' },
    { note: 'G4', duration: 0.25, type: 'square' },
    { note: 'C5', duration: 0.5, type: 'square' },
    { note: 'G4', duration: 0.25, type: 'square' },
    { note: 'E4', duration: 0.25, type: 'square' },
    { note: 'C4', duration: 0.5, type: 'square' },
    { note: 'D4', duration: 0.25, type: 'square' },
    { note: 'F4', duration: 0.25, type: 'square' },
    { note: 'A4', duration: 0.25, type: 'square' },
    { note: 'D5', duration: 0.5, type: 'square' },
    { note: 'A4', duration: 0.25, type: 'square' },
    { note: 'F4', duration: 0.25, type: 'square' },
    { note: 'D4', duration: 0.5, type: 'square' },
  ],
  game: [
    { note: 'C4', duration: 0.2, type: 'square' },
    { note: 'E4', duration: 0.2, type: 'square' },
    { note: 'G4', duration: 0.2, type: 'square' },
    { note: 'A4', duration: 0.2, type: 'square' },
    { note: 'G4', duration: 0.2, type: 'square' },
    { note: 'E4', duration: 0.2, type: 'square' },
    { note: 'C4', duration: 0.2, type: 'square' },
    { note: 'D4', duration: 0.2, type: 'square' },
    { note: 'E4', duration: 0.2, type: 'square' },
    { note: 'G4', duration: 0.2, type: 'square' },
    { note: 'F4', duration: 0.2, type: 'square' },
    { note: 'E4', duration: 0.2, type: 'square' },
    { note: 'D4', duration: 0.2, type: 'square' },
    { note: 'C4', duration: 0.4, type: 'square' },
    { note: 'G3', duration: 0.2, type: 'triangle' },
    { note: 'C4', duration: 0.2, type: 'triangle' },
    { note: 'E4', duration: 0.2, type: 'triangle' },
    { note: 'G4', duration: 0.2, type: 'triangle' },
    { note: 'E4', duration: 0.2, type: 'triangle' },
    { note: 'C4', duration: 0.2, type: 'triangle' },
    { note: 'G3', duration: 0.4, type: 'triangle' },
  ],
  shop: [
    { note: 'C4', duration: 0.3, type: 'triangle' },
    { note: 'E4', duration: 0.3, type: 'triangle' },
    { note: 'G4', duration: 0.3, type: 'triangle' },
    { note: 'E4', duration: 0.3, type: 'triangle' },
    { note: 'C4', duration: 0.3, type: 'triangle' },
    { note: 'G4', duration: 0.3, type: 'triangle' },
    { note: 'C5', duration: 0.6, type: 'triangle' },
    { note: 'B4', duration: 0.3, type: 'triangle' },
    { note: 'A4', duration: 0.3, type: 'triangle' },
    { note: 'G4', duration: 0.3, type: 'triangle' },
    { note: 'E4', duration: 0.3, type: 'triangle' },
    { note: 'D4', duration: 0.3, type: 'triangle' },
    { note: 'C4', duration: 0.6, type: 'triangle' },
  ],
};

export class AudioSystem {
  private audioCtx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private bgmGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private bgmOscillators: OscillatorNode[] = [];
  private bgmPlaying: boolean = false;
  private currentBgmTimer: number = 0;
  private bgmVolumes: Record<'bgm' | 'sfx', number> = { bgm: 0.5, sfx: 0.7 };
  private enabledStates: Record<'bgm' | 'sfx', boolean> = { bgm: true, sfx: true };

  constructor() {
  }

  init(): void {
    if (this.audioCtx) return;
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      this.audioCtx = new AudioContextClass();
      this.masterGain = this.audioCtx.createGain();
      this.masterGain.gain.value = 0.8;
      this.masterGain.connect(this.audioCtx.destination);

      this.bgmGain = this.audioCtx.createGain();
      this.bgmGain.gain.value = this.enabledStates.bgm ? this.bgmVolumes.bgm : 0;
      this.bgmGain.connect(this.masterGain);

      this.sfxGain = this.audioCtx.createGain();
      this.sfxGain.gain.value = this.enabledStates.sfx ? this.bgmVolumes.sfx : 0;
      this.sfxGain.connect(this.masterGain);
    } catch (e) {
      console.warn('Web Audio API not supported:', e);
    }
  }

  setVolume(type: 'bgm' | 'sfx', volume: number): void {
    const clampedVolume = Math.max(0, Math.min(1, volume));
    this.bgmVolumes[type] = clampedVolume;
    if (!this.audioCtx) return;
    const gainNode = type === 'bgm' ? this.bgmGain : this.sfxGain;
    if (gainNode && this.enabledStates[type]) {
      gainNode.gain.setTargetAtTime(clampedVolume, this.audioCtx.currentTime, 0.01);
    }
  }

  setEnabled(type: 'bgm' | 'sfx', enabled: boolean): void {
    this.enabledStates[type] = enabled;
    if (!this.audioCtx) return;
    const gainNode = type === 'bgm' ? this.bgmGain : this.sfxGain;
    if (gainNode) {
      const targetValue = enabled ? this.bgmVolumes[type] : 0;
      gainNode.gain.setTargetAtTime(targetValue, this.audioCtx.currentTime, 0.01);
    }
    if (type === 'bgm' && !enabled) {
      this.stopBgm();
    }
  }

  private playTone(
    frequency: number,
    duration: number,
    type: OscillatorType,
    volume: number = 0.3,
    sweepTo?: number,
    attack: number = 0.005,
    decay: number = 0.1,
    sustain: number = 0.7,
    release: number = 0.1
  ): void {
    if (!this.audioCtx || !this.sfxGain || !this.enabledStates.sfx) return;
    const now = this.audioCtx.currentTime;
    const osc = this.audioCtx.createOscillator();
    const gain = this.audioCtx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(frequency, now);
    if (sweepTo !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(1, sweepTo), now + duration);
    }

    const peakVol = volume;
    const sustainVol = volume * sustain;

    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(peakVol, now + attack);
    gain.gain.linearRampToValueAtTime(sustainVol, now + attack + decay);
    gain.gain.setValueAtTime(sustainVol, now + Math.max(duration - release, attack + decay));
    gain.gain.linearRampToValueAtTime(0, now + duration);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playCollect(): void {
    if (!this.audioCtx) return;
    this.playTone(NOTE_FREQUENCIES['C6'], 0.1, 'square', 0.35, NOTE_FREQUENCIES['E6'], 0.005, 0.02, 0.8, 0.05);
  }

  playJump(): void {
    if (!this.audioCtx) return;
    this.playTone(NOTE_FREQUENCIES['C4'], 0.15, 'square', 0.3, NOTE_FREQUENCIES['G5'], 0.005, 0.05, 0.6, 0.05);
  }

  playHit(): void {
    if (!this.audioCtx || !this.sfxGain || !this.enabledStates.sfx) return;
    const now = this.audioCtx.currentTime;
    const duration = 0.2;
    const bufferSize = Math.floor(this.audioCtx.sampleRate * duration);
    const noiseBuffer = this.audioCtx.createBuffer(1, bufferSize, this.audioCtx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufferSize, 2);
    }
    const noise = this.audioCtx.createBufferSource();
    noise.buffer = noiseBuffer;
    const noiseGain = this.audioCtx.createGain();
    noiseGain.gain.setValueAtTime(0.3, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    const filter = this.audioCtx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1000, now);
    filter.frequency.exponentialRampToValueAtTime(100, now + duration);
    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(this.sfxGain);
    noise.start(now);
    noise.stop(now + duration);
  }

  playPowerup(): void {
    if (!this.audioCtx) return;
    const now = this.audioCtx.currentTime;
    const notes = [NOTE_FREQUENCIES['C5'], NOTE_FREQUENCIES['E5'], NOTE_FREQUENCIES['G5'], NOTE_FREQUENCIES['C6']];
    notes.forEach((freq, i) => {
      setTimeout(() => {
        this.playTone(freq, 0.2, 'triangle', 0.3, undefined, 0.01, 0.05, 0.8, 0.1);
      }, i * 60);
    });
  }

  playBoost(): void {
    if (!this.audioCtx) return;
    this.playTone(NOTE_FREQUENCIES['C4'], 0.2, 'sawtooth', 0.25, NOTE_FREQUENCIES['C6'], 0.005, 0.03, 0.5, 0.05);
  }

  playGameOver(): void {
    if (!this.audioCtx) return;
    const notes = [
      NOTE_FREQUENCIES['C5'], NOTE_FREQUENCIES['B4'], NOTE_FREQUENCIES['A4'],
      NOTE_FREQUENCIES['G4'], NOTE_FREQUENCIES['F4'], NOTE_FREQUENCIES['E4'],
      NOTE_FREQUENCIES['D4'], NOTE_FREQUENCIES['C4']
    ];
    notes.forEach((freq, i) => {
      setTimeout(() => {
        this.playTone(freq, 0.25, 'square', 0.3, undefined, 0.005, 0.05, 0.7, 0.1);
      }, i * 150);
    });
  }

  playLevelUp(): void {
    if (!this.audioCtx) return;
    const chords = [
      [NOTE_FREQUENCIES['C4'], NOTE_FREQUENCIES['E4'], NOTE_FREQUENCIES['G4']],
      [NOTE_FREQUENCIES['F4'], NOTE_FREQUENCIES['A4'], NOTE_FREQUENCIES['C5']],
      [NOTE_FREQUENCIES['G4'], NOTE_FREQUENCIES['B4'], NOTE_FREQUENCIES['D5']],
      [NOTE_FREQUENCIES['C5'], NOTE_FREQUENCIES['E5'], NOTE_FREQUENCIES['G5']],
    ];
    chords.forEach((chord, i) => {
      setTimeout(() => {
        chord.forEach(freq => {
          this.playTone(freq, 0.35, 'square', 0.2, undefined, 0.01, 0.05, 0.75, 0.15);
        });
      }, i * 180);
    });
  }

  playClick(): void {
    if (!this.audioCtx) return;
    this.playTone(NOTE_FREQUENCIES['A5'], 0.05, 'square', 0.2, undefined, 0.001, 0.01, 0.9, 0.02);
  }

  playBgm(trackId: TrackType = 'menu'): void {
    if (!this.audioCtx || !this.bgmGain || !this.enabledStates.bgm) return;
    this.stopBgm();

    const track = BGM_TRACKS[trackId];
    this.bgmPlaying = true;

    const playTrack = () => {
      if (!this.audioCtx || !this.bgmPlaying || !this.enabledStates.bgm) return;

      let timeOffset = 0;
      const scheduledOscillators: OscillatorNode[] = [];
      const now = this.audioCtx.currentTime;

      track.forEach(({ note, duration, type }) => {
        const freq = NOTE_FREQUENCIES[note];
        if (!freq) {
          timeOffset += duration;
          return;
        }
        const osc = this.audioCtx!.createOscillator();
        const gain = this.audioCtx!.createGain();
        const noteStart = now + timeOffset;
        const noteDuration = duration * 0.95;

        osc.type = type;
        osc.frequency.setValueAtTime(freq, noteStart);

        const volume = 0.15;
        gain.gain.setValueAtTime(0, noteStart);
        gain.gain.linearRampToValueAtTime(volume, noteStart + 0.02);
        gain.gain.setValueAtTime(volume, noteStart + noteDuration - 0.03);
        gain.gain.linearRampToValueAtTime(0, noteStart + noteDuration);

        osc.connect(gain);
        gain.connect(this.bgmGain!);
        osc.start(noteStart);
        osc.stop(noteStart + noteDuration + 0.02);
        scheduledOscillators.push(osc);

        timeOffset += duration;
      });

      this.bgmOscillators = scheduledOscillators;
      const totalDuration = timeOffset * 1000;

      this.currentBgmTimer = window.setTimeout(() => {
        if (this.bgmPlaying && this.enabledStates.bgm) {
          playTrack();
        }
      }, totalDuration);
    };

    playTrack();
  }

  stopBgm(): void {
    this.bgmPlaying = false;
    if (this.currentBgmTimer) {
      clearTimeout(this.currentBgmTimer);
      this.currentBgmTimer = 0;
    }
    if (this.audioCtx) {
      const now = this.audioCtx.currentTime;
      this.bgmOscillators.forEach(osc => {
        try {
          if (this.bgmGain) {
            const gain = this.audioCtx!.createGain();
            gain.gain.setValueAtTime(0.15, now);
            gain.gain.linearRampToValueAtTime(0, now + 0.05);
            osc.disconnect();
          }
          osc.stop(now + 0.05);
        } catch (e) {
        }
      });
    }
    this.bgmOscillators = [];
  }
}

export const audioSystem = new AudioSystem();
