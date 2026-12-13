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
  it('case01 は proceedToProposal で nemawashi → executive_boss → 3問完了でサマリー＆進捗反映', () => {
    startCase01();
    useGameStore.getState().proceedToProposal();
    let state = useGameStore.getState();
    expect(state.phase).toBe('nemawashi');
    expect(state.nemawashi).not.toBeNull();

    state.proceedToExecutiveBoss();
    expect(useGameStore.getState().phase).toBe('executive_boss');

    const config = SCENARIOS_BY_ID[SCENARIO_ID]!.nemawashi!;
    const expBefore = useProgressStore.getState().exp;
    for (const q of config.executiveQuestions) {
      const res = useGameStore.getState().submitExecutiveAnswer(q.id, q.policies[0]!.id, []);
      expect(res).not.toBeNull();
    }
    state = useGameStore.getState();
    expect(state.nemawashiSummary).not.toBeNull();
    expect(state.result?.scenarioId).toBe(SCENARIO_ID);
    expect(useProgressStore.getState().exp).toBeGreaterThan(expBefore);
    // 回答済み質問への再送は無視される
    const q1 = config.executiveQuestions[0]!;
    expect(useGameStore.getState().submitExecutiveAnswer(q1.id, q1.policies[0]!.id, [])).toBeNull();

    state.returnToTitle();
    expect(useGameStore.getState().nemawashi).toBeNull();
    expect(useGameStore.getState().nemawashiSummary).toBeNull();
  });

  it('nemawashi 未定義の案件は従来どおり proposal へ進む', () => {
    useProgressStore.getState().resetProgress();
    const id = 'case00_tutorial';
    const game = useGameStore.getState();
    game.returnToTitle();
    game.selectScenario(id);
    useGameStore.getState().startHearing(useProgressStore.getState().getStageDeck(id));
    useGameStore.getState().proceedToProposal();
    const state = useGameStore.getState();
    expect(SCENARIOS_BY_ID[id]!.nemawashi).toBeUndefined();
    expect(state.phase).toBe('proposal');
    expect(state.nemawashi).toBeNull();
  });
});
