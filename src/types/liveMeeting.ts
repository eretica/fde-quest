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
  /** 演技の振る舞い（プリセット＋上書き。未指定は標準。ADR-0021） */
  behavior?: PresetConfig<PersonaPresetId, PersonaBehavior>;
}

// ---------------------------------------------------------------------------
// ペルソナの振る舞い／学習支援ポリシー（ADR-0021）
// プリセット表の単一情報源は src/data/liveMeetings/presets.json（サーバーも同じJSONを読む）
// ---------------------------------------------------------------------------

/** プリセット指定＋案件ごとの部分上書き */
export interface PresetConfig<K extends string, T> {
  preset: K;
  overrides?: Partial<T>;
}

/** 相手の人格の振る舞い（演技・誘導。採点には影響しない） */
export interface PersonaBehavior {
  /** プレイヤーが迷ったら担当者から話題を決めて主導する（「〇〇からお話ししますね」／丸投げへの案内） */
  leadsWhenLost: boolean;
  /** 次の話題フック: none=添えない / subtle=LLMに任せ自然なら添える / explicit=毎回ほぼそのまま添える */
  hookStyle: 'none' | 'subtle' | 'explicit';
  /** 専門用語への態度: avoid=苦手 / neutral=人格設定どおり / enjoy=好んで使い乗ってくる */
  jargonAffinity: 'avoid' | 'neutral' | 'enjoy';
  /** 答え方: structured=要点よく整理 / tentative=留保が多く曖昧 / terse=短くそっけない */
  answerStyle: 'structured' | 'tentative' | 'terse';
}
export type PersonaPresetId = 'cooperative_guide' | 'decisive_executive' | 'standard';

/** 学習支援（判定の寛容さ・信頼度の付け方。決定論 Director が使う） */
export interface LearningPolicy {
  /** standard=通常の分類 / broad=素直な大枠の質問も拾い、完全な丸投げだけを vague_open にする */
  classification: 'standard' | 'broad';
  /** 丸投げ（vague_open）1回の信頼度減点の大きさ。0=減点なし（標準3） */
  vagueQuestionPenalty: number;
  /** progress_only=前進したターンだけ意図加点（ADR-0020）/ intent=丁寧な質問そのものでも加点 */
  trustGain: 'progress_only' | 'intent';
}
export type LearningPresetId = 'tutorial' | 'standard';

/** 大枠の質問の分類手がかり（classification=broad のとき使う） */
export interface BroadQuestionCue {
  cues: string[];
  intents: MeetingIntent[];
  /** 該当させたい事実のキーワード（事実の keywords と照合） */
  factTerms?: string[];
}

/** 案件固有の誘導文（無ければコードの汎用フォールバックを使う） */
export interface LiveMeetingGuidance {
  /** 相手ヘッダーに出す補足バッジ（例: 🌱 チュートリアル（…）） */
  badge?: string;
  /** 左ペインの「話し始めのヒント」 */
  topicGuide?: string;
  /** 丸投げへの案内（leadsWhenLost のとき） */
  navigationReply?: string;
  /** 話題が出尽くしたときの締めへの誘い */
  wrapUpLead?: string;
  /** 事実ID別の次の話題フック（未開示事実の中身は書かない） */
  hooks?: Record<string, string>;
  /** 事実ID別の担当者主導の一言（未開示事実の中身は書かない） */
  leads?: Record<string, string>;
  /** 大枠の質問の分類手がかり */
  broadCues?: BroadQuestionCue[];
}

/** 初心者向け: ステージ別の「お手本トーク台本」の1ステップ（答えの事実内容は書かない） */
export interface LiveTalkScriptStep {
  id: string;
  /** 例: ① 信頼獲得・状況整理 */
  title: string;
  /** 狙い（なぜこの順番で聞くのか） */
  aim: string;
  /** そのまま使える一言例（クリックで入力欄へコピー） */
  samples: string[];
}

export type MeetingFactLayer = 'surface' | 'latent' | 'constraint' | 'landmine';
export type MeetingBoardColumn =
  | 'fact'
  | 'hypothesis'
  | 'latent_need'
  | 'constraint'
  | 'open';

