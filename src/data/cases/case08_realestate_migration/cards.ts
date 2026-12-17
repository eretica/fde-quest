import type { SkillCard } from '@/types';

/**
 * CASE-09（賃貸住宅管理：契約書・賃貸借台帳の移行と突合）特化スキルカード（全6枚）
 * - Lv1: 2枚（共通4枚＋特化2枚＝初期6枚）
 * - Lv2: 3枚（契約の型・例外の確認／読ませる前提の線引き／移行範囲の絞り込み）
 * - Lv3: 1枚（最初の約束の切り出し）
 */
export const CASE_08_CARDS: SkillCard[] = [
  {
    id: 'c08_task_flow',
    name: '更新・解約の手続きの流れ確認',
    shortName: '手続きの流れ',
    scope: 'case',
    caseId: 'case08_realestate_migration',
    category: 'probe',
    apCost: 1,
    riskLevel: 'low',
    unlockLevel: 1,
    description:
      '「台帳を新システムへ移すだけ」という掛け声を、更新や解約の手続きが1件来てから、更新料の請求や敷金の精算が終わるまでの現場作業の流れに分解してもらう。FDEの最初の一手。',
    effectSummary: '更新・解約の手続きを順に確認し、真因の輪郭を引き出す',
    actionPreview:
      '更新や解約の手続きが1件来てから、更新料の請求や敷金の精算が終わるまでの現場作業を順番に確認します。',
    exampleUtterance:
      '更新や解約の手続きが1件来たとき、現場では誰がどの順番で何を確認して、更新料の請求や敷金の精算まで進むのか、流れに沿って教えていただけますか？',
    icon: 'Workflow',
    comboGroup: 'discovery',
  },
  {
    id: 'c08_amend_history',
    name: '変更契約・覚書の保管実態確認',
    shortName: '覚書の保管確認',
    scope: 'case',
    caseId: 'case08_realestate_migration',
    category: 'tech_constraint',
    apCost: 1,
    riskLevel: 'low',
    unlockLevel: 1,
    description:
      '契約のあとに交わした更新契約や覚書（賃料改定・特約の追加・名義変更など）が、どこにどんな形で保管され、台帳にいつ反映されているかを確認し、「今の契約条件はどの書類で決まるのか」を明らかにする。',
    effectSummary: '変更契約・覚書の保管場所と形式、台帳への反映の実態を確認する',
    actionPreview:
      '契約後に交わした更新契約や覚書が、どこにどんな形で保管され、台帳にいつ反映されているかを確認します。',
    exampleUtterance:
      '最初の契約のあとに交わした更新契約や覚書は、どこにどんな形で保管されていて、台帳にはいつ、誰が反映していますか？',
    icon: 'History',
    comboGroup: 'tech',
  },
  {
    id: 'c08_contract_types',
    name: '契約の型と例外の確認',
    shortName: '契約の型確認',
    scope: 'case',
    caseId: 'case08_realestate_migration',
    category: 'tech_constraint',
    apCost: 1,
    riskLevel: 'low',
    unlockLevel: 2,
    description:
      '管理している契約が、すべて同じ型の「1部屋1契約」なのか、オーナーとの契約の形や更新の仕方、手書きの特約などで型の違う契約がどれくらいあるのか、そしてどの条件が有効かを誰が判断しているのかを確認する。',
    effectSummary: '契約の型の違いと例外の種類、有効な条件を判断している人を確認する',
    actionPreview:
      '契約の型が一律かどうか、型の違う契約や例外がどれくらいあり、有効な条件を誰が判断しているかを確認します。',
    exampleUtterance:
      '管理されている契約は、すべて同じ型の1部屋1契約でしょうか。型の違う契約や例外がどのくらいあって、どの条件が有効かは誰が判断していますか？',
    icon: 'GitBranch',
    inspireWhen: {
      anyPanelIds: ['c8_p_root'],
      hintLabel: '手続きの話から、契約ごとの形の違いが気になった！',
    },
    comboGroup: 'ops',
  },
  {
    id: 'c08_ai_premise',
    name: 'そのPDF、今の契約条件ですか？',
    shortName: '読ませる前提',
    scope: 'case',
    caseId: 'case08_realestate_migration',
    category: 'hypothesis',
    apCost: 2,
    riskLevel: 'high',
    unlockLevel: 2,
    description:
      '【ハイリスク技】「契約書をAIに読ませれば台帳移行は一発」という構想に、読ませる書類が今の契約条件を表しているのか、AIの読み取り結果を誰が確定するのかの線引きを迫る一撃。現場実態の根拠なしだと門前払い、根拠ありなら地雷を一撃ブレイク！',
    effectSummary: '根拠ありで一発移行の地雷を突破／根拠なしは信頼-20',
    actionPreview:
      'いま見えている事実を踏まえ、AIに読ませる書類が今の契約条件を表しているかと、読み取り結果を誰が確定するかの線引きを確認します。',
    exampleUtterance:
      'ここまで伺った現場の実態を踏まえると、AIに読ませる書類が今の条件を表しているのか、読み取った結果を誰が確定するのかを、先に決めた方がよいと思うのですが、いかがでしょうか？',
    icon: 'ShieldAlert',
    inspireWhen: {
      anyPanelIds: ['c8_p_amend_mine', 'c8_p_exception_mine'],
      hintLabel: '一発で移せるという言葉に、現場との温度差を感じた！',
    },
    condition: {
      requiresEvidenceForSafeUse: true,
      unsafeTrustPenalty: -20,
    },
    comboGroup: 'tech',
  },
  {
    id: 'c08_scope_pilot',
    name: '移行対象・切替時期の絞り込み確認',
    shortName: '移行範囲の絞込',
    scope: 'case',
    caseId: 'case08_realestate_migration',
    category: 'hypothesis',
    apCost: 1,
    riskLevel: 'mid',
    unlockLevel: 2,
    description:
      '最初に移す店舗・契約の数と、旧台帳を止める時期を確認し、全店一斉の切り替えで請求や精算を止めない小さな範囲に絞り込む。予算・期間の枠とセットで範囲を確定させる。',
    effectSummary: '最初に移す範囲と旧台帳の止め方、予算・期間の枠を確認（hintedからチェインAP1返却）',
    actionPreview:
      '最初に移す店舗と契約の数、旧台帳を止める時期、予算・期間の枠を確認して範囲を絞り込みます。',
    exampleUtterance:
      '最初に移すのはどの店舗の何件の契約で、旧台帳はいつまで動かしておけて、どの予算と期間の枠で確かめる想定でしょうか？',
    icon: 'Filter',
    inspireWhen: {
      anyPanelIds: ['c8_p_root', 'c8_p_scope'],
      hintLabel: '手続きの重さや移行の枠が見えて、範囲の絞り込みが気になった！',
    },
    condition: {
      prefersHintedTarget: true,
    },
    comboGroup: 'constraint',
    passiveBonus: 'combo_refund',
  },
  {
    id: 'c08_mvp_cut',
    name: '最初の約束の切り出し',
    shortName: '最初の約束',
    scope: 'case',
    caseId: 'case08_realestate_migration',
    category: 'hypothesis',
    apCost: 2,
    riskLevel: 'low',
    unlockLevel: 3,
    description:
      '集めた事実を束ね、「AIで一発移行」を避けた「小さく測れる最初の約束」へ全員の認識を揃えるFDEの奥義。真因(P-01)・成功指標(P-02)・変更履歴の前提(LM-01)・契約の型の前提(LM-02)・予算と範囲の枠(C-01)の5枚の確定が必要。',
    effectSummary:
      '解放パネル4枚以上・盤面全体使用可。P-01・P-02・LM-01・LM-02・C-01を確定済みなら突破口(BT-01)を解放、未確定なら方向性の共有止まり',
    actionPreview:
      '真因・成功指標・変更履歴と契約の型の前提・予算と範囲（P-01・P-02・LM-01・LM-02・C-01）を押さえたうえで、小さく測れる最初の約束事に全員の認識を揃えます。',
    exampleUtterance:
      'ここまでの内容を踏まえて、まず対象にする店舗と契約、AIに読ませる書類、人が確定する範囲、何で効果を測るのかを、最初の約束として整理してよろしいでしょうか？',
    icon: 'Scissors',
    inspireWhen: {
      anyPanelIds: ['c8_p_metric', 'c8_p_scope'],
      hintLabel: '現場の負担や移行の枠が見えてきて、小さな約束が浮かんだ！',
    },
    canUseWithoutTarget: true,
    condition: {
      minUnlockedPanels: 4,
    },
    defaultTrustDelta: 15,
    comboGroup: 'breakthrough',
  },
];
