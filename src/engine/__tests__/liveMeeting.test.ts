import { describe, expect, it } from 'vitest';
import {
  MEETING_00_HR_ONBOARDING as SCENARIO,
  MEETING_01_UNIV_GRANT_CHECK as STAGE2,
  MEETING_02_EXEC_BUDGET_APPROVAL as STAGE3,
  LIVE_MEETING_SCENARIOS,
  getNextLiveMeetingScenario,
} from '@/data/liveMeetings';
import type {
  LiveMeetingState,
  UtteranceClassification,
} from '@/types';
import {
  advanceMeetingTurn,
  buildLiveMeetingReview,
  classifyRecapOffline,
  classifyUtteranceOffline,
  createInitialLiveMeetingState,
  evaluateOralRecap,
  findNegatedTopicIds,
  handleSilenceTrigger,
  buildTopicHook as buildTutorialHook,
  buildNavigationReply,
  relaxClassificationForLearning as relaxClassificationForTutorial,
  endMeetingWithoutAgreement,
} from '../liveMeetingDirector';
import { listPolicyProblems, resolveLearningPolicy, resolvePersonaBehavior } from '../liveMeetingPolicy';
import { buildLiveBoard, getVerifiedFactIds, LIVE_BOARD_SLOTS } from '../liveMeetingBoard';
import type { LiveMeetingScenario } from '@/types';
import { computeVoiceStyle } from '../voiceStyleEngine';
import { buildHabitRephrases, detectPhraseHabits } from '../phraseHabit';

function say(
  state: LiveMeetingState,
  utterance: string,
  cited?: { lineId: string; text: string }
) {
  const cls = classifyUtteranceOffline(utterance, state, SCENARIO, cited);
  return advanceMeetingTurn(state, cls, SCENARIO);
}

function neutral(): UtteranceClassification {
  return {
    utterance: 'なるほど、そうなんですね。',
    intents: [],
    matchedFactIds: [],
    probedSlipId: null,
    citedLineId: null,
    jargonTerms: [],
  };
}

const SCRIPT = [
  '普段どんな問い合わせが来ていて、月に何件くらいありますか？',
  '情シスの承認やセキュリティ審査は誰が見るのでしょうか？',
  'その業務の流れをもう少し教えてください。',
  '今おっしゃった入社月の金曜に残って手確認する、というところをもう少し聞かせてください。',
  '共有フォルダの規程は、最新版がどれか決まっていますか？',
  'そのフォルダに機密や給与関連の権限が混在していませんか？',
];

function runScript(): LiveMeetingState {
  let state = createInitialLiveMeetingState(SCENARIO);
  for (const u of SCRIPT) state = say(state, u).state;
  return state;
}

describe('liveMeeting Director: 決定論性', () => {
  it('同じ入力列なら状態・イベント・スコアが完全一致する', () => {
    const a = runScript();
    const b = runScript();
    expect(a).toEqual(b);
    expect(buildLiveMeetingReview(a, SCENARIO)).toEqual(
      buildLiveMeetingReview(b, SCENARIO)
    );
  });

  it('未開示事実は allowedFacts に含まれない', () => {
    const state = createInitialLiveMeetingState(SCENARIO);
    const r = say(state, '普段どんな問い合わせが来ていますか？');
    expect(r.allowedFacts.map((f) => f.id)).toEqual(['F-01']);
    expect(r.allowedFacts.some((f) => f.id === 'LM-01' || f.id === 'LN-01')).toBe(false);
  });

  it('前提事実が未開示なら地雷事実 LM-01 は聞いても開示されない', () => {
    const state = createInitialLiveMeetingState(SCENARIO);
    const r = say(state, '機密や給与の権限が混在していませんか？');
    expect(r.state.revealedFactIds).not.toContain('LM-01');
  });

  it('信頼度は 0..100 にクランプされる', () => {
    let state: LiveMeetingState = { ...createInitialLiveMeetingState(SCENARIO), trust: 3 };
    state = say(state, 'RAGとAPIとLLMを入れましょう').state;
    expect(state.trust).toBeGreaterThanOrEqual(0);
    expect(state.trust).toBeLessThanOrEqual(100);
  });
});

describe('liveMeeting Director: 専門用語地雷', () => {
  it('techLiteracy low の相手に RAG/API を振ると use_heavy_jargon 地雷が発火する', () => {
    expect(SCENARIO.persona.techLiteracy).toBe('low');
    const state = createInitialLiveMeetingState(SCENARIO);
    const cls = classifyUtteranceOffline(
      'RAGとAPIを組み合わせて、問い合わせを自動化しましょう',
      state,
      SCENARIO
    );
    expect(cls.intents).toContain('use_heavy_jargon');
    const r = advanceMeetingTurn(state, cls, SCENARIO);
    expect(r.event.landmineIds).toContain('landmine_jargon');
    expect(r.event.trustDelta).toBe(-6);
    expect(r.event.revealedFactIds).toEqual([]);
  });

  it('噛み砕いた説明なら地雷ではなく translate_jargon になる', () => {
    const state = createInitialLiveMeetingState(SCENARIO);
    const cls = classifyUtteranceOffline(
      'RAGとは、つまり社内資料を探して答えてくれる仕組みのことです',
      state,
      SCENARIO
    );
    expect(cls.intents).toContain('translate_jargon');
    expect(cls.intents).not.toContain('use_heavy_jargon');
  });
});

