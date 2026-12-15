import {
  applyHearingOutcome,
  cardHearingEngine,
  createInitialHearingState,
  evaluateFinalResult,
  evaluateObjection,
  evaluateProposal,
  getQuestionChoices,
  getSRankBlockers,
  resolveInterruptChoice,
} from '@/engine';
import {
  GLOSSARY_ENTRIES,
  LEVEL_RULES,
  SCENARIOS,
  SKILL_CARDS,
  SUMMARIZE_CARD_IDS,
  VOLUME_CARD_IDS,
  getScenarioCards,
  getScenarioCardsById,
  getScenarioDeckCapacity,
  getUnlockedScenarioCards,
  validateAllData,
} from '@/data';
import {
  PROGRESS_SCHEMA_VERSION,
  type CaseScenario,
  type EvaluationResult,
  type HearingInput,
  type HearingSessionState,
  type ObjectionTurnResult,
  type PanelRevealState,
  type PlayerProgress,
  type ProposalPlacement,
  type ResultRank,
} from '@/types';

const RANK_ORDER: Record<ResultRank, number> = {
  F: 0,
  C: 1,
  B: 2,
  A: 3,
  S: 4,
};

export interface StageSimulationSummary {
  scenarioId: string;
  caseCode: string;
  stageNumber: number;
  title: string;
  testedLevel: number;
  deckSize: number;
  deckCardIds: string[];
  bestRank: ResultRank;
  bestScore: number;
  unlockedPanels: number;
  totalPanels: number;
  triggeredBurnouts: number;
  triggeredSynergies: number;
  turnsUsed: number;
  remainingAp: number;
  finalTrust: number;
  actionTrace: string[];
  /** Lv1初期デッキでの参考シミュレーション結果 */
  lv1BestRank: ResultRank;
  lv1BestScore: number;
  lv1UnlockedPanels: number;
  lv1Burnouts: number;
  /** 新Sランク条件（地雷100%・全提案に根拠・反論全問perfect・炎上0・90点以上）の未達理由。Sなら空 */
  sRankBlockers: string[];
  /** 反論バトルで perfect だった数 / 全問数 */
  perfectObjections: number;
  totalObjections: number;
}

export interface SoftlockCheckResult {
  scenarioId: string;
  caseCode: string;
  zeroPanelRunCompleted: boolean;
  zeroPanelExpGained: number;
  minExpectedExp: number;
  missSpamCompleted: boolean;
  missSpamExpGained: number;
  passed: boolean;
}

export interface CardActivityStat {
  cardId: string;
  name: string;
  scope: 'common' | 'case';
  caseId?: string;
  unlockLevel: number;
  effectiveHits: number;
  partialHits: number;
  chainHits: number;
  globalActionHits: number;
  totalHits: number;
}

export interface ProposalAndGlossarySummary {
  allChaptersHaveThreeGrades: boolean;
  chapterGradeIssues: string[];
  totalSynergies: number;
  achievableSynergies: number;
  unreachableSynergyIds: string[];
  glossaryTotalTerms: number;
  glossaryMatchedInScenarios: number;
  glossaryUsageRate: number;
  unmatchedAcronyms: string[];
}

export interface ContentEvalReport {
  passed: boolean;
  integrity: {
    valid: boolean;
    errors: string[];
  };
  solvability: {
    passed: boolean;
    stages: StageSimulationSummary[];
    failures: string[];
  };
  softlockPrevention: {
    passed: boolean;
    checks: SoftlockCheckResult[];
  };
  cardBalance: {
    passed: boolean;
    stats: CardActivityStat[];
    deadCardIds: string[];
    infiniteApDetected: boolean;
    infiniteApDetails: string[];
    summarizeSpamGuarded: boolean;
    summarizeSpamDetails: string[];
    /** card_concrete / card_volume（数字を聞く系）が effective/partial/bad/reactions のいずれにも未分類のターゲット */
    unhandledConcreteTargets: string[];
  };
  proposalAndGlossary: {
    passed: boolean;
    summary: ProposalAndGlossarySummary;
  };
  handAndEvents: {
    passed: boolean;
    checkedHands: number;
    failures: string[];
    /** 案件ごとの💡ひらめき到達可能性サマリー */
    inspireReport: string[];
    /** 実エンジンで挙動差を検証した聞き方3択の箇所数 */
    checkedQuestionChoices: number;
  };
}

function getDeckCapacityForLevel(level: number, scenario?: CaseScenario): number {
  const rule =
    LEVEL_RULES.find((r) => r.level === level) ??
    LEVEL_RULES[LEVEL_RULES.length - 1];
  const base = rule?.deckCapacity ?? 5;
  return scenario ? getScenarioDeckCapacity(scenario, base) : base;
}

/** 探索で最良の割り込み回答（best）を選んで反映する */
function resolveInterruptWithGrade(
  scenario: CaseScenario,
  state: HearingSessionState,
  grade: 'best' | 'ok' | 'bad'
): HearingSessionState {
  const event = state.pendingInterrupt;
  if (!event) return state;
  const choice = event.choices.find((c) => c.grade === grade);
  if (!choice) return state;
  return resolveInterruptChoice(state, scenario, choice.id);
}

function getExpForLevel(level: number): number {
  const rule = LEVEL_RULES.find((r) => r.level === level);
  return rule?.requiredExp ?? 0;
}

function buildCardWeights(
  scenario: CaseScenario,
  availableCards: ReturnType<typeof getUnlockedScenarioCards>
): Map<string, number> {
  const weights = new Map<string, number>();
  for (const c of availableCards) {
    weights.set(c.id, c.scope === 'case' ? 4 : c.canUseWithoutTarget ? 2 : 0);
  }

  for (const st of scenario.statements) {
    for (const t of st.targets) {
      for (const cid of t.effectiveCardIds) {
        if (weights.has(cid)) weights.set(cid, (weights.get(cid) ?? 0) + 10);
      }
      for (const cid of Object.keys(t.chainReactions ?? {})) {
        if (weights.has(cid)) weights.set(cid, (weights.get(cid) ?? 0) + 8);
      }
      for (const cid of t.partialCardIds ?? []) {
        if (weights.has(cid)) weights.set(cid, (weights.get(cid) ?? 0) + 3);
      }
    }
  }
  for (const g of scenario.globalCardActions ?? []) {
    if (weights.has(g.cardId)) {
      // 盤面全体でパネル（突破口など）を直接解放するカードはデッキ必須級として重く扱う
      const unlocksPanel = (g.reaction.additionalPanelUpdates ?? []).some(
        (u) => u.revealTo === 'unlocked'
      );
      weights.set(g.cardId, (weights.get(g.cardId) ?? 0) + (unlocksPanel ? 24 : 12));
    }
  }
  return weights;
}

