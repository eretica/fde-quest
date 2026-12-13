import type { Expression } from '@/types';

/** 読み上げ方言/口調プリセット */
export type SpeechStylePreset = 'standard' | 'kansai' | 'energetic' | 'calm';

/** TTS プロバイダ種別（将来 VOICEVOX 等へ差し替える拡張ポイント） */
export type TtsProviderKind = 'web_speech' | 'voicevox_local';

export interface VoiceStyleInput {
  avatarSeed?: string;
  expression?: Expression;
  /** 0〜100 */
  trust: number;
  speechStyle?: SpeechStylePreset;
  /** 読み上げ速度の倍率（デフォルト 1.25） */
  speedMultiplier?: number;
}

export const DEFAULT_SPEED_MULTIPLIER = 1.25;

export interface VoiceStyle {
  pitch: number;
  rate: number;
  volume: number;
  /** 文間ポーズ（ms）。プロバイダが対応する場合に使う */
  pauseMs: number;
  styleLabel: string;
}

/** プロバイダごとの安全範囲（Web Speech API 基準。voicevox は speedScale/pitchScale 相当へ変換して使う） */
export const VOICE_STYLE_LIMITS = {
  pitch: { min: 0.5, max: 2 },
  rate: { min: 0.85, max: 1.85 },
  volume: { min: 0.6, max: 1 },
  pauseMs: { min: 0, max: 800 },
} as const;

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
const round2 = (v: number) => Math.round(v * 100) / 100;

/** 文字列から 0〜1 の決定論的な値を作る */
export function seedUnit(seed: string): number {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  return (h % 1000) / 1000;
}

const PRESET_DELTA: Record<SpeechStylePreset, { pitch: number; rate: number; pauseMs: number }> = {
  standard: { pitch: 0, rate: 0, pauseMs: 0 },
  kansai: { pitch: 0.04, rate: 0.04, pauseMs: -30 },
  energetic: { pitch: 0.08, rate: 0.08, pauseMs: -60 },
  calm: { pitch: -0.05, rate: -0.06, pauseMs: 80 },
};

const EXPRESSION_DELTA: Record<Expression, { pitch: number; rate: number; volume: number }> = {
  neutral: { pitch: 0, rate: 0, volume: 0 },
  impressed: { pitch: 0.12, rate: 0.06, volume: 0 },
  guarded: { pitch: -0.08, rate: -0.06, volume: -0.1 },
  sweating: { pitch: -0.05, rate: -0.12, volume: -0.1 },
  angry: { pitch: -0.1, rate: 0.04, volume: 0 },
};

/** 信頼度・表情・キャラ設定から声色/テンポを決定論的に算出する（純関数） */
export function computeVoiceStyle(input: VoiceStyleInput): VoiceStyle {
  const seed = input.avatarSeed ?? '';
  const trust = clamp(Number.isFinite(input.trust) ? input.trust : 50, 0, 100);
  const preset = PRESET_DELTA[input.speechStyle ?? 'standard'];
  const expr = EXPRESSION_DELTA[input.expression ?? 'neutral'];

  // キャラごとの基準値: pitch 0.9〜1.3 / rate 1.0〜1.1（のんびりしすぎないよう standard は 1.05 前後）
  let pitch = 0.9 + seedUnit(seed) * 0.4;
  let rate = 1.0 + seedUnit(`${seed}:rate`) * 0.1;
  let volume = 1;
  let pauseMs = 250;
  let label: string;

  if (trust >= 75) {
    pitch += 0.05;
    rate += 0.05;
    pauseMs -= 50;
    label = '明るくテンポ良く';
  } else if (trust <= 35) {
    pitch -= 0.05;
    rate -= 0.06;
    volume -= 0.1;
    pauseMs += 150;
    label = '重く距離感のある';
  } else {
    label = '落ち着いた通常';
  }

  pitch += preset.pitch + expr.pitch;
  rate += preset.rate + expr.rate;
  volume += expr.volume;
  pauseMs += preset.pauseMs;

  const speed = Number.isFinite(input.speedMultiplier) ? (input.speedMultiplier as number) : DEFAULT_SPEED_MULTIPLIER;
  rate *= speed;

  return {
    pitch: round2(clamp(pitch, VOICE_STYLE_LIMITS.pitch.min, VOICE_STYLE_LIMITS.pitch.max)),
    rate: round2(clamp(rate, VOICE_STYLE_LIMITS.rate.min, VOICE_STYLE_LIMITS.rate.max)),
    volume: round2(clamp(volume, VOICE_STYLE_LIMITS.volume.min, VOICE_STYLE_LIMITS.volume.max)),
    pauseMs: Math.round(clamp(pauseMs, VOICE_STYLE_LIMITS.pauseMs.min, VOICE_STYLE_LIMITS.pauseMs.max)),
    styleLabel: label,
  };
}
