import React, { useEffect, useMemo, useRef, useState } from 'react';
import { sfx } from '@/audio/sfx';
import { GlossaryText } from './GlossaryText';

export interface TypewriterTextProps {
  text: string;
  speed: 'normal' | 'fast' | 'instant';
  muted?: boolean;
  speakerPitch?: number;
  enableGlossary?: boolean;
  onComplete?: () => void;
  className?: string;
}

const CHAR_INTERVAL_MS: Record<'normal' | 'fast', number> = {
  normal: 16,
  fast: 8,
};

const SILENT_CHAR_RE = /^[\s、。,.!?！？「」『』（）()・…]$/;

export const TypewriterText: React.FC<TypewriterTextProps> = ({
  text,
  speed,
  muted = false,
  speakerPitch = 1,
  enableGlossary = true,
  onComplete,
  className = '',
}) => {
  const chars = useMemo(() => Array.from(text), [text]);
  const [visibleCount, setVisibleCount] = useState<number>(() =>
    speed === 'instant' ? chars.length : 0
  );

  const completedRef = useRef<boolean>(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  // text または speed が変わった時に表示をリセット
  useEffect(() => {
    completedRef.current = false;
    if (speed === 'instant' || chars.length === 0) {
      setVisibleCount(chars.length);
      completedRef.current = true;
      onCompleteRef.current?.();
      return;
    }
    setVisibleCount(0);
  }, [text, speed, chars.length]);

  useEffect(() => {
    if (speed === 'instant' || visibleCount >= chars.length) {
      if (!completedRef.current && visibleCount >= chars.length) {
        completedRef.current = true;
        onCompleteRef.current?.();
      }
      return;
    }

    const intervalMs = CHAR_INTERVAL_MS[speed];
    const timer = window.setTimeout(() => {
      const nextIndex = visibleCount;
      const nextChar = chars[nextIndex] ?? '';
      const nextCount = nextIndex + 1;

      setVisibleCount(nextCount);

      if (!muted && nextChar && !SILENT_CHAR_RE.test(nextChar) && nextCount % 2 === 1) {
        sfx.playTypeTick(speakerPitch);
      }

      if (nextCount >= chars.length && !completedRef.current) {
        completedRef.current = true;
        onCompleteRef.current?.();
      }
    }, intervalMs);

    return () => {
      window.clearTimeout(timer);
    };
  }, [visibleCount, chars, speed, muted, speakerPitch]);

  const isTyping = visibleCount < chars.length;
  const shownText = chars.slice(0, visibleCount).join('');

  const handleRevealAll = () => {
    if (!isTyping) {
      return;
    }
    setVisibleCount(chars.length);
    if (!completedRef.current) {
      completedRef.current = true;
      onCompleteRef.current?.();
    }
  };

  return (
    <div
      onClick={handleRevealAll}
      onKeyDown={(e) => {
        if (isTyping && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          handleRevealAll();
        }
      }}
      role={isTyping ? 'button' : undefined}
      tabIndex={isTyping ? 0 : undefined}
      title={isTyping ? 'クリックで全文を表示' : undefined}
      className={`relative whitespace-pre-wrap leading-relaxed ${
        isTyping ? 'cursor-pointer select-none' : ''
      } ${className}`}
    >
      <span>
        {isTyping || !enableGlossary ? shownText : <GlossaryText text={text} />}
      </span>
      {isTyping && (
        <span
          className="inline-block ml-1 text-accent-primary font-bold animate-bounce"
          aria-hidden="true"
        >
          ▾
        </span>
      )}
    </div>
  );
};
