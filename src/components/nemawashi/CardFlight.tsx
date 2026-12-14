import { motion } from 'framer-motion';

export interface CardFlightPlan {
  id: string;
  from: { left: number; top: number; width: number; height: number };
  to: { left: number; top: number; width: number; height: number };
  label: string;
  delay: number;
}

/** 右ホワイトボードのカード位置 → メインの手札位置へ、軌跡つきで飛ぶゴースト。着地後は呼び出し側が取り除く */
export function CardFlightOverlay({ flights }: { flights: CardFlightPlan[] }) {
  return (
    <div className="fixed inset-0 z-40 pointer-events-none" aria-hidden>
      {flights.map((f) => {
        const dx = f.to.left - f.from.left;
        const dy = f.to.top - f.from.top;
        const len = Math.hypot(dx, dy);
        const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
        return (
          <div key={f.id}>
            {/* 軌跡ライン */}
            <motion.div
              className="absolute origin-left h-1.5 rounded-full bg-gradient-to-r from-amber-300/0 via-amber-300 to-sky-300/80"
              style={{
                left: f.from.left + f.from.width / 2,
                top: f.from.top + f.from.height / 2,
                width: len,
                rotate: angle,
              }}
              initial={{ opacity: 0, scaleX: 0 }}
              animate={{ opacity: [0, 0.9, 0], scaleX: [0, 1, 1] }}
              transition={{ duration: 0.7, delay: f.delay, times: [0, 0.5, 1] }}
            />
            {/* 本体ゴースト */}
            <motion.div
              className="absolute rounded-2xl border-[3px] border-amber-500 bg-gradient-to-br from-amber-100 to-sky-100 text-ink font-black text-sm px-3 py-2 shadow-[0_0_24px_6px_rgba(251,191,36,0.75)] flex items-center overflow-hidden"
              style={{ left: 0, top: 0, width: f.from.width, height: f.from.height }}
              initial={{ x: f.from.left, y: f.from.top, scale: 0.8, opacity: 0, rotate: 8 }}
              animate={{
                x: [f.from.left, f.from.left, f.to.left],
                y: [f.from.top, f.from.top - 24, f.to.top],
                width: [f.from.width, f.from.width, f.to.width],
                height: [f.from.height, f.from.height, f.to.height],
                scale: [0.9, 1.12, 1],
                opacity: [0, 1, 0.95],
                rotate: [8, -3, 0],
              }}
              transition={{ duration: 0.72, delay: f.delay, times: [0, 0.25, 1], ease: 'easeOut' }}
            >
              <span className="line-clamp-2 leading-snug">{f.label}</span>
            </motion.div>
          </div>
        );
      })}
    </div>
  );
}

export default CardFlightOverlay;
