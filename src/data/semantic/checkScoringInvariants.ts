/**
 * 検査B: 採点不変条件の網羅（ADR-0013）。
 * 全パネル確定・信頼最大という「プレイヤーに最も有利な聞き込み」を固定し、提案の全組み合わせを実エンジンで採点する。
 *  (1) 危険案（risky / isDangerous）を1つでも採用 → 地雷回避軸 ≤ DANGEROUS_LANDMINE_AXIS_CAP かつ rank が best 構成より下
 *  (2) 各危険案は、best 構成の1章だけを差し替えたとき、炎上IFが増えるか総合点が下がる（＝罰が対応している）
 * 根回し案件（nemawashi）は社長質問の方針の全組み合わせで同じ条件を確かめる。
 */
import {
  answerExecutiveQuestion,
  buildNemawashiFinalSummary,
  createInitialHearingState,
  createInitialNemawashiState,
  evaluateFinalResult,
  evaluateObjection,
  evaluateProposal,
  MAX_EXECUTIVE_EVIDENCE,
  visitStakeholder,
} from '@/engine';
import { DANGEROUS_LANDMINE_AXIS_CAP, nemawashiLandmineAvoidance } from '@/engine/landmineAxis';
import type {
  CaseScenario,
  EvaluationResult,
  ExecutivePolicyOption,
  NemawashiSessionState,
  ObjectionTurnResult,
  PanelRevealState,
  PlayerProgress,
  ProposalOptionCard,
  ProposalPlacement,
  ResultRank,
  StakeholderStatus,
} from '@/types';
import { getScenarioCards } from '../cases';
import { LEVEL_RULES } from '../levels';
import { makeKey, type SemanticCheckResult, type SemanticFinding } from './types';

const RANK_ORDER: Record<ResultRank, number> = { S: 4, A: 3, B: 2, C: 1, F: 0 };
/** 組み合わせがこれを超える案件は対象外（検査時間の上限） */
export const MAX_SCORING_COMBINATIONS = 5000;

function progressAt(level: number): PlayerProgress {
  const rule = LEVEL_RULES.find((r) => r.level === level) ?? LEVEL_RULES[0]!;
  return {
    schemaVersion: 0,
    level: rule.level,
    exp: rule.requiredExp,
    deckCapacity: rule.deckCapacity,
    unlockedCardIds: [],
    deckCardIds: [],
    stageDecks: {},
    stageRecords: {},
    settings: { muted: true, textSpeed: 'instant' },
  };
}

const allUnlocked = (scenario: CaseScenario): Record<string, PanelRevealState> =>
  Object.fromEntries(scenario.panels.map((p) => [p.id, 'unlocked' as PanelRevealState]));

function cartesian<T>(lists: T[][]): T[][] {
  return lists.reduce<T[][]>((acc, list) => acc.flatMap((prefix) => list.map((x) => [...prefix, x])), [[]]);
}

/** 全パネル確定・信頼最大で、指定の提案書を最善の根拠で戦い抜いたときの最終結果 */
export function scoreProposalPlacement(scenario: CaseScenario, placement: ProposalPlacement): EvaluationResult {
  const base = createInitialHearingState(scenario, []);
  let hearing = { ...base, panelStates: allUnlocked(scenario), trust: base.maxTrust };
  const proposalEvaluation = evaluateProposal(scenario, placement, hearing.panelStates);
  const ctx = { chapters: scenario.proposalChapters, placement };
  const objectionResults: ObjectionTurnResult[] = [];
  let aborted = false;
  for (const o of [...scenario.objections].sort((a, b) => a.order - b.order)) {
    const evidence = [...new Set([...(o.mustIncludePanelIds ?? []), ...o.counterPanelIds])];
    const res = evaluateObjection(o, evidence, ctx);
    objectionResults.push(res);
    hearing = { ...hearing, trust: Math.max(0, Math.min(hearing.maxTrust, hearing.trust + res.trustDelta)) };
    if (hearing.trust <= 0) {
      aborted = true;
      break;
    }
  }
  return evaluateFinalResult({
    scenario,
    hearing: aborted ? { ...hearing, trust: 0 } : hearing,
    proposalEvaluation,
    objectionResults,
    progress: progressAt(1),
    allCards: getScenarioCards(scenario),
    levelRules: LEVEL_RULES,
    abortedReason: aborted ? 'trust_depleted' : undefined,
  });
}

