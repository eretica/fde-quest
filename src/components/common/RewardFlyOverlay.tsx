import React, { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Lightbulb, Sparkles } from 'lucide-react';
import type { PanelRevealState } from '@/types';
import type { TrustOrbPlan } from './TrustDotMeter';

/** 応答モーダルが消えきるまでの待ち（約180〜220ms） */
export const REWARD_MODAL_EXIT_MS = 200;
/** フェーズA：ふわふわ浮かぶ時間 */
const FLOAT_MS = 420;
/** フェーズB：1個あたりの飛翔時間／連続着弾の間隔 */
const FLIGHT_MS = 520;
const STAGGER_MS = 105;
/** 最後の着弾から完了通知までの余韻 */
const SETTLE_MS = 220;

export interface RewardPanelChip {
  panelId: string;
  code: string;
  previousState: PanelRevealState;
  nextState: PanelRevealState;
}

export interface RewardFlyPlan {
  /** 演出ごとに一意（再マウント判定用） */
  key: string;
  trustDelta: number;
  orbs: TrustOrbPlan[];
  panels: RewardPanelChip[];
  /** 💡このターンでひらめいたカード。手札トレイへ飛翔する */
  inspiredCards?: Array<{ cardId: string; cardName: string }>;
  /** 手札トレイの矩形（取れなければ画面下部へフォールバック） */
  handTrayRect?: DOMRect | null;
}

export interface RewardFlyOverlayProps {
  plan: RewardFlyPlan;
  /** 四角い信頼粒が1個着弾するたびに呼ばれる（k = 何粒目か） */
  onTrustImpact: (orb: TrustOrbPlan, k: number) => void;
  /** パネル付箋チップが着弾したときに呼ばれる */
  onPanelImpact: (chip: RewardPanelChip) => void;
  /** 💡ひらめきカードが手札トレイへ着弾したときに呼ばれる（SEは本オーバーレイ側で鳴らさず親が担当） */
  onInspiredLand?: (cardIds: string[]) => void;
  /** すべて着弾し終えた */
  onDone: () => void;
}

interface Point {
  x: number;
  y: number;
}

type Phase = 'wait' | 'float' | 'fly';

function rectCenter(r: DOMRect): Point {
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
}

function isUsable(r: DOMRect | null | undefined): r is DOMRect {
  return Boolean(r) && (r as DOMRect).width > 0 && (r as DOMRect).height > 0;
}

function queryRect(selector: string): DOMRect | null {
  const el = document.querySelector<HTMLElement>(selector);
  if (!el) return null;
  const r = el.getBoundingClientRect();
  return isUsable(r) ? r : null;
}

/** 着弾座標。取れなければ（モバイルで別タブに隠れている等）タブ位置→画面上部の順でフォールバックする */
function resolveTrustTarget(cell: number): Point {
  const cellRect = queryRect(`[data-trust-cell="${cell}"]`);
  if (cellRect) return rectCenter(cellRect);
  const meter = queryRect('[data-trust-meter-target="true"]');
  if (meter) return rectCenter(meter);
  const tab = queryRect('[data-chat-tab="true"]');
  if (tab) return rectCenter(tab);
  return { x: window.innerWidth / 2, y: 24 };
}

function resolvePanelTarget(panelId: string): Point {
  const board = queryRect('[data-whiteboard-target="true"]');
  const panel = queryRect(`[data-panel-id="${CSS.escape(panelId)}"]`);
  if (panel) {
    // スクロール外のパネルはホワイトボード枠の縁へ
    if (board && (panel.bottom < board.top || panel.top > board.bottom)) {
      const c = rectCenter(board);
      return { x: c.x, y: panel.top > board.bottom ? board.bottom - 24 : board.top + 24 };
    }
    return rectCenter(panel);
  }
  if (board) return rectCenter(board);
  const tab = queryRect('[data-board-tab="true"]');
  if (tab) return rectCenter(tab);
  return { x: window.innerWidth / 2, y: 24 };
}

/** 💡ひらめきカードの着弾座標：手札トレイ中央（複数枚は横に少しずらす）。取れなければ画面下部 */
function resolveInspiredTarget(trayRect: DOMRect | null | undefined, i: number, n: number): Point {
  const rect = isUsable(trayRect) ? trayRect : queryRect('[data-hand-tray="true"]');
  const base = rect
    ? rectCenter(rect)
    : { x: window.innerWidth / 2, y: window.innerHeight - 60 };
  return { x: base.x + (i - (n - 1) / 2) * 56, y: base.y };
}

