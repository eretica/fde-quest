import { COMMON_CARDS_BY_ID } from '@/data/commonCards';
import type { CaseScenario, SkillCard } from '@/types';
import { CASE_00_TUTORIAL_SCENARIO } from './case00_tutorial';
import { CASE_01_SCENARIO } from './case01';
import { CASE_02_SCENARIO } from './case02';
import { CASE_03_SCENARIO } from './case03_retail_forecast';
import { CASE_04_SCENARIO } from './case04_buzzword_corp';
import { CASE_05_SCENARIO } from './case05_land_infra';
import { CASE_06_SCENARIO } from './case06_factory_ops';
import { CASE_07_SCENARIO } from './case07_maritime_logistics';

export { CASE_00_CARDS, CASE_00_TUTORIAL_SCENARIO } from './case00_tutorial';
export { CASE_01_CARDS, CASE_01_SCENARIO } from './case01';
export { CASE_02_CARDS, CASE_02_SCENARIO } from './case02';
export {
  CASE_03_CARDS,
  CASE_03_SCENARIO,
} from './case03_retail_forecast';

export {
  CASE_04_CARDS,
  CASE_04_SCENARIO,
} from './case04_buzzword_corp';

export {
  CASE_05_CARDS,
  CASE_05_SCENARIO,
} from './case05_land_infra';

export {
  CASE_06_CARDS,
  CASE_06_SCENARIO,
} from './case06_factory_ops';

export {
  CASE_07_CARDS,
  CASE_07_SCENARIO,
} from './case07_maritime_logistics';

export const SCENARIOS: CaseScenario[] = [
  CASE_00_TUTORIAL_SCENARIO,
  CASE_01_SCENARIO,
  CASE_02_SCENARIO,
  CASE_03_SCENARIO,
  CASE_04_SCENARIO,
  CASE_05_SCENARIO,
  CASE_06_SCENARIO,
  CASE_07_SCENARIO,
];

export const SCENARIOS_BY_ID: Record<string, CaseScenario> = Object.fromEntries(
  SCENARIOS.map((scenario) => [scenario.id, scenario])
);

function resolveScenario(scenarioOrId: CaseScenario | string): CaseScenario | undefined {
  return typeof scenarioOrId === 'string'
    ? SCENARIOS_BY_ID[scenarioOrId]
    : scenarioOrId;
}

/**
 * 指定案件で使用可能な全カード（共通基礎カード + その案件の特化カード）を返す
 */
export function getScenarioCards(scenarioOrId: CaseScenario | string): SkillCard[] {
  const scenario = resolveScenario(scenarioOrId);
  if (!scenario) return [];
  const commonCards: SkillCard[] = [];
  for (const id of scenario.commonCardIds) {
    const card = COMMON_CARDS_BY_ID[id];
    if (card) commonCards.push(card);
  }
  return [...commonCards, ...scenario.caseCards];
}

/**
 * 指定案件のカード辞書（cardId -> SkillCard）を返す
 */
export function getScenarioCardsById(
  scenarioOrId: CaseScenario | string
): Record<string, SkillCard> {
  return Object.fromEntries(
    getScenarioCards(scenarioOrId).map((card) => [card.id, card])
  );
}

/**
 * 指定案件において、現在のFDEレベルで解放済みのカード一覧を返す
 */
export function getUnlockedScenarioCards(
  scenarioOrId: CaseScenario | string,
  playerLevel: number
): SkillCard[] {
  return getScenarioCards(scenarioOrId).filter(
    (card) => card.unlockLevel <= playerLevel
  );
}

/**
 * 案件ごとの実効デッキ枠。初期手札が Lv別 deckCapacity を超える案件（minDeckCapacity 指定あり）は
 * その最低枠まで持ち込める。
 */
export function getScenarioDeckCapacity(
  scenarioOrId: CaseScenario | string,
  baseCapacity: number
): number {
  const scenario = resolveScenario(scenarioOrId);
  return Math.max(baseCapacity, scenario?.minDeckCapacity ?? 0);
}
