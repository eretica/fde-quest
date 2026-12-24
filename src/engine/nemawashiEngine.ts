import { shuffleOptionsDeterministic } from './proposalOrder';
import {
  buildMeetingFeedback,
  EXECUTIVE_NO_EVIDENCE_LINE,
  meetingCardGist,
  meetingCardLabel,
  noEvidencePlayerLine,
  stakeholderClosingLine,
  stakeholderNoEvidenceLine,
  stakeholderVoiceOf,
  TENSION_CLOSED_COACHING,
  topicOf,
} from './meetingFeedback';
import type { TensionStage } from './meetingFeedback';
import { defaultBetterMove } from './resultNarrative';
import { COMMON_CARDS_BY_ID } from '@/data/commonCards';
import { deriveStakeholderEntries, getActiveStakeholderMeeting, getStakeholderEntry, startsAtChoice } from './nemawashiContinuity';
import type {
  AcquiredEndorsement,
  BurnoutIf,
  CausalReflection,
  CaseScenario,
  ExecutiveAnswerOutput,
  ExecutiveAnswerResult,
  ExecutiveGrade,
  ExecutivePolicyOption,
  ExecutiveQuestion,
  HearingCarryover,
  HearingSessionState,
  MeetingCandidateCard,
  MeetingAgreement,
  MeetingChoice,
  MeetingPlayResult,
  MeetingStance,
  MeetingTarget,
  MeetingHook,
  NemawashiActionResult,
  NemawashiConfig,
  NemawashiDecision,
  NemawashiFinalSummary,
  NemawashiRank,
  NemawashiSessionState,
  NemawashiStakeholder,
  NemawashiTurnLog,
  NemawashiWorkloadEffects,
  NoEvidenceResult,
  PanelRevealState,
  RiskAftermathView,
  RiskRecheckChoiceId,
  RiskRecheckOption,
  RiskRecheckOutcome,
  RiskRecheckResult,
  StakeholderApproach,
  ResponseAccuracyBreakdown,
  StakeholderMeeting,
  StakeholderMissRecord,
  StakeholderStatus,
  TalkReflection,
  TensionUpdate,
  TopicClosure,
} from '@/types';

/** 社長への根拠提示は、解放済みパネルとお墨付きを合わせて最大この枚数 */
export const MAX_EXECUTIVE_EVIDENCE = 2;
const INITIAL_SPARE_ACTIONS = 1;

const STATUS_RANK: Record<StakeholderStatus, number> = {
  unvisited: 0,
  hold: 1,
  conditional: 2,
  allied: 3,
};

const GRADE_ORDER: Record<ExecutiveGrade, number> = {
  fail: 0,
  conditional_pass: 1,
  good: 2,
  perfect: 3,
};

const GRADE_POINTS: Record<ExecutiveGrade, number> = {
  perfect: 100,
  good: 80,
  conditional_pass: 55,
  fail: 10,
};

function requireConfig(scenario: CaseScenario): NemawashiConfig {
  if (!scenario.nemawashi) {
    throw new Error(`案件 ${scenario.id} に nemawashi 設定がありません`);
  }
  return scenario.nemawashi;
}

function findStakeholder(config: NemawashiConfig, stakeholderId: string): NemawashiStakeholder {
  const found = config.stakeholders.find((s) => s.id === stakeholderId);
  if (!found) throw new Error(`未定義の根回し相手です: ${stakeholderId}`);
  return found;
}

function panelTitle(scenario: CaseScenario, panelId: string): string {
  return scenario.panels.find((p) => p.id === panelId)?.title ?? panelId;
}

/** まだ聞き出せていない根拠の表示名。未解放なら答えを明かさない fogTitle を使う（コーチングでのネタバレ防止） */
function missingPanelLabel(
  scenario: CaseScenario,
  state: NemawashiSessionState,
  panelId: string
): string {
  const panel = scenario.panels.find((p) => p.id === panelId);
  if (!panel) return panelId;
  return state.panelStates[panelId] === 'unlocked' ? panel.title : panel.fogTitle || panel.title;
}

/** 決裁者の肩書き（例: コーポレート本部長）。汎用の「社長」ではなく、案件の登場人物に合わせて表示する */
function executiveTitle(scenario: CaseScenario, config: NemawashiConfig): string {
  return scenario.characters.find((c) => c.id === config.executiveCharacterId)?.title ?? '決裁者';
}

function departmentLabel(config: NemawashiConfig, stakeholderId: string): string {
  return config.stakeholders.find((s) => s.id === stakeholderId)?.departmentLabel ?? stakeholderId;
}

export function createInitialNemawashiState(
  scenario: CaseScenario,
  panelStates: Record<string, PanelRevealState>,
  /** 聞き込みで発生させた作業の時間差の影響（ADR-0011）。未指定なら従来どおり */
  workload?: { effects?: NemawashiWorkloadEffects; spareActionsDelta?: number },
  /**
   * 聞き込み終了時の状態の引き継ぎ（ADR-0018 拡張）。
   * 聞き込みで全懸念が解決済みの相手（directToChoice）は仲間集めの冒頭で自動味方合流し、
   * 残りの相手だけに集中してテンポよく決裁バトルへ進めるようにする。
   */
  carryover?: HearingCarryover
): NemawashiSessionState {
  const config = requireConfig(scenario);
  const entries = carryover ? deriveStakeholderEntries(scenario, panelStates, carryover) : undefined;
  const autoAlliedIds = entries
    ? config.stakeholders.filter((s) => entries[s.id]?.directToChoice).map((s) => s.id)
    : [];
  const autoAlliedSet = new Set(autoAlliedIds);

  const initialEndorsements: AcquiredEndorsement[] = [];
  const initialAgreements: NemawashiSessionState['agreements'] = [];
  for (const s of config.stakeholders) {
    if (!autoAlliedSet.has(s.id)) continue;
    const bestChoice = s.meeting.choices.find((c) => c.quality === 'best') ?? s.meeting.choices[0];
    const approach = s.approaches.find((a) => Boolean(a.endorsement)) ?? s.approaches[0];
    if (approach?.endorsement) {
      initialEndorsements.push({
        endorsementId: approach.endorsement.id,
        stakeholderId: s.id,
        conditional: false,
      });
    }
    if (bestChoice) {
      initialAgreements.push({
        sourceId: s.id,
        kind: 'stakeholder',
        partyLabel: s.departmentLabel,
        clause: bestChoice.agreementClause ?? bestChoice.label,
        articleTitle: bestChoice.articleTitle,
        seal: 'full',
      });
    }
  }

  const base: NemawashiSessionState = {
    scenarioId: scenario.id,
    stakeholderStates: Object.fromEntries(
      config.stakeholders.map((s) => [
        s.id,
        (autoAlliedSet.has(s.id) ? 'allied' : 'unvisited') as StakeholderStatus,
      ])
    ),
    visitedStakeholderIds: [...autoAlliedIds],
    spareActionsLeft: INITIAL_SPARE_ACTIONS,
    endorsements: initialEndorsements,
    recoveredPanelIds: [],
    panelStates: { ...panelStates },
    executiveResults: [],
    softenedIds: [],
    executivePlays: {},
    hitHookIds: {},
    assistedBy: {},
    agreements: initialAgreements,
    logs: [],
    ...(entries ? { stakeholderEntries: entries } : {}),
  };
  if (!workload?.effects) return base;
  return {
    ...base,
    spareActionsLeft: Math.max(0, INITIAL_SPARE_ACTIONS + (workload.spareActionsDelta ?? 0)),
    workloadEffects: workload.effects,
  };
}

function rejected(
  state: NemawashiSessionState,
  rejectedReason: string,
  status?: StakeholderStatus
): NemawashiActionResult {
  return {
    state,
    ok: false,
    status,
    dialogue: rejectedReason,
    coaching: rejectedReason,
    missingPanelIds: [],
    missingAllyIds: [],
    rejectedReason,
  };
}

function upsertEndorsement(
  list: AcquiredEndorsement[],
  next: AcquiredEndorsement
): AcquiredEndorsement[] {
  const rest = list.filter((e) => e.endorsementId !== next.endorsementId);
  return [...rest, next];
}

/**
 * 根回し訪問。初回は予備手を使わず、再訪は予備手を1消費する。
 * 必要パネル不足 → hold / 前提の味方が未達 → conditional / すべて達成 → allied。
 * 再訪で結果が下がることはない（より高い状態を維持）。
 */
export function visitStakeholder(
  state: NemawashiSessionState,
  stakeholderId: string,
  approachId: string,
  selectedPanelIds: string[],
  scenario: CaseScenario
): NemawashiActionResult {
  const config = requireConfig(scenario);
  const stakeholder = findStakeholder(config, stakeholderId);
  const approach: StakeholderApproach | undefined = stakeholder.approaches.find(
    (a) => a.id === approachId
  );
  if (!approach) throw new Error(`未定義のアプローチです: ${approachId}`);

  const previous = state.stakeholderStates[stakeholderId] ?? 'unvisited';
  const isRevisit = state.visitedStakeholderIds.includes(stakeholderId);

  if (isRevisit && previous === 'allied') {
    return rejected(state, `${stakeholder.departmentLabel}はすでに味方です。再訪の必要はありません。`, previous);
  }
  if (isTopicClosed(state, stakeholderId)) {
    return rejected(state, `${stakeholder.departmentLabel}との相談は打ち切りになりました。今回は再訪できません。`, previous);
  }
  if (isRevisit && state.spareActionsLeft < 1) {
    return rejected(state, '予備の1手を使い切っています。再訪はできません。', previous);
  }

  const selected = new Set(selectedPanelIds);
  const missingPanelIds = approach.requiredPanelIds.filter(
    (id) => !(selected.has(id) && state.panelStates[id] === 'unlocked')
  );
  const missingAllyIds = (approach.preferredPriorAllyIds ?? []).filter(
    (id) => state.stakeholderStates[id] !== 'allied'
  );

  let reached: StakeholderStatus;
  let dialogue: string;
  let coaching: string;
  if (missingPanelIds.length > 0) {
    reached = 'hold';
    const lacking = missingPanelIds.map((id) => missingPanelLabel(scenario, state, id)).join(' / ');
    dialogue = approach.holdDialogue;
    coaching = `${approach.coachingOnHold}（足りなかった根拠: ${lacking}）`;
  } else if (missingAllyIds.length > 0) {
    reached = 'conditional';
    dialogue = approach.conditionalDialogue;
    coaching = approach.coachingOnConditional;
  } else {
    reached = 'allied';
    dialogue = approach.alliedDialogue;
    coaching = alliedCoaching(approach.coachingOnAllied, 0, isRevisit);
  }

  const committed = commitStakeholderOutcome(
    state,
    stakeholder,
    approach,
    reached,
    dialogue,
    coaching,
    isRevisit
  );

  return {
    state: committed.state,
    ok: true,
    status: committed.status,
    dialogue,
    coaching,
    missingPanelIds: reached === 'hold' ? missingPanelIds : [],
    missingAllyIds: reached === 'conditional' ? missingAllyIds : [],
    newEndorsementId: committed.newEndorsementId,
  };
}

/** 根回し結果を状態へ反映する共通処理（再訪で結果が下がることはない・お墨付きの付与・予備手の消費） */
/**
 * 予備の1手が尽きたら、途中まで進めていた再挑戦（訪問済みの相手の軟化・途中の刺さり）を打ち切る。
 * 再挑戦の3択は予備の1手を必要とするため、残すと「選べない3択」が表示され続ける。
 * 初回の相談（未訪問）と決裁バトルの懸念（softenedIds に入る questionId）は対象外。
 */
function releaseStaleRetries(state: NemawashiSessionState): NemawashiSessionState {
  if (state.spareActionsLeft >= 1) return state;
  const stale = (id: string) =>
    state.visitedStakeholderIds.includes(id) && state.stakeholderStates[id] !== 'allied';
  const softenedIds = state.softenedIds.filter((id) => !stale(id));
  const pending = state.pendingHookHits;
  const pendingHookHits = pending
    ? Object.fromEntries(Object.entries(pending).filter(([id]) => !stale(id)))
    : pending;
  const changed =
    softenedIds.length !== state.softenedIds.length ||
    (pending && Object.keys(pendingHookHits ?? {}).length !== Object.keys(pending).length);
  if (!changed) return state;
  return { ...state, softenedIds, ...(pending ? { pendingHookHits } : {}) };
}

function commitStakeholderOutcome(
  state: NemawashiSessionState,
  stakeholder: NemawashiStakeholder,
  approach: StakeholderApproach,
  reached: StakeholderStatus,
  dialogue: string,
  coaching: string,
  isRevisit: boolean
): { state: NemawashiSessionState; status: StakeholderStatus; newEndorsementId?: string } {
  const previous = state.stakeholderStates[stakeholder.id] ?? 'unvisited';
  const status = STATUS_RANK[reached] >= STATUS_RANK[previous] ? reached : previous;

  let endorsements = state.endorsements;
  let newEndorsementId: string | undefined;
  if (reached !== 'hold' && approach.endorsement && STATUS_RANK[reached] >= STATUS_RANK[previous]) {
    endorsements = upsertEndorsement(endorsements, {
      endorsementId: approach.endorsement.id,
      stakeholderId: stakeholder.id,
      conditional: reached === 'conditional',
    });
    newEndorsementId = approach.endorsement.id;
  }

  const log: NemawashiTurnLog = {
    kind: 'visit',
    targetId: stakeholder.id,
    summary: `${stakeholder.departmentLabel}: ${reached}`,
    dialogue,
    coaching,
    usedSpareAction: isRevisit,
  };

  return {
    state: releaseStaleRetries({
      ...state,
      stakeholderStates: { ...state.stakeholderStates, [stakeholder.id]: status },
      visitedStakeholderIds: isRevisit
        ? state.visitedStakeholderIds
        : [...state.visitedStakeholderIds, stakeholder.id],
      spareActionsLeft: isRevisit ? state.spareActionsLeft - 1 : state.spareActionsLeft,
      endorsements,
      logs: [...state.logs, log],
    }),
    status,
    newEndorsementId,
  };
}

/** 予備1手で、その担当者への追加確認により取りこぼしパネルを1枚だけ解放する */
export function recoverPanelInNemawashi(
  state: NemawashiSessionState,
  stakeholderId: string,
  scenario: CaseScenario
): NemawashiActionResult {
  const config = requireConfig(scenario);
  const stakeholder = findStakeholder(config, stakeholderId);
  const { recovery } = stakeholder;

  if (state.spareActionsLeft < 1) {
    return rejected(state, '予備の1手を使い切っています。追加確認はできません。');
  }
  if (isTopicClosed(state, stakeholderId)) {
    return rejected(state, `${stakeholder.departmentLabel}との相談は打ち切りになりました。追加確認もできません。`);
  }
  if (state.panelStates[recovery.panelId] === 'unlocked') {
    return rejected(state, 'その事実はすでに確認済みです。予備の1手は消費しません。');
  }

  const log: NemawashiTurnLog = {
    kind: 'recover',
    targetId: stakeholderId,
    summary: `${stakeholder.departmentLabel}に追加確認: ${panelTitle(scenario, recovery.panelId)}`,
    dialogue: recovery.recoveryDialogue,
    coaching: recovery.coaching,
    usedSpareAction: true,
  };

  return {
    state: releaseStaleRetries({
      ...state,
      panelStates: { ...state.panelStates, [recovery.panelId]: 'unlocked' },
      recoveredPanelIds: [...state.recoveredPanelIds, recovery.panelId],
      spareActionsLeft: state.spareActionsLeft - 1,
      logs: [...state.logs, log],
    }),
    ok: true,
    dialogue: recovery.recoveryDialogue,
    coaching: recovery.coaching,
    missingPanelIds: [],
    missingAllyIds: [],
  };
}

/**
 * 社長の大局質問への回答。根拠は解放済みパネルIDと獲得済みお墨付きIDを合わせて最大2枚。
 * 未所持・未解放のIDは根拠として数えない。
 */
