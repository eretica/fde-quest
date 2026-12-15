import { capLandmineAvoidance } from './landmineAxis';
import type {
  BurnoutIf,
  CaseScenario,
  EvaluationResult,
  FourAxisScore,
  HearingSessionState,
  LevelRule,
  ObjectionTurnResult,
  PlayerProgress,
  ProposalEvaluation,
  ResultRank,
  SkillCard,
} from '@/types';

export interface LevelInfo {
  level: number;
  currentRule: LevelRule;
  nextRule: LevelRule | null;
  expInLevel: number;
  expForNextLevel: number;
}

const RANK_EXP_MULTIPLIER: Record<ResultRank, number> = {
  S: 1.4,
  A: 1.15,
  B: 1.0,
  C: 0.75,
  F: 0.55,
};

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function getLevelInfo(
  exp: number,
  levelRules: LevelRule[]
): LevelInfo {
  const sorted = [...levelRules].sort((a, b) => a.requiredExp - b.requiredExp);
  const safeExp = Math.max(0, exp);

  if (sorted.length === 0) {
    const fallback: LevelRule = {
      level: 1,
      requiredExp: 0,
      title: '見習いFDE',
      deckCapacity: 6,
    };
    return {
      level: 1,
      currentRule: fallback,
      nextRule: null,
      expInLevel: safeExp,
      expForNextLevel: 0,
    };
  }

  let currentIndex = 0;
  for (let i = 0; i < sorted.length; i += 1) {
    const rule = sorted[i];
    if (rule && safeExp >= rule.requiredExp) {
      currentIndex = i;
    }
  }

  const currentRule = sorted[currentIndex]!;
  const nextRule = sorted[currentIndex + 1] ?? null;
  const expInLevel = Math.max(0, safeExp - currentRule.requiredExp);
  const expForNextLevel = nextRule
    ? Math.max(0, nextRule.requiredExp - currentRule.requiredExp)
    : 0;

  return {
    level: currentRule.level,
    currentRule,
    nextRule,
    expInLevel,
    expForNextLevel,
  };
}

/** Sランクに必要な総合スコア下限 */
export const S_RANK_MIN_SCORE = 90;

/**
 * Sランク未達の理由一覧を返す（空配列 = Sランク条件をすべて満たす）。
 * 結果画面の「あと一歩でSランク！」表示にも流用する。
 */
export function getSRankBlockers(params: {
  totalScore: number;
  triggeredBurnoutCount: number;
  missedLandmineCount: number;
  proposalEvaluation: ProposalEvaluation;
  objectionResults: ObjectionTurnResult[];
}): string[] {
  const {
    totalScore,
    triggeredBurnoutCount,
    missedLandmineCount,
    proposalEvaluation,
    objectionResults,
  } = params;
  const blockers: string[] = [];

  if (totalScore < S_RANK_MIN_SCORE) {
    blockers.push(`総合スコアが${S_RANK_MIN_SCORE}点未満（${totalScore}点）`);
  }
  if (triggeredBurnoutCount > 0) {
    blockers.push(`炎上IFが${triggeredBurnoutCount}件発生`);
  }
  if (missedLandmineCount > 0) {
    blockers.push(`重要地雷を${missedLandmineCount}件見落とし`);
  }
  if (proposalEvaluation.riskyCount > 0) {
    blockers.push(`高リスク案を${proposalEvaluation.riskyCount}章で採用`);
  }
  if (proposalEvaluation.unselectedCount > 0) {
    blockers.push(`提案方針が未選択の章が${proposalEvaluation.unselectedCount}つ`);
  }
  const unbackedCount = proposalEvaluation.slotResults.filter(
    (r) => r.hasEvidenceBacking === false
  ).length;
  if (unbackedCount > 0) {
    blockers.push(`現場の根拠が未発掘の提案が${unbackedCount}章`);
  }
  if (objectionResults.length === 0) {
    blockers.push('決裁者の反論に未挑戦');
  } else {
    const failed = objectionResults.filter((r) => r.outcome === 'failed').length;
    const partial = objectionResults.filter((r) => r.outcome === 'partial').length;
    if (failed > 0) blockers.push(`反論を${failed}問逃した`);
    if (partial > 0) blockers.push(`反論が${partial}問「あと一歩」止まり`);
  }

  return blockers;
}

