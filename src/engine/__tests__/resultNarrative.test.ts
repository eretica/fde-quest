import { describe, expect, it } from 'vitest';
import { SCENARIOS } from '@/data';
import {
  agreementsForResult,
  buildDebriefReport,
  buildMeetingStumbles,
  buildNemawashiFinalSummary,
  buildResultNarrative,
  concludeMeeting,
  createInitialNemawashiState,
  defaultBetterMove,
  getMeetingHand,
  noStumbleMessage,
  openExecutiveWithoutEvidence,
  playMeetingCardAuto,
  resolveExecutiveChoice,
  resolveMeetingHookForCard,
  resolveRiskProfile,
  resolveRiskRecheck,
  resolveStakeholderChoice,
  riskRecheckLabel,
} from '@/engine';
import { nemawashiLandmineAvoidance } from '@/engine/landmineAxis';
import type {
  CaseScenario,
  EvaluationResult,
  HearingSessionState,
  NemawashiDecision,
  NemawashiSessionState,
  PanelRevealState,
  RiskAftermathView,
  RiskRecheckChoiceId,
  RiskRecheckOutcome,
} from '@/types';

/**
 * リザルト文言の整合（決定論）。
 * パターン = ランク(S/A/B/C/F) × 決裁 × 危険な方針の帰結(なし/回避/軽減/炎上) × 予備の1手 × つまずきの有無。
 */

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
  return resolveExecutiveChoice(state, qid, policyId, sc).state;
}

const firstQuestion = (sc: CaseScenario) =>
  [...sc.nemawashi!.executiveQuestions].sort((a, b) => a.order - b.order)[0]!;

function playAll(sc: CaseScenario, panels: Record<string, PanelRevealState>, dangerFirst: boolean) {
  let state = allyAll(sc, createInitialNemawashiState(sc, panels));
  for (const q of [...sc.nemawashi!.executiveQuestions].sort((a, b) => a.order - b.order)) {
    const danger = q.policies.find((p) => p.isDangerous);
    const best =
      q.policies.find((p) => !p.isDangerous && p.scopeKind === 'full_launch') ?? q.policies.find((p) => !p.isDangerous)!;
    state = answer(sc, state, q.id, dangerFirst && q.order === 1 && danger ? danger.id : best.id);
  }
  return state;
}

function withoutSafeguards(sc: CaseScenario): Record<string, PanelRevealState> {
  const q = firstQuestion(sc);
  const danger = q.policies.find((p) => p.isDangerous)!;
  const panels = allUnlocked(sc);
  for (const id of resolveRiskProfile(sc, q, danger).safeguardPanelIds) panels[id] = 'locked';
  return panels;
}

function finish(sc: CaseScenario, state: NemawashiSessionState) {
  const concluded = concludeMeeting(state, sc);
  const summary = buildNemawashiFinalSummary(concluded, sc, null);
  const narrative = buildResultNarrative(summary);
  const stumbles = buildMeetingStumbles(concluded, sc, {
    decision: summary.decision,
    missCount: summary.responseAccuracy.missCount,
    missPenalty: summary.responseAccuracy.penalty,
  });
  const landmine = nemawashiLandmineAvoidance(
    summary.alliedCount,
    sc.nemawashi!.stakeholders.length,
    concluded.executiveResults
  );
  return { concluded, summary, narrative, stumbles, landmine };
}

/** 画面に出す文言を1本の文字列にまとめる（「含まない」検査用） */
function visibleText(r: ReturnType<typeof finish>): string {
  const n = r.narrative;
  return [
    n.stampLabel,
    n.stampComment,
    n.rankLabel,
    n.rankComment,
    n.verdict ?? '',
    r.summary.reflection.headline,
    r.summary.reflection.betterMove,
    ...r.stumbles.flatMap((s) => [s.headline, s.whatHappened, s.betterMove]),
    r.stumbles.length === 0 ? noStumbleMessage(r.summary) : '',
  ].join('\n');
}