/**
 * ライブホワイトボードの確認枠（FDEが必ず探る6項目。ADR-0020）
 * カード側ジャンルとの対応: KPI・数字→kpi、制約・期限→scope_budget、関係者→approval
 */
export type LiveBoardSlotId =
  | 'kpi'
  | 'success_criteria'
  | 'scope_budget'
  | 'data_access'
  | 'approval'
  | 'operation';

/** 枠の状態: 未確認 → 証言あり → 裏取り済み */
export type LiveBoardSlotStatus = 'unconfirmed' | 'testimony' | 'verified';

/** 事実の裏付け（記録の事実が開示済み、または資料行の引用で「裏取り済み」になる） */
export interface MeetingFactCorroboration {
  factIds?: string[];
  lineIds?: string[];
}

export interface MeetingFact {
  id: string;
  /** 例: F-01 / LN-01 / C-01 / LM-01 */
  code: string;
  layer: MeetingFactLayer;
  boardColumn: MeetingBoardColumn;
  title: string;
  /** 開示後にのみ演技LLMへ渡す */
  content: string;
  /** デモ応答（オフライン）で相手が話す一人称の台詞。無ければ content をそのまま話す */
  spokenLine?: string;
  /** 未確認時にボードへ出す抽象ラベル（ネタバレ禁止） */
  fogHint: string;
  revealIntents: MeetingIntent[];
  requiresFactIds?: string[];
  minTrust?: number;
  /** オフライン分類／サーバー側の事実マッチ補助 */
  keywords?: string[];
  /** ホワイトボードの確認枠 */
  slot: LiveBoardSlotId;
  /** 根拠の種類（既定 testimony=証言のみ。record=記録・資料で裏付けのある事実で、開示時点で裏取り済み） */
  basis?: 'testimony' | 'record';
  /** 体感値・推測（確定事実のように見せない） */
  estimate?: boolean;
  /** これが揃うと裏取り済みになる */
  corroboratedBy?: MeetingFactCorroboration;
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
  /**
   * 根拠になる事実（いずれか開示済みなら根拠あり）。groundingLineIds と両方未指定なら照合しない。
   * 根拠のない論点をリキャップで述べると、相手は「まだ伺っていない」と異議を出す（ADR-0020）
   */
  requiresFactIds?: string[];
  /** 根拠になる事前共有資料の行（資料は最初から共有済みなので、これがあれば常に根拠あり） */
  groundingLineIds?: string[];
  /** 欠けると合意しない必須論点 */
  mandatory?: boolean;
}

export interface FinalCheckOption {
  id: string;
  /** プレイヤーが返すひとこと */
  label: string;
  /** good=誠実に止めて合意 / soft=条件つき合意 / bad=安請け合い（やり直し） */
  grade: 'good' | 'soft' | 'bad';
  /** 相手の返答 */
  clientReply: string;
  expression: 'neutral' | 'guarded' | 'sweating' | 'impressed' | 'angry';
  /** なぜ良いか／危ないかの短い1行フィードバック */
  feedback: string;
}

export interface FinalCheckChallenge {
  /** 相手が最後に投げてくる「うっかり確認」の台詞 */
  clientPrompt: string;
  /** 3択の切り返し */
  options: FinalCheckOption[];
}

export interface ClosingAgreementSpec {
  requiredTopics: ClosingTopic[];
  /** 未確認のまま約束するとクライアントが訂正・異議を出すNG事項 */
  forbiddenPromises: string[];
  /** forbiddenPromises と同順の正規表現ソース（オフライン判定用。否定文は除外される） */
  forbiddenPromisePatterns?: string[];
  passTopicCount: number;
  /** 案2: 長文リキャップの代わりに相手が最後に投げる「うっかり確認」への1ターン返し */
  finalCheck?: FinalCheckChallenge;
}