export function buildOptimalDeckForScenario(
  scenario: CaseScenario,
  level: number
): string[] {
  const capacity = getDeckCapacityForLevel(level, scenario);
  const availableCards = getUnlockedScenarioCards(scenario, level);
  if (availableCards.length <= capacity) {
    return availableCards.map((c) => c.id);
  }

  const weights = buildCardWeights(scenario, availableCards);
  return [...availableCards]
    .sort((a, b) => {
      const diff = (weights.get(b.id) ?? 0) - (weights.get(a.id) ?? 0);
      if (diff !== 0) return diff;
      return a.apCost - b.apCost;
    })
    .slice(0, capacity)
    .map((c) => c.id);
}

function enumerateDeckCombos(cardIds: string[], size: number): string[][] {
  const out: string[][] = [];
  const cur: string[] = [];
  const rec = (index: number) => {
    if (cur.length === size) {
      out.push([...cur]);
      return;
    }
    if (index >= cardIds.length || cur.length + (cardIds.length - index) < size) {
      return;
    }
    cur.push(cardIds[index]!);
    rec(index + 1);
    cur.pop();
    rec(index + 1);
  };
  rec(0);
  return out;
}

/**
 * 持ち込みデッキ枠の範囲で「初期手札常時オープン＋💡ひらめき派生でSランクに到達できるデッキ」を探す。
 * まず重み付けヒューリスティックの編成を試し、駄目なら枠内の全組み合わせを重み順に探索する。
 */
async function findSolvableDeck(
  scenario: CaseScenario,
  level: number
): Promise<string[]> {
  const heuristicDeck = buildOptimalDeckForScenario(scenario, level);
  const isSolvable = async (deck: string[]): Promise<boolean> => {
    const run = await searchBestStageRun(scenario, deck, level);
    return run.bestResult.rank === 'S';
  };

  if (await isSolvable(heuristicDeck)) return heuristicDeck;

  const available = getUnlockedScenarioCards(scenario, level);
  const weights = buildCardWeights(scenario, available);
  const weightOf = (deck: string[]) =>
    deck.reduce((sum, id) => sum + (weights.get(id) ?? 0), 0);
  const candidates = enumerateDeckCombos(
    available.map((c) => c.id),
    getDeckCapacityForLevel(level, scenario)
  ).sort((a, b) => weightOf(b) - weightOf(a));

  for (const deck of candidates) {
    if (await isSolvable(deck)) return deck;
  }
  return heuristicDeck;
}

function chooseBestProposalPlacement(
  scenario: CaseScenario,
  panelStates: Record<string, PanelRevealState>
): ProposalPlacement {
  const chapters = scenario.proposalChapters;
  const unlockedPerChapter = chapters.map((ch) => ({
    slotId: ch.slotId,
    // 案A: 全オプション選択可能（根拠未発掘は evaluateProposal 側で70%に減点）
    options: ch.options,
  }));

  let bestPlacement: ProposalPlacement = {};
  let bestScore = -1;
  let bestSynergyCount = -1;
  let bestRiskyCount = Number.POSITIVE_INFINITY;

  const current: ProposalPlacement = {};
  const dfs = (index: number) => {
    if (index === unlockedPerChapter.length) {
      const ev = evaluateProposal(scenario, current, panelStates);
      const isBetter =
        ev.totalProposalScore > bestScore ||
        (ev.totalProposalScore === bestScore &&
          ev.riskyCount < bestRiskyCount) ||
        (ev.totalProposalScore === bestScore &&
          ev.riskyCount === bestRiskyCount &&
          ev.triggeredSynergies.length > bestSynergyCount);

      if (isBetter) {
        bestScore = ev.totalProposalScore;
        bestRiskyCount = ev.riskyCount;
        bestSynergyCount = ev.triggeredSynergies.length;
        bestPlacement = { ...current };
      }
      return;
    }

    const entry = unlockedPerChapter[index]!;
    if (entry.options.length === 0) {
      delete current[entry.slotId];
      dfs(index + 1);
      return;
    }

    for (const opt of entry.options) {
      current[entry.slotId] = opt.id;
      dfs(index + 1);
    }
  };

  dfs(0);
  return bestPlacement;
}

function simulateBestObjections(
  scenario: CaseScenario,
  hearing: HearingSessionState,
  placement: ProposalPlacement
): { finalHearing: HearingSessionState; results: ObjectionTurnResult[] } {
  const unlockedIds = Object.entries(hearing.panelStates)
    .filter(([, st]) => st === 'unlocked')
    .map(([id]) => id);
  const unlockedSet = new Set(unlockedIds);

  let trust = hearing.trust;
  const results: ObjectionTurnResult[] = [];

  for (const obj of scenario.objections) {
    const matching = obj.counterPanelIds.filter((id) => unlockedSet.has(id));
    const selected: string[] = [...matching.slice(0, obj.requiredEvidenceCount)];
    for (const id of unlockedIds) {
      if (selected.length >= obj.requiredEvidenceCount) break;
      if (!selected.includes(id)) selected.push(id);
    }

    const res = evaluateObjection(obj, selected, {
      chapters: scenario.proposalChapters,
      placement,
    });
    trust = Math.max(0, Math.min(hearing.maxTrust, trust + res.trustDelta));
    results.push(res);
    if (trust <= 0) break;
  }

  return {
    finalHearing: { ...hearing, trust },
    results,
  };
}

function evaluateHearingSnapshot(
  scenario: CaseScenario,
  hearing: HearingSessionState,
  level: number
): EvaluationResult {
  const placement = chooseBestProposalPlacement(scenario, hearing.panelStates);
  const proposalEvaluation = evaluateProposal(
    scenario,
    placement,
    hearing.panelStates
  );
  const { finalHearing, results: objectionResults } = simulateBestObjections(
    scenario,
    hearing,
    placement
  );

  const scenarioCards = getScenarioCards(scenario);
  const unlockedCards = getUnlockedScenarioCards(scenario, level);

  const mockProgress: PlayerProgress = {
    schemaVersion: PROGRESS_SCHEMA_VERSION,
    level,
    exp: getExpForLevel(level),
    deckCapacity: getDeckCapacityForLevel(level, scenario),
    unlockedCardIds: unlockedCards.map((c) => c.id),
    deckCardIds: hearing.deckCardIds,
    stageDecks: { [scenario.id]: hearing.deckCardIds },
    stageRecords: {},
    settings: { muted: true, textSpeed: 'instant' },
  };

  return evaluateFinalResult({
    scenario,
    hearing: finalHearing,
    proposalEvaluation,
    objectionResults,
    progress: mockProgress,
    allCards: scenarioCards,
    levelRules: LEVEL_RULES,
    abortedReason: finalHearing.trust <= 0 ? 'trust_depleted' : undefined,
  });
}

function buildStateSignature(state: HearingSessionState): string {
  const panels = Object.keys(state.panelStates)
    .sort()
    .map((k) => `${k}:${state.panelStates[k]}`)
    .join(',');
  const stmts = [...state.visibleStatementIds].sort().join(',');
  const globals = [...state.usedGlobalActionCardIds].sort().join(',');
  const sumCount = state.lastSummarizedPanelIds.length;
  const hand = [...state.handCardIds].sort().join(',');
  const hot = [...state.hotTargetIds].sort().join(',');
  return `${panels}|${stmts}|${globals}|${sumCount}|${state.lastComboGroup ?? ''}|${hand}|${hot}|${state.interruptResolved ? 1 : 0}`;
}

