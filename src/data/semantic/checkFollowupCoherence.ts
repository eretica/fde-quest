/**
 * 検査 F: 追撃（追加証言）のカード噛み合い＆旧レベル制表現の残存検査（ADR-0013 拡張）
 *
 * - LEGACY_LEVEL_PHRASING (WARN): 廃止済みレベル解放制の名残表現（手元にあれば / Lv2解放 等）を検知
 * - SAME_SPEAKER_CARD_REPEAT (WARN): 同一話者の親ターゲット→追加証言で同じカードが effectiveCardIds に入る重複を検知
 * - COMMON_CARD_SHADOWS_SPECIALIST (WARN): 別話者であっても、親で共通カードが子証言を開いた際、
 *   子に案件特化カードがあるのに同じ共通カードが effectiveCardIds に居座っているケースを検知
 */
import type { CaseScenario } from '@/types';
import { ALL_COMMON_CARDS } from '@/data/commonCards';
import { makeKey, type SemanticCheckResult, type SemanticFinding } from './types';

const LEGACY_LEVEL_RE = /(手元にあれば|手札にあれば|Lv[23]|レベル[23]|レベルが上が)/;
const COMMON_CARD_ID_SET = new Set(ALL_COMMON_CARDS.map((c) => c.id));

export function checkFollowupCoherence(scenarios: CaseScenario[]): SemanticCheckResult {
  const findings: SemanticFinding[] = [];
  let totalChecked = 0;

  for (const sc of scenarios) {
    const stmtById = new Map(sc.statements.map((s) => [s.id, s]));
    for (const stmt of sc.statements) {
      for (const tgt of stmt.targets) {
        totalChecked += 1;
        // 1) 旧レベル制のコーチング表現チェック
        const reactionGroups = [
          ['reactions', tgt.reactions],
          ['chainReactions', tgt.chainReactions],
          ['unsafeReactions', tgt.unsafeReactions],
        ] as const;
        for (const [groupName, map] of reactionGroups) {
          for (const [cardId, react] of Object.entries(map ?? {})) {
            const fb = react?.coachingFeedback;
            if (fb && LEGACY_LEVEL_RE.test(fb)) {
              const loc = `${stmt.id}/${tgt.id}/${groupName}.${cardId}`;
              findings.push({
                check: 'F',
                code: 'legacy_level_phrasing',
                level: 'WARN',
                caseId: sc.id,
                key: makeKey('F', 'legacy_level_phrasing', sc.id, loc),
                location: loc,
                message: `旧レベル制の名残表現が残っています（ADR-0016 で廃止済み）: 「${fb.slice(0, 60)}…」`,
              });
            }
          }
        }

        // 2) 親→追加証言での同カード2連打チェック
        for (const [cardId, react] of Object.entries(tgt.reactions ?? {})) {
          if (cardId === 'default_miss') continue;
          for (const childStmtId of react.unlockStatementIds ?? []) {
            const childStmt = stmtById.get(childStmtId);
            if (!childStmt) continue;
            const sameSpeaker = childStmt.speakerId === stmt.speakerId;
            for (const ct of childStmt.targets) {
              if (!ct.effectiveCardIds.includes(cardId)) continue;
              if (sameSpeaker) {
                const loc = `${tgt.id}->${ct.id}:${cardId}`;
                findings.push({
                  check: 'F',
                  code: 'same_speaker_card_repeat',
                  level: 'WARN',
                  caseId: sc.id,
                  key: makeKey('F', 'same_speaker_card_repeat', sc.id, loc),
                  location: loc,
                  message: `同一話者(${stmt.speakerId})の追加証言「${ct.phrase}」に親と同じカード ${cardId} が effectiveCardIds に含まれています。別観点カードまたは整理・合意へ整理を検討してください。`,
                });
              } else if (
                COMMON_CARD_ID_SET.has(cardId) &&
                ct.effectiveCardIds.some((id) => !COMMON_CARD_ID_SET.has(id))
              ) {
                const loc = `${tgt.id}->${ct.id}:${cardId}`;
                findings.push({
                  check: 'F',
                  code: 'common_card_shadows_specialist',
                  level: 'WARN',
                  caseId: sc.id,
                  key: makeKey('F', 'common_card_shadows_specialist', sc.id, loc),
                  location: loc,
                  message: `別話者(${childStmt.speakerId})の追加証言「${ct.phrase}」に案件特化カードがあるのに、親と同じ共通カード ${cardId} も effectiveCardIds に含まれています。特化カードを本命にし、${cardId} は partialCardIds へ移すことを検討してください。`,
                });
              }
            }
          }
        }
      }
    }
  }

  return {
    findings,
    coverage: [
      {
        check: 'F',
        label: '追撃整合・旧仕様',
        examined: totalChecked,
        total: totalChecked,
        note: '旧レベル制表現 & 同一話者への同カード2連打',
      },
    ],
  };
}
