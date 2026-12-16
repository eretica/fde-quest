import { describe, expect, it } from 'vitest';
import { SCENARIOS } from '@/data';
import { CASE_00_TUTORIAL_SCENARIO as sc0 } from '@/data/cases/case00_tutorial';
import { CASE_01_SCENARIO as sc1 } from '@/data/cases/case01';
import { CASE_02_SCENARIO as sc2 } from '@/data/cases/case02';
import {
  buildHearingCarryover,
  buildNemawashiFinalSummary,
  createInitialNemawashiState,
  getActiveStakeholderMeeting,
  getMeetingHand,
  getMeetingStance,
  playCardOnExecutive,
  playMeetingCardAuto,
  previewApprovalPercent,
  resolveMeetingHookForCard,
  resolveStakeholderChoice,
} from '@/engine';
import type {
  CaseScenario,
  HearingCarryover,
  HearingLogEntry,
  HearingSessionState,
  PanelRevealState,
} from '@/types';

/** ADR-0018: 聞き込み結果の仲間集めへの引き継ぎ */

function panels(sc: CaseScenario, locked: string[] = []): Record<string, PanelRevealState> {
  return Object.fromEntries(sc.panels.map((p) => [p.id, locked.includes(p.id) ? 'locked' : 'unlocked']));
}

function allTargetIds(sc: CaseScenario): string[] {
  return sc.statements.flatMap((s) => s.targets.map((t) => t.id));
}

/** 聞き込みを全部攻略して信頼100で終えた引き継ぎ（関係悪化なし） */
function goodCarryover(sc: CaseScenario, strained: string[] = []): HearingCarryover {
  return { trust: 100, maxTrust: 100, resolvedTargetIds: allTargetIds(sc), strainedCharacterIds: strained };
}

function log(speakerId: string, trustDelta: number, turn: number): HearingLogEntry {
  return {
    id: `l${turn}`,
    turn,
    mode: 'card',
    actionLabel: '',
    playerQuestion: '',
    speakerId,
    dialogue: '',
    expression: 'neutral',
    trustDelta,
    apDelta: -1,
    revealedPanelIds: [],
    feedbackTag: trustDelta < 0 ? 'miss' : 'critical',
    coachingFeedback: '',
  };
}

function hearingWith(logs: HearingLogEntry[], extra: Partial<HearingSessionState> = {}): HearingSessionState {
  return {
    trust: 100,
    maxTrust: 100,
    logs,
    resolvedTargetIds: [],
    ...extra,
  } as HearingSessionState;
}

describe('引き継ぎのデータ規約（全案件）', () => {
  const panelIds = (sc: CaseScenario) => new Set(sc.panels.map((p) => p.id));
  const endorsementIds = (sc: CaseScenario) =>
    new Set(sc.nemawashi!.stakeholders.flatMap((s) => s.approaches.flatMap((a) => (a.endorsement ? [a.endorsement.id] : []))));

  for (const sc of SCENARIOS.filter((s) => s.nemawashi)) {
    it(`${sc.id}: 納得済みの相手に差し替えの懸念文があり、語句・根拠が整合している`, () => {
      const withNext = sc.nemawashi!.stakeholders.filter((s) => s.continuity?.nextConcern);
      expect(withNext.length, '全8案件で差し替え懸念文を1人以上').toBeGreaterThan(0);
      for (const s of sc.nemawashi!.stakeholders) {
        const c = s.continuity;
        if (!c) continue;
        for (const id of c.settledHookIds) {
          expect(s.meeting.hooks.map((h) => h.id), `${s.id} settled ${id}`).toContain(id);
        }
        if (c.newMember) {
          expect(sc.characters.some((ch) => ch.id === s.characterId)).toBe(true);
          expect(c.settledHookIds).toEqual([]);
          continue;
        }
        expect(c.nextConcern, `${s.id}: continuity には nextConcern を書く`).toBeDefined();
        const state = createInitialNemawashiState(sc, panels(sc), undefined, goodCarryover(sc));
        const active = getActiveStakeholderMeeting(s, state);
        for (const h of active.hooks) {
          expect(active.statement, `${s.id}/${h.id}`).toContain(h.text);
          expect(h.fitCardIds.length).toBeGreaterThan(0);
          for (const id of h.fitCardIds) {
            expect(panelIds(sc).has(id) || endorsementIds(sc).has(id), `${s.id}/${h.id}: ${id}`).toBe(true);
          }
          expect(h.missReaction.length).toBeGreaterThan(0);
          expect(h.missCoaching.length).toBeGreaterThan(0);
          // 解決済みの語句を、差し替え後に再登場させない
          expect(c.settledHookIds).not.toContain(h.id);
        }
      }
    });
  }
});

