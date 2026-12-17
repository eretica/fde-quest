import { describe, expect, it } from 'vitest';
import type { ExecutiveGrade, RiskRecheckChoiceId, RiskRecheckOutcome } from '../../../types/nemawashi';
import {
  bossVerdict,
  buildBossReview,
  joinLabels,
  splitTrailingParen,
  verdictBandLine,
  type ReviewContext,
  type VerdictSource,
} from '../bossVerdict';

const GRADES: ExecutiveGrade[] = ['perfect', 'good', 'conditional_pass', 'fail'];
const OUTCOMES: RiskRecheckOutcome[] = ['avoided', 'mitigated', 'burned'];
const CHOICES: RiskRecheckChoiceId[] = ['proceed', 'pause', 'conditions'];

const ctx = (over: Partial<ReviewContext> = {}): ReviewContext => ({
  evidenceLabels: [],
  missingLabels: [],
  heldLabels: [],
  safeguardMissingLabels: [],
  coaching: '',
  ...over,
});

/** 危険案の再確認の結果に対応する grade（エンジンと同じ対応） */
const RISK_GRADE: Record<RiskRecheckOutcome, ExecutiveGrade> = {
  avoided: 'conditional_pass',
  mitigated: 'conditional_pass',
  burned: 'fail',
};

function allSources(): VerdictSource[] {
  const out: VerdictSource[] = [];
  for (const grade of GRADES) {
    out.push({ grade, comboTriggered: grade === 'perfect', isDangerous: false });
  }
  for (const outcome of OUTCOMES) {
    for (const choiceId of CHOICES) {
      if (outcome !== 'burned' && choiceId === 'proceed') continue; // proceed は常に炎上
      if (outcome === 'avoided' && choiceId !== 'pause') continue;
      if (outcome === 'mitigated' && choiceId !== 'conditions') continue;
      out.push({ grade: RISK_GRADE[outcome], comboTriggered: false, isDangerous: true, riskRecheck: { choiceId, outcome } });
    }
  }
  return out;
}

const CONTEXTS: ReviewContext[] = [
  ctx(),
  ctx({ evidenceLabels: ['検索と原価確認に週8時間'], coaching: '根拠を先に出す。' }),
  ctx({
    evidenceLabels: ['A', 'B', 'C'],
    missingLabels: ['予算の上限'],
    heldLabels: ['現場の「勘所」'],
    safeguardMissingLabels: ['？？の事情'],
    assistName: '佐藤',
    coaching: '立ち止まったが気づけなかった。数ヶ月後の結末はリザルトで確かめよう。（範囲を絞って試す。）（まだ出せていない根拠: 予算の上限）',
  }),
];

describe('bossVerdict', () => {
  it('grade ごとに人の言葉の手応えを返す', () => {
    expect(bossVerdict({ grade: 'perfect', comboTriggered: true, isDangerous: false }).word).toBe('高感触');
    expect(bossVerdict({ grade: 'good', comboTriggered: false, isDangerous: false }).word).toBe('好感触');
    expect(bossVerdict({ grade: 'conditional_pass', comboTriggered: false, isDangerous: false }).word).toBe('まずまず');
    expect(bossVerdict({ grade: 'fail', comboTriggered: false, isDangerous: false }).word).toBe('いまいち');
  });

  it('危険案は念押しの結末に合わせる（grade ではなく outcome を見る）', () => {
    const v = (outcome: RiskRecheckOutcome) =>
      bossVerdict({ grade: RISK_GRADE[outcome], comboTriggered: false, isDangerous: true, riskRecheck: { choiceId: 'pause', outcome } });
    expect(v('avoided').tone).toBe('fair');
    expect(v('mitigated').tone).toBe('risky');
    expect(v('burned').tone).toBe('bad');
    // 炎上・軽減は数ヶ月後の結末をリザルトに委ねる（ここで結末を語らない）
    expect(v('burned').headline).toContain('リザルト');
    expect(v('mitigated').headline).toContain('リザルト');
    expect(v('avoided').headline).not.toContain('リザルト');
  });

  it('念押し前の危険案を決着扱いにするなら、押し通したのと同じ読み', () => {
    expect(bossVerdict({ grade: 'fail', comboTriggered: false, isDangerous: true }).tone).toBe('bad');
  });

  it('進行帯の1行目は手応え語を含む1行', () => {
    expect(verdictBandLine({ grade: 'good', comboTriggered: false, isDangerous: false }, '投資の懸念')).toBe(
      '🟢 投資の懸念は「好感触」で決着'
    );
  });
});

