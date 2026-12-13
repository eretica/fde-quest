import { create } from 'zustand';
import {
  LEVEL_RULES,
  getLiveMeetingScenario,
  SCENARIOS_BY_ID,
  getScenarioCards,
  getScenarioCardsById,
} from '@/data';
import {
  aiHearingEngine,
  applyHearingOutcome,
  cardHearingEngine,
  createInitialHearingState,
  evaluateFinalResult,
  evaluateObjection,
  evaluateProposal,
  resolveInterruptChoice as resolveInterruptChoiceInEngine,
} from '@/engine';
import type {
  GameSessionState,
  HearingInput,
  HearingTurnOutcome,
  InterruptResult,
  ObjectionTurnResult,
  ProposalPlacement,
  ProposalSlotId,
} from '@/types';
import { useProgressStore } from './useProgressStore';

const DEFAULT_LIVE_MEETING_ID = 'meeting00_hr_onboarding';

const INITIAL_SESSION_STATE: GameSessionState = {
  phase: 'title',
  selectedScenarioId: null,
  selectedLiveMeetingId: null,
  hearing: null,
  proposalPlacement: {},
  proposalEvaluation: null,
  objectionIndex: 0,
  objectionResults: [],
  result: null,
};

export interface GameStoreState extends GameSessionState {
  lastOutcome: HearingTurnOutcome | null;
  isResolvingTurn: boolean;
  hearingAdapterMode: 'card' | 'ai_voice';
}

export interface GameStoreActions {
  selectScenario: (scenarioId: string) => void;
  /** 独立モード『AIライブ商談ルーム』を開始（カードモードとは状態を共有しない） */
  startLiveMeeting: (meetingId?: string) => void;
  setHearingAdapterMode: (mode: 'card' | 'ai_voice') => void;
  startHearing: (deckCardIds: string[]) => void;
  startAiVoiceHearing: () => void;
  playHearingCard: (
    cardId: string,
    statementId?: string,
    targetId?: string,
    questionChoiceId?: string
  ) => Promise<HearingTurnOutcome | null>;
  /** Phase 2: AI×音声／テキスト自由対話の1ターンを実行 */
  submitAiHearingUtterance: (
    utterance: string,
    inputMode: 'voice' | 'free_text',
    targetSpeakerId?: string
  ) => Promise<HearingTurnOutcome | null>;
  /** 突発ムチャぶり割り込みへの回答（信頼0なら打ち切り） */
  resolveInterruptChoice: (choiceId: string) => InterruptResult | null;
  proceedToProposal: () => void;
  setProposalSlot: (slotId: ProposalSlotId, optionId: string | null) => void;
  submitProposal: () => void;
  submitObjection: (selectedPanelIds: string[]) => ObjectionTurnResult | null;
  advanceObjectionOrFinish: () => void;
  abortByTrustDepleted: () => void;
  retryCurrentScenario: () => void;
  returnToTitle: () => void;
}

export type GameStore = GameStoreState & GameStoreActions;