describe('引き継ぎなし（旧状態）は従来どおり', () => {
  it('stakeholderEntries を持たず、元の懸念・未軟化から始まる', () => {
    for (const sc of [sc0, sc1, sc2]) {
      const state = createInitialNemawashiState(sc, panels(sc));
      expect(state.stakeholderEntries).toBeUndefined();
      expect(state.softenedIds).toEqual([]);
      for (const s of sc.nemawashi!.stakeholders) {
        expect(getActiveStakeholderMeeting(s, state)).toBe(s.meeting);
      }
    }
  });
});

describe('納得済みの相手は条件付き賛成から始まり、前の話を覚えている', () => {
  it('情シス（CASE-01）: 解決済みの懸念を手放し、次の論点（測り方）から話す', () => {
    const state = createInitialNemawashiState(sc0, panels(sc0), undefined, goodCarryover(sc0));
    const entry = state.stakeholderEntries!.c0_nm_it!;
    expect(entry.initialAttitude).toBe('conditional');
    expect(entry.concernVariant).toBe('next');
    const it0 = sc0.nemawashi!.stakeholders.find((s) => s.id === 'c0_nm_it')!;
    const active = getActiveStakeholderMeeting(it0, state);
    expect(active.statement).toContain('先日お話ししたとおり');
    expect(active.hooks.map((h) => h.id)).toEqual(['c0_mh_it_measure']);
    // 人事総務は聞き込みで本人と話していないので、他人から聞いた事実を本人の合意にしない
    expect(state.stakeholderEntries!.c0_nm_hr!.initialAttitude).toBe('undecided');
    expect(getActiveStakeholderMeeting(sc0.nemawashi!.stakeholders[1]!, state)).toBe(sc0.nemawashi!.stakeholders[1]!.meeting);
  });

  it('解決済みの懸念は、手札・判定・再挑戦のどこにも再登場しない', () => {
    // コールセンター長（CASE-03）: 「部下を減らす話」は解決済み、残るのは誤案内
    let state = createInitialNemawashiState(sc2, panels(sc2), undefined, goodCarryover(sc2));
    const target = { kind: 'stakeholder' as const, id: 'c2_nm_cc' };
    const cc = sc2.nemawashi!.stakeholders.find((s) => s.id === 'c2_nm_cc')!;
    expect(getActiveStakeholderMeeting(cc, state).hooks.map((h) => h.id)).toEqual(['c2_mh_cc_misinfo']);
    // 解決済みの論点にしか刺さらない事実は、もう刺さらない（蒸し返さない）
    const r1 = resolveMeetingHookForCard(sc2, state, target, 'c2_p_politics_mine');
    expect(r1.fit).toBe(false);
    expect(r1.hookId).toBe('c2_mh_cc_misinfo');
    // 刺して3択で条件付き（ok）→ 予備の1手で再挑戦しても、懸念は差し替え後のまま
    const hit = playMeetingCardAuto(state, target, 'c2_p_legal_mine', sc2);
    expect(hit.outcome).toBe('hit');
    const ok = cc.meeting.choices.find((c) => c.quality === 'ok')!;
    state = resolveStakeholderChoice(hit.state, 'c2_nm_cc', ok.id, sc2).state;
    expect(state.stakeholderStates.c2_nm_cc).toBe('conditional');
    expect(getActiveStakeholderMeeting(cc, state).hooks.map((h) => h.id)).toEqual(['c2_mh_cc_misinfo']);
    const hand = getMeetingHand(sc2, state, target).map((c) => c.cardId);
    expect(hand).toContain('c2_p_legal_mine');
    expect(state.stakeholderEntries!.c2_nm_cc!.settledHookIds).toEqual(['c2_mh_cc_headcount']);
  });

  it('全懸念が解決済みなら、新しい懸念を足さず協力条件の3択から始める（営業部長・CASE-02）', () => {
    const state = createInitialNemawashiState(sc1, panels(sc1), undefined, goodCarryover(sc1));
    expect(state.stakeholderEntries!.c1_nm_sales!.directToChoice).toBe(true);
    expect(state.softenedIds).toContain('c1_nm_sales');
    expect(getMeetingHand(sc1, state, { kind: 'stakeholder', id: 'c1_nm_sales' })).toEqual([]);
    const sales = sc1.nemawashi!.stakeholders.find((s) => s.id === 'c1_nm_sales')!;
    // 却下（bad）されても、予備の1手があれば3択からやり直せる。予備がなければ打ち切る
    const bad = sales.meeting.choices.find((c) => c.quality === 'bad')!;
    const held = resolveStakeholderChoice(state, 'c1_nm_sales', bad.id, sc1);
    expect(held.status).toBe('hold');
    expect(held.state.softenedIds).toContain('c1_nm_sales');
    const best = sales.meeting.choices.find((c) => c.quality === 'best')!;
    const retried = resolveStakeholderChoice(held.state, 'c1_nm_sales', best.id, sc1);
    expect(retried.status).toBe('allied');
    expect(retried.state.spareActionsLeft).toBe(0);
    const heldNoSpare = resolveStakeholderChoice({ ...state, spareActionsLeft: 0 }, 'c1_nm_sales', bad.id, sc1);
    expect(heldNoSpare.state.softenedIds).not.toContain('c1_nm_sales');
  });

  it('初期の条件付き賛成だけでは、味方数・お墨付き・合意・助け舟は増えない', () => {
    const plain = createInitialNemawashiState(sc1, panels(sc1));
    const carried = createInitialNemawashiState(sc1, panels(sc1), undefined, goodCarryover(sc1));
    expect(carried.stakeholderStates).toEqual(plain.stakeholderStates);
    expect(carried.visitedStakeholderIds).toEqual([]);
    expect(carried.endorsements).toEqual([]);
    expect(carried.agreements).toEqual([]);
    expect(previewApprovalPercent(carried, sc1)).toBe(previewApprovalPercent(plain, sc1));
    expect(buildNemawashiFinalSummary(carried, sc1, null).alliedCount).toBe(0);
    // 決裁の横槍・助け舟は正式な協力で判定する（条件付き賛成の営業部長も、相談していなければ助け舟は出ない）
    expect(getMeetingStance(carried, 'c1_nm_sales')).toBe('oppose');
    const q = sc1.nemawashi!.executiveQuestions.find((x) => x.meeting.blockerStakeholderId === 'c1_nm_sales')!;
    const fit = q.meeting.hooks[0]!.fitCardIds.find((id) => carried.panelStates[id] === 'unlocked')!;
    const play = playCardOnExecutive(carried, q.id, q.meeting.hooks[0]!.id, fit, sc1);
    expect(play.assist).toBeUndefined();
  });
});

