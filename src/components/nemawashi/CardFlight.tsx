import { motion } from 'framer-motion';
import { PANEL_CATEGORY_VISUALS } from '@/components/common';
import { HandCardFace, type HandCardFaceProps } from './AllyHand';

export interface FlightRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface CardFlightPlan {
  id: string;
  from: FlightRect;
  to: FlightRect;
  /** 出発までの待ち（秒）。複数枚は時間差で配る */
  delay: number;
  /** 何枚目か（弧の高さ・回転を少しずつ変える） */
  index: number;
  face: Omit<HandCardFaceProps, 'footer' | 'selected' | 'className'>;
}

/** ボードから持ち上がる時間（秒） */
export const FLIGHT_LIFT_S = 0.16;
/** 弧を描いて手札まで飛ぶ時間（秒） */
export const FLIGHT_TRAVEL_S = 0.44;
/** 複数枚の配り間隔（秒） */
export const FLIGHT_STAGGER_S = 0.1;
/** 着地後にゴーストが本物と入れ替わるまでの重なり（秒） */
const HANDOFF_S = 0.07;

/** その札が手札に着地する時刻（ミリ秒）。この時刻に本物の手札カードを見せ、着地音を鳴らす */
export function flightLandMs(plan: Pick<CardFlightPlan, 'delay'>): number {
  return Math.round((plan.delay + FLIGHT_LIFT_S + FLIGHT_TRAVEL_S) * 1000);
}

/** 最後の札の着地＋余韻（着地パフ）が終わる時刻（ミリ秒） */
export function flightsDoneMs(plans: CardFlightPlan[]): number {
  if (plans.length === 0) return 0;
  return Math.max(...plans.map(flightLandMs)) + 480;
}

const center = (r: FlightRect) => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 });

/**
 * 右ホワイトボードの付箋 → 下段の手札スロットへ、カードを「配る」演出。
 * 1) 付箋がふわっと持ち上がる → 2) 弧を描きながら回転し、付箋からカードの姿へ変わる
 * → 3) 実際の手札スロット位置に着地してパフが弾ける（本物のカードの弾みは呼び出し側が担当）。
 */
