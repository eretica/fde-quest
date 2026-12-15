import { describe, expect, it } from 'vitest';
import { getScenarioCards, SCENARIOS, validateAllData } from '@/data';
import { CASE_01_SCENARIO } from '@/data/cases/case01';
import { CASE_02_SCENARIO } from '@/data/cases/case02';
import { CASE_03_SCENARIO } from '@/data/cases/case03_retail_forecast';
import { CASE_04_SCENARIO } from '@/data/cases/case04_buzzword_corp';
import {
  applyHearingOutcome,
  buildNemawashiFinalSummary,
  cardHearingEngine,
  createInitialHearingState,
  createInitialNemawashiState,
  evaluateObjection,
  isRepeatedHearingProbe,
  previewHearingQuestion,
} from '@/engine';
import { adaptCoachingToHand } from '@/engine/coachingHand';
import type {
  CaseScenario,
  HearingSessionState,
  NemawashiSessionState,
  PanelRevealState,
  ProposalPlacement,
  SkillCard,
} from '@/types';

/** 各章で指定 grade の案を採用した提案書 */
function placementBy(
  scenario: CaseScenario,
  grades: Record<string, 'best' | 'accepted' | 'risky'>,
  fallback: 'best' | 'accepted' | 'risky' = 'best'
): ProposalPlacement {
  const out: ProposalPlacement = {};
  for (const ch of scenario.proposalChapters) {
    const g = grades[ch.slotId] ?? fallback;
    const opt = ch.options.find((o) => o.grade === g);
    if (opt) out[ch.slotId] = opt.id;
  }
  return out;
}

function proposalCtx(scenario: CaseScenario, placement: ProposalPlacement) {
  return { chapters: scenario.proposalChapters, placement };
}

function objection(scenario: CaseScenario, id: string) {
  const o = scenario.objections.find((x) => x.id === id);
  if (!o) throw new Error(id);
  return o;
}

describe('ADR-0012 反論は採用案を前提に判定する', () => {
  const obj1 = objection(CASE_03_SCENARIO, 'c3_obj1');
  const fullEvidence = ['c3_p_system_mine', 'c3_p_breakthrough'];

  it('全案件の反論に premiseChapters があり、データ検証が通る', () => {
    for (const s of SCENARIOS) {
      for (const o of s.objections) {
        expect(Object.keys(o.premiseChapters ?? {}).length, `${s.id}:${o.id}`).toBeGreaterThan(0);
      }
    }
    expect(validateAllData().errors).toEqual([]);
  });

  it('提案書を渡さなければ従来どおり根拠だけで perfect', () => {
    expect(evaluateObjection(obj1, fullEvidence).outcome).toBe('perfect');
  });

  it('前提の章で best を採用していれば perfect（成功セリフのまま）', () => {
    const res = evaluateObjection(obj1, fullEvidence, proposalCtx(CASE_03_SCENARIO, placementBy(CASE_03_SCENARIO, {})));
    expect(res.outcome).toBe('perfect');
    expect(res.responseDialogue).toBe(obj1.successDialogue);
  });

  it('危険案を採用していれば、根拠が揃っても failed にし、採用案と矛盾する承認台詞を出さない', () => {
    const placement = placementBy(CASE_03_SCENARIO, { integration: 'risky' });
    const risky = CASE_03_SCENARIO.proposalChapters
      .find((c) => c.slotId === 'integration')!
      .options.find((o) => o.grade === 'risky')!;
    const res = evaluateObjection(obj1, fullEvidence, proposalCtx(CASE_03_SCENARIO, placement));
    expect(res.outcome).toBe('failed');
    expect(res.trustDelta).toBe(-Math.abs(obj1.trustPenalty));
    expect(res.responseDialogue).not.toBe(obj1.successDialogue);
    expect(res.responseDialogue).toContain(risky.title);
    expect(res.coachingFeedback).toContain(risky.title);
    expect(res.coachingFeedback).not.toBe(obj1.successCoaching);
  });

  it('根拠が片方だけでも、危険案なら partial ではなく failed', () => {
    const res = evaluateObjection(
      obj1,
      ['c3_p_system_mine', 'c3_p_root'],
      proposalCtx(CASE_03_SCENARIO, placementBy(CASE_03_SCENARIO, { integration: 'risky' }))
    );
    expect(res.outcome).toBe('failed');
  });

  it('best 限定の章で accepted を採用していれば partial（あと一歩）に留める', () => {
    const placement = placementBy(CASE_03_SCENARIO, { integration: 'accepted' });
    const res = evaluateObjection(obj1, fullEvidence, proposalCtx(CASE_03_SCENARIO, placement));
    expect(res.outcome).toBe('partial');
    expect(res.responseDialogue).not.toBe(obj1.successDialogue);
  });

  it('前提の章が未選択なら perfect にしない', () => {
    const placement = placementBy(CASE_03_SCENARIO, {});
    delete placement.integration;
    const res = evaluateObjection(obj1, fullEvidence, proposalCtx(CASE_03_SCENARIO, placement));
    expect(res.outcome).toBe('partial');
  });

  it('前提に無関係な章の危険案では判定が変わらない', () => {
    const o = objection(CASE_02_SCENARIO, 'c2_obj3');
    const placement = placementBy(CASE_02_SCENARIO, { architecture: 'risky' });
    const res = evaluateObjection(o, ['c2_p_past_fail', 'c2_p_kpi_mine'], proposalCtx(CASE_02_SCENARIO, placement));
    expect(res.outcome).toBe('perfect');
  });

  it('全案件: 全章で危険案を選ぶと、どの反論も perfect にならない', () => {
    for (const s of SCENARIOS) {
      const placement = placementBy(s, {}, 'risky');
      for (const o of s.objections) {
        const res = evaluateObjection(o, o.counterPanelIds, proposalCtx(s, placement));
        expect(res.outcome, `${s.id}:${o.id}`).not.toBe('perfect');
      }
    }
  });
});

