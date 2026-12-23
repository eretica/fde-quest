import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  buildLiveMeetingReview,
  buildOfflineMentorWhisper,
  checkAiServerHealth,
  createInitialLiveMeetingState,
  fetchAsyncMentorHint,
  fetchAsyncReviewFeedback,
  isLocalServerHost,
  advanceMeetingTurn,
  classifyUtteranceOffline,
} from '@/engine';
import { probeVoicevox } from '@/engine/voicevoxClient';
import { LIVE_MEETING_SCENARIOS } from '@/data/liveMeetings';

describe('isLocalServerHost & 静的ホスト(GitHub Pages)での fetch 完全抑止', () => {
  const originalWindow = globalThis.window;
  const originalFetch = globalThis.fetch;

  afterEach(() => {
    vi.restoreAllMocks();
    Object.defineProperty(globalThis, 'window', {
      value: originalWindow,
      configurable: true,
      writable: true,
    });
    globalThis.fetch = originalFetch;
  });

  it('github.io ホストでは isLocalServerHost() が false になり、/api/* や VOICEVOX へ一切 fetch しない', async () => {
    const fetchSpy = vi.fn();
    globalThis.fetch = fetchSpy as unknown as typeof fetch;
    Object.defineProperty(globalThis, 'window', {
      value: { location: { hostname: 'eretica.github.io' } },
      configurable: true,
      writable: true,
    });

    expect(isLocalServerHost()).toBe(false);

    const health = await checkAiServerHealth();
    expect(health.online).toBe(false);

    const vv = await probeVoicevox();
    expect(vv).toBe(false);

    const scenario = LIVE_MEETING_SCENARIOS[0]!;
    const state = createInitialLiveMeetingState(scenario);
    const ev = advanceMeetingTurn(state, classifyUtteranceOffline('困りごとを教えてください', state, scenario), scenario);
    const fallback = buildOfflineMentorWhisper(scenario, ev.event, '困りごとを教えてください', ev.state);

    const hint = await fetchAsyncMentorHint({
      scenario,
      stateAfter: ev.state,
      utterance: '困りごとを教えてください',
      clientDialogue: 'よろしくお願いします。',
      fallbackWhisper: fallback,
      connectionMode: 'server',
    });
    expect(hint).toBeNull();

    const rv = buildLiveMeetingReview(ev.state, scenario);
    expect(rv.conversationFeedback.badPoints?.length ?? 0).toBeGreaterThanOrEqual(1);
    const aiReview = await fetchAsyncReviewFeedback({
      scenario,
      review: rv,
      exchanges: [{ turn: 1, playerText: '困りごとを教えてください', clientText: 'よろしくお願いします。' }],
      connectionMode: 'server',
    });
    expect(aiReview).toBeNull();
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('localhost では isLocalServerHost() が true になる', () => {
    Object.defineProperty(globalThis, 'window', {
      value: { location: { hostname: 'localhost' } },
      configurable: true,
      writable: true,
    });
    expect(isLocalServerHost()).toBe(true);
  });
});

describe('buildOfflineMentorWhisper の具体的質問提案（nextQuestions）', () => {
  it('stateAfter を渡すと、未確認枠に基づく具体的な質問案と1行理由を最大3件返す', () => {
    const scenario = LIVE_MEETING_SCENARIOS[0]!;
    const state = createInitialLiveMeetingState(scenario);
    const cls = classifyUtteranceOffline('まず普段の業務の流れを教えてください', state, scenario);
    const adv = advanceMeetingTurn(state, cls, scenario);
    const whisper = buildOfflineMentorWhisper(scenario, adv.event, 'まず普段の業務の流れを教えてください', adv.state);

    expect(whisper.nextQuestions).toBeDefined();
    expect(whisper.nextQuestions!.length).toBeGreaterThanOrEqual(1);
    expect(whisper.nextQuestions!.length).toBeLessThanOrEqual(3);
    for (const q of whisper.nextQuestions!) {
      expect(q.text.length).toBeGreaterThan(8);
      expect(q.reason.length).toBeGreaterThan(8);
      expect(q.slotLabel).toBeTruthy();
    }
  });
});
