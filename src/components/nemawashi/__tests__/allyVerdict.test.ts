import { describe, expect, it } from 'vitest';
import { TENSION_CLOSED_COACHING } from '../../../engine/meetingFeedback';
import type { StakeholderStatus } from '../../../types/nemawashi';
import {
  ALLY_CLOSED_SENTENCE,
  allyVerdict,
  buildAllyReview,
  type AllyChoiceQuality,
  type AllyVerdictSource,
} from '../allyVerdict';

const QUALITIES: AllyChoiceQuality[] = ['best', 'ok', 'bad'];
const STATUSES: StakeholderStatus[] = ['allied', 'conditional', 'hold'];

/** エンジンの規則で起こりうる組み合わせ（bad は保留、ただし既存の条件付き合意は維持されうる） */
function allSources(): AllyVerdictSource[] {
  const out: AllyVerdictSource[] = [];
  for (const quality of QUALITIES) {
    for (const status of STATUSES) {
      if (quality === 'bad' && status === 'allied') continue;
      if (quality !== 'bad' && status === 'hold') continue;
      if (quality === 'ok' && status === 'allied') continue;
      out.push({ quality, status, closed: false });
      if (quality === 'bad') out.push({ quality, status, closed: true });
    }
  }
  return out;
}

describe('allyVerdict', () => {
  it('打ち切りの定型文はエンジンと同じ', () => {
    expect(ALLY_CLOSED_SENTENCE).toBe(TENSION_CLOSED_COACHING);
  });

  it('態度だけで手応えが決まる（協力=好感触／条件付き=まずまず／保留=いまいち／打ち切り=🛑）', () => {
    expect(allyVerdict({ quality: 'best', status: 'allied', closed: false }).word).toBe('好感触');
    expect(allyVerdict({ quality: 'best', status: 'conditional', closed: false }).word).toBe('まずまず');
    expect(allyVerdict({ quality: 'bad', status: 'hold', closed: false }).headline).toContain('今日は前に進まなかった');
    const closed = allyVerdict({ quality: 'bad', status: 'hold', closed: true });
    expect(closed.mark).toBe('🛑');
    expect(closed.word).toBe('打ち切り');
  });

  it('条件付きは、選んだ案の質で手応えを変えない（どれが正解かをバラさない）', () => {
    const best = allyVerdict({ quality: 'best', status: 'conditional', closed: false });
    const ok = allyVerdict({ quality: 'ok', status: 'conditional', closed: false });
    expect(best).toEqual(ok);
  });

  it('既存の条件付き合意が残る保留・打ち切りは、そのことを添える', () => {
    expect(allyVerdict({ quality: 'bad', status: 'conditional', closed: false }).headline).toContain('条件付きの合意はそのまま');
    expect(allyVerdict({ quality: 'bad', status: 'conditional', closed: true }).headline).toContain('条件付きの合意はそのまま');
  });
});

describe('buildAllyReview', () => {
  it('どの組み合わせでも見出しと「次に活かす」を持ち、正解・最善といった語を使わない', () => {
    for (const src of allSources()) {
      const review = buildAllyReview(src, { coaching: '', missingLabels: ['予算の上限'] });
      expect(review.verdict.headline.length).toBeGreaterThan(0);
      expect(review.lines.some((l) => l.kind === 'next')).toBe(true);
      const all = [review.verdict.headline, ...review.lines.map((l) => l.text)].join('\n');
      expect(all).not.toMatch(/正解|最善|ベスト|不正解/);
    }
  });

  it('コーチングは「次に活かす」に入り、打ち切りの定型文は重ねない', () => {
    const review = buildAllyReview(
      { quality: 'bad', status: 'hold', closed: true },
      { coaching: `相手は現場の負担を気にしていた。 ${TENSION_CLOSED_COACHING}`, missingLabels: [] }
    );
    const next = review.lines.find((l) => l.kind === 'next');
    expect(next?.text).toBe('相手は現場の負担を気にしていた。');
    const all = review.lines.map((l) => l.text).join('\n');
    expect(all).not.toContain(TENSION_CLOSED_COACHING);
    // 打ち切りは見出しで一度だけ
    expect(review.verdict.headline).toContain('打ち切り');
  });

  it('最善の進め方で根拠が欠けたときだけ、足りなかった根拠を「惜しかった点」に出し、次に活かすから落とす', () => {
    const coaching = '根拠をそろえてから決め手を出そう。（足りなかった根拠: 予算の上限 / 現場の工数）';
    const best = buildAllyReview(
      { quality: 'best', status: 'conditional', closed: false },
      { coaching, missingLabels: ['予算の上限', '現場の工数'] }
    );
    expect(best.lines.find((l) => l.label === '惜しかった点')?.text).toContain('「予算の上限」と「現場の工数」');
    expect(best.lines.find((l) => l.kind === 'next')?.text).toBe('根拠をそろえてから決め手を出そう。');

    const ok = buildAllyReview(
      { quality: 'ok', status: 'conditional', closed: false },
      { coaching: '相手の関心は別のところにあった。', missingLabels: ['予算の上限'] }
    );
    expect(ok.lines.map((l) => l.text).join('\n')).not.toContain('予算の上限');
  });

  it('すでに会話に出た文は繰り返さず、空になったら既定文で補う', () => {
    const review = buildAllyReview(
      { quality: 'best', status: 'allied', closed: false },
      { coaching: '協力を取り付けた。', missingLabels: [], shownTexts: ['協力を取り付けた。'] }
    );
    const next = review.lines.find((l) => l.kind === 'next');
    expect(next?.text.length).toBeGreaterThan(0);
    expect(next?.text).not.toBe('協力を取り付けた。');
  });
});
