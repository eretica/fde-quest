import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useAnimation } from 'framer-motion';
import { Flame, HeartHandshake, Sparkles, Unlock } from 'lucide-react';
import type { CharacterProfile, Expression } from '@/types';
import { CharacterAvatar } from './CharacterAvatar';
import { TrustDotMeter, type TrustCellPulse } from './TrustDotMeter';

export interface ClientEmotionStageProps {
  characters: CharacterProfile[];
  activeSpeakerId: string;
  activeExpression: Expression;
  trust: number;
  maxTrust: number;
  comboStreak: number;
  unlockedCount: number;
  totalPanelCount: number;
  /** 変動前の信頼度（省略時は内部で前回の trust を記憶して差分検知） */
  previousTrust?: number;
  /** 指定するとそのキーの変化で衝突アニメを再発火 */
  trustAnimateKey?: string | number;
  /** 外部の飛翔演出が信頼度ゲージを1粒ずつ進めている間 true（内蔵アニメ停止） */
  trustControlled?: boolean;
  /** 飛翔粒が着弾した1マスのパルス（ゲージ＋顔アップがブルッと振動） */
  trustImpact?: TrustCellPulse;
  /** 縦を最小化（小さな顔＋2段ゲージ）。会話エリアを広く取りたい画面向け */
  compact?: boolean;
}

interface ExpressionVisual {
  emoji: string;
  label: string;
  pillClass: string;
  auraBg: string;
  ringClass: string;
}

export const EXPRESSION_VISUALS: Record<Expression, ExpressionVisual> = {
  neutral: {
    emoji: '😌',
    label: '様子見',
    pillClass: 'bg-board-subtle text-ink border-ink',
    auraBg: 'from-[#F7F6F1] via-[#FFFFFF] to-[#EFF6FF]',
    ringClass: 'ring-ink/15',
  },
  guarded: {
    emoji: '🤨',
    label: '警戒中',
    pillClass: 'bg-sticky-coral/60 text-ink border-ink',
    auraBg: 'from-[#FFF7ED] via-[#FFFFFF] to-[#F3F1EC]',
    ringClass: 'ring-accent-warning/35',
  },
  sweating: {
    emoji: '💦',
    label: '図星・冷や汗！',
    pillClass: 'bg-sticky-sky text-ink border-ink',
    auraBg: 'from-[#E0F2FE] via-[#FFFFFF] to-[#FEF9C3]',
    ringClass: 'ring-sticky-sky-deep/40',
  },
  impressed: {
    emoji: '✨',
    label: '納得・乗り気！',
    pillClass: 'bg-sticky-yellow text-ink border-ink',
    auraBg: 'from-[#FEF9C3] via-[#FFFFFF] to-[#DCFCE7]',
    ringClass: 'ring-accent-success/40',
  },
  angry: {
    emoji: '💢',
    label: '硬化・不信感！',
    pillClass: 'bg-accent-danger text-white border-ink',
    auraBg: 'from-[#FFE4E6] via-[#FFFFFF] to-[#FFF1F2]',
    ringClass: 'ring-accent-danger/45',
  },
};

function computeCandor(
  unlockedCount: number,
  totalPanelCount: number,
  expression: Expression
): { percent: number; statusLabel: string; barColor: string } {
  const safeTotal = Math.max(1, totalPanelCount);
  const baseRatio = Math.min(1, Math.max(0, unlockedCount / safeTotal));
  const exprDelta =
    expression === 'impressed'
      ? 10
      : expression === 'sweating'
        ? 8
        : expression === 'guarded'
          ? -8
          : expression === 'angry'
            ? -15
            : 0;
  const percent = Math.max(
    6,
    Math.min(100, Math.round(baseRatio * 100 + exprDelta))
  );

  if (percent >= 72) {
    return {
      percent,
      statusLabel: '心を開いた！',
      barColor: 'bg-accent-success',
    };
  }
  if (percent >= 34) {
    return {
      percent,
      statusLabel: '本音が出始めた',
      barColor: 'bg-sticky-sky-deep',
    };
  }
  return {
    percent,
    statusLabel: '建て前モード',
    barColor: 'bg-accent-secondary',
  };
}

function computeMomentum(
  comboStreak: number,
  expression: Expression
): { percent: number; statusLabel: string; barColor: string; hot: boolean } {
  const exprBase: Record<Expression, number> = {
    impressed: 62,
    sweating: 54,
    neutral: 38,
    guarded: 24,
    angry: 14,
  };
  const percent = Math.max(
    10,
    Math.min(100, exprBase[expression] + comboStreak * 20)
  );
  const hot = comboStreak >= 1 || percent >= 75;

  if (comboStreak >= 2) {
    return {
      percent,
      statusLabel: `🔥${comboStreak}連続！`,
      barColor: 'bg-sticky-coral-deep',
      hot: true,
    };
  }
  if (hot) {
    return {
      percent,
      statusLabel: '盛り上がり！',
      barColor: 'bg-accent-secondary',
      hot: true,
    };
  }
  if (expression === 'angry' || expression === 'guarded') {
    return {
      percent,
      statusLabel: '空気ひんやり',
      barColor: 'bg-accent-danger',
      hot: false,
    };
  }
  return {
    percent,
    statusLabel: '通常ペース',
    barColor: 'bg-sticky-lavender-deep',
    hot: false,
  };
}

