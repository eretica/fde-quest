import type { ReactNode } from 'react';
import { Award, Layers, Lock } from 'lucide-react';
import { PANEL_CATEGORY_VISUALS } from '@/components/common';
import type { PanelCategory } from '@/types';

/** 仲間集めの手札カードの種類（事実＝ホワイトボード由来／お墨付き＝味方由来／未獲得＝🔒） */
export type HandCardKind = 'fact' | 'endorse' | 'locked';

export interface HandCardFaceProps {
  kind: HandCardKind;
  category?: PanelCategory;
  code?: string;
  /** 帯に出す種別ラベル（未指定ならカテゴリ名） */
  label?: string;
  headline: string;
  sub?: string;
  footer?: ReactNode;
  /** 上帯の右端に出す状態バッジ（選択中・ぶつけ済み）。指定時はコード表示の代わりに出す */
  status?: ReactNode;
  selected?: boolean;
  className?: string;
}

/**
 * 相談画面の手札（SkillCardView grid）と同じ語彙の「上帯＋本文」カード面。
 * 実際の手札カードと、ホワイトボードから飛んでくるゴーストの両方で使い、着地の前後で見た目が変わらないようにする。
 */
export function HandCardFace({
  kind,
  category,
  code,
  label,
  headline,
  sub,
  footer,
  status,
  selected = false,
  className = '',
}: HandCardFaceProps) {
  const visual = category ? PANEL_CATEGORY_VISUALS[category] : undefined;
  const band =
    kind === 'endorse'
      ? 'bg-gradient-to-r from-amber-300 via-sticky-yellow to-amber-200'
      : kind === 'locked'
        ? 'bg-board-subtle'
        : (visual?.headerBg ?? 'bg-sticky-yellow');
  const body =
    kind === 'endorse' ? 'bg-[#FFFBE6]' : kind === 'locked' ? 'bg-fog-pattern' : 'bg-board-surface';
  const icon =
    kind === 'endorse' ? (
      <Award className="w-3 h-3" strokeWidth={2.5} />
    ) : kind === 'locked' ? (
      <Lock className="w-3 h-3" strokeWidth={2.5} />
    ) : (
      (visual?.icon ?? <Layers className="w-3 h-3" />)
    );
  return (
    <div
      className={`relative flex flex-col h-full w-full text-left rounded-xl border-2 overflow-hidden select-none ${
        selected
          ? 'border-accent-primary shadow-[4px_5px_0px_#2563EB] ring-4 ring-accent-primary/30'
          : 'border-ink shadow-pop-sm'
      } ${className}`}
    >
      <div
        className={`flex items-center justify-between gap-1 border-b-2 border-ink px-2 py-0.5 min-h-[1.75rem] shrink-0 ${band}`}
      >
        <div className="flex items-center gap-1.5 min-w-0">
          <span className="inline-flex items-center justify-center w-5 h-5 rounded-md border-[1.5px] border-ink bg-white text-ink shrink-0">
            {icon}
          </span>
          <span className="font-display font-black text-xs text-ink leading-tight truncate">
            {label ?? visual?.label ?? ''}
          </span>
        </div>
        {status ?? (code && (
          <span className="rounded-full border-[1.5px] border-ink bg-board-surface px-1.5 py-0.5 font-mono text-[11px] font-extrabold text-ink shrink-0 leading-none">
            {code}
          </span>
        ))}
      </div>
      <div className={`flex-1 flex flex-col gap-0.5 px-2 py-1 min-h-0 ${body}`}>
        <p
          className={`jp-wrap font-display font-black text-[13px] leading-snug line-clamp-2 ${
            kind === 'locked' ? 'text-ink-muted' : 'text-ink'
          }`}
        >
          {headline}
        </p>
        {sub && (
          <p
            className={`jp-wrap text-[11px] font-bold text-ink-muted leading-snug ${
              Array.from(headline).length > 12 || footer ? 'line-clamp-1' : 'line-clamp-2'
            }`}
          >
            {sub}
          </p>
        )}
        {footer && <div className="mt-auto pt-0.5">{footer}</div>}
      </div>
    </div>
  );
}

/** まだ配られていない手札スロット（カードの裏面）。光るワードを押すとここへ事実カードが飛んでくる */
export function HandCardBack({ index, dim = false }: { index: number; dim?: boolean }) {
  const tilt = ['-rotate-2', 'rotate-1', '-rotate-1', 'rotate-2'][index % 4];
  return (
    <div
      aria-hidden
      className={`relative h-full w-full rounded-xl border-2 border-ink bg-sticky-sky shadow-pop-sm overflow-hidden ${tilt} ${
        dim ? 'opacity-40 saturate-50' : ''
      }`}
    >
      <div className="absolute inset-0 bg-comic-dots opacity-70" />
      <div className="absolute inset-1.5 rounded-lg border-2 border-white/80" />
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="inline-flex items-center justify-center w-10 h-10 rounded-full border-2 border-ink bg-board-surface font-display font-black text-[11px] text-ink shadow-pop-sm">
          FDE
        </span>
      </div>
    </div>
  );
}
