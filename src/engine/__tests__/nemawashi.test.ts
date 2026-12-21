import { describe, expect, it } from 'vitest';
import { CASE_00_TUTORIAL_SCENARIO as CASE_00_SCENARIO } from '@/data/cases/case00_tutorial';
import { CASE_01_SCENARIO as scenario } from '@/data/cases/case01';
import {
  answerExecutiveQuestion,
  applyResponseAccuracy,
  countStakeholderMisses,
  buildNemawashiFinalSummary,
  concludeMeeting,
  createInitialNemawashiState,
  keyPanelCoverage,
  getMeetingHand,
  getMeetingStance,
  getRecommendedMeetingCards,
  listMeetingCardIds,
  MAX_MEETING_CANDIDATES,
  MIN_MEETING_CANDIDATES,
  openExecutiveWithoutEvidence,
  playMeetingCardAuto,
  resolveMeetingHookForCard,
  playCardOnExecutive,
  playCardOnStakeholder,
  previewApprovalPercent,
  recoverPanelInNemawashi,
  resolveExecutiveChoice,
  resolveRiskRecheck,
  resolveStakeholderChoice,
  visitStakeholder,
} from '@/engine';
import type { NemawashiSessionState, PanelRevealState } from '@/types';
import { softenStakeholder } from './meetingTestUtils';

const VETERAN = 'c1_nm_veteran';
const IT = 'c1_nm_it';
const SALES = 'c1_nm_sales';

const APPROACH: Record<string, string> = {
  [VETERAN]: 'c1_nm_veteran_respect',
  [IT]: 'c1_nm_it_scope',
  [SALES]: 'c1_nm_sales_focus',
};

function panelStates(locked: string[] = [], all = true): Record<string, PanelRevealState> {
  return Object.fromEntries(
    scenario.panels.map((p) => [p.id, !all || locked.includes(p.id) ? 'locked' : 'unlocked'])
  );
}

/** 提示可能な全パネルを添えて訪問する */
function visit(state: NemawashiSessionState, id: string) {
  const unlocked = Object.keys(state.panelStates).filter((k) => state.panelStates[k] === 'unlocked');
  return visitStakeholder(state, id, APPROACH[id] ?? '', unlocked, scenario);
}

function answerBest(state: NemawashiSessionState) {
  const plan: Array<[string, string, string[]]> = [
    ['c1_eq1', 'c1_eq1_best', ['c1_p_root', 'c1_en_veteran']],
    ['c1_eq2', 'c1_eq2_best', ['c1_p_data_mine', 'c1_en_it']],
    ['c1_eq3', 'c1_eq3_best', ['c1_p_budget', 'c1_en_sales']],
  ];
  let s = state;
  const results = [];
  for (const [q, p, ev] of plan) {
    const out = answerExecutiveQuestion(s, q, p, ev, scenario);
    s = out.state;
    results.push(out.result);
  }
  return { state: s, results };
}

describe('根回し＆社長ボス戦エンジン (case01)', () => {
  it('経路1: ベテラン→情シス→営業部長の順で全員allied、合体コンボ3回で承認＆Sランク', () => {
    let state = createInitialNemawashiState(scenario, panelStates());
    expect(state.spareActionsLeft).toBe(1);
    expect(Object.values(state.stakeholderStates)).toEqual(['unvisited', 'unvisited', 'unvisited']);

    for (const id of [VETERAN, IT, SALES]) {
      const r = visit(state, id);
      expect(r.ok).toBe(true);
      expect(r.status).toBe('allied');
      state = r.state;
    }
    expect(state.spareActionsLeft).toBe(1);
    expect(state.endorsements.every((e) => !e.conditional)).toBe(true);
    expect(state.endorsements).toHaveLength(3);

    const { state: done, results } = answerBest(state);
    expect(results.every((r) => r.comboTriggered && r.grade === 'perfect')).toBe(true);
    expect(results[0]?.dialogue).toContain('助け舟アシスト');

    const summary = buildNemawashiFinalSummary(done, scenario, null);
    expect(summary.decision).toBe('approved');
    expect(summary.rank).toBe('S');
    expect(summary.score).toBe(100);
    expect(summary.alliedCount).toBe(3);
    expect(summary.transferQuiz.choices.filter((c) => c.isCorrect)).toHaveLength(1);
  });

  it('経路2: 情シス先はconditional→ベテランを味方に→予備1手で情シス再訪してallied', () => {
    let state = createInitialNemawashiState(scenario, panelStates());

    const first = visit(state, IT);
    expect(first.status).toBe('conditional');
    expect(first.dialogue).toContain('現場の運用合意が先');
    expect(first.missingAllyIds).toEqual([VETERAN]);
    expect(first.state.spareActionsLeft).toBe(1);
    expect(first.state.endorsements[0]?.conditional).toBe(true);
    state = first.state;

    state = visit(state, VETERAN).state;
    expect(state.stakeholderStates[VETERAN]).toBe('allied');
    expect(state.spareActionsLeft).toBe(1);

    const revisit = visit(state, IT);
    expect(revisit.ok).toBe(true);
    expect(revisit.status).toBe('allied');
    expect(revisit.state.spareActionsLeft).toBe(0);
    const itEndorsements = revisit.state.endorsements.filter((e) => e.endorsementId === 'c1_en_it');
    expect(itEndorsements).toEqual([
      { endorsementId: 'c1_en_it', stakeholderId: IT, conditional: false },
    ]);

    // 予備手が尽きたので、これ以上の再訪はできない
    const again = visit(revisit.state, SALES);
    expect(again.status).toBe('allied');
    expect(visit(again.state, SALES).ok).toBe(false);
  });

  it('経路3: パネル1枚欠けでも予備1手の追加確認で1枚だけ回収できる（2枚目は不可）', () => {
    let state = createInitialNemawashiState(scenario, panelStates(['c1_p_budget', 'c1_p_security']));
    expect(state.panelStates.c1_p_budget).toBe('locked');

    const rec = recoverPanelInNemawashi(state, SALES, scenario);
    expect(rec.ok).toBe(true);
    expect(rec.state.panelStates.c1_p_budget).toBe('unlocked');
    expect(rec.state.recoveredPanelIds).toEqual(['c1_p_budget']);
    expect(rec.state.spareActionsLeft).toBe(0);
    state = rec.state;

    const second = recoverPanelInNemawashi(state, IT, scenario);
    expect(second.ok).toBe(false);
    expect(second.state).toBe(state);
    expect(state.panelStates.c1_p_security).toBe('locked');

    // 回収したパネルは社長への根拠として使える
    const out = answerExecutiveQuestion(state, 'c1_eq3', 'c1_eq3_best', ['c1_p_budget'], scenario);
    expect(out.result.grade).toBe('good');
    expect(out.result.comboTriggered).toBe(false);
  });

  it('経路4: 仲間ゼロ＆パネル不足でも追加調査合意で詰まらずinvestigationに到達', () => {
    let state = createInitialNemawashiState(scenario, panelStates([], false));
    const hold = visit(state, VETERAN);
    expect(hold.status).toBe('hold');
    expect(hold.missingPanelIds).toEqual(['c1_p_field_mine']);
    expect(hold.coaching).toContain('足りなかった根拠');
    expect(hold.state.spareActionsLeft).toBe(1);
    state = hold.state;
    expect(state.endorsements).toHaveLength(0);

    const picks = [
      ['c1_eq1', 'c1_eq1_investigate'],
      ['c1_eq2', 'c1_eq2_pilot'],
      ['c1_eq3', 'c1_eq3_investigate'],
    ];
    for (const [q = '', p = ''] of picks) {
      const out = answerExecutiveQuestion(state, q, p, [], scenario);
      expect(out.result.grade).toBe('conditional_pass');
      state = out.state;
    }
    const summary = buildNemawashiFinalSummary(state, scenario, null);
    expect(summary.decision).toBe('investigation');
    // 根拠ゼロの調査合意は「前進」ではあるが、教材修了（B以上）ではない
    expect(['C', 'F']).toContain(summary.rank);
    expect(summary.reflection.headline.length).toBeGreaterThan(0);
  });

  it('危険案は根拠が揃っていても失敗し、根拠3枚以上と回答済みの再回答は拒否される', () => {
    const state = createInitialNemawashiState(scenario, panelStates());
    const danger = answerExecutiveQuestion(state, 'c1_eq1', 'c1_eq1_danger', ['c1_p_root'], scenario);
    expect(danger.result.grade).toBe('fail');
    expect(danger.result.isDangerous).toBe(true);
    expect(() =>
      answerExecutiveQuestion(state, 'c1_eq1', 'c1_eq1_best', ['c1_p_root', 'c1_p_metric', 'c1_p_budget'], scenario)
    ).toThrow(RangeError);
    expect(() =>
      answerExecutiveQuestion(danger.state, 'c1_eq1', 'c1_eq1_best', ['c1_p_root'], scenario)
    ).toThrow();
  });

  it('必要パネル不足のhold訪問は予備手を使わず、再訪は予備手を1消費する', () => {
    const state = createInitialNemawashiState(scenario, panelStates(['c1_p_metric']));
    const hold = visit(state, SALES);
    expect(hold.status).toBe('hold');
    expect(hold.missingPanelIds).toEqual(['c1_p_metric']);
    expect(hold.state.spareActionsLeft).toBe(1);
    expect(hold.state.endorsements).toHaveLength(0);

    const again = visit(hold.state, SALES);
    expect(again.status).toBe('hold');
    expect(again.state.spareActionsLeft).toBe(0);
  });
});

// ===== 最終決裁会議（反論語句 × カード → 3択） =====

const HOOK = {
  vetInput: 'c1_mh_vet_input',
  itData: 'c1_mh_it_data',
  salesStart: 'c1_mh_sales_start',
  salesKpi: 'c1_mh_sales_kpi',
  eq1Why: 'c1_mh_eq1_why',
  eq2Data: 'c1_mh_eq2_data',
  eq3Stop: 'c1_mh_eq3_stop',
};