export const ClientEmotionStage: React.FC<ClientEmotionStageProps> = ({
  characters,
  activeSpeakerId,
  activeExpression,
  trust,
  maxTrust,
  comboStreak,
  unlockedCount,
  totalPanelCount,
  previousTrust,
  trustAnimateKey,
  trustControlled = false,
  trustImpact,
  compact = false,
}) => {
  const faceShake = useAnimation();
  const impactTick = trustImpact?.tick ?? 0;
  const impactIsGain = trustImpact?.gain ?? true;
  useEffect(() => {
    if (impactTick === 0) return;
    void faceShake.start(
      impactIsGain
        ? { y: [0, -3, 0], scale: [1, 1.05, 1], transition: { duration: 0.16 } }
        : { x: [0, -5, 5, -4, 4, -2, 0], transition: { duration: 0.18 } }
    );
  }, [impactTick, impactIsGain, faceShake]);

  // trust の変化を描画中に検知し、変動前の値とアニメ再発火キーを保持する
  const [tracked, setTracked] = useState({ trust, from: trust, key: 0 });
  if (tracked.trust !== trust) {
    setTracked({ trust, from: tracked.trust, key: tracked.key + 1 });
  }
  const activeCharacter =
    characters.find((c) => c.id === activeSpeakerId) ?? characters[0];

  if (!activeCharacter) {
    return null;
  }

  const exprVisual = EXPRESSION_VISUALS[activeExpression];
  const safeMaxTrust = Math.max(1, maxTrust);
  const clampedTrust = Math.max(0, Math.min(trust, safeMaxTrust));
  const trustPct = Math.round((clampedTrust / safeMaxTrust) * 100);

  const candor = computeCandor(unlockedCount, totalPanelCount, activeExpression);
  const momentum = computeMomentum(comboStreak, activeExpression);

  return (
    <div
      className={`card-pop-sm relative overflow-hidden bg-gradient-to-r px-3 ${compact ? 'py-1' : 'py-2'} ${exprVisual.auraBg}`}
    >
      {/* 表情に応じた淡いオーラ装飾 */}
      {activeExpression === 'impressed' && (
        <motion.div
          animate={{ opacity: [0.3, 0.7, 0.3], scale: [0.95, 1.05, 0.95] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute -top-6 -left-6 w-28 h-28 rounded-full bg-sticky-yellow/40 blur-xl"
          aria-hidden="true"
        />
      )}
      {activeExpression === 'angry' && (
        <motion.div
          animate={{ opacity: [0.25, 0.55, 0.25] }}
          transition={{ duration: 1.1, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute -top-6 -left-6 w-28 h-28 rounded-full bg-accent-danger/25 blur-xl"
          aria-hidden="true"
        />
      )}

      {/* === 上段：商談相手の顔アップ ＋ 名前・感情ピル・3本ゲージ === */}
      <div className="relative z-[1] flex items-center gap-3">
        {/* 顔アップ枠 */}
        <motion.div animate={faceShake} className="relative shrink-0">
          <motion.div
            key={`${activeCharacter.id}-${activeExpression}`}
            initial={{ scale: 0.92, rotate: -2 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 420, damping: 22 }}
            className={`rounded-2xl ring-[3px] ${exprVisual.ringClass}`}
          >
            <CharacterAvatar
              character={activeCharacter}
              expression={activeExpression}
              size="lg"
              className={compact ? '!w-[52px] !h-[52px]' : '!w-[74px] !h-[74px] sm:!w-[80px] sm:!h-[80px]'}
            />
          </motion.div>

          {/* 右下の感情アイコンピン */}
          <motion.span
            key={`pin-${activeExpression}`}
            initial={{ scale: 0.5, rotate: -15 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 460, damping: 18 }}
            className="absolute -bottom-1 -right-1 inline-flex items-center justify-center w-6 h-6 rounded-full border-2 border-ink bg-board-surface text-xs shadow-pop-sm"
            aria-hidden="true"
          >
            {exprVisual.emoji}
          </motion.span>
        </motion.div>

        {/* 右側：話者ヘッダー＋3本のリアルタイム感情パラメーター */}
        <div className="flex-1 min-w-0">
          <div className={`flex items-center justify-between gap-2 ${compact ? 'mb-0.5' : 'mb-1.5'}`}>
            <div className="min-w-0">
              <div className="flex items-baseline gap-1.5 min-w-0">
                <span className="font-display font-black text-sm text-ink truncate leading-tight">
                  {activeCharacter.name}
                </span>
                <span className="text-xs font-bold text-ink-muted truncate hidden sm:inline">
                  {activeCharacter.title}
                </span>
              </div>
            </div>

            <AnimatePresence mode="wait">
              <motion.span
                key={`pill-${activeExpression}`}
                initial={{ opacity: 0, y: 3, scale: 0.92 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -3, scale: 0.92 }}
                transition={{ duration: 0.18 }}
                className={`shrink-0 inline-flex items-center gap-1 rounded-full border-2 px-2 py-0.5 text-xs font-black shadow-pop-sm leading-none ${exprVisual.pillClass}`}
              >
                <span>{exprVisual.emoji}</span>
                <span>{exprVisual.label}</span>
              </motion.span>
            </AnimatePresence>
          </div>

          {/* 3本のコンパクトリアルタイムゲージ */}
          <div className={compact ? 'space-y-0.5' : 'space-y-1'}>
            {/* ① 心開き度 */}
            <div className="flex items-center gap-1.5">
              <span className="inline-flex items-center gap-1 w-[92px] text-xs font-extrabold text-ink shrink-0">
                <HeartHandshake
                  className={`w-3.5 h-3.5 shrink-0 ${
                    trustPct < 30 ? 'text-accent-danger' : 'text-accent-success'
                  }`}
                  strokeWidth={2.6}
                />
                信頼・心開き
              </span>
              <div className="flex-1 min-w-0" data-trust-meter-target="true">
                <TrustDotMeter
                  compact
                  value={clampedTrust}
                  previousValue={previousTrust ?? tracked.from}
                  max={safeMaxTrust}
                  animateKey={`${trustAnimateKey ?? ''}-${tracked.key}`}
                  controlled={trustControlled}
                  pulse={trustImpact}
                />
              </div>
              <span className="w-[74px] text-right font-mono text-xs font-extrabold text-ink shrink-0 leading-none">
                {clampedTrust}/{safeMaxTrust}
              </span>
            </div>

            <div className={compact ? 'grid grid-cols-2 gap-x-2' : 'space-y-1'}>
            {/* ② 本音開示度 */}
            <div className="flex items-center gap-1.5">
              <span className={`inline-flex items-center gap-1 ${compact ? 'w-auto' : 'w-[92px]'} text-xs font-extrabold text-ink shrink-0`}>
                <Unlock
                  className="w-3.5 h-3.5 text-sticky-sky-deep shrink-0"
                  strokeWidth={2.6}
                />
                本音度
              </span>
              <div className="flex-1 h-2 rounded-full border border-ink bg-board-subtle overflow-hidden">
                <motion.div
                  initial={false}
                  animate={{ width: `${candor.percent}%` }}
                  transition={{ type: 'spring', stiffness: 210, damping: 24 }}
                  className={`h-full rounded-r-full ${candor.barColor}`}
                />
              </div>
              <span className={`${compact ? 'w-auto max-w-[70px]' : 'w-[74px]'} text-right text-xs font-extrabold text-ink truncate shrink-0 leading-none`}>
                {candor.statusLabel}
              </span>
            </div>

            {/* ③ 商談の熱量 */}
            <div className="flex items-center gap-1.5">
              <span className={`inline-flex items-center gap-1 ${compact ? 'w-auto' : 'w-[92px]'} text-xs font-extrabold text-ink shrink-0`}>
                {momentum.hot ? (
                  <Flame
                    className="w-3.5 h-3.5 text-sticky-coral-deep fill-sticky-coral animate-pulse shrink-0"
                    strokeWidth={2.6}
                  />
                ) : (
                  <Sparkles
                    className="w-3.5 h-3.5 text-sticky-lavender-deep shrink-0"
                    strokeWidth={2.6}
                  />
                )}
                熱量
              </span>
              <div className="flex-1 h-2 rounded-full border border-ink bg-board-subtle overflow-hidden">
                <motion.div
                  initial={false}
                  animate={{ width: `${momentum.percent}%` }}
                  transition={{ type: 'spring', stiffness: 220, damping: 24 }}
                  className={`h-full rounded-r-full ${momentum.barColor}`}
                />
              </div>
              <span
                className={`${compact ? 'w-auto max-w-[70px]' : 'w-[74px]'} text-right text-xs font-extrabold truncate shrink-0 leading-none ${
                  momentum.hot ? 'text-sticky-coral-deep' : 'text-ink-muted'
                }`}
              >
                {momentum.statusLabel}
              </span>
            </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
