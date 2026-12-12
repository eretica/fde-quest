import { create } from 'zustand';
import {
  createJSONStorage,
  persist,
  type StateStorage,
} from 'zustand/middleware';
import { APP_META } from '@/config/appMeta';
import {
  INITIAL_UNLOCKED_CARD_IDS,
  LEVEL_RULES,
  SCENARIOS,
  SCENARIOS_BY_ID,
  SKILL_CARDS,
  SKILL_CARDS_BY_ID,
  getUnlockedScenarioCards,
} from '@/data';
import { getLevelInfo } from '@/engine';
import {
  PROGRESS_SCHEMA_VERSION,
  type CardCategory,
  type CaseScenario,
  type EvaluationResult,
  type PlayerProgress,
  type PlayerSettings,
  type ResultRank,
  type SkillCard,
  type StageRecord,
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

function buildBalancedDeckFromCards(
  available: SkillCard[],
  deckCapacity: number
): string[] {
  if (available.length <= deckCapacity) {
    return available.map((c) => c.id);
  }

  const categories: CardCategory[] = [
    'probe',
    'tech_constraint',
    'rapport_struct',
    'hypothesis',
  ];
  const selected: string[] = [];
  const selectedSet = new Set<string>();

  // 案件特化カード＆高レベルカードを優先しつつカテゴリ均等に選出
  const byCategory = new Map<CardCategory, SkillCard[]>();
  for (const cat of categories) {
    const list = available
      .filter((c) => c.category === cat)
      .sort((a, b) => {
        const scopeDiff =
          (b.scope === 'case' ? 1 : 0) - (a.scope === 'case' ? 1 : 0);
        if (scopeDiff !== 0) return scopeDiff;
        if (b.unlockLevel !== a.unlockLevel) return b.unlockLevel - a.unlockLevel;
        return a.apCost - b.apCost;
      });
    byCategory.set(cat, list);
  }

  let added = true;
  while (selected.length < deckCapacity && added) {
    added = false;
    for (const cat of categories) {
      if (selected.length >= deckCapacity) break;
      const list = byCategory.get(cat) ?? [];
      const nextCard = list.find((c) => !selectedSet.has(c.id));
      if (nextCard) {
        selected.push(nextCard.id);
        selectedSet.add(nextCard.id);
        added = true;
      }
    }
  }

  return selected;
}

function buildBalancedStageDeck(
  scenario: CaseScenario,
  level: number,
  deckCapacity: number
): string[] {
  const unlockedForScenario = getUnlockedScenarioCards(scenario, level);
  return buildBalancedDeckFromCards(unlockedForScenario, deckCapacity);
}

export type DeckPreset = 'balanced' | 'tech_data' | 'org_field';

const PRESET_COMBO_GROUPS: Record<Exclude<DeckPreset, 'balanced'>, string[]> = {
  tech_data: ['data', 'tech', 'constraint'],
  org_field: ['org', 'rapport', 'business', 'discovery', 'breakthrough'],
};

const PRESET_CATEGORIES: Record<
  Exclude<DeckPreset, 'balanced'>,
  CardCategory[]
> = {
  tech_data: ['tech_constraint', 'hypothesis'],
  org_field: ['probe', 'rapport_struct'],
};

/** 仮説プリセット（データ・技術重視／現場・組織重視）に沿ってデッキ枠を編成する */
function buildPresetDeck(
  scenario: CaseScenario,
  level: number,
  deckCapacity: number,
  preset: Exclude<DeckPreset, 'balanced'>
): string[] {
  const available = getUnlockedScenarioCards(scenario, level);
  if (available.length <= deckCapacity) return available.map((c) => c.id);

  const hitWeight = new Map<string, number>();
  const bump = (cardId: string, v: number) =>
    hitWeight.set(cardId, (hitWeight.get(cardId) ?? 0) + v);
  const openingEffective: string[] = [];
  for (const st of scenario.statements) {
    for (const t of st.targets) {
      for (const cid of t.effectiveCardIds) {
        bump(cid, 3);
        if (st.initiallyVisible && !openingEffective.includes(cid)) {
          openingEffective.push(cid);
        }
      }
      for (const cid of t.partialCardIds ?? []) bump(cid, 1);
      for (const cid of Object.keys(t.chainReactions ?? {})) bump(cid, 2);
    }
  }
  for (const g of scenario.globalCardActions ?? []) bump(g.cardId, 4);

  const score = (card: SkillCard): number => {
    let v = hitWeight.get(card.id) ?? 0;
    if (card.scope === 'case') v += 2;
    if (PRESET_CATEGORIES[preset].includes(card.category)) v += 8;
    if (card.comboGroup && PRESET_COMBO_GROUPS[preset].includes(card.comboGroup)) {
      v += 6;
    }
    return v;
  };
  const ranked = [...available].sort(
    (a, b) => score(b) - score(a) || a.apCost - b.apCost
  );

  // 初手で空振りしないよう、初期発言に有効なカードを優先して2枚確保
  const selected: string[] = [];
  for (const card of ranked) {
    if (selected.length >= Math.min(2, deckCapacity)) break;
    if (
      card.id !== 'card_summarize' &&
      openingEffective.includes(card.id) &&
      !card.condition?.minTrust &&
      !card.condition?.minUnlockedPanels
    ) {
      selected.push(card.id);
    }
  }
  for (const card of ranked) {
    if (selected.length >= deckCapacity) break;
    if (!selected.includes(card.id)) selected.push(card.id);
  }
  return selected;
}

function buildStageDeckByPreset(
  scenario: CaseScenario,
  level: number,
  deckCapacity: number,
  preset: DeckPreset
): string[] {
  return preset === 'balanced'
    ? buildBalancedStageDeck(scenario, level, deckCapacity)
    : buildPresetDeck(scenario, level, deckCapacity, preset);
}

function createInitialStageDecks(
  level: number,
  deckCapacity: number
): Record<string, string[]> {
  const decks: Record<string, string[]> = {};
  for (const scenario of SCENARIOS) {
    decks[scenario.id] = buildBalancedStageDeck(scenario, level, deckCapacity);
  }
  return decks;
}

function createInitialProgress(): PlayerProgress {
  const levelInfo = getLevelInfo(0, LEVEL_RULES);
  const initialUnlocked = [...INITIAL_UNLOCKED_CARD_IDS];
  const deckCapacity = levelInfo.currentRule.deckCapacity;

  return {
    schemaVersion: PROGRESS_SCHEMA_VERSION,
    level: levelInfo.level,
    exp: 0,
    deckCapacity,
    unlockedCardIds: initialUnlocked,
    deckCardIds: initialUnlocked.slice(0, deckCapacity),
    stageDecks: createInitialStageDecks(levelInfo.level, deckCapacity),
    stageRecords: {},
    settings: {
      muted: false,
      textSpeed: 'normal',
    },
  };
}

function isValidPersistedProgress(value: unknown): value is PlayerProgress {
  if (!value || typeof value !== 'object') return false;
  const v = value as Record<string, unknown>;
  if (v.schemaVersion !== PROGRESS_SCHEMA_VERSION) return false;
  if (typeof v.level !== 'number' || typeof v.exp !== 'number') return false;
  if (typeof v.deckCapacity !== 'number') return false;
  if (!Array.isArray(v.unlockedCardIds) || !Array.isArray(v.deckCardIds)) {
    return false;
  }
  if (!v.stageDecks || typeof v.stageDecks !== 'object') return false;
  if (!v.stageRecords || typeof v.stageRecords !== 'object') return false;
  if (!v.settings || typeof v.settings !== 'object') return false;
  return true;
}

function sanitizeStageDeck(
  scenarioId: string,
  rawDeck: string[] | undefined,
  level: number,
  deckCapacity: number
): string[] {
  const scenario = SCENARIOS_BY_ID[scenarioId];
  if (!scenario) return [];

  const unlockedCards = getUnlockedScenarioCards(scenario, level);
  const allowedIds = new Set(unlockedCards.map((c) => c.id));

  if (!rawDeck || rawDeck.length === 0) {
    return buildBalancedDeckFromCards(unlockedCards, deckCapacity);
  }

  const deduped: string[] = [];
  for (const id of rawDeck) {
    if (allowedIds.has(id) && !deduped.includes(id)) {
      deduped.push(id);
      if (deduped.length >= deckCapacity) break;
    }
  }

  return deduped.length > 0
    ? deduped
    : buildBalancedDeckFromCards(unlockedCards, deckCapacity);
}

export interface ProgressStoreActions {
  /** 案件ごとのデッキ編成を取得（未設定・破損時は自動編成して返す） */
  getStageDeck: (scenarioId: string) => string[];
  setStageDeck: (scenarioId: string, cardIds: string[]) => void;
  toggleStageDeckCard: (scenarioId: string, cardId: string) => void;
  /** 仮説プリセット（balanced / tech_data / org_field）でワンクリック編成 */
  autoBuildStageDeck: (scenarioId: string, preset?: DeckPreset) => void;
  setDeckCardIds: (ids: string[]) => void;
  toggleDeckCard: (cardId: string) => void;
  autoBuildDeck: () => void;
  applyEvaluationResult: (result: EvaluationResult) => void;
  toggleMuted: () => void;
  setTextSpeed: (speed: PlayerSettings['textSpeed']) => void;
  resetProgress: () => void;
}

export type ProgressStore = PlayerProgress & ProgressStoreActions;

export const useProgressStore = create<ProgressStore>()(
  persist(
    (set, get) => ({
      ...createInitialProgress(),

      getStageDeck: (scenarioId) => {
        const { stageDecks, level, deckCapacity } = get();
        return sanitizeStageDeck(
          scenarioId,
          stageDecks[scenarioId],
          level,
          deckCapacity
        );
      },

      setStageDeck: (scenarioId, cardIds) => {
        const scenario = SCENARIOS_BY_ID[scenarioId];
        if (!scenario) return;

        const { level, deckCapacity, stageDecks } = get();
        const allowedIds = new Set(
          getUnlockedScenarioCards(scenario, level).map((c) => c.id)
        );
        const deduped: string[] = [];
        for (const id of cardIds) {
          if (allowedIds.has(id) && !deduped.includes(id)) {
            deduped.push(id);
            if (deduped.length >= deckCapacity) break;
          }
        }
        set({
          stageDecks: {
            ...stageDecks,
            [scenarioId]: deduped,
          },
        });
      },

      toggleStageDeckCard: (scenarioId, cardId) => {
        const scenario = SCENARIOS_BY_ID[scenarioId];
        if (!scenario) return;

        const { level, deckCapacity, stageDecks } = get();
        const allowedIds = new Set(
          getUnlockedScenarioCards(scenario, level).map((c) => c.id)
        );
        if (!allowedIds.has(cardId)) return;

        const currentDeck =
          stageDecks[scenarioId] !== undefined
            ? stageDecks[scenarioId].filter((id) => allowedIds.has(id))
            : buildBalancedStageDeck(scenario, level, deckCapacity);

        const nextDeck = currentDeck.includes(cardId)
          ? currentDeck.filter((id) => id !== cardId)
          : currentDeck.length < deckCapacity
            ? [...currentDeck, cardId]
            : currentDeck;

        set({
          stageDecks: {
            ...stageDecks,
            [scenarioId]: nextDeck,
          },
        });
      },

      autoBuildStageDeck: (scenarioId, preset = 'balanced') => {
        const scenario = SCENARIOS_BY_ID[scenarioId];
        if (!scenario) return;
        const { level, deckCapacity, stageDecks } = get();
        set({
          stageDecks: {
            ...stageDecks,
            [scenarioId]: buildStageDeckByPreset(
              scenario,
              level,
              deckCapacity,
              preset
            ),
          },
        });
      },

      setDeckCardIds: (ids) => {
        const { unlockedCardIds, deckCapacity } = get();
        const unlockedSet = new Set(unlockedCardIds);
        const deduped: string[] = [];
        for (const id of ids) {
          if (unlockedSet.has(id) && !deduped.includes(id)) {
            deduped.push(id);
            if (deduped.length >= deckCapacity) break;
          }
        }
        set({ deckCardIds: deduped });
      },

      toggleDeckCard: (cardId) => {
        const { unlockedCardIds, deckCardIds, deckCapacity } = get();
        if (!unlockedCardIds.includes(cardId)) return;

        if (deckCardIds.includes(cardId)) {
          set({ deckCardIds: deckCardIds.filter((id) => id !== cardId) });
        } else if (deckCardIds.length < deckCapacity) {
          set({ deckCardIds: [...deckCardIds, cardId] });
        }
      },

      autoBuildDeck: () => {
        const { unlockedCardIds, deckCapacity } = get();
        const available = unlockedCardIds
          .map((id) => SKILL_CARDS_BY_ID[id])
          .filter((c): c is SkillCard => Boolean(c));
        set({
          deckCardIds: buildBalancedDeckFromCards(available, deckCapacity),
        });
      },

      applyEvaluationResult: (result) => {
        set((state) => {
          const nextExp = state.exp + result.expGained;
          const levelInfo = getLevelInfo(nextExp, LEVEL_RULES);
          const nextLevel = levelInfo.level;
          const nextDeckCapacity = levelInfo.currentRule.deckCapacity;

          const unlockedSet = new Set<string>(state.unlockedCardIds);
          for (const cardId of result.newlyUnlockedCardIds) {
            unlockedSet.add(cardId);
          }
          for (const card of SKILL_CARDS) {
            if (card.unlockLevel <= nextLevel) {
              unlockedSet.add(card.id);
            }
          }
          const nextUnlockedCardIds = Array.from(unlockedSet);

          const nextDeckCardIds = [...state.deckCardIds];
          for (const cardId of result.newlyUnlockedCardIds) {
            if (
              nextDeckCardIds.length < nextDeckCapacity &&
              !nextDeckCardIds.includes(cardId)
            ) {
              nextDeckCardIds.push(cardId);
            }
          }

          // 各案件デッキに空き枠があれば、新しく解放されたその案件のカードを自動補充
          const nextStageDecks: Record<string, string[]> = {
            ...state.stageDecks,
          };
          for (const scenario of SCENARIOS) {
            const current = sanitizeStageDeck(
              scenario.id,
              state.stageDecks[scenario.id],
              state.level,
              state.deckCapacity
            );
            const newlyAvailable = getUnlockedScenarioCards(
              scenario,
              nextLevel
            ).filter((c) => !current.includes(c.id));

            // 案件特化カードを優先補充
            newlyAvailable.sort(
              (a, b) =>
                (b.scope === 'case' ? 1 : 0) - (a.scope === 'case' ? 1 : 0) ||
                b.unlockLevel - a.unlockLevel
            );

            const updated = [...current];
            for (const card of newlyAvailable) {
              if (updated.length >= nextDeckCapacity) break;
              updated.push(card.id);
            }
            nextStageDecks[scenario.id] = updated;
          }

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
            deckCapacity: nextDeckCapacity,
            unlockedCardIds: nextUnlockedCardIds,
            deckCardIds: nextDeckCardIds,
            stageDecks: nextStageDecks,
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
      }),
      merge: (persistedState, currentState) => {
        if (!isValidPersistedProgress(persistedState)) {
          return {
            ...currentState,
            ...createInitialProgress(),
          };
        }

        const validUnlocked = persistedState.unlockedCardIds.filter((id) =>
          Boolean(SKILL_CARDS_BY_ID[id])
        );
        const unlockedCardIds =
          validUnlocked.length > 0
            ? validUnlocked
            : [...INITIAL_UNLOCKED_CARD_IDS];
        const unlockedSet = new Set(unlockedCardIds);

        const validDeck = persistedState.deckCardIds
          .filter((id) => unlockedSet.has(id))
          .slice(0, persistedState.deckCapacity);

        const sanitizedStageDecks: Record<string, string[]> = {};
        for (const scenario of SCENARIOS) {
          sanitizedStageDecks[scenario.id] = sanitizeStageDeck(
            scenario.id,
            persistedState.stageDecks[scenario.id],
            persistedState.level,
            persistedState.deckCapacity
          );
        }

        return {
          ...currentState,
          ...persistedState,
          unlockedCardIds,
          deckCardIds:
            validDeck.length > 0
              ? validDeck
              : unlockedCardIds.slice(0, persistedState.deckCapacity),
          stageDecks: sanitizedStageDecks,
        };
      },
    }
  )
);
