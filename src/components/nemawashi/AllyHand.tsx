import type { ReactNode } from 'react';
import { Award, Layers, Lock } from 'lucide-react';
import { GlossaryText, PANEL_CATEGORY_VISUALS } from '@/components/common';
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
  /**
   * 表示専用の要点（cardFaces.purpose）。指定するとカード面は「見出し＋要点」だけにし、
   * sub・detail・pitch はカード面に出さない（全文は手札トレイの詳細帯で読む）
   */
  purpose?: string;
  sub?: string;
  /** 🔎 わかったこと（事実パネルの要約）。指定すると情報量の多い大きめの手札になる */
  detail?: string;
  /** 💬 このカードで言えること（切り返しの台詞）。どの語句に刺さるかは示さない */
  pitch?: string;
  footer?: ReactNode;
  /** 上帯の右端に出す状態バッジ（選択中・ぶつけ済み）。指定時はコード表示の代わりに出す */
  status?: ReactNode;
  /** 右上に「詳細」ボタンを重ねるため、上帯の右端を空けておく（飛来ゴーストも同じ見た目にする） */
  reserveCorner?: boolean;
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
  purpose,
  sub,
  detail,
  pitch,
  footer,
  status,
  reserveCorner = false,
  selected = false,
  className = '',
}: HandCardFaceProps) {
  const visual = category ? PANEL_CATEGORY_VISUALS[category] : undefined;
  const band =
    kind === 'endorse'
      ? 'bg-sticky-yellow'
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
  // 要点があるカードは「見出し＋要点」だけ。無いカード（未執筆）は従来の短縮表示にフォールバックする
  const brief = Boolean(purpose?.trim()) && kind !== 'locked';
  const rich = !brief && Boolean(detail || pitch);
  return (
    <div
      data-face-mode={brief ? 'purpose' : rich ? 'rich' : 'plain'}
      title={rich ? [headline, detail, pitch ? `言えること：${pitch}` : ''].filter(Boolean).join('\n') : undefined}
      className={`relative flex flex-col h-full w-full text-left rounded-xl border-2 overflow-hidden select-none ${
        selected
          ? 'border-accent-primary shadow-[4px_5px_0px_#2563EB] ring-4 ring-accent-primary/30'
          : 'border-ink shadow-pop-sm'
      } ${className}`}
    >
      <div
        className={`flex items-center justify-between gap-1 border-b-2 border-ink pl-2 py-0.5 min-h-[1.75rem] shrink-0 ${
          reserveCorner ? 'pr-11' : 'pr-2'
        } ${band}`}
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
        {brief ? (
          <>
            <p
              className="jp-wrap font-display font-black text-[13px] leading-snug line-clamp-2 text-ink"
            >
              <GlossaryText text={headline} interactive={false} />
            </p>
            {/* 要点は隠さない（line-clamp なし）。長い場合は折り返す */}
            <p data-testid="hand-card-purpose" className="jp-wrap mt-0.5 border-t border-dashed border-ink/25 pt-1 text-xs font-bold leading-snug text-ink">
              <span aria-hidden className="mr-0.5 font-black text-accent-primary">▸</span>
              <GlossaryText text={purpose ?? ''} interactive={false} />
            </p>
            {footer && <div className="mt-auto pt-0.5">{footer}</div>}
          </>
        ) : (
        <>
        <p
          className={`jp-wrap font-display font-black leading-snug ${
            rich ? 'text-sm line-clamp-1' : 'text-[13px] line-clamp-2'
          } ${kind === 'locked' ? 'text-ink-muted' : 'text-ink'}`}
        >
          <GlossaryText text={headline} interactive={false} />
        </p>
        {sub && (
          <p
            className={`jp-wrap text-[11px] font-bold text-ink-muted leading-snug ${
              Array.from(headline).length > 12 || footer ? 'line-clamp-1' : 'line-clamp-2'
            }`}
          >
            <GlossaryText text={sub} interactive={false} />
          </p>
        )}
        {detail && (
          <p className="text-[11px] font-bold text-ink-muted leading-snug line-clamp-2 [@media(min-height:860px)]:line-clamp-3">
            <span className="mr-1 font-black text-ink">🔎 わかったこと</span>
            <GlossaryText text={detail} interactive={false} />
          </p>
        )}
        {pitch && (
          <p className="mt-auto rounded-md border border-ink/20 bg-white/70 px-1.5 py-0.5 text-[11px] font-bold text-ink leading-snug line-clamp-2">
            <span className="mr-1 font-black text-accent-primary">💬 言えること</span>
            <GlossaryText text={pitch} interactive={false} />
          </p>
        )}
        {footer && <div className="mt-auto pt-0.5">{footer}</div>}
        </>
        )}
      </div>
    </div>
  );
}

/**
 * 候補に入っているのに前半で聞き出せなかった事実のカード。カードの形にはせず「空きスロット」風の点線枠で、
 * 本当はここでどんな事実が使えたのかをヒントとして見せる（予備の1手での回収ボタンは footer に渡す）。
 */
export function HandHintSlot({
  code,
  fogTitle,
  hint,
  footer,
}: {
  code?: string;
  fogTitle: string;
  hint?: string;
  footer?: ReactNode;
}) {
  return (
    <div
      className="relative flex flex-col h-full w-full rounded-xl border-2 border-dashed border-ink/45 bg-board-surface/55 px-2 py-1 gap-0.5 select-none"
      aria-label="前半で聞き出せなかった事実"
      title={hint}
    >
      <div className="flex items-center justify-between gap-1">
        <span className="inline-flex items-center gap-1 text-[11px] font-black text-ink-muted leading-tight">
          <Lock className="w-3 h-3" strokeWidth={2.5} aria-hidden /> 聞きそびれた事実
        </span>
        {code && (
          <span className="rounded-full border border-ink/30 bg-board-surface px-1.5 py-0.5 font-mono text-[10px] font-extrabold text-ink-muted leading-none">
            {code}
          </span>
        )}
      </div>
      <p className="jp-wrap text-[11px] font-bold text-ink-muted leading-snug line-clamp-2">
        本当はここで使えた：
        <span className="font-black text-ink">{fogTitle}</span>
      </p>
      {hint && (
        <p className="jp-wrap text-[10px] font-bold text-ink-soft leading-snug line-clamp-1">💡 {hint}</p>
      )}
      {footer && <div className="mt-auto">{footer}</div>}
    </div>
  );
}
