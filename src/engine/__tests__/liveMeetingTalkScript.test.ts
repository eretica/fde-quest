import { describe, expect, it } from 'vitest';
import { LIVE_MEETING_SCENARIOS } from '@/data';
import {
  advanceMeetingTurn,
  applyFinalCheckOption,
  buildLiveMeetingReview,
  classifyRecapOffline,
  classifyUtteranceOffline,
  createInitialLiveMeetingState,
  evaluateOralRecap,
} from '@/engine/liveMeetingDirector';

describe('AI実戦モード: 全ステージお手本台本（talkScript）の疎通・合意保証', () => {
  for (const sc of LIVE_MEETING_SCENARIOS) {
    it(`${sc.stage.code} (${sc.id}) のお手本台本を順番に話すと、地雷ゼロ・合意成立・クリアランク(B以上)に到達する`, () => {
      expect(sc.talkScript && sc.talkScript.length > 0).toBe(true);
      let state = createInitialLiveMeetingState(sc);

      for (const step of sc.talkScript ?? []) {
        if (step.id === 'recap') {
          const sample = step.samples[0] ?? '';
          expect(sample.length).toBeGreaterThan(0);
          const cls = classifyRecapOffline(sample, sc);
          const res = evaluateOralRecap(state, cls, sc);
          state = res.state;
          expect(res.agreed).toBe(true);
          expect(res.ungroundedTopicIds).toEqual([]);
          expect(res.violatedPromises).toEqual([]);
          continue;
        }
        for (const sample of step.samples) {
          const cls = classifyUtteranceOffline(sample, sc.persona ? state : state, sc);
          expect(cls.intents.length).toBeGreaterThan(0);
          const { state: next, event } = advanceMeetingTurn(state, cls, sc);
          expect(event.landmineIds).toEqual([]);
          state = next;
        }
      }

      const review = buildLiveMeetingReview(state, sc);
      expect(review.cleared).toBe(true);
      expect(['S', 'A', 'B']).toContain(review.rank);
      expect(review.conversationFeedback.overallHeadline.length).toBeGreaterThan(10);
      expect(review.conversationFeedback.goodPoints.length).toBeGreaterThan(0);
      expect(review.conversationFeedback.nextTips.length).toBeGreaterThan(0);
      expect(review.conversationFeedback.idealFlowHint).toContain('おすすめの流れ');
    });

    it(`${sc.stage.code} (${sc.id}) の最後の1球（finalCheck）で bad→やり直し / good→合意成立 が正しく機能する`, () => {
      const fc = sc.closing.finalCheck;
      expect(fc).toBeDefined();
      expect(fc?.options.length).toBe(3);
      const bad = fc!.options.find((o) => o.grade === 'bad')!;
      const good = fc!.options.find((o) => o.grade === 'good')!;
      expect(bad).toBeDefined();
      expect(good).toBeDefined();

      const s0 = createInitialLiveMeetingState(sc);
      const resBad = applyFinalCheckOption(s0, bad, sc);
      expect(resBad.agreed).toBe(false);
      expect(resBad.state.hadRecapObjection).toBe(true);

      const resGood = applyFinalCheckOption(resBad.state, good, sc);
      expect(resGood.agreed).toBe(true);
      expect(resGood.state.agreement).not.toBeNull();
      expect(resGood.state.agreement?.correctedAfterObjection).toBe(true);
    });
  }
});
