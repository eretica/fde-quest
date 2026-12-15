import type {
  CaseScenario,
  HearingInput,
  HearingSessionState,
  HearingTurnOutcome,
  NemawashiWorkloadEffects,
  PanelRevealState,
  WorkloadBoardRow,
  WorkloadSessionState,
  WorkNotice,
  WorkOffer,
  WorkOfferOption,
} from '@/types';

/**
 * 「質問すると、相手に仕事が発生する」試作のエンジン（ADR-0011）。純粋関数のみ（乱数・時刻なし）。
 * scenario.workload が未定義の案件では、どの関数も state をそのまま返す。
 */

export const PLAYER_OWNER_ID = 'player';

const REVEAL_ORDER: Record<PanelRevealState, number> = { locked: 0, hinted: 1, unlocked: 2 };

export function createInitialWorkloadState(): WorkloadSessionState {
  return {
    pendingOfferId: null,
    choices: {},
    scheduledNotices: [],
    firedNoticeIds: [],
    unseenNoticeIds: [],
    delayedTaskDue: {},
    addedTasks: [],
  };
}

function workloadOf(state: HearingSessionState): WorkloadSessionState {
  return state.workload ?? createInitialWorkloadState();
}

export function findWorkOffer(scenario: CaseScenario, offerId: string): WorkOffer | undefined {
  return scenario.workload?.offers.find((o) => o.id === offerId);
}

export function getPendingWorkOffer(
  state: HearingSessionState,
  scenario: CaseScenario
): WorkOffer | null {
  const id = state.workload?.pendingOfferId;
  return id ? (findWorkOffer(scenario, id) ?? null) : null;
}

function findNotice(scenario: CaseScenario, offerId: string, optionId: string): WorkNotice | undefined {
  return findWorkOffer(scenario, offerId)?.options.find((o) => o.id === optionId)?.notice;
}

/** 選択肢が今選べるか（AP が足りない選択肢は選べない） */
export function canChooseWorkOption(
  state: HearingSessionState,
  option: WorkOfferOption
): { ok: boolean; reason?: string } {
  const cost = option.apCost ?? 0;
  if (cost > state.remainingAp) {
    return { ok: false, reason: `残り時間（AP ${state.remainingAp}）が足りません` };
  }
  return { ok: true };
}

/** 連絡を1件届ける（信頼・パネルを反映し、未読に積む） */
function deliverNotice(
  state: HearingSessionState,
  notice: WorkNotice
): HearingSessionState {
  const wl = workloadOf(state);
  if (wl.firedNoticeIds.includes(notice.id)) return state;
  const panelStates = { ...state.panelStates };
  for (const u of notice.panelUpdates ?? []) {
    const current = panelStates[u.panelId] ?? 'locked';
    if (REVEAL_ORDER[u.revealTo] > REVEAL_ORDER[current]) panelStates[u.panelId] = u.revealTo;
  }
  const trust = Math.min(state.maxTrust, Math.max(0, state.trust + (notice.trustDelta ?? 0)));
  return {
    ...state,
    trust,
    panelStates,
    workload: {
      ...wl,
      firedNoticeIds: [...wl.firedNoticeIds, notice.id],
      unseenNoticeIds: [...wl.unseenNoticeIds, notice.id],
    },
  };
}

/** 期限が来た連絡をすべて届ける */
function deliverDueNotices(
  state: HearingSessionState,
  scenario: CaseScenario,
  force: boolean
): HearingSessionState {
  const wl = workloadOf(state);
  let next = state;
  const remaining: WorkloadSessionState['scheduledNotices'] = [];
  for (const s of wl.scheduledNotices) {
    const notice = findNotice(scenario, s.offerId, s.optionId);
    if (!notice) continue;
    if (force || state.turn >= s.dueTurn) next = deliverNotice(next, notice);
    else remaining.push(s);
  }
  if (next === state && remaining.length === wl.scheduledNotices.length) return state;
  return { ...next, workload: { ...workloadOf(next), scheduledNotices: remaining } };
}

/**
 * 1ターン解決後に呼ぶ。(1) 期限の来た連絡を届け、(2) 今ターンの質問で相手の作業が発生したら申し出を保留にする。
 * applyHearingOutcome の後（turn 更新済みの state）に渡すこと。
 */