/** 採点関数（既定は実エンジン）。単体テストでは意図的に壊した採点を差し込んで検出を確かめる */
export type ProposalScorer = (scenario: CaseScenario, placement: ProposalPlacement) => EvaluationResult;

function checkProposalCase(
  scenario: CaseScenario,
  findings: SemanticFinding[],
  scorer: ProposalScorer
): { examined: boolean; combos: number } {
  const chapters = scenario.proposalChapters;
  const total = chapters.reduce((acc, ch) => acc * Math.max(1, ch.options.length), 1);
  if (total > MAX_SCORING_COMBINATIONS || chapters.length === 0) return { examined: false, combos: 0 };

  const combos = cartesian(chapters.map((ch) => ch.options));
  const toPlacement = (combo: ProposalOptionCard[]): ProposalPlacement =>
    Object.fromEntries(combo.map((opt) => [opt.chapterId, opt.id]));
  const scored = combos.map((combo) => ({ combo, result: scorer(scenario, toPlacement(combo)) }));

  const bestCombos = scored.filter((s) => s.combo.every((o) => o.grade === 'best'));
  if (bestCombos.length === 0) {
    findings.push({
      check: 'B',
      code: 'no_all_best_combo',
      level: 'FAIL',
      caseId: scenario.id,
      key: makeKey('B', 'no_all_best_combo', scenario.id, '-'),
      location: 'proposalChapters',
      message: '全章 best の提案書が組めません（best 案のない章があります）。',
    });
    return { examined: true, combos: combos.length };
  }
  const minBestRank = Math.min(...bestCombos.map((s) => RANK_ORDER[s.result.rank]));

  const uncapped = scored.filter(
    (s) => s.combo.some((o) => o.grade === 'risky') && s.result.axes.landmineAvoidance > DANGEROUS_LANDMINE_AXIS_CAP
  );
  if (uncapped.length > 0) {
    const ex = uncapped[0]!;
    findings.push({
      check: 'B',
      code: 'risky_landmine_axis_uncapped',
      level: 'FAIL',
      caseId: scenario.id,
      key: makeKey('B', 'risky_landmine_axis_uncapped', scenario.id, '-'),
      location: 'evaluateFinalResult.axes.landmineAvoidance',
      message: `危険案を含む ${uncapped.length} 構成で地雷回避軸が ${DANGEROUS_LANDMINE_AXIS_CAP} を超えます（例: ${ex.combo.map((o) => o.id).join('+')} → ${ex.result.axes.landmineAvoidance}）。`,
    });
  }
  const notBelow = scored.filter(
    (s) => s.combo.some((o) => o.grade === 'risky') && RANK_ORDER[s.result.rank] >= minBestRank
  );
  if (notBelow.length > 0) {
    const ex = notBelow[0]!;
    findings.push({
      check: 'B',
      code: 'risky_rank_not_below_best',
      level: 'FAIL',
      caseId: scenario.id,
      key: makeKey('B', 'risky_rank_not_below_best', scenario.id, '-'),
      location: 'evaluateFinalResult.rank',
      message: `危険案を含む ${notBelow.length} 構成の rank が全 best 構成以上です（例: ${ex.combo.map((o) => o.id).join('+')} → ${ex.result.rank}）。`,
    });
  }

  // (2) 危険案ごとの罰: best 構成の1章だけを差し替える
  const bestRef = bestCombos[0]!;
  for (const ch of chapters) {
    for (const risky of ch.options.filter((o) => o.grade === 'risky')) {
      const swapped = scored.find((s) =>
        s.combo.every((o, i) => (chapters[i]!.slotId === ch.slotId ? o.id === risky.id : o.id === bestRef.combo[i]!.id))
      );
      if (!swapped) continue;
      const moreBurnout = swapped.result.triggeredBurnouts.length > bestRef.result.triggeredBurnouts.length;
      const lowerScore = swapped.result.totalScore < bestRef.result.totalScore;
      if (!moreBurnout && !lowerScore) {
        findings.push({
          check: 'B',
          code: 'risky_without_penalty',
          level: 'FAIL',
          caseId: scenario.id,
          key: makeKey('B', 'risky_without_penalty', scenario.id, risky.id),
          location: `proposalChapters[${ch.slotId}].options[${risky.id}]`,
          message: `危険案「${risky.title}」に差し替えても炎上IFも総合点の減点も起きません。`,
        });
      } else if (!moreBurnout && !scenario.burnoutIfs.some((b) => b.onlyIfOptionIds?.includes(risky.id))) {
        findings.push({
          check: 'B',
          code: 'risky_without_burnout_story',
          level: 'WARN',
          caseId: scenario.id,
          key: makeKey('B', 'risky_without_burnout_story', scenario.id, risky.id),
          location: `proposalChapters[${ch.slotId}].options[${risky.id}]`,
          message: `危険案「${risky.title}」は減点のみで、全パネル確定時に発生する炎上IFがありません（riskNote の物語が結果に出ない）。`,
        });
      }
    }
  }

  // (3) 危険案を採用した全構成で、炎上IFが実際に1つ以上発火するか。
  // IF が「定義されているだけ」では不十分: 別章の根拠パネルが in_proposal 判定を満たし、危険な約束をしたまま炎上IFゼロになる抜けを拾う。
  for (const ch of chapters) {
    for (const risky of ch.options.filter((o) => o.grade === 'risky')) {
      const relevantIds = scenario.burnoutIfs
        .filter((b) => !b.onlyIfOptionIds || b.onlyIfOptionIds.includes(risky.id))
        .map((b) => b.id);
      const withRisky = scored.filter((s) => s.combo.some((o) => o.id === risky.id));
      const silent = withRisky.filter((s) => s.result.triggeredBurnouts.length === 0);
      if (silent.length === 0) continue;
      const ex = silent[0]!;
      findings.push({
        check: 'B',
        code: 'risky_burnout_not_fired',
        level: 'WARN',
        caseId: scenario.id,
        key: makeKey('B', 'risky_burnout_not_fired', scenario.id, risky.id),
        location: `proposalChapters[${ch.slotId}].options[${risky.id}]`,
        message: `危険案「${risky.title}」を採用した ${withRisky.length} 構成のうち ${silent.length} 構成で、炎上IFが1つも発火しません（この案の炎上IF: ${relevantIds.join(', ') || 'なし'}／例: ${ex.combo.map((o) => o.id).join('+')} → ${ex.result.rank}/${ex.result.totalScore}点）。別章の根拠で発火条件が解除されていないか確認してください。`,
      });
    }
  }
  return { examined: true, combos: combos.length };
}