export interface MentorNextQuestion {
  /** そのまま入力欄に入れて使える具体的な質問文 */
  text: string;
  /** なぜ今この質問を投げると効果的かの1行理由 */
  reason: string;
  /** 狙う確認枠のラベル（例: 数値・KPI） */
  slotLabel?: string;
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
  /** 次に投げると効果的な具体的な質問提案（タップで入力欄へコピー） */
  nextQuestions?: MentorNextQuestion[];
  /** 非同期AIメンターで強化済みかどうか */
  enhancedByAi?: boolean;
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

/** 案件の段階（カード側 CASE-01〜08 の段階と同じ意味） */
export interface LiveMeetingStage {
  number: number;
  /** 例: STAGE-1 */
  code: string;
  /** 例: 課題把握 */
  label: string;
  /** このステージで身に付けること（1文） */
  goal: string;
  /** このステージのゴール枠（合格の目安。S判定で全て証言以上が必要） */
  goalSlotIds: LiveBoardSlotId[];
}

export interface LiveMeetingScenario {
  id: string;
  stage: LiveMeetingStage;
  /** おすすめ順（前ステージID）。表示用のみで、ロックには使わない（全ステージ常時開放） */
  unlockCondition?: { requiredClearedMeetingId: string };
  /** 枠ごとの「そのまま使える質問例」（初心者向け。答えは書かない。ヒント表示OFFでは非表示） */
  slotHints?: Partial<Record<LiveBoardSlotId, string[]>>;
  /** 通しの「お手本トーク台本」（信頼獲得→状況整理→KPI→合意の王道フロー） */
  talkScript?: LiveTalkScriptStep[];
  /** 枠ごとの確認観点ヒントの上書き（答えは書かない） */
  boardHints?: Partial<Record<LiveBoardSlotId, string>>;
  /** オフライン分類の意図手がかり（案件固有の語。共通の手がかりに追加される） */
  intentCues?: Partial<Record<MeetingIntent, string[]>>;
  /** オフライン分類の早計な約束パターン（正規表現ソース。共通パターンに追加される） */
  overpromisePatterns?: string[];
  title: string;
  companyName: string;
  summary: string;
  openingStatement: string;
  persona: PersonaProfile;
  /** 学習支援ポリシー（プリセット＋上書き。未指定は標準。ADR-0021） */
  learning?: PresetConfig<LearningPresetId, LearningPolicy>;
  /** 案件固有の誘導文（フック・主導・案内・分類手がかり） */
  guidance?: LiveMeetingGuidance;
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
  /** このイベントで新たに裏取り済みになった事実 */
  verifiedFactIds: string[];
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
  /** プレイヤーが会話で引用した資料行（裏取りの判定に使う） */
  citedLineIds: string[];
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
  /** 述べたが、まだ相手から聞いていない（根拠のない）論点 */
  ungroundedTopicIds: string[];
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

export type LiveMeetingRank = 'S' | 'A' | 'B' | 'C' | 'F';

export interface LiveBoardSlotSummary {
  slotId: LiveBoardSlotId;
  label: string;
  status: LiveBoardSlotStatus;
  goal: boolean;
}

export interface ConversationFlowFeedback {
  /** 会話全体を一言で振り返る総評 */
  overallHeadline: string;
  /** 良かった会話の流れ・タイミング（具体的なTurn番号や行動つき） */
  goodPoints: string[];
  /** 悪かった点・もったいなかった点（課題・改善ポイント） */
  badPoints?: string[];
  /** 次回ここをこうするとさらに良くなるアクション */
  nextTips: string[];
  /** このステージで意識すると良い王道フロー */
  idealFlowHint: string;
  /** AIメンターによる会話ログ全体の詳細分析済みかどうか */
  enhancedByAi?: boolean;
}

export interface LiveMeetingReview {
  score: number;
  /** F=合意なし、C=合意したが中身が薄い（未クリア）、B以上でクリア */
  rank: LiveMeetingRank;
  cleared: boolean;
  breakdown: {
    trust: number;
    facts: number;
    /** 伏線の回収＋先回り */
    slips: number;
    /** 裏取り */
    verification: number;
    agreement: number;
    landminePenalty: number;
  };
  /** 確認枠ごとの到達状況 */
  board: LiveBoardSlotSummary[];
  /** 先回りで伏線より先に聞けた事実 */
  preemptedSlipIds: string[];
  /** 常に3場面（拾えた伏線／逃した一言や躓き／合意を動かした発言） */
  scenes: [ReviewScene, ReviewScene, ReviewScene];
  /** 会話全体の流れ・タイミングに対する具体的な総評フィードバック */
  conversationFeedback: ConversationFlowFeedback;
  agreement: AgreementMemo | null;
}
