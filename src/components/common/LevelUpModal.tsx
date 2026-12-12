import React, { useEffect, useMemo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Layers, Sparkles } from 'lucide-react';
import { sfx } from '@/audio/sfx';
import type { SkillCard } from '@/types';
import { SkillCardView } from './SkillCardView';

export interface LevelUpModalProps {
  open: boolean;
  previousLevel: number;
  newLevel: number;
  newLevelTitle: string;
  previousDeckCapacity: number;
  newDeckCapacity: number;
  newlyUnlockedCards: SkillCard[];
  onClose: () => void;
}

const CONFETTI_COLORS = [
  'bg-sticky-yellow',
  'bg-sticky-coral',
  'bg-sticky-sky',
  'bg-sticky-mint',
  'bg-accent-primary',
];
const CONFETTI_COUNT = 36;
const RAY_COUNT = 14;

/** 紙吹雪の位置・タイミングを決定論的に生成（再レンダリングで散らばり直さない） */
function buildConfetti() {
  return Array.from({ length: CONFETTI_COUNT }, (_, i) => {
    const frac = (n: number) => (Math.sin((i + 1) * n) * 10000) % 1;
    const abs = (n: number) => Math.abs(frac(n));
    return {
      id: i,
      left: Math.round(abs(12.9898) * 100),
      delay: abs(78.233) * 0.9,
      duration: 2.2 + abs(37.719) * 1.8,
      drift: Math.round((abs(4.1414) - 0.5) * 160),
      rotate: Math.round(abs(9.1) * 720) - 360,
      size: 8 + Math.round(abs(2.71) * 8),
      color: CONFETTI_COLORS[i % CONFETTI_COLORS.length]!,
    };
  });
}

export const LevelUpModal: React.FC<LevelUpModalProps> = ({
  open,
  previousLevel,
  newLevel,
  newLevelTitle,
  previousDeckCapacity,
  newDeckCapacity,
  newlyUnlockedCards,
  onClose,
}) => {
  const confetti = useMemo(buildConfetti, []);
  const deckExpanded = newDeckCapacity > previousDeckCapacity;

  // Enter / Space でも閉じられる
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        sfx.playClick();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="level-up-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.2 } }}
          className="fixed inset-0 z-[60] flex items-center justify-center bg-ink/70 backdrop-blur-[3px] p-3 sm:p-5 overflow-hidden"
          role="dialog"
          aria-modal="true"
          aria-label="レベルアップ"
        >
          {/* 放射光 */}
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 w-[160vmax] h-[160vmax] -translate-x-1/2 -translate-y-1/2 opacity-40"
            animate={{ rotate: 360 }}
            transition={{ duration: 40, repeat: Infinity, ease: 'linear' }}
            style={{
              background: `repeating-conic-gradient(from 0deg, rgba(255,214,64,0.75) 0deg ${
                180 / RAY_COUNT
              }deg, transparent ${180 / RAY_COUNT}deg ${360 / RAY_COUNT}deg)`,
            }}
          />

          {/* 紙吹雪 */}
          {confetti.map((c) => (
            <motion.span
              key={c.id}
              aria-hidden="true"
              className={`pointer-events-none absolute top-0 rounded-sm border border-ink ${c.color}`}
              style={{ left: `${c.left}%`, width: c.size, height: c.size * 1.4 }}
              initial={{ y: -40, opacity: 1, rotate: 0 }}
              animate={{ y: '110vh', x: c.drift, rotate: c.rotate }}
              transition={{
                duration: c.duration,
                delay: c.delay,
                repeat: Infinity,
                ease: 'easeIn',
              }}
            />
          ))}

          {/* 本体 */}
          <motion.div
            initial={{ scale: 0.3, rotate: -8, opacity: 0 }}
            animate={{ scale: 1, rotate: 0, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 260, damping: 16 }}
            className="relative w-full max-w-3xl max-h-[92dvh] overflow-y-auto rounded-3xl border-[4px] border-ink bg-board-bg shadow-pop-lg"
          >
            <div className="bg-sticky-yellow bg-comic-dots border-b-[4px] border-ink px-5 py-5 text-center space-y-3">
              <motion.div
                animate={{ scale: [1, 1.08, 1] }}
                transition={{ duration: 0.9, repeat: Infinity }}
                className="font-display text-3xl sm:text-5xl font-black text-ink tracking-wide"
              >
                🎉 LEVEL UP!!
              </motion.div>

              <div className="flex items-center justify-center gap-3 sm:gap-5 font-mono font-black text-ink">
                <span className="text-2xl sm:text-4xl opacity-70">Lv.{previousLevel}</span>
                <ArrowRight className="w-7 h-7 sm:w-10 sm:h-10" strokeWidth={3} />
                <motion.span
                  initial={{ scale: 0.4 }}
                  animate={{ scale: [0.4, 1.4, 1] }}
                  transition={{ delay: 0.35, duration: 0.5 }}
                  className="text-4xl sm:text-6xl text-accent-primary"
                >
                  Lv.{newLevel}
                </motion.span>
              </div>

              <div className="inline-flex items-center gap-2 rounded-full border-[3px] border-ink bg-board-surface px-4 py-1.5 shadow-pop-sm text-sm sm:text-lg font-black text-ink">
                <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-accent-primary" />
                <span>新称号：{newLevelTitle}</span>
              </div>
            </div>

            <div className="px-4 py-5 sm:px-6 space-y-5">
              {deckExpanded && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 }}
                  className="flex justify-center"
                >
                  <span className="inline-flex items-center gap-2 rounded-xl border-[3px] border-ink bg-sticky-mint px-4 py-2 text-base sm:text-lg font-black text-ink shadow-pop-sm">
                    <Layers className="w-5 h-5" />
                    手札枠 {previousDeckCapacity}枚 → {newDeckCapacity}枚 UP!
                  </span>
                </motion.div>
              )}

              {newlyUnlockedCards.length > 0 && (
                <div className="space-y-3">
                  <div className="text-center text-sm sm:text-base font-black text-ink">
                    ✨ 新しいスキルカードが解放されました（{newlyUnlockedCards.length}枚）
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                    {newlyUnlockedCards.map((card, idx) => (
                      <motion.div
                        key={card.id}
                        initial={{ opacity: 0, y: 24, rotate: -4 }}
                        animate={{ opacity: 1, y: 0, rotate: 0 }}
                        transition={{
                          delay: 0.6 + idx * 0.15,
                          type: 'spring',
                          stiffness: 280,
                          damping: 18,
                        }}
                      >
                        <SkillCardView card={card} variant="grid" selected />
                      </motion.div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex justify-center pt-1">
                <button
                  type="button"
                  onClick={() => {
                    sfx.playClick();
                    onClose();
                  }}
                  className="btn-pop inline-flex items-center gap-2 rounded-2xl bg-accent-primary px-8 py-3.5 text-base sm:text-xl font-black text-white"
                >
                  <span>[ 新しい力で結果を見る！ ]</span>
                  <ArrowRight className="w-5 h-5" strokeWidth={3} />
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
