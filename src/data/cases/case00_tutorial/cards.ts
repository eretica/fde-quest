import type { SkillCard } from '@/types';

/**
 * CASE-01（チュートリアル：社内FAQチャットボット）特化スキルカード（全3枚）
 * - Lv1: 2枚（共通4枚＋特化2枚＝初期6枚でSランク到達可能）
 * - Lv2: 1枚
 */
export const CASE_00_CARDS: SkillCard[] = [
  {
    id: 'c00_folder_check',
    name: '共有フォルダ・中身確認',
    shortName: 'フォルダ確認',
    scope: 'case',
    caseId: 'case00_tutorial',
    category: 'tech_constraint',
    apCost: 1,
    riskLevel: 'low',
    unlockLevel: 1,
    description:
      '社内マニュアルが置かれている共有ドライブの場所・構成・閲覧権限・混在ファイルを確認する。',
    effectSummary: 'マニュアル共有フォルダの実態と機密混在リスクを確認',
    actionPreview:
      '共有フォルダの中身を確認し、見せてはいけない機密ファイルの混在を点検します。',
    exampleUtterance:
      '社内マニュアルをまとめている共有フォルダですが、具体的にどのドライブにあって、他にどんなファイルが入っていますか？',
    icon: 'Database',
    comboGroup: 'data',
  },
  {
    id: 'c00_scope_check',
    name: '自動化範囲の線引き確認',
    shortName: '範囲線引き',
    scope: 'case',
    caseId: 'case00_tutorial',
    category: 'hypothesis',
    apCost: 2,
    riskLevel: 'high',
    unlockLevel: 1,
    description:
      '【ハイリスク技】「自動アカウント発行や申請承認まで初回で本当に必要か？」を切り分ける。問い合わせ実態の根拠を掴んでから使うと安全に大成功！',
    effectSummary: '根拠ありで初回MVPの安全範囲を確定／根拠なしは信頼-12',
    actionPreview:
      '「初回は自動実行を外し、参照回答に絞っては？」と範囲の線引きを提案します。',
    exampleUtterance:
      '問い合わせの大半がマニュアル案内であれば、初回4週間は自動承認を外して根拠リンク付き回答に絞る方が安全＆確実では？',
    icon: 'Zap',
    condition: {
      requiresEvidenceForSafeUse: true,
      unsafeTrustPenalty: -12,
    },
    comboGroup: 'tech',
  },
  {
    id: 'c00_team_workflow',
    name: '情シスの日々対応トレース',
    shortName: '対応トレース',
    scope: 'case',
    caseId: 'case00_tutorial',
    category: 'probe',
    apCost: 2,
    riskLevel: 'low',
    unlockLevel: 2,
    description:
      '社員からSlackで問い合わせが届いてから解決するまでの日々の対応フローを追い、定型ボトルネックを一気に可視化する。',
    effectSummary: '日々の問い合わせ対応フローから真因を一撃で特定',
    actionPreview:
      '質問が届いてから返信するまでの流れを辿り、繰り返される定型対応を特定します。',
    exampleUtterance:
      '普段、社員からSlackで質問が飛んできてから回答するまで、情シスではどんな手順を繰り返されていますか？',
    icon: 'Footprints',
    inspireWhen: {
      anyPanelIds: ['c0_p_metric', 'c0_p_data_mine'],
      minTrust: 80,
      hintLabel: '本業への影響の話題から、日々の対応が気になってきた！',
    },
    condition: {
      prefersHintedTarget: true,
    },
    comboGroup: 'discovery',
  },
];
