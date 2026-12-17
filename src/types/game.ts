import type {
  BurnoutIf,
  InterruptEvent,
  Expression,
  FeedbackTag,
  PanelRevealState,
  ProposalSlotId,
  ProposalSynergy,
} from './scenario';
import type { WorkloadSessionState } from './workload';

export type GamePhase =
  | 'title'
  | 'briefing'
  | 'hearing'
  | 'proposal'
  | 'nemawashi'
  | 'executive_boss'
  | 'executive_result'
  | 'objection'
  | 'result'
  | 'live_meeting';

export type ResultRank = 'S' | 'A' | 'B' | 'C' | 'F';

export interface HearingLogEntry {
  id: string;
  turn: number;
  mode: 'card' | 'free_text' | 'voice';
  actionLabel: string;
  targetPhrase?: string;
  /** プレイヤー（FDE）が実際に投げかけた具体的な質問セリフ */
  playerQuestion: string;
  speakerId: string;
  dialogue: string;
  expression: Expression;
  trustDelta: number;
  apDelta: number;
  revealedPanelIds: string[];
  feedbackTag: FeedbackTag;
  /** 毎ターンのFDEコーチングフィードバック */
  coachingFeedback: string;
  comboLabel?: string;
  /** 具体的な聞き方3択を選んだ場合の評価 */
  questionChoiceGrade?: 'best' | 'ok' | 'bad';
  /** このターンでひらめいたカードID */
  inspiredCardIds?: string[];
  /** 「🔥 今が聞きどき！」成功時のラベル */
  hotWindowLabel?: string;
}

/** 突発ムチャぶり割り込みの解決結果 */
export interface InterruptResult {
  eventTitle: string;
  choiceLabel: string;
  grade: 'best' | 'ok' | 'bad';
  trustDelta: number;
  apDelta: number;
  replyDialogue: string;
  coachingFeedback: string;
  /** 回答で信頼が動いた結果、💡ひらめいたカードID */
  inspiredCardIds?: string[];
}

/** 提案デッキの選択マップ（chapterId/slotId -> ProposalOptionCard.id） */
export type ProposalPlacement = Partial<Record<ProposalSlotId, string>>;

export type ProposalSlotGrade = 'best' | 'accepted' | 'risky' | 'unselected';

export interface ProposalSlotResult {
  slotId: ProposalSlotId;
  optionId: string | null;
  optionTitle: string | null;
  grade: ProposalSlotGrade;
  score: number;
  persuasionStars: 0 | 1 | 3 | 5;
  feedback: string;
  riskNote?: string;
  /** 選んだ案の根拠パネルをヒアリングで全て発掘できていたか */
  hasEvidenceBacking?: boolean;
}

export interface ProposalEvaluation {
  slotResults: ProposalSlotResult[];
  triggeredSynergies: ProposalSynergy[];
  totalProposalScore: number;
  /** 言いなり・危険案を選んだ章数 */
  riskyCount: number;
  /** 未選択のまま提出した章数 */
  unselectedCount: number;
}

export type ObjectionOutcome = 'perfect' | 'partial' | 'failed';

export interface ObjectionTurnResult {
  objectionId: string;
  selectedPanelIds: string[];
  outcome: ObjectionOutcome;
  trustDelta: number;
  responseDialogue: string;
  cutInText?: string;
  /** なぜ成功／失敗したかのFDE振り返りコーチング */
  coachingFeedback: string;
}

/** 結果画面の4軸スコア（各 0〜100） */
export interface FourAxisScore {
  /** 要件発掘力 */
  discovery: number;
  /** 地雷回避力 */
  landmineAvoidance: number;
  /** 提案構築力 */
  proposalQuality: number;
  /** 決裁者論破・信頼管理力 */
  persuasion: number;
}

export interface EvaluationResult {
  scenarioId: string;
  rank: ResultRank;
  totalScore: number;
  cleared: boolean;
  abortedReason?: 'trust_depleted';
  axes: FourAxisScore;
  unlockedPanelIds: string[];
  missedLandmineIds: string[];
  triggeredBurnouts: BurnoutIf[];
  proposalEvaluation: ProposalEvaluation;
  objectionResults: ObjectionTurnResult[];
  expGained: number;
  previousLevel: number;
  newLevel: number;
  /** @deprecated ADR-0016 でレベルによるカード解放を廃止。常に空配列 */
  newlyUnlockedCardIds: string[];
  /** @deprecated ADR-0016 で持ち込みデッキ枠を廃止。newDeckCapacity と同値（表示しない） */
  previousDeckCapacity: number;
  /** @deprecated ADR-0016 で持ち込みデッキ枠を廃止。previousDeckCapacity と同値（表示しない） */
  newDeckCapacity: number;
}

/** 商談開始時に決定した割り込み（イベント＋発火ターン） */
export interface InterruptPlan {
  event: InterruptEvent;
  triggerAfterTurn: number;
}

