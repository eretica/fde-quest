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
  clone?: (options?: { signal?: AbortSignal }) => Promise<LanguageModelSession>;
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
    '- 「開示してよい事実」に書かれていること以外の具体的な内部情報・数字・機密は絶対に話さない。',
    '- 一方で、商談相手としての自然なコミュニケーション（挨拶・自己紹介・相手が名乗った名前を覚えて呼ぶ・直前の会話の流れを受ける）は人間らしく丁寧に応答してよい。話題を不自然にぶつ切らない。',
    '- 組織名や名前を「〇〇社」「〇〇さん」のような伏せ字にしない。',
    '- 相手（コンサル）が「私」「僕」「自分」と言ったときは相手自身のことであり、あなた（' + p.name + '）のことではない。絶対に混同しない。',
    '- 日本語で2〜3文、自然な話し言葉で返答する。説明口調やメタ発言は禁止。',
    ...behaviorBlock(scenario),
    '- 出力は JSON のみ: {"clientDialogue":"...","expression":"neutral|guarded|sweating|impressed|angry"}',
  ].join('\n');
}

/** 会話履歴からプレイヤー（コンサル）が名乗った名前を決定論で抽出する（Gemini Nano の人称取り違え防止用） */
export function extractPlayerNameFromHistory(
  recentExchanges: Array<{ playerText: string; clientText: string }> | undefined,
  currentUtterance: string
): string | null {
  const texts = [
    ...(recentExchanges ?? []).map((ex) => ex.playerText),
    currentUtterance,
  ];
  const INVALID_NAME_RE = /^(私|わたし|僕|ぼく|俺|おれ|自分|名前|お名前|誰|だれ|何|なに|担当|コンサル|FDE|FD|これ|それ|あれ|ここ|今日|今回|はい|いいえ)$/i;
  const patterns: RegExp[] = [
    /(?:私の名前は|名前は|お名前は)\s*([ぁ-んァ-ヶー一-龠A-Za-z0-9]{1,12}?)(?:です|と申します|といいます|と言います|っていいます|[。、！!？?\s]|$)/,
    /([ぁ-んァ-ヶー一-龠A-Za-z0-9]{1,12}?)(?:と申します|といいます|と言います|っていいます)/,
    /(?:こんにちは|こんばんは|おはよう(?:ございます)?|はじめまして|初めまして)[、,\s]+(?:私は|わたしは|僕は|ぼくは)?\s*([ぁ-んァ-ヶー一-龠A-Za-z0-9]{1,12}?)です(?=[。、！!？?\s]|$)/,
  ];
  let found: string | null = null;
  for (const raw of texts) {
    const t = raw.trim();
    if (!t) continue;
    for (const re of patterns) {
      const m = t.match(re);
      const candidate = m?.[1]?.trim();
      if (candidate && !INVALID_NAME_RE.test(candidate)) {
        found = candidate;
      }
    }
  }
  return found;
}

function buildUserPrompt(params: {
  scenario: LiveMeetingScenario;
  state: LiveMeetingState;
  classification: UtteranceClassification;
  utterance: string;
  allowedFacts: AllowedFact[];
  recentExchanges?: Array<{ playerText: string; clientText: string }>;
}): string {
  const { scenario, state, classification, utterance, allowedFacts, recentExchanges } = params;
  const p = scenario.persona;
  const playerName = extractPlayerNameFromHistory(recentExchanges, utterance);
  const playerLabel = playerName ? `${playerName}さん` : '相手（コンサル）';
  const hook = buildTopicHook(state, scenario);
  const lead = buildLeadWhenLost(state, scenario, utterance);
  const facts =
    allowedFacts.length > 0
      ? allowedFacts.map((f) => `- [${f.code}] ${f.title}: ${f.content}`).join('\n')
      : '（まだ開示してよい事実はありません。挨拶・自己紹介・雑談なら自然に応じ、案件の質問なら曖昧に受け止めて聞き返してください）';
  const identityLines = [
    '【登場人物の整理（取り違え厳禁）】',
    `- あなた（クライアント）: ${p.name}（${scenario.companyName}・${p.department}・${p.title}）`,
    playerName
      ? `- 目の前の相手（コンサル／FDE）: ${playerName}さん（※相手が「私の名前」「私」「僕」と言ったら ${playerName}さん のこと。${p.name} ではない！）`
      : `- 目の前の相手（コンサル／FDE）: まだ名前を名乗っていない（※相手が「私の名前」「私」「僕」と言ったら目の前の相手のこと。${p.name} ではない！）`,
    '',
  ];
  const historyLines =
    recentExchanges && recentExchanges.length > 0
      ? [
          'これまでの会話履歴（相手が名乗った名前や直前の流れを必ず踏まえること）:',
          ...recentExchanges.slice(-6).flatMap((ex, i) => [
            `  [ターン${i + 1} ${playerLabel}] 「${ex.playerText.slice(0, 120)}」`,
            `  [ターン${i + 1} あなた（${p.name}）] 「${ex.clientText.slice(0, 140)}」`,
          ]),
          '',
        ]
      : [];
  return [
    ...identityLines,
    ...historyLines,
    `現在の信頼度: ${state.trust}/100`,
    `相手（${playerLabel}）の意図: ${classification.intents.join(', ') || 'なし'}`,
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
    `${playerLabel}の今回の発言: 「${utterance}」`,
    '',
    `上記を踏まえ、あなた（${p.name}）として ${playerLabel} に返答してください。JSON のみ出力。`,
  ].join('\n');
}