describe.each(CASES.map((sc) => [sc.id, sc] as const))('リザルト文言の整合 (%s)', (_id, sc) => {
  const hasDanger = firstQuestion(sc).policies.some((p) => p.isDangerous);

  it('最善経路: 予備の1手を使っていなければ「温存」と言わず、S/Aなら「ミスなし」が出せる', () => {
    const r = finish(sc, playAll(sc, allUnlocked(sc), false));
    expect(r.concluded.logs.some((l) => l.usedSpareAction)).toBe(false);
    expect(visibleText(r)).not.toContain('温存');
    expect(r.narrative.stampLabel).not.toContain('凍結');
    if (r.summary.rank === 'S' || r.summary.rank === 'A') {
      expect(r.stumbles).toHaveLength(0);
      expect(noStumbleMessage(r.summary)).toContain('ミスや取りこぼしなし');
    }
  });

  it.runIf(hasDanger)('炎上（このまま進める）: 凍結のスタンプ・称号、つまずきに炎上、ミスなし・保留・条件付きの前進は出さない', () => {
    const r = finish(sc, playAll(sc, allUnlocked(sc), true));
    expect(r.narrative.risk).toBe('burned');
    expect(r.narrative.stampLabel).toBe('🔥 凍結');
    expect(r.narrative.rankLabel).toContain('凍結');
    const text = visibleText(r);
    for (const ng of ['ミスなし', '取りこぼしなし', '🔴 保留', '条件付きの前進', '追加調査止まり。未確認']) {
      expect(text).not.toContain(ng);
    }
    expect(r.stumbles[0]!.headline).toContain('押し通した');
    expect(r.stumbles[0]!.whatHappened).toContain('炎上');
    // 合意書: 炎上した条項は撤回、全体に未発効の注記
    const sheet = agreementsForResult(r.summary.agreements, r.summary.riskAftermaths);
    expect(sheet.notice).toContain('発効していません');
    expect(sheet.agreements.filter((a) => a.sourceId === firstQuestion(sc).id).every((a) => a.revoked)).toBe(true);
  });

  it.runIf(hasDanger)('回避・軽減・炎上で称号と地雷回避力が分かれる（ランクはいずれもC以下）', () => {
    const base = playAll(sc, allUnlocked(sc), true);
    const qid = firstQuestion(sc).id;
    const by = (choice: RiskRecheckChoiceId, state = base) => finish(sc, resolveRiskRecheck(state, qid, choice, sc).state);
    const avoided = by('pause');
    const mitigated = by('conditions');
    const burned = by('proceed');
    expect([avoided, mitigated, burned].map((r) => r.narrative.risk)).toEqual(['avoided', 'mitigated', 'burned']);
    const labels = new Set([avoided, mitigated, burned].map((r) => r.narrative.rankLabel));
    expect(labels.size).toBe(3);
    for (const r of [avoided, mitigated, burned]) {
      expect(['S', 'A', 'B']).not.toContain(r.summary.rank);
      expect(visibleText(r)).not.toContain('ミスなし');
      expect(visibleText(r)).not.toContain('温存');
    }
    expect(avoided.landmine).toBeGreaterThan(mitigated.landmine);
    expect(mitigated.landmine).toBeGreaterThan(burned.landmine);
    expect(avoided.summary.score).toBeGreaterThan(burned.summary.score);
    expect(avoided.narrative.stampLabel).not.toContain('凍結');
    expect(avoided.stumbles[0]!.headline).toContain('立ち止まって取り下げ');
  });

  it.runIf(hasDanger)('掘り下げ不足で照合しても自動強行せず、未確認のまま強行を選んだときだけ炎上（ラベルは「未確認のまま強行した」）', () => {
    const state = playAll(sc, withoutSafeguards(sc), true);
    const unverified = resolveRiskRecheck(state, firstQuestion(sc).id, 'pause', sc);
    expect(unverified.needsDecision).toBe(true);
    expect(unverified.playerLine).not.toContain('このまま進めさせてください');
    const out = resolveRiskRecheck(unverified.state, firstQuestion(sc).id, 'force', sc);
    expect(out.result.riskRecheck!.outcome).toBe('burned');
    expect(riskRecheckLabel(out.result.riskRecheck!)).toBe('未確認のまま強行した');
    const r = finish(sc, out.state);
    expect(r.summary.reflection.headline).toContain('強行');
    expect(r.stumbles[0]!.headline).toContain('強行');
  });

  it.runIf(hasDanger)('掘り下げ不足で照合 → 延期を選べば、炎上せず「未確認のため延期」で決着する', () => {
    const state = playAll(sc, withoutSafeguards(sc), true);
    const unverified = resolveRiskRecheck(state, firstQuestion(sc).id, 'pause', sc);
    const out = resolveRiskRecheck(unverified.state, firstQuestion(sc).id, 'defer', sc);
    expect(out.result.riskRecheck!.outcome).toBe('avoided');
    expect(riskRecheckLabel(out.result.riskRecheck!)).toBe('未確認のため延期を申し出た');
  });
});