/** 部長に事実/お墨付きをぶつけて3択を選ぶ */
function persuade(
  state: NemawashiSessionState,
  id: string,
  hookId: string,
  cardId: string,
  choiceId: string
) {
  // 語句が2つある相手（営業部長）は、残りの語句にも刺さるカードを続けて出して軟化させる
  const play = softenStakeholder(state, id, hookId, cardId, scenario);
  expect(play.outcome).toBe('hit');
  expect(play.partial).toBeFalsy();
  return resolveStakeholderChoice(play.state, id, choiceId, scenario);
}

function allyEveryone(state: NemawashiSessionState): NemawashiSessionState {
  let s = persuade(state, VETERAN, HOOK.vetInput, 'c1_p_field_mine', 'c1_mc_vet_best').state;
  s = persuade(s, IT, HOOK.itData, 'c1_p_data_mine', 'c1_mc_it_best').state;
  s = persuade(s, SALES, HOOK.salesStart, 'c1_p_root', 'c1_mc_sales_best').state;
  return s;
}

describe('最終決裁会議 (case01)', () => {
  it('部長3名を寝返らせる → 決裁者の追及に助け舟が入り、自力で決め手を選んで3懸念すべて完全突破＆承認Sランク', () => {
    let state = createInitialNemawashiState(scenario, panelStates());
    expect(['veteran', 'it', 'sales'].map((_, i) => getMeetingStance(state, [VETERAN, IT, SALES][i]!))).toEqual([
      'oppose',
      'oppose',
      'oppose',
    ]);

    const vet = persuade(state, VETERAN, HOOK.vetInput, 'c1_p_field_mine', 'c1_mc_vet_best');
    expect(vet.status).toBe('allied');
    expect(vet.newEndorsementId).toBe('c1_en_veteran');
    expect(vet.state.softenedIds).toEqual([]);
    expect(listMeetingCardIds(vet.state, scenario)).toContain('c1_en_veteran');
    state = allyEveryone(state);
    expect(Object.values(state.stakeholderStates)).toEqual(['allied', 'allied', 'allied']);
    expect(state.spareActionsLeft).toBe(1);

    const plan: Array<[string, string, string, string, string]> = [
      ['c1_eq1', HOOK.eq1Why, 'c1_p_root', 'c1_eq1_best', VETERAN],
      ['c1_eq2', HOOK.eq2Data, 'c1_p_data_mine', 'c1_eq2_best', IT],
      ['c1_eq3', HOOK.eq3Stop, 'c1_p_budget', 'c1_eq3_best', SALES],
    ];
    for (const [q, hook, card, policy, ally] of plan) {
      const play = playCardOnExecutive(state, q, hook, card, scenario);
      expect(play.outcome).toBe('hit');
      // 事実カードが刺さっても折れず、追及→味方の助け舟。ここで自動クリアにはならない
      expect(play.secondStrike).toBeTruthy();
      expect(play.assist?.stakeholderId).toBe(ally);
      expect(play.assist?.line).toContain('！');
      expect(play.interrupted).toBe(false);
      expect(play.state.executiveResults.some((r) => r.questionId === q)).toBe(false);
      expect(play.state.softenedIds).toContain(q);
      const out = resolveExecutiveChoice(play.state, q, policy, scenario);
      expect(out.result.grade).toBe('perfect');
      expect(out.result.comboTriggered).toBe(true);
      expect(out.state.softenedIds).not.toContain(q);
      state = out.state;
    }
    expect(previewApprovalPercent(state, scenario)).toBe(100);
    const summary = buildNemawashiFinalSummary(concludeMeeting(state, scenario), scenario, null);
    expect(summary.decision).toBe('approved');
    expect(summary.rank).toBe('S');
  });

  it('横槍: 反対の部長がいる状態で社長に挑むと割り込まれ、全面承認が条件付きに落ちる', () => {
    const state = createInitialNemawashiState(scenario, panelStates());
    const play = playCardOnExecutive(state, 'c1_eq1', HOOK.eq1Why, 'c1_p_root', scenario);
    expect(play.outcome).toBe('hit');
    expect(play.interrupted).toBe(true);
    expect(play.interjectorId).toBe(VETERAN);
    expect(play.assist).toBeUndefined();
    expect(play.secondStrike).toBeTruthy();
    expect(play.coaching).toContain('鈴木課長');

    const out = resolveExecutiveChoice(play.state, 'c1_eq1', 'c1_eq1_best', scenario);
    expect(out.result.grade).toBe('conditional_pass');
    expect(out.result.score).toBeLessThan(80);
    expect(out.result.coaching).toContain('鈴木課長');
  });

  it('先に部長を味方にしてから挑めば、横槍なしで助け舟が入り、自力で最善手を選べば完全突破になる', () => {
    let state = createInitialNemawashiState(scenario, panelStates());
    state = persuade(state, VETERAN, HOOK.vetInput, 'c1_p_root', 'c1_mc_vet_best').state;
    // c1_p_root だけでは必要パネル(field_mine)を満たすので allied
    expect(state.stakeholderStates[VETERAN]).toBe('allied');
    const play = playCardOnExecutive(state, 'c1_eq1', HOOK.eq1Why, 'c1_p_root', scenario);
    expect(play.interrupted).toBe(false);
    expect(play.assist?.stakeholderId).toBe(VETERAN);
    const out = resolveExecutiveChoice(play.state, 'c1_eq1', 'c1_eq1_best', scenario);
    expect(out.result.grade).toBe('perfect');
  });

  it('助け舟があっても自動クリアにはならない: 決め手を外せば perfect にならない', () => {
    let state = createInitialNemawashiState(scenario, panelStates());
    state = persuade(state, VETERAN, HOOK.vetInput, 'c1_p_root', 'c1_mc_vet_best').state;
    const play = playCardOnExecutive(state, 'c1_eq1', HOOK.eq1Why, 'c1_p_root', scenario);
    expect(play.assist).toBeDefined();
    const investigate = resolveExecutiveChoice(play.state, 'c1_eq1', 'c1_eq1_investigate', scenario);
    expect(investigate.result.grade).not.toBe('perfect');
    expect(investigate.result.comboTriggered).toBe(false);
    const danger = resolveExecutiveChoice(play.state, 'c1_eq1', 'c1_eq1_danger', scenario);
    expect(danger.result.grade).toBe('fail');
  });

  it('必要な事実をぶつけていなければ、助け舟があっても最善手は完全突破にならない', () => {
    let state = createInitialNemawashiState(scenario, panelStates());
    state = persuade(state, VETERAN, HOOK.vetInput, 'c1_p_root', 'c1_mc_vet_best').state;
    // eq1 の最善手は c1_p_root が必要。別の語句に刺さる c1_p_ai_mine だけをぶつける
    const play = playCardOnExecutive(state, 'c1_eq1', 'c1_mh_eq1_auto', 'c1_p_ai_mine', scenario);
    expect(play.outcome).toBe('hit');
    expect(play.assist).toBeDefined();
    const out = resolveExecutiveChoice(play.state, 'c1_eq1', 'c1_eq1_best', scenario);
    expect(out.result.grade).not.toBe('perfect');
  });

  it('味方がいなくても詰まない: 助け舟なし＋コーチング。様子見（conditional）なら good 止まり、完全突破には届かない', () => {
    const base = createInitialNemawashiState(scenario, panelStates());
    // 味方ゼロ（反対のまま）
    const none = playCardOnExecutive(base, 'c1_eq1', HOOK.eq1Why, 'c1_p_root', scenario);
    expect(none.outcome).toBe('hit');
    expect(none.assist).toBeUndefined();
    expect(none.secondStrike).toBeTruthy();
    expect(none.state.assistedBy).toEqual({});
    expect(resolveExecutiveChoice(none.state, 'c1_eq1', 'c1_eq1_best', scenario).result.grade).toBe(
      'conditional_pass'
    );

    // 様子見（conditional）: 横槍もないが助け舟も出ない
    const waiting = persuade(base, VETERAN, HOOK.vetInput, 'c1_p_root', 'c1_mc_vet_ok');
    expect(waiting.status).toBe('conditional');
    const w = playCardOnExecutive(waiting.state, 'c1_eq1', HOOK.eq1Why, 'c1_p_root', scenario);
    expect(w.interrupted).toBe(false);
    expect(w.assist).toBeUndefined();
    expect(w.noAssistCoaching).toContain('助け舟');
    expect(resolveExecutiveChoice(w.state, 'c1_eq1', 'c1_eq1_best', scenario).result.grade).toBe('good');
  });

  it('お墨付きカードは社長にぶつけても一撃クリアにならず、候補にも並ばない', () => {
    const state = allyEveryone(createInitialNemawashiState(scenario, panelStates()));
    const throwEndorsement = playCardOnExecutive(state, 'c1_eq1', HOOK.eq1Why, 'c1_en_veteran', scenario);
    expect(throwEndorsement.outcome).toBe('rejected');
    expect(throwEndorsement.state.softenedIds).not.toContain('c1_eq1');
    const cards = getRecommendedMeetingCards(scenario, state, { kind: 'executive', id: 'c1_eq1' });
    expect(cards.some((c) => c.cardId.startsWith('c1_en_'))).toBe(false);
  });

  it('光るワードごとに候補カードが切り替わる（3〜4枚・そのワードに刺さる手持ちを含む）', () => {
    const state = createInitialNemawashiState(scenario, panelStates());
    const target = { kind: 'executive', id: 'c1_eq1' } as const;
    const hooks = scenario.nemawashi!.executiveQuestions[0]!.meeting.hooks;
    const pickedByHook = hooks.map((h) => ({
      hook: h,
      cards: getRecommendedMeetingCards(scenario, state, target, h.id),
    }));
    for (const { hook, cards } of pickedByHook) {
      expect(cards.length).toBeGreaterThanOrEqual(MIN_MEETING_CANDIDATES);
      expect(cards.length).toBeLessThanOrEqual(MAX_MEETING_CANDIDATES);
      expect(cards.some((c) => !c.locked && hook.fitCardIds.includes(c.cardId)), hook.id).toBe(true);
    }
    const [a, b] = pickedByHook;
    expect(a!.cards.map((c) => c.cardId)).not.toEqual(b!.cards.map((c) => c.cardId));
    expect(() => getRecommendedMeetingCards(scenario, state, target, 'no_such_hook')).toThrow();
  });

  it('合意書: 解決のたびに条項が1行ずつ増え、刺さった語句が記録される。保留・失敗では増えない', () => {
    let state = createInitialNemawashiState(scenario, panelStates());
    expect(state.agreements).toEqual([]);

    const hold = persuade(state, SALES, HOOK.salesStart, 'c1_p_root', 'c1_mc_sales_bad');
    expect(hold.status).toBe('hold');
    expect(hold.state.agreements).toEqual([]);

    const allied = persuade(state, VETERAN, HOOK.vetInput, 'c1_p_field_mine', 'c1_mc_vet_best');
    state = allied.state;
    expect(state.hitHookIds[VETERAN]).toContain(HOOK.vetInput);
    expect(state.agreements).toHaveLength(1);
    expect(state.agreements[0]).toMatchObject({ sourceId: VETERAN, kind: 'stakeholder', seal: 'full' });
    expect(state.agreements[0]!.clause.length).toBeGreaterThan(5);

    const cond = persuade(state, IT, HOOK.itData, 'c1_p_data_mine', 'c1_mc_it_ok');
    expect(cond.status).toBe('conditional');
    state = cond.state;
    expect(state.agreements.map((a) => [a.sourceId, a.seal])).toEqual([
      [VETERAN, 'full'],
      [IT, 'conditional'],
    ]);

    const play = playCardOnExecutive(state, 'c1_eq1', HOOK.eq1Why, 'c1_p_root', scenario);
    const out = resolveExecutiveChoice(play.state, 'c1_eq1', 'c1_eq1_best', scenario);
    expect(out.result.grade).toBe('perfect');
    expect(out.state.agreements).toHaveLength(3);
    const exec = out.state.agreements[2]!;
    expect(exec).toMatchObject({ sourceId: 'c1_eq1', kind: 'executive', seal: 'full' });
    expect(exec.clause).toBe(
      scenario.nemawashi!.executiveQuestions[0]!.policies.find((x) => x.id === 'c1_eq1_best')!.label
    );

    const failed = resolveExecutiveChoice(
      playCardOnExecutive(out.state, 'c1_eq2', HOOK.eq2Data, 'c1_p_data_mine', scenario).state,
      'c1_eq2',
      'c1_eq2_danger',
      scenario
    );
    expect(failed.result.grade).toBe('fail');
    expect(failed.state.agreements).toHaveLength(3);

    const summary = buildNemawashiFinalSummary(concludeMeeting(out.state, scenario), scenario, null);
    expect(summary.agreements).toHaveLength(3);
  });

  it('ズレたカードは軟化せず、相手が自然に返して理由のコーチングが付く（手詰まりにならない）', () => {
    const state = createInitialNemawashiState(scenario, panelStates());
    const miss = playCardOnStakeholder(state, VETERAN, HOOK.vetInput, 'c1_p_metric', scenario);
    expect(miss.outcome).toBe('miss');
    expect(miss.reaction).toContain('入力が増えるのか');
    expect(miss.coaching.length).toBeGreaterThan(10);
    // ADR-0017: 状態はミス履歴が1件増える。ADR-0019: 話し合いの余裕を1つ使う（軟化・予備手・ログは変わらない）
    expect(miss.state).toEqual({
      ...state,
      stakeholderMisses: [{ stakeholderId: VETERAN, hookId: HOOK.vetInput, cardId: 'c1_p_metric' }],
      tensionSpent: { [VETERAN]: 1 },
    });
    expect(miss.tension).toEqual({ spent: 1, limit: 3, consumed: true, closed: false });
    expect(miss.accuracyPenaltyDelta).toBe(3);
    expect(miss.state.softenedIds).toEqual([]);
    // 続けて正しいカードで切り返せる
    const hit = playCardOnStakeholder(miss.state, VETERAN, HOOK.vetInput, 'c1_p_field_mine', scenario);
    expect(hit.outcome).toBe('hit');
    expect(hit.state.softenedIds).toEqual([VETERAN]);
    // 軟化中に重ねてぶつけることはできない
    expect(
      playCardOnStakeholder(hit.state, VETERAN, HOOK.vetInput, 'c1_p_root', scenario).outcome
    ).toBe('rejected');
  });

  it('3択: ok は条件付き、bad は保留。再挑戦は予備1手を消費し、味方に昇格できる', () => {
    let state = createInitialNemawashiState(scenario, panelStates());
    const ok = persuade(state, VETERAN, HOOK.vetInput, 'c1_p_field_mine', 'c1_mc_vet_ok');
    expect(ok.status).toBe('conditional');
    expect(getMeetingStance(ok.state, VETERAN)).toBe('wait');
    expect(ok.state.endorsements[0]?.conditional).toBe(true);
    expect(ok.state.spareActionsLeft).toBe(1);

    const retry = persuade(ok.state, VETERAN, HOOK.vetInput, 'c1_p_field_mine', 'c1_mc_vet_best');
    expect(retry.status).toBe('allied');
    expect(retry.state.spareActionsLeft).toBe(0);
    expect(retry.state.endorsements.filter((e) => e.endorsementId === 'c1_en_veteran')).toEqual([
      { endorsementId: 'c1_en_veteran', stakeholderId: VETERAN, conditional: false },
    ]);

    state = createInitialNemawashiState(scenario, panelStates());
    const bad = persuade(state, SALES, HOOK.salesStart, 'c1_p_root', 'c1_mc_sales_bad');
    expect(bad.status).toBe('hold');
    expect(getMeetingStance(bad.state, SALES)).toBe('oppose');
    expect(bad.state.endorsements).toHaveLength(0);
    // 予備1手が尽きたら再挑戦は拒否される
    const second = persuade(bad.state, SALES, HOOK.salesStart, 'c1_p_root', 'c1_mc_sales_ok');
    expect(second.state.spareActionsLeft).toBe(0);
    const third = playCardOnStakeholder(second.state, SALES, HOOK.salesStart, 'c1_p_root', scenario);
    expect(third.outcome).toBe('rejected');
  });

  it('順番パズル: 情シスを先に説得しても、現場が味方でなければ最善手でも条件付き', () => {
    const state = createInitialNemawashiState(scenario, panelStates());
    const r = persuade(state, IT, HOOK.itData, 'c1_p_data_mine', 'c1_mc_it_best');
    expect(r.status).toBe('conditional');
    expect(r.missingAllyIds).toEqual([VETERAN]);
    expect(r.dialogue).toContain('現場の運用合意が先');
  });

  it('取りこぼし救済: 欠けた事実を予備1手で回収し、そのカードで部長に切り返せる', () => {
    let state = createInitialNemawashiState(scenario, panelStates(['c1_p_root', 'c1_p_metric']));
    expect(listMeetingCardIds(state, scenario)).not.toContain('c1_p_root');
    expect(
      playCardOnStakeholder(state, SALES, HOOK.salesStart, 'c1_p_root', scenario).outcome
    ).toBe('rejected');

    const rec = recoverPanelInNemawashi(state, VETERAN, scenario);
    expect(rec.ok).toBe(true);
    state = rec.state;
    expect(listMeetingCardIds(state, scenario)).toContain('c1_p_root');
    // 語句が2つある営業部長: 回収した真因で1つ目には刺さるが、成果の数字（metric）が欠けていると軟化まで届かない
    const r = softenStakeholder(state, SALES, HOOK.salesStart, 'c1_p_root', scenario);
    expect(r.outcome).toBe('hit');
    expect(r.partial).toBe(true);
    expect(r.remainingHookIds).toEqual([HOOK.salesKpi]);
    expect(r.state.softenedIds).not.toContain(SALES);
  });

  it('味方ゼロ・手札ゼロでも、未確認を明示して調査合意に着地し、保留で詰まらない', () => {
    let state = createInitialNemawashiState(scenario, panelStates([], false));
    expect(listMeetingCardIds(state, scenario)).toEqual([]);
    const picks: Array<[string, string]> = [
      ['c1_eq1', 'c1_eq1_investigate'],
      ['c1_eq2', 'c1_eq2_pilot'],
      ['c1_eq3', 'c1_eq3_investigate'],
    ];
    for (const [q, p] of picks) {
      state = openExecutiveWithoutEvidence(state, q, scenario);
      expect(state.softenedIds).toContain(q);
      const out = resolveExecutiveChoice(state, q, p, scenario);
      expect(out.result.grade).toBe('conditional_pass');
      state = out.state;
    }
    const summary = buildNemawashiFinalSummary(concludeMeeting(state, scenario), scenario, null);
    expect(summary.decision).toBe('investigation');
    expect(['C', 'F']).toContain(summary.rank);
  });

  it('最終決裁を仰ぐと未決着の懸念は失敗として埋められ、全未決着は保留になる', () => {
    const state = createInitialNemawashiState(scenario, panelStates());
    const done = concludeMeeting(state, scenario);
    expect(done.executiveResults).toHaveLength(3);
    expect(done.executiveResults.every((r) => r.grade === 'fail' && r.score === 0)).toBe(true);
    expect(buildNemawashiFinalSummary(done, scenario, null).decision).toBe('hold');
    // 冪等
    expect(concludeMeeting(done, scenario).executiveResults).toHaveLength(3);

    // 1問だけ決着・2問未決着でも保留（失敗2件）
    const opened = openExecutiveWithoutEvidence(state, 'c1_eq3', scenario);
    const one = resolveExecutiveChoice(opened, 'c1_eq3', 'c1_eq3_investigate', scenario).state;
    expect(buildNemawashiFinalSummary(concludeMeeting(one, scenario), scenario, null).decision).toBe('hold');
  });

  it('危険案は3択でも失敗扱い。決着済みの懸念には再挑戦できない', () => {
    let state = createInitialNemawashiState(scenario, panelStates());
    state = playCardOnExecutive(state, 'c1_eq2', HOOK.eq2Data, 'c1_p_data_mine', scenario).state;
    const out = resolveExecutiveChoice(state, 'c1_eq2', 'c1_eq2_danger', scenario);
    expect(out.result.grade).toBe('fail');
    expect(out.result.isDangerous).toBe(true);
    expect(
      playCardOnExecutive(out.state, 'c1_eq2', HOOK.eq2Data, 'c1_p_data_mine', scenario).outcome
    ).toBe('rejected');
    expect(() => resolveExecutiveChoice(out.state, 'c1_eq2', 'c1_eq2_best', scenario)).toThrow();
  });

  it('社長への根拠カードは最大2枚まで', () => {
    let state = allyEveryone(createInitialNemawashiState(scenario, panelStates()));
    state = playCardOnExecutive(state, 'c1_eq1', HOOK.eq1Why, 'c1_p_root', scenario).state;
    state = playCardOnExecutive(state, 'c1_eq1', HOOK.eq1Why, 'c1_p_metric', scenario).state;
    const third = playCardOnExecutive(state, 'c1_eq1', 'c1_mh_eq1_auto', 'c1_p_ai_mine', scenario);
    expect(third.outcome).toBe('rejected');
    const out = resolveExecutiveChoice(state, 'c1_eq1', 'c1_eq1_best', scenario);
    expect(out.result.grade).toBe('perfect');
  });
});

