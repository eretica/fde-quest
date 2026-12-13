/**
 * 『AIライブ商談ルーム』独立型定義（カードモードの型とは完全に分離）
 *
 * 3層分離: ①意味抽出（LLM/オフライン分類）→ ②決定論Director（事実開示・伏線・地雷・信頼度）→ ③演技LLM＋メンター囁き
 */

export type TechLiteracy = 'low' | 'medium' | 'high';
export type HelpfulnessStyle = 'cooperative' | 'guarded' | 'vague';

export type MeetingIntent =
  | 'ask_workflow'
  | 'quantify'
  | 'probe_slip'
  | 'check_constraint'
  | 'check_data_permission'
  | 'translate_jargon'
  | 'use_heavy_jargon'
  | 'premature_solution'
  | 'overpromise'
  | 'confirm_understanding'
  | 'ask_stakeholder'
  | 'cite_material'
  | 'vague_open';

export interface PersonaProfile {
  id: string;
  name: string;
  title: string;
  department: string;
  avatarSeed: string;
  accentColor: string;
  personality: string;
  techLiteracy: TechLiteracy;
  helpfulness: HelpfulnessStyle;
  /** この人が答えられる領域 */
  domainKnowledge: string[];
  /** この人が知らない／別部署確認が必要な領域 */
  blindSpots: string[];
  /** 専門用語を振られたときのリアルな反応指針 */
  jargonReactionStyle: string;
}

export type MeetingFactLayer = 'surface' | 'latent' | 'constraint' | 'landmine';
export type MeetingBoardColumn =
  | 'fact'
  | 'hypothesis'
  | 'latent_need'
  | 'constraint'
  | 'open';

export interface MeetingFact {
  id: string;
  /** 例: F-01 / LN-01 / C-01 / LM-01 */
  code: string;
  layer: MeetingFactLayer;
  boardColumn: MeetingBoardColumn;
  title: string;
  /** 開示後にのみ演技LLMへ渡す */
  content: string;
  /** 未確認時にボードへ出す抽象ラベル（ネタバレ禁止） */
  fogHint: string;
  revealIntents: MeetingIntent[];
  requiresFactIds?: string[];
  minTrust?: number;
  /** オフライン分類／サーバー側の事実マッチ補助 */
  keywords?: string[];
}

export type MeetingSlipTrigger =
  | { type: 'turn'; turn: number }
  | { type: 'silence' }
  | { type: 'after_fact'; factId: string };

/** ポロッと伏線 */
export interface MeetingSlip {
  id: string;
  speakerId: string;
  /** クライアントがポロッと漏らす印象的な一言 */
  text: string;
  trigger: MeetingSlipTrigger;
  /** 回収すると開示・深掘りされる潜在ニーズや制約 */
  linksFactId: string;
  /** 回収猶予ターン数 */
  recoveryWindowTurns: number;
  keywords: string[];
}

export interface MeetingLandmine {
  id: string;
  triggerIntents: MeetingIntent[];
  /** 全て開示済みなら発火しない（未達で発火） */
  unlessFactIds?: string[];
  trustDelta: number;
  title: string;
  explanation: string;
}

export interface ClosingTopic {
  id: string;
  label: string;
  description: string;
  keywords: string[];
}

export interface ClosingAgreementSpec {
  requiredTopics: ClosingTopic[];
  /** 未確認のまま約束するとクライアントが訂正・異議を出すNG事項 */
  forbiddenPromises: string[];
  /** forbiddenPromises と同順の正規表現ソース（オフライン判定用。否定文は除外される） */
  forbiddenPromisePatterns?: string[];
  passTopicCount: number;
}

export interface MentorWhisper {
  /** 今クライアントが受けた印象1行 */
  clientImpression: string;
  /** 自分の直前発話に対するプロFDEの言い換えバリエーション */
  rephraseOptions: Array<{
    style: 'soft' | 'structured';
    label: string;
    text: string;
  }>;
  /** ネタバレなしの次観点1行 */
  focusHint?: string;
}

export interface MeetingMaterialLine {
  id: string;
  text: string;
}

export interface MeetingMaterial {
  id: string;
  title: string;
  lines: MeetingMaterialLine[];
}

export interface CitedMaterialLine {
  materialId?: string;
  lineId: string;
  text: string;
}

