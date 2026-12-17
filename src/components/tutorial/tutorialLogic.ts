/**
 * 初回プレイ用チュートリアルの純粋ロジック（React・DOM 非依存。単体テスト対象）
 * - どのフェーズでどのステージ説明を出すか
 * - 既読フラグの正規化・更新（旧セーブに無いときは未見扱い）
 * - コーチマークの配置計算（対象が見つからない／画面が小さいときは中央カードへフォールバック）
 */
import type { GamePhase, TutorialProgress } from '@/types';

/** チュートリアルを出す案件（CASE-01） */
export const TUTORIAL_SCENARIO_ID = 'case00_tutorial';

export type TutorialFlowId =
  | 'title'
  | 'briefing'
  | 'hearing'
  | 'nemawashi'
  | 'executive_boss'
  | 'executive_result';

export const TUTORIAL_FLOW_IDS: readonly TutorialFlowId[] = [
  'title',
  'briefing',
  'hearing',
  'nemawashi',
  'executive_boss',
  'executive_result',
];

export function createEmptyTutorialProgress(): TutorialProgress {
  return { seenFlowIds: [] };
}

/** 保存データの値を安全な形にそろえる（無い・壊れている → 未見） */
export function normalizeTutorialProgress(raw: unknown): TutorialProgress {
  if (!raw || typeof raw !== 'object') return createEmptyTutorialProgress();
  const v = raw as Record<string, unknown>;
  const seen = Array.isArray(v.seenFlowIds)
    ? v.seenFlowIds.filter((id): id is string => typeof id === 'string')
    : [];
  const out: TutorialProgress = { seenFlowIds: Array.from(new Set(seen)) };
  if (v.skippedAll === true) out.skippedAll = true;
  return out;
}

export function markTutorialFlowSeen(
  progress: TutorialProgress | undefined,
  flowId: TutorialFlowId
): TutorialProgress {
  const base = normalizeTutorialProgress(progress);
  if (base.seenFlowIds.includes(flowId)) return base;
  return { ...base, seenFlowIds: [...base.seenFlowIds, flowId] };
}

export function skipAllTutorialFlows(progress: TutorialProgress | undefined): TutorialProgress {
  const base = normalizeTutorialProgress(progress);
  return {
    seenFlowIds: Array.from(new Set([...base.seenFlowIds, ...TUTORIAL_FLOW_IDS])),
    skippedAll: true,
  };
}

/** フェーズ → そのフェーズで出すステージ説明のID（対象外は null） */
export function flowIdForPhase(
  phase: GamePhase,
  options: { hearingAdapterMode?: 'card' | 'ai_voice' } = {}
): TutorialFlowId | null {
  switch (phase) {
    case 'title':
      return 'title';
    case 'briefing':
      return 'briefing';
    case 'hearing':
      // AI×音声モードは画面構成が違うので操作説明は出さない
      return options.hearingAdapterMode === 'ai_voice' ? null : 'hearing';
    case 'nemawashi':
      return 'nemawashi';
    case 'executive_boss':
      return 'executive_boss';
    case 'executive_result':
      return 'executive_result';
    default:
      return null;
  }
}

export interface ShouldShowFlowInput {
  flowId: TutorialFlowId | null;
  /** 選択中の案件（title では null） */
  scenarioId: string | null;
  progress: TutorialProgress | undefined;
  /** 何か1件でも案件記録がある（＝初めてのプレイヤーではない） */
  hasAnyRecord: boolean;
  /** 「チュートリアルをもう一度見る」が押された */
  replayRequested: boolean;
}

/**
 * そのステージの説明を自動で出すか。
 * - 一度見た（スキップした）ステージは出さない
 * - 案件ボードでの CASE-01 誘導は、初めてのプレイヤー（記録なし）か再生要求時だけ
 * - 案件内の各ステージは CASE-01 のときだけ
 */
export function shouldShowTutorialFlow(input: ShouldShowFlowInput): boolean {
  const { flowId, scenarioId, hasAnyRecord, replayRequested } = input;
  if (!flowId) return false;
  const progress = normalizeTutorialProgress(input.progress);
  if (progress.seenFlowIds.includes(flowId)) return false;
  if (progress.skippedAll && !replayRequested) return false;
  if (flowId === 'title') return replayRequested || !hasAnyRecord;
  return scenarioId === TUTORIAL_SCENARIO_ID;
}

// ---------------------------------------------------------------------------
// 配置計算
// ---------------------------------------------------------------------------

export interface Rect {
  top: number;
  left: number;
  width: number;
  height: number;
}

export interface Size {
  width: number;
  height: number;
}

export type CoachSide = 'bottom' | 'top' | 'right' | 'left';

export type CoachPlacement =
  | { mode: 'anchored'; side: CoachSide; top: number; left: number }
  | { mode: 'center'; top: number; left: number }
  | { mode: 'corner'; top: number; left: number };

/** これより小さい画面では対象の横に出さず、常に中央カードにする */
export const MIN_ANCHOR_VIEWPORT: Size = { width: 760, height: 520 };
const GAP = 14;
const MARGIN = 12;
/** 上部の固定バー（TopBar 約48px）にかぶせない */
export const TOP_SAFE = 56;

const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

/** 対象が実際に画面内に見えているか（幅0・画面外は見えていない扱い） */
export function isRectVisible(rect: Rect | null, viewport: Size): rect is Rect {
  if (!rect) return false;
  if (rect.width < 4 || rect.height < 4) return false;
  if (rect.top + rect.height < 8 || rect.left + rect.width < 8) return false;
  if (rect.top > viewport.height - 8 || rect.left > viewport.width - 8) return false;
  return true;
}