export function applyWorkloadAfterTurn(
  state: HearingSessionState,
  scenario: CaseScenario,
  input: HearingInput,
  outcome: HearingTurnOutcome
): HearingSessionState {
  const config = scenario.workload;
  if (!config) return state;
  let next = deliverDueNotices({ ...state, workload: workloadOf(state) }, scenario, false);
  const wl = workloadOf(next);
  if (input.mode !== 'card' || !input.targetId || wl.pendingOfferId) return next;
  if (outcome.feedbackTag === 'miss' || outcome.isRepeatProbe || outcome.questionChoiceGrade === 'bad') {
    return next;
  }
  const offer = config.offers.find(
    (o) =>
      !wl.choices[o.id] &&
      o.trigger.some(
        (t) => t.targetId === input.targetId && (!t.cardIds || t.cardIds.includes(input.cardId))
      )
  );
  if (!offer) return next;
  next = { ...next, workload: { ...wl, pendingOfferId: offer.id } };
  return next;
}

export interface WorkOfferResolution {
  state: HearingSessionState;
  offer: WorkOffer;
  option: WorkOfferOption;
}

/** 申し出への回答を反映する。AP 不足・申し出なしは null */
export function resolveWorkOffer(
  state: HearingSessionState,
  scenario: CaseScenario,
  optionId: string
): WorkOfferResolution | null {
  const offer = getPendingWorkOffer(state, scenario);
  if (!offer) return null;
  const option = offer.options.find((o) => o.id === optionId);
  if (!option || !canChooseWorkOption(state, option).ok) return null;
  const wl = workloadOf(state);
  const delayedTaskDue = { ...wl.delayedTaskDue };
  for (const d of option.delays ?? []) delayedTaskDue[d.taskId] = d.newDueLabel;
  const panelStates = { ...state.panelStates };
  for (const u of option.panelUpdates ?? []) {
    const current = panelStates[u.panelId] ?? 'locked';
    if (REVEAL_ORDER[u.revealTo] > REVEAL_ORDER[current]) panelStates[u.panelId] = u.revealTo;
  }
  return {
    offer,
    option,
    state: {
      ...state,
      panelStates,
      trust: Math.min(state.maxTrust, Math.max(0, state.trust + (option.trustDelta ?? 0))),
      remainingAp: Math.max(0, state.remainingAp - (option.apCost ?? 0)),
      confirmedFactIds: [
        ...new Set([...(state.confirmedFactIds ?? []), ...(option.providesFactIds ?? [])]),
      ],
      activeSpeakerId: option.replySpeakerId ?? offer.speakerId,
      activeExpression: option.replyExpression,
      workload: {
        ...wl,
        pendingOfferId: null,
        choices: { ...wl.choices, [offer.id]: option.id },
        delayedTaskDue,
        addedTasks: option.addedTask ? [...wl.addedTasks, option.addedTask] : wl.addedTasks,
        scheduledNotices: option.notice
          ? [
              ...wl.scheduledNotices,
              { offerId: offer.id, optionId: option.id, dueTurn: state.turn + option.notice.afterTurns },
            ]
          : wl.scheduledNotices,
      },
    },
  };
}

/** 画面で見せた連絡を既読にする */
export function acknowledgeWorkNotices(state: HearingSessionState): HearingSessionState {
  if (!state.workload || state.workload.unseenNoticeIds.length === 0) return state;
  return { ...state, workload: { ...state.workload, unseenNoticeIds: [] } };
}

/** 未読の連絡（表示用） */
export function getUnseenWorkNotices(
  state: HearingSessionState,
  scenario: CaseScenario
): WorkNotice[] {
  const ids = state.workload?.unseenNoticeIds ?? [];
  const all = (scenario.workload?.offers ?? []).flatMap((o) =>
    o.options.flatMap((opt) => (opt.notice ? [opt.notice] : []))
  );
  return ids.flatMap((id) => all.filter((n) => n.id === id).slice(0, 1));
}

/**
 * 聞き込みを終えて仲間集めへ進むときに呼ぶ。届いていない連絡はここで届け（会議の後に届いた扱い）、
 * 後半へ持ち越す影響をまとめる。未回答の申し出は「頼まずに進んだ」とみなし影響なし。
 */