function heuristicScore(
  scenario: CaseScenario,
  state: HearingSessionState
): number {
  let unlocked = 0;
  let hinted = 0;
  let landminesUnlocked = 0;

  for (const panel of scenario.panels) {
    const st = state.panelStates[panel.id] ?? 'locked';
    if (st === 'unlocked') {
      unlocked += 1;
      if (panel.severity === 'critical_landmine' || panel.category === 'landmine') {
        landminesUnlocked += 1;
      }
    } else if (st === 'hinted') {
      hinted += 1;
    }
  }

  return (
    unlocked * 120 +
    landminesUnlocked * 60 +
    hinted * 35 +
    state.remainingAp * 28 +
    state.trust * 0.7 +
    state.visibleStatementIds.length * 15
  );
}

interface SearchNode {
  state: HearingSessionState;
  trace: string[];
}

async function searchBestStageRun(
  scenario: CaseScenario,
  deckCardIds: string[],
  level: number,
  /** 探索中に一度でも手札に並んだカードIDを収集する（ひらめき到達可能性の検証用） */
  handSeen?: Set<string>
): Promise<{
  bestResult: EvaluationResult;
  bestState: HearingSessionState;
  bestTrace: string[];
  apOverflowDetected: boolean;
}> {
  const cardsById = getScenarioCardsById(scenario);
  const initialState = createInitialHearingState(scenario, deckCardIds);
  for (const id of initialState.handCardIds) handSeen?.add(id);
  let bestState = initialState;
  let bestTrace: string[] = [];
  let bestResult = evaluateHearingSnapshot(scenario, initialState, level);
  let apOverflowDetected = false;

  const isResultBetter = (a: EvaluationResult, b: EvaluationResult): boolean => {
    if (RANK_ORDER[a.rank] !== RANK_ORDER[b.rank]) {
      return RANK_ORDER[a.rank] > RANK_ORDER[b.rank];
    }
    if (a.totalScore !== b.totalScore) return a.totalScore > b.totalScore;
    if (a.triggeredBurnouts.length !== b.triggeredBurnouts.length) {
      return a.triggeredBurnouts.length < b.triggeredBurnouts.length;
    }
    return a.unlockedPanelIds.length > b.unlockedPanelIds.length;
  };

  let frontier: SearchNode[] = [{ state: initialState, trace: [] }];
  const visitedBest = new Map<string, { ap: number; trust: number }>();
  const BEAM_WIDTH = 42;
  const MAX_DEPTH = scenario.maxAp + 6;

  for (let depth = 0; depth < MAX_DEPTH && frontier.length > 0; depth += 1) {
    const nextCandidates: SearchNode[] = [];

    for (const node of frontier) {
      const { state } = node;
      if (state.remainingAp <= 0 || state.trust <= 0) continue;

      const visibleSet = new Set(state.visibleStatementIds);
      const visibleStatements = scenario.statements.filter((s) =>
        visibleSet.has(s.id)
      );

      const inputs: Array<{ input: HearingInput; label: string }> = [];

      // 実エンジン通り「手札」にあるカードだけが使える
      for (const cardId of state.handCardIds) {
        const card = cardsById[cardId];
        if (!card) continue;
        const playable = cardHearingEngine.canPlayCard?.(state, card, scenario);
        if (!playable?.playable) continue;

        if (card.canUseWithoutTarget) {
          const discoveredCount = Object.values(state.panelStates).filter(
            (s) => s === 'hinted' || s === 'unlocked'
          ).length;
          const hasGlobalMatch = (scenario.globalCardActions ?? []).some(
            (g) =>
              g.cardId === cardId &&
              !(
                g.oncePerStage &&
                state.usedGlobalActionCardIds.includes(cardId)
              )
          );
          if (hasGlobalMatch || discoveredCount >= 2) {
            inputs.push({
              input: { mode: 'card', cardId },
              label: `${card.shortName}(全体)`,
            });
          }
        }

        for (const st of visibleStatements) {
          for (const target of st.targets) {
            const panelState = state.panelStates[target.panelId] ?? 'locked';
            if (panelState === 'unlocked') continue;

            const isSummarizeOnHinted =
              SUMMARIZE_CARD_IDS.includes(cardId) && panelState === 'hinted';
            const isRelevant =
              isSummarizeOnHinted ||
              target.effectiveCardIds.includes(cardId) ||
              (target.partialCardIds?.includes(cardId) ?? false) ||
              Boolean(target.chainReactions?.[cardId]) ||
              (Boolean(target.reactions[cardId]) &&
                target.reactions[cardId]!.feedbackTag !== 'miss' &&
                target.reactions[cardId]!.feedbackTag !== 'landmine_hit');

            if (!isRelevant) continue;

            // 勝負どころの聞き方3択がある場合は best を選んで探索する
            const bestChoice = getQuestionChoices(
              scenario,
              st.id,
              target.id,
              cardId
            )?.find((c) => c.grade === 'best');
            inputs.push({
              input: {
                mode: 'card',
                cardId,
                statementId: st.id,
                targetId: target.id,
                questionChoiceId: bestChoice?.id,
              },
              label: `${card.shortName}→『${target.phrase}』${bestChoice ? '（聞き方best）' : ''}`,
            });
          }
        }
      }

      for (const { input, label } of inputs) {
        const outcome = await cardHearingEngine.resolveTurn(
          state,
          input,
          scenario,
          cardsById
        );

        if (outcome.apRefund > outcome.apCost) {
          apOverflowDetected = true;
        }

        // 突発ムチャぶりは最良回答（best）を選ぶ前提で探索（悪手回答は softlock チェック側で検証）
        const nextState = resolveInterruptWithGrade(
          scenario,
          applyHearingOutcome(state, input, outcome, cardsById, scenario),
          'best'
        );

        for (const id of nextState.handCardIds) handSeen?.add(id);
        const nextTrace = [...node.trace, label];
        const evaluated = evaluateHearingSnapshot(scenario, nextState, level);
        if (isResultBetter(evaluated, bestResult)) {
          bestResult = evaluated;
          bestState = nextState;
          bestTrace = nextTrace;
        }

        if (nextState.trust <= 0 || nextState.remainingAp <= 0) {
          continue;
        }

        const sig = buildStateSignature(nextState);
        const prev = visitedBest.get(sig);
        if (
          prev &&
          prev.ap >= nextState.remainingAp &&
          prev.trust >= nextState.trust
        ) {
          continue;
        }
        visitedBest.set(sig, {
          ap: nextState.remainingAp,
          trust: nextState.trust,
        });

        nextCandidates.push({ state: nextState, trace: nextTrace });
      }
    }

    if (
      bestResult.rank === 'S' &&
      bestResult.unlockedPanelIds.length === scenario.panels.length &&
      bestResult.triggeredBurnouts.length === 0 &&
      bestResult.totalScore >= 98
    ) {
      break;
    }

    nextCandidates.sort(
      (a, b) =>
        heuristicScore(scenario, b.state) - heuristicScore(scenario, a.state)
    );
    frontier = nextCandidates.slice(0, BEAM_WIDTH);
  }

  return {
    bestResult,
    bestState,
    bestTrace,
    apOverflowDetected,
  };
}

