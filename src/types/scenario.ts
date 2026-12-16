import type { SkillCard } from './card';
import type { NemawashiConfig } from './nemawashi';
import type { WorkloadConfig } from './workload';

export type Expression =
  | 'neutral'
  | 'guarded'
  | 'sweating'
  | 'impressed'
  | 'angry';

export type CharacterRole =
  | 'sponsor'
  | 'field'
  | 'it'
  | 'executive'
  | 'legal'
  | 'pm';

export interface CharacterProfile {
  id: string;
  name: string;
  title: string;
  role: CharacterRole;
  /** カスタムSVGアバターの造形バリエーション決定用シード */
  avatarSeed: string;
  accentColor: string;
  personality: string;
}

export type PanelCategory =
  | 'root_cause'
  | 'constraint'
  | 'landmine'
  | 'metric'
  | 'stakeholder'
  | 'past_failure'
  | 'breakthrough';

export type PanelRevealState = 'locked' | 'hinted' | 'unlocked';

export type PanelSeverity = 'core' | 'critical_landmine' | 'bonus';

/** Phase 2（AI×音声ヒアリング）の構造化出力判定にそのまま流用する基準 */
export interface PanelAiCriteria {
  /** unlocked に到達したと判定する具体的条件 */
  discoveryCriteria: string;
  /** hinted に到達したと判定する具体的条件 */
  hintCriteria: string;
  /** クライアントAIが質問される前にネタバレしてはいけない事実 */
  forbiddenSpoiler: string;
  /** 良いヒアリング発話の例（Phase 2 コーチング・プロンプト補助用） */
  sampleGoodQuestions?: string[];
}

export interface RequirementPanel {
  id: string;
  /** 付箋に表示する短い管理コード（例: 'P-01', 'LM-01'） */
  code: string;
  category: PanelCategory;
  severity: PanelSeverity;
  /** locked 状態で霧・モヤ越しに表示する仮見出し */
  fogTitle: string;
  /** hinted 状態（輪郭）で表示する手がかり */
  hintText: string;
  /** unlocked 状態（確定）で表示する正式タイトル */
  title: string;
  /** 要件の詳細テキスト */
  summary: string;
  /** 提案書スロットに配置した際に表示する要約フレーズ */
  proposalExcerpt: string;
  /** 同一グループのパネルを連続解放した際にコンボ発動 */
  comboGroup?: string;
  aiCriteria: PanelAiCriteria;
}

export type FeedbackTag =
  | 'critical'
  | 'partial'
  | 'miss'
  | 'landmine_hit'
  | 'rapport';

export interface ComboTrigger {
  group: string;
  apRefund: number;
  bonusTrust: number;
  label: string;
}

export interface TargetCardReaction {
  /** プレイヤー（FDE）が実際にクライアントへ投げかける具体的な質問セリフ */
  playerQuestion?: string;
  dialogue: string;
  /** 省略時は対象発言の speakerId を使用 */
  speakerId?: string;
  expression: Expression;
  trustDelta: number;
  /** 対象パネルの到達状態（現在の状態より下がらないようエンジン側で制御） */
  revealTo?: PanelRevealState;
  /** 一括監査カード等で複数パネルを同時に解放する場合に使用 */
  additionalPanelUpdates?: Array<{
    panelId: string;
    revealTo: PanelRevealState;
  }>;
  /** 本音や追加証言を新たに発言リストへ出現させる */
  unlockStatementIds?: string[];
  feedbackTag: FeedbackTag;
  /** 逆転裁判風の強調カットイン文言（例: 'そこだ！', '地雷を暴いた！'） */
  cutInText?: string;
  /** FDEとしての良かった点・ダメだった点＆改善ポイントを解説する1〜2行コーチング */
  coachingFeedback?: string;
  /** この反応でコンボ／チェインが発動した場合のボーナス */
  comboTrigger?: ComboTrigger;
  /** この反応で相手から実際に聞き出せる事実ID（案件内の任意の識別子） */
  providesFactIds?: string[];
  /** チェイン反応の発火に必要な事実ID。未取得なら通常反応にフォールバックし、聞いていない情報は出さない */
  requiresFactIds?: string[];
}

/** ハイリスクカード（例: それ本当にAI要ります？）を安全に成功させる根拠条件 */
export interface HighRiskSafeCondition {
  requiredUnlockedPanelIds?: string[];
  requiredHintedPanelIds?: string[];
  minTrust?: number;
}

/**
 * 勝負どころ3択で △（ok）を選んだときだけ出る「言い直し」2択の1つ（正解1・不正解1）。
 * 相手の違和感（ok の dialogueOverride）を拾えたかで決まり、AP は追加消費しない。
 */
