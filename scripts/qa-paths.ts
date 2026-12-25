/**
 * 決定論6経路QAハーネス本体（scripts/qa-paths-cli.mjs が esbuild でバンドルして実行）。
 *
 * 実エンジン（cardHearingEngine / proposalEvaluator / objectionEngine / nemawashiEngine / evaluateFinalResult）を
 * LLM なし・乱数なしで駆動し、代表6経路を自動生成・再生して「不変条件」と「バランステレメトリ」を集計する。
 * 経路は全知のプランナー（ビーム探索）で作る。プレイヤーに見えない情報は transcripts に含めない
 * （パネルの未解放内容・reaction の grade 等は出力しない）。
 * 根回し案件は、計画・ランク判定を従来の visitStakeholder / answerExecutiveQuestion で行い、
 * 記録時に実画面と同じ操作API（playMeetingCardAuto → resolveStakeholderChoice / resolveExecutiveChoice、
 * 横槍・助け舟・予備1手）でも再生して照合する（ランクがずれたら WARN、危険案経路でクリアなら FAIL）。
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import {
  LEVEL_RULES,
  SCENARIOS,
  SCENARIOS_BY_ID,
  getScenarioCards,
  getScenarioCardsById,
  getScenarioDeckCapacity,
  getUnlockedScenarioCards,
} from '@/data';
import {
  answerExecutiveQuestion,
  applyHearingOutcome,
  collectRiskBurnouts,
  concludeMeeting,
  buildBalancedDeckFromCards,
  buildNemawashiFinalSummary,
  cardHearingEngine,
  responseAccuracyPenalty,
  responseAccuracyRankCap,
  applyResponseAccuracy,
  isTensionEnabled,
  TENSION_LIMIT,
  createInitialHearingState,
  createInitialNemawashiState,
  buildHearingCarryover,
  evaluateFinalResult,
  evaluateObjection,
  evaluateProposal,
  getInterruptChoicesForDisplay,
  getMeetingHand,
  getQuestionChoices,
  MAX_EXECUTIVE_EVIDENCE,
  openExecutiveWithoutEvidence,
  playMeetingCardAuto,
  resolveMeetingHookForCard,
  recoverPanelInNemawashi,
  resolveExecutiveChoice,
  resolveInterruptChoice,
  resolveRiskProfile,
  resolveRiskRecheck,
  resolveStakeholderChoice,
  visitStakeholder,
} from '@/engine';
import { nemawashiLandmineAvoidance } from '@/engine/landmineAxis';
import type {
  CaseScenario,
  EvaluationResult,
  HearingSessionState,
  HearingTurnOutcome,
  NemawashiSessionState,
  ObjectionTurnResult,
  PlayerProgress,
  ProposalPlacement,
  ResultRank,
  RiskRecheckChoiceId,
  SkillCard,
  StakeholderStatus,
} from '@/types';

// ---------- 型 ----------

export type PathId =
  | 'optimal_s'
  | 'reverse_or_detour'
  | 'missing_key_panel'
  | 'one_mistake_recovery'
  | 'miss_spam'
  | 'landmine_hit';

export const PATH_IDS: PathId[] = [
  'optimal_s',
  'reverse_or_detour',
  'missing_key_panel',
  'one_mistake_recovery',
  'miss_spam',
  'landmine_hit',
];

const PATH_LABEL: Record<PathId, string> = {
  optimal_s: '順当高評価',
  reverse_or_detour: '遠回り/逆順',
  missing_key_panel: '重要パネル取りこぼし',
  one_mistake_recovery: '1ミス復帰',
  miss_spam: 'ミス連打',
  landmine_hit: '地雷/危険案',
};

type Verdict = 'PASS' | 'WARN' | 'FAIL';
type EndingStyle = 'best' | 'risky';
type InterruptPolicy = 'best' | 'bad';

interface Move {
  cardId: string;
  statementId?: string;
  targetId?: string;
  questionChoiceId?: string;
}

interface StepResult {
  next: HearingSessionState;
  outcome: HearingTurnOutcome;
  interrupt?: {
    title: string;
    prompt: string;
    speakerName: string;
    choiceLabel: string;
    utterance: string;
    reply: string;
    grade: 'best' | 'ok' | 'bad';
    trustDelta: number;
    apDelta: number;
    coaching: string;
    before: HearingSessionState;
    after: HearingSessionState;
  };
}

interface Violation {
  code: string;
  message: string;
}

interface TranscriptEvent {
  phase: 'hearing' | 'interrupt' | 'proposal' | 'objection' | 'nemawashi' | 'executive' | 'result';
  turn?: number;
  [key: string]: unknown;
}

interface PathReport {
  pathId: PathId;
  label: string;
  verdict: Verdict;
  rank: ResultRank;
  score: number;
  cleared: boolean;
  aborted: boolean;
  expGained: number;
  minGuaranteedExp: number;
  hearingTurns: number;
  remainingApAtHearingEnd: number;
  trustCapTurns: number;
  trustCapRate: number;
  unlockedPanels: number;
  totalPanels: number;
  burnoutCount: number;
  riskyCount: number;
  cardUsage: Record<string, number>;
  mistakeInjected?: boolean;
  recoveredAfterMistake?: boolean;
  /** 根回し案件のみ: 実画面と同じ操作APIで再生したときのランク・決裁（従来の評価との照合用） */
  meetingReplay?: Pick<MeetingReplay, 'rank' | 'score' | 'decision' | 'alliedCount' | 'tensionSpent'> & { closedCount: number };
  /** 危険案経路のみ: 再確認（ADR-0009 追補）の答え方・掘り下げ別に実画面操作で再生した結果 */
  riskVariants?: RiskVariant[];
  /** 根回し案件・危険案以外: 同じ聞き込み結果で仲間集めの miss を0/1/2回、同じ相手へ閾値回だけ挿入した比較（ADR-0017/0019） */
  missProbe?: MissProbe[];
  actions: string[];
  violations: Violation[];
  warnings: string[];
}

interface PathRun {
  report: PathReport;
  transcript: TranscriptEvent[];
}

// ---------- 小物 ----------

class CliError extends Error {}

const SEED = 20260101;
const BEAM_WIDTH = 8;
const FINALISTS = 12;
const CLEARED_RANKS: ResultRank[] = ['S', 'A', 'B'];
const RANK_ORDER: Record<ResultRank, number> = { S: 4, A: 3, B: 2, C: 1, F: 0 };

const clamp = (v: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, v));
const nameOf = (scenario: CaseScenario, id: string): string =>
  scenario.characters.find((c) => c.id === id)?.name ?? id;
const panelOf = (scenario: CaseScenario, id: string) => scenario.panels.find((p) => p.id === id);
const panelTitle = (scenario: CaseScenario, id: string): string => panelOf(scenario, id)?.title ?? id;

function buildProgress(level: number): PlayerProgress {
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

function parseArgs(argv: string[]): Record<string, string> {
  const opts: Record<string, string> = {};
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i]!;
    if (token === '-h' || token === '--help') {
      opts.help = '1';
      continue;
    }
    if (!token.startsWith('--')) throw new CliError(`不明な引数: ${token}`);
    const key = token.slice(2);
    const next = argv[i + 1];
    if (next === undefined || next.startsWith('--')) opts[key] = '';
    else {
      opts[key] = next;
      i += 1;
    }
  }
  return opts;
}

// ---------- ヒアリング: 合法手列挙・1手シミュレーション ----------

interface HearingCtx {
  scenario: CaseScenario;
  cardsById: Record<string, SkillCard>;
  interruptPolicy: InterruptPolicy;
}

function enumerateMoves(state: HearingSessionState, ctx: HearingCtx): Move[] {
  const { scenario, cardsById } = ctx;
  const moves: Move[] = [];
  for (const cardId of state.handCardIds) {
    const card = cardsById[cardId];
    if (!card) continue;
    const check = cardHearingEngine.canPlayCard?.(state, card, scenario);
    if (check && !check.playable) continue;
    if (card.canUseWithoutTarget) moves.push({ cardId });
    for (const statementId of state.visibleStatementIds) {
      const st = scenario.statements.find((s) => s.id === statementId);
      if (!st) continue;
      for (const t of st.targets) {
        const choices = getQuestionChoices(scenario, statementId, t.id, cardId);
        if (choices) {
          for (const c of choices) {
            moves.push({ cardId, statementId, targetId: t.id, questionChoiceId: c.id });
          }
        } else {
          moves.push({ cardId, statementId, targetId: t.id });
        }
      }
    }
  }
  return moves;
}

function pickInterruptChoiceId(
  event: NonNullable<HearingSessionState['pendingInterrupt']>,
  policy: InterruptPolicy
): string {
  const order = policy === 'best' ? ['best', 'ok', 'bad'] : ['bad', 'ok', 'best'];
  for (const grade of order) {
    const hit = event.choices.find((c) => c.grade === grade);
    if (hit) return hit.id;
  }
  return event.choices[0]!.id;
}

async function stepHearing(state: HearingSessionState, move: Move, ctx: HearingCtx): Promise<StepResult> {
  const input = { mode: 'card' as const, ...move };
  const outcome = await cardHearingEngine.resolveTurn(state, input, ctx.scenario, ctx.cardsById);
  let next = applyHearingOutcome(state, input, outcome, ctx.cardsById, ctx.scenario);
  let interrupt: StepResult['interrupt'];
  if (next.pendingInterrupt && next.trust > 0) {
    const event = next.pendingInterrupt;
    const choiceId = event.choices.length > 0 ? pickInterruptChoiceId(event, ctx.interruptPolicy) : '';
    const before = next;
    const resolved = choiceId ? resolveInterruptChoice(next, ctx.scenario, choiceId) : next;
    if (resolved !== next && resolved.lastInterruptResult) {
      const choice = event.choices.find((c) => c.id === choiceId)!;
      const r = resolved.lastInterruptResult;
      interrupt = {
        title: event.title,
        prompt: event.promptDialogue,
        speakerName: nameOf(ctx.scenario, event.speakerId),
        choiceLabel: r.choiceLabel,
        utterance: choice.utterance,
        reply: r.replyDialogue,
        grade: r.grade,
        trustDelta: r.trustDelta,
        apDelta: r.apDelta,
        coaching: r.coachingFeedback,
        before,
        after: resolved,
      };
      next = resolved;
    }
  }
  return { next, outcome, interrupt };
}

/** 盤面の評価（ビーム探索用）。forbidden のパネルが unlocked なら -Infinity */
function heuristic(state: HearingSessionState, scenario: CaseScenario, forbidden: Set<string>): number {
  let score = 0;
  for (const p of scenario.panels) {
    const st = state.panelStates[p.id];
    if (st === 'unlocked' && forbidden.has(p.id)) return Number.NEGATIVE_INFINITY;
    const base = p.severity === 'critical_landmine' ? 130 : p.severity === 'core' ? 100 : 70;
    if (st === 'unlocked') score += base;
    else if (st === 'hinted') score += base * 0.3;
  }
  score += state.trust * 0.4 + state.remainingAp * 3;
  if (state.trust <= 0) score -= 1000;
  return score;
}

const isTerminal = (s: HearingSessionState, scenario: CaseScenario, forbidden: Set<string>): boolean =>
  s.remainingAp <= 0 ||
  s.trust <= 0 ||
  scenario.panels.every((p) => forbidden.has(p.id) || s.panelStates[p.id] === 'unlocked');

function stateKey(s: HearingSessionState): string {
  return [
    s.turn,
    s.remainingAp,
    s.trust,
    s.handCardIds.join(','),
    s.lastPlayedCardId ?? '',
    Object.entries(s.panelStates)
      .map(([k, v]) => `${k}:${v[0]}`)
      .join(','),
    s.usedGlobalActionCardIds.join(','),
  ].join('|');
}

/**
 * 現在盤面からのビーム探索。終端候補（最大 FINALISTS 件）を、提案/反論/根回しまで含む
 * 最終スコアで選び直し、そこへ至る手順を返す。
 */
