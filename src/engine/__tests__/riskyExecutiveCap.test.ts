import { describe, expect, it } from 'vitest';
import { SCENARIOS } from '@/data';
import {
  buildNemawashiFinalSummary,
  collectRiskBurnouts,
  concludeMeeting,
  createInitialNemawashiState,
  getMeetingHand,
  openExecutiveWithoutEvidence,
  playMeetingCardAuto,
  resolveExecutiveChoice,
  resolveMeetingHookForCard,
  resolveRiskProfile,
  resolveRiskRecheck,
  resolveStakeholderChoice,
} from '@/engine';
import type {
  CaseScenario,
  ExecutivePolicyOption,
  NemawashiSessionState,
  PanelRevealState,
  RiskRecheckChoiceId,
} from '@/types';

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

/** 第1問だけ危険案、残りは最善で答えた状態（再確認は未回答） */
function firstDangerState(sc: CaseScenario, panels: Record<string, PanelRevealState>): NemawashiSessionState {
  const cfg = sc.nemawashi!;
  let state = allyAll(sc, createInitialNemawashiState(sc, panels));
  const qs = [...cfg.executiveQuestions].sort((a, b) => a.order - b.order);
  for (const q of qs) {
    const danger = q.policies.find((p) => p.isDangerous);
    const best = q.policies.find((p) => !p.isDangerous && p.scopeKind === 'full_launch') ?? q.policies.find((p) => !p.isDangerous)!;
    const pick = q.order === 1 && danger ? danger : best;
    state = answer(sc, state, q.id, pick.id).state;
    // 危険な方針は再確認待ちになる。テストでは最後にまとめて答える
    if (q.order === 1 && danger) expect(state.pendingRiskRecheckId).toBe(q.id);
  }
  return state;
}

function firstQuestion(sc: CaseScenario) {
  return [...sc.nemawashi!.executiveQuestions].sort((a, b) => a.order - b.order)[0]!;
}

function recheck(sc: CaseScenario, state: NemawashiSessionState, choice: RiskRecheckChoiceId) {
  const r = resolveRiskRecheck(state, firstQuestion(sc).id, choice, sc);
  expect(r.state.pendingRiskRecheckId).toBeUndefined();
  return buildNemawashiFinalSummary(concludeMeeting(r.state, sc), sc, null);
}

/** 根拠パネル（safeguard）だけを未取得にした盤面（掘り下げ不足の再現） */
function withoutSafeguards(sc: CaseScenario): Record<string, PanelRevealState> {
  const q = firstQuestion(sc);
  const danger = q.policies.find((p) => p.isDangerous)!;
  const profile = resolveRiskProfile(sc, q, danger);
  const panels = allUnlocked(sc);
  for (const id of profile.safeguardPanelIds) panels[id] = 'locked';
  return panels;
}