export interface RecoveryChoice {
  id: string;
  /** 言い直しのセリフ（外側の「」なし。語句の引用は『』） */
  utterance: string;
  /** 相手の引っかかりを拾えた正解なら true */
  isCorrect: boolean;
  dialogue: string;
  expression: Expression;
  /** 成功: 0〜+2（一発◎より低く） / 失敗: -2〜-4 */
  trustDelta: number;
  /** 成功時は 'unlocked' を指定可（元反応の解放段階＝◎相当を超えない範囲に丸める） */
  revealTo?: PanelRevealState;
  /** 成功時に聞き出せたことになる事実ID（TargetCardReaction.providesFactIds と同じ） */
  providesFactIds?: string[];
  coachingFeedback: string;
}

/** 勝負どころで提示する「具体的な聞き方」3択の1つ */
export interface QuestionChoice {
  id: string;
  /** プレイヤーが選ぶ具体的な聞き方セリフ（答えバレラベルなし・外側の「」なし。語句の引用は『』） */
  utterance: string;
  grade: 'best' | 'ok' | 'bad';
  /** best は省略可（元の反応を使用）。ok / bad 時はリアルなクライアント返答を上書き */
  dialogueOverride?: string;
  expressionOverride?: Expression;
  /**
   * 絶対値での trustDelta 上書き（例: best=+3, ok=-3, bad=-14）。
   * best で省略時は元の trustDelta + 2。
   */
  trustDeltaOverride?: number;
  /** ok: 'hinted' 止まり / bad: 'locked'（解放失敗）等 */
  revealOverride?: PanelRevealState;
  /** この聞き方がなぜプロだったか / 惜しかったか / NGだったかのFDEコーチング */
  coachingFeedback: string;
  cutInOverride?: string;
  /** grade='ok' のときのみ有効。相手の反応を踏まえた「言い直し」2択（未定義なら従来どおり ok で終了） */
  recoveryChoices?: RecoveryChoice[];
}

export interface AmbiguousTarget {
  id: string;
  /** ClientStatement.text 内のハイライト対象となる完全一致フレーズ */
  phrase: string;
  /** 主に紐づく要件パネルID */
  panelId: string;
  /** 的中し、確定解放（または強い反応）を起こすカードID群 */
  effectiveCardIds: string[];
  /** 表層開示（hinted）に留まるカードID群 */
  partialCardIds?: string[];
  /** 地雷・逆効果となり信頼度が大きく低下するカードID群 */
  badCardIds?: string[];
  /**
   * cardId ごとの反応マップ。
   * 該当キーがない場合のフォールバックとして 'default_miss' を定義可能。
   */
  reactions: Record<string, TargetCardReaction>;
  /**
   * 対象パネルが既に hinted 状態の時に使うと発動する「2段階深掘りチェイン」反応。
   * キーは cardId。
   */
  chainReactions?: Record<string, TargetCardReaction>;
  /** ハイリスクカード用の根拠判定条件（未達時は unsafeReactions またはペナルティへ） */
  highRiskSafeCondition?: HighRiskSafeCondition;
  /** 根拠不足でハイリスクカードを切った場合の反応（キーは cardId） */
  unsafeReactions?: Record<string, TargetCardReaction>;
  /**
   * 勝負どころの「具体的な聞き方3択」（キーは cardId）。
   * best / ok / bad を各1つ。表示順はUI側で決定論シャッフルする。
   */
  questionChoices?: Record<string, QuestionChoice[]>;
}

export interface ClientStatement {
  id: string;
  speakerId: string;
  topicLabel: string;
  text: string;
  targets: AmbiguousTarget[];
  /** true なら開始時から表示、false なら他ターゲットの反応で追加解放 */
  initiallyVisible: boolean;
  defaultExpression?: Expression;
}

/** ターゲットを選ばず盤面全体に対して使用するカード（例: 整理・合意形成 / MVPスコープ切り出し）のシナリオ別挙動 */
export interface GlobalCardAction {
  cardId: string;
  minUnlockedPanels?: number;
  minTrust?: number;
  requiredPanelIds?: string[];
  /** true の場合、同じステージ中に1回だけ特別反応を発火 */
  oncePerStage?: boolean;
  reaction: TargetCardReaction;
}

/** 提案書の章ID（例: 'approach' | 'scope' | 'operation' | 'kpi' 等、案件ごとに3〜4章を柔軟定義） */
export type ProposalSlotId = string;

export type ProposalOptionGrade = 'best' | 'accepted' | 'risky';