describe('懸念への応答精度（ADR-0017: 仲間集めの miss の記録・減点・ランク上限）', () => {
  /**
   * 外れカードを n 回出してから、全員を味方にして3懸念とも完全突破する（無ミスならS・100点の経路）。
   * ADR-0019: 同じ相手に3回外すと打ち切りになるので、1人あたり2回までにして3人へ散らす
   */
  function sRouteWithMisses(n: number) {
    let state = createInitialNemawashiState(scenario, panelStates());
    const order = [VETERAN, VETERAN, SALES, SALES, IT, IT];
    for (let i = 0; i < n; i++) {
      const id = order[i]!;
      const target = { kind: 'stakeholder' as const, id };
      const off = getMeetingHand(scenario, state, target).find(
        (c) => !c.locked && !resolveMeetingHookForCard(scenario, state, target, c.cardId).fit
      )!;
      const miss = playMeetingCardAuto(state, target, off.cardId, scenario);
      expect(miss.outcome).toBe('miss');
      expect(miss.accuracyPenaltyDelta).toBe(i < 4 ? 3 : 0);
      expect(miss.tension?.closed).toBe(false);
      state = miss.state;
    }
    state = allyEveryone(state);
    const plan: Array<[string, string, string, string]> = [
      ['c1_eq1', HOOK.eq1Why, 'c1_p_root', 'c1_eq1_best'],
      ['c1_eq2', HOOK.eq2Data, 'c1_p_data_mine', 'c1_eq2_best'],
      ['c1_eq3', HOOK.eq3Stop, 'c1_p_budget', 'c1_eq3_best'],
    ];
    for (const [q, hook, card, policy] of plan) {
      const play = playCardOnExecutive(state, q, hook, card, scenario);
      state = resolveExecutiveChoice(play.state, q, policy, scenario).state;
    }
    return { state, summary: buildNemawashiFinalSummary(concludeMeeting(state, scenario), scenario, null) };
  }

  it('0/1/2/3/4/5回: 減点 0/3/6/9/12/12、ランク上限 なし/A/A/B/B/B。承認メーターは決裁評価のまま', () => {
    const expected: Array<[number, number, string, number, string | undefined]> = [
      [0, 100, 'S', 0, undefined],
      [1, 97, 'A', 3, 'A'],
      [2, 94, 'A', 6, 'A'],
      [3, 91, 'B', 9, 'B'],
      [4, 88, 'B', 12, 'B'],
      [5, 88, 'B', 12, 'B'],
    ];
    for (const [n, score, rank, penalty, cap] of expected) {
      const { state, summary } = sRouteWithMisses(n);
      expect(countStakeholderMisses(state)).toBe(n);
      expect(previewApprovalPercent(state, scenario)).toBe(100);
      expect(summary.decision).toBe('approved');
      expect(summary.score).toBe(score);
      expect(summary.rank).toBe(rank);
      expect(summary.responseAccuracy).toEqual({
        missCount: n,
        baseScore: 100,
        penalty,
        baseRank: 'S',
        ...(cap ? { rankCap: cap } : {}),
      });
    }
  });

  it('上限はもとのランクを引き上げない（C/Fはそのまま）。旧状態（履歴未定義）は0回扱い', () => {
    expect(applyResponseAccuracy(25, 'F', 3)).toMatchObject({ score: 16, rank: 'F' });
    expect(applyResponseAccuracy(50, 'C', 1)).toMatchObject({ score: 47, rank: 'C' });
    expect(applyResponseAccuracy(80, 'B', 2)).toMatchObject({ score: 74, rank: 'B' });
    expect(applyResponseAccuracy(5, 'F', 4)).toMatchObject({ score: 0, rank: 'F' });
    const legacy = createInitialNemawashiState(scenario, panelStates());
    delete (legacy as { stakeholderMisses?: unknown }).stakeholderMisses;
    expect(countStakeholderMisses(legacy)).toBe(0);
  });

  it('数えない: 部分命中（2懸念中1つ）・rejected・決裁者への miss', () => {
    let state = createInitialNemawashiState(scenario, panelStates());
    const partial = playCardOnStakeholder(state, SALES, HOOK.salesStart, 'c1_p_root', scenario);
    expect(partial.outcome).toBe('hit');
    expect(partial.partial).toBe(true);
    expect(countStakeholderMisses(partial.state)).toBe(0);
    expect(partial.accuracyPenaltyDelta).toBeUndefined();

    state = persuade(state, VETERAN, HOOK.vetInput, 'c1_p_field_mine', 'c1_mc_vet_best').state;
    const rejected = playCardOnStakeholder(state, VETERAN, HOOK.vetInput, 'c1_p_metric', scenario);
    expect(rejected.outcome).toBe('rejected');
    expect(countStakeholderMisses(rejected.state)).toBe(0);

    const execMiss = playCardOnExecutive(state, 'c1_eq2', HOOK.eq2Data, 'c1_p_metric', scenario);
    expect(execMiss.outcome).toBe('miss');
    expect(countStakeholderMisses(execMiss.state)).toBe(0);
  });

  it('数える: 刺さり済みの語句に重ねた miss は「残りの懸念」への外れとして記録される', () => {
    const state = createInitialNemawashiState(scenario, panelStates());
    const partial = playCardOnStakeholder(state, SALES, HOOK.salesStart, 'c1_p_root', scenario);
    const again = playCardOnStakeholder(partial.state, SALES, HOOK.salesStart, 'c1_p_root', scenario);
    expect(again.outcome).toBe('miss');
    expect(again.state.stakeholderMisses).toEqual([
      { stakeholderId: SALES, hookId: HOOK.salesKpi, cardId: 'c1_p_root' },
    ]);
    // 残りの懸念に合うカードで軟化でき、履歴は残る
    const hit = playCardOnStakeholder(again.state, SALES, HOOK.salesKpi, 'c1_p_metric', scenario);
    expect(hit.outcome).toBe('hit');
    expect(hit.state.softenedIds).toContain(SALES);
    expect(countStakeholderMisses(hit.state)).toBe(1);
  });

  it('再訪（予備1手の再挑戦）自体は数えず、それまでの履歴は保持される。再訪中の外れは数える', () => {
    let state = createInitialNemawashiState(scenario, panelStates());
    state = playCardOnStakeholder(state, VETERAN, HOOK.vetInput, 'c1_p_metric', scenario).state;
    const ok = persuade(state, VETERAN, HOOK.vetInput, 'c1_p_field_mine', 'c1_mc_vet_ok');
    expect(ok.status).toBe('conditional');
    expect(countStakeholderMisses(ok.state)).toBe(1);
    const revisitMiss = playCardOnStakeholder(ok.state, VETERAN, HOOK.vetInput, 'c1_p_metric', scenario);
    expect(revisitMiss.outcome).toBe('miss');
    expect(countStakeholderMisses(revisitMiss.state)).toBe(2);
    const retry = persuade(revisitMiss.state, VETERAN, HOOK.vetInput, 'c1_p_field_mine', 'c1_mc_vet_best');
    expect(retry.status).toBe('allied');
    expect(retry.state.spareActionsLeft).toBe(0);
    expect(retry.state.stakeholderMisses).toHaveLength(2);
  });
});

