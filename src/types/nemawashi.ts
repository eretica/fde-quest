import type { PanelRevealState } from './scenario';

/** 根回し相手の状態 */
export type StakeholderStatus = 'unvisited' | 'allied' | 'conditional' | 'hold';

/** 根回しで得られる「お墨付き」（社長ボス戦で根拠として添える） */
export interface EndorsementCard {
  id: string;
  stakeholderId: string;
  title: string;
  /** 協力の範囲 */
  scope: string;
  /** 条件付きの場合の前提 */
  condition?: string;
}

export interface StakeholderApproach {
  id: string;
  label: string;
  /** 解放済みでなければならないパネルID（selectedPanelIds に含めて提示する） */
  requiredPanelIds: string[];
  /** 先に allied にしておくべき根回し相手ID（未達なら conditional） */
  preferredPriorAllyIds?: string[];
  alliedDialogue: string;
  conditionalDialogue: string;
  holdDialogue: string;
  endorsement?: EndorsementCard;
  coachingOnAllied: string;
  coachingOnConditional: string;
  coachingOnHold: string;
}

/** 予備1手で取りこぼしパネルを1枚だけ追加確認する */
export interface StakeholderRecovery {
  panelId: string;
  promptLabel: string;
  recoveryDialogue: string;
  coaching: string;
}

export interface NemawashiStakeholder {
  id: string;
  characterId: string;
  departmentLabel: string;
  responsibility: string;
  openingConcern: string;
  approaches: StakeholderApproach[];
  recovery: StakeholderRecovery;
}

export type ExecutiveScopeKind = 'full_launch' | 'limited_pilot' | 'investigation';
export type ExecutiveTheme = 'investment' | 'execution' | 'governance';

export interface ExecutivePolicyOption {
  id: string;
  label: string;
  summary: string;
  scopeKind: ExecutiveScopeKind;
  requiredPanelIds: string[];
  /** 添えると合体演出が発動するお墨付きID（すべて allied で獲得し、根拠として提示する） */
  synergyEndorsementIds?: string[];
  isDangerous?: boolean;
  comboDialogue?: string;
  comboAllyCharacterId?: string;
  passDialogue: string;
  partialDialogue: string;
  failDialogue: string;
  coaching: string;
}

export interface ExecutiveQuestion {
  id: string;
  order: 1 | 2 | 3;
  theme: ExecutiveTheme;
  questionText: string;
  policies: ExecutivePolicyOption[];
}

export interface TransferMiniQuiz {
  prompt: string;
  choices: Array<{
    id: string;
    label: string;
    isCorrect: boolean;
    explanation: string;
  }>;
}

export interface NemawashiConfig {
  executiveCharacterId: string;
  stakeholders: NemawashiStakeholder[];
  executiveQuestions: ExecutiveQuestion[];
  transferQuiz: TransferMiniQuiz;
}

export interface AcquiredEndorsement {
  endorsementId: string;
  stakeholderId: string;
  /** conditional 由来なら true（再訪で allied になると false に更新される） */
  conditional: boolean;
}

export type NemawashiTurnKind = 'visit' | 'recover' | 'executive';

export interface NemawashiTurnLog {
  kind: NemawashiTurnKind;
  /** 訪問・追加確認の相手ID、または社長質問ID */
  targetId: string;
  summary: string;
  dialogue: string;
  coaching: string;
  usedSpareAction: boolean;
}

export interface NemawashiSessionState {
  scenarioId: string;
  stakeholderStates: Record<string, StakeholderStatus>;
  visitedStakeholderIds: string[];
  /** 予備手の残り（初期値1。再訪・追加確認で共有消費） */
  spareActionsLeft: number;
  endorsements: AcquiredEndorsement[];
  recoveredPanelIds: string[];
  panelStates: Record<string, PanelRevealState>;
  executiveResults: ExecutiveAnswerResult[];
  logs: NemawashiTurnLog[];
}

/** visit / recover の結果（state は新しいオブジェクト） */
export interface NemawashiActionResult {
  state: NemawashiSessionState;
  ok: boolean;
  status?: StakeholderStatus;
  dialogue: string;
  coaching: string;
  /** hold 時に足りなかったパネルID */
  missingPanelIds: string[];
  /** conditional 時に未達だった前提の味方ID */
  missingAllyIds: string[];
  newEndorsementId?: string;
  /** 失敗理由（予備手切れ等） */
  rejectedReason?: string;
}

export type ExecutiveGrade = 'perfect' | 'good' | 'conditional_pass' | 'fail';

export interface ExecutiveAnswerResult {
  questionId: string;
  policyId: string;
  scopeKind: ExecutiveScopeKind;
  grade: ExecutiveGrade;
  comboTriggered: boolean;
  comboAllyCharacterId?: string;
  dialogue: string;
  coaching: string;
  isDangerous: boolean;
  missingPanelIds: string[];
  evidenceIds: string[];
  score: number;
}

export interface ExecutiveAnswerOutput {
  state: NemawashiSessionState;
  result: ExecutiveAnswerResult;
}

export type NemawashiDecision = 'approved' | 'limited_pilot' | 'investigation' | 'hold';
export type NemawashiRank = 'S' | 'A' | 'B' | 'C' | 'F';

export interface CausalReflection {
  headline: string;
  whatHappened: string;
  betterMove: string;
  whatWorked: string;
}

export interface NemawashiFinalSummary {
  decision: NemawashiDecision;
  score: number;
  rank: NemawashiRank;
  alliedCount: number;
  comboCount: number;
  reflection: CausalReflection;
  transferQuiz: TransferMiniQuiz;
}
