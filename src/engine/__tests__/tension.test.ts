/**
 * 「話し合いの余裕」と話題の打ち切り（ADR-0019）の境界テスト。
 * 消費1: 答えられるカードがあるのに外した切り返し／仲間集めの3択の bad。
 * 消費0: hit・partial・補強・ok・条件付き・rejected・答えようがない外し。3回目で打ち切り。CASE-01（チュートリアル）は対象外。
 */
import { describe, expect, it } from 'vitest';
import { CASE_00_TUTORIAL_SCENARIO as tutorial } from '@/data/cases/case00_tutorial';
import { CASE_01_SCENARIO as scenario } from '@/data/cases/case01';
import {
  buildNemawashiFinalSummary,
  buildTalkReflection,
  concludeMeeting,
  createInitialNemawashiState,
  getMeetingHand,
  getTensionSpent,
  isTopicClosed,
  playMeetingCardAuto,
  recoverPanelInNemawashi,
  resolveExecutiveChoice,
  resolveMeetingHookForCard,
  resolveStakeholderChoice,
  TALK_CLOSED_POLICY_ID,
  TENSION_CLOSED_COACHING,
  TENSION_WARNING,
  visitStakeholder,
} from '@/engine';
import type { CaseScenario, MeetingTarget, NemawashiSessionState, PanelRevealState } from '@/types';

const VETERAN = 'c1_nm_veteran';
const IT = 'c1_nm_it';
const SALES = 'c1_nm_sales';

function allUnlocked(sc: CaseScenario, locked: string[] = []): Record<string, PanelRevealState> {
  return Object.fromEntries(sc.panels.map((p) => [p.id, locked.includes(p.id) ? 'locked' : 'unlocked']));
}

const sh = (id: string): MeetingTarget => ({ kind: 'stakeholder', id });
const ex = (id: string): MeetingTarget => ({ kind: 'executive', id });

/** 手札から刺さらない（fit でない）カードを1枚 */
function offCard(sc: CaseScenario, state: NemawashiSessionState, target: MeetingTarget): string {
  const c = getMeetingHand(sc, state, target).find(
    (x) => !x.locked && !resolveMeetingHookForCard(sc, state, target, x.cardId).fit
  );
  if (!c) throw new Error(`外れ札がありません: ${target.id}`);
  return c.cardId;
}

/** 手札から刺さるカードを1枚（決裁は出し済みを除く） */
function fitCard(sc: CaseScenario, state: NemawashiSessionState, target: MeetingTarget): string {
  const played = target.kind === 'executive' ? state.executivePlays[target.id] ?? [] : [];
  const c = getMeetingHand(sc, state, target).find(
    (x) => !x.locked && !played.includes(x.cardId) && resolveMeetingHookForCard(sc, state, target, x.cardId).fit
  );
  if (!c) throw new Error(`刺さる札がありません: ${target.id}`);
  return c.cardId;
}

function miss(sc: CaseScenario, state: NemawashiSessionState, target: MeetingTarget) {
  const r = playMeetingCardAuto(state, target, offCard(sc, state, target), sc);
  expect(r.outcome).toBe('miss');
  return r;
}

/** 刺さる札を出し切って軟化させる（語句2つの相手は両方） */
function soften(sc: CaseScenario, state: NemawashiSessionState, id: string): NemawashiSessionState {
  let s = state;
  for (let i = 0; i < 4 && !s.softenedIds.includes(id); i++) {
    const r = playMeetingCardAuto(s, sh(id), fitCard(sc, s, sh(id)), sc);
    expect(r.outcome).toBe('hit');
    expect(r.tension?.consumed ?? false).toBe(false);
    s = r.state;
  }
  expect(s.softenedIds).toContain(id);
  return s;
}

function choose(sc: CaseScenario, state: NemawashiSessionState, id: string, quality: 'best' | 'ok' | 'bad') {
  const choice = sc.nemawashi!.stakeholders.find((x) => x.id === id)!.meeting.choices.find((c) => c.quality === quality)!;
  return resolveStakeholderChoice(state, id, choice.id, sc);
}

function allyAll(sc: CaseScenario, state: NemawashiSessionState): NemawashiSessionState {
  let s = state;
  for (const st of sc.nemawashi!.stakeholders) {
    if (s.stakeholderStates[st.id] === 'allied') continue;
    s = choose(sc, soften(sc, s, st.id), st.id, 'best').state;
  }
  return s;
}

