import type { SkillCard } from './card';
import type { HearingSessionState } from './game';
import type {
  CaseScenario,
  ComboTrigger,
  Expression,
  FeedbackTag,
  PanelRevealState,
} from './scenario';

/**
 * Phase 1（カード選択）と Phase 2（AI自由質問・音声入力）を
 * 同一インターフェースで扱うための入力ユニオン。
 */
export type HearingInput =
  | {
      mode: 'card';
      cardId: string;
      /** ターゲット不要（盤面全体）カード使用時は省略可 */
      statementId?: string;
      targetId?: string;
      /** 勝負どころの具体的な聞き方3択で選んだ QuestionChoice.id */
      questionChoiceId?: string;
      /** 3択で △（ok）を選んだ後の「言い直し」2択で選んだ RecoveryChoice.id */
      recoveryChoiceId?: string;
    }
  | {
      mode: 'free_text';
      text: string;
      /** 話しかけ対象の同席者ID（省略時は現在のアクティブ話者） */
      targetSpeakerId?: string;
      /** Phase 2: カード補助付き発話時の参照カード */
      assistCardId?: string;
    }
  | {
      mode: 'voice';
      transcript: string;
      /** 話しかけ対象の同席者ID（省略時は現在のアクティブ話者） */
      targetSpeakerId?: string;
      assistCardId?: string;
      audioDurationMs?: number;
    };

export interface AiCoachingMeta {
  /** ローカルLLM接続かオフライン体験フォールバックか */
  source: 'llm' | 'offline';
  /** 使用したLLMエンジン名（例: claude:sonnet / codex） */
  engine?: string;
  /** 応答レイテンシ（ms） */
  latencyMs?: number;
  /** この発話で良かったFDE観点 */
  goodPoints: string[];
  /** 次に踏み込むべき具体化ポイント（ネタバレ禁止） */
  missingPoints: string[];
  /** 曖昧・丸投げ質問を弾いたときの解説 */
  strictnessNote?: string;
}

export interface PanelStateUpdate {
  panelId: string;
  previousState: PanelRevealState;
  nextState: PanelRevealState;
  /** Phase 2: AI構造化出力で抽出した根拠発話 */
  evidenceQuote?: string;
  /** Phase 2: AI判定確信度（0〜1） */
  confidence?: number;
}

export interface HearingTurnOutcome {
  /** プレイヤー（FDE）がクライアントへ投げかけた具体的な質問セリフ */
  playerQuestion: string;
  clientReply: {
    speakerId: string;
    dialogue: string;
    expression: Expression;
  };
  panelUpdates: PanelStateUpdate[];
  newStatementIds: string[];
  apCost: number;
  apRefund: number;
  trustDelta: number;
  comboTriggered?: ComboTrigger;
  /** 「🔥 今が聞きどき！」成功ボーナス */
  hotWindowBonus?: { bonusTrust: number; apRefund: number; label: string };
  /** 具体的な聞き方3択を選んだ場合の評価 */
  questionChoiceGrade?: 'best' | 'ok' | 'bad';
  /** △→言い直しリカバリーを経た場合の結果（成功／失敗） */
  recovery?: { choiceId: string; success: boolean };
  /** このターンの結果で💡ひらめき、待機から手札へ飛び込んだカードID */
  inspiredCardIds: string[];
  /** このターンで相手から実際に聞き出せた事実ID（TargetCardReaction.providesFactIds）。ミス・再質問では空 */
  providedFactIds?: string[];
  /** 同じ発言に同じカードをもう一度使った再質問（新しい事実は出ない） */
  isRepeatProbe?: boolean;
  feedbackTag: FeedbackTag;
  cutInText?: string;
  /** 毎ターンのFDEコーチングフィードバック（良かった理由・ダメだった理由＆改善ヒント） */
  coachingFeedback: string;
  /** Phase 2（AI×音声モード）の詳細コーチング情報 */
  aiCoachingMeta?: AiCoachingMeta;
  isTrustDepleted: boolean;
  shouldAdvanceToProposal: boolean;
}

export interface CardPlayability {
  playable: boolean;
  reason?: string;
}

/**
 * Phase 1 の CardHearingEngine と、将来の Phase 2 AiVoiceHearingEngine が
 * 共通実装するアダプタ境界。UI・ストア層はこのインターフェース越しに進行する。
 */
export interface HearingEngineAdapter {
  readonly mode: 'card' | 'ai_voice';
  canPlayCard?(
    state: HearingSessionState,
    card: SkillCard,
    scenario: CaseScenario
  ): CardPlayability;
  resolveTurn(
    state: HearingSessionState,
    input: HearingInput,
    scenario: CaseScenario,
    cardsById: Record<string, SkillCard>
  ): Promise<HearingTurnOutcome>;
}