function overlapArea(a: Rect, b: Rect): number {
  const w = Math.min(a.left + a.width, b.left + b.width) - Math.max(a.left, b.left);
  const h = Math.min(a.top + a.height, b.top + b.height) - Math.max(a.top, b.top);
  return w > 0 && h > 0 ? w * h : 0;
}

export function centerPlacement(card: Size, viewport: Size): CoachPlacement {
  return {
    mode: 'center',
    top: Math.max(MARGIN, Math.round((viewport.height - card.height) / 2)),
    left: Math.max(MARGIN, Math.round((viewport.width - card.width) / 2)),
  };
}

/**
 * コーチカードの位置を決める。
 * 1. 画面が小さい／対象が見えない → 中央
 * 2. 対象の上下左右で、カードが丸ごと収まる側（preferred を優先）
 * 3. どこにも収まらない（対象が大きい）→ 対象との重なりが最小の画面の角
 * いずれも画面内に収まるよう clamp する。
 */
export function computeCoachPlacement(
  target: Rect | null,
  card: Size,
  viewport: Size,
  preferred?: CoachSide,
  /** カードで隠したくない領域（決裁者のセリフなど）。重ならない置き場所があればそちらを選ぶ */
  avoid: Rect[] = []
): CoachPlacement {
  if (
    viewport.width < MIN_ANCHOR_VIEWPORT.width ||
    viewport.height < MIN_ANCHOR_VIEWPORT.height ||
    !isRectVisible(target, viewport)
  ) {
    return centerPlacement(card, viewport);
  }
  const t = target;
  // 画面外（スクロールで見えていない）の領域は避ける意味がない。残すと「その下」に置こうとして画面外に出る
  avoid = avoid.filter((r) => isRectVisible(r, viewport));
  const maxLeft = Math.max(MARGIN, viewport.width - card.width - MARGIN);
  const maxTop = Math.max(TOP_SAFE, viewport.height - card.height - MARGIN);
  const centerX = clamp(Math.round(t.left + t.width / 2 - card.width / 2), MARGIN, maxLeft);
  const centerY = clamp(Math.round(t.top + t.height / 2 - card.height / 2), TOP_SAFE, maxTop);

  const space: Record<CoachSide, number> = {
    bottom: viewport.height - (t.top + t.height) - GAP - MARGIN,
    top: t.top - GAP - TOP_SAFE,
    right: viewport.width - (t.left + t.width) - GAP - MARGIN,
    left: t.left - GAP - MARGIN,
  };
  const fits: Record<CoachSide, boolean> = {
    bottom: space.bottom >= card.height,
    top: space.top >= card.height,
    right: space.right >= card.width,
    left: space.left >= card.width,
  };
  const order: CoachSide[] = ['bottom', 'top', 'right', 'left'];
  const candidates = preferred ? [preferred, ...order.filter((s) => s !== preferred)] : order;
  const at = (side: CoachSide): { top: number; left: number } => {
    switch (side) {
      case 'bottom':
        return { top: Math.round(t.top + t.height + GAP), left: centerX };
      case 'top':
        return { top: Math.round(t.top - GAP - card.height), left: centerX };
      case 'right':
        return { top: centerY, left: Math.round(t.left + t.width + GAP) };
      case 'left':
        return { top: centerY, left: Math.round(t.left - GAP - card.width) };
    }
  };
  const hidesAvoid = (pos: { top: number; left: number }) =>
    avoid.some((r) => overlapArea({ ...pos, width: card.width, height: card.height }, r) > 0);
  const fitting = candidates.filter((s) => fits[s]);
  const side = fitting.find((s) => !hidesAvoid(at(s))) ?? (avoid.length === 0 ? fitting[0] : undefined);
  if (side) return { mode: 'anchored', side, ...at(side) };

  // 収まる側が隠したくない領域にかかる: その領域のすぐ下（空いていれば）に置く
  for (const r of avoid) {
    const pos = {
      top: Math.round(r.top + r.height + GAP),
      left: clamp(Math.round(r.left + r.width - card.width), MARGIN, maxLeft),
    };
    const box = { ...pos, width: card.width, height: card.height };
    if (
      pos.top >= TOP_SAFE &&
      pos.top + card.height <= viewport.height - MARGIN &&
      overlapArea(box, t) === 0 &&
      !hidesAvoid(pos)
    ) {
      return { mode: 'corner', ...pos };
    }
  }

  // 対象が大きくてどの側にも収まらない／収まる側が隠したくない領域にかかる:
  // 四隅のうち、隠したくない領域と対象に最も重ならない位置
  const corners = [
    { top: maxTop, left: maxLeft },
    { top: maxTop, left: MARGIN },
    { top: TOP_SAFE, left: maxLeft },
    { top: TOP_SAFE, left: MARGIN },
  ];
  let best = corners[0]!;
  let bestOverlap = Number.POSITIVE_INFINITY;
  for (const c of corners) {
    const box = { ...c, width: card.width, height: card.height };
    // 隠したくない領域にかかるのは、対象にかかるより重く見る
    const o = overlapArea(box, t) + avoid.reduce((sum, r) => sum + overlapArea(box, r) * 4, 0);
    if (o < bestOverlap) {
      best = c;
      bestOverlap = o;
    }
  }
  if (avoid.length > 0 && fitting.length > 0) {
    // 角でも隠してしまうなら、対象の横（重なりの少ない側）に戻す
    const sideBest = fitting
      .map((s) => ({ s, o: avoid.reduce((sum, r) => sum + overlapArea({ ...at(s), width: card.width, height: card.height }, r), 0) * 4 }))
      .sort((x, y) => x.o - y.o)[0]!;
    if (sideBest.o < bestOverlap) return { mode: 'anchored', side: sideBest.s, ...at(sideBest.s) };
  }
  return { mode: 'corner', top: best.top, left: best.left };
}
