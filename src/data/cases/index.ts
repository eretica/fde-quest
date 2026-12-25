import { COMMON_CARDS_BY_ID } from '@/data/commonCards';
import { registerCaseScenario } from '@/data/caseCatalog';
import type { CaseScenario, SkillCard } from '@/types';
import { CASE_00_TUTORIAL_SCENARIO } from './case00_tutorial';
import { CASE_01_SCENARIO } from './case01';
import { CASE_02_SCENARIO } from './case02';
import { CASE_03_SCENARIO } from './case03_retail_forecast';
import { CASE_04_SCENARIO } from './case04_buzzword_corp';
import { CASE_05_SCENARIO } from './case05_land_infra';
import { CASE_06_SCENARIO } from './case06_factory_ops';
import { CASE_07_SCENARIO } from './case07_maritime_logistics';
import { CASE_08_SCENARIO } from './case08_realestate_migration';
import { CASE_09_SCENARIO } from './case09_telecom_billing';
import { CASE_10_SCENARIO } from './case10_agri_grading';
import { CASE_11_SCENARIO } from './case11_knowledge_foundation';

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

export { CASE_08_CARDS, CASE_08_SCENARIO } from './case08_realestate_migration';
export { CASE_09_CARDS, CASE_09_SCENARIO } from './case09_telecom_billing';
export { CASE_10_CARDS, CASE_10_SCENARIO } from './case10_agri_grading';
export { CASE_11_CARDS, CASE_11_SCENARIO } from './case11_knowledge_foundation';

export const SCENARIOS: CaseScenario[] = [
  CASE_00_TUTORIAL_SCENARIO,
  CASE_01_SCENARIO,
  CASE_02_SCENARIO,
  CASE_03_SCENARIO,
  CASE_04_SCENARIO,
  CASE_05_SCENARIO,
  CASE_06_SCENARIO,
  CASE_07_SCENARIO,
  CASE_08_SCENARIO,
  CASE_09_SCENARIO,
  CASE_10_SCENARIO,
  CASE_11_SCENARIO,
];

export const SCENARIOS_BY_ID: Record<string, CaseScenario> = Object.fromEntries(
  SCENARIOS.map((scenario) => {
    registerCaseScenario(scenario);
    return [scenario.id, scenario];
  })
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
 * 指定案件で使えるカード一覧（ADR-0016: レベルによる絞り込みは廃止。案件のカードはすべて持ち込む）。
 * 初期手札／💡ひらめき待機への振り分けは `inspireWhen` の有無で createInitialHearingState が行う。
 */
export function getAvailableScenarioCards(
  scenarioOrId: CaseScenario | string
): SkillCard[] {
  return getScenarioCards(scenarioOrId);
}

/**
 * @deprecated ADR-0016 でレベルによるカード解放を廃止。playerLevel は無視し、案件の全カードを返す。
 * 新規コードは getAvailableScenarioCards を使う。
 */
export function getUnlockedScenarioCards(
  scenarioOrId: CaseScenario | string,
  _playerLevel?: number
): SkillCard[] {
  return getAvailableScenarioCards(scenarioOrId);
}

/**
 * @deprecated ADR-0016 で持ち込みデッキ枠を廃止。baseCapacity は無視し、案件の全カード枚数
 * （＝全カードが収まる枠）を返す。旧呼び出し側（デッキ自動編成・QAスクリプト）の互換用。
 */
export function getScenarioDeckCapacity(
  scenarioOrId: CaseScenario | string,
  _baseCapacity?: number
): number {
  return getAvailableScenarioCards(scenarioOrId).length;
}
