/**
 * 聞き込み結果の仲間集めへの引き継ぎ（ADR-0018）。
 *
 * 3層を分ける: 関係性（信頼・人物別の関係悪化）／論点の状態（解決済みの語句）／正式な協力合意（従来どおり会議で獲得）。
 * ここで決めるのは「冒頭の態度」と「どの懸念から話すか」だけ。stakeholderStates・訪問済み・お墨付き・合意・
 * 横槍／助け舟の判定には一切触れない（初期賛同だけで味方数や助け舟が増えない）。
 */
import type {
  CaseScenario,
  HearingCarryover,
  HearingSessionState,
  InitialMeetingAttitude,
  MeetingHook,
  NemawashiSessionState,
  NemawashiStakeholder,
  PanelRevealState,
  StakeholderEntryState,
  StakeholderMeeting,
} from '@/types';

/** 「納得済み」とみなす信頼の下限（最大信頼に対する割合）。人物別の関係悪化はこれより優先する */
export const CARRYOVER_TRUST_RATIO = 0.6;
/** 同じ相手に対する、最後の好反応以降の信頼低下がこの値以下なら「関係悪化が未修復」 */
export const STRAIN_THRESHOLD = -5;

/**
 * 聞き込みの履歴を人物別にたどり、信頼を落としたまま回復していない相手を求める。
 * 同じ相手への好反応（trustDelta > 0）で修復とみなす。別人への好手や全体信頼の上昇では消さない。
 * タグ（landmine_hit 等）では判定しない（地雷の発掘成功も同じタグのため）。
 */
export function findStrainedCharacterIds(hearing: HearingSessionState): string[] {
  const events = [
    ...hearing.logs.map((l, i) => ({ turn: l.turn, order: 0, seq: i, speakerId: l.speakerId, delta: l.trustDelta })),
    ...(hearing.interruptTrustLog ?? []).map((e, i) => ({
      turn: e.turn,
      order: 1,
      seq: i,
      speakerId: e.speakerId,
      delta: e.trustDelta,
    })),
  ].sort((a, b) => a.turn - b.turn || a.order - b.order || a.seq - b.seq);
  const sinceRepair = new Map<string, number>();
  for (const e of events) {
    if (!e.speakerId || e.delta === 0) continue;
    if (e.delta > 0) sinceRepair.set(e.speakerId, 0);
    else sinceRepair.set(e.speakerId, (sinceRepair.get(e.speakerId) ?? 0) + e.delta);
  }
  return [...sinceRepair.entries()].filter(([, v]) => v <= STRAIN_THRESHOLD).map(([id]) => id);
}

/** 聞き込み終了時の状態から、仲間集めへ引き継ぐ入力を作る（純関数） */
export function buildHearingCarryover(hearing: HearingSessionState): HearingCarryover {
  return {
    trust: hearing.trust,
    maxTrust: hearing.maxTrust,
    resolvedTargetIds: [...(hearing.resolvedTargetIds ?? [])],
    strainedCharacterIds: findStrainedCharacterIds(hearing),
  };
}

/** その人物と聞き込みで認識合わせができたか（本人の発言のターゲットを攻略した／案件指定のターゲットを攻略した） */
function acknowledgedInHearing(
  scenario: CaseScenario,
  stakeholder: NemawashiStakeholder,
  carryover: HearingCarryover
): boolean {
  const resolved = new Set(carryover.resolvedTargetIds);
  const explicit = stakeholder.continuity?.acknowledgedTargetIds;
  if (explicit && explicit.length > 0) return explicit.some((id) => resolved.has(id));
  return scenario.statements
    .filter((s) => s.speakerId === stakeholder.characterId)
    .some((s) => s.targets.some((t) => resolved.has(t.id)));
}

/** 関連パネル（協力に要る根拠＋解決済みとして手放す語句の根拠）が確定しているか */
function relatedPanelsConfirmed(
  stakeholder: NemawashiStakeholder,
  panelStates: Record<string, PanelRevealState>,
  panelIds: Set<string>
): boolean {
  const required = stakeholder.approaches[0]?.requiredPanelIds ?? [];
  if (!required.every((id) => panelStates[id] === 'unlocked')) return false;
  const settled = stakeholder.continuity?.settledHookIds ?? [];
  return settled.every((hookId) => {
    const hook = stakeholder.meeting.hooks.find((h) => h.id === hookId);
    if (!hook) return false;
    const panels = hook.fitCardIds.filter((id) => panelIds.has(id));
    return panels.some((id) => panelStates[id] === 'unlocked');
  });
}