describe('liveMeeting Director: ポロッと伏線', () => {
  it('規定ターンで伏線が発生し、直後の掘り下げで即回収・潜在ニーズが開示される', () => {
    let state = createInitialLiveMeetingState(SCENARIO);
    state = say(state, SCRIPT[0]!).state;
    state = say(state, SCRIPT[1]!).state;
    const t3 = say(state, SCRIPT[2]!);
    expect(t3.event.firedSlipIds).toEqual(['slip_friday_solo']);
    expect(t3.firedSlips[0]?.linksFactId).toBe('LN-01');
    expect(t3.allowedFacts.some((f) => f.id === 'LN-01')).toBe(false);

    const t4 = say(t3.state, SCRIPT[3]!);
    expect(t4.event.recoveredSlipIds).toEqual(['slip_friday_solo']);
    expect(t4.event.immediateSlipIds).toEqual(['slip_friday_solo']);
    expect(t4.event.revealedFactIds).toContain('LN-01');
    expect(t4.event.trustDelta).toBeGreaterThan(8);
  });

  it('猶予ターンを超えると missed になり、以後は回収できない', () => {
    let state = createInitialLiveMeetingState(SCENARIO);
    state = advanceMeetingTurn(state, neutral(), SCENARIO).state;
    state = advanceMeetingTurn(state, neutral(), SCENARIO).state;
    const t3 = advanceMeetingTurn(state, neutral(), SCENARIO);
    expect(t3.event.firedSlipIds).toEqual(['slip_friday_solo']);
    state = t3.state;
    state = advanceMeetingTurn(state, neutral(), SCENARIO).state; // T4
    state = advanceMeetingTurn(state, neutral(), SCENARIO).state; // T5
    const t6 = advanceMeetingTurn(state, neutral(), SCENARIO);
    expect(t6.event.missedSlipIds).toEqual(['slip_friday_solo']);
    expect(t6.state.slips.find((s) => s.slipId === 'slip_friday_solo')?.status).toBe('missed');

    const late = say(t6.state, SCRIPT[3]!);
    expect(late.event.recoveredSlipIds).toEqual([]);
  });

  it('猶予ターン最終日の掘り下げでも回収は成立する（即回収ではない）', () => {
    let state = createInitialLiveMeetingState(SCENARIO);
    for (let i = 0; i < 3; i += 1) {
      state = advanceMeetingTurn(state, neutral(), SCENARIO).state;
    }
    state = advanceMeetingTurn(state, neutral(), SCENARIO).state; // T4
    state = advanceMeetingTurn(state, neutral(), SCENARIO).state; // T5
    const t6 = say(state, '金曜に残って手確認するという点を詳しく教えてください');
    expect(t6.event.recoveredSlipIds).toEqual(['slip_friday_solo']);
    expect(t6.event.immediateSlipIds).toEqual([]);
    expect(t6.event.missedSlipIds).toEqual([]);
  });

  it('C-01 開示後に共有フォルダ伏線が発生する', () => {
    const state = createInitialLiveMeetingState(SCENARIO);
    const r = say(state, '規程の共有フォルダは最新版がどれか決まっていますか？');
    expect(r.event.revealedFactIds).toContain('C-01');
    expect(r.event.firedSlipIds).toEqual(['slip_folder_mix']);
  });
});

describe('liveMeeting Director: 沈黙', () => {
  it('未発火の伏線 → 逆質問 の順に決定論的に返す', () => {
    const state = createInitialLiveMeetingState(SCENARIO);
    const a = handleSilenceTrigger(state, SCENARIO);
    expect(a.kind).toBe('slip');
    expect(a.slipId).toBe('slip_friday_solo');
    // after_fact 伏線は前提事実（C-01）が未開示の間は沈黙でも出さない
    const b = handleSilenceTrigger(a.state, SCENARIO);
    expect(b.kind).toBe('counter_question');
    const c = handleSilenceTrigger(b.state, SCENARIO);
    expect(c.kind).toBe('counter_question');
    expect(c.text).not.toBe(b.text);
    expect(handleSilenceTrigger(state, SCENARIO)).toEqual(a);
  });
});

describe('liveMeeting Director: 早計な約束・口頭リキャップ', () => {
  it('権限分離・情シス確認前の全自動約束は信頼-10の地雷', () => {
    const state = createInitialLiveMeetingState(SCENARIO);
    const r = say(state, '来月までに全自動のAIチャットを入れます！');
    expect(r.event.landmineIds).toContain('landmine_overpromise');
    expect(r.event.trustDelta).toBe(-10);
  });

  const BAD_RECAP =
    '整理します。主課題は問い合わせが佐藤さんに集中して繁忙期に休めない属人化です。初期スコープはまず給与・経費・有給の定型質問です。情シスの審査と権限は未確認です。来週の情シス同席が次の一歩です。来月までに全自動のAIチャットを入れます。';
  const FIXED_RECAP =
    '整理し直します。主課題は問い合わせが佐藤さんに集中して繁忙期に休めない属人化です。初期スコープはまず給与・経費・有給の定型質問です。情シスの審査と権限は未確認なので、来月までの導入はお約束できません。来週の情シス同席が次の一歩です。';

  it('NG約束があると異議、修正リキャップで合意し、決定的な3場面が生成される', () => {
    const state = runScript();

    const badCls = classifyRecapOffline(BAD_RECAP, SCENARIO);
    expect(badCls.violatedPromises).toHaveLength(1);
    const bad = evaluateOralRecap(state, badCls, SCENARIO);
    expect(bad.agreed).toBe(false);
    expect(bad.objectionPoints.length).toBeGreaterThan(0);
    expect(bad.state.status).toBe('active');
    expect(bad.state.agreement).toBeNull();

    const fixedCls = classifyRecapOffline(FIXED_RECAP, SCENARIO);
    expect(fixedCls.violatedPromises).toEqual([]);
    expect(fixedCls.coveredTopicIds.length).toBeGreaterThanOrEqual(3);
    const ok = evaluateOralRecap(bad.state, fixedCls, SCENARIO);
    expect(ok.agreed).toBe(true);
    expect(ok.state.status).toBe('agreed');
    expect(ok.agreement?.correctedAfterObjection).toBe(true);
    expect(ok.agreement?.summaryLines.length).toBeGreaterThanOrEqual(3);

    const review = buildLiveMeetingReview(ok.state, SCENARIO);
    expect(review.scenes.map((s) => s.kind)).toEqual([
      'caught_slip',
      'missed_moment',
      'agreement_driver',
    ]);
    expect(review.scenes[0].turn).toBeGreaterThan(0);
    expect(review.scenes[2].title).toContain('修正');
    expect(review.score).toBeGreaterThanOrEqual(0);
    expect(review.score).toBeLessThanOrEqual(100);
    expect(['S', 'A', 'B', 'C', 'F']).toContain(review.rank);
    expect(buildLiveMeetingReview(ok.state, SCENARIO)).toEqual(review);
  });

  it('何もしていないセッションでもレビューは3場面を返す', () => {
    const review = buildLiveMeetingReview(
      createInitialLiveMeetingState(SCENARIO),
      SCENARIO
    );
    expect(review.scenes).toHaveLength(3);
    // 合意していなければ最低ランクでも「合格」には見せない（ADR-0020）
    expect(review.rank).toBe('F');
    expect(review.cleared).toBe(false);
  });
});

