/**
 * 検査A: 反論 × 許容提案の総当たり（ADR-0013）。
 * premiseChapters が perfect を認める (章 × grade) の全組み合わせについて、
 *  (1) 許容案の根拠パネル（requiredPanelIds）が反論の counterPanelIds と1枚も重ならない → WARN
 *  (2) 成功台詞・成功コーチングの数値トークンが、その組み合わせの案／根拠パネル／反論文／ブリーフに無い
 *      - 同じ章の別の案にだけある数値 → FAIL（採用していない案の数字を言っている＝明確な矛盾）
 *      - 案件内の別パネルにはある → WARN（提示していない根拠の数字）
 *      - どこにも無い → WARN（出典不明の数字）
 */
import type { CaseScenario, DecisionObjection, ProposalOptionCard } from '@/types';
import { isGenericToken, tokenAppearsIn, tokensOf, uniqueTokens, type NumberToken } from './numbers';
import { briefText, optionText, panelAllText } from './panelText';
import { makeKey, type SemanticCheckResult, type SemanticFinding } from './types';

function cartesian<T>(lists: T[][]): T[][] {
  return lists.reduce<T[][]>((acc, list) => acc.flatMap((prefix) => list.map((x) => [...prefix, x])), [[]]);
}

interface PremiseChapterOptions {
  slotId: string;
  allowed: ProposalOptionCard[];
  others: ProposalOptionCard[];
}

function premiseOptions(scenario: CaseScenario, o: DecisionObjection): PremiseChapterOptions[] {
  const out: PremiseChapterOptions[] = [];
  for (const [slotId, grades] of Object.entries(o.premiseChapters ?? {})) {
    const ch = scenario.proposalChapters.find((c) => c.slotId === slotId);
    if (!ch) continue;
    out.push({
      slotId,
      allowed: ch.options.filter((opt) => grades.includes(opt.grade)),
      others: ch.options.filter((opt) => !grades.includes(opt.grade)),
    });
  }
  return out;
}

export function checkObjectionPremise(scenarios: CaseScenario[]): SemanticCheckResult {
  const findings: SemanticFinding[] = [];
  let total = 0;
  let examined = 0;
  let combos = 0;

  for (const scenario of scenarios) {
    const brief = tokensOf(briefText(scenario));
    const panelTokenCache = new Map<string, NumberToken[]>();
    const panelTokens = (id: string): NumberToken[] => {
      let t = panelTokenCache.get(id);
      if (!t) {
        t = tokensOf(panelAllText(scenario, id));
        panelTokenCache.set(id, t);
      }
      return t;
    };
    const allPanelIds = scenario.panels.map((p) => p.id);

    for (const o of scenario.objections) {
      total += 1;
      if (!o.premiseChapters || Object.keys(o.premiseChapters).length === 0) continue;
      examined += 1;
      const chapters = premiseOptions(scenario, o);
      const evidenceIds = new Set([...o.counterPanelIds, ...(o.mustIncludePanelIds ?? [])]);

      // (1) 許容案の根拠と反論の根拠のつながり
      for (const ch of chapters) {
        for (const opt of ch.allowed) {
          if (opt.requiredPanelIds.length === 0) continue;
          if (opt.requiredPanelIds.some((id) => evidenceIds.has(id))) continue;
          findings.push({
            check: 'A',
            code: 'premise_panels_not_in_counter',
            level: 'WARN',
            caseId: scenario.id,
            key: makeKey('A', 'premise_panels_not_in_counter', scenario.id, `${o.id}:${opt.id}`),
            location: `objections[${o.id}].premiseChapters.${ch.slotId}`,
            message: `許容案「${opt.title}」の根拠パネル（${opt.requiredPanelIds.join(', ')}）が、反論の counterPanelIds に1枚も含まれません。成功台詞が前提にする案と、提示する根拠がつながっていない可能性があります。`,
          });
        }
      }

      // (2) 成功台詞・成功コーチングの数値
      const fields: Array<['successDialogue' | 'successCoaching', string | undefined]> = [
        ['successDialogue', o.successDialogue],
        ['successCoaching', o.successCoaching],
      ];
      const argumentTokens = tokensOf(o.argument);
      const counterTokens = [...evidenceIds].flatMap(panelTokens);
      const comboList = cartesian(chapters.map((c) => c.allowed));
      combos += comboList.length;

      for (const [field, text] of fields) {
        if (!text) continue;
        for (const token of uniqueTokens(tokensOf(text)).filter((t) => !isGenericToken(t))) {
          const failingCombos: string[] = [];
          let otherOptionHit: ProposalOptionCard | undefined;
          for (const combo of comboList) {
            const source = [
              ...brief,
              ...argumentTokens,
              ...counterTokens,
              ...combo.flatMap((opt) => [...tokensOf(optionText(opt)), ...opt.requiredPanelIds.flatMap(panelTokens)]),
            ];
            if (tokenAppearsIn(token, source)) continue;
            failingCombos.push(combo.map((x) => x.id).join('+') || '(章指定なし)');
            otherOptionHit ??= chapters
              .flatMap((c) => [...c.allowed, ...c.others])
              .find((opt) => !combo.includes(opt) && tokenAppearsIn(token, tokensOf(optionText(opt))));
          }
          if (failingCombos.length === 0) continue;
          const detail = `${o.id}.${field}:${token.canonical}`;
          const where = `objections[${o.id}].${field}`;
          const comboNote = `該当組み合わせ ${failingCombos.length}/${comboList.length}（例: ${failingCombos[0]}）`;
          if (otherOptionHit) {
            findings.push({
              check: 'A',
              code: 'number_from_other_option',
              level: 'FAIL',
              caseId: scenario.id,
              key: makeKey('A', 'number_from_other_option', scenario.id, detail),
              location: where,
              message: `「${token.raw}」は別の案「${otherOptionHit.title}」にしか無く、許容された採用案と根拠パネルの文面に出てきません。${comboNote}`,
            });
          } else if (allPanelIds.some((id) => tokenAppearsIn(token, panelTokens(id)))) {
            findings.push({
              check: 'A',
              code: 'number_from_unpresented_panel',
              level: 'WARN',
              caseId: scenario.id,
              key: makeKey('A', 'number_from_unpresented_panel', scenario.id, detail),
              location: where,
              message: `「${token.raw}」は反論の根拠パネル・採用案に無く、別のパネルにだけあります。${comboNote}`,
            });
          } else {
            findings.push({
              check: 'A',
              code: 'number_unsourced',
              level: 'WARN',
              caseId: scenario.id,
              key: makeKey('A', 'number_unsourced', scenario.id, detail),
              location: where,
              message: `「${token.raw}」の出典が、採用案・パネル・反論文・ブリーフのどこにもありません。${comboNote}`,
            });
          }
        }
      }
    }
  }

  return {
    findings,
    coverage: [
      {
        check: 'A',
        label: '反論×許容提案',
        examined,
        total,
        note: `premiseChapters 宣言済みの反論のみ（総当たり ${combos} 組み合わせ）`,
      },
    ],
  };
}
