import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import {
  PULSE_VISIBLE_MS,
  detectPulses,
  limitSheets,
  resolveOpenSheet,
  toggleSheet,
  type MobileSheetPulseTone,
} from './gameStageShellLogic';

export interface MobileSheetSpec {
  id: string;
  /** 例: "ボード" / "資料" / "合意書" / "OTel" */
  label: string;
  icon?: ReactNode;
  /** 例: "3/5" */
  badge?: string | number;
  /** 値が増えるたびにタブがバウンス＋「✨ NEW / +N」付箋が浮く */
  pulseKey?: number;
  pulseTone?: MobileSheetPulseTone;
  content: ReactNode;
}

export type MobileDrawerTab = MobileSheetSpec;

export interface GameStageShellProps {
  /** PC（lg以上）の従来レイアウト。そのまま描画する（PCへの影響ゼロ） */
  desktopLayout: ReactNode;
  /** スマホ上部：コンパクトなステータス・進行バー（shrink-0） */
  mobileHeader?: ReactNode;
  /** スマホ中央：会話・語句・相手の立ち絵（flex-1 min-h-0 overflow-y-auto） */
  mobileMain: ReactNode;
  /** スマホ下部固定：横スワイプ手札トレイ または AI入力欄 */
  mobileBottom?: ReactNode;
  /** ボトムシート（最大4つ） */
  sheets?: readonly MobileSheetSpec[];
  /** 制御モード：開いているシートID（未指定なら内部stateで管理） */
  openSheetId?: string | null;
  onOpenSheetChange?: (id: string | null) => void;
}

const DESKTOP_QUERY = '(min-width: 1024px)';

function readIsDesktop(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return true;
  }
  return window.matchMedia(DESKTOP_QUERY).matches;
}

/** lg（1024px）以上かどうか。片方のツリーだけをマウントして二重描画を避ける */
function useIsDesktop(): boolean {
  const [isDesktop, setIsDesktop] = useState<boolean>(readIsDesktop);
  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return;
    const mql = window.matchMedia(DESKTOP_QUERY);
    const onChange = () => setIsDesktop(mql.matches);
    onChange();
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, []);
  return isDesktop;
}

const TONE_CLASS: Record<MobileSheetPulseTone, string> = {
  yellow: 'bg-sticky-yellow',
  mint: 'bg-sticky-mint',
  sky: 'bg-sticky-sky',
};

interface PulseState {
  label: string;
  nonce: number;
}

