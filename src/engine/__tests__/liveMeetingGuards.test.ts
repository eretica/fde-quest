/**
 * ADR-0021: ポリシー解決（プリセット＋上書き）と、サーバー演技との整合防御（漏洩・欠落補足・講評差し替え）
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  LIVE_MEETING_SCENARIOS,
  MEETING_00_HR_ONBOARDING as S1,
  MEETING_01_UNIV_GRANT_CHECK as S2,
} from '@/data/liveMeetings';
import type { LiveMeetingScenario, UtteranceClassification } from '@/types';
import { createInitialLiveMeetingState } from '../liveMeetingDirector';
import {
  buildBehaviorPromptLines,
  listPolicyProblems,
  resolveLearningPolicy,
  resolvePersonaBehavior,
} from '../liveMeetingPolicy';
import {
  buildOfflineRecapComment,
  isFactLikelySpoken,
  runLiveMeetingRecap,
  runLiveMeetingTurn,
} from '../liveMeetingClient';

function mockServer(result: unknown) {
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => ({
      ok: true,
      json: async () => ({ ok: true, engine: 'mock', result }),
    }))
  );
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const F01_CLS: UtteranceClassification = {
  utterance: 'どんな問い合わせが多いですか？',
  intents: ['ask_workflow'],
  matchedFactIds: ['F-01'],
  probedSlipId: null,
  citedLineId: null,
  jargonTerms: [],
};
const F01 = S1.facts.find((f) => f.id === 'F-01')!;

describe('ポリシー解決（presets.json）', () => {
  it('全シナリオのプリセット指定は正しい', () => {
    for (const sc of LIVE_MEETING_SCENARIOS) expect(listPolicyProblems(sc)).toEqual([]);
  });

  it('ステージ1=案内役＋チュートリアル、ステージ2=標準', () => {
    expect(resolvePersonaBehavior(S1)).toEqual({
      leadsWhenLost: true,
      hookStyle: 'explicit',
      jargonAffinity: 'avoid',
      answerStyle: 'structured',
    });
    expect(resolveLearningPolicy(S1)).toEqual({
      classification: 'broad',
      vagueQuestionPenalty: 0,
      trustGain: 'intent',
    });
    expect(resolvePersonaBehavior(S2).leadsWhenLost).toBe(false);
    expect(resolvePersonaBehavior(S2).hookStyle).toBe('none');
    expect(resolveLearningPolicy(S2)).toEqual({
      classification: 'standard',
      vagueQuestionPenalty: 3,
      trustGain: 'progress_only',
    });
  });

  it('案件 overrides はプリセットより優先し、behavior と learning は独立', () => {
    const sc: LiveMeetingScenario = {
      ...S2,
      persona: { ...S2.persona, behavior: { preset: 'cooperative_guide', overrides: { hookStyle: 'subtle' } } },
    };
    expect(resolvePersonaBehavior(sc).hookStyle).toBe('subtle');
    expect(resolvePersonaBehavior(sc).leadsWhenLost).toBe(true);
    expect(resolveLearningPolicy(sc).classification).toBe('standard');
  });

  it('不正値は警告して既定（プリセット値）にフォールバック', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const sc = {
      ...S2,
      id: 'bad_policy_case',
      persona: { ...S2.persona, behavior: { preset: 'nope', overrides: { hookStyle: 'loud' } } },
      learning: { preset: 'tutorial', overrides: { vagueQuestionPenalty: -5 } },
    } as unknown as LiveMeetingScenario;
    expect(resolvePersonaBehavior(sc).hookStyle).toBe('none');
    expect(resolveLearningPolicy(sc).vagueQuestionPenalty).toBe(0);
    expect(listPolicyProblems(sc).length).toBe(3);
    expect(warn).toHaveBeenCalled();
  });

  it('振る舞いからプロンプト指示行を作る（標準は留保のみ・主導なし）', () => {
    const s1 = buildBehaviorPromptLines(resolvePersonaBehavior(S1), 'NAV');
    expect(s1.some((l) => l.includes('「NAV」'))).toBe(true);
    expect(s1.some((l) => l.includes('お話ししますね'))).toBe(true);
    const s2 = buildBehaviorPromptLines(resolvePersonaBehavior(S2), 'NAV');
    expect(s2.join('')).not.toContain('お話ししますね');
    expect(s2.join('')).not.toContain('NAV');
  });
});

describe('サーバー演技との整合防御（runLiveMeetingTurn）', () => {
  it('漏洩: サーバーが許可した事実がクライアント判定で未許可なら、サーバー台詞・囁きを捨ててオフライン応答', async () => {
    mockServer({
      classification: F01_CLS,
      allowedFactIds: ['F-01', 'C-01'],
      reply: { speakerId: 'misaki_sato', dialogue: '規程は共有フォルダに点在していて最新版が分かりません。', expression: 'neutral' },
      whisper: { clientImpression: 'LEAKED', rephraseOptions: [] },
    });
    const out = await runLiveMeetingTurn({
      scenario: S1,
      state: createInitialLiveMeetingState(S1),
      utterance: 'どんな問い合わせが多いですか？',
      inputMode: 'free_text',
    });
    expect(out.event.allowedFactIds).toEqual(['F-01']);
    expect(out.source).toBe('offline');
    expect(out.engine).toBe('leak-guard');
    expect(out.clientDialogue).not.toContain('点在');
    expect(out.clientDialogue).toContain(F01.spokenLine);
    expect(out.mentorWhisper.clientImpression).not.toBe('LEAKED');
  });

  it('欠落補足: 今回開示した事実をサーバー台詞が語っていなければ、決定論の台詞を補う', async () => {
    mockServer({
      classification: F01_CLS,
      allowedFactIds: ['F-01'],
      reply: { dialogue: 'ありがとうございます。そうですね、どこからお話ししましょうか。' },
    });
    const out = await runLiveMeetingTurn({
      scenario: S1,
      state: createInitialLiveMeetingState(S1),
      utterance: 'どんな問い合わせが多いですか？',
      inputMode: 'free_text',
    });
    expect(out.source).toBe('llm');
    expect(out.clientDialogue.startsWith('ありがとうございます。')).toBe(true);
    expect(out.clientDialogue).toContain(F01.spokenLine);
  });

  it('欠落補足: 言い換えて語っていれば補わない（台詞を重複させない）', async () => {
    const said = '新入社員さんからの給与や経費の質問が、体感で毎月120件以上あるんです。';
    mockServer({ classification: F01_CLS, allowedFactIds: ['F-01'], reply: { dialogue: said } });
    const out = await runLiveMeetingTurn({
      scenario: S1,
      state: createInitialLiveMeetingState(S1),
      utterance: 'どんな問い合わせが多いですか？',
      inputMode: 'free_text',
    });
    expect(out.clientDialogue.startsWith(said)).toBe(true);
    expect(out.clientDialogue).not.toContain(F01.spokenLine);
  });

  it('欠落補足: サーバーが許可していなかった事実は、照合せず必ず補う', async () => {
    mockServer({
      classification: F01_CLS,
      allowedFactIds: [],
      reply: { dialogue: '問い合わせの件ですね、給与の質問が多いです。' },
    });
    const out = await runLiveMeetingTurn({
      scenario: S1,
      state: createInitialLiveMeetingState(S1),
      utterance: 'どんな問い合わせが多いですか？',
      inputMode: 'free_text',
    });
    expect(out.source).toBe('llm');
    expect(out.clientDialogue).toContain(F01.spokenLine);
  });

  it('isFactLikelySpoken: 無関係な台詞は false、数字・キーワードで語っていれば true', () => {
    expect(isFactLikelySpoken(F01, 'よろしくお願いします。')).toBe(false);
    expect(isFactLikelySpoken(F01, '月に120件くらいですね')).toBe(true);
    expect(isFactLikelySpoken(F01, '有給とPCの問い合わせが多いです')).toBe(true);
  });
});

describe('口頭リキャップ: サーバー応答不採用なら講評も決定論', () => {
  const recapText = 'まとめます。来月までに全自動で導入します。';

  it('合否が食い違うとき、返答も講評もサーバーのものを使わない', async () => {
    mockServer({
      agreed: true,
      coveredTopicIds: S1.closing.requiredTopics.map((t) => t.id),
      violatedPromises: [],
      clientReply: 'SERVER_REPLY',
      mentorComment: 'SERVER_COMMENT',
    });
    const out = await runLiveMeetingRecap({
      scenario: S1,
      state: createInitialLiveMeetingState(S1),
      recapText,
      inputMode: 'free_text',
    });
    expect(out.result.agreed).toBe(false);
    expect(out.result.clientReply).not.toBe('SERVER_REPLY');
    expect(out.mentorComment).not.toBe('SERVER_COMMENT');
    expect(out.mentorComment).toBe(buildOfflineRecapComment(out.result));
  });

  it('サーバー応答を採用できるときは講評もサーバーのもの', async () => {
    mockServer({
      agreed: false,
      coveredTopicIds: [],
      violatedPromises: [],
      clientReply: 'SERVER_REPLY',
      mentorComment: 'SERVER_COMMENT',
    });
    const out = await runLiveMeetingRecap({
      scenario: S1,
      state: createInitialLiveMeetingState(S1),
      recapText: 'えっと、まとめると、よろしくお願いします。',
      inputMode: 'free_text',
    });
    expect(out.result.agreed).toBe(false);
    expect(out.result.clientReply).toBe('SERVER_REPLY');
    expect(out.mentorComment).toBe('SERVER_COMMENT');
  });
});
