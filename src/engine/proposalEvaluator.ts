import type {
  CaseScenario,
  PanelRevealState,
  ProposalEvaluation,
  ProposalOptionCard,
  ProposalPlacement,
  ProposalSlotResult,
  ProposalSynergy,
} from '@/types';

/** 根拠パネル未発掘のまま best / accepted を選んだ際のスコア係数 */
export const UNBACKED_SCORE_RATE = 0.7;

export const UNBACKED_FEEDBACK =
  '方針は的確でしたが、裏付けとなる現場確認が不足していたため説得力がやや弱まりました。';

/** 提案戦略カードの根拠パネルを、ヒアリングで実際にすべて発掘できているかを判定する */
export function isProposalOptionUnlocked(
  option: ProposalOptionCard,
  panelStates: Record<string, PanelRevealState>
): boolean {
  return option.requiredPanelIds.every((id) => panelStates[id] === 'unlocked');
}

export function evaluateProposal(
  scenario: CaseScenario,
  placement: ProposalPlacement,
  panelStates: Record<string, PanelRevealState>
): ProposalEvaluation {
  const slotResults: ProposalSlotResult[] = [];
  const validSelectedOptionIds = new Set<string>();

  for (const chapter of scenario.proposalChapters) {
    const selectedOptionId = placement[chapter.slotId] ?? null;
    const matchedOption = selectedOptionId
      ? chapter.options.find((opt) => opt.id === selectedOptionId)
      : undefined;

    if (!matchedOption) {
      slotResults.push({
        slotId: chapter.slotId,
        optionId: null,
        optionTitle: null,
        grade: 'unselected',
        score: 0,
        persuasionStars: 0,
        feedback:
          'この章の提案方針が未選択です。プレゼンで方針不在を突かれる弱点になります。',
      });
      continue;
    }

    validSelectedOptionIds.add(matchedOption.id);

    // 全案は未発掘でも選択可能。根拠パネルをヒアリングで掴めていたかで説得力が変わる
    const hasEvidenceBacking = isProposalOptionUnlocked(matchedOption, panelStates);

    let feedback: string;
    let score = matchedOption.score;
    if (matchedOption.grade === 'risky') {
      feedback =
        matchedOption.riskNote ??
        '顧客の初期要望を鵜呑みにした案です。着工後に大きな炎上リスクがあります。';
    } else if (hasEvidenceBacking) {
      feedback =
        matchedOption.grade === 'best'
          ? '現場で発掘した事実に裏付けられた、極めて説得力の高い提案方針です。'
          : '現場の事実に基づいた堅実な方針です。さらに核心・地雷を掘ると、より踏み込んだ設計に届きます。';
    } else {
      score = matchedOption.score * UNBACKED_SCORE_RATE;
      feedback = UNBACKED_FEEDBACK;
    }

    slotResults.push({
      slotId: chapter.slotId,
      optionId: matchedOption.id,
      optionTitle: matchedOption.title,
      grade: matchedOption.grade,
      score,
      persuasionStars: matchedOption.persuasionStars,
      feedback,
      riskNote: matchedOption.riskNote,
      hasEvidenceBacking,
    });
  }

  const triggeredSynergies: ProposalSynergy[] = scenario.synergies.filter(
    (synergy) =>
      synergy.requiredOptionIds.length > 0 &&
      synergy.requiredOptionIds.every((id) => validSelectedOptionIds.has(id))
  );

  const totalMaxChapterScore = scenario.proposalChapters.reduce((acc, ch) => {
    const chMax = ch.options.reduce((m, opt) => Math.max(m, opt.score), 0);
    return acc + chMax;
  }, 0);

  const earnedChapterScore = slotResults.reduce(
    (acc, item) => acc + item.score,
    0
  );
  const normalizedBaseScore =
    totalMaxChapterScore > 0
      ? (earnedChapterScore / totalMaxChapterScore) * 100
      : 0;
  const synergyBonus = triggeredSynergies.reduce(
    (acc, syn) => acc + syn.bonusScore,
    0
  );

  const totalProposalScore = Math.max(
    0,
    Math.min(100, Math.round(normalizedBaseScore + synergyBonus))
  );

  const riskyCount = slotResults.filter((r) => r.grade === 'risky').length;
  const unselectedCount = slotResults.filter(
    (r) => r.grade === 'unselected'
  ).length;

  return {
    slotResults,
    triggeredSynergies,
    totalProposalScore,
    riskyCount,
    unselectedCount,
  };
}