export function CardFlightOverlay({ flights }: { flights: CardFlightPlan[] }) {
  return (
    <div className="fixed inset-0 z-40 pointer-events-none" aria-hidden>
      {flights.map((f) => {
        const a = center(f.from);
        const b = center(f.to);
        const w = f.to.width;
        const h = f.to.height;
        // 付箋の大きさ → カードの大きさへ（文字を歪ませないよう等倍スケール）
        const s0 = Math.max(0.55, Math.min(1.25, Math.min(f.from.width / w, f.from.height / h)));
        const dir = b.x < a.x ? -1 : 1;
        const arc = 90 + (f.index % 3) * 22;
        const mid = {
          x: a.x + (b.x - a.x) * 0.52,
          y: Math.min(a.y, b.y) - arc + Math.abs(b.y - a.y) * 0.25,
        };
        const total = FLIGHT_LIFT_S + FLIGHT_TRAVEL_S + HANDOFF_S;
        const tLift = FLIGHT_LIFT_S / total;
        const tLand = (FLIGHT_LIFT_S + FLIGHT_TRAVEL_S) / total;
        const tMid = tLift + (tLand - tLift) * 0.5;
        const times = [0, tLift, tMid, tLand, 1];
        const xs = [a.x, a.x + dir * 4, mid.x, b.x, b.x].map((v) => v - w / 2);
        const ys = [a.y, a.y - 18, mid.y, b.y, b.y].map((v) => v - h / 2);
        const spin = dir * (10 + (f.index % 2) * 6);
        const sticky =
          f.face.kind === 'fact' && f.face.category
            ? PANEL_CATEGORY_VISUALS[f.face.category].bodyBg
            : f.face.kind === 'endorse'
              ? 'bg-[#FFFBE6]'
              : 'bg-board-subtle';
        const ease = ['easeOut', 'easeInOut', 'easeIn', 'linear'] as const;
        const landAt = f.delay + FLIGHT_LIFT_S + FLIGHT_TRAVEL_S;
        return (
          <div key={f.id}>
            {/* 残像（軌跡） */}
            {[0.05, 0.1].map((lag, k) => (
              <motion.div
                key={lag}
                className="absolute left-0 top-0 rounded-xl bg-sticky-yellow/70 blur-[3px]"
                style={{ width: w, height: h }}
                initial={{ x: xs[0], y: ys[0], scale: s0, opacity: 0 }}
                animate={{
                  x: xs,
                  y: ys,
                  scale: [s0, s0 * 1.06, 1.02, 0.96, 0.96],
                  rotate: [0, -dir * 4, spin, 0, 0],
                  opacity: [0, 0, 0.45 - k * 0.18, 0, 0],
                }}
                transition={{ duration: total, delay: f.delay + lag, times, ease: [...ease] }}
              />
            ))}

            {/* 本体: 付箋 → カードへ変身しながら飛ぶ */}
            <motion.div
              className="absolute left-0 top-0"
              style={{ width: w, height: h, transformPerspective: 700 }}
              initial={{ x: xs[0], y: ys[0], scale: s0, opacity: 0 }}
              animate={{
                x: xs,
                y: ys,
                scale: [s0, s0 * 1.08, 1.1, 1, 1],
                rotate: [0, -dir * 4, spin, 0, 0],
                rotateY: [0, 0, dir * -18, 0, 0],
                opacity: [1, 1, 1, 1, 0],
                filter: [
                  'drop-shadow(0px 0px 0px rgba(31,36,48,0))',
                  'drop-shadow(6px 10px 0px rgba(31,36,48,0.35))',
                  'drop-shadow(10px 18px 0px rgba(31,36,48,0.25))',
                  'drop-shadow(2px 2px 0px rgba(31,36,48,0.4))',
                  'drop-shadow(2px 2px 0px rgba(31,36,48,0.4))',
                ],
              }}
              transition={{ duration: total, delay: f.delay, times, ease: [...ease] }}
            >
              <HandCardFace {...f.face} />
              {/* ボードの付箋の姿（持ち上げ中だけ見え、飛びながらカードへ変わる） */}
              <motion.div
                className={`sticky-note absolute inset-0 ${sticky} px-2.5 py-2 overflow-hidden`}
                initial={{ opacity: 1 }}
                animate={{ opacity: [1, 1, 0, 0] }}
                transition={{
                  duration: total,
                  delay: f.delay,
                  times: [0, tLift, tLift + (tLand - tLift) * 0.28, 1],
                }}
              >
                <div className="sticky-tape absolute -top-1 left-1/2 -translate-x-1/2 w-12 h-2.5 rounded-sm" />
                {f.face.code && (
                  <span className="inline-flex rounded-md border-2 border-ink bg-board-surface px-1.5 py-0.5 font-mono text-[11px] font-extrabold leading-none">
                    {f.face.code}
                  </span>
                )}
                <p className="jp-wrap mt-1 font-display font-black text-[13px] leading-snug text-ink line-clamp-2">
                  {f.face.headline}
                </p>
              </motion.div>
            </motion.div>

            {/* 着地パフ: 輪が広がり、小さな付箋片が弾ける（星粒・発光は使わない） */}
            <motion.div
              className="absolute rounded-xl border-4 border-sticky-yellow"
              style={{ left: f.to.left, top: f.to.top, width: w, height: h }}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: [0, 0.95, 0], scale: [0.92, 1, 1.16] }}
              transition={{ duration: 0.42, delay: landAt, ease: 'easeOut' }}
            />
            {[0, 1, 2, 3, 4].map((k) => {
              const ang = (-150 + k * 30) * (Math.PI / 180);
              return (
                <motion.span
                  key={k}
                  className={`absolute h-2 w-2 rounded-[2px] border border-ink ${
                    k % 2 === 0 ? 'bg-sticky-yellow' : 'bg-sticky-sky'
                  }`}
                  style={{ left: b.x - 4, top: f.to.top - 1 }}
                  initial={{ opacity: 0, x: 0, y: 0, scale: 0.4 }}
                  animate={{
                    opacity: [0, 1, 0],
                    x: Math.cos(ang) * (w * 0.42),
                    y: Math.sin(ang) * 26,
                    scale: [0.4, 1, 0.7],
                    rotate: k % 2 === 0 ? 90 : -90,
                  }}
                  transition={{ duration: 0.45, delay: landAt + 0.02, ease: 'easeOut' }}
                />
              );
            })}
          </div>
        );
      })}
    </div>
  );
}

export default CardFlightOverlay;
