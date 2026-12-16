import React, { useEffect, useRef } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Sparkles } from 'lucide-react';

export interface LevelUpCutinProps {
  open: boolean;
  previousLevel: number;
  newLevel: number;
  /** 新しい称号（ADR-0016: レベルは称号と成長記録だけ） */
  newLevelTitle: string;
  /** 自動で消えた／クリックで消したとき */
  onClose: () => void;
}

/** 表示時間（ms）。prefers-reduced-motion では短く */
const SHOW_MS = 2300;
const SHOW_MS_REDUCED = 1200;

/**
 * レベルアップのカットイン。仲間集めの『助け舟』カットインと同じ明るいパステル帯（ink の縁取り）を画面中央に出し、
 * 約2.3秒で自動で消える。下の画面は操作をふさがない（帯の外はクリックが素通り。帯をクリックすると即座に消える）。
 */
export const LevelUpCutin: React.FC<LevelUpCutinProps> = ({
  open,
  previousLevel,
  newLevel,
  newLevelTitle,
  onClose,
}) => {
  const reduceMotion = useReducedMotion() ?? false;
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    if (!open) return;
    const t = window.setTimeout(() => closeRef.current(), reduceMotion ? SHOW_MS_REDUCED : SHOW_MS);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeRef.current();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener('keydown', onKey);
    };
  }, [open, reduceMotion]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="level-up-cutin"
          role="status"
          aria-live="polite"
          aria-label="レベルアップ"
          className="fixed inset-0 z-[60] pointer-events-none flex items-center justify-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.2 } }}
        >
          <motion.div
            aria-hidden
            className="absolute -inset-x-8 h-[200px] -skew-y-2 bg-gradient-to-r from-sticky-yellow via-sticky-mint to-sticky-sky border-y-4 border-ink shadow-[0_6px_0_#1F2430]"
            initial={reduceMotion ? false : { scaleX: 0, originX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
          />
          <motion.button
            type="button"
            onClick={() => closeRef.current()}
            aria-label="レベルアップの表示を閉じる"
            className="pointer-events-auto relative flex flex-col items-center gap-1.5 px-6 py-2 text-center text-ink cursor-pointer"
            initial={reduceMotion ? false : { x: '60vw', opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 260, damping: 24, delay: 0.08 }}
          >
            <span className="text-3xl sm:text-5xl font-black tracking-wide drop-shadow-[3px_3px_0_#ffffff]">
              🎉 レベルアップしました！
            </span>
            <span className="flex items-center gap-2 font-mono text-lg sm:text-2xl font-black">
              <span className="opacity-70">Lv.{previousLevel}</span>
              <ArrowRight className="w-5 h-5 sm:w-6 sm:h-6" strokeWidth={3} aria-hidden />
              <span>Lv.{newLevel}</span>
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border-[3px] border-ink bg-board-surface px-4 py-1 text-sm sm:text-lg font-black shadow-pop-sm">
              <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-accent-primary" aria-hidden />
              新称号：{newLevelTitle}
            </span>
          </motion.button>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