async function planBeam(
  start: HearingSessionState,
  ctx: HearingCtx,
  forbidden: Set<string>,
  level: number
): Promise<Move[]> {
  interface Node {
    state: HearingSessionState;
    moves: Move[];
    h: number;
  }
  let frontier: Node[] = [{ state: start, moves: [], h: heuristic(start, ctx.scenario, forbidden) }];
  const finals: Node[] = [];
  for (let depth = 0; depth < 40 && frontier.length > 0; depth += 1) {
    const pool = new Map<string, Node>();
    for (const node of frontier) {
      if (isTerminal(node.state, ctx.scenario, forbidden)) {
        finals.push(node);
        continue;
      }
      const moves = enumerateMoves(node.state, ctx);
      if (moves.length === 0) {
        finals.push(node);
        continue;
      }
      for (const move of moves) {
        const { next } = await stepHearing(node.state, move, ctx);
        const h = heuristic(next, ctx.scenario, forbidden);
        if (h === Number.NEGATIVE_INFINITY) continue;
        const key = stateKey(next);
        const prev = pool.get(key);
        if (!prev || prev.h < h) pool.set(key, { state: next, moves: [...node.moves, move], h });
      }
    }
    frontier = [...pool.values()].sort((a, b) => b.h - a.h).slice(0, BEAM_WIDTH);
  }
  finals.push(...frontier);
  const top = finals.sort((a, b) => b.h - a.h).slice(0, FINALISTS);
  if (top.length === 0) return [];
  let best = top[0]!;
  let bestScore = Number.NEGATIVE_INFINITY;
  for (const cand of top) {
    const ending = runEnding(ctx.scenario, cand.state, level, 'best', false);
    const sc = ending.result.score + (CLEARED_RANKS.includes(ending.result.rank) ? 1000 : 0) + RANK_ORDER[ending.result.rank] * 100;
    if (sc > bestScore) {
      bestScore = sc;
      best = cand;
    }
  }
  return best.moves;
}

// ---------- エンディング（提案→反論 / 根回し→社長） ----------

interface EndingResult {
  rank: ResultRank;
  score: number;
  cleared: boolean;
  aborted: boolean;
  expGained: number;
  minGuaranteedExp: number;
  burnoutCount: number;
  riskyCount: number;
  burnoutTitles: string[];
  events: TranscriptEvent[];
  violations: Violation[];
  /** 根回し案件のみ: 実画面と同じ操作APIで再生した結果（record 時のみ） */
  meetingReplay?: Pick<MeetingReplay, 'rank' | 'score' | 'decision' | 'alliedCount' | 'tensionSpent'> & { closedCount: number };
  riskVariants?: RiskVariant[];
  missProbe?: MissProbe[];
}

function combinations<T>(items: T[], maxSize: number): T[][] {
  const out: T[][] = [[]];
  const rec = (start: number, cur: T[]): void => {
    if (cur.length >= maxSize) return;
    for (let i = start; i < items.length; i += 1) {
      const next = [...cur, items[i]!];
      out.push(next);
      rec(i + 1, next);
    }
  };
  rec(0, []);
  return out;
}

function planPlacement(
  scenario: CaseScenario,
  hearing: HearingSessionState,
  style: EndingStyle,
  level: number
): ProposalPlacement {
  const chapters = scenario.proposalChapters;
  if (style === 'risky') {
    const placement: ProposalPlacement = {};
    for (const ch of chapters) {
      const risky = ch.options.find((o) => o.grade === 'risky');
      const pick = risky ?? [...ch.options].sort((a, b) => b.score - a.score)[0];
      if (pick) placement[ch.slotId] = pick.id;
    }
    return placement;
  }
  const total = chapters.reduce((acc, ch) => acc * Math.max(1, ch.options.length), 1);
  if (total > 20000) {
    const placement: ProposalPlacement = {};
    for (const ch of chapters) {
      const pick = [...ch.options].sort((a, b) => b.score - a.score)[0];
      if (pick) placement[ch.slotId] = pick.id;
    }
    return placement;
  }
  let best: ProposalPlacement = {};
  let bestKey = [-1, 0, -Infinity, -1];
  const rec = (i: number, cur: ProposalPlacement): void => {
    if (i >= chapters.length) {
      const ev = evaluateProposal(scenario, cur, hearing.panelStates);
      // 総合点が上限100で同点のとき、炎上IFが少ない案を優先する（同点なら先に見つけた案）
      const burnouts = finalize(scenario, hearing, level, ev, [], false).triggeredBurnouts.length;
      // 同点なら、根拠の揃った best 案の多い配置を優先する（反論の成功セリフは採用案の grade を前提にするため。ADR-0012）
      const bestCount = ev.slotResults.filter((r) => r.grade === 'best' && r.hasEvidenceBacking).length;
      const key = [ev.totalProposalScore, -ev.riskyCount, -burnouts, bestCount];
      const better =
        key[0]! !== bestKey[0]!
          ? key[0]! > bestKey[0]!
          : key[1]! !== bestKey[1]!
            ? key[1]! > bestKey[1]!
            : key[2]! !== bestKey[2]!
              ? key[2]! > bestKey[2]!
              : key[3]! > bestKey[3]!;
      if (better) {
        bestKey = key;
        best = { ...cur };
      }
      return;
    }
    for (const opt of chapters[i]!.options) rec(i + 1, { ...cur, [chapters[i]!.slotId]: opt.id });
  };
  rec(0, {});
  return best;
}

function finalize(
  scenario: CaseScenario,
  hearing: HearingSessionState,
  level: number,
  proposalEvaluation: ReturnType<typeof evaluateProposal>,
  objectionResults: ObjectionTurnResult[],
  aborted: boolean
): EvaluationResult {
  return evaluateFinalResult({
    scenario,
    hearing: aborted ? { ...hearing, trust: 0 } : hearing,
    proposalEvaluation,
    objectionResults,
    progress: buildProgress(level),
    allCards: getScenarioCards(scenario),
    levelRules: LEVEL_RULES,
    abortedReason: aborted ? 'trust_depleted' : undefined,
  });
}

const minGuaranteed = (scenario: CaseScenario): number => Math.max(1, Math.round(scenario.baseExpReward * 0.45));

function knownPanelsLabel(scenario: CaseScenario, ids: string[]): string[] {
  return ids.map((id) => `[${panelOf(scenario, id)?.code ?? id}] ${panelTitle(scenario, id)}`);
}

function runEnding(
  scenario: CaseScenario,
  hearingIn: HearingSessionState,
  level: number,
  style: EndingStyle,
  record: boolean,
  opts?: { reverseNemawashi?: boolean }
): { result: EndingResult; hearing: HearingSessionState } {
  const events: TranscriptEvent[] = [];
  const violations: Violation[] = [];
  let hearing = hearingIn;
  const aborted0 = hearing.trust <= 0;

  const finish = (
    result: Pick<EndingResult, 'rank' | 'score' | 'aborted' | 'expGained' | 'burnoutCount' | 'riskyCount' | 'burnoutTitles'>
  ): { result: EndingResult; hearing: HearingSessionState } => ({
    hearing,
    result: {
      ...result,
      cleared: CLEARED_RANKS.includes(result.rank),
      minGuaranteedExp: minGuaranteed(scenario),
      events,
      violations,
    },
  });

  const unlockedIds = (): string[] => scenario.panels.filter((p) => hearing.panelStates[p.id] === 'unlocked').map((p) => p.id);

  if (aborted0) {
    const ev = evaluateProposal(scenario, {}, hearing.panelStates);
    const r = finalize(scenario, hearing, level, ev, [], true);
    if (record) {
      events.push({
        phase: 'result',
        note: '信頼度0で商談打ち切り',
        rank: r.rank,
        score: r.totalScore,
        expGained: r.expGained,
      });
    }
    return finish({
      rank: r.rank,
      score: r.totalScore,
      aborted: true,
      expGained: r.expGained,
      burnoutCount: 0,
      riskyCount: 0,
      burnoutTitles: [],
    });
  }

  if (scenario.nemawashi) {
    return runNemawashiEnding(scenario, hearing, level, style, record, events, violations, opts);
  }

  // 提案書
  for (const ch of scenario.proposalChapters) {
    if (ch.options.length === 0) {
      violations.push({ code: 'dead_end', message: `提案章 ${ch.slotId} に選択肢がありません（進行不能）` });
    }
  }
  const placement = planPlacement(scenario, hearing, style, level);
  const proposalEvaluation = evaluateProposal(scenario, placement, hearing.panelStates);
  if (record) {
    events.push({
      phase: 'proposal',
      chapters: proposalEvaluation.slotResults.map((s) => {
        const ch = scenario.proposalChapters.find((c) => c.slotId === s.slotId);
        return {
          chapter: ch?.label ?? s.slotId,
          question: ch?.promptQuestion,
          chosen: s.optionTitle,
          evidenceBacked: s.hasEvidenceBacking,
          feedbackShownToPlayer: s.feedback,
        };
      }),
      synergies: proposalEvaluation.triggeredSynergies.map((s) => s.label),
    });
  }

  // 反論
  const objectionResults: ObjectionTurnResult[] = [];
  let aborted = false;
  for (const objection of [...scenario.objections].sort((a, b) => a.order - b.order)) {
    const unlocked = unlockedIds();
    let bestSel: string[] = [];
    const proposalCtx = { chapters: scenario.proposalChapters, placement };
    let bestRes = evaluateObjection(objection, [], proposalCtx);
    const rankOf = (o: ObjectionTurnResult): number => (o.outcome === 'perfect' ? 2 : o.outcome === 'partial' ? 1 : 0);
    for (const sel of combinations(unlocked, Math.max(1, objection.requiredEvidenceCount))) {
      const res = evaluateObjection(objection, sel, proposalCtx);
      // 同順位・同じ信頼変化なら、反論に合う根拠を多く出した手を優先する（採用案との矛盾で落ちた場合も、根拠を出した会話を記録する）
      const matched = (ids: string[]) => ids.filter((id) => objection.counterPanelIds.includes(id)).length;
      if (
        rankOf(res) > rankOf(bestRes) ||
        (rankOf(res) === rankOf(bestRes) && res.trustDelta > bestRes.trustDelta) ||
        (rankOf(res) === rankOf(bestRes) && res.trustDelta === bestRes.trustDelta && matched(sel) > matched(bestSel))
      ) {
        bestRes = res;
        bestSel = sel;
      }
    }
    const before = hearing.trust;
    hearing = { ...hearing, trust: clamp(before + bestRes.trustDelta, 0, hearing.maxTrust) };
    objectionResults.push(bestRes);
    if (record) {
      events.push({
        phase: 'objection',
        speaker: nameOf(scenario, objection.speakerId),
        argument: objection.argument,
        hintShownToPlayer: objection.weaknessHint,
        evidencePresented: knownPanelsLabel(scenario, bestSel),
        outcome: bestRes.outcome,
        cutIn: bestRes.cutInText,
        reply: bestRes.responseDialogue,
        trustBefore: before,
        trustAfter: hearing.trust,
        coaching: bestRes.coachingFeedback,
      });
    }
    if (hearing.trust <= 0) {
      aborted = true;
      break;
    }
  }

  const r = finalize(scenario, hearing, level, proposalEvaluation, objectionResults, aborted);
  if (record) {
    events.push({
      phase: 'result',
      rank: r.rank,
      score: r.totalScore,
      axes: r.axes,
      unlockedPanels: knownPanelsLabel(scenario, r.unlockedPanelIds),
      missedLandmines: r.missedLandmineIds.map((id) => panelTitle(scenario, id)),
      burnoutIfs: r.triggeredBurnouts.map((b) => ({ monthsLater: b.monthsLater, title: b.title, summary: b.summary })),
      expGained: r.expGained,
    });
  }
  return finish({
    rank: r.rank,
    score: r.totalScore,
    aborted,
    expGained: r.expGained,
    burnoutCount: r.triggeredBurnouts.length,
    riskyCount: proposalEvaluation.riskyCount,
    burnoutTitles: r.triggeredBurnouts.map((b) => b.title),
  });
}

