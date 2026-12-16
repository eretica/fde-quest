/**
 * 検査E: コーチング・反論文の未聴取数値の漏れ（ADR-0013。静的近似・WARN のみ）。
 * パネルの確定内容に含まれる数値が、そのパネルを確定させない場面のコーチング／反論ヒントに出ていたら WARN。
 * 「その時点までに聞いた文面」は、ブリーフ＋開始時の発言＋その発言＋その反応の台詞（チェインは同じ語句の初回反応も）で近似する。
 * 過去の別の発言で聞いている可能性は追跡しないため、誤検知を含む。
 *
 * 仲間集め・決裁バトル（nemawashi）の台詞も対象にする（Codex #9）。相手の発言（statement）・軌道修正（missReaction）・
 * 刺さったあとの返し（hitReaction / followUp）・3択の返答（choices.reply）・各コーチング、決裁者の質問・追及・横槍・助け舟、
 * お墨付きの文面について、「その場面までに手札として出せている（＝取得済みが保証される）パネル」の数値だけを許容する。
 * 例: hitReaction はその語句に刺さるカードのパネル、助け舟は味方の協力に要ったパネル＋お墨付き。
 */
import type { CaseScenario, TargetCardReaction } from '@/types';
import { isGenericToken, tokenAppearsIn, tokensOf, uniqueTokens, type NumberToken } from './numbers';
import { briefText, panelFactText } from './panelText';
import { makeKey, type SemanticCheckResult, type SemanticFinding } from './types';

interface Scene {
  location: string;
  coaching: string;
  heard: NumberToken[];
  /** この場面で確定するパネル */
  unlocks: Set<string>;
  /** 漏れを疑う対象のパネル（未指定なら全パネル） */
  suspectPanelIds?: string[];
}

function unlocksOf(panelId: string, r: { revealTo?: string; additionalPanelUpdates?: TargetCardReaction['additionalPanelUpdates'] }): Set<string> {
  const s = new Set<string>();
  if (r.revealTo === 'unlocked') s.add(panelId);
  for (const u of r.additionalPanelUpdates ?? []) if (u.revealTo === 'unlocked') s.add(u.panelId);
  return s;
}

export function collectCoachingScenes(scenario: CaseScenario): Scene[] {
  const scenes: Scene[] = [];
  const start = tokensOf(briefText(scenario), ...scenario.statements.filter((s) => s.initiallyVisible).map((s) => s.text));

  for (const st of scenario.statements) {
    for (const t of st.targets) {
      const base = `statements[${st.id}].targets[${t.id}]`;
      const firstContact = Object.values(t.reactions).map((r) => r.dialogue);
      const groups: Array<[string, Record<string, TargetCardReaction> | undefined, string[]]> = [
        ['reactions', t.reactions, []],
        ['chainReactions', t.chainReactions, firstContact],
        ['unsafeReactions', t.unsafeReactions, []],
      ];
      for (const [group, map, prior] of groups) {
        for (const [cardId, r] of Object.entries(map ?? {})) {
          if (r.coachingFeedback) {
            scenes.push({
              location: `${base}.${group}[${cardId}].coachingFeedback`,
              coaching: r.coachingFeedback,
              heard: [...start, ...tokensOf(st.text, r.dialogue, ...prior)],
              unlocks: unlocksOf(t.panelId, r),
            });
          }
        }
      }
      for (const [cardId, choices] of Object.entries(t.questionChoices ?? {})) {
        const baseReaction = t.reactions[cardId] ?? t.chainReactions?.[cardId];
        for (const c of choices) {
          const dialogue = c.dialogueOverride ?? baseReaction?.dialogue ?? '';
          const reveal = c.revealOverride ?? baseReaction?.revealTo;
          scenes.push({
            location: `${base}.questionChoices[${cardId}][${c.id}].coachingFeedback`,
            coaching: c.coachingFeedback,
            heard: [...start, ...tokensOf(st.text, dialogue, ...firstContact)],
            unlocks: unlocksOf(t.panelId, { revealTo: reveal, additionalPanelUpdates: baseReaction?.additionalPanelUpdates }),
          });
          for (const rc of c.recoveryChoices ?? []) {
            scenes.push({
              location: `${base}.questionChoices[${cardId}][${c.id}].recoveryChoices[${rc.id}].coachingFeedback`,
              coaching: rc.coachingFeedback,
              heard: [...start, ...tokensOf(st.text, dialogue, rc.dialogue, ...firstContact)],
              unlocks: unlocksOf(t.panelId, { revealTo: rc.revealTo }),
            });
          }
        }
      }
    }
  }

  // 反論: ヒント（つきつけ前）・失敗/部分成功のコーチングは、根拠パネルを確定できていない経路でも出る
  for (const o of scenario.objections) {
    const heardBase = [...start, ...tokensOf(o.argument)];
    const items: Array<[string, string | undefined, string | undefined]> = [
      ['weaknessHint', o.weaknessHint, undefined],
      ['failCoaching', o.failCoaching, o.failDialogue],
      ['partialCoaching', o.partialCoaching, o.partialSuccessDialogue],
    ];
    for (const [field, text, reply] of items) {
      if (!text) continue;
      scenes.push({
        location: `objections[${o.id}].${field}`,
        coaching: text,
        heard: [...heardBase, ...tokensOf(reply)],
        unlocks: new Set(),
        suspectPanelIds: [...o.counterPanelIds],
      });
    }
  }
  return scenes;
}

