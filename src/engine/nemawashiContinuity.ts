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
type TrustEvent = { turn: number; order: number; seq: number; speakerId: string; delta: number; phrase?: string };

function trustEvents(hearing: HearingSessionState): TrustEvent[] {
  return [
    ...hearing.logs.map((l, i) => ({
      turn: l.turn,
      order: 0,
      seq: i,
      speakerId: l.speakerId,
      delta: l.trustDelta,
      phrase: l.targetPhrase,
    })),
    ...(hearing.interruptTrustLog ?? []).map((e, i) => ({
      turn: e.turn,
      order: 1,
      seq: i,
      speakerId: e.speakerId,
      delta: e.trustDelta,
    })),
  ].sort((a, b) => a.turn - b.turn || a.order - b.order || a.seq - b.seq);
}

/** 人物別の「最後の好反応以降の信頼低下」と、その間で一番大きく落としたやり取りの語句 */
function strainByCharacter(hearing: HearingSessionState): Map<string, { sum: number; phrase?: string; worst: number }> {
  const out = new Map<string, { sum: number; phrase?: string; worst: number }>();
  for (const e of trustEvents(hearing)) {
    if (!e.speakerId || e.delta === 0) continue;
    if (e.delta > 0) {
      out.set(e.speakerId, { sum: 0, worst: 0 });
      continue;
    }
    const cur = out.get(e.speakerId) ?? { sum: 0, worst: 0 };
    const worse = e.delta < cur.worst && e.phrase;
    out.set(e.speakerId, {
      sum: cur.sum + e.delta,
      worst: worse ? e.delta : cur.worst,
      phrase: worse ? e.phrase : cur.phrase ?? e.phrase,
    });
  }
  return out;
}

/**
 * 聞き込みの履歴を人物別にたどり、信頼を落としたまま回復していない相手を求める。
 * 同じ相手への好反応（trustDelta > 0）で修復とみなす。別人への好手や全体信頼の上昇では消さない。
 * タグ（landmine_hit 等）では判定しない（地雷の発掘成功も同じタグのため）。
 */
export function findStrainedCharacterIds(hearing: HearingSessionState): string[] {
  return [...strainByCharacter(hearing).entries()]
    .filter(([, v]) => v.sum <= STRAIN_THRESHOLD)
    .map(([id]) => id);
}

/** 聞き込み終了時の状態から、仲間集めへ引き継ぐ入力を作る（純関数） */
export function buildHearingCarryover(hearing: HearingSessionState): HearingCarryover {
  const strain = strainByCharacter(hearing);
  const strainedCharacterIds = [...strain.entries()]
    .filter(([, v]) => v.sum <= STRAIN_THRESHOLD)
    .map(([id]) => id);
  const strainPhrases: Record<string, string> = {};
  for (const id of strainedCharacterIds) {
    const phrase = strain.get(id)?.phrase;
    if (phrase) strainPhrases[id] = phrase;
  }
  const revealed: Record<string, string[]> = {};
  for (const l of hearing.logs) {
    if (!l.speakerId || l.revealedPanelIds.length === 0 || l.trustDelta < 0) continue;
    const list = revealed[l.speakerId] ?? (revealed[l.speakerId] = []);
    for (const id of l.revealedPanelIds) if (!list.includes(id)) list.push(id);
  }
  return {
    trust: hearing.trust,
    maxTrust: hearing.maxTrust,
    resolvedTargetIds: [...(hearing.resolvedTargetIds ?? [])],
    strainedCharacterIds,
    strainPhrases,
    revealedPanelIdsBySpeaker: revealed,
  };
}

/**
 * その人物と聞き込みで認識合わせができたか。
 * 本人の発言のターゲットを攻略した／案件指定のターゲットを攻略した／本人の返答で出た手がかりが（別人の補足発言側も含め）確定した。
 */
function acknowledgedInHearing(
  scenario: CaseScenario,
  stakeholder: NemawashiStakeholder,
  carryover: HearingCarryover,
  panelStates: Record<string, PanelRevealState>
): boolean {
  const resolved = new Set(carryover.resolvedTargetIds);
  const explicit = stakeholder.continuity?.acknowledgedTargetIds;
  if (explicit && explicit.length > 0) {
    if (explicit.some((id) => resolved.has(id))) return true;
  } else if (
    scenario.statements
      .filter((s) => s.speakerId === stakeholder.characterId)
      .some((s) => s.targets.some((t) => resolved.has(t.id)))
  ) {
    return true;
  }
  // 本人の論点を別人の補足発言側で確定させた場合（本人の返答で手がかりが出て、その事実が確定している）
  const told = carryover.revealedPanelIdsBySpeaker?.[stakeholder.characterId] ?? [];
  return told.some((id) => panelStates[id] === 'unlocked');
}

/** 協力に要る根拠パネルが確定しているか */
function requiredPanelsConfirmed(
  stakeholder: NemawashiStakeholder,
  panelStates: Record<string, PanelRevealState>
): boolean {
  const required = stakeholder.approaches[0]?.requiredPanelIds ?? [];
  return required.every((id) => panelStates[id] === 'unlocked');
}