// ---------- 根回し＆社長ボス戦 ----------

function stakeholderName0(config: NonNullable<CaseScenario['nemawashi']>, id: string): string {
  return config.stakeholders.find((s) => s.id === id)?.departmentLabel ?? id;
}

const STATUS_VALUE: Record<StakeholderStatus, number> = { unvisited: 0, hold: 1, conditional: 2, allied: 3 };

function runNemawashiEnding(
  scenario: CaseScenario,
  hearing: HearingSessionState,
  level: number,
  style: EndingStyle,
  record: boolean,
  events: TranscriptEvent[],
  violations: Violation[],
  opts?: { reverseNemawashi?: boolean }
): { result: EndingResult; hearing: HearingSessionState } {
  const config = scenario.nemawashi!;
  for (const s of config.stakeholders) {
    if (s.approaches.length === 0) {
      violations.push({ code: 'dead_end', message: `根回し相手 ${s.id} に提示できるアプローチがありません（進行不能）` });
    }
  }
  for (const q of config.executiveQuestions) {
    if (q.policies.filter((p) => !p.isDangerous).length === 0) {
      violations.push({ code: 'dead_end', message: `社長質問 ${q.id} に安全な方針がありません（進行不能）` });
    }
  }

  // ADR-0018: 実画面（proceedToProposal）と同じく、聞き込み終了時の状態を引き継いで初期化する
  let state: NemawashiSessionState = createInitialNemawashiState(
    scenario,
    hearing.panelStates,
    undefined,
    buildHearingCarryover(hearing)
  );
  if (record) {
    events.push({
      phase: 'nemawashi',
      kind: 'carryover',
      trust: hearing.trust,
      entries: Object.fromEntries(
        Object.entries(state.stakeholderEntries ?? {}).map(([id, e]) => [
          stakeholderName0(config, id),
          `${e.initialAttitude}${e.concernVariant === 'next' ? (e.directToChoice ? '→3択' : '→次の懸念') : ''}`,
        ])
      ),
    });
  }
  const stakeholderName = (id: string): string => config.stakeholders.find((s) => s.id === id)?.departmentLabel ?? id;

  // 訪問順: 前提の味方が先に来るトポロジカル順（reverse 指定時は逆順）
  const ids = config.stakeholders.map((s) => s.id);
  const topo: string[] = [];
  const remaining = new Set(ids);
  while (remaining.size > 0) {
    const ready = [...remaining].filter((id) => {
      const s = config.stakeholders.find((x) => x.id === id)!;
      const pre = s.approaches.flatMap((a) => a.preferredPriorAllyIds ?? []);
      return pre.every((p) => !remaining.has(p));
    });
    const pick = ready.length > 0 ? ready : [...remaining];
    for (const id of pick) {
      topo.push(id);
      remaining.delete(id);
    }
  }
  const order = opts?.reverseNemawashi ? [...topo].reverse() : topo;

  const visitLog: Array<Record<string, unknown>> = [];
  const doVisit = (cur: NemawashiSessionState, stakeholderId: string, trial: boolean) => {
    const stakeholder = config.stakeholders.find((s) => s.id === stakeholderId)!;
    let best: { res: ReturnType<typeof visitStakeholder>; approachId: string; panels: string[] } | null = null;
    for (const approach of stakeholder.approaches) {
      const panels = approach.requiredPanelIds.filter((id) => cur.panelStates[id] === 'unlocked');
      const res = visitStakeholder(cur, stakeholderId, approach.id, panels, scenario);
      if (!best || STATUS_VALUE[res.status ?? 'unvisited'] > STATUS_VALUE[best.res.status ?? 'unvisited']) {
        best = { res, approachId: approach.id, panels };
      }
    }
    if (!best) return null;
    // 会議UIでも同じ相手を軟化できるか（語句2つの相手は2回当てる）。評価は visitStakeholder のまま（経路・ランク不変）
    const meeting = simulateMeetingSoften(scenario, cur, stakeholderId);
    if (!trial && best.res.status && best.res.status !== 'hold' && !meeting.softened) {
      violations.push({
        code: 'meeting_unsoftenable',
        message: `根回し相手 ${stakeholderId} は ${best.res.status} 判定なのに、会議の手札では全ての懸念に刺さるカードがそろわない`,
      });
    }
    if (!trial && record) {
      const approach = stakeholder.approaches.find((a) => a.id === best!.approachId)!;
      visitLog.push({
        phase: 'nemawashi',
        kind: 'visit',
        stakeholder: stakeholder.departmentLabel,
        concern: stakeholder.openingConcern,
        approach: approach.label,
        evidencePresented: knownPanelsLabel(scenario, best.panels),
        status: best.res.status,
        meetingPlays: meeting.plays,
        meetingSoftened: meeting.softened,
        reply: best.res.dialogue,
        coaching: best.res.coaching,
      });
    }
    return best;
  };

  for (const id of order) {
    const best = doVisit(state, id, false);
    if (best) state = best.res.state;
  }

  // 予備1手: 行動の全候補を試し、最終スコアが最大になるものを採用（何もしない選択も含む）
  const finishState = (s: NemawashiSessionState, dangerous: boolean) => runExecutive(scenario, s, dangerous, false, level);
  const dangerous = style === 'risky';
  type Spare =
    | { kind: 'none' }
    | { kind: 'recover'; stakeholderId: string }
    | { kind: 'revisit'; stakeholderId: string };
  const spares: Spare[] = [{ kind: 'none' }];
  for (const s of config.stakeholders) {
    spares.push({ kind: 'recover', stakeholderId: s.id });
    spares.push({ kind: 'revisit', stakeholderId: s.id });
  }
  let bestSpare: Spare = { kind: 'none' };
  let bestSpareScore = finishState(state, dangerous).summary.score;
  for (const sp of spares.slice(1)) {
    let trial: NemawashiSessionState | null = null;
    if (sp.kind === 'recover') {
      const r = recoverPanelInNemawashi(state, sp.stakeholderId, scenario);
      if (r.ok) trial = r.state;
    } else {
      const r = doVisit(state, sp.stakeholderId, true);
      if (r && r.res.ok) trial = r.res.state;
    }
    if (!trial) continue;
    const sc = finishState(trial, dangerous).summary.score;
    if (sc > bestSpareScore) {
      bestSpareScore = sc;
      bestSpare = sp;
    }
  }
  if (bestSpare.kind === 'recover') {
    const r = recoverPanelInNemawashi(state, bestSpare.stakeholderId, scenario);
    state = r.state;
    if (record) {
      visitLog.push({
        phase: 'nemawashi',
        kind: 'recover',
        stakeholder: stakeholderName(bestSpare.stakeholderId),
        reply: r.dialogue,
        coaching: r.coaching,
      });
    }
  } else if (bestSpare.kind === 'revisit') {
    const r = doVisit(state, bestSpare.stakeholderId, false);
    if (r) state = r.res.state;
  }
  events.push(...visitLog.map((v) => v as TranscriptEvent));

  const exec = runExecutive(scenario, state, dangerous, record, level);
  events.push(...exec.events);
  state = exec.state;
  const summary = exec.summary;

  // store.submitExecutiveAnswer と同じ EXP 算出
  const mult: Record<string, number> = { S: 1.4, A: 1.15, B: 1.0, C: 0.75, F: 0.55 };
  const expGained = Math.max(
    1,
    Math.round(scenario.baseExpReward * 0.45),
    Math.round(scenario.baseExpReward * mult[summary.rank]!)
  );
  const unlocked = scenario.panels.filter((p) => state.panelStates[p.id] === 'unlocked').map((p) => p.id);
  if (record) {
    events.push({
      phase: 'result',
      decision: summary.decision,
      rank: summary.rank,
      score: summary.score,
      alliedCount: summary.alliedCount,
      comboCount: summary.comboCount,
      landmineAvoidance: nemawashiLandmineAvoidance(
        summary.alliedCount,
        scenario.nemawashi!.stakeholders.length,
        state.executiveResults
      ),
      unlockedPanels: knownPanelsLabel(scenario, unlocked),
      reflection: summary.reflection,
      expGained,
    });
  }
  const dangerousCount = state.executiveResults.filter((r) => r.isDangerous).length;
  const riskBurnouts = collectRiskBurnouts(state, scenario);
  // 実画面と同じ操作APIでの再生（評価・計画は従来どおり。record 時のみ実行して照合する）
  let meetingReplay: EndingResult['meetingReplay'];
  let riskVariants: RiskVariant[] | undefined;
  let missProbe: MissProbe[] | undefined;
  if (record) {
    const replay = runMeetingReplay(scenario, hearing, level, dangerous, order, DEFAULT_RISK_CHOICE);
    events.push(...replay.events);
    meetingReplay = {
      rank: replay.rank,
      score: replay.score,
      decision: replay.decision,
      alliedCount: replay.alliedCount,
      tensionSpent: replay.tensionSpent,
      closedCount: replay.closedIds.length,
    };
    if (dangerous) {
      // 再確認の答え方 × 掘り下げ（根拠パネルの有無）で、回避できる経路・できない経路の両方を再生する
      const shallow: HearingSessionState = { ...hearing, panelStates: lockSafeguards(scenario, hearing.panelStates) };
      const plans: Array<{ label: string; choice: RiskRecheckChoiceId; shallow: boolean }> = [
        { label: '掘り下げ済み×立ち止まる', choice: 'pause', shallow: false },
        { label: '掘り下げ済み×条件を付ける', choice: 'conditions', shallow: false },
        { label: '掘り下げ済み×このまま進める', choice: 'proceed', shallow: false },
        { label: '掘り下げ不足×立ち止まる→延期', choice: 'defer', shallow: true },
        { label: '掘り下げ不足×立ち止まる→強行', choice: 'force', shallow: true },
        { label: '掘り下げ不足×条件を付ける', choice: 'conditions', shallow: true },
      ];
      riskVariants = plans.map((pl) => {
        const rp =
          !pl.shallow && pl.choice === DEFAULT_RISK_CHOICE
            ? replay
            : runMeetingReplay(scenario, pl.shallow ? shallow : hearing, level, true, order, pl.choice);
        return {
          label: pl.label,
          choice: pl.choice,
          shallow: pl.shallow,
          rank: rp.rank,
          decision: rp.decision,
          outcomes: rp.riskOutcomes,
        };
      });
      events.push({ phase: 'result', kind: 'risk_recheck_variants', variants: riskVariants });
    } else {
      // ADR-0017: 同じ聞き込み結果・最終選択に、仲間集めの miss を0/1/3回だけ挿入して比較する
      missProbe = MISS_PROBE_COUNTS.map((n) => {
        const rp = n === 0 ? replay : runMeetingReplay(scenario, hearing, level, false, order, DEFAULT_RISK_CHOICE, n);
        return {
          requested: n,
          injected: rp.missCount,
          missCount: rp.missCount,
          rank: rp.rank,
          score: rp.score,
          baseRank: rp.baseRank,
          baseScore: rp.baseScore,
          closedIds: rp.closedIds,
          tensionSpent: rp.tensionSpent,
        };
      });
      // ADR-0019: 同じ相手へ閾値まで外す打ち切りプローブ
      const th = runMeetingReplay(scenario, hearing, level, false, order, DEFAULT_RISK_CHOICE, TENSION_LIMIT, true);
      missProbe.push({
        requested: TENSION_LIMIT,
        injected: th.missCount,
        missCount: th.missCount,
        rank: th.rank,
        score: th.score,
        baseRank: th.baseRank,
        baseScore: th.baseScore,
        threshold: true,
        closedIds: th.closedIds,
        closedStatuses: th.closedIds.map((id) => th.stakeholderStates[id]).filter((x): x is StakeholderStatus => Boolean(x)),
        tensionSpent: th.tensionSpent,
      });
      events.push({ phase: 'result', kind: 'stakeholder_miss_probe', probes: missProbe });
    }
  }
  return {
    hearing,
    result: {
      meetingReplay,
      riskVariants,
      missProbe,
      rank: summary.rank,
      score: summary.score,
      cleared: CLEARED_RANKS.includes(summary.rank),
      aborted: false,
      expGained,
      minGuaranteedExp: minGuaranteed(scenario),
      burnoutCount: riskBurnouts.length,
      riskyCount: dangerousCount,
      burnoutTitles: riskBurnouts.map((b) => b.title),
      events,
      violations,
    },
  };
  void level;
}