function cardsOf(scenario: CaseScenario): Record<string, SkillCard> {
  return Object.fromEntries(getScenarioCards(scenario).map((c) => [c.id, c]));
}

/** 指定パネルを確定済みにした状態（証言はすべて表示） */
function hearingWith(
  scenario: CaseScenario,
  panelState: Record<string, PanelRevealState>,
  extra: Partial<HearingSessionState> = {}
): HearingSessionState {
  const deck = getScenarioCards(scenario).map((c) => c.id);
  const base = createInitialHearingState(scenario, deck, { interruptMode: 'none' });
  return {
    ...base,
    trust: 80,
    remainingAp: 10,
    panelStates: { ...base.panelStates, ...panelState },
    visibleStatementIds: scenario.statements.map((s) => s.id),
    pendingInterrupt: null,
    interruptPlan: null,
    ...extra,
  };
}

describe('ADR-0012 確定済みの論点への同じカードの重ね聞き', () => {
  const scenario = CASE_04_SCENARIO;
  const cards = cardsOf(scenario);
  // 「証言が出現」型の反応を持つ、事実追跡なしのターゲットを探す
  const found = scenario.statements
    .flatMap((st) => st.targets.map((t) => ({ st, t })))
    .flatMap(({ st, t }) =>
      Object.entries(t.reactions)
        .filter(([cid, r]) => cid !== 'default_miss' && (r.unlockStatementIds ?? []).length > 0 && cards[cid])
        .map(([cid]) => ({ st, t, cid }))
    )
    .find(({ t }) =>
      Object.values(t.chainReactions ?? {}).every((r) => (r.requiresFactIds ?? []).length === 0)
    );
  if (!found) throw new Error('対象ターゲットが見つかりません');
  const { st, t, cid } = found;
  const card = cards[cid]!;
  const input = { mode: 'card' as const, cardId: cid, statementId: st.id, targetId: t.id };

  it('確定済みパネルに同じカードを重ねると、初回の返答・カットイン・出現コーチングを再生しない', async () => {
    const state = hearingWith(scenario, { [t.panelId]: 'unlocked' }, {
      probedCardIdsByTarget: { [t.id]: [cid] },
    });
    const out = await cardHearingEngine.resolveTurn(state, input, scenario, cards);
    expect(out.isRepeatProbe).toBe(true);
    expect(out.cutInText).toBeUndefined();
    expect(out.newStatementIds).toEqual([]);
    expect(out.panelUpdates).toEqual([]);
    expect(out.clientReply.dialogue).not.toBe(t.reactions[cid]!.dialogue);
    expect(out.clientReply.dialogue).toContain('先ほど');
    expect(out.coachingFeedback).toContain('確定済み');
    expect(out.coachingFeedback).not.toContain('出現');
    expect(isRepeatedHearingProbe(state, scenario, st.id, t.id, card)).toBe(true);
    expect(previewHearingQuestion(state, card, scenario, st.id, t.id).text).toContain('もう一度');
  });

  it('開くはずの証言が出現済みなら、初めてのカードでも「証言が出現」を再生しない', async () => {
    const state = hearingWith(scenario, { [t.panelId]: 'unlocked' });
    const out = await cardHearingEngine.resolveTurn(state, input, scenario, cards);
    expect(out.isRepeatProbe).toBe(true);
    expect(out.coachingFeedback).not.toContain('出現');
  });

  it('確定済みの論点で答えを得たカードは記録され、次の重ね聞きで検知される', async () => {
    const opener = t.reactions[cid]!.unlockStatementIds![0]!;
    const state = hearingWith(scenario, { [t.panelId]: 'unlocked' }, {
      visibleStatementIds: scenario.statements.map((s) => s.id).filter((id) => id !== opener),
    });
    const out = await cardHearingEngine.resolveTurn(state, input, scenario, cards);
    expect(out.isRepeatProbe).toBeFalsy();
    expect(out.newStatementIds).toContain(opener);
    const next = applyHearingOutcome(state, input, out, cards, scenario);
    expect(next.probedCardIdsByTarget?.[t.id]).toContain(cid);
    const again = await cardHearingEngine.resolveTurn(next, input, scenario, cards);
    expect(again.isRepeatProbe).toBe(true);
  });

  it('未確定（輪郭）のパネルでは重ね聞きを止めない（重ね聞きで確定する正規ルート）', async () => {
    const state = hearingWith(scenario, { [t.panelId]: 'hinted' }, {
      probedCardIdsByTarget: { [t.id]: [cid] },
    });
    const out = await cardHearingEngine.resolveTurn(state, input, scenario, cards);
    expect(out.isRepeatProbe).toBeFalsy();
    expect(isRepeatedHearingProbe(state, scenario, st.id, t.id, card)).toBe(false);
  });

  it('CASE-02（case01）: 確定済みの論点に整理・合意形成を重ねても「確定できました」を再生しない', async () => {
    const s = CASE_01_SCENARIO;
    const c = cardsOf(s);
    const st5 = s.statements.find((x) => x.targets.some((tt) => tt.reactions.card_summarize))!;
    const t5 = st5.targets.find((tt) => tt.reactions.card_summarize)!;
    const state = hearingWith(s, { [t5.panelId]: 'unlocked' }, {
      probedCardIdsByTarget: { [t5.id]: ['card_summarize'] },
      resolvedTargetIds: [t5.id],
    });
    const out = await cardHearingEngine.resolveTurn(
      state,
      { mode: 'card', cardId: 'card_summarize', statementId: st5.id, targetId: t5.id },
      s,
      c
    );
    expect(out.isRepeatProbe).toBe(true);
    expect(out.cutInText).toBeUndefined();
    expect(out.coachingFeedback).not.toContain('確定できました');
  });

  it('CASE-04（case03）: 合意済みの提案カード（全体）を重ねても「事実が足りない」と合意を忘れない', async () => {
    const s = CASE_03_SCENARIO;
    const c = cardsOf(s);
    const allUnlocked = Object.fromEntries(s.panels.map((p) => [p.id, 'unlocked' as const]));
    const state = hearingWith(s, allUnlocked, { usedGlobalActionCardIds: ['c03_hitl_mvp'] });
    const out = await cardHearingEngine.resolveTurn(state, { mode: 'card', cardId: 'c03_hitl_mvp' }, s, c);
    expect(out.clientReply.dialogue).toContain('先ほど合意した通り');
    expect(out.coachingFeedback).not.toContain('発掘系カード');
    expect(out.coachingFeedback).toContain('提案へ進もう');
  });

  it('攻略済み（✅）の発言に別のカードを当てても、輪郭時の返答（「まだ未確認」）を再生しない', async () => {
    const s = CASE_01_SCENARIO;
    const c = cardsOf(s);
    const hit = s.statements
      .filter((x) => x.initiallyVisible)
      .flatMap((x) => x.targets.map((tt) => ({ x, tt })))
      .flatMap(({ x, tt }) =>
        Object.entries(tt.reactions)
          .filter(
            ([cid, r]) =>
              c[cid] &&
              r.revealTo === 'hinted' &&
              r.feedbackTag === 'partial' &&
              (r.unlockStatementIds ?? []).length === 0 &&
              (r.additionalPanelUpdates ?? []).length === 0
          )
          .map(([cid]) => ({ x, tt, cid }))
      )[0]!;
    const state = hearingWith(s, { [hit.tt.panelId]: 'unlocked' }, {
      confirmedFactIds: s.statements.flatMap((x) =>
        x.targets.flatMap((tt) => Object.values(tt.reactions).flatMap((r) => r.providesFactIds ?? []))
      ),
    });
    const out = await cardHearingEngine.resolveTurn(
      state,
      { mode: 'card', cardId: hit.cid, statementId: hit.x.id, targetId: hit.tt.id },
      s,
      c
    );
    expect(out.isRepeatProbe).toBe(true);
    expect(out.clientReply.dialogue).not.toBe(hit.tt.reactions[hit.cid]!.dialogue);
  });
});

