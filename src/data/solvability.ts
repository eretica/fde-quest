import type {
  AmbiguousTarget,
  CaseScenario,
  ClientStatement,
  PanelRevealState,
  SkillCard,
  TargetCardReaction,
} from '@/types';

/**
 * 攻略不能パターンの静的検知（実エンジンを回さない決定論チェック）。
 *
 * - 全ターゲットが「手持ちカード（初期手札＋💡ひらめき派生）」で解決できること
 * - ハイリスク安全条件（highRiskSafeCondition）の前提パネルが、そのハイリスクカード自身に頼らず到達できること
 * - ハイリスクカードの根拠不足時の反応（unsafeReactions）が定義されていること
 * - パネル共有の追加証言ターゲットが、親ターゲット解決後でも単独で解決できること
 *
 * 信頼度・APは考慮しない（到達可能性のみ）。エンジンの反応選択ロジック
 * （cardHearingEngine.resolveTurn）と同じ優先順位で「進展する反応」を判定する。
 */

const ORDER: Record<PanelRevealState, number> = { locked: 0, hinted: 1, unlocked: 2 };

interface AnalysisState {
  panels: Map<string, PanelRevealState>;
  visible: Set<string>;
  facts: Set<string>;
  resolved: Set<string>;
}

export interface SolvabilityOptions {
  /** このターゲットでは evidence 必須カード（ハイリスク）を使わないものとして探索する */
  excludeHighRiskOnTargetId?: string;
}

/** パネル解放等の進展を起こす反応か（地雷パネル発掘は landmine_hit＋非負の信頼変化で表現される） */
const isProgressTag = (r: TargetCardReaction): boolean =>
  r.feedbackTag !== 'miss' && (r.feedbackTag !== 'landmine_hit' || r.trustDelta >= 0);

/** ターゲットを✅にできる反応か（cardHearingEngine の resolvedTargetIds 記録条件＝進展する反応と同一） */
const resolvesTarget = (r: TargetCardReaction): boolean => isProgressTag(r);

const panelAt = (s: AnalysisState, id: string): PanelRevealState => s.panels.get(id) ?? 'locked';

function needsEvidence(card: SkillCard): boolean {
  return Boolean(card.condition?.requiresEvidenceForSafeUse);
}

function isSummarize(card: SkillCard, summarizeIds: readonly string[]): boolean {
  return (
    summarizeIds.includes(card.id) ||
    (card.category === 'rapport_struct' && Boolean(card.canUseWithoutTarget))
  );
}

/** minTrust はプレイ次第で満たせる前提として無視し、パネル条件のみ判定する */
function highRiskMet(target: AmbiguousTarget, s: AnalysisState): boolean {
  const cond = target.highRiskSafeCondition;
  if (!cond) return ORDER[panelAt(s, target.panelId)] >= ORDER.hinted;
  return (
    (cond.requiredUnlockedPanelIds ?? []).every((id) => panelAt(s, id) === 'unlocked') &&
    (cond.requiredHintedPanelIds ?? []).every((id) => ORDER[panelAt(s, id)] >= ORDER.hinted)
  );
}

/** エンジンと同じ優先順位で、このカードを当てたとき進展しうる反応を返す（なければ undefined） */
function pickReaction(
  card: SkillCard,
  statement: ClientStatement,
  target: AmbiguousTarget,
  s: AnalysisState,
  summarizeIds: readonly string[]
): TargetCardReaction | undefined {
  const state = panelAt(s, target.panelId);
  let reaction: TargetCardReaction | undefined;

  if (isSummarize(card, summarizeIds)) {
    if (state === 'hinted') {
      const chain = target.chainReactions?.[card.id];
      reaction =
        chain && (chain.requiresFactIds ?? []).every((f) => s.facts.has(f))
          ? chain
          : target.reactions[card.id];
    } else if (state === 'locked') {
      reaction = target.effectiveCardIds.includes(card.id) ? target.reactions[card.id] : undefined;
    } else if (!statement.initiallyVisible) {
      reaction = target.reactions[card.id];
    }
  } else if (needsEvidence(card) && !highRiskMet(target, s)) {
    return undefined;
  } else {
    const chain = target.chainReactions?.[card.id];
    if (
      state === 'hinted' &&
      chain &&
      (chain.requiresFactIds ?? []).every((f) => s.facts.has(f))
    ) {
      reaction = chain;
    } else if (target.reactions[card.id]) {
      reaction = target.reactions[card.id];
    } else if (target.effectiveCardIds.includes(card.id)) {
      reaction = { dialogue: '', expression: 'neutral', trustDelta: 5, revealTo: 'unlocked', feedbackTag: 'critical' };
    } else if (target.partialCardIds?.includes(card.id)) {
      reaction = { dialogue: '', expression: 'neutral', trustDelta: 0, revealTo: 'hinted', feedbackTag: 'partial' };
    }
  }
  return reaction && isProgressTag(reaction) ? reaction : undefined;
}