function extractJson(text: string): Record<string, unknown> | null {
  const cleaned = text
    .replace(/```(?:json)?\s*/gi, '')
    .replace(/```/g, '')
    .trim();
  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  if (start < 0 || end <= start) return null;
  const raw = cleaned.slice(start, end + 1);
  try {
    const parsed: unknown = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : null;
  } catch {
    // 軽量モデルが出しがちな末尾カンマ・制御文字を修復して再試行
    try {
      const repaired = raw
        .replace(/,\s*([}\]])/g, '$1')
        .replace(/\r?\n/g, '\\n');
      const parsed: unknown = JSON.parse(repaired);
      return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : null;
    } catch {
      return null;
    }
  }
}

/** 応答テキストを安全に解釈。JSON失敗時は壊れたJSONや前置きを取り除いて自然な台詞を救出する */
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
  // 途中切れ JSON から clientDialogue の値だけ救出を試みる
  const partialMatch = trimmed.match(/"clientDialogue"\s*:\s*"([^"\n]{4,})/);
  if (partialMatch?.[1]) {
    return { clientDialogue: partialMatch[1].trim().slice(0, 400) };
  }
  // JSON でない／壊れている場合は、コードフェンスや前置きを除いたプレーンテキストを採用
  const plain = trimmed
    .replace(/```[a-z]*\n?/gi, '')
    .replace(/```/g, '')
    .replace(/^(?:はい、?.*?(?:返答|出力|JSON).*?[:：]\s*)/i, '')
    .trim();
  if (!plain || plain.startsWith('{')) return null;
  return { clientDialogue: plain.slice(0, 400) };
}

/** 同一シナリオの System Prompt をキャッシュして2ターン目以降の起動を高速化（clone で履歴汚染を防ぐ） */
let cachedBaseSession: { scenarioId: string; session: LanguageModelSession } | null = null;
/** 進行中のプリウォームPromise（完了前にターン1が来ても二重 create を防ぎ待機して再利用する） */
let inflightWarmup: { scenarioId: string; promise: Promise<boolean> } | null = null;

/** テスト・画面切替時のセッション破棄用 */
export function resetBrowserAiSessionCache(): void {
  try {
    cachedBaseSession?.session.destroy?.();
  } catch {
    /* noop */
  }
  cachedBaseSession = null;
  inflightWarmup = null;
}

/** ステージ入室時に裏でベースセッション（System Prompt）を先行作成し、1ターン目の起動待ちを短縮する */
export async function warmupBrowserAiSession(scenario: LiveMeetingScenario): Promise<boolean> {
  const api = getLanguageModelApi();
  if (!api) return false;
  if (cachedBaseSession?.scenarioId === scenario.id) return true;
  if (inflightWarmup?.scenarioId === scenario.id) return inflightWarmup.promise;

  resetBrowserAiSessionCache();
  const promise = (async () => {
    try {
      const base = await api.create({
        initialPrompts: [{ role: 'system', content: buildSystemPrompt(scenario) }],
        expectedOutputs: [{ type: 'text', languages: ['ja'] }],
      });
      if (typeof base.clone === 'function') {
        cachedBaseSession = { scenarioId: scenario.id, session: base };
        return true;
      }
      base.destroy?.();
      return false;
    } catch {
      return false;
    } finally {
      if (inflightWarmup?.scenarioId === scenario.id) {
        inflightWarmup = null;
      }
    }
  })();
  inflightWarmup = { scenarioId: scenario.id, promise };
  return promise;
}

/** 挨拶・自己紹介・名前確認・感謝などの自然な会話か（丸投げ固定文でぶつ切らないため） */
const CONVERSATIONAL_SMALLTALK_RE =
  /(はじめまして|初めまして|よろしく|申します|といいます|と言います|名前|お名前|こんにちは|こんばんは|おはよう|お疲れ|ありがとう|覚えて|聞こえ)/;

