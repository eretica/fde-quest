import { useCallback, useEffect, useRef, useState } from 'react';
import type { Expression } from '@/types';
import { computeVoiceStyle, seedUnit, type SpeechStylePreset } from '@/engine/voiceStyleEngine';

export interface SpeakOptions {
  /** キャラ固有の声質を決める種（avatarSeed など） */
  seed?: string;
  expression?: Expression;
  /** 現在の信頼度 0〜100 */
  trust?: number;
  speechStyle?: SpeechStylePreset;
  /** 読み上げ速度倍率（未指定ならフック設定値） */
  speedMultiplier?: number;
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

export function useSpeechSynthesis(speedMultiplier?: number) {
  const supported = isSupported();
  const [enabled, setEnabled] = useState(true);
  const [speaking, setSpeaking] = useState(false);
  const enabledRef = useRef(enabled);
  enabledRef.current = enabled;
  const speedRef = useRef(speedMultiplier);
  speedRef.current = speedMultiplier;

  const cancel = useCallback(() => {
    if (!isSupported()) return;
    window.speechSynthesis.cancel();
    setSpeaking(false);
  }, []);

  const speak = useCallback((text: string, opts: SpeakOptions = {}) => {
    if (!isSupported() || !enabledRef.current) return;
    const clean = text.replace(/\s+/g, ' ').trim();
    if (!clean) return;
    const synth = window.speechSynthesis;
    synth.cancel();
    const u = new SpeechSynthesisUtterance(clean);
    u.lang = 'ja-JP';
    const { pitch, rate, volume } = resolveVoiceParams({ speedMultiplier: speedRef.current, ...opts });
    u.pitch = pitch;
    u.rate = rate;
    u.volume = volume;
    const ja = synth.getVoices().filter((v) => v.lang.toLowerCase().startsWith('ja'));
    if (ja.length > 0) u.voice = ja[Math.floor(seedUnit(opts.seed ?? '') * ja.length)] ?? ja[0] ?? null;
    u.onstart = () => setSpeaking(true);
    u.onend = () => setSpeaking(false);
    u.onerror = () => setSpeaking(false);
    synth.speak(u);
  }, []);

  const toggleEnabled = useCallback(() => {
    setEnabled((v) => {
      if (v) cancel();
      return !v;
    });
  }, [cancel]);

  // アンマウント時は必ず停止
  useEffect(() => cancel, [cancel]);

  return { supported, enabled, speaking, speak, cancel, toggleEnabled };
}