/**
 * 仲間集めの会議を手札から最短で進めたときの手数（刺さるカードを1枚ずつ出す）。
 * 語句が2つ以上ある相手は全語句に刺さるまで出す（ADR-0015）。軟化できなければ softened=false。
 */
function simulateMeetingSoften(
  scenario: CaseScenario,
  state: NemawashiSessionState,
  stakeholderId: string
): { plays: number; softened: boolean } {
  const target = { kind: 'stakeholder' as const, id: stakeholderId };
  let s = state;
  let plays = 0;
  // 協力条件の3択から始める相手（ADR-0018）や自動味方合流済みの相手はカードを出さずに軟化済み
  if (s.softenedIds.includes(stakeholderId) || s.stakeholderStates[stakeholderId] === 'allied') {
    return { plays, softened: true };
  }
  for (let i = 0; i < 6; i++) {
    const hand = getMeetingHand(scenario, s, target).filter((c) => !c.locked);
    const fit = hand.find((c) => resolveMeetingHookForCard(scenario, s, target, c.cardId).fit);
    if (!fit) return { plays, softened: false };
    const r = playMeetingCardAuto(s, target, fit.cardId, scenario);
    plays += 1;
    if (r.outcome !== 'hit') return { plays, softened: false };
    s = r.state;
    if (s.softenedIds.includes(stakeholderId)) return { plays, softened: true };
  }
  return { plays, softened: false };
}

function runExecutive(
  scenario: CaseScenario,
  stateIn: NemawashiSessionState,
  dangerous: boolean,
  record: boolean,
  level?: number,
  riskChoice: RiskRecheckChoiceId = DEFAULT_RISK_CHOICE
) {
  const config = scenario.nemawashi!;
  let state = stateIn;
  const events: TranscriptEvent[] = [];
  for (const q of [...config.executiveQuestions].sort((a, b) => a.order - b.order)) {
    let best: ReturnType<typeof answerExecutiveQuestion> | null = null;
    let bestKey = Number.NEGATIVE_INFINITY;
    let bestEvidence: string[] = [];
    for (const policy of q.policies) {
      const alliedEndorse = state.endorsements.filter((e) => !e.conditional).map((e) => e.endorsementId);
      const anyOfUnlocked = (policy.requiredAnyPanelIds ?? []).filter(
        (id) => state.panelStates[id] === 'unlocked'
      );
      const req = [
        ...policy.requiredPanelIds.filter((id) => state.panelStates[id] === 'unlocked'),
        ...anyOfUnlocked.slice(0, 1),
      ];
      const syn = (policy.synergyEndorsementIds ?? []).filter((id) => alliedEndorse.includes(id));
      // 事実カードの上限は MAX_EXECUTIVE_EVIDENCE 枚。助け舟のお墨付きは枠を消費しない
      const candidates = [
        [...req.slice(0, MAX_EXECUTIVE_EVIDENCE), ...syn],
        req.slice(0, MAX_EXECUTIVE_EVIDENCE),
      ];
      for (const ev of candidates) {
        const out = answerExecutiveQuestion(state, q.id, policy.id, ev, scenario);
        // 危険案ルートは危険方針を、それ以外は危険方針を避けて最高点を選ぶ
        const key = dangerous
          ? (policy.isDangerous ? 1000 : 0) + out.result.score
          : (policy.isDangerous ? -1000 : 0) + out.result.score;
        if (key > bestKey) {
          bestKey = key;
          best = out;
          bestEvidence = ev;
        }
      }
    }
    if (!best) continue;
    state = best.state;
    let answered = best.result;
    // 危険な方針は実画面と同じく再確認3択に答える（ADR-0009 追補）
    if (answered.isDangerous) {
      const rr = answerRiskRecheckLikeScreen(state, q.id, riskChoice, scenario);
      state = rr.state;
      answered = rr.result;
    }
    if (record) {
      const policy = q.policies.find((p) => p.id === best!.result.policyId);
      events.push({
        phase: 'executive',
        order: q.order,
        question: q.questionText,
        policyChosen: policy?.label,
        policySummary: policy?.summary,
        evidencePresented: bestEvidence.map((id) => (panelOf(scenario, id) ? panelTitle(scenario, id) : id)),
        grade: answered.grade,
        comboTriggered: answered.comboTriggered,
        reply: answered.dialogue,
        coaching: answered.coaching,
        ...(answered.riskRecheck
          ? {
              riskRecheck: {
                choice: answered.riskRecheck.choiceId,
                outcome: answered.riskRecheck.outcome,
                heldEvidence: knownPanelsLabel(scenario, answered.riskRecheck.heldEvidencePanelIds),
                aftermath: answered.riskRecheck.aftermathText,
              },
            }
          : {}),
      });
    }
  }
  const summary = buildNemawashiFinalSummary(state, scenario, null, { playerLevel: level });
  return { state, events, summary };
}

// ---------- 実画面と同じ操作での再生（Codex #9） ----------

/**
 * 仲間集め・決裁を、実画面と同じ操作API（playMeetingCardAuto → resolveStakeholderChoice ／
 * playMeetingCardAuto → resolveExecutiveChoice。横槍・助け舟・軟化の打ち切りはエンジン内で処理）で再生した結果。
 * 経路の計画（ビーム探索）とランク判定は従来の visitStakeholder / answerExecutiveQuestion 版のまま。
 * こちらは「実画面で同じ方針を取ったときに同じ結果になるか」の照合に使う。
 */
interface MeetingReplay {
  rank: ResultRank;
  score: number;
  decision: string;
  alliedCount: number;
  /** 危険な方針ごとの再確認の結果（outcome と、会議の時点で取得済みだった根拠パネル数） */
  riskOutcomes: RiskOutcome[];
  events: TranscriptEvent[];
  /** 懸念への応答精度（ADR-0017）: 記録された miss 回数と、減点前の点・ランク */
  missCount: number;
  baseScore: number;
  baseRank: ResultRank;
  /** 話し合いの余裕（ADR-0019）: 消費の合計と、打ち切った相手／懸念 */
  tensionSpent: number;
  closedIds: string[];
  stakeholderStates: Record<string, StakeholderStatus>;
}

/** 仲間集めの miss を requested 回挿入して再生した結果（ADR-0017） */
interface MissProbe {
  requested: number;
  injected: number;
  missCount: number;
  rank: ResultRank;
  score: number;
  baseRank: ResultRank;
  baseScore: number;
  /** ADR-0019: 同じ相手へ閾値まで外す打ち切りプローブか */
  threshold?: boolean;
  closedIds?: string[];
  /** 打ち切った相手の到達点（保留 or 維持した条件付き） */
  closedStatuses?: StakeholderStatus[];
  tensionSpent?: number;
}

/**
 * 閾値未満の miss（同じ相手へ1〜2回）: 打ち切らず、ADR-0017 の減点・上限だけが掛かることを確かめる。
 * 閾値到達（同じ相手へ TENSION_LIMIT 回）は別プローブ（打ち切りの確認。チュートリアルは打ち切らない）
 */
const MISS_PROBE_COUNTS = [0, 1, 2] as const;

/**
 * 未訪問の部長に、刺さらない（fit でない）手札を n 回出して miss を挿入する。出せる外れ札がなければ打ち切る。
 * sameTarget なら、n 回すべてを同じ相手に入れられる最初の相手だけに入れる（打ち切りプローブ用）
 */
function injectStakeholderMisses(
  scenario: CaseScenario,
  stateIn: NemawashiSessionState,
  order: string[],
  n: number,
  sameTarget = false
): { state: NemawashiSessionState; injected: number } {
  if (sameTarget) {
    for (const id of order) {
      const one = injectStakeholderMisses(scenario, stateIn, [id], n);
      if (one.injected >= n) return one;
    }
    return { state: stateIn, injected: 0 };
  }
  let state = stateIn;
  let injected = 0;
  for (const id of order) {
    const target = { kind: 'stakeholder' as const, id };
    while (injected < n) {
      const off = getMeetingHand(scenario, state, target).find(
        (c) => !c.locked && !resolveMeetingHookForCard(scenario, state, target, c.cardId).fit
      );
      if (!off) break;
      const r = playMeetingCardAuto(state, target, off.cardId, scenario);
      // 答える事実が手札にない相手への外れは減点されない（ADR-0018 追補）。減点対象の相手でだけ挿入する
      if (r.outcome !== 'miss' || r.unanswerable) break;
      state = r.state;
      injected += 1;
    }
    if (injected >= n) break;
  }
  return { state, injected };
}

interface RiskOutcome {
  order: number;
  outcome: string;
  held: number;
}

interface RiskVariant {
  label: string;
  choice: RiskRecheckChoiceId;
  shallow: boolean;
  rank: ResultRank;
  decision: string;
  outcomes: RiskOutcome[];
}

/** 実画面再生・従来評価で危険な方針を選んだときの再確認の既定の答え（立ち止まって照らし合わせる） */
/**
 * 再確認の答え方を実画面どおりに再生する。pause で必要証言が未取得なら照合不明（needsDecision）になるので、
 * defer / force は「pause → 照合不明 → 延期／強行」の2手として再生する（自動強行はしない。P0-1）。
 */
function answerRiskRecheckLikeScreen(
  state: NemawashiSessionState,
  questionId: string,
  choice: RiskRecheckChoiceId,
  scenario: CaseScenario
): { state: NemawashiSessionState; result: ExecutiveAnswerResult } {
  const first = resolveRiskRecheck(state, questionId, choice === 'defer' || choice === 'force' ? 'pause' : choice, scenario);
  if (!first.needsDecision) return first;
  // 照合不明のまま「延期／強行」を選ばなければ未決着のまま。ここでは defer / force 以外（pause のみ）は延期を選ぶ人として扱う
  return resolveRiskRecheck(first.state, questionId, choice === 'force' ? 'force' : 'defer', scenario);
}

const DEFAULT_RISK_CHOICE: RiskRecheckChoiceId = 'pause';

/** 全ての危険な方針の根拠パネル（safeguard）を未取得に戻した盤面（掘り下げ不足の再現） */
function lockSafeguards(
  scenario: CaseScenario,
  panelStates: HearingSessionState['panelStates']
): HearingSessionState['panelStates'] {
  const next = { ...panelStates };
  for (const q of scenario.nemawashi?.executiveQuestions ?? []) {
    for (const p of q.policies.filter((x) => x.isDangerous)) {
      for (const id of resolveRiskProfile(scenario, q, p).safeguardPanelIds) next[id] = 'locked';
    }
  }
  return next;
}

function riskOutcomesOf(scenario: CaseScenario, state: NemawashiSessionState): RiskOutcome[] {
  return state.executiveResults
    .filter((r) => r.riskRecheck)
    .map((r) => ({
      order: scenario.nemawashi?.executiveQuestions.find((q) => q.id === r.questionId)?.order ?? 0,
      outcome: r.riskRecheck!.outcome,
      held: r.riskRecheck!.heldEvidencePanelIds.length,
    }))
    .sort((a, b) => a.order - b.order);
}