describe('結果パターン一覧（S/A/B/C/F × 決裁 × 危険な方針の帰結）', () => {
  const view = (outcome: RiskRecheckOutcome, choiceId: RiskRecheckChoiceId): RiskAftermathView => ({
    choiceId,
    outcome,
    monthsLater: 4,
    title: 't',
    aftermathText: 'a',
    lesson: 'l',
    heldEvidencePanelIds: [],
    safeguardPanelIds: [],
    questionId: 'q1',
    questionOrder: 1,
    policyLabel: '危険な方針',
    heldEvidenceTitles: [],
    missingEvidenceTitles: [],
  });
  const decisions: NemawashiDecision[] = ['approved', 'limited_pilot', 'investigation', 'hold'];
  const risks: Array<[RiskRecheckOutcome | 'none', RiskRecheckChoiceId]> = [
    ['none', 'proceed'],
    ['avoided', 'pause'],
    ['mitigated', 'conditions'],
    ['burned', 'proceed'],
    ['burned', 'pause'],
    ['burned', 'conditions'],
  ];
  const patterns = decisions.flatMap((decision) =>
    ['S', 'A', 'B', 'C', 'F'].flatMap((rank) =>
      risks.map(([risk, choice]) => ({
        decision,
        rank,
        riskAftermaths: risk === 'none' ? [] : [view(risk, choice)],
      }))
    )
  );

  it.each(patterns.map((p) => [`${p.decision}/${p.rank}/${p.riskAftermaths[0]?.outcome ?? 'none'}/${p.riskAftermaths[0]?.choiceId ?? '-'}`, p] as const))(
    '%s',
    (_k, p) => {
      const n = buildResultNarrative(p);
      const empty = noStumbleMessage(p);
      const all = [n.stampLabel, n.stampComment, n.rankLabel, n.rankComment, n.verdict ?? '', empty].join('\n');
      const risk = p.riskAftermaths[0]?.outcome ?? 'none';
      if (risk === 'burned') {
        expect(n.stampLabel).toContain('凍結');
        expect(n.rankLabel).toContain('凍結');
        expect(all).not.toContain('ミス');
        expect(all).not.toContain('保留');
        if (p.riskAftermaths[0]!.choiceId !== 'proceed') expect(all).not.toContain('押し通した');
      } else {
        expect(n.stampLabel).not.toContain('凍結');
        expect(n.verdict).toBeUndefined();
      }
      // 「ミスなし」は危険な方針を出していない S/A だけ
      expect(empty.includes('ミス')).toBe(risk === 'none' && (p.rank === 'S' || p.rank === 'A'));
      // 保留以外で「保留」、追加調査以外で「追加調査止まり」と言わない
      if (p.decision !== 'hold') expect(n.rankLabel + n.rankComment).not.toContain('保留');
      if (p.decision !== 'investigation' && risk === 'none') expect(n.rankComment).not.toContain('追加調査止まり');
      expect(n.rankLabel.length).toBeGreaterThan(0);
      expect(n.rankComment.length).toBeGreaterThan(0);
    }
  );

  it('「より良い一手」の既定文: 予備の1手を使っていないときは「温存」「予備」を含まない', () => {
    for (const perfect of [true, false]) {
      expect(defaultBetterMove({ usedSpareAction: false, perfect })).not.toMatch(/温存|予備/);
    }
    expect(defaultBetterMove({ usedSpareAction: true, perfect: false })).toContain('予備の1手');
    // 外れ（懸念に刺さらないカード）があれば「文句なし」とは言わない
    const withMiss = defaultBetterMove({ usedSpareAction: false, perfect: true, missCount: 3 });
    expect(withMiss).not.toContain('文句なし');
    expect(withMiss).toContain('3回');
  });
});

describe('聞き込みのつまずき欄', () => {
  const sc = CASES[0]!;
  const fakeResult = (rank: string) =>
    ({ unlockedPanelIds: [], rank }) as unknown as EvaluationResult;

  it('輪郭止まりのパネル見出しに主語（パネル名）があり、内部語 hinted・コードを出さない', () => {
    const hearing = {
      panelStates: Object.fromEntries(sc.panels.map((p) => [p.id, 'hinted'])),
      logs: [],
    } as unknown as HearingSessionState;
    const report = buildDebriefReport(sc, hearing, fakeResult('B'), {});
    const hinted = report.stumblePoints.filter((s) => s.kind === 'left_hinted');
    expect(hinted.length).toBeGreaterThan(0);
    for (const s of hinted) {
      expect(s.headline).not.toMatch(/^が/);
      expect(s.headline).not.toMatch(/hinted|\[/);
      expect(s.headline.startsWith('「') || s.headline.startsWith('『')).toBe(true);
    }
  });

  it('見出しの信頼の増減と本文の数値が食い違わない（尋問疲れの減点が加点と相殺された場合）', () => {
    const hearing = {
      panelStates: {},
      logs: [
        {
          turn: 3,
          actionLabel: '数字・頻度を聞く',
          trustDelta: -4,
          feedbackTag: 'miss',
          revealedPanelIds: [],
          coachingFeedback:
            '良い確認。 【同じ質問の繰り返し】同じ発言に同じ「数字を聞く」系の確認を続けると、詰問されていると感じて信頼が下がります（信頼-8）。',
        },
      ],
    } as unknown as HearingSessionState;
    const pt = buildDebriefReport(sc, hearing, fakeResult('B'), {}).stumblePoints[0]!;
    expect(pt.headline).toContain('信頼 -4');
    expect(pt.whatHappened).toContain('このターンの信頼は-4');
    expect(pt.whatHappened).not.toContain('（信頼-8）');
  });

  it('Sランクでも廃止済みの「完全モデルルートを開放」を言わない', () => {
    const report = buildDebriefReport(sc, null, fakeResult('S'), {});
    expect(report.summaryHeadline).not.toContain('モデルルート');
  });
});
