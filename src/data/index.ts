import type { SkillCard } from '@/types';
import { SCENARIOS } from './cases';
import { ALL_COMMON_CARDS } from './commonCards';
import { GLOSSARY_ENTRIES } from './glossary';
import { LEVEL_RULES } from './levels';
import { validateGameData, type DataValidationResult } from './validate';

export {
  ALL_COMMON_CARDS,
  COMMON_CARDS,
  COMMON_CARDS_BY_ID,
  COMMON_CARDS_V2,
  COMMON_CARD_IDS,
  COMMON_CARD_IDS_V2,
  SUMMARIZE_CARD_IDS,
  VOLUME_CARD_IDS,
} from './commonCards';
export { GLOSSARY_ENTRIES } from './glossary';
export { LEVEL_RULES } from './levels';
export {
  CASE_00_CARDS,
  CASE_00_TUTORIAL_SCENARIO,
  CASE_01_CARDS,
  CASE_01_SCENARIO,
  CASE_02_CARDS,
  CASE_02_SCENARIO,
  CASE_03_CARDS,
  CASE_03_SCENARIO,
  CASE_04_CARDS,
  CASE_04_SCENARIO,
  SCENARIOS,
  SCENARIOS_BY_ID,
  getScenarioCards,
  getScenarioCardsById,
  getAvailableScenarioCards,
  getScenarioDeckCapacity,
  getUnlockedScenarioCards,
} from './cases';
export {
  LIVE_MEETING_SCENARIOS,
  MEETING_00_HR_ONBOARDING,
  MEETING_01_UNIV_GRANT_CHECK,
  getLiveMeetingScenario,
  getNextLiveMeetingScenario,
} from './liveMeetings';
export { validateGameData, type DataValidationResult } from './validate';

/** 全カード一覧（共通基礎カード + 全案件の特化カード） */
export const SKILL_CARDS: SkillCard[] = [
  ...ALL_COMMON_CARDS,
  ...SCENARIOS.flatMap((scenario) => scenario.caseCards),
];

export const SKILL_CARDS_BY_ID: Record<string, SkillCard> = Object.fromEntries(
  SKILL_CARDS.map((card) => [card.id, card])
);

/**
 * 使用可能なカードID一覧（ADR-0016: レベルによる解放は廃止したため全カード）。
 * 旧セーブ互換の `unlockedCardIds` を埋めるために残している。
 */
export const INITIAL_UNLOCKED_CARD_IDS: string[] = SKILL_CARDS.map((card) => card.id);

export function validateAllData(): DataValidationResult {
  return validateGameData({
    cards: SKILL_CARDS,
    commonCards: ALL_COMMON_CARDS,
    levelRules: LEVEL_RULES,
    scenarios: SCENARIOS,
    glossaryEntries: GLOSSARY_ENTRIES,
  });
}
