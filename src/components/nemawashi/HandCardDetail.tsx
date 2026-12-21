import { X } from 'lucide-react';
import { GlossaryText, PANEL_CATEGORY_VISUALS } from '@/components/common';
import type { HandCardFaceProps } from './AllyHand';

/**
 * 手札カードの「詳細」（要約と台詞の全文）。カード面は見出し＋要点だけにし、全文は手札トレイの帯の上に出す。
 * ホバー／キーボードフォーカスで一時表示し、カード右上の「詳細」ボタンで固定（もう一度押すと解除）。
 * 強調するのは出典（ホワイトボードの付箋コード／お墨付きの主）だけで、どの語句に刺さるかは示さない。
 */
export interface HandCardDetail {
  kind: 'fact' | 'endorse' | 'noEvidence';
  headline: string;
  /** 出典（ホワイトボードの付箋コード＋ジャンル／お墨付きの主） */
  source?: string;
  purpose?: string;
  /** 🔎 わかったこと（事実カード）／🤝 協力の内容（お墨付き）／🫥 選ぶとどうなるか（根拠なし） */
  facts?: string;
  /** 💬 言えること（そのまま相手に言う台詞） */
  pitch?: string;
}

/** 手札カード面の情報から詳細帯の中身を作る（未獲得🔒は対象外: 未取得の要約・台詞は開示しない） */
export function detailFromFace(face: HandCardFaceProps): HandCardDetail | null {
  if (face.kind === 'locked') return null;
  if (face.kind === 'endorse') {
    return {
      kind: 'endorse',
      headline: face.headline,
      source: face.label,
      purpose: face.purpose,
      facts: face.sub,
      pitch: face.pitch,
    };
  }
  const genre = face.category ? PANEL_CATEGORY_VISUALS[face.category]?.label : undefined;
  return {
    kind: 'fact',
    headline: face.headline,
    source: face.code ? `ホワイトボード ${face.code}${genre ? `（${genre}）` : ''}` : genre,
    purpose: face.purpose,
    facts: face.detail,
    pitch: face.pitch,
  };
}

/** 「詳細」ボタン: 同じカードなら解除、別のカードなら付け替え */
export const toggleDetailPin = (current: string | null, id: string): string | null =>
  current === id ? null : id;

/** 手札が入れ替わったら（ADR-0015）、消えた札の固定表示は閉じる */
export const keepPinInHand = (current: string | null, visibleIds: readonly string[]): string | null =>
  current !== null && visibleIds.includes(current) ? current : null;

/** 帯に出すカード: ホバー／フォーカス中のカードを優先し、離れたら固定中のカードに戻る */
export const detailPreviewId = (hovered: string | null, pinned: string | null): string | null =>
  hovered ?? pinned;

/** カード右上の小さな「詳細」ボタン（カードを出すボタンとは兄弟要素。入れ子にしない） */
export function HandDetailToggle({
  headline,
  pinned,
  onToggle,
  onPreview,
  onPreviewEnd,
}: {
  headline: string;
  pinned: boolean;
  onToggle: () => void;
  onPreview?: () => void;
  onPreviewEnd?: () => void;
}) {
  return (
    <button
      type="button"
      data-testid="hand-detail-toggle"
      aria-pressed={pinned}
      aria-label={`${headline}の詳細（わかったこと・言えること）を${pinned ? '閉じる' : '帯に固定して読む'}`}
      title={pinned ? '詳細を閉じる' : '詳細を帯に固定して読む（カードは出さない）'}
      onClick={(e) => {
        e.stopPropagation();
        onToggle();
      }}
      onMouseEnter={onPreview}
      onFocus={onPreview}
      onMouseLeave={onPreviewEnd}
      onBlur={onPreviewEnd}
      className={`absolute top-[3px] right-[3px] z-10 inline-flex items-center rounded-md border-[1.5px] border-ink px-1.5 py-[1px] text-xs font-black leading-tight text-ink ${
        pinned ? 'bg-accent-primary text-white' : 'bg-white hover:bg-sticky-yellow'
      }`}
    >
      詳細
    </button>
  );
}

