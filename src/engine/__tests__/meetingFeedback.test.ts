import { describe, expect, it } from 'vitest';
import { SCENARIOS } from '@/data/cases';
import { CASE_00_TUTORIAL_SCENARIO } from '@/data/cases/case00_tutorial';
import {
  alliedCoaching,
  buildMeetingFeedback,
  createInitialNemawashiState,
  meetingCardGist,
  resolveMeetingHookForCard,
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
import { buildCommonInterrupts } from '@/data/commonInterrupts';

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
  const card = meetingCardGist(cfg, sc, cardId);
  return {
    scene,
    judgement: hook.fitCardIds.includes(cardId) ? 'hit' : 'miss',
    cardId,
    cardLabel: meetingCardLabel(cfg, sc, cardId),
    cardGist: card.gist,
    cardNegative: card.negative,
    statement: meeting.statement,
    voice: (meeting as { voice?: MeetingFeedbackInput['voice'] }).voice,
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
    // カード見出しを「」で読み上げず、FDEの発言（中身）を「〜ということか」と復唱しない。論点で受け止める
    expect(first.reaction).not.toContain('「残り4週間・上限150万円」');
    expect(first.reaction).not.toContain(cfg.cardFaces.c0_p_budget!.gist!);
    expect(first.reaction).not.toContain('ということか');
    expect(first.reaction).toContain(`${eq1.meeting.hooks[0]!.topic}は`);
    // まだ答えていない論点を「まだ聞いていない」と示す（全部分かったとは言わない）。論点は中立な呼び名で言う
    expect(first.reaction).toContain(`${eq1.meeting.hooks[1]!.topic}のほうは、まだ聞いていない`);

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

  it('決裁: 外れは態度が曇り（angry）、減点はしない。2回目の外れは別の言い回し', () => {
    const state = createInitialNemawashiState(sc, allUnlocked(sc));
    const target: MeetingTarget = { kind: 'executive', id: 'c0_eq1' };
    const miss = playMeetingCardAuto(state, target, 'c0_p_data_mine', sc);
    expect(miss.outcome).toBe('miss');
    expect(miss.feedbackKind).toBe('mismatch');
    expect(miss.expression).toBe('angry');
    expect(miss.accuracyPenaltyDelta).toBeUndefined();
    // 減点・判定に関わる状態は変えない（外した回数は言い回しのためだけに残る）
    expect({ ...miss.state, executiveMisses: undefined }).toEqual({ ...state, executiveMisses: undefined });
    expect(miss.state.executiveMisses).toHaveLength(1);
    const again = playMeetingCardAuto(miss.state, target, 'c0_p_data_mine', sc);
    expect(again.outcome).toBe('miss');
    expect(again.reaction).not.toBe(miss.reaction);
    expect(again.coaching).not.toBe(miss.coaching);
    const third = playMeetingCardAuto(again.state, target, 'c0_p_data_mine', sc);
    expect(third.reaction).not.toBe(again.reaction);
  });

  it('決裁: 論点に答え終えたあとの無関係な1枚は外れにしない（補足として受け取る）', () => {
    const state = createInitialNemawashiState(sc, allUnlocked(sc));
    const target: MeetingTarget = { kind: 'executive', id: 'c0_eq2' };
    const first = playMeetingCardAuto(state, target, 'c0_p_data_mine', sc);
    expect(first.outcome).toBe('hit');
    const extra = playMeetingCardAuto(first.state, target, 'c0_p_budget', sc);
    expect(extra.outcome).toBe('hit');
    expect(extra.feedbackKind).toBe('reinforce');
    expect(extra.expression).not.toBe('angry');
    expect(extra.reaction).not.toMatch(/聞いているんだ|そうではない|そうじゃない/);
  });

  it('決裁: 片方の論点に答えたあとの外れは、まだ答えていない論点の返しになる', () => {
    const state = createInitialNemawashiState(sc, allUnlocked(sc));
    const target: MeetingTarget = { kind: 'executive', id: 'c0_eq1' };
    const first = playMeetingCardAuto(state, target, 'c0_p_budget', sc);
    const r = resolveMeetingHookForCard(sc, first.state, target, 'c0_p_data_mine');
    expect(r.fit).toBe(false);
    expect(r.hookId).toBe('c0_mh_eq1_effect');
  });

  it('味方化のコーチング: 外した後・再挑戦では「一度で」と書かない', () => {
    const text = '先回りして答えたため、一度で味方になった。';
    expect(alliedCoaching(text, 0, false)).toBe(text);
    expect(alliedCoaching(text, 2, false)).not.toContain('一度で');
    expect(alliedCoaching(text, 2, false)).toContain('2回外した');
    expect(alliedCoaching(text, 0, true)).not.toContain('一度で');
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
              const said = new Set(numbers(`${label}${meetingCardGist(cfg, sc, cardId).gist}${meeting.statement}${hook.missReaction}`));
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

/** 引き継ぎ後の懸念（continuity.nextConcern）も含めた、仲間集め・決裁の全会議 */
function allMeetingsOf(sc: CaseScenario) {
  const cfg = sc.nemawashi!;
  const list: {
    scene: 'stakeholder' | 'executive';
    targetId: string;
    meeting: { statement: string; hooks: MeetingHook[]; voice?: MeetingFeedbackInput['voice'] };
    closingLine?: string;
    ownerNames: string[];
  }[] = [];
  for (const s of cfg.stakeholders) {
    const ch = sc.characters.find((c) => c.id === s.characterId);
    const family = ch?.name.split(/[ 　]/)[0];
    const ownerNames = [family, s.departmentLabel].filter((x): x is string => Boolean(x));
    list.push({ scene: 'stakeholder', targetId: s.id, meeting: s.meeting, closingLine: s.meeting.hitReaction, ownerNames });
    const next = s.continuity?.nextConcern;
    if (next) {
      const hooks = (next.hooks ?? []).map(
        (h) => ({ fitCardIds: [], missReaction: '', missCoaching: '', ...(s.meeting.hooks.find((o) => o.id === h.id) ?? {}), ...h }) as MeetingHook
      );
      if (hooks.length > 0) {
        list.push({
          scene: 'stakeholder',
          targetId: `${s.id}:next`,
          meeting: { ...s.meeting, statement: next.statement, hooks },
          closingLine: next.hitReaction ?? s.meeting.hitReaction,
          ownerNames,
        });
      }
    }
  }
  for (const q of cfg.executiveQuestions) {
    list.push({ scene: 'executive', targetId: q.id, meeting: q.meeting, ownerNames: [] });
  }
  return list;
}

/** NPC の返答で禁止する形: カード見出しの「」読み上げ、相手自身の言葉の「」引用、入れ子の二重鉤括弧 */
function quotedViolations(sc: CaseScenario, meeting: { hooks: MeetingHook[] }, line: string): string[] {
  const cfg = sc.nemawashi!;
  const out: string[] = [];
  for (const face of Object.values(cfg.cardFaces)) {
    if (line.includes(`「${face.headline}」`) || line.includes(`『${face.headline}』`)) out.push(`見出し読み上げ: ${face.headline}`);
  }
  for (const h of meeting.hooks) {
    if (line.includes(`「${h.text}」`) || line.includes(`『${h.text}』`)) out.push(`相手の言葉の引用: ${h.text}`);
  }
  if (/」の点[はも]分か/.test(line)) out.push('「〜」の点は分かった');
  if (/」ということですね/.test(line)) out.push('「〜」ということですね');
  if (line.includes('『')) out.push('入れ子の鉤括弧');
  return out;
}

describe.each(SCENARIOS.map((sc) => [sc.id, sc] as const))('返答文の品質 (%s)', (_id, sc) => {
  const cfg = sc.nemawashi!;
  const cards = allCardIds(sc);
  const meetings = allMeetingsOf(sc);

  it('手札の全カードに言い換え（gist）、全論点に中立な呼び名（topic）がある', () => {
    for (const [id, face] of Object.entries(cfg.cardFaces)) {
      expect(face.gist?.trim(), `${id}.gist`).toBeTruthy();
      expect(face.gist!, `${id}.gist は見出しの丸写しにしない`).not.toBe(face.headline);
      expect(face.gist!, `${id}.gist に鉤括弧・句点を入れない`).not.toMatch(/[「」『』。]$|[「」『』]/);
    }
    for (const { targetId, meeting } of meetings) {
      for (const h of meeting.hooks) {
        expect(h.topic?.trim(), `${targetId}:${h.id}.topic`).toBeTruthy();
        expect(h.topic!, `${targetId}:${h.id}.topic は相手の言葉の丸写しにしない`).not.toBe(h.text);
      }
    }
  });

  it('全論点×全カード×状況で、NPCの返答がカード見出しの「」読み上げ・相手の言葉の引用・入れ子括弧をしない', () => {
    for (const { scene, meeting, closingLine, targetId } of meetings) {
      for (const hook of meeting.hooks) {
        for (const cardId of cards) {
          const fit = hook.fitCardIds.includes(cardId);
          const others = meeting.hooks.filter((h) => h !== hook);
          const variants: Partial<MeetingFeedbackInput>[] = fit
            ? scene === 'stakeholder'
              ? [
                  { judgement: 'hit', closingLine, remainingHooks: [] },
                  { judgement: 'partial', closingLine },
                  { judgement: 'hit', closingLine, answeredHooks: others, remainingHooks: [] },
                  { judgement: 'hit', closingLine, remainingHooks: [], revisit: 'conditional' },
                ]
              : [
                  { judgement: 'hit' },
                  { judgement: 'hit', hasPriorEvidence: true, answeredHooks: [hook] },
                  { judgement: 'hit', hasPriorEvidence: true, answeredHooks: others },
                ]
            : [0, 1, 2].map((n) => ({ judgement: 'miss' as const, closingLine, priorMissCount: n }));
          for (const v of variants) {
            const fb = buildMeetingFeedback(inputFor(sc, scene, meeting, hook, cardId, v));
            expect(quotedViolations(sc, meeting, fb.line), `${targetId}:${hook.id}:${cardId}: ${fb.line}`).toEqual([]);
            if (scene === 'stakeholder') {
              // 仲間集めの相手は決裁者と同じ言い回しにしない
              expect(fb.line, `${targetId}:${hook.id}:${cardId}: ${fb.line}`).not.toMatch(/、ということか。|という話か。/);
            }
          }
        }
      }
    }
  });

  it('外れの2回目・3回目は1回目と別の文。外れの返答・コーチングは正解カードの見出しも言い換えも出さない', () => {
    for (const { scene, meeting, closingLine, targetId } of meetings) {
      for (const hook of meeting.hooks) {
        for (const cardId of cards) {
          if (hook.fitCardIds.includes(cardId)) continue;
          const lines = [0, 1, 2].map((n) =>
            buildMeetingFeedback(inputFor(sc, scene, meeting, hook, cardId, { judgement: 'miss', closingLine, priorMissCount: n }))
          );
          expect(new Set(lines.map((l) => l.line)).size, `${targetId}:${hook.id}:${cardId}`).toBe(3);
          expect(new Set(lines.map((l) => l.coaching)).size, `${targetId}:${hook.id}:${cardId}`).toBe(3);
          for (const fb of lines) {
            for (const right of hook.fitCardIds) {
              if (right === cardId) continue;
              const face = cfg.cardFaces[right];
              for (const s of [face?.headline, face?.gist].filter((x): x is string => Boolean(x))) {
                expect(fb.line, `${targetId}:${hook.id}:${cardId} → ${right}`).not.toContain(s);
                expect(fb.coaching ?? '', `${targetId}:${hook.id}:${cardId} → ${right}`).not.toContain(s);
              }
            }
          }
        }
      }
    }
  });

  it('否定的な事実のカードには「それなら判断できる」「それで分かった」と返さない', () => {
    for (const { scene, meeting, closingLine, targetId } of meetings) {
      for (const hook of meeting.hooks) {
        for (const cardId of hook.fitCardIds) {
          if (!cfg.cardFaces[cardId]?.negative || hook.acknowledgementByCardId?.[cardId]) continue;
          const variants: Partial<MeetingFeedbackInput>[] =
            scene === 'executive'
              ? [{ judgement: 'hit' }, { judgement: 'hit', hasPriorEvidence: true, answeredHooks: meeting.hooks.filter((h) => h !== hook) }, { judgement: 'hit', hasPriorEvidence: true, answeredHooks: [hook] }]
              : [{ judgement: 'hit', closingLine, remainingHooks: [] }, { judgement: 'partial', closingLine }];
          for (const v of variants) {
            const fb = buildMeetingFeedback(inputFor(sc, scene, meeting, hook, cardId, v));
            expect(fb.line, `${targetId}:${hook.id}:${cardId}: ${fb.line}`).not.toMatch(/判断できる|それで分かった|それで見えてき|裏付けにはなる/);
          }
        }
      }
    }
  });

  it('決裁: 論点に答え終えたあとの無関係な1枚は、外れ（angry・「聞いているんだ」）にしない（実API）', () => {
    const state = createInitialNemawashiState(sc, allUnlocked(sc));
    const hand = listMeetingCardIds(state, sc).filter((id) => cfg.cardFaces[id] && !id.includes('_en_'));
    for (const q of cfg.executiveQuestions) {
      const target: MeetingTarget = { kind: 'executive', id: q.id };
      const cover = hand.find((id) => q.meeting.hooks.every((h) => h.fitCardIds.includes(id)));
      if (!cover) continue;
      const first = playMeetingCardAuto(state, target, cover, sc);
      if (first.outcome !== 'hit') continue;
      for (const other of hand.filter((id) => q.meeting.hooks.every((h) => !h.fitCardIds.includes(id)))) {
        const extra = playMeetingCardAuto(first.state, target, other, sc);
        if (extra.outcome === 'rejected') continue;
        expect(extra.outcome, `${q.id}:${other}`).toBe('hit');
        expect(extra.expression).not.toBe('angry');
        expect(extra.reaction, `${q.id}:${other}: ${extra.reaction}`).not.toMatch(/聞いているんだ|そうではない|そうじゃない/);
      }
    }
  });

  it('自分の発言（pitch）は、そのカードが刺さる仲間集めの相手本人を三人称で呼ばない', () => {
    for (const { scene, meeting, ownerNames, targetId } of meetings) {
      if (scene !== 'stakeholder') continue;
      for (const hook of meeting.hooks) {
        for (const cardId of hook.fitCardIds) {
          const pitch = cfg.cardFaces[cardId]?.pitch ?? '';
          for (const name of ownerNames) {
            expect(pitch, `${targetId}:${cardId} の pitch が本人（${name}）を三人称で呼んでいる: ${pitch}`).not.toContain(name);
          }
        }
      }
    }
  });
});

/** 外れの返し・コーチングが「何を出せば刺さるか」を言い切る形（正解の言い当て）。ずれだけを示す */
const PRESCRIPTIVE = /が効く|で答える|をぶつける|を示す。|を出す。|を見せる。|で返す。/;

describe.each(SCENARIOS.map((sc) => [sc.id, sc] as const))('外れ文言は正解を言わない (%s)', (_id, sc) => {
  it('missReaction / missCoaching は、刺さる根拠の種類を言い切らない', () => {
    for (const { meeting, targetId } of allMeetingsOf(sc)) {
      for (const h of meeting.hooks) {
        expect(h.missCoaching, `${targetId}:${h.id}.missCoaching`).not.toMatch(PRESCRIPTIVE);
        expect(h.missReaction, `${targetId}:${h.id}.missReaction`).not.toMatch(PRESCRIPTIVE);
      }
    }
  });
});

describe('汎用ムチャぶり「経営陣向け1枚」は案件ごとの文言', () => {
  it('全案件で依頼の台詞が異なり、汎用文のままの案件がない', () => {
    const base = buildCommonInterrupts('x').find((e) => e.id === 'common_interrupt_exec_summary')!;
    const prompts = SCENARIOS.map((sc) => {
      const ev = buildCommonInterrupts('x', sc.commonInterruptOverrides).find((e) => e.id === 'common_interrupt_exec_summary')!;
      expect(ev.promptDialogue, sc.id).not.toBe(base.promptDialogue);
      return ev.promptDialogue;
    });
    expect(new Set(prompts).size).toBe(SCENARIOS.length);
  });
});