/** 仲間集め・決裁の1場面（台詞1つ） */
export interface MeetingScene {
  location: string;
  text: string;
  /** この場面までに聞いた文面の数値（ブリーフ＋開始時の発言＋相手の発言・直前の台詞） */
  heard: NumberToken[];
  /** この場面に来た時点で取得済みが保証されるパネル（その数値は漏れにしない） */
  allowedPanelIds: Set<string>;
}

export function collectMeetingScenes(scenario: CaseScenario): MeetingScene[] {
  const config = scenario.nemawashi;
  if (!config) return [];
  const scenes: MeetingScene[] = [];
  const start = tokensOf(briefText(scenario), ...scenario.statements.filter((s) => s.initiallyVisible).map((s) => s.text));
  const panelIds = new Set(scenario.panels.map((p) => p.id));

  // お墨付き: 取得時に満たしている（はずの）根拠パネルと、お墨付き自体の文面
  const endorsements = new Map<string, { requiredPanelIds: string[]; text: string }>();
  for (const st of config.stakeholders) {
    for (const a of st.approaches) {
      if (!a.endorsement) continue;
      const e = a.endorsement;
      const face = config.cardFaces[e.id];
      endorsements.set(e.id, {
        requiredPanelIds: a.requiredPanelIds,
        text: [e.title, e.scope, e.condition, face?.headline, face?.pitch].filter(Boolean).join('\n'),
      });
    }
  }
  /** 出したカード群から「取得済みが保証されるパネル」と「聞いた文面」を求める */
  const fromCards = (cardIds: string[]): { panels: string[]; heard: NumberToken[] } => {
    const panels: string[] = [];
    const heard: NumberToken[] = [];
    for (const id of cardIds) {
      if (panelIds.has(id)) panels.push(id);
      const e = endorsements.get(id);
      if (e) {
        panels.push(...e.requiredPanelIds);
        heard.push(...tokensOf(e.text));
      }
    }
    return { panels, heard };
  };
  const push = (location: string, text: string | undefined, heard: NumberToken[], allowed: string[]): void => {
    if (!text) return;
    scenes.push({ location, text, heard: [...start, ...heard], allowedPanelIds: new Set(allowed) });
  };

  for (const sh of config.stakeholders) {
    const m = sh.meeting;
    const base = `nemawashi.stakeholders[${sh.id}].meeting`;
    const said = tokensOf(m.statement, sh.openingConcern);
    push(`${base}.statement`, m.statement, tokensOf(sh.openingConcern), []);
    const allFits = fromCards(m.hooks.flatMap((h) => h.fitCardIds));
    for (const h of m.hooks) {
      // ズレたカードのあと: 新たに取得が保証されるパネルはない
      push(`${base}.hooks[${h.id}].missReaction`, h.missReaction, said, []);
      push(`${base}.hooks[${h.id}].missCoaching`, h.missCoaching, said, []);
      // 語句2つの相手の1つ目: その語句に刺さるカードのどれかを出している（いずれかのパネルを許容する近似）
      const fit = fromCards(h.fitCardIds);
      push(`${base}.hooks[${h.id}].followUp`, h.followUp, [...said, ...fit.heard], fit.panels);
      push(`${base}.hooks[${h.id}].followUpCoaching`, h.followUpCoaching, [...said, ...tokensOf(h.followUp), ...fit.heard], fit.panels);
      // 認定文（acknowledgementByCardId）: そのカードを出した直後にだけ出る
      for (const [cid, ack] of Object.entries(h.acknowledgementByCardId ?? {})) {
        const one = fromCards([cid]);
        push(`${base}.hooks[${h.id}].acknowledgementByCardId[${cid}]`, ack, [...said, ...one.heard], one.panels);
      }
    }
    const afterHit = [...said, ...tokensOf(m.hitReaction, ...m.hooks.map((h) => h.followUp)), ...allFits.heard];
    push(`${base}.hitReaction`, m.hitReaction, [...said, ...allFits.heard], allFits.panels);
    const approach = sh.approaches[0];
    for (const c of m.choices) {
      // 最善手で全面協力の返答は、協力に要る根拠がそろったときだけ出る（不足時は conditionalDialogue に差し替わる）
      const allowed = c.quality === 'best' ? [...allFits.panels, ...(approach?.requiredPanelIds ?? [])] : allFits.panels;
      push(`${base}.choices[${c.id}].reply`, c.reply, afterHit, allowed);
      push(`${base}.choices[${c.id}].coaching`, c.coaching, [...afterHit, ...tokensOf(c.label, c.reply)], allowed);
    }
    for (const a of sh.approaches) {
      if (!a.endorsement) continue;
      // お墨付きは最善手（全面協力）か ok（条件付き）で得る。条件付きでも渡るため、刺さったカードのパネルだけを保証とみなす
      push(
        `nemawashi.stakeholders[${sh.id}].approaches[${a.id}].endorsement`,
        endorsements.get(a.endorsement.id)?.text,
        afterHit,
        allFits.panels
      );
    }
  }

  for (const q of config.executiveQuestions) {
    const m = q.meeting;
    const base = `nemawashi.executiveQuestions[${q.id}]`;
    push(`${base}.questionText`, q.questionText, [], []);
    const said = tokensOf(q.questionText, m.statement);
    push(`${base}.meeting.statement`, m.statement, tokensOf(q.questionText), []);
    for (const h of m.hooks) {
      push(`${base}.meeting.hooks[${h.id}].missReaction`, h.missReaction, said, []);
      push(`${base}.meeting.hooks[${h.id}].missCoaching`, h.missCoaching, said, []);
    }
    const fits = fromCards(m.hooks.flatMap((h) => h.fitCardIds));
    const afterHit = [...said, ...fits.heard, ...tokensOf(m.hitReaction)];
    push(`${base}.meeting.hitReaction`, m.hitReaction, [...said, ...fits.heard], fits.panels);
    push(`${base}.meeting.secondStrike.challenge`, m.secondStrike.challenge, afterHit, fits.panels);
    push(`${base}.meeting.secondStrike.noAssistCoaching`, m.secondStrike.noAssistCoaching, afterHit, fits.panels);
    push(`${base}.meeting.interjection`, m.interjection, afterHit, fits.panels);
    push(`${base}.meeting.interjectionCoaching`, m.interjectionCoaching, [...afterHit, ...tokensOf(m.interjection)], fits.panels);
    // 助け舟は味方（全面協力）の部長が出す: その部長の協力に要った根拠とお墨付きの文面も聞いた扱い
    const blocker = config.stakeholders.find((s) => s.id === m.blockerStakeholderId);
    const blockerCards = (blocker?.approaches ?? []).flatMap((a) => (a.endorsement ? [a.endorsement.id] : []));
    const blockerInfo = fromCards(blockerCards);
    push(
      `${base}.meeting.secondStrike.assistLine`,
      m.secondStrike.assistLine,
      [...afterHit, ...tokensOf(m.secondStrike.challenge), ...blockerInfo.heard],
      [...fits.panels, ...blockerInfo.panels]
    );
  }
  return scenes;
}