function determineTargetTestLevel(scenario: CaseScenario): number {
  if (
    scenario.id === 'case00_tutorial' ||
    (scenario.stageNumber === 1 && scenario.difficulty === 1)
  ) {
    return 1;
  }

  let maxCaseCardLevel = scenario.recommendedLevel;
  for (const card of getScenarioCards(scenario)) {
    maxCaseCardLevel = Math.max(maxCaseCardLevel, card.unlockLevel);
  }
  return Math.min(5, Math.max(scenario.recommendedLevel, maxCaseCardLevel));
}

async function runSoftlockChecks(): Promise<SoftlockCheckResult[]> {
  const checks: SoftlockCheckResult[] = [];

  for (const scenario of SCENARIOS) {
    const scenarioCards = getScenarioCards(scenario);
    const cardsById = getScenarioCardsById(scenario);
    const lv1Deck = buildOptimalDeckForScenario(scenario, 1);
    const minExpectedExp = Math.max(
      1,
      Math.round(scenario.baseExpReward * 0.45)
    );

    // 1. 0枚パネルのまま提案＆反論へ突入
    const zeroHearing = createInitialHearingState(scenario, lv1Deck);
    const defaultPlacement: ProposalPlacement = {};
    for (const ch of scenario.proposalChapters) {
      const defOpt = ch.options.find((o) => o.requiredPanelIds.length === 0);
      if (defOpt) defaultPlacement[ch.slotId] = defOpt.id;
    }
    const zeroProposalEval = evaluateProposal(
      scenario,
      defaultPlacement,
      zeroHearing.panelStates
    );
    const zeroObjections = scenario.objections.map((obj) =>
      evaluateObjection(obj, [])
    );
    const mockProgress: PlayerProgress = {
      schemaVersion: PROGRESS_SCHEMA_VERSION,
      level: 1,
      exp: 0,
      deckCapacity: getDeckCapacityForLevel(1, scenario),
      unlockedCardIds: lv1Deck,
      deckCardIds: lv1Deck,
      stageDecks: { [scenario.id]: lv1Deck },
      stageRecords: {},
      settings: { muted: true, textSpeed: 'instant' },
    };
    const zeroRes = evaluateFinalResult({
      scenario,
      hearing: zeroHearing,
      proposalEvaluation: zeroProposalEval,
      objectionResults: zeroObjections,
      progress: mockProgress,
      allCards: scenarioCards,
      levelRules: LEVEL_RULES,
    });

    // 2. ミス手連打でAP枯渇または信頼0打ち切りまで完走
    let spamState = createInitialHearingState(scenario, lv1Deck);
    let abortedByTrust = false;
    const firstStmt = scenario.statements.find((s) => s.initiallyVisible);
    const firstTarget = firstStmt?.targets[0];

    for (let i = 0; i < scenario.maxAp + 2; i += 1) {
      if (spamState.remainingAp <= 0 || spamState.trust <= 0) break;
      // 突発ムチャぶりは最悪の回答（bad）を選び続ける最悪プレイ
      spamState = resolveInterruptWithGrade(scenario, spamState, 'bad');
      if (spamState.trust <= 0) {
        abortedByTrust = true;
        break;
      }
      const missCardId =
        spamState.handCardIds.find(
          (cid) =>
            firstTarget &&
            !firstTarget.effectiveCardIds.includes(cid) &&
            !(firstTarget.partialCardIds?.includes(cid) ?? false) &&
            (cardHearingEngine.canPlayCard?.(
              spamState,
              cardsById[cid]!,
              scenario
            ).playable ??
              false)
        ) ??
        spamState.handCardIds.find(
          (cid) =>
            cardHearingEngine.canPlayCard?.(
              spamState,
              cardsById[cid]!,
              scenario
            ).playable ?? false
        );

      if (!missCardId) break;
      const input: HearingInput =
        firstStmt && firstTarget
          ? {
              mode: 'card',
              cardId: missCardId,
              statementId: firstStmt.id,
              targetId: firstTarget.id,
            }
          : { mode: 'card', cardId: missCardId };

      const out = await cardHearingEngine.resolveTurn(
        spamState,
        input,
        scenario,
        cardsById
      );
      spamState = applyHearingOutcome(
        spamState,
        input,
        out,
        cardsById,
        scenario
      );
      if (out.isTrustDepleted) {
        abortedByTrust = true;
        break;
      }
    }

    const spamProposal = evaluateProposal(scenario, {}, spamState.panelStates);
    const spamRes = evaluateFinalResult({
      scenario,
      hearing: spamState,
      proposalEvaluation: spamProposal,
      objectionResults: [],
      progress: mockProgress,
      allCards: scenarioCards,
      levelRules: LEVEL_RULES,
      abortedReason: abortedByTrust ? 'trust_depleted' : undefined,
    });

    checks.push({
      scenarioId: scenario.id,
      caseCode: scenario.brief.caseCode,
      zeroPanelRunCompleted: true,
      zeroPanelExpGained: zeroRes.expGained,
      minExpectedExp,
      missSpamCompleted: true,
      missSpamExpGained: spamRes.expGained,
      passed:
        zeroRes.expGained >= minExpectedExp &&
        spamRes.expGained >= minExpectedExp,
    });
  }

  return checks;
}