describe('最終決裁会議のシナリオデータ整合 (case01)', () => {
  const config = scenario.nemawashi!;
  const validCardIds = new Set([
    ...scenario.panels.map((p) => p.id),
    ...config.stakeholders.flatMap((s) => s.approaches.map((a) => a.endorsement?.id ?? '')),
  ]);
  const allMeetings = [
    ...config.stakeholders.map((s) => ({ key: s.id, meeting: s.meeting })),
    ...config.executiveQuestions.map((q) => ({ key: q.id, meeting: q.meeting })),
  ];

  it('反論語句は発言に含まれ、刺さるカードIDは実在する', () => {
    for (const { key, meeting } of allMeetings) {
      expect(meeting.hooks.length, key).toBeGreaterThan(0);
      for (const hook of meeting.hooks) {
        expect(meeting.statement, `${key}/${hook.id}`).toContain(hook.text);
        expect(hook.fitCardIds.length, hook.id).toBeGreaterThan(0);
        for (const id of hook.fitCardIds) expect(validCardIds.has(id), id).toBe(true);
      }
      expect(meeting.hooks.some((h) => h.fitCardIds.length > 0)).toBe(true);
    }
  });

  it('手札の顔は全パネル・全お墨付き分あり、内部コードを含まず、二重カギ括弧がない', () => {
    for (const id of validCardIds) {
      const face = config.cardFaces[id];
      expect(face, id).toBeDefined();
      expect(face!.headline.length).toBeLessThanOrEqual(20);
      for (const text of [face!.headline, face!.pitch]) {
        expect(text).not.toMatch(/\b[A-Z]{1,2}-\d{2}\b/);
        expect(text).not.toMatch(/[「」『』]/);
      }
    }
    for (const { meeting } of allMeetings) {
      expect(meeting.hitReaction).not.toMatch(/[『』]|「.*「/);
      expect(meeting.statement).not.toMatch(/[「」『』]/);
    }
  });

  it('社長の光るワードにお墨付きは刺さらず、追及と助け舟の台詞が揃っている', () => {
    const endorsementIds = new Set(
      config.stakeholders.flatMap((s) => s.approaches.map((a) => a.endorsement?.id ?? ''))
    );
    for (const q of config.executiveQuestions) {
      for (const h of q.meeting.hooks) {
        expect(h.fitCardIds.length, h.id).toBeGreaterThan(0);
        for (const id of h.fitCardIds) expect(endorsementIds.has(id), `${h.id}/${id}`).toBe(false);
      }
      const { challenge, assistLine, noAssistCoaching } = q.meeting.secondStrike;
      expect(challenge.length, q.id).toBeGreaterThan(15);
      expect(assistLine.length, q.id).toBeGreaterThan(15);
      expect(noAssistCoaching, q.id).toContain('助け舟');
    }
  });

  it('部長の3択は best / ok / bad が1つずつ。社長の懸念には横槍役の部長が実在する', () => {
    for (const s of config.stakeholders) {
      expect(s.meeting.choices.map((c) => c.quality).sort()).toEqual(['bad', 'best', 'ok']);
    }
    for (const q of config.executiveQuestions) {
      expect(config.stakeholders.some((s) => s.id === q.meeting.blockerStakeholderId)).toBe(true);
      const combo = q.policies.find((p) => p.synergyEndorsementIds?.length);
      expect(combo, q.id).toBeDefined();
      // 合体技のお墨付きは、同じ部長の味方獲得で得られるもの
      const owner = config.stakeholders.find((s) =>
        s.approaches.some((a) => a.endorsement?.id === combo!.synergyEndorsementIds![0])
      );
      expect(owner?.id).toBe(q.meeting.blockerStakeholderId);
    }
  });
});

