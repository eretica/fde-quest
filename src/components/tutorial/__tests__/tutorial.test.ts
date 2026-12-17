import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { SCENARIOS_BY_ID } from '@/data';
import { PROGRESS_SCHEMA_VERSION } from '@/types';
import { useProgressStore } from '@/store';
import {
  TUTORIAL_FLOW_IDS,
  TUTORIAL_SCENARIO_ID,
  computeCoachPlacement,
  flowIdForPhase,
  markTutorialFlowSeen,
  normalizeTutorialProgress,
  shouldShowTutorialFlow,
  skipAllTutorialFlows,
} from '../tutorialLogic';
import { TUTORIAL_FLOWS } from '../tutorialSteps';

const VP = { width: 1280, height: 720 };
const CARD = { width: 360, height: 200 };

describe('チュートリアル: ステップ定義', () => {
  it('全ステージに定義があり、ID が一意で、本文が空でない', () => {
    const ids = new Set<string>();
    for (const flowId of TUTORIAL_FLOW_IDS) {
      const flow = TUTORIAL_FLOWS[flowId];
      expect(flow.id).toBe(flowId);
      expect(flow.steps.length).toBeGreaterThan(0);
      for (const step of flow.steps) {
        expect(ids.has(step.id)).toBe(false);
        ids.add(step.id);
        expect(step.title.trim().length).toBeGreaterThan(0);
        expect(step.body.trim().length).toBeGreaterThan(0);
      }
    }
  });

  it('CASE-01 のネタバレ（パネルの正式タイトル・聞き方の選択肢・仲間集めの進め方）を含まない', () => {
    const scenario = SCENARIOS_BY_ID[TUTORIAL_SCENARIO_ID]!;
    const text = TUTORIAL_FLOW_IDS.flatMap((id) =>
      TUTORIAL_FLOWS[id].steps.map((s) => `${s.title}\n${s.body}`)
    ).join('\n');
    const spoilers: string[] = [
      ...scenario.panels.map((p) => p.title),
      ...(scenario.nemawashi?.stakeholders.flatMap((s) => s.approaches.map((a) => a.label)) ?? []),
      ...(scenario.nemawashi?.executiveQuestions.flatMap((q) => q.policies.map((p) => p.label)) ?? []),
    ].filter((t) => t.length >= 6);
    for (const sp of spoilers) {
      expect(text.includes(sp), `ネタバレ: ${sp}`).toBe(false);
    }
  });
});

describe('チュートリアル: フェーズと表示判定', () => {
  it('フェーズごとのステージ。AI×音声の聞き込みと対象外フェーズは出さない', () => {
    expect(flowIdForPhase('title')).toBe('title');
    expect(flowIdForPhase('hearing')).toBe('hearing');
    expect(flowIdForPhase('hearing', { hearingAdapterMode: 'ai_voice' })).toBeNull();
    expect(flowIdForPhase('executive_boss')).toBe('executive_boss');
    expect(flowIdForPhase('proposal')).toBeNull();
    expect(flowIdForPhase('live_meeting')).toBeNull();
  });

  it('案件内のステージは CASE-01 のときだけ、未見なら1回だけ出す', () => {
    const base = { hasAnyRecord: false, replayRequested: false };
    expect(
      shouldShowTutorialFlow({ ...base, flowId: 'hearing', scenarioId: TUTORIAL_SCENARIO_ID, progress: undefined })
    ).toBe(true);
    expect(
      shouldShowTutorialFlow({ ...base, flowId: 'hearing', scenarioId: 'case01', progress: undefined })
    ).toBe(false);
    const seen = markTutorialFlowSeen(undefined, 'hearing');
    expect(
      shouldShowTutorialFlow({ ...base, flowId: 'hearing', scenarioId: TUTORIAL_SCENARIO_ID, progress: seen })
    ).toBe(false);
    expect(
      shouldShowTutorialFlow({ ...base, flowId: 'nemawashi', scenarioId: TUTORIAL_SCENARIO_ID, progress: seen })
    ).toBe(true);
  });

  it('案件ボードの誘導は記録のない初回か「もう一度見る」のときだけ', () => {
    const p = { flowId: 'title' as const, scenarioId: null, progress: undefined };
    expect(shouldShowTutorialFlow({ ...p, hasAnyRecord: false, replayRequested: false })).toBe(true);
    expect(shouldShowTutorialFlow({ ...p, hasAnyRecord: true, replayRequested: false })).toBe(false);
    expect(shouldShowTutorialFlow({ ...p, hasAnyRecord: true, replayRequested: true })).toBe(true);
  });

  it('すべてスキップ後はどのステージも出ない', () => {
    const skipped = skipAllTutorialFlows(undefined);
    expect(skipped.skippedAll).toBe(true);
    for (const flowId of TUTORIAL_FLOW_IDS) {
      expect(
        shouldShowTutorialFlow({
          flowId,
          scenarioId: TUTORIAL_SCENARIO_ID,
          progress: skipped,
          hasAnyRecord: false,
          replayRequested: false,
        })
      ).toBe(false);
    }
  });

  it('壊れた・無い既読データは未見として扱う', () => {
    expect(normalizeTutorialProgress(undefined)).toEqual({ seenFlowIds: [] });
    expect(normalizeTutorialProgress('x')).toEqual({ seenFlowIds: [] });
    expect(normalizeTutorialProgress({ seenFlowIds: ['hearing', 3, 'hearing'] })).toEqual({
      seenFlowIds: ['hearing'],
    });
  });
});

