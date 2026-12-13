import type { LiveMeetingScenario } from '@/types';
import { MEETING_00_HR_ONBOARDING } from './meeting00_hr_onboarding';

export { MEETING_00_HR_ONBOARDING } from './meeting00_hr_onboarding';

export const LIVE_MEETING_SCENARIOS: LiveMeetingScenario[] = [
  MEETING_00_HR_ONBOARDING,
];

export function getLiveMeetingScenario(
  id: string
): LiveMeetingScenario | undefined {
  return LIVE_MEETING_SCENARIOS.find((s) => s.id === id);
}