async function runCardBalanceEval(): Promise<{
  stats: CardActivityStat[];
  deadCardIds: string[];
  infiniteApDetected: boolean;
  infiniteApDetails: string[];
  summarizeSpamGuarded: boolean;
  summarizeSpamDetails: string[];
  unhandledConcreteTargets: string[];
}> {
  const statsMap = new Map<string, CardActivityStat>();
  for (const card of SKILL_CARDS) {
    statsMap.set(card.id, {
      cardId: card.id,
      name: card.name,
      scope: card.scope,
      caseId: card.caseId,
      unlockLevel: card.unlockLevel,
      effectiveHits: 0,
      partialHits: 0,
      chainHits: 0,
      globalActionHits: 0,
      totalHits: 0,
    });
  }

  for (const scenario of SCENARIOS) {
    for (const st of scenario.statements) {
      for (const target of st.targets) {
        for (const cid of target.effectiveCardIds) {
          const stat = statsMap.get(cid);
          if (stat) stat.effectiveHits += 1;
        }
        for (const cid of target.partialCardIds ?? []) {
          const stat = statsMap.get(cid);
          if (stat) stat.partialHits += 1;
        }
        for (const cid of Object.keys(target.chainReactions ?? {})) {
          const stat = statsMap.get(cid);
          if (stat) stat.chainHits += 1;
        }
      }
    }
    for (const g of scenario.globalCardActions ?? []) {
      const stat = statsMap.get(g.cardId);
      if (stat) stat.globalActionHits += 1;
    }
  }

  const stats = Array.from(statsMap.values()).map((s) => ({
    ...s,
    totalHits:
      s.effectiveHits + s.partialHits + s.chainHits + s.globalActionHits,
  }));

  const deadCardIds = stats.filter((s) => s.totalHits === 0).map((s) => s.cardId);

  // 無限AP防止 & 整理・合意形成開幕ぶっぱ防止 & 理不尽ミス防止（card_concrete未分類）検証
  const infiniteApDetails: string[] = [];
  const summarizeSpamDetails: string[] = [];
  const unhandledConcreteTargets: string[] = [];

  for (const scenario of SCENARIOS) {
    const scenarioCards = getScenarioCards(scenario);
    const cardsById = getScenarioCardsById(scenario);
    const allUnlockedPanels: Record<string, PanelRevealState> = {};
    for (const p of scenario.panels) {
      allUnlockedPanels[p.id] = 'unlocked';
    }
    const volumeCardIds = scenario.commonCardIds.filter((id) =>
      VOLUME_CARD_IDS.includes(id)
    );
    const summarizeCardId = scenario.commonCardIds.find((id) =>
      SUMMARIZE_CARD_IDS.includes(id)
    );
    const baseState = {
      ...createInitialHearingState(
        scenario,
        scenarioCards.map((c) => c.id)
      ),
      panelStates: allUnlockedPanels,
      trust: 100,
    };

    for (const st of scenario.statements) {
      for (const target of st.targets) {
        const isConcreteHandled = volumeCardIds.some(
          (vid) =>
            target.effectiveCardIds.includes(vid) ||
            Boolean(target.partialCardIds?.includes(vid)) ||
            Boolean(target.badCardIds?.includes(vid)) ||
            Boolean(target.reactions[vid])
        );
        if (!isConcreteHandled) {
          unhandledConcreteTargets.push(
            `${scenario.id}/${st.id}/${target.id}（「${target.phrase}」）`
          );
        }

        for (const cid of target.effectiveCardIds) {
          const out = await cardHearingEngine.resolveTurn(
            baseState,
            {
              mode: 'card',
              cardId: cid,
              statementId: st.id,
              targetId: target.id,
            },
            scenario,
            cardsById
          );
          if (out.apRefund > 0) {
            infiniteApDetails.push(
              `${scenario.id}/${target.id}/${cid}: 既解放パネルで apRefund=${out.apRefund} が発生`
            );
          }
        }
      }
    }

    // 整理・合意形成開幕ぶっぱ（発見0件で全体サマリー）は必ずペナルティになること
    if (summarizeCardId && cardsById[summarizeCardId]) {
      const freshState = createInitialHearingState(
        scenario,
        scenarioCards.map((c) => c.id)
      );
      const openingSummary = await cardHearingEngine.resolveTurn(
        freshState,
        { mode: 'card', cardId: summarizeCardId },
        scenario,
        cardsById
      );
      if (openingSummary.trustDelta >= 0 || openingSummary.feedbackTag !== 'miss') {
        summarizeSpamDetails.push(
          `${scenario.id}: 開幕の整理・合意形成(全体)がペナルティになっていません（trustDelta=${openingSummary.trustDelta}）`
        );
      }
    }
  }

  return {
    stats,
    deadCardIds,
    infiniteApDetected: infiniteApDetails.length > 0,
    infiniteApDetails,
    summarizeSpamGuarded: summarizeSpamDetails.length === 0,
    summarizeSpamDetails,
    unhandledConcreteTargets,
  };
}

function runProposalAndGlossaryEval(): ProposalAndGlossarySummary {
  const chapterGradeIssues: string[] = [];
  let totalSynergies = 0;
  let achievableSynergies = 0;
  const unreachableSynergyIds: string[] = [];

  for (const scenario of SCENARIOS) {
    const optionToChapter = new Map<string, string>();
    const allPanelsUnlocked: Record<string, PanelRevealState> = {};
    for (const p of scenario.panels) {
      allPanelsUnlocked[p.id] = 'unlocked';
    }

    for (const ch of scenario.proposalChapters) {
      const grades = new Set(ch.options.map((o) => o.grade));
      for (const g of ['risky', 'accepted', 'best'] as const) {
        if (!grades.has(g)) {
          chapterGradeIssues.push(`${scenario.id}/${ch.slotId}: '${g}' 不足`);
        }
      }
      for (const opt of ch.options) {
        optionToChapter.set(opt.id, ch.slotId);
      }
    }

    for (const syn of scenario.synergies) {
      totalSynergies += 1;
      const placement: ProposalPlacement = {};
      let conflict = false;
      for (const oid of syn.requiredOptionIds) {
        const chId = optionToChapter.get(oid);
        if (!chId || (placement[chId] && placement[chId] !== oid)) {
          conflict = true;
          break;
        }
        placement[chId] = oid;
      }

      if (conflict) {
        unreachableSynergyIds.push(`${scenario.id}/${syn.id}`);
      } else {
        const ev = evaluateProposal(scenario, placement, allPanelsUnlocked);
        const triggered = ev.triggeredSynergies.some((s) => s.id === syn.id);
        if (triggered) {
          achievableSynergies += 1;
        } else {
          unreachableSynergyIds.push(`${scenario.id}/${syn.id}`);
        }
      }
    }
  }

  const corpusChunks: string[] = [];
  for (const s of SCENARIOS) {
    corpusChunks.push(s.title, s.subtitle, s.brief.emailSubject, s.brief.emailBody);
    for (const c of s.caseCards) {
      corpusChunks.push(c.name, c.description, c.actionPreview, c.exampleUtterance);
    }
    for (const st of s.statements) {
      corpusChunks.push(st.text);
      for (const t of st.targets) {
        for (const r of [
          ...Object.values(t.reactions),
          ...Object.values(t.chainReactions ?? {}),
          ...Object.values(t.unsafeReactions ?? {}),
        ]) {
          corpusChunks.push(r.dialogue, r.playerQuestion ?? '', r.coachingFeedback ?? '');
        }
      }
    }
    for (const p of s.panels) corpusChunks.push(p.title, p.summary);
    for (const ch of s.proposalChapters) {
      for (const o of ch.options) corpusChunks.push(o.title, o.summary);
    }
    for (const obj of s.objections) corpusChunks.push(obj.argument, obj.successDialogue);
    for (const b of s.burnoutIfs) corpusChunks.push(b.title, b.story, b.lesson);
  }
  const corpus = corpusChunks.join('\n');

  let glossaryMatchedInScenarios = 0;
  const knownUpperTerms = new Set<string>();
  for (const entry of GLOSSARY_ENTRIES) {
    const forms = [entry.term, ...(entry.aliases ?? [])];
    for (const f of forms) knownUpperTerms.add(f.toUpperCase());
    if (forms.some((form) => corpus.includes(form))) {
      glossaryMatchedInScenarios += 1;
    }
  }

  const ignoredAcronyms = new Set([
    'CASE',
    'PDF',
    'CSV',
    'FAQ',
    'URL',
    'SSO',
    'B2B',
    'NEW',
    'MAX',
  ]);
  const foundAcronyms = new Set(corpus.match(/\b[A-Z]{3,6}\b/g) ?? []);
  const unmatchedAcronyms = Array.from(foundAcronyms)
    .filter((a) => !knownUpperTerms.has(a) && !ignoredAcronyms.has(a))
    .sort();

  const glossaryUsageRate =
    GLOSSARY_ENTRIES.length === 0
      ? 0
      : Math.round((glossaryMatchedInScenarios / GLOSSARY_ENTRIES.length) * 100);

  return {
    allChaptersHaveThreeGrades: chapterGradeIssues.length === 0,
    chapterGradeIssues,
    totalSynergies,
    achievableSynergies,
    unreachableSynergyIds,
    glossaryTotalTerms: GLOSSARY_ENTRIES.length,
    glossaryMatchedInScenarios,
    glossaryUsageRate,
    unmatchedAcronyms,
  };
}

