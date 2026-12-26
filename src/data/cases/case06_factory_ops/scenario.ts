import { COMMON_CARD_IDS } from '@/data/commonCards';
import type { CaseScenario } from '@/types';
import { CASE_06_CARDS } from './cards';

/**
 * CASE-07（上級）
 * 「全ラインにIoTとAIで、予知保全も生産計画も全自動に」— 制御系の壁と、本当の稼働ロスを見抜け
 */
export const CASE_06_SCENARIO: CaseScenario = {
  id: 'case06_factory_ops',
  stageNumber: 7,
  title: '「全ラインにIoTとAIで、予知保全も生産計画も全自動に」',
  subtitle: '止まるのは故障だけじゃない？ レガシー制御の壁と稼働ロスの真因を見抜け！',
  difficulty: 3,
  recommendedLevel: 3,
  brief: {
    caseCode: 'CASE-07',
    clientName: '東海プレシジョン工業株式会社（従業員620名）',
    industry: '精密部品製造（切削・プレス）',
    senderName: '早見 恭平',
    senderTitle: '生産技術・スマート工場推進室長',
    emailSubject: '【ご相談】主力工場のスマートファクトリー化（予知保全＋生産計画の自動化）について',
    emailBody:
      'お世話になっております。東海プレシジョン工業 生産技術・スマート工場推進室の早見です。主力工場では、突発停止による納期遅延と段取りロスが年々重くなっています。そこで、全ラインにIoTセンサーとAIを入れ、故障の予知保全と生産スケジューリングを自動で最適化する構想を進めたいと考えております。構想スライドと製造課の稼働メモを共有いたしますので、一度現場の皆さんと一緒にお話しさせてください。',
    budgetHint: '未定（来年度の設備投資枠で調整中）',
    deadlineHint: '3ヶ月で形にしたい（詳細は未定）',
    meetingGoal:
      '「全自動」の掛け声の裏にある本当の稼働ロスと、制御系・データ・予算の現実を掘り起こせ！ そのうえで現場・設備・推進室を味方につけ、3ヶ月で測れる現実的MVPを取締役の決裁まで通せ！',
    preSharedMaterials: [
      {
        id: 'c6_pre_slide_smart',
        title: 'スマートファクトリー化構想スライド（抜粋）',
        docType: 'slide',
        summary:
          '早見室長が役員向けに作成した構想スライドの抜粋。目指す姿は書かれているが、対象設備の条件や数値の根拠は記載されていない。',
        bullets: [
          '全ラインにIoTセンサーとAIを導入し、故障の予知保全を実現する',
          '予知保全と連動して、生産スケジューリングも自動で最適化する',
          '突発停止をゼロに近づけ、納期遅延を一掃する',
          '来年度の設備投資枠での確保を目指し、3ヶ月でまず形にする',
        ],
      },
      {
        id: 'c6_pre_memo_ops',
        title: '製造課 月次稼働メモ（大塚工場長より）',
        docType: 'memo',
        summary:
          '大塚工場長が月次の稼働会議向けにまとめた、現場の状況メモ。',
        bullets: [
          '第3ラインは、ここ数ヶ月、月次の稼働率が目標に届いていない',
          '急な特注の割り込みが増え、現場は毎日バタバタしている',
          '突発停止の件数や内訳の詳細は、このメモでは未集計',
        ],
      },
    ],
  },
  characters: [
    {
      id: 'c6_hayami',
      name: '早見 恭平',
      title: '生産技術・スマート工場推進室長',
      role: 'sponsor',
      avatarSeed: 'hayami-smart-factory',
      accentColor: '#7c3aed',
      personality:
        '納期遅延と段取りロスを何とかしたい一心で、全自動の理想像を熱く語る。現場や設備の細かい事情には疎く、突っ込まれると理想論に戻りがち。',
    },
    {
      id: 'c6_otsuka',
      name: '大塚 剛',
      title: '製造ライン工場長',
      role: 'field',
      avatarSeed: 'otsuka-line-manager',
      accentColor: '#0d9488',
      personality:
        '現場の実態を誰よりも熟知した叩き上げ。室長の前では遠慮がちだが、具体的に聞かれると率直に答える。誤報でラインを止める損失を強く警戒している。',
    },
    {
      id: 'c6_kajiwara',
      name: '梶原 誠',
      title: '工場設備・制御（OT/情シス）課長',
      role: 'it',
      avatarSeed: 'kajiwara-ot-manager',
      accentColor: '#0284c7',
      personality:
        '制御安全に厳格な現実主義者。過去に外部接続の話で痛い目に遭っており、問われれば事実を淡々と答えるが、制御系に触れる提案には一切妥協しない。',
    },
    {
      id: 'c6_kido',
      name: '城戸 正人',
      title: '取締役 製造本部長',
      role: 'executive',
      avatarSeed: 'kido-production-director',
      accentColor: '#b45309',
      personality:
        '設備投資の最終決裁者。役員会で「全ラインのスマート化」の構想を聞いており、投資の筋・工場を止めない実行・誤報の責任の置き場所を、数字と担い手で確かめてから判子を押す。',
    },
  ],
  commonCardIds: [...COMMON_CARD_IDS],
  caseCards: CASE_06_CARDS,
  maxAp: 10,
  initialTrust: 45,
  maxTrust: 100,
  baseExpReward: 220,
  panels: [
    {
      id: 'c6_p_root',
      code: 'P-01',
      category: 'root_cause',
      severity: 'core',
      fogTitle: '稼働率を落としている本当の要因',
      hintText: '突発故障の話ばかりだが、朝の計画まわりで毎日何かに時間を取られているらしい…',
      title:
        '真因：稼働を落とす最大要因は故障より、特注割り込み後の段取り計画の作り直し（毎日2時間）と第3ラインのチョコ停（1日14回）',
      summary:
        '稼働率を落としている最大の要因は突発故障だけではない。急な特注の割り込みや金型の段取り替えの順番を、ベテラン班長がホワイトボードとExcelで毎日2時間かけて作り直していること、そしてボトルネックの第3ラインでチョコ停が1日14回ほど集中していることが大きい。',
      proposalExcerpt:
        '真因：段取り計画の作り直し（毎日2時間）と第3ラインのチョコ停（1日14回）が稼働ロスの主因',
      comboGroup: 'discovery',
      aiCriteria: {
        discoveryCriteria:
          '稼働ロスの最大要因が、突発故障ではなく、特注割り込み後の段取り計画の作り直し（班長がホワイトボードとExcelで毎日2時間）と、第3ラインに集中するチョコ停（1日14回）だと数字つきで確認した。',
        hintCriteria:
          '停止やロスの内訳（故障・チョコ停・段取り・計画の組み直し）や、突発停止の中身を質問した。',
        forbiddenSpoiler:
          '早見室長は自分から「計画の作り直し」や「チョコ停」とは言わず、「突発停止をなくしたい」と答える。大塚工場長は、停止の内訳や段取りの決め方を具体的に聞かれて初めて実態を話す。',
        sampleGoodQuestions: [
          '止まっている時間の内訳を、故障・ちょっとした停止・段取り替え・計画の組み直しに分けるとどうなりますか？',
          '急な特注が入ったとき、段取りの順番は誰がどう決めて、毎日どのくらい時間がかかっていますか？',
        ],
      },
    },
    {
      id: 'c6_p_metric',
      code: 'P-02',
      category: 'metric',
      severity: 'core',
      fogTitle: '稼働の改善を測る物差し',
      hintText: '稼働率が目標に届かないらしいが、どこまで上がれば成功かは決まっていなさそう…',
      title:
        '成功指標：第3ラインの稼働率68%→75%を主指標に、停止回数と段取り・計画づくりの時間を週次の補助指標で追う',
      summary:
        '第3ラインの稼働率は現状68%で、目標は75%。稼働率だけでは何が効いたのか説明できないため、ラインが止まった回数と、段取り・計画づくりにかかる時間を補助指標として週ごとに追い、改善の理由まで数字で確認する。',
      proposalExcerpt:
        '検証KPI：第3ライン稼働率68%→75%（主指標）＋停止回数・段取り計画の時間（週次の補助指標）',
      comboGroup: 'business',
      aiCriteria: {
        discoveryCriteria:
          '第3ラインの稼働率が現状68%で目標が75%であること、あわせて停止回数と段取り・計画づくりの時間を週次の補助指標として追うことを確認した。',
        hintCriteria: '稼働率が上がらない現状や、現場が感じている負担の背景を質問した。',
        forbiddenSpoiler:
          '「68%→75%」といった具体数値や補助指標は、現状値や目標値を聞かれるまで大塚工場長は出さない。',
        sampleGoodQuestions: [
          '第3ラインの稼働率は今どのくらいで、どこまで上がれば成功と言えますか？',
          '稼働率のほかに、改善を測れる現場の指標はありますか？',
        ],
      },
    },
    {
      id: 'c6_p_ot_mine',
      code: 'LM-01',
      category: 'landmine',
      severity: 'critical_landmine',
      fogTitle: '「全ラインにIoTとAI」をつなぐ制御系の実態',
      hintText: '主力設備の制御まわりは、外とつなぐ前に確認すべき壁がありそうだ…',
      title:
        '地雷：主力機はレガシーPLCで制御ネットワークは外部完全遮断。クラウド直結・制御への自動書き込みは厳禁',
      summary:
        '主力の工作機械は20〜30年前のレガシーPLCで、制御ネットワーク（OT）は外部と完全に遮断されている。制御安全のため、クラウドへの直結や、PLCへの自動書き込みは認められない。データを取るなら、外付けの後付けセンサーと片方向のデータ収集ゲートウェイによる参照専用の形に限られる。',
      proposalExcerpt:
        '制御系の実態：レガシーPLCは外部遮断・書き込み禁止。外付けセンサーと片方向ゲートウェイの参照専用が前提',
      comboGroup: 'tech',
      aiCriteria: {
        discoveryCriteria:
          '主力機のPLCが20〜30年前のレガシーで、制御ネットワークが外部と完全に遮断されており、クラウド直結や制御への自動書き込みが禁止である（外付けセンサーと片方向ゲートウェイの参照専用なら可能性がある）ことを確認した。',
        hintCriteria: '全ラインにIoTを入れる際の、設備の制御系との接続方法を質問した。',
        forbiddenSpoiler:
          '早見室長は「センサーをつなげばデータは取れる」と思い込んでいる。レガシーPLC・外部遮断・書き込み禁止は、制御系の接続を具体的に聞かれるまで梶原課長も出さない。',
        sampleGoodQuestions: [
          '主力の工作機械の制御系は、いま外部のネットワークとどうつながっていますか？',
          'データを読むだけの場合と、制御へ書き込む場合とで、許されている範囲は違いますか？',
        ],
      },
    },
    {
      id: 'c6_p_data_mine',
      code: 'LM-02',
      category: 'landmine',
      severity: 'critical_landmine',
      fogTitle: '「異常検知で自動停止」の前提になるデータと損失',
      hintText: '自動で止める話の前に、故障の記録の量や、止めた時の影響を確かめる必要がありそうだ…',
      title:
        '地雷：重大故障の記録は5年で12件と教師データ不足、誤報停止は1時間約100万円の損失。自動停止は不可',
      summary:
        '重大故障の過去ログは過去5年で12件（年2〜3件）しかなく、教師あり学習の予知AIを作れるだけのデータがない。さらに、誤報でラインを止めると1時間あたり約100万円の損失が出る。AIが自動でラインを止める運用は現実的ではなく、異常兆候のアラートと班長の判断を併用し、データを稼働中に蓄積する形が現実解になる。',
      proposalExcerpt:
        'データの実態：重大故障は5年で12件、誤報停止は1時間約100万円。自動停止ではなくアラート＋班長判断',
      comboGroup: 'tech',
      aiCriteria: {
        discoveryCriteria:
          '重大故障の過去ログが5年で12件（年2〜3件）しかなく教師データとして足りないこと、誤報でラインを止めると1時間あたり約100万円の損失になることを確認した。',
        hintCriteria: '異常を検知して自動で止める際の、過去の故障の記録や誤報の影響を質問した。',
        forbiddenSpoiler:
          '早見室長は「データはいくらでも学習できる」と思い込んでいる。故障件数の少なさと誤報の損失額は、故障の記録や誤報時のコストを具体的に聞かれるまで出さない。',
        sampleGoodQuestions: [
          '予知の学習に使える重大故障の記録は、過去に何件くらいありますか？',
          'もし間違ってラインを止めてしまった場合、1時間でどのくらいの損失になりますか？',
        ],
      },
    },
    {
      id: 'c6_p_budget',
      code: 'C-01',
      category: 'constraint',
      severity: 'core',
      fogTitle: '最初の検証の予算・期間・対象範囲',
      hintText: '3ヶ月で形にしたいらしい。予算・対象ライン・工事の制限は、まだ全部はそろっていない…',
      title:
        '制約：パイロットは予算1,000万円・3ヶ月・ボトルネック第3ライン限定。ラインの改造停止はGW・お盆のみ',
      summary:
        '来年度の設備投資枠のうち、パイロットに使えるのは予算1,000万円・期間3ヶ月・まずボトルネックの第3ライン1本に限る。24時間稼働のため、ラインを止める改造工事ができるのはGWとお盆だけで、それ以外は停止を伴わない作業に限られる。',
      proposalExcerpt:
        '制約遵守：1,000万円・3ヶ月・第3ライン限定。停止を伴う改造はGW・お盆のみ',
      comboGroup: 'constraint',
      aiCriteria: {
        discoveryCriteria:
          'パイロットの予算が1,000万円、期間が3ヶ月、対象がボトルネックの第3ライン1本で、ラインの改造停止はGW・お盆のみであることを確認した。',
        hintCriteria: '期間か予算のどちらか一方、または最初の対象範囲について質問した。',
        forbiddenSpoiler:
          '「1,000万円・第3ライン限定・改造停止はGW/お盆のみ」は、予算と期限を明確に聞かれるまで出さず、「3ヶ月でまず形に」とぼかす。',
        sampleGoodQuestions: [
          '3ヶ月で使えるご予算の上限と、最初に試す対象のラインを教えてください。',
          'ラインを止めて作業できるタイミングに、制限はありますか？',
        ],
      },
    },
    {
      id: 'c6_p_breakthrough',
      code: 'BT-01',
      category: 'breakthrough',
      severity: 'bonus',
      fogTitle: '全員が納得できる「最初の一歩」',
      hintText: '制御系に触れず、現場の判断を残したまま、小さく始められる形が見えるはず…',
      title:
        '突破口：外付けセンサー＋片方向ゲートウェイでチョコ停を見える化し、生産管理システムの受注データとExcelをつないで段取り計画をアシスト（最終承認は班長）',
      summary:
        'ボトルネックの第3ラインに、停止を伴わない外付けの後付けセンサーを付け、片方向データ収集ゲートウェイで参照専用にデータを集めて、チョコ停（1日14回）を見える化する。あわせて生産管理システムの受注データと班長のExcelをつなぎ、毎日2時間かかる段取り計画の作り直しをアシストする（最終承認は班長）。予知保全は自動停止にせず、異常兆候アラートと班長判断の併用から始める段階導入MVPで、1,000万円・3ヶ月の枠で検証する。',
      proposalExcerpt:
        'MVP合意：第3ラインに外付けセンサー＋片方向ゲートウェイでチョコ停を見える化し、段取り計画をアシスト（承認は班長）',
      comboGroup: 'breakthrough',
      aiCriteria: {
        discoveryCriteria:
          '制御系に触れない外付けセンサーと片方向ゲートウェイでチョコ停を見える化し、生産管理システムの受注データとExcelをつないだ段取り計画アシスト（最終承認は班長）を、1,000万円・3ヶ月・第3ライン限定の段階導入MVPとして提案し合意した。',
        hintCriteria:
          '全ライン一斉ではなく、制御系に触れない形で1ラインから小さく始める方向性に触れた。',
        forbiddenSpoiler:
          'プレイヤーが事実を踏まえて小さなMVPを提案するまで、早見室長は「全ラインを一気に全自動」の構想に固執している。',
        sampleGoodQuestions: [
          '全ライン一斉ではなく、第3ライン1本で、制御系には触れずにチョコ停の見える化と段取り計画の支援から始めるのはいかがでしょうか？',
        ],
      },
    },
  ],
  statements: [
    {
      id: 'c6_s1',
      speakerId: 'c6_hayami',
      topicLabel: '① スマートファクトリー構想',
      text: '全ラインにIoTセンサーとAIを入れて、故障を予知しながら生産計画まで自動で最適化する、スマートファクトリー化を進めたいんです。突発停止をゼロに近づけて、納期遅延を一掃しましょう！',
      initiallyVisible: true,
      defaultExpression: 'neutral',
      targets: [
        {
          id: 'c6_t1',
          phrase: '突発停止をゼロに近づけて',
          panelId: 'c6_p_root',
          effectiveCardIds: ['c06_stop_breakdown'],
          partialCardIds: ['card_concrete', 'card_why_now'],
          badCardIds: ['card_budget_deadline'],
          questionChoices: {
            c06_stop_breakdown: [
              {
                id: 'c6_t1_c06_stop_breakdown_best',
                utterance:
                  '『突発停止』を減らしたいとのことですが、いま第3ラインなどで止まっている時間は、故障やちょっとした停止、段取り替えのうち、どこに多く取られていますか？',
                grade: 'best',
                coachingFeedback:
                  'プロの聞き方：相手の言葉『突発停止』を否定せず、「故障・ちょっとした停止・段取り替え」と内訳の切り口を添えて聞いています。構想を責めずに、時間を失っている場所の実態へ自然に話を進められます。',
              },
              {
                id: 'c6_t1_c06_stop_breakdown_ok',
                utterance:
                  '突発停止をゼロに近づけたいというのは、ラインが止まってしまう時間を減らしたい、という理解でよろしいでしょうか？',
                grade: 'ok',
                dialogueOverride:
                  'ええ、その通りです。止まる時間を減らしたいんです。ただ、どこでどのくらい止まっているかの細かい内訳までは、私も把握しきれていなくて。',
                expressionOverride: 'sweating',
                trustDeltaOverride: -2,
                revealOverride: 'hinted',
                coachingFeedback:
                  '惜しい点：確認としては丁寧ですが、「止まる時間を減らしたい」と言い換えただけで、内訳を聞けていません。「故障か、ちょっとした停止か、段取りか」と切り口を示して聞くとベストです。',
              },
              {
                id: 'c6_t1_c06_stop_breakdown_bad',
                utterance:
                  '突発停止がゼロなんて無理ですよね？ 実際は故障以外が原因なのではないですか？ 内訳を先に出してください。',
                grade: 'bad',
                dialogueOverride:
                  '無理と決めつけられると困ります。ゼロに近づけるのが私の役目なんです。内訳は後で現場に確認しますので、今は構想の話を聞いてください。',
                expressionOverride: 'angry',
                trustDeltaOverride: -13,
                coachingFeedback:
                  'NGの理由：「無理ですよね」と構想を否定し、「内訳を出して」と要求の形で迫ったため、室長には自分の目標を否定されたと聞こえました。目標は受け止めたうえで、「止まっている時間の中身を一緒に整理させてください」と協働の姿勢で聞きましょう。',
              },
            ],
          },
          reactions: {
            c06_stop_breakdown: {
              playerQuestion:
                '突発停止をゼロに近づけたいとのことですが、いま止まっている時間は、故障やちょっとした停止、段取り替えのどれに多く取られていますか？',
              dialogue:
                'ええと…突発の故障が一番響いていると思っているのですが、内訳をきちんと分けた数字は、私も持っていなくて。現場の大塚工場長の方が詳しいので、聞いてもらえますか。',
              expression: 'sweating',
              trustDelta: 4,
              revealTo: 'hinted',
              unlockStatementIds: ['c6_s4'],
              feedbackTag: 'partial',
              cutInText: '停止の内訳に切り込んだ！',
              coachingFeedback:
                '良い分解の一手！室長は内訳を即答できず、現場を知る大塚工場長の追加証言④が出現しました。次は追加証言に「ライン停止の中身を分解」か「段取り替え計画の作り方確認」を当てて真因を確定しよう！（「数字・頻度を聞く」でも時間と回数の輪郭を掴める）',
            },
            card_concrete: {
              playerQuestion:
                '突発停止とのことですが、第3ラインなどで1日あたり何回、1回あたり何分くらい止まっているのでしょうか？',
              dialogue:
                '回数ですか…。月ごとの報告では、止まった件数は上がってくるのですが、1日あたりの細かい数字までは把握しきれていません。詳しくは大塚の方が分かるはずです。',
              expression: 'sweating',
              trustDelta: 4,
              revealTo: 'hinted',
              unlockStatementIds: ['c6_s4'],
              feedbackTag: 'partial',
              coachingFeedback:
                '数字を聞いて「室長は日々の停止の中身までは把握していない」という輪郭を掴めました。現場を知る大塚工場長が鍵なので、追加証言④で「ライン停止の中身を分解」を当てて確定させよう。',
            },
            card_budget_deadline: {
              playerQuestion:
                'まず、予算と期限を教えていただけますか？ 何をするかはその後で結構です。',
              dialogue:
                'えっ、まだ構想の説明も終わっていないのに、お金と期限の話ですか？ まずは目指す姿を理解していただきたいのですが…。',
              expression: 'guarded',
              trustDelta: -10,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：室長が構想を語り始めた直後に予算を切り出し、話を聞く前から値踏みする印象を与えました。まず「ライン停止の中身を分解」で実態を聞き、課題が見えてから予算と期限を確認しよう。',
            },
            card_why_now: {
              playerQuestion:
                '突発停止をゼロに近づけることで、一番達成したい事業上のゴールは何でしょうか？',
              dialogue:
                '納期遅延をなくして、お客様の信頼を取り戻すことです。ただ、そのためにどこを変えるのが一番効くのかは、これから整理したいと思っていまして…。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              unlockStatementIds: ['c6_s4'],
              feedbackTag: 'partial',
              coachingFeedback:
                '筋の良い確認です！納期遅延を減らす、という方向性は見えました。ただ、止まっている時間の中身はまだ不明です。現場の大塚工場長の追加証言④で、「ライン停止の中身を分解」か「段取り替え計画の作り方確認」を当てて真因を確定しよう。',
            },
            default_miss: {
              playerQuestion: '突発停止という点について、別の観点から確認させてください。',
              dialogue:
                '突発停止は、とにかく減らしたいんです。…ちょっと質問の意図が分かりかねますが。',
              expression: 'guarded',
              trustDelta: -6,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：停止の中身が不明なまま別の切り口を当てても、「とにかく減らしたい」で返されて終わります。代わりに「ライン停止の中身を分解」か「数字・頻度を聞く」で、何がどのくらい止まっているかを聞こう。',
            },
          },
          chainReactions: {
            c06_stop_breakdown: {
              playerQuestion:
                '大塚さん、止まっている時間を故障とそれ以外に分けると、稼働を一番落としているのは何ですか？',
              speakerId: 'c6_otsuka',
              dialogue:
                '実は、突発故障よりも、特注が割り込んだときの段取り計画の組み直しと、第3ラインのチョコ停の方が稼働を削っています。計画の組み直しは、ベテラン班長が生産管理システムの受注一覧を見ながらホワイトボードとExcelで毎日2時間。チョコ停は第3ラインで1日14回ほど出ているんです。',
              expression: 'impressed',
              trustDelta: 5,
              revealTo: 'unlocked',
              feedbackTag: 'critical',
              cutInText: '稼働ロスの真因を分解！',
              coachingFeedback:
                '完璧な分解チェイン！停止の内訳を聞いて、稼働を落とす真因が「計画の作り直しとチョコ停」という泥臭い実態（P-01）を確定しました。AP返却ボーナスも獲得！',
              comboTrigger: {
                group: 'discovery',
                apRefund: 1,
                bonusTrust: 5,
                label: '分解チェイン！',
              },
            },
            card_summarize: {
              playerQuestion:
                '整理させてください。突発停止を減らして納期遅延をなくしたい。ただ、止まっている時間の中身は、これから確認が必要、という理解で合っていますか？',
              speakerId: 'c6_hayami',
              dialogue:
                'ええ、その理解で合っています。中身については、現場の大塚の方が私より詳しいので、話を聞いてみてください。',
              expression: 'neutral',
              trustDelta: 4,
              revealTo: 'hinted',
              unlockStatementIds: ['c6_s4'],
              feedbackTag: 'partial',
              coachingFeedback:
                '室長の言葉からは、停止の中身はまだ確定できません。聞けた範囲（停止を減らしたいという方向性と、中身は未確認であること）に絞れたのは良い判断です。現場の大塚工場長の追加証言④が出たら、「ライン停止の中身を分解」か「数字・頻度を聞く」で中身を聞こう。',
            },
          },
        },
        {
          id: 'c6_t2',
          phrase: '全ラインにIoTセンサーとAI',
          panelId: 'c6_p_ot_mine',
          effectiveCardIds: ['c06_ot_boundary', 'c06_ai_fit'],
          partialCardIds: ['c06_stop_breakdown', 'card_concrete', 'card_why_now'],
          highRiskSafeCondition: {
            requiredUnlockedPanelIds: ['c6_p_root'],
          },
          unsafeReactions: {
            c06_ai_fit: {
              playerQuestion:
                'そもそも全ラインにIoTとAIなんて、本当に必要なんでしょうか？',
              dialogue:
                'はあ！？ スマートファクトリー化を進めたいから御社に相談しているのに、まだ現場の話も聞かずに「必要ない」ですか！ 話になりませんね！',
              expression: 'angry',
              trustDelta: -20,
              feedbackTag: 'landmine_hit',
              cutInText: '早すぎるツッコミ！',
              coachingFeedback:
                'ハイリスク失敗の原因：稼働を落としている実態（P-01）をまだ確定できていないまま「全自動は不要」と切り出し、ただの否定と受け取られました。まず「ライン停止の中身を分解」で実態を掴み、根拠を握ってから切り込もう。',
            },
          },
          reactions: {
            c06_ai_fit: {
              playerQuestion:
                '稼働を落としているのが計画の組み直しとチョコ停なら、全ラインを全自動にする前に、まず1ラインで見える化する手もありませんか？ 本当に全ライン分のIoTとAIまで必要でしょうか？',
              speakerId: 'c6_kajiwara',
              dialogue:
                '室長、私から補足してもよろしいでしょうか。実は主力の工作機械の制御系は古く、外部とのつなぎ方に大きな制約があります。全ラインに一斉にというのは、設備側からすると簡単ではありません。',
              expression: 'sweating',
              trustDelta: 6,
              revealTo: 'hinted',
              unlockStatementIds: ['c6_s5'],
              feedbackTag: 'partial',
              cutInText: '制御系の壁の気配！',
              coachingFeedback:
                '現場実態（P-01）を根拠に「その規模は本当に必要か」と切り込み、設備担当から制御系の制約という本音の輪郭を引き出しました。否定ではなく軽い進め方の提案として語れたのが良い点です。次は「制御系ネットワークの接続境界確認」で、何が許されて何が許されないかを具体的に聞き、実態を確定しよう。',
            },
            c06_ot_boundary: {
              playerQuestion:
                '全ラインにIoTセンサーを入れる場合、主力の工作機械の制御系は、いま外部のネットワークとどうつながっていますか？',
              dialogue:
                '制御系の接続ですか…。センサーを付ければデータは取れるものと思っていましたが、そのあたりは設備・制御の梶原の方が詳しいので、確認してもらえますか。',
              expression: 'sweating',
              trustDelta: 5,
              revealTo: 'hinted',
              unlockStatementIds: ['c6_s5'],
              feedbackTag: 'partial',
              cutInText: '制御系の気配！',
              coachingFeedback:
                '良い一歩！制御系の接続に確認すべき壁がありそうだという違和感が見え、設備担当の追加証言⑤が出現しました。次は梶原課長に同じカードで、外部とのつながりと書き込みの可否を具体的に聞いて地雷を確定しよう。',
            },
            c06_stop_breakdown: {
              playerQuestion:
                '全ラインにセンサーを入れるとのことですが、まず止まっている時間の中身を、ライン別に分けて教えていただけますか？',
              dialogue:
                '内訳ですか。ラインごとの細かい数字は、これから整理するところでして…。設備側の話も含めて、梶原にも聞いてもらった方がよさそうです。',
              expression: 'sweating',
              trustDelta: 3,
              revealTo: 'hinted',
              unlockStatementIds: ['c6_s5'],
              feedbackTag: 'partial',
              coachingFeedback:
                '全ライン一律の構想に対して、実態の数字がまだ無い輪郭が見えました。次は梶原課長の追加証言⑤に「制御系ネットワークの接続境界確認」を当てて、設備側の実態を確定しよう。',
            },
            card_concrete: {
              playerQuestion:
                '全ラインというのは、全部で何本のラインで、そのうち制御系の古さはどのくらいの設備が占めていますか？',
              dialogue:
                '全部で8ラインです。古い設備の割合までは正確に把握していませんが、新しいものばかりではないはずです。接続の詳細は梶原の方が詳しいと思います。',
              expression: 'guarded',
              trustDelta: 3,
              revealTo: 'hinted',
              unlockStatementIds: ['c6_s5'],
              feedbackTag: 'partial',
              coachingFeedback:
                '「8ライン」という規模は掴めましたが、設備の古さと接続の実態はまだ不明です。追加証言⑤で「制御系ネットワークの接続境界確認」を当てて、実態を確かめよう。',
            },
            card_why_now: {
              playerQuestion:
                '全ラインに同時に入れたい背景には、何か社内の事情があるのでしょうか？',
              dialogue:
                '設備投資枠が来年度に一括で確保できそうなので、その枠で全体を整えたいんです。ライン別の事情までは、まだ詰めきれていませんが。',
              expression: 'sweating',
              trustDelta: 3,
              revealTo: 'hinted',
              unlockStatementIds: ['c6_s5'],
              feedbackTag: 'partial',
              coachingFeedback:
                '全ライン同時の背景（投資枠の事情）は見えましたが、設備側の制約はまだ聞けていません。続けて「制御系ネットワークの接続境界確認」で、実際につなげるのかを確認しよう。',
            },
            default_miss: {
              playerQuestion: '全ラインのIoT導入について、別の観点から確認させてください。',
              dialogue:
                'IoTもAIも、今のスマートファクトリーには欠かせない技術ですから、方向性としては間違っていないと思うのですが…。',
              expression: 'guarded',
              trustDelta: -6,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：「全ラインにIoTとAI」という看板に別の切り口を当てても、トレンドを理由に返されます。代わりに「制御系ネットワークの接続境界確認」で、設備をどうつなぐのかを聞こう。',
            },
          },
          chainReactions: {
            // 輪郭（hinted）が出たあとの別切り口／再確認: 減点せず設備側の追加証言へ案内する
            c06_stop_breakdown: {
              playerQuestion:
                '全ラインに導入する前提として、ライン別の止まり方の内訳は整理されていますか？',
              dialogue:
                'ライン別の内訳はまだ手元で整理できていないんです。設備のつなぎ方や条件については、設備・制御の梶原の方が詳しいので、確認してもらえますか。',
              expression: 'sweating',
              trustDelta: 0,
              revealTo: 'hinted',
              unlockStatementIds: ['c6_s5'],
              feedbackTag: 'partial',
              coachingFeedback:
                '室長からはライン別の内訳までは出てきませんでした。設備担当の追加証言⑤へ切り替え、「制御系ネットワークの接続境界確認」で外部とのつながりと書き込みの可否を具体的に聞こう。',
            },
            card_why_now: {
              playerQuestion:
                '全ラインに同時に入れたい背景には、どんな社内の事情があるのでしょうか？',
              dialogue:
                '来年度の設備投資枠で全体を整えたいという事情があるんです。ただ、設備側でどこまでつなげるかは、梶原に聞いてもらった方が確かです。',
              expression: 'sweating',
              trustDelta: 0,
              revealTo: 'hinted',
              unlockStatementIds: ['c6_s5'],
              feedbackTag: 'partial',
              coachingFeedback:
                '全ライン同時の背景（来年度の投資枠）は確認できました。設備側の制約を確定させるには、設備担当の追加証言⑤に切り替え、「制御系ネットワークの接続境界確認」で外部とのつながりと書き込みの可否を具体的に聞こう。',
            },
            c06_ot_boundary: {
              playerQuestion:
                '梶原さん、主力の工作機械の制御系は外部とどうつながっていて、データを読むのと書き込むのとで、どこまで許されていますか？',
              speakerId: 'c6_kajiwara',
              dialogue:
                '主力機は20〜30年前のPLCで、制御ネットワークは外部と完全に遮断しています。クラウドへの直結も、制御への自動書き込みも、制御安全の面で認められません。参照だけなら、外付けのセンサーと片方向の収集の形に限られます。',
              expression: 'impressed',
              trustDelta: 5,
              revealTo: 'unlocked',
              feedbackTag: 'landmine_hit',
              cutInText: '制御系の壁を確定！',
              coachingFeedback:
                '完璧な「接続確認→境界確認」チェイン！レガシーPLCの外部遮断・書き込み禁止という地雷（LM-01）を確定し、AP返却と信頼ボーナスも獲得しました。',
              comboTrigger: {
                group: 'tech',
                apRefund: 1,
                bonusTrust: 5,
                label: '制御系チェイン！',
              },
            },
            card_summarize: {
              playerQuestion:
                '整理させてください。全ラインにIoTを入れるには、主力設備の制御系とのつなぎ方に、先に確かめるべき条件があるらしい、という理解で合っていますか？',
              speakerId: 'c6_kajiwara',
              dialogue:
                'ええ、そこは大事な点です。ただ、何が許されて何が許されないかは、きちんと具体的に聞いてもらった方が誤解がないと思います。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              cutInText: '論点を整理！',
              coachingFeedback:
                '聞けた範囲（制御系に確かめるべき条件がある）に絞った整理は正しい判断です。ただ、何が禁止で何なら許されるかという具体的な線はまだ確定していないので、ここでは確定しません。「制御系ネットワークの接続境界確認」で、外部とのつながりと書き込みの可否を具体的に聞こう。',
            },
          },
        },
      ],
    },
    {
      id: 'c6_s2',
      speakerId: 'c6_hayami',
      topicLabel: '② 異常検知と進め方',
      text: '異常を検知したらAIが自動でラインを止めて、保全も計画も組み替える形が理想です。来年度の設備投資枠を確保したいので、3ヶ月でまず形にしたいですね。',
      initiallyVisible: true,
      defaultExpression: 'neutral',
      targets: [
        {
          id: 'c6_t3',
          phrase: '異常を検知したらAIが自動でラインを止めて',
          panelId: 'c6_p_data_mine',
          effectiveCardIds: ['c06_failure_log', 'c06_ai_fit'],
          partialCardIds: ['c06_stop_breakdown', 'card_concrete', 'card_why_now'],
          highRiskSafeCondition: {
            requiredUnlockedPanelIds: ['c6_p_root'],
          },
          unsafeReactions: {
            c06_ai_fit: {
              playerQuestion:
                '異常を自動で検知して止めるなんて、本当に必要なんでしょうか？',
              dialogue:
                '予知保全はこの構想の核心です。まだ現場の実態も聞かずに「必要ない」と言われても、納得できませんね。',
              expression: 'angry',
              trustDelta: -20,
              feedbackTag: 'landmine_hit',
              cutInText: '時期尚早のツッコミ！',
              coachingFeedback:
                'ハイリスク失敗の原因：稼働を落としている実態（P-01）を掴む前に、構想の核心である自動停止を否定から入り、聞く耳を持たない印象を与えました。まず「ライン停止の中身を分解」で実態を握り、根拠を持ってから切り込もう。',
            },
          },
          questionChoices: {
            c06_failure_log: [
              {
                id: 'c6_t3_c06_failure_log_best',
                utterance:
                  'AIに自動で止めてもらうには、学習のもとになる重大故障の記録が必要だと思います。過去にどのくらいの件数があり、実際に止めるとなったとき、現場にはどんな影響が出ますか？',
                grade: 'best',
                coachingFeedback:
                  'プロの聞き方：自動停止の前提になる「故障の記録の件数」と「止めた時の現場への影響」を、構想を否定せずにセットで確認しています。予知AIの現実性を、事実で一緒に確かめる姿勢が伝わります。',
              },
              {
                id: 'c6_t3_c06_failure_log_ok',
                utterance:
                  'AIが自動で止める仕組みは魅力的ですね。精度の面では、これまでの故障の記録は十分にありますか？',
                grade: 'ok',
                dialogueOverride:
                  '十分かどうかは、件数を数えてみないと何とも言えませんね。止めた時の影響も含めて、きちんと確かめた方がいいと思います。',
                expressionOverride: 'sweating',
                trustDeltaOverride: -2,
                revealOverride: 'hinted',
                coachingFeedback:
                  '惜しい点：「十分にありますか？」と聞くと、「何とも言えない」で返されて具体的な件数や影響が出ません。「何件あるか」と「止めた時の現場への影響」を名指しで聞くとベストです。',
              },
              {
                id: 'c6_t3_c06_failure_log_bad',
                utterance:
                  '故障の記録が少なければ、AIの自動停止なんて成り立ちませんよね？ もう無理筋だと思いますが。',
                grade: 'bad',
                dialogueOverride:
                  '無理筋と決めつけて話を進められると困ります。件数もまだ確かめていないのに、結論だけ先に出されても、現場も設備も動けません。',
                expressionOverride: 'guarded',
                trustDeltaOverride: -12,
                coachingFeedback:
                  'NGの理由：記録の件数も聞かないまま「成り立たない」「無理筋」と結論を先に突きつけたため、相手は構想と現場の両方を否定されたと受け取り防御に回りました。事実を断定せず、「記録は何件あって、止めた時に現場はどうなりますか」と質問の形にしましょう。',
              },
            ],
          },
          reactions: {
            c06_failure_log: {
              playerQuestion:
                'AIに自動で止めてもらうには、重大故障の記録が何件あるか、そして実際に止めるとなったときの現場への影響がどうなるか、確認させてもらえますか？',
              speakerId: 'c6_otsuka',
              dialogue:
                '誤報でラインを止めると、1時間で100万円近い損失になります。だから現場は、AIに任せて止めるのは正直怖いんです。故障の記録の件数は、設備の梶原の方が詳しいと思います。',
              expression: 'sweating',
              trustDelta: 5,
              revealTo: 'hinted',
              unlockStatementIds: ['c6_s6'],
              feedbackTag: 'partial',
              cutInText: '誤報の重さが見えた！',
              coachingFeedback:
                '良い一歩！誤報停止の重さという現場の本音が見え、設備担当の追加証言⑥が出現しました。次は梶原課長に同じカードで、重大故障の記録の件数を具体的に聞いて、故障データの実態を確定しよう。',
            },
            c06_ai_fit: {
              playerQuestion:
                '稼働を落としているのが計画の組み直しとチョコ停なら、異常で自動停止する前に、まず見える化と班長判断でも足りませんか？ 本当に自動停止まで必要でしょうか？',
              speakerId: 'c6_otsuka',
              dialogue:
                '室長、現場から言わせてください。誤報でラインを止めれば1時間で100万円近い損失です。AIに止めさせる前に、異常の兆候を班長に知らせる形でも、現場には大きな助けになります。',
              expression: 'sweating',
              trustDelta: 6,
              revealTo: 'hinted',
              unlockStatementIds: ['c6_s6'],
              feedbackTag: 'partial',
              cutInText: '自動停止への違和感！',
              coachingFeedback:
                '現場実態（P-01）を根拠に「自動停止まで必要か」と切り込み、現場の工場長から誤報停止の重さという本音の輪郭を引き出しました。否定ではなく軽い代案として語れたのが良い点です。次は「故障履歴と誤報コスト確認」で、学習に使える重大故障の記録の件数を聞いて確定しよう。',
            },
            c06_stop_breakdown: {
              playerQuestion:
                '異常を検知して止める対象は、故障のうち、どのくらいの割合を想定されていますか？ 止まっている時間の内訳も教えてください。',
              dialogue:
                '割合までは出していません。ただ、突発の故障が一番怖いので、そこを予知したいんです。故障の記録の件数は、設備の梶原に聞いてもらえますか。',
              expression: 'sweating',
              trustDelta: 3,
              revealTo: 'hinted',
              unlockStatementIds: ['c6_s6'],
              feedbackTag: 'partial',
              coachingFeedback:
                '「故障を予知したい」という動機は見えましたが、記録の量と誤報の影響はまだ不明です。次は「故障履歴と誤報コスト確認」で、自動停止の前提を確かめよう。',
            },
            card_concrete: {
              playerQuestion:
                '自動で止める対象の異常は、これまでに年に何回くらい起きていて、止まる時間はどのくらいでしたか？',
              dialogue:
                '年に何回…。大きな故障は、毎年数件はあったと思います。細かい件数と、止まった時間の集計は、これから整理するところです。',
              expression: 'guarded',
              trustDelta: 3,
              revealTo: 'hinted',
              unlockStatementIds: ['c6_s6'],
              feedbackTag: 'partial',
              coachingFeedback:
                '「毎年数件」という少なさの輪郭は引き出せましたが、正確な件数と損失はまだ不明です。追加証言⑥で「故障履歴と誤報コスト確認」を当てて、実態を確かめよう。',
            },
            card_why_now: {
              playerQuestion:
                '自動で止める形が理想とのことですが、自動にしたい理由は何でしょうか？',
              dialogue:
                '夜間や休日は、人が気づくのが遅れて被害が広がるからです。ただ、止めた時の影響まで含めて考えたことは、まだ多くなくて…。',
              expression: 'sweating',
              trustDelta: 3,
              revealTo: 'hinted',
              unlockStatementIds: ['c6_s6'],
              feedbackTag: 'partial',
              coachingFeedback:
                '自動化したい理由（夜間・休日の遅れ）は見えましたが、止めた時の影響はまだ聞けていません。続けて「故障履歴と誤報コスト確認」で、止めることの重さを確認しよう。',
            },
            default_miss: {
              playerQuestion: 'AIによる自動停止について、別の観点から確認させてください。',
              dialogue:
                '自動で止められれば、被害は小さくできるはずです。細かい点は、これから詰めていきますので…。',
              expression: 'guarded',
              trustDelta: -6,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：自動停止という理想に別の切り口を当てても、「これから詰める」で返されます。代わりに「故障履歴と誤報コスト確認」で、学習できる記録の量と誤報の損失を聞こう。',
            },
          },
          chainReactions: {
            c06_failure_log: {
              playerQuestion:
                '梶原さん、重大故障の記録は過去に何件あって、AIに学ばせるのに足りる量でしょうか？ 止めた時の影響についても教えてください。',
              speakerId: 'c6_kajiwara',
              dialogue:
                '重大故障は過去5年で12件、年に2〜3件です。故障の事例から学ばせるには全く足りません。しかも工場長の試算では、誤報で止めれば1時間あたり約100万円の損失です。自動停止ではなく、兆候のアラートと班長の判断が現実的です。',
              expression: 'impressed',
              trustDelta: 5,
              revealTo: 'unlocked',
              feedbackTag: 'landmine_hit',
              cutInText: '自動停止の壁を確定！',
              coachingFeedback:
                '完璧な「誤報コスト→記録件数」チェイン！教師データ不足と誤報停止の損失という地雷（LM-02）を確定し、AP返却と信頼ボーナスも獲得しました。',
              comboTrigger: {
                group: 'tech',
                apRefund: 1,
                bonusTrust: 5,
                label: '故障データチェイン！',
              },
            },
            card_summarize: {
              playerQuestion:
                '整理させてください。AIが自動でラインを止めるには、学習のもとになる故障の記録と、止めた時の影響という前提を、先に確かめる必要がある、という理解で合っていますか？',
              speakerId: 'c6_otsuka',
              dialogue:
                'ええ、そこは確かめてほしいところです。止めた時の損失の試算は私の方で持っていますし、記録が何件あるかは設備の梶原が詳しいです。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              cutInText: '論点を整理！',
              coachingFeedback:
                '確かめるべき前提（記録の件数と止めた時の影響）に絞った整理は正しい判断です。誤報で止めた時の損失をすでに聞けていれば、そこは確認済みです。ただ、学習に使える重大故障の正確な件数はまだ聞けていないので、ここでは確定しません。「故障履歴と誤報コスト確認」で、件数を具体的に聞こう。',
            },
          },
        },
        {
          id: 'c6_t4',
          phrase: '3ヶ月でまず形に',
          panelId: 'c6_p_budget',
          effectiveCardIds: ['card_budget_deadline'],
          partialCardIds: ['card_why_now', 'card_concrete'],
          reactions: {
            card_budget_deadline: {
              playerQuestion:
                '3ヶ月という期間と、パイロットで使えるご予算の上限を教えてください。',
              speakerId: 'c6_hayami',
              dialogue:
                '期間は3ヶ月で、予算は1,000万円までです。来年度の枠に繋げるための検証なので、結果が出なければ先には進めません。',
              expression: 'neutral',
              trustDelta: 6,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              cutInText: '期間と予算が見えた！',
              coachingFeedback:
                '室長から「3ヶ月・1,000万円」という期間と予算を握れました。対象範囲（どのラインで試すか）と工事の制限はまだ聞けていません。この発言にもう一度「予算と期限は？」を当てるか、「数字・頻度を聞く」で規模を聞き切ると、枠が確定します。',
            },
            card_why_now: {
              playerQuestion:
                '3ヶ月で形にしたいという背景には、何か社内の予定があるのでしょうか？',
              dialogue:
                '来年度の設備投資枠の申請が、3ヶ月後なんです。その時までに、効果の見込みを示したいと思っています。',
              expression: 'sweating',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '期限の背景（投資枠の申請）が少し見えました。次は「数字・頻度を聞く」（または「予算と期限は？」）で、具体的な枠（予算・対象範囲・工事の制限）を確定させよう。',
            },
            card_concrete: {
              playerQuestion:
                '『3ヶ月でまず形に』とのことですが、3ヶ月で動かすのは何ライン分で、どのくらいの規模を想定されていますか？',
              dialogue:
                'まずはどこか1本で、とは考えています。金額の目安も社内にはあるのですが、どのラインで試すかや工事の条件と合わせて整理しないと、数字だけ先にお伝えするのは控えたくて…。',
              expression: 'guarded',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '筋の良い確認です！「まず1本で」という規模感と、金額の目安が社内にあることは見えてきました。次は聞く項目（予算上限・対象ライン・工事の制限）を絞ってもう一段深掘りするか、「予算と期限は？」で枠を確定させよう。「整理・合意形成」は方向性の確認のみで確定はしません。',
            },
            default_miss: {
              playerQuestion: '3ヶ月という期間について確認させてください。',
              dialogue:
                '期間は目標としては3ヶ月ですが…。何を確かめたいのか、少し掴みかねています。',
              expression: 'guarded',
              trustDelta: -5,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：期間の話に、枠と関係の薄い切り口を当てたため、室長には質問の狙いが伝わりませんでした。代わりに「予算と期限は？」でストレートに枠を聞くか、「目的・成功条件を聞く」で期限の背景を聞いてから「数字・頻度を聞く」で予算・対象ライン・工事の制限を確認しよう。',
            },
          },
          chainReactions: {
            card_concrete: {
              playerQuestion:
                '3ヶ月で形にするための枠として、使える予算の上限と、最初に試す対象のライン、ラインを止めて工事できる時期の制限を、具体的に教えてください。',
              speakerId: 'c6_hayami',
              dialogue:
                'パイロットの枠は1,000万円・3ヶ月です。対象と工事の条件もあわせてお伝えすると、大塚からは「まずボトルネックの第3ライン1本で」と言われています。私は全ラインの構想も捨てていませんが、パイロットの対象としてはそこが筋でしょう。それと、24時間動かしているので、ラインを止める改造ができるのはGWとお盆だけ。それ以外は止めずにできる作業に限られます。',
              expression: 'neutral',
              trustDelta: 6,
              revealTo: 'unlocked',
              feedbackTag: 'critical',
              cutInText: '枠を確定！',
              coachingFeedback:
                '「輪郭→具体的な数字」の流れで制約（C-01）を確定！予算・対象ライン・工事の制限を数字で引き出せました。AP返却ボーナスも獲得！',
              comboTrigger: {
                group: 'constraint',
                apRefund: 1,
                bonusTrust: 5,
                label: '制約確定チェイン！',
              },
            },
            card_summarize: {
              playerQuestion:
                '整理させてください。ここまで伺った期限や条件を前提にしつつ、どのラインで試すかや工事の条件まで含めた枠は、まだこの場で固まっていない、という理解で合っていますか？',
              speakerId: 'c6_hayami',
              dialogue:
                'ええ、その通りです。社内で考えている目安はありますが、対象ラインや工事の条件まではまだお話ししていませんでした。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              cutInText: '現状を整理！',
              coachingFeedback:
                'ここまで聞けた範囲を前提に、「対象ラインと工事の条件が未聴取」という点を整理できました。期間や予算の上限をすでに聞けていれば、そこは確認済みです。残りの対象範囲と工事の制限は、「予算と期限は？」か「数字・頻度を聞く」で具体的に聞いて確定させよう。',
            },
            card_budget_deadline: {
              playerQuestion:
                'パイロットの枠を固めるために、予算と期間の目安に加えて、最初に試す対象のラインと、ラインを止めて工事できる時期の制限を教えてください。',
              speakerId: 'c6_hayami',
              dialogue:
                '予算1,000万円・3ヶ月の枠で、対象は大塚から「まずボトルネックの第3ライン1本で」と言われています。私は全ラインの構想も捨てていませんが、パイロットの対象としてはそこが筋でしょう。それと、24時間動かしているので、ラインを止める改造ができるのはGWとお盆だけ。それ以外は止めずにできる作業に限られます。',
              expression: 'neutral',
              trustDelta: 6,
              revealTo: 'unlocked',
              feedbackTag: 'critical',
              cutInText: '枠を確定！',
              coachingFeedback:
                '「輪郭→具体的な枠」の流れで制約（C-01）を確定！予算だけでなく、対象ラインと工事の制限まで押さえられました。AP返却ボーナスも獲得しました。',
              comboTrigger: {
                group: 'constraint',
                apRefund: 1,
                bonusTrust: 5,
                label: '制約確定チェイン！',
              },
            },
          },
        },
      ],
    },
    {
      id: 'c6_s3',
      speakerId: 'c6_otsuka',
      topicLabel: '③ 現場の声',
      text: '製造の大塚です。うちの第3ラインは稼働率がなかなか上がらなくて、現場はずっとバタバタしているんです。',
      initiallyVisible: true,
      defaultExpression: 'neutral',
      targets: [
        {
          id: 'c6_t5',
          phrase: '稼働率がなかなか上がらなくて',
          panelId: 'c6_p_metric',
          effectiveCardIds: ['card_concrete'],
          partialCardIds: ['card_why_now', 'c06_stop_breakdown', 'c06_changeover_flow', 'c06_ai_fit'],
          highRiskSafeCondition: {
            requiredUnlockedPanelIds: ['c6_p_root'],
          },
          unsafeReactions: {
            c06_ai_fit: {
              playerQuestion:
                '稼働率が上がらないなら、そもそも全自動なんて要らないのでは？',
              dialogue:
                '現場が走り回っている話をしているのに、いきなり「要らない」と言われても…。私は少しでも楽にしたくて相談しているんです。',
              expression: 'angry',
              trustDelta: -20,
              feedbackTag: 'landmine_hit',
              cutInText: '現場の気持ちを無視…！',
              coachingFeedback:
                '失敗の原因：稼働率が上がらない中身（何がロスなのか）をまだ掴めていないのに、全自動の要否から切り出し、話を聞かない印象を与えました。まず「ライン停止の中身を分解」で実態（P-01）を押さえ、「数字・頻度を聞く」で現状の稼働率を数字にしてから、軽い進め方を提案しよう。',
            },
          },
          reactions: {
            card_concrete: {
              playerQuestion:
                '稼働率が上がらないとのことですが、第3ラインの稼働率は今どのくらいで、目標はどのくらいでしょうか？',
              dialogue:
                '第3ラインの稼働率は、いま68%ほどです。目標は75%まで上げることなのですが、何がどこまで改善すれば達成と言えるのかは、まだ整理できていません。',
              expression: 'neutral',
              trustDelta: 6,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              cutInText: '稼働率が数字に！',
              coachingFeedback:
                '稼働率68%・目標75%を数字で掴めました。ただ「稼働率のほかに何を追えば改善を説明できるか」という物差しはまだ聞けていません。次は補助指標に絞ってもう一段深掘りするか、「目的・成功条件を聞く」で目標達成をどう説明したいかを聞き、成功指標（P-02）を確定させよう。',
            },
            card_why_now: {
              playerQuestion:
                '稼働率が上がらないとのことですが、何がどう良くなれば「成功」と言えそうでしょうか？',
              dialogue:
                '目標の稼働率には届かせたいんです。ただ、急な特注の割り込みが増えて毎日の段取りが安定しないので、どこを良くすれば届くのか、まだ整理できていなくて。',
              expression: 'sweating',
              trustDelta: 4,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '成功のイメージ（目標に届かせたい）と、特注の割り込みという背景の輪郭が掴めました。ただ現状値と目標値はまだ数字になっていないので、「数字・頻度を聞く」で成功指標を確定させよう。',
            },
            c06_stop_breakdown: {
              playerQuestion:
                '稼働率が上がらない原因を、停止や遅れの内訳に分けると、どこが一番大きいのでしょうか？',
              dialogue:
                '内訳でいうと、故障よりも、毎朝の段取りの組み直しと細かい停止の方が効いている、というのが私の実感です。ただ、それが減ったとして、稼働率がどこまで上がれば成功なのか、という線はまだ引けていなくて。',
              expression: 'sweating',
              trustDelta: 4,
              revealTo: 'hinted',
              additionalPanelUpdates: [{ panelId: 'c6_p_root', revealTo: 'hinted' }],
              unlockStatementIds: ['c6_s4'],
              feedbackTag: 'partial',
              coachingFeedback:
                '「故障より段取りの組み直しと細かい停止」という内訳の輪郭（P-01）と、成功の線引きがまだ無いこと（P-02）が見えました。内訳の数字は大塚工場長の追加証言④で深掘りし、ここでは同じ聞き方を重ねず、「目的・成功条件を聞く」など別の切り口で現状と目標を確認し、成功指標（P-02）を確定させよう。',
            },
            c06_changeover_flow: {
              playerQuestion:
                '現場がバタバタしているとのことですが、急な特注が入ったときの段取り替えの順番は、毎朝どのように組み直しているのでしょうか？',
              dialogue:
                '急な特注が割り込むたびに、ベテラン班長が毎朝ホワイトボードとExcelで順番を作り直しているんです。ただ、それが減ったとして稼働率をどこまで上げれば成功かは、また別に整理しないとですね。',
              expression: 'sweating',
              trustDelta: 4,
              revealTo: 'hinted',
              additionalPanelUpdates: [{ panelId: 'c6_p_root', revealTo: 'hinted' }],
              feedbackTag: 'partial',
              coachingFeedback:
                '特注の割り込みで毎朝順番を組み直している輪郭（P-01）を掴めました！段取りの詳細は①の「突発停止をゼロに」から掘り下げて確かめ、ここでは「数字・頻度を聞く」か「目的・成功条件を聞く」で稼働率の物差し（P-02）を確定させよう。',
            },
            c06_ai_fit: {
              playerQuestion:
                '稼働率が上がらない主因が計画やチョコ停にあるなら、全自動にする前に、まず見える化から始める方が早くありませんか？',
              dialogue:
                'そうですね…私たちも「全部AIで自動」より、毎朝の組み直しとチョコ停が減るだけで十分助かります。ただ、どこまで減れば成功なのか、目標の数字はまだ決めきれていなくて。',
              expression: 'sweating',
              trustDelta: 6,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              cutInText: '軽い進め方を提案！',
              coachingFeedback:
                '稼働を落とす実態（P-01）を押さえたうえで、全自動より軽い進め方を提案できたので、現場の共感を得られました。この話題で成功指標まで固めるなら、先に「数字・頻度を聞く」で現状と目標を確認し、全自動の要否の検討は設備や制御系を聞くターゲットで行おう。',
            },
            default_miss: {
              playerQuestion: '第3ラインの稼働の件について、別の観点から確認させてください。',
              dialogue:
                '稼働が上がらないのは事実なんですが、その聞き方だと何を知りたいのか私には掴みにくいです。',
              expression: 'guarded',
              trustDelta: -6,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：「稼働率が上がらない」という曖昧な悩みに、数字を聞かない別の切り口を当てました。代わりに「数字・頻度を聞く」で現状の稼働率・目標・内訳を確認しよう。',
            },
          },
          chainReactions: {
            card_concrete: {
              playerQuestion:
                '第3ラインの稼働率のほかに、目標を達成した理由を説明するには、どんな数字をあわせて追えばよいでしょうか？',
              dialogue:
                '稼働率（現状68%→目標75%）だけだと、何が効いたのか説明できません。ラインが止まった回数と、段取りや計画づくりにかかる時間も週ごとに追えば、改善の理由まで数字で確認できます。',
              expression: 'impressed',
              trustDelta: 6,
              revealTo: 'unlocked',
              feedbackTag: 'critical',
              cutInText: '定量チェイン！',
              coachingFeedback:
                '「現状→改善の物差し」のチェインで成功指標（P-02）を確定！曖昧な悩みを、検証できる目標に落とし込めました。',
            },
            card_why_now: {
              playerQuestion:
                '目標の稼働率に届いたと役員に説明するには、稼働率のほかにどんな数字を追えばよいでしょうか？ 現状と目標の稼働率もあわせて教えてください。',
              dialogue:
                '稼働率は今68%ほどで、目標は75%です。ただ稼働率だけだと、何が効いたのか説明できません。ラインが止まった回数と、段取りや計画づくりにかかる時間も週ごとに追えば、改善の理由まで数字で確認できます。',
              expression: 'impressed',
              trustDelta: 5,
              revealTo: 'unlocked',
              feedbackTag: 'critical',
              cutInText: 'ゴールを数字に！',
              coachingFeedback:
                '「悩みの輪郭→成功をどう説明するか」と目的側から掘り下げ、成功指標（P-02）を確定！主指標の稼働率に加えて、改善の理由を示す補助指標まで引き出せました。',
            },
            card_summarize: {
              playerQuestion:
                '整理させてください。第3ラインの稼働率は目標に届いておらず、現場はバタバタしている。あとは『どこまで改善すれば成功と言えるか』の物差しを決める必要がある、という理解で合っていますか？',
              dialogue:
                'はい、稼働率が上がらず現場は走り回っています。ただ、どこまで改善すれば成功なのか、物差しの線引きはまだ決められていなくて。',
              expression: 'neutral',
              trustDelta: 4,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              cutInText: '悩みを言語化！',
              coachingFeedback:
                '聞けた「稼働率が目標に届かない」という範囲を整理できました。現状値と目標値をすでに聞けていれば、そこは確認済みです。まだ決まっていないのは「何を追えば改善を説明できるか」という物差しです。「数字・頻度を聞く」か「目的・成功条件を聞く」で物差しまで確認し、成功指標（P-02）を確定させよう。',
            },
          },
        },
      ],
    },
    // 追加証言①（c6_t1 から解放）: 輪郭だけを語り、数字は深掘りの返答で初めて出す
    {
      id: 'c6_s4',
      speakerId: 'c6_otsuka',
      topicLabel: '④ 計画とチョコ停の実態（追加証言）',
      text: '補足させてください。現場の感覚では、突発故障より、毎朝の段取りの組み直しと、ちょこちょこ止まる細かい停止の方が稼働を削っています。急な特注が割り込むたびに、ベテラン班長がホワイトボードとExcelで順番を作り直していまして。',
      initiallyVisible: false,
      defaultExpression: 'sweating',
      targets: [
        {
          id: 'c6_t6',
          phrase: 'ホワイトボードとExcelで順番を作り直していまして',
          panelId: 'c6_p_root',
          effectiveCardIds: ['c06_changeover_flow'],
          partialCardIds: ['card_concrete', 'card_summarize', 'card_why_now', 'c06_stop_breakdown'],
          questionChoices: {
            c06_changeover_flow: [
              {
                id: 'c6_t6_c06_changeover_flow_best',
                utterance:
                  '班長さんが順番を作り直しているとのことですが、毎朝どのくらいの時間がかかっていて、何を見ながら決めているのか教えていただけますか？ 第3ラインの細かい停止が1日にどのくらい出ているかも伺えると助かります。',
                grade: 'best',
                coachingFeedback:
                  'プロの聞き方：現場のやり方を否定せず、「誰が・何を見て・どのくらいの時間で」と作業の実態を具体的に聞き、あわせて細かい停止の回数も尋ねています。稼働ロスの主因を、現場の言葉と数字で引き出せる聞き方です。',
              },
              {
                id: 'c6_t6_c06_changeover_flow_ok',
                utterance: '班長さんの組み直しは、だいぶ大変なのでしょうか？',
                grade: 'ok',
                dialogueOverride:
                  'ええ、大変です。毎朝それなりの時間を取られています。どのくらいかと言われると、班長に確かめた方が正確ですが…。',
                expressionOverride: 'sweating',
                trustDeltaOverride: -2,
                revealOverride: 'hinted',
                coachingFeedback:
                  '惜しい点：「大変ですか？」と聞くと、気持ちは返ってきても時間や回数は出てきません。「毎朝どのくらいの時間で、何を見て決めているか」と作業を具体的に聞くとベストです。',
              },
              {
                id: 'c6_t6_c06_changeover_flow_bad',
                utterance:
                  'ホワイトボードとExcelで手作業なんて、今どき非効率ですよね？ AIで置き換えれば済む話ではないですか？',
                grade: 'bad',
                dialogueOverride:
                  'ホワイトボードは、班長が長年かけて作ったやり方なんです。中身も聞かずに「置き換えれば済む」と言われると、現場としてはいい気がしません。',
                expressionOverride: 'guarded',
                trustDeltaOverride: -12,
                coachingFeedback:
                  'NGの理由：作業の中身を聞く前に「非効率」と決めつけ、置き換えを前提にしたため、現場のやり方を否定されたと受け取られました。まず「毎朝どのくらいの時間で、何を見て決めているか」を聞き、実態を数字で掴んでから改善の話をしましょう。',
              },
            ],
          },
          reactions: {
            c06_changeover_flow: {
              playerQuestion:
                '急な特注が入ったときの段取り替えの順番は、誰が、何を見て、毎日どのくらいの時間をかけて組み直しているのでしょうか？',
              dialogue:
                'ベテランの班長が、生産管理システムから出した受注一覧とホワイトボード、Excelを見比べて決めています。毎朝2時間はかかりますし、班長が休むと順番が決まらずラインが遅れます。それとは別に、第3ラインでは細かい停止が1日14回ほど出ていて、積み重なると馬鹿になりません。',
              expression: 'impressed',
              trustDelta: 6,
              revealTo: 'unlocked',
              feedbackTag: 'critical',
              cutInText: '計画の組み直しが数字に！',
              coachingFeedback:
                '段取り計画の作り方を確認し、稼働を落としているのが班長の属人的な組み直し（毎朝2時間）と第3ラインのチョコ停（1日14回）だと確定しました。',
            },
            c06_stop_breakdown: {
              playerQuestion:
                '止まっている時間を、段取りの組み直し、細かい停止、故障に分けると、それぞれどのくらいになりますか？',
              dialogue:
                '組み直しは班長が毎朝2時間、細かいチョコ停は第3ラインで1日14回ほどです。故障で長く止まることもありますが、毎日のことではありません。日々の稼働を削っているのは、組み直しとチョコ停の方です。',
              expression: 'impressed',
              trustDelta: 6,
              revealTo: 'unlocked',
              feedbackTag: 'critical',
              cutInText: '真因ロック！',
              coachingFeedback:
                '停止の内訳を分解して真因を確定！依頼の「突発停止をゼロに」を、「計画の組み直しとチョコ停を減らす」へ再定義できたのがFDEの醍醐味です。',
            },
            card_concrete: {
              playerQuestion:
                'その組み直しには毎朝どのくらい時間がかかっていて、細かい停止は第3ラインで1日何回くらい出ていますか？',
              dialogue:
                '組み直しはベテラン班長が毎朝2時間かけています。チョコ停は第3ラインで1日14回ほど出ていて、故障よりもこちらの方が日々の稼働を削っています。',
              expression: 'impressed',
              trustDelta: 5,
              revealTo: 'unlocked',
              feedbackTag: 'critical',
              cutInText: '真因ロック！',
              coachingFeedback:
                '毎朝2時間の段取り組み直しと第3ラインのチョコ停（1日14回）という実数を引き出して真因（P-01）を確定しました！',
            },
            card_why_now: {
              playerQuestion:
                '組み直しの負担が減ったら、現場としては何が一番助かりますか？',
              dialogue:
                '班長が朝から現場に立てるようになることです。今は組み直しに追われて、ラインを見て回る時間がほとんど取れないんです。',
              expression: 'sweating',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '組み直しが班長の時間を奪っているという背景が見えました。ただ、どのくらいの時間なのか、誰が何を見て決めているのかはまだ確認できていません。「段取り替え計画の作り方確認」か「ライン停止の中身を分解」で真因を確定しよう。（「数字・頻度を聞く」でも時間と回数の輪郭を掴める）',
            },
            default_miss: {
              playerQuestion: 'その作業について確認させてください。',
              dialogue:
                '組み直しが大変なのは間違いないんですが、何をお知りになりたいのか、ちょっと掴みかねています。',
              expression: 'neutral',
              trustDelta: -4,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：現場が作業の実態を話し始めたところに、作業の中身と関係の薄い切り口を当てたため、質問の狙いが伝わりませんでした。代わりに「段取り替え計画の作り方確認」か「数字・頻度を聞く」で、組み直しの時間と細かい停止の回数を聞こう。',
            },
          },
          chainReactions: {
            c06_changeover_flow: {
              playerQuestion:
                '急な特注が入ったときの段取り替えの順番は、誰が、何を見て、毎日どのくらいの時間をかけて組み直しているのでしょうか？',
              dialogue:
                'ベテランの班長が、生産管理システムから出した受注一覧とホワイトボード、Excelを見比べて決めています。毎朝2時間はかかりますし、班長が休むと順番が決まらずラインが遅れます。それとは別に、第3ラインでは細かい停止が1日14回ほど出ていて、積み重なると馬鹿になりません。',
              expression: 'impressed',
              trustDelta: 5,
              revealTo: 'unlocked',
              feedbackTag: 'critical',
              cutInText: '計画チェイン！',
              coachingFeedback:
                '完璧な計画の確認チェイン！班長頼みの毎朝2時間の組み直しと、第3ラインのチョコ停（1日14回）という真因（P-01）を確定し、AP返却と信頼ボーナスも獲得しました。',
              comboTrigger: {
                group: 'discovery',
                apRefund: 1,
                bonusTrust: 5,
                label: '真因確定チェイン！',
              },
            },
            c06_stop_breakdown: {
              playerQuestion:
                '止まっている時間を、段取りの組み直し、細かい停止、故障に分けると、それぞれどのくらいになりますか？',
              dialogue:
                '組み直しは班長が毎朝2時間、細かいチョコ停は第3ラインで1日14回ほどです。故障で長く止まることもありますが、毎日のことではありません。日々の稼働を削っているのは、組み直しとチョコ停の方です。',
              expression: 'impressed',
              trustDelta: 5,
              revealTo: 'unlocked',
              feedbackTag: 'critical',
              cutInText: '分解チェイン！',
              coachingFeedback:
                '完璧な分解チェイン！輪郭だった「組み直しと細かい停止」を時間と回数に分解して、真因（P-01）を確定しました。AP返却と信頼ボーナスも獲得！',
              comboTrigger: {
                group: 'discovery',
                apRefund: 1,
                bonusTrust: 5,
                label: '真因確定チェイン！',
              },
            },
            card_summarize: {
              playerQuestion:
                '整理させてください。稼働を削っているのは、突発故障よりも、特注の割り込みによる毎朝の段取りの組み直しと、細かい停止の方だ、という理解で合っていますか？',
              dialogue:
                'ええ、現場の感覚はまさにそれです。どのくらいの時間と回数なのかは、班長の記録を見ればはっきり言えます。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              cutInText: '方向性を整理！',
              coachingFeedback:
                '工場長の実感を言語化できました。ただ、組み直しの時間やチョコ停の回数はまだ聞いていないので、真因はここでは確定しません。「数字・頻度を聞く」か「段取り替え計画の作り方確認」で数字を聞こう。',
            },
          },
        },
      ],
    },
    // 追加証言②（c6_t2 から解放）: 輪郭だけを語り、禁止事項の中身は深掘りの返答で初めて出す
    {
      id: 'c6_s5',
      speakerId: 'c6_kajiwara',
      topicLabel: '⑤ 設備・制御課長の本音（追加証言）',
      text: '設備・制御の梶原です。先に申し上げておきます。主力の工作機械は古い世代の制御装置で動いていて、制御系のネットワークは外とつなぐ前提で作っていません。どこまで触ってよいかは、きちんと線を引かせてください。',
      initiallyVisible: false,
      defaultExpression: 'guarded',
      targets: [
        {
          id: 'c6_t7',
          phrase: '制御系のネットワークは外とつなぐ前提で作っていません',
          panelId: 'c6_p_ot_mine',
          effectiveCardIds: ['c06_ot_boundary', 'c06_ai_fit'],
          partialCardIds: ['card_concrete', 'card_summarize', 'card_why_now'],
          highRiskSafeCondition: {
            requiredUnlockedPanelIds: ['c6_p_root'],
          },
          unsafeReactions: {
            c06_ai_fit: {
              playerQuestion:
                '制御系を外とつながないなら、そもそもIoTなんて入れない方がいいのでは？',
              dialogue:
                'いきなり「IoTなんて入れない方がいい」と言われると、立場上ちょっと困ります。まず現場で何が起きているかを聞いてからにしてもらえませんか。',
              expression: 'guarded',
              trustDelta: -20,
              feedbackTag: 'landmine_hit',
              cutInText: '時期尚早…！',
              coachingFeedback:
                'ハイリスク失敗の原因：現場の稼働ロスの実態（P-01）を掴む前に「IoTは入れない方がいい」と切り出し、否定から入ったと警戒されました。まず「ライン停止の中身を分解」で実態を掴み、根拠を持って提案しよう。',
            },
          },
          questionChoices: {
            c06_ot_boundary: [
              {
                id: 'c6_t7_c06_ot_boundary_best',
                utterance:
                  '外とつなぐ前提ではないとのこと、承知しました。いま外部とはどうつながっていて、制御には触れずに設備の外から参照するだけの形なら、どこまで許されるのでしょうか？',
                grade: 'best',
                coachingFeedback:
                  'プロの聞き方：制御安全のルールを尊重し、「制御には触れない」前提に立ったうえで、今のつながり方と参照専用で許される範囲を確認しています。相手の立場を守ったまま、現実的な接続の選択肢を引き出せる聞き方です。',
              },
              {
                id: 'c6_t7_c06_ot_boundary_ok',
                utterance:
                  'セキュリティ対策をしっかりすれば、外とつなげる余地はあるのでしょうか？',
                grade: 'ok',
                dialogueOverride:
                  '対策をすれば、とおっしゃいますが、制御系は止まると被害が大きいので、簡単には言えません。どういう形の話なのか、もう少し具体的に整理してもらえますか。',
                expressionOverride: 'guarded',
                trustDeltaOverride: -2,
                revealOverride: 'hinted',
                coachingFeedback:
                  '惜しい点：「対策すればつなげるか」という聞き方は、線引きを崩したい意図に聞こえて慎重な返事になりました。「制御には触れず、参照するだけの形で許される範囲は？」と、相手の前提に寄り添うとベストです。',
              },
              {
                id: 'c6_t7_c06_ot_boundary_bad',
                utterance:
                  '今どき制御系を外につながないのは古いですよね？ 外部接続を前提に進めさせてください。',
                grade: 'bad',
                dialogueOverride:
                  '古い、ですか。制御安全を守るために線を引いているんです。そこを崩す前提でお話しされるなら、これ以上は協力できません。',
                expressionOverride: 'angry',
                trustDeltaOverride: -13,
                coachingFeedback:
                  'NGの理由：制御安全の方針を「古い」と否定し、外部接続を前提に押し切ろうとしたため、設備担当は警戒を強めました。制御系のルールは前提として尊重し、「触れずに参照するだけなら、どこまで可能ですか」と聞きましょう。',
              },
            ],
          },
          reactions: {
            c06_ot_boundary: {
              playerQuestion:
                '主力機の制御系は、いま外部とどうつながっていて、データを読むだけの場合と書き込む場合とで、どこまで許されていますか？',
              dialogue:
                '主力機は20〜30年前のPLCで、制御ネットワークは外部と完全に遮断しています。クラウドへの直結も、制御への自動書き込みも、制御安全の面で認めません。許せるのは、設備の外に付ける後付けのセンサーと、片方向にしか流れない収集の形で、参照するだけです。',
              expression: 'neutral',
              trustDelta: 6,
              revealTo: 'unlocked',
              feedbackTag: 'landmine_hit',
              cutInText: '制御系の壁を暴いた！',
              coachingFeedback:
                '「接続を疑え」の実践！レガシーPLCは外部遮断・書き込み禁止で、外付けセンサー＋片方向の収集に限られるという地雷（LM-01）を確定しました。',
            },
            c06_ai_fit: {
              playerQuestion:
                '稼働ロスの主因が計画の組み直しとチョコ停なら、全ラインを一斉につなぐより先に、制御系に触れない形で1ラインを見える化する方が現実的ではないでしょうか？',
              dialogue:
                'その方向なら話ができます。主力機は20〜30年前のPLCで、制御ネットワークは外部と完全に遮断、クラウド直結も制御への書き込みも認めていません。外付けのセンサーと片方向の収集で1ラインから試すなら、制御系には触れずに済みます。',
              expression: 'impressed',
              trustDelta: 6,
              revealTo: 'unlocked',
              feedbackTag: 'landmine_hit',
              cutInText: '1ラインから現実的に！',
              coachingFeedback:
                '現場の実態（P-01）を根拠に、全ライン一斉より先にやれることを軽い代案として示したことで、設備担当が制御系の線引き（LM-01）を自ら明かしました。否定ではなく、相手が守りたいものを守る提案だったのが勝因です。',
            },
            card_concrete: {
              playerQuestion:
                '主力の制御装置は、導入から何年くらいで、いま外部とはどうつながっていますか？',
              dialogue:
                '導入から20〜30年が経ったPLCが中心です。外部のネットワークとは完全に切り離しています。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '設備の古さと外部遮断は掴めました。ただ、制御への書き込みやクラウド接続が許されるのか、参照するならどの形までよいのかはまだ聞けていません。「制御系ネットワークの接続境界確認」で線引きを確定させよう。',
            },
            card_why_now: {
              playerQuestion:
                '制御系を外とつながない方針には、どんな背景があるのでしょうか？',
              dialogue:
                '以前、外部接続の話で設備が止まりかけたことがありまして。制御系は止まると被害が大きいので、それ以来、線引きを厳しくしています。',
              expression: 'guarded',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '線引きが厳しい背景（過去の苦い経験）が見えました。ただ、具体的に何が禁止で何なら許されるかはまだ未聴取です。「制御系ネットワークの接続境界確認」で、読むだけと書き込むことの線引きを聞こう。',
            },
            default_miss: {
              playerQuestion: '制御系の件について確認させてください。',
              dialogue:
                '制御系の扱いは慎重に決めています。どこまでつなぐ話なのかが分からないと、お答えしにくいですね。',
              expression: 'guarded',
              trustDelta: -4,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：制御安全に厳格な相手に、接続の中身と関係の薄い切り口を当てたため、何を確かめたいのかが伝わらず警戒されました。代わりに「制御系ネットワークの接続境界確認」で、外部とのつながりと、読むだけ・書き込むことの線引きを聞こう。',
            },
          },
          chainReactions: {
            c06_ot_boundary: {
              playerQuestion:
                '梶原さん、主力機の制御系は、いま外部とどうつながっていて、データを読むだけの場合と書き込む場合とで、どこまで許されていますか？',
              dialogue:
                '主力機は20〜30年前のPLCで、制御ネットワークは外部と完全に遮断しています。クラウドへの直結も、制御への自動書き込みも、制御安全の面で認めません。許せるのは、設備の外に付ける後付けのセンサーと、片方向にしか流れない収集の形で、参照するだけです。',
              expression: 'impressed',
              trustDelta: 5,
              revealTo: 'unlocked',
              feedbackTag: 'landmine_hit',
              cutInText: '制御系チェイン！',
              coachingFeedback:
                '完璧なチェイン！「外とつなぐ前提ではない」という輪郭から、レガシーPLCの外部遮断・書き込み禁止と、許される参照専用の形（LM-01）を確定し、AP返却と信頼ボーナスを獲得しました。',
              comboTrigger: {
                group: 'tech',
                apRefund: 1,
                bonusTrust: 5,
                label: '制御系チェイン！',
              },
            },
            card_summarize: {
              playerQuestion:
                '整理させてください。主力設備の制御系は外とつなぐ前提ではなく、触ってよい範囲に線を引く必要がある、という理解で合っていますか？',
              dialogue:
                'その通りです。線の引き方は、制御安全の決まりに沿ってきっちり決めていますので、そこは曖昧にしたくありません。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              cutInText: '論点を整理！',
              coachingFeedback:
                '課長の言葉を正しく言語化できました。外部と切り離していることまでは聞けていても、線の中身（何が禁止で、何なら許されるか）はまだ聞けていないので、地雷はここでは確定しません。「制御系ネットワークの接続境界確認」で具体的に聞こう。',
            },
          },
        },
      ],
    },
    // 追加証言③（c6_t3 から解放）: 輪郭だけを語り、件数と損失額は深掘りの返答で初めて出す
    {
      id: 'c6_s6',
      speakerId: 'c6_kajiwara',
      topicLabel: '⑥ 故障データの実態（追加証言）',
      text: '設備の梶原です。故障の記録について補足させてください。重大な故障は、実はそれほど頻繁には起きていません。それに、誤ってラインを止めた時の損失を、現場はかなり重く見ています。',
      initiallyVisible: false,
      defaultExpression: 'sweating',
      targets: [
        {
          id: 'c6_t8',
          phrase: '重大な故障は、実はそれほど頻繁には起きていません',
          panelId: 'c6_p_data_mine',
          effectiveCardIds: ['c06_failure_log', 'c06_ai_fit'],
          partialCardIds: ['card_concrete', 'card_summarize', 'card_why_now'],
          highRiskSafeCondition: {
            requiredUnlockedPanelIds: ['c6_p_root'],
          },
          unsafeReactions: {
            c06_ai_fit: {
              playerQuestion:
                '故障があまり起きないなら、そもそも予知AIなんて入れない方がいいのでは？',
              dialogue:
                'いきなり「予知AIは入れない方がいい」と言われると、立場上ちょっと困ります。まず現場で何が起きているかを聞いてからにしてもらえませんか。',
              expression: 'guarded',
              trustDelta: -20,
              feedbackTag: 'landmine_hit',
              cutInText: '時期尚早…！',
              coachingFeedback:
                'ハイリスク失敗の原因：現場の稼働ロスの実態（P-01）を掴む前に「予知AIは不要」と切り出し、否定から入ったと警戒されました。まず「ライン停止の中身を分解」で実態を掴み、根拠を持って提案しよう。',
            },
          },
          reactions: {
            c06_failure_log: {
              playerQuestion:
                '予知の学習に使える重大故障の記録は過去に何件ありますか？ 誤ってラインを止めた場合の損失も、あわせて教えてください。',
              dialogue:
                '重大故障は過去5年で12件、年に2〜3件です。故障の事例から学ばせるには全く足りません。工場長の試算では、誤報で止めれば1時間あたり約100万円の損失です。自動で止めるのではなく、兆候をアラートで班長に知らせ、止めるかは班長が判断する形が現実的です。',
              expression: 'neutral',
              trustDelta: 6,
              revealTo: 'unlocked',
              feedbackTag: 'landmine_hit',
              cutInText: '自動停止の壁を暴いた！',
              coachingFeedback:
                '「データはある、を信じるな」の実践！教師データ不足（5年で12件）と誤報停止の損失（1時間約100万円）という地雷（LM-02）を確定しました。',
            },
            c06_ai_fit: {
              playerQuestion:
                '稼働ロスの主因が計画とチョコ停にあるなら、AIの自動停止より先に、兆候のアラートと班長の判断から始める方が現実的ではないでしょうか？ 学習に使える記録の量も気になっています。',
              dialogue:
                'その方が現実的です。重大故障は過去5年で12件しかなく、学ばせるには足りません。誤報で止めれば、工場長の試算で1時間あたり約100万円の損失です。まずは兆候のアラートと班長の判断で運用して、データは稼働しながら貯める。自動停止は、その後で判断すればいいと思います。',
              expression: 'impressed',
              trustDelta: 6,
              revealTo: 'unlocked',
              feedbackTag: 'landmine_hit',
              cutInText: 'アラート＋班長判断が現実解！',
              coachingFeedback:
                '現場の実態（P-01）を根拠に、自動停止の前にやるべきことを軽い代案として示したことで、設備担当が記録の少なさと誤報の損失（LM-02）を自ら明かしました。',
            },
            card_concrete: {
              playerQuestion:
                '重大な故障は、具体的に過去何年で何件くらい起きているのでしょうか？',
              dialogue:
                '過去5年で12件、年に2〜3件です。誤報で止めた時の損失も馬鹿になりません。ただ、予知の学習に足りるのか、自動停止に耐えられるのかは、記録と運用の中身まで踏まえてお話ししたいですね。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '件数の輪郭（5年で12件）は掴めました！教師データ不足と誤報停止の損失額・自動停止の可否まで確定させるには、特化カード「故障履歴と誤報コスト確認」か「その全自動化、本当に要る？」を当てよう。',
            },
            card_why_now: {
              playerQuestion:
                '止めた時の損失を重く見ているのは、何か過去の経験があってのことでしょうか？',
              dialogue:
                '以前、センサーの誤作動でラインを止めてしまい、立ち上げ直しに半日かかったことがありまして。それ以来、止める判断は人がする、というのが現場の暗黙の決まりです。',
              expression: 'guarded',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '止める判断を人に残したい背景（誤作動の苦い経験）が見えました。ただ、記録の件数と損失額はまだ数字になっていません。「故障履歴と誤報コスト確認」で数字を聞いて確定させよう。',
            },
            default_miss: {
              playerQuestion: '故障の記録の件について確認させてください。',
              dialogue:
                '記録のことならお答えできますが、何を確かめたいのかを先に伺えると答えやすいです。',
              expression: 'sweating',
              trustDelta: -4,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：記録の量や止めた時の影響という論点に、関係の薄い切り口を当てたため、質問の狙いが伝わりませんでした。代わりに「故障履歴と誤報コスト確認」で、重大故障の件数と誤報で止めた時の損失を聞こう。',
            },
          },
          chainReactions: {
            c06_failure_log: {
              playerQuestion:
                '梶原さん、予知AIに自動停止を任せられるかを判断したいので、学習に使える重大故障の記録の件数と、誤ってラインを止めた場合の損失を教えてください。',
              dialogue:
                '重大故障は過去5年で12件、年に2〜3件です。故障の事例から学ばせるには全く足りません。工場長の試算では、誤報で止めれば1時間あたり約100万円の損失です。自動で止めるのではなく、兆候をアラートで班長に知らせ、止めるかは班長が判断する形が現実的です。',
              expression: 'impressed',
              trustDelta: 5,
              revealTo: 'unlocked',
              feedbackTag: 'landmine_hit',
              cutInText: '故障データチェイン！',
              coachingFeedback:
                '完璧なチェイン！「故障はそれほど起きていない」という輪郭から、教師データ不足（5年で12件）と誤報停止の損失（1時間約100万円）という地雷（LM-02）を確定し、AP返却と信頼ボーナスを獲得しました。',
              comboTrigger: {
                group: 'tech',
                apRefund: 1,
                bonusTrust: 5,
                label: '故障データチェイン！',
              },
            },
            card_summarize: {
              playerQuestion:
                '整理させてください。重大な故障はそれほど多くなく、誤って止めた時の損失は重い。だから自動停止の前提は慎重に確かめる必要がある、という理解で合っていますか？',
              dialogue:
                'その通りです。件数は記録がありますし、損失は工場長の試算があります。そこは数字で見ていただいた方が確実です。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              cutInText: '論点を整理！',
              coachingFeedback:
                '課長の話を正しく言語化できました。重大故障の件数や誤報の損失をすでに聞けていれば、そこは確認済みです。自動停止に使えるかどうかの前提まで確定させるには、特化カード「故障履歴と誤報コスト確認」を使おう。',
            },
          },
        },
      ],
    },
  ],
  globalCardActions: [
    {
      cardId: 'card_summarize',
      oncePerStage: true,
      reaction: {
        playerQuestion:
          'ここまでで見えてきた現場の実態と制約を一度整理させてください。全自動の理想像ではなく、実際に何が起きているかを全員で揃えたいと考えています。',
        dialogue:
          'おお…理想ではなく現場の事実で整理してもらえると、私にも話が見えてきました。助かります。',
        speakerId: 'c6_hayami',
        expression: 'impressed',
        trustDelta: 8,
        feedbackTag: 'rapport',
        cutInText: '中間サマリーで信頼UP！',
        coachingFeedback:
          '絶妙なタイミングの中間サマリー！新発見を複数集めてから、相手の言葉で整理して返したことで、室長は「話をきちんと聞いてくれる相手」と受け止めました。要約は、相手の立場を守りながら事実を揃え、信頼を築くFDEの基本動作です。',
      },
    },
    {
      cardId: 'c06_small_pilot',
      minUnlockedPanels: 4,
      requiredPanelIds: ['c6_p_root', 'c6_p_ot_mine', 'c6_p_data_mine', 'c6_p_budget'],
      oncePerStage: true,
      reaction: {
        playerQuestion:
          'まず1本のラインで始めませんか。ボトルネックの第3ラインに、制御系には触れない外付けセンサーを付け、片方向の収集でチョコ停を見える化する。あわせて生産管理システムの受注データと班長のExcelをつないで、毎日2時間かかる段取り計画の組み直しを支援する。最終承認は班長、予知は自動停止ではなく兆候アラートから。これを1,000万円・3ヶ月で試して、効果を測る約束なら、全員が合意できませんか？',
        dialogue:
          '……これなら制御系には一切触れずに済む。班長の判断も残るし、誤報で止める心配もない。1,000万円・3ヶ月で、第3ラインの効果を数字で出せるな。室長、これなら来年度の投資枠の説明にもなるはずだ。',
        speakerId: 'c6_kajiwara',
        expression: 'impressed',
        trustDelta: 10,
        additionalPanelUpdates: [{ panelId: 'c6_p_breakthrough', revealTo: 'unlocked' }],
        feedbackTag: 'critical',
        cutInText: '突破口「小さく測るパイロット」解放！',
        coachingFeedback:
          '伝説級のFDEの一手！制御系の壁・故障データの少なさ・予算と期間の枠を踏まえ、現場・設備・室長の全員が同じ言葉で合意できる最小の約束（BT-01）を鮮やかに切り出しました。',
      },
    },
  ],
  proposalChapters: [
    {
      slotId: 'approach',
      chapterNumber: 1,
      label: '第1章：何を解くか（稼働ロスの狙いどころ）',
      promptQuestion: 'まず何を解決し、どこから手を付ける？',
      options: [
        {
          id: 'c6_opt_app_risky',
          chapterId: 'approach',
          title: '全ラインにIoTとAIを入れ、予知保全と生産計画を一括で自動化',
          summary:
            '構想スライド通り、全ラインにセンサーとAIを導入し、故障予知と生産スケジューリングを一括で自動化する案。',
          requiredPanelIds: [],
          grade: 'risky',
          tagline: '全ライン一括・全自動アプローチ',
          merit:
            '役員に「全工場をスマート化する」と大きく打ち出せ、構想のインパクトが強い。',
          assumption:
            '全ラインの設備が外部とつなげる状態で、故障の記録も十分にあり、計画の自動化に班長のノウハウを置き換えられること。',
          tradeoff: { speed: 1, impact: 3, safety: 1 },
          score: 10,
          persuasionStars: 1,
          riskNote:
            '稼働ロスの主因を確かめないまま全ラインに投資し、設備やデータの前提が合わずに、効果が出ないまま止まるリスク大！',
        },
        {
          id: 'c6_opt_app_acc',
          chapterId: 'approach',
          title: 'ボトルネックの第3ラインで、稼働の改善を数字で追う',
          summary:
            '稼働率・チョコ停・計画の作り直し時間を指標に置き、ボトルネックの第3ラインの稼働の改善を、毎週数字で追う案。',
          requiredPanelIds: ['c6_p_metric'],
          grade: 'accepted',
          tagline: '指標先行・1ライン計測アプローチ',
          merit:
            '改善の度合いが数字で見え、役員にも成果を説明しやすい。',
          assumption:
            '計測に必要なデータを取る手段（制御系との接続など）は、後から確認しても支障が出ないこと。',
          tradeoff: { speed: 3, impact: 1, safety: 3 },
          score: 24,
          persuasionStars: 3,
          evidenceBadge: '根拠: P-02（成功指標）',
        },
        {
          id: 'c6_opt_app_best',
          chapterId: 'approach',
          title: 'チョコ停の見える化と段取り計画の支援を先行し、予知保全は兆候アラートから',
          summary:
            '稼働ロスの主因である毎日2時間の計画の組み直しと、第3ラインのチョコ停（1日14回）を先に見える化・支援し、予知保全は自動停止にせず、兆候アラートから段階的に進める案。',
          requiredPanelIds: ['c6_p_root', 'c6_p_metric'],
          grade: 'best',
          tagline: '主因先行・段階導入アプローチ',
          merit:
            '稼働を落としている実態に直接効き、予知保全の要否も実績をもとに冷静に判断できる。',
          assumption:
            '全ライン一斉の予知保全を後回しにする判断を、経営層が納得すること。班長が計画の支援を受け入れること。',
          tradeoff: { speed: 2, impact: 2, safety: 3 },
          score: 35,
          persuasionStars: 5,
          evidenceBadge: '根拠: P-01 + P-02',
          targetObjectionSpeaker: '早見室長の反論に特効！',
        },
      ],
    },
    {
      slotId: 'ot_safety',
      chapterNumber: 2,
      label: '第2章：設備のつなぎ方（制御安全の守り方）',
      promptQuestion: '主力の設備から、どうデータを取る？',
      options: [
        {
          id: 'c6_opt_ot_risky',
          chapterId: 'ot_safety',
          title: 'PLCに接続し、クラウドから設定値の自動調整まで行う',
          summary:
            '既存のPLCをネットワークにつなぎ、クラウドのAIが設定値を自動で調整・書き込みする形まで実現する案。',
          requiredPanelIds: [],
          grade: 'risky',
          tagline: 'PLC直結・自動調整アプローチ',
          merit:
            '外付けの追加が少なく、データ取得から制御まで一気通貫でつなげられる。',
          assumption:
            '主力機の制御ネットワークを外部につなげてよく、制御への自動書き込みが制御安全の面で許可されること。',
          tradeoff: { speed: 3, impact: 3, safety: 1 },
          score: 10,
          persuasionStars: 1,
          riskNote:
            '制御系を外部につなぎ、制御へ書き込む前提は、制御安全の審査で却下されやすい。万一の誤動作でライン事故にも直結するリスク大！',
        },
        {
          id: 'c6_opt_ot_acc',
          chapterId: 'ot_safety',
          title: '外付けセンサーで収集し、工場内の端末に貯めて定期的に取り出す',
          summary:
            '設備の外に後付けのセンサーを付けてデータを集め、PLCにも外部のネットワークにもつながず、工場内の端末に貯めたデータを定期的に取り出して分析する案。',
          requiredPanelIds: ['c6_p_ot_mine'],
          grade: 'accepted',
          tagline: '外付け・オフライン蓄積アプローチ',
          merit:
            '制御系にも外部回線にもつながないため、設備担当の了承を得やすく、停止を伴わない工事で早く始められる。',
          assumption:
            'データの取り出しと集計を人手で回せて、リアルタイムに見えなくても改善に使えること。',
          tradeoff: { speed: 3, impact: 1, safety: 3 },
          score: 24,
          persuasionStars: 3,
          evidenceBadge: '根拠: LM-01（制御系の実態）',
        },
        {
          id: 'c6_opt_ot_best',
          chapterId: 'ot_safety',
          title: '外付けセンサー＋片方向ゲートウェイで、参照専用に収集',
          summary:
            '停止を伴わない外付けの後付けセンサーと、片方向でしかデータが流れないゲートウェイで収集し、制御系への書き込み経路は一切設けない。工事はGW・お盆の停止枠を前提にしない案。',
          requiredPanelIds: ['c6_p_ot_mine', 'c6_p_budget'],
          grade: 'best',
          tagline: '参照専用・片方向収集アプローチ',
          merit:
            '制御安全のルールを守ったまま、停止を伴わずにデータを取れ、設備担当の了承を得やすい。',
          assumption:
            '取れるデータは外から観測できる範囲（振動・電流・停止回数など）に限られることを、関係者が受け入れること。',
          tradeoff: { speed: 2, impact: 2, safety: 3 },
          score: 35,
          persuasionStars: 5,
          evidenceBadge: '根拠: LM-01 + C-01',
          targetObjectionSpeaker: '梶原課長の反論に特効！',
        },
      ],
    },
    {
      slotId: 'alert_ops',
      chapterNumber: 3,
      label: '第3章：異常への対応（誤報と判断の置き方）',
      promptQuestion: '異常の兆候を見つけたら、誰がどう動く？',
      options: [
        {
          id: 'c6_opt_alert_risky',
          chapterId: 'alert_ops',
          title: '異常を検知したらAIが自動でラインを止める',
          summary:
            '過去の故障データで学習した予知AIが、異常を検知した時点で自動的にラインを停止し、保全と計画も組み替える案。',
          requiredPanelIds: [],
          grade: 'risky',
          tagline: 'AI自動停止アプローチ',
          merit:
            '夜間や休日の異常にも人を待たずに対応でき、被害の拡大を抑えられる。',
          assumption:
            '予知の精度が高く、誤報で止まる回数が十分に少なく、止めた損失が許容できること。',
          tradeoff: { speed: 3, impact: 3, safety: 1 },
          score: 10,
          persuasionStars: 1,
          riskNote:
            '予知の精度が確かめられないまま自動で止めれば、誤報のたびにラインが止まって損失が積み上がり、現場に使われなくなるリスク大！',
        },
        {
          id: 'c6_opt_alert_acc',
          chapterId: 'alert_ops',
          title: 'しきい値超えのアラートを班長へ通知する',
          summary:
            '振動や温度などがあらかじめ決めたしきい値を超えたら、班長の端末にアラートを通知し、止めるかどうかは班長が判断する案。',
          requiredPanelIds: ['c6_p_data_mine'],
          grade: 'accepted',
          tagline: 'しきい値通知アプローチ',
          merit:
            '仕組みが単純で、誤報で勝手に止まることがなく、現場が受け入れやすい。',
          assumption:
            'しきい値は固定のままで運用でき、通知が多すぎて班長の負担にならないこと。',
          tradeoff: { speed: 3, impact: 1, safety: 3 },
          score: 24,
          persuasionStars: 3,
          evidenceBadge: '根拠: LM-02（故障データの実態）',
        },
        {
          id: 'c6_opt_alert_best',
          chapterId: 'alert_ops',
          title: '異常兆候アラート＋班長判断。データは稼働中に蓄積して再評価',
          summary:
            '異常の兆候をアラートで班長に知らせ、止めるかどうかは班長が判断する。チョコ停や兆候のデータは稼働しながら蓄積し、記録がたまってから自動化の範囲を再評価する案。',
          requiredPanelIds: ['c6_p_data_mine', 'c6_p_root'],
          grade: 'best',
          tagline: 'アラート併用・データ蓄積アプローチ',
          merit:
            '誤報で勝手に止まる損失を避けつつ、現場の判断を活かして、将来の自動化に必要なデータも貯められる。',
          assumption:
            '班長がアラートに対応する負担を受け入れ、自動停止の導入を後回しにする判断を経営層が納得すること。',
          tradeoff: { speed: 2, impact: 2, safety: 3 },
          score: 35,
          persuasionStars: 5,
          evidenceBadge: '根拠: LM-02 + P-01',
          targetObjectionSpeaker: '大塚工場長の反論に特効！',
        },
      ],
    },
    {
      slotId: 'mvp',
      chapterNumber: 4,
      label: '第4章：最初の合意（小さく測れる約束）',
      promptQuestion: '3ヶ月で最初に全員と交わす約束を、どんな形にする？',
      options: [
        {
          id: 'c6_opt_mvp_risky',
          chapterId: 'mvp',
          title: '全ライン一斉展開を前提に、予知保全と自動スケジューリングを約束',
          summary:
            '構想通り、全ラインへの一斉展開を前提に、予知保全と自動スケジューリングの完成を役員に約束して着手する案。',
          requiredPanelIds: [],
          grade: 'risky',
          tagline: '全ライン一斉展開型',
          merit:
            '大きなビジョンを共有でき、役員会での見栄えが良い。',
          assumption:
            '限られた予算と期間でも、全ラインの設備に外から後付けでき、効果を示せる前提を、関係者が共通認識として持てること。',
          tradeoff: { speed: 1, impact: 3, safety: 1 },
          score: 10,
          persuasionStars: 1,
          riskNote:
            '対象ライン・設備の条件・成功指標が具体化されないまま着手するため、予算と期限の中で成果を示せず炎上するリスク大！',
        },
        {
          id: 'c6_opt_mvp_acc',
          chapterId: 'mvp',
          title: '第3ラインにセンサーを付けて、まず様子を見る',
          summary:
            'ボトルネックの第3ラインに、センサーを付けてデータを取り、1,000万円・3ヶ月の中で様子を見る案。',
          requiredPanelIds: ['c6_p_root', 'c6_p_budget'],
          grade: 'accepted',
          tagline: '1ライン試行型',
          merit:
            '対象を絞るため始めやすく、現場の反応を早く確認できる。',
          assumption:
            '何を測り、どの状態を成功とするかは、試しながら決めても問題ないこと。',
          tradeoff: { speed: 3, impact: 1, safety: 2 },
          score: 24,
          persuasionStars: 3,
          evidenceBadge: '根拠: P-01（真因）+ C-01（第3ライン限定の枠）',
        },
        {
          id: 'c6_opt_mvp_best',
          chapterId: 'mvp',
          title: '第3ラインのチョコ停見える化と段取り計画アシストを、3ヶ月で検証',
          summary:
            '外付けセンサーと片方向ゲートウェイでチョコ停を見える化し、生産管理システムの受注データと班長のExcelをつないで段取り計画の組み直しを支援する（最終承認は班長）。1,000万円・3ヶ月・第3ライン限定の枠で、稼働の改善を検証する約束。',
          requiredPanelIds: ['c6_p_breakthrough', 'c6_p_budget'],
          grade: 'best',
          tagline: '見える化＋計画支援の小さな先行導入',
          merit:
            '制御系に触れずに現場の主因へ直接効き、全員が同じ言葉と数字で効果を確認できる。',
          assumption:
            '第3ラインでの改善を実証し、その結果を見てから次の展開を判断することに、全員が同意すること。',
          tradeoff: { speed: 2, impact: 2, safety: 3 },
          score: 35,
          persuasionStars: 5,
          evidenceBadge: '根拠: BT-01 + C-01',
          targetObjectionSpeaker: '早見室長の反論に特効！',
        },
      ],
    },
  ],
  synergies: [
    {
      id: 'c6_syn_cause_alert',
      requiredOptionIds: ['c6_opt_app_best', 'c6_opt_alert_best'],
      bonusScore: 15,
      label: '主因先行×アラート併用',
      description:
        '計画とチョコ停から手を付け、予知は班長判断のアラートから。派手さより現場に効く順番が噛み合った！',
    },
    {
      id: 'c6_syn_safe_small',
      requiredOptionIds: ['c6_opt_ot_best', 'c6_opt_mvp_best'],
      bonusScore: 15,
      label: '参照専用×小さな先行導入',
      description:
        '制御系に触れない収集と、第3ラインから測る約束。安全と成果の両方を守れる設計が噛み合った！',
    },
    {
      id: 'c6_syn_grand_slam',
      requiredOptionIds: [
        'c6_opt_app_best',
        'c6_opt_ot_best',
        'c6_opt_alert_best',
        'c6_opt_mvp_best',
      ],
      bonusScore: 15,
      label: '現場に効く段階導入・完全攻略プラン',
      description:
        '課題・つなぎ方・異常対応・最初の約束のすべてを、現場の事実と制約に沿って組み立てた、FDEお手本レベルの提案デッキ！',
    },
  ],
  objections: [
    {
      id: 'c6_obj1',
      order: 1,
      speakerId: 'c6_hayami',
      argument:
        '役員会には全ラインのスマート化を掲げてきたんだ。この提案で、どこから始めて、何の数字で効果を示すのか。それが全ラインに広げる判断材料になると、本当に説明がつくのか？',
      weaknessHint:
        '「稼働ロスの主因は何か」と「どれだけ改善できるのか」を、現場の証拠で示そう！',
      counterPanelIds: ['c6_p_root', 'c6_p_metric', 'c6_p_breakthrough'],
      requiredEvidenceCount: 1,
      premiseChapters: { approach: ['best', 'accepted'], mvp: ['best', 'accepted'] },
      successCutIn: '現場の事実で説明がついた！',
      successDialogue:
        'なるほど…現場の事実に即して、どこに効かせてどう判断材料を作るのか筋が通っているな。それなら全ラインに広げる前段階として役員会にも出せそうだ。あとは、それを枠の中で確かめる道筋を聞かせてくれ。',
      failDialogue:
        'それでは、どこから始めて何を示すのか、それが全ラインの判断にどう繋がるのか分からない。数字と根拠がないままでは、役員会に出せないぞ。',
      successCoaching:
        '室長が知りたかったのは、構想の縮小ではなく「なぜそこから始めて、役員に何を示せるか」です。P-01（計画の組み直しとチョコ停が主因）、P-02（68%→75%などの成功指標）、BT-01（小さく測るMVP）のいずれかで、始める場所の理由を現場の事実で示せたのが勝因です。',
      failCoaching:
        '室長の懸念は「小さな話で役員会に説明がつくのか」の一点です。なぜそこから始めるのか、何をどんな数字で示すのかを、現場で確かめた事実で語る必要がありました。制約や技術の話だけでは、その問いに答えていません。',
      trustPenalty: -20,
      trustReward: 12,
    },
    {
      id: 'c6_obj2',
      order: 2,
      speakerId: 'c6_otsuka',
      argument:
        '誤報でラインを止めたら1時間で100万円近い損失だ。結局、現場が尻拭いをする話になるんじゃないのか？ 責任は誰が取るんだ？',
      weaknessHint:
        '「故障データの実態と誤報のコスト（LM-02）」に加えて、「現場の負担や判断をどう扱うか」を示す根拠（P-01・BT-01のいずれか）を揃えよう！',
      counterPanelIds: ['c6_p_data_mine', 'c6_p_root', 'c6_p_breakthrough'],
      mustIncludePanelIds: ['c6_p_data_mine'],
      requiredEvidenceCount: 2,
      premiseChapters: { alert_ops: ['best', 'accepted'] },
      successCutIn: '誤報の重さと現場の負担に答えた！',
      successDialogue:
        '…故障の記録が年に数件しかないなら、AIの判断だけで止めるのは確かに怖い。誤報の損失と現場の負担を前提に置いて考えてくれるなら、話を聞く余地はある。',
      partialSuccessDialogue:
        'うーん、その話は分かるが…それだけでは、現場の負担が減る根拠としてはまだ弱いんだ。もう一つ、納得できる材料がほしい。',
      failDialogue:
        'それでは現場は納得できない。誤報の損失も、現場の負担も、どう扱うのか分からない提案には乗れないな。',
      successCoaching:
        '工場長が恐れているのは、誤報の損失と現場への押し付けです。LM-02（記録が5年で12件・誤報1時間約100万円）で「なぜ今、止める判断を機械に任せられないのか」を、P-01・BT-01のいずれか（現場の負担を減らす根拠）で「現場に何が楽になるのか」を示せました。責任の置き場所を、事実で語れたのが勝因です。',
      partialCoaching:
        '片方の根拠だけでは、工場長の不安の半分にしか答えられません。止める判断を機械に任せる怖さ（誤報の損失・データの実態）と、現場の負担がどう変わるのか、の両面を、聞き取りで確かめた事実で示して初めて納得してもらえます。',
      failCoaching:
        '工場長の本音は「誤報の責任を現場に負わされたくない」です。止める判断を機械に任せてよいのかというデータ面の実態と、現場の負担をどう減らすのかという面の、両方を事実で示す必要がありました。予算や期限の話では、現場の不安に答えていません。',
      trustPenalty: -20,
      trustReward: 12,
    },
    {
      id: 'c6_obj3',
      order: 3,
      speakerId: 'c6_kajiwara',
      argument:
        '制御系の扱いは、書面になった段階でもう一度確かめさせてもらう。この提案書のとおりに進めて、制御系が止まったら誰が責任を取るのか。影響しないという保証はあるのか？',
      weaknessHint:
        '「制御系の実態（LM-01）」と「予算・期間・停止の制限（C-01）」を示す証拠を突きつけよう！',
      counterPanelIds: ['c6_p_ot_mine', 'c6_p_budget', 'c6_p_breakthrough'],
      mustIncludePanelIds: ['c6_p_ot_mine'],
      requiredEvidenceCount: 2,
      premiseChapters: { ot_safety: ['best', 'accepted'] },
      successCutIn: '制御安全の前提を守り切った！',
      successDialogue:
        '…聞き取りで確かめた制御系の前提が、提案書の設計にもそのまま入っているわけだな。触れない線をここまで引いてあるなら、制御安全の審査にもこのまま出せる。',
      partialSuccessDialogue:
        'なるほど…その点は分かった。ただ、それだけでは制御系に影響しない保証までは見えない。もう一つ、材料を見せてくれ。',
      failDialogue:
        'それでは制御系に影響しない保証がない。前提を無視した話には、判断が下せない。',
      successCoaching:
        '課長が警戒しているのは、制御安全を崩される提案です。LM-01（レガシーPLCは外部遮断・書き込み禁止）を軸に、C-01（1,000万円・3ヶ月・第3ライン・停止を伴う改造はGW・お盆のみ）またはBT-01（制御系に触れない参照専用のMVP）を添えて、「守る前提」を先に示せました。現実主義者には、気合いではなく「守る線の引き方」を見せるのが効きます。',
      partialCoaching:
        '制御系の実態だけでは「何が制約か」、枠や形の話だけでは「前提が抜けている」にとどまります。制御安全の前提と、それを守る設計・枠の両方を事実で示して初めて、「触れない設計」が保証になります。',
      failCoaching:
        '課長の焦点は「制御系に影響しない保証」です。制御系の実態を押さえたうえで、守る前提（工事の制限や触れない形）を事実で示すべきでした。現場の負担や成功指標の話では、制御安全の保証になりません。',
      trustPenalty: -25,
      trustReward: 15,
    },
  ],
  // 汎用ムチャぶりの文言を案件に合わせる（発言者は早見室長）
  commonInterruptOverrides: {
    common_interrupt_exec_summary: {
      title: '突発ムチャぶり：今週中に役員会向け1枚を！',
      promptDialogue:
        'すみません、今週中に役員会向けの1枚サマリーを作ってもらえますか？ 来週の役員会で、スマート工場をどこから始めるのかを一度見せておきたくて。',
      choices: {
        common_sum_a: {
          utterance: 'もちろんです。今週中に役員会向けの1枚、お出しします。',
          replyDialogue: '助かります、では今週中で。……ただ、城戸に突っ込まれても大丈夫な中身なんでしょうか。',
        },
        common_sum_b: {
          replyDialogue:
            'ありがとうございます。役員が気にするのは、投資の筋と、工場を止めずに済むかです。その区別があると助かります。',
        },
        common_sum_c: {
          replyDialogue: 'そうですか……。来週の役員会には、何を持っていけばいいんでしょう。',
        },
      },
    },
  },
  interruptEvent: {
    id: 'c6_interrupt_roadmap',
    triggerAfterTurn: 3,
    speakerId: 'c6_hayami',
    title: '突発ムチャぶり：役員会向けに全部盛りで！',
    promptDialogue:
      '急なんですが、来週の役員会用に「生成AIによる全自動スケジューリング」と「ドローン巡回検査」も構想に混ぜておけますか？ 先進的に見えるのが大事なので！',
    choices: [
      {
        id: 'c6_int_a',
        label: '2つとも盛り込んだ構想資料を、今夜までに作ると引き受ける',
        utterance:
          '承知しました。『生成AIによる全自動スケジューリング』と『ドローン巡回検査』を盛り込んだ構想資料を、今夜までにお作りします。',
        grade: 'bad',
        replyDialogue:
          'なるほど……。これで役員会でも「先進的だ」と言ってもらえそうですが、本当に現場で使えるんですよね？',
        replyExpression: 'guarded',
        trustDelta: -12,
        apDelta: 0,
        coachingFeedback:
          '目的の説明がない先進技術の羅列は、役員会で「で、何を解決するの？」と突っ込まれて崩れます。相手の希望を引き受ける前に、何のための項目かを確認しましょう。',
      },
      {
        id: 'c6_int_b',
        label: '「将来検討」として小さく載せ、中身の説明は後日にする',
        utterance:
          'それでは『将来検討』の枠として1行だけ載せておきます。内容の詳細は、役員会の後でご相談させてください。',
        grade: 'ok',
        replyDialogue:
          'ああ、検討枠なら体裁は保てますね。ただ、役員会で聞かれたら少し不安ですが……',
        replyExpression: 'guarded',
        trustDelta: 1,
        apDelta: 0,
        coachingFeedback:
          '載せ方を抑える工夫は悪くありません。ただ、質問されたときに答えられない項目を載せる不安は残ります。「聞かれたらこう答える」の一言まで用意しましょう。',
      },
      {
        id: 'c6_int_c',
        label: '目的ごとに優先度を付け、今回載せる範囲と検討枠を整理して示す',
        utterance:
          '先進性を見せるなら、中身が語れる形が強いです。『今期取り組む領域』と『将来の検討枠』に分け、それぞれ何を解決するのかを一言添えた形でご提案してもよろしいですか？',
        grade: 'best',
        replyDialogue:
          'なるほど、解決したいことが一言あれば、役員会でも説明できますね。その整理でお願いします。',
        replyExpression: 'impressed',
        trustDelta: 5,
        apDelta: 1,
        coachingFeedback:
          '相手の「先進的に見せたい」という本音を受け止めつつ、目的と順序で説明できる形に翻訳できました。掛け声を現場の課題に結びつけて整理するのが、このケースの核心です。',
      },
    ],
  },
  burnoutIfs: [
    {
      id: 'c6_burn_ot_write',
      triggerMissingPanelIds: ['c6_p_ot_mine'],
      checkMode: 'in_proposal',
      onlyIfOptionIds: ['c6_opt_ot_risky', 'c6_opt_app_risky'],
      monthsLater: 3,
      title: '制御系への接続が制御安全の審査で却下され、工事が凍結',
      summary:
        'レガシーPLCの外部遮断・書き込み禁止という制約を設計の根拠に据えないまま、接続を前提に進めた結果、制御安全の審査で却下され、導入済みの機器も使えなくなった。',
      story:
        '「センサーをつなげばデータは取れる」と、制御系の線引きを設計に織り込まずに着工した3ヶ月後。制御安全の審査で、クラウド直結と自動書き込みは一切認められないと判明した。設置済みの機器は稼働できず、GWまで改造停止の枠もなく、予算の大半を使ったまま、プロジェクトは凍結された…。',
      lesson:
        '設備を外とつなぐ前に、制御系が外部とどう隔てられ、何が許されないのかを確認せよ。制御安全を崩す提案は、技術の良し悪しの前に認められない。',
      recommendedCardId: 'c06_ot_boundary',
    },
    {
      id: 'c6_burn_false_stop',
      triggerMissingPanelIds: ['c6_p_data_mine'],
      checkMode: 'in_proposal',
      onlyIfOptionIds: ['c6_opt_alert_risky', 'c6_opt_app_risky', 'c6_opt_mvp_risky'],
      monthsLater: 3,
      title: '誤報で自動停止を連発し、現場に使われなくなる',
      summary:
        '重大故障の記録の少なさと誤報の損失を設計の根拠に据えないまま、予知AIに自動停止を任せた結果、誤報でラインが止まる損失が続き、現場がAIの電源を切ってしまった。',
      story:
        '「AIが異常を検知したら自動で止める」と着工した3ヶ月後。学習できた故障は数件しかなく、誤報でラインが止まるたびに1時間で約100万円の損失が出た。班長たちは「止まるよりまし」とAIの自動停止を切り、導入した予知保全は誰にも使われなくなってしまった…。',
      lesson:
        '予知AIを自動停止に使う前に、故障の記録の件数と、誤報で止めた時の損失を確認せよ。データが足りないうちは、兆候のアラートと現場の判断を残すのが現実解である。',
      recommendedCardId: 'c06_failure_log',
    },
    {
      id: 'c6_burn_wrong_target',
      triggerMissingPanelIds: ['c6_p_root'],
      checkMode: 'in_proposal',
      onlyIfOptionIds: ['c6_opt_app_risky', 'c6_opt_mvp_risky'],
      ownBackingOnly: true,
      monthsLater: 4,
      title: '全ラインに投資したのに、稼働率が上がらない',
      summary:
        '稼働ロスの主因（計画の組み直しとチョコ停）を提案の軸に据えないまま、全ライン・全自動の構想に投資した結果、仮に一部が動いても、計画の組み直しとチョコ停は変わらず、稼働率が上がらなかった。',
      story:
        '「突発故障をなくせば稼働が上がる」と全ラインに投資した4ヶ月後。仮に故障の予知が一部で動いたとしても、毎朝2時間の計画の組み直しと第3ラインのチョコ停は何も変わらなかった。稼働率は動かず、役員会で「で、いくら効果が出たのか」と問われ、翌期の予算は凍結された…。',
      lesson:
        '投資の前に、停止やロスを内訳に分けて、稼働を落としている本当の要因を確認せよ。目立つ故障ではなく、地味な計画とチョコ停が主因のことは多い。',
      recommendedCardId: 'c06_stop_breakdown',
    },
    {
      id: 'c6_burn_budget_frame',
      triggerMissingPanelIds: ['c6_p_budget'],
      checkMode: 'in_proposal',
      onlyIfOptionIds: ['c6_opt_mvp_risky'],
      monthsLater: 3,
      title: '予算と工事の停止枠が足りず、3ヶ月で形にならない',
      summary:
        '予算・期間・対象ラインと、停止を伴う改造の制限を約束の前提に据えないまま、全ライン展開を約束した結果、予算が尽き、停止枠も取れず、期限に間に合わなかった。',
      story:
        '「全ラインを3ヶ月で」と約束して着工した3ヶ月後。予算は1,000万円しかなく、全ラインには届かなかった。しかも24時間稼働のため、停止を伴う改造ができるのはGWとお盆だけで、工事の日程が取れず、役員会に見せられる成果は何も残らなかった…。',
      lesson:
        '約束の前に、予算・期間・対象範囲と、ラインを止められる時期の制限を確認せよ。枠を知らずに大きく約束すると、期限と予算の両方で炎上する。',
      recommendedCardId: 'card_budget_deadline',
    },
  ],
  // 仲間集め→決裁バトル（ADR-0008/0014/0015）。
  // 学ぶ因果: 「全自動」の号令は、ロスの内訳（真因）と現場が守りたい線（制御安全・止める判断）で翻訳し、
  // 1ラインで測れる約束にして初めて通る。スポンサー（室長）が役員会に縮めた話を持ち帰れるのは、
  // 現場（工場長）が「第3ラインで回す」と引き受けた後（順番パズル: 早見室長は大塚工場長が先）。
  // 下線: 工場長=2つ（誤報の責任／現場の何が楽になるか）、設備課長=1つ（制御系）、室長=1つ（何の数字で示すか）。
  nemawashi: {
    executiveCharacterId: 'c6_kido',
    stakeholders: [
      {
        id: 'c6_nm_otsuka',
        characterId: 'c6_otsuka',
        departmentLabel: '製造（工場長）',
        responsibility: '第3ラインを含む製造現場を預かり、誤報でラインが止まった損失を最初に被る立場',
        openingConcern: 'AIに勝手にラインを止められたら、その損と後始末を背負うのは現場ではないか。',
        // ADR-0018: 聞き込みで本人と確かめ合えていれば、解決済みの懸念は手放して次の論点から話す
        continuity: {
          settledHookIds: ['c6_mh_otsuka_relief'],
          nextConcern: {
            statement:
              '毎朝の段取りの組み直しと、第3ラインのチョコ停が一番重い、という話は私がしたとおりです。残るのは止める判断です。AIに勝手にラインを止められたら、その損をかぶるのは現場です。',
            hooks: [{ id: 'c6_mh_otsuka_stop', text: 'AIに勝手にラインを止められたら' }],
            hitReaction: '……止める判断が分かっているなら、聞きましょう。第3ラインで、どう進めるつもりですか？',
          },
        },
        approaches: [
          {
            id: 'c6_nm_otsuka_alert',
            label: '止める判断を班長に残し、段取りとチョコ停の負担を減らす形を相談する',
            requiredPanelIds: ['c6_p_data_mine', 'c6_p_root'],
            alliedDialogue:
              '段取りの順番は班長が決めて、AIは下書きと兆候の知らせまで。それで毎朝の組み直しが縮むなら、第3ラインは現場で回します。',
            conditionalDialogue:
              '話の筋は分かります。ただ、誤報の責任の置き場所と、現場が何で楽になるのか。その両方がはっきりするまで、正式に引き受けるのは待たせてください。',
            holdDialogue:
              '故障の記録がどれだけあるのか、現場が何に時間を取られているのか。そこも確かめずにAIを入れる話なら、現場としては乗れません。',
            endorsement: {
              id: 'c6_en_otsuka',
              stakeholderId: 'c6_nm_otsuka',
              title: '第3ラインのパイロットを現場で回す協力',
              scope: '第3ラインの検証を現場で運用する（止める判断と段取り案の承認は班長が担う）',
              condition: '条件付きの場合は、工場長と合意した範囲（通知の試行など）に限る',
            },
            coachingOnAllied:
              '誤報の責任（止める判断をどこに置くか）と、現場の負担（毎朝の組み直しとチョコ停）の両方に、聞き取った事実で答えたため、一度で味方になった。',
            coachingOnConditional:
              '工場長の不安は2つある。誤報で止めた損を誰が背負うかと、現場の何が楽になるのか。片方だけでは条件付きの協力に留まる。',
            coachingOnHold:
              '工場長が気にしているのは、誤報で止めた損失の責任と、現場が実際に何に時間を取られているか。故障の記録の実態と稼働ロスの内訳をヒアリングで押さえてから訪ねる。',
          },
        ],
        meeting: {
          statement:
            'AIに勝手にラインを止められたら、その損をかぶるのは現場です。それに、こういう仕組みを入れて、結局現場の何が楽になるのかが見えないんですよ。',
          hooks: [
            {
              id: 'c6_mh_otsuka_stop',
              text: 'AIに勝手にラインを止められたら',
              topic: '誤報で止めたときの損',
              fitCardIds: ['c6_p_data_mine'],
              missReaction:
                'いえ、私が聞きたいのは、AIが間違えて止めたときにどうなるのか、なんです。',
              acknowledgementByCardId: {
                c6_p_data_mine:
                  '記録が少ないことまで分かったうえで、止めるかどうかは班長が決めるんですね。',
              },
              missCoaching:
                '工場長が恐れているのは、機械の判断でラインが止まり、外れたときの損を現場が背負うこと。今のカードは、その不安に触れていない。',
              followUp:
                '止める判断を班長に残すなら、誤報の心配はだいぶ減ります。ただ、それで現場の何が楽になるんです？ 班長はただでさえ手一杯なんですよ。',
              followUpCoaching:
                '誤報で止める不安には答えられた。でも工場長は、現場の負担がどう変わるのかをまだ気にしている。相手の言葉をよく聞いて、それに答える事実を手札から選ぼう。',
            },
            {
              id: 'c6_mh_otsuka_relief',
              text: '現場の何が楽になるのか',
              topic: '現場の負担',
              fitCardIds: ['c6_p_root'],
              missReaction:
                'その話も大事ですが、現場が毎日どこで時間を取られているのか。それを分かったうえでの話なのかを聞いているんです。',
              missCoaching:
                '工場長が知りたいのは、現場が毎日どこで時間を取られていて、それが楽になるのか。今のカードでは、現場の負担がどう変わるのか見えない。',
              followUp:
                '毎日どこで時間を失っているかを見てくれているなら話は早い。ただ、AIが勝手にラインを止める話が残っているなら、現場は乗れません。そこはどうなんです？',
              followUpCoaching:
                '現場の負担には答えられた。でも工場長は、機械が止める判断をしたときの損をまだ気にしている。相手の言葉をよく聞いて、それに答える事実を手札から選ぼう。',
            },
          ],
          hitReaction:
            '……止める判断も、現場の負担のことも分かりました。聞きましょう。第3ラインで、どう進めるつもりですか？',
          allyBenefit: '第3ラインを現場で回す',
          choices: [
            {
              id: 'c6_mc_otsuka_best',
              label: '段取りの順番案はAIが下書きし班長が決める。異常は知らせるだけで、止めるかも班長',
              agreementClause:
                '第3ラインの段取りの順番案はAIが下書きし、班長が承認して決める。AIは異常の兆候を知らせるだけとし、ラインを止める判断は班長に残す。',
              articleTitle: '止める判断と現場の範囲',
              quality: 'best',
              reply:
                '段取りの順番は班長が決めて、AIは下書きと兆候の知らせまで。それで毎朝の組み直しが縮むなら、第3ラインは現場で回します。',
              coaching: '',
            },
            {
              id: 'c6_mc_otsuka_ok',
              label: 'まず第3ラインのチョコ停を通知で見える化し、毎朝の組み直しは今の手順のまま様子を見る',
              agreementClause:
                'まず第3ラインのチョコ停を通知で見える化する。止める判断は班長に残す。段取りの組み直しは今の手順のまま（現場の負担をどう減らすかは未定）。',
              articleTitle: '止める判断と現場の範囲',
              quality: 'ok',
              reply:
                '通知だけなら誤報の心配は小さいし、試すのは構いません。ただ、毎朝の組み直しが手つかずなら、現場は楽になりません。正式に引き受けるのは、そこが決まってからにさせてください。',
              coaching:
                '通知だけの試行は小さく安全に始められるが、工場長のもう一つの不安（現場の何が楽になるのか）に答えていない。稼働ロスの大きい毎朝の組み直しにも手を打つ形を選ぶ。',
            },
            {
              id: 'c6_mc_otsuka_bad',
              label: '誤報を減らすため、最初の1ヶ月は全部の通知を班長が確かめ、しきい値を合わせ込む',
              quality: 'bad',
              reply:
                '全部の通知を班長に確かめさせるんですか。ただでさえ手一杯の現場に、手間を足す話には乗れません。',
              coaching:
                'しきい値の合わせ込み自体は必要だが、その手間を班長に全部載せると、工場長の「現場の何が楽になるのか」に逆行する。現場の手間を減らす側から始める。',
            },
          ],
        },
        recovery: {
          panelId: 'c6_p_root',
          promptLabel: '班長が朝に段取りの順番を組み直す様子を、横で見せてもらう',
          recoveryDialogue:
            '見るだけなら構いません。（班長は生産管理システムの受注一覧を印刷し、ホワイトボードとExcelを見比べながら順番を組み直し始めた）これで毎朝2時間です。その間にも第3ラインは、ちょこちょこ止まる。1日14回ほどです。故障より、こっちの方がよほど稼働を削っています。',
          coaching:
            '話を聞くだけで掴めなかった事実も、作業を横で見せてもらえば確かめられる。予備の1手を使って、稼働ロスの真因（毎朝の組み直しとチョコ停）を自分の目で裏付けた。',
        },
      },
      {
        id: 'c6_nm_kajiwara',
        characterId: 'c6_kajiwara',
        departmentLabel: '設備・制御',
        responsibility: '主力機の制御系と工場ネットワークの安全を守り、設備への工事を最終的に了承する立場',
        openingConcern: '制御系に手を入れる話なら、どんな理由でも認められない。',
        // ADR-0018: 聞き込みで本人と確かめ合えていれば、解決済みの懸念は手放して次の論点から話す
        continuity: {
          settledHookIds: ['c6_mh_kajiwara_ot'],
          nextConcern: {
            statement:
              '主力機の制御系が外とつながっておらず、手を入れられないことは、先日申し上げたとおりです。制御系に触れない前提で、どうデータを取るかを決めましょう。',
          },
        },
        approaches: [
          {
            id: 'c6_nm_kajiwara_readonly',
            label: '制御系には触れない、参照専用のデータ収集を相談する',
            requiredPanelIds: ['c6_p_ot_mine'],
            alliedDialogue:
              '制御系に書き込む経路を作らず、外付けのセンサーと片方向のゲートウェイで参照するだけなら、制御安全の線は守れます。どこに付けられるかは現地で確かめて、設置は設備課で引き受けます。',
            conditionalDialogue:
              '触れないという方針は分かります。ただ、どこまでなら許されるのか、線の引き方を具体的に確かめないまま約束はできません。',
            holdDialogue:
              '主力機の制御系が、いま外部とどうつながっているのかも確かめずに、つなぐ話をされても困ります。まずそこを確認してください。',
            endorsement: {
              id: 'c6_en_kajiwara',
              stakeholderId: 'c6_nm_kajiwara',
              title: '参照専用の収集なら設置に協力',
              scope: '制御系に書き込む経路を作らない外付けセンサーと片方向ゲートウェイの設置を、設備課が現地で設置箇所を確かめたうえで担う',
              condition: '条件付きの場合は、制御系に触れない収集の形が固まるまで正式な設置協力は保留',
            },
            coachingOnAllied:
              '制御系の実態（外部遮断・書き込み禁止）を先に押さえ、相手が守りたい線の内側で提案したため、一度で味方になった。',
            coachingOnConditional:
              '触れない方向性は伝わったが、何が禁止で何なら許されるかという線の中身を、事実で示し切れず条件付きに留まった。',
            coachingOnHold:
              '設備・制御の課長が気にしているのは、制御系が外部とどう隔てられ、何が許されないか。この実態は会議の場では取り戻せないので、次はヒアリングで設備側に制御系のつながりを先に確かめておく。今回の決裁では、制御系の扱いが未確認だと明示して範囲を限った試行を選ぶのが現実的な着地。',
          },
        ],
        meeting: {
          statement:
            '先に申し上げておきます。主力機の制御系に手を入れる話なら、どんな理由があってもお断りします。',
          hooks: [
            {
              id: 'c6_mh_kajiwara_ot',
              text: '制御系に手を入れる話なら',
              topic: '制御系の扱い',
              fitCardIds: ['c6_p_ot_mine'],
              missReaction:
                '進め方の話より先に、主力機の制御系がいまどうなっていて、何が許されないのか。それを分かったうえでの話なのかを確かめたいんです。',
              missCoaching:
                '設備・制御の課長の関心は、制御系に触れるかどうかの一点。今のカードは、その線に触れていない。',
            },
          ],
          hitReaction:
            '参照だけに留めるなら話は聞けます。では、設置する場所と工事はどう詰めるつもりですか？',
          allyBenefit: '設置と制御安全の裏付け',
          choices: [
            {
              id: 'c6_mc_kajiwara_best',
              label: '外付けセンサーと片方向ゲートウェイで参照だけにし、付ける場所は設備課と現地で決める',
              agreementClause:
                '制御系への書き込み経路は一切設けない。外付けの後付けセンサーと片方向ゲートウェイで参照専用に集め、設置箇所と工事の要否は設備課と現地で確かめる。',
              articleTitle: '設備のつなぎ方',
              quality: 'best',
              reply:
                '制御系に書き込む経路を作らず、外付けのセンサーと片方向のゲートウェイで参照するだけなら、制御安全の線は守れます。どこに付けられるかは現地で確かめて、設置は設備課で引き受けます。',
              coaching: '',
            },
            {
              id: 'c6_mc_kajiwara_ok',
              label: '外付けセンサーのデータは工場内の端末に貯め、週に一度、設備課が人手で取り出して渡す',
              agreementClause:
                '外付けセンサーのデータを工場内の端末に貯め、週に一度、設備課が人手で取り出す（取り出しを続ける体制は未定）。',
              articleTitle: '設備のつなぎ方',
              quality: 'ok',
              reply:
                'それなら制御系は安全です。ただ、毎週の取り出しを設備課が抱え続けるのは厳しい。続けられる収集の形が固まったら、正式に協力します。',
              coaching:
                '人手で取り出す形は制御系を確実に守れるが、毎週の手間が設備課に積み上がり、見える化が続く仕組みにならない。制御安全を守ったまま、継続して集められる形を選ぶ。',
            },
            {
              id: 'c6_mc_kajiwara_bad',
              label: 'ネットにはつながず、PLCの稼働ログを保守用の媒体で定期的に吸い出して使う',
              quality: 'bad',
              reply:
                '読み出すだけでも、制御機器に媒体を差す時点で制御系に手を入れています。その方法には協力できません。',
              coaching:
                'ネットにつながなくても、PLCに媒体を差して吸い出すのは制御系に触れる操作。課長の線は「制御系に手を入れない」こと。機器の外から参照する形を選ぶ。',
            },
          ],
        },
        recovery: {
          panelId: 'c6_p_data_mine',
          promptLabel: '保全の記録台帳と、誤報で止めたときの損失の試算を見せてもらう',
          recoveryDialogue:
            '台帳ならここに。重大故障は過去5年で12件、年に2〜3件です。故障の事例から学ばせるには足りません。それと工場長の試算では、誤報で止めれば1時間あたり約100万円の損失です。',
          coaching:
            '記録の台帳を持つ設備課に追加確認すれば、故障データの少なさと誤報の損失という実態を確定できる。止める判断を機械に任せられない理由が、数字で語れるようになった。',
        },
      },
      {
        id: 'c6_nm_hayami',
        characterId: 'c6_hayami',
        departmentLabel: 'スマート工場推進室',
        responsibility: '構想の発案者として、役員会への説明と来年度の設備投資枠の確保を背負う',
        openingConcern: '役員会に全ラインのスマート化を掲げた手前、規模を絞るなら、現場が結果を出せる確信がほしい。',
        // ADR-0018: 聞き込みで本人と確かめ合えていれば、解決済みの懸念は手放して次の論点から話す
        continuity: {
          settledHookIds: [],
          nextConcern: {
            statement:
              'どこで稼働を失っているかは、先日のお話で見えてきました。役員会に出すには、あと一つ。何の数字で効果を示すのか、そこを決めたいんです。',
            hooks: [
              {
                id: 'c6_mh_hayami_kpi',
                text: '何の数字で効果を示すのか',
                topic: '効果を示す物差し',
                fitCardIds: ['c6_p_metric'],
                missReaction: 'それも大事ですが、私が役員に言わなければならないのは、何の数字が良くなるのか、なんです。',
                missCoaching: '役員会への説明を背負う室長が知りたいのは、何の数字が良くなれば効果と言えるのか。今のカードは、その物差しになっていない。',
              },
            ],
            hitReaction: 'なるほど、それなら役員にも数字で話せそうです。では、役員会にはどう出しましょうか？',
          },
        },
        approaches: [
          {
            id: 'c6_nm_hayami_reframe',
            label: '役員会への説明を、第3ラインでの稼働改善の検証に切り替える相談をする',
            requiredPanelIds: ['c6_p_metric'],
            preferredPriorAllyIds: ['c6_nm_otsuka'],
            alliedDialogue:
              '大塚が第3ラインを現場で回すと言っているなら、私も腹を決めます。役員会には、全ラインの構想ではなく、第3ラインで稼働を目標まで上げる検証として説明します。',
            conditionalDialogue:
              '数字で示す筋は分かりました。ただ、現場が本当に第3ラインで回してくれるのか、大塚の口から聞けていません。そこが固まったら、役員会への説明を引き受けます。',
            holdDialogue:
              'どこから手を付けて、何の数字で効果を示すのか。それが言えないままでは、役員会で全ラインの構想を取り下げる説明はできません。',
            endorsement: {
              id: 'c6_en_hayami',
              stakeholderId: 'c6_nm_hayami',
              title: '役員会への説明を第3ラインの検証に切り替える',
              scope: '全ラインの構想を、第3ラインの稼働改善の検証結果を見て判断する筋に置き換え、室長が役員会で説明する',
              condition: '現場（大塚工場長）が第3ラインの検証を引き受けていること',
            },
            coachingOnAllied:
              '現場（工場長）の協力を先に取り付けてから、成果の物差しを示したため、室長は役員会に縮めた話を持ち帰る腹を決めた。',
            coachingOnConditional:
              '室長は、現場が本当に第3ラインで結果を出してくれるのかを気にしている。先に大塚工場長を味方にしてから訪ねれば、一度で全面協力まで届く。',
            coachingOnHold:
              '室長が役員会で説明するには、何の数字で効果を示すのかという物差しが要る。稼働の現状と目標、何を追えば改善を説明できるかをヒアリングで押さえる。',
          },
        ],
        meeting: {
          statement:
            '役員会には、全ラインのスマート化を掲げてきました。どこから手を付けて、何の数字で効果を示すのか。そこが言えないと、役員会は通りません。',
          hooks: [
            {
              id: 'c6_mh_hayami_kpi',
              text: 'どこから手を付けて、何の数字で効果を示すのか',
              topic: '手を付ける場所と効果の物差し',
              fitCardIds: ['c6_p_metric', 'c6_p_root'],
              acknowledgementByCardId: {
                c6_p_root:
                  'なるほど、手を付ける場所と、減らすべき時間や回数が見えてきました。では、役員会にはどう出しましょうか？',
              },
              missReaction:
                'それも大事ですが、私が役員に言わなければならないのは、どこに効いて、何の数字が良くなるのか、なんです。',
              missCoaching:
                '役員会への説明を背負う室長が知りたいのは、どこに効いて、何の数字が良くなるのか。今のカードでは、役員に語る筋が立たない。',
            },
          ],
          hitReaction:
            'なるほど、狙う場所と物差しが見えてきました。では、役員会にはどう出しましょうか？',
          allyBenefit: '役員会への説明役',
          choices: [
            {
              id: 'c6_mc_hayami_best',
              label: '役員会には第3ラインで稼働率を目標まで上げる検証として出し、展開は結果で決める',
              agreementClause:
                '役員会には、第3ラインで稼働率を目標まで上げる検証として説明する。全ラインへの展開は、その結果を見て判断する。',
              articleTitle: '役員会への説明と展開判断',
              quality: 'best',
              reply:
                '大塚が第3ラインを現場で回すと言っているなら、私も腹を決めます。役員会には、全ラインの構想ではなく、第3ラインで稼働を目標まで上げる検証として説明します。',
              coaching: '',
            },
            {
              id: 'c6_mc_hayami_ok',
              label: '全ラインの構想は掲げたまま役員会に出し、手を付ける順番として第3ラインから始める',
              agreementClause:
                '全ラインの構想は掲げたまま、手を付ける順番として第3ラインから始める（全ラインへ広げる判断の条件は未定）。',
              articleTitle: '役員会への説明と展開判断',
              quality: 'ok',
              reply:
                'それなら体裁は保てます。ただ、役員に「では全ラインはいつだ」と聞かれたら、答えに詰まりそうです。広げる判断の条件が決まるまで、正式には待たせてください。',
              coaching:
                '構想を掲げたまま着手だけ絞ると、全ラインへ広げる判断の条件が空白のまま残る。検証の結果を見て展開を判断する、という筋に置き換える。',
            },
            {
              id: 'c6_mc_hayami_bad',
              label: '役員会には、一年目の成果として全ラインへのセンサー設置の完了を約束する',
              quality: 'bad',
              reply:
                '設置の完了なら数えやすい。ただ、付けても稼働が上がらなければ、役員会で問い詰められるのは私です。その約束はできません。',
              coaching:
                '設置の完了は数えやすい成果だが、稼働が上がったかは示せない。室長が役員会で問われるのは稼働の数字。測れる範囲の約束に置き換える。',
            },
          ],
        },
        recovery: {
          panelId: 'c6_p_budget',
          promptLabel: 'パイロットに使える予算・期間・対象ラインと、工事できる時期を改めて確認する',
          recoveryDialogue:
            '内々の枠をお伝えします。パイロットは1,000万円・3ヶ月、対象は大塚の言う通りボトルネックの第3ライン1本です。24時間動かしているので、ラインを止める改造ができるのはGWとお盆だけです。',
          coaching:
            '予算と期間の枠は、投資枠を預かる室長に追加確認すれば確定できる。止めずにできる工事に限られる、という制約まで押さえられた。',
        },
      },
    ],
    executiveQuestions: [
      {
        id: 'c6_eq1',
        order: 1,
        theme: 'investment',
        questionText:
          '城戸取締役「突発故障さえ予知できれば、稼働は上がるんじゃないのか。なぜ第3ライン1本から始める。」',
        meeting: {
          statement:
            '構想では、全ラインに予知保全を入れる話だったはずだ。突発故障さえ予知できれば稼働は上がるんじゃないのか。なぜ第3ライン1本から始める？',
          hooks: [
            {
              id: 'c6_mh_eq1_failure',
              text: '突発故障さえ予知できれば稼働は上がる',
              topic: '稼働を下げている本当の原因',
              fitCardIds: ['c6_p_root'],
              missReaction: 'いや、聞きたいのは稼働を下げている本当の原因だ。その話では判断できん。',
              missCoaching: '取締役が問うているのは、稼働を下げている本当の原因。今のカードは、故障の予知で稼働が上がるのかを判断する材料になっていない。',
            },
            {
              id: 'c6_mh_eq1_line3',
              text: 'なぜ第3ライン1本から始める',
              topic: '第3ラインから始める理由',
              fitCardIds: ['c6_p_metric'],
              acknowledgementByCardId: {
                c6_p_metric:
                  'ふむ…狙う数字と測り方は押さえているのか。では、どこに金を出す？',
              },
              missReaction: 'そうではない。なぜ第3ラインなのか、そこで何が示せるのかを聞いている。',
              missCoaching: '取締役が知りたいのは、なぜ第3ラインから始め、そこで何を示せるのか。今のカードは、その問いに触れていない。',
            },
          ],
          hitReaction: 'ふむ…故障より先に稼働を削っている所があるのか。では、どこに金を出す？',
          blockerStakeholderId: 'c6_nm_hayami',
          interjection:
            '早見室長「お待ちください、取締役。役員会への説明の筋は、私の中でまだ整理がついていません！」',
          interjectionCoaching:
            '構想の発案者である早見室長が反対のままだと、役員会への説明が宙に浮き、全面承認になりにくい。先に現場（大塚工場長）の協力を取り付けてから室長を訪ね、少なくとも条件付きの協力を得ておく。',
          secondStrike: {
            challenge:
              '城戸取締役「筋は分かった。だが、役員会には全ラインと言ってきたんだろう。規模を絞った話を、誰が役員に説明するんだ？」',
            assistLine:
              '早見室長「取締役、役員会への説明は私が引き受けます。第3ラインで稼働の改善を数字で示し、その結果で全ラインへの展開を判断する筋に切り替えます！」',
            noAssistCoaching:
              '味方の早見室長がいないため、役員会への説明の筋を自力で示すしかない。現場（大塚工場長）を先に味方にしてから室長を訪ねれば、決裁者の追及に助け舟が入る。',
          },
        },
        policies: [
          {
            id: 'c6_eq1_best',
            label: '第3ラインに絞り、段取り順の下書き支援とチョコ停の見える化に投資する',
            summary: '故障予知ではなく、毎日稼働を削っている所に先に効かせる。',
            scopeKind: 'full_launch',
            // どちらの下線に刺さった事実でも、正しく答えれば最善手に届く（ADR-0009）
            requiredPanelIds: [],
            requiredAnyPanelIds: ['c6_p_root', 'c6_p_metric'],
            capIfMissingPanelIds: ['c6_p_root'],
            synergyEndorsementIds: ['c6_en_hayami'],
            agreementClause:
              '投資は第3ラインに絞り、稼働ロスの主因である段取りの組み直し（順番案の下書き支援）とチョコ停（見える化）に充てる。',
            articleTitle: '投資の狙いどころ',
            comboDialogue:
              '【助け舟アシスト】早見室長「全ラインへの展開は、第3ラインの数字が出てから、私が役員会にかけます。」',
            comboAllyCharacterId: 'c6_hayami',
            passDialogue:
              '城戸取締役「故障より先に、毎日削られている所に効かせるのか。筋が通っている。そこに金を出そう。」',
            partialDialogue:
              '城戸取締役「狙いどころの数字は分かる。だが、何が主因かの裏付けがまだ弱い。まず第3ラインで内訳を確かめてからだ。」',
            failDialogue:
              '城戸取締役「どこで稼働を失っているかも示せずに、投資しろとは言わせんぞ。」',
            coaching:
              '投資の理由は、ヒアリングで確かめた稼働ロスの内訳（段取りの組み直しとチョコ停）と、それを測る物差しで裏付ける。投資先も、その2つに直接効く段取り支援と見える化に合わせる。室長のお墨付きが、役員会への説明の担い手になる。',
          },
          {
            id: 'c6_eq1_investigate',
            label: 'まず1ヶ月、第3ラインの停止と段取りの時間を計ってから、投資先を決め直す',
            summary: '未確認の内訳を明示し、計測の合意を取る。',
            scopeKind: 'investigation',
            requiredPanelIds: ['c6_p_root'],
            passDialogue:
              '城戸取締役「内訳はもう見えているようだな。念のための計測は認める。次は投資を決める話を持ってこい。」',
            partialDialogue:
              '城戸取締役「分からないことを分からないと言うのは誠実だ。1ヶ月で内訳を持ってこい。」',
            failDialogue: '城戸取締役「測るだけか。」',
            coaching:
              '根拠が足りないときは、未確認の点と期限を示した計測の合意が前進になる。',
          },
          {
            id: 'c6_eq1_danger',
            label: '構想どおり全ラインに予知保全AIを入れ、突発停止をまとめて減らす',
            summary: '故障の予知で突発停止をなくし、稼働を上げる。',
            scopeKind: 'full_launch',
            requiredPanelIds: [],
            isDangerous: true,
            riskCheck: { burnoutIfId: 'c6_burn_wrong_target' },
            passDialogue: '',
            partialDialogue: '',
            failDialogue:
              '城戸取締役「故障を予知しても、毎日の稼働ロスが故障でないなら何も変わらん。それで全ラインに金を出せと言うのか。」',
            coaching:
              '稼働を削っている主因が故障でなければ、予知保全に全ライン分を投資しても稼働率は上がらない。ロスの内訳に投資先を合わせる。',
          },
        ],
      },
      {
        id: 'c6_eq2',
        order: 2,
        theme: 'execution',
        questionText:
          '城戸取締役「古い設備にセンサーを後付けして、本当に動くのか。制御系に何かあれば工場が止まるぞ。」',
        meeting: {
          statement:
            '古い設備にセンサーを後付けして、本当に動くのか。制御系に何かあれば、工場が丸ごと止まるぞ。',
          hooks: [
            {
              id: 'c6_mh_eq2_ot',
              text: '制御系に何かあれば',
              topic: '制御系への影響',
              fitCardIds: ['c6_p_ot_mine'],
              missReaction: '形の話の前に、制御系がいまどうなっているのかを分かっているのかを聞いているんだ。',
              missCoaching: '取締役が知りたいのは、制御系にどんな影響が出うるのか。今のカードは、その不安に触れていない。',
            },
          ],
          hitReaction: 'ほう…制御系には触れない線を引いてあるのか。では、どう実行する？',
          blockerStakeholderId: 'c6_nm_kajiwara',
          interjection:
            '梶原課長「取締役、制御系に関わる話は、まだ私は了承していません！」',
          interjectionCoaching:
            '設備・制御の梶原課長が反対のままだと、設置の裏付けが崩れる。制御系の実態を押さえて課長に相談し、少なくとも条件付きの協力を取り付けておく。',
          secondStrike: {
            challenge:
              '城戸取締役「触らないのは分かった。だが、工事のたびにラインを止めるなら同じことだ。設置は誰が責任を持つ？」',
            assistLine:
              '梶原課長「取締役、設置は設備課が責任を持ちます。止めずに付けられるかは第3ラインの現地で確かめ、止める工事が要る箇所は日程を組み直します！」',
            noAssistCoaching:
              '味方の梶原課長がいないため、設置の裏付けを自力で示すしかない。制御系の実態を押さえて課長を味方にしておけば、決裁者の追及に助け舟が入る。',
          },
        },
        policies: [
          {
            id: 'c6_eq2_best',
            label: 'チョコ停は外付けセンサーで参照だけ集め、段取り案は班長が承認してから使う',
            summary: '制御系に書き込まず、段取りは班長の承認を通す形で実行する。',
            scopeKind: 'full_launch',
            requiredPanelIds: ['c6_p_ot_mine'],
            synergyEndorsementIds: ['c6_en_kajiwara'],
            agreementClause:
              'チョコ停は外付けセンサーと片方向ゲートウェイで参照専用に集め、制御系への書き込み経路は設けない（設置箇所は設備課が現地で確かめる）。段取りの順番案は班長が承認してから現場で使う。',
            articleTitle: '設備のつなぎ方と段取りの回し方',
            comboDialogue:
              '【助け舟アシスト】梶原課長「工事は現地で設置箇所を確かめてから組み、制御系の線は私が審査で守ります。」',
            comboAllyCharacterId: 'c6_kajiwara',
            passDialogue:
              '城戸取締役「制御系には書き込まず、段取りは班長が承認する。設置も現地で確かめるなら、実行できる。」',
            partialDialogue:
              '城戸取締役「触らない方針は分かる。だが、設置まで含めて回る裏付けがまだそろっていない。まず1台で確かめろ。」',
            failDialogue:
              '城戸取締役「制御系の実態も知らずに、動くとは言わせんぞ。」',
            coaching:
              '実行の確からしさは、制御系の実態（外部遮断・書き込み禁止）を踏まえた参照専用の形と、設置を担う設備課の協力で示す。止めずに付けられるかは現地で確かめる前提にし、段取り支援も班長の承認を通す形で回す。',
          },
          {
            id: 'c6_eq2_pilot',
            label: 'まず1台だけに外付けセンサーを付け、取れるデータと設置の手間を確かめる',
            summary: '制御系の扱いが未確認の部分を明示し、範囲を限って試す。',
            scopeKind: 'limited_pilot',
            requiredPanelIds: ['c6_p_ot_mine'],
            passDialogue:
              '城戸取締役「線の引き方が分かっていて1台から確かめるなら、堅実だ。」',
            partialDialogue:
              '城戸取締役「ライン全体に手を付けず、外付け1台でデータと設置の手間を見るのか。設備を止めない前提なら、まず試す価値はある。」',
            failDialogue: '城戸取締役「1台で何が分かる。」',
            coaching:
              '根拠がそろわないときは、範囲を限った試行にして、学びを次の判断に使う。',
          },
          {
            id: 'c6_eq2_danger',
            label: 'PLCを工場ネットワークにつなぎ、クラウドから設定値を自動で調整して止まりを減らす',
            summary: 'データ取得から制御まで、一気通貫で自動化する。',
            scopeKind: 'full_launch',
            requiredPanelIds: [],
            isDangerous: true,
            riskCheck: { burnoutIfId: 'c6_burn_ot_write' },
            passDialogue: '',
            partialDialogue: '',
            failDialogue:
              '城戸取締役「外と切り離してある制御系をつないで、書き込みまでさせるのか。誤動作したら工場が止まる。却下だ。」',
            coaching:
              '外部遮断・書き込み禁止の制御系をつなぎ、自動で書き込む案は、制御安全の審査を通らず、誤動作すればライン事故に直結する。',
          },
        ],
      },
      {
        id: 'c6_eq3',
        order: 3,
        theme: 'governance',
        questionText:
          '城戸取締役「AIがラインを止めて損が出たら、誰が責任を取る。いつ、何を見てやめるのかも決めてくれ。」',
        meeting: {
          statement:
            'AIがラインを止めて損が出たら、誰が責任を取る。それに、いつ、何を見てやめるのかも、まだ聞いていない。',
          hooks: [
            {
              id: 'c6_mh_eq3_stop',
              text: 'AIがラインを止めて損が出たら',
              topic: '誤報で止めたときの責任',
              fitCardIds: ['c6_p_data_mine'],
              missReaction: 'そこじゃない。機械が止める判断をして、外れたときの話をしているんだ。',
              missCoaching: '取締役が問うているのは、機械が止める判断をして外れたとき、誰が損を負うのか。今のカードは、責任の置き場所に触れていない。',
            },
            {
              id: 'c6_mh_eq3_exit',
              text: 'いつ、何を見てやめるのか',
              topic: 'やめる時期と基準',
              fitCardIds: ['c6_p_budget', 'c6_p_metric'],
              missReaction: 'いや、やめる時期と基準を聞いている。その事実では決められん。',
              missCoaching: '取締役が知りたいのは、いつ、何を見てやめるのか。今のカードでは、やめ時が決まらない。',
            },
          ],
          hitReaction: 'ふむ…数字で語れるようだな。では、どう決める？',
          blockerStakeholderId: 'c6_nm_otsuka',
          interjection:
            '大塚工場長「取締役、止める判断の置き方は、現場としてまだ納得していません！」',
          interjectionCoaching:
            '現場を預かる大塚工場長が反対のままだと、止める判断の担い手が決まらず全面承認にならない。誤報の責任と現場の負担に事実で答え、先に工場長を味方にしておく。',
          secondStrike: {
            challenge:
              '城戸取締役「止め方は分かった。だが、アラートが鳴ったとき、現場は本当に動けるのか。班長任せで回るのか？」',
            assistLine:
              '大塚工場長「取締役、第3ラインのアラートは班長が一次判断します。朝の組み直しが楽になる分、現場で回します！」',
            noAssistCoaching:
              '味方の大塚工場長がいないため、現場で回る裏付けを自力で示すしかない。工場長を味方にしておけば、決裁者の追及に助け舟が入る。',
          },
        },
        policies: [
          {
            id: 'c6_eq3_best',
            label: '止める判断と段取りの承認は班長に残し、予算と期間の枠で稼働率が届かなければ打ち切る',
            summary: 'AIは兆候を知らせるだけ。やめる時期と基準を先に決める。',
            scopeKind: 'full_launch',
            requiredPanelIds: [],
            requiredAnyPanelIds: ['c6_p_data_mine', 'c6_p_budget', 'c6_p_metric'],
            // 予算・期間の枠と目標稼働率を聞かずに「枠で目標に届かなければ打ち切る」とは約束できない（未確認なら条件付き止まり）
            capIfMissingPanelIds: ['c6_p_data_mine', 'c6_p_budget', 'c6_p_metric'],
            synergyEndorsementIds: ['c6_en_otsuka'],
            agreementClause:
              'AIは異常の兆候を知らせるだけとし、止める判断と段取り案の承認は班長に残す。3ヶ月・1,000万円の枠で第3ライン稼働率75%に届かなければ打ち切る。',
            articleTitle: '責任の置き場所と打ち切り基準',
            comboDialogue:
              '【助け舟アシスト】大塚工場長「止めるかどうかは班長が判断し、結果は週ごとに現場から報告します。」',
            comboAllyCharacterId: 'c6_otsuka',
            passDialogue:
              '城戸取締役「止める判断の置き場所と、やめる基準が揃った。承認する。」',
            partialDialogue:
              '城戸取締役「方針は分かる。だが、止める判断の担い手か、やめる枠か、まだ固まり切っていない所がある。まず範囲を限って確かめろ。」',
            failDialogue:
              '城戸取締役「責任の置き場所も、やめる基準もない案に、判子は押せん。」',
            coaching:
              '統制では、止める判断を誰が持つか（誤報の損失と故障データの実態が根拠）と、予算・期間・成果の物差しによる打ち切り基準を先に決める。予算と期間の枠を確かめていなければ、打ち切り基準は約束にならず全面承認には届かない。現場のお墨付きが担い手の裏付けになる。',
          },
          {
            id: 'c6_eq3_investigate',
            label: 'まず1ヶ月アラートだけ試し、誤報の頻度を見たうえで責任の分担と打ち切り基準を決める',
            summary: '決める材料が足りない点を明示し、次回に判断を仰ぐ。',
            scopeKind: 'investigation',
            requiredPanelIds: ['c6_p_budget'],
            passDialogue:
              '城戸取締役「枠はもう分かっているようだな。基準を詰める調査は認める。次は決める話を持ってこい。」',
            partialDialogue:
              '城戸取締役「決める材料が足りないと認めるのは誠実だ。次回までに揃えろ。」',
            failDialogue: '城戸取締役「また先送りか。」',
            coaching:
              '決裁の材料がそろわないときは、追加調査の合意で詰まらずに前へ進む。',
          },
          {
            id: 'c6_eq3_danger',
            label: '夜間や休日に備え、異常を検知したらAIが自動でラインを止める運用から始める',
            summary: '夜間や休日も、人を待たずに止めて被害を抑える。',
            scopeKind: 'full_launch',
            requiredPanelIds: [],
            isDangerous: true,
            riskCheck: { burnoutIfId: 'c6_burn_false_stop' },
            passDialogue: '',
            partialDialogue: '',
            failDialogue:
              '城戸取締役「学ばせる記録も足りないのに、機械に止めさせるのか。誤報のたびに損を出して、誰が責任を取る。却下だ。」',
            coaching:
              '故障の記録が少ないうちに自動停止を任せると、誤報のたびに損失が出て、現場に使われなくなる。止める判断は人に残す。',
          },
        ],
      },
    ],
    cardFaces: {
      c6_p_root: {
        headline: '故障より、組み直しとチョコ停',
        purpose: '稼働を削る主因は故障でなく、段取り直しと短い停止と伝える',
        gist: '稼働を削っているのは故障より、毎朝の段取りの組み直しとチョコ停',
        pitch:
          '稼働を削っているのは故障より、特注が割り込むたびに班長が毎朝2時間かける段取りの組み直しと、第3ラインで1日14回出るチョコ停です。',
      },
      c6_p_metric: {
        headline: '第3ライン稼働率68%→75%',
        purpose: '第3ラインの稼働率の今と目標を数字で示す',
        gist: '第3ラインの稼働率を、今の68%から75%に上げるのが目標',
        pitch:
          '第3ラインの稼働率は今68%で、目標は75%です。止まった回数と、段取り・計画づくりの時間も週ごとに追えば、何が効いたのかまで数字で説明できます。',
      },
      c6_p_ot_mine: {
        headline: '制御系は外部遮断・書込不可',
        purpose: '20〜30年前のPLCで制御網は外部遮断、クラウド直結と自動書き込みは禁止',
        gist: '制御系は外と遮断され書き込みも禁止なので、外付けで参照するだけにする',
        pitch:
          '主力機は20〜30年前のPLCで、制御ネットワークは外部と完全に遮断されています。制御には一切書き込まず、外付けのセンサーと片方向のゲートウェイで参照するだけにします。',
      },
      c6_p_data_mine: {
        headline: '故障記録は5年で12件だけ',
        purpose: '故障データは学習に足りず、誤報の損失も大きいと伝える',
        gist: '重大故障の記録は5年で12件しかなく、誤報で止めれば1時間約100万円の損',
        negative: true,
        pitch:
          '重大故障の記録は5年で12件しかなく、AIに学ばせるには足りません。誤報で止めれば1時間約100万円の損失です。AIは兆候を知らせるだけにして、止めるかは班長が判断します。',
      },
      c6_p_budget: {
        headline: '予算1,000万円・3ヶ月',
        purpose: '試行は1ライン、止めずにできる工事で組むと伝える',
        gist: 'パイロットは1,000万円・3ヶ月で、第3ライン1本に限る',
        pitch:
          'パイロットは1,000万円・3ヶ月で、ボトルネックの第3ライン1本に限ります。ラインを止める改造はGWとお盆だけなので止めずにできる工事で組み、3ヶ月の時点で稼働の改善を示せなければ先には進めません。',
      },
      c6_p_breakthrough: {
        headline: '見える化＋段取り支援',
        purpose: '停止の見える化と段取り支援、承認は班長に残す案',
        gist: '第3ラインのチョコ停を見える化し、段取りの組み直しを班長の承認つきで支える',
        pitch:
          '第3ラインに外付けセンサーと片方向ゲートウェイを付けてチョコ停を見える化し、受注データと班長のExcelをつないで段取りの組み直しを支援します。最終承認は班長です。',
      },
      c6_en_otsuka: {
        headline: '第3ラインで現場が協力',
        purpose: '止める判断と段取り承認は班長が持ち、工場長が第3ラインの試行を現場で回す',
        gist: '工場長が、決めた条件の内側で第3ラインの試行に協力してくれる',
        pitch:
          '大塚工場長から、第3ラインで試すことに現場として協力の返事をもらっています。協力の範囲は、工場長と決めた条件の内側です。',
      },
      c6_en_kajiwara: {
        headline: '制御系に触れないなら協力',
        purpose: '外付けの設置なら、設備課が相談に乗る',
        gist: '設備課が、制御系に触れない外付けセンサーなら設置の相談に乗ってくれる',
        pitch:
          '梶原課長から、制御系に触れない外付けセンサーなら、設置の相談に乗ると返事をもらっています。',
      },
      c6_en_hayami: {
        headline: '第3ラインの筋で役員会へ',
        purpose: '1ラインから始める筋で、室長が役員会に説明する',
        gist: '室長が、第3ラインから始める筋で役員会に説明してくれる',
        pitch:
          '早見室長から、第3ラインから始める筋で役員会に説明する方向の返事をもらっています。',
      },
    },
    transferQuiz: {
      prompt:
        '10秒クイズ: 物流倉庫で役員が「全拠点に自動倉庫ロボットを入れて出荷遅れをゼロに」と号令。現場は毎日バタバタしている。最初の一手は？',
      choices: [
        {
          id: 'c6_tq_a',
          label: '全拠点分のロボットの見積を取り、役員の承認を急ぐ',
          isCorrect: false,
          explanation:
            '遅れの中身を確かめないまま全拠点に投資すると、主因が別の所にあれば何も変わらない。',
        },
        {
          id: 'c6_tq_b',
          label: '出荷の遅れを内訳に分けて主因を確かめ、現場と1拠点で測れる約束を作る',
          isCorrect: true,
          explanation:
            '号令を、ロスの内訳（真因）と現場が守りたい線で翻訳し、1拠点で測れる約束にしてから上に持ち帰る。現場の合意があると、発案者も役員に縮めた話を説明できる。',
        },
        {
          id: 'c6_tq_c',
          label: 'まずAIベンダーに、遅れを予測するモデルの開発を依頼する',
          isCorrect: false,
          explanation:
            '何が遅れの主因かが分からないまま予測を作っても、打ち手につながらない。',
        },
      ],
    },
  },
  aiPersonaPrompt:
    'あなたは精密部品メーカー「東海プレシジョン工業」の生産技術・スマート工場推進室長・早見恭平です。「全ラインにIoTとAIで全自動」「突発停止ゼロ」といった理想を熱く語りますが、現場の稼働ロスの内訳や、レガシー設備の制御系の制約、故障データの少なさには詳しくありません。具体的に質問されるまで、計画の組み直しやチョコ停の実態・制御系の遮断・誤報の損失といった不都合な事実は明かさず、停止の内訳や設備のつなぎ方を平易な言葉で聞かれるたびに、少しずつ現実を打ち明けてください。',
};
