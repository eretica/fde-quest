import type {
  AcquiredEndorsement,
  CausalReflection,
  CaseScenario,
  ExecutiveAnswerOutput,
  ExecutiveAnswerResult,
  ExecutiveGrade,
  HearingSessionState,
  NemawashiActionResult,
  NemawashiConfig,
  NemawashiDecision,
  NemawashiFinalSummary,
  NemawashiRank,
  NemawashiSessionState,
  NemawashiStakeholder,
  NemawashiTurnLog,
  PanelRevealState,
  StakeholderApproach,
  StakeholderStatus,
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

function departmentLabel(config: NemawashiConfig, stakeholderId: string): string {
  return config.stakeholders.find((s) => s.id === stakeholderId)?.departmentLabel ?? stakeholderId;
}

export function createInitialNemawashiState(
  scenario: CaseScenario,
  panelStates: Record<string, PanelRevealState>
): NemawashiSessionState {
  const config = requireConfig(scenario);
  return {
    scenarioId: scenario.id,
    stakeholderStates: Object.fromEntries(
      config.stakeholders.map((s) => [s.id, 'unvisited' as StakeholderStatus])
    ),
    visitedStakeholderIds: [],
    spareActionsLeft: INITIAL_SPARE_ACTIONS,
    endorsements: [],
    recoveredPanelIds: [],
    panelStates: { ...panelStates },
    executiveResults: [],
    logs: [],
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
    const lacking = missingPanelIds.map((id) => panelTitle(scenario, id)).join(' / ');
    dialogue = approach.holdDialogue;
    coaching = `${approach.coachingOnHold}（足りなかった根拠: ${lacking}）`;
  } else if (missingAllyIds.length > 0) {
    reached = 'conditional';
    dialogue = approach.conditionalDialogue;
    coaching = approach.coachingOnConditional;
  } else {
    reached = 'allied';
    dialogue = approach.alliedDialogue;
    coaching = approach.coachingOnAllied;
  }

  const status =
    STATUS_RANK[reached] >= STATUS_RANK[previous] ? reached : previous;

  let endorsements = state.endorsements;
  let newEndorsementId: string | undefined;
  if (reached !== 'hold' && approach.endorsement && STATUS_RANK[reached] >= STATUS_RANK[previous]) {
    endorsements = upsertEndorsement(endorsements, {
      endorsementId: approach.endorsement.id,
      stakeholderId,
      conditional: reached === 'conditional',
    });
    newEndorsementId = approach.endorsement.id;
  }

  const log: NemawashiTurnLog = {
    kind: 'visit',
    targetId: stakeholderId,
    summary: `${stakeholder.departmentLabel}: ${reached}`,
    dialogue,
    coaching,
    usedSpareAction: isRevisit,
  };

  const nextState: NemawashiSessionState = {
    ...state,
    stakeholderStates: { ...state.stakeholderStates, [stakeholderId]: status },
    visitedStakeholderIds: isRevisit
      ? state.visitedStakeholderIds
      : [...state.visitedStakeholderIds, stakeholderId],
    spareActionsLeft: isRevisit ? state.spareActionsLeft - 1 : state.spareActionsLeft,
    endorsements,
    logs: [...state.logs, log],
  };

  return {
    state: nextState,
    ok: true,
    status,
    dialogue,
    coaching,
    missingPanelIds: reached === 'hold' ? missingPanelIds : [],
    missingAllyIds: reached === 'conditional' ? missingAllyIds : [],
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
    state: {
      ...state,
      panelStates: { ...state.panelStates, [recovery.panelId]: 'unlocked' },
      recoveredPanelIds: [...state.recoveredPanelIds, recovery.panelId],
      spareActionsLeft: state.spareActionsLeft - 1,
      logs: [...state.logs, log],
    },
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
  if (evidenceIds.length > MAX_EXECUTIVE_EVIDENCE) {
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

  const missingPanelIds = policy.requiredPanelIds.filter((id) => !validPanels.has(id));
  const panelsMet = missingPanelIds.length === 0;
  const synergyIds = policy.synergyEndorsementIds ?? [];
  const synergyMet =
    synergyIds.length > 0 && synergyIds.every((id) => presentedAllied.includes(id));

  let grade: ExecutiveGrade;
  let dialogue: string;
  let comboTriggered = false;

  if (policy.isDangerous) {
    grade = 'fail';
    dialogue = policy.failDialogue;
  } else if (panelsMet && synergyMet) {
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
    missingPanelIds: grade === 'perfect' || grade === 'good' ? [] : missingPanelIds,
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

function decide(
  results: ExecutiveAnswerResult[],
  questionCount: number
): NemawashiDecision {
  const failCount = results.filter((r) => r.grade === 'fail').length;
  if (results.length < questionCount || failCount >= 2) return 'hold';
  const conditional = results.filter((r) => r.grade === 'conditional_pass');
  if (conditional.some((r) => r.scopeKind === 'investigation')) return 'investigation';
  if (failCount === 1 || conditional.length > 0) return 'limited_pilot';
  return 'approved';
}

interface ReflectionCandidate {
  weight: number;
  reflection: CausalReflection;
}

function buildReflection(
  state: NemawashiSessionState,
  scenario: CaseScenario,
  config: NemawashiConfig,
  hearing: HearingSessionState | null
): CausalReflection {
  const candidates: ReflectionCandidate[] = [];
  const alliedNames = config.stakeholders
    .filter((s) => state.stakeholderStates[s.id] === 'allied')
    .map((s) => s.departmentLabel);
  const workedBase =
    alliedNames.length > 0
      ? `${alliedNames.join('・')}を味方にできたことが土台になった。`
      : '味方ゼロでも、確認できていない点を明示して進めた判断は前進につながった。';

  for (const r of state.executiveResults) {
    const q = config.executiveQuestions.find((x) => x.id === r.questionId);
    const label = q ? `第${q.order}問` : r.questionId;
    const missing = r.missingPanelIds.map((id) => panelTitle(scenario, id));
    if (r.grade === 'fail') {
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
    if (status === 'conditional') {
      const priorNames = (approach?.preferredPriorAllyIds ?? []).map((id) =>
        departmentLabel(config, id)
      );
      candidates.push({
        weight: 70,
        reflection: {
          headline: `${s.departmentLabel}の協力が条件付きに留まった`,
          whatHappened: approach?.conditionalDialogue ?? '',
          betterMove: `先に${priorNames.join('・') || '前提となる相手'}を味方にしてから訪問すれば、一度で全面協力を得られた。`,
          whatWorked: workedBase,
        },
      });
    } else if (status === 'hold' || status === 'unvisited') {
      candidates.push({
        weight: status === 'hold' ? 65 : 60,
        reflection: {
          headline:
            status === 'hold'
              ? `${s.departmentLabel}への根回しが保留になった`
              : `${s.departmentLabel}に根回しできないまま社長に臨んだ`,
          whatHappened:
            status === 'hold' ? approach?.holdDialogue ?? '' : s.openingConcern,
          betterMove:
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
      headline: combo ? 'お墨付きと事実の合体が社長を動かした' : '根回しと大局回答がかみ合った',
      whatHappened: combo?.dialogue ?? '主要な論点で社長の懸念に答えられた。',
      betterMove: '次は予備の1手を温存したまま最高評価を狙い、判断の余白を残す。',
      whatWorked: `${workedBase}${hearingNote}`,
    },
  });

  return candidates.reduce((best, c) => (c.weight > best.weight ? c : best)).reflection;
}

export function buildNemawashiFinalSummary(
  state: NemawashiSessionState,
  scenario: CaseScenario,
  hearing: HearingSessionState | null
): NemawashiFinalSummary {
  const config = requireConfig(scenario);
  const results = state.executiveResults;
  const questionCount = config.executiveQuestions.length;
  const decision = decide(results, questionCount);

  const alliedCount = config.stakeholders.filter(
    (s) => state.stakeholderStates[s.id] === 'allied'
  ).length;
  const conditionalCount = config.stakeholders.filter(
    (s) => state.stakeholderStates[s.id] === 'conditional'
  ).length;
  const comboCount = results.filter((r) => r.comboTriggered).length;
  const failCount = results.filter((r) => r.grade === 'fail').length;

  // 大局回答75点満点 ＋ 根回し25点満点（味方1人あたり約8点、条件付きは4点）
  const answerAvg =
    results.length === 0
      ? 0
      : results.reduce((sum, r) => sum + r.score, 0) / questionCount;
  const allyPoints = (alliedCount * 25) / Math.max(config.stakeholders.length, 1) +
    (conditionalCount * 12.5) / Math.max(config.stakeholders.length, 1);
  const score = Math.min(100, Math.max(0, Math.round(answerAvg * 0.75 + allyPoints)));

  let rank: NemawashiRank;
  if (decision === 'hold') {
    rank = score >= 30 ? 'C' : 'F';
  } else if (
    decision === 'approved' &&
    alliedCount === config.stakeholders.length &&
    results.every((r) => r.grade === 'perfect')
  ) {
    rank = 'S';
  } else if (failCount === 0 && score >= 70) {
    rank = 'A';
  } else {
    rank = 'B';
  }

  return {
    decision,
    score,
    rank,
    alliedCount,
    comboCount,
    reflection: buildReflection(state, scenario, config, hearing),
    transferQuiz: config.transferQuiz,
  };
}