describe('チュートリアル: コーチの配置', () => {
  it('対象の下に余裕があれば下、画面内に収まる', () => {
    const p = computeCoachPlacement({ top: 100, left: 500, width: 200, height: 40 }, CARD, VP, 'bottom');
    expect(p.mode).toBe('anchored');
    if (p.mode === 'anchored') expect(p.side).toBe('bottom');
    expect(p.left).toBeGreaterThanOrEqual(0);
    expect(p.left + CARD.width).toBeLessThanOrEqual(VP.width);
    expect(p.top + CARD.height).toBeLessThanOrEqual(VP.height);
  });

  it('希望の側に収まらなければ別の側へ', () => {
    const p = computeCoachPlacement({ top: 600, left: 500, width: 200, height: 80 }, CARD, VP, 'bottom');
    expect(p.mode).toBe('anchored');
    if (p.mode === 'anchored') expect(p.side).toBe('top');
  });

  it('対象が大きくてどこにも収まらないときは、重ならない角へ', () => {
    const p = computeCoachPlacement({ top: 0, left: 0, width: 900, height: 720 }, CARD, VP);
    expect(p.mode).toBe('corner');
    expect(p.left).toBeGreaterThanOrEqual(900);
  });

  it('避けたい領域が画面外（上にスクロール済み）でも、カードを画面外に置かない', () => {
    // 決裁の進行帯（画面下）を対象に、上に流れた過去のセリフ・総評を避ける場面
    const band = { top: 636, left: 16, width: 1248, height: 78 };
    const offscreen = { top: -600, left: 463, width: 785, height: 120 };
    const review = { top: 366, left: 463, width: 785, height: 176 };
    const p = computeCoachPlacement(band, CARD, VP, 'top', [offscreen, band, review]);
    expect(p.top).toBeGreaterThanOrEqual(0);
    expect(p.top + CARD.height).toBeLessThanOrEqual(VP.height);
    // 見えている総評には重ならない
    const box = { ...p, width: CARD.width, height: CARD.height };
    const ix = Math.min(box.left + box.width, review.left + review.width) - Math.max(box.left, review.left);
    const iy = Math.min(box.top + box.height, review.top + review.height) - Math.max(box.top, review.top);
    expect(ix > 0 && iy > 0).toBe(false);
  });

  it('対象が見つからない・画面外・小さい画面では中央', () => {
    expect(computeCoachPlacement(null, CARD, VP).mode).toBe('center');
    expect(computeCoachPlacement({ top: 2000, left: 10, width: 100, height: 40 }, CARD, VP).mode).toBe('center');
    expect(
      computeCoachPlacement({ top: 100, left: 10, width: 100, height: 40 }, CARD, { width: 390, height: 800 }).mode
    ).toBe('center');
  });
});

