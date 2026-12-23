import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import type { ReactNode } from 'react';
import type { LiveMeetingScenario } from '@/types';
import {
  buildConversationDebugMarkdown,
  groupTurnTraces,
  liveTracer,
  LAYER_SPAN_NAMES,
} from '@/telemetry/otelTracer';
import type { ActiveSpan, DebugExchange, OtelSpan, TurnTrace } from '@/telemetry/otelTracer';

export interface OtelBottomDockProps {
  onClose: () => void;
  scenario: LiveMeetingScenario;
  exchanges: DebugExchange[];
  connectionMode: string;
}

type TabId = 'timeline' | 'harness' | 'log';

const TABS: { id: TabId; label: string }[] = [
  { id: 'timeline', label: '📊 タイムライン' },
  { id: 'harness', label: '🧩 3層ハーネス詳細' },
  { id: 'log', label: '📋 会話＆デバッグログ' },
];

export const OTEL_DOCK_STORAGE_KEY = 'fde.live.otelDockOpen';
const DOCK_HEIGHT_KEY = 'fde.live.otelDockHeight';
const DOCK_HEIGHTS = { compact: 210, wide: 340 } as const;
type DockHeight = keyof typeof DOCK_HEIGHTS;

const fmtMs = (n: number) => `${(Math.round(n * 10) / 10).toFixed(1)}ms`;

const KIND_LABEL: Record<DebugExchange['kind'], string> = {
  opening: '冒頭',
  turn: '通常',
  silence: '沈黙',
  recap: '口頭まとめ',
};

/** Span 名 → 付箋色（OK時） */
function spanTone(name: string): string {
  if (name.startsWith('net.')) return 'bg-sky-200';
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

function readStorage(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}
function writeStorage(key: string, value: string) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // 保存できなくても動作は継続
  }
}

/** 常時表示のON/OFF（localStorage 保存） */
export function useOtelDockOpen(): [boolean, (v: boolean | ((cur: boolean) => boolean)) => void] {
  const [open, setOpen] = useState<boolean>(() => readStorage(OTEL_DOCK_STORAGE_KEY) === '1');
  const set = useCallback((v: boolean | ((cur: boolean) => boolean)) => {
    setOpen((cur) => {
      const next = typeof v === 'function' ? v(cur) : v;
      writeStorage(OTEL_DOCK_STORAGE_KEY, next ? '1' : '0');
      return next;
    });
  }, []);
  return [open, set];
}

export function OtelDockToggle({ onClick, open }: { onClick: () => void; open: boolean }) {
  const { traces, activeSpans } = useSyncExternalStore(liveTracer.subscribe, liveTracer.getSnapshot);
  const ms = latestTraceMs(traces);
  const running = activeSpans.length > 0;
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={open}
      className={`btn-pop px-2.5 py-1 rounded-xl font-black text-xs text-ink inline-flex items-center gap-1.5 ${
        open ? 'bg-sticky-yellow' : 'bg-white'
      }`}
    >
      <span>📡 OTel常時表示: {open ? 'ON' : 'OFF'}</span>
      {running ? (
        <span className="px-1.5 py-px rounded-full border border-ink bg-sticky-coral/60 text-[10px] font-black animate-pulse">実行中</span>
      ) : (
        ms !== null && (
          <span className="px-1.5 py-px rounded-full border border-ink bg-sticky-sky text-[10px] font-black">
            {fmtMs(ms)}
          </span>
        )
      )}
    </button>
  );
}

/** 実行中 Span がある間だけ 50ms 間隔で再描画し、現在時刻（tracer の clock）を返す */
function useLiveNow(running: boolean): number {
  const [now, setNow] = useState(() => liveTracer.now());
  useEffect(() => {
    if (!running) {
      setNow(liveTracer.now());
      return undefined;
    }
    const id = window.setInterval(() => setNow(liveTracer.now()), 50);
    return () => window.clearInterval(id);
  }, [running]);
  return now;
}

const nanoToMs = (n: string): number => Number(BigInt(n) / 1000n) / 1000;

