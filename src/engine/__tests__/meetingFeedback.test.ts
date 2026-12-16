import { describe, expect, it } from 'vitest';
import { SCENARIOS } from '@/data/cases';
import { CASE_00_TUTORIAL_SCENARIO } from '@/data/cases/case00_tutorial';
import {
  buildMeetingFeedback,
  createInitialNemawashiState,
  listMeetingCardIds,
  meetingCardLabel,
  MEETING_FEEDBACK_FORBIDDEN_PHRASES,
  playMeetingCardAuto,
} from '@/engine';
import type {
  CaseScenario,
  MeetingFeedbackKind,
  MeetingHook,
  MeetingTarget,
  NemawashiConfig,
  PanelRevealState,
} from '@/types';
import type { MeetingFeedbackInput } from '@/engine';

/** 返答の共通生成（engine/meetingFeedback）。何を認めたか・何がまだ決まらないかを毎回言葉にする */

function allUnlocked(sc: CaseScenario): Record<string, PanelRevealState> {
  return Object.fromEntries(sc.panels.map((p) => [p.id, 'unlocked']));
}

function allCardIds(sc: CaseScenario): string[] {
  const cfg = sc.nemawashi!;
  return [
    ...sc.panels.map((p) => p.id),
    ...cfg.stakeholders.flatMap((s) => s.approaches.flatMap((a) => (a.endorsement ? [a.endorsement.id] : []))),
  ];
}

function targetsOf(sc: CaseScenario) {
  const cfg = sc.nemawashi!;
  return [
    ...cfg.stakeholders.map((s) => ({
      scene: 'stakeholder' as const,
      target: { kind: 'stakeholder', id: s.id } as MeetingTarget,
      meeting: s.meeting,
      closingLine: s.meeting.hitReaction as string | undefined,
    })),
    ...cfg.executiveQuestions.map((q) => ({
      scene: 'executive' as const,
      target: { kind: 'executive', id: q.id } as MeetingTarget,
      meeting: q.meeting,
      closingLine: undefined as string | undefined,
    })),
  ];
}

/** 3桁区切りや小数を含む数字の並び */
function numbers(text: string): string[] {
  return text.match(/[0-9０-９][0-9０-９,，.．]*/g) ?? [];
}

function noForbidden(text: string) {
  for (const w of MEETING_FEEDBACK_FORBIDDEN_PHRASES) expect(text, `${w} in ${text}`).not.toContain(w);
}

function inputFor(
  sc: CaseScenario,
  scene: 'stakeholder' | 'executive',
  meeting: { statement: string; hooks: MeetingHook[] },
  hook: MeetingHook,
  cardId: string,
  over: Partial<MeetingFeedbackInput> = {}
): MeetingFeedbackInput {
  const cfg = sc.nemawashi as NemawashiConfig;
  return {
    scene,
    judgement: hook.fitCardIds.includes(cardId) ? 'hit' : 'miss',
    cardId,
    cardLabel: meetingCardLabel(cfg, sc, cardId),
    statement: meeting.statement,
    hook,
    answeredHooks: [],
    remainingHooks: meeting.hooks.filter((h) => h.id !== hook.id),
    ...over,
  };
}

