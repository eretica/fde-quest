import { beforeEach, describe, expect, it } from 'vitest';
import { LEVEL_RULES, SCENARIOS_BY_ID, getUnlockedScenarioCards } from '@/data';
import { useGameStore, useProgressStore } from '@/store';

const SCENARIO_ID = 'case01';

function startCase01() {
  useProgressStore.getState().resetProgress();
  const game = useGameStore.getState();
  game.returnToTitle();
  game.selectScenario(SCENARIO_ID);
  useGameStore.getState().startHearing(useProgressStore.getState().getStageDeck(SCENARIO_ID));
  return useGameStore.getState();
}

describe('useProgressStore: 厳選デッキ枠＆仮説プリセット', () => {
  beforeEach(() => useProgressStore.getState().resetProgress());

  it('Lv1 のデッキ枠は6枚（LEVEL_RULES準拠）で、初期編成も枠内', () => {
    expect(LEVEL_RULES.map((r) => r.deckCapacity)).toEqual([6, 7, 8, 9, 10]);
    const progress = useProgressStore.getState();
    expect(progress.deckCapacity).toBe(6);
    expect(progress.getStageDeck(SCENARIO_ID).length).toBeLessThanOrEqual(6);
  });

  it('autoBuildStageDeck は preset ごとに枠内で編成し、重視カテゴリが変わる', () => {
    useProgressStore.setState({ level: 5, deckCapacity: 8 });
    const scenario = SCENARIOS_BY_ID[SCENARIO_ID]!;
    const pool = Object.fromEntries(
      getUnlockedScenarioCards(scenario, 5).map((c) => [c.id, c])
    );
    const countCat = (ids: string[], cats: string[]) =>
      ids.filter((id) => cats.includes(pool[id]!.category)).length;

    const store = useProgressStore.getState();
    store.autoBuildStageDeck(SCENARIO_ID);
    const balanced = useProgressStore.getState().stageDecks[SCENARIO_ID]!;
    useProgressStore.getState().autoBuildStageDeck(SCENARIO_ID, 'tech_data');
    const tech = useProgressStore.getState().stageDecks[SCENARIO_ID]!;
    useProgressStore.getState().autoBuildStageDeck(SCENARIO_ID, 'org_field');
    const org = useProgressStore.getState().stageDecks[SCENARIO_ID]!;

    for (const deck of [balanced, tech, org]) {
      expect(deck.length).toBe(8);
      expect(new Set(deck).size).toBe(8);
    }
    expect(countCat(tech, ['tech_constraint', 'hypothesis'])).toBeGreaterThanOrEqual(
      countCat(org, ['tech_constraint', 'hypothesis'])
    );
    expect(countCat(org, ['probe', 'rapport_struct'])).toBeGreaterThanOrEqual(
      countCat(tech, ['probe', 'rapport_struct'])
    );
  });
});