describe('候補カードのピックアップと🔒未獲得カード (case01)', () => {
  const targets = [
    { kind: 'stakeholder' as const, id: VETERAN },
    { kind: 'stakeholder' as const, id: IT },
    { kind: 'stakeholder' as const, id: SALES },
    { kind: 'executive' as const, id: 'c1_eq1' },
    { kind: 'executive' as const, id: 'c1_eq2' },
    { kind: 'executive' as const, id: 'c1_eq3' },
  ];

  it('全手札ではなく、どの相手でも3〜4枚に絞られ、全員が決定論的に同じ並びになる', () => {
    const state = allyEveryone(createInitialNemawashiState(scenario, panelStates()));
    expect(listMeetingCardIds(state, scenario).length).toBeGreaterThan(MAX_MEETING_CANDIDATES);
    for (const target of targets) {
      const picked = getRecommendedMeetingCards(scenario, state, target);
      expect(picked.length, target.id).toBeGreaterThanOrEqual(MIN_MEETING_CANDIDATES);
      expect(picked.length, target.id).toBeLessThanOrEqual(MAX_MEETING_CANDIDATES);
      expect(new Set(picked.map((c) => c.cardId)).size).toBe(picked.length);
      expect(getRecommendedMeetingCards(scenario, state, target)).toEqual(picked);
    }
  });

  it('各反論語句に刺さる手持ちカードが最低1枚は含まれ、ダミーも混ざる（詰まらない）', () => {
    const state = allyEveryone(createInitialNemawashiState(scenario, panelStates()));
    for (const s of scenario.nemawashi!.stakeholders) {
      const ids = getRecommendedMeetingCards(scenario, state, { kind: 'stakeholder', id: s.id }).map(
        (c) => c.cardId
      );
      for (const hook of s.meeting.hooks) {
        expect(hook.fitCardIds.some((id) => ids.includes(id)), hook.id).toBe(true);
      }
      const relevant = new Set(s.meeting.hooks.flatMap((h) => h.fitCardIds));
      expect(ids.some((id) => !relevant.has(id)), s.id).toBe(true);
    }
  });

  it('正解位置が固定されない: 相手ごとに並び順が変わる', () => {
    const state = allyEveryone(createInitialNemawashiState(scenario, panelStates()));
    const orders = new Set(
      targets.map((t) =>
        getRecommendedMeetingCards(scenario, state, t)
          .map((c) => c.cardId)
          .join(',')
      )
    );
    expect(orders.size).toBeGreaterThan(1);
  });

  it('前半で未解放の刺さる事実は🔒未獲得カードとして出る。fogTitleを持ち、予備1手で取り戻せる', () => {
    const state = createInitialNemawashiState(scenario, panelStates(['c1_p_data_mine']));
    const picked = getRecommendedMeetingCards(scenario, state, { kind: 'stakeholder', id: IT });
    const locked = picked.filter((c) => c.locked);
    expect(locked.map((c) => c.cardId)).toEqual(['c1_p_data_mine']);
    const fog = scenario.panels.find((p) => p.id === 'c1_p_data_mine')!.fogTitle;
    expect(locked[0]!.fogTitle).toBe(fog);
    expect(locked[0]!.recoveryStakeholderId).toBeUndefined();
    expect(picked.length).toBeLessThanOrEqual(MAX_MEETING_CANDIDATES);
    // 未解放の事実は手札にはなく、ぶつけられない
    expect(listMeetingCardIds(state, scenario)).not.toContain('c1_p_data_mine');
    expect(playCardOnStakeholder(state, IT, HOOK.itData, 'c1_p_data_mine', scenario).outcome).toBe(
      'rejected'
    );
  });

  it('🔒カードは、追加確認の担当者がいて予備手が残る時だけ「取りに行ける」。回収後は通常カードに変わる', () => {
    const state = createInitialNemawashiState(scenario, panelStates(['c1_p_root']));
    const target = { kind: 'stakeholder' as const, id: VETERAN };
    const lockedBefore = getRecommendedMeetingCards(scenario, state, target).find((c) => c.locked);
    expect(lockedBefore?.cardId).toBe('c1_p_root');
    expect(lockedBefore?.recoveryStakeholderId).toBe(VETERAN);

    const recovered = recoverPanelInNemawashi(state, VETERAN, scenario);
    const after = getRecommendedMeetingCards(scenario, recovered.state, target);
    expect(after.some((c) => c.locked)).toBe(false);
    expect(after.map((c) => c.cardId)).toContain('c1_p_root');

    const noSpare = { ...state, spareActionsLeft: 0 };
    const lockedNoSpare = getRecommendedMeetingCards(scenario, noSpare, target).find((c) => c.locked);
    expect(lockedNoSpare?.recoveryStakeholderId).toBeUndefined();
  });
});

