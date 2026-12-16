import { describe, expect, it } from 'vitest';
import {
  decideSnapshot,
  freezeSnapshot,
  resolveDisplayState,
  SNAPSHOT_ARM_TIMEOUT_MS,
  type DisplaySnapshot,
  type SnapshotObservation,
} from '../displaySnapshot';

const snap = (over: Partial<DisplaySnapshot<number>> = {}): DisplaySnapshot<number> => ({
  state: 1,
  reason: 'card',
  scenarioId: 'case01',
  frozenAt: 1000,
  armed: false,
  ...over,
});

const obs = (over: Partial<SnapshotObservation> = {}): SnapshotObservation => ({
  dialogOpen: false,
  liveScenarioId: 'case01',
  phase: 'hearing',
  now: 1000,
  ...over,
});

describe('decideSnapshot', () => {
  it('スナップショットが無ければ何もしない', () => {
    expect(decideSnapshot(null, obs())).toBe('keep');
  });

  it('ダイアログが開いたら arm、開いている間は維持', () => {
    expect(decideSnapshot(snap(), obs({ dialogOpen: true }))).toBe('arm');
    expect(decideSnapshot(snap({ armed: true }), obs({ dialogOpen: true, now: 999999 }))).toBe(
      'keep'
    );
  });

  it('arm 済みでダイアログが閉じたら即破棄（閉じた瞬間に最新へ）', () => {
    expect(decideSnapshot(snap({ armed: true }), obs({ dialogOpen: false }))).toBe('release');
  });

  it('凍結直後（ダイアログが開く前の1フレーム）は維持する', () => {
    expect(decideSnapshot(snap(), obs({ now: 1000 + SNAPSHOT_ARM_TIMEOUT_MS - 1 }))).toBe('keep');
  });

  it('ダイアログが開かないまま時間切れなら破棄（ウォッチドッグ）', () => {
    expect(decideSnapshot(snap(), obs({ now: 1000 + SNAPSHOT_ARM_TIMEOUT_MS }))).toBe('release');
  });

  it('聞き込みフェーズを離れたら、ダイアログ表示中でも破棄', () => {
    expect(
      decideSnapshot(snap({ armed: true }), obs({ dialogOpen: true, phase: 'result' }))
    ).toBe('release');
  });

  it('案件が変わった／セッションが消えたら破棄', () => {
    expect(
      decideSnapshot(snap({ armed: true }), obs({ dialogOpen: true, liveScenarioId: 'case02' }))
    ).toBe('release');
    expect(decideSnapshot(snap(), obs({ dialogOpen: true, liveScenarioId: null }))).toBe(
      'release'
    );
  });
});

describe('decideSnapshot（仲間集め／決裁バトル）', () => {
  const meeting = (over: Partial<SnapshotObservation> = {}) =>
    obs({ expectedPhase: 'executive_boss', phase: 'executive_boss', maxHoldMs: 15000, ...over });

  it('expectedPhase のフェーズ中は維持し、別フェーズへ移ったら破棄', () => {
    expect(decideSnapshot(snap({ armed: true }), meeting({ dialogOpen: true }))).toBe('keep');
    expect(
      decideSnapshot(snap({ armed: true }), meeting({ dialogOpen: true, phase: 'executive_result' }))
    ).toBe('release');
  });

  it('演出が続いていても maxHoldMs を超えたら最新へ追従する', () => {
    expect(
      decideSnapshot(snap({ armed: true }), meeting({ dialogOpen: true, now: 1000 + 14999 }))
    ).toBe('keep');
    expect(
      decideSnapshot(snap({ armed: true }), meeting({ dialogOpen: true, now: 1000 + 15000 }))
    ).toBe('release');
  });

  it('場面の演出（busy・カットイン）が明けたら破棄', () => {
    expect(decideSnapshot(snap({ armed: true }), meeting({ dialogOpen: false }))).toBe('release');
  });
});

describe('resolveDisplayState / freezeSnapshot', () => {
  it('凍結中はスナップショット、それ以外は最新を描く', () => {
    expect(resolveDisplayState(2, null)).toBe(2);
    expect(resolveDisplayState(2, snap({ state: 1 }))).toBe(1);
  });

  it('連打で多重に凍結しても最初の操作前の状態を保つ', () => {
    const first = freezeSnapshot(null, 1, 'card', 'case01', 10);
    const second = freezeSnapshot(first, 2, 'card', 'case01', 20);
    expect(second).toBe(first);
    expect(second.state).toBe(1);
    expect(second.armed).toBe(false);
  });
});
