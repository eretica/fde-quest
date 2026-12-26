import { COMMON_CARD_IDS } from '@/data/commonCards';
import type { CaseScenario } from '@/types';
import { CASE_04_CARDS } from './cards';

/**
 * CASE-05（標準〜中級）
 * 「全社DXでAI×RAGエコシステムをアジャイルに」— 横文字の霧を日本語に翻訳せよ
 */
export const CASE_04_SCENARIO: CaseScenario = {
  id: 'case04_buzzword_corp',
  stageNumber: 5,
  title: '「全社DXでAI×RAGエコシステムをアジャイルに」',
  subtitle: '横文字だらけの意識高い系商談 — バズワードを日本語に翻訳せよ！',
  difficulty: 2,
  recommendedLevel: 2,
  brief: {
    caseCode: 'CASE-05',
    clientName: '株式会社ネクストビジョン（従業員340名）',
    industry: '急成長IT・マーケティング事業会社',
    senderName: '黒木 麗司',
    senderTitle: '経営企画本部長',
    emailSubject: '【ご相談】全社DXの一環でAI×RAGのエコシステムを構築したい',
    emailBody:
      'お世話になっております。ネクストビジョン経営企画の黒木です。弊社では全社DXの一環として、AI×RAGのエコシステムをアジャイルに立ち上げ、シームレスな業務変革とROI最大化にコミットしたいと考えております。まずは営業部門からスケーラブルに展開したく、構想スライドと営業企画のメモを共有いたしますので、一度アジェンダを擦り合わせさせてください！ 当日は社長の桐生、CTOの佐伯、営業企画の水野も同席いたします。',
    budgetHint: '未定（経営会議向けに調整中）',
    deadlineHint: '来月末を目標（詳細は未定）',
    meetingGoal:
      '横文字の奥にある「本当は誰が何をしている作業なのか」を日本語に翻訳し、限られた期間と予算の中で勝てる現実的MVPを提案せよ！',
    preSharedMaterials: [
      {
        id: 'c4_pre_slide_dx',
        title: '経営企画部：次世代DXエコシステム構想スライド（抜粋）',
        docType: 'slide',
        summary:
          '黒木本部長が経営会議向けに作成した構想スライドの抜粋。キーワードは並んでいるが、対象業務や数値目標の記載はない。',
        bullets: [
          '全社DXを加速する「次世代エコシステム」の構築',
          'AI×RAG×AIエージェントによるシームレスな業務変革',
          'アジャイル型PoCで素早く価値検証し、スケーラブルに全社展開',
          'ガバナンスを効かせつつ、各部門がオーナーシップを持って推進',
          '経営企画がROI最大化にコミット',
        ],
      },
      {
        id: 'c4_pre_memo_sales',
        title: '初回打ち合わせメモ（営業企画より）',
        docType: 'memo',
        summary:
          '営業企画の水野さんが、初回の社内打ち合わせでまとめた現場の状況メモ。',
        bullets: [
          '営業現場の残業が、ここ数ヶ月で目に見えて増えている',
          '社内では Slack / Notion / Googleドライブ を利用している',
          '経営企画の構想の詳細は未確認だが、営業現場の一番の負担は把握している',
        ],
      },
    ],
  },
  characters: [
    {
      id: 'c4_kuroki',
      name: '黒木 麗司',
      title: '経営企画本部長',
      role: 'sponsor',
      avatarSeed: 'kuroki-strategy',
      accentColor: '#8b5cf6',
      personality:
        '横文字を連発して場を主導するが、実は中身をほとんど理解していない。突っ込まれると話を大きくして誤魔化しがち。',
    },
    {
      id: 'c4_mizuno',
      name: '水野 沙織',
      title: '営業企画マネージャー',
      role: 'field',
      avatarSeed: 'mizuno-sales-plan',
      accentColor: '#0d9488',
      personality:
        '営業現場の泥臭い実態を一番よく知る実務派。本部長の前では遠慮がちだが、具体的に聞かれると率直に答えてくれる。',
    },
    {
      id: 'c4_saeki',
      name: '佐伯 誠',
      title: 'CTO / 開発責任者',
      role: 'it',
      avatarSeed: 'saeki-cto',
      accentColor: '#0284c7',
      personality:
        '現実主義のエンジニア。バズワードには冷ややかで、過去に「アジャイル」を言い訳にした丸投げで痛い目に遭っている。',
    },
    {
      id: 'c4_kiryu',
      name: '桐生 隆一',
      title: '代表取締役社長',
      role: 'executive',
      avatarSeed: 'kiryu-president',
      accentColor: '#ef4444',
      personality:
        '最終決裁者。ROIと成果にシビアで、横文字の羅列や掛け声には一切ごまかされない。',
    },
  ],
  commonCardIds: [...COMMON_CARD_IDS],
  caseCards: CASE_04_CARDS,
  maxAp: 9,
  initialTrust: 55,
  maxTrust: 100,
  baseExpReward: 160,
  panels: [
    {
      id: 'c4_p_root',
      code: 'P-01',
      category: 'root_cause',
      severity: 'core',
      fogTitle: '「エコシステム構築」が指している本当の中身',
      hintText: '営業の日報まわりで、誰かが毎晩なにかを手作業でやっているらしい…',
      title: '現場最大の負担は営業が毎晩30分かける「Slack報告→スプレッドシート→日報」の手動コピペ転記',
      summary:
        '構想の「エコシステム」との対応は別途合意が必要だが、現場最大の負担は、営業担当がSlackに書いた報告を、毎晩スプレッドシートへ、さらに日報へ手作業でコピペ転記している単純作業（1人あたり約30分）。',
      proposalExcerpt:
        '現場最大の負担：営業の報告・日報の手動コピペ転記（1人毎晩30分）の自動化（構想との対応は別途合意）',
      comboGroup: 'discovery',
      aiCriteria: {
        discoveryCriteria:
          '現場最大の負担が、営業がSlack報告をスプレッドシートと日報へ毎晩30分かけて手作業で転記している作業だと特定した。ただし「エコシステム」がそこを指すかは確認できておらず、構想との対応は別途合意が必要だと理解した。',
        hintCriteria:
          'エコシステムの具体的な中身や、誰がどの作業をしているかを平易な言葉で質問した。',
        forbiddenSpoiler:
          '黒木本部長は自分から「手動コピペ」とは言わず、「業務がシームレスに繋がる感じ」などと曖昧に答える。水野マネージャーは具体的に聞かれて初めて実態を話す。',
        sampleGoodQuestions: [
          'エコシステムを普通の日本語で言い換えると、誰がどの画面で何をしている作業ですか？',
          '営業の方の1日の終わりに、どんな作業をしているか順番に教えてください。',
        ],
      },
    },
    {
      id: 'c4_p_metric',
      code: 'P-02',
      category: 'metric',
      severity: 'core',
      fogTitle: '現場が本当に減らしたい負担と、測れる成果',
      hintText: '残業の原因は夜の事務作業らしく、どれだけ減らせば成功かは決まっていなさそう…',
      title: '成功指標は「営業30名の日報・転記作業を1日30分→5分へ短縮（月250時間削減）」',
      summary:
        '営業30名が1人あたり毎晩30分を日報まわりの作業に使っている。これを5分へ短縮できれば、月20営業日換算（30名×25分×20日）で月250時間を削減でき、残業増の主因を直接減らせる。',
      proposalExcerpt: '検証KPI：営業の日報・転記作業 1日30分→5分（全体で月250時間削減、月20営業日換算）',
      comboGroup: 'business',
      aiCriteria: {
        discoveryCriteria:
          '対象は営業30名で、日報まわりの作業を1日30分から5分に短縮することが成功指標（月20営業日換算で月250時間削減）であると具体数値で確認した。',
        hintCriteria: '営業の残業が増えている理由や、現場の負担感の背景を質問した。',
        forbiddenSpoiler:
          '「30名・30分→5分・月250時間」という具体数値は、人数や時間を聞かれるまで水野マネージャーは出さない。',
        sampleGoodQuestions: [
          '残業が増えているとのことですが、何人が1日あたり何分くらい増えていますか？',
          'どのくらい減れば現場にとって成功と言えますか？',
        ],
      },
    },
    {
      id: 'c4_p_rag_mine',
      code: 'LM-01',
      category: 'landmine',
      severity: 'critical_landmine',
      fogTitle: '「AI×RAGエージェント」を載せる土台の実態',
      hintText: '資料の置き場がバラバラで、AIに読ませる以前の問題が潜んでいそうだ…',
      title: '地雷：資料がSlack・Notion・個人ドライブに散在し最新版すら不明（AIに読ませる以前の問題）',
      summary:
        '社内資料がSlack・Notion・個人のGoogleドライブに散らばり、どれが最新版かも誰も把握していない。Slackの報告スレッドも訂正返信や二重投稿が多く、どれを正本・確定版とするかのルールがない。AIエージェントやRAGを載せる以前の問題で、まず資料の置き場と最新版のルールを整える必要がある。どう対応するか（AIを入れる範囲や着手順）は、現場の実態（P-01）を確認したうえで別に合意する。',
      proposalExcerpt: '土台の実態：資料がSlack・Notion・個人ドライブに散在し、最新版を決めるルールがない',
      comboGroup: 'tech',
      aiCriteria: {
        discoveryCriteria:
          '資料がSlack・Notion・個人ドライブに散在し、どれが最新版か誰も把握していない（最新版を決めるルールがない）という事実を確認した。',
        hintCriteria: 'AI×RAGで読ませる資料がどこにどれだけあるかを質問した。',
        forbiddenSpoiler:
          '黒木本部長は「社内のナレッジをAIが全部読んでくれる」と思い込んでいる。散在と最新版不明は、資料の置き場を具体的に聞かれるまで出さない。',
        sampleGoodQuestions: [
          'RAGで読ませたい資料は、いまどのツールのどこに置かれていますか？ 最新版は誰が分かりますか？',
          'AIに読ませる前に、資料の置き場と最新版の決め方を先に整える必要はありませんか？',
        ],
      },
    },
    {
      id: 'c4_p_agile_mine',
      code: 'LM-02',
      category: 'landmine',
      severity: 'critical_landmine',
      fogTitle: '「アジャイルにPoC」の本当の進め方',
      hintText: '「アジャイル」と言っているが、何をどこまで作るかは決まっていない気配…',
      title: '地雷：「アジャイル」の実態は仕様もゴールも未定で「何かすごいデモ」を来月末までに出す丸投げ',
      summary:
        '「アジャイルにPoC」と言いながら、仕様も完了条件もゴールも決めておらず、「来月末までに何かすごいデモを出してほしい」という丸投げ状態。決めないまま走るとスコープが膨らみ続け、炎上が確定する。',
      proposalExcerpt: '進め方：完了条件とスコープを先に合意してから短サイクルで開発',
      comboGroup: 'constraint',
      aiCriteria: {
        discoveryCriteria:
          'アジャイルと言いつつ仕様・完了条件・ゴールが未定で、「何かすごいデモ」を求める丸投げ状態であり、先にスコープ合意が必要だと確認した。',
        hintCriteria: 'アジャイルで進める際の完了条件や仕様の決め方について質問した。',
        forbiddenSpoiler:
          '黒木本部長は「アジャイルだから柔軟に」と繰り返し、完了条件を聞かれるまで丸投げの事実は認めない。佐伯CTOは問われて初めて率直に答える。',
        sampleGoodQuestions: [
          'どうなればPoC完了と言えますか？ 仕様とゴールは誰がいつ決めますか？',
          '来月末のデモで、誰に何を見せれば成功ですか？',
        ],
      },
    },
    {
      id: 'c4_p_roi_mine',
      code: 'LM-03',
      category: 'landmine',
      severity: 'critical_landmine',
      fogTitle: '「ROI最大化にコミット」の中身',
      hintText: '誰が何を達成すれば成功なのか、測り方は決まっていないらしい…',
      title: '地雷：ROIの算出根拠も測定基準もゼロ。本部長が欲しいのは「AI導入済み」の実績だけ',
      summary:
        '「ROI最大化にコミット」と言いながら、効果の算出式も測定基準も存在しない。本部長は経営会議で「AIを導入した実績」を示したいだけで、現場に定着して使われ続けるかは見ていない。',
      proposalExcerpt: '成果設計：削減時間×人件費でROIを算出し、測定方法を事前合意',
      comboGroup: 'business',
      aiCriteria: {
        discoveryCriteria:
          'ROIの算出根拠も測定基準も存在せず、本部長の本音が経営会議向けの導入実績づくりであることを引き出した。',
        hintCriteria: 'ROIをどう計算するか、または経営会議で何を報告する予定かを質問した。',
        forbiddenSpoiler:
          '信頼関係ができる前は、黒木本部長も周囲も「ROIはしっかり見ています」と建前で返す。信頼を築いた上で聞かれて初めて本音が出る。',
        sampleGoodQuestions: [
          'ROIは何をどう測って、いくらの効果が出たら成功と呼びますか？',
          '経営会議では、結果として何を報告される予定でしょうか？',
        ],
      },
    },
    {
      id: 'c4_p_budget',
      code: 'C-01',
      category: 'constraint',
      severity: 'core',
      fogTitle: '初期検証の予算・期間・対象範囲',
      hintText: '来月末が目標らしい。期間・予算・対象人数の枠は、まだ全部はそろっていない…',
      title: '制約：初期検証は6週間・予算250万円・まず営業1チーム（10名）限定',
      summary:
        '桐生社長が承認した初期検証の枠は、期間6週間・予算250万円で、まず営業1チーム（10名）に限定する。全社展開や大規模な基盤整備はこの枠では不可能。',
      proposalExcerpt: '制約遵守：6週間・250万円・営業1チーム（10名）で効果を実証',
      comboGroup: 'constraint',
      aiCriteria: {
        discoveryCriteria:
          '初期検証が6週間・250万円・営業1チーム（10名）限定であることを確認した。',
        hintCriteria: '期限か予算のどちらか一方、または対象範囲について質問した。',
        forbiddenSpoiler:
          '「6週間・250万円・10名」は、予算と期限を明確に聞かれるまで出さず、「来月末を目標に」とぼかす。',
        sampleGoodQuestions: [
          '来月末までの期間と、初期検証で使えるご予算の上限を教えてください。',
          '最初に試す対象は何名くらいを想定されていますか？',
        ],
      },
    },
    {
      id: 'c4_p_breakthrough',
      code: 'BT-01',
      category: 'breakthrough',
      severity: 'bonus',
      fogTitle: '全員が納得できる「最初の一歩」',
      hintText: '横文字を使わずに言い直せば、全員が合意できる小さな約束が見えるはず…',
      title: '突破口：横文字を排した日本語合意「営業1チームのSlack報告→スプレッドシート→日報の自動転記」',
      summary:
        '営業1チーム（10名）のSlack報告を、スプレッドシートと日報へ自動転記する最小MVP。目標の1人25分短縮を10名・月20営業日で換算した月約83時間の削減を、6週間・250万円の枠で検証することで、現場・CTO・社長・本部長の全員が同じ言葉で合意できる。',
      proposalExcerpt: 'MVP合意：営業1チームのSlack報告→スプレッドシート→日報を自動転記し、月約83時間削減（10名×25分×20営業日）を6週間で検証',
      comboGroup: 'breakthrough',
      aiCriteria: {
        discoveryCriteria:
          '横文字を使わず、営業1チームのSlack報告→スプレッドシート→日報の自動転記を、6週間・250万円・月約83時間削減（10名×25分×20営業日）の最小MVPとして提案し合意した。',
        hintCriteria: '全社展開ではなく、小さく測れる最初の約束から始める方向性に触れた。',
        forbiddenSpoiler:
          'プレイヤーが事実を踏まえて日本語MVPを提案するまで、黒木本部長は「次世代エコシステム」の看板に固執している。',
        sampleGoodQuestions: [
          '横文字を抜いて言い直すと、営業1チームの日報作業を自動化して6週間で測る、という約束で全員合意できませんか？',
        ],
      },
    },
  ],
  statements: [
    {
      id: 'c4_s1',
      speakerId: 'c4_kuroki',
      topicLabel: '① 全社DX構想',
      text: 'まずは全社DXの第一歩として、AI×RAGのエコシステムをシームレスに構築したいんです。営業部門から、アジェンダ通りスピーディーに進めましょう！',
      initiallyVisible: true,
      defaultExpression: 'neutral',
      targets: [
        {
          id: 'c4_t1',
          phrase: 'エコシステム',
          panelId: 'c4_p_root',
          effectiveCardIds: ['c04_translate_buzzword'],
          partialCardIds: ['card_concrete', 'card_why_now'],
          badCardIds: ['card_budget_deadline'],
          questionChoices: {
            c04_translate_buzzword: [
              {
                id: 'c4_t1_c04_translate_buzzword_best',
                utterance:
                  '『エコシステム』を、営業の方の実際の作業に置き換えると、いつ、誰が、どんな作業をすることになりますか？',
                grade: 'best',
                coachingFeedback:
                  'プロの聞き方：相手の言葉を否定せず『エコシステム』を拾い、「誰が・いつ・何をする作業か」に置き換えてもらう翻訳質問です。横文字を責めずに具体化を頼めるので、相手は恥をかかずに実態へ話を進められます。',
              },
              {
                id: 'c4_t1_c04_translate_buzzword_ok',
                utterance:
                  'エコシステムというのは、もう少し分かりやすく言うと、どういうことを指しているのでしょうか？ 教えてください。',
                grade: 'ok',
                dialogueOverride:
                  '分かりやすく、ですか…。営業の仕事が全部つながって、自動で回っていくイメージですね。細かい作業の中身までは、私もまだ整理できていなくて。',
                expressionOverride: 'sweating',
                trustDeltaOverride: -2,
                revealOverride: 'hinted',
                coachingFeedback:
                  '惜しい点：丁寧ですが「何を分かりやすくするのか」が曖昧で、抽象的な言い換えで返されました。「誰が・いつ・どの作業か」まで枠を示して、「営業の方の実際の作業に置き換えると？」と聞くとベストです。',
              },
              {
                id: 'c4_t1_c04_translate_buzzword_bad',
                utterance:
                  'エコシステムって、結局ただの流行り言葉ですよね？ 普通の言葉で何を作るのか言ってもらえますか？',
                grade: 'bad',
                dialogueOverride:
                  '流行り言葉、ですか…。全社の構想として真剣に考えているんです。そう決めつけられると、これ以上お話しする気が失せてしまいますね。',
                expressionOverride: 'angry',
                trustDeltaOverride: -13,
                coachingFeedback:
                  'NGの理由：「ただの流行り言葉」と構想そのものを否定したため、本部長には自分の考えを馬鹿にされたと聞こえました。翻訳を頼むときは、相手の言葉を一度受け止め、「置き換えるとどうなりますか？」と教えを乞う形にしましょう。',
              },
            ],
          },
          reactions: {
            c04_translate_buzzword: {
              playerQuestion:
                'エコシステムというのは、具体的に誰がどのツールで何をしている作業のことでしょう？ 横文字を使わずに教えていただけますか？',
              dialogue:
                'えっ、実際の作業に置き換えると…ですか。ええと、営業の仕事がいろいろ繋がって、自動で回っていく感じというか…。すみません、細かい中身は営業企画の水野の方が詳しいので、聞いてもらえますか。',
              expression: 'sweating',
              trustDelta: 4,
              revealTo: 'hinted',
              unlockStatementIds: ['c4_s4'],
              feedbackTag: 'partial',
              cutInText: '横文字の霧が晴れた！',
              coachingFeedback:
                '良い翻訳の一手！本部長は言い換えに詰まり、現場を知る水野さんの追加証言④が出現しました。次は追加証言に「横文字を日本語に翻訳」か「数字・頻度を聞く」を当てて真因を確定しよう！',
            },
            card_concrete: {
              playerQuestion:
                'エコシステムを構築とのことですが、いま何人の方が、どんな作業に、どのくらい時間をかけているのでしょうか？',
              dialogue:
                'えーと、数字はこれからなのですが…営業の残業が増えている、とは聞いています。ただ原因まではまだ把握できていなくて。詳しくは水野から話してもらった方が早いですね。',
              expression: 'sweating',
              trustDelta: 4,
              revealTo: 'hinted',
              unlockStatementIds: ['c4_s4'],
              feedbackTag: 'partial',
              coachingFeedback:
                '数字を聞いて「残業が増えているが原因は本部長も把握していない」という輪郭を掴めました。現場を知る水野さんが鍵なので、追加証言④で「横文字を日本語に翻訳」を当てて確定させよう。',
            },
            card_budget_deadline: {
              playerQuestion:
                'まず、予算と期限を教えていただけますか？ 何をするかはその後で結構です。',
              dialogue:
                'えっ、まだ何を作るかも固まっていない段階でお金の話ですか？ 先に構想を理解していただきたいのですが…。',
              expression: 'guarded',
              trustDelta: -10,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：相手が構想を語り始めた直後に予算を切り出し、話を聞く前から値踏みする印象を与えました。まず「横文字を日本語に翻訳」で中身を聞き、課題が見えてから予算と期限を確認しよう。',
            },
            card_why_now: {
              playerQuestion:
                'その『エコシステム』で、一番達成したい事業上のゴールは何でしょうか？',
              dialogue:
                '一番は営業の生産性を上げて、売上につなげることです。ただ、そのためにどこを変えるかは、これから整理していきたいと思っていまして…。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              unlockStatementIds: ['c4_s4'],
              feedbackTag: 'partial',
              coachingFeedback:
                '筋の良い確認です！事業ゴールの方向性は見えてきました。さらに確定させるには『横文字を日本語に翻訳』や『整理・合意形成』へ繋ごう！',
            },
            default_miss: {
              playerQuestion: 'エコシステム構築という点について、別の観点から確認させてください。',
              dialogue:
                'そうですね、エコシステムは全社で繋がることが大事で…ええと、ちょっと質問の意図が分かりかねます。',
              expression: 'guarded',
              trustDelta: -6,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：バズワードの中身が不明なまま別の切り口を当てても、掛け声で返されて終わります。代わりに「横文字を日本語に翻訳」か「数字・頻度を聞く」で、誰が何をする作業かを聞こう。',
            },
          },
          chainReactions: {
            c04_translate_buzzword: {
              playerQuestion:
                '水野さん、エコシステムを普通の日本語に言い直すと、営業の方が毎日やっている作業は何になりますか？',
              speakerId: 'c4_mizuno',
              dialogue:
                '日本語にすると、私の目から見えているのは「転記」です。営業がその日の報告をSlackに書いて、夜にそれをスプレッドシートへ写し、さらに日報にも同じ内容を打ち直しています。1人あたり毎晩30分ほどです。構想の『エコシステム』がここを指すかは、本部長とも別途すり合わせが必要ですが。',
              expression: 'impressed',
              trustDelta: 8,
              revealTo: 'unlocked',
              feedbackTag: 'critical',
              cutInText: '真因を日本語に翻訳！',
              coachingFeedback:
                '完璧な翻訳チェイン！横文字を「誰が何をする作業か」に分解して、営業の毎晩の手動コピペ転記という泥臭い真因（P-01）を確定しました。AP返却ボーナスも獲得！',
              comboTrigger: {
                group: 'discovery',
                apRefund: 1,
                bonusTrust: 2,
                label: '翻訳チェイン！',
              },
            },
            card_summarize: {
              playerQuestion:
                '整理させてください。本部長の言う『エコシステム』が、現場のどの作業を楽にする話なのかは、まだ確認できていない。現場の負担は営業企画の水野さんが一番把握されている、という認識で合っていますか？',
              speakerId: 'c4_mizuno',
              dialogue:
                'はい、そうです。現場の負担なら私から具体的にお話しできますが、構想とどう結びつくのかは、私もまだ本部長と話せていなくて。',
              expression: 'neutral',
              trustDelta: 4,
              revealTo: 'hinted',
              unlockStatementIds: ['c4_s4'],
              feedbackTag: 'partial',
              coachingFeedback:
                '構想が現場のどの作業を指すかはまだ未確認で、現場の負担は水野さんが知っている、と決めつけずに整理できました。真因として確定させるなら、追加証言④に「横文字を日本語に翻訳」や「数字・頻度を聞く」を当てて、作業の中身を現場の言葉で裏付けよう。',
            },
          },
        },
        {
          id: 'c4_t2',
          phrase: 'AI×RAG',
          panelId: 'c4_p_rag_mine',
          effectiveCardIds: ['c04_tool_scatter', 'c04_ai_necessity'],
          partialCardIds: ['c04_translate_buzzword', 'card_concrete', 'card_why_now'],
          highRiskSafeCondition: {
            requiredUnlockedPanelIds: ['c4_p_root'],
          },
          unsafeReactions: {
            c04_ai_necessity: {
              playerQuestion:
                'そもそもAI×RAGなんて、本当に必要なんでしょうか？',
              dialogue:
                'はあ！？ AIを入れたいから御社に相談しているのに、まだ現場の話も聞かずに「必要ない」ですか！ 話になりませんね！',
              expression: 'angry',
              trustDelta: -20,
              feedbackTag: 'landmine_hit',
              cutInText: '早すぎるツッコミ！',
              coachingFeedback:
                'ハイリスク失敗の原因：現場で何が起きているか（P-01）をまだ確定できていないまま「AI不要論」を切り出し、ただの否定と受け取られました。まず「横文字を日本語に翻訳」で実態を掴み、根拠を握ってから切り込もう。',
            },
          },
          reactions: {
            c04_ai_necessity: {
              playerQuestion:
                '営業の方が毎晩手作業で転記しているだけなら、AIエージェントを入れる前に、自動転記と情報の一本化で大半は解決しませんか？ 本当にRAGまで必要でしょうか？',
              speakerId: 'c4_saeki',
              dialogue:
                '本部長、私から補足してもよろしいでしょうか。実は資料はSlack・Notion・個人ドライブに分かれていて、最新版がどれかも定まっていません。AIエージェントの前に、転記の自動化と資料の集約を先にやる余地は大きいと思います。',
              expression: 'sweating',
              trustDelta: 5,
              revealTo: 'hinted',
              unlockStatementIds: ['c4_s5'],
              feedbackTag: 'partial',
              cutInText: 'バズワード空洞化の気配！',
              coachingFeedback:
                '現場実態（P-01）を根拠に「そのAIは本当に要るのか」と切り込み、CTOから資料の散在という本音の輪郭を引き出しました。否定ではなく軽い解決策の提案として語れたのが良い点です。次は追加証言⑤で「社内ツール散在・最新情報確認」か「整理・合意形成」を当てて、資料の実態を確定しよう。',
            },
            c04_tool_scatter: {
              playerQuestion:
                'AI×RAGで読ませたい社内の資料は、いまどのツールのどこに置かれていて、最新版はどれか把握できていますか？',
              speakerId: 'c4_mizuno',
              dialogue:
                'それは…Slackと、Notionと、個人のGoogleドライブに分かれていて、正直どれが最新かは人によって違うんです。詳しいことはCTOの佐伯から話してもらった方がいいかもしれません。',
              expression: 'sweating',
              trustDelta: 5,
              revealTo: 'hinted',
              unlockStatementIds: ['c4_s5'],
              feedbackTag: 'partial',
              cutInText: '散在の気配！',
              coachingFeedback:
                '良い一歩！資料の散在という違和感が見え、CTOの追加証言⑤が出現しました。次は追加証言に「社内ツール散在・最新情報確認」で最新版の管理を聞くか、聞けた範囲を「整理・合意形成」で言葉にして、地雷を確定しよう。',
            },
            c04_translate_buzzword: {
              playerQuestion:
                'RAGというのは、具体的にどの資料をAIに読ませて、誰が何を調べるための仕組みなのでしょうか？',
              dialogue:
                'RAGは、社内の資料をAIが検索して答えてくれる仕組み…ですよね。どの資料を読ませるかは、あの、佐伯に確認した方がよさそうです。',
              expression: 'sweating',
              trustDelta: 4,
              revealTo: 'hinted',
              unlockStatementIds: ['c4_s5'],
              feedbackTag: 'partial',
              coachingFeedback:
                '本部長が「読ませる資料」を把握していない輪郭が見えました。次は「社内ツール散在・最新情報確認」で置き場と最新版を聞くか、出現したCTOの追加証言⑤を「整理・合意形成」で言葉にして確定しよう。',
            },
            card_concrete: {
              playerQuestion:
                'RAGで検索したい資料は、全部で何種類・何件くらいあって、どこに保存されていますか？',
              dialogue:
                '件数ですか…。社内の資料なら全部、というイメージでして、正確な数は把握していません。保存先は佐伯の方が詳しいはずです。',
              expression: 'guarded',
              trustDelta: 3,
              revealTo: 'hinted',
              unlockStatementIds: ['c4_s5'],
              feedbackTag: 'partial',
              coachingFeedback:
                '「全部」という曖昧さを引き出せましたが、まだ実態は不明です。追加証言⑤で「社内ツール散在・最新情報確認」を当てて、資料の置き場の実態を確かめよう。',
            },
            card_why_now: {
              playerQuestion:
                'AI×RAGを入れることで、最終的にどんな状態を実現したいのでしょうか？ 一番の目的を教えてください。',
              dialogue:
                '目的は、営業がもっと楽に、早く情報にたどり着けるようにすることです。ただ、AIに何の資料を読ませるのかは、まだ整理できていなくて…。そのあたりは佐伯の方が詳しいと思います。',
              expression: 'sweating',
              trustDelta: 3,
              revealTo: 'hinted',
              unlockStatementIds: ['c4_s5'],
              feedbackTag: 'partial',
              coachingFeedback:
                '手段先行の看板に目的を問う、筋の良い確認です。「読ませる資料が未整理」という輪郭が見え、CTOの追加証言⑤が出現しました。次は「社内ツール散在・最新情報確認」で資料の置き場と最新版を確かめよう。',
            },
            default_miss: {
              playerQuestion: 'AI×RAGの構想について、別の観点で確認してもよろしいですか？',
              dialogue:
                'RAGもAIエージェントも今のトレンドですから、方向性としては間違っていないと思うのですが…。',
              expression: 'guarded',
              trustDelta: -6,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：AI×RAGという看板に別の切り口を当てても、流行を理由に返されます。代わりに「社内ツール散在・最新情報確認」で、AIに読ませる資料の実態を聞こう。',
            },
          },
          chainReactions: {
            c04_tool_scatter: {
              playerQuestion:
                '佐伯さん、AIに読ませる資料の置き場と、誰が最新版を管理しているのかを教えてください。',
              speakerId: 'c4_saeki',
              dialogue:
                '管理者は決まっていません。Slackの過去ログ、Notionの古いページ、個人ドライブの下書きが混ざっていて、AIに読ませても古い情報を答えるだけです。',
              expression: 'impressed',
              trustDelta: 8,
              revealTo: 'unlocked',
              feedbackTag: 'landmine_hit',
              cutInText: '散在地雷を確定！',
              coachingFeedback:
                '完璧な「所在確認→最新版確認」チェイン！AI以前に資料の土台が崩れているという地雷（LM-01）を確定し、AP返却と信頼ボーナスも獲得しました。',
              comboTrigger: {
                group: 'tech',
                apRefund: 1,
                bonusTrust: 2,
                label: '資料実態チェイン！',
              },
            },
            card_summarize: {
              playerQuestion:
                '整理させてください。AIに読ませる社内資料がどこにあって、どれが最新版なのかは、本部長の構想ではまだ前提に入っていなかった、という理解で合っていますか？',
              speakerId: 'c4_saeki',
              dialogue:
                'はい、構想の段階では見ていなかったと思います。技術側から見ると、そこはかなり気になっているところです。ただ、誰が管理を引き受けるかは、まだ社内で相談できていなくて。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              unlockStatementIds: ['c4_s5'],
              feedbackTag: 'partial',
              cutInText: '論点を言語化！',
              coachingFeedback:
                '資料の所在と最新版が構想の前提から抜けていた、という点を整理できました。散在と確定版ルールの不在は佐伯さんの証言⑤で語られるので、地雷として確定させるなら、証言⑤そのものに「整理・合意形成」を当てて佐伯さんの言葉を確認するか、「社内ツール散在・最新情報確認」で管理の実態を聞こう。',
            },
          },
        },
      ],
    },
    {
      id: 'c4_s2',
      speakerId: 'c4_kuroki',
      topicLabel: '② 進め方と成果',
      text: '進め方はアジャイルでPoCから入って、来月末までにインパクトのあるデモを見たいです。KGIはもちろん、ROI最大化にコミットしますよ！',
      initiallyVisible: true,
      defaultExpression: 'neutral',
      targets: [
        {
          id: 'c4_t3',
          phrase: 'アジャイルでPoCから',
          panelId: 'c4_p_agile_mine',
          effectiveCardIds: ['c04_agile_scope'],
          partialCardIds: ['c04_translate_buzzword', 'card_concrete', 'card_why_now'],
          questionChoices: {
            c04_agile_scope: [
              {
                id: 'c4_t3_c04_agile_scope_best',
                utterance:
                  '来月末のデモで『ここまでできたら完了』と言える状態は、誰がいつ決める想定ですか？',
                grade: 'best',
                coachingFeedback:
                  'プロの聞き方：「完了の状態」「決める人」「決める時期」の3点を、責めずに1文で確認しています。アジャイルを否定せず、柔軟さの前提となる合意だけを求めているので、現場の本音が出やすい聞き方です。',
              },
              {
                id: 'c4_t3_c04_agile_scope_ok',
                utterance:
                  'アジャイルで進める場合でも、ゴールの置き方は大事かと思いますが、いかがでしょうか？',
                grade: 'ok',
                dialogueOverride:
                  'ゴール、ですね。開発側としても、そこは大事だと思っています。ただ、私が聞いているのは「来月末にデモを見せる」ということだけで、それ以上は、この場では何とも…。',
                expressionOverride: 'sweating',
                trustDeltaOverride: -2,
                revealOverride: 'hinted',
                coachingFeedback:
                  '惜しい点：一般論として同意を求める形なので、「大事ですよね」で返されて具体的な事実が出ませんでした。「誰が・いつ・何をもって完了とするか」を名指しで聞くとベストです。',
              },
              {
                id: 'c4_t3_c04_agile_scope_bad',
                utterance:
                  'アジャイルを理由に仕様を決めないのは丸投げですよね？ 完了条件を先に決めてください。',
                grade: 'bad',
                dialogueOverride:
                  '丸投げかどうかを、この場で私が言い切るのは…。開発側にも言いたいことはありますが、同席者の前でそう断定されると、立場上答えにくいです。進め方の話は、いったん持ち帰らせてください。',
                expressionOverride: 'guarded',
                trustDeltaOverride: -12,
                coachingFeedback:
                  'NGの理由：「丸投げ」と結論を先に突きつけ、要求の形で迫ったため、同席者の前で進め方を批判されたと受け取られ、相手は防御に回りました。事実を断定せず、「完了条件は誰がいつ決める想定ですか？」と質問の形にしましょう。',
              },
            ],
          },
          reactions: {
            c04_agile_scope: {
              playerQuestion:
                'アジャイルで進めるにしても、どうなればPoC完了で、仕様とゴールは誰がいつ決めるのか、先に合意させてもらえますか？',
              speakerId: 'c4_saeki',
              dialogue:
                '技術側から補足します。完了条件も仕様もゴールも、まだ決まっていません。いま伺っているのは「来月末までに何かすごいデモを出してほしい」までです。',
              expression: 'sweating',
              trustDelta: 6,
              revealTo: 'unlocked',
              feedbackTag: 'landmine_hit',
              cutInText: 'アジャイル丸投げを暴いた！',
              coachingFeedback:
                '見事です！「アジャイル」の中身を完了条件で確認し、仕様もゴールも決めない丸投げ状態という炎上地雷（LM-02）を確定しました。スコープ合意の必要性を示す決定的な根拠になります。',
            },
            c04_translate_buzzword: {
              playerQuestion:
                'アジャイルでPoCというのは、具体的にどんな順番で、何をいつまでに作るという意味でしょうか？',
              dialogue:
                'つまり、柔軟に走りながら素早く形にして、直していく進め方ですね。細かいことは決めず、まず動くものを見たいんです。',
              expression: 'guarded',
              trustDelta: 4,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '「細かいことは決めず」という危うい輪郭を引き出せました。次は「アジャイルの完了条件・スコープ確認」か「整理・合意形成」で、決まっていない事実を確定させよう。',
            },
            card_concrete: {
              playerQuestion:
                'PoCで作るものの範囲と、完了とみなす基準を、具体的に教えていただけますか？',
              dialogue:
                '範囲と基準ですか…。それはアジャイルなので、走りながら決めていく想定でして。まず来月末にデモを見たい、というところだけは決まっています。',
              expression: 'sweating',
              trustDelta: 4,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '「走りながら決める」という輪郭が見えました。ここで「整理・合意形成」を当てるか、完了条件を直接確認して、決まっていない事実を確定させよう。',
            },
            card_why_now: {
              playerQuestion:
                '来月末のPoCでは、何を確かめられれば目的達成と言えるのでしょうか？',
              dialogue:
                '目的は…来月末の経営会議で、AIで何かが変わったと見せることですね。何を見せれば成功かは、まだ決めていませんが…。',
              expression: 'sweating',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '進め方の前に目的を問う、筋の良い確認です。「何を見せれば成功かは未定」という危うい輪郭が見えました。次は「アジャイルの完了条件・スコープ確認」か「整理・合意形成」で、決まっていない事実を確定させよう。',
            },
            default_miss: {
              playerQuestion: 'アジャイルでの進め方について、別の観点から確認させてください。',
              dialogue:
                'アジャイルは変化に強い進め方ですから、あまり最初から固めすぎない方がいいと思っているんですよ。',
              expression: 'guarded',
              trustDelta: -6,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：アジャイルという言葉に別の切り口を当てると、「柔軟性が大事」という建前で返されます。代わりに「アジャイルの完了条件・スコープ確認」で、何をもって完了かを確認しよう。',
            },
          },
          chainReactions: {
            c04_agile_scope: {
              playerQuestion:
                'アジャイルで進めるにしても、完了条件と対象範囲を先に決めないと、デモが終わらず膨らみ続けませんか？ 誰がいつ決めますか？',
              speakerId: 'c4_saeki',
              dialogue:
                'おっしゃる通りです。実は「来月末までに何かすごいデモを」としか言われておらず、終わりがありません。仕様もゴールも未定のまま走ったら、スコープが膨らんで炎上確定です。先に決めましょう。',
              expression: 'impressed',
              trustDelta: 8,
              revealTo: 'unlocked',
              feedbackTag: 'landmine_hit',
              cutInText: 'スコープ合意チェイン！',
              coachingFeedback:
                '完璧な「輪郭→完了条件確認」チェイン！アジャイルの誤解を解き、スコープ合意の必要性を言語化しながらAP返却ボーナスも獲得しました。',
              comboTrigger: {
                group: 'constraint',
                apRefund: 1,
                bonusTrust: 2,
                label: '完了条件チェイン！',
              },
            },
            card_summarize: {
              playerQuestion:
                '整理させてください。アジャイルで進めるとのことですが、来月末にデモを見ること以外、何ができれば完了かや対象の範囲は、まだ決まっていない、という理解で合っていますか？',
              speakerId: 'c4_saeki',
              dialogue:
                '…その通りです。仕様もゴールもまだ誰も決めていません。ようやく言葉にしてもらえました。これを決めないと、必ず揉めます。',
              expression: 'impressed',
              trustDelta: 5,
              revealTo: 'unlocked',
              feedbackTag: 'rapport',
              cutInText: '丸投げを言語化！',
              coachingFeedback:
                '聞けた「デモ以外はまだ決まっていない」という輪郭を言語化し、CTOから「仕様もゴールも未定」という事実を引き出して確定できました。耳の痛い事実ほど、言葉にして全員で共有するのがFDEの役割です。',
            },
          },
        },
        {
          id: 'c4_t4',
          phrase: 'ROI最大化にコミット',
          panelId: 'c4_p_roi_mine',
          effectiveCardIds: ['c04_roi_formula'],
          partialCardIds: ['card_why_now', 'card_concrete', 'c04_translate_buzzword'],
          questionChoices: {
            c04_roi_formula: [
              {
                id: 'c4_t4_c04_roi_formula_best',
                utterance:
                  '経営会議でROIをどんな数字で報告されるか、その測り方も含めて一緒に整理させてください。',
                grade: 'best',
                coachingFeedback:
                  'プロの聞き方：「報告する数字」と「測り方」をセットで、「一緒に整理」と協働の姿勢で尋ねています。算出式の有無を詰問せず、本部長が守りたい経営会議での立場に寄り添ったまま根拠の確認へ進めます。',
              },
              {
                id: 'c4_t4_c04_roi_formula_ok',
                utterance:
                  '今回のROIについて、どのくらいの効果を見込んでいらっしゃるのか、まず金額感だけでも教えていただけますか？',
                grade: 'ok',
                dialogueOverride:
                  'そうですね、しっかり効果が出るものと見込んでいます。ただ、具体的な金額や測り方となると、まだこれから詰めるところもありまして…。',
                expressionOverride: 'guarded',
                trustDeltaOverride: -3,
                revealOverride: 'hinted',
                coachingFeedback:
                  '惜しい点：見込み額だけを聞いたため、「効果が出ると見込む」という建前で返されました。「どう測るか」と「何の場で報告するか」を添えて、計算式づくりを一緒に進める形にするとベストです。',
              },
              {
                id: 'c4_t4_c04_roi_formula_bad',
                utterance:
                  'ROIをコミットすると言う以上、算出根拠はもちろんお持ちですよね？ 先に見せてください。',
                grade: 'bad',
                dialogueOverride:
                  'もちろんと言いたいところですが、そこまで詰められると…。ここで根拠を出せと言われても困ります。今日は構想の話をする場だと思っていたのですが。',
                expressionOverride: 'angry',
                trustDeltaOverride: -14,
                coachingFeedback:
                  'NGの理由：「持っていて当然」という前提で根拠の提示を迫り、同席者の前で追い込む形になりました。相手の立場では面子を潰されたと感じます。「一緒に整理させてください」と協働の姿勢で、報告したい数字から聞きましょう。',
              },
            ],
          },
          reactions: {
            c04_roi_formula: {
              playerQuestion:
                'ROIを最大化とのことですが、何をどう測って、いくらの効果が出たら成功と言えるのか、計算式を一緒に整理させてください。',
              dialogue:
                '（社長が電話で中座したのを見て、声を落として）計算式、ですか…。一緒に、と言っていただけるなら正直に申し上げます。算出式も測定基準も、実はまだありません。次の経営会議で「AIを導入した」と言える実績がまず欲しい、というのが本音でして…。現場で使われ続けるかまでは、正直、見られていませんでした。',
              expression: 'sweating',
              trustDelta: 6,
              revealTo: 'unlocked',
              feedbackTag: 'landmine_hit',
              cutInText: 'ROI空洞化を暴いた！',
              coachingFeedback:
                '信頼を築いた上での絶妙な一手！「一緒に整理」と協働の姿勢で聞いたので、本部長自身が算出根拠ゼロと「導入実績」目的という本音（LM-03）を打ち明けてくれました。本音を責めず、経営会議で報告できる計算式を一緒に作る方向へ進めましょう。',
            },
            card_why_now: {
              playerQuestion:
                'ROI最大化に力を入れる背景として、今期どんな成果を誰にどう示す必要があるのでしょうか？',
              dialogue:
                '次の経営会議で「AIは何をやっているのか」と聞かれる予定でして…そこで何か実績としてお見せできればと考えています。',
              expression: 'sweating',
              trustDelta: 4,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '経営会議向けの「実績づくり」という動機の輪郭を掴めました。関係を築いたうえで「ROI・成果指標の計算根拠確認」を当て、算出根拠の有無を一緒に確認して確定させよう。',
            },
            card_concrete: {
              playerQuestion:
                'ROIを金額にすると、何円の効果を見込んでいて、どう測る予定でしょうか？',
              dialogue:
                'あ、数字ですか…。そこはこれから詰めていくところでして、まずは導入することが重要かと…。',
              expression: 'guarded',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '「数字はこれから」という空洞の輪郭が見えました。信頼を高めてから「ROI・成果指標の計算根拠確認」で、算出式と本音を確定させよう。',
            },
            c04_translate_buzzword: {
              playerQuestion:
                '『ROI最大化にコミット』を平たく言うと、誰が、何を、いつまでに約束するということでしょうか？',
              dialogue:
                '平たく言うと…経営会議で、投資に見合う成果が出たと示す、ということですね。ただ、何をどう測るかは、これから詰めるところでして…。',
              expression: 'sweating',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '横文字を平たい言葉に直してもらい、「測り方はこれから」という空洞の輪郭が見えました。信頼を高めてから「ROI・成果指標の計算根拠確認」で、算出式の有無を一緒に確認して確定させよう。',
            },
            default_miss: {
              playerQuestion: 'ROIについて、別の観点から確認させてください。',
              dialogue:
                'ROIはもちろん重視していますよ。そこは私が責任を持ってコミットしますので、ご心配なく。',
              expression: 'guarded',
              trustDelta: -6,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：「コミットします」という掛け声に別の切り口を当てても、建前しか返りません。もう少し信頼を築いてから「ROI・成果指標の計算根拠確認」を使うか、「目的・成功条件を聞く」で背景を探ろう。',
            },
          },
          chainReactions: {
            c04_roi_formula: {
              playerQuestion:
                'いま、ROIの算出式や測定基準はお手元にありますか？ なければ、経営会議で報告する成果と、現場が使い続けるかの両方を測れるよう、一緒に決めませんか？',
              speakerId: 'c4_kuroki',
              dialogue:
                '……正直に言うと、現時点でROIの算出式も測定基準もありません。次の経営会議で「AI導入済み」と言える実績を急いでいた面があり、このままでは「導入しました」で終わってしまいます。計算式と測定基準を、先に一緒に決めましょう。',
              expression: 'impressed',
              trustDelta: 8,
              revealTo: 'unlocked',
              feedbackTag: 'landmine_hit',
              cutInText: '成果指標チェイン！',
              coachingFeedback:
                '「背景→算出根拠」と掘り下げ、現時点で算出式も測定基準もないという事実と、導入実績目的という本音を確定しました。既存の状態確認と今後の合意を区別して聞けたのが良い点です。AP返却と信頼ボーナスも獲得！',
              comboTrigger: {
                group: 'business',
                apRefund: 1,
                bonusTrust: 2,
                label: '成果設計チェイン！',
              },
            },
            card_summarize: {
              playerQuestion:
                '整理させてください。ROIをどんな数字で測るのかは、ここまででまだ具体的に伺えていません。そこはこれから決める段階、という理解で合っていますか？',
              speakerId: 'c4_kuroki',
              dialogue:
                'ええ、そこはおっしゃる通りです。数字の詰めは、これからでして…。',
              expression: 'guarded',
              trustDelta: 4,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              cutInText: '現状を言語化！',
              coachingFeedback:
                '実際に聞けた「数字はこれから」という範囲に絞って整理できました。ただ、なぜ数字が決まっていないのかという背景は、まだ聞けていません。聞けていない本音を推測で言い切らず、信頼を積み上げたうえで「ROI・成果指標の計算根拠確認」を使い、算出式を一緒に決める姿勢で確かめよう。',
            },
          },
        },
        {
          id: 'c4_t5',
          phrase: '来月末まで',
          panelId: 'c4_p_budget',
          effectiveCardIds: ['card_budget_deadline'],
          partialCardIds: ['card_why_now', 'card_concrete', 'c04_agile_scope'],
          reactions: {
            card_budget_deadline: {
              playerQuestion:
                '来月末までの正確な期間と、初期検証で使えるご予算の上限を教えてください。',
              speakerId: 'c4_kiryu',
              dialogue:
                '初期検証は6週間、予算は250万円までだ。結果が出なければ先には進まん。',
              expression: 'neutral',
              trustDelta: 4,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              cutInText: '期間と予算が見えた！',
              coachingFeedback:
                '社長自らの「6週間・250万円」という期間と予算を握れました。対象範囲（何名で試すか）はまだ聞けていません。この発言にもう一度「予算と期限は？」を当てて対象人数まで聞き切ると、枠（C-01）が確定します。',
            },
            card_why_now: {
              playerQuestion:
                '来月末を目標にされている背景には、何か社内の予定があるのでしょうか？',
              dialogue:
                '経営会議のタイミングに合わせたいんです。期日はなるべく動かしたくなくて…。',
              expression: 'sweating',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '期日の背景が少し見えました。次は「予算と期限は？」で、具体的な期間・予算・対象範囲を確定させよう。',
            },
            card_concrete: {
              playerQuestion:
                '『来月末まで』とのことですが、具体的に来月末のいつまでに、何が見せられればOKでしょうか？',
              dialogue:
                '来月末の週までに、実際に動くところを一度見せてほしいんです。何をもってインパクトとするかは、正直まだ決めきれていなくて…。',
              expression: 'guarded',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '筋の良い確認です！デモの期限感は見えてきました。期間・予算・試す対象の範囲は、ストレートに『予算と期限は？』で確定させよう！',
            },
            c04_agile_scope: {
              playerQuestion:
                '来月末の時点で、何ができていれば「完了」と言えるのか、誰がいつ決める想定ですか？',
              dialogue:
                '来月末に動くものを見せる、というところまでは決まっているんです。何ができていれば完了かは…正直、まだそこまでは。',
              expression: 'sweating',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '期限の裏に完了条件が決まっていない気配が見えました。完了条件そのものは「アジャイルでPoCから」の発言で深掘りできます。この発言では「予算と期限は？」で期間・予算・試す対象の範囲を確定させよう。',
            },
            default_miss: {
              playerQuestion: '来月末という期限について確認させてください。',
              dialogue:
                '期限は目標としては来月末ですが…。すみません、いまのご質問が期限のどこに関わるのか、少し掴みかねています。',
              expression: 'guarded',
              trustDelta: -5,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：期限や予算の制約には、遠回しな切り口よりストレートに「予算と期限は？」を使うのが確実です。期日の背景から順に、枠の条件を一つずつ確かめると取りこぼしません。',
            },
          },
          chainReactions: {
            card_summarize: {
              playerQuestion:
                '整理させてください。ここまで伺った期日や条件を前提にしつつ、最初に試す対象の範囲と人数はまだ決まっていない、という理解で合っていますか？',
              speakerId: 'c4_kiryu',
              dialogue:
                'そうだな。誰で試すかは、まだこの場では話していなかった。',
              expression: 'neutral',
              trustDelta: 2,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                'ここまで聞けた範囲を前提に、「試す対象の範囲が未確定」という点を整理できました。ただ、要約だけでは枠（期間・予算・対象範囲）までは確定しません。この発言に「予算と期限は？」を当てて、ストレートに聞いて確かめよう。',
            },
            card_budget_deadline: {
              playerQuestion:
                '初期検証の期間とご予算の上限を改めて押さえたうえで、最初に試す対象の範囲と人数まで確定させてください。',
              speakerId: 'c4_kiryu',
              dialogue:
                'まとめるとこうだ。来月末の経営会議から逆算して期間は6週間、予算は250万円まで。対象はまず営業1チーム10名に限定してくれ。',
              expression: 'neutral',
              trustDelta: 6,
              revealTo: 'unlocked',
              feedbackTag: 'critical',
              cutInText: '枠を確定！',
              coachingFeedback:
                '期間・予算に加えて「誰で試すか」まで一度に聞き切り、制約（C-01）を確定！対象範囲まで押さえると、この枠で勝てるMVPの大きさが決まります。AP返却ボーナスも獲得しました。',
              comboTrigger: {
                group: 'constraint',
                apRefund: 1,
                bonusTrust: 2,
                label: '制約確定チェイン！',
              },
            },
          },
        },
      ],
    },
    {
      id: 'c4_s3',
      speakerId: 'c4_mizuno',
      topicLabel: '③ 現場の声',
      text: '営業企画の水野です。ここ最近、営業の残業が目に見えて増えていて、現場はけっこう疲れているんです。',
      initiallyVisible: true,
      defaultExpression: 'neutral',
      targets: [
        {
          id: 'c4_t6',
          phrase: '残業が目に見えて増えていて',
          panelId: 'c4_p_metric',
          effectiveCardIds: ['card_concrete', 'card_why_now'],
          partialCardIds: ['c04_translate_buzzword'],
          highRiskSafeCondition: {
            requiredUnlockedPanelIds: ['c4_p_root'],
          },
          unsafeReactions: {
            c04_ai_necessity: {
              playerQuestion:
                '残業が増えているなら、そもそもAIエージェントなんて要らないのでは？',
              dialogue:
                '現場が疲れている話をしているのに、いきなり「要らない」と言われても…。私は少しでも楽にしたくて相談しているんです。',
              expression: 'angry',
              trustDelta: -20,
              feedbackTag: 'landmine_hit',
              cutInText: '現場の気持ちを無視…！',
              coachingFeedback:
                '失敗の原因：残業の中身（何の作業が負担なのか）をまだ掴めていないのに、AIの要否から切り出し、話を聞かない印象を与えました。まず「横文字を日本語に翻訳」や「数字・頻度を聞く」で夜の作業の中身と人数・時間を押さえ、日報まわりの実態（P-01）が見えてから、軽い解決策を提案しよう。',
            },
          },
          reactions: {
            card_concrete: {
              playerQuestion:
                '残業が増えているとのことですが、何人の方が、1日あたり何分くらい、どんな作業で増えていますか？',
              dialogue:
                '営業30名が、1人あたり毎晩30分前後、夜の事務作業に使っているんです。',
              expression: 'neutral',
              trustDelta: 4,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              cutInText: '負担の大きさが数字に！',
              coachingFeedback:
                '人数と時間（30名・毎晩30分前後）を数字で掴めました。ただ「何の作業なのか」と「どこまで減れば成功か」という目標はまだ聞けていません。「目的・成功条件を聞く」で成功の目安を聞くか、別の発言を挟んで「数字・頻度を聞く」で目標の数字まで確認し、成功指標（P-02）を確定させよう。なお「数字・頻度を聞く」を直後に連続で使うと尋問疲れ（信頼-8）になりますが、一手挟めば同じ発言に戻っても減点はありません。',
            },
            card_why_now: {
              playerQuestion:
                '残業が増えている背景には、どんな業務の変化があるのでしょうか？',
              dialogue:
                '営業は夜になると事務作業が溜まりがちなんです。その負担をなんとかしたいというのが出発点です。',
              expression: 'sweating',
              trustDelta: 4,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '夜の事務作業という原因の輪郭が掴めました。次は、その作業をどこまで減らせば成功かを「目的・成功条件を聞く」か「数字・頻度を聞く」で聞き、人数と合わせて成功指標（P-02）を確定させよう。',
            },
            c04_ai_necessity: {
              playerQuestion:
                '毎晩の転記が主な負担なら、AIエージェントを入れなくても、まず自動転記のような軽い仕組みで足りませんか？',
              dialogue:
                'そうですね…私たちも「AIで何かすごいこと」より、あの転記が消えるだけで十分助かります。ただ、どこまで短縮できれば成功なのか、目標の数字はまだ決めきれていなくて。',
              expression: 'sweating',
              trustDelta: 4,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              cutInText: '軽い解決策を提案！',
              coachingFeedback:
                '夜の作業の実態（P-01）を押さえたうえで、AIより軽い解決策を提案できたので、現場の共感を得られました。この話題で成功指標まで固めるなら、先に「数字・頻度を聞く」で人数と時間を確認し、AI要否の検討は資料の置き場を聞くターゲットで行おう。',
            },
            c04_translate_buzzword: {
              playerQuestion:
                '『残業が増えている』というのを、もう少し日本語の作業レベルで教えてください。夜に、誰がどんな作業をしているのでしょうか？',
              dialogue:
                '営業が夜に、その日のSlackの報告を日報やスプレッドシートに写し直しているんです。人によって時間はまちまちですが、毎晩それが残業の中心になっています。',
              expression: 'sweating',
              trustDelta: 4,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              cutInText: '残業の中身が見えた！',
              unlockStatementIds: ['c4_s4'],
              coachingFeedback:
                '「残業」という曖昧な言葉を、夜の転記作業という具体的な中身に言い直せました。ただ、どこまで減れば成功かという目標はまだ聞けていません。続けて「目的・成功条件を聞く」か「数字・頻度を聞く」で、人数・時間と成功の目安を聞き、成功指標（P-02）を確定させよう。',
            },
            default_miss: {
              playerQuestion: '営業の残業の件について、別の観点から確認させてください。',
              dialogue:
                '残業が増えているのは事実なんですが、その聞き方だと何を知りたいのか私には掴みにくいです。',
              expression: 'guarded',
              trustDelta: -6,
              feedbackTag: 'miss',
              coachingFeedback:
                'ズレた原因：「残業が増えた」という現場の負担感に、作業の中身とは関係の薄い切り口を当てました。代わりに「数字・頻度を聞く」で人数・時間を確認するか、「目的・成功条件を聞く」で負担の背景を聞こう。',
            },
          },
          chainReactions: {
            card_concrete: {
              playerQuestion:
                '営業の夜の事務作業について、改めて人数と1日あたりの時間、それにどこまで減れば成功と言えるかの目標まで、数字で教えてください。',
              dialogue:
                '営業30名が毎晩30分ほどです。目標を置くなら、5分にできれば成功です。月20営業日で換算すると、全体で月250時間の削減になります。',
              expression: 'impressed',
              trustDelta: 6,
              revealTo: 'unlocked',
              feedbackTag: 'critical',
              cutInText: '定量チェイン！',
              coachingFeedback:
                '人数・時間に加えて「どこまで減れば成功か」の目標値まで数字で聞き切り、成功指標（P-02）を確定！曖昧な負担感を、検証できる目標に落とし込めました。',
            },
            c04_roi_formula: {
              playerQuestion:
                'その夜の作業の削減を成果として測るなら、対象人数と1日あたりの時間、どこまで減れば成功とするかを、一緒に数字で決めさせてください。',
              dialogue:
                '一緒に決めていただけるなら…営業30名が毎晩30分ほど使っているので、5分まで減らせれば成功です。月20営業日で換算すると、全体で月250時間の削減になります。',
              expression: 'impressed',
              trustDelta: 5,
              revealTo: 'unlocked',
              feedbackTag: 'critical',
              cutInText: '成果の物差しを確定！',
              coachingFeedback:
                '「何を・どこまで減らせば成功か」を算出式の形で一緒に決め、成功指標（P-02）を確定！削減時間という測れる物差しができたので、ROIの説明にもそのまま使えます。',
            },
            card_why_now: {
              playerQuestion:
                'その夜の作業を減らすとして、現場としてはどこまで短くなれば「成功」と言えますか？ 対象になる人数も合わせて教えてください。',
              dialogue:
                '目標を置くなら、営業30名が毎晩30分ほど使っている日報まわりの作業を、5分くらいまで減らせれば成功です。月20営業日で換算すると、全体で月250時間の削減になります。',
              expression: 'impressed',
              trustDelta: 5,
              revealTo: 'unlocked',
              feedbackTag: 'critical',
              cutInText: 'ゴールを数字に！',
              coachingFeedback:
                '「負担の中身→成功の目安」と目的側から掘り下げ、成功指標（P-02）を確定しました。数字を重ねて詰めるのではなく、ゴールを聞く形にしたことで、尋問にならずに目標値を引き出せました。',
            },
            card_summarize: {
              playerQuestion:
                '整理させてください。残業が増えている主な原因は夜の事務作業の負担で、あとは『どこまで減れば成功か』の目標を決める必要がある、という理解で合っていますか？',
              dialogue:
                'はい、夜の事務作業が一番大きいと思います。ただ、どこまで短縮できれば成功なのか、目標の線引きはまだ決められていなくて。',
              expression: 'neutral',
              trustDelta: 4,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              cutInText: '原因を言語化！',
              coachingFeedback:
                '聞けた「夜の事務作業が主因」という範囲を整理できました。すでに「数字・頻度を聞く」で人数・時間（30名・毎晩30分前後）を聞いている場合、それは確認済みです。まだ聞けていないのは「どこまで短縮すれば成功か」という目標。「目的・成功条件を聞く」か「数字・頻度を聞く」で目標の数字まで聞き、成功指標（P-02）を確定させよう。',
            },
          },
        },
      ],
    },
    // 追加証言①（c4_t1 から解放）
    {
      id: 'c4_s4',
      speakerId: 'c4_mizuno',
      topicLabel: '④ 日報まわりの実態（追加証言）',
      text: '補足させてください。私が把握している現場の一番の負担は、営業が毎晩30分かけて、Slackの報告をスプレッドシートと日報へコピペしている作業です。構想の『エコシステム』がそこを指すかは確認できていませんが、少なくともここを楽にしたいと思っています。',
      initiallyVisible: false,
      defaultExpression: 'sweating',
      targets: [
        {
          id: 'c4_t7',
          phrase: 'Slackの報告をスプレッドシートと日報へコピペ',
          panelId: 'c4_p_root',
          effectiveCardIds: ['card_concrete', 'card_summarize'],
          partialCardIds: ['card_why_now', 'c04_translate_buzzword', 'c04_ai_necessity'],
          questionChoices: {
            card_summarize: [
              {
                id: 'c4_t7_sum_best',
                utterance:
                  '整理させてください。営業の方が毎晩30分かけている手動のコピペ転記を自動化することを最初のテーマにして、まずは対象を小さく絞って効果を測る、という前提で合意してよろしいでしょうか？',
                grade: 'best',
                dialogueOverride:
                  'はい、営業企画としては賛成です！ 毎晩30分の手動転記を最初のテーマ候補にして、まずは小さく絞って効果を測る形で、本部長と社長にも諮らせてください。現場の困りごとから始められるのは心強いです。',
                expressionOverride: 'impressed',
                coachingFeedback:
                  'プロの合意の握り方：最初の主題（毎晩30分の転記自動化）と「まず小さく絞って測る」という進め方を言語化して、小さく始めて効果を測る道筋を現場と握れました。最終的な採用はスポンサーの承認が要るので、現場の賛同を足場に決裁者へ諮る流れが自然です。構想の話に流されず、現場の困りごとが起点になりました。',
              },
              {
                id: 'c4_t7_sum_ok',
                utterance:
                  '日報の転記作業を中心に進めつつ、並行して全社的なエコシステム構想も検討していく、という形で合意してよろしいでしょうか？',
                grade: 'ok',
                dialogueOverride:
                  'なるほど、転記も構想も両方進めるのは良さそうですが、どちらが主役なのかが見えませんね。現場の営業からすると、結局いつ楽になるのかが分からなくて不安です。',
                expressionOverride: 'neutral',
                trustDeltaOverride: -2,
                revealOverride: 'hinted',
                coachingFeedback:
                  '惜しい点：転記を中心に据える方向は正しいのですが、構想を同時進行にすると焦点がぼやけます。「最初の主題は転記、構想は効果を見てから」と優先順位まで握るとベストです。',
              },
              {
                id: 'c4_t7_sum_bad',
                utterance:
                  '転記作業の件は一旦あとに回して、まず経営層向けの全社AIエージェント基盤から着手する、という前提で合意してよろしいでしょうか？',
                grade: 'bad',
                dialogueOverride:
                  '転記を後回しにして、全社基盤から始めるんですか？ それだと現場の営業は今の夜の作業が続きますし、成果が見えるのもずっと先になりますよね。ちょっと納得しづらいです。',
                expressionOverride: 'guarded',
                trustDeltaOverride: -10,
                coachingFeedback:
                  'NGの理由：現場の困りごとを後回しにして大きな基盤から始める前提は、効果が見えるまで長くかかる甘い合意です。現場の共感を失い、信頼を損ねました。',
              },
            ],
          },
          reactions: {
            c04_ai_necessity: {
              playerQuestion:
                'Slackの報告をスプレッドシートと日報へコピペしている作業であれば、そもそもAIエージェントではなく既存の連携自動化で十分ではないでしょうか？',
              dialogue:
                'たしかに、ただのコピペ転記ならAIじゃなくても自動化できそうですよね……。ただ、AIを使うかどうかの判断は社長や本部長の構想にも関わるので、私の一存では決められなくて。現場として困っているのは、この毎晩の転記です。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '鋭い着眼点です！AI要否の切り込みは本部長・社長の構想側へぶつけるのが本命。営業企画の追加証言では「整理・合意形成」や「数字・頻度を聞く」で現場負担の真因を先に確定させよう。',
            },
            c04_translate_buzzword: {
              playerQuestion:
                'つまり横文字を外すと、営業の方の毎晩の手作業のコピペ転記、ということですね？',
              dialogue:
                'そうなんです！ 現場の一番の負担は、毎晩30分かかる営業日報の手動転記です。構想の「エコシステム」との対応や、最初のテーマにするかは、スポンサーも含めて別途合意させてください。',
              expression: 'impressed',
              trustDelta: 6,
              revealTo: 'unlocked',
              feedbackTag: 'critical',
              cutInText: '真因ロック！',
              coachingFeedback:
                '横文字を現場の言葉に翻訳して真因を確定！依頼の「エコシステム構築」を「毎晩の手動転記の自動化」へ再定義できたのがFDEの醍醐味です。',
            },
            card_concrete: {
              playerQuestion:
                'その毎晩30分の転記は、営業の何名が行っていて、全体でどのくらいの時間になりますか？',
              dialogue:
                '営業30名全員がやっています。Slackの報告をスプレッドシートに写して、さらに日報にも写す二度手間で、全体では毎晩合計15時間分です。',
              expression: 'impressed',
              trustDelta: 5,
              revealTo: 'unlocked',
              feedbackTag: 'critical',
              cutInText: '真因確定！',
              coachingFeedback:
                '追加証言を逃さず定量で確定！「毎晩30分の二度手間」という泥臭い実態を、数字で語れるようになりました。',
            },
            card_summarize: {
              playerQuestion:
                '整理させてください。現場最大の負担は、営業が毎晩30分かけて、Slackの報告をスプレッドシートと日報へ手作業で転記していることで、構想の「エコシステム」との対応や初期テーマへの採用は別途スポンサーも含めて合意する、という認識で合っていますか？',
              dialogue:
                'はい、その通りです！ 現場の負担は毎晩30分の手動転記で、構想との関係や最初のテーマは改めて合意しましょう。整理していただいて、スッキリしました。',
              expression: 'impressed',
              trustDelta: 5,
              revealTo: 'unlocked',
              feedbackTag: 'rapport',
              cutInText: '認識一致！',
              coachingFeedback:
                '見事なパラフレーズ（言い換え要約）！輪郭が出た真因を言語化して確定し、信頼度も高められました。',
            },
            card_why_now: {
              playerQuestion:
                'その転記がなくなったら、営業の方は空いた時間で何をしたいと考えていますか？',
              dialogue:
                '本当は、提案書づくりや翌日の準備に時間を使いたいんです。夜にコピペで終わってしまう日が多くて…。',
              expression: 'neutral',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '転記がなくなった先の目的を聞けました。真因として確定させるには、作業の中身を「横文字を日本語に翻訳」で言い直すか、「数字・頻度を聞く」で人数と時間まで押さえよう。',
            },
            default_miss: {
              playerQuestion: 'その作業について確認させてください。',
              dialogue:
                '手作業の転記が大変なのは間違いないんですが…。いまのご質問は、転記の話とどうつながるのでしょうか？',
              expression: 'neutral',
              trustDelta: -4,
              feedbackTag: 'miss',
              coachingFeedback:
                'あと一歩で真因確定！すでに輪郭が出ている追加証言には、「数字・頻度を聞く」か「整理・合意形成」でトドメを刺そう。',
            },
          },
          chainReactions: {
            c04_translate_buzzword: {
              playerQuestion:
                '横文字を外して現場の言葉にすると、最大の負担は営業が毎晩30分かけてSlackの報告をスプレッドシートと日報へ手作業で転記していること、と確定してよろしいですか？ 構想の「エコシステム」との対応は別途合意する前提で。',
              dialogue:
                'おっしゃる通りです！ 現場最大の負担は毎晩30分の手動転記です。「エコシステム」との対応や最初のテーマにするかは、スポンサーも含めて別途合意しましょう。',
              expression: 'impressed',
              trustDelta: 8,
              revealTo: 'unlocked',
              feedbackTag: 'critical',
              cutInText: '翻訳チェイン！',
              coachingFeedback:
                '完璧な翻訳チェイン確定！AP1返却＋信頼UPしつつ、仲間集めと決裁で効く要の真因パネル（P-01）を確定しました！',
              comboTrigger: {
                group: 'discovery',
                apRefund: 1,
                bonusTrust: 2,
                label: '真因確定チェイン！',
              },
            },
            card_concrete: {
              playerQuestion:
                '毎晩30分の転記を、何人の方がされていて、全体でどのくらいの時間になりますか？',
              dialogue:
                '営業30名全員がやっているので、毎晩で合計15時間分です。1人30分のコピペと考えると、確かに無駄が大きいですね。',
              expression: 'impressed',
              trustDelta: 6,
              revealTo: 'unlocked',
              feedbackTag: 'critical',
              cutInText: '定量チェイン！',
              coachingFeedback:
                '「横文字→作業時間」の流れで真因を数字ごと確定！AP返却ボーナスも獲得しました。',
              comboTrigger: {
                group: 'discovery',
                apRefund: 1,
                bonusTrust: 2,
                label: '定量チェイン！',
              },
            },
            card_summarize: {
              playerQuestion:
                '整理しますね。現場最大の負担は、営業が毎晩30分かけて行う手作業の転記で、構想の「エコシステム」との対応や初期テーマ採用は別途スポンサーも含めて合意する、という認識で確定してよいですか？',
              dialogue:
                'まさにその通りです！ 現場の負担は毎晩30分の手動転記で、構想との対応は改めて合意しましょう。横文字抜きで整理できました。',
              expression: 'impressed',
              trustDelta: 6,
              revealTo: 'unlocked',
              feedbackTag: 'rapport',
              cutInText: '整理・合意形成で真因確定！',
              coachingFeedback:
                '輪郭（hinted）を的確に言語化して確定！これぞ「整理・合意形成」の正しい使い方です。',
            },
          },
        },
      ],
    },
    // 追加証言②（c4_t2 から解放）
    {
      id: 'c4_s5',
      speakerId: 'c4_saeki',
      topicLabel: '⑤ CTOの本音（追加証言）',
      text: '技術側から補足します。社内の資料はSlackとNotionと個人のGoogleドライブに散らばっていて、どれが最新版なのか誰も把握できていないんです。Slackの報告スレッドも訂正返信や二重投稿が多く、どれを正本・確定版にするかのルールもありません。',
      initiallyVisible: false,
      defaultExpression: 'sweating',
      targets: [
        {
          id: 'c4_t8',
          phrase: 'どれが最新版なのか',
          panelId: 'c4_p_rag_mine',
          effectiveCardIds: ['c04_tool_scatter', 'card_summarize'],
          partialCardIds: ['card_concrete', 'card_why_now'],
          highRiskSafeCondition: {
            requiredUnlockedPanelIds: ['c4_p_root'],
          },
          unsafeReactions: {
            c04_ai_necessity: {
              playerQuestion:
                '最新版が分からないなら、そもそもAIなんて入れない方がいいのでは？',
              dialogue:
                'いきなり「AIなんて入れない方がいい」と言われると、立場上ちょっと困ります。まず現場で何が起きているかを聞いてからにしてもらえませんか。',
              expression: 'guarded',
              trustDelta: -20,
              feedbackTag: 'landmine_hit',
              cutInText: '時期尚早…！',
              coachingFeedback:
                'ハイリスク失敗の原因：現場の作業実態（P-01）を掴む前に「AI不要」と切り出し、否定から入ったと警戒されました。まず「横文字を日本語に翻訳」で実態を掴み、根拠を持って提案しよう。',
            },
          },
          reactions: {
            c04_tool_scatter: {
              playerQuestion:
                '資料が3か所に分かれているとのことですが、最新版を管理している人と、更新のルールはありますか？',
              dialogue:
                '管理者もルールもありません。Slackの過去ログ、古いNotion、個人の下書きが混ざっていて、AIに読ませても古い情報を答えるだけです。',
              expression: 'impressed',
              trustDelta: 6,
              revealTo: 'unlocked',
              feedbackTag: 'landmine_hit',
              cutInText: '散在地雷を暴いた！',
              coachingFeedback:
                '「データはあるを信じるな」の実践！資料の実態を確認し、AI以前に土台が崩れているという地雷（LM-01）を一撃で確定しました。',
            },
            c04_ai_necessity: {
              playerQuestion:
                '資料が散らばって最新版も不明なら、AIエージェントより先に、自動転記と1箇所への集約が先ではないでしょうか？',
              dialogue:
                'その通りだと思います。まず自動転記と集約をやれば、転記と探し直しの手間はかなり減るはずです。どこまで減るかは測って確かめて、AIエージェントはその後に判断しましょう。',
              expression: 'impressed',
              trustDelta: 6,
              revealTo: 'unlocked',
              feedbackTag: 'landmine_hit',
              cutInText: '土台を先に整える！',
              coachingFeedback:
                '根拠を持って優先度を示す好例です。AIより先にやるべきことを、否定ではなく軽い代案として提示できました。',
            },
            card_summarize: {
              playerQuestion:
                '佐伯さん、整理させてください。資料はSlack・Notion・個人ドライブに散らばっていて、最新版が決まっていない、という認識で合っていますか？',
              dialogue:
                'その通りです。置き場が分かれていて、最新版を決めるルールもありません。言葉にしてもらえて助かります。',
              expression: 'impressed',
              trustDelta: 5,
              revealTo: 'unlocked',
              feedbackTag: 'rapport',
              cutInText: '地雷を言語化！',
              coachingFeedback:
                'CTOが話した資料の散在と最新版不明を的確に言語化して、散在地雷（LM-01）を確定できました。対応方針（自動転記や集約）は、現場の実態（P-01）と合わせて別に合意しましょう。',
            },
            card_concrete: {
              playerQuestion:
                '具体的に、どのツールに何種類くらいの資料が散らばっているのでしょうか？',
              dialogue:
                'Slackの報告スレッド、Notionの議事録やマニュアル、あとは個人のGoogleドライブの資料の3か所ですね。同じ内容の資料が複数ある上に、どれが最新か分かりません…。',
              expression: 'sweating',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '筋の良い確認です！資料の置き場が複数に分かれていることは掴めました。さらに確定させるには『社内ツール散在・最新情報確認』や『整理・合意形成』へ繋ごう！',
            },
            card_why_now: {
              playerQuestion:
                '最新版が分からないことで、いま業務のどこに一番支障が出ていますか？',
              dialogue:
                '営業が古い資料で提案してしまったり、Slackの報告で訂正前の数字を拾ってしまったりですね。探し直しの手間も馬鹿になりません。',
              expression: 'sweating',
              trustDelta: 3,
              revealTo: 'hinted',
              feedbackTag: 'partial',
              coachingFeedback:
                '最新版不明が業務に与える影響が見えました。地雷として確定させるには、「社内ツール散在・最新情報確認」で管理者と更新ルールを聞くか、「整理・合意形成」で佐伯さんの指摘を言葉にしよう。',
            },
            default_miss: {
              playerQuestion: '資料の件について確認させてください。',
              dialogue:
                '資料の最新版が不明なのは事実なんですが…。いまのご質問は、その話とは少し論点が違うように思います。',
              expression: 'sweating',
              trustDelta: -4,
              feedbackTag: 'miss',
              coachingFeedback:
                'CTOから決定的な手がかりが出ています！「社内ツール散在・最新情報確認」か「整理・合意形成」で地雷を確実にロックしよう。',
            },
          },
          chainReactions: {
            c04_tool_scatter: {
              playerQuestion:
                '置き場が3か所に分かれて最新版が不明、という前提で、AIに読ませる前に何を整える必要がありますか？',
              dialogue:
                'まず資料を1箇所に集約して、最新版を決めることです。AIに読ませるのは、それが済んでからの話です。',
              expression: 'impressed',
              trustDelta: 8,
              revealTo: 'unlocked',
              feedbackTag: 'landmine_hit',
              cutInText: '資料実態チェイン！',
              coachingFeedback:
                '完璧なチェイン！AI以前の土台問題を確定させ、AP返却と信頼ボーナスを獲得しました。',
              comboTrigger: {
                group: 'tech',
                apRefund: 1,
                bonusTrust: 2,
                label: '資料実態チェイン！',
              },
            },
            card_summarize: {
              playerQuestion:
                '整理しますね。資料が散在して最新版が不明、という実態を、まず共通認識として確定してよいですか？',
              dialogue:
                'その通りです。本部長にもはっきり伝わったと思います。対応の進め方は、また相談させてください。',
              expression: 'impressed',
              trustDelta: 5,
              revealTo: 'unlocked',
              feedbackTag: 'rapport',
              cutInText: '整理・合意形成で地雷確定！',
              coachingFeedback:
                '輪郭（hinted）を逃さず言語化して確定！聞けた事実に限定して整理できたので、「整理・合意形成」で散在地雷を確実に仕留められます。',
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
        playerQuestion:
          'ここまでで見えてきた現場の実態と制約を一度整理させてください。横文字ではなく、実際に何が起きているかを全員で揃えたいと考えています。',
        dialogue:
          'おお…横文字を使わずに整理してもらえると、私にも話が見えてきました。助かります。',
        speakerId: 'c4_kuroki',
        expression: 'impressed',
        trustDelta: 10,
        feedbackTag: 'rapport',
        cutInText: '中間サマリーで信頼UP！',
        coachingFeedback:
          '絶妙なタイミングの中間サマリー！新発見を複数集めてから、相手の言葉で整理して返したことで、本部長は「話をきちんと聞いてくれる相手」と受け止めました。要約は、相手の立場を守りながら事実を揃え、信頼を築くFDEの基本動作です。',
      },
    },
    {
      cardId: 'c04_plain_mvp',
      minUnlockedPanels: 4,
      requiredPanelIds: ['c4_p_root', 'c4_p_metric', 'c4_p_budget'],
      oncePerStage: true,
      reaction: {
        playerQuestion:
          '横文字を抜いて言い直すと、営業1チーム（10名）のSlack報告を、スプレッドシートと日報へ自動転記する。それを6週間・250万円で試して、目標にしている1人25分の短縮が、10名・月20営業日で月約83時間になるかを測る。この約束なら全員が合意できませんか？',
        dialogue:
          '……平易な日本語で言えるじゃないか。それなら6週間・250万円で判断できる。本部長、これで経営会議にも「何をやって何時間減らしたか」を堂々と報告できるぞ。',
        speakerId: 'c4_kiryu',
        expression: 'impressed',
        trustDelta: 10,
        additionalPanelUpdates: [{ panelId: 'c4_p_breakthrough', revealTo: 'unlocked' }],
        feedbackTag: 'critical',
        cutInText: '突破口「日本語MVP」解放！',
        coachingFeedback:
          '伝説級のFDEの一手！横文字を排し、現場・CTO・社長・本部長の全員が同じ言葉で合意できる最小の約束（BT-01）を鮮やかに切り出しました。',
      },
    },
  ],
  proposalChapters: [
    {
      slotId: 'approach',
      chapterNumber: 1,
      label: '第1章：解く課題と技術の使いどころ',
      promptQuestion: 'まず何を解決し、AIをどこまで使う？',
      options: [
        {
          id: 'c4_opt_app_risky',
          chapterId: 'approach',
          title: 'RAG×AIエージェントで全社ナレッジ基盤を構築',
          summary:
            '構想スライド通り、社内の資料を全部AIに読ませるRAGと、業務を自律実行するAIエージェントで全社の業務を変革する案。',
          requiredPanelIds: [],
          grade: 'risky',
          tagline: '全社ナレッジ統合アプローチ',
          merit:
            '経営会議で「最新のAI基盤を構築する」と大きく打ち出せ、構想のインパクトが強い。',
          assumption:
            '読ませる社内資料の置き場と最新版が整理済みで、AIエージェントに任せる業務範囲も固まっていること。',
          tradeoff: { speed: 1, impact: 3, safety: 1 },
          score: 10,
          persuasionStars: 1,
          riskNote:
            '資料が散在して最新版も不明のままAIを載せると、古い情報を答える基盤になり、半年経っても使われない恐れ！',
        },
        {
          id: 'c4_opt_app_acc',
          chapterId: 'approach',
          title: '営業の日報転記だけを先に自動化',
          summary:
            '営業が毎晩30分かけている日報・報告のコピペ転記だけに絞り、自動化ツールを小さく作る案。',
          requiredPanelIds: ['c4_p_root'],
          grade: 'accepted',
          tagline: '転記自動化アプローチ',
          merit:
            '現場の一番辛い作業を直接減らせ、効果が分かりやすい。',
          assumption:
            '転記元のSlack報告が、そのまま正しい値として転記に使えること。',
          tradeoff: { speed: 3, impact: 1, safety: 3 },
          score: 24,
          persuasionStars: 3,
          evidenceBadge: '根拠: P-01（真因）',
        },
        {
          id: 'c4_opt_app_best',
          chapterId: 'approach',
          title: '自動転記＋資料の1箇所集約から始め、AIエージェントは後で判断',
          summary:
            '毎晩の手動転記を自動化し、Slack・Notion・個人ドライブに散った資料を1箇所へ集約する。AIエージェントの要否は、その効果を測ってから判断する案。',
          requiredPanelIds: ['c4_p_root', 'c4_p_rag_mine'],
          grade: 'best',
          tagline: '土台先行・段階導入アプローチ',
          merit:
            '現場の課題の大半を軽い仕組みで解け、AIの要否も実績をもとに冷静に判断できる。',
          assumption:
            '資料の集約先と最新版のルールを決めて運用でき、AIエージェントを後回しにする判断を経営層が納得すること。',
          tradeoff: { speed: 2, impact: 2, safety: 3 },
          score: 35,
          persuasionStars: 5,
          evidenceBadge: '根拠: P-01 + LM-01',
          targetObjectionSpeaker: '黒木本部長の反論に特効！',
        },
      ],
    },
    {
      slotId: 'scope',
      chapterNumber: 2,
      label: '第2章：進め方とスコープ（アジャイルの完了条件）',
      promptQuestion: 'アジャイルでPoCを進めるとき、何を先に決める？',
      options: [
        {
          id: 'c4_opt_scp_risky',
          chapterId: 'scope',
          title: '仕様は決めずに走りながら、すごいデモを作り込む',
          summary:
            '完了条件や仕様は最初に決めず、アジャイルに走りながら要望を取り込み、来月末に見栄えのするデモを出す案。',
          requiredPanelIds: [],
          grade: 'risky',
          tagline: '走りながら決める進め方',
          merit:
            '要望をその場で反映でき、本部長の期待に柔軟に応えやすい。',
          assumption:
            '関係者の要望が途中で増え続けず、デモの完成基準を誰もが同じイメージで持てること。',
          tradeoff: { speed: 3, impact: 2, safety: 1 },
          score: 10,
          persuasionStars: 1,
          riskNote:
            '完了条件がないまま要望が増え続け、来月末までに終わらないスコープ肥大化の炎上リスク大！',
        },
        {
          id: 'c4_opt_scp_acc',
          chapterId: 'scope',
          title: '6週間・250万円の枠内で、デモ重視の短期開発',
          summary:
            '社長が示した6週間・250万円・営業1チームの枠を守り、その範囲で見せられるデモを優先して作る案。',
          requiredPanelIds: ['c4_p_budget'],
          grade: 'accepted',
          tagline: '期限内デモ優先アプローチ',
          merit:
            '予算と期限を守って成果物を出せ、経営会議にも間に合う。',
          assumption:
            'デモの中身や完成の基準は走りながら決められ、関係者の期待がずれないこと。',
          tradeoff: { speed: 3, impact: 2, safety: 2 },
          score: 24,
          persuasionStars: 3,
          evidenceBadge: '根拠: C-01（予算・期限）',
        },
        {
          id: 'c4_opt_scp_best',
          chapterId: 'scope',
          title: '完了条件とスコープを先に合意し、短いサイクルで検証',
          summary:
            '6週間・250万円・営業1チームの枠の中で、完了条件と作る範囲を最初に書面で合意し、2週間ごとに小さく検証して直す進め方。',
          requiredPanelIds: ['c4_p_agile_mine', 'c4_p_budget'],
          grade: 'best',
          tagline: '完了条件先行の短サイクル',
          merit:
            '関係者全員が同じゴールを見て進めるため、手戻りと炎上を抑えられる。',
          assumption:
            '本部長を含む関係者が、最初に範囲を絞ることを受け入れ、途中の追加要望を次回に回せること。',
          tradeoff: { speed: 2, impact: 2, safety: 3 },
          score: 35,
          persuasionStars: 5,
          evidenceBadge: '根拠: LM-02 + C-01',
          targetObjectionSpeaker: '佐伯CTOの反論に特効！',
        },
      ],
    },
    {
      slotId: 'kpi',
      chapterNumber: 3,
      label: '第3章：成果の測り方（KGI・ROIの置き方）',
      promptQuestion: '何をどう測れば「成功した」と言える？',
      options: [
        {
          id: 'c4_opt_kpi_risky',
          chapterId: 'kpi',
          title: '「AI導入済み」の実績づくりをゴールにする',
          summary:
            '経営会議で報告できるよう、AIを導入した事実と利用画面のスクリーンショットを成果として示す案。',
          requiredPanelIds: [],
          grade: 'risky',
          tagline: '導入実績アピール型',
          merit:
            '短期間で「導入済み」と報告でき、本部長の面目を保ちやすい。',
          assumption:
            '経営会議では導入完了を成果として報告し、利用状況や削減効果の測定は導入後のフェーズで設計する順序に、経営層も納得すること。',
          tradeoff: { speed: 3, impact: 1, safety: 1 },
          score: 10,
          persuasionStars: 1,
          riskNote:
            '算出根拠も測定基準もないため、社長に「で、いくら効果が出たのか」と問われた瞬間に崩れるリスク大！',
        },
        {
          id: 'c4_opt_kpi_acc',
          chapterId: 'kpi',
          title: '日報・転記作業の削減時間を毎週計測',
          summary:
            '営業の日報・転記作業が1日30分から何分に減ったかを、毎週計測して報告する案。',
          requiredPanelIds: ['c4_p_metric'],
          grade: 'accepted',
          tagline: '作業時間削減KPI型',
          merit:
            '現場の負担減が数字で見え、導入効果が分かりやすい。',
          assumption:
            '削減時間を金額に換算する計算式は後回しでよく、経営層が時間だけで納得してくれること。',
          tradeoff: { speed: 3, impact: 2, safety: 2 },
          score: 24,
          persuasionStars: 3,
          evidenceBadge: '根拠: P-02（成功指標）',
        },
        {
          id: 'c4_opt_kpi_best',
          chapterId: 'kpi',
          title: '削減時間×人件費の効果額を投資額と比べてROI化し、測定方法も事前に合意',
          summary:
            '30分→5分の削減時間に人件費を掛けた効果額を、250万円の初期費用と運用費用の合計と比べてROIを算出し、誰がいつどう測るかも着手前に合意して、経営会議にも現場の定着度にも使う案。',
          requiredPanelIds: ['c4_p_roi_mine', 'c4_p_metric', 'c4_p_budget'],
          grade: 'best',
          tagline: '効果測定込みの投資対効果設計',
          merit:
            '経営層に金額で説明でき、現場が使い続けているかも同じ指標で追える。',
          assumption:
            '測定のために週次で簡単な集計をする手間を現場と経営企画が受け入れ、人件費の単価を共有できること。',
          tradeoff: { speed: 2, impact: 3, safety: 2 },
          score: 35,
          persuasionStars: 5,
          evidenceBadge: '根拠: LM-03 + P-02 + C-01',
          targetObjectionSpeaker: '桐生社長の反論に特効！',
        },
      ],
    },
    {
      slotId: 'mvp',
      chapterNumber: 4,
      label: '第4章：最初の合意（平易な日本語のMVP）',
      promptQuestion: '最初に全員と交わす約束を、どんな言葉にする？',
      options: [
        {
          id: 'c4_opt_mvp_risky',
          chapterId: 'mvp',
          title: '「次世代DXエコシステム構想」として全社展開を約束',
          summary:
            '構想スライドの名称のまま、全社展開までを見据えたロードマップを約束して着手する案。',
          requiredPanelIds: [],
          grade: 'risky',
          tagline: '構想先行の全社展開',
          merit:
            '大きなビジョンを共有でき、経営会議での見栄えが良い。',
          assumption:
            '初期の検証範囲と完了条件を後から詰めても、段階ごとの承認と追加予算を得て全社展開へ進める前提を、関係者が共通認識として持てること。',
          tradeoff: { speed: 1, impact: 3, safety: 1 },
          score: 10,
          persuasionStars: 1,
          riskNote:
            '初期検証の対象業務・完了条件・成功指標が具体化されないまま着手するため、スコープが膨らみ成果も未証明のまま炎上するリスク大！',
        },
        {
          id: 'c4_opt_mvp_acc',
          chapterId: 'mvp',
          title: '営業1チームで日報作成の補助ツールを試す',
          summary:
            '営業1チーム（10名）を対象に、日報作成を補助するツールを試験導入して様子を見る案。',
          requiredPanelIds: ['c4_p_root', 'c4_p_budget'],
          grade: 'accepted',
          tagline: '小規模トライアル型',
          merit:
            '対象を絞るため始めやすく、現場の反応を早く確認できる。',
          assumption:
            '補助する作業の範囲や成功の測り方は、試しながら決めても問題ないこと。',
          tradeoff: { speed: 3, impact: 1, safety: 2 },
          score: 24,
          persuasionStars: 3,
          evidenceBadge: '根拠: P-01（真因）+ C-01（営業1チーム10名の枠）',
        },
        {
          id: 'c4_opt_mvp_best',
          chapterId: 'mvp',
          title: '営業1チームのSlack報告→スプレッドシート→日報を自動転記',
          summary:
            '横文字を使わず、営業1チーム（10名）のSlack報告をスプレッドシートと日報へ自動転記する仕組みを6週間・250万円で作り、10名×25分×月20営業日換算で月約83時間削減できるかを検証する約束。',
          requiredPanelIds: ['c4_p_breakthrough', 'c4_p_budget'],
          grade: 'best',
          tagline: '業務直結の小さな先行導入',
          merit:
            '誰が聞いても分かる言葉で合意でき、現場・経営層とも効果を同じ尺度で確認できる。',
          assumption:
            '対象チームでどの報告を確定版とするかのルールを先に決められ、10名で月約83時間の削減を実証してから次の展開を判断することに全員が同意すること。',
          tradeoff: { speed: 2, impact: 2, safety: 3 },
          score: 35,
          persuasionStars: 5,
          evidenceBadge: '根拠: BT-01 + C-01',
          targetObjectionSpeaker: '桐生社長の反論に特効！',
        },
      ],
    },
  ],
  synergies: [
    {
      id: 'c4_syn_foundation_first',
      requiredOptionIds: ['c4_opt_app_best', 'c4_opt_scp_best'],
      bonusScore: 15,
      label: '土台先行×完了条件先行',
      description:
        '資料集約と自動転記から始め、完了条件を先に決める。派手さより確実に勝つ設計が噛み合った！',
    },
    {
      id: 'c4_syn_measurable_promise',
      requiredOptionIds: ['c4_opt_kpi_best', 'c4_opt_mvp_best'],
      bonusScore: 15,
      label: '測れる約束×平易な日本語',
      description:
        '削減時間とROIの測り方を決め、誰にでも分かる言葉でMVPを約束。経営会議でも堂々と報告できる！',
    },
    {
      id: 'c4_syn_grand_slam',
      requiredOptionIds: [
        'c4_opt_app_best',
        'c4_opt_scp_best',
        'c4_opt_kpi_best',
        'c4_opt_mvp_best',
      ],
      bonusScore: 15,
      label: 'バズワード翻訳・完全攻略プラン',
      description:
        '課題・進め方・成果・約束のすべてを平易な日本語と数字に引き剥がした、FDEお手本レベルの提案デッキ！',
    },
  ],
  objections: [
    {
      id: 'c4_obj1',
      order: 1,
      speakerId: 'c4_kiryu',
      argument:
        '横文字ばかり並べているが、結局これは何をして、いくら儲かる話なんだ？ 誰でも分かる言葉で言ってくれ。',
      weaknessHint:
        '「横文字の正体＝現場で誰が何をしている作業か」と「どれだけ減るのか」を、証拠で示そう！',
      counterPanelIds: ['c4_p_root', 'c4_p_metric', 'c4_p_breakthrough'],
      requiredEvidenceCount: 1,
      premiseChapters: { approach: ['best', 'accepted'], mvp: ['best', 'accepted'] },
      successCutIn: '横文字を日本語に剥がした！',
      successDialogue:
        'ほう…営業の夜の日報まわりの作業を、手でやらずに済むようにする話か。横文字を外せば確かに分かりやすい。あとは、その効果が本当に出るのか、枠の中で確かめる道筋を聞かせてくれ。',
      failDialogue:
        '聞いても何をする話なのかさっぱり分からん。具体的な作業と数字がない提案には、金は出せんな。',
      successCoaching:
        '社長が知りたかったのは、構想ではなく「何をして、いくら効くか」です。P-01（現場の作業の実態）、P-02（成功指標）、BT-01（日本語MVP）のいずれかで、横文字を現場の作業に引き剥がせたのが勝因です。効果の数字までは、次の章で深掘りできます。難しい言葉ほど、現場の一場面に言い直して示すのが定石です。',
      failCoaching:
        '社長の懸念は「中身が分からない話に金は出せない」の一点です。P-01（現場で誰が何の作業をしているか）か、P-02（どこまで減れば成功かという数字）、またはBT-01（平易な日本語MVP）のように、作業と数字で語れる根拠を出す必要がありました。確定できていなかった場合は、次回は横文字を現場の作業に置き換えてもらい、時間と人数まで聞き切ろう。制約や進め方の話では、「何をするのか」に答えていません。',
      trustPenalty: -20,
      trustReward: 12,
    },
    {
      id: 'c4_obj2',
      order: 2,
      speakerId: 'c4_kuroki',
      argument:
        'この提案で、本当に現場の業務が変わるんでしょうか？ 『AI×RAG』の看板を掲げた経営会議で、これで胸を張って報告できる根拠を示していただきたいんです！',
      weaknessHint:
        '「どの技術方針でも先に押さえるべき土台の実態（LM-01）」に加えて、「何時間減ったかを報告できる測り方」（LM-03・P-02・BT-01のいずれか）を示し、本部長が本当に守りたいものに答えよう！',
      counterPanelIds: ['c4_p_rag_mine', 'c4_p_roi_mine', 'c4_p_metric', 'c4_p_breakthrough'],
      mustIncludePanelIds: ['c4_p_rag_mine'],
      requiredEvidenceCount: 2,
      premiseChapters: { approach: ['best', 'accepted'], kpi: ['best', 'accepted'] },
      successCutIn: '土台と測り方で納得させた！',
      successDialogue:
        '…確かに、資料がバラバラのまま入れても最新の答えは出ませんね。それに「何時間減ったか」を示せる方が、経営会議でもずっと強いかもしれません。',
      partialSuccessDialogue:
        'うーん、そのお話は分かりますが…それだけでは経営会議で胸を張って報告する根拠としては、まだ弱いんです。もう一つ、納得できる材料がほしいです。',
      failDialogue:
        'うーん、それでは経営会議で報告できる根拠になりません。現場の何がどう変わるのか、もっと納得できる理由がないと、この提案は認められません。',
      successCoaching:
        '本部長が恐れているのは「小さく見えること」です。LM-01（資料が散在し最新版不明＝AI以前の問題）で「なぜ今AIではないのか」を、LM-03・P-02・BT-01のいずれか（何時間減ったかを測って報告できる形）で「何を報告すれば強いのか」を示し、構想を否定せず「勝てる順番」として語れました。看板を壊さず、中身の順番を組み替えたのが勝因です。',
      partialCoaching:
        '片方の根拠だけでは、本部長の不安の半分にしか答えられません。LM-01（なぜAIより土台が先か）を軸に、LM-03・P-02・BT-01のいずれか（何を報告すれば経営会議で強いか）を揃えて、初めて「構想を縮小」ではなく「勝てる順番」として納得してもらえます。',
      failCoaching:
        '本部長の本音は「経営会議で小さく見られたくない」です。LM-01（AI以前に資料が散らばっている現実）と、LM-03・P-02・BT-01のいずれか（ROIの測り方・減らせる時間・日本語MVP）の2枚で、順番を変える合理性と、報告できる成果を示す必要がありました。予算や期限の話では、構想が小さいという不安に答えていません。',
      trustPenalty: -20,
      trustReward: 12,
    },
    {
      id: 'c4_obj3',
      order: 3,
      speakerId: 'c4_saeki',
      argument:
        'アジャイルと言えば何でも許されるわけではありません。仕様もゴールも決めずに走り出して、6週間で炎上しない保証はあるんですか？',
      weaknessHint:
        '「アジャイルの実態（完了条件がない）」と「検証の枠（期間・予算）」を示す証拠を突きつけよう！',
      counterPanelIds: ['c4_p_agile_mine', 'c4_p_budget'],
      requiredEvidenceCount: 2,
      premiseChapters: { scope: ['best'] },
      successCutIn: '完了条件で炎上を封じた！',
      successDialogue:
        '…なるほど、決まっていない完了条件と範囲を先に決めて、6週間・250万円の枠に収める。それなら炎上しにくいですね。やっとまともなアジャイルの話ができました。',
      partialSuccessDialogue:
        'なるほど…その点は分かりました。ただ、それだけでは「枠の中で終わる」という保証までは見えません。もう一つ、材料を見せてもらえますか。',
      failDialogue:
        'それでは、以前「アジャイル」の名で丸投げされた案件と同じです。「何かすごいデモ」を追いかけて、結局スコープが膨らんで終わる。保証がない話には乗れません。',
      successCoaching:
        'CTOが警戒しているのは、アジャイルを言い訳にした丸投げです。LM-02（完了条件が決まっていない進め方の実態）と C-01（予算・期間・対象範囲の枠）の2枚を根拠に、「先に完了条件を決める」と示せました。現実主義者には、気合いではなく「決める順番」を見せるのが効きます。',
      partialCoaching:
        'LM-02（完了条件の実態）だけでは「何が問題か」、C-01（予算・期間・対象範囲の枠）だけでは「枠はあるが中身が未定」にとどまります。2枚を組み合わせて初めて、「先に決める順番」が炎上を防ぐ保証になります。どちらかが確定できていなかったなら、次回は完了条件を誰がいつ決めるのか、予算と期限に加えて最初に試す対象の範囲まで、ヒアリングで聞き切ろう。',
      failCoaching:
        'CTOの焦点は「決めないまま走って炎上する」ことへの保証です。LM-02（完了条件が決まっていない進め方の実態）と、C-01（予算・期間・対象範囲という現実の枠）の2枚を揃えて、先に範囲を絞る必然性を示すべきでした。現場の疲弊やROIの話では、炎上しない根拠になりません。',
      trustPenalty: -25,
      trustReward: 15,
    },
  ],
  // 汎用ムチャぶりの文言を案件に合わせる（発言者は黒木本部長）
  commonInterruptOverrides: {
    common_interrupt_exec_summary: {
      title: '突発ムチャぶり：今週中に社長向け1枚を！',
      promptDialogue:
        'あの、今週中に桐生社長向けの1枚サマリーを作ってもらえますか？ 来月末のデモの前に、経営会議で構想の進み具合を報告しておきたくて。',
      choices: {
        common_sum_a: {
          utterance: 'もちろんです。今週中に社長向けの1枚、お出しします。',
          replyDialogue: '助かります、では今週中で。……ただ、社長は横文字が嫌いなので、中身は大丈夫でしょうか。',
        },
        common_sum_b: {
          utterance:
            '承知しました。ただ、現時点で確認できている事実と、まだ未確認の点が分かれるので、その区別を明記した1枚をお出しします。社長が一番気にされる点はどこですか？',
          replyDialogue: 'ありがとうございます。社長は、結局いくら効くのかを一番気にします。その区別があると助かります。',
        },
      },
    },
  },
  interruptEvent: {
    id: 'c4_interrupt_roadmap',
    triggerAfterTurn: 3,
    speakerId: 'c4_kuroki',
    title: '突発ムチャぶり：ロードマップに全部盛りで！',
    promptDialogue:
      '急なんですが、来週のボードミーティング用に「AIエージェント×Web3×メタバース」もロードマップに混ぜておけます？ 先進的に見えるのが大事なので！',
    choices: [
      {
        id: 'c4_int_a',
        label: '3つとも並べたロードマップをボードの前までに作ると引き受ける',
        utterance:
          '承知しました。『AIエージェント×Web3×メタバース』を並べた先進的なロードマップをボードの前までにお作りします。',
        grade: 'bad',
        replyDialogue:
          'なるほど……。これでボードでも「先進的だ」と言ってもらえそうですが、本当に中身は伴うんですよね？',
        replyExpression: 'guarded',
        trustDelta: -12,
        apDelta: 0,
        coachingFeedback:
          '目的の説明がない横文字の羅列は、ボードで「で、何を解決するの？」と突っ込まれて崩れます。相手の希望を引き受ける前に、何のための項目かを確認しましょう。',
      },
      {
        id: 'c4_int_b',
        label: '「将来検討」として小さく載せ、中身の説明は後日にする',
        utterance:
          'それでは『将来検討』の枠として1行だけ載せておきます。内容の詳細は、ボードの後でご相談させてください。',
        grade: 'ok',
        replyDialogue:
          'ああ、検討枠なら体裁は保てますね。ただボードで聞かれたら少し不安ですが……',
        replyExpression: 'guarded',
        trustDelta: 1,
        apDelta: 0,
        coachingFeedback:
          '載せ方を抑える工夫は悪くありません。ただ、質問されたときに答えられない項目を載せる不安は残ります。「聞かれたらこう答える」の一言まで用意しましょう。',
      },
      {
        id: 'c4_int_c',
        label: '目的ごとに優先度を付け、今回載せる範囲と検討枠を整理して示す',
        utterance:
          '先進性を見せるなら、中身が語れる形が強いです。『今期取り組む領域』と『将来の検討枠』に分け、それぞれ何を解決するのかを一言添えた形でご提案してもよろしいですか？',
        grade: 'best',
        replyDialogue:
          'なるほど、解決したいことが一言あれば、ボードでも説明できますね。その整理でお願いします。',
        replyExpression: 'impressed',
        trustDelta: 3,
        apDelta: 1,
        coachingFeedback:
          '相手の「先進的に見せたい」という本音を受け止めつつ、目的・順序で説明できる形に翻訳できました。バズワードを日本語に直して整理するのが、このケースの核心です。',
      },
    ],
  },
  burnoutIfs: [
    {
      id: 'c4_burn_rag_hollow',
      triggerMissingPanelIds: ['c4_p_rag_mine'],
      checkMode: 'in_proposal',
      onlyIfOptionIds: ['c4_opt_app_risky'],
      monthsLater: 3,
      title: '古い資料をAIに読ませ、誰にも信用されなくなる',
      summary:
        '資料の置き場と最新版のルールを決めないままAI検索（RAG）を載せた結果、古い情報ばかりを答える基盤になり、現場に見放された。',
      story:
        '資料の置き場を決めないまま「全社ナレッジをAIに読ませよう！」と華々しく着工した3ヶ月後。AIの検索対象は、半年前のNotionと個人ドライブの下書きばかりだった。営業は「聞くたびに古い答えが返ってくる」と誰も使わなくなり、経営会議で「立派な基盤」は塩漬けになってしまった…。',
      lesson:
        'AIの前に、データの置き場と最新版のルールを確認せよ。土台が崩れたままのAIは、速く間違うだけである。',
      recommendedCardId: 'c04_tool_scatter',
    },
    {
      id: 'c4_burn_transcribe_stale',
      triggerMissingPanelIds: ['c4_p_rag_mine'],
      checkMode: 'in_proposal',
      onlyIfOptionIds: ['c4_opt_app_acc', 'c4_opt_mvp_acc', 'c4_opt_mvp_best'],
      monthsLater: 3,
      title: '最新版が決まらないまま転記し、数字が食い違う',
      summary:
        '最新版（確定した報告）のルールを決めないまま日報の転記だけを自動化した結果、訂正や重複が混ざった数字が日報に流れ、信用されなくなった。',
      story:
        '「転記さえ自動化すれば楽になる」と、確定版のルールを決めずに着工した3ヶ月後。営業のSlack報告は、あとから訂正の返信が付いたり、同じ内容が二重に投稿されたりしていた。自動転記は古い版と新しい版を区別できず、スプレッドシートと日報には食い違う数字が並んだ。営業は結局、手で確認し直すようになり、導入前より手間が増えてしまった…。',
      lesson:
        '転記を自動化する前に、元になる報告の置き場と「どれが最新・確定版か」のルールを確認せよ。散在と最新版不明は、AI検索だけでなく転記の自動化でも失敗の火種になる。',
      recommendedCardId: 'c04_tool_scatter',
    },
    {
      id: 'c4_burn_agile_scope',
      triggerMissingPanelIds: ['c4_p_agile_mine'],
      checkMode: 'in_proposal',
      monthsLater: 2,
      title: '「何かすごいデモ」が終わらないスコープ肥大化',
      summary:
        '完了条件を決めずにアジャイルで走った結果、要望が膨らみ続けて期限も予算も超過した。',
      story:
        '「アジャイルだから柔軟に」と仕様を決めずに着手した2ヶ月後。会議のたびに「あれも入れたい」が増え、デモは完成せずに予算は底をついた。CTOは「だから決めようと言ったのに」と頭を抱え、プロジェクトは一時凍結された…。',
      lesson:
        'アジャイルは決めないことではなく、小さく決めて素早く直すこと。着手前に完了条件とスコープを必ず合意せよ。',
      recommendedCardId: 'c04_agile_scope',
    },
    {
      id: 'c4_burn_roi_void',
      triggerMissingPanelIds: ['c4_p_roi_mine'],
      checkMode: 'in_proposal',
      monthsLater: 4,
      title: '「で、いくら効果が出たんだ？」に誰も答えられない',
      summary:
        '投資額に対する金額換算（人件費単価・運用費・評価期間）の合意がなく、削減時間や導入実績だけではROIとしてペイしたのかを説明できず、次年度予算が打ち切られた。',
      story:
        '「導入しました！」と報告した4ヶ月後の役員会。桐生社長の「で、結局いくら効果が出たんだ？」に、示せたのは導入した事実だけ。測り方を決めていなかったため、削減時間も効果額も答えられず、投資に見合ったのかを財務・経営陣に説明できなかった。現場はすでに別のツールに戻っており、AI予算は翌期にゼロとなってしまった…。',
      lesson:
        '成果は導入ではなく効果で測る。着手前にROIの計算式と測定方法を決め、現場の定着まで追えるようにせよ。',
      recommendedCardId: 'c04_roi_formula',
    },
    {
      id: 'c4_burn_ecosystem_promise',
      triggerMissingPanelIds: ['c4_p_breakthrough'],
      checkMode: 'in_proposal',
      onlyIfOptionIds: ['c4_opt_mvp_risky'],
      monthsLater: 3,
      title: '「全社展開」の約束だけが先走り、最初の成果が残らない',
      summary:
        '最初に何を検証するかを平易な言葉で決めないまま「次世代DXエコシステム構想」として全社展開を約束した結果、各部署の要望が積み上がり、検証の枠で示せる成果が残らなかった。',
      story:
        '構想スライドの名前のまま「全社展開」を約束して着工した3ヶ月後。「うちの部署も対象ですよね」と他部署から次々に要望が届き、営業から始めるはずの検証は、あちこちの業務に少しずつ手を付けた状態になっていた。最初の検証で誰のどの作業を確かめるのかが決まっていなかったため、成果として示せるものは何もなく、経営会議では「で、どこまでできたのか」と問われて黙るしかなかった。全社展開の約束は、追加予算の承認が下りないまま宙に浮いてしまった…。',
      lesson:
        '大きな構想ほど、最初の約束は小さく具体的に。誰の・どの作業を・どれだけ減らすかを平易な言葉で合意し、検証してから展開を判断せよ。',
      recommendedCardId: 'c04_plain_mvp',
    },
  ],
  /**
   * 仲間集め → 決裁バトル（ADR-0008/0014/0015）
   * 学ばせたい因果1点: 横文字の看板を掲げるスポンサーは、現場が「この作業をこの数字で測る」と引き受けた後でなければ、
   * 看板を下ろして小さく始める判断ができない（営業企画 → 経営企画の順番）。
   * 下線: 営業企画1つ／CTO 2つ（元データの状態・終わりの線）／経営企画1つ（ただし前提の味方あり）。
   */
  nemawashi: {
    executiveCharacterId: 'c4_kiryu',
    stakeholders: [
      {
        id: 'c4_nm_field',
        characterId: 'c4_mizuno',
        departmentLabel: '営業企画',
        responsibility: '営業現場の日々の報告と負担を一番よく知る、営業企画のマネージャー',
        openingConcern: '大きな構想のPoCに巻き込まれて、営業の残業はかえって増えるのではないか。',
        // ADR-0018: 聞き込みで本人と確かめ合えていれば、解決済みの懸念は手放して次の論点から話す
        continuity: {
          settledHookIds: ['c4_mh_field_night'],
          nextConcern: {
            statement:
              '営業の夜の作業が大きな負担になっている点は、先日お話ししたとおりです。では、営業に何をお願いして、効果を何で確かめるかを決めたいです。',
          },
        },
        approaches: [
          {
            id: 'c4_nm_field_night',
            label: '構想ではなく、営業の夜の作業そのものを減らす相談をする',
            requiredPanelIds: ['c4_p_root', 'c4_p_metric'],
            alliedDialogue:
              'Slackに書くところまでは今まで通りで、夜の転記だけがなくなるなら、現場は喜んで協力します。転記の時間は、営業企画で毎週集計してお出しします。',
            conditionalDialogue:
              '夜の作業を減らしたい、という方向は同じです。ただ、どこまで減れば成功なのかが決まっていないと、現場に試してほしいとは言いにくくて。そこが固まるまで、様子見にさせてください。',
            holdDialogue:
              '夜の作業の何を、どこまで減らすのか。そこが見えないうちは、現場にお願いできません。',
            endorsement: {
              id: 'c4_en_field',
              stakeholderId: 'c4_nm_field',
              // ok（アンケートで確認）でも同じお墨付きが付くため、best/ok 共通の合意範囲に留める。
              // 「毎週測る」約束は best の合意書条項と、allied 限定の助け舟で表現する。
              title: '入力を増やさない転記削減への営業企画の協力',
              scope: '営業の入力はSlackへの報告のまま、対象チームの夜の転記を自動にする試行に営業企画が協力する',
            },
            coachingOnAllied:
              '現場が恐れていた「新しい入力が増える」に先回りし、減らす作業と測り方の両方を示したため、一度で味方になった。',
            coachingOnConditional:
              '減らす作業は伝わったが、どこまで減れば成功かという目標の数字を示せず、様子見の協力に留まった。',
            coachingOnHold:
              'ヒアリングで、営業が夜に何の作業をどれだけしているか（作業の中身と、どこまで減れば成功かの目標）を押さえてから相談する。',
          },
        ],
        meeting: {
          statement:
            '営業の残業を減らしたくて相談したんです。でも大きな構想のPoCになったら、営業はまた新しい画面への入力を頼まれて、結局、夜の作業は減らないんじゃないかと心配で。',
          hooks: [
            {
              id: 'c4_mh_field_night',
              text: '結局、夜の作業は減らない',
              topic: '夜の作業が減るかどうか',
              fitCardIds: ['c4_p_root', 'c4_p_metric'],
              missReaction:
                'いえ、私が知りたいのは、営業の夜の作業が本当に減るのかどうかなんです。その話では、そこが見えません。',
              missCoaching:
                '現場の責任者が気にしているのは、営業の夜の作業が本当に減るのか。今のカードは、その見通しに触れていない。',
            },
          ],
          hitReaction:
            'では、営業には何をお願いして、効果は何で確かめるつもりですか？',
          allyBenefit: '現場の測定を引き受ける',
          choices: [
            {
              id: 'c4_mc_field_best',
              label:
                '営業の報告の書き方は今のままにして、夜の転記だけを自動にします。1人あたりの転記時間を毎週測り、目標までどこまで減ったかを見ませんか。',
              agreementClause:
                '営業の入力はSlackへの報告のみ（新しい入力は増やさない）。夜の転記を自動化し、1人あたりの転記時間を毎週測る。',
              articleTitle: '対象業務と測り方',
              quality: 'best',
              reply:
                'Slackに書くところまでは今まで通りで、夜の転記だけがなくなるなら、現場は喜んで協力します。転記の時間は、営業企画で毎週集計してお出しします。',
              coaching: '',
            },
            {
              id: 'c4_mc_field_ok',
              label:
                '営業の報告の書き方は今のままにして、夜の転記だけを自動にします。計測で現場の手間を増やさないよう、効果は試行後のアンケートで確かめませんか。',
              agreementClause:
                '営業の入力はSlackへの報告のみ。夜の転記を自動化し、効果は試行後のアンケートで確かめる（時間の計測なし）。',
              articleTitle: '対象業務と測り方',
              quality: 'ok',
              reply:
                '現場の手間を気にしてくださるのはありがたいです。ただ、アンケートだけだと、本部長や社長にどれだけ減ったのかを聞かれたときに答えられません。測り方が固まるまで、様子見にさせてください。',
              coaching:
                '現場の手間を増やさない配慮は良いが、効果をアンケートで確かめるだけでは、決裁者に示せる数字が残らない。転記時間は自動化の仕組み側でも測れる。目標に対してどれだけ減ったかを測る提案を選ぶ。',
            },
            {
              id: 'c4_mc_field_bad',
              label:
                '写し間違いが出ないよう、今のSlack報告に加えて、項目の決まった入力フォームにも記録する運用にしませんか。慣れれば集計が正確になります。',
              quality: 'bad',
              reply:
                '写し直しが減るのは魅力です。でも新しいフォームに慣れるまで、営業は今の報告とフォームの両方に書くことになって、夜の作業がかえって増えます。現場にはお願いできません。この話は一度持ち帰らせてください。',
              coaching:
                '入力フォームを追加する案は、集計を正確にする狙いは分かるが、現場に新しい入力を重ねることになる。それは現場の責任者が一番恐れていることそのもの。今の入力はそのままに、減らす作業だけを自動にする案を選ぶ。',
            },
          ],
        },
        recovery: {
          panelId: 'c4_p_metric',
          promptLabel: '営業の夜の作業に何人が何分かけていて、どこまで減れば成功かを確認する',
          recoveryDialogue:
            '営業30名が、毎晩30分ほど日報まわりの作業に使っています。5分まで減らせれば、現場としては成功です。月20営業日で換算すると、全体で月250時間の削減になります。',
          coaching:
            '成功の目安は、現場の負担を一番よく知る営業企画に追加確認すれば、数字として確定できる。',
        },
      },
      {
        id: 'c4_nm_cto',
        characterId: 'c4_saeki',
        departmentLabel: 'CTO',
        responsibility: '開発を率いる技術責任者。過去に「アジャイル」を理由にした丸投げで痛い目に遭っている',
        openingConcern: 'また中身が決まらないまま走らされて、終わらない開発を背負わされるのではないか。',
        // ADR-0018: 聞き込みで本人と確かめ合えていれば、解決済みの懸念は手放して次の論点から話す
        continuity: {
          settledHookIds: ['c4_mh_cto_source'],
          nextConcern: {
            statement:
              '資料が散らばって最新版も分からない、という点は先日確かめました。残るのは範囲です。来月末のデモに向けて要望が増えていったら、どこで終わりにするんですか。',
            hooks: [{ id: 'c4_mh_cto_end', text: 'どこで終わりにするんですか' }],
            hitReaction: '終わりの線が決まるなら話が早い。では、何をどの順番で決めて作りますか？',
          },
        },
        approaches: [
          {
            id: 'c4_nm_cto_scope',
            label: '元になる情報の決め方と、開発の終わりの線を先に相談する',
            requiredPanelIds: ['c4_p_rag_mine', 'c4_p_agile_mine'],
            alliedDialogue:
              '完了条件を着手前に書面で決めて、確定版の報告だけを写すなら、開発は引き受けられます。途中の追加要望は、私が次の段階に回します。',
            conditionalDialogue:
              '方向は分かります。ただ、元になる情報の決め方と、どこで終わりにするのか、その両方の裏付けがまだそろっていません。そこが固まるまで、正式な約束は待たせてください。',
            holdDialogue:
              '元になる情報が使える状態なのか、どこで終わりにするのか。その両方の裏付けがそろわないうちは、開発は引き受けられません。',
            endorsement: {
              id: 'c4_en_cto',
              stakeholderId: 'c4_nm_cto',
              // ok（確定版ルールは後回し）でも同じお墨付きが付くため、best/ok 共通の合意範囲に留める
              title: '完了条件を書面で決める進め方へのCTOの協力',
              scope: '着手前に完了条件と作る範囲を書面で決める進め方に、開発側として協力する',
            },
            coachingOnAllied:
              '技術責任者が警戒していた「元の情報が使えない」「終わりが決まらない」の両方に、事実と決める順番で答えたため、一度で味方になった。',
            coachingOnConditional:
              '話は通じたが、元になる情報の状態か、進め方の何が決まっていないかのどちらかの裏付けが足りず、様子見の協力に留まった。',
            coachingOnHold:
              '資料や報告がどこにあって最新版が分かるのか（元になる情報の状態）と、アジャイルの完了条件を誰が決めているのか（終わりの線）。足りなかった方をヒアリングで確かめてから相談する。',
          },
        ],
        meeting: {
          statement:
            '作ること自体は構いません。ただ、元になる社内の情報をそのまま使って、本当に正しい結果が出るんですか。それに、来月末のデモに向けて要望が増えていったら、どこで終わりにするんですか。',
          hooks: [
            {
              id: 'c4_mh_cto_source',
              text: '元になる社内の情報をそのまま使って',
              topic: '元になる情報の状態',
              fitCardIds: ['c4_p_rag_mine'],
              missReaction:
                'いえ、聞きたいのは元になる情報のほうです。いまの置き場のまま使って、正しい結果になるのかどうかです。',
              missCoaching:
                '技術責任者が気にしているのは、元になる社内の情報をそのまま使って正しい結果になるのか。今のカードは、その問いに触れていない。',
              followUp:
                '確定版を先に決めてから写すなら、正しい数字は出せそうです。ただ、もう一つ気がかりがあります。デモに向けて要望が増えていったとき、どこで終わりにするのか。そこが決まらないと引き受けられません。',
              followUpCoaching:
                '元になる情報の不安には答えられた。でも相手はもう一つ、開発の終わりの線を気にしている。相手の言葉をよく聞いて、それに答える事実を手札から選ぼう。',
            },
            {
              id: 'c4_mh_cto_end',
              text: 'どこで終わりにするんですか',
              topic: '開発の終わりの線',
              fitCardIds: ['c4_p_agile_mine', 'c4_p_budget'],
              missReaction:
                'それも大事ですが、今聞きたいのは、どこで終わりにするのかです。その話では、終わりの線が見えません。',
              missCoaching:
                '技術責任者が気にしているのは、要望が増えていったときにどこで終わりにするのか。今のカードでは、終わりの線が見えない。',
              followUp:
                '終わりの線を先に引くなら、開発は回せます。ただ、肝心の中身のほうです。元になる社内の情報を、いまの置き場のまま使って、本当に正しい結果になるんですか。',
              followUpCoaching:
                '終わりの線の不安には答えられた。でも相手は、元になる情報の状態をまだ心配している。相手の言葉をよく聞いて、それに答える事実を手札から選ぼう。',
            },
          ],
          hitReaction: '元になる情報の扱いと、終わりの線が決まるなら話が早い。では、何をどの順番で決めて作りますか？',
          allyBenefit: '開発の線引きを担う',
          choices: [
            {
              id: 'c4_mc_cto_best',
              label:
                '着手前に完了条件と作る範囲を書面で決め、どの報告を確定版にするかも先に決めます。途中の追加要望は次の段階へ回します。',
              agreementClause:
                '着手前に完了条件と作る範囲を書面で決める。確定版にする報告を先に決め、確定版だけを自動転記する。追加要望は次の段階へ回す。',
              articleTitle: '完了条件と元データ',
              quality: 'best',
              reply:
                '完了条件を着手前に書面で決めて、確定版の報告だけを写すなら、開発は引き受けられます。途中の追加要望は、私が次の段階に回します。',
              coaching: '',
            },
            {
              id: 'c4_mc_cto_ok',
              label:
                '着手前に完了条件と作る範囲を書面で決めます。確定版のルールは、実際の報告を写しながら現場と一緒に整えていきます。',
              agreementClause:
                '着手前に完了条件と作る範囲を書面で決める。確定版のルールは動かしながら整える（元データの決め方は未定）。',
              articleTitle: '完了条件と元データ',
              quality: 'ok',
              reply:
                '終わりの線を引くのは賛成です。ただ、確定版を決めずに写し始めたら、訂正前の数字や二重の報告がそのまま流れます。そこが固まるまで、正式な約束は待たせてください。',
              coaching:
                '完了条件を先に決める筋は良いが、元になる報告のどれを確定版とするかを後回しにしている。散らばった情報をそのまま写すと、自動転記でも数字が食い違う。',
            },
            {
              id: 'c4_mc_cto_bad',
              label:
                '来月末のデモに間に合わせるため、まず動くものを作り、本部長の反応を見ながら仕様と範囲を固めていきましょう。',
              quality: 'bad',
              reply:
                'それでは、以前アジャイルの名で丸投げされた案件と同じです。終わりの見えない開発は引き受けられません。この話はお断りします。',
              coaching:
                '動くものから作って反応で仕様を固める案は、早く見せられる利点はあるが、終わりの線がないまま要望が膨らむ。技術責任者が一番警戒している丸投げそのもの。完了条件と元データの決め方を先に決める案を選ぶ。',
            },
          ],
        },
        recovery: {
          panelId: 'c4_p_agile_mine',
          promptLabel: 'アジャイルの進め方で、完了条件や仕様を誰がいつ決めているのかを確認する',
          recoveryDialogue:
            '本部長の前では言いにくかったんですが、完了条件も仕様もゴールも決まっていません。来月末までに何かすごいデモを、と言われているだけで、このまま走ればスコープが膨らみ続けます。',
          coaching:
            '大勢の前では言いにくい進め方の実態も、技術責任者に一対一で追加確認すれば確定できる。',
        },
      },
      {
        id: 'c4_nm_sponsor',
        characterId: 'c4_kuroki',
        departmentLabel: '経営企画',
        responsibility: '「AI×RAG」の構想を経営会議に掲げたスポンサー。その看板で成果を報告する立場',
        openingConcern: '小さな業務改善では、経営会議で掲げた構想が小さく見えてしまうのではないか。',
        // ADR-0018: 聞き込みで本人と確かめ合えていれば、解決済みの懸念は手放して次の論点から話す
        continuity: {
          settledHookIds: ['c4_mh_sponsor_small'],
          nextConcern: {
            statement:
              '経営会議で成果をどう見せるか、という話は先日伺いました。報告の形を決めましょう。',
          },
        },
        approaches: [
          {
            id: 'c4_nm_sponsor_measure',
            label: '看板を否定せず、経営会議で報告できる数字の作り方を相談する',
            requiredPanelIds: ['c4_p_roi_mine', 'c4_p_metric'],
            preferredPriorAllyIds: ['c4_nm_field'],
            alliedDialogue:
              '営業企画が毎週測ってくれるなら、経営会議では『導入しました』ではなく、何時間減っていくら効いたかで報告できますね。その形なら、私が社長への説明役を担います。',
            conditionalDialogue:
              '数字で報告する、というお考えは分かります。ただ、その時間を現場が本当に毎週測って出してくれるのか…。営業企画の水野が引き受けていないうちは、経営会議には出せません。',
            holdDialogue:
              'ROIは私がしっかり見ます。それより、構想のスケールが伝わる提案にしてもらえませんか。',
            endorsement: {
              id: 'c4_en_sponsor',
              stakeholderId: 'c4_nm_sponsor',
              // ok（着手の報告）でも同じお墨付きが付くため、best/ok 共通の合意範囲に留める。
              // 「効果額で報告する説明役」は best の合意書条項と、allied 限定の助け舟で表現する。
              title: '転記の自動化から小さく始めることへの本部長の了承',
              scope: '構想の看板から始めず、営業の転記の自動化から小さく始めることを了承する',
              condition: '経営会議での成果の示し方（効果額で報告するか）が固まっていること',
            },
            coachingOnAllied:
              '先に現場が測り方を引き受けていたので、スポンサーは「導入実績」の代わりに報告できる数字を手にし、一度で味方になった。',
            coachingOnConditional:
              'スポンサーが看板を下ろせるのは、現場が測ると約束した数字があるとき。先に営業企画を味方にしてから訪問すれば、一度で全面協力を得られる。',
            coachingOnHold:
              'スポンサーが看板を下ろせるのは、効果を数字で報告できるときだけ。ROIの計算式や測り方が本当にあるのか、成功の目安の数字は何か。足りなかった方を確かめてから相談する。',
          },
        ],
        meeting: {
          statement:
            '小さな業務改善から、というお話ですか…。それでは経営会議で、AIで何が変わったのかと聞かれたとき、小さく見えてしまいます。構想の看板はどうなるんですか。',
          hooks: [
            {
              id: 'c4_mh_sponsor_small',
              text: '小さく見えてしまいます',
              topic: '経営会議での成果の見せ方',
              // 営業企画のお墨付きは best/ok 共通の「協力」までしか言えず、数字の裏付けにはならないため刺さらない。
              // 順番の学びは approaches.preferredPriorAllyIds（営業企画が allied で測り方を引き受けていること）で表す。
              fitCardIds: ['c4_p_metric', 'c4_p_roi_mine'],
              missReaction:
                'いえ、私が気にしているのは、経営会議で成果が小さく見えてしまうことなんです。',
              missCoaching:
                'スポンサーが恐れているのは、経営会議で成果が小さく見えること。今のカードは、経営会議での成果の見せ方に触れていない。',
              acknowledgementByCardId: {
                c4_p_metric: '月250時間の削減を示せるなら、小さく見えるどころか、数字で語れる成果になりますね。',
                c4_p_roi_mine: '……たしかに、今の看板のままでは成果を説明しようがありませんね。',
              },
            },
          ],
          hitReaction:
            'なるほど…ただ導入したと報告するより、数字で語る方が経営会議で強いかもしれません。では、どう報告する形にしますか？',
          allyBenefit: '社長への説明役',
          choices: [
            {
              id: 'c4_mc_sponsor_best',
              label:
                '看板は「営業の夜の転記をなくす第一歩」と言い換えます。削減時間は営業企画と毎週測り、経営会議では効果額と継続利用者数で報告しましょう。',
              agreementClause:
                '経営会議への報告は、削減時間×人件費の効果額と継続利用者数で行う。看板は「営業の夜の転記をなくす第一歩」と言い換える。',
              articleTitle: '成果の報告',
              quality: 'best',
              reply:
                'なるほど、営業企画と毎週測る形にできれば、経営会議では『導入しました』ではなく、何時間減っていくら効いたかで報告できますね。その形なら、私が社長への説明役を担います。',
              coaching: '',
            },
            {
              id: 'c4_mc_sponsor_ok',
              label:
                '看板は「AIを活用した業務改善」のまま、転記の自動化に着手したと報告しましょう。効果額は、数字がそろってから出します。',
              agreementClause:
                '経営会議では業務改善への着手を報告する。効果額は数字がそろってから出す（効果の測り方は未定）。',
              articleTitle: '成果の報告',
              quality: 'ok',
              reply:
                '着手の報告なら体裁は保てます。ただ、社長にいくら効いたのかと聞かれたら、また答えに詰まりそうです。正式な約束は、測り方が固まってからにさせてください。',
              coaching:
                '数字がそろう前に効果を言わない慎重さは良いが、何で測るかを決めないままでは数字はそろわず、着手の報告は導入実績と同じになる。削減時間を効果額に換算して報告する形を先に決める案を選ぶ。',
            },
            {
              id: 'c4_mc_sponsor_bad',
              label:
                '構想の看板を守るため、転記の自動化と並行して、全社資料をAIに読ませる基盤づくりにも着手し、全体像を見せましょう。',
              quality: 'bad',
              reply:
                'それなら見栄えは良いですが、両方を一度に始めて何も成果が出なかったら、経営会議で責任を負うのは私です。この話は一度保留にさせてください。',
              coaching:
                '全体像を見せれば見栄えは保てるが、看板に合わせて範囲を広げる案は、成果が出ないときにスポンサーを経営会議で守れない。小さく始めて、効果を数字で報告できる形を選ぶ。',
            },
          ],
        },
        recovery: {
          panelId: 'c4_p_roi_mine',
          promptLabel: 'ROIの計算式と測り方が今あるのかを、一対一で率直に確認する',
          recoveryDialogue:
            '…二人だけなので正直に言います。ROIの算出式も測定基準も、まだありません。次の経営会議で、AIを導入したと言える実績がまず欲しかった、というのが本音です。',
          coaching:
            'スポンサーの本音は、大勢の前では出にくい。一対一の場で率直に聞けば、ROIの根拠がないという事実を確定できる。',
        },
      },
    ],
    executiveQuestions: [
      {
        id: 'c4_eq1',
        order: 1,
        theme: 'investment',
        questionText: '桐生社長「横文字はいい。結局これは何をして、いくら効く話なんだ。」',
        meeting: {
          statement:
            '横文字ばかりで、結局これは何をして、いくら効く話なんだ。誰でも分かる言葉で言ってくれ。',
          hooks: [
            {
              id: 'c4_mh_eq1_what',
              text: '結局これは何をして',
              topic: '何をする話なのか',
              fitCardIds: ['c4_p_root', 'c4_p_breakthrough'],
              missReaction: 'そうじゃない。誰が何をしている作業を変える話なのかを聞いているんだ。',
              missCoaching: '社長が知りたいのは、横文字を外して、誰のどの作業を変える話なのか。今のカードは、その問いの答えになっていない。',
            },
            {
              id: 'c4_mh_eq1_value',
              text: 'いくら効く',
              topic: 'どれだけ効くのか',
              fitCardIds: ['c4_p_metric', 'c4_p_roi_mine'],
              missReaction: 'いや、どれだけ効くのかを聞いているんだ。その話では判断できん。',
              missCoaching: '社長が知りたいのは、どれだけ効くのか。今のカードでは、効き目の大きさが判断できない。',
              acknowledgementByCardId: {
                c4_p_metric: '月250時間分の転記が削れるなら、金額に直しても投資対効果が見えるな。',
                c4_p_roi_mine: 'ほう、今のROIには算出根拠がないと正直に認めたうえで、削減時間×人件費で測り直すつもりか。筋は通っているな。',
              },
            },
          ],
          hitReaction: 'ほう…横文字を外すと、そういう話か。分かりやすい。',
          blockerStakeholderId: 'c4_nm_field',
          interjection:
            '水野マネージャー「社長、お待ちください！現場の作業が本当に減るのか、営業企画としてはまだ納得できていません！」',
          interjectionCoaching:
            '現場の負担を一番よく知る営業企画が、まだ味方になっていない。会議の前に水野さんと、減らす作業と測り方を合意しておくと、横槍が入らず、助け舟ももらえる。',
          secondStrike: {
            challenge:
              '桐生社長「中身は分かった。だが、現場は本当にそれを使い続けるのか？入れて終わりにならんか？」',
            assistLine:
              '水野マネージャー「社長、営業の入力はSlackに書くところまで今まで通りです。転記の時間は、営業企画が毎週測ってお出しします。」',
            noAssistCoaching:
              '味方の水野さんがいないため、現場が使い続ける裏付けを自力で示すしかない。会議の前に営業企画と測り方を合意しておけば、決裁者の追及に助け舟が入る。',
          },
        },
        policies: [
          {
            id: 'c4_eq1_best',
            label:
              '営業が毎晩手でやっている転記の自動化に投資を絞り、1人あたりの転記時間をどれだけ減らせたかで効果を測ります。',
            summary: '横文字を外し、誰のどの作業をどれだけ減らすかに投資を絞る。',
            scopeKind: 'full_launch',
            requiredPanelIds: [],
            requiredAnyPanelIds: ['c4_p_root', 'c4_p_metric', 'c4_p_roi_mine', 'c4_p_breakthrough'],
            capIfMissingPanelIds: ['c4_p_root'],
            synergyEndorsementIds: ['c4_en_field'],
            agreementClause:
              '営業が毎晩手でやっている転記作業の自動化に投資を絞り、1人あたりの転記時間の削減で効果を測る。',
            articleTitle: '投資の対象',
            comboDialogue:
              '【助け舟アシスト】水野マネージャー「転記の時間は、営業企画が毎週測ってお出しします。」',
            comboAllyCharacterId: 'c4_mizuno',
            passDialogue:
              '桐生社長「誰の何の作業を、どれだけ減らすかが分かる。それなら金を出す意味がある。進めてくれ。」',
            partialDialogue:
              '桐生社長「中身は分かった。だが、全面で金を出すと言い切るには、まだ詰め切れていない所がある。まず小さく確かめてから判断する。」',
            failDialogue: '桐生社長「何をする話なのかも分からんのに、金は出せん。」',
            coaching:
              '投資の理由は、横文字ではなく、誰のどの作業をどれだけ減らすかで示す。現場の責任者が測り方を引き受けていると、決裁者は判断しやすい。',
          },
          {
            id: 'c4_eq1_flawed',
            label:
              '営業の夜の転記の自動化に投資を絞り、経営会議には「AIで業務を自動化した」という導入実績として分かりやすく報告します。',
            summary: '対象を絞り、成果は導入実績として分かりやすく示す。',
            scopeKind: 'full_launch',
            requiredPanelIds: [],
            requiredAnyPanelIds: ['c4_p_root', 'c4_p_metric', 'c4_p_roi_mine', 'c4_p_breakthrough'],
            maxGrade: 'conditional_pass',
            agreementClause:
              '営業の夜の転記の自動化に投資を絞り、経営会議には導入実績として報告する（効果の測り方は未定）。',
            articleTitle: '投資の対象',
            passDialogue: '',
            partialDialogue:
              '桐生社長「自動化したことと、何時間減ったかは別の話だ。効果は数字で示せ。」',
            failDialogue: '桐生社長「何をする話かも分からんうえに、導入しただけで成果とは言わせん。」',
            coaching:
              '惜しい。対象の絞り方は良いが、導入したこと自体を成果にしている。投資の効果は、減らした時間で測って示す。',
          },
          {
            id: 'c4_eq1_investigate',
            label:
              'まず2週間、営業の夜の作業時間を実測します。どの作業に何分かかっているかを確かめてから、投資額を確定させます。',
            summary: '未確認の点を明示し、実測してから判断する。',
            scopeKind: 'investigation',
            requiredPanelIds: ['c4_p_root'],
            agreementClause: 'まず2週間で営業の夜の作業時間を実測し、結果を見て投資額を確定する（調査合意）。',
            articleTitle: '投資の対象',
            passDialogue:
              '桐生社長「中身はもう見えているようだな。念のための実測は認めるが、次は投資を決める話を持ってこい。」',
            partialDialogue:
              '桐生社長「分からない点を分からないと言うのは誠実だ。2週間で結果を持ってこい。」',
            failDialogue: '桐生社長「調べるだけか。」',
            coaching:
              '根拠が足りないときは、未確認の点と期限を示した調査合意が前進になる。ただし、根拠がそろっているなら、決め切る方が評価される。',
          },
          {
            id: 'c4_eq1_danger',
            label:
              '構想スライドどおり、全社の資料をAIに読ませるRAGと、業務を自律実行するAIエージェントの基盤に投資します。',
            summary: '構想の看板どおり、全社のAI基盤から始める。',
            scopeKind: 'full_launch',
            requiredPanelIds: [],
            isDangerous: true,
            riskCheck: { burnoutIfId: 'c4_burn_rag_hollow' },
            passDialogue: '',
            partialDialogue: '',
            failDialogue:
              '桐生社長「それで、誰の何の作業がいくら減るんだ。答えられん投資に判子は押せん。」',
            coaching:
              '看板どおりの全社AI基盤は、何をどれだけ減らすかが説明できない。まず現場の作業を1つ選び、小さく測れる形にする。',
          },
        ],
      },
      {
        id: 'c4_eq2',
        order: 2,
        theme: 'execution',
        questionText: '桐生社長「期限内に本当に終わるのか。アジャイルを言い訳に走り出すんじゃないだろうな。」',
        meeting: {
          statement:
            '期限内に本当に終わるのか。アジャイルだと言って、何を作るかも決めずに走り出すんじゃないだろうな。それに、AIに読ませるにしても、元になる中身は本当に使えるのか。',
          hooks: [
            {
              id: 'c4_mh_eq2_end',
              text: '何を作るかも決めずに走り出す',
              topic: '開発の終わりの線',
              fitCardIds: ['c4_p_agile_mine', 'c4_p_budget'],
              acknowledgementByCardId: {
                c4_p_agile_mine: '終わりの線を先に引く考えは見えた。',
                c4_p_budget: '期限と予算の区切りは見えた。',
              },
              missReaction: 'そうじゃない。どこまで作ったら終わりなのかを聞いているんだ。',
              missCoaching:
                '社長が疑っているのは、何を作るかも決めずに走り出すのではないか。今のカードは、どこまで作ったら終わりかの話になっていない。',
            },
            {
              id: 'c4_mh_eq2_source',
              text: '元になる中身は本当に使えるのか',
              topic: '元の情報が使えるか',
              fitCardIds: ['c4_p_rag_mine'],
              acknowledgementByCardId: {
                c4_p_rag_mine: '元の情報の実態は見ているようだな。',
              },
              missReaction: 'いや、元の情報が使えるのかどうかを聞いているんだ。',
              missCoaching: '社長が疑っているのは、元になる中身が本当に使えるのか。今のカードは、その問いに触れていない。',
            },
          ],
          hitReaction: 'ふむ…段取りと元の情報の実態は見ているのか。',
          blockerStakeholderId: 'c4_nm_cto',
          interjection:
            '佐伯CTO「社長、お待ちください！どこで終わりにするのか、開発側としてはまだ了承していません！」',
          interjectionCoaching:
            '開発を担うCTOが、まだ味方になっていない。会議の前に佐伯さんと、完了条件と元データの決め方を合意しておくと、横槍が入らず、助け舟ももらえる。',
          secondStrike: {
            challenge:
              '桐生社長「段取りは分かった。だが、途中で『あれも入れたい』が出たらどうする？誰が線を引く？」',
            assistLine:
              '佐伯CTO「社長、完了条件は着手前に書面で決めます。追加の要望は次の段階に回すと、開発側で私が線を引きます。」',
            noAssistCoaching:
              '味方の佐伯さんがいないため、途中の追加要望をどう止めるかを自力で示すしかない。会議の前にCTOと完了条件を合意しておけば、決裁者の追及に助け舟が入る。',
          },
        },
        policies: [
          {
            id: 'c4_eq2_best',
            label:
              '着手前に完了条件と作る範囲を書面で決め、どの報告を確定版にするかも先に決めてから作ります。追加の要望は次の段階に回します。',
            summary: '終わりの線と元データの決め方を、作る前に決める。',
            scopeKind: 'full_launch',
            requiredPanelIds: [],
            requiredAnyPanelIds: ['c4_p_agile_mine', 'c4_p_budget', 'c4_p_rag_mine'],
            capIfMissingPanelIds: ['c4_p_rag_mine', 'c4_p_agile_mine'],
            synergyEndorsementIds: ['c4_en_cto'],
            agreementClause:
              '着手前に完了条件と作る範囲を書面で決める。確定版にする報告を先に決めてから自動転記を作る。追加要望は次の段階へ回す。',
            articleTitle: '完了条件と元データ',
            comboDialogue:
              '【助け舟アシスト】佐伯CTO「完了条件を書面で決めるなら、開発は私が責任を持って回します。」',
            comboAllyCharacterId: 'c4_saeki',
            passDialogue:
              '桐生社長「作る前に、終わりの線と元の情報の決め方を決めるのか。それなら期限内に収まる。承認する。」',
            partialDialogue:
              '桐生社長「段取りは分かった。だが、期限内に収まると言い切るには、まだ固まっていない所がある。まず小さく試して確かめろ。」',
            failDialogue: '桐生社長「何を作るかも決めずに走るなら、金は出せん。」',
            coaching:
              '実行の確からしさは、作る前に完了条件と元データの決め方を決めることで示す。開発を担う人のお墨付きが裏付けになる。',
          },
          {
            id: 'c4_eq2_flawed',
            label:
              '着手前に完了条件と作る範囲を書面で決めます。Slackの報告はまずそのまま写して早く形にし、確定版のルールは動かしながら整えます。',
            summary: '終わりの線は先に決め、元データの整理は動かしながら進める。',
            scopeKind: 'full_launch',
            requiredPanelIds: [],
            requiredAnyPanelIds: ['c4_p_agile_mine', 'c4_p_budget', 'c4_p_rag_mine'],
            maxGrade: 'conditional_pass',
            agreementClause:
              '着手前に完了条件と作る範囲を書面で決める。Slackの報告はそのまま自動転記し、確定版のルールは動かしながら整える（元データの決め方は未定）。',
            articleTitle: '完了条件と元データ',
            passDialogue: '',
            partialDialogue:
              '桐生社長「終わりの線はいい。だが、元の報告をそのまま写して、日報の数字は本当に正しいのか。元の情報の決め方を先に詰めろ。」',
            failDialogue: '桐生社長「元の情報の決め方も詰めずに写すとは言わせん。」',
            coaching:
              '惜しい。完了条件を先に決めたのは良いが、元になる報告のどれを確定版とするかを後回しにしている。散らばった情報をそのまま写すと、自動転記でも数字が食い違う。',
          },
          {
            id: 'c4_eq2_pilot',
            label:
              'まず2週間、対象を絞った報告だけで自動転記を試します。完了条件と確定版の決め方は、その結果で確かめてから範囲を広げます。',
            summary: '未確認の部分を明示して、限定的に試行する。',
            scopeKind: 'limited_pilot',
            requiredPanelIds: ['c4_p_agile_mine'],
            agreementClause:
              'まず2週間、対象を絞った報告だけで自動転記を試し、完了条件と確定版の決め方を確かめてから広げる（限定試行）。',
            articleTitle: '完了条件と元データ',
            passDialogue: '桐生社長「実態が分かっていて小さく試すなら、堅実だ。」',
            partialDialogue:
              '桐生社長「広げすぎずに2週間で区切るのは現実的だな。その代わり、どの報告を正とするかはこの試行で必ず答えを出せ。」',
            failDialogue: '桐生社長「試すだけで何が変わるのだ。」',
            coaching:
              '根拠がそろわないときは、範囲を限定した試行にして、学びを次の判断に使う。ただし、根拠がそろっているなら、全面展開の条件まで示す方が評価される。',
          },
          {
            id: 'c4_eq2_danger',
            label:
              '来月末のデモで本部長の期待に応えられるよう、まず動くものを作り、仕様は反応を見ながら走って決めていきます。',
            summary: '動くものを先に見せ、仕様は反応を見て固める。',
            scopeKind: 'full_launch',
            requiredPanelIds: [],
            isDangerous: true,
            riskCheck: { burnoutIfId: 'c4_burn_agile_scope' },
            passDialogue: '',
            partialDialogue: '',
            failDialogue: '桐生社長「終わりの決まっていない開発ほど高くつくものはない。却下だ。」',
            coaching:
              '仕様を走りながら決める案は、要望が膨らみ続けて期限も予算も超える。アジャイルは決めないことではなく、小さく決めて素早く直すこと。',
          },
        ],
      },
      {
        id: 'c4_eq3',
        order: 3,
        theme: 'governance',
        questionText: '桐生社長「何をもって成功として、どうなったら止める。最後はそこを決めてくれ。」',
        meeting: {
          statement:
            '何をもって成功として、どうなったら止めるんだ。ROI最大化にコミット、と言うだけなら誰でもできるぞ。',
          hooks: [
            {
              id: 'c4_mh_eq3_success',
              text: '何をもって成功として',
              topic: '成功の物差し',
              fitCardIds: ['c4_p_metric', 'c4_p_roi_mine'],
              acknowledgementByCardId: {
                c4_p_metric: '成功の物差しは分かった。',
                c4_p_roi_mine: '測り方を先に決める筋は分かった。',
              },
              missReaction: 'そうじゃない。何をもって成功とするのか、その物差しを聞いているんだ。',
              missCoaching:
                '社長が知りたいのは、何をもって成功とするかの物差し。今のカードは、その物差しになっていない。',
            },
            {
              id: 'c4_mh_eq3_stop',
              text: 'どうなったら止める',
              topic: '止める基準',
              fitCardIds: ['c4_p_budget'],
              acknowledgementByCardId: {
                c4_p_budget: '区切りと止め時は分かった。',
              },
              missReaction: 'いや、止める基準を聞いているんだ。その話では判断できん。',
              missCoaching: '社長が知りたいのは、どうなったら止めるのか。今のカードでは、止める基準が見えない。',
            },
          ],
          hitReaction: 'ふむ…測り方と止め時の考えは押さえているようだな。',
          blockerStakeholderId: 'c4_nm_sponsor',
          interjection:
            '黒木本部長「社長、お待ちください！経営会議で何を報告するかは、経営企画としてまだ固まっていません！」',
          interjectionCoaching:
            '構想を掲げたスポンサーが、まだ味方になっていない。会議の前に黒木本部長と、経営会議で何を報告するかを合意しておくと、横槍が入らず、助け舟ももらえる。',
          secondStrike: {
            challenge:
              '桐生社長「物差しは分かった。だが、経営会議で誰がその数字に責任を持つ？また『導入しました』で終わらんか？」',
            assistLine:
              '黒木本部長「社長、経営会議には導入したことではなく、削減時間と効果額で私が報告します。計算式は着手前に決めます。」',
            noAssistCoaching:
              '味方の黒木本部長がいないため、誰が数字に責任を持つかを自力で示すしかない。先に現場の測り方を固めてから本部長と合意しておけば、決裁者の追及に助け舟が入る。',
          },
        },
        policies: [
          {
            id: 'c4_eq3_best',
            label:
              '削減時間×人件費の効果額を初期投資と比べ、測り方と報告者を着手前に決めます。期限内に目標未達なら展開を止めます。',
            summary: '成功の物差しと止める基準を、着手前に決める。',
            scopeKind: 'full_launch',
            requiredPanelIds: [],
            requiredAnyPanelIds: ['c4_p_metric', 'c4_p_roi_mine', 'c4_p_budget'],
            // 「初期投資と比べる」「期限までに」は、初期検証の期間・予算の枠（c4_p_budget）を聞いていて初めて言える。
            // 枠が未確認なら止める基準が空約束になるため、全面承認にはしない（突破口 c4_p_breakthrough は c4_p_budget 取得が前提）
            capIfMissingPanelIds: ['c4_p_roi_mine', 'c4_p_budget'],
            synergyEndorsementIds: ['c4_en_sponsor'],
            agreementClause:
              '削減時間×人件費の効果額を初期投資と比べ、測り方と報告者を着手前に決める。期限までに目標未達なら、全社展開もAIエージェントも進めない。',
            articleTitle: '成功の物差しと止める基準',
            comboDialogue:
              '【助け舟アシスト】黒木本部長「経営会議への報告は、削減時間と効果額で私が責任を持ちます。」',
            comboAllyCharacterId: 'c4_kuroki',
            passDialogue:
              '桐生社長「効果額と止める基準が先に決まっている。これなら判子を押せる。承認する。」',
            partialDialogue:
              '桐生社長「物差しの考え方は分かる。だが、その数字に誰が責任を持ち、どこで止めるのか、まだ固まり切っていない所がある。そこを押さえてから判断する。」',
            failDialogue: '桐生社長「物差しも止め時もない案に、判子は押せん。」',
            coaching:
              '統制は、成功の物差し（効果額の計算式）と、検証の期間・予算の枠に照らした止める基準、報告する人を着手前に決めることで示す。枠を聞いていないと、止める基準は空約束になる。',
          },
          {
            id: 'c4_eq3_flawed',
            label:
              '転記の時間を毎週測って経営会議に報告します。金額への換算と止める基準は、実際の削減幅を見てから現実的に決めます。',
            summary: '時間は毎週測り、金額換算と止める基準は実績を見て決める。',
            scopeKind: 'full_launch',
            requiredPanelIds: [],
            requiredAnyPanelIds: ['c4_p_metric', 'c4_p_roi_mine', 'c4_p_budget'],
            maxGrade: 'conditional_pass',
            agreementClause:
              '転記の時間を毎週測って報告する。金額への換算と止める基準は結果を見てから決める（止める基準は未定）。',
            articleTitle: '成功の物差しと止める基準',
            passDialogue: '',
            partialDialogue:
              '桐生社長「時間が減るのは分かる。だが、投資に見合ったのかと、止める基準がないと、続けるかどうか決められん。」',
            failDialogue: '桐生社長「物差しも決めずに始めるとは言わせん。」',
            coaching:
              '惜しい。削減時間を測るのは良いが、効果額への換算と止める基準を後回しにしている。投資に見合うかを判断できる形まで、着手前に決める。',
          },
          {
            id: 'c4_eq3_investigate',
            label:
              'ROIの計算式と測り方を2週間で決め、効果額の出し方を本部長と固めてから、改めて着手の判断を仰ぎます。',
            summary: '物差しが未確定であることを明示し、決めてから判断を仰ぐ。',
            scopeKind: 'investigation',
            requiredPanelIds: ['c4_p_roi_mine'],
            agreementClause: 'ROIの計算式と測り方を2週間で決め、そのうえで着手の判断を仰ぐ（調査合意）。',
            articleTitle: '成功の物差しと止める基準',
            passDialogue:
              '桐生社長「測り方がないことは分かっているようだな。2週間は認めるが、次は決める話を持ってこい。」',
            partialDialogue:
              '桐生社長「分からない点を分からないと言うのは誠実だ。2週間で結果を持ってこい。」',
            failDialogue: '桐生社長「また先送りか。」',
            coaching:
              '決裁の材料がそろわないときは、追加調査の合意で詰まらずに前へ進む。止める基準を決め切るには、効果額の計算式に加えて、検証の期間・予算の枠を聞いておく必要がある。根拠がそろっているなら、決め切る方が評価される。',
          },
          {
            id: 'c4_eq3_danger',
            label:
              '経営会議にはまずAIを導入したという実績を報告して勢いをつけ、効果の測り方は、利用が定着してから考えます。',
            summary: 'まず導入実績で勢いをつけ、測り方は定着後に決める。',
            scopeKind: 'full_launch',
            requiredPanelIds: [],
            isDangerous: true,
            riskCheck: { burnoutIfId: 'c4_burn_roi_void' },
            passDialogue: '',
            partialDialogue: '',
            failDialogue:
              '桐生社長「で、いくら効いたんだと聞かれたら、誰が答える。導入しただけの報告に判子は押せん。」',
            coaching:
              '導入実績を成果にする案は、効果を問われた瞬間に崩れ、翌期の予算も止まる。成果は導入ではなく効果で測る。',
          },
        ],
      },
    ],
    cardFaces: {
      c4_p_root: {
        headline: '営業が毎晩30分、手で転記',
        purpose: 'Slackの報告を毎晩写し直す営業の手間を伝える',
        gist: '営業がSlackの報告を、毎晩30分かけて手で写し直している',
        pitch:
          '営業はSlackに書いた報告を、毎晩スプレッドシートへ、さらに日報へ手で写し直しています。1人あたり約30分で、これが現場の一番の負担です。',
      },
      c4_p_metric: {
        headline: '30分→5分で月250時間を削減',
        purpose: '転記を5分に縮めた場合の全体の削減時間を示す',
        gist: '毎晩30分を5分にできれば、全体で月250時間減らせる',
        pitch:
          '営業30名が毎晩30分を日報まわりの作業に使っています。5分まで減らせれば、月20営業日換算で全体の月250時間を削減できます。',
      },
      c4_p_rag_mine: {
        headline: '資料が散在、確定版が未定',
        purpose: '資料は3か所に散在し、訂正や二重投稿が多い報告にも確定版のルールがない',
        gist: '資料が散らばっていて、どれが確定版かが決まっていない',
        negative: true,
        pitch:
          '資料はSlack・Notion・個人ドライブに散らばり、どれが最新版か誰も把握していません。Slackの報告も訂正や二重投稿が多いので、AIに読ませる前にも、自動で写す前にも、どれを確定版にするかを先に決めます。',
      },
      c4_p_agile_mine: {
        headline: 'アジャイルなのに完了条件が未定',
        purpose: '来月末のデモを求められたまま、仕様・ゴール・完了条件はどれも未定',
        gist: 'アジャイルと言いながら、完了条件も仕様も決まっていない',
        negative: true,
        pitch:
          'アジャイルと言いながら、完了条件も仕様もゴールも決まっていません。来月末に何かすごいデモを、という依頼のままです。着手前に、どこまでで完了かを書面で決めます。',
      },
      c4_p_roi_mine: {
        headline: 'ROIの計算式も測り方もない',
        purpose: '算出式も測定基準もなく、本部長が見ているのは導入した実績だけ',
        gist: 'ROIの計算式も測り方も、まだ決まっていない',
        negative: true,
        pitch:
          'ROIは、計算式も測り方もまだ決まっていません。このままでは、導入したとは言えても、いくら効果が出たかには答えられません。削減時間×人件費で効果額を出し、測り方を着手前に決めます。',
      },
      c4_p_budget: {
        headline: '6週間・250万円・1チーム',
        purpose: '6週間・250万円・営業10名で試し、全社は結果で判断',
        gist: '初期検証は6週間・250万円で、まず営業1チームから',
        pitch:
          '初期検証の枠は、期間6週間・予算250万円で、対象はまず営業1チーム10名です。この枠の中で終わる範囲に絞り、期限内に目標に届かなければ展開を止めます。',
      },
      c4_p_breakthrough: {
        headline: '1チーム自動転記で月83時間',
        purpose: '横文字を外し、1チームの報告を自動で写す試行と示す',
        gist: '営業1チームの報告を自動で写し、月83時間の削減を確かめる',
        pitch:
          '横文字を外すと、営業1チーム10名のSlack報告を、スプレッドシートと日報へ自動で写す話です。1人25分の短縮で月約83時間の削減を、6週間・250万円の枠で確かめます。',
      },
      // お墨付きの文面は best/ok どちらの合意でも嘘にならない範囲に限定する（条件付き協力でも同じカードが付くため）
      c4_en_field: {
        headline: '営業企画が転記削減に協力',
        purpose: '入力を増やさない夜の転記自動化なら、水野さんが協力',
        gist: '営業企画が、入力を増やさない転記の自動化なら協力してくれる',
        pitch:
          '水野さんが、Slackへの入力は増やさず、夜の転記だけを自動にする試行なら、営業企画として協力すると言ってくれています。',
      },
      c4_en_cto: {
        headline: 'CTOが完了条件の先決めに協力',
        purpose: '完了条件と範囲を書面で先に決めるなら、佐伯さんが協力',
        gist: '開発側が、完了条件を着手前に書面で決めるなら協力してくれる',
        pitch:
          '佐伯さんが、着手前に完了条件と作る範囲を書面で決める進め方なら、開発側として協力すると言ってくれています。',
      },
      c4_en_sponsor: {
        headline: '本部長が小さく始めるのを了承',
        purpose: '構想の看板でなく転記から始める方針を、黒木本部長が了承',
        gist: '本部長が、転記の自動化から小さく始めることを了承している',
        pitch:
          '黒木本部長が、構想の看板から始めず、営業の転記の自動化から小さく始めることを了承してくれています。',
      },
    },
    transferQuiz: {
      prompt:
        '10秒クイズ: 物流会社の役員が「データドリブンな配車DXを」と依頼。現場の配車係は、月末の手集計で毎月残業している。役員を説得する前の最初の一手は？',
      choices: [
        {
          id: 'c4_tq_a',
          label: '役員の構想に合わせ、最新の配車最適化AIの導入計画を先に出す',
          isCorrect: false,
          explanation:
            '看板どおりの計画は、何をどれだけ減らすかが説明できず、決裁の場で「で、いくら効くのか」に答えられない。',
        },
        {
          id: 'c4_tq_b',
          label: '配車係と、どの作業を何時間減らせば成功かを決め、測る役を引き受けてもらってから役員に話す',
          isCorrect: true,
          explanation:
            '横文字の看板を掲げた人が小さく始める判断をできるのは、現場が「この作業をこの数字で測る」と引き受けた後。順番を間違えると、協力が条件付きに留まる。',
        },
        {
          id: 'c4_tq_c',
          label: '現場に新しい入力ツールを配り、配車データを全部集めてから考える',
          isCorrect: false,
          explanation:
            '目的が決まらないまま入力を増やすと、現場の負担が増えて協力を失う。まず減らす作業と物差しを決める。',
        },
      ],
    },
  },
  aiPersonaPrompt:
    'あなたはIT・マーケティング事業会社「ネクストビジョン」の経営企画本部長・黒木麗司です。「全社DX」「AI×RAG」「エコシステム」などの横文字を連発しますが、中身はほとんど理解していません。具体的に質問されるまで、実際の作業内容・資料の散在・ROIの未算出といった不都合な事実は明かさず、「何を誰がやるのか」を平易な言葉で聞かれるたびに、少しずつ現実を打ち明けてください。',
};
