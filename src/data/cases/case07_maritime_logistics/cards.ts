import type { SkillCard } from '@/types';

/**
 * CASE-08（国際海上・コンテナ輸送：配船＆通関＆港湾遅延対応DX）特化スキルカード（全6枚）
 * - Lv1: 2枚（共通4枚＋特化2枚＝初期6枚）
 * - Lv2: 3枚（船上通信・運航判断／全自動の線引き／対象航路・荷主の絞り込み）
 * - Lv3: 1枚（最初の約束の切り出し）
 */
export const CASE_07_CARDS: SkillCard[] = [
  {
    id: 'c07_delay_flow',
    name: '遅延発生時の作業の流れ確認',
    shortName: '遅延対応の流れ',
    scope: 'case',
    caseId: 'case07_maritime_logistics',
    category: 'probe',
    apCost: 1,
    riskLevel: 'low',
    unlockLevel: 1,
    description:
      '「遅延が増える」という掛け声を、遅延が1件出てから荷主連絡・枠調整・精算が終わるまでの現場作業の流れに分解してもらう。FDEの最初の一手。',
    effectSummary: '遅延発生から精算までの作業を順に確認し、真因の輪郭を引き出す',
    actionPreview:
      '遅延が1件出てから、荷主への連絡や滞留料の精算が終わるまでの現場作業を順番に確認します。',
    exampleUtterance:
      '遅延が1件出たとき、現場では誰がどの順番で何をして、最後に滞留料の精算まで進むのか、流れに沿って教えていただけますか？',
    icon: 'Workflow',
    comboGroup: 'discovery',
  },
  {
    id: 'c07_customs_docs',
    name: '通関書類・書式の実態確認',
    shortName: '通関書式確認',
    scope: 'case',
    caseId: 'case07_maritime_logistics',
    category: 'tech_constraint',
    apCost: 1,
    riskLevel: 'low',
    unlockLevel: 1,
    description:
      '国ごとの税関システムと、B/L（船荷証券）・インボイスがどんな書式で届き、誰が最終確認しているかを確認し、通関まわりの法的な前提を明らかにする。',
    effectSummary: '国別の税関ルールと書類書式のバラつき、申告の確認体制を確認する',
    actionPreview:
      '通関に使う書類が国や荷主ごとにどんな書式で届き、誰が申告の最終確認をしているかを確認します。',
    exampleUtterance:
      '通関に使うB/Lやインボイスは、国や荷主ごとにどんな形式で届いていて、申告の可否は誰がどこまで確認していますか？',
    icon: 'FileSearch',
    comboGroup: 'tech',
  },
  {
    id: 'c07_vessel_comm',
    name: '船上通信・運航判断の確認',
    shortName: '船上通信確認',
    scope: 'case',
    caseId: 'case07_maritime_logistics',
    category: 'tech_constraint',
    apCost: 1,
    riskLevel: 'low',
    unlockLevel: 2,
    description:
      '外航船との通信手段・帯域・コストと、航路変更や抜港（寄港スキップ）の最終判断を誰がどんな条件で下しているかを確認し、リアルタイム自動化の限界を探る。',
    effectSummary: '衛星通信の制約と、航路・抜港判断が船長や港側に左右される実態を確認する',
    actionPreview:
      '外航船との通信手段と、航路変更や抜港の最終判断を誰がどんな条件で決めているかを確認します。',
    exampleUtterance:
      '外航船とはどんな通信手段でどのくらいの頻度でやり取りできて、航路変更や抜港の最終判断は誰がどんな条件で決めていますか？',
    icon: 'Radar',
    inspireWhen: {
      anyPanelIds: ['c7_p_root'],
      hintLabel: '遅延対応の話から、船とのやり取りの実態が気になった！',
    },
    comboGroup: 'ops',
  },
  {
    id: 'c07_full_auto',
    name: 'それ、全自動で任せて大丈夫？',
    shortName: '全自動の線引き',
    scope: 'case',
    caseId: 'case07_maritime_logistics',
    category: 'hypothesis',
    apCost: 2,
    riskLevel: 'high',
    unlockLevel: 2,
    description:
      '【ハイリスク技】「配船・航路・通関をAIで全自動」という構想に、どこまでをAIに任せ、どこから人が判断するのかの線引きを迫る一撃。現場実態の根拠なしだと門前払い、根拠ありなら地雷を一撃ブレイク！',
    effectSummary: '根拠ありで全自動化の地雷を突破／根拠なしは信頼-20',
    actionPreview:
      'いま見えている事実を踏まえ、AIに任せる範囲と人が最終判断する範囲の線引きを確認します。',
    exampleUtterance:
      'ここまで伺った現場の実態を踏まえると、AIが自動で実行する範囲と、人が最終判断する範囲は、先に線引きした方がよいと思うのですが、いかがでしょうか？',
    icon: 'ShieldAlert',
    inspireWhen: {
      anyPanelIds: ['c7_p_customs_mine', 'c7_p_vessel_mine'],
      hintLabel: '全自動という言葉に、現場との温度差を感じた！',
    },
    condition: {
      requiresEvidenceForSafeUse: true,
      unsafeTrustPenalty: -20,
    },
    comboGroup: 'tech',
  },
  {
    id: 'c07_scope_route',
    name: '対象航路・荷主の絞り込み確認',
    shortName: '航路荷主絞込',
    scope: 'case',
    caseId: 'case07_maritime_logistics',
    category: 'hypothesis',
    apCost: 1,
    riskLevel: 'mid',
    unlockLevel: 2,
    description:
      '最初に検証する航路・国・荷主の数を確認し、各国の代理店調整で頓挫しない小さな範囲に絞り込む。予算・期間の枠とセットで範囲を確定させる。',
    effectSummary: '初回検証の航路・荷主の範囲と枠を確認（hintedからチェインAP1返却）',
    actionPreview:
      '最初に検証する航路・国・荷主の数と、予算・期間の枠を確認して範囲を絞り込みます。',
    exampleUtterance:
      '最初に試すのは何本の航路で、何社の荷主を対象にして、どの予算と期間の枠で効果を確かめる想定でしょうか？',
    icon: 'Map',
    inspireWhen: {
      anyPanelIds: ['c7_p_root', 'c7_p_scope'],
      hintLabel: '遅延対応の重さや検証の枠が見えて、対象範囲の絞り込みが気になった！',
    },
    condition: {
      prefersHintedTarget: true,
    },
    comboGroup: 'constraint',
    passiveBonus: 'combo_refund',
  },
  {
    id: 'c07_mvp_cut',
    name: '最初の約束の切り出し',
    shortName: '最初の約束',
    scope: 'case',
    caseId: 'case07_maritime_logistics',
    category: 'hypothesis',
    apCost: 2,
    riskLevel: 'low',
    unlockLevel: 3,
    description:
      '集めた事実を束ね、自動運航や自動通関を避けた「小さく測れる最初の約束」へ全員の認識を揃えるFDEの奥義。真因(P-01)・成功指標(P-02)・通関の前提(LM-01)・運航の前提(LM-02)・予算と範囲の枠(C-01)の5枚の確定が必要。',
    effectSummary:
      '解放パネル4枚以上・盤面全体使用可。P-01・P-02・LM-01・LM-02・C-01を確定済みなら突破口(BT-01)を解放、未確定なら方向性の共有止まり',
    actionPreview:
      '真因・成功指標・通関と運航の前提・予算と範囲（P-01・P-02・LM-01・LM-02・C-01）を押さえたうえで、小さく測れる最初の約束事に全員の認識を揃えます。',
    exampleUtterance:
      'ここまでの内容を踏まえて、まず対象にする航路と荷主、使うデータ、人が確認する範囲、何で効果を測るのかを、最初の約束として整理してよろしいでしょうか？',
    icon: 'Scissors',
    inspireWhen: {
      anyPanelIds: ['c7_p_metric', 'c7_p_scope'],
      hintLabel: '現場の負担や検証の枠が見えてきて、小さな約束が浮かんだ！',
    },
    canUseWithoutTarget: true,
    condition: {
      minUnlockedPanels: 4,
    },
    defaultTrustDelta: 15,
    comboGroup: 'breakthrough',
  },
];
