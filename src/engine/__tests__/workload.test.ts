import { describe, expect, it } from 'vitest';
import { CASE_01_SCENARIO as scenario } from '@/data/cases/case01';
import { CASE_00_TUTORIAL_SCENARIO } from '@/data/cases/case00_tutorial';
import {
  buildNemawashiFinalSummary,
  concludeMeeting,
  createInitialHearingState,
  createInitialNemawashiState,
  playCardOnExecutive,
  playCardOnStakeholder,
  resolveExecutiveChoice,
  resolveStakeholderChoice,
} from '@/engine';
import {
  acknowledgeWorkNotices,
  applyWorkloadAfterTurn,
  canChooseWorkOption,
  createInitialWorkloadState,
  describeWorkOptionBurden,
  finalizeWorkloadForNemawashi,
  getPendingWorkOffer,
  getUnseenWorkNotices,
  getWorkloadBoard,
  resolveWorkOffer,
} from '@/engine/workloadEngine';
import type {
  HearingInput,
  HearingSessionState,
  HearingTurnOutcome,
  NemawashiSessionState,
  PanelRevealState,
} from '@/types';

function hearing(): HearingSessionState {
  const base = createInitialHearingState(scenario, [], { seed: 1, interruptMode: 'none' });
  return { ...base, workload: createInitialWorkloadState() };
}

function outcome(partial: Partial<HearingTurnOutcome> = {}): HearingTurnOutcome {
  return {
    playerQuestion: 'q',
    clientReply: { speakerId: 'c1_it_staff', dialogue: 'd', expression: 'neutral' },
    panelUpdates: [],
    newStatementIds: [],
    apCost: 1,
    apRefund: 0,
    trustDelta: 0,
    inspiredCardIds: [],
    feedbackTag: 'critical',
    coachingFeedback: '',
    isTrustDepleted: false,
    shouldAdvanceToProposal: false,
    ...partial,
  };
}

const PDF_ON_T9: HearingInput = {
  mode: 'card',
  cardId: 'c01_pdf_scan',
  statementId: 'c1_s5',
  targetId: 'c1_t9',
};
const CONCRETE_ON_T5: HearingInput = {
  mode: 'card',
  cardId: 'card_concrete',
  statementId: 'c1_s3',
  targetId: 'c1_t5',
};

/** 1ターン経過させる（turn+1 してから workload を進める） */
function tick(state: HearingSessionState, input: HearingInput, out = outcome()): HearingSessionState {
  return applyWorkloadAfterTurn({ ...state, turn: state.turn + 1 }, scenario, input, out);
}

function allUnlocked(): Record<string, PanelRevealState> {
  return Object.fromEntries(scenario.panels.map((p) => [p.id, 'unlocked' as const]));
}

