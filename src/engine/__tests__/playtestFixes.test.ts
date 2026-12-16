import { describe, expect, it } from 'vitest';
import { SCENARIOS_BY_ID } from '@/data';
import { getScenarioCardsById } from '@/data';
import {
  buildDebriefReport,
  createInitialNemawashiState,
  playMeetingCardAuto,
} from '@/engine';
import { dropResolvedAdvice } from '@/engine/coachingHand';
import { interjectionCoachingFor, secondStrikeLine } from '@/engine/nemawashiEngine';
import type {
  EvaluationResult,
  HearingSessionState,
  MeetingTarget,
  NemawashiSessionState,
  PanelRevealState,
} from '@/types';

/** 公開前プレイテストで見つかった不整合の回帰テスト */

function allUnlocked(id: string): Record<string, PanelRevealState> {
  return Object.fromEntries(SCENARIOS_BY_ID[id]!.panels.map((p) => [p.id, 'unlocked']));
}

describe('決裁者の追及は、直前の返答と矛盾しない', () => {
  it('まだ答えていない論点が残るとき「〜は分かった」と言わない', () => {
    const c = '村瀬専務「絞る理由は分かった。だが、経営会議には3割減と言ってある。」';
    expect(secondStrikeLine(c, true)).toBe(c);
    expect(secondStrikeLine(c, false)).toBe('村瀬専務「それに、経営会議には3割減と言ってある。」');
    expect(secondStrikeLine('青山本部長「待て。数字は分かった。だが、現場は回るのか？」', false)).toBe(
      '青山本部長「待て。現場は回るのか？」'
    );
  });

  it('CASE-04: 投資の額だけ答えた直後の追及は「絞る理由は分かった」で始まらない', () => {
    const sc = SCENARIOS_BY_ID.case03_retail_forecast!;
    const state = createInitialNemawashiState(sc, allUnlocked(sc.id));
    const target: MeetingTarget = { kind: 'executive', id: 'c3_eq1' };
    const play = playMeetingCardAuto(state, target, 'c3_p_budget', sc);
    expect(play.outcome).toBe('hit');
    expect(play.reaction).toContain('絞り込みの理由のほうは、まだ聞いていない');
    expect(play.secondStrike).not.toContain('分かった');
  });

  it('CASE-02: 「自動にならない理由」に、10年分が手書きPDFという事実（LM-01）は答えになる', () => {
    const sc = SCENARIOS_BY_ID.case01!;
    const state = createInitialNemawashiState(sc, allUnlocked(sc.id));
    const play = playMeetingCardAuto(state, { kind: 'executive', id: 'c1_eq1' }, 'c1_p_data_mine', sc);
    expect(play.outcome).toBe('hit');
    expect(play.reaction).not.toContain('違う');
  });
});

describe('相手はFDEの発言を「〜ということか」と復唱しない', () => {
  it('全案件の決裁・仲間集めで、1枚目の返答がカードの gist をそのまま含まない', () => {
    for (const sc of Object.values(SCENARIOS_BY_ID)) {
      const cfg = sc.nemawashi;
      if (!cfg) continue;
      const state = createInitialNemawashiState(sc, allUnlocked(sc.id));
      for (const q of cfg.executiveQuestions) {
        for (const hook of q.meeting.hooks) {
          for (const cardId of hook.fitCardIds) {
            const gist = cfg.cardFaces[cardId]?.gist;
            if (!gist) continue;
            const play = playMeetingCardAuto(state, { kind: 'executive', id: q.id }, cardId, sc);
            expect(play.reaction, `${sc.id}/${q.id}/${cardId}`).not.toContain(gist);
            expect(play.reaction, `${sc.id}/${q.id}/${cardId}`).not.toMatch(/、ということか。/);
          }
        }
      }
    }
  });
});

describe('横槍のコーチングは画面の態度表示と食い違わない', () => {
  it('まだ話していない「未判断」の相手を「反対のまま」と言わない', () => {
    const base = { stakeholderStates: {}, stakeholderEntries: { x: { initialAttitude: 'undecided' } } };
    const text = '依頼主の佐伯さんが反対のままだと、全面承認になりにくい。';
    const out = interjectionCoachingFor(base as unknown as NemawashiSessionState, 'x', text);
    expect(out).not.toContain('反対のまま');
    expect(out).toContain('佐伯さんの協力を取り付けないままだと');
    const opposed = { stakeholderStates: { x: 'hold' }, stakeholderEntries: {} };
    expect(interjectionCoachingFor(opposed as unknown as NemawashiSessionState, 'x', text)).toBe(text);
  });
});

describe('聞き込みのコーチングは、確定済みの論点の確認を勧めない', () => {
  it('CASE-04: LM-01（欠品記録なし）確定後は「POS項目確認で確定」を外す', () => {
    const sc = SCENARIOS_BY_ID.case03_retail_forecast!;
    const cards = Object.values(getScenarioCardsById(sc));
    const text = '売り切れの頻度が見えました。「POS項目確認」で記録の有無を確定させましょう。';
    expect(dropResolvedAdvice(text, sc, {}, cards)).toBe(text);
    expect(dropResolvedAdvice(text, sc, { c3_p_data_mine: 'unlocked' }, cards)).toBe('売り切れの頻度が見えました。');
  });
});

describe('結果画面の「次の一手」', () => {
  const sc = SCENARIOS_BY_ID.case01!;
  const cardsById = getScenarioCardsById(sc);
  const fake = { unlockedPanelIds: [], rank: 'F' } as unknown as EvaluationResult;
  const hearingWith = (logs: unknown[]) =>
    ({ panelStates: {}, logs } as unknown as HearingSessionState);

  it('早すぎた切り札を、同じカードでそのまま勧めず、順序（先に掘る言葉）を指摘する', () => {
    const card = cardsById.c01_ai_necessity!;
    const report = buildDebriefReport(
      sc,
      hearingWith([
        {
          turn: 1,
          actionLabel: card.name,
          targetPhrase: 'パッと自動生成',
          trustDelta: -20,
          feedbackTag: 'miss',
          revealedPanelIds: [],
          coachingFeedback: 'ハイリスク失敗の原因：業務の実態を確認する前にぶつけた。',
        },
      ]),
      fake,
      cardsById
    );
    const pt = report.stumblePoints[0]!;
    expect(pt.betterMove).not.toMatch(/で切り込むと確かな手がかり/);
    expect(pt.betterMove).toContain('順番');
    expect(pt.betterMove).toContain('『すごく時間');
  });

  it('次の一手が直前の説明と同じ文にならない', () => {
    const report = buildDebriefReport(
      sc,
      hearingWith([
        {
          turn: 3,
          actionLabel: '予算と期限は？',
          trustDelta: -6,
          feedbackTag: 'miss',
          revealedPanelIds: [],
          coachingFeedback: 'ズレた原因：切り口が噛み合わなかった。',
        },
      ]),
      fake,
      cardsById
    );
    const pt = report.stumblePoints[0]!;
    expect(pt.betterMove).not.toBe(pt.whatHappened);
  });
});