/** カードを1回当てた後のパネル状態（reaction 適用後）を返す */
function stateAfter(s: AnalysisState, target: AmbiguousTarget, r: TargetCardReaction) {
  const next = new Map(s.panels);
  const bump = (id: string, to: PanelRevealState | undefined) => {
    if (to && ORDER[to] > ORDER[next.get(id) ?? 'locked']) next.set(id, to);
  };
  bump(target.panelId, r.revealTo);
  for (const u of r.additionalPanelUpdates ?? []) bump(u.panelId, u.revealTo);
  return next;
}

function isInspired(card: SkillCard, s: AnalysisState): boolean {
  const cond = card.inspireWhen;
  if (!cond) return true;
  if (cond.minTrust !== undefined) return true;
  if ((cond.anyPanelIds ?? []).some((id) => ORDER[panelAt(s, id)] >= ORDER.hinted)) return true;
  if ((cond.anyStatementIds ?? []).some((id) => s.visible.has(id))) return true;
  return false;
}

function sharesPanel(scenario: CaseScenario, statement: ClientStatement, target: AmbiguousTarget) {
  return (
    !statement.initiallyVisible &&
    scenario.statements.some(
      (o) => o.id !== statement.id && o.targets.some((t) => t.panelId === target.panelId)
    )
  );
}

/** 到達可能な最大状態（固定点）を求める */
export function computeReachableState(
  scenario: CaseScenario,
  cards: SkillCard[],
  summarizeIds: readonly string[],
  options: SolvabilityOptions = {}
): AnalysisState {
  const s: AnalysisState = {
    panels: new Map(),
    visible: new Set(scenario.statements.filter((x) => x.initiallyVisible).map((x) => x.id)),
    facts: new Set(),
    resolved: new Set(),
  };
  for (let guard = 0; guard < 200; guard++) {
    let changed = false;
    for (const statement of scenario.statements) {
      if (!s.visible.has(statement.id)) continue;
      for (const target of statement.targets) {
        for (const card of cards) {
          if (!isInspired(card, s)) continue;
          if (
            options.excludeHighRiskOnTargetId === target.id &&
            needsEvidence(card)
          ) {
            continue;
          }
          const r = pickReaction(card, statement, target, s, summarizeIds);
          if (!r) continue;
          const next = stateAfter(s, target, r);
          for (const [id, v] of next) {
            if (s.panels.get(id) !== v) {
              s.panels.set(id, v);
              changed = true;
            }
          }
          for (const sid of r.unlockStatementIds ?? []) {
            if (!s.visible.has(sid)) {
              s.visible.add(sid);
              changed = true;
            }
          }
          for (const f of r.providesFactIds ?? []) {
            if (!s.facts.has(f)) {
              s.facts.add(f);
              changed = true;
            }
          }
          if (
            target.effectiveCardIds.includes(card.id) &&
            resolvesTarget(r) &&
            next.get(target.panelId) === 'unlocked' &&
            !s.resolved.has(target.id)
          ) {
            s.resolved.add(target.id);
            changed = true;
          }
        }
      }
    }
    if (!changed) break;
  }
  return s;
}

