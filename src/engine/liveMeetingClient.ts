import type {
  CitedMaterialLine,
  Expression,
  LiveMeetingScenario,
  LiveMeetingState,
  LiveMeetingTurnEvent,
  MentorWhisper,
  OralRecapResult,
  RecapClassification,
  SilenceResult,
  UtteranceClassification,
} from '@/types';
import {
  advanceMeetingTurn,
  classifyRecapOffline,
  classifyUtteranceOffline,
  evaluateOralRecap,
  handleSilenceTrigger,
} from './liveMeetingDirector';
import { generateLiveMeetingReplyWithBrowserAi } from './browserAiClient';

/**
 * 『AIライブ商談ルーム』クライアント通信アダプタ。
 * 状態の正本は常にクライアント側の決定論 Director。サーバーは分類・演技・囁きの補助のみ。
 */

const REQUEST_TIMEOUT_MS = 60_000;

/** server=⚡AIサーバー連携 / browser_ai=🌐ブラウザ内蔵AI / demo=🧪デモ応答（AIなし） */
export type AiConnectionMode = 'server' | 'browser_ai' | 'demo';

export interface LiveMeetingTurnOutput {
  state: LiveMeetingState;
  event: LiveMeetingTurnEvent;
  classification: UtteranceClassification;
  speakerId: string;
  clientDialogue: string;
  expression: Expression;
  mentorWhisper: MentorWhisper;
  source: 'llm' | 'offline';
  engine?: string;
}

export interface LiveMeetingSilenceOutput {
  state: LiveMeetingState;
  result: SilenceResult;
  source: 'server' | 'offline';
}

export interface LiveMeetingRecapOutput {
  state: LiveMeetingState;
  result: OralRecapResult;
  expression: Expression;
  mentorComment: string;
  source: 'llm' | 'offline';
  engine?: string;
}

const VALID_EXPRESSIONS: readonly Expression[] = [
  'neutral',
  'guarded',
  'sweating',
  'impressed',
  'angry',
];

const toExpression = (v: unknown, fallback: Expression): Expression =>
  VALID_EXPRESSIONS.includes(v as Expression) ? (v as Expression) : fallback;