describe('CASE-01 チュートリアルのコンパクト最終決裁会議 (case00_tutorial)', () => {
  const sc = CASE_00_SCENARIO;
  const config = sc.nemawashi!;
  const IT_ID = 'c0_nm_it';
  const HR_ID = 'c0_nm_hr';
  const allUnlocked = (): Record<string, PanelRevealState> =>
    Object.fromEntries(sc.panels.map((p) => [p.id, 'unlocked' as PanelRevealState]));

  it('高橋（情シス）・中村（人事総務）・青山本部長の構成で、案件の既存パネル5枚と対応している', () => {
    expect(config.executiveCharacterId).toBe('c0_vp');
    expect(config.stakeholders.map((s) => s.characterId)).toEqual(['c0_it_lead', 'c0_hr_mgr']);
    expect(config.executiveQuestions.map((q) => q.theme)).toEqual(['execution', 'governance']);
    expect(config.executiveQuestions.map((q) => q.meeting.blockerStakeholderId)).toEqual([
      IT_ID,
      HR_ID,
    ]);
    const panelIds = new Set(sc.panels.map((p) => p.id));
    const used = new Set<string>();
    for (const s of config.stakeholders) {
      for (const h of s.meeting.hooks) for (const id of h.fitCardIds) used.add(id);
      expect(panelIds.has(s.recovery.panelId)).toBe(true);
    }
    for (const q of config.executiveQuestions) {
      for (const h of q.meeting.hooks) for (const id of h.fitCardIds) used.add(id);
    }
    for (const id of panelIds) expect(used.has(id), id).toBe(true);
    for (const id of [...panelIds, 'c0_en_it', 'c0_en_hr']) {
      const face = config.cardFaces[id];
      expect(face, id).toBeDefined();
      expect(face!.headline.length).toBeLessThanOrEqual(20);
      for (const text of [face!.headline, face!.pitch]) {
        expect(text).not.toMatch(/\b[A-Z]{1,2}-\d{2}\b/);
        expect(text).not.toMatch(/[「」『』]/);
      }
    }
    for (const s of config.stakeholders) {
      expect(s.meeting.choices.map((c) => c.quality).sort()).toEqual(['bad', 'best', 'ok']);
      expect(s.meeting.statement).not.toMatch(/[「」『』]/);
      for (const h of s.meeting.hooks) expect(s.meeting.statement).toContain(h.text);
    }
    for (const q of config.executiveQuestions) {
      expect(q.meeting.statement).not.toMatch(/[「」『』]/);
      for (const h of q.meeting.hooks) expect(q.meeting.statement).toContain(h.text);
    }
  });

  it('通し: 高橋→中村を味方にし、本部長の追及に助け舟が入り、自力の決め手で2懸念とも完全突破→承認＆Sランク', () => {
    let state = createInitialNemawashiState(sc, allUnlocked());

    for (const [id, hook, card, choice] of [
      [IT_ID, 'c0_mh_it_load', 'c0_p_root', 'c0_mc_it_best'],
      [HR_ID, 'c0_mh_hr_pdf', 'c0_p_data_mine', 'c0_mc_hr_best'],
    ] as const) {
      const play = softenStakeholder(state, id, hook, card, sc);
      expect(play.outcome).toBe('hit');
      const act = resolveStakeholderChoice(play.state, id, choice, sc);
      expect(act.status).toBe('allied');
      state = act.state;
    }
    expect(state.agreements).toHaveLength(2);

    // [質問, 根拠の事実パネル×語句, 助け舟を出す味方, 方針]
    for (const [q, fact, ally, policy] of [
      ['c0_eq1', ['c0_mh_eq1_time', 'c0_p_budget'], IT_ID, 'c0_eq1_best'],
      ['c0_eq2', ['c0_mh_eq2_leak', 'c0_p_data_mine'], HR_ID, 'c0_eq2_best'],
    ] as const) {
      // お墨付きカードを投げても通らない（一撃クリアの廃止）
      const endorse = q === 'c0_eq1' ? 'c0_en_it' : 'c0_en_hr';
      expect(playCardOnExecutive(state, q, fact[0], endorse, sc).outcome).toBe('rejected');

      const play = playCardOnExecutive(state, q, fact[0], fact[1], sc);
      expect(play.outcome).toBe('hit');
      expect(play.interrupted).toBe(false);
      expect(play.secondStrike).toContain('本部長');
      expect(play.assist?.stakeholderId).toBe(ally);
      const out = resolveExecutiveChoice(play.state, q, policy, sc);
      expect(out.result.grade).toBe('perfect');
      expect(out.result.comboTriggered).toBe(true);
      state = out.state;
    }
    expect(state.agreements).toHaveLength(4);
    expect(state.agreements.every((a) => a.seal === 'full')).toBe(true);
    expect(previewApprovalPercent(state, sc)).toBe(100);
    const summary = buildNemawashiFinalSummary(concludeMeeting(state, sc), sc, null);
    expect(summary.decision).toBe('approved');
    expect(summary.rank).toBe('S');
    expect(summary.comboCount).toBe(2);
    expect(summary.agreements).toHaveLength(4);
  });

  it('味方ゼロでも詰まない: 本部長の追及を自力で受け、全面承認には届かず条件付き止まり', () => {
    let state = createInitialNemawashiState(sc, allUnlocked());
    const play = playCardOnExecutive(state, 'c0_eq1', 'c0_mh_eq1_time', 'c0_p_budget', sc);
    expect(play.assist).toBeUndefined();
    expect(play.interrupted).toBe(true);
    const out = resolveExecutiveChoice(play.state, 'c0_eq1', 'c0_eq1_best', sc);
    expect(out.result.grade).toBe('conditional_pass');
    expect(out.state.agreements).toHaveLength(1);
    expect(out.state.agreements[0]!.seal).toBe('conditional');
    state = out.state;
    const gov = playCardOnExecutive(state, 'c0_eq2', 'c0_mh_eq2_leak', 'c0_p_data_mine', sc);
    state = resolveExecutiveChoice(gov.state, 'c0_eq2', 'c0_eq2_best', sc).state;
    const summary = buildNemawashiFinalSummary(concludeMeeting(state, sc), sc, null);
    expect(summary.decision).not.toBe('hold');
    expect(['S', 'A']).not.toContain(summary.rank);
  });

  it('反対のまま本部長に挑むと、実行は高橋・統制は中村の横槍が入る', () => {
    const state = createInitialNemawashiState(sc, allUnlocked());
    const exec = playCardOnExecutive(state, 'c0_eq1', 'c0_mh_eq1_effect', 'c0_p_metric', sc);
    expect(exec.outcome).toBe('hit');
    expect(exec.interrupted).toBe(true);
    expect(exec.interjectorId).toBe(IT_ID);
    const gov = playCardOnExecutive(state, 'c0_eq2', 'c0_mh_eq2_leak', 'c0_p_data_mine', sc);
    expect(gov.interrupted).toBe(true);
    expect(gov.interjectorId).toBe(HR_ID);
  });

  it('候補は3〜4枚。前半で金額・工数を掘れていないと🔒が出て、予備1手で回収できる', () => {
    const states = allUnlocked();
    states.c0_p_metric = 'hinted';
    const state = createInitialNemawashiState(sc, states);
    const picked = getRecommendedMeetingCards(sc, state, { kind: 'stakeholder', id: IT_ID });
    expect(picked.length).toBeGreaterThanOrEqual(MIN_MEETING_CANDIDATES);
    expect(picked.length).toBeLessThanOrEqual(MAX_MEETING_CANDIDATES);
    const locked = picked.find((c) => c.locked);
    expect(locked?.cardId).toBe('c0_p_metric');
    expect(locked?.fogTitle).toBe(sc.panels.find((p) => p.id === 'c0_p_metric')!.fogTitle);
    expect(locked?.recoveryStakeholderId).toBe(IT_ID);

    const recovered = recoverPanelInNemawashi(state, IT_ID, sc);
    expect(recovered.ok).toBe(true);
    const after = getRecommendedMeetingCards(sc, recovered.state, { kind: 'stakeholder', id: IT_ID });
    expect(after.some((c) => c.locked)).toBe(false);
  });
});


