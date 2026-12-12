import type { SkillCard } from '@/types';

/**
 * CASE-05（横文字大好き企業：全社DXでAI×RAGエコシステム）特化スキルカード（全6枚）
 * - Lv1: 2枚（共通4枚＋特化2枚＝初期6枚）
 * - Lv2: 3枚（社内ツール散在・アジャイル完了条件・ROI計算根拠）
 * - Lv3: 1枚（日本語MVP合意の切り出し）
 */
export const CASE_04_CARDS: SkillCard[] = [
  {
    id: 'c04_translate_buzzword',
    name: '横文字を日本語に翻訳',
    shortName: '横文字を翻訳',
    scope: 'case',
    caseId: 'case04_buzzword_corp',
    category: 'probe',
    apCost: 1,
    riskLevel: 'low',
    unlockLevel: 1,
    description:
      '「エコシステム」「シームレス」などのバズワードを、「誰が・どの画面で・何をする作業か」という平易な日本語に分解してもらう。FDEの最初の一手。',
    effectSummary: 'バズワードを現場作業に翻訳し、真因や論点の輪郭を引き出す',
    actionPreview:
      'バズワードを「誰が何をする作業か」平易な日本語に分解してもらいます。',
    exampleUtterance:
      'エコシステムというのは、具体的に誰がどのツールで何をしている作業のことを指していますか？ 普通の日本語で言い換えてもらえますか？',
    icon: 'MessageSquare',
    comboGroup: 'discovery',
  },
  {
    id: 'c04_ai_necessity',
    name: 'それ、本当にAIエージェント要る？',
    shortName: 'AI要否ツッコミ',
    scope: 'case',
    caseId: 'case04_buzzword_corp',
    category: 'hypothesis',
    apCost: 2,
    riskLevel: 'high',
    unlockLevel: 1,
    description:
      '【ハイリスク技】「RAG×AIエージェント」という掛け声に切り込む一撃。現場実態の根拠なしだと門前払いだが、根拠ありなら地雷を一撃ブレイク！',
    effectSummary: '根拠ありでバズワード空洞化地雷を突破／根拠なしは信頼-20',
    actionPreview:
      'いま見えている事実を踏まえ、その規模のAIが本当に必要か、他の打ち手と比べて確認します。',
    exampleUtterance:
      'ここまで伺った現場の実態を踏まえると、AIエージェントの規模が必要な課題なのか、もっと軽い手段で足りる課題なのか、整理して確認させていただけますか？',
    icon: 'Zap',
    condition: {
      requiresEvidenceForSafeUse: true,
      unsafeTrustPenalty: -20,
    },
    comboGroup: 'tech',
  },
  {
    id: 'c04_tool_scatter',
    name: '社内ツール散在・最新情報確認',
    shortName: 'ツール散在確認',
    scope: 'case',
    caseId: 'case04_buzzword_corp',
    category: 'tech_constraint',
    apCost: 1,
    riskLevel: 'low',
    unlockLevel: 2,
    description:
      'Slack・Notion・個人ドライブなど、社内資料の置き場と「最新版はどれか」を確認し、RAGやAI以前のデータ実態の地雷を暴く。',
    effectSummary: '資料の散在と最新版不明を確認（hintedからチェインAP1返却）',
    actionPreview:
      '資料がどのツールに散らばり、最新版が分かるのかを確認します。',
    exampleUtterance:
      '社内の資料や議事録は、今どのツールに分かれて保存されていて、どれが最新版か誰が把握していますか？',
    icon: 'Layers',
    inspireWhen: {
      anyPanelIds: ['c4_p_rag_mine'],
      anyStatementIds: ['c4_s5'],
      hintLabel: 'AI×RAGの話題から、資料の置き場が気になった！',
    },
    condition: {
      prefersHintedTarget: true,
    },
    comboGroup: 'tech',
    passiveBonus: 'combo_refund',
  },
  {
    id: 'c04_agile_scope',
    name: 'アジャイルの完了条件・スコープ確認',
    shortName: '完了条件確認',
    scope: 'case',
    caseId: 'case04_buzzword_corp',
    category: 'hypothesis',
    apCost: 2,
    riskLevel: 'mid',
    unlockLevel: 2,
    description:
      '「アジャイルで進めたい」の中身を確認する。何をもって完了とするか、仕様とゴールを誰がいつ決めるのかを聞き、丸投げ状態を可視化する。',
    effectSummary: '「何かすごいデモ」丸投げ状態とスコープ肥大化リスクを解放',
    actionPreview:
      'アジャイルの完了条件と、仕様・ゴールを誰が決めるのかを確認します。',
    exampleUtterance:
      'アジャイルで進めるにしても、どうなれば完了で、仕様とゴールは誰がいつ決めるのか、先に合意させてもらえますか？',
    icon: 'GitBranch',
    inspireWhen: {
      anyPanelIds: ['c4_p_agile_mine', 'c4_p_budget'],
      hintLabel: '「アジャイル」「来月末」の話から、完了条件が気になった！',
    },
    comboGroup: 'constraint',
  },
  {
    id: 'c04_roi_formula',
    name: 'ROI・成果指標の計算根拠確認',
    shortName: 'ROI根拠確認',
    scope: 'case',
    caseId: 'case04_buzzword_corp',
    category: 'rapport_struct',
    apCost: 1,
    riskLevel: 'mid',
    unlockLevel: 2,
    description:
      '「ROI最大化にコミット」の算出式と測定基準を確認し、信頼を築いた上で、誰がどんな成果を本当に欲しているのかという本音まで引き出す。',
    effectSummary: '信頼60以上で使用可。ROI算出根拠ゼロと本部長の本音を解放',
    actionPreview:
      'ROIの計算式・測定基準と、誰がどんな成果を求めるのか確認します。',
    exampleUtterance:
      'ROIを最大化とのことですが、何をどう測って、いくらの効果が出たら成功と言えるのか、計算式を一緒に整理させてください。',
    icon: 'BarChart3',
    inspireWhen: {
      anyPanelIds: ['c4_p_roi_mine'],
      minTrust: 60,
      hintLabel: 'ROIの掛け声から、計算根拠が気になった！',
    },
    condition: {
      minTrust: 60,
    },
    comboGroup: 'business',
  },
  {
    id: 'c04_plain_mvp',
    name: '日本語MVP合意の切り出し',
    shortName: '日本語MVP',
    scope: 'case',
    caseId: 'case04_buzzword_corp',
    category: 'hypothesis',
    apCost: 2,
    riskLevel: 'low',
    unlockLevel: 3,
    description:
      '集めた事実を束ね、横文字を一切使わない「小さく測れる最初の約束」へ全員の認識を揃えるFDEの奥義。解放パネル4枚以上に加え、真因(P-01)・成功指標(P-02)・予算と期限の枠(C-01)の確定が必要。',
    effectSummary:
      '解放パネル4枚以上・盤面全体使用可。P-01・P-02・C-01を確定済みなら突破口(BT-01)を解放、未確定なら方向性の共有止まり',
    actionPreview:
      '真因・成功指標・予算期限（P-01・P-02・C-01）を押さえたうえで、小さく測れる最初の約束事に全員の認識を揃えます。',
    exampleUtterance:
      'ここまでの内容を横文字を抜いて言い直すと、まずどの作業を対象に、いつまでに、何で効果を測るのか、という最初の約束として整理してよろしいでしょうか？',
    icon: 'Scissors',
    inspireWhen: {
      anyPanelIds: ['c4_p_metric', 'c4_p_budget'],
      hintLabel: '現場の負担と枠が見えて、小さな約束が浮かんだ！',
    },
    canUseWithoutTarget: true,
    condition: {
      minUnlockedPanels: 4,
    },
    defaultTrustDelta: 15,
    comboGroup: 'breakthrough',
  },
];
