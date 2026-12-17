import type { SkillCard } from '@/types';

/**
 * CASE-10（MVNO：請求データの照合・チェック）特化スキルカード（全6枚）
 * - Lv1: 2枚（共通4枚＋特化2枚＝初期6枚）
 * - Lv2: 3枚（修正記録と承認の確認／AIが自動で直す線引き／対象ブランドと期間の絞り込み）
 * - Lv3: 1枚（最初の約束の切り出し）
 */
export const CASE_09_CARDS: SkillCard[] = [
  {
    id: 'c09_diff_breakdown',
    name: '請求差異の内訳確認',
    shortName: '差異の内訳',
    scope: 'case',
    caseId: 'case09_telecom_billing',
    category: 'probe',
    apCost: 1,
    riskLevel: 'low',
    unlockLevel: 1,
    description:
      '「照合に追われている」という声を、毎月どれだけの差異が出て、それぞれどんな原因で、誰がどう調べているのかに分解してもらう。FDEの最初の一手。',
    effectSummary: '差異の件数と原因の型、調べ方を確認し、真因の輪郭を引き出す',
    actionPreview:
      '毎月の請求差異が何件出て、どんな原因に分かれ、誰がどうやって調べているのかを確認します。',
    exampleUtterance:
      '締めのたびに出る差異は、毎月どのくらいの件数で、どんな原因のものが多く、誰がどうやって調べていますか？',
    icon: 'ListChecks',
    comboGroup: 'discovery',
  },
  {
    id: 'c09_cdr_flow',
    name: '明細データの流れ確認',
    shortName: '明細の流れ',
    scope: 'case',
    caseId: 'case09_telecom_billing',
    category: 'tech_constraint',
    apCost: 1,
    riskLevel: 'low',
    unlockLevel: 1,
    description:
      'キャリアから通信明細（CDR）がどんな頻度・単位で届き、料金システムにどう取り込まれるのか、障害などのあとに届き方が変わるとどう扱われるのかを確認し、照合の前提になるデータの流れを明らかにする。',
    effectSummary: '明細の届き方と取り込み方、障害のあとの扱いを確認する',
    actionPreview:
      'キャリアからの通信明細がどんな単位で届き、料金システムにどう取り込まれ、障害などのあとに届き方が変わったときにどう扱われるかを確認します。',
    exampleUtterance:
      'キャリアからの通信明細は、どんな単位と頻度で届いて、料金システムにはどう取り込まれていますか？ 障害などのあとに、届き方が変わることはありますか？',
    icon: 'Database',
    comboGroup: 'tech',
  },
  {
    id: 'c09_audit_trail',
    name: '修正記録と承認の確認',
    shortName: '修正の記録',
    scope: 'case',
    caseId: 'case09_telecom_billing',
    category: 'tech_constraint',
    apCost: 1,
    riskLevel: 'low',
    unlockLevel: 2,
    description:
      '請求額を直すとき、誰が承認し、元の値・直した人・日時・理由をどこに残しているか、締めのあとに誤りが見つかったときはどう扱うかを確認し、自動修正の前提になる統制のルールを探る。',
    effectSummary: '修正の承認者と記録の残し方、締め後の扱いを確認する',
    actionPreview:
      '請求額を直すときに誰が承認し、何をどこに記録しているか、締めのあとの誤りをどう扱うかを確認します。',
    exampleUtterance:
      '請求額を直すときは、誰が承認して、元の値や直した理由をどこに残していますか？ 締めたあとに誤りが見つかった場合は、どう扱っていますか？',
    icon: 'History',
    inspireWhen: {
      anyPanelIds: ['c9_p_root'],
      hintLabel: '差異の調べ方を聞いて、直したあとの記録の残し方が気になった！',
    },
    comboGroup: 'governance',
  },
  {
    id: 'c09_full_auto',
    name: 'それ、AIが自動で直して大丈夫？',
    shortName: '自動修正の線引き',
    scope: 'case',
    caseId: 'case09_telecom_billing',
    category: 'hypothesis',
    apCost: 2,
    riskLevel: 'high',
    unlockLevel: 2,
    description:
      '【ハイリスク技】「照合も修正もAIで全自動」という構想に、AIに任せる範囲と、人が確かめて確定させる範囲の線引きを迫る一撃。現場実態の根拠なしだと門前払い、根拠ありなら地雷を一撃ブレイク！',
    effectSummary: '根拠ありで自動修正の地雷を突破／根拠なしは信頼-20',
    actionPreview:
      'いま見えている事実を踏まえ、AIに任せる範囲と、人が確かめて請求額を確定させる範囲の線引きを確認します。',
    exampleUtterance:
      'ここまで伺った実態を踏まえると、AIが自動で行う範囲と、人が確かめて請求額を確定させる範囲は、先に線引きした方がよいと思うのですが、いかがでしょうか？',
    icon: 'ShieldAlert',
    inspireWhen: {
      anyPanelIds: ['c9_p_resend_mine', 'c9_p_audit_mine'],
      hintLabel: '「AIが自動で直す」という言葉に、現場との温度差を感じた！',
    },
    condition: {
      requiresEvidenceForSafeUse: true,
      unsafeTrustPenalty: -20,
    },
    comboGroup: 'tech',
  },
  {
    id: 'c09_scope_brand',
    name: '対象ブランド・期間の絞り込み確認',
    shortName: '対象の絞込',
    scope: 'case',
    caseId: 'case09_telecom_billing',
    category: 'hypothesis',
    apCost: 1,
    riskLevel: 'mid',
    unlockLevel: 2,
    description:
      '最初に試すブランド・回線数と、何回の締めで効果を確かめるかを確認し、全ブランド一斉の切り替えで締めを止めない小さな範囲に絞り込む。予算・期間の枠とセットで範囲を確定させる。',
    effectSummary: '初回検証のブランド・回線数と枠を確認（hintedからチェインAP1返却）',
    actionPreview:
      '最初に試すブランドと回線数、何回の締めで確かめるかと、予算・期間の枠を確認して範囲を絞り込みます。',
    exampleUtterance:
      '最初に試すのはどのブランドの何回線くらいで、何回分の締めを使って、どの予算と期間の枠で効果を確かめる想定でしょうか？',
    icon: 'Filter',
    inspireWhen: {
      anyPanelIds: ['c9_p_root', 'c9_p_scope'],
      hintLabel: '差異の中身や検証の枠が見えて、対象範囲の絞り込みが気になった！',
    },
    condition: {
      prefersHintedTarget: true,
    },
    comboGroup: 'constraint',
    passiveBonus: 'combo_refund',
  },
  {
    id: 'c09_mvp_cut',
    name: '最初の約束の切り出し',
    shortName: '最初の約束',
    scope: 'case',
    caseId: 'case09_telecom_billing',
    category: 'hypothesis',
    apCost: 2,
    riskLevel: 'low',
    unlockLevel: 3,
    description:
      '集めた事実を束ね、「AIが自動で直す」を避けた「小さく測れる最初の約束」へ全員の認識を揃えるFDEの奥義。真因(P-01)・成功指標(P-02)・再送の前提(LM-01)・修正記録の前提(LM-02)・予算と範囲の枠(C-01)の5枚の確定が必要。',
    effectSummary:
      '解放パネル4枚以上・盤面全体使用可。P-01・P-02・LM-01・LM-02・C-01を確定済みなら突破口(BT-01)を解放、未確定なら方向性の共有止まり',
    actionPreview:
      '真因・成功指標・再送と修正記録の前提・予算と範囲（P-01・P-02・LM-01・LM-02・C-01）を押さえたうえで、小さく測れる最初の約束事に全員の認識を揃えます。',
    exampleUtterance:
      'ここまでの内容を踏まえて、まず対象にするブランド、取り込みと照合の進め方、人が確かめて確定させる範囲、何で効果を測るのかを、最初の約束として整理してよろしいでしょうか？',
    icon: 'Scissors',
    inspireWhen: {
      anyPanelIds: ['c9_p_metric', 'c9_p_scope'],
      hintLabel: '締めの負担や検証の枠が見えてきて、小さな約束が浮かんだ！',
    },
    canUseWithoutTarget: true,
    condition: {
      minUnlockedPanels: 4,
    },
    defaultTrustDelta: 15,
    comboGroup: 'breakthrough',
  },
];
