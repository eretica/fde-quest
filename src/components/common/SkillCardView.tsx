import React from 'react';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  Award,
  BarChart3,
  Brain,
  Briefcase,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Compass,
  Cpu,
  Database,
  Ear,
  Eye,
  FileSearch,
  FileText,
  Filter,
  Flame,
  Footprints,
  GitBranch,
  Globe,
  Hammer,
  HeartHandshake,
  HelpCircle,
  History,
  Key,
  Layers,
  Lightbulb,
  ListChecks,
  Lock,
  Map,
  Megaphone,
  MessageCircle,
  MessageSquare,
  Microscope,
  Network,
  Radar,
  Scale,
  ScanSearch,
  Scissors,
  Search,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Sliders,
  Sparkles,
  Split,
  Star,
  Target,
  Terminal,
  TrendingUp,
  UserCheck,
  Users,
  Workflow,
  Wrench,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import type { CardCategory, SkillCard } from '@/types';
import { GlossaryText } from './GlossaryText';

export interface SkillCardViewProps {
  card: SkillCard;
  selected?: boolean;
  disabled?: boolean;
  disabledReason?: string;
  locked?: boolean;
  compact?: boolean;
  variant?: 'default' | 'tray' | 'grid';
  onClick?: () => void;
}

interface CategoryTheme {
  label: string;
  bandBg: string;
  badgeBg: string;
  quoteBg: string;
  accentText: string;
  fallbackIcon: LucideIcon;
}

export const CATEGORY_THEMES: Record<CardCategory, CategoryTheme> = {
  probe: {
    label: '深掘り質問',
    bandBg: 'bg-sticky-sky',
    badgeBg: 'bg-[#E0F2FE]',
    quoteBg: 'bg-[#F0F9FF]',
    accentText: 'text-sticky-sky-deep',
    fallbackIcon: Search,
  },
  tech_constraint: {
    label: '技術・制約',
    bandBg: 'bg-sticky-lavender',
    badgeBg: 'bg-[#F3E8FF]',
    quoteBg: 'bg-[#FAF5FF]',
    accentText: 'text-sticky-lavender-deep',
    fallbackIcon: Database,
  },
  rapport_struct: {
    label: '信頼・整理',
    bandBg: 'bg-sticky-mint',
    badgeBg: 'bg-[#DCFCE7]',
    quoteBg: 'bg-[#F0FDF4]',
    accentText: 'text-sticky-mint-deep',
    fallbackIcon: HeartHandshake,
  },
  hypothesis: {
    label: '仮説・提案',
    bandBg: 'bg-sticky-coral',
    badgeBg: 'bg-[#FFEDD5]',
    quoteBg: 'bg-[#FFF7ED]',
    accentText: 'text-sticky-coral-deep',
    fallbackIcon: Lightbulb,
  },
};

const ICON_REGISTRY: Record<string, LucideIcon> = {
  AlertTriangle,
  Award,
  BarChart3,
  Brain,
  Briefcase,
  CalendarClock,
  CheckCircle: CheckCircle2,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Compass,
  Cpu,
  Database,
  Ear,
  Eye,
  FileSearch,
  FileText,
  Filter,
  Flame,
  Footprints,
  GitBranch,
  Globe,
  Hammer,
  HeartHandshake,
  HelpCircle,
  History,
  Key,
  Layers,
  Lightbulb,
  ListChecks,
  Lock,
  Map,
  Megaphone,
  MessageCircle,
  MessageSquare,
  Microscope,
  Network,
  Radar,
  Scale,
  ScanSearch,
  Scissors,
  Search,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Sliders,
  Sparkles,
  Split,
  Star,
  Target,
  Terminal,
  TrendingUp,
  UserCheck,
  Users,
  Workflow,
  Wrench,
  Zap,
};