async function postJson<T>(path: string, body: unknown): Promise<T | null> {
  if (typeof fetch === 'undefined') return null;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const res = await fetch(path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { ok?: boolean; engine?: string; result?: T };
    if (!data.ok || !data.result) return null;
    return Object.assign({}, data.result, { __engine: data.engine }) as T;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

// ---------------------------------------------------------------------------
// オフライン演技（サーバー未起動時）
// ---------------------------------------------------------------------------

/** 事実開示・伏線・地雷の結果から、自然なオフライン返答と表情を決める */
export function buildOfflineClientDialogue(
  scenario: LiveMeetingScenario,
  event: LiveMeetingTurnEvent,
  classification: UtteranceClassification,
  firedSlipTexts: string[]
): { dialogue: string; expression: Expression } {
  const parts: string[] = [];
  let expression: Expression = 'neutral';

  const landmine = scenario.landmines.find((l) => event.landmineIds.includes(l.id));
  if (landmine) {
    const heavy = classification.intents.includes('use_heavy_jargon');
    parts.push(
      heavy
        ? 'えっと……すみません、今のお話、少し専門的で私には難しくて。もう少し身近な言葉で教えていただけますか？'
        : 'うーん、ちょっとそこはすぐには決められなくて……まずは今の状況を一緒に整理させてください。'
    );
    expression = heavy ? 'sweating' : 'guarded';
  } else if (event.revealedFactIds.length > 0) {
    const facts = scenario.facts.filter((f) => event.revealedFactIds.includes(f.id));
    parts.push(...facts.map((f) => f.spokenLine ?? f.content));
    expression = event.recoveredSlipIds.length > 0 ? 'impressed' : 'neutral';
  } else if (classification.intents.includes('vague_open')) {
    parts.push('えっと、具体的にはどのあたりのお話でしょうか？もう少し絞っていただけると答えやすいです。');
    expression = 'guarded';
  } else {
    parts.push('なるほど、そうですね……。もう少し具体的に、現場の状況から確認していただけますか？');
  }

  if (firedSlipTexts.length > 0) {
    parts.push(firedSlipTexts.join(' '));
  }
  return { dialogue: parts.join('\n'), expression };
}

/** サーバー囁きが無いときの、決定論オフライン MentorWhisper（2言い換え例つき） */
export function buildOfflineMentorWhisper(
  scenario: LiveMeetingScenario,
  event: LiveMeetingTurnEvent,
  utterance: string
): MentorWhisper {
  const hasLandmine = event.landmineIds.length > 0;
  const gotSlip = event.recoveredSlipIds.length > 0;
  const impression = hasLandmine
    ? `${scenario.persona.name}さんは少し戸惑っている様子です。`
    : gotSlip
      ? `${scenario.persona.name}さんは「そこに気づいてくれた」と安心しています。`
      : event.revealedFactIds.length > 0
        ? `${scenario.persona.name}さんは話を聞いてもらえて、前向きに答えてくれています。`
        : `${scenario.persona.name}さんは、まだ様子を見ながら話しています。`;

  const base = utterance.trim().replace(/[。！？!?]+$/, '');
  const subject = base.length > 30 ? `${base.slice(0, 30)}…` : base;
  return {
    clientImpression: impression,
    rephraseOptions: [
      {
        style: 'soft',
        label: '柔らかめ（共感型）',
        text: `「${subject || 'そのお話'}」について、普段いちばん困っていらっしゃるのはどんな場面か、差し支えない範囲で教えていただけますか？`,
      },
      {
        style: 'structured',
        label: '構造化（切り分け型）',
        text: `「${subject || 'そのお話'}」を、①誰が ②何を ③月にどのくらい、の3点に分けて、分かる範囲で教えてください。`,
      },
    ],
    focusHint: '資料や相手の一言のうち、まだ触れていない箇所はありませんか？',
  };
}

function sanitizeWhisper(raw: unknown, fallback: MentorWhisper): MentorWhisper {
  const w = raw as Partial<MentorWhisper> | null | undefined;
  if (!w || typeof w !== 'object') return fallback;
  const options = Array.isArray(w.rephraseOptions) ? w.rephraseOptions : [];
  const pick = (style: 'soft' | 'structured') => {
    const found = options.find((o) => o?.style === style && typeof o.text === 'string' && o.text.trim());
    const fb = fallback.rephraseOptions.find((o) => o.style === style);
    return found
      ? {
          style,
          label: style === 'soft' ? '柔らかめ（共感型）' : '構造化（切り分け型）',
          text: found.text,
        }
      : fb;
  };
  const rephraseOptions = [pick('soft'), pick('structured')].filter(
    (o): o is NonNullable<typeof o> => Boolean(o)
  );
  return {
    clientImpression: w.clientImpression?.trim() || fallback.clientImpression,
    rephraseOptions,
    focusHint: w.focusHint?.trim() || fallback.focusHint,
  };
}

// ---------------------------------------------------------------------------
// 公開API
// ---------------------------------------------------------------------------

export async function runLiveMeetingTurn(params: {
  scenario: LiveMeetingScenario;
  state: LiveMeetingState;
  utterance: string;
  inputMode: 'voice' | 'free_text';
  citedMaterialLine?: CitedMaterialLine | null;
  /** 接続モード（既定 server）。server 以外はサーバーを叩かない */
  connectionMode?: AiConnectionMode;
}): Promise<LiveMeetingTurnOutput> {
  const { scenario, state, utterance, inputMode, citedMaterialLine } = params;
  const connectionMode = params.connectionMode ?? 'server';
  const forceOffline = connectionMode !== 'server';
  const offlineClassification = classifyUtteranceOffline(
    utterance,
    state,
    scenario,
    citedMaterialLine
  );

  interface ServerTurnResult {
    classification?: UtteranceClassification;
    reply?: { speakerId?: string; dialogue?: string; expression?: string };
    whisper?: MentorWhisper;
    __engine?: string;
  }
  const server = forceOffline
    ? null
    : await postJson<ServerTurnResult>('/api/live-meeting/turn', {
        scenario,
        state,
        utterance,
        inputMode,
        citedMaterialLine: citedMaterialLine ?? null,
      });

  const serverClassification =
    server?.classification && Array.isArray(server.classification.intents)
      ? server.classification
      : null;
  // サーバー分類でも、引用行・伏線掘り下げはクライアント判定を補完（正本は決定論）
  const classification: UtteranceClassification = serverClassification
    ? {
        ...serverClassification,
        utterance: offlineClassification.utterance,
        citedLineId: serverClassification.citedLineId ?? offlineClassification.citedLineId,
        probedSlipId: serverClassification.probedSlipId ?? offlineClassification.probedSlipId,
      }
    : offlineClassification;

  const advanced = advanceMeetingTurn(state, classification, scenario);
  const offlineWhisper = buildOfflineMentorWhisper(scenario, advanced.event, utterance);
  const serverDialogue = server?.reply?.dialogue?.trim();

  if (server && serverClassification && serverDialogue) {
    const slipTexts = advanced.firedSlips.map((s) => s.text);
    // 演技LLMが伏線の一言を含めていなければ、決定論の伏線文を補う（伏線の欠落を防ぐ）
    const needsSlip = slipTexts.filter((t) => !serverDialogue.includes(t.slice(0, 8)));
    const dialogue = needsSlip.length > 0 ? `${serverDialogue}\n${needsSlip.join(' ')}` : serverDialogue;
    return {
      state: advanced.state,
      event: advanced.event,
      classification,
      speakerId: server.reply?.speakerId || scenario.persona.id,
      clientDialogue: dialogue,
      expression: toExpression(server.reply?.expression, 'neutral'),
      mentorWhisper: sanitizeWhisper(server.whisper, offlineWhisper),
      source: 'llm',
      engine: server.__engine,
    };
  }

  const offline = buildOfflineClientDialogue(
    scenario,
    advanced.event,
    classification,
    advanced.firedSlips.map((s) => s.text)
  );

  if (connectionMode === 'browser_ai') {
    // 状態・許可事実は決定論 Director が確定済み。ブラウザ内蔵AIは言い回しのみ担当
    const generated = await generateLiveMeetingReplyWithBrowserAi({
      scenario,
      state: advanced.state,
      classification,
      utterance,
      allowedFacts: advanced.allowedFacts,
    });
    const text = generated?.clientDialogue.trim();
    if (generated && text) {
      const slipTexts = advanced.firedSlips.map((s) => s.text);
      const needsSlip = slipTexts.filter((t) => !text.includes(t.slice(0, 8)));
      return {
        state: advanced.state,
        event: advanced.event,
        classification,
        speakerId: scenario.persona.id,
        clientDialogue: needsSlip.length > 0 ? `${text}\n${needsSlip.join(' ')}` : text,
        expression: toExpression(generated.expression, offline.expression),
        mentorWhisper: generated.mentorWhisper
          ? sanitizeWhisper(generated.mentorWhisper, offlineWhisper)
          : offlineWhisper,
        source: 'llm',
        engine: 'browser-ai',
      };
    }
  }
  return {
    state: advanced.state,
    event: advanced.event,
    classification,
    speakerId: scenario.persona.id,
    clientDialogue: offline.dialogue,
    expression: offline.expression,
    mentorWhisper: offlineWhisper,
    source: 'offline',
  };
}

export async function runLiveMeetingSilence(params: {
  scenario: LiveMeetingScenario;
  state: LiveMeetingState;
  connectionMode?: AiConnectionMode;
}): Promise<LiveMeetingSilenceOutput> {
  const { scenario, state } = params;
  const forceOffline = (params.connectionMode ?? 'server') !== 'server';
  // 状態遷移は常に決定論 Director が正本。サーバー結果は同一ロジックだが、失敗時も同じ結果になる
  const local = handleSilenceTrigger(state, scenario);
  const { state: nextState, ...result } = local;
  const server = forceOffline
    ? null
    : await postJson<SilenceResult>('/api/live-meeting/silence', { scenario, state });
  if (server && typeof server.text === 'string' && server.text.trim()) {
    return {
      state: nextState,
      result: {
        kind: result.kind,
        speakerId: server.speakerId || result.speakerId,
        text: server.text,
        slipId: result.slipId,
      },
      source: 'server',
    };
  }
  return { state: nextState, result, source: 'offline' };
}

export async function runLiveMeetingRecap(params: {
  scenario: LiveMeetingScenario;
  state: LiveMeetingState;
  recapText: string;
  inputMode: 'voice' | 'free_text';
  connectionMode?: AiConnectionMode;
}): Promise<LiveMeetingRecapOutput> {
  const { scenario, state, recapText, inputMode } = params;
  const forceOffline = (params.connectionMode ?? 'server') !== 'server';

  interface ServerRecapResult {
    agreed?: boolean;
    coveredTopicIds?: string[];
    violatedPromises?: string[];
    clientReply?: string;
    mentorComment?: string;
    __engine?: string;
  }
  const server = forceOffline
    ? null
    : await postJson<ServerRecapResult>('/api/live-meeting/recap', {
        scenario,
        state,
        utterance: recapText,
        inputMode,
      });

  const offlineClassification = classifyRecapOffline(recapText, scenario);
  const classification: RecapClassification =
    server && Array.isArray(server.coveredTopicIds) && Array.isArray(server.violatedPromises)
      ? {
          utterance: offlineClassification.utterance,
          coveredTopicIds: server.coveredTopicIds,
          violatedPromises: server.violatedPromises,
        }
      : offlineClassification;

  const evaluated = evaluateOralRecap(state, classification, scenario);
  const { state: nextState, event: _event, ...result } = evaluated;
  void _event;
  const serverReply = server?.clientReply?.trim();
  // サーバーは開示済み事実との照合・必須論点を知らない（ADR-0020）。合否が食い違う返答は採用しない
  const serverReplyUsable =
    Boolean(serverReply) &&
    server?.agreed === result.agreed &&
    result.ungroundedTopicIds.length === 0;
  const finalResult: OralRecapResult = serverReplyUsable
    ? { ...result, clientReply: serverReply! }
    : result;
  return {
    state: nextState,
    result: finalResult,
    expression: finalResult.agreed ? 'impressed' : result.violatedPromises.length > 0 ? 'angry' : 'guarded',
    mentorComment: server?.mentorComment?.trim() ?? '',
    source: server ? 'llm' : 'offline',
    engine: server?.__engine,
  };
}
