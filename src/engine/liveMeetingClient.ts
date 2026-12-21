import type {
  CitedMaterialLine,
  MeetingFact,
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
  buildLeadWhenLost,
  buildNavigationReply,
  buildTopicHook,
  classifyRecapOffline,
  findNegatedTopicIds,
  classifyUtteranceOffline,
  evaluateOralRecap,
  handleSilenceTrigger,
} from './liveMeetingDirector';
import { resolvePersonaBehavior } from './liveMeetingPolicy';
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

/**
 * オフライン（デモ）応答への人格の誘導（persona.behavior に従う。ADR-0021）。
 * leadsWhenLost: 丸投げだけなら優しい案内に差し替え、迷いの発話には担当者主導の一言を添える。
 * hookStyle=explicit: 主導が無ければ次の話題フックを添える。地雷・伏線のターンは何も足さない。
 */
export function applyOfflinePersonaGuidance(
  scenario: LiveMeetingScenario,
  stateAfter: LiveMeetingState,
  event: LiveMeetingTurnEvent,
  utterance: string,
  base: { dialogue: string; expression: Expression }
): { dialogue: string; expression: Expression } {
  const navigation = buildNavigationReply(scenario);
  if (navigation && event.intents.length === 1 && event.intents[0] === 'vague_open') {
    return { dialogue: navigation, expression: 'neutral' };
  }
  const behavior = resolvePersonaBehavior(scenario);
  const extra =
    buildLeadWhenLost(stateAfter, scenario, utterance) ??
    (behavior.hookStyle === 'explicit' ? buildTopicHook(stateAfter, scenario) : null);
  if (extra && event.landmineIds.length === 0 && event.firedSlipIds.length === 0) {
    return { dialogue: `${base.dialogue}\n${extra}`, expression: base.expression };
  }
  return base;
}

const normalizeLoose = (text: string) =>
  text.normalize('NFKC').toLowerCase().replace(/[\s、。，．,.！？!?「」『』（）()…・ー〜~]/g, '');

/**
 * 演技LLMの返答が、この事実を語っていそうか（簡易照合。過剰な補足で台詞を重複させないため寛容に判定）。
 * 台詞・内容の連続8文字一致 / 内容中の数字の一致 / 事実キーワード2語以上 のいずれかで「語った」とみなす
 */
export function isFactLikelySpoken(fact: MeetingFact, dialogue: string): boolean {
  const hay = normalizeLoose(dialogue);
  if (!hay) return false;
  for (const src of [fact.spokenLine, fact.content]) {
    const c = normalizeLoose(src ?? '');
    for (let i = 0; i + 8 <= c.length; i += 2) {
      if (hay.includes(c.slice(i, i + 8))) return true;
    }
  }
  // 数字は単位（直後の1文字）込みで照合する（「3」単独の偶然一致を避ける。例: 120件 / 3割）
  const numbers = normalizeLoose(fact.content).match(/\d+(?:\.\d+)?[^\d]/g) ?? [];
  if (numbers.some((n) => hay.includes(n))) return true;
  const keywords = (fact.keywords ?? []).map(normalizeLoose).filter(Boolean);
  const hits = keywords.filter((k) => hay.includes(k)).length;
  return hits >= Math.min(2, keywords.length || 2);
}

/**
 * 回答契約: クライアントが今回開示した事実を、演技LLMが語っていなければ決定論の台詞で補う
 * （ボードだけ埋まって相手は何も言っていない、を防ぐ）。
 * serverAllowedFactIds を渡すと、サーバーが許可していなかった事実は照合せず必ず補う。
 */
export function supplementUnspokenFacts(
  scenario: LiveMeetingScenario,
  revealedFactIds: readonly string[],
  dialogue: string,
  serverAllowedFactIds?: readonly string[] | null
): string[] {
  const serverAllowed = serverAllowedFactIds ? new Set(serverAllowedFactIds) : null;
  return scenario.facts
    .filter((f) => revealedFactIds.includes(f.id))
    .filter((f) => (serverAllowed && !serverAllowed.has(f.id)) || !isFactLikelySpoken(f, dialogue))
    .map((f) => f.spokenLine ?? f.content);
}