describe('Astra監査 回帰: CASE-01（case00_tutorial）の決裁会議', () => {
  const sc = CASE_00_SCENARIO;
  const config = sc.nemawashi!;
  const IT_ID = 'c0_nm_it';
  const HR_ID = 'c0_nm_hr';
  const allUnlocked = (except: string[] = []): Record<string, PanelRevealState> =>
    Object.fromEntries(
      sc.panels.map((p) => [p.id, except.includes(p.id) ? ('locked' as const) : ('unlocked' as const)])
    );

  const ally = (state: NemawashiSessionState, id: string, hook: string, card: string, choice: string) => {
    const play = softenStakeholder(state, id, hook, card, sc);
    expect(play.outcome).toBe('hit');
    return resolveStakeholderChoice(play.state, id, choice, sc);
  };
  const allyBoth = (state: NemawashiSessionState, hrFirst = false) => {
    const steps: Array<[string, string, string, string]> = [
      [IT_ID, 'c0_mh_it_load', 'c0_p_root', 'c0_mc_it_best'],
      [HR_ID, 'c0_mh_hr_pdf', 'c0_p_data_mine', 'c0_mc_hr_best'],
    ];
    let s = state;
    for (const [id, hook, card, choice] of hrFirst ? [...steps].reverse() : steps) {
      const r = ally(s, id, hook, card, choice);
      expect(r.status).toBe('allied');
      s = r.state;
    }
    return s;
  };

  it('P0-1: 全ての光るワード×刺さるカードで、的確に切り返したあとの最善手は失敗にならない（味方なしでも）', () => {
    for (const q of config.executiveQuestions) {
      const bests = q.policies.filter((p) => !p.isDangerous && p.scopeKind === 'full_launch');
      expect(bests.length).toBeGreaterThan(0);
      for (const hook of q.meeting.hooks) {
        for (const card of hook.fitCardIds) {
          const base = createInitialNemawashiState(sc, allUnlocked());
          const play = playCardOnExecutive(base, q.id, hook.id, card, sc);
          expect(play.outcome, `${q.id}/${hook.id}/${card}`).toBe('hit');
          for (const policy of bests) {
            const out = resolveExecutiveChoice(play.state, q.id, policy.id, sc);
            expect(out.result.grade, `${q.id}/${hook.id}/${card}/${policy.id}`).not.toBe('fail');
          }
        }
      }
    }
  });

  it('P0-1: 第1問「現場の時間」に工数カードがヒットしても、味方の助け舟つきで最善突破できる', () => {
    let state = allyBoth(createInitialNemawashiState(sc, allUnlocked()));
    const p1 = playCardOnExecutive(state, 'c0_eq1', 'c0_mh_eq1_effect', 'c0_p_metric', sc);
    expect(p1.outcome).toBe('hit');
    expect(p1.assist?.stakeholderId).toBe(IT_ID);
    const o1 = resolveExecutiveChoice(p1.state, 'c0_eq1', 'c0_eq1_best', sc);
    expect(o1.result.grade).toBe('perfect');
    expect(o1.result.comboTriggered).toBe(true);
    state = o1.state;

    // 第2問は「誰がどこまで確かめたか」のワードに、共有フォルダの実態（事実）で答える
    const p2 = playCardOnExecutive(state, 'c0_eq2', 'c0_mh_eq2_owner', 'c0_p_data_mine', sc);
    expect(p2.outcome).toBe('hit');
    expect(p2.assist?.stakeholderId).toBe(HR_ID);
    const o2 = resolveExecutiveChoice(p2.state, 'c0_eq2', 'c0_eq2_best', sc);
    expect(o2.result.grade).toBe('perfect');
    state = o2.state;

    const summary = buildNemawashiFinalSummary(concludeMeeting(state, sc), sc, null);
    expect(summary.decision).toBe('approved');
    expect(summary.rank).toBe('S');
  });

  it('P1: LM-01（機密PDF混在）が未解放なら、統制の問いに最善策でも全面承認にならず conditional_pass 止まり', () => {
    const allied = allyBoth(createInitialNemawashiState(sc, allUnlocked()));
    const state = { ...allied, panelStates: { ...allied.panelStates, c0_p_data_mine: 'hinted' as PanelRevealState } };
    // 刺さる事実カードがないので、未確認を明示して答える場面に入る
    const opened = openExecutiveWithoutEvidence(state, 'c0_eq2', sc);
    const o = resolveExecutiveChoice(opened, 'c0_eq2', 'c0_eq2_best', sc);
    expect(['perfect', 'good']).not.toContain(o.result.grade);
    expect(o.result.comboTriggered).toBe(false);
    // 範囲を限定した試行なら、条件付きで前進できる
    const pilot = resolveExecutiveChoice(opened, 'c0_eq2', 'c0_eq2_pilot', sc);
    expect(pilot.result.grade).toBe('conditional_pass');
  });

  it('P0-1: 助け舟のお墨付きは事実カード2枚の枠を消費しない（事実2枚＋助け舟で完全突破）', () => {
    const state = allyBoth(createInitialNemawashiState(sc, allUnlocked()));
    const a = playCardOnExecutive(state, 'c0_eq1', 'c0_mh_eq1_time', 'c0_p_budget', sc);
    const b = playCardOnExecutive(a.state, 'c0_eq1', 'c0_mh_eq1_effect', 'c0_p_metric', sc);
    expect(b.outcome).toBe('hit');
    // 3枚目の事実は受け付けない
    expect(playCardOnExecutive(b.state, 'c0_eq1', 'c0_mh_eq1_effect', 'c0_p_root', sc).outcome).toBe('rejected');
    const out = resolveExecutiveChoice(b.state, 'c0_eq1', 'c0_eq1_best', sc);
    expect(out.result.grade).toBe('perfect');
    expect(out.result.evidenceIds).toEqual(
      expect.arrayContaining(['c0_p_budget', 'c0_p_metric', 'c0_en_it'])
    );
  });

  it('P0-1: 最初の根拠が別の論点でも、追加の根拠を重ねれば最善の決め手に届く（case01）', () => {
    let state = createInitialNemawashiState(scenario, panelStates());
    state = persuade(state, VETERAN, HOOK.vetInput, 'c1_p_root', 'c1_mc_vet_best').state;
    const first = playCardOnExecutive(state, 'c1_eq1', 'c1_mh_eq1_auto', 'c1_p_ai_mine', scenario);
    expect(first.outcome).toBe('hit');
    // 根拠が別でも失敗にはならず、足りない根拠を示された条件付きの前進になる
    const early = resolveExecutiveChoice(first.state, 'c1_eq1', 'c1_eq1_best', scenario);
    expect(early.result.grade).toBe('conditional_pass');
    // 追加提示で、決め手の前に必要な根拠を重ねられる
    const second = playCardOnExecutive(first.state, 'c1_eq1', HOOK.eq1Why, 'c1_p_root', scenario);
    expect(second.outcome).toBe('hit');
    const out = resolveExecutiveChoice(second.state, 'c1_eq1', 'c1_eq1_best', scenario);
    expect(out.result.grade).toBe('perfect');
  });

  it('逆順（人事→情シス、第2問→第1問）でも同じ結果になる', () => {
    let state = allyBoth(createInitialNemawashiState(sc, allUnlocked()), true);
    for (const [q, hook, card, policy] of [
      ['c0_eq2', 'c0_mh_eq2_leak', 'c0_p_data_mine', 'c0_eq2_best'],
      ['c0_eq1', 'c0_mh_eq1_time', 'c0_p_budget', 'c0_eq1_best'],
    ] as const) {
      const play = playCardOnExecutive(state, q, hook, card, sc);
      state = resolveExecutiveChoice(play.state, q, policy, sc).state;
    }
    const summary = buildNemawashiFinalSummary(concludeMeeting(state, sc), sc, null);
    expect(summary.decision).toBe('approved');
    expect(summary.rank).toBe('S');
  });

  it('P0-3: 根拠ゼロ・全パネル未取得で調査合意に逃げても、B以上（教材修了）にはならない', () => {
    let state = createInitialNemawashiState(sc, allUnlocked(sc.panels.map((p) => p.id)));
    expect(keyPanelCoverage(state, sc)).toBe(0);
    for (const [q, policy] of [
      ['c0_eq1', 'c0_eq1_investigate'],
      ['c0_eq2', 'c0_eq2_pilot'],
    ] as const) {
      state = openExecutiveWithoutEvidence(state, q, sc);
      state = resolveExecutiveChoice(state, q, policy, sc).state;
    }
    const summary = buildNemawashiFinalSummary(concludeMeeting(state, sc), sc, null);
    expect(['S', 'A', 'B']).not.toContain(summary.rank);
    expect(summary.rank).toBe('F');
    expect(summary.score).toBeLessThan(40);
  });

  it('P0-3: KPI（月40時間）を確認していなければ、ほかが完璧でもSランクにならない', () => {
    let state = allyBoth(createInitialNemawashiState(sc, allUnlocked(['c0_p_metric'])));
    expect(keyPanelCoverage(state, sc)).toBeLessThan(1);
    for (const [q, hook, card, policy] of [
      ['c0_eq1', 'c0_mh_eq1_time', 'c0_p_budget', 'c0_eq1_best'],
      ['c0_eq2', 'c0_mh_eq2_leak', 'c0_p_data_mine', 'c0_eq2_best'],
    ] as const) {
      const play = playCardOnExecutive(state, q, hook, card, sc);
      const out = resolveExecutiveChoice(play.state, q, policy, sc);
      expect(out.result.grade).toBe('perfect');
      state = out.state;
    }
    const summary = buildNemawashiFinalSummary(concludeMeeting(state, sc), sc, null);
    expect(summary.decision).toBe('approved');
    expect(summary.rank).not.toBe('S');
  });

  it('P0-4: 追加調査・限定試行を選べば、評価が高くても全面承認（approved／S・A）に昇格しない', () => {
    let state = allyBoth(createInitialNemawashiState(sc, allUnlocked()));
    const p1 = playCardOnExecutive(state, 'c0_eq1', 'c0_mh_eq1_time', 'c0_p_budget', sc);
    const o1 = resolveExecutiveChoice(p1.state, 'c0_eq1', 'c0_eq1_investigate', sc);
    expect(o1.result.scopeKind).toBe('investigation');
    state = o1.state;
    const p2 = playCardOnExecutive(state, 'c0_eq2', 'c0_mh_eq2_leak', 'c0_p_data_mine', sc);
    state = resolveExecutiveChoice(p2.state, 'c0_eq2', 'c0_eq2_pilot', sc).state;
    const summary = buildNemawashiFinalSummary(concludeMeeting(state, sc), sc, null);
    expect(summary.decision).not.toBe('approved');
    expect(['S', 'A']).not.toContain(summary.rank);

    // 限定試行だけでも approved にはならない
    let s2 = allyBoth(createInitialNemawashiState(sc, allUnlocked()));
    const q1 = playCardOnExecutive(s2, 'c0_eq1', 'c0_mh_eq1_time', 'c0_p_budget', sc);
    s2 = resolveExecutiveChoice(q1.state, 'c0_eq1', 'c0_eq1_best', sc).state;
    const q2 = playCardOnExecutive(s2, 'c0_eq2', 'c0_mh_eq2_leak', 'c0_p_data_mine', sc);
    s2 = resolveExecutiveChoice(q2.state, 'c0_eq2', 'c0_eq2_pilot', sc).state;
    const pilot = buildNemawashiFinalSummary(concludeMeeting(s2, sc), sc, null);
    expect(pilot.decision).toBe('limited_pilot');
    expect(['S', 'A']).not.toContain(pilot.rank);
  });

  it('P0-4: 却下された案（保留）では、すでに成立した条件付き合意の条項を書き換えない', () => {
    const base = createInitialNemawashiState(sc, allUnlocked());
    const cond = ally(base, HR_ID, 'c0_mh_hr_pdf', 'c0_p_data_mine', 'c0_mc_hr_ok');
    expect(cond.status).toBe('conditional');
    const clause = cond.state.agreements.find((a) => a.sourceId === HR_ID)!.clause;
    const rejected = ally(cond.state, HR_ID, 'c0_mh_hr_pdf', 'c0_p_data_mine', 'c0_mc_hr_bad');
    expect(rejected.dialogue).toContain('認められません');
    const after = rejected.state.agreements.find((a) => a.sourceId === HR_ID)!;
    expect(after.clause).toBe(clause);
    expect(after.clause).not.toContain('全部');
    expect(after.seal).toBe('conditional');
  });

  it('P0-4: 統制（機密）の失敗は、ほかの質問の成功で限定試行へ救済しない', () => {
    let state = allyBoth(createInitialNemawashiState(sc, allUnlocked()));
    const a = playCardOnExecutive(state, 'c0_eq1', 'c0_mh_eq1_time', 'c0_p_budget', sc);
    state = resolveExecutiveChoice(a.state, 'c0_eq1', 'c0_eq1_best', sc).state;
    const b = playCardOnExecutive(state, 'c0_eq2', 'c0_mh_eq2_leak', 'c0_p_data_mine', sc);
    const danger = resolveExecutiveChoice(b.state, 'c0_eq2', 'c0_eq2_danger', sc);
    expect(danger.result.grade).toBe('fail');
    const summary = buildNemawashiFinalSummary(concludeMeeting(danger.state, sc), sc, null);
    expect(summary.decision).toBe('hold');
    expect(['S', 'A', 'B']).not.toContain(summary.rank);
  });

  it('P1: ◎と△は根拠がそろっていても同じ扱いにならない（△は上限が条件付き）で、合意書には抜けが残る', () => {
    const state = allyBoth(createInitialNemawashiState(sc, allUnlocked()));
    for (const [q, hook, card, flawed] of [
      ['c0_eq1', 'c0_mh_eq1_time', 'c0_p_budget', 'c0_eq1_flawed'],
      ['c0_eq2', 'c0_mh_eq2_leak', 'c0_p_data_mine', 'c0_eq2_flawed'],
    ] as const) {
      const play = playCardOnExecutive(state, q, hook, card, sc);
      const out = resolveExecutiveChoice(play.state, q, flawed, sc);
      expect(out.result.grade).toBe('conditional_pass');
      expect(out.result.comboTriggered).toBe(false);
      expect(out.state.agreements.at(-1)!.seal).toBe('conditional');
    }
  });

  it('P1: 主要な3択（ヒアリング4組・関係者2組・本部長2組）は◎と△の長さ・丁寧さがそろい、長さで答えが分からない', () => {
    const ratio = (a: string, b: string) => Math.max(a.length, b.length) / Math.min(a.length, b.length);
    for (const st of sc.statements) {
      for (const t of st.targets) {
        for (const choices of Object.values(t.questionChoices ?? {})) {
          const best = choices.find((c) => c.grade === 'best')!;
          const ok = choices.find((c) => c.grade === 'ok')!;
          expect(ratio(best.utterance, ok.utterance), t.id).toBeLessThan(1.3);
          // どちらも丁寧語で、数字やフォルダ名に頼った見分けがつかない
          expect(best.utterance).toMatch(/[。？]$/);
          expect(ok.utterance).toMatch(/[。？]$/);
        }
      }
    }
    for (const s of config.stakeholders) {
      const best = s.meeting.choices.find((c) => c.quality === 'best')!;
      const ok = s.meeting.choices.find((c) => c.quality === 'ok')!;
      expect(ratio(best.label, ok.label), s.id).toBeLessThan(1.3);
    }
    for (const q of config.executiveQuestions) {
      const best = q.policies.find((p) => p.id.endsWith('_best'))!;
      const flawed = q.policies.find((p) => p.id.endsWith('_flawed'))!;
      expect(ratio(best.label, flawed.label), q.id).toBeLessThan(1.3);
    }
  });

  it('P0-5: 高橋は合意済みの方針を初耳のように蒸し返さず、中村の助け舟は未合意の承認短縮を約束しない', () => {
    const it = config.stakeholders.find((s) => s.id === IT_ID)!;
    expect(it.meeting.statement).not.toContain('自動でやってほしい');
    expect(it.meeting.statement).toContain('賛成');
    for (const q of config.executiveQuestions) {
      expect(q.meeting.secondStrike.assistLine).not.toMatch(/短縮|合意済み/);
    }
  });

  it('P2: 合意書は条項が重複せず、見出し付きの持ち帰れる内容になる（全面合意の通し）', () => {
    let state = allyBoth(createInitialNemawashiState(sc, allUnlocked()));
    for (const [q, hook, card, policy] of [
      ['c0_eq1', 'c0_mh_eq1_time', 'c0_p_budget', 'c0_eq1_best'],
      ['c0_eq2', 'c0_mh_eq2_leak', 'c0_p_data_mine', 'c0_eq2_best'],
    ] as const) {
      const play = playCardOnExecutive(state, q, hook, card, sc);
      state = resolveExecutiveChoice(play.state, q, policy, sc).state;
    }
    expect(state.agreements).toHaveLength(4);
    const clauses = state.agreements.map((a) => a.clause);
    expect(new Set(clauses).size).toBe(4);
    expect(state.agreements.every((a) => Boolean(a.articleTitle))).toBe(true);
    const titles = state.agreements.map((a) => a.articleTitle);
    expect(new Set(titles).size).toBe(4);
    expect(clauses.join('')).toMatch(/KPI|総対応時間|半減/);
    expect(clauses.join('')).toMatch(/一般社員のアカウント/);
    expect(clauses.join('')).toMatch(/既存FAQ|限定公開/);
    expect(clauses.join('')).toMatch(/停止/);
  });

  it('P2: 用語は案件の役職に合わせる（社長ではなく本部長）。反省コメントに存在しない前提順序が出ない', () => {
    const state = createInitialNemawashiState(sc, allUnlocked());
    const concluded = concludeMeeting(state, sc);
    expect(concluded.executiveResults.every((r) => !r.dialogue.includes('社長'))).toBe(true);
    expect(concluded.executiveResults[0]!.dialogue).toContain('コーポレート本部長');
    const summary = buildNemawashiFinalSummary(concluded, sc, null);
    const r = summary.reflection;
    for (const text of [r.headline, r.whatHappened, r.betterMove, r.whatWorked]) {
      expect(text).not.toContain('社長');
    }
    // 条件付き協力の反省に、設定されていない「先に前提となる相手」が出ない
    const cond = ally(state, IT_ID, 'c0_mh_it_load', 'c0_p_root', 'c0_mc_it_ok');
    const sum2 = buildNemawashiFinalSummary(
      concludeMeeting(cond.state, sc),
      sc,
      null
    );
    expect(JSON.stringify(sum2.reflection)).not.toContain('前提となる相手');
  });

  it('P2: 10秒応用問題は本編の正解文の再選択ではなく、新条件の応用になっている', () => {
    const quiz = config.transferQuiz;
    expect(quiz.choices.filter((c) => c.isCorrect)).toHaveLength(1);
    const mainLabels = [
      ...config.stakeholders.flatMap((s) => s.meeting.choices.map((c) => c.label)),
      ...config.executiveQuestions.flatMap((q) => q.policies.map((p) => p.label)),
    ];
    for (const c of quiz.choices) expect(mainLabels).not.toContain(c.label);
    expect(quiz.prompt).toContain('閲覧');
    expect(quiz.choices.find((c) => c.isCorrect)!.explanation).toContain('閲覧できる');
  });
});