describe('質問で発生する相手の作業（ADR-0011 / case01）', () => {
  it('データ品質の質問がミス以外で通ると、田村さんの集計の申し出が保留になる。ミス・別ターゲットでは出ない', () => {
    const miss = tick(hearing(), PDF_ON_T9, outcome({ feedbackTag: 'miss' }));
    expect(miss.workload?.pendingOfferId).toBeNull();
    const other = tick(hearing(), { ...PDF_ON_T9, targetId: 'c1_t1', statementId: 'c1_s1' });
    expect(other.workload?.pendingOfferId).toBeNull();
    const hit = tick(hearing(), PDF_ON_T9);
    expect(getPendingWorkOffer(hit, scenario)?.id).toBe('c1_wo_count');
  });

  it('作業予定パネル: 全件集計を頼むと田村さんの準備が明日にずれ、待っている鈴木課長の予定が「待ち」になる', () => {
    let s = tick(hearing(), PDF_ON_T9);
    const before = getWorkloadBoard(s, scenario);
    expect(before.map((r) => r.ownerId)).toEqual(['c1_it_staff', 'c1_veteran', 'player']);
    expect(before[1]!.tasks.find((t) => t.id === 'c1_task_vet_check')?.status).toBe('on_track');
    const res = resolveWorkOffer(s, scenario, 'c1_wo_count_ask');
    expect(res).not.toBeNull();
    s = res!.state;
    expect(s.workload?.pendingOfferId).toBeNull();
    expect(s.confirmedFactIds).toContain('c1_f_count_exact');
    const board = getWorkloadBoard(s, scenario);
    const folder = board[0]!.tasks.find((t) => t.id === 'c1_task_folder')!;
    expect(folder.status).toBe('delayed');
    expect(folder.shownDue).toBe('明日');
    expect(board[1]!.tasks.find((t) => t.id === 'c1_task_vet_check')?.status).toBe('waiting');
  });

  it('時間差の連絡: 2ターン後に鈴木課長から「確認対象がまだ届いていません」が届き、既読にできる', () => {
    let s = resolveWorkOffer(tick(hearing(), PDF_ON_T9), scenario, 'c1_wo_count_ask')!.state;
    const trust0 = s.trust;
    s = tick(s, { ...PDF_ON_T9, targetId: 'c1_t1', statementId: 'c1_s1' });
    expect(getUnseenWorkNotices(s, scenario)).toHaveLength(0);
    s = tick(s, { ...PDF_ON_T9, targetId: 'c1_t1', statementId: 'c1_s1' });
    const notices = getUnseenWorkNotices(s, scenario);
    expect(notices.map((n) => n.id)).toEqual(['c1_wn_vet_waiting']);
    expect(notices[0]!.dialogue).toContain('確認対象がまだ届いていない');
    expect(s.trust).toBe(trust0 - 3);
    s = acknowledgeWorkNotices(s);
    expect(getUnseenWorkNotices(s, scenario)).toHaveLength(0);
    // 二重に届かない
    s = tick(s, { ...PDF_ON_T9, targetId: 'c1_t1', statementId: 'c1_s1' });
    expect(getUnseenWorkNotices(s, scenario)).toHaveLength(0);
  });

  it('AP が足りない選択肢は選べない（代償は選ぶ前に判定）', () => {
    const s = { ...tick(hearing(), PDF_ON_T9), remainingAp: 0 };
    const sample = scenario.workload!.offers[0]!.options.find((o) => o.id === 'c1_wo_count_sample')!;
    expect(canChooseWorkOption(s, sample).ok).toBe(false);
    expect(resolveWorkOffer(s, scenario, 'c1_wo_count_sample')).toBeNull();
    const ok = resolveWorkOffer({ ...s, remainingAp: 3 }, scenario, 'c1_wo_count_sample');
    expect(ok?.state.remainingAp).toBe(2);
  });

  it('聞き込みが先に終わったら、届いていない連絡は仲間集めの開始時に届く。書き出しは信頼ゲートを迂回しない', () => {
    let s = tick(hearing(), CONCRETE_ON_T5);
    expect(getPendingWorkOffer(s, scenario)?.id).toBe('c1_wo_veteran');
    const trust0 = s.trust;
    s = resolveWorkOffer(s, scenario, 'c1_wo_vet_ask')!.state;
    expect(s.trust).toBe(trust0 + 6);
    const fin = finalizeWorkloadForNemawashi(s, scenario);
    expect(fin.hearing.panelStates.c1_p_field_mine).not.toBe('unlocked');
    expect(fin.effects?.lateNotices).toHaveLength(1);
    expect(fin.effects?.stakeholderDelays.map((d) => d.stakeholderId)).toEqual(['c1_nm_sales']);
  });

  it('昼休みの5分（AP-1）は課長と顔をつなぐだけで本音パネルは開かず、誰の予定もずれない', () => {
    const s = resolveWorkOffer(tick(hearing(), CONCRETE_ON_T5), scenario, 'c1_wo_vet_short')!.state;
    expect(s.panelStates.c1_p_field_mine).not.toBe('unlocked');
    expect(s.activeSpeakerId).toBe('c1_veteran');
    expect(Object.keys(s.workload!.delayedTaskDue)).toEqual([]);
  });
});

