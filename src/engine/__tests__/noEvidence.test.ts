/**
 * 手札トレイの「🫥 根拠はまだない（正直に伝える）」カード（ADR-0019 追補）。
 * 答えようがない外しと同じ意味づけ: 応答精度の減点・外しの記録・話し合いの余裕の消費はしない。
 * 仲間集め=保留（条件付きは維持）で相談済みにして次へ／決裁=未確認を明示して3択へ。
 */
import { describe, expect, it } from 'vitest';
import { CASE_00_TUTORIAL_SCENARIO as tutorial } from '@/data/cases/case00_tutorial';
import { CASE_01_SCENARIO as scenario } from '@/data/cases/case01';
import {
  buildNemawashiFinalSummary,
  concludeMeeting,
  countStakeholderMisses,
  createInitialNemawashiState,
  EXECUTIVE_NO_EVIDENCE_LINE,
  getMeetingHand,
  getTensionSpent,
  meetingAnswerAvailable,
  noEvidencePlayerLine,
  openExecutiveWithoutEvidence,
  playMeetingCardAuto,
  resolveExecutiveChoice,
  resolveMeetingHookForCard,
  resolveStakeholderChoice,
  speakWithoutEvidence,
  stakeholderNoEvidenceLine,
} from '@/engine';
import type { CaseScenario, MeetingTarget, NemawashiSessionState, PanelRevealState } from '@/types';

const VETERAN = 'c1_nm_veteran';

function panels(sc: CaseScenario, locked: string[] = []): Record<string, PanelRevealState> {
  return Object.fromEntries(sc.panels.map((p) => [p.id, locked.includes(p.id) ? 'locked' : 'unlocked']));
}
const sh = (id: string): MeetingTarget => ({ kind: 'stakeholder', id });
const ex = (id: string): MeetingTarget => ({ kind: 'executive', id });

function fitCard(sc: CaseScenario, state: NemawashiSessionState, target: MeetingTarget): string | undefined {
  const played = target.kind === 'executive' ? state.executivePlays[target.id] ?? [] : [];
  return getMeetingHand(sc, state, target).find(
    (x) => !x.locked && !played.includes(x.cardId) && resolveMeetingHookForCard(sc, state, target, x.cardId).fit
  )?.cardId;
}
function offCard(sc: CaseScenario, state: NemawashiSessionState, target: MeetingTarget): string {
  const c = getMeetingHand(sc, state, target).find(
    (x) => !x.locked && !resolveMeetingHookForCard(sc, state, target, x.cardId).fit
  );
  if (!c) throw new Error(`外れ札がありません: ${target.id}`);
  return c.cardId;
}
function allyAll(sc: CaseScenario, state: NemawashiSessionState): NemawashiSessionState {
  let s = state;
  for (const st of sc.nemawashi!.stakeholders) {
    for (let i = 0; i < 4 && !s.softenedIds.includes(st.id); i++) {
      s = playMeetingCardAuto(s, sh(st.id), fitCard(sc, s, sh(st.id))!, sc).state;
    }
    const best = st.meeting.choices.find((c) => c.quality === 'best')!;
    s = resolveStakeholderChoice(s, st.id, best.id, sc).state;
  }
  return s;
}
const veteranFits = () =>
  scenario.nemawashi!.stakeholders.find((x) => x.id === VETERAN)!.meeting.hooks.flatMap((h) => h.fitCardIds);

