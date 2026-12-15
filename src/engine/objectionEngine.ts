import type {
  DecisionObjection,
  ObjectionTurnResult,
  ProposalChapter,
  ProposalOptionCard,
  ProposalPlacement,
} from '@/types';

/** 反論判定で参照する提案書（採用案）。未指定なら従来どおり根拠パネルだけで判定する */
export interface ObjectionProposalContext {
  chapters: ProposalChapter[];
  placement: ProposalPlacement;
}

/** 成功セリフの前提（premiseChapters）と採用案が食い違う章 */
interface PremiseMismatch {
  kind: 'risky' | 'weak' | 'unselected';
  chapter: ProposalChapter;
  option?: ProposalOptionCard;
}

/**
 * 成功セリフが前提とする章の採用案を調べる（ADR-0012）。
 * risky を最優先で返し、次に許容外の grade・未選択を返す。食い違いがなければ null。
 */
export function findPremiseMismatch(
  objection: DecisionObjection,
  proposal: ObjectionProposalContext | undefined
): PremiseMismatch | null {
  if (!proposal || !objection.premiseChapters) return null;
  let weak: PremiseMismatch | null = null;
  for (const chapter of proposal.chapters) {
    const allowed = objection.premiseChapters[chapter.slotId];
    if (!allowed) continue;
    const optionId = proposal.placement[chapter.slotId];
    const option = optionId ? chapter.options.find((o) => o.id === optionId) : undefined;
    if (!option) {
      weak ??= { kind: 'unselected', chapter };
      continue;
    }
    if (option.grade === 'risky') return { kind: 'risky', chapter, option };
    if (!allowed.includes(option.grade)) weak ??= { kind: 'weak', chapter, option };
  }
  return weak;
}

function partialTrustDelta(objection: DecisionObjection): number {
  return -Math.max(5, Math.round(Math.abs(objection.trustPenalty) * 0.4));
}

/** 採用案が危険案のとき: 根拠を知りながら逆の案を出した、という因果で返す */
function riskyPremiseResult(
  objection: DecisionObjection,
  selected: string[],
  m: PremiseMismatch,
  evidencePerfect: boolean
): ObjectionTurnResult {
  const title = m.option?.title ?? '';
  const evidenceNote = evidencePerfect ? '根拠の選び方は合っていましたが' : '根拠の一部は懸念に合っていましたが';
  return {
    objectionId: objection.id,
    selectedPanelIds: selected,
    outcome: 'failed',
    trustDelta: -Math.abs(objection.trustPenalty),
    responseDialogue: `その事実を押さえているなら、なおさら分かりません。提案書は「${title}」になっていますよね。いま示した前提と食い違う案のままでは、賛成できません。`,
    cutInText: '提案と矛盾…！',
    coachingFeedback: `${evidenceNote}、提案書の「${m.chapter.label}」で採用した「${title}」が、その事実と食い違っていました。相手には「分かっていて、なぜこの案なのか」と映ります。根拠を出すだけでなく、採用案そのものを掴んだ事実に合わせて選び直しましょう。`,
  };
}

/** 採用案が懸念に答えきれていない（許容外の grade・未選択）とき: あと一歩として返す */
function weakPremiseResult(
  objection: DecisionObjection,
  selected: string[],
  m: PremiseMismatch
): ObjectionTurnResult {
  const title = m.option?.title ?? '';
  const responseDialogue =
    m.kind === 'unselected'
      ? `事実を押さえているのは分かります。ただ、提案書に「${m.chapter.label}」の方針が書かれていません。それでは、この懸念にどう答えるのかが見えません。`
      : `事実を押さえているのは分かります。ただ、提案書の「${title}」だけでは、この懸念に答えきれていません。そこをどう補うのか、もう一歩示してください。`;
  const coachingFeedback =
    m.kind === 'unselected'
      ? `根拠は懸念に合っていましたが、「${m.chapter.label}」の方針を選んでいなかったため、相手は着地を確かめられませんでした。掴んだ事実を、提案書の採用案に反映させましょう。`
      : `根拠は懸念に合っていましたが、「${m.chapter.label}」で採用した「${title}」には、この懸念に正面から答える設計までは入っていませんでした。掴んだ事実を、採用案の中身まで反映させると論破に届きます。`;
  return {
    objectionId: objection.id,
    selectedPanelIds: selected,
    outcome: 'partial',
    trustDelta: partialTrustDelta(objection),
    responseDialogue,
    cutInText: 'あと一歩！',
    coachingFeedback,
  };
}

export function evaluateObjection(
  objection: DecisionObjection,
  selectedPanelIds: string[],
  proposal?: ObjectionProposalContext
): ObjectionTurnResult {
  const uniqueSelected = Array.from(new Set(selectedPanelIds));
  const matchedCount = uniqueSelected.filter((id) =>
    objection.counterPanelIds.includes(id)
  ).length;

  const required = objection.requiredEvidenceCount;

  const hasMustInclude = (objection.mustIncludePanelIds ?? []).every((id) =>
    uniqueSelected.includes(id)
  );

  const evidencePerfect = matchedCount >= required && hasMustInclude && uniqueSelected.length > 0;
  const evidencePartial = !evidencePerfect && required === 2 && matchedCount >= 1;

  // ADR-0012: 根拠が合っていても、成功セリフの前提と採用案が食い違えば perfect にしない
  if (evidencePerfect || evidencePartial) {
    const mismatch = findPremiseMismatch(objection, proposal);
    if (mismatch?.kind === 'risky') {
      return riskyPremiseResult(objection, uniqueSelected, mismatch, evidencePerfect);
    }
    if (mismatch && evidencePerfect) {
      return weakPremiseResult(objection, uniqueSelected, mismatch);
    }
  }

  if (evidencePerfect) {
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

  if (evidencePartial) {
    return {
      objectionId: objection.id,
      selectedPanelIds: uniqueSelected,
      outcome: 'partial',
      trustDelta: partialTrustDelta(objection),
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