/**
 * 手札トレイの帯の上に重ねる詳細シート。帯の位置から上へ伸ばし、下の手札と盤面のレイアウトは動かさない。
 */
export function HandDetailSheet({
  detail,
  pinned,
  used = false,
  selected = false,
  busy = false,
  onPlay,
  playLabel = '🗣️ このカードを出す',
  onClose,
}: {
  detail: HandCardDetail;
  pinned: boolean;
  used?: boolean;
  /** 1クリック目で選択中（「出す」ボタンを目立たせる） */
  selected?: boolean;
  busy?: boolean;
  /** 渡すと詳細帯に提出ボタンを出す（出し済みの札には出さない） */
  onPlay?: () => void;
  playLabel?: string;
  onClose?: () => void;
}) {
  const factsLabel =
    detail.kind === 'endorse' ? '🤝 協力の内容' : detail.kind === 'noEvidence' ? '🫥 選ぶと' : '🔎 わかったこと';
  return (
    <div
      data-testid="hand-detail-sheet"
      data-pinned={pinned ? 'true' : 'false'}
      role="region"
      aria-label={`${detail.headline}の詳細`}
      aria-live="polite"
      className="rounded-xl border-2 border-ink bg-board-surface px-3 py-2 shadow-pop-sm text-ink max-h-[min(15rem,40vh)] overflow-y-auto"
    >
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
        {detail.source && (
          <span className="shrink-0 rounded-md border-[1.5px] border-ink bg-sticky-yellow px-1.5 py-0.5 text-xs font-black leading-none">
            出典：{detail.source}
          </span>
        )}
        <span className="jp-wrap min-w-0 flex-1 font-display text-sm font-black leading-snug">
          <GlossaryText text={detail.headline} interactive={false} />
        </span>
        {used && (
          <span className="shrink-0 rounded-full border-[1.5px] border-ink bg-board-subtle px-1.5 py-0.5 text-xs font-extrabold leading-none text-ink-muted">
            ✔ 出し済み
          </span>
        )}
        {onPlay && !used && (
          <button
            type="button"
            data-testid="hand-detail-play"
            disabled={busy}
            onClick={onPlay}
            className={`shrink-0 inline-flex items-center gap-1 rounded-md border-2 border-ink px-2 py-0.5 text-xs font-black leading-tight text-ink disabled:opacity-50 ${
              selected ? 'bg-sticky-yellow shadow-pop-sm' : 'bg-board-surface hover:bg-sticky-yellow'
            }`}
          >
            {playLabel}
          </button>
        )}
        {pinned || selected ? (
          <button
            type="button"
            onClick={onClose}
            className="shrink-0 inline-flex items-center gap-0.5 rounded-md border-[1.5px] border-ink bg-white px-1.5 py-0.5 text-xs font-black leading-none hover:bg-sticky-yellow"
          >
            <X className="w-3 h-3" aria-hidden /> 閉じる
          </button>
        ) : (
          <span className="shrink-0 text-xs font-bold text-ink-muted">「詳細」で固定</span>
        )}
      </div>
      {detail.purpose && (
        <p className="jp-wrap mt-1 text-xs font-black leading-snug">
          <span className="mr-1 text-ink-muted">要点</span>
          <GlossaryText text={detail.purpose} interactive={false} />
        </p>
      )}
      {detail.facts && (
        <p className="jp-wrap mt-1 text-xs sm:text-[13px] font-bold leading-relaxed">
          <span className="mr-1 font-black">{factsLabel}</span>
          <GlossaryText text={detail.facts} />
        </p>
      )}
      {detail.pitch && (
        <p className="jp-wrap mt-1 rounded-md border border-ink/25 bg-white px-2 py-1 text-xs sm:text-[13px] font-bold leading-relaxed">
          <span className="mr-1 font-black text-accent-primary">💬 言えること</span>『{detail.pitch}』
        </p>
      )}
    </div>
  );
}