describe('P0-1: 危険案の再確認で、照合不明のとき自動強行しない (case01)', () => {
  /** eq2 で危険案を選び、再確認待ちにした状態（必要証言の取得状況は panels で指定） */
  function dangerPending(panels: Record<string, PanelRevealState>) {
    const state = createInitialNemawashiState(scenario, panels);
    return resolveExecutiveChoice(openExecutiveWithoutEvidence(state, 'c1_eq2', scenario), 'c1_eq2', 'c1_eq2_danger', scenario)
      .state;
  }

  it('必要証言が未取得で「照合」を選んでも、勝手に強行・炎上させず、延期／強行の再選択待ちになる', () => {
    const pending = dangerPending(panelStates([], false));
    expect(pending.pendingRiskRecheckId).toBe('c1_eq2');
    const out = resolveRiskRecheck(pending, 'c1_eq2', 'pause', scenario);
    expect(out.needsDecision).toBe(true);
    expect(out.playerLine).not.toContain('このまま進めさせてください');
    expect(out.state.unverifiedRiskRecheckId).toBe('c1_eq2');
    expect(out.state.pendingRiskRecheckId).toBe('c1_eq2');
    const r = out.state.executiveResults.find((x) => x.questionId === 'c1_eq2')!;
    expect(r.riskRecheck).toBeUndefined();
    expect(r.score).toBe(0);
    expect(out.state.agreements).toEqual(pending.agreements);
  });

  it('照合不明のあと「延期」を選べば炎上せず、追加調査止まりで決着する', () => {
    const unverified = resolveRiskRecheck(dangerPending(panelStates([], false)), 'c1_eq2', 'pause', scenario).state;
    const out = resolveRiskRecheck(unverified, 'c1_eq2', 'defer', scenario);
    expect(out.needsDecision).toBeUndefined();
    expect(out.result.riskRecheck?.outcome).toBe('avoided');
    expect(out.result.riskRecheck?.choiceId).toBe('defer');
    expect(out.result.scopeKind).toBe('investigation');
    expect(out.result.grade).toBe('conditional_pass');
    expect(out.state.pendingRiskRecheckId).toBeUndefined();
    expect(out.state.unverifiedRiskRecheckId).toBeUndefined();
    expect(out.state.executiveResults.some((x) => x.riskRecheck?.outcome === 'burned')).toBe(false);
  });

  it('照合不明のあと「強行」を選んだときだけ炎上する', () => {
    const unverified = resolveRiskRecheck(dangerPending(panelStates([], false)), 'c1_eq2', 'pause', scenario).state;
    const out = resolveRiskRecheck(unverified, 'c1_eq2', 'force', scenario);
    expect(out.result.riskRecheck?.outcome).toBe('burned');
    expect(out.result.riskRecheck?.choiceId).toBe('force');
    expect(out.result.grade).toBe('fail');
    expect(out.state.unverifiedRiskRecheckId).toBeUndefined();
  });

  it('defer / force は照合不明の再選択待ちでなければ選べない', () => {
    const pending = dangerPending(panelStates([], false));
    expect(() => resolveRiskRecheck(pending, 'c1_eq2', 'defer', scenario)).toThrow();
    expect(() => resolveRiskRecheck(pending, 'c1_eq2', 'force', scenario)).toThrow();
  });

  it('必要証言が取得済みなら、従来どおり照合1手で取り下げ（avoided）できる', () => {
    const out = resolveRiskRecheck(dangerPending(panelStates()), 'c1_eq2', 'pause', scenario);
    expect(out.needsDecision).toBeUndefined();
    expect(out.result.riskRecheck?.outcome).toBe('avoided');
    expect(out.result.riskRecheck?.choiceId).toBe('pause');
  });

  it('再選択に答えないまま決裁を仰いだら、未確認の強行として炎上扱い', () => {
    const unverified = resolveRiskRecheck(dangerPending(panelStates([], false)), 'c1_eq2', 'pause', scenario).state;
    const concluded = concludeMeeting(unverified, scenario);
    expect(concluded.executiveResults.find((x) => x.questionId === 'c1_eq2')?.riskRecheck?.outcome).toBe('burned');
  });
});

describe('P1-4: 決裁で根拠を1枚も提示していなければ B 以上（修了）にしない (case01)', () => {
  it('根拠ゼロで全問を終えても、承認・限定試行にならずランクは C 以下', () => {
    let state = allyEveryone(createInitialNemawashiState(scenario, panelStates()));
    for (const [q, p] of [
      ['c1_eq1', 'c1_eq1_best'],
      ['c1_eq2', 'c1_eq2_best'],
      ['c1_eq3', 'c1_eq3_best'],
    ] as const) {
      state = resolveExecutiveChoice(openExecutiveWithoutEvidence(state, q, scenario), q, p, scenario).state;
    }
    expect(state.executiveResults.every((r) => r.evidenceIds.length === 0)).toBe(true);
    const summary = buildNemawashiFinalSummary(concludeMeeting(state, scenario), scenario, null);
    expect(['approved', 'limited_pilot']).not.toContain(summary.decision);
    expect(['S', 'A', 'B']).not.toContain(summary.rank);
  });
});
