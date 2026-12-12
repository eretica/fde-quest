import React, { useEffect, useRef, useState } from 'react';
import { motion, useAnimation } from 'framer-motion';
import { sfx } from '@/audio/sfx';

const DOT_COUNT = 20;
/** 1回の演出で個別に飛ばす粒の上限 */
export const MAX_ANIMATED_DOTS = 8;
const STAGGER_MS = 80;
const ORB_FLIGHT_MS = 150;
const BREAK_DELAY_MS = 140;
const PULSE_MS = 260;

/** 外部の飛翔演出から「今着弾した1マス」を伝えるパルス */
export interface TrustCellPulse {
  /** 変わるたびにパルスを再発火 */
  tick: number;
  /** 着弾したマス番号(0〜19)。該当なしは -1 */
  slot: number;
  gain: boolean;
}

export interface TrustDotMeterProps {
  /** 現在の信頼度 (0〜max) */
  value: number;
  /** 変動前の信頼度（指定され value と異なるとき、衝突増減アニメを発火） */
  previousValue?: number;
  /** 既定 100 */
  max?: number;
  /** 省スペース表示 */
  compact?: boolean;
  /** ターンごとにアニメを再発火させるキー */
  animateKey?: string | number;
  /** 粒の着弾時にSEを鳴らすか */
  playSound?: boolean;
  /** true の間は内蔵アニメを止め、value に即追従する（外部の飛翔演出が1粒ずつ value を進める） */
  controlled?: boolean;
  /** 外部の飛翔着弾パルス（点灯ポップ／砕け散り＋ゲージ振動） */
  pulse?: TrustCellPulse;
}

/** 飛翔する粒1個ぶんの着弾プラン（value＝着弾後に表示する信頼度、cell＝着弾マス） */
export interface TrustOrbPlan {
  value: number;
  cell: number;
  gain: boolean;
}

/** 信頼度変動を 2〜8 粒の着弾プランに分解する（|delta| に比例、増加=点灯マス／減少=消灯マス） */
export function planTrustOrbs(previous: number, next: number, max: number): TrustOrbPlan[] {
  const delta = next - previous;
  if (delta === 0) return [];
  const gain = delta > 0;
  const n = Math.max(2, Math.min(MAX_ANIMATED_DOTS, Math.abs(delta)));
  return Array.from({ length: n }, (_, k) => {
    const value = k === n - 1 ? next : Math.round(previous + (delta * (k + 1)) / n);
    const units = toUnits(value, max);
    const cell = gain ? Math.max(0, units - 1) : Math.min(DOT_COUNT - 1, units);
    return { value, cell, gain };
  });
}

export function toUnits(v: number, max: number): number {
  const ratio = Math.max(0, Math.min(1, v / Math.max(1, max)));
  return Math.round(ratio * DOT_COUNT);
}

function dotStyle(pct: number): { color: string; glow: string } {
  if (pct >= 70) return { color: '#10b981', glow: '0 0 6px 1px rgba(250,204,21,0.85)' };
  if (pct >= 40) return { color: '#6ee7b7', glow: 'none' };
  return { color: '#ef4444', glow: '0 0 4px rgba(239,68,68,0.6)' };
}

interface Fx {
  key: string;
  kind: 'gain' | 'loss';
  /** 個別に演出するスロット範囲 [start, end) */
  start: number;
  end: number;
}