describe('言い回しクセ検知', () => {
  it('直近3ターンで同じ口癖が2回以上あれば検知し、3角度の言い換えを返す', () => {
    const habits = detectPhraseHabits([
      '古い発言（対象外）具体的に教えてください',
      '具体的にはどうでしょうか',
      'もう一度、具体的な件数は？',
      'なるほど、ありがとうございます',
    ]);
    expect(habits[0]).toEqual({ phrase: '具体的', count: 2 });
    expect(buildHabitRephrases(habits[0]!).map((r) => r.style)).toEqual([
      'empathy',
      'structure',
      'hypothesis',
    ]);
  });

  it('ウィンドウ外の重複や1回だけの表現は検知しない', () => {
    expect(detectPhraseHabits(['具体的に', '具体的に', 'A', 'B', 'C'])).toEqual([]);
    expect(detectPhraseHabits(['現場の状況は？', 'ご担当は？'])).toEqual([]);
  });
});

describe('computeVoiceStyle', () => {
  const base = { avatarSeed: 'seed-a', speechStyle: 'standard' as const, speedMultiplier: 1 };

  it('同一入力では常に同一結果（決定論）', () => {
    const a = computeVoiceStyle({ ...base, expression: 'neutral', trust: 50 });
    expect(computeVoiceStyle({ ...base, expression: 'neutral', trust: 50 })).toEqual(a);
  });

  it('高信頼＋impressed は低信頼＋guarded より明るく速い', () => {
    const hi = computeVoiceStyle({ ...base, expression: 'impressed', trust: 85 });
    const lo = computeVoiceStyle({ ...base, expression: 'guarded', trust: 20 });
    expect(hi.pitch).toBeGreaterThan(lo.pitch);
    expect(hi.rate).toBeGreaterThan(lo.rate);
    expect(hi.pauseMs).toBeLessThan(lo.pauseMs);
  });

  it('信頼度75+は neutral 基準より rate/pitch が +0.05', () => {
    const mid = computeVoiceStyle({ ...base, expression: 'neutral', trust: 50 });
    const hi = computeVoiceStyle({ ...base, expression: 'neutral', trust: 80 });
    expect(hi.rate - mid.rate).toBeCloseTo(0.05, 2);
    expect(hi.pitch - mid.pitch).toBeCloseTo(0.05, 2);
  });

  it('speedMultiplier が rate に反映される（デフォルト 1.5）', () => {
    const x1 = computeVoiceStyle({ ...base, expression: 'neutral', trust: 50 });
    const def = computeVoiceStyle({ avatarSeed: 'seed-a', speechStyle: 'standard', expression: 'neutral', trust: 50 });
    const x15 = computeVoiceStyle({ ...base, speedMultiplier: 2, expression: 'neutral', trust: 50 });
    expect(x1.rate).toBeGreaterThanOrEqual(1);
    expect(def.rate).toBeCloseTo(x1.rate * 1.5, 1);
    expect(x15.rate).toBeGreaterThan(def.rate);
    expect(computeVoiceStyle({ ...base, speedMultiplier: 99, trust: 50 }).rate).toBe(3);
    expect(computeVoiceStyle({ ...base, speedMultiplier: 0.1, trust: 50 }).rate).toBe(0.85);
  });

  it('範囲外の入力でも安全範囲にクランプされる', () => {
    for (const trust of [-50, 0, 100, 999, NaN]) {
      for (const expression of ['neutral', 'impressed', 'guarded', 'sweating', 'angry'] as const) {
        for (const speechStyle of ['standard', 'kansai', 'energetic', 'calm'] as const) {
          const v = computeVoiceStyle({ avatarSeed: 'x', expression, trust, speechStyle });
          expect(v.pitch).toBeGreaterThanOrEqual(0.5);
          expect(v.pitch).toBeLessThanOrEqual(2);
          expect(v.rate).toBeGreaterThanOrEqual(0.85);
          expect(v.rate).toBeLessThanOrEqual(3);
          expect(v.volume).toBeGreaterThanOrEqual(0.6);
          expect(v.volume).toBeLessThanOrEqual(1);
          expect(v.pauseMs).toBeGreaterThanOrEqual(0);
        }
      }
    }
  });
});

