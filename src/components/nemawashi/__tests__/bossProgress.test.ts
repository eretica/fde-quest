import { describe, expect, it } from 'vitest';
import { bossPreviewLine, computeBossProgress } from '../bossProgress';

const ids = ['q1', 'q2', 'q3'];
const label = (k: string) => `${k}の件`;

describe('computeBossProgress', () => {
  it('現在の次から未回答を順に並べる', () => {
    expect(computeBossProgress(ids, ['q1'], null, 'q1')).toEqual({ kind: 'next', primaryKey: 'q2', others: ['q3'] });
    expect(computeBossProgress(ids, ['q2'], null, 'q2')).toEqual({ kind: 'next', primaryKey: 'q3', others: ['q1'] });
  });

  it('候補が1つなら others は空', () => {
    expect(computeBossProgress(ids, ['q1', 'q3'], null, 'q3')).toEqual({ kind: 'next', primaryKey: 'q2', others: [] });
  });

  it('全件決着なら final', () => {
    expect(computeBossProgress(ids, ['q1', 'q2', 'q3'], null, 'q3').kind).toBe('final');
  });

  it('念押し待ちは結果配列にあっても未決着として復帰を優先する（候補ゼロでも final にしない）', () => {
    const p = computeBossProgress(ids, ['q1', 'q2', 'q3'], 'q2', 'q3');
    expect(p).toEqual({ kind: 'risk', primaryKey: 'q2', others: [] });
  });

  it('予告の台詞は決着の良し悪しに触れない', () => {
    expect(bossPreviewLine({ kind: 'next', primaryKey: 'q2', others: [] }, label)).toBe('では次に、q2の件を確認したい。');
    expect(bossPreviewLine({ kind: 'final', others: [] }, label)).not.toMatch(/納得/);
  });
});
