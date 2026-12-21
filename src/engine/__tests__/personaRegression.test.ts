/**
 * ペルソナ挙動・学習支援のリファクタ前回帰固定（ADR-0021）。
 * ステージ1（チュートリアル）／ステージ2（本番）の現行挙動をそのまま固定する。
 * リファクタ後は「API名の更新」以外でこのテストの期待値を変えないこと。
 */
import { describe, expect, it } from 'vitest';
import {
  MEETING_00_HR_ONBOARDING as S1,
  MEETING_01_UNIV_GRANT_CHECK as S2,
  MEETING_02_EXEC_BUDGET_APPROVAL as S3,
} from '@/data/liveMeetings';
import type { LiveMeetingScenario, LiveMeetingState } from '@/types';
import {
  advanceMeetingTurn,
  buildLeadWhenLost,
  buildNavigationReply,
  buildTopicHook,
  classifyUtteranceOffline,
  createInitialLiveMeetingState,
  getTopicGuide,
  isConfusedUtterance,
  relaxClassificationForLearning,
} from '../liveMeetingDirector';
import { runLiveMeetingTurn } from '../liveMeetingClient';

// --- API アダプタ（リファクタ時はここだけ差し替える。ADR-0021 でデータ駆動 API へ更新済み） ---
const relax = relaxClassificationForLearning;
const hookOf = (st: LiveMeetingState, sc: LiveMeetingScenario) => buildTopicHook(st, sc);
const leadOf = (st: LiveMeetingState, sc: LiveMeetingScenario, u: string) => buildLeadWhenLost(st, sc, u);
const isConfused = isConfusedUtterance;
const navigationOf = (sc: LiveMeetingScenario) => buildNavigationReply(sc);
const topicGuideOf = (sc: LiveMeetingScenario) => getTopicGuide(sc);
/** 画面（デモ応答）で最終的に表示される台詞（誘導は liveMeetingClient 側で反映済み） */
async function demoDialogue(sc: LiveMeetingScenario, st: LiveMeetingState, text: string) {
  const out = await runLiveMeetingTurn({
    scenario: sc,
    state: st,
    utterance: text,
    inputMode: 'free_text',
    connectionMode: 'demo',
  });
  return { clientText: out.clientDialogue, expression: out.expression, state: out.state };
}
// ---

const UTTERANCES = [
  '本業で困っていることは何ですか？',
  'どんな問い合わせが多いですか？',
  'フォルダの中身はどうなってますか？',
  '予算や期限はどう考えていますか？',
  'この案件の要件を全部まとめて教えてください',
  'RAGとAPIで問い合わせの困りごとを自動化しましょう',
  'こんにちは',
  '差し戻しはどのくらいありますか？',
];

function relaxTable(sc: LiveMeetingScenario, st: LiveMeetingState) {
  return UTTERANCES.map((u) => {
    const raw = classifyUtteranceOffline(u, st, sc);
    const r = relax(raw, st, sc);
    return { u, same: r === raw, intents: r.intents, matched: r.matchedFactIds };
  });
}

function trustOf(sc: LiveMeetingScenario, st: LiveMeetingState, u: string) {
  const r = advanceMeetingTurn(st, classifyUtteranceOffline(u, st, sc), sc);
  return { delta: r.event.trustDelta, intents: r.event.intents, revealed: r.event.revealedFactIds, state: r.state };
}

describe('回帰固定: opening', () => {
  it('ステージ1/2 の openingStatement と初期状態', () => {
    expect(S1.openingStatement).toMatchInlineSnapshot(`"お時間ありがとうございます。総務人事の佐藤です。ITは正直あまり詳しくないんですけど、新入社員さんからの同じ質問に毎月追われていて……何とかならないかなと思って、お声がけしました。"`);
    expect(S2.openingStatement).toMatchInlineSnapshot(`"森本です、今日もよろしくお願いします！ 前回のお話を課内でしたら、ぜひやろうという雰囲気で。差し戻しがだいたい3割くらいあるので、AIで精度95%くらい出せれば、かなり楽になると思うんですよね。"`);
    expect(createInitialLiveMeetingState(S1)).toMatchInlineSnapshot(`
      {
        "agreement": null,
        "citedLineIds": [],
        "events": [],
        "hadRecapObjection": false,
        "landmineHits": [],
        "recapAttempts": 0,
        "revealedFactIds": [],
        "scenarioId": "meeting00_hr_onboarding",
        "silenceCount": 0,
        "slips": [],
        "status": "active",
        "trust": 50,
        "turn": 0,
      }
    `);
    expect(createInitialLiveMeetingState(S2).trust).toMatchInlineSnapshot(`50`);
  });
});

