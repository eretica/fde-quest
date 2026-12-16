import type {
  CaseScenario,
  EvaluationResult,
  FeedbackTag,
  HearingSessionState,
  RequirementPanel,
  SkillCard,
} from '@/types';

export interface TimelineTurnSummary {
  turn: number;
  actionLabel: string;
  targetPhrase?: string;
  trustDelta: number;
  feedbackTag: FeedbackTag;
  revealedPanelCodes: string[];
  comboLabel?: string;
  questionChoiceGrade?: 'best' | 'ok' | 'bad';
  inspiredCardNames: string[];
  coachingFeedback: string;
}

export interface StumblePoint {
  kind: 'miss_turn' | 'choice_suboptimal' | 'left_hinted';
  turn?: number;
  headline: string;
  whatHappened: string;
  betterMove: string;
}

export interface AlternativeApproachHint {
  panelCode: string;
  panelFogTitle: string;
  severity: RequirementPanel['severity'];
  currentState: 'locked' | 'hinted';
  entryTopicLabel: string;
  entryPhrase: string;
  suggestedCardNames: string[];
  inspireTip?: string;
}

export interface ModelRouteStep {
  step: number;
  phaseLabel: string;
  topicLabel: string;
  targetPhrase?: string;
  cardName: string;
  panelCode: string;
  panelTitle: string;
  hasChoice: boolean;
}

export interface DebriefReport {
  timeline: TimelineTurnSummary[];
  stumblePoints: StumblePoint[];
  alternativeApproaches: AlternativeApproachHint[];
  openingStrategyHint: string;
  /** 段階開示: Sランク到達時のみ完全モデルルートを開示（A以下は null） */
  modelRoute: ModelRouteStep[] | null;
  /** A以下向け: あと何枚発掘・何を改善すればモデルルート級の動きになるか */
  summaryHeadline: string;
}

function getCardName(
  cardId: string,
  cardsById: Record<string, SkillCard>
): string {
  return cardsById[cardId]?.shortName ?? cardsById[cardId]?.name ?? cardId;
}

/** 信頼の増減を符号付きで表す（+5 / -4 / ±0） */
function signedTrust(delta: number): string {
  if (delta > 0) return `+${delta}`;
  if (delta < 0) return `${delta}`;
  return '±0';
}

/**
 * コーチング本文の「（信頼-8）」は減点そのものの大きさで、ほかの加点と相殺されると見出しの増減と食い違う。
 * 食い違うときだけ「差し引き」を書き添える。
 */
function reconcileTrustNote(text: string, delta: number): string {
  // 尋問疲れの説明文（cardHearingEngine の INTERROGATION_FATIGUE_COACHING）だけを対象にする。案件側の助言文の「信頼-8」は触らない
  return text.replace(/信頼が下がります（信頼-(\d+)）/g, (m, n: string) =>
    -Number(n) === delta
      ? m
      : `信頼が下がります（この減点は信頼-${n}。ほかの加点と差し引きで、このターンの信頼は${signedTrust(delta)}）`
  );
}

function stripInternalTerms(text: string): string {
  return text.replace(/[（(]hinted[）)]/g, '');
}

/** パネル名を鉤括弧で囲む。中に「」を含むなら二重カギ */
function quotePanel(title: string): string {
  return title.includes('「') ? `『${title}』` : `「${title}」`;
}

/** ハイリスクカードの前に掘っておく言葉（必要な根拠パネルの入口） */
function prerequisitePhrases(
  scenario: CaseScenario,
  cond: CaseScenario['statements'][number]['targets'][number]['highRiskSafeCondition']
): string[] {
  const need = [...(cond?.requiredUnlockedPanelIds ?? []), ...(cond?.requiredHintedPanelIds ?? [])];
  return need
    .map((pid) =>
      scenario.statements.flatMap((st) => st.targets).find((t) => t.panelId === pid)?.phrase
    )
    .filter((x, i, arr): x is string => Boolean(x) && arr.indexOf(x) === i)
    .slice(0, 2);
}

/** 効くカードを早すぎるタイミングで出したときの助言（先に押さえるべき根拠を、入口の言葉で示す） */
function orderAdvice(
  scenario: CaseScenario,
  cond: CaseScenario['statements'][number]['targets'][number]['highRiskSafeCondition']
): string {
  const entries = prerequisitePhrases(scenario, cond);
  if (entries.length > 0) {
    return `根拠を握る前に切り込んだこと。先に${entries.map((e) => `『${e}』`).join('や')}を掘って業務の実態を押さえてから、同じカードで切り込む。`;
  }
  if (cond?.minTrust) {
    return `信頼が足りないうちに切り込んだこと。先に相手の話を聞いて信頼を積んでから、同じカードで切り込む。`;
  }
  return '相手の話の裏付けがまだ無いうちに切り込んだこと。先に数字や業務の実態を押さえてから、同じカードで切り込む。';
}

