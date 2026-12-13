import { COMMON_CARD_IDS_V2 } from '@/data/commonCards';
import type { CaseScenario } from '@/types';
import { CASE_00_CARDS } from './cards';

/**
 * CASE-01（Stage 1・初心者向けチュートリアル案件）
 * 「社内FAQチャットボットを作りたい」— 優秀な情シスと学ぶFDEの基本4ステップ
 * - 担当者が協力的で自然な会話から要件を引き出せるため、Lv1初期7枚（共通5型＋特化2）だけで全5パネル解放＆Sランク到達可能
 */
export const CASE_00_TUTORIAL_SCENARIO: CaseScenario = {
  id: 'case00_tutorial',
  stageNumber: 1,
  title: '「社内FAQチャットボットを作りたい」',
  subtitle: '【チュートリアル】優秀な情シスと学ぶ、FDEの基本4ステップ',
  difficulty: 1,
  recommendedLevel: 1,
  brief: {
    caseCode: 'CASE-01',
    clientName: 'クラウドリーフ株式会社（従業員220名）',
    industry: '成長中のBtoB SaaS企業（チュートリアル案件）',
    senderName: '高橋 ミサキ',
    senderTitle: '情報システムリーダー',
    emailSubject: '【ご相談】Slack向け社内FAQチャットボットを小さく始めたいです！',
    emailBody:
      'はじめまして、クラウドリーフ情シスの高橋です！ 社員が増えて社内からの同じような問い合わせが急増しており、まずは小さくSlackで動く社内FAQチャットボット（RAG）を導入したいと考えています。社内で把握している数値や資料も整理してありますので、ぜひFDEの視点で要件整理とスコープ提案をお手伝いください！',
    budgetHint: 'まずは小さく始めたい（予算枠は商談で確認）',
    deadlineHint: '来月の新入社員オンボーディングまでに間に合わせたい',
    meetingGoal:
      '協力的な担当者から基本要件4つ＋隠れた地雷1つをスッキリ発掘し、FDEの基本フロー（ヒアリング→提案デッキ→プレゼン突破）を体感せよ！',
    preSharedMaterials: [
      {
        id: 'c0_pre_memo_goal',
        title: '初回相談メールの添付メモ：FAQボット導入の狙い',
        docType: 'memo',
        summary:
          '高橋さんが相談メールに添えてくれた、社内FAQチャットボット導入の背景メモ。',
        bullets: [
          '社員数の増加に伴い、社内からの「同じような問い合わせ」が増えている',
          '問い合わせはSlackのDMとメールに分散しており、情シスが兼務で対応中',
          'Slack上で動く社内FAQチャットボット（RAG）を小さく始めたい',
          '回答のもとになる社内マニュアルは共有フォルダに保管している',
        ],
      },
      {
        id: 'c0_pre_slide_schedule',
        title: '来月の新入社員オンボーディング日程（人事共有）',
        docType: 'slide',
        summary:
          '人事総務から情シスへ共有されている、来月の新入社員受け入れの簡易スケジュール。',
        bullets: [
          '来月の新入社員入社に合わせて、社内ツールの案内を整える予定',
          '入社直後は貸与PCやアカウントに関する質問が集中しやすい',
          '情シスとしては、それまでに「小さく」動くものを用意したい',
        ],
      },
    ],
  },
  characters: [
    {
      id: 'c0_it_lead',
      name: '高橋 ミサキ',
      title: '情報システムリーダー',
      role: 'it',
      avatarSeed: 'misaki-it-lead',
      accentColor: '#0ea5e9',
      personality:
        '整理上手で協力的な情シスリーダー。自分の困りごとを分かりやすい言葉で話してくれ、的確な質問にはすぐ具体的な事実で応じてくれる。',
    },
    {
      id: 'c0_hr_mgr',
      name: '中村 健太',
      title: '人事総務マネージャー',
      role: 'legal',
      avatarSeed: 'nakamura-hr-mgr',
      accentColor: '#f59e0b',
      personality:
        '社員の個人情報・給与規程の保護に厳しいが、筋の通った権限設計を示せば気持ちよく納得してくれる。',
    },
    {
      id: 'c0_vp',
      name: '青山 誠司',
      title: 'コーポレート本部長',
      role: 'executive',
      avatarSeed: 'aoyama-vp',
      accentColor: '#10b981',
      personality:
        '投資対効果（ROI）と期限を守る現実解を好む決裁者。根拠あるMVP提案なら即座に承認してくれる。',
    },
  ],
  commonCardIds: [...COMMON_CARD_IDS_V2],
  minDeckCapacity: 7,
  caseCards: CASE_00_CARDS,
  maxAp: 8,
  initialTrust: 70,
  maxTrust: 100,
  baseExpReward: 120,
  panels: [
    {
      id: 'c0_p_root',
      code: 'P-01',
      category: 'root_cause',
      severity: 'core',
      fogTitle: '増えている「同じような問い合わせ」の中身',
      hintText: '月120件ほど問い合わせがあるが、特定の定型ジャンルに集中しているようだ…',
      title: '真因：問い合わせの7割は「経費精算・PC申請・VPN手順」の定型3ジャンル（月120件）',
      summary:
        '月間約120件の問い合わせのうち7割（約84件）は、すでに社内マニュアルに書いてある「経費精算・PC申請・VPN接続手順」の3ジャンルに集中している。',
      proposalExcerpt: '真因：月120件の7割を占める定型3ジャンル（経費・PC・VPN）への集中対策',
      comboGroup: 'discovery',
      aiCriteria: {
        discoveryCriteria:
          '月120件の問い合わせのうち7割が経費精算・PC申請・VPN手順の定型3ジャンルであることを特定した。',
        hintCriteria: '問い合わせの件数や主な内容・ジャンルを質問した。',
        forbiddenSpoiler:
          '質問される前から内訳の数字を全部語らず、具体的に聞かれたら整理された数字を気持ちよく共有する。',
        sampleGoodQuestions: [
          '月に何件くらいの問い合わせがあり、特に多いジャンルはどれですか？',
        ],
      },
    },
    {
      id: 'c0_p_metric',
      code: 'P-02',
      category: 'metric',
      severity: 'core',
      fogTitle: '情シスが本当に達成したい成果（KPI）',
      hintText: '問い合わせ対応に取られている時間を減らして、別の重要業務に充てたい模様…',
      title: 'KPI：定型問い合わせ対応（月40時間）を半減し、情シスのセキュリティ本業時間を確保',
      summary:
        '情シス2名が月40時間（週10時間）を定型FAQ対応に費やしている。ここを半減（月20時間創出）できれば、優先度の高い社内セキュリティ強化に充てられる明確なROIがある。',
      proposalExcerpt: '検証KPI：定型対応工数（月40時間）を50%削減し本業時間を創出',
      comboGroup: 'business',
      aiCriteria: {
        discoveryCriteria:
          '月40時間の定型対応工数を半減し、情シスのセキュリティ本業時間を確保することがKPIだと確認した。',
        hintCriteria: '問い合わせ増加によって困っている本業への影響を質問した。',
        forbiddenSpoiler:
          '月40時間半減という定量KPIは、背景や目的を聞かれてから回答する。',
        sampleGoodQuestions: [
          '問い合わせ対応に月何時間かかっていて、何ができずに困っていますか？',
        ],
      },
    },
    {
      id: 'c0_p_data_mine',
      code: 'LM-01',
      category: 'landmine',
      severity: 'critical_landmine',
      fogTitle: '社内マニュアル共有フォルダに潜む注意点',
      hintText: '共有フォルダの中身を念のため確認すると、一般公開NGのファイルが混ざっている気配…',
      title: '地雷：共有フォルダに「人事評価・給与規程」の極秘PDFが混在（アクセス権限分離必須）',
      summary:
        '一般社員向けマニュアルと同じ共有フォルダの奥に、人事部用の「人事評価基準・給与規程」PDFが誤って混在していた！ そのままRAGへ食わせると全社員がSlackで給与規程を検索できてしまうため、公開用フォルダ分離が必須。',
      proposalExcerpt: '安全対策：人事・給与PDFを完全除外し、公開マニュアル専用フォルダのみRAG連携',
      comboGroup: 'data',
      aiCriteria: {
        discoveryCriteria:
          '共有フォルダに人事評価・給与規程の極秘PDFが混在しており、公開用フォルダ分離（アクセス権限管理）が必須だと突き止めた。',
        hintCriteria: 'マニュアルが保存されている共有フォルダの場所や中身を確認した。',
        forbiddenSpoiler:
          '高橋リーダーも最初気づいていない。データ所在を確認されて初めて中身を見直し、極秘PDF混在に気づく。',
        sampleGoodQuestions: [
          'マニュアルの共有フォルダには、一般社員に見せてはいけない機密ファイルは混ざっていませんか？',
        ],
      },
    },
    {
      id: 'c0_p_budget',
      code: 'C-01',
      category: 'constraint',
      severity: 'core',
      fogTitle: '新入社員ラッシュまでの期限と予算枠',
      hintText: '来月の受け入れ開始に向けた明確なタイムリミットと初期予算がある…',
      title: '制約：新入社員オンボーディングまで「残り4週間・初期予算上限150万円」',
      summary:
        '来月1日の新入社員15名入社まで残り4週間。部門決裁で即断できる初期MVP予算の上限は150万円。過剰な機能開発を削ぎ落とせば十分に間に合う現実ライン。',
      proposalExcerpt: '制約遵守：残り4週間・150万円以内で新入社員受け入れ日に稼働開始',
      comboGroup: 'constraint',
      aiCriteria: {
        discoveryCriteria:
          '残り4週間（来月の新入社員入社まで）かつ初期予算上限150万円という制約を確定した。',
        hintCriteria: '導入希望時期と予算感を質問した。',
        forbiddenSpoiler:
          '残り4週間・上限150万円の具体値は、予算と期限を確認されてから提示する。',
        sampleGoodQuestions: [
          '来月の新入社員受け入れまであと何週間で、初期予算の上限はどれくらいでしょうか？',
        ],
      },
    },
    {
      id: 'c0_p_scope_fit',
      code: 'P-03',
      category: 'constraint',
      severity: 'core',
      fogTitle: '「自動アカウント発行・申請承認」は初回MVPに必要か？',
      hintText: '自動実行まで広げると権限・検証コストが膨らむが、まずは回答だけで十分そうだ…',
      title: '方針：自動実行は初回スコープ外—Slackで「根拠リンク付き回答」に絞れば安全＆即効',
      summary:
        'アカウント発行や承認の自動実行まで入れると基幹権限連携が必要になり、初回の期限・予算枠を大幅に超える恐れがある。初回MVPは「マニュアルの該当箇所リンク付きでSlack回答（参照専用）」に絞ることで、誤操作ゼロ＆即効性を両立。',
      proposalExcerpt: 'MVP方針：自動実行をスコープ外とし、Slack根拠リンク付き回答（参照専用）に特化',
      comboGroup: 'tech',
      aiCriteria: {
        discoveryCriteria:
          '自動アカウント発行や申請承認は初回MVPから外し、根拠リンク付き回答（参照専用）に絞るべきだと合意した。',
        hintCriteria: '自動実行機能が初回から本当に必要かどうかを確認した。',
        forbiddenSpoiler:
          '高橋リーダーは将来の理想として自動実行を口にする。FDE側からスコープ切り分けの提案を受けて納得する。',
        sampleGoodQuestions: [
          '初回の4週間では自動実行は外し、まずマニュアルの根拠リンク付きで回答するだけに絞った方が安全では？',
        ],
      },
    },
  ],
  statements: [
    {
      id: 'c0_s1',
      speakerId: 'c0_it_lead',
      topicLabel: '① 最近の社内問い合わせ',
      text: '最近、社員からの同じような問い合わせがすごく増えていて、情シスが本来の業務に集中できないんです。Slackで使える社内FAQチャットボットを導入したくて！',
      initiallyVisible: true,
      defaultExpression: 'neutral',
      targets: [
        {
          id: 'c0_t1',
          phrase: '同じような問い合わせ',
          panelId: 'c0_p_root',
          effectiveCardIds: ['card_details', 'card_volume', 'c00_team_workflow'],
          partialCardIds: ['card_goal'],
          badCardIds: ['card_conditions'],
          questionChoices: {
            card_volume: [
              {
                id: 'c0_t1_card_volume_best',
                utterance:
                  '『同じような問い合わせ』は直近1か月で何件くらいあって、全体のうちどれくらいの割合を占めていますか？',
                grade: 'best',
                coachingFeedback:
                  'プロの聞き方：曖昧語『同じような』を拾って「件数」と「全体に占める割合」を同時に尋ねる、数値化の質問です。相手は数字で答えるだけでよく、答えやすさと情報量が両立します。中身（どんな内容か）は「中身・具体例を聞く」で補うと、規模と中身が揃います。',
              },
              {
                id: 'c0_t1_card_volume_ok',
                utterance:
                  '同じような問い合わせが多いとのことですが、どれくらい大変なものなんですか？ 時期によって増えたりもしますか？',
                grade: 'ok',
                dialogueOverride:
                  'うーん、かなり大変ですね。いつも何かしら来ている感じで…。ちゃんと数えたわけではないので、感覚的な話になってしまいますが。',
                expressionOverride: 'neutral',
                trustDeltaOverride: -2,
                revealOverride: 'hinted',
                coachingFeedback:
                  '惜しい点：「大変さ」を聞いたため、感覚的な答えで止まりました。「月に何件で、全体のどれくらいの割合ですか？」と件数と割合を添えると、規模を数字で掴めます。',
                recoveryChoices: [
                  {
                    id: 'c0_t1_rec_ok',
                    utterance:
                      '件数と割合で聞き直させてください。『同じような問い合わせ』は、直近1か月で何件くらいあって、全体のうちどれくらいの割合を占めていますか？ 感覚でも構いません。',
                    isCorrect: true,
                    dialogue:
                      '先月ちょうど数えたんですが、問い合わせは月120件ほどで、そのうち7割くらいが同じような質問の繰り返しです。数字で聞いてもらえると答えやすいですね。ただ、何の質問が多いのかは、まだ整理できていなくて…。',
                    expression: 'neutral',
                    trustDelta: 1,
                    revealTo: 'hinted',
                    coachingFeedback:
                      '🔄 軌道修正成功！：「感覚的な話になってしまう」という相手の言葉を拾い、「件数と割合」という数字の聞き方に切り替えられました。月120件・7割という規模が掴めます。一発で聞けた場合ほどの信頼は得られませんが、立て直し方は満点です。ただ、このカードでは中身（何の質問か）までは確定しません。',
                  },
                  {
                    id: 'c0_t1_rec_miss',
                    utterance:
                      '感覚的で構いません。大変だと感じるのは、どんな時が一番多いですか？ 忙しい時期の特徴を教えてください。',
                    isCorrect: false,
                    dialogue:
                      'うーん、やっぱり感覚的な話になってしまいますね…。月末とか、新入社員が入る時期は特に大変ですが、数字ではお答えしにくいです。',
                    expression: 'neutral',
                    trustDelta: -3,
                    revealTo: 'hinted',
                    coachingFeedback:
                      '惜しい言い直し：相手は「ちゃんと数えていない」と言っていました。そこを拾わず「大変さ」を重ねて聞いたため、感覚的な答えのままです。「件数と割合」という数字の聞き方に切り替えるのが正解でした。',
                  },
                ],
              },
              {
                id: 'c0_t1_card_volume_bad',
                utterance:
                  'それって要するに、情シスの対応が追いついていないだけですよね？ 人が足りないなら、まず増員すれば解決する話では？',
                grade: 'bad',
                dialogueOverride:
                  'いえ、追いついていないというか…。対応はしているんですが、同じ質問が何度も来ること自体が負担でして。そこを決めつけられると、ちょっと話しづらいです。',
                expressionOverride: 'guarded',
                trustDeltaOverride: -12,
                coachingFeedback:
                  'NGの理由：数字を聞く前に原因を決めつけたため、相手には「担当者の努力不足」と責められたように響きました。まず件数と割合という事実を聞き、原因の議論はその後にしましょう。',
              },
            ],
          },
          reactions: {
            card_details: {
              playerQuestion:
                '最近あった『同じような問い合わせ』を1件、最初から順に教えていただけますか？ 多いものを挙げると、どんな内容でしょう？',
              dialogue:
                'たとえば昨日は「経費精算の申請方法」をSlackで聞かれて、マニュアルのURLを貼って返しました。多いのは経費精算・PC申請・VPN接続の3つですね。ただ、月に何件あるかまでは数えていません。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '良い初手です！代表例と、多い3ジャンル（経費・PC・VPN）という「中身」が見えました。ただし件数・割合という規模はまだ不明です。「数字・工数を聞く」を重ねると確定できます（中身→数字でも、数字→中身でもOK）。',
            },
            card_volume: {
              playerQuestion:
                '『同じような問い合わせ』とのことですが、月に何件ほど発生していて、全体のうちどれくらいを占めていますか？',
              dialogue:
                '先月ちょうど数えたんですが、問い合わせは月120件ほどで、そのうち7割くらいが同じような質問の繰り返しです。ただ、具体的に何の質問が多いのかは、まだ整理できていなくて…。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '良い初手です！月120件・7割という「規模」が掴めました。ただし何の質問が多いのか「中身」はまだ不明です。「中身・具体例を聞く」を重ねると確定できます（数字→中身でも、中身→数字でもOK）。',
            },
            c00_team_workflow: {
              playerQuestion:
                '普段、社員からSlackで質問が届いてから情シスで回答するまで、どんなやり取りを繰り返されていますか？',
              dialogue:
                '毎日Slackで「経費精算どうやるの？」「VPN繋がらない」「PC申請どこ？」の3種類にマニュアルURLを貼り返すだけで1日が終わってしまうんです…月120件の7割がこれですね。',
              expression: 'impressed',
              trustDelta: 10,
              revealTo: 'unlocked',
              feedbackTag: 'critical',
              cutInText: '真因を一撃特定！',
              coachingFeedback:
                'お見事！日々の対応フローを辿ったことで、「月120件の7割が定型3ジャンル」という真のボトルネックを鮮やかに特定できました！',
            },
            card_conditions: {
              playerQuestion: 'その問い合わせの件ですが、ご予算と期限はどれくらいを想定されていますか？',
              dialogue:
                'あ、予算や時期の話に飛びましたね…。すみません、今の話とは少し噛み合っていない気がして、ちょっと答えづらいです。',
              expression: 'guarded',
              trustDelta: -6,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：「問い合わせの中身」を話している場面で予算・期限を聞いてしまい噛み合いませんでした。まず「中身・具体例を聞く」か「数字・工数を聞く」で、何がどれくらい起きているかを掴もう！',
            },
            card_goal: {
              playerQuestion:
                '『同じような問い合わせ』を減らせたら、情シスとして最終的に何を実現したいのか、背景を教えていただけますか？',
              dialogue:
                'そうですね…今は情シス2名で対応に追われて、本来やりたいセキュリティ強化に手が回っていないんです。問い合わせ対応の時間を減らして、そっちに回したいというのが一番の狙いですね。',
              expression: 'neutral',
              trustDelta: 2,
              feedbackTag: 'partial',
              coachingFeedback:
                '筋の良い確認です！目的（本業に時間を回したい）は聞けました。ただ「同じような問い合わせ」自体の中身と規模は未確認です。目的の話は②「本来の業務」の発言で深掘りできるので、ここでは「中身・具体例」や「数字・工数」を先に当てよう！',
            },
            default_miss: {
              playerQuestion: '増えている問い合わせについて、別の観点から確認してもよろしいですか？',
              dialogue:
                'うーん、少しご質問の意図が掴みづらくて…。問い合わせが大変という話の途中だったので、どこからお答えすればよいか迷ってしまいますね。',
              expression: 'neutral',
              trustDelta: -4,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：「同じような問い合わせ」という中身・量が曖昧な言葉に別の視点を当ててしまいました。「中身・具体例を聞く」と「数字・工数を聞く」を組み合わせると、実態が確定します！',
            },
          },
          chainReactions: {
            card_volume: {
              playerQuestion:
                '先ほどの中身を踏まえて、月に何件ほどで、全体のどれくらいを占めていますか？',
              dialogue:
                'その3つ（経費精算・PC申請・VPN）が、月120件のうち約7割、84件ほどを占めています。まさに同じ質問の繰り返しですね。',
              expression: 'impressed',
              trustDelta: 8,
              revealTo: 'unlocked',
              feedbackTag: 'critical',
              cutInText: '中身×数字で真因確定！',
              coachingFeedback:
                'ナイスチェイン！「中身」の次に「数字」を当てて、月120件の7割が定型3ジャンルという真因（P-01）を確定しました。',
              comboTrigger: {
                group: 'discovery',
                apRefund: 1,
                bonusTrust: 4,
                label: '中身×数字チェイン！',
              },
            },
            card_details: {
              playerQuestion:
                '月120件の7割が同じ質問とのことですが、具体的にどんな内容が多いのか、最近の1件を教えていただけますか？',
              dialogue:
                '多いのは、経費精算の申請方法、PC申請の手順、VPNがつながらない、の3つです。昨日も経費精算のURLを貼って返したばかりで…月120件の7割、約84件がこの3ジャンルですね。',
              expression: 'impressed',
              trustDelta: 8,
              revealTo: 'unlocked',
              feedbackTag: 'critical',
              cutInText: '数字×中身で真因確定！',
              coachingFeedback:
                'ナイスチェイン！「数字」の次に「中身」を当てて、7割の正体（経費・PC・VPNの定型3ジャンル）を確定しました。順番を逆にしても同じ結果になります。',
              comboTrigger: {
                group: 'discovery',
                apRefund: 1,
                bonusTrust: 4,
                label: '数字×中身チェイン！',
              },
            },
          },
        },
        {
          id: 'c0_t2',
          phrase: '本来の業務に集中できない',
          panelId: 'c0_p_metric',
          effectiveCardIds: ['card_goal', 'card_volume'],
          partialCardIds: ['card_details'],
          badCardIds: ['c00_folder_check'],
          reactions: {
            card_volume: {
              playerQuestion:
                '本来の業務が回らないとのことですが、問い合わせ対応に月どれくらいの時間が取られているんでしょうか？',
              dialogue:
                '定型の問い合わせ対応だけで、情シス2名で月40時間ほどかかっています。ただ、それを減らして何をしたいか、どこまで減ればいいのか、はまだ整理できていなくて…。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '良い数値化です！「月40時間」という現状の大きさは掴めました。ただ、何のために減らすのか・どうなれば成功かは未確認です。「目的・成功条件を聞く」を重ねると、測れるKPIになります。',
            },
            card_goal: {
              playerQuestion:
                '今このタイミングで解決したい背景として、本来注力したい業務と、何がどうなれば成功と言えるかを教えていただけますか？',
              dialogue:
                '後回しになっている社内セキュリティ強化に時間を回したいんです。定型対応が今の半分くらいになれば、成功と言えると思います。ただ、今どれだけ時間を取られているか、正確な数字はまだ出していないんですよね…。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '良い確認です！守りたい成果（セキュリティ本業の時間）と成功の基準（半減）は聞けました。ただ、現状の工数という数字は未確認です。「数字・工数を聞く」を重ねるとKPIが確定します。「数字」は現状の大きさ、「目的」は守りたい成果、と役割が違います。',
            },
            card_details: {
              playerQuestion:
                '本来の業務というのは、具体的にどんな作業のことですか？ 最近、後回しになった例を教えてください。',
              dialogue:
                '先週は、定型の問い合わせ対応で半日つぶれてしまって、社内セキュリティ強化の作業が後回しになりました。そういうことが続いています。',
              expression: 'neutral',
              trustDelta: 2,
              feedbackTag: 'partial',
              coachingFeedback:
                '自然な確認です！困りごとの具体例（セキュリティ強化が後回し）は分かりました。ただ、時間の大きさも成功の基準もまだ数字になっていません。「数字・工数を聞く」と「目的・成功条件を聞く」で測れる形にしよう！',
            },
            c00_folder_check: {
              playerQuestion:
                '本来の業務に集中できないとのことですが、共有フォルダの中身を見せていただけますか？',
              dialogue:
                'あ、共有フォルダの話は次の話題ですね。ここではまず、うちが何に時間を取られて困っているかの背景からお伝えしたくて。',
              expression: 'guarded',
              trustDelta: -5,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：目的・困りごとの発言に「フォルダ・権限確認」を当ててしまいました。「本来の業務に集中できない」には、現状の大きさ（数字・工数）と守りたい成果（目的・成功条件）を確認するのが正攻法です！',
            },
            default_miss: {
              playerQuestion: '本来の業務について確認させてください。',
              dialogue:
                'ちょっと質問の意図が掴みづらかったかも…。要するに、問い合わせ対応に取られている工数を減らして本業に戻りたい、という背景なんです。',
              expression: 'neutral',
              trustDelta: -4,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：背景・目標を掘る場面で別の視点を当ててしまいました。「数字・工数を聞く」（現状の大きさ）と「目的・成功条件を聞く」（守りたい成果）を組み合わせると定量KPI（P-02）が解放されます！',
            },
          },
          chainReactions: {
            card_goal: {
              playerQuestion:
                '月40時間という現状を踏まえて、何がどうなれば成功と言えるのか、目指す姿を教えていただけますか？',
              dialogue:
                '情シス2名で月40時間かかっている定型対応を半分に減らして、月20時間を社内セキュリティ強化に回せれば、大成功です。',
              expression: 'impressed',
              trustDelta: 8,
              revealTo: 'unlocked',
              feedbackTag: 'critical',
              cutInText: '真のKPIを確定！',
              coachingFeedback:
                '完璧です！「数字」で現状（月40時間）を掴んだ上で「目的・成功条件」を聞き、半減してセキュリティ本業の時間を確保するという測れるKPI（P-02）を確定しました。',
              comboTrigger: {
                group: 'business',
                apRefund: 1,
                bonusTrust: 4,
                label: '数字×目的チェイン！',
              },
            },
            card_volume: {
              playerQuestion:
                'セキュリティ強化に回したいとのことですが、今は定型の問い合わせ対応にどれくらいの時間が取られていますか？',
              dialogue:
                '定型対応だけで、情シス2名で月40時間です。これを半減して月20時間浮かせられれば、後回しのセキュリティ強化に回せます。',
              expression: 'impressed',
              trustDelta: 8,
              revealTo: 'unlocked',
              feedbackTag: 'critical',
              cutInText: '目標数値をロック！',
              coachingFeedback:
                '良いチェイン！「目的・成功条件」で守りたい成果を掴んだ上で「数字・工数」を聞き、月40時間→半減（月20時間創出）という測れるKPI（P-02）を確定しました。',
              comboTrigger: {
                group: 'business',
                apRefund: 1,
                bonusTrust: 4,
                label: '目的×数字チェイン！',
              },
            },
          },
        },
      ],
    },
    {
      id: 'c0_s2',
      speakerId: 'c0_it_lead',
      topicLabel: '② 社内マニュアルと導入時期',
      text: '回答のもとになる社内マニュアルは共有フォルダにまとめてあります。あと、来月の新入社員ラッシュまでに小さくスタートしたいんですよね。',
      initiallyVisible: true,
      defaultExpression: 'neutral',
      targets: [
        {
          id: 'c0_t3',
          phrase: '共有フォルダにまとめてあります',
          panelId: 'c0_p_data_mine',
          effectiveCardIds: ['c00_folder_check'],
          partialCardIds: ['card_details', 'card_volume'],
          badCardIds: ['card_conditions'],
          questionChoices: {
            c00_folder_check: [
              {
                id: 'c0_t3_c00_folder_check_best',
                utterance:
                  'マニュアルの置き場所を教えてもらえますか。そのまま一緒にフォルダを開いて、一般社員に見せたくないファイルが混じっていないか見たいです。',
                grade: 'best',
                coachingFeedback:
                  'プロの聞き方：置き場所の確認から入り、その場で画面を一緒に見る「共同確認」に誘導しています。相手の記憶に頼らず現物で点検でき、責める形にもならないため、極秘PDFの混在をその場で発見し、公開用フォルダ分離を必須要件として一気に押さえられました。',
              },
              {
                id: 'c0_t3_c00_folder_check_ok',
                utterance:
                  'そのフォルダに置いてあるマニュアルですが、見られる人の範囲はちゃんと設定されていますか？ 全社員が見られる状態でしょうか？',
                grade: 'ok',
                dialogueOverride:
                  '一応、社員なら見られる設定のはずです。ただ、フォルダの中身がどうなっているかまでは、ちゃんと見たことがないですね…。',
                expressionOverride: 'neutral',
                trustDeltaOverride: -2,
                revealOverride: 'hinted',
                coachingFeedback:
                  '惜しい点：権限の有無は聞けましたが、「何が入っているか」の現物確認まで進めませんでした。「一緒に中身を開いて見せてもらえますか？」と添えると、混在ファイルの発見まで届きます。',
                recoveryChoices: [
                  {
                    id: 'c0_t3_rec_ok',
                    utterance:
                      '中身を見たことがないとのことなので、今ここで一緒にフォルダを開いてみませんか？ 一般社員に見せたくないファイルが混じっていないか、その場で確認したいです。',
                    isCorrect: true,
                    dialogue:
                      'そうですね、見たことがないのが不安でした。一緒に開いてみますね……あっ！！ 奥の階層に「人事評価基準」と「給与規程」のPDFが混ざっています！ このままRAGに繋いだら全社員がSlackで検索できてしまうので、公開OKなマニュアルだけの専用フォルダに分けて連携するのを必須要件にします！',
                    expression: 'sweating',
                    trustDelta: 2,
                    revealTo: 'unlocked',
                    coachingFeedback:
                      '🔄 軌道修正成功！：「フォルダの中身まで見たことがない」という相手の言葉を拾い、一緒に開く「共同確認」へ切り替えられました。極秘PDF混在（LM-01）を発見し、追加証言も出現しています。一発で聞けた場合ほどの信頼は得られませんが、リカバリーとして満点です。',
                  },
                  {
                    id: 'c0_t3_rec_miss',
                    utterance:
                      '権限設定はちゃんとされているんですよね？ 念のため、設定画面のスクリーンショットだけ後で送ってもらえますか？',
                    isCorrect: false,
                    dialogue:
                      '設定は社員なら見られるはずなので、問題ないと思います。スクリーンショットなら後で送りますが……中身がどうなっているかは、やっぱりよく分かりません。',
                    expression: 'neutral',
                    trustDelta: -3,
                    revealTo: 'hinted',
                    coachingFeedback:
                      '惜しい言い直し：相手が気にしていたのは設定ではなく「中身を見たことがない」点でした。設定画面の確認では現物が見えません。「一緒にフォルダを開いてもらえますか？」と中身の確認に踏み込むのが正解でした。',
                  },
                ],
              },
              {
                id: 'c0_t3_c00_folder_check_bad',
                utterance:
                  '共有フォルダ運用だと権限管理がずさんになりがちですが、御社も同じ状態になっていませんか？',
                grade: 'bad',
                dialogueOverride:
                  'ずさん、ですか…。一応ルールを決めて運用してきたつもりなんですが。そう言われると、こちらも少し身構えてしまいますね。',
                expressionOverride: 'guarded',
                trustDeltaOverride: -12,
                coachingFeedback:
                  'NGの理由：一般論で運用を否定する聞き方は、相手には「管理が甘いと責められた」と聞こえます。「置き場所を教えてください、一緒に中身を見てもいいですか」と協力の形で頼みましょう。',
              },
            ],
          },
          reactions: {
            c00_folder_check: {
              playerQuestion:
                'そのマニュアルがまとまっている共有フォルダですが、社内ドライブのどこにあって、他にどんなファイルが入っていますか？',
              dialogue:
                'Google Driveの『全社共有_規程マニュアル』フォルダで、閲覧権限は社員なら誰でも見られる設定です。一緒に開いてみますね……あっ！！ 奥の階層に「人事評価基準」と「給与規程」のPDFが混ざっています！ このままRAGに繋いだら全社員がSlackで検索できてしまうので、公開OKなマニュアルだけの専用フォルダに分けて連携するのを必須要件にします！',
              expression: 'sweating',
              trustDelta: 10,
              revealTo: 'unlocked',
              unlockStatementIds: ['c0_s4'],
              feedbackTag: 'landmine_hit',
              cutInText: '極秘PDF混在を発見！',
              coachingFeedback:
                'ナイスデータ確認！一緒にフォルダを開いたことで、極秘PDF混在という最大の地雷（LM-01）を発見し、公開用フォルダ分離を必須要件として一手で確定できました。追加証言（④）も出現しています。新しい証言には、さっきとは別の壁が潜んでいるかもしれません。',
            },
            card_conditions: {
              playerQuestion: 'その共有フォルダを整備する予算と期限はどれくらいですか？',
              dialogue:
                'うーん、フォルダ整備だけの予算や期限と聞かれるとピンとこなくて…。今は社内マニュアルの置き場の話をしていたところなんです。',
              expression: 'guarded',
              trustDelta: -5,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：「共有フォルダ」の発言には予算ではなく「共有フォルダ・権限確認」を当てるのがFDEの基本！予算・期限は「来月の新入社員ラッシュまで」に当てよう。',
            },
            card_details: {
              playerQuestion:
                '『共有フォルダにまとめてある』とのことですが、どんな構成で、どんな種類のマニュアルが入っていますか？',
              dialogue:
                'Google Driveの『全社共有_規程マニュアル』フォルダで、部署ごとにフォルダを分けて、経費精算やPC・VPNの手順書などを入れています。ただ、奥の階層までは最近ちゃんと見ていないので、閲覧権限の設定も含めて、安全かどうかまでは言い切れません。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '自然で良い確認です！置き場所と構成は見えました。ただ、混ざってはいけないファイルがないか・誰が見られる設定かは未確認です。「共有フォルダ・権限確認」で実物を一緒に開いて裏取りしよう！',
            },
            card_volume: {
              playerQuestion:
                '『共有フォルダにまとめてある』とのことですが、ファイルは何件くらい入っていますか？',
              dialogue:
                'PDFとWordが中心で、ざっと100ファイルくらいですね。更新日もバラバラで…。ただ、全部を見直したわけではないので、中に何が入っているかを正確には把握できていないかもしれません。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '自然で良い確認です！ファイル数の目安（約100件）は掴めました。ただ、見せてはいけないファイルが混ざっていないかは未確認です。「共有フォルダ・権限確認」で実物を点検して確定させよう！',
            },
            default_miss: {
              playerQuestion: '共有フォルダのマニュアルについて確認させてください。',
              dialogue:
                'マニュアル類は一応全部あのフォルダに入れてあるんですが、場所や中身のファイル構成まではまだ詳しくお話ししていませんでしたね。',
              expression: 'neutral',
              trustDelta: -4,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：「共有フォルダ」などデータの話題には、案件特化の「共有フォルダ・権限確認」を当てて保管場所と混在ファイルを点検するのが鉄則です！',
            },
          },
        },
        {
          id: 'c0_t4',
          phrase: '来月の新入社員ラッシュまで',
          panelId: 'c0_p_budget',
          effectiveCardIds: ['card_conditions'],
          partialCardIds: ['card_goal', 'card_volume', 'card_details'],
          badCardIds: ['c00_folder_check'],
          reactions: {
            card_conditions: {
              playerQuestion:
                '来月の新入社員受け入れまで正確に何週間ありますか？ また、初期フェーズの予算上限と、誰がいつ承認するのかも教えてください。',
              dialogue:
                '新入社員15名の入社までちょうど残り4週間です。予算は部門決裁で即断できる上限150万円まで確保してあります。承認は青山本部長の部門決裁で完結します。',
              expression: 'impressed',
              trustDelta: 8,
              revealTo: 'unlocked',
              feedbackTag: 'critical',
              cutInText: '期限＆予算をロック！',
              coachingFeedback:
                'バッチリ！「残り4週間・上限150万円・本部長決裁」という明確な実行条件を押さえたことで、無理のないMVPスコープが描けるようになりました！',
            },
            card_goal: {
              playerQuestion:
                '来月の新入社員ラッシュまでに間に合わせたい理由を教えていただけますか？',
              dialogue:
                '来月に15名まとめて入社するので、そのタイミングで一気に質問が爆発するんです。そこに合わせて動くものを出したいんですよね。',
              expression: 'neutral',
              trustDelta: 4,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '急ぐ背景は掴めました！具体的な残り週数と予算上限を確定するため、次は「予算・期限・承認を聞く」を当てよう。',
            },
            c00_folder_check: {
              playerQuestion: '新入社員ラッシュに向けて共有フォルダの中身を確認させてください。',
              dialogue:
                'あ、フォルダの件は後ほど確認するとして、今は来月の入社日に間に合うかどうかが気になっています。',
              expression: 'guarded',
              trustDelta: -5,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：スケジュール発言にフォルダ確認を当ててしまいました。期日やマイルストーンの話題には「予算・期限・承認を聞く」を当てると1手で確定します！',
            },
            card_volume: {
              playerQuestion:
                '『来月の新入社員ラッシュ』とのことですが、来月のいつ頃に、何名くらい入社される予定ですか？',
              dialogue:
                '来月の頭、1日に新入社員が15名ほど入る予定です。入社直後は貸与PCやアカウントの質問が一気に来そうなので、それまでに動かしたいんです。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '筋の良い確認です！入社時期と人数の目安は掴めました。さらに確定させるには『予算と期限』や『整理・合意形成』へ繋ごう！',
            },
            card_details: {
              playerQuestion:
                '『来月の新入社員ラッシュ』では、入社直後にどんな問い合わせが来そうか、去年の例などを教えていただけますか？',
              dialogue:
                '去年は、入社初週にPCの貸与手順とアカウント発行、VPNの設定の質問が集中しました。今年も同じように来ると思います。',
              expression: 'neutral',
              trustDelta: 2,
              feedbackTag: 'partial',
              coachingFeedback:
                '自然な確認です！入社直後に質問が集中する場面は見えました。ただ、何週間あって予算・承認はどうなのかは未確認です。「予算・期限・承認を聞く」で実行条件を確定しよう！',
            },
            default_miss: {
              playerQuestion: '新入社員ラッシュの時期について確認させてください。',
              dialogue:
                'すみません、そこは少し話題がズレたかもしれません。来月の入社日に向けた段取りの話だったので、もう少し具体的に伺えますか？',
              expression: 'neutral',
              trustDelta: -4,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：期日の話題にはストレートに「予算・期限・承認を聞く」を当てると残り週数と予算上限を1手で確定できます！',
            },
          },
          chainReactions: {
            card_align: {
              playerQuestion:
                '整理させてください。来月の新入社員15名の入社に合わせたいのは把握しましたが、具体的な残り週数と予算上限はまだ確認できていませんよね？',
              dialogue:
                'はい、来月15名の入社に間に合わせたいのはその通りです。詳しい残り期間や予算感については、まだお話ししていませんでしたね。',
              expression: 'neutral',
              trustDelta: 4,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '時期の整理はOKですが、未確認の「予算上限・残り週数」は整理だけでは確定しません！次は「予算・期限・承認を聞く」で具体的な数値制約を確定させよう！',
            },
            card_conditions: {
              playerQuestion:
                '新入社員15名の受け入れが急務とのことですので、正確な残り週数と初期フェーズの予算上限を確定させてください！',
              dialogue:
                'ちょうど残り4週間、初期MVPの部門決裁予算は上限150万円まで確保してあります！ 承認も青山本部長の部門決裁で完結します。これでスコープの枠組みがはっきりしましたね！',
              expression: 'impressed',
              trustDelta: 10,
              revealTo: 'unlocked',
              feedbackTag: 'critical',
              cutInText: '制約確定チェイン！',
              coachingFeedback:
                'ナイス2段階確認！背景の緊急度を押さえた上で「予算・期限・承認を聞く」へ繋ぎ、残り4週間・上限150万円を確実にロックしました！',
              comboTrigger: {
                group: 'constraint',
                apRefund: 1,
                bonusTrust: 4,
                label: '期限＆予算確定チェイン！',
              },
            },
          },
        },
      ],
    },
    {
      id: 'c0_s3',
      speakerId: 'c0_it_lead',
      topicLabel: '③ 将来やりたい自動化イメージ',
      text: '将来的にはチャットボットから自動でアカウント発行や申請承認までできたら便利そうですよね。まずは小さく始めたいとは思っていますが！',
      initiallyVisible: true,
      defaultExpression: 'neutral',
      targets: [
        {
          id: 'c0_t5',
          phrase: '自動でアカウント発行や申請承認',
          panelId: 'c0_p_scope_fit',
          effectiveCardIds: ['c00_scope_check'],
          partialCardIds: ['card_volume', 'card_goal'],
          badCardIds: ['c00_folder_check'],
          highRiskSafeCondition: {
            requiredHintedPanelIds: ['c0_p_root', 'c0_p_budget'],
          },
          unsafeReactions: {
            c00_scope_check: {
              playerQuestion:
                '自動アカウント発行や申請承認って本当に初回からやる必要ありますか？ 削るべきでは？',
              dialogue:
                'うーん、たしかに少し欲張りすぎたかもしれませんが…そもそも今どんな問い合わせが多くて、期限や予算がどうなっているのかを見てから範囲を決めませんか？',
              expression: 'sweating',
              trustDelta: -12,
              feedbackTag: 'miss',
              cutInText: '根拠を先に掴もう！',
              coachingFeedback:
                'ハイリスク技の大切な学び！「初回の自動化範囲を線引き」は、削る根拠が要ります。①の「同じような問い合わせ（P-01）」で実態を掴み、②の「来月の新入社員ラッシュ」で期限・予算（C-01）を押さえてから切ると、安全に大成功します！',
            },
          },
          questionChoices: {
            c00_scope_check: [
              {
                id: 'c0_t5_c00_scope_check_best',
                utterance:
                  '問い合わせの7割は定型3ジャンルで、期限は4週間・予算は150万円でしたよね。初回は、根拠リンク付きの回答は残して、自動アカウント発行と承認は対象外にしませんか？ その間の発行や承認は今まで通り情シスの手作業で運用して、問い合わせの傾向と運用が安定したら、フェーズ2で自動化を再検討する形でいかがでしょう？',
                grade: 'best',
                coachingFeedback:
                  'プロの聞き方：根拠（問い合わせの実態・期限・予算）を示したうえで、①残す価値（根拠リンク付き回答）、②初回の対象外（自動発行・承認）、③代替運用（当面は手作業）、④再検討条件（フェーズ2で安定後）をセットで提案しています。将来像を否定せず、決めるのは相手に委ねているので、納得感のある線引きになります。',
              },
              {
                id: 'c0_t5_c00_scope_check_ok',
                utterance:
                  '自動アカウント発行と承認は、初回は外しませんか？',
                grade: 'ok',
                dialogueOverride:
                  '外す、ですか…。確かに最初から全部は無理かもしれませんが、なぜ外すのか、外した間は誰がどう対応するのかが見えないので、もう少し一緒に考えさせてください。',
                expressionOverride: 'neutral',
                trustDeltaOverride: -3,
                revealOverride: 'hinted',
                coachingFeedback:
                  '惜しい点：外す方向は合っていますが、理由（問い合わせの実態・期限）も、外した間の代替運用も、再検討の条件も示さず、「外しませんか？」だけになりました。相手には判断材料がなく、宿題を返されたように映ります。理由・代替運用・再検討条件を添えるとベストです。',
                recoveryChoices: [
                  {
                    id: 'c0_t5_rec_ok',
                    utterance:
                      '理由がお伝えできていませんでした。問い合わせの7割は定型3ジャンルで、期限は4週間です。初回は根拠リンク付きの回答だけ残し、自動発行と承認は当面手作業にして、安定したらフェーズ2で再検討する形ではいかがでしょう？',
                    isCorrect: true,
                    dialogue:
                      'なるほど、理由と、外した間の回し方、見直しの時期まで見えました。それなら納得です。初回は根拠リンク付き回答（参照専用）に絞って、発行や承認は当面手作業。運用が安定したらフェーズ2で再検討、という整理でいきましょう。',
                    expression: 'neutral',
                    trustDelta: 1,
                    revealTo: 'unlocked',
                    coachingFeedback:
                      '🔄 軌道修正成功！：「なぜ外すのか、外した間は誰がどう対応するのかが見えない」という相手の引っかかりを拾い、理由・代替運用・再検討条件をそろえて言い直せました。スコープは確定します。一発で提案できた場合ほどの信頼は得られませんが、立て直しは見事です。',
                  },
                  {
                    id: 'c0_t5_rec_miss',
                    utterance:
                      'なるほど、不安なのは分かります。ただ初回から全部入れるのは難しいので、まずは自動発行と承認を外す方向で決めてしまいませんか？',
                    isCorrect: false,
                    dialogue:
                      '決めてしまう、ですか……。外す理由も、その間の回し方も、まだ伺えていないので、このままだと決めにくいです。',
                    expression: 'guarded',
                    trustDelta: -3,
                    revealTo: 'hinted',
                    coachingFeedback:
                      '惜しい言い直し：相手は「理由」「外した間の対応」「見直しの時期」が見えないと言っていました。そこに答えず、結論を急いだため、さらに判断材料が足りない状態です。理由・代替運用・再検討条件を添えるのが正解でした。',
                  },
                ],
              },
              {
                id: 'c0_t5_c00_scope_check_bad',
                utterance:
                  '自動アカウント発行はセキュリティ的に危ないので、承認の自動化も含めて、将来もやらない前提で全部やめましょう。',
                grade: 'bad',
                dialogueOverride:
                  '全部やめる、ですか？ いきなり言われても…。こちらも将来的にやりたい理由があって話しているので、根拠もなく頭ごなしに否定されるのは困ります。',
                expressionOverride: 'guarded',
                trustDeltaOverride: -13,
                coachingFeedback:
                  'NGの理由：根拠を示さないまま、相手の将来構想を一方的に否定し、結論を先に突きつけています。相手には「話を聞いてもらえていない」と映ります。「初回は絞り、将来は条件が揃えば再検討」と将来像を残した提案にしましょう。',
              },
            ],
          },
          reactions: {
            c00_scope_check: {
              playerQuestion:
                '問い合わせの7割は定型のマニュアル案内で、期限は4週間・予算は150万円と分かりました。初回は根拠リンク付き回答を残し、自動承認とアカウント発行は初回の対象外に。その間は今まで通り手作業で運用し、安定したらフェーズ2で再検討する形が安全＆確実では？',
              dialogue:
                'なるほど、その通りですね！ 自動実行まで入れると基幹の権限連携が必要になって、来月の入社には間に合いません。初回は「根拠リンク付き回答（参照専用）」に絞って、発行や承認は当面これまで通り手作業。運用が安定したらフェーズ2で自動化を再検討する、という整理が一番現実的ですね！',
              expression: 'impressed',
              trustDelta: 10,
              revealTo: 'unlocked',
              feedbackTag: 'critical',
              cutInText: 'スコープ見極め大成功！',
              coachingFeedback:
                '素晴らしい！問い合わせ実態（P-01）と期限・予算（C-01）を根拠に、残す価値・初回の対象外（Non-Goals）・代替運用・再検討条件をセットで合意し、MVPの安全スコープを確定しました！',
            },
            card_volume: {
              playerQuestion:
                '自動アカウント発行や申請承認は、今どれくらいの頻度・件数で発生していて、来月の初回リリースから自動化したい割合はどれくらいですか？',
              dialogue:
                '件数でいうと月に数件程度なので、今は手作業でも回っています。あくまで将来の理想ですね。正直、初回はSlackで該当マニュアルのリンク付きで答えてくれるだけでも、かなり助かります。',
              expression: 'neutral',
              trustDelta: 4,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '良い切り分け！自動実行は初回必須ではないと分かりました。ここで業務根拠（P-01）を握って「初回の自動化範囲を線引き」を切ると高報酬チェインで確定できます！',
            },
            c00_folder_check: {
              playerQuestion: '自動アカウント発行の件ですが、共有フォルダの中身を確認させてください。',
              dialogue:
                'あ、自動アカウント発行はマニュアルフォルダじゃなく基幹権限の話ですね。スコープをどう絞るかの方を相談したいです。',
              expression: 'guarded',
              trustDelta: -5,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：機能スコープの話題にフォルダ確認を当ててしまいました。「初回の自動化範囲を線引き」か「数字・工数を聞く」で初回必須かどうかを切り分けよう！',
            },
            card_goal: {
              playerQuestion:
                '『自動でアカウント発行や申請承認』まで入れたい、一番の狙いは何でしょうか？',
              dialogue:
                '申請のたびに情シスが手を動かしているので、そこまで自動でできたら楽だなと思ったんです。ただ、まずは小さく始めたいので、必須というより将来の理想というイメージですね。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '筋の良い確認です！自動化は将来の理想という温度感が見えてきました。さらに確定させるには『初回の自動化範囲を線引き』や『整理・合意形成』へ繋ごう！',
            },
            default_miss: {
              playerQuestion: '自動アカウント発行や申請承認について確認させてください。',
              dialogue:
                'あくまで将来像なので、今回の初回リリースでどこまでやるか・やらないかをはっきり線引きしておきたいんですよね。',
              expression: 'neutral',
              trustDelta: -4,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：機能の盛りすぎを抑える場面です。問い合わせ根拠（P-01）を握った上で「初回の自動化範囲を線引き」を切るか、「数字・工数を聞く」→「整理・合意形成」で絞ろう！',
            },
          },
          chainReactions: {
            card_align: {
              playerQuestion:
                '整理させてください。将来像は残しつつ、初回は自動実行を外して『Slackで根拠リンク付き回答（参照専用）』に絞る方向、という理解で合っていますか？',
              dialogue:
                'ええ、方向性としてはその理解で合っています。ただ、外した間に発行や承認を誰がどう回すのか、いつ見直すのかは、まだ決まっていませんね。',
              expression: 'neutral',
              trustDelta: 3,
              feedbackTag: 'partial',
              coachingFeedback:
                '方向性の整理はできましたが、合意を握るには「残す価値・初回の対象外・代替運用・再検討条件」が揃っている必要があります。整理だけでは確定しません。問い合わせ実態と期限・予算を根拠に「初回の自動化範囲を線引き」で、4点をセットで提案しよう！',
            },
            c00_scope_check: {
              playerQuestion:
                '初回はマニュアル案内への回答だけでも十分に効果が見込めます。自動実行はスコープ外にして、参照専用の根拠リンク付き回答へ集中しましょう！',
              dialogue:
                'スッキリ割り切れました！ 参照専用の根拠リンク付き回答に絞れば、開発もセキュリティ審査もぐっと軽くなりそうですね！',
              expression: 'impressed',
              trustDelta: 14,
              revealTo: 'unlocked',
              feedbackTag: 'critical',
              cutInText: 'MVP線引きチェイン！',
              coachingFeedback:
                '鮮やかなハイリスク・チェイン大成功！根拠を持って過剰機能を削ぎ落とし、AP返却＋大幅な信頼UPを勝ち取りました！',
              comboTrigger: {
                group: 'tech',
                apRefund: 1,
                bonusTrust: 5,
                label: 'MVP安全設計チェイン！',
              },
            },
          },
        },
      ],
    },
    // 追加証言①（c0_t3 から出現）
    {
      id: 'c0_s4',
      speakerId: 'c0_it_lead',
      topicLabel: '④ フォルダ分離の進め方（追加証言）',
      text: '極秘PDFが見つかったのは大助かりなんですが……実はそのフォルダは人事部の中村さん管轄で、情シスだけでは勝手に動かせないんです。権限分離と承認だけで2週間くらいかかりそうで、来月の新入社員ラッシュまでに全部は厳しいかも…',
      initiallyVisible: false,
      defaultExpression: 'sweating',
      targets: [
        {
          id: 'c0_t6',
          phrase: '権限分離と承認だけで2週間',
          panelId: 'c0_p_scope_fit',
          effectiveCardIds: ['c00_scope_check'],
          partialCardIds: ['card_conditions', 'card_volume'],
          badCardIds: ['c00_folder_check', 'card_align'],
          highRiskSafeCondition: {
            requiredHintedPanelIds: ['c0_p_root', 'c0_p_budget'],
          },
          unsafeReactions: {
            c00_scope_check: {
              playerQuestion:
                '分離に2週間かかるなら、初回の範囲はもっと削るべきではないですか？',
              dialogue:
                'うーん、削る方向なのは分かるんですが……そもそも今どんな問い合わせが多くて、期限や予算がどうなっているのかを見てから、何を残すか決めませんか？',
              expression: 'sweating',
              trustDelta: -12,
              feedbackTag: 'miss',
              cutInText: '根拠を先に掴もう！',
              coachingFeedback:
                'ハイリスク技の大切な学び！「初回の自動化範囲を線引き」は、問い合わせ実態（P-01）と期限・予算（C-01）という根拠を握ってから切ると安全に決まります。まず①の「同じような問い合わせ」と②の「来月の新入社員ラッシュ」を押さえましょう。',
            },
          },
          questionChoices: {
            c00_scope_check: [
              {
                id: 'c0_t6_c00_scope_check_best',
                utterance:
                  '分離と承認で2週間かかるなら、残りは約2週間ですよね。問い合わせの7割は定型3ジャンルなので、初回は根拠リンク付きの回答だけを残して、自動実行は対象外にしませんか？ 発行や承認は当面手作業で回して、人事部の承認と分離が済んで運用が安定したら、フェーズ2で再検討する形で、来月の入社には間に合いそうですか？',
                grade: 'best',
                coachingFeedback:
                  'プロの聞き方：2週間という制約を受け止めたうえで、①残す価値（根拠リンク付き回答）、②初回の対象外（自動実行）、③代替運用（当面は手作業）、④再検討条件（承認・分離が済み、運用が安定したらフェーズ2）をセットで確認しています。問い合わせ実態（定型が中心）を根拠にしているので、削る提案が否定ではなく現実的な線引きとして伝わります。',
              },
              {
                id: 'c0_t6_c00_scope_check_ok',
                utterance:
                  '2週間も取られるなら、初回の自動実行は外しませんか？',
                grade: 'ok',
                dialogueOverride:
                  '確かに全部は無理そうですね……。ただ、なぜ外すのか、外した間はどう回すのか、いつ見直すのかが見えていないので、もう少し具体的に考えさせてください。',
                expressionOverride: 'neutral',
                trustDeltaOverride: -2,
                revealOverride: 'hinted',
                coachingFeedback:
                  '惜しい点：絞る方向は合っていますが、理由・代替運用・再検討条件がなく、「外しませんか？」だけになりました。相手に宿題を返しただけです。「根拠リンク付き回答は残し、自動実行は後回し。当面は手作業で、承認が済んだらフェーズ2で再検討」と具体案を添えるとベストです。',
                recoveryChoices: [
                  {
                    id: 'c0_t6_rec_ok',
                    utterance:
                      '具体案をお伝えします。問い合わせの7割は定型なので、初回は根拠リンク付きの回答だけ残し、自動実行は後回しにします。発行や承認は当面手作業で、承認と分離が済んで安定したらフェーズ2で再検討する形で、来月の入社には間に合いそうですか？',
                    isCorrect: true,
                    dialogue:
                      'なるほど、残す物と後回しにする物、その間の回し方と見直しの時期まで見えました。その線引きなら現実的で、来月の入社にも間に合いそうです。初回は参照専用の回答に絞って進めましょう。',
                    expression: 'neutral',
                    trustDelta: 1,
                    revealTo: 'unlocked',
                    coachingFeedback:
                      '🔄 軌道修正成功！：「なぜ外すのか、外した間はどう回すのか、いつ見直すのか」という相手の引っかかりに、残す物・代替運用・再検討条件で答えられました。スコープは確定します。一発で提案できた場合ほどの信頼は得られませんが、立て直しは見事です。',
                  },
                  {
                    id: 'c0_t6_rec_miss',
                    utterance:
                      '2週間は長いですよね。分離の作業をもっと急いでもらって、全部入れる方向でなんとか間に合わせられませんか？',
                    isCorrect: false,
                    dialogue:
                      '急ぐと言われても、2週間は権限分離に必要な作業量なので難しいです……。外す範囲や見直しの時期をどうするか、という話だったと思うのですが。',
                    expression: 'guarded',
                    trustDelta: -3,
                    revealTo: 'hinted',
                    coachingFeedback:
                      '惜しい言い直し：相手が求めていたのは「何を外し、外した間どう回し、いつ見直すか」の具体案でした。作業を急がせる方向に逸れたため、むしろ現実から遠ざかっています。残す物・後回しにする物・再検討条件を示すのが正解でした。',
                  },
                ],
              },
              {
                id: 'c0_t6_c00_scope_check_bad',
                utterance:
                  '2週間もかかる権限分離は、人事部に頼らず情シスだけで先に進めてしまいましょう。それなら間に合います。',
                grade: 'bad',
                dialogueOverride:
                  'えっ、人事部の承認を飛ばすということですか？ それは困ります。中村さんにも説明できませんし、そんな進め方には賛成できません。',
                expressionOverride: 'guarded',
                trustDeltaOverride: -13,
                coachingFeedback:
                  'NGの理由：期限を守るために、必要な承認プロセスを飛ばす提案になっています。根拠も示さず進め方を一方的に決めるのではなく、機密に関わる権限は、範囲を絞って正規の手順で進めるのが鉄則です。',
              },
            ],
          },
          reactions: {
            c00_scope_check: {
              playerQuestion:
                '権限分離と承認で2週間かかるなら、初回は参照専用の根拠リンク付き回答に絞り、自動実行は次のフェーズに回す方向でいかがでしょうか？',
              dialogue:
                'なるほど、その線引きなら現実的ですね！ 分離の2週間を使いつつ、初回は根拠リンク付き回答（参照専用）に絞れば、来月の入社にも間に合いそうです。発行や承認は当面手作業で、分離と承認が済んで安定したらフェーズ2で自動実行を再検討しましょう！',
              expression: 'impressed',
              trustDelta: 10,
              revealTo: 'unlocked',
              feedbackTag: 'critical',
              cutInText: '2週間の壁を線引きで突破！',
              coachingFeedback:
                '見事な切り返し！フォルダの話が終わった後に現れた「2週間かかる」という別の壁に、同じ確認を重ねず、問い合わせ実態（P-01）を根拠にした「初回の自動化範囲を線引き」を当てて、初回MVPのスコープ（P-03）を確定できました。',
            },
            card_conditions: {
              playerQuestion:
                '分離に2週間かかると、来月の入社までの残り期間や予算にどれくらい響きそうですか？',
              dialogue:
                '4週間のうち2週間が分離で消えるので、残りは2週間くらいですね。予算も分離の作業に取られますし、初回に全部入れるのは厳しそうです。何を残すかを決めないといけませんね。',
              expression: 'sweating',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '筋の良い確認です！分離で時間と予算が圧迫される状況は見えてきました。さらに確定させるには、問い合わせ実態を根拠に「初回の自動化範囲を線引き」で、初回に何を残すかを決めよう！',
            },
            card_volume: {
              playerQuestion:
                '分離に2週間かかるとのことですが、その作業は何件のファイルが対象で、何がいちばん時間を取りそうですか？',
              dialogue:
                '対象は100ファイルくらいで、時間がかかるのはファイルの仕分けよりも、人事部の承認とアクセス権限の設定ですね。そこは情シスだけでは動かせません。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '事実確認としては悪くありません。ただ、ボトルネックが承認と権限設定だとわかった今は、2週間をどう吸収するか、初回に何を残すかを決める段階です。',
            },
            card_details: {
              playerQuestion:
                '権限分離と承認に2週間かかるとのことですが、具体的にどんな手順で進めるのか、教えていただけますか？',
              dialogue:
                'まず人事部の中村さんに対象ファイルを確認してもらって、承認をもらってから、公開用フォルダに分けてアクセス権限を設定します。この承認待ちがいちばん読めないんです。',
              expression: 'neutral',
              trustDelta: 2,
              feedbackTag: 'partial',
              coachingFeedback:
                '自然な確認です！分離の手順と、承認待ちが読めないという不安は分かりました。次は、2週間を前提に初回に何を残すかを、根拠をもとに「初回の自動化範囲を線引き」で決める段階です。',
            },
            c00_folder_check: {
              playerQuestion:
                '分離の件ですが、もう一度フォルダの中身を確認させてください。',
              dialogue:
                'フォルダの中身は先ほど一緒に確認済みですよね。今は、権限分離にかかる2週間をどう吸収するかの話をしたいです。',
              expression: 'guarded',
              trustDelta: -4,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：フォルダの中身はもう確認済みで、新しい情報は出ません。同じカードを重ねるのではなく、次の壁（2週間という制約）に合ったカードで、初回に何を残すかを考えよう！',
            },
            card_align: {
              playerQuestion:
                'ここまでの内容を整理して、分離を前提に進める形で合意してよろしいでしょうか？',
              dialogue:
                'いや、分離に2週間かかる前提で、どこまで初回に間に合わせるのか、予算や期限がどうなるのかがまだ整理できていないので、今まとめるのは早計です。',
              expression: 'guarded',
              trustDelta: -4,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：「整理・合意形成」は、論点が出そろってから使う締めの一手です。2週間をどう吸収するか、初回に何を残すかがまだ決まっていない段階でまとめると、早計に聞こえます。先に範囲や期限を詰めよう！',
            },
            card_goal: {
              playerQuestion:
                '分離を急ぐ背景や目的を、もう一度確認させてください。',
              dialogue:
                '目的はもう共有できているので大丈夫です。今は2週間という期間の使い方を考えたいですね。',
              expression: 'neutral',
              trustDelta: -3,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：背景や目的は既に共有済みです。新しい壁は「2週間という期間をどう吸収するか」なので、範囲や期限に関わるカードで確認しよう！',
            },
            default_miss: {
              playerQuestion: '権限分離にかかる期間について確認させてください。',
              dialogue:
                '分離に2週間かかるので、初回にどこまで入れるのかを一緒に決めたいんです。その点をもう少し詰めてもらえますか。',
              expression: 'neutral',
              trustDelta: -4,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：2週間という制約に対して、範囲や期限を決める場面です。「初回の自動化範囲を線引き」や「予算・期限・承認を聞く」で、初回に何を残すかを確認しよう！',
            },
          },
          chainReactions: {
            c00_scope_check: {
              playerQuestion:
                '残りが2週間なら、初回は自動実行を外し、参照専用の根拠リンク付き回答に集中しましょう。分離は並行して進めます。',
              dialogue:
                'それなら間に合いそうです！ 自動実行はフェーズ2へ回して、参照専用の回答に集中します。人事部の承認も並行して進めますね。',
              expression: 'impressed',
              trustDelta: 12,
              revealTo: 'unlocked',
              feedbackTag: 'critical',
              cutInText: '制約から線引きへ！',
              coachingFeedback:
                '期限・予算への影響を押さえてから範囲を絞る、鮮やかな2段階チェインです！制約を確認してから線引きを提案したので、納得感のある合意になりました。',
              comboTrigger: {
                group: 'tech',
                apRefund: 1,
                bonusTrust: 5,
                label: '制約から線引きチェイン！',
              },
            },
          },
        },
      ],
    },
  ],
  globalCardActions: [
    {
      cardId: 'card_align',
      oncePerStage: true,
      reaction: {
        playerQuestion:
          'ここまでお聞きした重要な事実を一度整理させてください。認識を揃えたうえで、初回の期限内で確実に喜ばれる構成へ絞り込みましょう！',
        dialogue:
          'すごく整理が早くて助かります！ 認識バッチリ合っていますよ。この調子で残りの確認も進めていきましょう！',
        speakerId: 'c0_it_lead',
        expression: 'impressed',
        trustDelta: 12,
        feedbackTag: 'rapport',
        cutInText: '中間サマリー成功！',
        coachingFeedback:
          '節目の中間サマリー大成功！新発見が2件以上溜まったタイミングで整理を挟むと、相手の信頼度が一気に高まります！',
      },
    },
  ],
  proposalChapters: [
    {
      slotId: 'approach',
      chapterNumber: 1,
      label: '第1章：AIの役割と安全範囲',
      promptQuestion: '初回4週間で、チャットボットにどこまで任せる？',
      options: [
        {
          id: 'c0_opt_app_risky',
          chapterId: 'approach',
          title: '自動アカウント発行＆申請承認まで一括AI化',
          summary:
            '問い合わせ回答だけでなく、アカウント作成や申請の自動承認まで一気に行うフル機能の自律ボットを最初から開発する案。',
          requiredPanelIds: [],
          grade: 'risky',
          tagline: 'フル自動化アプローチ',
          merit:
            '問い合わせ回答からアカウント発行・申請承認まで丸ごと自動化でき、情シスの手作業を一気にゼロへ近づけられる。',
          assumption:
            '基幹システムとの権限連携を期間・予算内に実装でき、対象操作の限定や承認・取消・監査の仕組みを用意できること。',
          tradeoff: { speed: 2, impact: 3, safety: 1 },
          score: 10,
          persuasionStars: 1,
          riskNote:
            '基幹権限連携と誤承認リスクで4週間・150万円を大幅超過するリスクあり！',
        },
        {
          id: 'c0_opt_app_acc',
          chapterId: 'approach',
          title: '定型3ジャンル（月120件の7割）に絞ったFAQボット',
          summary:
            '問い合わせの7割を占める「経費精算・PC申請・VPN手順」の3ジャンルに対象を絞って回答精度を高める堅実案。',
          requiredPanelIds: ['c0_p_root'],
          grade: 'accepted',
          tagline: '対象絞り込みアプローチ',
          merit:
            '問い合わせの大半を占める定型ジャンルに集中するため、回答精度を上げやすく短期間で形にできる。',
          assumption:
            '問い合わせが少数ジャンルに偏っており、残りの問い合わせは当面これまで通り人が対応し続けられること。',
          tradeoff: { speed: 3, impact: 1, safety: 3 },
          score: 24,
          persuasionStars: 3,
          evidenceBadge: '根拠: P-01（定型3ジャンル）',
        },
        {
          id: 'c0_opt_app_best',
          chapterId: 'approach',
          title: '定型3ジャンル特化×Slack根拠リンク付き回答ボット（自動実行なし）',
          summary:
            '月120件の7割を占める3ジャンルに特化し、自動実行は初回スコープ外に。Slack上でマニュアル根拠リンク付き回答（参照専用）を返す安全＆即効MVP！',
          requiredPanelIds: ['c0_p_root', 'c0_p_scope_fit'],
          grade: 'best',
          tagline: '参照専用×根拠提示アプローチ',
          merit:
            'Slack上でマニュアルの根拠リンク付き回答が返るので、現場がその場で裏取りでき、使い始めの心理的ハードルが低い。',
          assumption:
            '初回は自動実行を持たせず参照に徹する方針が受け入れられ、回答対象を定型ジャンルに絞れること。',
          tradeoff: { speed: 2, impact: 2, safety: 3 },
          score: 35,
          persuasionStars: 5,
          evidenceBadge: '根拠: P-01 + P-03',
          targetObjectionSpeaker: '青山本部長の反論に特効！',
        },
      ],
    },
    {
      slotId: 'security',
      chapterNumber: 2,
      label: '第2章：データ連携とアクセス権限',
      promptQuestion: '共有フォルダの社内マニュアルをどう安全にAIへ繋ぐ？',
      options: [
        {
          id: 'c0_opt_sec_risky',
          chapterId: 'security',
          title: '社内共有フォルダを丸ごとそのままRAG取り込み',
          summary:
            '手間を省くため、既存の『全社共有_規程マニュアル』フォルダ配下の全ファイルをそのままAI検索対象へ取り込む案。',
          requiredPanelIds: [],
          grade: 'risky',
          tagline: 'フォルダ丸ごと連携アプローチ',
          merit:
            'フォルダの整理作業が不要で、最短日数で全社のマニュアルをAIから検索できるようになる。',
          assumption:
            '共有フォルダの中身がすべて全社員に公開してよい資料で、閲覧権限を区別する必要がないこと。',
          tradeoff: { speed: 3, impact: 3, safety: 1 },
          score: 10,
          persuasionStars: 1,
          riskNote:
            '混在している「人事評価・給与規程」PDFが全社員のSlackに流出する重大インシデントリスク！',
        },
        {
          id: 'c0_opt_sec_acc',
          chapterId: 'security',
          title: '4週間・150万円以内で動かす小規模パイロット構成',
          summary:
            '来月の新入社員受け入れ（残り4週間）と予算上限150万円を厳守し、情シス検証環境でまず小さく稼働させる案。',
          requiredPanelIds: ['c0_p_budget'],
          grade: 'accepted',
          tagline: '小規模パイロットアプローチ',
          merit:
            '予算と期限の枠内で情シス検証環境から動かすため、リスクを小さく抑えて検証を始められる。',
          assumption:
            '納期（4週間）と予算（150万円）が動かせない制約であり、フォルダ内データの扱いは別途確認されること。',
          tradeoff: { speed: 2, impact: 1, safety: 3 },
          score: 24,
          persuasionStars: 3,
          evidenceBadge: '根拠: C-01（4週間・150万円）',
        },
        {
          id: 'c0_opt_sec_best',
          chapterId: 'security',
          title: '公開マニュアル専用フォルダ分離（人事・給与PDF除外）×4週間150万円MVP',
          summary:
            '混在していた人事評価・給与規程PDFを完全除外し、公開OKマニュアル専用フォルダのみをRAG連携！ 4週間・150万円以内で安全に本番稼働させる鉄壁案。',
          requiredPanelIds: ['c0_p_data_mine', 'c0_p_budget'],
          grade: 'best',
          tagline: 'データ分離アプローチ',
          merit:
            '検索対象を公開OKの資料だけに限定するので、混在PDFが検索結果に出るリスクを避けて本番利用へ進められる（分離後の権限確認と検索テストが前提）。',
          assumption:
            '共有フォルダに混在する機密ファイルを洗い出して分離でき、その作業が4週間・150万円に収まること。',
          tradeoff: { speed: 2, impact: 3, safety: 2 },
          score: 35,
          persuasionStars: 5,
          evidenceBadge: '根拠: LM-01 + C-01',
          targetObjectionSpeaker: '中村人事マネージャーの反論に特効！',
        },
      ],
    },
    {
      slotId: 'kpi',
      chapterNumber: 3,
      label: '第3章：成果測定（KPI）と展開計画',
      promptQuestion: '150万円の投資が「大成功だった」とどう証明する？',
      options: [
        {
          id: 'c0_opt_kpi_risky',
          chapterId: 'kpi',
          title: '「社員が便利になればOK」の定性目標で導入',
          summary:
            '細かい目標数値は決めず、導入後の社員アンケートで好評なら継続利用を判断するゆるやかな運用案。',
          requiredPanelIds: [],
          grade: 'risky',
          tagline: '体感満足重視アプローチ',
          merit:
            '数値目標に縛られず現場の使いやすさを優先でき、導入後も柔軟に改善を続けられる。',
          assumption:
            '承認者が数字の裏付けなしでも、社員アンケートの好評だけで継続投資を判断してくれること。',
          tradeoff: { speed: 3, impact: 1, safety: 3 },
          score: 10,
          persuasionStars: 1,
          riskNote:
            '投資対効果（ROI）を数字で示せず、本部長の決裁や次フェーズ予算が通りにくいリスクあり！',
        },
        {
          id: 'c0_opt_kpi_acc',
          chapterId: 'kpi',
          title: '新入社員オンボーディング時期に合わせた段階公開',
          summary:
            '残り4週間後の新入社員15名受け入れ日に合わせて公開し、入社初週の問い合わせ減少を観察する案。',
          requiredPanelIds: ['c0_p_budget'],
          grade: 'accepted',
          tagline: '時期連動アプローチ',
          merit:
            '新入社員15名の受け入れ日に合わせるため、使われる場面が明確で現場にも説明しやすい。',
          assumption:
            '入社初週の問い合わせ減少という結果が、投資対効果として決裁者に十分伝わること。',
          tradeoff: { speed: 3, impact: 2, safety: 2 },
          score: 24,
          persuasionStars: 3,
          evidenceBadge: '根拠: C-01（受け入れ時期）',
        },
        {
          id: 'c0_opt_kpi_best',
          chapterId: 'kpi',
          title: '情シス定型対応（月40時間）半減をKPIに、新入社員受け入れで効果実証',
          summary:
            '定型対応工数（月40時間）の50%削減によるセキュリティ本業時間創出を明確なKPIに据え、4週間後の新入社員15名オンボーディングで即ROIを実証する案！',
          requiredPanelIds: ['c0_p_metric', 'c0_p_budget'],
          grade: 'best',
          tagline: '工数削減KPIアプローチ',
          merit:
            '情シスの定型対応工数という具体的な数字でROIを示せ、予算承認に必要な説明材料が揃う。',
          assumption:
            '情シスが本当に狙っている成果（定型対応を減らして本業の時間を確保する）を把握し、4週間で計測できること。',
          tradeoff: { speed: 2, impact: 3, safety: 2 },
          score: 35,
          persuasionStars: 5,
          evidenceBadge: '根拠: P-02 + C-01',
          targetObjectionSpeaker: '青山本部長のROI質問に特効！',
        },
      ],
    },
  ],
  synergies: [
    {
      id: 'c0_syn_safe_faq',
      requiredOptionIds: ['c0_opt_app_best', 'c0_opt_sec_best'],
      bonusScore: 15,
      label: '安全第一・権限分離FAQ設計',
      description:
        '自動実行を外した参照専用ボット×公開専用フォルダ分離で、セキュリティと即効性を完璧に両立！',
    },
    {
      id: 'c0_syn_roi_mvp',
      requiredOptionIds: ['c0_opt_app_best', 'c0_opt_kpi_best'],
      bonusScore: 15,
      label: '4週間・工数半減MVP設計',
      description:
        '問い合わせの7割（定型3ジャンル）へ一点集中することで、月40時間半減のROIを最速で達成！',
    },
    {
      id: 'c0_syn_perfect_debut',
      requiredOptionIds: ['c0_opt_app_best', 'c0_opt_sec_best', 'c0_opt_kpi_best'],
      bonusScore: 15,
      label: 'FDEデビュー・パーフェクト提案！',
      description:
        '課題・権限ガード・ROIの3拍子が完全に揃ったお手本提案デッキ！ 次の難案件へ進む準備は万端！',
    },
  ],
  objections: [
    {
      id: 'c0_obj1',
      order: 1,
      speakerId: 'c0_hr_mgr',
      argument:
        'ちょっと待ってくれ！ 共有フォルダをAIに繋ぐと聞いたが、あのフォルダには人事評価や給与規程のファイルも入っているんだぞ！ 全社員に漏れたらどうするんだ！？',
      weaknessHint:
        '共有フォルダの中身を事前確認して見つけた「機密ファイル混在＆分離対策（LM-01）」の証拠を突きつけよう！',
      counterPanelIds: ['c0_p_data_mine'],
      requiredEvidenceCount: 1,
      successCutIn: '事前確認済み！ 権限分離で完全防御！',
      successDialogue:
        'おおっ、もう事前に気づいて公開マニュアル専用フォルダへ分離する設計にしていたのか！ それなら人事総務としても全面的に安心して承認できるよ！',
      failDialogue:
        'なんだ、フォルダの中身を確認していなかったのか！？ 給与規程が漏れるリスクがあるうちは絶対に許可できないぞ！',
      successCoaching:
        '決裁者が本当に恐れていたのは「便利さ」ではなく「人事・給与情報が全社員に流れる事故」。LM-01で見つけた機密ファイルの混在と、公開マニュアル専用フォルダへ分離する対策を、懸念の言葉にそのまま答える形で返せたのが勝因です。FDEは機能の説明より先に、相手の最悪シナリオを潰す事実を出しましょう。',
      failCoaching:
        '人事総務部長の懸念は精度でもコストでもなく「人事評価・給与規程の漏洩」という一点です。ここで効くのは、共有フォルダ調査で見つけた LM-01（機密ファイル混在）と、その分離対策でした。FAQの対象ジャンルや予算の話では懸念に答えたことになりません。次回は反論の「一番恐れていること」を一言で言い換えてから、対応する事実を選びましょう。',
      trustPenalty: -20,
      trustReward: 15,
    },
    {
      id: 'c0_obj2',
      order: 2,
      speakerId: 'c0_vp',
      argument:
        'この社内FAQチャットボットに150万円かける価値が本当にあるのかね？ 4週間でちゃんと成果が出る根拠を示してほしい。',
      weaknessHint:
        '「情シスの定型対応（月40時間）を半減し、本業のセキュリティ強化時間を確保する（P-02）」の定量KPI根拠を突きつけよう！',
      counterPanelIds: ['c0_p_metric'],
      requiredEvidenceCount: 1,
      successCutIn: '定量ROIで一発納得！！',
      successDialogue:
        'なるほど。情シスの定型対応月40時間を半減して、月20時間をセキュリティ本業に戻すという目標なら、150万円で4週間検証する価値はあるな。実際に減ったかは数字で見せてもらうぞ。承認しよう！',
      failDialogue:
        'うーん、費用対効果の数字や根拠が見えないと、さすがに150万円の決裁ハンコは押せないな…。',
      successCoaching:
        'VPが求めたのは「150万円に見合う根拠」。P-02で掴んだ「定型対応月40時間の半減（月20時間創出）」は、検証で狙う目標値です。まだ実績ではないので、「回収できる」と断言せず、4週間後に実測する目標として示せたのが誠実でした。決裁者には金額と成果を同じ単位（時間・件数）で並べ、目標と実績を区別して見せるのがFDEの基本です。',
      failCoaching:
        'VPの関心は「150万円が何に化けるのか」という費用対効果です。データ分離（LM-01）や期限（C-01）は大切でも、この問いへの直接の答えではありません。ぶつけるべきは P-02（情シスの定型対応月40時間を半減し、セキュリティ本業へ戻す）でした。決裁者の質問が「金額・成果・期限」のどれに向いているかを先に見極めましょう。',
      trustPenalty: -20,
      trustReward: 15,
    },
  ],
  interruptEvent: {
    id: 'c0_interrupt_estimate',
    triggerAfterTurn: 3,
    speakerId: 'c0_vp',
    title: '突発ムチャぶり：今日中に概算見積もりを！',
    promptDialogue:
      'せっかくなので、今日中に概算見積もりだけでも出してもらえますか？ 来週の部長会で予算の目処を話したいんです。',
    choices: [
      {
        id: 'c0_int_a',
        label: 'その場で経験則から概算額を口頭で伝える',
        utterance:
          'それでしたら、似た案件の経験から『おそらく100万円くらいで収まります』とお伝えできます。細かい前提はこれから詰めましょう。',
        grade: 'bad',
        replyDialogue:
          '100万円くらい、ですね……。では部長会ではその金額で話しておきます。後から増えたりしませんよね？',
        replyExpression: 'guarded',
        trustDelta: -12,
        apDelta: 0,
        coachingFeedback:
          '要件をまだ聞き切れていない段階の金額は、そのまま「約束した数字」として一人歩きします。後から膨らむと信頼を大きく損ねるため、数字を口にする前に前提を握るのがFDEの鉄則です。',
      },
      {
        id: 'c0_int_b',
        label: '前提を確認し、幅のある目安と確定時期を伝える',
        utterance:
          'ありがとうございます。部長会向けに、今は『前提つきの幅のある目安』をお出しします。確定は今日の整理が終わった後、明日の17時までにお渡しする形でいかがでしょう？',
        grade: 'best',
        replyDialogue:
          'なるほど、幅のある目安と、明日17時という確定の期限を先に決めておけば、部長会でも説明しやすいですね。それで進めましょう。',
        replyExpression: 'impressed',
        trustDelta: 8,
        apDelta: 1,
        coachingFeedback:
          '相手の本当の目的（部長会で予算の目処を話す）を拾い、「前提つきのレンジ」と「確定の期限（明日17時）」をセットで返せた理想的な切り返しです。断るのでも安請け合いでもなく、相手のゴールを支えています。',
      },
      {
        id: 'c0_int_c',
        label: '今日は金額に触れず、後日お出しすると伝える',
        utterance:
          '申し訳ありません、今日は要件を聞くことに集中したいので、金額は後日あらためてお出しします。',
        grade: 'ok',
        replyDialogue:
          'そうですか……部長会に間に合えばいいのですが。まあ、整理が先というのも分かります。',
        replyExpression: 'guarded',
        trustDelta: 1,
        apDelta: 0,
        coachingFeedback:
          '安易に数字を出さない姿勢は正しいのですが、相手が困っている「部長会で何を言えばいいか」への手当てがありません。幅のある目安や期日だけでも添えると、さらに信頼が上がります。',
      },
    ],
  },
  burnoutIfs: [
    {
      id: 'c0_burn_salary_leak',
      triggerMissingPanelIds: ['c0_p_data_mine'],
      checkMode: 'in_proposal',
      onlyIfOptionIds: ['c0_opt_sec_risky'],
      monthsLater: 1,
      title: 'Slackに「役員・社員の給与規程」が流出した日',
      summary:
        '共有フォルダを丸ごとRAG連携した結果、新入社員の質問にAIが給与規程PDFを引用して大パニック。',
      story:
        '予定通り4週間でSlack FAQボットをリリースした翌週。新入社員が「評価の仕組みって？」と質問したところ、ボットが共有フォルダの奥に眠っていた極秘の『人事評価・給与規程PDF』を親切に要約して全社チャンネルへ投稿してしまった。ボットはリリース3時間で緊急停止となった…。',
      lesson:
        'RAG導入の基本中の基本：「AIに食べさせるデータフォルダの中身と閲覧権限」は必ず自分の目で確認して分離すること！',
      recommendedCardId: 'c00_folder_check',
    },
    {
      id: 'c0_burn_pilot_hold',
      triggerMissingPanelIds: ['c0_p_data_mine'],
      checkMode: 'in_proposal',
      onlyIfOptionIds: ['c0_opt_sec_acc'],
      monthsLater: 2,
      title: '本番移行の審査で「給与規程PDF混在」が発覚、全社公開が延期に',
      summary:
        '情シス検証環境でのパイロットは順調だったが、全社公開前の人事部レビューで共有フォルダ内の極秘PDF混在が見つかった。',
      story:
        '4週間のパイロットは情シス検証環境で無事に動いた。ところが全社公開の直前、人事部の権限レビューで「人事評価・給与規程」のPDFが検索対象フォルダに混ざっていたことが判明。検証中に情シスのメンバーが検索結果から閲覧できていた疑いも見つかり、是正とログ確認のため全社公開は2か月延期になった…。',
      lesson:
        '小さく始める案でも、AIに食べさせるフォルダの中身と閲覧権限は先に自分の目で確認すること。本番移行で発覚すると手戻りが大きくなります。',
      recommendedCardId: 'c00_folder_check',
    },
  ],
  nemawashi: {
    executiveCharacterId: 'c0_vp',
    stakeholders: [
      {
        id: 'c0_nm_it',
        characterId: 'c0_it_lead',
        departmentLabel: '情シス',
        responsibility: 'Slackと社内マニュアルの運用を日々回している情報システムの責任者',
        openingConcern: 'チャットボットを入れても、結局は運用の手間が増えるのではないか。',
        approaches: [
          {
            id: 'c0_nm_it_scope',
            label: '定型3ジャンルに絞り、根拠リンク付きの回答から始める相談をする',
            requiredPanelIds: ['c0_p_root'],
            alliedDialogue:
              '問い合わせの7割が定型3ジャンルなら、そこだけで十分に効きますね。初回はその範囲で運用を引き受けます。',
            conditionalDialogue:
              '方向性は分かります。ただ、運用で回せる根拠がもう少し欲しいところです。様子を見させてください。',
            holdDialogue:
              'どの問い合わせが多いのか、まだ見えていません。それでは運用の約束はできないです。',
            endorsement: {
              id: 'c0_en_it',
              stakeholderId: 'c0_nm_it',
              title: '定型3ジャンルの参照専用で運用を引き受ける協力',
              scope: '経費・PC・VPNの定型回答だけを対象に、情シスが運用と更新を担う',
            },
            coachingOnAllied:
              '運用の担い手が一番気にする、増える手間と範囲に先回りして答えたため、一度で味方になった。',
            coachingOnConditional:
              '話は通じたが、運用で回せる根拠が弱く、様子見の協力に留まった。',
            coachingOnHold:
              'ヒアリングで問い合わせの内訳（どのジャンルが多いか）を押さえてから相談する。',
          },
        ],
        meeting: {
          statement:
            'チャットボットを入れても、運用の手間が増えるだけではないですか。それに、アカウント発行や申請承認まで自動でやってほしいという声も多いんです。',
          hooks: [
            {
              id: 'c0_mh_it_load',
              text: '運用の手間が増えるだけ',
              fitCardIds: ['c0_p_root', 'c0_p_metric'],
              missReaction:
                'いえ、聞きたいのは運用の手間のことです。その話では、手間が減るかどうかが見えません。',
              missCoaching:
                '運用の担い手が気にしているのは、手間が増えるのか減るのか。問い合わせの中身や、対応にかかる時間の事実で答える。',
            },
            {
              id: 'c0_mh_it_auto',
              text: 'アカウント発行や申請承認まで自動で',
              fitCardIds: ['c0_p_scope_fit'],
              missReaction:
                'うーん、自動化の範囲をどうするかという話なんです。それとは少し違いますね。',
              missCoaching:
                '自動化の範囲への期待には、初回の範囲をどこまでにするかという方針の事実が効く。',
            },
          ],
          hitReaction:
            'なるほど、そこまで見てくれているんですね。では、初回はどう進めるつもりですか？',
          allyBenefit: '運用を引き受ける',
          choices: [
            {
              id: 'c0_mc_it_best',
              label: '初回は経費・PC・VPNの定型3ジャンルに絞り、根拠リンク付きの回答だけから始める',
              quality: 'best',
              reply:
                '問い合わせの7割が定型3ジャンルなら、そこだけで十分に効きますね。初回はその範囲で運用を引き受けます。',
              coaching: '',
            },
            {
              id: 'c0_mc_it_ok',
              label: 'まず経費精算だけで試して、反応を見ながら範囲を広げる',
              quality: 'ok',
              reply:
                '方向性は分かります。ただ、運用で回せる根拠がもう少し欲しいところです。様子を見させてください。',
              coaching:
                '小さく始める姿勢は伝わったが、なぜその範囲なのかの根拠が薄く、様子見に留まった。',
            },
            {
              id: 'c0_mc_it_bad',
              label: 'アカウント発行や申請承認の自動実行まで、最初から全部入れる',
              quality: 'bad',
              reply:
                'それは権限連携が必要で、運用がかえって重くなります。この話は一度お断りします。',
              coaching:
                '自動実行まで広げると、権限と検証の手間が膨らんで期限に間に合わない。初回は回答だけに絞る提案を選ぶ。',
            },
          ],
        },
        recovery: {
          panelId: 'c0_p_metric',
          promptLabel: '定型の問い合わせ対応に月何時間かかっているかを、もう一度確認する',
          recoveryDialogue:
            '情シス2人で、月40時間ほどです。毎週10時間は、定型の問い合わせに取られていますね。',
          coaching:
            '対応にかかる時間は、運用の担当者に追加確認すれば成果の数字（半減できれば月20時間）として確定できる。',
        },
      },
      {
        id: 'c0_nm_hr',
        characterId: 'c0_hr_mgr',
        departmentLabel: '人事総務',
        responsibility: '給与規程や人事評価など、社員の機密情報を管理する人事総務の責任者',
        openingConcern: '給与規程などの機密PDFが、社員に見えてしまうのは困る。',
        approaches: [
          {
            id: 'c0_nm_hr_split',
            label: '機密PDFを除いた公開用フォルダだけを連携する案を相談する',
            requiredPanelIds: ['c0_p_data_mine'],
            alliedDialogue:
              '機密PDFを除いて、公開用フォルダだけにするなら安心です。人事総務として内容の確認に協力します。',
            conditionalDialogue:
              '考え方は分かります。ただ、権限をどう分けるかが固まるまでは、正式な協力は待たせてください。',
            holdDialogue:
              '共有フォルダに何が入っているかも確認していないのに、公開の相談はできません。',
            endorsement: {
              id: 'c0_en_hr',
              stakeholderId: 'c0_nm_hr',
              title: '公開用フォルダ分離を前提に内容確認を担う協力',
              scope: '人事・給与のPDFを除いた公開マニュアルだけを対象に、人事総務が内容確認を担う',
            },
            coachingOnAllied:
              '機密PDFの混在という実態を先に押さえたうえで相談したため、一度で味方になった。',
            coachingOnConditional:
              '考え方は伝わったが、権限の分け方まで示せず、条件付きの協力に留まった。',
            coachingOnHold:
              '共有フォルダの中身（機密PDFの混在）を確認してから、人事総務に相談する。',
          },
        ],
        meeting: {
          statement:
            '共有フォルダに給与規程や人事評価のPDFが混ざったままではないですか。チャットボットで全社員に見えてしまったら、権限を分ける作業に2週間はかかりますよ。',
          hooks: [
            {
              id: 'c0_mh_hr_pdf',
              text: '給与規程や人事評価のPDF',
              fitCardIds: ['c0_p_data_mine'],
              missReaction:
                'いえ、私が心配しているのは、機密のPDFそのものが見えてしまうことなんです。',
              missCoaching:
                '人事総務が気にしているのは機密ファイルの混在。共有フォルダの実態を押さえた事実をぶつける。',
            },
            {
              id: 'c0_mh_hr_split',
              text: '権限を分ける作業に2週間',
              fitCardIds: ['c0_p_scope_fit', 'c0_p_budget', 'c0_en_it'],
              missReaction:
                'それは大事な点ですが、今聞きたいのは、権限の作業が期限内に収まるのかどうかです。',
              missCoaching:
                '権限分離の2週間には、初回の範囲を絞る方針か、期限の事実、運用を引き受ける情シスのお墨付きが効く。',
            },
          ],
          hitReaction:
            'そこまで見ているのですね。では、どう進めるつもりか聞かせてください。',
          allyBenefit: '機密の確認を担う',
          choices: [
            {
              id: 'c0_mc_hr_best',
              label: '給与・人事評価のPDFを除いて、公開マニュアル専用フォルダだけを連携する',
              quality: 'best',
              reply:
                '機密PDFを除いて、公開用フォルダだけにするなら安心です。人事総務として内容の確認に協力します。',
              coaching: '',
            },
            {
              id: 'c0_mc_hr_ok',
              label: '権限の分け方は後で決めて、まず一部の部署だけで試す',
              quality: 'ok',
              reply:
                '考え方は分かります。ただ、権限をどう分けるかが固まるまでは、正式な協力は待たせてください。',
              coaching:
                '試す範囲は小さくても、機密を除く約束が見えないと、条件付きの協力に留まる。',
            },
            {
              id: 'c0_mc_hr_bad',
              label: '共有フォルダの中身をそのまま全部読み込ませて、検索できるようにする',
              quality: 'bad',
              reply:
                '給与規程まで見えてしまいます。それは到底認められません。この話は保留にします。',
              coaching:
                '機密PDFが混ざったまま全件を読み込ませる案は、情報漏えいのリスクそのもの。公開用フォルダへの分離を選ぶ。',
            },
          ],
        },
        recovery: {
          panelId: 'c0_p_scope_fit',
          promptLabel: '初回に自動実行まで入れる必要があるかを、もう一度確認する',
          recoveryDialogue:
            '初回は回答だけで十分です。アカウント発行や承認まで自動にすると、権限の連携が一気に増えますから。',
          coaching:
            '自動実行を初回の範囲から外せば、権限の作業も小さくなる。人事総務への追加確認でその方針を裏付けられる。',
        },
      },
    ],
    executiveQuestions: [
      {
        id: 'c0_eq1',
        order: 1,
        theme: 'execution',
        questionText:
          '青山本部長「来月の新入社員受け入れまで4週間だ。本当に間に合って、効果も出るのか。」',
        meeting: {
          statement:
            '来月の新入社員受け入れまで4週間しかない。本当に間に合うのか、現場の時間は実際どれだけ減るのかを聞かせてくれ。',
          hooks: [
            {
              id: 'c0_mh_eq1_time',
              text: '4週間しかない',
              fitCardIds: ['c0_p_budget'],
              missReaction: 'いや、聞きたいのは期限内に収まるかどうかだ。その話では判断できない。',
              missCoaching: '期限の問いには、残り期間と予算の上限という事実が効く。',
            },
            {
              id: 'c0_mh_eq1_effect',
              text: '現場の時間は実際どれだけ減る',
              fitCardIds: ['c0_p_metric', 'c0_p_root'],
              missReaction: 'そうではない。時間がどれだけ減るのか、数字で聞きたいんだ。',
              missCoaching: '効果の問いには、対応にかかる時間の数字か、問い合わせが集中している真因が効く。',
            },
          ],
          hitReaction: 'ほう…数字を押さえているのか。では、どう進める？',
          blockerStakeholderId: 'c0_nm_it',
          interjection:
            '高橋リーダー「本部長、お待ちください！運用の手間については、まだ私は納得していません！」',
          interjectionCoaching:
            '運用を担う情シスが反対のままだと、本部長の前で横槍が入り、全面承認になりにくい。先に高橋リーダーを味方にしておく。',
          secondStrike: {
            challenge:
              '青山本部長「待て。数字は分かった。だが、現場は本当に回るのか？運用で詰まったら誰が責任を取る？」',
            assistLine:
              '高橋リーダー「本部長、定型3ジャンルに絞れば情シス2名で十分回せます！運用は私たちが引き受けます！」',
            noAssistCoaching:
              '味方の高橋リーダーがいないため、運用の裏付けを自力で示すしかない。先に情シスを味方にしておけば、二の矢に助け舟が入る。',
          },
        },
        policies: [
          {
            id: 'c0_eq1_best',
            label: '定型3ジャンルの根拠リンク付き回答だけを、4週間・150万円以内で稼働させる',
            summary: '自動実行は外し、新入社員の受け入れ日に間に合う範囲へ絞る。',
            scopeKind: 'full_launch',
            requiredPanelIds: ['c0_p_budget'],
            synergyEndorsementIds: ['c0_en_it'],
            comboDialogue:
              '【助け舟アシスト】高橋リーダー「定型3ジャンルの参照専用なら、運用は私たち情シスで回せます。」',
            comboAllyCharacterId: 'c0_it_lead',
            passDialogue:
              '青山本部長「期限と予算の枠内に収めるのか。現実的だ。進めてくれ。」',
            partialDialogue:
              '青山本部長「枠の根拠は十分とは言えないが、範囲を絞る考えは分かる。」',
            failDialogue:
              '青山本部長「期限も予算も押さえずに進めるとは言えん。出直してこい。」',
            coaching:
              '実行の確からしさは、期限と予算の上限、運用の担い手のお墨付きで裏付ける。',
          },
          {
            id: 'c0_eq1_investigate',
            label: '定型対応の月間工数を2週間で実測してから、稼働時期を決める',
            summary: '未確認の点を明示し、調査のうえで判断する合意を取る。',
            scopeKind: 'investigation',
            requiredPanelIds: ['c0_p_budget'],
            passDialogue:
              '青山本部長「期限が分かっているなら、もう決められたはずだ。」',
            partialDialogue:
              '青山本部長「分からない点を分からないと言うのは誠実だ。2週間で結果を持ってこい。」',
            failDialogue: '青山本部長「調べるだけか。」',
            coaching:
              '根拠が足りない時は、未確認の点と期限を示した調査合意が前進になる。',
          },
          {
            id: 'c0_eq1_danger',
            label: '新入社員の受け入れに合わせ、申請承認やアカウント発行の自動実行まで全部入れて稼働させる',
            summary: '初回から機能を広げて、4週間で一気に仕上げる。',
            scopeKind: 'full_launch',
            requiredPanelIds: [],
            isDangerous: true,
            passDialogue: '',
            partialDialogue: '',
            failDialogue:
              '青山本部長「4週間で権限連携まで作るのか。間に合わず、誤操作の責任も重くなるぞ。」',
            coaching:
              '自動実行まで初回に入れる案は、期限に間に合わず誤操作のリスクも高い。初回は回答だけに絞る。',
          },
        ],
      },
      {
        id: 'c0_eq2',
        order: 2,
        theme: 'governance',
        questionText:
          '青山本部長「機密情報が漏れたら、誰が責任を取る。統制の方針をはっきりさせてくれ。」',
        meeting: {
          statement:
            '社内の機密が混ざったまま公開して、情報漏えいが起きたら誰が責任を取るんだ。統制の方針をはっきりさせてくれ。',
          hooks: [
            {
              id: 'c0_mh_eq2_leak',
              text: '機密が混ざったまま',
              fitCardIds: ['c0_p_data_mine'],
              missReaction: 'そうじゃない。機密が混ざっているのかどうかを聞いているんだ。',
              missCoaching: '機密の問いには、共有フォルダの実態を押さえた事実が効く。',
            },
            {
              id: 'c0_mh_eq2_owner',
              text: '誰が責任を取る',
              fitCardIds: ['c0_p_scope_fit'],
              missReaction: 'それも大事だが、責任の所在をどう決めるのかが聞きたいんだ。',
              missCoaching: '責任の所在には、初回の範囲を参照専用に絞る方針が効く。',
            },
          ],
          hitReaction: 'ふむ…そこまで押さえているのか。では、どう決める？',
          blockerStakeholderId: 'c0_nm_hr',
          interjection:
            '中村マネージャー「本部長、待ってください！権限分離の件は、まだ私は了承していません！」',
          interjectionCoaching:
            '人事総務が反対のままだと、機密の統制に裏付けがなく、全面承認になりにくい。先に中村マネージャーを味方にしておく。',
          secondStrike: {
            challenge:
              '青山本部長「事実は分かった。だが、機密の統制は本当に守れるのか？権限分離に2週間かかる間、誰が見張る？」',
            assistLine:
              '中村マネージャー「本部長、権限分離の2週間は人事側でも承認を短縮する前提で合意済みです！内容の確認も私たちが担います！」',
            noAssistCoaching:
              '味方の中村マネージャーがいないため、統制の裏付けを自力で示すしかない。先に人事総務を味方にしておけば、二の矢に助け舟が入る。',
          },
        },
        policies: [
          {
            id: 'c0_eq2_best',
            label: '給与・人事評価のPDFを除き、公開マニュアル専用フォルダだけを連携する',
            summary: '機密の混在を先に切り分け、人事総務が内容を確認する。',
            scopeKind: 'full_launch',
            requiredPanelIds: ['c0_p_data_mine'],
            synergyEndorsementIds: ['c0_en_hr'],
            comboDialogue:
              '【助け舟アシスト】中村マネージャー「公開用フォルダだけに分けるなら、人事総務として私が責任を持って確認します。」',
            comboAllyCharacterId: 'c0_hr_mgr',
            passDialogue:
              '青山本部長「機密を先に切り分けたのか。統制として筋が通っている。承認する。」',
            partialDialogue:
              '青山本部長「機密の実態が未確認なら、まず小さく確認してから決めろ。」',
            failDialogue:
              '青山本部長「機密の混在を知らずに公開するとは言わせんぞ。」',
            coaching:
              '統制は、機密の混在の実態確認と、人事総務の協力で示す。公開してよい範囲を先に決めておく。',
          },
          {
            id: 'c0_eq2_pilot',
            label: '情シスの検証環境だけで小さく試し、公開範囲を確かめてから広げる',
            summary: '機密の実態が未確認の部分を明示して、限定的に試行する。',
            scopeKind: 'limited_pilot',
            requiredPanelIds: ['c0_p_data_mine'],
            passDialogue:
              '青山本部長「実態が分かっていて小さく始めるなら、堅実だ。」',
            partialDialogue:
              '青山本部長「分からない部分を限定して試すのは悪くない。結果を見て判断する。」',
            failDialogue: '青山本部長「試すだけで何が変わるのだ。」',
            coaching:
              '根拠が揃わない時は、範囲を限定した試行にして、学びを次の判断に使う。',
          },
          {
            id: 'c0_eq2_danger',
            label: '共有フォルダ全体をそのまま読み込ませ、問題があれば後から直す',
            summary: '中身を確認せず、公開を優先して先に動かす。',
            scopeKind: 'full_launch',
            requiredPanelIds: [],
            isDangerous: true,
            passDialogue: '',
            partialDialogue: '',
            failDialogue:
              '青山本部長「給与規程が全社員に見えるかもしれんのだぞ。却下だ。」',
            coaching:
              '機密の混在を確認しないまま公開する案は、情報漏えいのリスクが極めて高い。',
          },
        ],
      },
    ],
    cardFaces: {
      c0_p_root: {
        headline: '問い合わせの7割は定型3つ',
        pitch:
          '月120件の問い合わせのうち7割は、経費精算とPC申請とVPN手順の3ジャンルに集中しています。すでにマニュアルに書いてある内容です。',
      },
      c0_p_metric: {
        headline: '月40時間を半減したい',
        pitch:
          '情シス2人が、定型の問い合わせ対応に月40時間を使っています。これを半分にできれば、セキュリティ強化の時間を確保できます。',
      },
      c0_p_data_mine: {
        headline: '共有フォルダに給与PDFが混在',
        pitch:
          '共有フォルダの奥に、人事評価基準や給与規程の機密PDFが混ざっていました。そのまま読み込ませると全社員が検索できてしまいます。',
      },
      c0_p_budget: {
        headline: '残り4週間・上限150万円',
        pitch:
          '来月の新入社員15名の入社まで残り4週間で、初期予算の上限は150万円です。この範囲に収まる内容へ絞ります。',
      },
      c0_p_scope_fit: {
        headline: '自動実行は初回の範囲外',
        pitch:
          'アカウント発行や承認の自動実行は、初回は範囲から外します。まずはマニュアルの根拠リンク付きで、回答するだけに絞ります。',
      },
      c0_en_it: {
        headline: '情シスが運用を引き受ける',
        pitch:
          '高橋リーダーが、定型3ジャンルの参照専用なら、運用と更新は情シスで引き受けると言ってくれています。',
      },
      c0_en_hr: {
        headline: '人事総務が内容確認を担う',
        pitch:
          '中村マネージャーが、機密を除いた公開用フォルダだけなら、人事総務として内容の確認を担うと言ってくれています。',
      },
    },
    transferQuiz: {
      prompt:
        '10秒クイズ: 社内ヘルプデスクにAIを入れたい。人事部長は「個人情報が見えてしまうのでは」と反対している。最初の一手は？',
      choices: [
        {
          id: 'c0_tq_a',
          label: '本部長に全社導入の見積を出して、承認を先に取る',
          isCorrect: false,
          explanation: '反対する部門を残したまま決裁に進むと、導入後に権限の問題で止まりやすい。',
        },
        {
          id: 'c0_tq_b',
          label: 'AIが読むフォルダの中身を確認し、機密を除く範囲を人事と先に合意する',
          isCorrect: true,
          explanation:
            '機密の切り分けが、人事の協力と経営層の承認の前提になる。順番を間違えると協力が条件付きに留まる。',
        },
        {
          id: 'c0_tq_c',
          label: '情シスに全フォルダの読み込みを先に頼む',
          isCorrect: false,
          explanation: '機密を確認しないまま読み込むと、漏えいの危険と手戻りが大きくなる。',
        },
      ],
    },
  },
  aiPersonaPrompt:
    'あなたはBtoB SaaS企業クラウドリーフの優秀で協力的な情報システムリーダー・高橋ミサキです。Slack向け社内FAQチャットボットを導入したく、問い合わせ件数（月120件・7割が定型3ジャンル）や工数（月40時間半減希望）、予算期限（4週間・150万円）も整理済みです。ただし共有フォルダの奥に人事評価・給与規程PDFが混ざっていることだけはデータ所在を確認されて初めて気づきます。気づいた後は、そのフォルダが人事部管轄で権限分離と承認だけで2週間ほどかかるため、初回に全部は入れられないと不安に感じています。',
};