/** 全カードを持ち込んだ状態で、探索中に一度でも手札へ並んだカードIDを集める */
async function collectReachableHandCards(
  scenario: CaseScenario
): Promise<{ deck: string[]; seen: Set<string> }> {
  const deck = getScenarioCards(scenario).map((c) => c.id);
  const seen = new Set<string>();
  await searchBestStageRun(scenario, deck, 5, seen);
  return { deck, seen };
}

/** 聞き方3択の best / ok / bad が実エンジンで期待どおり差が出ることを確認する */
async function checkQuestionChoiceBehavior(
  scenario: CaseScenario,
  failures: string[]
): Promise<number> {
  const cardsById = getScenarioCardsById(scenario);
  const deck = getScenarioCards(scenario).map((c) => c.id);
  let checked = 0;

  for (const st of scenario.statements) {
    for (const target of st.targets) {
      for (const cardId of Object.keys(target.questionChoices ?? {})) {
        const choices = getQuestionChoices(scenario, st.id, target.id, cardId);
        if (!choices) continue;
        const tag = `${scenario.id}/${target.id}×${cardId}`;

        // 対象パネル以外は解放済み・信頼満タンにして、使用条件を満たした状態で比較する
        const base = createInitialHearingState(scenario, deck);
        const panelStates: Record<string, PanelRevealState> = {};
        for (const p of scenario.panels) panelStates[p.id] = 'unlocked';
        const needsHintedTarget = (
          target.highRiskSafeCondition?.requiredHintedPanelIds ?? []
        ).includes(target.panelId);
        // 整理・合意形成は chain 専用ターゲット（hinted 時のみ確定）なら hinted から試す
        const needsHintedSummarize =
          SUMMARIZE_CARD_IDS.includes(cardId) &&
          Boolean(target.chainReactions?.[cardId]) &&
          !target.reactions[cardId];
        panelStates[target.panelId] =
          needsHintedTarget || needsHintedSummarize ? 'hinted' : 'locked';
        const state: HearingSessionState = {
          ...base,
          panelStates,
          trust: base.maxTrust,
          handCardIds: deck,
          reserveCardIds: [],
          visibleStatementIds: scenario.statements.map((x) => x.id),
        };

        const outcomes = {} as Record<
          'best' | 'ok' | 'bad',
          Awaited<ReturnType<typeof cardHearingEngine.resolveTurn>>
        >;
        for (const choice of choices) {
          const out = await cardHearingEngine.resolveTurn(
            state,
            {
              mode: 'card',
              cardId,
              statementId: st.id,
              targetId: target.id,
              questionChoiceId: choice.id,
            },
            scenario,
            cardsById
          );
          outcomes[choice.grade] = out;
          if (out.playerQuestion !== choice.utterance.trim()) {
            failures.push(`${tag}/${choice.grade}: playerQuestion が選んだ聞き方になっていません`);
          }
          if (out.questionChoiceGrade !== choice.grade) {
            failures.push(`${tag}/${choice.grade}: questionChoiceGrade が不一致です`);
          }
        }
        checked += 1;
        const { best, ok, bad } = outcomes;
        if (!best || !ok || !bad) continue;
        if (!(best.trustDelta > ok.trustDelta && ok.trustDelta > bad.trustDelta)) {
          failures.push(
            `${tag}: 信頼変化が best(${best.trustDelta}) > ok(${ok.trustDelta}) > bad(${bad.trustDelta}) になっていません`
          );
        }
        const unlocked = (o: typeof best) =>
          o.panelUpdates.filter((u) => u.nextState === 'unlocked').length;
        if (bad.panelUpdates.length > 0) {
          failures.push(`${tag}: bad の聞き方でパネルが進展しています`);
        }
        if (unlocked(ok) > 0) {
          failures.push(`${tag}: ok の聞き方で unlocked まで到達しています（hinted 止まりのはず）`);
        }
        if (unlocked(best) === 0 && best.panelUpdates.length === 0) {
          failures.push(`${tag}: best の聞き方でパネルが進展しません`);
        }
        if (bad.feedbackTag !== 'miss') {
          failures.push(`${tag}: bad の feedbackTag が miss ではありません`);
        }
      }
    }
  }
  return checked;
}