export async function generateLiveMeetingReplyWithBrowserAi(params: {
  scenario: LiveMeetingScenario;
  state: LiveMeetingState;
  classification: UtteranceClassification;
  utterance: string;
  allowedFacts: AllowedFact[];
  recentExchanges?: Array<{ playerText: string; clientText: string }>;
}): Promise<{ clientDialogue: string; expression?: Expression; mentorWhisper?: MentorWhisper } | null> {
  // 迷ったら主導する人格（leadsWhenLost）の丸投げ質問は、モデルを呼ばず決定論の優しい案内で返す。
  // ただし挨拶・自己紹介・名前確認などの自然な会話はぶつ切らず必ずLLMへ渡す。
  const relaxed = relaxClassificationForLearning(params.classification, params.state, params.scenario);
  const navigation = buildNavigationReply(params.scenario);
  if (
    navigation &&
    relaxed.intents.length === 1 &&
    relaxed.intents[0] === 'vague_open' &&
    !CONVERSATIONAL_SMALLTALK_RE.test(params.utterance)
  ) {
    return { clientDialogue: navigation, expression: 'neutral' };
  }
  const api = getLanguageModelApi();
  if (!api) return null;
  let turnSession: LanguageModelSession | null = null;
  let shouldDestroyTurnSession = true;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), GENERATE_TIMEOUT_MS);
  try {
    // 進行中の入室プリウォームがあれば完了を待って再利用（二重 create を防ぐ）
    if (inflightWarmup?.scenarioId === params.scenario.id) {
      await inflightWarmup.promise;
    }
    // シナリオが変わったら古いベースセッションを破棄
    if (cachedBaseSession && cachedBaseSession.scenarioId !== params.scenario.id) {
      resetBrowserAiSessionCache();
    }
    if (!cachedBaseSession) {
      const base = await api.create({
        initialPrompts: [{ role: 'system', content: buildSystemPrompt(params.scenario) }],
        expectedOutputs: [{ type: 'text', languages: ['ja'] }],
        signal: controller.signal,
      });
      if (typeof base.clone === 'function') {
        cachedBaseSession = { scenarioId: params.scenario.id, session: base };
      } else {
        turnSession = base;
      }
    }
    if (!turnSession && cachedBaseSession?.session.clone) {
      turnSession = await cachedBaseSession.session.clone({ signal: controller.signal });
    }
    if (!turnSession) return null;
    const text = await turnSession.prompt(buildUserPrompt(params), { signal: controller.signal });
    return parseBrowserAiReply(text);
  } catch {
    // ベースセッション自体が破損した可能性もあるためキャッシュをクリア
    resetBrowserAiSessionCache();
    shouldDestroyTurnSession = false;
    return null;
  } finally {
    clearTimeout(timer);
    if (shouldDestroyTurnSession) {
      try {
        turnSession?.destroy?.();
      } catch {
        /* noop */
      }
    }
  }
}

export interface BrowserAiReviewFeedbackParams {
  scenario: LiveMeetingScenario;
  exchanges: Array<{ turn: number; playerText: string; clientText: string }>;
  score: number;
  rank: string;
  agreed: boolean;
  boardSummary: Array<{ label: string; status: string; goal: boolean }>;
}

export interface RawAiReviewFeedback {
  overallHeadline?: string;
  goodPoints?: string[];
  badPoints?: string[];
  nextTips?: string[];
}

/** ブラウザ内蔵AI（Chrome Prompt API）で会話ログ全体から最終総評（良かった点・悪かった点・改善アクション）を非同期生成する */
export async function generateReviewFeedbackWithBrowserAi(
  params: BrowserAiReviewFeedbackParams
): Promise<RawAiReviewFeedback | null> {
  const api = getLanguageModelApi();
  if (!api) return null;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 25_000);
  let session: LanguageModelSession | null = null;
  try {
    const logLines = params.exchanges
      .slice(-10)
      .map((ex) => `Turn ${ex.turn}:\n  プレイヤー: ${ex.playerText}\n  相手: ${ex.clientText}`)
      .join('\n');
    const boardLines = params.boardSummary
      .map((b) => `- ${b.label}${b.goal ? '(必須)' : ''}: ${b.status}`)
      .join('\n');

    session = await api.create({
      initialPrompts: [
        {
          role: 'system',
          content:
            'あなたはFDE（現場ヒアリングのプロ）の専属メンターです。商談ログ全体を読み、良かった点・悪かった点（もったいなかった点）・今後すぐ活かせる改善アクションを具体的かつ簡潔に日本語のJSONのみで返してください。コードフェンスは付けないこと。',
        },
      ],
      expectedOutputs: [{ type: 'text', languages: ['ja'] }],
      signal: controller.signal,
    });
    const prompt = `案件: ${params.scenario.title} / 相手: ${params.scenario.persona.name}（${params.scenario.persona.title}）
結果: ランク${params.rank}（${params.score}点） / 合意: ${params.agreed ? 'あり' : 'なし'}
確認状況:
${boardLines}

会話ログ:
${logLines || '（やり取りなし）'}

次のJSON形式のみで出力してください:
{"overallHeadline":"1文総評","goodPoints":["良かった点1","良かった点2"],"badPoints":["悪かった点・課題1","悪かった点・課題2"],"nextTips":["次回に活かす具体アクション1","次回に活かす具体アクション2"]}`;

    const raw = await session.prompt(prompt, { signal: controller.signal });
    const start = raw.indexOf('{');
    const end = raw.lastIndexOf('}');
    if (start < 0 || end <= start) return null;
    const parsed = JSON.parse(raw.slice(start, end + 1)) as RawAiReviewFeedback;
    return parsed;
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
