import type { CommonInterruptOverride, InterruptEvent } from '@/types';

/**
 * どの案件でも自然に起こり得る汎用ムチャぶりイベント（3パターン）。
 * 発言者は案件のメイン商談相手を割り当てるため、ファクトリで生成する。
 */
export function buildCommonInterrupts(
  speakerId: string,
  overrides?: Record<string, CommonInterruptOverride>
): InterruptEvent[] {
  return baseCommonInterrupts(speakerId).map((ev) => applyOverride(ev, overrides?.[ev.id]));
}

/** 案件別の文言（CaseScenario.commonInterruptOverrides）を重ねる */
function applyOverride(ev: InterruptEvent, o: CommonInterruptOverride | undefined): InterruptEvent {
  if (!o) return ev;
  return {
    ...ev,
    ...(o.title ? { title: o.title } : {}),
    ...(o.promptDialogue ? { promptDialogue: o.promptDialogue } : {}),
    choices: ev.choices.map((c) => ({ ...c, ...(o.choices?.[c.id] ?? {}) })),
  };
}

function baseCommonInterrupts(speakerId: string): InterruptEvent[] {
  return [
    {
      id: 'common_interrupt_rough_estimate',
      triggerAfterTurn: 3,
      speakerId,
      title: '突発ムチャぶり：概算だけでも口頭で！',
      promptDialogue:
        'ちなみに、今すぐ概算の費用感だけでも口頭で教えてもらえます？ 上に聞かれそうで……',
      choices: [
        {
          id: 'common_est_a',
          label: 'その場で「だいたい◯百万円」と数字を答える',
          utterance:
            'そうですね、感覚的には500万円くらいだと思います。',
          grade: 'bad',
          replyDialogue:
            'はい……では500万円で社内には伝えておきますね。あとから変わったりはしませんよね？',
          replyExpression: 'guarded',
          trustDelta: -12,
          apDelta: -1,
          coachingFeedback:
            '要件も範囲も固まる前の数字は、口頭でも「約束」として一人歩きします。あとで金額が動くと一気に信頼を失います。',
        },
        {
          id: 'common_est_b',
          label: '前提つきのレンジで伝え、確定は要件が固まってからと約束する',
          utterance:
            '現時点では前提次第で幅が大きいので、あくまで目安ですが、範囲が固まり次第、根拠つきのレンジでお出しします。いつまでに必要ですか？',
          grade: 'best',
          replyDialogue:
            'なるほど、前提つきなら上にも説明しやすいです。来週の頭までにお願いできますか？',
          replyExpression: 'impressed',
          trustDelta: 8,
          apDelta: 1,
          coachingFeedback:
            '数字を避けず、前提・幅・確定時期をセットで返せています。相手の「上に説明する」というゴールを支える切り返しです。',
        },
        {
          id: 'common_est_c',
          label: '「今日は答えられません」とだけ伝える',
          utterance: 'すみません、今の段階ではお答えできません。',
          grade: 'ok',
          replyDialogue: 'そうですか……。では、また改めてお願いします。',
          replyExpression: 'guarded',
          trustDelta: 0,
          apDelta: 0,
          coachingFeedback:
            '誠実ですが、いつ・何があれば出せるかを添えないと相手は困ったままです。「確定時期」と「必要な情報」を一言足しましょう。',
        },
      ],
    },
    {
      id: 'common_interrupt_latest_model',
      triggerAfterTurn: 3,
      speakerId,
      title: '突発ムチャぶり：「最新モデルで何でもできる」派',
      promptDialogue:
        '社内に「とりあえず最新のAIモデルを入れれば何でもできる」って言う人がいて……その人にどう説明すればいいでしょう？',
      choices: [
        {
          id: 'common_model_a',
          label: '「その通りです、最新モデルなら大丈夫です」と同調する',
          utterance:
            'おっしゃる通りです。最新モデルを入れれば、ほとんどの課題は解決できます。',
          grade: 'bad',
          replyDialogue: 'そう、ですか……。では、その方向で進めてもらって大丈夫です。本当に何でも解決できるんですよね？',
          replyExpression: 'guarded',
          trustDelta: -12,
          apDelta: -1,
          coachingFeedback:
            '期待を煽る同調は、導入後のギャップで炎上します。モデルの性能より、データ・業務フロー・運用が成否を分けます。',
        },
        {
          id: 'common_model_b',
          label: '「モデルは一部で、データと業務への組み込みが肝」と、その方の課題に即して例えで説明する',
          utterance:
            '良いモデルはエンジンのようなもので、燃料のデータと、車体である業務フローが整わないと走りません。その方が一番困っている業務で、小さく試して見せるのが早いと思います。',
          grade: 'best',
          replyDialogue:
            'なるほど、車に例えると伝わりそうです。まず小さく試す形で提案してみます。',
          replyExpression: 'impressed',
          trustDelta: 8,
          apDelta: 1,
          coachingFeedback:
            '否定せず、相手の言葉に乗って現実の制約を伝えています。社内の説得材料まで渡せているのが◎です。',
        },
        {
          id: 'common_model_c',
          label: '「それは誤解です」と技術的に正しい点を伝える',
          utterance:
            'それは誤解ですね。モデルを変えただけでは精度は上がりません。',
          grade: 'ok',
          replyDialogue: '……そうなんですか。ただ、その方には私から言いづらいですね。',
          replyExpression: 'guarded',
          trustDelta: 0,
          apDelta: 0,
          coachingFeedback:
            '内容は正しくても、言い切りは相手の立場を悪くします。「どう社内で伝えるか」まで一緒に考えると信頼が積み上がります。',
        },
      ],
    },
    {
      id: 'common_interrupt_exec_summary',
      triggerAfterTurn: 3,
      speakerId,
      title: '突発ムチャぶり：今週中に経営陣向け1枚を！',
      promptDialogue:
        'あの、今週中に経営陣向けの1枚サマリーを作ってもらえますか？ 来週の役員会で使いたくて。',
      choices: [
        {
          id: 'common_sum_a',
          label: '「大丈夫です、お任せください」と即答で引き受ける',
          utterance:
            'もちろんです。今週中に経営陣向けの1枚、お出しします。',
          grade: 'bad',
          replyDialogue: '分かりました、では今週中でお願いします。……ただ、中身は大丈夫なんでしょうか。',
          replyExpression: 'guarded',
          trustDelta: -12,
          apDelta: -1,
          coachingFeedback:
            'まだ判明していない事実が多い段階で即答すると、根拠の薄い資料が役員会に出てしまいます。範囲と前提の確認が先です。',
        },
        {
          id: 'common_sum_b',
          label: '「現時点で言える範囲」を明示し、確認済み／未確認を分けた下書きで引き受ける',
          utterance:
            '承知しました。ただ、現時点で確認できている事実と、まだ未確認の点が分かれるので、その区別を明記した1枚をお出しします。役員の方が一番気にされる点はどこですか？',
          grade: 'best',
          replyDialogue:
            'ありがとうございます。役員は費用対効果とリスクを気にします。その区別があると助かります。',
          replyExpression: 'impressed',
          trustDelta: 8,
          apDelta: 1,
          coachingFeedback:
            '期限は受けつつ、確認済み／未確認を分けて期待値を整えています。読み手（経営陣）の関心まで聞けているのが理想的です。',
        },
        {
          id: 'common_sum_c',
          label: '「今は材料が足りないので難しいです」と断る',
          utterance:
            '今は材料が足りないので、1枚にまとめるのは難しいです。',
          grade: 'ok',
          replyDialogue: 'そうですか……。では、どうしましょうか。',
          replyExpression: 'guarded',
          trustDelta: 0,
          apDelta: 0,
          coachingFeedback:
            '無理に受けない判断は誠実ですが、代替案（暫定版・期限の相談）を添えると「頼れるパートナー」になれます。',
        },
      ],
    },
  ];
}
