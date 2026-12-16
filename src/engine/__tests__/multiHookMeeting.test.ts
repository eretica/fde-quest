import { describe, expect, it } from 'vitest';
import { CASE_00_TUTORIAL_SCENARIO as sc0 } from '@/data/cases/case00_tutorial';
import { CASE_01_SCENARIO as sc1 } from '@/data/cases/case01';
import {
  createInitialNemawashiState,
  getMeetingHand,
  getPendingHookHits,
  getRecommendedMeetingCards,
  playCardOnStakeholder,
  playMeetingCardAuto,
  recoverPanelInNemawashi,
  requiresAllHooks,
  resolveStakeholderChoice,
} from '@/engine';
import type { CaseScenario, PanelRevealState } from '@/types';

/** ADR-0015: 下線（語句）が2つある相手は、両方に当ててはじめて軟化する。1つの相手は従来どおり1枚で軟化 */
function panels(sc: CaseScenario, locked: string[] = []): Record<string, PanelRevealState> {
  return Object.fromEntries(sc.panels.map((p) => [p.id, locked.includes(p.id) ? 'locked' : 'unlocked']));
}

const IT = 'c0_nm_it';
const HR = 'c0_nm_hr';
const PDF = 'c0_mh_hr_pdf';
const SPLIT = 'c0_mh_hr_split';
const hrMeeting = sc0.nemawashi!.stakeholders.find((s) => s.id === HR)!.meeting;
const hookOf = (id: string) => hrMeeting.hooks.find((h) => h.id === id)!;

describe('下線2つの相手のデータ規約', () => {
  for (const sc of [sc0, sc1]) {
    it(`${sc.id}: 下線は最大2つ、2つの相手は一部だけで、各下線に followUp と followUpCoaching がある`, () => {
      const stakeholders = sc.nemawashi!.stakeholders;
      const multi = stakeholders.filter((s) => requiresAllHooks(s.meeting));
      expect(multi.length).toBeGreaterThan(0);
      expect(multi.length).toBeLessThan(stakeholders.length);
      if (sc.id === sc0.id) expect(multi.length).toBeLessThanOrEqual(2);
      for (const s of stakeholders) {
        expect(s.meeting.hooks.length).toBeGreaterThanOrEqual(1);
        expect(s.meeting.hooks.length).toBeLessThanOrEqual(2);
      }
      for (const s of multi) {
        for (const h of s.meeting.hooks) {
          expect(h.followUp, `${s.id}/${h.id}`).toBeTruthy();
          expect(h.followUpCoaching, `${s.id}/${h.id}`).toBeTruthy();
          expect(h.followUp).not.toMatch(/先ほど|さっき/);
          expect(h.followUp).not.toMatch(/[「」『』]/);
        }
      }
    });
  }
});

describe('仲間集め: 下線1つの相手（case00 情シス）', () => {
  it('刺さる1枚で従来どおり軟化し、partial にはならない', () => {
    const state = createInitialNemawashiState(sc0, panels(sc0));
    const play = playMeetingCardAuto(state, { kind: 'stakeholder', id: IT }, 'c0_p_root', sc0);
    expect(play.outcome).toBe('hit');
    expect(play.partial).toBeFalsy();
    expect(play.state.softenedIds).toContain(IT);
    expect(getPendingHookHits(play.state, IT)).toEqual([]);
  });
});

