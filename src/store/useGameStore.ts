import { create } from 'zustand';
import { nemawashiLandmineAvoidance } from '@/engine/landmineAxis';
import { LEVEL_RULES } from '@/data/levels';
import { getLiveMeetingScenario } from '@/data/liveMeetings';
import {
  CASE_CATALOG_BY_ID,
  getLoadedCaseScenario,
  getScenarioCardsByIdFromScenario,
  getScenarioCardsFromScenario,
  loadCaseScenario,
} from '@/data/caseCatalog';
import {
  aiHearingEngine,
  applyHearingOutcome,
  cardHearingEngine,
  buildNemawashiFinalSummary,
  collectRiskBurnouts,
  concludeMeeting,
  createInitialHearingState,
  createInitialNemawashiState,
  buildHearingCarryover,
  evaluateFinalResult,
  evaluateObjection,
  evaluateProposal,
  getLevelInfo,
  openExecutiveWithoutEvidence,
  speakWithoutEvidence,
  playCardOnExecutive,
  playCardOnStakeholder,
  playMeetingCardAuto,
  recoverPanelInNemawashi,
  resolveExecutiveChoice,
  resolveRiskRecheck,
  type RiskRecheckOutput,
  resolveInterruptChoice as resolveInterruptChoiceInEngine,
  resolveStakeholderChoice,
} from '@/engine';
import {
  acknowledgeWorkNotices,
  applyWorkloadAfterTurn,
  createInitialWorkloadState,
  finalizeWorkloadForNemawashi,
  resolveWorkOffer as resolveWorkOfferInEngine,
  type WorkOfferResolution,
} from '@/engine/workloadEngine';
import type {
  EvaluationResult,
  ExecutiveAnswerResult,
  GameSessionState,
  HearingInput,
  HearingTurnOutcome,
  InterruptResult,
  MeetingPlayResult,
  NoEvidenceResult,
  NemawashiActionResult,
  NemawashiFinalSummary,
  NemawashiRank,
  NemawashiSessionState,
  ObjectionTurnResult,
  ProposalPlacement,
  ProposalSlotId,
  RiskRecheckChoiceId,
} from '@/types';
import { useProgressStore } from './useProgressStore';

const DEFAULT_LIVE_MEETING_ID = 'meeting00_hr_onboarding';

const NEMAWASHI_RANK_EXP_MULTIPLIER: Record<NemawashiRank, number> = {
  S: 1.4,
  A: 1.15,
  B: 1.0,
  C: 0.75,
  F: 0.55,
};

