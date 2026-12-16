import type { SkillCard } from '@/types';

/**
 * CASE-01（チュートリアル：社内FAQチャットボット）特化スキルカード（全3枚）
 * - Lv1: 2枚（共通5型＋特化2枚＝初期7枚でSランク到達可能）
 * - Lv2: 1枚
 */
export const CASE_00_CARDS: SkillCard[] = [
  {
    id: 'c00_folder_check',
    name: '共有フォルダ・権限確認',
    shortName: 'フォルダ・権限',
    scope: 'case',
    caseId: 'case00_tutorial',
    category: 'tech_constraint',
    apCost: 1,
    riskLevel: 'low',
    unlockLevel: 1,
    description:
      '社内マニュアルが置かれている共有ドライブの場所・閲覧権限・混在ファイルを、実物を一緒に開いて確認する。聞いた話ではなく現物で裏取りするカード。',
    effectSummary: '共有フォルダの実物と閲覧権限を確認し、機密混在リスクを裏取り',
    actionPreview:
      '共有フォルダを一緒に開いて、誰が見られる設定か・見せてはいけない機密ファイルが混ざっていないかを点検します。',
    exampleUtterance:
      '社内マニュアルをまとめている共有フォルダですが、具体的にどのドライブにあって、他にどんなファイルが入っていますか？',
    icon: 'Database',
    situationTags: ['実物で裏取り', '閲覧・実行権限'],
    comboGroup: 'data',
  },
  {
    id: 'c00_scope_check',
    name: '初回の自動化範囲を線引き',
    shortName: '初回の線引き',
    scope: 'case',
    caseId: 'case00_tutorial',
    category: 'hypothesis',
    apCost: 2,
    riskLevel: 'high',
    unlockLevel: 1,
    description:
      '【ハイリスク技】要望が膨らんだとき、根拠をもとに「残す価値」「初回の対象外（Non-Goals）」「代替運用」「再検討の条件」をセットで合意する。問い合わせ実態と期限・予算を掴んでから使うと安全に大成功！',
    effectSummary: '根拠ありで初回MVPの安全範囲を確定／根拠なしは信頼-12',
    actionPreview:
      '問い合わせ実態と期限・予算を根拠に、初回に残すもの・対象外にするもの・当面の代替運用・再検討の条件を提案します。',
    exampleUtterance:
      '初回は根拠リンク付きの回答を残して、自動承認は対象外にしませんか？ 当面は手作業で運用し、安定したらフェーズ2で再検討しましょう。',
    icon: 'Zap',
    situationTags: ['要望が膨らむ', '期限と両立しない', '実行責任が増える'],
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
    situationTags: ['手順を辿る', '例外を探す'],
    inspireWhen: {
      anyPanelIds: ['c0_p_metric', 'c0_p_data_mine'],
      minTrust: 80,
      hintLabel: '話を聞き進めるうちに、情シスの日々の対応が気になってきた！',
    },
    condition: {
      prefersHintedTarget: true,
    },
    comboGroup: 'discovery',
  },
];
