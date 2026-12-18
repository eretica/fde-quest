/**
 * チュートリアルのステップ定義（操作の説明だけ。攻略・正解・CASE-01 の真因は書かない）
 * 文言は実際の画面ラベル（ボタン名・見出し）に合わせること。ラベルを変えたらここも直す。
 * anchors は優先順の CSS セレクタ。最初に見つかった「見えている」要素を指す。見つからなければ中央カード。
 */
import type { CoachSide, TutorialFlowId } from './tutorialLogic';

export interface TutorialStep {
  id: string;
  title: string;
  /** 本文（改行可） */
  body: string;
  anchors?: string[];
  placement?: CoachSide;
  /** true のとき、ステージ開始時に対象が無ければこのステップを飛ばす（条件つきで出る欄の説明） */
  optional?: boolean;
  /** 説明カードで隠したくない要素（決裁者のセリフなど）。重ならない位置を優先する */
  avoid?: string[];
}

export interface TutorialFlow {
  id: TutorialFlowId;
  /** カード上部に出すステージ名 */
  stageLabel: string;
  steps: TutorialStep[];
  /** フェーズに入ってから最初のステップを出すまでの待ち（入場演出・オープニングと被らないように） */
  startDelayMs?: number;
  /** このセレクタの要素が現れるまで出さない（段階演出のあとに出す画面向け） */
  waitForSelector?: string;
  /** waitForSelector が現れなくても、この時間が経ったら出す */
  waitTimeoutMs?: number;
}

/** data-tutorial 属性のセレクタ */
export const tut = (key: string) => `[data-tutorial="${key}"]`;