describe('回帰固定: 分類の緩和', () => {
  it('ステージ1 初期状態', () => {
    expect(relaxTable(S1, createInitialLiveMeetingState(S1))).toMatchInlineSnapshot(`
      [
        {
          "intents": [
            "ask_workflow",
          ],
          "matched": [
            "LN-01",
            "F-01",
          ],
          "same": false,
          "u": "本業で困っていることは何ですか？",
        },
        {
          "intents": [
            "ask_workflow",
          ],
          "matched": [
            "F-01",
          ],
          "same": false,
          "u": "どんな問い合わせが多いですか？",
        },
        {
          "intents": [
            "check_constraint",
          ],
          "matched": [
            "C-01",
          ],
          "same": false,
          "u": "フォルダの中身はどうなってますか？",
        },
        {
          "intents": [
            "check_constraint",
            "ask_stakeholder",
          ],
          "matched": [
            "C-02",
          ],
          "same": false,
          "u": "予算や期限はどう考えていますか？",
        },
        {
          "intents": [
            "vague_open",
          ],
          "matched": [],
          "same": false,
          "u": "この案件の要件を全部まとめて教えてください",
        },
        {
          "intents": [
            "use_heavy_jargon",
          ],
          "matched": [
            "F-01",
          ],
          "same": true,
          "u": "RAGとAPIで問い合わせの困りごとを自動化しましょう",
        },
        {
          "intents": [
            "vague_open",
          ],
          "matched": [],
          "same": true,
          "u": "こんにちは",
        },
        {
          "intents": [
            "quantify",
          ],
          "matched": [],
          "same": false,
          "u": "差し戻しはどのくらいありますか？",
        },
      ]
    `);
  });
  it('ステージ1 F-01開示後', () => {
    const st = trustOf(S1, createInitialLiveMeetingState(S1), 'どんな問い合わせが多いですか？').state;
    expect(relaxTable(S1, st)).toMatchInlineSnapshot(`
      [
        {
          "intents": [
            "ask_workflow",
          ],
          "matched": [
            "LN-01",
            "C-01",
          ],
          "same": false,
          "u": "本業で困っていることは何ですか？",
        },
        {
          "intents": [
            "ask_workflow",
          ],
          "matched": [
            "F-01",
            "C-01",
          ],
          "same": false,
          "u": "どんな問い合わせが多いですか？",
        },
        {
          "intents": [
            "check_constraint",
          ],
          "matched": [
            "C-01",
          ],
          "same": false,
          "u": "フォルダの中身はどうなってますか？",
        },
        {
          "intents": [
            "check_constraint",
            "ask_stakeholder",
          ],
          "matched": [
            "C-02",
          ],
          "same": false,
          "u": "予算や期限はどう考えていますか？",
        },
        {
          "intents": [
            "vague_open",
          ],
          "matched": [],
          "same": false,
          "u": "この案件の要件を全部まとめて教えてください",
        },
        {
          "intents": [
            "use_heavy_jargon",
          ],
          "matched": [
            "F-01",
          ],
          "same": true,
          "u": "RAGとAPIで問い合わせの困りごとを自動化しましょう",
        },
        {
          "intents": [
            "vague_open",
          ],
          "matched": [],
          "same": true,
          "u": "こんにちは",
        },
        {
          "intents": [
            "quantify",
          ],
          "matched": [],
          "same": false,
          "u": "差し戻しはどのくらいありますか？",
        },
      ]
    `);
  });
  it('ステージ2 は緩和しない（同一オブジェクト）', () => {
    const rows = relaxTable(S2, createInitialLiveMeetingState(S2));
    expect(rows.every((r) => r.same)).toBe(true);
  });
});

describe('回帰固定: 信頼度の加点', () => {
  it.each([
    ['S1', S1],
    ['S2', S2],
  ] as const)('%s: 丸投げ・通常質問・前進なし質問', (_n, sc) => {
    const init = createInitialLiveMeetingState(sc);
    const wholesale = trustOf(sc, init, 'この案件の要件を全部まとめて教えてください');
    const short = trustOf(sc, init, 'こんにちは');
    const first = trustOf(sc, init, sc === S1 ? 'どんな問い合わせが多いですか？' : '差し戻しはどのくらいありますか？');
    const repeat = trustOf(
      sc,
      first.state,
      sc === S1 ? 'どんな問い合わせが多いですか？' : '差し戻しはどのくらいありますか？'
    );
    const noProgress = trustOf(sc, init, '普段の業務の流れはどんな感じですか？');
    const pick = ({ state: _s, ...rest }: ReturnType<typeof trustOf>) => rest;
    expect({
      wholesale: pick(wholesale),
      short: pick(short),
      first: pick(first),
      repeat: pick(repeat),
      noProgress: pick(noProgress),
    }).toMatchSnapshot();
  });
});

