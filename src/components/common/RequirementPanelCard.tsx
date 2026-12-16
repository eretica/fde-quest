import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  Check,
  Compass,
  Hourglass,
  Eye,
  Flame,
  History,
  Lock,
  Sparkles,
  Target,
  TrendingUp,
  Users,
} from 'lucide-react';
import type {
  PanelCategory,
  PanelRevealState,
  RequirementPanel,
} from '@/types';
import { GlossaryText } from './GlossaryText';

export interface RequirementPanelCardProps {
  panel: RequirementPanel;
  state: PanelRevealState;
  selected?: boolean;
  selectable?: boolean;
  compact?: boolean;
  badgeText?: string;
  onClick?: () => void;
}

export interface CategoryVisual {
  label: string;
  headerBg: string;
  bodyBg: string;
  accentText: string;
  icon: React.ReactNode;
}

export const PANEL_CATEGORY_VISUALS: Record<PanelCategory, CategoryVisual> = {
  root_cause: {
    label: '根本原因',
    headerBg: 'bg-sticky-yellow',
    bodyBg: 'bg-[#FFFBE6]',
    accentText: 'text-sticky-yellow-deep',
    icon: <Target className="w-3.5 h-3.5" strokeWidth={2.5} />,
  },
  constraint: {
    label: '制約・期限',
    headerBg: 'bg-sticky-sky',
    bodyBg: 'bg-[#F0F9FF]',
    accentText: 'text-sticky-sky-deep',
    icon: <Hourglass className="w-3.5 h-3.5" strokeWidth={2.5} />,
  },
  landmine: {
    label: '地雷・リスク',
    headerBg: 'bg-sticky-rose',
    bodyBg: 'bg-[#FFF1F2]',
    accentText: 'text-sticky-rose-deep',
    icon: <Flame className="w-3.5 h-3.5" strokeWidth={2.5} />,
  },
  metric: {
    label: 'KPI・指標',
    headerBg: 'bg-sticky-mint',
    bodyBg: 'bg-[#F0FDF4]',
    accentText: 'text-sticky-mint-deep',
    icon: <TrendingUp className="w-3.5 h-3.5" strokeWidth={2.5} />,
  },
  stakeholder: {
    label: '利害関係者',
    headerBg: 'bg-sticky-lavender',
    bodyBg: 'bg-[#FAF5FF]',
    accentText: 'text-sticky-lavender-deep',
    icon: <Users className="w-3.5 h-3.5" strokeWidth={2.5} />,
  },
  past_failure: {
    label: '過去の失敗',
    headerBg: 'bg-sticky-coral',
    bodyBg: 'bg-[#FFF7ED]',
    accentText: 'text-sticky-coral-deep',
    icon: <History className="w-3.5 h-3.5" strokeWidth={2.5} />,
  },
  breakthrough: {
    label: '突破口',
    headerBg: 'bg-sticky-mint',
    bodyBg: 'bg-[#ECFDF5]',
    accentText: 'text-accent-success',
    icon: <Compass className="w-3.5 h-3.5" strokeWidth={2.5} />,
  },
};