export function buildDebriefReport(
  scenario: CaseScenario,
  hearing: HearingSessionState | null,
  result: EvaluationResult,
  cardsById: Record<string, SkillCard>
): DebriefReport {
  const panelsById = Object.fromEntries(scenario.panels.map((p) => [p.id, p]));
  const unlockedSet = new Set(result.unlockedPanelIds);
  const panelStates = hearing?.panelStates ?? {};

  // 1. 今回のあなたの商談フロー（タイムライン）
  const timeline: TimelineTurnSummary[] = (hearing?.logs ?? []).map((log) => ({
    turn: log.turn,
    actionLabel: log.actionLabel,
    targetPhrase: log.targetPhrase,
    trustDelta: log.trustDelta,
    feedbackTag: log.feedbackTag,
    revealedPanelCodes: log.revealedPanelIds
      .map((pid) => panelsById[pid]?.code)
      .filter((c): c is string => Boolean(c)),
    comboLabel: log.comboLabel,
    questionChoiceGrade: log.questionChoiceGrade,
    inspiredCardNames: (log.inspiredCardIds ?? []).map((cid) =>
      getCardName(cid, cardsById)
    ),
    coachingFeedback: log.coachingFeedback,
  }));

  // 2. つまずき・もったいなかったポイント（最大4件）
  const stumblePoints: StumblePoint[] = [];

  for (const log of hearing?.logs ?? []) {
    if (stumblePoints.length >= 4) break;
    if (log.feedbackTag === 'miss' || log.trustDelta < 0) {
      // 対象フレーズから本来有効だったカードを特定
      let betterMove = log.coachingFeedback;
      // 実際に使ったカードか（ログは正式名、表示は略称のことがあるので両方で照合する）
      const isUsedCard = (cid: string) =>
        cid === log.actionLabel ||
        cardsById[cid]?.name === log.actionLabel ||
        getCardName(cid, cardsById) === log.actionLabel;
      if (log.targetPhrase) {
        for (const st of scenario.statements) {
          const t = st.targets.find((item) => item.phrase === log.targetPhrase);
          if (t && t.effectiveCardIds.length > 0) {
            // 実際に使ったカードは再提案しない。使ったカード自体が有効だったなら、崩れた原因（順序・聞き方の選び方）に触れる
            const usedEffective = t.effectiveCardIds.some(isUsedCard);
            const others = t.effectiveCardIds.filter((cid) => !isUsedCard(cid));
            if (usedEffective && (log.questionChoiceGrade === 'ok' || log.questionChoiceGrade === 'bad')) {
              betterMove = `『${t.phrase}』に「${log.actionLabel}」を当てた切り口は合っていた。崩れたのは聞き方の選び方で、${
                log.questionChoiceGrade === 'bad' ? '相手を問い詰める・決めつける言い回し' : '相手の言葉を拾いきれない言い回し'
              }を選んだこと。同じカードでも、相手の言葉を拾って事実と確認を組み合わせた聞き方を選ぶ。`;
            } else if (usedEffective) {
              betterMove = `『${t.phrase}』に「${log.actionLabel}」を当てた切り口は合っていた。崩れたのは出す順番で、${orderAdvice(
                scenario,
                t.highRiskSafeCondition
              )}`;
            } else if (others.length > 0) {
              const effNames = others
                .slice(0, 2)
                .map((cid) => `「${getCardName(cid, cardsById)}」`)
                .join(' や ');
              betterMove = `『${t.phrase}』には ${effNames} で切り込むと確かな手がかり・確定に繋がります。`;
            }
            break;
          }
        }
      }
      // 直前の説明（whatHappened）と同じ文を「次の一手」に繰り返さない
      if (betterMove === log.coachingFeedback) {
        betterMove = /同じ質問の繰り返し|詰問/.test(log.coachingFeedback)
          ? '同じ相手に同じ系統の確認を続けない。別の言葉を掘るか、整理・合意で一度まとめてから次を聞く。'
          : log.targetPhrase
            ? `『${log.targetPhrase}』で相手が気にしていることを先に確かめ、それに合う切り口（数字・業務の実態・目的など）を選び直す。`
            : '盤面全体に使うカードは、相手の発言の輪郭が見えてから出す。先に黄色マーカーの言葉を掘って手がかりを集める。';
      }
      stumblePoints.push({
        kind: 'miss_turn',
        turn: log.turn,
        headline: `T${log.turn}：${log.actionLabel}${log.targetPhrase ? ` → 『${log.targetPhrase}』` : ''}（このターンの信頼 ${signedTrust(log.trustDelta)}）`,
        whatHappened: reconcileTrustNote(log.coachingFeedback, log.trustDelta),
        betterMove,
      });
    } else if (
      log.questionChoiceGrade === 'ok' ||
      log.questionChoiceGrade === 'bad'
    ) {
      stumblePoints.push({
        kind: 'choice_suboptimal',
        turn: log.turn,
        headline: `T${log.turn}：勝負どころの切り出し／合意選択（${log.questionChoiceGrade === 'ok' ? 'まずまず' : '噛み合わず'}）`,
        whatHappened: `『${log.targetPhrase ?? log.actionLabel}』の3択でベストな言い回しを逃しました。`,
        betterMove:
          '相手を責めず・リスクを曖昧にせず「現場の事実＋現実的な確認・合意」を選ぶと、一撃確定＆信頼ボーナスが取れます。',
      });
    }
  }

  // hinted のまま未確定だったパネル
  for (const panel of scenario.panels) {
    if (stumblePoints.length >= 4) break;
    if (panelStates[panel.id] === 'hinted' && !unlockedSet.has(panel.id)) {
      const targetEntry = scenario.statements
        .flatMap((st) => st.targets.map((t) => ({ st, t })))
        .find(({ t }) => t.panelId === panel.id);
      const finishCards = targetEntry
        ? [
            ...Object.keys(targetEntry.t.chainReactions ?? {}),
            ...targetEntry.t.effectiveCardIds,
          ]
            .filter((v, i, arr) => arr.indexOf(v) === i)
            .slice(0, 2)
            .map((cid) => `「${getCardName(cid, cardsById)}」`)
            .join(' や ')
        : '案件特化カードや「整理・合意」';
      stumblePoints.push({
        kind: 'left_hinted',
        headline: `${quotePanel(panel.fogTitle || panel.title)}が輪郭止まりで未確定`,
        whatHappened: `手がかりまでは掴めていましたが、最後の裏取り・確定まで届きませんでした。`,
        betterMove: `輪郭が出た後に ${finishCards} を重ねるとチェイン確定でき、決裁者戦の武器になります！`,
      });
    }
  }

  // 3. 次回試せる別アプローチ（未確定パネル向け・地雷優先・最大4件）
  const missingPanels = scenario.panels
    .filter((p) => !unlockedSet.has(p.id))
    .sort((a, b) => {
      const order = { critical_landmine: 0, core: 1, bonus: 2 };
      return order[a.severity] - order[b.severity];
    });

  const alternativeApproaches: AlternativeApproachHint[] = [];
  for (const panel of missingPanels.slice(0, 4)) {
    const match = scenario.statements
      .flatMap((st) => st.targets.map((t) => ({ st, t })))
      .find(({ t }) => t.panelId === panel.id);

    if (match) {
      const cardIds = match.t.effectiveCardIds.slice(0, 2);
      const suggestedCardNames = cardIds.map((cid) =>
        getCardName(cid, cardsById)
      );
      const inspiredCard = cardIds
        .map((cid) => cardsById[cid])
        .find((c) => Boolean(c?.inspireWhen));

      // 今回この言葉に同じカードを出して崩れていたら、カードの再提案だけで終わらせず順序を添える
      const failedEarly = (hearing?.logs ?? []).find(
        (log) =>
          log.targetPhrase === match.t.phrase &&
          (log.feedbackTag === 'miss' || log.trustDelta < 0) &&
          cardIds.some((cid) => cardsById[cid]?.name === log.actionLabel || getCardName(cid, cardsById) === log.actionLabel)
      );
      const before = failedEarly ? prerequisitePhrases(scenario, match.t.highRiskSafeCondition) : [];
      const orderTip = failedEarly
        ? before.length > 0
          ? `⏱ 今回は「${failedEarly.actionLabel}」を出すのが早すぎました。先に${before.map((e) => `『${e}』`).join('や')}を掘って根拠を握ってから使いましょう`
          : `⏱ 今回は「${failedEarly.actionLabel}」で崩れました。同じカードでも、相手の言葉を拾った聞き方を選び直しましょう`
        : undefined;
      alternativeApproaches.push({
        panelCode: panel.code,
        panelFogTitle: panel.fogTitle,
        severity: panel.severity,
        currentState: panelStates[panel.id] === 'hinted' ? 'hinted' : 'locked',
        entryTopicLabel: match.st.initiallyVisible
          ? match.st.topicLabel
          : `${match.st.topicLabel}（他発言の深掘りで出現）`,
        entryPhrase: match.t.phrase,
        suggestedCardNames,
        inspireTip:
          orderTip ??
          (inspiredCard?.inspireWhen
            ? `💡「${inspiredCard.shortName}」は商談中のひらめき（${inspiredCard.inspireWhen.hintLabel}）で手札に加わります`
            : undefined),
      });
    } else if (scenario.globalCardActions) {
      const gAction = scenario.globalCardActions.find((g) =>
        g.reaction.additionalPanelUpdates?.some((u) => u.panelId === panel.id)
      );
      if (gAction) {
        const gCard = cardsById[gAction.cardId];
        alternativeApproaches.push({
          panelCode: panel.code,
          panelFogTitle: panel.fogTitle,
          severity: panel.severity,
          currentState: panelStates[panel.id] === 'hinted' ? 'hinted' : 'locked',
          entryTopicLabel: '盤面全体への切り出し',
          entryPhrase: '（ターゲット指定なしで使用）',
          suggestedCardNames: [getCardName(gAction.cardId, cardsById)],
          inspireTip: gCard?.inspireWhen
            ? `💡「${gCard.shortName}」は「${gCard.inspireWhen.hintLabel}」でひらめきます`
            : undefined,
        });
      }
    }
  }

  // 4. 序盤の組み立てヒント（初期証言のコア／地雷起点から動的生成）
  const initialTargets = scenario.statements
    .filter((st) => st.initiallyVisible)
    .flatMap((st) => st.targets.map((t) => ({ st, t })));
  const openerPicks = initialTargets.slice(0, 2);
  const openingStrategyHint =
    openerPicks.length >= 2
      ? `まずは初期証言の『${openerPicks[0]!.t.phrase}』や『${openerPicks[1]!.t.phrase}』から着手し、数字・実態の輪郭を掴むのがおすすめ。輪郭が出ると追加証言や💡ひらめきカードが連鎖して、後半の重要な地雷・突破口まで一気に道が開けます！`
      : 'まずは初期証言の黄色マーカーから定量事実と実態の輪郭を掴み、追加証言や💡ひらめきカードを引き出してから整理・合意へ繋ぐのが王道フローです！';

  // 5. 段階開示：Sランク到達時のみ「完全モデルルート」を開示
  let modelRoute: ModelRouteStep[] | null = null;
  if (result.rank === 'S') {
    const steps: ModelRouteStep[] = [];
    const coveredPanelIds = new Set<string>();
    const orderedPanels = [...scenario.panels].sort((a, b) => {
      const catOrder: Record<string, number> = {
        root_cause: 0,
        metric: 1,
        landmine: 2,
        constraint: 3,
        stakeholder: 4,
        past_failure: 5,
        breakthrough: 6,
      };
      return (catOrder[a.category] ?? 9) - (catOrder[b.category] ?? 9);
    });

    for (const panel of orderedPanels) {
      if (coveredPanelIds.has(panel.id)) continue;
      const targetMatch = scenario.statements
        .flatMap((st) => st.targets.map((t) => ({ st, t })))
        .find(({ t }) => t.panelId === panel.id && t.effectiveCardIds.length > 0);

      if (targetMatch) {
        const bestCardId = targetMatch.t.effectiveCardIds[0]!;
        coveredPanelIds.add(panel.id);
        steps.push({
          step: steps.length + 1,
          phaseLabel:
            panel.severity === 'critical_landmine'
              ? '地雷看破'
              : panel.category === 'breakthrough'
                ? '突破口'
                : '要件確定',
          topicLabel: targetMatch.st.topicLabel,
          targetPhrase: targetMatch.t.phrase,
          cardName: getCardName(bestCardId, cardsById),
          panelCode: panel.code,
          panelTitle: panel.title,
          hasChoice: Boolean(targetMatch.t.questionChoices?.[bestCardId]?.length),
        });
      } else {
        const gAction = scenario.globalCardActions?.find((g) =>
          g.reaction.additionalPanelUpdates?.some((u) => u.panelId === panel.id)
        );
        if (gAction) {
          coveredPanelIds.add(panel.id);
          steps.push({
            step: steps.length + 1,
            phaseLabel: '全体突破口',
            topicLabel: '盤面全体（ターゲット指定なし）',
            cardName: getCardName(gAction.cardId, cardsById),
            panelCode: panel.code,
            panelTitle: panel.title,
            hasChoice: false,
          });
        }
      }
    }
    modelRoute = steps;
  }

  const summaryHeadline =
    result.rank === 'S'
      ? 'すべての重要論点と地雷を押さえた理想的な商談展開でした！'
      : `今回確定できた証拠は ${result.unlockedPanelIds.length}/${scenario.panels.length} 枚。下の「つまずき点」と「別アプローチ」を試して再挑戦すると、一気に展開が変わります！`;

  return {
    timeline,
    // 内部語（hinted）は画面に出さない（案件側のコーチング文に混ざっていることがある）
    stumblePoints: stumblePoints.map((pt) => ({
      ...pt,
      headline: stripInternalTerms(pt.headline),
      whatHappened: stripInternalTerms(pt.whatHappened),
      betterMove: stripInternalTerms(pt.betterMove),
    })),
    alternativeApproaches,
    openingStrategyHint,
    modelRoute,
    summaryHeadline,
  };
}
