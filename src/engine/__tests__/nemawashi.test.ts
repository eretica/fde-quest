import { describe, expect, it } from 'vitest';
import { CASE_01_SCENARIO as scenario } from '@/data/cases/case01';
import {
  answerExecutiveQuestion,
  buildNemawashiFinalSummary,
  createInitialNemawashiState,
  recoverPanelInNemawashi,
  visitStakeholder,
} from '@/engine';
import type { NemawashiSessionState, PanelRevealState } from '@/types';

const VETERAN = 'c1_nm_veteran';
const IT = 'c1_nm_it';
const SALES = 'c1_nm_sales';

const APPROACH: Record<string, string> = {
  [VETERAN]: 'c1_nm_veteran_respect',
  [IT]: 'c1_nm_it_scope',
  [SALES]: 'c1_nm_sales_focus',
};

function panelStates(locked: string[] = [], all = true): Record<string, PanelRevealState> {
  return Object.fromEntries(
    scenario.panels.map((p) => [p.id, !all || locked.includes(p.id) ? 'locked' : 'unlocked'])
  );
}

/** 提示可能な全パネルを添えて訪問する */
function visit(state: NemawashiSessionState, id: string) {
  const unlocked = Object.keys(state.panelStates).filter((k) => state.panelStates[k] === 'unlocked');
  return visitStakeholder(state, id, APPROACH[id] ?? '', unlocked, scenario);
}

function answerBest(state: NemawashiSessionState) {
  const plan: Array<[string, string, string[]]> = [
    ['c1_eq1', 'c1_eq1_best', ['c1_p_root', 'c1_en_veteran']],
    ['c1_eq2', 'c1_eq2_best', ['c1_p_data_mine', 'c1_en_it']],
    ['c1_eq3', 'c1_eq3_best', ['c1_p_budget', 'c1_en_sales']],
  ];
  let s = state;
  const results = [];
  for (const [q, p, ev] of plan) {
    const out = answerExecutiveQuestion(s, q, p, ev, scenario);
    s = out.state;
    results.push(out.result);
  }
  return { state: s, results };
}

