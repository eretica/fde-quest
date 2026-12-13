import { useCallback, useEffect, useRef, useState } from 'react';
import type { Expression } from '@/types';

export interface SpeakOptions {
  /** キャラ固有の声質を決める種（avatarSeed など） */
  seed?: string;
  expression?: Expression;
}

/** 文字列から 0〜1 の決定論的な値を作る */
function seedUnit(seed: string): number {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  return (h % 1000) / 1000;
}

/** キャラ（seed）と感情から pitch / rate を決める（純関数） */
export function resolveVoiceParams(opts: SpeakOptions): { pitch: number; rate: number } {
  // キャラごとの基準値: pitch 0.9〜1.3 / rate 0.95〜1.05
  let pitch = 0.9 + seedUnit(opts.seed ?? '') * 0.4;
  let rate = 0.95 + seedUnit(`${opts.seed ?? ''}:rate`) * 0.1;
  switch (opts.expression) {
    case 'impressed':
      pitch += 0.12;
      rate += 0.06;
      break;
    case 'guarded':
      pitch -= 0.08;
      rate -= 0.06;
      break;
    case 'sweating':
      pitch -= 0.05;
      rate -= 0.12;
      break;
    case 'angry':
      pitch -= 0.1;
      rate += 0.04;
      break;
    default:
      break;
  }
  return {
    pitch: Math.min(2, Math.max(0.5, pitch)),
    rate: Math.min(1.5, Math.max(0.7, rate)),
  };
}

const isSupported = () =>
  typeof window !== 'undefined' &&
  'speechSynthesis' in window &&
  typeof SpeechSynthesisUtterance !== 'undefined';

export function useSpeechSynthesis() {
  const supported = isSupported();
  const [enabled, setEnabled] = useState(true);
  const [speaking, setSpeaking] = useState(false);
  const enabledRef = useRef(enabled);
  enabledRef.current = enabled;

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
    const { pitch, rate } = resolveVoiceParams(opts);
    u.pitch = pitch;
    u.rate = rate;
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
