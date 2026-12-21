import { useCallback, useEffect, useRef, useState } from 'react';
import type { Expression } from '@/types';
import {
  buildWebSpeechPlan,
  computeVoiceStyle,
  computeVoicevoxProfile,
  pickBestJapaneseVoice,
  type PersonaVoiceKind,
  type SpeechStylePreset,
} from '@/engine/voiceStyleEngine';
import { probeVoicevox, speakWithVoicevox, type VoicevoxPlayback } from '@/engine/voicevoxClient';

/** 現在利用中の TTS エンジン */
export type TtsEngine = 'voicevox' | 'webspeech' | 'none';

export interface SpeakOptions {
  /** キャラ固有の声質を決める種（avatarSeed など） */
  seed?: string;
  expression?: Expression;
  /** 現在の信頼度 0〜100 */
  trust?: number;
  speechStyle?: SpeechStylePreset;
  /** 読み上げ速度倍率（未指定ならフック設定値） */
  speedMultiplier?: number;
  /** 話し方ペルソナ（未指定は seed から決定論的に選ぶ） */
  persona?: PersonaVoiceKind;
}

/** キャラ（seed）・感情・信頼度から pitch / rate / volume を決める（純関数） */
export function resolveVoiceParams(opts: SpeakOptions): { pitch: number; rate: number; volume: number } {
  const { pitch, rate, volume } = computeVoiceStyle({
    avatarSeed: opts.seed,
    expression: opts.expression,
    trust: opts.trust ?? 50,
    speechStyle: opts.speechStyle,
    speedMultiplier: opts.speedMultiplier,
  });
  return { pitch, rate, volume };
}

const isSupported = () =>
  typeof window !== 'undefined' &&
  'speechSynthesis' in window &&
  typeof SpeechSynthesisUtterance !== 'undefined';

const canProbeVoicevox = () => typeof window !== 'undefined' && typeof fetch === 'function';

export function useSpeechSynthesis(speedMultiplier?: number) {
  const webSupported = isSupported();
  const [enabled, setEnabled] = useState(true);
  const [speaking, setSpeaking] = useState(false);
  const [voicevoxAvailable, setVoicevoxAvailable] = useState(false);
  const enabledRef = useRef(enabled);
  enabledRef.current = enabled;
  const speedRef = useRef(speedMultiplier);
  speedRef.current = speedMultiplier;
  const voicevoxRef = useRef(false);
  const playbackRef = useRef<VoicevoxPlayback | null>(null);
  const tokenRef = useRef(0);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const recheckVoicevox = useCallback(async () => {
    if (!canProbeVoicevox()) return false;
    const ok = await probeVoicevox();
    voicevoxRef.current = ok;
    setVoicevoxAvailable(ok);
    return ok;
  }, []);

  // 起動時に一度プローブ（未起動/公開環境では静かに webspeech のまま）
  useEffect(() => {
    void recheckVoicevox();
  }, [recheckVoicevox]);

  const cancel = useCallback(() => {
    tokenRef.current++;
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
    playbackRef.current?.cancel();
    playbackRef.current = null;
    if (isSupported()) window.speechSynthesis.cancel();
    setSpeaking(false);
  }, []);

  const speakWebSpeech = useCallback((clean: string, opts: SpeakOptions, token: number) => {
    if (!isSupported()) return;
    const synth = window.speechSynthesis;
    const style = computeVoiceStyle({
      avatarSeed: opts.seed,
      expression: opts.expression,
      trust: opts.trust ?? 50,
      speechStyle: opts.speechStyle,
      speedMultiplier: opts.speedMultiplier ?? speedRef.current,
    });
    const plan = buildWebSpeechPlan(clean, style);
    if (plan.length === 0) return;
    const voice = pickBestJapaneseVoice(synth.getVoices(), opts.seed);
    const playAt = (i: number) => {
      if (token !== tokenRef.current || i >= plan.length) return;
      const seg = plan[i]!;
      const u = new SpeechSynthesisUtterance(seg.text);
      u.lang = 'ja-JP';
      u.pitch = seg.pitch;
      u.rate = seg.rate;
      u.volume = seg.volume;
      if (voice) u.voice = voice;
      if (i === 0) u.onstart = () => setSpeaking(true);
      const last = i === plan.length - 1;
      u.onend = () => {
        if (token !== tokenRef.current) return;
        if (last) {
          setSpeaking(false);
          return;
        }
        // チャンク間に人間らしい短い間を入れる
        const t = setTimeout(() => playAt(i + 1), seg.pauseMs);
        timersRef.current.push(t);
      };
      u.onerror = () => {
        if (token === tokenRef.current) setSpeaking(false);
      };
      synth.speak(u);
    };
    playAt(0);
  }, []);

  const speak = useCallback(
    (text: string, opts: SpeakOptions = {}) => {
      if (!enabledRef.current) return;
      const clean = text.replace(/\s+/g, ' ').trim();
      if (!clean) return;
      if (!isSupported() && !voicevoxRef.current) return;
      cancel();
      const token = tokenRef.current;
      if (voicevoxRef.current) {
        const profile = computeVoicevoxProfile({
          avatarSeed: opts.seed,
          expression: opts.expression,
          trust: opts.trust ?? 50,
          speechStyle: opts.speechStyle,
          speedMultiplier: opts.speedMultiplier ?? speedRef.current,
          persona: opts.persona,
        });
        const pb = speakWithVoicevox(clean, profile, {
          onStart: () => {
            if (token === tokenRef.current) setSpeaking(true);
          },
        });
        playbackRef.current = pb;
        pb.done.then(
          () => {
            if (token === tokenRef.current) setSpeaking(false);
          },
          () => {
            // 未再生で失敗 → 接続状態を更新して Web Speech へシームレスにフォールバック
            voicevoxRef.current = false;
            setVoicevoxAvailable(false);
            if (token === tokenRef.current) speakWebSpeech(clean, opts, token);
          },
        );
        return;
      }
      speakWebSpeech(clean, opts, token);
    },
    [cancel, speakWebSpeech],
  );

  const toggleEnabled = useCallback(() => {
    setEnabled((v) => {
      if (v) cancel();
      return !v;
    });
  }, [cancel]);

  // アンマウント時は必ず停止
  useEffect(() => cancel, [cancel]);

  const engine: TtsEngine = voicevoxAvailable ? 'voicevox' : webSupported ? 'webspeech' : 'none';

  return {
    supported: webSupported || voicevoxAvailable,
    enabled,
    speaking,
    speak,
    cancel,
    toggleEnabled,
    /** 拡張: 現在の利用エンジン / VOICEVOX 接続状態 / 再チェック */
    engine,
    voicevoxAvailable,
    recheckVoicevox,
  };
}