export function answerExecutiveQuestion(
  state: NemawashiSessionState,
  questionId: string,
  policyId: string,
  selectedEvidenceIds: string[],
  scenario: CaseScenario
): ExecutiveAnswerOutput {
  const config = requireConfig(scenario);
  const question = config.executiveQuestions.find((q) => q.id === questionId);
  if (!question) throw new Error(`未定義の質問です: ${questionId}`);
  const policy = question.policies.find((p) => p.id === policyId);
  if (!policy) throw new Error(`未定義の方針です: ${policyId}`);
  if (state.executiveResults.some((r) => r.questionId === questionId)) {
    throw new Error(`質問 ${questionId} には回答済みです`);
  }
  const evidenceIds = [...new Set(selectedEvidenceIds)];
  // 上限は事実カード（パネル）の枚数。助け舟のお墨付きは枠を消費しない
  const endorsementIds = endorsementIdSet(config);
  if (evidenceIds.filter((id) => !endorsementIds.has(id)).length > MAX_EXECUTIVE_EVIDENCE) {
    throw new RangeError(`根拠は最大${MAX_EXECUTIVE_EVIDENCE}枚までです`);
  }

  const validPanels = new Set(
    evidenceIds.filter((id) => state.panelStates[id] === 'unlocked')
  );
  const alliedEndorsements = new Set(
    state.endorsements.filter((e) => !e.conditional).map((e) => e.endorsementId)
  );
  const ownedEndorsements = new Set(state.endorsements.map((e) => e.endorsementId));
  const presentedAllied = evidenceIds.filter((id) => alliedEndorsements.has(id));
  const presentedOwned = evidenceIds.filter((id) => ownedEndorsements.has(id));

  const anyOf = policy.requiredAnyPanelIds ?? [];
  const missingPanelIds = [
    ...policy.requiredPanelIds.filter((id) => !validPanels.has(id)),
    ...(anyOf.length > 0 && !anyOf.some((id) => validPanels.has(id)) ? [anyOf[0]!] : []),
  ];
  const panelsMet = missingPanelIds.length === 0;
  const synergyIds = policy.synergyEndorsementIds ?? [];
  const synergyMet =
    synergyIds.length > 0 && synergyIds.every((id) => presentedAllied.includes(id));

  let grade: ExecutiveGrade;
  let dialogue: string;
  let comboTriggered = false;
  let cappedByPolicy = false;

  if (policy.isDangerous) {
    grade = 'fail';
    dialogue = policy.failDialogue;
  } else if (panelsMet && synergyMet && policy.scopeKind === 'full_launch') {
    // 追加調査・限定試行は全面承認ではないため、完全突破（合体）にはならない
    grade = 'perfect';
    comboTriggered = true;
    dialogue = [policy.comboDialogue, policy.passDialogue].filter(Boolean).join('\n');
  } else if (panelsMet) {
    grade = 'good';
    dialogue = policy.passDialogue;
  } else if (policy.scopeKind === 'investigation' || policy.scopeKind === 'limited_pilot') {
    grade = 'conditional_pass';
    dialogue = policy.partialDialogue;
  } else {
    grade = 'fail';
    dialogue = policy.failDialogue;
  }

  // 重大地雷の確認が未了なら、他の根拠がそろっていても全面承認にはしない
  const capMissing = (policy.capIfMissingPanelIds ?? []).some((id) => state.panelStates[id] !== 'unlocked');
  if (capMissing && !policy.isDangerous && GRADE_ORDER[grade] > GRADE_ORDER.conditional_pass) {
    grade = 'conditional_pass';
    comboTriggered = false;
    cappedByPolicy = true;
    dialogue = policy.partialDialogue || dialogue;
  }

  // 実務上1点抜けのある案は、根拠がそろっていても上限評価までに留める
  if (
    policy.maxGrade &&
    !policy.isDangerous &&
    GRADE_ORDER[grade] > GRADE_ORDER[policy.maxGrade]
  ) {
    grade = policy.maxGrade;
    comboTriggered = false;
    cappedByPolicy = true;
    dialogue = policy.partialDialogue || dialogue;
  }

  const result: ExecutiveAnswerResult = {
    questionId,
    policyId,
    scopeKind: policy.scopeKind,
    grade,
    comboTriggered,
    comboAllyCharacterId: comboTriggered ? policy.comboAllyCharacterId : undefined,
    dialogue,
    coaching: policy.coaching,
    isDangerous: Boolean(policy.isDangerous),
    missingPanelIds:
      grade === 'perfect' || grade === 'good' || cappedByPolicy ? [] : missingPanelIds,
    evidenceIds: [...validPanels, ...presentedOwned],
    score: policy.isDangerous ? 0 : GRADE_POINTS[grade],
  };

  const log: NemawashiTurnLog = {
    kind: 'executive',
    targetId: questionId,
    summary: `${question.order}問目 ${policy.label}: ${grade}`,
    dialogue,
    coaching: policy.coaching,
    usedSpareAction: false,
  };

  return {
    state: {
      ...state,
      executiveResults: [...state.executiveResults, result],
      logs: [...state.logs, log],
    },
    result,
  };
}

/** 主要パネル（severity が bonus 以外）のうち、会議の時点で解放済みの割合。ヒアリングで何を押さえたかの目安 */
export function keyPanelCoverage(
  state: NemawashiSessionState,
  scenario: CaseScenario
): number {
  const key = scenario.panels.filter((p) => p.severity !== 'bonus');
  if (key.length === 0) return 1;
  return key.filter((p) => state.panelStates[p.id] === 'unlocked').length / key.length;
}

/** 大局回答75点満点（主要パネルの発掘率で最大半分まで目減り） ＋ 根回し25点満点（味方1人あたり約8点、条件付きは4点） */
function computeMeetingScore(
  state: NemawashiSessionState,
  config: NemawashiConfig,
  coverage: number
): number {
  const results = state.executiveResults;
  const stakeholderCount = Math.max(config.stakeholders.length, 1);
  const alliedCount = config.stakeholders.filter(
    (s) => state.stakeholderStates[s.id] === 'allied'
  ).length;
  const conditionalCount = config.stakeholders.filter(
    (s) => state.stakeholderStates[s.id] === 'conditional'
  ).length;
  const answerAvg =
    results.length === 0
      ? 0
      : results.reduce((sum, r) => sum + r.score, 0) / config.executiveQuestions.length;
  const allyPoints =
    (alliedCount * 25) / stakeholderCount + (conditionalCount * 12.5) / stakeholderCount;
  const answerPoints = answerAvg * 0.75 * (0.5 + 0.5 * coverage);
  return Math.min(100, Math.max(0, Math.round(answerPoints + allyPoints)));
}

// --- 懸念への応答精度（ADR-0017）: 仲間集めの miss を記録し、総合点の減点とランク上限に反映 ---
const MISS_PENALTY_PER = 3;
const MISS_PENALTY_MAX = 12;
const RANK_ORDER: Record<NemawashiRank, number> = { S: 4, A: 3, B: 2, C: 1, F: 0 };

/** 仲間集めの miss 回数（未設定の旧状態は0回） */
export function countStakeholderMisses(state: NemawashiSessionState): number {
  return state.stakeholderMisses?.length ?? 0;
}

/** miss 回数 → 総合点の減点（0/3/6/9、4回以上は12で打ち止め） */
export function responseAccuracyPenalty(missCount: number): number {
  return Math.min(MISS_PENALTY_MAX, Math.max(0, missCount) * MISS_PENALTY_PER);
}

/** miss 回数 → ランク上限（0回は上限なし、1〜2回はA、3回以上はB） */
export function responseAccuracyRankCap(missCount: number): NemawashiRank | undefined {
  if (missCount <= 0) return undefined;
  return missCount >= 3 ? 'B' : 'A';
}

/** 基礎点・基礎ランクに減点と上限を適用する。もとが上限より低いランクは引き上げない */
export function applyResponseAccuracy(
  baseScore: number,
  baseRank: NemawashiRank,
  missCount: number
): { score: number; rank: NemawashiRank; breakdown: ResponseAccuracyBreakdown } {
  const penalty = responseAccuracyPenalty(missCount);
  const rankCap = responseAccuracyRankCap(missCount);
  const rank = rankCap && RANK_ORDER[baseRank] > RANK_ORDER[rankCap] ? rankCap : baseRank;
  return {
    score: Math.max(0, baseScore - penalty),
    rank,
    breakdown: { missCount, baseScore, penalty, baseRank, ...(rankCap ? { rankCap } : {}) },
  };
}

function recordStakeholderMiss(
  state: NemawashiSessionState,
  miss: StakeholderMissRecord
): { state: NemawashiSessionState; delta: number } {
  const before = countStakeholderMisses(state);
  const delta = responseAccuracyPenalty(before + 1) - responseAccuracyPenalty(before);
  return {
    state: { ...state, stakeholderMisses: [...(state.stakeholderMisses ?? []), miss] },
    delta,
  };
}

// --- 話し合いの余裕（ADR-0019）: 相手ID／決裁の質問IDごとに3回まで。使い切るとその話題を打ち切る ---
export const TENSION_LIMIT = 3;
/** 打ち切りを使わない案件（CASE-01 のチュートリアル。最初の外れから具体的に説明する） */
const TENSION_EXEMPT_SCENARIO_IDS: ReadonlySet<string> = new Set(['case00_tutorial']);

/** この案件で「話し合いの余裕」を使うか（チュートリアルは使わない。ガイド表示の有無とは無関係） */
export function isTensionEnabled(scenarioId: string): boolean {
  return !TENSION_EXEMPT_SCENARIO_IDS.has(scenarioId);
}

/** 相手／懸念ごとの余裕の消費数（未設定は0） */
export function getTensionSpent(state: NemawashiSessionState, key: string): number {
  return state.tensionSpent?.[key] ?? 0;
}

/** 余裕を使い切って打ち切った相手／懸念か */
export function isTopicClosed(state: NemawashiSessionState, key: string): boolean {
  return Boolean(state.closedTopics?.[key]);
}

/** 打ち切った話題の一覧（UI の進行判定用） */
export function getTopicClosure(state: NemawashiSessionState, key: string): TopicClosure | undefined {
  return state.closedTopics?.[key];
}

/** 余裕を1つ使う。打ち切り対象外の案件では何もしない。上限に達したら closed=true（打ち切り処理は呼び出し側） */
function spendTension(
  state: NemawashiSessionState,
  key: string
): { state: NemawashiSessionState; update?: TensionUpdate } {
  if (!isTensionEnabled(state.scenarioId)) return { state };
  const spent = Math.min(TENSION_LIMIT, getTensionSpent(state, key) + 1);
  return {
    state: { ...state, tensionSpent: { ...(state.tensionSpent ?? {}), [key]: spent } },
    update: { spent, limit: TENSION_LIMIT, consumed: true, closed: spent >= TENSION_LIMIT },
  };
}

/** 余裕を使わなかった操作の現在値（UI の表示更新用。対象外の案件では未設定） */
function tensionSnapshot(state: NemawashiSessionState, key: string): TensionUpdate | undefined {
  if (!isTensionEnabled(state.scenarioId)) return undefined;
  return { spent: getTensionSpent(state, key), limit: TENSION_LIMIT, consumed: false, closed: false };
}

function tensionStageOf(update: TensionUpdate | undefined): TensionStage | undefined {
  if (!update?.consumed) return undefined;
  if (update.closed) return 'closed';
  return update.spent >= update.limit - 1 ? 'warn' : 'first';
}

/**
 * 仲間集めの打ち切り: 未合意なら保留（その会議では再訪不可）、既に条件付き合意があればそれを維持して再交渉だけ終える。
 * 途中の刺さり・3択待ちは消し、訪問済みにする（「次の一手」・全員決着の判定で決着扱いになる）。
 */
function closeStakeholderTalk(
  state: NemawashiSessionState,
  stakeholder: NemawashiStakeholder,
  dialogue: string,
  coaching: string
): NemawashiSessionState {
  const id = stakeholder.id;
  const prev = state.stakeholderStates[id] ?? 'unvisited';
  const kept: StakeholderStatus = prev === 'conditional' || prev === 'allied' ? prev : 'hold';
  const pending = state.pendingHookHits;
  const restPending = pending
    ? Object.fromEntries(Object.entries(pending).filter(([k]) => k !== id))
    : undefined;
  return {
    ...state,
    stakeholderStates: { ...state.stakeholderStates, [id]: kept },
    visitedStakeholderIds: state.visitedStakeholderIds.includes(id)
      ? state.visitedStakeholderIds
      : [...state.visitedStakeholderIds, id],
    softenedIds: state.softenedIds.filter((x) => x !== id),
    ...(pending ? { pendingHookHits: restPending } : {}),
    closedTopics: {
      ...(state.closedTopics ?? {}),
      [id]: { kind: 'stakeholder', reason: 'tension_exhausted', keptStatus: kept },
    },
    logs: [
      ...state.logs,
      {
        kind: 'visit',
        targetId: id,
        summary: `${stakeholder.departmentLabel}: 打ち切り（${kept}）`,
        dialogue,
        coaching,
        usedSpareAction: false,
      },
    ],
  };
}

/** 決裁の打ち切り: その懸念を fail・0点で決着させ、残りの懸念へ進める（最終決裁は既存の失敗規則） */
function closeExecutiveTalk(
  state: NemawashiSessionState,
  question: ExecutiveQuestion,
  dialogue: string,
  coaching: string
): NemawashiSessionState {
  const assistedBy = { ...state.assistedBy };
  delete assistedBy[question.id];
  const result: ExecutiveAnswerResult = {
    questionId: question.id,
    policyId: TALK_CLOSED_POLICY_ID,
    scopeKind: 'investigation',
    grade: 'fail',
    comboTriggered: false,
    dialogue,
    coaching,
    isDangerous: false,
    missingPanelIds: [],
    evidenceIds: state.executivePlays[question.id] ?? [],
    score: 0,
  };
  return {
    ...state,
    executiveResults: [...state.executiveResults, result],
    softenedIds: state.softenedIds.filter((x) => x !== question.id),
    assistedBy,
    closedTopics: {
      ...(state.closedTopics ?? {}),
      [question.id]: { kind: 'executive', reason: 'tension_exhausted' },
    },
    logs: [
      ...state.logs,
      {
        kind: 'executive',
        targetId: question.id,
        summary: `${question.order}問目: 打ち切り（fail）`,
        dialogue,
        coaching,
        usedSpareAction: false,
      },
    ],
  };
}

/** 打ち切りで決着した決裁の懸念の policyId */
export const TALK_CLOSED_POLICY_ID = 'talk_closed';

/**
 * 打ち切り・決着後に一度だけ出す振り返り（相手の関心／出した根拠／噛み合わなかった点）。
 * 余裕を一度も使っていない話題・打ち切り対象外の案件では undefined（外しの時点で具体的に説明済み）。
 */
export function buildTalkReflection(
  state: NemawashiSessionState,
  scenario: CaseScenario,
  target: MeetingTarget
): TalkReflection | undefined {
  if (!isTensionEnabled(scenario.id) || getTensionSpent(state, target.id) === 0) return undefined;
  const config = requireConfig(scenario);
  const meeting = meetingOf(config, target, state);
  const misses =
    target.kind === 'stakeholder'
      ? (state.stakeholderMisses ?? []).filter((m) => m.stakeholderId === target.id)
      : (state.executiveMisses ?? []).filter((m) => m.questionId === target.id);
  const evidence = [...new Set(misses.map((m) => meetingCardLabel(config, scenario, m.cardId)))];
  const missedHooks = [...new Set(misses.map((m) => m.hookId))]
    .map((id) => meeting.hooks.find((h) => h.id === id))
    .filter((h): h is MeetingHook => Boolean(h));
  const focus = missedHooks.length > 0 ? missedHooks : meeting.hooks;
  const mismatch = focus
    .map((h) => h.missCoaching || `相手が判断したいのは${topicOf(h)}。`)
    .join(' ');
  return {
    interest: meeting.hooks.map(topicOf).join('・'),
    evidence,
    mismatch:
      mismatch ||
      `相手が判断したいのは${meeting.hooks.map(topicOf).join('と')}。手札の事実がそれに答えるかを確かめてから出す。`,
    closed: isTopicClosed(state, target.id),
  };
}

/** 決裁: 残っている論点に答えられる事実が、いま実際に選べる手札（出し済み・お墨付きを除く）にあるか */
function executiveHasAnswerInHand(
  state: NemawashiSessionState,
  scenario: CaseScenario,
  question: ExecutiveQuestion,
  answeredIds: string[]
): boolean {
  const config = requireConfig(scenario);
  const played = state.executivePlays[question.id] ?? [];
  const endorsements = endorsementIdSet(config);
  const selectable = new Set(
    getMeetingHand(scenario, state, { kind: 'executive', id: question.id })
      .filter((c) => !c.locked && !endorsements.has(c.cardId) && !played.includes(c.cardId))
      .map((c) => c.cardId)
  );
  const open = question.meeting.hooks.filter((h) => !answeredIds.includes(h.id));
  return (open.length > 0 ? open : question.meeting.hooks).some((h) =>
    h.fitCardIds.some((id) => selectable.has(id))
  );
}