export function evaluateFinalResult(params: {
  scenario: CaseScenario;
  hearing: HearingSessionState;
  proposalEvaluation: ProposalEvaluation;
  objectionResults: ObjectionTurnResult[];
  progress: PlayerProgress;
  allCards: SkillCard[];
  levelRules: LevelRule[];
  abortedReason?: 'trust_depleted';
}): EvaluationResult {
  const {
    scenario,
    hearing,
    proposalEvaluation,
    objectionResults,
    progress,
    allCards,
    levelRules,
    abortedReason,
  } = params;

  const unlockedPanelIds = Object.entries(hearing.panelStates)
    .filter(([, st]) => st === 'unlocked')
    .map(([id]) => id);
  const unlockedSet = new Set(unlockedPanelIds);

  // 提案デッキで採用した提案戦略カード群の根拠（requiredPanelIds）を収集
  const proposalBackedPanelSet = new Set<string>();
  const optionsById = new Map(
    scenario.proposalChapters.flatMap((ch) =>
      ch.options.map((opt) => [opt.id, opt] as const)
    )
  );
  for (const slotResult of proposalEvaluation.slotResults) {
    if (!slotResult.optionId) continue;
    const option = optionsById.get(slotResult.optionId);
    if (!option) continue;
    for (const panelId of option.requiredPanelIds) {
      proposalBackedPanelSet.add(panelId);
    }
  }

  const landminePanels = scenario.panels.filter(
    (p) => p.severity === 'critical_landmine' || p.category === 'landmine'
  );
  const missedLandmineIds = landminePanels
    .filter((p) => !unlockedSet.has(p.id))
    .map((p) => p.id);

  // 炎上IFの抽出
  const selectedOptionIds = new Set(
    proposalEvaluation.slotResults
      .map((r) => r.optionId)
      .filter((id): id is string => Boolean(id))
  );
  const triggeredBurnouts: BurnoutIf[] = scenario.burnoutIfs.filter(
    (burnout) => {
      if (
        burnout.onlyIfOptionIds &&
        !burnout.onlyIfOptionIds.some((id) => selectedOptionIds.has(id))
      ) {
        return false;
      }
      let checkSet =
        burnout.checkMode === 'in_proposal'
          ? proposalBackedPanelSet
          : unlockedSet;
      if (burnout.checkMode === 'in_proposal' && burnout.ownBackingOnly && burnout.onlyIfOptionIds) {
        // 他章の根拠では解除されない: 採用した対象案自身の根拠だけで数える
        const own = new Set<string>();
        for (const id of burnout.onlyIfOptionIds) {
          if (!selectedOptionIds.has(id)) continue;
          for (const panelId of optionsById.get(id)?.requiredPanelIds ?? []) own.add(panelId);
        }
        checkSet = own;
      }
      return burnout.triggerMissingPanelIds.some((id) => !checkSet.has(id));
    }
  );

  // 4軸スコア算出
  const discovery = Math.round(
    (unlockedPanelIds.length / Math.max(1, scenario.panels.length)) * 100
  );

  const rawLandmineAvoidance =
    landminePanels.length === 0
      ? 100
      : Math.round(
          ((landminePanels.length - missedLandmineIds.length) /
            landminePanels.length) *
            100
        );

  // 危険案（risky）を選んだ経路は、地雷を取りこぼしていなくても軸を高くしない
  const landmineAvoidance = capLandmineAvoidance(
    rawLandmineAvoidance,
    proposalEvaluation.riskyCount > 0
  );

  const isAborted = abortedReason === 'trust_depleted';
  const proposalQuality = isAborted ? 0 : proposalEvaluation.totalProposalScore;

  let persuasion = 0;
  if (!isAborted) {
    const trustRatio = clamp(
      (hearing.trust / Math.max(1, hearing.maxTrust)) * 100,
      0,
      100
    );
    if (objectionResults.length === 0) {
      persuasion = Math.round(trustRatio);
    } else {
      const objTotal = objectionResults.reduce((acc, res) => {
        if (res.outcome === 'perfect') return acc + 100;
        if (res.outcome === 'partial') return acc + 55;
        return acc + 15;
      }, 0);
      const objAvg = objTotal / objectionResults.length;
      persuasion = clamp(Math.round(objAvg * 0.7 + trustRatio * 0.3), 0, 100);
    }
  }

  const axes: FourAxisScore = {
    discovery: clamp(discovery, 0, 100),
    landmineAvoidance: clamp(landmineAvoidance, 0, 100),
    proposalQuality: clamp(proposalQuality, 0, 100),
    persuasion: clamp(persuasion, 0, 100),
  };

  const rawTotalScore = Math.round(
    axes.discovery * 0.25 +
      axes.landmineAvoidance * 0.25 +
      axes.proposalQuality * 0.25 +
      axes.persuasion * 0.25
  );
  const burnoutPenalty = isAborted
    ? 0
    : Math.min(15, triggeredBurnouts.length * 4);
  const totalScore = clamp(rawTotalScore - burnoutPenalty, 0, 100);

  const sRankBlockers = getSRankBlockers({
    totalScore,
    triggeredBurnoutCount: triggeredBurnouts.length,
    missedLandmineCount: missedLandmineIds.length,
    proposalEvaluation,
    objectionResults,
  });
  const hasFailedObjection = objectionResults.some(
    (r) => r.outcome === 'failed'
  );

  let rank: ResultRank;
  if (isAborted) {
    rank = 'F';
  } else if (sRankBlockers.length === 0) {
    rank = 'S';
  } else if (totalScore >= 72) {
    // 反論を1問でも完全に落とした場合は A に届かせない（実力とランクの整合）
    rank = hasFailedObjection ? 'B' : 'A';
  } else if (totalScore >= 55) {
    rank = 'B';
  } else if (totalScore >= 38) {
    rank = 'C';
  } else {
    rank = 'F';
  }

  const cleared = rank !== 'F';

  // 経験値：失敗・打ち切り時でも最低 baseExpReward * 0.45 以上を保証し成長リベンジループを回す
  const minGuaranteedExp = Math.max(
    1,
    Math.round(scenario.baseExpReward * 0.45)
  );
  const multiplier = isAborted ? 0.5 : RANK_EXP_MULTIPLIER[rank];
  const expGained = Math.max(
    minGuaranteedExp,
    Math.round(scenario.baseExpReward * multiplier)
  );

  const prevLevelInfo = getLevelInfo(progress.exp, levelRules);
  const newLevelInfo = getLevelInfo(progress.exp + expGained, levelRules);

  const existingUnlockedCards = new Set(progress.unlockedCardIds);
  const newlyUnlockedCardIds = allCards
    .filter(
      (c) =>
        c.unlockLevel <= newLevelInfo.level && !existingUnlockedCards.has(c.id)
    )
    .map((c) => c.id);

  return {
    scenarioId: scenario.id,
    rank,
    totalScore,
    cleared,
    abortedReason,
    axes,
    unlockedPanelIds,
    missedLandmineIds,
    triggeredBurnouts,
    proposalEvaluation,
    objectionResults,
    expGained,
    previousLevel: prevLevelInfo.level,
    newLevel: newLevelInfo.level,
    newlyUnlockedCardIds,
    previousDeckCapacity: prevLevelInfo.currentRule.deckCapacity,
    newDeckCapacity: newLevelInfo.currentRule.deckCapacity,
  };
}