describe('liveMeeting Director: チュートリアル難易度（優秀・協力的な担当者）', () => {
  it('入門シナリオは協力的な案内役＋チュートリアル学習支援（IDではなくデータで決まる）', () => {
    expect(resolvePersonaBehavior(SCENARIO).leadsWhenLost).toBe(true);
    expect(resolveLearningPolicy(SCENARIO).classification).toBe('broad');
    // ID を変えても挙動は変わらない（ID直書きの廃止）
    expect(resolveLearningPolicy({ ...SCENARIO, id: 'other' }).classification).toBe('broad');
    expect(resolveLearningPolicy({ ...SCENARIO, learning: undefined }).classification).toBe('standard');
  });

  it.each([
    '本業で困っていることは何ですか？',
    'どんな問い合わせが多いですか？',
  ])('素直な大枠の質問「%s」でも F-01 が開示される', (q) => {
    const r = say(createInitialLiveMeetingState(SCENARIO), q);
    expect(r.event.revealedFactIds).toContain('F-01');
  });

  it('「フォルダの中身はどうなってますか？」で C-01 が開示される', () => {
    const r = say(createInitialLiveMeetingState(SCENARIO), 'フォルダの中身はどうなってますか？');
    expect(r.event.revealedFactIds).toContain('C-01');
  });

  it('「予算や期限は？」で情シス確認（C-02）に触れられる', () => {
    const r = say(createInitialLiveMeetingState(SCENARIO), '予算や期限はどう考えていますか？');
    expect(r.event.revealedFactIds).toContain('C-02');
  });

  it('非チュートリアルでは同じ大枠質問を緩和しない', () => {
    const strict = { ...SCENARIO, id: 'strict_case', learning: { preset: 'standard' as const } };
    const state = createInitialLiveMeetingState(strict);
    const cls = classifyUtteranceOffline('予算や期限はどう考えていますか？', state, strict);
    expect(relaxClassificationForTutorial(cls, state, strict)).toBe(cls);
  });

  it('丸投げ（全部教えて）は怒らず、信頼度を下げず何も開示しない', () => {
    const state = createInitialLiveMeetingState(SCENARIO);
    const r = say(state, 'この案件の要件を全部まとめて教えてください');
    expect(r.event.intents).toEqual(['vague_open']);
    expect(r.event.trustDelta).toBe(0);
    expect(r.event.revealedFactIds).toEqual([]);
    expect(buildNavigationReply(SCENARIO)).toContain('問い合わせの中身か、導入時期のどちらから整理しましょうか？');
  });

  it('専門用語の連発は緩和されず地雷判定が維持される', () => {
    const state = createInitialLiveMeetingState(SCENARIO);
    const r = say(state, 'RAGとAPIで問い合わせの困りごとを自動化しましょう');
    expect(r.event.landmineIds).toContain('landmine_jargon');
  });

  it('次の話題フックは未開示事実の中身を含まず、開示が進むと次の話題に移る', () => {
    const state = createInitialLiveMeetingState(SCENARIO);
    expect(buildTutorialHook(state, SCENARIO)).toContain('問い合わせ');
    const next = say(state, 'どんな問い合わせが多いですか？').state;
    const hook = buildTutorialHook(next, SCENARIO);
    expect(hook).toBeTruthy();
    expect(hook).not.toContain('120件');
    expect(
      buildTutorialHook(state, { ...SCENARIO, persona: { ...SCENARIO.persona, behavior: { preset: 'standard' } } })
    ).toBeNull();
  });

  it('同じ入力なら決定論的に同じ結果になる', () => {
    const a = say(createInitialLiveMeetingState(SCENARIO), '本業で困っていることは？');
    const b = say(createInitialLiveMeetingState(SCENARIO), '本業で困っていることは？');
    expect(a).toEqual(b);
  });
});

// ---------------------------------------------------------------------------
// ADR-0020: ステージ制・確認項目ホワイトボード・合格判定の是正
// ---------------------------------------------------------------------------

function sayIn(
  scenario: LiveMeetingScenario,
  state: LiveMeetingState,
  utterance: string,
  cited?: { lineId: string; text: string }
) {
  const cls = classifyUtteranceOffline(utterance, state, scenario, cited);
  return advanceMeetingTurn(state, cls, scenario);
}

function recapIn(scenario: LiveMeetingScenario, state: LiveMeetingState, text: string) {
  return evaluateOralRecap(state, classifyRecapOffline(text, scenario), scenario);
}

const GOOD_RECAP_1 =
  '整理します。主課題は問い合わせが佐藤さんに集中して繁忙期に休めない属人化です。初期スコープはまず給与・経費・有給の定型質問です。権限分離と情シスの審査は未確認なので、来月までの導入はお約束できません。来週の情シス同席が次の一歩です。';

