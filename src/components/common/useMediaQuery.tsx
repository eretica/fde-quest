import { useEffect, useState, type ReactNode } from 'react';

/**
 * window.matchMedia をリアクティブに購読するフック。
 * リサイズや画面回転でも破綻せず、PC/モバイルの表示切替に追従する。
 */
export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState<boolean>(() =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia(query).matches
      : false
  );

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia(query);
    setMatches(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setMatches(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [query]);

  return matches;
}

export interface ResponsiveDisclosureProps {
  /** 常時展開するブレークポイント（例: '(min-width: 1024px)'） */
  alwaysOpenQuery: string;
  /** モバイル時の初期開閉（既定 false = 折りたたみ） */
  defaultMobileOpen?: boolean;
  /** ヘッダー要素（アイコン＋見出し等） */
  title: ReactNode;
  /** 閉じているときのモバイル補足（例: 短い要約） */
  closedPreview?: ReactNode;
  /** 外枠の追加クラス */
  className?: string;
  children: ReactNode;
}

/**
 * PC（alwaysOpenQuery一致時）は常に展開カードとして表示し、
 * モバイル時はユーザー操作で開閉できるアコーディオンになる共通部品。
 * リサイズでPC幅とモバイル幅を往復しても状態が破綻しない。
 */
export function ResponsiveDisclosure({
  alwaysOpenQuery,
  defaultMobileOpen = false,
  title,
  closedPreview,
  className = 'card-pop bg-board-surface p-3 sm:p-4',
  children,
}: ResponsiveDisclosureProps) {
  const isWide = useMediaQuery(alwaysOpenQuery);
  const [mobileOpen, setMobileOpen] = useState(defaultMobileOpen);
  const open = isWide || mobileOpen;

  return (
    <section className={className}>
      {isWide ? (
        <div className="space-y-2.5">
          <div>{title}</div>
          <div>{children}</div>
        </div>
      ) : (
        <div>
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-expanded={open}
            className="w-full min-h-[44px] flex items-center justify-between gap-2 text-left"
          >
            <div className="min-w-0 flex-1">{title}</div>
            <span className="shrink-0 text-[11px] font-black text-accent-primary">
              {open ? '閉じる ▲' : '開く ▼'}
            </span>
          </button>
          {!open && closedPreview && (
            <div className="mt-1 text-xs font-bold text-ink-muted leading-snug">
              {closedPreview}
            </div>
          )}
          {open && <div className="mt-2.5">{children}</div>}
        </div>
      )}
    </section>
  );
}
