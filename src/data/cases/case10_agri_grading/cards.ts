import type { SkillCard } from '@/types';

/**
 * CASE-11（農協の選果場：画像による桃の等級判定＝AI外観検査）特化スキルカード（全6枚）
 * - 初期手札: 2枚（選果ラインの判定の流れ確認／精度の測り方の確認）
 * - ひらめき: 3枚（誤判定の影響の確認／全部AIで決める線引き／対象ライン・期間の絞り込み）
 * - 奥義: 1枚（最初の約束の切り出し）
 */
export const CASE_10_CARDS: SkillCard[] = [
  {
    id: 'c10_line_flow',
    name: '選果ラインの判定の流れ確認',
    shortName: '判定の流れ確認',
    scope: 'case',
    caseId: 'case10_agri_grading',
    category: 'probe',
    apCost: 1,
    riskLevel: 'low',
    unlockLevel: 1,
    description:
      '「検査員を減らしたい」という掛け声を、荷受けから箱詰めまでの間に、誰がどこで何を見て等級を決めているかの流れに分解してもらう。FDEの最初の一手。',
    effectSummary: '荷受けから箱詰めまでの判定の流れを確認し、真因の輪郭を引き出す',
    actionPreview:
      '荷受けから箱詰めまでの間に、誰がどこで何を見て等級を決めているのか、判定の流れを順番に確認します。',
    exampleUtterance:
      '桃が荷受けされてから箱に詰められるまでの間に、誰がどこで何を見て等級を決めているのか、流れに沿って教えていただけますか？',
    icon: 'Workflow',
    comboGroup: 'discovery',
  },
  {
    id: 'c10_eval_cond',
    name: '精度の測り方の確認',
    shortName: '精度の測り方',
    scope: 'case',
    caseId: 'case10_agri_grading',
    category: 'tech_constraint',
    apCost: 1,
    riskLevel: 'low',
    unlockLevel: 1,
    description:
      '「精度98%」という数字が、どんな果実・品種・時期・照明で、何を正解として測られたものかを確認し、本番の選果場で同じ数字が出る前提があるかを明らかにする。',
    effectSummary: '精度を測った果実・品種・時期・照明と、正解を誰が決めたかを確認する',
    actionPreview:
      '精度の数字が、どんな果実・品種・時期・照明の条件で、誰の判定を正解として測られたものかを確認します。',
    exampleUtterance:
      'その精度は、どの品種のどんな桃を、どんな照明で何玉撮って、誰の判定を正解として測った数字でしょうか？',
    icon: 'ScanSearch',
    comboGroup: 'tech',
  },
  {
    id: 'c10_grade_cost',
    name: '誤判定の影響の確認',
    shortName: '誤判定の影響',
    scope: 'case',
    caseId: 'case10_agri_grading',
    category: 'tech_constraint',
    apCost: 1,
    riskLevel: 'low',
    unlockLevel: 2,
    description:
      '等級を上に間違えた場合と下に間違えた場合で、誰にどんな影響が出るのかを分けて確認し、「何%当たるか」だけでは測れない誤りの重さを明らかにする。',
    effectSummary: '上の等級への誤りと下の等級への誤りで、影響を受ける相手と重さの違いを確認する',
    actionPreview:
      '等級を上に間違えた場合と下に間違えた場合で、誰にどんな影響が出るのかを分けて確認します。',
    exampleUtterance:
      '等級を間違えるとして、本当は優の桃を秀にしてしまった場合と、秀の桃を優にしてしまった場合とで、誰にどんな影響が出ますか？',
    icon: 'Scale',
    inspireWhen: {
      anyPanelIds: ['c10_p_root'],
      hintLabel: '迷う玉の話から、間違えたときの影響が気になった！',
    },
    comboGroup: 'ops',
  },
  {
    id: 'c10_full_auto',
    name: 'それ、全部AIで決めて大丈夫？',
    shortName: '全自動の線引き',
    scope: 'case',
    caseId: 'case10_agri_grading',
    category: 'hypothesis',
    apCost: 2,
    riskLevel: 'high',
    unlockLevel: 2,
    description:
      '【ハイリスク技】「等級判定を全部AIに」という構想に、どこまでをAIに任せ、どこから検査員が決めるのかの線引きを迫る一撃。現場実態の根拠なしだと門前払い、根拠ありなら同席者の本音と地雷の輪郭を引き出す。地雷の中身は、専門の確認カードで確かめてはじめて確定する。',
    effectSummary: '根拠ありで全自動化の地雷の輪郭と同席者の本音を引き出す／根拠なしは信頼-20',
    actionPreview:
      'いま見えている事実を踏まえ、AIに任せる範囲と、検査員が最終判断する範囲の線引きを確認します。',
    exampleUtterance:
      'ここまで伺った選果の実態を踏まえると、AIが自動で振り分ける範囲と、検査員が最終判断する範囲は、先に線引きした方がよいと思うのですが、いかがでしょうか？',
    icon: 'ShieldAlert',
    inspireWhen: {
      anyPanelIds: ['c10_p_eval_mine', 'c10_p_cost_mine'],
      hintLabel: '全部自動という言葉に、現場との温度差を感じた！',
    },
    condition: {
      requiresEvidenceForSafeUse: true,
      unsafeTrustPenalty: -20,
    },
    comboGroup: 'tech',
  },
  {
    id: 'c10_scope_line',
    name: '対象ライン・期間の絞り込み確認',
    shortName: 'ライン期間絞込',
    scope: 'case',
    caseId: 'case10_agri_grading',
    category: 'hypothesis',
    apCost: 1,
    riskLevel: 'mid',
    unlockLevel: 2,
    description:
      '最初に試す選果ラインの数と、シーズン中のどの期間で確かめるかを確認し、予算・期間の枠とセットで小さな範囲に絞り込む。',
    effectSummary: '初回検証のライン・期間と予算の枠を確認（hintedからチェインAP1返却）',
    actionPreview:
      '最初に試す選果ラインの数と、シーズン中のどの期間で確かめるか、予算・期間の枠を確認して範囲を絞り込みます。',
    exampleUtterance:
      '最初に試すのは何本のラインで、シーズン中のどの期間に、どの予算の枠で効果を確かめる想定でしょうか？',
    icon: 'Map',
    inspireWhen: {
      anyPanelIds: ['c10_p_root', 'c10_p_scope'],
      hintLabel: '判定の重さや検証の枠が見えて、対象範囲の絞り込みが気になった！',
    },
    condition: {
      prefersHintedTarget: true,
    },
    comboGroup: 'constraint',
    passiveBonus: 'combo_refund',
  },
  {
    id: 'c10_mvp_cut',
    name: '最初の約束の切り出し',
    shortName: '最初の約束',
    scope: 'case',
    caseId: 'case10_agri_grading',
    category: 'hypothesis',
    apCost: 2,
    riskLevel: 'low',
    unlockLevel: 3,
    description:
      '集めた事実を束ね、「全部AIで判定・検査員半減」を避けた「小さく測れる最初の約束」へ全員の認識を揃えるFDEの奥義。真因(P-01)・成功指標(P-02)・評価条件の前提(LM-01)・誤判定の重さ(LM-02)・予算と範囲の枠(C-01)の5枚の確定が必要。',
    effectSummary:
      '解放パネル4枚以上・盤面全体使用可。P-01・P-02・LM-01・LM-02・C-01を確定済みなら突破口(BT-01)を解放、未確定なら方向性の共有止まり',
    actionPreview:
      '真因・成功指標・評価条件の前提・誤判定の重さ・予算と範囲（P-01・P-02・LM-01・LM-02・C-01）を押さえたうえで、小さく測れる最初の約束事に全員の認識を揃えます。',
    exampleUtterance:
      'ここまでの内容を踏まえて、まず対象にするラインと期間、AIに任せる範囲と検査員が決める範囲、何で効果を測るのかを、最初の約束として整理してよろしいでしょうか？',
    icon: 'Scissors',
    inspireWhen: {
      anyPanelIds: ['c10_p_metric', 'c10_p_scope'],
      hintLabel: '現場の負担や検証の枠が見えてきて、小さな約束が浮かんだ！',
    },
    canUseWithoutTarget: true,
    condition: {
      minUnlockedPanels: 4,
    },
    defaultTrustDelta: 15,
    comboGroup: 'breakthrough',
  },
];
