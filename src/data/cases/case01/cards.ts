import type { SkillCard } from '@/types';

/**
 * CASE-02（町工場DX：見積業務AI化）特化スキルカード（全6枚）
 * - Lv1: 2枚（共通4枚＋特化2枚＝初期6枚）
 * - Lv2: 3枚（データ品質・営業トレース・ベテラン本音）
 * - Lv3: 1枚（単価表・社外秘ルール確認）
 */
export const CASE_01_CARDS: SkillCard[] = [
  {
    id: 'c01_data_location',
    name: '見積フォルダ所在確認',
    shortName: '見積データ所在',
    scope: 'case',
    caseId: 'case01',
    category: 'tech_constraint',
    apCost: 1,
    riskLevel: 'low',
    unlockLevel: 1,
    description:
      '過去10年分の見積データが社内のどこに・誰の管理で保管されているかを確認し、情シス側の実態証言を引き出す起点になる。',
    effectSummary: '過去見積データの保存先・管理状況を確認し違和感を探る',
    actionPreview:
      '過去10年分の見積書の保管場所と形式を確認し、実情を知る担当者へ繋ぎます。',
    exampleUtterance:
      '過去10年分の見積データは現在どのファイルサーバーに保管されていて、どなたが管理されていますか？',
    icon: 'Database',
    comboGroup: 'data',
  },
  {
    id: 'c01_ai_necessity',
    name: 'それ、本当にAI要ります？',
    shortName: 'AI要否ツッコミ',
    scope: 'case',
    caseId: 'case01',
    category: 'hypothesis',
    apCost: 2,
    riskLevel: 'high',
    unlockLevel: 1,
    description:
      '【ハイリスク技】「AIで見積をまるごと自動生成」という前提そのものを問い直す一撃。業務実態の根拠なしだと激怒されるが、根拠を握って切り込むと技術地雷を一撃ブレイク！',
    effectSummary: '根拠ありでAI任せの技術リスクを突破／根拠なしは信頼-20',
    actionPreview:
      '金額の決め方を確かめ、AIに任せる範囲そのものを問い直します。',
    exampleUtterance:
      '見積の金額はどうやって決めていますか？ その計算までAIに任せて、もし間違えたときのリスクは大丈夫でしょうか？',
    icon: 'Zap',
    condition: {
      requiresEvidenceForSafeUse: true,
      unsafeTrustPenalty: -20,
    },
    comboGroup: 'tech',
  },
  {
    id: 'c01_field_trace',
    name: '営業の1日トレース',
    shortName: '営業1日トレース',
    scope: 'case',
    caseId: 'case01',
    category: 'probe',
    apCost: 2,
    riskLevel: 'low',
    unlockLevel: 2,
    description:
      '見積依頼が来てから顧客へ提出するまでの営業担当者の1日を時系列で追い、どの工程で時間が溶けているかを一気に特定する。',
    effectSummary: '見積実務の1日を追い、時間の使われ方を特定（hintedにチェイン）',
    actionPreview:
      '見積依頼から送付まで、どのファイルを何分触るかを時系列で辿ります。',
    exampleUtterance:
      '依頼が来てから見積書を送るまで、営業の方が実際にどのフォルダやExcelを開いて何分かけているか順番に教えてください。',
    icon: 'Footprints',
    condition: {
      prefersHintedTarget: true,
    },
    inspireWhen: {
      anyPanelIds: ['c1_p_root'],
      anyStatementIds: ['c1_s4'],
      hintLabel: '「見積が大変」の中身が気になってひらめいた！',
    },
    comboGroup: 'discovery',
  },
  {
    id: 'c01_pdf_scan',
    name: '過去見積データ品質スキャン',
    shortName: '見積データ品質',
    scope: 'case',
    caseId: 'case01',
    category: 'tech_constraint',
    apCost: 2,
    riskLevel: 'low',
    unlockLevel: 2,
    description:
      '共有フォルダの実ファイルを開いて形式と品質を点検し、「データはちゃんとある」の裏にある実態を確かめる。所在確認からの連続使用でチェイン発動！',
    effectSummary: '実ファイルの形式・品質の実態を確定（hintedからチェインAP1返却）',
    actionPreview:
      '実ファイルを開き、文字で検索できる形式か・書式や書き込みがそろっているか点検します。',
    exampleUtterance:
      '実際の過去見積ファイルを、古いものと最近のものから1件ずつ拝見してもよいですか？ 文字で検索できる形式か、書式がそろっているかを確認したくて。',
    icon: 'ScanSearch',
    condition: {
      prefersHintedTarget: true,
    },
    inspireWhen: {
      anyPanelIds: ['c1_p_data_mine'],
      anyStatementIds: ['c1_s5'],
      hintLabel: '過去データの話題からひらめいた！',
    },
    comboGroup: 'data',
    passiveBonus: 'combo_refund',
  },
  {
    id: 'c01_veteran_voice',
    name: 'ベテラン営業の本音聞き出し',
    shortName: 'ベテランの本音',
    scope: 'case',
    caseId: 'case01',
    category: 'rapport_struct',
    apCost: 1,
    riskLevel: 'mid',
    unlockLevel: 2,
    description:
      '信頼を築いた上で、営業部長からは言い出しづらい現場ベテランの本音や、新ツールへの受け止め方を引き出す。',
    effectSummary: '信頼60以上で使用可。現場ベテランの本音を解放',
    actionPreview:
      'ベテラン営業が新ツールに抱く本音の懸念や抵抗感を踏み込んで聞きます。',
    exampleUtterance:
      'ここだけの話、現場を引っ張るベテラン営業の方々は今回のAI導入に対して、正直どんな反応をされそうでしょうか？',
    icon: 'Ear',
    condition: {
      minTrust: 60,
    },
    inspireWhen: {
      anyPanelIds: ['c1_p_field_mine'],
      minTrust: 60,
      hintLabel: '現場の温度感が気になってひらめいた！',
    },
    comboGroup: 'org',
  },
  {
    id: 'c01_security_nda',
    name: '単価表・社外秘ルール確認',
    shortName: '社外秘・NDA確認',
    scope: 'case',
    caseId: 'case01',
    category: 'tech_constraint',
    apCost: 2,
    riskLevel: 'mid',
    unlockLevel: 3,
    description:
      '見積書に含まれる顧客名・図面・原価単価表の機密区分と取引先NDA、学習利用されるパブリックAIへの送信可否を確認する。',
    effectSummary: '見積データの機密区分と、外部AIへ送ってよいかの条件を確認',
    actionPreview:
      '得意先名や原価表を外部AIへ送る際のNDA・機密ルールの制約を確認します。',
    exampleUtterance:
      '見積書には顧客名や原価単価表が含まれますが、外部AIへ送信・学習利用させる際のNDAや機密規程は大丈夫でしょうか？',
    icon: 'ShieldAlert',
    inspireWhen: {
      anyPanelIds: ['c1_p_security'],
      hintLabel: '機密データの気配からひらめいた！',
    },
    comboGroup: 'constraint',
  },
];
