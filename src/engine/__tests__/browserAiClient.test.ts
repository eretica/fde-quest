import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  generateLiveMeetingReplyWithBrowserAi,
  parseBrowserAiReply,
  resetBrowserAiSessionCache,
} from '@/engine/browserAiClient';
import { MEETING_00_HR_ONBOARDING } from '@/data';
import {
  classifyUtteranceOffline,
  createInitialLiveMeetingState,
} from '@/engine/liveMeetingDirector';

describe('browserAiClient: 応答パース耐性とセッション再利用', () => {
  afterEach(() => {
    resetBrowserAiSessionCache();
    delete (globalThis as { LanguageModel?: unknown }).LanguageModel;
  });

  it('正常なJSONをclientDialogueとexpressionに解釈する', () => {
    const res = parseBrowserAiReply(
      '{"clientDialogue":"毎月120件ほど来ています。","expression":"sweating"}'
    );
    expect(res).toEqual({
      clientDialogue: '毎月120件ほど来ています。',
      expression: 'sweating',
    });
  });

  it('コードフェンス・末尾カンマ付きJSONを修復して解釈する', () => {
    const res = parseBrowserAiReply(
      '```json\n{"clientDialogue":"確認してみますね。", "expression":"neutral",}\n```'
    );
    expect(res).toEqual({
      clientDialogue: '確認してみますね。',
      expression: 'neutral',
    });
  });

  it('途中で切れたJSONからclientDialogueの本文を救出する', () => {
    const res = parseBrowserAiReply(
      '{"clientDialogue":"共有フォルダの件ですが、今確認したところ'
    );
    expect(res?.clientDialogue).toBe('共有フォルダの件ですが、今確認したところ');
  });

  it('前置き付きプレーンテキストから自然な台詞だけを抽出する', () => {
    const res = parseBrowserAiReply(
      'はい、以下が返答です：なるほど、まずは件数から確認しましょう。'
    );
    expect(res?.clientDialogue).toBe('なるほど、まずは件数から確認しましょう。');
  });

  it('同一シナリオではLanguageModel.createを1回だけ呼び、2ターン目以降はcloneで高速再利用する', async () => {
    const promptMock = vi.fn().mockResolvedValue('{"clientDialogue":"確認しますね。","expression":"neutral"}');
    const cloneDestroyMock = vi.fn();
    const cloneMock = vi.fn().mockResolvedValue({ prompt: promptMock, destroy: cloneDestroyMock });
    const createMock = vi.fn().mockResolvedValue({
      prompt: promptMock,
      clone: cloneMock,
      destroy: vi.fn(),
    });
    (globalThis as { LanguageModel?: unknown }).LanguageModel = { create: createMock };

    const state = createInitialLiveMeetingState(MEETING_00_HR_ONBOARDING);
    const classification = classifyUtteranceOffline('毎月何件くらいですか？', state, MEETING_00_HR_ONBOARDING);
    const baseArgs = {
      scenario: MEETING_00_HR_ONBOARDING,
      state,
      classification,
      utterance: '毎月何件くらいですか？',
      allowedFacts: [],
    };

    const r1 = await generateLiveMeetingReplyWithBrowserAi(baseArgs);
    const r2 = await generateLiveMeetingReplyWithBrowserAi(baseArgs);
    expect(r1?.clientDialogue).toBe('確認しますね。');
    expect(r2?.clientDialogue).toBe('確認しますね。');
    expect(createMock).toHaveBeenCalledTimes(1);
    expect(cloneMock).toHaveBeenCalledTimes(2);
    expect(cloneDestroyMock).toHaveBeenCalledTimes(2);
  });
});
