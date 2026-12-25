/**
 * 検査 H: 仲間集め・決裁バトルの「相手の懸念 × 出したカード pitch × hitReaction」整合検査（決定論）
 *
 * 目的：
 * プレイヤーが「言ってもいない内容を相手が勝手に納得している」「論点とズレたカードが正解になっている」
 * 違和感をプレイ前に 1ms で機械検知する。
 *
 * 1. [nemawashi_hit_unspoken_number]
 *    各フック（stakeholders / executiveQuestions）の `hitReaction` に具体的な数値トークン
 *    （例: 5項目・6割・3分・3ヶ月）が登場するのに、そのフックの正解カード（`fitCardIds`）の
 *    `pitch`（＋相手発言 `statement`）にその数値が含まれていない場合を警告する。
 *    （＝相手がプレイヤーから言われていない数字を先読みして納得しているバグ）
 */
import type { CaseScenario, MeetingHook } from '@/types';
import { extractNumberTokens, tokenAppearsIn, tokensOf } from './numbers';
import { makeKey, type SemanticCheckResult, type SemanticFinding } from './types';

function checkHooks(
  sc: CaseScenario,
  scopeLabel: string,
  statement: string,
  hooks: MeetingHook[],
  hitReaction: string | undefined,
  findings: SemanticFinding[]
): number {
  if (!hitReaction || !sc.nemawashi) return 0;
  const reactionNums = extractNumberTokens(hitReaction);
  const statementTokens = tokensOf(statement);
  let checked = 0;

  for (const hook of hooks) {
    for (const cardId of hook.fitCardIds) {
      checked += 1;
      if (reactionNums.length === 0) continue;
      const face = sc.nemawashi.cardFaces[cardId];
      const pitch = face?.pitch ?? '';
      const spokenTokens = [...statementTokens, ...tokensOf(pitch)];

      for (const tok of reactionNums) {
        if (!tokenAppearsIn(tok, spokenTokens)) {
          findings.push({
            check: 'H',
            code: 'nemawashi_hit_unspoken_number',
            level: 'WARN',
            caseId: sc.id,
            key: makeKey('H', 'nemawashi_hit_unspoken_number', sc.id, `${scopeLabel}:${hook.id}:${cardId}:${tok.canonical}`),
            location: `${scopeLabel}/${hook.id}/${cardId}`,
            message: `hitReaction に「${tok.raw}」が登場しますが、相手発言にも正解カード ${cardId} の pitch にも含まれていません（言われていない数字を先読みして納得している恐れ）。`,
          });
        }
      }
    }
  }
  return checked;
}

export function checkNemawashiDialogueFit(scenarios: CaseScenario[]): SemanticCheckResult {
  const findings: SemanticFinding[] = [];
  let totalChecked = 0;

  for (const sc of scenarios) {
    const nm = sc.nemawashi;
    if (!nm) continue;

    for (const st of nm.stakeholders) {
      totalChecked += checkHooks(
        sc,
        `stakeholder:${st.id}`,
        st.meeting.statement,
        st.meeting.hooks,
        st.meeting.hitReaction,
        findings
      );
      if (st.continuity?.nextConcern?.hooks && st.continuity.nextConcern.hooks.length > 0) {
        const nextHooks = st.continuity.nextConcern.hooks
          .map((nh) => {
            const base = st.meeting.hooks.find((h) => h.id === nh.id);
            return base ? { ...base, text: nh.text } : null;
          })
          .filter((h): h is MeetingHook => Boolean(h));
        totalChecked += checkHooks(
          sc,
          `stakeholder:${st.id}:next`,
          st.continuity.nextConcern.statement,
          nextHooks,
          st.continuity.nextConcern.hitReaction ?? st.meeting.hitReaction,
          findings
        );
      }
    }

    for (const eq of nm.executiveQuestions) {
      totalChecked += checkHooks(
        sc,
        `executive:${eq.id}`,
        eq.meeting.statement,
        eq.meeting.hooks,
        eq.meeting.hitReaction,
        findings
      );
    }
  }

  return {
    findings,
    coverage: [
      {
        check: 'H',
        label: '根回し・決裁対話整合',
        examined: totalChecked,
        total: totalChecked,
        note: '仲間集め・決裁バトルの (懸念 × 正解カードpitch × hitReaction) 先読み数値検査',
      },
    ],
  };
}
