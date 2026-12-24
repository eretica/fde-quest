/**
 * Web Audio API による外部アセット不要の合成SEモジュール。
 * ブラウザの自動再生ポリシー対策でユーザー操作時に AudioContext を遅延生成し、
 * Node / Vitest 等の非ブラウザ環境でも例外を投げない安全な実装にしている。
 */

import { combineVolume, masterVolume, parseStoredVolume } from './volume';

interface ToneOptions {
  type: OscillatorType;
  frequency: number;
  endFrequency?: number;
  duration: number;
  delay?: number;
  gain?: number;
  attack?: number;
}

interface NoiseOptions {
  duration: number;
  delay?: number;
  gain?: number;
  highpassHz?: number;
  lowpassHz?: number;
}

type AudioContextConstructor = typeof AudioContext;

const SFX_VOLUME_KEY = 'fde-quest-sfx-volume';

function loadStoredSfxVolume(): number {
  if (typeof window === 'undefined') return 0.8;
  try {
    return parseStoredVolume(window.localStorage.getItem(SFX_VOLUME_KEY), 0.8);
  } catch {
    return 0.8;
  }
}

class SfxEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private muted = false;
  private volume = loadStoredSfxVolume();

  public constructor() {
    masterVolume.subscribe(() => this.applyGain());
  }

  /** マスター × SE個別音量 の最終ゲイン */
  private getEffectiveGain(): number {
    return combineVolume(masterVolume.get(), this.volume);
  }

  private applyGain(): void {
    if (this.ctx && this.masterGain) {
      try {
        this.masterGain.gain.setTargetAtTime(
          this.getEffectiveGain(),
          this.ctx.currentTime,
          0.03
        );
      } catch {
        // ignore
      }
    }
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public getVolume(): number {
    return this.volume;
  }

  public setVolume(next: number): void {
    const clamped = Math.min(1, Math.max(0, next));
    this.volume = clamped;
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(SFX_VOLUME_KEY, String(clamped));
      } catch {
        // ignore
      }
    }
    this.applyGain();
  }

  private getContext(): AudioContext | null {
    if (this.muted) {
      return null;
    }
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
        const master = ctx.createGain();
        master.gain.setValueAtTime(this.getEffectiveGain(), ctx.currentTime);
        master.connect(ctx.destination);
        this.masterGain = master;
      }
      if (ctx.state === 'suspended') {
        void ctx.resume().catch(() => {
          // ユーザー操作前の resume 失敗は無視する
        });
      }
      return ctx;
    } catch {
      return null;
    }
  }

  private playTone(options: ToneOptions): void {
    const ctx = this.getContext();
    if (!ctx) {
      return;
    }

    try {
      const now = ctx.currentTime + (options.delay ?? 0);
      const duration = Math.max(0.015, options.duration);
      const peakGain = options.gain ?? 0.12;
      const attack = Math.min(options.attack ?? 0.008, duration * 0.4);

      const osc = ctx.createOscillator();
      const amp = ctx.createGain();

      osc.type = options.type;
      osc.frequency.setValueAtTime(Math.max(40, options.frequency), now);
      if (options.endFrequency !== undefined) {
        osc.frequency.exponentialRampToValueAtTime(
          Math.max(40, options.endFrequency),
          now + duration
        );
      }

      amp.gain.setValueAtTime(0.0001, now);
      amp.gain.linearRampToValueAtTime(peakGain, now + attack);
      amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(amp);
      amp.connect(this.masterGain ?? ctx.destination);

      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch {
      // AudioContext の一時エラーでゲーム進行を止めない
    }
  }

  private playNoise(options: NoiseOptions): void {
    const ctx = this.getContext();
    if (!ctx) {
      return;
    }

    try {
      const now = ctx.currentTime + (options.delay ?? 0);
      const duration = Math.max(0.015, options.duration);
      const sampleCount = Math.max(1, Math.floor(ctx.sampleRate * duration));
      const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < sampleCount; i += 1) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / sampleCount);
      }

      const source = ctx.createBufferSource();
      source.buffer = buffer;

      let lastNode: AudioNode = source;

      if (options.highpassHz) {
        const hp = ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.setValueAtTime(options.highpassHz, now);
        lastNode.connect(hp);
        lastNode = hp;
      }

      if (options.lowpassHz) {
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.setValueAtTime(options.lowpassHz, now);
        lastNode.connect(lp);
        lastNode = lp;
      }

      const amp = ctx.createGain();
      amp.gain.setValueAtTime(options.gain ?? 0.08, now);
      amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      lastNode.connect(amp);
      amp.connect(this.masterGain ?? ctx.destination);

      source.start(now);
      source.stop(now + duration + 0.02);
    } catch {
      // 安全フォールバック
    }
  }

  /** UI操作の軽快なクリック音（ホワイトボード・カードタップ感） */
  public playClick(): void {
    this.playTone({
      type: 'triangle',
      frequency: 720,
      endFrequency: 960,
      duration: 0.045,
      gain: 0.08,
    });
    this.playNoise({
      duration: 0.022,
      gain: 0.035,
      highpassHz: 1800,
    });
  }

  /** 文字送りSE（話者ごとに pitch を変えてキャラ感を出す） */
  public playTypeTick(pitch = 1): void {
    const safePitch = Math.min(1.6, Math.max(0.65, pitch));
    const jitter = 0.96 + Math.random() * 0.08;
    const baseFreq = 520 * safePitch * jitter;

    this.playTone({
      type: 'triangle',
      frequency: baseFreq,
      endFrequency: baseFreq * 0.88,
      duration: 0.032,
      gain: 0.042,
      attack: 0.004,
    });
  }

  /** スロット回転中の「ルルル…」という軽快なクリック音（間引き呼び出し前提） */
  public playSlotTick(): void {
    const jitter = 0.97 + Math.random() * 0.06;
    this.playTone({
      type: 'square',
      frequency: 880 * jitter,
      endFrequency: 700 * jitter,
      duration: 0.03,
      gain: 0.035,
      attack: 0.002,
    });
    this.playNoise({
      duration: 0.015,
      gain: 0.02,
      highpassHz: 2400,
    });
  }

  /** 高ランク（S / A）確定: 「ポンッ！」＋明るい和音ファンファーレ */
  public playRankHigh(): void {
    this.playTone({
      type: 'sine',
      frequency: 520,
      endFrequency: 1040,
      duration: 0.09,
      gain: 0.16,
      attack: 0.003,
    });
    this.playNoise({
      duration: 0.04,
      gain: 0.06,
      highpassHz: 2000,
    });
    // C major → 高めのC6 まで駆け上がる和音
    const chord = [523.25, 659.25, 783.99, 1046.5];
    chord.forEach((freq, idx) => {
      this.playTone({
        type: 'triangle',
        frequency: freq,
        duration: idx === chord.length - 1 ? 0.5 : 0.24,
        delay: 0.1 + idx * 0.06,
        gain: 0.1,
      });
    });
    [523.25, 659.25, 783.99].forEach((freq) => {
      this.playTone({
        type: 'sawtooth',
        frequency: freq,
        duration: 0.42,
        delay: 0.36,
        gain: 0.04,
      });
    });
  }

  /** 低ランク（D / F）確定: 「ドゥーン…」という低い下降ベース＆不協和音 */
  public playRankLow(): void {
    this.playTone({
      type: 'sine',
      frequency: 140,
      endFrequency: 45,
      duration: 0.7,
      gain: 0.2,
      attack: 0.01,
    });
    // 半音でぶつかる不協和音
    [196, 207.65].forEach((freq) => {
      this.playTone({
        type: 'sawtooth',
        frequency: freq,
        endFrequency: freq * 0.8,
        duration: 0.55,
        delay: 0.03,
        gain: 0.05,
      });
    });
    this.playNoise({
      duration: 0.12,
      gain: 0.07,
      lowpassHz: 600,
    });
  }

  /** 決裁バトル開幕: 重厚な低音ゴング＋緊張感のある2音和音 */
  public playBossIntro(): void {
    this.playTone({
      type: 'sine',
      frequency: 110,
      endFrequency: 73.42,
      duration: 0.75,
      gain: 0.22,
      attack: 0.008,
    });
    [220, 329.63, 440].forEach((freq, idx) => {
      this.playTone({
        type: 'triangle',
        frequency: freq,
        duration: 0.45,
        delay: 0.05 + idx * 0.04,
        gain: 0.08,
        attack: 0.01,
      });
    });
    this.playNoise({
      duration: 0.14,
      gain: 0.06,
      lowpassHz: 900,
    });
  }

  /** 最終決裁ガベル: 「コンッ、ドンッ！」と木槌を振り下ろす重みのある音 */
  public playGavelStrike(): void {
    this.playNoise({
      duration: 0.06,
      gain: 0.18,
      highpassHz: 350,
      lowpassHz: 2200,
    });
    this.playTone({
      type: 'triangle',
      frequency: 240,
      endFrequency: 85,
      duration: 0.18,
      gain: 0.22,
      attack: 0.003,
    });
    this.playTone({
      type: 'sine',
      frequency: 130,
      endFrequency: 58,
      duration: 0.34,
      delay: 0.04,
      gain: 0.2,
      attack: 0.005,
    });
  }

  /** FDE主人公が質問吹き出しを出すときの爽やかな2音ポップ＆出現SE */
  public playPlayerSpeak(): void {
    this.playNoise({
      duration: 0.028,
      gain: 0.045,
      highpassHz: 1500,
      lowpassHz: 4200,
    });
    this.playTone({
      type: 'triangle',
      frequency: 523.25, // C5
      endFrequency: 587.33,
      duration: 0.075,
      delay: 0,
      gain: 0.095,
      attack: 0.004,
    });
    this.playTone({
      type: 'triangle',
      frequency: 783.99, // G5
      endFrequency: 880,
      duration: 0.11,
      delay: 0.055,
      gain: 0.1,
      attack: 0.004,
    });
  }

  /** スキルカードを切る音（紙のスナップ＋上昇スウッシュ） */
  public playCardPlay(): void {
    this.playNoise({
      duration: 0.07,
      gain: 0.09,
      highpassHz: 900,
      lowpassHz: 4200,
    });
    this.playTone({
      type: 'triangle',
      frequency: 360,
      endFrequency: 680,
      duration: 0.09,
      delay: 0.015,
      gain: 0.09,
    });
  }

  /** 要件パネルが hinted（霧が少し晴れる）になったときのチャイム */
  public playPanelHint(): void {
    this.playTone({
      type: 'sine',
      frequency: 587.33, // D5
      duration: 0.11,
      gain: 0.09,
    });
    this.playTone({
      type: 'triangle',
      frequency: 783.99, // G5
      duration: 0.16,
      delay: 0.075,
      gain: 0.095,
    });
  }

  /** 💡ひらめきカードが手札へ着弾したときの軽快な上昇チャイム */
  public playInspire(): void {
    const notes = [659.25, 783.99, 987.77, 1318.51]; // E5 G5 B5 E6
    notes.forEach((freq, idx) => {
      this.playTone({
        type: idx === notes.length - 1 ? 'triangle' : 'sine',
        frequency: freq,
        duration: idx === notes.length - 1 ? 0.28 : 0.1,
        delay: idx * 0.06,
        gain: 0.1,
      });
    });
    this.playTone({
      type: 'sine',
      frequency: 2637,
      duration: 0.18,
      delay: 0.26,
      gain: 0.04,
    });
  }

  /** 要件パネルが unlocked（パキッと確定解放！）されたときの快感SE */
  public playPanelUnlock(): void {
    this.playNoise({
      duration: 0.045,
      gain: 0.07,
      highpassHz: 1400,
    });
    const notes = [523.25, 659.25, 783.99, 1046.5]; // C5 E5 G5 C6
    notes.forEach((freq, idx) => {
      this.playTone({
        type: idx === notes.length - 1 ? 'triangle' : 'sine',
        frequency: freq,
        duration: idx === notes.length - 1 ? 0.24 : 0.11,
        delay: idx * 0.055,
        gain: 0.11,
      });
    });
  }

  /** 追加証言トピックが「ぬっ！」と生えて割り込むときのポップな上昇チャイム */
  public playNewStatement(): void {
    // 軽やかな紙の「シュポン！」アタック
    this.playNoise({
      duration: 0.04,
      gain: 0.06,
      highpassHz: 1100,
      lowpassHz: 3400,
    });
    // 気づきやすい3音の上昇ポップチャイム（E5 → G#5 → B5）
    const notes = [
      { freq: 659.25, endFreq: 698.46, delay: 0, duration: 0.09, gain: 0.1 },
      { freq: 830.61, endFreq: 880, delay: 0.065, duration: 0.1, gain: 0.105 },
      { freq: 987.77, endFreq: 1174.66, delay: 0.13, duration: 0.2, gain: 0.115 },
    ];
    notes.forEach((n) => {
      this.playTone({
        type: 'triangle',
        frequency: n.freq,
        endFrequency: n.endFreq,
        duration: n.duration,
        delay: n.delay,
        gain: n.gain,
        attack: 0.005,
      });
    });
  }

  /** 応答モーダル出現時の気持ちいい弾けポップ音 */
  public playModalPop(): void {
    this.playNoise({
      duration: 0.035,
      gain: 0.055,
      highpassHz: 1200,
      lowpassHz: 3800,
    });
    this.playTone({
      type: 'triangle',
      frequency: 440,
      endFrequency: 740,
      duration: 0.095,
      gain: 0.11,
      attack: 0.004,
    });
    this.playTone({
      type: 'sine',
      frequency: 880,
      endFrequency: 1046.5,
      duration: 0.11,
      delay: 0.05,
      gain: 0.085,
      attack: 0.004,
    });
  }

  /** 信頼ドットの着弾音。増加は index が増えるほど高くなる「ピコン♪」、減少は乾いた「パキッ・コトン」 */
  public playDotHit(index: number, isGain: boolean): void {
    const step = Math.min(Math.max(0, Math.floor(index)), 7);
    if (isGain) {
      const base = 660 * Math.pow(2, (step * 2) / 12);
      this.playTone({
        type: 'triangle',
        frequency: base,
        endFrequency: base * 1.12,
        duration: 0.09,
        gain: 0.09,
        attack: 0.003,
      });
      this.playTone({
        type: 'sine',
        frequency: base * 2,
        duration: 0.1,
        delay: 0.025,
        gain: 0.05,
        attack: 0.003,
      });
      return;
    }
    this.playNoise({
      duration: 0.03,
      gain: 0.07,
      highpassHz: 1600,
    });
    this.playTone({
      type: 'square',
      frequency: 190 - step * 6,
      endFrequency: 95,
      duration: 0.09,
      delay: 0.02,
      gain: 0.06,
    });
  }

  /** 要件パネル破砕・お披露目のキラキラ達成ファンファーレ */
  public playPanelFanfare(): void {
    // 霧がパリンと弾ける軽快アタック
    this.playNoise({
      duration: 0.055,
      gain: 0.085,
      highpassHz: 1800,
    });
    // Cmaj9 系の爽快キラキラ上昇アルペジオ
    const notes = [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.51];
    notes.forEach((freq, idx) => {
      const isLast = idx === notes.length - 1;
      this.playTone({
        type: idx % 2 === 0 ? 'triangle' : 'sine',
        frequency: freq,
        duration: isLast ? 0.36 : 0.11,
        delay: idx * 0.052,
        gain: isLast ? 0.125 : 0.095,
        attack: 0.005,
      });
    });
    // 厚みのあるベース和音
    this.playTone({
      type: 'sine',
      frequency: 261.63,
      duration: 0.32,
      delay: 0.1,
      gain: 0.075,
    });
  }

  /** コンボ・深掘りチェイン発動SE（streak に応じて音程が上がる） */
  public playCombo(streak = 1): void {
    const semitoneBoost = Math.min(Math.max(0, streak - 1), 6);
    const ratio = Math.pow(2, semitoneBoost / 12);
    const notes = [587.33, 739.99, 880, 1174.66]; // D major sparkle

    notes.forEach((freq, idx) => {
      this.playTone({
        type: 'square',
        frequency: freq * ratio,
        duration: idx === notes.length - 1 ? 0.24 : 0.085,
        delay: idx * 0.045,
        gain: 0.065,
      });
      this.playTone({
        type: 'triangle',
        frequency: freq * ratio * 2,
        duration: 0.09,
        delay: idx * 0.045,
        gain: 0.045,
      });
    });
  }

  /** 外れ・信頼度低下・地雷踏み（ミス）の鈍いヒット音 */
  public playBadHit(): void {
    this.playTone({
      type: 'sawtooth',
      frequency: 210,
      endFrequency: 98,
      duration: 0.22,
      gain: 0.1,
    });
    this.playTone({
      type: 'square',
      frequency: 155,
      endFrequency: 82,
      duration: 0.18,
      delay: 0.04,
      gain: 0.07,
    });
    this.playNoise({
      duration: 0.09,
      gain: 0.065,
      lowpassHz: 700,
    });
  }

  /** △で「マズった…！」と空気が張り詰める瞬間の危機警告音（低いビクッ＋不協和スタブ） */
  public playRecoveryAlert(): void {
    this.playTone({
      type: 'sine',
      frequency: 150,
      endFrequency: 46,
      duration: 0.24,
      gain: 0.22,
      attack: 0.004,
    });
    this.playTone({
      type: 'sawtooth',
      frequency: 311,
      endFrequency: 233,
      duration: 0.14,
      gain: 0.09,
    });
    this.playTone({
      type: 'square',
      frequency: 330,
      endFrequency: 247,
      duration: 0.14,
      delay: 0.1,
      gain: 0.07,
    });
    this.playNoise({
      duration: 0.1,
      gain: 0.09,
      lowpassHz: 900,
    });
  }

  /** 投擲したカードが相手に着弾する「ドンッ！」というヒット音 */
  public playCardImpact(): void {
    this.playTone({
      type: 'sine',
      frequency: 190,
      endFrequency: 70,
      duration: 0.16,
      gain: 0.16,
    });
    this.playTone({
      type: 'triangle',
      frequency: 520,
      endFrequency: 240,
      duration: 0.07,
      gain: 0.09,
    });
    this.playNoise({
      duration: 0.08,
      gain: 0.1,
      highpassHz: 500,
      lowpassHz: 3200,
    });
  }

  /** ハンコ・カットインの「ドン！」という打撃音 */
  public playStamp(): void {
    this.playTone({
      type: 'sine',
      frequency: 175,
      endFrequency: 52,
      duration: 0.17,
      gain: 0.2,
      attack: 0.003,
    });
    this.playNoise({
      duration: 0.08,
      gain: 0.12,
      lowpassHz: 1800,
    });
    this.playTone({
      type: 'triangle',
      frequency: 420,
      endFrequency: 240,
      duration: 0.06,
      gain: 0.08,
    });
  }

  /** 決裁ハンコ（承認）: 「ドン！」に明るい「チャリン」を重ねた、軽快で手応えのある押印音 */
  public playStampApproved(): void {
    this.playStamp();
    this.playNoise({ duration: 0.05, delay: 0.01, gain: 0.05, highpassHz: 2600 });
    [1046.5, 1567.98].forEach((freq, idx) => {
      this.playTone({
        type: 'triangle',
        frequency: freq,
        duration: idx === 1 ? 0.32 : 0.12,
        delay: 0.07 + idx * 0.07,
        gain: 0.09,
      });
    });
  }

  /** 決裁ハンコ（限定検証）: 「ドン」＋控えめな上行2音（前進だが条件付き） */
  public playStampPilot(): void {
    this.playStamp();
    [659.25, 783.99].forEach((freq, idx) => {
      this.playTone({
        type: 'triangle',
        frequency: freq,
        duration: idx === 1 ? 0.22 : 0.1,
        delay: 0.08 + idx * 0.08,
        gain: 0.075,
      });
    });
  }

  /** 決裁ハンコ（追加調査・保留）: 低く重い「ズシン」＋沈む短二度 */
  public playStampHeavy(): void {
    this.playTone({
      type: 'sine',
      frequency: 120,
      endFrequency: 38,
      duration: 0.38,
      gain: 0.24,
      attack: 0.004,
    });
    this.playNoise({ duration: 0.16, gain: 0.13, lowpassHz: 700 });
    [311.13, 293.66].forEach((freq, idx) => {
      this.playTone({
        type: 'triangle',
        frequency: freq,
        endFrequency: freq * 0.94,
        duration: 0.26,
        delay: 0.16 + idx * 0.14,
        gain: 0.06,
      });
    });
  }

  /** 決裁ハンコ（炎上で凍結）: 重いハンコ＋「パチパチ」とくすぶる音 */
  public playStampBurned(): void {
    this.playStampHeavy();
    [0.22, 0.3, 0.41, 0.5].forEach((delay, idx) => {
      this.playNoise({ duration: 0.035, delay, gain: 0.05 - idx * 0.008, highpassHz: 3000 });
    });
    this.playNoise({ duration: 0.5, delay: 0.2, gain: 0.035, highpassHz: 1200, lowpassHz: 4000 });
  }

  /** S/A 全面承認の追加祝福: 短い上行ファンファーレ（レベルアップより軽く） */
  public playApprovalFanfare(): void {
    const melody = [783.99, 987.77, 1174.66, 1567.98];
    melody.forEach((freq, idx) => {
      const isLast = idx === melody.length - 1;
      this.playTone({
        type: 'triangle',
        frequency: freq,
        duration: isLast ? 0.36 : 0.09,
        delay: idx * 0.075,
        gain: 0.1,
      });
    });
  }

  /** 足りなかったピースのスロットが並ぶ「コトッ」という空の音 */
  public playMissingSlot(): void {
    this.playTone({
      type: 'sine',
      frequency: 330,
      endFrequency: 220,
      duration: 0.09,
      gain: 0.09,
      attack: 0.003,
    });
    this.playNoise({ duration: 0.03, gain: 0.03, lowpassHz: 1200 });
  }

  /** 失敗から学びを得たときの、やわらかい上行チャイム */
  public playLessonGet(): void {
    [523.25, 659.25, 880].forEach((freq, idx) => {
      this.playTone({
        type: 'sine',
        frequency: freq,
        duration: idx === 2 ? 0.34 : 0.12,
        delay: idx * 0.09,
        gain: 0.08,
      });
    });
  }

  /** 決裁者論破成功（「そこだ！」逆転風の決めヒット＋ファンファーレ） */
  public playObjectionSuccess(): void {
    this.playStamp();
    const chord = [523.25, 659.25, 783.99];
    chord.forEach((freq) => {
      this.playTone({
        type: 'sawtooth',
        frequency: freq,
        duration: 0.16,
        delay: 0.04,
        gain: 0.055,
      });
    });
    const fanfare = [659.25, 783.99, 1046.5];
    fanfare.forEach((freq, idx) => {
      this.playTone({
        type: 'triangle',
        frequency: freq,
        duration: idx === 2 ? 0.34 : 0.11,
        delay: 0.14 + idx * 0.07,
        gain: 0.12,
      });
    });
  }

  /** 決裁者論破失敗（ズコーッと気が抜ける下降音） */
  public playObjectionFail(): void {
    const notes = [349.23, 311.13, 277.18, 220];
    notes.forEach((freq, idx) => {
      this.playTone({
        type: 'sawtooth',
        frequency: freq,
        endFrequency: freq * 0.92,
        duration: idx === notes.length - 1 ? 0.28 : 0.1,
        delay: idx * 0.095,
        gain: 0.07,
      });
    });
  }

  /** レベルアップ祝福ファンファーレ */
  public playLevelUp(): void {
    const melody = [523.25, 659.25, 783.99, 1046.5, 1318.51];
    melody.forEach((freq, idx) => {
      const isLast = idx === melody.length - 1;
      this.playTone({
        type: 'triangle',
        frequency: freq,
        duration: isLast ? 0.42 : 0.11,
        delay: idx * 0.085,
        gain: 0.12,
      });
      this.playTone({
        type: 'sine',
        frequency: freq * 0.5,
        duration: isLast ? 0.4 : 0.1,
        delay: idx * 0.085,
        gain: 0.06,
      });
    });
  }

  /** 炎上IF・信頼度ゼロ打ち切り時の不穏なアラーム＋重低音 */
  /** パチンコ風「キュインキュイン！」確定音SE */
  public playKyuin(): void {
    [0, 0.16].forEach((offset) => {
      this.playTone({
        type: 'sine',
        frequency: 980,
        endFrequency: 3500,
        duration: 0.15,
        delay: offset,
        gain: 0.18,
        attack: 0.01,
      });
      this.playTone({
        type: 'triangle',
        frequency: 1470,
        endFrequency: 4900,
        duration: 0.14,
        delay: offset,
        gain: 0.11,
        attack: 0.01,
      });
    });
  }

  public playBurnout(): void {
    this.playTone({
      type: 'sawtooth',
      frequency: 440,
      endFrequency: 311.13,
      duration: 0.22,
      delay: 0,
      gain: 0.085,
    });
    this.playTone({
      type: 'sawtooth',
      frequency: 440,
      endFrequency: 261.63,
      duration: 0.28,
      delay: 0.24,
      gain: 0.09,
    });
    this.playTone({
      type: 'sine',
      frequency: 120,
      endFrequency: 48,
      duration: 0.48,
      delay: 0.1,
      gain: 0.16,
    });
    this.playNoise({
      duration: 0.22,
      delay: 0.18,
      gain: 0.07,
      lowpassHz: 950,
    });
  }
}

