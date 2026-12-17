import { describe, expect, it } from 'vitest';
import { CASE_00_TUTORIAL_SCENARIO } from '@/data/cases/case00_tutorial';
import { CASE_01_SCENARIO } from '@/data/cases/case01';
import {
  createInitialNemawashiState,
  getMeetingHand,
  getRecommendedMeetingCards,
  listMeetingCardIds,
  playCardOnExecutive,
  playCardOnStakeholder,
  playMeetingCardAuto,
  resolveMeetingHookForCard,
} from '@/engine';
import type { CaseScenario, MeetingTarget, PanelRevealState } from '@/types';

/** ADR-0014: 語句選択を廃止し、手札から直接1枚出す。判定と状態遷移は従来の語句指定版と同じであること */
const CASES: CaseScenario[] = [CASE_00_TUTORIAL_SCENARIO, CASE_01_SCENARIO];

function panels(sc: CaseScenario, locked: string[] = []): Record<string, PanelRevealState> {
  return Object.fromEntries(sc.panels.map((p) => [p.id, locked.includes(p.id) ? 'locked' : 'unlocked']));
}

function targetsOf(sc: CaseScenario) {
  const cfg = sc.nemawashi!;
  return [
    ...cfg.stakeholders.map((s) => ({ target: { kind: 'stakeholder', id: s.id } as MeetingTarget, meeting: s.meeting })),
    ...cfg.executiveQuestions.map((q) => ({ target: { kind: 'executive', id: q.id } as MeetingTarget, meeting: q.meeting })),
  ];
}

describe.each(CASES.map((sc) => [sc.id, sc] as const))('語句選択なしの手札と自動判定 (%s)', (_id, sc) => {
  it('手札は全語句の候補の和集合で、決定的・重複なし・各語句に刺さる手持ちを含む', () => {
    const state = createInitialNemawashiState(sc, panels(sc));
    for (const { target, meeting } of targetsOf(sc)) {
      const hand = getMeetingHand(sc, state, target);
      const ids = hand.map((c) => c.cardId);
      expect(new Set(ids).size).toBe(ids.length);
      expect(getMeetingHand(sc, state, target)).toEqual(hand);
      const union = new Set(
        meeting.hooks.flatMap((h) => getRecommendedMeetingCards(sc, state, target, h.id).map((c) => c.cardId))
      );
      expect(new Set(ids)).toEqual(union);
      // 関係する候補だけ（所持カードを全部並べない）
      expect(ids.length).toBeLessThanOrEqual(6);
      for (const h of meeting.hooks) {
        expect(hand.some((c) => !c.locked && h.fitCardIds.includes(c.cardId))).toBe(true);
      }
      // 刺さるカードだけにならない（ダミーが混ざる）
      const fits = new Set(meeting.hooks.flatMap((h) => h.fitCardIds));
      expect(hand.some((c) => !c.locked && !fits.has(c.cardId))).toBe(true);
    }
  });

  it('自動判定の結果は、語句を明示した従来の入口と完全に一致する（hit はどれかの語句に刺さるとき）', () => {
    const state = createInitialNemawashiState(sc, panels(sc));
    for (const { target, meeting } of targetsOf(sc)) {
      for (const cand of getMeetingHand(sc, state, target).filter((c) => !c.locked)) {
        const auto = playMeetingCardAuto(state, target, cand.cardId, sc);
        const { hookId, fit } = resolveMeetingHookForCard(sc, state, target, cand.cardId);
        const legacy =
          target.kind === 'stakeholder'
            ? playCardOnStakeholder(state, target.id, hookId, cand.cardId, sc)
            : playCardOnExecutive(state, target.id, hookId, cand.cardId, sc);
        expect(auto).toEqual(legacy);
        const fitsAny = meeting.hooks.some((h) => h.fitCardIds.includes(cand.cardId));
        expect(fit).toBe(fitsAny);
        if (auto.outcome !== 'rejected') expect(auto.outcome).toBe(fitsAny ? 'hit' : 'miss');
        if (auto.outcome === 'miss') {
          // ズレたときは、そのカードを候補に出していた語句の返しとコーチングを使う
          const hook = meeting.hooks.find((h) => h.id === hookId)!;
          expect(auto.reaction).toContain(hook.missReaction);
          // ADR-0019: 余裕を使った1回目はズレだけ示し、核心の解説（missCoaching）は決着後の振り返りに回す
          if (auto.tension?.consumed) expect(auto.coaching).toContain(hook.text.replace(/「/g, '『').replace(/」/g, '』'));
          else expect(auto.coaching).toContain(hook.missCoaching);
          expect(auto.feedbackKind).toBe('mismatch');
          expect(
            getRecommendedMeetingCards(sc, state, target, hookId).some((c) => c.cardId === cand.cardId)
          ).toBe(true);
        }
      }
    }
  });

  it('決裁者へ2枚目を重ねると、まだ刺さっていない語句が優先される', () => {
    const state = createInitialNemawashiState(sc, panels(sc));
    for (const q of sc.nemawashi!.executiveQuestions) {
      const target: MeetingTarget = { kind: 'executive', id: q.id };
      const owned = new Set(listMeetingCardIds(state, sc));
      const first = q.meeting.hooks[0]!.fitCardIds.find((id) => owned.has(id));
      if (!first) continue;
      const p1 = playMeetingCardAuto(state, target, first, sc);
      expect(p1.outcome).toBe('hit');
      const hit = p1.state.hitHookIds[q.id] ?? [];
      const other = q.meeting.hooks.find(
        (h) => !hit.includes(h.id) && h.fitCardIds.some((id) => owned.has(id) && id !== first)
      );
      if (!other) continue;
      const second = other.fitCardIds.find((id) => owned.has(id) && id !== first)!;
      const resolved = resolveMeetingHookForCard(sc, p1.state, target, second).hookId;
      const fitting = q.meeting.hooks.filter((h) => h.fitCardIds.includes(second));
      if (fitting.some((h) => !hit.includes(h.id))) expect(hit).not.toContain(resolved);
    }
  });
});
