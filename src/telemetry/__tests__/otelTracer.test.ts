import { describe, expect, it } from 'vitest';
import { MEETING_00_HR_ONBOARDING as SCENARIO } from '@/data/liveMeetings';
import { createInitialLiveMeetingState } from '@/engine/liveMeetingDirector';
import { runLiveMeetingTurn } from '@/engine/liveMeetingClient';
import {
  OtelTracer,
  buildConversationDebugMarkdown,
  groupTurnTraces,
  msToUnixNano,
  relativeStartMs,
} from '../otelTracer';

/** 呼ばれるたびに step ms 進む決定論クロック */
function fakeClock(start = 1_700_000_000_000, step = 10) {
  let t = start;
  return () => {
    const v = t;
    t += step;
    return v;
  };
}

describe('OtelTracer: 実行中（Active）Span のリアルタイム追跡', () => {
  it('startSpan で即 IN_PROGRESS 登録＋通知、end で activeSpans から外れ traces へ確定', () => {
    const tracer = new OtelTracer({ clock: fakeClock(1_700_000_000_000, 10) });
    let notified = 0;
    tracer.subscribe(() => {
      notified += 1;
    });
    const before = tracer.getSnapshot();
    expect(before.activeSpans).toHaveLength(0);

    const root = tracer.startSpan('live_meeting.turn');
    const child = tracer.startSpan('layer2.director_evaluate', { parent: root, attributes: { 'fde.layer': 2 } });
    expect(notified).toBe(2);
    const running = tracer.getSnapshot();
    expect(running).not.toBe(before);
    expect(running.traces).toHaveLength(0);
    expect(running.activeSpans.map((a) => a.name)).toEqual(['live_meeting.turn', 'layer2.director_evaluate']);
    expect(running.activeSpans[1]).toMatchObject({ status: 'IN_PROGRESS', parentSpanId: root.spanId });
    expect(tracer.now() - running.activeSpans[1]!.startPerfMs).toBeGreaterThan(0);

    child.setAttributes({ 'fde.trust_delta': 5 });
    expect(tracer.getSnapshot().activeSpans[1]!.attributes['fde.trust_delta']).toBe(5);

    const done = child.end('OK');
    const afterChild = tracer.getSnapshot();
    expect(afterChild.activeSpans.map((a) => a.name)).toEqual(['live_meeting.turn']);
    expect(afterChild.traces).toEqual([done]);
    expect(done.attributes['fde.trust_delta']).toBe(5);

    root.end('ERROR', 'boom');
    const finished = tracer.getSnapshot();
    expect(finished.activeSpans).toHaveLength(0);
    expect(finished.traces.map((t) => t.status)).toEqual(['OK', 'ERROR']);
  });

  it('変化が無い間は getSnapshot が同一参照、二重 end で再通知しない、clear で実行中も消える', () => {
    const tracer = new OtelTracer({ clock: fakeClock() });
    const span = tracer.startSpan('a');
    const snap = tracer.getSnapshot();
    expect(tracer.getSnapshot()).toBe(snap);
    span.end();
    let n = 0;
    tracer.subscribe(() => {
      n += 1;
    });
    span.end();
    expect(n).toBe(0);
    tracer.startSpan('b');
    tracer.clear();
    expect(tracer.getSnapshot()).toEqual({ traces: [], activeSpans: [] });
  });
});

