import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  extractPlayerNameFromHistory,
  generateLiveMeetingReplyWithBrowserAi,
  parseBrowserAiReply,
  resetBrowserAiSessionCache,
  warmupBrowserAiSession,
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

  it('自己紹介・名前確認は固定案内でぶつ切られず、直近の会話履歴（名前）がプロンプトへ渡される', async () => {
    const promptMock = vi
      .fn()
      .mockResolvedValue('{"clientDialogue":"はい、田中さんですね！よろしくお願いします。","expression":"neutral"}');
    const createMock = vi.fn().mockResolvedValue({
      prompt: promptMock,
      clone: vi.fn().mockResolvedValue({ prompt: promptMock, destroy: vi.fn() }),
      destroy: vi.fn(),
    });
    (globalThis as { LanguageModel?: unknown }).LanguageModel = { create: createMock };

    const state = createInitialLiveMeetingState(MEETING_00_HR_ONBOARDING);
    const askNameCls = classifyUtteranceOffline('私の名前を覚えていますか？', state, MEETING_00_HR_ONBOARDING);

    const res = await generateLiveMeetingReplyWithBrowserAi({
      scenario: MEETING_00_HR_ONBOARDING,
      state,
      classification: askNameCls,
      utterance: '私の名前を覚えていますか？',
      allowedFacts: [],
      recentExchanges: [
        {
          playerText: 'はじめまして、田中と申します！よろしくお願いします。',
          clientText: 'はじめまして、田中さん！本日はよろしくお願いいたします。',
        },
      ],
    });
    expect(res?.clientDialogue).toContain('田中');
    expect(promptMock).toHaveBeenCalledTimes(1);
    const sentPrompt = String(promptMock.mock.calls[0]?.[0] ?? '');
    expect(sentPrompt).toContain('田中と申します');
    expect(sentPrompt).toContain('田中さん');
    expect(sentPrompt).toContain('登場人物の整理');
    expect(sentPrompt).toContain('これまでの会話履歴');
  });

  it('extractPlayerNameFromHistory が「こんにちは、マナイです。」などの名乗りを正しく抽出する', () => {
    expect(
      extractPlayerNameFromHistory(
        [{ playerText: 'こんにちは、マナイです。', clientText: 'こんにちは、マナイさん。' }],
        '私の名前って何でしたっけ？'
      )
    ).toBe('マナイ');
    expect(extractPlayerNameFromHistory([], 'はじめまして、佐藤と申します。')).toBe('佐藤');
    expect(extractPlayerNameFromHistory([], '私の名前は山田です')).toBe('山田');
  });

  it('warmupBrowserAiSession は initialPrompts を渡してベースセッションを先行作成し、1ターン目から clone 再利用する', async () => {
    const promptMock = vi.fn().mockResolvedValue('{"clientDialogue":"こんにちは！","expression":"neutral"}');
    const cloneMock = vi.fn().mockResolvedValue({ prompt: promptMock, destroy: vi.fn() });
    const createMock = vi.fn().mockResolvedValue({
      prompt: promptMock,
      clone: cloneMock,
      destroy: vi.fn(),
    });
    (globalThis as { LanguageModel?: unknown }).LanguageModel = { create: createMock };

    const ok = await warmupBrowserAiSession(MEETING_00_HR_ONBOARDING);
    expect(ok).toBe(true);
    expect(createMock).toHaveBeenCalledTimes(1);
    const createArgs = createMock.mock.calls[0]?.[0] as Record<string, unknown>;
    expect(Array.isArray(createArgs?.initialPrompts)).toBe(true);
    expect(createArgs?.systemPrompt).toBeUndefined();

    const state = createInitialLiveMeetingState(MEETING_00_HR_ONBOARDING);
    const cls = classifyUtteranceOffline('こんにちは、マナイです。', state, MEETING_00_HR_ONBOARDING);
    await generateLiveMeetingReplyWithBrowserAi({
      scenario: MEETING_00_HR_ONBOARDING,
      state,
      classification: cls,
      utterance: 'こんにちは、マナイです。',
      allowedFacts: [],
    });
    // プリウォーム済みなので create は増えず、1ターン目から clone で返る
    expect(createMock).toHaveBeenCalledTimes(1);
    expect(cloneMock).toHaveBeenCalledTimes(1);
  });
});