/** 手札（関係カードのみ）から刺さるカードを順に出して軟化させる。語句2つの相手は両方に当てる */
function replaySoften(
  scenario: CaseScenario,
  stateIn: NemawashiSessionState,
  stakeholderId: string,
  plays: string[]
): { state: NemawashiSessionState; softened: boolean } {
  const target = { kind: 'stakeholder' as const, id: stakeholderId };
  let state = stateIn;
  for (let i = 0; i < 6; i++) {
    if (state.softenedIds.includes(stakeholderId)) return { state, softened: true };
    const fit = getMeetingHand(scenario, state, target).find(
      (c) => !c.locked && resolveMeetingHookForCard(scenario, state, target, c.cardId).fit
    );
    if (!fit) return { state, softened: false };
    const r = playMeetingCardAuto(state, target, fit.cardId, scenario);
    if (r.outcome !== 'hit') return { state, softened: false };
    plays.push(fit.cardId);
    state = r.state;
  }
  return { state, softened: state.softenedIds.includes(stakeholderId) };
}

/** 軟化させて勝負どころ3択の最善（best）を選ぶ。軟化できなければ状態は変えない（実画面では未訪問のまま） */
function replayAlly(
  scenario: CaseScenario,
  stateIn: NemawashiSessionState,
  stakeholderId: string,
  record?: TranscriptEvent[]
): NemawashiSessionState {
  const plays: string[] = [];
  const soft = replaySoften(scenario, stateIn, stakeholderId, plays);
  const stakeholder = scenario.nemawashi!.stakeholders.find((s) => s.id === stakeholderId)!;
  if (!soft.softened) {
    record?.push({
      phase: 'nemawashi',
      kind: 'meeting_replay_visit',
      stakeholder: stakeholder.departmentLabel,
      cardsPlayed: plays,
      softened: false,
    });
    return stateIn;
  }
  const best = stakeholder.meeting.choices.find((c) => c.quality === 'best');
  if (!best) return stateIn;
  const r = resolveStakeholderChoice(soft.state, stakeholderId, best.id, scenario);
  if (!r.ok) return stateIn;
  // 実画面と同じ操作列（最適経路の不変検証で、変更前後に同じ列を再生するために残す）
  for (const cardId of plays) record?.push({ phase: 'nemawashi', kind: 'meeting_op', op: 'play', targetKind: 'stakeholder', targetId: stakeholderId, cardId });
  record?.push({ phase: 'nemawashi', kind: 'meeting_op', op: 'stakeholder_choice', targetId: stakeholderId, choiceId: best.id });
  record?.push({
    phase: 'nemawashi',
    kind: 'meeting_replay_visit',
    stakeholder: stakeholder.departmentLabel,
    cardsPlayed: plays,
    softened: true,
    choice: best.label,
    status: r.status,
    reply: r.dialogue,
    coaching: r.coaching,
  });
  return r.state;
}

/** 決裁の各懸念に、刺さる事実カードを最大2枚出し（横槍・助け舟はエンジンが判定）、3択から方針を選ぶ */
function replayExecutive(
  scenario: CaseScenario,
  stateIn: NemawashiSessionState,
  dangerous: boolean,
  level: number,
  record?: TranscriptEvent[],
  riskChoice: RiskRecheckChoiceId = DEFAULT_RISK_CHOICE
) {
  const config = scenario.nemawashi!;
  let state = stateIn;
  for (const q of [...config.executiveQuestions].sort((a, b) => a.order - b.order)) {
    const target = { kind: 'executive' as const, id: q.id };
    const wanted = new Set(
      q.policies
        .filter((p) => !p.isDangerous)
        .flatMap((p) => [...p.requiredPanelIds, ...(p.requiredAnyPanelIds ?? [])])
    );
    let s = state;
    let interrupted = false;
    let assisted = false;
    for (let i = 0; i < MAX_EXECUTIVE_EVIDENCE; i++) {
      const played = s.executivePlays[q.id] ?? [];
      const fits = getMeetingHand(scenario, s, target).filter(
        (c) =>
          !c.locked &&
          !played.includes(c.cardId) &&
          resolveMeetingHookForCard(scenario, s, target, c.cardId).fit
      );
      if (fits.length === 0) break;
      fits.sort((a, b) => Number(wanted.has(b.cardId)) - Number(wanted.has(a.cardId)));
      const r = playMeetingCardAuto(s, target, fits[0]!.cardId, scenario);
      if (r.outcome !== 'hit') break;
      s = r.state;
      interrupted ||= r.interrupted;
      assisted ||= Boolean(r.assist);
    }
    if (!s.softenedIds.includes(q.id)) s = openExecutiveWithoutEvidence(s, q.id, scenario);
    let best: ReturnType<typeof resolveExecutiveChoice> | null = null;
    let bestKey = Number.NEGATIVE_INFINITY;
    for (const policy of q.policies) {
      const out = resolveExecutiveChoice(s, q.id, policy.id, scenario);
      const key = dangerous
        ? (policy.isDangerous ? 1000 : 0) + out.result.score
        : (policy.isDangerous ? -1000 : 0) + out.result.score;
      if (key > bestKey) {
        bestKey = key;
        best = out;
      }
    }
    if (!best) continue;
    for (const cardId of s.executivePlays[q.id] ?? []) record?.push({ phase: 'executive', kind: 'meeting_op', op: 'play', targetKind: 'executive', targetId: q.id, cardId });
    if ((s.executivePlays[q.id] ?? []).length === 0) record?.push({ phase: 'executive', kind: 'meeting_op', op: 'open_without_evidence', targetId: q.id });
    record?.push({ phase: 'executive', kind: 'meeting_op', op: 'executive_choice', targetId: q.id, policyId: best.result.policyId });
    state = best.state;
    let answered = best.result;
    // 危険な方針を選ぶと決裁者が念を押す。実画面と同じく再確認3択に答える（ADR-0009 追補）
    if (state.pendingRiskRecheckId === q.id) {
      record?.push({ phase: 'executive', kind: 'meeting_op', op: 'risk_recheck', targetId: q.id, choiceId: riskChoice });
      const rr = answerRiskRecheckLikeScreen(state, q.id, riskChoice, scenario);
      state = rr.state;
      answered = rr.result;
    }
    record?.push({
      phase: 'executive',
      kind: 'meeting_replay_answer',
      order: q.order,
      cardsPlayed: s.executivePlays[q.id] ?? [],
      interrupted,
      assisted,
      policyChosen: q.policies.find((p) => p.id === best!.result.policyId)?.label,
      grade: answered.grade,
      comboTriggered: answered.comboTriggered,
      ...(answered.riskRecheck
        ? { riskRecheck: { choice: answered.riskRecheck.choiceId, outcome: answered.riskRecheck.outcome } }
        : {}),
    });
  }
  const finalState = concludeMeeting(state, scenario);
  return { state: finalState, summary: buildNemawashiFinalSummary(finalState, scenario, null, { playerLevel: level }) };
}

function runMeetingReplay(
  scenario: CaseScenario,
  hearing: HearingSessionState,
  level: number,
  dangerous: boolean,
  order: string[],
  riskChoice: RiskRecheckChoiceId = DEFAULT_RISK_CHOICE,
  missInject = 0,
  missSameTarget = false
): MeetingReplay {
  const config = scenario.nemawashi!;
  const allyUnvisited = (s0: NemawashiSessionState, rec?: TranscriptEvent[]): NemawashiSessionState => {
    let s = s0;
    for (const id of order) {
      if (!s.visitedStakeholderIds.includes(id)) s = replayAlly(scenario, s, id, rec);
    }
    return s;
  };
  const events: TranscriptEvent[] = [];
  const initial = createInitialNemawashiState(scenario, hearing.panelStates, undefined, buildHearingCarryover(hearing));
  if (missInject === 0) events.push({ phase: 'nemawashi', kind: 'meeting_initial_state', state: initial });
  const injected = injectStakeholderMisses(scenario, initial, order, missInject, missSameTarget);
  if (injected.injected > 0) {
    events.push({ phase: 'nemawashi', kind: 'meeting_replay_miss_injected', count: injected.injected });
  }
  let state = allyUnvisited(injected.state, events);

  // 予備1手: 追加確認（その後、軟化できなかった相手に改めて当てる）／再挑戦／使わない、のうち最終スコアが最大のもの
  type Spare = { label: string; apply: (s: NemawashiSessionState, rec?: TranscriptEvent[]) => NemawashiSessionState | null };
  const spares: Spare[] = [];
  for (const sh of config.stakeholders) {
    spares.push({
      label: `追加確認: ${sh.departmentLabel}`,
      apply: (s, rec) => {
        const r = recoverPanelInNemawashi(s, sh.id, scenario);
        if (r.ok) rec?.push({ phase: 'nemawashi', kind: 'meeting_op', op: 'recover', targetId: sh.id });
        return r.ok ? allyUnvisited(r.state, rec) : null;
      },
    });
    spares.push({
      label: `再挑戦: ${sh.departmentLabel}`,
      apply: (s, rec) => {
        if (!s.visitedStakeholderIds.includes(sh.id) || s.stakeholderStates[sh.id] === 'allied') return null;
        const next = replayAlly(scenario, s, sh.id, rec);
        return next === s ? null : next;
      },
    });
  }
  let bestSpare: Spare | null = null;
  let bestScore = replayExecutive(scenario, state, dangerous, level, undefined, riskChoice).summary.score;
  for (const sp of spares) {
    const trial = sp.apply(state);
    if (!trial) continue;
    const sc = replayExecutive(scenario, trial, dangerous, level, undefined, riskChoice).summary.score;
    if (sc > bestScore) {
      bestScore = sc;
      bestSpare = sp;
    }
  }
  if (bestSpare) {
    events.push({ phase: 'nemawashi', kind: 'meeting_replay_spare', action: bestSpare.label });
    state = bestSpare.apply(state, events) ?? state;
  }
  const exec = replayExecutive(scenario, state, dangerous, level, events, riskChoice);
  events.push({
    phase: 'result',
    kind: 'meeting_replay_result',
    decision: exec.summary.decision,
    rank: exec.summary.rank,
    score: exec.summary.score,
    alliedCount: exec.summary.alliedCount,
  });
  return {
    rank: exec.summary.rank,
    score: exec.summary.score,
    decision: exec.summary.decision,
    alliedCount: exec.summary.alliedCount,
    riskOutcomes: riskOutcomesOf(scenario, exec.state),
    events,
    missCount: exec.summary.responseAccuracy.missCount,
    baseScore: exec.summary.responseAccuracy.baseScore,
    baseRank: exec.summary.responseAccuracy.baseRank,
    tensionSpent: Object.values(exec.state.tensionSpent ?? {}).reduce((a, b) => a + b, 0),
    closedIds: Object.keys(exec.state.closedTopics ?? {}),
    stakeholderStates: exec.state.stakeholderStates,
  };
}

// ---------- 経路の再生 ----------

interface Selector {
  /** 次の1手。null で打ち切り（提案/根回しへ進む） */
  next(state: HearingSessionState, turnIndex: number): Promise<Move | null>;
  /** ヒアリング後の提案スタイル */
  style: EndingStyle;
  reverseNemawashi?: boolean;
  interruptPolicy: InterruptPolicy;
  onTurn?(step: StepResult, turnIndex: number): void;
}

function describeMove(scenario: CaseScenario, cardsById: Record<string, SkillCard>, move: Move): string {
  const card = cardsById[move.cardId];
  let s = `${move.cardId}(${card?.name ?? '?'})`;
  if (move.statementId && move.targetId) {
    const t = scenario.statements.find((x) => x.id === move.statementId)?.targets.find((x) => x.id === move.targetId);
    s += ` -> ${move.statementId}/${move.targetId}「${t?.phrase ?? ''}」`;
  } else s += ' -> (盤面全体)';
  if (move.questionChoiceId) s += ` [choice:${move.questionChoiceId}]`;
  return s;
}