/** 残っている懸念のいずれかに答えられる事実（カード）が、いま手札にあるか */
export function hasAnswerInHand(
  state: NemawashiSessionState,
  scenario: CaseScenario,
  openHooks: MeetingHook[]
): boolean {
  const hand = new Set(listMeetingCardIds(state, scenario));
  return openHooks.some((h) => h.fitCardIds.some((id) => hand.has(id)));
}

/** 会議中の決裁承認メーター（0〜100）。最終スコアと同じ式で現在地を返す */
export function previewApprovalPercent(
  state: NemawashiSessionState,
  scenario: CaseScenario
): number {
  return computeMeetingScore(state, requireConfig(scenario), keyPanelCoverage(state, scenario));
}

/**
 * 最終決裁は「回答の出来」ではなく「承認された実施範囲」で決める。
 * 追加調査・限定試行を選んだ懸念があれば、評価が良くても全面承認にはならない。
 * 統制（governance）の懸念が通らなかったときは、他の質問の成功で限定試行へ救済しない。
 * 危険な方針（isDangerous）を1問でも選んだら、追加調査止まり（失敗が2問以上・統制なら保留）。
 */
function decide(
  results: ExecutiveAnswerResult[],
  config: NemawashiConfig
): NemawashiDecision {
  const questionCount = config.executiveQuestions.length;
  const failed = results.filter((r) => r.grade === 'fail');
  if (results.length < questionCount || failed.length >= 2) return 'hold';
  const governanceFailed = failed.some(
    (r) => config.executiveQuestions.find((q) => q.id === r.questionId)?.theme === 'governance'
  );
  if (governanceFailed) return 'hold';
  // 危険な方針を押し通して炎上したら、計画は凍結（保留）。決裁は「最終的にどうなったか」を表す（ADR-0009 追補）
  if (results.some((r) => r.riskRecheck?.outcome === 'burned')) return 'hold';
  // 危険な方針を1問でも選んだら、他の問いが最善でも承認・限定試行にはしない（危険案の撤回と代替案の合意が済んでいない）
  if (results.some((r) => r.isDangerous)) return 'investigation';
  const passed = results.filter((r) => r.grade !== 'fail');
  if (passed.some((r) => r.scopeKind === 'investigation')) return 'investigation';
  // 決裁バトルで有効な根拠（事実パネル等）を1枚も出せていないなら、承認・限定試行までは進めない（追加調査止まり。P1-4）
  if (!results.some((r) => r.evidenceIds.length > 0)) return 'investigation';
  if (
    passed.some((r) => r.scopeKind === 'limited_pilot') ||
    failed.length === 1 ||
    passed.some((r) => r.grade === 'conditional_pass')
  ) {
    return 'limited_pilot';
  }
  return 'approved';
}

interface ReflectionCandidate {
  weight: number;
  reflection: CausalReflection;
}

/** パネルを確定（unlocked）にできるヒアリングカードID（反応定義から静的に求める） */
function panelUnlockerCardIds(scenario: CaseScenario, panelId: string): Set<string> {
  const ids = new Set<string>();
  for (const st of scenario.statements) {
    for (const t of st.targets) {
      const all = { ...t.reactions, ...(t.chainReactions ?? {}) };
      if (t.panelId === panelId) {
        for (const cid of t.effectiveCardIds) ids.add(cid);
        for (const [cid, r] of Object.entries(all)) {
          if (r.revealTo === 'unlocked') ids.add(cid);
        }
      }
      for (const [cid, r] of Object.entries(all)) {
        if ((r.additionalPanelUpdates ?? []).some((u) => u.panelId === panelId && u.revealTo === 'unlocked')) {
          ids.add(cid);
        }
      }
    }
  }
  ids.delete('default_miss');
  return ids;
}

/** 解放判定に使う基準（プレイヤーのレベル、または持ち込みデッキ） */
interface UnlockBasis {
  playerLevel?: number;
  deckCardIds?: string[];
}

/**
 * まだ確定していない根拠パネルが、今のレベルでは聞き出せないか（ADR-0012）。
 * 根回しの予備1手で回収できるパネルや、確定手段が見つからないパネルは対象外。
 */
function isPanelLockedByLevel(
  scenario: CaseScenario,
  config: NemawashiConfig,
  state: NemawashiSessionState,
  panelId: string,
  basis: UnlockBasis
): boolean {
  if (state.panelStates[panelId] === 'unlocked') return false;
  if (config.stakeholders.some((s) => s.recovery.panelId === panelId)) return false;
  const lookup: Record<string, { unlockLevel: number }> = { ...COMMON_CARDS_BY_ID };
  for (const c of scenario.caseCards) lookup[c.id] = c;
  const unlockers = [...panelUnlockerCardIds(scenario, panelId)]
    .map((id) => ({ id, card: lookup[id] }))
    .filter((u): u is { id: string; card: { unlockLevel: number } } => Boolean(u.card));
  if (unlockers.length === 0) return false;
  if (basis.playerLevel !== undefined) {
    return unlockers.every((u) => u.card.unlockLevel > basis.playerLevel!);
  }
  if (basis.deckCardIds && basis.deckCardIds.length > 0) {
    const deck = new Set(basis.deckCardIds);
    const deckLevel = basis.deckCardIds.reduce(
      (m, id) => Math.max(m, lookup[id]?.unlockLevel ?? 1),
      1
    );
    return unlockers.every((u) => !deck.has(u.id) && u.card.unlockLevel > deckLevel);
  }
  return false;
}

/** 相手の協力に要る根拠のうち、今のレベルでは聞き出せないもの */
function levelLockedPanelIds(
  scenario: CaseScenario,
  config: NemawashiConfig,
  state: NemawashiSessionState,
  stakeholderId: string,
  basis: UnlockBasis
): string[] {
  const s = config.stakeholders.find((x) => x.id === stakeholderId);
  const required = s?.approaches[0]?.requiredPanelIds ?? [];
  return required.filter((id) => isPanelLockedByLevel(scenario, config, state, id, basis));
}

function buildReflection(
  state: NemawashiSessionState,
  scenario: CaseScenario,
  config: NemawashiConfig,
  hearing: HearingSessionState | null,
  basis: UnlockBasis,
  decision: NemawashiDecision
): CausalReflection {
  const candidates: ReflectionCandidate[] = [];
  const exec = executiveTitle(scenario, config);
  const alliedNames = config.stakeholders
    .filter((s) => state.stakeholderStates[s.id] === 'allied')
    .map((s) => s.departmentLabel);
  const burnedHere = state.executiveResults.some((r) => r.riskRecheck?.outcome === 'burned');
  const workedBase =
    alliedNames.length > 0
      ? burnedHere
        ? `${alliedNames.join('・')}を味方にできていたが、選んだ方針が協力の条件と食い違い、その土台を活かせなかった。`
        : `${alliedNames.join('・')}を味方にできたことが土台になった。`
      : state.executiveResults.some((r) => r.grade === 'conditional_pass')
        ? '味方ゼロでも、確認できていない点を明示して進めた判断は前進につながった。'
        : '会議の場に最後まで臨んだことで、どの根回しと根拠が足りなかったかが見える形になった。';

  for (const r of state.executiveResults) {
    const q = config.executiveQuestions.find((x) => x.id === r.questionId);
    const label = q ? `第${q.order}問` : r.questionId;
    const missing = r.missingPanelIds.map((id) => missingPanelLabel(scenario, state, id));
    if (r.isDangerous && r.riskRecheck) {
      const policy = q?.policies.find((p) => p.id === r.policyId);
      candidates.push({
        weight: (r.riskRecheck.outcome === 'burned' ? 220 : 200) - (q?.order ?? 0),
        reflection: riskReflection(scenario, state, label, policy, r, workedBase),
      });
    } else if (r.isDangerous) {
      // 危険な方針は「通らなかった」だけでなく、決裁全体の上限を下げた理由として最優先で振り返る
      const policyLabel = q?.policies.find((p) => p.id === r.policyId)?.label;
      const outcome = decision === 'hold' ? '保留' : '追加調査止まり';
      candidates.push({
        weight: 200 - (q?.order ?? 0),
        reflection: {
          headline: `${label}で危険な方針${policyLabel ? `「${policyLabel}」` : ''}を選んだため、決裁は${outcome}になった`,
          whatHappened: r.dialogue,
          betterMove: `${r.coaching}（危険な方針を一度でも出すと、ほかの問いで最善を選んでも${exec}は承認しない。その方針を取り下げ、味方と合意した進め方で答え直す必要がある）`,
          whatWorked: workedBase,
        },
      });
    } else if (r.policyId === TALK_CLOSED_POLICY_ID) {
      // ADR-0019: 論点のずれが続いて打ち切った懸念は、方針の誤りではなく「懸念を読み直さなかった」ことを振り返る
      const topics = q ? q.meeting.hooks.map(topicOf).join('と') : '';
      candidates.push({
        weight: 101 - (q?.order ?? 0),
        reflection: {
          headline: `${label}は論点のずれが続き、話し合いが打ち切られた`,
          whatHappened: r.dialogue,
          betterMove: `${exec}が判断したかったのは${topics || 'その懸念'}。的外れな根拠を重ねず、懸念の言葉を読み直してから、それに答える事実を出す。`,
          whatWorked: workedBase,
        },
      });
    } else if (r.grade === 'fail') {
      candidates.push({
        weight: 100 - (q?.order ?? 0),
        reflection: {
          headline: `${label}で方針が通らなかった`,
          whatHappened: r.dialogue,
          betterMove: r.coaching,
          whatWorked: workedBase,
        },
      });
    } else if (r.grade === 'conditional_pass') {
      candidates.push({
        weight: 50 - (q?.order ?? 0),
        reflection: {
          headline: `${label}は未確認事項を明示した着地で前進した`,
          whatHappened: r.dialogue,
          betterMove:
            missing.length > 0
              ? `根拠が足りなかったのは「${missing.join('」「')}」。事前に確認してお墨付きと合わせれば、合体で最高評価を狙えた。`
              : r.coaching,
          whatWorked: '完全な裏付けがない場面で、無理に全面展開せず現実的な着地を選んだ。',
        },
      });
    }
  }

  for (const s of config.stakeholders) {
    const status = state.stakeholderStates[s.id];
    const approach = s.approaches[0];
    const closure = state.closedTopics?.[s.id];
    if (closure && status === 'hold') {
      // ADR-0019: 余裕を使い切って打ち切った相手。保留の一般論ではなく、論点のずれが原因だったと振り返る
      const topics = getActiveStakeholderMeeting(s, state).hooks.map(topicOf).join('と');
      candidates.push({
        weight: 66,
        reflection: {
          headline: `${s.departmentLabel}との相談は、論点のずれが続いて打ち切られた`,
          whatHappened: `${s.departmentLabel}の懸念に合わない根拠や進め方を重ね、今日は協力を約束してもらえなかった。`,
          betterMove: `${s.departmentLabel}が判断したかったのは${topics || 'その懸念'}。手札の事実がそれに答えるかを一枚ずつ確かめてから出す。`,
          whatWorked: workedBase,
        },
      });
      continue;
    }
    if (status === 'conditional') {
      const priorNames = (approach?.preferredPriorAllyIds ?? []).map((id) =>
        departmentLabel(config, id)
      );
      // ADR-0012: 今のレベルでは聞き出せない根拠が要る相手を「先に味方に」と勧めない
      const ownLocked = levelLockedPanelIds(scenario, config, state, s.id, basis);
      const lockedPrior = (approach?.preferredPriorAllyIds ?? [])
        .filter((id) => state.stakeholderStates[id] !== 'allied')
        .map((id) => ({ id, panels: levelLockedPanelIds(scenario, config, state, id, basis) }))
        .find((p) => p.panels.length > 0);
      const lockedLabel = (ids: string[]) =>
        ids.map((id) => missingPanelLabel(scenario, state, id)).join('」「');
      let betterMove: string;
      if (ownLocked.length > 0) {
        betterMove = `${s.departmentLabel}の本音（「${lockedLabel(ownLocked)}」）は、レベルが上がると聞き出せるようになる。聞き出せれば、全面協力まで届く。今回は条件付きの協力を取り付けて進めたのが現実的な一手だった。`;
      } else if (lockedPrior) {
        const priorName = departmentLabel(config, lockedPrior.id);
        betterMove = `${priorName}の本音（「${lockedLabel(lockedPrior.panels)}」）は、レベルが上がると聞き出せるようになる。聞き出せたら、先に${priorName}を味方にしてから訪問すれば、${s.departmentLabel}の全面協力まで届く。今回は条件付きの協力を取り付けて進めたのが現実的な一手だった。`;
      } else if (priorNames.length > 0) {
        betterMove = `先に${priorNames.join('・')}を味方にしてから訪問すれば、一度で全面協力を得られた。`;
      } else {
        betterMove =
          approach?.coachingOnConditional ??
          `${s.departmentLabel}の懸念に答える根拠と具体的な進め方を示せていれば、全面協力を得られた。`;
      }
      candidates.push({
        weight: 70,
        reflection: {
          headline: `${s.departmentLabel}の協力が条件付きに留まった`,
          whatHappened: approach?.conditionalDialogue ?? '',
          betterMove,
          whatWorked: workedBase,
        },
      });
    } else if (status === 'hold' || status === 'unvisited') {
      const ownLocked = levelLockedPanelIds(scenario, config, state, s.id, basis);
      const lockedNote =
        ownLocked.length > 0
          ? `${s.departmentLabel}の本音（「${ownLocked
              .map((id) => missingPanelLabel(scenario, state, id))
              .join('」「')}」）は、レベルが上がると聞き出せるようになる。今回は、手元の事実で懸念に答えて協力の条件を引き出すのが現実的な一手だった。`
          : null;
      candidates.push({
        weight: status === 'hold' ? 65 : 60,
        reflection: {
          headline:
            status === 'hold'
              ? `${s.departmentLabel}への根回しが保留になった`
              : `${s.departmentLabel}に根回しできないまま${exec}に臨んだ`,
          whatHappened:
            status === 'hold' ? approach?.holdDialogue ?? '' : s.openingConcern,
          betterMove:
            lockedNote ??
            approach?.coachingOnHold ??
            `${s.departmentLabel}の懸念に答える根拠をヒアリングで押さえて訪問する。`,
          whatWorked: workedBase,
        },
      });
    }
  }

  const combo = state.executiveResults.find((r) => r.comboTriggered);
  const hearingNote = hearing
    ? `（ヒアリング${hearing.turn}ターンで集めた事実が土台）`
    : '';
  candidates.push({
    weight: 10,
    reflection: {
      headline: combo ? `お墨付きと事実の合体が${exec}を動かした` : '根回しと大局回答がかみ合った',
      whatHappened: combo?.dialogue ?? `主要な論点で${exec}の懸念に答えられた。`,
      betterMove: defaultBetterMove({
        usedSpareAction: state.logs.some((l) => l.usedSpareAction),
        perfect:
          decision === 'approved' &&
          alliedNames.length === config.stakeholders.length &&
          state.executiveResults.length > 0 &&
          state.executiveResults.every((r) => r.grade === 'perfect'),
        missCount: countStakeholderMisses(state),
      }),
      whatWorked: `${workedBase}${hearingNote}`,
    },
  });

  return candidates.reduce((best, c) => (c.weight > best.weight ? c : best)).reflection;
}

