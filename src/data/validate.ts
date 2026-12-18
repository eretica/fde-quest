import { z } from 'zod';
import type { CaseScenario, GlossaryEntry, LevelRule, SkillCard } from '@/types';
import { SUMMARIZE_CARD_IDS } from './commonCards';
import { checkScenarioSolvability } from './solvability';
import { checkCardFacePurposes } from './cardFacePurpose';

const expressionSchema = z.enum([
  'neutral',
  'guarded',
  'sweating',
  'impressed',
  'angry',
]);

const feedbackTagSchema = z.enum([
  'critical',
  'partial',
  'miss',
  'landmine_hit',
  'rapport',
]);

const panelRevealStateSchema = z.enum(['locked', 'hinted', 'unlocked']);

const skillCardSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  shortName: z.string().min(1),
  scope: z.enum(['common', 'case']),
  caseId: z.string().min(1).optional(),
  category: z.enum(['probe', 'tech_constraint', 'rapport_struct', 'hypothesis']),
  apCost: z.number().int().positive(),
  riskLevel: z.enum(['low', 'mid', 'high']),
  unlockLevel: z.number().int().positive(),
  description: z.string().min(1),
  effectSummary: z.string().min(1),
  actionPreview: z.string().min(10),
  exampleUtterance: z.string().min(1),
  icon: z.string().min(1),
  condition: z
    .object({
      minTrust: z.number().optional(),
      minUnlockedPanels: z.number().int().nonnegative().optional(),
      prefersHintedTarget: z.boolean().optional(),
      requiresEvidenceForSafeUse: z.boolean().optional(),
      unsafeTrustPenalty: z.number().optional(),
    })
    .optional(),
  canUseWithoutTarget: z.boolean().optional(),
  defaultTrustDelta: z.number().optional(),
  comboGroup: z.string().optional(),
  situationTags: z.array(z.string().min(1)).max(4).optional(),
  passiveBonus: z
    .enum(['highlight_ambiguous', 'trust_shield', 'combo_refund'])
    .optional(),
});

const interruptChoiceSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  utterance: z.string().min(1),
  grade: z.enum(['best', 'ok', 'bad']),
  replyDialogue: z.string().min(1),
  replyExpression: expressionSchema,
  trustDelta: z.number(),
  apDelta: z.number().int(),
  coachingFeedback: z.string().min(1),
});

const interruptEventSchema = z.object({
  id: z.string().min(1),
  triggerAfterTurn: z.number().int().positive(),
  speakerId: z.string().min(1),
  title: z.string().min(1),
  promptDialogue: z.string().min(1),
  choices: z.array(interruptChoiceSchema).length(3),
});

const levelRuleSchema = z.object({
  level: z.number().int().positive(),
  requiredExp: z.number().int().nonnegative(),
  title: z.string().min(1),
  deckCapacity: z.number().int().positive(),
});

const glossaryEntrySchema = z.object({
  id: z.string().min(1),
  term: z.string().min(1),
  aliases: z.array(z.string().min(1)).optional(),
  reading: z.string().min(1).optional(),
  category: z.enum(['fde', 'ai', 'business', 'system', 'governance']),
  shortDef: z.string().min(1),
  fdeTip: z.string().min(1),
  caseIds: z.array(z.string().min(1)).min(1).optional(),
});

const targetCardReactionSchema = z.object({
  playerQuestion: z.string().min(1).optional(),
  coachingFeedback: z.string().min(1).optional(),
  dialogue: z.string().min(1),
  speakerId: z.string().min(1).optional(),
  expression: expressionSchema,
  trustDelta: z.number(),
  revealTo: panelRevealStateSchema.optional(),
  additionalPanelUpdates: z
    .array(
      z.object({
        panelId: z.string().min(1),
        revealTo: panelRevealStateSchema,
      })
    )
    .optional(),
  unlockStatementIds: z.array(z.string().min(1)).optional(),
  feedbackTag: feedbackTagSchema,
  cutInText: z.string().optional(),
  comboTrigger: z
    .object({
      group: z.string().min(1),
      apRefund: z.number().int().nonnegative(),
      bonusTrust: z.number(),
      label: z.string().min(1),
    })
    .optional(),
  providesFactIds: z.array(z.string().min(1)).optional(),
  requiresFactIds: z.array(z.string().min(1)).optional(),
});

/** 提案カードの中立ラベルに含めてはいけない、正解を示唆する語 */
const SPOILER_WORDS = ['危険', '堅実', '真打', '言いなり', '正解', '最適'];

const proposalOptionCardSchema = z.object({
  id: z.string().min(1),
  chapterId: z.string().min(1),
  title: z.string().min(1),
  summary: z.string().min(1),
  requiredPanelIds: z.array(z.string().min(1)),
  grade: z.enum(['best', 'accepted', 'risky']),
  score: z.number().nonnegative(),
  persuasionStars: z.union([z.literal(1), z.literal(3), z.literal(5)]),
  riskNote: z.string().min(1).optional(),
  evidenceBadge: z.string().min(1).optional(),
  targetObjectionSpeaker: z.string().min(1).optional(),
  tagline: z.string().min(1).optional(),
  merit: z.string().min(1).optional(),
  assumption: z.string().min(1).optional(),
  tradeoff: z
    .object({
      speed: z.union([z.literal(1), z.literal(2), z.literal(3)]),
      impact: z.union([z.literal(1), z.literal(2), z.literal(3)]),
      safety: z.union([z.literal(1), z.literal(2), z.literal(3)]),
    })
    .optional(),
});

const proposalChapterSchema = z.object({
  slotId: z.string().min(1),
  chapterNumber: z.number().int().positive(),
  label: z.string().min(1),
  promptQuestion: z.string().min(1),
  options: z.array(proposalOptionCardSchema).min(2),
});