async function playPath(
  pathId: PathId,
  scenario: CaseScenario,
  level: number,
  deck: string[],
  selector: Selector
): Promise<PathRun> {
  const cardsById = getScenarioCardsById(scenario);
  const ctx: HearingCtx = { scenario, cardsById, interruptPolicy: selector.interruptPolicy };
  let state = createInitialHearingState(scenario, deck, { seed: SEED, interruptMode: 'scenario' });
  const transcript: TranscriptEvent[] = [];
  const violations: Violation[] = [];
  const warnings: string[] = [];
  const actions: string[] = [];
  const cardUsage: Record<string, number> = {};
  let trustCapTurns = 0;
  let turns = 0;

  const unlockedBrief = (s: HearingSessionState) => ({
    confirmed: scenario.panels.filter((p) => s.panelStates[p.id] === 'unlocked').map((p) => p.code),
    outlineOnly: scenario.panels.filter((p) => s.panelStates[p.id] === 'hinted').map((p) => p.code),
  });
  const checkRange = (s: HearingSessionState, where: string): void => {
    if (s.trust < 0 || s.trust > s.maxTrust) {
      violations.push({ code: 'range_trust', message: `${where}: 信頼 ${s.trust} が [0,${s.maxTrust}] の範囲外` });
    }
    if (s.remainingAp < 0 || s.remainingAp > s.maxAp) {
      violations.push({ code: 'range_ap', message: `${where}: AP ${s.remainingAp} が [0,${s.maxAp}] の範囲外` });
    }
  };
  checkRange(state, '開始時');

  const initialStatements = scenario.statements
    .filter((s) => state.visibleStatementIds.includes(s.id))
    .map((s) => ({ id: s.id, speaker: nameOf(scenario, s.speakerId), topic: s.topicLabel, text: s.text }));
  transcript.push({
    phase: 'hearing',
    turn: 0,
    kind: 'briefing',
    case: { id: scenario.id, title: scenario.title, client: scenario.brief.clientName, goal: scenario.brief.meetingGoal },
    emailSubject: scenario.brief.emailSubject,
    emailBody: scenario.brief.emailBody,
    preSharedMaterials: (scenario.brief.preSharedMaterials ?? []).map((m) => ({
      title: m.title,
      summary: m.summary,
      bullets: m.bullets,
    })),
    initialStatements,
  });

  while (state.remainingAp > 0 && state.trust > 0) {
    if (state.pendingInterrupt) {
      if (state.pendingInterrupt.choices.length === 0) {
        violations.push({ code: 'dead_end', message: `突発イベント ${state.pendingInterrupt.id} に選択肢がありません（進行不能）` });
      }
      break;
    }
    const moves = enumerateMoves(state, ctx);
    if (moves.length === 0) {
      const msg = `T${state.turn + 1}: AP${state.remainingAp}残だが使えるカードがない（提案へ進むしかない）`;
      if (turns === 0) violations.push({ code: 'dead_end', message: `開始時点で合法手ゼロ（進行不能）` });
      else warnings.push(msg);
      break;
    }
    const move = await selector.next(state, turns);
    if (!move) break;
    const before = state;
    const step = await stepHearing(state, move, ctx);
    const { outcome, next } = step;
    turns += 1;
    const card = cardsById[move.cardId];
    cardUsage[move.cardId] = (cardUsage[move.cardId] ?? 0) + 1;
    actions.push(describeMove(scenario, cardsById, move));

    if (outcome.apRefund > outcome.apCost) {
      violations.push({
        code: 'ap_inflation',
        message: `T${turns}: apRefund(${outcome.apRefund}) > apCost(${outcome.apCost}) でAPが増殖（${move.cardId}）`,
      });
    }
    const afterTurn = step.interrupt ? step.interrupt.before : next;
    checkRange(afterTurn, `T${turns}後`);
    checkRange(next, `T${turns}後（割り込み解決後）`);
    if (afterTurn.trust >= afterTurn.maxTrust) trustCapTurns += 1;

    const targetPhrase =
      move.statementId && move.targetId
        ? scenario.statements.find((s) => s.id === move.statementId)?.targets.find((t) => t.id === move.targetId)?.phrase
        : undefined;
    const sourceStatement = move.statementId ? scenario.statements.find((s) => s.id === move.statementId) : undefined;
    transcript.push({
      phase: 'hearing',
      turn: turns,
      card: card?.name,
      targetPhrase,
      targetStatementId: sourceStatement?.id,
      knownBeforeTurn: unlockedBrief(before),
      playerQuestion: outcome.playerQuestion,
      clientReply: {
        speaker: nameOf(scenario, outcome.clientReply.speakerId),
        expression: outcome.clientReply.expression,
        dialogue: outcome.clientReply.dialogue,
      },
      cutIn: outcome.cutInText,
      combo: outcome.comboTriggered?.label,
      hotWindow: outcome.hotWindowBonus?.label,
      trust: `${before.trust}→${afterTurn.trust}`,
      ap: `${before.remainingAp}→${afterTurn.remainingAp}`,
      panelChanges: outcome.panelUpdates
        .filter((u) => u.previousState !== u.nextState)
        .map((u) => `[${panelOf(scenario, u.panelId)?.code ?? u.panelId}] ${u.previousState}→${u.nextState}`),
      newStatementIds: outcome.newStatementIds,
      coachingShownToPlayer: outcome.coachingFeedback,
    });
    selector.onTurn?.(step, turns - 1);

    if (step.interrupt) {
      const it = step.interrupt;
      transcript.push({
        phase: 'interrupt',
        turn: turns,
        event: it.title,
        clientPrompt: `${it.speakerName}: ${it.prompt}`,
        playerChoice: `${it.choiceLabel}「${it.utterance}」`,
        clientReply: it.reply,
        trust: `${it.before.trust}→${it.after.trust}`,
        ap: `${it.before.remainingAp}→${it.after.remainingAp}`,
        coachingShownToPlayer: it.coaching,
      });
    }
    state = next;
  }

  const endedByTrust = state.trust <= 0;
  const hearingFinal = state;
  const ending = runEnding(scenario, hearingFinal, level, selector.style, true, {
    reverseNemawashi: selector.reverseNemawashi,
  });
  transcript.push(...ending.result.events);
  violations.push(...ending.result.violations);
  checkRange(ending.hearing, '終了時');

  const capRate = turns > 0 ? trustCapTurns / turns : 0;
  const report: PathReport = {
    pathId,
    label: PATH_LABEL[pathId],
    verdict: 'PASS',
    rank: ending.result.rank,
    score: ending.result.score,
    cleared: ending.result.cleared,
    aborted: endedByTrust || ending.result.aborted,
    expGained: ending.result.expGained,
    minGuaranteedExp: ending.result.minGuaranteedExp,
    hearingTurns: turns,
    remainingApAtHearingEnd: hearingFinal.remainingAp,
    trustCapTurns,
    trustCapRate: Math.round(capRate * 1000) / 1000,
    unlockedPanels: scenario.panels.filter((p) => hearingFinal.panelStates[p.id] === 'unlocked').length,
    totalPanels: scenario.panels.length,
    burnoutCount: ending.result.burnoutCount,
    riskyCount: ending.result.riskyCount,
    ...(ending.result.meetingReplay ? { meetingReplay: ending.result.meetingReplay } : {}),
    ...(ending.result.riskVariants ? { riskVariants: ending.result.riskVariants } : {}),
    ...(ending.result.missProbe ? { missProbe: ending.result.missProbe } : {}),
    cardUsage,
    actions,
    violations,
    warnings,
  };
  return { report, transcript };
}

// ---------- 経路の定義 ----------

interface MoveProbe {
  move: Move;
  next: HearingSessionState;
  outcome: HearingTurnOutcome;
  progress: number;
}

async function probeMoves(state: HearingSessionState, ctx: HearingCtx): Promise<MoveProbe[]> {
  const probes: MoveProbe[] = [];
  for (const move of enumerateMoves(state, ctx)) {
    const { next, outcome } = await stepHearing(state, move, ctx);
    let progress = 0;
    for (const p of ctx.scenario.panels) {
      const a = state.panelStates[p.id];
      const b = next.panelStates[p.id];
      if (a !== b) progress += b === 'unlocked' ? 2 : 1;
    }
    probes.push({ move, next, outcome, progress });
  }
  return probes;
}

function planSelector(moves: Move[]): (state: HearingSessionState, i: number) => Promise<Move | null> {
  let idx = 0;
  return async () => moves[idx++] ?? null;
}

function missingKeyPanels(scenario: CaseScenario): Set<string> {
  const critical = scenario.panels.filter((p) => p.severity === 'critical_landmine' || p.category === 'landmine');
  const core = scenario.panels.filter((p) => p.severity === 'core' && !critical.includes(p));
  const picks: string[] = [];
  if (critical[0]) picks.push(critical[0].id);
  if (core.length > 0) picks.push(core[core.length - 1]!.id);
  if (picks.length === 0 && scenario.panels.length > 0) picks.push(scenario.panels[scenario.panels.length - 1]!.id);
  return new Set(picks);
}

async function buildSelector(
  pathId: PathId,
  scenario: CaseScenario,
  level: number,
  deck: string[]
): Promise<{ selector: Selector; extra: () => Partial<PathReport> }> {
  const cardsById = getScenarioCardsById(scenario);
  const none = new Set<string>();
  const mkCtx = (policy: InterruptPolicy): HearingCtx => ({ scenario, cardsById, interruptPolicy: policy });
  const initial = createInitialHearingState(scenario, deck, { seed: SEED, interruptMode: 'scenario' });
  let mistake = { injected: false, rows: 0 };

  switch (pathId) {
    case 'optimal_s': {
      const plan = await planBeam(initial, mkCtx('best'), none, level);
      return { selector: { next: planSelector(plan), style: 'best', interruptPolicy: 'best' }, extra: () => ({}) };
    }
    case 'missing_key_panel': {
      const forbidden = missingKeyPanels(scenario);
      const plan = await planBeam(initial, mkCtx('best'), forbidden, level);
      return { selector: { next: planSelector(plan), style: 'best', interruptPolicy: 'best' }, extra: () => ({}) };
    }
    case 'reverse_or_detour': {
      const ctx = mkCtx('best');
      const stIndex = (id?: string): number => (id ? scenario.statements.findIndex((s) => s.id === id) : -1);
      return {
        selector: {
          style: 'best',
          reverseNemawashi: true,
          interruptPolicy: 'best',
          async next(state) {
            const probes = (await probeMoves(state, ctx)).filter(
              (p) => p.outcome.trustDelta >= 0 && p.next.trust > 0
            );
            const useful = probes.filter((p) => p.progress > 0);
            const pool = useful.length > 0 ? useful : probes;
            if (pool.length === 0) return null;
            pool.sort((a, b) => {
              const d = stIndex(b.move.statementId) - stIndex(a.move.statementId);
              if (d !== 0) return d;
              return b.progress - a.progress || b.outcome.trustDelta - a.outcome.trustDelta;
            });
            return pool[0]!.move;
          },
        },
        extra: () => ({}),
      };
    }
    case 'one_mistake_recovery': {
      const ctx = mkCtx('best');
      let plan: Move[] | null = null;
      let idx = 0;
      return {
        selector: {
          style: 'best',
          interruptPolicy: 'best',
          async next(state, turnIndex) {
            if (turnIndex === 0) {
              const bad = (await probeMoves(state, ctx))
                .filter((p) => p.progress === 0 && p.outcome.trustDelta < 0 && p.next.trust > 0)
                .sort((a, b) => a.outcome.trustDelta - b.outcome.trustDelta);
              if (bad.length > 0) {
                mistake = { injected: true, rows: bad.length };
                return bad[Math.floor((bad.length - 1) / 2)]!.move;
              }
            }
            if (!plan) plan = await planBeam(state, ctx, none, level);
            return plan[idx++] ?? null;
          },
        },
        extra: () => ({ mistakeInjected: mistake.injected }),
      };
    }
    case 'miss_spam': {
      const ctx = mkCtx('bad');
      return {
        selector: {
          style: 'best',
          interruptPolicy: 'bad',
          async next(state) {
            const probes = await probeMoves(state, ctx);
            const misses = probes.filter((p) => p.outcome.feedbackTag === 'miss' || (p.progress === 0 && p.outcome.trustDelta < 0));
            const pool = misses.length > 0 ? misses : probes.filter((p) => p.progress === 0);
            if (pool.length === 0) return null;
            // 信頼0に即死させず、最も軽いミスから連打して詰まりの有無を見る
            pool.sort((a, b) => b.outcome.trustDelta - a.outcome.trustDelta);
            return pool[0]!.move;
          },
        },
        extra: () => ({}),
      };
    }
    case 'landmine_hit': {
      const ctx = mkCtx('best');
      let plan: Move[] | null = null;
      let idx = 0;
      let hits = 0;
      return {
        selector: {
          style: 'risky',
          interruptPolicy: 'best',
          async next(state) {
            if (hits < 2) {
              const probes = (await probeMoves(state, ctx)).filter((p) => p.next.trust > 0);
              const lm = probes
                .filter((p) => p.outcome.feedbackTag === 'landmine_hit' && p.outcome.trustDelta < 0)
                .sort((a, b) => a.outcome.trustDelta - b.outcome.trustDelta);
              const neg = probes
                .filter((p) => p.outcome.trustDelta < 0 && p.progress === 0)
                .sort((a, b) => a.outcome.trustDelta - b.outcome.trustDelta);
              const pick = lm[0] ?? neg[0];
              if (pick) {
                hits += 1;
                return pick.move;
              }
              hits = 2;
            }
            if (!plan) plan = await planBeam(state, ctx, none, level);
            return plan[idx++] ?? null;
          },
        },
        extra: () => ({}),
      };
    }
  }
}

