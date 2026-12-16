import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { sfx } from '@/audio/sfx';
import type { SkillCard } from '@/types';
import { CATEGORY_THEMES, resolveCardIcon } from './SkillCardView';

/** 投擲→ヒット演出の全体尺（ms）。この後に TurnResolutionModal へ繋ぐ */
export const CARD_THROW_DURATION_MS = 500;
/** カードが着弾する瞬間（ms） */
const CARD_FLIGHT_MS = 260;
/** 着弾エフェクトの尺（ms） */
const IMPACT_FX_MS = 240;

/** クライアントの顔アップ位置（画面中央やや上）の目安 */
const TARGET_LEFT = '50%';
const TARGET_TOP = '38%';

const SPARK_ANGLES = [0, 45, 90, 135, 180, 225, 270, 315];

export interface CardThrowOverlayProps {
  /** 投擲中のカード。null で非表示 */
  card: SkillCard | null;
  /** 着弾の瞬間に呼ばれる（顔アップの振動などに利用） */
  onImpact?: () => void;
}

/**
 * カード実行時に TurnResolutionModal より前に必ず見せる約500msの投擲演出。
 * 実物風カードが画面下部から弧を描いて260msで着弾し、衝撃波・火花・「DON!!」が弾ける。
 */
export function CardThrowOverlay({ card, onImpact }: CardThrowOverlayProps) {
  const reduceMotion = useReducedMotion();
  const [impact, setImpact] = useState(false);
  const cardId = card?.id ?? null;

  useEffect(() => {
    setImpact(false);
    if (!cardId) return;
    const timer = window.setTimeout(() => {
      setImpact(true);
      sfx.playCardImpact();
      onImpact?.();
    }, CARD_FLIGHT_MS);
    return () => window.clearTimeout(timer);
    // 同一カードの連続投擲でも card オブジェクトの参照が変わるたび再生する
  }, [card, cardId, onImpact]);

  const theme = card ? CATEGORY_THEMES[card.category] : null;
  const Icon = card ? resolveCardIcon(card.icon, card.category) : null;

  return (
    <AnimatePresence>
      {card && theme && Icon && (
        <motion.div
          key={`throw-${card.id}`}
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-[60] overflow-hidden bg-ink/25"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.12 } }}
          transition={{ duration: 0.06 }}
        >
          {/* 画面下部中央 → 顔アップへ弧を描いて飛翔する実物風カード */}
          <div
            className="absolute left-1/2 top-1/2 -ml-[72px] -mt-[88px]"
            style={{ width: 144 }}
          >
            <motion.div
              className="w-full rounded-xl border-[3px] border-ink bg-white shadow-pop-lg overflow-hidden text-center"
              initial={
                reduceMotion
                  ? { opacity: 0 }
                  : { y: '42vh', scale: 0.9, rotate: -10, opacity: 1 }
              }
              animate={
                reduceMotion
                  ? { opacity: [0, 1, 1, 0] }
                  : {
                      // 弧を描くよう x を中間でふくらませる
                      x: ['-3vw', '6vw', '0vw'],
                      y: ['42vh', '10vh', '-12vh'],
                      scale: [0.9, 1.1, 1.18],
                      rotate: [-10, -2, 4],
                      opacity: 1,
                    }
              }
              transition={{
                duration: CARD_FLIGHT_MS / 1000,
                times: reduceMotion ? undefined : [0, 0.55, 1],
                ease: 'easeIn',
              }}
            >
              <div
                className={`${theme.bandBg} border-b-[3px] border-ink px-2 py-1 text-[10px] font-black tracking-wider text-ink leading-none`}
              >
                {theme.label}
              </div>
              <div className="px-2 pt-2 pb-2.5 space-y-1.5">
                <div
                  className={`mx-auto flex h-12 w-12 items-center justify-center rounded-full border-[3px] border-ink ${theme.badgeBg}`}
                >
                  <Icon className="h-7 w-7 text-ink" strokeWidth={2.6} />
                </div>
                <div className="text-sm font-black text-ink leading-tight">
                  {card.name}
                </div>
              </div>
            </motion.div>
          </div>

          {impact && (
            <>
              {/* 白フラッシュ */}
              <motion.div
                className="absolute inset-0 bg-white"
                initial={{ opacity: 0.35 }}
                animate={{ opacity: 0 }}
                transition={{ duration: 0.12, ease: 'easeOut' }}
              />
              {/* 衝撃波リング（黄色＋コーラルの付箋色の二重） */}
              {[
                { delay: 0, color: 'border-sticky-yellow', end: 3.6 },
                { delay: 0.03, color: 'border-sticky-coral', end: 2.6 },
              ].map((ring) => (
                <motion.div
                  key={ring.color}
                  className={`absolute w-28 h-28 -ml-14 -mt-14 rounded-full border-[6px] ${ring.color}`}
                  style={{ left: TARGET_LEFT, top: TARGET_TOP }}
                  initial={{ scale: 0.2, opacity: 1 }}
                  animate={{ scale: ring.end, opacity: 0 }}
                  transition={{
                    duration: IMPACT_FX_MS / 1000,
                    delay: ring.delay,
                    ease: 'easeOut',
                  }}
                />
              ))}
              {/* 8方向の火花スパーク */}
              {!reduceMotion &&
                SPARK_ANGLES.map((deg) => (
                  <div
                    key={deg}
                    className="absolute"
                    style={{
                      left: TARGET_LEFT,
                      top: TARGET_TOP,
                      transform: `rotate(${deg}deg)`,
                    }}
                  >
                    <motion.div
                      className="absolute h-1.5 w-8 -ml-4 rounded-full bg-sticky-yellow border border-ink"
                      initial={{ x: 20, opacity: 1, scaleX: 1 }}
                      animate={{ x: 150, opacity: 0, scaleX: 0.4 }}
                      transition={{
                        duration: IMPACT_FX_MS / 1000,
                        ease: 'easeOut',
                      }}
                    />
                  </div>
                ))}
              {/* DON!! / 質問ヒット！ */}
              <motion.div
                className="absolute -translate-x-1/2 -translate-y-1/2 text-center"
                style={{ left: TARGET_LEFT, top: TARGET_TOP }}
                initial={{ scale: 0.4, rotate: -12, opacity: 1 }}
                animate={{ scale: [0.4, 1.3, 1.15], rotate: -6, opacity: [1, 1, 0] }}
                transition={{
                  duration: IMPACT_FX_MS / 1000,
                  times: [0, 0.4, 1],
                  ease: 'easeOut',
                }}
              >
                <div className="text-4xl font-black text-white [-webkit-text-stroke:3px_var(--color-ink)] [paint-order:stroke_fill] drop-shadow-[3px_3px_0_var(--color-ink)]">
                  DON!!
                </div>
                <div className="mt-1 inline-block px-2.5 py-0.5 rounded-md border-[3px] border-ink bg-sticky-yellow text-sm font-black text-ink shadow-pop-sm">
                  質問ヒット！
                </div>
              </motion.div>
            </>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