export function buildNemawashiFinalSummary(
  state: NemawashiSessionState,
  scenario: CaseScenario,
  hearing: HearingSessionState | null,
  options: { playerLevel?: number } = {}
): NemawashiFinalSummary {
  const config = requireConfig(scenario);
  const results = state.executiveResults;
  const decision = decide(results, config);

  const alliedCount = config.stakeholders.filter(
    (s) => state.stakeholderStates[s.id] === 'allied'
  ).length;
  const comboCount = results.filter((r) => r.comboTriggered).length;
  const failCount = results.filter((r) => r.grade === 'fail').length;

  const coverage = keyPanelCoverage(state, scenario);
  const score = computeMeetingScore(state, config, coverage);

  // 「前進できた」「案件が承認された」「学習目標を達成した」を分ける。
  // 追加調査止まり・根拠ゼロは前進として扱うが、教材修了（B以上）にはしない。
  let rank: NemawashiRank;
  if (decision === 'hold') {
    rank = score >= 30 ? 'C' : 'F';
  } else if (decision === 'investigation') {
    rank = coverage === 0 && alliedCount === 0 ? 'F' : 'C';
  } else if (
    decision === 'approved' &&
    coverage >= 1 &&
    alliedCount === config.stakeholders.length &&
    results.every((r) => r.grade === 'perfect')
  ) {
    rank = 'S';
  } else if (decision === 'approved' && failCount === 0 && score >= 70) {
    rank = 'A';
  } else {
    rank = coverage >= 0.4 ? 'B' : 'C';
  }
  // 決裁バトルで根拠を1枚も提示していないなら、点数にかかわらず B 以上（教材修了）にしない
  const evidenceShown = results.some((r) => r.evidenceIds.length > 0);
  if (!evidenceShown && (rank === 'S' || rank === 'A' || rank === 'B')) {
    rank = 'C';
  }
  // 危険な方針を1問でも選んだら、決裁の種別にかかわらずランクは C 以下（教材修了にしない）
  if (results.some((r) => r.isDangerous) && (rank === 'S' || rank === 'A' || rank === 'B')) {
    rank = 'C';
  }
  // 懸念への応答精度（ADR-0017）: 仲間集めの miss だけ減点・ランク上限。無ミスなら不変
  const accuracy = applyResponseAccuracy(score, rank, countStakeholderMisses(state));

  return {
    decision,
    score: accuracy.score,
    rank: accuracy.rank,
    alliedCount,
    comboCount,
    agreements: state.agreements,
    reflection: buildReflection(state, scenario, config, hearing, {
      playerLevel: options.playerLevel,
      deckCardIds: hearing?.deckCardIds,
    }, decision),
    transferQuiz: config.transferQuiz,
    ...(state.workloadEffects ? { workloadNotes: state.workloadEffects.retroNotes } : {}),
    riskAftermaths: listRiskAftermaths(state, scenario),
    responseAccuracy: accuracy.breakdown,
  };
}

// ===================================================================
// 最終決裁会議（全員同席）: 反論語句 × カードの会話ラリー → 勝負どころ3択
// ===================================================================

/** 立場バッジ。未訪問・保留は「反対」、条件付きは「様子見」、全面協力は「味方」 */
export function getMeetingStance(
  state: NemawashiSessionState,
  stakeholderId: string
): MeetingStance {
  const status = state.stakeholderStates[stakeholderId] ?? 'unvisited';
  if (status === 'allied') return 'ally';
  if (status === 'conditional') return 'wait';
  return 'oppose';
}

/** 手札: 解放済みの事実パネル（シナリオ順）＋獲得済みのお墨付き */
export function listMeetingCardIds(
  state: NemawashiSessionState,
  scenario: CaseScenario
): string[] {
  const panels = scenario.panels
    .filter((p) => state.panelStates[p.id] === 'unlocked')
    .map((p) => p.id);
  return [...panels, ...state.endorsements.map((e) => e.endorsementId)];
}

/** 候補枠の上限・下限（全手札を並べず、いま効きそうな数枚に絞る） */
export const MIN_MEETING_CANDIDATES = 3;
export const MAX_MEETING_CANDIDATES = 4;
/** 🔒未獲得カードとして同時に見せる最大枚数 */
const MAX_LOCKED_CANDIDATES = 2;

/**
 * いま向き合っている相手向けの候補カードを3〜4枚にピックアップする（決定論）。
 * 1) 相手の反論語句に刺さる手持ちカード  2) 刺さるはずだったが未解放の事実を🔒未獲得カードで（最大2枚）
 * 3) 不足分を、刺さらない手持ちカードのダミーで補う。並びは決定的シャッフルで正解位置が固定されない。
 * シナリオの candidateCardIds があれば、刺さる候補の母集団としてそちらを優先する。
 * hookId を渡すと、その反論語句1つに刺さるカード中心にピックアップする（getMeetingHand が全語句ぶんを束ねて手札にする）。
 * 社長向けの候補にお墨付きは含めない（味方は追及で自分から助け舟を出す）。
 */
export function getRecommendedMeetingCards(
  scenario: CaseScenario,
  state: NemawashiSessionState,
  target: MeetingTarget,
  hookId?: string
): MeetingCandidateCard[] {
  const config = requireConfig(scenario);
  const meeting = meetingOf(config, target, state);

  const endorsementIds = endorsementIdSet(config);
  const isOwnable = (id: string) => target.kind !== 'executive' || !endorsementIds.has(id);
  const owned = listMeetingCardIds(state, scenario).filter(isOwnable);
  const ownedSet = new Set(owned);
  const focusHook = hookId ? meeting.hooks.find((h) => h.id === hookId) : undefined;
  if (hookId && !focusHook) throw new Error(`未定義の反論語句です: ${hookId}`);
  const hooksInScope = focusHook ? [focusHook] : meeting.hooks;
  const relevant = [
    ...new Set(
      focusHook
        ? focusHook.fitCardIds
        : (meeting.candidateCardIds ?? meeting.hooks.flatMap((h) => h.fitCardIds))
    ),
  ].filter(isOwnable);
  const panelIds = new Set(scenario.panels.map((p) => p.id));

  const lockedIds = relevant
    .filter((id) => panelIds.has(id) && !ownedSet.has(id))
    .slice(0, MAX_LOCKED_CANDIDATES);
  // どの反論語句にも最低1枚は刺さる手持ちを残す（詰まり防止）→ 残りの刺さる手持ち → ダミーの順で埋める
  const cover = hooksInScope
    .map((h) => h.fitCardIds.find((id) => ownedSet.has(id)))
    .filter((id): id is string => Boolean(id));
  const fitPool = [...new Set([...cover, ...relevant.filter((id) => ownedSet.has(id))])];
  const fitCap = Math.max(
    MAX_MEETING_CANDIDATES - 1 - lockedIds.length,
    Math.min(new Set(cover).size, MAX_MEETING_CANDIDATES - lockedIds.length)
  );
  const fitIds = fitPool.slice(0, fitCap);
  const dummyPool = owned.filter((id) => !relevant.includes(id));
  const used = lockedIds.length + fitIds.length;
  const dummyCount = Math.min(
    dummyPool.length,
    MAX_MEETING_CANDIDATES - used,
    Math.max(MIN_MEETING_CANDIDATES - used, 1)
  );
  const dummyIds = shuffleOptionsDeterministic(dummyPool, scenario.id, `${target.id}${focusHook ? `:${focusHook.id}` : ''}:dummy`).slice(
    0,
    dummyCount
  );

  const picked = shuffleOptionsDeterministic(
    [...lockedIds, ...fitIds, ...dummyIds],
    scenario.id,
    `${target.id}${focusHook ? `:${focusHook.id}` : ''}:cards`
  );

  return picked.map((cardId) => {
    if (!lockedIds.includes(cardId)) return { cardId, locked: false };
    const recoverer =
      state.spareActionsLeft > 0
        ? config.stakeholders.find((s) => s.recovery.panelId === cardId)
        : undefined;
    return {
      cardId,
      locked: true,
      fogTitle: scenario.panels.find((p) => p.id === cardId)?.fogTitle,
      recoveryStakeholderId: recoverer?.id,
    };
  });
}

/** いま話す懸念（仲間集めは聞き込みからの引き継ぎ後の懸念を含む。ADR-0018） */
function meetingOf(config: NemawashiConfig, target: MeetingTarget, state: NemawashiSessionState) {
  const meeting =
    target.kind === 'stakeholder'
      ? getActiveStakeholderMeeting(findStakeholder(config, target.id), state)
      : config.executiveQuestions.find((q) => q.id === target.id)?.meeting;
  if (!meeting) throw new Error(`未定義の会議相手です: ${target.id}`);
  return meeting;
}

/** 仲間集めで、語句が2つ以上ある相手は全語句に刺さってはじめて軟化する（1つなら従来どおり1枚で軟化） */
export function requiresAllHooks(meeting: StakeholderMeeting): boolean {
  return meeting.hooks.length >= 2;
}

/** 今回の切り返しで刺さり済みの語句ID（仲間集め・語句2つ以上の相手のみ。軟化・再挑戦で空に戻る） */
export function getPendingHookHits(state: NemawashiSessionState, stakeholderId: string): string[] {
  return state.pendingHookHits?.[stakeholderId] ?? [];
}

/** いま手札を向けるべき語句（語句2つ以上の仲間集めでは、今回まだ刺さっていない語句だけ） */
function openHooksOf(
  meeting: { hooks: MeetingHook[] },
  state: NemawashiSessionState,
  target: MeetingTarget
): MeetingHook[] {
  if (target.kind !== 'stakeholder') return meeting.hooks;
  const pending = new Set(getPendingHookHits(state, target.id));
  if (pending.size === 0) return meeting.hooks;
  const open = meeting.hooks.filter((h) => !pending.has(h.id));
  return open.length > 0 ? open : meeting.hooks;
}

/**
 * 語句選択なしの手札（ADR-0014）: いまの相手／懸念の全反論語句について getRecommendedMeetingCards を引いた和集合。
 * 各語句の候補（刺さる手持ち＋ダミー＋🔒未獲得）をそのまま束ねるので、刺さるカードだけが並ぶことはない。
 * 🔒未獲得は最大 MAX_LOCKED_CANDIDATES 枚。並びは決定的シャッフルで、正解位置が固定されない。
 */
export function getMeetingHand(
  scenario: CaseScenario,
  state: NemawashiSessionState,
  target: MeetingTarget
): MeetingCandidateCard[] {
  const config = requireConfig(scenario);
  const meeting = meetingOf(config, target, state);
  const byId = new Map<string, MeetingCandidateCard>();
  // 語句2つ以上の相手に1つ目が刺さったら、残りの語句の候補だけに入れ替える（刺さり済み語句の候補は外す）
  for (const hook of openHooksOf(meeting, state, target)) {
    for (const cand of getRecommendedMeetingCards(scenario, state, target, hook.id)) {
      if (!byId.has(cand.cardId)) byId.set(cand.cardId, cand);
    }
  }
  // 刺さり済み語句にしか刺さらないカードは、残りの語句のダミーにも出さない（同じ切り返しの出し直しを防ぐ）
  if (target.kind === 'stakeholder') {
    const pending = new Set(getPendingHookHits(state, target.id));
    if (pending.size > 0) {
      const open = meeting.hooks.filter((h) => !pending.has(h.id));
      const spent = new Set(
        meeting.hooks
          .filter((x) => pending.has(x.id))
          .flatMap((h) => h.fitCardIds)
          .filter((id) => !open.some((o) => o.fitCardIds.includes(id)))
      );
      for (const id of spent) byId.delete(id);
      // 外した分で手札が薄くなったら、ほかの手持ち（刺さらないダミー）で最低枚数まで補う
      const unlockedCount = () => [...byId.values()].filter((c) => !c.locked).length;
      const filler = shuffleOptionsDeterministic(
        listMeetingCardIds(state, scenario).filter((id) => !spent.has(id) && !byId.has(id)),
        scenario.id,
        `${target.id}:refill`
      );
      for (const id of filler) {
        if (unlockedCount() >= MIN_MEETING_CANDIDATES) break;
        byId.set(id, { cardId: id, locked: false });
      }
    }
  }
  const all = [...byId.values()];
  const lockedKeep = new Set(
    all.filter((c) => c.locked).slice(0, MAX_LOCKED_CANDIDATES).map((c) => c.cardId)
  );
  const kept = all.filter((c) => !c.locked || lockedKeep.has(c.cardId));
  const order = shuffleOptionsDeterministic(
    kept.map((c) => c.cardId),
    scenario.id,
    `${target.id}:hand`
  );
  return order.map((id) => byId.get(id)!);
}

/**
 * 出したカードがどの反論語句に向いたかを自動で決める（ADR-0014）。
 * 刺さる語句があれば「まだ刺さっていない最初の語句」（全部刺さり済みなら最初の刺さる語句）。
 * どれにも刺さらなければ、そのカードをダミー候補として出していた語句（未解決を優先）の返しとコーチングを使う。
 */
export function resolveMeetingHookForCard(
  scenario: CaseScenario,
  state: NemawashiSessionState,
  target: MeetingTarget,
  cardId: string
): { hookId: string; fit: boolean } {
  const config = requireConfig(scenario);
  const meeting = meetingOf(config, target, state);
  if (meeting.hooks.length === 0) throw new Error(`反論語句が未定義です: ${target.id}`);
  // 語句2つ以上の仲間集めでは、今回すでに刺さった語句は対象外（残りの語句に刺さらなければ miss）
  const hooks = openHooksOf(meeting, state, target);
  const hit = new Set(answeredHookIdsOf(meeting, state, target));
  const unresolvedFirst = (list: MeetingHook[]) => list.find((h) => !hit.has(h.id)) ?? list[0];
  const fitting = hooks.filter((h) => h.fitCardIds.includes(cardId));
  if (fitting.length > 0) return { hookId: unresolvedFirst(fitting)!.id, fit: true };
  const offeredBy = hooks.filter((h) =>
    getRecommendedMeetingCards(scenario, state, target, h.id).some((c) => c.cardId === cardId)
  );
  // ダミーとして出していた語句が答え済みなら、まだ答えていない語句の返しにする（答え済みの論点を「聞いているんだ」と言わない）
  const offeredOpen = offeredBy.filter((h) => !hit.has(h.id));
  const fallback =
    offeredOpen[0] ?? hooks.find((h) => !hit.has(h.id)) ?? offeredBy[0] ?? hooks[0]!;
  return { hookId: fallback.id, fit: false };
}

/**
 * 答え済みの語句ID。決裁では、刺さった語句に加えて、出し済みのカードが刺さる語句も答え済みとみなす
 * （1枚で2つの論点に答えたときに、2つ目を「まだ答えていない」扱いにしない）。
 */
function answeredHookIdsOf(
  meeting: { hooks: MeetingHook[] },
  state: NemawashiSessionState,
  target: MeetingTarget
): string[] {
  const hit = state.hitHookIds[target.id] ?? [];
  if (target.kind !== 'executive') return hit;
  const played = state.executivePlays[target.id] ?? [];
  const covered = meeting.hooks
    .filter((h) => h.fitCardIds.some((c) => played.includes(c)))
    .map((h) => h.id);
  return [...new Set([...hit, ...covered])];
}

/** 語句を選ばずに手札を1枚出す入口。判定・状態遷移は playCardOnStakeholder / playCardOnExecutive と同一 */
export function playMeetingCardAuto(
  state: NemawashiSessionState,
  target: MeetingTarget,
  cardId: string,
  scenario: CaseScenario
): MeetingPlayResult {
  const { hookId } = resolveMeetingHookForCard(scenario, state, target, cardId);
  return target.kind === 'stakeholder'
    ? playCardOnStakeholder(state, target.id, hookId, cardId, scenario)
    : playCardOnExecutive(state, target.id, hookId, cardId, scenario);
}

function withHitHook(
  state: NemawashiSessionState,
  targetKey: string,
  hookId: string
): Record<string, string[]> {
  const prev = state.hitHookIds[targetKey] ?? [];
  return prev.includes(hookId)
    ? state.hitHookIds
    : { ...state.hitHookIds, [targetKey]: [...prev, hookId] };
}

/**
 * 味方化のコーチング。外した切り返しや再挑戦があったのに「一度で味方になった」とは書かない。
 * 「一度で」を外し、外した回数に応じた一言を添える（無ミス・初回はデータの文のまま）。
 */
export function alliedCoaching(
  text: string,
  missCount: number,
  isRevisit: boolean,
  /** 軟化までに刺さった切り返しの数（下線2つの相手は2枚。2枚以上なら「一度で」とは書かない） */
  cardsUsed = 1
): string {
  if (missCount <= 0 && !isRevisit) return cardsUsed > 1 ? text.replace(/一度で/g, '') : text;
  const base = text.replace(/一度で/g, '');
  if (missCount > 0) return `${base}（切り返しを${missCount}回外した分、遠回りにはなった）`;
  return `${base}（再挑戦で届いた）`;
}

/** 合意書の条項は相手ごとに最新の1行（再挑戦で条件付き→全面に昇格したら差し替える） */
function upsertAgreement(
  list: MeetingAgreement[],
  next: MeetingAgreement
): MeetingAgreement[] {
  const idx = list.findIndex((a) => a.sourceId === next.sourceId);
  if (idx === -1) return [...list, next];
  return list.map((a, i) => (i === idx ? next : a));
}