/** 演技LLMの返答に伏線の一言が無ければ、決定論の伏線文を補う（伏線の欠落を防ぐ） */
function missingSlipTexts(slipTexts: readonly string[], dialogue: string): string[] {
  return slipTexts.filter((t) => !dialogue.includes(t.slice(0, 8)));
}

function composeDialogue(main: string, factLines: readonly string[], slipLines: readonly string[]): string {
  return [main, ...factLines, ...(slipLines.length > 0 ? [slipLines.join(' ')] : [])].join('\n');
}

/** 口頭リキャップの決定論の講評（サーバー講評が無い／不採用のとき） */
export function buildOfflineRecapComment(result: OralRecapResult): string {
  if (result.violatedPromises.length > 0) {
    return `未確認のまま「${result.violatedPromises[0]}」に触れてしまいました。確認前のことは「未確認」と明言してまとめ直しましょう。`;
  }
  if (result.ungroundedTopicIds.length > 0) {
    return 'まだ相手から聞いていない論点が混ざっています。聞き出した事実だけでまとめ直しましょう。';
  }
  if (!result.agreed) {
    return '押さえるべき論点がまだ足りません。ボードの未確認の枠を見直してから、もう一度まとめましょう。';
  }
  return '聞き出した事実に沿って整理でき、合意につながりました。';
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
    /** サーバー側ミラーが演技LLMに渡した許可事実 */
    allowedFactIds?: string[];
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

  const slipTexts = advanced.firedSlips.map((s) => s.text);
  const serverAllowed = Array.isArray(server?.allowedFactIds) ? server.allowedFactIds : null;
  // 漏洩防御: サーバーが演技LLMに許可した事実のうち、クライアントの最終判定では許可されないものがあれば
  // その台詞・囁きは採用しない（未開示の内容を語っている恐れ）。決定論の応答へフォールバックする
  const serverLeakRisk =
    serverAllowed !== null && serverAllowed.some((id) => !advanced.event.allowedFactIds.includes(id));

  if (server && serverClassification && serverDialogue && !serverLeakRisk) {
    const dialogue = composeDialogue(
      serverDialogue,
      supplementUnspokenFacts(scenario, advanced.event.revealedFactIds, serverDialogue, serverAllowed),
      missingSlipTexts(slipTexts, serverDialogue)
    );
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
      return {
        state: advanced.state,
        event: advanced.event,
        classification,
        speakerId: scenario.persona.id,
        clientDialogue: composeDialogue(
          text,
          supplementUnspokenFacts(scenario, advanced.event.revealedFactIds, text),
          missingSlipTexts(slipTexts, text)
        ),
        expression: toExpression(generated.expression, offline.expression),
        mentorWhisper: generated.mentorWhisper
          ? sanitizeWhisper(generated.mentorWhisper, offlineWhisper)
          : offlineWhisper,
        source: 'llm',
        engine: 'browser-ai',
      };
    }
  }
  // オフライン（デモ／サーバー不調／漏洩防御のフォールバック）は人格の誘導まで決定論で仕上げる
  const guided = applyOfflinePersonaGuidance(scenario, advanced.state, advanced.event, utterance, offline);
  return {
    state: advanced.state,
    event: advanced.event,
    classification,
    speakerId: scenario.persona.id,
    clientDialogue: guided.dialogue,
    expression: guided.expression,
    mentorWhisper: offlineWhisper,
    source: 'offline',
    ...(serverLeakRisk ? { engine: 'leak-guard' } : {}),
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
    result.ungroundedTopicIds.length === 0 &&
    // 否定・放棄表現を含むまとめは、決定論側の「決めないというお話ですか」返答を優先する
    (result.agreed || findNegatedTopicIds(recapText, scenario).length === 0);
  const finalResult: OralRecapResult = serverReplyUsable
    ? { ...result, clientReply: serverReply! }
    : result;
  // 講評も返答と同じく、サーバー応答を採用したときだけサーバーのものを使う（不採用なら決定論の講評）
  const serverComment = server?.mentorComment?.trim();
  return {
    state: nextState,
    result: finalResult,
    expression: finalResult.agreed ? 'impressed' : result.violatedPromises.length > 0 ? 'angry' : 'guarded',
    mentorComment:
      serverReplyUsable && serverComment ? serverComment : buildOfflineRecapComment(finalResult),
    source: server ? 'llm' : 'offline',
    engine: server?.__engine,
  };
}