const scenarioSchema = z.object({
  id: z.string().min(1),
  stageNumber: z.number().int().positive(),
  title: z.string().min(1),
  subtitle: z.string().min(1),
  difficulty: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  recommendedLevel: z.number().int().positive(),
  brief: z.object({
    caseCode: z.string().min(1),
    clientName: z.string().min(1),
    industry: z.string().min(1),
    senderName: z.string().min(1),
    senderTitle: z.string().min(1),
    emailSubject: z.string().min(1),
    emailBody: z.string().min(1),
    budgetHint: z.string().min(1),
    deadlineHint: z.string().min(1),
    meetingGoal: z.string().min(1),
    preSharedMaterials: z
      .array(
        z.object({
          id: z.string().min(1),
          title: z.string().min(1),
          docType: z.enum(['email', 'slide', 'memo', 'sheet']),
          summary: z.string().min(1),
          bullets: z.array(z.string().min(1)).min(1),
        })
      )
      .optional(),
  }),
  characters: z
    .array(
      z.object({
        id: z.string().min(1),
        name: z.string().min(1),
        title: z.string().min(1),
        role: z.enum(['sponsor', 'field', 'it', 'executive', 'legal', 'pm']),
        avatarSeed: z.string().min(1),
        accentColor: z.string().min(1),
        personality: z.string().min(1),
      })
    )
    .min(1),
  commonCardIds: z.array(z.string().min(1)).min(1),
  minDeckCapacity: z.number().int().positive().optional(),
  caseCards: z.array(skillCardSchema).min(1),
  maxAp: z.number().int().positive(),
  initialTrust: z.number().int().positive(),
  maxTrust: z.number().int().positive(),
  panels: z
    .array(
      z.object({
        id: z.string().min(1),
        code: z.string().min(1),
        category: z.enum([
          'root_cause',
          'constraint',
          'landmine',
          'metric',
          'stakeholder',
          'past_failure',
          'breakthrough',
        ]),
        severity: z.enum(['core', 'critical_landmine', 'bonus']),
        fogTitle: z.string().min(1),
        hintText: z.string().min(1),
        title: z.string().min(1),
        summary: z.string().min(1),
        proposalExcerpt: z.string().min(1),
        comboGroup: z.string().optional(),
        aiCriteria: z.object({
          discoveryCriteria: z.string().min(1),
          hintCriteria: z.string().min(1),
          forbiddenSpoiler: z.string().min(1),
          sampleGoodQuestions: z.array(z.string().min(1)).optional(),
        }),
      })
    )
    .min(1),
  statements: z
    .array(
      z.object({
        id: z.string().min(1),
        speakerId: z.string().min(1),
        topicLabel: z.string().min(1),
        text: z.string().min(1),
        initiallyVisible: z.boolean(),
        defaultExpression: expressionSchema.optional(),
        targets: z.array(
          z.object({
            id: z.string().min(1),
            phrase: z.string().min(1),
            panelId: z.string().min(1),
            effectiveCardIds: z.array(z.string().min(1)).min(1),
            partialCardIds: z.array(z.string().min(1)).optional(),
            badCardIds: z.array(z.string().min(1)).optional(),
            reactions: z.record(z.string(), targetCardReactionSchema),
            chainReactions: z.record(z.string(), targetCardReactionSchema).optional(),
            highRiskSafeCondition: z
              .object({
                requiredUnlockedPanelIds: z.array(z.string().min(1)).optional(),
                requiredHintedPanelIds: z.array(z.string().min(1)).optional(),
                minTrust: z.number().optional(),
              })
              .optional(),
            unsafeReactions: z.record(z.string(), targetCardReactionSchema).optional(),
          })
        ),
      })
    )
    .min(1),
  globalCardActions: z
    .array(
      z.object({
        cardId: z.string().min(1),
        minUnlockedPanels: z.number().int().nonnegative().optional(),
        minTrust: z.number().optional(),
        requiredPanelIds: z.array(z.string().min(1)).optional(),
        oncePerStage: z.boolean().optional(),
        reaction: targetCardReactionSchema,
      })
    )
    .optional(),
  proposalChapters: z.array(proposalChapterSchema).min(1),
  synergies: z.array(
    z.object({
      id: z.string().min(1),
      requiredOptionIds: z.array(z.string().min(1)).min(2),
      bonusScore: z.number().positive(),
      label: z.string().min(1),
      description: z.string().min(1),
    })
  ),
  objections: z
    .array(
      z.object({
        id: z.string().min(1),
        order: z.number().int().positive(),
        speakerId: z.string().min(1),
        argument: z.string().min(1),
        weaknessHint: z.string().min(1),
        counterPanelIds: z.array(z.string().min(1)).min(1),
        requiredEvidenceCount: z.union([z.literal(1), z.literal(2)]),
        mustIncludePanelIds: z.array(z.string().min(1)).optional(),
        premiseChapters: z
          .record(z.string().min(1), z.array(z.enum(['best', 'accepted', 'risky'])).min(1))
          .optional(),
        successCutIn: z.string().min(1),
        successDialogue: z.string().min(1),
        partialSuccessDialogue: z.string().min(1).optional(),
        failDialogue: z.string().min(1),
        successCoaching: z.string().min(1).optional(),
        partialCoaching: z.string().min(1).optional(),
        failCoaching: z.string().min(1).optional(),
        trustPenalty: z.number().negative(),
        trustReward: z.number().positive(),
      })
    )
    .min(1),
  burnoutIfs: z.array(
    z.object({
      id: z.string().min(1),
      triggerMissingPanelIds: z.array(z.string().min(1)).min(1),
      checkMode: z.enum(['unlocked', 'in_proposal']).optional(),
      onlyIfOptionIds: z.array(z.string().min(1)).min(1).optional(),
      ownBackingOnly: z.boolean().optional(),
      monthsLater: z.number().int().positive(),
      title: z.string().min(1),
      summary: z.string().min(1),
      story: z.string().min(1),
      lesson: z.string().min(1),
      recommendedCardId: z.string().min(1),
    })
  ),
  interruptEvent: interruptEventSchema.optional(),
  baseExpReward: z.number().int().positive(),
  aiPersonaPrompt: z.string().optional(),
});

export interface DataValidationResult {
  valid: boolean;
  errors: string[];
}

/** UI側が「」で囲むため、文頭の「 は二重カギカッコの原因になる */
function startsWithOpenQuote(text: string): boolean {
  return text.trimStart().startsWith('「');
}