export interface HearingSessionState {
  scenarioId: string;
  turn: number;
  remainingAp: number;
  maxAp: number;
  trust: number;
  maxTrust: number;
  deckCardIds: string[];
  usedCardIds: string[];
  usedGlobalActionCardIds: string[];
  /** 前回の整理・合意形成成功時点での hinted / unlocked パネルID一覧（開幕ぶっぱ・新発見ゼロ連打検知用） */
  lastSummarizedPanelIds: string[];
  lastComboGroup: string | null;
  comboStreak: number;
  visibleStatementIds: string[];
  panelStates: Record<string, PanelRevealState>;
  activeExpression: Expression;
  activeSpeakerId: string;
  logs: HearingLogEntry[];
  /** 直前ターンで使用したカードID（「数字・頻度を聞く」連続使用＝尋問疲れ判定用） */
  lastPlayedCardId?: string | null;
  /** 直前ターンで質問した発言ターゲットID（同じ質問の繰り返し判定用） */
  lastPlayedTargetId?: string | null;
  /** 相手から聞き出せた事実ID（チェイン発火条件。パネルの hinted 状態とは別に「何を聞いたか」を持つ） */
  confirmedFactIds?: string[];
  /** 発言ターゲットID → すでに有効な回答を得たカードID（同じカードの再質問で新事実が生えないようにする） */
  probedCardIdsByTarget?: Record<string, string[]>;
  /** 実際に攻略（✅）できた発言ターゲットID。同じ論点パネルを共有する追加証言を個別に判定する */
  resolvedTargetIds?: string[];
  /** 現在手札に常時オープンで並んでいるカードID（inspireWhen 未設定のカード＋ひらめき済みカード） */
  handCardIds: string[];
  /** 💡ひらめき待機中のカードID（inspireWhen の条件達成で自動的に handCardIds へ移動） */
  reserveCardIds: string[];
  /** 現在のターン限定「🔥 今が聞きどき！」点灯中のターゲットID */
  hotTargetIds: string[];
  /** 現在のターン限定「🔥 今が聞きどき！」点灯中の新着証言ID */
  hotStatementIds: string[];
  /** 今回の商談で発生する割り込み計画（null=発生なし／未設定=案件固有イベントを規定ターンで発火） */
  interruptPlan?: InterruptPlan | null;
  /** 対応待ちの突発ムチャぶり割り込み */
  pendingInterrupt: InterruptEvent | null;
  interruptResolved: boolean;
  lastInterruptResult?: InterruptResult | null;
  /** 割り込みへの回答で相手（話者）との信頼が動いた記録（ADR-0018 の人物別の関係悪化判定に使う。旧状態は未設定） */
  interruptTrustLog?: Array<{ turn: number; speakerId: string; trustDelta: number }>;
  /** 質問で発生した相手の作業と、時間差の連絡（ADR-0011。scenario.workload がある案件のみ） */
  workload?: WorkloadSessionState;
}

export interface GameSessionState {
  phase: GamePhase;
  selectedScenarioId: string | null;
  /** 独立モード『AIライブ商談ルーム』で選択中の商談ID */
  selectedLiveMeetingId: string | null;
  hearing: HearingSessionState | null;
  proposalPlacement: ProposalPlacement;
  proposalEvaluation: ProposalEvaluation | null;
  objectionIndex: number;
  objectionResults: ObjectionTurnResult[];
  result: EvaluationResult | null;
}

export interface StageRecord {
  bestRank: ResultRank;
  bestScore: number;
  attempts: number;
  cleared: boolean;
  discoveredPanelIds: string[];
  triggeredBurnoutIds: string[];
  lastPlayedAt: string;
}

export interface PlayerSettings {
  muted: boolean;
  textSpeed: 'normal' | 'fast' | 'instant';
}

export const PROGRESS_SCHEMA_VERSION = 5;

export interface PlayerProgress {
  schemaVersion: number;
  level: number;
  exp: number;
  /** @deprecated ADR-0016 で持ち込みデッキ枠を廃止。旧セーブ互換のため保存だけ続ける（未使用） */
  deckCapacity: number;
  /** @deprecated ADR-0016 でカード解放を廃止。全カードIDを保持する（未使用） */
  unlockedCardIds: string[];
  /** @deprecated ADR-0016 でデッキ編成を廃止（未使用） */
  deckCardIds: string[];
  /** @deprecated ADR-0016 でデッキ編成を廃止。旧セーブの値は読み捨てる（未使用） */
  stageDecks: Record<string, string[]>;
  stageRecords: Record<string, StageRecord>;
  settings: PlayerSettings;
  /**
   * 初回プレイ用チュートリアル（操作説明）の既読状態。任意フィールドで schemaVersion は上げない。
   * 無い旧セーブは「未見」として扱う。
   */
  tutorial?: TutorialProgress;
  /**
   * AI実戦モード（ライブ商談）のステージ記録（ADR-0020）。任意フィールドで schemaVersion は上げない。
   * カードの stageRecords とは混ぜない（「クリア n/8件」の集計を崩さないため）。無い旧セーブは未挑戦扱い。
   */
  liveMeetingRecords?: Record<string, LiveMeetingRecord>;
}

/** AI実戦モードのステージ記録（B以上でクリア） */
export interface LiveMeetingRecord {
  bestRank: ResultRank;
  bestScore: number;
  attempts: number;
  cleared: boolean;
  lastPlayedAt: string;
}

/** チュートリアルの既読状態（ステージ＝フェーズ単位で1回だけ出す） */
export interface TutorialProgress {
  /** 見終えた（またはスキップした）ステージのID */
  seenFlowIds: string[];
  /** 「チュートリアルをすべてスキップ」した */
  skippedAll?: boolean;
}

export interface LevelRule {
  level: number;
  requiredExp: number;
  title: string;
  /** @deprecated ADR-0016 で持ち込みデッキ枠を廃止（値は旧セーブ互換用、ゲームでは使わない） */
  deckCapacity: number;
}