export const TrustDotMeter: React.FC<TrustDotMeterProps> = ({
  value,
  previousValue,
  max = 100,
  compact = false,
  animateKey,
  playSound = false,
  controlled = false,
  pulse,
}) => {
  const flight = ORB_FLIGHT_MS;
  const staggerMs = STAGGER_MS;
  const shakeControls = useAnimation();
  const targetUnits = toUnits(value, max);
  const [lit, setLit] = useState(() =>
    toUnits(previousValue !== undefined ? previousValue : value, max)
  );
  const [hot, setHot] = useState<number[]>([]);
  const [fx, setFx] = useState<Fx | null>(null);
  const [pulseFx, setPulseFx] = useState<TrustCellPulse | null>(null);
  const timersRef = useRef<number[]>([]);
  const animatingRef = useRef(false);
  const lastKeyRef = useRef<string | number | undefined | symbol>(Symbol('init'));
  const soundRef = useRef(playSound);
  soundRef.current = playSound;
  const controlledRef = useRef(controlled);
  controlledRef.current = controlled;

  useEffect(() => {
    const keyChanged = lastKeyRef.current !== animateKey;
    lastKeyRef.current = animateKey;

    const clearTimers = () => {
      timersRef.current.forEach((t) => window.clearTimeout(t));
      timersRef.current = [];
    };
    const later = (ms: number, fn: () => void) => {
      timersRef.current.push(window.setTimeout(fn, ms));
    };

    // 外部の飛翔演出が value を1粒ずつ進めている間は内蔵アニメを使わない
    if (controlledRef.current) {
      clearTimers();
      animatingRef.current = false;
      setHot([]);
      setFx(null);
      setLit(targetUnits);
      return;
    }

    const fromUnits =
      previousValue !== undefined ? toUnits(previousValue, max) : targetUnits;

    if (keyChanged && fromUnits !== targetUnits) {
      clearTimers();
      animatingRef.current = true;
      const gain = targetUnits > fromUnits;
      const n = Math.abs(targetUnits - fromUnits);
      const m = Math.min(MAX_ANIMATED_DOTS, n);
      const key = `${String(animateKey ?? 'k')}-${fromUnits}-${targetUnits}`;

      if (gain) {
        const start = targetUnits - m;
        setHot([]);
        setLit(start);
        setFx({ key, kind: 'gain', start, end: targetUnits });
        for (let k = 0; k < m; k += 1) {
          later(k * staggerMs + flight, () => {
            setLit(start + k + 1);
            if (soundRef.current) sfx.playDotHit(k, true);
            void shakeControls.start({
              y: [0, -3, 0],
              scale: [1, 1.025, 1],
              transition: { duration: 0.16 },
            });
          });
        }
        later((m - 1) * staggerMs + flight + 360, () => {
          animatingRef.current = false;
          setLit(targetUnits);
        });
      } else {
        const end = targetUnits + m;
        setHot([]);
        setLit(end);
        setFx({ key, kind: 'loss', start: targetUnits, end });
        for (let k = 0; k < m; k += 1) {
          const slot = end - 1 - k;
          later(k * staggerMs, () => {
            setHot((h) => [...h, slot]);
            if (soundRef.current) sfx.playDotHit(k, false);
            void shakeControls.start({
              x: [0, -6, 6, -4, 4, -2, 0],
              transition: { duration: 0.18 },
            });
          });
          later(k * staggerMs + BREAK_DELAY_MS, () => {
            setLit(slot);
            setHot((h) => h.filter((s) => s !== slot));
          });
        }
        later((m - 1) * staggerMs + BREAK_DELAY_MS + 600, () => {
          animatingRef.current = false;
          setLit(targetUnits);
        });
      }
    } else if (!animatingRef.current) {
      setLit(targetUnits);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [animateKey, value, previousValue, max, controlled]);

  // 外部着弾パルス：該当マスをポップ／砕け散りさせ、ゲージ全体をブルッと振動させる
  const pulseTick = pulse?.tick;
  useEffect(() => {
    if (!pulse || pulse.tick === 0) return;
    setPulseFx(pulse);
    void shakeControls.start(
      pulse.gain
        ? { y: [0, -3, 0], scale: [1, 1.025, 1], transition: { duration: 0.16 } }
        : { x: [0, -6, 6, -4, 4, -2, 0], transition: { duration: 0.18 } }
    );
    const t = window.setTimeout(() => setPulseFx(null), PULSE_MS);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pulseTick]);

  useEffect(
    () => () => {
      timersRef.current.forEach((t) => window.clearTimeout(t));
      timersRef.current = [];
    },
    []
  );

  const shownLit = controlled ? targetUnits : lit;
  const pct = (shownLit / DOT_COUNT) * 100;
  const { color, glow } = dotStyle(pct);
  const size = compact ? 'h-3.5' : 'h-4';

  return (
    <motion.div
      animate={shakeControls}
      className="flex w-full items-center gap-[1px]"
      role="meter"
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      aria-label="信頼度"
    >
      {Array.from({ length: DOT_COUNT }, (_, i) => {
        const isLit = i < shownLit;
        const pulsed = pulseFx !== null && pulseFx.slot === i;
        const isHot = hot.includes(i) || (pulsed && !pulseFx.gain);
        const inRange = fx !== null && i >= fx.start && i < fx.end;
        const popping = (inRange && fx.kind === 'gain' && isLit) || (pulsed && pulseFx.gain);
        const delayIdx = fx && inRange ? (fx.kind === 'gain' ? i - fx.start : fx.end - 1 - i) : 0;
        const dir = i % 2 === 0 ? -1 : 1;
        const popKey = pulsed ? `pulse-${pulseFx.tick}` : fx?.key;

        return (
          <span
            key={i}
            data-trust-cell={i}
            className="relative flex-1 flex justify-center"
          >
            <motion.span
              key={`${i}-${popping ? popKey : 'idle'}`}
              initial={popping ? { scale: 0.4 } : false}
              animate={popping ? { scale: [0.4, 1.5, 1] } : { scale: 1 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
              className={`block w-full rounded-[2px] border border-ink ${size}`}
              style={{
                backgroundColor: isHot ? '#ef4444' : isLit ? color : 'rgba(0,0,0,0.08)',
                boxShadow: isHot
                  ? '0 0 8px 2px rgba(239,68,68,0.9)'
                  : isLit
                    ? glow
                    : 'none',
              }}
            />

            {/* 増加：外から飛来する光る四角オーブ ＋ 着弾の光輪 */}
            {inRange && fx.kind === 'gain' && (
              <>
                <motion.span
                  key={`orb-${fx.key}-${i}`}
                  aria-hidden
                  initial={{ x: -18, y: -36, opacity: 0, scale: 0.5 }}
                  animate={{ x: 0, y: 0, opacity: [0, 1, 1, 0], scale: [0.5, 1, 0.8, 0.4] }}
                  transition={{
                    delay: delayIdx * (staggerMs / 1000),
                    duration: ORB_FLIGHT_MS / 1000,
                    ease: 'easeIn',
                  }}
                  className="pointer-events-none absolute top-0 h-2 w-2 rounded-[2px] bg-yellow-300"
                  style={{ boxShadow: '0 0 8px 3px rgba(250,204,21,0.9)' }}
                />
                <motion.span
                  key={`ring-${fx.key}-${i}`}
                  aria-hidden
                  initial={{ scale: 0.3, opacity: 0 }}
                  animate={{ scale: [0.3, 2.2], opacity: [0.9, 0] }}
                  transition={{
                    delay: delayIdx * (staggerMs / 1000) + flight / 1000,
                    duration: 0.3,
                  }}
                  className="pointer-events-none absolute top-0 h-3 w-3 rounded-[2px] border-2 border-yellow-300"
                />
              </>
            )}

            {/* 増加（外部パルス）：着弾の光輪 */}
            {pulsed && pulseFx.gain && (
              <motion.span
                key={`pring-${pulseFx.tick}`}
                aria-hidden
                initial={{ scale: 0.3, opacity: 0.9 }}
                animate={{ scale: 2.2, opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="pointer-events-none absolute top-0 h-3 w-3 rounded-[2px] border-2 border-yellow-300"
              />
            )}

            {/* 減少：赤い破片が放物線を描いて弾け飛ぶ */}
            {((inRange && fx.kind === 'loss' && i >= shownLit) ||
              (pulsed && !pulseFx.gain)) && (
              <>
                {[0, 1].map((p) => (
                  <motion.span
                    key={`shard-${popKey}-${i}-${p}`}
                    aria-hidden
                    initial={{ x: 0, y: 0, opacity: 1, rotate: 0 }}
                    animate={{
                      x: [0, dir * (8 + p * 6), dir * (16 + p * 10)],
                      y: [0, -(12 + p * 5), 30 + p * 8],
                      opacity: [1, 1, 0],
                      rotate: dir * (90 + p * 70),
                    }}
                    transition={{ duration: 0.5, ease: 'easeOut' }}
                    className="pointer-events-none absolute top-0 h-1.5 w-1.5 rounded-[2px] bg-red-500"
                  />
                ))}
              </>
            )}
          </span>
        );
      })}
    </motion.div>
  );
};
