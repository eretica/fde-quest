/**
 * OpenTelemetry（OTLP/JSON）準拠の軽量トレーサー。
 * 外部サーバー・SDK 不要でブラウザ内に完結する（GitHub Pages のデモ／ブラウザ内蔵AI／ローカルAIサーバーのどれでも同じ）。
 * `exportOtlpJson()` の出力は標準の `resourceSpans` 形式で、Jaeger / Grafana Tempo / 各種ビューアへそのまま貼れる。
 */

export type SpanStatus = 'OK' | 'ERROR';
export type SpanKind = 'INTERNAL' | 'CLIENT' | 'SERVER';
export type AttributeValue = string | number | boolean;
export type SpanAttributes = Record<string, AttributeValue>;

export interface OtelSpan {
  traceId: string; // 32桁hex
  spanId: string; // 16桁hex
  parentSpanId?: string; // 16桁hex（ルートは無し）
  name: string;
  kind: SpanKind;
  /** Unix epoch ナノ秒（OTLP/JSON の仕様に合わせ 10 進文字列） */
  startTimeUnixNano: string;
  endTimeUnixNano: string;
  durationMs: number;
  status: SpanStatus;
  statusMessage?: string;
  attributes: SpanAttributes;
}

/** 実行中（まだ end されていない）Span。UI がリアルタイム表示に使う */
export interface ActiveSpan {
  traceId: string;
  spanId: string;
  parentSpanId?: string;
  name: string;
  kind: SpanKind;
  status: 'IN_PROGRESS';
  /** 開始時刻（tracer の clock 基準・epoch ms）。経過 = tracer.now() - startPerfMs */
  startPerfMs: number;
  attributes: SpanAttributes;
}

export interface TracerSnapshot {
  traces: readonly OtelSpan[];
  activeSpans: readonly ActiveSpan[];
}

export interface SpanContext {
  traceId: string;
  spanId: string;
}

export interface SpanHandle extends SpanContext {
  setAttributes(attrs: SpanAttributes): void;
  /** 終了（二重呼び出しは無視）。status 未指定は OK */
  end(status?: SpanStatus, message?: string): OtelSpan;
}

export interface StartSpanOptions {
  parent?: SpanContext | null;
  kind?: SpanKind;
  attributes?: SpanAttributes;
}

export interface TracerOptions {
  /** 現在時刻（epoch ミリ秒・小数可）。テストで差し替える */
  clock?: () => number;
  /** 保持する最大 Span 数（超過分は古い順に捨てる） */
  maxSpans?: number;
  serviceName?: string;
  scopeName?: string;
}

const KIND_CODE: Record<SpanKind, number> = { INTERNAL: 1, SERVER: 2, CLIENT: 3 };
const STATUS_CODE: Record<SpanStatus, number> = { OK: 1, ERROR: 2 };

function randomHex(bytes: number): string {
  const buf = new Uint8Array(bytes);
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    crypto.getRandomValues(buf);
  } else {
    for (let i = 0; i < bytes; i += 1) buf[i] = Math.floor(Math.random() * 256);
  }
  // 全ゼロは OTel では無効IDなので避ける
  if (buf.every((b) => b === 0)) buf[bytes - 1] = 1;
  return Array.from(buf, (b) => b.toString(16).padStart(2, '0')).join('');
}

export const newTraceId = () => randomHex(16);
export const newSpanId = () => randomHex(8);

/** epoch ミリ秒（小数可）→ ナノ秒の10進文字列（2^53 超を BigInt で正確に扱う） */
export function msToUnixNano(ms: number): string {
  const whole = Math.floor(ms);
  const fracNs = Math.round((ms - whole) * 1e6);
  return (BigInt(whole) * 1_000_000n + BigInt(fracNs)).toString();
}

function defaultClock(): number {
  if (typeof performance !== 'undefined' && typeof performance.now === 'function' && performance.timeOrigin) {
    return performance.timeOrigin + performance.now();
  }
  return Date.now();
}

export class OtelTracer {
  private readonly clock: () => number;
  private readonly maxSpans: number;
  private readonly serviceName: string;
  private readonly scopeName: string;
  private spans: OtelSpan[] = [];
  private active: ActiveSpan[] = [];
  private snapshot: TracerSnapshot = { traces: [], activeSpans: [] };
  private readonly listeners = new Set<() => void>();