/** 発掘した要件パネルを鍵にアンロックされる「提案戦略カード」 */
export interface ProposalOptionCard {
  id: string;
  chapterId: ProposalSlotId;
  title: string;
  /** 右側の「あなたの提案デッキ」プレビューに表示する具体的な提案内容 */
  summary: string;
  /** この案の根拠となるヒアリング発掘パネル。全選択可能だが、未発掘のまま選ぶと説得力が下がる（空配列 = 根拠不要） */
  requiredPanelIds: string[];
  grade: ProposalOptionGrade;
  score: number;
  /** 説得力スター数（内部評価用。UIには表示しない） */
  persuasionStars: 1 | 3 | 5;
  /** 中立なアプローチ種別ラベル（例: 'フル自動化アプローチ'。正解・不正解が分からない表現にする） */
  tagline?: string;
  /** この案の魅力・ウケるポイント */
  merit?: string;
  /** この案が成功するための前提条件・トレードオフ（ヒアリングの事実と照合させる） */
  assumption?: string;
  /** スピード・インパクト・安全性の中立3軸（1〜3。全部が満点にならないよう設計する） */
  tradeoff?: { speed: 1 | 2 | 3; impact: 1 | 2 | 3; safety: 1 | 2 | 3 };
  /** 言いなり・危険案を選んだ際の炎上・弱点リスク警告 */
  riskNote?: string;
  /** 解放根拠ラベル（例: '根拠: P-01 + LM-02'） */
  evidenceBadge?: string;
  /** どの決裁者の反論に刺さるかを示すラベル（例: '社長の反論に特効！'） */
  targetObjectionSpeaker?: string;
}

export interface ProposalChapter {
  slotId: ProposalSlotId;
  chapterNumber: number;
  label: string;
  /** プレイヤーに意思決定を促す問いかけ文 */
  promptQuestion: string;
  options: ProposalOptionCard[];
}

export interface ProposalSynergy {
  id: string;
  /** 提案デッキ内でこれら提案戦略カードIDがすべて選ばれているとシナジー発動 */
  requiredOptionIds: string[];
  bonusScore: number;
  label: string;
  description: string;
}

export interface DecisionObjection {
  id: string;
  order: number;
  speakerId: string;
  /** 決裁者・現場・情シスからの反論セリフ */
  argument: string;
  /** プレイヤーが迷ったときの思考ヒント */
  weaknessHint: string;
  /** 論破の正解となる証拠パネルID群 */
  counterPanelIds: string[];
  /** 1枚つきつけか、2枚同時つきつけが必要か */
  requiredEvidenceCount: 1 | 2;
  /** 指定時は、論破成功にこれらのパネルを必ず含める必要がある（成功セリフが前提とする論点の欠落防止） */
  mustIncludePanelIds?: string[];
  /**
   * 成功セリフが前提とする提案書の章と、perfect を認める採用案の grade（ADR-0012）。
   * 例: `{ integration: ['best'], approach: ['best', 'accepted'] }`。
   * 採用案が risky なら failed、許容外の grade・未選択なら partial に落とし、採用案と矛盾しない汎用台詞を返す。
   */
  premiseChapters?: Record<ProposalSlotId, ProposalOptionGrade[]>;
  /** 完璧論破時のカットイン文言 */
  successCutIn: string;
  successDialogue: string;
  /** 2枚要求のうち1枚のみ合致した場合の妥協反応 */
  partialSuccessDialogue?: string;
  failDialogue: string;
  /** 成功時：なぜこの根拠が決裁者を動かせたか・FDEの学び */
  successCoaching?: string;
  /** 部分成功時：あと一歩だった点・もう1つ必要だった視点 */
  partialCoaching?: string;
  /** 失敗時：決裁者が本当に懸念していた論点・ぶつけるべきだった事実／パネル */
  failCoaching?: string;
  trustPenalty: number;
  trustReward: number;
}

export interface BurnoutIf {
  id: string;
  /** いずれかが未達（未解放 or 提案未反映）の場合に炎上IFが発生 */
  triggerMissingPanelIds: string[];
  /** 'unlocked': パネル未解放で発生 / 'in_proposal': 提案書未配置でも発生 */
  checkMode?: 'unlocked' | 'in_proposal';
  /**
   * 指定時は、これらの提案オプションのいずれかを実際に採用した場合のみ発生する。
   * 採用していない設計を実行した炎上ストーリーにならないよう、物語の前提となる案を限定する。
   */
  onlyIfOptionIds?: string[];
  /**
   * true のとき、他章の選択肢が同じ根拠パネルを裏づけていても解除されない。
   * 根拠は onlyIfOptionIds で採用した案自身の requiredPanelIds だけで数える（onlyIfOptionIds 必須）。
   * 「危険な約束そのもの」が結末の原因で、別章の根拠では打ち消せない炎上IFに使う。
   */
  ownBackingOnly?: boolean;
  /** 着工から何ヶ月後の惨事か */
  monthsLater: number;
  title: string;
  summary: string;
  story: string;
  /** FDEとしての教訓 */
  lesson: string;
  /** リベンジに有効な推奨カードID */
  recommendedCardId: string;
}