describe('OtelTracer: Span 構造', () => {
  it('traceId は32桁hex・spanId は16桁hex、子は親と同じ trace で parentSpanId を持つ', () => {
    const tracer = new OtelTracer({ clock: fakeClock() });
    const root = tracer.startSpan('live_meeting.turn');
    const child = tracer.startSpan('layer2.director_evaluate', { parent: root });
    child.end();
    root.end();
    expect(root.traceId).toMatch(/^[0-9a-f]{32}$/);
    expect(root.spanId).toMatch(/^[0-9a-f]{16}$/);
    expect(child.traceId).toBe(root.traceId);
    const [c, r] = tracer.getSpans();
    expect(c!.parentSpanId).toBe(root.spanId);
    expect(r!.parentSpanId).toBeUndefined();
    expect(c!.spanId).not.toBe(r!.spanId);
  });

  it('durationMs は 開始〜終了 の差（ms）で、ナノ秒は10進文字列', () => {
    const tracer = new OtelTracer({ clock: fakeClock(1_700_000_000_000, 25) });
    const span = tracer.startSpan('x'); // t=0
    const done = span.end(); // t=25
    expect(done.durationMs).toBe(25);
    expect(done.startTimeUnixNano).toBe('1700000000000000000');
    expect(BigInt(done.endTimeUnixNano) - BigInt(done.startTimeUnixNano)).toBe(25_000_000n);
    expect(msToUnixNano(1.5)).toBe('1500000');
  });

  it('measure は例外を ERROR で記録して再throw、二重 end は無視', async () => {
    const tracer = new OtelTracer({ clock: fakeClock() });
    await expect(
      tracer.measure('boom', {}, () => {
        throw new Error('壊れた');
      })
    ).rejects.toThrow('壊れた');
    const [s] = tracer.getSpans();
    expect(s!.status).toBe('ERROR');
    expect(s!.statusMessage).toBe('壊れた');
    const h = tracer.startSpan('once');
    h.end();
    h.end();
    expect(tracer.getSpans().filter((x) => x.name === 'once')).toHaveLength(1);
  });

  it('購読者へ通知され、maxSpans を超えたら古い順に捨てる', () => {
    const tracer = new OtelTracer({ clock: fakeClock(), maxSpans: 3 });
    let calls = 0;
    tracer.subscribe(() => {
      calls += 1;
    });
    for (let i = 0; i < 5; i += 1) tracer.startSpan(`s${i}`).end();
    expect(calls).toBe(10); // 開始（IN_PROGRESS 登録）と終了（確定）で各1回通知
    expect(tracer.getSpans().map((s) => s.name)).toEqual(['s2', 's3', 's4']);
  });
});

describe('OTLP/JSON エクスポート', () => {
  it('resourceSpans > scopeSpans > spans の標準形で、属性は型付き value になる', () => {
    const tracer = new OtelTracer({ clock: fakeClock() });
    const root = tracer.startSpan('live_meeting.turn', { attributes: { 'fde.stage_id': 'm0' } });
    const child = tracer.startSpan('layer3.leak_guard', {
      parent: root,
      kind: 'CLIENT',
      attributes: { 'fde.leak_blocked': true, 'fde.trust_delta': -3, 'fde.ratio': 0.5 },
    });
    child.end('ERROR', 'blocked');
    root.end();
    const json = JSON.parse(JSON.stringify(tracer.exportOtlpJson()));
    expect(json.resourceSpans).toHaveLength(1);
    const rs = json.resourceSpans[0];
    expect(rs.resource.attributes[0]).toEqual({ key: 'service.name', value: { stringValue: 'fde-quest' } });
    const spans = rs.scopeSpans[0].spans;
    expect(spans).toHaveLength(2);
    const guard = spans.find((s: { name: string }) => s.name === 'layer3.leak_guard');
    expect(guard.parentSpanId).toBe(root.spanId);
    expect(guard.kind).toBe(3);
    expect(guard.status).toEqual({ code: 2, message: 'blocked' });
    expect(guard.attributes).toEqual(
      expect.arrayContaining([
        { key: 'fde.leak_blocked', value: { boolValue: true } },
        { key: 'fde.trust_delta', value: { intValue: '-3' } },
        { key: 'fde.ratio', value: { doubleValue: 0.5 } },
      ])
    );
    const rootJson = spans.find((s: { name: string }) => s.name === 'live_meeting.turn');
    expect(rootJson.parentSpanId).toBeUndefined();
    expect(rootJson.status.code).toBe(1);
    expect(typeof rootJson.startTimeUnixNano).toBe('string');
  });
});

