import { describe, expect, it } from 'vitest';
import { LIVE_MEETING_SCENARIOS } from '@/data';
import {
  advanceMeetingTurn,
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
  }
});