const INITIAL_SESSION_STATE: GameSessionState & {
  nemawashi: NemawashiSessionState | null;
  nemawashiSummary: NemawashiFinalSummary | null;
  nemawashiCheckpoint: NemawashiSessionState | null;
  executiveBossCheckpoint: NemawashiSessionState | null;
} = {
  nemawashi: null,
  nemawashiSummary: null,
  nemawashiCheckpoint: null,
  executiveBossCheckpoint: null,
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
  /** 根回し＆社長ボス戦のセッション（scenario.nemawashi がある案件のみ） */
  nemawashi: NemawashiSessionState | null;
  nemawashiSummary: NemawashiFinalSummary | null;
  /** 聞き込み終了→仲間集め開始時点のスナップショット（深いコピー。「仲間集めからやり直す」用） */
  nemawashiCheckpoint: NemawashiSessionState | null;
  /** 仲間集め終了→決裁バトル開始時点のスナップショット（深いコピー。「決裁バトルからやり直す」用） */
  executiveBossCheckpoint: NemawashiSessionState | null;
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
    questionChoiceId?: string,
    recoveryChoiceId?: string
  ) => Promise<HearingTurnOutcome | null>;
  /** Phase 2: AI×音声／テキスト自由対話の1ターンを実行 */
  submitAiHearingUtterance: (
    utterance: string,
    inputMode: 'voice' | 'free_text',
    targetSpeakerId?: string
  ) => Promise<HearingTurnOutcome | null>;
  /** 突発ムチャぶり割り込みへの回答（信頼0なら打ち切り） */
  resolveInterruptChoice: (choiceId: string) => InterruptResult | null;
  /** ADR-0011: 相手の作業の申し出に、調べ方を選んで答える */
  resolveWorkOffer: (optionId: string) => WorkOfferResolution | null;
  /** ADR-0011: 時間差で届いた連絡を既読にする */
  acknowledgeWorkNotices: () => void;
  proceedToProposal: () => void;
  /** ローカルデバッグ用: ホワイトボードの全パネルを獲得済みにする */
  debugFillWhiteboard: () => void;
  /** 最終決裁会議: 反論語句にカードをぶつける（targetId は部長ID／社長の質問ID） */
  playMeetingCard: (
    targetKind: 'stakeholder' | 'executive',
    targetId: string,
    hookId: string,
    cardId: string
  ) => MeetingPlayResult | null;
  /** 最終決裁会議: 語句を選ばずに手札を1枚出す（刺さる語句はエンジンが自動で決める。ADR-0014） */
  playMeetingCardDirect: (
    targetKind: 'stakeholder' | 'executive',
    targetId: string,
    cardId: string
  ) => MeetingPlayResult | null;
  /** 軟化した部長への勝負どころ3択 */
  chooseStakeholderPolicy: (
    stakeholderId: string,
    choiceId: string
  ) => NemawashiActionResult | null;
  /** 社長の懸念への勝負どころ3択 */
  chooseExecutivePolicy: (
    questionId: string,
    policyId: string
  ) => ExecutiveAnswerResult | null;
  /** 刺さるカードがなくても、未確認を明示して社長の3択へ進む */
  openExecutiveFloor: (questionId: string) => void;
  /** 手札トレイの「🫥 根拠はまだない（正直に伝える）」（仲間集め=保留で次へ／決裁=未確認を明示して3択へ） */
  speakMeetingWithoutEvidence: (
    targetKind: 'stakeholder' | 'executive',
    targetId: string
  ) => NoEvidenceResult | null;
  /** 危険な方針を選んだ直後の「本当に大丈夫か？」3択（ADR-0009 追補） */
  answerRiskRecheck: (questionId: string, choiceId: RiskRecheckChoiceId) => RiskRecheckOutput | null;
  /** Phase 2（仲間集め）→ Phase 3（決裁バトル）へ進む */
  startExecutiveBattle: () => void;
  recoverNemawashiPanel: (stakeholderId: string) => NemawashiActionResult | null;
  /** 最終決裁を仰ぐ（未決着の懸念は失敗として埋め、リザルトへ） */
  finishMeeting: () => void;
  setProposalSlot: (slotId: ProposalSlotId, optionId: string | null) => void;
  submitProposal: () => void;
  submitObjection: (selectedPanelIds: string[]) => ObjectionTurnResult | null;
  advanceObjectionOrFinish: () => void;
  abortByTrustDepleted: () => void;
  retryCurrentScenario: () => void;
  /** チェックポイントから仲間集め（Phase 2）をやり直す */
  retryFromNemawashi: () => void;
  /** チェックポイントから決裁バトル（Phase 3）をやり直す */
  retryFromExecutiveBoss: () => void;
  returnToTitle: () => void;
}

export type GameStore = GameStoreState & GameStoreActions;

