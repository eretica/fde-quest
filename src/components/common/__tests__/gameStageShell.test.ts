import { describe, expect, it } from 'vitest';
import {
  MAX_MOBILE_SHEETS,
  detectPulses,
  limitSheets,
  pulseLabel,
  resolveOpenSheet,
  shouldPulse,
  toggleSheet,
} from '../gameStageShellLogic';

describe('toggleSheet', () => {
  it('閉じている状態でタップすると開く', () => {
    expect(toggleSheet(null, 'board')).toBe('board');
  });
  it('同じタブを再タップすると閉じる', () => {
    expect(toggleSheet('board', 'board')).toBeNull();
  });
  it('別タブをタップすると切り替わる', () => {
    expect(toggleSheet('board', 'docs')).toBe('docs');
  });
});

describe('resolveOpenSheet', () => {
  const sheets = [{ id: 'a' }, { id: 'b' }];
  it('存在するIDは維持', () => expect(resolveOpenSheet('a', sheets)).toBe('a'));
  it('消えたIDは閉じる', () => expect(resolveOpenSheet('z', sheets)).toBeNull());
  it('null は null', () => expect(resolveOpenSheet(null, sheets)).toBeNull());
});

describe('limitSheets', () => {
  it('5つ以上は4つに切り詰める', () => {
    expect(limitSheets([1, 2, 3, 4, 5, 6])).toEqual([1, 2, 3, 4]);
    expect(MAX_MOBILE_SHEETS).toBe(4);
  });
});

describe('shouldPulse / pulseLabel', () => {
  it('増えたときだけパルスする', () => {
    expect(shouldPulse(1, 2)).toBe(true);
    expect(shouldPulse(2, 2)).toBe(false);
    expect(shouldPulse(3, 2)).toBe(false);
  });
  it('初回・未指定では鳴らさない', () => {
    expect(shouldPulse(undefined, 1)).toBe(false);
    expect(shouldPulse(1, undefined)).toBe(false);
  });
  it('増分1は NEW、2以上は +N', () => {
    expect(pulseLabel(0, 1)).toBe('✨ NEW');
    expect(pulseLabel(1, 4)).toBe('+3');
    expect(pulseLabel(2, 2)).toBe('');
  });
});

describe('detectPulses', () => {
  it('初回は記録のみでパルスなし、次回の増加で該当タブだけ返す', () => {
    const first = detectPulses(new Map(), [
      { id: 'board', pulseKey: 0 },
      { id: 'docs', pulseKey: 0 },
    ]);
    expect(first.pulses).toEqual([]);
    const second = detectPulses(first.nextKeys, [
      { id: 'board', pulseKey: 1 },
      { id: 'docs', pulseKey: 0 },
    ]);
    expect(second.pulses).toEqual([{ id: 'board', label: '✨ NEW' }]);
  });
});
