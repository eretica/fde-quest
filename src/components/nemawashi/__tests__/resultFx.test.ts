import { describe, expect, it } from 'vitest';
import {
  collectMissingPieces,
  decisionLadderIndex,
  pickDecisiveEvidence,
  resultFxFor,
  stepsToApproval,
} from '../resultFx';

describe('resultFxFor', () => {
  it('全面承認の S/A は祝福つきの triumph（横揺れ・二重リング・沈めない）', () => {
    for (const rank of ['S', 'A']) {
      const fx = resultFxFor({ decision: 'approved', rank, burned: false });
      expect(fx.tone).toBe('triumph');
      expect(fx.celebrate).toBe(true);
      expect(fx.ring).toBe('double');
      expect(fx.shakeAxis).toBe('x');
      expect(fx.sink).toBe(false);
      expect(fx.positive).toBe(true);
      expect(fx.showMissing).toBe(false);
    }
  });

  it('承認でも B/C は祝福なしの success', () => {
    const fx = resultFxFor({ decision: 'approved', rank: 'B', burned: false });
    expect(fx.tone).toBe('success');
    expect(fx.celebrate).toBe(false);
    expect(fx.stampSfx).toBe('approved');
  });

  it('限定検証は前進扱いだが、足りなかったピースも出す partial', () => {
    const fx = resultFxFor({ decision: 'limited_pilot', rank: 'B', burned: false });
    expect(fx.tone).toBe('partial');
    expect(fx.positive).toBe(true);
    expect(fx.showMissing).toBe(true);
    expect(fx.sink).toBe(false);
  });

  it('追加調査・保留は重いハンコ（縦揺れ・土ぼこり・画面を沈める・学びバッジ）', () => {
    for (const decision of ['investigation', 'hold'] as const) {
      const fx = resultFxFor({ decision, rank: 'C', burned: false });
      expect(fx.tone).toBe('setback');
      expect(fx.stampSfx).toBe('heavy');
      expect(fx.shakeAxis).toBe('y');
      expect(fx.ring).toBe('dust');
      expect(fx.sink).toBe(true);
      expect(fx.stampMotion).toBe('drop');
      expect(fx.showLesson).toBe(true);
      expect(fx.positive).toBe(false);
    }
    expect(resultFxFor({ decision: 'hold', rank: 'F', burned: false }).executiveExpression).toBe('angry');
    expect(resultFxFor({ decision: 'investigation', rank: 'F', burned: false }).executiveExpression).toBe('guarded');
  });

  it('炎上は決裁の種別より優先して burned', () => {
    const fx = resultFxFor({ decision: 'hold', rank: 'F', burned: true });
    expect(fx.tone).toBe('burned');
    expect(fx.stampSfx).toBe('burned');
    expect(fx.verdict).toContain('炎上');
  });

  it('prefers-reduced-motion では揺れ・リングを止め、余韻も短くする', () => {
    const fx = resultFxFor({ decision: 'approved', rank: 'S', burned: false }, { reducedMotion: true });
    expect(fx.shakePx).toBe(0);
    expect(fx.ring).toBe('none');
    expect(fx.holdMs).toBeLessThanOrEqual(600);
    // 音・色・文言での出し分けは残す
    expect(fx.tone).toBe('triumph');
    expect(fx.celebrate).toBe(true);
  });

  it('演出の余韻は 1.1 秒以内（全体 3〜4 秒に収める）', () => {
    const inputs = [
      { decision: 'approved', rank: 'S', burned: false },
      { decision: 'approved', rank: 'B', burned: false },
      { decision: 'limited_pilot', rank: 'B', burned: false },
      { decision: 'investigation', rank: 'C', burned: false },
      { decision: 'hold', rank: 'F', burned: false },
      { decision: 'hold', rank: 'F', burned: true },
    ] as const;
    for (const i of inputs) expect(resultFxFor(i).holdMs).toBeLessThanOrEqual(1100);
  });
});

describe('承認メーター', () => {
  it('保留→追加調査→限定検証→承認の段と、承認までの残り段数', () => {
    expect(decisionLadderIndex('hold')).toBe(0);
    expect(decisionLadderIndex('approved')).toBe(3);
    expect(stepsToApproval('investigation')).toBe(2);
    expect(stepsToApproval('approved')).toBe(0);
  });
});

describe('pickDecisiveEvidence', () => {
  const titles: Record<string, string> = { p1: '予算', p2: '期間', p3: '現場の声', e1: '情シスのお墨付き' };
  const titleOf = (id: string) => titles[id];

  it('評価の高い問いで使った根拠ほど上位、同点は初出順、最大2件', () => {
    const picks = pickDecisiveEvidence(
      [
        { grade: 'good', evidenceIds: ['p1', 'p2'] },
        { grade: 'perfect', evidenceIds: ['p3', 'p2'] },
        { grade: 'fail', evidenceIds: ['e1'] },
      ],
      titleOf
    );
    expect(picks.map((p) => p.id)).toEqual(['p2', 'p3']);
  });

  it('通った問いごとに最低1枚は残す（3問すべて通れば3件。統制の懸念で使った根拠が漏れない）', () => {
    const picks = pickDecisiveEvidence(
      [
        { grade: 'perfect', evidenceIds: ['p1', 'p2'] },
        { grade: 'perfect', evidenceIds: ['p2'] },
        { grade: 'good', evidenceIds: ['p3'] },
      ],
      titleOf
    );
    expect(picks.map((p) => p.id)).toEqual(['p2', 'p1', 'p3']);
  });

  it('不合格の問いの根拠や表示名の無いIDは選ばない', () => {
    const picks = pickDecisiveEvidence(
      [
        { grade: 'fail', evidenceIds: ['p1'] },
        { grade: 'conditional_pass', evidenceIds: ['unknown', 'e1'] },
      ],
      titleOf
    );
    expect(picks).toEqual([{ id: 'e1', title: '情シスのお墨付き' }]);
  });
});

describe('collectMissingPieces', () => {
  const lookup = {
    titleOf: (id: string) => ({ p1: '予算は月50万', p2: '期限は3月', p3: '現場は紙運用' })[id],
    fogTitleOf: (id: string) => ({ p1: 'お金の話', p2: 'いつまでに？', p3: '現場のやり方' })[id],
    fallbackPanelIds: ['p1', 'p2', 'p3'],
  };

  it('満点でなかった問いの不足パネル。未取得は霧の見出し、取得済みは「出し損ね」', () => {
    const pieces = collectMissingPieces(
      [
        { grade: 'perfect', missingPanelIds: ['p3'] },
        { grade: 'fail', missingPanelIds: ['p1', 'p2'] },
        { grade: 'conditional_pass', missingPanelIds: ['p2'] },
      ],
      { p1: 'hidden', p2: 'unlocked' },
      lookup
    );
    expect(pieces).toEqual([
      { id: 'p1', title: 'お金の話', kind: 'unheard' },
      { id: 'p2', title: '期限は3月', kind: 'unplayed' },
    ]);
  });

  it('不足の記録が無ければ未取得パネルで補う（取得済みは除く）', () => {
    const pieces = collectMissingPieces([{ grade: 'good', missingPanelIds: [] }], { p1: 'unlocked' }, lookup, 3);
    expect(pieces.map((p) => p.id)).toEqual(['p2', 'p3']);
    expect(pieces.every((p) => p.kind === 'unheard')).toBe(true);
  });
});