// ---------------------------------------------------------------------------
// 行モデル（完了Span＋実行中Spanを同じ形で扱う）
// ---------------------------------------------------------------------------

interface DockRow {
  span: OtelSpan | ActiveSpan;
  name: string;
  spanId: string;
  status: 'OK' | 'ERROR' | 'IN_PROGRESS';
  /** epoch ms */
  startMs: number;
  /** 完了済みは確定値、実行中は now - start */
  durationMs: number;
  attributes: Record<string, string | number | boolean>;
  isRoot: boolean;
}

function buildRows(traceId: string, spans: readonly OtelSpan[], active: readonly ActiveSpan[], now: number): DockRow[] {
  const rows: DockRow[] = [];
  for (const s of spans) {
    if (s.traceId !== traceId) continue;
    rows.push({
      span: s,
      name: s.name,
      spanId: s.spanId,
      status: s.status,
      startMs: nanoToMs(s.startTimeUnixNano),
      durationMs: s.durationMs,
      attributes: s.attributes,
      isRoot: !s.parentSpanId,
    });
  }
  for (const a of active) {
    if (a.traceId !== traceId) continue;
    rows.push({
      span: a,
      name: a.name,
      spanId: a.spanId,
      status: 'IN_PROGRESS',
      startMs: a.startPerfMs,
      durationMs: Math.max(now - a.startPerfMs, 0),
      attributes: a.attributes,
      isRoot: !a.parentSpanId,
    });
  }
  return rows.sort((x, y) => (x.isRoot === y.isRoot ? x.startMs - y.startMs : x.isRoot ? -1 : 1));
}

// ---------------------------------------------------------------------------
// ライブ3層パイプライン（常時ヘッダー）
// ---------------------------------------------------------------------------

type NodeState = 'idle' | 'running' | 'ok' | 'blocked' | 'error';

const PIPELINE: { name: (typeof LAYER_SPAN_NAMES)[number]; index: string; label: string }[] = [
  { name: 'layer1.input_normalize', index: '①', label: '入力正規化' },
  { name: 'layer1.intent_classify', index: '②', label: '意図抽出' },
  { name: 'layer2.director_evaluate', index: '③', label: '決定論Director' },
  { name: 'layer3.persona_reply', index: '④', label: '演技生成' },
  { name: 'layer3.leak_guard', index: '⑤', label: '漏洩ガード' },
  { name: 'layer4.tts_speak', index: '⑥', label: '音声合成' },
];

const NODE_TONE: Record<NodeState, string> = {
  idle: 'bg-board-subtle',
  running: 'bg-sticky-yellow animate-pulse shadow-pop-sm',
  ok: 'bg-sticky-mint/60',
  blocked: 'bg-sticky-coral/50',
  error: 'bg-sticky-rose/70',
};

function nodeSummary(name: string, row: DockRow | undefined): string {
  if (!row) return '待機中';
  const a = row.attributes;
  const v = (k: string) => (a[k] === undefined || a[k] === '' ? undefined : String(a[k]));
  switch (name) {
    case 'layer1.input_normalize':
      return `${v('fde.chars_in') ?? '-'}→${v('fde.chars_out') ?? '-'}字`;
    case 'layer1.intent_classify':
      return v('fde.intent') ?? v('fde.engine') ?? '分類中';
    case 'layer2.director_evaluate':
      return a['fde.disclosed_count'] !== undefined ? `開示+${a['fde.disclosed_count']}` : '判定中';
    case 'layer3.persona_reply':
      return v('fde.engine') ?? '生成中';
    case 'layer3.leak_guard':
      return a['fde.leak_blocked'] === true ? 'ブロック' : a['fde.guard_mode'] !== undefined ? '通過' : '検査中';
    case 'layer4.tts_speak':
      return v('fde.engine') ?? '読み上げ';
    default:
      return '';
  }
}

const ENGINE_LABEL: Record<string, string> = {
  server: 'AIサーバー',
  'offline-rules': 'オフライン規則',
  'browser-ai': 'ブラウザAI',
  'deterministic-director': '決定論',
  'leak-guard': '漏洩ガード',
  'offline-demo': 'オフラインデモ',
  'server+deterministic': 'AIサーバー＋決定論',
};

