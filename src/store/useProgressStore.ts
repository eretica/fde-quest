import { create } from 'zustand';
import {
  createJSONStorage,
  persist,
  type StateStorage,
} from 'zustand/middleware';
import { APP_META } from '@/config/appMeta';
import { ALL_COMMON_CARDS } from '@/data/commonCards';
import { LEVEL_RULES } from '@/data/levels';
import {
  getLoadedCaseScenario,
  getScenarioCardsFromScenario,
} from '@/data/caseCatalog';
import { getLevelInfo } from '@/engine';
import {
  createEmptyTutorialProgress,
  markTutorialFlowSeen,
  normalizeTutorialProgress,
  skipAllTutorialFlows,
  type TutorialFlowId,
} from '@/components/tutorial/tutorialLogic';
import {
  PROGRESS_SCHEMA_VERSION,
  type EvaluationResult,
  type PlayerProgress,
  type PlayerSettings,
  type ResultRank,
  type StageRecord,
  type LiveMeetingRecord,
} from '@/types';

const RANK_PRIORITY: Record<ResultRank, number> = {
  F: 0,
  C: 1,
  B: 2,
  A: 3,
  S: 4,
};

function createSafeMemoryStorage(): StateStorage {
  const memory = new Map<string, string>();
  return {
    getItem: (name) => memory.get(name) ?? null,
    setItem: (name, value) => {
      memory.set(name, value);
    },
    removeItem: (name) => {
      memory.delete(name);
    },
  };
}

function createSafeStorage(): StateStorage {
  const fallback = createSafeMemoryStorage();
  if (typeof window === 'undefined') {
    return fallback;
  }

  return {
    getItem: (name) => {
      try {
        const raw = window.localStorage.getItem(name);
        if (raw === null) return null;
        JSON.parse(raw);
        return raw;
      } catch {
        try {
          window.localStorage.removeItem(name);
        } catch {
          // ignore storage errors
        }
        return null;
      }
    },
    setItem: (name, value) => {
      try {
        window.localStorage.setItem(name, value);
      } catch {
        fallback.setItem(name, value);
      }
    },
    removeItem: (name) => {
      try {
        window.localStorage.removeItem(name);
      } catch {
        fallback.removeItem(name);
      }
    },
  };
}

/** 案件の持ち込みカード（ADR-0016: レベル・枠による絞り込みはなく、案件の全カード） */
function buildStageDeck(scenarioId: string): string[] {
  const scenario = getLoadedCaseScenario(scenarioId);
  if (!scenario) return [];
  return getScenarioCardsFromScenario(scenario).map((c) => c.id);
}

function createInitialProgress(): PlayerProgress {
  const levelInfo = getLevelInfo(0, LEVEL_RULES);

  return {
    schemaVersion: PROGRESS_SCHEMA_VERSION,
    level: levelInfo.level,
    exp: 0,
    // 以下3つは旧仕様（持ち込みデッキ枠・カード解放）の名残。保存形式の互換のため値だけ持つ
    deckCapacity: levelInfo.currentRule.deckCapacity,
    unlockedCardIds: ALL_COMMON_CARDS.map((c) => c.id),
    deckCardIds: [],
    stageDecks: {},
    stageRecords: {},
    settings: {
      muted: false,
      textSpeed: 'normal',
    },
    tutorial: createEmptyTutorialProgress(),
    liveMeetingRecords: {},
  };
}

function isValidPersistedProgress(value: unknown): value is PlayerProgress {
  if (!value || typeof value !== 'object') return false;
  const v = value as Record<string, unknown>;
  if (v.schemaVersion !== PROGRESS_SCHEMA_VERSION) return false;
  if (typeof v.level !== 'number' || typeof v.exp !== 'number') return false;
  if (!v.stageRecords || typeof v.stageRecords !== 'object') return false;
  if (!v.settings || typeof v.settings !== 'object') return false;
  return true;
}

export interface ProgressStoreActions {
  /** 案件の持ち込みカードを取得（ADR-0016: 常に案件の全カード） */
  getStageDeck: (scenarioId: string) => string[];
  applyEvaluationResult: (result: EvaluationResult) => void;
  toggleMuted: () => void;
  setTextSpeed: (speed: PlayerSettings['textSpeed']) => void;
  resetProgress: () => void;
  /** チュートリアル: そのステージの説明を見終えた（スキップ含む） */
  markTutorialFlowSeen: (flowId: TutorialFlowId) => void;
  /** チュートリアル: すべてのステージの説明を今後出さない */
  skipAllTutorials: () => void;
  /** チュートリアル: 既読を消して最初（案件ボードの CASE-01 誘導）から見直す */
  replayTutorial: () => void;
  /** AI実戦モード: ステージの結果を記録（ADR-0020。EXP は付けない） */
  applyLiveMeetingResult: (meetingId: string, result: { rank: ResultRank; score: number; cleared: boolean }) => void;
}

export interface ProgressStoreTransient {
  /** 「チュートリアルをもう一度見る」が押された（保存しない） */
  tutorialReplayRequested: boolean;
}

export type ProgressStore = PlayerProgress & ProgressStoreActions & ProgressStoreTransient;