export const useGameStore = create<GameStore>()((set, get) => ({
  ...INITIAL_SESSION_STATE,
  lastOutcome: null,
  isResolvingTurn: false,
  hearingAdapterMode: 'card',

  selectScenario: (scenarioId) => {
    if (!CASE_CATALOG_BY_ID[scenarioId]) return;
    void loadCaseScenario(scenarioId);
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
    const scenario = getLoadedCaseScenario(selectedScenarioId);
    if (!scenario) return;

    const scenarioCardsById = getScenarioCardsByIdFromScenario(scenario);
    const validDeck = deckCardIds.filter((id) =>
      Boolean(scenarioCardsById[id])
    );
    const fallbackDeck =
      validDeck.length > 0
        ? validDeck
        : useProgressStore.getState().getStageDeck(scenario.id);

    const created = createInitialHearingState(scenario, fallbackDeck, {
      seed: Date.now() >>> 0,
      interruptMode: 'random',
    });
    const hearing = scenario.workload
      ? { ...created, workload: createInitialWorkloadState() }
      : created;
    set({
      phase: 'hearing',
      hearingAdapterMode: 'card',
      hearing,
      proposalPlacement: {},
      proposalEvaluation: null,
      objectionIndex: 0,
      objectionResults: [],
      result: null,
      nemawashi: null,
      nemawashiSummary: null,
      nemawashiCheckpoint: null,
      executiveBossCheckpoint: null,
      lastOutcome: null,
      isResolvingTurn: false,
    });
  },

  startAiVoiceHearing: () => {
    const { selectedScenarioId } = get();
    if (!selectedScenarioId) return;
    const scenario = getLoadedCaseScenario(selectedScenarioId);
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
      nemawashi: null,
      nemawashiSummary: null,
      nemawashiCheckpoint: null,
      executiveBossCheckpoint: null,
      lastOutcome: null,
      isResolvingTurn: false,
    });
  },

  playHearingCard: async (cardId, statementId, targetId, questionChoiceId, recoveryChoiceId) => {
    const { selectedScenarioId, hearing, isResolvingTurn } = get();
    if (!selectedScenarioId || !hearing || isResolvingTurn) return null;

    const scenario = getLoadedCaseScenario(selectedScenarioId);
    if (!scenario) return null;

    const scenarioCardsById = getScenarioCardsByIdFromScenario(scenario);

    // 手札にないカード・割り込み対応中・作業の申し出に未回答の間は使用不可
    if (hearing.pendingInterrupt) return null;
    if (hearing.workload?.pendingOfferId) return null;
    if (!hearing.handCardIds.includes(cardId)) return null;

    set({ isResolvingTurn: true });
    try {
      const input: HearingInput = {
        mode: 'card',
        cardId,
        statementId,
        targetId,
        questionChoiceId,
        recoveryChoiceId,
      };
      const outcome = await cardHearingEngine.resolveTurn(
        hearing,
        input,
        scenario,
        scenarioCardsById
      );
      const nextHearing = applyWorkloadAfterTurn(
        applyHearingOutcome(hearing, input, outcome, scenarioCardsById, scenario),
        scenario,
        input,
        outcome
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

    const scenario = getLoadedCaseScenario(selectedScenarioId);
    if (!scenario) return null;

    const scenarioCardsById = getScenarioCardsByIdFromScenario(scenario);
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
    const scenario = getLoadedCaseScenario(selectedScenarioId);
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

  resolveWorkOffer: (optionId) => {
    const { selectedScenarioId, hearing } = get();
    const scenario = selectedScenarioId ? getLoadedCaseScenario(selectedScenarioId) : undefined;
    if (!scenario || !hearing) return null;
    const resolution = resolveWorkOfferInEngine(hearing, scenario, optionId);
    if (!resolution) return null;
    set({ hearing: resolution.state });
    return resolution;
  },

  acknowledgeWorkNotices: () => {
    const { hearing } = get();
    if (!hearing) return;
    const next = acknowledgeWorkNotices(hearing);
    if (next !== hearing) set({ hearing: next });
    if (next.trust <= 0) get().abortByTrustDepleted();
  },

  debugFillWhiteboard: () => {
    const { selectedScenarioId, hearing } = get();
    const scenario = selectedScenarioId ? getLoadedCaseScenario(selectedScenarioId) : undefined;
    if (!scenario || !hearing) return;
    set({
      hearing: {
        ...hearing,
        panelStates: Object.fromEntries(scenario.panels.map((p) => [p.id, 'unlocked' as const])),
      },
    });
  },

  proceedToProposal: () => {
    const { hearing } = get();
    if (!hearing) return;
    const { selectedScenarioId } = get();
    const scenario = selectedScenarioId
      ? getLoadedCaseScenario(selectedScenarioId)
      : undefined;
    if (scenario?.nemawashi) {
      // ADR-0011: 届いていない連絡はここで届け、作業のしわ寄せを後半へ持ち越す（workload 未定義の案件は従来どおり）
      const work = finalizeWorkloadForNemawashi(hearing, scenario);
      const initialNemawashi = createInitialNemawashiState(
        scenario,
        work.hearing.panelStates,
        work.effects ? { effects: work.effects, spareActionsDelta: work.spareActionsDelta } : undefined,
        // ADR-0018: 聞き込み終了時の信頼・人物別の関係・攻略済みの論点を仲間集めの冒頭へ引き継ぐ
        buildHearingCarryover(work.hearing)
      );
      set({
        phase: 'nemawashi',
        hearing: work.hearing,
        nemawashi: initialNemawashi,
        nemawashiCheckpoint: structuredClone(initialNemawashi),
        executiveBossCheckpoint: null,
        nemawashiSummary: null,
        lastOutcome: null,
      });
      return;
    }
    set({
      phase: 'proposal',
      lastOutcome: null,
    });
  },

  playMeetingCard: (targetKind, targetId, hookId, cardId) => {
    const { selectedScenarioId, nemawashi } = get();
    if (!selectedScenarioId || !nemawashi) return null;
    const scenario = getLoadedCaseScenario(selectedScenarioId);
    if (!scenario?.nemawashi) return null;
    const play =
      targetKind === 'stakeholder'
        ? playCardOnStakeholder(nemawashi, targetId, hookId, cardId, scenario)
        : playCardOnExecutive(nemawashi, targetId, hookId, cardId, scenario);
    set({ nemawashi: play.state });
    return play;
  },

  playMeetingCardDirect: (targetKind, targetId, cardId) => {
    const { selectedScenarioId, nemawashi } = get();
    if (!selectedScenarioId || !nemawashi) return null;
    const scenario = getLoadedCaseScenario(selectedScenarioId);
    if (!scenario?.nemawashi) return null;
    const play = playMeetingCardAuto(nemawashi, { kind: targetKind, id: targetId }, cardId, scenario);
    set({ nemawashi: play.state });
    return play;
  },

  chooseStakeholderPolicy: (stakeholderId, choiceId) => {
    const { selectedScenarioId, nemawashi } = get();
    if (!selectedScenarioId || !nemawashi) return null;
    const scenario = getLoadedCaseScenario(selectedScenarioId);
    if (!scenario?.nemawashi) return null;
    const action = resolveStakeholderChoice(nemawashi, stakeholderId, choiceId, scenario);
    set({ nemawashi: action.state });
    return action;
  },

  chooseExecutivePolicy: (questionId, policyId) => {
    const { selectedScenarioId, nemawashi } = get();
    if (!selectedScenarioId || !nemawashi) return null;
    const scenario = getLoadedCaseScenario(selectedScenarioId);
    if (!scenario?.nemawashi) return null;
    if (nemawashi.executiveResults.some((r) => r.questionId === questionId)) return null;
    const output = resolveExecutiveChoice(nemawashi, questionId, policyId, scenario);
    set({ nemawashi: output.state });
    return output.result;
  },

  answerRiskRecheck: (questionId, choiceId) => {
    const { selectedScenarioId, nemawashi } = get();
    if (!selectedScenarioId || !nemawashi) return null;
    const scenario = getLoadedCaseScenario(selectedScenarioId);
    if (!scenario?.nemawashi) return null;
    const target = nemawashi.executiveResults.find((r) => r.questionId === questionId);
    if (!target?.isDangerous || target.riskRecheck) return null;
    const output = resolveRiskRecheck(nemawashi, questionId, choiceId, scenario);
    set({ nemawashi: output.state });
    return output;
  },

  openExecutiveFloor: (questionId) => {
    const { selectedScenarioId, nemawashi } = get();
    if (!selectedScenarioId || !nemawashi) return;
    const scenario = getLoadedCaseScenario(selectedScenarioId);
    if (!scenario?.nemawashi) return;
    set({ nemawashi: openExecutiveWithoutEvidence(nemawashi, questionId, scenario) });
  },

  speakMeetingWithoutEvidence: (targetKind, targetId) => {
    const { selectedScenarioId, nemawashi } = get();
    if (!selectedScenarioId || !nemawashi) return null;
    const scenario = getLoadedCaseScenario(selectedScenarioId);
    if (!scenario?.nemawashi) return null;
    const result = speakWithoutEvidence(nemawashi, { kind: targetKind, id: targetId }, scenario);
    if (result.ok) set({ nemawashi: result.state });
    return result;
  },

  startExecutiveBattle: () => {
    const { phase, nemawashi } = get();
    if (phase !== 'nemawashi' || !nemawashi) return;
    set({ phase: 'executive_boss', executiveBossCheckpoint: structuredClone(nemawashi) });
  },

  recoverNemawashiPanel: (stakeholderId) => {
    const { selectedScenarioId, nemawashi } = get();
    if (!selectedScenarioId || !nemawashi) return null;
    const scenario = getLoadedCaseScenario(selectedScenarioId);
    if (!scenario?.nemawashi) return null;
    const action = recoverPanelInNemawashi(nemawashi, stakeholderId, scenario);
    set({ nemawashi: action.state });
    return action;
  },

  finishMeeting: () => {
    const { selectedScenarioId, nemawashi, hearing, nemawashiSummary } = get();
    if (!selectedScenarioId || !nemawashi || !hearing || nemawashiSummary) return;
    const scenario = getLoadedCaseScenario(selectedScenarioId);
    const config = scenario?.nemawashi;
    if (!scenario || !config) return;

    // 未決着の懸念を埋めて最終サマリー＆進捗反映（EvaluationResult 互換）
    const concluded = concludeMeeting(nemawashi, scenario);
    const progress = useProgressStore.getState();
    // ADR-0016: レベルで聞ける本音が変わらないため playerLevel は渡さない（持ち込みは案件の全カード）
    const summary = buildNemawashiFinalSummary(concluded, scenario, hearing);
    const prevLevelInfo = getLevelInfo(progress.exp, LEVEL_RULES);
    const multiplier = NEMAWASHI_RANK_EXP_MULTIPLIER[summary.rank];
    const expGained = Math.max(
      1,
      Math.round(scenario.baseExpReward * 0.45),
      Math.round(scenario.baseExpReward * multiplier)
    );
    const newLevelInfo = getLevelInfo(progress.exp + expGained, LEVEL_RULES);
    const unlockedPanelIds = scenario.panels
      .filter((p) => concluded.panelStates[p.id] === 'unlocked')
      .map((p) => p.id);
    const discovery = Math.round(
      (unlockedPanelIds.length / Math.max(scenario.panels.length, 1)) * 100
    );
    const evalResult: EvaluationResult = {
      scenarioId: scenario.id,
      rank: summary.rank,
      totalScore: summary.score,
      // 追加調査止まり・保留（C/F）は「前進」ではあっても、教材修了（クリア）にはしない
      cleared: summary.rank === 'S' || summary.rank === 'A' || summary.rank === 'B',
      axes: {
        discovery,
        landmineAvoidance: nemawashiLandmineAvoidance(
          summary.alliedCount,
          config.stakeholders.length,
          concluded.executiveResults
        ),
        proposalQuality: summary.score,
        persuasion: Math.round(
          concluded.executiveResults.reduce((sum, r) => sum + r.score, 0) /
            Math.max(config.executiveQuestions.length, 1)
        ),
      },
      unlockedPanelIds,
      missedLandmineIds: [],
      // 危険な方針を押し通して炎上したものだけ（再確認で回避・軽減したものは含めない）
      triggeredBurnouts: collectRiskBurnouts(concluded, scenario),
      proposalEvaluation: evaluateProposal(scenario, {}, concluded.panelStates),
      objectionResults: [],
      expGained,
      previousLevel: prevLevelInfo.level,
      newLevel: newLevelInfo.level,
      // ADR-0016: レベルは称号・成長記録のみ。カード解放・デッキ枠の拡張は発生しない
      newlyUnlockedCardIds: [],
      previousDeckCapacity: prevLevelInfo.currentRule.deckCapacity,
      newDeckCapacity: prevLevelInfo.currentRule.deckCapacity,
    };
    progress.applyEvaluationResult(evalResult);
    set({
      phase: 'executive_result',
      nemawashi: concluded,
      nemawashiSummary: summary,
      result: evalResult,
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
    const scenario = getLoadedCaseScenario(selectedScenarioId);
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
        allCards: getScenarioCardsFromScenario(scenario),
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
    const { selectedScenarioId, hearing, objectionIndex, objectionResults, proposalPlacement } =
      get();
    if (!selectedScenarioId || !hearing) return null;
    const scenario = getLoadedCaseScenario(selectedScenarioId);
    if (!scenario) return null;

    const currentObjection = scenario.objections[objectionIndex];
    if (!currentObjection) return null;

    if (objectionResults.some((r) => r.objectionId === currentObjection.id)) {
      return (
        objectionResults.find((r) => r.objectionId === currentObjection.id) ??
        null
      );
    }

    const turnResult = evaluateObjection(currentObjection, selectedPanelIds, {
      chapters: scenario.proposalChapters,
      placement: proposalPlacement,
    });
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
    const scenario = getLoadedCaseScenario(selectedScenarioId);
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
      allCards: getScenarioCardsFromScenario(scenario),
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
    const scenario = getLoadedCaseScenario(selectedScenarioId);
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
      allCards: getScenarioCardsFromScenario(scenario),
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

  retryFromNemawashi: () => {
    const { nemawashiCheckpoint } = get();
    if (!nemawashiCheckpoint) return;
    set({
      nemawashi: structuredClone(nemawashiCheckpoint),
      nemawashiSummary: null,
      executiveBossCheckpoint: null,
      result: null,
      phase: 'nemawashi',
      lastOutcome: null,
      isResolvingTurn: false,
    });
  },

  retryFromExecutiveBoss: () => {
    const { executiveBossCheckpoint } = get();
    if (!executiveBossCheckpoint) return;
    set({
      nemawashi: structuredClone(executiveBossCheckpoint),
      nemawashiSummary: null,
      result: null,
      phase: 'executive_boss',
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
