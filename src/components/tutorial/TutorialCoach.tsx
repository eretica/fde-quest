import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronRight, GraduationCap, X } from 'lucide-react';
import { sfx } from '@/audio/sfx';
import {
  centerPlacement,
  computeCoachPlacement,
  isRectVisible,
  TOP_SAFE,
  type CoachPlacement,
  type Rect,
  type Size,
} from './tutorialLogic';
import type { TutorialFlow } from './tutorialSteps';

/**
 * 汎用コーチマーク。
 * - 画面をふさがない: 背景の暗転やクリック遮断はせず、対象を光る枠で囲み、横に説明カードを出すだけ（枠は pointer-events: none）。
 *   プレイヤーは説明を見ながらそのまま本操作を進められる。
 * - ダイアログ（aria-modal / role=dialog など）が出ている間は一時停止して隠れる。閉じたら同じステップから再開。
 * - 対象が見つからない／画面が小さいときは中央のカードにフォールバック。
 * - 「次へ」「スキップ」「✕ 閉じる」「チュートリアルを終了」。Enter＝次へ、Escape＝閉じる。
 */

/** これが表示中なら一時停止する（コーチ自身は除く）。他画面から明示的に止めたいときは data-tutorial-pause を付ける */
const PAUSE_SELECTOR = '[aria-modal="true"], [role="dialog"], [role="alertdialog"], [data-tutorial-pause]';
const POLL_MS = 160;
const DEFAULT_CARD: Size = { width: 360, height: 210 };

function readViewport(): Size {
  return { width: window.innerWidth, height: window.innerHeight };
}

function toRect(r: DOMRect): Rect {
  return { top: r.top, left: r.left, width: r.width, height: r.height };
}

function sameRect(a: Rect | null, b: Rect | null): boolean {
  if (!a || !b) return a === b;
  return (
    Math.abs(a.top - b.top) < 1 &&
    Math.abs(a.left - b.left) < 1 &&
    Math.abs(a.width - b.width) < 1 &&
    Math.abs(a.height - b.height) < 1
  );
}

function isBlockingDialogOpen(root: HTMLElement | null): boolean {
  const nodes = document.querySelectorAll(PAUSE_SELECTOR);
  for (const n of Array.from(nodes)) {
    if (root && root.contains(n)) continue;
    const r = n.getBoundingClientRect();
    if (r.width > 0 && r.height > 0) return true;
  }
  return false;
}

/** セレクタを優先順に試し、最初に見つかった「大きさのある」要素 */
function findAnchor(selectors: string[] | undefined, root: HTMLElement | null): HTMLElement | null {
  if (!selectors) return null;
  for (const sel of selectors) {
    let nodes: NodeListOf<HTMLElement>;
    try {
      nodes = document.querySelectorAll<HTMLElement>(sel);
    } catch {
      continue;
    }
    for (const el of Array.from(nodes)) {
      if (root && root.contains(el)) continue;
      const r = el.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) return el;
    }
  }
  return null;
}

export interface TutorialCoachProps {
  flow: TutorialFlow;
  /** カードが一度でも表示された（離脱時に既読扱いにするため） */
  onShown?: () => void;
  /** 最後のステップまで見た／スキップ／閉じた（このステージは今後出さない） */
  onDone: () => void;
  /** チュートリアル全体を今後出さない */
  onSkipAll: () => void;
}

