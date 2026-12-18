import { describe, expect, it } from 'vitest';
import { MEETING_00_HR_ONBOARDING as S1 } from '@/data/liveMeetings/meeting00_hr_onboarding';
import { MEETING_01_UNIV_GRANT_CHECK as S2 } from '@/data/liveMeetings/meeting01_univ_grant_check';
import {
  buildLeadWhenLost as buildTutorialLead,
  createInitialLiveMeetingState,
  getWrapUpLead,
  isConfusedUtterance as isTutorialConfusedUtterance,
} from '../liveMeetingDirector';

const TUTORIAL_WRAP_UP_LEAD = getWrapUpLead(S1);

describe('チュートリアルの担当者主導（ステージ1のみ）', () => {
  it('迷い・困りの発話では、担当者から話題を決めて主導する', () => {
    const st = createInitialLiveMeetingState(S1);
    const lead = buildTutorialLead(st, S1, 'うーん、何から聞けばいいか分からなくて……');
    expect(lead).toMatch(/お話ししますね|しませんか/);
  });
  it('普通の質問では出さない', () => {
    const st = createInitialLiveMeetingState(S1);
    expect(buildTutorialLead(st, S1, '問い合わせは月に何件ですか？')).toBeNull();
    expect(isTutorialConfusedUtterance('予算は？')).toBe(false);
  });
  it('話題が出尽くしたら「決めませんか」と締めに誘う', () => {
    const st = { ...createInitialLiveMeetingState(S1), revealedFactIds: S1.facts.map((f) => f.id) };
    expect(buildTutorialLead(st, S1, 'どうしよう、迷います')).toBe(TUTORIAL_WRAP_UP_LEAD);
  });
  it('ステージ2以降（非チュートリアル）では主導しない', () => {
    const st = createInitialLiveMeetingState(S2);
    expect(buildTutorialLead(st, S2, 'うーん、何から聞けばいいか分からない')).toBeNull();
  });
});
