import { describe, expect, it } from 'vitest';
import { CASE_00_TUTORIAL_SCENARIO as CASE_00_SCENARIO } from '@/data/cases/case00_tutorial';
import { CASE_01_SCENARIO as scenario } from '@/data/cases/case01';
import {
  answerExecutiveQuestion,
  buildNemawashiFinalSummary,
  concludeMeeting,
  createInitialNemawashiState,
  getMeetingStance,
  getRecommendedMeetingCards,
  listMeetingCardIds,
  MAX_MEETING_CANDIDATES,
  MIN_MEETING_CANDIDATES,
  openExecutiveWithoutEvidence,
  playCardOnExecutive,
  playCardOnStakeholder,
  previewApprovalPercent,
  recoverPanelInNemawashi,
  resolveExecutiveChoice,
  resolveStakeholderChoice,
  visitStakeholder,
} from '@/engine';
import type { NemawashiSessionState, PanelRevealState } from '@/types';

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
    expect(results[0]?.dialogue).toContain('お墨付き合体');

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
    expect(summary.rank).not.toBe('F');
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
  vetKnow: 'c1_mh_vet_know',
  vetInput: 'c1_mh_vet_input',
  itOps: 'c1_mh_it_ops',
  itData: 'c1_mh_it_data',
  salesStart: 'c1_mh_sales_start',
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
  const play = playCardOnStakeholder(state, id, hookId, cardId, scenario);
  expect(play.outcome).toBe('hit');
  return resolveStakeholderChoice(play.state, id, choiceId, scenario);
}

function allyEveryone(state: NemawashiSessionState): NemawashiSessionState {
  let s = persuade(state, VETERAN, HOOK.vetKnow, 'c1_p_field_mine', 'c1_mc_vet_best').state;
  s = persuade(s, IT, HOOK.itOps, 'c1_en_veteran', 'c1_mc_it_best').state;
  s = persuade(s, SALES, HOOK.salesStart, 'c1_p_root', 'c1_mc_sales_best').state;
  return s;
}