describe('ADR-0012 コーチングを手札に合わせて言い換える', () => {
  const cards = getScenarioCards(CASE_01_SCENARIO);
  const byName = (name: string) => cards.find((c) => c.name === name)!;
  const volume = byName('数字・頻度を聞く');
  const trace = byName('営業の1日トレース');
  const hand = [volume.id, byName('整理・合意形成').id];

  it('手札にあるカードだけなら変えない', () => {
    const text = '「数字・頻度を聞く」で作業実態を掘ろう！';
    expect(adaptCoachingToHand(text, hand, cards)).toBe(text);
  });

  it('手札にないカードの括弧書きと並列を外す', () => {
    expect(
      adaptCoachingToHand('代わりに「数字・頻度を聞く」（手元にあれば「営業の1日トレース」）で掘ろう！', hand, cards)
    ).toBe('代わりに「数字・頻度を聞く」で掘ろう！');
    expect(
      adaptCoachingToHand('次は「営業の1日トレース」か「数字・頻度を聞く」で確定させよう。', hand, cards)
    ).toBe('次は「数字・頻度を聞く」で確定させよう。');
    expect(
      adaptCoachingToHand('「整理・合意形成」で確定させよう（1手空けて。「営業の1日トレース」も有効）！', hand, cards)
    ).toBe('「整理・合意形成」で確定させよう（1手空けて）！');
  });

  it('名指しが残る文は削り、レベル未解放なら「レベルが上がると」の一文に置き換える', () => {
    const out = adaptCoachingToHand('輪郭が見えました。次は「営業の1日トレース」で確かめよう。', hand, cards);
    expect(out).not.toContain(trace.name);
    expect(out).toContain('輪郭が見えました。');
    expect(out).toContain('レベルが上がって');
  });

  it('全案件: 推奨レベルの自動編成デッキで、手札にないカード名がコーチングに残らない', async () => {
    const { LEVEL_RULES } = await import('@/data/levels');
    const { buildBalancedDeckFromCards } = await import('@/engine');
    const { getUnlockedScenarioCards, getScenarioDeckCapacity } = await import('@/data');
    for (const s of SCENARIOS) {
      const rule = LEVEL_RULES.find((r) => r.level === s.recommendedLevel)!;
      const deck = buildBalancedDeckFromCards(
        getUnlockedScenarioCards(s, s.recommendedLevel),
        getScenarioDeckCapacity(s, rule.deckCapacity)
      );
      const all = getScenarioCards(s);
      const missing = all.filter((c) => !deck.includes(c.id));
      const texts = s.statements.flatMap((st) =>
        st.targets.flatMap((t) =>
          [...Object.values(t.reactions), ...Object.values(t.chainReactions ?? {})].map(
            (r) => r.coachingFeedback ?? ''
          )
        )
      );
      for (const text of texts) {
        const out = adaptCoachingToHand(text, deck, all);
        for (const c of missing) expect(out, `${s.id}: ${text}`).not.toContain(`「${c.name}」`);
      }
    }
  });
});

