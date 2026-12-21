import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import type { ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { LiveMeetingScenario } from '@/types';
import {
  buildConversationDebugMarkdown,
  groupTurnTraces,
  liveTracer,
  relativeStartMs,
} from '@/telemetry/otelTracer';
import type { DebugExchange, OtelSpan, TurnTrace } from '@/telemetry/otelTracer';

export interface OtelTraceDrawerProps {
  open: boolean;
  onClose: () => void;
  scenario: LiveMeetingScenario;
  exchanges: DebugExchange[];
  connectionMode: string;
}

type TabId = 'timeline' | 'harness' | 'log';

const TABS: { id: TabId; label: string }[] = [
  { id: 'timeline', label: '⏱ タイムライン' },
  { id: 'harness', label: '🧩 3層ハーネス' },
  { id: 'log', label: '💬 会話＆ログ' },
];

const fmtMs = (n: number) => `${(Math.round(n * 10) / 10).toFixed(1)}ms`;

const KIND_LABEL: Record<DebugExchange['kind'], string> = {
  opening: '冒頭',
  turn: '通常',
  silence: '沈黙',
  recap: '口頭まとめ',
};

/** Span 名 → 付箋色（OK時） */
function spanTone(name: string): string {
  if (name.startsWith('layer1')) return 'bg-sticky-sky';
  if (name.startsWith('layer2')) return 'bg-sticky-mint';
  if (name === 'layer3.leak_guard') return 'bg-sticky-coral';
  if (name.startsWith('layer3')) return 'bg-sticky-yellow';
  if (name.startsWith('layer4')) return 'bg-sticky-lavender';
  return 'bg-board-manila';
}

const attr = (s: OtelSpan | undefined, key: string) => s?.attributes[key];
const str = (v: unknown, fallback = '-') => (v === undefined || v === null || v === '' ? fallback : String(v));

function latestTraceMs(spans: readonly OtelSpan[]): number | null {
  const traces = groupTurnTraces(spans);
  return traces[traces.length - 1]?.totalMs ?? null;
}

export function OtelTraceButton({ onClick, open }: { onClick: () => void; open: boolean }) {
  const spans = useSyncExternalStore(liveTracer.subscribe, liveTracer.getSnapshot);
  const ms = latestTraceMs(spans);
  return (
    <button
      type="button"
      onClick={onClick}
      aria-expanded={open}
      aria-haspopup="dialog"
      className={`btn-pop px-2.5 py-1 rounded-xl font-black text-xs text-ink inline-flex items-center gap-1.5 ${
        open ? 'bg-sticky-yellow' : 'bg-white'
      }`}
    >
      <span>📡 OTelトレース / デバッグ</span>
      {ms !== null && (
        <span className="px-1.5 py-px rounded-full border border-ink bg-sticky-sky text-[10px] font-black">
          {fmtMs(ms)}
        </span>
      )}
    </button>
  );
}

// ---------------------------------------------------------------------------
// コピー
// ---------------------------------------------------------------------------

async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // フォールバックへ
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

function CopyButton({ label, getText, tone }: { label: string; getText: () => string; tone: string }) {
  const [state, setState] = useState<'idle' | 'ok' | 'ng'>('idle');
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    []
  );
  const onClick = async () => {
    const ok = await copyText(getText());
    setState(ok ? 'ok' : 'ng');
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setState('idle'), 2000);
  };
  return (
    <button
      type="button"
      onClick={onClick}
      className={`btn-pop w-full px-3 py-2 rounded-xl font-black text-sm text-ink ${
        state === 'ok' ? 'bg-sticky-mint' : state === 'ng' ? 'bg-sticky-rose' : tone
      }`}
    >
      {state === 'ok' ? '✅ コピーしました' : state === 'ng' ? '⚠️ コピーに失敗しました' : label}
    </button>
  );
}

// ---------------------------------------------------------------------------
// ① タイムライン
// ---------------------------------------------------------------------------