describe('人物別の関係（聞き込みで信頼を落とした相手）', () => {
  it('信頼を落とした相手は、全体の信頼が100でも反対のまま・元の懸念のまま', () => {
    const state = createInitialNemawashiState(sc1, panels(sc1), undefined, goodCarryover(sc1, ['c1_sales_mgr']));
    expect(state.stakeholderEntries!.c1_nm_sales!.initialAttitude).toBe('oppose');
    expect(state.stakeholderEntries!.c1_nm_sales!.concernVariant).toBe('original');
    expect(state.softenedIds).not.toContain('c1_nm_sales');
    const sales = sc1.nemawashi!.stakeholders.find((s) => s.id === 'c1_nm_sales')!;
    expect(getActiveStakeholderMeeting(sales, state)).toBe(sales.meeting);
  });

  it('別人の信頼回復や全体の信頼上昇では、関係悪化は消えない', () => {
    const hearing = hearingWith([log('c1_sales_mgr', -20, 1), log('c1_it_staff', 10, 2), log('c1_it_staff', 10, 3)]);
    expect(buildHearingCarryover(hearing).strainedCharacterIds).toEqual(['c1_sales_mgr']);
  });

  it('同じ相手への好反応で修復される。割り込みでの信頼低下も人物別に数える', () => {
    expect(buildHearingCarryover(hearingWith([log('c1_sales_mgr', -20, 1), log('c1_sales_mgr', 3, 2)])).strainedCharacterIds).toEqual([]);
    const withInterrupt = hearingWith([log('c1_sales_mgr', 5, 1)], {
      interruptTrustLog: [{ turn: 1, speakerId: 'c1_sales_mgr', trustDelta: -10 }],
    });
    expect(buildHearingCarryover(withInterrupt).strainedCharacterIds).toEqual(['c1_sales_mgr']);
  });

  it('関連パネルが未確定・信頼が低いと、条件付き賛成にはならない（信頼が低いと反対、関係が良好なら未判断）', () => {
    const low = createInitialNemawashiState(sc1, panels(sc1), undefined, { ...goodCarryover(sc1), trust: 40 });
    expect(low.stakeholderEntries!.c1_nm_sales!.initialAttitude).toBe('oppose');
    expect(low.stakeholderEntries!.c1_nm_sales!.opposeReason).toContain('信頼がまだ低く');
    const missing = createInitialNemawashiState(sc1, panels(sc1, ['c1_p_metric']), undefined, goodCarryover(sc1));
    expect(missing.stakeholderEntries!.c1_nm_sales!.initialAttitude).toBe('undecided');
  });

  it('反対で始まる相手には、聞き込みのどのやり取りで食い違ったかの理由を1行で持たせる', () => {
    const l = { ...log('c1_sales_mgr', -8, 1), targetPhrase: '成果の数字' };
    const carry = buildHearingCarryover(hearingWith([l], { resolvedTargetIds: allTargetIds(sc1) }));
    expect(carry.strainPhrases).toEqual({ c1_sales_mgr: '成果の数字' });
    const state = createInitialNemawashiState(sc1, panels(sc1), undefined, carry);
    const entry = state.stakeholderEntries!.c1_nm_sales!;
    expect(entry.initialAttitude).toBe('oppose');
    expect(entry.opposeReason).toContain('『成果の数字』');
    expect(entry.opposeReason).toContain('佐藤');
    // 反対でない相手には理由を付けない
    expect(state.stakeholderEntries!.c1_nm_it!.opposeReason).toBeUndefined();
  });
});

