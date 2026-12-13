import { describe, expect, it } from 'vitest';
import { MEETING_00_HR_ONBOARDING as SCENARIO } from '@/data/liveMeetings';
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
  handleSilenceTrigger,
} from '../liveMeetingDirector';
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
    expect(['S', 'A', 'B', 'C']).toContain(review.rank);
    expect(buildLiveMeetingReview(ok.state, SCENARIO)).toEqual(review);
  });

  it('何もしていないセッションでもレビューは3場面を返す', () => {
    const review = buildLiveMeetingReview(
      createInitialLiveMeetingState(SCENARIO),
      SCENARIO
    );
    expect(review.scenes).toHaveLength(3);
    expect(review.rank).toBe('C');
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

  it('speedMultiplier が rate に反映される（デフォルト 1.25）', () => {
    const x1 = computeVoiceStyle({ ...base, expression: 'neutral', trust: 50 });
    const def = computeVoiceStyle({ avatarSeed: 'seed-a', speechStyle: 'standard', expression: 'neutral', trust: 50 });
    const x15 = computeVoiceStyle({ ...base, speedMultiplier: 1.5, expression: 'neutral', trust: 50 });
    expect(x1.rate).toBeGreaterThanOrEqual(1);
    expect(def.rate).toBeCloseTo(x1.rate * 1.25, 1);
    expect(x15.rate).toBeGreaterThan(def.rate);
    expect(computeVoiceStyle({ ...base, speedMultiplier: 99, trust: 50 }).rate).toBe(1.85);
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
          expect(v.rate).toBeLessThanOrEqual(1.85);
          expect(v.volume).toBeGreaterThanOrEqual(0.6);
          expect(v.volume).toBeLessThanOrEqual(1);
          expect(v.pauseMs).toBeGreaterThanOrEqual(0);
        }
      }
    }
  });
});