export const GameStageShell: React.FC<GameStageShellProps> = ({
  desktopLayout,
  mobileHeader,
  mobileMain,
  mobileBottom,
  sheets = [],
  openSheetId,
  onOpenSheetChange,
}) => {
  const isDesktop = useIsDesktop();
  const visibleSheets = useMemo(() => limitSheets(sheets), [sheets]);

  const [innerOpenId, setInnerOpenId] = useState<string | null>(null);
  const controlled = openSheetId !== undefined;
  const openId = resolveOpenSheet(controlled ? openSheetId : innerOpenId, visibleSheets);

  const setOpen = useCallback(
    (id: string | null) => {
      if (!controlled) setInnerOpenId(id);
      onOpenSheetChange?.(id);
    },
    [controlled, onOpenSheetChange]
  );

  // ---- 通知パルス（pulseKey が増えたタブをバウンス） ----
  const prevKeysRef = useRef<Map<string, number | undefined>>(new Map());
  const nonceRef = useRef(0);
  const [pulses, setPulses] = useState<Record<string, PulseState>>({});
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const lastFocusedRef = useRef<HTMLElement | null>(null);
  const pulseSignature = visibleSheets.map((s) => `${s.id}:${s.pulseKey ?? ''}`).join('|');

  useEffect(() => {
    const { pulses: fired, nextKeys } = detectPulses(prevKeysRef.current, visibleSheets);
    prevKeysRef.current = nextKeys;
    if (fired.length === 0) return;
    const created: Record<string, PulseState> = {};
    for (const f of fired) {
      nonceRef.current += 1;
      created[f.id] = { label: f.label, nonce: nonceRef.current };
    }
    setPulses((cur) => ({ ...cur, ...created }));
    const timer = window.setTimeout(() => {
      setPulses((cur) => {
        const next = { ...cur };
        for (const id of Object.keys(created)) {
          if (next[id]?.nonce === created[id]?.nonce) delete next[id];
        }
        return next;
      });
    }, PULSE_VISIBLE_MS);
    return () => window.clearTimeout(timer);
    // visibleSheets は pulseSignature で代表させる
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pulseSignature]);

  // ---- Esc で閉じる ＋ 背景スクロール抑制 ＋ フォーカス管理 ----
  useEffect(() => {
    if (openId === null) {
      if (lastFocusedRef.current && document.contains(lastFocusedRef.current)) {
        lastFocusedRef.current.focus();
      }
      lastFocusedRef.current = null;
      return;
    }
    lastFocusedRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const focusTimer = window.setTimeout(() => {
      closeBtnRef.current?.focus();
    }, 50);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(null);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [openId, setOpen]);

  // PCへ切り替わったらシートを閉じる
  useEffect(() => {
    if (isDesktop && openId !== null) setOpen(null);
  }, [isDesktop, openId, setOpen]);

  if (isDesktop) {
    return <>{desktopLayout}</>;
  }

  const openSheet = visibleSheets.find((s) => s.id === openId) ?? null;

  return (
    <div className="h-[calc(100dvh-48px)] overflow-hidden flex flex-col bg-board-bg">
      {mobileHeader && <div className="shrink-0">{mobileHeader}</div>}

      <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain">{mobileMain}</div>

      <div className="shrink-0 border-t-2 border-ink bg-board-surface pb-safe">
        {mobileBottom}
        {visibleSheets.length > 0 && (
          <nav
            aria-label="ボードと資料"
            className="flex items-stretch gap-1.5 px-2 pt-1.5"
          >
            {visibleSheets.map((sheet) => {
              const pulse = pulses[sheet.id];
              const active = sheet.id === openId;
              return (
                <div key={sheet.id} className="relative flex-1 min-w-0">
                  <motion.button
                    type="button"
                    data-mobile-tab={sheet.id}
                    onClick={() => setOpen(toggleSheet(openId, sheet.id))}
                    aria-haspopup="dialog"
                    aria-expanded={active}
                    animate={
                      pulse
                        ? { scale: [1, 1.18, 0.94, 1.06, 1], y: [0, -6, 0, -2, 0] }
                        : { scale: 1, y: 0 }
                    }
                    transition={{ duration: 0.55, ease: 'easeOut' }}
                    className={`btn-pop w-full min-h-[44px] flex flex-col items-center justify-center gap-0.5 rounded-lg px-1 py-1 text-[11px] font-extrabold leading-none text-ink ${
                      pulse
                        ? TONE_CLASS[sheet.pulseTone ?? 'yellow']
                        : active
                          ? 'bg-ink text-sticky-yellow'
                          : 'bg-board-surface'
                    }`}
                  >
                    <span className="inline-flex items-center gap-1">
                      {sheet.icon}
                      {sheet.badge !== undefined && (
                        <span className="rounded bg-ink px-1 py-0.5 font-mono text-[10px] leading-none text-sticky-yellow shrink-0">
                          {sheet.badge}
                        </span>
                      )}
                    </span>
                    <span className="whitespace-nowrap">{sheet.label}</span>
                  </motion.button>
                  <AnimatePresence>
                    {pulse && (
                      <motion.span
                        key={`pop-${pulse.nonce}`}
                        initial={{ opacity: 0, y: 4, scale: 0.6, rotate: -6 }}
                        animate={{ opacity: 1, y: -30, scale: 1, rotate: -6 }}
                        exit={{ opacity: 0, y: -42 }}
                        transition={{ type: 'spring', stiffness: 420, damping: 18 }}
                        className={`pointer-events-none absolute left-1/2 -translate-x-1/2 top-0 z-10 whitespace-nowrap rounded border-2 border-ink px-1.5 py-0.5 text-[11px] font-black text-ink shadow-pop-sm ${
                          TONE_CLASS[sheet.pulseTone ?? 'yellow']
                        }`}
                        aria-hidden="true"
                      >
                        {pulse.label}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </nav>
        )}
      </div>

      <AnimatePresence>
        {openSheet && (
          <div className="fixed inset-0 z-40 flex flex-col justify-end">
            <motion.button
              type="button"
              aria-label="シートを閉じる"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(null)}
              className="absolute inset-0 bg-ink/50 cursor-default"
            />
            <motion.section
              role="dialog"
              aria-modal="true"
              aria-label={openSheet.label}
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', stiffness: 380, damping: 36 }}
              className="relative flex max-h-[78dvh] flex-col rounded-t-2xl border-x-2 border-t-4 border-ink bg-board-surface shadow-pop-lg"
            >
              <div className="shrink-0 px-3 pt-2">
                <div className="mx-auto h-1.5 w-10 rounded-full bg-ink-soft" aria-hidden="true" />
                <div className="mt-1.5 flex items-center justify-between gap-2 border-b-2 border-ink pb-2">
                  <h2 className="flex min-w-0 items-center gap-1.5 font-display text-sm font-black text-ink">
                    {openSheet.icon}
                    <span className="truncate">{openSheet.label}</span>
                    {openSheet.badge !== undefined && (
                      <span className="rounded bg-ink px-1.5 py-0.5 font-mono text-[10px] leading-none text-sticky-yellow">
                        {openSheet.badge}
                      </span>
                    )}
                  </h2>
                  <button
                    ref={closeBtnRef}
                    type="button"
                    onClick={() => setOpen(null)}
                    className="btn-pop inline-flex min-h-[44px] items-center gap-1 rounded-lg bg-sticky-yellow px-3 text-xs font-extrabold text-ink"
                  >
                    <X className="h-4 w-4" strokeWidth={3} />
                    閉じる
                  </button>
                </div>
              </div>
              <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-3 pb-safe">
                {openSheet.content}
              </div>
            </motion.section>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