describe('根回し＆社長ボス戦エンジン (case01)', () => {
  it('経路1: ベテラン→情シス→営業部長の順で全員allied、合体コンボ3回で承認＆Sランク', () => {
    let state = createInitialNemawashiState(scenario, panelStates());
    expect(state.spareActionsLeft).toBe(1);
    expect(Object.values(state.stakeholderStates)).toEqual(['unvisited', 'unvisited', 'unvisited']);

    for (const id of [VETERAN, IT, SALES]) {
      const r = visit(state, id);
      expect(r.ok).toBe(true);
      expect(r.status).toBe('allied');
      state = r.state;
    }
    expect(state.spareActionsLeft).toBe(1);
    expect(state.endorsements.every((e) => !e.conditional)).toBe(true);
    expect(state.endorsements).toHaveLength(3);

    const { state: done, results } = answerBest(state);
    expect(results.every((r) => r.comboTriggered && r.grade === 'perfect')).toBe(true);
    expect(results[0]?.dialogue).toContain('お墨付き合体');

    const summary = buildNemawashiFinalSummary(done, scenario, null);
    expect(summary.decision).toBe('approved');
    expect(summary.rank).toBe('S');
    expect(summary.score).toBe(100);
    expect(summary.alliedCount).toBe(3);
    expect(summary.transferQuiz.choices.filter((c) => c.isCorrect)).toHaveLength(1);
  });

  it('経路2: 情シス先はconditional→ベテランを味方に→予備1手で情シス再訪してallied', () => {
    let state = createInitialNemawashiState(scenario, panelStates());

    const first = visit(state, IT);
    expect(first.status).toBe('conditional');
    expect(first.dialogue).toContain('現場の運用合意が先');
    expect(first.missingAllyIds).toEqual([VETERAN]);
    expect(first.state.spareActionsLeft).toBe(1);
    expect(first.state.endorsements[0]?.conditional).toBe(true);
    state = first.state;

    state = visit(state, VETERAN).state;
    expect(state.stakeholderStates[VETERAN]).toBe('allied');
    expect(state.spareActionsLeft).toBe(1);

    const revisit = visit(state, IT);
    expect(revisit.ok).toBe(true);
    expect(revisit.status).toBe('allied');
    expect(revisit.state.spareActionsLeft).toBe(0);
    const itEndorsements = revisit.state.endorsements.filter((e) => e.endorsementId === 'c1_en_it');
    expect(itEndorsements).toEqual([
      { endorsementId: 'c1_en_it', stakeholderId: IT, conditional: false },
    ]);

    // 予備手が尽きたので、これ以上の再訪はできない
    const again = visit(revisit.state, SALES);
    expect(again.status).toBe('allied');
    expect(visit(again.state, SALES).ok).toBe(false);
  });

  it('経路3: パネル1枚欠けでも予備1手の追加確認で1枚だけ回収できる（2枚目は不可）', () => {
    let state = createInitialNemawashiState(scenario, panelStates(['c1_p_budget', 'c1_p_security']));
    expect(state.panelStates.c1_p_budget).toBe('locked');

    const rec = recoverPanelInNemawashi(state, SALES, scenario);
    expect(rec.ok).toBe(true);
    expect(rec.state.panelStates.c1_p_budget).toBe('unlocked');
    expect(rec.state.recoveredPanelIds).toEqual(['c1_p_budget']);
    expect(rec.state.spareActionsLeft).toBe(0);
    state = rec.state;

    const second = recoverPanelInNemawashi(state, IT, scenario);
    expect(second.ok).toBe(false);
    expect(second.state).toBe(state);
    expect(state.panelStates.c1_p_security).toBe('locked');

    // 回収したパネルは社長への根拠として使える
    const out = answerExecutiveQuestion(state, 'c1_eq3', 'c1_eq3_best', ['c1_p_budget'], scenario);
    expect(out.result.grade).toBe('good');
    expect(out.result.comboTriggered).toBe(false);
  });

  it('経路4: 仲間ゼロ＆パネル不足でも追加調査合意で詰まらずinvestigationに到達', () => {
    let state = createInitialNemawashiState(scenario, panelStates([], false));
    const hold = visit(state, VETERAN);
    expect(hold.status).toBe('hold');
    expect(hold.missingPanelIds).toEqual(['c1_p_field_mine']);
    expect(hold.coaching).toContain('足りなかった根拠');
    expect(hold.state.spareActionsLeft).toBe(1);
    state = hold.state;
    expect(state.endorsements).toHaveLength(0);

    const picks = [
      ['c1_eq1', 'c1_eq1_investigate'],
      ['c1_eq2', 'c1_eq2_pilot'],
      ['c1_eq3', 'c1_eq3_investigate'],
    ];
    for (const [q = '', p = ''] of picks) {
      const out = answerExecutiveQuestion(state, q, p, [], scenario);
      expect(out.result.grade).toBe('conditional_pass');
      state = out.state;
    }
    const summary = buildNemawashiFinalSummary(state, scenario, null);
    expect(summary.decision).toBe('investigation');
    expect(summary.rank).not.toBe('F');
    expect(summary.reflection.headline.length).toBeGreaterThan(0);
  });

  it('危険案は根拠が揃っていても失敗し、根拠3枚以上と回答済みの再回答は拒否される', () => {
    const state = createInitialNemawashiState(scenario, panelStates());
    const danger = answerExecutiveQuestion(state, 'c1_eq1', 'c1_eq1_danger', ['c1_p_root'], scenario);
    expect(danger.result.grade).toBe('fail');
    expect(danger.result.isDangerous).toBe(true);
    expect(() =>
      answerExecutiveQuestion(state, 'c1_eq1', 'c1_eq1_best', ['c1_p_root', 'c1_p_metric', 'c1_p_budget'], scenario)
    ).toThrow(RangeError);
    expect(() =>
      answerExecutiveQuestion(danger.state, 'c1_eq1', 'c1_eq1_best', ['c1_p_root'], scenario)
    ).toThrow();
  });

  it('必要パネル不足のhold訪問は予備手を使わず、再訪は予備手を1消費する', () => {
    const state = createInitialNemawashiState(scenario, panelStates(['c1_p_metric']));
    const hold = visit(state, SALES);
    expect(hold.status).toBe('hold');
    expect(hold.missingPanelIds).toEqual(['c1_p_metric']);
    expect(hold.state.spareActionsLeft).toBe(1);
    expect(hold.state.endorsements).toHaveLength(0);

    const again = visit(hold.state, SALES);
    expect(again.status).toBe('hold');
    expect(again.state.spareActionsLeft).toBe(0);
  });
});
