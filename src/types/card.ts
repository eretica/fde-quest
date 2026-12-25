export type CardCategory =
  | 'probe'
  | 'tech_constraint'
  | 'rapport_struct'
  | 'hypothesis';

export type CardScope = 'common' | 'case';

/** スキーマ駆動の意味検査（検査G）で参照する「このカードが埋める情報スロット」 */
export type CardInfoSlot =
  | 'volume'
  | 'details'
  | 'workflow'
  | 'goal'
  | 'budget_deadline'
  | 'quality_data'
  | 'governance'
  | 'scope_auto'
  | 'align';

export type CardRiskLevel = 'low' | 'mid' | 'high';

export type CardPassiveBonus =
  | 'highlight_ambiguous'
  | 'trust_shield'
  | 'combo_refund';

/** カード使用条件・ハイリスク根拠ルール */
export interface CardPlayCondition {
  /** 使用に必要な最低クライアント信頼度（例: 現場の本音ヒアリング = 60） */
  minTrust?: number;
  /** 使用に必要な最低解放済み（unlocked）パネル枚数（例: MVPスコープ切り出し = 3） */
  minUnlockedPanels?: number;
  /** true の場合、対象パネルが hinted 状態だとチェイン強化が起きやすいことを示す */
  prefersHintedTarget?: boolean;
  /** true の場合、根拠不足での使用はハイリスクペナルティ対象になる */
  requiresEvidenceForSafeUse?: boolean;
  /** 根拠不足時に適用されるデフォルトの信頼度ペナルティ（負数） */
  unsafeTrustPenalty?: number;
}

/** 💡ひらめき派生: 待機中の上位特化カードが手札へ飛び込んでくる条件（いずれか1つ満たせば発動） */
export interface CardInspireCondition {
  /** いずれかのパネルが hinted または unlocked になったらひらめく */
  anyPanelIds?: string[];
  /** いずれかの追加証言が解放されたらひらめく */
  anyStatementIds?: string[];
  /** 信頼度がこの値以上になったらひらめく */
  minTrust?: number;
  /** プレイヤーに見せる短いひらめき理由（例: '過去データの話題からひらめいた！'） */
  hintLabel: string;
}

export interface SkillCard {
  id: string;
  name: string;
  /** 手札トレイ等の狭い表示領域向けの短縮名 */
  shortName: string;
  /** 共通基礎カードか、案件特化カードか */
  scope: CardScope;
  /** scope === 'case' の場合に所属する案件ID */
  caseId?: string;
  category: CardCategory;
  apCost: number;
  riskLevel: CardRiskLevel;
  /**
   * @deprecated ADR-0016 でレベルによるカード解放を廃止（データ上の目安として残すのみ、ゲームでは使わない）。
   * 初期手札かひらめき待機かは inspireWhen の有無で決まる。
   */
  unlockLevel: number;
  description: string;
  /** 効果の簡潔な要約（カード表面表示用） */
  effectSummary: string;
  /** カード選択時に「このカードを使うと具体的にこういう確認をします」がハッキリ伝わる行動説明 */
  actionPreview: string;
  /** FDEの実際の言い回し例（Phase 1 学習表示 / Phase 2 音声発話の補助輪に流用） */
  exampleUtterance: string;
  /** lucide-react のアイコン名（例: 'Search', 'Database', 'ShieldAlert'） */
  icon: string;
  condition?: CardPlayCondition;
  /** 発言ターゲットを指定せず盤面全体に対して使用可能か（例: 整理・合意形成 / MVPスコープ切り出し） */
  canUseWithoutTarget?: boolean;
  /** 盤面全体への汎用使用時など、シナリオ側の上書きがない場合のデフォルト信頼変化 */
  defaultTrustDelta?: number;
  /** カード表面に小さく表示するシチュエーションタグ（「どんな場面で使うか」。発言側には正解タグを出さない） */
  situationTags?: string[];
  /** このカードが埋める情報スロット（スキーマ駆動の意味整合チェック用） */
  asksSlot?: CardInfoSlot;
  /** 連続解放チェイン判定のヒント用グループ（例: 'data', 'org', 'tech'） */
  comboGroup?: string;
  passiveBonus?: CardPassiveBonus;
  /**
   * 未設定 = 商談開始時から手札に並ぶ。設定あり = 開始時は待機（reserveCardIds）で、
   * 条件達成の瞬間に自動で手札へ飛び込む（💡ひらめき）。
   */
  inspireWhen?: CardInspireCondition;
}