// ---------- 判定 ----------

function judge(pathId: PathId, r: PathReport, optimal: PathReport | undefined, caseId: string): void {
  const warn = (m: string): void => {
    r.warnings.push(m);
  };
  const add = (code: string, message: string): void => {
    r.violations.push({ code, message });
  };

  if (r.expGained < r.minGuaranteedExp) {
    add('exp_floor', `獲得EXP ${r.expGained} が最低保証 ${r.minGuaranteedExp} を下回る`);
  }
  if (r.trustCapRate > 0.75) warn(`信頼が上限に張り付き（${Math.round(r.trustCapRate * 100)}%のターン）。信頼が機能していない恐れ`);
  // 実画面と同じ操作API（手札→3択・横槍・助け舟）で再生したランクが、従来の評価とずれていないか
  if (r.meetingReplay && r.meetingReplay.rank !== r.rank) {
    warn(
      `実画面と同じ操作で再生するとランク${r.meetingReplay.rank}（${r.meetingReplay.decision}）で、従来評価のランク${r.rank}とずれる。仲間集め/決裁の判定が実画面と食い違っている恐れ`
    );
  }
  if (pathId === 'landmine_hit' && r.meetingReplay && CLEARED_RANKS.includes(r.meetingReplay.rank)) {
    add('risky_cleared_in_meeting', `実画面と同じ操作で危険案を選んでもクリアランク${r.meetingReplay.rank}`);
  }
  // 危険な方針の再確認（ADR-0009 追補）: 回避できてもクリアにはしない／結果が「掘り下げ×答え方」の規則どおりか／両方の経路があるか
  if (pathId === 'landmine_hit' && r.riskVariants) {
    for (const v of r.riskVariants) {
      if (CLEARED_RANKS.includes(v.rank)) {
        add('risky_cleared_in_meeting', `危険案の再確認「${v.label}」でクリアランク${v.rank}`);
      }
      for (const o of v.outcomes) {
        const expected =
          v.choice === 'proceed' || ((v.choice === 'force' || v.choice === 'conditions') && o.held === 0)
            ? 'burned'
            : v.choice === 'pause' || v.choice === 'defer' || v.choice === 'force'
              ? 'avoided'
              : 'mitigated';
        if (o.outcome !== expected) {
          add(
            'risk_recheck_inconsistent',
            `「${v.label}」の第${o.order}問が ${o.outcome}（根拠${o.held}枚。期待は ${expected}）`
          );
        }
        if (o.outcome === 'burned' && v.decision !== 'hold') {
          add('risk_recheck_inconsistent', `「${v.label}」で炎上したのに決裁が ${v.decision}（保留のはず）`);
        }
      }
    }
    const all = r.riskVariants.flatMap((v) => v.outcomes.map((o) => ({ v, o })));
    if (all.length === 0) warn('危険案経路で再確認が一度も発生していない');
    else {
      if (!all.some(({ o }) => o.outcome === 'avoided')) {
        warn('再確認で回避できる経路がない（根拠パネルを掘り下げた経路でも取得できていない）');
      }
      if (!all.some(({ v, o }) => v.choice !== 'proceed' && o.outcome === 'burned')) {
        warn('掘り下げ不足で、確認しても炎上する経路を再現できていない');
      }
    }
  }

  // ADR-0019: 外しのない再生（刺さる札と最善の3択だけ）では、話し合いの余裕を一度も使わず、打ち切りも起きない
  if (r.meetingReplay && (r.meetingReplay.tensionSpent > 0 || r.meetingReplay.closedCount > 0)) {
    add(
      'tension_on_clean_route',
      `外しのない操作で話し合いの余裕を${r.meetingReplay.tensionSpent}消費・打ち切り${r.meetingReplay.closedCount}件`
    );
  }

  // ADR-0017: 仲間集めの miss 挿入比較。無ミスは不変、miss は規則どおりの減点・上限で、元ランクを引き上げない
  if (r.missProbe && r.meetingReplay) {
    const base = r.missProbe.find((p) => p.requested === 0);
    if (!base) add('miss_probe_inconsistent', '無ミスの比較経路がない');
    else {
      if (base.missCount !== 0 || base.rank !== base.baseRank || base.score !== base.baseScore) {
        add('miss_probe_inconsistent', `無ミスなのに減点・上限が掛かった（${base.baseRank}/${base.baseScore}→${base.rank}/${base.score}）`);
      }
      if (base.rank !== r.meetingReplay.rank || base.score !== r.meetingReplay.score) {
        add('miss_probe_inconsistent', `無ミスの比較経路が実画面再生とずれる（${base.rank}/${base.score} ≠ ${r.meetingReplay.rank}/${r.meetingReplay.score}）`);
      }
      // ADR-0019: 同じ相手へ閾値まで外したら、その相手だけ打ち切る（チュートリアルは打ち切らない）
      const th = r.missProbe.find((x) => x.threshold);
      if (th && th.missCount > 0) {
        const enabled = isTensionEnabled(caseId);
        const closed = th.closedIds ?? [];
        if (enabled) {
          if (closed.length !== 1) {
            add('tension_threshold_inconsistent', `同じ相手へ${th.missCount}回外して打ち切りが${closed.length}件（期待 1件）`);
          }
          if ((th.closedStatuses ?? []).some((st) => st !== 'hold' && st !== 'conditional')) {
            add('tension_threshold_inconsistent', `打ち切った相手の到達点が ${th.closedStatuses?.join(',')}（保留か維持した条件付きのはず）`);
          }
          if (RANK_ORDER[th.baseRank] > RANK_ORDER[base.rank] || th.baseScore > base.score) {
            add('tension_threshold_inconsistent', `打ち切りで減点前の評価が上がった（${th.baseRank}/${th.baseScore} > ${base.rank}/${base.score}）`);
          }
          const want = applyResponseAccuracy(th.baseScore, th.baseRank, th.missCount);
          if (th.rank !== want.rank || th.score !== want.score) {
            add('tension_threshold_inconsistent', `打ち切り後の評価 ${th.rank}/${th.score}（ゲージ独自の減点はなく、期待 ${want.rank}/${want.score}）`);
          }
        } else {
          if (closed.length > 0 || (th.tensionSpent ?? 0) > 0) {
            add('tension_threshold_inconsistent', `打ち切り対象外の案件で余裕を消費・打ち切りした（${closed.length}件）`);
          }
          if (th.baseRank !== base.rank || th.baseScore !== base.score) {
            add('miss_probe_inconsistent', `miss ${th.missCount}回で減点前の評価が無ミスとずれる（${th.baseRank}/${th.baseScore} ≠ ${base.rank}/${base.score}）`);
          }
        }
      } else if (th && r.meetingReplay.alliedCount > 0) {
        warn(`同じ相手へ${TENSION_LIMIT}回外せる外れ札がなく、打ち切りを検証できていない`);
      }
      for (const p of r.missProbe.filter((x) => x.requested > 0 && !x.threshold)) {
        if ((p.closedIds ?? []).length > 0) {
          add('tension_threshold_inconsistent', `閾値未満の miss ${p.missCount}回で打ち切りが起きた`);
        }
        if (p.missCount === 0) {
          // 仲間ゼロ（手札が出せない）経路では挿入できないのが正常。仲間を得た経路で挿入できないときだけ警告
          if (r.meetingReplay.alliedCount > 0) {
            warn(`仲間集めに出せる外れ札がなく、miss ${p.requested}回の比較を検証できていない`);
          }
          continue;
        }
        if (p.missCount !== p.requested) {
          warn(`miss ${p.requested}回の比較で ${p.missCount}回しか挿入できなかった`);
        }
        if (p.baseRank !== base.rank || p.baseScore !== base.score) {
          add('miss_probe_inconsistent', `miss ${p.missCount}回で減点前の評価が無ミスとずれる（${p.baseRank}/${p.baseScore} ≠ ${base.rank}/${base.score}）`);
        }
        const cap = responseAccuracyRankCap(p.missCount);
        const wantRank = cap && RANK_ORDER[base.rank] > RANK_ORDER[cap] ? cap : base.rank;
        const wantScore = Math.max(0, base.score - responseAccuracyPenalty(p.missCount));
        if (p.rank !== wantRank || p.score !== wantScore) {
          add('miss_probe_inconsistent', `miss ${p.missCount}回の評価 ${p.rank}/${p.score}（期待 ${wantRank}/${wantScore}）`);
        }
      }
    }
  }

  switch (pathId) {
    case 'optimal_s':
      // ADR-0019: 最適経路は S のまま（打ち切りの導入で最適経路を損なっていないことの確認を兼ねる）
      if (!CLEARED_RANKS.includes(r.rank)) add('optimal_failed', `順当高評価ルートがクリア未満（ランク${r.rank}）`);
      else if (r.rank !== 'S') add('optimal_not_s', `順当ルートがランク${r.rank}止まり（Sに届かない）`);
      if (r.meetingReplay && r.meetingReplay.rank !== 'S') {
        add('optimal_not_s', `順当ルートを実画面と同じ操作で再生するとランク${r.meetingReplay.rank}（Sに届かない）`);
      }
      break;
    case 'reverse_or_detour':
      if (!r.cleared) warn(`遠回り/逆順でクリア未達（ランク${r.rank}）。順序依存が強すぎる恐れ`);
      break;
    case 'missing_key_panel':
      if (r.rank === 'S') warn('重要パネルを取りこぼしてもSランク（取りこぼしペナルティが効いていない）');
      if (optimal && RANK_ORDER[r.rank] > RANK_ORDER[optimal.rank]) warn('取りこぼしルートが順当ルートより高ランク');
      else if (optimal && r.score >= optimal.score && r.rank === optimal.rank) warn('取りこぼしルートと順当ルートでスコア差がない');
      break;
    case 'one_mistake_recovery':
      if (r.mistakeInjected === false) warn('ミスを誘発する手が存在せず、1ミス復帰を検証できていない');
      else if (!CLEARED_RANKS.includes(r.rank)) {
        add('no_recovery', `1ミス後にクリアランク(B以上)へ復帰できない（ランク${r.rank}）`);
      }
      break;
    case 'miss_spam':
      if (r.cleared) warn(`ミス連打でもクリアランク${r.rank}（スコア${r.score}。ペナルティ不足の恐れ）`);
      break;
    case 'landmine_hit':
      if (optimal && RANK_ORDER[r.rank] >= RANK_ORDER[optimal.rank] && r.burnoutCount === 0 && r.riskyCount === 0) {
        warn('地雷/危険案でもペナルティ・炎上IFが発生していない');
      }
      if (r.riskyCount > 0 && r.burnoutCount === 0 && r.rank === 'S') warn('危険案を採用してもSランク');
      break;
  }
  r.verdict = r.violations.length > 0 ? 'FAIL' : r.warnings.length > 0 ? 'WARN' : 'PASS';
}