describe('buildBossReview', () => {
  it('全 grade / 危険案の結末 × 根拠の有無で、空文・重複・矛盾が出ない', () => {
    for (const src of allSources()) {
      for (const c of CONTEXTS) {
        const { verdict, lines } = buildBossReview(src, c);
        expect(verdict.headline.trim()).not.toBe('');
        expect(lines.length).toBeGreaterThanOrEqual(2);
        expect(lines.length).toBeLessThanOrEqual(3);
        for (const l of lines) {
          expect(l.text.trim()).not.toBe('');
          expect(l.text).not.toMatch(/「」|『』|undefined|null/);
        }
        const texts = lines.map((l) => l.text);
        expect(new Set(texts).size).toBe(texts.length);
        // 最後は必ず「次に活かす」
        expect(lines[lines.length - 1]!.kind).toBe('next');
        // 良い手応えに「ダメだった点」、悪い手応えに「なし。理想」は出さない
        if (verdict.tone === 'great' || verdict.tone === 'good') {
          expect(lines.some((l) => l.label === 'ダメだった点')).toBe(false);
        }
        if (verdict.tone === 'bad') {
          expect(lines.some((l) => l.label === 'ダメだった点')).toBe(true);
          expect(texts.join('')).not.toContain('理想');
        }
      }
    }
  });

  it('良かった点に出した根拠と助け舟を挙げる', () => {
    const r = buildBossReview(
      { grade: 'perfect', comboTriggered: true, isDangerous: false },
      ctx({ evidenceLabels: ['週8時間'], assistName: '佐藤' })
    );
    expect(r.lines[0]).toMatchObject({ kind: 'good' });
    expect(r.lines[0]!.text).toContain('佐藤');
    expect(r.lines[0]!.text).toContain('「週8時間」');
  });

  it('足りなかった根拠は惜しかった点に出し、次に活かすのコーチングからは重ねない', () => {
    const r = buildBossReview(
      { grade: 'conditional_pass', comboTriggered: false, isDangerous: false },
      ctx({ missingLabels: ['予算の上限'], coaching: '投資対効果を数字で示す。（まだ出せていない根拠: 予算の上限）' })
    );
    const regret = r.lines.find((l) => l.kind === 'bad')!;
    expect(regret.label).toBe('惜しかった点');
    expect(regret.text).toContain('「予算の上限」');
    const next = r.lines.find((l) => l.kind === 'next')!;
    expect(next.text).toBe('投資対効果を数字で示す。');
  });

  it('fail は「ダメだった点」で、何がダメだったかを言う', () => {
    const r = buildBossReview(
      { grade: 'fail', comboTriggered: false, isDangerous: false },
      ctx({ missingLabels: ['？？の数字'] })
    );
    expect(r.lines.find((l) => l.kind === 'bad')).toMatchObject({ label: 'ダメだった点' });
    expect(r.lines.find((l) => l.kind === 'bad')!.text).toContain('「？？の数字」');
  });

  it('危険案の次に活かすは、方針そのものの教訓（末尾の括弧）だけを再利用する', () => {
    const r = buildBossReview(
      { grade: 'fail', comboTriggered: false, isDangerous: true, riskRecheck: { choiceId: 'pause', outcome: 'burned' } },
      ctx({
        safeguardMissingLabels: ['？？の事情'],
        coaching: '立ち止まったが、事実（「？？の事情」）を掘り下げられていなかった。数ヶ月後の結末はリザルトで確かめよう。（全面展開の前に現場の事情を確かめる。）',
      })
    );
    expect(r.lines.find((l) => l.kind === 'next')!.text).toBe('全面展開の前に現場の事情を確かめる。');
    expect(r.lines.find((l) => l.kind === 'bad')!.text).toContain('「？？の事情」');
  });

  it('押し通した炎上で、聞けていた根拠があれば照らし合わせなかったことを言う', () => {
    const r = buildBossReview(
      { grade: 'fail', comboTriggered: false, isDangerous: true, riskRecheck: { choiceId: 'proceed', outcome: 'burned' } },
      ctx({ heldLabels: ['夜間バッチの制約'] })
    );
    expect(r.lines.find((l) => l.kind === 'bad')!.text).toContain('照らし合わせず');
  });

  it('コーチングが空なら grade の既定文で埋める', () => {
    for (const grade of GRADES) {
      const r = buildBossReview({ grade, comboTriggered: grade === 'perfect', isDangerous: false }, ctx());
      expect(r.lines.find((l) => l.kind === 'next')!.text.length).toBeGreaterThan(5);
    }
  });
});

describe('会話に出済みの文の重複', () => {
  it('横槍などで既に会話に出たコーチングの文は「次に活かす」から落とす', () => {
    const r = buildBossReview(
      { grade: 'conditional_pass', comboTriggered: false, isDangerous: false },
      ctx({
        coaching: '調査合意が前進になる。 現場が反対のままだと横槍が入る。協力を取り付けておけば止まる。',
        shownTexts: ['現場が反対のままだと横槍が入る。協力を取り付けておけば止まる。'],
      })
    );
    expect(r.lines.find((l) => l.kind === 'next')!.text).toBe('調査合意が前進になる。');
  });
  it('全文が出済みなら既定文で埋める（空にしない）', () => {
    const r = buildBossReview(
      { grade: 'good', comboTriggered: false, isDangerous: false },
      ctx({ coaching: '根拠を出す。', shownTexts: ['根拠を出す。'] })
    );
    expect(r.lines.find((l) => l.kind === 'next')!.text.length).toBeGreaterThan(5);
  });
});

describe('helpers', () => {
  it('joinLabels は2件まで、それ以上は「ほか」、「」入りは二重カギ', () => {
    expect(joinLabels([])).toBe('');
    expect(joinLabels(['A', 'A', ' '])).toBe('「A」');
    expect(joinLabels(['A', 'B', 'C'])).toBe('「A」と「B」ほか');
    expect(joinLabels(['現場の「勘所」'])).toBe('『現場の「勘所」』');
  });

  it('splitTrailingParen は入れ子を考慮して末尾の括弧を切り出す', () => {
    expect(splitTrailingParen('本文（「X」）です。（教訓）')).toEqual({ body: '本文（「X」）です。', inner: '教訓' });
    expect(splitTrailingParen('外（中（入れ子）中）')).toEqual({ body: '外', inner: '中（入れ子）中' });
    expect(splitTrailingParen('括弧なし')).toBeNull();
    expect(splitTrailingParen('（全体が括弧）')).toBeNull();
  });
});