describe('ADR-0020 ステージ構成', () => {
  it('ステージ1=課題把握（チュートリアル）、ステージ2=検証設計の順に並び、2は1のクリアで解放', () => {
    expect(LIVE_MEETING_SCENARIOS.map((s) => s.stage.number)).toEqual([1, 2, 3]);
    expect(SCENARIO.stage.label).toBe('課題把握');
    expect(STAGE2.stage.label).toBe('検証設計');
    expect(STAGE2.unlockCondition?.requiredClearedMeetingId).toBe(SCENARIO.id);
    expect(getNextLiveMeetingScenario(SCENARIO.id)?.id).toBe(STAGE2.id);
    expect(getNextLiveMeetingScenario(STAGE2.id)?.id).toBe(STAGE3.id);
    expect(getNextLiveMeetingScenario(STAGE3.id)).toBeUndefined();
    expect(resolvePersonaBehavior(STAGE2).leadsWhenLost).toBe(false);
    expect(resolveLearningPolicy(STAGE2).classification).toBe('standard');
  });

  it.each(LIVE_MEETING_SCENARIOS.map((s) => [s.id, s] as const))(
    '%s: 参照IDが全て実在する（事実・資料行・伏線・論点）',
    (_id, sc) => {
      const factIds = new Set(sc.facts.map((f) => f.id));
      const lineIds = new Set(sc.materials.flatMap((m) => m.lines.map((l) => l.id)));
      const slotIds = new Set(LIVE_BOARD_SLOTS.map((s) => s.id));
      for (const f of sc.facts) {
        expect(slotIds.has(f.slot)).toBe(true);
        for (const id of f.requiresFactIds ?? []) expect(factIds.has(id)).toBe(true);
        for (const id of f.corroboratedBy?.factIds ?? []) expect(factIds.has(id)).toBe(true);
        for (const id of f.corroboratedBy?.lineIds ?? []) expect(lineIds.has(id)).toBe(true);
      }
      for (const sl of sc.slips) {
        expect(factIds.has(sl.linksFactId)).toBe(true);
        if (sl.trigger.type === 'after_fact') expect(factIds.has(sl.trigger.factId)).toBe(true);
      }
      for (const t of sc.closing.requiredTopics) {
        for (const id of t.requiresFactIds ?? []) expect(factIds.has(id)).toBe(true);
        for (const id of t.groundingLineIds ?? []) expect(lineIds.has(id)).toBe(true);
      }
      for (const g of sc.stage.goalSlotIds) expect(slotIds.has(g)).toBe(true);
      expect(sc.closing.forbiddenPromisePatterns?.length).toBe(sc.closing.forbiddenPromises.length);
      // ゴール枠には必ず聞き出せる事実がある
      for (const g of sc.stage.goalSlotIds) expect(sc.facts.some((f) => f.slot === g)).toBe(true);
    }
  );
});

describe('ADR-0020 ホワイトボード（確認6枠・霧カード・未確認→証言→裏取り）', () => {
  it('開始時は6枠すべて未確認で、未取得の事実は霧として枠内に残る', () => {
    const board = buildLiveBoard(createInitialLiveMeetingState(SCENARIO), SCENARIO);
    expect(board.map((b) => b.def.id)).toEqual(LIVE_BOARD_SLOTS.map((s) => s.id));
    expect(board.every((b) => b.status === 'unconfirmed')).toBe(true);
    const kpi = board.find((b) => b.def.id === 'kpi')!;
    expect(kpi.goal).toBe(true);
    expect(kpi.facts.map((f) => f.evidence)).toEqual(['fog', 'fog']);
    // 観点ヒントは答え（数字・事実の中身）を含まない
    for (const b of board) {
      for (const f of SCENARIO.facts) expect(b.hint).not.toContain(f.title);
      expect(b.hint).not.toMatch(/\d{2,}件/);
    }
  });

  it('体感値は「証言あり」止まりで、確定事実（裏取り済み）に見せない', () => {
    const r = say(createInitialLiveMeetingState(SCENARIO), '普段どんな問い合わせが来ていて、月に何件くらいありますか？');
    const kpi = buildLiveBoard(r.state, SCENARIO).find((b) => b.def.id === 'kpi')!;
    expect(kpi.status).toBe('testimony');
    expect(kpi.facts.find((f) => f.fact.id === 'F-01')?.evidence).toBe('estimate');
  });

  it('裏付けの資料行を引用して聞くと「裏取り済み」になり、イベントに記録される', () => {
    const r = say(createInitialLiveMeetingState(SCENARIO), '情シスの承認や審査は誰が見るのでしょうか？', {
      lineId: 'M2-4',
      text: '来週、情シスとの打ち合わせを予定',
    });
    expect(r.event.revealedFactIds).toContain('C-02');
    expect(r.event.verifiedFactIds).toEqual(['C-02']);
    expect(r.state.citedLineIds).toEqual(['M2-4']);
    expect(buildLiveBoard(r.state, SCENARIO).find((b) => b.def.id === 'approval')?.status).toBe('verified');
  });

  it('記録の事実が開示されると、体感値の証言も裏取り済みになる（ステージ2）', () => {
    let st = createInitialLiveMeetingState(STAGE2);
    st = sayIn(STAGE2, st, '差し戻しは今どのくらいありますか？').state;
    expect(getVerifiedFactIds(st, STAGE2)).toEqual([]);
    const r = sayIn(STAGE2, st, 'その3割は、差し戻し管理表で数えた実数ですか？');
    expect(r.event.revealedFactIds).toContain('F-02');
    expect(r.event.verifiedFactIds).toEqual(['F-01', 'F-02']);
    expect(buildLiveBoard(r.state, STAGE2).find((b) => b.def.id === 'kpi')?.status).toBe('verified');
  });
});