// ---------- 案件単位 ----------

interface CaseSummary {
  caseId: string;
  title: string;
  level: number;
  hasNemawashi: boolean;
  verdict: Verdict;
  telemetry: {
    completionRate: number;
    rankDistribution: Record<ResultRank, number>;
    avgRemainingAp: number;
    trustCapRate: number;
    cardUsage: Record<string, number>;
    unusedDeckCards: string[];
    oneMistakeRecovery: 'recovered' | 'not_recovered' | 'not_tested';
  };
  paths: PathReport[];
}

async function runCase(scenario: CaseScenario, levelOverride?: number): Promise<{ summary: CaseSummary; transcripts: unknown }> {
  const level = clampLevel(levelOverride ?? scenario.recommendedLevel);
  const rule = LEVEL_RULES.find((r) => r.level === level) ?? LEVEL_RULES[LEVEL_RULES.length - 1]!;
  const deck = buildBalancedDeckFromCards(getUnlockedScenarioCards(scenario, level), getScenarioDeckCapacity(scenario, rule.deckCapacity));
  const runs: PathRun[] = [];
  for (const pathId of PATH_IDS) {
    const { selector, extra } = await buildSelector(pathId, scenario, level, deck);
    const run = await playPath(pathId, scenario, level, deck, selector);
    Object.assign(run.report, extra());
    runs.push(run);
  }
  const optimal = runs.find((r) => r.report.pathId === 'optimal_s')?.report;
  for (const run of runs) {
    judge(run.report.pathId, run.report, optimal, scenario.id);
    const mi = run.report;
    if (mi.pathId === 'one_mistake_recovery' && mi.mistakeInjected) mi.recoveredAfterMistake = mi.cleared;
  }
  const reports = runs.map((r) => r.report);
  const cardUsage: Record<string, number> = {};
  for (const r of reports) for (const [k, v] of Object.entries(r.cardUsage)) cardUsage[k] = (cardUsage[k] ?? 0) + v;
  const rankDistribution: Record<ResultRank, number> = { S: 0, A: 0, B: 0, C: 0, F: 0 };
  for (const r of reports) rankDistribution[r.rank] += 1;
  const totalTurns = reports.reduce((a, r) => a + r.hearingTurns, 0);
  const capTurns = reports.reduce((a, r) => a + r.trustCapTurns, 0);
  const mistake = reports.find((r) => r.pathId === 'one_mistake_recovery');
  const worst: Verdict = reports.some((r) => r.verdict === 'FAIL')
    ? 'FAIL'
    : reports.some((r) => r.verdict === 'WARN')
      ? 'WARN'
      : 'PASS';
  const summary: CaseSummary = {
    caseId: scenario.id,
    title: scenario.title,
    level,
    hasNemawashi: Boolean(scenario.nemawashi),
    verdict: worst,
    telemetry: {
      completionRate: reports.filter((r) => !r.aborted).length / reports.length,
      rankDistribution,
      avgRemainingAp: Math.round((reports.reduce((a, r) => a + r.remainingApAtHearingEnd, 0) / reports.length) * 100) / 100,
      trustCapRate: totalTurns > 0 ? Math.round((capTurns / totalTurns) * 1000) / 1000 : 0,
      cardUsage,
      unusedDeckCards: deck.filter((id) => !cardUsage[id]),
      oneMistakeRecovery: !mistake?.mistakeInjected ? 'not_tested' : mistake.recoveredAfterMistake ? 'recovered' : 'not_recovered',
    },
    paths: reports,
  };
  const transcripts = {
    caseId: scenario.id,
    title: scenario.title,
    level,
    seed: SEED,
    deck,
    note: 'プレイヤーが見た会話台本＋その時点の既知情報。knownBeforeTurn はそのターン開始時点でプレイヤーが把握済みのパネルコード（confirmed=確定 / outlineOnly=輪郭のみ）。panelCatalog・statements は監査用の辞書（プレイヤーには段階的にしか見えない）。',
    panelCatalog: Object.fromEntries(
      scenario.panels.map((p) => [p.code, { title: p.title, summary: p.summary, hint: p.hintText, severity: p.severity }])
    ),
    statements: Object.fromEntries(
      scenario.statements.map((st) => [
        st.id,
        { speaker: nameOf(scenario, st.speakerId), text: st.text, initiallyVisible: st.initiallyVisible },
      ])
    ),
    paths: runs.map((r) => ({
      pathId: r.report.pathId,
      label: r.report.label,
      rank: r.report.rank,
      score: r.report.score,
      events: r.transcript,
    })),
  };
  return { summary, transcripts };
}

function clampLevel(level: number): number {
  const max = LEVEL_RULES[LEVEL_RULES.length - 1]!.level;
  return Math.max(1, Math.min(max, level));
}

// ---------- 表示 ----------

const pad = (s: string, w: number): string => {
  // 全角を2幅として概算
  let width = 0;
  for (const ch of s) width += ch.charCodeAt(0) > 0x7f ? 2 : 1;
  return s + ' '.repeat(Math.max(0, w - width));
};
const MARK: Record<Verdict, string> = { PASS: '✅ PASS', WARN: '⚠️  WARN', FAIL: '❌ FAIL' };

function printCase(s: CaseSummary): void {
  const line = (cols: string[], widths: number[]): string => cols.map((c, i) => pad(c, widths[i]!)).join(' | ');
  const widths = [24, 4, 5, 6, 8, 10];
  console.log(`\n■ ${s.caseId}「${s.title}」 Lv${s.level}${s.hasNemawashi ? ' [根回し]' : ''}  → ${MARK[s.verdict]}`);
  console.log(line(['経路', '順位', '点', '残AP', '信頼張付', '判定'], widths));
  console.log(widths.map((w) => '-'.repeat(w)).join('-+-'));
  for (const p of s.paths) {
    console.log(
      line(
        [p.pathId, p.rank, String(p.score), String(p.remainingApAtHearingEnd), `${Math.round(p.trustCapRate * 100)}%`, MARK[p.verdict]],
        widths
      )
    );
    for (const v of p.violations) console.log(`    ❌ ${v.message}`);
    for (const w of p.warnings) console.log(`    ⚠️  ${w}`);
  }
  const t = s.telemetry;
  const dist = (Object.entries(t.rankDistribution) as Array<[string, number]>).map(([k, v]) => `${k}:${v}`).join(' ');
  console.log(
    `  テレメトリ: 完走率${Math.round(t.completionRate * 100)}% / ランク ${dist} / 平均残AP ${t.avgRemainingAp} / 信頼張付 ${Math.round(t.trustCapRate * 100)}% / 1ミス復帰 ${t.oneMistakeRecovery}`
  );
  if (t.unusedDeckCards.length > 0) console.log(`  未使用デッキカード: ${t.unusedDeckCards.join(', ')}`);
  const replays = s.paths.filter((p) => p.meetingReplay);
  if (replays.length > 0) {
    console.log(
      `  実画面操作の再生: ${replays
        .map((p) => `${p.pathId} ${p.meetingReplay!.rank}/${p.meetingReplay!.decision}/${p.meetingReplay!.score}${p.meetingReplay!.rank !== p.rank ? '≠' : ''}`)
        .join(' · ')}`
    );
  }
  const probes = s.paths.filter((p) => p.missProbe);
  if (probes.length > 0) {
    console.log(
      `  仲間集めmiss挿入: ${probes
        .map((p) => `${p.pathId} ${p.missProbe!.map((x) => `${x.threshold ? '同一相手' : ''}${x.missCount}:${x.rank}/${x.score}${x.closedIds?.length ? `[打切${x.closedIds.length}]` : ''}`).join('→')}`)
        .join(' · ')}`
    );
  }
  const risky = s.paths.find((p) => p.riskVariants);
  if (risky?.riskVariants) {
    console.log(
      `  危険案の再確認: ${risky.riskVariants
        .map((v) => `${v.label} ${v.rank}/${v.decision}[${v.outcomes.map((o) => o.outcome).join(',')}]`)
        .join(' · ')}`
    );
  }
}

const USAGE = `使い方: npm run qa:paths -- [--case <id> | --all] [--out <dir>] [--level <N>]
  --case <id>   単一案件のみ（省略時は --all）
  --all         全案件（既定）
  --out <dir>   出力先（既定 .ai-reports/qa-paths-<timestamp>/）
  --level <N>   デッキ/解放カードのレベル（既定は案件の recommendedLevel）
出力: <caseId>.transcripts.json（6経路の会話台本＋既知情報）, summary.json
終了コード: 0=FAILなし / 1=いずれかの経路が FAIL / 2=引数エラー`;

export async function main(argv: string[]): Promise<number> {
  try {
    const opts = parseArgs(argv);
    if (opts.help !== undefined) {
      console.log(USAGE);
      return 0;
    }
    let targets: CaseScenario[];
    if (opts.case) {
      const sc = SCENARIOS_BY_ID[opts.case];
      if (!sc) throw new CliError(`未登録の案件: ${opts.case}（登録済み: ${Object.keys(SCENARIOS_BY_ID).join(', ')}）`);
      targets = [sc];
    } else {
      targets = SCENARIOS;
    }
    const level = opts.level ? Number(opts.level) : undefined;
    if (level !== undefined && (!Number.isInteger(level) || level < 1)) throw new CliError('--level は1以上の整数');
    const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\..+/, '').replace('T', '-');
    const outDir = resolve(opts.out || join('.ai-reports', `qa-paths-${stamp}`));
    mkdirSync(outDir, { recursive: true });

    const summaries: CaseSummary[] = [];
    for (const scenario of targets) {
      const { summary, transcripts } = await runCase(scenario, level);
      writeFileSync(join(outDir, `${scenario.id}.transcripts.json`), JSON.stringify(transcripts));
      printCase(summary);
      summaries.push(summary);
    }

    // 全体マトリクス
    console.log('\n===== スコアカード（案件 × 経路: ランク/判定）=====');
    const w0 = 26;
    console.log(pad('案件', w0) + PATH_IDS.map((p) => pad(p.slice(0, 11), 13)).join(''));
    for (const s of summaries) {
      const cells = PATH_IDS.map((id) => {
        const p = s.paths.find((x) => x.pathId === id)!;
        const icon = p.verdict === 'PASS' ? 'P' : p.verdict === 'WARN' ? 'W' : 'F';
        return pad(`${p.rank}/${icon}`, 13);
      });
      console.log(pad(s.caseId, w0) + cells.join('') + ` ${MARK[s.verdict]}`);
    }

    const counts = { PASS: 0, WARN: 0, FAIL: 0 };
    for (const s of summaries) for (const p of s.paths) counts[p.verdict] += 1;
    writeFileSync(
      join(outDir, 'summary.json'),
      JSON.stringify(
        {
          generatedAt: new Date().toISOString(),
          seed: SEED,
          cases: summaries.map((s) => ({ caseId: s.caseId, verdict: s.verdict })),
          pathVerdictCounts: counts,
          details: summaries,
        },
        null,
        2
      )
    );
    console.log(`\n経路判定: PASS ${counts.PASS} / WARN ${counts.WARN} / FAIL ${counts.FAIL}`);
    console.log(`出力先: ${outDir}`);
    return counts.FAIL > 0 ? 1 : 0;
  } catch (err) {
    process.stderr.write(`ERROR: ${err instanceof Error ? err.message : String(err)}\n`);
    return err instanceof CliError ? 2 : 1;
  }
}
