import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Lightbulb } from 'lucide-react';
import { GLOSSARY_ENTRIES } from '@/data/glossary';
import { getCompiledGlossary, tokenizeText } from '@/data/glossaryMatcher';
import { useGameStore } from '@/store/useGameStore';
import type { GlossaryCategory, GlossaryEntry } from '@/types';

export interface GlossaryTextProps {
  text: string;
  oncePerBlock?: boolean;
  interactive?: boolean;
  className?: string;
  /**
   * 案件固有の業界用語（GlossaryEntry.caseIds）を有効にする案件ID。
   * 省略時はプレイ中の案件（selectedScenarioId）。null で共通用語のみ。
   */
  caseId?: string | null;
}

/**
 * ボタンやカード等のクリック可能な要素の内側では、用語はホバー表示だけにして
 * クリック（選択・押下）を親へ素通しする。
 */
const INTERACTIVE_ANCESTOR_SELECTOR =
  'button, a[href], label, summary, [role="button"], [role="tab"], [role="link"], [role="option"], [role="menuitem"]';

const CATEGORY_META: Record<
  GlossaryCategory,
  { label: string; badgeClass: string }
> = {
  fde: {
    label: 'FDE実践',
    badgeClass: 'bg-sticky-yellow text-ink',
  },
  ai: {
    label: 'AI・LLM',
    badgeClass: 'bg-sticky-lavender text-ink',
  },
  business: {
    label: 'ビジネス',
    badgeClass: 'bg-sticky-mint text-ink',
  },
  system: {
    label: 'システム',
    badgeClass: 'bg-sticky-sky text-ink',
  },
  governance: {
    label: 'ガバナンス',
    badgeClass: 'bg-sticky-coral text-ink',
  },
};

interface TermSpanProps {
  label: string;
  entry: GlossaryEntry;
  interactive: boolean;
}

