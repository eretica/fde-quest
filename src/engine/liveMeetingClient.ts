import type {
  CitedMaterialLine,
  ConversationFlowFeedback,
  MeetingFact,
  Expression,
  LiveBoardSlotId,
  LiveMeetingReview,
  LiveMeetingScenario,
  LiveMeetingState,
  LiveMeetingTurnEvent,
  MentorNextQuestion,
  MentorWhisper,
  OralRecapResult,
  RecapClassification,
  SilenceResult,
  UtteranceClassification,
} from '@/types';
import { LIVE_BOARD_SLOTS, summarizeLiveBoard } from './liveMeetingBoard';
import { isLocalServerHost } from './localHost';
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
import {
  generateLiveMeetingReplyWithBrowserAi,
  generateReviewFeedbackWithBrowserAi,
} from './browserAiClient';
import { liveTracer, type OtelTracer, type SpanContext } from '@/telemetry/otelTracer';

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
  /** このターンの OTel トレース（UI が layer4.tts_speak を子 Span として足すために使う） */
  trace?: SpanContext;
  /** 漏洩ガードの結果（サーバー演技を破棄した／決定論で補足した事実数） */
  guard?: { leakBlocked: boolean; supplementedFacts: number };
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
  if (typeof fetch === 'undefined' || !isLocalServerHost()) return null;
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