describe('チュートリアル: 既読の保存（useProgressStore）', () => {
  beforeEach(() => useProgressStore.getState().resetProgress());
  afterEach(() => useProgressStore.getState().resetProgress());

  it('既読・すべてスキップ・もう一度見る', () => {
    const s = useProgressStore.getState();
    s.markTutorialFlowSeen('briefing');
    expect(useProgressStore.getState().tutorial?.seenFlowIds).toEqual(['briefing']);
    useProgressStore.getState().skipAllTutorials();
    expect(useProgressStore.getState().tutorial?.skippedAll).toBe(true);
    useProgressStore.getState().replayTutorial();
    expect(useProgressStore.getState().tutorial).toEqual({ seenFlowIds: [] });
    expect(useProgressStore.getState().tutorialReplayRequested).toBe(true);
    useProgressStore.getState().markTutorialFlowSeen('title');
    expect(useProgressStore.getState().tutorialReplayRequested).toBe(false);
  });

  it('tutorial の無い旧セーブ（同じ schemaVersion）を復元しても落ちず、未見になる', async () => {
    const legacy = {
      state: {
        schemaVersion: PROGRESS_SCHEMA_VERSION,
        level: 2,
        exp: 120,
        deckCapacity: 6,
        unlockedCardIds: [],
        deckCardIds: [],
        stageDecks: {},
        stageRecords: {},
        settings: { muted: false, textSpeed: 'normal' },
      },
      version: 0,
    };
    useProgressStore.persist.setOptions({
      storage: { getItem: () => legacy as never, setItem: () => {}, removeItem: () => {} },
    });
    await useProgressStore.persist.rehydrate();
    const p = useProgressStore.getState();
    expect(p.exp).toBe(120);
    expect(p.schemaVersion).toBe(PROGRESS_SCHEMA_VERSION);
    expect(p.tutorial).toEqual({ seenFlowIds: [] });
  });
});

describe('チュートリアル: 上部バーを避ける', () => {
  it('どの配置でも上部の固定バーにかぶらない', async () => {
    const { TOP_SAFE } = await import('../tutorialLogic');
    const cases = [
      computeCoachPlacement({ top: 0, left: 0, width: 1280, height: 2000 }, CARD, VP),
      computeCoachPlacement({ top: 60, left: 40, width: 300, height: 600 }, CARD, VP, 'right'),
      computeCoachPlacement({ top: 300, left: 500, width: 200, height: 40 }, CARD, VP, 'top'),
    ];
    for (const p of cases) expect(p.top).toBeGreaterThanOrEqual(TOP_SAFE);
  });
});

describe('コーチカードは隠したくない領域（決裁者のセリフ・固定バー）を避ける', () => {
  it('対象の下に決裁者のセリフがあれば、下には置かずセリフと重ならない位置にする', () => {
    const header = { top: 60, left: 100, width: 1000, height: 40 };
    const statement = { top: 120, left: 300, width: 700, height: 160 };
    const p = computeCoachPlacement(header, CARD, VP, 'bottom', [statement]);
    const box = { top: p.top, left: p.left, width: CARD.width, height: CARD.height };
    const overlap =
      Math.max(0, Math.min(box.left + box.width, statement.left + statement.width) - Math.max(box.left, statement.left)) *
      Math.max(0, Math.min(box.top + box.height, statement.top + statement.height) - Math.max(box.top, statement.top));
    expect(overlap).toBe(0);
  });

  it('避ける領域がなければ従来どおり', () => {
    const t = { top: 100, left: 500, width: 200, height: 40 };
    expect(computeCoachPlacement(t, CARD, VP, 'bottom', [])).toEqual(computeCoachPlacement(t, CARD, VP, 'bottom'));
  });
});