export function TutorialCoach({ flow, onShown, onDone, onSkipAll }: TutorialCoachProps) {
  const [index, setIndex] = useState(0);
  const [ready, setReady] = useState(false);
  /** 開始時点で対象の無い optional ステップを除いたステップ */
  const [steps, setSteps] = useState(flow.steps);
  const [paused, setPaused] = useState(false);
  const [target, setTarget] = useState<Rect | null>(null);
  /** カードで隠したくない領域（step.avoid と、画面下に固定されたバー） */
  const [avoidRects, setAvoidRects] = useState<Rect[]>([]);
  const [viewport, setViewport] = useState<Size>(() => readViewport());
  const [cardSize, setCardSize] = useState<Size>(DEFAULT_CARD);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const scrolledStepRef = useRef<string | null>(null);
  const shownRef = useRef(false);

  const step = steps[index];
  const total = steps.length;
  const isLast = index >= total - 1;

  // 開始の待ち（入場演出・オープニング、段階演出の要素待ち）
  useEffect(() => {
    let cancelled = false;
    const started = Date.now();
    const delay = flow.startDelayMs ?? 0;
    const timer = window.setInterval(() => {
      if (cancelled) return;
      const elapsed = Date.now() - started;
      if (elapsed < delay) return;
      if (flow.waitForSelector) {
        const found = document.querySelector(flow.waitForSelector);
        const timedOut = elapsed >= delay + (flow.waitTimeoutMs ?? 10000);
        if (!found && !timedOut) return;
      }
      setSteps(flow.steps.filter((s) => !s.optional || findAnchor(s.anchors, rootRef.current)));
      setReady(true);
      window.clearInterval(timer);
    }, 120);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [flow]);

  // 対象の位置・ダイアログの有無を追従（スクロール・リサイズ・レイアウト変化にも追従するため短い間隔で確認）
  useEffect(() => {
    if (!ready || !step) return;
    const tick = () => {
      const root = rootRef.current;
      const blocked = isBlockingDialogOpen(root);
      setPaused((p) => (p === blocked ? p : blocked));
      const vp = readViewport();
      setViewport((prev) => (prev.width === vp.width && prev.height === vp.height ? prev : vp));
      const el = findAnchor(step.anchors, root);
      // 画面下に固定されたバー（再挑戦ボタンなど）。対象がバーの中でなければ、バーの裏に隠れる分も「画面外」とみなす
      const bar = document.querySelector<HTMLElement>('[data-tutorial-bottom-safe]');
      const barRect = bar && el && !bar.contains(el) ? bar.getBoundingClientRect() : null;
      const bottomSafe =
        barRect && barRect.height > 0 && barRect.top < vp.height ? Math.max(0, vp.height - barRect.top) : 0;
      if (el && !blocked && scrolledStepRef.current !== step.id) {
        scrolledStepRef.current = step.id;
        const r = el.getBoundingClientRect();
        // 画面外（固定バーの裏を含む）にあるときだけ、そっと見える位置へ（内部スクロール領域にも効く）
        if (r.top < 0 || r.bottom > vp.height - bottomSafe || r.left < 0 || r.right > vp.width) {
          try {
            el.scrollIntoView({
              block: bottomSafe > 0 && r.height < vp.height - bottomSafe - TOP_SAFE ? 'center' : 'nearest',
              inline: 'nearest',
              behavior: 'smooth',
            });
          } catch {
            // 古いブラウザ
          }
        }
      }
      const nextAvoid: Rect[] = [];
      for (const sel of step.avoid ?? []) {
        const a = findAnchor([sel], root);
        if (a) nextAvoid.push(toRect(a.getBoundingClientRect()));
      }
      if (bottomSafe > 0 && barRect) nextAvoid.push(toRect(barRect));
      setAvoidRects((prev) =>
        prev.length === nextAvoid.length && prev.every((p, i) => sameRect(p, nextAvoid[i]!)) ? prev : nextAvoid
      );
      const next = el ? toRect(el.getBoundingClientRect()) : null;
      setTarget((prev) => (sameRect(prev, next) ? prev : next));
    };
    tick();
    const timer = window.setInterval(tick, POLL_MS);
    window.addEventListener('resize', tick);
    window.addEventListener('scroll', tick, true);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('resize', tick);
      window.removeEventListener('scroll', tick, true);
    };
  }, [ready, step]);

  // カードの実寸（配置計算用）
  useLayoutEffect(() => {
    const el = cardRef.current;
    if (!el) return;
    const measure = () => {
      const r = el.getBoundingClientRect();
      setCardSize((prev) =>
        Math.abs(prev.width - r.width) < 1 && Math.abs(prev.height - r.height) < 1
          ? prev
          : { width: r.width, height: r.height }
      );
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  });

  const visible = ready && !paused && Boolean(step);

  useEffect(() => {
    if (visible && !shownRef.current) {
      shownRef.current = true;
      onShown?.();
    }
  }, [visible, onShown]);

  const handleNext = useCallback(() => {
    sfx.playClick();
    if (isLast) {
      onDone();
      return;
    }
    setIndex((i) => Math.min(total - 1, i + 1));
  }, [isLast, onDone, total]);

  const handleClose = useCallback(() => {
    sfx.playClick();
    onDone();
  }, [onDone]);

  const handleSkipAll = useCallback(() => {
    sfx.playClick();
    onSkipAll();
  }, [onSkipAll]);

  // キーボード: Enter＝次へ（ゲーム側のボタンにフォーカスがあるときは奪わない）、Escape＝閉じる
  useEffect(() => {
    if (!visible) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.isComposing) return;
      const active = document.activeElement as HTMLElement | null;
      // コーチ内のボタンにフォーカスがあるときは、ボタン自身の Enter（click）に任せる
      const idle = !active || active === document.body || active === document.documentElement;
      if (e.key === 'Escape') {
        e.preventDefault();
        handleClose();
      } else if (e.key === 'Enter' && idle) {
        e.preventDefault();
        handleNext();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [visible, handleClose, handleNext]);

  if (!step) return null;

  const hasTarget = isRectVisible(target, viewport);
  const placement: CoachPlacement = hasTarget
    ? computeCoachPlacement(target, cardSize, viewport, step.placement, avoidRects)
    : centerPlacement(cardSize, viewport);
  const cardWidth = Math.min(DEFAULT_CARD.width, Math.max(240, viewport.width - 24));

  // 対象に向けた小さな三角（横付けのときだけ）
  let arrow: { top: number; left: number; rotate: number } | null = null;
  if (placement.mode === 'anchored' && target) {
    const cx = target.left + target.width / 2 - placement.left;
    const cy = target.top + target.height / 2 - placement.top;
    const clampX = Math.max(18, Math.min(cardSize.width - 18, cx));
    const clampY = Math.max(18, Math.min(cardSize.height - 18, cy));
    if (placement.side === 'bottom') arrow = { top: -8, left: clampX - 7, rotate: 45 };
    if (placement.side === 'top') arrow = { top: cardSize.height - 7, left: clampX - 7, rotate: 225 };
    if (placement.side === 'right') arrow = { top: clampY - 7, left: -8, rotate: -45 };
    if (placement.side === 'left') arrow = { top: clampY - 7, left: cardSize.width - 7, rotate: 135 };
  }

  const PAD = 6;

  return (
    <div
      ref={rootRef}
      data-tutorial-coach="true"
      className="pointer-events-none fixed inset-0 z-[70]"
      style={{ visibility: visible ? 'visible' : 'hidden' }}
      aria-hidden={!visible}
    >
      {/* 対象を囲む光る枠（クリックは素通し） */}
      {visible && hasTarget && target && (
        <motion.div
          key={step.id}
          aria-hidden
          className="pointer-events-none fixed rounded-2xl"
          initial={{ opacity: 0 }}
          animate={{
            opacity: 1,
            boxShadow: [
              '0 0 0 3px #1F2430, 0 0 0 6px rgba(253,224,71,0.95), 0 0 0 0 rgba(253,224,71,0.0)',
              '0 0 0 3px #1F2430, 0 0 0 6px rgba(253,224,71,0.95), 0 0 18px 10px rgba(253,224,71,0.55)',
              '0 0 0 3px #1F2430, 0 0 0 6px rgba(253,224,71,0.95), 0 0 0 0 rgba(253,224,71,0.0)',
            ],
          }}
          transition={{ opacity: { duration: 0.2 }, boxShadow: { duration: 1.8, repeat: Infinity } }}
          style={{
            top: target.top - PAD,
            left: target.left - PAD,
            width: target.width + PAD * 2,
            height: target.height + PAD * 2,
          }}
        />
      )}

      {/* 説明カード（ここだけクリック可） */}
      <motion.div
        ref={cardRef}
        role="region"
        aria-label="チュートリアル"
        aria-live="polite"
        key={`card-${flow.id}`}
        initial={{ opacity: 0, y: 8, scale: 0.97 }}
        animate={visible ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: 8, scale: 0.97 }}
        transition={{ duration: 0.22, ease: 'easeOut' }}
        className="pointer-events-auto fixed rounded-2xl border-2 border-ink bg-board-surface text-ink shadow-pop"
        style={{
          top: placement.top,
          left: placement.left,
          width: cardWidth,
          maxHeight: Math.max(160, viewport.height - 24),
          transition: 'top 200ms ease, left 200ms ease',
        }}
      >
        {arrow && (
          <span
            aria-hidden
            className="absolute h-3.5 w-3.5 border-l-2 border-t-2 border-ink bg-sticky-yellow"
            style={{ top: arrow.top, left: arrow.left, transform: `rotate(${arrow.rotate}deg)` }}
          />
        )}
        <div className="relative flex items-center justify-between gap-2 rounded-t-[14px] border-b-2 border-ink bg-sticky-yellow px-3 py-1.5">
          <div className="flex min-w-0 items-center gap-1.5 text-xs font-black">
            <GraduationCap className="h-4 w-4 shrink-0" aria-hidden />
            <span className="truncate">チュートリアル｜{flow.stageLabel}</span>
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            <span className="rounded-full border border-ink bg-board-surface px-2 py-px font-mono text-[11px] font-black">
              {index + 1}/{total}
            </span>
            <button
              type="button"
              onClick={handleClose}
              aria-label="閉じる（Esc）"
              title="閉じる（Esc）"
              className="flex h-6 w-6 items-center justify-center rounded-lg border-2 border-ink bg-board-surface hover:bg-board-subtle"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
        <div className="space-y-1.5 overflow-y-auto px-3.5 pb-2 pt-2.5" style={{ maxHeight: Math.max(80, viewport.height - 130) }}>
          <h3 className="jp-wrap text-[15px] font-black leading-snug">{step.title}</h3>
          <p className="jp-wrap whitespace-pre-line text-[13px] font-bold leading-relaxed text-ink/85">{step.body}</p>
        </div>
        <div className="flex items-center justify-between gap-2 px-3 pb-2.5 pt-1">
          <button
            type="button"
            onClick={handleSkipAll}
            className="text-[11px] font-bold text-ink-muted underline underline-offset-2 hover:text-ink"
          >
            チュートリアルを終了
          </button>
          <div className="flex items-center gap-1.5">
            {!isLast && (
              <button
                type="button"
                onClick={handleClose}
                className="rounded-lg border-2 border-ink/50 bg-board-surface px-2.5 py-1 text-xs font-black text-ink-muted hover:text-ink"
              >
                スキップ
              </button>
            )}
            <button
              type="button"
              data-tutorial-next="true"
              onClick={handleNext}
              className="btn-pop inline-flex items-center gap-0.5 rounded-lg bg-sticky-mint px-3 py-1 text-xs font-black text-ink"
            >
              {isLast ? 'OK' : '次へ'}
              {!isLast && <ChevronRight className="h-3.5 w-3.5" aria-hidden />}
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