export function finalizeWorkloadForNemawashi(
  state: HearingSessionState,
  scenario: CaseScenario
): { hearing: HearingSessionState; effects: NemawashiWorkloadEffects | undefined; spareActionsDelta: number } {
  if (!scenario.workload || !state.workload) {
    return { hearing: state, effects: undefined, spareActionsDelta: 0 };
  }
  const beforeFired = new Set(state.workload.firedNoticeIds);
  const flushed = deliverDueNotices(state, scenario, true);
  const wl = workloadOf(flushed);
  const lateNotices = getUnseenWorkNotices(flushed, scenario)
    .filter((n) => !beforeFired.has(n.id))
    .map((n) => ({ speakerId: n.speakerId, dialogue: n.dialogue }));
  const effects: NemawashiWorkloadEffects = {
    stakeholderDelays: [],
    executiveCaps: [],
    retroNotes: [],
    lateNotices,
  };
  let spareActionsDelta = 0;
  for (const offer of scenario.workload.offers) {
    const optionId = wl.choices[offer.id];
    const option = offer.options.find((o) => o.id === optionId);
    if (!option) continue;
    effects.stakeholderDelays.push(...(option.nemawashi?.stakeholderDelays ?? []));
    effects.executiveCaps.push(...(option.nemawashi?.executiveCaps ?? []));
    effects.retroNotes.push(option.retro);
    spareActionsDelta += option.nemawashi?.spareActionsDelta ?? 0;
  }
  return {
    hearing: { ...flushed, workload: { ...wl, pendingOfferId: null } },
    effects,
    spareActionsDelta,
  };
}

/** 作業予定パネル（誰の時間がどう埋まっているか）。プレイヤー行は末尾 */
export function getWorkloadBoard(
  state: HearingSessionState,
  scenario: CaseScenario
): WorkloadBoardRow[] {
  const config = scenario.workload;
  if (!config) return [];
  const wl = workloadOf(state);
  const delayed = wl.delayedTaskDue;
  const owners = [...config.memberIds, PLAYER_OWNER_ID];
  return owners.map((ownerId) => ({
    ownerId,
    tasks: [
      ...config.tasks
        .filter((t) => t.ownerId === ownerId)
        .map((t) => {
          const isDelayed = Boolean(delayed[t.id]);
          const isWaiting = Boolean(t.waitsForTaskId && delayed[t.waitsForTaskId]);
          return {
            ...t,
            status: isDelayed ? ('delayed' as const) : isWaiting ? ('waiting' as const) : ('on_track' as const),
            shownDue: delayed[t.id] ?? t.dueLabel,
          };
        }),
      ...wl.addedTasks
        .filter((t) => t.ownerId === ownerId)
        .map((t) => ({ ...t, status: 'added' as const, shownDue: t.dueLabel })),
    ],
  }));
}

/** 仲間集めで使える予備1手の見込み（初期1＋選んだ選択肢の増減） */
export function projectedSpareActions(state: HearingSessionState, scenario: CaseScenario): number {
  const wl = state.workload;
  if (!scenario.workload || !wl) return 1;
  let spare = 1;
  for (const offer of scenario.workload.offers) {
    const option = offer.options.find((o) => o.id === wl.choices[offer.id]);
    spare += option?.nemawashi?.spareActionsDelta ?? 0;
  }
  return Math.max(0, spare);
}

/** 申し出の選択肢ごとの「誰の時間を使うか」（表示専用。既存フィールドからの導出のみで、判定・採点には使わない） */
export interface WorkOptionBurden {
  /** 予定がずれる人（delays の持ち主。重複なし・登場順） */
  delayedOwnerIds: string[];
  /** ずれた予定を待っていて止まる人（waitsForTaskId で連鎖する予定の持ち主。delayedOwnerIds とは重複させない） */
  waitingOwnerIds: string[];
  /** 自分が負う分（AP・引き取る作業・予備1手） */
  self: { apCost: number; addedTaskLabel?: string; spareActionsDelta: number };
}

export function describeWorkOptionBurden(option: WorkOfferOption, scenario: CaseScenario): WorkOptionBurden {
  const tasks = scenario.workload?.tasks ?? [];
  const delayedTaskIds = new Set((option.delays ?? []).map((d) => d.taskId));
  const delayedOwnerIds: string[] = [];
  for (const t of tasks) {
    if (delayedTaskIds.has(t.id) && !delayedOwnerIds.includes(t.ownerId)) delayedOwnerIds.push(t.ownerId);
  }
  const waitingOwnerIds: string[] = [];
  for (const t of tasks) {
    if (
      t.waitsForTaskId &&
      delayedTaskIds.has(t.waitsForTaskId) &&
      !delayedTaskIds.has(t.id) &&
      !delayedOwnerIds.includes(t.ownerId) &&
      !waitingOwnerIds.includes(t.ownerId)
    ) {
      waitingOwnerIds.push(t.ownerId);
    }
  }
  return {
    delayedOwnerIds,
    waitingOwnerIds,
    self: {
      apCost: option.apCost ?? 0,
      addedTaskLabel: option.addedTask?.ownerId === PLAYER_OWNER_ID ? option.addedTask.label : undefined,
      spareActionsDelta: option.nemawashi?.spareActionsDelta ?? 0,
    },
  };
}
