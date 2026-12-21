import { beforeEach, describe, expect, it } from 'vitest';
import { APP_META } from '@/config/appMeta';
import { LEVEL_RULES, SCENARIOS_BY_ID, getScenarioCards } from '@/data';
import { PROGRESS_SCHEMA_VERSION } from '@/types';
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

describe('useProgressStore: 案件の全カード持ち込み（ADR-0016）', () => {
  beforeEach(() => useProgressStore.getState().resetProgress());

  it('レベルに関係なく、案件の全カードを持ち込む', () => {
    const scenario = SCENARIOS_BY_ID[SCENARIO_ID]!;
    const all = getScenarioCards(scenario).map((c) => c.id);
    expect(useProgressStore.getState().getStageDeck(SCENARIO_ID)).toEqual(all);
    useProgressStore.setState({ level: 5, exp: 999 });
    expect(useProgressStore.getState().getStageDeck(SCENARIO_ID)).toEqual(all);
  });

  it('レベルアップしても EXP・称号・記録だけが更新され、カード解放やデッキ枠の変化はない', () => {
    const before = useProgressStore.getState().getStageDeck(SCENARIO_ID);
    useProgressStore.getState().applyEvaluationResult({
      scenarioId: SCENARIO_ID,
      rank: 'A',
      totalScore: 80,
      cleared: true,
      axes: { discovery: 80, landmineAvoidance: 80, proposalQuality: 80, persuasion: 80 },
      unlockedPanelIds: [],
      missedLandmineIds: [],
      triggeredBurnouts: [],
      proposalEvaluation: {} as never,
      objectionResults: [],
      expGained: LEVEL_RULES[1]!.requiredExp,
      previousLevel: 1,
      newLevel: 2,
      newlyUnlockedCardIds: [],
      previousDeckCapacity: 6,
      newDeckCapacity: 6,
    });
    const after = useProgressStore.getState();
    expect(after.level).toBe(2);
    expect(after.stageRecords[SCENARIO_ID]?.attempts).toBe(1);
    expect(after.getStageDeck(SCENARIO_ID)).toEqual(before);
  });

  it('旧セーブ（デッキ編成・解放状態あり）を復元しても落ちず、EXP・記録は保持される', async () => {
    const key = APP_META.storageKey;
    const legacy = {
      state: {
        schemaVersion: PROGRESS_SCHEMA_VERSION,
        level: 3,
        exp: 210,
        deckCapacity: 8,
        unlockedCardIds: ['card_concrete', 'removed_old_card'],
        deckCardIds: ['card_concrete', 'removed_old_card'],
        stageDecks: { [SCENARIO_ID]: ['card_concrete'], gone_case: ['x'] },
        stageRecords: {
          [SCENARIO_ID]: {
            bestRank: 'B',
            bestScore: 60,
            attempts: 2,
            cleared: true,
            discoveredPanelIds: [],
            triggeredBurnoutIds: [],
            lastPlayedAt: '2026-12-01T00:00:00.000Z',
          },
        },
        settings: { muted: true, textSpeed: 'fast' },
      },
      version: 0,
    };
    useProgressStore.persist.setOptions({
      storage: {
        getItem: () => legacy as never,
        setItem: () => {},
        removeItem: () => {},
      },
    });
    await useProgressStore.persist.rehydrate();
    const p = useProgressStore.getState();
    expect(p.exp).toBe(210);
    expect(p.level).toBe(3);
    expect(p.stageRecords[SCENARIO_ID]?.attempts).toBe(2);
    expect(p.settings.textSpeed).toBe('fast');
    expect(p.getStageDeck(SCENARIO_ID)).toEqual(
      getScenarioCards(SCENARIOS_BY_ID[SCENARIO_ID]!).map((c) => c.id)
    );
    expect(key.length).toBeGreaterThan(0);
  });
});