describe('話し合いの余裕（ADR-0019）: 仲間集め', () => {
  it('0/1/2/3回の外し: 1回目は核心の解説を後回し、2回目は予告、3回目で打ち切り（保留・再訪不可）', () => {
    const s0 = createInitialNemawashiState(scenario, allUnlocked(scenario));
    expect(getTensionSpent(s0, VETERAN)).toBe(0);
    const hook = scenario.nemawashi!.stakeholders.find((x) => x.id === VETERAN)!.meeting.hooks[0]!;

    const m1 = miss(scenario, s0, sh(VETERAN));
    expect(m1.tension).toEqual({ spent: 1, limit: 3, consumed: true, closed: false });
    expect(m1.coaching).not.toContain(hook.missCoaching);
    expect(m1.talkReflection).toBeUndefined();

    const m2 = miss(scenario, m1.state, sh(VETERAN));
    expect(m2.tension).toMatchObject({ spent: 2, closed: false });
    expect(m2.coaching).toContain(TENSION_WARNING);
    expect(isTopicClosed(m2.state, VETERAN)).toBe(false);

    const m3 = miss(scenario, m2.state, sh(VETERAN));
    expect(m3.tension).toMatchObject({ spent: 3, closed: true });
    expect(m3.reaction).toContain('今日は');
    expect(m3.coaching).toBe(TENSION_CLOSED_COACHING);
    const s3 = m3.state;
    expect(isTopicClosed(s3, VETERAN)).toBe(true);
    expect(s3.stakeholderStates[VETERAN]).toBe('hold');
    expect(s3.visitedStakeholderIds).toContain(VETERAN);
    expect(s3.softenedIds).not.toContain(VETERAN);
    expect(s3.spareActionsLeft).toBe(1); // 予備の1手は使わない
    // 振り返り（関心／出した根拠／噛み合わなかった点）は打ち切りで一度だけ
    expect(m3.talkReflection).toMatchObject({ closed: true });
    expect(m3.talkReflection!.mismatch).toContain(hook.missCoaching);
    expect(m3.talkReflection!.evidence.length).toBeGreaterThan(0);
    // ADR-0017 の減点は維持（ゲージ独自の追加減点はない）
    expect(s3.stakeholderMisses).toHaveLength(3);

    // 打ち切り後はエンジンでも拒否
    const card = getMeetingHand(scenario, s3, sh(VETERAN)).find((c) => !c.locked)!.cardId;
    expect(playMeetingCardAuto(s3, sh(VETERAN), card, scenario).outcome).toBe('rejected');
    expect(choose(scenario, s3, VETERAN, 'best').ok).toBe(false);
    expect(visitStakeholder(s3, VETERAN, 'c1_nm_veteran_respect', [], scenario).ok).toBe(false);
    expect(recoverPanelInNemawashi(s3, VETERAN, scenario).ok).toBe(false);
  });

  it('miss→partial→miss は2回分（途中の正答で戻らない・partial は消費しない）', () => {
    let s = createInitialNemawashiState(scenario, allUnlocked(scenario));
    s = miss(scenario, s, sh(SALES)).state;
    const partial = playMeetingCardAuto(s, sh(SALES), fitCard(scenario, s, sh(SALES)), scenario);
    expect(partial.outcome).toBe('hit');
    expect(partial.partial).toBe(true);
    expect(partial.tension).toMatchObject({ spent: 1, consumed: false });
    const m2 = miss(scenario, partial.state, sh(SALES));
    expect(m2.tension).toMatchObject({ spent: 2, closed: false });
    expect(m2.state.pendingHookHits?.[SALES]?.length).toBe(1);
  });

  it('相手の切り替え・再訪ではリセットしない。消費は相手ごとに独立', () => {
    let s = createInitialNemawashiState(scenario, allUnlocked(scenario));
    s = miss(scenario, s, sh(VETERAN)).state;
    s = miss(scenario, s, sh(VETERAN)).state;
    // 情シスで外しても、ベテランの消費には影響しない
    s = miss(scenario, s, sh(IT)).state;
    expect(getTensionSpent(s, IT)).toBe(1);
    expect(getTensionSpent(s, VETERAN)).toBe(2);
    // ベテランを条件付き（ok）で決着 → 予備の1手で再挑戦中に外すと、3回目で打ち切り（条件付き合意は維持）
    s = soften(scenario, s, VETERAN);
    const ok = choose(scenario, s, VETERAN, 'ok');
    expect(ok.status).toBe('conditional');
    expect(ok.tension).toMatchObject({ spent: 2, consumed: false });
    const m3 = miss(scenario, ok.state, sh(VETERAN));
    expect(m3.tension?.closed).toBe(true);
    expect(m3.reaction).toContain('そのまま');
    expect(m3.state.stakeholderStates[VETERAN]).toBe('conditional');
    expect(m3.state.closedTopics?.[VETERAN]?.keptStatus).toBe('conditional');
    expect(m3.state.agreements.find((a) => a.sourceId === VETERAN)?.seal).toBe('conditional');
    expect(m3.state.endorsements.find((e) => e.stakeholderId === VETERAN)?.conditional).toBe(true);
  });

  it('3択の bad は1回分。カードの外しと合算し、3回目の bad で打ち切る（予備の1手は通常どおり消費）', () => {
    let s = createInitialNemawashiState(scenario, allUnlocked(scenario));
    s = miss(scenario, s, sh(SALES)).state;
    const bad1 = choose(scenario, soften(scenario, s, SALES), SALES, 'bad');
    expect(bad1.status).toBe('hold');
    expect(bad1.tension).toMatchObject({ spent: 2, consumed: true, closed: false });
    expect(bad1.talkReflection).toBeUndefined(); // まだ再挑戦できる
    const bad2 = choose(scenario, soften(scenario, bad1.state, SALES), SALES, 'bad');
    expect(bad2.tension).toMatchObject({ spent: 3, closed: true });
    expect(bad2.coaching).toContain(TENSION_CLOSED_COACHING);
    expect(bad2.state.spareActionsLeft).toBe(0);
    expect(isTopicClosed(bad2.state, SALES)).toBe(true);
    expect(bad2.state.stakeholderStates[SALES]).toBe('hold');
    expect(bad2.talkReflection?.closed).toBe(true);
  });

  it('消費しない: hit・ok（条件付き）・best・答えようがない外し', () => {
    const s0 = createInitialNemawashiState(scenario, allUnlocked(scenario));
    const best = choose(scenario, soften(scenario, s0, VETERAN), VETERAN, 'best');
    expect(best.tension).toMatchObject({ spent: 0, consumed: false });
    expect(best.talkReflection).toBeUndefined(); // 外しのない話題は振り返らない

    // ベテランの懸念に答える事実を全部伏せる → 外しても減点・消費なし
    const fits = scenario.nemawashi!.stakeholders.find((x) => x.id === VETERAN)!.meeting.hooks.flatMap((h) => h.fitCardIds);
    let s = createInitialNemawashiState(scenario, allUnlocked(scenario, fits));
    for (let i = 0; i < 4; i++) {
      const r = playMeetingCardAuto(s, sh(VETERAN), offCard(scenario, s, sh(VETERAN)), scenario);
      expect(r.unanswerable).toBe(true);
      expect(r.tension).toMatchObject({ spent: 0, consumed: false });
      s = r.state;
    }
    expect(isTopicClosed(s, VETERAN)).toBe(false);
  });

  it('外しのあと味方にできたら、決着時に一度だけ振り返る', () => {
    let s = createInitialNemawashiState(scenario, allUnlocked(scenario));
    s = miss(scenario, s, sh(VETERAN)).state;
    const best = choose(scenario, soften(scenario, s, VETERAN), VETERAN, 'best');
    expect(best.status).toBe('allied');
    expect(best.talkReflection).toMatchObject({ closed: false });
    expect(best.talkReflection!.evidence.length).toBe(1);
  });

  it('打ち切りは最終評価の振り返りにも理由として出る', () => {
    let s = createInitialNemawashiState(scenario, allUnlocked(scenario));
    for (let i = 0; i < 3; i++) s = miss(scenario, s, sh(SALES)).state;
    const summary = buildNemawashiFinalSummary(concludeMeeting(s, scenario), scenario, null);
    expect(summary.responseAccuracy.missCount).toBe(3);
    expect(JSON.stringify(summary.reflection)).not.toContain('undefined');
  });
});