/** 初期手札常時オープン・💡ひらめき派生・聞き方3択・突発イベントの決定論チェック */
async function runHandAndEventEval(): Promise<{
  passed: boolean;
  checkedHands: number;
  failures: string[];
  inspireReport: string[];
  checkedQuestionChoices: number;
}> {
  const failures: string[] = [];
  const inspireReport: string[] = [];
  let checkedHands = 0;
  let checkedQuestionChoices = 0;

  for (const scenario of SCENARIOS) {
    const cardsById = getScenarioCardsById(scenario);

    // 1. レベル別デッキ: inspireWhen なし=初期手札 / あり=ひらめき待機 に過不足なく分かれる
    for (let level = 1; level <= 5; level += 1) {
      const deck = buildOptimalDeckForScenario(scenario, level);
      checkedHands += 1;
      const st = createInitialHearingState(scenario, deck);
      const tag = `${scenario.id}/Lv${level}`;
      const expectedHand = deck.filter((id) => !cardsById[id]?.inspireWhen);
      const expectedReserve = deck.filter((id) => Boolean(cardsById[id]?.inspireWhen));
      if (st.handCardIds.join() !== expectedHand.join()) {
        failures.push(`${tag}: 初期手札が inspireWhen 未設定カードと一致しません`);
      }
      if (st.reserveCardIds.join() !== expectedReserve.join()) {
        failures.push(`${tag}: ひらめき待機が inspireWhen 設定カードと一致しません`);
      }
      const all = [...st.handCardIds, ...st.reserveCardIds];
      if (all.length !== deck.length || new Set(all).size !== deck.length) {
        failures.push(`${tag}: 手札＋待機の合計がデッキと一致しません`);
      }
    }
    // Lv1 は共通4枚＋案件初期2枚の計6枚（以上）が常時手札に並ぶ
    const lv1 = createInitialHearingState(
      scenario,
      buildOptimalDeckForScenario(scenario, 1)
    );
    if (lv1.handCardIds.length < 6 || lv1.reserveCardIds.length !== 0) {
      failures.push(
        `${scenario.id}/Lv1: 初期手札が6枚（待機0枚）ではありません（手札${lv1.handCardIds.length}・待機${lv1.reserveCardIds.length}）`
      );
    }

    // 2. ひらめき詰みゼロ: 全カード持ち込みで、全特化カードが実際に手札へ飛び込む
    const { deck: fullDeck, seen } = await collectReachableHandCards(scenario);
    const inspireCards = scenario.caseCards.filter((c) => c.inspireWhen);
    const unreachable = fullDeck.filter((id) => !seen.has(id));
    for (const id of unreachable) {
      failures.push(`${scenario.id}: カード '${id}' が探索中に一度もひらめかず手札に来ません（ひらめき詰み）`);
    }
    inspireReport.push(
      `${scenario.brief.caseCode}: 💡ひらめき ${inspireCards.length - unreachable.filter((id) => inspireCards.some((c) => c.id === id)).length}/${inspireCards.length}枚が到達可能`
    );

    // 3. 聞き方3択の挙動差
    checkedQuestionChoices += await checkQuestionChoiceBehavior(scenario, failures);

    // 4. 突発イベント
    const ev = scenario.interruptEvent;
    if (!ev) {
      failures.push(`${scenario.id}: interruptEvent がありません`);
    } else {
      const base = createInitialHearingState(
        scenario,
        buildOptimalDeckForScenario(scenario, 1)
      );
      const pending = { ...base, pendingInterrupt: ev, remainingAp: scenario.maxAp - 2 };
      const best = resolveInterruptWithGrade(scenario, pending, 'best');
      const bad = resolveInterruptWithGrade(scenario, pending, 'bad');
      if (best.interruptResolved !== true || best.pendingInterrupt !== null) {
        failures.push(`${scenario.id}: 割り込み解決後に pendingInterrupt が残っています`);
      }
      if (best.trust <= bad.trust) {
        failures.push(`${scenario.id}: best 回答が bad 回答より信頼が高くなりません`);
      }
      if (best.remainingAp > pending.remainingAp + 1) {
        failures.push(`${scenario.id}: 割り込み回答でAPが+1を超えて増えています`);
      }
    }
  }

  return {
    passed: failures.length === 0,
    checkedHands,
    failures,
    inspireReport,
    checkedQuestionChoices,
  };
}

export async function runContentEval(): Promise<ContentEvalReport> {
  const integrity = validateAllData();

  const stages: StageSimulationSummary[] = [];
  const solvabilityFailures: string[] = [];
  let apOverflowAny = false;

  for (const scenario of SCENARIOS) {
    const targetLevel = determineTargetTestLevel(scenario);
    const targetDeck = await findSolvableDeck(scenario, targetLevel);

    const bestRun = await searchBestStageRun(scenario, targetDeck, targetLevel);
    if (bestRun.apOverflowDetected) {
      apOverflowAny = true;
    }

    const lv1Deck = buildOptimalDeckForScenario(scenario, 1);
    const lv1Run =
      targetLevel === 1
        ? bestRun
        : await searchBestStageRun(scenario, lv1Deck, 1);

    stages.push({
      scenarioId: scenario.id,
      caseCode: scenario.brief.caseCode,
      stageNumber: scenario.stageNumber,
      title: scenario.title,
      testedLevel: targetLevel,
      deckSize: targetDeck.length,
      deckCardIds: targetDeck,
      bestRank: bestRun.bestResult.rank,
      bestScore: bestRun.bestResult.totalScore,
      unlockedPanels: bestRun.bestResult.unlockedPanelIds.length,
      totalPanels: scenario.panels.length,
      triggeredBurnouts: bestRun.bestResult.triggeredBurnouts.length,
      triggeredSynergies:
        bestRun.bestResult.proposalEvaluation.triggeredSynergies.length,
      turnsUsed: bestRun.bestTrace.length,
      remainingAp: bestRun.bestState.remainingAp,
      finalTrust: bestRun.bestState.trust,
      actionTrace: bestRun.bestTrace,
      lv1BestRank: lv1Run.bestResult.rank,
      lv1BestScore: lv1Run.bestResult.totalScore,
      lv1UnlockedPanels: lv1Run.bestResult.unlockedPanelIds.length,
      lv1Burnouts: lv1Run.bestResult.triggeredBurnouts.length,
      sRankBlockers: getSRankBlockers({
        totalScore: bestRun.bestResult.totalScore,
        triggeredBurnoutCount: bestRun.bestResult.triggeredBurnouts.length,
        missedLandmineCount: bestRun.bestResult.missedLandmineIds.length,
        proposalEvaluation: bestRun.bestResult.proposalEvaluation,
        objectionResults: bestRun.bestResult.objectionResults,
      }),
      perfectObjections: bestRun.bestResult.objectionResults.filter(
        (r) => r.outcome === 'perfect'
      ).length,
      totalObjections: scenario.objections.length,
    });

    if (bestRun.bestResult.rank !== 'S') {
      solvabilityFailures.push(
        `${scenario.brief.caseCode}(${scenario.id}) が Lv${targetLevel} デッキで Sランク未達（最高: ${bestRun.bestResult.rank} / ${bestRun.bestResult.totalScore}点, パネル ${bestRun.bestResult.unlockedPanelIds.length}/${scenario.panels.length}, 炎上 ${bestRun.bestResult.triggeredBurnouts.length}）`
      );
    }
    const lastStage = stages[stages.length - 1]!;
    if (bestRun.bestResult.rank === 'S' && lastStage.sRankBlockers.length > 0) {
      solvabilityFailures.push(
        `${scenario.brief.caseCode}(${scenario.id}) のSランクが新Sランク条件を満たしていません: ${lastStage.sRankBlockers.join(' / ')}`
      );
    }
    if (
      bestRun.bestResult.rank === 'S' &&
      lastStage.perfectObjections !== lastStage.totalObjections
    ) {
      solvabilityFailures.push(
        `${scenario.brief.caseCode}(${scenario.id}) のSランク到達ルートで反論が全問perfectになっていません（${lastStage.perfectObjections}/${lastStage.totalObjections}）`
      );
    }
    if (scenario.id === 'case00_tutorial' && lv1Run.bestResult.rank !== 'S') {
      solvabilityFailures.push(
        `チュートリアル(${scenario.id}) が Lv1 初期デッキだけで Sランク未達（最高: ${lv1Run.bestResult.rank} / ${lv1Run.bestResult.totalScore}点）`
      );
    }
  }

  const softlockChecks = await runSoftlockChecks();
  const softlockPassed = softlockChecks.every((c) => c.passed);

  const cardBalanceRaw = await runCardBalanceEval();
  const infiniteApDetected =
    cardBalanceRaw.infiniteApDetected || apOverflowAny;
  if (apOverflowAny) {
    cardBalanceRaw.infiniteApDetails.push(
      '探索中に apRefund > apCost となるAP増殖アクションを検出'
    );
  }
  const cardBalancePassed =
    cardBalanceRaw.deadCardIds.length === 0 &&
    !infiniteApDetected &&
    cardBalanceRaw.summarizeSpamGuarded &&
    cardBalanceRaw.unhandledConcreteTargets.length === 0;

  const proposalGlossary = runProposalAndGlossaryEval();
  const proposalGlossaryPassed =
    proposalGlossary.allChaptersHaveThreeGrades &&
    proposalGlossary.unreachableSynergyIds.length === 0;

  const handAndEvents = await runHandAndEventEval();

  const solvabilityPassed = solvabilityFailures.length === 0;
  const passed =
    integrity.valid &&
    handAndEvents.passed &&
    solvabilityPassed &&
    softlockPassed &&
    cardBalancePassed &&
    proposalGlossaryPassed;

  return {
    passed,
    integrity,
    solvability: {
      passed: solvabilityPassed,
      stages,
      failures: solvabilityFailures,
    },
    softlockPrevention: {
      passed: softlockPassed,
      checks: softlockChecks,
    },
    cardBalance: {
      passed: cardBalancePassed,
      stats: cardBalanceRaw.stats,
      deadCardIds: cardBalanceRaw.deadCardIds,
      infiniteApDetected,
      infiniteApDetails: cardBalanceRaw.infiniteApDetails,
      summarizeSpamGuarded: cardBalanceRaw.summarizeSpamGuarded,
      summarizeSpamDetails: cardBalanceRaw.summarizeSpamDetails,
      unhandledConcreteTargets: cardBalanceRaw.unhandledConcreteTargets,
    },
    proposalAndGlossary: {
      passed: proposalGlossaryPassed,
      summary: proposalGlossary,
    },
    handAndEvents,
  };
}

