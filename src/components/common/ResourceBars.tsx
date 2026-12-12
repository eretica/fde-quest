import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Clock, Flame, HeartHandshake } from 'lucide-react';

export interface ResourceBarsProps {
  remainingAp: number;
  maxAp: number;
  trust: number;
  maxTrust: number;
  comboStreak?: number;
  compact?: boolean;
  /** true の場合、信頼度バーを非表示にする（compact 表示のみ。顔アップ横ゲージへ一本化する用途） */
  hideTrust?: boolean;
}

export const ResourceBars: React.FC<ResourceBarsProps> = ({
  remainingAp,
  maxAp,
  trust,
  maxTrust,
  comboStreak = 0,
  compact = false,
  hideTrust = false,
}) => {
  const safeMaxAp = Math.max(1, maxAp);
  const clampedAp = Math.max(0, Math.min(remainingAp, safeMaxAp));
  const apRatio = clampedAp / safeMaxAp;

  const safeMaxTrust = Math.max(1, maxTrust);
  const clampedTrust = Math.max(0, Math.min(trust, safeMaxTrust));
  const trustPercent = Math.round((clampedTrust / safeMaxTrust) * 100);

  const apBarColor =
    clampedAp <= 1
      ? 'bg-accent-danger'
      : clampedAp <= 3 || apRatio <= 0.3
        ? 'bg-accent-secondary'
        : 'bg-sticky-sky-deep';

  const trustBarColor =
    trustPercent < 30
      ? 'bg-accent-danger'
      : trustPercent < 60
        ? 'bg-accent-secondary'
        : 'bg-accent-success';

  const trustDanger = trustPercent < 30;
  const apDanger = clampedAp <= 1;

  // APセグメントが多すぎる場合はバー表示、12以下なら気持ちよいブロック表示
  const useSegments = safeMaxAp <= 12;

  if (compact) {
    return (
      <div className="card-pop-sm bg-board-surface px-2.5 py-1.5 min-h-[38px] flex flex-wrap items-center gap-x-3 gap-y-1.5">
        {/* AP（1行スリム） */}
        <div className="flex items-center gap-1.5 min-w-[148px] flex-1">
          <Clock
            className={`w-4 h-4 shrink-0 ${
              apDanger ? 'text-accent-danger animate-pulse' : 'text-sticky-sky-deep'
            }`}
            strokeWidth={2.6}
          />
          <span className="text-xs font-extrabold text-ink shrink-0">AP</span>

          {useSegments ? (
            <div
              className="flex items-center gap-0.5 h-3 flex-1 min-w-[56px] max-w-[124px]"
              role="progressbar"
              aria-label="会議残りAP"
              aria-valuenow={clampedAp}
              aria-valuemin={0}
              aria-valuemax={safeMaxAp}
            >
              {Array.from({ length: safeMaxAp }, (_, idx) => {
                const filled = idx < clampedAp;
                return (
                  <motion.div
                    key={idx}
                    initial={false}
                    animate={{
                      scaleY: filled ? 1 : 0.68,
                      opacity: filled ? 1 : 0.3,
                    }}
                    transition={{ duration: 0.18 }}
                    className={`flex-1 h-full rounded-[3px] border border-ink ${
                      filled ? apBarColor : 'bg-board-subtle'
                    }`}
                  />
                );
              })}
            </div>
          ) : (
            <div
              className="flex-1 min-w-[56px] max-w-[124px] h-3 rounded-full border border-ink bg-board-subtle overflow-hidden"
              role="progressbar"
              aria-label="会議残りAP"
              aria-valuenow={clampedAp}
              aria-valuemin={0}
              aria-valuemax={safeMaxAp}
            >
              <motion.div
                initial={false}
                animate={{ width: `${Math.round(apRatio * 100)}%` }}
                transition={{ duration: 0.25, ease: 'easeOut' }}
                className={`h-full ${apBarColor}`}
              />
            </div>
          )}

          <span
            className={`font-mono text-xs sm:text-sm font-extrabold shrink-0 ${
              apDanger ? 'text-accent-danger' : 'text-ink'
            }`}
          >
            {clampedAp}
            <span className="text-ink-soft font-bold">/{safeMaxAp}</span>
          </span>
        </div>

        {!hideTrust && (
          <span
            className="hidden sm:inline-block w-px h-4 bg-ink/20 shrink-0"
            aria-hidden="true"
          />
        )}

        {/* 信頼度（1行スリム） */}
        {!hideTrust && (
        <div className="flex items-center gap-1.5 min-w-[158px] flex-1">
          <HeartHandshake
            className={`w-4 h-4 shrink-0 ${
              trustDanger
                ? 'text-accent-danger animate-pulse'
                : 'text-accent-success'
            }`}
            strokeWidth={2.6}
          />
          <span className="text-xs font-extrabold text-ink shrink-0">信頼</span>

          <div
            className={`flex-1 min-w-[64px] max-w-[128px] h-3 rounded-full border border-ink bg-board-subtle overflow-hidden ${
              trustDanger ? 'ring-2 ring-accent-danger/40' : ''
            }`}
            role="progressbar"
            aria-label="クライアント信頼度"
            aria-valuenow={clampedTrust}
            aria-valuemin={0}
            aria-valuemax={safeMaxTrust}
          >
            <motion.div
              initial={false}
              animate={{ width: `${trustPercent}%` }}
              transition={{ type: 'spring', stiffness: 220, damping: 24 }}
              className={`h-full rounded-r-full ${trustBarColor}`}
            />
          </div>

          <span
            className={`font-mono text-xs sm:text-sm font-extrabold shrink-0 ${
              trustDanger ? 'text-accent-danger' : 'text-ink'
            }`}
          >
            {clampedTrust}
            <span className="text-ink-soft font-bold">/{safeMaxTrust}</span>
          </span>
        </div>
        )}

        {/* コンボ（1行スリムバッジ） */}
        <AnimatePresence mode="popLayout">
          {comboStreak > 0 && (
            <motion.div
              key={`combo-compact-${comboStreak}`}
              initial={{ scale: 0.6, rotate: -6, opacity: 0 }}
              animate={{ scale: 1, rotate: -1, opacity: 1 }}
              exit={{ scale: 0.7, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 450, damping: 18 }}
              className="inline-flex items-center gap-1 rounded-lg border-2 border-ink bg-sticky-yellow px-2 py-0.5 shadow-pop-sm shrink-0"
            >
              <Flame
                className="w-3.5 h-3.5 text-sticky-coral-deep fill-sticky-coral"
                strokeWidth={2.5}
              />
              <span className="font-mono text-xs font-black text-ink leading-none">
                {comboStreak}
              </span>
              <span className="text-xs font-black text-sticky-coral-deep tracking-tight leading-none">
                COMBO
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  return (
    <div className="card-pop-sm bg-board-surface px-3.5 py-2.5 sm:px-4 sm:py-3">
      <div className="flex flex-wrap items-center gap-3 sm:gap-4">
        {/* 会議残り時間（AP） */}
        <div className="flex-1 min-w-[140px]">
          <div className="flex items-center justify-between gap-2 mb-1">
            <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-extrabold text-ink">
              <Clock
                className={`w-4 h-4 ${
                  apDanger ? 'text-accent-danger animate-pulse' : 'text-sticky-sky-deep'
                }`}
                strokeWidth={2.6}
              />
              会議残りAP
            </span>
            <span
              className={`font-mono text-sm font-extrabold ${
                apDanger ? 'text-accent-danger' : 'text-ink'
              }`}
            >
              {clampedAp}
              <span className="text-ink-soft font-bold"> / {safeMaxAp}</span>
            </span>
          </div>

          {useSegments ? (
            <div
              className="flex items-center gap-1 h-3.5"
              role="progressbar"
              aria-label="会議残りAP"
              aria-valuenow={clampedAp}
              aria-valuemin={0}
              aria-valuemax={safeMaxAp}
            >
              {Array.from({ length: safeMaxAp }, (_, idx) => {
                const filled = idx < clampedAp;
                return (
                  <motion.div
                    key={idx}
                    initial={false}
                    animate={{
                      scaleY: filled ? 1 : 0.72,
                      opacity: filled ? 1 : 0.35,
                    }}
                    transition={{ duration: 0.2 }}
                    className={`flex-1 h-full rounded-[4px] border border-ink ${
                      filled ? apBarColor : 'bg-board-subtle'
                    }`}
                  />
                );
              })}
            </div>
          ) : (
            <div
              className="w-full h-3.5 rounded-full border-2 border-ink bg-board-subtle overflow-hidden"
              role="progressbar"
              aria-label="会議残りAP"
              aria-valuenow={clampedAp}
              aria-valuemin={0}
              aria-valuemax={safeMaxAp}
            >
              <motion.div
                initial={false}
                animate={{ width: `${Math.round(apRatio * 100)}%` }}
                transition={{ duration: 0.3, ease: 'easeOut' }}
                className={`h-full ${apBarColor}`}
              />
            </div>
          )}
        </div>

        {/* クライアント信頼度（HP） */}
        <div className="flex-1 min-w-[150px]">
          <div className="flex items-center justify-between gap-2 mb-1">
            <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-extrabold text-ink">
              <HeartHandshake
                className={`w-4 h-4 ${
                  trustDanger
                    ? 'text-accent-danger animate-pulse'
                    : 'text-accent-success'
                }`}
                strokeWidth={2.6}
              />
              クライアント信頼度
            </span>
            <span
              className={`font-mono text-sm font-extrabold ${
                trustDanger ? 'text-accent-danger' : 'text-ink'
              }`}
            >
              {clampedTrust}
              <span className="text-ink-soft font-bold"> / {safeMaxTrust}</span>
            </span>
          </div>

          <div
            className={`w-full h-3.5 rounded-full border-2 border-ink bg-board-subtle overflow-hidden ${
              trustDanger ? 'ring-2 ring-accent-danger/40' : ''
            }`}
            role="progressbar"
            aria-label="クライアント信頼度"
            aria-valuenow={clampedTrust}
            aria-valuemin={0}
            aria-valuemax={safeMaxTrust}
          >
            <motion.div
              initial={false}
              animate={{ width: `${trustPercent}%` }}
              transition={{ type: 'spring', stiffness: 220, damping: 24 }}
              className={`h-full rounded-r-full ${trustBarColor}`}
            />
          </div>
        </div>

        {/* コンボストリーク表示 */}
        <AnimatePresence mode="popLayout">
          {comboStreak > 0 && (
            <motion.div
              key={`combo-${comboStreak}`}
              initial={{ scale: 0.6, rotate: -8, opacity: 0 }}
              animate={{ scale: 1, rotate: -2, opacity: 1 }}
              exit={{ scale: 0.7, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 450, damping: 18 }}
              className="inline-flex items-center gap-1 rounded-xl border-2 border-ink bg-sticky-yellow px-2.5 py-1.5 shadow-pop-sm shrink-0"
            >
              <Flame
                className="w-4 h-4 text-sticky-coral-deep fill-sticky-coral"
                strokeWidth={2.5}
              />
              <span className="font-mono text-sm font-black text-ink leading-none">
                {comboStreak}
              </span>
              <span className="text-xs font-black text-sticky-coral-deep tracking-tight">
                COMBO!
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
