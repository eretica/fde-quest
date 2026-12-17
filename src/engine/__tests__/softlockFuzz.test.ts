/**
 * 詰み（進行不能）の回帰: 全案件で、仲間集め→決裁→最終決裁を固定シードのランダム操作で通す。
 * 押せる操作は NemawashiScreen の表示条件（cardsLocked / stageClosed / 根拠なしカード / 3択 / 念押し）を写したもの。
 * - 押せる操作がエンジンで拒否されない・例外を出さない
 * - 未決着の相手／懸念には、押せる操作（予備の1手を含む）が必ず1つ以上ある
 * - 「次の一手」「自動送り」に従うだけで最終決裁まで届く（同じ状態に留まり続けない）
 * 開始状態: 通常／聞き込みを飛ばした（全事実未確定・引き継ぎ空）／予備の1手0。外し多め・危険案多めの方針も混ぜる。
 */
import { describe, expect, it } from 'vitest';
import { SCENARIOS } from '@/data/cases';
import {
  buildNemawashiFinalSummary,
  concludeMeeting,
  createInitialNemawashiState,
  getMeetingHand,
  isTopicClosed,
  MAX_EXECUTIVE_EVIDENCE,
  playMeetingCardAuto,
  recoverPanelInNemawashi,
  resolveExecutiveChoice,
  resolveMeetingHookForCard,
  resolveRiskRecheck,
  resolveStakeholderChoice,
  RISK_RECHECK_OPTIONS,
  speakWithoutEvidence,
} from '@/engine';
import type { CaseScenario, NemawashiSessionState, PanelRevealState } from '@/types';

function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Act = { label: string; fit?: boolean; miss?: boolean; danger?: boolean; run: (s: NemawashiSessionState) => { state: NemawashiSessionState; rejected?: string } };

function stakeholderFinished(st: NemawashiSessionState, id: string): boolean {
  if (st.stakeholderStates[id] === 'allied' || isTopicClosed(st, id)) return true;
  if (st.softenedIds.includes(id)) return false;
  return st.visitedStakeholderIds.includes(id) && st.spareActionsLeft < 1;
}
const concernSettled = (st: NemawashiSessionState, id: string) =>
  st.executiveResults.some((r) => r.questionId === id) && st.pendingRiskRecheckId !== id;

function cardActs(sc: CaseScenario, st: NemawashiSessionState, kind: 'stakeholder' | 'executive', id: string, played: string[]): Act[] {
  const target = { kind, id };
  return getMeetingHand(sc, st, target)
    .filter((c) => !c.locked && !played.includes(c.cardId))
    .map((c) => {
      const fit = resolveMeetingHookForCard(sc, st, target, c.cardId).fit;
      return {
        label: `card ${id} ${c.cardId}`,
        fit,
        miss: !fit,
        run: (s) => {
          const r = playMeetingCardAuto(s, target, c.cardId, sc);
          return r.outcome === 'rejected' ? { state: s, rejected: r.reaction } : { state: r.state };
        },
      };
    });
}

/** 仲間集めの相手ごとの押せる操作（予備の1手＝追加確認を含む） */
function stakeholderActs(sc: CaseScenario, st: NemawashiSessionState, id: string): Act[] {
  const visited = st.visitedStakeholderIds.includes(id);
  const softened = st.softenedIds.includes(id);
  const stageClosed = st.stakeholderStates[id] === 'allied' || isTopicClosed(st, id) || (visited && st.spareActionsLeft < 1 && !softened);
  const out: Act[] = [];
  if (!stageClosed && !softened) {
    out.push(...cardActs(sc, st, 'stakeholder', id, []));
    if (!visited) {
      out.push({
        label: `noEvidence ${id}`,
        run: (s) => {
          const r = speakWithoutEvidence(s, { kind: 'stakeholder', id }, sc);
          return r.ok ? { state: r.state } : { state: s, rejected: r.rejectedReason };
        },
      });
    }
  }
  if (softened && !stageClosed) {
    const sh = sc.nemawashi!.stakeholders.find((x) => x.id === id)!;
    for (const c of sh.meeting.choices) {
      out.push({
        label: `choice ${id} ${c.quality}`,
        run: (s) => {
          const r = resolveStakeholderChoice(s, id, c.id, sc);
          return r.ok ? { state: r.state } : { state: s, rejected: r.rejectedReason };
        },
      });
    }
  }
  if (st.spareActionsLeft > 0) {
    for (const x of sc.nemawashi!.stakeholders) {
      if (st.panelStates[x.recovery.panelId] === 'unlocked' || isTopicClosed(st, x.id)) continue;
      out.push({
        label: `recover ${x.id}`,
        run: (s) => {
          const r = recoverPanelInNemawashi(s, x.id, sc);
          return r.ok ? { state: r.state } : { state: s, rejected: r.rejectedReason };
        },
      });
    }
  }
  return out;
}

