import type {
  AllowedFact,
  Expression,
  LiveMeetingScenario,
  LiveMeetingState,
  MentorWhisper,
  UtteranceClassification,
} from '@/types';
import {
  buildLeadWhenLost,
  buildNavigationReply,
  buildTopicHook,
  relaxClassificationForLearning,
} from './liveMeetingDirector';
import {
  BEHAVIOR_PROMPT_HEADER,
  buildBehaviorPromptLines,
  POLICY_FALLBACK_TEXT,
  resolvePersonaBehavior,
} from './liveMeetingPolicy';

/**
 * Chrome ブラウザ内蔵AI（Gemini Nano / Prompt API）ラッパー。
 * 3層分離: 状態・開示判定は決定論 Director が正本。ここは許可済み事実（allowedFacts）の「言い回し」だけを担当し、
 * 未開示事実は一切渡さない。
 */

export type BrowserAiAvailability = 'available' | 'downloadable' | 'downloading' | 'unavailable';

export interface BrowserAiAvailabilityResult {
  status: BrowserAiAvailability;
  detail: string;
}

interface LanguageModelSession {
  prompt(input: string, options?: { signal?: AbortSignal }): Promise<string>;
  destroy?: () => void;
}

interface LanguageModelApi {
  availability?: (options?: Record<string, unknown>) => Promise<string>;
  /** 旧API（chrome.ai 時代） */
  capabilities?: () => Promise<{ available?: string }>;
  create: (options?: Record<string, unknown>) => Promise<LanguageModelSession>;
}

const GENERATE_TIMEOUT_MS = 30_000;

const VALID_EXPRESSIONS: readonly Expression[] = [
  'neutral',
  'guarded',
  'sweating',
  'impressed',
  'angry',
];

function getLanguageModelApi(): LanguageModelApi | null {
  const g = globalThis as unknown as {
    LanguageModel?: LanguageModelApi;
    ai?: { languageModel?: LanguageModelApi };
  };
  return g.LanguageModel ?? g.ai?.languageModel ?? null;
}

function normalizeStatus(raw: string | undefined): BrowserAiAvailability {
  switch (raw) {
    case 'available':
    case 'readily':
      return 'available';
    case 'downloadable':
    case 'after-download':
      return 'downloadable';
    case 'downloading':
      return 'downloading';
    default:
      return 'unavailable';
  }
}

export async function checkBrowserAiAvailability(): Promise<BrowserAiAvailabilityResult> {
  const api = getLanguageModelApi();
  if (!api) {
    return {
      status: 'unavailable',
      detail: 'このブラウザには Prompt API（LanguageModel）がありません。デスクトップ版 Chrome の最新版が必要です。',
    };
  }
  try {
    let raw: string | undefined;
    if (typeof api.availability === 'function') {
      raw = await api.availability({ expectedOutputs: [{ type: 'text', languages: ['ja'] }] });
    } else if (typeof api.capabilities === 'function') {
      raw = (await api.capabilities()).available;
    }
    const status = normalizeStatus(raw);
    const detail: Record<BrowserAiAvailability, string> = {
      available: 'ブラウザ内蔵AI（Gemini Nano）が利用できます。',
      downloadable: 'モデルが未ダウンロードです。有効化後、初回利用時にダウンロードされます。',
      downloading: 'モデルをダウンロード中です。完了までお待ちください。',
      unavailable: 'この環境ではブラウザ内蔵AIを利用できません。フラグ設定を確認してください。',
    };
    return { status, detail: detail[status] };
  } catch (e) {
    return {
      status: 'unavailable',
      detail: `ブラウザ内蔵AIの状態確認に失敗しました: ${e instanceof Error ? e.message : String(e)}`,
    };
  }
}

/** persona.behavior から振る舞い指示を作る（指示なしなら空） */
function behaviorBlock(scenario: LiveMeetingScenario): string[] {
  const lines = buildBehaviorPromptLines(
    resolvePersonaBehavior(scenario),
    buildNavigationReply(scenario) ?? POLICY_FALLBACK_TEXT.navigationReply
  );
  return lines.length > 0 ? [`【${BEHAVIOR_PROMPT_HEADER.replace(/^#\s*/, '')}】`, ...lines.map((l) => `- ${l}`)] : [];
}