function SpanDetail({ span }: { span: OtelSpan }) {
  const payload = {
    name: span.name,
    traceId: span.traceId,
    spanId: span.spanId,
    ...(span.parentSpanId ? { parentSpanId: span.parentSpanId } : {}),
    kind: span.kind,
    status: span.status,
    ...(span.statusMessage ? { statusMessage: span.statusMessage } : {}),
    durationMs: span.durationMs,
    startTimeUnixNano: span.startTimeUnixNano,
    endTimeUnixNano: span.endTimeUnixNano,
    attributes: span.attributes,
  };
  return (
    <pre className="mt-1 max-h-56 overflow-auto rounded-lg border-2 border-ink/40 bg-white p-2 text-[10px] leading-snug font-mono text-ink whitespace-pre-wrap break-all">
      {JSON.stringify(payload, null, 2)}
    </pre>
  );
}

function WaterfallRow({
  span,
  trace,
  selected,
  onSelect,
}: {
  span: OtelSpan;
  trace: TurnTrace;
  selected: boolean;
  onSelect: () => void;
}) {
  const total = Math.max(trace.totalMs, 0.001);
  const left = Math.min(Math.max((relativeStartMs(span, trace) / total) * 100, 0), 99);
  const width = Math.min(Math.max((span.durationMs / total) * 100, 3), 100 - left);
  const error = span.status === 'ERROR';
  return (
    <div className="space-y-0.5">
      <div className="flex items-center justify-between gap-2 text-[10px] font-black text-ink">
        <span className="font-mono truncate">{span.name}</span>
        <span className="shrink-0 text-ink-muted">{fmtMs(span.durationMs)}</span>
      </div>
      <div className="relative h-5 rounded-md border border-ink/30 bg-board-subtle/70">
        <button
          type="button"
          onClick={onSelect}
          aria-pressed={selected}
          aria-label={`${span.name} の属性を${selected ? '閉じる' : '開く'}`}
          style={{ left: `${left}%`, width: `${width}%` }}
          className={`absolute top-0 bottom-0 rounded-md border-2 ${
            error ? 'bg-sticky-rose border-sticky-rose-deep' : `${spanTone(span.name)} border-ink`
          } ${selected ? 'shadow-pop-sm' : ''}`}
        />
      </div>
      {error && span.statusMessage && (
        <p className="text-[10px] font-bold text-sticky-rose-deep">ERROR: {span.statusMessage}</p>
      )}
      {selected && <SpanDetail span={span} />}
    </div>
  );
}

function TraceCard({
  trace,
  expanded,
  onToggle,
}: {
  trace: TurnTrace;
  expanded: boolean;
  onToggle: () => void;
}) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const root = trace.root;
  const isRecap = root.name === 'live_meeting.recap';
  const intent = str(root.attributes['fde.intent'] ?? attr(trace.children.find((c) => c.name === 'layer1.intent_classify'), 'fde.intent'), '');
  const turn = root.attributes['fde.turn'];
  const error = root.status === 'ERROR' || trace.children.some((c) => c.status === 'ERROR');
  return (
    <section className={`rounded-xl border-2 border-ink ${error ? 'bg-sticky-rose/30' : 'bg-white'}`}>
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={expanded}
        className="w-full flex flex-wrap items-center gap-1.5 px-2.5 py-2 text-left"
      >
        <span className="text-xs font-black text-ink">
          {isRecap ? '🎤 口頭まとめ' : `ターン ${str(turn)}`}
        </span>
        <span
          className={`px-1.5 py-px rounded-full border border-ink text-[10px] font-black text-ink ${
            error ? 'bg-sticky-rose' : 'bg-sticky-mint'
          }`}
        >
          {error ? 'ERROR' : root.status}
        </span>
        {intent && (
          <span className="px-1.5 py-px rounded-full border border-ink/60 bg-board-manila text-[10px] font-black text-ink">
            {intent}
          </span>
        )}
        <span className="ml-auto text-[11px] font-black text-ink">{fmtMs(trace.totalMs)}</span>
        <span aria-hidden className="text-[10px] text-ink-muted">
          {expanded ? '▲' : '▼'}
        </span>
      </button>
      {expanded && (
        <div className="border-t-2 border-dashed border-ink/30 px-2.5 py-2 space-y-2">
          <p className="font-mono text-[10px] text-ink-muted break-all">trace {trace.traceId}</p>
          {str(root.attributes['fde.utterance'], '') && (
            <p className="rounded-lg border-2 border-ink/30 bg-board-surface px-2 py-1 text-[11px] font-bold text-ink">
              「{str(root.attributes['fde.utterance'])}」
            </p>
          )}
          <WaterfallRow
            span={root}
            trace={trace}
            selected={selectedId === root.spanId}
            onSelect={() => setSelectedId(selectedId === root.spanId ? null : root.spanId)}
          />
          {trace.children.length === 0 && (
            <p className="text-[11px] font-bold text-ink-muted">子 Span はありません。</p>
          )}
          {trace.children.map((c) => (
            <WaterfallRow
              key={c.spanId}
              span={c}
              trace={trace}
              selected={selectedId === c.spanId}
              onSelect={() => setSelectedId(selectedId === c.spanId ? null : c.spanId)}
            />
          ))}
        </div>
      )}
    </section>
  );
}

