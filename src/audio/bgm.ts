/**
 * Web Audio API による外部音源不要の3ムード合成ループBGMエンジン。
 * - normal: 明るく知的なインディーオフィス風（BPM 108・温かみのあるエレピ/マリンバ調）
 * - good: 好調・いい雰囲気（BPM 118・メジャーコード＋キラキラ上声シンセベル）
 * - bad: 緊迫・悪い雰囲気（BPM 114・マイナー基調＋低音ベース鼓動＋タイトな刻み）
 * - epic: 決裁バトル専用（BPM 92・重厚なDmパワーコード＋ティンパニ風キック＋ブラス風リード）
 *
 * ブラウザ自動再生ポリシー対策（ユーザー操作後の startIfEnabled()）および
 * Node / Vitest 等の非ブラウザ環境セーフ実装。
 */

import { combineVolume, masterVolume, parseStoredVolume } from './volume';

export type BgmMood = 'normal' | 'good' | 'bad' | 'epic';

type AudioContextConstructor = typeof AudioContext;

interface MoodPattern {
  bpm: number;
  /** 16ステップ（2小節分の8分音符）のベース周波数（Hz, 0は休符） */
  bass: readonly number[];
  /** 16ステップのアルペジオ／バッキング周波数（Hz, 0は休符） */
  arp: readonly number[];
  /** 16ステップの上声ベル／リード周波数（Hz, 0は休符） */
  lead: readonly number[];
  /** 16ステップのライトパーカッション強度（0〜1） */
  perc: readonly number[];
  lowpassHz: number;
  arpWave: OscillatorType;
  leadWave: OscillatorType;
  masterScale: number;
}

const N = {
  D2: 73.42,
  G2: 98.0,
  A2: 110.0,
  Bb2: 116.54,
  C3: 130.81,
  D3: 146.83,
  E3: 164.81,
  F3: 174.61,
  G3: 196.0,
  A3: 220.0,
  Bb3: 233.08,
  B3: 246.94,
  C4: 261.63,
  Cs4: 277.18,
  D4: 293.66,
  E4: 329.63,
  F4: 349.23,
  G4: 392.0,
  A4: 440.0,
  Bb4: 466.16,
  B4: 493.88,
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
  F5: 698.46,
  G5: 783.99,
  Cs5: 554.37,
  A5: 880.0,
} as const;