/**
 * 応答モーダルを閉じた後の「戦利品ふわふわ → メイン画面へ飛翔＆着弾」演出。
 * 画面中央で浮かび上がり（A）、信頼ゲージの四角マス／ホワイトボードのパネルへ弧を描いて飛ぶ（B）。
 * 着弾の反映（表示信頼度・パネル状態の更新）は親が onTrustImpact / onPanelImpact で行う。
 */
export const RewardFlyOverlay: React.FC<RewardFlyOverlayProps> = ({
  plan,
  onTrustImpact,
  onPanelImpact,
  onInspiredLand,
  onDone,
}) => {
  const [phase, setPhase] = useState<Phase>('wait');
  const [targets, setTargets] = useState<{ orbs: Point[]; panels: Point[]; inspired: Point[] }>({
    orbs: [],
    panels: [],
    inspired: [],
  });
  const [landedInspired, setLandedInspired] = useState<number[]>([]);
  const [landedOrbs, setLandedOrbs] = useState<number[]>([]);
  const [landedPanels, setLandedPanels] = useState<number[]>([]);
  const cbRef = useRef({ onTrustImpact, onPanelImpact, onInspiredLand, onDone });
  cbRef.current = { onTrustImpact, onPanelImpact, onInspiredLand, onDone };
  // prefers-reduced-motion：飛翔を省き、モーダルが消えた時点で一括反映する
  const reduceMotion = useReducedMotion() ?? false;

  useEffect(() => {
    const timers: number[] = [];
    const later = (ms: number, fn: () => void) => {
      timers.push(window.setTimeout(fn, ms));
    };
    setPhase('wait');
    setLandedOrbs([]);
    setLandedPanels([]);
    setLandedInspired([]);
    const inspiredList = plan.inspiredCards ?? [];

    if (reduceMotion) {
      later(REWARD_MODAL_EXIT_MS, () => {
        const lastOrb = plan.orbs[plan.orbs.length - 1];
        if (lastOrb) cbRef.current.onTrustImpact(lastOrb, plan.orbs.length - 1);
        plan.panels.forEach((chip) => cbRef.current.onPanelImpact(chip));
        if (inspiredList.length > 0) {
          cbRef.current.onInspiredLand?.(inspiredList.map((c) => c.cardId));
        }
      });
      later(REWARD_MODAL_EXIT_MS + SETTLE_MS, () => cbRef.current.onDone());
      return () => timers.forEach((t) => window.clearTimeout(t));
    }

    later(REWARD_MODAL_EXIT_MS, () => setPhase('float'));
    later(REWARD_MODAL_EXIT_MS + FLOAT_MS, () => {
      try {
        setTargets({
          orbs: plan.orbs.map((o) => resolveTrustTarget(o.cell)),
          panels: plan.panels.map((p) => resolvePanelTarget(p.panelId)),
          inspired: inspiredList.map((_, i) => resolveInspiredTarget(plan.handTrayRect, i, inspiredList.length)),
        });
      } catch {
        setTargets({
          orbs: plan.orbs.map(() => ({ x: window.innerWidth / 2, y: 24 })),
          panels: plan.panels.map(() => ({ x: window.innerWidth / 2, y: 24 })),
          inspired: inspiredList.map(() => ({ x: window.innerWidth / 2, y: window.innerHeight - 60 })),
        });
      }
      setPhase('fly');
    });

    const flyStart = REWARD_MODAL_EXIT_MS + FLOAT_MS;
    let last = flyStart;
    plan.orbs.forEach((orb, k) => {
      const at = flyStart + k * STAGGER_MS + FLIGHT_MS;
      last = Math.max(last, at);
      later(at, () => {
        setLandedOrbs((l) => [...l, k]);
        cbRef.current.onTrustImpact(orb, k);
      });
    });
    plan.panels.forEach((chip, j) => {
      const at = flyStart + j * STAGGER_MS + FLIGHT_MS;
      last = Math.max(last, at);
      later(at, () => {
        setLandedPanels((l) => [...l, j]);
        cbRef.current.onPanelImpact(chip);
      });
    });
    if (inspiredList.length > 0) {
      const at = flyStart + FLIGHT_MS + (inspiredList.length - 1) * STAGGER_MS;
      last = Math.max(last, at);
      inspiredList.forEach((_, i) => {
        later(flyStart + i * STAGGER_MS + FLIGHT_MS, () => setLandedInspired((l) => [...l, i]));
      });
      // 着弾SE・手札のキラキラ枠は全カード着弾後にまとめて1回通知
      later(at, () => cbRef.current.onInspiredLand?.(inspiredList.map((c) => c.cardId)));
    }
    later(last + SETTLE_MS, () => cbRef.current.onDone());

    return () => timers.forEach((t) => window.clearTimeout(t));
    // plan.key が同じ間は再実行しない
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [plan.key]);

  if (phase === 'wait' || reduceMotion) return null;

  const cx = window.innerWidth / 2;
  const cy = window.innerHeight / 2;
  const hasOrbs = plan.orbs.length > 0;
  const hasPanels = plan.panels.length > 0;
  const inspired = plan.inspiredCards ?? [];
  const hasInspired = inspired.length > 0;
  const rows = Number(hasOrbs) + Number(hasPanels) + Number(hasInspired);
  const orbY = hasPanels || hasInspired ? cy - (rows >= 3 ? 76 : 44) : cy;
  const panelY = hasOrbs ? cy + (rows >= 3 ? 0 : 36) : hasInspired ? cy - 44 : cy;
  const inspiredY = rows >= 3 ? cy + 76 : rows === 2 ? cy + 36 : cy;
  const gain = plan.trustDelta > 0;
  const flying = phase === 'fly';

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-[60] overflow-hidden"
    >
      {/* 信頼度の変動ラベル */}
      {hasOrbs && (
        <motion.div
          key="trust-label"
          initial={{ x: cx, y: orbY - 38, opacity: 0, scale: 0.6 }}
          animate={
            flying
              ? { x: cx, y: orbY - 60, opacity: 0, scale: 1.1 }
              : { x: cx, y: [orbY - 30, orbY - 42, orbY - 38], opacity: 1, scale: 1 }
          }
          transition={{ duration: flying ? 0.3 : FLOAT_MS / 1000 }}
          className={`absolute left-0 top-0 -ml-8 -mt-3 w-16 rounded-full border-2 border-ink px-2 py-0.5 text-center font-mono text-sm font-black shadow-pop-sm ${
            gain ? 'bg-sticky-mint text-ink' : 'bg-accent-danger text-white'
          }`}
        >
          {gain ? `+${plan.trustDelta}` : plan.trustDelta}
        </motion.div>
      )}

      {/* 四角い信頼粒オーブ */}
      {plan.orbs.map((orb, k) => {
        if (landedOrbs.includes(k)) return null;
        const sx = cx + (k - (plan.orbs.length - 1) / 2) * 20;
        const sy = orbY;
        const t = targets.orbs[k] ?? { x: sx, y: sy };
        const apex = Math.min(sy, t.y) - 70 - (k % 3) * 14;
        const midX = (sx + t.x) / 2 + (k % 2 === 0 ? -50 : 50);
        const color = orb.gain ? 'bg-yellow-300' : 'bg-red-500';
        const glow = orb.gain
          ? '0 0 10px 4px rgba(250,204,21,0.9)'
          : '0 0 10px 3px rgba(239,68,68,0.9)';
        return (
          <motion.span
            key={`orb-${k}`}
            initial={{ x: sx, y: sy + 24, opacity: 0, scale: 0.4 }}
            animate={
              flying
                ? {
                    x: [sx, midX, t.x],
                    y: [sy, apex, t.y],
                    opacity: [1, 1, 1],
                    scale: [1, 1.15, 0.7],
                    rotate: [0, 120, 240],
                  }
                : {
                    x: sx,
                    y: [sy + 10, sy - 8, sy],
                    opacity: 1,
                    scale: 1,
                    rotate: 0,
                  }
            }
            transition={
              flying
                ? {
                    delay: k * (STAGGER_MS / 1000),
                    duration: FLIGHT_MS / 1000,
                    x: { duration: FLIGHT_MS / 1000, ease: 'linear', delay: k * (STAGGER_MS / 1000) },
                    y: {
                      duration: FLIGHT_MS / 1000,
                      ease: ['easeOut', 'easeIn'],
                      delay: k * (STAGGER_MS / 1000),
                    },
                  }
                : { duration: FLOAT_MS / 1000, delay: k * 0.02, ease: 'easeOut' }
            }
            className={`absolute left-0 top-0 -ml-2 -mt-2 h-4 w-4 rounded-[2px] border border-ink ${color}`}
            style={{ boxShadow: glow }}
          />
        );
      })}

      {/* 光るミニ付箋チップ（パネル） */}
      {plan.panels.map((chip, j) => {
        if (landedPanels.includes(j)) return null;
        const sx = cx + (j - (plan.panels.length - 1) / 2) * 96;
        const sy = panelY;
        const t = targets.panels[j] ?? { x: sx, y: sy };
        const apex = Math.min(sy, t.y) - 80 - (j % 3) * 14;
        const midX = (sx + t.x) / 2 + (j % 2 === 0 ? 60 : -60);
        const hinted = chip.nextState === 'hinted';
        return (
          <motion.span
            key={`chip-${chip.panelId}`}
            initial={{ x: sx, y: sy + 24, opacity: 0, scale: 0.4 }}
            animate={
              flying
                ? {
                    x: [sx, midX, t.x],
                    y: [sy, apex, t.y],
                    opacity: [1, 1, 1],
                    scale: [1, 1.1, 0.75],
                    rotate: [-3, 6, 0],
                  }
                : {
                    x: sx,
                    y: [sy + 10, sy - 8, sy],
                    opacity: 1,
                    scale: 1,
                    rotate: -3,
                  }
            }
            transition={
              flying
                ? {
                    x: { duration: FLIGHT_MS / 1000, ease: 'linear', delay: j * (STAGGER_MS / 1000) },
                    y: {
                      duration: FLIGHT_MS / 1000,
                      ease: ['easeOut', 'easeIn'],
                      delay: j * (STAGGER_MS / 1000),
                    },
                    default: { duration: FLIGHT_MS / 1000, delay: j * (STAGGER_MS / 1000) },
                  }
                : { duration: FLOAT_MS / 1000, delay: j * 0.03, ease: 'easeOut' }
            }
            className={`absolute left-0 top-0 -ml-10 -mt-3.5 inline-flex w-20 items-center justify-center gap-1 rounded-md border-2 border-ink px-1.5 py-1 font-mono text-xs font-black text-ink ${
              hinted ? 'bg-sticky-sky' : 'bg-sticky-yellow'
            }`}
            style={{
              boxShadow: hinted
                ? '0 0 12px 3px rgba(56,189,248,0.8)'
                : '0 0 12px 3px rgba(250,204,21,0.9)',
            }}
          >
            {hinted ? (
              <Lightbulb className="h-3 w-3 shrink-0" strokeWidth={2.6} />
            ) : (
              <Sparkles className="h-3 w-3 shrink-0" strokeWidth={2.6} />
            )}
            {chip.code}
          </motion.span>
        );
      })}

      {/* 💡ひらめきカード光球（手札トレイへ飛翔） */}
      {inspired.map((c, i) => {
        if (landedInspired.includes(i)) return null;
        const sx = cx + (i - (inspired.length - 1) / 2) * 150;
        const sy = inspiredY;
        const t = targets.inspired[i] ?? { x: sx, y: sy };
        const apex = Math.min(sy, t.y) - 90 - (i % 3) * 14;
        const midX = (sx + t.x) / 2 + (i % 2 === 0 ? -70 : 70);
        const d = i * (STAGGER_MS / 1000);
        return (
          <motion.span
            key={`inspired-${c.cardId}`}
            initial={{ x: sx, y: sy + 24, opacity: 0, scale: 0.4 }}
            animate={
              flying
                ? {
                    x: [sx, midX, t.x],
                    y: [sy, apex, t.y],
                    opacity: [1, 1, 1],
                    scale: [1, 1.15, 0.7],
                    rotate: [0, -8, 0],
                  }
                : { x: sx, y: [sy + 10, sy - 8, sy], opacity: 1, scale: 1, rotate: 0 }
            }
            transition={
              flying
                ? {
                    x: { duration: FLIGHT_MS / 1000, ease: 'linear', delay: d },
                    y: { duration: FLIGHT_MS / 1000, ease: ['easeOut', 'easeIn'], delay: d },
                    default: { duration: FLIGHT_MS / 1000, delay: d },
                  }
                : { duration: FLOAT_MS / 1000, delay: i * 0.03, ease: 'easeOut' }
            }
            className="absolute left-0 top-0 h-0 w-0"
          >
            <span
              className="absolute left-0 top-0 inline-flex -translate-x-1/2 -translate-y-1/2 items-center justify-center gap-1 whitespace-nowrap rounded-full border-2 border-ink bg-gradient-to-r from-amber-200 to-yellow-300 px-3 py-1 text-xs font-black text-ink"
              style={{ boxShadow: '0 0 14px 4px rgba(251,191,36,0.9)' }}
            >
              <Lightbulb className="h-3.5 w-3.5 shrink-0" strokeWidth={2.6} />
              {c.cardName}
              <Sparkles className="h-3 w-3 shrink-0" strokeWidth={2.6} />
            </span>
          </motion.span>
        );
      })}
    </div>
  );
};
