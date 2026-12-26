/**
 * 決定論的な構造化会話フロー出力（JSON + レビュー用Markdown台本）。
 *
 * 乱数・現在時刻を一切含めず、同一シナリオに対して常にバイト単位で同一の
 * 構造化JSON（dialogue-flow-<caseId>.json）と人間・LLMレビュアーが通読できる
 * 時系列会話台本（dialogue-flow-<caseId>.md）を出力する。
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { SCENARIOS, SCENARIOS_BY_ID, getScenarioCards } from '@/data';
import { splitCoachingFeedback } from '@/engine/coachingFeedbackSplit';
import type {
  CaseScenario,
  ClientStatement,
  HearingReaction,
  QuestionChoice,
  SkillCard,
  StatementTarget,
} from '@/types';
import type { MeetingHook, NemawashiConfig } from '@/types/nemawashi';

// ---------- 構造化スキーマ ----------

interface StructuredChoiceExchange {
  choiceId: string;
  grade: 'best' | 'ok' | 'bad';
  playerUtterance: string;
  replySpeaker: string;
  replyDialogue: string;
  expression: string;
  trustDelta: number;
  revealTo: string | null;
  coachingPoint: string;
  coachingNextHint: string | null;
  recoveryChoices?: Array<{
    recoveryId: string;
    isCorrect: boolean;
    playerUtterance: string;
    replyDialogue: string;
    trustDelta: number;
    revealTo: string | null;
    coachingPoint: string;
    coachingNextHint: string | null;
  }>;
}

interface StructuredHearingExchange {
  cardId: string;
  cardName: string;
  relation: 'effective' | 'partial' | 'bad' | 'unsafe' | 'default_miss';
  stage: 'initial' | 'chain';
  playerQuestion: string;
  replySpeaker: string;
  replyDialogue: string;
  expression: string;
  trustDelta: number;
  revealTo: string | null;
  additionalPanelUpdates: Array<{ panelId: string; panelCode: string; revealTo: string }>;
  unlockStatementIds: string[];
  feedbackTag: string;
  coachingPoint: string;
  coachingNextHint: string | null;
  questionChoices?: StructuredChoiceExchange[];
}

interface StructuredTargetFlow {
  targetId: string;
  phrase: string;
  panelId: string;
  panelCode: string;
  panelTitle: string;
  effectiveCards: string[];
  partialCards: string[];
  badCards: string[];
  highRiskSafeCondition?: {
    requiredHintedPanelIds?: string[];
    requiredUnlockedPanelIds?: string[];
    minTrust?: number;
  };
  exchanges: StructuredHearingExchange[];
}

interface StructuredStatementFlow {
  order: number;
  statementId: string;
  topicLabel: string;
  speakerId: string;
  speakerName: string;
  speakerRole: string;
  initiallyVisible: boolean;
  unlockedBy: string[];
  text: string;
  targets: StructuredTargetFlow[];
}

interface StructuredHookPair {
  hookId: string;
  hookText: string;
  topic: string;
  fitExchanges: Array<{
    cardId: string;
    cardHeadline: string;
    playerPitch: string;
    opponentReply: string;
    followUp?: string;
    followUpCoaching?: string;
  }>;
  missReaction: string;
  missCoaching: string;
}

interface StructuredStakeholderFlow {
  stakeholderId: string;
  characterName: string;
  departmentLabel: string;
  responsibility: string;
  openingConcern: string;
  initialMeeting: {
    statement: string;
    hooks: StructuredHookPair[];
    hitReaction: string;
  };
  continuityNextConcern?: {
    settledHookIds: string[];
    statement: string;
    hooks: StructuredHookPair[];
    hitReaction: string;
  };
  choices: Array<{
    choiceId: string;
    quality: 'best' | 'ok' | 'bad';
    playerProposal: string;
    opponentReply: string;
    agreementClause?: string;
    coaching: string;
  }>;
  approaches: Array<{
    approachId: string;
    label: string;
    requiredPanelIds: string[];
    alliedDialogue: string;
    conditionalDialogue: string;
    holdDialogue: string;
    endorsementTitle: string;
    endorsementCondition: string;
  }>;
  recovery?: {
    panelId: string;
    promptLabel: string;
    recoveryDialogue: string;
    coaching: string;
  };
}

interface StructuredExecutiveFlow {
  order: number;
  questionId: string;
  theme: string;
  questionText: string;
  statement: string;
  hooks: StructuredHookPair[];
  hitReaction: string;
  blockerStakeholderId?: string;
  interjection?: string;
  secondStrike?: {
    challenge: string;
    assistLine: string;
  };
  policies: Array<{
    policyId: string;
    label: string;
    summary: string;
    scopeKind: string;
    isDangerous: boolean;
    requiredPanelIds: string[];
    requiredAnyPanelIds: string[];
    capIfMissingPanelIds: string[];
    agreementClause?: string;
    comboDialogue?: string;
    passDialogue: string;
    partialDialogue: string;
    failDialogue: string;
    coaching: string;
    burnoutTitle?: string;
    burnoutStory?: string;
  }>;
}

export interface DialogueFlowExport {
  schemaVersion: '1.0';
  deterministic: true;
  caseId: string;
  caseCode: string;
  title: string;
  level: number;
  briefing: {
    clientName: string;
    industry: string;
    senderName: string;
    senderTitle: string;
    emailSubject: string;
    emailBody: string;
    budgetHint: string;
    deadlineHint: string;
    preSharedMaterials: Array<{
      id: string;
      title: string;
      docType: string;
      summary: string;
      bullets: string[];
    }>;
  };
  characters: Array<{
    id: string;
    name: string;
    role: string;
    personality: string;
  }>;
  panels: Array<{
    id: string;
    code: string;
    category: string;
    severity: string;
    title: string;
    summary: string;
  }>;
  cards: Array<{
    id: string;
    name: string;
    category: string;
    actionPreview: string;
  }>;
  hearing: {
    statements: StructuredStatementFlow[];
    globalCardActions: Array<{
      cardId: string;
      cardName: string;
      minUnlockedPanels?: number;
      requiredPanelIds: string[];
      playerQuestion: string;
      replySpeaker: string;
      replyDialogue: string;
      coachingPoint: string;
      coachingNextHint: string | null;
    }>;
    interruptEvent?: {
      id: string;
      triggerAfterTurn: number;
      speakerName: string;
      title: string;
      promptDialogue: string;
      choices: Array<{
        id: string;
        grade: string;
        label: string;
        utterance: string;
        replyDialogue: string;
        trustDelta: number;
        coaching: string;
      }>;
    };
  };
  nemawashi?: {
    executiveCharacterName: string;
    stakeholders: StructuredStakeholderFlow[];
    executiveQuestions: StructuredExecutiveFlow[];
  };
  summaryStats: {
    statementCount: number;
    targetCount: number;
    hearingExchangeCount: number;
    stakeholderCount: number;
    executiveQuestionCount: number;
  };
}

// ---------- ヘルパー ----------

function resolveSpeakerName(
  scenario: CaseScenario,
  speakerId: string | undefined,
  fallbackId: string
): { id: string; name: string; role: string } {
  const id = speakerId ?? fallbackId;
  const ch = scenario.characters.find((c) => c.id === id);
  return {
    id,
    name: ch?.name ?? id,
    role: ch?.role ?? '',
  };
}

function orderStatementsTopologically(scenario: CaseScenario): Array<{
  statement: ClientStatement;
  unlockedBy: string[];
}> {
  const unlockedByMap = new Map<string, Set<string>>();
  for (const st of scenario.statements) {
    unlockedByMap.set(st.id, new Set());
  }
  for (const st of scenario.statements) {
    for (const t of st.targets) {
      const allReactions: Array<[string, HearingReaction | undefined]> = [
        ...Object.entries(t.reactions),
        ...Object.entries(t.chainReactions ?? {}),
        ...Object.entries(t.unsafeReactions ?? {}),
      ];
      for (const [cardId, r] of allReactions) {
        if (!r?.unlockStatementIds) continue;
        for (const uid of r.unlockStatementIds) {
          unlockedByMap.get(uid)?.add(`${t.id}/${cardId}`);
        }
      }
    }
  }
  // 初期表示を先、追加証言を宣言順で並べる（宣言順自体が解放順のため安定かつ決定論的）
  const initial = scenario.statements.filter((s) => s.initiallyVisible);
  const additional = scenario.statements.filter((s) => !s.initiallyVisible);
  return [...initial, ...additional].map((statement) => ({
    statement,
    unlockedBy: [...(unlockedByMap.get(statement.id) ?? [])].sort(),
  }));
}

function buildChoiceExchanges(
  scenario: CaseScenario,
  fallbackSpeakerId: string,
  baseReaction: HearingReaction,
  choices: QuestionChoice[]
): StructuredChoiceExchange[] {
  return choices.map((c) => {
    const replySpeaker = resolveSpeakerName(
      scenario,
      baseReaction.speakerId,
      fallbackSpeakerId
    ).name;
    const replyDialogue = c.dialogueOverride ?? baseReaction.dialogue;
    const expression = c.expressionOverride ?? baseReaction.expression;
    const trustDelta = c.trustDeltaOverride ?? baseReaction.trustDelta;
    const revealTo =
      c.grade === 'bad'
        ? (c.revealOverride ?? null)
        : (c.revealOverride ?? baseReaction.revealTo ?? null);
    const split = splitCoachingFeedback(c.coachingFeedback);
    return {
      choiceId: c.id,
      grade: c.grade,
      playerUtterance: c.utterance,
      replySpeaker,
      replyDialogue,
      expression,
      trustDelta,
      revealTo,
      coachingPoint: split.point,
      coachingNextHint: split.nextHint,
      recoveryChoices: c.recoveryChoices?.map((rc) => {
        const rcSplit = splitCoachingFeedback(rc.coachingFeedback);
        return {
          recoveryId: rc.id,
          isCorrect: rc.isCorrect,
          playerUtterance: rc.utterance,
          replyDialogue: rc.dialogue,
          trustDelta: rc.trustDelta,
          revealTo: rc.revealTo ?? null,
          coachingPoint: rcSplit.point,
          coachingNextHint: rcSplit.nextHint,
        };
      }),
    };
  });
}

function buildReactionExchange(
  scenario: CaseScenario,
  cardsById: Map<string, SkillCard>,
  panelsById: Map<string, string>,
  statementSpeakerId: string,
  target: StatementTarget,
  cardId: string,
  relation: StructuredHearingExchange['relation'],
  stage: 'initial' | 'chain',
  reaction: HearingReaction
): StructuredHearingExchange {
  const card = cardsById.get(cardId);
  const replySpeaker = resolveSpeakerName(scenario, reaction.speakerId, statementSpeakerId).name;
  const split = splitCoachingFeedback(reaction.coachingFeedback);
  const qChoices =
    stage === 'initial' && relation !== 'unsafe' ? target.questionChoices?.[cardId] : undefined;
  return {
    cardId,
    cardName: card?.name ?? cardId,
    relation,
    stage,
    playerQuestion: reaction.playerQuestion,
    replySpeaker,
    replyDialogue: reaction.dialogue,
    expression: reaction.expression,
    trustDelta: reaction.trustDelta,
    revealTo: reaction.revealTo ?? null,
    additionalPanelUpdates: (reaction.additionalPanelUpdates ?? []).map((u) => ({
      panelId: u.panelId,
      panelCode: panelsById.get(u.panelId) ?? u.panelId,
      revealTo: u.revealTo,
    })),
    unlockStatementIds: reaction.unlockStatementIds ?? [],
    feedbackTag: reaction.feedbackTag,
    coachingPoint: split.point,
    coachingNextHint: split.nextHint,
    questionChoices: qChoices
      ? buildChoiceExchanges(scenario, statementSpeakerId, reaction, qChoices)
      : undefined,
  };
}

function buildHookPairs(
  cfg: NemawashiConfig,
  hooks: MeetingHook[],
  hitReaction: string
): StructuredHookPair[] {
  const isMulti = hooks.length > 1;
  return hooks.map((h) => ({
    hookId: h.id,
    hookText: h.text,
    topic: h.topic,
    fitExchanges: h.fitCardIds.map((cardId) => {
      const face = cfg.cardFaces[cardId];
      const ack = h.acknowledgementByCardId?.[cardId];
      return {
        cardId,
        cardHeadline: face?.headline ?? cardId,
        playerPitch: face?.pitch ?? '',
        opponentReply: ack ?? hitReaction,
        followUp: isMulti ? h.followUp : undefined,
        followUpCoaching: isMulti ? h.followUpCoaching : undefined,
      };
    }),
    missReaction: h.missReaction,
    missCoaching: h.missCoaching,
  }));
}

export function buildDialogueFlow(scenario: CaseScenario): DialogueFlowExport {
  const allCards = getScenarioCards(scenario);
  const cardsById = new Map<string, SkillCard>(allCards.map((c) => [c.id, c]));
  const panelsById = new Map<string, string>(scenario.panels.map((p) => [p.id, p.code]));
  const panelTitlesById = new Map<string, string>(scenario.panels.map((p) => [p.id, p.title]));

  const orderedStatements = orderStatementsTopologically(scenario);
  let totalTargets = 0;
  let totalHearingExchanges = 0;

  const statements: StructuredStatementFlow[] = orderedStatements.map(
    ({ statement, unlockedBy }, idx) => {
      const sp = resolveSpeakerName(scenario, statement.speakerId, statement.speakerId);
      const targets: StructuredTargetFlow[] = statement.targets.map((t) => {
        totalTargets += 1;
        const exchanges: StructuredHearingExchange[] = [];
        const seenInitial = new Set<string>();

        const pushInitial = (
          cardId: string,
          relation: StructuredHearingExchange['relation']
        ) => {
          if (seenInitial.has(cardId)) return;
          const r = t.reactions[cardId];
          if (!r) return;
          seenInitial.add(cardId);
          exchanges.push(
            buildReactionExchange(
              scenario,
              cardsById,
              panelsById,
              statement.speakerId,
              t,
              cardId,
              relation,
              'initial',
              r
            )
          );
        };

        for (const cid of t.effectiveCardIds) pushInitial(cid, 'effective');
        for (const cid of t.partialCardIds ?? []) pushInitial(cid, 'partial');
        for (const cid of t.badCardIds ?? []) pushInitial(cid, 'bad');
        // reactions に定義されているその他の個別反応
        for (const cid of Object.keys(t.reactions)) {
          if (cid === 'default_miss') continue;
          pushInitial(cid, 'partial');
        }
        // unsafeReactions（時期尚早・根拠不足のハイリスク失敗）
        for (const [cid, r] of Object.entries(t.unsafeReactions ?? {})) {
          if (!r) continue;
          exchanges.push(
            buildReactionExchange(
              scenario,
              cardsById,
              panelsById,
              statement.speakerId,
              t,
              cid,
              'unsafe',
              'initial',
              r
            )
          );
        }
        // chainReactions（深掘り2手目）
        for (const [cid, r] of Object.entries(t.chainReactions ?? {})) {
          if (!r) continue;
          const rel = t.effectiveCardIds.includes(cid) ? 'effective' : 'partial';
          exchanges.push(
            buildReactionExchange(
              scenario,
              cardsById,
              panelsById,
              statement.speakerId,
              t,
              cid,
              rel,
              'chain',
              r
            )
          );
        }
        // default_miss
        if (t.reactions.default_miss) {
          exchanges.push(
            buildReactionExchange(
              scenario,
              cardsById,
              panelsById,
              statement.speakerId,
              t,
              'default_miss',
              'default_miss',
              'initial',
              t.reactions.default_miss
            )
          );
        }

        totalHearingExchanges += exchanges.length;
        return {
          targetId: t.id,
          phrase: t.phrase,
          panelId: t.panelId,
          panelCode: panelsById.get(t.panelId) ?? t.panelId,
          panelTitle: panelTitlesById.get(t.panelId) ?? '',
          effectiveCards: t.effectiveCardIds.map((id) => cardsById.get(id)?.name ?? id),
          partialCards: (t.partialCardIds ?? []).map((id) => cardsById.get(id)?.name ?? id),
          badCards: (t.badCardIds ?? []).map((id) => cardsById.get(id)?.name ?? id),
          highRiskSafeCondition: t.highRiskSafeCondition,
          exchanges,
        };
      });

      return {
        order: idx + 1,
        statementId: statement.id,
        topicLabel: statement.topicLabel,
        speakerId: sp.id,
        speakerName: sp.name,
        speakerRole: sp.role,
        initiallyVisible: statement.initiallyVisible,
        unlockedBy,
        text: statement.text,
        targets,
      };
    }
  );

  const globalCardActions = (scenario.globalCardActions ?? []).map((ga) => {
    const card = cardsById.get(ga.cardId);
    const sp = resolveSpeakerName(
      scenario,
      ga.reaction.speakerId,
      scenario.characters[0]?.id ?? ''
    );
    const split = splitCoachingFeedback(ga.reaction.coachingFeedback);
    return {
      cardId: ga.cardId,
      cardName: card?.name ?? ga.cardId,
      minUnlockedPanels: ga.minUnlockedPanels,
      requiredPanelIds: ga.requiredPanelIds ?? [],
      playerQuestion: ga.reaction.playerQuestion,
      replySpeaker: sp.name,
      replyDialogue: ga.reaction.dialogue,
      coachingPoint: split.point,
      coachingNextHint: split.nextHint,
    };
  });

  const interruptEvent = scenario.interruptEvent
    ? {
        id: scenario.interruptEvent.id,
        triggerAfterTurn: scenario.interruptEvent.triggerAfterTurn,
        speakerName: resolveSpeakerName(
          scenario,
          scenario.interruptEvent.speakerId,
          scenario.characters[0]?.id ?? ''
        ).name,
        title: scenario.interruptEvent.title,
        promptDialogue: scenario.interruptEvent.promptDialogue,
        choices: scenario.interruptEvent.choices.map((ch) => ({
          id: ch.id,
          grade: ch.grade,
          label: ch.label,
          utterance: ch.utterance,
          replyDialogue: ch.replyDialogue,
          trustDelta: ch.trustDelta,
          coaching: ch.coachingFeedback,
        })),
      }
    : undefined;

  let nemawashi: DialogueFlowExport['nemawashi'];
  if (scenario.nemawashi) {
    const cfg = scenario.nemawashi;
    const burnoutsById = new Map(scenario.burnoutIfs.map((b) => [b.id, b]));
    const execName = resolveSpeakerName(
      scenario,
      cfg.executiveCharacterId,
      cfg.executiveCharacterId
    ).name;

    const stakeholders: StructuredStakeholderFlow[] = cfg.stakeholders.map((st) => {
      const chName = resolveSpeakerName(scenario, st.characterId, st.characterId).name;
      const hooks = st.meeting ? buildHookPairs(cfg, st.meeting.hooks, st.meeting.hitReaction) : [];
      let continuityNextConcern: StructuredStakeholderFlow['continuityNextConcern'];
      if (st.continuity?.nextConcern && st.meeting) {
        const nc = st.continuity.nextConcern;
        const resolvedHooks: MeetingHook[] = (nc.hooks ?? []).map((nh) => {
          const base = st.meeting!.hooks.find((bh) => bh.id === nh.id);
          return {
            id: nh.id,
            text: nh.text,
            topic: nh.topic ?? base?.topic ?? '',
            fitCardIds: nh.fitCardIds ?? base?.fitCardIds ?? [],
            missReaction: nh.missReaction ?? base?.missReaction ?? '',
            missCoaching: nh.missCoaching ?? base?.missCoaching ?? '',
            acknowledgementByCardId:
              nh.acknowledgementByCardId ?? base?.acknowledgementByCardId,
            followUp: (nc.hooks ?? []).length > 1 ? (nh.followUp ?? base?.followUp) : undefined,
            followUpCoaching:
              (nc.hooks ?? []).length > 1 ? (nh.followUpCoaching ?? base?.followUpCoaching) : undefined,
          };
        });
        continuityNextConcern = {
          settledHookIds: st.continuity.settledHookIds ?? [],
          statement: nc.statement,
          hooks: buildHookPairs(cfg, resolvedHooks, nc.hitReaction ?? st.meeting.hitReaction),
          hitReaction: nc.hitReaction ?? st.meeting.hitReaction,
        };
      }
      return {
        stakeholderId: st.id,
        characterName: chName,
        departmentLabel: st.departmentLabel,
        responsibility: st.responsibility,
        openingConcern: st.openingConcern,
        initialMeeting: {
          statement: st.meeting?.statement ?? '',
          hooks,
          hitReaction: st.meeting?.hitReaction ?? '',
        },
        continuityNextConcern,
        choices: (st.meeting?.choices ?? []).map((ch) => ({
          choiceId: ch.id,
          quality: ch.quality,
          playerProposal: ch.label,
          opponentReply: ch.reply,
          agreementClause: ch.agreementClause,
          coaching: ch.coaching,
        })),
        approaches: st.approaches.map((ap) => ({
          approachId: ap.id,
          label: ap.label,
          requiredPanelIds: ap.requiredPanelIds,
          alliedDialogue: ap.alliedDialogue,
          conditionalDialogue: ap.conditionalDialogue,
          holdDialogue: ap.holdDialogue,
          endorsementTitle: ap.endorsement.title,
          endorsementCondition: ap.endorsement.condition,
        })),
        recovery: st.recovery
          ? {
              panelId: st.recovery.panelId,
              promptLabel: st.recovery.promptLabel,
              recoveryDialogue: st.recovery.recoveryDialogue,
              coaching: st.recovery.coaching,
            }
          : undefined,
      };
    });

    const executiveQuestions: StructuredExecutiveFlow[] = [...cfg.executiveQuestions]
      .sort((a, b) => a.order - b.order)
      .map((q) => ({
        order: q.order,
        questionId: q.id,
        theme: q.theme,
        questionText: q.questionText,
        statement: q.meeting?.statement ?? q.questionText,
        hooks: q.meeting ? buildHookPairs(cfg, q.meeting.hooks, q.meeting.hitReaction) : [],
        hitReaction: q.meeting?.hitReaction ?? '',
        blockerStakeholderId: q.meeting?.blockerStakeholderId,
        interjection: q.meeting?.interjection,
        secondStrike: q.meeting?.secondStrike
          ? {
              challenge: q.meeting.secondStrike.challenge,
              assistLine: q.meeting.secondStrike.assistLine,
            }
          : undefined,
        policies: q.policies.map((p) => {
          const b = p.riskCheck?.burnoutIfId ? burnoutsById.get(p.riskCheck.burnoutIfId) : undefined;
          const aftermath = p.riskCheck?.aftermath;
          const canPass = !p.isDangerous && p.maxGrade !== 'conditional_pass';
          const canPartial = !p.isDangerous;
          return {
            policyId: p.id,
            label: p.label,
            summary: p.summary,
            scopeKind: p.scopeKind,
            isDangerous: Boolean(p.isDangerous),
            requiredPanelIds: p.requiredPanelIds,
            requiredAnyPanelIds: p.requiredAnyPanelIds ?? [],
            capIfMissingPanelIds: p.capIfMissingPanelIds ?? [],
            agreementClause: p.agreementClause,
            comboDialogue: canPass ? p.comboDialogue : undefined,
            passDialogue: canPass ? p.passDialogue : '',
            partialDialogue: canPartial ? p.partialDialogue : '',
            failDialogue: p.failDialogue,
            coaching: p.coaching,
            burnoutTitle: aftermath?.title ?? b?.title,
            burnoutStory: aftermath?.story ?? b?.story,
          };
        }),
      }));

    nemawashi = {
      executiveCharacterName: execName,
      stakeholders,
      executiveQuestions,
    };
  }

  return {
    schemaVersion: '1.0',
    deterministic: true,
    caseId: scenario.id,
    caseCode: scenario.brief.caseCode,
    title: scenario.title,
    level: scenario.difficulty,
    briefing: {
      clientName: scenario.brief.clientName,
      industry: scenario.brief.industry,
      senderName: scenario.brief.senderName,
      senderTitle: scenario.brief.senderTitle,
      emailSubject: scenario.brief.emailSubject,
      emailBody: scenario.brief.emailBody,
      budgetHint: scenario.brief.budgetHint,
      deadlineHint: scenario.brief.deadlineHint,
      preSharedMaterials: (scenario.brief.preSharedMaterials ?? []).map((m) => ({
        id: m.id,
        title: m.title,
        docType: m.docType,
        summary: m.summary,
        bullets: m.bullets ?? [],
      })),
    },
    characters: scenario.characters.map((c) => ({
      id: c.id,
      name: c.name,
      role: c.role,
      personality: c.personality,
    })),
    panels: scenario.panels.map((p) => ({
      id: p.id,
      code: p.code,
      category: p.category,
      severity: p.severity,
      title: p.title,
      summary: p.summary,
    })),
    cards: allCards.map((c) => ({
      id: c.id,
      name: c.name,
      category: c.category,
      actionPreview: c.actionPreview,
    })),
    hearing: {
      statements,
      globalCardActions,
      interruptEvent,
    },
    nemawashi,
    summaryStats: {
      statementCount: statements.length,
      targetCount: totalTargets,
      hearingExchangeCount: totalHearingExchanges,
      stakeholderCount: nemawashi?.stakeholders.length ?? 0,
      executiveQuestionCount: nemawashi?.executiveQuestions.length ?? 0,
    },
  };
}

// ---------- Markdown 台本レンダラ ----------

export function renderDialogueFlowMarkdown(flow: DialogueFlowExport): string {
  const lines: string[] = [];
  const push = (...s: string[]) => lines.push(...s);

  push(
    `# 会話フロー台本：${flow.caseCode} ${flow.title}（\`${flow.caseId}\` / Lv.${flow.level}）`,
    '',
    `- スキーマ: v${flow.schemaVersion}（決定論出力）`,
    `- 規模: 発言 ${flow.summaryStats.statementCount}件 / ターゲット ${flow.summaryStats.targetCount}件 / ヒアリング会話 ${flow.summaryStats.hearingExchangeCount}往復 / 仲間集め ${flow.summaryStats.stakeholderCount}名 / 決裁バトル ${flow.summaryStats.executiveQuestionCount}問`,
    '',
    '---',
    '',
    '## Phase 0: 事前ブリーフィング',
    `- **クライアント**: ${flow.briefing.clientName}（${flow.briefing.industry}）`,
    `- **依頼主**: ${flow.briefing.senderName}（${flow.briefing.senderTitle}）`,
    `- **件名**: ${flow.briefing.emailSubject}`,
    `- **予算・期限ヒント**: ${flow.briefing.budgetHint} / ${flow.briefing.deadlineHint}`,
    '',
    '> ' + flow.briefing.emailBody.replace(/\n/g, '\n> '),
    ''
  );

  if (flow.briefing.preSharedMaterials.length > 0) {
    push('### 事前共有資料');
    for (const m of flow.briefing.preSharedMaterials) {
      push(`- **${m.title}**（\`${m.id}\` / ${m.docType}）: ${m.summary}`);
      for (const b of m.bullets) {
        push(`  - ${b}`);
      }
    }
    push('');
  }

  push('### 登場人物');
  for (const c of flow.characters) {
    push(`- **${c.name}**（${c.role} / \`${c.id}\`）: ${c.personality}`);
  }
  push('');

  push('### 発掘パネル（ゴール事実）');
  for (const p of flow.panels) {
    push(`- **${p.code}**（\`${p.id}\` / ${p.category}）: ${p.title}`);
  }
  push('', '---', '', '## Phase 1: ヒアリング会話フロー');

  for (const st of flow.hearing.statements) {
    const tag = st.initiallyVisible
      ? '初期表示'
      : `追加証言（解放元: ${st.unlockedBy.join(', ') || 'なし'}）`;
    push(
      '',
      `### [${st.order}] ${st.topicLabel} — ${st.speakerName}（${st.speakerRole}）［${tag} / \`${st.statementId}\`］`,
      `> 「${st.text}」`
    );

    for (const t of st.targets) {
      push(
        '',
        `#### 🎯 対象ワード: 「**${t.phrase}**」（\`${t.targetId}\` → ${t.panelCode} \`${t.panelId}\`）`,
        `- 本命: ${t.effectiveCards.join(' / ') || 'なし'} | 部分: ${t.partialCards.join(' / ') || 'なし'} | NG: ${t.badCards.join(' / ') || 'なし'}`
      );
      if (t.highRiskSafeCondition) {
        push(`- ハイリスク安全条件: \`${JSON.stringify(t.highRiskSafeCondition)}\``);
      }

      for (const ex of t.exchanges) {
        const badge = `[${ex.relation}${ex.stage === 'chain' ? '/chain2手目' : ''}]`;
        const reveal = ex.revealTo ? ` / パネル→${ex.revealTo}` : '';
        const extra =
          ex.additionalPanelUpdates.length > 0
            ? ` / 追加:${ex.additionalPanelUpdates.map((u) => `${u.panelCode}→${u.revealTo}`).join(',')}`
            : '';
        const unlock =
          ex.unlockStatementIds.length > 0 ? ` / 解放:${ex.unlockStatementIds.join(',')}` : '';
        push(
          '',
          `- **${badge} カード「${ex.cardName}」**（\`${ex.cardId}\` / 信頼${ex.trustDelta >= 0 ? '+' : ''}${ex.trustDelta}${reveal}${extra}${unlock}）`,
          `  - **FDE**: 「${ex.playerQuestion}」`,
          `  - **${ex.replySpeaker}**: 「${ex.replyDialogue}」`,
          `  - *FDEポイント*: ${ex.coachingPoint}`
        );
        if (ex.coachingNextHint) {
          push(`  - *次の一手ヒント*: ${ex.coachingNextHint}`);
        }
        if (ex.questionChoices && ex.questionChoices.length > 0) {
          push('  - **▼ 言い方3択**');
          for (const qc of ex.questionChoices) {
            push(
              `    - **[${qc.grade.toUpperCase()}]**（\`${qc.choiceId}\` / 信頼${qc.trustDelta >= 0 ? '+' : ''}${qc.trustDelta} / パネル→${qc.revealTo ?? '変化なし'}）`,
              `      - FDE: 「${qc.playerUtterance}」`,
              `      - ${qc.replySpeaker}: 「${qc.replyDialogue}」`,
              `      - *講評*: ${qc.coachingPoint}${qc.coachingNextHint ? ` / *ヒント*: ${qc.coachingNextHint}` : ''}`
            );
            if (qc.recoveryChoices) {
              for (const rc of qc.recoveryChoices) {
                push(
                  `      - **↳ 軌道修正[${rc.isCorrect ? '正解' : '惜しい'}]**（\`${rc.recoveryId}\` / 信頼${rc.trustDelta >= 0 ? '+' : ''}${rc.trustDelta} / パネル→${rc.revealTo ?? '変化なし'}）`,
                  `        - FDE: 「${rc.playerUtterance}」`,
                  `        - ${qc.replySpeaker}: 「${rc.replyDialogue}」`,
                  `        - *講評*: ${rc.coachingPoint}`
                );
              }
            }
          }
        }
      }
    }
  }

  if (flow.hearing.globalCardActions.length > 0) {
    push('', '### 全体カードアクション（中間サマリー・突破口）');
    for (const ga of flow.hearing.globalCardActions) {
      push(
        `- **「${ga.cardName}」**（\`${ga.cardId}\` / 必要パネル: ${ga.requiredPanelIds.join(', ') || `最低${ga.minUnlockedPanels ?? 0}枚`}）`,
        `  - **FDE**: 「${ga.playerQuestion}」`,
        `  - **${ga.replySpeaker}**: 「${ga.replyDialogue}」`,
        `  - *FDEポイント*: ${ga.coachingPoint}`
      );
    }
  }

  if (flow.hearing.interruptEvent) {
    const ev = flow.hearing.interruptEvent;
    push(
      '',
      `### 突発割り込み：${ev.title}（${ev.triggerAfterTurn}ターン後 / ${ev.speakerName}）`,
      `> 「${ev.promptDialogue}」`
    );
    for (const ch of ev.choices) {
      push(
        `- **[${ch.grade.toUpperCase()}] ${ch.label}**（信頼${ch.trustDelta >= 0 ? '+' : ''}${ch.trustDelta}）`,
        `  - FDE: 「${ch.utterance}」`,
        `  - ${ev.speakerName}: 「${ch.replyDialogue}」`,
        `  - *講評*: ${ch.coaching}`
      );
    }
  }

  if (flow.nemawashi) {
    push('', '---', '', '## Phase 2: 仲間集め（関係者ミーティング）');
    for (const st of flow.nemawashi.stakeholders) {
      push(
        '',
        `### ${st.characterName}（${st.departmentLabel} / \`${st.stakeholderId}\`）`,
        `- 立場: ${st.responsibility}`,
        `- 懸念: ${st.openingConcern}`,
        '',
        `#### 初回トーク`,
        `> **${st.characterName}**: 「${st.initialMeeting.statement}」`
      );
      for (const h of st.initialMeeting.hooks) {
        push(`- **懸念ワード「${h.hookText}」**（\`${h.hookId}\` / ${h.topic}）`);
        for (const f of h.fitExchanges) {
          push(
            `  - **[根拠ヒット: \`${f.cardId}\` 「${f.cardHeadline}」]**`,
            `    - FDE: 「${f.playerPitch}」`,
            `    - ${st.characterName}: 「${f.opponentReply}」`
          );
          if (f.followUp) {
            push(`    - ${st.characterName}（他フック未解消時のみ）: 「${f.followUp}」`);
          }
        }
        push(`  - *[外れ]*: ${st.characterName}「${h.missReaction}」 / *指導*: ${h.missCoaching}`);
      }
      push(`- **全フック突破後**: ${st.characterName}「${st.initialMeeting.hitReaction}」`);

      if (st.continuityNextConcern) {
        const nc = st.continuityNextConcern;
        push(
          '',
          `#### 聞き込み引き継ぎ後のトーク（解消済み: ${nc.settledHookIds.join(', ')}）`,
          `> **${st.characterName}**: 「${nc.statement}」`
        );
        for (const h of nc.hooks) {
          push(`- **懸念ワード「${h.hookText}」**（\`${h.hookId}\`）`);
          for (const f of h.fitExchanges) {
            push(
              `  - **[根拠ヒット: \`${f.cardId}\` 「${f.cardHeadline}」]**`,
              `    - FDE: 「${f.playerPitch}」`,
              `    - ${st.characterName}: 「${f.opponentReply}」`
            );
          }
        }
        if (nc.hooks.length > 0) {
          push(`- **突破後**: ${st.characterName}「${nc.hitReaction}」`);
        } else {
          push('- *進行*: 全懸念が引き継ぎ済みのため、そのまま協力の条件提案（3択）へ進む');
        }
      }

      if (st.choices.length > 0) {
        push('', '#### 協力の条件提案（3択）');
        for (const ch of st.choices) {
          push(
            `- **[${ch.quality.toUpperCase()}]**（\`${ch.choiceId}\`）`,
            `  - FDE: 「${ch.playerProposal}」`,
            `  - ${st.characterName}: 「${ch.opponentReply}」`,
            ...(ch.agreementClause ? [`  - *合意条文*: ${ch.agreementClause}`] : []),
            `  - *指導*: ${ch.coaching}`
          );
        }
      }

      if (st.recovery) {
        push(
          '',
          `#### 根拠不足時の追加確認リカバリー（取得パネル: \`${st.recovery.panelId}\` ※別相手や決裁の裏付けにも使える予備の1手）`,
          `- FDE: ${st.recovery.promptLabel}`,
          `- ${st.characterName}: 「${st.recovery.recoveryDialogue}」`,
          `- *指導*: ${st.recovery.coaching}`
        );
      }
    }

    push(
      '',
      '---',
      '',
      `## Phase 3: 決裁バトル（決裁者: ${flow.nemawashi.executiveCharacterName} — 同一スクロール連続会議）`
    );
    for (const q of flow.nemawashi.executiveQuestions) {
      push(
        '',
        `### 第${q.order}問 [${q.theme}]（\`${q.questionId}\`）`,
        `> **${flow.nemawashi.executiveCharacterName}**: 「${q.statement}」`
      );
      for (const h of q.hooks) {
        push(`- **問いワード「${h.hookText}」**（\`${h.hookId}\` / ${h.topic}）`);
        for (const f of h.fitExchanges) {
          push(
            `  - **[根拠ヒット: \`${f.cardId}\` 「${f.cardHeadline}」]**`,
            `    - FDE: 「${f.playerPitch}」`,
            `    - ${flow.nemawashi.executiveCharacterName}: 「${f.opponentReply}」`
          );
        }
        push(
          `  - *[外れ]*: ${flow.nemawashi.executiveCharacterName}「${h.missReaction}」 / *指導*: ${h.missCoaching}`
        );
      }
      if (q.interjection) {
        push(`- **味方不在時の横槍**: ${q.interjection}`);
      }
      if (q.secondStrike) {
        push(
          `- **二の矢（追及）**: ${q.secondStrike.challenge}`,
          `- **味方の助け舟**: ${q.secondStrike.assistLine}`
        );
      }
      push('', '#### 方針選択（3択）');
      for (const p of q.policies) {
        const tag = p.isDangerous ? 'DANGER' : p.scopeKind.toUpperCase();
        push(
          `- **[${tag}] ${p.label}**（\`${p.policyId}\`）`,
          `  - 要約: ${p.summary}`,
          ...(p.comboDialogue ? [`  - 助け舟: ${p.comboDialogue}`] : []),
          ...(p.passDialogue ? [`  - 全面承認: ${p.passDialogue}`] : []),
          ...(p.partialDialogue ? [`  - 条件付き: ${p.partialDialogue}`] : []),
          ...(p.failDialogue ? [`  - 却下: ${p.failDialogue}`] : []),
          ...(p.agreementClause ? [`  - *合意条文*: ${p.agreementClause}`] : []),
          `  - *指導*: ${p.coaching}`
        );
        if (p.burnoutTitle) {
          push(`  - *炎上後日談*: 【${p.burnoutTitle}】${p.burnoutStory}`);
        }
      }
    }
  }

  return lines.join('\n') + '\n';
}

// ---------- 純粋な小説・会話劇（ノベル）レンダラ（メタデータ完全除去） ----------

export function renderDialogueNovelMarkdown(flow: DialogueFlowExport): string {
  const lines: string[] = [];
  const push = (...s: string[]) => lines.push(...s);

  push(
    `# ${flow.title}`,
    '',
    '## プロローグ：届いた相談メール',
    '',
    `${flow.briefing.clientName}（${flow.briefing.industry}）の${flow.briefing.senderTitle}・${flow.briefing.senderName}から、一通のメールが届いた。`,
    '',
    `件名：${flow.briefing.emailSubject}`,
    '',
    `> ${flow.briefing.emailBody.replace(/\n/g, '\n> ')}`,
    ''
  );

  if (flow.briefing.preSharedMaterials.length > 0) {
    push('添付されていた事前資料には、こう書かれていた。', '');
    for (const m of flow.briefing.preSharedMaterials) {
      push(`**${m.title}**`, `${m.summary}`);
      for (const b of m.bullets) {
        push(`- ${b}`);
      }
      push('');
    }
  }

  const ROLE_JP: Record<string, string> = {
    sponsor: '依頼主・推進者',
    field: '現場担当',
    it: '技術・品質管理担当',
    executive: '決裁者',
    legal: '法務・コンプライアンス担当',
  };

  push('### 登場人物');
  for (const c of flow.characters) {
    push(`- **${c.name}**（${ROLE_JP[c.role] ?? c.role}）`);
  }

  push('', '---', '', '## 第一章：初回ヒアリングの会議室', '');

  // 追加証言が存在するパネルは、親のchain2手目と重複させず「親の初回→追加証言での深掘り」の1本道にする
  const panelsWithAdditionalStatement = new Set<string>();
  for (const st of flow.hearing.statements) {
    if (!st.initiallyVisible) {
      for (const t of st.targets) panelsWithAdditionalStatement.add(t.panelId);
    }
  }

  for (const st of flow.hearing.statements) {
    if (!st.initiallyVisible) {
      push(`（話を引き継いで、${st.speakerName}が口を開いた）`, '');
    }
    push(`**${st.speakerName}**「${st.text}」`, '');

    for (const t of st.targets) {
      const primaryInitial = t.exchanges.find(
        (ex) => ex.relation === 'effective' && ex.stage === 'initial'
      );
      const primaryChain = t.exchanges.find(
        (ex) => ex.relation === 'effective' && ex.stage === 'chain'
      );

      if (primaryInitial) {
        const bestChoice = primaryInitial.questionChoices?.find((c) => c.grade === 'best');
        const qText = bestChoice?.playerUtterance ?? primaryInitial.playerQuestion;
        const aSpeaker = bestChoice?.replySpeaker ?? primaryInitial.replySpeaker;
        const aText = bestChoice?.replyDialogue ?? primaryInitial.replyDialogue;
        push(`**FDE**「${qText}」`, '', `**${aSpeaker}**「${aText}」`, '');
      }
      // 親発言かつ（追加証言がある、または初回ですでにunlockedになる）場合はchainを重複出力しない
      const skipParentChain =
        (st.initiallyVisible && panelsWithAdditionalStatement.has(t.panelId)) ||
        primaryInitial?.revealTo === 'unlocked';
      if (primaryChain && !skipParentChain) {
        push(
          `**FDE**「${primaryChain.playerQuestion}」`,
          '',
          `**${primaryChain.replySpeaker}**「${primaryChain.replyDialogue}」`,
          ''
        );
      }
    }
  }

  // 突発割り込み（ヒアリング途中のできごととして突破口の前に配置）
  if (flow.hearing.interruptEvent) {
    const ev = flow.hearing.interruptEvent;
    const best = ev.choices.find((c) => c.grade === 'best') ?? ev.choices[0];
    if (best) {
      push(
        `（ヒアリングの途中、${ev.speakerName}が急に切り出した）`,
        '',
        `**${ev.speakerName}**「${ev.promptDialogue}」`,
        '',
        `**FDE**「${best.utterance}」`,
        '',
        `**${ev.speakerName}**「${best.replyDialogue}」`,
        ''
      );
    }
  }

  // 突破口（全体カード）
  for (const ga of flow.hearing.globalCardActions) {
    if (ga.requiredPanelIds.length === 0) continue;
    push(
      '（一通りの話を聞き終え、FDEが全員に向かって提案を切り出した）',
      '',
      `**FDE**「${ga.playerQuestion}」`,
      '',
      `**${ga.replySpeaker}**「${ga.replyDialogue}」`,
      ''
    );
  }

  if (flow.nemawashi) {
    push('---', '', '## 第二章：関係者との個別ミーティング', '');
    for (const st of flow.nemawashi.stakeholders) {
      push(`### ${st.characterName}（${st.departmentLabel}）との対話`, '');
      const meeting = st.continuityNextConcern ?? st.initialMeeting;
      push(`**${st.characterName}**「${meeting.statement}」`, '');

      for (let hi = 0; hi < meeting.hooks.length; hi += 1) {
        const h = meeting.hooks[hi];
        const firstFit = h.fitExchanges[0];
        if (!firstFit) continue;
        const isLast = hi === meeting.hooks.length - 1;
        push(
          `**FDE**「${firstFit.playerPitch}」`,
          '',
          `**${st.characterName}**「${!isLast && firstFit.followUp ? firstFit.followUp : firstFit.opponentReply}」`,
          ''
        );
      }

      const bestChoice = st.choices.find((c) => c.quality === 'best');
      if (bestChoice) {
        push(
          `**FDE**「${bestChoice.playerProposal}」`,
          '',
          `**${st.characterName}**「${bestChoice.opponentReply}」`,
          ''
        );
      }
    }

    push(
      '---',
      '',
      `## 第三章：決裁会議（${flow.nemawashi.executiveCharacterName}）`,
      ''
    );

    const formatLine = (defaultSpeaker: string, line: string): string => {
      if (/^[^\s「]+「/.test(line) || line.startsWith('【')) return line;
      return `**${defaultSpeaker}**「${line}」`;
    };

    const agreedClauses: string[] = [];
    for (const q of flow.nemawashi.executiveQuestions) {
      const exec = flow.nemawashi.executiveCharacterName;
      push(`**${exec}**「${q.statement}」`, '');
      for (const h of q.hooks) {
        const firstFit = h.fitExchanges[0];
        if (!firstFit) continue;
        push(
          `**FDE**「${firstFit.playerPitch}」`,
          '',
          formatLine(exec, firstFit.opponentReply),
          ''
        );
      }
      if (q.secondStrike) {
        push(
          formatLine(exec, q.secondStrike.challenge),
          '',
          formatLine('味方', q.secondStrike.assistLine),
          ''
        );
      }
      const bestPolicy = q.policies.find((p) => !p.isDangerous && p.scopeKind === 'full_launch') ?? q.policies[0];
      if (bestPolicy) {
        push(`**FDE**（提案）「${bestPolicy.label}」`, '');
        if (bestPolicy.comboDialogue) {
          push(formatLine('味方', bestPolicy.comboDialogue), '');
        }
        if (bestPolicy.passDialogue) {
          push(formatLine(exec, bestPolicy.passDialogue), '');
        }
        if (bestPolicy.agreementClause) {
          agreedClauses.push(bestPolicy.agreementClause);
        }
      }
    }

    if (agreedClauses.length > 0) {
      push('---', '', '## エピローグ：合意された約束', '');
      for (const cl of agreedClauses) {
        push(`- ${cl}`);
      }
      push('');
    }
  }

  return lines.join('\n') + '\n';
}

// ---------- CLI エントリ ----------

export async function main(argv: string[]): Promise<number> {
  let targetCaseId: string | null = null;
  let runAll = false;
  let outDir = resolve('.ai-reports/dialogue-flows');

  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === '--case' && argv[i + 1]) {
      targetCaseId = argv[++i];
    } else if (a === '--all') {
      runAll = true;
    } else if (a === '--out-dir' && argv[i + 1]) {
      outDir = resolve(argv[++i]);
    }
  }

  const targets: CaseScenario[] = runAll
    ? SCENARIOS
    : targetCaseId
      ? [SCENARIOS_BY_ID[targetCaseId]].filter(Boolean)
      : [];

  if (targets.length === 0) {
    console.error(
      '使い方: npm run export:flow -- --case <caseId> [--out-dir <dir>] または --all'
    );
    return 1;
  }

  mkdirSync(outDir, { recursive: true });

  for (const sc of targets) {
    const flow = buildDialogueFlow(sc);
    const jsonPath = join(outDir, `${sc.id}.flow.json`);
    const mdPath = join(outDir, `${sc.id}.flow.md`);
    const novelPath = join(outDir, `${sc.id}.novel.md`);
    writeFileSync(jsonPath, JSON.stringify(flow, null, 2) + '\n', 'utf8');
    writeFileSync(mdPath, renderDialogueFlowMarkdown(flow), 'utf8');
    writeFileSync(novelPath, renderDialogueNovelMarkdown(flow), 'utf8');
    console.log(
      `✅ ${sc.brief.caseCode} (${sc.id}): 発言${flow.summaryStats.statementCount} / ターゲット${flow.summaryStats.targetCount} / ヒアリング${flow.summaryStats.hearingExchangeCount}往復 / 仲間${flow.summaryStats.stakeholderCount} / 決裁${flow.summaryStats.executiveQuestionCount}`
    );
    console.log(`   JSON : ${jsonPath}`);
    console.log(`   MD   : ${mdPath}`);
    console.log(`   NOVEL: ${novelPath}`);
  }

  return 0;
}
