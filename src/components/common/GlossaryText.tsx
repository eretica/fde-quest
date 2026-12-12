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
import { GLOSSARY_ENTRIES } from '@/data';
import type { GlossaryCategory, GlossaryEntry } from '@/types';

export interface GlossaryTextProps {
  text: string;
  oncePerBlock?: boolean;
  interactive?: boolean;
  className?: string;
}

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

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

interface CompiledGlossary {
  regex: RegExp | null;
  lookup: Map<string, GlossaryEntry>;
}

let cachedGlossary: CompiledGlossary | null = null;
let cachedSourceEntries: readonly GlossaryEntry[] | null = null;

function getCompiledGlossary(entries: readonly GlossaryEntry[]): CompiledGlossary {
  if (cachedGlossary && cachedSourceEntries === entries) {
    return cachedGlossary;
  }

  const lookup = new Map<string, GlossaryEntry>();
  const allTerms: string[] = [];

  for (const entry of entries) {
    const candidates = [entry.term, ...(entry.aliases ?? [])];
    for (const raw of candidates) {
      const trimmed = raw.trim();
      if (!trimmed) continue;
      const key = trimmed.toLowerCase();
      if (!lookup.has(key)) {
        lookup.set(key, entry);
        allTerms.push(trimmed);
      }
    }
  }

  if (allTerms.length === 0) {
    cachedSourceEntries = entries;
    cachedGlossary = { regex: null, lookup };
    return cachedGlossary;
  }

  // 文字数降順でソートして最長一致を保証（例: "REST API" > "API", "生成AI" > "AI"）
  allTerms.sort((a, b) => b.length - a.length);

  const patterns = allTerms.map((term) => {
    const escaped = escapeRegExp(term);
    const startsAscii = /^[A-Za-z0-9]/.test(term);
    const endsAscii = /[A-Za-z0-9]$/.test(term);
    const prefix = startsAscii ? '(?<![A-Za-z0-9])' : '';
    const suffix = endsAscii ? '(?![A-Za-z0-9])' : '';
    return `${prefix}${escaped}${suffix}`;
  });

  const regex = new RegExp(`(${patterns.join('|')})`, 'gi');
  cachedSourceEntries = entries;
  cachedGlossary = { regex, lookup };
  return cachedGlossary;
}

type TextSegment =
  | { type: 'text'; value: string }
  | { type: 'term'; value: string; entry: GlossaryEntry };

function tokenizeText(
  text: string,
  compiled: CompiledGlossary,
  oncePerBlock: boolean
): TextSegment[] {
  if (!text || !compiled.regex) {
    return [{ type: 'text', value: text }];
  }

  const segments: TextSegment[] = [];
  const seenIds = new Set<string>();
  const regex = new RegExp(compiled.regex.source, compiled.regex.flags);

  let lastIndex = 0;
  let match: RegExpExecArray | null = regex.exec(text);

  while (match !== null) {
    const matchedText = match[0];
    const start = match.index;

    if (matchedText.length === 0) {
      regex.lastIndex += 1;
      match = regex.exec(text);
      continue;
    }

    const entry = compiled.lookup.get(matchedText.toLowerCase());
    if (entry && (!oncePerBlock || !seenIds.has(entry.id))) {
      if (start > lastIndex) {
        segments.push({ type: 'text', value: text.slice(lastIndex, start) });
      }
      segments.push({ type: 'term', value: matchedText, entry });
      seenIds.add(entry.id);
      lastIndex = start + matchedText.length;
    }

    match = regex.exec(text);
  }

  if (lastIndex < text.length) {
    segments.push({ type: 'text', value: text.slice(lastIndex) });
  }

  return segments.length > 0 ? segments : [{ type: 'text', value: text }];
}

interface TermSpanProps {
  label: string;
  entry: GlossaryEntry;
  interactive: boolean;
}

const GlossaryTermSpan: React.FC<TermSpanProps> = ({
  label,
  entry,
  interactive,
}) => {
  const triggerRef = useRef<HTMLSpanElement | null>(null);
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
                onMouseEnter={clearTimers}
                onMouseLeave={handleMouseLeave}
                onClick={(e) => e.stopPropagation()}
                style={{
                  position: 'fixed',
                  top: coords.top,
                  left: coords.left,
                  width: 'min(320px, calc(100vw - 24px))',
                }}
                className="z-[90] rounded-xl border-2 border-ink bg-board-surface shadow-pop p-3 text-left text-ink pointer-events-auto"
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
}) => {
  const segments = useMemo(() => {
    const compiled = getCompiledGlossary(GLOSSARY_ENTRIES);
    return tokenizeText(text, compiled, oncePerBlock);
  }, [text, oncePerBlock]);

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