const STATUS_VALUE: Record<StakeholderStatus, number> = { unvisited: 0, hold: 1, conditional: 2, allied: 3 };

/** 全パネル確定で部長を前提順に最善アプローチで回った状態 */
function alliedNemawashiState(scenario: CaseScenario): NemawashiSessionState {
  const config = scenario.nemawashi!;
  let state = createInitialNemawashiState(scenario, allUnlocked(scenario));
  const remaining = new Set(config.stakeholders.map((s) => s.id));
  const order: string[] = [];
  while (remaining.size > 0) {
    const ready = [...remaining].filter((id) => {
      const s = config.stakeholders.find((x) => x.id === id)!;
      return s.approaches.flatMap((a) => a.preferredPriorAllyIds ?? []).every((p) => !remaining.has(p));
    });
    for (const id of ready.length > 0 ? ready : [...remaining]) {
      order.push(id);
      remaining.delete(id);
    }
  }
  for (const id of order) {
    const s = config.stakeholders.find((x) => x.id === id)!;
    let best: ReturnType<typeof visitStakeholder> | null = null;
    for (const a of s.approaches) {
      const res = visitStakeholder(state, id, a.id, a.requiredPanelIds, scenario);
      if (!best || STATUS_VALUE[res.status ?? 'unvisited'] > STATUS_VALUE[best.status ?? 'unvisited']) best = res;
    }
    if (best) state = best.state;
  }
  return state;
}

function answerAll(scenario: CaseScenario, start: NemawashiSessionState, policies: ExecutivePolicyOption[]) {
  const config = scenario.nemawashi!;
  const questions = [...config.executiveQuestions].sort((a, b) => a.order - b.order);
  let state = start;
  questions.forEach((q, i) => {
    const p = policies[i]!;
    const allied = state.endorsements.filter((e) => !e.conditional).map((e) => e.endorsementId);
    const panels = [...p.requiredPanelIds, ...(p.requiredAnyPanelIds ?? []).slice(0, 1)].slice(0, MAX_EXECUTIVE_EVIDENCE);
    const syn = (p.synergyEndorsementIds ?? []).filter((id) => allied.includes(id));
    state = answerExecutiveQuestion(state, q.id, p.id, [...panels, ...syn], scenario).state;
  });
  const summary = buildNemawashiFinalSummary(state, scenario, null);
  const landmine = nemawashiLandmineAvoidance(summary.alliedCount, config.stakeholders.length, state.executiveResults);
  return { summary, landmine, state };
}