describe('最終決裁会議 (case01)', () => {
  it('部長3名を寝返らせてお墨付きを獲得 → 社長3懸念で合体技が連発し承認＆Sランク', () => {
    let state = createInitialNemawashiState(scenario, panelStates());
    expect(['veteran', 'it', 'sales'].map((_, i) => getMeetingStance(state, [VETERAN, IT, SALES][i]!))).toEqual([
      'oppose',
      'oppose',
      'oppose',
    ]);

    const vet = persuade(state, VETERAN, HOOK.vetKnow, 'c1_p_field_mine', 'c1_mc_vet_best');
    expect(vet.status).toBe('allied');
    expect(vet.newEndorsementId).toBe('c1_en_veteran');
    expect(vet.state.softenedIds).toEqual([]);
    expect(listMeetingCardIds(vet.state, scenario)).toContain('c1_en_veteran');
    state = allyEveryone(state);
    expect(Object.values(state.stakeholderStates)).toEqual(['allied', 'allied', 'allied']);
    expect(state.spareActionsLeft).toBe(1);

    const plan: Array<[string, string, string, string, string]> = [
      ['c1_eq1', HOOK.eq1Why, 'c1_en_veteran', 'c1_eq1_best', 'c1_p_root'],
      ['c1_eq2', HOOK.eq2Data, 'c1_en_it', 'c1_eq2_best', 'c1_p_data_mine'],
      ['c1_eq3', HOOK.eq3Stop, 'c1_en_sales', 'c1_eq3_best', 'c1_p_budget'],
    ];
    for (const [q, hook, card, policy] of plan) {
      const play = playCardOnExecutive(state, q, hook, card, scenario);
      expect(play.outcome).toBe('hit');
      expect(play.comboTriggered).toBe(true);
      expect(play.interrupted).toBe(false);
      expect(play.comboLine).toContain('お墨付き合体');
      const out = resolveExecutiveChoice(play.state, q, policy, scenario);
      expect(out.result.grade).toBe('perfect');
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
    expect(play.comboTriggered).toBe(false);
    expect(play.coaching).toContain('鈴木課長');

    const out = resolveExecutiveChoice(play.state, 'c1_eq1', 'c1_eq1_best', scenario);
    expect(out.result.grade).toBe('conditional_pass');
    expect(out.result.score).toBeLessThan(80);
    expect(out.result.coaching).toContain('鈴木課長');
  });

  it('先に部長を味方にしてから挑めば、同じ根拠でも横槍なしで good になる', () => {
    let state = createInitialNemawashiState(scenario, panelStates());
    state = persuade(state, VETERAN, HOOK.vetInput, 'c1_p_root', 'c1_mc_vet_best').state;
    // c1_p_root だけでは必要パネル(field_mine)を満たすので allied
    expect(state.stakeholderStates[VETERAN]).toBe('allied');
    const play = playCardOnExecutive(state, 'c1_eq1', HOOK.eq1Why, 'c1_p_root', scenario);
    expect(play.interrupted).toBe(false);
    const out = resolveExecutiveChoice(play.state, 'c1_eq1', 'c1_eq1_best', scenario);
    expect(out.result.grade).toBe('good');
  });

  it('ズレたカードは軟化せず、相手が自然に返して理由のコーチングが付く（手詰まりにならない）', () => {
    const state = createInitialNemawashiState(scenario, panelStates());
    const miss = playCardOnStakeholder(state, VETERAN, HOOK.vetKnow, 'c1_p_metric', scenario);
    expect(miss.outcome).toBe('miss');
    expect(miss.reaction).toContain('そこじゃない');
    expect(miss.coaching.length).toBeGreaterThan(10);
    expect(miss.state).toBe(state);
    expect(miss.state.softenedIds).toEqual([]);
    // 続けて正しいカードで切り返せる
    const hit = playCardOnStakeholder(miss.state, VETERAN, HOOK.vetKnow, 'c1_p_field_mine', scenario);
    expect(hit.outcome).toBe('hit');
    expect(hit.state.softenedIds).toEqual([VETERAN]);
    // 軟化中に重ねてぶつけることはできない
    expect(
      playCardOnStakeholder(hit.state, VETERAN, HOOK.vetInput, 'c1_p_root', scenario).outcome
    ).toBe('rejected');
  });

  it('3択: ok は条件付き、bad は保留。再挑戦は予備1手を消費し、味方に昇格できる', () => {
    let state = createInitialNemawashiState(scenario, panelStates());
    const ok = persuade(state, VETERAN, HOOK.vetKnow, 'c1_p_field_mine', 'c1_mc_vet_ok');
    expect(ok.status).toBe('conditional');
    expect(getMeetingStance(ok.state, VETERAN)).toBe('wait');
    expect(ok.state.endorsements[0]?.conditional).toBe(true);
    expect(ok.state.spareActionsLeft).toBe(1);

    const retry = persuade(ok.state, VETERAN, HOOK.vetKnow, 'c1_p_field_mine', 'c1_mc_vet_best');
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
    // 必要パネル(metric)が欠けているので、best でも条件付きに留まる
    const r = persuade(state, SALES, HOOK.salesStart, 'c1_p_root', 'c1_mc_sales_best');
    expect(r.status).toBe('conditional');
    expect(r.missingPanelIds).toEqual(['c1_p_metric']);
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
    expect(summary.rank).not.toBe('F');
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
    state = playCardOnExecutive(state, 'c1_eq1', HOOK.eq1Why, 'c1_en_veteran', scenario).state;
    const third = playCardOnExecutive(state, 'c1_eq1', HOOK.eq1Why, 'c1_p_metric', scenario);
    expect(third.outcome).toBe('rejected');
    const out = resolveExecutiveChoice(state, 'c1_eq1', 'c1_eq1_best', scenario);
    expect(out.result.grade).toBe('perfect');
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

  it('通し: 高橋→中村を味方にし、本部長2懸念で合体技が連発して承認＆Sランク', () => {
    let state = createInitialNemawashiState(sc, allUnlocked());

    for (const [id, hook, card, choice] of [
      [IT_ID, 'c0_mh_it_load', 'c0_p_root', 'c0_mc_it_best'],
      [HR_ID, 'c0_mh_hr_pdf', 'c0_p_data_mine', 'c0_mc_hr_best'],
    ] as const) {
      const play = playCardOnStakeholder(state, id, hook, card, sc);
      expect(play.outcome).toBe('hit');
      const act = resolveStakeholderChoice(play.state, id, choice, sc);
      expect(act.status).toBe('allied');
      state = act.state;
    }
    expect(listMeetingCardIds(state, sc)).toEqual(
      expect.arrayContaining(['c0_en_it', 'c0_en_hr'])
    );

    // [質問, 合体技のお墨付き×語句, 根拠の事実パネル×語句, 方針]
    for (const [q, combo, fact, policy] of [
      ['c0_eq1', ['c0_mh_eq1_time', 'c0_en_it'], ['c0_mh_eq1_time', 'c0_p_budget'], 'c0_eq1_best'],
      ['c0_eq2', ['c0_mh_eq2_owner', 'c0_en_hr'], ['c0_mh_eq2_leak', 'c0_p_data_mine'], 'c0_eq2_best'],
    ] as const) {
      const play = playCardOnExecutive(state, q, combo[0], combo[1], sc);
      expect(play.outcome).toBe('hit');
      expect(play.interrupted).toBe(false);
      expect(play.comboTriggered).toBe(true);
      const withPanel = playCardOnExecutive(play.state, q, fact[0], fact[1], sc);
      expect(withPanel.outcome).toBe('hit');
      const out = resolveExecutiveChoice(withPanel.state, q, policy, sc);
      expect(out.result.grade).toBe('perfect');
      state = out.state;
    }
    expect(previewApprovalPercent(state, sc)).toBe(100);
    const summary = buildNemawashiFinalSummary(concludeMeeting(state, sc), sc, null);
    expect(summary.decision).toBe('approved');
    expect(summary.rank).toBe('S');
    expect(summary.comboCount).toBe(2);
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