const MINI_LABEL: Record<string, string> = {
  'layer1.input_normalize': '正規化',
  'layer1.intent_classify': '意図抽出',
  'layer2.director_evaluate': 'Director',
  'layer3.persona_reply': '演技',
  'layer3.leak_guard': 'ガード',
  'layer4.tts_speak': '音声',
};

/**
 * 会話タイムライン上の待機バブル用ミニ・ライブパイプライン。
 * OTelドックの開閉に関わらず、いま動いている層・経過ms・エンジン種別を見せる。
 */
export function LivePipelineMini({ dockOpen, onOpenDock }: { dockOpen: boolean; onOpenDock: () => void }) {
  const { traces: spans, activeSpans } = useSyncExternalStore(liveTracer.subscribe, liveTracer.getSnapshot);
  const running = activeSpans.length > 0;
  const now = useLiveNow(true);
  // ターン内で Span の合間（await中）に空になっても、直近に追っていた trace を保持する
  const lastTraceId = useRef<string | null>(null);
  if (running) lastTraceId.current = activeSpans[activeSpans.length - 1]!.traceId;
  const traceId = lastTraceId.current;
  const rows = useMemo(
    () => (traceId ? buildRows(traceId, spans, activeSpans, now) : []),
    [traceId, spans, activeSpans, now]
  );

  const steps = PIPELINE.map((step) => {
    const matches = rows.filter((r) => r.name === step.name);
    const row = matches.find((r) => r.status === 'IN_PROGRESS') ?? matches[matches.length - 1];
    const state: NodeState = !row
      ? 'idle'
      : row.status === 'IN_PROGRESS'
        ? 'running'
        : row.status === 'ERROR'
          ? 'error'
          : row.attributes['fde.leak_blocked'] === true
            ? 'blocked'
            : 'ok';
    const ms = row ? (state === 'running' ? Math.max(now - row.startMs, 0) : row.durationMs) : undefined;
    return { step, row, state, ms };
  });
  const current = [...steps].reverse().find((s) => s.state === 'running');
  const root = rows.find((r) => r.isRoot);
  const totalMs = root ? (root.status === 'IN_PROGRESS' ? Math.max(now - root.startMs, 0) : root.durationMs) : 0;
  const engineRaw = current?.row ? String(current.row.attributes['fde.engine'] ?? '') : '';
  const engine = engineRaw ? (ENGINE_LABEL[engineRaw] ?? engineRaw) : '';

  const activeLabel = current
    ? `${MINI_LABEL[current.step.name]}中${engine ? `(${engine})` : ''}`
    : running
      ? '処理中'
      : '準備中';

  return (
    <div
      role="status"
      aria-live="polite"
      className="inline-flex flex-wrap items-center justify-end gap-1.5 text-[11px] font-bold text-ink-muted"
    >
      <span className="inline-flex items-center gap-0.5" aria-hidden>
        {steps.map(({ step, state }) => (
          <span
            key={step.name}
            title={`${step.index} ${step.label}`}
            className={`inline-block h-1.5 w-1.5 rounded-full border border-ink/60 ${
              state === 'running'
                ? 'bg-sticky-yellow animate-pulse'
                : state === 'ok'
                  ? 'bg-sticky-mint-deep'
                  : state === 'blocked'
                    ? 'bg-sticky-coral-deep'
                    : state === 'error'
                      ? 'bg-sticky-rose-deep'
                      : 'bg-board-subtle'
            }`}
          />
        ))}
      </span>
      <span className="inline-flex items-center gap-1 text-ink">
        <span
          aria-hidden
          className="inline-block h-2.5 w-2.5 rounded-full border-[1.5px] border-ink border-t-transparent animate-spin"
        />
        <span>{activeLabel}…</span>
        <span className="font-mono text-ink-muted">{Math.round(current?.ms ?? totalMs)}ms</span>
      </span>
      {!dockOpen && (
        <button
          type="button"
          onClick={onOpenDock}
          className="underline decoration-ink/40 hover:text-ink text-[10px] font-black text-ink-muted"
        >
          📡詳細
        </button>
      )}
    </div>
  );
}