describe('useGameStore: 手札常時オープン・ひらめき・聞き方3択・割り込み', () => {
  it('開始時は inspireWhen なしの6枚が常時手札に並び、ひらめき待ちのカードは待機。手札にないカードは使えない', async () => {
    const game = startCase01();
    const hearing = game.hearing!;
    const scenario = SCENARIOS_BY_ID[SCENARIO_ID]!;
    const inspireIds = scenario.caseCards.filter((c) => c.inspireWhen).map((c) => c.id);
    expect(hearing.handCardIds).toHaveLength(6);
    expect([...hearing.reserveCardIds].sort()).toEqual([...inspireIds].sort());
    expect(await useGameStore.getState().playHearingCard('no_such_card')).toBeNull();
  });

  it('ひらめき条件付きの特化カードは待機し、条件達成のターンで💡ひらめいて手札へ追加される', async () => {
    useProgressStore.getState().resetProgress();
    const scenario = SCENARIOS_BY_ID[SCENARIO_ID]!;
    const allIds = getScenarioCards(scenario).map((c) => c.id);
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

  it('retryFromExecutiveBoss: 仲間集めの成果を保ったまま決裁バトルを最初からやり直し、再度リザルトまで完了できる', () => {
    startCase01();
    useGameStore.getState().proceedToProposal();
    const config = SCENARIOS_BY_ID[SCENARIO_ID]!.nemawashi!;
    const q1 = config.executiveQuestions[0]!;
    useGameStore.getState().openExecutiveFloor(q1.id);
    const beforeBoss = structuredClone(useGameStore.getState().nemawashi!);
    useGameStore.getState().startExecutiveBattle();
    expect(useGameStore.getState().executiveBossCheckpoint).toEqual(beforeBoss);
    useGameStore.getState().finishMeeting();
    expect(useGameStore.getState().phase).toBe('executive_result');

    useGameStore.getState().retryFromExecutiveBoss();
    const state = useGameStore.getState();
    expect(state.phase).toBe('executive_boss');
    expect(state.result).toBeNull();
    expect(state.nemawashiSummary).toBeNull();
    expect(state.nemawashi).toEqual(beforeBoss);
    expect(state.nemawashi).not.toBe(state.executiveBossCheckpoint);
    expect(state.nemawashi!.executiveResults).toHaveLength(0);
    expect(state.nemawashi!.softenedIds).toContain(q1.id);

    useGameStore.getState().finishMeeting();
    expect(useGameStore.getState().phase).toBe('executive_result');
    expect(useGameStore.getState().nemawashiSummary).not.toBeNull();
    // 2回目でもチェックポイントは残り、再度やり直せる
    expect(useGameStore.getState().executiveBossCheckpoint).toEqual(beforeBoss);
  });

  it('retryFromNemawashi: 聞き込みの引き継ぎ状態を保ったまま仲間集めを最初からやり直せる', () => {
    startCase01();
    useGameStore.getState().proceedToProposal();
    const atStart = structuredClone(useGameStore.getState().nemawashi!);
    expect(useGameStore.getState().nemawashiCheckpoint).toEqual(atStart);
    const q1 = SCENARIOS_BY_ID[SCENARIO_ID]!.nemawashi!.executiveQuestions[0]!;
    useGameStore.getState().openExecutiveFloor(q1.id);
    useGameStore.getState().startExecutiveBattle();
    useGameStore.getState().finishMeeting();
    expect(useGameStore.getState().phase).toBe('executive_result');

    useGameStore.getState().retryFromNemawashi();
    let state = useGameStore.getState();
    expect(state.phase).toBe('nemawashi');
    expect(state.result).toBeNull();
    expect(state.nemawashiSummary).toBeNull();
    expect(state.nemawashi).toEqual(atStart);
    expect(state.executiveBossCheckpoint).toBeNull();

    useGameStore.getState().startExecutiveBattle();
    useGameStore.getState().finishMeeting();
    state = useGameStore.getState();
    expect(state.phase).toBe('executive_result');

    // 通常の最初からやり直し・タイトルでは両チェックポイントがクリアされる
    state.retryCurrentScenario();
    expect(useGameStore.getState().nemawashiCheckpoint).toBeNull();
    expect(useGameStore.getState().executiveBossCheckpoint).toBeNull();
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
