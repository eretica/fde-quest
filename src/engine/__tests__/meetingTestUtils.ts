import { listMeetingCardIds, playCardOnStakeholder } from '../nemawashiEngine';
import type { CaseScenario, MeetingPlayResult, NemawashiSessionState } from '@/types';

/**
 * 部長にカードを出し、語句が2つ以上ある相手なら残りの語句にも手持ちの刺さるカードを順に出して軟化させる。
 * 最初の1枚の結果が hit でなければ、その結果をそのまま返す。
 */
export function softenStakeholder(
  state: NemawashiSessionState,
  stakeholderId: string,
  hookId: string,
  cardId: string,
  scenario: CaseScenario
): MeetingPlayResult {
  let play = playCardOnStakeholder(state, stakeholderId, hookId, cardId, scenario);
  const hooks = scenario.nemawashi!.stakeholders.find((s) => s.id === stakeholderId)!.meeting.hooks;
  let guard = 0;
  while (play.outcome === 'hit' && play.partial && guard++ < hooks.length) {
    const nextHookId = play.remainingHookIds![0]!;
    const owned = listMeetingCardIds(play.state, scenario);
    const fit = hooks.find((h) => h.id === nextHookId)!.fitCardIds.find((id) => owned.includes(id));
    if (!fit) return play;
    play = playCardOnStakeholder(play.state, stakeholderId, nextHookId, fit, scenario);
  }
  return play;
}