function buildSystemPrompt(scenario: LiveMeetingScenario): string {
  const p = scenario.persona;
  return [
    `あなたは商談の相手「${p.name}」（${scenario.companyName}・${p.department}・${p.title}）を演じる。`,
    `性格: ${p.personality}`,
    `専門用語への反応: ${p.jargonReactionStyle}`,
    '【厳守】',
    '- 「開示してよい事実」に書かれていること以外の具体的な内部情報・数字は絶対に話さない。',
    '- 日本語で2〜3文、自然な話し言葉で返答する。説明口調やメタ発言は禁止。',
    ...behaviorBlock(scenario),
    '- 出力は JSON のみ: {"clientDialogue":"...","expression":"neutral|guarded|sweating|impressed|angry"}',
  ].join('\n');
}

function buildUserPrompt(params: {
  scenario: LiveMeetingScenario;
  state: LiveMeetingState;
  classification: UtteranceClassification;
  utterance: string;
  allowedFacts: AllowedFact[];
}): string {
  const { scenario, state, classification, utterance, allowedFacts } = params;
  const hook = buildTopicHook(state, scenario);
  const lead = buildLeadWhenLost(state, scenario, utterance);
  const facts =
    allowedFacts.length > 0
      ? allowedFacts.map((f) => `- [${f.code}] ${f.title}: ${f.content}`).join('\n')
      : '（まだ開示してよい事実はありません。曖昧に受け止め、質問を返してください）';
  return [
    `現在の信頼度: ${state.trust}/100`,
    `相手（コンサル）の意図: ${classification.intents.join(', ') || 'なし'}`,
    '開示してよい事実:',
    facts,
    ...(lead
      ? ['', `担当者からの主導（相手が迷っているので、返答の最後に添える）: 「${lead}」`]
      : hook
        ? [
            '',
            resolvePersonaBehavior(scenario).hookStyle === 'explicit'
              ? `次の話題フック（返答の最後に自然に添える）: 「${hook}」`
              : `次の話題フック（会話が自然に続くときだけ添えてよい）: 「${hook}」`,
          ]
        : []),
    '',
    `コンサルの発言: 「${utterance}」`,
    '',
    '上記を踏まえ、クライアントとして返答してください。JSON のみ出力。',
  ].join('\n');
}

function extractJson(text: string): Record<string, unknown> | null {
  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  if (start < 0 || end <= start) return null;
  try {
    const parsed: unknown = JSON.parse(text.slice(start, end + 1));
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

/** 応答テキストを安全に解釈。JSON失敗時はプレーンテキストをそのまま台詞として活かす */
export function parseBrowserAiReply(
  text: string
): { clientDialogue: string; expression?: Expression; mentorWhisper?: MentorWhisper } | null {
  const trimmed = text.trim();
  if (!trimmed) return null;
  const json = extractJson(trimmed);
  if (json) {
    const dialogue = typeof json.clientDialogue === 'string' ? json.clientDialogue.trim() : '';
    if (dialogue) {
      const expression = VALID_EXPRESSIONS.includes(json.expression as Expression)
        ? (json.expression as Expression)
        : undefined;
      return { clientDialogue: dialogue, expression };
    }
  }
  // JSON でない／壊れている場合は、コードフェンス等を除いたプレーンテキストを採用
  const plain = trimmed
    .replace(/```[a-z]*\n?/gi, '')
    .replace(/```/g, '')
    .trim();
  if (!plain || plain.startsWith('{')) return null;
  return { clientDialogue: plain.slice(0, 400) };
}

export async function generateLiveMeetingReplyWithBrowserAi(params: {
  scenario: LiveMeetingScenario;
  state: LiveMeetingState;
  classification: UtteranceClassification;
  utterance: string;
  allowedFacts: AllowedFact[];
}): Promise<{ clientDialogue: string; expression?: Expression; mentorWhisper?: MentorWhisper } | null> {
  // 迷ったら主導する人格（leadsWhenLost）の丸投げ質問は、モデルを呼ばず決定論の優しい案内で返す
  const relaxed = relaxClassificationForLearning(params.classification, params.state, params.scenario);
  const navigation = buildNavigationReply(params.scenario);
  if (navigation && relaxed.intents.length === 1 && relaxed.intents[0] === 'vague_open') {
    return { clientDialogue: navigation, expression: 'neutral' };
  }
  const api = getLanguageModelApi();
  if (!api) return null;
  let session: LanguageModelSession | null = null;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), GENERATE_TIMEOUT_MS);
  try {
    session = await api.create({
      initialPrompts: [{ role: 'system', content: buildSystemPrompt(params.scenario) }],
      expectedOutputs: [{ type: 'text', languages: ['ja'] }],
      signal: controller.signal,
    });
    const text = await session.prompt(buildUserPrompt(params), { signal: controller.signal });
    return parseBrowserAiReply(text);
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
    try {
      session?.destroy?.();
    } catch {
      /* noop */
    }
  }
}