  constructor(options: TracerOptions = {}) {
    this.clock = options.clock ?? defaultClock;
    this.maxSpans = options.maxSpans ?? 600;
    this.serviceName = options.serviceName ?? 'fde-quest';
    this.scopeName = options.scopeName ?? 'fde-quest.live-meeting';
  }

  /** 新しい Span を開始する。parent を渡せば同じ trace の子、無ければ新しい trace のルート */
  startSpan(name: string, options: StartSpanOptions = {}): SpanHandle {
    const traceId = options.parent?.traceId ?? newTraceId();
    const spanId = newSpanId();
    const parentSpanId = options.parent?.spanId;
    const startMs = this.clock();
    const kind = options.kind ?? 'INTERNAL';
    let attributes: SpanAttributes = { ...(options.attributes ?? {}) };
    let finished: OtelSpan | null = null;
    const tracer = this;
    tracer.active = [
      ...tracer.active,
      {
        traceId,
        spanId,
        ...(parentSpanId ? { parentSpanId } : {}),
        name,
        kind,
        status: 'IN_PROGRESS',
        startPerfMs: startMs,
        attributes,
      },
    ];
    tracer.emit();
    return {
      traceId,
      spanId,
      setAttributes(attrs) {
        attributes = { ...attributes, ...attrs };
        if (finished) return;
        tracer.active = tracer.active.map((a) => (a.spanId === spanId ? { ...a, attributes } : a));
        tracer.emit();
      },
      end(status = 'OK', message) {
        if (finished) return finished;
        const endMs = Math.max(tracer.clock(), startMs);
        finished = {
          traceId,
          spanId,
          ...(parentSpanId ? { parentSpanId } : {}),
          name,
          kind,
          startTimeUnixNano: msToUnixNano(startMs),
          endTimeUnixNano: msToUnixNano(endMs),
          durationMs: Math.round((endMs - startMs) * 100) / 100,
          status,
          ...(message ? { statusMessage: message } : {}),
          attributes,
        };
        tracer.active = tracer.active.filter((a) => a.spanId !== spanId);
        tracer.record(finished);
        return finished;
      },
    };
  }

  /** 同期／非同期の処理を Span で包む。例外は ERROR で記録して再throw */
  async measure<T>(
    name: string,
    options: StartSpanOptions,
    fn: (span: SpanHandle) => T | Promise<T>
  ): Promise<T> {
    const span = this.startSpan(name, options);
    try {
      const result = await fn(span);
      span.end('OK');
      return result;
    } catch (err) {
      span.end('ERROR', err instanceof Error ? err.message : String(err));
      throw err;
    }
  }

  /** 同期版 measure（await を挟まない層用） */
  measureSync<T>(name: string, options: StartSpanOptions, fn: (span: SpanHandle) => T): T {
    const span = this.startSpan(name, options);
    try {
      const result = fn(span);
      span.end('OK');
      return result;
    } catch (err) {
      span.end('ERROR', err instanceof Error ? err.message : String(err));
      throw err;
    }
  }

  private record(span: OtelSpan): void {
    this.spans = [...this.spans, span];
    if (this.spans.length > this.maxSpans) this.spans = this.spans.slice(this.spans.length - this.maxSpans);
    this.emit();
  }

  private emit(): void {
    this.snapshot = { traces: this.spans, activeSpans: this.active };
    this.listeners.forEach((l) => l());
  }

  /** useSyncExternalStore 用（変化のたびにオブジェクトが差し替わる。変化が無い間は同一参照） */
  getSnapshot = (): TracerSnapshot => this.snapshot;

  /** tracer の clock による現在時刻（ms）。実行中 Span の経過 ms 計算用 */
  now(): number {
    return this.clock();
  }

  getActiveSpans(): readonly ActiveSpan[] {
    return this.active;
  }

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  getSpans(): readonly OtelSpan[] {
    return this.spans;
  }

  clear(): void {
    this.spans = [];
    this.active = [];
    this.emit();
  }