describe('根拠はまだない（正直に伝える）: 仲間集め', () => {
  it('答えられる事実が手札にないと meetingAnswerAvailable=false（外しの免除と同じ基準）', () => {
    const full = createInitialNemawashiState(scenario, panels(scenario));
    expect(meetingAnswerAvailable(full, scenario, sh(VETERAN))).toBe(true);
    const thin = createInitialNemawashiState(scenario, panels(scenario, veteranFits()));
    expect(meetingAnswerAvailable(thin, scenario, sh(VETERAN))).toBe(false);
    const r = playMeetingCardAuto(thin, sh(VETERAN), offCard(scenario, thin, sh(VETERAN)), scenario);
    expect(r.unanswerable).toBe(true);
  });

  it('保留・相談済みにして前へ進める。減点・外しの記録・余裕の消費・予備の1手の消費はしない', () => {
    const s0 = createInitialNemawashiState(scenario, panels(scenario, veteranFits()));
    const r = speakWithoutEvidence(s0, sh(VETERAN), scenario);
    expect(r.ok).toBe(true);
    expect(r.status).toBe('hold');
    expect(r.state.stakeholderStates[VETERAN]).toBe('hold');
    expect(r.state.visitedStakeholderIds).toContain(VETERAN);
    expect(r.state.spareActionsLeft).toBe(s0.spareActionsLeft);
    expect(countStakeholderMisses(r.state)).toBe(0);
    expect(getTensionSpent(r.state, VETERAN)).toBe(0);
    expect(r.state.closedTopics?.[VETERAN]).toBeUndefined();
    expect(r.playerLine).toBe(noEvidencePlayerLine('stakeholder'));
    expect(r.reaction).toContain('正直');
    expect(r.coaching).toContain('減点なし');
    // 振り返りは「正直に伝えて保留」の会話を引用し、undefined を出さない
    const summary = buildNemawashiFinalSummary(concludeMeeting(r.state, scenario), scenario, null);
    expect(summary.responseAccuracy.missCount).toBe(0);
    expect(JSON.stringify(summary.reflection)).not.toContain('undefined');
  });

  it('答えられる事実があっても選べる（判定・スコアは未訪問の保留と同じ。最適経路は使わない）', () => {
    const s0 = createInitialNemawashiState(scenario, panels(scenario));
    const r = speakWithoutEvidence(s0, sh(VETERAN), scenario);
    expect(r.ok).toBe(true);
    const a = buildNemawashiFinalSummary(concludeMeeting(s0, scenario), scenario, null);
    const b = buildNemawashiFinalSummary(concludeMeeting(r.state, scenario), scenario, null);
    expect(b.score).toBe(a.score);
    expect(b.rank).toBe(a.rank);
  });

  it('既に条件付き合意がある相手は、条件付きのまま引き下がる', () => {
    const s0 = createInitialNemawashiState(scenario, panels(scenario));
    const st: NemawashiSessionState = {
      ...s0,
      stakeholderStates: { ...s0.stakeholderStates, [VETERAN]: 'conditional' },
      visitedStakeholderIds: [...s0.visitedStakeholderIds, VETERAN],
    };
    const r = speakWithoutEvidence(st, sh(VETERAN), scenario);
    expect(r.ok).toBe(true);
    expect(r.status).toBe('conditional');
    expect(r.state.spareActionsLeft).toBe(st.spareActionsLeft);
  });

  it('軟化済み・味方・打ち切り済みの相手には使えない（エンジンで拒否）', () => {
    const s0 = createInitialNemawashiState(scenario, panels(scenario));
    const softened: NemawashiSessionState = { ...s0, softenedIds: [VETERAN] };
    expect(speakWithoutEvidence(softened, sh(VETERAN), scenario).ok).toBe(false);
    const allied: NemawashiSessionState = {
      ...s0,
      stakeholderStates: { ...s0.stakeholderStates, [VETERAN]: 'allied' },
    };
    expect(speakWithoutEvidence(allied, sh(VETERAN), scenario).ok).toBe(false);
    const closed: NemawashiSessionState = {
      ...s0,
      closedTopics: { [VETERAN]: { kind: 'stakeholder', reason: 'tension_exhausted', keptStatus: 'hold' } },
    };
    const r = speakWithoutEvidence(closed, sh(VETERAN), scenario);
    expect(r.ok).toBe(false);
    expect(r.state).toBe(closed);
  });

  it('口調ごとに返答を変える（丁寧／柔らかい／ぶっきらぼう）', () => {
    const lines = (['polite', 'soft', 'plain'] as const).map((v) => stakeholderNoEvidenceLine(v, false));
    expect(new Set(lines).size).toBe(3);
    expect(lines[0]).toMatch(/ます|です/);
  });
});

describe('根拠はまだない（正直に伝える）: 決裁', () => {
  it('openExecutiveWithoutEvidence と同じ状態で3択へ進む（余裕は消費しない）', () => {
    const s0 = allyAll(scenario, createInitialNemawashiState(scenario, panels(scenario)));
    const q = scenario.nemawashi!.executiveQuestions[0]!;
    const r = speakWithoutEvidence(s0, ex(q.id), scenario);
    expect(r.ok).toBe(true);
    expect(r.state).toEqual(openExecutiveWithoutEvidence(s0, q.id, scenario));
    expect(r.reaction).toBe(EXECUTIVE_NO_EVIDENCE_LINE);
    expect(getTensionSpent(r.state, q.id)).toBe(0);
    // そのまま3択で決着できる
    const out = resolveExecutiveChoice(r.state, q.id, q.policies[0]!.id, scenario);
    expect(out.state.executiveResults.some((x) => x.questionId === q.id)).toBe(true);
    // 決着後・軟化後は拒否
    expect(speakWithoutEvidence(r.state, ex(q.id), scenario).ok).toBe(false);
    expect(speakWithoutEvidence(out.state, ex(q.id), scenario).ok).toBe(false);
  });

  it('選べる手札に答えがない懸念では meetingAnswerAvailable=false', () => {
    const s0 = allyAll(scenario, createInitialNemawashiState(scenario, panels(scenario)));
    const q = scenario.nemawashi!.executiveQuestions[0]!;
    expect(meetingAnswerAvailable(s0, scenario, ex(q.id))).toBe(true);
    const fits = q.meeting.hooks.flatMap((h) => h.fitCardIds);
    const thin: NemawashiSessionState = {
      ...s0,
      panelStates: { ...s0.panelStates, ...Object.fromEntries(fits.map((id) => [id, 'locked' as const])) },
    };
    expect(meetingAnswerAvailable(thin, scenario, ex(q.id))).toBe(false);
  });
});

describe('根拠はまだない（正直に伝える）: CASE-01 チュートリアル', () => {
  it('余裕の表示がない案件でも同じく使え、余裕は記録しない', () => {
    const id = tutorial.nemawashi!.stakeholders[0]!.id;
    const s0 = createInitialNemawashiState(tutorial, panels(tutorial));
    const r = speakWithoutEvidence(s0, sh(id), tutorial);
    expect(r.ok).toBe(true);
    expect(r.state.tensionSpent?.[id]).toBeUndefined();
    expect(r.coaching).not.toContain('余裕');
  });
});