describe('ライブ商談ターンの計装', () => {
  it('1ターンで 親 live_meeting.turn ＋ 各層の子Span が張られ、属性が埋まる', async () => {
    const tracer = new OtelTracer({ clock: fakeClock(1_700_000_000_000, 2) });
    const state = createInitialLiveMeetingState(SCENARIO);
    const out = await runLiveMeetingTurn({
      scenario: SCENARIO,
      state,
      utterance: '今の業務で一番困っていることを教えてください',
      inputMode: 'free_text',
      connectionMode: 'demo',
      tracer,
    });
    const [trace] = groupTurnTraces(tracer.getSpans());
    expect(trace).toBeDefined();
    expect(out.trace).toEqual({ traceId: trace!.traceId, spanId: trace!.root.spanId });
    expect(trace!.root.name).toBe('live_meeting.turn');
    const names = trace!.children.map((c) => c.name);
    expect(names).toEqual([
      'layer1.input_normalize',
      'layer1.intent_classify',
      'layer2.director_evaluate',
      'layer3.persona_reply',
      'layer3.leak_guard',
    ]);
    expect(trace!.children.every((c) => c.parentSpanId === trace!.root.spanId)).toBe(true);
    expect(trace!.children.every((c) => c.traceId === trace!.traceId)).toBe(true);
    expect(trace!.root.attributes['fde.stage_id']).toBe(SCENARIO.id);
    expect(trace!.root.attributes['fde.trust_delta']).toBe(out.event.trustDelta);
    expect(trace!.root.attributes['fde.disclosed_count']).toBe(out.event.revealedFactIds.length);
    expect(trace!.root.attributes['fde.leak_blocked']).toBe(false);
    expect(trace!.root.attributes['fde.turn']).toBe(1);
    const director = trace!.children.find((c) => c.name === 'layer2.director_evaluate')!;
    expect(director.attributes['fde.disclosed_count']).toBe(out.event.revealedFactIds.length);
    expect(relativeStartMs(director, trace!)).toBeGreaterThan(0);
    expect(trace!.totalMs).toBeGreaterThanOrEqual(trace!.root.durationMs);
  });
});

describe('会話デバッグ Markdown', () => {
  it('会話・意図・開示事実・信頼推移・所要ms をターンごとに出力する', async () => {
    const tracer = new OtelTracer({ clock: fakeClock(1_700_000_000_000, 2) });
    const state = createInitialLiveMeetingState(SCENARIO);
    const utterance = '今の業務で一番困っていることを教えてください';
    const out = await runLiveMeetingTurn({
      scenario: SCENARIO,
      state,
      utterance,
      inputMode: 'free_text',
      connectionMode: 'demo',
      tracer,
    });
    const md = buildConversationDebugMarkdown(
      {
        scenarioTitle: SCENARIO.title,
        stageLabel: `${SCENARIO.stage.code} ${SCENARIO.stage.label}`,
        personaName: SCENARIO.persona.name,
        connectionMode: 'demo',
      },
      [
        { turn: 0, kind: 'opening', playerText: null, clientText: SCENARIO.openingStatement },
        { turn: out.state.turn, kind: 'turn', playerText: utterance, clientText: out.clientDialogue },
      ],
      tracer.getSpans()
    );
    expect(md).toContain(`# 会話デバッグログ: ${SCENARIO.title}`);
    expect(md).toContain('## ターン 1（通常）');
    expect(md).toContain(`> ${utterance}`);
    expect(md).toContain('- 分類意図:');
    expect(md).toContain('- 開示事実:');
    expect(md).toContain(`- 信頼推移: ${state.trust} → ${out.state.trust}`);
    expect(md).toMatch(/- 合計: [\d.]+ms/);
    expect(md).toContain('layer2.director_evaluate');
    // 冒頭にはデバッグ行が付かない
    expect(md.split('## ターン 0')[1]!.split('## ターン 1')[0]).not.toContain('分類意図');
  });

  it('デモモードでも各層が順番に start→end し、完了後は activeSpans が空になる', async () => {
    const tracer = new OtelTracer({ clock: fakeClock(1_700_000_000_000, 2) });
    const started: string[] = [];
    let seenActive = 0;
    tracer.subscribe(() => {
      const names = tracer.getActiveSpans().map((a) => a.name);
      seenActive = Math.max(seenActive, names.length);
      for (const n of names) if (!started.includes(n)) started.push(n);
    });
    await runLiveMeetingTurn({
      scenario: SCENARIO,
      state: createInitialLiveMeetingState(SCENARIO),
      utterance: '今の業務で一番困っていることを教えてください',
      inputMode: 'free_text',
      connectionMode: 'demo',
      tracer,
    });
    expect(started).toEqual([
      'live_meeting.turn',
      'layer1.input_normalize',
      'layer1.intent_classify',
      'layer2.director_evaluate',
      'layer3.persona_reply',
      'layer3.leak_guard',
    ]);
    expect(seenActive).toBeGreaterThanOrEqual(2);
    expect(tracer.getActiveSpans()).toHaveLength(0);
  });
});
