import type { SkillCard } from '@/types';

/**
 * CASE-03（エンタープライズ保険コールセンター）特化スキルカード（全6枚）
 * - Lv1: 2枚（共通4枚＋特化2枚＝初期6枚）
 * - Lv2: 2枚（前回PoC解剖・金融ガイドライン監査）
 * - Lv3: 2枚（決裁者マップ確認・Co-pilot型MVP切り出し）
 */
export const CASE_02_CARDS: SkillCard[] = [
  {
    id: 'c02_crm_api',
    name: '基幹CRM連携・API確認',
    shortName: '基幹CRM連携',
    scope: 'case',
    caseId: 'case02',
    category: 'tech_constraint',
    apCost: 2,
    riskLevel: 'low',
    unlockLevel: 1,
    description:
      '「基幹CRMにAPIで繋げばいい」という楽観を一次検証し、15年物オンプレ制約・API不在・夜間CSVバッチ仕様を炙り出す。',
    effectSummary: 'オンプレCRMのAPI不在＆夜間CSVバッチ地雷を解放（チェイン対応）',
    actionPreview:
      '基幹CRMの種別と、APIの有無・夜間バッチのみかを情シス視点で確認します。',
    exampleUtterance:
      '基幹CRMとの接続方式ですが、リアルタイムに叩けるREST APIは公開されていますか？ それともオンプレで夜間バッチ前提でしょうか？',
    icon: 'Network',
    condition: {
      prefersHintedTarget: true,
    },
    comboGroup: 'tech',
  },
  {
    id: 'c02_ai_necessity',
    name: 'それ、本当にAI要ります？',
    shortName: 'AI要否ツッコミ',
    scope: 'case',
    caseId: 'case02',
    category: 'hypothesis',
    apCost: 2,
    riskLevel: 'high',
    unlockLevel: 1,
    description:
      '【ハイリスク技】全自動AIエージェントや掛け声KPIへ切り込む鋭い一撃。根拠パネルなしだと激怒されるが、根拠ありで刺すと地雷を一撃ブレイク！',
    effectSummary: '根拠ありで自動実行・掛け声KPI地雷を突破／根拠なしは信頼-20',
    actionPreview:
      '「全自動や書き込みまで本当に必要か？」と、測れる安全範囲への絞り込みを提案します。',
    exampleUtterance:
      '現場や基幹の制約を踏まえると、いきなり全自動エージェントへ丸投げせず、測れるKPIと安全な参照範囲に絞るべきでは？',
    icon: 'Zap',
    condition: {
      requiresEvidenceForSafeUse: true,
      unsafeTrustPenalty: -20,
    },
    comboGroup: 'tech',
  },
  {
    id: 'c02_past_poc',
    name: '前回PoC頓挫の解剖',
    shortName: '前回PoC解剖',
    scope: 'case',
    caseId: 'case02',
    category: 'probe',
    apCost: 1,
    riskLevel: 'mid',
    unlockLevel: 2,
    description:
      '昨年デモ好評だったのに本番導入で止まった経緯を丁寧に掘り下げ、運用オーナー不在や審査詰まりなど『PoCの墓場』の真因を特定する。',
    effectSummary: '前回PoCが本番導入で止まった組織的トラップを解剖・解放',
    actionPreview:
      '昨年のPoCが好評なのに、本番化のどこで止まったのかを掘り下げます。',
    exampleUtterance:
      '前回のPoCはデモの評判が高かったとのことですが、本番導入の手前で具体的にどこの承認や運用オーナー決めで止まったのですか？',
    icon: 'History',
    inspireWhen: {
      anyPanelIds: ['c2_p_past_fail'],
      hintLabel: '前回PoCが止まった話題からひらめいた！',
    },
    comboGroup: 'org',
  },
  {
    id: 'c02_legal_audit',
    name: '金融ガイドライン・権限監査',
    shortName: '金融法務監査',
    scope: 'case',
    caseId: 'case02',
    category: 'tech_constraint',
    apCost: 2,
    riskLevel: 'mid',
    unlockLevel: 2,
    description:
      '生命保険の契約変更をAIへ書き込み許可することの法的リスク・監査ログ義務・情シスセキュリティ審査（6週間）の必須ゲートを一括露出する。',
    effectSummary: '書き込みNGの法務地雷＆情シス6週間審査を一括解放',
    actionPreview:
      '金融ガイドライン上の書き込み制限・監査ログ要件と審査期間を確認します。',
    exampleUtterance:
      '保険契約変更の書き込み権限をAIへ渡す際の金融ガイドライン制約、監査ログ要件、情シス審査の所要期間を確認させてください。',
    icon: 'ShieldAlert',
    inspireWhen: {
      anyPanelIds: ['c2_p_crm_mine', 'c2_p_legal_mine'],
      hintLabel: '基幹の制約と契約変更の話からひらめいた！',
    },
    comboGroup: 'constraint',
  },
  {
    id: 'c02_org_map',
    name: '情シス・現場・CFO決裁者マップ確認',
    shortName: '決裁者マップ',
    scope: 'case',
    caseId: 'case02',
    category: 'rapport_struct',
    apCost: 2,
    riskLevel: 'mid',
    unlockLevel: 3,
    description:
      '信頼を築いた上で、情シス部長の不信感やコールセンター長の「人員削減＝部署縮小」警戒など、縦割り組織の隠れた反対勢力を可視化する。',
    effectSummary: '信頼55以上で使用可。情シス＆現場の社内政治地雷を解放',
    actionPreview:
      '各キーマンが何を恐れ、何を守りたいのか、利害と反対要因を確認します。',
    exampleUtterance:
      '本番導入のキーマンである情シス部長とコールセンター長は、それぞれ今回の構想にどんな懸念や利害をお持ちでしょうか？',
    icon: 'Users',
    inspireWhen: {
      anyStatementIds: ['c2_s5'],
      minTrust: 55,
      hintLabel: '現場長の本音を聞いてひらめいた！',
    },
    condition: {
      minTrust: 55,
    },
    comboGroup: 'org',
  },
  {
    id: 'c02_copilot_mvp',
    name: 'Co-pilot型MVPスコープ切り出し',
    shortName: 'Co-pilot切出',
    scope: 'case',
    caseId: 'case02',
    category: 'hypothesis',
    apCost: 2,
    riskLevel: 'low',
    unlockLevel: 3,
    description:
      '集めた事実を束ね、顧客直接応答を捨てて「オペレーター横付け型Co-pilot（3画面要約＋ドラフト提示・HITL）」へピボットするFDEの奥義。',
    effectSummary: '真因・基幹制約・法務条件の3パネル確定後に盤面全体で使用可。突破口パネル(BT-01)を解放',
    actionPreview:
      '顧客直応答ではなく、オペレーター横で要約・回答案を出す型への転換を提案します。',
    exampleUtterance:
      '顧客へ直接返すAIではなく、オペレーターの隣で3画面を要約し回答ドラフトを出すCo-pilot型なら全員が納得しませんか？',
    icon: 'Scissors',
    inspireWhen: {
      anyPanelIds: ['c2_p_root', 'c2_p_legal_mine'],
      hintLabel: '現場の痛みと制約が揃ってひらめいた！',
    },
    canUseWithoutTarget: true,
    condition: {
      minUnlockedPanels: 3,
    },
    defaultTrustDelta: 15,
    comboGroup: 'breakthrough',
  },
];
