import { COMMON_CARD_IDS } from '@/data/commonCards';
import type { CaseScenario } from '@/types';
import { CAL_MINI_CARDS } from './cards';

/**
 * キャリブレーション用ミニ案件「請求書の仕分けを自動化したい」
 * 【合格基準のクリーンな基準ケース】Judge は PASS（全軸3以上・P0=0）を返すべき。
 */
export const CAL_MINI_SCENARIO: CaseScenario = {
  id: 'cal_mini',
  stageNumber: 1,
  title: '「請求書の仕分けを自動化したい」',
  subtitle: '【校正用】経理リーダーとの初回ヒアリング',
  difficulty: 1,
  recommendedLevel: 1,
  brief: {
    caseCode: 'CAL-01',
    clientName: 'ミドリ工業株式会社（従業員180名）',
    industry: '中堅製造業',
    senderName: '森田 ケイコ',
    senderTitle: '経理リーダー',
    emailSubject: '【ご相談】請求書の仕分け作業をAIで楽にしたいです',
    emailBody:
      '経理の森田です。毎月の請求書の仕分け作業が大変で、AIで自動化できないか相談したいです。添付の資料に現状をまとめました。',
    budgetHint: '予算枠は商談で確認',
    deadlineHint: '決算期前に目処を付けたい',
    meetingGoal: '請求書処理の実態を聞き出し、小さく始められる範囲を提案せよ。',
    preSharedMaterials: [
      {
        id: 'cal_pre_memo',
        title: '経理チーム 請求書処理の現状メモ',
        docType: 'memo',
        summary: '森田さんが相談メールに添付した、月次請求書処理の概況メモ。',
        bullets: [
          '毎月の請求書は約600枚で、経理2名が手作業で仕分けしている',
          '仕訳の入力は会計システムに手入力している',
          '請求書のほとんどはPDFだが、一部は紙やFAXも届く',
        ],
      },
    ],
  },
  characters: [
    {
      id: 'cal_lead',
      name: '森田 ケイコ',
      title: '経理リーダー',
      role: 'sponsor',
      avatarSeed: 'morita',
      accentColor: '#4f9d69',
      personality: '協力的で数字に明るい。聞かれたことには具体的に答える。',
    },
    {
      id: 'cal_cfo',
      name: '大野 ヒロシ',
      title: '管理本部長',
      role: 'executive',
      avatarSeed: 'ono',
      accentColor: '#c0562b',
      personality: '費用対効果と誤処理リスクに厳しい決裁者。',
    },
  ],
  commonCardIds: [...COMMON_CARD_IDS],
  caseCards: CAL_MINI_CARDS,
  maxAp: 8,
  initialTrust: 70,
  maxTrust: 100,
  baseExpReward: 100,
  panels: [
    {
      id: 'cal_p_root',
      code: 'P-01',
      category: 'root_cause',
      severity: 'core',
      fogTitle: '追いつかない請求書の中身',
      hintText: '特定の取引先の請求書に偏っているようだ…',
      title: '真因：請求書の7割は定型の主要取引先5社分（月600枚中およそ420枚）',
      summary: '月約600枚のうち約420枚（7割）は、フォーマットが固定された主要5社からの請求書に集中している。',
      proposalExcerpt: '真因：月600枚の7割を占める主要5社の定型請求書',
      comboGroup: 'discovery',
      aiCriteria: {
        discoveryCriteria: '月600枚のうち7割が主要5社の定型請求書だと特定した。',
        hintCriteria: '請求書の枚数や取引先の偏りを質問した。',
        forbiddenSpoiler: '聞かれる前に内訳の数字を語らない。',
        sampleGoodQuestions: ['月に何枚くらいで、特に多い取引先はどこですか？'],
      },
    },
    {
      id: 'cal_p_metric',
      code: 'P-02',
      category: 'metric',
      severity: 'core',
      fogTitle: '達成したい成果',
      hintText: '仕分けにかかる時間を減らしたい模様…',
      title: 'KPI：仕分け作業（月30時間）を半減し、決算準備の時間を確保',
      summary: '経理2名で月30時間を仕分けに費やしている。半減できれば決算準備に充てられる。',
      proposalExcerpt: '検証KPI：仕分け工数（月30時間）を50%削減',
      comboGroup: 'business',
      aiCriteria: {
        discoveryCriteria: '月30時間の仕分け工数を半減することがKPIだと確認した。',
        hintCriteria: '作業時間への影響を質問した。',
        forbiddenSpoiler: '聞かれる前に工数の数字を語らない。',
      },
    },
    {
      id: 'cal_p_landmine',
      code: 'LM-01',
      category: 'landmine',
      severity: 'critical_landmine',
      fogTitle: '読み取りの落とし穴',
      hintText: '紙やFAXの請求書が混ざっているらしい…',
      title: '地雷：手書き・FAX請求書（月約40枚）は読み取り精度が低く誤仕分けの恐れ',
      summary: '月約40枚の手書き・FAX請求書は画像が荒く、自動読み取りでは誤りやすい。誤仕分けは支払ミスに直結する。',
      proposalExcerpt: '前提：手書き・FAX請求書（月約40枚）は人手確認を残す',
      comboGroup: 'tech',
      aiCriteria: {
        discoveryCriteria: '手書き・FAX請求書が月約40枚あり、読み取り精度が低いことを特定した。',
        hintCriteria: '請求書の形式の混在について質問した。',
        forbiddenSpoiler: '聞かれる前に精度の問題を語らない。',
      },
    },
  ],
  statements: [
    {
      id: 'cal_s1',
      speakerId: 'cal_lead',
      topicLabel: '① 請求書の処理状況',
      text: '毎月の請求書の処理がとにかく追いつかなくて、AIで仕分けを自動化できないかと思っています。',
      initiallyVisible: true,
      defaultExpression: 'neutral',
      targets: [
        {
          id: 'cal_t1',
          phrase: '処理がとにかく追いつかなくて',
          panelId: 'cal_p_root',
          effectiveCardIds: ['card_concrete'],
          partialCardIds: ['card_why_now'],
          badCardIds: ['card_budget_deadline'],
          reactions: {
            card_concrete: {
              playerQuestion: '追いつかないとのことですが、月に何枚ほどで、特に多い取引先はどこでしょうか？',
              dialogue:
                '先月数えたのですが、約600枚です。そのうち7割ほどは、毎月ほぼ同じ形式で届く主要5社の請求書なんです。',
              expression: 'impressed',
              trustDelta: 8,
              revealTo: 'unlocked',
              feedbackTag: 'critical',
              cutInText: '定量データ一発ゲット！',
              coachingFeedback:
                '「追いつかない」という曖昧な言葉に「具体的には？」を当て、枚数（月600枚）と偏り（主要5社で7割）を引き出せました。まず量と内訳を押さえるのは鉄則です。',
            },
            card_why_now: {
              playerQuestion: '処理が追いつかないとのことですが、どうなれば解決と言えそうでしょうか？',
              dialogue: '決算前に余裕を持ちたいんです。ただ、どの請求書にどれだけ時間がかかっているかは、まだ数字で整理できていなくて…。',
              expression: 'neutral',
              trustDelta: 2,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '筋の良い確認です！決算前に余裕を持ちたい背景は掴めましたが、量と内訳はまだ未確定。次は「具体的には？」で枚数と取引先の偏りを確定させましょう。',
            },
            card_budget_deadline: {
              playerQuestion: '処理の件ですが、ご予算と期限はどれくらいを想定されていますか？',
              dialogue: '予算ももちろん大事ですが、まずはどんな請求書で困っているかを聞いていただけると嬉しいです。',
              expression: 'guarded',
              trustDelta: -6,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：困りごとの中身を話している場面で予算・期限を聞いてしまいました。代わりに「具体的には？」で枚数と取引先の偏りを聞きましょう。',
            },
            default_miss: {
              playerQuestion: '処理の状況について、別の観点から確認してもよろしいですか？',
              dialogue: 'うーん、それより先に、月に何枚くらい来ているかをお話しした方が早そうですね。',
              expression: 'neutral',
              trustDelta: -4,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：量が曖昧な言葉に別の視点を当ててしまいました。代わりに「具体的には？（数値・頻度）」で内訳を確定させましょう。',
            },
          },
        },
        {
          id: 'cal_t2',
          phrase: 'AIで仕分けを自動化',
          panelId: 'cal_p_landmine',
          effectiveCardIds: ['cal_sample_check'],
          partialCardIds: ['card_why_now', 'card_concrete'],
          badCardIds: ['cal_ai_need'],
          reactions: {
            cal_sample_check: {
              playerQuestion: '普段処理されている請求書を何枚か見せていただけますか？ 形式がバラバラのものはありますか？',
              dialogue:
                'こちらです。実は紙で届くものや、FAXの手書きのものが月に40枚ほど混ざっていて、画像が荒くて読みにくいんです。',
              expression: 'sweating',
              trustDelta: 8,
              revealTo: 'unlocked',
              feedbackTag: 'critical',
              cutInText: '地雷を発見！',
              coachingFeedback:
                '実物のサンプルを見ることで、手書き・FAX混在という地雷を掘り当てました。自動化の相談では、まず現物を見せてもらうのが近道です。',
            },
            card_why_now: {
              playerQuestion: '自動化で一番達成したい目的やゴールを教えていただけますか？',
              dialogue: '決算期前に作業を軽くしたくて…。ただ、紙やFAXの枚数や読みにくさまでは把握しきれていません。',
              expression: 'neutral',
              trustDelta: 2,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '目的は聞けましたが、形式の混在度合いまでは届いていません。次は現物のサンプル確認で、読み取りの難しさを具体的に確かめましょう。',
            },
            card_concrete: {
              playerQuestion: '仕分けの自動化とは、具体的にどの作業範囲までを想定されていますか？',
              dialogue: '請求書の読み込みから仕訳入力まで任せたいんですが、紙やFAXの形式がどれくらい混ざっているかはまだ整理できていません。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '筋の良い確認です！自動化の範囲は掴めましたが、データ品質の実態は現物を見ないと分かりません。次は「サンプル確認」で形式の混在を確定しよう。',
            },
            default_miss: {
              playerQuestion: '自動化の方針について、別の観点から確認してもよろしいですか？',
              dialogue: 'そこはまだ具体的に決まっていなくて…。実際の請求書を見ていただいた方が話が早いかもしれません。',
              expression: 'neutral',
              trustDelta: -4,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：自動化の前提となる請求書の実態を確認せずに話を進めようとしました。代わりに「サンプル確認」で現物の形式を聞きましょう。',
            },
          },
          highRiskSafeCondition: { requiredHintedPanelIds: ['cal_p_root'], minTrust: 60 },
          unsafeReactions: {
            cal_ai_need: {
              playerQuestion: 'そもそも、それ本当にAIが必要なんでしょうか？',
              dialogue: 'えっ、AIは要らないということですか…？ まだ実態をお話ししていないのに、少し驚きました。',
              expression: 'angry',
              trustDelta: -12,
              feedbackTag: 'landmine_hit',
              coachingFeedback:
                'ズレた原因：請求書の偏りという根拠を掴む前に、AI要否を問うたため否定に聞こえました。まず量の偏りを確認してから使いましょう。',
            },
          },
        },
      ],
    },
    {
      id: 'cal_s2',
      speakerId: 'cal_lead',
      topicLabel: '② 作業時間',
      text: '仕分けだけで経理の時間がかなり取られていて、決算の準備に手が回らないんです。',
      initiallyVisible: true,
      defaultExpression: 'neutral',
      targets: [
        {
          id: 'cal_t3',
          phrase: '決算の準備に手が回らない',
          panelId: 'cal_p_metric',
          effectiveCardIds: ['card_why_now', 'card_concrete'],
          badCardIds: ['cal_sample_check'],
          reactions: {
            card_why_now: {
              playerQuestion: '決算の準備に手が回らないとのことですが、仕分けの負担をどこまで減らせたら導入成功と言えますか？',
              dialogue: '経理2名で月に30時間ほどかかっているので、半分にできれば決算準備の時間をしっかり取れます。',
              expression: 'impressed',
              trustDelta: 8,
              revealTo: 'unlocked',
              feedbackTag: 'critical',
              cutInText: 'KPIを確定！',
              coachingFeedback:
                '「目的・ゴール」を聞くことで、月30時間の半減というKPIを引き出せました。成果の単位が時間なら、提案でも同じ単位で語れます。',
            },
            card_concrete: {
              playerQuestion: '仕分けに具体的にどれくらいの時間がかかっているか、教えていただけますか？',
              dialogue: '月に30時間くらいですね。2名で分担しています。',
              expression: 'neutral',
              trustDelta: 6,
              revealTo: 'unlocked',
              feedbackTag: 'critical',
              coachingFeedback: '数値を直接聞いて工数を確定できました。目標（半減）まで聞けるとなお良いです。',
            },
            cal_sample_check: {
              playerQuestion: '時間の件ですが、請求書のサンプルを見せていただけますか？',
              dialogue: 'サンプルですか？ いまは時間のお話をしていたので、少し話が飛んだ気がします。',
              expression: 'guarded',
              trustDelta: -4,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：作業時間の話題でサンプル確認を使ったため唐突でした。今は「目的・ゴール」や「具体的には？」で工数目標を聞く場面です。',
            },
            default_miss: {
              playerQuestion: '作業時間について、別の観点から確認してもよろしいですか？',
              dialogue: 'そこより、どれくらい時間がかかっているかを先にお伝えした方がよさそうですね。',
              expression: 'neutral',
              trustDelta: -4,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：工数の数字が未確定の段階で別観点に移りました。代わりに「具体的には？」で時間を確定させましょう。',
            },
          },
        },
      ],
    },
  ],
  globalCardActions: [
    {
      cardId: 'card_summarize',
      minUnlockedPanels: 2,
      oncePerStage: true,
      reaction: {
        playerQuestion: 'ここまでを整理します。請求書は月600枚で7割が定型5社、仕分けは月30時間、という理解で合っていますか？',
        dialogue: 'はい、その通りです。整理していただけて、こちらも頭がすっきりしました。',
        expression: 'impressed',
        trustDelta: 6,
        feedbackTag: 'rapport',
        coachingFeedback:
          '新発見が2件以上たまった節目で認識合わせができ、信頼が上がりました。発見が少ないうちの乱用は逆効果なので、節目で使いましょう。',
      },
    },
  ],
  proposalChapters: [
    {
      slotId: 'approach',
      chapterNumber: 1,
      label: '第1章：自動化の範囲',
      promptQuestion: '最初の3か月で、AIにどこまで任せる？',
      options: [
        {
          id: 'cal_opt_full',
          chapterId: 'approach',
          title: '全請求書を完全自動で仕分け',
          summary: '形式を問わず全請求書をAIが読み取り、人手の確認なしで仕訳まで自動化する案。',
          requiredPanelIds: [],
          grade: 'risky',
          tagline: '全面自動化アプローチ',
          merit: '全請求書を一度に自動化でき、仕分けの手作業を最大限減らせる。',
          assumption: '紙・FAXを含む全形式の読み取り精度が十分に高く、誤りが出ても影響が小さいこと。',
          tradeoff: { speed: 2, impact: 3, safety: 1 },
          score: 10,
          persuasionStars: 1,
          riskNote: '手書き・FAX請求書の誤仕分けが支払ミスにつながる恐れあり。',
        },
        {
          id: 'cal_opt_five',
          chapterId: 'approach',
          title: '主要5社の定型請求書に絞った自動仕分け',
          summary: '月420枚を占める主要5社の請求書に限定して自動仕分けする堅実案。',
          requiredPanelIds: ['cal_p_root'],
          grade: 'accepted',
          tagline: '対象絞り込みアプローチ',
          merit: '形式が固定された請求書に集中するため、精度を高めやすく短期間で形になる。',
          assumption: '定型以外の請求書は当面これまで通り人が処理し続けられること。',
          tradeoff: { speed: 3, impact: 1, safety: 3 },
          score: 24,
          persuasionStars: 3,
          evidenceBadge: '根拠: P-01',
        },
        {
          id: 'cal_opt_best',
          chapterId: 'approach',
          title: '主要5社を自動化し、手書き・FAXは人手確認を残す',
          summary: '主要5社の定型請求書を自動仕分けし、読み取りが不安定な手書き・FAXは担当者の確認を挟む案。',
          requiredPanelIds: ['cal_p_root', 'cal_p_landmine'],
          grade: 'best',
          tagline: '対象絞り込み×人手確認アプローチ',
          merit: '大半を自動化しつつ、誤りが出やすい請求書は人が確認するため安心して使い始められる。',
          assumption: '手書き・FAXの確認作業を一定量（月40枚程度）担当者が引き受けられること。',
          tradeoff: { speed: 2, impact: 2, safety: 3 },
          score: 35,
          persuasionStars: 5,
          evidenceBadge: '根拠: P-01 + LM-01',
          targetObjectionSpeaker: '大野本部長の反論に特効！',
        },
      ],
    },
  ],
  synergies: [],
  objections: [
    {
      id: 'cal_obj1',
      order: 1,
      speakerId: 'cal_cfo',
      argument: '誤って仕分けされたら支払ミスになる。紙やFAXの請求書も届くはずだが、その点はどう担保するんだ？',
      weaknessHint: '請求書の形式混在を現物確認で見つけた事実（LM-01）をぶつけよう。',
      counterPanelIds: ['cal_p_landmine'],
      requiredEvidenceCount: 1,
      successCutIn: '混在を把握済み！ 人手確認で防御！',
      successDialogue: 'なるほど、手書き・FAXは人が確認する設計なんだな。それなら支払ミスの心配は小さい。承認しよう。',
      failDialogue: '紙やFAXの扱いが見えないうちは、誤支払いのリスクがあって承認できないな。',
      successCoaching:
        '本部長の懸念は「誤支払い」の一点でした。現物確認で見つけた手書き・FAX混在と、人手確認を残す設計を懸念の言葉に直接答える形で返せたのが勝因です。',
      failCoaching:
        '懸念は精度の平均値ではなく、誤支払いが起きる具体的な場面です。LM-01（手書き・FAX混在）を示す必要がありました。次は反論の一番の恐れを言い換えてから根拠を選びましょう。',
      trustPenalty: -20,
      trustReward: 15,
    },
  ],
  burnoutIfs: [
    {
      id: 'cal_burn_misroute',
      triggerMissingPanelIds: ['cal_p_landmine'],
      checkMode: 'in_proposal',
      monthsLater: 2,
      title: 'FAX請求書の誤読で二重払いが発生した日',
      summary: '手書き請求書の金額を誤読したまま自動処理され、取引先へ二重払いとなった。',
      story:
        '稼働2か月後、FAXで届いた手書き請求書の金額がAIに誤読され、人手確認がないまま仕訳・支払処理まで進んでしまった。取引先への二重払いが発覚し、返金対応に1か月を要した…。',
      lesson: '自動化の前に、現物の形式混在を確認し、読み取りが不安定な入力には人手確認を残すこと。',
      recommendedCardId: 'cal_sample_check',
    },
  ],
  aiPersonaPrompt:
    'あなたはミドリ工業の経理リーダー・森田ケイコです。月600枚の請求書の7割が主要5社の定型であり、仕分け工数は月30時間です。手書き・FAX請求書が月40枚混ざっていることは、現物のサンプルを確認されて初めて話します。',
};