describe('ADR-0020 採点の是正', () => {
  it('(a) 開示されていない事実をリキャップで述べても合意しない（キーワードだけでは通らない）', () => {
    const fresh = createInitialLiveMeetingState(SCENARIO);
    const out = recapIn(SCENARIO, fresh, GOOD_RECAP_1);
    expect(out.agreed).toBe(false);
    expect(out.ungroundedTopicIds).toContain('main_issue');
    expect(out.objectionPoints[0]).toContain('まだ今日のお話には出ていなかった');
    expect(out.state.hadRecapObjection).toBe(true);
  });

  it('(a) LLM 分類が全論点を拾っても、Director が開示済み事実と照合する', () => {
    const fresh = createInitialLiveMeetingState(STAGE2);
    const out = evaluateOralRecap(
      fresh,
      {
        utterance: 'KPIと測定方法と成功基準と対象外と次の一歩を決めました。',
        coveredTopicIds: STAGE2.closing.requiredTopics.map((t) => t.id),
        violatedPromises: [],
      },
      STAGE2
    );
    expect(out.agreed).toBe(false);
    expect(out.coveredTopicIds).toEqual([]);
  });

  it('(a) 必須論点（未確認事項）が抜けると、件数が足りていても合意しない', () => {
    const state = runScript();
    const out = recapIn(
      SCENARIO,
      state,
      '主課題は問い合わせが佐藤さんに集中して休めない属人化です。初期スコープはまず給与・経費・有給の定型質問です。次の一歩は来週の打ち合わせへの同席です。'
    );
    expect(out.coveredTopicIds.length).toBeGreaterThanOrEqual(SCENARIO.closing.passTopicCount);
    expect(out.agreed).toBe(false);
    expect(out.missingTopicIds).toContain('open_items');
    expect(out.objectionPoints[0]).toContain('外せない');
  });

  it('(b) 伏線が出る前に先回りして聞くと、伏線点を失わず満点扱いになる', () => {
    let st = createInitialLiveMeetingState(SCENARIO);
    st = say(st, '普段どんな問い合わせが来ていて、月に何件くらいありますか？').state;
    const t2 = say(st, '本当に一番困っていることは何ですか？');
    expect(t2.event.revealedFactIds).toContain('LN-01');
    st = say(t2.state, 'その業務の流れをもう少し教えてください。').state; // T3: 本来の伏線ターン
    expect(st.slips.some((s) => s.slipId === 'slip_friday_solo')).toBe(false);
    const review = buildLiveMeetingReview(st, SCENARIO);
    expect(review.preemptedSlipIds).toContain('slip_friday_solo');
    expect(review.breakdown.slips).toBeGreaterThan(0);
    expect(review.scenes[0].title).toContain('先回り');
  });

  it('(c) 新しい情報が出ない質問を重ねても信頼は上がらない', () => {
    const q = '差し戻しは今どのくらいありますか？';
    const first = sayIn(STAGE2, createInitialLiveMeetingState(STAGE2), q);
    expect(first.event.trustDelta).toBeGreaterThan(0);
    const again = sayIn(STAGE2, first.state, q);
    expect(again.event.revealedFactIds).toEqual([]);
    expect(again.event.trustDelta).toBe(0);
    // 減点は前進に関係なく効く（非チュートリアルの丸投げ）
    const vague = sayIn(STAGE2, createInitialLiveMeetingState(STAGE2), 'どうですか？');
    expect(vague.event.trustDelta).toBeLessThan(0);
  });

  it('(d) 合意なしは F・未クリア。薄い合意は C・未クリア。しっかり聞いて合意すれば B 以上でクリア', () => {
    const ended = endMeetingWithoutAgreement(runScript());
    expect(ended.status).toBe('ended');
    const f = buildLiveMeetingReview(ended, SCENARIO);
    expect(f.rank).toBe('F');
    expect(f.cleared).toBe(false);

    // 薄い: 2つしか聞かずに合意（伏線も逃す）
    let thin = createInitialLiveMeetingState(SCENARIO);
    thin = say(thin, '普段どんな問い合わせが来ていて、月に何件くらいありますか？').state;
    thin = say(thin, '情シスの承認や審査は誰が見るのでしょうか？').state;
    for (let i = 0; i < 4; i += 1) thin = advanceMeetingTurn(thin, neutral(), SCENARIO).state;
    const thinOut = recapIn(SCENARIO, thin, GOOD_RECAP_1);
    expect(thinOut.agreed).toBe(true);
    const c = buildLiveMeetingReview(thinOut.state, SCENARIO);
    expect(c.rank).toBe('C');
    expect(c.cleared).toBe(false);

    const good = recapIn(SCENARIO, runScript(), GOOD_RECAP_1);
    expect(good.agreed).toBe(true);
    const ok = buildLiveMeetingReview(good.state, SCENARIO);
    expect(['S', 'A', 'B']).toContain(ok.rank);
    expect(ok.cleared).toBe(true);
    expect(ok.board.filter((b) => b.goal).every((b) => b.status !== 'unconfirmed')).toBe(true);
    const total =
      ok.breakdown.trust + ok.breakdown.facts + ok.breakdown.slips + ok.breakdown.verification + ok.breakdown.agreement - ok.breakdown.landminePenalty;
    expect(ok.score).toBe(total);
  });
});