describe('ADR-0018 追補: 再プレイテストの引き継ぎ・表示の修正', () => {
  const sc6 = SCENARIOS.find((s) => s.id === 'case06_factory_ops')!;

  it('佐藤型: 依頼主が信頼100で関係良好なら、必要パネル（P-02）が未確定でも反対ではなく未判断で始まる', () => {
    const state = createInitialNemawashiState(sc1, panels(sc1, ['c1_p_metric']), undefined, goodCarryover(sc1));
    const entry = state.stakeholderEntries!.c1_nm_sales!;
    expect(entry.initialAttitude).toBe('undecided');
    expect(entry.opposeReason).toBeUndefined();
    expect(entry.concernVariant).toBe('original');
    // 決裁の横槍判定は正式な協力のまま（表示だけ未判断）
    expect(getMeetingStance(state, 'c1_nm_sales')).toBe('oppose');
  });

  it('早見型: 本人の論点を別人の補足発言側で確定させても、本人の返答で出た事実が確定していれば認識合わせ済み', () => {
    // 早見室長の発言（c6_t1〜t4）のターゲットは攻略していない。補足発言側（工場長・設備課長）のターゲットだけ攻略
    const others = sc6.statements.filter((s) => s.speakerId !== 'c6_hayami').flatMap((s) => s.targets.map((t) => t.id));
    const base = { trust: 100, maxTrust: 100, resolvedTargetIds: others, strainedCharacterIds: [] };
    const without = createInitialNemawashiState(sc6, panels(sc6), undefined, base);
    expect(without.stakeholderEntries!.c6_nm_hayami!.initialAttitude).toBe('undecided');
    // 早見室長が予算枠を答えていた（返答で予算のパネルが出た）→ そのパネルが確定していれば認識合わせ済み
    const answered = { ...log('c6_hayami', 6, 1), revealedPanelIds: ['c6_p_budget'] };
    const carry = buildHearingCarryover(hearingWith([answered], { resolvedTargetIds: others }));
    expect(carry.revealedPanelIdsBySpeaker).toEqual({ c6_hayami: ['c6_p_budget'] });
    const withAnswer = createInitialNemawashiState(sc6, panels(sc6), undefined, carry);
    const entry = withAnswer.stakeholderEntries!.c6_nm_hayami!;
    expect(entry.initialAttitude).toBe('conditional');
    expect(entry.concernVariant).toBe('next');
    // 予算パネルが未確定（手がかりだけ）なら、認識合わせとはみなさない
    const hinted = createInitialNemawashiState(sc6, panels(sc6, ['c6_p_budget']), undefined, carry);
    expect(hinted.stakeholderEntries!.c6_nm_hayami!.initialAttitude).toBe('undecided');
  });

  it('答えられない懸念: 残る懸念に答える事実が手札にないときは、外れても応答精度を減点しない', () => {
    // 佐藤部長（CASE-02）: 成功指標（P-02）を聞けていない。「何から手を付ければ」には真因で答えられる
    let state = createInitialNemawashiState(sc1, panels(sc1, ['c1_p_metric']), undefined, goodCarryover(sc1));
    const target = { kind: 'stakeholder' as const, id: 'c1_nm_sales' };
    // 答えられる懸念が残っている間の外れは、従来どおり減点
    const wrongFirst = playMeetingCardAuto(state, target, 'c1_p_budget', sc1);
    expect(wrongFirst.outcome).toBe('miss');
    expect(wrongFirst.unanswerable).toBeUndefined();
    expect(wrongFirst.state.stakeholderMisses).toHaveLength(1);
    // 真因で1つ目に答えると、残るのは答えようのない「成果の数字」だけ
    const hit = playMeetingCardAuto(state, target, 'c1_p_root', sc1);
    expect(hit.outcome).toBe('hit');
    state = hit.state;
    const miss = playMeetingCardAuto(state, target, 'c1_p_budget', sc1);
    expect(miss.outcome).toBe('miss');
    expect(miss.unanswerable).toBe(true);
    expect(miss.accuracyPenaltyDelta).toBe(0);
    expect(miss.state.stakeholderMisses ?? []).toHaveLength(0);
  });

  it('空ラベルを出さない: 「覚えています」は本人の返答で出て確定した、手放した懸念の事実だけ', () => {
    for (const sc of SCENARIOS.filter((s) => s.nemawashi)) {
      // 誰の返答で何が出たか分からない（引き継ぎに記録なし）なら、覚えている表示は出さない
      const state = createInitialNemawashiState(sc, panels(sc), undefined, goodCarryover(sc));
      for (const s of sc.nemawashi!.stakeholders) {
        expect(state.stakeholderEntries![s.id]!.recalledPanelIds, `${sc.id}/${s.id}`).toBeUndefined();
      }
      // 全員がすべてを話したことにしても、手放す懸念のない相手（settledHookIds が空）には出さない
      const everyone = Object.fromEntries(sc.characters.map((c) => [c.id, sc.panels.map((p) => p.id)]));
      const told = createInitialNemawashiState(sc, panels(sc), undefined, {
        ...goodCarryover(sc),
        revealedPanelIdsBySpeaker: everyone,
      });
      for (const s of sc.nemawashi!.stakeholders) {
        const recalled = told.stakeholderEntries![s.id]!.recalledPanelIds ?? [];
        const settled = s.continuity?.settledHookIds ?? [];
        const entry = told.stakeholderEntries![s.id]!;
        if (settled.length === 0 || entry.initialAttitude !== 'conditional') {
          expect(recalled, `${sc.id}/${s.id}`).toEqual([]);
          continue;
        }
        const fits = new Set(s.meeting.hooks.filter((h) => settled.includes(h.id)).flatMap((h) => h.fitCardIds));
        for (const id of recalled) {
          expect(fits.has(id), `${sc.id}/${s.id}: ${id}`).toBe(true);
          expect(sc.nemawashi!.cardFaces[id]?.headline, `${sc.id}/${id} の見出し`).toBeTruthy();
        }
      }
    }
    // 本人が話していない事実は出さない（CASE-03 渡辺: 真因は本人が話した／地雷は DX室長から聞いた）
    const cc = createInitialNemawashiState(sc2, panels(sc2), undefined, {
      ...goodCarryover(sc2),
      revealedPanelIdsBySpeaker: { c2_cc_mgr: ['c2_p_root'], c2_dx_lead: ['c2_p_politics_mine'] },
    });
    expect(cc.stakeholderEntries!.c2_nm_cc!.recalledPanelIds).toEqual(['c2_p_root']);
  });

  it('横槍役を持たない味方（CASE-03 法務・CASE-08 現地代理店）も、決裁で助け舟を出す', () => {
    const c7 = SCENARIOS.find((s) => s.id === 'case07_maritime_logistics')!;
    for (const [sc, legalId, blockerId] of [
      [sc2, 'c2_nm_legal', 'c2_nm_dx'],
      [c7, 'c7_nm_agent', 'c7_nm_ops'],
    ] as const) {
      const q = sc.nemawashi!.executiveQuestions.find((x) =>
        (x.meeting.secondStrike.backupAssists ?? []).some((b) => b.stakeholderId === legalId)
      )!;
      expect(q.meeting.blockerStakeholderId).toBe(blockerId);
      const base = createInitialNemawashiState(sc, panels(sc));
      const state = {
        ...base,
        stakeholderStates: { ...base.stakeholderStates, [legalId]: 'allied' as const, [blockerId]: 'conditional' as const },
      };
      const hook = q.meeting.hooks[0]!;
      const fit = hook.fitCardIds.find((id) => state.panelStates[id] === 'unlocked')!;
      const play = playCardOnExecutive(state, q.id, hook.id, fit, sc);
      expect(play.assist?.stakeholderId).toBe(legalId);
      expect(play.state.assistedBy[q.id]).toBe(legalId);
      // 横槍役が反対（未相談）のままなら、代わりの助け舟は出さない（横槍を優先）
      const opposed = { ...state, stakeholderStates: { ...state.stakeholderStates, [blockerId]: 'unvisited' as const } };
      expect(playCardOnExecutive(opposed, q.id, hook.id, fit, sc).assist).toBeUndefined();
    }
  });
});

describe('新メンバー（既存人物では約束できない合意権限）', () => {
  it('CASE-03 法務・CASE-08 現地代理店は未判断から始まり、懸念は1つ', () => {
    const c7 = SCENARIOS.find((s) => s.id === 'case07_maritime_logistics')!;
    for (const [sc, id] of [
      [sc2, 'c2_nm_legal'],
      [c7, 'c7_nm_agent'],
    ] as const) {
      const state = createInitialNemawashiState(sc, panels(sc), undefined, goodCarryover(sc));
      expect(state.stakeholderEntries![id]!.initialAttitude).toBe('undecided');
      const s = sc.nemawashi!.stakeholders.find((x) => x.id === id)!;
      expect(s.meeting.hooks).toHaveLength(1);
      expect(sc.nemawashi!.stakeholders.length).toBeLessThanOrEqual(4);
    }
  });
});