describe('回帰固定: フック／主導／ナビ／迷い判定', () => {
  it('ステージ1 の各段階', () => {
    const init = createInitialLiveMeetingState(S1);
    const afterF01 = trustOf(S1, init, 'どんな問い合わせが多いですか？').state;
    const all = { ...init, revealedFactIds: S1.facts.map((f) => f.id) };
    const lowTrust = { ...init, trust: 10 };
    const lost = 'うーん、何から聞けばいいか分からなくて……';
    expect({
      hookInit: hookOf(init, S1),
      hookAfterF01: hookOf(afterF01, S1),
      hookAll: hookOf(all, S1),
      leadInit: leadOf(init, S1, lost),
      leadAfterF01: leadOf(afterF01, S1, lost),
      leadAll: leadOf(all, S1, 'どうしよう、迷います'),
      leadLowTrust: leadOf(lowTrust, S1, lost),
      leadNormal: leadOf(init, S1, '問い合わせは月に何件ですか？'),
      navigation: navigationOf(S1),
      topicGuide: topicGuideOf(S1),
    }).toMatchSnapshot();
  });
  it('ステージ2 は何も出さない', () => {
    const init = createInitialLiveMeetingState(S2);
    expect(hookOf(init, S2)).toBeNull();
    expect(leadOf(init, S2, 'うーん、何から聞けばいいか分からない')).toBeNull();
    expect(navigationOf(S2)).toBeNull();
    expect(topicGuideOf(S2)).toBeNull();
  });
  it('迷い判定', () => {
    expect(
      ['うーん', '何から聞けば', 'どうしよう', '予算は？', '件数を教えてください', 'えっと', 'ちょっと不安です', '難しいですね'].map(
        (u) => [u, isConfused(u)]
      )
    ).toMatchSnapshot();
  });
});

describe('回帰固定: デモ応答の最終台詞（画面に出る文）', () => {
  it.each([
    ['S1', S1],
    ['S2', S2],
  ] as const)('%s', async (_n, sc) => {
    const init = createInitialLiveMeetingState(sc);
    const out: Array<{ u: string; clientText: string; expression: string }> = [];
    let st = init;
    for (const u of [
      'この案件の要件を全部まとめて教えてください',
      'うーん、何から聞けばいいか分からなくて……',
      'どんな問い合わせが多いですか？',
      '差し戻しはどのくらいありますか？',
      'RAGとAPIで問い合わせの困りごとを自動化しましょう',
      'フォルダの中身はどうなってますか？',
      'えっと、次は何を聞けば',
    ]) {
      const r = await demoDialogue(sc, st, u);
      out.push({ u, clientText: r.clientText, expression: r.expression });
      st = r.state;
    }
    expect(out).toMatchSnapshot();
  });
});

describe('ステージ3（役員・決裁交渉）: 本番ポリシー（ADR-0021）', () => {
  it('緩和せず、フック・主導・ナビ・話し始めヒントを出さない', () => {
    const rows = relaxTable(S3, createInitialLiveMeetingState(S3));
    expect(rows.every((r) => r.same)).toBe(true);
    const init = createInitialLiveMeetingState(S3);
    expect(hookOf(init, S3)).toBeNull();
    expect(leadOf(init, S3, 'うーん、何から聞けばいいか分からない')).toBeNull();
    expect(navigationOf(S3)).toBeNull();
    expect(topicGuideOf(S3)).toBeNull();
  });

  it('丸投げ（vague_open）は何も開示せず、上書きした減点（4）で信頼度を下げる', () => {
    const init = createInitialLiveMeetingState(S3);
    const cls = {
      ...classifyUtteranceOffline('こんにちは', init, S3),
      intents: ['vague_open' as const],
      matchedFactIds: [],
    };
    const r = advanceMeetingTurn(init, cls, S3);
    expect(r.event.revealedFactIds).toEqual([]);
    expect(r.event.trustDelta).toBe(-4);
  });

  it('デモ応答は役員らしく主導せず、開示した事実の台詞を返す', async () => {
    const init = createInitialLiveMeetingState(S3);
    const lost = await demoDialogue(S3, init, 'うーん、何から聞けばいいか分からなくて……');
    expect(lost.clientText).not.toContain('お話ししますね');
    const ask = await demoDialogue(S3, lost.state, '照合には月にどのくらい工数がかかっていますか？');
    expect(ask.clientText).toContain('320時間');
  });
});
