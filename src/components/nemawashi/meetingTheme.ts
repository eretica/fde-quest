import type { PanelCategory } from '@/types';

/** 事実カード（パネル）の役割バッジ。内部コードは出さず、日本語の見出しだけを使う */
export const ROLE_BADGE: Record<PanelCategory, { label: string; cls: string }> = {
  root_cause: { label: '🔎 現場の真因', cls: 'bg-sticky-sky/35 border-sticky-sky-deep text-ink' },
  metric: { label: '📊 数値・KPI', cls: 'bg-sticky-mint/35 border-sticky-mint-deep text-ink' },
  landmine: { label: '💣 発覚した地雷', cls: 'bg-sticky-rose/35 border-sticky-rose-deep text-ink' },
  constraint: { label: '⏱️ 制約・期限', cls: 'bg-sticky-yellow/40 border-sticky-yellow-deep text-ink' },
  stakeholder: { label: '👥 関係者の事情', cls: 'bg-sticky-lavender/35 border-sticky-lavender-deep text-ink' },
  past_failure: { label: '📉 過去の失敗', cls: 'bg-board-subtle border-ink-muted text-ink' },
  breakthrough: { label: '💡 突破口', cls: 'bg-sticky-coral/25 border-sticky-coral-deep text-ink' },
};