describe('buildMeetingFeedback: 決定論と状況別の役割', () => {
  const sc = CASE_00_TUTORIAL_SCENARIO;
  const cfg = sc.nemawashi!;
  const eq1 = cfg.executiveQuestions.find((q) => q.id === 'c0_eq1')!;

  it('同じ入力なら同じ出力', () => {
    const input = inputFor(sc, 'executive', eq1.meeting, eq1.meeting.hooks[0]!, 'c0_p_budget');
    expect(buildMeetingFeedback(input)).toEqual(buildMeetingFeedback({ ...input }));
    const state = createInitialNemawashiState(sc, allUnlocked(sc));
    const target: MeetingTarget = { kind: 'executive', id: 'c0_eq1' };
    expect(playMeetingCardAuto(state, target, 'c0_p_budget', sc)).toEqual(
      playMeetingCardAuto(state, target, 'c0_p_budget', sc)
    );
  });

  it('決裁: 2枚目は1枚目と同じ文にならない（別論点＝追加分／同じ論点＝補強）', () => {
    const state = createInitialNemawashiState(sc, allUnlocked(sc));
    const target: MeetingTarget = { kind: 'executive', id: 'c0_eq1' };
    const first = playMeetingCardAuto(state, target, 'c0_p_budget', sc);
    expect(first.feedbackKind).toBe('acknowledge');
    expect(first.reaction).toContain('残り4週間・上限150万円');
    // まだ答えていない論点を「まだ聞いていない」と示す（全部分かったとは言わない）
    expect(first.reaction).toContain('現場の時間は実際どれだけ減る');

    const added = playMeetingCardAuto(first.state, target, 'c0_p_metric', sc);
    expect(added.feedbackKind).toBe('add_point');
    expect(added.reaction).not.toBe(first.reaction);
    expect(added.state.logs.at(-1)!.dialogue).toBe(added.reaction);

    const reinforced = playMeetingCardAuto(first.state, target, 'c0_p_scope_fit', sc);
    expect(reinforced.feedbackKind).toBe('reinforce');
    expect(reinforced.reaction).not.toBe(first.reaction);
    // 補強では、別の懸念まで答えたことにしない
    expect(reinforced.reaction).toContain('まだ答えになっていない');
    expect(reinforced.coaching).toContain('答えたことにはならない');
  });

  it('決裁: 外れは態度が曇り（angry）、減点はしない', () => {
    const state = createInitialNemawashiState(sc, allUnlocked(sc));
    const miss = playMeetingCardAuto(state, { kind: 'executive', id: 'c0_eq1' }, 'c0_p_data_mine', sc);
    expect(miss.outcome).toBe('miss');
    expect(miss.feedbackKind).toBe('mismatch');
    expect(miss.expression).toBe('angry');
    expect(miss.accuracyPenaltyDelta).toBeUndefined();
    expect(miss.state).toBe(state);
  });

  it('仲間集め: 認めた点＋残る懸念（全体賛同はまだ）→ 全論点で軟化。途中と最後で同じ文にならない', () => {
    const state = createInitialNemawashiState(sc, allUnlocked(sc));
    const target: MeetingTarget = { kind: 'stakeholder', id: 'c0_nm_hr' };
    const first = playMeetingCardAuto(state, target, 'c0_p_data_mine', sc);
    expect(first.feedbackKind).toBe('acknowledge_with_concern');
    expect(first.expression).toBe('neutral');
    expect(first.reaction).toContain('気がかり');
    expect(first.state.logs.at(-1)!.dialogue).toBe(first.reaction);
    const second = playMeetingCardAuto(first.state, target, 'c0_p_budget', sc);
    expect(second.feedbackKind).toBe('all_concerns_answered');
    expect(second.expression).toBe('impressed');
    expect(second.reaction).not.toBe(first.reaction);
  });

  it('rejected（重複・未所持など）は操作案内で、外れとは分ける', () => {
    const state = createInitialNemawashiState(sc, allUnlocked(sc));
    const target: MeetingTarget = { kind: 'executive', id: 'c0_eq1' };
    const first = playMeetingCardAuto(state, target, 'c0_p_budget', sc);
    const dup = playMeetingCardAuto(first.state, target, 'c0_p_budget', sc);
    expect(dup.outcome).toBe('rejected');
    expect(dup.feedbackKind).toBe('guidance');
    expect(dup.reaction).toBe(dup.rejectedReason);
  });
});