describe('ADR-0012 根回しの振り返りはレベルで味方にできない相手を勧めない', () => {
  const scenario = CASE_01_SCENARIO;
  const VETERAN = 'c1_nm_veteran';
  const IT = 'c1_nm_it';
  const SALES = 'c1_nm_sales';

  function stateLv1(): NemawashiSessionState {
    const panels: Record<string, PanelRevealState> = Object.fromEntries(
      scenario.panels.map((p) => [p.id, p.id === 'c1_p_field_mine' ? 'hinted' : 'unlocked'])
    );
    const s = createInitialNemawashiState(scenario, panels);
    return {
      ...s,
      stakeholderStates: { [VETERAN]: 'hold', [IT]: 'conditional', [SALES]: 'allied' },
      visitedStakeholderIds: [VETERAN, IT, SALES],
    };
  }

  it('Lv1（本音カード未解放）では「先に味方に」ではなく、レベルが上がると本音を聞けると返す', () => {
    const summary = buildNemawashiFinalSummary(stateLv1(), scenario, null, { playerLevel: 1 });
    expect(summary.reflection.headline).toContain('情シス');
    expect(summary.reflection.betterMove).toContain('レベルが上がると');
    expect(summary.reflection.betterMove).toContain('本音');
    expect(summary.reflection.betterMove).not.toContain('一度で全面協力を得られた');
  });

  it('本音カードが解放済みのレベルなら、従来どおり「先に味方に」と返す', () => {
    const summary = buildNemawashiFinalSummary(stateLv1(), scenario, null, { playerLevel: 2 });
    expect(summary.reflection.betterMove).toContain('先にベテラン営業を味方にしてから訪問すれば');
  });

  it('保留の相手も、レベル未解放なら同じ趣旨で返す', () => {
    const s = stateLv1();
    const summary = buildNemawashiFinalSummary(
      { ...s, stakeholderStates: { ...s.stakeholderStates, [IT]: 'allied' } },
      scenario,
      null,
      { playerLevel: 1 }
    );
    expect(summary.reflection.headline).toContain('ベテラン営業');
    expect(summary.reflection.betterMove).toContain('レベルが上がると');
  });
});

