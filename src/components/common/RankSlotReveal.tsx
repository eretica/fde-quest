import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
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

const SPARKLES = [
  { x: -70, y: -60, d: 0 },
  { x: 72, y: -52, d: 0.08 },
  { x: -84, y: 18, d: 0.15 },
  { x: 86, y: 30, d: 0.05 },
  { x: -20, y: -84, d: 0.12 },
  { x: 30, y: 78, d: 0.18 },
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

  return (
    <motion.div
      className={`relative w-36 h-36 sm:w-44 sm:h-44 rounded-3xl border-4 border-ink shadow-pop-lg flex flex-col items-center justify-center overflow-visible ${className}`}
      animate={
        high
          ? { scale: [1, 1.22, 0.95, 1.06, 1], rotate: [-6, -2, -8, -5, -6] }
          : low
            ? { x: [0, -10, 10, -8, 8, -4, 0] }
            : { scale: 1 }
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
      {high &&
        SPARKLES.map((p, i) => (
          <motion.span
            key={i}
            className="absolute left-1/2 top-1/2 text-2xl pointer-events-none"
            initial={{ x: 0, y: 0, opacity: 0, scale: 0.3 }}
            animate={{ x: p.x, y: p.y, opacity: [0, 1, 0], scale: [0.3, 1.2, 0.6] }}
            transition={{ duration: 0.9, delay: p.d }}
            aria-hidden
          >
            ✨
          </motion.span>
        ))}
    </motion.div>
  );
}

export default RankSlotReveal;
