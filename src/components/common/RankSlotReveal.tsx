import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { sfx } from '@/audio/sfx';

/** スロットが回るランクの並び（下位 → 上位） */
const RANK_LADDER = ['F', 'D', 'C', 'B', 'A', 'S'] as const;
const LOOPS = 2;

export interface RankSlotRevealProps {
  /** 確定するランク（S/A/B/C/D/F） */
  rank: string;
  /** 回転開始から停止までの時間 */
  durationMs?: number;
  /** true で回転を省略して即確定（演出スキップ。確定SEは鳴らさない） */
  skip?: boolean;
  /** 回転を始めるか（段階演出で Stage 2 に入るまで待たせる用） */
  active?: boolean;
  /** 枠の背景色などの追加クラス */
  className?: string;
  /** 確定した瞬間に1回だけ呼ばれる */
  onSettled?: (rank: string) => void;
}

/** 回転ステップの待ち時間。徐々に長くなり、減速して止まる */
export function planSlotDelays(steps: number, durationMs: number): number[] {
  const weights = Array.from({ length: steps }, (_, i) => 1 + 4 * (i / Math.max(steps - 1, 1)) ** 2);
  const sum = weights.reduce((a, b) => a + b, 0);
  return weights.map((w) => (durationMs * w) / sum);
}

/** ランク確定SE（S/A=ポンッ＋和音、B/C=ドンッ、D/F=ドゥーン） */
export function playRankSettleSfx(rank: string): void {
  if (rank === 'S' || rank === 'A') sfx.playRankHigh();
  else if (rank === 'D' || rank === 'F') sfx.playRankLow();
  else sfx.playStamp();
}

/** S/A 確定時に飛び散る紙ふぶき（パステル＋ink 縁取り。発光グローやキラキラ粒は使わない） */
const CONFETTI = [
  { x: -78, y: -58, r: 30, d: 0, cls: 'bg-sticky-yellow' },
  { x: 80, y: -50, r: -25, d: 0.06, cls: 'bg-sticky-sky' },
  { x: -88, y: 24, r: 60, d: 0.12, cls: 'bg-sticky-rose' },
  { x: 90, y: 34, r: -50, d: 0.04, cls: 'bg-sticky-mint' },
  { x: -18, y: -92, r: 15, d: 0.1, cls: 'bg-sticky-lavender' },
  { x: 32, y: 86, r: -35, d: 0.16, cls: 'bg-sticky-yellow' },
];

/** 「ルルルル…」と高速回転して減速し、ランクが確定するスロット枠 */
export function RankSlotReveal({
  rank,
  durationMs = 1400,
  skip = false,
  active = true,
  className = '',
  onSettled,
}: RankSlotRevealProps) {
  const targetIdx = Math.max(0, RANK_LADDER.indexOf(rank as (typeof RANK_LADDER)[number]));
  // 最後の1コマが必ず target になるステップ数
  const steps = RANK_LADDER.length * LOOPS + targetIdx + 1;
  const delays = useMemo(() => planSlotDelays(steps, durationMs), [steps, durationMs]);

  const reduceMotion = useReducedMotion() ?? false;
  const [step, setStep] = useState(-1);
  const settledRef = useRef(false);
  const onSettledRef = useRef(onSettled);
  onSettledRef.current = onSettled;

  const settled = skip || step >= steps - 1;
  const shownRank = settled ? rank : step < 0 ? '?' : RANK_LADDER[step % RANK_LADDER.length];

  useEffect(() => {
    if (!active || settled || settledRef.current) return;
    const timer = window.setTimeout(() => {
      sfx.playSlotTick();
      setStep((s) => s + 1);
    }, step < 0 ? 0 : delays[step]);
    return () => window.clearTimeout(timer);
  }, [active, settled, step, delays]);

  useEffect(() => {
    if (!settled || settledRef.current || !active) return;
    settledRef.current = true;
    if (!skip) playRankSettleSfx(rank);
    onSettledRef.current?.(rank);
  }, [settled, skip, active, rank]);

  const high = settled && (rank === 'S' || rank === 'A');
  const low = settled && (rank === 'D' || rank === 'F');
  // 演出スキップ・prefers-reduced-motion では確定の動きを出さない（静かに確定表示）
  const animateSettle = settled && !skip && !reduceMotion;

  return (
    <motion.div
      className={`relative w-36 h-36 sm:w-44 sm:h-44 rounded-3xl border-4 border-ink shadow-pop-lg flex flex-col items-center justify-center overflow-visible ${className}`}
      animate={
        !animateSettle
          ? { scale: 1 }
          : high
            ? { scale: [1, 1.22, 0.95, 1.06, 1], rotate: [-6, -2, -8, -5, -6] }
            : low
              ? // 「ズシン」: 重く沈んでから戻る
                { y: [0, 10, -2, 4, 0], scaleY: [1, 0.9, 1.03, 0.98, 1] }
              : { scale: [1, 1.1, 0.97, 1] }
      }
      transition={{ duration: high ? 0.7 : 0.5 }}
      role="img"
      aria-label={settled ? `ランク ${rank}` : 'ランク判定中'}
    >
      <span className="text-xs sm:text-sm font-black tracking-widest text-ink">RANK</span>
      <span
        className={`text-7xl sm:text-8xl font-black leading-none text-ink ${
          settled ? '' : 'blur-[0.6px] opacity-80'
        }`}
      >
        {shownRank}
      </span>
      {animateSettle && !low && (
        // 確定の衝撃波リング（ink の縁取り）
        <motion.span
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-3xl border-4 border-ink"
          initial={{ scale: 1, opacity: 0.55 }}
          animate={{ scale: high ? 1.45 : 1.25, opacity: 0 }}
          transition={{ duration: 0.55, ease: 'easeOut' }}
        />
      )}
      {animateSettle &&
        high &&
        CONFETTI.map((p, i) => (
          <motion.span
            key={i}
            className={`absolute left-1/2 top-1/2 -ml-1.5 -mt-1.5 h-3 w-3 rounded-[3px] border-2 border-ink pointer-events-none ${p.cls}`}
            initial={{ x: 0, y: 0, opacity: 0, scale: 0.3, rotate: 0 }}
            animate={{ x: p.x, y: p.y, opacity: [0, 1, 0], scale: [0.3, 1.1, 0.8], rotate: p.r }}
            transition={{ duration: 0.85, delay: p.d }}
            aria-hidden
          />
        ))}
    </motion.div>
  );
}

export default RankSlotReveal;