describe('後半への時間差の影響（ADR-0011）', () => {
  function persuade(state: NemawashiSessionState, id: string, hookId: string, cardId: string, choiceId: string) {
    const play = playCardOnStakeholder(state, id, hookId, cardId, scenario);
    expect(play.outcome).toBe('hit');
    return resolveStakeholderChoice(play.state, id, choiceId, scenario);
  }

  it('全件集計を頼んだ場合: 鈴木課長は初回の最善手でも「物を見てから」で条件付き、予備1手の再挑戦で味方になる', () => {
    const s = resolveWorkOffer(tick(hearing(), PDF_ON_T9), scenario, 'c1_wo_count_ask')!.state;
    const fin = finalizeWorkloadForNemawashi({ ...s, panelStates: allUnlocked() }, scenario);
    const nm = createInitialNemawashiState(scenario, fin.hearing.panelStates, {
      effects: fin.effects,
      spareActionsDelta: fin.spareActionsDelta,
    });
    const first = persuade(nm, 'c1_nm_veteran', 'c1_mh_vet_input', 'c1_p_field_mine', 'c1_mc_vet_best');
    expect(first.status).toBe('conditional');
    expect(first.dialogue).toContain('フォルダがまだ届いていない');
    const retry = persuade(first.state, 'c1_nm_veteran', 'c1_mh_vet_input', 'c1_p_field_mine', 'c1_mc_vet_best');
    expect(retry.status).toBe('allied');
    expect(retry.state.spareActionsLeft).toBe(0);
  });

  it('概数のまま進んだ場合: 決裁バトルの実行の懸念は、全員味方でも満点（perfect）に届かず good 止まり', () => {
    const s = resolveWorkOffer(tick(hearing(), PDF_ON_T9), scenario, 'c1_wo_count_rough')!.state;
    const fin = finalizeWorkloadForNemawashi({ ...s, panelStates: allUnlocked() }, scenario);
    let nm = createInitialNemawashiState(scenario, fin.hearing.panelStates, {
      effects: fin.effects,
      spareActionsDelta: fin.spareActionsDelta,
    });
    nm = persuade(nm, 'c1_nm_veteran', 'c1_mh_vet_input', 'c1_p_field_mine', 'c1_mc_vet_best').state;
    nm = persuade(nm, 'c1_nm_it', 'c1_mh_it_data', 'c1_p_data_mine', 'c1_mc_it_best').state;
    const play = playCardOnExecutive(nm, 'c1_eq2', 'c1_mh_eq2_data', 'c1_p_data_mine', scenario);
    const out = resolveExecutiveChoice(play.state, 'c1_eq2', 'c1_eq2_best', scenario);
    expect(out.result.grade).toBe('good');
    expect(out.result.dialogue).toContain('千件くらい');
    expect(out.result.comboTriggered).toBe(false);
    const summary = buildNemawashiFinalSummary(concludeMeeting(out.state, scenario), scenario, null);
    expect(summary.workloadNotes?.[0]).toContain('手戻り');
  });

  it('自分が引き取った場合: 仲間集めの予備1手が減る', () => {
    const s = resolveWorkOffer(tick(hearing(), PDF_ON_T9), scenario, 'c1_wo_count_self')!.state;
    expect(getWorkloadBoard(s, scenario).at(-1)!.tasks.map((t) => t.status)).toEqual(['added']);
    const fin = finalizeWorkloadForNemawashi(s, scenario);
    const nm = createInitialNemawashiState(scenario, allUnlocked(), {
      effects: fin.effects,
      spareActionsDelta: fin.spareActionsDelta,
    });
    expect(nm.spareActionsLeft).toBe(0);
  });

  it('workload 未定義の案件・未回答では従来どおり（予備1手・判定とも不変）', () => {
    const tutorial = createInitialHearingState(CASE_00_TUTORIAL_SCENARIO, [], { seed: 1, interruptMode: 'none' });
    const same = applyWorkloadAfterTurn(tutorial, CASE_00_TUTORIAL_SCENARIO, PDF_ON_T9, outcome());
    expect(same).toBe(tutorial);
    const fin = finalizeWorkloadForNemawashi(hearing(), scenario);
    expect(fin.effects?.stakeholderDelays).toEqual([]);
    expect(fin.effects?.executiveCaps).toEqual([]);
    const nm = createInitialNemawashiState(scenario, allUnlocked());
    expect(nm.workloadEffects).toBeUndefined();
    expect(nm.spareActionsLeft).toBe(1);
  });

  it('データ検証: 全選択肢に事前に見せる代償があり、代償ゼロの最高精度（絶対の正解）がない', () => {
    for (const offer of scenario.workload!.offers) {
      for (const opt of offer.options) expect(opt.costTags.length).toBeGreaterThan(0);
    }
  });

  it('describeWorkOptionBurden: 予定がずれる人・待ちになる人・自分の負担を既存フィールドだけから導く（表示専用）', () => {
    const fixture = {
      ...scenario,
      workload: {
        memberIds: ['a', 'b'],
        tasks: [
          { id: 't1', ownerId: 'a', label: 'A1', dueLabel: '今日' },
          { id: 't2', ownerId: 'b', label: 'B1', dueLabel: '今日', waitsForTaskId: 't1' },
          { id: 't3', ownerId: 'b', label: 'B2', dueLabel: '金曜' },
        ],
        offers: [],
      },
    } as typeof scenario;
    const base = {
      id: 'o',
      label: 'x',
      utterance: 'u',
      reply: 'r',
      replyExpression: 'neutral' as const,
      precision: 'exact' as const,
      costTags: ['c'],
      gainTags: ['g'],
      coaching: 'c',
      retro: 'r',
    };
    // 相手に頼む: a がずれ、t1 を待つ b が待ちになる
    expect(describeWorkOptionBurden({ ...base, delays: [{ taskId: 't1', newDueLabel: '明日' }] }, fixture)).toEqual({
      delayedOwnerIds: ['a'],
      waitingOwnerIds: ['b'],
      self: { apCost: 0, addedTaskLabel: undefined, spareActionsDelta: 0 },
    });
    // 自分が引き取る: 相手は動かない
    const self = describeWorkOptionBurden(
      {
        ...base,
        apCost: 1,
        addedTask: { id: 'p', ownerId: 'player', label: '集計', dueLabel: '今夜' },
        nemawashi: { spareActionsDelta: -1 },
      },
      fixture
    );
    expect(self.delayedOwnerIds).toEqual([]);
    expect(self.waitingOwnerIds).toEqual([]);
    expect(self.self).toEqual({ apCost: 1, addedTaskLabel: '集計', spareActionsDelta: -1 });
    // ずれた予定の持ち主は「待ち」に重複して数えない
    expect(
      describeWorkOptionBurden(
        { ...base, delays: [{ taskId: 't1', newDueLabel: '明日' }, { taskId: 't3', newDueLabel: '来週' }] },
        fixture
      )
    ).toMatchObject({ delayedOwnerIds: ['a', 'b'], waitingOwnerIds: [] });
  });

  it('describeWorkOptionBurden: 実データでも delays がある選択肢は必ず相手の予定がずれる表示になる', () => {
    for (const offer of scenario.workload!.offers) {
      for (const opt of offer.options) {
        const b = describeWorkOptionBurden(opt, scenario);
        expect(b.delayedOwnerIds.length > 0).toBe((opt.delays ?? []).length > 0);
        expect(b.self.apCost).toBe(opt.apCost ?? 0);
      }
    }
  });
});