  /** 標準 OTLP/JSON（`resourceSpans`）。spans 省略時は保持中の全 Span */
  exportOtlpJson(spans: readonly OtelSpan[] = this.spans): OtlpJsonExport {
    return {
      resourceSpans: [
        {
          resource: { attributes: toOtlpAttributes({ 'service.name': this.serviceName }) },
          scopeSpans: [
            {
              scope: { name: this.scopeName, version: '1.0.0' },
              spans: spans.map((s) => ({
                traceId: s.traceId,
                spanId: s.spanId,
                ...(s.parentSpanId ? { parentSpanId: s.parentSpanId } : {}),
                name: s.name,
                kind: KIND_CODE[s.kind],
                startTimeUnixNano: s.startTimeUnixNano,
                endTimeUnixNano: s.endTimeUnixNano,
                attributes: toOtlpAttributes(s.attributes),
                status: {
                  code: STATUS_CODE[s.status],
                  ...(s.statusMessage ? { message: s.statusMessage } : {}),
                },
              })),
            },
          ],
        },
      ],
    };
  }
}

// ---------------------------------------------------------------------------
// OTLP/JSON 型と変換
// ---------------------------------------------------------------------------

export interface OtlpAnyValue {
  stringValue?: string;
  intValue?: string;
  doubleValue?: number;
  boolValue?: boolean;
}
export interface OtlpKeyValue {
  key: string;
  value: OtlpAnyValue;
}
export interface OtlpSpan {
  traceId: string;
  spanId: string;
  parentSpanId?: string;
  name: string;
  kind: number;
  startTimeUnixNano: string;
  endTimeUnixNano: string;
  attributes: OtlpKeyValue[];
  status: { code: number; message?: string };
}
export interface OtlpJsonExport {
  resourceSpans: {
    resource: { attributes: OtlpKeyValue[] };
    scopeSpans: { scope: { name: string; version: string }; spans: OtlpSpan[] }[];
  }[];
}

export function toOtlpAttributes(attrs: SpanAttributes): OtlpKeyValue[] {
  return Object.entries(attrs).map(([key, v]) => ({
    key,
    value:
      typeof v === 'boolean'
        ? { boolValue: v }
        : typeof v === 'number'
          ? Number.isInteger(v)
            ? { intValue: String(v) }
            : { doubleValue: v }
          : { stringValue: v },
  }));
}

// ---------------------------------------------------------------------------
// 集計ヘルパー（UI・Markdown 共通）
// ---------------------------------------------------------------------------

/** FDE の3層ハーネス＋音声（Span 名のプレフィックスで判定） */
export const LAYER_SPAN_NAMES = [
  'layer1.input_normalize',
  'layer1.intent_classify',
  'layer2.director_evaluate',
  'layer3.persona_reply',
  'layer3.leak_guard',
  'layer4.tts_speak',
] as const;

export interface TurnTrace {
  traceId: string;
  root: OtelSpan;
  /** 開始時刻順の子 Span */
  children: OtelSpan[];
  /** root の開始〜最後の子の終了まで（ms） */
  totalMs: number;
}

const ROOT_NAMES = new Set(['live_meeting.turn', 'live_meeting.recap']);

/** 保持中の Span を trace ごとにまとめる（古い順） */
export function groupTurnTraces(spans: readonly OtelSpan[]): TurnTrace[] {
  const byTrace = new Map<string, OtelSpan[]>();
  for (const s of spans) {
    const list = byTrace.get(s.traceId);
    if (list) list.push(s);
    else byTrace.set(s.traceId, [s]);
  }
  const traces: TurnTrace[] = [];
  for (const [traceId, list] of byTrace) {
    const root = list.find((s) => !s.parentSpanId && ROOT_NAMES.has(s.name)) ?? list.find((s) => !s.parentSpanId);
    if (!root) continue;
    const children = list
      .filter((s) => s.spanId !== root.spanId)
      .sort((a, b) => nanoCompare(a.startTimeUnixNano, b.startTimeUnixNano));
    const rootStart = BigInt(root.startTimeUnixNano);
    const lastEnd = [root, ...children].reduce((m, s) => {
      const e = BigInt(s.endTimeUnixNano);
      return e > m ? e : m;
    }, BigInt(root.endTimeUnixNano));
    traces.push({ traceId, root, children, totalMs: Number(lastEnd - rootStart) / 1e6 });
  }
  return traces.sort((a, b) => nanoCompare(a.root.startTimeUnixNano, b.root.startTimeUnixNano));
}

function nanoCompare(a: string, b: string): number {
  const x = BigInt(a);
  const y = BigInt(b);
  return x < y ? -1 : x > y ? 1 : 0;
}

/** Span の root 開始からの相対開始位置（ms） */
export function relativeStartMs(span: OtelSpan, trace: TurnTrace): number {
  return Number(BigInt(span.startTimeUnixNano) - BigInt(trace.root.startTimeUnixNano)) / 1e6;
}

