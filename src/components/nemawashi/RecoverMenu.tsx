import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Search } from 'lucide-react';

export interface RecoverOption {
  /** 追加確認する相手のID */
  id: string;
  /** 何を確認するか（ボタン文言） */
  label: string;
}

interface RecoverMenuProps {
  options: RecoverOption[];
  disabled?: boolean;
  onRecover: (id: string) => void;
  /** テスト用: 初期状態で一覧を開いておく */
  defaultOpen?: boolean;
}

/**
 * 行動プレビュー帯の「追加確認」。
 * 相手が多い案件で1人1ボタンを横に並べると帯が数百pxに太るため、
 * 1件なら直接ボタン、2件以上は「🔎 追加確認（N）」1ボタンにまとめて上向きに一覧を開く。
 */
export function RecoverMenu({ options, disabled = false, onRecover, defaultOpen = false }: RecoverMenuProps) {
  const [open, setOpen] = useState(defaultOpen);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  // 選択肢が減って1件以下になったら閉じる
  useEffect(() => {
    if (options.length < 2) setOpen(false);
  }, [options.length]);

  if (options.length === 0) return null;

  const pill =
    'btn-pop min-w-0 max-w-[220px] px-2.5 py-0.5 rounded-full bg-sticky-mint text-ink text-xs font-black inline-flex items-center gap-1';

  const only = options.length === 1 ? options[0] : undefined;
  if (only) {
    return (
      <button
        type="button"
        data-testid="recover-button"
        disabled={disabled}
        onClick={() => onRecover(only.id)}
        title={only.label}
        className={pill}
      >
        <Search className="w-3.5 h-3.5 shrink-0" aria-hidden />
        <span className="truncate">追加確認：{only.label}</span>
      </button>
    );
  }

  return (
    <div ref={rootRef} className="relative min-w-0" data-testid="recover-menu">
      <button
        type="button"
        data-testid="recover-menu-toggle"
        disabled={disabled}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        title="予備の1手で、取りこぼした事実を相手に追加確認する"
        className={pill}
      >
        <Search className="w-3.5 h-3.5 shrink-0" aria-hidden />
        <span className="whitespace-nowrap">追加確認（{options.length}）</span>
        <ChevronDown className={`w-3.5 h-3.5 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden />
      </button>
      {open && (
        <div
          role="menu"
          aria-label="追加確認する事実"
          className="card-pop-sm absolute right-0 bottom-full mb-1.5 z-40 w-[min(22rem,80vw)] p-1.5 flex flex-col gap-1"
        >
          <p className="px-1 text-[11px] font-black text-ink-muted">予備の1手を使って追加確認する（1つだけ）</p>
          {options.map((o) => (
            <button
              key={o.id}
              type="button"
              role="menuitem"
              disabled={disabled}
              onClick={() => {
                setOpen(false);
                onRecover(o.id);
              }}
              className="btn-pop w-full text-left px-2.5 py-1 rounded-lg bg-sticky-mint text-ink text-xs font-black inline-flex items-start gap-1.5"
            >
              <Search className="w-3.5 h-3.5 mt-0.5 shrink-0" aria-hidden />
              <span className="jp-wrap min-w-0">{o.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