async function postSse<T>(
  path: string,
  body: unknown,
  onDialogue: (partialDialogue: string) => void,
  traceOpts?: { tracer: OtelTracer; parent: SpanContext }
): Promise<{
  data: T;
  ttftMs: number | null;
  httpConnectMs: number;
  streamRecvMs: number;
  sseChunks: number;
  sseBytes: number;
} | null> {
  if (typeof fetch === 'undefined' || !isLocalServerHost()) return null;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  const nowFn = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
  const startedAt = nowFn();
  let ttftMs: number | null = null;
  let sseChunks = 0;
  let sseBytes = 0;

  const connectSpan = traceOpts
    ? traceOpts.tracer.startSpan('net.http_connect', {
        parent: traceOpts.parent,
        kind: 'CLIENT',
        attributes: { 'fde.layer': 1, 'fde.protocol': 'sse', 'http.route': path },
      })
    : null;
  let ttftSpan: ReturnType<OtelTracer['startSpan']> | null = null;
  let streamSpan: ReturnType<OtelTracer['startSpan']> | null = null;

  try {
    const res = await fetch(path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'text/event-stream' },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    const connectedAt = nowFn();
    const httpConnectMs = Math.round(connectedAt - startedAt);
    connectSpan?.setAttributes({ 'http.status_code': res.status });
    connectSpan?.end(res.ok ? 'OK' : 'ERROR');

    if (!res.ok || !res.body) return null;
    const ct = res.headers.get('content-type') || '';
    if (!ct.includes('text/event-stream')) return null;

    ttftSpan = traceOpts
      ? traceOpts.tracer.startSpan('net.sse_ttft', {
          parent: traceOpts.parent,
          kind: 'CLIENT',
          attributes: { 'fde.layer': 1, 'fde.protocol': 'sse' },
        })
      : null;

    const reader = res.body.getReader();
    const decoder = new TextDecoder('utf-8');
    let buffer = '';
    let firstDeltaAt: number | null = null;
    let donePayload: { ok?: boolean; engine?: string; ttftMs?: number | null; result?: T } | null = null;

    const processEventBlock = (block: string) => {
      let eventName = 'message';
      const dataLines: string[] = [];
      for (const rawLine of block.split('\n')) {
        const line = rawLine.trimEnd();
        if (line.startsWith('event:')) eventName = line.slice(6).trim();
        else if (line.startsWith('data:')) dataLines.push(line.slice(5).trim());
      }
      if (dataLines.length === 0) return;
      try {
        const parsed = JSON.parse(dataLines.join('\n')) as Record<string, unknown>;
        if (eventName === 'delta' && typeof parsed.dialogue === 'string') {
          sseChunks += 1;
          if (ttftMs === null) {
            firstDeltaAt = nowFn();
            ttftMs = Math.round(firstDeltaAt - startedAt);
            ttftSpan?.setAttributes({ 'fde.ttft_ms': ttftMs });
            ttftSpan?.end('OK');
            ttftSpan = null;
            streamSpan = traceOpts
              ? traceOpts.tracer.startSpan('net.sse_stream', {
                  parent: traceOpts.parent,
                  kind: 'CLIENT',
                  attributes: { 'fde.layer': 3, 'fde.protocol': 'sse' },
                })
              : null;
          }
          onDialogue(parsed.dialogue);
        } else if (eventName === 'done') {
          donePayload = parsed as { ok?: boolean; engine?: string; ttftMs?: number | null; result?: T };
        }
      } catch {
        // ignore malformed SSE chunk
      }
    };

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      sseBytes += value?.byteLength ?? 0;
      buffer += decoder.decode(value, { stream: true });
      let sepIdx: number;
      while ((sepIdx = buffer.indexOf('\n\n')) >= 0) {
        const block = buffer.slice(0, sepIdx);
        buffer = buffer.slice(sepIdx + 2);
        if (block.trim()) processEventBlock(block);
      }
    }
    if (buffer.trim()) processEventBlock(buffer);
    const finishedAt = nowFn();
    const streamRecvMs = firstDeltaAt !== null ? Math.round(finishedAt - firstDeltaAt) : 0;

    if (ttftSpan) {
      ttftSpan.end('OK');
      ttftSpan = null;
    }
    const activeStreamSpan = streamSpan as ReturnType<OtelTracer['startSpan']> | null;
    if (activeStreamSpan) {
      activeStreamSpan.setAttributes({ 'fde.sse_chunks': sseChunks, 'fde.sse_bytes': sseBytes });
      activeStreamSpan.end('OK');
      streamSpan = null;
    }

    if (!donePayload) return null;
    const dp = donePayload as { ok?: boolean; engine?: string; ttftMs?: number | null; result?: T };
    if (!dp.ok || !dp.result) return null;
    return {
      data: Object.assign({}, dp.result, { __engine: dp.engine }) as T,
      ttftMs: ttftMs ?? dp.ttftMs ?? null,
      httpConnectMs,
      streamRecvMs,
      sseChunks,
      sseBytes,
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    connectSpan?.end('ERROR', msg);
    ttftSpan?.end('ERROR', msg);
    (streamSpan as ReturnType<OtelTracer['startSpan']> | null)?.end('ERROR', msg);
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/** ステージ入室時に裏でセッションへペルソナ・事前資料を先読みし、1ターン目から差分プロトコルで爆速応答できるようにする */
export async function warmupLiveMeetingSession(
  scenario: LiveMeetingScenario,
  sessionKey: string
): Promise<boolean> {
  if (typeof fetch === 'undefined' || !sessionKey || !isLocalServerHost()) return false;
  try {
    const res = await fetch('/api/live-meeting/session-init', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ scenario, sessionKey }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

/** ステージ切替・クリア・やり直し時にサーバー側の商談セッションを確実にリセット＆プリウォームする */
export async function resetLiveMeetingSession(): Promise<void> {
  if (typeof fetch === 'undefined' || !isLocalServerHost()) return;
  try {
    await fetch('/api/live-meeting/session-reset', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{}',
    });
  } catch {
    // サーバー未起動時は無視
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

const SLOT_NEXT_REASON: Record<LiveBoardSlotId, string> = {
  kpi: '具体的な数字（件数・時間・金額）を押さえると、優先順位と効果の合意が一気に取りやすくなります。',
  success_criteria: '「何をもって成功とするか」の判定基準を先に揃えると、後工程での認識ズレを防げます。',
  scope_budget: '期限・予算・対象範囲の制約を早めに聞くと、現実的なスコープ提案につながります。',
  data_access: 'データの置き場所・形式・権限を確認すると、実現可能性とリスクを具体化できます。',
  approval: '決裁者や関係部署の合意プロセスを押さえると、導入直前のストップを防げます。',
  operation: '現場の運用フローと負担を聞くと、「使われない仕組み」になる落とし穴を避けられます。',
};

const SLOT_FALLBACK_QUESTION: Record<LiveBoardSlotId, string> = {
  kpi: '今いちばん負担になっている作業は、月に何件くらい・どのくらい時間がかかっていますか？',
  success_criteria: '今回の取り組みが「うまくいった」と判断できる具体的な目安はありますか？',
  scope_budget: 'いつ頃までに動き始めたいかや、今回対象にする範囲・ご予算の目安を教えていただけますか？',
  data_access: 'いま使われているデータや帳票は、どのシステム・ファイルにあって、誰が見られる状態ですか？',
  approval: '実際に進めることになった場合、最終的に確認や承認が必要な方や部署はいらっしゃいますか？',
  operation: '普段の現場では、誰がどのタイミングでこの作業を担当されていますか？',
};

/** サーバー囁きが無いときの、決定論オフライン MentorWhisper（2言い換え例＋具体的質問提案つき） */
export function buildOfflineMentorWhisper(
  scenario: LiveMeetingScenario,
  event: LiveMeetingTurnEvent,
  utterance: string,
  stateAfter?: LiveMeetingState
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

  const nextQuestions: MentorNextQuestion[] = [];
  let focusHint = '資料や相手の一言のうち、まだ触れていない箇所はありませんか？';

  if (stateAfter) {
    // ① 未回収の伏線があれば最優先で深掘り質問を提案
    const openSlipRec = stateAfter.slips.find((s) => s.status === 'open');
    const openSlipDef = openSlipRec
      ? scenario.slips.find((def) => def.id === openSlipRec.slipId)
      : undefined;
    if (openSlipDef) {
      const snippet = openSlipDef.text.replace(/[。！？!?]+$/, '').slice(0, 26);
      nextQuestions.push({
        text: `先ほど「${snippet}…」とおっしゃっていましたが、もう少し詳しく伺ってもよろしいでしょうか？`,
        reason: '相手のポロリ一言（伏線）をすぐ拾うと、本音や隠れた制約が一気に引き出せます。',
        slotLabel: '伏線の深掘り',
      });
    }

    // ② 未確認のゴール枠→その他の未確認枠から具体質問をピックアップ
    const summary = summarizeLiveBoard(stateAfter, scenario);
    const orderedSlots = [
      ...summary.filter((s) => s.goal && s.status === 'unconfirmed'),
      ...summary.filter((s) => !s.goal && s.status === 'unconfirmed'),
      ...summary.filter((s) => s.goal && s.status === 'testimony'),
    ];
    for (const slot of orderedSlots) {
      if (nextQuestions.length >= 3) break;
      const def = LIVE_BOARD_SLOTS.find((d) => d.id === slot.slotId);
      const hints = scenario.slotHints?.[slot.slotId] ?? [];
      const picked = hints[stateAfter.turn % Math.max(1, hints.length)] ?? SLOT_FALLBACK_QUESTION[slot.slotId];
      if (!picked || nextQuestions.some((q) => q.text === picked)) continue;
      nextQuestions.push({
        text: picked,
        reason: SLOT_NEXT_REASON[slot.slotId],
        slotLabel: def?.label ?? slot.label,
      });
    }

    const firstUnconfirmedGoal = summary.find((s) => s.goal && s.status === 'unconfirmed');
    if (openSlipDef) {
      focusHint = '相手がポロッと漏らした一言に、核心につながるヒントが隠れています。まずそこを掘り下げましょう。';
    } else if (firstUnconfirmedGoal) {
      focusHint = `次は必須枠「${firstUnconfirmedGoal.label}」の具体像を押さえると、合意に向けた土台が固まります。`;
    } else {
      focusHint = '主要な確認枠が揃ってきました。認識合わせや口頭リキャップで合意をまとめるタイミングです。';
    }
  }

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
    nextQuestions: nextQuestions.length > 0 ? nextQuestions : undefined,
    focusHint,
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

/** クライアント Director が確定した、サーバー（演技専任）へ渡すリキャップ判定（ADR-0022） */
export interface RecapDecision {
  agreed: boolean;
  coveredTopicIds: string[];
  matchedTopicIds: string[];
  missingTopicIds: string[];
  missingMandatoryTopicIds: string[];
  negatedTopicIds: string[];
  ungroundedTopicIds: string[];
  violatedPromises: string[];
  /** Director が確定した異議（演技LLMはこの内容に沿って返す） */
  objections: string[];
}

/** 通常ターンでサーバー演技に渡す、決定論で事前計算できるヒント（ADR-0022） */
export interface DirectorHints {
  /** すでに開示済みの事実ID */
  revealedFactIds: string[];
  /** 前提条件・信頼度を満たし、今ターン開示「され得る」未開示の事実ID（これ以外は絶対に語らせない） */
  eligibleFactIds: string[];
}

export function buildDirectorHints(
  scenario: LiveMeetingScenario,
  state: LiveMeetingState
): DirectorHints {
  const revealed = new Set(state.revealedFactIds);
  const eligibleFactIds = scenario.facts
    .filter(
      (f) =>
        !revealed.has(f.id) &&
        (f.requiresFactIds ?? []).every((id) => revealed.has(id)) &&
        state.trust >= (f.minTrust ?? 0)
    )
    .map((f) => f.id);
  return { revealedFactIds: [...revealed], eligibleFactIds };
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
  const rawNext = Array.isArray(w.nextQuestions) ? w.nextQuestions : [];
  const nextQuestions = rawNext
    .filter(
      (q): q is MentorNextQuestion =>
        Boolean(q && typeof q.text === 'string' && q.text.trim() && typeof q.reason === 'string' && q.reason.trim())
    )
    .slice(0, 3)
    .map((q) => ({
      text: q.text.trim(),
      reason: q.reason.trim(),
      ...(typeof q.slotLabel === 'string' && q.slotLabel.trim() ? { slotLabel: q.slotLabel.trim() } : {}),
    }));
  return {
    clientImpression: w.clientImpression?.trim() || fallback.clientImpression,
    rephraseOptions,
    nextQuestions: nextQuestions.length > 0 ? nextQuestions : fallback.nextQuestions,
    enhancedByAi: Boolean(w.enhancedByAi),
    focusHint: w.focusHint?.trim() || fallback.focusHint,
  };
}

export interface FetchAsyncMentorHintParams {
  scenario: LiveMeetingScenario;
  stateAfter: LiveMeetingState;
  utterance: string;
  clientDialogue: string;
  fallbackWhisper: MentorWhisper;
  connectionMode: AiConnectionMode;
}

/**
 * メインのクライアント応答とは完全に切り離して、裏でメンターの詳細提案（言い換え＋次に効く質問案）を取得する。
 * ローカルAIサーバー接続時のみ呼び出し、静的ホストや未接続時・エラー時は静かに null を返す。
 */
export async function fetchAsyncMentorHint(
  params: FetchAsyncMentorHintParams
): Promise<MentorWhisper | null> {
  if (params.connectionMode !== 'server' || !isLocalServerHost() || typeof fetch === 'undefined') {
    return null;
  }
  const summary = summarizeLiveBoard(params.stateAfter, params.scenario);
  const unconfirmedSlots = summary
    .filter((s) => s.status === 'unconfirmed')
    .map((s) => ({
      id: s.slotId,
      label: s.label,
      goal: s.goal,
      sample: params.scenario.slotHints?.[s.slotId]?.[0] ?? '',
    }));
  const openSlips = params.stateAfter.slips
    .filter((s) => s.status === 'open')
    .map((s) => params.scenario.slips.find((def) => def.id === s.slipId)?.text)
    .filter((t): t is string => Boolean(t));

  const res = await postJson<MentorWhisper>('/api/live-meeting/mentor-hint', {
    persona: {
      name: params.scenario.persona.name,
      title: params.scenario.persona.title,
      department: params.scenario.persona.department,
    },
    utterance: params.utterance,
    clientDialogue: params.clientDialogue,
    trust: params.stateAfter.trust,
    turn: params.stateAfter.turn,
    maxTurns: params.scenario.maxTurns,
    unconfirmedSlots,
    openSlips,
  });
  if (!res) return null;
  return sanitizeWhisper({ ...res, enhancedByAi: true }, params.fallbackWhisper);
}

export interface FetchAsyncReviewFeedbackParams {
  scenario: LiveMeetingScenario;
  review: LiveMeetingReview;
  exchanges: Array<{ turn: number; playerText: string; clientText: string }>;
  connectionMode: AiConnectionMode;
}

function sanitizeReviewFeedback(
  raw: {
    overallHeadline?: unknown;
    goodPoints?: unknown;
    badPoints?: unknown;
    nextTips?: unknown;
  } | null,
  fallback: ConversationFlowFeedback
): ConversationFlowFeedback | null {
  if (!raw || typeof raw !== 'object') return null;
  const toList = (v: unknown, fb: string[] | undefined): string[] => {
    if (!Array.isArray(v)) return fb ?? [];
    const cleaned = v
      .filter((s): s is string => typeof s === 'string' && s.trim().length > 0)
      .map((s) => s.trim())
      .slice(0, 3);
    return cleaned.length > 0 ? cleaned : (fb ?? []);
  };
  const headline =
    typeof raw.overallHeadline === 'string' && raw.overallHeadline.trim()
      ? raw.overallHeadline.trim()
      : fallback.overallHeadline;
  const goodPoints = toList(raw.goodPoints, fallback.goodPoints);
  const badPoints = toList(raw.badPoints, fallback.badPoints);
  const nextTips = toList(raw.nextTips, fallback.nextTips);
  return {
    overallHeadline: headline,
    goodPoints,
    badPoints,
    nextTips,
    idealFlowHint: fallback.idealFlowHint,
    enhancedByAi: true,
  };
}

/**
 * 商談終了後、決定論のスコア＆総評を即表示したまま、裏で会話ログ全体から
 * AIメンターの詳細総評（良かった点・悪かった点・次回に活かすアクション）を非同期生成する。
 */
export async function fetchAsyncReviewFeedback(
  params: FetchAsyncReviewFeedbackParams
): Promise<ConversationFlowFeedback | null> {
  if (params.exchanges.length === 0) return null;
  const boardSummary = params.review.board.map((b) => ({
    label: b.label,
    status: b.status,
    goal: b.goal,
  }));

  if (params.connectionMode === 'server' && isLocalServerHost() && typeof fetch !== 'undefined') {
    const res = await postJson<{
      overallHeadline?: string;
      goodPoints?: string[];
      badPoints?: string[];
      nextTips?: string[];
    }>('/api/live-meeting/review-feedback', {
      scenarioTitle: params.scenario.title,
      persona: {
        name: params.scenario.persona.name,
        title: params.scenario.persona.title,
        department: params.scenario.persona.department,
      },
      score: params.review.score,
      rank: params.review.rank,
      agreed: Boolean(params.review.agreement),
      boardSummary,
      exchanges: params.exchanges.slice(-12),
    });
    return sanitizeReviewFeedback(res, params.review.conversationFeedback);
  }

  if (params.connectionMode === 'browser_ai') {
    const res = await generateReviewFeedbackWithBrowserAi({
      scenario: params.scenario,
      exchanges: params.exchanges,
      score: params.review.score,
      rank: params.review.rank,
      agreed: Boolean(params.review.agreement),
      boardSummary,
    });
    return sanitizeReviewFeedback(res, params.review.conversationFeedback);
  }

  return null;
}

// ---------------------------------------------------------------------------
// 公開API
// ---------------------------------------------------------------------------

export interface RunLiveMeetingTurnParams {
  scenario: LiveMeetingScenario;
  state: LiveMeetingState;
  utterance: string;
  inputMode: 'voice' | 'free_text';
  citedMaterialLine?: CitedMaterialLine | null;
  /** 接続モード（既定 server）。server 以外はサーバーを叩かない */
  connectionMode?: AiConnectionMode;
  /** 計装先（既定は共有の liveTracer。テストで差し替える） */
  tracer?: OtelTracer;
  /** 商談セッション識別子（同一商談の差分コンテキスト維持・ステージ切替/リセット時の完全分離用） */
  sessionKey?: string;
  /** SSE ストリーミング中の部分返答テキストを受け取るコールバック */
  onDialogueStream?: (partialDialogue: string) => void;
  /** 直近の会話履歴（ブラウザ内蔵AI・ローカルAI双方が名前や文脈を記憶するため） */
  recentExchanges?: Array<{ playerText: string; clientText: string }>;
}

/**
 * 1ターンを親Span `live_meeting.turn` で包み、各層（入力正規化→意図抽出→決定論Director→演技→漏洩ガード）を子Spanで計測する。
 * 音声合成（layer4.tts_speak）は UI 側が output.trace を親にして追加する。
 */
/**
 * クライアント決定論分類が具体的な意図または事実キーワードを捉えているかを判定する。
 * true の場合は /api/live-meeting/turn に classification を同梱し、
 * サーバー側の意図分類LLM呼び出しをスキップして 1回（演技LLMのみ）に短縮する。
 * false（辞書外の言い換え・曖昧文）の場合のみサーバー分類LLMへフォールバックする。
 */
export function shouldSendOfflineClassification(
  classification: UtteranceClassification
): boolean {
  const hasSpecificIntent = classification.intents.some(
    (intent) => intent !== 'vague_open'
  );
  return hasSpecificIntent || classification.matchedFactIds.length > 0;
}

export async function runLiveMeetingTurn(params: RunLiveMeetingTurnParams): Promise<LiveMeetingTurnOutput> {
  const tracer = params.tracer ?? liveTracer;
  const connectionMode = params.connectionMode ?? 'server';
  const root = tracer.startSpan('live_meeting.turn', {
    attributes: {
      'fde.stage_id': params.scenario.id,
      'fde.stage_code': params.scenario.stage.code,
      'fde.turn': params.state.turn + 1,
      'fde.connection_mode': connectionMode,
      'fde.input_mode': params.inputMode,
      'fde.trust_before': params.state.trust,
    },
  });
  try {
    const out = await runTurnTraced(params, tracer, root, connectionMode);
    root.setAttributes({
      'fde.engine': out.engine ?? (out.source === 'llm' ? 'server' : 'offline-rules'),
      'fde.reply_source': out.source,
      'fde.intent': out.classification.intents.join(','),
      'fde.trust_after': out.state.trust,
      'fde.trust_delta': out.event.trustDelta,
      'fde.disclosed_count': out.event.revealedFactIds.length,
      'fde.disclosed_fact_ids': out.event.revealedFactIds.join(','),
      'fde.landmine_count': out.event.landmineIds.length,
      'fde.leak_blocked': out.guard?.leakBlocked ?? false,
      'fde.utterance': params.utterance.slice(0, 200),
    });
    root.end('OK');
    return { ...out, trace: { traceId: root.traceId, spanId: root.spanId } };
  } catch (err) {
    root.end('ERROR', err instanceof Error ? err.message : String(err));
    throw err;
  }
}

async function runTurnTraced(
  params: RunLiveMeetingTurnParams,
  tracer: OtelTracer,
  rootSpan: SpanContext,
  connectionMode: AiConnectionMode
): Promise<LiveMeetingTurnOutput> {
  const { scenario, state, inputMode } = params;
  const parent = { parent: rootSpan };
  const forceOffline = connectionMode !== 'server';

  // ①-a 入力正規化（全半角・空白の揺れを測る。分類器は内部で同じ正規化をかけるため、渡す文は原文のまま＝挙動は不変）
  const { utterance, citedMaterialLine } = params;
  tracer.measureSync(
    'layer1.input_normalize',
    { ...parent, attributes: { 'fde.layer': 1, 'fde.input_mode': inputMode } },
    (span) => {
      const normalized = utterance.normalize('NFKC').replace(/\s+/g, ' ').trim();
      span.setAttributes({
        'fde.chars_in': utterance.length,
        'fde.chars_out': normalized.length,
        'fde.normalized_changed': normalized !== utterance,
        'fde.cited_line': citedMaterialLine?.lineId ?? '',
      });
    }
  );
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
    serverTiming?: {
      classifyMs?: number;
      directorMs?: number;
      actingTtftMs?: number | null;
      actingTotalMs?: number;
      leakGuardMs?: number;
      sessionReused?: boolean;
      promptChars?: number;
    };
    harnessDebug?: {
      allowedFactIds?: string[];
      eligibleFactIds?: string[];
      revealedFactIds?: string[];
      rawDialogueBeforeGuard?: string;
      leakGuard?: { triggered?: boolean; factIds?: string[] };
      sessionKey?: string | null;
      sessionReused?: boolean;
      promptChars?: number;
    };
    __engine?: string;
  }
  // ①-b 意図・論点抽出（ハイブリッド: 決定論で意図・事実を捉えた通常発話は分類済みとして送り1回化）
  const useClientClassifyFastPath = shouldSendOfflineClassification(offlineClassification);
  const classifySpan = tracer.startSpan('layer1.intent_classify', {
    ...parent,
    kind: forceOffline ? 'INTERNAL' : 'CLIENT',
    attributes: {
      'fde.layer': 1,
      'fde.stage_id': scenario.id,
      'fde.classify_mode': forceOffline
        ? 'offline-only'
        : useClientClassifyFastPath
          ? 'client-fastpath'
          : 'server-llm',
    },
  });
  const requestBody = {
    scenario,
    state,
    utterance,
    inputMode,
    citedMaterialLine: citedMaterialLine ?? null,
    ...(params.sessionKey ? { sessionKey: params.sessionKey } : {}),
    ...(params.recentExchanges?.length ? { recentExchanges: params.recentExchanges.slice(-6) } : {}),
    ...(useClientClassifyFastPath ? { classification: offlineClassification } : {}),
    // ADR-0022: クライアント Director が事前計算できる制約。サーバー演技LLMはこの範囲外の事実を選ばない
    directorHints: buildDirectorHints(scenario, state),
  };

  let streamTtftMs: number | null = null;
  let httpConnectMs: number | null = null;
  let streamRecvMs: number | null = null;
  let sseChunks = 0;
  let sseBytes = 0;
  let usedStreaming = false;
  let server: ServerTurnResult | null = null;
  if (!forceOffline) {
    if (params.onDialogueStream) {
      const streamed = await postSse<ServerTurnResult>(
        '/api/live-meeting/turn-stream',
        requestBody,
        params.onDialogueStream,
        { tracer, parent: rootSpan }
      );
      if (streamed) {
        server = streamed.data;
        streamTtftMs = streamed.ttftMs;
        httpConnectMs = streamed.httpConnectMs;
        streamRecvMs = streamed.streamRecvMs;
        sseChunks = streamed.sseChunks;
        sseBytes = streamed.sseBytes;
        usedStreaming = true;
      }
    }
    if (!server) {
      server = await postJson<ServerTurnResult>('/api/live-meeting/turn', requestBody);
    }
  }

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
  const st = server?.serverTiming;
  const hd = server?.harnessDebug;
  classifySpan.setAttributes({
    'fde.engine': serverClassification ? (server?.__engine ?? 'server') : 'offline-rules',
    'fde.intent': classification.intents.join(','),
    'fde.matched_fact_count': classification.matchedFactIds.length,
    'fde.jargon_count': classification.jargonTerms.length,
    ...(usedStreaming ? { 'fde.streaming': true } : {}),
    ...(streamTtftMs !== null ? { 'fde.ttft_ms': streamTtftMs } : {}),
    ...(httpConnectMs !== null ? { 'fde.http_connect_ms': httpConnectMs } : {}),
    ...(streamRecvMs !== null ? { 'fde.stream_recv_ms': streamRecvMs, 'fde.sse_chunks': sseChunks, 'fde.sse_bytes': sseBytes } : {}),
    ...(st?.sessionReused !== undefined ? { 'fde.session_reused': st.sessionReused } : {}),
    ...(st?.promptChars !== undefined ? { 'fde.prompt_chars': st.promptChars } : {}),
    ...(st?.classifyMs !== undefined ? { 'fde.server_classify_ms': st.classifyMs } : {}),
    ...(st?.actingTotalMs !== undefined ? { 'fde.server_acting_ms': st.actingTotalMs } : {}),
    ...(st?.leakGuardMs !== undefined ? { 'fde.server_leak_guard_ms': st.leakGuardMs } : {}),
    ...(hd?.allowedFactIds ? { 'fde.allowed_fact_ids': hd.allowedFactIds.join(',') } : {}),
    ...(hd?.eligibleFactIds ? { 'fde.eligible_fact_ids': hd.eligibleFactIds.join(',') } : {}),
    ...(hd?.rawDialogueBeforeGuard ? { 'fde.raw_llm_dialogue': hd.rawDialogueBeforeGuard.slice(0, 220) } : {}),
    ...(forceOffline ? {} : { 'fde.server_fallback': !serverClassification }),
  });
  classifySpan.end('OK');

  // ② 決定論Director（開示事実・信頼増減・地雷・伏線。状態の正本）
  const advanced = tracer.measureSync(
    'layer2.director_evaluate',
    { ...parent, attributes: { 'fde.layer': 2, 'fde.engine': 'deterministic-director' } },
    (span) => {
      const result = advanceMeetingTurn(state, classification, scenario);
      const ev = result.event;
      const requiredTotal = scenario.closing.requiredTopics.length;
      span.setAttributes({
        'fde.trust_delta': ev.trustDelta,
        'fde.disclosed_count': ev.revealedFactIds.length,
        'fde.disclosed_fact_ids': ev.revealedFactIds.join(','),
        'fde.verified_count': ev.verifiedFactIds.length,
        'fde.landmine_count': ev.landmineIds.length,
        'fde.landmine_ids': ev.landmineIds.join(','),
        'fde.slip_fired_count': ev.firedSlipIds.length,
        'fde.slip_recovered_count': ev.recoveredSlipIds.length,
        'fde.allowed_fact_count': ev.allowedFactIds.length,
        'fde.required_topics_total': requiredTotal,
        'fde.pass_topic_count': scenario.closing.passTopicCount,
      });
      return result;
    }
  );
  const offlineWhisper = buildOfflineMentorWhisper(scenario, advanced.event, utterance, advanced.state);
  const serverDialogue = server?.reply?.dialogue?.trim();

  const slipTexts = advanced.firedSlips.map((s) => s.text);
  const serverAllowed = Array.isArray(server?.allowedFactIds) ? server.allowedFactIds : null;
  // 漏洩防御: サーバーが演技LLMに許可した事実のうち、クライアントの最終判定では許可されないものがあれば
  // その台詞・囁きは採用しない（未開示の内容を語っている恐れ）。決定論の応答へフォールバックする
  const serverLeakRisk =
    serverAllowed !== null && serverAllowed.some((id) => !advanced.event.allowedFactIds.includes(id));

  // ③-b 漏洩ガードの記録（オフライン系は決定論のみ。サーバー演技を捨てた場合は leak_blocked=true）
  const recordGuard = (attrs: { mode: string; leakBlocked: boolean; supplemented: number; slipsAdded: number }) => {
    tracer
      .startSpan('layer3.leak_guard', {
        ...parent,
        attributes: {
          'fde.layer': 3,
          'fde.guard_mode': attrs.mode,
          'fde.leak_blocked': attrs.leakBlocked,
          'fde.supplemented_facts': attrs.supplemented,
          'fde.supplemented_slips': attrs.slipsAdded,
          'fde.allowed_fact_count': advanced.event.allowedFactIds.length,
        },
      })
      .end('OK');
  };

  if (server && serverClassification && serverDialogue && !serverLeakRisk) {
    // ③-a 演技（サーバーLLMの台詞）→ ③-b 10文字漏洩ガード＆語り漏れの決定論補足
    const replySpan = tracer.startSpan('layer3.persona_reply', {
      ...parent,
      kind: 'CLIENT',
      attributes: { 'fde.layer': 3, 'fde.engine': server.__engine ?? 'server', 'fde.reply_source': 'server' },
    });
    replySpan.setAttributes({ 'fde.reply_chars': serverDialogue.length });
    replySpan.end('OK');
    const guardSpan = tracer.startSpan('layer3.leak_guard', { ...parent, attributes: { 'fde.layer': 3 } });
    const factLines = supplementUnspokenFacts(scenario, advanced.event.revealedFactIds, serverDialogue, serverAllowed);
    const slipLines = missingSlipTexts(slipTexts, serverDialogue);
    guardSpan.setAttributes({
      'fde.guard_mode': 'server_reply_checked',
      'fde.leak_blocked': false,
      'fde.supplemented_facts': factLines.length,
      'fde.supplemented_slips': slipLines.length,
      'fde.allowed_fact_count': advanced.event.allowedFactIds.length,
    });
    guardSpan.end('OK');
    const dialogue = composeDialogue(serverDialogue, factLines, slipLines);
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
      guard: { leakBlocked: false, supplementedFacts: factLines.length },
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
    const replySpan = tracer.startSpan('layer3.persona_reply', {
      ...parent,
      attributes: { 'fde.layer': 3, 'fde.engine': 'browser-ai', 'fde.reply_source': 'browser_ai' },
    });
    const generated = await generateLiveMeetingReplyWithBrowserAi({
      scenario,
      state: advanced.state,
      classification,
      utterance,
      allowedFacts: advanced.allowedFacts,
      recentExchanges: params.recentExchanges,
    });
    const text = generated?.clientDialogue.trim();
    if (generated && text) {
      replySpan.setAttributes({ 'fde.reply_chars': text.length });
      replySpan.end('OK');
      const guardSpan = tracer.startSpan('layer3.leak_guard', { ...parent, attributes: { 'fde.layer': 3 } });
      const factLines = supplementUnspokenFacts(scenario, advanced.event.revealedFactIds, text);
      const slipLines = missingSlipTexts(slipTexts, text);
      guardSpan.setAttributes({
        'fde.guard_mode': 'browser_ai_reply_checked',
        'fde.leak_blocked': false,
        'fde.supplemented_facts': factLines.length,
        'fde.supplemented_slips': slipLines.length,
        'fde.allowed_fact_count': advanced.event.allowedFactIds.length,
      });
      guardSpan.end('OK');
      return {
        state: advanced.state,
        event: advanced.event,
        classification,
        speakerId: scenario.persona.id,
        clientDialogue: composeDialogue(text, factLines, slipLines),
        expression: toExpression(generated.expression, offline.expression),
        mentorWhisper: generated.mentorWhisper
          ? sanitizeWhisper(generated.mentorWhisper, offlineWhisper)
          : offlineWhisper,
        source: 'llm',
        engine: 'browser-ai',
        guard: { leakBlocked: false, supplementedFacts: factLines.length },
      };
    }
    replySpan.setAttributes({ 'fde.fallback': 'offline' });
    replySpan.end('ERROR', 'ブラウザ内蔵AIの応答なし（決定論デモ応答へフォールバック）');
  }
  // オフライン（デモ／サーバー不調／漏洩防御のフォールバック）は人格の誘導まで決定論で仕上げる
  const guided = tracer.measureSync(
    'layer3.persona_reply',
    {
      ...parent,
      attributes: {
        'fde.layer': 3,
        'fde.engine': serverLeakRisk ? 'leak-guard' : 'offline-demo',
        'fde.reply_source': 'offline',
      },
    },
    (span) => {
      const g = applyOfflinePersonaGuidance(scenario, advanced.state, advanced.event, utterance, offline);
      span.setAttributes({ 'fde.reply_chars': g.dialogue.length });
      return g;
    }
  );
  recordGuard({
    mode: serverLeakRisk ? 'server_reply_discarded' : 'deterministic_only',
    leakBlocked: serverLeakRisk,
    supplemented: 0,
    slipsAdded: 0,
  });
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
    guard: { leakBlocked: serverLeakRisk, supplementedFacts: 0 },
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

/**
 * 未開示事実の内容が文面に漏れていないか（連続10文字一致。サーバーの lmDetectLeak と同基準）。
 * サーバーが漏洩ガードを通していても、クライアントが最終防衛線として再検査する。
 */
export function detectUnrevealedFactLeak(
  scenario: LiveMeetingScenario,
  revealedFactIds: readonly string[],
  texts: readonly string[]
): string[] {
  const hay = normalizeLoose(texts.join('\n'));
  if (!hay) return [];
  return scenario.facts
    .filter((f) => !revealedFactIds.includes(f.id))
    .filter((f) => {
      const c = normalizeLoose(f.content);
      for (let i = 0; i + 10 <= c.length; i += 2) {
        if (hay.includes(c.slice(i, i + 10))) return true;
      }
      return false;
    })
    .map((f) => f.id);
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
    clientReply?: string;
    mentorComment?: string;
    leakGuard?: { triggered?: boolean };
    __engine?: string;
  }

  const recapRoot = liveTracer.startSpan('live_meeting.recap', {
    attributes: { 'fde.stage_id': scenario.id, 'fde.stage_code': scenario.stage.code, 'fde.trust_before': state.trust },
  });
  // ② 決定論Director が合否の唯一の正本（否定文ガード・根拠照合・必須論点・NG約束）。サーバーへ渡す前に確定する
  const classification: RecapClassification = classifyRecapOffline(recapText, scenario);
  const evaluated = liveTracer.measureSync(
    'layer2.director_evaluate',
    { parent: recapRoot, attributes: { 'fde.layer': 2, 'fde.engine': 'deterministic-director' } },
    (span) => {
      const r = evaluateOralRecap(state, classification, scenario);
      span.setAttributes({
        'fde.agreed': r.agreed,
        'fde.covered_topic_count': r.coveredTopicIds.length,
        'fde.pass_topic_count': scenario.closing.passTopicCount,
        'fde.ungrounded_topic_count': r.ungroundedTopicIds.length,
        'fde.violated_promise_count': r.violatedPromises.length,
      });
      return r;
    }
  );
  const { state: nextState, event: _event, ...result } = evaluated;
  void _event;

  const missingMandatoryTopicIds = scenario.closing.requiredTopics
    .filter((t) => t.mandatory && !result.coveredTopicIds.includes(t.id))
    .map((t) => t.id);
  const recapDecision: RecapDecision = {
    agreed: result.agreed,
    coveredTopicIds: result.coveredTopicIds,
    matchedTopicIds: classification.coveredTopicIds,
    missingTopicIds: result.missingTopicIds,
    missingMandatoryTopicIds,
    negatedTopicIds: findNegatedTopicIds(recapText, scenario),
    ungroundedTopicIds: result.ungroundedTopicIds,
    violatedPromises: result.violatedPromises,
    objections: result.objectionPoints,
  };

  // ③ サーバーは確定済み recapDecision に沿った演技（セリフ・講評）だけを生成する
  const server = forceOffline
    ? null
    : await postJson<ServerRecapResult>('/api/live-meeting/recap', {
        scenario,
        state,
        utterance: recapText,
        inputMode,
        recapDecision,
      });

  recapRoot.setAttributes({
    'fde.turn': nextState.turn,
    'fde.trust_after': nextState.trust,
    'fde.trust_delta': nextState.trust - state.trust,
    'fde.intent': 'oral_recap',
    'fde.engine': server ? 'server+deterministic' : 'offline-rules',
    'fde.disclosed_count': 0,
    'fde.leak_blocked': false,
  });
  recapRoot.end('OK');

  const serverReply = server?.clientReply?.trim();
  const serverComment = server?.mentorComment?.trim();
  // サーバーは確定結果の演技のみ。合否は常にクライアント正本なので、否定文・根拠不足でも演技は破棄しない。
  // 破棄するのは「合否を食い違えた」「サーバーが漏洩ガードを発動した」「未開示事実の漏洩をクライアントが検出した」場合のみ
  const serverReplyUsable =
    Boolean(serverReply) &&
    server?.agreed === result.agreed &&
    server?.leakGuard?.triggered !== true &&
    detectUnrevealedFactLeak(scenario, state.revealedFactIds, [serverReply ?? '', serverComment ?? '']).length === 0;
  const finalResult: OralRecapResult = serverReplyUsable
    ? { ...result, clientReply: serverReply! }
    : result;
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