// ---- 地雷回避軸: 危険案を選んだ経路では高得点にしない ----
import { capLandmineAvoidance, DANGEROUS_LANDMINE_AXIS_CAP, nemawashiLandmineAvoidance } from '../landmineAxis';

describe('地雷回避軸の危険案キャップ', () => {
  it('危険案に触れた経路は軸が上限以下、触れていなければそのまま', () => {
    expect(capLandmineAvoidance(100, true)).toBe(DANGEROUS_LANDMINE_AXIS_CAP);
    expect(capLandmineAvoidance(100, true)).toBeLessThanOrEqual(40);
    expect(capLandmineAvoidance(20, true)).toBe(20);
    expect(capLandmineAvoidance(100, false)).toBe(100);
  });

  it('根回し経路: 全員味方でも危険案を採用していれば40以下（全案件の決裁者に危険案が存在する）', () => {
    expect(nemawashiLandmineAvoidance(3, 3, [{ isDangerous: false }, { isDangerous: true }])).toBe(40);
    expect(nemawashiLandmineAvoidance(3, 3, [{ isDangerous: false }])).toBe(100);
    for (const sc of Object.values(SCENARIOS)) {
      if (!sc.nemawashi) continue;
      expect(sc.nemawashi.executiveQuestions.some((q) => q.policies.some((p) => p.isDangerous))).toBe(true);
    }
  });
});