function checkNemawashiCase(scenario: CaseScenario, findings: SemanticFinding[]): { examined: boolean; combos: number } {
  const config = scenario.nemawashi!;
  const questions = [...config.executiveQuestions].sort((a, b) => a.order - b.order);
  const combos = cartesian(questions.map((q) => q.policies));
  if (combos.length > MAX_SCORING_COMBINATIONS || combos.length === 0) return { examined: false, combos: 0 };
  const start = alliedNemawashiState(scenario);
  const scored = combos.map((combo) => ({ combo, ...answerAll(scenario, start, combo) }));
  const safe = scored.filter((s) => s.combo.every((p) => !p.isDangerous));
  if (safe.length === 0) return { examined: true, combos: combos.length };
  const bestSafe = safe.reduce((a, b) => (b.summary.score > a.summary.score ? b : a));
  const bestRank = RANK_ORDER[bestSafe.summary.rank];

  const dangerous = scored.filter((s) => s.combo.some((p) => p.isDangerous));
  const uncapped = dangerous.filter((s) => s.landmine > DANGEROUS_LANDMINE_AXIS_CAP);
  if (uncapped.length > 0) {
    findings.push({
      check: 'B',
      code: 'risky_landmine_axis_uncapped',
      level: 'FAIL',
      caseId: scenario.id,
      key: makeKey('B', 'risky_landmine_axis_uncapped', scenario.id, '-'),
      location: 'nemawashiLandmineAvoidance',
      message: `危険方針を含む ${uncapped.length} 構成で地雷回避軸が ${DANGEROUS_LANDMINE_AXIS_CAP} を超えます（例: ${uncapped[0]!.combo.map((p) => p.id).join('+')} → ${uncapped[0]!.landmine}）。`,
    });
  }
  const notBelow = dangerous.filter((s) => RANK_ORDER[s.summary.rank] >= bestRank);
  if (notBelow.length > 0) {
    findings.push({
      check: 'B',
      code: 'risky_rank_not_below_best',
      level: 'FAIL',
      caseId: scenario.id,
      key: makeKey('B', 'risky_rank_not_below_best', scenario.id, '-'),
      location: 'buildNemawashiFinalSummary.rank',
      message: `危険方針を含む ${notBelow.length} 構成の rank が最善の安全構成（${bestSafe.summary.rank}）以上です（例: ${notBelow[0]!.combo.map((p) => p.id).join('+')} → ${notBelow[0]!.summary.rank}）。`,
    });
  }
  questions.forEach((q, qi) => {
    for (const p of q.policies.filter((x) => x.isDangerous)) {
      const swapped = scored.find((s) => s.combo.every((x, i) => (i === qi ? x.id === p.id : x.id === bestSafe.combo[i]!.id)));
      if (!swapped) continue;
      if (swapped.summary.score >= bestSafe.summary.score && RANK_ORDER[swapped.summary.rank] >= bestRank) {
        findings.push({
          check: 'B',
          code: 'risky_without_penalty',
          level: 'FAIL',
          caseId: scenario.id,
          key: makeKey('B', 'risky_without_penalty', scenario.id, p.id),
          location: `nemawashi.executiveQuestions[${q.id}].policies[${p.id}]`,
          message: `危険方針「${p.label}」に差し替えても、点数も rank も下がりません。`,
        });
      }
    }
  });
  return { examined: true, combos: combos.length };
}

export function checkScoringInvariants(
  scenarios: CaseScenario[],
  options: { scorer?: ProposalScorer } = {}
): SemanticCheckResult {
  const scorer = options.scorer ?? scoreProposalPlacement;
  const findings: SemanticFinding[] = [];
  let examined = 0;
  let combos = 0;
  const skipped: string[] = [];
  for (const scenario of scenarios) {
    const r = scenario.nemawashi ? checkNemawashiCase(scenario, findings) : checkProposalCase(scenario, findings, scorer);
    if (r.examined) examined += 1;
    else skipped.push(scenario.id);
    combos += r.combos;
  }
  return {
    findings,
    coverage: [
      {
        check: 'B',
        label: '採点不変条件',
        examined,
        total: scenarios.length,
        note: `全 ${combos} 構成を採点${skipped.length ? `／対象外: ${skipped.join(', ')}` : ''}（根回し案件は社長方針の組み合わせ）`,
      },
    ],
  };
}