describe('仲間集め: 下線2つの相手（case00 人事総務）', () => {
  const target = { kind: 'stakeholder' as const, id: HR };

  it('1つ目が刺さると軟化せず、相手が残りの懸念を切り出す。両方で軟化して3択へ', () => {
    const state = createInitialNemawashiState(sc0, panels(sc0));
    const first = playMeetingCardAuto(state, target, 'c0_p_data_mine', sc0);
    expect(first.outcome).toBe('hit');
    expect(first.partial).toBe(true);
    expect(first.remainingHookIds).toEqual([SPLIT]);
    // 返答は共通生成: 出した根拠（中身の言い換え）と当たった論点（中立な呼び名）を認め、followUp の「残る懸念」部分を続ける
    expect(first.feedbackKind).toBe('acknowledge_with_concern');
    // FDEの発言を復唱せず、論点で受け止める
    expect(first.reaction).not.toContain(sc0.nemawashi!.cardFaces.c0_p_data_mine!.gist!);
    expect(first.reaction).toContain(hookOf(PDF).topic!);
    expect(first.reaction).toContain(hookOf(PDF).followUp!.slice(hookOf(PDF).followUp!.indexOf('ただ、')));
    expect(first.coaching).toBe(hookOf(PDF).followUpCoaching);
    expect(first.state.softenedIds).not.toContain(HR);
    expect(first.state.hitHookIds[HR]).toEqual([PDF]);
    // 途中経過では訪問扱いにならず、予備の1手も減らない
    expect(first.state.visitedStakeholderIds).not.toContain(HR);
    expect(first.state.spareActionsLeft).toBe(state.spareActionsLeft);
    // 3択はまだ選べない
    expect(resolveStakeholderChoice(first.state, HR, 'c0_mc_hr_best', sc0).ok).toBe(false);

    const second = playMeetingCardAuto(first.state, target, 'c0_p_budget', sc0);
    expect(second.outcome).toBe('hit');
    expect(second.partial).toBeFalsy();
    expect(second.remainingHookIds).toEqual([]);
    expect(second.feedbackKind).toBe('all_concerns_answered');
    expect(second.reaction).toContain(hrMeeting.hitReaction);
    expect(second.reaction).not.toBe(first.reaction);
    expect(second.state.softenedIds).toContain(HR);
    expect(getPendingHookHits(second.state, HR)).toEqual([]);
    expect(resolveStakeholderChoice(second.state, HR, 'c0_mc_hr_best', sc0).status).toBe('allied');
  });

  it('順番は自由: 2つ目の下線から当てても同じく軟化する', () => {
    const state = createInitialNemawashiState(sc0, panels(sc0));
    const first = playMeetingCardAuto(state, target, 'c0_p_budget', sc0);
    expect(first.partial).toBe(true);
    expect(first.reaction).toContain(hookOf(SPLIT).followUp!.slice(hookOf(SPLIT).followUp!.indexOf('ただ、')));
    expect(first.remainingHookIds).toEqual([PDF]);
    const second = playMeetingCardAuto(first.state, target, 'c0_p_data_mine', sc0);
    expect(second.state.softenedIds).toContain(HR);
    expect(second.state.hitHookIds[HR]).toEqual([SPLIT, PDF]);
  });

  it('2枚目を外すと miss（残りの懸念の返し）で、途中経過は保たれる。同じ下線への出し直しも miss', () => {
    const state = createInitialNemawashiState(sc0, panels(sc0));
    const first = playMeetingCardAuto(state, target, 'c0_p_data_mine', sc0);
    const miss = playMeetingCardAuto(first.state, target, 'c0_p_root', sc0);
    expect(miss.outcome).toBe('miss');
    expect(miss.reaction).toContain(hookOf(SPLIT).missReaction);
    expect(miss.feedbackKind).toBe('mismatch');
    // ADR-0017: 途中経過はそのまま、ミス履歴だけが1件増える
    expect(miss.state).toEqual({
      ...first.state,
      stakeholderMisses: [{ stakeholderId: HR, hookId: SPLIT, cardId: 'c0_p_root' }],
    });
    expect(getPendingHookHits(miss.state, HR)).toEqual([PDF]);
    const again = playCardOnStakeholder(first.state, HR, PDF, 'c0_p_data_mine', sc0);
    expect(again.outcome).toBe('miss');
    expect(again.reaction).toContain(hookOf(SPLIT).missReaction);
    expect(again.feedbackKind).toBe('repeat');
    expect(again.state.softenedIds).not.toContain(HR);
  });

  it('手札は残りの懸念の候補だけに入れ替わり、刺さり済みの下線にしか刺さらないカードは消える', () => {
    const state = createInitialNemawashiState(sc0, panels(sc0));
    const before = getMeetingHand(sc0, state, target).map((c) => c.cardId);
    expect(before).toContain('c0_p_data_mine');
    const first = playMeetingCardAuto(state, target, 'c0_p_data_mine', sc0);
    const after = getMeetingHand(sc0, first.state, target).map((c) => c.cardId);
    expect(after).not.toEqual(before);
    expect(after).not.toContain('c0_p_data_mine');
    expect(after).toContain('c0_p_budget');
    const splitPool = new Set(getRecommendedMeetingCards(sc0, first.state, target, SPLIT).map((c) => c.cardId));
    for (const id of after) expect(splitPool.has(id)).toBe(true);
  });

  it('再挑戦（予備の1手）では両方を当て直す。途中経過では予備手を消費せず、決着で1つ消費する', () => {
    let state = createInitialNemawashiState(sc0, panels(sc0));
    state = playMeetingCardAuto(state, target, 'c0_p_data_mine', sc0).state;
    state = playMeetingCardAuto(state, target, 'c0_p_budget', sc0).state;
    const bad = resolveStakeholderChoice(state, HR, 'c0_mc_hr_bad', sc0);
    expect(bad.status).toBe('hold');
    expect(bad.state.spareActionsLeft).toBe(1);

    const retry1 = playMeetingCardAuto(bad.state, target, 'c0_p_budget', sc0);
    expect(retry1.partial).toBe(true);
    expect(retry1.state.spareActionsLeft).toBe(1);
    const retry2 = playMeetingCardAuto(retry1.state, target, 'c0_p_data_mine', sc0);
    expect(retry2.state.softenedIds).toContain(HR);
    const best = resolveStakeholderChoice(retry2.state, HR, 'c0_mc_hr_best', sc0);
    expect(best.status).toBe('allied');
    expect(best.state.spareActionsLeft).toBe(0);
    // 予備手を使い切った相手には、途中経過からでも出せない
    const noMore = playMeetingCardAuto(bad.state, target, 'c0_p_budget', sc0);
    const exhausted = { ...noMore.state, spareActionsLeft: 0 };
    expect(playMeetingCardAuto(exhausted, target, 'c0_p_data_mine', sc0).outcome).toBe('rejected');
  });

  it('片方の事実が未解放なら、もう片方に当てても軟化まで届かない（手札には🔒で示す）', () => {
    const state = createInitialNemawashiState(sc0, panels(sc0, ['c0_p_budget']));
    const first = playMeetingCardAuto(state, target, 'c0_p_data_mine', sc0);
    expect(first.partial).toBe(true);
    const hand = getMeetingHand(sc0, first.state, target);
    expect(hand.find((c) => c.cardId === 'c0_p_budget')?.locked).toBe(true);
  });

  it('予算の事実を聞き逃しても、人事総務への追加確認（予備の1手）で回収して軟化まで届く', () => {
    const state = createInitialNemawashiState(sc0, panels(sc0, ['c0_p_budget']));
    const first = playMeetingCardAuto(state, target, 'c0_p_data_mine', sc0);
    const hand = getMeetingHand(sc0, first.state, target);
    expect(hand.find((c) => c.cardId === 'c0_p_budget')?.recoveryStakeholderId).toBe(HR);
    const rec = recoverPanelInNemawashi(first.state, HR, sc0);
    expect(rec.ok).toBe(true);
    expect(rec.state.panelStates['c0_p_budget']).toBe('unlocked');
    // 初回の相談の途中経過は、予備の1手を使っても残る
    expect(getPendingHookHits(rec.state, HR)).toEqual([PDF]);
    const second = playMeetingCardAuto(rec.state, target, 'c0_p_budget', sc0);
    expect(second.state.softenedIds).toContain(HR);
    const done = resolveStakeholderChoice(second.state, HR, 'c0_mc_hr_best', sc0);
    expect(done.ok).toBe(true);
    expect(done.status).toBe('allied');
  });
});