describe.each(SCENARIOS.map((sc) => [sc.id, sc] as const))('全カードで返答を生成できる (%s)', (_id, sc) => {
  const cfg = sc.nemawashi!;
  const cards = allCardIds(sc);

  it('acknowledgementByCardId は刺さるカードだけに書く', () => {
    for (const { meeting } of targetsOf(sc)) {
      for (const h of meeting.hooks) {
        for (const cid of Object.keys(h.acknowledgementByCardId ?? {})) {
          expect(h.fitCardIds, `${h.id}:${cid}`).toContain(cid);
        }
      }
    }
  });

  it('全論点×全カード×状況で、空にならず、禁止語を含まない。外れは正解カード名と未出の数値を出さない', () => {
    for (const { scene, meeting, closingLine } of targetsOf(sc)) {
      for (const hook of meeting.hooks) {
        for (const cardId of cards) {
          const fit = hook.fitCardIds.includes(cardId);
          const variants: Partial<MeetingFeedbackInput>[] = fit
            ? scene === 'stakeholder'
              ? [
                  { judgement: 'hit', closingLine },
                  { judgement: 'partial', closingLine },
                  { judgement: 'hit', closingLine, answeredHooks: meeting.hooks.filter((h) => h !== hook), remainingHooks: [] },
                ]
              : [
                  { judgement: 'hit' },
                  { judgement: 'hit', hasPriorEvidence: true, answeredHooks: [hook] },
                  { judgement: 'hit', hasPriorEvidence: true, answeredHooks: meeting.hooks.filter((h) => h !== hook) },
                ]
            : [{ judgement: 'miss', closingLine }];
          const kinds = new Set<MeetingFeedbackKind>();
          for (const v of variants) {
            const fb = buildMeetingFeedback(inputFor(sc, scene, meeting, hook, cardId, v));
            kinds.add(fb.kind);
            expect(fb.line.trim().length, `${hook.id}:${cardId}`).toBeGreaterThan(0);
            noForbidden(fb.line);
            if (!fit) {
              expect(fb.expression).not.toBe('impressed');
              const label = meetingCardLabel(cfg, sc, cardId);
              for (const right of hook.fitCardIds) {
                const rightLabel = meetingCardLabel(cfg, sc, right);
                if (rightLabel === label) continue;
                expect(fb.line, `${hook.id}:${cardId}`).not.toContain(rightLabel);
                expect(fb.coaching ?? '', `${hook.id}:${cardId}`).not.toContain(rightLabel);
              }
              // 数字は、出したカード・相手の発言・相手の返し（案件側の missReaction）に出たものだけ
              const said = new Set(numbers(`${label}${meeting.statement}${hook.missReaction}`));
              for (const n of numbers(fb.line)) expect(said, `${hook.id}:${cardId}: ${fb.line}`).toContain(n);
              const coached = new Set(numbers(`${label}${meeting.statement}${hook.missCoaching}`));
              for (const n of numbers(fb.coaching ?? '')) expect(coached, `${hook.id}:${cardId}`).toContain(n);
            }
          }
          if (fit && variants.length > 1) expect(kinds.size, `${hook.id}:${cardId}`).toBeGreaterThan(1);
        }
      }
    }
  });

  it('案件の外れ文言（missReaction / missCoaching）は、相手の発言にない数値を出さない', () => {
    for (const { meeting } of targetsOf(sc)) {
      const said = new Set(numbers(meeting.statement));
      for (const h of meeting.hooks) {
        for (const n of numbers(`${h.missReaction}${h.missCoaching}`)) expect(said, `${h.id}`).toContain(n);
      }
    }
  });

  it('実際の会議APIでも、全手札の返答が空にならず禁止語を含まない（NPC表示とログが同じ文）', () => {
    const state = createInitialNemawashiState(sc, allUnlocked(sc));
    for (const { target } of targetsOf(sc)) {
      for (const cardId of listMeetingCardIds(state, sc)) {
        const play = playMeetingCardAuto(state, target, cardId, sc);
        expect(play.reaction.trim().length).toBeGreaterThan(0);
        expect(play.feedbackKind).toBeTruthy();
        expect(play.expression).toBeTruthy();
        noForbidden(play.reaction);
        if (play.outcome === 'hit') expect(play.state.logs.at(-1)!.dialogue).toBe(play.reaction);
      }
    }
  });
});