// ---------------------------------------------------------------------------
// 会話デバッグログ（Markdown）
// ---------------------------------------------------------------------------

export interface DebugExchange {
  turn: number;
  kind: 'opening' | 'turn' | 'silence' | 'recap';
  playerText: string | null;
  cited?: string | null;
  clientText: string;
}

export interface DebugLogMeta {
  scenarioTitle: string;
  stageLabel: string;
  personaName: string;
  connectionMode: string;
  generatedAt?: string;
}

const KIND_LABEL: Record<DebugExchange['kind'], string> = {
  opening: '冒頭',
  turn: '通常',
  silence: '沈黙',
  recap: '口頭まとめ',
};

const fmtMs = (n: number) => `${Math.round(n * 10) / 10}ms`;
const attrStr = (s: OtelSpan | undefined, key: string): string | undefined => {
  const v = s?.attributes[key];
  return v === undefined ? undefined : String(v);
};
const quoteLines = (text: string) => text.split('\n').map((l) => `> ${l}`).join('\n');

/** 会話履歴＋各ターンの分類意図・判定結果・開示事実・信頼推移・所要ms を貼り付け用 Markdown にする */
export function buildConversationDebugMarkdown(
  meta: DebugLogMeta,
  exchanges: readonly DebugExchange[],
  spans: readonly OtelSpan[]
): string {
  const traces = groupTurnTraces(spans);
  const traceByTurn = new Map<number, TurnTrace>();
  for (const t of traces) {
    const turn = Number(t.root.attributes['fde.turn']);
    if (Number.isFinite(turn)) traceByTurn.set(turn, t);
  }
  const lines: string[] = [
    `# 会話デバッグログ: ${meta.scenarioTitle}`,
    '',
    `- ステージ: ${meta.stageLabel}`,
    `- 相手: ${meta.personaName}`,
    `- 接続モード: ${meta.connectionMode}`,
    ...(meta.generatedAt ? [`- 出力日時: ${meta.generatedAt}`] : []),
    `- トレース数: ${traces.length}`,
    '',
  ];
  for (const ex of exchanges) {
    lines.push(`## ターン ${ex.turn}（${KIND_LABEL[ex.kind]}）`, '');
    if (ex.playerText) lines.push('**あなた**', quoteLines(ex.playerText), '');
    if (ex.cited) lines.push(`引用資料: ${ex.cited}`, '');
    lines.push('**相手**', quoteLines(ex.clientText), '');
    const trace = ex.kind === 'opening' ? undefined : traceByTurn.get(ex.turn);
    if (!trace) continue;
    const r = trace.root.attributes;
    const byName = (n: string) => trace.children.find((c) => c.name === n);
    lines.push(
      '**デバッグ**',
      `- 分類意図: ${attrStr(trace.root, 'fde.intent') || '（なし）'}（エンジン: ${attrStr(byName('layer1.intent_classify'), 'fde.engine') ?? '-'}）`,
      `- 開示事実: ${r['fde.disclosed_count'] ?? 0}件${attrStr(trace.root, 'fde.disclosed_fact_ids') ? `（${attrStr(trace.root, 'fde.disclosed_fact_ids')}）` : ''}`,
      `- 信頼推移: ${r['fde.trust_before'] ?? '-'} → ${r['fde.trust_after'] ?? '-'}（${Number(r['fde.trust_delta'] ?? 0) >= 0 ? '+' : ''}${r['fde.trust_delta'] ?? 0}）`,
      `- 地雷: ${r['fde.landmine_count'] ?? 0}件 / 漏洩ブロック: ${r['fde.leak_blocked'] ? 'あり' : 'なし'}`,
      `- 合計: ${fmtMs(trace.totalMs)} ／ ステータス: ${trace.root.status}`,
      `- 内訳: ${trace.children.map((c) => `${c.name} ${fmtMs(c.durationMs)}${c.status === 'ERROR' ? '(ERROR)' : ''}`).join(' / ') || '（なし）'}`,
      ''
    );
  }
  return lines.join('\n').trimEnd() + '\n';
}

// ---------------------------------------------------------------------------
// アプリ共通のシングルトン（ライブ商談ルーム用）
// ---------------------------------------------------------------------------

export const liveTracer = new OtelTracer();
