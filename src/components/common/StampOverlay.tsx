import React, { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  Flame,
  Info,
  Sparkles,
  Zap,
} from 'lucide-react';

export interface StampOverlayProps {
  text: string;
  subText?: string;
  variant: 'success' | 'landmine' | 'combo' | 'danger' | 'info';
  visible: boolean;
  onComplete?: () => void;
}

interface VariantStyle {
  badgeBg: string;
  plateBg: string;
  ringColor: string;
  textColor: string;
  subBg: string;
  sparkColor: string;
  tagLabel: string;
  icon: React.ReactNode;
}

const VARIANT_STYLES: Record<StampOverlayProps['variant'], VariantStyle> = {
  success: {
    badgeBg: 'bg-sticky-mint',
    plateBg: 'bg-white',
    ringColor: 'border-accent-success',
    textColor: 'text-accent-success',
    subBg: 'bg-sticky-yellow text-ink',
    sparkColor: '#16A34A',
    tagLabel: 'BREAKTHROUGH!',
    icon: <Sparkles className="w-6 h-6 text-accent-success" strokeWidth={2.6} />,
  },
  landmine: {
    badgeBg: 'bg-sticky-yellow',
    plateBg: 'bg-white bg-hazard-stripe',
    ringColor: 'border-accent-warning',
    textColor: 'text-sticky-coral-deep',
    subBg: 'bg-ink text-sticky-yellow',
    sparkColor: '#EA580C',
    tagLabel: 'LANDMINE FOUND!',
    icon: (
      <AlertTriangle className="w-6 h-6 text-sticky-coral-deep" strokeWidth={2.6} />
    ),
  },
  combo: {
    badgeBg: 'bg-sticky-sky',
    plateBg: 'bg-sticky-yellow',
    ringColor: 'border-accent-primary',
    textColor: 'text-ink',
    subBg: 'bg-accent-primary text-white',
    sparkColor: '#2563EB',
    tagLabel: 'CHAIN COMBO!',
    icon: <Zap className="w-6 h-6 text-accent-primary fill-sticky-sky" strokeWidth={2.6} />,
  },
  danger: {
    badgeBg: 'bg-sticky-rose',
    plateBg: 'bg-white',
    ringColor: 'border-accent-danger',
    textColor: 'text-accent-danger',
    subBg: 'bg-accent-danger text-white',
    sparkColor: '#E11D48',
    tagLabel: 'ALERT!',
    icon: <Flame className="w-6 h-6 text-accent-danger" strokeWidth={2.6} />,
  },
  info: {
    badgeBg: 'bg-sticky-sky',
    plateBg: 'bg-white',
    ringColor: 'border-sticky-sky-deep',
    textColor: 'text-sticky-sky-deep',
    subBg: 'bg-board-subtle text-ink',
    sparkColor: '#0284C7',
    tagLabel: 'CHECK!',
    icon: <Info className="w-6 h-6 text-sticky-sky-deep" strokeWidth={2.6} />,
  },
};

export const StampOverlay: React.FC<StampOverlayProps> = ({
  text,
  subText,
  variant,
  visible,
  onComplete,
}) => {
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    if (!visible) {
      return;
    }
    const timer = window.setTimeout(() => {
      onCompleteRef.current?.();
    }, 950);

    return () => {
      window.clearTimeout(timer);
    };
  }, [visible, text, subText, variant]);

  const style = VARIANT_STYLES[variant];

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key={`${variant}-${text}-${subText ?? ''}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.22 } }}
          className="fixed inset-0 z-40 pointer-events-none flex items-center justify-center p-4"
          aria-live="assertive"
          role="status"
        >
          {/* 軽やかなホワイトフラッシュ（暗転させずポップ感を維持） */}
          <motion.div
            initial={{ opacity: 0.55 }}
            animate={{ opacity: 0 }}
            transition={{ duration: 0.28 }}
            className="absolute inset-0 bg-white"
          />

          {/* 斜めコミック帯 */}
          <motion.div
            initial={{ scaleX: 0, opacity: 0 }}
            animate={{ scaleX: 1, opacity: 0.92 }}
            exit={{ scaleX: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className={`absolute left-0 right-0 h-28 sm:h-32 -rotate-2 border-y-[3px] border-ink bg-comic-dots ${style.badgeBg}`}
          />

          {/* 放射スパーク */}
          <motion.svg
            viewBox="0 0 260 160"
            initial={{ scale: 0.5, opacity: 0, rotate: -10 }}
            animate={{ scale: 1.15, opacity: 1, rotate: 0 }}
            exit={{ scale: 1.3, opacity: 0 }}
            transition={{ duration: 0.32, ease: 'easeOut' }}
            className="absolute w-80 sm:w-[420px] h-auto"
            aria-hidden="true"
          >
            <g stroke={style.sparkColor} strokeWidth="4" strokeLinecap="round">
              <line x1="20" y1="30" x2="48" y2="48" />
              <line x1="240" y1="30" x2="212" y2="48" />
              <line x1="16" y1="126" x2="48" y2="110" />
              <line x1="244" y1="126" x2="212" y2="110" />
              <line x1="130" y1="6" x2="130" y2="26" />
              <line x1="130" y1="134" x2="130" y2="154" />
            </g>
          </motion.svg>

          {/* メインハンコ＆カットインプレート */}
          <motion.div
            initial={{ scale: 2.3, rotate: -14, opacity: 0 }}
            animate={{
              scale: [2.3, 0.92, 1.02, 1],
              rotate: [-14, -3, -4.5, -4],
              opacity: 1,
            }}
            exit={{ scale: 0.9, y: -12, opacity: 0 }}
            transition={{
              duration: 0.34,
              times: [0, 0.55, 0.8, 1],
              ease: 'easeOut',
            }}
            className={`relative max-w-[92vw] rounded-2xl border-[3px] border-ink shadow-pop-lg px-6 py-4 sm:px-9 sm:py-5 ${style.plateBg}`}
          >
            {/* 内側ハンコ二重枠 */}
            <div
              className={`rounded-xl border-[3px] border-dashed px-4 py-2.5 sm:px-6 sm:py-3 ${style.ringColor}`}
            >
              <div className="flex items-center justify-center gap-1.5 mb-1">
                {style.icon}
                <span className="font-mono text-[11px] sm:text-xs font-bold tracking-widest uppercase text-ink-muted">
                  {style.tagLabel}
                </span>
              </div>

              <p
                className={`text-center font-display font-black tracking-tight text-2xl sm:text-4xl leading-tight drop-shadow-[1px_1px_0px_rgba(31,36,48,0.18)] ${style.textColor}`}
              >
                {text}
              </p>

              {subText && (
                <div className="mt-2.5 flex justify-center">
                  <span
                    className={`inline-block rounded-full border-2 border-ink px-3.5 py-0.5 text-xs sm:text-sm font-bold shadow-pop-sm ${style.subBg}`}
                  >
                    {subText}
                  </span>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
