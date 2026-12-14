import type { Expression, PanelRevealState } from './scenario';
import type { ExecutiveGrade } from './nemawashi';

/**
 * 「質問すると、相手に仕事が発生する」試作（ADR-0011）。
 * 聞き込みで相手が「調べられるが、その分◯◯が遅れる」と申し出て、プレイヤーが調べ方を選ぶ。
 * 代償は選ぶ前に見せ、結果は後の場面（聞き込み中の連絡・仲間集め・決裁バトル・振り返り）に時間差で返す。
 * CaseScenario.workload が未定義の案件では一切動かない。
 */

/** 得られる情報の精度（概数 / 標本 / 全件） */
export type WorkPrecision = 'rough' | 'sample' | 'exact';

/** 作業予定パネルに並ぶ、誰かの今日の予定1件 */
export interface WorkloadTask {
  id: string;
  /** 予定の持ち主（CharacterProfile.id。プレイヤー自身は 'player'） */
  ownerId: string;
  label: string;
  /** 期限の表示（例: 今日15時） */
  dueLabel: string;
  /** この予定が他の人の予定を待っている場合の taskId（遅れると「待ち」表示になる） */
  waitsForTaskId?: string;
}

/** 時間差で聞き込み中に届く連絡（例: 別の人から「確認対象がまだ届いていません」） */
export interface WorkNotice {
  id: string;
  /** 選んでから何ターン後に届くか。聞き込みが先に終わった場合は、仲間集めの開始時に届く */
  afterTurns: number;
  speakerId: string;
  dialogue: string;
  expression: Expression;
  trustDelta?: number;
  panelUpdates?: Array<{ panelId: string; revealTo: PanelRevealState }>;
  coaching: string;
}

/** 後半（仲間集め・決裁バトル）へ持ち越す影響 */
export interface WorkNemawashiEffect {
  /** 仲間集め: 初回の話し合いでは最善の決め手でも条件付き止まり（予備1手の再挑戦で解消） */
  stakeholderDelays?: Array<{ stakeholderId: string; dialogue: string; coaching: string }>;
  /** 決裁バトル: この懸念で到達できる評価の上限 */
  executiveCaps?: Array<{
    questionId: string;
    maxGrade: ExecutiveGrade;
    dialogue: string;
    coaching: string;
  }>;
  /** 仲間集めの予備1手の増減（自分の時間を使った場合など） */
  spareActionsDelta?: number;
}

export interface WorkOfferOption {
  id: string;
  /** 選択肢の短い見出し */
  label: string;
  /** プレイヤーの発言（外側の「」なし） */
  utterance: string;
  reply: string;
  replyExpression: Expression;
  /** 返答する人（省略時は申し出た本人） */
  replySpeakerId?: string;
  precision: WorkPrecision;
  /** その場の信頼の変化 */
  trustDelta?: number;
  /** その場で分かること（パネルの解放） */
  panelUpdates?: Array<{ panelId: string; revealTo: PanelRevealState }>;
  /** 聞き込みの残り時間（AP）を使う量 */
  apCost?: number;
  /** 誰かの予定がずれる */
  delays?: Array<{ taskId: string; newDueLabel: string }>;
  /** 新しく発生する予定（プレイヤー自身が引き取る作業など） */
  addedTask?: WorkloadTask;
  /** 選ぶ前に見せる代償（短文） */
  costTags: string[];
  /** 選ぶ前に見せる得られるもの（短文） */
  gainTags: string[];
  providesFactIds?: string[];
  notice?: WorkNotice;
  nemawashi?: WorkNemawashiEffect;
  coaching: string;
  /** 振り返りで返す一文（調べ方が後の手戻りにどう効いたか） */
  retro: string;
}

export interface WorkOffer {
  id: string;
  /** いずれかの発言ターゲットに、指定カードで（ミス以外の）反応が出たら申し出が発生する（cardIds 省略=どのカードでも） */
  trigger: Array<{ targetId: string; cardIds?: string[] }>;
  speakerId: string;
  title: string;
  /** 申し出のセリフ（例: 正確に集計できます。ただ、私がやると…） */
  dialogue: string;
  options: WorkOfferOption[];
}

export interface WorkloadConfig {
  /** 作業予定パネルに並べる人（CharacterProfile.id）。プレイヤー行は自動で末尾に付く */
  memberIds: string[];
  tasks: WorkloadTask[];
  offers: WorkOffer[];
}

export interface WorkloadSessionState {
  /** 回答待ちの申し出 */
  pendingOfferId: string | null;
  /** offerId → 選んだ optionId */
  choices: Record<string, string>;
  /** 届く予定の連絡 */
  scheduledNotices: Array<{ offerId: string; optionId: string; dueTurn: number }>;
  firedNoticeIds: string[];
  /** 届いたがまだ画面で見せていない連絡 */
  unseenNoticeIds: string[];
  /** taskId → ずれた後の期限表示 */
  delayedTaskDue: Record<string, string>;
  addedTasks: WorkloadTask[];
}

/** 仲間集め・決裁バトルへ持ち越す影響（選んだ選択肢の合算） */
export interface NemawashiWorkloadEffects {
  stakeholderDelays: Array<{ stakeholderId: string; dialogue: string; coaching: string }>;
  executiveCaps: Array<{
    questionId: string;
    maxGrade: ExecutiveGrade;
    dialogue: string;
    coaching: string;
  }>;
  /** 振り返りで返す文（選んだ順） */
  retroNotes: string[];
  /** 仲間集め開始時に届いた連絡（聞き込み中に届かなかった分） */
  lateNotices: Array<{ speakerId: string; dialogue: string }>;
}

/** 作業予定パネルの1行（表示用） */
export interface WorkloadBoardRow {
  ownerId: string;
  tasks: Array<WorkloadTask & { status: 'on_track' | 'delayed' | 'waiting' | 'added'; shownDue: string }>;
}