const MOOD_PATTERNS: Record<BgmMood, MoodPattern> = {
  // Cmaj7 -> Am7 -> Fmaj7 -> G6（軽やかで知的なホワイトボード会議感）
  normal: {
    bpm: 108,
    bass: [
      N.C3, 0, 0, N.G3,
      N.A2, 0, 0, N.E3,
      N.F3, 0, 0, N.C3,
      N.G3, 0, N.D3, 0,
    ],
    arp: [
      N.E4, N.G4, N.B4, N.G4,
      N.C4, N.E4, N.G4, N.E4,
      N.A4, N.C5, N.E4, N.A4,
      N.B4, N.D5, N.G4, N.E4,
    ],
    lead: [
      0, 0, N.E5, 0,
      0, N.C5, 0, 0,
      0, 0, N.A4, 0,
      N.B4, 0, N.G4, 0,
    ],
    perc: [
      0.35, 0, 0.2, 0,
      0.35, 0, 0.25, 0.12,
      0.35, 0, 0.2, 0,
      0.35, 0, 0.28, 0.15,
    ],
    lowpassHz: 1900,
    arpWave: 'triangle',
    leadWave: 'sine',
    masterScale: 1.0,
  },

  // Fmaj7 -> G7 -> Em7 -> Am7（好調・キラキラ高揚感）
  good: {
    bpm: 118,
    bass: [
      N.F3, 0, N.C3, 0,
      N.G3, 0, N.D3, 0,
      N.E3, 0, N.B3, 0,
      N.A2, 0, N.E3, N.G3,
    ],
    arp: [
      N.A4, N.C5, N.E5, N.C5,
      N.B4, N.D5, N.G5, N.D5,
      N.G4, N.B4, N.D5, N.B4,
      N.C5, N.E5, N.G5, N.E5,
    ],
    lead: [
      N.E5, 0, N.G5, 0,
      N.A5, 0, N.G5, N.E5,
      N.D5, 0, N.E5, 0,
      N.C5, N.E5, N.G5, 0,
    ],
    perc: [
      0.45, 0.12, 0.3, 0.15,
      0.45, 0.12, 0.35, 0.18,
      0.45, 0.12, 0.3, 0.15,
      0.45, 0.18, 0.38, 0.22,
    ],
    lowpassHz: 2600,
    arpWave: 'triangle',
    leadWave: 'sine',
    masterScale: 0.94,
  },

  // Dm -> Bb -> Gm -> A7（緊迫・低音ベース鼓動＋タイトな刻み）
  bad: {
    bpm: 114,
    bass: [
      N.D3, N.D3, 0, N.D3,
      N.Bb2, N.Bb2, 0, N.Bb2,
      N.G3, 0, N.G3, 0,
      N.A2, 0, N.A2, N.E3,
    ],
    arp: [
      N.D4, 0, N.F4, N.A4,
      N.D4, 0, N.F4, N.Bb4,
      N.D4, 0, N.G4, N.Bb4,
      N.Cs4, 0, N.E4, N.A4,
    ],
    lead: [
      0, 0, N.A4, 0,
      0, 0, N.Bb4, 0,
      N.G4, 0, 0, N.F4,
      N.E4, 0, 0, 0,
    ],
    perc: [
      0.55, 0.18, 0.32, 0.18,
      0.55, 0.18, 0.32, 0.25,
      0.55, 0.18, 0.38, 0.18,
      0.55, 0.22, 0.42, 0.28,
    ],
    lowpassHz: 1450,
    arpWave: 'sawtooth',
    leadWave: 'triangle',
    masterScale: 0.88,
  },

  // Dm -> Bb -> Gm -> A7（決裁バトル用。重いパワーコード＋ティンパニ風キック＋ブラス風の主題）
  epic: {
    bpm: 92,
    bass: [
      N.D2, 0, N.D2, 0,
      N.Bb2, 0, N.Bb2, 0,
      N.G2, 0, N.G2, 0,
      N.A2, 0, N.A2, N.E3,
    ],
    arp: [
      N.D3, N.A3, N.D4, N.A3,
      N.Bb3, N.F4, N.Bb4, N.F4,
      N.G3, N.D4, N.G4, N.D4,
      N.A3, N.E4, N.A4, N.E4,
    ],
    lead: [
      N.A4, 0, 0, N.D5,
      N.F5, 0, 0, 0,
      N.D5, 0, N.Bb4, 0,
      N.Cs5, 0, N.E5, 0,
    ],
    perc: [
      0.95, 0, 0.3, 0.3,
      0.9, 0, 0.3, 0.4,
      0.95, 0, 0.3, 0.3,
      0.9, 0.4, 0.6, 0.85,
    ],
    lowpassHz: 1750,
    arpWave: 'sawtooth',
    leadWave: 'sawtooth',
    masterScale: 0.9,
  },
};

const BGM_VOLUME_KEY = 'fde-quest-bgm-volume';
const BGM_BASE_GAIN = 0.085;

function loadStoredBgmVolume(): number {
  if (typeof window === 'undefined') return 0.8;
  try {
    return parseStoredVolume(window.localStorage.getItem(BGM_VOLUME_KEY), 0.8);
  } catch {
    return 0.8;
  }
}

class BgmEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private filterNode: BiquadFilterNode | null = null;
  private mood: BgmMood = 'normal';
  private enabled = true;
  private volume = loadStoredBgmVolume();
  private running = false;
  private timerId: number | null = null;
  private stepIndex = 0;
  private nextStepTime = 0;

  public constructor() {
    masterVolume.subscribe(() => this.applyGain());
  }

  private getTargetGain(mood: BgmMood = this.mood): number {
    const scale = MOOD_PATTERNS[mood].masterScale;
    const effective = combineVolume(masterVolume.get(), this.volume);
    return Math.max(0.0001, BGM_BASE_GAIN * effective * scale);
  }

  private applyGain(): void {
    if (this.ctx && this.masterGain && this.running && this.enabled) {
      try {
        const now = this.ctx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setTargetAtTime(this.getTargetGain(), now, 0.06);
      } catch {
        // ignore
      }
    }
  }

  public getVolume(): number {
    return this.volume;
  }

  public setVolume(next: number): void {
    const clamped = Math.min(1, Math.max(0, next));
    this.volume = clamped;
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(BGM_VOLUME_KEY, String(clamped));
      } catch {
        // ignore storage errors
      }
    }
    this.applyGain();
  }

  private ensureAudioGraph(): AudioContext | null {
    if (typeof window === 'undefined') {
      return null;
    }

    const win = window as unknown as {
      AudioContext?: AudioContextConstructor;
      webkitAudioContext?: AudioContextConstructor;
    };
    const AudioCtx = win.AudioContext ?? win.webkitAudioContext;
    if (!AudioCtx) {
      return null;
    }

    try {
      let ctx = this.ctx;
      if (!ctx) {
        ctx = new AudioCtx();
        this.ctx = ctx;

        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(
          MOOD_PATTERNS[this.mood].lowpassHz,
          ctx.currentTime
        );
        filter.Q.setValueAtTime(0.8, ctx.currentTime);

        const compressor = ctx.createDynamicsCompressor();
        compressor.threshold.setValueAtTime(-18, ctx.currentTime);
        compressor.knee.setValueAtTime(14, ctx.currentTime);
        compressor.ratio.setValueAtTime(4, ctx.currentTime);
        compressor.attack.setValueAtTime(0.005, ctx.currentTime);
        compressor.release.setValueAtTime(0.12, ctx.currentTime);

        const master = ctx.createGain();
        master.gain.setValueAtTime(0.0001, ctx.currentTime);

        filter.connect(compressor);
        compressor.connect(master);
        master.connect(ctx.destination);

        this.filterNode = filter;
        this.masterGain = master;
      }

      if (ctx.state === 'suspended') {
        void ctx.resume().catch(() => {
          // 自動再生ポリシーによるブロック時は次回ユーザー操作時に再開
        });
      }
      return ctx;
    } catch {
      return null;
    }
  }

  public getMood(): BgmMood {
    return this.mood;
  }

  public setMood(mood: BgmMood): void {
    if (this.mood === mood) {
      return;
    }
    this.mood = mood;
    this.stepIndex = 0;

    const ctx = this.ctx;
    const filter = this.filterNode;
    if (ctx && filter) {
      try {
        const now = ctx.currentTime;
        filter.frequency.cancelScheduledValues(now);
        filter.frequency.setTargetAtTime(
          MOOD_PATTERNS[mood].lowpassHz,
          now,
          0.18
        );
        if (this.masterGain && this.running && this.enabled) {
          this.masterGain.gain.cancelScheduledValues(now);
          this.masterGain.gain.setTargetAtTime(
            this.getTargetGain(mood),
            now,
            0.12
          );
        }
      } catch {
        // 安全フォールバック
      }
    }
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public setEnabled(enabled: boolean): void {
    this.enabled = enabled;
    if (!enabled) {
      this.stop();
    } else {
      this.startIfEnabled();
    }
  }

  public startIfEnabled(): void {
    if (!this.enabled) {
      return;
    }
    const ctx = this.ensureAudioGraph();
    if (!ctx || !this.masterGain) {
      return;
    }

    try {
      const now = ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(this.getTargetGain(), now, 0.22);

      if (this.running) {
        return;
      }

      this.running = true;
      this.nextStepTime = now + 0.06;

      this.timerId = window.setInterval(() => {
        this.schedulerTick();
      }, 75);
    } catch {
      // 非対応環境での例外防止
    }
  }

  public stop(): void {
    if (this.timerId !== null && typeof window !== 'undefined') {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }
    this.running = false;

    const ctx = this.ctx;
    const master = this.masterGain;
    if (ctx && master) {
      try {
        const now = ctx.currentTime;
        master.gain.cancelScheduledValues(now);
        master.gain.setTargetAtTime(0.0001, now, 0.08);
      } catch {
        // 安全フォールバック
      }
    }
  }

  private schedulerTick(): void {
    if (!this.running || !this.enabled || !this.ctx || !this.filterNode) {
      return;
    }

    const ctx = this.ctx;
    if (ctx.state === 'suspended') {
      return;
    }

    const lookaheadSec = 0.18;
    if (this.nextStepTime < ctx.currentTime - 0.5) {
      this.nextStepTime = ctx.currentTime + 0.05;
    }

    while (this.nextStepTime < ctx.currentTime + lookaheadSec) {
      const pattern = MOOD_PATTERNS[this.mood];
      const stepDuration = 60 / pattern.bpm / 2;
      this.scheduleStep(this.stepIndex, this.nextStepTime, stepDuration, pattern);
      this.nextStepTime += stepDuration;
      this.stepIndex = (this.stepIndex + 1) % 16;
    }
  }

  private scheduleStep(
    step: number,
    time: number,
    stepDur: number,
    pattern: MoodPattern
  ): void {
    const bassFreq = pattern.bass[step] ?? 0;
    const arpFreq = pattern.arp[step] ?? 0;
    const leadFreq = pattern.lead[step] ?? 0;
    const percLevel = pattern.perc[step] ?? 0;

    if (bassFreq > 0) {
      this.triggerVoice({
        type: this.mood === 'bad' || this.mood === 'epic' ? 'triangle' : 'sine',
        frequency: bassFreq,
        time,
        duration: stepDur * (this.mood === 'bad' ? 0.9 : 1.7),
        gain: this.mood === 'bad' ? 0.42 : this.mood === 'epic' ? 0.5 : 0.36,
        attack: 0.012,
      });
    }

    if (arpFreq > 0) {
      this.triggerVoice({
        type: pattern.arpWave,
        frequency: arpFreq,
        time,
        duration: stepDur * (this.mood === 'bad' ? 0.55 : this.mood === 'epic' ? 1.3 : 0.85),
        gain: pattern.arpWave === 'sawtooth' ? 0.11 : 0.2,
        attack: 0.008,
      });
    }

    if (leadFreq > 0) {
      this.triggerVoice({
        type: pattern.leadWave,
        frequency: leadFreq,
        time,
        duration: stepDur * (this.mood === 'epic' ? 2.6 : 1.45),
        gain: this.mood === 'good' ? 0.22 : this.mood === 'epic' ? 0.12 : 0.16,
        attack: this.mood === 'epic' ? 0.05 : 0.01,
      });
    }

    if (percLevel > 0) {
      this.triggerSoftPerc(time, percLevel);
      if (this.mood === 'epic' && percLevel >= 0.8) this.triggerKick(time);
    }
  }

  /** 決裁バトル用のティンパニ風キック（低音サインのピッチダウン） */
  private triggerKick(time: number): void {
    const ctx = this.ctx;
    const dest = this.filterNode;
    if (!ctx || !dest) return;
    try {
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(110, time);
      osc.frequency.exponentialRampToValueAtTime(42, time + 0.2);
      env.gain.setValueAtTime(0.0001, time);
      env.gain.linearRampToValueAtTime(0.7, time + 0.006);
      env.gain.exponentialRampToValueAtTime(0.0001, time + 0.38);
      osc.connect(env);
      env.connect(dest);
      osc.start(time);
      osc.stop(time + 0.42);
    } catch {
      // 安全フォールバック
    }
  }

  private triggerVoice(params: {
    type: OscillatorType;
    frequency: number;
    time: number;
    duration: number;
    gain: number;
    attack: number;
  }): void {
    const ctx = this.ctx;
    const dest = this.filterNode;
    if (!ctx || !dest) return;

    try {
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = params.type;
      osc.frequency.setValueAtTime(params.frequency, params.time);

      env.gain.setValueAtTime(0.0001, params.time);
      env.gain.linearRampToValueAtTime(
        params.gain,
        params.time + params.attack
      );
      env.gain.exponentialRampToValueAtTime(
        0.0001,
        params.time + Math.max(0.04, params.duration)
      );

      osc.connect(env);
      env.connect(dest);

      osc.start(params.time);
      osc.stop(params.time + Math.max(0.04, params.duration) + 0.03);
    } catch {
      // 安全フォールバック
    }
  }

  private triggerSoftPerc(time: number, level: number): void {
    const ctx = this.ctx;
    const dest = this.filterNode;
    if (!ctx || !dest) return;

    try {
      const dur = 0.035;
      const sampleCount = Math.max(1, Math.floor(ctx.sampleRate * dur));
      const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < sampleCount; i += 1) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / sampleCount);
      }

      const src = ctx.createBufferSource();
      src.buffer = buffer;

      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.setValueAtTime(2800, time);

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.11 * level, time);
      env.gain.exponentialRampToValueAtTime(0.0001, time + dur);

      src.connect(hp);
      hp.connect(env);
      env.connect(dest);

      src.start(time);
      src.stop(time + dur + 0.01);
    } catch {
      // 安全フォールバック
    }
  }
}

const bgmEngine = new BgmEngine();

export const bgm = {
  setMood(mood: BgmMood): void {
    bgmEngine.setMood(mood);
  },
  getMood(): BgmMood {
    return bgmEngine.getMood();
  },
  setEnabled(enabled: boolean): void {
    bgmEngine.setEnabled(enabled);
  },
  isEnabled(): boolean {
    return bgmEngine.isEnabled();
  },
  startIfEnabled(): void {
    bgmEngine.startIfEnabled();
  },
  stop(): void {
    bgmEngine.stop();
  },
  getVolume(): number {
    return bgmEngine.getVolume();
  },
  setVolume(volume: number): void {
    bgmEngine.setVolume(volume);
  },
};