function EmptyState({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-xl border-2 border-dashed border-ink/40 bg-white/70 px-3 py-6 text-center text-xs font-bold text-ink-muted">
      {children}
    </div>
  );
}

function TimelineTab({ traces }: { traces: TurnTrace[] }) {
  const newestFirst = useMemo(() => [...traces].reverse(), [traces]);
  const [chosen, setChosen] = useState<Record<string, boolean>>({});
  if (newestFirst.length === 0) {
    return <EmptyState>まだトレースがありません。相手に発言すると、ここにスパンが並びます。</EmptyState>;
  }
  const latestId = newestFirst[0]?.traceId;
  return (
    <div className="space-y-2">
      <p className="text-[11px] font-bold text-ink-muted">新しい順。バーをクリックすると Span の全属性（JSON）を表示します。</p>
      {newestFirst.map((t) => (
        <TraceCard
          key={t.traceId}
          trace={t}
          expanded={chosen[t.traceId] ?? t.traceId === latestId}
          onToggle={() =>
            setChosen((prev) => ({ ...prev, [t.traceId]: !(prev[t.traceId] ?? t.traceId === latestId) }))
          }
        />
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------------
// ② 3層ハーネス稼働ビュー
// ---------------------------------------------------------------------------

type BlockState = 'pass' | 'block' | 'idle';

const STATE_ICON: Record<BlockState, string> = { pass: '✅', block: '🛡️', idle: '⚪' };
const STATE_LABEL: Record<BlockState, string> = { pass: '通過', block: 'ブロック', idle: '未実行' };

function Row({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-2 text-[11px]">
      <dt className="shrink-0 font-bold text-ink-muted">{label}</dt>
      <dd className="min-w-0 text-right font-black text-ink break-words">{value}</dd>
    </div>
  );
}

function HarnessBlock({
  index,
  title,
  tone,
  state,
  ms,
  input,
  judged,
}: {
  index: string;
  title: string;
  tone: string;
  state: BlockState;
  ms?: number;
  input: ReactNode;
  judged: ReactNode;
}) {
  return (
    <div
      className={`rounded-xl border-2 border-ink p-2.5 space-y-1.5 ${state === 'idle' ? 'bg-white opacity-70' : tone} ${
        state === 'block' ? 'shadow-pop-sm' : ''
      }`}
    >
      <div className="flex items-center gap-1.5">
        <span className="text-xs font-black text-ink">
          {index} {title}
        </span>
        {ms !== undefined && <span className="text-[10px] font-black text-ink-muted">{fmtMs(ms)}</span>}
        <span
          className={`ml-auto px-1.5 py-px rounded-full border border-ink text-[10px] font-black text-ink ${
            state === 'block' ? 'bg-sticky-rose' : state === 'pass' ? 'bg-white' : 'bg-board-subtle'
          }`}
        >
          {STATE_ICON[state]} {STATE_LABEL[state]}
        </span>
      </div>
      <div className="rounded-lg border border-ink/30 bg-white/80 px-2 py-1 space-y-0.5">
        <p className="text-[10px] font-black text-ink-muted">受け取った入力</p>
        <dl className="space-y-0.5">{input}</dl>
      </div>
      <div className="rounded-lg border border-ink/30 bg-white/80 px-2 py-1 space-y-0.5">
        <p className="text-[10px] font-black text-ink-muted">判定したこと</p>
        <dl className="space-y-0.5">{judged}</dl>
      </div>
    </div>
  );
}

function Arrow() {
  return (
    <div aria-hidden className="text-center text-lg font-black leading-none text-ink">
      ↓
    </div>
  );
}

function HarnessTab({ traces }: { traces: TurnTrace[] }) {
  const trace = traces[traces.length - 1];
  if (!trace) {
    return <EmptyState>まだトレースがありません。発言すると最新ターンの層別の稼働状況が表示されます。</EmptyState>;
  }
  const by = (n: string) => trace.children.find((c) => c.name === n);
  const norm = by('layer1.input_normalize');
  const intent = by('layer1.intent_classify');
  const director = by('layer2.director_evaluate');
  const persona = by('layer3.persona_reply');
  const guard = by('layer3.leak_guard');
  const tts = by('layer4.tts_speak');
  const root = trace.root;

  const l1Ms = (norm?.durationMs ?? 0) + (intent?.durationMs ?? 0);
  const l1State: BlockState = !intent && !norm ? 'idle' : intent?.status === 'ERROR' || norm?.status === 'ERROR' ? 'block' : 'pass';
  const l2State: BlockState = !director ? 'idle' : director.status === 'ERROR' ? 'block' : 'pass';
  const leakBlocked = attr(guard, 'fde.leak_blocked') === true || root.attributes['fde.leak_blocked'] === true;
  const l3State: BlockState = !persona && !guard ? 'idle' : leakBlocked || persona?.status === 'ERROR' ? 'block' : 'pass';
  const l3Ms = (persona?.durationMs ?? 0) + (guard?.durationMs ?? 0);
  const l4State: BlockState = !tts ? 'idle' : tts.status === 'ERROR' ? 'block' : 'pass';

  const utterance = str(root.attributes['fde.utterance']);
  const trustDelta = attr(director, 'fde.trust_delta') ?? root.attributes['fde.trust_delta'];
  const trustNum = Number(trustDelta);
  const required = attr(director, 'fde.required_topics_total');
  const passTopics = attr(director, 'fde.pass_topic_count');
  const factIds = str(attr(director, 'fde.disclosed_fact_ids') ?? root.attributes['fde.disclosed_fact_ids']);

  return (
    <div className="space-y-1.5">
      <p className="text-[11px] font-bold text-ink-muted">
        最新: {root.name === 'live_meeting.recap' ? '口頭まとめ' : `ターン ${str(root.attributes['fde.turn'])}`}（合計 {fmtMs(trace.totalMs)}）
      </p>
      <HarnessBlock
        index="①"
        title="抽出（入力正規化・意図分類）"
        tone="bg-sticky-sky/40"
        state={l1State}
        ms={norm || intent ? l1Ms : undefined}
        input={
          <>
            <Row label="入力文" value={utterance} />
            <Row label="入力方式" value={str(attr(norm, 'fde.input_mode') ?? root.attributes['fde.input_mode'])} />
            <Row label="文字数" value={norm ? `${str(attr(norm, 'fde.chars_in'))} → ${str(attr(norm, 'fde.chars_out'))}` : '-'} />
          </>
        }
        judged={
          <>
            <Row label="意図" value={str(attr(intent, 'fde.intent') ?? root.attributes['fde.intent'])} />
            <Row label="エンジン" value={str(attr(intent, 'fde.engine') ?? root.attributes['fde.engine'])} />
            <Row label="一致した事実" value={`${str(attr(intent, 'fde.matched_fact_count'), '0')}件`} />
          </>
        }
      />
      <Arrow />
      <HarnessBlock
        index="②"
        title="決定論Director"
        tone="bg-sticky-mint/40"
        state={l2State}
        ms={director?.durationMs}
        input={
          <>
            <Row label="分類結果" value={str(attr(intent, 'fde.intent') ?? root.attributes['fde.intent'])} />
            <Row label="信頼(前)" value={str(root.attributes['fde.trust_before'])} />
          </>
        }
        judged={
          <>
            <Row label="開示事実" value={`${str(attr(director, 'fde.disclosed_count') ?? root.attributes['fde.disclosed_count'], '0')}件（${factIds}）`} />
            <Row
              label="信頼Δ"
              value={Number.isFinite(trustNum) && trustDelta !== undefined ? `${trustNum >= 0 ? '+' : ''}${trustNum}` : '-'}
            />
            <Row label="地雷" value={`${str(attr(director, 'fde.landmine_count') ?? root.attributes['fde.landmine_count'], '0')}件`} />
            <Row label="必須論点" value={required !== undefined ? `${str(passTopics)} / ${str(required)} で合格` : '-'} />
          </>
        }
      />
      <Arrow />
      <HarnessBlock
        index="③"
        title="演技＆漏洩ガード"
        tone="bg-sticky-yellow/50"
        state={l3State}
        ms={persona || guard ? l3Ms : undefined}
        input={
          <>
            <Row label="許可事実数" value={str(attr(guard, 'fde.allowed_fact_count') ?? attr(director, 'fde.allowed_fact_count'), '0')} />
            <Row label="返答の出所" value={str(attr(persona, 'fde.reply_source'))} />
          </>
        }
        judged={
          <>
            <Row label="演技エンジン" value={str(attr(persona, 'fde.engine') ?? root.attributes['fde.engine'])} />
            <Row label="ガード方式" value={str(attr(guard, 'fde.guard_mode'))} />
            <Row label="漏洩ブロック" value={leakBlocked ? '🛡️ あり（決定論応答へ差替え）' : 'なし'} />
            <Row label="語り漏れ補足" value={`事実 ${str(attr(guard, 'fde.supplemented_facts'), '0')}件 / 伏線 ${str(attr(guard, 'fde.supplemented_slips'), '0')}件`} />
            <Row label="返答文字数" value={str(attr(persona, 'fde.reply_chars'))} />
          </>
        }
      />
      <Arrow />
      <HarnessBlock
        index="④"
        title="音声（TTS）"
        tone="bg-sticky-lavender/40"
        state={l4State}
        ms={tts?.durationMs}
        input={<Row label="読み上げ文字数" value={str(attr(tts, 'fde.tts_chars'))} />}
        judged={
          <>
            <Row label="TTSエンジン" value={str(attr(tts, 'fde.engine'))} />
            <Row
              label="音声"
              value={tts ? (attr(tts, 'fde.tts_enabled') === false ? 'OFF' : 'ON') : '未実行（音声OFFなど）'}
            />
          </>
        }
      />
    </div>
  );
}

// ---------------------------------------------------------------------------
// ③ 会話＆デバッグログ
// ---------------------------------------------------------------------------

function LogTab({
  traces,
  spans,
  scenario,
  exchanges,
  connectionMode,
}: {
  traces: TurnTrace[];
  spans: readonly OtelSpan[];
  scenario: LiveMeetingScenario;
  exchanges: DebugExchange[];
  connectionMode: string;
}) {
  const traceByTurn = useMemo(() => {
    const m = new Map<number, TurnTrace>();
    for (const t of traces) {
      const n = Number(t.root.attributes['fde.turn']);
      if (Number.isFinite(n)) m.set(n, t);
    }
    return m;
  }, [traces]);

  const getMarkdown = useCallback(
    () =>
      buildConversationDebugMarkdown(
        {
          scenarioTitle: scenario.title,
          stageLabel: `${scenario.stage.code} ${scenario.stage.label}`,
          personaName: scenario.persona.name,
          connectionMode,
          generatedAt: new Date().toISOString(),
        },
        exchanges,
        spans
      ),
    [scenario, connectionMode, exchanges, spans]
  );
  const getOtlp = useCallback(() => JSON.stringify(liveTracer.exportOtlpJson(), null, 2), []);

  return (
    <div className="space-y-3">
      <div className="space-y-2">
        <CopyButton label="📋 会話デバッグログをコピー（Markdown）" getText={getMarkdown} tone="bg-sticky-yellow" />
        <CopyButton label="📋 OTLP JSON をコピー" getText={getOtlp} tone="bg-sticky-sky" />
        <p className="text-[10px] font-bold text-ink-muted">
          接続モード: {connectionMode} ／ トレース {traces.length}件 ／ Span {spans.length}件
        </p>
      </div>
      {exchanges.length === 0 ? (
        <EmptyState>まだ会話がありません。</EmptyState>
      ) : (
        <ol className="space-y-1.5">
          {exchanges.map((ex, i) => {
            const t = ex.kind === 'opening' ? undefined : traceByTurn.get(ex.turn);
            const intent = t ? str(t.root.attributes['fde.intent'], '') : '';
            const delta = t ? Number(t.root.attributes['fde.trust_delta']) : NaN;
            const leak = t?.root.attributes['fde.leak_blocked'] === true;
            return (
              <li key={`${ex.turn}-${ex.kind}-${i}`} className="rounded-xl border-2 border-ink/40 bg-white p-2 space-y-1">
                <div className="flex flex-wrap items-center gap-1">
                  <span className="text-[11px] font-black text-ink">
                    ターン {ex.turn}（{KIND_LABEL[ex.kind]}）
                  </span>
                  {intent && (
                    <span className="px-1.5 py-px rounded-full border border-ink/60 bg-board-manila text-[10px] font-black text-ink">
                      {intent}
                    </span>
                  )}
                  {Number.isFinite(delta) && (
                    <span
                      className={`px-1.5 py-px rounded-full border border-ink/60 text-[10px] font-black text-ink ${
                        delta >= 0 ? 'bg-sticky-mint' : 'bg-sticky-coral'
                      }`}
                    >
                      信頼 {delta >= 0 ? '+' : ''}
                      {delta}
                    </span>
                  )}
                  {leak && (
                    <span className="px-1.5 py-px rounded-full border border-ink/60 bg-sticky-rose text-[10px] font-black text-ink">
                      🛡️ 漏洩ブロック
                    </span>
                  )}
                  {t && (
                    <span className="ml-auto text-[10px] font-black text-ink-muted">{fmtMs(t.totalMs)}</span>
                  )}
                </div>
                {ex.playerText && (
                  <p className="text-[11px] font-bold text-ink">
                    <span className="text-ink-muted">あなた: </span>
                    {ex.playerText}
                  </p>
                )}
                <p className="text-[11px] font-bold text-ink">
                  <span className="text-ink-muted">相手: </span>
                  {ex.clientText}
                </p>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// ドロワー本体
// ---------------------------------------------------------------------------

export function OtelTraceDrawer({ open, onClose, scenario, exchanges, connectionMode }: OtelTraceDrawerProps) {
  const spans = useSyncExternalStore(liveTracer.subscribe, liveTracer.getSnapshot);
  const traces = useMemo(() => groupTurnTraces(spans), [spans]);
  const [tab, setTab] = useState<TabId>('timeline');

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <motion.div
            key="otel-backdrop"
            className="absolute inset-0 bg-ink/30"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            aria-hidden
          />
          <motion.aside
            key="otel-panel"
            role="dialog"
            aria-label="OpenTelemetry トレースとデバッグ"
            className="relative h-full w-full max-w-md flex flex-col border-l-[3px] border-ink bg-board-surface shadow-pop"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 380, damping: 36 }}
          >
            <header className="flex items-center justify-between gap-2 border-b-2 border-ink bg-sticky-yellow px-3 py-2.5">
              <div className="min-w-0">
                <h2 className="text-sm font-black text-ink">📡 OTelトレース / デバッグ</h2>
                <p className="text-[10px] font-bold text-ink-muted truncate">
                  {scenario.title} ／ {connectionMode}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="閉じる"
                className="btn-pop p-1 px-2 rounded-lg bg-white font-black text-ink"
              >
                ✕
              </button>
            </header>
            <div role="tablist" aria-label="表示切替" className="flex gap-1.5 border-b-2 border-ink/30 bg-board-manila px-2.5 py-2">
              {TABS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={tab === t.id}
                  onClick={() => setTab(t.id)}
                  className={`flex-1 btn-pop px-1.5 py-1 rounded-xl text-[11px] font-black text-ink ${
                    tab === t.id ? 'bg-sticky-yellow' : 'bg-white'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
            <div role="tabpanel" className="flex-1 min-h-0 overflow-y-auto p-3">
              {tab === 'timeline' && <TimelineTab traces={traces} />}
              {tab === 'harness' && <HarnessTab traces={traces} />}
              {tab === 'log' && (
                <LogTab
                  traces={traces}
                  spans={spans}
                  scenario={scenario}
                  exchanges={exchanges}
                  connectionMode={connectionMode}
                />
              )}
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