/** お墨付きカードかどうか（社長への切り返しには使えない） */
function endorsementIdSet(config: NemawashiConfig): Set<string> {
  return new Set(
    config.stakeholders.flatMap((s) =>
      s.approaches.flatMap((a) => (a.endorsement ? [a.endorsement.id] : []))
    )
  );
}

function cardPitch(config: NemawashiConfig, cardId: string): string {
  return config.cardFaces[cardId]?.pitch ?? cardId;
}

function findHook(hooks: MeetingHook[], hookId: string): MeetingHook {
  const hook = hooks.find((h) => h.id === hookId);
  if (!hook) throw new Error(`未定義の反論語句です: ${hookId}`);
  return hook;
}

function rejectedPlay(
  state: NemawashiSessionState,
  reason: string,
  playerLine = ''
): MeetingPlayResult {
  const feedback = buildMeetingFeedback({
    scene: 'stakeholder',
    judgement: 'rejected',
    cardId: '',
    cardLabel: '',
    statement: '',
    answeredHooks: [],
    remainingHooks: [],
    rejectedReason: reason,
  });
  return {
    state,
    outcome: 'rejected',
    playerLine,
    reaction: feedback.line,
    coaching: feedback.coaching ?? reason,
    feedbackKind: feedback.kind,
    expression: feedback.expression,
    interrupted: false,
    rejectedReason: reason,
  };
}

/**
 * 部長の反論語句に手札をぶつける。的確なら軟化し、勝負どころ3択へ進める。ズレても手詰まりにはならない。
 * 語句が2つ以上ある相手は、1つ目が刺さると partial（相手が残りの懸念を切り出す）で、全語句に刺さって軟化する（順不同）。
 */
export function playCardOnStakeholder(
  state: NemawashiSessionState,
  stakeholderId: string,
  hookId: string,
  cardId: string,
  scenario: CaseScenario
): MeetingPlayResult {
  const config = requireConfig(scenario);
  const stakeholder = findStakeholder(config, stakeholderId);
  const meeting = getActiveStakeholderMeeting(stakeholder, state);
  const hook = findHook(meeting.hooks, hookId);
  const playerLine = cardPitch(config, cardId);

  const status = state.stakeholderStates[stakeholderId] ?? 'unvisited';
  const isRevisit = state.visitedStakeholderIds.includes(stakeholderId);
  if (isTopicClosed(state, stakeholderId)) {
    return rejectedPlay(state, `${stakeholder.departmentLabel}との相談は打ち切りになりました。今回は再訪できません。`, playerLine);
  }
  if (!listMeetingCardIds(state, scenario).includes(cardId)) {
    return rejectedPlay(state, 'そのカードは手札にありません。', playerLine);
  }
  if (status === 'allied') {
    return rejectedPlay(state, `${stakeholder.departmentLabel}はすでに味方です。`, playerLine);
  }
  if (state.softenedIds.includes(stakeholderId)) {
    return rejectedPlay(state, '相手は軟化しています。勝負どころの3択に進みましょう。', playerLine);
  }
  if (isRevisit && state.spareActionsLeft < 1) {
    return rejectedPlay(state, '予備の1手を使い切っています。再挑戦はできません。', playerLine);
  }

  const multi = requiresAllHooks(meeting);
  const pending = multi ? getPendingHookHits(state, stakeholderId) : [];
  const card = meetingCardGist(config, scenario, cardId);
  const priorMissCount = (state.stakeholderMisses ?? []).filter(
    (m) => m.stakeholderId === stakeholderId
  ).length;
  const revisit =
    isRevisit && (status === 'conditional' || status === 'hold') ? status : undefined;
  const feedbackOf = (
    judgement: 'hit' | 'partial' | 'miss',
    target: MeetingHook,
    answered: string[],
    remaining: string[],
    tensionStage?: TensionStage
  ) =>
    buildMeetingFeedback({
      scene: 'stakeholder',
      judgement,
      cardId,
      cardLabel: meetingCardLabel(config, scenario, cardId),
      cardGist: card.gist,
      cardNegative: card.negative,
      statement: meeting.statement,
      voice: meeting.voice,
      hook: target,
      answeredHooks: meeting.hooks.filter((h) => answered.includes(h.id)),
      remainingHooks: meeting.hooks.filter((h) => remaining.includes(h.id)),
      closingLine: meeting.hitReaction,
      priorMissCount,
      revisit,
      tensionStage,
    });
  const openIds = meeting.hooks.filter((h) => !pending.includes(h.id)).map((h) => h.id);
  /**
   * 外しの共通処理。残りの懸念のどれにも答えられる事実が手札にない（答えようがない）ときは、
   * 選び方の誤りではないので減点も余裕の消費もしない。答えられたのに外したら余裕を1つ使い、3回目で打ち切る（ADR-0019）
   */
  const missWith = (missHook: MeetingHook, withRemaining: boolean): MeetingPlayResult => {
    const unanswerable = !hasAnswerInHand(state, scenario, meeting.hooks.filter((h) => !pending.includes(h.id)));
    const recorded = unanswerable
      ? { state, delta: 0 }
      : recordStakeholderMiss(state, { stakeholderId, hookId: missHook.id, cardId });
    const spent = unanswerable
      ? { state: recorded.state, update: tensionSnapshot(recorded.state, stakeholderId) }
      : spendTension(recorded.state, stakeholderId);
    const fb = feedbackOf('miss', missHook, pending, openIds, tensionStageOf(spent.update));
    const coaching = fb.coaching ?? missHook.missCoaching;
    const closed = Boolean(spent.update?.closed);
    const next = closed ? closeStakeholderTalk(spent.state, stakeholder, fb.line, coaching) : spent.state;
    const reflection = closed
      ? buildTalkReflection(next, scenario, { kind: 'stakeholder', id: stakeholderId })
      : undefined;
    return {
      state: next,
      outcome: 'miss',
      playerLine,
      reaction: fb.line,
      coaching,
      feedbackKind: fb.kind,
      expression: fb.expression,
      interrupted: false,
      accuracyPenaltyDelta: recorded.delta,
      ...(unanswerable ? { unanswerable: true } : {}),
      ...(withRemaining
        ? { remainingHookIds: closed ? [] : meeting.hooks.filter((h) => !pending.includes(h.id)).map((h) => h.id) }
        : {}),
      ...(spent.update ? { tension: spent.update } : {}),
      ...(reflection ? { talkReflection: reflection } : {}),
    };
  };
  if (pending.includes(hookId)) {
    // 今回すでに刺さった語句へ重ねても前に進まない。残りの懸念に向けた返しで miss 扱い
    return missWith(meeting.hooks.find((h) => !pending.includes(h.id)) ?? hook, true);
  }

  if (!hook.fitCardIds.includes(cardId)) {
    return missWith(hook, multi);
  }

  const nextPending = [...pending, hookId];
  const remainingHookIds = multi
    ? meeting.hooks.filter((h) => !nextPending.includes(h.id)).map((h) => h.id)
    : [];
  if (remainingHookIds.length > 0) {
    // 1つ目が刺さった: まだ軟化せず、相手が認めた点と残りの懸念を自分から切り出す
    const fb = feedbackOf('partial', hook, pending, remainingHookIds);
    const reaction = fb.line;
    const coaching = fb.coaching ?? hook.followUpCoaching ?? '';
    const partialLog: NemawashiTurnLog = {
      kind: 'card_play',
      targetId: stakeholderId,
      summary: `${stakeholder.departmentLabel}の懸念の1つに的確な切り返し`,
      dialogue: reaction,
      coaching,
      usedSpareAction: false,
    };
    return {
      state: {
        ...state,
        pendingHookHits: { ...(state.pendingHookHits ?? {}), [stakeholderId]: nextPending },
        hitHookIds: withHitHook(state, stakeholderId, hookId),
        logs: [...state.logs, partialLog],
      },
      outcome: 'hit',
      playerLine,
      reaction,
      coaching,
      feedbackKind: fb.kind,
      expression: fb.expression,
      interrupted: false,
      partial: true,
      remainingHookIds,
      ...(tensionSnapshot(state, stakeholderId) ? { tension: tensionSnapshot(state, stakeholderId) } : {}),
    };
  }

  const { [stakeholderId]: _cleared, ...restPending } = state.pendingHookHits ?? {};
  void _cleared;
  const fb = feedbackOf('hit', hook, pending, []);
  const log: NemawashiTurnLog = {
    kind: 'card_play',
    targetId: stakeholderId,
    summary: `${stakeholder.departmentLabel}の反論に的確な切り返し`,
    dialogue: fb.line,
    coaching: '',
    usedSpareAction: false,
  };
  return {
    state: {
      ...state,
      softenedIds: [...state.softenedIds, stakeholderId],
      hitHookIds: withHitHook(state, stakeholderId, hookId),
      ...(state.pendingHookHits ? { pendingHookHits: restPending } : {}),
      logs: [...state.logs, log],
    },
    outcome: 'hit',
    playerLine,
    reaction: fb.line,
    coaching: fb.coaching ?? '',
    feedbackKind: fb.kind,
    expression: fb.expression,
    interrupted: false,
    ...(multi ? { remainingHookIds: [] } : {}),
    ...(tensionSnapshot(state, stakeholderId) ? { tension: tensionSnapshot(state, stakeholderId) } : {}),
  };
}

/**
 * 軟化した部長への勝負どころ3択。best→協力（必要パネル不足・前提の味方不在なら条件付き）、
 * ok→条件付き、bad→保留（再挑戦は予備1手を消費）。
 */
export function resolveStakeholderChoice(
  state: NemawashiSessionState,
  stakeholderId: string,
  choiceId: string,
  scenario: CaseScenario
): NemawashiActionResult {
  const config = requireConfig(scenario);
  const stakeholder = findStakeholder(config, stakeholderId);
  const choice: MeetingChoice | undefined = stakeholder.meeting.choices.find((c) => c.id === choiceId);
  if (!choice) throw new Error(`未定義の選択肢です: ${choiceId}`);
  const approach = stakeholder.approaches[0];
  if (!approach) throw new Error(`アプローチ未定義: ${stakeholderId}`);

  const previous = state.stakeholderStates[stakeholderId] ?? 'unvisited';
  if (isTopicClosed(state, stakeholderId)) {
    return rejected(state, `${stakeholder.departmentLabel}との相談は打ち切りになりました。今回は再訪できません。`, previous);
  }
  if (!state.softenedIds.includes(stakeholderId)) {
    return rejected(state, '先に反論語句へカードをぶつけてください。', previous);
  }
  const isRevisit = state.visitedStakeholderIds.includes(stakeholderId);
  if (isRevisit && state.spareActionsLeft < 1) {
    return rejected(state, '予備の1手を使い切っています。再挑戦はできません。', previous);
  }

  const missingPanelIds = approach.requiredPanelIds.filter(
    (id) => state.panelStates[id] !== 'unlocked'
  );
  const missingAllyIds = (approach.preferredPriorAllyIds ?? []).filter(
    (id) => state.stakeholderStates[id] !== 'allied'
  );

  let reached: StakeholderStatus;
  let dialogue = choice.reply;
  let coaching = choice.coaching;
  if (choice.quality === 'best') {
    if (missingPanelIds.length === 0 && missingAllyIds.length === 0) {
      reached = 'allied';
      coaching = alliedCoaching(
        approach.coachingOnAllied,
        (state.stakeholderMisses ?? []).filter((m) => m.stakeholderId === stakeholderId).length,
        isRevisit,
        (state.hitHookIds[stakeholderId] ?? []).length
      );
    } else {
      reached = 'conditional';
      dialogue = approach.conditionalDialogue;
      coaching =
        missingPanelIds.length > 0
          ? `${approach.coachingOnHold}（足りなかった根拠: ${missingPanelIds
              .map((id) => missingPanelLabel(scenario, state, id))
              .join(' / ')}）`
          : approach.coachingOnConditional;
    }
  } else if (choice.quality === 'ok') {
    reached = 'conditional';
  } else {
    reached = 'hold';
  }
  // ADR-0011: 聞き込みで頼んだ作業のしわ寄せで、初回は最善の決め手でも条件付き止まり（再挑戦で解消）
  const workDelay = state.workloadEffects?.stakeholderDelays.find(
    (d) => d.stakeholderId === stakeholderId
  );
  if (reached === 'allied' && workDelay && !isRevisit) {
    reached = 'conditional';
    dialogue = workDelay.dialogue;
    coaching = workDelay.coaching;
  }

  const committed = commitStakeholderOutcome(
    state,
    stakeholder,
    approach,
    reached,
    dialogue,
    coaching,
    isRevisit
  );
  // 却下された案（保留）では、すでに成立している合意を書き換えない
  const agreements =
    reached !== 'hold' && (committed.status === 'allied' || committed.status === 'conditional')
      ? upsertAgreement(committed.state.agreements, {
          sourceId: stakeholderId,
          kind: 'stakeholder',
          partyLabel: stakeholder.departmentLabel,
          clause: choice.agreementClause ?? choice.label,
          articleTitle: choice.articleTitle,
          seal: committed.status === 'allied' ? 'full' : 'conditional',
        })
      : committed.state.agreements;
  // 協力条件の3択から始めた相手（ADR-0018）は語句が無いので、全面協力に届かなければ再挑戦も3択から（予備の1手が要る）
  const keepAtChoice =
    committed.status !== 'allied' && startsAtChoice(state, stakeholderId) && committed.state.spareActionsLeft >= 1;
  let nextState: NemawashiSessionState = {
    ...committed.state,
    agreements,
    softenedIds: keepAtChoice
      ? committed.state.softenedIds
      : committed.state.softenedIds.filter((id) => id !== stakeholderId),
  };
  // ADR-0019: 却下された案（bad）は話し合いの余裕を1つ使う。3回目で打ち切り（既にある合意は維持）
  const spent =
    choice.quality === 'bad'
      ? spendTension(nextState, stakeholderId)
      : { state: nextState, update: tensionSnapshot(nextState, stakeholderId) };
  nextState = spent.state;
  const closed = Boolean(spent.update?.closed);
  if (closed) {
    dialogue = `${dialogue}${stakeholderClosingLine(
      stakeholderVoiceOf(getActiveStakeholderMeeting(stakeholder, state)),
      committed.status === 'conditional'
    )}`;
    coaching = `${coaching} ${TENSION_CLOSED_COACHING}`.trim();
    nextState = closeStakeholderTalk(nextState, stakeholder, dialogue, coaching);
  }
  // 振り返りは、その相手との話がもう続かない（味方化・打ち切り・再挑戦の手が尽きた）ときに一度だけ
  const settled =
    closed || committed.status === 'allied' || (nextState.spareActionsLeft < 1 && !nextState.softenedIds.includes(stakeholderId));
  const reflection = settled
    ? buildTalkReflection(nextState, scenario, { kind: 'stakeholder', id: stakeholderId })
    : undefined;
  return {
    state: nextState,
    ok: true,
    status: committed.status,
    dialogue,
    coaching,
    missingPanelIds: reached === 'conditional' ? missingPanelIds : [],
    missingAllyIds: reached === 'conditional' ? missingAllyIds : [],
    newEndorsementId: committed.newEndorsementId,
    ...(spent.update ? { tension: spent.update } : {}),
    ...(reflection ? { talkReflection: reflection } : {}),
  };
}

/**
 * 横槍のコーチング。まだ話していない相手が冒頭「未判断／前向き」（ADR-0018）なら、
 * 「反対のままだと」ではなく「協力を取り付けないままだと」と言う（画面の態度表示と食い違わせない）
 */
export function interjectionCoachingFor(
  state: NemawashiSessionState,
  stakeholderId: string,
  text: string
): string {
  const status = state.stakeholderStates[stakeholderId] ?? 'unvisited';
  const entry = getStakeholderEntry(state, stakeholderId);
  if (status !== 'unvisited' || !entry || entry.initialAttitude === 'oppose') return text;
  return text.replace(/が反対のままだと/g, 'の協力を取り付けないままだと').replace(/反対のままだと/g, '協力を取り付けないままだと');
}

/**
 * 決裁者の追及（「〜は分かった。だが、…」）を、まだ答えていない論点が残るときは
 * 「分かった」を言わない形にする（直前の返答「〜のほうは、まだ聞いていない」と矛盾させない）
 */