export type PreSharedDocType = 'email' | 'slide' | 'memo' | 'sheet';

/** 商談前にクライアントから共有済みの資料（プレイヤーが商談中も読み返せる） */
export interface PreSharedMaterial {
  id: string;
  title: string;
  docType: PreSharedDocType;
  summary: string;
  bullets: string[];
}

export interface CaseBrief {
  caseCode: string;
  clientName: string;
  industry: string;
  senderName: string;
  senderTitle: string;
  emailSubject: string;
  emailBody: string;
  budgetHint: string;
  deadlineHint: string;
  meetingGoal: string;
  /** 事前共有資料。クライアントが「資料に書いた」と言及する前提はすべてここに記載する */
  preSharedMaterials?: PreSharedMaterial[];
}

export interface InterruptChoice {
  id: string;
  /** 選択肢タイトル（ネタバレしない中立ラベル） */
  label: string;
  /** あなた（FDE）の切り返しセリフ */
  utterance: string;
  grade: 'best' | 'ok' | 'bad';
  /** クライアントの反応セリフ */
  replyDialogue: string;
  replyExpression: Expression;
  trustDelta: number;
  /** best は +1（ボーナスAP）、ok は 0、bad は 0 or -1 */
  apDelta: number;
  coachingFeedback: string;
}

/** 商談途中の「⚡ 突発ムチャぶり」割り込みイベント */
export interface InterruptEvent {
  id: string;
  /** このターン数の完了後（以降の最初の機会）に1回だけ発火 */
  triggerAfterTurn: number;
  speakerId: string;
  title: string;
  /** クライアントからの急な割り込みセリフ */
  promptDialogue: string;
  /** 3択（UI表示順は決定論的シャッフル） */
  choices: InterruptChoice[];
}

/** 汎用ムチャぶりの案件別の文言（未指定の項目は汎用文のまま） */
export interface CommonInterruptOverride {
  title?: string;
  promptDialogue?: string;
  /** 選択肢IDごとの差し替え */
  choices?: Record<string, Partial<Pick<InterruptChoice, 'label' | 'utterance' | 'replyDialogue' | 'coachingFeedback'>>>;
}

export interface CaseScenario {
  id: string;
  stageNumber: number;
  title: string;
  subtitle: string;
  difficulty: 1 | 2 | 3;
  recommendedLevel: number;
  unlockCondition?: {
    requiredClearedStageId?: string;
    minLevel?: number;
  };
  brief: CaseBrief;
  characters: CharacterProfile[];
  /** この案件で使用する共通基礎カードID一覧 */
  commonCardIds: string[];
  /** @deprecated ADR-0016 で持ち込みデッキ枠を廃止（未使用） */
  minDeckCapacity?: number;
  /** この案件に特化した専用カード群（全カードを持ち込む。inspireWhen 付きはひらめきで手札へ） */
  caseCards: SkillCard[];
  /** 会議の残り時間（行動ポイント） */
  maxAp: number;
  initialTrust: number;
  maxTrust: number;
  statements: ClientStatement[];
  panels: RequirementPanel[];
  globalCardActions?: GlobalCardAction[];
  proposalChapters: ProposalChapter[];
  synergies: ProposalSynergy[];
  objections: DecisionObjection[];
  burnoutIfs: BurnoutIf[];
  /** 商談途中に1回発火する突発ムチャぶり割り込み */
  interruptEvent?: InterruptEvent;
  /**
   * 汎用ムチャぶり（data/commonInterrupts.ts）の文言を案件に合わせて差し替える（キーはイベントID）。
   * 会議名・期限など案件の設定と食い違う汎用文をそのまま出さないために使う
   */
  commonInterruptOverrides?: Record<string, CommonInterruptOverride>;
  /** 根回し＆社長ボス戦（ADR-0008。未定義の案件は従来の提案書→反論フローのまま） */
  nemawashi?: NemawashiConfig;
  /** 質問すると相手に仕事が発生する試作（ADR-0011。未定義の案件では動かない） */
  workload?: WorkloadConfig;
  /** クリア・挑戦時の基本獲得経験値 */
  baseExpReward: number;
  /** Phase 2（AIクライアント）用のシステムプロンプト予約枠 */
  aiPersonaPrompt?: string;
}