describe('予備の1手が尽きたら、途中の再挑戦は打ち切る（選べない3択を残さない）', () => {
  const hrT = { kind: 'stakeholder' as const, id: HR };
  const itT = { kind: 'stakeholder' as const, id: IT };
  /** 情シス・人事総務を両方「条件付き」にした状態（予備の1手は1） */
  const bothConditional = () => {
    let s = createInitialNemawashiState(sc0, panels(sc0));
    s = playMeetingCardAuto(s, itT, 'c0_p_root', sc0).state;
    s = resolveStakeholderChoice(s, IT, 'c0_mc_it_ok', sc0).state;
    s = playMeetingCardAuto(s, hrT, 'c0_p_data_mine', sc0).state;
    s = playMeetingCardAuto(s, hrT, 'c0_p_budget', sc0).state;
    s = resolveStakeholderChoice(s, HR, 'c0_mc_hr_ok', sc0).state;
    expect(s.stakeholderStates[IT]).toBe('conditional');
    expect(s.stakeholderStates[HR]).toBe('conditional');
    expect(s.spareActionsLeft).toBe(1);
    return s;
  };

  it('人事を軟化させたまま情シスの再挑戦で予備を使い切ると、人事の軟化は解除され3択は出ない', () => {
    let s = bothConditional();
    s = playMeetingCardAuto(s, hrT, 'c0_p_data_mine', sc0).state;
    s = playMeetingCardAuto(s, hrT, 'c0_p_budget', sc0).state;
    expect(s.softenedIds).toContain(HR);
    s = playMeetingCardAuto(s, itT, 'c0_p_root', sc0).state;
    const it2 = resolveStakeholderChoice(s, IT, 'c0_mc_it_best', sc0);
    expect(it2.ok).toBe(true);
    expect(it2.state.spareActionsLeft).toBe(0);
    expect(it2.state.softenedIds).not.toContain(HR);
    expect(it2.state.stakeholderStates[HR]).toBe('conditional');
    // 人事の3択・カードは理由付きで拒否される（UIは理由を表示する）
    const hrChoice = resolveStakeholderChoice(it2.state, HR, 'c0_mc_hr_best', sc0);
    expect(hrChoice.ok).toBe(false);
    expect(hrChoice.rejectedReason).toBeTruthy();
    expect(playMeetingCardAuto(it2.state, hrT, 'c0_p_data_mine', sc0).outcome).toBe('rejected');
  });

  it('途中まで刺さった再挑戦も、追加確認で予備を使い切ると途中経過が消える', () => {
    let s = bothConditional();
    s = playMeetingCardAuto(s, hrT, 'c0_p_data_mine', sc0).state;
    expect(getPendingHookHits(s, HR)).toEqual([PDF]);
    const locked = { ...s, panelStates: { ...s.panelStates, c0_p_metric: 'locked' as const } };
    const rec = recoverPanelInNemawashi(locked, IT, sc0);
    expect(rec.ok).toBe(true);
    expect(rec.state.spareActionsLeft).toBe(0);
    expect(getPendingHookHits(rec.state, HR)).toEqual([]);
  });

  it('予備が残っている間は、別の相手へ切り替えても軟化は保たれる', () => {
    let s = bothConditional();
    s = playMeetingCardAuto(s, hrT, 'c0_p_data_mine', sc0).state;
    s = playMeetingCardAuto(s, hrT, 'c0_p_budget', sc0).state;
    s = playMeetingCardAuto(s, itT, 'c0_p_root', sc0).state;
    expect(s.softenedIds).toEqual(expect.arrayContaining([HR, IT]));
    expect(s.spareActionsLeft).toBe(1);
  });
});

describe('仲間集め: 下線2つの相手（case01 営業部長）', () => {
  it('真因と成果の数字の両方で軟化する（順不同）', () => {
    const target = { kind: 'stakeholder' as const, id: 'c1_nm_sales' };
    for (const order of [
      ['c1_p_root', 'c1_p_metric'],
      ['c1_p_metric', 'c1_p_root'],
    ]) {
      const state = createInitialNemawashiState(sc1, panels(sc1));
      const a = playMeetingCardAuto(state, target, order[0]!, sc1);
      expect(a.partial).toBe(true);
      const b = playMeetingCardAuto(a.state, target, order[1]!, sc1);
      expect(b.state.softenedIds).toContain('c1_nm_sales');
    }
  });
});