export function formatEvalReport(report: ContentEvalReport): string {
  const icon = (ok: boolean) => (ok ? '✅ PASS' : '❌ FAIL');
  const lines: string[] = [];

  lines.push('================================================================');
  lines.push(`  FDEクエスト コンテンツ品質 EVAL レポート   [${icon(report.passed)}]`);
  lines.push('================================================================');

  lines.push(
    `\n[1] 構造＆参照整合性 (validateAllData): ${icon(report.integrity.valid)} (エラー: ${report.integrity.errors.length}件)`
  );
  for (const err of report.integrity.errors.slice(0, 10)) {
    lines.push(`    - ${err}`);
  }

  lines.push(
    `\n[2] 全ステージ Sランク到達シミュレーション: ${icon(report.solvability.passed)}`
  );
  for (const st of report.solvability.stages) {
    lines.push(`    • Stage ${st.stageNumber} [${st.caseCode}] ${st.title}`);
    lines.push(
      `      └ 検証Lv${st.testedLevel}(${st.deckSize}枚): Rank ${st.bestRank} (${st.bestScore}点) | パネル ${st.unlockedPanels}/${st.totalPanels} | 炎上 ${st.triggeredBurnouts} | シナジー ${st.triggeredSynergies} | 手数 ${st.turnsUsed} (残AP ${st.remainingAp}, 信頼 ${st.finalTrust})`
    );
    lines.push(
      `      └ 新Sランク条件: 未達理由 ${st.sRankBlockers.length}件 | 反論 perfect ${st.perfectObjections}/${st.totalObjections}`
    );
    lines.push(
      `      └ 参考 Lv1初期デッキ: Rank ${st.lv1BestRank} (${st.lv1BestScore}点) | パネル ${st.lv1UnlockedPanels}/${st.totalPanels} | 炎上 ${st.lv1Burnouts}`
    );
    lines.push(`      └ 最良ルート: ${st.actionTrace.join(' → ')}`);
  }
  for (const f of report.solvability.failures) {
    lines.push(`    ! ${f}`);
  }

  lines.push(
    `\n[3] 最悪プレイ・詰み防止 (0枚突入 / ミス連打): ${icon(report.softlockPrevention.passed)}`
  );
  for (const ck of report.softlockPrevention.checks) {
    lines.push(
      `    • [${ck.caseCode}] 0枚完走EXP=${ck.zeroPanelExpGained} / ミス連打EXP=${ck.missSpamExpGained} (最低保証>=${ck.minExpectedExp}) ${icon(ck.passed)}`
    );
  }

  lines.push(
    `\n[4] カード活躍度＆バランス防止: ${icon(report.cardBalance.passed)} (死にカード: ${report.cardBalance.deadCardIds.length}枚, 無限AP異常: ${report.cardBalance.infiniteApDetected ? 'あり' : 'なし'}, 整理・合意形成開幕ぶっぱ防止: ${report.cardBalance.summarizeSpamGuarded ? 'OK' : 'NG'}, 数字・頻度未分類: ${report.cardBalance.unhandledConcreteTargets.length}件)`
  );
  if (report.cardBalance.unhandledConcreteTargets.length > 0) {
    lines.push(
      `    ⚠ 未分類ターゲット: ${report.cardBalance.unhandledConcreteTargets.join(', ')}`
    );
  }
  for (const s of report.cardBalance.stats) {
    const scopeTag = s.scope === 'common' ? '[共通]' : `[${s.caseId}]`;
    const bar = '■'.repeat(Math.min(12, s.totalHits));
    lines.push(
      `    • ${scopeTag.padEnd(18)} Lv${s.unlockLevel} ${s.name.padEnd(16, '　')} 計${String(s.totalHits).padStart(2)} (有効:${s.effectiveHits} 部分:${s.partialHits} 連:${s.chainHits} 全:${s.globalActionHits}) ${bar}`
    );
  }

  const pg = report.proposalAndGlossary.summary;
  lines.push(
    `\n[5] 提案デッキ＆用語カバレッジ: ${icon(report.proposalAndGlossary.passed)}`
  );
  lines.push(
    `    • 全章3段階(risky/accepted/best): ${pg.allChaptersHaveThreeGrades ? 'OK' : pg.chapterGradeIssues.join(', ')}`
  );
  lines.push(
    `    • シナジー達成可能率: ${pg.achievableSynergies}/${pg.totalSynergies} (達成不能: ${pg.unreachableSynergyIds.length}件)`
  );
  lines.push(
    `    • 用語辞書カバー実績: ${pg.glossaryMatchedInScenarios}/${pg.glossaryTotalTerms}語が本文出現 (${pg.glossaryUsageRate}%)`
  );
  if (pg.unmatchedAcronyms.length > 0) {
    lines.push(
      `    • 参考(本文中の未登録英字略語候補): ${pg.unmatchedAcronyms.join(', ')}`
    );
  }
  const he = report.handAndEvents;
  lines.push(
    `\n[6] 初期手札常時オープン＋💡ひらめき派生＋聞き方3択＆突発イベント: ${icon(he.passed)} (検証デッキ ${he.checkedHands}パターン / 聞き方3択 ${he.checkedQuestionChoices}箇所)`
  );
  for (const line of he.inspireReport) {
    lines.push(`    • ${line}`);
  }
  for (const f of he.failures.slice(0, 10)) {
    lines.push(`    - ${f}`);
  }
  lines.push('================================================================\n');

  return lines.join('\n');
}