export const useGameStore = create<GameStore>()((set, get) => ({
  ...INITIAL_SESSION_STATE,
  lastOutcome: null,
  isResolvingTurn: false,
  hearingAdapterMode: 'card',

  selectScenario: (scenarioId) => {
    if (!SCENARIOS_BY_ID[scenarioId]) return;
    set({
      ...INITIAL_SESSION_STATE,
      phase: 'briefing',
      selectedScenarioId: scenarioId,
      lastOutcome: null,
      isResolvingTurn: false,
    });
  },

  startLiveMeeting: (meetingId = DEFAULT_LIVE_MEETING_ID) => {
    if (!getLiveMeetingScenario(meetingId)) return;
    set({
      ...INITIAL_SESSION_STATE,
      phase: 'live_meeting',
      selectedLiveMeetingId: meetingId,
      lastOutcome: null,
      isResolvingTurn: false,
    });
  },

  setHearingAdapterMode: (mode) => {
    set({ hearingAdapterMode: mode });
  },

  startHearing: (deckCardIds) => {
    const { selectedScenarioId } = get();
    if (!selectedScenarioId) return;
    const scenario = SCENARIOS_BY_ID[selectedScenarioId];
    if (!scenario) return;

    const scenarioCardsById = getScenarioCardsById(scenario);
    const validDeck = deckCardIds.filter((id) =>
      Boolean(scenarioCardsById[id])
    );
    const fallbackDeck =
      validDeck.length > 0
        ? validDeck
        : useProgressStore.getState().getStageDeck(scenario.id);

    const hearing = createInitialHearingState(scenario, fallbackDeck, {
      seed: Date.now() >>> 0,
      interruptMode: 'random',
    });
    set({
      phase: 'hearing',
      hearingAdapterMode: 'card',
      hearing,
      proposalPlacement: {},
      proposalEvaluation: null,
      objectionIndex: 0,
      objectionResults: [],
      result: null,
      lastOutcome: null,
      isResolvingTurn: false,
    });
  },

  startAiVoiceHearing: () => {
    const { selectedScenarioId } = get();
    if (!selectedScenarioId) return;
    const scenario = SCENARIOS_BY_ID[selectedScenarioId];
    if (!scenario) return;

    const hearing = createInitialHearingState(scenario, [], {
      seed: Date.now() >>> 0,
      interruptMode: 'none',
    });
    set({
      phase: 'hearing',
      hearingAdapterMode: 'ai_voice',
      hearing,
      proposalPlacement: {},
      proposalEvaluation: null,
      objectionIndex: 0,
      objectionResults: [],
      result: null,
      lastOutcome: null,
      isResolvingTurn: false,
    });
  },

  playHearingCard: async (cardId, statementId, targetId, questionChoiceId) => {
    const { selectedScenarioId, hearing, isResolvingTurn } = get();
    if (!selectedScenarioId || !hearing || isResolvingTurn) return null;

    const scenario = SCENARIOS_BY_ID[selectedScenarioId];
    if (!scenario) return null;

    const scenarioCardsById = getScenarioCardsById(scenario);

    // 手札にないカード・割り込み対応中は使用不可
    if (hearing.pendingInterrupt) return null;
    if (!hearing.handCardIds.includes(cardId)) return null;

    set({ isResolvingTurn: true });
    try {
      const input: HearingInput = {
        mode: 'card',
        cardId,
        statementId,
        targetId,
        questionChoiceId,
      };
      const outcome = await cardHearingEngine.resolveTurn(
        hearing,
        input,
        scenario,
        scenarioCardsById
      );
      const nextHearing = applyHearingOutcome(
        hearing,
        input,
        outcome,
        scenarioCardsById,
        scenario
      );

      set({
        hearing: nextHearing,
        lastOutcome: outcome,
        isResolvingTurn: false,
      });

      return outcome;
    } catch (err) {
      set({ isResolvingTurn: false });
      throw err;
    }
  },

  submitAiHearingUtterance: async (utterance, inputMode, targetSpeakerId) => {
    const { selectedScenarioId, hearing, isResolvingTurn } = get();
    const trimmed = utterance.trim();
    if (!selectedScenarioId || !hearing || isResolvingTurn || !trimmed) {
      return null;
    }

    const scenario = SCENARIOS_BY_ID[selectedScenarioId];
    if (!scenario) return null;

    const scenarioCardsById = getScenarioCardsById(scenario);
    set({ isResolvingTurn: true });
    try {
      const input: HearingInput =
        inputMode === 'voice'
          ? { mode: 'voice', transcript: trimmed, targetSpeakerId }
          : { mode: 'free_text', text: trimmed, targetSpeakerId };

      const outcome = await aiHearingEngine.resolveTurn(
        hearing,
        input,
        scenario,
        scenarioCardsById
      );
      const nextHearing = applyHearingOutcome(
        hearing,
        input,
        outcome,
        scenarioCardsById,
        scenario
      );

      set({
        hearing: nextHearing,
        lastOutcome: outcome,
        isResolvingTurn: false,
      });

      return outcome;
    } catch (err) {
      set({ isResolvingTurn: false });
      throw err;
    }
  },

  resolveInterruptChoice: (choiceId) => {
    const { selectedScenarioId, hearing } = get();
    if (!selectedScenarioId || !hearing || !hearing.pendingInterrupt) {
      return null;
    }
    const scenario = SCENARIOS_BY_ID[selectedScenarioId];
    if (!scenario) return null;

    const nextHearing = resolveInterruptChoiceInEngine(
      hearing,
      scenario,
      choiceId
    );
    if (nextHearing === hearing) return null;

    set({ hearing: nextHearing });
    if (nextHearing.trust <= 0) {
      get().abortByTrustDepleted();
    }
    return nextHearing.lastInterruptResult ?? null;
  },

  proceedToProposal: () => {
    const { hearing } = get();
    if (!hearing) return;
    set({
      phase: 'proposal',
      lastOutcome: null,
    });
  },

  setProposalSlot: (slotId, optionId) => {
    set((state) => {
      const next: ProposalPlacement = { ...state.proposalPlacement };

      if (optionId === null) {
        delete next[slotId];
        return { proposalPlacement: next };
      }

      next[slotId] = optionId;
      return { proposalPlacement: next };
    });
  },

  submitProposal: () => {
    const { selectedScenarioId, hearing, proposalPlacement } = get();
    if (!selectedScenarioId || !hearing) return;
    const scenario = SCENARIOS_BY_ID[selectedScenarioId];
    if (!scenario) return;

    const proposalEvaluation = evaluateProposal(
      scenario,
      proposalPlacement,
      hearing.panelStates
    );

    if (scenario.objections.length === 0) {
      const progressState = useProgressStore.getState();
      const evalResult = evaluateFinalResult({
        scenario,
        hearing,
        proposalEvaluation,
        objectionResults: [],
        progress: progressState,
        allCards: getScenarioCards(scenario),
        levelRules: LEVEL_RULES,
      });
      progressState.applyEvaluationResult(evalResult);
      set({
        proposalEvaluation,
        objectionIndex: 0,
        objectionResults: [],
        result: evalResult,
        phase: 'result',
      });
      return;
    }

    set({
      proposalEvaluation,
      objectionIndex: 0,
      objectionResults: [],
      phase: 'objection',
    });
  },

  submitObjection: (selectedPanelIds) => {
    const { selectedScenarioId, hearing, objectionIndex, objectionResults } =
      get();
    if (!selectedScenarioId || !hearing) return null;
    const scenario = SCENARIOS_BY_ID[selectedScenarioId];
    if (!scenario) return null;

    const currentObjection = scenario.objections[objectionIndex];
    if (!currentObjection) return null;

    if (objectionResults.some((r) => r.objectionId === currentObjection.id)) {
      return (
        objectionResults.find((r) => r.objectionId === currentObjection.id) ??
        null
      );
    }

    const turnResult = evaluateObjection(currentObjection, selectedPanelIds);
    const nextTrust = Math.max(
      0,
      Math.min(hearing.maxTrust, hearing.trust + turnResult.trustDelta)
    );

    set({
      hearing: {
        ...hearing,
        trust: nextTrust,
      },
      objectionResults: [...objectionResults, turnResult],
    });

    return turnResult;
  },

  advanceObjectionOrFinish: () => {
    const {
      selectedScenarioId,
      hearing,
      proposalEvaluation,
      objectionIndex,
      objectionResults,
    } = get();
    if (!selectedScenarioId || !hearing || !proposalEvaluation) return;
    const scenario = SCENARIOS_BY_ID[selectedScenarioId];
    if (!scenario) return;

    const nextIndex = objectionIndex + 1;
    const isTrustZero = hearing.trust <= 0;

    if (!isTrustZero && nextIndex < scenario.objections.length) {
      set({ objectionIndex: nextIndex });
      return;
    }

    const progressState = useProgressStore.getState();
    const evalResult = evaluateFinalResult({
      scenario,
      hearing,
      proposalEvaluation,
      objectionResults,
      progress: progressState,
      allCards: getScenarioCards(scenario),
      levelRules: LEVEL_RULES,
      abortedReason: isTrustZero ? 'trust_depleted' : undefined,
    });

    progressState.applyEvaluationResult(evalResult);

    set({
      result: evalResult,
      phase: 'result',
    });
  },

  abortByTrustDepleted: () => {
    const { selectedScenarioId, hearing } = get();
    if (!selectedScenarioId || !hearing) return;
    const scenario = SCENARIOS_BY_ID[selectedScenarioId];
    if (!scenario) return;

    const emptyProposalEvaluation = evaluateProposal(
      scenario,
      {},
      hearing.panelStates
    );

    const progressState = useProgressStore.getState();
    const evalResult = evaluateFinalResult({
      scenario,
      hearing: {
        ...hearing,
        trust: 0,
      },
      proposalEvaluation: emptyProposalEvaluation,
      objectionResults: [],
      progress: progressState,
      allCards: getScenarioCards(scenario),
      levelRules: LEVEL_RULES,
      abortedReason: 'trust_depleted',
    });

    progressState.applyEvaluationResult(evalResult);

    set({
      proposalEvaluation: emptyProposalEvaluation,
      result: evalResult,
      phase: 'result',
      lastOutcome: null,
    });
  },

  retryCurrentScenario: () => {
    const { selectedScenarioId } = get();
    if (!selectedScenarioId) {
      set({
        ...INITIAL_SESSION_STATE,
        lastOutcome: null,
        isResolvingTurn: false,
      });
      return;
    }
    set({
      ...INITIAL_SESSION_STATE,
      phase: 'briefing',
      selectedScenarioId,
      lastOutcome: null,
      isResolvingTurn: false,
    });
  },

  returnToTitle: () => {
    set({
      ...INITIAL_SESSION_STATE,
      lastOutcome: null,
      isResolvingTurn: false,
    });
  },
}));