const engine = new SfxEngine();

export const sfx = {
  setMuted(muted: boolean): void {
    engine.setMuted(muted);
  },
  playClick(): void {
    engine.playClick();
  },
  playTypeTick(pitch?: number): void {
    engine.playTypeTick(pitch);
  },
  playSlotTick(): void {
    engine.playSlotTick();
  },
  playRankHigh(): void {
    engine.playRankHigh();
  },
  playRankLow(): void {
    engine.playRankLow();
  },
  playPlayerSpeak(): void {
    engine.playPlayerSpeak();
  },
  playBossIntro(): void {
    engine.playBossIntro();
  },
  playGavelStrike(): void {
    engine.playGavelStrike();
  },
  playCardPlay(): void {
    engine.playCardPlay();
  },
  playCardImpact(): void {
    engine.playCardImpact();
  },
  playPanelHint(): void {
    engine.playPanelHint();
  },
  playPanelUnlock(): void {
    engine.playPanelUnlock();
  },
  playInspire(): void {
    engine.playInspire();
  },
  playNewStatement(): void {
    engine.playNewStatement();
  },
  playModalPop(): void {
    engine.playModalPop();
  },
  playPanelFanfare(): void {
    engine.playPanelFanfare();
  },
  playDotHit(index: number, isGain: boolean): void {
    engine.playDotHit(index, isGain);
  },
  playCombo(streak?: number): void {
    engine.playCombo(streak);
  },
  playBadHit(): void {
    engine.playBadHit();
  },
  playRecoveryAlert(): void {
    engine.playRecoveryAlert();
  },
  playStamp(): void {
    engine.playStamp();
  },
  playStampApproved(): void {
    engine.playStampApproved();
  },
  playStampPilot(): void {
    engine.playStampPilot();
  },
  playStampHeavy(): void {
    engine.playStampHeavy();
  },
  playStampBurned(): void {
    engine.playStampBurned();
  },
  playApprovalFanfare(): void {
    engine.playApprovalFanfare();
  },
  playMissingSlot(): void {
    engine.playMissingSlot();
  },
  playLessonGet(): void {
    engine.playLessonGet();
  },
  playObjectionSuccess(): void {
    engine.playObjectionSuccess();
  },
  playObjectionFail(): void {
    engine.playObjectionFail();
  },
  playLevelUp(): void {
    engine.playLevelUp();
  },
  playKyuin(): void {
    engine.playKyuin();
  },
  playBurnout(): void {
    engine.playBurnout();
  },
  getVolume(): number {
    return engine.getVolume();
  },
  setVolume(volume: number): void {
    engine.setVolume(volume);
  },
};