export function secondStrikeLine(challenge: string, allHooksAnswered: boolean): string {
  if (allHooksAnswered) return challenge;
  return challenge.replace(/「(待て。)?[^「」。]*?は分かった。だが、/, (_m, wait?: string) =>
    wait ? `「${wait}` : '「それに、'
  );
}

/**
 * 社長の懸念の反論語句に事実カードをぶつける。刺さっても社長はすぐ折れず、追及（厳しいツッコミ）を返す。
 * 関連する部長が味方なら助け舟アシストが入るが、自動クリアにはならない（最後の決め手は3択で自力選択）。
 * 関連する部長が反対のままだと横槍が入る。お墨付きカードは社長への切り返しには使えない。根拠は最大 MAX_EXECUTIVE_EVIDENCE 枚。
 */
export function playCardOnExecutive(
  state: NemawashiSessionState,
  questionId: string,
  hookId: string,
  cardId: string,
  scenario: CaseScenario
): MeetingPlayResult {
  const config = requireConfig(scenario);
  const question = config.executiveQuestions.find((q) => q.id === questionId);
  if (!question) throw new Error(`未定義の質問です: ${questionId}`);
  const { meeting } = question;
  const hook = findHook(meeting.hooks, hookId);
  const playerLine = cardPitch(config, cardId);
  const played = state.executivePlays[questionId] ?? [];

  if (isTopicClosed(state, questionId)) {
    return rejectedPlay(state, 'この懸念の話し合いは打ち切りになりました。残りの懸念へ進みましょう。', playerLine);
  }
  if (state.executiveResults.some((r) => r.questionId === questionId)) {
    return rejectedPlay(state, 'この懸念はすでに決着しています。', playerLine);
  }
  if (!listMeetingCardIds(state, scenario).includes(cardId)) {
    return rejectedPlay(state, 'そのカードは手札にありません。', playerLine);
  }
  if (endorsementIdSet(config).has(cardId)) {
    return rejectedPlay(
      state,
      'お墨付きは決裁者に投げるカードではありません。味方なら、決裁者の追及のときに自分から助け舟を出してくれます。',
      playerLine
    );
  }
  if (played.includes(cardId)) {
    return rejectedPlay(state, 'そのカードはすでにぶつけています。', playerLine);
  }
  if (played.length >= MAX_EXECUTIVE_EVIDENCE) {
    return rejectedPlay(
      state,
      `根拠は最大${MAX_EXECUTIVE_EVIDENCE}枚までです。勝負どころの3択に進みましょう。`,
      playerLine
    );
  }

  const answeredIds = answeredHookIdsOf(meeting, state, { kind: 'executive', id: questionId });
  const card = meetingCardGist(config, scenario, cardId);
  const priorMisses = state.executiveMisses ?? [];
  // 論点がすべて答え済みのあとに、どの論点にも刺さらない1枚を出した: 外れにせず、判断の補足として受け取る
  const surplus =
    !hook.fitCardIds.includes(cardId) &&
    played.length > 0 &&
    meeting.hooks.every((h) => answeredIds.includes(h.id));
  const exFeedback = (judgement: 'hit' | 'miss', tensionStage?: TensionStage) => {
    const answeredAfter = judgement === 'hit' ? [...answeredIds, hookId] : answeredIds;
    return buildMeetingFeedback({
      scene: 'executive',
      judgement,
      cardId,
      cardLabel: meetingCardLabel(config, scenario, cardId),
      cardGist: card.gist,
      cardNegative: card.negative,
      statement: meeting.statement,
      hook,
      answeredHooks: meeting.hooks.filter((h) => answeredIds.includes(h.id)),
      remainingHooks: meeting.hooks.filter((h) => !answeredAfter.includes(h.id)),
      hasPriorEvidence: played.length > 0,
      surplus,
      priorMissCount: priorMisses.filter((m) => m.questionId === questionId).length,
      tensionStage,
    });
  };
  if (!hook.fitCardIds.includes(cardId) && !surplus) {
    // 決裁の miss は減点しない（ADR-0017 は仲間集めのみ）。外した回数は返答の言い回しにも使う。
    // ADR-0019: 実際に選べる手札に答えがあったのに外したら話し合いの余裕を1つ使い、3回目でこの懸念を打ち切る
    const unanswerable = !executiveHasAnswerInHand(state, scenario, question, answeredIds);
    const missed: NemawashiSessionState = {
      ...state,
      executiveMisses: [...priorMisses, { questionId, hookId, cardId }],
    };
    const spent = unanswerable
      ? { state: missed, update: tensionSnapshot(missed, questionId) }
      : spendTension(missed, questionId);
    const fb = exFeedback('miss', tensionStageOf(spent.update));
    const coaching = fb.coaching ?? hook.missCoaching;
    const closed = Boolean(spent.update?.closed);
    const next = closed ? closeExecutiveTalk(spent.state, question, fb.line, coaching) : spent.state;
    const reflection = closed
      ? buildTalkReflection(next, scenario, { kind: 'executive', id: questionId })
      : undefined;
    return {
      state: next,
      outcome: 'miss',
      playerLine,
      reaction: fb.line,
      coaching,
      feedbackKind: fb.kind,
      expression: fb.expression,
      interrupted: false,
      ...(unanswerable ? { unanswerable: true } : {}),
      ...(spent.update ? { tension: spent.update } : {}),
      ...(reflection ? { talkReflection: reflection } : {}),
    };
  }
  const fb = exFeedback('hit');

  const blockerStatus = getMeetingStance(state, meeting.blockerStakeholderId);
  const blocker = blockerStatus === 'oppose';
  // 横槍役が味方ならその人、反対でなければ代わりに助け舟を出せる味方（backupAssists）が入る
  const backup =
    blockerStatus === 'wait'
      ? meeting.secondStrike.backupAssists?.find((b) => getMeetingStance(state, b.stakeholderId) === 'ally')
      : undefined;
  const assist =
    blockerStatus === 'ally'
      ? { stakeholderId: meeting.blockerStakeholderId, line: meeting.secondStrike.assistLine }
      : backup
        ? { stakeholderId: backup.stakeholderId, line: backup.line }
        : undefined;
  const assisted = Boolean(assist);
  // 2枚目以降は追及・助け舟を繰り返さないので、追加分／補強の区別を伝えるコーチングにする
  const coaching =
    played.length > 0 && fb.coaching
      ? fb.coaching
      : blocker
        ? interjectionCoachingFor(state, meeting.blockerStakeholderId, meeting.interjectionCoaching)
        : assisted
          ? ''
          : meeting.secondStrike.noAssistCoaching;

  const log: NemawashiTurnLog = {
    kind: 'card_play',
    targetId: questionId,
    summary: `${question.order}問目の反論語句に切り返し→追及${assisted ? '（助け舟アシスト）' : ''}`,
    dialogue: fb.line,
    coaching,
    usedSpareAction: false,
  };
  const nextAssistedBy = { ...state.assistedBy };
  if (assist) nextAssistedBy[questionId] = assist.stakeholderId;
  else delete nextAssistedBy[questionId];
  return {
    state: {
      ...state,
      softenedIds: state.softenedIds.includes(questionId)
        ? state.softenedIds
        : [...state.softenedIds, questionId],
      executivePlays: { ...state.executivePlays, [questionId]: [...played, cardId] },
      // 1枚で複数の論点に答えたら、その論点もすべて答え済みに記録する
      hitHookIds: meeting.hooks
        .filter((h) => h.id === hookId || h.fitCardIds.includes(cardId))
        .reduce((acc, h) => withHitHook({ ...state, hitHookIds: acc }, questionId, h.id), state.hitHookIds),
      assistedBy: nextAssistedBy,
      logs: [...state.logs, log],
    },
    outcome: 'hit',
    playerLine,
    reaction: fb.line,
    coaching,
    feedbackKind: fb.kind,
    expression: fb.expression,
    interrupted: blocker,
    interjectorId: blocker ? meeting.blockerStakeholderId : undefined,
    secondStrike: secondStrikeLine(
      meeting.secondStrike.challenge,
      meeting.hooks.every(
        (h) => h.id === hookId || h.fitCardIds.includes(cardId) || answeredIds.includes(h.id)
      )
    ),
    assist,
    noAssistCoaching: assisted ? undefined : meeting.secondStrike.noAssistCoaching,
    ...(tensionSnapshot(state, questionId) ? { tension: tensionSnapshot(state, questionId) } : {}),
  };
}

/** 手札で刺さるカードがなくても、未確認を明示して社長の3択に進む（詰まり防止） */
export function openExecutiveWithoutEvidence(
  state: NemawashiSessionState,
  questionId: string,
  scenario: CaseScenario
): NemawashiSessionState {
  const config = requireConfig(scenario);
  if (!config.executiveQuestions.some((q) => q.id === questionId)) {
    throw new Error(`未定義の質問です: ${questionId}`);
  }
  if (
    state.softenedIds.includes(questionId) ||
    state.executiveResults.some((r) => r.questionId === questionId)
  ) {
    return state;
  }
  return { ...state, softenedIds: [...state.softenedIds, questionId] };
}

/**
 * いまの相手／懸念の、まだ答えていない論点に答えられる事実が「実際に選べる手札」にあるか（UI の強調・案内用）。
 * 判定は外しの免除（unanswerable）と同じ基準: 仲間集め=hasAnswerInHand、決裁=executiveHasAnswerInHand
 */
export function meetingAnswerAvailable(
  state: NemawashiSessionState,
  scenario: CaseScenario,
  target: MeetingTarget
): boolean {
  const config = requireConfig(scenario);
  if (target.kind === 'executive') {
    const question = config.executiveQuestions.find((q) => q.id === target.id);
    if (!question) return false;
    const answered = answeredHookIdsOf(question.meeting, state, target);
    return executiveHasAnswerInHand(state, scenario, question, answered);
  }
  const meeting = getActiveStakeholderMeeting(findStakeholder(config, target.id), state);
  const pending = getPendingHookHits(state, target.id);
  return hasAnswerInHand(state, scenario, meeting.hooks.filter((h) => !pending.includes(h.id)));
}

/** 再挑戦の見通し（UI の注記用。採点・判定には使わない） */
export interface MeetingRetryOutlook {
  /** いまの手札で、まだ答えていない論点のどれかに答えられる（meetingAnswerAvailable と同じ） */
  answerable: boolean;
  /** 答える事実が前半で聞けておらず、追加確認でも取れない論点（語句2つ以上の相手は全論点が要るので、これがあると今回は説得しきれない） */
  blockedHookText?: string;
  /** 手札にない論点の答えを、追加確認で取りに行ける相手（重複なし）。この数だけ予備の1手を使う */
  recoverBy: string[];
  /** 手札にない論点のうち、お墨付き（他の相手の協力）で後から手に入りうるもの */
  laterByEndorsement: boolean;
}

/**
 * 仲間集めの相手に再挑戦したとき、手札に答えがあるか／追加確認で取りに行けるか／今回は取り戻せないか。
 * 予備の1手の残数は見ない（UI が「取りに行くと再挑戦の分が残らない」等の注記に使う）
 */
export function meetingRetryOutlook(
  state: NemawashiSessionState,
  scenario: CaseScenario,
  stakeholderId: string
): MeetingRetryOutlook {
  const config = requireConfig(scenario);
  const meeting = getActiveStakeholderMeeting(findStakeholder(config, stakeholderId), state);
  const pending = getPendingHookHits(state, stakeholderId);
  const open = meeting.hooks.filter((h) => !pending.includes(h.id));
  const hand = new Set(listMeetingCardIds(state, scenario));
  const recoverBy = new Set<string>();
  let blockedHookText: string | undefined;
  let laterByEndorsement = false;
  for (const h of open) {
    if (h.fitCardIds.some((id) => hand.has(id))) continue;
    const recoverer = config.stakeholders.find(
      (s) =>
        h.fitCardIds.includes(s.recovery.panelId) &&
        state.panelStates[s.recovery.panelId] !== 'unlocked' &&
        !isTopicClosed(state, s.id)
    );
    if (recoverer) {
      recoverBy.add(recoverer.id);
      continue;
    }
    if (h.fitCardIds.some((id) => !scenario.panels.some((p) => p.id === id))) {
      laterByEndorsement = true;
      continue;
    }
    blockedHookText ??= h.text;
  }
  return {
    answerable: hasAnswerInHand(state, scenario, open),
    ...(blockedHookText ? { blockedHookText } : {}),
    recoverBy: [...recoverBy],
    laterByEndorsement,
  };
}

/**
 * 手札トレイの「🫥 根拠はまだない（正直に伝える）」。既存の「答えようがない外し」「未確認を明示して答える」と同じ意味づけで、
 * 応答精度の減点・外しの記録・話し合いの余裕の消費はしない（ADR-0017/0019）。
 * - 仲間集め: その相手は保留（既に条件付き合意があれば維持）・相談済みにして、次の相手へ進める。
 *   予備の1手は使わない（再挑戦するときは従来どおり予備の1手を使う）。
 *   再挑戦中（相談済みの相手）に選んだ場合は、前回の結論（保留／条件付き）のまま引き下がる: 予備の1手・余裕・減点は使わず、
 *   ログも足さない（振り返りの引用は前回の会話のまま）。再挑戦途中の部分的な切り返しは初回と同じく破棄する。
 *   何度選んでも同じ結論に戻るだけなので、繰り返しても状態は進まず無限に得もしない
 * - 決裁: openExecutiveWithoutEvidence と同じく、根拠なしのまま勝負どころの3択へ進む
 */
export function speakWithoutEvidence(
  state: NemawashiSessionState,
  target: MeetingTarget,
  scenario: CaseScenario
): NoEvidenceResult {
  const config = requireConfig(scenario);
  const scene = target.kind === 'executive' ? 'executive' : 'stakeholder';
  const playerLine = noEvidencePlayerLine(scene);
  const reject = (reason: string): NoEvidenceResult => ({
    state,
    ok: false,
    playerLine,
    reaction: '',
    coaching: reason,
    expression: 'neutral',
    rejectedReason: reason,
  });

  if (target.kind === 'executive') {
    const question = config.executiveQuestions.find((q) => q.id === target.id);
    if (!question) throw new Error(`未定義の質問です: ${target.id}`);
    if (isTopicClosed(state, target.id)) {
      return reject('この懸念の話し合いは打ち切りになりました。残りの懸念へ進みましょう。');
    }
    if (state.executiveResults.some((r) => r.questionId === target.id)) {
      return reject('この懸念はすでに決着しています。');
    }
    if (state.softenedIds.includes(target.id)) {
      return reject('もう決め手を選ぶ場面です。勝負どころの3択から選びましょう。');
    }
    return {
      state: openExecutiveWithoutEvidence(state, target.id, scenario),
      ok: true,
      playerLine,
      reaction: EXECUTIVE_NO_EVIDENCE_LINE,
      coaching:
        `根拠がないことを正直に伝え、未確認の点を明示して答える場面に入った${
          isTensionEnabled(scenario.id) ? '（話し合いの余裕は減らない）' : ''
        }。決め手は、根拠がまだない前提で選ぼう。`,
      expression: 'guarded',
    };
  }

  const stakeholder = findStakeholder(config, target.id);
  const id = stakeholder.id;
  const prev = state.stakeholderStates[id] ?? 'unvisited';
  const isRevisit = state.visitedStakeholderIds.includes(id);
  if (isTopicClosed(state, id)) {
    return reject(`${stakeholder.departmentLabel}との相談は打ち切りになりました。今回は再訪できません。`);
  }
  if (prev === 'allied') return reject(`${stakeholder.departmentLabel}はすでに味方です。`);
  if (state.softenedIds.includes(id)) {
    return reject('相手は話を聞いてくれています。勝負どころの3択に進みましょう。');
  }
  if (isRevisit && state.spareActionsLeft < 1) {
    return reject('予備の1手を使い切っています。再挑戦はできません。');
  }
  const meeting = getActiveStakeholderMeeting(stakeholder, state);
  const kept: StakeholderStatus = prev === 'conditional' ? 'conditional' : 'hold';
  const reaction = stakeholderNoEvidenceLine(stakeholderVoiceOf(meeting), kept === 'conditional');
  const topics = meeting.hooks.map(topicOf).join('と');
  const pending = state.pendingHookHits;
  const restPending = pending
    ? Object.fromEntries(Object.entries(pending).filter(([k]) => k !== id))
    : undefined;
  if (isRevisit) {
    // 再挑戦中: 前回の結論のまま引き下がる。予備の1手は「追加確認」と「再挑戦の決着」でだけ使う
    const coaching = `根拠がまだないことを正直に伝え、${stakeholder.departmentLabel}との相談は前回の${
      kept === 'conditional' ? '条件付き合意' : '保留'
    }のまま引き下がった（予備の1手は使っていない・応答精度の減点なし${
      isTensionEnabled(scenario.id) ? '・話し合いの余裕も減らない' : ''
    }）。${stakeholder.departmentLabel}が判断したかったのは${
      topics || 'その懸念'
    }。答える事実が手札に入ったら、もう一度再挑戦できる。`;
    return {
      state: pending && pending[id] ? { ...state, pendingHookHits: restPending } : state,
      ok: true,
      playerLine,
      reaction,
      coaching,
      expression: 'guarded',
      status: kept,
    };
  }
  const coaching = `根拠がないことを正直に伝え、${stakeholder.departmentLabel}との相談は${
    kept === 'conditional' ? '前回の条件付き合意のまま' : '保留'
  }にした（応答精度の減点なし${isTensionEnabled(scenario.id) ? '・話し合いの余裕も減らない' : ''}）。${
    stakeholder.departmentLabel
  }が判断したかったのは${topics || 'その懸念'}。それに答える事実を聞き込みで押さえてから臨む。`;
  const log: NemawashiTurnLog = {
    kind: 'visit',
    targetId: id,
    summary: `${stakeholder.departmentLabel}: 根拠なしと正直に伝えた（${kept}）`,
    dialogue: reaction,
    coaching,
    usedSpareAction: false,
  };
  return {
    state: {
      ...state,
      stakeholderStates: { ...state.stakeholderStates, [id]: kept },
      visitedStakeholderIds: isRevisit ? state.visitedStakeholderIds : [...state.visitedStakeholderIds, id],
      ...(pending ? { pendingHookHits: restPending } : {}),
      logs: [...state.logs, log],
    },
    ok: true,
    playerLine,
    reaction,
    coaching,
    expression: 'guarded',
    status: kept,
  };
}