const GlossaryTermSpan: React.FC<TermSpanProps> = ({
  label,
  entry,
  interactive: interactiveProp,
}) => {
  const triggerRef = useRef<HTMLSpanElement | null>(null);
  // クリック可能な親（ボタン・カード等）の内側ならホバー専用にしてクリックを親へ通す
  const [insideControl, setInsideControl] = useState(false);
  useLayoutEffect(() => {
    const parent = triggerRef.current?.parentElement;
    setInsideControl(Boolean(parent?.closest(INTERACTIVE_ANCESTOR_SELECTOR)));
  }, []);
  const interactive = interactiveProp && !insideControl;
  const tooltipRef = useRef<HTMLDivElement | null>(null);
  const openTimerRef = useRef<number | null>(null);
  const closeTimerRef = useRef<number | null>(null);

  const [open, setOpen] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [coords, setCoords] = useState<{
    top: number;
    left: number;
    placement: 'top' | 'bottom';
  }>({ top: -9999, left: -9999, placement: 'top' });

  const clearTimers = useCallback(() => {
    if (openTimerRef.current !== null) {
      window.clearTimeout(openTimerRef.current);
      openTimerRef.current = null;
    }
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const scheduleOpen = useCallback(() => {
    clearTimers();
    openTimerRef.current = window.setTimeout(() => {
      setOpen(true);
    }, 140);
  }, [clearTimers]);

  const scheduleClose = useCallback(() => {
    clearTimers();
    closeTimerRef.current = window.setTimeout(() => {
      setOpen(false);
    }, 110);
  }, [clearTimers]);

  const updatePosition = useCallback(() => {
    const triggerEl = triggerRef.current;
    if (!triggerEl || typeof window === 'undefined') {
      return;
    }

    const rect = triggerEl.getBoundingClientRect();
    const margin = 12;
    const gap = 10;
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    const measuredWidth = tooltipRef.current?.offsetWidth ?? Math.min(320, vw - margin * 2);
    const measuredHeight = tooltipRef.current?.offsetHeight ?? 172;

    const preferTop = rect.top >= measuredHeight + gap + margin;
    const placement: 'top' | 'bottom' = preferTop ? 'top' : 'bottom';

    let top =
      placement === 'top'
        ? rect.top - measuredHeight - gap
        : rect.bottom + gap;
    top = Math.max(margin, Math.min(top, vh - measuredHeight - margin));

    let left = rect.left + rect.width / 2 - measuredWidth / 2;
    left = Math.max(margin, Math.min(left, vw - measuredWidth - margin));

    setCoords({ top, left, placement });
  }, []);

  useLayoutEffect(() => {
    if (!open) return;
    updatePosition();
  }, [open, updatePosition]);

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        setPinned(false);
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      const target = e.target as Node | null;
      if (
        triggerRef.current?.contains(target) ||
        tooltipRef.current?.contains(target)
      ) {
        return;
      }
      setOpen(false);
      setPinned(false);
    };

    const handleViewportChange = () => {
      updatePosition();
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('resize', handleViewportChange);
    window.addEventListener('scroll', handleViewportChange, true);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('resize', handleViewportChange);
      window.removeEventListener('scroll', handleViewportChange, true);
    };
  }, [open, updatePosition]);

  useEffect(() => () => clearTimers(), [clearTimers]);

  const categoryInfo = CATEGORY_META[entry.category];

  const handleMouseEnter = () => {
    if (open) {
      clearTimers();
      return;
    }
    scheduleOpen();
  };

  const handleMouseLeave = () => {
    if (!pinned) {
      scheduleClose();
    } else {
      if (openTimerRef.current !== null) {
        window.clearTimeout(openTimerRef.current);
        openTimerRef.current = null;
      }
    }
  };

  const handleClick = (e: React.MouseEvent) => {
    if (!interactive) {
      return;
    }
    e.stopPropagation();
    clearTimers();
    setPinned((prev) => {
      const next = !prev;
      setOpen(next);
      return next;
    });
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!interactive) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      e.stopPropagation();
      clearTimers();
      setPinned((prev) => {
        const next = !prev;
        setOpen(next);
        return next;
      });
    }
  };

  return (
    <>
      <span
        ref={triggerRef}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onFocus={
          interactive
            ? () => {
                clearTimers();
                setOpen(true);
              }
            : undefined
        }
        onBlur={
          interactive
            ? () => {
                if (!pinned) {
                  scheduleClose();
                }
              }
            : undefined
        }
        onClick={handleClick}
        onKeyDown={handleKeyDown}
        role={interactive ? 'button' : undefined}
        tabIndex={interactive ? 0 : undefined}
        aria-expanded={interactive ? open : undefined}
        className="border-b-2 border-dotted border-accent-primary/80 font-semibold cursor-help rounded-[2px] hover:bg-sticky-yellow/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary/60 transition-colors"
      >
        {label}
      </span>

      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {open && (
              <motion.div
                key={`glossary-tip-${entry.id}`}
                ref={tooltipRef}
                role="tooltip"
                initial={{ opacity: 0, y: 6, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 4, scale: 0.97 }}
                transition={{ duration: 0.2, ease: 'easeOut' }}
                onMouseEnter={interactive ? clearTimers : undefined}
                onMouseLeave={interactive ? handleMouseLeave : undefined}
                onClick={interactive ? (e) => e.stopPropagation() : undefined}
                style={{
                  position: 'fixed',
                  top: coords.top,
                  left: coords.left,
                  width: 'min(320px, calc(100vw - 24px))',
                }}
                className={`z-[90] rounded-xl border-2 border-ink bg-board-surface shadow-pop p-3 text-left text-ink ${
                  interactive ? 'pointer-events-auto' : 'pointer-events-none'
                }`}
              >
                {/* 付箋テープ装飾 */}
                <div
                  className="sticky-tape pointer-events-none absolute -top-1.5 left-1/2 -translate-x-1/2 w-12 h-2.5 rounded-sm"
                  aria-hidden="true"
                />

                {/* 用語タイトル＋カテゴリバッジ */}
                <div className="flex items-start justify-between gap-2 mb-1.5">
                  <div className="min-w-0">
                    <div className="font-display text-sm font-black text-ink leading-tight">
                      {entry.term}
                    </div>
                    {entry.reading && (
                      <div className="text-xs font-medium text-ink-muted leading-tight mt-0.5">
                        {entry.reading}
                      </div>
                    )}
                  </div>
                  <span
                    className={`shrink-0 rounded-full border border-ink px-2 py-0.5 text-xs font-extrabold leading-tight ${categoryInfo.badgeClass}`}
                  >
                    {categoryInfo.label}
                  </span>
                </div>

                {/* ひとこと定義 */}
                <p className="text-sm font-medium text-ink leading-relaxed">
                  {entry.shortDef}
                </p>

                {/* FDE現場のツボ */}
                <div className="mt-2 rounded-lg border border-ink/25 bg-sticky-yellow/35 px-2.5 py-2">
                  <div className="flex items-center gap-1 text-xs font-extrabold text-ink mb-0.5">
                    <Lightbulb
                      className="w-3.5 h-3.5 text-sticky-yellow-deep shrink-0"
                      strokeWidth={2.6}
                    />
                    <span>FDE現場のツボ</span>
                  </div>
                  <p className="text-xs font-medium text-ink leading-relaxed">
                    {entry.fdeTip}
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </>
  );
};

export const GlossaryText: React.FC<GlossaryTextProps> = ({
  text,
  oncePerBlock = true,
  interactive = true,
  className,
  caseId,
}) => {
  const selectedScenarioId = useGameStore((s) => s.selectedScenarioId);
  const activeCaseId = caseId === undefined ? selectedScenarioId : caseId;
  const segments = useMemo(() => {
    const compiled = getCompiledGlossary(GLOSSARY_ENTRIES, activeCaseId ?? null);
    return tokenizeText(text, compiled, oncePerBlock);
  }, [text, oncePerBlock, activeCaseId]);

  const content = segments.map((seg, idx) =>
    seg.type === 'text' ? (
      <React.Fragment key={idx}>{seg.value}</React.Fragment>
    ) : (
      <GlossaryTermSpan
        key={`${idx}-${seg.entry.id}`}
        label={seg.value}
        entry={seg.entry}
        interactive={interactive}
      />
    )
  );

  if (className) {
    return <span className={className}>{content}</span>;
  }
  return <>{content}</>;
};