/** カード表面のシチュエーションタグ（「どんな場面で使うか」。発言側には出さない） */
const SituationTagRow: React.FC<{ tags?: string[]; className?: string }> = ({
  tags,
  className = '',
}) => {
  if (!tags || tags.length === 0) return null;
  return (
    <div
      className={`flex flex-wrap items-center gap-0.5 ${className}`}
      aria-label="シチュエーションタグ"
    >
      {tags.map((tag) => (
        <span
          key={tag}
          className="inline-flex items-center rounded-md border border-ink/30 bg-board-bg px-1 py-px text-[10px] font-bold text-ink-muted leading-none"
        >
          {tag}
        </span>
      ))}
    </div>
  );
};

export function resolveCardIcon(iconName: string, category: CardCategory): LucideIcon {
  const exact = ICON_REGISTRY[iconName];
  if (exact) {
    return exact;
  }
  const normalized = iconName.toLowerCase().replace(/[-_\s]/g, '');
  for (const [key, icon] of Object.entries(ICON_REGISTRY)) {
    if (key.toLowerCase() === normalized) {
      return icon;
    }
  }
  return CATEGORY_THEMES[category].fallbackIcon;
}

export const SkillCardView: React.FC<SkillCardViewProps> = ({
  card,
  selected = false,
  disabled = false,
  disabledReason,
  locked = false,
  compact = false,
  variant = 'default',
  onClick,
}) => {
  const theme = CATEGORY_THEMES[card.category];
  const Icon = resolveCardIcon(card.icon, card.category);
  const isUnplayable = disabled || locked;
  const isClickable = !isUnplayable && Boolean(onClick);
  const isHighRisk = card.riskLevel === 'high';
  const isCaseSpecific = card.scope === 'case';
  const previewText = card.actionPreview || card.effectSummary;

  // === 全手札一覧グリッドモード（横スクロールなし・6〜10枚全表示向け） ===
  if (variant === 'grid') {
    return (
      <motion.button
        type="button"
        disabled={isUnplayable}
        onClick={isClickable ? onClick : undefined}
        animate={selected ? { y: -6, scale: 1.02 } : { y: 0, scale: 1 }}
        whileHover={
          isClickable && !selected ? { y: -4, scale: 1.02 } : undefined
        }
        whileTap={isClickable ? { y: 0, scale: 0.98 } : undefined}
        transition={{ type: 'spring', stiffness: 430, damping: 25 }}
        aria-pressed={selected}
        title={`${card.name}（AP${card.apCost}）: ${previewText}`}
        className={`group relative flex flex-col flex-1 text-left rounded-xl border-2 bg-board-surface overflow-hidden select-none transition-shadow ${compact ? 'min-h-[64px]' : 'min-h-[88px]'} h-full w-full ${
          selected
            ? 'z-20 border-accent-primary shadow-[4px_5px_0px_#2563EB] ring-4 ring-accent-primary/30'
            : 'border-ink shadow-pop-sm'
        } ${
          isUnplayable
            ? 'cursor-not-allowed'
            : 'cursor-pointer hover:z-10 hover:shadow-pop-lg'
        }`}
      >
        {/* 上帯：アイコン＋短縮名＋APコスト */}
        <div
          className={`flex items-center justify-between gap-1 border-b-2 border-ink px-2 py-0.5 shrink-0 ${compact ? 'min-h-[1.9rem]' : 'min-h-[2.4rem]'} ${theme.bandBg}`}
        >
          <div className="flex items-center gap-1.5 min-w-0">
            <span className="inline-flex items-center justify-center w-5 h-5 rounded-md border-[1.5px] border-ink bg-white text-ink shrink-0">
              <Icon className="w-3 h-3" strokeWidth={2.5} />
            </span>
            <span className="font-display font-black text-xs sm:text-[13px] text-ink leading-tight break-words">
              {card.shortName || card.name}
            </span>
          </div>

          <span
            className="inline-flex items-center gap-0.5 rounded-full border-[1.5px] border-ink bg-board-surface px-1.5 py-0.5 font-mono text-xs font-extrabold text-ink shrink-0 leading-none"
            title={`消費AP: ${card.apCost}`}
          >
            <Zap
              className="w-3 h-3 text-accent-secondary fill-sticky-yellow"
              strokeWidth={2.6}
            />
            {card.apCost}
          </span>
        </div>

        {/* 中央・下部：何を確認するか（actionPreview）＋バッジ */}
        <div
          className={`flex-1 flex flex-col gap-0.5 px-2 py-1 min-h-0 ${
            isHighRisk ? 'bg-hazard-stripe' : ''
          }`}
        >
          <p
            className={`text-xs font-bold text-ink leading-tight break-words ${
              compact ? 'line-clamp-2' : ''
            }`}
          >
            <GlossaryText text={previewText} interactive={false} />
          </p>

          {!compact && <SituationTagRow tags={card.situationTags} className="mt-auto" />}

          <div className={`flex items-center gap-1 flex-wrap min-h-[1.25rem] ${card.situationTags?.length && !compact ? '' : 'mt-auto'}`}>
            {selected && (
              <span className="inline-flex items-center rounded-full border border-ink bg-accent-primary px-1.5 py-0.5 text-xs font-extrabold text-white leading-none">
                選択中
              </span>
            )}
            {isCaseSpecific && (
              <span className="inline-flex items-center gap-0.5 rounded-full border border-ink bg-sticky-yellow px-1.5 py-0.5 text-xs font-extrabold text-ink leading-none">
                <Star
                  className="w-3 h-3 text-sticky-yellow-deep fill-sticky-yellow-deep"
                  strokeWidth={2.4}
                />
                特化
              </span>
            )}
            {isHighRisk && (
              <span className="inline-flex items-center gap-0.5 rounded-full border border-ink bg-sticky-rose px-1.5 py-0.5 text-xs font-extrabold text-ink leading-none">
                <AlertTriangle
                  className="w-3 h-3 text-accent-danger"
                  strokeWidth={2.6}
                />
                高リスク
              </span>
            )}
            {card.canUseWithoutTarget && (
              <span className="inline-flex items-center gap-0.5 rounded-full border border-ink bg-sticky-sky px-1.5 py-0.5 text-xs font-extrabold text-ink leading-none">
                <Globe className="w-3 h-3" strokeWidth={2.5} />
                全体
              </span>
            )}
          </div>
        </div>

        {/* 使用不可オーバーレイ */}
        {disabled && !locked && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-board-bg/80 backdrop-blur-[0.5px] p-1.5 text-center">
            {disabledReason ? (
              <span className="rounded-lg border-2 border-accent-danger bg-rose-50/95 px-2 py-0.5 text-xs font-extrabold text-accent-danger leading-snug shadow-sm">
                {disabledReason}
              </span>
            ) : (
              <span className="rounded-lg border border-ink/40 bg-board-subtle/95 px-2 py-0.5 text-xs font-bold text-ink-muted">
                使用不可
              </span>
            )}
          </div>
        )}

        {/* 未解放ロックオーバーレイ */}
        {locked && (
          <div className="absolute inset-0 z-10 flex items-center justify-center gap-1 bg-board-bg/85 backdrop-blur-[1px] p-1.5 text-center">
            <Lock className="w-3.5 h-3.5 text-ink shrink-0" strokeWidth={2.6} />
            <span className="rounded-full border-2 border-ink bg-sticky-yellow px-2 py-0.5 font-mono text-xs font-extrabold text-ink">
              Lv.{card.unlockLevel}解放
            </span>
          </div>
        )}
      </motion.button>
    );
  }

  // === トレイ専用・大きく堂々とした手札モード（高さ 136〜144px 目安、最大6枚Flex向け） ===
  if (variant === 'tray') {
    return (
      <motion.button
        type="button"
        disabled={isUnplayable}
        onClick={isClickable ? onClick : undefined}
        animate={selected ? { y: -10, scale: 1.03 } : { y: 0, scale: 1 }}
        whileHover={
          isClickable && !selected ? { y: -8, scale: 1.02 } : undefined
        }
        whileTap={isClickable ? { y: 0, scale: 0.98 } : undefined}
        transition={{ type: 'spring', stiffness: 420, damping: 24 }}
        aria-pressed={selected}
        title={`${card.name}（AP${card.apCost}）: ${card.effectSummary}`}
        className={`group relative flex flex-col flex-1 text-left rounded-2xl border-2 bg-board-surface overflow-hidden select-none transition-shadow min-h-[138px] h-full w-full ${
          selected
            ? 'z-20 border-accent-primary shadow-[5px_6px_0px_#2563EB] ring-4 ring-accent-primary/30'
            : 'border-ink shadow-pop'
        } ${
          isUnplayable
            ? 'cursor-not-allowed'
            : 'cursor-pointer hover:z-10 hover:shadow-pop-lg'
        }`}
      >
        {/* 上帯：アイコン＋カード名＋APコスト */}
        <div
          className={`flex items-center justify-between gap-1.5 border-b-2 border-ink px-2.5 py-1.5 shrink-0 min-h-[2.5rem] ${theme.bandBg}`}
        >
          <div className="flex items-center gap-1.5 min-w-0">
            <span className="inline-flex items-center justify-center w-6 h-6 rounded-lg border-2 border-ink bg-white text-ink shrink-0">
              <Icon className="w-3.5 h-3.5" strokeWidth={2.5} />
            </span>
            <span className="font-display font-black text-sm md:text-[15px] text-ink truncate leading-tight">
              {card.shortName || card.name}
            </span>
          </div>

          <span
            className="inline-flex items-center gap-0.5 rounded-full border-2 border-ink bg-board-surface px-2 py-0.5 font-mono text-xs font-extrabold text-ink shrink-0 leading-none"
            title={`消費AP: ${card.apCost}`}
          >
            <Zap
              className="w-3 h-3 text-accent-secondary fill-sticky-yellow"
              strokeWidth={2.6}
            />
            {card.apCost}
          </span>
        </div>

        {/* 中央・下部：効果要約＋ステータスバッジ */}
        <div
          className={`flex-1 flex flex-col gap-1.5 px-2.5 py-2 min-h-0 ${
            isHighRisk ? 'bg-hazard-stripe' : ''
          }`}
        >
          <p className="text-xs md:text-[13px] font-bold text-ink leading-snug line-clamp-3 min-h-[3.6em]">
            <GlossaryText text={previewText} interactive={false} />
          </p>

          <SituationTagRow tags={card.situationTags} className="mt-auto" />

          <div className={`flex items-center gap-1.5 flex-wrap min-h-[1.25rem] ${card.situationTags?.length ? '' : 'mt-auto'}`}>
            {selected ? (
              <span className="inline-flex items-center rounded-full border border-ink bg-accent-primary px-2 py-0.5 text-xs font-extrabold text-white leading-none">
                選択中
              </span>
            ) : isCaseSpecific ? (
              <span className="inline-flex items-center gap-0.5 rounded-full border border-ink bg-sticky-yellow px-2 py-0.5 text-xs font-extrabold text-ink leading-none">
                <Star
                  className="w-3 h-3 text-sticky-yellow-deep fill-sticky-yellow-deep"
                  strokeWidth={2.4}
                />
                特化
              </span>
            ) : (
              <span
                className={`inline-flex items-center rounded-full border border-ink/25 px-2 py-0.5 text-xs font-extrabold leading-none ${theme.badgeBg} ${theme.accentText}`}
              >
                {theme.label}
              </span>
            )}
            {isHighRisk && (
              <span className="inline-flex items-center gap-0.5 rounded-full border border-ink bg-sticky-rose px-2 py-0.5 text-xs font-extrabold text-ink leading-none">
                <AlertTriangle
                  className="w-3 h-3 text-accent-danger"
                  strokeWidth={2.6}
                />
                高リスク
              </span>
            )}
            {card.canUseWithoutTarget && (
              <span className="inline-flex items-center gap-0.5 rounded-full border border-ink bg-sticky-yellow px-2 py-0.5 text-xs font-extrabold text-ink leading-none">
                <Globe className="w-3 h-3" strokeWidth={2.5} />
                盤面全体
              </span>
            )}
          </div>
        </div>

        {/* 使用不可オーバーレイ（高さを崩さず理由を明示） */}
        {disabled && !locked && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-board-bg/75 backdrop-blur-[0.5px] p-2 text-center">
            {disabledReason ? (
              <span className="rounded-lg border-2 border-accent-danger bg-rose-50/95 px-2.5 py-1 text-xs font-extrabold text-accent-danger leading-snug shadow-sm line-clamp-2">
                {disabledReason}
              </span>
            ) : (
              <span className="rounded-lg border border-ink/40 bg-board-subtle/95 px-2.5 py-1 text-xs font-bold text-ink-muted">
                使用不可
              </span>
            )}
          </div>
        )}

        {/* 未解放ロックオーバーレイ */}
        {locked && (
          <div className="absolute inset-0 z-10 flex items-center justify-center gap-1.5 bg-board-bg/85 backdrop-blur-[1px] p-2 text-center">
            <Lock className="w-4 h-4 text-ink shrink-0" strokeWidth={2.6} />
            <span className="rounded-full border-2 border-ink bg-sticky-yellow px-2.5 py-0.5 font-mono text-xs font-extrabold text-ink">
              Lv.{card.unlockLevel}解放
            </span>
          </div>
        )}
      </motion.button>
    );
  }

  return (
    <motion.button
      type="button"
      disabled={isUnplayable}
      onClick={isClickable ? onClick : undefined}
      animate={
        selected
          ? { y: -8, scale: 1.02 }
          : { y: 0, scale: 1 }
      }
      whileHover={isClickable && !selected ? { y: -4 } : undefined}
      whileTap={isClickable ? { y: 1, scale: 0.98 } : undefined}
      transition={{ type: 'spring', stiffness: 420, damping: 26 }}
      aria-pressed={selected}
      className={`group relative flex flex-col justify-between text-left rounded-2xl border-2 bg-board-surface overflow-hidden select-none transition-shadow ${
        selected
          ? 'border-accent-primary shadow-[5px_5px_0px_#2563EB] ring-4 ring-accent-primary/25'
          : 'border-ink shadow-pop'
      } ${
        isUnplayable
          ? 'cursor-not-allowed'
          : 'cursor-pointer hover:shadow-pop-lg'
      } ${
        disabled && !locked ? 'opacity-65 saturate-75' : ''
      } ${compact ? 'min-h-[158px]' : 'min-h-[204px]'}`}
    >
      {/* 上部カテゴリバンド */}
      <div
        className={`flex items-center justify-between gap-2 border-b-2 border-ink px-3 ${
          compact ? 'py-1.5' : 'py-2'
        } ${theme.bandBg}`}
      >
        <div className="flex items-center gap-1.5 min-w-0">
          <span className="inline-flex items-center justify-center w-6 h-6 rounded-lg border-2 border-ink bg-white text-ink shrink-0">
            <Icon className="w-3.5 h-3.5" strokeWidth={2.5} />
          </span>
          <span className="text-xs font-extrabold text-ink truncate">
            {theme.label}
          </span>
        </div>

        {/* APコストバッジ */}
        <span
          className="inline-flex items-center gap-0.5 rounded-full border-2 border-ink bg-board-surface px-2 py-0.5 font-mono text-xs font-extrabold text-ink shrink-0"
          title={`消費AP: ${card.apCost}`}
        >
          <Zap className="w-3 h-3 text-accent-secondary fill-sticky-yellow" strokeWidth={2.5} />
          {card.apCost}
        </span>
      </div>

      {/* カード本文 */}
      <div
        className={`flex-1 flex flex-col justify-between gap-2 ${
          compact ? 'p-2.5' : 'p-3.5'
        } ${isHighRisk ? 'bg-hazard-stripe' : ''}`}
      >
        <div>
          {/* バッジ行（案件特化 / ハイリスク / 盤面全体 / 選択中） */}
          <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
            {selected && (
              <span className="inline-flex items-center rounded-full border border-ink bg-accent-primary px-2 py-0.5 text-xs font-extrabold text-white leading-none">
                選択中
              </span>
            )}
            {isCaseSpecific ? (
              <span className="inline-flex items-center gap-0.5 rounded-full border border-ink bg-sticky-yellow px-2 py-0.5 text-xs font-extrabold text-ink leading-none">
                <Star
                  className="w-3 h-3 text-sticky-yellow-deep fill-sticky-yellow-deep"
                  strokeWidth={2.4}
                />
                案件特化
              </span>
            ) : (
              <span className="inline-flex items-center rounded-full border border-ink/25 bg-board-subtle px-2 py-0.5 text-xs font-bold text-ink-muted leading-none">
                共通基礎
              </span>
            )}
            {isHighRisk && (
              <span className="inline-flex items-center gap-0.5 rounded-full border border-ink bg-sticky-rose px-2 py-0.5 text-xs font-extrabold text-ink leading-none">
                <AlertTriangle className="w-3 h-3 text-accent-danger" strokeWidth={2.6} />
                ハイリスク
              </span>
            )}
            {card.canUseWithoutTarget && (
              <span className="inline-flex items-center gap-0.5 rounded-full border border-ink bg-sticky-sky px-2 py-0.5 text-xs font-extrabold text-ink leading-none">
                <Globe className="w-3 h-3" strokeWidth={2.5} />
                盤面全体
              </span>
            )}
          </div>

          {/* カード名 */}
          <h4
            className={`font-display font-black text-ink leading-snug ${
              compact ? 'text-sm' : 'text-[15px] sm:text-base'
            }`}
          >
            {compact ? card.shortName || card.name : card.name}
          </h4>

          <SituationTagRow tags={card.situationTags} className="mt-1" />

          {/* 何を確認するか（actionPreview） */}
          {card.actionPreview && (
            <div className="mt-1.5 rounded-lg border border-ink/20 bg-board-bg px-2.5 py-1.5">
              <p
                className={`text-ink font-bold leading-snug ${
                  compact ? 'text-xs line-clamp-2' : 'text-xs sm:text-[13px]'
                }`}
              >
                🔍 確認内容：
                <GlossaryText text={card.actionPreview} interactive={false} />
              </p>
            </div>
          )}

          {/* 効果サマリー */}
          <p
            className={`mt-1 text-ink-muted leading-snug ${
              compact ? 'text-xs line-clamp-2' : 'text-xs sm:text-sm'
            }`}
          >
            <GlossaryText text={card.effectSummary} interactive={false} />
          </p>
        </div>

        {/* 実際のFDE言い回し例プレビュー */}
        {card.exampleUtterance && (
          <div
            className={`rounded-lg border border-ink/20 px-2.5 py-1.5 ${theme.quoteBg}`}
          >
            <p
              className={`text-ink font-medium leading-snug ${
                compact ? 'text-xs line-clamp-2' : 'text-xs sm:text-[13px] line-clamp-3'
              }`}
            >
              「<GlossaryText text={card.exampleUtterance} interactive={false} />」
            </p>
          </div>
        )}

        {/* 使用不可理由 */}
        {disabled && !locked && disabledReason && (
          <div className="mt-0.5 rounded-lg border-2 border-accent-danger/70 bg-rose-50 px-2.5 py-1 text-xs font-extrabold text-accent-danger leading-tight">
            {disabledReason}
          </div>
        )}
      </div>

      {/* 未解放ロックオーバーレイ */}
      {locked && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-1.5 bg-board-bg/85 backdrop-blur-[1.5px] p-3 text-center">
          <span className="inline-flex items-center justify-center w-10 h-10 rounded-full border-2 border-ink bg-board-subtle text-ink shadow-pop-sm">
            <Lock className="w-5 h-5" strokeWidth={2.5} />
          </span>
          <span className="rounded-full border-2 border-ink bg-sticky-yellow px-3 py-0.5 font-mono text-xs font-extrabold text-ink shadow-pop-sm">
            Lv.{card.unlockLevel} で解放
          </span>
        </div>
      )}
    </motion.button>
  );
};