describe('話し合いの余裕（ADR-0019）: 決裁', () => {
  it('3回の外しでその懸念を fail・0点で打ち切り、残りの懸念→最終決裁へ進める', () => {
    let s = allyAll(scenario, createInitialNemawashiState(scenario, allUnlocked(scenario)));
    const [q1, q2, q3] = scenario.nemawashi!.executiveQuestions.map((q) => q.id) as [string, string, string];
    const m1 = miss(scenario, s, ex(q1));
    expect(m1.tension).toMatchObject({ spent: 1, consumed: true });
    const m2 = miss(scenario, m1.state, ex(q1));
    expect(m2.coaching).toContain(TENSION_WARNING);
    const m3 = miss(scenario, m2.state, ex(q1));
    expect(m3.tension?.closed).toBe(true);
    expect(m3.talkReflection?.closed).toBe(true);
    s = m3.state;
    const closed = s.executiveResults.find((r) => r.questionId === q1)!;
    expect(closed).toMatchObject({ policyId: TALK_CLOSED_POLICY_ID, grade: 'fail', score: 0, isDangerous: false });
    expect(isTopicClosed(s, q1)).toBe(true);
    expect(playMeetingCardAuto(s, ex(q1), fitCard(scenario, createInitialNemawashiState(scenario, allUnlocked(scenario)), ex(q1)), scenario).outcome).toBe('rejected');
    expect(() => resolveExecutiveChoice(s, q1, scenario.nemawashi!.executiveQuestions[0]!.policies[0]!.id, scenario)).toThrow();

    for (const q of [q2, q3]) {
      const play = playMeetingCardAuto(s, ex(q), fitCard(scenario, s, ex(q)), scenario);
      expect(play.tension?.consumed).toBe(false);
      const best = scenario.nemawashi!.executiveQuestions.find((x) => x.id === q)!.policies.find((p) => !p.isDangerous && p.scopeKind === 'full_launch')!;
      s = resolveExecutiveChoice(play.state, q, best.id, scenario).state;
    }
    const summary = buildNemawashiFinalSummary(concludeMeeting(s, scenario), scenario, null);
    expect(summary.decision).not.toBe('approved');
    expect(summary.rank).not.toBe('S');
    expect(summary.reflection.headline).toContain('打ち切');
    // 決裁の外しは ADR-0017 の減点対象外のまま
    expect(summary.responseAccuracy.missCount).toBe(0);
  });

  it('補強（2枚目が刺さる）は消費しない。実際に選べる手札に答えがない外しは免除', () => {
    const s0 = allyAll(scenario, createInitialNemawashiState(scenario, allUnlocked(scenario)));
    const q1 = scenario.nemawashi!.executiveQuestions[0]!;
    const p1 = playMeetingCardAuto(s0, ex(q1.id), fitCard(scenario, s0, ex(q1.id)), scenario);
    expect(p1.tension).toMatchObject({ spent: 0, consumed: false });

    // 味方を集めたあとで、この懸念に答える事実だけを手札から外す
    const fits = q1.meeting.hooks.flatMap((h) => h.fitCardIds);
    let s: NemawashiSessionState = {
      ...s0,
      panelStates: { ...s0.panelStates, ...Object.fromEntries(fits.map((id) => [id, 'locked' as const])) },
    };
    for (let i = 0; i < 3; i++) {
      const r = miss(scenario, s, ex(q1.id));
      expect(r.unanswerable).toBe(true);
      expect(r.tension?.consumed).toBe(false);
      s = r.state;
    }
    expect(isTopicClosed(s, q1.id)).toBe(false);
  });
});