function meetingFindings(scenario: CaseScenario, factTokens: Map<string, NumberToken[]>): SemanticFinding[] {
  const findings: SemanticFinding[] = [];
  for (const scene of collectMeetingScenes(scenario)) {
    for (const token of uniqueTokens(tokensOf(scene.text)).filter((t) => !isGenericToken(t))) {
      if (tokenAppearsIn(token, scene.heard)) continue;
      if ([...scene.allowedPanelIds].some((id) => tokenAppearsIn(token, factTokens.get(id) ?? []))) continue;
      const leaked = [...factTokens.keys()].filter(
        (id) => !scene.allowedPanelIds.has(id) && tokenAppearsIn(token, factTokens.get(id) ?? [])
      );
      if (leaked.length === 0) continue;
      const codes = leaked.map((id) => scenario.panels.find((p) => p.id === id)?.code ?? id);
      findings.push({
        check: 'E',
        code: 'meeting_line_reveals_unheard_number',
        level: 'WARN',
        caseId: scenario.id,
        key: makeKey('E', 'meeting_line_reveals_unheard_number', scenario.id, `${scene.location}:${token.canonical}`),
        location: scene.location,
        message: `「${token.raw}」は ${codes.join('/')} の事実で、この場面までに取得済みとは限りません（仲間集め・決裁の台詞）。`,
      });
    }
  }
  return findings;
}

