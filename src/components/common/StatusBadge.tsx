import type { ReactNode } from 'react';

/** 立場・判定・評価を表す共通バッジ（紙面トークンのみ使用） */
export type StatusBadgeTone =
  | 'danger'
  | 'warning'
  | 'success'
  | 'info'
  | 'neutral'
  | 'accent';

export interface StatusBadgeProps {
  tone?: StatusBadgeTone;
  size?: 'xs' | 'sm' | 'md';
  className?: string;
  title?: string;
  children: ReactNode;
}

const TONE_CLASS: Record<StatusBadgeTone, string> = {
  danger: 'bg-sticky-rose/60 border-accent-danger text-ink',
  warning: 'bg-sticky-yellow/70 border-accent-warning text-ink',
  success: 'bg-sticky-mint/60 border-accent-success text-ink',
  info: 'bg-sticky-sky/35 border-sticky-sky-deep text-ink',
  neutral: 'bg-board-subtle border-ink-soft text-ink-muted',
  accent: 'bg-sticky-coral/30 border-sticky-coral-deep text-ink',
};

const SIZE_CLASS = {
  xs: 'px-1.5 py-0.5 text-[11px]',
  sm: 'px-2 py-0.5 text-xs',
  md: 'px-2.5 py-1 text-sm',
} as const;

export function StatusBadge({
  tone = 'neutral',
  size = 'sm',
  className = '',
  title,
  children,
}: StatusBadgeProps) {
  return (
    <span
      title={title}
      className={`inline-flex items-center gap-1 rounded-full border-2 font-bold leading-tight ${TONE_CLASS[tone]} ${SIZE_CLASS[size]} ${className}`}
    >
      {children}
    </span>
  );
}