describe('話し合いの余裕（ADR-0019）: CASE-01 チュートリアルは打ち切らない', () => {
  it('何度外しても閉じず、最初の外しから具体的に説明する', () => {
    const id = tutorial.nemawashi!.stakeholders[0]!.id;
    let s = createInitialNemawashiState(tutorial, allUnlocked(tutorial));
    for (let i = 0; i < 4; i++) {
      const r = miss(tutorial, s, sh(id));
      expect(r.tension).toBeUndefined();
      if (i === 0) {
        const hook = tutorial.nemawashi!.stakeholders[0]!.meeting.hooks.find((h) => r.coaching.includes(h.missCoaching));
        expect(hook).toBeDefined();
      }
      s = r.state;
    }
    expect(isTopicClosed(s, id)).toBe(false);
    expect(getTensionSpent(s, id)).toBe(0);
    expect(buildTalkReflection(s, tutorial, sh(id))).toBeUndefined();
    const q = tutorial.nemawashi!.executiveQuestions[0]!.id;
    let e = allyAll(tutorial, createInitialNemawashiState(tutorial, allUnlocked(tutorial)));
    for (let i = 0; i < 3; i++) e = miss(tutorial, e, ex(q)).state;
    expect(e.executiveResults.some((r) => r.questionId === q)).toBe(false);
  });
});
