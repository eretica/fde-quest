import type { LiveMeetingScenario } from '@/types';
import { MEETING_00_HR_ONBOARDING } from './meeting00_hr_onboarding';
import { MEETING_01_UNIV_GRANT_CHECK } from './meeting01_univ_grant_check';
import { MEETING_02_EXEC_BUDGET_APPROVAL } from './meeting02_exec_budget_approval';

export { MEETING_00_HR_ONBOARDING } from './meeting00_hr_onboarding';
export { MEETING_01_UNIV_GRANT_CHECK } from './meeting01_univ_grant_check';
export { MEETING_02_EXEC_BUDGET_APPROVAL } from './meeting02_exec_budget_approval';

/** ステージ順（stage.number 昇順） */
export const LIVE_MEETING_SCENARIOS: LiveMeetingScenario[] = [
  MEETING_00_HR_ONBOARDING,
  MEETING_01_UNIV_GRANT_CHECK,
  MEETING_02_EXEC_BUDGET_APPROVAL,
].sort((a, b) => a.stage.number - b.stage.number);

export function getLiveMeetingScenario(
  id: string
): LiveMeetingScenario | undefined {
  return LIVE_MEETING_SCENARIOS.find((s) => s.id === id);
}

/** 次のステージ（無ければ undefined） */
export function getNextLiveMeetingScenario(
  id: string
): LiveMeetingScenario | undefined {
  const cur = getLiveMeetingScenario(id);
  if (!cur) return undefined;
  return LIVE_MEETING_SCENARIOS.find((s) => s.stage.number > cur.stage.number);
}