/**
 * 相手ごとの冒頭の状態を決める。
 * 未修復の関係悪化 → 反対（信頼100でも上書きしない）／高信頼＋本人と認識合わせ＋関連パネル確定＋引き継ぎ設定あり → 条件付き賛成／
 * 高信頼＋関連パネル確定だが本人と話していない（新メンバー含む） → 未判断／それ以外 → 反対。
 */
export function deriveStakeholderEntry(
  scenario: CaseScenario,
  stakeholder: NemawashiStakeholder,
  panelStates: Record<string, PanelRevealState>,
  carryover: HearingCarryover
): StakeholderEntryState {
  const original = (initialAttitude: InitialMeetingAttitude): StakeholderEntryState => ({
    initialAttitude,
    settledHookIds: [],
    concernVariant: 'original',
  });
  if (carryover.strainedCharacterIds.includes(stakeholder.characterId)) return original('oppose');
  const highTrust = carryover.maxTrust > 0 && carryover.trust / carryover.maxTrust >= CARRYOVER_TRUST_RATIO;
  const panelIds = new Set(scenario.panels.map((p) => p.id));
  const panelsOk = relatedPanelsConfirmed(stakeholder, panelStates, panelIds);
  const continuity = stakeholder.continuity;
  if (continuity?.newMember) return original(panelsOk ? 'undecided' : 'oppose');
  if (!highTrust || !panelsOk) return original('oppose');
  if (!continuity || !acknowledgedInHearing(scenario, stakeholder, carryover)) return original('undecided');
  // 次の懸念に答える事実がまだ手元にない（お墨付きでも答えられない）なら、話は元の懸念のまま（詰み防止）
  const hooks = continuity.nextConcern?.hooks ?? [];
  const resolvedHooks = resolveContinuityHooks(stakeholder);
  const answerable = resolvedHooks.every((h) =>
    h.fitCardIds.some((id) => !panelIds.has(id) || panelStates[id] === 'unlocked')
  );
  if (!answerable) return original('undecided');
  return {
    initialAttitude: 'conditional',
    settledHookIds: [...continuity.settledHookIds],
    concernVariant: continuity.nextConcern ? 'next' : 'original',
    ...(continuity.nextConcern && hooks.length === 0 ? { directToChoice: true } : {}),
  };
}

/** 全相手の冒頭の状態 */
export function deriveStakeholderEntries(
  scenario: CaseScenario,
  panelStates: Record<string, PanelRevealState>,
  carryover: HearingCarryover
): Record<string, StakeholderEntryState> {
  const stakeholders = scenario.nemawashi?.stakeholders ?? [];
  return Object.fromEntries(
    stakeholders.map((s) => [s.id, deriveStakeholderEntry(scenario, s, panelStates, carryover)])
  );
}

export function getStakeholderEntry(
  state: NemawashiSessionState,
  stakeholderId: string
): StakeholderEntryState | undefined {
  return state.stakeholderEntries?.[stakeholderId];
}

/** 引き継ぎ後の語句（元の語句IDなら text 以外を引き継ぐ） */
function resolveContinuityHooks(stakeholder: NemawashiStakeholder): MeetingHook[] {
  const next = stakeholder.continuity?.nextConcern;
  return (next?.hooks ?? []).map((h) => {
    const base = stakeholder.meeting.hooks.find((o) => o.id === h.id);
    return {
      fitCardIds: [],
      missReaction: '',
      missCoaching: '',
      ...(base ?? {}),
      ...h,
    } as MeetingHook;
  });
}

/**
 * いま話す懸念（初期発言・語句・手札・判定・返答生成が同じものを参照する）。
 * 引き継ぎ後の懸念なら statement・hooks・hitReaction を差し替え、3択（choices）と allyBenefit は元のまま。
 */
export function getActiveStakeholderMeeting(
  stakeholder: NemawashiStakeholder,
  state: NemawashiSessionState
): StakeholderMeeting {
  const entry = getStakeholderEntry(state, stakeholder.id);
  const next = stakeholder.continuity?.nextConcern;
  if (!entry || entry.concernVariant !== 'next' || !next) return stakeholder.meeting;
  return {
    ...stakeholder.meeting,
    statement: next.statement,
    hooks: resolveContinuityHooks(stakeholder),
    hitReaction: next.hitReaction ?? stakeholder.meeting.hitReaction,
  };
}

/** 協力条件の3択から始める相手か */
export function startsAtChoice(state: NemawashiSessionState, stakeholderId: string): boolean {
  return Boolean(getStakeholderEntry(state, stakeholderId)?.directToChoice);
}