/**
 * 社長の勝負どころ3択（決裁者の追及への最後の決め手）。ぶつけた事実カードを根拠にして answerExecutiveQuestion で判定する。
 * 完全突破（perfect）は「味方の助け舟を受けた」うえで、自力で最善の決め手を選んだときだけ。
 * 味方がいなければ good / conditional_pass 止まり。反対のままの部長がいる場合は good も条件付きに落とす（横槍のペナルティ）。
 */
export function resolveExecutiveChoice(
  state: NemawashiSessionState,
  questionId: string,
  policyId: string,
  scenario: CaseScenario
): ExecutiveAnswerOutput {
  const config = requireConfig(scenario);
  const question = config.executiveQuestions.find((q) => q.id === questionId);
  if (!question) throw new Error(`未定義の質問です: ${questionId}`);
  if (isTopicClosed(state, questionId)) {
    throw new Error('この懸念の話し合いは打ち切りになりました');
  }
  if (!state.softenedIds.includes(questionId)) {
    throw new Error('先に反論語句へカードをぶつけてください');
  }
  const policy = question.policies.find((p) => p.id === policyId);
  if (!policy) throw new Error(`未定義の方針です: ${policyId}`);

  // 助け舟を出した味方がいるときだけ、その部長のお墨付きを根拠に添える（プレイヤーが投げるのではない）
  const assistEndorsementIds =
    state.assistedBy[questionId] !== undefined
      ? state.endorsements
          .filter((e) => !e.conditional && e.stakeholderId === state.assistedBy[questionId])
          .map((e) => e.endorsementId)
      : [];
  const required = new Set([...policy.requiredPanelIds, ...(policy.requiredAnyPanelIds ?? [])]);
  // 助け舟のお墨付きは事実カードの枠を消費しない（事実2枚＋助け舟が両立する）
  const facts = [...(state.executivePlays[questionId] ?? [])]
    .sort((a, b) => Number(required.has(b)) - Number(required.has(a)))
    .slice(0, MAX_EXECUTIVE_EVIDENCE);
  const evidence = [...facts, ...assistEndorsementIds];

  const output = answerExecutiveQuestion(state, questionId, policyId, evidence, scenario);
  let { result } = output;
  // 的確な切り返し（事実カードが刺さった）のあとに、必要な根拠が別だったというだけで失敗にはしない。
  // 不足している根拠はコーチングで示し、条件付きの前進として扱う。
  if (
    result.grade === 'fail' &&
    !policy.isDangerous &&
    policy.scopeKind === 'full_launch' &&
    facts.length > 0
  ) {
    const lacking = result.missingPanelIds.map((id) => missingPanelLabel(scenario, state, id));
    result = {
      ...result,
      grade: 'conditional_pass',
      dialogue: policy.partialDialogue || result.dialogue,
      coaching: `${policy.coaching}${lacking.length > 0 ? `（まだ出せていない根拠: ${lacking.join(' / ')}）` : ''}`,
      score: GRADE_POINTS.conditional_pass,
    };
  }
  const interrupted =
    getMeetingStance(state, question.meeting.blockerStakeholderId) === 'oppose';
  if (interrupted && result.grade === 'good') {
    result = {
      ...result,
      grade: 'conditional_pass',
      dialogue: policy.partialDialogue || result.dialogue,
      coaching: `${policy.coaching} ${interjectionCoachingFor(
        state,
        question.meeting.blockerStakeholderId,
        question.meeting.interjectionCoaching
      )}`,
      score: GRADE_POINTS.conditional_pass,
    };
  }

  // ADR-0011: 聞き込みで精度を取りに行かなかった懸念は、評価の上限が下がる（代償は選ぶ前に提示済み）
  const workCap = state.workloadEffects?.executiveCaps.find((c) => c.questionId === questionId);
  if (workCap && !policy.isDangerous && GRADE_ORDER[result.grade] > GRADE_ORDER[workCap.maxGrade]) {
    result = {
      ...result,
      grade: workCap.maxGrade,
      comboTriggered: workCap.maxGrade === 'perfect' ? result.comboTriggered : false,
      dialogue: workCap.dialogue,
      coaching: `${workCap.coaching} ${result.coaching}`.trim(),
      score: GRADE_POINTS[workCap.maxGrade],
    };
  }

  const agreements =
    result.grade === 'fail'
      ? output.state.agreements
      : upsertAgreement(output.state.agreements, {
          sourceId: questionId,
          kind: 'executive',
          partyLabel: `${EXEC_THEME_LABEL[question.theme]}（決裁）`,
          clause: policy.agreementClause ?? policy.label,
          articleTitle: policy.articleTitle,
          seal: result.grade === 'conditional_pass' ? 'conditional' : 'full',
        });

  const logs = output.state.logs.slice(0, -1);
  const lastLog = output.state.logs[output.state.logs.length - 1];
  return {
    state: {
      ...output.state,
      agreements,
      executiveResults: [...state.executiveResults, result],
      softenedIds: state.softenedIds.filter((id) => id !== questionId),
      // 危険な方針は、決裁者の念押し（再確認3択）に答えるまで決着させない
      pendingRiskRecheckId: policy.isDangerous ? questionId : state.pendingRiskRecheckId,
      logs: lastLog
        ? [...logs, { ...lastLog, summary: `${question.order}問目 ${policy.label}: ${result.grade}`, dialogue: result.dialogue, coaching: result.coaching }]
        : logs,
    },
    result,
  };
}

const EXEC_THEME_LABEL: Record<string, string> = {
  investment: '投資',
  execution: '実行',
  governance: '統制',
};

/** 最終決裁を仰ぐ。未決着の懸念は「切り返せないまま」の失敗として埋め、決着後の状態を返す */
export function concludeMeeting(
  state: NemawashiSessionState,
  scenario: CaseScenario
): NemawashiSessionState {
  const config = requireConfig(scenario);
  const THEME: Record<string, string> = {
    investment: '投資',
    execution: '実行',
    governance: '統制',
  };
  // 再確認に答えないまま決裁を仰いだ危険な方針は、立ち止まらずに押し通したものとして扱う
  if (state.pendingRiskRecheckId) {
    state = resolveRiskRecheck(state, state.pendingRiskRecheckId, 'proceed', scenario).state;
  }
  const pending = config.executiveQuestions.filter(
    (q) => !state.executiveResults.some((r) => r.questionId === q.id)
  );
  if (pending.length === 0) return { ...state, softenedIds: [] };

  const filled = pending.map((q) => ({
    questionId: q.id,
    policyId: 'unanswered',
    scopeKind: 'investigation' as const,
    grade: 'fail' as const,
    comboTriggered: false,
    dialogue: `${executiveTitle(scenario, config)}の${THEME[q.theme] ?? ''}の懸念に切り返せないまま、決裁の場に入った。`,
    coaching: `${THEME[q.theme] ?? ''}の懸念には、事実カードかお墨付きで切り返してから決裁を仰ぐ。`,
    isDangerous: false,
    missingPanelIds: [],
    evidenceIds: [],
    score: 0,
  }));
  return {
    ...state,
    softenedIds: [],
    executiveResults: [...state.executiveResults, ...filled],
  };
}

// ===================================================================
// 危険な方針の再確認（ADR-0009 追補）: 「本当に大丈夫か？」の3択 → 炎上／軽減／回避
// ===================================================================

/** 条件を付けて被害を抑えた（軽減）ときの懸念スコア。取り下げ（回避, conditional_pass=55）より低く、炎上（0）より高い */
const RISK_MITIGATED_POINTS = 30;

/** 危険な方針を選んだ直後に出す再確認の3択（全案件共通。どれが効くかは聞き込みの掘り下げで決まる） */
export const RISK_RECHECK_OPTIONS: ReadonlyArray<RiskRecheckOption & { playerLine: string }> = [
  {
    id: 'proceed',
    label: 'このまま進める',
    summary: '自信がある。決裁者の念押しにも、このまま押し切る。',
    playerLine: '大丈夫です。このまま進めさせてください。',
  },
  {
    id: 'pause',
    label: '一度立ち止まり、聞き込みで得た話と照らし合わせる',
    summary: 'この方針の前提を崩す事実がないか、手元の証言を確かめてから答える。',
    playerLine: '……少しお待ちください。聞き込みで伺った話と照らし合わせます。',
  },
  {
    id: 'conditions',
    label: '条件を付けて進める',
    summary: '問題が出たらすぐ止められるよう、歯止めの条件を付けて着手する。',
    playerLine: '問題が出たらすぐ止める条件を付けて、進めさせてください。',
  },
];

/** 照合したが必要証言が未取得だったときの再選択2択（自動で強行させず、プレイヤーに選ばせる） */
export const RISK_UNVERIFIED_OPTIONS: ReadonlyArray<RiskRecheckOption & { playerLine: string }> = [
  {
    id: 'defer',
    label: 'このまま進めず、延期して追加確認を申し出る',
    summary: '聞き込みで確かめられていない以上、着手は見送る。追加調査で裏を取ってから出直す（炎上は避けられる）。',
    playerLine:
      '……裏が取れていない状態で進めるのは避けたいです。着手は延期させてください。確認が取れてから、改めてご相談します。',
  },
  {
    id: 'force',
    label: '未確認のまま強行する',
    summary: '確認できていないが、このまま押し切る。危うさが潜んでいれば炎上する。',
    playerLine: '確認は取れていませんが、このまま進めさせてください。',
  },
];

/** 再確認で決裁者が念を押す台詞（話者なしの平文） */
export const RISK_RECHECK_PROMPT =
  '……その方針で、本当に大丈夫なんだな？ 着手してから「知らなかった」は通らんぞ。';

interface RiskProfile {
  burnoutIfId?: string;
  monthsLater: number;
  title: string;
  story: string;
  lesson: string;
  safeguardPanelIds: string[];
}

/**
 * 危険な方針の「押し通したらどうなるか」と「気づくための根拠パネル」を求める。
 * 優先順: 案件側の riskCheck.aftermath → riskCheck.burnoutIfId → 懸念の語句に刺さるパネルの欠落で起きる炎上IF（推定）→ 汎用文。
 */
export function resolveRiskProfile(
  scenario: CaseScenario,
  question: ExecutiveQuestion,
  policy: ExecutivePolicyOption
): RiskProfile {
  const panelIds = new Set(scenario.panels.map((p) => p.id));
  const hookPanels = [
    ...new Set(question.meeting.hooks.flatMap((h) => h.fitCardIds).filter((id) => panelIds.has(id))),
  ];
  const rc = policy.riskCheck ?? {};
  let burn: BurnoutIf | undefined = rc.burnoutIfId
    ? scenario.burnoutIfs.find((b) => b.id === rc.burnoutIfId)
    : undefined;
  if (!burn && !rc.aftermath) {
    burn = scenario.burnoutIfs.find((b) => b.triggerMissingPanelIds.some((id) => hookPanels.includes(id)));
  }
  const safeguard = (rc.safeguardPanelIds ?? burn?.triggerMissingPanelIds ?? hookPanels).filter((id) =>
    panelIds.has(id)
  );
  const safeguardPanelIds = safeguard.length > 0 ? safeguard : hookPanels;
  if (rc.aftermath) {
    // 文面だけ案件側で差し替え、出典の炎上IF（記録用ID・根拠パネル）は burnoutIfId のものを使う
    return { ...rc.aftermath, ...(burn ? { burnoutIfId: burn.id } : {}), safeguardPanelIds };
  }
  if (burn) {
    return {
      burnoutIfId: burn.id,
      monthsLater: burn.monthsLater,
      title: burn.title,
      story: burn.story,
      lesson: burn.lesson,
      safeguardPanelIds,
    };
  }
  const exec = scenario.nemawashi ? executiveTitle(scenario, scenario.nemawashi) : '決裁者';
  return {
    monthsLater: 3,
    title: '確かめていなかった前提が崩れ、計画が止まる',
    story: `${exec}の承認を得て「${policy.label}」で着手した3ヶ月後。聞き込みで確かめていなかった現場の事情が表に出て、計画は大きな手戻りを迫られた…。`,
    lesson: policy.coaching,
    safeguardPanelIds,
  };
}

function panelHeadline(scenario: CaseScenario, panelId: string): string {
  return scenario.nemawashi?.cardFaces[panelId]?.headline ?? panelTitle(scenario, panelId);
}

/** 鉤括弧で囲む。中に「」を含む見出しは二重カギにする（「「…」…」を避ける） */
function quoteJa(text: string): string {
  return text.includes('「') ? `『${text}』` : `「${text}」`;
}

function panelFog(scenario: CaseScenario, panelId: string): string {
  const panel = scenario.panels.find((p) => p.id === panelId);
  return panel?.fogTitle || panel?.title || panelId;
}

export interface RiskRecheckOutput extends ExecutiveAnswerOutput {
  /** true: 照合したが必要証言が未取得。決着していない（延期／強行の再選択を待つ）。result に riskRecheck は付かない */
  needsDecision?: boolean;
  /** 自分の発言 */
  playerLine: string;
  /** 決裁者の返答（話者なしの平文） */
  reaction: string;
  coaching: string;
}

/**
 * 危険な方針の再確認に答える（純関数）。根拠パネル（safeguard）を1枚でも取得済みなら、
 * 立ち止まる→取り下げて回避（avoided）、条件を付ける→被害を小さく抑える（mitigated）。
 * 未取得なら、どれを選んでも気づけずに押し通し、数ヶ月後に炎上する（burned）。「このまま進める」は常に炎上。
 * 回避・軽減でも危険な方針を一度出した事実は残り、決裁は追加調査止まり・ランクは C 以下（ADR-0009 追補）。
 */