/** Codex #1 ＋ ADR-0009 追補: 危険案は決裁の上限を下げ、再確認の答え方と掘り下げで「炎上／軽減／回避」が分かれる */
describe.each(CASES.map((sc) => [sc.id, sc] as const))('危険案の再確認 (%s)', (_id, sc) => {
  it('再確認に答えないまま決裁を仰ぐと、押し通したものとして炎上し保留（C以下）', () => {
    const state = firstDangerState(sc, allUnlocked(sc));
    const concluded = concludeMeeting(state, sc);
    const summary = buildNemawashiFinalSummary(concluded, sc, null);
    expect(summary.decision).toBe('hold');
    expect(['S', 'A', 'B']).not.toContain(summary.rank);
    expect(summary.riskAftermaths).toHaveLength(1);
    expect(summary.riskAftermaths[0]!.outcome).toBe('burned');
    expect(summary.riskAftermaths[0]!.aftermathText.length).toBeGreaterThan(20);
    expect(summary.reflection.headline).toContain('押し通し');
    expect(summary.reflection.headline).toContain('ヶ月後');
    expect(collectRiskBurnouts(concluded, sc)).toHaveLength(1);
  });

  it('根拠を聞き込みで押さえていれば、立ち止まって回避できる（それでも追加調査止まり・C以下）', () => {
    const summary = recheck(sc, firstDangerState(sc, allUnlocked(sc)), 'pause');
    expect(summary.decision).toBe('investigation');
    expect(['S', 'A', 'B']).not.toContain(summary.rank);
    const view = summary.riskAftermaths[0]!;
    expect(view.outcome).toBe('avoided');
    expect(view.heldEvidenceTitles.length).toBeGreaterThan(0);
    expect(summary.reflection.headline).toContain('回避');
    // 効いた証言（手札の見出し）が振り返りの見出しに出る
    const heldId = view.heldEvidencePanelIds[0]!;
    expect(summary.reflection.headline).toContain(sc.nemawashi!.cardFaces[heldId]?.headline ?? view.heldEvidenceTitles[0]!);
  });

  it('根拠を押さえていて条件を付ければ、炎上を小さく抑える（軽減）', () => {
    const summary = recheck(sc, firstDangerState(sc, allUnlocked(sc)), 'conditions');
    expect(summary.decision).toBe('investigation');
    expect(['S', 'A', 'B']).not.toContain(summary.rank);
    expect(summary.riskAftermaths[0]!.outcome).toBe('mitigated');
  });

  it('根拠を押さえていても「このまま進める」なら炎上する', () => {
    const summary = recheck(sc, firstDangerState(sc, allUnlocked(sc)), 'proceed');
    expect(summary.decision).toBe('hold');
    expect(summary.riskAftermaths[0]!.outcome).toBe('burned');
    expect(summary.reflection.betterMove).toContain('立ち止ま');
  });

  it('掘り下げ不足（根拠が未取得）なら、条件を付けても、照合不明のまま強行しても炎上する', () => {
    for (const choice of ['force', 'conditions'] as const) {
      const base = firstDangerState(sc, withoutSafeguards(sc));
      // 照合（pause）は未取得だと勝手に強行せず再選択待ちになる。強行を選んだときだけ炎上する（P0-1）
      const state = choice === 'force' ? resolveRiskRecheck(base, firstQuestion(sc).id, 'pause', sc).state : base;
      const summary = recheck(sc, state, choice);
      expect(summary.decision).toBe('hold');
      expect(['S', 'A', 'B']).not.toContain(summary.rank);
      const view = summary.riskAftermaths[0]!;
      expect(view.outcome).toBe('burned');
      expect(view.heldEvidenceTitles).toHaveLength(0);
      expect(view.missingEvidenceTitles.length).toBeGreaterThan(0);
      expect(summary.reflection.betterMove).toContain('掘り下げ');
    }
  });

  it('回避 > 軽減 > 炎上 の順にスコアが高い', () => {
    const base = firstDangerState(sc, allUnlocked(sc));
    const avoided = recheck(sc, base, 'pause').score;
    const mitigated = recheck(sc, base, 'conditions').score;
    const burned = recheck(sc, base, 'proceed').score;
    expect(avoided).toBeGreaterThan(mitigated);
    expect(mitigated).toBeGreaterThan(burned);
  });

  it('掘り下げ不足で照合しても、延期を選べば炎上せず追加調査止まり（C 以下）', () => {
    const base = firstDangerState(sc, withoutSafeguards(sc));
    const unverified = resolveRiskRecheck(base, firstQuestion(sc).id, 'pause', sc);
    expect(unverified.needsDecision).toBe(true);
    const summary = recheck(sc, unverified.state, 'defer');
    expect(summary.riskAftermaths[0]!.outcome).toBe('avoided');
    expect(summary.decision).toBe('investigation');
    expect(['S', 'A', 'B']).not.toContain(summary.rank);
  });

  it('再確認は1回だけ', () => {
    const state = firstDangerState(sc, allUnlocked(sc));
    const once = resolveRiskRecheck(state, firstQuestion(sc).id, 'pause', sc).state;
    expect(() => resolveRiskRecheck(once, firstQuestion(sc).id, 'proceed', sc)).toThrow();
  });

  it('全ての危険な方針に、案件固有の帰結文と実在する根拠パネルがある', () => {
    const panelIds = new Set(sc.panels.map((p) => p.id));
    for (const q of sc.nemawashi!.executiveQuestions) {
      for (const p of q.policies.filter((x) => x.isDangerous)) {
        const rc = p.riskCheck;
        expect(rc, `${p.id} に riskCheck がない`).toBeDefined();
        if (rc?.burnoutIfId) expect(sc.burnoutIfs.some((b) => b.id === rc.burnoutIfId)).toBe(true);
        expect(Boolean(rc?.burnoutIfId || rc?.aftermath)).toBe(true);
        const profile = resolveRiskProfile(sc, q, p);
        expect(profile.safeguardPanelIds.length).toBeGreaterThan(0);
        for (const id of profile.safeguardPanelIds) expect(panelIds.has(id)).toBe(true);
        // 旧提案書ビルダー固有の言い回し（章）が帰結文に残っていない
        expect(profile.story).not.toContain('別の章');
      }
    }
  });
});

describe('riskCheck 未定義でも汎用の推定・汎用文で動く', () => {
  it('危険な方針から riskCheck を外しても、根拠パネルと帰結文が得られる', () => {
    const sc = CASES[0]!;
    const q = firstQuestion(sc);
    const danger = q.policies.find((p) => p.isDangerous)!;
    const bare: ExecutivePolicyOption = { ...danger, riskCheck: undefined };
    const profile = resolveRiskProfile(sc, q, bare);
    expect(profile.safeguardPanelIds.length).toBeGreaterThan(0);
    expect(profile.story.length).toBeGreaterThan(20);
    const noBurn = resolveRiskProfile({ ...sc, burnoutIfs: [] }, q, bare);
    expect(noBurn.story).toContain(danger.label);
    expect(noBurn.lesson).toBe(danger.coaching);
  });
});
