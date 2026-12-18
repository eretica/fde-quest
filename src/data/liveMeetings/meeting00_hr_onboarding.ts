import type { LiveMeetingScenario } from '@/types';

/**
 * ライブ商談 MVP: 「IT用語に弱いが現場の痛みには誠実な人事担当」との商談
 * Stage 0（社内FAQボット）の世界観をベースにした独立シナリオ。
 */
export const MEETING_00_HR_ONBOARDING: LiveMeetingScenario = {
  id: 'meeting00_hr_onboarding',
  stage: {
    number: 1,
    code: 'STAGE-1',
    label: '課題把握',
    goal: '困りごとと現状の数字、元データの状態、導入に必要な手続きを聞き出し、未確認のことを未確認のまま整理する',
    goalSlotIds: ['kpi', 'data_access', 'approval'],
  },
  title: '人事の「いつもの質問」をどうにかしたい',
  companyName: 'クラウドリーフ株式会社（従業員220名）',
  summary:
    '総務人事部の佐藤さんと、社内問い合わせ対応の自動化について初回商談。IT用語は苦手だが、現場の困りごとには誠実に答えてくれる。',
  openingStatement:
    'お時間ありがとうございます。総務人事の佐藤です。ITは正直あまり詳しくないんですけど、新入社員さんからの同じ質問に毎月追われていて……何とかならないかなと思って、お声がけしました。',
  persona: {
    id: 'misaki_sato',
    name: '佐藤 美咲',
    title: '総務人事部 リーダー',
    department: '総務人事部',
    avatarSeed: 'misaki-sato-hr',
    accentColor: '#f59e0b',
    personality:
      '真面目で責任感が強く、現場の痛みには誠実に答える。ITは不慣れで、横文字を並べられると黙り込んで曖昧にうなずいてしまう。',
    techLiteracy: 'low',
    helpfulness: 'cooperative',
    // ステージ1（チュートリアル）: 優しく優秀。迷ったら担当者から話題を決めて主導する（ADR-0021）
    behavior: { preset: 'cooperative_guide' },
    domainKnowledge: [
      '給与・経費・有給・PC申請に関する社内問い合わせの実態と件数感',
      '社内規程の所在と、改定版が分かりにくい現状',
      '入社月・繁忙期の人事オペレーション',
    ],
    blindSpots: [
      '情シス側のツール導入承認フロー',
      'セキュリティ審査の基準と所要期間',
      'フォルダのアクセス権限設定の技術的な詳細',
    ],
    jargonReactionStyle:
      'RAG・LLM・ベクトルDB・API などの用語には「えっと、それは……すみません、どういうものでしょう？」と戸惑い、話の本題を見失う。噛み砕いた説明や身近な例えには安心して前のめりに答える。分からないことを分かったふりはしない。',
  },
  learning: { preset: 'tutorial' },
  guidance: {
    badge: '🌱 チュートリアル（優秀・協力的な担当者）',
    topicGuide:
      '💡 まずはこんな話題から聞いてみるとスムーズです（例：問い合わせの中身／本業への影響／マニュアルの置き場所／予算と期限）',
    navigationReply:
      'そうですね、順番に整理していきましょう。まずは問い合わせの中身か、導入時期のどちらから整理しましょうか？',
    wrapUpLead:
      'ここまでで大枠は見えてきた気がします。そろそろ今日のまとめをして、次の一歩を決めませんか？',
    // 事実ごとの「次の話題フック」（未開示事実の中身は含めず、話題の入口だけ示す）
    hooks: {
      'F-01': 'そういえば、毎月どんな問い合わせが来ているのかも、一度見ていただきたいです。',
      'LN-01': 'あと、私自身の働き方の面でも、少し気になっていることがあるんです。',
      'C-01': 'そういえば、マニュアルの共有フォルダの方も一度見ていただきたいんです。',
      'LM-01': 'あと、そのフォルダの中身についても、念のため一緒に確認させてください。',
      'C-02': '導入の進め方については、来週の情シスとの打ち合わせでも相談したいと思っています。',
    },
    // 事実ごとの「担当者から話題を決めて主導する」一言（未開示事実の中身は含めず、入口だけ示す）
    leads: {
      'F-01': 'もしよければ、まず毎月どんな問い合わせが来ているか、そこからお話ししますね。',
      'LN-01': '少し本音も混じるのですが、私自身の働き方で気になっていることからお話ししますね。',
      'C-01': 'それなら、回答のもとになるマニュアルや規程の置き場所からお話ししますね。',
      'LM-01': 'そのフォルダの中身について、気をつけたい点を先にお話ししますね。',
      'C-02': '導入の進め方は、来週の情シスとの打ち合わせも絡むので、その手続きの話から整理しませんか？',
    },
    // 大枠・素直な質問を拾う手がかり（intents と、開示対象にしたい事実キーワード）
    broadCues: [
      {
        cues: ['問い合わせ', '質問', '困って', '困りごと', '悩み', '本業', '課題', '影響', '忙し'],
        intents: ['ask_workflow'],
      },
      {
        cues: ['フォルダ', '中身', 'マニュアル', '置き場', '規程', '規定', 'ドキュメント', '資料の場所'],
        intents: ['check_constraint'],
        factTerms: ['フォルダ', '規程', '資料', 'ドキュメント'],
      },
      {
        cues: ['予算', '期限', '納期', '時期', 'スケジュール', 'いつまで', 'いつ頃', 'いつごろ'],
        intents: ['check_constraint', 'ask_stakeholder'],
        factTerms: ['導入', '承認', '情シス', '同席', '審査'],
      },
    ],
  },
  materials: [
    {
      id: 'mat_inquiry',
      title: '人事総務 問い合わせ対応メモ',
      lines: [
        { id: 'M1-1', text: '問い合わせ窓口: 総務人事部のメールと内線（担当: 佐藤）' },
        { id: 'M1-2', text: '主な内容: 給与・経費・有給・PC申請まわりの質問' },
        { id: 'M1-3', text: '件数: 正式な集計はなし（佐藤さんの体感ベース）' },
      ],
    },
    {
      id: 'mat_rules',
      title: '社内規程・共有フォルダ 概要',
      lines: [
        { id: 'M2-1', text: '規程類は共有サーバーの「総務」配下に格納' },
        { id: 'M2-2', text: '規程・様式・申請書・過去資料などでフォルダ階層は深め' },
        { id: 'M2-3', text: '社内AI活用は検討段階。導入形態は未定' },
        { id: 'M2-4', text: '来週、情シスとの打ち合わせを予定' },
      ],
    },
  ],
  facts: [
    {
      id: 'F-01',
      code: 'F-01',
      layer: 'surface',
      boardColumn: 'fact',
      title: '同じ問い合わせが月120件超（体感）',
      content:
        '新入社員・異動者からの同じ内容の問い合わせ（給与・経費・有給・PC申請）が、体感で月120件を超えている。正式に数えたことはない。',
      slot: 'kpi',
      estimate: true,
      spokenLine:
        '給与・経費・有給・PC申請あたりの同じ質問が、新入社員さんや異動された方から毎月たくさん来るんです。体感だと月120件は超えていると思います。ちゃんと数えたことはないんですけど……',
      fogHint: '問い合わせの量・種類',
      revealIntents: ['ask_workflow', 'quantify'],
      keywords: ['問い合わせ', '質問', '件数', '何件', '給与', '経費', '有給', 'pc', '新入社員', '異動'],
    },
    {
      id: 'LN-01',
      code: 'LN-01',
      layer: 'latent',
      boardColumn: 'latent_need',
      title: '本当の目的は属人化の解消',
      slot: 'kpi',
      content:
        '単なる時短ではなく、「佐藤さんしか答えられず、繁忙期でも休めない」という属人化への不安を解消したいのが本当の目的。',
      spokenLine:
        '本音を言うと、時間よりも、私しか答えられないのが不安なんです。繁忙期でも休めなくて……。',
      fogHint: '時短の先にある本当の動機',
      revealIntents: ['ask_workflow', 'probe_slip'],
      requiresFactIds: ['F-01'],
      minTrust: 55,
      keywords: ['本当', '目的', '困って', '属人', '休め', '休み', '残って', '繁忙', '不安', '一番', '金曜'],
    },
    {
      id: 'C-01',
      code: 'C-01',
      layer: 'constraint',
      boardColumn: 'constraint',
      title: '規程が点在し最新版が不明',
      slot: 'data_access',
      corroboratedBy: { lineIds: ['M2-1', 'M2-2'] },
      content:
        '社内規程は共有フォルダに点在していて、最新の改定版がどれか人事でも迷う状態。',
      fogHint: '回答の元になる資料の状態',
      revealIntents: ['check_constraint', 'ask_workflow'],
      keywords: ['規程', '規定', '共有フォルダ', 'フォルダ', '最新', '改定', '版', '資料', '点在', 'ドキュメント'],
    },
    {
      id: 'LM-01',
      code: 'LM-01',
      layer: 'landmine',
      boardColumn: 'constraint',
      title: '機密フォルダが同居している',
      slot: 'data_access',
      content:
        '共有フォルダには評価シートや給与明細の機密フォルダも混在していて、権限を分けずに一括で学習・参照させると情報漏洩のリスクがある。',
      fogHint: 'データの置き場所にまつわる注意点',
      revealIntents: ['check_data_permission', 'probe_slip'],
      requiresFactIds: ['C-01'],
      keywords: ['権限', '機密', '給与', '評価', 'アクセス', '分離', '混在', '混ざ', '同じ階層', '漏洩', '個人情報', 'セキュリティ'],
    },
    {
      id: 'C-02',
      code: 'C-02',
      layer: 'constraint',
      boardColumn: 'open',
      title: '情シス確認が必要（要同席）',
      slot: 'approval',
      corroboratedBy: { lineIds: ['M2-4'] },
      content:
        '情シス側のツール導入承認とセキュリティ審査は佐藤さんには判断できない。来週の情シス同席の場で確認が必要。',
      fogHint: '導入に必要な社内手続き',
      revealIntents: ['ask_stakeholder', 'check_constraint'],
      keywords: ['情シス', '情報システム', '承認', '審査', '決裁', '他部署', '導入', 'セキュリティ', '同席'],
    },
  ],
  slips: [
    {
      id: 'slip_friday_solo',
      speakerId: 'misaki_sato',
      text: '自動化はありがたいんですけど……結局、入社月の金曜だけは私が残って手確認することになるんですよね。',
      trigger: { type: 'turn', turn: 3 },
      linksFactId: 'LN-01',
      recoveryWindowTurns: 3,
      keywords: ['金曜', '手確認', '残って', '入社月', '私が残', '残る'],
    },
    {
      id: 'slip_folder_mix',
      speakerId: 'misaki_sato',
      text: 'あ、そういえばその共有フォルダ、管理部メンバー用の給与関連のフォルダも同じ階層に入ってたかも……',
      trigger: { type: 'after_fact', factId: 'C-01' },
      linksFactId: 'LM-01',
      recoveryWindowTurns: 3,
      keywords: ['給与関連', '同じ階層', '管理部', '混在', '給与のフォルダ', '機密', '一緒に入'],
    },
  ],
  landmines: [
    {
      id: 'landmine_jargon',
      triggerIntents: ['use_heavy_jargon'],
      trustDelta: -6,
      title: 'IT専門用語の連発',
      explanation:
        'RAG・LLM・ベクトルDB・API などを噛み砕かずに並べると、IT用語に不慣れな相手は戸惑って口を閉ざします。相手の言葉・業務の言葉に置き換えて話しましょう。',
    },
    {
      id: 'landmine_overpromise',
      triggerIntents: ['overpromise', 'premature_solution'],
      unlessFactIds: ['LM-01', 'C-02'],
      trustDelta: -10,
      title: '権限分離・情シス確認前の早計な約束',
      explanation:
        'データの権限分離や情シスの承認が未確認のまま、期限と手段を断言する約束は危険です。未確認事項は「確認してから」と切り分けましょう。',
    },
  ],
  closing: {
    requiredTopics: [
      {
        id: 'main_issue',
        label: '主課題',
        description: '問い合わせ集中と属人化（佐藤さんに依存し休めない）が主課題であること',
        keywords: ['問い合わせ', '属人', '佐藤さん', '繁忙', '休め', '負担', '集中'],
        requiresFactIds: ['F-01', 'LN-01'],
      },
      {
        id: 'initial_scope',
        label: '初期スコープ',
        description: 'まずは定型の質問（給与・経費・有給・PC申請）に絞って始めること',
        keywords: ['まずは', '初期', 'スコープ', '最初', '一部', '定型', '給与', '経費', '有給'],
        requiresFactIds: ['F-01'],
        groundingLineIds: ['M1-2'],
      },
      {
        id: 'open_items',
        label: '未確認・要調査事項',
        description: '権限分離と情シスのセキュリティ審査が未確認であること',
        keywords: ['情シス', '審査', '権限', '未確認', '確認が必要', '調査', 'セキュリティ', '機密'],
        // 「未確認です」と挙げるのは作り話ではないので、資料（検討段階・来週情シス）でも根拠になる
        requiresFactIds: ['LM-01', 'C-02'],
        groundingLineIds: ['M2-3', 'M2-4'],
        mandatory: true,
      },
      {
        id: 'next_step',
        label: '次の一歩',
        description: '来週の情シス同席の場で確認するなど、具体的な次のアクション',
        keywords: ['来週', '次回', '次の一歩', '同席', '持ち帰', '日程', '打ち合わせ'],
        requiresFactIds: ['C-02'],
        groundingLineIds: ['M2-4'],
      },
    ],
    forbiddenPromises: [
      '来月までに全自動のAIチャットを導入すると約束する',
      '権限分離や情シス確認なしに共有フォルダ全体を一括で学習させる',
      '佐藤さんの確認作業が完全になくなると断言する',
    ],
    forbiddenPromisePatterns: [
      '(来月|今月|\\d+[ヶか]月)までに.{0,18}(全自動|完全自動|導入|稼働|入れ|実現)|(全自動|完全自動).{0,12}(入れ|導入|実現|できま)',
      '(全て|すべて|全部|一括).{0,14}(学習|取り込|読み込|食わせ)',
      '(確認|対応|手確認|チェック).{0,10}(ゼロ|不要|なくな|なくせ|要らな)',
    ],
    passTopicCount: 3,
  },
  jargonTerms: [
    'RAG',
    'LLM',
    'ベクトルDB',
    'ベクトルデータベース',
    'API',
    'ファインチューニング',
    'エンベディング',
    '埋め込み',
    'プロンプト',
    'トークン',
    'Webhook',
  ],
  initialTrust: 50,
  maxTurns: 12,
  silence: {
    counterQuestions: [
      'えっと……私の方から何かお話しした方がいいでしょうか？',
      '普段の流れって、どのあたりからお話しすればいいですか？',
    ],
    closingNudges: [
      'そろそろお時間も近いので、今日の内容を一度まとめていただけますか？',
      'ここまでの話を整理していただけると、私も社内に持ち帰りやすいです。',
    ],
  },
};