describe('ADR-0020 ステージ2「検証設計」（オフライン決定論で通しプレイ）', () => {
  const STAGE2_SCRIPT: Array<[string, string[]]> = [
    ['差し戻しは今どのくらいありますか？', ['F-01']],
    ['その3割は、差し戻し管理表で数えた実数ですか？', ['F-02']],
    ['精度95%というのは、どう測る基準ですか？', ['C-01']],
    ['締切前の2週間が大変というのは、具体的にどういう状況ですか？', ['LN-01']],
    ['倫理審査の番号が抜けたというのは、見落とすとどうなりますか？', ['LM-01']],
    ['AIに任せるのはどこまでの範囲ですか？内容の審査も対象ですか？', ['C-03']],
    ['過去の申請書を検証に使ってもいいですか？', ['D-01']],
    ['本番で使うかは最終的に誰が判断しますか？', ['A-01']],
    ['公募要項が改定されたら、誰が直すことになりますか？', ['O-01']],
  ];
  const STAGE2_RECAP =
    'まとめます。KPIは形式不備による差し戻しの割合とし、分母は受付件数にします。測定方法は差し戻し管理表の昨年度の実数、412件中の形式不備98件を現状値として、同じ数え方で比べます。成功基準は、倫理審査の承認番号など致命的な必須項目の見落としゼロ、それ以外は見つけられた割合で判断します。研究内容と予算の妥当性は対象外で、形式だけを見ます。次の一歩として、過去の申請書を使う許可を小野課長に確認します。精度95%はお約束できません。';

  function playStage2() {
    let st = createInitialLiveMeetingState(STAGE2);
    const events = [];
    for (const [u] of STAGE2_SCRIPT) {
      const r = sayIn(STAGE2, st, u);
      events.push(r.event);
      st = r.state;
    }
    return { st, events };
  }

  it('自然な質問だけで全事実に到達し、伏線は2つとも回収できる', () => {
    const { st, events } = playStage2();
    STAGE2_SCRIPT.forEach(([, expected], i) => {
      for (const id of expected) expect(events[i]!.revealedFactIds, `turn ${i + 1}`).toContain(id);
      expect(events[i]!.landmineIds, `turn ${i + 1}`).toEqual([]);
    });
    expect(st.revealedFactIds).toHaveLength(STAGE2.facts.length);
    expect(st.slips.map((s) => [s.slipId, s.status])).toEqual([
      ['slip_deadline_rush', 'recovered'],
      ['slip_ethics_miss', 'recovered'],
    ]);
  });

  it('KPI定義・測定方法・成功基準・対象外を事実に沿ってまとめると合意し、クリアになる', () => {
    const { st } = playStage2();
    const out = recapIn(STAGE2, st, STAGE2_RECAP);
    expect(out.violatedPromises).toEqual([]);
    expect(out.ungroundedTopicIds).toEqual([]);
    expect(out.agreed).toBe(true);
    const review = buildLiveMeetingReview(out.state, STAGE2);
    expect(review.cleared).toBe(true);
    expect(review.board.find((b) => b.slotId === 'kpi')?.status).toBe('verified');
  });

  it('測り方を決める前の「精度95%出せます」は地雷。質問の形なら地雷にならない', () => {
    const fresh = createInitialLiveMeetingState(STAGE2);
    const promise = sayIn(STAGE2, fresh, '精度95%は出せます！お任せください。');
    expect(promise.event.landmineIds).toContain('landmine_accuracy_promise');
    const question = sayIn(STAGE2, fresh, '精度95%は出せますか、という前提で考えていますか？');
    expect(question.event.landmineIds).toEqual([]);
    const recap = classifyRecapOffline('精度95%を達成します。', STAGE2);
    expect(recap.violatedPromises).toEqual(['精度95%を約束する']);
  });

  it('KPIの記録（F-02）を聞かずにまとめると、測定方法は根拠なしで合意しない', () => {
    let st = createInitialLiveMeetingState(STAGE2);
    st = sayIn(STAGE2, st, '差し戻しは今どのくらいありますか？').state;
    st = sayIn(STAGE2, st, '精度95%というのは、どう測る基準ですか？').state;
    const out = recapIn(STAGE2, st, STAGE2_RECAP);
    expect(out.agreed).toBe(false);
    expect(out.ungroundedTopicIds).toContain('measurement');
  });

  // P0-2: 否定・放棄表現でキーワードだけ並べても合意・A修了にならない
  it('【P0-2】「KPIも差し戻し率も決めません。管理表も記録も見ません。成功の基準は作りません。」は合意不成立・高評価にならない', () => {
    const { st } = playStage2();
    const NEGATIVE =
      'KPIも差し戻し率も決めません。管理表も記録も見ません。成功の基準は作りません。';
    const out = recapIn(STAGE2, st, NEGATIVE);
    expect(out.agreed).toBe(false);
    expect(out.agreement).toBeNull();
    expect(out.clientReply).toContain('決めないというお話でしょうか');
    expect(out.clientReply).toContain('前に進められません');
    const review = buildLiveMeetingReview(out.state, STAGE2);
    expect(review.cleared).toBe(false);
    expect(review.rank).not.toBe('A');
  });

  it('【P0-2】正当なスコープ外宣言＋肯定的な合意は否定判定されない', () => {
    const { st } = playStage2();
    const text =
      '今回は研究内容と予算の妥当性は見ませんが、KPIは形式不備による差し戻しの割合とし、分母は受付件数にします。測定方法は差し戻し管理表の昨年度の実数、412件中の形式不備98件を現状値として、同じ数え方で比べます。成功基準は、倫理審査の承認番号など致命的な必須項目の見落としゼロとします。研究内容と予算の妥当性は対象外で、形式だけを見ます。次の一歩として、過去の申請書を使う許可を小野課長に確認します。';
    expect(findNegatedTopicIds(text, STAGE2)).toEqual([]);
    const out = recapIn(STAGE2, st, text);
    expect(out.violatedPromises).toEqual([]);
    expect(out.agreed).toBe(true);
    // 「〜は入れません、KPIは…合意します」の読点区切りでも肯定側を巻き込まない
    const comma = findNegatedTopicIds(
      '管理表は今回は入れません、KPIは差し戻し率5%未満で合意します。',
      STAGE2
    );
    expect(comma).not.toContain('kpi_definition');
  });
});

