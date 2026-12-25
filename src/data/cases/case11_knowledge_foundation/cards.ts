import type { SkillCard } from '@/types';

/**
 * CASE-12（B2B SaaS・CS／導入支援：「とりあえずナレッジを貯めたい」の出口とフォーマット設計）特化スキルカード（全6枚）
 * - 初期手札: 2枚（対応から相談までの流れ確認／既存メモ・記録の実態確認）
 * - ひらめき: 3枚（書く型・更新オーナーの確認／箱だけ先に入れて本当に使われます？／対象トピック・検証期間の絞り込み）
 * - 奥義: 1枚（最初の約束の切り出し）
 */
export const CASE_11_CARDS: SkillCard[] = [
  {
    id: 'c11_support_flow',
    name: '対応から相談までの流れ確認',
    shortName: '対応の流れ確認',
    scope: 'case',
    caseId: 'case11_knowledge_foundation',
    category: 'probe',
    apCost: 1,
    riskLevel: 'low',
    unlockLevel: 1,
    asksSlot: 'workflow',
    description:
      '「とりあえずナレッジを貯めたい」という掛け声を、問い合わせが1件来てから新人が調べて回答し、詰まったときにベテランへ聞き直すまでの現場の流れに分解してもらう。FDEの最初の一手。',
    effectSummary: '問い合わせ対応から聞き直しまでの流れを確認し、真因の輪郭を引き出す',
    actionPreview:
      '問い合わせが1件来てから、どこを調べて誰に聞き直して回答しているのか、現場の手順を順番に確認します。',
    exampleUtterance:
      '顧客から問い合わせが1件来たとき、現場の担当者はどこを探して、どうベテランに相談して回答まで進めているのか、流れに沿って教えていただけますか？',
    icon: 'Workflow',
    comboGroup: 'discovery',
  },
  {
    id: 'c11_existing_records',
    name: '既存メモ・記録の実態確認',
    shortName: '既存記録の確認',
    scope: 'case',
    caseId: 'case11_knowledge_foundation',
    category: 'tech_constraint',
    apCost: 1,
    riskLevel: 'low',
    unlockLevel: 1,
    asksSlot: 'quality_data',
    description:
      'いま手元にある対応履歴・チャット・個人メモが、どこにどんな粒度で残っていて、なぜ今まで社内に溜まらなかったのかを確認し、「そのままAIに入れられる状態か」を明らかにする。',
    effectSummary: '既存メモやチャット履歴の粒度・散在と、過去に溜まらなかった実態を確認する',
    actionPreview:
      '今ある問い合わせ履歴やメモがどこにどんな形で残っていて、なぜ今まで整理されなかったのかを確認します。',
    exampleUtterance:
      'いま残っている対応履歴や手順メモは、どのツールにどんな書き方で置いてあって、過去にまとめようとしたときはどこで止まってしまったのでしょうか？',
    icon: 'FileSearch',
    comboGroup: 'tech',
  },
  {
    id: 'c11_format_owner',
    name: '書く型・更新オーナーの確認',
    shortName: '型と更新体制',
    scope: 'case',
    caseId: 'case11_knowledge_foundation',
    category: 'tech_constraint',
    apCost: 1,
    riskLevel: 'low',
    unlockLevel: 2,
    asksSlot: 'governance',
    description:
      'これからナレッジを育てていくための最小フォーマット（何を書けば1件として使えるか）、顧客個別の特約や古い仕様を混ぜない線引き、そして誰がいつ最新に保つのか（更新オーナー）を確認する。',
    effectSummary: 'ナレッジの最小フォーマット・顧客個別情報の除外・更新オーナーの体制を確認する',
    actionPreview:
      'これから貯めるナレッジの必須項目（型）と、顧客個別の情報や古い仕様を混ぜない更新ルールを確認します。',
    exampleUtterance:
      'これからナレッジを貯めていくとして、1件あたり何の項目を揃えて書き、顧客ごとの個別条件や古くなった手順は誰がいつ見直す想定でしょうか？',
    icon: 'ClipboardList',
    inspireWhen: {
      anyPanelIds: ['c11_p_root'],
      hintLabel: '記録が止まった話から、書く型と更新体制が気になった！',
    },
    comboGroup: 'ops',
  },
  {
    id: 'c11_box_first_check',
    name: '箱だけ先に入れて本当に使われます？',
    shortName: '出口なき収集',
    scope: 'case',
    caseId: 'case11_knowledge_foundation',
    category: 'hypothesis',
    apCost: 2,
    riskLevel: 'high',
    unlockLevel: 2,
    asksSlot: 'scope_auto',
    description:
      '【ハイリスク技】「まずAIの箱を入れて自由に貯め、使い道はあとで考える」という構想に、出口（使う場面）とフォーマットを先に決めないと再び空の箱になるリスクを迫る一撃。根拠なしだと門前払い、根拠ありなら地雷を突破！',
    effectSummary: '根拠ありで「箱先行・出口不在」の地雷を突破／根拠なしは信頼-20',
    actionPreview:
      'いま見えている現場の事実を踏まえ、出口と書く型を決めずに箱だけ先に入れて定着するのかを確認します。',
    exampleUtterance:
      'ここまで伺った現場の実態を踏まえると、誰がいつ使うかの出口と書く型を決めないまま基盤だけ先に入れても、また更新が止まってしまわないでしょうか？',
    icon: 'ShieldAlert',
    inspireWhen: {
      anyPanelIds: ['c11_p_format_mine', 'c11_p_leak_mine'],
      hintLabel: 'とりあえず貯めるという言葉に、現場との温度差を感じた！',
    },
    condition: {
      requiresEvidenceForSafeUse: true,
      unsafeTrustPenalty: -20,
    },
    comboGroup: 'tech',
  },
  {
    id: 'c11_scope_topics',
    name: '対象トピック・検証期間の絞り込み',
    shortName: '対象トピック絞込',
    scope: 'case',
    caseId: 'case11_knowledge_foundation',
    category: 'hypothesis',
    apCost: 1,
    riskLevel: 'mid',
    unlockLevel: 2,
    asksSlot: 'budget_deadline',
    description:
      '全業務のナレッジを一気に貯めようとせず、最初に効果が見える上位トピックと、予算・期間・撤退基準（定着しなかったら止める条件）の枠をセットで絞り込む。',
    effectSummary: '最初の対象トピックと、予算・期間・撤退基準の枠を確認（hintedからチェインAP1返却）',
    actionPreview:
      '最初に貯める対象トピックと、初期検証の予算・期間・定着しなかったときの撤退基準を確認します。',
    exampleUtterance:
      '最初から全業務を対象にせず、まず問い合わせの多い上位トピックに絞る場合、初期検証の予算・期間と、効果が出なかったときの撤退基準はどう置きますか？',
    icon: 'Filter',
    inspireWhen: {
      anyPanelIds: ['c11_p_root', 'c11_p_metric'],
      hintLabel: '全部貯めるより、よく出る話題から絞った方が効きそうだ！',
    },
    condition: {
      prefersHintedTarget: true,
    },
    comboGroup: 'constraint',
    passiveBonus: 'combo_refund',
  },
  {
    id: 'c11_mvp_cut',
    name: '最初の約束の切り出し',
    shortName: '最初の約束',
    scope: 'case',
    caseId: 'case11_knowledge_foundation',
    category: 'hypothesis',
    apCost: 2,
    riskLevel: 'mid',
    unlockLevel: 3,
    asksSlot: 'scope_auto',
    description:
      '「とりあえず箱を入れて自由に貯める」をやめ、①新人の一次回答（上位10トピック）に出口を絞り、②3分で書ける5項目フォーマットと顧客個別除外ルールを先に決め、③更新オーナー1名と測れる目標で3ヶ月検証する最小MVPへ切り出す。',
    effectSummary: '出口・5項目フォーマット・更新オーナー・測れる効果を揃えた現実的MVPを解放',
    actionPreview:
      '出口を1つに絞り、3分で書ける型と更新オーナー・3ヶ月の検証基準をセットにした最初の約束を提案します。',
    exampleUtterance:
      'まずは新人の一次回答の上位10トピックに絞り、3分で書ける5項目の型と更新担当を先に決めて、3ヶ月で回答時間と定着率を測る約束から始めませんか？',
    icon: 'Sparkles',
    inspireWhen: {
      anyPanelIds: ['c11_p_scope', 'c11_p_format_mine', 'c11_p_leak_mine'],
      hintLabel: '出口と書く型が揃ってきた！小さく育てる約束を切り出せそうだ！',
    },
    condition: {
      minUnlockedPanels: 5,
    },
    canUseWithoutTarget: true,
    comboGroup: 'breakthrough',
  },
];