describe('useGameStore: 手札常時オープン・ひらめき・聞き方3択・割り込み', () => {
  it('開始時は Lv1 の基礎6枚が常時手札に並び、待機カードはなし。手札にないカードは使えない', async () => {
    const game = startCase01();
    const hearing = game.hearing!;
    expect(hearing.handCardIds).toHaveLength(6);
    expect(hearing.reserveCardIds).toHaveLength(0);
    expect(await useGameStore.getState().playHearingCard('no_such_card')).toBeNull();
  });

  it('Lv3 の特化カードは待機し、条件達成のターンで💡ひらめいて手札へ追加される', async () => {
    useProgressStore.getState().resetProgress();
    const scenario = SCENARIOS_BY_ID[SCENARIO_ID]!;
    const allIds = getUnlockedScenarioCards(scenario, 5).map((c) => c.id);
    const game = useGameStore.getState();
    game.returnToTitle();
    game.selectScenario(SCENARIO_ID);
    useGameStore.getState().startHearing(allIds);

    const initial = useGameStore.getState().hearing!;
    const inspireIds = scenario.caseCards.filter((c) => c.inspireWhen).map((c) => c.id);
    expect(inspireIds.length).toBeGreaterThan(0);
    for (const id of inspireIds) {
      expect(initial.handCardIds).not.toContain(id);
      expect(initial.reserveCardIds).toContain(id);
    }

    // 「見積が大変」への具体化で c1_p_root が hinted → c01_field_trace がひらめく
    const stmt = scenario.statements.find((s) => s.initiallyVisible && s.targets.some((t) => t.id === 'c1_t1'))!;
    const outcome = await useGameStore
      .getState()
      .playHearingCard('card_concrete', stmt.id, 'c1_t1');
    expect(outcome?.inspiredCardIds.length).toBeGreaterThan(0);
    const after = useGameStore.getState().hearing!;
    for (const id of outcome!.inspiredCardIds) {
      expect(after.handCardIds).toContain(id);
      expect(after.reserveCardIds).not.toContain(id);
    }
    // 使ったカードも手札に残る（常時オープン）
    expect(after.handCardIds).toContain('card_concrete');
  });

  it('聞き方3択: questionChoiceId が playerQuestion・評価に反映される', async () => {
    startCase01();
    const scenario = SCENARIOS_BY_ID[SCENARIO_ID]!;
    const stmt = scenario.statements.find((s) => s.targets.some((t) => t.id === 'c1_t1'))!;
    const target = stmt.targets.find((t) => t.id === 'c1_t1')!;
    const best = target.questionChoices!.card_concrete!.find((c) => c.grade === 'best')!;
    const outcome = await useGameStore
      .getState()
      .playHearingCard('card_concrete', stmt.id, target.id, best.id);
    expect(outcome?.playerQuestion).toBe(best.utterance);
    expect(outcome?.questionChoiceGrade).toBe('best');
  });

  it('resolveInterruptChoice: 結果反映＋pendingクリア。信頼0なら打ち切り（結果画面へ）', () => {
    startCase01();
    const scenario = SCENARIOS_BY_ID[SCENARIO_ID]!;
    const event = scenario.interruptEvent!;
    const hearing = useGameStore.getState().hearing!;

    useGameStore.setState({ hearing: { ...hearing, pendingInterrupt: event, remainingAp: 5 } });
    const best = event.choices.find((c) => c.grade === 'best')!;
    const res = useGameStore.getState().resolveInterruptChoice(best.id);
    const afterBest = useGameStore.getState().hearing!;
    expect(res?.grade).toBe('best');
    expect(afterBest.pendingInterrupt).toBeNull();
    expect(afterBest.interruptResolved).toBe(true);
    expect(afterBest.remainingAp).toBe(6);
    expect(useGameStore.getState().phase).toBe('hearing');

    const bad = event.choices.find((c) => c.grade === 'bad')!;
    useGameStore.setState({
      hearing: { ...afterBest, pendingInterrupt: event, interruptResolved: false, trust: 1 },
    });
    useGameStore.getState().resolveInterruptChoice(bad.id);
    expect(useGameStore.getState().phase).toBe('result');
    expect(useGameStore.getState().result?.abortedReason).toBe('trust_depleted');
  });
});

