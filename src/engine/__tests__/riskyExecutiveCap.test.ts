import { describe, expect, it } from 'vitest';
import { SCENARIOS } from '@/data';
import {
  buildNemawashiFinalSummary,
  concludeMeeting,
  createInitialNemawashiState,
  getMeetingHand,
  openExecutiveWithoutEvidence,
  playMeetingCardAuto,
  resolveExecutiveChoice,
  resolveMeetingHookForCard,
  resolveStakeholderChoice,
} from '@/engine';
import type { CaseScenario, NemawashiSessionState, PanelRevealState } from '@/types';

const CASES = SCENARIOS.filter((s) => s.nemawashi);

function allUnlocked(sc: CaseScenario): Record<string, PanelRevealState> {
  return Object.fromEntries(sc.panels.map((p) => [p.id, 'unlocked' as PanelRevealState]));
}

function allyAll(sc: CaseScenario, state0: NemawashiSessionState): NemawashiSessionState {
  const cfg = sc.nemawashi!;
  let state = state0;
  const remaining = new Set(cfg.stakeholders.map((s) => s.id));
  while (remaining.size > 0) {
    const ready = [...remaining].filter((id) => {
      const s = cfg.stakeholders.find((x) => x.id === id)!;
      return (s.approaches[0]?.preferredPriorAllyIds ?? []).every((p) => !remaining.has(p));
    });
    const id = (ready[0] ?? [...remaining][0])!;
    remaining.delete(id);
    const target = { kind: 'stakeholder' as const, id };
    for (let i = 0; i < 6 && !state.softenedIds.includes(id); i++) {
      const fit = getMeetingHand(sc, state, target).find(
        (c) => !c.locked && resolveMeetingHookForCard(sc, state, target, c.cardId).fit
      );
      if (!fit) break;
      state = playMeetingCardAuto(state, target, fit.cardId, sc).state;
    }
    const best = cfg.stakeholders.find((s) => s.id === id)!.meeting.choices.find((c) => c.quality === 'best')!;
    state = resolveStakeholderChoice(state, id, best.id, sc).state;
  }
  return state;
}

function answer(sc: CaseScenario, state0: NemawashiSessionState, qid: string, policyId: string) {
  let state = state0;
  const target = { kind: 'executive' as const, id: qid };
  for (let i = 0; i < 2; i++) {
    const fit = getMeetingHand(sc, state, target).find(
      (c) =>
        !c.locked &&
        !(state.executivePlays[qid] ?? []).includes(c.cardId) &&
        resolveMeetingHookForCard(sc, state, target, c.cardId).fit
    );
    if (!fit) break;
    const r = playMeetingCardAuto(state, target, fit.cardId, sc);
    if (r.outcome !== 'hit') break;
    state = r.state;
  }
  state = openExecutiveWithoutEvidence(state, qid, sc);
  return resolveExecutiveChoice(state, qid, policyId, sc);
}

/** Codex #1: 第1問で危険案を選んでも残り2問が最高評価なら「限定試行・B」になっていた。危険案は決裁の上限を下げる */
describe.each(CASES.map((sc) => [sc.id, sc] as const))('危険案を1問でも選ぶと承認にしない (%s)', (_id, sc) => {
  it('第1問だけ危険案、残りは最善でも Bクリアにならない', () => {
    const cfg = sc.nemawashi!;
    let state = allyAll(sc, createInitialNemawashiState(sc, allUnlocked(sc)));
    const qs = [...cfg.executiveQuestions].sort((a, b) => a.order - b.order);
    for (const q of qs) {
      const danger = q.policies.find((p) => p.isDangerous);
      const best = q.policies.find((p) => !p.isDangerous && p.scopeKind === 'full_launch') ?? q.policies.find((p) => !p.isDangerous)!;
      const pick = q.order === 1 && danger ? danger : best;
      state = answer(sc, state, q.id, pick.id).state;
    }
    const summary = buildNemawashiFinalSummary(concludeMeeting(state, sc), sc, null);
    expect(summary.decision).toBe('investigation');
    expect(['S', 'A', 'B']).not.toContain(summary.rank);
    // 振り返りの最優先は「危険な方針を選んだから承認されなかった」
    expect(summary.reflection.headline).toContain('危険な方針');
    expect(summary.reflection.headline).toContain('追加調査止まり');
  });
});
