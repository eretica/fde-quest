/**
 * 検査E: コーチング・反論文の未聴取数値の漏れ（ADR-0013。静的近似・WARN のみ）。
 * パネルの確定内容に含まれる数値が、そのパネルを確定させない場面のコーチング／反論ヒントに出ていたら WARN。
 * 「その時点までに聞いた文面」は、ブリーフ＋開始時の発言＋その発言＋その反応の台詞（チェインは同じ語句の初回反応も）で近似する。
 * 過去の別の発言で聞いている可能性は追跡しないため、誤検知を含む。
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
  return findings;
}

export function checkUnheardNumbers(scenarios: CaseScenario[]): SemanticCheckResult {
  const findings: SemanticFinding[] = [];
  let total = 0;
  for (const scenario of scenarios) {
    total += collectCoachingScenes(scenario).length;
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
        note: '静的近似（過去の発言で聞いた可能性は追跡しない）。根回しのコーチングは対象外',
      },
    ],
  };
}