export interface LiveMeetingScenario {
  id: string;
  title: string;
  companyName: string;
  summary: string;
  openingStatement: string;
  persona: PersonaProfile;
  materials: MeetingMaterial[];
  facts: MeetingFact[];
  slips: MeetingSlip[];
  landmines: MeetingLandmine[];
  closing: ClosingAgreementSpec;
  /** 相手に伝わらない専門用語（use_heavy_jargon 判定用） */
  jargonTerms: string[];
  initialTrust: number;
  maxTurns: number;
  silence: {
    counterQuestions: string[];
    closingNudges: string[];
  };
}

// ---------------------------------------------------------------------------
// 状態・イベント
// ---------------------------------------------------------------------------

export type SlipStatus = 'open' | 'recovered' | 'missed';

export interface SlipRecord {
  slipId: string;
  firedAtTurn: number;
  status: SlipStatus;
  recoveredAtTurn?: number;
  /** 即回収ボーナス（発生直後のターンで拾った） */
  immediate?: boolean;
  missedAtTurn?: number;
}

export interface LandmineHit {
  landmineId: string;
  turn: number;
  trustDelta: number;
}

export interface AgreementMemo {
  agreedAtTurn: number;
  coveredTopicIds: string[];
  summaryLines: string[];
  openItems: string[];
  correctedAfterObjection: boolean;
}

export type LiveMeetingEventKind = 'turn' | 'silence' | 'recap';

export interface LiveMeetingTurnEvent {
  id: string;
  kind: LiveMeetingEventKind;
  turn: number;
  utterance: string;
  intents: MeetingIntent[];
  trustBefore: number;
  trustAfter: number;
  trustDelta: number;
  revealedFactIds: string[];
  firedSlipIds: string[];
  recoveredSlipIds: string[];
  immediateSlipIds: string[];
  missedSlipIds: string[];
  landmineIds: string[];
  /** 公開済み事実ID（このイベント後） */
  allowedFactIds: string[];
  notes: string[];
}

export interface LiveMeetingState {
  scenarioId: string;
  turn: number;
  trust: number;
  status: 'active' | 'agreed' | 'ended';
  revealedFactIds: string[];
  slips: SlipRecord[];
  landmineHits: LandmineHit[];
  events: LiveMeetingTurnEvent[];
  silenceCount: number;
  recapAttempts: number;
  hadRecapObjection: boolean;
  agreement: AgreementMemo | null;
}

/** 意味抽出層（LLM or オフライン）の出力 */
export interface UtteranceClassification {
  utterance: string;
  intents: MeetingIntent[];
  matchedFactIds: string[];
  probedSlipId: string | null;
  citedLineId: string | null;
  jargonTerms: string[];
}

/** 演技LLMへ渡す許可済み事実（未開示は絶対に含めない） */
export interface AllowedFact {
  id: string;
  code: string;
  layer: MeetingFactLayer;
  title: string;
  content: string;
}

export interface RecapClassification {
  utterance: string;
  coveredTopicIds: string[];
  violatedPromises: string[];
}

export interface OralRecapResult {
  agreed: boolean;
  coveredTopicIds: string[];
  missingTopicIds: string[];
  violatedPromises: string[];
  objectionPoints: string[];
  clientReply: string;
  agreement: AgreementMemo | null;
}

export type SilenceKind = 'slip' | 'counter_question' | 'closing_nudge';

export interface SilenceResult {
  kind: SilenceKind;
  speakerId: string;
  text: string;
  slipId?: string;
}

export type ReviewSceneKind = 'caught_slip' | 'missed_moment' | 'agreement_driver';

export interface ReviewScene {
  kind: ReviewSceneKind;
  turn: number;
  title: string;
  quote: string;
  commentary: string;
}

export interface LiveMeetingReview {
  score: number;
  rank: 'S' | 'A' | 'B' | 'C';
  breakdown: {
    trust: number;
    facts: number;
    slips: number;
    agreement: number;
    landminePenalty: number;
  };
  /** 常に3場面（拾えた伏線／逃した一言や躓き／合意を動かした発言） */
  scenes: [ReviewScene, ReviewScene, ReviewScene];
  agreement: AgreementMemo | null;
}
