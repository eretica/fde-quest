import { describe, expect, it } from 'vitest';
import { SCENARIOS } from '@/data';
import { splitCoachingFeedback, splitJapaneseSentences } from '@/engine/coachingFeedbackSplit';

describe('splitCoachingFeedback', () => {
  it('今の一手の評価（FDEポイント）と次の一手ヒントを分離する', () => {
    const sample =
      '良い一手！本部長は現場の手順に詰まり、実務を知る宮田課長の追加証言④が出現しました。次は追加証言に「遅延発生時の作業の流れ確認」か「数字・頻度を聞く」を当てて真因を確定しよう！';
    const res = splitCoachingFeedback(sample);
    expect(res.point).toBe(
      '良い一手！本部長は現場の手順に詰まり、実務を知る宮田課長の追加証言④が出現しました。'
    );
    expect(res.nextHint).toBe(
      '次は追加証言に「遅延発生時の作業の流れ確認」か「数字・頻度を聞く」を当てて真因を確定しよう！'
    );
  });

  it('ミス時の「ズレた原因」を残し、「代わりに〜」以降を次の一手ヒントへ分離する', () => {
    const sample =
      'ズレた原因：相手が課題を語り始めた直後に予算を切り出し、話を聞く前から値踏みする印象を与えました。まず「遅延発生時の作業の流れ確認」で実態を聞き、課題が見えてから予算と期限を確認しよう。';
    const res = splitCoachingFeedback(sample);
    expect(res.point).toBe(
      'ズレた原因：相手が課題を語り始めた直後に予算を切り出し、話を聞く前から値踏みする印象を与えました。'
    );
    expect(res.nextHint).toBe(
      'まず「遅延発生時の作業の流れ確認」で実態を聞き、課題が見えてから予算と期限を確認しよう。'
    );
  });

  it('褒め・振り返りのみの文は nextHint を null にする', () => {
    const sample =
      '完璧な2段階深掘りチェイン！定量（週8時間）→業務フロー分解の流れで真因を完全に言語化できました。AP返却ボーナスも獲得！';
    const res = splitCoachingFeedback(sample);
    expect(res.point).toBe(sample);
    expect(res.nextHint).toBeNull();
  });

  it('鉤括弧内の句点・感嘆符では文を分割しない', () => {
    const sentences = splitJapaneseSentences(
      '「それ、本当にAI要ります？」を当てて整理しました。次は別の観点を確認しよう！'
    );
    expect(sentences).toHaveLength(2);
    expect(sentences[0]).toBe('「それ、本当にAI要ります？」を当てて整理しました。');
    expect(sentences[1]).toBe('次は別の観点を確認しよう！');
  });

  it('全11案件の全 coachingFeedback で point が空にならず、結合すると原文と一致する', () => {
    let total = 0;
    let withHint = 0;

    for (const sc of SCENARIOS) {
      for (const stmt of sc.statements) {
        for (const tgt of stmt.targets) {
          const allReactions = [
            ...Object.values(tgt.reactions ?? {}),
            ...Object.values(tgt.chainReactions ?? {}),
            ...Object.values(tgt.unsafeReactions ?? {}),
          ];
          for (const r of allReactions) {
            if (!r?.coachingFeedback) continue;
            total += 1;
            const { point, nextHint } = splitCoachingFeedback(r.coachingFeedback);
            expect(point.length).toBeGreaterThan(0);
            if (nextHint) {
              withHint += 1;
              expect(nextHint.length).toBeGreaterThan(0);
              expect(point + nextHint).toBe(r.coachingFeedback.trim().replace(/\s+/g, (m) => m));
            }
          }
        }
      }
    }

    expect(total).toBeGreaterThan(100);
    expect(withHint).toBeGreaterThan(50);
  });
});
