import type { SkillCard } from '@/types';

/**
 * CASE-04（食品スーパー・需要予測AI自動発注）特化スキルカード（全6枚）
 * - Lv1: 2枚（共通4枚＋特化2枚＝初期6枚）
 * - Lv2: 2枚（朝の発注ルーティン確認・基幹発注連携ガード確認）
 * - Lv3: 2枚（店長査定・責任分界の確認・推奨アシスト型MVP切り出し）
 */
export const CASE_03_CARDS: SkillCard[] = [
  {
    id: 'c03_pos_audit',
    name: 'POSデータ項目・欠品記録の確認',
    shortName: 'POS項目確認',
    scope: 'case',
    caseId: 'case03_retail_forecast',
    category: 'tech_constraint',
    apCost: 1,
    riskLevel: 'low',
    unlockLevel: 1,
    description:
      '「POSが5年分あるからすぐ作れる」という前提を一次検証し、実際に記録されている項目を確認し、予測に必要なのに足りていない情報がないかを点検する。',
    effectSummary: 'POSの記録項目を確認し、予測に足りない情報の手がかり・確定を引き出す（チェイン対応）',
    actionPreview:
      'POSに実際に残っている項目と、予測に足りない情報がないかを確認します。',
    exampleUtterance:
      '予測に使えるデータとして、POSには実際にどんな項目が記録されていますか？ 足りない情報はなさそうでしょうか？',
    icon: 'Database',
    condition: {
      prefersHintedTarget: true,
    },
    comboGroup: 'data',
  },
  {
    id: 'c03_ai_auto_check',
    name: 'それ、完全自動発注で大丈夫？',
    shortName: '自動発注ツッコミ',
    scope: 'case',
    caseId: 'case03_retail_forecast',
    category: 'hypothesis',
    apCost: 2,
    riskLevel: 'high',
    unlockLevel: 1,
    description:
      '【ハイリスク技】「AIの出力をそのまま発注へ」という構想へ切り込む一撃。現場の実態を握ってから刺すと安全弁の不在を暴けるが、根拠なしだと本部の方針への否定と受け取られ激怒される。',
    effectSummary: '根拠ありで完全自動直結の穴を突破／根拠なしは信頼-20',
    actionPreview:
      '「AI出力を直結して事故が起きたら止められるのか」と、安全装置の有無を問い質します。',
    exampleUtterance:
      '現場の実態を踏まえると、AIの数字を基幹の発注へそのまま流す前に、異常値で止める仕組みが必要では？',
    icon: 'Zap',
    condition: {
      requiresEvidenceForSafeUse: true,
      unsafeTrustPenalty: -20,
    },
    comboGroup: 'tech',
  },
  {
    id: 'c03_morning_ops',
    name: '店舗の朝発注ルーティン確認',
    shortName: '朝発注確認',
    scope: 'case',
    caseId: 'case03_retail_forecast',
    category: 'probe',
    apCost: 1,
    riskLevel: 'mid',
    unlockLevel: 2,
    description:
      '店長が毎朝、締め時刻までに何を見てどう発注数を決めているかをトレースし、天気・特売・欠品の肌感覚といった現場の暗黙知と、AIの数字を直す動機を引き出す。',
    effectSummary: '朝8時締めの発注判断の中身を確認し、現場の本音証言を引き出す',
    actionPreview:
      '店長が朝の締めまでに何を見て発注数を決めているか、手順を順に確認します。',
    exampleUtterance:
      '朝の締めまでに、店長さんは何をどの順番で見て発注数を決めていますか？ 数字を直すのはどんなときですか？',
    icon: 'Clock',
    comboGroup: 'org',
    inspireWhen: {
      anyStatementIds: ['c3_s4'],
      anyPanelIds: ['c3_p_data_mine'],
      hintLabel: '発注の現場の話から、店長の朝の動きが気になった！',
    },
  },
  {
    id: 'c03_batch_guard',
    name: '基幹発注連携・異常値ガード確認',
    shortName: '基幹ガード確認',
    scope: 'case',
    caseId: 'case03_retail_forecast',
    category: 'tech_constraint',
    apCost: 2,
    riskLevel: 'mid',
    unlockLevel: 2,
    description:
      '既存の基幹発注システムの取り込み方式と、入力値の安全確認の仕組みを情シス視点で確認し、AI出力を連携した場合の事故リスクを洗い出す。',
    effectSummary: '基幹発注の連携仕様と安全確認の有無から、事故リスクを引き出す（チェイン対応）',
    actionPreview:
      '基幹発注の取り込み方式と、入力値の安全確認の仕組みを確認します。',
    exampleUtterance:
      'AIの出力を連携するとしたら、基幹側ではどのように受け付けて、誤った値が入ったときはどう扱われるのでしょうか？',
    icon: 'ShieldAlert',
    comboGroup: 'tech',
    inspireWhen: {
      anyStatementIds: ['c3_s5'],
      anyPanelIds: ['c3_p_system_mine'],
      hintLabel: '基幹連携の話からひらめいた！',
    },
  },
  {
    id: 'c03_manager_kpi',
    name: '店長査定・責任分界の確認',
    shortName: '店長査定確認',
    scope: 'case',
    caseId: 'case03_retail_forecast',
    category: 'rapport_struct',
    apCost: 2,
    riskLevel: 'mid',
    unlockLevel: 3,
    description:
      '信頼を築いた上で、AIの発注で廃棄や欠品が出たときの店舗損益・店長査定の責任の扱いを確認し、現場が数字をどう受け止めるかを可視化する。',
    effectSummary: '信頼55以上で使用可。責任の扱いと現場の受け止め方に関する手がかりを引き出す',
    actionPreview:
      'AI発注の結果が店舗損益や評価にどう影響するか、責任の扱いを確認します。',
    exampleUtterance:
      'AIの提案に沿った発注が、店舗の損益や店長さんの評価にどう反映される想定か、運用上の取り決めを教えてください。',
    icon: 'Users',
    condition: {
      minTrust: 55,
    },
    comboGroup: 'org',
    inspireWhen: {
      anyPanelIds: ['c3_p_manager_mine'],
      minTrust: 55,
      hintLabel: '話が深まって、店長の責任や査定の扱いが気になった！',
    },
  },
  {
    id: 'c03_hitl_mvp',
    name: '推奨アシスト型MVPの切り出し',
    shortName: '推奨アシスト',
    scope: 'case',
    caseId: 'case03_retail_forecast',
    category: 'hypothesis',
    apCost: 2,
    riskLevel: 'low',
    unlockLevel: 3,
    description:
      '集めた事実を束ね、完全自動ではなく人が最終確認するHuman-in-the-Loop型の小さな始め方へ切り出すFDEの奥義。現場の責任の扱いと基幹の安全面を確認してから提案する。',
    effectSummary:
      '解放パネル3枚以上・盤面全体使用可。ただし責任分界(LM-03)と基幹ガード(LM-02)の確認が必須。満たすと突破口(BT-01)を解放、未確認なら方向性の共有止まり',
    actionPreview:
      '責任分界と基幹ガードを確認済みの前提で、推奨数と根拠を朝に提示して店長が承認する型への転換を提案します。',
    exampleUtterance:
      'ここまで伺った事情を踏まえて、いきなり自動にせず、人が確認してから進める形で小さく始める案はいかがでしょうか？',
    icon: 'Scissors',
    canUseWithoutTarget: true,
    condition: {
      minUnlockedPanels: 3,
    },
    defaultTrustDelta: 15,
    comboGroup: 'breakthrough',
    inspireWhen: {
      anyPanelIds: ['c3_p_system_mine', 'c3_p_manager_mine'],
      minTrust: 65,
      hintLabel: '現場や基幹の事情が見えてきて、小さく始める形がひらめいた！',
    },
  },
];