/** 関連パネル（協力に要る根拠＋解決済みとして手放す語句の根拠）が確定しているか */
function relatedPanelsConfirmed(
  stakeholder: NemawashiStakeholder,
  panelStates: Record<string, PanelRevealState>,
  panelIds: Set<string>
): boolean {
  if (!requiredPanelsConfirmed(stakeholder, panelStates)) return false;
  const settled = stakeholder.continuity?.settledHookIds ?? [];
  return settled.every((hookId) => {
    const hook = stakeholder.meeting.hooks.find((h) => h.id === hookId);
    if (!hook) return false;
    const panels = hook.fitCardIds.filter((id) => panelIds.has(id));
    return panels.some((id) => panelStates[id] === 'unlocked');
  });
}

/**
 * 「聞き込みの話を覚えています」に出す事実。手放した懸念に答える確定済みの事実のうち、本人の返答で出たものだけ
 * （本人が話していない論点・語句の断片は出さない）。
 */
function recalledPanelIdsOf(
  stakeholder: NemawashiStakeholder,
  panelStates: Record<string, PanelRevealState>,
  panelIds: Set<string>,
  carryover: HearingCarryover
): string[] {
  const told = new Set(carryover.revealedPanelIdsBySpeaker?.[stakeholder.characterId] ?? []);
  const out: string[] = [];
  for (const hookId of stakeholder.continuity?.settledHookIds ?? []) {
    const hook = stakeholder.meeting.hooks.find((h) => h.id === hookId);
    for (const id of hook?.fitCardIds ?? []) {
      if (panelIds.has(id) && panelStates[id] === 'unlocked' && told.has(id) && !out.includes(id)) out.push(id);
    }
  }
  return out;
}

/** 反対で始まる理由（表示用の1行） */
function opposeReasonOf(
  scenario: CaseScenario,
  stakeholder: NemawashiStakeholder,
  carryover: HearingCarryover,
  kind: 'strained' | 'low_trust' | 'not_met'
): string {
  const name = scenario.characters.find((c) => c.id === stakeholder.characterId)?.name ?? '相手';
  if (kind === 'strained') {
    const phrase = carryover.strainPhrases?.[stakeholder.characterId];
    return phrase
      ? `聞き込みの『${phrase}』をめぐるやり取りで${name}の信頼を落としたまま（話が食い違ったまま）のため、警戒している`
      : `聞き込みで${name}の信頼を落としたまま（話が食い違ったまま）のため、警戒している`;
  }
  if (kind === 'not_met') {
    return `初めて会う相手で、聞き込みの信頼も、協力に要る事実もまだ足りないため、警戒している`;
  }
  return `聞き込み全体の信頼がまだ低く、話を聞いてもらえるだけの関係ができていないため、警戒している`;
}

/**
 * 相手ごとの冒頭の状態を決める。
 * 未修復の関係悪化 → 反対（信頼100でも上書きしない）／信頼が低い → 反対／
 * 高信頼＋本人と認識合わせ＋関連パネル確定＋引き継ぎ設定あり → 条件付き賛成／
 * 高信頼だが、必要パネルが未確定・本人と話していない（新メンバー含む） → 未判断（関係は良好なので反対にしない）。
 */
export function deriveStakeholderEntry(
  scenario: CaseScenario,
  stakeholder: NemawashiStakeholder,
  panelStates: Record<string, PanelRevealState>,
  carryover: HearingCarryover
): StakeholderEntryState {
  const original = (
    initialAttitude: InitialMeetingAttitude,
    reason?: 'strained' | 'low_trust' | 'not_met'
  ): StakeholderEntryState => ({
    initialAttitude,
    settledHookIds: [],
    concernVariant: 'original',
    ...(initialAttitude === 'oppose' && reason
      ? { opposeReason: opposeReasonOf(scenario, stakeholder, carryover, reason) }
      : {}),
  });
  if (carryover.strainedCharacterIds.includes(stakeholder.characterId)) return original('oppose', 'strained');
  const highTrust = carryover.maxTrust > 0 && carryover.trust / carryover.maxTrust >= CARRYOVER_TRUST_RATIO;
  const panelIds = new Set(scenario.panels.map((p) => p.id));
  const panelsOk = relatedPanelsConfirmed(stakeholder, panelStates, panelIds);
  const continuity = stakeholder.continuity;
  if (continuity?.newMember) {
    return highTrust || panelsOk ? original('undecided') : original('oppose', 'not_met');
  }
  if (!highTrust) return original('oppose', 'low_trust');
  // 関係は良好。必要な事実が未確定・本人と認識合わせできていない・引き継ぎ設定なし → 未判断（反対ではない）
  if (!panelsOk || !continuity || !acknowledgedInHearing(scenario, stakeholder, carryover, panelStates)) {
    return original('undecided');
  }
  // 次の懸念に答える事実がまだ手元にない（お墨付きでも答えられない）なら、話は元の懸念のまま（詰み防止）
  const hooks = continuity.nextConcern?.hooks ?? [];
  const resolvedHooks = resolveContinuityHooks(stakeholder);
  const answerable = resolvedHooks.every((h) =>
    h.fitCardIds.some((id) => !panelIds.has(id) || panelStates[id] === 'unlocked')
  );
  if (!answerable) return original('undecided');
  const recalled = recalledPanelIdsOf(stakeholder, panelStates, panelIds, carryover);
  return {
    initialAttitude: 'conditional',
    settledHookIds: [...continuity.settledHookIds],
    concernVariant: continuity.nextConcern ? 'next' : 'original',
    ...(continuity.nextConcern && hooks.length === 0 ? { directToChoice: true } : {}),
    ...(recalled.length > 0 ? { recalledPanelIds: recalled } : {}),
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
