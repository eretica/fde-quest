export {
  cardHearingEngine,
  createInitialHearingState,
  applyHearingOutcome,
  canPlayHearingCard,
  resolveInterruptChoice,
  getInterruptChoicesForDisplay,
  getQuestionChoices,
  resolveChoiceRecovery,
  previewHearingQuestion,
  getHighRiskGuide,
  isTargetResolved,
  isRepeatedHearingProbe,
  type HearingQuestionPreview,
  shuffleQuestionChoicesForDisplay,
} from './cardHearingEngine';
export {
  evaluateProposal,
  isProposalOptionUnlocked,
} from './proposalEvaluator';
export { evaluateObjection, findPremiseMismatch, type ObjectionProposalContext } from './objectionEngine';
export {
  evaluateFinalResult,
  getLevelInfo,
  getSRankBlockers,
  S_RANK_MIN_SCORE,
  type LevelInfo,
} from './progression';
export { buildBalancedDeckFromCards } from './deckBuilder';
export { shuffleOptionsDeterministic } from './proposalOrder';
export { normalizeDialogueBody, wrapDialogueQuote } from './dialogueQuote';
export {
  aiHearingEngine,
  checkAiServerHealth,
  sanitizeAiTurnResponse,
  resolveAiTurnFallback,
  normalizeVoiceUtterance,
  type AiServerHealth,
  type RawAiTurnResult,
} from './aiHearingEngine';
export {
  buildDebriefReport,
  type DebriefReport,
  type TimelineTurnSummary,
  type StumblePoint,
  type AlternativeApproachHint,
  type ModelRouteStep,
} from './debriefAnalyzer';
export {
  createInitialLiveMeetingState,
  classifyUtteranceOffline,
  classifyRecapOffline,
  advanceMeetingTurn,
  handleSilenceTrigger,
  evaluateOralRecap,
  buildLiveMeetingReview,
  buildAllowedFacts,
  type AdvanceTurnResult,
} from './liveMeetingDirector';
export {
  computeVoiceStyle,
  seedUnit,
  VOICE_STYLE_LIMITS,
  type SpeechStylePreset,
  type TtsProviderKind,
  type VoiceStyle,
  type VoiceStyleInput,
} from './voiceStyleEngine';
export {
  detectPhraseHabits,
  buildHabitRephrases,
  PHRASE_HABIT_PATTERNS,
  type PhraseHabit,
  type HabitRephrase,
} from './phraseHabit';
export {
  checkBrowserAiAvailability,
  generateLiveMeetingReplyWithBrowserAi,
  type BrowserAiAvailability,
} from './browserAiClient';
export {
  runLiveMeetingTurn,
  runLiveMeetingSilence,
  runLiveMeetingRecap,
  buildOfflineClientDialogue,
  buildOfflineMentorWhisper,
  type AiConnectionMode,
  type LiveMeetingTurnOutput,
  type LiveMeetingSilenceOutput,
  type LiveMeetingRecapOutput,
} from './liveMeetingClient';
export {
  createInitialNemawashiState,
  visitStakeholder,
  recoverPanelInNemawashi,
  answerExecutiveQuestion,
  buildNemawashiFinalSummary,
  concludeMeeting,
  keyPanelCoverage,
  getMeetingStance,
  getRecommendedMeetingCards,
  getMeetingHand,
  resolveMeetingHookForCard,
  requiresAllHooks,
  getPendingHookHits,
  playMeetingCardAuto,
  listMeetingCardIds,
  MAX_MEETING_CANDIDATES,
  MIN_MEETING_CANDIDATES,
  openExecutiveWithoutEvidence,
  playCardOnExecutive,
  playCardOnStakeholder,
  previewApprovalPercent,
  resolveExecutiveChoice,
  resolveStakeholderChoice,
  MAX_EXECUTIVE_EVIDENCE,
  RISK_RECHECK_OPTIONS,
  RISK_RECHECK_PROMPT,
  resolveRiskProfile,
  resolveRiskRecheck,
  listRiskAftermaths,
  collectRiskBurnouts,
  countStakeholderMisses,
  hasAnswerInHand,
  responseAccuracyPenalty,
  responseAccuracyRankCap,
  applyResponseAccuracy,
  alliedCoaching,
  TENSION_LIMIT,
  TALK_CLOSED_POLICY_ID,
  isTensionEnabled,
  getTensionSpent,
  isTopicClosed,
  getTopicClosure,
  buildTalkReflection,
  type RiskRecheckOutput,
} from './nemawashiEngine';
export {
  agreementsForResult,
  buildMeetingStumbles,
  buildResultNarrative,
  defaultBetterMove,
  noStumbleMessage,
  riskRecheckLabel,
  worstRiskOutcome,
  BURNED_EXEC_COMMENT,
  BURNED_STAMP_LABEL,
  type ResultNarrative,
  type RiskResultKind,
} from './resultNarrative';

export {
  buildStatementTree,
  resolveStatementParents,
  type StatementTreeNode,
} from './statementTree';

export {
  buildMeetingFeedback,
  extractRemainingConcern,
  meetingCardGist,
  meetingCardLabel,
  MEETING_FEEDBACK_FORBIDDEN_PHRASES,
  TENSION_WARNING,
  TENSION_CLOSED_COACHING,
  EXECUTIVE_CLOSING_LINE,
  stakeholderClosingLine,
  type TensionStage,
  type MeetingFeedback,
  type MeetingFeedbackInput,
} from './meetingFeedback';
export {
  buildHearingCarryover,
  deriveStakeholderEntries,
  deriveStakeholderEntry,
  findStrainedCharacterIds,
  getActiveStakeholderMeeting,
  getStakeholderEntry,
  startsAtChoice,
  CARRYOVER_TRUST_RATIO,
  STRAIN_THRESHOLD,
} from './nemawashiContinuity';
