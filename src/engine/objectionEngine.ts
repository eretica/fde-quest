import type { DecisionObjection, ObjectionTurnResult } from '@/types';

export function evaluateObjection(
  objection: DecisionObjection,
  selectedPanelIds: string[]
): ObjectionTurnResult {
  const uniqueSelected = Array.from(new Set(selectedPanelIds));
  const matchedCount = uniqueSelected.filter((id) =>
    objection.counterPanelIds.includes(id)
  ).length;

  const required = objection.requiredEvidenceCount;

  const hasMustInclude = (objection.mustIncludePanelIds ?? []).every((id) =>
    uniqueSelected.includes(id)
  );

  if (matchedCount >= required && hasMustInclude && uniqueSelected.length > 0) {
    return {
      objectionId: objection.id,
      selectedPanelIds: uniqueSelected,
      outcome: 'perfect',
      trustDelta: Math.abs(objection.trustReward),
      responseDialogue: objection.successDialogue,
      cutInText: objection.successCutIn,
      coachingFeedback:
        objection.successCoaching ??
        'この根拠は決裁者の本当の懸念に直接答えていました。ヒアリングで掴んだ事実を、相手の言葉で返せたのが勝因です。',
    };
  }

  if (required === 2 && matchedCount >= 1) {
    return {
      objectionId: objection.id,
      selectedPanelIds: uniqueSelected,
      outcome: 'partial',
      trustDelta: -Math.max(5, Math.round(Math.abs(objection.trustPenalty) * 0.4)),
      responseDialogue:
        objection.partialSuccessDialogue ??
        '一理はあるが、もう1つ肝心の懸念に答えきれていないな……',
      cutInText: 'あと一歩！',
      coachingFeedback:
        objection.partialCoaching ??
        '一部は押さえられていますが、決裁者の懸念にはもう1つ別の視点が必要でした。ヒアリングで掴んだ事実をもう1枚組み合わせましょう。',
    };
  }

  return {
    objectionId: objection.id,
    selectedPanelIds: uniqueSelected,
    outcome: 'failed',
    trustDelta: -Math.abs(objection.trustPenalty),
    responseDialogue: objection.failDialogue,
    cutInText: '根拠不足…！',
    coachingFeedback:
      objection.failCoaching ??
      '選んだ根拠は決裁者の本当の懸念に噛み合っていませんでした。相手が何を恐れているかを整理し、それに答えるヒアリング事実（パネル）を選び直す練習をしましょう。',
  };
}