export function validateGameData(params: {
  cards: SkillCard[];
  commonCards?: SkillCard[];
  levelRules: LevelRule[];
  scenarios: CaseScenario[];
  glossaryEntries?: GlossaryEntry[];
}): DataValidationResult {
  const { cards, levelRules, scenarios, glossaryEntries = [] } = params;
  const commonCards =
    params.commonCards ?? cards.filter((c) => c.scope === 'common');
  const errors: string[] = [];

  // 1. All cards validation
  const globalCardIdSet = new Set<string>();
  const commonCardIdSet = new Set<string>();

  for (const card of cards) {
    const parsed = skillCardSchema.safeParse(card);
    if (!parsed.success) {
      errors.push(`[card:${card.id}] スキーマ不正: ${parsed.error.message}`);
    }
    if (globalCardIdSet.has(card.id)) {
      errors.push(`[card:${card.id}] カードIDが重複しています`);
    }
    if (
      card.exampleUtterance.startsWith('「') ||
      card.exampleUtterance.endsWith('」')
    ) {
      errors.push(
        `[card:${card.id}] exampleUtterance に外側の「」を含めないでください（UI側で付与されます）`
      );
    }
    if (card.actionPreview.trim().length < 10) {
      errors.push(`[card:${card.id}] actionPreview は10文字以上で記述してください`);
    }
    if (card.scope === 'case' && !card.caseId) {
      errors.push(`[card:${card.id}] scope='case' のカードには caseId が必須です`);
    }
    if (card.scope === 'common' && card.caseId) {
      errors.push(`[card:${card.id}] scope='common' のカードに caseId は不要です`);
    }
    globalCardIdSet.add(card.id);
  }

  for (const card of commonCards) {
    if (card.scope !== 'common') {
      errors.push(`[commonCard:${card.id}] commonCards に scope='${card.scope}' が混入しています`);
    }
    commonCardIdSet.add(card.id);
  }

  // 2. LevelRules validation
  let prevExp = -1;
  for (const rule of levelRules) {
    const parsed = levelRuleSchema.safeParse(rule);
    if (!parsed.success) {
      errors.push(`[level:${rule.level}] スキーマ不正: ${parsed.error.message}`);
    }
    if (rule.requiredExp <= prevExp) {
      errors.push(`[level:${rule.level}] requiredExp は単調増加である必要があります`);
    }
    // deckCapacity は ADR-0016 で廃止（旧セーブ互換の値のみ）。大小関係は検査しない
    prevExp = rule.requiredExp;
  }

  // 3. Glossary validation
  const glossaryIdSet = new Set<string>();
  const glossaryTermSet = new Set<string>();
  for (const entry of glossaryEntries) {
    const parsed = glossaryEntrySchema.safeParse(entry);
    if (!parsed.success) {
      errors.push(`[glossary:${entry.id}] スキーマ不正: ${parsed.error.message}`);
    }
    if (glossaryIdSet.has(entry.id)) {
      errors.push(`[glossary:${entry.id}] 用語IDが重複しています`);
    }
    glossaryIdSet.add(entry.id);

    const allForms = [entry.term, ...(entry.aliases ?? [])];
    for (const form of allForms) {
      if (glossaryTermSet.has(form)) {
        errors.push(`[glossary:${entry.id}] 用語表記 '${form}' が重複しています`);
      }
      glossaryTermSet.add(form);
    }
  }

  // 3b. 案件スコープ用語の caseIds は実在する案件IDであること
  const knownScenarioIds = new Set(scenarios.map((s) => s.id));
  for (const entry of glossaryEntries) {
    for (const caseId of entry.caseIds ?? []) {
      if (!knownScenarioIds.has(caseId)) {
        errors.push(`[glossary:${entry.id}] caseIds に存在しない案件ID '${caseId}' があります`);
      }
    }
  }

  // 4. Scenarios validation & strict case-scoped card integrity
  const scenarioIdSet = new Set<string>();
  const stageNumberSet = new Set<number>();
  const caseCodeSet = new Set<string>();

  for (const scenario of scenarios) {
    const prefix = `[scenario:${scenario.id}]`;
    const parsed = scenarioSchema.safeParse(scenario);
    if (!parsed.success) {
      errors.push(`${prefix} スキーマ不正: ${parsed.error.message}`);
    }
    if (scenarioIdSet.has(scenario.id)) {
      errors.push(`${prefix} シナリオIDが重複しています`);
    }
    scenarioIdSet.add(scenario.id);

    // 手札カードの要点（cardFaces.purpose。表示専用・任意）: 長さ・禁止語・逐語コピー・刺さる語句の引用
    if (scenario.nemawashi) {
      errors.push(...checkCardFacePurposes(scenario.nemawashi, scenario.panels, prefix));
    }

    if (stageNumberSet.has(scenario.stageNumber)) {
      errors.push(`${prefix} stageNumber ${scenario.stageNumber} が重複しています`);
    }
    stageNumberSet.add(scenario.stageNumber);

    if (caseCodeSet.has(scenario.brief.caseCode)) {
      errors.push(`${prefix} brief.caseCode '${scenario.brief.caseCode}' が重複しています`);
    }
    caseCodeSet.add(scenario.brief.caseCode);

    // この案件で使用許可されるカード集合（commonCardIds ∪ caseCards）を構築
    const allowedCardIds = new Set<string>();
    for (const cid of scenario.commonCardIds) {
      if (!commonCardIdSet.has(cid)) {
        errors.push(`${prefix} commonCardIds の '${cid}' は共通基礎カードとして存在しません`);
      }
      allowedCardIds.add(cid);
    }

    const caseCardIds = new Set<string>();
    for (const card of scenario.caseCards) {
      if (card.scope !== 'case') {
        errors.push(`${prefix}[caseCard:${card.id}] scope は 'case' である必要があります`);
      }
      if (card.caseId !== scenario.id) {
        errors.push(
          `${prefix}[caseCard:${card.id}] caseId '${card.caseId ?? ''}' がシナリオID '${scenario.id}' と一致しません`
        );
      }
      if (caseCardIds.has(card.id)) {
        errors.push(`${prefix}[caseCard:${card.id}] caseCards 内でID重複しています`);
      }
      caseCardIds.add(card.id);
      allowedCardIds.add(card.id);
    }

    const charIds = new Set<string>();
    for (const c of scenario.characters) {
      if (charIds.has(c.id)) {
        errors.push(`${prefix} characterId '${c.id}' が重複しています`);
      }
      charIds.add(c.id);
    }

    const panelIds = new Set<string>();
    for (const p of scenario.panels) {
      if (panelIds.has(p.id)) {
        errors.push(`${prefix} panelId '${p.id}' が重複しています`);
      }
      panelIds.add(p.id);
    }

    const statementIds = new Set<string>();
    for (const st of scenario.statements) {
      if (statementIds.has(st.id)) {
        errors.push(`${prefix} statementId '${st.id}' が重複しています`);
      }
      statementIds.add(st.id);
    }

    const checkReactionRefs = (
      ctx: string,
      reaction: {
        playerQuestion?: string;
        coachingFeedback?: string;
        speakerId?: string;
        additionalPanelUpdates?: Array<{ panelId: string }>;
        unlockStatementIds?: string[];
      }
    ) => {
      if (!reaction.playerQuestion || reaction.playerQuestion.trim().length === 0) {
        errors.push(`${ctx} playerQuestion が未設定です`);
      } else if (startsWithOpenQuote(reaction.playerQuestion)) {
        errors.push(
          `${ctx} playerQuestion が「 で始まっています（UIが外側を「」で囲むため二重カギカッコになります。語句の引用は『』を使う）`
        );
      }
      if (
        !reaction.coachingFeedback ||
        reaction.coachingFeedback.trim().length === 0
      ) {
        errors.push(`${ctx} coachingFeedback が未設定です`);
      }
      if (reaction.speakerId && !charIds.has(reaction.speakerId)) {
        errors.push(`${ctx} speakerId '${reaction.speakerId}' が存在しません`);
      }
      for (const upd of reaction.additionalPanelUpdates ?? []) {
        if (!panelIds.has(upd.panelId)) {
          errors.push(
            `${ctx} additionalPanelUpdates の panelId '${upd.panelId}' が存在しません`
          );
        }
      }
      for (const sid of reaction.unlockStatementIds ?? []) {
        if (!statementIds.has(sid)) {
          errors.push(`${ctx} unlockStatementIds の '${sid}' が存在しません`);
        }
      }
    };

    const usedCaseCardIdsInScenario = new Set<string>();
    const targetIdSet = new Set<string>();

    for (const st of scenario.statements) {
      if (!charIds.has(st.speakerId)) {
        errors.push(
          `${prefix}[statement:${st.id}] speakerId '${st.speakerId}' が存在しません`
        );
      }

      const usedRanges: Array<[number, number, string]> = [];
      for (const target of st.targets) {
        const tCtx = `${prefix}[statement:${st.id}][target:${target.id}]`;
        if (targetIdSet.has(target.id)) {
          errors.push(`${tCtx} targetId が重複しています`);
        }
        targetIdSet.add(target.id);

        const idx = st.text.indexOf(target.phrase);
        if (idx === -1) {
          errors.push(
            `${tCtx} phrase '${target.phrase}' が statement.text に完全一致しません`
          );
        } else {
          const end = idx + target.phrase.length;
          for (const [rStart, rEnd, otherId] of usedRanges) {
            if (idx < rEnd && end > rStart) {
              errors.push(
                `${tCtx} phrase '${target.phrase}' が他ターゲット '${otherId}' と文字範囲重複しています`
              );
            }
          }
          usedRanges.push([idx, end, target.id]);
        }

        if (!panelIds.has(target.panelId)) {
          errors.push(`${tCtx} panelId '${target.panelId}' が存在しません`);
        }

        const checkAllowedCardIds = (label: string, ids?: string[]) => {
          for (const cid of ids ?? []) {
            if (!allowedCardIds.has(cid)) {
              errors.push(
                `${tCtx} ${label} の cardId '${cid}' はこの案件で使用不可（別案件または未登録）です`
              );
            }
          }
        };
        checkAllowedCardIds('effectiveCardIds', target.effectiveCardIds);
        checkAllowedCardIds('partialCardIds', target.partialCardIds);
        checkAllowedCardIds('badCardIds', target.badCardIds);

        // effectiveCardIds は必ずパネル進展または追加証言を起こすこと
        for (const cid of target.effectiveCardIds) {
          usedCaseCardIdsInScenario.add(cid);
          const directReaction = target.reactions[cid];
          const chainReaction = target.chainReactions?.[cid];
          const hasMeaningfulProgress = [directReaction, chainReaction].some(
            (r) =>
              Boolean(
                r &&
                  (r.revealTo !== undefined ||
                    (r.additionalPanelUpdates && r.additionalPanelUpdates.length > 0) ||
                    (r.unlockStatementIds && r.unlockStatementIds.length > 0))
              )
          );
          if ((directReaction || chainReaction) && !hasMeaningfulProgress) {
            errors.push(
              `${tCtx} effectiveCardId '${cid}' の反応がパネル進展も追加証言も起こしていません`
            );
          }
        }

        for (const cid of target.partialCardIds ?? []) {
          usedCaseCardIdsInScenario.add(cid);
        }

        // badCardIds に固有反応がある場合は trustDelta < 0 であること
        for (const cid of target.badCardIds ?? []) {
          const badReaction = target.reactions[cid];
          if (badReaction && badReaction.trustDelta >= 0) {
            errors.push(
              `${tCtx} badCardId '${cid}' の反応は trustDelta < 0 である必要があります（現在: ${badReaction.trustDelta}）`
            );
          }
        }

        for (const [key, reaction] of Object.entries(target.reactions)) {
          if (key !== 'default_miss' && !allowedCardIds.has(key)) {
            errors.push(
              `${tCtx} reactions のキー '${key}' はこの案件で使用不可（別案件または未登録）です`
            );
          }
          checkReactionRefs(`${tCtx}[reaction:${key}]`, reaction);
        }

        for (const [key, reaction] of Object.entries(
          target.chainReactions ?? {}
        )) {
          if (!allowedCardIds.has(key)) {
            errors.push(
              `${tCtx} chainReactions のキー '${key}' はこの案件で使用不可（別案件または未登録）です`
            );
          }
          usedCaseCardIdsInScenario.add(key);
          checkReactionRefs(`${tCtx}[chainReaction:${key}]`, reaction);
        }

        for (const [key, reaction] of Object.entries(
          target.unsafeReactions ?? {}
        )) {
          if (!allowedCardIds.has(key)) {
            errors.push(
              `${tCtx} unsafeReactions のキー '${key}' はこの案件で使用不可（別案件または未登録）です`
            );
          }
          checkReactionRefs(`${tCtx}[unsafeReaction:${key}]`, reaction);
        }

        for (const [key, choices] of Object.entries(
          target.questionChoices ?? {}
        )) {
          const qCtx = `${tCtx}[questionChoices:${key}]`;
          if (!allowedCardIds.has(key)) {
            errors.push(`${qCtx} cardId '${key}' はこの案件で使用不可です`);
          }
          const grades = new Set(choices.map((c) => c.grade));
          for (const g of ['best', 'ok', 'bad'] as const) {
            if (!grades.has(g)) {
              errors.push(`${qCtx} grade '${g}' の聞き方が不足しています`);
            }
          }
          if (choices.length !== 3) {
            errors.push(`${qCtx} 聞き方は best / ok / bad の3択である必要があります（現在 ${choices.length} 件）`);
          }
          const choiceIds = new Set<string>();
          for (const c of choices) {
            const cCtx = `${qCtx}[${c.id}]`;
            if (choiceIds.has(c.id)) errors.push(`${cCtx} choiceId が重複しています`);
            choiceIds.add(c.id);
            if (!c.utterance.trim()) {
              errors.push(`${cCtx} utterance が空です`);
            } else if (startsWithOpenQuote(c.utterance)) {
              errors.push(`${cCtx} utterance が「 で始まっています（外側の「」は不要。引用は『』）`);
            }
            if (!c.coachingFeedback.trim()) {
              errors.push(`${cCtx} coachingFeedback が空です`);
            }
            if (c.grade !== 'best' && !c.dialogueOverride?.trim()) {
              errors.push(`${cCtx} ${c.grade} には dialogueOverride が必要です`);
            }
            if (c.recoveryChoices) {
              if (c.grade !== 'ok') {
                errors.push(`${cCtx} recoveryChoices は ok のみ定義できます`);
              }
              const rcs = c.recoveryChoices;
              if (rcs.length !== 2 || rcs.filter((r) => r.isCorrect).length !== 1) {
                errors.push(`${cCtx} recoveryChoices は正解1・不正解1の2択にしてください`);
              }
              const rcIds = new Set<string>();
              for (const r of rcs) {
                const rCtx = `${cCtx}[recovery:${r.id}]`;
                if (rcIds.has(r.id)) errors.push(`${rCtx} id が重複しています`);
                rcIds.add(r.id);
                if (!r.utterance.trim() || !r.dialogue.trim() || !r.coachingFeedback.trim()) {
                  errors.push(`${rCtx} utterance / dialogue / coachingFeedback が空です`);
                }
                if (startsWithOpenQuote(r.utterance) || r.dialogue.includes('「「') || r.dialogue.includes('」」')) {
                  errors.push(`${rCtx} 二重カギカッコ／外側の「があります`);
                }
                if (r.isCorrect && (r.trustDelta < 0 || r.trustDelta > 2)) {
                  errors.push(`${rCtx} 成功の trustDelta は 0〜+2 にしてください`);
                }
                if (!r.isCorrect && (r.trustDelta > -2 || r.trustDelta < -4)) {
                  errors.push(`${rCtx} 失敗の trustDelta は -2〜-4 にしてください`);
                }
                if (!r.isCorrect && r.revealTo && r.revealTo !== 'hinted') {
                  errors.push(`${rCtx} 失敗の revealTo は hinted（省略可）にしてください`);
                }
              }
            }
            if (c.grade === 'ok' && c.revealOverride === 'unlocked') {
              errors.push(`${cCtx} ok は unlocked にできません（hinted 止まり）`);
            }
            if (c.grade === 'bad') {
              if (c.trustDeltaOverride === undefined || c.trustDeltaOverride >= 0) {
                errors.push(`${cCtx} bad の trustDeltaOverride は負数で指定してください`);
              }
              if (c.revealOverride && c.revealOverride !== 'locked') {
                errors.push(`${cCtx} bad は解放なし（revealOverride 省略か locked）にしてください`);
              }
              if (
                c.expressionOverride &&
                c.expressionOverride !== 'guarded' &&
                c.expressionOverride !== 'angry'
              ) {
                errors.push(`${cCtx} bad の expressionOverride は guarded / angry にしてください`);
              }
            }
            if (c.grade === 'best' && (c.trustDeltaOverride ?? 0) < 0) {
              errors.push(`${cCtx} best の trustDeltaOverride が負数です`);
            }
          }
        }

        if (target.highRiskSafeCondition) {
          for (const pid of target.highRiskSafeCondition
            .requiredUnlockedPanelIds ?? []) {
            if (!panelIds.has(pid)) {
              errors.push(
                `${tCtx} highRiskSafeCondition の panelId '${pid}' が存在しません`
              );
            }
          }
          for (const pid of target.highRiskSafeCondition
            .requiredHintedPanelIds ?? []) {
            if (!panelIds.has(pid)) {
              errors.push(
                `${tCtx} highRiskSafeCondition の panelId '${pid}' が存在しません`
              );
            }
          }
        }
      }
    }

    // 事前共有資料：全案件で必須＆ID重複禁止。クライアント発言が「資料・スライド・メール」に言及する場合は必ず記載があること
    const materials = scenario.brief.preSharedMaterials ?? [];
    if (materials.length === 0) {
      errors.push(`${prefix} brief.preSharedMaterials が1件以上必要です`);
    }
    const materialIds = new Set<string>();
    for (const m of materials) {
      if (materialIds.has(m.id)) {
        errors.push(`${prefix}[preSharedMaterial:${m.id}] IDが重複しています`);
      }
      materialIds.add(m.id);
    }
    const clientLines: string[] = [];
    for (const st of scenario.statements) {
      clientLines.push(st.text);
      for (const t of st.targets) {
        for (const r of [
          ...Object.values(t.reactions),
          ...Object.values(t.chainReactions ?? {}),
          ...Object.values(t.unsafeReactions ?? {}),
        ]) {
          clientLines.push(r.dialogue);
        }
      }
    }
    const referencesMaterial = clientLines.some((line) =>
      /(スライド|資料|添付|メールに)/.test(line)
    );
    if (referencesMaterial && materials.length === 0) {
      errors.push(
        `${prefix} クライアント発言が資料・スライド・メールに言及していますが preSharedMaterials が未定義です`
      );
    }

    // Global card actions
    for (const action of scenario.globalCardActions ?? []) {
      const gCtx = `${prefix}[globalAction:${action.cardId}]`;
      if (!allowedCardIds.has(action.cardId)) {
        errors.push(
          `${gCtx} cardId '${action.cardId}' はこの案件で使用不可（別案件または未登録）です`
        );
      }
      usedCaseCardIdsInScenario.add(action.cardId);
      for (const pid of action.requiredPanelIds ?? []) {
        if (!panelIds.has(pid)) {
          errors.push(`${gCtx} requiredPanelIds の '${pid}' が存在しません`);
        }
      }
      checkReactionRefs(gCtx, action.reaction);
    }

    // 💡ひらめき派生（ADR-0016: レベルとは切り離し、inspireWhen の有無そのものの整合を見る）
    //  - inspireWhen なし＝初期手札、あり＝商談中の条件達成で手札へ。共通カードはひらめき対象にしない
    //  - 初期手札が空だと最初の一手が打てないため、少なくとも1枚は inspireWhen なしのカードが要る
    //  - 条件は実在するパネル／証言を指し、自分自身でしか確定できないパネルだけを待つ循環は不可
    for (const cid of scenario.commonCardIds) {
      const common = commonCards.find((c) => c.id === cid);
      if (common?.inspireWhen) {
        errors.push(`${prefix}[commonCard:${cid}] 共通カードに inspireWhen は指定できません（初期手札専用）`);
      }
    }
    {
      const initialHandCount =
        scenario.commonCardIds.filter((cid) => !commonCards.find((c) => c.id === cid)?.inspireWhen)
          .length + scenario.caseCards.filter((c) => !c.inspireWhen).length;
      if (initialHandCount === 0) {
        errors.push(`${prefix} 初期手札（inspireWhen なしのカード）が1枚もありません`);
      }
    }
    for (const card of scenario.caseCards) {
      const iCtx = `${prefix}[caseCard:${card.id}]`;
      const cond = card.inspireWhen;
      if (!cond) continue;
      if (!cond.hintLabel.trim()) errors.push(`${iCtx} inspireWhen.hintLabel が空です`);
      const hasCondition =
        (cond.anyPanelIds?.length ?? 0) > 0 ||
        (cond.anyStatementIds?.length ?? 0) > 0 ||
        cond.minTrust !== undefined;
      if (!hasCondition) {
        errors.push(`${iCtx} inspireWhen に発動条件（パネル/証言/信頼）がありません`);
      }
      for (const pid of cond.anyPanelIds ?? []) {
        if (!panelIds.has(pid)) errors.push(`${iCtx} inspireWhen.anyPanelIds の '${pid}' が存在しません`);
      }
      for (const sid of cond.anyStatementIds ?? []) {
        if (!statementIds.has(sid)) errors.push(`${iCtx} inspireWhen.anyStatementIds の '${sid}' が存在しません`);
      }
      if (cond.minTrust !== undefined && cond.minTrust > scenario.maxTrust) {
        errors.push(`${iCtx} inspireWhen.minTrust が maxTrust を超えています`);
      }
      // 待っているパネルが「このカード自身でしか確定できない」なら永遠にひらめかない
      const waitPanels = cond.anyPanelIds ?? [];
      if (
        waitPanels.length > 0 &&
        (cond.anyStatementIds?.length ?? 0) === 0 &&
        cond.minTrust === undefined
      ) {
        const unlockableByOthers = waitPanels.some((pid) =>
          scenario.statements.some((st) =>
            st.targets.some((t) =>
              Object.entries({ ...t.reactions, ...(t.chainReactions ?? {}) }).some(
                ([rcid, r]) =>
                  rcid !== card.id &&
                  (t.panelId === pid ||
                    (r.additionalPanelUpdates ?? []).some((u) => u.panelId === pid))
              )
            )
          ) ||
          (scenario.globalCardActions ?? []).some(
            (g) =>
              g.cardId !== card.id &&
              (g.reaction.additionalPanelUpdates ?? []).some((u) => u.panelId === pid)
          )
        );
        if (!unlockableByOthers) {
          errors.push(
            `${iCtx} inspireWhen.anyPanelIds のパネルが自分自身でしか確定できず、ひらめきが発生しません`
          );
        }
      }
    }

    // 攻略不能パターンの静的検知（ターゲット単位の攻略可能性／ハイリスク前提の循環／共有パネル追加証言）
    {
      const scenarioCards: SkillCard[] = [
        ...scenario.commonCardIds
          .map((cid) => commonCards.find((c) => c.id === cid))
          .filter((c): c is SkillCard => Boolean(c)),
        ...scenario.caseCards,
      ];
      errors.push(...checkScenarioSolvability(scenario, scenarioCards, SUMMARIZE_CARD_IDS));
    }

    // 案件特化カードの死にカードチェック（その案件内で最低1回は活躍すること）
    for (const card of scenario.caseCards) {
      if (!usedCaseCardIdsInScenario.has(card.id)) {
        errors.push(
          `${prefix}[caseCard:${card.id}] 案件特化カード '${card.name}' がこの案件内で一度も有効/部分/チェイン/全体として活躍しません（死にカード禁止）`
        );
      }
    }

    // Proposal chapters & option cards
    const chapterSlotIds = new Set<string>();
    const optionIdSet = new Set<string>();
    const optionChapterMap = new Map<string, string>();
    for (const chapter of scenario.proposalChapters) {
      const cCtx = `${prefix}[chapter:${chapter.slotId}]`;
      if (chapterSlotIds.has(chapter.slotId)) {
        errors.push(`${cCtx} slotId が重複しています`);
      }
      chapterSlotIds.add(chapter.slotId);

      const grades = new Set(chapter.options.map((o) => o.grade));
      for (const reqGrade of ['risky', 'accepted', 'best'] as const) {
        if (!grades.has(reqGrade)) {
          errors.push(`${cCtx} grade '${reqGrade}' の提案戦略カードが不足しています`);
        }
      }

      for (const opt of chapter.options) {
        const oCtx = `${cCtx}[option:${opt.id}]`;
        if (optionIdSet.has(opt.id)) {
          errors.push(`${oCtx} optionId が重複しています`);
        }
        optionIdSet.add(opt.id);
        optionChapterMap.set(opt.id, chapter.slotId);

        if (opt.chapterId !== chapter.slotId) {
          errors.push(
            `${oCtx} chapterId '${opt.chapterId}' が chapter.slotId '${chapter.slotId}' と一致しません`
          );
        }
        for (const pid of opt.requiredPanelIds) {
          if (!panelIds.has(pid)) {
            errors.push(`${oCtx} requiredPanelId '${pid}' が存在しません`);
          }
        }

        // 案A：事実照合パズル用の中立メタ情報は全オプション必須
        if (!opt.tagline || !opt.merit || !opt.assumption || !opt.tradeoff) {
          errors.push(
            `${oCtx} tagline / merit / assumption / tradeoff がすべて必要です（事実照合パズル用）`
          );
        }
        if (opt.tagline && SPOILER_WORDS.some((w) => opt.tagline!.includes(w))) {
          errors.push(
            `${oCtx} tagline '${opt.tagline}' に正解を示唆する語（危険/堅実/真打/言いなり等）が含まれています`
          );
        }
        if (
          opt.tradeoff &&
          opt.tradeoff.speed === 3 &&
          opt.tradeoff.impact === 3 &&
          opt.tradeoff.safety === 3
        ) {
          errors.push(`${oCtx} tradeoff が全軸満点です（トレードオフにならない）`);
        }
      }
    }

    // Synergies (requiredOptionIds)
    for (const syn of scenario.synergies) {
      const usedChapters = new Set<string>();
      for (const oid of syn.requiredOptionIds) {
        if (!optionIdSet.has(oid)) {
          errors.push(`${prefix}[synergy:${syn.id}] optionId '${oid}' が存在しません`);
        } else {
          const chId = optionChapterMap.get(oid);
          if (chId && usedChapters.has(chId)) {
            errors.push(
              `${prefix}[synergy:${syn.id}] 同一章 '${chId}' の複数オプションを同時要求しているため達成不可能です`
            );
          }
          if (chId) usedChapters.add(chId);
        }
      }
    }

    // Objections
    const objectionOrders = new Set<number>();
    for (const obj of scenario.objections) {
      const oCtx = `${prefix}[objection:${obj.id}]`;
      if (objectionOrders.has(obj.order)) {
        errors.push(`${oCtx} order ${obj.order} が重複しています`);
      }
      objectionOrders.add(obj.order);
      if (!charIds.has(obj.speakerId)) {
        errors.push(`${oCtx} speakerId '${obj.speakerId}' が存在しません`);
      }
      if (!obj.successCoaching || !obj.failCoaching) {
        errors.push(`${oCtx} successCoaching / failCoaching が必要です`);
      }
      if (obj.requiredEvidenceCount === 2 && !obj.partialCoaching) {
        errors.push(`${oCtx} 2枚要求の反論には partialCoaching が必要です`);
      }
      if (obj.counterPanelIds.length < obj.requiredEvidenceCount) {
        errors.push(
          `${oCtx} counterPanelIds が requiredEvidenceCount より少ないです`
        );
      }
      for (const pid of obj.mustIncludePanelIds ?? []) {
        if (!obj.counterPanelIds.includes(pid)) {
          errors.push(`${oCtx} mustIncludePanelId '${pid}' が counterPanelIds に含まれていません`);
        }
      }
      if ((obj.mustIncludePanelIds?.length ?? 0) > obj.requiredEvidenceCount) {
        errors.push(`${oCtx} mustIncludePanelIds が requiredEvidenceCount を超えています`);
      }
      for (const pid of obj.counterPanelIds) {
        if (!panelIds.has(pid)) {
          errors.push(`${oCtx} counterPanelId '${pid}' が存在しません`);
        }
      }
      // ADR-0012: 成功セリフが前提とする採用案を必ず宣言する（危険案を選んでも論破できてしまう因果破綻の防止）
      if (!obj.premiseChapters || Object.keys(obj.premiseChapters).length === 0) {
        errors.push(`${oCtx} premiseChapters（成功セリフが前提とする提案の章）が未設定です`);
      } else {
        for (const [slotId, grades] of Object.entries(obj.premiseChapters)) {
          if (!scenario.proposalChapters.some((ch) => ch.slotId === slotId)) {
            errors.push(`${oCtx} premiseChapters の章 '${slotId}' が proposalChapters に存在しません`);
          }
          if (grades.includes('risky')) {
            errors.push(`${oCtx} premiseChapters['${slotId}'] に risky は指定できません`);
          }
        }
      }
    }

    // 突発ムチャぶり割り込みイベント（全案件必須）
    const interrupt = scenario.interruptEvent;
    if (!interrupt) {
      errors.push(`${prefix} interruptEvent（突発ムチャぶり）が未定義です`);
    } else {
      const iCtx = `${prefix}[interrupt:${interrupt.id}]`;
      if (!charIds.has(interrupt.speakerId)) {
        errors.push(`${iCtx} speakerId '${interrupt.speakerId}' が存在しません`);
      }
      if (interrupt.triggerAfterTurn >= scenario.maxAp - 1) {
        errors.push(
          `${iCtx} triggerAfterTurn(${interrupt.triggerAfterTurn}) は maxAp-2 以下にしてください（終盤で発火しない）`
        );
      }
      const grades = new Set(interrupt.choices.map((c) => c.grade));
      for (const g of ['best', 'ok', 'bad'] as const) {
        if (!grades.has(g)) {
          errors.push(`${iCtx} grade '${g}' の選択肢がありません`);
        }
      }
      const choiceIds = new Set<string>();
      for (const choice of interrupt.choices) {
        if (choiceIds.has(choice.id)) {
          errors.push(`${iCtx} choiceId '${choice.id}' が重複しています`);
        }
        choiceIds.add(choice.id);
        if (!choice.coachingFeedback.trim()) {
          errors.push(`${iCtx}[${choice.id}] coachingFeedback が必須です`);
        }
        if (choice.grade === 'best' && (choice.trustDelta <= 0 || choice.apDelta < 0)) {
          errors.push(`${iCtx}[${choice.id}] best は信頼上昇かつAP非減少にしてください`);
        }
        if (choice.grade === 'bad' && choice.trustDelta >= 0) {
          errors.push(`${iCtx}[${choice.id}] bad は信頼低下にしてください`);
        }
        if (choice.grade === 'bad' && choice.replyExpression === 'impressed') {
          errors.push(
            `${iCtx}[${choice.id}] bad 選択肢の replyExpression が 'impressed' です（顔と信頼低下が矛盾。guarded/angry/sweating 等にしてください）`
          );
        }
        if (choice.apDelta > 1) {
          errors.push(`${iCtx}[${choice.id}] apDelta は +1 以下にしてください（AP増殖防止）`);
        }
      }
    }

    // 質問で発生する相手の作業（ADR-0011。任意）
    if (scenario.workload) {
      const wl = scenario.workload;
      const wCtx = `${prefix}[workload]`;
      const targetIds = new Set(scenario.statements.flatMap((s) => s.targets.map((t) => t.id)));
      const taskIds = new Set(wl.tasks.map((t) => t.id));
      const stakeholderIds = new Set((scenario.nemawashi?.stakeholders ?? []).map((s) => s.id));
      const questionIds = new Set((scenario.nemawashi?.executiveQuestions ?? []).map((q) => q.id));
      for (const id of wl.memberIds) {
        if (!charIds.has(id)) errors.push(`${wCtx} memberId '${id}' が存在しません`);
      }
      for (const t of wl.tasks) {
        if (t.ownerId !== 'player' && !charIds.has(t.ownerId)) {
          errors.push(`${wCtx}[task:${t.id}] ownerId '${t.ownerId}' が存在しません`);
        }
        if (t.waitsForTaskId && !taskIds.has(t.waitsForTaskId)) {
          errors.push(`${wCtx}[task:${t.id}] waitsForTaskId '${t.waitsForTaskId}' が存在しません`);
        }
      }
      for (const offer of wl.offers) {
        const oCtx = `${wCtx}[offer:${offer.id}]`;
        if (!charIds.has(offer.speakerId)) errors.push(`${oCtx} speakerId が存在しません`);
        if (offer.options.length < 2) errors.push(`${oCtx} 選択肢は2つ以上必要です`);
        for (const tr of offer.trigger) {
          if (!targetIds.has(tr.targetId)) errors.push(`${oCtx} trigger targetId '${tr.targetId}' が存在しません`);
          for (const cid of tr.cardIds ?? []) {
            if (!allowedCardIds.has(cid)) errors.push(`${oCtx} trigger cardId '${cid}' はこの案件で使用不可です`);
          }
        }
        for (const opt of offer.options) {
          const pCtx = `${oCtx}[${opt.id}]`;
          if (opt.costTags.length === 0) errors.push(`${pCtx} costTags（選ぶ前に見せる代償）が必須です`);
          if (!opt.coaching.trim() || !opt.retro.trim()) errors.push(`${pCtx} coaching / retro が必須です`);
          if (startsWithOpenQuote(opt.utterance) || startsWithOpenQuote(opt.reply)) {
            errors.push(`${pCtx} utterance / reply の外側に「」を付けないでください`);
          }
          if (opt.replySpeakerId && !charIds.has(opt.replySpeakerId)) {
            errors.push(`${pCtx} replySpeakerId が存在しません`);
          }
          for (const d of opt.delays ?? []) {
            if (!taskIds.has(d.taskId)) errors.push(`${pCtx} delays taskId '${d.taskId}' が存在しません`);
          }
          const panelRefs = [
            ...(opt.panelUpdates ?? []),
            ...(opt.notice?.panelUpdates ?? []),
          ].map((u) => u.panelId);
          for (const pid of panelRefs) {
            if (!panelIds.has(pid)) errors.push(`${pCtx} panelId '${pid}' が存在しません`);
          }
          if (opt.notice && !charIds.has(opt.notice.speakerId)) {
            errors.push(`${pCtx} notice.speakerId が存在しません`);
          }
          for (const d of opt.nemawashi?.stakeholderDelays ?? []) {
            if (!stakeholderIds.has(d.stakeholderId)) {
              errors.push(`${pCtx} stakeholderId '${d.stakeholderId}' が nemawashi に存在しません`);
            }
          }
          for (const c of opt.nemawashi?.executiveCaps ?? []) {
            if (!questionIds.has(c.questionId)) {
              errors.push(`${pCtx} questionId '${c.questionId}' が nemawashi に存在しません`);
            }
          }
        }
        // 絶対の正解を作らない: 代償ゼロかつ精度最高の選択肢は禁止
        for (const opt of offer.options) {
          const free =
            !opt.apCost && !(opt.delays?.length) && !opt.nemawashi && !opt.addedTask;
          if (free && opt.precision === 'exact') {
            errors.push(`${oCtx}[${opt.id}] 代償なしで最高精度の選択肢は作れません（絶対の正解になる）`);
          }
        }
      }
    }

    // Burnout IFs
    for (const burn of scenario.burnoutIfs) {
      const bCtx = `${prefix}[burnout:${burn.id}]`;
      for (const pid of burn.triggerMissingPanelIds) {
        if (!panelIds.has(pid)) {
          errors.push(`${bCtx} triggerMissingPanelId '${pid}' が存在しません`);
        }
      }
      const allOptionIds = new Set(
        scenario.proposalChapters.flatMap((ch) => ch.options.map((o) => o.id))
      );
      for (const oid of burn.onlyIfOptionIds ?? []) {
        if (!allOptionIds.has(oid)) {
          errors.push(`${bCtx} onlyIfOptionIds '${oid}' が提案オプションに存在しません`);
        }
      }
      if (burn.ownBackingOnly && (!burn.onlyIfOptionIds || burn.checkMode !== 'in_proposal')) {
        errors.push(`${bCtx} ownBackingOnly は checkMode='in_proposal' かつ onlyIfOptionIds の指定が必要です`);
      }
      if (!allowedCardIds.has(burn.recommendedCardId)) {
        errors.push(
          `${bCtx} recommendedCardId '${burn.recommendedCardId}' はこの案件で使用不可（別案件または未登録）です`
        );
      }
    }
  }

  // Stage numbers should be contiguous 1..N
  const sortedStages = Array.from(stageNumberSet).sort((a, b) => a - b);
  for (let i = 0; i < sortedStages.length; i += 1) {
    if (sortedStages[i] !== i + 1) {
      errors.push(
        `[scenarios] stageNumber が連番 1..${sortedStages.length} になっていません（実際: ${sortedStages.join(', ')}）`
      );
      break;
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}