export function resolveRiskRecheck(
  state: NemawashiSessionState,
  questionId: string,
  choiceId: RiskRecheckChoiceId,
  scenario: CaseScenario
): RiskRecheckOutput {
  const config = requireConfig(scenario);
  const question = config.executiveQuestions.find((q) => q.id === questionId);
  if (!question) throw new Error(`未定義の質問です: ${questionId}`);
  const index = state.executiveResults.findIndex((r) => r.questionId === questionId);
  const prev = state.executiveResults[index];
  if (!prev || !prev.isDangerous) throw new Error(`質問 ${questionId} では危険な方針を選んでいません`);
  if (prev.riskRecheck) throw new Error(`質問 ${questionId} の再確認には回答済みです`);
  const policy = question.policies.find((p) => p.id === prev.policyId);
  if (!policy) throw new Error(`未定義の方針です: ${prev.policyId}`);
  const option =
    RISK_RECHECK_OPTIONS.find((o) => o.id === choiceId) ?? RISK_UNVERIFIED_OPTIONS.find((o) => o.id === choiceId);
  if (!option) throw new Error(`未定義の再確認の選択肢です: ${choiceId}`);
  const isUnverifiedChoice = choiceId === 'defer' || choiceId === 'force';
  if (isUnverifiedChoice && state.unverifiedRiskRecheckId !== questionId) {
    throw new Error(`質問 ${questionId} は照合不明の再選択待ちではありません: ${choiceId}`);
  }

  const profile = resolveRiskProfile(scenario, question, policy);
  const held = profile.safeguardPanelIds.filter((id) => state.panelStates[id] === 'unlocked');
  const missing = profile.safeguardPanelIds.filter((id) => state.panelStates[id] !== 'unlocked');
  const hasEvidence = held.length > 0;

  // 照合を選んだが必要証言が未取得: 「危うさはなかった」と勝手に言わせない。未確認の状態を示し、延期／強行を選び直させる
  if (choiceId === 'pause' && !hasEvidence) {
    const reaction =
      '……聞き込みで、その点はまだ確かめられていない、ということか。確認が取れていない方針を、このまま通してよいのか？ 延期するのか、押し切るのか、はっきりさせてくれ。';
    const coaching = `照らし合わせようとしたが、この方針の危うさを示す事実（${missing.map((id) => quoteJa(panelFog(scenario, id))).join('')}）を聞き込みで確かめられていなかった。「分からない」は「問題ない」ではない。延期して確認し直すか、リスクを承知で強行するかを選ぼう。`;
    const log: NemawashiTurnLog = {
      kind: 'executive',
      targetId: questionId,
      summary: `${question.order}問目 危険な方針の再確認（${option.label}）: 照合不明（必要証言が未取得）`,
      dialogue: reaction,
      coaching,
      usedSpareAction: false,
    };
    return {
      state: { ...state, unverifiedRiskRecheckId: questionId, logs: [...state.logs, log] },
      result: prev,
      playerLine:
        '……照らし合わせましたが、聞き込みで伺った話の中に、この方針の危うさを裏づけるものも、否定するものも確認できていません。',
      reaction,
      coaching,
      needsDecision: true,
    };
  }

  const deferred = choiceId === 'defer';
  const outcome: RiskRecheckOutcome = deferred
    ? 'avoided'
    : choiceId === 'proceed' || choiceId === 'force' || !hasEvidence
      ? 'burned'
      : choiceId === 'pause'
        ? 'avoided'
        : 'mitigated';

  const heldHeadline = held[0] ? panelHeadline(scenario, held[0]) : '';
  // 台詞では見出しを「」で読み上げず、中身の言い換え（cardFaces.gist）で話す。コーチング・後日談は見出しのまま
  const heldGist = held[0]
    ? (scenario.nemawashi?.cardFaces[held[0]]?.gist ?? heldHeadline).replace(/[「」『』]/g, '')
    : '';
  const missingFog = missing.map((id) => quoteJa(panelFog(scenario, id))).join('');

  let playerLine = option.playerLine;
  let reaction: string;
  let coaching: string;
  let aftermathText: string;
  if (deferred) {
    // 根拠は未取得のまま延期を申し出る。炎上は避けられるが、証言に基づく取り下げではないので評価は控えめ
    reaction =
      '……確認が取れていないなら、着手は見送るのが筋だな。聞き込みで裏を取り直して、出直してくれ。';
    coaching = `この方針の危うさを示す事実（${missing.map((id) => quoteJa(panelFog(scenario, id))).join('')}）は確かめられていなかったが、未確認のまま押し切らず、延期を申し出て炎上を避けた。ただ、証言という決め手がなかったため、決裁は追加調査止まりで評価も控えめになる。`;
    aftermathText = `押し通していたら、${profile.monthsLater}ヶ月後に${quoteJa(profile.title)}という事態を招いていたおそれがある。確認が取れていないと正直に伝えて延期したことで、着手前に追加確認へ回せた。`;
  } else if (outcome === 'avoided') {
    playerLine = `……お待ちください。聞き込みで、${heldGist}と伺っています。この方針は取り下げ、そこを確かめ直させてください。`;
    reaction = `……${heldGist}、ということか。確かに、それではこの方針は危うい。よく立ち止まった。そこを確かめ直して、出直してくれ。`;
    coaching = `聞き込みで押さえた${quoteJa(heldHeadline)}という話が、危険な方針に気づく決め手になった。ただ、一度出した危険な方針を取り下げたため、決裁は追加調査止まりになる。`;
    aftermathText = `押し通していたら、${profile.monthsLater}ヶ月後に${quoteJa(profile.title)}という事態を招いていたおそれがある。会議の場で${quoteJa(heldHeadline)}という証言と照らし合わせて立ち止まったことで、着手前に方針を見直せた。`;
  } else if (outcome === 'mitigated') {
    playerLine = `聞き込みで、${heldGist}と伺っています。そこを歯止めの条件にして、問題が出たらすぐ止める形で進めさせてください。`;
    reaction = `${heldGist}、という点を歯止めの条件として書き込むなら、範囲を絞って始めてみろ。条件に触れたら、すぐに止めること。`;
    coaching = `${quoteJa(heldHeadline)}という話を根拠にした歯止めで、炎上は小さく抑えられる。ただ、危うさが見えた方針は、そもそも取り下げて組み直すのが筋だ。`;
    aftermathText = `${profile.monthsLater}ヶ月後、${quoteJa(profile.title)}の兆しが出た。だが、会議で付けた条件（${quoteJa(heldHeadline)}を踏まえた歯止め）に沿って早めに止めたため、被害は試行の範囲で収まった。方針そのものは見直しとなり、追加調査からやり直すことになった。`;
  } else {
    // 条件を付けたが根拠がない: FDE が「照らし合わせた結果」を語ってから、決裁者が受ける
    // （照合のみの未取得は上で needsDecision として返し、ここには来ない。force は未確認の強行）
    if (choiceId === 'conditions') {
      playerLine =
        '聞き込みの話と照らし合わせましたが、特に見張るべき点は見当たりませんでした。念のため、問題が出たらすぐ止める条件を付けて進めさせてください。';
    }
    reaction =
      choiceId === 'proceed'
        ? '……君がそう言い切るなら、その調べを信じよう。進めてくれ。'
        : choiceId === 'force'
          ? '……確認が取れていないと分かった上で、押し切るというんだな。ならば君の責任で進めろ。'
          : '止める条件があるなら、進めてよい。';
    if (choiceId === 'proceed' && hasEvidence) {
      coaching = `${quoteJa(heldHeadline)}という話は聞けていたのに、照らし合わせずに押し切った。数ヶ月後の結末はリザルトで確かめよう。`;
    } else if (choiceId === 'force') {
      coaching = `照合して確認できていないと分かっていたのに、延期せず未確認のまま押し切った。この方針の危うさを示す事実（${missingFog}）を聞き込みで掘り下げられていなかった。数ヶ月後の結末はリザルトで確かめよう。`;
    } else if (choiceId === 'conditions') {
      coaching = `歯止めは付けたが、何を見張ればよいかを示す事実（${missingFog}）を聞き込みで掘り下げられていなかったため、条件は的外れだった。数ヶ月後の結末はリザルトで確かめよう。`;
    } else {
      coaching = `この方針の危うさを示す事実（${missingFog}）を聞き込みで掘り下げられていなかった。数ヶ月後の結末はリザルトで確かめよう。`;
    }
    aftermathText = profile.story;
  }

  const riskRecheck: RiskRecheckResult = {
    choiceId,
    outcome,
    ...(profile.burnoutIfId ? { burnoutIfId: profile.burnoutIfId } : {}),
    monthsLater: profile.monthsLater,
    title: profile.title,
    aftermathText,
    lesson: profile.lesson,
    heldEvidencePanelIds: held,
    safeguardPanelIds: profile.safeguardPanelIds,
  };

  let result: ExecutiveAnswerResult;
  if (outcome === 'avoided') {
    result = {
      ...prev,
      scopeKind: 'investigation',
      grade: 'conditional_pass',
      dialogue: reaction,
      coaching: `${coaching}（${policy.coaching}）`,
      score: deferred ? RISK_MITIGATED_POINTS : GRADE_POINTS.conditional_pass,
      riskRecheck,
    };
  } else if (outcome === 'mitigated') {
    result = {
      ...prev,
      scopeKind: 'limited_pilot',
      grade: 'conditional_pass',
      dialogue: reaction,
      coaching: `${coaching}（${policy.coaching}）`,
      score: RISK_MITIGATED_POINTS,
      riskRecheck,
    };
  } else {
    result = {
      ...prev,
      grade: 'fail',
      dialogue: reaction,
      coaching: `${coaching}（${policy.coaching}）`,
      score: 0,
      riskRecheck,
    };
  }

  const agreements =
    outcome === 'burned'
      ? state.agreements
      : upsertAgreement(state.agreements, {
          sourceId: questionId,
          kind: 'executive',
          partyLabel: `${EXEC_THEME_LABEL[question.theme]}（決裁）`,
          clause: deferred
            ? '危険な方針は延期し、聞き込みで確認が取れてから再提案する'
            : outcome === 'avoided'
              ? `危険な方針は取り下げ、${quoteJa(heldHeadline)}を確かめ直してから再提案する`
              : `${quoteJa(heldHeadline)}を歯止めの条件にして、範囲を絞って着手する（条件に触れたら即停止）`,
          articleTitle: outcome === 'avoided' ? '再提案の条件' : '歯止めの条件',
          seal: 'conditional',
        });

  const nextResults = [...state.executiveResults];
  nextResults[index] = result;
  const log: NemawashiTurnLog = {
    kind: 'executive',
    targetId: questionId,
    summary: `${question.order}問目 危険な方針の再確認（${option.label}）: ${outcome}`,
    dialogue: reaction,
    coaching,
    usedSpareAction: false,
  };
  return {
    state: {
      ...state,
      executiveResults: nextResults,
      agreements,
      pendingRiskRecheckId:
        state.pendingRiskRecheckId === questionId ? undefined : state.pendingRiskRecheckId,
      unverifiedRiskRecheckId:
        state.unverifiedRiskRecheckId === questionId ? undefined : state.unverifiedRiskRecheckId,
      logs: [...state.logs, log],
    },
    result,
    playerLine,
    reaction,
    coaching,
  };
}

/** リザルト表示用: 再確認した危険な方針の帰結（質問順） */
export function listRiskAftermaths(
  state: NemawashiSessionState,
  scenario: CaseScenario
): RiskAftermathView[] {
  const config = requireConfig(scenario);
  const views: RiskAftermathView[] = [];
  for (const r of state.executiveResults) {
    if (!r.riskRecheck) continue;
    const q = config.executiveQuestions.find((x) => x.id === r.questionId);
    const missing = r.riskRecheck.safeguardPanelIds.filter(
      (id) => !r.riskRecheck!.heldEvidencePanelIds.includes(id)
    );
    views.push({
      ...r.riskRecheck,
      questionId: r.questionId,
      questionOrder: q?.order ?? 0,
      policyLabel: q?.policies.find((p) => p.id === r.policyId)?.label ?? '',
      heldEvidenceTitles: r.riskRecheck.heldEvidencePanelIds.map((id) => panelTitle(scenario, id)),
      missingEvidenceTitles: missing.map((id) => panelFog(scenario, id)),
    });
  }
  return views.sort((a, b) => a.questionOrder - b.questionOrder);
}

/** 押し通して炎上した危険な方針の炎上IF（EvaluationResult.triggeredBurnouts 互換。案件側の直接記述・汎用文は合成する） */
export function collectRiskBurnouts(
  state: NemawashiSessionState,
  scenario: CaseScenario
): BurnoutIf[] {
  const out: BurnoutIf[] = [];
  const seen = new Set<string>();
  for (const r of state.executiveResults) {
    const rr = r.riskRecheck;
    if (!rr || rr.outcome !== 'burned') continue;
    const id = rr.burnoutIfId ?? `${r.policyId}__aftermath`;
    if (seen.has(id)) continue;
    seen.add(id);
    const original = rr.burnoutIfId ? scenario.burnoutIfs.find((b) => b.id === rr.burnoutIfId) : undefined;
    out.push(
      original ?? {
        id,
        triggerMissingPanelIds: rr.safeguardPanelIds,
        monthsLater: rr.monthsLater,
        title: rr.title,
        summary: rr.title,
        story: rr.aftermathText,
        lesson: rr.lesson,
        recommendedCardId: '',
      }
    );
  }
  return out;
}

function riskReflection(
  scenario: CaseScenario,
  state: NemawashiSessionState,
  label: string,
  policy: ExecutivePolicyOption | undefined,
  r: ExecutiveAnswerResult,
  workedBase: string
): CausalReflection {
  const rr = r.riskRecheck!;
  const policyLabel = policy ? `「${policy.label}」` : '';
  const coachingBase = policy?.coaching ?? '';
  const heldTitle = rr.heldEvidencePanelIds[0] ? panelHeadline(scenario, rr.heldEvidencePanelIds[0]) : '';
  const missing = rr.safeguardPanelIds
    .filter((id) => !rr.heldEvidencePanelIds.includes(id))
    .map((id) => quoteJa(missingPanelLabel(scenario, state, id)));
  if (rr.outcome === 'avoided' && rr.choiceId === 'defer') {
    return {
      headline: `${label}で危険な方針を選んだが、確認が取れていないと認めて延期を申し出、炎上を回避した`,
      whatHappened: rr.aftermathText,
      betterMove: `${coachingBase}（聞き込みで${missing.join('')}を掘り下げられていれば、証言を根拠に取り下げられた。「分からない」を進めてよい合図にしない）`,
      whatWorked: `未確認のまま押し切らず、延期を選べた。${workedBase}`,
    };
  }
  if (rr.outcome === 'avoided') {
    return {
      headline: `${label}で危険な方針を選んだが、${quoteJa(heldTitle)}の証言で立ち止まり、炎上を回避した`,
      whatHappened: rr.aftermathText,
      betterMove: `${coachingBase}（危険な方針を一度出すと、取り下げても決裁は追加調査止まりになる。証言から危うさが見えていたなら、最初から別の進め方を選べた）`,
      whatWorked: `聞き込みで${quoteJa(heldTitle)}を押さえていたから、会議の場で危うさに気づけた。${workedBase}`,
    };
  }
  if (rr.outcome === 'mitigated') {
    return {
      headline: `${label}で危険な方針を選んだが、${quoteJa(heldTitle)}を根拠に条件を付け、炎上を小さく抑えた`,
      whatHappened: rr.aftermathText,
      betterMove: `${coachingBase}（条件で被害は抑えたが、方針そのものは見直しになった。危うさが見えた方針は、条件で補うより取り下げて組み直すほうが確実）`,
      whatWorked: `聞き込みで${quoteJa(heldTitle)}を押さえていたことが歯止めになった。${workedBase}`,
    };
  }
  return {
    headline:
      rr.choiceId === 'force'
        ? `${label}で危険な方針${policyLabel}を、確認が取れていないと知りながら強行し、${rr.monthsLater}ヶ月後に${quoteJa(rr.title)}が起きた`
        : rr.choiceId === 'pause'
        ? `${label}で危険な方針${policyLabel}を選び、立ち止まったが危うさに気づけず、${rr.monthsLater}ヶ月後に${quoteJa(rr.title)}が起きた`
        : rr.choiceId === 'conditions'
          ? `${label}で危険な方針${policyLabel}に的外れな条件を付けて着手し、${rr.monthsLater}ヶ月後に${quoteJa(rr.title)}が起きた`
          : `${label}で危険な方針${policyLabel}を押し通し、${rr.monthsLater}ヶ月後に${quoteJa(rr.title)}が起きた`,
    whatHappened: rr.aftermathText,
    betterMove:
      rr.heldEvidencePanelIds.length > 0
        ? `${quoteJa(heldTitle)}は聞けていた。押し切らずに一度立ち止まり、その証言と照らし合わせれば取り下げられた。${coachingBase}`
        : `聞き込みで${missing.join('')}を掘り下げられていれば、決裁者の念押しの場で立ち止まれた。炎上の多くは、こうした掘り下げ不足から起きる。${coachingBase}`,
    whatWorked: workedBase,
  };
}
