import type { SkillCard } from '@/types';

/**
 * CASE-07（精密部品メーカー：スマートファクトリー化で予知保全＆生産計画を全自動最適化）特化スキルカード（全6枚）
 * - Lv1: 2枚（共通4枚＋特化2枚＝初期6枚）
 * - Lv2: 3枚（OT接続境界・故障履歴と誤報コスト・段取り替え計画の作り方）
 * - Lv3: 1枚（小さく測るパイロット合意の切り出し）
 */
export const CASE_06_CARDS: SkillCard[] = [
  {
    id: 'c06_stop_breakdown',
    name: 'ライン停止の中身を分解',
    shortName: '停止を分解',
    scope: 'case',
    caseId: 'case06_factory_ops',
    category: 'probe',
    apCost: 1,
    riskLevel: 'low',
    unlockLevel: 1,
    description:
      '「突発停止」「稼働が上がらない」を、故障・チョコ停・段取り替え・計画の組み直しに分けて、どこで時間を失っているのかを聞く。FDEの最初の一手。',
    effectSummary: '停止・ロスの内訳を分解し、稼働を落としている本当の要因の輪郭を引き出す',
    actionPreview:
      'ラインが止まる・遅れる時間を、故障・チョコ停・段取り・計画の組み直しに分けて確認します。',
    exampleUtterance:
      '止まっている時間の内訳を、故障、ちょっとした停止、段取り替え、計画の組み直しに分けると、どれにどのくらい取られていますか？',
    icon: 'Filter',
    comboGroup: 'discovery',
  },
  {
    id: 'c06_ai_fit',
    name: 'その全自動化、本当に要る？',
    shortName: '全自動の要否',
    scope: 'case',
    caseId: 'case06_factory_ops',
    category: 'hypothesis',
    apCost: 2,
    riskLevel: 'high',
    unlockLevel: 1,
    description:
      '【ハイリスク技】「全ラインにIoTとAIで全自動」という構想に切り込む一撃。現場の実態という根拠なしだと門前払いだが、根拠ありなら構想の前提を問い直せる！',
    effectSummary: '根拠ありで全自動の規模が必要かを問い直せる／根拠なしは信頼-20',
    actionPreview:
      'いま見えている現場の事実を踏まえ、全ライン・全自動の規模が本当に必要か、他の打ち手と比べて確認します。',
    exampleUtterance:
      'ここまで伺った現場の実態を踏まえると、全ラインを全自動にする規模が必要な課題なのか、まず絞って始める手があるのか、整理して確認させていただけますか？',
    icon: 'Zap',
    condition: {
      requiresEvidenceForSafeUse: true,
      unsafeTrustPenalty: -20,
    },
    comboGroup: 'tech',
  },
  {
    id: 'c06_ot_boundary',
    name: '制御系ネットワークの接続境界確認',
    shortName: 'OT接続境界',
    scope: 'case',
    caseId: 'case06_factory_ops',
    category: 'tech_constraint',
    apCost: 1,
    riskLevel: 'low',
    unlockLevel: 2,
    description:
      '工作機械のPLC・制御ネットワークが外部とどうつながっているか、どこまで触ってよいのかを設備・制御の担当に確認し、制御安全の地雷を暴く。',
    effectSummary: '制御系ネットワークの外部接続と書き込み可否を確認（hintedからチェインAP1返却）',
    actionPreview:
      '制御ネットワークが外部とつながっているか、制御側へデータを書き込んでよいかを確認します。',
    exampleUtterance:
      '主力の工作機械の制御系は、いま外部のネットワークとどうつながっていて、データを読むだけと書き込むのとで、どこまでが許されていますか？',
    icon: 'ShieldAlert',
    inspireWhen: {
      anyPanelIds: ['c6_p_ot_mine'],
      anyStatementIds: ['c6_s5'],
      hintLabel: '全ラインにIoTの話から、制御系のつながりが気になった！',
    },
    condition: {
      prefersHintedTarget: true,
    },
    comboGroup: 'tech',
    passiveBonus: 'combo_refund',
  },
  {
    id: 'c06_failure_log',
    name: '故障履歴と誤報コスト確認',
    shortName: '故障履歴確認',
    scope: 'case',
    caseId: 'case06_factory_ops',
    category: 'tech_constraint',
    apCost: 1,
    riskLevel: 'mid',
    unlockLevel: 2,
    description:
      '重大故障の過去ログが何件あるか、誤報でラインを止めたときの損失はいくらかを確認し、予知AIを自動停止に使う前提が成り立つかを見極める。',
    effectSummary: '重大故障の記録件数と誤報停止の損失を確認（hintedからチェインAP1返却）',
    actionPreview:
      '重大故障の過去ログの件数と、誤報でラインを止めたときの損失額を確認します。',
    exampleUtterance:
      '予知の学習に使えそうな重大故障の記録は過去に何件ありますか？ 間違ってラインを止めた場合は、1時間でどのくらいの損失になりますか？',
    icon: 'History',
    inspireWhen: {
      anyPanelIds: ['c6_p_data_mine'],
      anyStatementIds: ['c6_s6'],
      hintLabel: '自動で止める話から、故障の記録と誤報の重さが気になった！',
    },
    condition: {
      prefersHintedTarget: true,
    },
    comboGroup: 'tech',
  },
  {
    id: 'c06_changeover_flow',
    name: '段取り替え計画の作り方確認',
    shortName: '段取り計画確認',
    scope: 'case',
    caseId: 'case06_factory_ops',
    category: 'hypothesis',
    apCost: 2,
    riskLevel: 'mid',
    unlockLevel: 2,
    description:
      '特注の割り込みや金型の段取り替えの順番を、誰が、何を使って、毎日どのくらいかけて決めているかを確認し、段取りの実態を可視化する。',
    effectSummary: '段取り計画を誰が何を使ってどれだけ時間をかけて作るかを確認',
    actionPreview:
      '特注の割り込みや段取り替えの順番を、誰がどのツールでどのくらい時間をかけて決めているか確認します。',
    exampleUtterance:
      '急な特注が入ったときの段取り替えの順番は、誰が、何を使って、毎日どのくらいの時間をかけて組み直していますか？',
    icon: 'CalendarClock',
    inspireWhen: {
      anyPanelIds: ['c6_p_root'],
      anyStatementIds: ['c6_s4'],
      hintLabel: '停止の内訳から、計画の組み直しの実態が気になった！',
    },
    comboGroup: 'discovery',
  },
  {
    id: 'c06_small_pilot',
    name: '小さく測るパイロット合意の切り出し',
    shortName: '小さく測る合意',
    scope: 'case',
    caseId: 'case06_factory_ops',
    category: 'hypothesis',
    apCost: 2,
    riskLevel: 'low',
    unlockLevel: 3,
    description:
      '集めた事実を束ね、全ライン一斉ではなく「ボトルネック1ラインで、制御系に触らず、小さく測る最初の約束」へ全員の認識を揃えるFDEの奥義。解放パネル4枚以上に加え、真因(P-01)・制御系の制約(LM-01)・故障データの制約(LM-02)・予算期間の枠(C-01)の確定が必要。',
    effectSummary:
      '解放パネル4枚以上・盤面全体使用可。P-01・LM-01・LM-02・C-01を確定済みなら突破口(BT-01)を解放、未確定なら方向性の共有止まり',
    actionPreview:
      '真因・制御系の制約・故障データの制約・予算期間（P-01・LM-01・LM-02・C-01）を押さえたうえで、小さく測れる最初の約束事に全員の認識を揃えます。',
    exampleUtterance:
      'ここまでの内容を整理すると、まず1本のラインで、制御系には触れない形で、いつまでに何を測るのか、という最初の約束として進めてよろしいでしょうか？',
    icon: 'Scissors',
    inspireWhen: {
      anyPanelIds: ['c6_p_metric', 'c6_p_budget'],
      hintLabel: '現場の数字や予算の枠が見えてきて、小さな約束が浮かんだ！',
    },
    canUseWithoutTarget: true,
    condition: {
      minUnlockedPanels: 4,
    },
    defaultTrustDelta: 15,
    comboGroup: 'breakthrough',
  },
];
