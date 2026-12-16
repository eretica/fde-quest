import type { PanelCategory } from '@/types';

/** 事実カード（パネル）の役割バッジ。内部コードは出さず、日本語の見出しだけを使う */
export const ROLE_BADGE: Record<PanelCategory, { label: string; cls: string }> = {
  root_cause: { label: '🔎 現場の真因', cls: 'bg-sky-100 border-sky-500 text-sky-900' },
  metric: { label: '📊 数値・KPI', cls: 'bg-emerald-100 border-emerald-500 text-emerald-900' },
  landmine: { label: '💣 発覚した地雷', cls: 'bg-rose-100 border-rose-500 text-rose-900' },
  constraint: { label: '⏱️ 制約・期限', cls: 'bg-amber-100 border-amber-500 text-amber-900' },
  stakeholder: { label: '👥 関係者の事情', cls: 'bg-violet-100 border-violet-500 text-violet-900' },
  past_failure: { label: '📉 過去の失敗', cls: 'bg-slate-100 border-slate-500 text-slate-900' },
  breakthrough: { label: '💡 突破口', cls: 'bg-lime-100 border-lime-500 text-lime-900' },
};