function LivePipeline({ liveRows, now }: { liveRows: DockRow[]; now: number }) {
  return (
    <div className="overflow-x-auto border-b-2 border-ink/30 bg-board-manila px-2.5 py-1.5">
      <ol aria-label="ライブ3層パイプライン" className="flex items-stretch gap-1 min-w-[760px]">
        {PIPELINE.map((step, i) => {
          const matches = liveRows.filter((r) => r.name === step.name);
          const row = matches.find((r) => r.status === 'IN_PROGRESS') ?? matches[matches.length - 1];
          const state: NodeState = !row
            ? 'idle'
            : row.status === 'IN_PROGRESS'
              ? 'running'
              : row.status === 'ERROR'
                ? 'error'
                : row.attributes['fde.leak_blocked'] === true
                  ? 'blocked'
                  : 'ok';
          const ms = row?.status === 'IN_PROGRESS' ? Math.max(now - row.startMs, 0) : row?.durationMs;
          return (
            <li key={step.name} className="flex flex-1 items-center gap-1 min-w-0">
              <div
                aria-current={state === 'running' ? 'step' : undefined}
                className={`relative flex-1 min-w-0 rounded-xl border-2 border-ink px-2 py-1 ${NODE_TONE[state]}`}
              >
                {state === 'running' && (
                  <span className="absolute -top-2 right-1 px-1.5 rounded-full border border-ink bg-white text-[9px] font-black text-ink">
                    ▼ いまここ！
                  </span>
                )}
                <div className="flex items-center gap-1 text-[11px] font-black text-ink truncate">
                  <span>
                    {step.index} {step.label}
                  </span>
                  <span className="ml-auto shrink-0">
                    {state === 'running' ? (
                      <span
                        aria-hidden
                        className="inline-block h-3 w-3 rounded-full border-2 border-ink border-t-transparent animate-spin"
                      />
                    ) : state === 'ok' ? (
                      '✅'
                    ) : state === 'blocked' ? (
                      '🛡️'
                    ) : state === 'error' ? (
                      '❌'
                    ) : (
                      '⚪'
                    )}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-1 text-[10px] font-bold text-ink-muted">
                  <span className="truncate">{nodeSummary(step.name, row)}</span>
                  <span className="shrink-0 font-mono font-black text-ink">
                    {ms === undefined ? '' : state === 'running' ? `${Math.round(ms)}ms...` : fmtMs(ms)}
                  </span>
                </div>
              </div>
              {i < PIPELINE.length - 1 && (
                <span aria-hidden className="text-sm font-black text-ink">
                  →
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </div>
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

function SpanDetail({ row }: { row: DockRow }) {
  const sp = row.span;
  const payload = {
    name: row.name,
    traceId: sp.traceId,
    spanId: sp.spanId,
    ...(sp.parentSpanId ? { parentSpanId: sp.parentSpanId } : {}),
    kind: sp.kind,
    status: row.status,
    ...('statusMessage' in sp && sp.statusMessage ? { statusMessage: sp.statusMessage } : {}),
    durationMs: Math.round(row.durationMs * 100) / 100,
    ...('startTimeUnixNano' in sp
      ? { startTimeUnixNano: sp.startTimeUnixNano, endTimeUnixNano: sp.endTimeUnixNano }
      : {}),
    attributes: row.attributes,
  };
  return (
    <pre className="mt-1 max-h-40 overflow-auto rounded-lg border-2 border-ink/40 bg-white p-2 text-[10px] leading-snug font-mono text-ink whitespace-pre-wrap break-all">
      {JSON.stringify(payload, null, 2)}
    </pre>
  );
}

const ATTR_PREVIEW: [string, string][] = [
  ['fde.intent', '意図'],
  ['fde.engine', 'engine'],
  ['fde.trust_delta', '信頼Δ'],
  ['fde.disclosed_count', '開示'],
  ['fde.guard_mode', 'guard'],
  ['fde.leak_blocked', '漏洩'],
  ['fde.chars_in', '字'],
  ['fde.tts_chars', '読上'],
];

function attrPreview(attrs: DockRow['attributes']): string {
  return ATTR_PREVIEW.filter(([k]) => attrs[k] !== undefined && attrs[k] !== '')
    .slice(0, 3)
    .map(([k, label]) => `${label}=${String(attrs[k])}`)
    .join(' ・ ');
}

function layerBadge(name: string): string {
  if (name.startsWith('net.')) return 'NET';
  const m = /^layer(\d)/.exec(name);
  return m ? `L${m[1]}` : 'ROOT';
}

function WaterfallRow({
  row,
  rootStart,
  totalMs,
  selected,
  onSelect,
}: {
  row: DockRow;
  rootStart: number;
  totalMs: number;
  selected: boolean;
  onSelect: () => void;
}) {
  const total = Math.max(totalMs, 0.001);
  const left = Math.min(Math.max(((row.startMs - rootStart) / total) * 100, 0), 99);
  const width = Math.min(Math.max((row.durationMs / total) * 100, 1.5), 100 - left);
  const running = row.status === 'IN_PROGRESS';
  const error = row.status === 'ERROR';
  const barTone = error
    ? 'bg-sticky-rose border-sticky-rose-deep'
    : running
      ? `bg-sticky-yellow border-ink animate-pulse`
      : `${spanTone(row.name)} border-ink`;
  return (
    <div>
      <button
        type="button"
        onClick={onSelect}
        aria-expanded={selected}
        aria-label={`${row.name} の属性を${selected ? '閉じる' : '開く'}`}
        className={`grid w-full grid-cols-[minmax(150px,230px)_minmax(0,1fr)_minmax(120px,300px)] items-center gap-3 rounded-md px-1 py-0.5 text-left ${
          selected ? 'bg-sticky-yellow/30' : 'hover:bg-board-subtle/60'
        }`}
      >
        <span className="flex items-center gap-1.5 min-w-0">
          <span className={`shrink-0 px-1 rounded border border-ink text-[9px] font-black text-ink ${spanTone(row.name)}`}>
            {layerBadge(row.name)}
          </span>
          <span className="truncate font-mono text-[10px] font-black text-ink">{row.name}</span>
        </span>
        <span className="relative h-4 rounded-md border border-ink/30 bg-board-subtle/70">
          <span
            style={{ left: `${left}%`, width: `${width}%`, transition: running ? 'width 60ms linear' : undefined }}
            className={`absolute top-0 bottom-0 rounded-md border-2 ${barTone}`}
          />
        </span>
        <span className="flex items-center gap-2 min-w-0 text-[10px] font-bold text-ink-muted">
          <span className={`shrink-0 font-mono font-black ${running ? 'text-ink' : 'text-ink'}`}>
            {running ? `${Math.round(row.durationMs)}ms...` : fmtMs(row.durationMs)}
          </span>
          <span className="truncate">{attrPreview(row.attributes)}</span>
        </span>
      </button>
      {error && 'statusMessage' in row.span && row.span.statusMessage && (
        <p className="pl-1 text-[10px] font-bold text-sticky-rose-deep">ERROR: {row.span.statusMessage}</p>
      )}
      {selected && <SpanDetail row={row} />}
    </div>
  );
}

function EmptyState({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-xl border-2 border-dashed border-ink/40 bg-white/70 px-3 py-4 text-center text-xs font-bold text-ink-muted">
      {children}
    </div>
  );
}

interface TraceEntry {
  traceId: string;
  label: string;
  live: boolean;
  error: boolean;
}

function TimelineTab({
  entries,
  selectedId,
  onSelectTrace,
  spans,
  active,
  now,
}: {
  entries: TraceEntry[];
  selectedId: string | null;
  onSelectTrace: (id: string) => void;
  spans: readonly OtelSpan[];
  active: readonly ActiveSpan[];
  now: number;
}) {
  const [selectedSpan, setSelectedSpan] = useState<string | null>(null);
  if (entries.length === 0 || !selectedId) {
    return <EmptyState>まだトレースがありません。相手に発言すると、ここにスパンが横長のタイムラインで並びます。</EmptyState>;
  }
  const rows = buildRows(selectedId, spans, active, now);
  const root = rows.find((r) => r.isRoot) ?? rows[0];
  const rootStart = root?.startMs ?? 0;
  const totalMs = Math.max(
    ...rows.map((r) => r.startMs - rootStart + r.durationMs),
    0.001
  );
  const newestFirst = [...entries].reverse();
  return (
    <div className="flex gap-3 min-h-0">
      <nav aria-label="ターン選択" className="shrink-0 w-28 space-y-1">
        {newestFirst.map((e) => (
          <button
            key={e.traceId}
            type="button"
            onClick={() => {
              onSelectTrace(e.traceId);
              setSelectedSpan(null);
            }}
            aria-pressed={selectedId === e.traceId}
            className={`btn-pop w-full px-1.5 py-1 rounded-lg text-[10px] font-black text-ink text-left ${
              selectedId === e.traceId ? 'bg-sticky-yellow' : e.error ? 'bg-sticky-rose/50' : 'bg-white'
            }`}
          >
            {e.live ? '● ' : ''}
            {e.label}
          </button>
        ))}
      </nav>
      <div className="flex-1 min-w-0 space-y-0.5">
        <div className="grid grid-cols-[minmax(150px,230px)_minmax(0,1fr)_minmax(120px,300px)] gap-3 px-1 text-[9px] font-black text-ink-muted">
          <span>Span / 層</span>
          <span className="flex justify-between">
            <span>0ms</span>
            <span>{fmtMs(totalMs)}</span>
          </span>
          <span>所要 ・ 主な属性（クリックで全属性JSON）</span>
        </div>
        {rows.map((r) => (
          <WaterfallRow
            key={r.spanId}
            row={r}
            rootStart={rootStart}
            totalMs={totalMs}
            selected={selectedSpan === r.spanId}
            onSelect={() => setSelectedSpan(selectedSpan === r.spanId ? null : r.spanId)}
          />
        ))}
      </div>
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

function HarnessTab({ trace }: { trace: TurnTrace | undefined }) {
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
        表示中: {root.name === 'live_meeting.recap' ? '口頭まとめ' : `ターン ${str(root.attributes['fde.turn'])}`}（合計 {fmtMs(trace.totalMs)}）
      </p>
      <div className="grid grid-cols-1 gap-2 md:grid-cols-2 xl:grid-cols-4">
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

      {/* 🔬 ハーネス解剖ビュー（通信・セッション再利用・Director許可境界・LLM生出力 vs LeakGuard） */}
      <div className="rounded-xl border-2 border-ink bg-board-manila/80 p-2.5 space-y-2">
        <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-black text-ink">
          <span>🔬 ハーネス解剖ビュー（通信・境界・漏洩検査）</span>
          {attr(intent, 'fde.session_reused') === true && (
            <span className="px-1.5 py-px rounded-full border border-ink bg-sticky-mint text-[10px]">
              ⚡ 差分セッション再利用 ({str(attr(intent, 'fde.prompt_chars'))}字)
            </span>
          )}
          {attr(intent, 'fde.session_reused') === false && (
            <span className="px-1.5 py-px rounded-full border border-ink bg-sticky-sky text-[10px]">
              🆕 初回フルプロンプト ({str(attr(intent, 'fde.prompt_chars'))}字)
            </span>
          )}
          {attr(intent, 'fde.streaming') === true && (
            <span className="px-1.5 py-px rounded-full border border-ink bg-sticky-yellow text-[10px]">
              SSE TTFT {str(attr(intent, 'fde.ttft_ms'))}ms
            </span>
          )}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-[11px]">
          <div className="rounded-lg border border-ink/40 bg-white/90 p-2 space-y-0.5">
            <div className="font-black text-ink">📡 通信＆サーバー内訳</div>
            <Row label="HTTP接続" value={attr(intent, 'fde.http_connect_ms') !== undefined ? `${str(attr(intent, 'fde.http_connect_ms'))}ms` : '-'} />
            <Row label="SSE TTFT" value={attr(intent, 'fde.ttft_ms') !== undefined ? `${str(attr(intent, 'fde.ttft_ms'))}ms` : '-'} />
            <Row
              label="ストリーム受信"
              value={
                attr(intent, 'fde.stream_recv_ms') !== undefined
                  ? `${str(attr(intent, 'fde.stream_recv_ms'))}ms (${str(attr(intent, 'fde.sse_chunks'), '0')}回 / ${str(attr(intent, 'fde.sse_bytes'), '0')}B)`
                  : '-'
              }
            />
            <Row
              label="サーバー内部"
              value={
                attr(intent, 'fde.server_acting_ms') !== undefined
                  ? `分類${str(attr(intent, 'fde.server_classify_ms'), '0')}ms / 演技${str(attr(intent, 'fde.server_acting_ms'))}ms / 検査${str(attr(intent, 'fde.server_leak_guard_ms'), '0')}ms`
                  : '-'
              }
            />
          </div>
          <div className="rounded-lg border border-ink/40 bg-white/90 p-2 space-y-0.5">
            <div className="font-black text-ink">🔒 Director 許可境界</div>
            <Row label="許可事実ID" value={str(attr(intent, 'fde.allowed_fact_ids'), 'なし')} />
            <Row label="今回開示候補" value={str(attr(intent, 'fde.eligible_fact_ids'), 'なし')} />
            <Row label="分類経路" value={str(attr(intent, 'fde.classify_mode'), '-')} />
          </div>
          <div className="rounded-lg border border-ink/40 bg-white/90 p-2 space-y-0.5">
            <div className="font-black text-ink">🛡️ LLM生出力 vs LeakGuard</div>
            <Row label="検査結果" value={leakBlocked ? '🚨 ブロック発動（安全応答へ置換）' : '✅ PASS（未開示リーク 0件）'} />
            <p className="text-[10px] font-bold text-ink-muted leading-snug line-clamp-3">
              生出力: {str(attr(intent, 'fde.raw_llm_dialogue'), '（ローカル決定論応答 / 未記録）')}
            </p>
          </div>
        </div>
      </div>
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

  const preview = useMemo(() => getMarkdown(), [getMarkdown]);

  return (
    <div className="grid grid-cols-1 gap-3 lg:grid-cols-[minmax(240px,320px)_minmax(0,1fr)_minmax(0,1fr)]">
      <div className="space-y-2">
        <CopyButton label="📋 会話デバッグログをコピー（Markdown）" getText={getMarkdown} tone="bg-sticky-yellow" />
        <CopyButton label="📋 OTLP JSON をコピー" getText={getOtlp} tone="bg-sticky-sky" />
        <p className="text-[10px] font-bold text-ink-muted">
          接続モード: {connectionMode} ／ トレース {traces.length}件 ／ Span {spans.length}件
        </p>
      </div>
      <pre
        aria-label="デバッグログのプレビュー"
        className="max-h-full overflow-auto rounded-xl border-2 border-ink/40 bg-white p-2 text-[10px] leading-snug font-mono text-ink whitespace-pre-wrap break-words"
      >
        {preview}
      </pre>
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
// 下部ドッキングパネル本体
// ---------------------------------------------------------------------------

export function OtelBottomDock({ onClose, scenario, exchanges, connectionMode }: OtelBottomDockProps) {
  const { traces: spans, activeSpans } = useSyncExternalStore(liveTracer.subscribe, liveTracer.getSnapshot);
  const running = activeSpans.length > 0;
  const now = useLiveNow(running);
  const traces = useMemo(() => groupTurnTraces(spans), [spans]);
  const [tab, setTab] = useState<TabId>('timeline');
  const [height, setHeight] = useState<DockHeight>(() =>
    readStorage(DOCK_HEIGHT_KEY) === 'wide' ? 'wide' : 'compact'
  );
  const [pinnedTraceId, setPinnedTraceId] = useState<string | null>(null);

  const toggleHeight = () =>
    setHeight((h) => {
      const next: DockHeight = h === 'compact' ? 'wide' : 'compact';
      writeStorage(DOCK_HEIGHT_KEY, next);
      return next;
    });

  // ライブ対象 = 実行中Spanが属する trace（無ければ最新の完了 trace）
  const liveTraceId = running
    ? activeSpans[activeSpans.length - 1]!.traceId
    : traces[traces.length - 1]?.traceId ?? null;

  const entries: TraceEntry[] = useMemo(() => {
    const list: TraceEntry[] = traces.map((t) => ({
      traceId: t.traceId,
      label:
        t.root.name === 'live_meeting.recap' ? '🎤 まとめ' : `ターン ${str(t.root.attributes['fde.turn'])}`,
      live: activeSpans.some((a) => a.traceId === t.traceId),
      error: t.root.status === 'ERROR' || t.children.some((c) => c.status === 'ERROR'),
    }));
    for (const a of activeSpans) {
      if (list.some((e) => e.traceId === a.traceId)) continue;
      const turn = a.attributes['fde.turn'];
      list.push({
        traceId: a.traceId,
        label: a.name === 'live_meeting.recap' ? '🎤 まとめ' : `ターン ${str(turn, '…')}`,
        live: true,
        error: false,
      });
    }
    return list;
  }, [traces, activeSpans]);

  // 手動選択が無い（またはライブ中）は常に最新を追従
  const selectedId = (pinnedTraceId && entries.some((e) => e.traceId === pinnedTraceId) && !running
    ? pinnedTraceId
    : liveTraceId) ?? null;
  const liveRows = useMemo(
    () => (liveTraceId ? buildRows(liveTraceId, spans, activeSpans, now) : []),
    [liveTraceId, spans, activeSpans, now]
  );
  const harnessTrace = traces.find((t) => t.traceId === selectedId) ?? traces[traces.length - 1];

  return (
    <section
      aria-label="OpenTelemetry 下部ドック"
      style={{ height: DOCK_HEIGHTS[height] }}
      className="shrink-0 flex flex-col min-h-0 border-t-2 border-ink bg-board-surface"
    >
      <header className="flex items-center gap-2 border-b-2 border-ink bg-sticky-yellow/60 px-2.5 py-1">
        <h2 className="shrink-0 text-xs font-black text-ink">📡 OTel ライブ</h2>
        <div role="tablist" aria-label="表示切替" className="flex gap-1.5">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => setTab(t.id)}
              className={`btn-pop px-2 py-0.5 rounded-lg text-[11px] font-black text-ink ${
                tab === t.id ? 'bg-sticky-yellow' : 'bg-white'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <p className="hidden xl:block min-w-0 truncate text-[10px] font-bold text-ink-muted">
          {scenario.title} ／ {connectionMode}
        </p>
        <div className="ml-auto flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={toggleHeight}
            className="btn-pop px-2 py-0.5 rounded-lg bg-white text-[11px] font-black text-ink"
          >
            {height === 'compact' ? 'ワイド 340px' : 'コンパクト 210px'}
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="OTel常時表示をOFFにする"
            className="btn-pop px-2 py-0.5 rounded-lg bg-white text-[11px] font-black text-ink"
          >
            ✕ 閉じる
          </button>
        </div>
      </header>
      <LivePipeline liveRows={liveRows} now={now} />
      <div role="tabpanel" className="flex-1 min-h-0 overflow-y-auto p-2.5">
        {tab === 'timeline' && (
          <TimelineTab
            entries={entries}
            selectedId={selectedId}
            onSelectTrace={setPinnedTraceId}
            spans={spans}
            active={activeSpans}
            now={now}
          />
        )}
        {tab === 'harness' && <HarnessTab trace={harnessTrace} />}
        {tab === 'log' && (
          <LogTab traces={traces} spans={spans} scenario={scenario} exchanges={exchanges} connectionMode={connectionMode} />
        )}
      </div>
    </section>
  );
}
