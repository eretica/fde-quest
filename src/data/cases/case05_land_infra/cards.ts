import type { SkillCard } from '@/types';

/**
 * CASE-06（陸上インフラ：高速道路・橋梁の老朽化点検＆保全DX）特化スキルカード（全6枚）
 * - Lv1: 2枚（共通4枚＋特化2枚＝初期6枚）
 * - Lv2: 3枚（現場の通信・飛行条件／法定基準と責任分界／過去履歴の保管状況）
 * - Lv3: 1枚（HITL支援MVP合意の切り出し）
 */
export const CASE_05_CARDS: SkillCard[] = [
  {
    id: 'c05_inspection_flow',
    name: '点検から調書までの流れを聞く',
    shortName: '点検〜調書',
    scope: 'case',
    caseId: 'case05_land_infra',
    category: 'probe',
    apCost: 1,
    riskLevel: 'low',
    unlockLevel: 1,
    description:
      '『全自動化』の中身を、点検員が現場に出てから調書を提出するまでの作業の順番に分解してもらう。どの工程に一番時間がかかっているかを掴むFDEの最初の一手。',
    effectSummary: '点検工程を順番に聞き出し、一番重い作業（真因）の輪郭を引き出す',
    actionPreview:
      '点検員が現場に出てから調書を出すまでの作業を、順番に確認します。',
    exampleUtterance:
      '全自動化とのことですが、点検員の方が現場に出てから調書を提出するまで、どんな順番で何の作業をされているのか、教えていただけますか？',
    icon: 'Workflow',
    comboGroup: 'discovery',
  },
  {
    id: 'c05_ai_alone',
    name: 'それ、AI単独で判定して大丈夫？',
    shortName: 'AI単独判定確認',
    scope: 'case',
    caseId: 'case05_land_infra',
    category: 'hypothesis',
    apCost: 2,
    riskLevel: 'high',
    unlockLevel: 1,
    description:
      '【ハイリスク技】「点検員の確認なしでAIが判定」という構想に切り込む一撃。現場実態の根拠なしだと門前払いだが、根拠ありなら安全責任の地雷に迫れる。',
    effectSummary: '根拠ありでAI単独判定の危うさに切り込む／根拠なしは信頼-20',
    actionPreview:
      'いま見えている現場の事実を踏まえ、AIだけで判定を完結させて良いのかを確認します。',
    exampleUtterance:
      'ここまで伺った現場の実態を踏まえると、AIの判定だけで点検結果を出す形が成り立つのか、点検員の確認が必要な部分はどこか、整理して確認させていただけますか？',
    icon: 'ShieldAlert',
    condition: {
      requiresEvidenceForSafeUse: true,
      unsafeTrustPenalty: -20,
    },
    comboGroup: 'compliance',
  },
  {
    id: 'c05_site_conditions',
    name: '現場の通信・飛行条件を確認',
    shortName: '通信・飛行条件',
    scope: 'case',
    caseId: 'case05_land_infra',
    category: 'tech_constraint',
    apCost: 1,
    riskLevel: 'low',
    unlockLevel: 2,
    description:
      '山間部の橋やトンネルの中で、モバイル通信が入るか、ドローンを飛ばせる時間や天候の条件はどうかを確認し、現場でクラウドAIが動くかの実態を暴く。',
    effectSummary: '圏外・交通規制・強風など現場条件を確認（hintedからチェインAP1返却）',
    actionPreview:
      '山間部の橋やトンネルで、通信が入るかとドローンを飛ばせる条件を確認します。',
    exampleUtterance:
      '山間部の橋やトンネルの中では、携帯の電波は入りますか？ ドローンを飛ばせる時間帯や天候の条件も教えてください。',
    icon: 'Radar',
    inspireWhen: {
      anyPanelIds: ['c5_p_offline'],
      anyStatementIds: ['c5_s5'],
      hintLabel: 'ドローンとAIの話から、現場の電波と飛行条件が気になった！',
    },
    condition: {
      prefersHintedTarget: true,
    },
    comboGroup: 'tech',
    passiveBonus: 'combo_refund',
  },
  {
    id: 'c05_legal_standard',
    name: '法定点検の基準と責任分界を確認',
    shortName: '法定基準・責任',
    scope: 'case',
    caseId: 'case05_land_infra',
    category: 'tech_constraint',
    apCost: 2,
    riskLevel: 'mid',
    unlockLevel: 2,
    description:
      '国交省の法定点検基準（近接目視・5年に1度）でAIの診断結果がどこまで認められるか、見逃したときの責任を誰が負うのかを確認し、責任分界の地雷を暴く。',
    effectSummary: 'AI単独では法定点検を代替できない事実と責任分界の未整理を解放',
    actionPreview:
      '法定点検の基準でAIの結果がどこまで認められるか、責任の所在を確認します。',
    exampleUtterance:
      '法定点検の基準の上で、AIの診断結果はどこまで点検結果として扱えるのでしょうか？ 見逃しがあった場合の責任の所在も教えてください。',
    icon: 'Scale',
    inspireWhen: {
      anyPanelIds: ['c5_p_hitl'],
      anyStatementIds: ['c5_s6'],
      hintLabel: 'AIの判定の話から、法定基準と責任の所在が気になった！',
    },
    comboGroup: 'compliance',
  },
  {
    id: 'c05_legacy_records',
    name: '過去の点検履歴の保管状況を確認',
    shortName: '過去履歴確認',
    scope: 'case',
    caseId: 'case05_land_infra',
    category: 'tech_constraint',
    apCost: 1,
    riskLevel: 'low',
    unlockLevel: 2,
    description:
      '過去の点検履歴（台帳・図面・調書）が、紙とデジタルのどちらで、どこに保管されているかを確認し、データ活用の前提となる制約を明らかにする。',
    effectSummary: '過去履歴の保管形態を確認し、予算・期限の枠と合わせて制約を確定',
    actionPreview:
      '過去の点検履歴が紙かデジタルか、どこに保管されているかを確認します。',
    exampleUtterance:
      '過去の点検履歴や図面は、今どんな形で、どこに保管されていますか？ 検索できる状態になっているのは、どのくらいですか？',
    icon: 'History',
    inspireWhen: {
      anyPanelIds: ['c5_p_budget'],
      hintLabel: '今年度の枠の話から、過去の履歴データの状態が気になった！',
    },
    condition: {
      prefersHintedTarget: true,
    },
    comboGroup: 'constraint',
  },
  {
    id: 'c05_hitl_mvp',
    name: 'HITL支援MVP合意の切り出し',
    shortName: '支援MVP合意',
    scope: 'case',
    caseId: 'case05_land_infra',
    category: 'hypothesis',
    apCost: 2,
    riskLevel: 'low',
    unlockLevel: 3,
    description:
      '集めた事実を束ね、AIに最終判定を任せず、点検員の確認を前提にした「小さく測れる最初の約束」へ全員の認識を揃えるFDEの奥義。解放パネル4枚以上に加え、真因(P-01)・現場条件(LM-01)・法定基準(LM-02)・予算期限の枠(C-01)の確定が必要。',
    effectSummary:
      '解放パネル4枚以上・盤面全体使用可。P-01・LM-01・LM-02・C-01を確定済みなら突破口(BT-01)を解放、未確定なら方向性の共有止まり',
    actionPreview:
      '真因・現場条件・法定基準・予算期限（P-01・LM-01・LM-02・C-01）を押さえたうえで、点検員の確認を前提にした最初の約束事に全員の認識を揃えます。',
    exampleUtterance:
      'ここまでの内容を整理すると、AIには最終判定を任せず、まずは点検員の内業を支援するところから、今年度の枠で試して効果を測る、という最初の約束として合意してよろしいでしょうか？',
    icon: 'Scissors',
    inspireWhen: {
      anyPanelIds: ['c5_p_metric', 'c5_p_budget'],
      hintLabel: '現場の負担や今年度の枠が見えてきて、小さな約束が浮かんだ！',
    },
    canUseWithoutTarget: true,
    condition: {
      minUnlockedPanels: 4,
    },
    defaultTrustDelta: 15,
    comboGroup: 'breakthrough',
  },
];