/** 案件1件分の攻略不能パターンを検知し、エラー文字列を返す */
export function checkScenarioSolvability(
  scenario: CaseScenario,
  cards: SkillCard[],
  summarizeIds: readonly string[]
): string[] {
  const errors: string[] = [];
  const prefix = `[scenario:${scenario.id}]`;
  const full = computeReachableState(scenario, cards, summarizeIds);

  // 1. ターゲット単位の攻略可能性（isTargetResolved が true になれる経路が最低1つ）
  for (const statement of scenario.statements) {
    if (!full.visible.has(statement.id)) {
      errors.push(`${prefix}[statement:${statement.id}] どの反応の unlockStatementIds からも出現せず、到達不能です`);
      continue;
    }
    for (const target of statement.targets) {
      const tCtx = `${prefix}[target:${target.id}]`;
      if (panelAt(full, target.panelId) !== 'unlocked') {
        errors.push(
          `${tCtx} 攻略不能: パネル '${target.panelId}' を手持ちカード（初期手札＋ひらめき派生）で確定（unlocked）できません`
        );
        continue;
      }
      if (sharesPanel(scenario, statement, target) && !full.resolved.has(target.id)) {
        errors.push(
          `${tCtx} 攻略不能: パネル共有の追加証言ですが、effectiveCardIds のカードで miss/landmine 以外の反応を返せず✅にできません`
        );
      }
    }
  }

  // 2. ハイリスク安全条件の到達可能性＆unsafeReactions
  const highRiskCards = cards.filter(needsEvidence);
  for (const statement of scenario.statements) {
    for (const target of statement.targets) {
      const cond = target.highRiskSafeCondition;
      if (!cond) continue;
      const tCtx = `${prefix}[target:${target.id}]`;
      const without = computeReachableState(scenario, cards, summarizeIds, {
        excludeHighRiskOnTargetId: target.id,
      });
      for (const pid of cond.requiredUnlockedPanelIds ?? []) {
        if (panelAt(without, pid) !== 'unlocked') {
          errors.push(
            `${tCtx} highRiskSafeCondition の前提パネル '${pid}'（unlocked 必須）が、このターゲットのハイリスクカードに頼らず到達できません（循環依存・前提詰まり）`
          );
        }
      }
      for (const pid of cond.requiredHintedPanelIds ?? []) {
        if (ORDER[panelAt(without, pid)] < ORDER.hinted) {
          errors.push(
            `${tCtx} highRiskSafeCondition の前提パネル '${pid}'（hinted 以上必須）が、このターゲットのハイリスクカードに頼らず到達できません（循環依存・前提詰まり）`
          );
        }
      }
      // 成功/部分成功の定義があるハイリスクカードは、根拠不足時の反応も定義が必要
      for (const card of highRiskCards) {
        const aimed =
          target.effectiveCardIds.includes(card.id) ||
          (target.partialCardIds ?? []).includes(card.id);
        if (aimed && !target.unsafeReactions?.[card.id]) {
          errors.push(
            `${tCtx} ハイリスクカード '${card.id}' は highRiskSafeCondition 未達時に使えますが unsafeReactions['${card.id}'] が未定義です`
          );
        }
      }
    }
  }

  // 3. パネル共有の追加証言: 親解決後（パネル unlocked）でも単独で解決できる反応があること
  for (const statement of scenario.statements) {
    for (const target of statement.targets) {
      if (!sharesPanel(scenario, statement, target)) continue;
      const tCtx = `${prefix}[target:${target.id}]`;
      const forced: AnalysisState = {
        ...full,
        panels: new Map(full.panels).set(target.panelId, 'unlocked'),
      };
      const route = cards.some(
        (card) =>
          isInspired(card, forced) &&
          target.effectiveCardIds.includes(card.id) &&
          (() => {
            const r = pickReaction(card, statement, target, forced, summarizeIds);
            return r !== undefined && resolvesTarget(r);
          })()
      );
      if (!route) {
        errors.push(
          `${tCtx} パネル共有の追加証言ですが、親ターゲット解決後に独立して解決できる有効な反応（effectiveCardIds × reactions）がありません`
        );
      }
    }
  }

  // 4. 会話ツリー／2段階深掘りのチェイン前提事実: requiresFactIds は、到達可能な反応のどこかで providesFactIds されること
  //    （誰も出さない事実を要求すると、チェインが永久に発火せず親パネルを確定できない）
  for (const statement of scenario.statements) {
    if (!full.visible.has(statement.id)) continue;
    for (const target of statement.targets) {
      for (const [cardId, chain] of Object.entries(target.chainReactions ?? {})) {
        for (const factId of chain.requiresFactIds ?? []) {
          if (!full.facts.has(factId)) {
            errors.push(
              `[scenario:${scenario.id}][target:${target.id}] チェイン '${cardId}' の前提事実 '${factId}' を providesFactIds する到達可能な反応がありません（チェインが発火せず詰まります）`
            );
          }
        }
      }
    }
  }

  return errors;
}
