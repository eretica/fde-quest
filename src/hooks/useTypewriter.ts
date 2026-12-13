import { useCallback, useEffect, useRef, useState } from 'react';
import { sfx } from '@/audio/sfx';

/** 1文字あたりの送り時間（18〜24ms でテンポよく） */
export const TYPEWRITER_CHAR_MS = 20;

const SILENT_CHAR_RE = /^[\s、。,.!?！？「」『』（）()・…]$/;
/** 文字送りSEは毎文字ではなく、この文字数ごとに間引いて鳴らす */
const TICK_EVERY = 3;

export interface UseTypewriterOptions {
  /** 1文字あたりのms。既定 TYPEWRITER_CHAR_MS */
  charMs?: number;
  /** true なら最初から全文表示（過去ログ・スキップ済み） */
  instant?: boolean;
  muted?: boolean;
  /** 話者ごとの声の高さ（sfx.playTypeTick の pitch） */
  pitch?: number;
  /** 全文表示が終わった（スキップ含む）ときに1回だけ呼ばれる */
  onDone?: () => void;
}

export interface UseTypewriterResult {
  shown: string;
  done: boolean;
  /** 即全文表示にする */
  skip: () => void;
}

/**
 * セリフのタイプライター表示。text が変わるたびに頭から送り直す。
 * 完了（skip 含む）後に done=true になるので、光るワードのクリック解禁などに使う。
 */
export function useTypewriter(text: string, options: UseTypewriterOptions = {}): UseTypewriterResult {
  const { charMs = TYPEWRITER_CHAR_MS, instant = false, muted = false, pitch = 1, onDone } = options;
  const chars = useRef<string[]>([]);
  chars.current = Array.from(text);
  const total = chars.current.length;

  const [count, setCount] = useState(() => (instant ? total : 0));
  const [trackedText, setTrackedText] = useState(text);
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;
  const doneNotified = useRef(false);

  // text が変わったら送り直す（レンダー中の state 調整で、旧文面が一瞬全文で出るのを防ぐ）
  if (trackedText !== text) {
    setTrackedText(text);
    setCount(instant ? total : 0);
    doneNotified.current = false;
  }

  const done = count >= total;

  useEffect(() => {
    if (!done || doneNotified.current) return;
    doneNotified.current = true;
    onDoneRef.current?.();
  }, [done, text]);

  useEffect(() => {
    if (instant) setCount(chars.current.length);
  }, [instant, text]);

  useEffect(() => {
    if (instant || count >= total) return;
    const timer = window.setTimeout(() => {
      const ch = chars.current[count] ?? '';
      if (!muted && ch && !SILENT_CHAR_RE.test(ch) && count % TICK_EVERY === 0) {
        sfx.playTypeTick(pitch);
      }
      setCount(count + 1);
    }, charMs);
    return () => window.clearTimeout(timer);
  }, [count, total, instant, charMs, muted, pitch, text]);

  const skip = useCallback(() => setCount(chars.current.length), []);

  return { shown: chars.current.slice(0, count).join(''), done, skip };
}