export const RequirementPanelCard: React.FC<RequirementPanelCardProps> = ({
  panel,
  state,
  selected = false,
  selectable = false,
  compact = false,
  badgeText,
  onClick,
}) => {
  const prevStateRef = useRef<PanelRevealState>(state);
  const [justUnlocked, setJustUnlocked] = useState(false);

  useEffect(() => {
    const prev = prevStateRef.current;
    prevStateRef.current = state;
    if (prev !== 'unlocked' && state === 'unlocked') {
      setJustUnlocked(true);
      const timer = window.setTimeout(() => setJustUnlocked(false), 900);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [state]);

  const visual = PANEL_CATEGORY_VISUALS[panel.category];
  const isInteractive = selectable && Boolean(onClick);
  const isLandmine =
    panel.severity === 'critical_landmine' || panel.category === 'landmine';

  const containerBg =
    state === 'locked'
      ? 'bg-fog-pattern'
      : state === 'hinted'
        ? 'bg-[#FFFDF2]'
        : visual.bodyBg;

  const interactiveClasses = isInteractive
    ? 'cursor-pointer hover:-translate-y-0.5 active:translate-y-0.5 transition-transform'
    : '';

  const selectedClasses = selected
    ? 'ring-4 ring-accent-primary/40 border-accent-primary -translate-y-0.5'
    : 'border-ink';

  return (
    <motion.div
      layout
      initial={false}
      animate={
        justUnlocked
          ? {
              scale: [0.92, 1.07, 0.98, 1],
              rotate: [-2.5, 1.5, -0.5, 0],
            }
          : { scale: 1, rotate: 0 }
      }
      transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
      onClick={isInteractive ? onClick : undefined}
      onKeyDown={
        isInteractive
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onClick?.();
              }
            }
          : undefined
      }
      role={isInteractive ? 'button' : undefined}
      tabIndex={isInteractive ? 0 : undefined}
      aria-pressed={isInteractive ? selected : undefined}
      className={`sticky-note relative overflow-hidden text-left select-none ${containerBg} ${selectedClasses} ${interactiveClasses} ${
        compact ? 'px-2.5 py-2' : 'p-3.5'
      }`}
    >
      {/* 上部マスキングテープ装飾 */}
      <div
        className="sticky-tape pointer-events-none absolute -top-1 left-1/2 -translate-x-1/2 w-12 h-2.5 rounded-sm"
        aria-hidden="true"
      />

      {/* 新規解放時のキラッとフラッシュ */}
      {justUnlocked && (
        <motion.div
          initial={{ opacity: 0.85 }}
          animate={{ opacity: 0 }}
          transition={{ duration: 0.65 }}
          className="pointer-events-none absolute inset-0 bg-sticky-yellow/60 z-10"
        />
      )}

      {/* 選択中ピンバッジ or カスタムバッジ */}
      {(selected || badgeText) && (
        <div className="absolute top-2 right-2 z-10 flex items-center gap-1">
          {badgeText && (
            <span className="inline-flex items-center rounded-full border-2 border-ink bg-sticky-yellow px-2 py-0.5 text-xs font-extrabold text-ink shadow-pop-sm leading-none">
              {badgeText}
            </span>
          )}
          {selected && (
            <span className="inline-flex items-center justify-center w-6 h-6 rounded-full border-2 border-ink bg-accent-primary text-white shadow-pop-sm">
              <Check className="w-3.5 h-3.5" strokeWidth={3} />
            </span>
          )}
        </div>
      )}

      {/* === LOCKED STATE === */}
      {state === 'locked' && (
        <div className="relative">
          {/* 漂う霧のオーバーレイ */}
          <div
            className="pointer-events-none absolute -inset-2 opacity-60 animate-fog-drift"
            aria-hidden="true"
          >
            <div className="w-20 h-10 rounded-full bg-white/70 blur-md absolute top-0 left-2" />
            <div className="w-24 h-12 rounded-full bg-white/60 blur-md absolute bottom-0 right-1" />
          </div>

          <div className="relative z-[1]">
            <div className={`flex items-center gap-1.5 ${compact ? 'mb-1' : 'mb-1.5'}`}>
              <span className="inline-flex items-center gap-1 rounded-md border border-ink/30 bg-white/80 px-1.5 py-0.5 font-mono text-xs font-bold text-ink-muted leading-none">
                <Lock className="w-3 h-3" strokeWidth={2.4} />
                {panel.code}
              </span>
              <span className="text-xs font-bold text-ink-soft tracking-wide">
                未発掘
              </span>
            </div>

            <p
              className={`font-display font-bold text-ink-muted leading-snug ${
                compact ? 'text-sm' : 'text-sm md:text-[15px]'
              }`}
            >
              {panel.fogTitle}
            </p>

            {!compact && (
              <p className="mt-1.5 text-xs text-ink-soft border-t border-dashed border-ink/20 pt-1.5">
                曖昧な発言を掘り下げて真の要件を暴こう
              </p>
            )}
          </div>
        </div>
      )}

      {/* === HINTED STATE === */}
      {state === 'hinted' && (
        <div className="relative">
          <div className={`flex flex-wrap items-center gap-1.5 pr-7 ${compact ? 'mb-1' : 'mb-1.5'}`}>
            <span className="inline-flex items-center gap-1 rounded-md border-2 border-ink bg-sticky-yellow px-1.5 py-0.5 font-mono text-xs font-extrabold text-ink leading-none">
              <Eye className="w-3 h-3" strokeWidth={2.5} />
              {panel.code}
            </span>
            <span className="inline-flex items-center rounded-full border border-accent-warning bg-amber-100 px-2 py-0.5 text-xs font-extrabold text-accent-warning leading-none">
              手がかり判明
            </span>
          </div>

          <p
            className={`font-display font-extrabold text-ink leading-snug ${
              compact ? 'text-sm' : 'text-sm md:text-[15px]'
            }`}
          >
            {panel.fogTitle}
          </p>

          <div
            className={`rounded-lg border border-dashed border-accent-warning/70 bg-amber-50/90 ${
              compact ? 'mt-1.5 px-2.5 py-1.5' : 'mt-2 px-3 py-2'
            }`}
          >
            <p
              className={`font-medium text-ink leading-snug ${
                compact ? 'text-xs md:text-[13px] line-clamp-2' : 'text-xs md:text-sm'
              }`}
            >
              <GlossaryText text={panel.hintText} interactive={!isInteractive} />
            </p>
          </div>

          {!compact && (
            <p className="mt-1.5 text-xs font-bold text-accent-warning">
              ▶ さらに別角度から深掘りすると確定解放＆チェイン！
            </p>
          )}
        </div>
      )}

      {/* === UNLOCKED STATE === */}
      {state === 'unlocked' && (
        <div className="relative">
          {/* ヘッダータグ行 */}
          <div
            className={`flex flex-wrap items-center gap-1.5 pr-8 ${
              compact ? 'mb-1.5' : 'mb-2'
            }`}
          >
            <span
              className={`inline-flex items-center gap-1 rounded-md border-2 border-ink px-1.5 py-0.5 font-mono text-xs font-extrabold text-ink leading-none ${visual.headerBg}`}
            >
              {visual.icon}
              {panel.code}
            </span>
            <span
              className={`text-xs font-extrabold ${visual.accentText}`}
            >
              {visual.label}
            </span>

            {isLandmine && (
              <span className="inline-flex items-center gap-0.5 rounded-full border-2 border-ink bg-accent-danger px-2 py-0.5 text-xs font-extrabold text-white leading-none">
                <AlertTriangle className="w-3 h-3" strokeWidth={2.6} />
                地雷
              </span>
            )}

            {panel.severity === 'bonus' && (
              <span className="inline-flex items-center gap-0.5 rounded-full border-2 border-ink bg-sticky-yellow px-2 py-0.5 text-xs font-extrabold text-ink leading-none">
                <Sparkles className="w-3 h-3" strokeWidth={2.5} />
                ボーナス
              </span>
            )}
          </div>

          {/* 正式タイトル */}
          <h4
            className={`font-display font-black text-ink leading-snug ${
              compact ? 'text-sm md:text-[15px]' : 'text-[15px] md:text-base'
            }`}
          >
            <GlossaryText text={panel.title} interactive={!isInteractive} />
          </h4>

          {/* 要約 / 詳細 */}
          <p
            className={`text-ink-muted ${
              compact
                ? 'mt-1 text-xs md:text-[13px] leading-snug line-clamp-2'
                : 'mt-1.5 text-xs md:text-sm leading-relaxed'
            }`}
          >
            <GlossaryText
              text={compact ? panel.proposalExcerpt || panel.summary : panel.summary}
              interactive={!isInteractive}
            />
          </p>
        </div>
      )}
    </motion.div>
  );
};