describe('useGameStore: 根回し＆社長ボス戦フロー（scenario.nemawashi あり案件のみ）', () => {
  it('case01 は proceedToProposal で最終決裁会議へ → 決着後 finishMeeting でサマリー＆進捗反映', () => {
    startCase01();
    useGameStore.getState().proceedToProposal();
    let state = useGameStore.getState();
    expect(state.phase).toBe('nemawashi');
    expect(state.nemawashi).not.toBeNull();

    const config = SCENARIOS_BY_ID[SCENARIO_ID]!.nemawashi!;
    const expBefore = useProgressStore.getState().exp;

    // 社長の第1問: 手札なしで未確認を明示して答える → 3択（先頭の方針）
    const q1 = config.executiveQuestions[0]!;
    useGameStore.getState().openExecutiveFloor(q1.id);
    expect(useGameStore.getState().nemawashi!.softenedIds).toContain(q1.id);
    const res = useGameStore.getState().chooseExecutivePolicy(q1.id, q1.policies[0]!.id);
    expect(res).not.toBeNull();
    // 決着済みの質問への再送は無視される
    expect(useGameStore.getState().chooseExecutivePolicy(q1.id, q1.policies[0]!.id)).toBeNull();

    // 仲間集め → 決裁バトルへ進んでから、残りの懸念は未決着のまま最終決裁を仰ぐ（未決着は失敗として埋められる）
    useGameStore.getState().startExecutiveBattle();
    expect(useGameStore.getState().phase).toBe('executive_boss');
    useGameStore.getState().finishMeeting();
    state = useGameStore.getState();
    expect(state.phase).toBe('executive_result');
    expect(state.nemawashiSummary).not.toBeNull();
    expect(state.nemawashi!.executiveResults).toHaveLength(config.executiveQuestions.length);
    expect(state.result?.scenarioId).toBe(SCENARIO_ID);
    expect(useProgressStore.getState().exp).toBeGreaterThan(expBefore);

    // 二重に finishMeeting しても進捗は二重加算されない
    const expAfter = useProgressStore.getState().exp;
    useGameStore.getState().finishMeeting();
    expect(useProgressStore.getState().exp).toBe(expAfter);

    state.returnToTitle();
    expect(useGameStore.getState().nemawashi).toBeNull();
    expect(useGameStore.getState().nemawashiSummary).toBeNull();
  });

  it('決裁会議: 味方の助け舟つき追及→自力の決め手で完全突破 → 合意書がサマリーまで引き継がれる（case00_tutorial）', () => {
    useProgressStore.getState().resetProgress();
    const id = 'case00_tutorial';
    const sc = SCENARIOS_BY_ID[id]!;
    useGameStore.getState().returnToTitle();
    useGameStore.getState().selectScenario(id);
    useGameStore.getState().startHearing(useProgressStore.getState().getStageDeck(id));
    useGameStore.getState().proceedToProposal();
    const initial = useGameStore.getState().nemawashi!;
    useGameStore.setState({
      nemawashi: {
        ...initial,
        panelStates: Object.fromEntries(sc.panels.map((p) => [p.id, 'unlocked' as const])),
      },
    });

    const game = () => useGameStore.getState();
    expect(game().nemawashi!.agreements).toEqual([]);

    // 反対の担当者を説得 → 合意書が1行増える
    const hit = game().playMeetingCard('stakeholder', 'c0_nm_it', 'c0_mh_it_load', 'c0_p_root')!;
    expect(hit.outcome).toBe('hit');
    expect(game().chooseStakeholderPolicy('c0_nm_it', 'c0_mc_it_best')!.status).toBe('allied');
    expect(game().nemawashi!.agreements).toHaveLength(1);

    // 本部長: 事実カード → 追及＋助け舟（自動クリアではない）→ 自力で決め手
    const play = game().playMeetingCard('executive', 'c0_eq1', 'c0_mh_eq1_time', 'c0_p_budget')!;
    expect(play.secondStrike).toBeTruthy();
    expect(play.assist?.stakeholderId).toBe('c0_nm_it');
    expect(game().nemawashi!.executiveResults).toHaveLength(0);
    const result = game().chooseExecutivePolicy('c0_eq1', 'c0_eq1_best')!;
    expect(result.grade).toBe('perfect');
    expect(game().nemawashi!.agreements).toHaveLength(2);

    game().finishMeeting();
    const summary = game().nemawashiSummary!;
    expect(summary.agreements.map((a) => a.sourceId)).toEqual(['c0_nm_it', 'c0_eq1']);
    expect(game().phase).toBe('executive_result');
  });

  it('決裁会議: 語句を選ばず手札から直接出しても、従来と同じ hit/miss と遷移になる（ADR-0014）', () => {
    useProgressStore.getState().resetProgress();
    const id = 'case00_tutorial';
    const sc = SCENARIOS_BY_ID[id]!;
    useGameStore.getState().returnToTitle();
    useGameStore.getState().selectScenario(id);
    useGameStore.getState().startHearing(useProgressStore.getState().getStageDeck(id));
    useGameStore.getState().proceedToProposal();
    const initial = useGameStore.getState().nemawashi!;
    useGameStore.setState({
      nemawashi: {
        ...initial,
        panelStates: Object.fromEntries(sc.panels.map((p) => [p.id, 'unlocked' as const])),
      },
    });
    const game = () => useGameStore.getState();
    const hit = game().playMeetingCardDirect('stakeholder', 'c0_nm_it', 'c0_p_root')!;
    expect(hit.outcome).toBe('hit');
    expect(game().nemawashi!.softenedIds).toContain('c0_nm_it');
    expect(game().nemawashi!.hitHookIds['c0_nm_it']).toEqual(['c0_mh_it_load']);
    expect(game().chooseStakeholderPolicy('c0_nm_it', 'c0_mc_it_best')!.status).toBe('allied');

    const play = game().playMeetingCardDirect('executive', 'c0_eq1', 'c0_p_budget')!;
    expect(play.outcome).toBe('hit');
    expect(play.secondStrike).toBeTruthy();
    expect(game().chooseExecutivePolicy('c0_eq1', 'c0_eq1_best')!.grade).toBe('perfect');
  });

  it('nemawashi 未定義の案件は従来どおり proposal へ進む（全案件が移行済みのため一時的に外して確かめる）', () => {
    useProgressStore.getState().resetProgress();
    const id = 'case02';
    const scenario = SCENARIOS_BY_ID[id]!;
    const saved = scenario.nemawashi;
    delete scenario.nemawashi;
    try {
      const game = useGameStore.getState();
      game.returnToTitle();
      game.selectScenario(id);
      useGameStore.getState().startHearing(useProgressStore.getState().getStageDeck(id));
      useGameStore.getState().proceedToProposal();
      const state = useGameStore.getState();
      expect(state.phase).toBe('proposal');
      expect(state.nemawashi).toBeNull();
    } finally {
      scenario.nemawashi = saved;
    }
  });
});
