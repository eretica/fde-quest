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
      '「基幹CRMにAPIで繋げばいい」という楽観を、情シス側の一次情報で検証する。基幹の作りと、データを今どう受け渡しているかを確かめる。',
    effectSummary: '基幹CRMとの接続の現実を確認（チェイン対応）',
    actionPreview:
      '基幹CRMの作りと、データを今どんな方式・頻度で受け渡しているかを情シス視点で確認します。',
    exampleUtterance:
      '基幹CRMとは、今どんな方式・タイミングでデータをやり取りしていますか？ 外部のシステムから参照する手段も教えてください。',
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
      '昨年デモ好評だったのに本番導入で止まった経緯を丁寧に掘り下げ、本番化の手前で誰が何を決められなかったのかを確かめる。',
    effectSummary: '前回PoCが本番導入の手前で止まった経緯を解剖・解放',
    actionPreview:
      '昨年のPoCが好評なのに、本番化のどこで止まったのかを掘り下げます。',
    exampleUtterance:
      '前回のPoCはデモの評判が高かったとのことですが、本番導入の手前で、具体的にどの段階で何が決まらずに止まったのですか？',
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
      'AIにどこまで任せてよいか、金融機関としての法務・監査の条件と、本番までに通る社内審査の段取りを確かめる。',
    effectSummary: 'AIに任せる権限範囲・監査条件と社内審査の段取りを確認',
    actionPreview:
      'AIに任せてよい権限の範囲、監査の条件、本番前の審査の段取りを確認します。',
    exampleUtterance:
      'AIにどこまでの操作を任せてよいか、金融機関としての法務・監査の条件と、本番前に必要な審査の段取りを教えていただけますか？',
    icon: 'ShieldAlert',
    inspireWhen: {
      anyPanelIds: ['c2_p_crm_mine', 'c2_p_legal_mine'],
      hintLabel: '基幹や契約まわりの制約の話からひらめいた！',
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
      '信頼を築いた上で、本番導入に関わる各部門のキーマンが何を懸念し、何を守りたいのかを確かめ、縦割り組織の利害を可視化する。',
    effectSummary: '信頼55以上で使用可。部門ごとの懸念と利害を確認',
    actionPreview:
      '各キーマンが何を恐れ、何を守りたいのか、利害と反対要因を確認します。',
    exampleUtterance:
      '本番導入のキーマンである情シス部長とコールセンター長は、それぞれ今回の構想にどんな懸念や利害をお持ちでしょうか？',
    icon: 'Users',
    inspireWhen: {
      anyStatementIds: ['c2_s5'],
      minTrust: 55,
      hintLabel: '話が深まって、キーマンそれぞれの利害が気になった！',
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
      '集めた事実を束ね、全自動の構想から、人が最終判断を持つ支援型へスコープを切り直すFDEの奥義。',
    effectSummary: '真因・基幹制約・法務条件の3パネル確定後に盤面全体で使用可。突破口パネル(BT-01)を解放',
    actionPreview:
      '顧客直応答ではなく、オペレーター横で要約・回答案を出す型への転換を提案します。',
    exampleUtterance:
      'ここまで伺った制約を踏まえると、AIがお客様へ直接返すのではなく、オペレーターの判断を支える形に絞るのはどうでしょう？',
    icon: 'Scissors',
    inspireWhen: {
      anyPanelIds: ['c2_p_root', 'c2_p_legal_mine'],
      hintLabel: '現場の痛みや制約が見えてきて、スコープの切り直しがひらめいた！',
    },
    canUseWithoutTarget: true,
    condition: {
      minUnlockedPanels: 3,
    },
    defaultTrustDelta: 15,
    comboGroup: 'breakthrough',
  },
];