export const useProgressStore = create<ProgressStore>()(
  persist(
    (set) => ({
      ...createInitialProgress(),
      tutorialReplayRequested: false,

      getStageDeck: (scenarioId) => buildStageDeck(scenarioId),

      applyEvaluationResult: (result) => {
        set((state) => {
          // レベルは称号・成長記録のみ（ADR-0016）。カード解放・デッキ枠の更新はしない
          const nextExp = state.exp + result.expGained;
          const levelInfo = getLevelInfo(nextExp, LEVEL_RULES);
          const nextLevel = levelInfo.level;

          const prevRecord = state.stageRecords[result.scenarioId];
          const bestRank: ResultRank =
            prevRecord &&
            RANK_PRIORITY[prevRecord.bestRank] > RANK_PRIORITY[result.rank]
              ? prevRecord.bestRank
              : result.rank;

          const discoveredSet = new Set<string>([
            ...(prevRecord?.discoveredPanelIds ?? []),
            ...result.unlockedPanelIds,
          ]);
          const burnoutSet = new Set<string>([
            ...(prevRecord?.triggeredBurnoutIds ?? []),
            ...result.triggeredBurnouts.map((b) => b.id),
          ]);

          const updatedRecord: StageRecord = {
            bestRank,
            bestScore: Math.max(prevRecord?.bestScore ?? 0, result.totalScore),
            attempts: (prevRecord?.attempts ?? 0) + 1,
            cleared: Boolean(prevRecord?.cleared || result.cleared),
            discoveredPanelIds: Array.from(discoveredSet),
            triggeredBurnoutIds: Array.from(burnoutSet),
            lastPlayedAt: new Date().toISOString(),
          };

          return {
            level: nextLevel,
            exp: nextExp,
            deckCapacity: levelInfo.currentRule.deckCapacity,
            stageRecords: {
              ...state.stageRecords,
              [result.scenarioId]: updatedRecord,
            },
          };
        });
      },

      toggleMuted: () => {
        set((state) => ({
          settings: {
            ...state.settings,
            muted: !state.settings.muted,
          },
        }));
      },

      setTextSpeed: (speed) => {
        set((state) => ({
          settings: {
            ...state.settings,
            textSpeed: speed,
          },
        }));
      },

      resetProgress: () => {
        set(createInitialProgress());
      },

      markTutorialFlowSeen: (flowId) => {
        set((state) => ({
          tutorial: markTutorialFlowSeen(state.tutorial, flowId),
          tutorialReplayRequested: flowId === 'title' ? false : state.tutorialReplayRequested,
        }));
      },

      skipAllTutorials: () => {
        set((state) => ({
          tutorial: skipAllTutorialFlows(state.tutorial),
          tutorialReplayRequested: false,
        }));
      },

      replayTutorial: () => {
        set({ tutorial: createEmptyTutorialProgress(), tutorialReplayRequested: true });
      },

      applyLiveMeetingResult: (meetingId, result) => {
        set((state) => {
          const records = state.liveMeetingRecords ?? {};
          const prev = records[meetingId];
          const bestRank: ResultRank =
            prev && RANK_PRIORITY[prev.bestRank] > RANK_PRIORITY[result.rank]
              ? prev.bestRank
              : result.rank;
          const next: LiveMeetingRecord = {
            bestRank,
            bestScore: Math.max(prev?.bestScore ?? 0, result.score),
            attempts: (prev?.attempts ?? 0) + 1,
            cleared: Boolean(prev?.cleared || result.cleared),
            lastPlayedAt: new Date().toISOString(),
          };
          return { liveMeetingRecords: { ...records, [meetingId]: next } };
        });
      },
    }),
    {
      name: APP_META.storageKey,
      storage: createJSONStorage(() => createSafeStorage()),
      partialize: (state): PlayerProgress => ({
        schemaVersion: state.schemaVersion,
        level: state.level,
        exp: state.exp,
        deckCapacity: state.deckCapacity,
        unlockedCardIds: state.unlockedCardIds,
        deckCardIds: state.deckCardIds,
        stageDecks: state.stageDecks,
        stageRecords: state.stageRecords,
        settings: state.settings,
        tutorial: state.tutorial,
        liveMeetingRecords: state.liveMeetingRecords,
      }),
      merge: (persistedState, currentState) => {
        if (!isValidPersistedProgress(persistedState)) {
          return {
            ...currentState,
            ...createInitialProgress(),
          };
        }

        // EXP・レベル・案件記録・設定は引き継ぐ。旧仕様のデッキ編成・解放状態は読み捨てる（ADR-0016）
        const exp = persistedState.exp;
        return {
          ...currentState,
          ...persistedState,
          level: getLevelInfo(exp, LEVEL_RULES).level,
          deckCapacity: getLevelInfo(exp, LEVEL_RULES).currentRule.deckCapacity,
          unlockedCardIds: ALL_COMMON_CARDS.map((c) => c.id),
          deckCardIds: [],
          stageDecks: {},
          // 任意フィールド。無い旧セーブは未見扱い（schemaVersion は据え置き）
          tutorial: normalizeTutorialProgress(persistedState.tutorial),
          // 任意フィールド（ADR-0020）。無い・壊れている旧セーブは未挑戦扱い
          liveMeetingRecords:
            persistedState.liveMeetingRecords && typeof persistedState.liveMeetingRecords === 'object'
              ? persistedState.liveMeetingRecords
              : {},
        };
      },
    }
  )
);
