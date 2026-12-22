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
  /** 発話が最後まで完了したときに呼ばれる（キャンセル時は呼ばれない） */
  onEnd?: () => void;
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
  /** 再生中の速度変更ハンドラ（VOICEVOX / Web Speech のどちらか一方が入る） */
  const rateCtlRef = useRef<((rate: number) => void) | null>(null);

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
    rateCtlRef.current = null;
    if (isSupported()) window.speechSynthesis.cancel();
    setSpeaking(false);
  }, []);

  const speakWebSpeech = useCallback((clean: string, opts: SpeakOptions, token: number) => {
    if (!isSupported()) return;
    const synth = window.speechSynthesis;
    const run = {
      rate: opts.speedMultiplier ?? speedRef.current,
      index: 0,
      /** 現在チャンク内で読み終えた文字数（onboundary から追跡） */
      progress: 0,
      gen: 0,
    };
    const buildPlan = () =>
      buildWebSpeechPlan(
        clean,
        computeVoiceStyle({
          avatarSeed: opts.seed,
          expression: opts.expression,
          trust: opts.trust ?? 50,
          speechStyle: opts.speechStyle,
          speedMultiplier: run.rate,
        }),
        opts.expression,
      );
    let plan = buildPlan();
    if (plan.length === 0) return;
    const voice = pickBestJapaneseVoice(synth.getVoices(), opts.seed);
    const finishChunk = (i: number, pauseMs: number) => {
      if (i >= plan.length - 1) {
        setSpeaking(false);
        rateCtlRef.current = null;
        opts.onEnd?.();
        return;
      }
      // チャンク間に人間らしい短い間を入れる（間の最中に速度が変わっても plan は最新を参照）
      const t = setTimeout(() => playAt(i + 1, 0), pauseMs);
      timersRef.current.push(t);
    };
    const playAt = (i: number, resumeFrom: number) => {
      if (token !== tokenRef.current || i >= plan.length) return;
      const seg = plan[i]!;
      const text = seg.text.slice(resumeFrom);
      if (!text.trim()) {
        finishChunk(i, seg.pauseMs);
        return;
      }
      const gen = ++run.gen;
      run.index = i;
      run.progress = resumeFrom;
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'ja-JP';
      u.pitch = seg.pitch;
      u.rate = seg.rate;
      u.volume = seg.volume;
      if (voice) u.voice = voice;
      u.onstart = () => {
        if (gen === run.gen && token === tokenRef.current) setSpeaking(true);
      };
      u.onboundary = (e) => {
        if (gen === run.gen && typeof e.charIndex === 'number') run.progress = resumeFrom + e.charIndex;
      };
      u.onend = () => {
        if (gen !== run.gen || token !== tokenRef.current) return;
        finishChunk(i, seg.pauseMs);
      };
      u.onerror = () => {
        if (gen === run.gen && token === tokenRef.current) setSpeaking(false);
      };
      synth.speak(u);
    };
    // 再生中の速度変更: 現在の発話を止め、残り（途中なら読み残し）を新しい rate で即再開
    rateCtlRef.current = (rate) => {
      if (token !== tokenRef.current || rate === run.rate) return;
      run.rate = rate;
      plan = buildPlan();
      if (!synth.speaking && !synth.pending) return; // 間の最中: タイマーが新 plan で次を再生する
      const i = run.index;
      const from = run.progress;
      run.gen++; // 旧 utterance のコールバックを無効化
      synth.cancel();
      const t = setTimeout(() => playAt(i, from), 20); // cancel 直後の speak 取りこぼし対策
      timersRef.current.push(t);
    };
    playAt(0, 0);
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
        const baseInput = {
          avatarSeed: opts.seed,
          expression: opts.expression,
          trust: opts.trust ?? 50,
          speechStyle: opts.speechStyle,
          speedMultiplier: opts.speedMultiplier ?? speedRef.current,
          persona: opts.persona,
        };
        const profile = computeVoicevoxProfile(baseInput);
        const pb = speakWithVoicevox(clean, profile, {
          onStart: () => {
            if (token === tokenRef.current) setSpeaking(true);
          },
        });
        playbackRef.current = pb;
        // 再生中の速度変更: 新旧プロファイルの speedScale 比で再生速度を即時更新（次回発話と同じ体感速度になる）
        rateCtlRef.current = (rate) => {
          const next = computeVoicevoxProfile({ ...baseInput, speedMultiplier: rate });
          if (profile.speedScale > 0) pb.setRateMultiplier(next.speedScale / profile.speedScale);
        };
        pb.done.then(
          () => {
            if (token === tokenRef.current) {
              setSpeaking(false);
              rateCtlRef.current = null;
              opts.onEnd?.();
            }
          },
          () => {
            // 未再生で失敗 → 接続状態を更新して Web Speech へシームレスにフォールバック
            rateCtlRef.current = null;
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

  /** 再生中の発話の速度倍率を即時変更する（再生していなければ何もしない） */
  const setRate = useCallback((rate: number) => {
    if (!Number.isFinite(rate) || rate <= 0) return;
    rateCtlRef.current?.(rate);
  }, []);

  // フックの速度設定が変わったら再生中の発話にも即反映
  useEffect(() => {
    if (speedMultiplier !== undefined) setRate(speedMultiplier);
  }, [speedMultiplier, setRate]);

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
    /** 拡張: 再生中でも速度倍率を即時変更 */
    setRate,
    /** 拡張: 現在の利用エンジン / VOICEVOX 接続状態 / 再チェック */
    engine,
    voicevoxAvailable,
    recheckVoicevox,
  };
}