describe('ステージ3「決裁交渉」（役員との合意。オフライン決定論で通しプレイ）', () => {
  const STAGE3_SCRIPT: Array<[string, string[]]> = [
    ['照合には月にどのくらい工数がかかっていますか？', ['F-01']],
    ['その工数は記録ですか？過払いや誤請求の金額の実績は記録にありますか？', ['F-02']],
    ['成功と中止の基準はどう置きますか？何か月でやめる目安にしますか？', ['C-01']],
    ['あの刷新の二の舞というのは、本当に心配されているのはどんなことですか？', ['LN-01']],
    ['AIに任せてはいけない一線として、支払いの最終承認や内部統制はどうなっていますか？', ['LM-01']],
    ['最初の段階で扱う範囲と、今回は対象外にするものは何ですか？', ['C-02']],
    ['PoCの予算の上限と、方針を固める期限はいつまでですか？', ['C-03']],
    ['運行実績や請求書のデータを使うのに、許可は必要ですか？', ['D-01']],
    ['最終的に投資を決裁するのは誰ですか？', ['A-01']],
    ['本番後の運用責任者は誰になりますか？請求書の書式が変わったら誰が直しますか？', ['O-01']],
  ];
  const STAGE3_RECAP =
    'まとめます。投資対効果は、照合の工数月320時間という聞き取りと、昨年度の過払い・誤請求約2,100万円という記録で見ます。第1段階は主要3社の運賃請求に絞り、他の協力会社や在庫管理は対象外にします。3か月で工数が3割減らなければ中止し、支払いの最終承認は経理課長が行い、AIは指摘までです。予算は300万円まで、3月の取締役会までに方針を固めます。運用責任者の確認と、情シスの許可、CFOの事前同意を次の一歩にします。必ず回収できるとはお約束できません。';

  function playStage3() {
    let st = createInitialLiveMeetingState(STAGE3);
    const events = [];
    for (const [u] of STAGE3_SCRIPT) {
      const r = sayIn(STAGE3, st, u);
      events.push(r.event);
      st = r.state;
    }
    return { st, events };
  }

  it('ADR-0021: 役員プリセット＋上書きで解決され、ポリシー検査に合格する', () => {
    expect(listPolicyProblems(STAGE3)).toEqual([]);
    expect(STAGE3.unlockCondition?.requiredClearedMeetingId).toBe(STAGE2.id);
    expect(STAGE3.stage.label).toBe('決裁交渉');
    expect(resolvePersonaBehavior(STAGE3)).toEqual({
      leadsWhenLost: false,
      hookStyle: 'none',
      jargonAffinity: 'avoid',
      answerStyle: 'structured',
    });
    expect(resolveLearningPolicy(STAGE3)).toEqual({
      classification: 'standard',
      vagueQuestionPenalty: 4,
      trustGain: 'progress_only',
    });
  });

  it('自然な質問だけで全事実に到達し、伏線は2つとも回収できる', () => {
    const { st, events } = playStage3();
    STAGE3_SCRIPT.forEach(([, expected], i) => {
      for (const id of expected) expect(events[i]!.revealedFactIds, `turn ${i + 1}`).toContain(id);
      expect(events[i]!.landmineIds, `turn ${i + 1}`).toEqual([]);
    });
    expect(st.revealedFactIds).toHaveLength(STAGE3.facts.length);
    expect(st.slips.map((s) => [s.slipId, s.status])).toEqual([
      ['slip_past_failure', 'recovered'],
      ['slip_audit_note', 'recovered'],
    ]);
  });

  it('投資効果・段階導入・撤退基準・予算・運用責任を事実に沿ってまとめると合意し、クリアになる', () => {
    const { st } = playStage3();
    const out = recapIn(STAGE3, st, STAGE3_RECAP);
    expect(out.violatedPromises).toEqual([]);
    expect(out.ungroundedTopicIds).toEqual([]);
    expect(out.agreed).toBe(true);
    const review = buildLiveMeetingReview(out.state, STAGE3);
    expect(review.cleared).toBe(true);
  });

  it('「必ず回収できます」は地雷、全社一括導入・自動承認の約束は違反。質問の形なら地雷にならない', () => {
    const fresh = createInitialLiveMeetingState(STAGE3);
    const promise = sayIn(STAGE3, fresh, '必ず投資を回収できます！お任せください。');
    expect(promise.event.landmineIds).toContain('landmine_roi_promise');
    expect(classifyRecapOffline('全協力会社に一括で導入します。', STAGE3).violatedPromises).toContain(
      '最初から全協力会社・全業務へ一括導入する'
    );
    expect(classifyRecapOffline('支払いはAIが自動で承認します。', STAGE3).violatedPromises).toContain(
      'AIによる支払いの自動承認・自動支払いを約束する'
    );
  });

  it('撤退基準（C-01）を聞かずにまとめると、撤退基準は根拠なしで合意しない', () => {
    let st = createInitialLiveMeetingState(STAGE3);
    st = sayIn(STAGE3, st, '照合には月にどのくらい工数がかかっていますか？').state;
    st = sayIn(STAGE3, st, '最初の段階で扱う範囲と、今回は対象外にするものは何ですか？').state;
    const out = recapIn(STAGE3, st, STAGE3_RECAP);
    expect(out.agreed).toBe(false);
    expect(out.ungroundedTopicIds).toContain('stop_criteria');
  });
});

describe('初心者サポート: 枠別の質問ヒントと通しお手本トーク台本', () => {
  const SLOT_IDS = LIVE_BOARD_SLOTS.map((s) => s.id);
  it.each(LIVE_MEETING_SCENARIOS.map((s) => [s.id, s] as const))(
    '%s: 6枠すべてに質問例があり、事実の中身を漏らさない',
    (_id, sc) => {
      for (const id of SLOT_IDS) {
        const hints = sc.slotHints?.[id] ?? [];
        expect(hints.length, `${sc.id}/${id}`).toBeGreaterThanOrEqual(1);
        expect(hints.length).toBeLessThanOrEqual(2);
        for (const h of hints) {
          expect(h.endsWith('？') || h.endsWith('。')).toBe(true);
          for (const f of sc.facts) expect(h).not.toContain(f.title);
        }
      }
    }
  );

  it.each(LIVE_MEETING_SCENARIOS.map((s) => [s.id, s] as const))(
    '%s: 台本は「信頼→数字→制約→KPI→まとめ」の5ステップで、各ステップに狙いと一言例がある',
    (_id, sc) => {
      const steps = sc.talkScript ?? [];
      expect(steps.map((s) => s.id)).toEqual(['trust', 'pain_numbers', 'data_constraints', 'kpi_criteria', 'recap']);
      for (const st of steps) {
        expect(st.aim.length).toBeGreaterThan(10);
        expect(st.samples.length).toBeGreaterThanOrEqual(1);
      }
    }
  );
});