export function checkUnheardNumbersFor(scenario: CaseScenario): SemanticFinding[] {
  const findings: SemanticFinding[] = [];
  const factTokens = new Map(scenario.panels.map((p) => [p.id, tokensOf(panelFactText(scenario, p.id))]));
  for (const scene of collectCoachingScenes(scenario)) {
    for (const token of uniqueTokens(tokensOf(scene.coaching)).filter((t) => !isGenericToken(t))) {
      if (tokenAppearsIn(token, scene.heard)) continue;
      const candidates = scene.suspectPanelIds ?? [...factTokens.keys()];
      const leaked = candidates.filter(
        (id) => !scene.unlocks.has(id) && tokenAppearsIn(token, factTokens.get(id) ?? [])
      );
      // 確定したパネルに同じ数値があれば、その場で聞いた事実とみなす
      if (leaked.length === 0 || [...scene.unlocks].some((id) => tokenAppearsIn(token, factTokens.get(id) ?? []))) continue;
      const codes = leaked.map((id) => scenario.panels.find((p) => p.id === id)?.code ?? id);
      findings.push({
        check: 'E',
        code: 'coaching_reveals_unheard_number',
        level: 'WARN',
        caseId: scenario.id,
        key: makeKey('E', 'coaching_reveals_unheard_number', scenario.id, `${scene.location}:${token.canonical}`),
        location: scene.location,
        message: `「${token.raw}」は未確定の ${codes.join('/')} の事実で、この場面では聞いていない可能性があります。`,
      });
    }
  }
  findings.push(...meetingFindings(scenario, factTokens));
  return findings;
}

export function checkUnheardNumbers(scenarios: CaseScenario[]): SemanticCheckResult {
  const findings: SemanticFinding[] = [];
  let total = 0;
  for (const scenario of scenarios) {
    total += collectCoachingScenes(scenario).length + collectMeetingScenes(scenario).length;
    findings.push(...checkUnheardNumbersFor(scenario));
  }
  return {
    findings,
    coverage: [
      {
        check: 'E',
        label: '未聴取数値の漏れ',
        examined: total,
        total,
        note: '静的近似（過去の発言で聞いた可能性は追跡しない）。仲間集め・決裁の台詞はその場面で手札に出せているパネルの数値のみ許容',
      },
    ],
  };
}