export const TUTORIAL_FLOWS: Record<TutorialFlowId, TutorialFlow> = {
  title: {
    id: 'title',
    stageLabel: 'はじめに',
    startDelayMs: 500,
    steps: [
      {
        id: 'title-welcome',
        title: 'ようこそ、FDEクエストへ！',
        body:
          '1つの案件は「聞き込み → 仲間集め → 決裁バトル → リザルト」の順に進みます。\n各画面で、はじめて開いたときだけ操作のポイントを短く案内します。',
      },
      {
        id: 'title-case01',
        title: 'まずは CASE-01 から',
        body:
          'はじめての方は CASE-01 の「まずはここから！」を押してください。ほかの案件も自由に選べます。',
        anchors: [tut('case-card-tutorial')],
        placement: 'right',
      },
    ],
  },

  briefing: {
    id: 'briefing',
    stageLabel: '準備（ブリーフィング）',
    startDelayMs: 450,
    steps: [
      {
        id: 'briefing-mail',
        title: '相談メールと登場人物',
        body: '左の相談メールと登場人物で、誰がどんな立場で相談してきたかをつかみます。',
        anchors: [tut('briefing-mail')],
        placement: 'right',
      },
      {
        id: 'briefing-cards',
        title: '今回使える質問カード',
        body:
          'この案件のカードはすべて持ち込めます。\n「初期手札」は最初から手札に並ぶカード、「💡ひらめき待機」は商談中に条件を満たすと手札に加わるカードです。',
        anchors: [tut('briefing-cards')],
        placement: 'left',
      },
      {
        id: 'briefing-start',
        title: '準備ができたら',
        body: '「商談スタート！」で聞き込みが始まります。',
        anchors: [tut('briefing-start')],
        placement: 'top',
      },
    ],
  },

  hearing: {
    id: 'hearing',
    stageLabel: 'STEP 1 聞き込み',
    startDelayMs: 600,
    steps: [
      {
        id: 'hearing-marker',
        title: '証言の黄色マーカーをクリック',
        body:
          '左の「クライアント証言」の黄色マーカーは、まだ曖昧な言葉です。クリックすると、その言葉を質問の対象に選べます。',
        anchors: ['[data-statement-id]'],
        placement: 'right',
      },
      {
        id: 'hearing-hand',
        title: '下の手札からカードを選ぶ',
        body:
          'マーカーを選んでから手札のカードを押すと、その言葉について質問します（カードを先に選んでもOK）。\nカードにカーソルを合わせると、手札の上の帯に「確認すること」が出ます。「全体」の付いたカードは、選んで「盤面全体に使う」で使えます。',
        anchors: ['[data-hand-tray="true"]'],
        placement: 'top',
      },
      {
        id: 'hearing-ap',
        title: 'AP ＝ 会議の残り時間',
        body: 'カードを使うたびに AP が減ります。0 になると会議時間終了です。',
        anchors: [tut('hearing-ap'), '[aria-label="会議残りAP"]'],
        placement: 'bottom',
      },
      {
        id: 'hearing-trust',
        title: '信頼・心開き',
        body:
          '相手の信頼度です。的外れな質問や、相手の地雷に触れると下がります。0 になると商談が打ち切られます。',
        anchors: ['[data-trust-meter-target="true"]'],
        placement: 'bottom',
      },
      {
        id: 'hearing-board',
        title: 'ホワイトボード：発掘要件',
        body:
          '見出しで区切られた枠が、要件のジャンルです。\n霧のかかったカードは、まだ聞けていない手がかり。聞き出せると確定して中身が見えます。',
        anchors: ['[data-whiteboard-target="true"]'],
        placement: 'left',
      },
      {
        id: 'hearing-next',
        title: '十分に聞けたら',
        body:
          '「🤝 仲間集めへ（根回し）」で次へ進みます。次の仲間集めでは、聞き込みで集めた事実を手札にして関係者と話します。',
        anchors: [tut('hearing-to-nemawashi')],
        placement: 'bottom',
      },
    ],
  },

  nemawashi: {
    id: 'nemawashi',
    stageLabel: 'STEP 2 仲間集め',
    startDelayMs: 900,
    steps: [
      {
        id: 'nemawashi-members',
        title: '相談する相手を選ぶ',
        body:
          '現場の懸念に答えて味方を増やします。左の「相談する相手」から相手を選び、クリックでいつでも切り替えられます。味方は決裁バトルで助け舟を出してくれます。',
        anchors: [tut('nemawashi-members'), 'section[aria-label="会議メンバー"]'],
        placement: 'right',
      },
      {
        id: 'nemawashi-hooks',
        title: '黄色いマーカーが相手の懸念',
        body:
          '相手のセリフの黄色いマーカー部分が、相手の気にしている点です。ここはクリックせず、手札で答えます。',
        anchors: [tut('nemawashi-stage'), '[aria-label="対話ステージ"]'],
        placement: 'bottom',
      },
      {
        id: 'nemawashi-hand',
        title: '① 事実を示す',
        body:
          '手札は聞き込みで集めた事実です。カードには見出しと「何を伝えるか」の要点だけが載っています。\nカード右上の「詳細」を押すと、わかったことと言えることの全文を手札の上に固定して読めます（もう一度押すと閉じる）。カード本体をクリックすると、その場で出せます。懸念に刺されば、相手が話を聞いてくれます。',
        anchors: [tut('nemawashi-hand'), 'section[aria-label="手札"]'],
        placement: 'top',
      },
      {
        id: 'nemawashi-plan',
        title: '② 進め方を提案する → 決裁バトルへ',
        body:
          '相手が話を聞いてくれたら、進め方を3つから1つ選びます。\n相談を終えたら「決裁バトルへ進む」。次は決裁者との最終決戦です。',
        anchors: [tut('nemawashi-to-boss')],
        placement: 'bottom',
      },
    ],
  },

  executive_boss: {
    id: 'executive_boss',
    stageLabel: 'STEP 3 決裁バトル',
    // オープニング（約1.9秒）が明けてから
    startDelayMs: 2400,
    steps: [
      {
        id: 'boss-concerns',
        title: '決裁者の懸念に答える',
        body:
          '上のタブが決裁者の懸念です。1つずつ答えると「🏛️ 決裁承認メーター」が動きます。',
        anchors: [tut('boss-header')],
        placement: 'bottom',
        // 懸念のセリフ（決裁者の発言）は隠さない
        avoid: [tut('meeting-statement')],
      },
      {
        id: 'boss-allies',
        title: '助っ人＝仲間集めの味方',
        body: '仲間集めで味方にした人です。根拠が刺さると、助け舟（裏付け）を出してくれることがあります。',
        anchors: [tut('boss-allies'), '[aria-label="助っ人"]'],
        placement: 'right',
        avoid: [tut('meeting-statement')],
      },
      {
        id: 'boss-hand',
        title: '根拠をぶつけて、決め手を選ぶ',
        body:
          '手札の事実カードをクリックすると、その場で根拠として出せます（全文はカードの「詳細」で読める）。\nそのあと、味方の裏付けと出した根拠をふまえて、最後の決め手を3つから自分で選びます。危うい方針を選ぶと「⚠️ 本当に大丈夫か？」と念を押されることがあり、答えるまで「最終決裁を仰ぐ」は押せません。',
        // 決着すると手札は進行帯に置き換わる。対象を見失うと中央に出て総評を隠すので、進行帯を代わりの対象にする
        anchors: [tut('boss-hand'), 'section[aria-label="手札"]', tut('boss-progress')],
        placement: 'top',
        avoid: [tut('meeting-statement'), tut('boss-progress'), tut('boss-review')],
      },
      {
        id: 'boss-finish',
        title: '最終決裁を仰ぐ',
        body: '懸念に答え終えたら「最終決裁を仰ぐ」。次はリザルトで、今回の進め方を振り返ります。',
        anchors: [tut('boss-finish')],
        placement: 'bottom',
        // 決着後に手札の位置へ出る進行帯（次の懸念へ／最終決裁）も隠さない
        avoid: [tut('meeting-statement'), tut('boss-progress'), tut('boss-review')],
      },
    ],
  },

  executive_result: {
    id: 'executive_result',
    stageLabel: 'リザルト',
    // 決裁スタンプ → スコアの演出が終わり、振り返りが出てから
    waitForSelector: '[aria-label="4軸FDEスキル評価"]',
    waitTimeoutMs: 15000,
    startDelayMs: 600,
    steps: [
      {
        id: 'result-aftermath',
        title: '⏳ その後のプロジェクト',
        body: '選んだ方針がその後どうなったかが出ます。効いた証言や、聞けていれば立ち止まれた事実も確認できます。',
        anchors: ['[aria-label="危険な方針の行方"]'],
        placement: 'bottom',
        optional: true,
      },
      {
        id: 'result-axes',
        title: '4軸FDEスキル評価',
        body: '「要件発掘力」「地雷回避力（味方づくり）」「提案構築力」「決裁での説得力」の4つの観点で、今回の進め方を評価します。',
        anchors: [tut('result-axes'), '[aria-label="4軸FDEスキル評価"]'],
        placement: 'right',
      },
      {
        id: 'result-panels',
        title: '発掘パネル達成度',
        body: '聞き込みで確定できた要件です。「🔒 未発掘」は、今回聞き出せなかったものです。',
        anchors: [tut('result-panels'), '[aria-label="発掘パネル達成度"]'],
        placement: 'left',
      },
      {
        id: 'result-review',
        title: '振り返り',
        body: 'つまずいた点と、次回試せる別のアプローチがまとまっています。再挑戦のヒントにどうぞ。',
        anchors: [tut('result-review'), '[aria-label="全体の戦略振り返り"]'],
        placement: 'top',
      },
      {
        id: 'result-next',
        title: 'チュートリアルはここまで！',
        body:
          '「もう一度挑戦」で同じ案件に再挑戦、「案件ボードへ戻る」でほかの案件へ進めます。\nこの案内は、案件ボードの「遊び方ガイド」→「チュートリアルをもう一度見る」でいつでも見返せます。',
        anchors: [tut('result-actions')],
        placement: 'top',
      },
    ],
  },
};