function executiveActs(sc: CaseScenario, st: NemawashiSessionState, id: string): Act[] {
  const q = sc.nemawashi!.executiveQuestions.find((x) => x.id === id)!;
  const resolved = st.executiveResults.some((r) => r.questionId === id);
  const softened = st.softenedIds.includes(id);
  const played = st.executivePlays[id] ?? [];
  const out: Act[] = [];
  const canCard = !resolved && (!softened || played.length < MAX_EXECUTIVE_EVIDENCE);
  if (canCard) out.push(...cardActs(sc, st, 'executive', id, played));
  if (!resolved && !softened) {
    out.push({
      label: `noEvidence ${id}`,
      run: (s) => {
        const r = speakWithoutEvidence(s, { kind: 'executive', id }, sc);
        return r.ok ? { state: r.state } : { state: s, rejected: r.rejectedReason };
      },
    });
  }
  if (softened && !resolved) {
    for (const p of q.policies) {
      out.push({ label: `policy ${id} ${p.id}`, danger: Boolean(p.isDangerous), run: (s) => ({ state: resolveExecutiveChoice(s, id, p.id, sc).state }) });
    }
  }
  if (st.pendingRiskRecheckId === id) {
    for (const o of RISK_RECHECK_OPTIONS) out.push({ label: `recheck ${id} ${o.id}`, run: (s) => ({ state: resolveRiskRecheck(s, id, o.id, sc).state }) });
  }
  return out;
}

const keyOf = (st: NemawashiSessionState) => JSON.stringify({ ...st, logs: st.logs.length });

type Start = 'normal' | 'skipHearing' | 'noSpare';

function play(sc: CaseScenario, start: Start, seed: number, missBias: number): { rank: string; problems: string[] } {
  const r = rng(seed);
  const config = sc.nemawashi!;
  const problems: string[] = [];
  const panels = Object.fromEntries(
    sc.panels.map((p) => [p.id, (start === 'skipHearing' ? 'locked' : r() < 0.6 ? 'unlocked' : 'locked') as PanelRevealState])
  );
  let st = createInitialNemawashiState(sc, panels);
  if (start === 'noSpare') st = { ...st, spareActionsLeft: 0 };
  const choose = (acts: Act[]): Act => {
    const danger = acts.filter((a) => a.danger);
    if (danger.length && r() < 0.3) return danger[Math.floor(r() * danger.length)]!;
    const pool = r() < missBias ? acts.filter((a) => a.miss) : acts.filter((a) => !a.miss);
    const list = pool.length ? pool : acts;
    return list[Math.floor(r() * list.length)]!;
  };
  const runPhase = (ids: string[], settled: (id: string) => boolean, actsOf: (id: string) => Act[], phase: string) => {
    const seen = new Map<string, number>();
    for (let step = 0; step < 200; step++) {
      for (const id of ids) {
        if (!settled(id) && actsOf(id).length === 0) problems.push(`${phase}:${id} 未決着なのに押せる操作が0`);
      }
      // 誘導: 念押し待ち → 未決着の先頭
      const focus = (phase === 'boss' ? st.pendingRiskRecheckId : undefined) ?? ids.find((id) => !settled(id) && actsOf(id).some((a) => !a.label.startsWith('recover')));
      if (!focus) return;
      const acts = actsOf(focus).filter((a) => !a.label.startsWith('recover') || r() < 0.2);
      const k = keyOf(st);
      const c = (seen.get(k) ?? 0) + 1;
      seen.set(k, c);
      let a = choose(acts.length ? acts : actsOf(focus));
      if (c > 3) {
        // 同じ状態を繰り返したら、状態が変わる操作を選ぶ（無ければ詰み）
        const changing = actsOf(focus).filter((x) => keyOf(x.run(st).state) !== k);
        if (changing.length === 0) {
          // 再挑戦中に答えようがない相手は、一覧から別の相手へ移れる（ここでは次へ進む）
          if (phase === 'allies' && st.visitedStakeholderIds.includes(focus)) return;
          problems.push(`${phase}:${focus} どの操作でも状態が変わらない`);
          return;
        }
        a = changing[Math.floor(r() * changing.length)]!;
      }
      const res = a.run(st);
      if (res.rejected) problems.push(`${a.label} が拒否された: ${res.rejected}`);
      st = res.state;
    }
    problems.push(`${phase}: 200手で決着しない`);
  };
  runPhase(config.stakeholders.map((s) => s.id), (id) => stakeholderFinished(st, id) || (st.visitedStakeholderIds.includes(id) && !st.softenedIds.includes(id)), (id) => stakeholderActs(sc, st, id), 'allies');
  runPhase(config.executiveQuestions.map((q) => q.id), (id) => concernSettled(st, id), (id) => executiveActs(sc, st, id), 'boss');
  if (st.pendingRiskRecheckId) problems.push('念押し待ちのまま最終決裁');
  const summary = buildNemawashiFinalSummary(concludeMeeting(st, sc), sc, null);
  if (!['S', 'A', 'B', 'C', 'F'].includes(summary.rank) || !Number.isFinite(summary.score)) problems.push(`リザルト異常 ${summary.rank}/${summary.score}`);
  return { rank: summary.rank, problems };
}

describe('詰み防止: 全案件の固定シードのランダム操作で最終決裁まで届く', () => {
  for (const sc of SCENARIOS.filter((s) => s.nemawashi)) {
    it(`${sc.id}`, () => {
      const problems: string[] = [];
      let n = 0;
      for (const start of ['normal', 'skipHearing', 'noSpare'] as Start[]) {
        for (const missBias of [0.1, 0.8]) {
          for (let i = 0; i < 6; i++) {
            const res = play(sc, start, 1000 + i * 97 + (missBias > 0.5 ? 7 : 0), missBias);
            n++;
            for (const p of res.problems) problems.push(`[${start} miss=${missBias} #${i}] ${p}`);
          }
        }
      }
      expect(n).toBe(36);
      expect(problems.slice(0, 10)).toEqual([]);
    });
  }
});
